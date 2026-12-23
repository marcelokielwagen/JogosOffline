// AetherDrift: fluidez voando, com a qualidade automática livre.   node fps.mjs [celular|pc] [vales] [arquivo]   (rodar sozinho, sem outro teste junto)
import { abrir, dorme } from './nav.mjs';
const cel = process.argv[2] === 'celular', p = await abrir({ w: cel ? 390 : 1920, h: cel ? 800 : 1080, dpr: cel ? 2 : 1, movel: cel, url: '/jogos/aetherdrift/' + (process.argv[4] || 'index.html') + '#manifest' });
for (let i = 0; i < 160 && !(await p.av('!!window.__ad').catch(() => 0)); i++) await dorme(100);
for (const v of (process.argv[3] || '0,1,2,3').split(',').map(Number)) {
  const t0 = Date.now(); await p.av(`window.__ant=__ad.voo();__ad.estado.saltou=true;__ad.jogar(${v})`); while (await p.av('__ad.voo()===window.__ant')) await dorme(50); const carga = Date.now() - t0;
  await p.av(`__ad.alternarPiloto(true);sim(9);1`); await dorme(2500);
  console.log(v, 'carga', carga, 'ms', await p.av(`new Promise(ok=>{const d=[];let a=performance.now(),i=a;(function f(){requestAnimationFrame(()=>{const n=performance.now();d.push(n-a);a=n;if(n-i<6000)f();else{d.sort((x,y)=>x-y);ok('fps '+(d.length/6).toFixed(0)+' pior5% '+d[Math.floor(d.length*.95)].toFixed(0)+'ms nivel '+__ad.V.nivel+' chamadas '+__ad.V.renderer?.info?.render?.calls)}})})()})`));
}
console.log('erros:', [...new Set(p.erros)].join('\n').slice(0, 1500) || 'nenhum'); p.fim();
