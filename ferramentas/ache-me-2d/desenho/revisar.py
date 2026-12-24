# Folhas para conferir cada alvo ampliado, com o contorno do toque: python revisar.py <pasta>
import json,glob,os,sys
from PIL import Image,ImageDraw
A=os.path.dirname(os.path.abspath(__file__)); D=sys.argv[1]; os.makedirs(D,exist_ok=True)
for j in sorted(glob.glob(A+'/saida/mundo-*.json')+glob.glob(A+'/saida/sapo-*.json')):
    c=json.load(open(j,encoding='utf8')); im=Image.open(f"{A}/../../../jogos/ache-me-2d/cenas/{c['id']}_{c['v']}.webp").convert('RGB'); m=Image.new('RGB',(1500,1050)); d=ImageDraw.Draw(m); pq=[]
    for i,t in enumerate(c['itens']):
        k=t['m']; b=bin(int('1'+k['b'],16))[3:]; pq.append(b.count('1')); x,y=round(t['x']*.8),round(t['y']*.8); ox,oy=i%6*250,i//6*210; m.paste(im.crop((x-125,y-105,x+125,y+105)),(ox,oy))
        for q,v in enumerate(b):
            if v=='1': X=(k['x']+q%k['w']*10+5)*.8-x+125+ox; Y=(k['y']+q//k['w']*10+5)*.8-y+105+oy; (ox<=X<ox+250 and oy<=Y<oy+210) and d.point((X,Y),fill='magenta')
        d.text((ox+4,oy+4),t['n'],fill='red')
    m.save(f"{D}/{c['id']}.jpg",quality=85); print(c['id'],len(c['itens']),'menor toque',min(pq),'quadradinhos')
