# junta as fotos do estúdio nas folhas que o jogo usa.   python juntar.py <pasta das fotos>
import sys,numpy as np
from PIL import Image,ImageFilter
from pathlib import Path
F=Path(sys.argv[1]);D=Path(__file__).parent.parent/'fonte/fotos';D.mkdir(exist_ok=True);R=Path('C:/Users/Minhoca/Projetos/AcheMe-Estudio/texturas')
ESP='abeto pinheiro cipreste folhosa oliveira'.split();W,H=256,384
cor=Image.new('RGBA',(W*5,H*5));nor=Image.new('RGB',(W*5,H*5),(128,128,255))
def sangrar(im,a,voltas=6):   # espalha a cor para fora do recorte: sem borda escura quando a imagem encolhe
    c=np.asarray(im.convert('RGB'),float);m=(np.asarray(a,float)/255)[...,None];o=c*m;p=m.copy()
    for r in (2,4,8,16,32):
        b=np.stack([np.asarray(Image.fromarray(o[...,k].astype('f4')).filter(ImageFilter.BoxBlur(r)) if 0 else np.asarray(Image.fromarray(np.clip(o[...,k],0,255).astype('u1')).filter(ImageFilter.BoxBlur(r)),float)) for k in range(3)],-1);q=np.asarray(Image.fromarray((p[...,0]*255).astype('u1')).filter(ImageFilter.BoxBlur(r)),float)[...,None]/255
        v=p<.02;o=np.where(v&(q>.004),b/np.maximum(q,.004)*np.minimum(1,1),o);p=np.where(v&(q>.004),1,p)
        if r==2:o=np.where(m>.02,c,o)
    med=c[m[...,0]>.5].mean(0);return np.where(p<.02,med,np.where(m>.5,c,o)).clip(0,255).astype('u1')
for j,e in enumerate(ESP):
    for i in range(5):
        c=Image.open(F/f'{e}_{i}_c.png').convert('RGBA');a=c.split()[3];r=Image.fromarray(sangrar(c,a));r.putalpha(a);cor.paste(r,(i*W,j*H))
        n=Image.open(F/f'{e}_{i}_n.png').convert('RGBA');q=Image.fromarray(sangrar(n,n.split()[3]));nor.paste(q,(i*W,j*H))
cor.save(D/'arv-cor.webp',quality=82,alpha_quality=80,method=6,exact=True);nor.resize((W*5//2,H*5//2),Image.LANCZOS).save(D/'arv-nor.webp',quality=80,method=6)
CH=['forrest_ground_01','ROCHA','ganges_river_pebbles','gravelly_sand','snow_02','forest_leaves_02','white_plaster_02','weathered_planks','rustic_stone_wall_02'];T=512;o=Image.new('RGB',(T,T*len(CH)))
for k,q in enumerate(CH):
    im=Image.open(F/'rocha_c.png' if q=='ROCHA' else R/q/'cor.jpg').convert('RGB').resize((T,T),Image.LANCZOS);a=np.asarray(im,float)
    g=Image.fromarray(a.clip(0,255).astype('u1'));f=Image.new('RGB',(T*3,T*3));[f.paste(g,(x*T,y*T)) for x in range(3) for y in range(3)]
    b=np.asarray(f.filter(ImageFilter.GaussianBlur(90)).crop((T,T,2*T,2*T)),float);a=a*(a.mean((0,1))/np.maximum(b,1))**.75    # tira manchas grandes: repete sem denunciar
    o.paste(Image.fromarray(a.clip(0,255).astype('u1')),(0,k*T))
o.save(D/'chao.webp',quality=78,method=6);Image.open(F/'rocha_n.png').convert('RGB').resize((T,T),Image.LANCZOS).save(D/'rocha-nor.webp',quality=82,method=6)
for p in D.iterdir():print(p.name,p.stat().st_size//1024,'KB')
v=Image.new('RGB',(1280,1920),(150,175,205));v.paste(cor,(0,0),cor);w=Image.new('RGB',(1280+640,960));w.paste(v.resize((640,960)),(0,0));w.paste(nor.resize((640,960)),(640,0));w.paste(o.crop((0,0,512,512*3)).resize((320,960)),(1280,0));w.paste(o.crop((0,512*3,512,512*6)).resize((320,960)),(1600,0));w.save(F/'folha.png')
