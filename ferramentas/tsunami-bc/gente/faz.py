# Monta gente/gente.bin e as texturas das pessoas. Antes: reduz.py (Blender). python -I não serve aqui (usa mh.py ao lado).  python faz.py
import mh, numpy as np, json, struct, os, sys
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
FEITO = mh.RAIZ + '/feito'; SAI = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../jogos/tsunami-bc/gente')); R = np.load(FEITO + '/reduz.npz'); FC = [f[1] for f in mh.CORPO]; TC = mh.tri(FC); PK = mh.PK
def normais(P, T): n = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); [np.add.at(n, T[:, k], f) for k in range(3)]; return n / (np.linalg.norm(n, axis=1)[:, None] + 1e-12)
def dois(w): o = np.argsort(-w, 1)[:, :2]; a = np.take_along_axis(w, o, 1); return np.column_stack([o, a[:, 1] / (a.sum(1) + 1e-9)])
class Pacote:
    def __init__(s): s.b = b''; s.c = {'tipos': {}}
    def poe(s, a): s.b += b'\0' * (-len(s.b) % 4); o = len(s.b); s.b += a.tobytes(); return o
    def peca(s, P, N, uv, w2, cod, T, ao=None, bo=None):
        n = len(P); q = np.zeros((n, 4), '<i2'); q[:, :3] = np.round(P * 14000); nn = np.zeros((n, 4), 'i1'); nn[:, :3] = np.round(N * 127); nn[:, 3] = 127 if ao is None else np.clip(ao * 127, 0, 127); w = np.zeros((n, 4), 'u1'); w[:, 0] = w2[:, 0]; w[:, 1] = w2[:, 1]; w[:, 2] = np.round(w2[:, 2] * 255); w[:, 3] = cod
        r = {'n': n, 'i': len(T) * 3, 'P': s.poe(q), 'N': s.poe(nn), 'U': s.poe(np.round(np.clip(uv, 0, 1) * 65535).astype('<u2')), 'W': s.poe(w), 'I': s.poe(T.astype('<u2'))}
        if bo is not None: b = np.zeros((n, 4), 'i1'); b[:, :3] = np.clip(np.round(bo * 127 / .05), -127, 127); r['B'] = s.poe(b)
        return r
