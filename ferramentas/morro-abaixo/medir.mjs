// Mede quanto custa cada parte do quadro: node medir.mjs [fase]
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 390, h: 844, dpr: 2, movel: true, url: '/jogos/morro-abaixo/index.html?manifest' });
for (let i = 0; i < 60 && !(await p.av('!!window.__morro').catch(() => 0)); i++) await dorme(200); await dorme(2500);
await p.av(`__morro.comecar(${process.argv[2] || 0})`); await dorme(6500);
const fps = () => p.av('new Promise(f=>{let n=0,t=performance.now();const k=()=>{n++;performance.now()-t>1500?f(+(n/1.5).toFixed(1)):requestAnimationFrame(k)};k()})');
console.log('fps', await fps(), 'placa', await p.av('(()=>{const g=document.createElement("canvas").getContext("webgl");const e=g.getExtension("WEBGL_debug_renderer_info");return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()'));
await p.av('(()=>{const q=CanvasRenderingContext2D.prototype,o=q.drawImage;window.__on=o;q.drawImage=function(...a){if(a[0]&&a[0].width===2000)return;return o.apply(this,a)}})()'); console.log('sem morro', await fps());
await p.av('CanvasRenderingContext2D.prototype.drawImage=()=>{}'); console.log('sem imagens', await fps());
await p.av('CanvasRenderingContext2D.prototype.drawImage=__on;__morro.J.manual=true'); console.log('parado', await fps(), 'conta de 60 passos (ms)', await p.av('(()=>{const t=performance.now();for(let i=0;i<60;i++)__morro.passo(1/60);return +(performance.now()-t).toFixed(1)})()'));
console.log(p.erros.slice(0, 3)); p.fim();
