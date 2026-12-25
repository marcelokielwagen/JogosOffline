# Movimentos gravados (Universal Animation Library, Quaternius, CC0) -> gente/movimentos.bin, já nos 13 ossos do jogo.
# python movimentos.py <ual.zip>. Cada quadro: 13 ossos x (x, y, z) + altura e avanço da bacia, inteiros de 16 bits (radianos ou metros x 5000), 30 quadros por segundo.
import sys, os, json, struct, zipfile, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); JOGO = os.path.join(A, '../../../jogos/tsunami-bc/gente')
b = zipfile.ZipFile(sys.argv[1]).read('Animation Library[Standard]/Godot/AnimationLibrary_Godot_Standard.glb'); n = struct.unpack('<I', b[12:16])[0]; G = json.loads(b[20:20 + n]); B = b[28 + n:]
def acc(i): a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]; assert a['componentType'] == 5126 and 'byteStride' not in v; return np.frombuffer(B, '<f4', a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k).astype(float)
def mq(q): x, y, z, w = q / np.linalg.norm(q); return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
NO = G['nodes']; PAI = {c: i for i, q in enumerate(NO) for c in q.get('children', [])}; ID = {q.get('name'): i for i, q in enumerate(NO)}
def mundo(an, t):          # rotação e posição de cada osso no instante t (an = None: repouso)
    M = {}
    def f(i):
        if i in M: return M[i]
        q = NO[i]; R = np.array(q.get('rotation', [0, 0, 0, 1.])); P = np.array(q.get('translation', [0, 0, 0.])); E = np.array(q.get('scale', [1, 1, 1.]))
        if an:
            for tipo, (T, V) in an.get(i, {}).items():
                k = np.clip(np.searchsorted(T, t) - 1, 0, max(0, len(T) - 2)); u = 0 if len(T) < 2 else np.clip((t - T[k]) / (T[k + 1] - T[k]), 0, 1); a, c = V[k], V[min(k + 1, len(V) - 1)]
                if tipo == 'rotation' and a @ c < 0: c = -c
                v = a + (c - a) * u
                if tipo == 'rotation': R = v
                elif tipo == 'translation': P = v
        L = mq(R)
        if i in PAI: r, p, e = f(PAI[i]); M[i] = (r @ L, p + r @ (e * P), e * E)
        else: M[i] = (L, P, E)
        return M[i]
    return {k: f(ID[k]) for k in OSSOS + PONTAS}
OSSOS = ['DEF-hips', 'DEF-spine.003', 'DEF-head', 'DEF-upper_arm.L', 'DEF-forearm.L', 'DEF-upper_arm.R', 'DEF-forearm.R', 'DEF-thigh.L', 'DEF-shin.L', 'DEF-foot.L', 'DEF-thigh.R', 'DEF-shin.R', 'DEF-foot.R']; PONTAS = ['DEF-hand.L', 'DEF-hand.R', 'DEF-toe.L', 'DEF-toe.R']; PAIJ = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 8, 0, 10, 11]
V = np.diag([-1., 1, -1])          # lá a pessoa olha para +z; no jogo, para -z
g = open(os.path.join(JOGO, 'gente.bin'), 'rb').read(); cab = json.loads(g[4:4 + struct.unpack('<I', g[:4])[0]]); H = cab['tipos']['homem']; J = np.array(H['juntas'], float)
R0 = mundo(None, 0); un = lambda v: v / np.linalg.norm(v)
def gira(a, c):          # menor giro que leva a até c
    v, k = np.cross(a, c), a @ c; X = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + X + X @ X / (1 + k)
C = [np.eye(3)] * 13; dr = lambda a, c: un(V @ (R0[c][1] - R0[a][1])); baixo = np.array([0, -1., 0])
for i, f in ((3, 4), (4, 'DEF-hand.L'), (5, 6), (6, 'DEF-hand.R')): C[i] = gira(baixo, dr(OSSOS[i], f if isinstance(f, str) else OSSOS[f]))          # no jogo, braço zerado = caído ao lado do corpo
for i in (7, 8, 10, 11): C[i] = gira(un(J[i + 1] - J[i]), dr(OSSOS[i], OSSOS[i + 1]))
ESC = J[7][1] / R0['DEF-thigh.L'][1][1]; print('escala %.3f' % ESC)
def euler(R): return [np.arctan2(R[2, 1], R[1, 1]), np.arctan2(R[0, 2], R[0, 0]), np.arcsin(np.clip(-R[0, 1], -1, 1))]
def pe(W):          # ponto mais baixo dos pés no boneco do jogo, com a bacia na altura de repouso
    m = []; y = []
    for l in (7, 10):
        p = J[0] + W[0] @ (J[l] - J[0]); p = p + W[l] @ (J[l + 1] - J[l]); p = p + W[l + 1] @ (J[l + 2] - J[l + 1])
        for q in ([0, -J[l + 2][1], .05], [0, -J[l + 2][1], -.15]): z = p + W[l + 2] @ np.array(q); m.append(z[1]); y.append(z[2])
    return min(m), m, y
