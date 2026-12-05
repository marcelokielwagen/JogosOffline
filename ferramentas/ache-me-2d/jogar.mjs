// Joga um caso inteiro com cliques de verdade: CEN=sotao node jogar.mjs pasta-de-fotos [movel]
import { abrir, dorme } from '../nascente/nav.mjs'; import { mkdirSync } from 'node:fs';
const d = process.argv[2] || '.', movel = process.argv[3] === 'movel'; mkdirSync(d, { recursive: true });
const p = movel ? await abrir({ w: 390, h: 844, movel: true, dpr: 2, url: '/jogos/ache-me-2d/index.html#manifest' }) : await abrir({ w: 1280, h: 720, url: '/jogos/ache-me-2d/index.html#manifest' });
await dorme(1500); const A = '__acheme', cen = process.env.CEN || 'sotao';
const clicar = (x, y) => movel ? p.toque(x, y) : p.clique(x, y);
await p.foto(`${d}/0-menu.png`);
await p.av(`${A}.novoJogo('${cen}')`); for (let i = 0; i < 80 && await p.av(`document.getElementById('carregando').hidden===false`); i++) await dorme(250); await dorme(1200); await p.foto(`${d}/1-jogo.png`);
console.log('fps', await p.av(`new Promise(r=>{let k=0,t=performance.now();const f=()=>{if(++k<60)requestAnimationFrame(f);else r(Math.round(60000/(performance.now()-t)))};f()})`));
const ids = await p.av(`${A}.ITENS.map(i=>i.id)`); let n = 0;
for (const id of ids) {
  await p.av(`(()=>{const it=${A}.ITENS.find(i=>i.id==='${id}'),c=${A}.cam;c.tw=null;c.z=${movel ? 1.6 : 1.8};c.x=it.x;c.y=it.y;${A}.prender()})()`); await dorme(450);
  const [x, y] = await p.av(`(()=>{const it=${A}.ITENS.find(i=>i.id==='${id}'),q=${A}.paraTela(it.x,it.y);return [q.x,q.y]})()`); await clicar(x, y); await dorme(1300);
  const ok = await p.av(`${A}.ITENS.find(i=>i.id==='${id}').achado`); n += ok ? 1 : 0; if (!ok) { console.log('NAO ACHOU', id); await p.foto(`${d}/falhou-${id}.png`); }
  if (n === 1 && ok) await p.foto(`${d}/2-achou.png`);
}
await dorme(3500); console.log(cen, 'achados', n, '/', ids.length, 'fim aberto:', await p.av(`!document.getElementById('fim').hidden`), 'erros de toque:', await p.av(`${A}.J.erros`)); await p.foto(`${d}/9-fim.png`);
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
