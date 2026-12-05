// Teste do Buraco do Mago: o robô arrasta o portal (dedo de verdade) até o item que cabe e rende mais por distância.   node buraco.mjs pasta nivel [celular] [semfoto]
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, n = '23', cel, semFoto] = process.argv.slice(2), movel = cel === 'celular';
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 760, movel, dpr: movel ? 2 : 1, url: '/jogos/ticos-crown/index.html#manifest' });
const av = p.av, F = x => `${d}/${movel ? 'c' : ''}b${n}-${x}.png`, foto = async x => { if (!semFoto) await p.foto(F(x)); };
const escolhe = `(()=>{const e=__tico.Buraco.estado(),h=e.hole;let best=null,bs=-1;for(const i of e.itens){const v=i.t==='relogio'?3:i.val;if(i.r>h.r*.85)continue;const s=v/(Math.hypot(i.x-h.x,i.z-h.z)+1.5);if(s>bs){bs=s;best=[i.x,i.z]}}return best||[0,0]})()`;
const tela = (x, z) => av(`(()=>{const t=__tico,c=t.Buraco.cam,v=new c.position.constructor(${x},0,${z}).project(c);return [t.L.tab.x+(v.x+1)/2*t.L.tab.w,t.L.tab.y+(1-v.y)/2*t.L.tab.h]})()`);
const ev = (tipo, x, y) => movel ? p.cmd('Input.dispatchTouchEvent', { type: tipo === 'down' ? 'touchStart' : tipo === 'move' ? 'touchMove' : 'touchEnd', touchPoints: tipo === 'up' ? [] : [{ x, y }] })
  : p.cmd('Input.dispatchMouseEvent', { type: tipo === 'down' ? 'mousePressed' : tipo === 'move' ? 'mouseMoved' : 'mouseReleased', x, y, button: 'left', buttons: tipo === 'up' ? 0 : 1, clickCount: 1 });
await dorme(1500); await av(`localStorage.clear();__tico.S.nivel=26;__tico.VEL.v=${process.env.VEL || 1};__tico.abrirNivel(${n})`); await dorme(700); await foto('1-objetivo');
await av('__tico.comecarNivel()'); await dorme(2200); await foto('2-inicio');
let [a, b] = await av(escolhe), [x, y] = await tela(a, b); await ev('down', x, y); let k = 0;
while (await av('__tico.T.ativo && __tico.Buraco.estado().fase!=="bomba"') && k < 600) {
  [a, b] = await av(escolhe); [x, y] = await tela(a, b); await ev('move', x, y);
  if (process.env.TRACE && k % 4 === 0) { const q = await av('__tico.Buraco.estado()'); console.log(k, q.fase, 't', q.tleft.toFixed(1), 'poder', q.poder, 'r', q.hole.r.toFixed(2), 'itens', q.itens.length); }
  if (k === 40) await foto('3-engolindo'); k++; await dorme(80);
}
await ev('up', x, y); await dorme(1500); await foto('4-bombardeio'); await dorme(1800);
const e = await av('__tico.Buraco.estado()'); console.log('passos', k, 'sobrou', e.tleft.toFixed(1) + 's', 'poder', e.poder, 'raio', e.hole.r.toFixed(2), 'chefe', Math.ceil(e.boss.hp), '/', e.boss.hp0, 'itens que sobraram', e.itens.length);
await dorme(5500); await foto('5-fim'); console.log('VENCEU:', !!(await av(`__tico.S.estrelas[${n}]`)), 'estrelas', await av(`__tico.S.estrelas[${n}]||0`));
console.log(await av(`new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(++n<60)requestAnimationFrame(f);else r(Math.round(60000/(performance.now()-t))+' quadros/s')};f()})`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
