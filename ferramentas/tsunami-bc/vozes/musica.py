# Música original do jet ski (eletrônica de festa, 128 batidas por minuto, sol menor). Tudo calculado aqui, sem amostra nem melodia de ninguém.
# python musica.py [amostra.wav] -> som/musica.bin com duas camadas que tocam juntas: 'base' (8 compassos) e 'solo' (16 compassos, entra com a velocidade e o turbo)
import sys, os, json, struct, numpy as np, scipy.signal as sg, scipy.io.wavfile as w
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A); from grita import adpcm
D, R = 48000, 24000; BAT = 22500; S16 = BAT // 4; COMP = BAT * 4; rng = np.random.default_rng(7)          # 22500 amostras por batida = 128 bpm exatos
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def poe(buf, i, x, v=1.0): np.add.at(buf, (int(i) + np.arange(len(x))) % len(buf), x * v)          # dá a volta: o fim emenda no começo
def filt(x, f, tipo='lp', o=2): return sg.sosfilt(sg.butter(o, f, tipo, fs=D, output='sos'), x)
def voltas(x, f, tipo='lp', o=2): return filt(np.concatenate([x, x]), f, tipo, o)[len(x):]
def env(n, a, d, s, r): t = np.arange(n + int(r * D)) / D; e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / d)); return e * np.clip((len(t) - np.arange(len(t))) / (r * D), 0, 1)
def serra(f, n, vozes=7, abre=.011):          # várias serras desafinadas, sem dobrar frequência
    t = np.arange(n) / D; y = np.zeros(n)
    for d in np.linspace(-1, 1, vozes) if vozes > 1 else [0]:
        g = f * (1 + d * abre); p = (t * g + rng.random()) % 1; dt = g / D; s = 2 * p - 1; a = p < dt; b = p > 1 - dt; q = p[a] / dt; s[a] -= q + q - q * q - 1; q = (p[b] - 1) / dt; s[b] -= q * q + q + q + 1; y += s * (1 - .35 * abs(d))
    return y / vozes ** .6
def piano(m, dur, v):
    f, n = hz(m), int((dur + .5) * D); t = np.arange(n) / D; y = np.zeros(n)
    for k in range(1, 15):
        g = f * k * np.sqrt(1 + .0004 * k * k)
        if g < 11000:
            for d in (-.0007, .0008): y += np.sin(2 * np.pi * g * (1 + d) * t + k) * k ** -1.05 * np.exp(-t * (1.6 + .55 * k)) * (.6 if k % 7 == 0 else 1)
    y += filt(rng.standard_normal(n), 2500) * np.exp(-t * 220) * .5; return y * np.minimum(1, t * 900) * np.where(t < dur, 1, np.exp(-(t - dur) * 16)) * v
t = np.arange(int(.34 * D)) / D; KICK = np.sin(2 * np.pi * (49 * t + 125 * .030 * (1 - np.exp(-t / .030)))) * np.exp(-t * 9.5) * np.minimum(1, (.34 - t) * 40) + filt(rng.standard_normal(len(t)), 5000) * np.exp(-t * 320) * .35
t = np.arange(int(.26 * D)) / D; PALMA = filt(rng.standard_normal(len(t)), [900, 5200], 'bp') * (sum(np.where(t > q, np.exp(-(t - q) * 170), 0) for q in (0, .011, .022)) * .7 + np.where(t > .028, np.exp(-(t - .028) * 20), 0))
def prato(d, k): t = np.arange(int(d * D)) / D; return filt(rng.standard_normal(len(t)), 7000, 'hp', 3) * np.exp(-t * k)
# dó menor com sétima | mi bemol | si bemol | sol menor e fá
AC = [[(60, 63, 67, 70)], [(58, 63, 67, 74)], [(58, 62, 65, 70)], [(58, 62, 67, 70), (57, 60, 65, 69)]]; BX = [[36], [39], [34], [43, 41]]
def bomba(n):          # tudo respira com o bumbo
    x = np.arange(n) % BAT / BAT; return .22 + .78 * np.clip(x / .62, 0, 1) ** 1.4
