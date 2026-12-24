// Cenas candidatas para a capa (720x900), tiradas do próprio jogo: node capa.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const d = process.argv[2] || '.', p = await abrir({ w: 720, h: 900, dpr: 1.5, url: '/jogos/morro-abaixo/index.html?manifest' });
for (let i = 0; i < 60 && !(await p.av('!!window.__morro&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(200);
await p.av('(()=>{const s=document.createElement("style");s.textContent="body>*:not(#tela3d){display:none!important}";document.head.append(s)})()');
for (const [n, f, x, y, z] of [['a', 5, 2075, 590, 1.3], ['b', 9, 2075, 590, 1.3]]) {
  await p.av(`(async()=>{const m=__morro,{J,W,cam}=m;J.manual=false;m.comecar(${f});while(J.estado!=='abertura')await new Promise(r=>setTimeout(r,20));J.manual=true;for(let i=0;i<30;i++)m.passo(1/60);W.baloes=[];
    const v=W.armas(1),g=v[0];W.quem=0;for(const [dx,dy] of [[-190,-330],[-250,-190]]){W.atirar(g.x+dx,g.y+dy,330,150,'bomba',10)}for(let i=0;i<16;i++)W.passo(1/60);W.explodir(v[1].x-30,v[1].y+10,{R:50,dano:60});for(let i=0;i<13;i++)W.passo(1/60);W.textos=[];J.pontos=null;W.tremor=0;cam.x=${x};cam.y=${y};cam.z=${z};m.desenhar();})()`);
  await dorme(150); await p.foto(`${d}/capa-${n}.png`);
}
console.log([...new Set(p.erros)].join('\n') || 'sem erros'); p.fim();
