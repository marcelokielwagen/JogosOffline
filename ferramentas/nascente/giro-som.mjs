// O giro da peça usa o som suave fabricado, nunca a gravação de pedra: node giro-som.mjs
import { abrir, dorme } from './nav.mjs'; let falhas = 0; const ok = (n, b, x = '') => { if (!b) falhas++; console.log(b ? 'OK   ' : 'FALHA', n, x); };
const p = await abrir({ w: 390, h: 844, movel: true, url: '/jogos/nascente/index.html#semescolha' });
const ate = async (c, s) => { for (const t = Date.now(); Date.now() - t < s * 1000;) { if (await p.av(c).catch(() => 0)) return true; await dorme(200); } return false; };
await ate('!!window.__nascente&&__nascente.J.estado==="jogando"', 20); await dorme(5000); await p.toque(195, 800);
ok('sons gravados da natureza abertos', await ate('__nascente.Som.gravados', 15));
await p.av(`(()=>{window.__b=[];window.__t=0;const c=__nascente.Som.contexto,o=c.createBufferSource.bind(c),q=c.createOscillator.bind(c);c.createOscillator=()=>{__t++;return q()};c.createBufferSource=()=>{const s=o(),i=s.start.bind(s);s.start=(...a)=>{__b.push(+s.buffer.duration.toFixed(3));return i(...a)};return s}})()`);
const i = await p.av(`__nascente.J.F.grade.findIndex(c=>c&&!c.lugar&&!c.fixa&&!c.grupo)`), n = await p.av('__nascente.J.passos.length');
await p.toque(...await p.onde(i)); await dorme(900);
ok('a peça girou', await p.av('__nascente.J.passos.length') === n + 1);
const b = await p.av('__b'), t = await p.av('__t'); ok('som suave tocou', t >= 5 && b.length >= 3, `${t} tons, trechos ${b}`); ok('sem gravação de pedra', !b.some(d => Math.abs(d - .391) < .003 || Math.abs(d - .3) < .003));
ok('sem erros', !p.erros.length, p.erros.join('\n').slice(0, 400)); console.log('falhas', falhas); p.fim();