K = Pacote(); CAB = ['short02', 'short04', 'afro01', 'long01', 'ponytail01', 'bob01']; USA = {'homem': [0, 1, 2], 'barrigudo': [1], 'crianca': [0, 1], 'mulher': [3, 4, 5, 2], 'tia': [4]}
OLHO = (.805, .985, .18)          # onde o olho entra na textura da pele: u0, v de cima, tamanho
ov, ou, of = mh.obj(f'{PK}/eyes/low-poly/low-poly.obj'); OR = mh.roupa(f'{PK}/eyes/low-poly/low-poly.mhclo')
def junta_uv(F, FU): d = {}; T = []; [T.append([d.setdefault((a, b), len(d)) for a, b in zip(f, u)]) for f, u in zip(F, FU)]; k = np.array(list(d)); return k[:, 0], k[:, 1], mh.tri(T)
for t in mh.TIPOS:
    s = mh.RED[t]; V, (X, J, JJ, k, leva) = mh.pronto(t); _, (Xb, *_r) = mh.pronto(t, 1); NX = normais(X[:13380], TC); saida = {'corpo': [], 'cab': {}, 'juntas': np.round(J, 4).tolist(), 'topo': float(X[:13380, 1].max()), 'mao': np.round(JJ['hand_r'] * .35 + JJ['middle_01_r'] * .65, 4).tolist()}
    ip, iu, it = junta_uv([f[1] for f in of], [f[2] for f in of]); EP = leva(mh.veste(OR, V), (mh.W[OR[0]] * OR[1][:, :, None]).sum(1)); EN = normais(EP, mh.tri([f[1] for f in of])); eu = ou[iu] * OLHO[2] + [OLHO[0], OLHO[1] - OLHO[2]]
    for n in '012':
        I, B, uv, T = [R[f'corpo_{s}{n}_{q}'] for q in ('i', 'b', 'uv', 't')]; f = lambda A: (A[I] * B[:, :, None]).sum(1); P = f(X); N = f(NX); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; w = dois(f(mh.W13)); bo = f(Xb - X); T = T[:, ::1]
        if 1: P, N, uv, w, bo, T, cod = np.vstack([P, EP[ip]]), np.vstack([N, EN[ip]]), np.vstack([uv, eu]), np.vstack([w, np.tile([2, 1, 0], (len(ip), 1))]), np.vstack([bo, np.zeros((len(ip), 3))]), np.vstack([T, it + len(P)]), np.r_[np.zeros(len(P)), np.full(len(ip), 11)]
        saida['corpo'].append(K.peca(P, N, uv, w, cod, T, None, bo if n != '2' else None))
    # roupas
    for nome, arq, cod in (('camisa', 'male_casualsuit04' if s == 'm' else 'female_casualsuit02', 8), ('calca', 'male_casualsuit04' if s == 'm' else 'female_casualsuit02', 9), ('top', 'female_sportsuit01', 8)):
        if f'{nome}_{s}0_i' not in R or t == 'tia' and nome != 'camisa': continue
        d = f'{PK}/clothes/{arq}/{arq}'; cv, cu, cf = mh.obj(d + '.obj'); r = mh.roupa(d + '.mhclo'); Wc = (mh.W[r[0]] * r[1][:, :, None]).sum(1); W3 = (mh.W13[r[0]] * r[1][:, :, None]).sum(1); P0 = leva(mh.veste(r, V), Wc); Tc = mh.tri([f[1] for f in cf]); N0 = normais(P0, Tc); ao = np.array(Image.open(d + '_ao.png').convert('L')) / 255.; saida[nome] = []
        for n in '012':
            I, B, uv, T = [R[f'{nome}_{s}{n}_{q}'] for q in ('i', 'b', 'uv', 't')]; f = lambda A: (A[I] * B[:, :, None]).sum(1); P = f(P0); N = f(N0); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
            if cod == 9 and s == 'm': h = np.clip((J[7][1] + .02 - P[:, 1]) / (J[7][1] - J[8][1]), 0, 1); P = P + N * (.004 + .022 * h * J[7][1])[:, None] * [1, .2, 1]
            else: P = P + N * (.003 if cod == 8 else .002)
            h, l = ao.shape; a = ao[np.clip(((1 - uv[:, 1]) * h).astype(int), 0, h - 1), np.clip((uv[:, 0] * l).astype(int), 0, l - 1)]; a = np.maximum(a, .45); saida[nome].append(K.peca(P, N, uv, dois(f(W3)), cod, T, a))
    # cabelos: cartões com fios (perto) e um capacete simples (longe)
    for c in USA[t]:
        d = f'{PK}/hair/{CAB[c]}/{CAB[c]}'; cv, cu, cf = mh.obj(d + '.obj'); r = mh.roupa(d + '.mhclo'); H1 = np.zeros((len(cv), len(mh.OSSOS))); H1[:, mh.OSSOS.index('head')] = 1; P0 = leva(mh.veste(r, V), H1); N0 = normais(P0, mh.tri([f[1] for f in cf])); ce = JJ['head'] * [1, 1, 1] + [0, .075 * J[2][1] / 1.5, 0]
        esf = P0 - ce; esf /= np.linalg.norm(esf, axis=1)[:, None]; N0 = N0 * np.sign((N0 * esf).sum(1))[:, None]; N0 = N0 * .45 + esf * .55; N0 /= np.linalg.norm(N0, axis=1)[:, None]; b = np.clip((J[2][1] + .02 - P0[:, 1]) / .22, 0, 1) * .75; w = np.column_stack([np.full(len(P0), 2), np.full(len(P0), 1), b * .66])
        ip2, iu2, it2 = junta_uv([f[1] for f in cf], [f[2] for f in cf]); uv = (np.clip(cu[iu2], .002, .998) + [c % 3, 1 - c // 3]) / [3, 2]; g = [K.peca(P0[ip2], N0[ip2], uv, w[ip2], 1, it2)]
        NA, NE = 14, 8; D = np.linalg.norm(P0 - ce, axis=1); az = np.arctan2(esf[:, 0], esf[:, 2]); el = np.arcsin(np.clip(esf[:, 1], -1, 1)); G = np.full((NE + 1, NA), np.nan); els = np.linspace(-1.35, 1.571, NE + 1)
        for i, e in enumerate(els):
            for j in range(NA): a = j / NA * 2 * np.pi - np.pi; u = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); m = esf @ u > .955; G[i, j] = np.percentile(D[m], 80) if m.sum() > 5 else np.nan
        Pq = np.array([ce + np.array([np.sin(j / NA * 2 * np.pi - np.pi) * np.cos(e), np.sin(e), np.cos(j / NA * 2 * np.pi - np.pi) * np.cos(e)]) * (0 if np.isnan(G[i, j]) else G[i, j]) for i, e in enumerate(els) for j in range(NA)]); Tq = []
        for i in range(NE):
            for j in range(NA):
                a, b2, c2, d2 = i * NA + j, i * NA + (j + 1) % NA, (i + 1) * NA + j, (i + 1) * NA + (j + 1) % NA
                for tr in ((a, b2, d2), (a, d2, c2)):
                    if not any(np.isnan(G.ravel()[q]) for q in tr): Tq.append(tr)
        Tq = np.array(Tq); Nq = normais(Pq, Tq); e2 = Pq - ce; Tq = Tq if (Nq * e2).sum() > 0 else Tq[:, ::-1]; Nq = normais(Pq, Tq); bq = np.clip((J[2][1] + .02 - Pq[:, 1]) / .22, 0, 1) * .5; g.append(K.peca(Pq, Nq, np.zeros((len(Pq), 2)), np.column_stack([np.full(len(Pq), 2), np.full(len(Pq), 1), bq]), 12, Tq)); saida['cab'][c] = g
    if t in ('barrigudo', 'homem'):
        d = f'{PK}/clothes/fedora01/fedora01'; cv, cu, cf = mh.obj(d[:-8] + 'fedora.obj'); r = mh.roupa(d + '.mhclo'); H1 = np.zeros((len(cv), len(mh.OSSOS))); H1[:, mh.OSSOS.index('head')] = 1; P0 = leva(mh.veste(r, V), H1); ip2, iu2, it2 = junta_uv([f[1] for f in cf], [f[2] for f in cf]); N0 = normais(P0, mh.tri([f[1] for f in cf])); saida['chapeu'] = K.peca(P0[ip2], N0[ip2], cu[iu2], np.tile([2, 1, 0], (len(ip2), 1)), 10, it2)
    K.c['tipos'][t] = saida; print(t, 'altura', round(saida['topo'], 3), 'quadril x', np.round(np.abs(X[:13380][np.abs(X[:13380, 1] - J[7][1]) < .03][:, 0]).max(), 3), 'juntas', np.round(J[[1, 2, 4, 7, 8]], 2).tolist(), 'mao', saida['mao'])
# texturas de pele: sobrancelha e cílios pintados, olho no canto vazio
PELE = {'homem': 'young_lightskinned_male/young_lightskinned_male_diffuse3', 'mulher': 'young_lightskinned_female/young_lightskinned_female_diffuse', 'barrigudo': 'middleage_lightskinned_male/middleage_lightskinned_male_diffuse', 'crianca': 'young_lightskinned_male/young_lightskinned_male_diffuse', 'tia': 'old_lightskinned_female/old_lightskinned_female_diffuse'}
import glob
SOB = {'homem': '006', 'barrigudo': '009', 'mulher': '001', 'crianca': '003', 'tia': '002'}; TM = 1024; rng = np.random.default_rng(1); V0 = mh.BASE; rosto = [i for i, f in enumerate(FC) if V0[f][:, 1].mean() > 5.6 and V0[f][:, 2].mean() > .2]; FT = mh.tri([FC[i] for i in rosto]); FU = mh.tri([mh.CORPO[i][2] for i in rosto])
def amostra(P, T, U, TU, n): a = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1); i = rng.choice(len(T), n, p=a / a.sum()); u, v = rng.random((2, n)); m = u + v > 1; u[m], v[m] = 1 - u[m], 1 - v[m]; c = np.stack([1 - u - v, u, v], 1)[:, :, None]; return (P[T[i]] * c).sum(1), (U[TU[i]] * c).sum(1)
if 'tex' in sys.argv: SP, SU = amostra(V0, FT, mh.BUV, FU, 500000); ARV = cKDTree(SP)
def pinta(d, png, n, perto=9):
    cv, cu, cf = mh.obj(d + '.obj'); r = mh.roupa(d + '.mhclo'); P = mh.veste(r, V0); T = mh.tri([f[1] for f in cf]); TU = mh.tri([f[2] for f in cf]); p, u = amostra(P, T, cu, TU, n); im = np.array(Image.open(png).convert('RGBA')) / 255.; h, l = im.shape[:2]; a = im[np.clip(((1 - u[:, 1]) * h).astype(int), 0, h - 1), np.clip((u[:, 0] * l).astype(int), 0, l - 1), 3]; dist, q = ARV.query(p); M = np.zeros((TM, TM)); C = M.copy(); ok = dist < perto; x = np.clip((SU[q, 0] * TM).astype(int), 0, TM - 1); y = np.clip(((1 - SU[q, 1]) * TM).astype(int), 0, TM - 1); np.add.at(M, (y[ok], x[ok]), a[ok]); np.add.at(C, (y[ok], x[ok]), 1); return gaussian_filter(M, .7) / (gaussian_filter(C, .7) + .15) * np.clip(gaussian_filter(C, .7) * 2, 0, 1)
