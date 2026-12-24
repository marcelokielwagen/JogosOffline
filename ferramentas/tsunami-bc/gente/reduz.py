# Blender sem janela: corta e simplifica corpo, camisetas e bermudas. blender -b --python reduz.py -- <pasta>
# Cada ponto novo sai como (3 pontos da malha original + pesos), assim a mesma malha leve serve para todos os corpos.
import bpy, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import mh, numpy as np
from mathutils.bvhtree import BVHTree; from mathutils import Vector
SAI = sys.argv[sys.argv.index('--') + 1]; R = {}
def malha(P, F, UV, FU):
    m = bpy.data.meshes.new('m'); m.from_pydata([tuple(p) for p in P], [], F); u = m.uv_layers.new(); k = 0
    for f in FU:
        for i in f: u.data[k].uv = UV[i]; k += 1
    o = bpy.data.objects.new('m', m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; return o
def usa(o, mod): bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier=mod.name)
def dizima(o, tris, peso=None):
    t = o.modifiers.new('t', 'TRIANGULATE'); usa(o, t); n = len(o.data.polygons)
    if tris >= n: return
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n
    if peso is not None: g = o.vertex_groups.new(name='g'); [g.add([i], float(w), 'REPLACE') for i, w in enumerate(peso)]; d.vertex_group = 'g'; d.invert_vertex_group = True; d.vertex_group_factor = 1.0
    usa(o, d)
def guarda(nome, o, P, T):
    m = o.data; bv = BVHTree.FromPolygons([Vector(p) for p in P], [tuple(t) for t in T]); I, B = [], []
    for v in m.vertices:
        q, n, i, d = bv.find_nearest(v.co); a, b, c = [np.array(P[k]) for k in T[i]]; q = np.array(q); u, w, r = b - a, c - a, q - a; uu, uw, ww, ru, rw = u @ u, u @ w, w @ w, r @ u, r @ w; D = uu * ww - uw * uw or 1e-12; s = (ww * ru - uw * rw) / D; t = (uu * rw - uw * ru) / D; I.append(T[i]); B.append([1 - s - t, s, t])
    uv = np.array([l.uv for l in m.uv_layers[0].data]); tr = []
    for p in m.polygons: L = list(p.loop_indices); tr += [[L[0], L[k], L[k + 1]] for k in range(1, len(L) - 1)]
    cv = np.array([l.vertex_index for l in m.loops]); chave = np.column_stack([cv, np.round(uv * 4096)]).astype(int); un, inv = np.unique(chave, axis=0, return_inverse=True); inv = inv.ravel(); U = np.zeros((len(un), 2)); U[inv] = uv
    R[nome + '_i'] = np.array(I)[un[:, 0]]; R[nome + '_b'] = np.array(B)[un[:, 0]]; R[nome + '_uv'] = U; R[nome + '_t'] = inv[np.array(tr)]; R[nome + '_s'] = un[:, 0]; print(nome, len(un), len(tr))
for s, t in (('m', 'homem'), ('f', 'mulher')):
    V, (X, J, JJ, k, leva) = mh.pronto(t, .7); F = [f[1] for f in mh.CORPO]; FU = [f[2] for f in mh.CORPO]; P = X[:13380]; T = mh.tri(F)
    y = P[:, 1]; cab = np.clip((y - JJ['neck_01'][1] - .05) / .06, 0, 1) * np.where(P[:, 2] < JJ['head'][2] + .02, 1, .1); maos = (np.abs(P[:, 0]) > abs(JJ['hand_l'][0]) + .0) * .12
    for n, q, f in (('0', 6200, .80), ('1', 2900, .72), ('2', 1150, .30)): o = malha(P, F, mh.BUV, FU); dizima(o, q, np.clip(cab * f + maos + .02, 0, 1)); guarda(f'corpo_{s}{n}', o, P, T)
V0 = {}
for s, t, arq, nomes in (('m', 'homem', 'male_casualsuit04', ('camisa', 'calca')), ('f', 'mulher', 'female_casualsuit02', ('camisa', 'calca')), ('f', 'mulher', 'female_sportsuit01', ('top', None))):
    V, (X, J, JJ, k, leva) = mh.pronto(t); d = f'{mh.PK}/clothes/{arq}/{arq}'; cv, cu, cf = mh.obj(d + '.obj'); r = mh.roupa(d + '.mhclo'); P = leva(mh.veste(r, V), (mh.W[r[0]] * r[1][:, :, None]).sum(1)); F = [f[1] for f in cf]; FU = [f[2] for f in cf]
    # separa peças soltas: camisa em cima, calça embaixo
    pai = list(range(len(P)))
    def ach(a):
        while pai[a] != a: pai[a] = pai[pai[a]]; a = pai[a]
        return a
    for f in F:
        for b in f[1:]: pai[ach(b)] = ach(f[0])
    g = {}; [g.setdefault(ach(i), []).append(i) for i in range(len(P))]; print(arq, sorted([(len(v), round(P[v][:, 1].mean(), 2)) for v in g.values()], reverse=True)[:8]); meio = J[1][1] + .06
    for nome, cima in zip(nomes, (True, False)):
        if not nome: continue
        S = [i for i, f in enumerate(F) if len(g[ach(f[0])]) > 60 and (P[g[ach(f[0])]][:, 1].mean() > meio) == cima]; Fs = [F[i] for i in S]; Us = [FU[i] for i in S]; T = mh.tri(Fs)
        for n, q in (('0', 1900), ('1', 900), ('2', 260)):
            o = malha(P, Fs, cu, Us)
            if not cima and s == 'm':
                bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.bisect(plane_co=(0, J[8][1] + .07, 0), plane_no=(0, 1, 0), clear_inner=True, clear_outer=False); bpy.ops.object.mode_set(mode='OBJECT')
            import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS'); b.to_mesh(o.data); b.free(); dizima(o, q); guarda(f'{nome}_{s}{n}', o, P, T)
np.savez(SAI + '/reduz.npz', **R)
