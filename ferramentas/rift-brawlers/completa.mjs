// Um robô joga a Era 1 inteira com cada herói.   node completa.mjs
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 960, h: 540, url: '/jogos/rift-brawlers/index.html#manifest' }); await dorme(1000);
console.log(await p.av(`(()=>{const {G,inp,prs}=RB,S=n=>{for(let i=0;i<n;i++){RB.step();for(const k in prs)delete prs[k]}},press=k=>{prs[k]=1;if('ajs'.includes(k))prs.ok=1};
const bot=maxT=>{let t=0,g=0;while(t<maxT&&G.scene==='play'){const h=RB.hero;for(const k of['l','r','u','d'])inp[k]=0;
 const e=RB.EN.filter(e=>!['dead','down','tela','carried'].includes(e.state)&&e.onscreen).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0];
 if(e){const dx=e.x-h.x,dz=e.z-h.z;if(Math.abs(dz)>6)inp[dz>0?'d':'u']=1;if(Math.abs(dx)>50&&!(h.arma&&['escopeta','metralhadora','faca'].includes(h.arma.tipo)&&Math.abs(dx)<250))inp[dx>0?'r':'l']=1;else if(Math.sign(dx)!==h.face&&h.state!=='grab')inp[dx>0?'r':'l']=1;else if(t%7===0){if(h.state==='grab'){(++g)%3===0?press('j'):press('a')}else press('a')}
  if(h.meter>=100&&t%50===0)press('s');if(h.pocoes>=2&&t%90===0)press('m')}
 else inp.r=1;if(RB.FASES[G.fase].modo){inp.a=1;inp.r=0}else inp.a=0;S(1);t++}return t};
globalThis.SO=${process.argv[3]??'null'};globalThis.FORTE=${process.argv[2]==='forte'};const out=[];for(const i of(globalThis.SO!=null?[globalThis.SO]:[0,1,2,3])){G.trans=null;G.scene='select';G.sel=i;press('ok');S(100);RB.hero.hp=RB.hero.maxhp=(globalThis.FORTE?3000:RB.hero.maxhp);const t=bot(60*60*16);const h=RB.hero;out.push(i+': '+G.scene+' era '+(G.fase+1)+' em '+(t/60|0)+'s, vidas '+h.lives+', barris quebrados '+RB.BAR.filter(b=>!b.ok).length+', fera '+!!h.fera+' ai'+G.ai+' wi'+G.wi+' cam'+(G.camX|0)+' h:'+h.state+':'+(h.x|0)+':'+(h.arma?h.arma.tipo:'-')+':'+(h.mount?'M':'')+' EN '+RB.EN.map(e=>e.tipo+':'+e.state+':'+(e.x|0)+','+(e.z|0)+':'+e.hp+':os'+(e.onscreen?1:0)).join(' ')+' hz'+(h.z|0)+' st'+h.st+' grab'+(h.grabbed?h.grabbed.tipo+h.grabbed.state:''))}return out.join(' | ')})()`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
