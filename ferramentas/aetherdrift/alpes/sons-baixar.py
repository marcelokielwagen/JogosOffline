# 1º passo dos sons (26 gravações CC0 do Freesound, aprovadas em 25/12/2026): baixa o MP3 de audição.   python sons-baixar.py <pasta>
import re,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor as T
L='''kyles/454092 bruno.auzet/836086 IENBA/701647 Nox_Sound/556042 florianreichelt/456037 datapopstar2/650699 Skannemusic/740274 frnk_cnt/572463 Nordliecht/855953 Garuda1982/639459 Jaturo/194678 aUREa/320677 florianreichelt/457570
Mystikuum/401636 BonnyOrbit/400785 zachrau/362283 bruno.auzet/538697 IENBA/820267 nickmaysoundmusic/724216 Robin%20Whittaker/36628 Cinetony/560741 golovlev.sound/631589 Islabonita/471063 JKata/626175 cognito%20perceptu/84359 RichieMcMullen/386796'''.split()
def f(a):
    u,i=a.split('/'); s=f'{sys.argv[1]}/{i}.mp3'
    if os.path.exists(s) and os.path.getsize(s)>50000: return i,os.path.getsize(s),'ja tinha'
    c=['curl','-sL','-m','200','-A','Mozilla/5.0']; t=subprocess.run(c+[f'https://freesound.org/people/{u}/sounds/{i}/'],capture_output=True).stdout.decode('utf8','replace')
    m=re.search(r'https://cdn\.freesound\.org/previews/\d+/'+i+r'_\d+-[lh]q\.(?:mp3|ogg)',t)
    if not m or 'publicdomain/zero' not in t: return i,0,'PAGINA?'
    subprocess.run(c+['-o',s,re.sub(r'-[lh]q\.\w+','-hq.mp3',m[0])]); return i,os.path.getsize(s),open(s,'rb').read(3)
with T(3) as e: r=list(e.map(f,L))
for x in r: print(*x)
print(len(r),'total MB',round(sum(x[1] for x in r)/1e6,1))
