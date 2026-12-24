// Joga com toques de verdade em tela de celular: node toque.mjs pasta [1 a 5]
import { abrir, dorme } from '../nascente/nav.mjs';
const d = process.argv[2] || '.', parte = process.argv[3] || '1', p = await abrir({ w: 390, h: 844, dpr: 2, movel: true, url: '/jogos/morro-abaixo/index.html?manifest' });
const est = () => p.av('__morro.J.estado'), ate = async (re, n = 130) => { for (let i = 0; i < n && !re.test(await est()); i++) await dorme(100); return est(); }, T = (type, pts) => p.cmd('Input.dispatchTouchEvent', { type, touchPoints: pts });
const meio = s => p.av(`(()=>{const r=document.querySelector('${s}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
const puxa = async (x, y, dx, dy, f) => { await T('touchStart', [{ x, y }]); for (let i = 1; i <= 8; i++) { await T('touchMove', [{ x: x + dx * i / 8, y: y + dy * i / 8 }]); await dorme(25); } if (f) await p.foto(f); await T('touchEnd', []); };
for (let i = 0; i < 60 && !(await p.av('!!window.__morro&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(200);
await dorme(500);
if (parte === '1') {
  await p.toque(...await meio('#bJogar')); console.log('abriu', await ate(/mirar/)); await dorme(600);
const tor = () => p.av('__morro.W.arma(0).x'), x0 = await tor(); await p.toque(...await meio('#bEsq')); await dorme(300); const x1 = await tor(); await p.toque(...await meio('#bDir')); await dorme(300); console.log('torres', x0, '->', x1, '->', await tor());
const [mx, my] = await meio('#mapa'); await p.toque(mx + 120, my); await dorme(900); console.log('mapa olha', await p.av('Math.round(__morro.cam.x)'));
await puxa(250, 420, -100, 110, `${d}/t-puxa.png`); console.log('soltou', JSON.stringify(await p.av('__morro.J.mira')), await ate(/voo/)); console.log('rival', await ate(/rival|fim/), 'volta', await ate(/mirar|fim/, 200)); await dorme(500); await p.foto(`${d}/t-volta.png`);
}
if (parte === '2') {
  await p.av('__morro.comecar(5)'); await ate(/abertura/); await ate(/mirar/); await dorme(400); await p.toque(...await meio('.carta:nth-child(4)')); console.log('munição', await p.av('__morro.J.muni')); await puxa(250, 420, -90, 120); await ate(/voo/); await dorme(1100); await p.toque(200, 400); console.log('pedaços da trinca', await p.av('__morro.W.tiros.length')); await dorme(120); await p.foto(`${d}/t-trinca.png`); await ate(/rival|fim/);
}
if (parte === '3') {
  await p.av('__morro.comecar(2)'); await ate(/abertura/); await ate(/mirar/); await p.av('__morro.J.muni="broca";__morro.J.mira={a:.25,f:.9};__morro.disparar()'); await ate(/voo/); await dorme(900); await p.foto(`${d}/t-furando.png`); for (let i = 0; i < 90 && await p.av("!!__morro.J.tiro"); i++) await dorme(50); await dorme(500); await p.foto(`${d}/t-broca.png`); await ate(/rival/);
await p.av('{const W=__morro.W;W.quem=0;for(const m of W.vivos(1))W.explodir(m.x,m.y-18,{R:40,dano:400})}'); console.log('fim', await ate(/fim/, 160)); await dorme(3000); await p.foto(`${d}/t-fim.png`);
}
if (parte === '4') {
  await p.vp(844, 390, true, 2); await p.av('__morro.comecar(10)'); await ate(/abertura/); await ate(/mirar/); await dorme(1200); await p.foto(`${d}/t-deitado.png`);
}
if (parte === '5') {   // toque numa torre troca para ela; toque duplo não amplia a tela; botão responde a toque rápido
  await p.av('__morro.comecar(0)'); await ate(/abertura/); await ate(/mirar/); await dorme(1500);
  const onde = k => p.av(`(()=>{const {W,cam}=__morro,m=W.armas(0)[${k}];return [(m.x-cam.x)*cam.z+innerWidth/2,(m.y-18-cam.y)*cam.z+innerHeight/2]})()`), qual = () => p.av('__morro.W.armas(0).indexOf(__morro.W.arma(0))');
  console.log('torre antes', await qual()); await p.toque(...await onde(1)); await dorme(1200); console.log('toquei na do meio ->', await qual()); await p.foto(`${d}/t-meio.png`);
  for (let i = 0; i < 6; i++) { await p.toque(200, 300); await dorme(60); } await dorme(500); console.log('escala da tela após toques rápidos', await p.av('visualViewport.scale'), await est());
  for (let i = 0; i < 4; i++) { await p.toque(...await meio('#bDir')); await dorme(90); } await dorme(300); console.log('4 toques rápidos em ▶: torre', await qual(), '(esperado 2)'); await p.toque(...await meio('#bPausa')); await dorme(300); console.log('pausa aberta', await p.av("!document.querySelector('#pausa').hidden"));
}
console.log('parte', parte, [...new Set(p.erros)].slice(0, 5).join('\n') || 'sem erros'); p.fim();
