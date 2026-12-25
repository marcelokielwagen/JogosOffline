# 3º passo dos sons: corta, limpa e junta tudo num .wav, com a tabela de início e duração.   python sons-cortar.py <pasta dos .pcm> <saida.wav> <tabela.json>
# 1º sons-baixar.py · 2º ../../nascente/sons-natureza-ler.mjs <mp3> <pcm> · 4º sons-aac.mjs. Todas as origens são CC0 (lista em sons-baixar.py).
import sys, json, numpy as np
from scipy.io import wavfile
from scipy import signal as sg
PC, SAIDA, TAB = sys.argv[1:4]; SR = 44100
def trecho(n, ini=0, dur=None, grave=0, agudo=0):
    x = np.fromfile(f'{PC}/{n}.pcm', '<i2').astype(float) / 32768; a = max(0, int((ini - 1) * SR)); b = len(x) if dur is None else int((ini + dur + 1) * SR); x = x[a:b]; k = int(ini * SR) - a
    if grave: x = sg.sosfiltfilt(sg.butter(3, grave, 'high', fs=SR, output='sos'), x)
    if agudo: x = sg.sosfiltfilt(sg.butter(2, agudo, 'low', fs=SR, output='sos'), x)
    return x[k:None if dur is None else k + int(dur * SR)]
rms = lambda x: np.sqrt((x * x).mean())
cheio = lambda x: x / rms(x)
def firme(x, k, seg=2.5):
    n = int(seg * SR); e = np.sqrt(sg.fftconvolve(np.pad(x * x, n, 'reflect'), np.ones(n) / n, 'same')[n:-n].clip(1e-12)); return x * (rms(x) / e) ** k
def laco(x, cruza):
    n = int(cruza * SR); L = len(x) - n; o = x[:L].copy(); r = np.linspace(0, 1, n); o[:n] = x[:n] * np.sqrt(r) + x[L:] * np.sqrt(1 - r); return o
