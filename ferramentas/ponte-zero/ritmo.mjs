// Mede o ritmo: quando sai o 1º tiro e quantos segundos ficam sem inimigo a menos de 30 m, fora das lutas com chefe.
// Uso: node ferramentas/ponte-zero/ritmo.mjs [níveis: 1,5 ou todos] [dificuldade 0..4] [processos] [pasta raiz do jogo a medir]
import { fork } from 'node:child_process'; import { pathToFileURL } from 'node:url'; import path from 'node:path';
const raiz = path.resolve(process.argv[5] || path.join(import.meta.dirname, '../..')), de = f => import(pathToFileURL(path.join(raiz, f)).href);
const { criarSimulacao } = await de('jogos/ponte-zero/nucleo/simulacao.js'), { NIVEIS, DIFICULDADES } = await de('jogos/ponte-zero/dados/balanco.js'), { piloto } = await de('ferramentas/ponte-zero/robo.mjs');
function medir(n, dif) {
  let s = 77 + n; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const r = { nivel: n, muralha: !!NIVEIS[n - 1].defesa }, vazios = []; let S, quieto = 0, ultTiro = 0; const marca = c => r[c] ??= +S.tempo.toFixed(1);
  S = criarSimulacao(NIVEIS[n - 1], { sorte: rnd, dif: DIFICULDADES[dif], aoEvento: e => { if (S && (e === 'tiro' || e === 'morte')) marca(e); if (S && e === 'tiro') { if (!S.luta) quieto = Math.max(quieto, S.tempo - ultTiro); ultTiro = S.tempo; } } }); let q = 0, run = 0, corre = 0, soma = 0;
  while (S.estado === 'jogando' && q++ < 60 * 230) {
    piloto(S, 'bom', rnd, q); if (S.n < 12) S.somar(12 - S.n); if (S.chefe && S.luta === 'luta') S.chefe.vida = Math.max(Math.min(1, S.chefe.vida), S.chefe.vida - S.chefe.max / 60 / 12); // só interessa a corrida: o pelotão não acaba e a luta é curta
    S.passo(1 / 60); const c = S.d + S.frente; let m = 1e9; for (const z of S.zumbis) if (!z.morto && z.d > c - 2) m = Math.min(m, z.d - c); for (const o of S.marcas) m = Math.min(m, 0);
    if (S.luta) { ultTiro = S.tempo; if (run) vazios.push([run / 60, S.tempo]); run = 0; continue; } corre++; if (m > 30) { run++; soma++; } else { if (run) vazios.push([run / 60, S.tempo]); run = 0; }
  }
  vazios.sort((a, b) => b[0] - a[0]); r.vazio = Math.round(soma / corre * 100); r.maior = +(vazios[0]?.[0] || 0).toFixed(1); r.aos = Math.round((vazios[0]?.[1] || 0) - r.maior); r.acima4 = vazios.filter(v => v[0] > 4).length; r.semTiro = +quieto.toFixed(1); r.fim = S.estado + ' ' + Math.round(S.tempo) + 's'; r.mortos = S.mortos; return r;
}
if (process.send) process.on('message', n => process.send(medir(n, +process.argv[3])));
else {
  const [, , niv = 'todos', dif = '0', P = '6'] = process.argv, fila = niv === 'todos' ? NIVEIS.map((_, i) => i + 1) : niv.split(',').map(Number), R = []; let vivos = +P;
  for (let i = 0; i < +P; i++) { const f = fork(import.meta.filename, [niv, dif, P, raiz]), dar = () => fila.length ? f.send(fila.shift()) : (f.kill(), --vivos || mostrar()); f.on('message', r => { R.push(r); dar(); }); dar(); }
  const mostrar = () => { R.sort((a, b) => a.nivel - b.nivel); console.table(R); for (const mu of [false, true]) { const l = R.filter(r => r.muralha === mu); if (!l.length) continue; const md = f => { const v = l.map(r => r[f]).sort((a, b) => a - b); return `${v[0]} / ${v[v.length >> 1]} / ${v.at(-1)}`; }; console.log(mu ? 'muralha' : 'corrida', '(mín / mediana / máx): 1º tiro', md('tiro'), '| 1ª queda', md('morte'), '| vazio %', md('vazio'), '| maior vazio s', md('maior'), '| vazios acima de 4 s', md('acima4'), '| maior tempo sem tiro', md('semTiro')); } };
}
