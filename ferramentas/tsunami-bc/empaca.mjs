// Ninguém pode empacar na fuga: acompanha todos e lista quem ficou parado no mesmo lugar.  node empaca.mjs
import { abrir, dorme } from './nav.mjs'; const p = await abrir({ w: 640, h: 360 });
await p.av("jogo.pular();document.getElementById('bComecar').click();jogo.parado=true;jogo.V.fixar(0);jogo.roteiro.vai(9.9);Object.assign(jogo.J,{quer:0,sentado:0});1"); await dorme(500);
console.log(await p.av(`(()=>{const G=jogo.povo.G,tr=[],R={};for(let q=0;q<46/.04;q++){jogo.passo(.04);if(q%50==0){const t=jogo.povo.tia;if(t)tr.push([+t.x.toFixed(1),+t.z.toFixed(1),t.est,t.porta&&t.porta.x]);for(const g of G){const k=g.i;R[k]||=[];R[k].push([g.x,g.z,g.est,g.some])}}}
const preso=[];for(const k in R){const L=R[k];let m=0,c=0,on;for(let i=1;i<L.length;i++){const a=L[i],b=L[i-1];if(!a[3]&&a[2]==='foge'&&b[2]==='foge'&&Math.hypot(a[0]-b[0],a[1]-b[1])<.5){c++;if(c>m){m=c;on=a}}else c=0}if(m>=3)preso.push([+on[0].toFixed(1),+on[1].toFixed(1),m*2+'s'])}
return JSON.stringify({tia:tr,total:G.length,salvos:G.filter(g=>g.some).length,preso})})()`), p.erros.slice(0, 3)); p.fim();
