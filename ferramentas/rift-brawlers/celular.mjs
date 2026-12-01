// Celular deitado: menus por toque, botões de toque na briga e no carro.   node celular.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const [d] = process.argv.slice(2), p = await abrir({ w: 844, h: 390, movel: true, dpr: 2, url: '/jogos/rift-brawlers/index.html#manifest' });
await dorme(1200); await p.toque(420, 200); await dorme(400); await p.toque(330, 200); await dorme(300); await p.toque(330, 200); await dorme(2600);
console.log('cena', await p.av('RB.G.scene'), 'botões', await p.av(`[...document.querySelectorAll('.bt')].filter(b=>getComputedStyle(b).display!=='none').map(b=>b.textContent).join(' ')`), 'toque', await p.av(`getComputedStyle(document.getElementById('tc')).display`));
await p.foto(`${d}/celular-briga.png`);
const r = await p.av(`(()=>{const b=document.querySelector('.bt[data-k=a]').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`);
const st = await p.av(`(()=>{const b=document.getElementById('stick').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,b.width]})()`);
await p.cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: st[0], y: st[1], id: 1 }] });
await p.cmd('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: st[0] + st[2] * .4, y: st[1], id: 1 }] }); await dorme(600);
const x1 = await p.av('RB.hero.x|0');
await p.cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await p.toque(r[0], r[1]); await dorme(100); console.log('andou com o direcional:', x1 > 170, x1, '| soco:', await p.av('RB.hero.state'));
await p.av(`(RB.G.trans=null,RB.startFase(2),RB.G.trans=null,1)`); await dorme(1500);
console.log('carro botões', await p.av(`[...document.querySelectorAll('.bt')].filter(b=>getComputedStyle(b).display!=='none').map(b=>b.textContent).join(' ')`));
await p.foto(`${d}/celular-carro.png`);
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
