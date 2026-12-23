# Capa do menu com os quatro estilos.   python capa.py   (na pasta do projeto)
from PIL import Image,ImageDraw
import json
C='jogos/ache-me-2d/cenas/'; W,H=1440,1800; s=open(C+'dados.js',encoding='utf8').read(); D={c['id']:c for c in json.loads(s[s.index('['):s.rindex(']')+1])}
foto=lambda i:Image.open(C+i+'.webp').convert('RGB')
sp=foto('sapo-casa'); cores=Image.open(C+'sapo-casa-c.webp').convert('RGB'); its=D['sapo-casa']['itens']
for k,it in enumerate(its):
    if k in(3,6,7,13,17): m=it['m']; w=m['w']*8; h=-(-len(m['b'])*4//m['w'])*8; sp.paste(cores.crop((k%6*200,k//6*200,k%6*200+min(w,200),k//6*200+min(h,200))),(int(m['x']*.8),int(m['y']*.8)))
alvo=its[3]
F=[(foto('mundo-coliseu'),1500,850,1500),(sp,alvo['x']*.8,alvo['y']*.8-10,560),(foto('rev-confeitaria'),1150,850,1050),(foto('biblio'),1600,820,1300)]
L=[-170,480,900,1330,1960]; inc=170; out=Image.new('RGB',(W,H))
for k,(im,cx,cy,w) in enumerate(F):
    a,b=L[k],L[k+1]; y0=max(0,a); alt=min(H,b+inc)-y0; h=w*alt/W; x=min(max(0,cx-w/2),3200-w); y=min(max(0,cy-h/2),1920-h); t=Image.new('RGB',(W,H)); t.paste(im.crop((int(x),int(y),int(x+w),int(y+h))).resize((W,alt),Image.LANCZOS),(0,y0))
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon([(0,a+inc),(W,a),(W,b),(0,b+inc)],fill=255); out.paste(t,(0,0),m)
d=ImageDraw.Draw(out)
for y in L[1:-1]: d.line([(-20,y+inc+2),(W+20,y-2)],fill='#f4b63f',width=14)
out.resize((720,900),Image.LANCZOS).save('capas/ache-me-2d.webp',quality=86); out.resize((576,720)).save('C:/Users/Minhoca/AppData/Local/Temp/claude/s/999019310242/scratchpad/j/capa.png')
