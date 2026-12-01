// Teste do arremesso contra a tela e do pilão.   node tela.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const [d] = process.argv.slice(2), p = await abrir({ w: 1280, h: 720, url: '/jogos/rift-brawlers/index.html#manifest' });
const av = p.av; await dorme(1200);
await av(`(()=>{const {G,prs,inp}=RB;window.S=n=>{for(let i=0;i<n;i++){RB.step();for(const k in prs)delete prs[k]}};G.scene='select';G.sel=0;prs.ok=1;S(100);G.banner=null;
 window.prep=()=>{const h=RB.hero;RB.EN.length=0;const e=RB.mkEnemy('rato',h.x+40,h.z);e.onscreen=1;RB.EN.push(e);h.face=1;inp.r=1;S(2);inp.r=0;return h.state}; return prep()})()`).then(console.log);
await av(`(RB.prs.j=1,RB.S?0:0,S(30),RB.render(),1)`); await dorme(50); await p.foto(`${d}/tela-voo.png`);
await av(`(S(20),RB.render(),1)`); await dorme(50); await p.foto(`${d}/tela-splat.png`);
await av(`(S(80),prep())`).then(console.log);
await av(`(RB.prs.a=1,S(16),RB.prs.a=1,S(16),RB.prs.a=1,S(18),RB.render(),RB.hero.state)`).then(console.log); await p.foto(`${d}/pilao.png`);
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
