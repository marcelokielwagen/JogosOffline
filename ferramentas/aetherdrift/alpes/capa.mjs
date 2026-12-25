// capa do menu (720x900), tirada do próprio vale em voo.   node capa.mjs <pasta> e depois python capa.py <pasta>
import { abrir, dorme } from '../nav.mjs';
// piloto [z, desvio do meio, altura], rumo e inclinação; câmera [distância, giro em volta, altura]; olhar [lado, altura, frente] a partir do piloto; campo de visão
const C = { final: [[200, -60, 150], .1, -.2, [20, .1, -4], [8, 0, 40], 60] };
const S = process.argv[2], p = await abrir({ w: 720, h: 900, dpr: 2, url: '/jogos/aetherdrift/index.html?teste#manifest' }); for (let i = 0; i < 300 && !(await p.av('!!window.__ad').catch(() => 0)); i++) await dorme(150);
await p.av(`__ad.V.fixar(2);__ad.entrar();const s=document.createElement('style');s.textContent='body>:not(canvas){display:none!important}';document.head.append(s);0`); await dorme(1500);
await p.av(`window.__at=__ad.plan.atualizar;window.__pose=([z,u,h],yaw,rol,[d,g,y],[lx,ly,lz],fov)=>{const a=__ad,P=a.plan,V=a.camera.position.constructor;P.atualizar=__at;P.pousar(a.VX(z)+u,a.NIVEL(z)+h,z,yaw);P.estado='voando';P.v=13;P.infla=1;P.lev=1;sim(1.6,{x:-rol*1.6,y:0,sopro:false});P.atualizar=()=>{};const o=P.pos.clone(),t=P.yaw+g,f=(x,k)=>new V(Math.cos(P.yaw)*x-Math.sin(P.yaw)*k,0,-Math.sin(P.yaw)*x-Math.cos(P.yaw)*k);window.__vista={p:new V(o.x+Math.sin(t)*d,o.y+3+y,o.z+Math.cos(t)*d),a:o.clone().add(f(lx,lz)).add(new V(0,3+ly,0)),fov};return [P.yaw,P.roll,o.x-a.VX(o.z),o.z].map(q=>+q.toFixed(2)).join(' ')};0`);
for (const n of (process.argv[3] || Object.keys(C).join()).split(',')) { console.log(n, await p.av(`__pose(...${JSON.stringify(C[n])})`)); await dorme(1300); await p.foto(`${S}/capa-${n}.png`); }
console.log('erros:', p.erros.slice(0, 2).join() || 'nenhum'); p.fim();
