// Gera imagens provisórias do "rato" (a partir do desenho por código), testa o carregamento no jogo e apaga tudo.
// node teste-sprites.mjs pasta-das-fotos
import { abrir, dorme } from '../nascente/nav.mjs';
import { writeFileSync, mkdirSync, rmSync, readFileSync } from 'node:fs';
const [d] = process.argv.slice(2), dir = 'C:/Users/Minhoca/Projetos/JogosOffline/jogos/rift-brawlers/sprites', man = dir + '/manifest.js', orig = readFileSync(man, 'utf8');
const A = { parado: ['idle', 2], andar: ['walk', 4], golpe1: ['jab', 2], apanhar: ['hurt', 1], cair: ['fall', 1], levantar: ['getup', 1] };
let p = await abrir({ w: 960, h: 540, url: '/jogos/rift-brawlers/index.html#manifest' }); await dorme(800);
await p.av('(window.requestAnimationFrame=()=>0,1)'); await dorme(150);
const imgs = await p.av(`(()=>{const out={},A=${JSON.stringify(A)},{drawFig,mkEnemy,POSES,BASEP,ctx}=RB,cv=document.getElementById('cv'),k=cv.width/960,o=document.createElement('canvas');o.width=o.height=200;
 for(const n in A){const [ps,q]=A[n];for(let i=1;i<=q;i++){ctx.setTransform(k,0,0,k,0,0);ctx.clearRect(0,0,960,540);
  const e=mkEnemy('rato',0,0);e.face=1;e.sc=1.3;e.t=i*8;e.pose=Object.assign({...BASEP},POSES[ps](i/q,i*8));drawFig(e,100,195,1);
  const x=o.getContext('2d');x.clearRect(0,0,200,200);x.drawImage(cv,0,0,200*k,200*k,0,0,200,200);out[n+'_'+i]=o.toDataURL('image/png').split(',')[1]}}return out})()`);
mkdirSync(dir + '/rato', { recursive: true });
for (const f in imgs) writeFileSync(`${dir}/rato/${f}.png`, Buffer.from(imgs[f], 'base64'));
writeFileSync(man, `window.RB_SPRITES={rato:{escala:1,anims:${JSON.stringify(Object.fromEntries(Object.entries(A).map(([n, v]) => [n, v[1]])))}}};`);
try {
  await p.recarregar(); await dorme(1500);
  console.log('carregou:', await p.av(`JSON.stringify(Object.fromEntries(Object.entries(RB.SPR).map(([k,v])=>[k,{ok:v.ok,anims:Object.keys(v.anims)}])))`));
  await p.av(`(()=>{const {G,prs}=RB;window.S=n=>{for(let i=0;i<n;i++){RB.step();for(const k in prs)delete prs[k]}};G.scene='select';G.sel=0;prs.ok=1;S(100);G.banner=null;RB.hero.x=500;S(1);RB.inp.r=1;S(60);RB.inp.r=0;S(120);return 1})()`);
  await dorme(300); await p.foto(`${d}/sprite-teste.png`);
  console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum');
} finally { writeFileSync(man, orig); rmSync(dir + '/rato', { recursive: true, force: true }); console.log('limpo'); p.fim(); }
