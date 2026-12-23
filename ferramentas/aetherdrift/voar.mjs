// AetherDrift: o voo guiado precisa completar os vales e passar por baixo dos aquedutos.   node voar.mjs [celular]
import { abrir, dorme } from './nav.mjs';
const cel = process.argv[2] === 'celular', p = await abrir({ w: cel ? 390 : 640, h: cel ? 800 : 360, movel: cel, url: `/jogos/aetherdrift/${process.argv[3] || 'index.html'}?teste#manifest` });
for (let i = 0; i < 100 && !(await p.av('!!window.__ad').catch(() => 0)); i++) await dorme(300);
for (const v of [0, 1, 2, 3]) {
  await p.av(`window.__ant=__ad.voo();__ad.estado.saltou=true;__ad.jogar(${v})`); for (let i = 0; i < 100 && (await p.av('__ad.voo()===window.__ant')); i++) await dorme(200);
  console.log(v, await p.av(`(()=>{const a=__ad,e=a.estado;a.alternarPiloto(true);let s=0,min=1e9;while(!e.concluido&&s<900){sim(1);s++;if(!e.piloto&&!e.concluido)a.alternarPiloto(true);min=Math.min(min,a.plan.pos.y-a.mundo.piso(a.plan.pos.x,a.plan.pos.z,a.plan.pos.y));if(!isFinite(a.plan.pos.y))return 'NaN';}
   const T=a.TER;return JSON.stringify({ok:e.concluido,seg:s,arcos:e.arcos+'/'+a.voo().arcos.length,lugares:e.lugares+'/'+a.voo().lugares.length,cortinas:a.voo().aquedutos.map(o=>o.atravessou),folgaMin:+min.toFixed(1),cascatas:T.cascatas.length,casas:T.chales.length,toque:matchMedia('(pointer: coarse)').matches,grade:T.n});})()`));
}
console.log('erros:', [...new Set(p.erros)].join('\n').slice(0, 1500) || 'nenhum'); p.fim();
