// Fotos do jogo: node fotos.mjs pasta [movel] [fases separadas por vírgula]
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , pasta = '.', modo = 'pc', fs = '0'] = process.argv, movel = modo === 'movel';
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 720, dpr: movel ? 2 : 1, movel, url: '/jogos/trabuco/index.html?manifest' });
for (let i = 0; i < 160 && !(await p.av('!!window.__trabuco&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(250);
await dorme(1500); await p.foto(`${pasta}/${modo}-menu.png`);
for (const f of fs.split(',').map(Number)) {
  await p.av(`__trabuco.comecar(${f})`); for (let i = 0; i < 60 && await p.av('__trabuco.J.estado') !== 'mirar'; i++) await dorme(200); await dorme(1600); await p.foto(`${pasta}/${modo}-${f}-mira.png`);
  const i0 = await p.av('[__trabuco.W.inteiro(0),__trabuco.W.inteiro(1),__trabuco.W.blocos.length,__trabuco.W.agitado(),__trabuco.V.nivel]');
  await p.av('__trabuco.J.mira={d:70,a:0};__trabuco.disparar()'); await dorme(2000); await p.foto(`${pasta}/${modo}-${f}-voo.png`);
  for (let i = 0; i < 40 && !(await p.av('!__trabuco.J.tiro||__trabuco.J.tiro.bateu')); i++) await dorme(60); await dorme(500); await p.foto(`${pasta}/${modo}-${f}-impacto.png`);
  for (let i = 0; i < 60 && !/rival|fim/.test(await p.av('__trabuco.J.estado')); i++) await dorme(200); await dorme(1100); await p.foto(`${pasta}/${modo}-${f}-rival.png`);
  for (let i = 0; i < 80 && !/mirar|fim/.test(await p.av('__trabuco.J.estado')); i++) await dorme(200);
  console.log(f, i0, '->', await p.av('[__trabuco.W.inteiro(0),__trabuco.W.inteiro(1),__trabuco.W.blocos.length,__trabuco.V.nivel,__trabuco.J.estado]'));
}
console.log([...new Set(p.erros)].slice(0, 6).join('\n')); p.fim();
