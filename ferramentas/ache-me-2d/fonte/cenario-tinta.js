/* ====================================================================
   O ATELIÊ DE TINTA — gravura em nanquim (só preto, branco e hachura)
   Convenção de z: z = y da base do desenho. Céu e fundo distante usam z baixos.
   Todo desenho passa pelos "pincéis" de nanquim abaixo (traço levemente tremido,
   determinístico, hachura, pontilhado), inclusive os 20 objetos escondidos.
   ==================================================================== */
const K = '#16130f', PAP = '#f4f0e6';
const fr = v => v - Math.floor(v), hs = (x, y) => fr(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453);
const PI = Math.PI;

/* ---------- pincéis de nanquim ---------- */
function wob(g, pts, fechado, a) {
  if (a == null) a = 1;
  const n = pts.length; let ini = true;
  const pt = (x, y) => { const ox = (hs(x, y) - .5) * a, oy = (hs(y + .37, x - .71) - .5) * a; if (ini) { g.moveTo(x + ox, y + oy); ini = false; } else g.lineTo(x + ox, y + oy); };
  for (let i = 0; i < n; i++) {
    const p = pts[i]; pt(p[0], p[1]);
    if (i === n - 1 && !fechado) break;
    const q = pts[(i + 1) % n], d = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.floor(d / 18);
    for (let j = 1; j <= k; j++) { const t = j / (k + 1); pt(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t); }
  }
  if (fechado) g.closePath();
}
function eP(cx, cy, rx, ry, rot, a0, a1) {
  const cheio = a0 == null; if (cheio) { a0 = 0; a1 = TAU; }
  const c = Math.cos(rot || 0), s = Math.sin(rot || 0), n = clamp(Math.round((rx + ry) * Math.abs(a1 - a0) / 9), 6, 72), o = [];
  for (let i = 0; i < (cheio ? n : n + 1); i++) { const t = a0 + (a1 - a0) * i / n, x = Math.cos(t) * rx, y = Math.sin(t) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c]); }
  return o;
}
function crv(p, n, fech) {
  n = n || 6; const o = [], m = p.length, lim = fech ? m : m - 1;
  for (let i = 0; i < lim; i++) {
    const p0 = p[fech ? (i - 1 + m) % m : Math.max(0, i - 1)], p1 = p[i], p2 = p[(i + 1) % m], p3 = p[fech ? (i + 2) % m : Math.min(m - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t, f = k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      o.push([f(0), f(1)]);
    }
  }
  if (!fech) o.push(p[m - 1]); return o;
}
function tr(g, lw, f, eo) {
  if (f !== 0) { g.fillStyle = f || PAP; g.fill(eo ? 'evenodd' : 'nonzero'); }
  if (lw) { g.lineWidth = lw; g.strokeStyle = K; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
}
function R(g, x, y, w, h, lw, f) { g.beginPath(); wob(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, .8); tr(g, lw, f); }
function E(g, cx, cy, rx, ry, lw, f, rot) { g.beginPath(); wob(g, eP(cx, cy, rx, ry, rot), true, Math.min(.9, (rx + ry) * .03)); tr(g, lw, f); }
function PG(g, pts, lw, f, a) { g.beginPath(); wob(g, pts, true, a == null ? .8 : a); tr(g, lw, f); }
function PL(g, pts, lw, a) { g.beginPath(); wob(g, pts, false, a == null ? .8 : a); g.lineWidth = lw; g.strokeStyle = K; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
const L = (g, x1, y1, x2, y2, lw) => PL(g, [[x1, y1], [x2, y2]], lw);
const CL = (g, pts, lw, a) => PL(g, crv(pts), lw, a == null ? .35 : a);
function CF(g, pts, lw, f) { g.beginPath(); wob(g, crv(pts, 6, true), true, .35); tr(g, lw, f); }
const AR = (g, cx, cy, rx, ry, a0, a1, lw, rot) => PL(g, eP(cx, cy, rx, ry, rot, a0, a1), lw, .4);
function anel(g, cx, cy, r1, r2, lw, f, ry1, ry2) { g.beginPath(); wob(g, eP(cx, cy, r1, ry1 || r1), true, .4); wob(g, eP(cx, cy, r2, ry2 || r2).reverse(), true, .3); tr(g, lw, f, true); }
function capP(x1, y1, x2, y2, r, r2) { const a = Math.atan2(y2 - y1, x2 - x1), o = []; if (r2 == null) r2 = r; for (let i = 0; i <= 8; i++) { const t = a - PI / 2 + i / 8 * PI; o.push([x2 + Math.cos(t) * r2, y2 + Math.sin(t) * r2]); } for (let i = 0; i <= 8; i++) { const t = a + PI / 2 + i / 8 * PI; o.push([x1 + Math.cos(t) * r, y1 + Math.sin(t) * r]); } return o; }
const cap = (g, x1, y1, x2, y2, r, lw, f, r2) => PG(g, capP(x1, y1, x2, y2, r, r2), lw, f, .4);

/* hachura: linhas paralelas recortadas por um caminho */
function hach(g, path, x0, y0, x1, y1, ang, gap, lw) {
  g.save(); g.beginPath(); path(g); g.clip(); g.beginPath();
  const c = Math.cos(ang), s = Math.sin(ang), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2 + 1;
  for (let d = -r; d <= r; d += gap) { const j = (hs(d + cx, cy) - .5) * gap * .4, px = cx - s * (d + j), py = cy + c * (d + j); g.moveTo(px - c * r, py - s * r); g.lineTo(px + c * r, py + s * r); }
  g.strokeStyle = K; g.lineWidth = lw || .9; g.lineCap = 'butt'; g.stroke(); g.restore();
}
const pR = (x, y, w, h) => g => g.rect(x, y, w, h);
const pE = (cx, cy, rx, ry, rot) => g => g.ellipse(cx, cy, rx, ry, rot || 0, 0, TAU);
const pP = pts => g => { g.moveTo(pts[0][0], pts[0][1]); for (const q of pts) g.lineTo(q[0], q[1]); g.closePath(); };
const hR = (g, x, y, w, h, ang, gap, lw) => hach(g, pR(x, y, w, h), x, y, x + w, y + h, ang, gap, lw);
const hE = (g, cx, cy, rx, ry, ang, gap, lw) => hach(g, pE(cx, cy, rx, ry), cx - rx, cy - ry, cx + rx, cy + ry, ang, gap, lw);
function hP(g, pts, ang, gap, lw) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } hach(g, pP(pts), a, b, c, d, ang, gap, lw); }
const xR = (g, x, y, w, h, gap, lw) => { hR(g, x, y, w, h, .75, gap, lw); hR(g, x, y, w, h, -.75, gap * 1.15, lw); };
const xE = (g, cx, cy, rx, ry, gap, lw) => { hE(g, cx, cy, rx, ry, .75, gap, lw); hE(g, cx, cy, rx, ry, -.75, gap * 1.15, lw); };
/* desenha fn só dentro do caminho */
function dentro(g, path, fn) { g.save(); g.beginPath(); path(g); g.clip(); fn(); g.restore(); }
/* pontilhado */
function pont(g, path, x0, y0, x1, y1, n, seed, r) {
  g.save(); if (path) { g.beginPath(); path(g); g.clip(); }
  const Q = rnd(seed); g.beginPath();
  for (let i = 0; i < n; i++) { const x = x0 + Q() * (x1 - x0), y = y0 + Q() * (y1 - y0), q = (r || .9) * (.6 + Q() * .7); g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); }
  g.fillStyle = K; g.fill(); g.restore();
}
/* sombra de contato hachurada */
const somb = (g, cx, cy, rx, ry, gap) => hE(g, cx, cy, rx, ry || rx * .22, 0, gap || 2.6, .8);
/* tijolos insinuados em manchas */
function tijolos(g, x, y, w, h, bw, bh, lw, dens, seed) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.beginPath();
  for (let r = 0, yy = y; yy < y + h; r++, yy += bh) {
    const off = (r % 2) * bw / 2;
    for (let xx = x - off; xx < x + w; xx += bw) {
      const pa = hs(Math.floor((xx - x) / (bw * 2.2)) + seed, Math.floor((yy - y) / (bh * 3.3)) + seed * .3), borda = (xx - x < bw * 1.5 || x + w - xx < bw * 2.5) ? .35 : 0;
      if (pa > dens + borda) continue;
      g.moveTo(xx + 1, yy); g.lineTo(xx + bw - 1, yy); g.moveTo(xx + bw, yy + 1); g.lineTo(xx + bw, yy + bh - 1);
    }
  }
  g.strokeStyle = K; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); g.restore();
}
/* telhas em escama */
function telhas(g, path, x0, y0, x1, y1, sw, sh, lw) {
  g.save(); g.beginPath(); path(g); g.clip(); g.beginPath();
  for (let r = 0, yy = y0; yy < y1 + sh; r++, yy += sh) { const off = (r % 2) * sw / 2; for (let xx = x0 - sw - off; xx < x1 + sw; xx += sw) { g.moveTo(xx + sw, yy); g.arc(xx + sw / 2, yy, sw / 2, 0, PI); } }
  g.strokeStyle = K; g.lineWidth = lw || 1; g.stroke(); g.restore();
}
/* tábuas de madeira com veios */
function madeira(g, x, y, w, h, vert, lw, seed) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.beginPath();
  const Q = rnd(seed || 5), n = Math.max(2, Math.round((vert ? w : h) / 16));
  for (let i = 1; i < n; i++) { const t = i / n; if (vert) { const xx = x + w * t; g.moveTo(xx, y); g.lineTo(xx + (Q() - .5) * 1.5, y + h); } else { const yy = y + h * t; g.moveTo(x, yy); g.lineTo(x + w, yy + (Q() - .5) * 1.5); } }
  g.strokeStyle = K; g.lineWidth = lw || 1.1; g.stroke(); g.beginPath();
  for (let i = 0; i < n * 2; i++) { // veios
    if (vert) { const xx = x + Q() * w, yy = y + Q() * h, l = 8 + Q() * 22; g.moveTo(xx, yy); g.quadraticCurveTo(xx + 2, yy + l / 2, xx, yy + l); }
    else { const xx = x + Q() * w, yy = y + Q() * h, l = 8 + Q() * 22; g.moveTo(xx, yy); g.quadraticCurveTo(xx + l / 2, yy + 2, xx + l, yy); }
  }
  g.lineWidth = (lw || 1.1) * .55; g.stroke(); g.restore();
}
function texto(g, t, x, y, px, al, rot, estilo) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.font = (estilo || 'italic 700') + ' ' + px + 'px Georgia, "Times New Roman", serif'; g.textAlign = al || 'center'; g.textBaseline = 'middle'; g.fillStyle = K; g.fillText(t, 0, 0); g.restore(); }
function rebites(g, x0, y0, x1, y1, n, r) { g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), y = lerp(y0, y1, t); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fillStyle = PAP; g.fill(); g.lineWidth = .9; g.strokeStyle = K; g.stroke(); }

/* ---------- formas compostas ---------- */
function engr(g, cx, cy, r, n, lw, rot, furos) {
  const pts = []; rot = rot || 0;
  for (let i = 0; i < n * 4; i++) { const a = rot + i / (n * 4) * TAU, rr = (i % 4 < 2) ? r : r * .84; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  PG(g, pts, lw, PAP, .4);
  dentro(g, pP(pts), () => hE(g, cx + r * .45, cy + r * .45, r * .95, r * .95, .8, Math.max(2, r * .07), lw * .35));
  E(g, cx, cy, r * .66, r * .66, lw * .55, 0);
  const nf = furos == null ? (r > 26 ? 5 : 0) : furos;
  for (let i = 0; i < nf; i++) { const a = rot + i / nf * TAU; E(g, cx + Math.cos(a) * r * .42, cy + Math.sin(a) * r * .42, r * .13, r * .13, lw * .5, K); }
  E(g, cx, cy, r * .2, r * .2, lw * .6, PAP); E(g, cx, cy, r * .07, r * .07, 0, K);
}
function nuvem(g, cx, cy, w, h, seed, lw, sombra) {
  const Q = rnd(seed), cs = [], n = Math.max(5, Math.round(w / (h * .45)));
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = cx - w / 2 + w * t, ar = Math.sin(t * PI); cs.push([x, cy - ar * h * (.25 + Q() * .2), h * (.22 + .28 * ar) * (.85 + Q() * .3)]); }
  cs.push([cx, cy + h * .05, Math.min(w * .3, h * .45)]);
  const path = gg => { for (const [x, y, r] of cs) { gg.moveTo(x + r, y); gg.ellipse(x, y, r, r * .85, 0, 0, TAU); } gg.moveTo(cx + w * .48, cy + h * .1); gg.ellipse(cx, cy + h * .1, w * .48, h * .18, 0, 0, TAU); };
  g.beginPath(); path(g); g.lineWidth = (lw || 2) * 2; g.strokeStyle = K; g.lineJoin = 'round'; g.stroke(); g.fillStyle = PAP; g.fill();
  if (sombra !== false) dentro(g, path, () => { hR(g, cx - w * .6, cy - h * .05, w * 1.2, h * .6, 0, 3.2, .75); hR(g, cx - w * .6, cy + h * .12, w * 1.2, h * .4, 0, 2.2, .75); });
  // volutas internas
  for (let i = 1; i < cs.length - 2; i += 2) { const [x, y, r] = cs[i]; AR(g, x - r * .2, y + r * .2, r * .6, r * .5, PI * 1.1, PI * 1.6, (lw || 2) * .45); }
}
function folhagem(g, cx, cy, w, h, seed, lw, dens) {
  const Q = rnd(seed), cs = [];
  for (let i = 0; i < 14; i++) { const a = Q() * TAU, d = Math.sqrt(Q()) * .7; cs.push([cx + Math.cos(a) * d * w * .5, cy + Math.sin(a) * d * h * .5, (.2 + Q() * .14) * Math.min(w, h)]); }
  cs.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of cs) {
    const nb = 7 + Math.floor(Q() * 4), fase = Q() * 3, pts = [];
    for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, rr = r * (.86 + .16 * Math.abs(Math.sin(a * nb / 2 + fase))); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .82]); }
    g.beginPath(); wob(g, pts, true, .3); tr(g, lw, PAP);
    dentro(g, pP(pts), () => { hE(g, x + r * .5, y + r * .45, r * .85, r * .7, .9, dens || 3, .8); hE(g, x + r * .7, y + r * .65, r * .6, r * .45, -.6, (dens || 3) * 1.2, .7); });
    // folhinhas em "v"
    g.beginPath(); for (let k = 0; k < 7; k++) { const a = Q() * TAU, d = Q() * r * .6, fx = x + Math.cos(a) * d - r * .15, fy = y + Math.sin(a) * d * .7 - r * .15; g.moveTo(fx - 4, fy - 3); g.quadraticCurveTo(fx - 1, fy + 1, fx, fy + 2); g.quadraticCurveTo(fx + 1, fy + 1, fx + 4, fy - 3); }
    g.lineWidth = lw * .45; g.strokeStyle = K; g.stroke();
  }
}

/* ---------- cabeças e corpos dos bichos ---------- */
function olho(g, x, y, r) { E(g, x, y, r, r * 1.1, 0, K); E(g, x - r * .3, y - r * .35, r * .32, r * .32, 0, PAP); }
function cab(g, x, y, r, t, o) {
  o = o || {}; const lw = Math.max(1.4, r * .075);
  if (t === 'urso' || t === 'rato') {
    const er = t === 'urso' ? r * .32 : r * .5, ex = t === 'urso' ? r * .72 : r * .82, ey = t === 'urso' ? -r * .72 : -r * .55;
    for (const sg of [-1, 1]) { E(g, x + sg * ex, y + ey, er, er, lw); hE(g, x + sg * ex, y + ey + er * .1, er * .55, er * .55, .7, Math.max(1.6, r * .06), lw * .4); E(g, x + sg * ex, y + ey + er * .1, er * .55, er * .55, lw * .5, 0); }
  }
  if (t === 'coelho') for (const sg of [-1, 1]) {
    const bx = x + sg * r * .35, by = y - r * .6, tx = x + sg * r * (.55 + (o.orelha || 0) * (sg > 0 ? 1 : .2)), ty = y - r * 2.2 + (sg > 0 && o.dobra ? r * .6 : 0);
    cap(g, bx, by, tx, ty, r * .2, lw, PAP, r * .23); cap(g, bx, by - r * .1, tx, ty + r * .12, r * .08, lw * .5, 0, r * .1);
    dentro(g, pP(capP(bx, by - r * .1, tx, ty + r * .12, r * .08, r * .1)), () => hR(g, Math.min(bx, tx) - r, ty - r, Math.abs(tx - bx) + r * 2, by - ty + r * 2, 1.2, Math.max(1.5, r * .05), lw * .35));
  }
  if (t === 'gato' || t === 'raposa') for (const sg of [-1, 1]) {
    const big = t === 'raposa';
    const tri = [[x + sg * r * .2, y - r * .7], [x + sg * r * (big ? .9 : .78), y - r * (big ? 1.6 : 1.32)], [x + sg * r * .9, y - r * .3]];
    PG(g, tri, lw); hP(g, [[x + sg * r * .38, y - r * .62], [x + sg * r * (big ? .84 : .74), y - r * (big ? 1.4 : 1.15)], [x + sg * r * .8, y - r * .45]], .9, Math.max(1.5, r * .05), lw * .4);
  }
  if (t === 'coruja') for (const sg of [-1, 1]) PG(g, [[x + sg * r * .5, y - r * .7], [x + sg * r * 1.0, y - r * 1.15], [x + sg * r * .95, y - r * .45]], lw);
  // cabeça
  if (t === 'raposa') {
    const hd = [[x - r, y - r * .25], [x - r * .65, y - r * .85], [x + r * .65, y - r * .85], [x + r, y - r * .25], [x + r * .5, y + r * .45], [x, y + r * .95], [x - r * .5, y + r * .45]];
    CF(g, hd, lw); dentro(g, pP(crv(hd, 6, true)), () => hR(g, x - r, y - r, r * 2, r * 2, .55, Math.max(1.8, r * .06), lw * .4));
    CF(g, [[x - r * .78, y + r * .02], [x - r * .2, y + r * .12], [x, y - r * .05], [x + r * .2, y + r * .12], [x + r * .78, y + r * .02], [x + r * .3, y + r * .55], [x, y + r * .9], [x - r * .3, y + r * .55]], lw * .6);
  } else if (t === 'coruja') {
    E(g, x, y, r * 1.08, r * .92, lw); dentro(g, pE(x, y, r * 1.08, r * .92), () => hR(g, x - r * 1.1, y - r, r * 2.2, r * 2, -.5, Math.max(1.8, r * .07), lw * .4));
    for (const sg of [-1, 1]) { E(g, x + sg * r * .45, y - r * .05, r * .42, r * .42, lw * .7); E(g, x + sg * r * .45, y - r * .05, r * .3, r * .3, lw * .4, 0); }
  } else if (t === 'sapo') {
    E(g, x, y, r * 1.2, r * .78, lw); dentro(g, pE(x, y, r * 1.2, r * .78), () => pont(g, null, x - r * 1.2, y - r, x + r * 1.2, y + r * .2, Math.round(r * 1.2), Math.round(x), r * .03 + .5));
    for (const sg of [-1, 1]) { E(g, x + sg * r * .55, y - r * .62, r * .36, r * .32, lw); }
  } else if (t === 'girafa') {
    CF(g, [[x - r * .5, y - r * .5], [x + r * .4, y - r * .6], [x + r * 1.3, y - r * .2], [x + r * 1.5, y + r * .2], [x + r * 1.1, y + r * .45], [x - r * .3, y + r * .5], [x - r * .65, y]], lw);
  } else E(g, x, y, r, r * .92, lw);
  if (t === 'cao') for (const sg of [-1, 1]) { CF(g, [[x + sg * r * .6, y - r * .75], [x + sg * r * 1.1, y - r * .4], [x + sg * r * 1.05, y + r * .45], [x + sg * r * .8, y + r * .55], [x + sg * r * .65, y - r * .2]], lw); dentro(g, pE(x + sg * r * .85, y, r * .4, r * .7), () => hR(g, x + sg * r * .85 - r * .4, y - r * .8, r * .8, r * 1.5, 1.1, Math.max(1.6, r * .05), lw * .45)); }
  if (t === 'urso') { // pelagem
    g.beginPath(); for (let i = 0; i < 9; i++) { const a = .2 + i * .19, px = x + Math.cos(a) * r * .96, py = y + Math.sin(a) * r * .88; g.moveTo(px, py); g.lineTo(px - Math.cos(a) * r * .12, py - Math.sin(a) * r * .1); }
    g.lineWidth = lw * .5; g.strokeStyle = K; g.stroke();
  }
  // rosto
  if (t === 'coruja') { olho(g, x - r * .45, y - r * .05, r * .14); olho(g, x + r * .45, y - r * .05, r * .14); PG(g, [[x - r * .1, y + r * .15], [x + r * .1, y + r * .15], [x, y + r * .42]], lw * .7, K); return; }
  if (t === 'sapo') { olho(g, x - r * .55, y - r * .62, r * .15); olho(g, x + r * .55, y - r * .62, r * .15); AR(g, x, y - r * .05, r * .8, r * .4, .25, PI - .25, lw * .8); return; }
  if (t === 'girafa') { olho(g, x + r * .1, y - r * .15, r * .13); E(g, x + r * 1.25, y + r * .05, r * .08, r * .05, 0, K); AR(g, x + r * .9, y + r * .15, r * .4, r * .2, .3, 1.6, lw * .6);
    for (const [ox, oy] of [[-r * .25, -r * .5], [r * .05, -r * .55]]) { L(g, x + ox, y + oy, x + ox - r * .1, y + oy - r * .45, lw); E(g, x + ox - r * .1, y + oy - r * .5, r * .1, r * .1, lw * .6, K); }
    CF(g, [[x - r * .55, y - r * .35], [x - r * 1.05, y - r * .6], [x - r * .95, y - r * .25]], lw * .7); return; }
  const ey = y - r * .12, ex = r * .36;
  if (o.oculos) { anel(g, x - ex, ey, r * .24, r * .19, lw * .5); anel(g, x + ex, ey, r * .24, r * .19, lw * .5); L(g, x - ex + r * .2, ey, x + ex - r * .2, ey, lw * .6); }
  olho(g, x - ex, ey, r * .1); olho(g, x + ex, ey, r * .1);
  if (o.monoculo) { E(g, x + ex, ey, r * .22, r * .22, lw * .7, 0); CL(g, [[x + ex + r * .2, ey + r * .1], [x + ex + r * .35, ey + r * .6], [x + ex + r * .2, ey + r * 1.1]], lw * .4); }
  const fo = t === 'raposa' ? .45 : t === 'rato' ? .25 : .3;
  if (t === 'urso' || t === 'cao') { E(g, x, y + r * .32, r * .42, r * .3, lw * .7); }
  E(g, x, y + r * fo - (t === 'urso' || t === 'cao' ? r * .1 : 0), r * (t === 'rato' ? .12 : .15), r * .1, 0, K);
  const my = y + r * fo + r * .12; AR(g, x - r * .1, my, r * .1, r * .08, .2, PI - .2, lw * .6); AR(g, x + r * .1, my, r * .1, r * .08, .2, PI - .2, lw * .6);
  if (t === 'gato' || t === 'coelho' || t === 'rato' || t === 'raposa') { g.beginPath(); for (const sg of [-1, 1]) for (let k = -1; k <= 1; k++) { g.moveTo(x + sg * r * .25, y + r * (fo + .02 + k * .06)); g.lineTo(x + sg * r * .95, y + r * (fo - .05 + k * .16)); } g.lineWidth = lw * .35; g.strokeStyle = K; g.stroke(); }
  if (o.boc) AR(g, x, my + r * .05, r * .18, r * .14, .1, PI - .1, lw * .6);
}
/* figura em pé: x,y = pés; s = escala (altura ~ 220*s) */
function figura(g, x, y, s, o) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const lw = 2.6, ro = o.roupa || 'macacao', m1 = o.m1 || [-46, -78], m2 = o.m2 || [46, -78];
  // pernas e sapatos
  for (const sg of [-1, 1]) { cap(g, sg * 13, -78, sg * 15, -14, 11, lw); }
  if (ro === 'macacao') dentro(g, gg => { gg.rect(-30, -80, 60, 70); }, () => hR(g, -30, -80, 60, 70, .9, 3, .8));
  for (const sg of [-1, 1]) { E(g, sg * 19, -7, 17, 8.5, lw, K); AR(g, sg * 15, -10, 9, 3, PI * 1.1, PI * 1.6, 1.2); }
  // tronco
  const tor = [[-30, -76], [-35, -112], [-27, -142], [27, -142], [35, -112], [30, -76]];
  if (ro === 'casaco') {
    const cs = [[-36, -40], [-37, -112], [-27, -144], [27, -144], [37, -112], [36, -40], [4, -46], [-4, -46]];
    PG(g, cs, lw); dentro(g, pP(cs), () => { hR(g, -40, -150, 80, 112, .75, 2.6, .8); hR(g, -40, -150, 80, 112, -.75, 3.2, .7); });
    PG(g, [[-12, -144], [12, -144], [0, -100]], lw * .7); L(g, 0, -100, -4, -46, lw * .6); L(g, -12, -144, -18, -110, lw * .6); L(g, 12, -144, 18, -110, lw * .6);
    PG(g, [[-9, -138], [0, -133], [9, -138], [9, -128], [0, -133], [-9, -128]], 1, K);
    for (const yy of [-92, -74, -56]) E(g, 7, yy, 2.6, 2.6, 1, PAP);
  } else if (ro === 'bata') {
    const cs = [[-40, -50], [-36, -112], [-27, -144], [27, -144], [36, -112], [40, -50]];
    PG(g, cs, lw); CL(g, [[-20, -120], [-24, -85], [-28, -52]], 1.1); CL(g, [[6, -110], [10, -80], [12, -52]], 1.1); CL(g, [[24, -112], [30, -80], [33, -52]], 1.1);
    dentro(g, pP(cs), () => hR(g, 14, -144, 30, 100, 1.2, 3.2, .8));
    PG(g, [[-20, -146], [20, -146], [14, -132], [0, -126], [-14, -132]], lw * .7); CF(g, [[0, -128], [8, -112], [2, -98], [-6, -112]], lw * .6, K);
    for (const [px, py] of [[-22, -70], [-10, -64], [20, -90]]) E(g, px, py, 3.5, 2.5, 0, K);
  } else if (ro === 'colete') {
    PG(g, tor, lw); hR(g, -26, -142, 52, 10, 0, 3, .7);
    const v = [[-30, -78], [-33, -112], [-24, -138], [-6, -110], [0, -80], [6, -110], [24, -138], [33, -112], [30, -78]];
    PG(g, v, lw * .8); dentro(g, pP(v), () => xR(g, -36, -140, 72, 64, 2.8, .7));
    for (const yy of [-104, -92, -82]) E(g, 0, yy, 2.2, 2.2, .8, PAP);
    CL(g, [[-20, -100], [-8, -94], [-14, -86]], 1.2);
  } else {
    PG(g, tor, lw); dentro(g, pP(tor), () => hR(g, -40, -150, 80, 80, 0, 7, 2.4));
    const bib = [[-20, -124], [20, -124], [24, -74], [-24, -74]]; PG(g, bib, lw * .8); dentro(g, pP(bib), () => hR(g, -26, -126, 52, 54, .9, 3, .8));
    R(g, -9, -114, 18, 14, 1.4); L(g, -20, -124, -26, -140, 4); L(g, 20, -124, 26, -140, 4); E(g, -18, -122, 2.6, 2.6, 1, PAP); E(g, 18, -122, 2.6, 2.6, 1, PAP);
  }
  if (o.antesMao) o.antesMao(g);
  // braços
  for (const [sg, m] of [[-1, m1], [1, m2]]) {
    const sx = sg * 29, sy = -132, mx = (sx + m[0]) / 2 + sg * 12, my = (sy + m[1]) / 2 + 8;
    cap(g, sx, sy, mx, my, 10, lw, ro === 'casaco' ? PAP : PAP); cap(g, mx, my, m[0], m[1], 9, lw);
    if (ro === 'casaco') { dentro(g, pP(capP(sx, sy, mx, my, 10)), () => xR(g, Math.min(sx, mx) - 12, Math.min(sy, my) - 12, Math.abs(mx - sx) + 24, Math.abs(my - sy) + 24, 2.6, .7)); dentro(g, pP(capP(mx, my, m[0], m[1], 9)), () => hR(g, Math.min(mx, m[0]) - 12, Math.min(my, m[1]) - 12, Math.abs(mx - m[0]) + 24, Math.abs(my - m[1]) + 24, .75, 2.6, .7)); }
    if (ro === 'macacao') dentro(g, pP(capP(sx, sy, mx, my, 10)), () => hR(g, Math.min(sx, mx) - 12, Math.min(sy, my) - 12, Math.abs(mx - sx) + 24, Math.abs(my - sy) + 24, 0, 7, 2.2));
  }
  if (o.objeto) o.objeto(g);
  for (const m of [m1, m2]) E(g, m[0], m[1], 9.5, 9, lw);
  // cabeça
  const tp = o.cab || 'urso';
  cab(g, 0, -176, 36, tp, o);
  if (o.chapeu === 'cartola') { R(g, -22, -262, 44, 52, lw, K); E(g, 0, -210, 38, 7, lw, K); R(g, -22, -222, 44, 8, 1, PAP); }
  if (o.chapeu === 'boina') { CF(g, [[-40, -196], [-30, -222], [10, -230], [44, -214], [38, -198]], lw); dentro(g, pP(crv([[-40, -196], [-30, -222], [10, -230], [44, -214], [38, -198]], 6, true)), () => xR(g, -45, -235, 90, 40, 2.6, .7)); L(g, 4, -230, 6, -238, 2.6); }
  if (o.chapeu === 'bone') { CF(g, [[-32, -198], [-26, -222], [20, -222], [32, -200]], lw); PG(g, [[18, -202], [52, -196], [48, -190], [20, -194]], lw, K); }
  if (o.goggles) { L(g, -36, -200, 36, -200, 5); for (const sg of [-1, 1]) { E(g, sg * 14, -202, 12, 10, lw, PAP); E(g, sg * 14, -202, 8, 6.5, 1.2, 0); AR(g, sg * 14 - 2, -204, 5, 3.5, PI * 1.1, PI * 1.6, 1); } }
  if (o.cachecol) { CF(g, [[-26, -146], [26, -146], [24, -136], [-24, -136]], lw * .8); hR(g, -26, -146, 52, 10, PI / 2, 6, 2.4); cap(g, 16, -140, 22, -104, 6, lw * .8); }
  g.restore();
}

