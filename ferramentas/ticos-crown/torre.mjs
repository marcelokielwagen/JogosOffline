// Teste da Torre Esmagadora: o robô gira a torre até um buraco (ou cor) embaixo da bola e segura só quando é seguro.   node torre.mjs pasta nivel [celular] [semfoto]
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, n = '31', cel, semFoto] = process.argv.slice(2), movel = cel === 'celular';
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 760, movel, dpr: movel ? 2 : 1, url: '/jogos/ticos-crown/index.html#manifest' });
const av = p.av, F = x => `${d}/${movel ? 'c' : ''}t${n}-${x}.png`, foto = async x => { if (!semFoto) await p.foto(F(x)); };
const robo = `(()=>{const T=__tico.Torre,e=T.estado();if(e.fim||e.kc>=e.L)return 0;const N=e.N,S=e.S,TB=-Math.PI/2,seg=e.segs;let best=-1,bd=1e9;const atual=((TB-e.psi)/S%N+N)%N;for(let j=0;j<N;j++){const t=seg[j];if(t===2&&!e.fogo)continue;const pr=t===0?0:1,dd=Math.abs(((j+.5-atual+N*1.5)%N)-N/2),dist=Math.min(Math.abs(j+.5-atual),N-Math.abs(j+.5-atual));const s=dist+pr*1.5;if(s<bd){bd=s;best=j}}if(best<0)best=0;const alvoPsi=TB-(best+.5)*S;let dl=((alvoPsi-e.psi)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;const passo=Math.max(-.35,Math.min(.35,dl));T.girar(passo);T.pressionar(e.sob===1||(e.fogo&&e.sob!==9)&&Math.abs(dl)<.2);return 1})()`;
await dorme(1500); await av(`localStorage.clear();__tico.S.nivel=34;__tico.VEL.v=${process.env.VEL || 1};__tico.abrirNivel(${n})`); await dorme(700); await foto('1-objetivo');
await av('__tico.comecarNivel()'); await dorme(1500); await foto('2-inicio');
let k = 0;
while (await av('__tico.T.ativo && !__tico.Torre.estado().fim') && k < 2500) { await av(robo); if (k === 60) await foto('3-descendo'); if (k === 160) await foto('4-meio'); k++; await dorme(40); }
const e = await av('__tico.Torre.estado()'); console.log('passos', k, 'anel', e.kc, '/', e.L, 'perdidas', e.perdidas, 'venceu', e.venceu);
await dorme(1500); await foto('5-fim'); await dorme(5000); console.log('VENCEU:', !!(await av(`__tico.S.estrelas[${n}]`)), 'estrelas', await av(`__tico.S.estrelas[${n}]||0`));
console.log(await av(`new Promise(r=>{let n=0,t=performance.now();const f=()=>{if(++n<60)requestAnimationFrame(f);else r(Math.round(60000/(performance.now()-t))+' quadros/s')};f()})`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
