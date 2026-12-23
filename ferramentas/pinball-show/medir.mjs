// Velocidade: node medir.mjs [pc|movel] [qualidade] — placa de vídeo, tempo de abertura e ms por quadro
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , modo = 'pc', q = '0'] = process.argv, movel = modo === 'movel', t0 = Date.now(), s = () => ((Date.now() - t0) / 1000).toFixed(1) + 's';
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 900, dpr: movel ? 2 : 1, movel, url: `/jogos/pinball-show/index.html?manifest&qualidade=${q}` }); const chrome = s();
for (let i = 0; i < 80 && !(await p.av('!!window.__pinball').catch(() => 0)); i++) await dorme(200); const abriu = s();
await p.av('document.getElementById("jogar").click()'); await dorme(1500);
const ms = await p.av(`new Promise(r=>{let n=0,t=performance.now(),m=0,u=t;const f=()=>{const a=performance.now();m=Math.max(m,a-u);u=a;if(++n<90&&a-t<8000)requestAnimationFrame(f);else r({media:((a-t)/n).toFixed(1),pior:m.toFixed(0),n})};requestAnimationFrame(f)})`);
const cpu = await p.av(`(()=>{const {F,X,cena,som}=__pinball;const t=performance.now();for(let i=0;i<20;i++)cena.atualizar(F,X,0);const g=cena.renderer.getContext();const c=(performance.now()-t)/20;g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));return {cpu:c.toFixed(1),comGpu:((performance.now()-t)/20).toFixed(1),placa:g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}})()`);
console.log(modo, 'q' + q, 'chrome', chrome, 'abriu', abriu, JSON.stringify(ms), JSON.stringify(cpu)); p.fim();
