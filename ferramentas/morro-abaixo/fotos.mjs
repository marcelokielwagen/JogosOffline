// node fotos.mjs pasta [pc|movel|deitado] [fases]
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , d = '.', modo = 'pc', fs = '0'] = process.argv, mv = modo !== 'pc', [w, h] = modo === 'pc' ? [1280, 720] : modo === 'movel' ? [390, 844] : [844, 390];
const p = await abrir({ w, h, dpr: mv ? 2 : 1, movel: mv, url: '/jogos/morro-abaixo/index.html?manifest' }), est = () => p.av('__morro.J.estado'), ate = async (re, n = 100) => { for (let i = 0; i < n && !re.test(await est()); i++) await dorme(100); return est(); };
for (let i = 0; i < 60 && !(await p.av('!!window.__morro&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(200);
await dorme(900); await p.foto(`${d}/${modo}-menu.png`);
for (const f of fs.split(',').map(Number)) {
  const t0 = Date.now(); await p.av(`__morro.comecar(${f})`); await ate(/abertura/); const tc = Date.now() - t0; await dorme(500); await p.foto(`${d}/${modo}-${f}-rival.png`); await ate(/mirar/); await dorme(900); await p.foto(`${d}/${modo}-${f}-mira.png`);
  await p.av(`(()=>{const m=__morro,W=m.W,g=W.vivos(1)[1];let o={d:1e9};for(let a=.6;a<1.4;a+=.04){const b=W.boca(W.arma(0),a);for(let f=.5;f<=1;f+=.01){const d=W.prever(b.x,b.y,Math.cos(a)*f*W.vm(),-Math.sin(a)*f*W.vm(),g);if(d<o.d)o={d,a,f};}}m.J.mira=o;m.J.muni=${f % 2 ? "'pedra'" : "'bomba'"};m.disparar();})()`);
  await ate(/voo/); await dorme(1200); await p.foto(`${d}/${modo}-${f}-voo.png`); for (let i = 0; i < 80 && await p.av('!!__morro.J.tiro'); i++) await dorme(40); await dorme(300); await p.foto(`${d}/${modo}-${f}-impacto.png`); const e = await ate(/rival|fim/); await p.foto(`${d}/${modo}-${f}-depois.png`);
  console.log(f, 'carga ms', tc, e, await p.av('JSON.stringify(__morro.W.guardas.map(g=>[g.lado,g.hp,Math.round(g.x),Math.round(g.y),g.solo]))'), 'fps', await p.av('new Promise(f=>{let n=0,t=performance.now();const k=()=>{n++;performance.now()-t>1000?f(n):requestAnimationFrame(k)};k()})'));
}
console.log([...new Set(p.erros)].slice(0, 5).join('\n') || 'sem erros'); p.fim();
