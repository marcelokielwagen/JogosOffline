# 2º passo dos sons gravados (todos CC0): corta, trata e junta tudo num .wav, com a tabela de início e duração de cada som.
# python sons-guerra.py <pasta dos baixados> <pasta dos .pcm> <saida.wav> <tabela.json>. Depois: node sons-guerra-aac.mjs
# Origem: OpenGameArt the-free-firearm-sound-library, 25-cc0-bang-firework-sfx, male-gruntyelling-sounds, helicopter-sounds, gun-reload-sounds;
# Freesound 182429 187767 (qubodup), 326442 (alanmcki), 404334 (TheBuilder15), 249298 (klangfabrik), 165042 (rob762x51), 244230 (SyntaxSeed), 210102 (GrayJoy), 148840 (cedarstudios), 423301 (u1769092)
import sys, json, warnings, numpy as np
from scipy.io import wavfile
from scipy import signal as sg
warnings.filterwarnings('ignore'); BX, PC, SAIDA, TAB = sys.argv[1:5]; SR = 44100; rnd = np.random.default_rng(7)
def ler(p):
    r, x = wavfile.read(f'{BX}/{p}'); x = x.astype(float) / (np.iinfo(x.dtype).max if x.dtype.kind == 'i' else 1); x = x.mean(1) if x.ndim > 1 else x
    g = np.gcd(r, SR); return x if r == SR else sg.resample_poly(x, SR // g, r // g)
pcm = lambda n: np.fromfile(f'{PC}/{n}.pcm', '<i2').astype(float) / 32768
A = lambda a, b: ler(f'armas/Prepared SFX Library/{a}/{b}P.wav'); voz = lambda n: ler(f'vozes/yelling sounds/{n}.wav')
norma = lambda x: x / max(np.abs(x).max(), 1e-9)
def filtra(x, tipo, f, o=2): return sg.sosfilt(sg.butter(o, f, tipo, fs=SR, output='sos'), x)
def corta(x, t, s, some=.4, antes=.003):  # começa pouco antes do golpe e some no fim
    i = max(0, int((t - antes) * SR)); y = x[i:i + int(s * SR)].copy(); n = len(y); k = int(n * some); y[:60] *= np.linspace(0, 1, 60); y[n - k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; return y
def apara(x, lim=.12):
    m = np.where(np.abs(x) > np.abs(x).max() * lim)[0]; return x[max(0, m[0] - 400):m[-1] + 2500]
def vel(x, v): return np.interp(np.arange(0, len(x) - 1, v), np.arange(len(x)), x)
def soma(*p):
    o = np.zeros(max(len(x) + int(t * SR) for x, t, g in p))
    for x, t, g in p: i = int(t * SR); o[i:i + len(x)] += x * g
    return o
def forte(x):  # volume do trecho de 50 ms mais cheio, em dB
    if len(x) <= 2205: return -99
    c = np.concatenate([[0], np.cumsum(x * x)]); return 20 * np.log10(np.sqrt(((c[2205:] - c[:-2205]) / 2205).max()) + 1e-9)
def nivel(x, pico, alvo):  # o corpo do som sobe (sem passar do pico) até ficar tão cheio quanto o som antigo
    x = norma(x); melhor = x * pico
    for k in np.geomspace(.3, 14, 40):
        melhor = np.tanh(x * k); melhor = melhor / np.abs(melhor).max() * pico
        if forte(melhor) >= alvo: break
    if forte(melhor) > alvo: melhor = melhor * 10 ** ((alvo - forte(melhor)) / 20)
    return melhor
def laco(x, cruza):  # emenda o fim no começo
    n = int(cruza * SR); L = len(x) - n; o = x[:L].copy(); r = np.linspace(0, 1, n); o[:n] = x[:n] * np.sqrt(r) + x[L:] * np.sqrt(1 - r); return o
def firme(x, seg=.35):  # volume constante ao longo do laço
    e = np.sqrt(sg.fftconvolve(x * x, np.ones(int(seg * SR)) / (seg * SR), 'same').clip(1e-8)); return x / np.maximum(e, e.max() * .08)
def cama(tiros, por_seg, seg=2.2):  # o pelotão atirando junto, cada um a uma distância
    n = int(seg * SR); o = np.zeros(n); q = int(por_seg * seg)
    for k in range(q):
        d = rnd.random(); x = vel(tiros[k % len(tiros)], rnd.uniform(.93, 1.07)); x = filtra(x, 'low', 2600) if d > .5 else x
        i = int((k + rnd.random() * 1.4) / q * n); np.add.at(o, (np.arange(len(x)) + i) % n, x * (1.05 - .75 * d))
    return o
lo = lambda x, f: filtra(x, 'low', f); hi = lambda x, f: filtra(x, 'high', f)
S, L = {}, set()
def poe(n, x, pico, alvo, em_laco=False):
    S[n] = nivel(x, pico, alvo)
    if em_laco: L.add(n)
c1911, bersa, ppq, sw = A('1911', 'A_42'), A('Bersa', 'F_47'), A('Walther PPQ', 'X_31'), A('Smith & Wesson 642', 'V_27'); gus, pps = A('Carl Gustav M45', 'G_31'), A('PPSh', 'P_30'); ak, akm, ar = A('AK-47', 'C_28'), A('AK-47', 'C_31'), A('AR-15', 'D_32')
pist = [corta(x, t, .3) for x, t in [(c1911, .94), (bersa, .33), (c1911, 5.0), (ppq, 1.08), (sw, .8)]]
sub = [corta(x, t, .24) for x, t in [(gus, .31), (pps, .97), (gus, 3.5), (pps, 4.39), (gus, 6.73)]]
fuz = [corta(x, t, .36) for x, t in [(ak, .61), (ar, .7), (ak, 3.26), (akm, .36), (ar, 5.65)]]
for i in range(5): poe(f'pistola{i}', pist[i], .74, -9.5); poe(f'sub{i}', sub[i], .66, -10.2); poe(f'fuzil{i}', fuz[i], .8, -8.6)
poe('camaPistola', cama([norma(x) for x in pist], 11), .62, -11.3, True); poe('camaSub', cama([norma(x) for x in sub], 20), .62, -11.9, True); poe('camaFuzil', cama([norma(x) for x in fuz], 17), .64, -10, True)
mini = pcm('fs165042-s'); poe('giratoria', laco(firme(mini[int(8 * SR):int(10 * SR)]), .25), .66, -12.4, True)
poe('bazuca', corta(pcm('fs249298-s'), .11, 1.45, .5), .92, -6.6)
poe('chamas', laco(firme(hi(pcm('fs244230-s')[int(4 * SR):int(7 * SR)], 70)), .5), .62, -10.7, True)
grave, canhao, fg = pcm('fs182429-s'), pcm('fs187767-s'), lambda n: norma(pcm('fogos-' + n))
poe('explosao0', soma((corta(norma(grave), 0, 1.7, .7), 0, .8), (corta(fg('cannon_02'), 0, 1.5, .6), 0, 1), (corta(norma(canhao), .16, 1.6, .7), .01, .6)), .95, -5.8)
poe('explosao1', soma((vel(corta(norma(grave), 0, 1.8, .7), 1.15), 0, .8), (corta(fg('cannon_01'), .09, 1.1, .6), 0, 1), (corta(fg('bang_06'), .01, 1.2, .6), .03, .6)), .92, -6.1)
poe('explosao2', soma((vel(corta(norma(grave), 0, 1.5, .7), .85), 0, .9), (vel(corta(norma(canhao), .16, 1.4, .7), .85), 0, 1), (corta(fg('bang_09'), 0, 1, .6), 0, .5)), .95, -5.6)
poe('barril', soma((corta(norma(grave), 0, 2, .7), 0, .7), (corta(norma(canhao), .16, 2.1, .7), 0, 1), (vel(corta(fg('cannon_04'), .02, .85, .6), .8), 0, .8)), .97, -6)
cap = pcm('fs210102-s')
for i, t in enumerate([.07, 2.33, 4.1, 5.45]): poe(f'capsula{i}', corta(cap, t, .42), .4, -20)
ric = pcm('fs148840-s')
for i, (t, s) in enumerate([(.03, .4), (.45, .4), (.87, .45), (1.36, .4)]): poe(f'ricochete{i}', corta(ric, t, s, .5), .5, -15)
imp = pcm('fs423301-s')
for i, t in enumerate([.11, .53, 1.2]): poe(f'acerto{i}', lo(corta(imp, t, .17, .5), 5200), .36, -14.5)
r1, r2, r3 = [norma(ler(f'{d}/{f}.wav')) for d, f in [('recarga', 'r1'), ('recarga2', 'r2'), ('recarga3', 'r3')]]
poe('recarrega', corta(r1, .1, 1.45, .15), .42, -15); poe('trocaSub', soma((lo(corta(r1, .1, 1.45, .15), 7000), 0, .8), (corta(r3, .03, .45, .3), 1.05, .7)), .74, -11); poe('trocaFuzil', soma((lo(corta(r2, .2, 1.35, .15), 7000), 0, 1), (lo(corta(r3, .03, .45, .3), 5000), .85, .8)), .78, -9.5)
poe('cadencia', soma((lo(corta(r3, .03, .45, .3), 6500), 0, 1), (vel(lo(corta(r3, .03, .45, .3), 6500), 1.08), .3, 1)), .7, -11)
V = {n: norma(apara(voz(n))) for n in ['3yell5', '2yell9', '1yell4', 'yell7', '3yell8', '2yell3', '2yell11', '3yell11', '1yell5', 'yell13', '3grunt1', '3grunt5']}
for i, n in enumerate(['3yell5', '2yell9', '1yell4', 'yell7']): poe(f'ordem{i}', corta(V[n], 0, .7, .3), .5, -11.5)
for i, ns in enumerate([['2yell11', '3yell8', '1yell4', '2yell3'], ['3yell11', '2yell9', 'yell13', '1yell5'], ['3yell8', 'yell7', '2yell3', '3yell5']]): poe(f'coro{i}', corta(soma(*[(V[n] if k == 0 else lo(vel(V[n], .96 + .03 * k), 3400), [0, .05, .09, .14][k], [1, .6, .55, .45][k]) for k, n in enumerate(ns)]), 0, .95, .35), .56, -11)
for i, n in enumerate(['3grunt1', '3grunt5']): poe(f'queda{i}', corta(V[n], 0, .5, .4), .6, -9)
hel = pcm('heli-h'); e = sg.fftconvolve(hel ** 2, np.ones(SR) / SR, 'same'); m = int(np.argmax(e)); m = min(max(m, 2 * SR), len(hel) - 2 * SR); poe('rotor', laco(firme(hel[m - int(1.3 * SR):m + int(1.3 * SR)], .8), .4), .5, -12, True)
# batalha ao longe: sem agudos e com um rastro de eco, para não se confundir com os tiros do pelotão
b1, b2 = norma(pcm('fs326442-s')), norma(pcm('fs404334-s')); q = int(10.5 * SR); d = lo(firme(b1[int(12 * SR):int(12 * SR) + q], 1.5), 1500) + .35 * hi(lo(firme(b2[int(5 * SR):int(5 * SR) + q], 1.5), 900), 90); eco = d.copy()
for t, g in [(.13, .45), (.29, .35), (.51, .25), (.83, .15)]: i = int(t * SR); eco[i:] += d[:-i] * g
poe('guerra', laco(eco, 1.2), .5, -15, True)
# tudo num arquivo só; os laços levam uma sobra repetida nas duas pontas, para a compressão não estragar a emenda
FOLGA, MARGEM = .06, .12; marca = np.zeros(int(.3 * SR)); marca[int(.05 * SR):int(.05 * SR) + 130] = .9 * np.sign(np.sin(np.arange(130) * .5) + 1e-6)  # estalo que o jogo procura para se alinhar
partes, tab, t = [marca], {}, len(marca) / SR
for n, x in S.items():
    if n in L: k = int(MARGEM * SR); x2 = np.concatenate([x[-k:], x, x[:k]]); ini = t + MARGEM
    else: x2, ini = x, t
    tab[n] = [round(ini, 4), round(len(x) / SR, 4)]; partes += [x2, np.zeros(int(FOLGA * SR))]; t += len(x2) / SR + int(FOLGA * SR) / SR
    print(n.ljust(12), f'{len(x)/SR:5.2f}s pico {np.abs(x).max():.2f} forte {forte(x):6.1f}', '(volta)' if n in L else '')
tudo = np.concatenate(partes); wavfile.write(SAIDA, SR, (tudo.clip(-1, 1) * 32767).astype('<i2')); json.dump({'tab': tab, 'lacos': sorted(L)}, open(TAB, 'w')); print('total', round(len(tudo) / SR, 1), 's')
