# textura do paredão (240 m x 240 m, repete sem emenda): blocos, fendas verticais, camadas e manchas de água.
#   python paredao.py [pasta para ver a prévia]
import sys, numpy as np
from pathlib import Path
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
N = 1024; M = 240.; rg = np.random.default_rng(11); D = Path(__file__).parent.parent / 'fonte/fotos'
Y, X = np.mgrid[0:N, 0:N].astype('f4')
fx = np.fft.fftfreq(N)[None, :] * N; fy = np.fft.fftfreq(N)[:, None] * N
def ruido(beta, ax=1., ay=1., kmin=0, kmax=1e9, s=None):   # ax>1: miúdo na horizontal; ay>1: miúdo na vertical
    k = np.hypot(fx / ax, fy / ay); a = np.where(k > 0, 1 / np.maximum(k, 1e-6) ** beta, 0) * (k >= kmin) * (k <= kmax)
    r = np.fft.ifft2(np.fft.fft2(rg.standard_normal((N, N))) * a).real; return (r / r.std()).astype('f4')
def blocos(lx, ly, inclina, torto):   # células alongadas, cada uma um plano inclinado: pedra lascada
    nx, ny = round(M / lx), round(M / ly); gx, gy = np.meshgrid(np.arange(nx), np.arange(ny)); n = nx * ny
    p = np.stack([(gx.ravel() + rg.random(n)) / nx, (gy.ravel() + rg.random(n)) / ny], 1); alt = rg.random(n); ix = rg.normal(0, 1, n); iy = rg.normal(0, 1, n)
    todos = np.concatenate([p + [a, b] for a in (-1, 0, 1) for b in (-1, 0, 1)]); idx = np.tile(np.arange(n), 9)
    e = np.array([M / lx, M / ly]); q = np.stack([(X / N + torto[0]).ravel(), (Y / N + torto[1]).ravel()], 1)
    d, k = cKDTree(todos * e).query(q * e, k=2); c = idx[k[:, 0]]; dl = (q - todos[k[:, 0]]) * e
    h = alt[c] + inclina * (ix[c] * dl[:, 0] + iy[c] * dl[:, 1]); return h.reshape(N, N).astype('f4'), (d[:, 1] - d[:, 0]).reshape(N, N).astype('f4')
t1 = [ruido(1.8) * .010, ruido(1.8) * .010]; t2 = [ruido(1.6) * .005, ruido(1.6) * .005]
A, ra = blocos(26, 58, .35, t1); B, rb = blocos(9, 15, .4, t2); C, rc = blocos(3.4, 4.6, .45, t2)
fenda = np.clip(1 - np.abs(ruido(1.75, 4., .45, 2, 90)) * 9, 0, 1) ** 2                    # rachaduras em pé
yw = Y / N + ruido(2.) * .006; cam = sum(np.abs(((yw * f + p) % 1) - .5) * a for f, p, a in ((5, .1, 1.), (11, .4, .5), (23, .7, .22)))   # camadas deitadas
base = ruido(1.7)
H = 3.2 * A + 1.7 * B + .75 * C - .5 * np.exp(-ra * 10) - .25 * np.exp(-rb * 8) - .10 * np.exp(-rc * 8) - 1.5 * fenda + 1.1 * cam + .8 * base + .12 * ruido(.7, 1, 1, 60)   # metros
def bl(a, s): return gf(a, s, mode='wrap')
px = M / N; gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * px); gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * px)
f = .62; nx, ny = -gx * f, gy * f; l = np.sqrt(nx ** 2 + ny ** 2 + 1)
cav = np.clip(.5 + (H - bl(H, 7)) * .22 + (H - bl(H, 28)) * .10, 0, 1)
# cor: calcário claro, partes amareladas, escorridos escuros de água, camadas
def s(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
cor = np.ones((N, N, 3), 'f4') * np.array([.60, .585, .555]); g = lambda v: v[..., None]
cor *= g(1 + .10 * (A - .5) + .14 * (B - .5) + .10 * (C - .5) + .05 * base)
ocre = s(.3, 1.7, ruido(1.6, 1., .8)); cor = cor * (1 - g(ocre) * .55) + np.array([.66, .55, .40]) * g(ocre) * .55
esc = s(.1, 1.5, ruido(1.05, 6., .33, 2, 160)) * s(-.5, .9, ruido(1.7, 1.3, .7)); cor *= 1 - g(esc) * np.array([.50, .47, .42])
cla = s(.7, 1.8, ruido(1.1, 5., .4, 2, 120)) * (1 - esc); cor = cor * (1 - g(cla) * .28) + .80 * g(cla) * .28
cor *= g(.62 + .60 * cav) * g(1 - .32 * fenda); cor *= g(1 + .035 * ruido(.4, 1, 1, 80))
cor = np.clip(cor, 0, 1)
im = Image.fromarray((cor * 255).astype('u1')); im.save(D / 'paredao-cor.webp', quality=80, method=6)
no = np.stack([nx / l * .5 + .5, ny / l * .5 + .5, cav], -1); Image.fromarray((np.clip(no, 0, 1) * 255).astype('u1')).save(D / 'paredao-nor.webp', quality=84, method=6)
for p in D.iterdir(): print(p.name, p.stat().st_size // 1024, 'KB')
if len(sys.argv) > 1:
    luz = np.clip((nx * -.45 + ny * .6 + .55) / l, 0, 1.4) + .22; v = np.clip(cor * g(luz) * 1.15, 0, 1); w = Image.new('RGB', (2048, 1024)); w.paste(im, (0, 0)); w.paste(Image.fromarray((v * 255).astype('u1')), (1024, 0)); w.save(sys.argv[1] + '/paredao.png')
