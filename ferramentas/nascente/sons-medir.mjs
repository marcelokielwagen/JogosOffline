// Volume dos sons em celular simulado: node sons-medir.mjs   (dB: total e só a faixa que o alto-falante pequeno toca, 500-8000 Hz; pico até ~0.9)
import { abrir, dorme } from './nav.mjs';
const q = process.argv[2] || '', p = await abrir({ w: 390, h: 844, movel: true, dpr: 1, url: '/jogos/nascente/index.html' + q + '#semescolha' });
await p.av('__nascente.salvo.volume=70'); for (let i = 0; i < 3; i++) { await p.toque(195, 800); await dorme(500); }
await p.av(`(()=>{const S=__nascente.Som,c=S.contexto,an=f=>{const a=c.createAnalyser();a.fftSize=32768;let n=S.final;for(const [t,q] of f){const b=c.createBiquadFilter();b.type=t;b.frequency.value=q;n.connect(b);n=b}n.connect(a);return a},A=an([]),B=an([['highpass',500],['highpass',500],['lowpass',8000]]),d=new Float32Array(32768);
 window.mede=async s=>{let a=0,b=0,k=0,m=0;const f=performance.now()+s*1000;while(performance.now()<f){await new Promise(r=>setTimeout(r,400));A.getFloatTimeDomainData(d);for(const x of d){a+=x*x;m=Math.max(m,Math.abs(x))}B.getFloatTimeDomainData(d);for(const x of d)b+=x*x;k+=d.length}const D=x=>(10*Math.log10(x/k+1e-12)).toFixed(1);return D(a)+' | '+D(b)+' | '+m.toFixed(2)}})()`);
await dorme(1500);
for (const [n, f] of [['oliveiras', 1], ['mar', 61], ['mata/cigarras', 71], ['bambu japones', 51], ['noite', 50]]) {
  await p.av(`(()=>{const N=__nascente;N.montar(${f - 1});N.J.estado='jogando'})()`); await dorme(3500); const seco = await p.av('mede(1.7)');
  await p.av('__nascente.resolver()'); await dorme(6000); console.log(n.padEnd(14), 'seco', seco, ' cheio', await p.av('mede(1.7)'));
}
await p.av('__nascente.montar(0)'); await dorme(3000);
for (const s of ['raspar', 'assentar', 'gota', 'chegou']) { console.log(s.padEnd(10), await p.av(`(__nascente.Som.${s}(1),mede(.7))`)); await dorme(1500); }
console.log('erros', [...new Set(p.erros)].slice(0, 3).join('\n') || 'nenhum'); p.fim();
