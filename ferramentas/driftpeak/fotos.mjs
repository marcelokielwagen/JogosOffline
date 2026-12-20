// Fotos e medidas do Driftpeak.   node fotos.mjs <pasta> [celular]
import { abrir, dorme } from '../nascente/nav.mjs';
const F = process.argv[2], cel = process.argv[3] === 'celular';
const p = await abrir({ w: cel ? 390 : 1280, h: cel ? 844 : 720, movel: cel, dpr: cel ? 2 : 1, url: '/manifest.webmanifest' });
setTimeout(() => { console.log('TEMPO ESGOTADO'); p.fim(); }, 170000).unref();
await p.cmd('Page.navigate', { url: p.base + '/jogos/driftpeak/index.html' });
for (let i = 0; i < 80 && !(await p.av('!!window.__driftpeak').catch(() => 0)); i++) await dorme(250);
if (p.erros.length) console.log(p.erros.slice(0, 5).join('\n')); const n = cel ? 'c-' : 'p-';
await dorme(1200); await p.foto(`${F}/${n}menu.png`);
for (const [nome, d, t] of [['bosque', 260, 2500], ['vila', 1350, 2600], ['gelo', 2500, 2600], ['noite', 3600, 2600]]) {
  await p.av(`__driftpeak.sorteia(9);__driftpeak.irPara(${d});__driftpeak.robo(true);0`); await dorme(t); await p.foto(`${F}/${n}${nome}.png`);
  const fps = await p.av(`new Promise(r=>{let n=0,t=performance.now();(function f(){n++;performance.now()-t>2000?r(n/2):requestAnimationFrame(f)})()})`); console.log(nome, 'fps', fps, await p.av(`JSON.stringify({e:__driftpeak.J.estado,causa:__driftpeak.J.causa,d:__driftpeak.J.d|0,nivel:__driftpeak.Vis.nivel,tri:__driftpeak.R.info.memory.geometries})`)); await p.foto(`${F}/${n}${nome}2.png`);
}
console.log('erros', p.erros.length, p.erros.slice(0, 3).join('\n')); p.fim();
