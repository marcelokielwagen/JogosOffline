// Teste da Saída Real: o robô pergunta ao motor qual veículo liberar e toca nele (dedo de verdade). ALEATORIO=1 toca em veículos ao acaso.   node saida.mjs pasta nivel [celular] [semfoto]
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, n = '35', cel, semFoto] = process.argv.slice(2), movel = cel === 'celular';
const p = await abrir({ w: movel ? (process.env.DEITADO ? 667 : 390) : 1280, h: movel ? (process.env.DEITADO ? 375 : 844) : 760, movel, dpr: movel ? 2 : 1, url: '/jogos/ticos-crown/index.html#manifest' });
const av = p.av, F = x => `${d}/${movel ? 'c' : ''}s${n}-${x}.png`, foto = async x => { if (!semFoto) await p.foto(F(x)); };
const toca = async (x, y) => { if (movel) { await p.cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await dorme(60); await p.cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else { await p.cmd('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); for (const t of ['mousePressed', 'mouseReleased']) await p.cmd('Input.dispatchMouseEvent', { type: t, x, y, button: 'left', clickCount: 1 }); } };
for (let k = 0; k < 400 && !await av('!!window.__pronto').catch(() => 0); k++) await dorme(150); await av(`localStorage.clear();__tico.S.nivel=38;__tico.VEL.v=${process.env.VEL || 1};__tico.abrirNivel(${n})`); await dorme(700); await foto('1-objetivo');
await av('__tico.comecarNivel()'); for (let k = 0; k < 100 && !await av('__tico.T.ativo'); k++) await dorme(100); await dorme(300); await foto('2-inicio');
let k = 0;
while (await av('__tico.T.ativo && !__tico.Saida.estado().fim') && k < 60) {
  const est = await av('__tico.Saida.estado()'); const id = process.env.ALEATORIO ? est.vivos[Math.floor(Math.random() * est.vivos.length)] : await av('__tico.Saida.melhor()'); if (id === null || id === undefined) break;
  const [x, y] = await av(`__tico.Saida.tela(${id})`); await toca(x, y); k++; if (k === 2) await foto('3-saindo'); await dorme(1100); if (k === 4) await foto('4-meio');
}
await dorme(1500); await foto('5-fim'); console.log('toques do robô', k, JSON.stringify(await av('__tico.Saida.estado()')));
await dorme(5500); await foto('6-tela-fim'); console.log('VENCEU:', !!(await av(`__tico.S.estrelas[${n}]`)), 'estrelas', await av(`__tico.S.estrelas[${n}]||0`));
console.log(await av(`new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(++n<60)requestAnimationFrame(f);else r(Math.round(60000/(performance.now()-t))+' quadros/s')};f()})`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
