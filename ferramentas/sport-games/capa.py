# Monta a capa do Sport Games (surf, BMX e skate): python capa.py pasta-das-fotos saida.webp
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
d, sai = sys.argv[1:3]; E = 2; W, H = 720 * E, 900 * E
def foto(n, cx, cy, larg, w, h):  # recorte centrado em (cx, cy), em fração da foto
    m = Image.open(f'{d}/{n}.png').convert('RGB'); lw = larg * m.width; lh = lw * h / w; x = min(max(cx * m.width - lw / 2, 0), m.width - lw); y = min(max(cy * m.height - lh / 2, 0), m.height - lh)
    return m.resize((w, h), Image.LANCZOS, box=(x, y, x + lw, y + lh))
R = Image.new('RGB', (W, H), '#fff'); P = lambda L: [(x * E, y * E) for x, y in L]
def cola(im, pos, pol): m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(P(pol), fill=255); f = Image.new('RGB', (W, H)); f.paste(im, (pos[0] * E, pos[1] * E)); R.paste(f, (0, 0), m)
cola(foto('surf', .36, .48, .66, 720 * E, 400 * E), (0, 0), [(0, 0), (720, 0), (720, 326), (0, 386)])
cola(foto('bmx2', .53, .52, .46, 420 * E, 520 * E), (0, 380 - 40), [(0, 396), (410, 362), (346, 900), (0, 900)])
cola(foto('skate', .46, .43, .42, 390 * E, 580 * E), (330, 320), [(420, 361), (720, 336), (720, 900), (356, 900)])
g = Image.new('RGBA', (W, H)); q = ImageDraw.Draw(g)
for y in range(690 * E, H): q.line([(0, y), (W, y)], fill=(14, 44, 120, int(235 * min(1, (y / E - 690) / 110))))
R = Image.alpha_composite(R.convert('RGBA'), g); t = Image.new('RGBA', (W, H)); q = ImageDraw.Draw(t); f = ImageFont.truetype('C:/Windows/Fonts/ariblk.ttf', 84 * E); b = q.textbbox((0, 0), 'SPORT GAMES', font=f)
m = Image.new('L', (b[2] + 40 * E, 130 * E), 0); ImageDraw.Draw(m).text((20 * E, 0), 'SPORT GAMES', font=f, fill=255); k = .18; m = m.transform((m.width + int(130 * E * k), m.height), Image.AFFINE, (1, k, -130 * E * k, 0, 1, 0), Image.BICUBIC)
esc = 660 * E / m.getbbox()[2]; m = m.resize((int(m.width * esc), int(m.height * esc)), Image.LANCZOS); x, y = (W - m.width) // 2, 778 * E
F = Image.new('L', (W, H), 0); F.paste(m, (x, y)); borda = F.filter(ImageFilter.GaussianBlur(7 * E)).point(lambda v: 255 if v > 28 else 0).filter(ImageFilter.GaussianBlur(1.5)); R.paste(Image.new('RGBA', (W, H), '#0b1f4f'), (0, 4 * E), borda)
c = Image.new('RGBA', (W, H)); q = ImageDraw.Draw(c); bb = F.getbbox()
for yy in range(bb[1], bb[3]): v = (yy - bb[1]) / (bb[3] - bb[1]); q.line([(0, yy), (W, yy)], fill=(255, int(222 - 90 * v), int(74 - 50 * v), 255))
R.paste(c, (0, 0), F); R.convert('RGB').resize((720, 900), Image.LANCZOS).save(sai, quality=86, method=6)
