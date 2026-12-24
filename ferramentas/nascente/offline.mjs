// O Nascente sem internet, em celular simulado: node offline.mjs <pasta da foto>
// Serve o site aqui mesmo, espera o aparelho guardar tudo e DESLIGA o servidor (o "offline" do Chrome só corta a página; o service worker continuaria com rede).
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { abrir, dorme } from './nav.mjs';
const RZ = fileURLToPath(new URL('../../', import.meta.url)), pasta = process.argv[2], CACHE = readFileSync(RZ + 'sw.js', 'utf8').match(/VERSAO = '([^']+)'/)[1]; let falhas = 0;
const DV = +readFileSync(RZ + 'jogos/nascente/index.html', 'utf8').match(/data-v="(\d+)"/)[1], VER = `v${1 + (DV / 10 | 0)}.${DV % 10}`;
const T = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', json: 'application/json', webmanifest: 'application/manifest+json' };
const srv = createServer((q, r) => { const f = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; try { const d = readFileSync(RZ + f); r.writeHead(200, { 'Content-Type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const B = `http://127.0.0.1:${srv.address().port}/`, p = await abrir({ w: 390, h: 844, movel: true, url: '/manifest.webmanifest' });
const ok = (n, b, x = '') => { if (!b) falhas++; console.log(b ? 'OK   ' : 'FALHA', n, x); };
const ate = async (c, s) => { for (const t = Date.now(); Date.now() - t < s * 1000;) { if (await p.av(c).catch(() => 0)) return true; await dorme(200); } return false; };
await p.cmd('Page.navigate', { url: B + 'index.html' });
ok('guardou tudo no aparelho', await ate(`(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!(navigator.serviceWorker.controller&&r&&r.active&&!r.installing&&!r.waiting&&(await caches.keys()).includes('${CACHE}'))})()`, 60), CACHE);
srv.closeAllConnections(); await new Promise(r => srv.close(r)); ok('servidor desligado', await fetch(B + 'sw.js').then(() => false, () => true));
await p.cmd('Page.navigate', { url: B + 'jogos/nascente/index.html#semescolha' });
ok('abre sem internet', await ate('!!window.__nascente&&__nascente.J.estado==="jogando"', 30));
ok(`versão ${VER} na tela`, (await p.av('document.body.innerText')).includes(VER));
for (let i = 0; i < 3; i++) { await p.toque(195, 800); await dorme(500); }
ok('sons gravados abertos', await ate('__nascente.Som.gravados', 15));
await p.av('__nascente.resolver()'); ok('a água chega em todos', await ate('/todos com água/.test(document.body.innerText)||__nascente.J.fim', 30));
await p.foto(`${pasta}/offline.png`);
ok('trava de zoom guardada', await p.av(`fetch('../../js/trava-zoom.js').then(r=>r.ok,()=>false)`)); ok('capa guardada', await p.av(`fetch('../../capas/nascente.webp').then(r=>r.ok,()=>false)`));
ok('sem erros', !p.erros.length, p.erros.slice(0, 2).join('\n').slice(0, 500)); console.log('falhas', falhas); p.fim();
