// Gera a capa do cartão (720x900) com o sótão do jogo.   node capa.mjs saida.png
import { abrir, dorme } from '../nascente/nav.mjs'; import { writeFileSync } from 'node:fs';
const p = await abrir({ w: 360, h: 450, dpr: 2, url: '/jogos/ache-me-2d/index.html#manifest' }); await dorme(1500);
await p.av(`__acheme.novoJogo('sotao')`); for (let i = 0; i < 80 && await p.av(`document.getElementById('carregando').hidden===false`); i++) await dorme(250);
await p.av(`(()=>{__acheme.esconderHud(true);const c=__acheme.cam;c.tw=null;c.z=.34;c.x=1700;c.y=1150;__acheme.prender()})()`);
for (let i = 0; i < 100; i++) { await p.av(`__acheme.passo(.05)`); if ((await p.av(`__acheme.pendentes`)) === 0) break; await dorme(80); } await dorme(300);
const r = await p.cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(process.argv[2], Buffer.from(r.data, 'base64')); p.fim();
