// Confere que o que foi apagado continua apagado entre lançamentos.   node persiste.mjs <pasta>
import { abrir, dorme } from '../nascente/nav.mjs';
const S = process.argv[2], p = await abrir({ w: 390, h: 844, movel: true, dpr: 2, url: '/ferramentas/zen/jogar-okay.html#manifest' });
setTimeout(() => { console.log('TEMPO ESGOTADO'); p.fim(); }, 120000).unref();
const toc = (type, pts) => p.cmd('Input.dispatchTouchEvent', { type, touchPoints: pts });
await p.av(`document.getElementById('dif').value='medio';document.getElementById('fase').value=30;abrir()`); await dorme(1900);
// acha uma direção que apaga alguns alvos, mas não todos
const dir = await p.av(`(()=>{const T=J.teste,F=T.F,K=Zen.jogos.okay;for(let a=0;a<360;a+=.5){const r=a*Math.PI/180,L=K.simular(F,Math.cos(r),Math.sin(r));if(L.restam>0&&L.restam<F.alvos)return [Math.cos(r),Math.sin(r)];}return null})()`);
console.log('direção', dir);
const v = await p.av(`(()=>{const T=J.teste,[a,b]=T.tela(0,0),[c,d]=T.tela(${dir[0]},${dir[1]});const m=Math.hypot(c-a,d-b);return [(c-a)/m,(d-b)/m]})()`), dx = -v[0], dy = -v[1], x0 = 195 - dx * 75, y0 = 422 - dy * 75;
const antes = await p.av('J.info');
await toc('touchStart', [{ x: x0, y: y0 }]); for (let i = 1; i <= 8; i++) { await toc('touchMove', [{ x: x0 + dx * 150 * i / 8, y: y0 + dy * 150 * i / 8 }]); await dorme(16); } await toc('touchEnd', []);
for (let t = 0; t < 12000; t += 100) { if ((await p.av('J.info.estado')) === 'mira' && t > 600) break; await dorme(100); }
const depois = await p.av('J.info');
console.log('antes', JSON.stringify(antes), 'depois', JSON.stringify(depois));
console.log(depois.restam < antes.restam && depois.restam > 0 ? 'ok    progresso continua entre lançamentos' : 'FALHA');
await p.foto(`${S}/persiste.png`); p.fim();