/* ---------- miudezas (decoys e entulho), base local em y=0 ---------- */
const MIU = {
  livro(g, s) { const w = 34 + s * 14, h = 9 + s * 3; R(g, -w / 2, -h, w, h, 2); L(g, -w / 2 + 3, -h + 2.5, w / 2 - 2, -h + 2.5, .7); L(g, -w / 2 + 3, -3, w / 2 - 2, -3, .7); if (s > .5) hR(g, -w / 2, -h, 7, h, PI / 2, 2.4, .8); else R(g, -w / 2 + 5, -h, 3, h, 0, K); },
  pilha(g, s) { const Q = rnd(Math.round(s * 999)); let y = 0; for (let i = 0; i < 3 + Math.floor(s * 4); i++) { const w = 38 + Q() * 22, h = 8 + Q() * 5, x = (Q() - .5) * 10; R(g, x - w / 2, y - h, w, h, 1.8); if (Q() < .5) hR(g, x - w / 2, y - h, w, h, PI / 2, 2.6, .7); else { L(g, x - w / 2 + 4, y - h + 2, x - w / 2 + 4, y - 2, 1.4); L(g, x + w / 2 - 6, y - h + 2, x + w / 2 - 6, y - 2, 1.4); } y -= h; } },
  garrafa(g, s) { const p = [[-9, 0], [-9, -26], [-4, -34], [-3, -46], [3, -46], [4, -34], [9, -26], [9, 0]]; PG(g, p, 1.8); if (s > .5) dentro(g, pP(p), () => hR(g, 2, -46, 10, 46, PI / 2, 2.2, .7)); R(g, -9, -22, 18, 11, 1.2); R(g, -3.5, -50, 7, 5, 1.2, K); },
  frasco(g) { E(g, 0, -12, 13, 12, 1.8); R(g, -4, -32, 8, 10, 1.6); L(g, -6, -32, 6, -32, 2.4); dentro(g, pE(0, -12, 13, 12), () => hR(g, -14, -10, 28, 12, 0, 2.2, .7)); AR(g, -4, -15, 6, 6, PI * 1.1, PI * 1.5, 1.2); },
  pote(g, s) { R(g, -13, -30, 26, 30, 1.8); R(g, -15, -36, 30, 7, 1.6, K); R(g, -9, -22, 18, 12, 1); if (s > .5) hR(g, 4, -30, 9, 30, PI / 2, 2.4, .7); else pont(g, pR(-13, -10, 26, 10), -13, -10, 13, 0, 18, 7, .7); },
  caneca(g) { anel(g, 13, -12, 8, 4, 1.6); R(g, -11, -24, 22, 24, 1.9); hR(g, 4, -24, 7, 24, PI / 2, 2.2, .7); E(g, 0, -24, 11, 3, 1.4); },
  lata(g) { R(g, -12, -26, 24, 26, 1.8); E(g, 0, -26, 12, 3.5, 1.5); hR(g, -12, -18, 24, 8, .4, 2.4, .7); CL(g, [[-8, -30], [0, -40], [8, -30]], 1.4); },
  engrenagem(g, s) { engr(g, 0, -14, 14 + s * 6, 8 + Math.round(s * 4), 1.6, s * 3); },
  porca(g) { const p = []; for (let i = 0; i < 6; i++) p.push([Math.cos(i * PI / 3) * 8, -8 + Math.sin(i * PI / 3) * 8]); PG(g, p, 1.6); E(g, 0, -8, 3.5, 3.5, 1.2, K); },
  chaveinglesa(g) { cap(g, -24, 0, 14, 0, 3.2, 1.6); PG(g, [[14, -8], [26, -10], [28, -4], [22, -2], [22, 2], [28, 4], [26, 10], [14, 8]], 1.6); anel(g, -26, 0, 6, 3, 1.6); },
  chavefenda(g) { cap(g, -24, 0, -6, 0, 4.5, 1.8); hR(g, -28, -5, 22, 10, PI / 2, 2.6, .7); L(g, -6, 0, 22, 0, 2.2); L(g, 20, -2, 24, 0, 1.6); },
  alicate(g) { PL(g, [[-26, -7], [-4, -2], [16, -6], [26, -3]], 3.2); PL(g, [[-26, 7], [-4, 2], [16, 6], [26, 3]], 3.2); E(g, -3, 0, 3.4, 3.4, 1.2, PAP); },
  serrote(g) { const p = [[-6, -10], [34, -6], [34, 2]]; for (let x = 34; x > -6; x -= 4) { p.push([x, 4]); p.push([x - 2, 7]); } p.push([-6, 6]); PG(g, p, 1.4); CF(g, [[-24, -12], [-6, -12], [-6, 8], [-22, 8], [-26, -2]], 1.8); E(g, -15, -2, 5, 3.5, 1.2, K); },
  pincel(g) { L(g, -26, 0, 6, 0, 3); PG(g, [[6, -3], [14, -3], [14, 3], [6, 3]], 1.2, K); PG(g, [[14, -3], [26, -1], [28, 0], [26, 1], [14, 3]], 1.4); },
  lapis(g) { PG(g, [[-24, -3], [16, -3], [26, 0], [16, 3], [-24, 3]], 1.4); L(g, 16, -3, 16, 3, 1); E(g, 25, 0, 1.4, 1.4, 0, K); R(g, -28, -3, 4, 6, 1, K); },
  papel(g, s) { const w = 34, h = 44; R(g, -w / 2, -h, w, h, 1.4); g.beginPath(); for (let y = -h + 8; y < -6; y += 4.5) { const l = w - 10 - hs(y, s) * 10; g.moveTo(-w / 2 + 5, y); g.lineTo(-w / 2 + 5 + l, y); } g.lineWidth = .7; g.strokeStyle = K; g.stroke(); },
  envelope(g) { R(g, -18, -24, 36, 24, 1.6); PL(g, [[-18, -24], [0, -10], [18, -24]], 1.2); E(g, 0, -10, 3.5, 3.5, 0, K); },
  vaso(g, s) { const Q = rnd(Math.round(s * 777) + 3); PG(g, [[-14, -26], [14, -26], [10, 0], [-10, 0]], 1.8); R(g, -16, -30, 32, 6, 1.6); hP(g, [[4, -24], [14, -24], [10, 0], [2, 0]], PI / 2, 2.2, .7);
    for (let i = 0; i < 5; i++) { const a = -PI / 2 + (Q() - .5) * 2.2, l = 22 + Q() * 22, tx = Math.cos(a) * l, ty = -30 + Math.sin(a) * l; CF(g, [[0, -30], [tx * .5 - 5, ty * .5 - 15], [tx, ty], [tx * .5 + 5, ty * .5 - 13]], 1.3); L(g, 0, -30, tx * .9, ty * .9 + 3, .7); } },
  carretel(g) { R(g, -12, -28, 24, 5, 1.6); R(g, -12, -5, 24, 5, 1.6); R(g, -9, -23, 18, 18, 1.4); hR(g, -9, -23, 18, 18, .2, 1.8, .7); },
  novelo(g) { E(g, 0, -13, 13, 13, 1.8); AR(g, -4, -13, 10, 13, -1, 1.6, .9); AR(g, 4, -13, 10, 13, 1.6, 4, .9); AR(g, 0, -8, 12, 8, PI * 1.05, PI * 1.95, .9); CL(g, [[10, -4], [20, 0], [28, -2]], 1); },
  maca(g) { CF(g, [[0, -24], [10, -27], [15, -14], [10, -1], [0, -3], [-10, -1], [-15, -14], [-10, -27]], 1.8); L(g, 0, -24, 2, -32, 1.6); CF(g, [[2, -30], [10, -36], [12, -30]], 1.1); hE(g, 7, -10, 7, 9, .8, 2.2, .7); },
  pena(g) { CF(g, [[-26, 6], [-8, -8], [14, -16], [28, -20], [12, -6], [-6, 4]], 1.4); L(g, -32, 10, 24, -18, 1.2); g.beginPath(); for (let i = 0; i < 8; i++) { const x = -18 + i * 5.5, y = 4 - i * 2.9; g.moveTo(x, y); g.lineTo(x + 3, y - 6); } g.lineWidth = .6; g.strokeStyle = K; g.stroke(); },
  caixa(g, s) { const w = 30 + s * 20, h = 22 + s * 12; R(g, -w / 2, -h, w, h, 1.8); PG(g, [[-w / 2, -h], [-w / 2 + 8, -h - 6], [w / 2 + 8, -h - 6], [w / 2, -h]], 1.6); PG(g, [[w / 2, -h], [w / 2 + 8, -h - 6], [w / 2 + 8, -6], [w / 2, 0]], 1.6); hP(g, [[w / 2, -h], [w / 2 + 8, -h - 6], [w / 2 + 8, -6], [w / 2, 0]], PI / 2, 2.2, .7); L(g, -w / 2, -h / 2, w / 2, -h / 2, 1); },
  cogumelo(g) { R(g, -4, -12, 8, 12, 1.4); CF(g, [[-14, -10], [-10, -22], [0, -26], [10, -22], [14, -10]], 1.6); E(g, -4, -18, 2.5, 2, 0, K); E(g, 5, -20, 2, 1.6, 0, K); },
  folha(g) { CF(g, [[-14, 0], [-4, -8], [12, -6], [16, 0], [4, 6], [-8, 5]], 1.3); L(g, -16, 1, 14, -1, .8); },
  botao(g) { E(g, 0, -6, 7, 7, 1.4); for (const [a, b] of [[-2, -8], [2, -8], [-2, -4], [2, -4]]) E(g, a, b, 1, 1, 0, K); },
  moeda(g) { E(g, 0, -4, 9, 4, 1.4); E(g, 0, -4, 6, 2.6, .7, 0); },
  dado(g) { R(g, -9, -18, 18, 18, 1.6); for (const [a, b] of [[-4, -13], [0, -9], [4, -5]]) E(g, a, b, 1.6, 1.6, 0, K); },
  ampulheta(g) { R(g, -12, -40, 24, 4, 1.6, K); R(g, -12, -4, 24, 4, 1.6, K); PG(g, [[-9, -36], [9, -36], [2, -20], [9, -4], [-9, -4], [-2, -20]], 1.4); hP(g, [[-6, -9], [6, -9], [9, -4], [-9, -4]], 0, 1.6, .7); },
  relogiomesa(g) { E(g, -10, -36, 7, 5, 1.6, PAP); E(g, 10, -36, 7, 5, 1.6, PAP); L(g, -10, -2, -14, 2, 2); L(g, 10, -2, 14, 2, 2); E(g, 0, -20, 17, 17, 2); E(g, 0, -20, 13, 13, .8, 0); L(g, 0, -20, 0, -29, 1.4); L(g, 0, -20, 7, -18, 1.4); },
  chaleira(g) { E(g, 0, -16, 18, 16, 1.8); CL(g, [[-14, -26], [-2, -42], [14, -26]], 2.2); PG(g, [[14, -16], [30, -30], [32, -26], [18, -8]], 1.6); R(g, -8, -32, 16, 4, 1.4, K); hE(g, 6, -10, 12, 10, .8, 2.2, .7); },
  regador(g) { R(g, -16, -28, 30, 28, 1.8); PG(g, [[12, -12], [34, -34], [37, -30], [14, -4]], 1.6); E(g, 36, -33, 4, 6, 1.4, PAP, .7); AR(g, -4, -28, 14, 14, PI, TAU, 2); hR(g, 4, -28, 10, 28, PI / 2, 2.4, .7); },
  balde(g) { PG(g, [[-16, -30], [16, -30], [12, 0], [-12, 0]], 1.8); E(g, 0, -30, 16, 4, 1.4); AR(g, 0, -30, 16, 16, PI, TAU, 1.2); hP(g, [[6, -28], [16, -30], [12, 0], [4, 0]], PI / 2, 2.4, .7); },
  globo(g) { L(g, 0, -42, 0, -36, 1.6); E(g, 0, -22, 14, 14, 1.8); AR(g, 0, -22, 6, 14, -PI / 2, PI / 2, 1); L(g, -14, -22, 14, -22, 1); hE(g, 6, -18, 8, 8, .8, 2.2, .7); },
  vela2(g) { R(g, -5, -26, 10, 26, 1.6); L(g, 0, -26, 0, -31, 1.2); CF(g, [[0, -44], [4, -35], [0, -31], [-4, -35]], 1.2); },
  pao(g) { CF(g, [[-20, 0], [-18, -12], [0, -16], [18, -12], [20, 0]], 1.8); for (const x of [-10, 0, 10]) L(g, x - 3, -12, x + 3, -6, 1.2); },
  queijo(g) { PG(g, [[-18, 0], [-18, -14], [18, -22], [18, 0]], 1.8); E(g, -6, -6, 3, 2.5, 1, K); E(g, 8, -10, 2.5, 2, 1, K); E(g, 4, -3, 2, 1.6, 1, K); },
  bola(g) { E(g, 0, -12, 12, 12, 1.8); AR(g, 0, -12, 12, 5, 0, PI, 1); hE(g, 5, -8, 8, 8, .8, 2.2, .7); },
  parafuso(g) { R(g, -8, -24, 16, 6, 1.4, PAP); L(g, 0, -18, 0, 0, 3); g.beginPath(); for (let y = -16; y < 0; y += 3) { g.moveTo(-3, y); g.lineTo(3, y + 1.5); } g.lineWidth = .8; g.strokeStyle = K; g.stroke(); }
};
function miu(tipo, x, y, s, rot, z) {
  const S = s || 1, r = 60 * S; add(z == null ? y : z, x - r, y - r * 1.2, x + r, y + r * .5, g => { g.translate(x, y); if (rot) g.rotate(rot); g.scale(S, S); MIU[tipo](g, (hs(x, y) * .8 + .2)); });
}

/* ==================================================================== */
const ITENS_TINTA = [
  { id: 'meia', nome: 'Meia listrada', modo: 'icone', x: 812, y: 660, r: 40, s: .85, rot: .12, z: 760 },
  { id: 'guardachuva', nome: 'Guarda-chuva', modo: 'silhueta', x: 1262, y: 612, r: 48, s: 1.05, rot: -.25, z: 690 },
  { id: 'balao', nome: 'Balão de festa', modo: 'icone', x: 318, y: 905, r: 38, s: .9, rot: .15, z: 1316 },
  { id: 'estrela', nome: 'Estrela', modo: 'silhueta', x: 3792, y: 268, r: 34, s: .72, rot: .2, z: 700 },
  { id: 'pente', nome: 'Pente', modo: 'icone', x: 2752, y: 652, r: 36, s: .7, rot: 1.15, z: 1441 },
  { id: 'sino', nome: 'Sino', modo: 'nome', x: 1338, y: 1062, r: 32, s: .62, rot: 0, z: 1452 },
  { id: 'bule', nome: 'Bule', modo: 'silhueta', x: 1000, y: 1318, r: 36, s: .78, rot: 0, z: 1420 },
  { id: 'lampada', nome: 'Lâmpada', modo: 'icone', x: 1582, y: 822, r: 30, s: .62, rot: .25, z: 1462 },
  { id: 'relogio', nome: 'Relógio de bolso', modo: 'icone', x: 1868, y: 1418, r: 32, s: .7, rot: -.35, z: 1605 },
  { id: 'martelo', nome: 'Martelo', modo: 'nome', x: 2668, y: 1172, r: 34, s: .72, rot: .65, z: 1446 },
  { id: 'vela', nome: 'Vela', modo: 'icone', x: 3352, y: 1012, r: 32, s: .7, rot: 0, z: 1442 },
  { id: 'xicara', nome: 'Xícara', modo: 'icone', x: 2992, y: 1552, r: 30, s: .62, rot: 0, z: 1702 },
  { id: 'ancora', nome: 'Âncora', modo: 'nome', x: 3298, y: 1872, r: 36, s: .72, rot: .1, z: 1962 },
  { id: 'chave', nome: 'Chave antiga', modo: 'icone', x: 338, y: 1832, r: 36, s: .72, rot: 1.45, z: 1976 },
  { id: 'tesoura', nome: 'Tesoura', modo: 'silhueta', x: 1196, y: 2068, r: 36, s: .75, rot: -.5, z: 2098 },
  { id: 'luva', nome: 'Luva', modo: 'silhueta', x: 1806, y: 1770, r: 36, s: .74, rot: -.35, z: 1861 },
  { id: 'oculos', nome: 'Óculos', modo: 'silhueta', x: 2168, y: 1950, r: 34, s: .72, rot: .08, z: 1996 },
  { id: 'sapato', nome: 'Sapato', modo: 'nome', x: 2498, y: 2292, r: 38, s: .85, rot: -.12, z: 2300 },
  { id: 'garfo', nome: 'Garfo', modo: 'nome', x: 3018, y: 2148, r: 34, s: .78, rot: -1.1, z: 2262 },
  { id: 'peixe', nome: 'Peixe', modo: 'nome', x: 3660, y: 2158, r: 38, s: .85, rot: -.3, z: 2170 }
];

