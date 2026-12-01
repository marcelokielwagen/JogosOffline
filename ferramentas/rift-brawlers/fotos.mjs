// Fotos e teste do Rift Brawlers.   node fotos.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const [d] = process.argv.slice(2), p = await abrir({ w: 1280, h: 720, url: '/jogos/rift-brawlers/index.html#manifest' });
const av = p.av, F = n => p.foto(`${d}/${n}.png`);
await dorme(1200);
await av(`(()=>{const {G,inp,prs}=RB;window.S=n=>{for(let i=0;i<n;i++){RB.step();for(const k in prs)delete prs[k]}};window.press=k=>{prs[k]=1;if('ajs'.includes(k))prs.ok=1};
window.bot=(maxT,stop)=>{let t=0,g=0;while(t<maxT&&G.scene==='play'){const h=RB.hero;for(const k of['l','r','u','d'])inp[k]=0;
 const e=RB.EN.filter(e=>!['dead','down','tela','carried'].includes(e.state)&&e.onscreen).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0];
 if(e){const dx=e.x-h.x,dz=e.z-h.z;if(Math.abs(dz)>6)inp[dz>0?'d':'u']=1;if(Math.abs(dx)>50)inp[dx>0?'r':'l']=1;else if(Math.sign(dx)!==h.face&&h.state!=='grab')inp[dx>0?'r':'l']=1;else if(t%7===0){if(h.state==='grab'){(++g)%3===0?press('j'):press('a')}else press('a')}}
 else inp.r=1;S(1);t++;if(stop&&stop(h))return t}return t};
window.sel=i=>{G.trans=null;G.scene='select';G.sel=i;press('ok');S(100)};return 1})()`);
await F('1-titulo');
await av(`(press('ok'),S(30),1)`); await dorme(100); await F('2-selecao');
const tiros = [];
for (const i of [0, 1, 2, 3]) {
  await av(`(sel(${i}),RB.hero.hp=RB.hero.maxhp=4000,bot(500),1)`);
  await av(`bot(900,h=>h.state==='attack'&&h.ci===h.def.combo.length-1&&h.st===h.atk.s+2)`); await dorme(60); await F(`h${i}-combo`);
  await av(`bot(2500,h=>h.state==='toss'&&h.st===8)`); await dorme(60); await F(`h${i}-agarra`);
  await av(`bot(200,h=>RB.G.hs===0&&document.hidden===false&&false)`);
  await av(`(S(14),1)`); await dorme(60); await F(`h${i}-tela`);
  await av(`(RB.hero.meter=100,bot(300,h=>h.state==='idle'&&RB.EN.some(e=>e.onscreen)),press('s'),S(${i === 3 ? 22 : 17}),1)`); await dorme(60); await F(`h${i}-especial`);
  tiros.push(await av(`JSON.stringify({lv:RB.hero.lv,score:RB.G.score,ai:RB.G.ai})`));
}
await av(`(sel(2),RB.hero.lv=3,bot(600),1)`); await F('paladino-ouro');
console.log(tiros.join('\n'));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
