/* ====================================================================
   CENÁRIO: A Cabana da Praia — fim de tarde dourado, quase pintura a óleo.
   Luz baixa vindo da DIREITA (sol no horizonte, canto direito): lados direitos
   iluminados, sombras longas para a esquerda. Convenção: z = y da base no chão.
   ==================================================================== */
const HZ = 560, SOLX = 3880, SOLY = 505;
const shoreY = x => 925 + 26 * Math.sin(x / 270 + 1.3) + 11 * Math.sin(x / 71 + .4);
const kY = y => clamp(.46 + .54 * (y - 800) / 1500, .4, 1.08);
const C = (c, dl, a) => `hsla(${c[0]},${c[1]}%,${clamp(c[2] + (dl || 0), 0, 100)}%,${a == null ? 1 : a})`;
const SOMB = a => `rgba(46,22,12,${a})`;
const LUZ = a => `rgba(255,204,128,${a})`;
const TINTA = '#22150d';
const PAL = {
  azul: [[198, 22, 50], [203, 18, 44], [195, 25, 55], [205, 15, 40], [190, 20, 58]],
  mad: [[30, 20, 46], [26, 18, 38], [34, 24, 52], [24, 14, 34], [36, 18, 58]],
  vermelho: [6, 42, 42], creme: [40, 38, 80], ferrugem: [20, 52, 34], verde: [150, 14, 38], palha: [40, 50, 62]
};
/* ---------- utilidades de desenho ---------- */
function trac(g, f, cor, lw, cont) { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); f(); g.strokeStyle = cont || TINTA; g.lineWidth = lw + 3; g.stroke(); g.strokeStyle = cor; g.lineWidth = lw; g.stroke(); }
function sombraP(g, hw, h, a, comp) { // sombra projetada para a esquerda (base em 0,0)
  const L = h * (comp || 1.5), dy = L * .14;
  g.fillStyle = grad(g, 0, 0, -L, dy, [[0, SOMB(a)], [1, SOMB(0)]]);
  g.beginPath(); g.moveTo(hw, hw * .12); g.lineTo(hw * .3 - L, dy + hw * .32); g.lineTo(-hw * 1.1 - L * .95, dy - hw * .22); g.lineTo(-hw, -hw * .14); g.closePath(); g.fill();
  ell(g, 0, 0, hw * 1.05, Math.max(3, hw * .2), SOMB(a * 1.1));
}
function veios(g, x, y, w, h, seed, vert, a) {
  const r = rnd(seed); g.strokeStyle = `rgba(28,16,8,${a || .2})`; g.lineWidth = .8;
  const n = Math.max(2, Math.floor((vert ? w : h) / 6));
  for (let i = 0; i < n; i++) {
    g.beginPath(); const o = (i + .3 + r() * .4) / n, f = r() * 6;
    if (vert) { const xx = x + w * o; g.moveTo(xx, y); for (let t = 1; t <= 5; t++) g.lineTo(xx + Math.sin(t * 1.3 + f) * 1.1, y + h * t / 5); }
    else { const yy = y + h * o; g.moveTo(x, yy); for (let t = 1; t <= 5; t++) g.lineTo(x + w * t / 5, yy + Math.sin(t * 1.3 + f) * 1.1); }
    g.stroke();
  }
  if (r() < .5) { const kx = vert ? x + w * (.3 + r() * .4) : x + w * r(), ky = vert ? y + h * r() : y + h * (.3 + r() * .4); ell(g, kx, ky, vert ? 2.5 : 4, vert ? 4 : 2.5, 'rgba(40,22,10,.45)'); }
}
function prego(g, x, y) { ell(g, x, y, 1.8, 1.8, '#2b211b'); ell(g, x + .5, y - .5, .8, .8, 'rgba(255,210,150,.5)'); line(g, x, y + 1.5, x - .5, y + 6, 'rgba(120,55,20,.35)', 1.4); }
/* caixote de madeira: base 0,0 */
function caixote(g, w, h, cor, seed, txt) {
  const r = rnd(seed), d = w * .2, x = -w / 2;
  sombraP(g, w * .55, h, .4, 1.3);
  poly(g, [[w / 2, -h], [w / 2 + d * .6, -h - d * .45], [w / 2 + d * .6, -d * .45], [w / 2, 0]], C(cor, 14));
  veios(g, w / 2, -h - d * .4, d * .55, h, seed + 1, false, .15);
  poly(g, [[x, -h], [x + d * .6, -h - d * .45], [w / 2 + d * .6, -h - d * .45], [w / 2, -h]], C(cor, 8));
  box(g, x, -h, w, h, C(cor, 0)); veios(g, x, -h, w, h, seed, false);
  const n = Math.max(2, Math.round(h / 20));
  for (let i = 1; i < n; i++) { const yy = -h + h * i / n; line(g, x, yy, w / 2, yy, 'rgba(22,12,6,.6)', 1.6); line(g, x, yy + 1.5, w / 2, yy + 1.5, 'rgba(255,220,160,.1)', 1); }
  box(g, x, -h, w * .1, h, C(cor, -7)); box(g, w / 2 - w * .1, -h, w * .1, h, C(cor, -3));
  for (let i = 0; i < n; i++) { const yy = -h + h * (i + .5) / n; prego(g, x + w * .05, yy); prego(g, w / 2 - w * .05, yy); }
  if (txt) { g.font = `bold ${Math.round(h * .2)}px Georgia,serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(25,16,10,.45)'; g.fillText(txt, 0, -h * .42); }
  if (r() < .5) poly(g, [[x + w * .3, -h * .1], [x + w * .5, -h * .35], [x + w * .62, -h * .05]], 'rgba(30,20,12,.25)');
  g.fillStyle = grad(g, x, 0, w / 2, 0, [[0, 'rgba(18,8,4,.32)'], [1, 'rgba(255,190,110,.12)']]); g.fillRect(x, -h, w, h);
  g.strokeStyle = 'rgba(20,12,6,.75)'; g.lineWidth = 1.5; g.strokeRect(x, -h, w, h);
  line(g, w / 2, -h, w / 2, 0, LUZ(.45), 1.5);
}
function barril(g, rw, h, cor, seed) {
  sombraP(g, rw, h, .4, 1.2);
  const e = rw * .28;
  g.fillStyle = grad(g, -rw, 0, rw, 0, [[0, C(cor, -14)], [.55, C(cor, 0)], [.85, C(cor, 10)], [1, C(cor, -2)]]);
  g.beginPath(); g.moveTo(-rw, -e); g.bezierCurveTo(-rw * 1.12, -h * .5, -rw * 1.12, -h * .5, -rw, -h + e); g.lineTo(rw, -h + e); g.bezierCurveTo(rw * 1.12, -h * .5, rw * 1.12, -h * .5, rw, -e); g.ellipse(0, -e, rw, e, 0, 0, Math.PI); g.closePath(); g.fill();
  for (let i = -3; i <= 3; i++) { const xx = i * rw / 3.6; line(g, xx, -h + e + 3, xx * 1.04, -e + 3, 'rgba(25,12,6,.35)', 1); }
  for (const t of [.15, .3, .7, .85]) { const yy = -h + h * t; g.strokeStyle = 'rgba(40,24,18,.9)'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, yy, rw * (1 + Math.sin(t * Math.PI) * .1), e, 0, 0, Math.PI); g.stroke(); g.strokeStyle = 'rgba(170,90,45,.5)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, yy - 1.5, rw * (1 + Math.sin(t * Math.PI) * .1), e, 0, .1, 1.2); g.stroke(); }
  ell(g, 0, -h + e, rw, e, C(cor, 6)); g.strokeStyle = 'rgba(30,16,8,.8)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -h + e, rw, e, 0, 0, TAU); g.stroke();
  ell(g, 0, -h + e, rw * .8, e * .75, C(cor, -18, .6));
}
function boia(g, r, c1, c2, seed) { // boia de pesca redonda, centro em 0,0
  g.fillStyle = grad(g, -r, -r, r, r, [[0, C(c1, -20)], [.6, C(c1, 0)], [1, C(c1, 14)]]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  if (c2) { g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.fillStyle = C(c2, 0); g.fillRect(-r, -r * .22, r * 2, r * .44); g.fillStyle = grad(g, -r, 0, r, 0, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
  g.strokeStyle = 'rgba(20,10,6,.7)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
  ell(g, r * .38, -r * .35, r * .22, r * .14, 'rgba(255,230,180,.55)', -.6);
  const q = rnd(seed || 3); for (let i = 0; i < 4; i++) ell(g, (q() - .5) * r * 1.2, (q() - .5) * r * 1.2, r * .1, r * .07, 'rgba(60,40,25,.35)');
  g.strokeStyle = '#2a2018'; g.lineWidth = 2; g.beginPath(); g.arc(0, -r - 3, 3.5, 0, TAU); g.stroke();
}
function salvaVidas(g, r, c1, c2) { // boia salva-vidas, centro 0,0
  const t = r * .34;
  for (let i = 0; i < 8; i++) { g.strokeStyle = C(i % 2 ? c2 : c1, 0); g.lineWidth = t; g.beginPath(); g.arc(0, 0, r - t / 2, i * TAU / 8, (i + 1) * TAU / 8 + .01); g.stroke(); }
  g.strokeStyle = grad(g, -r, -r, r, r, [[0, 'rgba(0,0,0,.4)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(255,220,160,.25)']]); g.lineWidth = t; g.beginPath(); g.arc(0, 0, r - t / 2, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(20,10,6,.75)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, r - t, 0, TAU); g.stroke();
  g.strokeStyle = '#d9c9a4'; g.lineWidth = 2.2; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; g.beginPath(); g.arc(Math.cos(a) * (r + 2), Math.sin(a) * (r + 2), t * .7, a + 2, a + 4.3); g.stroke(); }
  g.strokeStyle = 'rgba(255,225,170,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r - t * .3, -1.4, .2); g.stroke();
  g.strokeStyle = 'rgba(30,20,10,.25)'; g.lineWidth = 1; for (let i = 0; i < 10; i++) { const a = i * .63; line(g, Math.cos(a) * (r - t * .8), Math.sin(a) * (r - t * .8), Math.cos(a + .1) * (r - t * .4), Math.sin(a + .1) * (r - t * .4), 'rgba(40,25,15,.25)', 1); }
}
function prancha(g, L, w, cor, cor2) { // centrada, vertical
  g.fillStyle = grad(g, -w, 0, w, 0, [[0, C(cor, -16)], [.6, C(cor, 2)], [1, C(cor, 14)]]);
  g.beginPath(); g.moveTo(0, -L / 2); g.bezierCurveTo(w * .9, -L * .32, w * 1.05, L * .25, w * .55, L / 2); g.lineTo(-w * .55, L / 2); g.bezierCurveTo(-w * 1.05, L * .25, -w * .9, -L * .32, 0, -L / 2); g.fill();
  g.strokeStyle = 'rgba(25,14,8,.7)'; g.lineWidth = 1.5; g.stroke();
  if (cor2) { g.save(); g.clip(); g.fillStyle = C(cor2, 0, .85); g.fillRect(-w, -L * .05, w * 2, L * .07); g.fillRect(-w, L * .06, w * 2, L * .025); g.restore(); }
  line(g, 0, -L / 2 + 6, 0, L / 2 - 4, 'rgba(60,40,25,.6)', 1.3);
  line(g, w * .45, -L * .3, w * .62, L * .2, 'rgba(255,230,180,.5)', 2);
  for (let i = 0; i < 6; i++) ell(g, -w * .3 + (i % 3) * w * .2, -L * .2 + i * L * .09, w * .12, w * .06, 'rgba(240,230,210,.18)');
}
function guardaSol(g, h, cores, aberto, seed) { // base 0,0
  const r = rnd(seed);
  if (!aberto) { sombraP(g, 10, h, .3, 1.1); line(g, 0, 0, 0, -h, '#4a3a2c', 4);
    g.fillStyle = grad(g, -14, 0, 14, 0, [[0, C(cores[0], -15)], [1, C(cores[0], 8)]]); g.beginPath(); g.moveTo(0, -h - 8); g.bezierCurveTo(16, -h * .8, 14, -h * .5, 4, -h * .42); g.lineTo(-4, -h * .42); g.bezierCurveTo(-14, -h * .5, -16, -h * .8, 0, -h - 8); g.fill();
    for (let i = 0; i < 4; i++) line(g, -8 + i * 5, -h * .88, -3 + i * 2.5, -h * .45, C(cores[1], 0, .7), 2);
    line(g, -10, -h * .62, 10, -h * .6, '#e2d2b0', 2); return; }
  const R = h * .62, top = -h;
  sombraP(g, 6, 40, .3);
  g.fillStyle = SOMB(.25); g.beginPath(); g.ellipse(-h * 1.1, -h * .02, R * 1.1, R * .26, 0, 0, TAU); g.fill();
  line(g, 0, 0, h * .06, top, '#3e3024', 4.5); line(g, 1.5, 0, h * .06 + 1.5, top, LUZ(.4), 1.2);
  const n = 8, pts = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + i * Math.PI / n; pts.push([h * .06 + Math.cos(a) * R, top + 30 + Math.sin(a) * R * .34 + 26]); }
  const ax = h * .06, ay = top - 6;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[i + 1], c = cores[i % cores.length];
    g.fillStyle = grad(g, p[0], 0, q[0], 0, [[0, C(c, -10 + i * 2.5)], [1, C(c, -4 + i * 3)]]);
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(p[0], p[1]); g.quadraticCurveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 10, q[0], q[1]); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(30,18,10,.45)'; g.lineWidth = 1; g.stroke();
    for (let k = 0; k < 3; k++) line(g, ax + (p[0] - ax) * (.3 + k * .2) + r() * 4, ay + (p[1] - ay) * (.3 + k * .2), ax + (q[0] - ax) * (.3 + k * .2), ay + (q[1] - ay) * (.3 + k * .2), 'rgba(60,40,30,.12)', 1);
  }
  for (let i = 0; i <= n; i++) { const p = pts[i]; line(g, p[0], p[1], p[0], p[1] + 5, '#3a2c20', 1.5); }
  ell(g, ax, ay, 4, 3, '#2a1d14');
  g.fillStyle = grad(g, ax - R, 0, ax + R, 0, [[0, 'rgba(20,10,10,.35)'], [.7, 'rgba(0,0,0,0)'], [1, 'rgba(255,200,120,.25)']]);
  g.beginPath(); g.moveTo(ax, ay); pts.forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
}
function cadeira(g, c1, c2, seed) { // cadeira de praia dobrável (perfil 3/4), base 0,0; ~110 de largura
  sombraP(g, 50, 70, .35, 1.2);
  const mad = '#7a5a3a';
  line(g, -48, 0, 20, -110, mad, 6); line(g, 38, 0, -10, -64, mad, 6); line(g, -30, 2, 46, -46, mad, 5);
  line(g, -48, 0, 20, -110, 'rgba(255,210,150,.35)', 1.5);
  const pts = [[16, -104], [-6, -60], [-28, -26], [30, -36], [30, -62]];
  g.fillStyle = grad(g, -28, -100, 30, -30, [[0, C(c1, -6)], [1, C(c1, 6)]]);
  g.beginPath(); g.moveTo(16, -106); g.quadraticCurveTo(-14, -60, -32, -24); g.lineTo(-14, -20); g.quadraticCurveTo(6, -58, 34, -98); g.closePath(); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 6; i++) { g.fillStyle = C(c2, 0, .9); g.beginPath(); g.moveTo(-40 + i * 12, -10); g.lineTo(-34 + i * 12, -10); g.lineTo(30 + i * 12, -115); g.lineTo(24 + i * 12, -115); g.fill(); } g.restore();
  g.strokeStyle = 'rgba(25,15,8,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(16, -106); g.quadraticCurveTo(-14, -60, -32, -24); g.stroke();
  line(g, 34, -98, 16, -106, mad, 5); line(g, -32, -24, -14, -20, mad, 5);
  line(g, -14, -20, 48, -30, mad, 5); line(g, 48, -30, 52, 0, mad, 5);
  line(g, 48, -30, 52, 0, LUZ(.4), 1.5);
}
function balde(g, r, cor, seed) { // base 0,0
  sombraP(g, r, r * 1.3, .38);
  g.fillStyle = grad(g, -r, 0, r, 0, [[0, C(cor, -14)], [.7, C(cor, 2)], [1, C(cor, 10)]]);
  g.beginPath(); g.moveTo(-r * .8, 0); g.lineTo(-r, -r * 1.3); g.lineTo(r, -r * 1.3); g.lineTo(r * .8, 0); g.closePath(); g.fill();
  ell(g, 0, 0, r * .8, r * .22, C(cor, -8));
  ell(g, 0, -r * 1.3, r, r * .26, C(cor, -22)); g.strokeStyle = C(cor, 10); g.lineWidth = 2; g.beginPath(); g.ellipse(0, -r * 1.3, r, r * .26, 0, 0, TAU); g.stroke();
  line(g, -r * .9, -r * 1.05, r * .9, -r * 1.05, 'rgba(30,20,15,.25)', 1.2);
  const q = rnd(seed || 1); for (let i = 0; i < 5; i++) ell(g, (q() - .5) * r * 1.5, -q() * r * 1.2, 2 + q() * 3, 1.5 + q() * 2, 'rgba(110,50,20,.35)');
  g.strokeStyle = '#3b3630'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -r * 1.3, r * .95, r * .9, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
}
/* conchas e miudezas: centro 0,0 */
function vieira(g, s, cor) {
  g.save(); g.scale(s, s);
  g.fillStyle = grad(g, -10, -10, 10, 8, [[0, C(cor, -12)], [1, C(cor, 14)]]); g.beginPath(); g.moveTo(0, 8); g.lineTo(-11, -3); g.arc(0, -3, 11, Math.PI, 0); g.lineTo(0, 8); g.fill();
  for (let i = -4; i <= 4; i++) line(g, 0, 7, i * 2.6, -12 + Math.abs(i) * .9, 'rgba(70,40,25,.4)', .8);
  poly(g, [[-4, 8], [4, 8], [3, 11], [-3, 11]], C(cor, -6)); g.restore();
}
function mexilhao(g, s, rot) { g.save(); g.rotate(rot || 0); g.scale(s, s); ell(g, 0, 0, 10, 4.5, '#2a2c36'); ell(g, 1, -1, 7, 2.5, '#4d5468'); ell(g, 3, -1.6, 2.5, 1, 'rgba(220,220,255,.4)'); g.restore(); }
function caramujo(g, s, cor) { g.save(); g.scale(s, s); ell(g, 0, 0, 7, 6, C(cor, -4)); g.strokeStyle = C(cor, -25); g.lineWidth = 1; g.beginPath(); for (let a = 0; a < 12; a += .3) { const rr = 6.5 - a * .5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * .9); } g.stroke(); ell(g, 2, -2, 2, 1.2, 'rgba(255,240,210,.5)'); g.restore(); }
function berbigao(g, s, cor) { g.save(); g.scale(s, s); ell(g, 0, 0, 8, 7, C(cor, 0)); for (let i = -3; i <= 3; i++) line(g, i * 2, -6, i * 2.4, 6, 'rgba(60,35,20,.35)', .9); ell(g, 2, -3, 3, 2, 'rgba(255,240,210,.35)'); g.restore(); }
function pedra(g, w, h, cor, seed) {
  const r = rnd(seed); ell(g, -w * .6, h * .15, w * 1.2, h * .35, SOMB(.35));
  g.fillStyle = grad(g, -w, -h, w, 0, [[0, C(cor, -14)], [.6, C(cor, 0)], [1, C(cor, 12)]]);
  g.beginPath(); const n = 9; for (let i = 0; i <= n; i++) { const a = Math.PI + i * Math.PI / n, rr = 1 + (r() - .5) * .25; g.lineTo(Math.cos(a) * w * rr, Math.sin(a) * h * 2 * rr * .5 - h * .1); } g.closePath(); g.fill();
  ell(g, w * .3, -h * .55, w * .25, h * .12, 'rgba(255,215,150,.3)');
  for (let i = 0; i < 3; i++) ell(g, (r() - .5) * w, -r() * h * .6, 1.5, 1.2, 'rgba(230,220,200,.45)');
}
function caranguejo(g, s, cor) {
  g.save(); g.scale(s, s); ell(g, -6, 6, 16, 4, SOMB(.3));
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { trac(g, () => { g.moveTo(sx * 8, 2 + i * 2); g.lineTo(sx * 15, -2 + i * 3); g.lineTo(sx * 19, 6 + i * 2); }, C(cor, -8), 1.6, 'rgba(30,10,5,.6)'); }
  trac(g, () => { g.moveTo(-8, -2); g.lineTo(-14, -8); }, C(cor, -4), 2.4, 'rgba(30,10,5,.6)'); trac(g, () => { g.moveTo(8, -2); g.lineTo(14, -8); }, C(cor, 0), 2.4, 'rgba(30,10,5,.6)');
  ell(g, -15, -10, 4.5, 3.2, C(cor, -2), .5); ell(g, 15, -10, 4.5, 3.2, C(cor, 6), -.5);
  ell(g, 0, 0, 11, 7.5, C(cor, -2)); ell(g, 2, -2, 7, 4, C(cor, 8)); ell(g, 4, -3.5, 3, 1.5, 'rgba(255,220,180,.5)');
  ell(g, -3, -7, 1.3, 1.6, '#160c06'); ell(g, 3, -7, 1.3, 1.6, '#160c06'); g.restore();
}
function alga(g, s, seed) { const r = rnd(seed); g.save(); g.scale(s, s); for (let i = 0; i < 6; i++) { const a = r() * TAU, L = 12 + r() * 22; g.strokeStyle = i % 2 ? '#3d3a1e' : '#4f4524'; g.lineWidth = 2 + r() * 2.5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + .6) * L * .6, Math.sin(a + .6) * L * .3, Math.cos(a) * L, Math.sin(a) * L * .4); g.stroke(); } for (let i = 0; i < 4; i++) ell(g, (r() - .5) * 20, (r() - .5) * 7, 2, 1.6, '#5e5628'); g.restore(); }
function madeiraDeriva(g, L, seed) {
  const r = rnd(seed); ell(g, -L * .2, 5, L * .6, 5, SOMB(.35));
  g.fillStyle = grad(g, 0, -8, 0, 6, [[0, '#cbbca4'], [.5, '#9a8c78'], [1, '#5e5244']]);
  g.beginPath(); g.moveTo(-L / 2, -2); g.quadraticCurveTo(0, -9 - r() * 4, L / 2, -4); g.lineTo(L / 2 + 4, 0); g.quadraticCurveTo(0, 6, -L / 2, 4); g.closePath(); g.fill();
  for (let i = 0; i < 4; i++) line(g, -L / 2 + 6, -1 + i * 1.5, L / 2 - 6, -3 + i * 1.6, 'rgba(60,45,30,.3)', .8);
  if (r() < .7) { trac(g, () => { g.moveTo(L * .1, -5); g.lineTo(L * .25, -16 - r() * 8); }, '#a4967f', 3, 'rgba(50,35,20,.6)'); }
  ell(g, -L * .2, -2, 3, 1.5, 'rgba(50,35,20,.5)');
}
function corda(g, r, cor, voltas) { // rolo de corda visto de cima/obliquo, centro 0,0
  ell(g, -r * .5, r * .3, r * 1.3, r * .4, SOMB(.35));
  const n = voltas || 5; for (let i = 0; i < n; i++) { const rr = r * (1 - i / n * .75); g.strokeStyle = C(cor, -16); g.lineWidth = r / n * 1.3 + 1.5; g.beginPath(); g.ellipse(0, -i * 1.2, rr, rr * .45, 0, 0, TAU); g.stroke(); g.strokeStyle = C(cor, 4); g.lineWidth = r / n * .9; g.beginPath(); g.ellipse(0, -i * 1.2, rr, rr * .45, 0, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(40,25,10,.4)'; g.lineWidth = .8; for (let a = 0; a < TAU; a += .45) { const x = Math.cos(a) * rr, y = Math.sin(a) * rr * .45 - i * 1.2; line(g, x - 1.5, y - 1.5, x + 1.5, y + 1.5, 'rgba(40,25,10,.4)', .8); } }
  g.strokeStyle = LUZ(.35); g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, r, r * .45, 0, -1, .6); g.stroke();
  trac(g, () => { g.moveTo(r * .9, 0); g.quadraticCurveTo(r * 1.4, r * .4, r * 1.7, r * .1); }, C(cor, 2), r / n + 1, 'rgba(40,25,10,.6)');
}
function garrafa(g, s, cor, rot) { // decoys: garrafas vazias
  g.save(); g.rotate(rot || 0); g.scale(s, s);
  g.fillStyle = grad(g, -9, 0, 9, 0, [[0, C(cor, -18, .9)], [.6, C(cor, 0, .85)], [1, C(cor, 12, .9)]]);
  g.beginPath(); g.moveTo(-9, 22); g.lineTo(-9, -4); g.quadraticCurveTo(-9, -12, -3.5, -15); g.lineTo(-3.5, -26); g.lineTo(3.5, -26); g.lineTo(3.5, -15); g.quadraticCurveTo(9, -12, 9, -4); g.lineTo(9, 22); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(15,10,5,.6)'; g.lineWidth = 1.2; g.stroke();
  line(g, 5, -6, 5, 18, 'rgba(255,240,200,.55)', 2); box(g, -4, -29, 8, 4, C(cor, -20));
  g.restore();
}
function chapeuPalha(g, s, rot, fita) {
  g.save(); g.rotate(rot || 0); g.scale(s, s); ell(g, -6, 6, 30, 7, SOMB(.3));
  ell(g, 0, 0, 30, 11, '#b58f4e'); g.strokeStyle = 'rgba(80,55,25,.4)'; g.lineWidth = .8; for (let i = 1; i < 5; i++) { g.beginPath(); g.ellipse(0, 0, 30 - i * 4, 11 - i * 1.5, 0, 0, TAU); g.stroke(); }
  g.fillStyle = grad(g, -15, 0, 15, 0, [[0, '#8f6b36'], [.7, '#c7a160'], [1, '#d9b877']]); g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(-15, -20, 0, -20); g.quadraticCurveTo(15, -20, 15, 0); g.ellipse(0, 0, 15, 5, 0, 0, Math.PI); g.fill();
  box(g, -15, -6, 30, 5, fita || '#5a2a22');
  for (let i = -3; i <= 3; i++) line(g, i * 4, -18, i * 4.6, -7, 'rgba(90,60,25,.3)', .8);
  ell(g, 18, -2, 8, 2.5, 'rgba(255,225,160,.35)'); g.restore();
}
function cesto(g, w, h, seed) {
  sombraP(g, w * .5, h, .35, 1.2);
  g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [[0, '#6d4f2c'], [.7, '#a07a46'], [1, '#b98f55']]);
  g.beginPath(); g.moveTo(-w * .42, 0); g.lineTo(-w / 2, -h); g.lineTo(w / 2, -h); g.lineTo(w * .42, 0); g.closePath(); g.fill();
  for (let i = 1; i < 6; i++) line(g, -w / 2 + i * .016 * w, -h + i * h / 6, w / 2 - i * .016 * w, -h + i * h / 6, 'rgba(60,40,20,.5)', 1.2);
  for (let i = 0; i < 9; i++) { const x = -w * .45 + i * w * .11; line(g, x, -h, x * .86, 0, 'rgba(60,40,20,.35)', 1); }
  ell(g, 0, -h, w / 2, h * .13, '#5e4324'); g.strokeStyle = '#b48c55'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -h, w / 2, h * .13, 0, 0, TAU); g.stroke();
}
function armadilha(g, w, h, seed) { // covo/armadilha de lagosta, base 0,0
  sombraP(g, w * .5, h, .35, 1.2);
  box(g, -w / 2, -h * .25, w, h * .25, 'rgba(40,30,22,.5)');
  g.strokeStyle = 'rgba(200,190,160,.35)'; g.lineWidth = .7;
  for (let i = 0; i <= 8; i++) { const x = -w / 2 + i * w / 8; line(g, x, -h * .1, x, -h * .92, 'rgba(210,200,170,.3)', .7); }
  for (let j = 1; j < 5; j++) { const y = -h * .1 - j * h * .17; line(g, -w / 2, y, w / 2, y, 'rgba(210,200,170,.3)', .7); }
  g.strokeStyle = '#6b5a45'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -h * .55); g.quadraticCurveTo(-w / 2, -h, -w * .1, -h); g.lineTo(w * .1, -h); g.quadraticCurveTo(w / 2, -h, w / 2, -h * .55); g.lineTo(w / 2, 0); g.stroke();
  for (const x of [-w / 4, 0, w / 4]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -h); g.strokeStyle = 'rgba(110,90,65,.9)'; g.lineWidth = 3; g.stroke(); }
  line(g, -w / 2, 0, w / 2, 0, '#5a4a38', 5); line(g, -w / 2, -h * .5, w / 2, -h * .5, '#7d6a50', 3);
  line(g, w / 2, 0, w / 2, -h * .55, LUZ(.45), 1.5);
  ell(g, w * .2, -h * .35, w * .12, h * .14, 'rgba(30,20,15,.6)');
}
function remo(g, L, cor) { // centrado, vertical
  line(g, 0, -L / 2, 0, L * .2, '#7d6447', 5); line(g, 1.5, -L / 2, 1.5, L * .2, LUZ(.35), 1.2);
  g.fillStyle = grad(g, -9, 0, 9, 0, [[0, C(cor, -12)], [1, C(cor, 8)]]); g.beginPath(); g.moveTo(-3, L * .15); g.quadraticCurveTo(-11, L * .3, -9, L / 2); g.lineTo(9, L / 2); g.quadraticCurveTo(11, L * .3, 3, L * .15); g.fill();
  g.strokeStyle = 'rgba(25,15,8,.6)'; g.lineWidth = 1; g.stroke(); box(g, -3.5, -L / 2, 7, 12, '#4a3a2a', 2);
}
function peixeSeco(g, s, cor) { // pendurado pela cauda, centro 0,0
  g.save(); g.scale(s, s);
  g.fillStyle = grad(g, -7, 0, 7, 0, [[0, C(cor, -14)], [.7, C(cor, 6)], [1, C(cor, 14)]]);
  g.beginPath(); g.moveTo(0, -16); g.quadraticCurveTo(8, -6, 6, 10); g.quadraticCurveTo(2, 20, 0, 22); g.quadraticCurveTo(-2, 20, -6, 10); g.quadraticCurveTo(-8, -6, 0, -16); g.fill();
  poly(g, [[0, -14], [-6, -22], [6, -22]], C(cor, -10)); ell(g, 2, 15, 1.4, 1.4, '#1a120c');
  for (let i = 0; i < 4; i++) line(g, -4, -4 + i * 5, 4, -2 + i * 5, 'rgba(40,25,15,.25)', .8);
  line(g, 4, -6, 4, 8, 'rgba(255,240,200,.4)', 1.2); line(g, 0, -22, 0, -30, '#4a3e30', 1); g.restore();
}
function gaivota(g, s, flip, pose) { // em pé, base 0,0
  g.save(); g.scale(flip ? -s : s, s);
  ell(g, -14, 1, 14, 3, SOMB(.3));
  line(g, -2, 0, -1, -10, '#c48a50', 1.5); line(g, 3, 0, 3, -10, '#c48a50', 1.5);
  g.fillStyle = grad(g, -14, -26, 14, -8, [[0, '#9b9796'], [.6, '#e8e1d4'], [1, '#fff3dc']]);
  g.beginPath(); g.moveTo(-16, -16); g.quadraticCurveTo(-4, -26, 10, -24); g.quadraticCurveTo(14, -14, 4, -9); g.quadraticCurveTo(-10, -8, -16, -16); g.fill();
  g.fillStyle = '#76777d'; g.beginPath(); g.moveTo(-18, -17); g.quadraticCurveTo(-4, -24, 6, -20); g.quadraticCurveTo(-2, -14, -18, -15); g.fill();
  line(g, -18, -16.5, -12, -16, '#1c1c20', 2.5);
  const hy = pose ? -32 : -29; ell(g, 9, hy, 6, 5, '#f1ebdf'); ell(g, 11, hy - 1.5, 3, 2, 'rgba(255,240,215,.7)');
  poly(g, [[14, hy], [21, hy + 1], [14, hy + 2.5]], '#d9a640'); ell(g, 10.5, hy - 1, 1, 1, '#141414');
  line(g, 7, hy + 4, 6, -22, '#e8e0d0', 4);
  g.restore();
}
function gaivotaVoo(g, s, a) { g.save(); g.scale(s, s); g.strokeStyle = 'rgba(40,30,35,.8)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-16, -2 - a); g.quadraticCurveTo(-8, -9 - a, 0, 0); g.quadraticCurveTo(8, -9 - a, 16, -2 - a); g.stroke(); g.strokeStyle = 'rgba(255,200,140,.35)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-14, -3 - a); g.quadraticCurveTo(-8, -8 - a, -1, 0); g.stroke(); g.restore(); }
function poste(g, h, w, seed) { // poste de madeira, base 0,0
  sombraP(g, w * .6, h, .38, 1.4);
  g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [[0, '#4a3e33'], [.6, '#7b6c5b'], [.9, '#a8957a'], [1, '#6a5a48']]);
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w * .45, -h); g.quadraticCurveTo(0, -h - w * .3, w * .45, -h); g.lineTo(w / 2, 0); g.closePath(); g.fill();
  veios(g, -w / 2, -h, w, h, seed, true, .28);
  for (let i = 0; i < 3; i++) ell(g, (i - 1) * w * .2, -h * (.3 + i * .2), w * .08, w * .14, 'rgba(30,20,12,.4)');
  g.fillStyle = 'rgba(220,225,215,.18)'; g.fillRect(-w / 2, -h * .25, w, h * .06);
}
function toalha(g, w, h, c1, c2, seed, rot) { // estendida no chão, centro
  const r = rnd(seed); g.save(); g.rotate(rot || 0);
  ell(g, -w * .1, h * .1, w * .55, h * .6, SOMB(.18));
  const pts = []; for (let i = 0; i <= 6; i++) pts.push([-w / 2 + w * i / 6, -h / 2 + (r() - .5) * 4]); for (let i = 6; i >= 0; i--) pts.push([-w / 2 + w * i / 6, h / 2 + (r() - .5) * 4]);
  poly(g, pts, C(c1, 0)); g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip();
  for (let i = 0; i < 7; i++) { g.fillStyle = C(c2, 0, .9); g.fillRect(-w / 2 + w * (i + .25) / 7, -h, w * .06, h * 2); }
  for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(40,20,10,.08)'; g.beginPath(); g.ellipse((r() - .5) * w, (r() - .5) * h, w * .2, h * .08, r(), 0, TAU); g.fill(); }
  g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [[0, 'rgba(20,10,5,.2)'], [1, 'rgba(255,200,120,.12)']]); g.fillRect(-w, -h, w * 2, h * 2); g.restore();
  for (let i = 0; i < 12; i++) line(g, -w / 2 - 2, -h / 2 + h * i / 11, -w / 2 - 6, -h / 2 + h * i / 11 + 1, C(c1, -10), 1);
  g.restore();
}
function rede(g, pts, cor, malha, a) { // rede de pesca dentro de um polígono
  g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  g.fillStyle = C(cor, -20, .22); g.fill(); g.clip();
  let mx = 1e9, my = 1e9, Mx = -1e9, My = -1e9; for (const p of pts) { mx = Math.min(mx, p[0]); my = Math.min(my, p[1]); Mx = Math.max(Mx, p[0]); My = Math.max(My, p[1]); }
  g.strokeStyle = C(cor, 0, a || .7); g.lineWidth = 1.1; g.beginPath();
  const d = malha || 9; for (let x = mx - (My - my); x < Mx; x += d) { g.moveTo(x, my); g.lineTo(x + (My - my) * .8, My); }
  for (let x = mx; x < Mx + (My - my); x += d) { g.moveTo(x, my); g.lineTo(x - (My - my) * .8, My); } g.stroke();
  g.restore();
  g.strokeStyle = C(cor, -12, .9); g.lineWidth = 2.5; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
}
function lata(g, s, cor, deitada) { g.save(); g.scale(s, s); if (deitada) g.rotate(1.45); ell(g, -6, 9, 10, 3, SOMB(.3)); g.fillStyle = grad(g, -7, 0, 7, 0, [[0, C(cor, -18)], [.6, C(cor, 4)], [1, C(cor, 14)]]); g.fillRect(-7, -10, 14, 20); ell(g, 0, -10, 7, 2.4, '#9a958a'); ell(g, 0, 10, 7, 2.4, C(cor, -10)); box(g, -7, -4, 14, 7, 'rgba(230,220,190,.5)'); g.restore(); }
function tampinha(g, s, cor) { g.save(); g.scale(s, s); ell(g, 0, 0, 6, 5, C(cor, -6)); ell(g, .5, -.5, 4.5, 3.6, C(cor, 6)); for (let a = 0; a < TAU; a += .5) ell(g, Math.cos(a) * 6, Math.sin(a) * 5, .8, .8, C(cor, -18)); g.restore(); }
function pegada(g, s, rot) { g.save(); g.rotate(rot); g.scale(s, s); ell(g, 0, 0, 5, 9, 'rgba(70,40,18,.22)'); ell(g, 1, 1, 4, 7.5, 'rgba(255,215,150,.08)'); ell(g, 0, -13, 4, 4, 'rgba(70,40,18,.2)'); g.restore(); }
function capim(g, h, seed) { const r = rnd(seed); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (r() - .5) * 1.4, L = h * (.5 + r() * .6), x = (r() - .5) * 14; g.strokeStyle = i % 3 ? '#7a6a38' : '#a79354'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + Math.cos(a) * L * .3, Math.sin(a) * L * .6, x + Math.cos(a) * L, Math.sin(a) * L); g.stroke(); if (i % 3 === 0) line(g, x + Math.cos(a) * L * .6 + 1, Math.sin(a) * L * .6, x + Math.cos(a) * L + 1, Math.sin(a) * L, LUZ(.5), .9); } }
function caixaTermica(g, w, h, cor) {
  sombraP(g, w * .55, h, .38, 1.2);
  g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [[0, C(cor, -12)], [.7, C(cor, 2)], [1, C(cor, 12)]]); g.beginPath(); g.roundRect(-w / 2, -h, w, h, 6); g.fill();
  box(g, -w / 2 - 2, -h - 6, w + 4, 12, '#e3dccb', 4); box(g, -w / 2 - 2, -h + 3, w + 4, 3, 'rgba(0,0,0,.2)');
  box(g, -w * .2, -h - 10, w * .4, 5, '#5c5650', 2); box(g, -w / 2 + 6, -h * .6, w * .4, h * .25, 'rgba(240,230,210,.55)', 2);
  line(g, w / 2 - 1, -h + 6, w / 2 - 1, -4, LUZ(.5), 1.5);
}

function pneu(g, r, deitado) {
  if (deitado) { ell(g, -r * .6, r * .1, r * 1.3, r * .4, SOMB(.4)); g.strokeStyle = '#1e1b19'; g.lineWidth = r * .42; g.beginPath(); g.ellipse(0, -r * .2, r * .8, r * .36, 0, 0, TAU); g.stroke();
    g.strokeStyle = '#3a3532'; g.lineWidth = 2; for (let a = 0; a < TAU; a += .26) { const x = Math.cos(a) * r, y = Math.sin(a) * r * .45 - r * .2; line(g, x * .82, y, x * 1.0, y + (Math.sin(a) > 0 ? 3 : -1), '#3a3532', 2); }
    g.strokeStyle = LUZ(.3); g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -r * .2, r * .98, r * .44, 0, -1.2, .5); g.stroke(); ell(g, 0, -r * .2, r * .58, r * .2, 'rgba(120,90,60,.35)'); return; }
  sombraP(g, r * .4, r * 2, .4, 1.1);
  g.strokeStyle = '#1e1b19'; g.lineWidth = r * .42; g.beginPath(); g.arc(0, -r, r * .79, 0, TAU); g.stroke();
  for (let a = 0; a < TAU; a += .2) line(g, Math.cos(a) * r * .62, -r + Math.sin(a) * r * .62, Math.cos(a) * r * .97, -r + Math.sin(a) * r * .97, 'rgba(70,64,60,.6)', 1.5);
  g.strokeStyle = LUZ(.35); g.lineWidth = 2; g.beginPath(); g.arc(0, -r, r * .98, -1.3, .5); g.stroke(); ell(g, 0, -r * .45, r * .5, r * .12, 'rgba(160,120,70,.35)');
}
function galao(g, w, h, cor) {
  sombraP(g, w * .5, h, .4, 1.2);
  g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [[0, C(cor, -16)], [.7, C(cor, 2)], [1, C(cor, 12)]]); g.beginPath(); g.roundRect(-w / 2, -h, w, h, 5); g.fill();
  line(g, -w * .35, -h * .8, w * .35, -h * .2, C(cor, -12), 3); line(g, w * .35, -h * .8, -w * .35, -h * .2, C(cor, -12), 3);
  box(g, -w * .4, -h - 10, w * .45, 12, C(cor, -6), 3); box(g, -w * .32, -h - 7, w * .3, 5, '#1a1410', 2); box(g, w * .15, -h - 6, w * .2, 8, '#2a2420', 2);
  for (let i = 0; i < 6; i++) ell(g, (i % 3 - 1) * w * .3, -h * (.2 + (i * .13)), 4, 2, 'rgba(120,55,25,.5)');
  line(g, w / 2 - 1.5, -h + 6, w / 2 - 1.5, -6, LUZ(.5), 1.6); g.strokeStyle = 'rgba(15,10,5,.6)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(-w / 2, -h, w, h, 5); g.stroke();
}
function tambor(g, rw, h, cor, seed) {
  sombraP(g, rw, h, .42, 1.2); const e = rw * .28, r = rnd(seed);
  g.fillStyle = grad(g, -rw, 0, rw, 0, [[0, C(cor, -18)], [.55, C(cor, 0)], [.85, C(cor, 12)], [1, C(cor, -4)]]); g.fillRect(-rw, -h + e, rw * 2, h - e); ell(g, 0, 0, rw, e, C(cor, -10));
  for (const t of [.33, .66]) { const yy = -h + e + (h - e) * t; line(g, -rw, yy, rw, yy, 'rgba(20,10,5,.45)', 3); line(g, -rw, yy - 2.5, rw, yy - 2.5, LUZ(.25), 1); }
  for (let i = 0; i < 14; i++) { const x = (r() - .5) * rw * 1.8, y = -r() * h * .9; g.fillStyle = `rgba(${110 + r() * 40 | 0},${45 + r() * 20 | 0},20,${.35 + r() * .3})`; g.beginPath(); g.ellipse(x, y, 3 + r() * 9, 2 + r() * 5, 0, 0, TAU); g.fill(); line(g, x, y, x + (r() - .5) * 3, y + 10 + r() * 30, 'rgba(110,50,20,.35)', 1.5); }
  ell(g, 0, -h + e, rw, e, C(cor, -6)); ell(g, 0, -h + e, rw * .86, e * .8, C(cor, -18)); ell(g, rw * .45, -h + e, rw * .12, e * .25, '#1a1410');
  g.strokeStyle = 'rgba(15,8,5,.7)'; g.lineWidth = 1.5; g.strokeRect(-rw, -h + e, rw * 2, h - e);
}
function engradado(g, w, h, cor) {
  sombraP(g, w * .55, h, .4, 1.2); const d = w * .16;
  poly(g, [[w / 2, -h], [w / 2 + d, -h - d * .6], [w / 2 + d, -d * .6], [w / 2, 0]], C(cor, 10));
  poly(g, [[-w / 2, -h], [-w / 2 + d, -h - d * .6], [w / 2 + d, -h - d * .6], [w / 2, -h]], C(cor, -24));
  box(g, -w / 2, -h, w, h, C(cor, 0));
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) box(g, -w / 2 + 6 + i * (w - 12) / 6, -h + 8 + j * (h - 14) / 3, (w - 12) / 6 - 4, (h - 14) / 3 - 5, C(cor, -26), 2);
  box(g, -w * .15, -h + 3, w * .3, 6, C(cor, -30), 3);
  g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [[0, 'rgba(20,10,5,.3)'], [1, 'rgba(255,200,120,.1)']]); g.fillRect(-w / 2, -h, w, h);
  g.strokeStyle = 'rgba(15,10,5,.6)'; g.lineWidth = 1.2; g.strokeRect(-w / 2, -h, w, h);
}
function redeMonte(g, w, h, cor, seed) {
  const r = rnd(seed); sombraP(g, w * .5, h, .35, 1.1);
  const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i * Math.PI / 12; pts.push([Math.cos(a) * w / 2 * (.85 + r() * .25), Math.sin(a) * h * (.7 + r() * .35)]); } pts.push([w * .5, 4], [-w * .5, 4]);
  g.fillStyle = grad(g, -w / 2, -h, w / 2, 0, [[0, C(cor, -22)], [.6, C(cor, -10)], [1, C(cor, 0)]]); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
  g.save(); g.clip(); g.strokeStyle = C(cor, 14, .55); g.lineWidth = 1; g.beginPath(); for (let x = -w; x < w; x += 7) { g.moveTo(x, -h * 1.2); g.lineTo(x + h * 1.2, 4); g.moveTo(x, -h * 1.2); g.lineTo(x - h * 1.2, 4); } g.stroke();
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(20,10,5,.3)'; g.lineWidth = 4; g.beginPath(); const x = (r() - .5) * w; g.moveTo(x, -h); g.quadraticCurveTo(x + 20, -h * .5, x - 10, 0); g.stroke(); } g.restore();
  for (let i = 0; i < 4; i++) { g.save(); g.translate((r() - .5) * w * .8, -r() * h * .7); boia(g, 6 + r() * 4, r() < .5 ? [10, 50, 45] : [35, 55, 55], null, i); g.restore(); }
  g.strokeStyle = C([30, 30, 55], 0); g.lineWidth = 3; g.beginPath(); g.moveTo(-w * .5, 0); g.quadraticCurveTo(-w * .1, -h * .3, w * .45, -h * .1); g.stroke();
}
function boiaGrande(g, r, cor) { sombraP(g, r, r * 2, .4, 1.1); g.save(); g.translate(0, -r); boia(g, r, cor, null, 7); g.restore(); g.strokeStyle = '#3a2e24'; g.lineWidth = 4; g.beginPath(); g.arc(0, -r * 2 - 8, 9, 0, TAU); g.stroke(); for (let i = 0; i < 6; i++) ell(g, (i - 2.5) * r * .3, -r * (.4 + (i % 3) * .5), 5, 3, 'rgba(120,55,25,.45)'); }
/* catálogo de tralhas (base no chão em 0,0; tamanho "real" na escala 1 = profundidade da cabana) */
const TXT = ['PEIXE', 'SAL', 'GELO', 'ISCAS', 'FRÁGIL', 'CAIS 4', 'Nº 3', 'SARDINHA', '', '', '', ''];
const CORPINT = [[8, 30, 38], [198, 16, 38], [150, 12, 34], [36, 28, 48], [205, 12, 46], [18, 30, 42]];
function tralha(R, so) {
  const sd = R() * 1e6 | 0, pick = a => a[R() * a.length | 0]; let t = R(); if (so) t = so;
  if (t < .24) { const w = 95 + R() * 60, h = 62 + R() * 45, c = R() < .5 ? pick(PAL.mad) : pick(CORPINT), tx = pick(TXT); return { f: g => caixote(g, w, h, c, sd, tx), w: w * .7, h: h + 20, cx: 1, ch: h }; }
  if (t < .3) { const rw = 32 + R() * 10, h = 100 + R() * 25, cl = 30 + R() * 6; return { f: g => barril(g, rw, h, [26, 28, cl], sd), w: rw * 1.2, h }; }
  if (t < .35) { const rw = 36 + R() * 6, h = 120 + R() * 20, c = pick([[200, 25, 38], [10, 35, 38], [30, 20, 30], [150, 18, 30]]); return { f: g => tambor(g, rw, h, c, sd), w: rw * 1.2, h }; }
  if (t < .42) { const w = 120 + R() * 40, h = 70 + R() * 25; return { f: g => armadilha(g, w, h, sd), w: w * .6, h }; }
  if (t < .48) { const w = 80 + R() * 40, h = 50 + R() * 25; return { f: g => cesto(g, w, h, sd), w: w * .6, h }; }
  if (t < .53) { const r = 20 + R() * 9, c = pick([[200, 18, 45], [8, 40, 42], [40, 50, 55], [30, 10, 40]]); return { f: g => balde(g, r, c, sd), w: r * 1.2, h: r * 1.4 }; }
  if (t < .57) { const w = 110 + R() * 30, h = 70 + R() * 15, c = pick([[200, 20, 45], [10, 40, 42], [150, 15, 40]]); return { f: g => caixaTermica(g, w, h, c), w: w * .6, h: h + 10 }; }
  if (t < .62) { const r = 42 + R() * 12, d = R() < .6; return { f: g => pneu(g, r, d), w: r * 1.1, h: d ? r * .7 : r * 2 }; }
  if (t < .66) { const w = 50 + R() * 12, h = 66 + R() * 14, c = pick([[6, 45, 38], [100, 20, 30], [40, 50, 50], [210, 20, 40]]); return { f: g => galao(g, w, h, c), w: w * .6, h: h + 12 }; }
  if (t < .71) { const w = 150 + R() * 70, h = 50 + R() * 30, c = pick([[30, 20, 58], [160, 12, 42], [10, 30, 45], [40, 25, 60]]); return { f: g => redeMonte(g, w, h, c, sd), w: w * .6, h }; }
  if (t < .75) { const r = 34 + R() * 14, c = pick([[38, 30, 60], [30, 25, 50], [36, 35, 45]]); return { f: g => { g.translate(0, -r * .3); corda(g, r, c, 6); }, w: r * 1.6, h: r * .8 }; }
  if (t < .79) { const n = 3 + (R() * 3 | 0), cs = [pick([[10, 50, 44], [30, 55, 52], [40, 25, 70]]), pick([[10, 50, 44], [195, 25, 50], PAL.creme])]; return { f: g => { const r = rnd(sd); for (let i = 0; i < n; i++) { g.save(); g.translate((i - n / 2) * 22 + r() * 6, -14 - (i % 2) * 18); boia(g, 14 + r() * 6, cs[i % 2], r() < .5 ? PAL.creme : null, i); g.restore(); } }, w: n * 14, h: 50 }; }
  if (t < .83) { const r = 50 + R() * 10, c = pick([PAL.vermelho, [24, 60, 50], [195, 25, 45]]); return { f: g => { sombraP(g, 20, r * 2, .35, 1); g.translate(0, -r); g.scale(.9, 1); salvaVidas(g, r, c, PAL.creme); }, w: r, h: r * 2 }; }
  if (t < .87) { const c1 = pick([[10, 40, 45], [190, 25, 45], [40, 45, 62], [150, 15, 45]]), c2 = pick([PAL.creme, [10, 40, 45]]); return { f: g => { g.scale(1.7, 1.7); cadeira(g, c1, c2, sd); }, w: 90, h: 200 }; }
  if (t < .9) { const h = 330 + R() * 60, cs = [pick([[8, 45, 50], [195, 30, 45], [40, 50, 62]]), PAL.creme], a = -.12 + R() * .24; return { f: g => { g.rotate(a); guardaSol(g, h, cs, false, sd); }, w: 40, h }; }
  if (t < .93) { const L = 380 + R() * 90, w = 34 + R() * 8, c = pick([[42, 35, 72], [10, 35, 48], [190, 20, 55], [40, 50, 62], [100, 12, 60]]), c2 = pick([[195, 30, 45], PAL.creme, [10, 45, 45], null]), a = (R() - .5) * .3; return { f: g => { sombraP(g, 30, L, .35, .8); g.rotate(a); g.translate(0, -L / 2); prancha(g, L, w, c, c2); }, w: 60, h: L }; }
  if (t < .96) { const n = 2 + (R() * 2 | 0), L = 360 + R() * 60, cr = [pick(PAL.mad), pick(PAL.mad), pick(PAL.mad)]; return { f: g => { sombraP(g, 30, L, .35, .8); for (let i = 0; i < n; i++) { g.save(); g.translate(i * 18 - n * 8, 0); g.rotate(-.12 + i * .1); g.translate(0, -L / 2); remo(g, L, cr[i]); g.restore(); } }, w: 60, h: L }; }
  if (t < .98) { const w = 100 + R() * 20, h = 58 + R() * 10, c = pick([[200, 35, 45], [45, 55, 55], [10, 40, 45], [140, 20, 40]]); return { f: g => engradado(g, w, h, c), w: w * .6, h: h + 16 }; }
  const r = 44 + R() * 10, c = pick([[16, 60, 45], [8, 50, 42], [200, 15, 35]]); return { f: g => boiaGrande(g, r, c), w: r * 1.2, h: r * 2.2 };
}
/* perspectiva: escala 1 na base da cabana (y=1470), 0 no horizonte */
const kD = y => clamp((y - HZ) / 910, .25, 2.1);

/* ------------- pequenas ajudas do montador ------------- */
const EXC = [[1450, 1380, 2460, 1560], [1160, 1340, 1500, 1500], [2380, 1380, 2920, 1520], [1760, 2060, 2420, 2340], [880, 1900, 1260, 2160], [420, 2150, 900, 2340], [3420, 1820, 4000, 2400]];
const livre = (x, y) => !EXC.some(e => x > e[0] && x < e[2] && y > e[1] && y < e[3]);
let ZC = 0;
function put(x, y, s, fn, w, h, zo) { // fn(g) desenha com base em 0,0; w/h na escala 1
  const L = h * 1.6 * s;
  add(y + (zo || 0) + (ZC += 1e-5), x - w * s - L, y - h * s - 10, x + w * s + 10, y + h * .3 * s + 14, g => { g.translate(x, y); g.scale(s, s); fn(g); });
}
function putR(x, y, s, rot, fn, rr, zo) { // centrado, com rotação
  add(y + (zo || 0) + (ZC += 1e-5), x - rr * s - 20, y - rr * s - 10, x + rr * s + 10, y + rr * s + 10, g => { g.translate(x, y); g.rotate(rot); g.scale(s, s); fn(g); });
}

/* ------------- grãos da areia e brilhos (pré-calculados) ------------- */
const GRAO = (() => {
  const R = rnd(911), cel = 256, mapa = new Map(), cores = ['rgba(90,55,25,.35)', 'rgba(255,225,170,.35)', 'rgba(60,35,15,.25)', 'rgba(240,235,220,.4)'];
  for (let i = 0; i < 52000; i++) {
    const x = R() * 4000, y = 880 + R() * 1520; if (y < shoreY(x) + 4) continue;
    const k = Math.floor(x / cel) + ',' + Math.floor(y / cel); let b = mapa.get(k); if (!b) { b = [[], [], [], []]; mapa.set(k, b); }
    const c = R() < .45 ? 0 : R() < .6 ? 1 : R() < .7 ? 2 : 3; b[c].push(x, y, .8 + R() * 2.2 * kY(y));
  }
  const traco = new Map(), tc = ['rgba(120,75,35,.16)', 'rgba(255,214,150,.14)', 'rgba(70,40,30,.14)', 'rgba(215,160,95,.18)'];
  for (let i = 0; i < 16000; i++) { const x = R() * 4000, y = 900 + R() * 1500; if (y < shoreY(x) + 8) continue; const k = Math.floor(x / cel) + ',' + Math.floor(y / cel); let b = traco.get(k); if (!b) { b = [[], [], [], []]; traco.set(k, b); }
    const kk = clamp((y - 560) / 910, .3, 2); b[R() * 4 | 0].push(x, y, (10 + R() * 26) * kk, (R() - .5) * .12, (1.5 + R() * 2.5) * kk); }
  const manchas = []; for (let i = 0; i < 90; i++) { const x = R() * 4000, y = 980 + R() * 1420, kk = clamp((y - 560) / 910, .3, 2); manchas.push([x, y, (120 + R() * 260) * kk, (30 + R() * 60) * kk, R() < .5]); }
  return { cel, mapa, cores, traco, tc, manchas };
})();
const ONDAS = (() => { // traços do mar
  const R = rnd(77), L = [];
  for (let i = 0; i < 2600; i++) {
    const x = R() * 4200 - 100, t = Math.pow(R(), 1.6), y = HZ + 4 + t * 420; if (y > shoreY(x) - 12) continue;
    const per = (y - HZ) / 380, len = 6 + per * 50 * (.5 + R()), dsol = Math.abs(x - (SOLX - (y - HZ) * .25)), sol = Math.max(0, 1 - dsol / (90 + per * 420));
    L.push([x, y, len, R() < .55 ? 0 : 1, sol, .6 + per * 2.2]);
  }
  return L;
})();

CENARIOS.cabana = {
  id: 'cabana', ordem: 2, nome: 'A Cabana da Praia', icone: '🏖️', desc: 'Fim de tarde na cabana do pescador, abarrotada de tralhas', W: 4000, H: 2400,
  corFundo: '#1c130d', vinheta: .55, par: [540, 960],
  itens: [
    { id: 'ancora', nome: 'Âncora', modo: 'icone', x: 432, y: 858, r: 34, s: .62, rot: -.25, z: 873 },
    { id: 'lampiao', nome: 'Lampião', modo: 'icone', x: 1268, y: 1178, r: 34, s: .72, rot: 0, z: 1500.5 },
    { id: 'sino', nome: 'Sino de barco', modo: 'silhueta', x: 1596, y: 720, r: 30, s: .62, rot: 0, z: 1470.6 },
    { id: 'relogio', nome: 'Relógio de bolso', modo: 'icone', x: 2632, y: 1238, r: 28, s: .55, rot: .3, z: 1500.6 },
    { id: 'luneta', nome: 'Luneta', modo: 'nome', x: 2232, y: 704, r: 40, s: .8, rot: -.12, z: 1470.8 },
    { id: 'quepe', nome: 'Quepe de capitão', modo: 'icone', x: 3560, y: 1392, r: 36, s: .7, rot: -.2, z: 1561 },
    { id: 'binoculo', nome: 'Binóculo', modo: 'silhueta', x: 3470, y: 2050, r: 40, s: .9, rot: .5, z: 2401 },
    { id: 'oculos', nome: 'Óculos de sol', modo: 'silhueta', x: 2142, y: 2168, r: 36, s: .85, rot: -.35, z: 2190 },
    { id: 'estrela', nome: 'Estrela-do-mar', modo: 'silhueta', x: 3060, y: 1004, r: 30, s: .62, rot: .5, z: 1005 },
    { id: 'buzio', nome: 'Búzio', modo: 'icone', x: 712, y: 2262, r: 36, s: .8, rot: .6, z: 2301 },
    { id: 'moeda', nome: 'Moeda de ouro', modo: 'nome', x: 1546, y: 2318, r: 24, s: .55, rot: 0, z: 2330 },
    { id: 'anzol', nome: 'Anzol', modo: 'nome', x: 1092, y: 2004, r: 26, s: .55, rot: .4, z: 2113 },
    { id: 'carretel', nome: 'Carretel de linha', modo: 'silhueta', x: 1662, y: 1522, r: 30, s: .62, rot: -.15, z: 1531 },
    { id: 'garrafa', nome: 'Garrafa com mensagem', modo: 'nome', x: 1688, y: 1046, r: 32, s: .62, rot: 0, z: 1470.7 },
    { id: 'canivete', nome: 'Canivete', modo: 'nome', x: 512, y: 1872, r: 28, s: .62, rot: -.4, z: 2001 },
    { id: 'camera', nome: 'Câmera antiga', modo: 'icone', x: 2318, y: 1606, r: 34, s: .66, rot: .12, z: 1640 },
    { id: 'cachimbo', nome: 'Cachimbo', modo: 'silhueta', x: 742, y: 1418, r: 30, s: .62, rot: .2, z: 1501 },
    { id: 'cavalo', nome: 'Cavalo-marinho', modo: 'icone', x: 2212, y: 1178, r: 32, s: .62, rot: .1, z: 1470.6 },
    { id: 'bussola', nome: 'Bússola', modo: 'nome', x: 3806, y: 1712, r: 28, s: .6, rot: 0, z: 1762 },
    { id: 'chinelo', nome: 'Chinelo', modo: 'icone', x: 3262, y: 1062, r: 34, s: .7, rot: .9, z: 1065 }
  ],
  DES: {
    ancora(g) {
      const f = '#4a3f38', l = '#8f5a34';
      trac(g, () => { g.moveTo(0, -26); g.lineTo(0, 30); }, f, 6);
      trac(g, () => { g.moveTo(-14, -18); g.lineTo(14, -18); }, f, 5);
      trac(g, () => { g.moveTo(-28, 12); g.quadraticCurveTo(-24, 34, 0, 34); g.quadraticCurveTo(24, 34, 28, 12); }, f, 6);
      poly(g, [[-28, 4], [-34, 16], [-22, 14]], f, TINTA, 1.5); poly(g, [[28, 4], [34, 16], [22, 14]], f, TINTA, 1.5);
      g.strokeStyle = TINTA; g.lineWidth = 7; g.beginPath(); g.arc(0, -33, 7, 0, TAU); g.stroke(); g.strokeStyle = f; g.lineWidth = 4; g.stroke();
      line(g, 2, -20, 2, 26, l, 1.6); line(g, 4, -18, 12, -18, l, 1.2); ell(g, -12, 30, 4, 2, 'rgba(140,70,30,.6)'); ell(g, 20, 26, 3, 2, 'rgba(140,70,30,.6)');
    },
    anzol(g) {
      trac(g, () => { g.moveTo(4, -30); g.lineTo(4, 14); g.quadraticCurveTo(4, 30, -10, 28); g.quadraticCurveTo(-22, 24, -20, 8); }, '#b9b6ad', 3.2);
      poly(g, [[-20, 6], [-24, 14], [-16, 12]], '#b9b6ad', TINTA, 1.2);
      g.strokeStyle = TINTA; g.lineWidth = 4.5; g.beginPath(); g.arc(4, -34, 5, 0, TAU); g.stroke(); g.strokeStyle = '#c9c6bd'; g.lineWidth = 2.2; g.stroke();
      line(g, 6, -26, 6, 10, 'rgba(255,255,240,.7)', 1);
      g.strokeStyle = 'rgba(230,225,200,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(4, -39); g.quadraticCurveTo(14, -44, 24, -38); g.stroke();
    },
    carretel(g) {
      ell(g, -4, 30, 26, 5, SOMB(.25));
      box(g, -26, -30, 52, 9, '#7a5634', 3); box(g, -26, 21, 52, 9, '#6a4a2c', 3);
      g.fillStyle = grad(g, -20, 0, 20, 0, [[0, '#2e4a3a'], [.6, '#4f7a5c'], [1, '#6c9677']]); g.fillRect(-20, -21, 40, 42);
      for (let i = 0; i < 11; i++) line(g, -20, -19 + i * 4, 20, -18 + i * 4, 'rgba(15,30,20,.45)', 1);
      box(g, -26, -30, 52, 3, 'rgba(255,220,160,.35)'); ell(g, 0, -26, 4, 2, '#2e2015');
      g.strokeStyle = TINTA; g.lineWidth = 1.5; g.strokeRect(-26, -30, 52, 60);
      line(g, 18, -18, 18, 18, 'rgba(255,255,230,.4)', 2);
      g.strokeStyle = '#4f7a5c'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(20, 6); g.quadraticCurveTo(34, 10, 36, 26); g.stroke();
    },
    lampiao(g) {
      trac(g, () => { g.moveTo(-14, -26); g.quadraticCurveTo(0, -48, 14, -26); }, '#3c3430', 2);
      box(g, -16, 22, 32, 14, '#7a2e22', 3); box(g, -14, 24, 28, 3, 'rgba(255,200,150,.3)');
      g.fillStyle = grad(g, -14, 0, 14, 0, [[0, 'rgba(160,120,70,.5)'], [.5, 'rgba(255,220,150,.75)'], [1, 'rgba(200,160,100,.55)']]); g.beginPath(); g.ellipse(0, 2, 13, 20, 0, 0, TAU); g.fill();
      ell(g, 0, 6, 3, 6, '#ffe7a0'); ell(g, 0, 4, 1.5, 3, '#fff8dc');
      g.strokeStyle = TINTA; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 2, 13, 20, 0, 0, TAU); g.stroke();
      for (const x of [-15, 15]) trac(g, () => { g.moveTo(x, -20); g.lineTo(x, 22); }, '#7a2e22', 2.5);
      box(g, -12, -26, 24, 8, '#6a2a1e', 3); poly(g, [[-9, -26], [0, -34], [9, -26]], '#5a241a', TINTA, 1.2);
      line(g, 7, -8, 8, 12, 'rgba(255,250,230,.8)', 1.5); box(g, 12, 26, 8, 4, '#2a2420', 1);
    },
    garrafa(g) {
      g.save(); g.rotate(-.1);
      g.fillStyle = grad(g, -11, 0, 11, 0, [[0, 'rgba(30,70,45,.95)'], [.6, 'rgba(70,125,80,.85)'], [1, 'rgba(110,160,110,.9)']]);
      g.beginPath(); g.moveTo(-11, 34); g.lineTo(-11, -2); g.quadraticCurveTo(-11, -12, -4.5, -16); g.lineTo(-4.5, -30); g.lineTo(4.5, -30); g.lineTo(4.5, -16); g.quadraticCurveTo(11, -12, 11, -2); g.lineTo(11, 34); g.closePath(); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 1.6; g.stroke();
      box(g, -7, -4, 13, 32, '#e7d8b0', 3); line(g, -5, 2, 4, 2, 'rgba(90,60,30,.6)', 1); line(g, -5, 8, 3, 8, 'rgba(90,60,30,.6)', 1); line(g, -5, 14, 4, 14, 'rgba(90,60,30,.6)', 1); box(g, -7.5, 10, 14, 3.5, '#a83a2a');
      box(g, -5, -38, 10, 10, '#a07848', 2); line(g, 7, -8, 7, 28, 'rgba(255,255,230,.6)', 2); g.restore();
    },
    estrela(g) {
      g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 12 : 36; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath();
      g.fillStyle = grad(g, -30, -30, 30, 30, [[0, '#9a4a2a'], [.6, '#d9763e'], [1, '#f0a060']]); g.fill(); g.strokeStyle = '#4a1e10'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; for (let k = 1; k < 5; k++) ell(g, Math.cos(a) * k * 7, Math.sin(a) * k * 7, 2, 2, 'rgba(255,215,160,.7)'); }
      ell(g, 0, 0, 4, 4, '#b85a30');
    },
    chinelo(g) {
      g.fillStyle = '#2a4a5a'; g.beginPath(); g.ellipse(0, -12, 15, 22, 0, 0, TAU); g.ellipse(0, 18, 13, 19, 0, 0, TAU); g.fill();
      g.fillStyle = '#e8dcc2'; g.beginPath(); g.ellipse(0, -12, 12, 19, 0, 0, TAU); g.ellipse(0, 18, 10.5, 16, 0, 0, TAU); g.fill();
      g.fillStyle = grad(g, -12, 0, 12, 0, [[0, 'rgba(60,40,20,.25)'], [1, 'rgba(255,240,200,0)']]); g.fillRect(-15, -34, 30, 70);
      trac(g, () => { g.moveTo(-12, 6); g.quadraticCurveTo(-6, -18, 0, -24); g.quadraticCurveTo(6, -18, 12, 6); }, '#2f6a8a', 4);
      ell(g, 0, -24, 3, 3, '#1f4a62');
    },
    oculos(g) {
      for (const sx of [-1, 1]) { g.fillStyle = grad(g, sx * 17 - 12, -10, sx * 17 + 12, 10, [[0, '#2a1a10'], [.5, '#6b4a2a'], [1, '#e8b060']]); g.beginPath(); g.ellipse(sx * 17, 2, 14, 11, sx * .1, 0, TAU); g.fill(); g.strokeStyle = '#1a0f08'; g.lineWidth = 4; g.stroke(); ell(g, sx * 17 + 5, -3, 4, 2, 'rgba(255,240,200,.6)', -.5); }
      trac(g, () => { g.moveTo(-5, -2); g.quadraticCurveTo(0, -7, 5, -2); }, '#3a2212', 2.5);
      trac(g, () => { g.moveTo(-31, -2); g.lineTo(-40, -6); }, '#3a2212', 2.5); trac(g, () => { g.moveTo(31, -2); g.lineTo(40, -6); }, '#3a2212', 2.5);
    },
    camera(g) {
      box(g, -34, -20, 68, 40, '#1d1a18', 5); box(g, -34, -20, 68, 9, '#8a857a', 3);
      for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) ell(g, -30 + i * 5.4, -6 + j * 6, 1, 1, 'rgba(90,80,70,.5)');
      box(g, -28, -26, 14, 7, '#5a554c', 2); box(g, 14, -26, 10, 7, '#5a554c', 2);
      g.fillStyle = grad(g, -14, -14, 14, 14, [[0, '#d8d2c4'], [1, '#5a564e']]); g.beginPath(); g.arc(2, 4, 15, 0, TAU); g.fill();
      ell(g, 2, 4, 10, 10, '#121214'); ell(g, 2, 4, 6, 6, '#3a4a5a'); ell(g, 5, 1, 2.5, 2, 'rgba(255,255,255,.7)');
      box(g, -26, -16, 10, 5, '#d8d4ca', 1); box(g, 18, -16, 9, 5, '#d8d4ca', 1);
      g.strokeStyle = TINTA; g.lineWidth = 1.6; g.strokeRect(-34, -20, 68, 40);
      line(g, 34, -18, 34, 18, LUZ(.5), 1.5);
    },
    bussola(g) {
      g.fillStyle = grad(g, -24, -24, 24, 24, [[0, '#5e4020'], [.5, '#b8873a'], [1, '#f0c870']]); g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fill();
      g.strokeStyle = TINTA; g.lineWidth = 1.6; g.stroke(); ell(g, 0, -27, 5, 4, '#a07432');
      ell(g, 0, 0, 18, 18, '#ece2c8'); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r0 = i % 4 ? 15 : 12; line(g, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * 17, Math.sin(a) * 17, '#4a3a28', i % 4 ? .8 : 1.6); }
      poly(g, [[0, -15], [3, 0], [-3, 0]], '#b02a1e'); poly(g, [[0, 15], [3, 0], [-3, 0]], '#3a3a40'); ell(g, 0, 0, 2, 2, '#c9a050');
      g.font = 'bold 6px Georgia,serif'; g.textAlign = 'center'; g.fillStyle = '#4a2a18'; g.fillText('N', 0, -7.5);
      ell(g, -7, -8, 6, 3, 'rgba(255,255,255,.35)', -.6);
    },
    cachimbo(g) {
      trac(g, () => { g.moveTo(-36, -8); g.quadraticCurveTo(-10, -2, 4, 8); }, '#2a1a12', 5);
      g.fillStyle = grad(g, 0, -18, 26, 22, [[0, '#4a2a16'], [.6, '#8a5530'], [1, '#c88a50']]); g.beginPath(); g.moveTo(2, -16); g.lineTo(26, -16); g.quadraticCurveTo(28, 18, 14, 20); g.quadraticCurveTo(0, 20, 2, -16); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 1.6; g.stroke();
      ell(g, 14, -16, 12, 3.5, '#1a100a'); ell(g, 14, -15, 9, 2, '#5a2a10'); line(g, 22, -10, 22, 12, 'rgba(255,220,170,.55)', 2);
      ell(g, -36, -8, 2.5, 2.5, '#111');
    },
    quepe(g) {
      ell(g, -4, 22, 30, 5, SOMB(.25));
      g.fillStyle = '#16171c'; g.beginPath(); g.moveTo(-26, 8); g.quadraticCurveTo(0, 30, 30, 10); g.quadraticCurveTo(4, 16, -26, 8); g.fill();
      g.fillStyle = grad(g, -28, 0, 28, 0, [[0, '#1c1e26'], [1, '#3a3c48']]); g.fillRect(-24, -4, 48, 14);
      g.fillStyle = grad(g, -32, -24, 32, -2, [[0, '#a9a49a'], [.6, '#efe9dc'], [1, '#fff8e8']]); g.beginPath(); g.ellipse(0, -10, 32, 13, 0, 0, TAU); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 1.5; g.stroke();
      line(g, -22, 6, 22, 6, '#c9a050', 2.5);
      ell(g, 0, 2, 6, 5, '#c9a050'); line(g, 0, -2, 0, 6, '#6a4a1a', 1.2); line(g, -3, 4, 3, 4, '#6a4a1a', 1);
      ell(g, 14, -14, 9, 3, 'rgba(255,255,255,.5)');
    },
    binoculo(g) {
      for (const sx of [-1, 1]) { const x = sx * 13; g.fillStyle = grad(g, x - 10, 0, x + 10, 0, [[0, '#101012'], [.7, '#3a3a40'], [1, '#6a6a70']]); g.beginPath(); g.roundRect(x - 10, -20, 20, 42, 5); g.fill();
        box(g, x - 11.5, 12, 23, 14, '#26221e', 4); ell(g, x, 26, 11, 4, '#1a2630'); ell(g, x + 3, 25, 3, 1.4, 'rgba(200,230,255,.6)'); box(g, x - 7, -30, 14, 12, '#2a2a2e', 3); box(g, x - 10, -4, 20, 4, '#8a7a5a'); }
      box(g, -5, -14, 10, 18, '#2a2a2e', 2); ell(g, 0, -16, 4, 4, '#8a7a5a');
      line(g, 21, -18, 21, 20, 'rgba(255,220,170,.5)', 1.5);
    },
    moeda(g) {
      g.fillStyle = grad(g, -16, -16, 16, 16, [[0, '#6a4a10'], [.45, '#d4a030'], [.75, '#ffe08a'], [1, '#b07a1a']]); g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill();
      g.strokeStyle = '#4a3008'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = 'rgba(90,60,10,.6)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 13.5, 0, TAU); g.stroke();
      trac(g, () => { g.moveTo(0, -8); g.lineTo(0, 8); g.moveTo(-6, -2); g.lineTo(6, -2); }, '#f0c860', 2, '#7a5410');
      for (let a = 0; a < TAU; a += .4) ell(g, Math.cos(a) * 15.5, Math.sin(a) * 15.5, .7, .7, '#7a5410');
      ell(g, -6, -8, 5, 2.5, 'rgba(255,250,220,.65)', -.7);
    },
    relogio(g) {
      g.strokeStyle = '#8a6a2a'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 9; i++) { g.moveTo(-6 - i * 3, -32 + i * 1.5); g.arc(-6 - i * 3, -32 + i * 1.5, 1.6, 0, TAU); } g.stroke();
      ell(g, 0, -27, 5, 4, '#b88a3a'); ell(g, 0, -27, 2.5, 2, '#5a4010');
      g.fillStyle = grad(g, -22, -22, 22, 22, [[0, '#6a4a18'], [.5, '#c99a42'], [1, '#ffe08a']]); g.beginPath(); g.arc(0, 0, 23, 0, TAU); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 1.5; g.stroke();
      ell(g, 0, 0, 18, 18, '#f2ead4'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(g, Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(a) * 16.5, Math.sin(a) * 16.5, '#3a2a1a', i % 3 ? .9 : 1.8); }
      line(g, 0, 0, 0, -11, '#1a120c', 1.8); line(g, 0, 0, 8, 3, '#1a120c', 1.5); ell(g, 0, 0, 1.6, 1.6, '#1a120c'); ell(g, -7, -8, 6, 3, 'rgba(255,255,255,.4)', -.6);
    },
    canivete(g) {
      g.save(); g.rotate(-.3);
      g.fillStyle = grad(g, 0, -8, 0, 8, [[0, '#d8d6d0'], [.5, '#9a9890'], [1, '#5a5852']]); g.beginPath(); g.moveTo(4, -4); g.lineTo(38, -6); g.quadraticCurveTo(42, -2, 36, 2); g.lineTo(4, 4); g.closePath(); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 1.2; g.stroke();
      line(g, 8, -2, 34, -3, 'rgba(255,255,255,.7)', 1);
      g.fillStyle = grad(g, 0, -9, 0, 9, [[0, '#9a6a3a'], [.5, '#6a4224'], [1, '#3a2414']]); g.beginPath(); g.roundRect(-36, -8, 42, 16, 7); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 1.5; g.stroke();
      for (let i = 0; i < 3; i++) line(g, -30 + i * 9, -5, -26 + i * 9, 5, 'rgba(30,15,5,.4)', 1);
      box(g, 0, -8, 6, 16, '#a8a69e', 2); ell(g, -30, 0, 2, 2, '#c9c6bc'); ell(g, 3, 0, 1.8, 1.8, '#4a4842'); g.restore();
    },
    sino(g) {
      trac(g, () => { g.moveTo(-14, -34); g.lineTo(14, -34); }, '#3a2c20', 4); ell(g, 0, -30, 5, 5, '#6a5020');
      g.fillStyle = grad(g, -22, 0, 22, 0, [[0, '#5a3e14'], [.45, '#b8862e'], [.75, '#f2cc6e'], [1, '#9a6a1e']]);
      g.beginPath(); g.moveTo(-10, -26); g.quadraticCurveTo(-14, -6, -22, 18); g.lineTo(22, 18); g.quadraticCurveTo(14, -6, 10, -26); g.quadraticCurveTo(0, -30, -10, -26); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 1.6; g.stroke();
      ell(g, 0, 18, 22, 5, '#6a4a14'); ell(g, 0, 18, 18, 3.5, '#2a1c0a'); line(g, -16, 8, 16, 8, 'rgba(70,45,10,.6)', 1.5);
      ell(g, 0, 25, 4, 4, '#3a2a10'); line(g, 0, 18, 0, 22, '#3a2a10', 2); line(g, 9, -18, 13, 12, 'rgba(255,245,200,.6)', 2);
      trac(g, () => { g.moveTo(3, 26); g.quadraticCurveTo(10, 34, 4, 40); }, '#d6c7a0', 1.6);
    },
    cavalo(g) {
      g.fillStyle = grad(g, -14, -30, 14, 30, [[0, '#8a5a20'], [.6, '#d09a48'], [1, '#e8c070']]);
      g.beginPath(); g.moveTo(-4, -30); g.quadraticCurveTo(10, -34, 12, -24); g.lineTo(24, -22); g.lineTo(23, -17); g.lineTo(12, -16); g.quadraticCurveTo(16, -4, 10, 6); g.quadraticCurveTo(4, 14, 8, 22); g.quadraticCurveTo(10, 34, 0, 34); g.quadraticCurveTo(-8, 32, -4, 26); g.quadraticCurveTo(0, 28, 2, 24); g.quadraticCurveTo(-6, 16, -8, 4); g.quadraticCurveTo(-10, -12, -4, -20); g.quadraticCurveTo(-8, -26, -4, -30); g.fill();
      g.strokeStyle = '#4a2a0e'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke();
      for (let i = 0; i < 9; i++) line(g, -7 + i * .6, -14 + i * 4.4, 8 - Math.abs(i - 4) * .5, -14 + i * 4.4, 'rgba(90,50,15,.5)', 1);
      for (let i = 0; i < 5; i++) poly(g, [[-6 - (i % 2) * 2, -20 + i * 6], [-12, -18 + i * 6], [-7, -15 + i * 6]], '#a86e2a');
      ell(g, 6, -24, 2, 2, '#1a0e06'); ell(g, 6.5, -24.5, .7, .7, '#fff');
    },
    buzio(g) {
      g.fillStyle = grad(g, -30, -20, 30, 20, [[0, '#8a6a4a'], [.5, '#e0c8a0'], [1, '#f6e6c8']]);
      g.beginPath(); g.moveTo(-34, 6); g.quadraticCurveTo(-30, -16, -6, -22); g.lineTo(4, -30); g.lineTo(10, -22); g.lineTo(20, -24); g.lineTo(22, -14); g.quadraticCurveTo(36, -4, 30, 8); g.quadraticCurveTo(10, 22, -34, 6); g.fill(); g.strokeStyle = '#4a3020'; g.lineWidth = 1.6; g.stroke();
      g.fillStyle = grad(g, 0, 0, 20, 16, [[0, '#e8907a'], [1, '#f8c8a8']]); g.beginPath(); g.moveTo(-14, 6); g.quadraticCurveTo(6, -6, 26, 4); g.quadraticCurveTo(10, 16, -14, 6); g.fill();
      for (let i = 0; i < 4; i++) { g.strokeStyle = 'rgba(80,50,30,.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(-2 + i * 7, -10, 7 - i, Math.PI, TAU); g.stroke(); }
      for (const [x, y] of [[-10, -18], [2, -24], [12, -20], [-22, -10]]) poly(g, [[x - 3, y + 3], [x, y - 4], [x + 3, y + 3]], '#c8aa80', '#4a3020', 1);
      ell(g, 16, -8, 6, 2.5, 'rgba(255,250,235,.6)', -.3);
    },
    luneta(g) {
      g.save(); g.rotate(-.25);
      const seg = [[-40, -14, 7, '#7a5a2a'], [-14, 8, 6, '#b8873a'], [8, 26, 5, '#c99a48'], [26, 40, 4, '#a07432']];
      for (const [a, b, r, c] of seg) { g.fillStyle = grad(g, 0, -r, 0, r, [[0, '#ffe8a8'], [.35, c], [1, '#3a2408']]); g.fillRect(a, -r, b - a, r * 2); g.strokeStyle = TINTA; g.lineWidth = 1.2; g.strokeRect(a, -r, b - a, r * 2); box(g, b - 3, -r - 1, 3, r * 2 + 2, '#6a4a18'); }
      ell(g, -40, 0, 3, 7, '#1a2a38'); box(g, -30, -7.5, 12, 15, '#3a2418', 2); g.restore();
    }
  },
  fundo(g, x0, y0, x1, y1) {
    // céu
    if (y0 < HZ + 4) {
      g.fillStyle = grad(g, 0, 0, 0, HZ, [[0, '#2b2a3c'], [.3, '#4f3c4c'], [.62, '#9a5a4a'], [.85, '#d88a4e'], [1, '#f3b866']]); g.fillRect(x0, y0, x1 - x0, Math.min(y1, HZ + 4) - y0);
      g.fillStyle = grad(g, 0, 0, 4000, 0, [[0, 'rgba(30,25,45,.35)'], [.55, 'rgba(0,0,0,0)'], [1, 'rgba(255,170,80,.2)']]); g.fillRect(x0, y0, x1 - x0, Math.min(y1, HZ + 4) - y0);
      luz(g, SOLX, SOLY, 1500, 'rgba(255,170,90,', .45); luz(g, SOLX, SOLY, 520, 'rgba(255,215,140,', .55); luz(g, SOLX, SOLY, 160, 'rgba(255,240,200,', .8);
    }
    // mar
    if (y1 > HZ && y0 < 1000) {
      const ya = Math.max(y0, HZ), yb = Math.min(y1, 1000);
      g.fillStyle = grad(g, 0, HZ, 0, 980, [[0, '#a07662'], [.06, '#6e5a5e'], [.35, '#3e4a54'], [1, '#2c3c42']]); g.fillRect(x0, ya, x1 - x0, yb - ya);
      g.fillStyle = grad(g, 0, 0, 4000, 0, [[0, 'rgba(20,20,40,.25)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(255,170,80,.22)']]); g.fillRect(x0, ya, x1 - x0, yb - ya);
      g.save(); g.beginPath(); g.rect(x0, ya, x1 - x0, yb - ya); g.clip();
      g.fillStyle = grad(g, SOLX - 600, 0, SOLX + 200, 0, [[0, 'rgba(255,190,100,0)'], [.6, 'rgba(255,200,110,.28)'], [1, 'rgba(255,210,130,.35)']]); g.beginPath(); g.moveTo(SOLX - 40, HZ); g.lineTo(SOLX + 40, HZ); g.lineTo(SOLX + 300, 1000); g.lineTo(SOLX - 700, 1000); g.fill();
      g.restore();
      for (const o of ONDAS) { if (o[0] + o[2] < x0 || o[0] - o[2] > x1 || o[1] < y0 - 4 || o[1] > y1 + 4) continue;
        const c = o[4] > .05 ? `rgba(255,${200 + o[4] * 40 | 0},${120 + o[4] * 80 | 0},${.25 + o[4] * .65})` : o[3] ? 'rgba(170,130,120,.35)' : 'rgba(20,30,38,.45)';
        g.strokeStyle = c; g.lineWidth = o[5] * (o[4] > .05 ? 1.2 : 1); g.beginPath(); g.moveTo(o[0] - o[2] / 2, o[1]); g.quadraticCurveTo(o[0], o[1] - o[5] * .8, o[0] + o[2] / 2, o[1]); g.stroke(); }
    }
    // areia
    if (y1 > 860) {
      g.save(); g.beginPath(); g.moveTo(x0 - 5, y1 + 5); for (let x = x0 - 20; x <= x1 + 20; x += 16) g.lineTo(x, shoreY(x)); g.lineTo(x1 + 5, y1 + 5); g.closePath(); g.clip();
      g.fillStyle = grad(g, 0, 880, 0, 2400, [[0, '#7e6248'], [.04, '#b48a5a'], [.25, '#c99a5e'], [.6, '#b6844c'], [1, '#7a5230']]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = grad(g, 0, 0, 4000, 0, [[0, 'rgba(40,20,30,.22)'], [.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,180,90,.18)']]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
      // areia molhada (faixa brilhante junto da água)
      g.beginPath(); for (let x = x0 - 20; x <= x1 + 20; x += 16) g.lineTo(x, shoreY(x) + 2); for (let x = x1 + 20; x >= x0 - 20; x -= 16) g.lineTo(x, shoreY(x) + 46 + 14 * Math.sin(x / 130)); g.closePath();
      g.fillStyle = grad(g, 0, 900, 0, 990, [[0, 'rgba(90,75,70,.75)'], [1, 'rgba(120,90,60,0)']]); g.fill();
      g.fillStyle = grad(g, SOLX - 1400, 0, SOLX, 0, [[0, 'rgba(255,200,120,0)'], [1, 'rgba(255,210,140,.3)']]); g.fill();
      for (const m of GRAO.manchas) { if (m[0] + m[2] < x0 || m[0] - m[2] > x1 || m[1] + m[3] < y0 || m[1] - m[3] > y1) continue; g.save(); g.translate(m[0], m[1]); g.scale(1, m[3] / m[2]); const q = g.createRadialGradient(0, 0, 0, 0, 0, m[2]); q.addColorStop(0, m[4] ? 'rgba(255,205,135,.16)' : 'rgba(80,40,25,.14)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-m[2], -m[2], m[2] * 2, m[2] * 2); g.restore(); }
      { const c = GRAO.cel; g.lineCap = 'round'; for (let cx = Math.floor(x0 / c); cx <= Math.floor(x1 / c); cx++) for (let cy = Math.floor(y0 / c); cy <= Math.floor(y1 / c); cy++) { const b = GRAO.traco.get(cx + ',' + cy); if (!b) continue;
        for (let k = 0; k < 4; k++) { g.strokeStyle = GRAO.tc[k]; const a = b[k]; g.beginPath(); for (let i = 0; i < a.length; i += 5) { g.lineWidth = a[i + 4]; g.moveTo(a[i] - a[i + 2] / 2, a[i + 1]); g.quadraticCurveTo(a[i], a[i + 1] + a[i + 3] * a[i + 2] - a[i + 4] * .6, a[i] + a[i + 2] / 2, a[i + 1] + a[i + 3] * a[i + 2]); } g.stroke(); } } }
      const c = GRAO.cel; for (let cx = Math.floor(x0 / c); cx <= Math.floor(x1 / c); cx++) for (let cy = Math.floor(y0 / c); cy <= Math.floor(y1 / c); cy++) { const b = GRAO.mapa.get(cx + ',' + cy); if (!b) continue;
        for (let k = 0; k < 4; k++) { g.fillStyle = GRAO.cores[k]; const a = b[k]; for (let i = 0; i < a.length; i += 3) g.fillRect(a[i], a[i + 1], a[i + 2], a[i + 2] * .7); } }
      g.restore();
    }
  },
  montar() {
    const t0 = performance.now(); ZC = 0; const R = rnd(2024), RS0 = rnd(4242);
    /* ===== CÉU ===== */
    const nuvem = (cx, cy, w, h, seed, a) => add(1 + cy * .01, cx - w, cy - h * 1.6, cx + w, cy + h, g => {
      const r = rnd(seed); const gr = grad(g, 0, cy - h * 1.2, 0, cy + h * .6, [[0, `rgba(70,56,78,${a})`], [.55, `rgba(150,90,95,${a})`], [1, `rgba(255,${180 + (cx / 40 | 0)},${110},${a})`]]);
      g.fillStyle = gr; for (let i = 0; i < 14; i++) { const ex = cx + (r() - .5) * w * 1.5, ey = cy - r() * h * .8, rx = w * (.18 + r() * .25), ry = h * (.3 + r() * .35); g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, TAU); g.fill(); }
      g.strokeStyle = `rgba(255,210,140,${a * .7})`; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const ex = cx + (r() - .5) * w * 1.2; g.beginPath(); g.moveTo(ex - w * .2, cy + h * .25); g.quadraticCurveTo(ex, cy + h * .4, ex + w * .25, cy + h * .22); g.stroke(); }
    });
    for (let i = 0; i < 26; i++) { const cx = R() * 4200 - 100, cy = 80 + Math.pow(R(), .8) * 400, w = 160 + R() * 420 * (1 - cy / 700), h = 28 + R() * 50 * (1 - cy / 800); nuvem(cx, cy, w, h, 100 + i, .55 + R() * .35); }
    for (let i = 0; i < 18; i++) { const cx = R() * 4000, cy = 420 + R() * 120, w = 200 + R() * 500; add(2, cx - w, cy - 10, cx + w, cy + 10, g => { g.fillStyle = grad(g, cx - w, 0, cx + w, 0, [[0, 'rgba(255,190,120,0)'], [.5, `rgba(255,${190 + (cx / 60 | 0)},130,.4)`], [1, 'rgba(255,190,120,0)']]); g.beginPath(); g.ellipse(cx, cy, w, 3 + (cy - 400) * .04, 0, 0, TAU); g.fill(); }); }
    add(3, SOLX - 80, SOLY - 80, SOLX + 80, HZ, g => { g.save(); g.beginPath(); g.rect(SOLX - 80, 0, 160, HZ); g.clip(); ell(g, SOLX, SOLY + 20, 62, 62, '#ffe7a8'); ell(g, SOLX, SOLY + 20, 56, 56, '#fff3d0'); for (let i = 0; i < 4; i++) box(g, SOLX - 70, SOLY + 30 + i * 8, 140, 2, 'rgba(230,130,80,.35)'); g.restore(); });
    for (let i = 0; i < 16; i++) { const x = 300 + R() * 3300, y = 120 + R() * 360, s = .5 + R() * .9 * (1 - y / 700), a = R() * 5; add(4, x - 20, y - 15, x + 20, y + 5, g => { g.translate(x, y); gaivotaVoo(g, s, a); }); }
    // promontório com farol à esquerda
    add(5, 0, 440, 760, HZ + 6, g => {
      g.fillStyle = grad(g, 0, 470, 0, HZ, [[0, '#4a3848'], [1, '#5e4650']]); g.beginPath(); g.moveTo(0, HZ + 4); g.lineTo(0, 482); g.quadraticCurveTo(120, 470, 230, 488); g.quadraticCurveTo(320, 480, 410, 500); g.quadraticCurveTo(560, 520, 760, HZ + 4); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,170,110,.12)'; g.fillRect(0, 520, 760, 44);
      box(g, 236, 430, 14, 58, '#d8c8b8'); box(g, 236, 446, 14, 7, '#8a3a34'); box(g, 236, 466, 14, 7, '#8a3a34'); box(g, 233, 424, 20, 8, '#3a2c30'); ell(g, 243, 426, 6, 4, '#ffe0a0'); luz(g, 243, 426, 40, 'rgba(255,220,150,', .5);
      box(g, 180, 478, 26, 12, '#3e2e38'); box(g, 300, 484, 18, 10, '#3e2e38');
    });
    for (const [x, s] of [[2480, .9], [3020, .6], [1320, .5]]) add(6, x - 30, HZ - 40, x + 30, HZ + 4, g => { g.translate(x, HZ + 1); g.scale(s, s); poly(g, [[-22, 0], [22, 0], [16, 7], [-16, 7]], '#2e2630'); poly(g, [[0, -2], [0, -46], [18, -4]], 'rgba(230,200,170,.7)'); poly(g, [[-2, -4], [-2, -40], [-16, -4]], 'rgba(200,170,150,.55)'); line(g, 0, 0, 0, -48, '#2a2228', 1.5); });
    /* ===== MAR: espuma da arrebentação ===== */
    for (let x = -40; x < 4040; x += 70) { const xx = x, sy = shoreY(x); add(sy - 40, xx - 50, sy - 70, xx + 90, sy + 8, g => {
      const r = rnd(xx | 0); g.strokeStyle = 'rgba(245,225,195,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(xx - 40, shoreY(xx - 40) - 6); for (let t = -30; t <= 80; t += 10) g.lineTo(xx + t, shoreY(xx + t) - 6 + Math.sin(t * .2 + r() * 2) * 2.2); g.stroke();
      g.strokeStyle = 'rgba(255,240,215,.35)'; g.lineWidth = 6; g.beginPath(); for (let t = -30; t <= 80; t += 12) g.lineTo(xx + t, shoreY(xx + t) - 28 - r() * 6); g.stroke();
      g.strokeStyle = 'rgba(255,230,200,.5)'; g.lineWidth = 1.5; g.beginPath(); for (let t = -30; t <= 80; t += 10) g.lineTo(xx + t, shoreY(xx + t) - 52 - Math.sin(t * .1) * 4); g.stroke();
      for (let i = 0; i < 6; i++) ell(g, xx + r() * 80 - 30, shoreY(xx) - 10 - r() * 20, 3 + r() * 4, 1, 'rgba(255,245,225,.5)');
    }); }

    /* ===== PÍER (vai do mar à areia, à esquerda) ===== */
    const PB = t => [lerp(-60, 1300, t), lerp(756, 990, t)], PL = t => lerp(34, 70, t), PF = t => lerp(8, 16, t);
    const NP = 96;
    for (let i = 0; i < NP; i++) { const t0p = i / NP, t1p = (i + .82) / NP, a = PB(t0p), b = PB(t1p), la = PL(t0p), lb = PL(t1p), sd = 500 + i, tone = R();
      add(a[1] - 2, a[0] - 4, a[1] - 4, b[0] + 4, b[1] + lb + PF(t1p) + 4, g => {
        const cor = [30, 10 + tone * 6, 40 + tone * 14];
        poly(g, [[a[0], a[1]], [b[0], b[1]], [b[0], b[1] + lb], [a[0], a[1] + la]], C(cor, 0));
        poly(g, [[a[0], a[1] + la], [b[0], b[1] + lb], [b[0], b[1] + lb + PF(t1p)], [a[0], a[1] + la + PF(t0p)]], C(cor, -16));
        g.strokeStyle = 'rgba(30,18,10,.3)'; g.lineWidth = .7; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(lerp(a[0], b[0], k / 4), a[1] + 2); g.lineTo(lerp(a[0], b[0], k / 4) + 1, a[1] + la - 2); g.stroke(); }
        line(g, b[0], b[1], b[0], b[1] + lb, LUZ(.35), 1.2); line(g, a[0], a[1], a[0], a[1] + la, 'rgba(20,10,5,.6)', 1.6);
        prego(g, lerp(a[0], b[0], .5), a[1] + la * .2); prego(g, lerp(a[0], b[0], .5), a[1] + la * .8);
        if (tone > .85) poly(g, [[a[0] + 2, a[1] + la * .3], [b[0], b[1] + la * .4], [b[0], b[1] + la * .6]], 'rgba(20,12,6,.35)');
      }); }
    // estacas
    for (let i = 0; i <= 14; i++) { const t = i / 14, a = PB(t), la = PL(t), f = PF(t), len = lerp(70, 150, t), w = lerp(9, 18, t);
      const yb = a[1] + la + f, molh = a[0] < 980; const xb = a[0] - w * .6;
      add(a[1] - 3, xb - w, a[1], xb + w + 2, a[1] + len + 30, g => {
        poly(g, [[xb - w * .4, a[1] + 4], [xb + w * .4, a[1] + 4], [xb + w * .45, a[1] + la * .6], [xb - w * .45, a[1] + la * .6]], '#2a2018');
      });
      add(a[1] + la + .5, xb - w - len * 1.5, yb - 6, xb + w + 2, yb + len + 30, g => {
        g.fillStyle = grad(g, xb - w / 2, 0, xb + w / 2, 0, [[0, '#2e241c'], [.65, '#5e4e3e'], [1, '#8a7660']]); g.fillRect(xb - w / 2, yb - 4, w, len);
        veios(g, xb - w / 2, yb, w, len, 900 + i, true, .3);
        if (molh) { box(g, xb - w / 2, yb + len * .55, w, len * .45, 'rgba(40,60,50,.5)'); for (let k = 0; k < 5; k++) ell(g, xb + (k % 2 ? 2 : -2), yb + len * (.6 + k * .07), w * .35, 2, 'rgba(210,200,170,.4)');
          g.strokeStyle = 'rgba(255,225,190,.55)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(xb, yb + len, w * 1.1, 3, 0, 0, TAU); g.stroke(); for (let k = 0; k < 3; k++) line(g, xb - w * .4, yb + len + 5 + k * 5, xb + w * .4, yb + len + 5 + k * 5, 'rgba(60,50,40,.4)', 1.5); }
        else { g.fillStyle = grad(g, xb, yb + len, xb - len * 1.4, yb + len + 10, [[0, SOMB(.4)], [1, SOMB(0)]]); g.beginPath(); g.moveTo(xb + w / 2, yb + len); g.lineTo(xb - len * 1.4, yb + len + 12); g.lineTo(xb - len * 1.4, yb + len + 4); g.lineTo(xb - w / 2, yb + len - 3); g.fill(); }
        line(g, xb + w / 2 - 1, yb, xb + w / 2 - 1, yb + len, LUZ(.35), 1.2);
        line(g, xb - w / 2, yb + 12, xb + w / 2, yb + 22, '#3a2e22', 3);
      });
      // cordame entre estacas (corrimão)
      if (i < 14 && i % 1 === 0) { const b = PB((i + 1) / 14), lb = PL((i + 1) / 14), ph = lerp(36, 66, t), ph2 = lerp(36, 66, (i + 1) / 14);
        add(a[1] + la + 1, a[0] - 10, a[1] + la - ph - 8, b[0] + 10, b[1] + lb + 10, g => {
          g.fillStyle = grad(g, a[0] - w / 2, 0, a[0] + w / 2, 0, [[0, '#3a2e24'], [1, '#8a7660']]); g.fillRect(a[0] - w * .35, a[1] + la - ph, w * .7, ph + f);
          g.strokeStyle = '#8a7a5c'; g.lineWidth = lerp(1.5, 3, t); g.beginPath(); g.moveTo(a[0], a[1] + la - ph + 4); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + la - ph + b[1] + lb - ph2) / 2 + 14, b[0], b[1] + lb - ph2 + 4); g.stroke();
          g.strokeStyle = LUZ(.3); g.lineWidth = 1; g.stroke();
        }); }
    }
    // coisas no píer
    const noPier = (t, d) => { const a = PB(t); return [a[0], a[1] + PL(t) * d]; };
    { let p = noPier(.12, .5); put(p[0], p[1], .55, g => caixote(g, 60, 44, [30, 14, 40], 31, 'PEIXE'), 50, 60); }
    { let p = noPier(.2, .7); put(p[0], p[1], .6, g => armadilha(g, 70, 46, 1), 50, 60); }
    { let p = noPier(.27, .45); put(p[0], p[1], .55, g => barril(g, 18, 46, [25, 30, 32], 2), 30, 60); }
    { let p = noPier(.33, .6); putR(p[0], p[1] - 4, .6, 0, g => corda(g, 22, [38, 30, 60]), 40); }
    { let p = noPier(.36, .5); put(p[0] + 22, p[1], .58, g => gaivota(g, 1, false), 30, 40); }
    { let p = noPier(.47, .6); put(p[0], p[1], .66, g => caixote(g, 50, 36, [28, 20, 34], 33), 40, 50); }
    { let p = noPier(.5, .4); put(p[0] + 16, p[1] - 4, .62, g => balde(g, 12, [12, 40, 40], 3), 20, 30); }
    { let p = noPier(.58, .55); put(p[0], p[1], .7, g => armadilha(g, 64, 40, 2), 50, 60); }
    { let p = noPier(.62, .6); put(p[0] + 30, p[1] + 2, .7, g => gaivota(g, 1, true, 1), 30, 40); }
    { let p = noPier(.7, .5); put(p[0], p[1], .74, g => { line(g, 0, 0, 0, -150, '#3e3226', 5); line(g, 1.5, 0, 1.5, -150, LUZ(.35), 1.5); line(g, 0, -150, 26, -150, '#3e3226', 4); line(g, 22, -150, 22, -138, '#3e3226', 2); box(g, 14, -138, 16, 22, '#5a4a30', 3); ell(g, 22, -126, 5, 7, 'rgba(255,220,150,.45)'); }, 40, 160); }
    { let p = noPier(.78, .6); put(p[0], p[1], .74, g => caixote(g, 56, 40, [32, 12, 46], 34, 'SAL'), 50, 60); put(p[0] + 18, p[1] - 26, .74, g => caixote(g, 40, 28, [26, 16, 38], 35), 40, 50, 1); }
    { let p = noPier(.86, .55); put(p[0], p[1], .8, g => barril(g, 18, 44, [24, 26, 30], 3), 30, 60); putR(p[0] + 34, p[1] - 6, .7, 0, g => corda(g, 20, [40, 26, 55]), 40); }
    { let p = noPier(.06, .6); put(p[0], p[1], .5, g => { line(g, -4, 0, -8, -190, '#4a3a2a', 3); g.strokeStyle = 'rgba(230,220,200,.4)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-8, -190); g.quadraticCurveTo(-80, -100, -110, 60); g.stroke(); }, 120, 200); }
    // barco a remo amarrado ao píer
    const barco = (bx, by, s, flip, cor, cor2, seed, num) => {
      add(by + (ZC += 1e-5), bx - 260 * s, by - 90 * s, bx + 260 * s, by + 40 * s, g => {
        g.translate(bx, by); g.scale(flip ? -s : s, s);
        ell(g, -30, 18, 250, 22, SOMB(.38));
        g.fillStyle = grad(g, 0, -70, 0, 20, [[0, C(cor, 8)], [.6, C(cor, 0)], [1, C(cor, -16)]]);
        g.beginPath(); g.moveTo(-220, -60); g.quadraticCurveTo(-60, -40, 210, -78); g.quadraticCurveTo(200, -10, 140, 10); g.quadraticCurveTo(-20, 22, -180, 4); g.quadraticCurveTo(-215, -20, -220, -60); g.fill();
        g.save(); g.clip(); g.fillStyle = C(cor2, 0); g.beginPath(); g.moveTo(-230, -62); g.quadraticCurveTo(-60, -42, 220, -80); g.lineTo(220, -64); g.quadraticCurveTo(-60, -28, -230, -46); g.fill();
        const r = rnd(seed); for (let i = 0; i < 30; i++) { const x = -200 + r() * 400, y = -50 + r() * 60; poly(g, [[x, y], [x + 8 + r() * 14, y + r() * 4], [x + 4, y + 5 + r() * 6]], 'rgba(150,130,105,.75)'); }
        for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(30,20,15,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-210, -40 + i * 8); g.quadraticCurveTo(0, -18 + i * 8 - i * 3, 200, -60 + i * 10); g.stroke(); }
        g.fillStyle = grad(g, 0, -40, 0, 30, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,30,30,.45)']]); g.fillRect(-240, -90, 480, 120); g.restore();
        g.strokeStyle = 'rgba(20,12,8,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-220, -60); g.quadraticCurveTo(-60, -40, 210, -78); g.stroke();
        g.fillStyle = C([28, 16, 36], 0); g.beginPath(); g.moveTo(-218, -60); g.quadraticCurveTo(-60, -40, 208, -77); g.quadraticCurveTo(-40, -62, -218, -60); g.fill();
        line(g, -60, -58, -50, -46, '#5a4a38', 6); line(g, 80, -66, 86, -52, '#5a4a38', 6);
        g.strokeStyle = 'rgba(255,215,150,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-200, -57); g.quadraticCurveTo(-60, -38, 200, -74); g.stroke();
        if (num) { g.font = 'bold 15px Georgia,serif'; g.fillStyle = 'rgba(235,225,200,.75)'; g.textAlign = 'left'; g.fillText(num, 110, -40); }
      });
    };
    barco(300, 902, .62, false, [190, 25, 34], [40, 30, 74], 61, 'SF-72');
    add(904, 140, 880, 420, 925, g => { g.strokeStyle = 'rgba(255,220,180,.45)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(290, 910 + i * 5, 150 - i * 10, 3, 0, 0, TAU); g.stroke(); } g.strokeStyle = '#8a7a5c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(420, 870); g.quadraticCurveTo(400, 890, 380, 878); g.stroke(); });
    /* ===== CABANA PRINCIPAL ===== */
    const CX0 = 1500, CX1 = 2400, CT = 770, CB = 1470, ZCAB = 1469;
    // sombra da cabana na areia (longa para a esquerda)
    add(1380, 300, 1380, CX0 + 10, 1700, g => { g.fillStyle = grad(g, CX0, 0, 500, 0, [[0, SOMB(.5)], [1, SOMB(0)]]); g.beginPath(); g.moveTo(CX0 + 5, 1440); g.lineTo(CX0 + 5, 1560); g.lineTo(560, 1640); g.lineTo(380, 1560); g.closePath(); g.fill(); });
    // telhado (superfície vista de cima)
    add(ZCAB - 3, CX0 - 30, CT - 70, CX1 + 50, CT + 20, g => {
      poly(g, [[CX0 - 26, CT], [CX0 + 10, CT - 58], [CX1 + 46, CT - 58], [CX1 + 26, CT]], '#4e4640');
      for (let i = 0; i < 26; i++) { const x = CX0 - 20 + i * 36; poly(g, [[x, CT - 2], [x + 30, CT - 56], [x + 33, CT - 56], [x + 4, CT - 2]], i % 2 ? 'rgba(130,100,80,.35)' : 'rgba(40,30,25,.35)'); }
      poly(g, [[CX0 + 300, CT - 4], [CX0 + 324, CT - 50], [CX0 + 520, CT - 50], [CX0 + 500, CT - 4]], '#7a4a2c'); for (let i = 0; i < 12; i++) line(g, CX0 + 310 + i * 16, CT - 6, CX0 + 334 + i * 16, CT - 48, 'rgba(40,20,10,.4)', 2);
      line(g, CX0 + 10, CT - 58, CX1 + 46, CT - 58, LUZ(.5), 2);
      g.fillStyle = grad(g, CX0, 0, CX1, 0, [[0, 'rgba(20,10,15,.35)'], [1, 'rgba(255,180,100,.15)']]); g.fillRect(CX0 - 30, CT - 60, CX1 - CX0 + 80, 62);
    });
    // quartinho de cima (mirante)
    const QX0 = 1560, QX1 = 1880, QT = 560, QB = CT - 30;
    add(ZCAB - 2.5, QX0 - 40, QT - 60, QX1 + 50, QB + 4, g => {
      for (let i = 0; i < 9; i++) { const x = QX0 + i * (QX1 - QX0) / 9, w = (QX1 - QX0) / 9, c = PAL.azul[(i * 3) % 5]; box(g, x, QT, w, QB - QT, C(c, -4)); veios(g, x, QT, w, QB - QT, 700 + i, true, .22); line(g, x, QT, x, QB, 'rgba(15,10,10,.55)', 1.5); }
      box(g, QX0 + 120, QT + 50, 90, 80, '#1a1614'); g.fillStyle = grad(g, QX0 + 120, QT + 50, QX0 + 210, QT + 130, [[0, 'rgba(255,190,110,.35)'], [.5, 'rgba(80,60,60,.2)'], [1, 'rgba(255,200,130,.25)']]); g.fillRect(QX0 + 120, QT + 50, 90, 80);
      box(g, QX0 + 162, QT + 50, 6, 80, '#cfc4ad'); box(g, QX0 + 120, QT + 87, 90, 6, '#cfc4ad'); g.strokeStyle = '#d8ccb4'; g.lineWidth = 6; g.strokeRect(QX0 + 117, QT + 47, 96, 86);
      box(g, QX0 + 40, QT + 140, 60, 26, '#5a4430', 2); g.font = 'bold 13px Georgia,serif'; g.fillStyle = 'rgba(230,215,180,.7)'; g.textAlign = 'center'; g.fillText('Nº 7', QX0 + 70, QT + 158);
      poly(g, [[QX0 - 30, QT + 8], [QX0 + 20, QT - 46], [QX1 + 30, QT - 46], [QX1 + 40, QT + 8]], '#3e3632'); for (let i = 0; i < 16; i++) line(g, QX0 - 20 + i * 24, QT + 6, QX0 + 26 + i * 22, QT - 44, 'rgba(120,95,75,.4)', 2);
      box(g, QX0 - 34, QT + 4, QX1 - QX0 + 78, 10, '#5e5048'); line(g, QX0 - 34, QT + 14, QX1 + 44, QT + 14, 'rgba(20,10,5,.6)', 2);
      g.fillStyle = grad(g, QX0, 0, QX1, 0, [[0, 'rgba(20,10,20,.4)'], [1, 'rgba(255,170,90,.18)']]); g.fillRect(QX0, QT, QX1 - QX0, QB - QT);
      line(g, QX1, QT + 14, QX1, QB, LUZ(.6), 2.5);
      // cata-vento e antena
      line(g, QX1 - 30, QT - 40, QX1 - 30, QT - 160, '#2e2420', 3); poly(g, [[QX1 - 30, QT - 150], [QX1 + 10, QT - 140], [QX1 - 30, QT - 132]], '#2e2420'); line(g, QX1 - 52, QT - 120, QX1 - 8, QT - 120, '#2e2420', 2);
      line(g, QX0 + 40, QT - 30, QX0 + 30, QT - 200, '#2a2220', 2); for (let i = 0; i < 4; i++) line(g, QX0 + 14 + i * 3, QT - 180 + i * 30, QX0 + 52 - i * 3, QT - 184 + i * 30, '#2a2220', 1.5);
    });
    put(QX1 - 30, QT - 160, .62, g => gaivota(g, 1, false, 1), 30, 40, -2000 + ZCAB);
    put(QX0 + 70, QT - 36, .55, g => gaivota(g, 1, true), 30, 40, -2000 + ZCAB);
    // fachada: tábuas verticais
    const NT = 25, TW = (CX1 - CX0) / NT;
    for (let i = 0; i < NT; i++) { const x = CX0 + i * TW, c = PAL.azul[Math.floor(R() * 5)], sd = 1200 + i, ofs = (R() - .5) * 6;
      add(ZCAB, x - 1, CT - 4, x + TW + 1, CB + 2, g => {
        const r = rnd(sd); g.fillStyle = grad(g, 0, CT, 0, CB, [[0, C(c, 4)], [.7, C(c, 0)], [1, C(c, -12)]]); g.fillRect(x, CT + ofs * .3, TW, CB - CT);
        veios(g, x, CT, TW, CB - CT, sd, true, .2);
        for (let k = 0; k < 4; k++) { const py = CT + r() * (CB - CT), ph = 10 + r() * 60, px = x + r() * TW * .6; g.fillStyle = '#8f8576'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + TW * .3 + r() * 8, py + r() * 6); g.lineTo(px + TW * .35, py + ph); g.lineTo(px - 2, py + ph * .8); g.closePath(); g.fill(); g.strokeStyle = 'rgba(230,235,230,.35)'; g.lineWidth = .8; g.stroke(); veios(g, px, py, TW * .3, ph, sd + k, true, .25); }
        for (let k = 0; k < 6; k++) ell(g, x + r() * TW, CT + r() * (CB - CT), 1 + r() * 2, 1, 'rgba(235,240,235,.35)');
        g.fillStyle = grad(g, 0, CB - 140, 0, CB, [[0, 'rgba(40,30,20,0)'], [1, 'rgba(40,30,20,.45)']]); g.fillRect(x, CB - 140, TW, 140);
        line(g, x + .8, CT, x + .8, CB, 'rgba(12,8,6,.75)', 2.2); line(g, x + TW - 1.5, CT, x + TW - 1.5, CB, 'rgba(255,215,160,.25)', 1.2);
        for (const yy of [CT + 30, CT + 330, CB - 40]) { prego(g, x + TW * .35, yy); prego(g, x + TW * .7, yy + 3); }
      }); }
    // faixas horizontais, cantoneiras, luz
    add(ZCAB + .001, CX0 - 20, CT - 10, CX1 + 20, CB + 4, g => {
      for (const yy of [CT + 22, CT + 322, CB - 48]) { box(g, CX0, yy, CX1 - CX0, 18, '#b9b2a2'); veios(g, CX0, yy, CX1 - CX0, 18, yy, false, .25); line(g, CX0, yy + 18, CX1, yy + 18, 'rgba(20,10,5,.5)', 2); line(g, CX0, yy, CX1, yy, LUZ(.3), 1); }
      for (const x of [CX0 - 14, CX1 - 14]) { g.fillStyle = grad(g, x, 0, x + 30, 0, [[0, '#6a6458'], [.7, '#bdb5a3'], [1, '#e8d6b0']]); g.fillRect(x, CT - 6, 30, CB - CT + 8); veios(g, x, CT, 30, CB - CT, x, true, .25); }
      box(g, CX0 - 30, CT - 8, CX1 - CX0 + 60, 20, '#5e544a'); line(g, CX0 - 30, CT + 12, CX1 + 30, CT + 12, 'rgba(10,5,5,.6)', 3); line(g, CX0 - 30, CT - 8, CX1 + 30, CT - 8, LUZ(.5), 1.5);
      g.fillStyle = grad(g, CX0, 0, CX1, 0, [[0, 'rgba(25,12,25,.42)'], [.55, 'rgba(60,30,20,.1)'], [1, 'rgba(255,175,90,.2)']]); g.fillRect(CX0 - 14, CT - 8, CX1 - CX0 + 28, CB - CT + 10);
      g.fillStyle = grad(g, 0, CT, 0, CT + 90, [[0, 'rgba(10,5,5,.45)'], [1, 'rgba(10,5,5,0)']]); g.fillRect(CX0 - 14, CT + 12, CX1 - CX0 + 28, 90);
    });
    // porta aberta + interior escuro
    const DX0 = 1830, DX1 = 2010, DT = 1080;
    add(ZCAB + .002, DX0 - 100, DT - 50, DX1 + 20, CB + 4, g => {
      g.fillStyle = grad(g, DX0, DT, DX1, CB, [[0, '#120d0b'], [.6, '#1e1612'], [1, '#2a1d15']]); g.fillRect(DX0, DT, DX1 - DX0, CB - DT);
      for (let i = 0; i < 4; i++) box(g, DX0 + 8, DT + 60 + i * 70, 40, 3, 'rgba(120,90,60,.35)');
      ell(g, DX0 + 30, DT + 120, 12, 18, 'rgba(160,110,60,.25)'); box(g, DX0 + 120, DT + 40, 40, 60, 'rgba(90,70,50,.2)');
      g.fillStyle = grad(g, DX1, 0, DX1 - 90, 0, [[0, 'rgba(255,190,110,.22)'], [1, 'rgba(255,190,110,0)']]); g.beginPath(); g.moveTo(DX1, DT + 30); g.lineTo(DX1 - 70, DT + 60); g.lineTo(DX1 - 60, CB); g.lineTo(DX1, CB); g.fill();
      // batentes
      box(g, DX0 - 14, DT - 26, DX1 - DX0 + 28, 26, '#cfc6b2'); veios(g, DX0 - 14, DT - 26, DX1 - DX0 + 28, 26, 5, false, .25);
      box(g, DX0 - 14, DT, 14, CB - DT, '#a49c8a'); box(g, DX1, DT, 14, CB - DT, '#ddd2ba'); line(g, DX1 + 13, DT - 26, DX1 + 13, CB, LUZ(.7), 2);
      // folha da porta aberta (para fora, à esquerda)
      const fx = DX0 - 14; g.fillStyle = grad(g, fx - 80, 0, fx, 0, [[0, '#3c5664'], [1, '#5a7888']]); g.beginPath(); g.moveTo(fx, DT); g.lineTo(fx - 82, DT + 30); g.lineTo(fx - 82, CB + 10); g.lineTo(fx, CB); g.closePath(); g.fill();
      for (let i = 1; i < 4; i++) line(g, fx - i * 20.5, DT + i * 7.5, fx - i * 20.5, CB + i * 2.5, 'rgba(10,10,15,.5)', 1.6);
      line(g, fx, DT + 60, fx - 82, DT + 84, '#2c3e48', 8); line(g, fx, CB - 60, fx - 82, CB - 50, '#2c3e48', 8); line(g, fx, DT + 60, fx - 82, CB - 50, '#2c3e48', 7);
      g.strokeStyle = 'rgba(10,8,8,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, DT); g.lineTo(fx - 82, DT + 30); g.lineTo(fx - 82, CB + 10); g.stroke();
      ell(g, fx - 70, DT + 210, 4, 4, '#a8884a');
    });
    // o pescador na porta
    add(ZCAB + .003, DX0 - 10, DT - 10, DX1 + 40, CB + 20, g => {
      g.translate(1922, CB); const s = 1; g.scale(s, s);
      ell(g, -40, 4, 70, 9, SOMB(.45));
      // botas
      for (const [x, c] of [[-26, '#1e1c1a'], [8, '#2a2724']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, -78); g.lineTo(x + 24, -78); g.lineTo(x + 26, -6); g.quadraticCurveTo(x + 34, -4, x + 36, 2); g.lineTo(x - 2, 2); g.lineTo(x, -78); g.fill(); line(g, x + 22, -76, x + 24, -6, LUZ(.35), 1.5); }
      // calças
      g.fillStyle = grad(g, -30, 0, 34, 0, [[0, '#3d3a2e'], [.65, '#6b6448'], [1, '#93875e']]); g.beginPath(); g.moveTo(-30, -182); g.lineTo(34, -182); g.lineTo(34, -76); g.lineTo(8, -76); g.lineTo(4, -140); g.lineTo(0, -76); g.lineTo(-28, -76); g.closePath(); g.fill();
      box(g, -30, -84, 31, 10, '#7a6f50'); box(g, 6, -84, 30, 10, '#8a7e5a'); line(g, 3, -176, 2, -100, 'rgba(20,15,10,.5)', 1.2);
      // suéter
      g.fillStyle = grad(g, -46, 0, 50, 0, [[0, '#1a2230'], [.6, '#2a3648'], [1, '#4a5466']]); g.beginPath(); g.moveTo(-36, -184); g.lineTo(-44, -262); g.quadraticCurveTo(-20, -284, 0, -284); g.quadraticCurveTo(22, -284, 46, -262); g.lineTo(40, -184); g.closePath(); g.fill();
      for (let i = 0; i < 8; i++) line(g, -34, -192 - i * 10, 38, -192 - i * 10, 'rgba(10,15,25,.35)', 1);
      box(g, -38, -196, 78, 12, '#232b38', 3);
      // braço esquerdo (do observador) erguido apoiado no batente
      g.fillStyle = '#222b3a'; g.beginPath(); g.moveTo(-40, -264); g.quadraticCurveTo(-84, -250, -98, -296); g.lineTo(-84, -312); g.quadraticCurveTo(-66, -270, -34, -244); g.fill();
      for (let i = 0; i < 4; i++) line(g, -50 - i * 10, -262 - i * 9, -42 - i * 10, -252 - i * 9, 'rgba(10,15,25,.4)', 1.5);
      ell(g, -94, -312, 9, 12, '#a86e4a'); line(g, -101, -322, -101, -304, '#7a4a2e', 3); ell(g, -90, -316, 3, 5, 'rgba(255,200,150,.35)');
      // braço direito segurando uma caneca
      g.fillStyle = grad(g, 36, 0, 60, 0, [[0, '#2a3648'], [1, '#5a6476']]); g.beginPath(); g.moveTo(40, -262); g.quadraticCurveTo(62, -230, 56, -186); g.lineTo(42, -184); g.quadraticCurveTo(46, -226, 30, -246); g.fill();
      ell(g, 50, -180, 9, 8, '#b07a52'); box(g, 44, -196, 18, 20, '#d8d0c0', 2); ell(g, 53, -196, 9, 3, '#3a2418'); g.strokeStyle = '#d8d0c0'; g.lineWidth = 2.5; g.beginPath(); g.arc(64, -186, 5, -1.4, 1.4); g.stroke();
      // pescoço e cabeça
      box(g, -9, -296, 20, 16, '#8f5a3c');
      g.fillStyle = grad(g, -22, 0, 24, 0, [[0, '#6e4430'], [.6, '#a8704c'], [1, '#d89a6a']]); g.beginPath(); g.ellipse(1, -320, 21, 26, 0, 0, TAU); g.fill();
      g.fillStyle = grad(g, -20, 0, 22, 0, [[0, '#7c776e'], [1, '#d2ccc0']]); g.beginPath(); g.moveTo(-19, -318); g.quadraticCurveTo(-18, -286, 2, -280); g.quadraticCurveTo(22, -286, 22, -318); g.quadraticCurveTo(12, -304, 2, -306); g.quadraticCurveTo(-10, -304, -19, -318); g.fill();
      line(g, -8, -308, 10, -308, '#5e5a52', 3); ell(g, -7, -326, 2.5, 1.6, '#1a100a'); ell(g, 10, -326, 2.5, 1.6, '#1a100a'); line(g, -12, -332, -3, -333, '#6a645a', 2); line(g, 5, -333, 15, -332, '#9a948a', 2);
      poly(g, [[2, -326], [6, -314], [1, -313]], 'rgba(120,70,45,.6)');
      ell(g, 12, -318, 5, 3.5, 'rgba(190,80,60,.35)'); ell(g, -9, -318, 5, 3.5, 'rgba(150,60,50,.3)'); ell(g, 21, -322, 4, 7, '#b0764e'); line(g, -12, -338, -4, -339, 'rgba(60,35,20,.4)', 1); line(g, 6, -339, 14, -338, 'rgba(60,35,20,.4)', 1);
      for (const x of [-22, -8, 8, 24]) { g.strokeStyle = 'rgba(70,90,120,.35)'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k < 9; k++) g.lineTo(x + (k % 2 ? 3 : -3), -270 + k * 9); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(-36, -184); g.lineTo(-44, -262); g.quadraticCurveTo(-30, -276, -16, -280); g.lineTo(-20, -184); g.fill();
      line(g, -28, -170, -24, -90, 'rgba(30,25,15,.4)', 2); line(g, 24, -168, 22, -92, 'rgba(255,220,160,.25)', 2);
      // gorro de lã
      g.fillStyle = grad(g, -24, 0, 24, 0, [[0, '#4a1c18'], [.7, '#7e3428'], [1, '#a84a36']]); g.beginPath(); g.moveTo(-23, -334); g.quadraticCurveTo(-24, -366, 1, -368); g.quadraticCurveTo(26, -366, 24, -334); g.closePath(); g.fill();
      box(g, -24, -342, 49, 11, '#6a2a20', 4); for (let i = 0; i < 9; i++) line(g, -20 + i * 5, -364 + Math.abs(i - 4), -20 + i * 5, -344, 'rgba(30,10,5,.35)', 1);
      line(g, 21, -330, 22, -300, LUZ(.6), 2); line(g, 44, -258, 38, -190, LUZ(.45), 2);
    });
    // janelas
    const janela = (jx, jy, jw, jh, seed) => add(ZCAB + .004, jx - 50, jy - 30, jx + jw + 50, jy + jh + 40, g => {
      g.fillStyle = grad(g, jx, jy, jx + jw, jy + jh, [[0, '#2a2422'], [.5, '#14100e'], [1, '#3a2c24']]); g.fillRect(jx, jy, jw, jh);
      g.fillStyle = grad(g, jx, jy, jx + jw, jy + jh, [[0, 'rgba(255,190,120,.3)'], [.4, 'rgba(120,90,90,.08)'], [.7, 'rgba(255,200,140,.25)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(jx, jy, jw, jh);
      line(g, jx + jw * .2, jy + jh, jx + jw * .6, jy, 'rgba(255,230,190,.18)', 10);
      box(g, jx + jw / 2 - 3, jy, 6, jh, '#d6ccb4'); box(g, jx, jy + jh / 2 - 3, jw, 6, '#d6ccb4');
      g.strokeStyle = '#ddd2b8'; g.lineWidth = 8; g.strokeRect(jx - 4, jy - 4, jw + 8, jh + 8); line(g, jx + jw + 8, jy - 8, jx + jw + 8, jy + jh + 8, LUZ(.6), 2);
      box(g, jx - 16, jy + jh + 4, jw + 32, 12, '#c9bfa8'); line(g, jx - 16, jy + jh + 16, jx + jw + 16, jy + jh + 16, 'rgba(20,10,5,.6)', 2.5);
      // venezianas abertas
      for (const [sx, dir] of [[jx - 8 - jw * .42, 1], [jx + jw + 8, -1]]) { box(g, sx, jy - 8, jw * .42, jh + 16, dir > 0 ? '#4e6a76' : '#6e8c98'); for (let k = 0; k < 10; k++) line(g, sx + 3, jy - 2 + k * (jh + 6) / 10, sx + jw * .42 - 3, jy + 2 + k * (jh + 6) / 10, 'rgba(15,15,20,.45)', 2); g.strokeStyle = 'rgba(15,10,10,.6)'; g.lineWidth = 1.5; g.strokeRect(sx, jy - 8, jw * .42, jh + 16); }
    });
    janela(1580, 920, 170, 120, 1); janela(2130, 900, 190, 130, 2);
    // garrafas no peitoril da janela esquerda (decoys da garrafa com mensagem)
    for (const [x, c, s] of [[1600, [140, 30, 30], .55], [1626, [30, 45, 30], .6], [1648, [190, 25, 40], .5], [1718, [140, 25, 28], .58], [1740, [45, 50, 40], .5]]) put(x, 1066, 1, g => garrafa(g, s, c), 12, 30, ZCAB + .1 - 1066 + .01);
    // placa
    add(ZCAB + .005, 1760, 1000, 2100, 1060, g => {
      g.save(); g.translate(1920, 1030); g.rotate(-.02); box(g, -150, -24, 300, 46, '#cdbf9e', 3); veios(g, -150, -24, 300, 46, 9, false, .3);
      g.font = 'bold 21px Georgia,serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(70,40,30,.85)'; g.fillText('ISCAS · REDES · BARCOS', 0, 8);
      g.fillStyle = 'rgba(30,20,10,.25)'; g.fillRect(-150, 12, 300, 10); g.strokeStyle = '#3a2c20'; g.lineWidth = 2; g.strokeRect(-150, -24, 300, 46); g.restore();
    });
    // pendurados na fachada (z logo acima da fachada)
    const naParede = (x, y, fn, rr) => add(ZCAB + .01 + (ZC += 1e-5), x - rr - 40, y - rr - 20, x + rr + 10, y + rr + 30, g => { g.translate(x, y); fn(g); });
    naParede(1545, 860, g => { line(g, 0, -34, 0, -50, '#4a3a2a', 2); ell(g, -16, 8, 30, 34, 'rgba(20,10,15,.3)'); salvaVidas(g, 38, PAL.vermelho, PAL.creme); }, 50);
    naParede(2360, 870, g => { ell(g, -14, 8, 26, 30, 'rgba(20,10,15,.3)'); salvaVidas(g, 32, [24, 60, 50], PAL.creme); }, 40);
    naParede(1580, 1200, g => { g.rotate(.35); ell(g, -10, 0, 20, 90, 'rgba(20,10,15,.25)'); remo(g, 200, [200, 20, 40]); }, 110);
    naParede(1620, 1210, g => { g.rotate(-.35); remo(g, 200, [10, 35, 40]); }, 110);
    // fiada de boias de cortiça
    naParede(2110, 1100, g => { g.strokeStyle = '#7a6a50'; g.lineWidth = 2; g.beginPath(); g.moveTo(-70, -30); g.quadraticCurveTo(0, 40, 80, -30); g.stroke(); for (let i = 0; i < 7; i++) { const t = i / 6, x = -70 + t * 150, y = -30 + Math.sin(t * Math.PI) * 33; ell(g, x, y, 9, 6, i % 2 ? '#b8864e' : '#c99a5e'); ell(g, x + 2, y - 2, 4, 2, 'rgba(255,230,180,.4)'); } }, 90);
    // peixes secos pendurados (decoys do cavalo-marinho)
    naParede(2240, 1140, g => { line(g, -50, -10, 60, -16, '#5a4a38', 2); for (let i = 0; i < 6; i++) { if (i === 3) continue; g.save(); g.translate(-42 + i * 19, 14 - i); peixeSeco(g, .7 + (i % 2) * .1, [35, 35 - i * 3, 45 + i * 3]); g.restore(); } }, 70);
    // timão decorativo e chapéus nos ganchos
    naParede(2330, 1010, g => { g.strokeStyle = '#5a3e24'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; trac(g, () => { g.moveTo(0, 0); g.lineTo(Math.cos(a) * 38, Math.sin(a) * 38); }, '#7a5634', 3.2); } ell(g, 0, 0, 7, 7, '#4a3018'); g.strokeStyle = LUZ(.4); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 26, -1.2, .4); g.stroke(); }, 45);
    naParede(1720, 870, g => chapeuPalha(g, .9, .05), 35); naParede(1792, 880, g => chapeuPalha(g, .8, -.1, '#2a3a5a'), 35);
    naParede(2060, 860, g => { box(g, -24, -30, 48, 60, '#d8ccb0', 2); line(g, -18, -20, 18, -20, 'rgba(60,40,20,.6)', 2); for (let i = 0; i < 7; i++) line(g, -18, -10 + i * 6, 10 + (i % 3) * 3, -10 + i * 6, 'rgba(60,40,20,.4)', 1); g.font = 'bold 8px Georgia'; g.fillStyle = '#6a2a20'; g.textAlign = 'center'; g.fillText('MARÉS', 0, -22); prego(g, 0, -27); }, 40);
    naParede(1540, 1080, g => { line(g, 0, -40, 0, -10, '#6a5a40', 1.5); corda(g, 20, [38, 28, 58], 4); }, 40);
    naParede(2210, 1310, g => { for (let i = 0; i < 3; i++) { g.save(); g.translate(-24 + i * 22, 0); boia(g, 12, [i ? 8 : 20, 50, 46], PAL.creme, i); g.restore(); } }, 50);
    naParede(1612, 720, g => { line(g, -20, -12, 20, -12, '#3a2a1a', 3); line(g, 0, -12, 0, -4, '#3a2a1a', 2); }, 30);
    // rede pendurada do canto direito do telhado
    add(ZCAB + .02, CX1 - 160, CT - 10, CX1 + 70, CB - 120, g => rede(g, [[CX1 - 150, CT + 10], [CX1 + 50, CT + 10], [CX1 + 60, CT + 200], [CX1 + 30, CB - 160], [CX1 - 40, CT + 330], [CX1 - 120, CT + 180]], [35, 25, 55], 9, .55));
    // coisas no telhado
    const roof = CT - 30;
    put(1960, roof + 6, .9, g => caixote(g, 60, 40, [30, 14, 44], 41), 50, 50, ZCAB - roof);
    put(2010, roof - 30, .9, g => caixote(g, 44, 30, [24, 18, 36], 42), 40, 40, ZCAB - roof + 1);
    put(2120, roof + 4, .95, g => cadeira(g, [10, 40, 45], PAL.creme, 1), 60, 120, ZCAB - roof);
    put(2190, roof + 10, .95, g => cadeira(g, [190, 25, 45], PAL.creme, 2), 60, 120, ZCAB - roof + .5);
    put(2310, roof + 8, .95, g => guardaSol(g, 140, [[8, 45, 50], PAL.creme], false, 1), 30, 150, ZCAB - roof);
    put(2290, roof + 10, 1, g => { g.rotate(-1.25); prancha(g, 220, 22, [40, 40, 70], [10, 45, 45]); }, 120, 40, ZCAB - roof + 1);
    put(2380, roof + 6, .8, g => { line(g, 0, 0, 0, -220, '#3a2e24', 4); g.fillStyle = 'rgba(180,60,40,.85)'; g.beginPath(); g.moveTo(0, -218); g.quadraticCurveTo(30, -224, 60, -206); g.lineTo(52, -196); g.lineTo(64, -186); g.quadraticCurveTo(30, -192, 0, -184); g.fill(); }, 70, 230, ZCAB - roof);
    put(2050, roof + 6, .65, g => gaivota(g, 1, true), 30, 40, ZCAB - roof + 2);

    /* ===== ANEXO ESQUERDO (alpendre de palha, redes e boias) ===== */
    const AX0 = 1170, AX1 = 1500, AT = 1080, AB = 1488;
    add(AB - 40, AX0 - 30, AT - 40, AX1 + 20, AB + 10, g => {
      g.fillStyle = grad(g, AX0, AT, AX0, AB, [[0, '#1a1410'], [1, '#2a2018']]); g.fillRect(AX0, AT + 30, AX1 - AX0, AB - AT - 30);
      for (let i = 0; i < 9; i++) { const x = AX0 + i * 37; box(g, x, AT + 30, 35, AB - AT - 30, i % 2 ? 'rgba(90,75,60,.35)' : 'rgba(70,60,50,.3)'); }
      g.fillStyle = grad(g, AX0, 0, AX1, 0, [[0, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,.1)']]); g.fillRect(AX0, AT + 30, AX1 - AX0, AB - AT - 30);
      // prateleira com potes
      box(g, AX0 + 20, AT + 200, 240, 8, '#6a5440'); for (let i = 0; i < 8; i++) { const x = AX0 + 30 + i * 28; box(g, x, AT + 172, 18, 28, i % 3 ? '#4a4038' : '#7a5a3a', 2); ell(g, x + 9, AT + 172, 9, 3, '#2a2420'); line(g, x + 15, AT + 176, x + 15, AT + 198, LUZ(.25), 1.5); }
    });
    for (const [x, w] of [[AX0 - 10, 18], [AX1 - 16, 22]]) put(x + w / 2, AB, 1, g => { g.fillStyle = grad(g, -w / 2, 0, w / 2, 0, [[0, '#3a3026'], [.7, '#7a6650'], [1, '#a8906e']]); g.fillRect(-w / 2, -(AB - AT) + 20, w, AB - AT - 20); veios(g, -w / 2, -(AB - AT) + 20, w, AB - AT - 20, x, true, .3); }, 30, AB - AT, -38);
    // telhado de palha
    add(AB - 37, AX0 - 70, AT - 60, AX1 + 40, AT + 80, g => {
      g.fillStyle = grad(g, 0, AT - 50, 0, AT + 60, [[0, '#8a6a3c'], [.6, '#a8844a'], [1, '#5a4224']]); g.beginPath(); g.moveTo(AX0 - 60, AT + 50); g.lineTo(AX0 - 10, AT - 40); g.lineTo(AX1 + 30, AT - 54); g.lineTo(AX1 + 36, AT + 40); g.closePath(); g.fill();
      const r = rnd(55); for (let i = 0; i < 160; i++) { const t = r(), x = lerp(AX0 - 50, AX1 + 30, t) + (r() - .5) * 20, y = AT - 40 + r() * 86; g.strokeStyle = r() < .5 ? 'rgba(60,40,15,.45)' : 'rgba(230,190,120,.4)'; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6 + r() * 4, y + 16 + r() * 14); g.stroke(); }
      for (let i = 0; i < 40; i++) { const x = AX0 - 56 + i * 10 + r() * 4; line(g, x, AT + 44 + r() * 4, x - 2, AT + 60 + r() * 14, 'rgba(110,80,40,.9)', 1.5); }
      g.fillStyle = grad(g, AX0, 0, AX1, 0, [[0, 'rgba(20,10,10,.35)'], [1, 'rgba(255,190,100,.15)']]); g.beginPath(); g.moveTo(AX0 - 60, AT + 50); g.lineTo(AX0 - 10, AT - 40); g.lineTo(AX1 + 30, AT - 54); g.lineTo(AX1 + 36, AT + 40); g.closePath(); g.fill();
    });
    // pendurados no alpendre: boias, rede, lampião (item), peixes, lanterna de vidro decoy
    add(AB - 36, AX0, AT + 40, AX1, AT + 260, g => {
      line(g, AX0 + 10, AT + 54, AX1 - 10, AT + 50, '#4a3a2a', 3);
      const r = rnd(66);
      for (let i = 0; i < 6; i++) { const x = AX0 + 40 + i * 48; if (Math.abs(x - 1268) < 26) continue; line(g, x, AT + 52, x, AT + 80 + (i % 3) * 20, '#5a4a36', 1.5); g.save(); g.translate(x, AT + 92 + (i % 3) * 20); boia(g, 11 + (i % 2) * 3, i % 3 === 0 ? [10, 50, 44] : i % 3 === 1 ? [30, 55, 52] : [40, 25, 70], i % 2 ? PAL.creme : null, i); g.restore(); }
      rede(g, [[AX0 + 6, AT + 56], [AX0 + 80, AT + 56], [AX0 + 70, AT + 240], [AX0 + 20, AT + 300], [AX0 + 4, AT + 180]], [32, 22, 58], 8, .6);
    });
    put(1270, AB, 1, g => {}, 1, 1);
    // garrafão e potes de vidro (decoys do lampião)
    for (const [x, y] of [[1222, 1160], [1340, 1178]]) add(AB - 35, x - 20, y - 40, x + 20, y + 30, g => { line(g, x, AT + 52, x, y - 22, '#4a3a2a', 1.5); g.fillStyle = 'rgba(160,170,140,.5)'; g.beginPath(); g.ellipse(x, y, 11, 16, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(30,25,20,.7)'; g.lineWidth = 1.2; g.stroke(); box(g, x - 7, y - 22, 14, 7, '#5a4a3a', 2); line(g, x + 5, y - 8, x + 6, y + 8, 'rgba(255,240,200,.6)', 1.5); });
    // gerador de pilhas de tralha (empilha caixotes, ordena por y)
    const pilha = (cx, cy, rx, ry, n, seed, so, esc) => { const P = rnd(seed), L = [];
      for (let i = 0; i < n; i++) L.push([cx + (P() - .5) * 2 * rx, cy + (P() - .5) * 2 * ry]);
      for (const [x, y] of L) { const s = kD(y) * (.85 + P() * .3) * (esc || 1), it0 = tralha(P, so ? so[P() * so.length | 0] : 0), it = (it0.h > 300 && y > 1640) ? tralha(P, [.45, .5, .6, .64, .69, .77, .81][P() * 7 | 0]) : it0; put(x, y, s, it.f, it.w, it.h);
        if (it.cx && P() < .6) { const it2 = tralha(P, .01), dx = (P() - .5) * it.w * .5 * s, h1 = it.ch * s * .97; put(x + dx, y - h1, s * .85, it2.f, it2.w, it2.h, h1 + .2);
          if (P() < .4) { const it3 = tralha(P, P() < .5 ? .01 : .77), h2 = it2.ch * s * .85 * .97; put(x + dx + (P() - .5) * 20, y - h1 - h2, s * .78, it3.f, it3.w, it3.h, h1 + h2 + .4); } } } };
    // fio do lampião (item) pendurado no alpendre
    add(AB - 35.5, 1262, AT + 50, 1276, 1160, g => line(g, 1268, AT + 52, 1268, 1150, '#4a3a2a', 1.5));
    // debaixo do alpendre: barris, covos, varas
    put(1205, 1474, 1, g => barril(g, 36, 112, [26, 30, 34], 5), 50, 120);
    put(1300, 1484, 1, g => armadilha(g, 130, 80, 3), 70, 90);
    put(1420, 1480, 1, g => caixote(g, 120, 84, [30, 14, 42], 7, 'ISCAS'), 90, 100);
    put(1430, 1398, .9, g => caixote(g, 96, 64, [28, 18, 38], 8), 80, 80, 82.5);
    put(1440, 1340, .8, g => engradado(g, 100, 58, [200, 35, 45]), 70, 80, 141);
    for (let i = 0; i < 5; i++) put(1180 + i * 10, 1480, 1, g => { line(g, 0, 0, 30 + i * 6, -330 + i * 10, '#3a2c20', 2.5 - i * .3); line(g, 30 + i * 6, -330 + i * 10, 34 + i * 6, -350 + i * 10, '#2a2018', 1); }, 50, 360, 3 + i * .01);
    pilha(1310, 1610, 140, 40, 7, 901);
    // paredão de tralha encostado no lado esquerdo da cabana
    pilha(1475, 1520, 30, 12, 2, 902, [.01, .01]);

    /* ===== ANEXO DIREITO (puxadinho de zinco com prateleiras) ===== */
    const BX0 = 2400, BX1 = 2900, BT = 960, BB = 1500;
    add(BB - 60, BX0, BT - 60, BX1 + 30, BB + 10, g => {
      // paredes laterais de madeira acinzentada
      for (let i = 0; i < 14; i++) { const x = BX0 + i * 36, c = PAL.mad[i % 5]; box(g, x, BT + 10 + i * 6, 36, BB - BT - 10 - i * 6, C(c, 6)); veios(g, x, BT + 10 + i * 6, 36, BB - BT, 3000 + i, true, .25); line(g, x, BT + 10 + i * 6, x, BB, 'rgba(10,6,4,.6)', 1.6); }
      // abertura escura com prateleiras
      g.fillStyle = grad(g, BX0 + 40, 0, BX1 - 30, 0, [[0, '#0e0a08'], [1, '#2a1e16']]); g.fillRect(BX0 + 40, BT + 80, BX1 - BX0 - 80, BB - BT - 90);
      for (const yy of [1146, 1262, 1372]) { box(g, BX0 + 40, yy, BX1 - BX0 - 80, 10, '#6a5238'); line(g, BX0 + 40, yy, BX1 - 40, yy, LUZ(.35), 1.2); line(g, BX0 + 40, yy + 10, BX1 - 40, yy + 10, 'rgba(0,0,0,.6)', 2); }
      g.fillStyle = grad(g, BX0 + 40, 0, BX1, 0, [[0, 'rgba(255,190,110,0)'], [1, 'rgba(255,190,110,.12)']]); g.fillRect(BX0 + 40, BT + 80, BX1 - BX0 - 80, BB - BT - 90);
      box(g, BX0 + 30, BT + 70, 14, BB - BT - 70, '#8a7a64'); box(g, BX1 - 44, BT + 90, 16, BB - BT - 90, '#c2ad8a'); line(g, BX1 - 29, BT + 90, BX1 - 29, BB, LUZ(.6), 2);
    });
    // telhado de zinco ondulado e enferrujado
    add(BB - 59, BX0 - 20, BT - 70, BX1 + 60, BT + 110, g => {
      g.fillStyle = grad(g, BX0, 0, BX1, 0, [[0, '#4a3a32'], [.5, '#6e4a34'], [1, '#9a6a44']]); g.beginPath(); g.moveTo(BX0 - 10, BT - 50); g.lineTo(BX1 + 50, BT + 40); g.lineTo(BX1 + 50, BT + 70); g.lineTo(BX0 - 10, BT - 20); g.closePath(); g.fill();
      for (let i = 0; i < 30; i++) { const t = i / 30, x = lerp(BX0 - 10, BX1 + 50, t), y = lerp(BT - 50, BT + 40, t); line(g, x, y, x, y + 30, i % 2 ? 'rgba(255,200,140,.25)' : 'rgba(30,15,10,.4)', 4); }
      const r = rnd(81); for (let i = 0; i < 30; i++) { const t = r(), x = lerp(BX0, BX1 + 40, t), y = lerp(BT - 48, BT + 38, t) + r() * 28; ell(g, x, y, 4 + r() * 10, 2 + r() * 4, 'rgba(140,60,25,.5)'); }
      for (let i = 0; i < 8; i++) { const x = BX0 + 20 + i * 65; line(g, x, lerp(BT - 50, BT + 40, (x - BX0) / 560) + 30, x - 2, lerp(BT - 50, BT + 40, (x - BX0) / 560) + 50, 'rgba(120,55,25,.5)', 2); }
      line(g, BX0 - 10, BT - 20, BX1 + 50, BT + 70, 'rgba(15,8,5,.7)', 3);
    });
    // prateleiras abarrotadas
    const prat = [1146, 1262, 1372], RP = rnd(321);
    for (let p = 0; p < 3; p++) { let x = BX0 + 52; while (x < BX1 - 60) { const tipo = Math.floor(RP() * 7), w = 16 + RP() * 22, xx = x, yy = prat[p], sd = Math.floor(RP() * 1e5), cc = [Math.floor(RP() * 360), 15 + RP() * 25, 25 + RP() * 30];
        if (!(p === 1 && xx > 2600 && xx < 2660)) add(BB - 58 + p * .1 + (ZC += 1e-5), xx - 10, yy - 60, xx + w + 10, yy + 4, g => {
          const r = rnd(sd);
          if (tipo === 0) { const h = 26 + r() * 20; g.fillStyle = grad(g, xx, 0, xx + w, 0, [[0, C(cc, -14)], [1, C(cc, 8)]]); g.fillRect(xx, yy - h, w, h); ell(g, xx + w / 2, yy - h, w / 2, 3, C(cc, 12)); box(g, xx, yy - h * .65, w, h * .3, 'rgba(230,215,180,.55)'); }
          else if (tipo === 1) { garrafaLocal(g, xx + w / 2, yy, .7 + r() * .3, cc); }
          else if (tipo === 2) { const h = 14 + r() * 26; box(g, xx, yy - h, w + 6, h, C([30, 20, 40 + r() * 20], 0)); line(g, xx, yy - h, xx + w + 6, yy - h, LUZ(.25), 1); }
          else if (tipo === 3) { g.save(); g.translate(xx + w / 2, yy - 10); boia(g, 10, cc, null, sd); g.restore(); }
          else if (tipo === 4) { for (let k = 0; k < 3; k++) box(g, xx, yy - 6 - k * 7, w + 4, 6, C([Math.floor(r() * 360), 20, 40], 0), 1); }
          else if (tipo === 6) { const h = 10 + r() * 8; g.fillStyle = grad(g, xx, 0, xx + w, 0, [[0, '#5a4020'], [.7, '#a8803a'], [1, '#d0a858']]); g.fillRect(xx, yy - h, w, h); ell(g, xx + w / 2, yy - h, w / 2, 3.5, '#c09848'); ell(g, xx + w / 2, yy - h, w / 3, 2, 'rgba(255,230,160,.5)'); }
          else { const h = 30 + r() * 16; g.fillStyle = '#3a3836'; g.fillRect(xx + 2, yy - h, w - 4, h); ell(g, xx + w / 2, yy - h, w / 2 - 2, 3, '#6a6662'); line(g, xx + w - 3, yy - h, xx + w - 3, yy, LUZ(.3), 1.5); g.strokeStyle = '#5a5652'; g.lineWidth = 1.2; g.beginPath(); g.arc(xx + w / 2, yy - h, w * .4, Math.PI, TAU); g.stroke(); }
        }); x += w + 1 + RP() * 4; } }
    function garrafaLocal(g, x, y, s, cc) { g.save(); g.translate(x, y - 26 * s); garrafa(g, s, cc); g.restore(); }
    // relógio de bolso fica na prateleira do meio entre latas (item), corrente pendurada
    // ferramentas penduradas no lado do anexo
    add(BB - 57, BX1 - 30, 1040, BX1 + 70, 1400, g => { for (let i = 0; i < 3; i++) { const x = BX1 - 10 + i * 24; line(g, x, 1060, x + 2, 1260 + i * 30, '#5a4a36', 4); } line(g, BX1 - 14, 1070, BX1 + 60, 1070, '#3a2e22', 3); g.save(); g.translate(BX1 + 30, 1150); g.rotate(.1); remo(g, 180, [30, 14, 50]); g.restore(); });
    // pranchas, remos e guarda-sóis encostados no anexo
    const enc = (x, y, a, L, w, c, c2, zo) => put(x, y, 1, g => { sombraP(g, 26, L, .35, .7); g.rotate(a); g.translate(0, -L / 2); prancha(g, L, w, c, c2); }, 60, L, zo);
    enc(2440, 1506, -.16, 430, 38, [42, 35, 72], [195, 30, 45], 2); enc(2492, 1510, -.1, 400, 34, [10, 35, 48], PAL.creme, 4); enc(2546, 1508, -.05, 380, 33, [190, 20, 55], [40, 50, 70], 6);
    put(2810, 1512, 1, g => { g.rotate(.06); guardaSol(g, 370, [[6, 40, 48], PAL.creme, [195, 25, 45]], false, 2); }, 40, 380, 3);
    put(2852, 1516, 1, g => { g.rotate(.12); guardaSol(g, 340, [[40, 45, 60], [8, 40, 45]], false, 3); }, 40, 350, 5);
    put(2720, 1520, 1, g => { g.scale(1.7, 1.7); cadeira(g, [8, 35, 46], PAL.creme, 3); }, 100, 200, 4);
    pilha(2690, 1640, 170, 45, 8, 903);
    pilha(2440, 1560, 40, 14, 2, 904, [.01, .3]);

    /* ===== VARANDA (deck) diante da cabana ===== */
    add(1478, 1440, 1460, 2470, 1560, g => {
      for (let i = 0; i < 5; i++) { const y = 1472 + i * 16, c = [30, 12, 40 + (i % 2) * 6]; box(g, 1446 - i * 3, y, 1016 + i * 6, 15, C(c, 0)); veios(g, 1446, y, 1016, 15, 40 + i, false, .25); line(g, 1446 - i * 3, y + 15, 2462 + i * 3, y + 15, 'rgba(15,8,4,.6)', 1.5); line(g, 1446, y + 1, 2462, y + 1, LUZ(.18), 1); for (let k = 0; k < 14; k++) prego(g, 1470 + k * 72 + (i % 2) * 20, y + 7); }
      box(g, 1440, 1552, 1030, 10, '#2a1e14'); for (let k = 0; k < 8; k++) box(g, 1460 + k * 140, 1552, 16, 14, '#3a2a1c');
      // degraus diante da porta
      box(g, 1850, 1548, 150, 16, '#6e5a44'); box(g, 1850, 1546, 150, 3, LUZ(.3)); box(g, 1840, 1562, 170, 14, '#7a6450'); box(g, 1840, 1560, 170, 3, LUZ(.3));
      g.fillStyle = grad(g, 1440, 0, 2470, 0, [[0, 'rgba(20,10,15,.35)'], [1, 'rgba(255,180,100,.12)']]); g.fillRect(1440, 1470, 1030, 92);
    });
    // coisas na varanda (lado esquerdo da porta)
    put(1520, 1546, 1, g => caixote(g, 120, 86, [28, 16, 40], 51, 'IGARAPÉ'), 90, 110);
    put(1530, 1462, .9, g => caixote(g, 100, 66, [195, 22, 42], 54, 'FRÁGIL'), 80, 90, 84.3);
    put(1520, 1404, .8, g => cesto(g, 80, 50, 9), 60, 60, 142.3);
    put(1606, 1552, 1, g => cesto(g, 76, 54, 1), 60, 70);
    put(1590, 1500, .95, g => balde(g, 24, [200, 15, 50], 6), 40, 40);
    putR(1630, 1560, 1, 0, g => corda(g, 30, [36, 25, 55], 5), 50);
    putR(1712, 1532, .9, 0, g => lata(g, 1.3, [10, 40, 40]), 26); putR(1700, 1550, .9, 0, g => lata(g, 1.3, [200, 25, 40], 1), 26); putR(1736, 1544, .9, 0, g => lata(g, 1.2, [40, 40, 50]), 26);
    putR(1640, 1502, .9, .3, g => { g.fillStyle = '#6a4a2c'; g.fillRect(-12, -8, 24, 16); ell(g, 0, 0, 12, 6, '#5a3e24'); for (let i = 0; i < 4; i++) line(g, -10, -4 + i * 3, 10, -4 + i * 3, '#c9b48a', 1); }, 24);
    put(1790, 1540, 1, g => galao(g, 52, 70, [6, 45, 38]), 40, 90);
    putR(1765, 1556, 1, .5, g => garrafa(g, 1.3, [45, 40, 35]), 40, 6);
    // lado direito da porta
    put(2075, 1530, 1, g => barril(g, 36, 110, [28, 34, 36], 6), 50, 120);
    put(2160, 1548, 1, g => caixaTermica(g, 118, 74, [200, 20, 55]), 80, 90);
    put(2262, 1540, 1, g => caixote(g, 110, 80, [30, 10, 44], 52), 80, 100);
    put(2258, 1462, .9, g => caixote(g, 92, 60, [26, 18, 36], 53, 'SAL'), 70, 80, 78.5);
    put(2250, 1408, .85, g => { g.translate(0, -50); g.scale(.85, 1); salvaVidas(g, 50, PAL.vermelho, PAL.creme); }, 50, 110, 132.5);
    put(2340, 1556, 1, g => cesto(g, 90, 60, 2), 60, 70);
    put(2400, 1546, 1, g => { g.scale(1.6, 1.6); cadeira(g, [190, 22, 48], PAL.creme, 4); }, 100, 190);
    putR(2180, 1562, 1.2, -.3, g => chapeuPalha(g, 1, 0), 45);
    put(2040, 1560, 2.3, g => gaivota(g, 1, false), 40, 50, .1);

    /* ===== ÁREA DE PESCA À ESQUERDA ===== */
    for (const [x0, y0, x1, y1, h] of [[420, 1300, 900, 1330, 260], [160, 1520, 520, 1560, 300]]) {
      put(x0, y0, 1, g => poste(g, h, 16, x0), 20, h); put(x1, y1, 1, g => poste(g, h + 10, 16, x1), 20, h);
      add(Math.max(y0, y1) + 1, x0 - 10, Math.min(y0, y1) - h - 20, x1 + 10, Math.max(y0, y1) + 30, g => {
        const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([lerp(x0, x1, t), lerp(y0 - h, y1 - h - 10, t) + Math.sin(t * Math.PI) * 50]); } for (let i = 10; i >= 0; i--) { const t = i / 10; pts.push([lerp(x0, x1, t) + Math.sin(i) * 8, lerp(y0, y1, t) - 30 - Math.sin(t * Math.PI) * 10 + Math.sin(i * 2.3) * 12]); }
        g.fillStyle = SOMB(.22); g.beginPath(); g.ellipse((x0 + x1) / 2 - 200, (y0 + y1) / 2 + 20, (x1 - x0) * .5, 30, 0, 0, TAU); g.fill();
        rede(g, pts, [30, 20, 62], 10, .55);
        for (let i = 1; i < 10; i++) { const t = i / 10; g.save(); g.translate(lerp(x0, x1, t), lerp(y0 - h, y1 - h - 10, t) + Math.sin(t * Math.PI) * 50 + 4); boia(g, 6, i % 2 ? [30, 55, 55] : [10, 50, 45], null, i); g.restore(); }
      });
    }
    // fogueira apagada com chaleira
    put(630, 1470, 1.35, g => { sombraP(g, 50, 20, .3); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; g.save(); g.translate(Math.cos(a) * 46, Math.sin(a) * 14 - 4); pedra(g, 14, 10, [30, 6, 40], i); g.restore(); } ell(g, 0, -4, 36, 10, '#2a2420'); for (let i = 0; i < 5; i++) line(g, -20 + i * 9, -2, 10 - i * 6, -12, '#1a1412', 4); ell(g, 0, -6, 14, 4, 'rgba(200,190,180,.3)'); line(g, -40, -60, 40, -60, '#2a2420', 3); line(g, -40, -60, -46, 0, '#2a2420', 3); line(g, 40, -60, 46, 0, '#2a2420', 3); line(g, 0, -60, 0, -40, '#2a2420', 1.5); box(g, -14, -44, 28, 22, '#2e2a28', 4); ell(g, 0, -44, 14, 3, '#4a4440'); line(g, 12, -36, 22, -40, '#2e2a28', 3); }, 70, 70);
    // caixote-mesa ao lado da fogueira (o cachimbo fica em cima)
    put(745, 1500, 1, g => caixote(g, 100, 72, [28, 14, 38], 61), 80, 90);
    putR(770, 1424, .9, 0, g => { ell(g, 0, 0, 16, 6, '#d8d0c0'); ell(g, 0, -1, 12, 4, '#3a2418'); }, 20, 2);
    putR(700, 1426, .8, -.2, g => { box(g, -16, -5, 32, 10, '#7a2a22', 2); box(g, -14, -4, 10, 8, '#efe4c8'); }, 20, 2);
    put(540, 1490, 1.2, g => { sombraP(g, 30, 30, .3); box(g, -30, -32, 60, 8, '#7a6248'); line(g, -24, -24, -28, 0, '#5a4834', 5); line(g, 24, -24, 28, 0, '#5a4834', 5); line(g, -30, -32, 30, -32, LUZ(.4), 1.5); }, 40, 40);
    put(340, 1400, 1.3, g => { g.rotate(-.05); for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 16 - 20, 0); g.rotate(-.18 + i * .1); remo(g, 230, PAL.mad[i % 5]); g.restore(); } }, 70, 130);
    pilha(960, 1570, 170, 50, 12, 905);
    pilha(260, 1450, 170, 50, 9, 906);
    pilha(560, 1660, 160, 40, 6, 907);
    pilha(1030, 1250, 110, 40, 5, 908);
    for (const [x, y, f, p] of [[700, 1610, 0, 0], [1180, 1580, 1, 1], [420, 1330, 1, 0]]) put(x, y, 2.3 * kD(y), g => gaivota(g, 1, f, p), 40, 50);
    // mastros com bandeirolas
    put(80, 1250, 1, g => poste(g, 360, 14, 1), 20, 360);
    add(1260, 60, 880, 1200, 1100, g => { g.strokeStyle = 'rgba(60,45,35,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(80, 892); g.quadraticCurveTo(300, 1020, 520, 1040); g.stroke(); for (let i = 1; i < 12; i++) { const t = i / 12, x = lerp(80, 520, t), y = 892 + (1040 - 892) * (1 - (1 - t) * (1 - t)) - 4; poly(g, [[x - 8, y], [x + 8, y + 2], [x, y + 18]], C([[8, 45, 45], PAL.creme, [195, 25, 45], [40, 50, 60]][i % 4], 0, .9)); } });
    put(520, 1290, 1, g => poste(g, 250, 14, 2), 20, 250, -5);
    // barquinho encalhado perto da água
    barco(760, 1150, .55, false, [150, 18, 40], [10, 40, 52], 63, 'RX-9');

    /* ===== BARCO ENCALHADO À ESQUERDA (primeiro plano) ===== */
    barco(470, 2000, 1.25, true, [175, 22, 38], [8, 40, 60], 71, 'PX-117');
    add(2002, 160, 1820, 760, 1990, g => { // conteúdo do barco
      rede(g, [[260, 1880], [430, 1900], [520, 1890], [480, 1930], [300, 1930]], [30, 22, 58], 8, .6);
      g.save(); g.translate(380, 1895); boia(g, 12, [10, 50, 46], PAL.creme, 3); g.restore(); g.save(); g.translate(600, 1878); g.rotate(-.1); box(g, -70, -6, 140, 12, '#6e5a42'); line(g, -70, -6, 70, -6, LUZ(.4), 1.5); g.restore();
      g.save(); g.translate(290, 1870); g.rotate(-.5); remo(g, 220, [30, 20, 44]); g.restore();
    });
    // escoras e tralha ao redor do barco
    pilha(110, 2080, 80, 40, 4, 910);
    putR(1000, 2150, 1.6, -.4, g => madeiraDeriva(g, 120, 3), 110);

    /* ===== VARAL, GUARDA-SÓIS E BARCO VIRADO (direita) ===== */
    put(2990, 1460, 1, g => poste(g, 300, 14, 3), 20, 300); put(3460, 1380, 1, g => poste(g, 290, 14, 4), 20, 290); put(3880, 1430, 1, g => poste(g, 280, 14, 5), 20, 290);
    const varal = (x0, y0, x1, y1, n, sd) => add(Math.max(y0, y1) - 280, x0, Math.min(y0, y1) - 20, x1, Math.max(y0, y1) + 120, g => {
      const r = rnd(sd), my = (y0 + y1) / 2 + 40, P = t => [lerp(x0, x1, t), (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * my + t * t * y1];
      g.strokeStyle = '#3a3028'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, my, x1, y1); g.stroke();
      for (let i = 0; i < n; i++) { const t = (i + .5) / n, p = P(t), w = 40 + r() * 34, h = 60 + r() * 70, c = [[8, 40, 52], PAL.creme, [195, 25, 52], [40, 50, 66], [150, 15, 55], [20, 40, 60]][Math.floor(r() * 6)], c2 = [[8, 40, 40], [200, 20, 40], PAL.creme][Math.floor(r() * 3)];
        if (r() < .3) { g.save(); g.translate(p[0], p[1] + 8); peixeSeco(g, 1, [35, 30, 45]); g.restore(); continue; }
        g.fillStyle = SOMB(.15); g.beginPath(); g.ellipse(p[0] - 260, Math.max(y0, y1) + 60 + r() * 20, w * .7, 6, 0, 0, TAU); g.fill();
        g.fillStyle = grad(g, p[0] - w / 2, 0, p[0] + w / 2, 0, [[0, C(c, -14)], [.6, C(c, 0)], [1, C(c, 10)]]); g.beginPath(); g.moveTo(p[0] - w / 2, p[1]); g.lineTo(p[0] + w / 2, p[1] + 1); g.quadraticCurveTo(p[0] + w / 2 + 8, p[1] + h * .5, p[0] + w / 2 - 4, p[1] + h); g.quadraticCurveTo(p[0], p[1] + h + 8, p[0] - w / 2 + 4, p[1] + h - 4); g.quadraticCurveTo(p[0] - w / 2 - 6, p[1] + h * .5, p[0] - w / 2, p[1]); g.fill();
        g.save(); g.clip(); for (let k = 0; k < 3; k++) { g.fillStyle = C(c2, 0, .8); g.fillRect(p[0] - w, p[1] + h * (.2 + k * .25), w * 2, h * .07); } g.restore();
        line(g, p[0] - w / 2 + 4, p[1] - 2, p[0] - w / 2 + 4, p[1] + 6, '#8a6a40', 3); line(g, p[0] + w / 2 - 4, p[1] - 2, p[0] + w / 2 - 4, p[1] + 6, '#8a6a40', 3);
        for (let k = 0; k < 6; k++) line(g, p[0] - w / 2 + 4 + k * w / 6, p[1] + h - 2, p[0] - w / 2 + 4 + k * w / 6, p[1] + h + 4, C(c, -8), 1);
      }
    });
    varal(2990, 1170, 3460, 1100, 7, 1); varal(3460, 1100, 3880, 1160, 6, 2);
    // barco virado
    add(1560, 3200, 1280, 3960, 1600, g => {
      ell(g, 3480, 1550, 340, 30, SOMB(.4)); g.fillStyle = SOMB(.3); g.beginPath(); g.moveTo(3200, 1550); g.lineTo(2900, 1600); g.lineTo(3000, 1530); g.fill();
      g.fillStyle = grad(g, 0, 1380, 0, 1560, [[0, '#c8806a'], [.4, '#9a4a3a'], [1, '#4a2620']]); g.beginPath(); g.moveTo(3230, 1550); g.quadraticCurveTo(3250, 1420, 3480, 1390); g.quadraticCurveTo(3760, 1380, 3900, 1470); g.quadraticCurveTo(3920, 1520, 3880, 1550); g.closePath(); g.fill();
      const r = rnd(88); g.save(); g.clip(); for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(40,15,10,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(3230, 1420 + i * 20); g.quadraticCurveTo(3560, 1380 + i * 22, 3920, 1440 + i * 18); g.stroke(); }
      for (let i = 0; i < 40; i++) { const x = 3240 + r() * 660, y = 1400 + r() * 140; poly(g, [[x, y], [x + 10 + r() * 20, y + r() * 5], [x + 6, y + 5 + r() * 8]], 'rgba(170,150,120,.7)'); }
      g.fillStyle = grad(g, 3230, 0, 3900, 0, [[0, 'rgba(20,10,10,.4)'], [1, 'rgba(255,190,110,.25)']]); g.fillRect(3220, 1370, 700, 190); g.restore();
      line(g, 3250, 1430, 3880, 1450, 'rgba(255,220,160,.4)', 2); line(g, 3260, 1550, 3880, 1550, '#2a1612', 6);
      g.font = 'bold 22px Georgia,serif'; g.fillStyle = 'rgba(235,220,190,.6)'; g.textAlign = 'center'; g.fillText('MARIA DAS DORES', 3600, 1500);
    });
    put(3740, 1436, 1.6, g => gaivota(g, 1, true), 40, 50, 125);
    put(3420, 1400, .7, g => { g.rotate(-.06); line(g, -60, 0, 60, 0, '#5a4a38', 5); }, 60, 20, 151);
    putR(3330, 1404, 1.1, .1, g => corda(g, 22, [36, 30, 55], 5), 40, 156);
    putR(3790, 1420, 1, 0, g => chapeuPalha(g, .9, .2), 40, 140);
    putR(3440, 1396, .9, .3, g => { box(g, -26, -12, 52, 24, '#5a4a38', 3); line(g, -26, -12, 26, -12, LUZ(.4), 1.5); for (let i = 0; i < 3; i++) prego(g, -18 + i * 18, 0); }, 30, 160);
    // guarda-sóis abertos e espreguiçadeiras
    put(3260, 1730, 1.25, g => guardaSol(g, 300, [[8, 45, 48], PAL.creme], true, 4), 200, 320);
    put(3720, 1670, 1.2, g => guardaSol(g, 290, [[195, 30, 42], [40, 45, 70]], true, 5), 200, 310);
    put(3130, 1780, 1.9, g => cadeira(g, [190, 25, 46], PAL.creme, 5), 60, 120);
    put(3590, 1720, 1.8, g => cadeira(g, [8, 40, 48], PAL.creme, 6), 60, 120);
    put(3900, 1745, 1.8, g => cadeira(g, [40, 45, 62], [10, 40, 45], 7), 60, 120);
    putR(3400, 1790, 1.4, .1, g => toalha(g, 160, 70, [195, 30, 48], PAL.creme, 3, 0), 90);
    pilha(3080, 1690, 110, 30, 6, 911);
    pilha(3940, 1640, 60, 30, 4, 912);
    pilha(3500, 1850, 120, 30, 4, 913);
    putR(3810, 1790, 1.3, -.3, g => chapeuPalha(g, 1, 0, '#2a4a5a'), 50);
    pilha(3050, 1420, 60, 30, 3, 914);
    pilha(2960, 1600, 50, 25, 3, 915);

    /* ===== FAIXA DE TRÁS (entre a água e a cabana) ===== */
    barco(3330, 1180, .62, true, [30, 30, 55], [195, 30, 40], 64, 'ZÉ-3');
    put(3620, 1150, .6, g => { line(g, 0, 0, 0, -220, '#3a2e24', 6); line(g, 2, 0, 2, -220, LUZ(.3), 1.5); line(g, -80, -170, 80, -170, '#3a2e24', 4); g.strokeStyle = '#6a5a40'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-80, -170); g.lineTo(-30, 0); g.moveTo(80, -170); g.lineTo(140, 0); g.stroke(); }, 90, 230);
    pilha(3760, 1210, 120, 30, 5, 930);
    pilha(2980, 1230, 60, 20, 3, 931);
    pilha(560, 1110, 120, 30, 5, 932);
    pilha(240, 1170, 100, 30, 4, 933);
    pilha(1150, 1090, 60, 20, 3, 934);
    pilha(2560, 1060, 60, 20, 2, 935);
    for (let i = 0; i < 26; i++) { const x = 2930 + RS0() * 1070, y = 980 + RS0() * 300; if (y < shoreY(x) + 40) continue; put(x, y, kD(y) * 1.4, g => capim(g, 70, i * 7 + 3), 40, 90); }
    for (let i = 0; i < 18; i++) { const x = 60 + RS0() * 1300, y = 1020 + RS0() * 260; if (y < shoreY(x) + 40) continue; put(x, y, kD(y) * 1.4, g => capim(g, 70, i * 11 + 5), 40, 90); }
    for (const [x, y] of [[3150, 1080], [3880, 1090], [420, 1060], [980, 1040]]) { put(x, y, kD(y), g => poste(g, 200, 16, x), 30, 220); put(x + 4, y - 200 * kD(y), kD(y) * 2.2, g => gaivota(g, 1, x % 2), 40, 50, 200 * kD(y) + .5); }

    /* ===== ESPREGUIÇADEIRA GRANDE (primeiro plano, direita) ===== */
    add(2380, 3000, 1780, 4000, 2400, g => {
      g.fillStyle = grad(g, 3700, 0, 2900, 0, [[0, SOMB(.4)], [1, SOMB(0)]]); g.beginPath(); g.moveTo(3900, 2300); g.lineTo(3200, 2400); g.lineTo(2950, 2360); g.lineTo(3500, 2150); g.fill();
      const mad = '#6e4e30', mad2 = '#9a7048';
      trac(g, () => { g.moveTo(3330, 2400); g.lineTo(3620, 1830); }, mad2, 16, '#2a1a10'); trac(g, () => { g.moveTo(3960, 2400); g.lineTo(4040, 1900); }, mad, 16, '#2a1a10');
      g.fillStyle = grad(g, 3400, 1900, 3900, 2300, [[0, '#a8483a'], [1, '#c86a4e']]); g.beginPath(); g.moveTo(3610, 1850); g.lineTo(4030, 1920); g.quadraticCurveTo(3960, 2160, 3990, 2330); g.lineTo(3450, 2260); g.quadraticCurveTo(3540, 2050, 3610, 1850); g.fill();
      g.save(); g.clip(); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(235,220,190,.92)' : 'rgba(40,70,90,.85)'; g.beginPath(); g.moveTo(3560 + i * 60, 1820); g.lineTo(3590 + i * 60, 1820); g.lineTo(3500 + i * 60, 2350); g.lineTo(3470 + i * 60, 2350); g.fill(); }
      g.fillStyle = grad(g, 3450, 0, 4000, 0, [[0, 'rgba(20,10,10,.4)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(255,190,110,.3)']]); g.fillRect(3400, 1800, 700, 600);
      for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(30,15,10,.18)'; g.lineWidth = 6; g.beginPath(); g.moveTo(3520 + i * 10, 1950 + i * 50); g.quadraticCurveTo(3760, 2000 + i * 55, 4000, 1980 + i * 60); g.stroke(); }
      g.restore();
      trac(g, () => { g.moveTo(3600, 1850); g.lineTo(4040, 1918); }, mad2, 14, '#2a1a10'); trac(g, () => { g.moveTo(3440, 2264); g.lineTo(4000, 2336); }, mad2, 14, '#2a1a10');
      trac(g, () => { g.moveTo(3240, 2400); g.lineTo(3520, 2150); g.lineTo(3880, 2190); }, mad, 13, '#2a1a10');
      line(g, 3604, 1846, 4040, 1912, LUZ(.55), 3); line(g, 3446, 2258, 4000, 2328, LUZ(.45), 3);
      for (const [x, y] of [[3615, 1852], [3450, 2262], [3520, 2150]]) ell(g, x, y, 5, 5, '#c8a060');
    });
    // toalha pendurada na espreguiçadeira e binóculo (item) no braço
    add(2390, 3540, 1800, 3800, 2120, g => { g.fillStyle = grad(g, 3560, 0, 3700, 0, [[0, '#6a7a6a'], [1, '#aab49a']]); g.beginPath(); g.moveTo(3590, 1860); g.lineTo(3720, 1878); g.quadraticCurveTo(3700, 1980, 3730, 2080); g.lineTo(3620, 2060); g.quadraticCurveTo(3600, 1960, 3590, 1860); g.fill(); for (let i = 0; i < 4; i++) line(g, 3596 + i * 2, 1900 + i * 40, 3714 + i * 2, 1918 + i * 40, 'rgba(240,230,200,.7)', 6); g.strokeStyle = 'rgba(20,20,15,.4)'; g.lineWidth = 1.5; g.stroke(); });

    /* ===== PRIMEIRO PLANO: toalha central, caixa de pesca, cesto de conchas ===== */
    const em = (x, y, s, fn) => g => { g.translate(x, y); g.scale(s, s); g.translate(-x, -y); fn(g); };
    putR(2080, 2200, 1.5, -.08, g => toalha(g, 420, 170, [40, 40, 70], [8, 45, 45], 9, 0), 340, -40);
    putR(1900, 2170, 1.6, .3, g => { ell(g, -10, 6, 40, 10, SOMB(.3)); box(g, -34, -24, 68, 48, '#5a2a22', 3); box(g, -30, -21, 60, 42, '#efe4c8', 2); for (let i = 0; i < 6; i++) line(g, -24, -14 + i * 6, 22, -14 + i * 6, 'rgba(60,40,20,.35)', 1); line(g, 0, -21, 0, 21, 'rgba(60,30,20,.5)', 1.5); }, 50, 2);
    put(2330, 2205, 1.6, g => { sombraP(g, 14, 60, .35); g.fillStyle = grad(g, -14, 0, 14, 0, [[0, '#3a4a3a'], [.7, '#6a8a6a'], [1, '#8aa88a']]); g.fillRect(-14, -64, 28, 64); box(g, -15, -76, 30, 14, '#2a2a2a', 3); line(g, 11, -60, 11, -6, LUZ(.5), 2); }, 30, 80);
    putR(2260, 2250, 1.6, .5, g => { ell(g, 0, 0, 22, 9, '#e8e2d4'); ell(g, 0, -2, 18, 6, '#5a3a22'); g.strokeStyle = '#e8e2d4'; g.lineWidth = 3; g.beginPath(); g.arc(22, 0, 6, -1.4, 1.4); g.stroke(); }, 30, 3);
    putR(1870, 2290, 1.5, -.2, g => chapeuPalha(g, 1.3, 0, '#3a2a22'), 60, 3);
    putR(2010, 2120, 1.5, .2, g => { ell(g, -6, 4, 24, 7, SOMB(.3)); box(g, -24, -14, 48, 26, '#3a3632', 4); box(g, -20, -10, 22, 18, '#5a5248', 2); for (let i = 0; i < 4; i++) ell(g, 12, -8 + i * 5, 6, 1.5, '#2a2622'); line(g, 18, -14, 26, -34, '#888', 1.5); }, 40, 3);
    putR(2200, 2120, 1.4, -.6, g => { box(g, -20, -8, 40, 16, '#c9a878', 6); box(g, -20, -8, 12, 16, '#e8d8b8', 6); }, 30, 2);
    // caixa de pesca aberta (esconde o anzol) — ampliada
    add(2112, 860, 1890, 1300, 2180, em(1065, 2040, 1.5, g => {
      ell(g, 1020, 2120, 150, 22, SOMB(.4));
      g.fillStyle = grad(g, 940, 0, 1200, 0, [[0, '#3e4e3a'], [.7, '#5e7458'], [1, '#7a926e']]); g.fillRect(950, 2040, 230, 72); box(g, 950, 2040, 230, 6, LUZ(.25));
      poly(g, [[950, 2040], [1180, 2040], [1200, 1990], [970, 1990]], '#2a2a22');
      for (let i = 0; i < 5; i++) { const x = 975 + i * 44; box(g, x, 1996, 38, 40, '#1e1e18'); line(g, x, 2036, x + 38, 2036, 'rgba(255,220,160,.2)', 1); }
      const r = rnd(123); for (let i = 0; i < 40; i++) { const x = 980 + r() * 200, y = 2000 + r() * 34, t = r(); if (t < .25) ell(g, x, y, 4, 2.5, C([r() * 360, 40, 50], 0)); else if (t < .55) { g.strokeStyle = '#b0aca0'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 2 + r() * 2, 0, Math.PI); g.stroke(); line(g, x + 3, y, x + 3, y - 6, '#b0aca0', 1); } else if (t < .75) ell(g, x, y, 2, 2, '#6a6a6a'); else { box(g, x - 4, y - 2, 8, 4, C([r() * 360, 50, 45], 0), 1); } }
      g.fillStyle = grad(g, 940, 0, 1200, 0, [[0, '#384634'], [1, '#6a8460']]); g.beginPath(); g.moveTo(950, 1990); g.lineTo(1180, 1990); g.lineTo(1160, 1960); g.lineTo(970, 1960); g.fill();
      box(g, 1040, 2060, 50, 12, '#2a2a22', 3); box(g, 1058, 2064, 14, 6, '#b8a070');
      g.strokeStyle = 'rgba(15,20,12,.8)'; g.lineWidth = 2; g.strokeRect(950, 2040, 230, 72);
    }));
    // anzóis-isca soltos (decoys) perto da caixa
    for (const [x, y, a] of [[1240, 2140, .4], [1180, 2185, -.8], [870, 2160, 1.2]]) putR(x, y, .5, a, g => { g.strokeStyle = '#a8a49a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 10); g.quadraticCurveTo(0, 20, -10, 14); g.stroke(); ell(g, 0, -24, 5, 3, '#c04030'); }, 30, 2);
    // varas de pescar deitadas
    add(2150, 700, 1980, 1700, 2260, g => { for (let i = 0; i < 3; i++) { line(g, 700 + i * 30, 2210 + i * 12, 1560 - i * 40, 2040 + i * 20, '#3a2c20', 6 - i); ell(g, 780 + i * 30, 2196 + i * 12, 14, 11, '#6a6a6a'); } g.strokeStyle = 'rgba(230,220,200,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(1560, 2040); g.quadraticCurveTo(1650, 2120, 1680, 2240); g.stroke(); });
    // cesto com conchas (esconde o búzio)
    put(560, 2300, 1.8, g => cesto(g, 110, 60, 5), 120, 120);
    add(2300, 420, 2140, 900, 2340, g => { const r = rnd(44); for (let i = 0; i < 70; i++) { const sp = i > 30, x = sp ? 640 + r() * 220 : 480 + r() * 160, y = sp ? 2200 + r() * 110 : 2186 + r() * 22, t = r(); g.save(); g.translate(x, y); g.rotate(r() * 6); if (t < .35) vieira(g, 1.5 + r() * .8, [25 + r() * 20, 40, 60 + r() * 15]); else if (t < .6) caramujo(g, 1.6 + r() * 1, [30, 30, 60]); else if (t < .8) berbigao(g, 1.4 + r() * .6, [30, 25, 70]); else mexilhao(g, 1.5, r() * 3); g.restore(); } });
    putR(200, 2300, 1.4, .1, g => { for (let i = 0; i < 18; i++) { g.strokeStyle = i % 2 ? '#4a3a32' : '#6a4a34'; g.lineWidth = 5; g.beginPath(); g.ellipse(i * 22 - 190, Math.sin(i * .7) * 14, 13, i % 2 ? 4 : 9, 0, 0, TAU); g.stroke(); } }, 200);
    put(300, 2420, 1.8, g => caixote(g, 120, 80, [28, 12, 38], 91, 'BACALHAU'), 90, 100);
    putR(1290, 2350, 1.6, .3, g => boia(g, 26, PAL.vermelho, PAL.creme, 12), 40);
    putR(1380, 2390, 1.4, -.2, g => boia(g, 20, [30, 55, 50], null, 13), 30);
    put(1720, 2420, 1.8, g => balde(g, 26, [200, 18, 45], 14), 40, 50);
    putR(2600, 2330, 1.8, .2, g => madeiraDeriva(g, 260, 7), 200);
    pilha(2700, 2300, 150, 60, 5, 916, 0, 1.05);
    pilha(3020, 2120, 80, 40, 3, 917);
    pilha(1430, 2215, 50, 20, 2, 918);
    pilha(1650, 1820, 140, 40, 5, 919);
    pilha(2350, 1820, 140, 40, 5, 920);
    pilha(2050, 1950, 60, 20, 2, 921, [.6, .5]);
    pilha(1240, 1860, 130, 40, 5, 922); pilha(1900, 1850, 90, 30, 3, 923, [.45, .5, .6, .75, .77]); pilha(2900, 1910, 120, 40, 5, 924);
    pilha(3300, 1990, 90, 30, 3, 925); pilha(150, 1800, 100, 40, 4, 926); pilha(2500, 2060, 100, 40, 4, 927); pilha(3150, 2330, 90, 30, 3, 928);
    pilha(1580, 1700, 70, 20, 3, 929, [.45, .5, .6, .75]); pilha(2620, 1840, 70, 20, 3, 936);
    putR(2780, 2190, 1.6, -.2, g => corda(g, 34, [36, 30, 50], 7), 80);

    /* ===== DETALHES ESPALHADOS NA AREIA ===== */
    const RS = rnd(555);
    for (let i = 0; i < 1400; i++) { const x = RS() * 4000, y = 960 + Math.pow(RS(), .9) * 1440; if (y < shoreY(x) + 20 || !livre(x, y)) continue; const k = kD(y), sd = Math.floor(RS() * 1e6), t = RS();
      if (t < .3) add(y - 30, x - 40 * k, y - 8, x + 40 * k, y + 8, g => { const r = rnd(sd); for (let j = 0; j < 4; j++) { const yy = y + j * 5 * k; g.strokeStyle = 'rgba(80,45,20,.25)'; g.lineWidth = 1.6 * k; g.beginPath(); g.moveTo(x - 36 * k, yy); g.quadraticCurveTo(x, yy - 5 * k + r() * 3, x + 36 * k, yy); g.stroke(); g.strokeStyle = 'rgba(255,220,160,.22)'; g.lineWidth = 1 * k; g.beginPath(); g.moveTo(x - 34 * k, yy - 1.5); g.quadraticCurveTo(x, yy - 6.5 * k, x + 34 * k, yy - 1.5); g.stroke(); } });
      else if (t < .45) add(y, x - 14, y - 10, x + 14, y + 8, g => { g.translate(x, y); vieira(g, k * (.8 + (sd % 7) * .08), [25 + sd % 20, 32, 46 + sd % 20]); });
      else if (t < .55) add(y, x - 14, y - 10, x + 14, y + 8, g => { g.translate(x, y); caramujo(g, k * 1.2, [30, 30, 55 + sd % 20]); });
      else if (t < .62) add(y, x - 14, y - 10, x + 14, y + 8, g => { g.translate(x, y); berbigao(g, k, [30, 25, 62 + sd % 15]); });
      else if (t < .7) add(y, x - 14, y - 10, x + 14, y + 8, g => { g.translate(x, y); mexilhao(g, k, sd % 6); });
      else if (t < .8) add(y, x - 40, y - 20, x + 24, y + 10, g => { g.translate(x, y); pedra(g, (8 + sd % 14) * k, (5 + sd % 8) * k, [28 + sd % 20, 8 + sd % 10, 30 + sd % 25], sd); });
      else if (t < .86) add(y, x - 30, y - 12, x + 30, y + 12, g => { g.translate(x, y); alga(g, k, sd); });
      else if (t < .92) add(y - 20, x - 30, y - 30, x + 30, y + 30, g => { const r = rnd(sd), a = r() * TAU; for (let j = 0; j < 4; j++) { const px = x + Math.cos(a) * j * 26 * k + (j % 2 ? 6 : -6) * k, py = y + Math.sin(a) * j * 12 * k; g.save(); g.translate(px, py); pegada(g, k, a + Math.PI / 2); g.restore(); } });
      else if (t < .95) add(y, x - 14, y - 10, x + 14, y + 8, g => { g.translate(x, y); tampinha(g, k, [sd % 360, 40, 45]); });
      else add(y, x - 80, y - 30, x + 80, y + 14, g => { g.translate(x, y); g.rotate((sd % 10 - 5) * .1); madeiraDeriva(g, (50 + sd % 80) * k, sd); });
    }
    // miudezas de tralha caídas na areia
    for (let i = 0; i < 380; i++) { const x = RS() * 4000, y = 1000 + Math.pow(RS(), .8) * 1400; if (y < shoreY(x) + 30 || !livre(x, y)) continue; const k = kD(y), t = RS(), a = RS() * 6, sd = i * 17 + 5, cc = [RS() * 360 | 0, 20 + RS() * 20, 35 + RS() * 20];
      if (t < .2) putR(x, y, k * 1.2, a, g => lata(g, 1, cc, true), 20);
      else if (t < .35) putR(x, y, k * 1.1, a, g => { const r = rnd(sd); ell(g, -4, 4, 26, 6, SOMB(.25)); trac(g, () => { g.moveTo(-26, 0); for (let j = 1; j < 6; j++) g.lineTo(-26 + j * 11, (r() - .5) * 12); }, '#b09a6a', 3, 'rgba(60,40,20,.7)'); }, 40);
      else if (t < .5) putR(x, y, k, a * .2, g => { const r = rnd(sd), L = 50 + r() * 60; ell(g, -10, 6, L * .6, 6, SOMB(.3)); poly(g, [[-L / 2, -5], [L / 2, -6], [L / 2 - 6, 3], [L * .1, 5], [-L / 2 + 4, 4]], '#8a7660', 'rgba(30,20,10,.7)', 1.2); line(g, -L / 2 + 3, -3, L / 2 - 3, -4, LUZ(.35), 1.2); prego(g, -L / 2 + 8, 0); }, 80);
      else if (t < .62) putR(x, y, k * .9, a, g => garrafa(g, .8, [[140, 30, 30], [30, 50, 35], [190, 20, 45], [40, 40, 50]][sd % 4]), 30);
      else if (t < .75) putR(x, y, k * 1.2, 0, g => tampinha(g, 1, cc), 10);
      else if (t < .87) putR(x, y, k * 1.1, a, g => { ell(g, 0, 0, 22, 7, SOMB(.2)); g.save(); g.scale(1, .5); rede(g, [[-22, -10], [8, -16], [24, 4], [0, 14], [-20, 8]], [30, 20, 55], 6, .5); g.restore(); }, 40);
      else putR(x, y, k * 1.3, 0, g => boia(g, 8, [[10, 50, 44], [30, 55, 52], [40, 25, 70]][sd % 3], null, sd), 14);
    }
    // pedras grandes, capim e caranguejos
    for (let i = 0; i < 40; i++) { const x = RS() * 4000, y = 1000 + RS() * 1380; if (!livre(x, y) || y < shoreY(x) + 30) continue; const k = kD(y), sd = i * 31;
      put(x, y, k, g => pedra(g, 24 + sd % 30, 16 + sd % 14, [30 + sd % 15, 10, 32 + sd % 18], sd), 60, 40); }
    for (const [x, y] of [[1120, 1300], [1060, 1340], [2950, 1340], [3020, 1300], [3150, 1250], [80, 1100], [180, 1140], [2460, 1560], [1400, 1580], [600, 1700], [2700, 1700], [1800, 1700], [3960, 1260], [3700, 1240], [1300, 1720]]) put(x, y, kD(y), g => capim(g, 70, x + y), 40, 80);
    for (const [x, y, c] of [[1340, 1760, [12, 55, 45]], [2560, 1760, [18, 55, 42]], [3120, 2050, [8, 50, 44]], [900, 1720, [15, 50, 40]], [2860, 1060, [12, 55, 45]], [1760, 1880, [10, 55, 42]], [3940, 2010, [16, 55, 45]], [280, 1700, [12, 50, 42]], [2400, 2340, [12, 55, 45]]]) putR(x, y, kD(y) * 1.4, (x % 7) * .2, g => caranguejo(g, 1, [c[0] + 8, 34, 40]), 30);
    for (const [x, y, f, p] of [[1460, 1620, 0, 0], [2620, 1580, 1, 1], [3300, 1990, 0, 1], [1880, 1180, 0, 0], [180, 1160, 1, 0], [2200, 1000, 0, 1], [1500, 1000, 1, 0], [3640, 1040, 0, 0]]) put(x, y, kD(y) * 2.3, g => gaivota(g, 1, f, p), 30, 40);
    // lixo de maré junto à água
    for (let i = 0; i < 60; i++) { const x = RS() * 4000, y = shoreY(x) + 18 + RS() * 50, sd = i * 13, t = RS(); if (!livre(x, y)) continue;
      if (t < .4) putR(x, y, kD(y), RS() * 3, g => alga(g, 1.3, sd), 40); else if (t < .6) putR(x, y, kD(y), RS() * 3, g => madeiraDeriva(g, 60 + sd % 50, sd), 50); else if (t < .75) putR(x, y, kD(y) * .9, 1.3 + RS(), g => garrafa(g, .8, [[140, 30, 30], [30, 50, 35], [190, 20, 45]][i % 3]), 30); else putR(x, y, kD(y), 0, g => vieira(g, 1.3, [30, 40, 70]), 20); }
    // decoys extras: garrafas e chapéus espalhados
    for (const [x, y, r] of [[2880, 2060, 1.4], [760, 1700, -1.2], [3120, 1520, .3], [1430, 2180, 1.5], [2520, 1030, 1.2]]) putR(x, y, kD(y), r, g => garrafa(g, 1, [[140, 30, 30], [30, 50, 35]][Math.abs(x) % 2]), 30);
    for (const [x, y, r] of [[1280, 1630, .2], [3020, 2280, -.1]]) putR(x, y, kD(y), r, g => chapeuPalha(g, 1, 0), 40);
    // tocos/cercas de duna
    for (let i = 0; i < 16; i++) { const x = 2950 + i * 66, y = 1260 - i * 6 + Math.sin(i) * 8; put(x, y, .7, g => { g.fillStyle = grad(g, -5, 0, 5, 0, [[0, '#4a3c30'], [1, '#9a8468']]); g.fillRect(-5, -70 - (i % 3) * 6, 10, 70 + (i % 3) * 6); }, 10, 80); }
    add(1250, 2950, 1140, 4000, 1270, g => { g.strokeStyle = 'rgba(70,55,40,.8)'; g.lineWidth = 1.5; for (const dy of [-34, -14]) { g.beginPath(); for (let i = 0; i < 16; i++) { const x = 2950 + i * 66, y = 1260 - i * 6 + Math.sin(i) * 8; g.lineTo(x, y + dy * .7 - 20); } g.stroke(); } });
    CENARIOS.cabana.nPecas = props.length; CENARIOS.cabana.tMontar = performance.now() - t0;
  },
  pos(g, x0, y0, x1, y1) {
    // luz quente da direita e penumbra fria à esquerda
    g.fillStyle = grad(g, 0, 0, 4000, 0, [[0, 'rgba(30,18,40,.28)'], [.45, 'rgba(0,0,0,0)'], [.85, 'rgba(255,170,80,.06)'], [1, 'rgba(255,170,80,.14)']]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = grad(g, 0, 1700, 0, 2400, [[0, 'rgba(20,10,5,0)'], [1, 'rgba(20,10,5,.3)']]); if (y1 > 1700) g.fillRect(x0, Math.max(y0, 1700), x1 - x0, y1 - Math.max(y0, 1700));
    if (x1 > 2800 && y0 < 1400) luz(g, SOLX, SOLY, 1100, 'rgba(255,200,120,', .12);
    // névoa quente ao fundo (perspectiva atmosférica)
    if (y0 < 1250 && y1 > HZ) { g.fillStyle = grad(g, 0, HZ, 0, 1250, [[0, 'rgba(255,185,125,.2)'], [1, 'rgba(255,185,125,0)']]); g.fillRect(x0, Math.max(y0, HZ), x1 - x0, Math.min(y1, 1250) - Math.max(y0, HZ)); }
    // fachos de luz rasante vindos do sol
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [ya, yb, a] of [[700, 1060, .05], [1250, 1500, .04], [1750, 1950, .035]]) { g.fillStyle = grad(g, 4000, 0, 600, 0, [[0, 'rgba(255,170,90,' + a + ')'], [1, 'rgba(255,170,90,0)']]); g.beginPath(); g.moveTo(4000, SOLY); g.lineTo(0, ya); g.lineTo(0, yb); g.closePath(); g.fill(); }
    g.restore();
  },
  dinamico(g, t, x0, y0, x1, y1) {
    // brilhos do sol na água e poeira dourada no ar
    if (y0 < 960 && x1 > 2900) for (let i = 0; i < 60; i++) { const k = i * 97.31, y = HZ + 6 + (k % 330), x = SOLX - (y - HZ) * .25 + Math.sin(k) * (20 + (y - HZ) * 1.1), a = Math.max(0, Math.sin(t * 2.2 + k)); if (y > shoreY(x) - 14 || a < .4) continue; g.fillStyle = 'rgba(255,240,200,' + (a * .8).toFixed(2) + ')'; g.fillRect(x - 3 - (y - HZ) * .02, y, 6 + (y - HZ) * .04, 1.6); }
    for (let i = 0; i < 40; i++) { const k = i * 53.7, x = (k * 41 + t * (8 + i % 5)) % 4000, y = 700 + (k * 13.3 % 1500) + Math.sin(t * .7 + i) * 18; if (x < x0 || x > x1 || y < y0 || y > y1) continue; g.fillStyle = 'rgba(255,220,160,' + (.25 + .2 * Math.sin(t * 1.3 + i)).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); }
  }
};
