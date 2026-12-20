// Robô que joga as batalhas em velocidade acelerada: node robo.mjs [erro em metros] [partidas por batalha] [nível da oficina]
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , erro = '4', vezes = '2', of = '0'] = process.argv;
const p = await abrir({ w: 400, h: 300, url: '/jogos/trabuco/index.html?manifest' });
for (let i = 0; i < 160 && !(await p.av('!!window.__trabuco&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(250);
await p.av(`(()=>{const o=window.setTimeout;window.setTimeout=(f,t)=>o(f,(t||0)/60);const g=__trabuco;g.pausar(true);window.__joga=async(f,erro)=>{const J=g.J;g.comecar(f);g.pausar(true);const W=g.W;for(let i=0;i<240;i++)W.passo(1/60);const parado=[W.inteiro(0),W.inteiro(1)].map(x=>+x.toFixed(2));let onde='',lentos=0,tiros=0,nan=0,pior=0;
 for(let q=0;q<60000&&J.estado!=='fim';q++){if(J.estado==='mirar'){const ks=Object.keys(J.estoque).filter(k=>J.estoque[k]>0);const m=ks[ks.length>1&&Math.random()<.7?1+Math.floor(Math.random()*(ks.length-1)):0];J.muni=m;const s=W.sinos[1].p,r=()=>(Math.random()+Math.random()-1)*erro*1.6,dx=s.x+28.8+r(),z=s.z+r()*.6;J.mira={d:dx-Math.max(0,s.y-3)*(m==='ferro'?1.7:.85)*(m==='ferro'?0:-1)*0,a:Math.atan2(z,dx)};tiros++;g.disparar();}
 const t=performance.now();g.passo(1/60);{const d=performance.now()-t;if(d>pior){pior=d;onde=J.estado+' blocos '+W.blocos.length+' mexendo '+W.agitado();}if(d>16)lentos++;}if(J.estado==='voo'&&J.quem===0&&J.tiro&&J.tiro.o.tipo==='trio'&&J.tiro.idade>1.6)g.especial();if(q%40===0)await new Promise(r=>o(r,0));if(W.blocos.some(b=>!(Math.abs(b.p.x)<1e4)))nan++;}
 return {f:f+1,parado,tiros,venceu:J.estado==='fim'?J.ganhou:'TRAVOU '+J.estado,vidas:J.vidas.map(x=>+x.toFixed(2)),nan,pior:+pior.toFixed(1),onde,lentos};};
 for(const k of ['contrapeso','polvora','cantaria','arsenal','luneta'])g.SAL.of[k]=${of};})()`);
for (let f = 0; f < 12; f++) for (let v = 0; v < +vezes; v++) { const r = await p.av(`__joga(${f},${erro})`), m = await p.av(`[Math.round(performance.memory.usedJSHeapSize/1e6),typeof __joga]`); console.log(JSON.stringify(r).slice(0, 190), m.join(" ")); }
console.log([...new Set(p.erros)].slice(0, 6).join('\n')); p.fim();
