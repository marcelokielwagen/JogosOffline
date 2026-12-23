// AetherDrift: quanto custa desenhar um quadro (ms), resistente a PC ocupado: vale o menor tempo.   node custo.mjs <vale> [arquivo] [celular]
import { abrir, dorme } from './nav.mjs';
const [, , v, arq = 'index.html', modo] = process.argv, cel = modo === 'celular', p = await abrir({ w: cel ? 390 : 1920, h: cel ? 800 : 1080, dpr: cel ? 2 : 1, movel: cel, url: `/jogos/aetherdrift/${arq}#manifest` });
for (let i = 0; i < 300 && !(await p.av('!!window.__ad').catch(() => 0)); i++) await dorme(100);
if (+v) { await p.av(`window.__ant=__ad.voo();__ad.estado.saltou=true;__ad.jogar(${v})`); while (await p.av('__ad.voo()===window.__ant')) await dorme(50); } else await p.av('__ad.jogar(0)');
await p.av(`__ad.alternarPiloto(true);sim(9);1`); await dorme(2500);
for (const n of [0, 1, 2]) console.log(arq, 'vale', v, 'nivel', n, await p.av(`(()=>{const V=__ad.V;V.fixar(${n});const c=[...document.querySelectorAll('canvas')].find(c=>c.width>300&&(c.getContext('webgl2'))),gl=c.getContext('webgl2'),b=new Uint8Array(4),t=[],u=[];for(let i=0;i<45;i++){const a=performance.now();V.render();const m=performance.now();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);t.push(performance.now()-a);u.push(m-a)}t.sort((a,b)=>a-b);u.sort((a,b)=>a-b);return 'quadro min '+t[1].toFixed(1)+' mediana '+t[22].toFixed(1)+' · processador min '+u[1].toFixed(1)+' · tela '+c.width+'x'+c.height})()`));
p.fim();
