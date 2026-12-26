# Poe as falas do tiozao, da policia e da Defesa Civil em som/gritos.bin (fala_tio, fala_pega, fala_mao, fala_defesa).  python falas.py <pasta com os .wav de fala.ps1>
import sys, os, json, struct, numpy as np, scipy.signal as sg, scipy.io.wavfile as w
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A); from grita import adpcm
arq = os.path.join(A, '../../../jogos/tsunami-bc/som/gritos.bin'); R = 22050
def le(n):
    sr, x = w.read(f'{sys.argv[1]}/{n}.wav'); x = x.astype(float) / 32768
    x = x.mean(1) if x.ndim > 1 else x; x = sg.resample_poly(x, R, sr) if sr != R else x
    k = np.where(np.abs(x) > .015)[0]; return x[max(0, k[0] - 300):k[-1] + 1500]
def eq(x, lo, hi, f0, g): 
    b = sg.sosfiltfilt(sg.butter(2, [lo, hi], 'bp', fs=R, output='sos'), x); p = sg.sosfiltfilt(sg.butter(2, [f0 * .7, f0 * 1.4], 'bp', fs=R, output='sos'), x); return b + p * g
def fim(y, rms): y = np.tanh(y / np.sqrt((y * y).mean()) * rms); y[:200] *= np.linspace(0, 1, 200); y[-1200:] *= np.linspace(1, 0, 1200); return y * .89 / np.abs(y).max()
S = {}
x = le('tio'); t = np.arange(int(len(x) * 1.09)) / 1.09; x = np.interp(t, np.arange(len(x)), x); S['fala_tio'] = fim(eq(x, 85, 6500, 260, .5), .30)          # mais grave e arrastado
for n in ('pega', 'mao'): x = le(n); x = eq(x, 190, 7000, 1500, .9); S['fala_' + n] = fim(np.tanh(x * 5) * .6 + x, .42)                                          # voz forcada, de quem grita
S['fala_defesa'] = fim(eq(le('defesa'), 380, 4200, 1900, .8), .30)                                                                                             # saindo do celular
B = open(arq, 'rb').read(); n = struct.unpack('<I', B[:4])[0]; c = json.loads(B[4:4 + n]); d = B[4 + n:]; nova, out = {}, b''; assert c['taxa'] == R, c['taxa']
for q, (i, t) in c['n'].items():
    if q not in S: nova[q] = [len(out), t]; out += d[i:i + (t + 1) // 2]
for q, y in S.items(): nova[q] = [len(out), len(y)]; out += adpcm(y); print(q, round(len(y) / R, 2), 's')
h = json.dumps({'taxa': R, 'n': nova}, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(arq, 'wb').write(struct.pack('<I', len(h)) + h + out); print('gritos.bin', len(B), '->', os.path.getsize(arq))