CENARIOS.tinta = {
  id: 'tinta', ordem: 4, nome: 'O Ateliê de Tinta', icone: '✒️', desc: 'Gravura em nanquim: engenhocas, bichos e mil traços', W: 4000, H: 2400,
  corFundo: '#f4f0e6', vinheta: .12, par: [600, 1020],
  itens: ITENS_TINTA,
  DES: {
    chave(g) {
      anel(g, -24, 0, 14, 6.5, 3); E(g, -24, 0, 10.5, 10.5, 1, 0);
      PG(g, [[-11, -4], [36, -4], [36, 13], [31, 13], [31, 6], [27, 6], [27, 15], [21, 15], [21, 4], [-11, 4]], 3);
      L(g, -11, -7, -11, 7, 2.6); L(g, -6, -6, -6, 6, 2); hR(g, -4, 0, 24, 4, 0, 2, .8);
    },
    xicara(g) {
      E(g, 0, 22, 36, 9, 2.6); E(g, 0, 21, 22, 5, 1.2, 0);
      anel(g, 24, 2, 12, 5.5, 2.6);
      const b = [[-24, -14], ...eP(0, -14, 24, 30, 0, 0, PI).map(p => [p[0], Math.min(p[1], 16)])];
      PG(g, b, 2.8); dentro(g, pP(b), () => { hE(g, 14, 4, 16, 22, .9, 2.4, .8); });
      AR(g, 0, -14, 22, 18, .35, PI - .35, 1.1); for (const x of [-12, 0, 12]) E(g, x, -2 + Math.abs(x) * .3, 2.4, 2.4, 0, K);
      E(g, 0, -14, 24, 5.5, 2.4); hE(g, 0, -13.5, 20, 3.5, 0, 1.6, .7);
    },
    tesoura(g) {
      PG(g, [[-6, -4], [38, -15], [40, -12], [2, 5]], 2.6); PG(g, [[-6, 4], [38, 15], [40, 12], [2, -5]], 2.6);
      hP(g, [[-2, -2], [36, -13], [38, -12], [2, 1]], 1.3, 2, .7);
      PG(g, [[-14, -10], [-4, -4], [-2, 0], [-12, -4]], 2.4); PG(g, [[-14, 10], [-4, 4], [-2, 0], [-12, 4]], 2.4);
      anel(g, -23, -12, 11, 6, 2.8, 0 || PAP, 9, 4.5); anel(g, -23, 12, 11, 6, 2.8, PAP, 9, 4.5);
      E(g, -1, 0, 3, 3, 1.4, K);
    },
    lampada(g) {
      const arc = eP(0, -12, 22, 22, 0, PI / 2 + .47, PI / 2 - .47 + TAU);
      const b = [...arc, [8, 18], [-8, 18]]; PG(g, b, 2.6);
      dentro(g, pP(b), () => hE(g, 12, -4, 16, 22, 1, 2.6, .7));
      PL(g, [[-4, 18], [-4, 4], [-7, -6], [-3, -11], [0, -6], [3, -11], [7, -6], [4, 4], [4, 18]], 1.3);
      AR(g, -6, -18, 10, 10, PI * 1.1, PI * 1.45, 2);
      R(g, -9, 18, 18, 14, 2.4); for (const y of [21, 25, 29]) L(g, -9, y, 9, y - 2, 1.4);
      E(g, 0, 35, 4.5, 3.5, 1.6, K);
    },
    meia(g) {
      const p = [[-13, -38], [9, -38], [9, 2], [24, 12], [33, 20], [30, 30], [16, 31], [-2, 28], [-14, 18], [-14, 0]];
      CF(g, p, 2.8);
      dentro(g, pP(crv(p, 6, true)), () => {
        R(g, -20, -33, 40, 5, 0, K); hR(g, -20, -24, 40, 6, PI / 2, 2.2, .9); R(g, -20, -15, 40, 4, 0, K);
        hE(g, 30, 24, 10, 12, .8, 2, .8); hE(g, -12, 22, 9, 10, -.8, 2, .8);
      });
      g.beginPath(); for (let x = -10; x < 8; x += 3.5) { g.moveTo(x, -37); g.lineTo(x, -34); } g.lineWidth = 1; g.strokeStyle = K; g.stroke();
      CF(g, p, 2.8, 0);
    },
    sapato(g) {
      const up = [[-34, 8], [-35, -12], [-26, -18], [-16, -12], [0, -9], [18, -5], [30, 0], [36, 8]];
      PG(g, crv(up), 2.8); dentro(g, pP(crv(up)), () => { hR(g, -36, -20, 18, 30, .9, 2.2, .8); hE(g, 28, 6, 12, 8, .9, 2.4, .7); });
      CL(g, [[6, -7], [14, 2], [30, 4]], 1.2);
      PG(g, [[-37, 8], [37, 8], [38, 14], [-37, 14]], 2.2, K); PG(g, [[-37, 14], [-22, 14], [-22, 20], [-36, 20]], 2, K);
      for (let i = 0; i < 3; i++) { const x = -12 + i * 7; E(g, x, -10 + i * 1.2, 1.4, 1.4, 0, K); L(g, x, -10 + i * 1.2, x + 7, -6 + i * 1.2, 1.3); }
      CL(g, [[2, -6], [8, -18], [4, -22]], 1.4);
    },
    bule(g) {
      anel(g, -26, -2, 14, 7, 2.6);
      PG(g, [[14, -2], [34, -20], [40, -24], [39, -18], [22, 10]], 2.6);
      E(g, 0, 3, 27, 21, 2.8); dentro(g, pE(0, 3, 27, 21), () => hE(g, 12, 12, 22, 18, .85, 2.4, .8));
      CL(g, [[-24, 2], [-12, -2], [0, 4], [12, -2], [24, 2]], 1.2); for (const x of [-12, 0, 12]) E(g, x, 10, 2.3, 2.3, 0, K);
      E(g, 0, -17, 15, 4.5, 2.2); AR(g, 0, -18, 12, 8, PI, TAU, 2.2); E(g, 0, -27, 4.5, 4, 2, PAP);
    },
    peixe(g) {
      PG(g, [[-24, 0], [-40, -15], [-35, 0], [-40, 15]], 2.6); hP(g, [[-24, 0], [-40, -15], [-35, 0], [-40, 15]], .4, 2.4, .7);
      PG(g, [[-6, -12], [4, -22], [16, -12]], 2.2);
      const b = [[-26, 0], [-12, -13], [10, -13], [26, -5], [32, 1], [26, 6], [10, 13], [-12, 12]];
      CF(g, b, 2.8); dentro(g, pP(crv(b, 6, true)), () => { hR(g, -30, -16, 64, 8, 0, 2.2, .8);
        g.beginPath(); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -16 + c * 8 + (r % 2) * 4, y = -6 + r * 6; g.moveTo(x + 4, y); g.arc(x, y, 4, -1, 1); } g.lineWidth = .9; g.strokeStyle = K; g.stroke(); });
      olho(g, 21, -3, 2.6); E(g, 21, -3, 4.2, 4.2, 1.2, 0); AR(g, 14, 0, 6, 10, PI * .6, PI * 1.4, 1.6); L(g, 32, 1, 27, 2, 1.4);
    },
    relogio(g) {
      anel(g, 0, -33, 7, 3.5, 2.4); R(g, -4.5, -28, 9, 6, 2);
      E(g, 0, 3, 29, 29, 3); dentro(g, pE(0, 3, 29, 29), () => hE(g, 10, 12, 26, 26, .8, 2.4, .7));
      E(g, 0, 3, 23, 23, 1.6, PAP);
      g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = i % 3 ? 3 : 6; g.moveTo(Math.cos(a) * 20, 3 + Math.sin(a) * 20); g.lineTo(Math.cos(a) * (20 - l), 3 + Math.sin(a) * (20 - l)); } g.lineWidth = 1.3; g.strokeStyle = K; g.stroke();
      L(g, 0, 3, -2, -12, 2.2); L(g, 0, 3, 11, 7, 2.2); E(g, 0, 3, 2.4, 2.4, 0, K);
      g.beginPath(); for (let i = 0; i < 5; i++) { const x = -8 - i * 6, y = -32 + i * 5.5; g.moveTo(x + 3, y); g.ellipse(x, y, 3, 2, .8, 0, TAU); } g.lineWidth = 1.2; g.stroke();
    },
    guardachuva(g) {
      const top = eP(0, 4, 38, 34, 0, PI, TAU), sc = [];
      for (let k = 5; k >= 0; k--) { const xa = -38 + k * 76 / 6 + 76 / 6, xb = xa - 76 / 6; for (let j = 0; j <= 4; j++) { const t = j / 4, x = lerp(xa, xb, t); sc.push([x, 4 - Math.sin(t * PI) * 5]); } }
      const c = [...top, ...sc]; PG(g, c, 2.8);
      dentro(g, pP(c), () => { for (let k = 0; k < 6; k += 2) { const xa = -38 + k * 76 / 6, xb = xa + 76 / 6; hP(g, [[0, -30], [xa - 2, 6], [xb, 6]], 1.4, 2.2, .8); } });
      g.beginPath(); for (let k = 0; k <= 6; k++) { const x = -38 + k * 76 / 6; g.moveTo(0, -30); g.quadraticCurveTo(x * .55, -18, x, 4); } g.lineWidth = 1.3; g.strokeStyle = K; g.stroke();
      L(g, 0, -30, 0, -38, 2.6); L(g, 0, 4, 0, 32, 3); AR(g, -6, 32, 6, 6, 0, PI, 3);
    },
    martelo(g) {
      PG(g, [[-4.5, -12], [4.5, -12], [5.5, 38], [-5.5, 38]], 2.6); CL(g, [[-1, -8], [1, 10], [-1, 30]], .8);
      for (let y = 24; y < 38; y += 3.5) L(g, -5, y, 5, y + 2, 1.1);
      PG(g, [[-28, -30], [-20, -30], [-20, -26], [12, -26], [16, -24], [30, -26], [40, -18], [30, -18], [16, -14], [12, -10], [-20, -10], [-20, -6], [-28, -6]], 2.6);
      hR(g, -28, -18, 46, 12, 0, 2.2, .8); L(g, -20, -26, -20, -10, 1.2);
    },
    pente(g) {
      R(g, -38, -16, 76, 11, 2.6); hR(g, -38, -16, 76, 4, 0, 1.6, .7);
      g.beginPath(); for (let i = 0; i < 19; i++) { const x = -35 + i * 3.9, l = i < 9 ? 20 : 15; g.moveTo(x, -5); g.lineTo(x, -5 + l); } g.lineWidth = 2; g.strokeStyle = K; g.lineCap = 'round'; g.stroke();
      L(g, -38, -5, 38, -5, 2.4);
    },
    oculos(g) {
      PL(g, [[-31, -3], [-37, -12], [-40, -6]], 2.4); PL(g, [[31, -3], [37, -12], [40, -6]], 2.4);
      anel(g, -16, 2, 14, 10, 3, PAP, 11, 7.5); anel(g, 16, 2, 14, 10, 3, PAP, 11, 7.5);
      AR(g, 0, 2, 5.5, 5, PI + .4, TAU - .4, 2.6);
      L(g, -21, -1, -16, -5, 1.2); L(g, 11, -1, 16, -5, 1.2);
    },
    vela(g) {
      anel(g, 28, 20, 7.5, 3.5, 2.2);
      E(g, 0, 26, 28, 7.5, 2.6); E(g, 0, 25, 17, 4, 1.2, 0); hE(g, 6, 29, 20, 4, 0, 1.8, .7);
      R(g, -8, -12, 16, 37, 2.6); hR(g, 2, -6, 6, 31, PI / 2, 2, .8);
      PG(g, [[-9, -13], [9, -13], [9, -3], [6, 3], [4, -5], [1, -4], [0, 7], [-2, -1], [-5, -4], [-9, 5]], 2);
      L(g, 0, -13, 0, -19, 1.6);
      CF(g, [[0, -40], [5, -27], [3, -20], [0, -19], [-3, -20], [-5, -27]], 1.8); CF(g, [[0, -31], [2, -24], [0, -22], [-2, -24]], 1, 0);
    },
    garfo(g) {
      PG(g, [[-40, -4], [-8, -3], [6, -5], [10, -7], [10, 7], [6, 5], [-8, 3], [-40, 4], [-42, 0]], 2.4); E(g, -35, 0, 2.2, 1.5, 0, K);
      PG(g, [[10, -9], [17, -10], [17, 10], [10, 9]], 2.4);
      for (const y of [-8, -2.7, 2.7, 8]) L(g, 17, y, 40, y * 1.05, 2.4);
      L(g, -30, -1.5, 0, -1.5, .8);
    },
    luva(g) {
      const f = [[-13, -14, -14, -32], [-4, -16, -5, -40], [5, -16, 5, -38], [13, -12, 14, -28]];
      for (const [a, b, c, d] of f) { cap(g, a, b, c, d, 5, 2.4); L(g, c, d + 6, c, d + 10, .8); }
      cap(g, 14, 6, 30, -6, 5.5, 2.4);
      const p = [[-17, 26], [-18, 0], [-17, -14], [17, -14], [19, 4], [16, 26]]; CF(g, p, 2.6);
      dentro(g, pP(crv(p, 6, true)), () => hE(g, 12, 6, 12, 20, .9, 2.3, .8));
      L(g, -6, -12, -6, -2, .8); L(g, 4, -12, 4, -2, .8);
      R(g, -18, 24, 35, 14, 2.6); g.beginPath(); for (let x = -15; x < 16; x += 3.5) { g.moveTo(x, 25); g.lineTo(x, 37); } g.lineWidth = 1; g.strokeStyle = K; g.stroke();
    },
    balao(g) {
      CL(g, [[0, 21], [6, 27], [-3, 32], [4, 38], [0, 44]], 1.4);
      E(g, 0, -10, 23, 28, 2.8); dentro(g, pE(0, -10, 23, 28), () => { hE(g, 12, 2, 20, 26, .85, 2.4, .8); hE(g, 14, 6, 14, 18, -.7, 2.8, .7); });
      AR(g, -8, -20, 8, 11, PI * 1.05, PI * 1.5, 2.2);
      PG(g, [[-4, 17], [4, 17], [5, 22], [-5, 22]], 1.8);
    },
    estrela(g) {
      const p = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 15 : 38; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
      PG(g, p, 2.8); for (let i = 0; i < 10; i += 2) hP(g, [[0, 0], p[i], p[(i + 1) % 10]], .3 + i * .6, 2.1, .8);
      g.beginPath(); for (const q of p) { g.moveTo(0, 0); g.lineTo(q[0], q[1]); } g.lineWidth = 1.2; g.strokeStyle = K; g.stroke();
    },
    ancora(g) {
      anel(g, 0, -32, 7.5, 3.5, 2.6);
      const arm = [...eP(0, 2, 29, 27, 0, .25, PI - .25), ...eP(0, 2, 23, 21, 0, PI - .3, .3)]; PG(g, arm, 2.6);
      for (const sg of [-1, 1]) PG(g, [[sg * 22, 13], [sg * 36, -2], [sg * 31, 18]], 2.4);
      R(g, -4, -25, 8, 50, 2.6); hR(g, 0, -25, 4, 50, PI / 2, 1.8, .7);
      R(g, -16, -22, 32, 6.5, 2.4, K);
      CL(g, [[0, -38], [-10, -24], [6, -12], [-8, 2], [4, 14]], 1.4);
    },
    sino(g) {
      anel(g, 0, -31, 6, 3, 2.4);
      const p = [[-8, -26], [8, -26], [13, -20], [15, -10], [16, 0], [18, 10], [22, 17], [28, 21], [28, 25], [-28, 25], [-28, 21], [-22, 17], [-18, 10], [-16, 0], [-15, -10], [-13, -20]];
      PG(g, p, 2.8); dentro(g, pP(p), () => hR(g, 4, -30, 30, 60, 1.25, 2.3, .8));
      L(g, -15, -12, 15, -12, 1.2); L(g, -16, -7, 16, -7, 1.2); E(g, 0, 23, 28, 3.5, 1.4, 0);
      L(g, 0, 25, 0, 28, 2); E(g, 0, 31, 5, 4.5, 2, PAP);
    }
  },

  fundo(g, x0, y0, x1, y1) {
    g.fillStyle = PAP; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    // céu gravado: linhas horizontais que rareiam para baixo
    if (y0 < 900) {
      g.beginPath();
      for (let i = 0; i < LCEU.length; i++) {
        const y = LCEU[i]; if (y < y0 - 3 || y > y1 + 3) continue;
        const dens = 1.08 - y / 820, seg = 70;
        for (let j = Math.floor(x0 / seg) - 1; j <= x1 / seg; j++) {
          if (hs(j * 1.3, i * .7) > dens) continue;
          const ya = y + (hs(j, i * 3) - .5) * 1.4, yb = y + (hs(j + 1, i * 3) - .5) * 1.4, a = j * seg + (hs(j - 1.3, i * .7) > dens ? 6 + hs(i, j) * 14 : 0), b = (j + 1) * seg - (hs(j + 1.3, i * .7) > dens ? 6 + hs(j, i) * 14 : 0);
          g.moveTo(a, ya); g.lineTo(b, yb);
        }
      }
      g.strokeStyle = K; g.lineWidth = .8; g.lineCap = 'round'; g.stroke();
    }
    // calçada
    if (y1 > 1430 && y0 < 1560) {
      g.beginPath();
      for (const yy of [1486]) { g.moveTo(x0, yy); g.lineTo(x1, yy); }
      for (let x = Math.floor(x0 / 120) * 120; x < x1 + 120; x += 120) { g.moveTo(x, 1440); g.lineTo(x - 6, 1486); g.moveTo(x + 60, 1486); g.lineTo(x + 52, 1530); }
      g.strokeStyle = K; g.lineWidth = 1.4; g.stroke();
      pont(g, pR(x0, 1440, x1 - x0, 90), x0, 1440, x1, 1530, Math.round((x1 - x0) * .25), Math.round(x0 + 3), .8);
      g.beginPath(); g.moveTo(x0, 1530); g.lineTo(x1, 1530); g.strokeStyle = K; g.lineWidth = 2.6; g.stroke();
      g.beginPath(); g.moveTo(x0, 1554); g.lineTo(x1, 1554); g.lineWidth = 2.2; g.stroke();
      hR(g, x0, 1531, x1 - x0, 23, PI / 2, 3, .9);
    }
    // paralelepípedos
    if (y1 > 1554) {
      const st = new Path2D(), sb = new Path2D(), dt = new Path2D(), sl = new Path2D();
      for (const r of ROWS) {
        if (r.y > y1 + 2 || r.y + r.h < y0 - 2) continue;
        const sw = r.h * 1.5, off = (r.i % 2) * sw * .5 + hs(r.i, 7) * sw;
        for (let k = Math.floor((x0 - off) / sw) - 1; k <= (x1 - off) / sw + 1; k++) {
          const sx = off + k * sw, q = hs(k, r.i), q2 = hs(r.i, k), m = r.h * .12, n = vnoise(sx, r.y, 230);
          if (n < .3) { // trecho de terra batida: só pontilhado
            for (let d = 0; d < 7; d++) { const dx = sx + sw * hs(k + d * .3, r.i), dy = r.y + r.h * hs(r.i + d * .7, k); dt.moveTo(dx + 1, dy); dt.arc(dx, dy, .5 + hs(dx, dy) * .9, 0, TAU); }
            continue;
          }
          const jx = sw * .16;
          const p = [[sx + m + q * jx, r.y + m + q2 * 2], [sx + sw - m - q2 * jx * .5, r.y + m], [sx + sw - m * .4 - q * jx * .4, r.y + r.h - m], [sx + m + q2 * jx * .6, r.y + r.h - m * .5]];
          const c = crv(p, 3, true), alvo = n < .42 ? sl : st; alvo.moveTo(c[0][0], c[0][1]); for (const v of c) alvo.lineTo(v[0], v[1]); alvo.closePath();
          if (n > .42) { sb.moveTo(c[6][0], c[6][1]); for (let i = 7; i <= 9; i++) sb.lineTo(c[i][0], c[i][1]); }
          for (let d = 0; d < 2; d++) { const dx = sx + sw * (.3 + hs(k + d, r.i) * .5), dy = r.y + r.h * (.35 + hs(r.i + d, k) * .4); dt.moveTo(dx + .9, dy); dt.arc(dx, dy, .6 + r.h * .01, 0, TAU); }
        }
      }
      g.strokeStyle = K; g.lineJoin = 'round'; g.lineWidth = .95; g.stroke(st); g.lineWidth = .6; g.stroke(sl); g.lineWidth = 1.9; g.stroke(sb); g.fillStyle = K; g.fill(dt);
    }
  },

  montar() { montarTinta(); },

  pos(g, x0, y0, x1, y1) {
    // granulado do papel em pixels de tela
    if (!GRAO) { const c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d'), Q = rnd(77); for (let i = 0; i < 900; i++) { k.fillStyle = Q() < .55 ? 'rgba(60,45,25,.10)' : 'rgba(255,252,240,.18)'; k.fillRect(Math.floor(Q() * 128), Math.floor(Q() * 128), 1 + (Q() < .2), 1); } GRAO = c; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(GRAO, 'repeat'); g.fillRect(0, 0, 512, 512); g.restore();
  }
};
let GRAO = null;
const LCEU = (() => { const o = []; let y = 3; while (y < 860) { o.push(y); y += 3.4 + y * .017; } return o; })();
const ROWS = (() => { const o = []; let y = 1554, i = 0; while (y < 2410) { const h = 11 + (y - 1554) * .032; o.push({ y, h, i }); y += h; i++; } return o; })();
function vnoise(x, y, sc) { const X = x / sc, Y = y / sc, xi = Math.floor(X), yi = Math.floor(Y), fx = X - xi, fy = Y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hs(xi, yi), hs(xi + 1, yi), u), lerp(hs(xi, yi + 1), hs(xi + 1, yi + 1), u), v); }

/* ==================================================================== */
function montarTinta() {
  ceu(); horizonte(); torreRelogio(); casaEsq(); loja(); galpao(); maquina(); estufa(); casasDir(); varais();
  calcada(); oficinaUrso(); pintor(); centro(); barraca(); banco(); lago(); bicicleta(); extras(); entulho(); moldura();
}

