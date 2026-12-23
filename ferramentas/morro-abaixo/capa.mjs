// Cenas candidatas para a capa (720x900), tiradas do próprio jogo: node capa.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const d = process.argv[2] || '.', p = await abrir({ w: 720, h: 900, dpr: 1.5, url: '/jogos/morro-abaixo/index.html?manifest' });
for (let i = 0; i < 60 && !(await p.av('!!window.__morro&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(200);
await p.av('(()=>{const s=document.createElement("style");s.textContent="body>*:not(#tela3d){display:none!important}";document.head.append(s)})()');
for (const [n, f, x, y, z] of [['b', 5, 1650, 505, 1.36]]) {
  await p.av(`(async()=>{const m=__morro,{J,W,cam}=m;J.manual=false;m.comecar(${f});while(J.estado!=='abertura')await new Promise(r=>setTimeout(r,20));J.manual=true;for(let i=0;i<30;i++)m.passo(1/60);
    const t=W.atirar(1450,330,330,60,'bomba',10);for(let i=0;i<15;i++)m.passo(1/60);W.tiros.forEach(q=>q.vx=q.vx);const k=W.cas[1];W.explodir(k.x+k.nc*20-45,k.y+70,{R:50,dano:60});for(let i=0;i<17;i++)m.passo(1/60);W.textos=[];W.tremor=0;cam.x=${x};cam.y=${y};cam.z=${z};m.desenhar();})()`);
  await dorme(150); await p.foto(`${d}/capa-${n}.png`);
}
console.log([...new Set(p.erros)].join('\n') || 'sem erros'); p.fim();
