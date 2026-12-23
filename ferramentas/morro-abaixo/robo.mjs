// Robô joga as batalhas acelerado: node robo.mjs [erro da pontaria] [de] [até]
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , erro = '.05', de = '0', ate = '11'] = process.argv, p = await abrir({ w: 390, h: 700, url: '/jogos/morro-abaixo/index.html?manifest' });
for (let i = 0; i < 60 && !(await p.av('!!window.__morro&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(200);
await p.av(`window.__joga=async f=>{const m=__morro,{J,W}=m;m.comecar(f);while(J.estado!=='abertura')await new Promise(r=>setTimeout(r,20));J.manual=true;J.veloz=100;let tiros=0,q=0,preso=0,pior=0,rt=0;
 for(;q<90000&&J.estado!=='fim';q++){if(J.estado==='mirar'){const v=W.armas(0);W.at[0]=v[Math.random()*v.length|0];const al=W.vivos(1),g=al[Math.random()*al.length|0];let o={d:1e9};for(let a=.5;a<1.45;a+=.06){const b=W.boca(W.arma(0),a);for(let k=.5;k<=1;k+=.015){const d=W.prever(b.x,b.y,Math.cos(a)*k*W.vm(),-Math.sin(a)*k*W.vm(),g);if(d<o.d)o={d,a,f:k};}}if(o.d>60)preso++;const e=()=>(Math.random()+Math.random()-1)*${erro};J.mira={a:o.a+e(),f:Math.min(1,o.f*(1+e()))};const ks=Object.keys(J.estoque).filter(k=>J.estoque[k]>0);J.muni=ks[Math.random()*ks.length|0];tiros++;m.disparar();}
 const t=performance.now();m.passo(1/60);pior=Math.max(pior,performance.now()-t);if(J.estado==='rival'){rt++;await new Promise(r=>setTimeout(r,15));}else if(q%300===0)await new Promise(r=>setTimeout(r,0));}
 J.manual=false;return {f:f+1,venceu:J.estado==='fim'?J.ganhou:'TRAVOU '+J.estado,tiros,semMira:preso,meus:W.vivos(0).map(g=>g.hp),dele:W.vivos(1).map(g=>g.hp),blocos:W.cas.map(k=>k.cel.filter(Boolean).length),piorMs:+pior.toFixed(1),seg:Math.round(q/60)};}`);
for (let f = +de; f <= +ate; f++) console.log(JSON.stringify(await p.av(`__joga(${f})`)));
console.log([...new Set(p.erros)].slice(0, 5).join('\n') || 'sem erros'); p.fim();