/* ---------- céu ---------- */
function ceu() {
  // sol
  add(-900, 3420, 110, 3700, 380, g => { E(g, 3560, 245, 62, 62, 2.6); g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r1 = 76, r2 = i % 2 ? 104 : 126; g.moveTo(3560 + Math.cos(a) * r1, 245 + Math.sin(a) * r1); g.lineTo(3560 + Math.cos(a) * r2, 245 + Math.sin(a) * r2); } g.lineWidth = 1.6; g.strokeStyle = K; g.stroke(); dentro(g, pE(3560, 245, 62, 62), () => hE(g, 3580, 265, 50, 50, .8, 3.2, .8)); });
  for (const [x, y, w, h, s] of [[300, 150, 440, 120, 1], [1560, 320, 380, 92, 2], [2360, 130, 470, 118, 3], [3420, 345, 540, 126, 4], [3900, 110, 300, 80, 5], [700, 470, 300, 66, 6], [2900, 520, 260, 60, 7], [1950, 470, 240, 54, 8]])
    add(-800 + y, x - w * .6, y - h, x + w * .6, y + h * .5, g => nuvem(g, x, y, w, h, s, 1.6));
  // pássaros
  const Q = rnd(41);
  for (const [cx, cy, n] of [[1880, 250, 7], [3200, 110, 5], [250, 420, 4], [2700, 380, 4]]) for (let i = 0; i < n; i++) {
    const x = cx + (Q() - .5) * 260, y = cy + (Q() - .5) * 120, s = 6 + Q() * 6;
    add(-500, x - 20, y - 20, x + 20, y + 20, g => { CL(g, [[x - s * 1.6, y - s * .3], [x - s * .7, y - s * .8], [x, y]], 1.6); CL(g, [[x, y], [x + s * .7, y - s * .9], [x + s * 1.7, y - s * .4]], 1.6); });
  }
  // pipa com rabiola
  add(-450, 1540, 90, 1760, 420, g => {
    CL(g, [[1650, 225], [1610, 300], [1630, 360], [1580, 420]], 1);
    for (let i = 0; i < 5; i++) { const x = 1640 - i * 12 + Math.sin(i) * 10, y = 250 + i * 32; PG(g, [[x - 7, y - 4], [x, y], [x - 7, y + 4]], 1.2, K); PG(g, [[x + 7, y - 4], [x, y], [x + 7, y + 4]], 1.2, K); }
    const p = [[1650, 110], [1700, 165], [1650, 225], [1600, 165]]; PG(g, p, 2.4); L(g, 1650, 110, 1650, 225, 1.2); L(g, 1600, 165, 1700, 165, 1.2);
    hP(g, [[1650, 110], [1700, 165], [1650, 165]], .8, 2.6, .8); hP(g, [[1650, 165], [1600, 165], [1650, 225]], -.8, 2.6, .8);
    CL(g, [[1650, 225], [1700, 330], [1780, 470]], .8);
  });
  balaoGrande(); zepelim();
  // balão pequeno distante
  add(-600, 3830, 60, 3990, 300, g => {
    const cx = 3910, cy = 140, r = 52; E(g, cx, cy, r, r * 1.05, 1.6); for (let k = -2; k <= 2; k++) AR(g, cx, cy, Math.abs(k) * r * .25 + .1, r * 1.05, -PI / 2, PI / 2, 1, 0);
    dentro(g, pE(cx, cy, r, r * 1.05), () => hR(g, cx - r * .25, cy - r, r * .25, r * 2.2, PI / 2, 2.6, .7));
    L(g, cx - 18, cy + 48, cx - 9, cy + 82, 1); L(g, cx + 18, cy + 48, cx + 9, cy + 82, 1); R(g, cx - 11, cy + 82, 22, 16, 1.6); hR(g, cx - 11, cy + 82, 22, 16, .8, 2.6, .7);
  });
}
function balaoGrande() {
  const cx = 990, cy = 250, r = 172;
  const wAt = t => t <= .62 ? r * Math.sqrt(Math.max(0, 1 - t * t)) : lerp(r * Math.sqrt(1 - .62 * .62), r * .26, (t - .62) / .7);
  const ts = []; for (let t = -1; t <= 1.32; t += .08) ts.push(Math.min(t, 1.32));
  const lado = sg => ts.map(t => [cx + sg * wAt(t), cy + t * r]);
  const env = [...lado(1), ...lado(-1).reverse()];
  add(-300, cx - r - 20, cy - r - 20, cx + r + 20, cy + r * 1.4, g => {
    PG(g, env, 3, PAP, .5);
    const fx = [-1, -.72, -.42, -.14, .14, .42, .72, 1];
    for (let k = 0; k < fx.length - 1; k++) {
      const a = ts.map(t => [cx + fx[k] * wAt(t), cy + t * r]), b = ts.map(t => [cx + fx[k + 1] * wAt(t), cy + t * r]).reverse(), pg = [...a, ...b];
      if (k % 2 === 0) hP(g, pg, PI / 2 + fx[k] * .25, 3, .9);
      if (k > 0) PL(g, a, 1.5, .4);
    }
    // medalhão com a pena-tinteiro
    E(g, cx, cy - 10, r * .38, r * .38, 2.6, PAP); E(g, cx, cy - 10, r * .32, r * .32, 1, 0);
    g.save(); g.translate(cx, cy - 10); g.rotate(.6);
    PG(g, [[0, -46], [14, -14], [10, 10], [0, 30], [-10, 10], [-14, -14]], 2.4); L(g, 0, -6, 0, 30, 1.6); E(g, 0, -6, 4, 4, 1.4, K); hP(g, [[0, -46], [14, -14], [10, 10], [0, 8]], .4, 2.4, .8);
    g.restore();
    // faixa de babados
    const yb = cy + r * .78, wb = wAt(.78);
    R(g, cx - wb, yb - 8, wb * 2, 16, 2, PAP); g.beginPath(); for (let x = cx - wb; x < cx + wb - 4; x += 12) { g.moveTo(x + 12, yb + 8); g.arc(x + 6, yb + 8, 6, 0, PI); } g.lineWidth = 1.6; g.strokeStyle = K; g.stroke();
    for (let x = cx - wb + 10; x < cx + wb; x += 24) E(g, x, yb, 2.6, 2.6, 0, K);
  });
  // cordas, cesto e passageiros
  add(-290, cx - 120, cy + r * 1.25, cx + 120, cy + r * 2.25, g => {
    const by = cy + r * 1.82, bw = 116, bh = 64, my = cy + r * 1.32, mw = r * .26;
    for (const [a, b] of [[-mw, -bw / 2], [-mw * .3, -bw / 6], [mw * .3, bw / 6], [mw, bw / 2]]) L(g, cx + a, my, cx + b, by, 1.4);
    cab(g, cx - 26, by - 28, 22, 'coelho', { orelha: .25 }); cab(g, cx + 30, by - 22, 19, 'gato');
    // luneta do coelho
    cap(g, cx - 40, by - 20, cx - 92, by - 58, 5, 2, PAP, 7); hR(g, cx - 95, by - 64, 30, 30, .3, 2.6, .7);
    E(g, cx - 42, by - 20, 7, 6.5, 1.8);
    cap(g, cx + 44, by - 8, cx + 66, by - 48, 5.5, 1.8); E(g, cx + 66, by - 50, 7, 7, 1.8);
    R(g, cx - bw / 2, by, bw, bh, 2.6); dentro(g, pR(cx - bw / 2, by, bw, bh), () => { xR(g, cx - bw / 2, by, bw, bh, 4, .8); hR(g, cx + bw / 2 - 26, by, 26, bh, PI / 2, 2.4, .8); });
    R(g, cx - bw / 2 - 6, by - 6, bw + 12, 10, 2.4, PAP); g.beginPath(); for (let x = cx - bw / 2; x < cx + bw / 2; x += 9) { g.moveTo(x, by - 5); g.lineTo(x + 4, by + 3); } g.lineWidth = .9; g.strokeStyle = K; g.stroke();
    for (const [sx, sy] of [[cx - bw / 2 - 4, by + 26], [cx + bw / 2 + 4, by + 34]]) { L(g, sx, by + 2, sx, sy, 1.2); CF(g, [[sx - 9, sy + 2], [sx, sy - 3], [sx + 9, sy + 2], [sx + 8, sy + 20], [sx - 8, sy + 20]], 1.8); texto(g, 'kg', sx, sy + 11, 8); }
  });
}
function zepelim() {
  const cx = 2960, cy = 205, a = 290, b = 82;
  add(-700, cx - a - 70, cy - b - 60, cx + a + 30, cy + b + 90, g => {
    // empenagem
    for (const p of [[[cx - a + 40, cy - 20], [cx - a - 40, cy - 92], [cx - a - 58, cy - 86], [cx - a - 10, cy - 10]], [[cx - a + 40, cy + 20], [cx - a - 40, cy + 92], [cx - a - 58, cy + 86], [cx - a - 10, cy + 10]]]) { PG(g, p, 2.2); hP(g, p, .5, 3, .8); }
    E(g, cx, cy, a, b, 2.8); dentro(g, pE(cx, cy, a, b), () => { hR(g, cx - a, cy + b * .3, a * 2, b, 0, 2.8, .8); hR(g, cx - a, cy + b * .62, a * 2, b, 0, 2.8, .8); });
    for (let k = -3; k <= 3; k++) AR(g, cx + k * a * .26, cy, Math.max(4, b * .35 * (1 - Math.abs(k) * .18)), b * Math.sqrt(1 - Math.pow(k * .26, 2)), -PI / 2, PI / 2, 1, 0);
    for (const t of [-.45, .45]) AR(g, cx, cy + t * b, a * Math.sqrt(1 - t * t), b * .1, PI, TAU, .9);
    R(g, cx - 120, cy - 22, 240, 40, 1.6, PAP); texto(g, 'TINTA & CIA.', cx, cy - 1, 26);
    // gôndola
    const gy = cy + b + 6; L(g, cx - 60, cy + b - 6, cx - 50, gy, 1.4); L(g, cx + 60, cy + b - 6, cx + 50, gy, 1.4);
    R(g, cx - 70, gy, 140, 34, 2.2); for (let i = 0; i < 6; i++) R(g, cx - 62 + i * 21, gy + 7, 14, 12, 1.2, K);
    hR(g, cx - 70, gy + 22, 140, 12, PI / 2, 3, .8);
    // hélice
    L(g, cx + 70, gy + 16, cx + 96, gy + 16, 2); E(g, cx + 100, gy + 16, 4, 20, 1.8, PAP); L(g, cx + 100, gy + 2, cx + 100, gy + 30, 1.4);
    CL(g, [[cx - 70, gy + 30], [cx - 140, gy + 60], [cx - 200, gy + 55]], 1);
    // flâmula
    PG(g, [[cx - 200, gy + 55], [cx - 260, gy + 40], [cx - 240, gy + 62], [cx - 262, gy + 80]], 1.6);
  });
}

/* ---------- horizonte distante ---------- */
function horizonte() {
  const Q = rnd(9);
  const blocos = [[420, 560, 120], [520, 620, 90], [1180, 540, 140], [1320, 600, 110], [1430, 470, 90], [1560, 610, 160], [2150, 560, 120], [2280, 470, 120], [2420, 600, 100], [2520, 540, 110], [2620, 640, 120], [3060, 610, 130], [3200, 540, 90]];
  for (const [x, y, w] of blocos) {
    const h = 900 - y, seed = x;
    add(100 + Q() * 20, x - 10, y - 140, x + w + 10, 900, g => {
      R(g, x, y, w, h, 1.4); hR(g, x, y, w, h, PI / 2, 5.5, .6); hR(g, x + w * .7, y, w * .3, h, PI / 2, 2.8, .6);
      const tp = hs(seed, 1);
      if (tp < .33) PG(g, [[x - 6, y], [x + w / 2, y - 60], [x + w + 6, y]], 1.4); else if (tp < .66) { E(g, x + w / 2, y, w * .38, w * .4, 1.4); R(g, x + w * .1, y - 6, w * .8, 6, 1.2); L(g, x + w / 2, y - w * .4, x + w / 2, y - w * .4 - 30, 1.2); }
      else { R(g, x + w * .2, y - 40, 16, 40, 1.2); R(g, x + w * .6, y - 30, 14, 30, 1.2); CL(g, [[x + w * .2 + 8, y - 44], [x + w * .1, y - 70], [x + w * .25, y - 96], [x + w * .1, y - 130]], 1.1); }
      for (let r = y + 20; r < 880; r += 34) for (let c = x + 10; c < x + w - 14; c += 22) if (hs(c, r) < .6) R(g, c, r, 9, 14, .9, hs(r, c) < .5 ? K : PAP);
    });
  }
  // igreja distante
  add(140, 1340, 300, 1460, 900, g => {
    R(g, 1360, 520, 80, 380, 1.4); hR(g, 1360, 520, 80, 380, PI / 2, 5, .6); PG(g, [[1356, 520], [1400, 330], [1444, 520]], 1.4); hP(g, [[1400, 330], [1444, 520], [1400, 520]], PI / 2, 2.6, .6);
    L(g, 1400, 330, 1400, 290, 1.4); L(g, 1388, 304, 1412, 304, 1.4); AR(g, 1400, 600, 18, 26, PI, TAU, 1.2); E(g, 1400, 580, 10, 10, 1.2);
  });
}
function torreRelogio() {
  const x = 1962, w = 176, cx = x + w / 2;
  add(300, x - 30, 40, x + w + 30, 1300, g => {
    R(g, x, 270, w, 1030, 2.2); tijolos(g, x, 270, w, 1030, 26, 11, .7, .3, 3); hR(g, x + w - 34, 270, 34, 1030, PI / 2, 3, .7);
    R(g, x - 14, 250, w + 28, 22, 2.2); hR(g, x - 14, 262, w + 28, 10, 0, 2.2, .7);
    PG(g, [[x - 16, 250], [cx, 70], [x + w + 16, 250]], 2.4); telhas(g, pP([[x - 16, 250], [cx, 70], [x + w + 16, 250]]), x - 20, 70, x + w + 20, 250, 16, 9, .8); hP(g, [[cx, 70], [x + w + 16, 250], [cx + 30, 250]], PI / 2, 2.6, .7);
    L(g, cx, 70, cx, 22, 2); PG(g, [[cx, 30], [cx + 30, 38], [cx, 46]], 1.6, K); L(g, cx - 16, 52, cx + 16, 52, 1.6);
    // mostrador (decoy do relógio de bolso)
    E(g, cx, 390, 68, 68, 3); E(g, cx, 390, 58, 58, 1.4, PAP);
    g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.moveTo(cx + Math.cos(a) * 54, 390 + Math.sin(a) * 54); g.lineTo(cx + Math.cos(a) * 46, 390 + Math.sin(a) * 46); } g.lineWidth = 2; g.strokeStyle = K; g.stroke();
    texto(g, 'XII', cx, 350, 12, 'center', 0, '700'); L(g, cx, 390, cx + 20, 360, 3); L(g, cx, 390, cx - 34, 396, 2.4); E(g, cx, 390, 4, 4, 0, K);
    for (const yy of [520, 640]) { AR(g, cx, yy, 30, 30, PI, TAU, 2); L(g, cx - 30, yy, cx - 30, yy + 60, 2); L(g, cx + 30, yy, cx + 30, yy + 60, 2); hR(g, cx - 28, yy - 26, 56, 86, .9, 2.6, .8); L(g, cx, yy - 30, cx, yy + 60, 1.6); }
  });
}

/* ---------- janela ---------- */
function janela(g, x, y, w, h, o) {
  o = o || {};
  if (o.arco) { R(g, x - 6, y - 8, w + 12, h + 14, 2.4); AR(g, x + w / 2, y - 6, w / 2 + 6, w * .35, PI, TAU, 2.4); }
  else { R(g, x - 7, y - 10, w + 14, 10, 2.2); hR(g, x - 7, y - 3, w + 14, 3, 0, 1.5, .7); }
  R(g, x, y, w, h, 2.6);
  if (o.escura !== false) { xR(g, x, y, w, h, 3, .8); }
  if (o.cortina) { const c1 = [[x + 2, y + 2], [x + w * .38, y + 2], [x + w * .2, y + h * .6], [x + w * .3, y + h - 2], [x + 2, y + h - 2]]; PG(g, c1, 1.6); for (let i = 1; i < 4; i++) CL(g, [[x + w * i * .08, y + 4], [x + w * i * .06, y + h * .6], [x + w * i * .07, y + h - 4]], .8);
    const c2 = [[x + w - 2, y + 2], [x + w * .62, y + 2], [x + w * .8, y + h * .6], [x + w * .7, y + h - 2], [x + w - 2, y + h - 2]]; PG(g, c2, 1.6); hP(g, c2, PI / 2, 3, .7); }
  if (o.dentro) o.dentro(g);
  L(g, x + w / 2, y, x + w / 2, y + h, 2.2); L(g, x, y + h * .45, x + w, y + h * .45, 2.2);
  R(g, x - 9, y + h, w + 18, 8, 2.2); hR(g, x - 9, y + h + 8, w + 18, 6, 0, 1.8, .8);
  if (o.vasos) { R(g, x - 4, y + h - 14, w + 8, 14, 1.8); madeira(g, x - 4, y + h - 14, w + 8, 14, true, .8, x); for (let i = 0; i < 4; i++) { const fx = x + 6 + i * (w - 10) / 3; CL(g, [[fx, y + h - 14], [fx - 3, y + h - 26], [fx + 1, y + h - 34]], 1.1); E(g, fx + 1, y + h - 37, 5, 5, 1.2); E(g, fx + 1, y + h - 37, 1.6, 1.6, 0, K); E(g, fx - 6, y + h - 24, 4, 2, 1, PAP, .5); } }
  if (o.persiana) for (const sg of [-1, 1]) { const px = sg < 0 ? x - 7 - w * .42 : x + w + 7; R(g, px, y - 2, w * .42, h + 4, 2); g.beginPath(); for (let yy = y + 4; yy < y + h; yy += 6) { g.moveTo(px + 3, yy); g.lineTo(px + w * .42 - 3, yy + 2); } g.lineWidth = 1; g.strokeStyle = K; g.stroke(); }
}

/* ---------- casa da esquerda ---------- */
function casaEsq() {
  const x0 = 40, x1 = 560, top = 600, base = 1445;
  add(1300, x0 - 10, top, x1 + 10, base, g => {
    R(g, x0, top, x1 - x0, base - top, 3.2); tijolos(g, x0, top, x1 - x0, base - top, 34, 13, .8, .32, 11);
    hR(g, x1 - 46, top, 46, base - top, 1.15, 3.6, .8);
    for (const yy of [880, 1170]) { R(g, x0 - 10, yy, x1 - x0 + 20, 16, 2.4); hR(g, x0 - 10, yy + 16, x1 - x0 + 20, 8, 0, 2.2, .8); }
    R(g, x0, base - 64, x1 - x0, 64, 2.4); g.beginPath(); for (let x = x0 + 40; x < x1; x += 70) { g.moveTo(x, base - 64); g.lineTo(x, base); } g.moveTo(x0, base - 32); g.lineTo(x1, base - 32); g.lineWidth = 1.4; g.strokeStyle = K; g.stroke();
    // cano de calha
    R(g, x1 - 26, top, 12, base - top, 1.8); for (let yy = top + 60; yy < base; yy += 140) R(g, x1 - 30, yy, 20, 8, 1.4);
  });
  // telhado mansarda
  add(1301, x0 - 30, 430, x1 + 30, 640, g => {
    const p = [[x0 - 20, 610], [x0 + 30, 460], [x1 - 30, 460], [x1 + 20, 610]]; PG(g, p, 3); telhas(g, pP(p), x0 - 20, 460, x1 + 20, 610, 22, 11, 1);
    hP(g, [[x1 - 30, 460], [x1 + 20, 610], [x1 - 80, 610], [x1 - 110, 460]], PI / 2, 2.8, .8);
    R(g, x0 - 24, 604, x1 - x0 + 48, 14, 2.4); hR(g, x0 - 24, 612, x1 - x0 + 48, 6, 0, 2, .7);
    for (const dx of [250, 400]) { R(g, dx, 490, 70, 80, 2.4); PG(g, [[dx - 12, 492], [dx + 35, 448], [dx + 82, 492]], 2.4); hP(g, [[dx + 35, 448], [dx + 82, 492], [dx + 35, 492]], PI / 2, 2.4, .7); R(g, dx + 12, 506, 46, 56, 1.8); xR(g, dx + 12, 506, 46, 56, 3, .7); L(g, dx + 35, 506, dx + 35, 562, 1.6); }
    // chaminé
    R(g, 330, 400, 46, 64, 2.4); tijolos(g, 330, 400, 46, 64, 15, 8, .8, .9, 4); R(g, 324, 392, 58, 10, 2.2);
    CL(g, [[352, 390], [340, 360], [358, 330], [340, 300], [352, 270]], 1.4);
  });
  // torre redonda
  add(1302, x0 - 20, 270, 230, 1445, g => {
    R(g, x0, 480, 170, 965, 3); hR(g, x0 + 120, 480, 50, 965, PI / 2, 3, .8); hR(g, x0, 480, 18, 965, PI / 2, 4, .7);
    PG(g, [[x0 - 14, 480], [x0 + 85, 300], [x0 + 184, 480]], 3); telhas(g, pP([[x0 - 14, 480], [x0 + 85, 300], [x0 + 184, 480]]), x0 - 14, 300, x0 + 184, 480, 18, 10, .9); hP(g, [[x0 + 85, 300], [x0 + 184, 480], [x0 + 110, 480]], PI / 2, 2.4, .8);
    L(g, x0 + 85, 300, x0 + 85, 248, 2.2); PG(g, [[x0 + 85, 252], [x0 + 130, 262], [x0 + 112, 270], [x0 + 130, 280], [x0 + 85, 278]], 1.8); hP(g, [[x0 + 85, 252], [x0 + 130, 262], [x0 + 112, 270], [x0 + 130, 280], [x0 + 85, 278]], 0, 2.4, .8);
    R(g, x0 - 10, 474, 190, 14, 2.4);
    for (const yy of [530, 720, 960, 1210]) janela(g, x0 + 55, yy, 60, 110, { arco: true, cortina: yy === 720 });
  });
  // janelas da fachada
  const js = [[250, 650], [410, 650], [250, 930], [410, 930], [250, 1225]];
  js.forEach(([x, y], i) => add(1310, x - 30, y - 30, x + 100, y + 160, g => janela(g, x, y, 70, 120, { cortina: i % 2 === 0, vasos: i === 1, persiana: i === 3, escura: i !== 4, dentro: i === 4 ? gg => { MIU.globo(gg); } : null })));
  // porta
  add(1440, 380, 1210, 540, 1450, g => {
    R(g, 400, 1222, 112, 220, 3); AR(g, 456, 1222, 56, 34, PI, TAU, 3); hR(g, 400, 1222, 112, 220, PI / 2, 4, .8);
    R(g, 412, 1236, 40, 90, 2); R(g, 460, 1236, 40, 90, 2); R(g, 412, 1336, 40, 96, 2); R(g, 460, 1336, 40, 96, 2);
    E(g, 450, 1340, 5, 5, 1.6, K); anel(g, 456, 1290, 9, 5, 2); texto(g, 'Nº 7', 456, 1200, 16);
    R(g, 384, 1430, 144, 12, 2.2); R(g, 372, 1440, 168, 10, 2.2);
  });
  // sacada com gato
  add(1180, 210, 1000, 520, 1180, g => {
    R(g, 220, 1150, 290, 14, 2.6); hR(g, 220, 1164, 290, 8, 0, 2, .7);
    R(g, 220, 1050, 290, 10, 2.4);
    for (let x = 230; x < 505; x += 18) { CF(g, [[x - 3, 1060], [x + 3, 1060], [x + 5, 1090], [x + 2, 1115], [x + 4, 1145], [x - 4, 1145], [x - 2, 1115], [x - 5, 1090]], 1.3); }
    // vasos na sacada
    g.save(); g.translate(260, 1050); MIU.vaso(g, .3); g.restore(); g.save(); g.translate(470, 1050); MIU.vaso(g, .8); g.restore();
    // gato sentado no corrimão
    E(g, 385, 1020, 30, 30, 2.4); dentro(g, pE(385, 1020, 30, 30), () => hR(g, 360, 990, 60, 60, .6, 3, .8)); CL(g, [[410, 1040], [440, 1046], [452, 1080], [440, 1110]], 3.2); cab(g, 380, 980, 22, 'gato');
  });
  // hera subindo a parede
  add(1320, 30, 700, 240, 1445, g => {
    CL(g, [[70, 1440], [90, 1300], [60, 1150], [100, 1000], [80, 850], [120, 720]], 2);
    const Q = rnd(3); for (let i = 0; i < 46; i++) { const t = i / 46, y = 1430 - t * 710, x = 80 + Math.sin(t * 9) * 26 + (Q() - .5) * 60, s = 7 + Q() * 6; PG(g, [[x, y], [x - s, y - s * .6], [x - s * .4, y - s * 1.5], [x + s * .4, y - s * 1.2], [x + s, y - s * .4]], 1.3); L(g, x, y, x, y - s * .9, .7); }
  });
}

