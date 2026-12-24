# Gritos reais gravados (Freesound, licença CC0) -> som/gritos.bin (ADPCM 4 bits, mesmo formato de vozes.bin).
# python gritos.py <pasta com os .pcm 44100 mono int16> <gritos.bin> [amostra.wav]
import sys, os, json, struct, numpy as np, scipy.signal as sg, scipy.io.wavfile as w
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grita import adpcm
P, SAI = sys.argv[1:3]; D = 44100; R = 22050
def le(n, a=0, b=None):
    x = np.fromfile(f'{P}/{n}.pcm', '<i2').astype(float) / 32768; x = x[int(a * D):int(b * D) if b else None]
    x = sg.sosfiltfilt(sg.butter(2, 110, 'hp', fs=D, output='sos'), x); return sg.resample_poly(x, 1, 2)
def borda(x, i=.012, f=.12):
    x = x.copy(); a, b = int(i * R), min(len(x) // 2, int(f * R)); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 1.5; return x
def nivel(x, p=.89, r=.3): return x * min(p / np.abs(x).max(), r / np.sqrt((x * x).mean()))
def muda(x, k): return sg.resample(x, int(len(x) / k))                     # k > 1 = mais agudo e mais curto
# avulsos: (arquivo, início, fim, tom)
A = {'gritoM0': (393488, 18.22, 19.75, .96), 'gritoM1': (733539, .02, 1.55, 1), 'gritoM2': (393488, 30.86, 32.68, .84), 'gritoH0': (556976, .60, 2.95, .94), 'gritoH1': (574835, 1.24, 1.96, 1), 'gritoC0': (397686, .84, 2.50, 1), 'gritoC1': (319258, 2.54, 3.22, 1), 'gritoH2': (574835, 4.08, 5.02, .95), 'gritoM3': (733539, 3.18, 4.74, 1)}
S = {k: nivel(borda(muda(le(n, a, b), t))) for k, (n, a, b, t) in A.items()}
# multidão em pânico: três gravações juntas, emendadas em volta fechada; dois lados com trechos diferentes
N = int(9.5 * R); X = int(1.2 * R)
def volta(x):
    x = x[:N + X].copy(); assert len(x) == N + X, len(x) / R; e = np.sqrt(sg.fftconvolve(x * x, np.ones(R) / R, 'same').clip(1e-9)); x = x / e ** .6       # volume parelho
    r = np.linspace(0, 1, X) ** .5; y = x[:N].copy(); y[:X] = x[:X] * r + x[N:] * r[::-1]; return y / np.sqrt((y * y).mean())
def lado(a, b, c):
    y = volta(le(486179, a, a + 11)) + .75 * volta(le(438438, b, b + 11)); g = np.tile(le(479895, .2, 6.3), 3); y += .45 * volta(np.roll(g, int(c * R))); y /= np.sqrt((y * y).mean()); y = np.tanh(y * .32); return y / np.abs(y).max() * .95
S['multE'], S['multD'] = lado(1, 8, 0), lado(12.5, 27, 2.7)
cab, dados = {}, b''
for k, y in S.items(): cab[k] = [len(dados), len(y)]; dados += adpcm(y); print(k, round(len(y) / R, 2), 's rms', round(float(np.sqrt((y * y).mean())), 2), 'pico', round(float(np.abs(y).max()), 2))
j = json.dumps({'taxa': R, 'n': cab}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(SAI, 'wb').write(struct.pack('<I', len(j)) + j + dados); print(SAI, (len(j) + 4 + len(dados)) // 1024, 'KB')
if len(sys.argv) > 3: w.write(sys.argv[3], R, (np.concatenate([np.concatenate([y, np.zeros(R // 3)]) for y in S.values()]) * 30000).astype(np.int16))
