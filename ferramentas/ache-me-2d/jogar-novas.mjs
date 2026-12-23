// Joga as cenas desenhadas com toques de verdade.  node jogar-novas.mjs <pasta> <pc|movel> <facil|medio|dificil> [k/n] id... | todas
import { aba, dorme } from './desenho/aba.mjs'; import { mkdirSync } from 'node:fs';
let [d, tela, dif, ...ids] = process.argv.slice(2); const movel = tela === 'movel', A = '__acheme'; mkdirSync(d, { recursive: true }); const [k, n] = /^\d+\/\d+$/.test(ids[0]) ? ids.shift().split('/').map(Number) : [0, 1];
const p = await aba('/jogos/ache-me-2d/index.html#manifest', movel ? { w: 390, h: 844, movel, dpr: 2 } : { w: 1280, h: 720 }); await dorme(600); const todas = ids[0] === 'todas'; if (todas) ids = await p.av(`${A}.CENAS.filter(c=>/^(sapo|mundo|rev)-/.test(c.id)).map(c=>c.id)`); ids = ids.filter((_, i) => i % n === k);
const tocar = async (x, y) => { if (movel) { p.cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await dorme(35); await p.cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else { const m = (type, b) => p.cmd('Input.dispatchMouseEvent', { type, x, y, ...b }); m('mousePressed', { button: 'left', clickCount: 1 }); await dorme(35); await m('mouseReleased', { button: 'left', clickCount: 1 }); } };
await p.av(`${A}.Save.d.dif='${dif}'`); let ruins = 0;
for (const id of ids) {
  const ini = Date.now(); p.av(`${A}.novoJogo('${id}')`); for (let i = 0; i < 240 && !(await p.av(`${A}.J.estado==='jogo'&&${A}.cena.id==='${id}'`)); i++) await dorme(50);
  const abriu = Date.now() - ini; if (!todas) { await dorme(1500); await p.foto(`${d}/${id}-${tela}-0.png`); }
  const total = await p.av(`${A}.J.total`); let falhas = [], toques = 0;
  for (let q = 0; q < 40; q++) {
    const o = await p.av(`(()=>{const G=${A}.GR,it=${A}.ITENS.find(i=>!i.achado&&i.popT<0&&!(G&&G[i.gr].n>=G[i.gr].meta)&&!(window.__pulou||[]).includes(i.id));if(!it)return null;const c=${A}.cam,m=it.m;let b=null,bd=1e9;for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++)if(m.bits[j*m.w+i]){const x=m.x+(i+.5)*m.p,y=m.y+(j+.5)*m.p,e=Math.hypot(x-it.x,y-it.y);if(e<bd){bd=e;b=[x,y]}}c.tw=null;c.vx=c.vy=0;c.z=Math.max(${A}.zMin(),.7);c.x=b[0];c.y=b[1];${A}.prender();const s=${A}.paraTela(b[0],b[1]);return {id:it.id,x:s.x,y:s.y,e:document.elementFromPoint(s.x,s.y)?.id}})()`);
    if (!o) break; if (o.e !== 'c') Object.assign(o, await p.av(`(()=>{const c=${A}.cam,w=${A}.paraMundo(${o.x},${o.y});c.z=${A}.zMin();${A}.prender();const s=${A}.paraTela(w.x,w.y);return {x:s.x,y:s.y,e:document.elementFromPoint(s.x,s.y)?.id}})()`)); await tocar(o.x, o.y); toques++; if (!(await p.av(`(i=>i.achado||i.popT>=0)(${A}.ITENS.find(i=>i.id==='${o.id}'))`))) { falhas.push(o.id + '/' + o.e); await p.av(`(window.__pulou=window.__pulou||[]).push('${o.id}')`); }
    if (!todas && q === 4) { await dorme(1500); await p.foto(`${d}/${id}-${tela}-1.png`); }
  }
  for (let i = 0; i < 60 && await p.av(`document.getElementById('fim').hidden`); i++) await dorme(60);
  const r = await p.av(`({fim:!document.getElementById('fim').hidden,a:${A}.J.achados,e:${A}.J.erros,c:document.getElementById('cont').textContent})`), ok = r.fim && r.a === total && !r.e && !falhas.length; if (!ok) ruins++; console.log(ok ? 'ok' : 'RUIM', id, r.c, abriu + ' ms para abrir', falhas.join(' ')); if (!todas) await p.foto(`${d}/${id}-${tela}-9.png`); await p.av('window.__pulou=[]');
}
if (k === 0) { await p.av(`${A}.abrirMenu();document.getElementById('inicio').scrollTop=0`); await dorme(700); await p.foto(`${d}/menu-${tela}.png`); }
console.log(`cenas ${ids.length} ruins ${ruins} erros:`, [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
