// Fotos em vários cenários + modo mover + cada arma nova: node telas.mjs pasta movel|deitado fases(,)
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , d, modo, fs] = process.argv, p = await abrir({ w: modo === 'movel' ? 390 : 844, h: modo === 'movel' ? 844 : 390, dpr: 1.5, movel: true, url: '/jogos/morro-abaixo/index.html?manifest' });
for (let i = 0; i < 100 && !(await p.av('!!window.__morro&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(200);
await p.av('__morro.SAL.viu=true');
for (const f of fs.split(',').map(Number)) {
  await p.av(`(async()=>{const m=__morro,{J,W}=m;J.manual=false;m.comecar(${f});while(J.estado!=='abertura')await new Promise(r=>setTimeout(r,20));J.manual=true;for(let i=0;i<400&&J.estado!=='mirar';i++)m.passo(1/60);J.longe=true;for(let i=0;i<150;i++)m.passo(1/60);m.desenhar();})()`); await dorme(120); await p.foto(`${d}/${modo}-f${f + 1}.png`);
  await p.av(`(()=>{const m=__morro;m.J.longe=false;document.querySelector('#bMover').click();for(let i=0;i<120;i++)m.passo(1/60);m.desenhar();})()`); await dorme(120); await p.foto(`${d}/${modo}-f${f + 1}-mover.png`);
  console.log(f + 1, JSON.stringify(await p.av('({casas:__morro.J.mover?.casas.length,melhor:Math.max(...(__morro.J.mover?.casas||[]).map(e=>+__morro.W.cobertura(e.x,e.y).toFixed(2))),baloes:__morro.W.baloes.map(b=>[b.tipo,Math.round(b.x),Math.round(b.y)]),caixas:__morro.W.caixas.length,vento:__morro.W.vento})')));
}
console.log([...new Set(p.erros)].slice(0, 5).join('\n') || 'sem erros'); p.fim();