def cama(x, cruza, k=0, alvo=.09): x = cheio(laco(firme(x, k) if k else x, cruza)) * alvo; return np.tanh(x / .7) * .7
def solto(x, entra, sai, pico=.7):
    x = x.copy(); a, b = max(1, int(entra * SR)), int(sai * SR); x[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2; return x / np.abs(x).max() * pico
def limpa(x, forca=1.6, piso=.12):   # tira o chiado constante, medido nos instantes mais calmos
    f, t, Z = sg.stft(x, SR, nperseg=2048, noverlap=1536); M = abs(Z); r = np.percentile(M, 12, axis=1, keepdims=True) * 1.5; g = np.clip(1 - forca * r / (M + 1e-9), piso, 1); g = sg.convolve2d(g, np.ones((3, 5)) / 15, 'same', 'symm'); return sg.istft(Z * g, SR, nperseg=2048, noverlap=1536)[1][:len(x)]
S = {}
# voo
S['vento'] = cama(trecho('454092', 26, 18, 70), 3, .5)
S['vela'] = cama(trecho('836086', 12, 16, 110, 7000), 2.5, .4)
S['abre'] = solto(trecho('836086', 72.3, 5, 90), .25, 1.6)
S['tecido'] = cama(trecho('701647', 3.7, 4.7, 90), .4, .3)
corrida = trecho('556042', 20.6, 10.2, 70); env = sg.fftconvolve(np.abs(corrida), np.ones(882) / 882, 'same'); pk, _ = sg.find_peaks(env, distance=int(.3 * SR), height=env.max() * .22); print('passos achados', len(pk))
for i, p in enumerate(pk[1:9]): S[f'passo{i}'] = solto(corrida[max(0, p - int(.09 * SR)):p + int(.26 * SR)], .012, .12, .6)
queda = trecho('556042', 31, 16.5, 50); env = sg.fftconvolve(np.abs(queda), np.ones(882) / 882, 'same'); pk, _ = sg.find_peaks(env, distance=int(.35 * SR), height=env.max() * .5); print('quedas achadas', len(pk), (pk / SR + 31).round(2))
for i, p in enumerate(pk[1:3]): S[f'chao{i}'] = solto(queda[max(0, p - int(.1 * SR)):p + int(.45 * SR)], .012, .25, .7)
resp = trecho('456037', 0, 47, 420, 6500)
for i, a in enumerate([4.9, 10.7, 13.2, 18.5]): S[f'folego{i}'] = solto(np.tanh(cheio(resp[int(a * SR):int((a + 1.25) * SR)]) * .5), .18, .4, .4)
# água e natureza
S['queda'] = cama(cheio(trecho('740274', 6, 14, 45, 9000)) + .55 * cheio(trecho('650699', 30, 14, 1100, 11000)), 2)
S['rio'] = cama(trecho('572463', 20, 14, 180, 9000) , 2, .3)
S['passaros'] = cama(trecho('855953', 1.2, 24.4, 1000), 1.2, 0, .07)
S['prado'] = cama(trecho('639459', 18, 20, 220, 9500), 3, .4)
for i, (a, d) in enumerate([(1.55, 1.5), (4.1, 1.0)]): S[f'butio{i}'] = solto(limpa(trecho('194678', a, d, 1300, 5200), 1.2), .03, .3)
# animais
S['sinos'] = cama(limpa(trecho('320677', 96, 20, 420), 1.2, .3), 2, .3)
S['sinosL'] = cama(limpa(trecho('457570', 11, 21, 420), 1.2, .3), 2, .3)
S['sinosOv'] = cama(limpa(trecho('400785', 3, 20, 1500, 9000), 1.7, .1), 2, .3)
for i, (a, d) in enumerate([(.25, 1.95), (2.25, 1.5)]): S[f'muu{i}'] = solto(trecho('401636', a, d, 70), .15, .2)
for i, (a, d) in enumerate([(.98, .78), (9.1, .85), (10.72, .65), (11.68, 1.08)]): S[f'mee{i}'] = solto(trecho('362283', a, d, 160), .03, .1)
for i, (a, d) in enumerate([(.13, .75), (7.7, .75)]): S[f'cavalo{i}'] = solto(trecho('538697', a, d, 70), .05, .2)
for i, (a, d) in enumerate([(2.62, 1.1), (5.4, 1.4), (10.58, 1.3), (13.28, 1.7)]): S[f'cao{i}'] = solto(trecho('820267', a, d, 200), .004, .4)
for i, (a, d) in enumerate([(1.6, 1.0), (3.0, 1.65), (6.2, 1.1), (11.65, 1.15)]): S[f'galinha{i}'] = solto(limpa(trecho('724216', a, d, 280, 7000), 1.2), .03, .2)
# vila e trem
S['igreja'] = solto(trecho('36628', 118, 31, 110, 7000), 5, 7)
S['relogio'] = solto(trecho('560741', 139.25, 5.6, 110, 6000), .01, 3)
S['trem'] = cama(trecho('631589', 9, 9.5, 70), 1.5, .5)
S['chega'] = solto(trecho('471063', 3.5, 7.2, 110, 4200), 1.6, 2)
S['parte'] = solto(trecho('471063', 34.1, 13, 110, 4200), .015, 5)
S['ponte'] = cama(trecho('626175', 1.2, 11, 45, 900), 1.5, .4)
S['criancas'] = cama(limpa(trecho('84359', 2.5, 18, 750, 6000), 1.3, .15), 1.5, .2)
S['bandeira'] = cama(trecho('386796', .1, 6.3, 130), .5, .4)
tab, partes, t = {}, [np.zeros(int(.05 * SR)), np.array([.95, -.95, .6, -.3]), np.zeros(int(.25 * SR) - 4)], .3
for n, x in S.items():
    tab[n] = [round(t, 5), round(len(x) / SR, 5)]; partes += [x, np.zeros(int(.06 * SR))]; t = sum(map(len, partes)) / SR
    print(f'{n:9} {len(x)/SR:5.1f}s pico {np.abs(x).max():.2f} rms {20*np.log10(rms(x)):.0f} emenda {abs(x[0]-x[-1]):.3f}')
y = np.concatenate(partes); wavfile.write(SAIDA, SR, (np.clip(y, -1, 1) * 32000).astype('<i2')); json.dump({'tab': tab}, open(TAB, 'w')); print('total', round(len(y) / SR, 1), 's')
