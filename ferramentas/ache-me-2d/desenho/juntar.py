# Refaz a lista do jogo: troca as fotos antigas pelas mais fáceis e acrescenta as cenas novas prontas (desenhos em saida/, fotos em AcheMe-Estudio/facil/pacote/).
# As cenas desenhadas que já estavam no jogo ficam exatamente como estão.   python juntar.py
import json,glob,os,itertools
A=os.path.dirname(os.path.abspath(__file__));R=A+'/../../..';f=R+'/jogos/ache-me-2d/cenas/dados.js';s=open(f,encoding='utf8').read();i=s.index('[');pre=s[:i];L=json.loads(s[i:s.rindex(']')+1])
le=lambda p:{c['id']:c for c in(json.load(open(x,encoding='utf8')) for x in sorted(glob.glob(p)))}
F=le(R+'/../AcheMe-Estudio/facil/pacote/*.json');S=le(A+'/saida/*.json');FOTO=('chao','mesa','estante','quarto','natureza')
tem={c['id'] for c in L};trocadas=[c['id'] for c in L if c['tipo'] in FOTO and c['id'] in F];L=[F[c['id']] if c['tipo'] in FOTO and c['id'] in F else c for c in L]
nv={k:[c for c in S.values() if c['tipo']==k and c['id'] not in tem] for k in('sapos','mundo','riscos')};nv['foto']=[c for c in F.values() if c['id'] not in tem]
nf={t:[c for c in nv['foto'] if c['tipo']==t] for t in FOTO};nv['foto']=[c for t in itertools.zip_longest(*nf.values()) for c in t if c]
L+=[c for t in itertools.zip_longest(nv['sapos'],nv['foto'],nv['mundo'],nv['riscos']) for c in t if c]
assert len({c['id'] for c in L})==len(L);C=R+'/jogos/ache-me-2d/cenas/'
for c in L:
    for x in['','-i','-m']+(['-c'] if c['tipo'] in('sapos','riscos') else []):
        p=C+c['id']+('_%d'%c['v'] if c.get('v') else '')+x+'.webp';assert os.path.exists(p),p
open(f,'w',encoding='utf8',newline='').write(pre+json.dumps(L,ensure_ascii=False,separators=(',',':'))+';\n')
if os.environ.get('SEM_SW'):print(len(L),'cenas; sw.js nao mexido; trocadas',len(trocadas));raise SystemExit
w=R+'/sw.js';s=open(w,encoding='utf8',newline='').read();l=[x for x in s.split('\n') if "'./jogos/ache-me-2d/cenas/" in x and '-m.webp' in x]
novo='  '+' '.join(f"'./jogos/ache-me-2d/cenas/{c['id']}{'_%d'%c['v'] if c.get('v') else ''}-m.webp'," for c in L)+('\r' if l[0].endswith('\r') else '')
for k,x in enumerate(l):s=s.replace(x+'\n',novo+'\n' if k==0 else '')
open(w,'w',encoding='utf8',newline='').write(s);print(len(L),'cenas; fotos trocadas',len(trocadas),'; novas',{k:len(v) for k,v in nv.items()},';',round(sum(c['kb'] for c in L)/1024),'MB; dados.js',os.path.getsize(f)//1024,'KB')
