// Teste do modo Portões Reais: um robô toca (de verdade, com o dedo) escolhendo o melhor lado de cada portão.   node portoes.mjs pasta nivel [celular] [semfoto]
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, n = '19', cel, semFoto] = process.argv.slice(2), movel = cel === 'celular';
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 760, movel, dpr: movel ? 2 : 1, url: '/jogos/ticos-crown/index.html#manifest' });
const av = p.av, F = x => `${d}/${movel ? 'c' : ''}p${n}-${x}.png`, foto = async x => { if (!semFoto) await p.foto(F(x)); };
// melhor lado para o próximo portão (lado bom = multiplicador ou reforço; se os dois são ruins, o que come menos)
const alvoX = `(()=>{const e=__tico.Portoes.estado(),zs=e.zs.slice().sort((a,b)=>a-b),zm=zs.length?zs[zs.length>>1]:1;const fz=zs.length?zs[0]:1;const bl=e.lam.filter(l=>l.z<fz+.5&&l.z>fz-8);if(bl.length){const b=bl.sort((x,y)=>y.z-x.z)[0];return b.x<0?2.6:-2.6}const g=e.portoes.filter(p=>!p.aberto&&!(p.tipo==='+'&&p.usado)&&p.z<zm-.5);if(!g.length)return 0;const z=g[0].z,par=g.filter(p=>p.z===z),val=p=>p.tipo==='x'?p.v*3:p.tipo==='+'?p.v:-p.hp*2;const lm=e.lam.filter(l=>Math.abs(l.z-z)<6);par.forEach(p=>{const cx=(p.x0+p.x1)/2;if(lm.some(l=>Math.abs(l.x-cx)<1.3))p.pen=1});par.sort((a,b)=>val(b)-(b.pen?4:0)-(val(a)-(a.pen?4:0)));const q=par[0];return (q.x0+q.x1)/2})()`;
await dorme(1500); await av(`localStorage.clear();__tico.S.nivel=99;${process.env.HP?`__tico.NIVEIS[${n}-1].chefe.hp=${process.env.HP};`:''}__tico.abrirNivel(${n})`); await dorme(700); await foto('1-objetivo');
await av('__tico.comecarNivel()'); await dorme(2600); await foto('2-inicio');
const [px, py] = await av(`(()=>{const t=__tico;return [innerWidth/2,innerHeight*.75]})()`);
let k = 0, ini = await av('__tico.T.jogadas');
const ponto = x => av(`(()=>{const t=__tico,e=t.Portoes,c=e.cam,v=new c.position.constructor(${x},0,e.estado().base-9).project(c);return [t.L.tab.x+(v.x+1)/2*t.L.tab.w,t.L.tab.y+(1-v.y)/2*t.L.tab.h]})()`);
const ev = (tipo, x, y) => movel ? p.cmd('Input.dispatchTouchEvent', { type: tipo === 'down' ? 'touchStart' : tipo === 'move' ? 'touchMove' : 'touchEnd', touchPoints: tipo === 'up' ? [] : [{ x, y }] })
  : p.cmd('Input.dispatchMouseEvent', { type: tipo === 'down' ? 'mousePressed' : tipo === 'move' ? 'mouseMoved' : 'mouseReleased', x, y, button: 'left', buttons: tipo === 'up' ? 0 : 1, clickCount: 1 });
let [tx, ty] = await ponto(await av(alvoX)); await ev('down', tx, ty);   // segura o dedo e vai guiando a tropa
while (await av('__tico.T.ativo') && k < 900) {
  [tx, ty] = await ponto(await av(alvoX)); await ev('move', tx, ty);
  if (process.env.TRACE && k % 3 === 0) { const e = await av('__tico.Portoes.estado()'); console.log(k, 'x', e.alvoX.toFixed(1), 'sold', e.sold, 'vivos', e.vivos, 'frente', Math.min(...e.zs, 9).toFixed(1), 'chefe', e.chefe.hp, 'portoes', e.portoes.map(p => p.tipo + p.v + (p.tipo === 'm' ? ':' + p.hp : '')).join(' ')); }
  if (k === 8) await foto('3-tropa'); if (k === 30) await foto('4-meio');
  k++; await dorme(100);
}
await ev('up', tx, ty);
await dorme(1200); await foto('5-fim');
if (process.env.HP) console.log('DANO NO CHEFE:', process.env.HP - (await av('__tico.T.metas[0].falta')), 'sobraram', await av('__tico.Portoes.estado().vivos'));
console.log('rodadas de toque:', k, 'reserva ini', ini, JSON.stringify(await av('({res:__tico.T.jogadas,chefe:__tico.T.metas[0].falta,ativo:__tico.T.ativo})')));
for (let q = 0; q < 40 && (await av('document.querySelector("#telaFim").hidden')); q++) await dorme(500); await foto('6-tela-fim'); console.log('VENCEU:', !!(await av(`__tico.S.estrelas[${n}]`)), 'estrelas', await av(`__tico.S.estrelas[${n}]||0`));
console.log(await av(`new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(++n<60)requestAnimationFrame(f);else r(Math.round(60000/(performance.now()-t))+' quadros/s')};f()})`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
