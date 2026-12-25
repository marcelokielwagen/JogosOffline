# Voz gravada pelo dono do jogo para a vendedora de cocada -> entra em som/gritos.bin como 'fala_cocada' e sai a voz calculada de som/vozes.bin.
# python cocada.py <gravação .raw 48000 mono int16> <início s> <fim s> [amostra.wav]     (a gravação original não vai para o GitHub)
import sys, os, json, struct, numpy as np, scipy.signal as sg, scipy.io.wavfile as w
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A); from grita import adpcm
SOM = os.path.join(A, '../../../jogos/tsunami-bc/som'); D, R = 48000, 22050; a, b = float(sys.argv[2]), float(sys.argv[3])
x = np.fromfile(sys.argv[1], '<i2').astype(float) / 32768
x = sg.sosfiltfilt(sg.butter(4, 270, 'hp', fs=D, output='sos'), x)                       # tira o zumbido de fundo (118 Hz); a voz começa em 420 Hz
f, t, Z = sg.stft(x, D, nperseg=2048, noverlap=1536); ruido = np.sqrt((np.abs(Z[:, (t > .5) & (t < 1.55)]) ** 2).mean(1, keepdims=True))   # chiado: só abaixa, sem apagar
g = np.clip(1 - (1.6 * ruido / (np.abs(Z) + 1e-9)) ** 2, .2, 1); g = sg.convolve2d(g, np.ones((3, 3)) / 9, 'same', 'symm'); x = sg.istft(Z * g, D, nperseg=2048, noverlap=1536)[1]
x = x[int(a * D):int(b * D)]; e = np.sqrt(sg.fftconvolve(x * x, np.hanning(D // 5) / np.hanning(D // 5).sum(), 'same').clip(1e-9)); m = np.sqrt((x * x).mean()); x = x * np.clip(m / np.maximum(e, m * .25), .3, 1.9) ** .7   # volume parelho
y = sg.resample_poly(x, 147, 320); i, k = int(.012 * R), int(.12 * R); y[:i] *= np.linspace(0, 1, i); y[-k:] *= np.linspace(1, 0, k) ** 1.5
y = np.tanh(y / np.sqrt((y * y).mean()) * .3) ; y *= .89 / np.abs(y).max()
def mexe(arq, tira, poe):
    B = open(arq, 'rb').read(); n = struct.unpack('<I', B[:4])[0]; c = json.loads(B[4:4 + n]); d = B[4 + n:]; nova, out = {}, b''
    for q, (i, t) in c['n'].items():
        if q not in tira: nova[q] = [len(out), t]; out += d[i:i + (t + 1) // 2]
    for q, z in poe.items(): nova[q] = [len(out), len(z)]; out += adpcm(z)
    j = json.dumps({'taxa': c['taxa'], 'n': nova}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(arq, 'wb').write(struct.pack('<I', len(j)) + j + out); print(os.path.basename(arq), len(B), '->', os.path.getsize(arq))
mexe(f'{SOM}/gritos.bin', ['fala_cocada'], {'fala_cocada': y}); mexe(f'{SOM}/vozes.bin', ['cocada'], {})
print('duração', round(len(y) / R, 2), 'rms', round(float(np.sqrt((y * y).mean())), 2)); q = R // 10; print([int(20 * np.log10(np.sqrt((y[i:i + q] ** 2).mean()) + 1e-6)) for i in range(0, len(y) - q, q)])
if len(sys.argv) > 4: w.write(sys.argv[4], R, (y * 30000).astype(np.int16))
