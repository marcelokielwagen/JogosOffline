// Trilha dentro do jogo: node trilha-jogo.mjs  — camadas prontas, missão certa, botão ♪, bola perdida, erros e ms por quadro
import { abrir, dorme } from '../nascente/nav.mjs';
const qual = 'nova', nova = qual === 'nova', p = await abrir({ w: 390, h: 844, dpr: 2, movel: true, url: `/jogos/pinball-show/index.html?manifest&qualidade=3` });
for (let i = 0; i < 200 && !(await p.av('!!window.__pinball').catch(() => 0)); i++) await dorme(150);
const ok = (n, v, x = '') => console.log(qual, v ? 'OK   ' : 'FALHA', n, x), T = 'const {ctx,mestre,trilha}=__pinball.som.paraTestes();';
const b = await p.av('(()=>{const r=document.getElementById("jogar").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()'); await p.toque(...b); await dorme(500);
ok('áudio ligou', await p.av(`(()=>{${T}return ctx.state})()`) === 'running'); ok('trilha certa', !!(await p.av(`(()=>{${T}return !!trilha})()`)) === nova);
const ms = await p.av('new Promise(r=>{let n=0,t=performance.now(),m=0,u=t;const f=()=>{const a=performance.now();m=Math.max(m,a-u);u=a;if(a-t<7000){n++;requestAnimationFrame(f)}else r([(7000/n).toFixed(1),m.toFixed(0)])};requestAnimationFrame(f)})'); console.log(qual, 'ms por quadro enquanto a música é preparada (média, pior):', ms.join(' / '));
const nivel = `(async()=>{${T}const A=ctx.createAnalyser(),d=new Float32Array(8192);A.fftSize=8192;mestre.connect(A);let s=0;for(let i=0;i<8;i++){await new Promise(r=>setTimeout(r,170));A.getFloatTimeDomainData(d);for(const x of d)s+=x*x}return +(10*Math.log10(s/8/8192+1e-12)).toFixed(1)})()`;
if (nova) {
  for (let i = 0; i < 60 && !(await p.av(`(()=>{${T}return trilha.prontos()===trilha.total})()`)); i++) await dorme(300);
  ok('10 instrumentos prontos', await p.av(`(()=>{${T}return trilha.prontos()===10})()`));
  await p.av('__pinball.X.fase=3;0'); await p.av('__pinball.som.fase(3)'); await dorme(2600); ok('muda de missão na virada do compasso', await p.av(`(()=>{${T}return trilha.estado().fase===3})()`));
}
const a = await p.av(nivel); await p.av('document.getElementById("musica").click()'); await dorme(700); const m = await p.av(nivel); await p.av('document.getElementById("musica").click()'); await dorme(700); const v = await p.av(nivel);
ok('botão ♪ cala e volta', m < a - 12 && v > m + 12, [a, m, v].join(' '));
await p.av('__pinball.som.perdeu()'); await dorme(300); ok('sem erros', !p.erros.length, [...new Set(p.erros)].slice(0, 3).join(' | ')); p.fim();
