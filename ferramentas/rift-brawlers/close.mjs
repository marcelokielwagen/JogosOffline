// Close dos personagens em várias poses.   node close.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const [d] = process.argv.slice(2), p = await abrir({ w: 1280, h: 720, url: '/jogos/rift-brawlers/index.html#manifest' });
await dorme(1000); await p.av('(window.requestAnimationFrame=()=>0,1)'); await dorme(200);
for (const [nome, pose, est] of [['parado', 'idle', 'idle'], ['golpe', 'cross', 'attack'], ['apanha', 'hurt', 'hurt']]) {
  await p.av(`(()=>{const {ctx,drawFig,mkHero,mkEnemy,POSES,BASEP}=RB;
  ctx.setTransform(${'devicePixelRatio'}>1?2:1,0,0,devicePixelRatio>1?2:1,0,0);ctx.fillStyle='#3a2a48';ctx.fillRect(0,0,960,540);
  const L=[0,1,2,3].map(i=>{const h=mkHero(i);if(i===2)h.lv=2;return h}).concat(['rato','lamina','tanque'].map(t=>mkEnemy(t,0,0)));
  L.forEach((e,i)=>{e.face=1;e.state='${est}';e.atk={p:'${pose}'};e.pose=Object.assign({...BASEP},POSES['${pose}'](1,10));drawFig(e,70+i*135,i<4?250:500,1.25)});return 1})()`);
  await p.foto(`${d}/close-${nome}.png`);
}
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
