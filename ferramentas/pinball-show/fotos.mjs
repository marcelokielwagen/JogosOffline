// Fotos do Galatic Pinball: node fotos.mjs pasta [pc|movel] [qualidade 0-7] [quais: menu,mesa,palhetas,batida,explosao]
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , pasta = '.', modo = 'pc', q = '0', quais = 'menu,mesa,palhetas,batida,explosao'] = process.argv, quer = n => quais.includes(n), movel = modo === 'movel', t0 = Date.now();
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 900, dpr: movel ? 2 : 1, movel, url: `/jogos/pinball-show/index.html?manifest&qualidade=${q}` });
for (let i = 0; i < 80 && !(await p.av('!!window.__pinball').catch(() => 0)); i++) await dorme(200);
if (!(await p.av('!!window.__pinball').catch(() => 0))) { console.log('NAO ABRIU', [...new Set(p.erros)].slice(0, 6).join('\n')); p.fim(); }
else {
  const foto = n => p.foto(`${pasta}/${modo}-${n}.png`);
  if (quer('menu')) { await dorme(1200); await foto('menu'); }
  await p.av('document.getElementById("jogar").click()'); await dorme(2200);
  // bola solta em pontos escolhidos da mesa
  const solta = (x, y, vx = 0, vy = 0) => p.av(`(()=>{const F=__pinball.F;F.bolas.length=1;Object.assign(F.bolas[0],{trilha:null,naMola:false,sozinha:0,presa:0,andar:0,x:${x},y:${y},z:0,dx:0,dy:0,vx:${vx},vy:${vy}})})()`);
  if (quer('mesa')) { await solta(185, 700, 40, -700); await dorme(120); await foto('mesa'); }
  if (quer('palhetas')) { await solta(185, 800, 0, -500); await dorme(200); await foto('palhetas'); }
  if (quer('batida')) { await solta(170, 262, 100, -900); await dorme(130); await foto('batida'); }
  if (quer('explosao')) { await p.av('__pinball.COMETA.batidas=9;__pinball.X.fase=2;for(let i=0;i<10&&__pinball.COMETA.vivo;i++)__pinball.X.cometa()'); await dorme(260); await foto('explosao'); await dorme(500); await foto('explosao2'); }
  console.log(modo, JSON.stringify(await p.av('__pinball.cena.medir()')), 'pontos', await p.av('document.getElementById("pontos").textContent'), (Date.now() - t0) / 1000 + 's');
  console.log([...new Set(p.erros)].slice(0, 6).join('\n')); p.fim();
}
