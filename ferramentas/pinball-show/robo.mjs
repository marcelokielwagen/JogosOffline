// Robô: joga alguns segundos com som ligado e confere erros, câmera lenta e bola. node robo.mjs [qualidade] [segundos]
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , q = '0', seg = '14'] = process.argv;
const p = await abrir({ w: 390, h: 844, movel: false, url: `/jogos/pinball-show/index.html?manifest&qualidade=${q}` });
for (let i = 0; i < 250 && !(await p.av('window.__pinball?1:0').catch(() => 0)); i++) await dorme(150);
const b = await p.av('(()=>{const r=document.getElementById("jogar").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()'); await p.clique(...b);
await p.av(`(()=>{const F=__pinball.F,R={maxV:0,ruim:0,eventos:0,quadros:0};window.__r=R;F.comecarPuxar();setTimeout(()=>F.soltar(),900);
 const t=(k,c)=>dispatchEvent(new KeyboardEvent(k,{code:c}));let l=0;
 setInterval(()=>{const pt=F.bolas.some(b=>b.andar?b.y>335:b.y>790);if(pt&&!l){l=1;t('keydown','KeyZ');t('keydown','Slash');setTimeout(()=>{t('keyup','KeyZ');t('keyup','Slash');l=0},130)}
  if(F.naMola()&&!F.puxando){F.comecarPuxar();setTimeout(()=>F.soltar(),700)}},25);
 const f=()=>{R.quadros++;for(const b of F.bolas){if(!Number.isFinite(b.x+b.y+b.z))R.ruim++;R.maxV=Math.max(R.maxV,Math.hypot(b.vx,b.vy)|0)}requestAnimationFrame(f)};f()})()`);
await dorme(seg * 500);
await p.av('__pinball.COMETA.batidas=9;__pinball.X.fase=2;for(let i=0;i<10&&__pinball.COMETA.vivo;i++)__pinball.X.cometa()');
const t = () => p.av('[performance.now(),__pinball.F.relogio]'), a = await t(); await dorme(500); const c = await t(); await dorme(seg * 500); const d = await t(); await dorme(700); const e = await t();
console.log('q' + q, JSON.stringify(await p.av('__r')), 'pontos', await p.av('document.getElementById("pontos").textContent'), 'bolas', await p.av('__pinball.F.bolas.length'),
  'ritmo na explosao', ((c[1] - a[1]) / (c[0] - a[0]) * 1000).toFixed(2), 'depois', ((e[1] - d[1]) / (e[0] - d[0]) * 1000).toFixed(2), 'erros:', [...new Set(p.erros)].slice(0, 4).join(' | ') || 'nenhum'); p.fim();
