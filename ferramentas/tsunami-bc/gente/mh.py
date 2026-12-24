# Corpos do MakeHuman (CC0) -> forma e pose de repouso do jogo. Usado por reduz.py (Blender) e faz.py.
import numpy as np, gzip, json, os, itertools
RAIZ = os.environ.get('GENTE', 'C:/Users/Minhoca/Projetos/Estudio-Gente'); MP = RAIZ + '/mpfb/data'; PK = RAIZ + '/pacote'
def obj(f):
    v, t, F, g = [], [], [], ''
    for l in open(f, encoding='utf-8', errors='replace'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': v.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt': t.append([float(x) for x in p[1:3]])
        elif p[0] in 'go': g = p[1] if len(p) > 1 else ''
        elif p[0] == 'f': q = [a.split('/') for a in p[1:]]; F.append((g, [int(a[0]) - 1 for a in q], [int(a[1]) - 1 if len(a) > 1 and a[1] else 0 for a in q]))
    return np.array(v), np.array(t), F
def tri(F): return np.array([[a[0], a[i], a[i + 1]] for a in F for i in range(1, len(a) - 1)])
BASE, BUV, BF = obj(MP + '/3dobjs/base.obj'); CORPO = [f for f in BF if f[0] == 'body']
def alvo(n, V, w):
    f = f'{MP}/targets/{n}.target.gz'
    if w < 1e-4: return
    if not os.path.exists(f): return
    for l in gzip.open(f, 'rt', errors='replace'):
        p = l.split()
        if len(p) == 4 and p[0][0] != '#': V[int(p[0])] += np.array([float(x) for x in p[1:]]) * w
def partes(k, v):
    if k == 'gender': return [('female', 1 - v), ('male', v)]
    if k == 'age': return [('baby', 1 - v / .1875), ('child', v / .1875)] if v < .1875 else [('child', 1 - (v - .1875) / .3125), ('young', (v - .1875) / .3125)] if v < .5 else [('young', 2 - 2 * v), ('old', 2 * v - 1)]
    a, m, b = {'muscle': ('minmuscle', 'averagemuscle', 'maxmuscle'), 'weight': ('minweight', 'averageweight', 'maxweight'), 'cupsize': ('mincup', 'averagecup', 'maxcup'), 'firmness': ('minfirmness', 'averagefirmness', 'maxfirmness'), 'height': ('minheight', None, 'maxheight'), 'proportions': ('uncommonproportions', None, 'idealproportions')}[k]
    return [(n, w) for n, w in ([(a, 1 - 2 * v), (m, 2 * v)] if v < .5 else [(m, 2 - 2 * v), (b, 2 * v - 1)]) if n]
def molda(d):
    V = BASE.copy(); P = {k: [(n, w) for n, w in partes(k, d[k]) if w > 1e-4] for k in ('gender', 'age', 'muscle', 'weight', 'cupsize', 'firmness', 'height', 'proportions')}; P['race'] = list(d['race'].items())
    def soma(pre, ks, suf=''):
        for c in itertools.product(*[P[k] for k in ks]): alvo(pre + '-'.join(x[0] for x in c), V, float(np.prod([x[1] for x in c])))
    soma('macrodetails/', ['race', 'gender', 'age']); soma('macrodetails/universal-', ['gender', 'age', 'muscle', 'weight']); soma('macrodetails/height/', ['gender', 'age', 'muscle', 'weight', 'height']); soma('macrodetails/proportions/', ['gender', 'age', 'muscle', 'weight', 'proportions']); soma('breast/', ['gender', 'age', 'muscle', 'weight', 'cupsize', 'firmness'])
    for n, w in d.get('mais', {}).items(): alvo(n, V, w)
    return V
RIG = json.load(open(MP + '/rigs/standard/rig.game_engine.json')); RIG = RIG.get('bones', RIG); _p = lambda b: 0 if not RIG[b]['parent'] else 1 + _p(RIG[b]['parent']); RIG = {b: RIG[b] for b in sorted(RIG, key=_p)}; PESO = json.load(open(MP + '/rigs/standard/weights.game_engine.json'))['weights']
CUBO = {}
for g, f, _ in BF:
    if g.startswith('joint-'): CUBO.setdefault(g, set()).update(f)
NB = 19158; OSSOS = [b for b in RIG if b != 'Root']; W = np.zeros((len(BASE), len(OSSOS)))
for i, b in enumerate(OSSOS):
    for v, w in PESO.get(b, []): W[v, i] = w
s = W.sum(1); W[s > 0] /= s[s > 0][:, None]
def rot(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def eixo(e, t): e = e / np.linalg.norm(e); K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]]); return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
def repouso(V, alt):
    """leva para a pose do jogo (braços 30° abertos, pernas quase retas), em metros, de frente para -z, pés no chão. devolve V, juntas dos 13 ossos e transformações"""
    H = {b: V[list(CUBO[RIG[b]['head']['cube_name']])].mean(0) for b in RIG}; T = {b: V[list(CUBO[RIG[b]['tail']['cube_name']])].mean(0) if RIG[b]['tail']['strategy'] == 'CUBE' else H[b] + [0, 1, 0] for b in RIG}
    M = {'Root': (np.eye(3), np.zeros(3))}
    for b in RIG:
        if b == 'Root': continue
        R, t = M[RIG[b]['parent']]; h = R @ H[b] + t; d = R @ (T[b] - H[b]); s = 1 if b.endswith('_l') else -1; q = np.eye(3); n = b[:-2]
        if n in ('upperarm', 'lowerarm'): q = rot(d, np.array([s * .5, -.866, 0]))
        elif n == 'hand': f = R @ (H['middle_01' + b[-2:]] - H[b]); q = rot(f, np.array([s * .40, -.90, .12]))
        elif n == 'thigh': q = rot(d, np.array([s * .025, -1, 0]))
        elif n == 'calf': q = rot(d, np.array([s * .012, -1, -.035]))
        elif n == 'foot': q = np.linalg.inv(R)          # pé volta à posição original, reto no chão
        elif n[:-3] in ('index', 'middle', 'ring', 'pinky'):
            S = b[-2:]; u = R @ (H['index_01' + S] - H['hand' + S]); v = R @ (H['pinky_01' + S] - H['hand' + S]); nn = np.cross(u, v); nn = nn if nn[0] * s < 0 else -nn; q = eixo(np.cross(d, nn), {'1': .30, '2': .42, '3': .28}[n[-1]])
        R2 = q @ R; M[b] = (R2, h - R2 @ H[b])
    X = np.zeros_like(V); w = W.sum(1) > 0
    for i, b in enumerate(OSSOS): X += W[:, i:i + 1] * (V @ M[b][0].T + M[b][1])
    X[~w] = V[~w]; J = {b: M[b][0] @ H[b] + M[b][1] for b in RIG}; corpo = X[:13380]; k = alt / (corpo[:, 1].max() - corpo[:, 1].min()); y0 = corpo[:, 1].min(); z0 = J['thigh_l'][2]
    f = lambda p: np.stack([-(p[..., 0]), p[..., 1] - y0, -(p[..., 2] - z0)], -1) * k
    J = {b: f(p) for b, p in J.items()}; JJ = [J['pelvis'], J['spine_02'] * .5 + J['spine_01'] * .5, J['neck_01'], J['upperarm_l'], J['lowerarm_l'], J['upperarm_r'], J['lowerarm_r'], J['thigh_l'], J['calf_l'], J['foot_l'], J['thigh_r'], J['calf_r'], J['foot_r']]
    def leva(Vc, Wc): return f(sum(Wc[:, i:i + 1] * (Vc @ M[b][0].T + M[b][1]) for i, b in enumerate(OSSOS)))          # roupas e cabelos: mesma dobra
    return f(X), np.array(JJ), J, k, leva
