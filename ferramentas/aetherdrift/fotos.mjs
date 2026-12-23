// AetherDrift: fotos de teste dos 4 vales.   node fotos.mjs <pasta> [celular] [vales, ex.: 0,2]
import { abrir, dorme } from './nav.mjs';
const [, , pasta, modo, quais] = process.argv, cel = modo === 'celular';
const p = await abrir({ w: cel ? 390 : 1280, h: cel ? 800 : 720, dpr: cel ? 2 : 1, movel: cel, url: '/jogos/aetherdrift/index.html?teste#manifest' });
for (let i = 0; i < 80 && !(await p.av('!!window.__ad').catch(() => 0)); i++) await dorme(500);
await dorme(1500); await p.foto(`${pasta}/abertura.png`);
await p.av(`document.head.insertAdjacentHTML('beforeend','<style>#abertura,#hud,#aviso,#ajuda{display:none!important}</style>')`);
for (const v of (quais || '0,1,2,3').split(',').map(Number)) {
  const t0 = Date.now(); await p.av(`window.__ant=__ad.voo();__ad.estado.saltou=true;__ad.jogar(${v})`); while (await p.av('__ad.voo()===window.__ant')) await dorme(100); const carga = Date.now() - t0;
  await dorme(2500); await p.foto(`${pasta}/v${v}-cume.png`);
  await p.av(`__ad.alternarPiloto(true); sim(14); 1`); await dorme(1200); await p.foto(`${pasta}/v${v}-voo.png`);
  await p.av(`(()=>{const T=__ad.TER,L=__ad.VOOS[${v}].rio.lagos,l=L[L.length-1],k=Math.floor(T.rio.length*(Math.min(l[1],.985)-.012)),r=T.rio[k],q=T.rio[Math.max(0,k-50)],P=__ad.camera.position.constructor;window.__vista={p:new P(r.x,r.L+14,r.z),a:new P(q.x,q.L+22,q.z)};})()`); await dorme(900); await p.foto(`${pasta}/v${v}-lago.png`);
  await p.av(`(()=>{const o=__ad.voo().aquedutos[0],r=o.rio,P=__ad.camera.position.constructor;window.__vista={p:new P(r.x+r.tx*95-r.tz*30,r.L+26,r.z+r.tz*95+r.tx*30),a:new P(r.x,r.L+22,r.z)};})()`); await dorme(900); await p.foto(`${pasta}/v${v}-aqueduto.png`);
  await p.av(`(()=>{const T=__ad.TER,r=T.rio[Math.floor(T.rio.length*.5)],P=__ad.camera.position.constructor,s=__ad.VOOS[${v}].ceu.sol;window.__vista={p:new P(r.x,r.L+150,r.z),a:new P(r.x+s[0]*300,r.L+175,r.z+s[2]*300)};})()`); await dorme(900); await p.foto(`${pasta}/v${v}-contraluz.png`);
  const inf = await p.av(`(async()=>{window.__vista=null;let n=0;const t=performance.now();await new Promise(r=>{const f=()=>{n++;performance.now()-t>2500?r():requestAnimationFrame(f)};f()});return [Math.round(n/2.5)+' fps',__ad.V?'nivel '+__ad.V.nivel:'']+''})()`);
  console.log('vale', v, 'carga', carga, 'ms', inf);
}
console.log('erros:', [...new Set(p.erros)].join('\n').slice(0, 3000) || 'nenhum'); p.fim();
