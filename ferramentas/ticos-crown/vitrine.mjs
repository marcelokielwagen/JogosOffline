// Fotos rápidas de vários níveis (já em jogo) e do mapa.   node vitrine.mjs pasta celular|pc 0 5 7 ...   (0 = mapa; 0:120 = mapa rolado até o nível 120)
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, tipo, ...ns] = process.argv.slice(2), movel = tipo === 'celular';
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 760, movel, dpr: movel ? 1.5 : 1, url: '/jogos/ticos-crown/index.html#manifest' }), av = p.av; for (let k = 0; k < 60 && !await av('!!window.__tico'); k++) await dorme(150); await dorme(500);
for (const q of ns) {
  const [n, m] = q.split(':').map(Number);
  await av(`localStorage.clear();__tico.S.vidas=5;__tico.S.nivel=${m || 40};`);
  if (!n) { await av('__tico.irInicio()'); await dorme(1600); }
  else { await av(`__tico.abrirNivel(${n})`); await dorme(300); await av('__tico.comecarNivel()'); for (let k = 0; k < 60 && !await av('__tico.T.ativo'); k++) await dorme(150); await dorme(1200); }
  await p.foto(`${d}/${movel ? 'c' : 'p'}-${n}${m ? '-' + m : ''}.png`);
  console.log(q, await av(`new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(++n<40)requestAnimationFrame(f);else r(Math.round(40000/(performance.now()-t))+' fps')};f()})`));
}
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