# 13 ossos do jogo
def osso13(b):
    n = b.rsplit('_', 1)[0] if b[-2:] in ('_l', '_r') else b; d = b.endswith('_r')
    if n == 'pelvis': return 0
    if n.startswith('spine') or n == 'clavicle': return 1
    if n in ('neck_01', 'head'): return 2
    if n == 'upperarm': return 5 if d else 3
    if n == 'thigh': return 10 if d else 7
    if n == 'calf': return 11 if d else 8
    if n in ('foot', 'ball'): return 12 if d else 9
    return 6 if d else 4
W13 = np.zeros((len(BASE), 13))
for i, b in enumerate(OSSOS): W13[:, osso13(b)] += W[:, i]
# spine_01 divide entre a bacia e o tronco, para a cintura dobrar macia
i = OSSOS.index('spine_01'); W13[:, 1] -= W[:, i] * .5; W13[:, 0] += W[:, i] * .5
i = OSSOS.index('neck_01'); W13[:, 2] -= W[:, i] * .35; W13[:, 1] += W[:, i] * .35
def roupa(f):
    """lê .mhclo: para cada ponto, 3 pontos do corpo, pesos e afastamento"""
    I, B, D, esc, ok = [], [], [], {}, False
    for l in open(f, encoding='utf-8', errors='replace'):
        p = l.split()
        if not p: continue
        if p[0].endswith('_scale'): esc[p[0][0]] = (int(p[1]), int(p[2]), float(p[3]))
        elif p[0] == 'verts': ok = True
        elif ok and p[0][0].isdigit():
            if len(p) >= 9: I.append([int(x) for x in p[:3]]); B.append([float(x) for x in p[3:6]]); D.append([float(x) for x in p[6:9]])
            else: I.append([int(p[0])] * 3); B.append([1, 0, 0]); D.append([0, 0, 0])
        elif ok and I: break
    return np.array(I), np.array(B), np.array(D), esc
