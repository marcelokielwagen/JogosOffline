# Voz gravada do homem da live -> entra em som/gritos.bin como 'fala_live' e o abrir da boca (25 por segundo, 0 a 9) sai em gente/boca-live.js.
# python live.py <gravação .raw 48000 mono int16> <início s> <fim s> [amostra.wav]     (a gravação original não vai para o GitHub)
import sys, os, json, struct, numpy as np, scipy.signal as sg, scipy.io.wavfile as w
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A); from grita import adpcm
J = os.path.join(A, '../../../jogos/tsunami-bc'); D, R = 48000, 22050; a, b = float(sys.argv[2]), float(sys.argv[3])
x = np.fromfile(sys.argv[1], '<i2').astype(float) / 32768; x = sg.sosfiltfilt(sg.butter(3, 95, 'hp', fs=D, output='sos'), x)[int(a * D):int(b * D)]
j = np.hanning(D // 4); e = np.sqrt(sg.fftconvolve(x * x, j / j.sum(), 'same').clip(1e-9)); m = np.sqrt((x * x).mean()); x = x * np.clip(m / np.maximum(e, m * .35), .4, 1.8) ** .6          # volume parelho
y = sg.resample_poly(x, 147, 320); i, k = int(.02 * R), int(.15 * R); y[:i] *= np.linspace(0, 1, i); y[-k:] *= np.linspace(1, 0, k)
y = np.tanh(y / np.sqrt((y * y).mean()) * .27); y *= .89 / np.abs(y).max()
arq = f'{J}/som/gritos.bin'; B = open(arq, 'rb').read(); n = struct.unpack('<I', B[:4])[0]; c = json.loads(B[4:4 + n]); d = B[4 + n:]; nova, out = {}, b''
for q, (i, t) in c['n'].items():
    if q != 'fala_live': nova[q] = [len(out), t]; out += d[i:i + (t + 1) // 2]
nova['fala_live'] = [len(out), len(y)]; out += adpcm(y); h = json.dumps({'taxa': c['taxa'], 'n': nova}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(arq, 'wb').write(struct.pack('<I', len(h)) + h + out); print('gritos.bin', len(B), '->', os.path.getsize(arq), 'taxa', c['taxa'])
v = sg.sosfiltfilt(sg.butter(3, [250, 3200], 'bp', fs=R, output='sos'), y); q = R // 25; r = np.array([np.sqrt((v[i:i + q] ** 2).mean()) for i in range(0, len(v) - q, q)]); lo, hi = np.percentile(r, 12), np.percentile(r, 92); g = np.clip((r - lo) / (hi - lo), 0, 1) ** .8
open(f'{J}/gente/boca-live.js', 'w', encoding='utf-8', newline='\n').write("// Quanto a boca do homem da live abre, 25 vezes por segundo (0 a 9). Feito por ferramentas/tsunami-bc/vozes/live.py a partir da gravação.\nexport const DURA = %.2f, ABRE = '%s';\n" % (len(y) / R, ''.join(str(int(round(z * 9))) for z in g)))
print('duração', round(len(y) / R, 2), 'rms', round(float(np.sqrt((y * y).mean())), 2)); 
if len(sys.argv) > 4: w.write(sys.argv[4], R, (y * 30000).astype(np.int16))
