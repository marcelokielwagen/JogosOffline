// Tira fotos de um cenário para avaliar o desenho.
//   node render.mjs <id> <arquivo.html montado> <pasta de saída> [x,y,z ...]
// Gera visao.png (cena inteira, sem interface) e uma foto por "x,y,z" (centro no mundo e zoom). Ex.: 1200,900,1.5
import { abrir, dorme } from '../nascente/nav.mjs'; import { mkdirSync } from 'node:fs'; import path from 'node:path';
const [id, html, pasta, ...vistas] = process.argv.slice(2); mkdirSync(pasta, { recursive: true });
const rel = '/' + path.relative('C:/Users/Minhoca/Projetos/JogosOffline', path.resolve(html)).replace(/\\/g, '/');
const movel = process.env.MOVEL === '1';
const p = movel ? await abrir({ w: 390, h: 844, movel: true, dpr: 2, url: rel + '#manifest' }) : await abrir({ w: 1600, h: 900, dpr: Number(process.env.DPR || 1), url: rel + '#manifest' });
await dorme(1200); await p.av(`__acheme.novoJogo('${id}')`);
for (let i = 0; i < 80 && await p.av(`document.getElementById('carregando').hidden===false`); i++) await dorme(250);
await p.av(`__acheme.esconderHud(true)`);
const espera = async () => { for (let i = 0; i < 120; i++) { await p.av(`__acheme.passo(.05)`); if ((await p.av(`__acheme.pendentes`)) === 0) break; await dorme(80); } await dorme(150); };
await p.av(`(()=>{const c=__acheme.cam;c.tw=null;c.z=__acheme.zMin();c.x=1e5;c.y=1e5;__acheme.prender()})()`); await espera(); await p.foto(path.join(pasta, 'visao.png'));
let n = 0; for (const v of vistas) { const [x, y, z] = v.split(',').map(Number); await p.av(`(()=>{const c=__acheme.cam;c.tw=null;c.x=${x};c.y=${y};c.z=${z};__acheme.prender()})()`); await espera(); n++; await p.foto(path.join(pasta, `detalhe-${n}.png`)); }
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
