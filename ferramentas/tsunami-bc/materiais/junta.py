# Junta relevo e tom de fotos livres (Poly Haven, CC0) numa imagem só: vermelho e verde = relevo, azul = claro/escuro.
#   python junta.py <pasta com nome-cor.jpg e nome-nor.jpg em 1k> <pasta de saida>
# Fontes: polyhaven.com/a/dense_sand, asphalt_04, painted_plaster_wall, grey_plaster, bark_willow_02
import sys, os
import numpy as np
from PIL import Image, ImageFilter
ent, sai = sys.argv[1:]
def abre(n, N): return Image.open(f'{ent}/{n}.jpg').convert('RGB').resize((N, N), Image.LANCZOS)
def tom(n, N, raio, resto, desvio):          # tira as manchas grandes (que denunciam a repetição) e deixa a média em .5
    a = np.asarray(abre(n, N).convert('L'), float) / 255; t = np.tile(a, (3, 3)); b = np.asarray(Image.fromarray((t * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(raio)), float)[N:2*N, N:2*N] / 255
    d = a - b + (b - b.mean()) * resto; return np.clip(.5 + d / d.std() * desvio, 0, 1)
for nome, nor, cor, N, raio, resto, desvio in [('areia', 'dense_sand', 'dense_sand', 512, 40, .35, .15), ('asfalto', 'asphalt_04', 'asphalt_04', 512, 40, .3, .15), ('reboco', 'painted_plaster_wall', 'grey_plaster', 512, 50, .5, .15), ('casca', 'bark_willow_02', 'bark_willow_02', 512, 60, .3, .17)]:
    q = np.asarray(abre(nor + '-nor', N), float).copy(); v = q[..., :2] - q[..., :2].mean((0, 1)); alvo = .16 if nome != 'casca' else .30; v *= alvo * 127.5 / v.std(); q[..., :2] = np.clip(127.5 + v, 0, 255); q[..., 2] = tom(cor + '-cor', N, raio, resto, desvio) * 255
    f = f'{sai}/{nome}.webp'; Image.fromarray(q.astype('uint8')).save(f, quality=86, method=6, exact=True); print(nome, os.path.getsize(f) // 1024, 'KB')