def pele(ta):
    t, a = ta
    fs = glob.glob(f'{PK}/skins/**/{a.split("/")[-1]}.png', recursive=True); im = np.array(Image.open(fs[0]).convert('RGB').resize((TM, TM), Image.LANCZOS)) / 255.; e = f'{PK}/eyebrows/eyebrow{SOB[t]}/eyebrow{SOB[t]}'; m = np.clip(pinta(e, e + '.png', 200000) * (.75 if t in ('tia', 'mulher', 'crianca') else 1.1), 0, .9)[:, :, None]; im = im * (1 - m) + np.array([.10, .065, .045]) * m
    c = f'{PK}/eyelashes/eyelashes01/eyelashes01'; m = np.clip(pinta(c, c + '.png', 200000, .035) * (1.3 if t in ('mulher', 'tia') else .8), 0, .85)[:, :, None]; im = im * (1 - m) + np.array([.07, .045, .035]) * m
    z = int(OLHO[2] * TM); ey = Image.open(f'{PK}/eyes/materials/brown_eye.png').convert('RGB').resize((z, z), Image.LANCZOS); x0 = int(OLHO[0] * TM); y0 = int((1 - OLHO[1]) * TM); im[y0:y0 + z, x0:x0 + z] = np.array(ey) / 255.; lin = im ** 2.2; med = np.round(np.median(lin[int(.12 * TM):int(.4 * TM), int(.2 * TM):int(.5 * TM)].reshape(-1, 3), 0), 4).tolist(); Image.fromarray((np.clip(im, 0, 1) * 255).astype('u1')).save(f'{SAI}/pele-{t}.webp', quality=84, method=6); return t, med
