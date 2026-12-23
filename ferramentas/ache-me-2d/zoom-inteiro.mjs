// Confere que a cena abre inteira, sem nada por cima, em cada tela e dificuldade.   node zoom-inteiro.mjs <pasta de fotos>
import { abrir, dorme } from '../nascente/nav.mjs'; import { mkdirSync } from 'node:fs';
const d = process.argv[2]; mkdirSync(d, { recursive: true }); const A = '__acheme';
const p = await abrir({ w: 390, h: 844, movel: true, dpr: 2, url: '/jogos/ache-me-2d/index.html#manifest' }); await dorme(1200);
const ids = await p.av(`[${A}.CENAS[0].id,${A}.CENAS.find(c=>c.riscos).id]`); let ruins = 0;
const ver = () => p.av(`(()=>{const a=${A}.paraTela(0,0),b=${A}.paraTela(4000,2400),r=[a.x,a.y,b.x,b.y].map(Math.round);const cob=[];for(let i=0;i<=20;i++)for(let j=0;j<=12;j++){const e=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,a.x+1+(b.x-a.x-2)*i/20)),a.y+1+(b.y-a.y-2)*j/12);if(!e||e.id!=='c')cob.push(e?e.id||e.className:'fora')}return {r,ok:a.x>=-1&&a.y>=0&&b.x<=innerWidth+1&&b.y<=innerHeight&&!cob.length,cob:[...new Set(cob)],n:${A}.ITENS.length}})()`);
for (const [n, w, h, m] of [['pe', 390, 844, true], ['pequeno', 360, 640, true], ['deitado', 844, 390, true], ['tablet', 1024, 768, true], ['tablet-pe', 768, 1024, true], ['pc', 1280, 720, false]]) {
  await p.vp(w, h, m, 2); await dorme(300);
  for (const dif of ['facil', 'medio', 'dificil']) {
    await p.av(`${A}.Save.d.dif='${dif}';${A}.novoJogo('${ids[dif === 'medio' ? 1 : 0]}')`); await dorme(500); const v = await ver(); if (!v.ok) ruins++; console.log(v.ok ? 'ok' : 'RUIM', n, dif, JSON.stringify(v));
    if (dif !== 'facil') await p.foto(`${d}/${n}-${dif}.png`);
  }
  const z = () => p.av(`${A}.cam.z`), z0 = await z(); await p.av(`document.getElementById('zmais').click();document.getElementById('zmais').click()`); await dorme(150); const z1 = await z(); await p.foto(`${d}/${n}-zoom.png`);
  await p.av(`for(let i=0;i<8;i++)document.getElementById('zmenos').click()`); const v = await ver(); if (!(z1 > z0 * 3) || !v.ok) { ruins++; console.log('RUIM zoom', z0, z1, v); }
}
await p.vp(390, 844, true, 2); await dorme(400); let v = await ver(); if (!v.ok) ruins++; console.log('girar em pé', v.ok); await p.vp(844, 390, true, 2); await dorme(400); v = await ver(); if (!v.ok) ruins++; console.log('girar deitado', v.ok);
console.log('ruins', ruins, 'erros', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
