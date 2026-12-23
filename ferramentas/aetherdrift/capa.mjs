// AetherDrift: gera capas/aetherdrift.webp (720x900) com o parapente em voo no Vale das Cascatas.   node capa.mjs [pasta para ver em png]
import { writeFileSync } from 'node:fs';
import { abrir, dorme } from './nav.mjs';
const p = await abrir({ w: 360, h: 450, dpr: 2, url: '/jogos/aetherdrift/index.html#manifest' }); for (let i = 0; i < 150 && !(await p.av('!!window.__ad').catch(() => 0)); i++) await dorme(300);
await p.av(`document.getElementById('abertura').style.display='none';__ad.V.fixar(2);document.head.insertAdjacentHTML('beforeend','<style>body>:not(canvas){display:none!important}</style>')`); await p.av(`window.__ant=__ad.voo();__ad.estado.saltou=true;__ad.jogar(1)`); while (await p.av('__ad.voo()===window.__ant')) await dorme(100);
await p.av(`document.head.insertAdjacentHTML('beforeend','<style>canvas{visibility:visible!important}</style>');__ad.alternarPiloto(true);sim(17);__ad.voo().arcos.forEach(a=>a.g.scale.setScalar(0));__ad.voo().arcos.forEach(a=>{a.g.removeFromParent()});1`); await dorme(2600);
const r = await p.cmd('Page.captureScreenshot', { format: 'webp', quality: 90 }); writeFileSync('C:/Users/Minhoca/Projetos/JogosOffline/capas/aetherdrift.webp', Buffer.from(r.data, 'base64'));
if (process.argv[2]) { const q = await p.cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(process.argv[2] + '/capa-aetherdrift.png', Buffer.from(q.data, 'base64')); }
console.log('erros:', p.erros.join('\n') || 'nenhum'); p.fim();