def clipe(nome, laco, fase=0):
    a = next(x for x in G['animations'] if x['name'] == nome); an = {}
    for c in a['channels']: s = a['samplers'][c['sampler']]; an.setdefault(c['target']['node'], {})[c['target']['path']] = (acc(s['input'])[:, 0], acc(s['output']))
    dur = max(acc(s['input']).max() for s in a['samplers']); N = round(dur * 30); T = np.arange(N + (0 if laco else 1)) / 30 * (dur * 30 / N); Q, frente, solo = [], [], []
    fonte0 = min(R0[k][1][1] for k in PONTAS[2:])
    for t in T:
        M = mundo(an, t); solo.append([min(M['DEF-foot' + k][1][1] - R0['DEF-foot' + k][1][1], M['DEF-toe' + k][1][1] - R0['DEF-toe' + k][1][1]) for k in ('.L', '.R')]); W = [V @ M[o][0] @ R0[o][0].T @ V @ C[i] for i, o in enumerate(OSSOS)]; L = [W[i] if PAIJ[i] < 0 else W[PAIJ[i]].T @ W[i] for i in range(13)]; h = M['DEF-hips'][1] - R0['DEF-hips'][1]; chao = min(min(M[k][1][1] - R0[k][1][1] for k in PONTAS[2:]), min(M[k][1][1] - R0[k][1][1] for k in ('DEF-foot.L', 'DEF-foot.R')))
        y = h[1] * ESC if nome == 'Roll' else (max(chao, 0) * ESC if fase else 0) - pe(W)[0]; Q.append(sum([euler(r) for r in L], []) + [y, -h[2] * ESC]); frente.append(pe(W)[2])
    Q = np.array(Q); Q[:, :39] = np.unwrap(Q[:, :39], axis=0); Q[:, :39] -= np.round(Q[0, :39] / 6.28319) * 6.28319
    vel = 0
    if fase:          # quadro 0 = calcanhar esquerdo mais à frente; velocidade natural = quanto o pé apoiado recua por segundo
        F = np.array(frente)[:, [0, 2]]; k = int(F[:, 0].argmin()); Q = np.roll(Q, -k, axis=0); F = np.roll(F, -k, axis=0); d = np.diff(F, axis=0, append=F[:1]) * 30; X = np.roll(np.array(solo), -k, axis=0); vel = float(np.median(d[(X < X.min() + .025) & (d > 0)]))
    if laco: Q[:, 40] -= Q[:, 40].mean()
    print('%-18s %3d quadros %.2f s  altura %.2f a %.2f  vel %.2f  giro bacia %.1f' % (nome, len(Q), dur, Q[:, 39].min(), Q[:, 39].max(), vel, Q[-1, 0])); return Q, dur, vel
L = {'parado': ('Idle_Loop', 1), 'conversa': ('Idle_Talking_Loop', 1), 'anda': ('Walk_Loop', 1, 1), 'trota': ('Jog_Fwd_Loop', 1, 1), 'corre': ('Sprint_Loop', 1, 1), 'pula': ('Jump_Start', 0), 'ar': ('Jump_Loop', 1), 'cai': ('Jump_Land', 0), 'rola': ('Roll', 0), 'danca': ('Dance_Loop', 1), 'dirige': ('Driving_Loop', 1), 'susto': ('Hit_Chest', 0)}
out, cb = b'', {}
for k, a in L.items(): Q, dur, vel = clipe(*a); cb[k] = [len(out) // 2, len(Q), round(float(dur), 4), a[1], round(vel, 3)]; out += np.clip(np.round(Q * 5000), -32767, 32767).astype('<i2').tobytes()
h = json.dumps(cb, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(os.path.join(JOGO, 'movimentos.bin'), 'wb').write(struct.pack('<I', len(h)) + h + out); print('movimentos.bin', len(out) + len(h) + 4)
