// Quanto custa o jogo trocar de qualidade sozinho no meio da fuga.  node troca.mjs
import { abrir, dorme } from './nav.mjs'; const p = await abrir({ w: 390, h: 844, movel: true, dpr: 2 });
await p.av("jogo.pular();document.getElementById('bComecar').click();1"); await dorme(1200); await p.av("jogo.roteiro.vai(20);Object.assign(jogo.J,{quer:0,sentado:0,x:-100,z:60,yaw:0});1"); await dorme(2500);
console.log(await p.av(`(async()=>{const q=()=>new Promise(requestAnimationFrame),o=[];for(const n of [2,1,0,1,0,2,0]){jogo.V.fixar(n);let a=await q(),pior=0;for(let i=0;i<50;i++){const b=await q();pior=Math.max(pior,b-a);a=b}o.push('nivel '+n+': pior '+Math.round(pior)+' ms')}return o.join(' | ')})()`), p.erros); p.fim();
