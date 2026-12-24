// O jogo aberto pelo menu sem internet: joias, resgate e um nível alto.   node offline.mjs pasta [endereço do site]
import { abrir, dorme } from '../nascente/nav.mjs'; import { readFileSync } from 'node:fs';
const [, , pasta, site] = process.argv, CACHE = (site ? await (await fetch(site + 'sw.js?x=' + Date.now())).text() : readFileSync(new URL('../../sw.js', import.meta.url), 'utf8')).match(/VERSAO = '([^']+)'/)[1]; let falhas = 0;
const p = await abrir({ w: 390, h: 844, movel: true, url: '/manifest.webmanifest' }), base = site || p.base + '/', ok = (n, b, x = '') => { if (!b) falhas++; console.log(b ? 'OK   ' : 'FALHA', n, x); }, ate = async (c, s) => { for (const t = Date.now(); Date.now() - t < s * 1000;) { if (await p.av(c).catch(() => 0)) return true; await dorme(200); } return false; };
await p.cmd('Page.navigate', { url: base + 'index.html' }); await dorme(1500);
ok('guardou tudo no aparelho', await ate(`(async()=>{const k=await caches.keys();if(!k.includes('${CACHE}')||!navigator.serviceWorker.controller)return 0;const r=await navigator.serviceWorker.getRegistration();return !!r.active&&!r.installing&&!r.waiting})()`, 80), CACHE);
await p.cmd('Network.enable'); await p.cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
ok('capa guardada', await p.av(`fetch('capas/ticos-crown.webp').then(r=>r.ok)`));
await p.av(`document.querySelector('a[href="jogos/ticos-crown/index.html"]').click()`); ok('abre sem internet', await ate('window.__pronto', 50));
for (const n of [1, 4, 290]) { await p.av(`Storage.prototype.setItem=()=>{};__tico.S.vidas=5;__tico.S.nivel=300;__tico.abrirNivel(${n})`); await dorme(300); await p.av('__tico.comecarNivel();1'); ok('nível ' + n + ' começa', await ate('__tico.T.ativo', 20)); }
ok('versão na tela', /v2\.0/.test(await p.av('document.body.innerText'))); await p.foto(`${pasta}/offline.png`); ok('sem erros', !p.erros.length, p.erros.slice(0, 2).join('\n').slice(0, 400)); console.log('falhas', falhas); p.fim();
