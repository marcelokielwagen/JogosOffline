// Gera os desafios 65 a 300 em fonte/niveis-novos.js.   node gera-300.mjs
// Cada mundo tem 20 desafios com os 7 modos misturados; a dificuldade sobe dentro do mundo e recua no começo do seguinte.
// Pinos e Saída já saem resolvidos daqui. Jogadas (joias/resgate) e força do chefe (portões/buraco) vêm de calibra.json,
// medidas pelos robôs de calibra-300.mjs. Mudou alguma regra? Rode: gera-300, montar, calibra-300, gera-300, montar.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { availableParallelism } from 'node:os';
const le = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const Pn = new Function(le('./fonte/nucleo-pino.js') + ';return PinoNucleo')(), Sn = new Function(le('./fonte/nucleo-saida.js') + ';return NucleoSaida')();
const CAL = existsSync(new URL('./calibra.json', import.meta.url)) ? JSON.parse(le('./calibra.json')) : {};
const MUNDOS = ['vila', 'floresta', 'neve', 'praia', 'cerejeira', 'oceano', 'outono', 'cogumelo', 'deserto', 'doces', 'aurora', 'cristal', 'nuvens', 'lua', 'dragao'];
const VISITA = { praia: 'feira', cerejeira: 'festa', outono: 'fazenda', cogumelo: 'pantano', deserto: 'feira', doces: 'festa', aurora: 'neve', cristal: 'floresta', nuvens: 'festa', dragao: 'vulcao' };
let sm = 1; const semear = n => { sm = (n * 7919 + 17) % 2147483647; for (let i = 0; i < 5; i++) r(); }, r = () => (sm = (sm * 48271) % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(r() * (b - a + 1)), pega = l => l[Math.floor(r() * l.length)];
const mistura = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// ---------- joias: formas de tabuleiro e obstáculos espelhados ----------
const FORMAS = [ // 10 x 13: cabem no celular em pé com a casa do tamanho de um dedo
  ['..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........'],
  ['#........#', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '#........#'],
  ['###....###', '##......##', '#........#', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '#........#', '##......##', '###....###'],
  ['..........', '..........', '..........', '..........', '....##....', '...####...', '...####...', '...####...', '....##....', '..........', '..........', '..........', '..........'],
  ['..........', '..........', '..........', '#........#', '##......##', '##......##', '##......##', '##......##', '##......##', '#........#', '..........', '..........', '..........'],
  ['.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........'],
  ['#...##...#', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '#........#', '#........#', '##......##', '###....###', '####..####'],
  ['..........', '..........', '..#....#..', '..#....#..', '..........', '..........', '....##....', '..........', '..........', '..#....#..', '..#....#..', '..........', '..........'],
  ['...####...', '....##....', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '....##....', '...####...'],
  ['##......##', '##......##', '##......##', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '##......##', '##......##', '##......##'],
  ['..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '.##....##.', '.##....##.', '.##....##.'],
  ['###...###', '##.....##', '#.......#', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '#.......#', '##.....##', '###...###'],
  ['####..####', '##......##', '..........', '..........', '..........', '..........', '..........', '....##....', '..........', '..........', '..........', '..........', '..........'],
];
function joias(d, w, grande, t) {
  const f = pega(FORMAS).map(l => [...l]), H = f.length, W = f[0].length, por = (y, x, c) => { if (f[y]?.[x] === '.' && f[y][W - 1 - x] === '.') { f[y][x] = c; f[y][W - 1 - x] = c; return true; } return false; };
  const tipos = mistura(['gelo', 'caixa', 'corrente', 'cofre', ...(w >= 4 ? ['gosma', 'gosma'] : [])]), q = t > 2 ? 1 : grande && !t ? 3 : d > .55 ? 2 : r() < .3 ? 1 : 2, usa = [...new Set(tipos)].slice(0, q), metas = [];
  for (const t of usa) {
    if (t === 'gelo') { const y0 = int(4, H - 5), alt = int(1, 3); for (let y = y0; y <= y0 + alt; y++) for (let x = int(0, 2); x < W / 2; x++) por(y, x, d > .6 && r() < .4 ? 'I' : 'i'); }
    if (t === 'caixa') for (let i = 0, n = int(4, 5 + Math.round(d * 4)); i < n; i++) por(int(3, H - 2), int(0, W / 2 - .5 | 0), r() < d * .5 ? 'C' : 'c');
    if (t === 'corrente') for (let i = 0, n = int(3, 5 + Math.round(d * 3)); i < n; i++) por(int(3, H - 2), int(0, W / 2 - .5 | 0), 'k');
    if (t === 'cofre') for (let i = 0, n = int(1, 2 + Math.round(d * 2)); i < n; i++) por(int(2, H - 3), int(0, W / 2 - .5 | 0), 'v');
    if (t === 'gosma') for (let i = 0, n = int(1, 2 + Math.round(d * 1.5)); i < n; i++) por(int(H - 4, H - 2), int(1, W / 2 - .5 | 0), 'g');
  }
  const txt = f.map(l => l.join('')), tem = c => txt.some(l => c.test(l));
  if (tem(/[iI]/)) metas.push({ t: 'gelo' }); if (tem(/[cC]/)) metas.push({ t: 'caixa' }); if (tem(/k/)) metas.push({ t: 'corrente' }); if (tem(/v/)) metas.push({ t: 'cofre' }); if (tem(/g/)) metas.push({ t: 'gosma' });
  if (metas.length < 2 || r() < .25 && metas.length < 3) metas.push({ t: 'cor', cor: int(0, 4), n: int(20, 26 + Math.round(d * 10)) });
  if (metas.length < 2) metas.push({ t: 'cor', cor: (metas[0].cor ?? 0) === 1 ? 2 : 1, n: int(22, 30) });
  return { cores: 5, metas, mapa: txt };
}
const CANAIS = [['.....EEEEE', '......EEE.', '.......E..'], ['.....EEEEE', '......EEEE', '.......EE.'], ['......EEEE', '......EEEE', '.......EEE', '........E.'], ['.....EEEEE', '......EEEE', '......EEE.', '.......EE.'], ['......EEEE', '......EEEE', '......EEEE', '......EEEE'], ['.....EEEEE', '.....EEEEE', '......EEE.', '.......EE.'], ['.......EEE', '.......EEE', '.......EEE', '.......EEE', '.......EEE'], ['.....EEEEE', '......EEEE', '......EEE.', '.......EE.', '.......E..'], ['.....EEEEE', '......EEE.', '......EEE.', '.......EE.', '.......EE.', '.......E..'], ['......EEEE', '.......EEE', '.......EEE', '.......EE.', '.......EE.', '.......EE.']];
function resgate(d, w, k) {
  const cs = CANAIS[d < .45 ? int(0, 2) : int(1, CANAIS.length - 1)], m = Array.from({ length: 12 }, (_, y) => [...(cs[y] || '..........')]), metas = [{ t: 'entulho' }];
  if (r() < .5 + d) { const c = pega(['c', 'k', ...(w >= 5 ? ['g'] : [])]); let n = 0; for (let i = 0; i < 10 && n < (c === 'g' ? 2 : 4); i++) { const y = int(6, 11), x = int(0, 4); if (m[y][x] === '.' && m[y][9 - x] === '.') { m[y][x] = m[y][9 - x] = c; n++; } } if (n && c !== 'g') metas.push({ t: c === 'c' ? 'caixa' : 'corrente' }); }
  return { resgate: { perigo: ['lava', 'espinhos', 'agua', 'teto'][k % 4], material: ['cristais', 'pedras', 'bolas', 'cubos'][(k * 3 + w) % 4], reserva: 1 + Math.round(d * 1.6) }, cores: 5, metas, mapa: m.map(l => l.join('')) };
}
// ---------- portões ----------
function portoes(d, w, grande, t) {
  const et = grande ? 5 : d < .4 ? 3 : d < .7 ? 4 : pega([4, 5]), tr = [], menos = () => '-' + int(5, 6 + Math.round(d * 5)), mais = () => '+' + int(8, 12 + Math.round(d * 10)); let last = 0, corre = 0;
  const portao = z => { const bom = [pega(['x2', 'x2', 'x3']), r() < .5 ? mais() : 'x2'], tres = r() < .25 + d * .45; tr.push({ z, g: mistura(tres ? r() < .5 ? [bom[0], menos(), bom[1]] : [bom[0], menos(), menos()] : r() < .3 ? bom : [bom[0], menos()]) }); };
  for (let e = 0; e < et; e++) for (const s of e === et - 1 && et > 1 ? [6, 11, 16].slice(0, int(2, 3)) : [6, 11, 16]) {
    const z = -(e * 20 + s); last = z;
    if (s !== 11) { if (w >= 3 && r() < .3) { tr.push({ z, corre: pega(['x2', 'x3', 'x2']), vel: +(.7 + d * .8).toFixed(1) }); corre++; } else portao(z); }
    else { const k = t > 1 && r() < .5 ? .7 : r(); if (k < .36) tr.push({ z, inim: int(8, 10 + Math.round(d * 22) + e * 3) }); else if (k < .62) tr.push({ z, muro: int(8, 10 + Math.round(d * 12) + e * 2) }); else if (k < .9) tr.push({ z, lam: pega([-1.8, 1.8]), mov: +(.8 + r() * .6).toFixed(1) }); else tr.push({ z, corre: menos(), vel: 1 }); }
  }
  return { modo: 'portoes', reserva: 14 + Math.round(d * 20) + (grande ? 6 : 0), trilha: tr, chefe: { z: last - 13, hp: 30, golpe: d > .35 || grande }, _corre: corre };
}
// ---------- buraco ----------
const RECEITAS = [
  { nome: 'tesouro', m: { moeda: 1.4, gema: 2, bau: 1.8, casa: .6 } }, { nome: 'rebanho', m: { ovelha: 1, arvore: .8, moinho: 1.4, casa: .8 }, w: 4 }, { nome: 'cidade', m: { casa: 1.5, torre: 1.3, arvore: .6 } },
  { nome: 'bosque', m: { arvore: 2, caixote: .8, casa: .6 } }, { nome: 'ruinas', m: { estatua: 2.4, torre: 1.6, casa: .5, espada: 1.4 } }, { nome: 'minado', m: { bomba: 1, gema: 1.4, bau: 1.4 }, w: 5 },
];
function buraco(d, w, k, grande) {
  const ok = RECEITAS.filter(q => !q.w || w >= q.w), R = ok[(k + w) % ok.length], b = { moeda: 90 + d * 60, gema: 33 + d * 24, espada: 21 + d * 9, barril: 19 + d * 11, caixote: 16 + d * 11, bau: 8 + d * 9, estatua: 5 + d * 6, arvore: 18 + d * 12, torre: 4 + d * 5, casa: 10 + d * 9, moinho: 2 + d * 4, castelo: d > .35 ? 1 + d * 2.4 : 0, relogio: 2 + d * 2 };
  const it = Object.entries(b).map(([t, n]) => [t, Math.round(n * (R.m[t] ?? 1))]); if (R.m.ovelha || w >= 4 && r() < .4) it.push(['ovelha', R.m.ovelha ? int(18, 26) : int(6, 10)]); if (R.m.bomba || w >= 5 && r() < d * .5) it.push(['bomba', R.m.bomba ? int(9, 13) : int(3, 6)]);
  return { modo: 'buraco', tempo: Math.round(46 + d * 13 + (grande ? 8 : 0)), semente: int(3, 9999), itens: it.filter(q => q[1] > 0), chefe: { hp: 200 }, _r: R.nome };
}
// ---------- torre ----------
function torre(d, w, grande) {
  const aneis = grande ? 42 : Math.round(20 + d * 16), facil = d < .5;
  const nv = { modo: 'torre', aneis, vidas: 3, semente: int(3, 9999), buracos: facil ? [2, 3] : pega([[1, 3], [2, 2], [1, 2]]), armadilhas: +(.25 + d * .35).toFixed(2), armTam: d > .4 ? 3 : 2 };
  if (d > .3 && r() < .75) nv.gira = [+(.15 + d * .3).toFixed(2), +(.4 + d * .4).toFixed(2)]; if (w >= 3 && r() < .7) nv.duro = +(.12 + d * .2).toFixed(2); return nv;
}
// menor solução por profundidade (para cedo) e chance de vencer puxando ao acaso
function resolvePino(m, meta, min, max) {
  let nivel = [Pn.criar(m, meta)], melhor = null;
  for (let p = 1; p <= max && !melhor && nivel.length; p++) { const prox = [], ja = new Set(); for (const e of nivel) for (const id in e.pinos) { const f = Pn.copia(e); Pn.puxar(f, +id); Pn.simular(f); if (Pn.ganhou(f)) { if (p < min) return null; melhor = { n: p, ordem: f.ordem }; break; } if (f.perdeu || Pn.impossivel(f)) continue; const ch = f.g.join('') + f.ouro; if (!ja.has(ch)) { ja.add(ch); prox.push(f); } } nivel = prox; }
  if (!melhor) return null; let v = 0; for (let i = 0; i < 80; i++) { const e = Pn.criar(m, meta); for (const id of mistura(Object.keys(e.pinos))) { Pn.puxar(e, +id); Pn.simular(e); if (Pn.ganhou(e)) { v++; break; } if (e.perdeu) break; } } return { ...melhor, sorte: v / 80 };
}
// ---------- pinos: sorteia câmaras e deixa o motor do jogo conferir ----------
const vistos = new Set();
function pino(d, w, grande, faixa) {
  const querBarril = w >= 4 && r() < .5, min = faixa ? faixa[0] : grande ? 5 : d < .4 ? 2 : d < .7 ? 3 : 4, max = faixa ? faixa[1] : grande ? 6 : d < .55 ? 4 : 5;
  for (let t = 0; t < 60000; t++) {
    const [C, A] = pega([[3, 3], [3, 3], [3, 3], [4, 2]]), W = C * 4 + 1, cel = Array.from({ length: A }, () => Array.from({ length: C }, () => pega(['G', 'G', 'M', 'W', 'L', 'L', '.', ...(querBarril ? ['B', 'B'] : [])]))), F = cel.flat(); if (!F.includes('G') || !(F.includes('L') || F.includes('M')) || querBarril && !F.includes('B') || F.filter(c => c === '.').length > 2) continue;
    const m = ['#'.repeat(W)]; let id = 1;
    for (let a = 0; a < A; a++) { const alto = cel[a].map(c => c === 'B' ? 0 : r() < .6 ? 1 : 0); const li = k => '#' + cel[a].map((c, i) => c === 'B' ? (k ? '.B.' : '...') : (k || alto[i] ? c : '.').repeat(3)).join('#') + '#'; m.push(li(0), li(1), '#' + cel[a].map(() => (id++).toString(16).repeat(3)).join('#') + '#'); }
    const kx = pega([2, W >> 1, W - 3]), k = [...'#' + '.'.repeat(W - 2) + '#']; m.push(k.join('')); k[kx] = 'K'; m.push(k.join(''), k.join(''), '#'.repeat(W)); const ch = m.join(); if (vistos.has(ch)) continue;
    const e = Pn.criar(m), metade = r() < .3 ? Math.ceil(e.ouro0 * .6) : undefined, s = resolvePino(m, metade, min, max); if (!s || s.sorte > .42 - d * .25) continue;
    if (querBarril) { const q = Pn.criar(m, metade); q.ev = []; let bum = false; for (const i of s.ordem) { Pn.puxar(q, i); for (let z = 0; z < 400; z++) if (!Pn.passo(q)) break; if (q.ev.some(v => v[0] === 'bum')) bum = true; } if (!bum) continue; }
    vistos.add(ch); return { modo: 'pino', otimo: s.n, ...(metade ? { meta: metade } : {}), mapa: m, _b: querBarril };
  }
  throw new Error('pino sem solução ' + d);
}
// ---------- saída ----------
function saida(d, w, grande, alvo) {
  const N = grande ? 10 : d < .3 ? 8 : d < .6 ? 9 : 10, M = Math.round(N * 1.3), n = Math.round(N * M * (.19 + d * .04)), min = alvo || (grande ? 14 : Math.round(7 + d * 7)), max = min + 2, dorme = w >= 5 ? Math.round(r() * (1 + d * 1.6)) : 0;
  for (let a = 0; a < 200000; a++) {
    const vs = [], livre = new Set(), pos = q => Sn.celulas(q).map(([x, y]) => y * N + x), real = { t: 'real', l: 2, h: true, y: int(1, M - 2), d: 1, x: int(0, N - 4) }; vs.push(real); for (const c of pos(real)) livre.add(c); let falha = 0;
    while (vs.length < n && falha < 80) { const t = pega(['carroca', 'dragao', 'cavalo']), l = t === 'dragao' ? 3 : r() < .3 ? 3 : 2, h = r() < .5, q = { t: t === 'cavalo' && l === 3 ? 'carroca' : t, l, h, d: r() < .5 ? 1 : -1, x: int(0, N - (h ? l : 1)), y: int(0, M - (h ? 1 : l)) }; if (pos(q).some(c => livre.has(c))) { falha++; continue; } vs.push(q); for (const c of pos(q)) livre.add(c); }
    if (vs.length < n) continue; const e = Sn.criar(N, vs, M); const f = Sn.fecho(e, 0); if (!f.ok || f.ids.size < min || f.ids.size > max || !Sn.tudoSolucionavel(e)) continue;
    const dr = mistura([...f.ids].filter(i => vs[i].t === 'dragao')).slice(0, dorme), ot = f.ids.size + dr.length;
    return { modo: 'saida', n: N, m: M, otimo: ot, toques: ot + (d > .75 ? 3 : 4), veic: vs.map((q, i) => [q.t, q.x, q.y, q.l, q.h ? 'h' : 'v', q.d, ...(dr.includes(i) ? [1] : [])]), _z: dr.length };
  }
  throw new Error('saída sem pátio ' + d);
}

const BASE = ['joias', 'joias', 'joias', 'joias', 'resgate', 'resgate', 'portoes', 'portoes', 'portoes', 'buraco', 'buraco', 'buraco', 'pino', 'pino', 'pino', 'torre', 'torre', 'saida', 'saida', 'saida'];
const FIM = ['portoes', 'buraco', 'saida', 'torre', 'pino', 'joias'];
function mundo(w, so) {
  const out = []; semear(w * 100 + 1); const fim = FIM[w % FIM.length]; let ordem; do { const b = [...BASE]; b.splice(b.indexOf(fim), 1); ordem = [...mistura(b), fim]; } while (ordem.some((m, i) => i && m === ordem[i - 1]));
  for (let i = 0; i < 20; i++) {
    const n = w * 20 + i + 1; if (n < 65 || so && !so.has(n)) continue; const c = CAL[n]?.v ? CAL[n] : null, t = CAL[n]?.t || 0; semear(n * 31 + t * 7001); const m = ordem[i], grande = i === 19, d = Math.max(.1, Math.min(1, .16 + w / 14 * .5 + i / 19 * .3) - (/joias|resgate/.test(m) ? t * .13 : 0)), vez = w + ordem.slice(0, i).filter(q => q === m).length;
    let nv = { joias: () => joias(d, w, grande, t), resgate: () => resgate(d, w, vez), portoes: () => portoes(d, w, grande, t), buraco: () => buraco(d, w, vez, grande), torre: () => torre(d, w, grande), pino: () => pino(d, w, grande), saida: () => saida(d, w, grande) }[m]();
    const tema = i % 5 === 3 && VISITA[MUNDOS[w]] || MUNDOS[w], hora = ['dia', 'dia', 'tarde', 'dia', 'noite', 'dia', 'tarde'][(i + w) % 7];
    nv = { ...(nv.modo ? { modo: nv.modo } : {}), tema, ...(hora !== 'dia' ? { hora } : {}), ...nv, _g: grande };
    if (m === 'joias' || m === 'resgate') nv.jogadas = c ? c.v : 60; if (nv.chefe) nv.chefe.hp = c ? c.v : 99999; out.push(nv);
  }
  return out;
}
function gravar(out) { // dicas (na primeira vez de cada novidade) e arquivo final
  const ja = {}, dica = (k, t) => ja[k] ? undefined : (ja[k] = 1, t), mapas = new Set();
  out.forEach((nv, i) => {
    const ch = JSON.stringify([nv.mapa || nv.veic || nv.trilha || nv.semente, nv.resgate]); if (mapas.has(ch)) console.log('REPETIDO', i + 65); mapas.add(ch); for (const k in nv) if (k[0] === '_') delete nv[k];
    nv.dica = nv.metas?.some(q => q.t === 'gosma') && dica('gosma', 'A gosma cresce se você não bater nela! Junte joias ao lado.') || nv.resgate?.perigo === 'lava' && dica('lava', 'A lava está subindo! Tire o entulho depressa.')
      || nv.trilha?.some(q => q.corre) && dica('corre', 'Este portão corre de um lado para o outro. Mire nele!') || nv.itens?.some(q => q[0] === 'ovelha') && dica('ovelha', 'As ovelhas fogem do portal. Corra atrás delas!') || nv.itens?.some(q => q[0] === 'bomba') && dica('bomba', 'Cuidado com as bombas: cada uma tira 3 segundos!')
      || nv.duro && dica('duro', 'O anel cinza é de ferro: precisa de duas pancadas!') || nv.veic?.some(q => q[6]) && dica('dorme', 'Dragão dormindo (zzz): um toque acorda, outro faz ele sair.') || nv.modo === 'pino' && nv.mapa.some(l => l.includes('B')) && dica('barril', 'Lava no barril de pólvora faz BUM e abre as paredes. Longe do Rei!') || ((i + 65) % 20 === 0 ? 'Desafio grande! Vença para completar este mundo.' : undefined);
    if (!nv.dica) delete nv.dica; const c = CAL[i + 65]; if (c?.v) { if (nv.chefe) nv.chefe.hp = c.v; else if (nv.metas) nv.jogadas = c.v; }
  });
  writeFileSync(new URL('./fonte/niveis-novos.js', import.meta.url), `'use strict';\n// Desafios 65 a 300. Feito por gera-300.mjs: não edite aqui à mão.\nconst NIVEIS_NOVOS = [\n${out.map((nv, i) => `  /* ${i + 65} */ ` + JSON.stringify(nv).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'")).join(',\n')},\n];\n`);
  console.log(out.length, 'gravados; sem calibragem:', out.filter((nv, i) => !CAL[i + 65]?.v && (nv.chefe || nv.metas)).length);
}
// ---------- os 64 primeiros moram em niveis.js: "maior64" refaz grandes os que ainda eram pequenos (rodado uma vez em 23/12/2026); "aplicar64" põe jogadas e força medidas
function gravar64(l) {
  const f = new URL('./fonte/niveis.js', import.meta.url), txt = le('./fonte/niveis.js'), a = txt.indexOf('const NIVEIS = ['), b = txt.indexOf('];', txt.indexOf('\n];', a)) + 2, nlh = txt.includes('\r\n') ? '\r\n' : '\n';
  const dado = q => JSON.stringify(q).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'"); l.forEach((nv, i) => { const v = CAL[i + 1]?.v; if (v) { if (nv.chefe) nv.chefe = { ...nv.chefe, hp: v, frac: undefined }; else if (nv.metas) nv.jogadas = v; } });
  writeFileSync(f, txt.slice(0, a) + 'const NIVEIS = [' + nlh + l.map((nv, i) => `  /* ${i + 1} */ ${dado(nv)},`).join(nlh) + nlh + '];' + txt.slice(b)); console.log('niveis.js: 64 níveis gravados');
}
const ler64 = () => new Function(le('./fonte/niveis.js').split('\n];')[0] + '\n];return NIVEIS')();
const X = c => c.split('/');
const MAO = { // joias e resgate desenhados à mão, na mesma ideia dos antigos
  23: X('....EEEEEE/....EEEEEE/.....EEEE./......EE../........../........../........../........../........../........../........../..........'),
  30: X('........../........../........../........../CCCC..CCCC/........../iiiiiiiiii/iiiiiiiiii/ii......ii/iiiiiiiiii/iiiiiiiiii/........../..........'),
  36: X('........../........../.k......k./..k....k../...k..k.../....cc..../...cccc.../....cc..../...k..k.../..k....k../.k......k./........../..........'),
  42: X('.....EEEEE/.....EEEEE/.....EEEE./......EEE./......EE../......E.../........../........../........../........../........../..........'),
  51: X('........../........../..v....v../........../........../CC..ii..CC/CC..ii..CC/CC..ii..CC/........../..v....v../........../iiiiiiiiii/iiiiiiiiii'),
  57: X('##......##/#........#/..IIIIII../..I....I../..I.kk.I../..IkvvkI../..I.kk.I../..IkvvkI../..I.kk.I../..I....I../..IIIIII../#........#/##......##'),
  62: X('.....EEEEE/.....EEEEE/......EEE./......EEE./......EE../......EE../......EE../........../........../cc......../cc......../cc........'),
};
if (process.argv[2] === 'aplicar64') gravar64(ler64());
else if (process.argv[2] === 'maior64') {
  const l = ler64(); l.forEach((nv, i) => {
    const n = i + 1, d = .16 + i / 63 * .45; semear(n * 53 + 5); if (MAO[n]) { nv.mapa = MAO[n]; nv.jogadas = 60; }
    if (nv.modo === 'buraco') { nv.itens = nv.itens.map(([t, q]) => [t, t === 'relogio' ? q + 1 : Math.round(q * 1.5)]); nv.tempo += 4; }
    if (nv.modo === 'torre' && n > 14) nv.aneis = Math.min(42, Math.round(nv.aneis * 1.3));
    if (nv.modo === 'portoes' && n > 8 && nv.chefe.z > -100) { const e = portoes(d, 0, false, 0).trilha.slice(0, 3), z0 = nv.trilha[0].z + 6; nv.trilha = [...e, ...nv.trilha.map(q => ({ ...q, z: q.z - 20 }))]; nv.chefe.z -= 20; }
    if (nv.modo === 'pino' && n > 15) { const q = pino(d, 0, false, [nv.otimo, nv.otimo]); nv.mapa = q.mapa; nv.otimo = q.otimo; delete nv.meta; if (q.meta) nv.meta = q.meta; }
    if (nv.modo === 'saida' && n > 11) { const q = saida(d, 0, false, nv.otimo); Object.assign(nv, { n: q.n, m: q.m, otimo: q.otimo, toques: q.toques, veic: q.veic }); }
    console.log(n, nv.modo || 'joias');
  }); gravar64(l);
} else if (process.argv[2] === 'aplicar') { // refaz só os níveis de força medida que ainda não têm medida boa; pinos, saídas e torres ficam
  const out = new Function(le('./fonte/niveis-novos.js') + ';return NIVEIS_NOVOS')(), so = new Set(); out.forEach((nv, i) => { if ((nv.chefe || nv.metas) && (process.argv[3] === 'tudo' || !CAL[i + 65]?.v)) so.add(i + 65); });
  for (let w = 3; w < 15; w++) { const ns = [...so].filter(n => Math.floor((n - 1) / 20) === w).sort((a, b) => a - b); mundo(w, new Set(ns)).forEach((nv, k) => { out[ns[k] - 65] = nv; }); } console.log('refeitos', so.size); gravar(out);
} else if (!isMainThread) { for (const w of workerData) parentPort.postMessage([w, mundo(w)]); }
else {
  const res = {}, nT = Math.min(6, Math.max(2, availableParallelism() >> 1)), grupos = Array.from({ length: nT }, () => []); for (let w = 3; w < 15; w++) grupos[(w - 3) % nT].push(w);
  await Promise.all(grupos.map(g => new Promise((ok, ruim) => { const k = new Worker(new URL(import.meta.url), { workerData: g }); k.on('message', ([w, l]) => { res[w] = l; }); k.on('error', ruim); k.on('exit', ok); })));
  gravar(Object.keys(res).map(Number).sort((a, b) => a - b).flatMap(w => res[w]));
}
