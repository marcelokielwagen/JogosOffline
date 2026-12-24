# Sons gravados dos carros (todos CC0, Freesound): corta, junta motor + turbo e grava som/carros.bin (ADPCM 4 bits, mesmo formato das vozes).
# python carros.py <pasta dos .pcm mono 44,1 kHz> <carros.bin> <amostra.wav>.  .pcm feitos por ferramentas/nascente/sons-natureza-ler.mjs
# Origem: 659544 e 659565 (EwanPenman11), 517738 (danlucaz), 90404 (mmplisskin), 505321 (marcelweiss), 457560 (florianreichelt)
import sys, json, struct, numpy as np
from scipy import signal as sg
from scipy.io import wavfile
sys.path.insert(0, __file__.rsplit('carros.py', 1)[0]); sys.argv, A = sys.argv[:1], sys.argv
from grita import adpcm
P, SAI, AM = A[1:4]; SR = 44100; R = 24000
def corta(n, a, b, e=.03, s=.25, hp=45):
    x = np.fromfile(f'{P}/{n}.pcm', '<i2')[int(a * SR):int(b * SR)] / 32768; x = sg.sosfilt(sg.butter(2, hp, 'hp', fs=SR, output='sos'), x); k = int(e * SR); x[:k] *= np.linspace(0, 1, k); k = int(s * SR); x[-k:] *= np.linspace(1, 0, k) ** 1.5; return x / np.abs(x).max()
def cheio(x, k): x = np.tanh(x * k); return x / np.abs(x).max()
turbo = cheio(corta(659544, 0, 1.42, .05, .5, 900), 1.7)
def com(x, t, g): y = np.zeros(max(len(x), int(t * SR) + len(turbo))); y[:len(x)] += x; i = int(t * SR); y[i:i + len(turbo)] += turbo * g; return y / np.abs(y).max()
S = {'passa0': corta(659565, .95, 3.9, .3, .9), 'passa1': corta(517738, 1.6, 4.4, .4, .4), 'acelera0': com(cheio(corta(90404, 4.45, 6.5, .08, .22), 1.2), 1.86, .72), 'acelera1': com(cheio(corta(505321, 1.65, 3.95, .05, .3), 1.4), 2.05, .72), 'acelera2': com(cheio(corta(457560, .75, 3.1, .08, .5), 1.6), 1.75, .66), 'turbo': turbo}
# trânsito da avenida: passagens encavaladas, com volume nivelado, que repetem sem emenda
def transito(s=11):
    n = s * SR; y = np.zeros(n); L = [S['passa0'], S['passa1'], cheio(corta(90404, 4.45, 6.5, .3, .6), 1.1) * .45, cheio(corta(457560, .75, 3.1, .4, .8), 1.1) * .4]
    for i in range(15):
        x = sg.resample(L[i % 4], int(len(L[i % 4]) * (1.25, .95, 1.1, 1.35, 1.0)[i % 5])); y[(np.arange(len(x)) + int((i + .3 * (i % 3)) / 15 * n)) % n] += x * (.9, .6, .75)[i % 3]
    e = np.sqrt(sg.fftconvolve(np.tile(y * y, 3), np.ones(SR // 2) / (SR // 2), 'same')[n:2 * n]); y = y * (e / e.max() + .08) ** -.7; return cheio(y, 1.2)
S['transito'] = transito()
cab, d, tudo = {}, b'', []
for n, x in S.items():
    y = sg.resample_poly(x, R // 300, SR // 300) * .88; pico = np.argmax(sg.fftconvolve(y * y, np.ones(1200), 'same')) / R; cab[n] = [len(d), len(y)]; d += adpcm(y); tudo += [y, np.zeros(R // 2)]; print(n, round(len(y) / R, 2), 's, mais forte em', round(pico, 2))
j = json.dumps({'taxa': R, 'n': cab}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(SAI, 'wb').write(struct.pack('<I', len(j)) + j + d); wavfile.write(AM, R, (np.concatenate(tudo) * 32000).astype('<i2')); print((len(d) + len(j)) // 1024, 'KB')
