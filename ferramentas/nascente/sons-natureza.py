# 2º passo dos sons gravados (todos CC0, do Freesound): corta, limpa e junta tudo num .wav, com a tabela de início e duração.
# python sons-natureza.py <pasta dos .pcm> <saida.wav> <tabela.json>. Antes: sons-natureza-ler.mjs. Depois: sons-natureza-aac.mjs
# Origem: 767320 (Hano_van_Dalen), 698306 (Nox_Sound), 738777 (CheatinSloth), 533146 (mattfinarelli), 792932 e 743262 (qubodup), 578524 (SamsterBirdies), 595717 (_lynks),
# 444921 (NomadApe), 723913 (Magnesus), 795708 (richwise), 434779 (OleSouWester), 770032 (Vrymaa), 364300 (maphill), 522299 (Defelozedd94), 649158 (Perry130), 739142 (GoatsheadCastle), 434130 (89o)
import sys, json, numpy as np
from scipy.io import wavfile
from scipy import signal as sg
PC, SAIDA, TAB = sys.argv[1:4]; SR = 44100
def trecho(n, ini=0, dur=None, grave=0, agudo=0):   # lê e tira o que está abaixo de `grave` (trânsito, microfone) e acima de `agudo`
    x = np.fromfile(f'{PC}/{n}.pcm', '<i2').astype(float) / 32768
    if grave: x = sg.sosfiltfilt(sg.butter(3, grave, 'high', fs=SR, output='sos'), x)
    if agudo: x = sg.sosfiltfilt(sg.butter(2, agudo, 'low', fs=SR, output='sos'), x)
    return x[int(ini * SR):None if dur is None else int((ini + dur) * SR)]
rms = lambda x: np.sqrt((x * x).mean())
cheio = lambda x: x / rms(x)
def firme(x, k, seg=2.5):   # aproxima os trechos altos dos baixos (k de 0 a 1)
    n = int(seg * SR); e = np.sqrt(sg.fftconvolve(np.pad(x * x, n, 'reflect'), np.ones(n) / n, 'same')[n:-n].clip(1e-12)); return x * (rms(x) / e) ** k
def laco(x, cruza):   # emenda o fim no começo, sem estalo
    n = int(cruza * SR); L = len(x) - n; o = x[:L].copy(); r = np.linspace(0, 1, n); o[:n] = x[:n] * np.sqrt(r) + x[L:] * np.sqrt(1 - r); return o
def cama(x, cruza, k=0, alvo=.09): x = cheio(laco(firme(x, k) if k else x, cruza)) * alvo; return np.tanh(x / .7) * .7
def solto(x, entra, sai, pico=.7):   # som de uma vez só
    x = x.copy(); a, b = int(entra * SR), int(sai * SR); x[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2; x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2; return x / np.abs(x).max() * pico
def doma(x, q=99.7): x = x / np.percentile(np.abs(x), q); return np.tanh(x * .8)   # segura os estalos para o corpo do som aparecer
S = {}
S['riacho'] = cama(cheio(trecho('767320', 45, 12, 260, 9000)) * .55 + cheio(trecho('738777', 6, 12, 320)) * .8, 2, .3)
S['queda'] = cama(trecho('698306', 10, 7.5, 180, 9000), 1.5)
S['mar'] = cama(trecho('578524', 60, 18, 70), 3, .25)
S['chuva'] = cama(trecho('595717', 3, 9, 200), 2)
S['vento'] = cama(trecho('444921', 28, 13.5, 90), 3.5, .5)
S['mata'] = cama(trecho('723913', 6.9, 15.6, 600), 1.6, .25)
S['grilos'] = cama(trecho('522299', 180, 7.5, 2200), 1.5)
S['cigarras'] = cama(trecho('649158', 7.7, 7.6, 1800), .3)
for i, (a, d) in enumerate([(2, 2.6), (3.4, 2.5)]): S[f'fonte{i}'] = solto(doma(trecho('738777', a * 4, d, 300)), .25, 1.4)
S['gota0'] = solto(trecho('533146', .225, .34, 250), .002, .1); S['gota1'] = solto(trecho('792932', .118, .21, 150), .002, .08)
for i, (a, d) in enumerate([(1.9, 3.2), (18.8, 2.9), (53.8, 2.5), (73.6, 2.5)]): S[f'sabia{i}'] = solto(trecho('795708', a, d, 1300), .1, .5)
for i, (a, d) in enumerate([(2.85, 1.7), (5.55, 1.6)]): S[f'passaro{i}'] = solto(trecho('723913', a, d, 1200), .08, .5)
for i, (a, d) in enumerate([(18.6, 1.3), (20.1, 2.5), (23.2, 1.9), (45, 2.4)]): S[f'gaivota{i}'] = solto(trecho('434779', a, d, 750), .12, .5)
for i, (a, d) in enumerate([(4.62, .85), (6.3, 1.7), (8.0, 1.3)]): S[f'falcao{i}'] = solto(trecho('770032', a, d, 700), .02, .35)
for i, (a, d) in enumerate([(17.8, 2.8), (28.2, 2.6)]): S[f'sapo{i}'] = solto(doma(trecho('364300', a, d, 700)), .5, .9)
for i, (a, d) in enumerate([(3, 2.6), (19.3, 2.2), (27.6, 2.3)]): S[f'bambu{i}'] = solto(doma(trecho('739142', a, d, 350)), .03, .6)
S['raspa'] = solto(trecho('743262', 0, None, 120, 4200), .02, .12); S['encaixe'] = solto(doma(trecho('434130', .015, .3, 90, 7000), 99), .002, .12)
tab, partes, t = {}, [np.zeros(int(.05 * SR)), np.array([.95, -.95, .6, -.3]), np.zeros(int(.25 * SR) - 4)], .3   # estalo em 0,05 s: marca o atraso de cada aparelho
for n, x in S.items():
    tab[n] = [round(t, 5), round(len(x) / SR, 5)]; partes += [x, np.zeros(int(.06 * SR))]; t = sum(map(len, partes)) / SR
    m = len(x) // 200; print(f'{n:9} {len(x)/SR:5.1f}s pico {np.abs(x).max():.2f} rms {20*np.log10(rms(x)):.0f} emenda {abs(x[0]-x[-1]):.3f}')
wavfile.write(SAIDA, SR, (np.concatenate(partes) * 32000).astype('<i2')); json.dump({'tab': tab}, open(TAB, 'w')); print('total', round(t, 1), 's')
