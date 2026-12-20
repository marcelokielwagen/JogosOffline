// Confere o motor: todos os botões, todos os sons (volume medido), troca de cena sem acumular memória, celular em pé.
import { abrir, dorme } from '../nascente/nav.mjs';
const d = process.argv[2], p = await abrir({ w: 1280, h: 720, url: '/jogos/sport-games/vitrine.html#manifest' });
for (let i = 0; i < 60 && !(await p.av('!!(window.__v&&__v.M.rodando)').catch(() => 0)); i++) await dorme(300); await dorme(800);
const bt = async a => { const [x, y] = await p.av(`(()=>{const r=document.querySelector('[data-a=${a}]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); await p.clique(x, y); await dorme(350); };
for (const a of ['impacto', 'lenta', 'torcida', 'tubo', 'tubo', 'perto', 'perto', 'mov', 'impacto', 'ginasio']) await bt(a);
console.log('áudio:', await p.av('__v.S.ctx.state'));
console.log(await p.av(`(async()=>{const S=__v.S,c=S.ctx,a=c.createAnalyser();a.fftSize=2048;S.saida.connect(a);const b=new Float32Array(2048),o={};__v.M.pausado=true;S.calar();await new Promise(r=>setTimeout(r,2500));for(const k of ['toque','manchete','cortada','hyper','carrega','quica','bloqueio','rede','rangido','baque','apito','vibra','espirro','assobio','perfeito','clique']){let m=0;S[k]();const t=performance.now();while(performance.now()-t<420){a.getFloatTimeDomainData(b);for(const v of b)m=Math.max(m,Math.abs(v));await new Promise(r=>setTimeout(r,15))}o[k]=+m.toFixed(2);await new Promise(r=>setTimeout(r,900))}__v.M.pausado=false;return JSON.stringify(o)})()`));
const mem = () => p.av('JSON.stringify(__v.M.R.info.memory)'); await bt('praia'); await dorme(500); await bt('ginasio'); await dorme(500); console.log(await mem()); for (let i = 0; i < 4; i++) { await bt('praia'); await bt('ginasio'); } await dorme(500); console.log(await mem());
await p.vp(390, 844, true, 2); await dorme(1200); await p.foto(`${d}/pe.png`); console.log([...new Set(p.erros)].filter(e => !e.includes('X4000')).join('\n').slice(0, 2000) || 'sem erros'); p.fim();
