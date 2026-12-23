// Fotos das manobras aéreas do surf: node surf-manobras.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const d = process.argv[2], p = await abrir({ w: 1280, h: 720, url: '/jogos/sport-games/index.html?q=2#manifest' });
for (let k = 0; k < 100 && !(await p.av('!!window.__surf').catch(() => 0)); k++) await dorme(250);
await p.av(`document.querySelectorAll('.esp')[0].click();document.querySelector('#jogar').click()`);
for (let k = 0; k < 150 && !(await p.av(`!!window.__jogo&&__jogo.J.mode==='ride'`).catch(() => 0)); k++) await dorme(100);
console.log(await p.av(`(async()=>{const J=__jogo.J,M=__surf.cena.M,{robo}=await import('./js/surf.js'),rp=M.passo.bind(M),V=M.V,rr=V.render.bind(V);M.passo=()=>{};J.on.fim=()=>{};
window.vai=(tipo,y)=>{V.render=()=>{};let n=0,ok=0;while(J.air&&n++<300)rp(1/60);n=0;while(n++<60*60){if(J.mode==='pronto')J.soltar&&J.soltar();else if(J.mode!=='air'&&J.mode!=='ride')J.comecar(J.dif,0);const A=J.air;if(!A){robo(J,1/60,1);if(tipo==='lay'&&(J.lay||(J.frac>.6&&J.dir>.25&&!J.emTubo))){J.inp.hold=true}}else{J.inp.x=0;J.inp.y=y;J.inp.hold=tipo==='pega';if(tipo==='truque'&&A.t>.12&&!A.tr)J.aperta('jump')}rp(1/60);const B=J.air;if(B&&(tipo==='truque'?B.tr&&B.trT>.2:tipo==='pega'&&B.grab>.28)){ok=B.tr||B.pega;break}if(tipo==='lay'&&J.lay){ok='LAYBACK';for(let i=0;i<16&&J.lay;i++){J.inp.hold=true;rp(1/60)};break}}V.render=rr;rp(1/600);return ok+' em '+n};return 'ok'})()`));
for (const [n, t, y] of [['shove', 'truque', 0], ['method', 'pega', 1], ['tail', 'pega', -1], ['lay', 'lay', 0]]) { console.log(n, await p.av(`vai('${t}',${y})`).catch(e => 'ERRO ' + e.message.slice(0, 300))); await dorme(150); await p.foto(`${d}/${n}.png`); }
console.log([...new Set(p.erros)].filter(e => !/X4000/.test(e)).join('\n').slice(0, 600) || 'sem erros'); p.fim();
