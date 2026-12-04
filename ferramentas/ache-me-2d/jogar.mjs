// Joga o Ache-me 2D com cliques de verdade: node jogar.mjs pasta-de-fotos [movel]
import { abrir, dorme } from '../nascente/nav.mjs';
import { mkdirSync } from 'node:fs';
const d = process.argv[2] || '.', movel = process.argv[3] === 'movel'; mkdirSync(d, { recursive: true });
const p = movel ? await abrir({ w: 390, h: 844, movel: true, dpr: 2, url: '/jogos/ache-me-2d/index.html#manifest' }) : await abrir({ w: 1280, h: 720, url: '/jogos/ache-me-2d/index.html#manifest' });
await dorme(1500); const A = '__acheme';
const clicar = (x, y) => movel ? p.toque(x, y) : p.clique(x, y);
await p.foto(`${d}/0-inicio.png`);
await p.av(`__acheme.novoJogo('${process.env.CEN || 'praia'}')`); await dorme(600); await p.foto(`${d}/1-jogo.png`);
console.log('fps', await p.av(`new Promise(r=>{let k=0,t=performance.now();const f=()=>{if(++k<60)requestAnimationFrame(f);else r(Math.round(60000/(performance.now()-t)))};f()})`));
const ordem = await p.av(`${A}.ITENS.slice().sort((a,b)=>a.x-b.x).map(i=>i.id)`);
let n = 0;
for (const id of ordem) {
  for (let k = 0; k < 40 && await p.av(`${A}.ITENS.find(i=>i.id==='${id}').x >= ${A}.fogX-8`); k++) await dorme(250);
  await p.av(`(()=>{const it=${A}.ITENS.find(i=>i.id==='${id}'),c=${A}.cam;c.tw=null;c.z=Math.max(c.z,${movel ? 1.1 : 1.2});c.x=it.x;c.y=it.y})()`); await dorme(150);
  const por = await p.av(`${A}.ITENS.find(i=>i.id==='${id}').por||''`);
  if (por) { const [x, y] = await p.av(`(()=>{const o=${A}.INTER['${por}'],q=${A}.paraTela((o.x0+o.x1)/2,(o.y0+o.y1)/2);return [q.x,q.y]})()`); await clicar(x, y); await dorme(900); if (n < 3) await p.foto(`${d}/aberto-${id}.png`); }
  const [x, y] = await p.av(`(()=>{const it=${A}.ITENS.find(i=>i.id==='${id}'),q=${A}.paraTela(it.x,it.y);return [q.x,q.y]})()`); await clicar(x, y); await dorme(1700);
  const ok = await p.av(`${A}.ITENS.find(i=>i.id==='${id}').achado`); n += ok ? 1 : 0; if (!ok) { console.log('NAO ACHOU', id, x | 0, y | 0); await p.foto(`${d}/falhou-${id}.png`); }
  if (id === 'estrela' || id === 'moeda') await p.foto(`${d}/zona-${id}.png`);
}
await dorme(3500); console.log('achados', n, 'fim aberto:', await p.av(`!document.getElementById('fim').hidden`), 'erros jogo:', await p.av(`${A}.J.erros`)); await p.foto(`${d}/9-fim.png`);
console.log('salvo:', await p.av(`localStorage.getItem('acheme2d.v1')`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
