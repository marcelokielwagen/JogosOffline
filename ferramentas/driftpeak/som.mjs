// Mede o volume de cada situação (pico abaixo de 1 = não estoura).   node som.mjs
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ url: '/manifest.webmanifest' }); await p.cmd('Page.navigate', { url: p.base + '/jogos/driftpeak/index.html' }); for (let i = 0; i < 250 && !(await p.av('!!window.__driftpeak').catch(() => 0)); i++) await dorme(100); await dorme(900);
const [x, y] = await p.av(`(()=>{const r=document.querySelector('#bJogar').getBoundingClientRect();return [r.x+50,r.y+20]})()`); await p.clique(x, y); await dorme(800);
console.log('contexto', await p.av('__driftpeak.Som.X.state')); await p.av(`(()=>{const S=__driftpeak.Som,a=window.AN=S.X.createAnalyser();a.fftSize=8192;S.no.connect(a);0})();0`);
const mede = async (n, prep) => { await p.av(prep + ';0'); await dorme(500); console.log(n.padEnd(22), await p.av(`new Promise(r=>{const b=new Float32Array(8192);let s=0,k=0,m=0,n=0;const i=setInterval(()=>{AN.getFloatTimeDomainData(b);for(const v of b){s+=v*v;k++;m=Math.max(m,Math.abs(v))}if(++n>14){clearInterval(i);r('rms '+Math.sqrt(s/k).toFixed(3)+'  pico '+m.toFixed(2))}},100)})`)); };
await mede('descendo', `__driftpeak.irPara(300);__driftpeak.robo(true)`); await mede('rápido, no gelo', `__driftpeak.irPara(2500)`); await mede('embalo', `__driftpeak.J.embalo=1;__driftpeak.embalar()`); await mede('avalanche perto', `__driftpeak.irPara(400);__driftpeak.J.av=5`); await mede('tombo', `__driftpeak.robo(false);__driftpeak.fim('pedra')`);
console.log('erros', p.erros.filter(e => !/X4000/.test(e)).length); p.fim();
