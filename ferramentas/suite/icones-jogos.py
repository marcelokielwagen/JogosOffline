# Recorta os ícones quadrados do menu a partir das capas (720x900).  python ferramentas/suite/icones-jogos.py
from PIL import Image
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
CORTES = {  # capa: (x, y, lado)
 'nascente': (130, 60, 500), 'aetherdrift': (150, 190, 400), 'luz-zen': (165, 165, 440), 'zen-ricochet': (110, 230, 560),
 'ache-me-2d': (215, 490, 215), 'cozinha-da-le': (212, 34, 290), 'ticos-crown': (170, 80, 400),
 'pinball-show': (190, 100, 400), 'pinball-medieval': (215, 55, 370), 'ponte-zero': (210, 0, 400), 'morro-abaixo': (130, 330, 440), 'tsunami-bc': (90, 100, 560), 'sport-games': (190, 0, 360),
 'paciencia': (330, 290, 390), 'freecell': (230, 50, 400), 'cruzadas': (100, 170, 480), 'caca-palavras': (60, 300, 440)}
os.makedirs(os.path.join(R, 'icones', 'jogos'), exist_ok=True)
for n, (x, y, l) in CORTES.items():
    im = Image.open(os.path.join(R, 'capas', n + '.webp')).convert('RGB')
    assert x + l <= im.width and y + l <= im.height, (n, im.size)
    im.crop((x, y, x + l, y + l)).resize((240, 240), Image.LANCZOS).save(os.path.join(R, 'icones', 'jogos', n + '.webp'), quality=86)
