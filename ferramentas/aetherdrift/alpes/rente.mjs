// passa rente à cachoeira: foto das gotas na lente, prova de que a água anda e de que as gotas somem.   node rente.mjs <pasta>
import { abrir, dorme } from '../nav.mjs';
const p = await abrir({ w: 1280, h: 720, dpr: 1, url: '/jogos/aetherdrift/index.html?teste#manifest' }); for (let i = 0; i < 160 && !(await p.av('!!window.__ad').catch(() => 0)); i++) await dorme(250);
await p.av('__ad.entrar();0'); await dorme(600);
console.log(JSON.stringify(await p.av(`(()=>{const a=__ad,P=a.plan,Q=a.QUEDA;P.pos.set(Q.x-45,Q.y+120,Q.z+150);P.yaw=0;let min=1e9,r=[];for(let i=0;i<14;i++){sim(.5,{x:0,y:0,sopro:false});const h=(P.pos.y-Q.y)/(Q.yTopo-Q.y);min=Math.min(min,Math.hypot(P.pos.x-(Q.x+(Q.xTopo-Q.x)*h),P.pos.z-Q.z));r.push([P.pos.x-Q.x|0,P.pos.y-Q.y|0,P.pos.z-Q.z|0])}return{min,r}})()`)));
await p.av('(()=>{const a=__ad,P=a.plan,Q=a.QUEDA;P.pos.set(Q.x-24,Q.y+70,Q.z+48);P.yaw=0;0})()'); await dorme(1500); await p.foto(process.argv[2] + '/a-rente.png'); await dorme(400); await p.foto(process.argv[2] + '/a-rente2.png');
console.log('erros:', [...new Set(p.erros)].join('\n').slice(0, 1500) || 'nenhum'); p.fim();
