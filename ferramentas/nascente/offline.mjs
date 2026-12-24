// O Nascente sem internet, em celular simulado: node offline.mjs <pasta da foto> [endereço do site, com / no fim]
import { abrir, dorme } from './nav.mjs'; import { readFileSync } from 'node:fs';
const CACHE = readFileSync(new URL('../../sw.js', import.meta.url), 'utf8').match(/VERSAO = '([^']+)'/)[1], [, , pasta, site] = process.argv; let falhas = 0;
const p = await abrir({ w: 390, h: 844, movel: true, url: '/manifest.webmanifest' }), base = site || p.base + '/';
const ok = (n, b, x = '') => { if (!b) falhas++; console.log(b ? 'OK   ' : 'FALHA', n, x); };
const ate = async (c, s) => { for (const t = Date.now(); Date.now() - t < s * 1000;) { if (await p.av(c).catch(() => 0)) return true; await dorme(200); } return false; };
await p.cmd('Page.navigate', { url: base + 'index.html' }); await dorme(1500);
ok('guardou tudo no aparelho', await ate(`(async()=>{const k=await caches.keys();if(!k.includes('${CACHE}')||!navigator.serviceWorker.controller)return 0;const r=await navigator.serviceWorker.getRegistration();return !!r.active&&!r.installing&&!r.waiting})()`, 90), CACHE);
await p.cmd('Network.enable'); await p.cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
await p.cmd('Page.navigate', { url: base + 'jogos/nascente/index.html#semescolha' });
ok('abre sem internet', await ate('!!window.__nascente&&__nascente.J.estado==="jogando"', 40)); await dorme(3000);
ok('versão 2.1 na tela', /v2\.1/.test(await p.av('document.body.innerText')));
const i = await p.av('__nascente.J.F.grade.findIndex(c=>c&&c.raiz&&c.tipo!=="nascente"&&c.gira!==false&&!c.fixo)'), ler = () => p.av(`JSON.stringify(__nascente.J.F.grade.map(c=>c&&[c.rot,c.giro,c.g]))`);
const antes = await ler(); let girou = false; const n = await p.av('__nascente.J.F.grade.length');
for (let k = Math.max(0, i); k < n && !girou; k++) { const q = await p.onde(k).catch(() => null); if (!q) continue; await p.toque(...q); await dorme(400); girou = await ler() !== antes; }
ok('peça gira com o toque', girou);
await p.av('__nascente.resolver()'); ok('a água chega em todos', await ate('/todos com água/.test(document.body.innerText)||__nascente.J.fim', 30));
await p.foto(`${pasta}/offline.png`);
ok('trava de zoom ligada', await p.av(`[...document.scripts].some(s=>s.src.includes('trava-zoom'))&&visualViewport.scale===1`));
ok('sem erros', !p.erros.length, p.erros.slice(0, 2).join('\n').slice(0, 500)); console.log('falhas', falhas); p.fim();
