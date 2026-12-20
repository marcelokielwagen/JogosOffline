// Cenas candidatas para a capa (720x900), tiradas do próprio jogo: node capa.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const pasta = process.argv[2] || '.', p = await abrir({ w: 720, h: 900, dpr: 1.5, url: '/jogos/trabuco/index.html?manifest' });
for (let i = 0; i < 160 && !(await p.av('!!window.__trabuco&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(250);
await p.av('(()=>{const s=document.createElement("style");s.textContent="body>*:not(#tela3d){display:none!important}";document.head.append(s)})()');
for (const [n, f, x, y, z, h] of [['a', 5, 20, 7, 22, 8], ['b', 2, 18, 6, 20, 7.5]]) {
  await p.av(`__trabuco.comecar(${f})`); for (let i = 0; i < 60 && await p.av('__trabuco.J.estado') !== 'mirar'; i++) await dorme(150); await dorme(800);
  await p.av(`(()=>{const g=__trabuco,W=g.W;W.explodir({x:39.5,y:6,z:6.5},5.5,15,13);for(let i=0;i<19;i++)g.passo(1/60);g.pausar(true);const c=g.cam;c.position.set(${x},${y},${z});c.fov=48;c.updateProjectionMatrix();c.lookAt(43,${h},0);g.V.render();})()`);
  await dorme(200); await p.foto(`${pasta}/capa-${n}.png`); await p.av('__trabuco.pausar(false)');
}
console.log([...new Set(p.erros)].join('\n')); p.fim();
