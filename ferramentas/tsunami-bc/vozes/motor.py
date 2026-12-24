# Motor de jet ski gravado (Freesound CC0: 212441 e 36169) -> som/motor.bin.  python motor.py <pasta com .pcm 22050 mono> <motor.bin> [amostra.wav]
import sys, os, json, struct, numpy as np, scipy.signal as sg, scipy.io.wavfile as w
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grita import adpcm
R = 22050; P = sys.argv[1]
def le(n, a, b, hp=60): x = np.fromfile(f'{P}/{n}.pcm', '<i2').astype(float) / 32768; x = x[int(a * R):int(b * R)]; return sg.sosfiltfilt(sg.butter(2, hp, 'hp', fs=R, output='sos'), x)
def tom(x):
    x = sg.sosfiltfilt(sg.butter(4, [50, 900], 'bp', fs=R, output='sos'), x); a = x[:16384] - x[:16384].mean(); c = np.fft.irfft(np.abs(np.fft.rfft(a, 2 * len(a))) ** 2)[:len(a)]; k = R // 400 + np.argmax(c[R // 400:R // 45]); return round(R / k, 1), round(float(c[k] / c[0]), 2)
def parelho(x): e = np.sqrt(sg.fftconvolve(x * x, np.ones(4000) / 4000, 'same').clip(1e-9)); return x / e ** .8
def volta(x, s, cruza):          # laço: procura o fim que melhor encaixa no começo, para o tom não pular
    x = parelho(x); X = int(cruza * R); N0 = int(s * R); m = max(range(N0 - 900, min(N0 + 900, len(x) - X)), key=lambda n: np.dot(x[:X], x[n:n + X]) / np.sqrt(np.dot(x[n:n + X], x[n:n + X]))); r = np.linspace(0, 1, X); y = x[:m].copy(); y[:X] = x[:X] * r + x[m:m + X] * (1 - r); return y
def nivel(y, r=.26): y = y / np.sqrt((y * y).mean()) * r; y = np.tanh(y * 1.15); return y / max(1, np.abs(y).max() / .97)
trechos = {'motor': (36169, 74.4, 81.4, 4.5, .5), 'motorA': (212441, 29.62, 31.05, .95, .25), 'motorL': (212441, 20.9, 23.1, 1.5, .35)}; S = {}
for k, (n, a, b, s, c) in trechos.items(): x = le(n, a, b); print(k, 'tom', tom(x)); S[k] = nivel(volta(x, s, c))
x = parelho(le(212441, 5.2, 11.0, 90)); a, b = int(.03 * R), int(1.2 * R); x = x[:int(3.2 * R)]; x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); S['turbo'] = nivel(x)
g = np.random.default_rng(4); n = int(2.6 * R); X = int(.4 * R); z = sg.sosfilt(sg.butter(2, [500, 5200], 'bp', fs=R, output='sos'), g.normal(size=n + X)); z *= 1 + .35 * sg.sosfiltfilt(sg.butter(2, 9, 'lp', fs=R, output='sos'), g.normal(size=n + X)) * 30; r = np.linspace(0, 1, X) ** .5; y = z[:n].copy(); y[:X] = z[:X] * r + z[n:] * r[::-1]; S['jato'] = nivel(y, .2)
cab, dados = {}, b''
for k, y in S.items(): cab[k] = [len(dados), len(y)]; dados += adpcm(y); print(k, round(len(y) / R, 2), 's rms', round(float(np.sqrt((y * y).mean())), 2))
j = json.dumps({'taxa': R, 'n': cab}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[2], 'wb').write(struct.pack('<I', len(j)) + j + dados); print((len(j) + 4 + len(dados)) // 1024, 'KB')
if len(sys.argv) > 3: w.write(sys.argv[3], R, (np.concatenate([np.concatenate([np.tile(y, 2 if k != 'turbo' else 1), np.zeros(R // 3)]) for k, y in S.items()]) * 30000).astype(np.int16))