/* ---------- loja (ateliê) ---------- */
function loja() {
  const x0 = 560, x1 = 1420, top = 720, base = 1445;
  add(1305, x0, top - 40, x1, base, g => {
    R(g, x0, top, x1 - x0, base - top, 3.2); tijolos(g, x0, top, x1 - x0, base - top, 30, 12, .8, .28, 21);
    R(g, x0 - 12, top - 26, x1 - x0 + 24, 30, 2.8); g.beginPath(); for (let x = x0; x < x1; x += 18) { g.moveTo(x, top + 4); g.lineTo(x, top + 14); g.lineTo(x + 9, top + 14); g.lineTo(x + 9, top + 4); } g.lineWidth = 1.4; g.strokeStyle = K; g.stroke(); hR(g, x0 - 12, top + 14, x1 - x0 + 24, 10, 0, 2, .7);
    hR(g, x1 - 40, top, 40, base - top, 1.1, 3.4, .8);
    // letreiro
    R(g, 620, 890, 760, 92, 3); R(g, 632, 900, 736, 72, 1.2, 0); texto(g, 'Ateliê de Tinta', 1000, 937, 54); texto(g, '— desde 1887 —', 1000, 968, 13, 'center', 0, 'italic');
    for (const xx of [650, 1350]) { E(g, xx, 936, 12, 12, 1.6); hE(g, xx + 3, 939, 10, 10, .8, 2, .7); }
    R(g, x0, base - 40, x1 - x0, 40, 2.4);
  });
  // janelas de cima
  [[620, 760], [800, 760], [1060, 760], [1240, 760]].forEach(([x, y], i) => add(1306, x - 20, y - 20, x + 110, y + 130, g => janela(g, x, y, 80, 96, { cortina: i !== 2, vasos: i === 3, escura: i !== 2, dentro: i === 2 ? gg => { cab(gg, x + 40, y + 70, 24, 'rato'); R(gg, x + 6, y + 88, 68, 8, 1.6); } : null })));
  // vitrine
  add(1410, 600, 1020, 1150, 1445, g => {
    R(g, 610, 1080, 520, 330, 3.4); R(g, 624, 1094, 492, 302, 2);
    // interior: prateleiras, quadros, potes
    hR(g, 624, 1094, 492, 302, PI / 2, 6, .5);
    R(g, 640, 1110, 120, 90, 2.4); R(g, 652, 1122, 96, 66, 1.2); CL(g, [[656, 1180], [680, 1150], [700, 1165], [740, 1130]], 1.4); E(g, 728, 1140, 8, 8, 1.2);
    R(g, 780, 1120, 80, 110, 2.4); R(g, 790, 1130, 60, 90, 1.2); cab(g, 820, 1172, 20, 'gato'); hR(g, 790, 1190, 60, 30, .7, 2.4, .7);
    R(g, 880, 1108, 70, 56, 2.2); hR(g, 886, 1114, 58, 44, .4, 2.2, .7);
    R(g, 630, 1300, 480, 10, 2.2); R(g, 630, 1236, 300, 8, 2);
    const Q = rnd(12); let x = 642; const tps = ['garrafa', 'pote', 'frasco', 'lata', 'caneca', 'vela2', 'garrafa', 'pote', 'frasco'];
    for (let i = 0; i < 9; i++) { g.save(); g.translate(x, 1236); g.scale(.85, .85); MIU[tps[i]](g, Q()); g.restore(); x += 30; }
    x = 642; const t2 = ['pilha', 'relogiomesa', 'ampulheta', 'globo', 'chaleira', 'garrafa', 'frasco', 'regador', 'pote', 'caneca', 'vaso', 'lata', 'novelo'];
    for (let i = 0; i < 13; i++) { if (x > 960 && x < 1040) { x += 20; } g.save(); g.translate(x, 1300); g.scale(.9, .9); MIU[t2[i]](g, Q()); g.restore(); x += 36; }
    // busto
    R(g, 1040, 1150, 50, 86, 2); cab(g, 1065, 1120, 26, 'urso'); CF(g, [[1030, 1150], [1100, 1150], [1090, 1170], [1040, 1170]], 1.8);
    // reflexos no vidro
    g.beginPath(); for (const [a, b] of [[700, 1094], [740, 1094], [1000, 1094], [1030, 1094]]) { g.moveTo(a, b); g.lineTo(a - 80, b + 300); } g.lineWidth = 3; g.strokeStyle = PAP; g.stroke(); g.lineWidth = 1; g.strokeStyle = K; g.beginPath(); g.moveTo(720, 1094); g.lineTo(640, 1394); g.stroke();
    R(g, 610, 1396, 520, 14, 2.4); R(g, 600, 1410, 540, 35, 2.6); madeira(g, 600, 1410, 540, 35, true, 1, 7);
    // banquinho e pedestal do bule (o bule entra por cima)
    R(g, 968, 1336, 64, 6, 1.6); L(g, 976, 1342, 972, 1396, 2); L(g, 1024, 1342, 1028, 1396, 2);
  });
  // toldo listrado
  add(1416, 580, 990, 1160, 1110, g => {
    const p = [[600, 1000], [1140, 1000], [1160, 1080], [580, 1080]]; PG(g, p, 2.8);
    dentro(g, pP(p), () => { for (let i = 0; i < 14; i += 2) { const a = 600 + i * 540 / 14, b = 580 + i * 580 / 14; hP(g, [[a, 1000], [a + 540 / 14, 1000], [b + 580 / 14, 1080], [b, 1080]], PI / 2 + .1, 2.4, .8); } });
    g.beginPath(); for (let i = 0; i < 14; i++) { const b = 580 + i * 580 / 14; g.moveTo(b + 580 / 14, 1080); g.arc(b + 290 / 14, 1080, 290 / 14, 0, PI); } g.fillStyle = PAP; g.fill(); g.lineWidth = 2.2; g.strokeStyle = K; g.stroke();
    dentro(g, gg => { for (let i = 0; i < 14; i += 2) { const b = 580 + i * 580 / 14; gg.moveTo(b + 580 / 14, 1080); gg.arc(b + 290 / 14, 1080, 290 / 14, 0, PI); } }, () => hR(g, 580, 1080, 600, 22, PI / 2, 2.4, .8));
    for (const xx of [600, 1140]) L(g, xx, 1000, xx + (xx < 900 ? -8 : 8), 970, 2);
  });
  // porta com suporte do sino
  add(1440, 1150, 1030, 1400, 1450, g => {
    R(g, 1170, 1100, 150, 340, 3); hR(g, 1170, 1100, 150, 340, PI / 2, 4.5, .7);
    R(g, 1186, 1118, 118, 160, 2.4, PAP); xR(g, 1186, 1118, 118, 160, 3.2, .7); L(g, 1245, 1118, 1245, 1278, 2); texto(g, 'ABERTO', 1245, 1200, 13, 'center', -.1, '700');
    R(g, 1186, 1296, 118, 130, 2.2); R(g, 1200, 1310, 90, 100, 1.4, 0); E(g, 1296, 1300, 5, 5, 1.6, K);
    R(g, 1160, 1088, 170, 14, 2.4);
    // suporte do sino
    L(g, 1322, 1040, 1380, 1040, 3); L(g, 1322, 1028, 1322, 1060, 3); CL(g, [[1330, 1040], [1350, 1060], [1372, 1040]], 1.6); L(g, 1338, 1040, 1338, 1048, 1.4);
    R(g, 1150, 1436, 190, 10, 2.2);
  });
  // telhado: chaminés, caixa d'água, cadeira com guarda-chuva
  add(680, 560, 520, 1420, 700, g => {
    for (const [x, h] of [[640, 120], [1120, 160]]) { R(g, x, 694 - h, 54, h, 2.6); tijolos(g, x, 694 - h, 54, h, 16, 8, .8, .9, x); hR(g, x + 38, 694 - h, 16, h, PI / 2, 2.4, .7); R(g, x - 6, 686 - h, 66, 12, 2.4); for (const dx of [10, 30]) R(g, x + dx, 666 - h, 12, 20, 1.8); }
    // fumaça
    nuvem(g, 1150, 470, 110, 50, 31, 1.2, false); nuvem(g, 1110, 420, 80, 40, 32, 1.1, false);
    // tanque
    R(g, 880, 580, 120, 100, 2.4); madeira(g, 880, 580, 120, 100, true, 1, 3); for (const yy of [600, 650]) L(g, 880, yy, 1000, yy, 2.4); PG(g, [[872, 580], [940, 540], [1008, 580]], 2.4); hP(g, [[940, 540], [1008, 580], [940, 580]], PI / 2, 2.4, .7);
    L(g, 890, 680, 886, 696, 2.4); L(g, 990, 680, 994, 696, 2.4);
    // claraboia
    PG(g, [[760, 694], [790, 650], [840, 650], [860, 694]], 2.2); hP(g, [[760, 694], [790, 650], [840, 650], [860, 694]], .6, 3, .7);
  });
  // cadeira de praia sob o guarda-chuva (o item fica por cima)
  add(700, 1220, 600, 1400, 700, g => { PL(g, [[1250, 696], [1290, 640], [1310, 640]], 2.4); PL(g, [[1240, 660], [1300, 696]], 2.4); PL(g, [[1270, 640], [1250, 696]], 2); hP(g, [[1250, 664], [1290, 640], [1306, 646], [1270, 690]], .3, 2.6, .7); MIU.livro ? (g.save(), g.translate(1340, 696), MIU.caneca(g), g.restore()) : 0; });
  // mastro do varal no telhado
  add(681, 590, 560, 610, 700, g => { L(g, 600, 694, 600, 570, 3); L(g, 590, 580, 612, 580, 2.4); });
}

/* ---------- galpão atrás da máquina ---------- */
function galpao() {
  const x0 = 1420, x1 = 2620, top = 680, base = 1445;
  add(1200, x0, 560, x1, base, g => {
    R(g, x0, top, x1 - x0, base - top, 3); tijolos(g, x0, top, x1 - x0, base - top, 32, 12, .7, .45, 33);
    // telhado em dente de serra
    for (let x = x0; x < x1; x += 200) { const p = [[x, top], [x + 150, 590], [x + 160, 590], [x + 200, top]]; PG(g, p, 2.6); hP(g, [[x + 150, 590], [x + 160, 590], [x + 200, top], [x + 160, top]], PI / 2, 2.6, .8); dentro(g, pP(p), () => { g.beginPath(); for (let k = 1; k < 6; k++) { g.moveTo(x + k * 26, top); g.lineTo(x + k * 26 + (150 - k * 26) * .0 + 0, top - k * 15); } g.lineWidth = .9; g.strokeStyle = K; g.stroke(); }); }
    R(g, x0 - 8, top - 6, x1 - x0 + 16, 16, 2.4);
    // grandes janelas em arco
    for (const x of [1460, 1980, 2400]) { R(g, x, 760, 160, 280, 2.6); AR(g, x + 80, 760, 80, 60, PI, TAU, 2.6); xR(g, x, 760, 160, 280, 3.2, .7); for (let k = 1; k < 4; k++) L(g, x + k * 40, 700, x + k * 40, 1040, 1.6); for (let k = 1; k < 5; k++) L(g, x, 760 + k * 56, x + 160, 760 + k * 56, 1.6); R(g, x - 8, 1040, 176, 10, 2.2); }
    texto(g, 'OFICINA MECÂNICA', 2020, 728, 30, 'center', 0, '700');
  });
  // guindaste no alto do galpão
  add(1450, 2160, 540, 2640, 1060, g => {
    L(g, 2580, 680, 2580, 600, 6); PL(g, [[2580, 600], [2260, 640]], 5); PL(g, [[2580, 640], [2260, 640]], 2.4);
    g.beginPath(); for (let x = 2280; x < 2580; x += 30) { g.moveTo(x, 640); g.lineTo(x + 15, 640 - (x + 15 - 2260) * .125); g.lineTo(x + 30, 640); } g.lineWidth = 1.6; g.strokeStyle = K; g.stroke();
    E(g, 2268, 642, 10, 10, 2, PAP);
    g.beginPath(); for (let y = 652; y < 900; y += 10) { g.moveTo(2268 + 3.5, y + 5); g.ellipse(2268, y + 5, 3.5, 5, 0, 0, TAU); } g.lineWidth = 1.4; g.stroke();
    CL(g, [[2268, 900], [2268, 920], [2284, 940], [2270, 950]], 4);
    // caixote suspenso
    L(g, 2268, 920, 2210, 960, 1.4); L(g, 2268, 920, 2326, 960, 1.4); R(g, 2200, 960, 136, 90, 2.6); madeira(g, 2200, 960, 136, 90, false, 1.2, 9); PL(g, [[2200, 960], [2336, 1050]], 2.4); texto(g, 'FRÁGIL', 2268, 1005, 18, 'center', -.05, '700');
  });
}

/* ---------- a máquina ---------- */
function maquina() {
  // chaminé
  add(1500, 1660, 440, 1780, 1300, g => {
    R(g, 1680, 520, 80, 780, 2.8); hR(g, 1730, 520, 30, 780, PI / 2, 2.6, .8); hR(g, 1680, 520, 10, 780, PI / 2, 3, .7);
    for (let y = 560; y < 1280; y += 110) { R(g, 1674, y, 92, 14, 2.2); rebites(g, 1682, y + 7, 1758, y + 7, 6, 1.8); }
    PG(g, [[1660, 520], [1780, 520], [1770, 480], [1670, 480]], 2.6); hP(g, [[1740, 520], [1780, 520], [1770, 480], [1740, 480]], PI / 2, 2.4, .8);
    E(g, 1720, 480, 50, 8, 2.2, K);
  });
  add(1501, 1300, 160, 1760, 500, g => { nuvem(g, 1690, 430, 120, 60, 51, 1.6); nuvem(g, 1590, 370, 170, 72, 52, 1.6); nuvem(g, 1450, 300, 200, 80, 53, 1.5); nuvem(g, 1360, 220, 170, 60, 54, 1.3); });
  // engrenagens no alto
  add(1560, 1760, 870, 2200, 1280, g => {
    R(g, 1780, 930, 400, 20, 2.4); L(g, 1800, 950, 1800, 1260, 6); L(g, 2160, 950, 2160, 1260, 6); hR(g, 1780, 940, 400, 10, 0, 2, .7);
    engr(g, 1880, 1090, 96, 18, 2.6, .1); engr(g, 2036, 1012, 64, 13, 2.4, .3); engr(g, 2100, 1150, 50, 11, 2.2, .05); engr(g, 1990, 1190, 36, 9, 2, .2);
  });
  // volante
  add(1590, 2030, 1030, 2490, 1500, g => {
    const cx = 2262, cy = 1262, r = 214;
    anel(g, cx, cy, r, r - 26, 3); dentro(g, gg => { gg.moveTo(cx + r, cy); gg.arc(cx, cy, r, 0, TAU); gg.moveTo(cx + r - 26, cy); gg.arc(cx, cy, r - 26, 0, TAU, true); }, () => hE(g, cx + 60, cy + 60, r, r, .8, 2.8, .8));
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .2; cap(g, cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, cx + Math.cos(a) * (r - 24), cy + Math.sin(a) * (r - 24), 8, 2.2, PAP, 6); }
    E(g, cx, cy, 40, 40, 2.6); E(g, cx, cy, 18, 18, 2, K); E(g, cx - 5, cy - 5, 5, 5, 0, PAP);
    // biela
    cap(g, cx + 120, cy - 40, 2060, 1390, 10, 2.4); E(g, cx + 120, cy - 40, 12, 12, 2, PAP);
    // pedestal
    PG(g, [[cx - 60, 1560], [cx - 20, cy + 30], [cx + 20, cy + 30], [cx + 60, 1560]], 2.6); hP(g, [[cx, cy + 30], [cx + 20, cy + 30], [cx + 60, 1560], [cx + 10, 1560]], PI / 2, 2.4, .8);
  });
  // caldeira
  add(1600, 1520, 1220, 2090, 1570, g => {
    const x0 = 1560, x1 = 2060, y0 = 1240, y1 = 1560, cy = (y0 + y1) / 2;
    R(g, x0, y0, x1 - x0, y1 - y0, 3); dentro(g, pR(x0, y0, x1 - x0, y1 - y0), () => { hR(g, x0, cy + 70, x1 - x0, 90, 0, 3, .8); hR(g, x0, cy + 110, x1 - x0, 50, 0, 2, .8); hR(g, x0, y0, x1 - x0, 24, 0, 3.4, .7); });
    for (let x = x0 + 90; x < x1; x += 110) { L(g, x, y0, x, y1, 1.8); rebites(g, x - 6, y0 + 10, x - 6, y1 - 10, 14, 1.8); }
    E(g, x1, cy, 40, (y1 - y0) / 2, 3); hE(g, x1 + 10, cy + 20, 30, 120, PI / 2, 2.6, .7);
    E(g, x0, cy, 40, (y1 - y0) / 2, 3); E(g, x0, cy, 30, (y1 - y0) / 2 - 12, 1.2, 0);
    // fornalha
    R(g, 1590, 1440, 150, 100, 2.8, K); R(g, 1604, 1452, 122, 76, 1.6, PAP); for (let x = 1612; x < 1726; x += 12) L(g, x, 1454, x, 1526, 2.6); CL(g, [[1620, 1528], [1640, 1500], [1650, 1516], [1670, 1484], [1690, 1512], [1710, 1494], [1724, 1528]], 1.2);
    // manômetros (decoys do relógio)
    for (const [x, y, r] of [[1652, 1322, 34], [1760, 1300, 26], [1950, 1320, 30], [1830, 1500, 22]]) {
      L(g, x, y + r, x, y + r + 24, 5); E(g, x, y, r + 5, r + 5, 2.6); E(g, x, y, r, r, 1.4, PAP); AR(g, x, y, r * .78, r * .78, PI * .8, PI * 2.2, 1);
      g.beginPath(); for (let i = 0; i <= 8; i++) { const a = PI * .8 + i / 8 * PI * 1.4; g.moveTo(x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .78); g.lineTo(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62); } g.lineWidth = 1; g.strokeStyle = K; g.stroke();
      L(g, x, y, x + Math.cos(hs(x, y) * 4 + 3) * r * .7, y + Math.sin(hs(x, y) * 4 + 3) * r * .7, 2); E(g, x, y, 3, 3, 0, K);
    }
    // registros (volantes de válvula)
    for (const [x, y, r] of [[1880, 1270, 22], [2010, 1450, 18]]) { L(g, x, y, x, y + 30, 6); anel(g, x, y, r, r - 5, 2.2); L(g, x - r, y, x + r, y, 2); L(g, x, y - r, x, y + r, 2); E(g, x, y, 4, 4, 1.4, K); }
  });
  // canos
  add(1610, 1480, 1000, 2120, 1600, g => {
    const cano = (pts, w) => { g.beginPath(); wob(g, pts, false, .4); g.lineJoin = 'round'; g.lineCap = 'butt'; g.lineWidth = w + 5; g.strokeStyle = K; g.stroke(); g.lineWidth = w; g.strokeStyle = PAP; g.stroke(); g.beginPath(); wob(g, pts.map(p => [p[0] + w * .22, p[1] + w * .22]), false, .3); g.lineWidth = w * .2; g.strokeStyle = K; g.setLineDash([2, 3]); g.stroke(); g.setLineDash([]); };
    cano([[1600, 1240], [1600, 1120], [1790, 1120], [1790, 1010]], 22); cano([[1500, 1580], [1500, 1400], [1560, 1400]], 18);
    cano([[2060, 1250], [2060, 1180], [2120, 1180]], 16);
    for (const [x, y] of [[1600, 1180], [1700, 1120], [1790, 1060], [1500, 1480]]) { R(g, x - 17, y - 6, 34, 12, 2, PAP); rebites(g, x - 11, y, x + 11, y, 2, 1.6); }
    // apito
    R(g, 1960, 1196, 20, 44, 2.2); PG(g, [[1956, 1196], [1984, 1196], [1978, 1170], [1962, 1170]], 2); CL(g, [[1970, 1166], [1950, 1130], [1975, 1100], [1952, 1070]], 1.2);
  });
  // plataforma
  add(1660, 1470, 1550, 2540, 1670, g => {
    R(g, 1480, 1560, 1040, 26, 2.8); madeira(g, 1480, 1560, 1040, 26, true, 1, 2);
    R(g, 1490, 1586, 1020, 70, 2.6); for (let x = 1490; x < 2510; x += 102) { L(g, x, 1586, x, 1656, 1.6); rebites(g, x + 8, 1596, x + 8, 1646, 4, 1.6); }
    hR(g, 1490, 1586, 1020, 70, .3, 4, .7); hR(g, 1490, 1626, 1020, 30, 0, 2.6, .8);
    // escadinha e alavanca
    PG(g, [[2420, 1560], [2440, 1480], [2452, 1480], [2432, 1560]], 1.8); L(g, 2425, 1530, 2446, 1530, 1.6); L(g, 2430, 1505, 2449, 1505, 1.6);
    L(g, 2380, 1560, 2350, 1440, 4); E(g, 2350, 1436, 11, 11, 2.2, K); R(g, 2366, 1544, 30, 16, 2);
  });
  // ratinho maquinista
  add(1562, 2080, 1420, 2200, 1565, g => figura(g, 2140, 1560, .5, { cab: 'rato', roupa: 'macacao', bone: true, chapeu: 'bone', m1: [-40, -150], m2: [40, -96], objeto: gg => { MIU.chaveinglesa && (gg.save(), gg.translate(46, -100), gg.rotate(-1.1), MIU.chaveinglesa(gg), gg.restore()); } }));
  // esteira saindo da máquina
  add(1580, 2380, 1340, 2660, 1450, g => {
    PL(g, [[2400, 1440], [2640, 1360]], 3); PL(g, [[2400, 1420], [2640, 1340]], 3); E(g, 2400, 1430, 12, 12, 2.2); E(g, 2640, 1350, 12, 12, 2.2);
    for (let i = 0; i < 9; i++) { const x = 2410 + i * 26; L(g, x, 1440 - (x - 2400) / 3, x, 1420 - (x - 2400) / 3, 1); }
    for (const [x, t] of [[2460, 'caixa'], [2560, 'lata']]) { g.save(); g.translate(x, 1418 - (x - 2400) / 3); g.rotate(-.32); g.scale(.7, .7); MIU[t](g, .4); g.restore(); }
  });
  // cordão de globos de luz (decoys da lâmpada)
  add(1460, 1420, 680, 2460, 920, g => {
    const pts = []; for (let t = 0; t <= 1; t += .05) pts.push([lerp(1420, 1740, t), 720 + Math.sin(t * PI) * 110]);
    const p2 = []; for (let t = 0; t <= 1; t += .05) p2.push([lerp(1760, 2268, t), 760 + Math.sin(t * PI) * 130]);
    PL(g, pts, 1.4, .3); PL(g, p2, 1.4, .3);
    for (const arr of [pts, p2]) for (let i = 2; i < arr.length - 1; i += 3) { const [x, y] = arr[i]; if (Math.abs(x - 1582) < 30) continue; L(g, x, y, x, y + 12, 1.2); R(g, x - 4, y + 10, 8, 7, 1.2, K); E(g, x, y + 28, 11, 11, 1.8); g.beginPath(); g.moveTo(x - 11, y + 28); g.lineTo(x + 11, y + 28); g.moveTo(x, y + 17); g.lineTo(x, y + 39); g.lineWidth = .9; g.stroke(); }
  });
  // fio que segura a lâmpada escondida
  add(1461, 1570, 780, 1600, 820, g => L(g, 1582, 790, 1582, 806, 1.2));
}

/* ---------- estufa e observatório ---------- */
function estufa() {
  const x0 = 2640, x1 = 3060;
  // girafa pintora atrás da estufa
  add(1250, 2620, 470, 2900, 1100, g => {
    const pesc = [[2780, 1100], [2760, 900], [2745, 720], [2730, 620], [2770, 610], [2795, 720], [2815, 900], [2840, 1100]];
    PG(g, pesc, 2.6); dentro(g, pP(pesc), () => { const Q = rnd(5); for (let i = 0; i < 9; i++) { const y = 640 + i * 52, x = 2770 + (Q() - .5) * 30 + (y - 640) * .05; const sp = [[x - 14, y], [x, y - 12], [x + 15, y - 4], [x + 10, y + 14], [x - 10, y + 12]]; PG(g, sp, 1.2); hP(g, sp, .8, 2.4, .8); } });
    // crina (o pente fica preso aqui)
    g.beginPath(); for (let y = 620; y < 1000; y += 7) { const x = 2735 + (y - 620) * .06; g.moveTo(x, y); g.lineTo(x - 12, y + 6); } g.lineWidth = 1.6; g.strokeStyle = K; g.stroke();
    cab(g, 2770, 580, 40, 'girafa');
    // pincel na boca
    L(g, 2820, 598, 2880, 640, 3.6); PG(g, [[2876, 634], [2904, 650], [2900, 664], [2872, 646]], 1.8, K);
    // cachecol
    PG(g, [[2738, 700], [2798, 694], [2802, 722], [2740, 728]], 2); hR(g, 2738, 694, 64, 34, PI / 2, 7, 2.6); cap(g, 2745, 715, 2712, 790, 8, 2); hR(g, 2700, 720, 56, 80, 0, 6, 2.2);
  });
  add(1440, x0 - 10, 700, x1 + 10, 1445, g => {
    R(g, x0, 1300, x1 - x0, 145, 3); tijolos(g, x0, 1300, x1 - x0, 145, 30, 12, .8, .8, 41);
    // vidro com plantas
    R(g, x0 + 10, 980, x1 - x0 - 20, 320, 2.6);
    dentro(g, pR(x0 + 10, 980, x1 - x0 - 20, 320), () => {
      // palmeira e samambaias dentro
      CL(g, [[2760, 1300], [2770, 1180], [2790, 1050]], 5);
      for (let i = 0; i < 8; i++) { const a = -PI + .2 + i * .38, ex = 2790 + Math.cos(a) * 130, ey = 1050 + Math.sin(a) * 60 + 30; const f = [[2790, 1050], [(2790 + ex) / 2, Math.min(1050, ey) - 30], [ex, ey]]; CL(g, f, 2); g.beginPath(); for (let t = .15; t < 1; t += .1) { const px = lerp(2790, ex, t), py = lerp(1050, ey, t) - Math.sin(t * PI) * 30; g.moveTo(px, py); g.lineTo(px + 6, py + 16); g.moveTo(px, py); g.lineTo(px - 6, py + 16); } g.lineWidth = 1; g.strokeStyle = K; g.stroke(); }
      folhagem(g, 2950, 1220, 200, 150, 61, 1.4, 3.4);
      for (const x of [2690, 2880, 3000]) { g.save(); g.translate(x, 1300); MIU.vaso(g, hs(x, 1)); g.restore(); }
      hR(g, x0, 980, x1 - x0, 320, -1.0, 9, .6);
    });
    for (let x = x0 + 10; x < x1 - 10; x += 46) L(g, x, 980, x, 1300, 2.2);
    for (const y of [1080, 1190]) L(g, x0 + 10, y, x1 - 10, y, 2);
    // teto arqueado
    const arco = eP(2850, 980, 210, 220, 0, PI, TAU);
    PG(g, [...arco], 2.8); dentro(g, pP(arco), () => { hR(g, x0, 760, x1 - x0, 220, -1.0, 8, .6); xR(g, 2960, 760, 110, 220, 3.4, .6); });
    for (let k = 1; k < 8; k++) { const a = PI + k / 8 * PI; L(g, 2850, 980, 2850 + Math.cos(a) * 210, 980 + Math.sin(a) * 220, 1.8); }
    for (const rr of [.45, .75]) AR(g, 2850, 980, 210 * rr, 220 * rr, PI, TAU, 1.6);
    R(g, x0, 972, x1 - x0, 14, 2.4); L(g, 2850, 760, 2850, 730, 2); E(g, 2850, 724, 6, 6, 1.6, K);
  });
  // torre do observatório
  add(1442, 3040, 560, 3290, 1445, g => {
    R(g, 3060, 840, 210, 605, 3); tijolos(g, 3060, 840, 210, 605, 28, 12, .8, .4, 71); hR(g, 3226, 840, 44, 605, PI / 2, 2.8, .8);
    E(g, 3165, 840, 112, 112, 3); R(g, 3046, 836, 238, 14, 2.6, PAP);
    const dome = eP(3165, 840, 112, 112, 0, PI, TAU); dentro(g, pP(dome), () => { hE(g, 3200, 820, 100, 90, .9, 3, .8); g.beginPath(); for (let k = -3; k <= 3; k++) { g.moveTo(3165, 728); g.quadraticCurveTo(3165 + k * 30, 760, 3165 + k * 36, 840); } g.lineWidth = 1.2; g.strokeStyle = K; g.stroke(); });
    R(g, 3138, 732, 30, 104, 2, K);
    // luneta
    cap(g, 3150, 790, 3010, 640, 14, 2.6, PAP, 20); hP(g, capP(3150, 790, 3010, 640, 14, 20), .9, 2.4, .7); for (const t of [.3, .6]) { const x = lerp(3150, 3010, t), y = lerp(790, 640, t); E(g, x, y, 18, 8, 2, PAP, -.8); }
    E(g, 3006, 636, 9, 22, 2.2, PAP, -.8);
    janela(g, 3110, 900, 70, 100, { arco: true });
    janela(g, 3110, 1110, 70, 100, { arco: true, cortina: true });
    R(g, 3120, 1300, 90, 145, 2.6); hR(g, 3120, 1300, 90, 145, PI / 2, 3.5, .8); E(g, 3195, 1376, 4, 4, 1.4, K);
  });
  // escada encostada e lata de tinta
  add(1446, 2600, 960, 2720, 1450, g => {
    L(g, 2612, 1446, 2668, 980, 4); L(g, 2660, 1446, 2712, 980, 4);
    for (let t = .06; t < 1; t += .075) { const y = lerp(1446, 980, t); L(g, lerp(2612, 2668, t), y, lerp(2660, 2712, t), y, 2.6); }
    L(g, 2690, 1130, 2696, 1146, 2);
    g.save(); g.translate(2700, 1270); MIU.balde(g); g.restore(); L(g, 2700, 1240, 2690, 1218, 1.4);
    CL(g, [[2708, 1250], [2714, 1264], [2709, 1276]], 2);
  });
}

