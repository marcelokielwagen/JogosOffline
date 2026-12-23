// Prova da broca: entra no morro, cava e sai do outro lado. node broca.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 844, h: 390, dpr: 1, url: '/jogos/morro-abaixo/index.html?manifest' });
for (let i = 0; i < 100 && !(await p.av('!!window.__morro&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(200);
console.log(await p.av(`(async()=>{const m=__morro,{J,W}=m;m.comecar(2);while(J.estado!=='abertura')await new Promise(r=>setTimeout(r,20));J.manual=true;for(let i=0;i<400&&J.estado!=='mirar';i++)m.passo(1/60);const antes=W.mask.reduce((a,b)=>a+b,0);J.muni='broca';J.mira={a:.3,f:.95};m.disparar();let q=0,x0=0,x1=0;for(;q<900;q++){m.passo(1/60);if(J.tiro){if(J.tiro.furo&&!x0)x0=J.tiro.x;x1=J.tiro.x;}else if(J.estado==='voo'&&q>40)break;}for(let i=0;i<20;i++)m.passo(1/60);J.manual=false;m.cam.x=1000;return JSON.stringify({entrou:Math.round(x0),saiu:Math.round(x1),cavado:antes-W.mask.reduce((a,b)=>a+b,0),passos:q})})()`));
await dorme(150); await p.foto(`${process.argv[2] || '.'}/broca.png`); console.log(p.erros.slice(0, 3)); p.fim();
