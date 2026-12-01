// Testa a Era 3 (conversível): robô dirige, atira e tira fotos.   node carro.mjs pasta [heroi]
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, hi = 0] = process.argv.slice(2), p = await abrir({ w: 1280, h: 720, url: '/jogos/rift-brawlers/index.html#manifest' });
const av = p.av, F = async n => { await av('(RB.render(),1)'); await dorme(60); await p.foto(`${d}/${n}.png`); };
await dorme(1000);
await av(`(()=>{const {G,prs,inp}=RB;window.S=n=>{for(let i=0;i<n;i++){RB.step();for(const k in prs)delete prs[k]}};
 G.scene='select';G.sel=${hi};prs.ok=1;S(100);G.trans=null;RB.startFase(2);G.trans=null;
 window.bot=(n,stop)=>{for(let i=0;i<n&&G.scene==='play';i++){const C=CAR;inp.u=inp.d=0;inp.a=1;inp.r=0;
  const cx=G.camX+C.sx,perigo=C.obs.find(o=>!o.hit&&o.x>cx&&o.x<cx+330&&Math.abs(o.z-C.z)<34);
  const T=C.trex;if(T&&T.hp>0&&(T.st==='mira'||T.st==='bote')&&Math.abs(T.lz-C.z)<45){inp[T.lz>C.z||C.z>480?'u':'d']=1}else if(perigo){if(perigo.z>C.z||C.z>480)inp.u=1;else inp.d=1;if(perigo.x<cx+200&&C.y===0)prs.j=1}
  else{const p=C.ped.filter(e=>e.state==='walk'&&e.x>cx).sort((a,b)=>a.x-b.x)[0];if(p&&Math.abs(p.z-C.z)>8)inp[p.z>C.z?'d':'u']=1}
  if(RB.hero.meter>=35&&!C.trex&&i%200===0)prs.s=1;
  RB.step();for(const k in prs)delete prs[k];if(stop&&stop())return i}return n};return 1})()`);
await av('bot(120)'); await F('4a-estrada');
await av(`bot(4000,()=>CAR.rap.some(r=>r.st==='pula'&&r.stt===14))`); await F('4b-raptor-pula');
await av(`bot(4000,()=>CAR.ped.some(e=>e.state==='fall'&&e.st===6))`); await F('4c-atropela');
const t1 = await av(`bot(6000,()=>!!CAR.trex&&CAR.trex.st==='mira'&&CAR.trex.stt>=30)`); await av('(RB.G.banner=null,1)');await F('4d-trex-mira');
console.log('até o T-rex:', (t1 / 60).toFixed(0) + 's', await av(`JSON.stringify({dist:CAR.dist|0,hp:RB.hero.hp,vidas:RB.hero.lives,pontos:RB.G.score})`));
await av(`bot(400,()=>CAR.trex&&CAR.trex.st==='bote'&&CAR.trex.stt>=12)`); await F('4e-trex-bote');
const t2 = await av(`bot(5000,()=>CAR.trex&&CAR.trex.hp<=0)`); await F('4f-trex-cai');
console.log('luta T-rex:', (t2 / 60).toFixed(0) + 's', await av(`JSON.stringify({hp:RB.hero.hp,vidas:RB.hero.lives,trex:CAR.trex&&CAR.trex.hp,st:CAR.trex&&CAR.trex.st,tx:CAR.trex&&(CAR.trex.x-RB.G.camX|0),raps:CAR.rap.length,tiros:CAR.tiros.length,danos:window.DN,alvo:CAR.alvo&&(CAR.alvo.tipo||'ped')})`));
await av('bot(400)'); console.log('depois:', await av(`RB.G.scene+' era '+(RB.G.fase+1)+' trans '+!!RB.G.trans`));
await av('bot(100)'); console.log('agora:', await av(`RB.G.scene+' era '+(RB.G.fase+1)+' '+RB.FASES[RB.G.fase].titulo`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