def base():
    n = COMP * 8; bat, dentro, ar = np.zeros(n), np.zeros(n), np.zeros(n)
    for b in range(32): poe(bat, b * BAT, KICK, .95); poe(bat, b * BAT + BAT // 2, prato(.16, 26), .20)
    for b in range(1, 32, 2): poe(bat, b * BAT, PALMA, .55); poe(ar, b * BAT, PALMA, .16)
    for i in range(128): poe(bat, i * S16 + (300 if i % 2 else 0), prato(.05, 95), .05 + .05 * (i % 4 == 3))
    poe(bat, 31 * BAT + 2 * S16, PALMA, .30); poe(bat, 31 * BAT + 3 * S16, PALMA, .42)
    for c in range(8):
        k = c % 4; ini = c * COMP
        for s in ([0, 3, 6, 8, 11, 14] if c % 2 == 0 else [0, 3, 6, 10, 12, 14]):
            q = AC[k][min(len(AC[k]) - 1, s // 8)]
            for m in q + (q[0] + 12,): x = piano(m, .20 if s != 0 else .34, .115 * (1.15 if s in (0, 6) else .9)); poe(dentro, ini + s * S16, x); poe(ar, ini + s * S16, x, .30)
        for s in range(16):          # baixo no contratempo
            if s % 4 == 0: continue
            f = hz(BX[k][min(len(BX[k]) - 1, s // 8)] + (12 if s % 8 == 7 else 0)); m = int(S16 * .82); e = env(m, .004, .09, .45, .02); x = serra(f, len(e), 2, .004); poe(dentro, ini + s * S16, (filt(x, 620) * .8 + np.sin(2 * np.pi * f * np.arange(len(e)) / D) * .75) * e, .34 if s % 4 == 2 else .24)
        for j, q in enumerate(AC[k]):          # colchão
            L = COMP // len(AC[k])
            for m in q: x = serra(hz(m), L + int(.05 * D), 5, .009); x *= np.minimum(1, np.minimum(np.arange(len(x)) / 1500, (len(x) - np.arange(len(x))) / 2400)); poe(dentro, ini + j * L, filt(x, 2300), .050)
    return bat, dentro, ar
# melodia própria: (dezesseis avos, nota, duração); pergunta, resposta, pergunta, subida
F1 = [(0, 67, 3), (3, 70, 3), (6, 72, 2), (10, 70, 2), (12, 67, 2), (14, 65, 2), (16, 67, 4), (22, 63, 2), (24, 65, 2), (26, 67, 4), (32, 65, 3), (35, 62, 3), (38, 65, 2), (42, 70, 4), (48, 69, 3), (51, 67, 3), (54, 70, 2), (56, 69, 3), (59, 65, 3), (62, 62, 2)]
F2 = [(0, 67, 3), (3, 70, 3), (6, 72, 2), (10, 74, 2), (12, 72, 2), (14, 70, 2), (16, 74, 4), (22, 72, 2), (24, 70, 2), (26, 67, 4), (32, 70, 3), (35, 74, 3), (38, 77, 2), (42, 74, 4), (48, 74, 3), (51, 72, 3), (54, 70, 2), (56, 72, 6)]
def solo():
    n = COMP * 16; dentro, ar, bat = np.zeros(n), np.zeros(n), np.zeros(n)
    for v, F in enumerate([F1, F2, F1, F2]):
        o = v * 4 * COMP
        for s, m, d in F:
            e = env(int(d * S16 * .92), .004, .22, .55, .07)
            for dm, g in ((12, .20), (0, .13)) + (((19 if (m + 7) % 12 in (0, 2, 3, 5, 7, 9, 10) else 16), .05),) * (v > 1): x = serra(hz(m + dm), len(e), 7, .010) * e; x = filt(x, 6800); poe(dentro, o + s * S16, x, g); poe(ar, o + s * S16, x, g * .55)
        for c in range(4):          # brilho em semicolcheias
            q = AC[c]
            for s in range(16):
                a = q[min(len(q) - 1, s // 8)]; m = a[[0, 2, 1, 3, 2, 1, 3, 2][s % 8]] + 24; e = env(int(S16 * .5), .002, .045, 0, .03); x = serra(hz(m), len(e), 2, .005) * e; poe(dentro, o + c * COMP + s * S16, filt(x, 5200), .055); poe(ar, o + c * COMP + s * S16, x, .035)
    for c in (0, 8): poe(bat, c * COMP, prato(1.9, 2.3), .26)
    for c0 in (6, 14):          # rufo e subida antes de recomeçar
        L = 2 * COMP; u = np.arange(L) / L; r = rng.standard_normal(L); s = sum(filt(r, [f, f * 2.0], 'bp', 1) * np.exp(-((u - i / 5) * 5.5) ** 2) for i, f in enumerate([500, 900, 1600, 2800, 4800, 7600])); poe(bat, c0 * COMP, s * u ** 2, .16)
        for i in range(32):
            if i < 16 and i % 2: continue
            poe(bat, c0 * COMP + i * S16, PALMA[:int(.1 * D)] * np.linspace(1, 0, int(.1 * D)), .06 + .20 * (i / 32) ** 2)
    return bat, dentro, ar
def sala(x, dur=1.5):          # eco de salão, também dando a volta
    m = int(dur * D); h = rng.standard_normal(m) * np.exp(-np.arange(m) / D * 4.2); h[:int(.018 * D)] = 0; h = filt(filt(h, 6500), 280, 'hp'); h /= np.sqrt((h * h).sum()); n = len(x); return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(h, n), n)
def mistura(p, atraso=0):
    bat, dentro, ar = p; n = len(bat); ec = ar + (np.roll(ar, 3 * S16) * .45 + np.roll(ar, 6 * S16) * .22) * atraso; y = bat + (voltas(dentro, 130 if atraso else 30, 'hp') + sala(ec) * (.55 if atraso else .42) + (ec - ar) * .8) * bomba(n); return voltas(y, 11000, 'lp', 4)
b, s = mistura(base()), mistura(solo(), 1); b, s = [x + voltas(x, 1500, 'hp', 1) * k for x, k in ((b, .9), (s, .6))]; b *= .17 / np.sqrt((b * b).mean()); s *= .115 / np.sqrt((s * s).mean())
junto = np.tile(b, 2) + s; print('rms base %.3f solo %.3f | pico %.2f' % (np.sqrt((b * b).mean()), np.sqrt((s * s).mean()), abs(junto).max()))
lim = lambda x: np.tanh(x * 1.05) / 1.05
def guarda(P):
    nova, out = {}, b''
    for k, x in P.items(): y = np.roll(sg.resample_poly(np.concatenate([x[-4800:], x, x[:4800]]), 1, 2)[2400:-2400], 1); y = np.concatenate([y, y[:3]]) * .92; nova[k] = [len(out), len(y)]; out += adpcm(np.clip(y, -1, 1)) + b'\0' * (len(y) % 2 * 0)
    h = json.dumps({'taxa': R, 'n': nova}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); arq = os.path.join(A, '../../../jogos/tsunami-bc/som/musica.bin'); open(arq, 'wb').write(struct.pack('<I', len(h)) + h + out); print('musica.bin', os.path.getsize(arq))
b, s = lim(b), lim(s); guarda({'base': b, 'solo': s})
if len(sys.argv) > 1: B2 = np.concatenate([b, np.tile(b, 2) + s]); w.write(sys.argv[1], D, (lim(B2 * .8) * 32000).astype(np.int16))
