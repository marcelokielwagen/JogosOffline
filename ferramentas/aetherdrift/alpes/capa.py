# acabamento da capa e do ícone do menu.   python capa.py <pasta com capa-final.png>
import sys, os
from PIL import Image, ImageEnhance, ImageFilter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'capa')
i = Image.open(sys.argv[1] + '/capa-final.png').convert('RGB')
i = ImageEnhance.Color(i.point([round(255 * (v / 255) ** 0.86) for v in range(256)] * 3)).enhance(1.16)   # clareia as sombras: o azul da vela aparece
c = i.resize((720, 900), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 40, 2)); c.save(D + '/aetherdrift.webp', quality=82, method=6)
x, y, l = 40, 112, 505   # mesmo recorte para CORTES em ferramentas/suite/icones-jogos.py
i.crop((x * 2, y * 2, (x + l) * 2, (y + l) * 2)).resize((240, 240), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 60, 2)).save(D + '/icone.webp', quality=88, method=6)
print({f: os.path.getsize(D + '/' + f) for f in os.listdir(D)})
