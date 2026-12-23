# Junta várias fotos numa folha só. Uso: python folha.py saida.jpg altura foto1 foto2 ...
import sys
from PIL import Image
s, h, *f = sys.argv[1:]; h = int(h)
im = [Image.open(x).convert('RGB') for x in f]; im = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in im]
r = Image.new('RGB', (sum(i.width for i in im) + 6 * (len(im) - 1), h), 'white'); x = 0
for i in im: r.paste(i, (x, 0)); x += i.width + 6
r.save(s, quality=88)
