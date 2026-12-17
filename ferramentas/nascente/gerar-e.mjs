// Gerador dos 200 níveis novos (capítulos E a L): boeiro, torneira, contenção e porcentagem de água.
// Uso: node gerar-e.mjs [de 0..199] [até 200]   -> grava fases/mundo15.json ... mundo22.json
import { writeFileSync, mkdirSync } from 'node:fs';
import { regras } from './resolvedor.mjs';
const caixa = []; let IDX = 200; const N = regras(caixa);
let semente = 1; const S = () => { semente |= 0; semente = semente + 0x6D2B79F5 | 0; let t = Math.imul(semente ^ semente >>> 15, 1 | semente); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ate = n => S() * n | 0, sorteia = l => l[ate(l.length)], mistura = l => { for (let i = l.length - 1; i > 0; i--) { const j = ate(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0], opo = d => (d + 2) % 4, SETA = '^>v<';
// símbolo de uma peça pelos lados que ela liga
const SIMB = {}; for (const [s, [tipo, g]] of Object.entries(N.SIMBOLOS)) if (['reto', 'curva', 'te'].includes(tipo)) SIMB[N.TIPOS[tipo].map(c => c.map(l => N.giroDe(l, g)).sort().join('')).sort().join('|')] ||= s;
const simboloDe = lados => SIMB[[...lados].sort().join('')];

// o que cada nível pede, pela posição g (0..199)
function pedido(g) {
  const t = g < 200 ? g / 199 : .62 + .38 * ((g % 25) / 24), cap = g / 25 | 0, f = g % 25, intro = [10, 25, 50, 75].includes(g);
  const area = intro ? 16 + ate(5) : 16 + t * 58 + (S() - .5) * 8, L = Math.max(4, Math.min(9, Math.round(Math.sqrt(area) * (.88 + S() * .24)))), P = Math.max(4, Math.min(9, Math.round(area / L)));
  const dest = intro ? 3 : Math.max(2, Math.min(9, Math.round(2 + t * 6.5 + (S() - .5) * 1.6)));
  const rico = g >= 100;
  return {
    L, P, dest, intro,
    conten: g < 10 ? 0 : g < 25 ? (intro || S() < .5 ? 1 : 0) : rico ? ate(3) : ate(2),
    torneira: g < 25 ? 0 : g < 50 ? (intro ? 1 : 1 + (S() < .3 ? 1 : 0)) : g < 75 ? ate(2) : rico ? 1 + ate(3) : 1,
    boeiro: g < 50 ? 0 : g < 75 ? (intro ? 1 : 1 + (S() < .25 ? 1 : 0)) : rico ? 1 + ate(3) : 1,
    enfeite: Math.min(.7, .25 + t * .45),
  };
}
const vizi = (L, P, i, d) => { const x = i % L + DX[d], z = (i / L | 0) + DZ[d]; return x < 0 || z < 0 || x >= L || z >= P ? -1 : z * L + x; };

function montar(g) {
  const q = pedido(g), { L, P } = q, grade = Array(L * P).fill(null), reserva = new Set(), usos = { conten: 0, torneira: 0, boeiro: 0 }; let ids = 0;
  // nascente numa borda, voltada para dentro
  const bordas = []; for (let i = 0; i < L * P; i++) { const x = i % L, z = i / L | 0; if (x === 0) bordas.push([i, 1]); if (x === L - 1) bordas.push([i, 3]); if (z === 0) bordas.push([i, 2]); if (z === P - 1) bordas.push([i, 0]); }
  const [s0, d0] = sorteia(bordas); grade[s0] = { k: 'N', lado: d0 };
  const abertas = []; const novaAberta = (i, d) => { const n = vizi(L, P, i, d); if (n < 0 || grade[n] || reserva.has(n)) return false; reserva.add(n); abertas.push({ i, d, n }); return true; };
  if (!novaAberta(s0, d0)) return null;
  let dests = 0, voltas = 0;
  const livre = i => i >= 0 && !grade[i] && !reserva.has(i);
  while (abertas.length) {
    if (++voltas > 400) return null;
    const e = abertas.splice(ate(abertas.length), 1)[0], { i, d, n } = e; reserva.delete(n); if (grade[n]) return null;
    const volta = opo(d), faltam = q.dest - dests - abertas.length - 1;           // destinos que ainda cabem além deste ramo
    const cheia = grade.filter(Boolean).length > L * P * .62;
    const ops = [];
    const saidas = ds => ds.every(x => livre(vizi(L, P, n, x)) && vizi(L, P, n, x) !== n);
    const outras = [0, 1, 2, 3].filter(x => x !== volta);
    if (faltam > 0 && !cheia) for (const par of [[outras[0], outras[1]], [outras[0], outras[2]], [outras[1], outras[2]]]) if (saidas(par)) ops.push({ t: 'te', ds: par, w: 2 });
    for (const x of outras) if (saidas([x]) && !cheia) ops.push({ t: x === d ? 'reto' : 'curva', ds: [x], w: x === d ? 3 : 2 });
    if (saidas([d]) && !cheia) {
      if (usos.torneira < q.torneira) ops.push({ t: 'torneira', ds: [d], w: 5 });
      if (usos.conten < q.conten) ops.push({ t: 'conten', ds: [d], w: 5 });
    }
    if (usos.boeiro < q.boeiro && !cheia) ops.push({ t: 'boeiro', w: 6 });
    if (dests + abertas.length + 1 >= q.dest || cheia || !ops.length || S() < .1 + dests * .02 * (q.dest > 4 ? 0 : 1)) ops.splice(0, ops.length, { t: 'dest', w: 1 });
    // escolhe por peso
    let tot = ops.reduce((a, o) => a + o.w, 0), r = S() * tot, op = ops[0]; for (const o of ops) { r -= o.w; if (r <= 0) { op = o; break; } }
    if (op.t === 'dest') { grade[n] = { k: 'D', lado: volta }; dests++; continue; }
    if (op.t === 'boeiro') {
      // o boeiro de saída: uma casa livre qualquer com vizinha livre
      const cand = mistura([...Array(L * P).keys()]).filter(m => livre(m) && m !== n && [0, 1, 2, 3].some(x => livre(vizi(L, P, m, x)) && vizi(L, P, m, x) !== n));
      if (!cand.length) { grade[n] = { k: 'D', lado: volta }; dests++; continue; }
      const m = cand[0], ex = sorteia([0, 1, 2, 3].filter(x => livre(vizi(L, P, m, x)) && vizi(L, P, m, x) !== n)), id = ++ids; usos.boeiro++;
      grade[n] = { k: 'B', lado: volta, id }; grade[m] = { k: 'B', lado: ex, id };
      novaAberta(m, ex); continue;
    }
    if (op.t === 'torneira') usos.torneira++; if (op.t === 'conten') usos.conten++;
    const lados = [volta, ...op.ds]; grade[n] = { k: 'P', t: op.t, lados, d };
    for (const x of op.ds) if (!novaAberta(n, x)) return null;
  }
  if (dests < Math.max(2, q.dest - 1)) return null;
  for (const k of ['torneira', 'boeiro']) if (usos[k] < Math.min(q[k], 1)) return null;
  if (q.conten && !usos.conten && g >= 10 && g < 25 && q.intro) return null;
  return { grade, q, usos, dests };
}

function paraTexto(c, comPct) {
  const { grade, q } = c, L = q.L, P = q.P, letras = 'VHRP'; let k = 0;
  const linhas = []; for (let z = 0; z < P; z++) { const l = []; for (let x = 0; x < L; x++) {
    const i = z * L + x, o = grade[i]; if (!o) { l.push('.'); continue; }
    if (o.k === 'N') l.push('N' + SETA[o.lado]);
    else if (o.k === 'D') l.push((i === c.marco ? 'M' : letras[(k++) % 4]) + SETA[o.lado] + '1' + (comPct ? '%' + comPct[i] : ''));
    else if (o.k === 'B') l.push('B' + SETA[o.lado] + o.id);
    else if (o.k === 'E') l.push(o.s);
    else if (o.t === 'torneira') l.push((o.d % 2 ? '≡' : '║') + '$' + o.abre);
    else if (o.t === 'conten') l.push((o.d % 2 ? '▬' : '▮') + '$' + o.fator);
    else l.push(simboloDe(o.lados));
  } linhas.push(l.join(' ')); } return linhas.join('/');
}

function criar(g) {
  IDX = 200 + g;
  const c = montar(g); if (!c) return null;
  // torneiras e contenções: ajuste da solução
  for (const o of c.grade) if (o && o.t === 'torneira') o.abre = S() < .12 ? 0 : 1 + ate(2);
  for (const o of c.grade) if (o && o.t === 'conten') o.fator = S() < .75 ? 0 : 2;
  c.marco = c.grade.findIndex((o, i) => o && o.k === 'D' && S() < .3);
  // 1ª passada sem porcentagem, para medir a vazão
  caixa[IDX] = { m: paraTexto(c) }; let F; try { F = N.lerFase(IDX, 1); } catch { return null; }
  for (const x of F.celulas) if (!x.lugar) { x.giro = x.certo; if (x.tipo === 'torneira') x.abre = x.abreCerto; } N.correr(F);
  const pct = {}; for (const d of F.celulas.filter(x => x.destino)) { const v = d.nos[0].vazao; if (!d.nos[0].alcance || v < 6.25 - 1e-6 || Math.abs(v * 8 - Math.round(v * 8)) > 1e-6) return null; pct[d.z * F.larg + d.x] = +v.toFixed(3); }
  // enfeites (distrações): casas vazias com peças soltas
  const bar = '└└┌┐┘─│├┬┤┴'; const vazias = []; c.grade.forEach((o, i) => { if (!o) vazias.push(i); });
  for (const i of mistura(vazias)) if (S() < c.q.enfeite) c.grade[i] = { k: 'E', s: sorteia([...bar]) + (S() < .5 ? '*' : '°') };
  caixa[IDX] = { m: paraTexto(c, pct) };
  for (const dif of [0, 1, 2]) { let G; try { G = N.lerFase(IDX, dif); } catch { return null; } if (!G.estanque || !G.resolvido) return null; N.correr(G); if (N.venceu(G)) return null; }
  F = N.lerFase(IDX, 1); const gir = F.unidades.filter(u => !u.membros[0].fixa).length; if (gir < Math.max(3, 2 + Math.min(g, 199) / 14)) return null;
  return { m: caixa[IDX].m, nota: gir + c.dests * .8 + (c.usos.boeiro * 1.5) + c.usos.torneira * 1.2 + c.usos.conten * .6, L: c.q.L, P: c.q.P };
}

const de = +process.argv[2] || 0, ate_ = +process.argv[3] || 200; mkdirSync(new URL('fases/', import.meta.url), { recursive: true });
const cap = []; for (let g = de; g < ate_; g++) {
  let melhor = null, validos = 0; const meta = g < 200 ? 5 + g / 199 * 48 : 32 + (g % 25) / 24 * 22 + (g - 200) / 399 * 6; for (let k = 0; k < 3000 && validos < 12; k++) { semente = g * 100003 + k * 7919 + 17; const c = criar(g); if (c) { validos++; if (!melhor || Math.abs(c.nota - meta) < Math.abs(melhor.nota - meta)) melhor = c; } }
  if (!melhor) { console.log("FALHOU", g); continue; }
  (cap[g / 25 | 0] ||= []).push({ m: melhor.m, _: { nota: +melhor.nota.toFixed(1), L: melhor.L, P: melhor.P } });
}
cap.forEach((fs, k) => { if (!fs) return; writeFileSync(new URL(`fases/mundo${15 + k}.json`, import.meta.url), JSON.stringify(fs, null, 1)); console.log('capítulo', 15 + k, fs.length, 'níveis, notas', fs.map(x => x._.nota).join(' ')); });