/* ---------- casas da direita ---------- */
function casasDir() {
  add(1300, 3260, 330, 3630, 1445, g => {
    const x0 = 3270, x1 = 3610;
    R(g, x0, 560, x1 - x0, 885, 3); tijolos(g, x0, 560, x1 - x0, 885, 30, 12, .8, .3, 81); hR(g, x1 - 40, 560, 40, 885, 1.1, 3.4, .8);
    const tri = [[x0 - 22, 566], [3440, 380], [x1 + 22, 566]]; PG(g, tri, 3); telhas(g, pP(tri), x0 - 22, 380, x1 + 22, 566, 20, 10, .9); hP(g, [[3440, 380], [x1 + 22, 566], [3500, 566]], PI / 2, 2.6, .8);
    E(g, 3440, 470, 34, 34, 2.4); E(g, 3440, 470, 26, 26, 1.2, 0); xE(g, 3440, 470, 26, 26, 3, .7); L(g, 3414, 470, 3466, 470, 2); L(g, 3440, 444, 3440, 496, 2);
    // cata-vento com galo e rosa dos ventos (decoy da estrela)
    L(g, 3440, 380, 3440, 330, 2.4); L(g, 3420, 352, 3460, 352, 1.4); L(g, 3440, 342, 3440, 362, 1.4);
    texto(g, 'N', 3440, 338, 9, 'center', 0, '700'); CF(g, [[3410, 318], [3430, 300], [3450, 306], [3462, 296], [3466, 312], [3456, 320], [3470, 326], [3440, 330]], 1.8); hP(g, [[3410, 318], [3430, 300], [3450, 306], [3440, 330]], .5, 2.4, .7); E(g, 3456, 304, 2, 2, 0, K);
    R(g, x0 - 12, 900, x1 - x0 + 24, 14, 2.4); R(g, x0 - 12, 1180, x1 - x0 + 24, 14, 2.4);
  });
  [[3300, 620, {}], [3480, 620, { cortina: true }], [3300, 960, { escura: false, dentro: gg => { MIU.vela2 && (gg.save(), gg.translate(3384, 1056), MIU.vela2(gg), gg.restore()); } }], [3480, 960, { vasos: true }], [3300, 1240, { persiana: true }]].forEach(([x, y, o]) => add(1310, x - 50, y - 20, x + 130, y + 140, g => janela(g, x, y, 80, 100, o)));
  // loja de barcos no térreo
  add(1440, 3460, 1220, 3620, 1450, g => { R(g, 3480, 1236, 110, 204, 3); hR(g, 3480, 1236, 110, 204, PI / 2, 3.8, .8); R(g, 3494, 1250, 82, 84, 2, PAP); E(g, 3578, 1350, 4, 4, 1.4, K); texto(g, 'BARCOS', 3535, 1220, 16, 'center', 0, '700'); });
  // escada externa em zigue-zague
  add(1444, 3590, 700, 3680, 1450, g => { for (let k = 0; k < 3; k++) { const y0 = 1440 - k * 250, y1 = y0 - 250, a = k % 2 ? 3600 : 3670, b = k % 2 ? 3670 : 3600; L(g, a, y0, b, y1, 3); L(g, a, y0 - 30, b, y1 - 30, 1.6); for (let t = .1; t < 1; t += .12) L(g, lerp(a, b, t), lerp(y0, y1, t), lerp(a, b, t), lerp(y0, y1, t) - 30, 1.2); R(g, Math.min(a, b) - 10, y1 - 6, 90, 10, 2); } });
  // casa alta da direita
  add(1300, 3620, 280, 4000, 1445, g => {
    const x0 = 3630, x1 = 3990;
    R(g, x0, 640, x1 - x0, 805, 3); tijolos(g, x0, 640, x1 - x0, 805, 30, 12, .8, .35, 91); hR(g, x0, 640, 30, 805, 1.1, 3, .8);
    R(g, x0 - 12, 626, x1 - x0 + 24, 18, 2.6); hR(g, x0 - 12, 644, x1 - x0 + 24, 8, 0, 2, .7);
    // caixa d'água
    for (const x of [3700, 3880]) { L(g, x, 626, x + (x < 3800 ? 20 : -20), 480, 4); } L(g, 3710, 560, 3870, 520, 1.8); L(g, 3710, 520, 3870, 560, 1.8);
    R(g, 3690, 360, 200, 124, 2.8); madeira(g, 3690, 360, 200, 124, true, 1.1, 13); for (const y of [384, 430, 470]) L(g, 3690, y, 3890, y, 2.6); hR(g, 3850, 360, 40, 124, PI / 2, 2.4, .8);
    PG(g, [[3680, 362], [3790, 300], [3900, 362]], 2.6); hP(g, [[3790, 300], [3900, 362], [3790, 362]], PI / 2, 2.4, .8); L(g, 3790, 300, 3790, 290, 2);
    for (const [x, y] of [[3680, 700], [3820, 700], [3680, 900], [3820, 900]]) janela(g, x, y, 80, 110, { cortina: (x + y) % 3 === 0, persiana: y === 900 && x === 3820 });
  });
  // árvore grande
  add(1720, 3500, 840, 4000, 1730, g => {
    const tr = [[3830, 1730], [3850, 1500], [3840, 1320], [3880, 1330], [3890, 1500], [3910, 1730]];
    PG(g, [[3790, 1730], [3840, 1500], [3830, 1300], [3900, 1300], [3895, 1500], [3950, 1730]], 2.8); hP(g, [[3870, 1300], [3900, 1300], [3895, 1500], [3950, 1730], [3880, 1730]], PI / 2, 2.6, .8);
    g.beginPath(); for (let i = 0; i < 14; i++) { const x = 3835 + i * 6, y = 1360 + hs(i, 2) * 300; g.moveTo(x, y); g.quadraticCurveTo(x + 3, y + 30, x, y + 60); } g.lineWidth = 1; g.strokeStyle = K; g.stroke();
    PG(g, [...crv([[3846, 1350], [3780, 1270], [3650, 1214]]), ...crv([[3640, 1228], [3772, 1288], [3850, 1330]])], 2.2); PG(g, [...crv([[3874, 1330], [3930, 1230], [3995, 1170]]), ...crv([[3998, 1186], [3946, 1238], [3896, 1336]])], 2.2);
    folhagem(g, 3790, 1080, 460, 380, 101, 2, 3); folhagem(g, 3640, 1180, 240, 170, 102, 1.8, 3.2);
    // casinha de passarinho
    R(g, 3700, 1200, 54, 60, 2.4); PG(g, [[3692, 1202], [3727, 1170], [3762, 1202]], 2.4); E(g, 3727, 1226, 10, 10, 1.6, K); L(g, 3727, 1244, 3727, 1252, 2); L(g, 3727, 1260, 3727, 1300, 2.6);
  });
}

/* ---------- varal com roupas (decoys da meia) ---------- */
function varais() {
  add(758, 520, 560, 1000, 840, g => {
    const pts = []; for (let t = 0; t <= 1; t += .05) pts.push([lerp(540, 980, t), lerp(600, 640, t) + Math.sin(t * PI) * 60]);
    PL(g, pts, 1.4, .3);
    const yAt = x => { const t = (x - 540) / 440; return lerp(600, 640, t) + Math.sin(t * PI) * 60; };
    // camisa
    let x = 600, y = yAt(x); PG(g, [[x - 26, y], [x + 26, y], [x + 42, y + 18], [x + 30, y + 26], [x + 24, y + 18], [x + 24, y + 80], [x - 24, y + 80], [x - 24, y + 18], [x - 30, y + 26], [x - 42, y + 18]], 2); hR(g, x - 24, y, 48, 80, PI / 2, 6, 2.2); L(g, x, y + 4, x, y + 80, 1); for (const yy of [20, 40, 60]) E(g, x + 4, y + yy, 2, 2, 0, K);
    // calça
    x = 680; y = yAt(x); PG(g, [[x - 24, y], [x + 24, y], [x + 26, y + 96], [x + 6, y + 96], [x, y + 30], [x - 6, y + 96], [x - 26, y + 96]], 2); xR(g, x - 26, y, 52, 20, 3, .7); hR(g, x - 26, y + 20, 52, 76, .2, 3.6, .7);
    // meias decoys
    for (const [mx, tipo] of [[760, 0], [870, 1]]) { y = yAt(mx); g.save(); g.translate(mx, y + 38); g.rotate(tipo ? -.15 : .1); g.scale(.8, .8);
      const p = [[-13, -38], [9, -38], [9, 2], [24, 12], [33, 20], [30, 30], [16, 31], [-2, 28], [-14, 18], [-14, 0]]; CF(g, p, 2.8);
      dentro(g, pP(crv(p, 6, true)), () => { if (tipo) { xR(g, -20, -40, 60, 80, 3, .8); } else { R(g, -20, -30, 40, 6, 0, K); hE(g, 30, 24, 10, 12, .8, 2, .8); pont(g, null, -14, -20, 10, 20, 40, 3, 1.2); } });
      g.restore(); }
    // toalha
    x = 930; y = yAt(x); R(g, x - 30, y, 60, 70, 2); for (const yy of [52, 58]) L(g, x - 30, y + yy, x + 30, y + yy, 1.4); g.beginPath(); for (let xx = x - 28; xx < x + 30; xx += 5) { g.moveTo(xx, y + 70); g.lineTo(xx, y + 78); } g.lineWidth = 1; g.strokeStyle = K; g.stroke();
    // prendedores
    for (const px of [585, 616, 660, 700, 750, 812, 860, 910, 950]) { const py = yAt(px); R(g, px - 2.5, py - 8, 5, 16, 1, K); }
  });
  // bandeirolas entre a chaminé e o guindaste
  add(640, 2580, 440, 3300, 700, g => {
    const pts = []; for (let t = 0; t <= 1; t += .04) pts.push([lerp(2580, 3150, t), lerp(600, 760, t) + Math.sin(t * PI) * 70]);
    PL(g, pts, 1.2, .3);
    for (let i = 1; i < pts.length - 1; i += 2) { const [x, y] = pts[i]; const p = [[x - 10, y], [x + 10, y + 2], [x, y + 26]]; PG(g, p, 1.4); if (i % 4 === 1) hP(g, p, .6, 2.4, .7); else E(g, x, y + 8, 2.5, 2.5, 0, K); }
  });
}

/* ---------- calçada: postes, placas, caixotes ---------- */
function poste(x, base, top) {
  add(base, x - 50, top - 60, x + 50, base + 6, g => {
    R(g, x - 26, base - 34, 52, 34, 2.6); hR(g, x + 6, base - 34, 20, 34, PI / 2, 2.4, .8);
    PG(g, [[x - 7, base - 34], [x - 5, top + 40], [x + 5, top + 40], [x + 7, base - 34]], 2.4); hP(g, [[x + 1, base - 34], [x + 2, top + 40], [x + 5, top + 40], [x + 7, base - 34]], PI / 2, 2, .7);
    for (const y of [base - 140, base - 300]) R(g, x - 10, y, 20, 10, 2);
    CL(g, [[x, top + 120], [x - 30, top + 110], [x - 34, top + 84]], 2); CL(g, [[x, top + 120], [x + 30, top + 110], [x + 34, top + 84]], 2);
    PG(g, [[x - 26, top + 40], [x + 26, top + 40], [x + 32, top - 10], [x - 32, top - 10]], 2.6); dentro(g, pP([[x - 26, top + 40], [x + 26, top + 40], [x + 32, top - 10], [x - 32, top - 10]]), () => { CF(g, [[x, top - 2], [x + 7, top + 16], [x, top + 26], [x - 7, top + 16]], 1.4); g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.moveTo(x + Math.cos(a) * 14, top + 14 + Math.sin(a) * 14); g.lineTo(x + Math.cos(a) * 24, top + 14 + Math.sin(a) * 24); } g.lineWidth = .8; g.strokeStyle = K; g.stroke(); });
    L(g, x, top + 40, x, top - 10, 1.6); PG(g, [[x - 40, top - 10], [x + 40, top - 10], [x, top - 46]], 2.6); hP(g, [[x, top - 46], [x + 40, top - 10], [x, top - 10]], PI / 2, 2.2, .8); E(g, x, top - 50, 5, 5, 1.6, K);
  });
}
function calcada() {
  poste(600, 1540, 1010); poste(1470, 1545, 1040); poste(2612, 1548, 1060); poste(3250, 1540, 1000);
  // placa de direções
  add(1532, 2470, 1260, 2600, 1536, g => {
    L(g, 2530, 1536, 2530, 1270, 4); R(g, 2522, 1528, 16, 8, 1.6);
    for (const [y, sg, t] of [[1300, 1, 'PORTO'], [1340, -1, 'PRAÇA'], [1380, 1, 'MOINHO']]) { const p = sg > 0 ? [[2534, y - 14], [2600, y - 14], [2616, y], [2600, y + 14], [2534, y + 14]] : [[2526, y - 14], [2460, y - 14], [2444, y], [2460, y + 14], [2526, y + 14]]; PG(g, p, 2); texto(g, t, sg > 0 ? 2570 : 2488, y + 1, 11, 'center', 0, '700'); }
  });
  // caixa de correio
  add(1538, 1360, 1400, 1440, 1540, g => { L(g, 1400, 1540, 1400, 1480, 5); R(g, 1370, 1416, 60, 64, 2.6); AR(g, 1400, 1416, 30, 18, PI, TAU, 2.6); R(g, 1384, 1440, 32, 6, 1.6, K); texto(g, 'CORREIO', 1400, 1464, 8, 'center', 0, '700'); hR(g, 1416, 1400, 14, 80, PI / 2, 2.4, .8); });
  // hidrante
  add(1536, 3150, 1450, 3210, 1540, g => { R(g, 3164, 1470, 32, 66, 2.4); E(g, 3180, 1468, 18, 10, 2.4); R(g, 3150, 1490, 60, 14, 2); E(g, 3180, 1456, 6, 5, 1.6, K); hR(g, 3184, 1470, 12, 66, PI / 2, 2.4, .8); for (const y of [1520, 1530]) L(g, 3164, y, 3196, y, 1.2); });
  // barris e caixotes junto às paredes
  const barril = (x, y, s) => add(y, x - 40 * s, y - 100 * s, x + 40 * s, y + 4, g => { g.save(); g.translate(x, y); g.scale(s, s); CF(g, [[-32, 0], [-36, -45], [-32, -90], [32, -90], [36, -45], [32, 0]], 2.6); for (const yy of [-12, -34, -58, -80]) AR(g, 0, yy, 35, 6, 0, PI, 2.4); E(g, 0, -90, 32, 7, 2.4); madeira(g, -30, -84, 60, 80, true, .8, x); hP(g, [[18, 0], [34, -45], [30, -90], [36, -45], [32, 0]], PI / 2, 2.2, .8); hR(g, 14, -84, 20, 80, PI / 2, 2.6, .8); g.restore(); });
  const caixote = (x, y, w, h, t) => add(y, x - 4, y - h - 4, x + w + 4, y + 4, g => { R(g, x, y - h, w, h, 2.6); madeira(g, x, y - h, w, h, false, 1, x + y); R(g, x, y - h, w, 8, 1.6); R(g, x, y - 8, w, 8, 1.6); PL(g, [[x + 4, y - 8], [x + w - 4, y - h + 8]], 2.2); if (t) { R(g, x + w / 2 - 34, y - h / 2 - 12, 68, 24, 1.4, PAP); texto(g, t, x + w / 2, y - h / 2, 14, 'center', 0, '700'); } hR(g, x + w - 12, y - h, 12, h, PI / 2, 2.2, .8); });
  barril(1530, 1530, .9); barril(1600, 1534, .75); caixote(1160, 1520, 110, 70, 'CHÁ'); caixote(1180, 1450, 80, 64); barril(2590, 1520, .8);
  caixote(3000, 1545, 100, 70); caixote(3030, 1475, 70, 52, 'LÃ');
  // vasos e regador perto da porta da casa
  for (const [x, s] of [[150, .9], [210, .6]]) miu('vaso', x, 1520, 1.6 * s + .4, 0, 1520);
  miu('regador', 300, 1528, 1.2, 0, 1528); miu('balde', 2560, 1546, 1, 0, 1546);
  // pombos
  for (const [x, y, sg] of [[860, 1510, 1], [900, 1520, -1], [2830, 1508, 1], [3550, 1520, -1]]) add(y, x - 30, y - 40, x + 30, y + 4, g => { g.save(); g.translate(x, y); g.scale(sg, 1); CF(g, [[-18, -10], [-6, -22], [10, -20], [20, -14], [16, -4], [-12, -2]], 1.8); E(g, 14, -24, 8, 7, 1.8); E(g, 16, -26, 1.6, 1.6, 0, K); PG(g, [[21, -24], [28, -22], [21, -21]], 1.2, K); hP(g, [[-6, -18], [8, -18], [12, -8], [-10, -6]], .5, 2.2, .7); PG(g, [[-18, -10], [-30, -6], [-28, -14]], 1.4); L(g, 0, -2, -2, 4, 1.4); L(g, 6, -2, 8, 4, 1.4); g.restore(); });
}

/* ---------- oficina do urso (frente, esquerda) ---------- */
function oficinaUrso() {
  // quadro de ferramentas em pé
  add(1975, 100, 1600, 600, 1985, g => {
    L(g, 130, 1985, 140, 1640, 6); L(g, 560, 1985, 550, 1640, 6);
    R(g, 120, 1640, 450, 290, 3); madeira(g, 120, 1640, 450, 290, true, .9, 4); pont(g, pR(124, 1644, 442, 282), 124, 1644, 566, 1926, 260, 9, 1.4);
    R(g, 112, 1628, 466, 16, 2.6); hR(g, 120, 1930, 450, 8, 0, 2, .8);
    // contornos pintados das ferramentas (silhuetas tracejadas)
    g.setLineDash([4, 4]); PL(g, [[180, 1700], [190, 1820]], 1.2); g.setLineDash([]);
    // ferramentas penduradas (decoys)
    const pend = [['chaveinglesa', 180, 1700, PI / 2, 1.1], ['chaveinglesa', 222, 1700, PI / 2, .9], ['chavefenda', 262, 1700, PI / 2, 1], ['alicate', 300, 1700, PI / 2, 1.1], ['serrote', 470, 1680, .1, 1.4], ['chavefenda', 400, 1700, PI / 2, .8], ['chaveinglesa', 430, 1790, PI / 2, 1.2], ['alicate', 520, 1720, PI / 2, .9], ['pincel', 250, 1840, .2, 1], ['lapis', 470, 1860, -.1, 1], ['chavefenda', 540, 1840, PI / 2, .9], ['chaveinglesa', 150, 1860, PI / 2, .8]];
    for (const [t, x, y, r, s] of pend) { E(g, x, y - 26 * s, 2.6, 2.6, 0, K); g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); MIU[t](g, .5); g.restore(); }
    // ganchos + rolos
    anel(g, 380, 1820, 26, 18, 2.4); for (let k = 0; k < 4; k++) AR(g, 380, 1820, 26 - k * 2, 18 + k * 2, k, k + 2.5, .8);
    E(g, 338, 1800, 2.6, 2.6, 0, K); // gancho da chave
    // relógio-calendário pregado
    R(g, 280, 1870, 60, 50, 1.8); texto(g, '12', 310, 1898, 22, 'center', 0, '700'); L(g, 280, 1880, 340, 1880, 1.4);
  });
  // bancada
  add(2250, 140, 1960, 760, 2260, g => {
    R(g, 150, 1990, 560, 34, 3); madeira(g, 150, 1990, 560, 34, false, 1, 5); hR(g, 150, 2014, 560, 10, 0, 2.2, .8);
    for (const x of [170, 660]) { R(g, x, 2024, 30, 226, 2.6); hR(g, x + 18, 2024, 12, 226, PI / 2, 2.2, .8); }
    R(g, 190, 2150, 480, 16, 2.4); madeira(g, 190, 2150, 480, 16, false, .8, 6);
    // morsa
    R(g, 600, 1950, 70, 40, 2.6); R(g, 590, 1940, 20, 50, 2.4, K); L(g, 670, 1970, 720, 1970, 4); L(g, 720, 1952, 720, 1988, 3);
    // caixa de ferramentas sob a bancada
    R(g, 240, 2090, 160, 60, 2.6); hR(g, 360, 2090, 40, 60, PI / 2, 2.4, .8); PL(g, [[290, 2090], [300, 2070], [340, 2070], [350, 2090]], 3); L(g, 240, 2110, 400, 2110, 1.6);
    somb(g, 420, 2252, 320, 12);
  });
  // coisas sobre a bancada
  for (const [t, x, rot, s] of [['lata', 200, 0, 1], ['engrenagem', 250, 0, 1.1], ['porca', 300, 0, 1], ['porca', 316, 0, .8], ['parafuso', 335, .2, 1], ['caixa', 420, 0, .4], ['frasco', 500, 0, 1], ['engrenagem', 545, 0, .6], ['chavefenda', 470, -.05, 1.1], ['relogiomesa', 640, 0, .9]]) miu(t, x, 1990, s, rot, 1991);
  // lamparina da bancada
  add(1992, 150, 1880, 220, 1990, g => { L(g, 185, 1990, 185, 1930, 3); L(g, 185, 1930, 215, 1900, 3); PG(g, [[205, 1890], [235, 1890], [245, 1920], [195, 1920]], 2.4); hP(g, [[220, 1890], [235, 1890], [245, 1920], [225, 1920]], PI / 2, 2, .7); });
  // o urso mecânico
  add(2330, 680, 1880, 1100, 2345, g => {
    somb(g, 880, 2334, 120, 16);
    figura(g, 880, 2330, 1.75, { cab: 'urso', roupa: 'macacao', goggles: true, m1: [-58, -96], m2: [52, -150], objeto: gg => { gg.save(); gg.translate(60, -160); gg.rotate(-1.2); gg.scale(1.6, 1.6); MIU.chaveinglesa(gg); gg.restore(); } });
  });
  // gato caçando o novelo perto da bancada
  add(2300, 700, 2200, 820, 2310, g => { CF(g, [[720, 2300], [730, 2260], [770, 2250], [800, 2270], [800, 2300]], 2.2); dentro(g, pE(760, 2280, 45, 30), () => hR(g, 700, 2240, 120, 70, .5, 4, 2)); CL(g, [[722, 2280], [700, 2250], [712, 2228]], 3); cab(g, 800, 2252, 18, 'gato'); });
  miu('novelo', 840, 2380, 1.1, 0, 2380);
  // engrenagens e porcas soltas no chão
  for (const [t, x, y, s, r] of [['engrenagem', 640, 2300, 1.3, 0], ['porca', 560, 2330, 1.2, .3], ['parafuso', 600, 2340, 1.1, 1.4], ['lata', 120, 2280, 1.3, 0], ['chaveinglesa', 470, 2320, 1.2, .4], ['engrenagem', 1000, 2340, .9, 0], ['papel', 380, 2370, 1, .3], ['porca', 1020, 2290, 1, 0]]) miu(t, x, y, s, r, y);
  // regador de óleo
  add(2262, 440, 2200, 540, 2265, g => { E(g, 480, 2242, 30, 20, 2.4); PG(g, [[500, 2234], [540, 2200], [544, 2204], [508, 2244]], 2); R(g, 470, 2214, 20, 10, 1.6, K); hE(g, 488, 2250, 22, 14, .8, 2.2, .8); });
}

