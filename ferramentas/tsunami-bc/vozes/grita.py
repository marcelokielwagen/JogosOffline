# Transforma a fala calma das vozes do Windows em grito: vogal esticada, tom mais alto com arco, voz forçada. Gera WAVs e vozes.bin (ADPCM 4 bits).
import numpy as np, scipy.io.wavfile as w, scipy.signal as sg, struct, json, sys
R=16000; rng=np.random.default_rng(5)
# trechos: (ini, fim, esticar). O que fica fora é cortado. Vogal gritada = fator grande.
SEG={
 'Daniel-socorro':[(.10,.55,.95),(.56,.71,5.2),(.71,.88,1.05),(.88,.98,2.3),(.98,1.05,1)],
 'Maria-socorro': [(.12,.60,.92),(.61,.77,5.0),(.77,.94,1.05),(.94,1.04,2.3),(1.04,1.12,1)],
 'Daniel-page':[(.10,.16,1),(.16,.26,2.6),(.26,.47,1),(.72,1.06,.95),(1.06,1.15,10),(1.15,1.24,1.2)],
 'Maria-page': [(.11,.17,1),(.17,.28,2.4),(.28,.49,1),(.76,1.11,.95),(1.11,1.20,10),(1.20,1.30,1.2)],
 'Daniel-maes':[(.09,.55,.9),(.55,1.04,.92),(1.04,1.10,3.2),(1.10,1.22,3.4),(1.22,1.30,1.2),(1.30,1.52,.8)],
 'Maria-maes': [(.10,.60,.9),(.60,1.09,.92),(1.09,1.15,3.2),(1.15,1.29,3.2),(1.29,1.37,1.2),(1.37,1.60,.8)],
 'Maria-cocada':[(.10,.32,1.7),(.32,.42,1.1),(.42,.45,1),(2.15,2.26,8),(1.655,1.715,1.45),(1.80,1.865,1),(1.868,1.95,1.45),(1.99,2.105,1),(2.11,2.30,1.9),(2.33,2.44,1),(2.44,2.47,1),(2.15,2.26,11),(2.53,2.60,1)],
 'Daniel-ele':[(.10,.56,.88),(.60,.68,11),(.68,.80,1.2),(.80,.89,9),(.89,.99,1.2)],
 'Maria-ele': [(.12,.59,.88),(.63,.71,11),(.71,.83,1.2),(.83,.93,8.5),(.93,1.03,1.2)]}