def veste(R, V):
    """V na pose original do MakeHuman"""
    I, B, D, esc = R; S = np.array([abs(V[esc[a][0], j] - V[esc[a][1], j]) / esc[a][2] if a in esc else 1 for j, a in enumerate('xyz')]); return (V[I] * B[:, :, None]).sum(1) + D * S

MED = dict(cupsize=.5, firmness=.6, height=.5, proportions=.75); RACA = dict(caucasian=.62, african=.24, asian=.14)
TIPOS = {
 'homem': (1.76, dict(MED, gender=1, age=.5, muscle=.66, weight=.46, race=RACA)),
 'barrigudo': (1.73, dict(MED, gender=1, age=.70, muscle=.42, weight=.88, proportions=.45, race=RACA, mais={'stomach/stomach-pregnant-incr': .55})),
 'mulher': (1.68, dict(MED, gender=0, age=.5, muscle=.52, weight=.47, race=RACA)),
 'crianca': (1.20, dict(MED, gender=.6, age=.25, muscle=.5, weight=.48, race=RACA)),
 'tia': (1.73, dict(MED, gender=0, age=.80, muscle=.42, weight=.80, cupsize=.62, firmness=.3, proportions=.45, race=dict(african=.5, caucasian=.4, asian=.1)))}
RED = {'homem': 'm', 'barrigudo': 'm', 'crianca': 'm', 'mulher': 'f', 'tia': 'f'}
BOCA = ['expression/units/caucasian/mouth-open']
def pronto(t, boca=0):
    alt, d = TIPOS[t]; V = molda(d); u = 'expression/units/caucasian/'
    for n, w in ((u + 'mouth-corner-puller', .75 if t == 'tia' else .35), (u + 'eyebrows-left-up', .45 if t == 'tia' else .2), (u + 'eyebrows-right-up', .45 if t == 'tia' else .2), (u + 'eyebrows-left-inner-up', .5 if t == 'tia' else .15), (u + 'eyebrows-right-inner-up', .5 if t == 'tia' else .15)): alvo(n, V, w)
    r = repouso(V, alt)
    if boca:
        V2 = V.copy()
        for b in BOCA: alvo(b, V2, boca)
        k = r[3]; return V2, (r[4](V2, W), *r[1:])
    return V, r
