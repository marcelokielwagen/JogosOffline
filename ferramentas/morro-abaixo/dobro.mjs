// Foto do ×2 abrindo no ar e do resultado: node dobro.mjs pasta [x2|x3] [fase]
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , d = '.', b = 'x2', f = '0'] = process.argv, p = await abrir({ w: 390, h: 844, dpr: 1.5, movel: true, url: '/jogos/morro-abaixo/index.html?manifest' });
for (let i = 0; i < 100 && !(await p.av('!!window.__morro&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(200);
await p.av(`(async()=>{const m=__morro,{J,W}=m;m.SAL.viu=true;m.comecar(${f});while(J.estado!=='abertura')await new Promise(r=>setTimeout(r,20));J.manual=true;for(let i=0;i<400&&J.estado!=='mirar';i++)m.passo(1/60);W.vento=0;W.caixas=[];const g=W.vivos(1)[1];let o={d:1e9};for(let a=.6;a<1.35;a+=.04){const b=W.boca(W.arma(0),a);for(let f=.5;f<=1;f+=.008){const d=W.prever(b.x,b.y,Math.cos(a)*f*W.vm(),-Math.sin(a)*f*W.vm(),g);if(d<o.d)o={d,a,f};}}J.mira=o;const q=W.boca(W.arma(0),o.a);let x=q.x,y=q.y,vx=Math.cos(o.a)*o.f*W.vm(),vy=-Math.sin(o.a)*o.f*W.vm();while(x<1000){vy+=W.grav/120;x+=vx/120;y+=vy/120;}W.baloes=[{tipo:'${b}',x,y,x0:x,y0:y,f:0,n:1}];m.disparar();for(let i=0;i<900&&W.tiros.length<2;i++)m.passo(1/60);for(let i=0;i<45;i++)m.passo(1/60);m.desenhar();})()`);
await dorme(100); await p.foto(`${d}/dobro-ar.png`);
await p.av('(()=>{const m=__morro;for(let i=0;i<300&&m.W.tiros.length;i++)m.passo(1/60);for(let i=0;i<14;i++)m.passo(1/60);m.desenhar()})()'); await dorme(100); await p.foto(`${d}/dobro-cai.png`);
console.log([...new Set(p.erros)].slice(0, 5).join('\n') || 'sem erros'); p.fim();