from concurrent.futures import ThreadPoolExecutor
MED = FEITO + '/pele.json'
if 'tex' in sys.argv: json.dump(dict(ThreadPoolExecutor(5).map(pele, PELE.items())), open(MED, 'w'))
for t, m in json.load(open(MED)).items(): K.c['tipos'][t]['pele'] = m
A = Image.new('RGBA', (1536, 1024))
for i, c in enumerate(CAB):
    im = Image.open(f'{PK}/hair/{c}/{c.replace("afro01", "afro")}_diffuse.png').convert('RGBA').resize((512, 512), Image.LANCZOS); a = np.array(im) / 255.; L = a[:, :, :3].mean(2) ** 1.0; al = a[:, :, 3]; m = np.average(L, weights=al + 1e-6); L = np.clip(L / m * .5, 0, 1); g = gaussian_filter(L * al, 6) / (gaussian_filter(al, 6) + 1e-4); L = np.where(al > .1, L, np.clip(g, 0, 1)); A.paste(Image.fromarray((np.dstack([L, L, L, al]) * 255).astype('u1'), 'RGBA'), (i % 3 * 512, i // 3 * 512))
A.save(SAI + '/cabelos.webp', quality=80, method=6, exact=True); K.c['cabs'] = CAB
j = json.dumps(K.c, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(SAI + '/gente.bin', 'wb').write(struct.pack('<I', len(j)) + j + K.b)
for f in sorted(os.listdir(SAI)):
    if f.endswith(('.bin', '.webp')): print(f, os.path.getsize(SAI + '/' + f) // 1024, 'KB')
