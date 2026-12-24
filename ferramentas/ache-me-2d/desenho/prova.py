# Reduz as provas para olhar: python prova.py <pasta> [largura]
import sys,glob,os,json
from PIL import Image,ImageDraw
w=int(sys.argv[2]) if len(sys.argv)>2 else 1800
for f in glob.glob(sys.argv[1]+'/*.webp'):
    im=Image.open(f).convert('RGB'); im.resize((w,int(w*.6)),Image.LANCZOS).save(f[:-4]+'jpg',quality=88); j=f[:-4]+'json'
    if os.path.exists(j):   # folha com cada alvo ampliado
        L=json.load(open(j,encoding='utf8')); m=Image.new('RGB',(1500,1250)); d=ImageDraw.Draw(m)
        for i,(n,a,b,c,e) in enumerate(L[:30]):
            x,y=(a+c)//2,(b+e)//2; m.paste(im.crop((x-125,y-104,x+125,y+104)).resize((250,208)),(i%6*250,i//6*250)); d.text((i%6*250+4,i//6*250+212),n,fill='white')
        m.save(f[:-5]+'-alvos.jpg',quality=88)
