// Gera capas/ache-me-2d.png (720x900) com a praia do jogo.   node capa.mjs saida.png
import { abrir, dorme } from '../nascente/nav.mjs';
import { writeFileSync } from 'node:fs';
const p = await abrir({ w: 360, h: 450, dpr: 2, url: '/jogos/ache-me-2d/index.html#manifest' }); await dorme(1500);
await p.av(`(()=>{document.getElementById('jogar').click();for(const id of ['hud','foco','area','zoom','barra','lupa','msg'])document.getElementById(id).style.display='none';const c=__acheme.cam;c.z=.72;c.x=520;c.y=880;__acheme.passo(1)})()`); await dorme(800);
const r = await p.cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(process.argv[2], Buffer.from(r.data, 'base64')); p.fim();
