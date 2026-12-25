# Funk original dos carros (128 batidas por minuto, fá menor). Tudo calculado aqui: nenhuma amostra, letra ou melodia de terceiros.
# python funk.py [amostra.wav] -> som/funk.bin: 'som' (8 compassos) e 'lata' (2 compassos: a placa batendo junto com o grave)
import sys, os, json, struct, numpy as np, scipy.signal as sg, scipy.io.wavfile as w
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A); from grita import adpcm
D, R = 48000, 24000; BAT = 22500; S = BAT // 4; COMP = BAT * 4; rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def poe(b, i, x, v=1.0): np.add.at(b, (int(i) + np.arange(len(x))) % len(b), x * v)
def filt(x, f, tipo='lp', o=2): return sg.sosfilt(sg.butter(o, f, tipo, fs=D, output='sos'), x)
def T(d): return np.arange(int(d * D)) / D
GRAVE = [[0, 8, 10], [0, 7, 8, 10]]; CAIXA = [[3, 6, 12], [3, 6, 12, 14]]          # passos (16 por compasso) do grave e da caixa; os do grave estão repetidos em cena/funk.js
def grave(f, d=.42):          # bumbo que escorrega e vira baixo, estourado
    t = T(d); fase = 2 * np.pi * (f * t + 95 * .022 * (1 - np.exp(-t / .022))); y = np.sin(fase) * np.exp(-t * 5.0) * np.minimum(1, (d - t) * 25); y = np.tanh(y * 5.5) * .8; return filt(y, 1500) + filt(rng.standard_normal(len(t)), 3500) * np.exp(-t * 300) * .4
def caixa(): t = T(.17); return filt(rng.standard_normal(len(t)), [900, 7000], 'bp') * np.exp(-t * 26) * 1.1 + np.sin(2 * np.pi * (185 * t + 60 * .012 * (1 - np.exp(-t / .012)))) * np.exp(-t * 32) * .7
def tambor(f): t = T(.16); return np.sin(2 * np.pi * (f * t + f * .5 * .010 * (1 - np.exp(-t / .010)))) * np.exp(-t * 27) + filt(rng.standard_normal(len(t)), [1500, 5000], 'bp') * np.exp(-t * 150) * .3
def prato(): t = T(.05); return filt(rng.standard_normal(len(t)), 6500, 'hp') * np.exp(-t * 90)
def corneta(m, d):          # solo de teclado meio desafinado, com vibrato
    t = T(d + .05); f = hz(m) * (1 + .006 * np.sin(2 * np.pi * 6 * t) * np.minimum(1, t * 6)); p = np.cumsum(f) / D; y = sum(np.sin(2 * np.pi * p * k) / k for k in (1, 3, 5, 7)) + .4 * np.sin(4 * np.pi * p * 1.004); return filt(y, 3800) * np.minimum(1, t * 200) * np.exp(-t * 2.2) * np.minimum(1, (d + .05 - t) * 40)
def ei():          # coro "ê!" de formantes, sem palavra
    t = T(.24); y = np.zeros(len(t))
    for k in range(5): f = 150 * (1 + .05 * (k - 2)) * (1.12 - .5 * t); p = np.cumsum(f) / D + rng.random(); y += 2 * (p % 1) - 1
    return sum(filt(y, [a * .88, a * 1.12], 'bp', 1) * g for a, g in ((480, 1), (1950, .7), (2600, .4))) * np.exp(-t * 9) * np.minimum(1, t * 120)
n = COMP * 8; y = np.zeros(n); baixo = [29, 29, 32, 27, 29, 29, 34, 27]
SOLO = [(0, 72, 2), (3, 72, 2), (6, 75, 2), (8, 72, 2), (11, 70, 1), (12, 68, 3), (16, 72, 2), (19, 72, 2), (22, 75, 2), (24, 77, 3), (28, 75, 3), (32, 75, 2), (35, 75, 2), (38, 73, 2), (40, 72, 2), (43, 70, 1), (44, 68, 3), (48, 70, 2), (51, 72, 1), (52, 70, 2), (56, 65, 5)]
for c in range(8):
    o = c * COMP; k = c % 2
    for s in GRAVE[k]: poe(y, o + s * S, grave(hz(baixo[c] + 12 * 0) * 1.0 * 1.26), .95)
    for s in CAIXA[k]: poe(y, o + s * S, caixa(), .62)
    for s, f, v in ((2, 330, .3), (4, 250, .34), (5, 330, .24), (9, 250, .28), (11, 330, .34), (13, 410, .30), (14, 330, .3), (15, 250, .3)): poe(y, o + s * S, tambor(f), v)
    for s in range(0, 16, 2): poe(y, o + s * S, prato(), .16)
    if c not in (3, 7): poe(y, o + 4 * S, ei(), .34)
    if c in (3, 7):
        for s in (8, 10, 12, 13, 14, 15): poe(y, o + s * S, caixa(), .3 + .03 * (s - 8))
for v in range(2):
    for s, m, d in SOLO: poe(y, v * 4 * COMP + s * S, corneta(m, d * S / D), .17 + .04 * v)
y = np.tanh(y * 1.5) * .8
# a placa: chapa fina presa por dois parafusos, matraqueando enquanto o grave dura
m = COMP * 2; l = np.zeros(m)
def chapa():
    t = T(.030); return sum(np.sin(2 * np.pi * f * (1 + rng.normal() * .01) * t + rng.random() * 6) * np.exp(-t * q) * g for f, q, g in ((1130, 150, 1), (2410, 190, .8), (3720, 240, .6), (5290, 320, .4))) + filt(rng.standard_normal(len(t)), 2500, 'hp') * np.exp(-t * 600) * .7
for c in range(2):
    for s in GRAVE[c]:
        t = .012
        while t < .30: poe(l, c * COMP + s * S + t * D, chapa(), np.exp(-t * 6.5) * rng.uniform(.55, 1)); t += .0185 * rng.uniform(.85, 1.2)
l *= .75 / abs(l).max(); y *= .85 / abs(y).max(); print('rms som %.3f lata %.3f' % (np.sqrt((y * y).mean()), np.sqrt((l * l).mean())))
nova, out = {}, b''
for k, x in (('som', y), ('lata', l)): z = np.roll(sg.resample_poly(np.concatenate([x[-4800:], x, x[:4800]]), 1, 2)[2400:-2400], 1); z = np.concatenate([z, z[:3]]) * .95; nova[k] = [len(out), len(z)]; b = adpcm(np.clip(z, -1, 1)); out += b
h = json.dumps({'taxa': R, 'n': nova}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); arq = os.path.join(A, '../../../jogos/tsunami-bc/som/funk.bin'); open(arq, 'wb').write(struct.pack('<I', len(h)) + h + out); print('funk.bin', os.path.getsize(arq))
if len(sys.argv) > 1: w.write(sys.argv[1], D, (np.clip(y * .8 + np.tile(l, 4) * .28, -1, 1) * 32000).astype(np.int16))