def tom(x,fmin,fmax):
    h=80; n=640; T=[]; lp=sg.sosfiltfilt(sg.butter(4,900,'lp',fs=R,output='sos'),x)
    for i in range(0,len(x),h):
        a=lp[max(0,i-n//2):i+n//2]
        if len(a)<n: a=np.pad(a,(0,n-len(a)))
        a=a-a.mean(); e=(a*a).mean(); c=np.fft.irfft(np.abs(np.fft.rfft(a,2*n))**2)[:n]; c=c/(c[0]+1e-9); c=c/(1-np.arange(n)/n*.9)
        lo,hi=int(R/fmax),int(R/fmin); k=lo+np.argmax(c[lo:hi]); T.append(k if c[k]>.45 and e>2e-5 else 0)
    T=np.array(T,float); v=T>0; T2=T.copy()
    for i in range(len(T)):
        j=T[max(0,i-4):i+5]; j=j[j>0]
        if v[i]: T2[i]=np.median(j)
    return T2,h
def marcas(x,T,h):
    m=[];i=0;ant=None
    while i<len(x):
        p=T[min(len(T)-1,i//h)]
        if p==0: m.append((i,80,0)); i+=80; ant=None; continue
        p=int(p)
        if ant is None: a,b=i,i+p
        else: a,b=int(i-p*.18),int(i+p*.18)+1
        s=x[max(0,a):b]
        if len(s)==0: break
        k=max(0,a)+int(np.argmax(s)); 
        if m and k<=m[-1][0]: k=m[-1][0]+p
        m.append((k,p,1)); ant=k; i=k+p
    return m
def grita(nome,f0,arco,formante=1.0,estica=1.0,forca=1.0):
    r,x=w.read(nome+'.wav'); x=x.astype(float); x/=np.abs(x).max(); fem='Maria' in nome
    T,h=tom(x,110 if fem else 65,360 if fem else 230); M=marcas(x,T,h); pos=np.array([m[0] for m in M]); posv=np.array([m[0] if m[2] else -10**9 for m in M]); base=np.median(R/T[T>0])
    # mapa de tempo saída -> entrada; em vogal esticada vai e volta no miolo para não congelar
    mapa=[]; tem=[]
    for a,b,k in SEG[nome]:
        k=k*(estica if k>1.5 else 1)/1.0; d=(b-a)*k*formante; n=int(d*R)
        u=np.arange(n)/max(1,n)
        if k>4: ph=u*(d/((b-a)*2.2)); tri=2*np.abs(ph/2-np.floor(ph/2+.5)); q=a+(b-a)*(.08+.84*tri); q=np.where(u>.93, q[int(.93*n)]+(b-q[int(.93*n)])*(u-.93)/.07, q)
        else: q=a+(b-a)*u
        mapa.append(q); tem.append(np.full(n,1.0 if k>1.5 else 0.0))
    q=np.concatenate(mapa); vog=np.concatenate(tem); n=len(q); jan=np.hanning(2401); jan/=jan.sum(); suave=sg.fftconvolve(vog,jan,'same')
    y=np.zeros(n+2000); nrm=np.zeros(n+2000); t=0; g=0.; fase=0.
    while t<n:
        i=int(np.argmin(np.abs((posv if vog[t] else pos)-q[t]*R))); c,p,v=M[i]
        if v:
            u=t/n; fa=f0*(1+arco*(.55*suave[t]+.45*np.sin(np.pi*min(1,u*1.05))-.35))*(R/p/base)**.55
            g+=rng.normal(0,.006)-g*.12; fa*=(1+.022*np.sin(2*np.pi*5.7*t/R)*suave[t]+g); fa/=formante; po=max(20,int(R/fa)); L=int(min(p,po*1.0) if po<p else p)
        else: po=80; L=80
        a=max(0,c-L); b=min(len(x),c+L); jw=np.hanning(2*L+1)[L-(c-a):L+(b-c)]; s=x[a:b]*jw[:b-a]; o=t-(c-a)
        if o<0: s=s[-o:]; jw=jw[-o:]; o=0
        y[o:o+len(s)]+=s*(1 if v else .9); nrm[o:o+len(s)]+=0; t+=po
    y=y[:n]
    # voz forçada: mais médio-agudo, saturação, volume nivelado
    if formante!=1: y=sg.resample(y,int(len(y)/formante))
    hp=sg.sosfilt(sg.butter(2,170,'hp',fs=R,output='sos'),y); br=sg.sosfilt(sg.butter(2,[1100,3600],'bp',fs=R,output='sos'),hp); y=hp+br*1.1*forca
    env=np.sqrt(np.abs(sg.fftconvolve(y*y,np.ones(800)/800,'same')))+1e-4; y=y*(env/env.max())**-.45; y/=np.abs(y).max(); y=np.tanh(y*(1.6+1.2*forca)); y=sg.sosfilt(sg.butter(4,6800,'lp',fs=R,output='sos'),y)
    k=int(.012*R); y[:k]*=np.linspace(0,1,k); k=int(.06*R); y[-k:]*=np.linspace(1,0,k); return (y/np.abs(y).max()*.88).astype(np.float32)
PASSO=[int(round(7*1.1**i)) for i in range(89)]; 
PASSO=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767]
IDX=[-1,-1,-1,-1,2,4,6,8]
def adpcm(x):
    p=0;i=0;o=[]
    for v in (x*32767).astype(int).tolist():
        s=PASSO[i];d=v-p;c=0
        if d<0:c=8;d=-d
        q=s>>3
        for b,z in((4,s),(2,s>>1),(1,s>>2)):
            if d>=z:c|=b;d-=z;q+=z
        p=max(-32768,min(32767,p-q if c&8 else p+q));i=max(0,min(88,i+IDX[c&7]));o.append(c)
    if len(o)%2:o.append(0)
    o=np.array(o,np.uint8);return (o[0::2]|(o[1::2]<<4)).tobytes()
QUEM={'H':('Daniel',215,.55,1.0),'M':('Maria',330,.42,1.0),'C':('Maria',430,.36,1.17)}
def um(k): return k,grita(*k[2:])
# acrescenta uma frase ao vozes.bin sem refazer as outras.  python grita.py junta <vozes.bin> cocada
def junta(arq):
    b=open(arq,'rb').read(); h=struct.unpack('<I',b[:4])[0]; c=json.loads(b[4:4+h]); d=b[4+h:]; assert 'cocada' not in c['n']
    y=grita('Maria-cocada',328,.30,1.07,1,.4); w.write('grito-cocada.wav',R,(y*32767).astype(np.int16)); d+=b'' if len(d)%2==0 else b'\0'; c['n']['cocada']=[len(d),len(y)]; d+=adpcm(y)
    j=json.dumps(c,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open(arq,'wb').write(struct.pack('<I',len(j))+j+d); print('cocada',round(len(y)/R,2),'s',len(d)//1024,'KB')
if __name__=='__main__' and len(sys.argv)>2: junta(sys.argv[2])
elif __name__=='__main__':
    import concurrent.futures as cf
    T=[(fr,q,f'{v}-{fr}',f*rng.uniform(.95,1.05),a,fo) for fr in('socorro','page','maes','ele') for q,(v,f,a,fo) in QUEM.items()]
    with cf.ProcessPoolExecutor(4) as ex: feito={(k[0],k[1]):y for k,y in ex.map(um,T)}
    cab={};dados=b''; tudo=[]
    for fr in('socorro','page','maes','ele'):
        for q,(v,f,a,fo) in QUEM.items():
            y=feito[fr,q]; w.write(f'grito-{fr}-{q}.wav',R,(y*32767).astype(np.int16)); b=adpcm(y); cab[fr+q]=[len(dados),len(y)]; dados+=b; tudo+=[y,np.zeros(R//3,np.float32)]; print(fr,q,round(len(y)/R,2),'s')
        tudo.append(np.zeros(R//2,np.float32))
    j=json.dumps({'taxa':R,'n':cab},separators=(',',':')).encode(); j+=b' '*(-len(j)%4); open('vozes.bin','wb').write(struct.pack('<I',len(j))+j+dados); w.write('amostra.wav',R,(np.concatenate(tudo)*30000).astype(np.int16)); print('vozes.bin',(len(j)+4+len(dados))//1024,'KB')