/* ---------- coelho pintor ---------- */
function pintor() {
  // cavalete
  add(2280, 1000, 1680, 1320, 2290, g => {
    L(g, 1060, 2285, 1130, 1700, 5); L(g, 1260, 2285, 1170, 1700, 5); L(g, 1150, 1700, 1160, 2240, 4);
    R(g, 1020, 1990, 280, 16, 2.4);
    R(g, 1030, 1720, 260, 260, 3); R(g, 1042, 1732, 236, 236, 1.2, PAP);
    // desenho na tela: paisagem com moinho
    dentro(g, pR(1042, 1732, 236, 236), () => {
      hR(g, 1042, 1732, 236, 100, 0, 4, .7); nuvem(g, 1110, 1780, 80, 30, 7, .9, false);
      CL(g, [[1040, 1880], [1100, 1850], [1170, 1870], [1280, 1840]], 1.4); hach(g, gg => { gg.moveTo(1040, 1880); gg.lineTo(1100, 1850); gg.lineTo(1170, 1870); gg.lineTo(1280, 1840); gg.lineTo(1280, 1970); gg.lineTo(1040, 1970); gg.closePath(); }, 1040, 1840, 1280, 1970, .5, 3.6, .7);
      PG(g, [[1200, 1860], [1214, 1790], [1226, 1860]], 1.6); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .4; PG(g, [[1213, 1800], [1213 + Math.cos(a) * 40, 1800 + Math.sin(a) * 40], [1213 + Math.cos(a + .25) * 40, 1800 + Math.sin(a + .25) * 40]], 1.2); }
    });
  });
  // mesinha com potes de pincel (a tesoura vai em cima)
  add(2090, 1090, 2040, 1300, 2300, g => {
    E(g, 1190, 2086, 102, 20, 2.6); madeira(g, 1090, 2072, 200, 22, false, .7, 3); E(g, 1190, 2086, 102, 20, 2.6, 0);
    hE(g, 1190, 2092, 100, 14, 0, 2.6, .7);
    L(g, 1120, 2100, 1110, 2290, 4); L(g, 1260, 2100, 1270, 2290, 4); L(g, 1190, 2106, 1190, 2296, 4);
  });
  for (const [t, x, s, r] of [['pote', 1118, .9, 0], ['caneca', 1250, .9, 0], ['lata', 1150, .7, 0]]) miu(t, x, 2086, s, r, 2087);
  // pincéis no pote
  add(2089, 1100, 2000, 1140, 2060, g => { for (const [a, b] of [[1108, 2002], [1118, 2006], [1126, 2010]]) { L(g, 1118, 2060, a, b, 2); E(g, a, b, 2.6, 4.5, 1.2, K, (a - 1118) * .05); } });
  // tubos de tinta
  for (let i = 0; i < 3; i++) { const x = 1225 + i * 16, y = 2096 + i * 2; add(2100, x - 20, y - 14, x + 20, y + 10, g => { g.save(); g.translate(x, y); g.rotate(-.3 + i * .25); PG(g, [[-12, -4], [8, -5], [12, -2], [12, 2], [8, 5], [-12, 4]], 1.4); R(g, 12, -2, 4, 4, 1, K); hR(g, -12, -4, 6, 8, PI / 2, 1.8, .7); g.restore(); }); }
  // o coelho pintor
  add(2335, 1240, 1860, 1620, 2345, g => {
    somb(g, 1430, 2334, 110, 15);
    figura(g, 1430, 2330, 1.6, { cab: 'coelho', roupa: 'bata', chapeu: 'boina', orelha: .25, dobra: true, m1: [-74, -150], m2: [44, -110],
      objeto: gg => { // pincel e paleta
        L(gg, -74, -150, -110, -186, 3); PG(gg, [[-112, -190], [-104, -184], [-110, -176], [-120, -186]], 1.4, K);
        const pal = [[20, -120], [70, -132], [96, -112], [86, -86], [50, -78], [26, -90]]; CF(gg, pal, 2.4); E(gg, 46, -100, 7, 5, 1.6, 0);
        for (const [px, py, f] of [[62, -116, K], [78, -106, PAP], [74, -92, K], [58, -88, PAP]]) E(gg, px, py, 6, 5, 1.4, f);
      } });
  });
  // trapos e latas no chão do pintor
  for (const [t, x, y, s, r] of [['lata', 980, 2300, 1.2, 0], ['papel', 1530, 2360, 1.1, -.4], ['pincel', 1560, 2300, 1.2, .8], ['lata', 1006, 2380, .9, .2], ['lapis', 1300, 2370, 1.1, .2]]) miu(t, x, y, s, r, y);
  add(2340, 1500, 2300, 1600, 2350, g => CF(g, [[1500, 2340], [1520, 2312], [1560, 2318], [1590, 2300], [1596, 2340]], 2));
}

/* ---------- centro: caixotes, carrinho, piquenique ---------- */
function centro() {
  const cx = (x, y, w, h, txt, seed) => add(y, x - 4, y - h - 10, x + w + 12, y + 4, g => {
    R(g, x, y - h, w, h, 2.6); madeira(g, x, y - h, w, h, false, 1, seed); R(g, x, y - h, 10, h, 1.6); R(g, x + w - 10, y - h, 10, h, 1.6);
    PG(g, [[x, y - h], [x + 10, y - h - 8], [x + w + 10, y - h - 8], [x + w, y - h]], 2); PG(g, [[x + w, y - h], [x + w + 10, y - h - 8], [x + w + 10, y - 8], [x + w, y]], 2); hP(g, [[x + w, y - h], [x + w + 10, y - h - 8], [x + w + 10, y - 8], [x + w, y]], PI / 2, 2.2, .8);
    if (txt) { R(g, x + w / 2 - 40, y - h / 2 - 14, 80, 28, 1.2, PAP); texto(g, txt, x + w / 2, y - h / 2, 16, 'center', 0, '700'); }
  });
  cx(1600, 1960, 170, 120, 'FRÁGIL', 1); cx(1780, 1960, 150, 100, 'SEDA', 2); cx(1640, 1840, 120, 90, null, 3); cx(1770, 1860, 90, 66, 'CHÁ', 4);
  cx(1900, 1968, 110, 80, null, 5);
  // sacos
  for (const [x, y, s] of [[1590, 1972, 1], [1960, 1980, .8]]) add(y + 2, x - 50 * s, y - 90 * s, x + 50 * s, y + 4, g => { g.save(); g.translate(x, y); g.scale(s, s); CF(g, [[-40, 0], [-44, -40], [-30, -74], [-10, -84], [10, -84], [30, -70], [42, -36], [40, 0]], 2.6); dentro(g, pP(crv([[-40, 0], [-44, -40], [-30, -74], [-10, -84], [10, -84], [30, -70], [42, -36], [40, 0]], 6, true)), () => { hR(g, 10, -90, 40, 90, PI / 2 - .2, 2.6, .8); pont(g, null, -40, -80, 40, 0, 80, x, 1); }); L(g, -12, -84, 14, -84, 3); CL(g, [[-8, -84], [-14, -100], [-4, -104]], 1.6); texto(g, 'FARINHA', 0, -36, 11, 'center', -.05, '700'); g.restore(); });
  // a luva fica sobre o caixote do chá (z 1812); folha caída cobre um pedaço
  add(1862, 1790, 1760, 1850, 1810, g => { g.save(); g.translate(1826, 1792); g.rotate(.4); g.scale(1.4, 1.4); MIU.folha(g); g.restore(); });
  // carrinho de mão carregado
  add(2330, 2290, 2040, 2760, 2340, g => {
    R(g, 2330, 2140, 380, 110, 3); madeira(g, 2330, 2140, 380, 110, false, 1.1, 22); hR(g, 2330, 2200, 380, 50, .9, 3.6, .8);
    PL(g, [[2330, 2160], [2290, 2140], [2240, 2150]], 4);
    // carga
    g.save(); g.translate(2400, 2140); MIU.pilha(g, .8); g.restore(); g.save(); g.translate(2470, 2140); MIU.garrafa(g, 1); g.restore();
    // gramofone
    R(g, 2520, 2080, 80, 60, 2.4); madeira(g, 2520, 2080, 80, 60, false, 1, 4); L(g, 2560, 2080, 2580, 2020, 3); PG(g, [[2580, 2020], [2620, 1940], [2690, 1960], [2600, 2032]], 2.6); dentro(g, pP([[2580, 2020], [2620, 1940], [2690, 1960], [2600, 2032]]), () => { for (let k = 1; k < 5; k++) L(g, 2588, 2024, 2620 + k * 14, 1944 + k * 4, 1.2); hR(g, 2640, 1940, 60, 40, .8, 2.4, .7); }); E(g, 2655, 1950, 37, 12, 2.4, 0, .28);
    g.save(); g.translate(2650, 2140); MIU.caixa(g, .3); g.restore();
    // rodas
    for (const x of [2380, 2650]) { anel(g, x, 2270, 52, 42, 2.8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; L(g, x, 2270, x + Math.cos(a) * 44, 2270 + Math.sin(a) * 44, 2); } E(g, x, 2270, 9, 9, 2, K); hach(g, gg => { gg.moveTo(x + 52, 2270); gg.arc(x, 2270, 52, 0, TAU); gg.moveTo(x + 42, 2270); gg.arc(x, 2270, 42, 0, TAU, true); }, x - 52, 2218, x + 52, 2322, .8, 2.4, .8); }
  });
  // sombra do carrinho (o sapato fica aqui, meio coberto pela roda)
  add(2280, 2300, 2280, 2740, 2330, g => somb(g, 2520, 2318, 220, 14));
  // piquenique dos ratinhos
  add(2200, 1600, 2120, 2240, 2400, g => {
    const p = [[1640, 2180], [2210, 2160], [2240, 2390], [1610, 2400]]; PG(g, p, 2.6);
    dentro(g, pP(p), () => { for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) { const x = 1610 + i * 54, y = 2165 + j * 60; hR(g, x, y, 54, 60, PI / 2, 3, 1); } });
    g.beginPath(); for (let x = 1615; x < 2240; x += 9) { g.moveTo(x, 2398 - (x - 1610) * .016); g.lineTo(x - 2, 2410 - (x - 1610) * .016); } g.lineWidth = 1.2; g.strokeStyle = K; g.stroke();
  });
  for (const [t, x, y, s, r] of [['pao', 1780, 2250, 1.4, 0], ['queijo', 1880, 2300, 1.5, 0], ['maca', 1720, 2330, 1.2, 0], ['maca', 1745, 2340, 1, .5], ['caneca', 1990, 2240, 1, 0], ['caneca', 2060, 2350, 1, 0], ['garrafa', 1700, 2230, 1.2, 0], ['chaleira', 2120, 2280, 1.1, 0], ['pote', 1940, 2370, .9, 0], ['dado', 2160, 2380, 1, .3], ['envelope', 1820, 2370, 1, -.2], ['moeda', 1660, 2290, 1.4, 0], ['botao', 2000, 2390, 1.4, 0]]) miu(t, x, y, s, r, 2210 + (y - 2200) * .05);
  // ratinhos
  for (const [x, y, s, tp, sg] of [[1740, 2210, .45, 'colete', 1], [2040, 2210, .42, 'bata', -1], [1900, 2400, .5, 'macacao', 1]]) add(y, x - 60, y - 140, x + 60, y + 4, g => { g.save(); g.translate(x, y); g.scale(sg, 1); figura(g, 0, 0, s, { cab: 'rato', roupa: tp, m1: [-40, -120], m2: [42, -96], objeto: gg => { gg.save(); gg.translate(46, -96); gg.scale(1.6, 1.6); MIU.caneca(gg); gg.restore(); } }); g.restore(); });
}

/* ---------- barraca de antiguidades com a coruja ---------- */
function barraca() {
  const x0 = 2700, x1 = 3180;
  add(1560, x0 - 40, 1360, x1 + 40, 1700, g => {
    for (const x of [x0, x1]) { L(g, x, 1790, x, 1420, 5); }
    R(g, x0 + 10, 1450, x1 - x0 - 20, 260, 2.4); madeira(g, x0 + 10, 1450, x1 - x0 - 20, 260, true, .9, 8); hR(g, x0 + 10, 1450, x1 - x0 - 20, 260, PI / 2, 5, .6);
    for (const y of [1520, 1600]) { R(g, x0 + 10, y, x1 - x0 - 20, 10, 2.2); hR(g, x0 + 10, y + 10, x1 - x0 - 20, 5, 0, 1.6, .7); }
    // prateleiras com potes, xícaras e relógios
    const Q = rnd(44);
    const p1 = ['pote', 'garrafa', 'caneca', 'frasco', 'relogiomesa', 'vela2', 'pote', 'caneca', 'garrafa', 'frasco', 'ampulheta', 'lata', 'globo'];
    let x = x0 + 30; for (const t of p1) { g.save(); g.translate(x, 1520); g.scale(.8, .8); MIU[t](g, Q()); g.restore(); x += 33; }
    const p2 = ['livro', 'pilha', 'caneca', 'chaleira', 'novelo', 'pote', 'carretel', 'frasco', 'caneca', 'regador', 'garrafa', 'relogiomesa'];
    x = x0 + 30; for (const t of p2) { if (Math.abs(x - 2992) < 26) x += 34; g.save(); g.translate(x, 1600); g.scale(.82, .82); MIU[t](g, Q()); g.restore(); x += 35; }
  });
  // xícaras-decoy simples ao lado da xícara escondida
  add(1701, 2940, 1540, 3060, 1600, g => { for (const [x, sg] of [[2958, 1], [3030, -1]]) { g.save(); g.translate(x, 1598); g.scale(.55 * sg, .55); E(g, 0, 0, 28, 6, 2); anel(g, 22, -16, 10, 5, 2); PG(g, [[-20, -30], [20, -30], [14, -6], [-14, -6]], 2.2); hR(g, -20, -30, 40, 24, .9, 3, .8); g.restore(); } });
  // a coruja dona da barraca
  add(1705, 2800, 1560, 2960, 1720, g => {
    CF(g, [[2830, 1720], [2826, 1650], [2850, 1610], [2910, 1610], [2934, 1650], [2930, 1720]], 2.6);
    dentro(g, pP(crv([[2830, 1720], [2826, 1650], [2850, 1610], [2910, 1610], [2934, 1650], [2930, 1720]], 6, true)), () => { g.beginPath(); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const x = 2842 + c * 16 + (r % 2) * 8, y = 1630 + r * 14; g.moveTo(x - 5, y); g.quadraticCurveTo(x, y + 6, x + 5, y); } g.lineWidth = 1; g.strokeStyle = K; g.stroke(); hR(g, 2900, 1610, 40, 110, PI / 2, 2.6, .8); });
    cab(g, 2880, 1590, 34, 'coruja'); E(g, 2896, 1586, 9, 9, 1.6, 0); CL(g, [[2905, 1590], [2912, 1612], [2904, 1630]], .9);
  });
  // balcão
  add(1790, x0 - 20, 1680, x1 + 20, 1795, g => {
    R(g, x0 - 10, 1700, x1 - x0 + 20, 90, 3); madeira(g, x0 - 10, 1700, x1 - x0 + 20, 90, true, 1.1, 18); R(g, x0 - 20, 1690, x1 - x0 + 40, 14, 2.6); hR(g, x0 - 10, 1704, x1 - x0 + 20, 12, 0, 2.2, .8);
    R(g, 2840, 1724, 200, 44, 1.6, PAP); texto(g, 'Antiguidades', 2940, 1746, 22);
  });
  // balança e coisas no balcão
  add(1689, 3040, 1600, 3160, 1692, g => { L(g, 3100, 1690, 3100, 1630, 3); L(g, 3060, 1630, 3140, 1630, 2.4); for (const x of [3060, 3140]) { L(g, x, 1630, x - 12, 1656, 1); L(g, x, 1630, x + 12, 1656, 1); AR(g, x, 1656, 16, 7, 0, PI, 2); } R(g, 3080, 1680, 40, 10, 2, K); });
  for (const [t, x, s] of [['ampulheta', 2740, .9], ['livro', 2790, .9], ['moeda', 2990, 1.2], ['moeda', 3010, 1], ['dado', 3170, 1]]) miu(t, x, 1690, s, 0, 1689);
  // toldo listrado
  add(1562, x0 - 50, 1360, x1 + 50, 1480, g => {
    const p = [[x0 - 30, 1420], [x1 + 30, 1420], [x1 + 46, 1460], [x0 - 46, 1460]]; PG(g, p, 2.6); dentro(g, pP(p), () => { for (let i = 0; i < 12; i += 2) { const a = x0 - 46 + i * (x1 - x0 + 92) / 12; hR(g, a, 1410, (x1 - x0 + 92) / 12, 60, PI / 2, 2.4, .8); } });
    g.beginPath(); for (let x = x0 - 46; x < x1 + 46; x += 26) { g.moveTo(x + 26, 1460); g.arc(x + 13, 1460, 13, 0, PI); } g.fillStyle = PAP; g.fill(); g.lineWidth = 2; g.strokeStyle = K; g.stroke();
    PG(g, [[x0 - 30, 1420], [(x0 + x1) / 2, 1370], [x1 + 30, 1420]], 2.4); hP(g, [[(x0 + x1) / 2, 1370], [x1 + 30, 1420], [(x0 + x1) / 2, 1420]], PI / 2, 2.6, .8);
  });
}

/* ---------- banco com a raposa ---------- */
function banco() {
  add(1995, 1980, 1880, 2400, 2010, g => {
    R(g, 2000, 1960, 380, 16, 2.6); madeira(g, 2000, 1960, 380, 16, false, .8, 4);
    for (const y of [1880, 1906]) { R(g, 2010, y, 360, 16, 2.4); madeira(g, 2010, y, 360, 16, false, .8, y); }
    for (const x of [2030, 2340]) { CL(g, [[x, 2006], [x - 6, 1980], [x, 1960], [x + 4, 1900], [x, 1870]], 4); E(g, x - 4, 2008, 8, 4, 1.6, K); }
    hR(g, 2010, 1976, 360, 10, 0, 2.6, .8);
  });
  // cão dormindo embaixo do banco
  add(2008, 2080, 1960, 2300, 2012, g => { CF(g, [[2110, 2008], [2120, 1984], [2180, 1972], [2250, 1980], [2270, 2008]], 2.4); dentro(g, pE(2190, 1995, 90, 30), () => pont(g, null, 2100, 1970, 2280, 2010, 90, 3, 1.1)); cab(g, 2110, 1990, 18, 'cao'); L(g, 2104, 1986, 2112, 1988, 1.6); L(g, 2118, 1986, 2126, 1988, 1.6); texto(g, 'z', 2090, 1958, 12); texto(g, 'z', 2080, 1944, 9); });
  // raposa lendo jornal
  add(1994, 2140, 1580, 2420, 1996, g => {
    g.save(); g.translate(2280, 1960); g.scale(1.2, 1.2);
    // pernas cruzadas
    cap(g, -10, -20, -60, -4, 11, 2.6); cap(g, 10, -20, 40, 30, 11, 2.6); E(g, -66, 0, 16, 8, 2.4, K); E(g, 46, 34, 16, 8, 2.4, K);
    CL(g, [[30, -40], [70, -30], [90, -60], [80, -100]], 7); CL(g, [[30, -40], [70, -30], [90, -60], [80, -100]], 4); // cauda
    g.restore();
    figura(g, 2280, 1942, 1.2, { cab: 'raposa', roupa: 'casaco', chapeu: 'cartola', monoculo: true, m1: [-50, -110], m2: [44, -110], antesMao: gg => {
      const jp = [[-66, -150], [60, -150], [60, -70], [-66, -70]]; PG(gg, jp, 2.2); L(gg, -3, -150, -3, -70, 1.2);
      texto(gg, 'A GAZETA', -34, -140, 9, 'center', 0, '700'); texto(gg, 'DA TINTA', 30, -140, 9, 'center', 0, '700');
      gg.beginPath(); for (let y = -130; y < -76; y += 4.5) { gg.moveTo(-62, y); gg.lineTo(-8, y); gg.moveTo(2, y); gg.lineTo(56, y); } gg.lineWidth = .6; gg.strokeStyle = K; gg.stroke();
      R(gg, -60, -126, 30, 22, 1, PAP); hR(gg, -60, -126, 30, 22, .7, 2, .6); R(gg, 10, -110, 36, 24, 1, PAP); xR(gg, 10, -110, 36, 24, 2.4, .5);
    } });
  });
  // bengala e itens no banco
  add(1997, 2360, 1840, 2410, 2006, g => { L(g, 2370, 2004, 2400, 1860, 3.4); AR(g, 2410, 1862, 10, 10, PI, TAU, 3.4); });
  miu('livro', 2120, 1960, 1, 0, 1961); miu('papel', 2210, 1958, .8, -.2, 1961);
}

/* ---------- lago com o sapo pescador ---------- */
function lago() {
  const pond = [[3260, 1840], [3500, 1800], [3800, 1810], [3990, 1830], [3995, 2340], [3700, 2350], [3420, 2330], [3270, 2250], [3230, 2050]];
  const pc = crv(pond, 6, true);
  add(1800, 3200, 1780, 4000, 2380, g => {
    PG(g, pc, 3, PAP, .5);
    dentro(g, pP(pc), () => {
      g.beginPath(); for (let y = 1810; y < 2360; y += 7) { for (let x = 3220 + hs(y, 1) * 60; x < 4000; x += 50 + hs(x, y) * 60) { const l = 14 + hs(y, x) * 36; g.moveTo(x, y); g.lineTo(x + l, y); } }
      g.lineWidth = 1; g.strokeStyle = K; g.stroke();
      hR(g, 3200, 1800, 800, 40, 0, 2.4, .8);
      // reflexo da árvore
      hE(g, 3880, 1880, 110, 60, 0, 3.4, 1);
    });
    // pedras da margem
    const Q = rnd(31); for (let i = 0; i < pc.length; i += 2) { const [x, y] = pc[i]; if (x > 3990) continue; const r = 12 + Q() * 12; E(g, x, y, r, r * .7, 2); hE(g, x + r * .3, y + r * .2, r * .7, r * .5, .8, 2.4, .7); }
  });
  // cerca de estacas atrás do lago
  add(1795, 3240, 1700, 4000, 1800, g => {
    L(g, 3250, 1740, 4000, 1730, 2.2); L(g, 3250, 1770, 4000, 1760, 2.2);
    for (let x = 3256; x < 4000; x += 22) { PG(g, [[x - 6, 1792], [x - 6, 1726], [x, 1716], [x + 6, 1726], [x + 6, 1792]], 1.8); if (hs(x, 3) < .5) hR(g, x + 1, 1720, 5, 70, PI / 2, 2, .7); }
  });
  // juncos e taboas à direita
  add(2340, 3860, 1900, 4000, 2400, g => { for (let i = 0; i < 16; i++) { const x = 3870 + i * 8, h = 120 + hs(i, 1) * 200, b = 2380 - hs(i, 2) * 40; CL(g, [[x, b], [x + 6, b - h * .5], [x - 4 + hs(i, 3) * 16, b - h]], 2); if (i % 3 === 0) { E(g, x + 4, b - h * .8, 6, 22, 2, K, .1); } } });
  // píer com poste (a âncora fica pendurada nele)
  add(1960, 3230, 1820, 3440, 1980, g => {
    R(g, 3240, 1890, 190, 30, 2.6); madeira(g, 3240, 1890, 190, 30, true, 1, 5); hR(g, 3240, 1912, 190, 8, 0, 2, .8);
    for (const x of [3260, 3410]) { R(g, x - 8, 1920, 16, 60, 2.4); hR(g, x, 1920, 8, 60, PI / 2, 2.2, .8); }
    R(g, 3282, 1820, 16, 80, 2.4); E(g, 3290, 1820, 9, 4, 2, K); L(g, 3290, 1836, 3298, 1840, 1.6);
    CL(g, [[3290, 1848], [3320, 1870], [3380, 1880], [3420, 1890]], 1.6);
  });
  // barquinho a remo
  add(2290, 3440, 2200, 3720, 2300, g => {
    const b = [[3460, 2240], [3700, 2236], [3670, 2286], [3490, 2290]]; PG(g, crv(b, 4, true), 2.8); madeira(g, 3460, 2240, 240, 50, false, 1, 3); PG(g, crv(b, 4, true), 2.8, 0); hR(g, 3480, 2262, 210, 30, .9, 3, .8);
    L(g, 3520, 2220, 3460, 2320, 3); E(g, 3456, 2324, 6, 14, 2, PAP, .5); E(g, 3580, 2236, 60, 6, 1.6);
  });
  // vitórias-régias e o sapo
  for (const [x, y, r] of [[3420, 2090, 50], [3530, 2020, 34], [3760, 2240, 40], [3590, 2140, 28], [3850, 2080, 30], [3360, 2200, 26]]) add(1900 + (y - 1800) * .1, x - r, y - r * .5, x + r, y + r * .5, g => { PG(g, [...eP(x, y, r, r * .38, 0, .25, TAU - .25), [x, y]], 2.2); g.beginPath(); for (let k = 0; k < 6; k++) { const a = .5 + k * .9; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .3); } g.lineWidth = .8; g.strokeStyle = K; g.stroke(); hE(g, x + r * .3, y + r * .1, r * .5, r * .2, 0, 2.4, .7); });
  add(1932, 3360, 1900, 3640, 2100, g => {
    figura(g, 3420, 2090, .62, { cab: 'sapo', roupa: 'colete', m1: [-40, -120], m2: [48, -130], objeto: gg => { L(gg, 48, -130, 260, -300, 3); } });
    CL(g, [[3420 + 260 * .62, 2090 - 300 * .62], [3610, 2000], [3600, 2090], [3604, 2130]], .8);
    E(g, 3604, 2134, 4, 6, 1.4, PAP);
  });
  // pato
  add(1950, 3740, 1900, 3880, 1990, g => { CF(g, [[3750, 1960], [3770, 1940], [3830, 1938], [3860, 1950], [3850, 1968], [3760, 1972]], 2.4); hP(g, [[3790, 1946], [3840, 1944], [3836, 1962], [3796, 1962]], .5, 2.6, .8); CL(g, [[3770, 1944], [3762, 1920], [3770, 1900]], 6); E(g, 3774, 1898, 14, 12, 2.4); E(g, 3778, 1895, 2, 2, 0, K); PG(g, [[3760, 1898], [3742, 1904], [3760, 1906]], 1.6, K); L(g, 3740, 1975, 3880, 1975, 1.2); L(g, 3760, 1982, 3850, 1982, 1); });
  // peixe-decoy (silhueta escura dentro d'água) e bolhas
  add(2165, 3560, 2120, 3800, 2200, g => { for (const [x, y] of [[3700, 2110], [3712, 2096], [3708, 2080]]) E(g, x, y, 3, 3, 1, PAP); });
  add(2172, 3600, 2150, 3720, 2210, g => { // vitória-régia cobrindo o rabo do peixe
    const x = 3622, y = 2176, r = 26; PG(g, [...eP(x, y, r, r * .4, 0, .3, TAU - .3), [x, y]], 2); hE(g, x + 6, y + 2, r * .5, r * .2, 0, 2.4, .7);
  });
  add(2120, 3820, 2100, 3990, 2180, g => { g.save(); g.translate(3900, 2140); g.rotate(.2); g.scale(.8, .8); CF(g, [[-26, 0], [-10, -11], [12, -10], [28, 0], [12, 10], [-10, 10]], 0, K); PG(g, [[-24, 0], [-38, -12], [-34, 0], [-38, 12]], 0, K); g.restore(); });
}

