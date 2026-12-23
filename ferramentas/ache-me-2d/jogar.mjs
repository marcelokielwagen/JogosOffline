// Joga cenários inteiros com cliques de verdade.  node jogar.mjs <pasta de fotos> <pc|movel> <facil|medio|dificil> id id ... (ou: parte/total)
import { abrir, dorme } from '../nascente/nav.mjs'; import { mkdirSync } from 'node:fs';
const LONGE = !!process.env.LONGE; // LONGE=1: toca sem dar zoom
const [d, tela, dif, ...ids0] = process.argv.slice(2), movel = tela === 'movel'; mkdirSync(d, { recursive: true });
// solta o dedo em 40 ms mesmo que a página esteja engasgada, como uma pessoa
const dedo = async (x, y) => { p.cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await dorme(40); await p.cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
const rato = async (x, y) => { const m = (type, b) => p.cmd('Input.dispatchMouseEvent', { type, x, y, ...b }); await m('mouseMoved'); m('mousePressed', { button: 'left', clickCount: 1 }); await dorme(40); await m('mouseReleased', { button: 'left', clickCount: 1 }); };
const p = await abrir({ ...(movel ? { w: 390, h: 844, movel: true, dpr: 2 } : { w: 1280, h: 720 }), url: '/jogos/ache-me-2d/index.html#manifest' }); await dorme(1200); const A = '__acheme';
let ids = ids0; const f = ids0[0]?.match(/^(\d+)\/(\d+)$/); if (f) ids = (await p.av(`${A}.CENAS.map(c=>c.id)`)).filter((_, i) => i % +f[2] === +f[1]);
await p.foto(`${d}/menu-${tela}.png`); const clicar = (x, y) => movel ? dedo(x, y) : rato(x, y); let ruins = 0;
await p.av(`${A}.Save.d.dif='${dif}'`);
for (const id of ids) {
  p.av(`${A}.novoJogo('${id}')`); for (let i = 0; i < 60 && !(await p.av(`${A}.J.estado==='jogo'&&${A}.cena.id==='${id}'`)); i++) await dorme(100);
  if (!(await p.av(`${A}.J.estado==='jogo'&&${A}.cena.id==='${id}'`))) { ruins++; console.log('RUIM', id, 'não abriu'); continue; }
  if (!f) { await dorme(500); await p.foto(`${d}/${id}-${tela}-0.png`); }
  const its = await p.av(`${A}.ITENS.map(i=>i.id)`); let n = 0;
  for (const o of its) {
    // aproxima e toca no miolo do contorno do objeto
    const q = await p.av(`(()=>{const it=${A}.ITENS.find(i=>i.id==='${o}'),c=${A}.cam,m=it.m;let b=null,bd=1e9;for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)if(m.bits[j*m.w+i]){const x=m.x+(i+.5)*m.p,y=m.y+(j+.5)*m.p,e=Math.hypot(x-it.x,y-it.y);if(e<bd){bd=e;b=[x,y]}}c.tw=null;c.vx=c.vy=0;c.z=${LONGE}?${A}.zMin():Math.max(${A}.zMin(),1.1);c.x=b[0];c.y=b[1];${A}.prender();const s=${A}.paraTela(b[0],b[1]);return [s.x,s.y,document.elementFromPoint(s.x,s.y)?.id]})()`);
    if (q[2] !== 'c') { ruins++; console.log('COBERTO', id, o, q); } await clicar(q[0], q[1]); await dorme(60);
    if (await p.av(`(i=>i.achado||i.popT>=0)(${A}.ITENS.find(i=>i.id==='${o}'))`)) n++; else console.log('NAO ACHOU', id, o, q);
    if (!f && n === 3) { await dorme(500); await p.foto(`${d}/${id}-${tela}-1.png`); }
  }
  for (let i = 0; i < 40 && await p.av(`document.getElementById('fim').hidden`); i++) await dorme(100);
  const fim = await p.av(`!document.getElementById('fim').hidden`), err = await p.av(`${A}.J.erros`); if (n !== its.length || !fim || err) ruins++; console.log(n === its.length && fim && !err ? 'ok' : 'RUIM', id, `${n}/${its.length}`, 'fim', fim, 'erros', err); if (!f) await p.foto(`${d}/${id}-${tela}-9.png`);
}
console.log('cenas', ids.length, 'ruins', ruins, 'erros de código:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
