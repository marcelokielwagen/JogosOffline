# Sons gravados do Morro Abaixo (todos CC0, os mesmos que o Soldier Survivor já usa; nada novo foi baixado).
# python sons-tiros.py <pasta dos .pcm> <pasta dos baixados> <saida.wav> <tabela.json>; depois: node sons-tiros-aac.mjs <saida.wav> <tabela.json>
# Os .pcm vêm de ferramentas/ponte-zero/sons-guerra-ler.mjs. Origem: OpenGameArt 25-cc0-bang-firework-sfx e gun-reload-sounds;
# Freesound 182429 e 187767 (qubodup), 249298 (klangfabrik), 244230 (SyntaxSeed), 210102 (GrayJoy), 148840 (cedarstudios)
import sys, json, warnings, numpy as np
from scipy.io import wavfile
from scipy import signal as sg
warnings.filterwarnings('ignore'); PC, BX, SAIDA, TAB = sys.argv[1:5]; SR = 44100
pcm = lambda n: np.fromfile(f'{PC}/{n}.pcm', '<i2').astype(float) / 32768
norma = lambda x: x / max(np.abs(x).max(), 1e-9)
def filtra(x, tipo, f, o=2): return sg.sosfilt(sg.butter(o, f, tipo, fs=SR, output='sos'), x)
def corta(x, t, s, some=.6, antes=.003):
    i = max(0, int((t - antes) * SR)); y = x[i:i + int(s * SR)].copy(); n = len(y); k = int(n * some); y[:60] *= np.linspace(0, 1, 60); y[n - k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; return y
def vel(x, v): return np.interp(np.arange(0, len(x) - 1, v), np.arange(len(x)), x)
def soma(*p):
    o = np.zeros(max(len(x) + int(t * SR) for x, t, g in p))
    for x, t, g in p: i = int(t * SR); o[i:i + len(x)] += x * g
    return o
def aperta(x, k, pico): y = np.tanh(norma(x) * k); return y / np.abs(y).max() * pico
def ler(p):
    r, x = wavfile.read(f'{BX}/{p}'); x = x.astype(float) / (np.iinfo(x.dtype).max if x.dtype.kind == 'i' else 1); x = x.mean(1) if x.ndim > 1 else x
    g = np.gcd(r, SR); return x if r == SR else sg.resample_poly(x, SR // g, r // g)
S = {}; grave, canhao, fg = norma(pcm('fs182429-s')), norma(pcm('fs187767-s')), lambda n: norma(pcm('fogos-' + n))
baz = norma(pcm('fs249298-s'))
# disparo do canhão: estalo seco, corpo grave e a rajada de ar; três variações
for i, (n, t, v, u) in enumerate([('cannon_02', 0, 1.12, 1), ('cannon_01', .09, 1.05, 1.08), ('cannon_04', .02, .95, .94)]):
    S[f'disparo{i}'] = aperta(soma((vel(corta(canhao, .16, 1.5, .75), v), 0, .9), (corta(fg(n), t, 1.1, .7), 0, .9), (vel(corta(baz, .11, 1.0, .7), u), .015, .35)), 2.2, .9)
S['explosao0'] = aperta(soma((corta(grave, 0, 2.4, .75), 0, .9), (corta(fg('cannon_02'), 0, 1.5, .6), 0, .9), (corta(canhao, .16, 2.2, .7), .01, .7)), 2.4, .95)
S['explosao1'] = aperta(soma((vel(corta(grave, 0, 2.6, .75), 1.15), 0, .9), (corta(fg('cannon_01'), .09, 1.1, .6), 0, .9), (vel(corta(canhao, .16, 2.4, .7), 1.1), .03, .7)), 2.4, .95)
S['explosao2'] = aperta(soma((vel(corta(grave, 0, 2.2, .75), .85), 0, 1), (vel(corta(canhao, .16, 2.1, .7), .85), 0, 1), (corta(fg('bang_09'), 0, 1, .6), 0, .5)), 2.4, .95)
cap, ric = pcm('fs210102-s'), pcm('fs148840-s')
for i, t in enumerate([.07, 2.33]): S[f'capsula{i}'] = aperta(corta(cap, t, .42, .4), 1, .5)
for i, (t, s) in enumerate([(.03, .4), (.45, .4), (.87, .45), (1.36, .4)]): S[f'metal{i}'] = aperta(corta(ric, t, s, .5), 1.4, .6)
ch = filtra(pcm('fs244230-s')[int(4 * SR):int(7.6 * SR)], 'high', 70); ch[:int(.12 * SR)] *= np.linspace(0, 1, int(.12 * SR)); S['fogo'] = aperta(corta(ch, 0, 3.5, .6), 2.2, .7)
S['troca'] = aperta(filtra(corta(norma(ler('recarga3/r3.wav')), .03, .45, .3), 'low', 6500), 1.3, .6)
marca = np.zeros(int(.3 * SR)); marca[int(.05 * SR):int(.05 * SR) + 130] = .9 * np.sign(np.sin(np.arange(130) * .5) + 1e-6)   # estalo que o jogo procura para se alinhar
partes, tab, t = [marca], {}, len(marca) / SR
for n, x in S.items(): tab[n] = [round(t, 4), round(len(x) / SR, 4)]; partes += [x, np.zeros(int(.06 * SR))]; t += (len(x) + int(.06 * SR)) / SR
tudo = np.concatenate(partes); wavfile.write(SAIDA, SR, (tudo.clip(-1, 1) * 32767).astype('<i2')); json.dump({'tab': tab, 'lacos': []}, open(TAB, 'w')); print('total', round(len(tudo) / SR, 1), 's', {k: round(20 * np.log10(np.sqrt((v[:8820] ** 2).mean())), 1) for k, v in S.items()})
