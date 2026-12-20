// Joga com toques de verdade em tela de celular: node toque.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const pasta = process.argv[2] || '.', p = await abrir({ w: 390, h: 844, dpr: 2, movel: true, url: '/jogos/trabuco/index.html?manifest' });
const est = () => p.av('__trabuco.J.estado'), ate = async (re, n = 120) => { for (let i = 0; i < n && !re.test(await est()); i++) await dorme(150); return est(); };
const T = (type, pts) => p.cmd('Input.dispatchTouchEvent', { type, touchPoints: pts });
for (let i = 0; i < 160 && !(await p.av('!!window.__trabuco&&document.querySelector("#carga").classList.contains("some")').catch(() => 0)); i++) await dorme(250);
await dorme(900); await p.foto(`${pasta}/t-menu.png`);
const c = await p.av('(()=>{const r=document.querySelector("#bJogar").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()'); await p.toque(...c); console.log('abriu:', await ate(/mirar/));
await T('touchStart', [{ x: 195, y: 450 }]); for (let i = 1; i <= 10; i++) { await T('touchMove', [{ x: 195, y: 450 + i * 6 }]); await dorme(25); } console.log('mira', JSON.stringify(await p.av('__trabuco.J.mira'))); await p.foto(`${pasta}/t-puxa.png`); await T('touchEnd', []);
console.log('soltou:', await ate(/voo/)); await dorme(1500); console.log('fps', await p.av('new Promise(f=>{let n=0,t=performance.now();const k=()=>{n++;performance.now()-t>3000?f(Math.round(n/3)):requestAnimationFrame(k)};k()})'), 'qualidade', await p.av('__trabuco.V.nivel'));
console.log('volta:', await ate(/mirar|fim/, 250));
// barril no ar + fim da batalha
await p.av('__trabuco.comecar(11)'); await ate(/mirar/); await dorme(900); await p.foto(`${pasta}/t-chuva.png`);
await p.av('__trabuco.J.muni="barril";__trabuco.J.mira={d:72,a:0};__trabuco.disparar()'); await ate(/voo/); for (let i = 0; i < 60 && (await p.av('__trabuco.J.tiro?__trabuco.J.tiro.p.x:99')) < 34; i++) await dorme(40); await p.toque(195, 400); await dorme(230); await p.foto(`${pasta}/t-explode.png`);
await p.av('(()=>{const b=__trabuco.W.sinos[1];b.c.setTranslation({x:b.p.x-5,y:b.p.y+1,z:b.p.z},true)})()'); console.log('sino:', await ate(/fim/)); await dorme(1300); await p.foto(`${pasta}/t-sino.png`); await dorme(3600); await p.foto(`${pasta}/t-fim.png`);
await p.av('document.querySelector("#bOficina2").click()'); await dorme(500); await p.foto(`${pasta}/t-oficina.png`); await p.av('document.querySelector("#bVoltaOf").click()');
await p.vp(844, 390, true, 2); await p.av('__trabuco.comecar(6)'); await ate(/mirar/); await dorme(1200); await p.foto(`${pasta}/t-deitado.png`);
console.log('erros:', [...new Set(p.erros)].slice(0, 6).join('\n') || 'nenhum'); p.fim();
