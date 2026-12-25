// prova do voo: o piloto automático dá a volta e um "teimoso" tenta bater em tudo.   node voar.mjs
import { abrir, dorme } from '../nav.mjs';
const p = await abrir({ url: '/jogos/aetherdrift/index.html?teste#manifest' }); for (let i = 0; i < 160 && !(await p.av('!!window.__ad').catch(() => 0)); i++) await dorme(250);
await p.av('__ad.entrar();0'); await dorme(1200);
console.log(await p.av(`(()=>{const a=__ad,P=a.plan,out={};const med=(seg,ent)=>{let menorPedra=1e9,menorChao=1e9,salto=0,yMin=1e9,yMax=0,zMin=1e9,zMax=-1e9,uMax=0,nan=0,ant=P.pos.clone();for(let i=0;i<seg*30;i++){sim(1/30+1e-6,ent?ent(i):undefined);const q=P.pos;if(!isFinite(q.x+q.y+q.z)){nan++;break}const F=a.folgaParede(q.x,q.y,q.z);menorPedra=Math.min(menorPedra,F.d);menorChao=Math.min(menorChao,q.y-a.altura(q.x,q.z)>-40?q.y-a.piso(q.x,q.z,q.y):1e9);salto=Math.max(salto,q.distanceTo(ant));ant.copy(q);yMin=Math.min(yMin,q.y);yMax=Math.max(yMax,q.y);zMin=Math.min(zMin,q.z);zMax=Math.max(zMax,q.z);uMax=Math.max(uMax,Math.abs(q.x-a.VX(q.z)))}return{pedra:+menorPedra.toFixed(1),chao:+menorChao.toFixed(1),saltoMax:+salto.toFixed(2),y:[yMin|0,yMax|0],z:[zMin|0,zMax|0],uMax:uMax|0,nan}};
a.alternarPiloto(true);out.piloto=med(700);out.voltas=a.estado.k;a.alternarPiloto(false);
let s=1;const sorte=()=>{s=(s*16807)%2147483647;return s/2147483647};let c={x:0,y:0,sopro:false};out.teimoso=med(900,i=>{if(i%60===0)c={x:sorte()*2-1,y:sorte()*2-1,sopro:sorte()<.35};return c});
P.pos.set(a.VX(-200),180,-200);P.yaw=-1.57;out.contraParede=med(40,()=>({x:0,y:0,sopro:false}));P.pos.set(a.VX(-200),180,-200);P.yaw=1.57;out.contraParedeE=med(40,()=>({x:0,y:1,sopro:false}));return JSON.stringify(out,null,1)})()`));
console.log('erros:', [...new Set(p.erros)].join('\n').slice(0, 2000) || 'nenhum'); p.fim();
