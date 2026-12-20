// Fotos da vitrine 3D: node vitrine.mjs pasta ginasio|praia [movel]   (anda o relógio à mão para cair no instante certo)
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , d, cena, movel] = process.argv, p = await abrir({ w: movel ? 844 : 1440, h: movel ? 390 : 810, dpr: movel ? 2 : 1, movel: !!movel, url: `/jogos/sport-games/vitrine.html?cena=${cena}${movel ? '&movel' : ''}&q=${movel ? 1 : 2}#manifest` });
for (let i = 0; i < 60 && !(await p.av('!!(window.__v&&__v.M.rodando)').catch(() => 0)); i++) await dorme(300);
console.log((await p.av('document.querySelector("#carga").className+" "+document.querySelector("#carga").textContent').catch(e => e.message)));
const ate = t => p.av(`(()=>{const M=__v.M;M.rodando=false;let n=0;while(M.t-(window.t0??=M.t)<${t}&&n++<3000){M.V.render=(o=>o)(()=>{});M.passo(1/60)}delete M.V.render;return n})()`);
const foto = async (n, t) => { await p.av(`(()=>{const M=__v.M;M.rodando=false;window.rd??=M.V.render;M.V.render=()=>{};let n=0;window.t0??=M.t;while(M.t-t0<${t}&&n++<4000)M.passo(1/60);M.V.render=rd;M.gelo=0;M.passo(1/60);})()`).catch(e => console.log('ERRO', e.message.slice(0, 800))); await dorme(120); await p.foto(`${d}/${n}.png`); };
const px = (movel ? 'm' : 'v') + cena[0];
if (cena === 'ginasio') for (const [n, t] of [['1', .4], ['2', 1.9], ['3', 3.25], ['4', 4.18], ['5', 4.33], ['6', 5.3]]) await foto(px + n, t); else for (const [n, t] of [['1', 1], ['2', 4]]) await foto(px + n, t);
if (!movel) { await p.av('__v.perto=true'); await foto(px + 'p', cena === 'ginasio' ? 10.2 : 7); if (cena === 'praia') { await p.av('__v.perto=false;__v.acao.impacto()'); await foto(px + 'i', 7.25); } }
console.log(await p.av('(()=>{const i=__v.M.R.info.render;return i.triangles+" triangulos, "+i.calls+" desenhos"})()'));
await p.av('__v.perto=false;__v.M.ult=performance.now();__v.M.iniciar()'); await dorme(4000); console.log(await p.av('document.querySelector("#info").textContent'));
console.log([...new Set(p.erros)].join('\n').slice(0, 3500) || 'sem erros'); p.fim();
