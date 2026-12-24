// Refaz as 215 fases que eram dos cinco desafios retirados (24/12/2026) com joias e resgate; as outras 85 ficam iguais.   node gera-joias.mjs
// Parte das cópias em guardados/ticos-crown-5-desafios. Jogadas vêm de calibra.json (robôs). Mudou regra? gera-joias, montar, calibra-300 medir (até acabar), gera-joias, montar.
import { readFileSync, writeFileSync } from 'node:fs';
const u = f => new URL(f, import.meta.url), le = f => readFileSync(u(f), 'utf8'), G = '../../guardados/ticos-crown-5-desafios/';
const txt = { a: le(G + 'niveis.js'), b: le(G + 'niveis-novos.js') }, CAL = JSON.parse(le('./calibra.json'));
const VELHOS = [...new Function(txt.a.split('\n];')[0] + '\n];return NIVEIS')(), ...new Function(txt.b + ';return NIVEIS_NOVOS')()];
let sm = 1; const r = () => (sm = (sm * 48271) % 2147483647) / 2147483647, semear = n => { sm = (n * 7919 + 17) % 2147483647; for (let i = 0; i < 5; i++) r(); }, int = (a, b) => a + Math.floor(r() * (b - a + 1)), pega = l => l[Math.floor(r() * l.length)];
const mistura = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const X = c => c.split('/'), L = '..........', cheio = (n, c = L) => Array(n).fill(c);
const FACEIS = [cheio(13), ['#........#', ...cheio(11), '#........#'], cheio(13, '.........'), [...cheio(10), '.##....##.', '.##....##.', '.##....##.'], ['##......##', '#........#', ...cheio(9), '#........#', '##......##']];
const FORMAS = [...FACEIS,
  X('###....###/##......##/#........#/........../........../........../........../........../........../........../#........#/##......##/###....###'),
  X('........../........../........../........../....##..../...####.../...####.../...####.../....##..../........../........../........../..........'),
  X('........../........../........../#........#/##......##/##......##/##......##/##......##/##......##/#........#/........../........../..........'),
  X('#...##...#/........../........../........../........../........../........../........../#........#/#........#/##......##/###....###/####..####'),
  X('........../........../..#....#../..#....#../........../........../....##..../........../........../..#....#../..#....#../........../..........'),
  X('...####.../....##..../........../........../........../........../........../........../........../........../........../....##..../...####...'),
  X('##......##/##......##/##......##/........../........../........../........../........../........../........../##......##/##......##/##......##'),
  X('###...###/##.....##/#.......#/........./........./........./........./........./........./........./#.......#/##.....##/###...###'),
  X('####..####/##......##/........../........../........../........../........../....##..../........../........../........../........../..........'),
  X('........../........../........../....##..../....##..../........../........../........../....##..../....##..../........../........../..........'),
  X('........../........../........../##......##/##......##/........../........../........../##......##/##......##/........../........../..........'),
  X('........./........./....#..../...###.../....#..../........./........./........./....#..../...###.../....#..../........./.........'),
  X('#........#/........../........../........../.#......#./.#......#./........../........../.#......#./.#......#./........../........../#........#'),
  X('........../........../........../........../........../...####.../..######../...####.../........../........../........../........../..........'),
  X('........../........../........../........../#........#/#........#/##......##/##......##/#........#/#........#/........../...####.../..######..'),
];
const CANAIS = ['.....EEEEE/......EEE./.......E..', '.....EEEEE/......EEEE/.......EE.', '....EEEEEE/.....EEEE./......EE..', '......EEEE/......EEEE/.......EEE/........E.', '.....EEEEE/......EEEE/......EEE./.......EE.', '......EEEE/......EEEE/......EEEE/......EEEE', '.....EEEEE/.....EEEEE/......EEE./.......EE.', '.......EEE/.......EEE/.......EEE/.......EEE/.......EEE', '.....EEEEE/......EEEE/......EEE./.......EE./.......E..', '.....EEEEE/......EEE./......EEE./.......EE./.......EE./.......E..', '......EEEE/.......EEE/.......EEE/.......EE./.......EE./.......EE.', '....EEEEEE/....EEEEEE/.....EEEE./......EE..', '........EE/.......EEE/.......EEE/......EEE./......EEE./.......E..'].map(X);
const NOMES = [['gelo', /[iI]/], ['caixa', /[cC]/], ['corrente', /[kK]/], ['cofre', /v/], ['gosma', /g/]];
// obstáculos sempre espelhados, em desenhos: faixa, moldura, cruz, diagonais ou espalhados
function desenho(f, c, forte, n) {
  const H = f.length, W = f[0].length, meio = Math.ceil(W / 2); let k = 0; const por = (y, x) => { const x2 = W - 1 - x; if (k < n && f[y]?.[x] === '.' && f[y][x2] === '.') { const q = r() < forte ? { i: 'I', c: 'C' }[c] || c : c; f[y][x] = f[y][x2] = q; k += x === x2 ? 1 : 2; } };
  const jeito = c === 'v' || c === 'g' ? 'solto' : pega(['faixa', 'moldura', 'cruz', 'diagonal', 'solto']);
  if (jeito === 'faixa') { const y0 = int(5, H - 4); for (let y = y0; y < y0 + 3; y++) for (let x = meio - 1; x >= int(0, 1); x--) por(y, x); }
  if (jeito === 'moldura') { const a = int(3, 5), b = Math.min(H - 2, a + int(4, 6)), e = int(1, 2); for (let y = a; y <= b; y++) for (let x = e; x < meio; x++) if (y === a || y === b || x === e) por(y, x); }
  if (jeito === 'cruz') { const yc = int(5, H - 4); for (let i = 0; i < 6; i++) { por(yc, meio - 1 - i); por(yc - 1 - i >= 3 ? yc - 1 - i : -1, meio - 1); por(yc + 1 + i, meio - 1); } }
  if (jeito === 'diagonal') { const y0 = int(3, 5), s = r() < .5; for (let d = 0; d < 2; d++) for (let x = 0; x < meio; x++) por(y0 + d * 4 + (s ? x : meio - 1 - x), x); }
  for (let i = 0; i < 80 && k < n; i++) por(c === 'g' ? int(H - 4, H - 2) : int(3, H - 2), int(c === 'g' ? 1 : 0, meio - 1));
}
function joias(n, d, grande, t, evita) {
  const ok = ['gelo', 'caixa', ...(n > 6 ? ['corrente'] : []), ...(n > 16 ? ['cofre'] : []), ...(n > 91 ? ['gosma'] : [])], base = n < 20 ? FACEIS : FORMAS; let f, metas;
  for (let z = 0; z < 60; z++) {
    f = pega(base).map(l => [...l]); if (evita.forma === f.map(l => l.join('')).join()) continue;
    const q = t > 2 ? 1 : grande && !t ? Math.min(3, ok.length) : n < 20 ? 1 : d > .55 ? 2 + (r() < .25) : r() < .3 ? 1 : 2, usa = mistura(ok).slice(0, q), e = t ? .8 : 1; evita.formaNova = f.map(l => l.join('')).join();
    for (const c of usa.sort((a, b) => 'cofre gosma'.includes(b) - 'cofre gosma'.includes(a))) desenho(f, { gelo: 'i', caixa: 'c', corrente: 'k', cofre: 'v', gosma: 'g' }[c], c === 'gelo' ? d * .5 : c === 'caixa' ? d * .4 : 0, Math.round(e * (c === 'gelo' ? 14 + d * 14 : c === 'cofre' ? 2 + d * 4 : c === 'gosma' ? 2 + d * 3 : 8 + d * 9) / (q > 2 ? 1.3 : 1)));
    const tx = f.flat().join(''); metas = NOMES.filter(([, x]) => x.test(tx)).map(([t]) => ({ t }));
    if (metas.length < 2 && (n > 12 || r() < .5) || metas.length < 3 && r() < .25) metas.push({ t: 'cor', cor: int(0, 4), n: int(20, 26 + Math.round(d * 10)) });
    if (metas.map(m => m.t).join() !== evita.metas) break;
  }
  evita.metas = metas.map(m => m.t).join(); evita.forma = evita.formaNova; return { cores: 5, metas, mapa: f.map(l => l.join('')) };
}
function resgate(n, d, evita) {
  let cs; do cs = d < .4 ? int(0, 4) : int(1, CANAIS.length - 1); while (cs === evita.canal); evita.canal = cs;
  const m = Array.from({ length: 12 }, (_, y) => [...(CANAIS[cs][y] || L)]), metas = [{ t: 'entulho' }], per = ['espinhos', 'teto', 'agua', ...(n > 74 ? ['lava'] : [])].filter(p => p !== evita.perigo);
  if (n > 20 && r() < .3 + d * .7) { const c = pega(['c', 'k', 'i', ...(n > 91 ? ['g'] : [])]); let k = 0; for (let i = 0; i < 40 && k < (c === 'g' ? 2 : c === 'i' ? 8 : 4); i++) { const y = int(7, 11), x = int(0, 4); if (m[y][x] === '.' && m[y][9 - x] === '.') { m[y][x] = m[y][9 - x] = c; k++; } } if (c !== 'g') metas.push({ t: { c: 'caixa', k: 'corrente', i: 'gelo' }[c] }); }
  evita.perigo = pega(per); return { resgate: { perigo: evita.perigo, material: pega(['cristais', 'pedras', 'bolas', 'cubos']), reserva: 1 + Math.round(d * 1.6) }, cores: 5, metas, mapa: m.map(l => l.join('')) };
}
const novos = {}, vistos = new Set(VELHOS.filter(v => !v.modo).map(v => v.mapa.join())), ev = {}; let ult = -9, sem = 0;
VELHOS.forEach((v, i) => {
  const n = i + 1; if (!v.modo) { if (v.resgate) { ult = n; ev.perigo = v.resgate.perigo; } else ev.metas = v.metas.map(m => m.t).join(); return; }
  const w = i / 20 | 0, p = i % 20, c = CAL[n] || {}, t = c.t || 0, grande = p === 19, d = Math.max(.1, Math.min(1, .16 + w / 14 * .5 + p / 19 * .3) - t * .13); semear(n * 37 + 11);
  const ehR = grande ? w % 3 === 1 && ult < n - 1 : n - ult >= pega([2, 3, 3, 4]) && !VELHOS[n]?.resgate; if (ehR) ult = n; let nv, z = 0;
  if (c.def) { nv = c.def; if (nv.resgate) ev.perigo = nv.resgate.perigo; else { ev.metas = nv.metas.map(m => m.t).join(); ev.forma = nv.mapa.join().replace(/[^#,]/g, '.'); } } // já medida: não muda mais
  else do { semear(n * 31 + t * 7001 + z++ * 977); nv = ehR ? resgate(n, d, ev) : joias(n, d, grande, t, ev); } while (vistos.has(nv.mapa.join())); vistos.add(nv.mapa.join());
  nv = { ...(n > 64 ? { tema: v.tema, ...(v.hora ? { hora: v.hora } : {}) } : {}), ...nv, jogadas: c.v || 60, ...(grande ? { dica: n === 300 ? 'O último desafio do reino. Mostre quem manda!' : 'Desafio grande! Vença para completar este mundo.' } : {}) }; if (!c.v) sem++; novos[n] = nv;
});
for (const [k, arq] of [['a', 'niveis.js'], ['b', 'niveis-novos.js']]) {
  let s = txt[k].replace(/^( *\/\* (\d+) \*\/ ).*$/gm, (l, ini, n) => novos[n] ? ini + JSON.stringify(novos[n]).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'") + ',' : l);
  if (k === 'a') s = s.split('\n').filter(l => !/^\/\/ (modo: '(portoes|buraco|pino|torre|saida)'|Ordem do mapa|O Arremesso)/.test(l)).join('\n').replace('// modo: \'pintura\'', '// 24/12/2026: os cinco desafios sem joias saíram (guardados/ticos-crown-5-desafios); 215 fases refeitas por gera-joias.mjs. Não edite essas à mão.\n// modo: \'pintura\'');
  else s = s.replace('Feito por gera-300.mjs', 'Feito por gera-joias.mjs');
  writeFileSync(u('./fonte/' + arq), s);
}
const tudo = VELHOS.map((v, i) => novos[i + 1] || v), conta = {}; tudo.forEach(v => { const k = v.resgate ? 'resgate ' + v.resgate.perigo : 'joias'; conta[k] = (conta[k] || 0) + 1; }); let vz = 0; tudo.forEach((v, i) => { if (v.resgate && tudo[i + 1]?.resgate) vz++; });
console.log('novas', Object.keys(novos).length, 'sem jogadas medidas', sem, 'resgates seguidos', vz, JSON.stringify(conta));
