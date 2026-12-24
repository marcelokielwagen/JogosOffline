// O mundo: terreno que fura, fortalezas que desabam, torres de tiro, projéteis e partículas.
import { L, H, AGUA, MX, CEL as C, GRAV, MEIO, MEU } from './dados.js';
import { instalarBonus } from './bonus.js';
import { relevo, terreno, pinheiro, LASCAS } from './pintura.js';
const r = (a, b) => a + Math.random() * (b - a), lim = (x, a, b) => Math.min(b, Math.max(a, x));
const TIPO = { '#': ['pedra', 62], s: ['pedra', 56], '=': ['aco', 40], w: ['vidro', 24], m: ['pedra', 36], b: ['barril', 12] };
export function criarMundo({ som, movel }) {
  const W = { t: 0, cas: [], tiros: [], quedas: [], lascas: [], ps: [], fogos: [], fila: [], textos: [], pinhos: [], maq: [], at: [null, null], grav: GRAV, vento: 0, tremor: 0, forca: [1, 1], quem: 0, aoImpacto: () => {} };
  const chao = (x, y) => { x |= 0; y |= 0; return y >= H || (x >= 0 && x < L && y >= 0 && W.mask[y * L + x] > 0); };
  const bloco = (x, y) => { for (const k of W.cas) { const c = Math.floor((x - k.x) / C), l = Math.floor((y - k.y) / C); if (c < 0 || l < 0 || c >= k.nc || l >= k.nl) continue; const b = k.cel[l * k.nc + c]; if (!b) return null; const u = (x - k.x) / C - c, v = (y - k.y) / C - l; if (b.t === 'm' && Math.abs(u - .5) > .42) return null; return b; } return null; };
  const cheio = (x, y) => chao(x, y) || !!bloco(x, y); Object.assign(W, { chao, bloco, cheio });

  W.montar = (b, i, c) => {
    const s = relevo(b, i); Object.assign(W, terreno(s, c, b.ilhas), { sup: s, cas: [], brasas: [], tiros: [], quedas: [], lascas: [], ps: [], fogos: [], fila: [], textos: [], tremor: 0, cen: c });
    const pinho = pinheiro(c.neve ? [52, 74, 62] : [46, 76, 42], c.neve); W.pinhos = []; for (let x = MX - 570; x < MX + 570 && c.pinho; x += r(24, 80)) { const y = s[x | 0]; if (y < AGUA - 30 && Math.abs(s[(x | 0) + 6] - s[(x | 0) - 6]) < 17 && Math.random() < .75) W.pinhos.push({ x, y: y + 5, e: r(.34, .62), a: 0, im: pinho }); }
    W.maq = []; W.at = [null, null]; W.grav = GRAV * (b.grav || 1); W.baloes = []; W.caixas = []; W.escudo = [false, false]; W.vendaval = [false, false]; W.seq = 1; W.morteSubita = false; W.aviao = null; W.zerarRes();
    for (const lado of [0, 1]) {
      const linhas = (lado ? b.forte : MEU).map(q => lado ? [...q].reverse().join('') : q), nc = linhas[0].length, nl = linhas.length, x = lado ? (nc > 16 ? L - 108 : L - 150) - nc * C : 150, y = Math.round(s[lado ? L - 300 : 300]) - nl * C + 3;
      const k = { x, y, nc, nl, lado, sujo: true, cel: new Array(nc * nl).fill(null), vao: new Array(nc * nl).fill(null), esc: new Array(nc * nl).fill(false) }; W.cas.push(k);
      linhas.forEach((q, l) => [...q].forEach((z, cc) => {
        if (z === '#') { const n = (cc * 7 + l * 13) % 23; if (n === 3 || n === 11) z = 's'; else if (n === 7) z = 'w'; }
        const o = l * nc + cc; if (TIPO[z]) { const v = TIPO[z][1] * (lado ? b.vida : 1.25); let e = cc, d = cc; while (e > 0 && TIPO[q[e - 1]]) e--; while (d < nc - 1 && TIPO[q[d + 1]]) d++; k.cel[o] = { t: z, mat: TIPO[z][0], c: cc, l, hp: v, max: v, k, x: x + (cc + .5) * C, y: y + (l + .5) * C, luz: d > e ? 1.1 - .4 * (cc - e) / (d - e) : .95, fogo: 0, bd: z === '=' && linhas[l - 1]?.[cc + (lado ? -1 : 1)] === 'T' && !TIPO[q[cc + (lado ? 1 : -1)]] ? lado + 1 : 0 }; }
        if (z === 'T') W.maq.push({ x: x + (cc + (lado ? 0 : 1)) * C, y: y + (l + 1) * C, vy: 0, dir: lado ? -1 : 1, a: .5, alvo: .5, t: -1, carga: 'pedra', lado, hp: 100, ve: 100, dor: 0, queda: 0 });
        if ('fbh'.includes(z)) k.vao[o] = true; if (z === 'h') k.esc[o] = true;
      }));
    }
  };

  // ---------- torres de tiro: são o alvo ----------
  W.armas = l => W.maq.filter(m => m.lado === l && !m.fora).sort((a, b) => a.x - b.x); W.vivos = W.armas;
  W.arma = l => { const v = W.armas(l); if (!v.includes(W.at[l])) W.at[l] = l ? v[0] : v[v.length - 1]; return W.at[l]; };
  function quebrar(m) {
    m.fora = true; m.hp = 0; m.solta = null; if (m.lado !== W.quem) W.res.mortes++; W.fila.push({ t: .05, x: m.x, y: m.y - 10, R: 38, dano: 22 }); texto(m.x, m.y - 76, 'Torre destruída', '#ffb27a');
    for (let i = 0; i < 6; i++) W.lascas.push({ x: m.x + r(-12, 12), y: m.y - r(8, 30), vx: r(-130, 130), vy: r(-260, -90), a: r(0, 6), va: r(-8, 8), r: r(6, 10), mat: 'aco', im: LASCAS.aco[Math.random() * 10 | 0], t: 0, q: 0 }); som('metal', m.x, 1); W.aoMorrer?.(m);
  }
  function ferirTorre(m, d) { if (m.fora) return; if (W.escudo[m.lado]) d *= .4; if (W.morteSubita) d *= 1.5; d = Math.round(d); if (d < 1) return; if (m.lado !== W.quem) W.res.ferido = true; m.hp -= d; m.dor = .6; texto(m.x, m.y - 58, '-' + d, '#ffd9a0'); if (m.hp <= 0) quebrar(m); }


  // ---------- partículas ----------
  const par = o => { if (W.ps.length < (movel ? 260 : 520)) W.ps.push({ t: 0, v: 1, vx: 0, vy: 0, g: 0, ar: 1.5, a0: .5, r0: 8, r1: 26, rot: r(0, 6), im: 'po', ...o }); };
  const poeira = (x, y, n, f = 1, im = 'po') => { for (let i = 0; i < n; i++) par({ x: x + r(-9, 9) * f, y: y + r(-8, 8) * f, vx: r(-70, 70) * f, vy: r(-75, 12) * f, v: r(.7, 2.1), a0: r(.35, .75), r0: r(6, 12) * f, r1: r(22, 44) * f, im }); };
  const faisca = (x, y, n) => { for (let i = 0; i < n; i++) par({ x, y, vx: r(-330, 330), vy: r(-400, 90), g: 500, ar: .5, v: r(.3, .9), a0: 1, r0: r(2, 5), r1: 1, im: 'brasa' }); };
  const agua = (x, n = 16) => { for (let i = 0; i < n; i++) par({ x: x + r(-7, 7), y: AGUA, vx: r(-70, 70), vy: r(-300, -90), g: 480, ar: .3, v: r(.5, 1.1), a0: .7, r0: r(3, 7), r1: r(8, 16), im: 'agua' }); som('agua', x); };
  const texto = (x, y, s, cor) => W.textos.push({ x, y, s, cor, t: 0 }); Object.assign(W, { poeira, faisca, texto }); W.vm = () => 1110 * Math.sqrt(W.grav / GRAV); instalarBonus(W, som);

  // ---------- dano ----------
  function cratera(x, y, R) {
    const n = 26, ps = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = R * r(.88, 1.1); ps.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    for (const g of [W.g, W.gd]) {     // fura a frente e também o que se vê atrás da borda
      g.save(); g.globalCompositeOperation = 'source-atop'; const q = g.createRadialGradient(x, y, R * .8, x, y, R * 1.45); q.addColorStop(0, g === W.g ? '#140d08cc' : '#140d0866'); q.addColorStop(.45, '#1d140c77'); q.addColorStop(1, '#1d140c00'); g.fillStyle = q; g.fillRect(x - R * 1.5, y - R * 1.5, R * 3, R * 3); g.restore();
      g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); ps.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.restore();
    }
    const x0 = Math.max(0, x - R | 0), x1 = Math.min(L - 1, x + R | 0), y0 = Math.max(0, y - R | 0), y1 = Math.min(H - 1, y + R | 0); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if ((i - x) ** 2 + (j - y) ** 2 < R * R) W.mask[j * L + i] = 0;
    for (const p of W.pinhos) if (!p.cai && !chao(p.x, p.y + 3)) { p.cai = 1; p.va = r(-.5, .5) || .3; p.vy = -30; }
  }
  function ferir(b, d) { if (!b || b.hp <= 0) return; const an = b.hp / b.max * 7 | 0; b.hp -= d; if (b.hp > 0) { if ((b.hp / b.max * 7 | 0) !== an) b.k.sujo = true; return; } b.k.sujo = true; b.k.cel[b.l * b.k.nc + b.c] = null; W.mudou = true; if (b.mat === 'barril') W.fila.push({ t: .1, x: b.x, y: b.y, R: 62, dano: 60 }); else esfarelar(b.x, b.y, b.mat, 0, 0, b); }
  function esfarelar(x, y, mat, vx, vy, b) { const n = movel ? 2 : 3; for (let i = 0; i < n; i++) W.lascas.push({ x: x + r(-6, 6), y: y + r(-6, 6), vx: vx + r(-60, 60), vy: vy + r(-90, 20), a: r(0, 6), va: r(-7, 7), r: mat === 'pedra' ? r(5, 9) : r(6, 9), mat, im: LASCAS[mat][Math.random() * 10 | 0], t: 0, q: 0 }); poeira(x, y, 2, .7); som(mat === 'aco' ? 'metal' : mat === 'vidro' ? 'vidro' : 'quebra', x, .7); }
  W.explodir = (x, y, { R = 30, dano = 40, fogo = true, bl = 1 }) => {
    cratera(x, y, R * .82); const f = W.forca[W.quem] * (W.quem ? 1 : W.seq); for (const c of [...W.caixas]) if (Math.hypot(c.x - x, c.y - 11 - y) < R * 1.25) W.pegarCaixa(c);
    for (const k of W.cas) for (const b of k.cel) if (b) { const d = Math.hypot(b.x - x, b.y - y); if (d < R * 1.5) ferir(b, dano * 2.4 * bl * f * (1 - d / (R * 1.6))); }
    for (const m of W.maq) if (!m.fora) { const d = Math.hypot(m.x - x, m.y - MEIO - y); if (d < R * 1.7) ferirTorre(m, dano * f * Math.min(1, (1 - d / (R * 1.8)) * 1.4)); }
    for (const l of W.lascas) { const dx = l.x - x, dy = l.y - y, d = Math.hypot(dx, dy); if (d < R * 1.8) { l.vx += dx / (d + 5) * 260; l.vy += dy / (d + 5) * 260 - 90; } }
    if (fogo) { for (let i = 0; i < 20; i++) { const a = r(0, 6.28), v = r(20, 210) * R / 45; par({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ar: 4, v: r(.25, .65), a0: 1, r0: R * r(.4, .7), r1: R * .2, im: 'brasa' }); } faisca(x, y, 22); poeira(x, y, 14, R / 32, 'escuro'); som('explosao', x, R / 50); } else { faisca(x, y, 5); som('baque', x, 1); }
    poeira(x, y, 9, R / 34, chao(x, y + R) ? 'terra' : 'po'); W.tremor = Math.min(14, W.tremor + R * (fogo ? .2 : .12)); W.mudou = true; if (fogo) { W.clarao = { x, y, R: R * 7, t: .42, t0: .42 }; if (W.brasas.length < 14) W.brasas.push({ x, y: y + R * .35, R: R * 1.5, t: 0, v: 3.4 }); for (let i = 0; i < (movel ? 4 : 7); i++) par({ x: x + r(-R, R) * .4, y: y - r(0, R) * .5, vx: r(-14, 14), vy: r(-70, -30), ar: .5, v: r(1.8, 3.2), a0: r(.3, .5), r0: R * .35, r1: R * r(.9, 1.4), im: 'escuro' }); }
  };
  // o que perdeu apoio se solta em pedaços inteiros e desaba
  function apoio() {
    for (const k of W.cas) {
      const { nc, nl, cel } = k, cu = new Int8Array(nc * nl).fill(99); let m = true;
      for (let o = 0; o < cel.length; o++) { const b = cel[o]; if (b && (chao(b.x, b.y + 13) || chao(b.x - 6, b.y + 13) || chao(b.x + 6, b.y + 13))) cu[o] = 0; }
      while (m) { m = false; for (let l = nl - 1; l >= 0; l--) for (let c = 0; c < nc; c++) { const o = l * nc + c; if (!cel[o]) continue; let v = cu[o]; if (l < nl - 1 && cel[o + nc]) v = Math.min(v, cu[o + nc]); if (c && cel[o - 1]) v = Math.min(v, cu[o - 1] + 1); if (c < nc - 1 && cel[o + 1]) v = Math.min(v, cu[o + 1] + 1); if (l && cel[o - nc]) v = Math.min(v, cu[o - nc] + 1); if (v < cu[o]) { cu[o] = v; m = true; } } }
      const vi = new Set(); for (let o = 0; o < cel.length; o++) { if (!cel[o] || cu[o] <= 5 || vi.has(o)) continue; const g = [], p = [o]; vi.add(o); while (p.length) { const q = p.pop(), c = q % nc; g.push(cel[q]); for (const n of [q - nc, q + nc, c ? q - 1 : -1, c < nc - 1 ? q + 1 : -1]) if (n >= 0 && n < cel.length && cel[n] && cu[n] > 5 && !vi.has(n)) { vi.add(n); p.push(n); } }
        const cx = g.reduce((s, b) => s + b.x, 0) / g.length, cy = g.reduce((s, b) => s + b.y, 0) / g.length; let e = 0, d = 0; for (const b of g) for (const s of [-1, 1]) if (cheio(b.x + s * 14, b.y + 16)) s < 0 ? e++ : d++;
        for (const b of g) { cel[b.l * nc + b.c] = null; b.dx = b.x - cx; b.dy = b.y - cy; } k.sujo = true; W.quedas.push({ x: cx, y: cy, vx: 0, vy: 0, a: 0, va: (e - d) * .08 + r(-.16, .16), bs: g }); som('metal', cx, 1); }
    }
  }
  function bater(q) {
    const f = Math.min(1, q.vy / 380); for (const b of q.bs) { const s = Math.sin(q.a), c = Math.cos(q.a), x = q.x + b.dx * c - b.dy * s, y = q.y + b.dx * s + b.dy * c; if (b.mat === 'barril') W.fila.push({ t: .15, x, y, R: 62, dano: 60 }); else esfarelar(x, y, b.mat, q.vx + r(-50, 50), q.vy * .25);
      const a = bloco(x, y + 16); if (a) ferir(a, 34 * f); for (const m of W.maq) if (!m.fora && !m.esm && Math.hypot(m.x - x, m.y - MEIO - y) < 28) { m.esm = .8; ferirTorre(m, 8 + 18 * f); } }
    poeira(q.x, q.y, Math.min(24, 5 + q.bs.length), 1.3); W.tremor = Math.min(14, W.tremor + q.bs.length * .4 * f); som('baque', q.x, 1); W.mudou = true;
  }
  function carimbar(l) { const s = l.r * 2.5; for (const g of [W.g, W.gd]) { g.save(); g.translate(l.x, l.y + 1); g.rotate(l.a); g.drawImage(l.im, -s / 2, -s / 2, s, s); g.restore(); } const R = l.r * .8; for (let j = -R | 0; j <= R; j++) for (let i = -R | 0; i <= R; i++) if (i * i + j * j < R * R) { const x = l.x + i | 0, y = l.y + j | 0; if (x >= 0 && x < L && y >= 0 && y < H) W.mask[y * L + x] = 1; } l.fim = true; }

  // ---------- projéteis ----------
  W.atirar = (x, y, vx, vy, tipo, raio) => { const t = { x, y, vx, vy, tipo, raio, idade: 0, a: 0, rastro: [], furo: 0 }; W.tiros.push(t); return t; };
  W.abrir = t => { if (t.tipo !== 'trio' || t.usou) return; t.fim = true; poeira(t.x, t.y, 5, .6); som('pedra', t.x, 1); for (const k of [-1, 0, 1]) W.atirar(t.x, t.y, t.vx * (1 + k * .13), t.vy + k * 34, 'seixo', 7); };
  function impacto(t) {
    t.fim = true; W.ultimo = { x: t.x, y: t.y }; const e = { pedra: { R: 30, dano: 46, bl: 1.15 }, bomba: { R: 60, dano: 64 }, broca: { R: 42, dano: 58, bl: 1.2 }, trio: { R: 32, dano: 46, fogo: false }, seixo: { R: 27, dano: 36, bl: 1.2 }, quica: { R: 46, dano: 60 }, guiado: { R: 36, dano: 54 }, aereo: { R: 12, dano: 8 }, bombinha: { R: 32, dano: 38 }, robo: { R: 50, dano: 68 }, piche: { R: 22, dano: 18 } }[t.tipo]; if (t.forte) { e.R *= 1.3; e.dano *= 1.6; } W.explodir(t.x, t.y, e);
    if (t.tipo === 'aereo') { const d = Math.sign(t.vx) || 1; W.aviao = { x: t.x - d * 900, d }; som('jato', t.x, 1); for (let i = 0; i < 5; i++) W.fila.push({ t: 1.05 + i * .13, bomba: 1, x: t.x + (i - 2) * 40 * d, d, forte: t.forte }); }
    if (t.tipo === 'piche') som('fogo', t.x, 1); if (t.tipo === 'piche') for (let i = 0; i < 15; i++) W.fogos.push({ x: t.x, y: t.y - 8, vx: r(-170, 170) + t.vx * .12, vy: r(-230, -30), v: r(4, 6.5), solo: false }); W.aoImpacto(t);
  }
  const acerta = (x, y, R) => W.maq.find(m => !m.fora && Math.abs(m.x - x) < 17 + R && y > m.y - 34 - R && y < m.y + R); W.acerta = acerta;
  function guiar(t, h) { const vs = W.armas(1 - W.quem); let m = null, d = 1e9; for (const g of vs) { const q = Math.hypot(g.x - t.x, g.y - MEIO - t.y); if (q < d) { d = q; m = g; } } if (!m || d > 720) return; const v = Math.max(330, Math.hypot(t.vx, t.vy) * .995), a = Math.atan2(t.vy, t.vx), q = Math.atan2(m.y - MEIO - t.y, m.x - t.x), e = Math.atan2(Math.sin(q - a), Math.cos(q - a)), n = a + lim(e, -2.1 * h, 2.1 * h); t.vx = Math.cos(n) * v; t.vy = Math.sin(n) * v - W.grav * h; }
  function quicar(t) { let gx = 0, gy = 0; for (let k = 0; k < 12; k++) { const a = k * .5236, c = Math.cos(a), s = Math.sin(a); if (cheio(t.x + c * 9, t.y + s * 9)) { gx -= c; gy -= s; } } const n = Math.hypot(gx, gy) || 1; gx /= n; gy = gy / n || -1; const vn = t.vx * gx + t.vy * gy; if (vn < 0) { t.vx = (t.vx - vn * gx * 1.58) * .84; t.vy = (t.vy - vn * gy * 1.58) * .84; } let k = 0; while (cheio(t.x, t.y) && k++ < 14) { t.x += gx; t.y += gy; } t.pulos = (t.pulos || 0) + 1; som('metal', t.x, .5); poeira(t.x, t.y, 2, .5); if (t.pulos > 5 || (t.pulos > 1 && Math.hypot(t.vx, t.vy) < 60)) impacto(t); }
  function andarRobo(t, h) {
    t.idade += h; t.vida -= h; t.pe = (t.pe || 0) + h; if (t.vida <= 0) return impacto(t); if (t.y > AGUA) { agua(t.x); t.fim = true; W.aoImpacto(t); return; }
    if (!cheio(t.x, t.y + 9)) { t.vy += W.grav * 1.5 * h; t.y += Math.min(6, t.vy * h); return; } t.vy = 0; const nx = t.x + t.dir * 105 * h; let y = null; for (let k = -15; k <= 13; k++) if (cheio(nx, t.y + 9 + k)) { y = t.y + k; break; }
    if (y != null && cheio(nx + t.dir * 6, t.y - 8)) { t.preso += h; if (t.preso > .5) return impacto(t); } else { t.x = nx; t.y = y ?? t.y; t.preso = Math.max(0, t.preso - h); t.vx = t.dir * 105; if (Math.random() < h * 12) par({ x: t.x - t.dir * 9, y: t.y + 6, v: .5, a0: .3, r0: 3, r1: 9, im: 'terra' }); }
    if (W.armas(1 - W.quem).some(m => Math.hypot(m.x - t.x, m.y - MEIO - t.y) < 30)) impacto(t);
  }
  W.detonar = impacto;
  function voar(t, h) {
    if (t.anda) return andarRobo(t, h);
    t.idade += h; t.vx += W.vento * h; t.vy += W.grav * h * (t.furo ? .25 : 1); if (t.tipo === 'guiado' && t.vy > 0) guiar(t, h); if (t.tipo === 'quica' && t.idade > 7) return impacto(t); const v = Math.hypot(t.vx, t.vy), n = Math.max(1, Math.ceil(v * h / 5)); t.a = t.tipo !== 'seixo' ? Math.atan2(t.vy, t.vx) : t.a + t.vx * h * .012;
    for (let i = 0; i < n && !t.fim; i++) {
      t.x += t.vx * h / n; t.y += t.vy * h / n; W.tocarBonus(t); if (t.y > AGUA + 4) { agua(t.x); t.fim = true; W.ultimo = { x: t.x, y: AGUA }; W.aoImpacto(t); break; } if (t.x < -260 || t.x > L + 260) { t.fim = true; W.aoImpacto(t); break; }
      if (t.idade > .12 && acerta(t.x, t.y, t.raio * .6)) { const g = acerta(t.x, t.y, t.raio * .6); if (g.lado !== W.quem && t.tipo !== 'bombinha' && t.tipo !== 'guiado') { W.res.direto = true; texto(g.x, g.y - 94, 'Na mosca!', '#ffe08a'); } impacto(t); break; }
      if (cheio(t.x, t.y)) {
        if (t.tipo === 'quica') { quicar(t); break; } if (t.tipo === 'robo') { t.anda = 1; t.dir = Math.sign(t.vx) || 1; t.vida = 6; t.preso = 0; t.y -= 4; t.vy = 0; t.a = 0; som('metal', t.x, .6); break; }
        if (t.tipo !== 'broca') { impacto(t); break; }
        if (!t.furo) { t.furo = .001; const q = 330 / v; t.vx *= q; t.vy *= q; som('ranger', t.x, 1); } t.furo += v * h / n; const b = bloco(t.x, t.y); if (b) { ferir(b, 999); t.furo += 45; } if (((t.furo / 9) | 0) !== t.fu) { t.fu = t.furo / 9 | 0; cratera(t.x, t.y, 12); poeira(t.x, t.y, 1, .7, 'terra'); W.tremor = Math.max(W.tremor, 2.5); W.mudou = true; } if (t.furo > 520) { impacto(t); break; }
      } else if (t.furo && ![16, 21, 26].some(q => cheio(t.x + t.vx / Math.hypot(t.vx, t.vy) * q, t.y + t.vy / Math.hypot(t.vx, t.vy) * q))) { impacto(t); break; }
    }
    t.rastro.push(t.x, t.y); if (t.rastro.length > 44) t.rastro.splice(0, 2); if (t.tipo === 'piche' || t.tipo === 'bomba') par({ x: t.x, y: t.y, vy: -20, v: .35, a0: .9, r0: 9, r1: 2, im: 'brasa' }); if (Math.random() < .5) par({ x: t.x, y: t.y, v: .8, a0: .25, r0: 5, r1: 14, im: t.tipo === 'piche' ? 'escuro' : 'claro' });
  }
  // simulação do rival: onde este tiro cairia?
  W.prever = (x, y, vx, vy, alvo) => { const h = .02; let m = 1e9; for (let i = 0; i < 520; i++) { vx += W.vento * h; vy += W.grav * h; const n = Math.ceil(Math.hypot(vx, vy) * h / 9); for (let k = 0; k < n; k++) { x += vx * h / n; y += vy * h / n; m = Math.min(m, Math.hypot(x - alvo.x, y - alvo.y + MEIO)); if (m < 9) return 0; if (y > AGUA) return m + 300; if (cheio(x, y)) return Math.hypot(x - alvo.x, y - alvo.y + MEIO); } } return 9999; };
  W.boca = (m, a = m.a) => ({ x: m.x + m.dir * Math.cos(a) * 44, y: m.y - 22 - Math.sin(a) * 44 });

  W.quieto = () => !W.tiros.length && !W.quedas.length && !W.fila.length && !W.fogos.length && !W.lascas.length && !W.mudou && W.maq.every(m => m.fora || (Math.abs(m.vy) < 1 && !m.dor));
  W.passo = h => {
    for (const b of W.brasas) b.t += h; W.brasas = W.brasas.filter(b => b.t < b.v);
    W.t += h; W.tremor *= Math.exp(-h * 5); if (W.clarao) { W.clarao.t -= h; if (W.clarao.t <= 0) W.clarao = null; }
    for (const t of [...W.tiros]) voar(t, h); W.tiros = W.tiros.filter(t => !t.fim);
    for (const f of [...W.fila]) if ((f.t -= h) <= 0) { W.fila.splice(W.fila.indexOf(f), 1); if (f.bomba) { const t = W.atirar(f.x - f.d * 70, -40, f.d * 80 - W.vento, 380, 'bombinha', 7); t.forte = f.forte; } else W.explodir(f.x, f.y, f); } if (W.aviao && Math.abs((W.aviao.x += W.aviao.d * 780 * h) - MX) > 2800) W.aviao = null; W.passoBonus(h);
    if (W.mudou) { W.mudou = false; apoio(); for (const l of W.lascas) l.q = 0; }
    for (const q of [...W.quedas]) { q.vy += W.grav * 1.5 * h; q.x += q.vx * h; q.y += q.vy * h; q.a += q.va * h; q.va *= 1 + h; const s = Math.sin(q.a), c = Math.cos(q.a); if (q.y > H || q.bs.some(b => cheio(q.x + b.dx * c - b.dy * s, q.y + b.dx * s + b.dy * c + 10))) { W.quedas.splice(W.quedas.indexOf(q), 1); bater(q); } }
    for (const l of W.lascas) {
      l.t += h; l.vy += W.grav * 1.6 * h; const nx = l.x + l.vx * h, ny = l.y + l.vy * h; l.a += l.va * h; if (ny > AGUA) { agua(l.x, 4); l.fim = true; continue; } if (nx < 0 || nx >= L) { l.fim = true; continue; }
      if (cheio(nx, ny + l.r * .6) || cheio(nx + Math.sign(l.vx) * l.r * .6, ny)) { let gx = 0, gy = 0; for (let k = 0; k < 8; k++) { const a = k * .785, c = Math.cos(a), s = Math.sin(a); if (cheio(nx + c * 9, ny + s * 9)) { gx -= c; gy -= s; } } const n = Math.hypot(gx, gy) || 1; gx /= n; gy = gy / n || -1; const vn = l.vx * gx + l.vy * gy; if (vn < 0) { l.vx = (l.vx - vn * gx * 1.28) * .72; l.vy = (l.vy - vn * gy * 1.28) * .72; } l.x += gx * 1.2; l.y += gy * 1.2; l.va = l.vx * .08; if (vn < -170) som('pedra', l.x, .5); if (Math.hypot(l.vx, l.vy) < 34) l.q += h; if (l.q > .16 || l.t > 5) { if (chao(l.x, l.y + l.r + 3)) carimbar(l); else if (l.t > 2.5) l.fim = true; } } else { l.x = nx; l.y = ny; }
    }
    W.lascas = W.lascas.filter(l => !l.fim); if (W.lascas.length > (movel ? 160 : 280)) W.lascas.splice(0, 20);
    for (const f of W.fogos) { f.v -= h; if (!f.solo) { f.vy += W.grav * h; f.x += f.vx * h; f.y += f.vy * h; if (cheio(f.x, f.y)) { f.solo = true; f.b = bloco(f.x, f.y); } if (f.y > AGUA) f.v = 0; } else if (!cheio(f.x, f.y + 1)) f.solo = false; if (Math.random() < h * 16) par({ x: f.x + r(-4, 4), y: f.y - 3, vy: r(-70, -30), v: r(.3, .7), a0: .95, r0: r(7, 13), r1: 2, im: 'brasa' }); if (Math.random() < h * 1.5) par({ x: f.x, y: f.y - 14, vy: -40, vx: W.vento * .4, v: 1.7, a0: .35, r0: 7, r1: 24, im: 'escuro' });
      const b = f.solo && bloco(f.x, f.y + 2); if (b) ferir(b, h * (b.mat === 'pedra' ? 4 : 22)); for (const m of W.maq) if (!m.fora && Math.hypot(m.x - f.x, m.y - 10 - f.y) < 24) { m.fg = (m.fg || 0) + h; if (m.fg > .5) { m.fg = 0; ferirTorre(m, 5); } } } W.fogos = W.fogos.filter(f => f.v > 0);
    for (const m of W.maq) {
      if (m.fora) continue; m.ve += (m.hp - m.ve) * Math.min(1, h * 5); m.dor = Math.max(0, m.dor - h); m.esm = Math.max(0, (m.esm || 0) - h); m.a += (m.alvo - m.a) * Math.min(1, h * 9); if (m.t >= 0) { m.t += h; if (m.t > .06 && m.solta) { const f = m.solta; m.solta = null; f(); } if (m.t > 1.2) m.t = -1; }
      if (m.y > AGUA + 6) { agua(m.x); ferirTorre(m, 9999); continue; }
      if (!cheio(m.x, m.y + 1) && !cheio(m.x - 15, m.y + 1) && !cheio(m.x + 15, m.y + 1)) { m.vy += W.grav * 1.5 * h; m.y += m.vy * h; m.queda += m.vy * h; }
      else if (m.vy) { m.vy = 0; if (m.queda > 14) { poeira(m.x, m.y, 8, 1); som('metal', m.x, 1); ferirTorre(m, (m.queda - 10) * .8); } m.queda = 0; }
      if (m.hp < 45 && Math.random() < h * 5) par({ x: m.x, y: m.y - 24, vy: -34, v: 1.4, a0: .4, r0: 5, r1: 17, im: 'escuro' });
    }
    for (const p of W.pinhos) if (p.cai) { p.vy += W.grav * h; p.y += p.vy * h; p.a += p.va * h; p.va *= 1 + h; } W.pinhos = W.pinhos.filter(p => p.y < H + 60);
    for (const p of W.ps) { p.t += h; const k = Math.exp(-p.ar * h); p.vx = p.vx * k + W.vento * .25 * h; p.vy = p.vy * k + p.g * h; p.x += p.vx * h; p.y += p.vy * h; } W.ps = W.ps.filter(p => p.t < p.v);
    for (const t of W.textos) { t.t += h; t.y -= 34 * h; } W.textos = W.textos.filter(t => t.t < 1.4);
  };
  return W;
}
