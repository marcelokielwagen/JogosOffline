// Fotos rápidas de vários níveis (já em jogo) e do mapa.   node vitrine.mjs pasta celular|pc 0 5 7 (ou celular:320x568) ...   (0 = mapa; 0:120 = mapa rolado até o nível 120)
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, tipo, ...ns] = process.argv.slice(2), [tp, tam] = tipo.split(':'), movel = tp === 'celular', [LG, AT] = (tam || (movel ? '390x844' : '1280x760')).split('x').map(Number);
const p = await abrir({ w: LG, h: AT, movel, dpr: movel ? 1.5 : 1, url: '/jogos/ticos-crown/index.html#manifest' }), av = p.av; for (let k = 0; k < 400 && !await av('!!window.__pronto').catch(() => 0); k++) await dorme(150); await dorme(500);
for (const q of ns) {
  const [n, m] = q.split(':').map(Number);
  await av(`localStorage.clear();__tico.S.vidas=5;__tico.S.nivel=${m || 40};`);
  if (!n) { await av('__tico.irInicio()'); await dorme(1600); }
  else { await av(`__tico.abrirNivel(${n})`); await dorme(300); await av('__tico.comecarNivel()'); for (let k = 0; k < 60 && !await av('__tico.T.ativo'); k++) await dorme(150); await dorme(1200); }
  await p.foto(`${d}/${movel ? 'c' : 'p'}${tam ? tam + '_' : ''}-${n}${m ? '-' + m : ''}.png`);
  console.log(q, await av(`new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(++n<40)requestAnimationFrame(f);else r(Math.round(40000/(performance.now()-t))+' fps')};f()})`));
}
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
