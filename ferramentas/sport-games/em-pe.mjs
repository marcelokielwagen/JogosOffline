// Celular aberto em pé, esporte começado em pé e só depois virado: confere se algo ficou inválido. node em-pe.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
for (const [e, i, b] of [['surf', 0, '#jogar'], ['volei', 1, '#vjogar'], ['halfpipe', 2, '#hjogar']]) {
  let p; for (let k = 0; k < 4 && !p; k++) try { p = await abrir({ w: 390, h: 844, dpr: 2, movel: true, url: '/jogos/sport-games/index.html?q=1&movel#manifest' }); } catch { await dorme(4000); }
  for (let k = 0; k < 100 && !(await p.av('!!window.__surf').catch(() => 0)); k++) await dorme(300); await dorme(800); await p.av(`document.querySelectorAll('.esp')[${i}].click()`); await dorme(400); await p.av(`document.querySelector('${b}').click()`); await dorme(2500); await p.vp(844, 390, true, 2); await dorme(4500);
  console.log(e, await p.av(`(()=>{let ruim=0,n=0;__surf.cena.M.palco.cena.traverse(o=>{n++;for(const v of [...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()])if(!Number.isFinite(v))ruim++});const c=__surf.cena.M.camera.cam;return n+' objetos, inválidos '+ruim+', câmera '+c.position.toArray().map(v=>v.toFixed(1))})()`), p.erros.filter(q => !/X4000/.test(q)).slice(0, 2).join('|') || 'sem erros'); await p.foto(`${process.argv[2]}/empe-${e}.png`);
  const w = p.fim; await new Promise(r => { const ex = process.exit; process.exit = () => { process.exit = ex; r(); }; w(); }); await dorme(500);
} process.exit(0);
