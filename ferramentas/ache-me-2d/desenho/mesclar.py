# Junta as 70 fotos com as 60 cenas desenhadas (desenho/saida/*.json) em cenas/dados.js e na lista do sw.js
import json,glob,os
A=os.path.dirname(os.path.abspath(__file__)); R=A+'/../../..'; f=R+'/jogos/ache-me-2d/cenas/dados.js'; s=open(f,encoding='utf8').read(); i=s.index('['); pre=s[:i]; L=json.loads(s[i:s.rindex(']')+1])
fotos=[c for c in L if c['tipo'] in('chao','mesa','estante','quarto','natureza') and not c.get('riscos')]; S=[json.load(open(x,encoding='utf8')) for x in sorted(glob.glob(A+'/saida/*.json'))]
ordem={'sapos':'casa lagoa castelo fazenda cogumelos pirata farol rua moinho parque biblioteca cozinha mar trem japao oeste arvore neve lua selva','mundo':'cristo coliseu eiffel piramides liberdade bigben taj japao veneza opera basilio goldengate muralha moinhos pisa machu sagrada partenon dubai chichen','riscos':'aboboras confeitaria praia circo acampamento escola horta queijaria patinacao bambu banda trico banho barbearia aniversario pescaria piratas obra ovos feira'}
T={k:sorted([c for c in S if c['tipo']==k],key=lambda c:v.split().index(c['id'].split('-')[1])) for k,v in ordem.items()}; novas=[c for t in zip(T['sapos'],T['mundo'],T['riscos']) for c in t]
assert len(fotos)==70 and len(novas)==60,(len(fotos),len(novas)); out=[]
while novas: out+=[novas.pop(0),fotos.pop(0)]
out+=fotos; assert len({c['id'] for c in out})==130
open(f,'w',encoding='utf8',newline='').write(pre+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
w=R+'/sw.js'; s=open(w,encoding='utf8',newline='').read(); l=[x for x in s.split('\n') if "'./jogos/ache-me-2d/cenas/" in x and '-m.webp' in x]
novo='  '+' '.join(f"'./jogos/ache-me-2d/cenas/{c['id']}{'_%d'%c['v'] if c.get('v') else ''}-m.webp'," for c in out)+('\r' if l[0].endswith('\r') else '')
for k,x in enumerate(l): s=s.replace(x+'\n',novo+'\n' if k==0 else '')
open(w,'w',encoding='utf8',newline='').write(s); print(len(out),'cenas',round(sum(c['kb'] for c in out)/1024),'MB')