/* ---------- bicicleta de roda alta ---------- */
function bicicleta() {
  add(2290, 2760, 1880, 3230, 2300, g => {
    const bx = 2960, by = 2140, br = 150, sx = 3160, sy = 2250, sr = 40;
    somb(g, 3000, 2294, 210, 12);
    anel(g, bx, by, br, br - 9, 3); g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; g.moveTo(bx + Math.cos(a) * 10, by + Math.sin(a) * 10); g.lineTo(bx + Math.cos(a) * (br - 9), by + Math.sin(a) * (br - 9)); } g.lineWidth = 1.1; g.strokeStyle = K; g.stroke();
    E(g, bx, by, 14, 14, 2.4, K);
    anel(g, sx, sy, sr, sr - 7, 2.6); g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a) * (sr - 7), sy + Math.sin(a) * (sr - 7)); } g.lineWidth = 1; g.stroke();
    CL(g, [[bx + 10, by - br + 10], [bx + 80, by - br + 40], [3120, 2120], [sx, sy]], 5);
    L(g, bx, by, bx + 6, by - br - 20, 4); L(g, bx - 40, by - br - 26, bx + 50, by - br - 22, 4);
    CF(g, [[bx - 10, by - br - 6], [bx + 30, by - br - 10], [bx + 36, by - br + 4], [bx - 6, by - br + 8]], 2.2, K);
    for (const sg of [-1, 1]) { L(g, bx, by, bx + sg * 26, by + sg * 6, 3); R(g, bx + sg * 26 - 8, by + sg * 6 - 3, 16, 6, 1.6, K); }
  });
}

/* ---------- mais vida na rua ---------- */
function extras() {
  // cavalete de calçada "CAFÉ"
  add(1660, 820, 1540, 950, 1665, g => { PG(g, [[840, 1660], [870, 1550], [900, 1550], [930, 1660]], 2.6); R(g, 852, 1570, 66, 70, 1.6, K); texto(g, 'CAFÉ', 885, 1590, 14, 'center', 0, '700'); g.save(); g.translate(885, 1630); g.scale(.6, .6); g.globalCompositeOperation = 'source-over'; PL(g, [[-14, -18], [14, -18], [10, 0], [-10, 0]], 2); g.restore(); g.strokeStyle = PAP; g.lineWidth = 1.4; g.beginPath(); g.moveTo(870, 1612); g.lineTo(900, 1612); g.lineTo(895, 1632); g.lineTo(875, 1632); g.closePath(); g.stroke(); somb(g, 885, 1662, 60, 7); });
  // tartaruga carregando livros
  add(1700, 1180, 1590, 1380, 1705, g => {
    somb(g, 1275, 1702, 90, 9);
    for (const x of [1220, 1250, 1300, 1330]) cap(g, x, 1680, x + (x < 1280 ? -6 : 6), 1700, 9, 2.2);
    CF(g, [[1300, 1660], [1350, 1650], [1372, 1666], [1360, 1684], [1320, 1684]], 2.4); olho(g, 1352, 1662, 3); AR(g, 1360, 1672, 8, 4, .2, 2.2, 1.2);
    const casco = eP(1270, 1688, 72, 52, 0, PI, TAU); PG(g, casco, 2.8); dentro(g, pP(casco), () => { g.beginPath(); for (const [x, y] of [[1240, 1660], [1300, 1660], [1270, 1650], [1220, 1678], [1320, 1678]]) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; i ? g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 13) : g.moveTo(x + Math.cos(a) * 18, y + Math.sin(a) * 13); } g.closePath(); } g.lineWidth = 1.4; g.strokeStyle = K; g.stroke(); hR(g, 1280, 1630, 70, 60, .8, 2.6, .8); });
    g.save(); g.translate(1262, 1638); MIU.pilha(g, .55); g.restore();
  });
  // grade de bueiro
  add(1580, 2520, 1690, 2610, 1750, g => { PG(g, [[2525, 1700], [2600, 1696], [2606, 1740], [2520, 1744]], 2.6, K); g.beginPath(); for (let x = 2533; x < 2600; x += 9) { g.moveTo(x, 1702); g.lineTo(x + 1, 1738); } g.strokeStyle = PAP; g.lineWidth = 3; g.stroke(); });
  // bomba d'água e cocho
  add(1990, 2690, 1760, 2910, 1995, g => {
    somb(g, 2800, 1990, 110, 10);
    R(g, 2700, 1930, 190, 56, 2.8); madeira(g, 2700, 1930, 190, 56, false, 1, 41); E(g, 2795, 1932, 92, 8, 2.2); dentro(g, pE(2795, 1932, 88, 6), () => hR(g, 2700, 1924, 190, 16, 0, 2.2, .7));
    R(g, 2840, 1800, 26, 132, 2.6); hR(g, 2854, 1800, 12, 132, PI / 2, 2.2, .8); E(g, 2853, 1798, 18, 8, 2.4, K);
    PL(g, [[2840, 1830], [2808, 1846], [2808, 1856]], 6); PL(g, [[2866, 1814], [2910, 1780], [2920, 1784]], 4); E(g, 2922, 1782, 6, 6, 2, PAP);
    for (const [x, y] of [[2808, 1868], [2810, 1884], [2806, 1900]]) E(g, x, y, 2.5, 4, 1.2, PAP);
  });
  // pilha de barris
  for (const [x, y, s] of [[3130, 1825, .8], [3200, 1830, .75], [3165, 1758, .72]]) add(y + (y < 1800 ? 80 : 0), x - 34, y - 80, x + 34, y + 4, g => { g.save(); g.translate(x, y); g.scale(s, s); CF(g, [[-32, 0], [-36, -45], [-32, -90], [32, -90], [36, -45], [32, 0]], 2.6); for (const yy of [-12, -34, -58, -80]) AR(g, 0, yy, 35, 6, 0, PI, 2.4); E(g, 0, -90, 32, 7, 2.4); madeira(g, -30, -84, 60, 80, true, .8, x); hR(g, 14, -84, 20, 80, PI / 2, 2.6, .8); g.restore(); });
  // ouriço e caracol na frente
  add(2380, 1040, 2320, 1160, 2390, g => { somb(g, 1100, 2386, 50, 6); const c = eP(1095, 2384, 48, 34, 0, PI, TAU); g.beginPath(); for (let i = 0; i < c.length; i++) { const [x, y] = c[i], k = i % 2 ? 1 : 1.22; g.lineTo(1095 + (x - 1095) * k, 2384 + (y - 2384) * k); } g.closePath(); tr(g, 2, K); CF(g, [[1130, 2384], [1140, 2360], [1162, 2370], [1160, 2386]], 2); olho(g, 1146, 2368, 2.4); E(g, 1162, 2374, 3, 2.5, 0, K); });
  add(2392, 2200, 2340, 2320, 2395, g => { E(g, 2260, 2360, 24, 22, 2.4); for (let k = 0; k < 3; k++) AR(g, 2262 - k, 2361, 18 - k * 6, 16 - k * 5, -1 + k, 3 + k, 1.4); hE(g, 2270, 2370, 18, 14, .8, 2.4, .7); CF(g, [[2228, 2388], [2236, 2376], [2290, 2378], [2316, 2386], [2300, 2392]], 2); L(g, 2300, 2378, 2310, 2352, 1.4); L(g, 2296, 2378, 2298, 2354, 1.4); E(g, 2310, 2350, 2.5, 2.5, 0, K); E(g, 2298, 2352, 2.5, 2.5, 0, K); });
  // galinha com pintinhos
  add(1640, 400, 1560, 640, 1645, g => {
    somb(g, 470, 1640, 50, 6); CF(g, [[430, 1630], [440, 1594], [470, 1584], [500, 1590], [512, 1570], [524, 1580], [518, 1612], [490, 1634]], 2.4); hP(g, [[440, 1600], [470, 1592], [490, 1610], [450, 1626]], .5, 2.6, .8);
    PG(g, [[512, 1566], [518, 1556], [524, 1564]], 1.4, K); PG(g, [[526, 1574], [536, 1578], [526, 1582]], 1.4, K); E(g, 518, 1574, 1.8, 1.8, 0, K);
    for (const [x, y] of [[434, 1612], [424, 1600], [430, 1620]]) L(g, x, y, x - 18, y - 12, 2.2);
    L(g, 470, 1632, 466, 1644, 1.6); L(g, 488, 1632, 492, 1644, 1.6);
    for (const x of [560, 590, 612]) { E(g, x, 1634, 9, 7, 1.6); E(g, x + 7, 1625, 5, 5, 1.6); E(g, x + 8, 1624, 1, 1, 0, K); L(g, x + 12, 1625, x + 15, 1626, 1.2); }
  });
  // mesinha de café com cadeiras e gato
  add(1700, 640, 1560, 840, 1705, g => {
    somb(g, 735, 1700, 100, 8);
    for (const [x, sg] of [[668, -1], [800, 1]]) { L(g, x, 1700, x + sg * 6, 1650, 2.6); L(g, x + sg * 30, 1700, x + sg * 26, 1650, 2.6); R(g, x + Math.min(0, sg * 34), 1644, 34, 8, 2.2); L(g, x + (sg > 0 ? 30 : 4) * 1, 1644, x + (sg > 0 ? 34 : 0), 1590, 2.6); for (const y of [1600, 1615, 1630]) L(g, x + (sg > 0 ? 34 : 0), y, x + (sg > 0 ? 28 : 6), y + 2, 1.4); }
    L(g, 734, 1700, 734, 1640, 3); L(g, 714, 1700, 754, 1700, 3); E(g, 734, 1636, 40, 9, 2.6); hE(g, 734, 1640, 38, 5, 0, 2, .7);
    g.save(); g.translate(720, 1636); g.scale(.8, .8); MIU.caneca(g); g.restore(); g.save(); g.translate(752, 1636); g.scale(.7, .7); MIU.chaleira(g); g.restore();
    CF(g, [[800, 1644], [806, 1614], [830, 1608], [838, 1644]], 2.2); hR(g, 800, 1608, 40, 40, .6, 3, 1.4); cab(g, 818, 1600, 15, 'gato'); CL(g, [[836, 1640], [858, 1650], [860, 1680]], 3);
  });
  // relógio de rua (decoy do relógio de bolso)
  add(1905, 2410, 1560, 2510, 1910, g => {
    somb(g, 2460, 1906, 40, 5); R(g, 2440, 1880, 40, 26, 2.4); L(g, 2460, 1880, 2460, 1660, 6); L(g, 2460, 1880, 2460, 1660, 2);
    E(g, 2460, 1622, 42, 42, 2.8); E(g, 2460, 1622, 34, 34, 1.4, PAP); g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.moveTo(2460 + Math.cos(a) * 32, 1622 + Math.sin(a) * 32); g.lineTo(2460 + Math.cos(a) * 27, 1622 + Math.sin(a) * 27); } g.lineWidth = 1.4; g.strokeStyle = K; g.stroke();
    L(g, 2460, 1622, 2470, 1600, 2.2); L(g, 2460, 1622, 2442, 1630, 2.2); E(g, 2460, 1622, 2.6, 2.6, 0, K); E(g, 2460, 1574, 6, 6, 2, K); dentro(g, gg => { gg.moveTo(2502, 1622); gg.arc(2460, 1622, 42, 0, TAU); gg.moveTo(2494, 1622); gg.arc(2460, 1622, 34, 0, TAU, true); }, () => hE(g, 2475, 1635, 42, 42, .8, 2.2, .8));
  });
  // carrocinha de flores
  add(1702, 960, 1540, 1190, 1710, g => {
    for (let i = 0; i < 7; i++) { const x = 990 + i * 26, h = 40 + hs(i, 4) * 40; L(g, x, 1620, x + (hs(i, 5) - .5) * 20, 1620 - h, 1.4); const fx = x + (hs(i, 5) - .5) * 20, fy = 1620 - h; for (let p = 0; p < 6; p++) { const a = p / 6 * TAU; E(g, fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4, 3, 1.2, PAP, a); } E(g, fx, fy, 3, 3, 0, K); }
    PG(g, [[970, 1620], [1170, 1620], [1160, 1680], [980, 1680]], 2.6); madeira(g, 970, 1620, 200, 60, true, 1, 77); hP(g, [[1120, 1620], [1170, 1620], [1160, 1680], [1110, 1680]], PI / 2, 2.4, .8);
    L(g, 1170, 1640, 1215, 1630, 3); anel(g, 1010, 1690, 20, 15, 2.4); anel(g, 1130, 1690, 20, 15, 2.4); E(g, 1010, 1690, 4, 4, 0, K); E(g, 1130, 1690, 4, 4, 0, K);
    R(g, 1040, 1636, 64, 22, 1.4, PAP); texto(g, 'FLORES', 1072, 1647, 11, 'center', 0, '700');
  });
  // vasos e gato na porta das casas da direita
  for (const [x, s] of [[3330, 1.6], [3380, 1.1], [3700, 1.4]]) miu('vaso', x, 1545, s, 0, 1545);
  add(1546, 3560, 1470, 3640, 1550, g => { CF(g, [[3570, 1545], [3576, 1500], [3610, 1496], [3618, 1545]], 2.2); xR(g, 3570, 1496, 50, 50, 3, .8); cab(g, 3594, 1488, 16, 'gato'); CL(g, [[3616, 1540], [3636, 1530], [3630, 1504]], 3); });
  // caixotes de parafusos e barril entre a oficina e o pintor
  add(1880, 770, 1700, 1000, 1885, g => {
    somb(g, 880, 1880, 120, 9);
    R(g, 780, 1790, 130, 90, 2.6); madeira(g, 780, 1790, 130, 90, false, 1, 55); PL(g, [[784, 1876], [906, 1794]], 2.2); R(g, 805, 1820, 80, 26, 1.2, PAP); texto(g, 'PARAFUSOS', 845, 1833, 11, 'center', 0, '700'); hR(g, 896, 1790, 14, 90, PI / 2, 2.2, .8);
    R(g, 800, 1730, 90, 60, 2.4); madeira(g, 800, 1730, 90, 60, false, 1, 56); for (const x of [815, 840, 865]) { g.save(); g.translate(x, 1730); g.scale(.8, .8); MIU.parafuso(g); g.restore(); }
    g.save(); g.translate(955, 1880); g.scale(.85, .85); CF(g, [[-32, 0], [-36, -45], [-32, -90], [32, -90], [36, -45], [32, 0]], 2.6); for (const yy of [-12, -34, -58, -80]) AR(g, 0, yy, 35, 6, 0, PI, 2.4); E(g, 0, -90, 32, 7, 2.4); madeira(g, -30, -84, 60, 80, true, .8, 9); hR(g, 14, -84, 20, 80, PI / 2, 2.6, .8); g.restore();
    g.save(); g.translate(955, 1803); g.scale(1.1, 1.1); MIU.lata(g); g.restore();
  });
  // pássaros pousados nos postes
  for (const [x, y] of [[600, 958], [2620, 1008], [3250, 948]]) add(1700, x - 20, y - 20, x + 20, y + 6, g => { CF(g, [[x - 14, y], [x - 4, y - 12], [x + 8, y - 12], [x + 12, y - 4]], 1.6); E(g, x + 8, y - 15, 5, 5, 1.6); E(g, x + 9, y - 16, 1, 1, 0, K); PG(g, [[x + 13, y - 16], [x + 18, y - 15], [x + 13, y - 13]], 1, K); PG(g, [[x - 14, y], [x - 22, y + 2], [x - 20, y - 5]], 1.2); });
}

/* ---------- entulho espalhado (densidade e decoys) ---------- */
function entulho() {
  const Q = rnd(2024);
  const tipos = ['folha', 'folha', 'folha', 'papel', 'porca', 'parafuso', 'botao', 'moeda', 'lapis', 'engrenagem', 'lata', 'envelope', 'pena', 'cogumelo', 'maca', 'carretel', 'dado', 'bola', 'caixa', 'livro', 'garrafa'];
  const zonas = [[3230, 1820, 4000, 2340], [1600, 2160, 2240, 2400], [980, 1700, 1640, 2340], [100, 1600, 760, 2260], [700, 1880, 1100, 2340], [1550, 1700, 2000, 1990], [1980, 1620, 2420, 2010], [2660, 1360, 3220, 1800], [2280, 1900, 2720, 2340], [2760, 1980, 3230, 2300], [2700, 1820, 2900, 1990], [3100, 1750, 3250, 1830], [640, 1560, 860, 1705], [2400, 1560, 2520, 1910], [960, 1540, 1220, 1710], [1180, 1590, 1380, 1705], [2520, 1690, 2610, 1750], [400, 1560, 640, 1645], [820, 1540, 950, 1665], [770, 1700, 1000, 1885]];
  const livre = (x, y) => !zonas.some(([a, b, c, d]) => x > a - 25 && x < c + 25 && y > b - 10 && y < d + 30);
  const deitado = { folha: 1, papel: 1, envelope: 1, pena: 1, lapis: 1, moeda: 1, botao: 1, porca: 1, parafuso: 1, engrenagem: 1 };
  let n = 0, tent = 0;
  while (n < 120 && tent++ < 4000) {
    const x = 40 + Q() * 3920, y = 1575 + Q() * 800; if (!livre(x, y)) continue;
    let ok = true; for (const it of ITENS_TINTA) if (Math.hypot(it.x - x, it.y - y) < 70) ok = false; if (!ok) continue;
    const t = tipos[Math.floor(Q() * tipos.length)], s = .8 + Q() * .5 + (y - 1570) / 1300, rot = deitado[t] ? (Q() - .5) * 3 : (Q() - .5) * .3;
    add(y - 31, x - 30 * s, y - 6, x + 30 * s, y + 6, g => somb(g, x, y + 1, 18 * s, 3.5 * s, 2.2));
    miu(t, x, y, s, rot, y - 30); n++;
  }
  // tufos de grama entre as pedras
  for (let i = 0; i < 90; i++) { const x = Q() * 4000, y = 1560 + Q() * 840; if (!livre(x, y)) continue; const s = .6 + (y - 1560) / 900; add(y - 31, x - 20, y - 30, x + 20, y + 2, g => { g.beginPath(); for (let k = -3; k <= 3; k++) { g.moveTo(x + k * 2 * s, y); g.quadraticCurveTo(x + k * 3 * s, y - 8 * s, x + k * 5 * s, y - (10 + Math.abs(3 - Math.abs(k)) * 4) * s); } g.lineWidth = 1; g.strokeStyle = K; g.stroke(); }); }
  // poças d'água
  for (const [x, y, r] of [[1500, 1640, 70], [2700, 1880, 60], [600, 2050, 50], [3150, 1680, 50]]) add(y - 40, x - r, y - r * .3, x + r, y + r * .3, g => { E(g, x, y, r, r * .26, 1.6); dentro(g, pE(x, y, r, r * .26), () => hR(g, x - r, y - r * .3, r * 2, r * .6, 0, 3.2, .7)); g.beginPath(); g.moveTo(x - r * .5, y - 2); g.lineTo(x + r * .3, y - 2); g.lineWidth = 3; g.strokeStyle = PAP; g.stroke(); });
  // caracol no muro e lesma de tinta
  add(1446, 2590, 1380, 2640, 1440, g => { E(g, 2610, 1420, 14, 14, 2); AR(g, 2610, 1420, 9, 9, 0, 4, 1.2); AR(g, 2611, 1421, 4, 4, 0, 4, 1); CF(g, [[2590, 1436], [2600, 1428], [2632, 1430], [2640, 1438]], 1.6); L(g, 2634, 1430, 2640, 1418, 1.2); });
  // mais xícaras-decoy, chaves de outros formatos e óculos-decoy (só a armação de um lado)
  add(1500, 700, 1490, 760, 1540, g => { g.save(); g.translate(730, 1530); MIU.caneca(g); g.restore(); });
  add(2232, 300, 2200, 360, 2250, g => { g.save(); g.translate(330, 2236); g.rotate(.5); g.scale(.7, .7); anel(g, -20, 0, 12, 6, 2.6); PG(g, [[-8, -3], [26, -3], [26, 10], [20, 10], [20, 3], [-8, 3]], 2.6); g.restore(); });
}

/* ---------- moldura da frente (folhas grandes nos cantos) ---------- */
function moldura() {
  add(2500, 0, 2050, 300, 2400, g => {
    for (const [bx, a, l, w] of [[20, -1.2, 300, 60], [60, -.9, 320, 70], [130, -1.45, 260, 50], [-10, -.6, 240, 56]]) {
      const ex = bx + Math.cos(a) * l, ey = 2400 + Math.sin(a) * l, mx = (bx + ex) / 2, my = (2400 + ey) / 2, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
      const f = [[bx, 2400], [mx + nx, my + ny], [ex, ey], [mx - nx, my - ny]]; CF(g, f, 2.8); L(g, bx, 2400, ex, ey, 1.6);
      dentro(g, pP(crv(f, 6, true)), () => { g.beginPath(); for (let t = .1; t < 1; t += .08) { const px = lerp(bx, ex, t), py = lerp(2400, ey, t); g.moveTo(px, py); g.lineTo(px + nx * .9 + Math.cos(a) * 20, py + ny * .9 + Math.sin(a) * 20); } g.lineWidth = .9; g.strokeStyle = K; g.stroke(); hach(g, gg => { gg.moveTo(bx, 2400); gg.lineTo(ex, ey); gg.lineTo(mx - nx, my - ny); gg.closePath(); }, Math.min(bx, ex) - w, Math.min(2400, ey) - w, Math.max(bx, ex) + w, 2400 + w, a + .5, 2.6, .8); });
    }
  });
  add(2500, 3700, 2150, 4000, 2400, g => { for (let i = 0; i < 10; i++) { const x = 3720 + i * 28, h = 160 + hs(i, 9) * 120; CF(g, [[x - 10, 2400], [x - 4 + hs(i, 4) * 30, 2400 - h], [x + 10, 2400]], 2.2); dentro(g, pP([[x - 10, 2400], [x - 4 + hs(i, 4) * 30, 2400 - h], [x + 10, 2400]]), () => hR(g, x, 2400 - h, 14, h, PI / 2 + .1, 2.6, .8)); } });
}
