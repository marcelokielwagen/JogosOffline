/* ====================================================================
   SÓTÃO DO COLECIONADOR — sótão de madeira na penumbra, lampiões e uma
   grande janela em arco com vista para o mar ao entardecer.
   Convenção de z: z = y da base do objeto (chão ou prateleira). Coisas em
   cima de móveis usam o z do móvel + um passo pequeno. Pendurados no
   teto (lampiões, gaiola): z 1550. Estrutura do fundo: z < 60.
   ==================================================================== */
const WD = 4000, HT = 2400, CHAO = 1560, JX = 2300, JY = 780, JR = 450, JB = 1250;
const CHAMAS = [], LUZES = [];
let LD = 1; // lado de onde vem a luz (1 = da direita), ajustado por peça

/* ---------- cores ---------- */
const _tons = new Map();
function tom(hex, k) {
  const key = hex + k; let v = _tons.get(key); if (v) return v;
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255;
  if (k > 0) { r += (255 - r) * k; gg += (232 - gg) * k; b += (190 - b) * k; } else { r *= 1 + k; gg *= 1 + k; b *= 1 + k; }
  v = `rgb(${Math.max(0, r) | 0},${Math.max(0, gg) | 0},${Math.max(0, b) | 0})`; _tons.set(key, v); return v;
}
/* gradiente "cilíndrico" (luz de um lado) */
function cil(g, x0, x1, c, l) {
  return grad(g, x0, 0, x1, 0, l > 0 ? [[0, tom(c, -.6)], [.5, c], [.78, tom(c, .32)], [1, tom(c, -.25)]] : [[0, tom(c, -.25)], [.22, tom(c, .32)], [.5, c], [1, tom(c, -.6)]]);
}
const vgr = (g, y0, y1, c) => grad(g, 0, y0, 0, y1, [[0, tom(c, .18)], [.4, c], [1, tom(c, -.5)]]);
const LATAO = '#b8862f', MADEIRA = '#4a2c18', MOGNO = '#4a1e14', VINHO = '#6e1f24', VERDE = '#1f4a35';

/* registra uma peça: base em (x,y), escala s, rotação rot, tamanho natural w x h (base no meio embaixo) */
function peca(z, x, y, s, rot, w, h, fn, semSombra) {
  const r = Math.max(w, h) * s + 8;
  const b = rot ? [x - r, y - r, x + r, y + r] : [x - w * s / 2 - 8, y - h * s - 8, x + w * s / 2 + 8, y + 10];
  add(z, b[0], b[1], b[2], b[3], g => {
    LD = x < JX ? 1 : -1; g.translate(x, y); if (rot) g.rotate(rot); if (s !== 1) g.scale(s, s);
    if (!semSombra) ell(g, LD * -4, 0, w * .48, 3.5, 'rgba(0,0,0,.38)');
    fn(g);
  });
}

/* ====================================================================
   BIBLIOTECA DE BUGIGANGAS — G.nome(R) => { w, h, d(g), fl? }
   desenho com a base no (0,0), crescendo para cima (y negativo)
   ==================================================================== */
const PAL_LIV = ['#5a1e1e', '#6e2626', '#1f3d2c', '#2b4a36', '#3b2a1c', '#4f3520', '#6b4a2a', '#2a3438', '#5c4a2e', '#7a5a32', '#3a1d24', '#2d2a22', '#8a6a3a', '#4a1a1a', '#1e2e26', '#6a3a1a'];
const VIDROS = ['#2f6b4c', '#1f4a35', '#7a4a1c', '#5a2a1a', '#2c4a52', '#4d5a2a', '#3a5a3a'];
const CERAM = ['#d6c8a8', '#8e3a2c', '#3f5f4f', '#a8743a', '#5a4632', '#c9b48a', '#6e2a2e', '#2f4a44'];
const LIQ = ['#3f8a5a', '#a8402a', '#c88a2a', '#6a2a4a', '#2a6a7a', '#8aa040', '#b86a2a'];
const esc = (a, R) => a[R() * a.length | 0];

function livroPe(g, w, h, c, v) {
  const x = -w / 2;
  g.fillStyle = cil(g, x, x + w, c, LD); g.fillRect(x, -h, w, h);
  const ou = v < .5 ? '#c49a4a' : '#9c7a3c';
  g.fillStyle = ou;
  if (v < .8) { g.fillRect(x, -h + h * .07, w, 2); g.fillRect(x, -h + h * .1, w, 1); g.fillRect(x, -h * .1, w, 2); g.fillRect(x, -h * .13, w, 1); }
  if (v > .25) { g.fillStyle = tom(c, -.45); g.fillRect(x + 2, -h * .68, w - 4, h * .16); g.fillStyle = ou; g.fillRect(x + 4, -h * .63, w - 8, 1.4); g.fillRect(x + 5, -h * .58, w - 10, 1.2); }
  if (v > .6) { g.fillStyle = tom(c, -.5); for (const f of [.3, .45, .82]) g.fillRect(x, -h * f, w, 3); g.fillStyle = 'rgba(255,220,160,.2)'; for (const f of [.3, .45, .82]) g.fillRect(x, -h * f, w, 1); }
  g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x + w - 1, -h, 1, h); g.fillRect(x, -h, w, 1.5);
  g.fillStyle = 'rgba(255,230,190,.1)'; g.fillRect(x, -h, w, h * .05);
}
function pilha(g, L) { // livros deitados, de baixo para cima
  let y = 0;
  for (const b of L) {
    const x = -b.w / 2 + (b.o || 0);
    if (b.p) {
      box(g, x, y - b.t, b.w, b.t, tom(b.c, -.15));
      g.fillStyle = grad(g, 0, y - b.t + 2, 0, y - 2, [[0, '#e2d2ae'], [1, '#a8936c']]); g.fillRect(x + 3, y - b.t + 2.5, b.w - 4, b.t - 5);
      g.fillStyle = 'rgba(110,85,55,.35)'; for (let k = y - b.t + 4; k < y - 3; k += 2.2) g.fillRect(x + 3, k, b.w - 4, .6);
    } else {
      g.fillStyle = grad(g, 0, y - b.t, 0, y, [[0, tom(b.c, .2)], [.5, b.c], [1, tom(b.c, -.5)]]); g.fillRect(x, y - b.t, b.w, b.t);
      g.fillStyle = '#b8903f'; g.fillRect(x + b.w * .1, y - b.t, 2, b.t); g.fillRect(x + b.w * .9, y - b.t, 2, b.t); g.fillRect(x + b.w * .38, y - b.t * .6, b.w * .24, 1.5);
    }
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, y - 1, b.w, 1.2);
    y -= b.t;
  }
}
const G = {};
G.jarro = R => { const c = esc(CERAM, R); return { w: 84, h: 110, d: g => {
  g.beginPath(); g.moveTo(-13, -108); g.quadraticCurveTo(-12, -88, -30, -68); g.quadraticCurveTo(-46, -38, -26, -4); g.lineTo(-20, 0); g.lineTo(20, 0); g.lineTo(26, -4); g.quadraticCurveTo(46, -38, 30, -68); g.quadraticCurveTo(12, -88, 13, -108); g.closePath();
  g.fillStyle = cil(g, -40, 40, c, LD); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.3; g.stroke();
  g.strokeStyle = tom(c, -.35); g.lineWidth = 6; g.beginPath(); g.moveTo(13, -96); g.bezierCurveTo(52, -98, 52, -50, 33, -36); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 3; for (const y of [-62, -55, -20]) { g.beginPath(); g.moveTo(-37, y); g.quadraticCurveTo(0, y + 6, 37, y); g.stroke(); }
  ell(g, 0, -108, 14, 4, tom(c, -.55)); ell(g, 0, -107, 10, 2.5, '#1a120c');
  g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(LD * 22, -70); g.quadraticCurveTo(LD * 34, -44, LD * 22, -16); g.stroke();
} }; };
G.frasco = R => { const l = esc(LIQ, R), nv = .3 + R() * .5; return { w: 66, h: 106, d: g => {
  g.save(); g.beginPath(); g.arc(0, -32, 31, 0, TAU); g.rect(-8, -98, 16, 44); g.clip();
  g.fillStyle = 'rgba(150,180,165,.2)'; g.fillRect(-32, -100, 64, 100);
  const ny = -2 - 60 * nv; g.fillStyle = grad(g, 0, ny, 0, 0, [[0, tom(l, .15)], [1, tom(l, -.55)]]); g.fillRect(-32, ny, 64, -ny);
  g.restore();
  ell(g, 0, ny, Math.sqrt(Math.max(0, 961 - (ny + 32) * (ny + 32))) * .96, 2.5, tom(l, .35));
  g.strokeStyle = 'rgba(220,235,225,.5)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, -32, 31, -Math.PI / 2 + .27, Math.PI * 1.5 - .27); g.stroke();
  line(g, -8, -60, -8, -97, 'rgba(220,235,225,.5)', 1.3); line(g, 8, -60, 8, -97, 'rgba(220,235,225,.5)', 1.3);
  box(g, -9, -106, 18, 11, '#7a5a3a', 2);
  g.strokeStyle = 'rgba(255,255,240,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(0, -32, 24, LD > 0 ? -1.1 : -2.6, LD > 0 ? -.4 : -1.9); g.stroke();
} }; };
G.garrafa = R => { const c = esc(VIDROS, R), lab = R() < .55, h = 100 + R() * 45, lr = R(); return { w: 38, h: h + 6, d: g => {
  g.beginPath(); g.moveTo(-17, -3); g.lineTo(-17, -h * .62); g.quadraticCurveTo(-17, -h * .8, -6, -h * .85); g.lineTo(-6, -h); g.lineTo(6, -h); g.lineTo(6, -h * .85); g.quadraticCurveTo(17, -h * .8, 17, -h * .62); g.lineTo(17, -3); g.quadraticCurveTo(17, 0, 13, 0); g.lineTo(-13, 0); g.quadraticCurveTo(-17, 0, -17, -3); g.closePath();
  g.fillStyle = cil(g, -18, 18, c, LD); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1; g.stroke();
  if (lab) { box(g, -15, -h * .5, 30, h * .26, '#c9b386'); line(g, -10, -h * .42, 10, -h * .42, 'rgba(70,40,20,.6)', 1.2); line(g, -8, -h * .34, 8, -h * .34, 'rgba(70,40,20,.5)', 1); }
  box(g, -7, -h - 6, 14, 8, lr < .5 ? '#6e1f24' : '#7a5a3a', 2);
  line(g, LD * 10, -h * .66, LD * 10, -6, 'rgba(255,250,230,.4)', 2.4); line(g, LD * 3, -h * .97, LD * 3, -h * .83, 'rgba(255,250,230,.35)', 1.5);
} }; };
G.pote = R => { const c = esc(['#d8ccb0', '#c9b48a', '#8aa39a', '#3f5f4f', '#e0d6c0', '#6e2a2e'], R), w = 48 + R() * 22, h = 56 + R() * 30; return { w: w + 6, h: h + 22, d: g => {
  box(g, -w / 2, -h, w, h, cil(g, -w / 2, w / 2, c, LD), 6);
  box(g, -w / 2 - 3, -h - 6, w + 6, 8, cil(g, -w / 2, w / 2, tom(c, -.15), LD), 3);
  g.beginPath(); g.ellipse(0, -h - 6, w * .36, 13, 0, Math.PI, TAU); g.fillStyle = cil(g, -w / 2, w / 2, c, LD); g.fill(); ell(g, 0, -h - 19, 5, 4, tom(c, -.25));
  box(g, -w * .34, -h * .62, w * .68, h * .34, '#e2d2aa', 2); g.strokeStyle = 'rgba(60,30,20,.6)'; g.lineWidth = 1; g.strokeRect(-w * .3, -h * .58, w * .6, h * .26);
  line(g, -w * .2, -h * .47, w * .2, -h * .47, 'rgba(60,30,20,.7)', 1.4); line(g, -w * .14, -h * .4, w * .14, -h * .4, 'rgba(60,30,20,.5)', 1);
  g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.strokeRect(-w / 2, -h, w, h);
} }; };
G.relogio = R => { const c = esc(['#4a2a18', '#3a2214', '#5a3a22', '#2a1a10'], R), hr = R() * TAU, mn = R() * TAU; return { w: 94, h: 118, d: g => {
  box(g, -46, -12, 92, 12, cil(g, -46, 46, tom(c, -.1), LD), 3);
  g.beginPath(); g.moveTo(-38, -12); g.lineTo(-38, -72); g.arc(0, -72, 38, Math.PI, TAU); g.lineTo(38, -12); g.closePath(); g.fillStyle = cil(g, -38, 38, c, LD); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.2; g.stroke();
  g.strokeStyle = LATAO; g.lineWidth = 2; g.beginPath(); g.arc(0, -72, 33, Math.PI, TAU); g.stroke();
  ell(g, 0, -66, 25, 25, cil(g, -25, 25, LATAO, LD)); ell(g, 0, -66, 20.5, 20.5, '#e6d9bb');
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(g, Math.cos(a) * 16, -66 + Math.sin(a) * 16, Math.cos(a) * 19, -66 + Math.sin(a) * 19, '#2a2018', i % 3 ? 1 : 2); }
  line(g, 0, -66, Math.cos(hr) * 10, -66 + Math.sin(hr) * 10, '#1a1410', 2.2); line(g, 0, -66, Math.cos(mn) * 15, -66 + Math.sin(mn) * 15, '#1a1410', 1.3);
  box(g, -13, -38, 26, 20, 'rgba(0,0,0,.4)', 3); ell(g, 0, -26, 6, 6, LATAO);
  ell(g, -34, 0, 7, 3, '#8a6a2a'); ell(g, 34, 0, 7, 3, '#8a6a2a'); ell(g, 0, -112, 5, 6, LATAO);
  g.strokeStyle = 'rgba(255,240,200,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(0, -66, 17, -2.4, -1.6); g.stroke();
} }; };
G.caveira = R => ({ w: 58, h: 64, d: g => {
  const f = cil(g, -28, 28, '#d2c4a2', LD);
  ell(g, 0, -38, 27, 26, f); box(g, -17, -24, 34, 24, f, 7); ell(g, 0, -26, 26, 10, f);
  ell(g, -10, -34, 8, 9, '#1b1410'); ell(g, 10, -34, 8, 9, '#1b1410');
  poly(g, [[0, -27], [-4, -18], [4, -18]], '#2a1e16');
  for (let i = -12; i <= 12; i += 4) line(g, i, -13, i, -3, '#5a4a38', 1);
  line(g, -14, -8, 14, -8, '#5a4a38', 1);
  ell(g, LD * 10, -52, 8, 5, 'rgba(255,250,230,.35)');
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, -38, 27, 26, 0, 0, TAU); g.stroke();
} });
function terra(g, cx, cy, r, sd) { // esfera de globo
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
  g.fillStyle = '#41604f'; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  const R = rnd(sd); g.fillStyle = '#b39662';
  for (let k = 0; k < 5; k++) { const x = cx + (R() - .5) * r * 1.6, y = cy + (R() - .5) * r * 1.6, s = r * (.2 + R() * .35); poly(g, [[x - s, y - s * .3], [x - s * .2, y - s * .9], [x + s * .7, y - s * .5], [x + s, y + s * .3], [x + s * .1, y + s], [x - s * .6, y + s * .5]], '#b39662'); }
  g.strokeStyle = 'rgba(30,20,10,.35)'; g.lineWidth = r * .02; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(cx, cy, r * Math.abs(Math.cos(k * .55)), r, 0, 0, TAU); g.stroke(); line(g, cx - r, cy + k * r * .38, cx + r, cy + k * r * .38, 'rgba(30,20,10,.3)', r * .02); }
  const q = g.createRadialGradient(cx + LD * r * .35, cy - r * .4, r * .1, cx, cy, r * 1.05); q.addColorStop(0, 'rgba(255,236,190,.4)'); q.addColorStop(.55, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = q; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  g.restore();
}
G.globo = R => { const sd = R() * 1e9 | 0; return { w: 84, h: 122, d: g => {
  ell(g, 0, -5, 26, 6, cil(g, -26, 26, '#3a2214', LD)); box(g, -3, -42, 6, 38, cil(g, -3, 3, LATAO, LD));
  terra(g, 0, -76, 34, sd);
  g.strokeStyle = LATAO; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, -76, 40, 40, -.35, Math.PI * .55, Math.PI * 1.6); g.stroke();
  ell(g, 15, -114, 3, 3, LATAO); ell(g, -14, -38, 3, 3, LATAO);
} }; };
G.caixa = R => { const c = esc(['#5a3a22', '#3a2414', '#6e4a2a', '#2a3a2e', '#5a1e1e', '#3a2a40'], R), w = 60 + R() * 55, h = 26 + R() * 30; return { w: w + 4, h: h + 10, d: g => {
  poly(g, [[-w / 2, -h], [w / 2, -h], [w / 2 - 5, -h - 8], [-w / 2 + 5, -h - 8]], tom(c, .18));
  box(g, -w / 2, -h, w, h, cil(g, -w / 2, w / 2, c, LD));
  line(g, -w / 2, -h + 9, w / 2, -h + 9, 'rgba(0,0,0,.45)', 1.2);
  for (const sx of [-1, 1]) { box(g, sx * w / 2 - (sx > 0 ? 7 : 0), -h, 7, 7, LATAO); box(g, sx * w / 2 - (sx > 0 ? 7 : 0), -7, 7, 7, LATAO); }
  box(g, -5, -h + 5, 10, 12, cil(g, -5, 5, LATAO, LD), 2); ell(g, 0, -h + 12, 1.5, 2.5, '#1a1008');
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.strokeRect(-w / 2, -h, w, h);
} }; };
G.quadro = R => { const w = 64 + R() * 54, h = 76 + R() * 64, t = R(), mold = esc(['#a87a30', '#7a5a2a', '#2a1a10', '#8a6a3a'], R); return { w, h, d: g => {
  box(g, -w / 2, -h, w, h, cil(g, -w / 2, w / 2, mold, LD), 2);
  g.strokeStyle = 'rgba(40,24,8,.7)'; g.lineWidth = 2; g.strokeRect(-w / 2 + 6, -h + 6, w - 12, h - 12);
  const ix = -w / 2 + 9, iy = -h + 9, iw = w - 18, ih = h - 18;
  if (t < .45) { g.fillStyle = grad(g, 0, iy, 0, iy + ih, [[0, '#56645a'], [.5, '#b8945e'], [.56, '#33443e'], [1, '#18221e']]); g.fillRect(ix, iy, iw, ih); poly(g, [[ix, iy + ih * .6], [ix + iw * .3, iy + ih * .42], [ix + iw * .55, iy + ih * .55], [ix + iw, iy + ih * .48], [ix + iw, iy + ih], [ix, iy + ih]], 'rgba(20,24,18,.85)'); }
  else if (t < .8) { g.fillStyle = '#231a14'; g.fillRect(ix, iy, iw, ih); ell(g, 0, iy + ih * .4, iw * .17, ih * .19, '#a8826a'); poly(g, [[ix + iw * .16, iy + ih], [ix + iw * .3, iy + ih * .64], [ix + iw * .7, iy + ih * .64], [ix + iw * .84, iy + ih]], '#3a2a34'); ell(g, 0, iy + ih * .27, iw * .19, ih * .1, '#2a1a12'); }
  else { g.fillStyle = '#2a2418'; g.fillRect(ix, iy, iw, ih); ell(g, 0, iy + ih * .55, iw * .3, ih * .12, '#6a5a3a'); ell(g, -iw * .1, iy + ih * .45, iw * .1, ih * .14, '#8e3a2c'); ell(g, iw * .12, iy + ih * .47, iw * .08, ih * .1, '#c9a24f'); }
  g.fillStyle = 'rgba(255,240,200,.06)'; g.fillRect(ix, iy, iw, ih * .4);
  g.strokeStyle = 'rgba(255,230,160,.35)'; g.lineWidth = 1.2; g.strokeRect(-w / 2 + 1, -h + 1, w - 2, h - 2);
} }; };
G.vaso = R => { const c = esc(CERAM, R), h = 90 + R() * 40, f = R(); return { w: 66, h, d: g => {
  g.beginPath(); g.moveTo(-12, -h); g.lineTo(12, -h); g.quadraticCurveTo(8, -h * .75, 28, -h * .5); g.quadraticCurveTo(38, -h * .25, 16, -6); g.lineTo(18, 0); g.lineTo(-18, 0); g.lineTo(-16, -6); g.quadraticCurveTo(-38, -h * .25, -28, -h * .5); g.quadraticCurveTo(-8, -h * .75, -12, -h); g.closePath();
  g.fillStyle = cil(g, -34, 34, c, LD); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2; g.stroke();
  ell(g, 0, -h, 13, 3.5, tom(c, -.55));
  if (f < .6) { g.strokeStyle = f < .3 ? 'rgba(200,160,70,.75)' : 'rgba(30,20,15,.5)'; g.lineWidth = 2; for (const k of [.32, .36, .6]) { g.beginPath(); g.moveTo(-30, -h * k); g.quadraticCurveTo(0, -h * k + 5, 30, -h * k); g.stroke(); } for (let i = -2; i <= 2; i++) ell(g, i * 10, -h * .48, 3, 4, f < .3 ? 'rgba(200,160,70,.7)' : 'rgba(30,20,15,.4)'); }
  g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(LD * 18, -h * .55); g.quadraticCurveTo(LD * 28, -h * .3, LD * 14, -h * .12); g.stroke();
} }; };
G.busto = R => { const c = esc(['#cfc6b4', '#9a8a6a', '#3a3430'], R); return { w: 74, h: 128, d: g => {
  box(g, -24, -24, 48, 24, cil(g, -24, 24, '#2a1c14', LD), 2); box(g, -28, -28, 56, 6, cil(g, -28, 28, '#3a2a1e', LD), 2);
  g.beginPath(); g.moveTo(-36, -28); g.quadraticCurveTo(-34, -62, -10, -70); g.lineTo(10, -70); g.quadraticCurveTo(34, -62, 36, -28); g.closePath(); g.fillStyle = cil(g, -36, 36, c, LD); g.fill();
  box(g, -8, -82, 16, 16, cil(g, -8, 8, c, LD)); ell(g, 0, -100, 17, 22, cil(g, -17, 17, c, LD));
  ell(g, -2, -114, 18, 11, tom(c, -.25)); poly(g, [[LD * 13, -100], [LD * 20, -96], [LD * 14, -92]], tom(c, -.2));
  line(g, -6, -102, -2, -102, 'rgba(0,0,0,.4)', 1.5); line(g, 5, -102, 9, -102, 'rgba(0,0,0,.4)', 1.5);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-20, -56); g.quadraticCurveTo(0, -44, 20, -56); g.stroke();
} }; };
G.planta = R => { const sd = R() * 1e9 | 0; return { w: 96, h: 124, d: g => {
  const r = rnd(sd);
  for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.4, L = 50 + r() * 50; g.save(); g.translate(0, -44); g.rotate(a + Math.PI / 2); for (let k = 0; k < 7; k++) { const y = -k * L / 7; ell(g, -5, y, 6, 2.5, k % 2 ? '#2f5a3a' : '#24472e', -.5); ell(g, 5, y, 6, 2.5, k % 2 ? '#3a6a44' : '#2a5236', .5); } line(g, 0, 0, 0, -L, '#2a3a20', 1.4); g.restore(); }
  g.beginPath(); g.moveTo(-24, -46); g.lineTo(24, -46); g.lineTo(18, 0); g.lineTo(-18, 0); g.closePath(); g.fillStyle = cil(g, -24, 24, '#8a4a2a', LD); g.fill();
  box(g, -27, -50, 54, 9, cil(g, -27, 27, '#9a5a32', LD), 2);
} }; };
G.cristal = R => { const c = esc(['#8aa6b0', '#a090b8', '#9ab8a0'], R); return { w: 56, h: 78, d: g => {
  poly(g, [[-20, 0], [20, 0], [14, -12], [-14, -12]], cil(g, -20, 20, LATAO, LD)); for (const s of [-1, 1]) line(g, s * 12, -12, s * 16, -26, '#8a6420', 3);
  const q = g.createRadialGradient(LD * 8, -52, 2, 0, -46, 26); q.addColorStop(0, '#f4f0e0'); q.addColorStop(.3, c); q.addColorStop(1, tom(c, -.65)); ell(g, 0, -46, 25, 25, q);
  ell(g, -LD * 6, -40, 9, 6, 'rgba(255,200,150,.25)');
} }; };
G.rolos = R => { const n = 2 + (R() * 3 | 0), cs = [], sd = R(); for (let i = 0; i < n; i++) cs.push([esc(['#d8c39a', '#c4a878', '#b89a68', '#e2d2b0'], R), 70 + R() * 50]); return { w: 130, h: n * 16 + 4, d: g => {
  let y = 0; for (let i = 0; i < n; i++) { const [c, L] = cs[i], x = (i % 2 ? -8 : 6) - L / 2, r = 8;
    g.fillStyle = grad(g, 0, y - 2 * r, 0, y, [[0, tom(c, .25)], [.45, c], [1, tom(c, -.5)]]); g.fillRect(x, y - 2 * r, L, 2 * r);
    ell(g, x + L, y - r, 3.5, r, tom(c, -.2)); g.strokeStyle = 'rgba(80,55,30,.55)'; g.lineWidth = .8; g.beginPath(); g.arc(x + L, y - r, 4, 0, 5); g.stroke();
    if (sd > .5 && i === 0) { line(g, x + L * .4, y - 2 * r, x + L * .4, y, '#6e1f24', 2); }
    y -= 2 * r - 2; }
} }; };
G.vela = R => { const h = 40 + R() * 40, acesa = R() < .72, bs = esc(['#b8862f', '#8a8a84', '#6a4a2a'], R); return { w: 40, h: h + 34, fl: acesa ? [0, -h - 36] : null, d: g => {
  ell(g, 0, -3, 18, 5, cil(g, -18, 18, bs, LD)); box(g, -4, -26, 8, 24, cil(g, -4, 4, bs, LD)); ell(g, 0, -27, 14, 4, cil(g, -14, 14, bs, LD)); ell(g, 0, -16, 6, 3, cil(g, -6, 6, bs, LD));
  box(g, -7, -27 - h, 14, h, cil(g, -7, 7, '#e2d6b8', LD)); ell(g, 0, -27 - h, 7, 2, '#f0e6cc');
  for (const [dx, dl] of [[-5, .3], [3, .18], [6, .4]]) box(g, dx - 1.5, -27 - h, 3, h * dl, '#efe4c6', 1.5);
  line(g, 0, -27 - h, 0, -32 - h, '#1a1008', 1.4);
  if (acesa) ell(g, 0, -36 - h, 3, 6, 'rgba(255,220,140,.9)');
} }; };
G.microscopio = R => ({ w: 70, h: 124, d: g => {
  g.beginPath(); g.moveTo(-28, 0); g.lineTo(28, 0); g.lineTo(18, -12); g.lineTo(-18, -12); g.closePath(); g.fillStyle = cil(g, -28, 28, '#2a2018', LD); g.fill();
  g.strokeStyle = LATAO; g.lineWidth = 8; g.beginPath(); g.moveTo(-8, -12); g.quadraticCurveTo(-26, -60, 0, -84); g.stroke();
  box(g, -18, -50, 36, 5, LATAO); g.save(); g.translate(8, -80); g.rotate(-.3); box(g, -7, -42, 14, 70, cil(g, -7, 7, LATAO, LD), 3); box(g, -9, -48, 18, 9, '#6a4a1a', 2); box(g, -5, 26, 10, 10, '#8a8a84'); g.restore();
} });
G.esfera = R => ({ w: 90, h: 128, d: g => {
  ell(g, 0, -5, 28, 7, cil(g, -28, 28, '#3a2214', LD)); box(g, -3, -40, 6, 36, cil(g, -3, 3, LATAO, LD));
  g.strokeStyle = LATAO; g.lineWidth = 3;
  for (const [rx, ry, rt] of [[38, 38, 0], [38, 12, .4], [38, 12, -.5], [12, 38, .2], [38, 6, 0]]) { g.beginPath(); g.ellipse(0, -80, rx, ry, rt, 0, TAU); g.stroke(); }
  g.strokeStyle = 'rgba(255,230,160,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, -80, 38, 38, 0, -1.8, -.8); g.stroke();
  ell(g, 0, -80, 8, 8, cil(g, -8, 8, '#6a7a5a', LD)); line(g, -16, -118, 16, -42, '#8a6420', 2);
} });
G.balanca = R => ({ w: 104, h: 108, d: g => {
  ell(g, 0, -4, 26, 6, cil(g, -26, 26, '#3a2214', LD)); box(g, -3, -96, 6, 92, cil(g, -3, 3, LATAO, LD)); ell(g, 0, -100, 6, 6, LATAO);
  line(g, -44, -90, 44, -90, LATAO, 3);
  for (const s of [-1, 1]) { line(g, s * 44, -90, s * 56, -48, 'rgba(160,120,50,.8)', 1); line(g, s * 44, -90, s * 32, -48, 'rgba(160,120,50,.8)', 1); g.beginPath(); g.ellipse(s * 44, -48, 14, 5, 0, 0, Math.PI); g.fillStyle = cil(g, s * 44 - 14, s * 44 + 14, LATAO, LD); g.fill(); }
} });
G.conchaD = R => { const c = esc(['#d9c0a0', '#e0cdb4', '#c4a080'], R), t = R(); return { w: 66, h: 40, d: g => {
  if (t < .6) { // búzio
    g.beginPath(); g.moveTo(-30, -10); g.quadraticCurveTo(-10, -40, 22, -26); g.quadraticCurveTo(34, -18, 30, -4); g.quadraticCurveTo(0, 4, -30, -10); g.closePath(); g.fillStyle = cil(g, -30, 30, c, LD); g.fill();
    g.strokeStyle = 'rgba(110,70,40,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-24 + i * 9, -14 - i); g.quadraticCurveTo(-18 + i * 9, -26, -10 + i * 9, -12); g.stroke(); }
    ell(g, 18, -12, 8, 5, '#e8b098');
  } else { // caracol
    ell(g, 0, -16, 18, 16, cil(g, -18, 18, c, LD)); g.strokeStyle = 'rgba(110,70,40,.6)'; g.lineWidth = 1.5; g.beginPath(); for (let a = 0; a < 12; a += .3) { const r = 16 - a * 1.25; g.lineTo(Math.cos(a) * r, -16 + Math.sin(a) * r); } g.stroke();
  }
} }; };
G.mascara = R => { const c = esc(['#b8862f', '#6e1f24', '#1e1a18', '#d6c8a8', '#5a3a22'], R); return { w: 70, h: 94, d: g => {
  line(g, 0, 0, 0, -40, '#3a2214', 4); ell(g, 0, -2, 14, 4, '#2a1a10');
  g.beginPath(); g.moveTo(-32, -66); g.quadraticCurveTo(-30, -40, -12, -38); g.quadraticCurveTo(0, -46, 12, -38); g.quadraticCurveTo(30, -40, 32, -66); g.quadraticCurveTo(0, -82, -32, -66); g.closePath(); g.fillStyle = cil(g, -32, 32, c, LD); g.fill();
  ell(g, -13, -58, 8, 5, '#120c08', -.2); ell(g, 13, -58, 8, 5, '#120c08', .2);
  g.strokeStyle = 'rgba(230,190,100,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-30, -66); g.quadraticCurveTo(0, -80, 30, -66); g.stroke();
  for (let i = 0; i < 4; i++) ell(g, -20 + i * 13, -78 - (i % 2) * 6, 3, 9, i % 2 ? '#6e1f24' : '#c9a24f', (i - 1.5) * .3);
} }; };
G.bule = R => { const c = esc(['#d6ccb6', '#8a8a84', '#3f5f4f', '#e0d6c0'], R); return { w: 100, h: 76, d: g => {
  g.strokeStyle = tom(c, -.3); g.lineWidth = 5; g.beginPath(); g.moveTo(24, -50); g.bezierCurveTo(48, -54, 46, -16, 24, -16); g.stroke();
  poly(g, [[-26, -30], [-46, -54], [-50, -56], [-40, -40], [-24, -16]], cil(g, -50, -24, c, LD));
  ell(g, 0, -30, 30, 28, cil(g, -30, 30, c, LD)); box(g, -18, -6, 36, 6, tom(c, -.3), 2);
  ell(g, 0, -56, 16, 4, tom(c, -.2)); ell(g, 0, -62, 5, 5, tom(c, -.1));
  g.strokeStyle = 'rgba(200,160,70,.7)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -32, 29, 6, 0, 0, Math.PI); g.stroke();
  ell(g, LD * 12, -42, 7, 4, 'rgba(255,250,235,.4)');
} }; };
G.caneca = R => { const c = esc(['#8a8a84', '#6a6a64', '#5a3a22', '#a8743a'], R); return { w: 58, h: 58, d: g => {
  g.strokeStyle = tom(c, -.35); g.lineWidth = 5; g.beginPath(); g.moveTo(18, -40); g.bezierCurveTo(34, -40, 34, -14, 18, -14); g.stroke();
  box(g, -18, -46, 36, 46, cil(g, -18, 18, c, LD), 3); ell(g, 0, -48, 20, 5, cil(g, -20, 20, tom(c, .1), LD)); ell(g, 14, -54, 5, 3, tom(c, -.2));
  line(g, -18, -10, 18, -10, 'rgba(0,0,0,.35)', 1.5); line(g, -18, -36, 18, -36, 'rgba(0,0,0,.35)', 1.5);
} }; };
G.navioGarrafa = R => ({ w: 130, h: 48, d: g => {
  poly(g, [[-46, 0], [-38, -10], [38, -10], [46, 0]], cil(g, -46, 46, '#3a2214', LD));
  g.save(); g.beginPath(); g.moveTo(-50, -10); g.lineTo(30, -10); g.quadraticCurveTo(44, -10, 46, -24); g.lineTo(62, -24); g.lineTo(62, -32); g.lineTo(46, -32); g.quadraticCurveTo(44, -46, 30, -46); g.lineTo(-50, -46); g.quadraticCurveTo(-60, -46, -60, -28); g.quadraticCurveTo(-60, -10, -50, -10); g.closePath();
  g.fillStyle = 'rgba(120,160,130,.22)'; g.fill(); g.strokeStyle = 'rgba(200,230,210,.5)'; g.lineWidth = 1.2; g.stroke(); g.clip();
  ell(g, -10, -16, 44, 5, 'rgba(40,70,70,.6)'); poly(g, [[-30, -20], [14, -20], [8, -14], [-26, -14]], '#4a2a18');
  line(g, -14, -20, -14, -42, '#3a2214', 1.2); line(g, 0, -20, 0, -44, '#3a2214', 1.2);
  poly(g, [[-13, -40], [-3, -38], [-4, -24], [-13, -24]], '#e0d4b8'); poly(g, [[1, -42], [12, -40], [11, -24], [1, -24]], '#d8ccae');
  g.restore(); line(g, -50, -40, 30, -40, 'rgba(255,255,240,.45)', 2);
} });
G.ampola = R => { const l = esc(LIQ, R), h = 34 + R() * 26; return { w: 22, h: h + 8, d: g => {
  box(g, -8, -h, 16, h, 'rgba(150,180,165,.25)', 7); box(g, -7, -h * .6, 14, h * .6 - 1, tom(l, -.2), 6);
  box(g, -5, -h - 7, 10, 8, '#7a5a3a', 2); line(g, LD * 4, -h + 6, LD * 4, -6, 'rgba(255,255,240,.55)', 1.6);
} }; };
G.figura = R => { const t = R() * 3 | 0, c = esc(['#e4dac4', '#d8ccb2', '#5a5048'], R); return { w: 52, h: 66, d: g => {
  box(g, -18, -6, 36, 6, cil(g, -18, 18, '#c9a24f', LD), 2);
  const f = cil(g, -20, 20, c, LD);
  if (t === 0) { ell(g, 0, -24, 15, 19, f); ell(g, 0, -48, 11, 10, f); poly(g, [[-10, -52], [-8, -64], [-3, -55]], f); poly(g, [[10, -52], [8, -64], [3, -55]], f); g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.moveTo(12, -8); g.quadraticCurveTo(26, -14, 20, -34); g.stroke(); line(g, -4, -48, -2, -48, '#2a2018', 1.4); line(g, 3, -48, 5, -48, '#2a2018', 1.4); }
  else if (t === 1) { ell(g, -2, -22, 20, 13, f, -.2); ell(g, 14, -38, 9, 9, f); poly(g, [[22, -40], [30, -37], [22, -35]], '#c9a24f'); poly(g, [[-20, -24], [-34, -30], [-30, -18]], f); ell(g, 16, -40, 1.5, 1.5, '#1a1410'); }
  else { ell(g, 0, -22, 16, 16, f); ell(g, 2, -46, 11, 11, f); ell(g, -8, -44, 5, 10, tom(c, -.2), .3); ell(g, 12, -44, 5, 10, tom(c, -.2), -.3); ell(g, 2, -40, 4, 3, '#2a2018'); }
  ell(g, LD * 6, -30, 4, 6, 'rgba(255,255,245,.35)');
} }; };
G.lampiao = R => ({ w: 60, h: 120, fl: [0, -52], d: g => {
  box(g, -24, -12, 48, 12, cil(g, -24, 24, '#3a3430', LD), 3);
  const q = g.createRadialGradient(0, -50, 2, 0, -50, 30); q.addColorStop(0, 'rgba(255,220,140,.95)'); q.addColorStop(1, 'rgba(160,90,30,.55)'); box(g, -18, -84, 36, 72, q, 10);
  for (const x of [-20, 20]) line(g, x, -88, x, -12, '#2a2420', 4); line(g, 0, -88, 0, -12, 'rgba(40,30,20,.6)', 1.5);
  poly(g, [[-24, -86], [24, -86], [10, -104], [-10, -104]], cil(g, -24, 24, '#3a3430', LD)); g.strokeStyle = '#2a2420'; g.lineWidth = 3; g.beginPath(); g.arc(0, -108, 10, Math.PI, TAU); g.stroke();
} });
G.moedas = R => { const n = 4 + (R() * 6 | 0), sd = R() * 1e9 | 0; return { w: 60, h: 18, d: g => {
  const r = rnd(sd); for (let i = 0; i < n; i++) { const x = (r() - .5) * 40, y = -2 - (i < n / 2 ? i * 2.6 : r() * 3); ell(g, x, y + 1.5, 9, 3.4, '#6a4a14'); ell(g, x, y, 9, 3.4, '#d4a640'); ell(g, x - 1, y - .5, 6, 2, '#efcf74'); }
} }; };
G.chavesD = R => { const sd = R() * 1e9 | 0; return { w: 70, h: 30, d: g => {
  const r = rnd(sd); ell(g, -16, -10, 9, 9, 'rgba(0,0,0,0)'); g.strokeStyle = '#8a6420'; g.lineWidth = 2.5; g.beginPath(); g.arc(-16, -10, 9, 0, TAU); g.stroke();
  for (let i = 0; i < 3; i++) { const a = -.4 + i * .5 + r() * .2; g.save(); g.translate(-16 + Math.cos(a) * 9, -10 + Math.sin(a) * 9); g.rotate(a); line(g, 0, 0, 30, 0, i === 1 ? '#8a8a84' : '#b8862f', 3); box(g, 22, 0, 4, 6, i === 1 ? '#8a8a84' : '#b8862f'); box(g, 27, 0, 3, 5, i === 1 ? '#8a8a84' : '#b8862f'); g.restore(); }
} }; };
G.mineral = R => { const c = esc(['#7a5a9a', '#5a8a7a', '#b0a060', '#9a4a3a'], R); return { w: 62, h: 46, d: g => {
  poly(g, [[-28, 0], [-30, -20], [-14, -38], [12, -40], [28, -22], [26, 0]], '#4a4038');
  poly(g, [[-20, -6], [-20, -22], [-8, -32], [10, -32], [20, -18], [18, -6]], tom(c, -.3));
  for (let i = 0; i < 6; i++) poly(g, [[-16 + i * 6, -8], [-13 + i * 6, -24 - (i % 3) * 4], [-10 + i * 6, -8]], i % 2 ? c : tom(c, .35));
} }; };
G.papeis = R => { const n = 3 + (R() * 4 | 0), sd = R() * 1e9 | 0; return { w: 90, h: 14, d: g => {
  const r = rnd(sd); for (let i = 0; i < n; i++) { const dx = (r() - .5) * 14; poly(g, [[-40 + dx, -i * 2], [40 + dx, -i * 2], [36 + dx, -i * 2 - 4], [-36 + dx, -i * 2 - 4]], i % 2 ? '#d8c8a2' : '#cbb890', 'rgba(80,60,30,.4)', .6); }
} }; };

/* livro aberto deitado (visto de cima-frente) */
function livroAberto(g, w, c) {
  poly(g, [[-w / 2 - 4, 4], [w / 2 + 4, 4], [w / 2, -w * .26], [-w / 2, -w * .26]], tom(c, -.2));
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * w * .25, -6, s * w / 2, -2); g.lineTo(s * w / 2 - s * 3, -w * .28); g.quadraticCurveTo(s * w * .25, -w * .32, 0, -w * .28); g.closePath();
    g.fillStyle = grad(g, 0, 0, s * w / 2, 0, [[0, '#a8946c'], [.15, '#dccca6'], [1, '#e8dcbe']]); g.fill();
    for (let k = 0; k < 9; k++) { const y = -w * .25 + k * w * .025; line(g, s * w * .06, y, s * w * .44, y + 1, 'rgba(60,40,20,.35)', .8); }
  }
}

/* ---------- preenche um nicho de prateleira ---------- */
const PESOS = [['jarro', 2.5], ['frasco', 3.5], ['garrafa', 4.5], ['pote', 4], ['relogio', 1.6], ['caveira', 1], ['globo', 1.3], ['caixa', 3], ['quadro', 2], ['vaso', 3], ['busto', .8], ['planta', 1], ['cristal', .9], ['rolos', 2], ['vela', 2], ['microscopio', .6], ['esfera', .7], ['balanca', .7], ['conchaD', 1.4], ['mascara', 1], ['bule', 1], ['caneca', 1.3], ['navioGarrafa', .6], ['ampola', 2], ['figura', 1.4], ['lampiao', .5], ['mineral', 1], ['papeis', .6]];
const PEQ = [['ampola', 3], ['moedas', 2], ['conchaD', 2], ['caixa', 1.5], ['vela', 1.2], ['caneca', 1.2], ['figura', 1.2], ['chavesD', 1.2], ['mineral', 1.2], ['papeis', 1], ['caveira', .6], ['frasco', 1]];
const somaP = L => L.reduce((a, b) => a + b[1], 0);
function sortear(L, R) { let t = R() * somaP(L); for (const [k, p] of L) { t -= p; if (t <= 0) return k; } return L[0][0]; }
const RESERVA = []; // faixas da frente que ficam livres (itens escondidos)
function colocar(z, x, y, s, k, R, rot, pre) {
  const o = pre || G[k](R);
  peca(z, x, y, s, rot || 0, o.w, o.h, o.d, k === 'papeis' || k === 'moedas' || k === 'chavesD');
  if (o.fl) { CHAMAS.push([x + o.fl[0] * s, y + o.fl[1] * s, s]); LUZES.push([x, y + o.fl[1] * s, k === 'lampiao' ? 260 * s : 150 * s, k === 'lampiao' ? .3 : .22]); }
  return o;
}
function nicho(x0, x1, yb, hmax, R, frente) {
  let x = x0 + 4 + R() * 8;
  while (x < x1 - 16) {
    const t = R();
    if (t < .44) { // fileira de livros em pé
      const n = 3 + (R() * 9 | 0), hb = hmax * (.58 + R() * .3), c0 = R() * PAL_LIV.length | 0;
      for (let i = 0; i < n && x < x1 - 14; i++) {
        const w = 12 + R() * 17, h = Math.min(hmax - 4, hb * (.84 + R() * .26)), c = PAL_LIV[(c0 + (R() * 5 | 0)) % PAL_LIV.length], v = R();
        if (i === n - 1 && R() < .4) { // último encostado
          const a = .25 + R() * .3, px = x + h * Math.sin(a) + w * Math.cos(a);
          if (px < x1 - 6) { add(yb - 6, x - 4, yb - h - 6, px + 4, yb + 6, g => { LD = x < JX ? 1 : -1; g.translate(px, yb); g.rotate(-a); g.translate(-w / 2, 0); livroPe(g, w, h, c, v); }); x = px + 3; continue; }
        }
        { const bx = x; add(yb - 6, bx, yb - h - 2, bx + w, yb + 2, g => { LD = bx < JX ? 1 : -1; g.translate(bx + w / 2, yb); livroPe(g, w, h, c, v); }); }
        x += w + (R() < .12 ? 2 : .2);
      }
      x += 1 + R() * 5;
    } else if (t < .56) { // pilha deitada
      const n = 2 + (R() * 4 | 0), L = []; let w = 80 + R() * 50, tt = 0;
      for (let i = 0; i < n; i++) { const th = 11 + R() * 11; if (tt + th > hmax - 10) break; L.push({ w, t: th, c: esc(PAL_LIV, R), p: R() < .45, o: (R() - .5) * 10 }); tt += th; w *= .88 + R() * .14; }
      const W0 = L.length ? L[0].w : 0; if (x + W0 > x1 - 6) break;
      const cx = x + W0 / 2; add(yb - 6, cx - W0 / 2 - 8, yb - tt - 4, cx + W0 / 2 + 8, yb + 4, g => { LD = cx < JX ? 1 : -1; g.translate(cx, yb); pilha(g, L); });
      if (R() < .55) { const kk = sortear(PEQ, R), o = G[kk](R), s = Math.min(.8, (hmax - tt - 8) / o.h); if (s > .35) colocar(yb - 5, cx + (R() - .5) * 20, yb - tt, s, kk, R); }
      x += W0 + 6 + R() * 10;
    } else {
      const k = sortear(PESOS, R), o = G[k](rnd(R() * 1e9 | 0)); let s = Math.min(1.6, hmax * .9 / o.h) * (.72 + R() * .28);
      if (o.w * s > x1 - x - 6) { x += 8; continue; }
      colocar(yb - 6, x + o.w * s / 2, yb, s, k, R, 0, o); x += o.w * s + 3 + R() * 12;
    }
  }
  // camada da frente: miudezas
  if (frente !== false) { const nf = Math.max(1, Math.floor((x1 - x0) / 70));
    for (let i = 0; i < nf; i++) { if (R() > .8) continue; const k = sortear(PEQ, R), xx = x0 + 30 + R() * (x1 - x0 - 60);
      if (RESERVA.some(r => Math.abs(r[2] - yb) < 30 && xx > r[0] - 40 && xx < r[1] + 40)) continue;
      colocar(yb - 2, xx, yb + 1, .55 + R() * .35, k, R); } }
}
/* ====================================================================
   FUNDO: parede de tábuas, teto e assoalho
   ==================================================================== */
const TABUAS = []; { const R = rnd(11); let x = -10; while (x < WD) { const w = 74 + R() * 52; TABUAS.push({ x, w, c: esc(['#3b2516', '#432a19', '#36210f', '#4a2e1b', '#3f2715', '#2f1d10'], R), s: R() * 1e9 | 0, j: 300 + R() * 1100 }); x += w; } }
const PISO = []; { const R = rnd(21), N = 15; let ya = CHAO; for (let k = 1; k <= N; k++) { const yb = CHAO + (HT - CHAO) * Math.pow(k / N, 1.25), segs = []; let x = -R() * 700; while (x < WD) { const w = 500 + R() * 800; segs.push({ x, w, c: esc(['#4a2e1b', '#55351f', '#3f2716', '#5c3b22', '#4f311c'], R), s: R() * 1e9 | 0 }); x += w; } PISO.push({ ya, yb, segs }); ya = yb; } }
function fundo(g, x0, y0, x1, y1) {
  x1 = Math.min(x1, WD); y1 = Math.min(y1, HT);
  if (y0 < CHAO) {
    const ya = Math.max(y0, 0), yb = Math.min(y1, CHAO);
    for (const t of TABUAS) {
      if (t.x > x1 || t.x + t.w < x0) continue;
      g.fillStyle = grad(g, t.x, 0, t.x + t.w, 0, [[0, tom(t.c, -.3)], [.12, t.c], [.8, tom(t.c, .07)], [1, tom(t.c, -.35)]]); g.fillRect(t.x, ya, t.w, yb - ya);
      const R = rnd(t.s);
      for (let i = 0; i < 8; i++) {
        const gx = t.x + 6 + R() * (t.w - 12), amp = 2 + R() * 6, fr = .003 + R() * .008, ph = R() * 6, cl = i > 5;
        g.strokeStyle = cl ? 'rgba(255,205,150,.05)' : 'rgba(18,9,3,.3)'; g.lineWidth = cl ? 2.2 : 1.3;
        g.beginPath(); let y = Math.floor(ya / 30) * 30; g.moveTo(gx + Math.sin(y * fr + ph) * amp, y); for (y += 30; y <= yb + 30; y += 30) g.lineTo(gx + Math.sin(y * fr + ph) * amp, y); g.stroke();
      }
      for (let i = 0; i < 2; i++) { const ky = 300 + R() * 1200, kx = t.x + 15 + R() * (t.w - 30); if (ky > ya - 30 && ky < yb + 30) { ell(g, kx, ky, 6, 12, 'rgba(25,12,5,.5)'); g.strokeStyle = 'rgba(25,12,5,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(kx, ky, 11, 22, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(kx, ky, 16, 34, 0, 0, TAU); g.stroke(); } }
      g.fillStyle = 'rgba(8,4,1,.75)'; g.fillRect(t.x, ya, 3, yb - ya); g.fillStyle = 'rgba(255,200,140,.06)'; g.fillRect(t.x + 3, ya, 2, yb - ya);
      if (t.j > ya - 5 && t.j < yb + 5) { g.fillStyle = 'rgba(8,4,1,.7)'; g.fillRect(t.x, t.j, t.w, 3); }
      for (const ny of [250, 900, 1480]) if (ny > ya - 5 && ny < yb + 5) { ell(g, t.x + 12, ny, 2.5, 2.5, '#140c06'); ell(g, t.x + t.w - 12, ny, 2.5, 2.5, '#140c06'); }
    }
    g.fillStyle = grad(g, 0, 0, 0, CHAO, [[0, 'rgba(5,2,0,.8)'], [.1, 'rgba(5,2,0,.4)'], [.45, 'rgba(5,2,0,0)'], [.9, 'rgba(5,2,0,.1)'], [1, 'rgba(5,2,0,.5)']]); g.fillRect(x0, ya, x1 - x0, yb - ya);
  }
  if (y1 > CHAO) {
    for (const b of PISO) {
      if (b.yb < y0 || b.ya > y1) continue; const hh = b.yb - b.ya;
      for (const sg of b.segs) {
        if (sg.x > x1 || sg.x + sg.w < x0) continue;
        g.fillStyle = grad(g, 0, b.ya, 0, b.yb, [[0, tom(sg.c, .14)], [.3, sg.c], [1, tom(sg.c, -.38)]]); g.fillRect(sg.x, b.ya, sg.w, hh);
        const R = rnd(sg.s); g.strokeStyle = 'rgba(20,10,4,.3)'; g.lineWidth = 1 + hh * .015;
        const xa = Math.max(sg.x, x0 - 40), xb2 = Math.min(sg.x + sg.w, x1 + 40);
        for (let i = 0; i < 4; i++) { const gy = b.ya + hh * (.15 + R() * .7), amp = hh * .06, fr = .004 + R() * .006, ph = R() * 6; let x = Math.max(sg.x, Math.floor(xa / 40) * 40); g.beginPath(); g.moveTo(x, gy + Math.sin(x * fr + ph) * amp); for (x += 40; x <= xb2; x += 40) g.lineTo(x, gy + Math.sin(x * fr + ph) * amp); g.stroke(); }
        g.fillStyle = 'rgba(8,4,1,.55)'; g.fillRect(sg.x, b.ya, 2 + hh * .03, hh);
        ell(g, sg.x + 14 + hh * .2, b.ya + hh * .5, 1.5 + hh * .03, 1.2 + hh * .025, '#140c06'); ell(g, sg.x + sg.w - 14 - hh * .2, b.ya + hh * .5, 1.5 + hh * .03, 1.2 + hh * .025, '#140c06');
      }
      g.fillStyle = 'rgba(8,4,1,.5)'; g.fillRect(x0, b.yb - 1 - hh * .015, x1 - x0, 1 + hh * .015);
      g.fillStyle = 'rgba(255,210,150,.07)'; g.fillRect(x0, b.ya, x1 - x0, 1.5);
    }
    const a = Math.max(y0, CHAO), b2 = Math.min(y1, CHAO + 170); if (b2 > a) { g.fillStyle = grad(g, 0, CHAO, 0, CHAO + 170, [[0, 'rgba(5,2,0,.75)'], [1, 'rgba(5,2,0,0)']]); g.fillRect(x0, a, x1 - x0, b2 - a); }
  }
}

/* ====================================================================
   ESTRUTURA: caibros, viga, pilares, janela, cortinas
   ==================================================================== */
function estrutura() {
  for (let x = -80; x < WD + 100; x += 210) { const lean = (x - JX) * .04; add(30, Math.min(x, x + lean) - 4, -4, Math.max(x, x + lean) + 56, 134, g => { poly(g, [[x, 0], [x + 36, 0], [x + 36 + lean, 132], [x + lean, 132]], cil(g, x, x + 36, '#2a1a0f', 1)); line(g, x + 33, 0, x + 33 + lean, 132, 'rgba(255,200,140,.1)', 1.5); }); }
  add(40, 0, 118, WD, 236, g => {
    g.fillStyle = vgr(g, 126, 220, '#3e2616'); g.fillRect(0, 126, WD, 94); g.fillStyle = '#1a0e06'; g.fillRect(0, 220, WD, 12);
    line(g, 0, 127, WD, 127, 'rgba(255,210,150,.2)', 2);
    const R = rnd(5); for (let i = 0; i < 26; i++) { const y = 135 + R() * 78, x = R() * WD; line(g, x, y, x + 200 + R() * 500, y + (R() - .5) * 6, 'rgba(15,7,2,.35)', 1.2); }
    for (let x = 240; x < WD; x += 520) { box(g, x - 22, 150, 44, 50, '#2a2420', 3); for (const [dx, dy] of [[-12, 162], [12, 162], [-12, 188], [12, 188]]) { ell(g, x + dx, dy, 4, 4, '#4a443c'); ell(g, x + dx - 1, dy - 1, 1.5, 1.5, '#8a8274'); } }
  });
  for (const px of [1300, 3240]) {
    add(50, px - 4, 200, px + 80, CHAO + 30, g => { g.fillStyle = cil(g, px, px + 74, '#3e2616', 1); g.fillRect(px, 220, 74, CHAO + 18 - 220); line(g, px + 10, 230, px + 10, CHAO, 'rgba(0,0,0,.4)', 2); line(g, px + 62, 230, px + 62, CHAO, 'rgba(255,210,150,.1)', 1.5); box(g, px - 6, CHAO - 20, 86, 38, cil(g, px - 6, px + 80, '#2e1c10', 1), 2); });
    for (const s of [-1, 1]) { const ax = s < 0 ? px : px + 74, bx = ax + s * 230; add(45, Math.min(ax, bx) - 30, 210, Math.max(ax, bx) + 30, 480, g => { poly(g, [[ax, 440], [ax, 470], [bx, 232], [bx - s * 40, 220]], cil(g, Math.min(ax, bx), Math.max(ax, bx), '#352012', s)); }); }
  }
  add(52, 0, 1505, WD, 1566, g => { g.fillStyle = vgr(g, 1512, 1562, '#2e1c10'); g.fillRect(0, 1512, WD, 50); line(g, 0, 1513, WD, 1513, 'rgba(255,210,150,.15)', 1.5); line(g, 0, 1524, WD, 1524, 'rgba(0,0,0,.4)', 1.5); });
}
function janela() {
  add(20, JX - JR - 70, JY - JR - 70, JX + JR + 70, JB + 24, g => {
    g.save(); g.beginPath(); g.moveTo(JX - JR, JB); g.lineTo(JX - JR, JY); g.arc(JX, JY, JR, Math.PI, TAU); g.lineTo(JX + JR, JB); g.closePath(); g.clip();
    g.fillStyle = grad(g, 0, JY - JR, 0, 1012, [[0, '#33504e'], [.3, '#6f775e'], [.65, '#d39a58'], [1, '#f6d488']]); g.fillRect(JX - JR, JY - JR, 2 * JR, 1012 - JY + JR);
    luz(g, 2480, 1002, 300, 'rgba(255,226,150,', .85); ell(g, 2480, 996, 30, 30, '#fff3c8');
    const R = rnd(77);
    for (let i = 0; i < 14; i++) { const x = JX - JR + R() * 2 * JR, y = 420 + R() * 480, w = 60 + R() * 160; ell(g, x, y, w, 10 + R() * 12, `rgba(${R() < .5 ? '255,205,150' : '110,80,80'},${.18 + R() * .2})`); }
    poly(g, [[1840, 1012], [1840, 945], [1880, 930], [1930, 940], [1990, 925], [2040, 960], [2100, 985], [2160, 1012]], '#262620');
    box(g, 1944, 868, 16, 64, '#d8cfbc'); box(g, 1944, 890, 16, 8, '#7a2a24'); box(g, 1940, 860, 24, 10, '#2a2420'); luz(g, 1952, 864, 60, 'rgba(255,240,180,', .7);
    poly(g, [[2560, 1012], [2620, 992], [2700, 996], [2760, 990], [2760, 1012]], 'rgba(60,70,62,.8)');
    g.fillStyle = grad(g, 0, 1010, 0, JB, [[0, '#3f5f58'], [.4, '#2a4440'], [1, '#14221f']]); g.fillRect(JX - JR, 1010, 2 * JR, JB - 1010);
    for (let i = 0; i < 70; i++) { const y = 1012 + Math.pow(R(), 1.4) * 230, sp = 20 + (y - 1012) * .9, x = 2480 + (R() - .5) * sp * 2, w = 6 + R() * 26; line(g, x - w / 2, y, x + w / 2, y, `rgba(255,${200 + R() * 40 | 0},140,${.35 + R() * .4})`, 1.5 + (y - 1012) * .01); }
    for (let i = 0; i < 40; i++) { const y = 1020 + R() * 225, x = JX - JR + R() * 2 * JR; line(g, x, y, x + 20 + R() * 40, y, 'rgba(160,200,190,.12)', 1.2); }
    for (const [bx, by, s] of [[2190, 1004, 1], [2650, 1000, .7], [2060, 1008, .55]]) { poly(g, [[bx - 14 * s, by], [bx + 14 * s, by], [bx + 10 * s, by + 5 * s], [bx - 10 * s, by + 5 * s]], '#1c1a16'); poly(g, [[bx, by - 2], [bx, by - 34 * s], [bx + 14 * s, by - 4]], 'rgba(235,215,180,.85)'); poly(g, [[bx - 2, by - 4], [bx - 2, by - 26 * s], [bx - 13 * s, by - 5]], 'rgba(220,195,160,.8)'); }
    for (const [gx, gy] of [[2120, 640], [2160, 610], [2400, 560], [2080, 700]]) { g.strokeStyle = 'rgba(40,30,30,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx - 10, gy - 4); g.quadraticCurveTo(gx - 5, gy - 8, gx, gy); g.quadraticCurveTo(gx + 5, gy - 8, gx + 10, gy - 4); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.05)'; for (const x of [1900, 2140, 2380, 2600]) poly(g, [[x, JB], [x + 60, JB], [x + 260, 300], [x + 200, 300]], 'rgba(255,250,235,.045)');
    g.restore();
    const M = '#2e1a0e', Mc = 'rgba(255,200,140,.25)';
    const barra = (x1, y1, x2, y2, w) => { line(g, x1, y1, x2, y2, '#140a04', w + 4); line(g, x1, y1, x2, y2, M, w); line(g, x1 - w * .3, y1, x2 - w * .3, y2, Mc, 1.2); };
    for (const x of [JX - 225, JX + 225]) barra(x, JB, x, JY - Math.sqrt(JR * JR - 225 * 225), 12);
    barra(JX, JB, JX, JY - JR, 18); barra(JX - JR, JY, JX + JR, JY, 16); barra(JX - JR, 1015, JX + JR, 1015, 10);
    for (const a of [-2.36, -.79]) barra(JX, JY, JX + Math.cos(a) * JR, JY + Math.sin(a) * JR, 10);
    g.strokeStyle = '#140a04'; g.lineWidth = 14; g.beginPath(); g.arc(JX, JY, 200, Math.PI, TAU); g.stroke(); g.strokeStyle = M; g.lineWidth = 10; g.stroke();
    g.strokeStyle = cil(g, JX - JR - 40, JX + JR + 40, '#4a2c18', 1); g.lineWidth = 44; g.beginPath(); g.moveTo(JX - JR - 18, JB); g.lineTo(JX - JR - 18, JY); g.arc(JX, JY, JR + 18, Math.PI, TAU); g.lineTo(JX + JR + 18, JB); g.stroke();
    g.strokeStyle = 'rgba(255,210,150,.2)'; g.lineWidth = 2; g.beginPath(); g.arc(JX, JY, JR + 2, Math.PI, TAU); g.stroke();
    g.strokeStyle = '#1a0e06'; g.lineWidth = 6; g.beginPath(); g.moveTo(JX - JR - 42, JB); g.lineTo(JX - JR - 42, JY); g.arc(JX, JY, JR + 42, Math.PI, TAU); g.lineTo(JX + JR + 42, JB); g.stroke();
    poly(g, [[JX - 24, JY - JR - 46], [JX + 24, JY - JR - 46], [JX + 16, JY - JR + 8], [JX - 16, JY - JR + 8]], cil(g, JX - 24, JX + 24, '#5a3a20', 1), '#1a0e06', 2);
  });
  add(1250, 1790, 1228, 2810, 1300, g => {
    poly(g, [[1800, 1248], [2800, 1248], [2780, 1232], [1820, 1232]], grad(g, 0, 1232, 0, 1248, [[0, '#3a2414'], [1, '#7a5232']]));
    g.fillStyle = vgr(g, 1248, 1272, '#5a3a20'); g.fillRect(1796, 1248, 1008, 24); line(g, 1796, 1249, 2804, 1249, 'rgba(255,220,160,.35)', 1.5);
    g.fillStyle = vgr(g, 1272, 1296, '#3a2414'); g.fillRect(1820, 1272, 960, 22);
  });
}
function cortina(xa, xb, tx, ty, xc0, xc1, n, lado) {
  const Y0 = 296, Y1 = CHAO + 12, sm = v => v * v * (3 - 2 * v);
  const borda = j => { const u = j / n, a = lerp(xa, xb, u), b = tx + (u - .5) * 46, c = lerp(xc0, xc1, u), P = [];
    for (let k = 0; k <= 12; k++) { const v = k / 12; P.push([lerp(a, b, sm(v)) + Math.sin(j * 1.9 + k) * 1.5, lerp(Y0, ty, v)]); }
    for (let k = 1; k <= 12; k++) { const v = k / 12; P.push([lerp(b, c, sm(v)) + Math.sin(j * 2.3 + k * .7) * 2, lerp(ty, Y1, v)]); }
    return P; };
  const B = []; for (let j = 0; j <= n; j++) B.push(borda(j));
  const x0 = Math.min(xa, xc0) - 30, x1 = Math.max(xb, xc1) + 30;
  add(1500, x0, Y0 - 10, x1, Y1 + 20, g => {
    const tons = ['#3a0d12', '#5e171d', '#8a2a2e', '#6a1c22'];
    for (let j = 0; j < n; j++) { const P = B[j].concat(B[j + 1].slice().reverse()); poly(g, P, tons[j % 4]); }
    for (let j = 0; j <= n; j++) if (j % 4 === 2) { g.strokeStyle = 'rgba(255,170,140,.16)'; g.lineWidth = 3; g.beginPath(); B[j].forEach((p, i) => i ? g.lineTo(p[0] + 4, p[1]) : g.moveTo(p[0] + 4, p[1])); g.stroke(); }
    const O = B[0].concat(B[n].slice().reverse()); g.save(); poly(g, O, null); g.clip();
    g.fillStyle = grad(g, 0, Y0, 0, Y1, [[0, 'rgba(0,0,0,.45)'], [.25, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.5)']]); g.fillRect(x0, Y0, x1 - x0, Y1 - Y0);
    g.fillStyle = grad(g, lado > 0 ? x1 : x0, 0, lado > 0 ? x0 : x1, 0, [[0, 'rgba(255,170,90,.22)'], [.35, 'rgba(255,170,90,0)']]); g.fillRect(x0, Y0, x1 - x0, Y1 - Y0);
    g.restore();
    const E = lado > 0 ? B[n] : B[0]; g.strokeStyle = '#a07a34'; g.lineWidth = 5; g.beginPath(); E.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
    for (let x = Math.min(xc0, xc1); x < Math.max(xc0, xc1); x += 7) line(g, x, Y1 - 4, x + 1, Y1 + 10, '#8a6428', 2);
    // presilha dourada
    g.strokeStyle = '#6a4a1a'; g.lineWidth = 12; g.beginPath(); g.ellipse(tx, ty, 48, 12, 0, 0, TAU); g.stroke(); g.strokeStyle = '#c9a04a'; g.lineWidth = 7; g.stroke();
    for (let k = -40; k < 40; k += 8) line(g, tx + k, ty - 8, tx + k + 5, ty + 8, 'rgba(90,60,20,.7)', 1.5);
  });
}
function varao() {
  add(1502, 1630, 270, 2970, 320, g => {
    line(g, 1650, 293, 2950, 293, '#1a0e06', 14); g.strokeStyle = cil(g, 0, 0, LATAO, 1); line(g, 1650, 292, 2950, 292, '#a07a30', 9); line(g, 1650, 289, 2950, 289, 'rgba(255,230,160,.6)', 2);
    for (const x of [1648, 2952]) { ell(g, x, 292, 15, 15, '#6a4a1a'); ell(g, x, 292, 12, 12, '#b88a36'); ell(g, x - 3, 288, 4, 4, '#f0d080'); }
    for (let x = 1680; x < 1920; x += 26) { g.strokeStyle = '#8a6428'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 296, 6, 9, 0, 0, TAU); g.stroke(); }
    for (let x = 2690; x < 2930; x += 26) { g.strokeStyle = '#8a6428'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 296, 6, 9, 0, 0, TAU); g.stroke(); }
  });
}
function lanternaPend(x, yt, z) {
  const yc = yt + 66;
  add(z || 1550, x - 50, 220, x + 50, yt + 140, g => {
    for (let y = 232; y < yt - 8; y += 9) { g.strokeStyle = '#2a2420'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 4, 2.5, 5, 0, 0, TAU); g.stroke(); }
    g.strokeStyle = '#1e1a16'; g.lineWidth = 3; g.beginPath(); g.arc(x, yt, 10, Math.PI, TAU); g.stroke();
    poly(g, [[x - 34, yt + 26], [x + 34, yt + 26], [x + 16, yt + 4], [x - 16, yt + 4]], cil(g, x - 34, x + 34, '#2e2824', 1)); box(g, x - 36, yt + 24, 72, 8, '#1e1a16', 2);
    const q = g.createRadialGradient(x, yc + 6, 3, x, yc, 46); q.addColorStop(0, '#fff2c0'); q.addColorStop(.35, 'rgba(255,190,90,.95)'); q.addColorStop(1, 'rgba(150,80,30,.85)'); box(g, x - 26, yt + 32, 52, 76, q, 6);
    for (const dx of [-27, 27]) line(g, x + dx, yt + 30, x + dx, yt + 110, '#1e1a16', 5); line(g, x, yt + 32, x, yt + 108, 'rgba(30,24,20,.5)', 2); line(g, x - 26, yt + 70, x + 26, yt + 70, 'rgba(30,24,20,.35)', 1.5);
    poly(g, [[x - 30, yt + 108], [x + 30, yt + 108], [x + 22, yt + 124], [x - 22, yt + 124]], cil(g, x - 30, x + 30, '#2e2824', 1)); ell(g, x, yt + 128, 8, 5, '#1e1a16');
  });
  CHAMAS.push([x, yc + 8, 1.1]); LUZES.push([x, yc, 520, .42]);
}

/* ====================================================================
   ESTANTES
   ==================================================================== */
function estante(U, UW, TOP, PR, BASE, R, nomeCab) {
  const X0 = U[0], X1 = U[U.length - 1] + UW;
  add(8, X0, TOP, X1, PR[PR.length - 1], g => {
    g.fillStyle = '#1c1109'; g.fillRect(X0, TOP, X1 - X0, PR[PR.length - 1] - TOP);
    for (let x = X0 + 30; x < X1; x += 64) line(g, x, TOP, x, PR[PR.length - 1], 'rgba(0,0,0,.4)', 2);
    let ya = TOP; for (const y of PR) { g.fillStyle = grad(g, 0, ya, 0, y, [[0, 'rgba(0,0,0,.7)'], [.4, 'rgba(0,0,0,.1)'], [1, 'rgba(255,190,120,.05)']]); g.fillRect(X0, ya, X1 - X0, y - ya); ya = y + 24; }
  });
  for (const u of U) add(9, u - 2, TOP - 40, u + UW + 2, BASE, g => { g.fillStyle = cil(g, u, u + UW, '#4e301a', 1); g.fillRect(u, TOP - 30, UW, BASE - TOP + 30); line(g, u + 8, TOP, u + 8, BASE - 10, 'rgba(0,0,0,.35)', 1.5); line(g, u + UW - 8, TOP, u + UW - 8, BASE - 10, 'rgba(255,210,150,.12)', 1.2); });
  add(10, X0 - 12, TOP - 52, X1 + 12, TOP + 14, g => {
    g.fillStyle = vgr(g, TOP - 38, TOP + 4, '#4a2c18'); g.fillRect(X0 - 5, TOP - 38, X1 - X0 + 10, 42);
    g.fillStyle = vgr(g, TOP - 50, TOP - 34, '#5e3c20'); g.fillRect(X0 - 12, TOP - 50, X1 - X0 + 24, 16);
    line(g, X0 - 5, TOP - 16, X1 + 5, TOP - 16, 'rgba(0,0,0,.45)', 2); line(g, X0 - 12, TOP - 49, X1 + 12, TOP - 49, 'rgba(255,215,160,.25)', 1.5);
    for (let x = X0; x < X1; x += 22) box(g, x, TOP - 12, 11, 9, 'rgba(0,0,0,.35)');
  });
  for (const y of PR) {
    if (y > 1000) add(y - 12, X0, y - 14, X1, y, g => { g.fillStyle = grad(g, 0, y - 14, 0, y, [[0, '#24160c'], [1, '#6a4a2c']]); g.fillRect(X0, y - 14, X1 - X0, 14); });
    add(y + 1, X0, y - 2, X1, y + 26, g => { g.fillStyle = vgr(g, y, y + 24, '#5a3a20'); g.fillRect(X0, y, X1 - X0, 24); line(g, X0, y + 1, X1, y + 1, 'rgba(255,210,150,.28)', 1.2); line(g, X0, y + 24, X1, y + 24, 'rgba(0,0,0,.6)', 2); line(g, X0, y + 12, X1, y + 12, 'rgba(0,0,0,.2)', 1); });
  }
  const yc = PR[PR.length - 1] + 24;
  add(BASE - 4, X0, yc - 2, X1, BASE + 2, g => {
    for (let i = 0; i < U.length - 1; i++) {
      const a = U[i] + UW, b = U[i + 1], m = (a + b) / 2;
      for (const [p, q] of [[a + 6, m - 3], [m + 3, b - 6]]) {
        box(g, p, yc + 8, q - p, BASE - yc - 26, cil(g, p, q, '#4a2c18', 1), 3);
        g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(p + 12, yc + 20, q - p - 24, BASE - yc - 50); g.strokeStyle = 'rgba(255,210,150,.12)'; g.lineWidth = 1; g.strokeRect(p + 14, yc + 22, q - p - 24, BASE - yc - 50);
      }
      for (const s of [-1, 1]) { ell(g, m + s * 14, (yc + BASE) / 2 - 8, 5, 5, '#6a4a1a'); ell(g, m + s * 14 - 1, (yc + BASE) / 2 - 9, 2, 2, '#e0b860'); }
      box(g, m - 4, (yc + BASE) / 2 + 6, 8, 12, LATAO, 2); ell(g, m, (yc + BASE) / 2 + 11, 1.5, 3, '#1a1008');
    }
    g.fillStyle = vgr(g, BASE - 18, BASE, '#2e1c10'); g.fillRect(X0, BASE - 18, X1 - X0, 18);
  });
  // nichos
  let ya = TOP;
  for (const y of PR) {
    for (let i = 0; i < U.length - 1; i++) nicho(U[i] + UW, U[i + 1], y, y - ya - 10, R);
    ya = y + 24;
  }
  return { X0, X1 };
}
function escada() {
  const xb = 1120, yb = 1760, xt = 925, ytp = 286, L = 104;
  add(yb, Math.min(xb, xt) - 20, ytp - 20, Math.max(xb, xt) + L + 20, yb + 10, g => {
    LD = 1; ell(g, xb + L / 2, yb, 90, 10, 'rgba(0,0,0,.45)');
    const n = 11; for (let i = 1; i < n; i++) { const u = i / n, y = lerp(yb, ytp, u), x = lerp(xb, xt, u); box(g, x + 4, y - 7, L - 8, 13, vgr(g, y - 7, y + 6, '#6a4626'), 2); line(g, x + 4, y - 6, x + L - 4, y - 6, 'rgba(255,220,160,.3)', 1.2); }
    for (const dx of [0, L]) { poly(g, [[xb + dx - 10, yb], [xb + dx + 10, yb], [xt + dx + 10, ytp], [xt + dx - 10, ytp]], grad(g, xb + dx - 10, 0, xb + dx + 10, 0, [[0, '#3a2414'], [.6, '#7a5430'], [1, '#4a2e18']])); line(g, xb + dx + 6, yb, xt + dx + 6, ytp, 'rgba(255,220,160,.25)', 1.5); }
    for (const dx of [0, L]) { g.strokeStyle = '#2a2420'; g.lineWidth = 5; g.beginPath(); g.arc(xt + dx, ytp - 4, 9, Math.PI, TAU * .9); g.stroke(); }
  });
}

/* ====================================================================
   MÓVEIS E PEÇAS GRANDES
   ==================================================================== */
function relogioPe() {
  const x0 = 1430, x1 = 1650, cx = 1540, base = 1610;
  add(base, x0 - 20, 760, x1 + 20, base + 12, g => {
    LD = 1; ell(g, cx, base, 130, 12, 'rgba(0,0,0,.5)');
    g.beginPath(); g.moveTo(x0 + 4, 900); g.lineTo(x0 + 4, 850); g.quadraticCurveTo(cx, 770, x1 - 4, 850); g.lineTo(x1 - 4, 900); g.closePath(); g.fillStyle = cil(g, x0, x1, MOGNO, 1); g.fill();
    for (const x of [x0 + 10, cx, x1 - 10]) { ell(g, x, x === cx ? 790 : 848, 9, 12, '#a07a30'); ell(g, x - 2, (x === cx ? 790 : 848) - 4, 3, 3, '#f0d080'); }
    box(g, x0, 896, x1 - x0, 190, cil(g, x0, x1, '#5a2618', 1), 4);
    for (const x of [x0 + 12, x1 - 22]) box(g, x, 904, 10, 176, cil(g, x, x + 10, '#7a4a2a', 1), 3);
    ell(g, cx, 990, 70, 70, cil(g, cx - 70, cx + 70, LATAO, 1)); ell(g, cx, 990, 62, 62, '#e8dcbc');
    g.save(); g.beginPath(); g.arc(cx, 990, 62, Math.PI * 1.15, Math.PI * 1.85); g.lineTo(cx, 990); g.clip(); ell(g, cx, 990, 62, 62, '#2a3a52'); ell(g, cx - 14, 950, 14, 14, '#e8d8a0'); for (const [sx, sy] of [[cx + 20, 945], [cx + 34, 960], [cx - 36, 966]]) ell(g, sx, sy, 1.5, 1.5, '#f0e0b0'); g.restore();
    for (let i = 0; i < 60; i++) { const a = i * TAU / 60, r0 = i % 5 ? 54 : 49; line(g, cx + Math.cos(a) * r0, 990 + Math.sin(a) * r0, cx + Math.cos(a) * 58, 990 + Math.sin(a) * 58, '#2a2018', i % 5 ? .8 : 2.4); }
    line(g, cx, 990, cx + 26, 1006, '#1a1410', 4); line(g, cx, 990, cx - 12, 942, '#1a1410', 2.5); ell(g, cx, 990, 4, 4, '#1a1410');
    g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 5; g.beginPath(); g.arc(cx, 990, 50, -2.3, -1.4); g.stroke();
    box(g, x0 + 18, 1086, x1 - x0 - 36, 344, cil(g, x0 + 18, x1 - 18, MOGNO, 1), 3);
    box(g, cx - 46, 1112, 92, 290, '#120806', 46);
    g.strokeStyle = '#a07a30'; g.lineWidth = 4; g.beginPath(); g.roundRect ? g.roundRect(cx - 46, 1112, 92, 290, 46) : g.rect(cx - 46, 1112, 92, 290); g.stroke();
    for (const dx of [-26, 26]) { line(g, cx + dx, 1114, cx + dx, 1210, '#6a5a3a', 1.5); box(g, cx + dx - 8, 1210, 16, 70, cil(g, cx + dx - 8, cx + dx + 8, LATAO, 1), 4); }
    g.fillStyle = 'rgba(255,255,240,.07)'; poly(g, [[cx - 40, 1300], [cx - 20, 1130], [cx - 8, 1130], [cx - 28, 1300]], 'rgba(255,250,230,.08)');
    box(g, x0 + 6, 1430, x1 - x0 - 12, base - 1430, cil(g, x0, x1, '#5a2618', 1), 3);
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(x0 + 28, 1456, x1 - x0 - 56, 110); g.strokeStyle = 'rgba(255,210,150,.12)'; g.strokeRect(x0 + 31, 1459, x1 - x0 - 56, 110);
    box(g, x0 - 6, base - 18, x1 - x0 + 12, 18, cil(g, x0, x1, '#3a180e', 1), 3);
    box(g, x0 + 18, 1080, x1 - x0 - 36, 12, '#2a100a');
  });
}
function retrato(x, y, w, h, z) {
  add(z || 30, x - 20, y - 20, x + w + 20, y + h + 30, g => {
    LD = 1; box(g, x - 4, y + 6, w + 8, h + 8, 'rgba(0,0,0,.5)', 6);
    box(g, x, y, w, h, cil(g, x, x + w, '#a07a30', 1), 3); box(g, x + 14, y + 14, w - 28, h - 28, '#6a4a1a');
    g.fillStyle = grad(g, 0, y + 18, 0, y + h - 18, [[0, '#2a2a22'], [1, '#141410']]); g.fillRect(x + 18, y + 18, w - 36, h - 36);
    const cx = x + w / 2; ell(g, cx, y + h * .4, w * .13, h * .12, '#9a7a62'); ell(g, cx, y + h * .3, w * .15, h * .07, '#2a1e16');
    poly(g, [[x + 26, y + h - 18], [cx - w * .16, y + h * .56], [cx + w * .16, y + h * .56], [x + w - 26, y + h - 18]], '#1e2a24'); poly(g, [[cx - 8, y + h * .56], [cx + 8, y + h * .56], [cx, y + h * .66]], '#d8ccb0');
    g.strokeStyle = 'rgba(255,230,160,.4)'; g.lineWidth = 1.5; g.strokeRect(x + 2, y + 2, w - 4, h - 4);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ell(g, x + w / 2 + Math.cos(a) * (w / 2 - 7), y + h / 2 + Math.sin(a) * (h / 2 - 7), 2, 2, 'rgba(255,220,140,.4)'); }
  });
}
function gaiola(x, yt) {
  add(1550, x - 100, 220, x + 100, yt + 340, g => {
    for (let y = 232; y < yt - 20; y += 9) { g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 4, 2.5, 5, 0, 0, TAU); g.stroke(); }
    g.strokeStyle = '#8a6428'; g.lineWidth = 4; g.beginPath(); g.arc(x, yt - 12, 12, 0, TAU); g.stroke();
    const top = yt + 10, bot = yt + 300, rx = 82;
    ell(g, x, bot, rx + 8, 14, cil(g, x - 90, x + 90, '#5a3a20', 1)); box(g, x - rx - 8, bot, 2 * rx + 16, 22, cil(g, x - 90, x + 90, '#4a2c18', 1), 4);
    // poleiro e pássaro
    line(g, x - 60, yt + 200, x + 60, yt + 200, '#5a3a20', 4);
    ell(g, x + 6, yt + 180, 22, 14, '#4a5a3a', -.3); ell(g, x + 24, yt + 166, 10, 9, '#5a6a44'); poly(g, [[x + 33, yt + 166], [x + 42, yt + 168], [x + 33, yt + 170]], '#c9a04a'); ell(g, x + 27, yt + 164, 1.8, 1.8, '#0a0806'); poly(g, [[x - 14, yt + 182], [x - 40, yt + 196], [x - 12, yt + 190]], '#3a4a2e'); ell(g, x + 4, yt + 186, 12, 6, '#8a6a3a', -.3);
    for (let i = 0; i <= 12; i++) { const u = i / 12, xx = x - rx + u * 2 * rx, k = Math.sin(u * Math.PI); g.strokeStyle = i % 2 ? '#a07a30' : '#7a5a24'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(xx, bot); g.lineTo(xx, top + 90 - 60 * k); g.quadraticCurveTo(xx, top + 10, x, top); g.stroke(); }
    for (const y of [top + 90, bot - 60]) { g.strokeStyle = '#a07a30'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, rx, 9, 0, 0, TAU); g.stroke(); }
    ell(g, x, top, 8, 6, '#a07a30'); box(g, x + 30, bot - 90, 34, 70, 'rgba(0,0,0,0)');
  });
}
function cortica(x, y, w, h) {
  add(46, x - 10, y - 10, x + w + 10, y + h + 14, g => {
    box(g, x - 4, y + 6, w + 8, h + 8, 'rgba(0,0,0,.45)', 4); box(g, x, y, w, h, cil(g, x, x + w, '#5a3a20', 1), 3);
    g.fillStyle = '#a0784a'; g.fillRect(x + 12, y + 12, w - 24, h - 24);
    const R = rnd(91); for (let i = 0; i < 900; i++) { g.fillStyle = R() < .5 ? 'rgba(90,60,30,.35)' : 'rgba(200,160,110,.25)'; g.fillRect(x + 12 + R() * (w - 26), y + 12 + R() * (h - 26), 2, 2); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 12, y + 12, w - 24, 8);
    for (const [px, py, pw, ph, r, c] of [[x + 20, y + 24, 70, 90, -.06, '#d8c8a0'], [x + 150, y + 22, 90, 60, .05, '#cbb890'], [x + 170, y + 100, 72, 80, -.03, '#e0d4b4'], [x + 40, y + 130, 80, 50, .08, '#c4a878']]) {
      g.save(); g.translate(px + pw / 2, py + ph / 2); g.rotate(r); box(g, -pw / 2 + 3, -ph / 2 + 4, pw, ph, 'rgba(0,0,0,.3)'); box(g, -pw / 2, -ph / 2, pw, ph, c); for (let k = -ph / 2 + 10; k < ph / 2 - 6; k += 7) line(g, -pw / 2 + 7, k, pw / 2 - 7 - (k * 7 % 13), k, 'rgba(60,40,20,.45)', 1); ell(g, 0, -ph / 2 + 4, 4, 4, '#8e1c20'); g.restore();
    }
    // mariposas (iscas)
    for (const [mx, my, r] of [[x + 112, y + 54, .3], [x + 250, y + 170, -.2], [x + 128, y + 170, .1]]) { g.save(); g.translate(mx, my); g.rotate(r); for (const s of [-1, 1]) { ell(g, s * 10, -2, 11, 7, '#6a5440', s * -.4); ell(g, s * 7, 8, 7, 5, '#5a4636', s * .3); ell(g, s * 10, -2, 4, 3, '#3a2c20', s * -.4); } ell(g, 0, 2, 2.5, 10, '#2a1e16'); ell(g, 0, -6, 2.5, 2.5, '#c8c8c0'); g.restore(); }
  });
}
function leme(x, y, r) {
  add(46.2, x - r - 30, y - r - 30, x + r + 30, y + r + 30, g => {
    LD = -1; ell(g, x + 6, y + 8, r * .8, r * .8, 'rgba(0,0,0,.35)');
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(g, x, y, x + Math.cos(a) * (r + 24), y + Math.sin(a) * (r + 24), '#2a1608', 11); line(g, x, y, x + Math.cos(a) * (r + 24), y + Math.sin(a) * (r + 24), '#6a4222', 7); ell(g, x + Math.cos(a) * (r + 24), y + Math.sin(a) * (r + 24), 8, 8, '#5a361a'); }
    g.strokeStyle = '#2a1608'; g.lineWidth = 22; g.beginPath(); g.arc(x, y, r * .82, 0, TAU); g.stroke(); g.strokeStyle = '#6a4222'; g.lineWidth = 16; g.stroke(); g.strokeStyle = 'rgba(255,210,150,.2)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * .82 - 5, 3.6, 5.2); g.stroke();
    ell(g, x, y, 22, 22, cil(g, x - 22, x + 22, LATAO, -1)); ell(g, x, y, 8, 8, '#5a3a14');
  });
}
function chaveiro(x, y) {
  add(36, x - 90, y - 20, x + 90, y + 110, g => {
    box(g, x - 80, y + 3, 160, 34, 'rgba(0,0,0,.4)', 3); box(g, x - 82, y - 2, 164, 32, cil(g, x - 82, x + 82, '#5a3a20', 1), 3);
    const tipos = [['#b8862f', 0], ['#7a7a74', 1], ['#a07a30', 2], ['#5e554c', 1]];
    tipos.forEach(([c, t], i) => { const kx = x - 60 + i * 40; ell(g, kx, y + 14, 3, 3, '#2a2420'); g.save(); g.translate(kx, y + 18); g.rotate((i - 1.5) * .06);
      g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(0, 8, t === 1 ? 7 : 9, 0, TAU); g.stroke(); line(g, 0, 16, 0, 16 + 34 + t * 6, c, 4); box(g, 0, 36 + t * 6, 8, 5, c); box(g, 0, 44 + t * 6, 10, 5, c); g.restore(); });
  });
}
function mapaParede(x, y, w, h) {
  add(34, x - 12, y - 12, x + w + 12, y + h + 16, g => {
    box(g, x - 3, y + 6, w + 6, h + 6, 'rgba(0,0,0,.45)', 2); box(g, x, y, w, h, cil(g, x, x + w, '#2a1a10', 1), 2);
    g.fillStyle = grad(g, x, y, x + w, y + h, [[0, '#d2bc8e'], [1, '#a88c5c']]); g.fillRect(x + 10, y + 10, w - 20, h - 20);
    g.fillStyle = 'rgba(70,110,110,.35)'; g.fillRect(x + 10, y + 10, w - 20, h - 20);
    poly(g, [[x + 30, y + 40], [x + 90, y + 30], [x + 120, y + 80], [x + 100, y + 150], [x + 60, y + 170], [x + 40, y + 120]], 'rgba(180,150,100,.9)', 'rgba(90,60,30,.7)', 1.5);
    poly(g, [[x + 160, y + 120], [x + 220, y + 100], [x + 250, y + 160], [x + 200, y + 200], [x + 170, y + 180]], 'rgba(180,150,100,.9)', 'rgba(90,60,30,.7)', 1.5);
    g.strokeStyle = 'rgba(90,60,30,.3)'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { line(g, x + 10, y + i * h / 6, x + w - 10, y + i * h / 6, 'rgba(90,60,30,.25)', 1); line(g, x + i * w / 6, y + 10, x + i * w / 6, y + h - 10, 'rgba(90,60,30,.25)', 1); }
    g.setLineDash([5, 4]); g.strokeStyle = 'rgba(140,30,30,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 100, y + 100); g.quadraticCurveTo(x + 150, y + 60, x + 200, y + 140); g.stroke(); g.setLineDash([]);
    const rx = x + w - 50, ry = y + 50; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; poly(g, [[rx, ry], [rx + Math.cos(a - .2) * 8, ry + Math.sin(a - .2) * 8], [rx + Math.cos(a) * (i % 2 ? 14 : 24), ry + Math.sin(a) * (i % 2 ? 14 : 24)], [rx + Math.cos(a + .2) * 8, ry + Math.sin(a + .2) * 8]], i % 2 ? 'rgba(90,60,30,.6)' : 'rgba(120,30,30,.75)'); }
  });
}
function tapete() {
  const P = [[1380, 1770], [3140, 1770], [3380, 2290], [1140, 2290]];
  add(1700, 1100, 1750, 3420, 2320, g => {
    ell(g, 2260, 2040, 1150, 290, 'rgba(0,0,0,.25)');
    poly(g, P, '#4a1418');
    const ins = (k) => [[lerp(P[0][0], P[1][0], 0) + k * 1.1 + 0, P[0][1] + k * .55], [P[1][0] - k * 1.1, P[1][1] + k * .55], [P[2][0] - k * 1.25, P[2][1] - k * .55], [P[3][0] + k * 1.25, P[3][1] - k * .55]];
    poly(g, ins(18), '#1e3a2c'); poly(g, ins(26), '#2a4a36');
    const I = ins(62); poly(g, I, '#5a1a1e'); poly(g, ins(70), '#6e2226');
    g.save(); poly(g, I, null); g.clip();
    for (let r = 0; r < 9; r++) { const y = 1840 + r * 50, k = (y - 1770) / 520, xa = lerp(1380, 1140, k), xb = lerp(3140, 3380, k), sc = .8 + k * .5; for (let x = xa + 40; x < xb - 20; x += 64 * sc) { poly(g, [[x, y - 10 * sc], [x + 14 * sc, y], [x, y + 10 * sc], [x - 14 * sc, y]], (r + Math.round(x / 64)) % 2 ? 'rgba(200,150,70,.45)' : 'rgba(30,60,45,.6)'); ell(g, x, y, 3 * sc, 2 * sc, 'rgba(230,200,140,.5)'); } }
    g.restore();
    g.beginPath(); g.ellipse(2260, 2030, 380, 150, 0, 0, TAU); g.fillStyle = '#1e3a2c'; g.fill(); g.beginPath(); g.ellipse(2260, 2030, 350, 132, 0, 0, TAU); g.fillStyle = '#7a2a28'; g.fill();
    g.beginPath(); g.ellipse(2260, 2030, 200, 74, 0, 0, TAU); g.fillStyle = '#c49a4a'; g.fill(); g.beginPath(); g.ellipse(2260, 2030, 180, 64, 0, 0, TAU); g.fillStyle = '#2a4a36'; g.fill();
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; poly(g, [[2260 + Math.cos(a) * 60, 2030 + Math.sin(a) * 22], [2260 + Math.cos(a + .2) * 150, 2030 + Math.sin(a + .2) * 56], [2260 + Math.cos(a) * 170, 2030 + Math.sin(a) * 62], [2260 + Math.cos(a - .2) * 150, 2030 + Math.sin(a - .2) * 56]], i % 2 ? '#8a3a2a' : '#c49a4a'); }
    ell(g, 2260, 2030, 40, 15, '#5a1a1e');
    for (let i = 0; i < 4; i++) { const [a, b] = [ins(36 + i * 4), ins(36 + i * 4)]; g.strokeStyle = i % 2 ? 'rgba(200,150,70,.5)' : 'rgba(20,10,8,.4)'; g.lineWidth = 2; poly(g, a, null, g.strokeStyle, 2); }
    for (let x = 1145; x < 3378; x += 9) line(g, x, 2290, x + 2, 2306, '#c9b48a', 2.2);
    for (let x = 1384; x < 3138; x += 8) line(g, x, 1770, x - 1, 1760, '#a8946c', 1.8);
    g.fillStyle = grad(g, 0, 1770, 0, 2290, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(0,0,0,0)']]); poly(g, P, g.fillStyle);
  });
}
function escrivaninha() {
  const x0 = 1980, x1 = 2780, yt = 1690, base = 1960;
  add(base, x0 - 26, yt - 30, x1 + 26, base + 14, g => {
    LD = 1; ell(g, (x0 + x1) / 2, base + 2, 440, 18, 'rgba(0,0,0,.5)');
    box(g, x0 + 10, yt + 92, x1 - x0 - 20, base - yt - 100, '#0e0604');
    const ped = (a, b) => { box(g, a, yt + 28, b - a, base - yt - 36, cil(g, a, b, '#4e2014', 1), 2);
      for (let i = 0; i < 3; i++) { const y = yt + 40 + i * 76; box(g, a + 12, y, b - a - 24, 66, cil(g, a, b, '#5e2a18', 1), 3); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.5; g.strokeRect(a + 12, y, b - a - 24, 66); line(g, a + 13, y + 1, b - 13, y + 1, 'rgba(255,200,150,.18)', 1);
        const m = (a + b) / 2; g.strokeStyle = '#c9a04a'; g.lineWidth = 3; g.beginPath(); g.arc(m, y + 30, 14, .2, Math.PI - .2); g.stroke(); ell(g, m - 14, y + 30, 4, 4, '#8a6428'); ell(g, m + 14, y + 30, 4, 4, '#8a6428'); box(g, m - 3, y + 12, 6, 9, '#b88a36', 1); } };
    ped(x0, x0 + 230); ped(x1 - 230, x1);
    box(g, x0 + 230, yt + 28, x1 - x0 - 460, 62, cil(g, x0 + 230, x1 - 230, '#5e2a18', 1), 2); g.strokeStyle = 'rgba(0,0,0,.5)'; g.strokeRect(x0 + 244, yt + 36, x1 - x0 - 488, 46); ell(g, (x0 + x1) / 2, yt + 59, 6, 6, '#c9a04a');
    for (const x of [x0 + 6, x1 - 26]) box(g, x, base - 14, 20, 16, '#2a100a', 4);
    poly(g, [[x0 - 18, yt + 8], [x1 + 18, yt + 8], [x1 - 8, yt - 24], [x0 + 8, yt - 24]], grad(g, 0, yt - 24, 0, yt + 8, [[0, '#2a1006'], [1, '#6a3018']]));
    g.fillStyle = 'rgba(255,220,170,.06)'; poly(g, [[x0 + 300, yt + 6], [x0 + 520, yt + 6], [x0 + 500, yt - 22], [x0 + 320, yt - 22]], 'rgba(255,220,170,.07)');
    g.fillStyle = vgr(g, yt + 8, yt + 30, '#5a2616'); g.fillRect(x0 - 20, yt + 8, x1 - x0 + 40, 22); line(g, x0 - 20, yt + 9, x1 + 20, yt + 9, 'rgba(255,220,160,.35)', 1.5); line(g, x0 - 20, yt + 22, x1 + 20, yt + 22, 'rgba(0,0,0,.35)', 1.5);
  });
}
function lampadaVerde(x, y, z) {
  add(z, x - 80, y - 150, x + 80, y + 10, g => {
    LD = -1; ell(g, x, y - 2, 36, 7, 'rgba(0,0,0,.45)'); ell(g, x, y - 6, 34, 8, cil(g, x - 34, x + 34, LATAO, -1)); box(g, x - 4, y - 96, 8, 92, cil(g, x - 4, x + 4, LATAO, -1));
    g.beginPath(); g.moveTo(x - 70, y - 84); g.quadraticCurveTo(x - 66, y - 126, x, y - 128); g.quadraticCurveTo(x + 66, y - 126, x + 70, y - 84); g.closePath(); g.fillStyle = cil(g, x - 70, x + 70, '#1f5a3a', -1); g.fill();
    ell(g, x, y - 84, 70, 8, '#fff0b8'); line(g, x - 50, y - 116, x + 30, y - 122, 'rgba(200,255,220,.35)', 3);
    line(g, x + 20, y - 90, x + 26, y - 60, LATAO, 2); ell(g, x + 26, y - 56, 3, 4, LATAO);
  });
  LUZES.push([x, y - 60, 300, .4]);
}
function poltrona() {
  const base = 2010;
  add(base, 1480, 1440, 1920, base + 14, g => {
    LD = 1; ell(g, 1700, base, 230, 18, 'rgba(0,0,0,.5)');
    for (const x of [1545, 1840]) { poly(g, [[x - 10, 1960], [x + 10, 1960], [x + 6, base], [x - 4, base]], '#2a100a'); }
    const V = '#6a1c22';
    g.beginPath(); g.moveTo(1548, 1830); g.lineTo(1540, 1560); g.quadraticCurveTo(1540, 1462, 1700, 1458); g.quadraticCurveTo(1860, 1462, 1860, 1560); g.lineTo(1852, 1830); g.closePath(); g.fillStyle = cil(g, 1540, 1860, V, 1); g.fill(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let r = 0; r < 4; r++) for (let c = 0; c < 4 + (r % 2); c++) { const bx = 1610 + c * 60 - (r % 2) * 30, by = 1530 + r * 66; ell(g, bx, by, 4, 4, '#2a0a0c'); ell(g, bx - 1, by - 1, 1.5, 1.5, 'rgba(255,180,170,.4)'); if (c < 3 + (r % 2)) { g.beginPath(); g.moveTo(bx + 4, by); g.lineTo(bx + 56, by); g.stroke(); } }
    for (const [a, b, s] of [[1490, 1620, 1], [1780, 1910, -1]]) { const m = (a + b) / 2;
      box(g, a + 4, 1690, b - a - 8, 190, cil(g, a, b, V, 1), 10);
      ell(g, m, 1694, (b - a) / 2 + 4, 44, grad(g, 0, 1650, 0, 1740, [[0, tom(V, .22)], [.5, V], [1, tom(V, -.4)]]));
      g.strokeStyle = 'rgba(30,5,8,.55)'; g.lineWidth = 2; g.beginPath(); g.ellipse(m, 1696, (b - a) / 2 - 14, 30, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(m, 1698, 18, 12, 0, 0, TAU); g.stroke();
      ell(g, m, 1698, 6, 6, '#3a0c10'); ell(g, m - 2, 1696, 2, 2, 'rgba(255,190,170,.5)');
      g.strokeStyle = 'rgba(255,170,150,.18)'; g.lineWidth = 3; g.beginPath(); g.ellipse(m, 1694, (b - a) / 2, 40, 0, 3.6, 5.4); g.stroke();
      for (let y = 1744; y < 1880; y += 14) { ell(g, a + 10, y, 3, 3, '#c9a04a'); ell(g, b - 10, y, 3, 3, '#c9a04a'); } }
    box(g, 1570, 1800, 260, 70, vgr(g, 1800, 1870, '#7a2428'), 18); line(g, 1590, 1808, 1810, 1808, 'rgba(255,180,160,.2)', 2);
    box(g, 1530, 1870, 340, 96, cil(g, 1530, 1870, '#5a161c', 1), 6);
    for (let x = 1540; x < 1866; x += 12) line(g, x, 1960, x + 1, 1976, '#a07a30', 2.5);
    line(g, 1530, 1958, 1870, 1958, '#c9a04a', 3);
  });
}
function mesinhaXadrez() {
  const cx = 1430, yt = 1716, base = 1900;
  add(base, cx - 130, yt - 60, cx + 130, base + 10, g => {
    LD = 1; ell(g, cx, base, 90, 10, 'rgba(0,0,0,.45)');
    for (const s of [-1, 0, 1]) poly(g, [[cx - 6, 1840], [cx + 6, 1840], [cx + s * 60 + 4, base], [cx + s * 60 - 6, base]], '#3a1a0e');
    box(g, cx - 10, yt + 20, 20, 130, cil(g, cx - 10, cx + 10, '#5a2a18', 1), 6); ell(g, cx, 1810, 16, 26, cil(g, cx - 16, cx + 16, '#5a2a18', 1));
    ell(g, cx, yt + 12, 112, 24, '#2a1008'); ell(g, cx, yt, 112, 26, grad(g, 0, yt - 26, 0, yt + 26, [[0, '#3a1a0e'], [1, '#6a3018']]));
    const B = [[cx - 74, yt + 12], [cx + 66, yt + 14], [cx + 52, yt - 16], [cx - 60, yt - 18]];
    poly(g, [[B[0][0] - 4, B[0][1] + 5], [B[1][0] + 4, B[1][1] + 5], [B[1][0] + 4, B[1][1]], [B[0][0] - 4, B[0][1]]], '#1a0e06');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const p = (u, v) => [lerp(lerp(B[3][0], B[2][0], u), lerp(B[0][0], B[1][0], u), v), lerp(lerp(B[3][1], B[2][1], u), lerp(B[0][1], B[1][1], u), v)]; poly(g, [p(i / 8, j / 8), p((i + 1) / 8, j / 8), p((i + 1) / 8, (j + 1) / 8), p(i / 8, (j + 1) / 8)], (i + j) % 2 ? '#2a1a10' : '#c9b48a'); }
  });
  const pecas = [[-40, 0, 'p', 0], [-22, 4, 'p', 0], [-50, -10, 'r', 0], [10, -12, 'k', 1], [26, -6, 'p', 1], [42, 4, 'p', 1], [-6, 8, 'q', 0], [30, 10, 'b', 1], [56, -4, 'p', 1], [-30, -14, 'b', 0]];
  for (const [dx, dy, t, cor] of pecas) { const x = cx + dx, y = yt + dy, c = cor ? '#2a2420' : '#e6dcc4', hh = t === 'p' ? 18 : t === 'k' ? 34 : 26;
    add(1901 + (dy + 20) / 100, x - 12, y - hh - 8, x + 12, y + 4, g => { LD = 1; ell(g, x, y, 8, 3, 'rgba(0,0,0,.4)'); ell(g, x, y - 2, 7, 3, cil(g, x - 7, x + 7, c, 1)); poly(g, [[x - 5, y - 3], [x + 5, y - 3], [x + 2, y - hh + 6], [x - 2, y - hh + 6]], cil(g, x - 5, x + 5, c, 1)); ell(g, x, y - hh + 4, t === 'p' ? 4.5 : 5, t === 'p' ? 4.5 : 6, cil(g, x - 5, x + 5, c, 1)); if (t === 'k') { line(g, x, y - hh - 6, x, y - hh + 2, c, 2); line(g, x - 3, y - hh - 3, x + 3, y - hh - 3, c, 2); } if (t === 'r') box(g, x - 5, y - hh, 10, 5, c); });
  }
}
function gramofone() {
  const x = 860, base = 1880;
  add(base, 640, 1440, 1000, base + 12, g => {
    LD = 1; ell(g, x, base, 120, 12, 'rgba(0,0,0,.5)');
    box(g, x - 100, base - 100, 200, 100, cil(g, x - 100, x + 100, '#4a2414', 1), 4); poly(g, [[x - 100, base - 100], [x + 100, base - 100], [x + 88, base - 118], [x - 88, base - 118]], '#6a3420');
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.strokeRect(x - 84, base - 84, 168, 70); line(g, x + 100, base - 60, x + 130, base - 60, '#8a6428', 4); ell(g, x + 134, base - 60, 6, 10, '#2a1a10');
    ell(g, x, base - 116, 76, 12, '#141010'); ell(g, x, base - 117, 30, 5, '#6e1f24');
    g.strokeStyle = '#8a6428'; g.lineWidth = 8; g.beginPath(); g.moveTo(x + 50, base - 120); g.quadraticCurveTo(x + 60, base - 190, x + 20, base - 210); g.stroke();
    const mx = 730, my = 1560;
    g.beginPath(); g.moveTo(x + 14, base - 214); g.quadraticCurveTo(x - 40, base - 240, mx + 60, my + 110); g.lineTo(mx + 100, my + 70); g.quadraticCurveTo(x - 20, base - 250, x + 22, base - 200); g.closePath(); g.fillStyle = cil(g, mx, x, LATAO, 1); g.fill();
    g.save(); g.translate(mx, my); g.rotate(-.78);
    g.beginPath(); g.moveTo(-110, -20); g.quadraticCurveTo(0, 40, 110, -20); g.lineTo(26, 120); g.lineTo(-26, 120); g.closePath(); g.fillStyle = cil(g, -110, 110, '#b88a36', 1); g.fill();
    for (let i = -4; i <= 4; i++) { g.strokeStyle = 'rgba(80,50,10,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(i * 26, -20 + Math.abs(i) * 0 + 12 - i * i * 1.2); g.lineTo(i * 5, 120); g.stroke(); }
    ell(g, 0, -20, 110, 34, cil(g, -110, 110, '#d0a048', 1)); ell(g, 0, -16, 94, 26, '#3a2410'); ell(g, 0, -12, 60, 15, '#1a0e06');
    g.restore();
  });
}
function bauEsq() {
  const x0 = 110, x1 = 770, yt = 2050, base = 2330;
  add(base, x0 - 20, 1940, x1 + 20, base + 16, g => {
    LD = 1; ell(g, (x0 + x1) / 2, base + 2, 360, 18, 'rgba(0,0,0,.55)');
    box(g, x0, yt, x1 - x0, base - yt, cil(g, x0, x1, '#4a2a16', 1), 4);
    for (let y = yt + 40; y < base; y += 46) line(g, x0 + 4, y, x1 - 4, y, 'rgba(0,0,0,.4)', 2);
    g.beginPath(); g.moveTo(x0 - 6, yt + 4); g.quadraticCurveTo((x0 + x1) / 2, 1900, x1 + 6, yt + 4); g.closePath(); g.fillStyle = grad(g, 0, 1950, 0, yt, [[0, '#9a6a3e'], [.5, '#6a4426'], [1, '#3a2010']]); g.fill();
    const dy = x => { const t = (x - x0 + 6) / (x1 - x0 + 12); return (1 - t) * (1 - t) * (yt + 4) + 2 * t * (1 - t) * 1900 + t * t * (yt + 4); };
    for (let k = 1; k < 4; k++) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, yt + 4 - k * 8); g.quadraticCurveTo((x0 + x1) / 2, 1900 + k * 26, x1, yt + 4 - k * 8); g.stroke(); }
    for (const x of [x0 + 70, (x0 + x1) / 2 - 140, (x0 + x1) / 2 + 140, x1 - 70]) { poly(g, [[x - 14, yt], [x + 14, yt], [x + 14, dy(x + 14)], [x - 14, dy(x - 14)]], '#2e2a26'); line(g, x - 12, dy(x - 12) + 2, x + 12, dy(x + 12) + 2, 'rgba(200,190,170,.35)', 2); }
    box(g, x0 - 8, yt - 6, x1 - x0 + 16, 24, cil(g, x0, x1, '#3a2010', 1), 3);
    for (const x of [x0 + 70, (x0 + x1) / 2 - 140, (x0 + x1) / 2 + 140, x1 - 70]) { box(g, x - 14, yt - 8, 28, base - yt + 8, cil(g, x - 14, x + 14, '#2a2622', 1), 2); for (let y = yt + 10; y < base; y += 40) { ell(g, x, y, 3.5, 3.5, '#1a1612'); ell(g, x - 1, y - 1, 1.5, 1.5, '#8a8274'); } }
    const m = (x0 + x1) / 2; box(g, m - 34, yt + 10, 68, 80, cil(g, m - 34, m + 34, LATAO, 1), 6); ell(g, m, yt + 42, 6, 6, '#1a1008'); poly(g, [[m - 3, yt + 44], [m + 3, yt + 44], [m + 2, yt + 62], [m - 2, yt + 62]], '#1a1008');
    for (const x of [x0 - 10, x1 + 10]) { g.strokeStyle = '#2a2420'; g.lineWidth = 7; g.beginPath(); g.arc(x, yt + 110, 22, -1.2, 1.2); g.stroke(); }
  });
}
function barril() {
  const x0 = 1160, x1 = 1350, yt = 1890, base = 2066, cx = (x0 + x1) / 2;
  add(base, x0 - 20, yt - 30, x1 + 20, base + 14, g => {
    LD = 1; ell(g, cx, base, 110, 12, 'rgba(0,0,0,.5)');
    g.beginPath(); g.moveTo(x0 + 10, yt); g.quadraticCurveTo(x0 - 14, (yt + base) / 2, x0 + 10, base); g.lineTo(x1 - 10, base); g.quadraticCurveTo(x1 + 14, (yt + base) / 2, x1 - 10, yt); g.closePath(); g.fillStyle = cil(g, x0, x1, '#5a3a20', 1); g.fill();
    for (let i = 1; i < 7; i++) { const x = lerp(x0 + 10, x1 - 10, i / 7); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, yt); g.quadraticCurveTo(x + (x - cx) * .14, (yt + base) / 2, x, base); g.stroke(); }
    for (const y of [yt + 24, base - 26]) { g.strokeStyle = '#2a2420'; g.lineWidth = 12; g.beginPath(); g.moveTo(x0 + 3, y); g.quadraticCurveTo(cx, y + 10, x1 - 3, y); g.stroke(); g.strokeStyle = 'rgba(180,170,150,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 3, y - 4); g.quadraticCurveTo(cx, y + 6, x1 - 3, y - 4); g.stroke(); }
    ell(g, cx, yt, (x1 - x0) / 2 - 10, 12, '#2a1a10');
  });
  // rolos dentro do barril (atrás da frente)
  const rolos = [[-60, -.28, '#cbb68a', 200], [-30, -.12, '#d8c39a', 230], [10, .05, '#b89a68', 180], [40, .22, '#c4a878', 215], [62, .32, '#e2d2b0', 170], [-8, -.04, '#c9b090', 250]];
  rolos.forEach(([dx, a, c, L], i) => { const bx = cx + dx * .9, by = yt + 6; add(base - 1.5 + i * .01, bx - 70, by - L - 10, bx + 70, by + 10, g => { LD = 1; g.translate(bx, by); g.rotate(a); g.fillStyle = cil(g, -13, 13, c, 1); g.fillRect(-13, -L, 26, L); ell(g, 0, -L, 13, 5, tom(c, -.15)); g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, -L, 6, 2.5, 0, 0, TAU); g.stroke(); if (i % 3 === 1) line(g, -13, -L * .55, 13, -L * .55, '#6e1f24', 3); }); });
}
function pilhasFrente(R) {
  const st = [[1060, 2398, 230, 9], [1290, 2392, 190, 6], [1500, 2400, 210, 10]];
  st.forEach(([x, y, w, n], k) => { const L = []; let ww = w; for (let i = 0; i < n; i++) { L.push({ w: ww, t: k === 1 ? 23.3 : 18 + R() * 14, c: esc(PAL_LIV, R), p: R() < .5, o: (R() - .5) * 24 }); ww *= .92 + R() * .1; }
    const H = L.reduce((a, b) => a + b.t, 0); if (k === 0) colocar(2381, x + 20, y - H + 2, 1, 'lampiao', R); if (k === 2) colocar(2393, x - 10, y - H + 2, .9, 'vela', R); add(2380 + k * 6, x - w / 2 - 30, y - H - 10, x + w / 2 + 30, y + 8, g => { LD = 1; ell(g, x, y, w * .6, 10, 'rgba(0,0,0,.5)'); g.translate(x, y); pilha(g, L); }); });
}
function livroAbertoChao(x, y, w, z) { add(z, x - w / 2 - 10, y - w * .35, x + w / 2 + 10, y + 12, g => { ell(g, x, y + 4, w * .55, 10, 'rgba(0,0,0,.45)'); g.translate(x, y); livroAberto(g, w, '#3a1d24'); }); }
function banquinho() {
  const cx = 3060, yt = 2170, base = 2296;
  add(base, cx - 110, yt - 30, cx + 110, base + 10, g => {
    LD = -1; ell(g, cx, base, 100, 10, 'rgba(0,0,0,.5)');
    for (const s of [-1, 1]) poly(g, [[cx + s * 50 - 7, yt + 10], [cx + s * 50 + 7, yt + 10], [cx + s * 74 + 6, base], [cx + s * 74 - 6, base]], '#3a2010');
    poly(g, [[cx - 5, yt + 10], [cx + 5, yt + 10], [cx + 4, base - 12], [cx - 4, base - 12]], '#2a170c');
    line(g, cx - 62, 2240, cx + 62, 2240, '#3a2010', 6);
    ell(g, cx, yt + 10, 94, 18, '#2a170c'); ell(g, cx, yt, 94, 20, grad(g, 0, yt - 20, 0, yt + 20, [[0, '#7a5230'], [1, '#4a2c16']]));
  });
}
function cavalete() {
  const cx = 3150, base = 2046;
  add(base, 2950, 1120, 3360, base + 12, g => {
    LD = -1; ell(g, cx, base, 190, 14, 'rgba(0,0,0,.5)');
    const perna = (xa, ya, xb, yb, w) => poly(g, [[xa - w, ya], [xa + w, ya], [xb + w, yb], [xb - w, yb]], grad(g, xa - w, 0, xa + w, 0, [[0, '#4a2c16'], [.6, '#8a6038'], [1, '#5a3a20']]));
    perna(cx, 1150, cx, base - 40, 8);
    perna(cx - 8, 1140, 3010, base, 10); perna(cx + 8, 1140, 3290, base, 10);
    const R = rnd(55);
    box(g, 2995, 1224, 310, 420, '#d8ccb0', 2); box(g, 3002, 1230, 296, 408, '#c9bc9c');
    g.fillStyle = grad(g, 0, 1232, 0, 1460, [[0, '#4a6060'], [.55, '#c99858'], [1, '#e8c070']]); g.fillRect(3006, 1234, 288, 226);
    ell(g, 3200, 1452, 26, 26, '#fbe6a8'); for (let i = 0; i < 40; i++) { const y = 1462 + R() * 170, x = 3006 + R() * 288; line(g, x, y, x + 10 + R() * 30, y, `rgba(${R() < .4 ? '230,190,120' : '40,70,70'},.7)`, 3); }
    g.fillStyle = 'rgba(30,60,60,.75)'; g.fillRect(3006, 1460, 288, 174); for (let i = 0; i < 60; i++) { const y = 1462 + R() * 170, x = 3150 + (R() - .3) * (y - 1440) * 1.2; line(g, x, y, x + 6 + R() * 20, y, `rgba(240,200,130,${.4 + R() * .4})`, 2.5); }
    poly(g, [[3006, 1470], [3006, 1420], [3060, 1400], [3120, 1430], [3150, 1460]], '#2a2a22');
    for (let i = 0; i < 18; i++) { const x = 3010 + R() * 280, y = 1240 + R() * 180; ell(g, x, y, 20 + R() * 40, 5 + R() * 5, 'rgba(255,215,170,.25)'); }
    box(g, 2980, 1640, 340, 18, vgr(g, 1640, 1658, '#6a4626'), 2); box(g, 3080, 1214, 140, 14, vgr(g, 1214, 1228, '#6a4626'), 2);
    for (const [x, c] of [[3030, '#8e2a2e'], [3060, '#c9a04a'], [3110, '#2a4a36']]) { line(g, x, 1636, x + 40, 1630, '#3a2010', 4); ell(g, x + 42, 1630, 5, 3, c); }
    g.save(); g.translate(3290, 1790); g.rotate(.3); g.beginPath(); g.ellipse(0, 0, 60, 44, 0, 0, TAU); g.ellipse(-26, 6, 9, 7, 0, 0, TAU); g.fillStyle = '#9a7448'; g.fill('evenodd'); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.5; g.stroke();
    for (const [x, y, c] of [[10, -24, '#8e2a2e'], [30, -10, '#d8b050'], [34, 12, '#2a5a3a'], [16, 26, '#e8dcc0'], [-8, -30, '#3a4a6a'], [-34, -16, '#6a3a1a']]) ell(g, x, y, 8, 6, c);
    g.restore();
  });
}
function globoChao() {
  const cx = 3575, cy = 1570, r = 116, base = 1860;
  add(base, cx - 160, cy - r - 40, cx + 160, base + 12, g => {
    LD = -1; ell(g, cx, base, 130, 12, 'rgba(0,0,0,.5)');
    for (const s of [-1, 0, 1]) poly(g, [[cx + s * 30 - 7, 1690], [cx + s * 30 + 7, 1690], [cx + s * 100 + 6, base], [cx + s * 100 - 6, base]], '#3a1e10');
    ell(g, cx, 1760, 70, 10, '#2a160a');
    box(g, cx - 10, cy + r - 10, 20, 50, '#3a1e10');
    terra(g, cx, cy, r, 4242);
    g.strokeStyle = '#2a1608'; g.lineWidth = 22; g.beginPath(); g.ellipse(cx, cy + 30, r + 30, 34, 0, 0, Math.PI); g.stroke(); g.strokeStyle = '#6a4222'; g.lineWidth = 16; g.stroke();
    g.strokeStyle = LATAO; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, r + 12, r + 12, -.38, Math.PI * .5, Math.PI * 1.5); g.stroke(); g.strokeStyle = 'rgba(255,230,160,.5)'; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = '#2a1608'; g.lineWidth = 22; g.beginPath(); g.ellipse(cx, cy + 30, r + 30, 34, 0, Math.PI, TAU); g.stroke(); g.strokeStyle = '#6a4222'; g.lineWidth = 16; g.stroke();
  });
}
function malas() {
  const L = [[3730, 1996, 260, 120, '#5a3420'], [3750, 1876, 230, 96, '#3a2a22'], [3770, 1780, 190, 80, '#6e3a24']];
  L.forEach(([x, y, w, h, c], i) => add(1990 + i, x - 10, y - h - 30, x + w + 10, y + 10, g => {
    LD = -1; ell(g, x + w / 2, y, w * .55, 8, 'rgba(0,0,0,.45)'); box(g, x, y - h, w, h, vgr(g, y - h, y, c), 12);
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(x + 6, y - h + 6, w - 12, h - 12, 8) : g.rect(x + 6, y - h + 6, w - 12, h - 12); g.stroke();
    for (const sx of [x + w * .25, x + w * .75]) { box(g, sx - 9, y - h, 18, h, '#2a1a10'); box(g, sx - 11, y - h * .55, 22, 14, LATAO, 2); }
    for (const [cx, cy] of [[x + 6, y - h + 6], [x + w - 6, y - h + 6], [x + 6, y - 6], [x + w - 6, y - 6]]) ell(g, cx, cy, 6, 6, '#8a6428');
    g.strokeStyle = '#2a1a10'; g.lineWidth = 6; g.beginPath(); g.arc(x + w / 2, y - h, 18, Math.PI, TAU); g.stroke();
    if (i !== 1) { box(g, x + w * .45, y - h * .7, 44, 30, i ? '#c9b07a' : '#8aa39a', 3); line(g, x + w * .45 + 6, y - h * .7 + 12, x + w * .45 + 36, y - h * .7 + 12, 'rgba(60,30,20,.6)', 2); }
  }));
}
function bauTesouro(R) {
  const x0 = 3390, x1 = 3950, yt = 2190, base = 2392, m = (x0 + x1) / 2;
  add(2378, x0 - 30, 1940, x1 + 30, yt + 30, g => {
    LD = -1;
    poly(g, [[x0 + 10, yt + 4], [x1 - 10, yt + 4], [x1 + 20, 1990], [x0 - 20, 1990]], grad(g, 0, 1990, 0, yt, [[0, '#5a1a1e'], [.7, '#3a0e12'], [1, '#1a0606']]));
    g.beginPath(); g.moveTo(x0 - 20, 1992); g.quadraticCurveTo(m, 1930, x1 + 20, 1992); g.closePath(); g.fillStyle = '#4a2c16'; g.fill();
    poly(g, [[x0 + 10, yt + 4], [x1 - 10, yt + 4], [x1 + 20, 1990], [x0 - 20, 1990]], null, '#4a2c16', 18); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const u = (i + .5) / 6, v = (j + .5) / 3, xx = lerp(lerp(x0 - 10, x1 + 10, u), lerp(x0 + 20, x1 - 20, u), v), yy = lerp(1998, yt - 2, v); ell(g, xx, yy, 4, 3, '#1a0606'); ell(g, xx - 1, yy - 1, 1.5, 1, 'rgba(255,170,160,.35)'); }
    poly(g, [[x0 + 16, yt + 6], [x1 - 16, yt + 6], [x1 - 30, yt - 40], [x0 + 30, yt - 40]], '#1a0e06');
    const r = rnd(808); for (let i = 0; i < 120; i++) { const x = x0 + 40 + r() * (x1 - x0 - 80), y = yt - 30 + r() * 40 - Math.sin((x - x0) / (x1 - x0) * Math.PI) * 26; ell(g, x, y + 1.5, 10, 4, '#6a4a14'); ell(g, x, y, 10, 4, '#d4a640'); ell(g, x - 2, y - 1, 6, 2, '#f4d888'); }
    for (const [x, y, c] of [[3500, 2150, '#a8202a'], [3720, 2146, '#2a8a5a'], [3820, 2160, '#a8202a'], [3600, 2160, '#3a5aa8']]) { poly(g, [[x, y - 9], [x + 9, y], [x, y + 9], [x - 9, y]], c); poly(g, [[x, y - 9], [x + 4, y - 2], [x - 3, y - 3]], 'rgba(255,255,255,.6)'); }
    g.strokeStyle = '#e8e0d0'; g.lineWidth = 4; g.setLineDash([1, 7]); g.lineCap = 'round'; g.beginPath(); g.moveTo(3430, 2170); g.quadraticCurveTo(3520, 2230, 3560, 2140); g.stroke(); g.setLineDash([]);
    box(g, 3760, 2090, 30, 70, cil(g, 3760, 3790, LATAO, -1), 4); ell(g, 3775, 2090, 26, 8, cil(g, 3750, 3800, LATAO, -1)); ell(g, 3775, 2090, 20, 5, '#3a2410'); ell(g, 3775, 2162, 22, 6, LATAO);
  });
  add(base, x0 - 30, yt - 30, x1 + 30, base + 16, g => {
    LD = -1; ell(g, m, base, 300, 16, 'rgba(0,0,0,.55)');
    box(g, x0, yt, x1 - x0, base - yt, cil(g, x0, x1, '#5a3820', -1), 4);
    for (let y = yt + 50; y < base; y += 50) line(g, x0 + 4, y, x1 - 4, y, 'rgba(0,0,0,.4)', 2);
    box(g, x0 - 8, yt - 6, x1 - x0 + 16, 22, cil(g, x0, x1, '#3a2010', -1), 3);
    for (const x of [x0 + 60, m, x1 - 60]) { box(g, x - 14, yt - 6, 28, base - yt + 6, cil(g, x - 14, x + 14, '#2a2622', -1), 2); for (let y = yt + 14; y < base; y += 36) { ell(g, x, y, 3.5, 3.5, '#1a1612'); ell(g, x - 1, y - 1, 1.5, 1.5, '#8a8274'); } }
    box(g, m - 30, yt + 20, 60, 60, cil(g, m - 30, m + 30, LATAO, -1), 6); ell(g, m, yt + 46, 5, 5, '#1a1008');
    const r = rnd(99); for (let i = 0; i < 10; i++) { const x = x0 + 30 + r() * (x1 - x0 - 60); ell(g, x, yt - 2 + r() * 4, 10, 4, '#d4a640'); }
  });
}
function lunetaTripe() {
  add(1650, 2470, 1220, 2800, 1660, g => {
    LD = -1;
    for (const [bx, by] of [[2560, 1650], [2720, 1650], [2650, 1636]]) { line(g, 2640, 1380, bx, by, '#2a1a10', 9); line(g, 2640, 1380, bx, by, '#6a4626', 5); }
    ell(g, 2640, 1380, 14, 10, LATAO);
    g.save(); g.translate(2640, 1350); g.rotate(-.26);
    box(g, -170, -14, 150, 28, cil(g, -170, -20, '#6a4626', -1), 4); box(g, -20, -18, 90, 36, cil(g, -20, 70, LATAO, -1), 4); box(g, 70, -22, 90, 44, cil(g, 70, 160, '#5a2a18', -1), 4);
    for (const x of [-20, 68, 158]) box(g, x - 3, -24, 6, 48, '#c9a04a', 2); ell(g, 162, 0, 6, 22, '#1a1410');
    g.restore(); line(g, 2640, 1350, 2640, 1380, LATAO, 8);
  });
}

/* ====================================================================
   OBJETOS ESCONDIDOS — centrados em 0,0, ~±40
   ==================================================================== */
const ESC = '#1a1410';
const DES = {
  chave(g) {
    for (const [c, e] of [[ESC, 3], ['#625850', 0]]) {
      g.strokeStyle = c; g.lineWidth = 5 + e;
      for (const [x, y, r] of [[-31, 0, 8], [-22, -9, 7], [-22, 9, 7]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
      line(g, -15, 0, 36, 0, c, 6 + e); line(g, -10, -6, -10, 6, c, 4 + e); line(g, -4, -5, -4, 5, c, 3 + e);
      g.fillStyle = c; g.fillRect(22 - e / 2, 0, 14 + e, 15 + e / 2); if (!e) { g.fillStyle = '#3a332e'; g.fillRect(27, 6, 4, 9); }
    }
    line(g, -14, -1.8, 34, -1.8, '#a89a86', 1.5); g.strokeStyle = 'rgba(200,185,160,.6)'; g.lineWidth = 1.2; g.beginPath(); g.arc(-31, 0, 8, 3.4, 4.6); g.stroke();
  },
  monoculo(g) {
    for (let t = 0; t <= 1.001; t += .06) { const x = lerp(lerp(12, 40, t), lerp(40, 26, t), t), y = lerp(lerp(10, 6, t), lerp(6, 36, t), t); ell(g, x, y, 2.6, 1.8, t * 10 % 2 < 1 ? '#c9a04a' : '#8a6428', t * 3); }
    g.strokeStyle = '#8a6428'; g.lineWidth = 2.5; g.beginPath(); g.arc(26, 38, 4, 0, TAU); g.stroke();
    ell(g, -6, -6, 20, 20, 'rgba(190,215,220,.35)');
    g.strokeStyle = ESC; g.lineWidth = 7; g.beginPath(); g.arc(-6, -6, 20, 0, TAU); g.stroke(); g.strokeStyle = '#c9a04a'; g.lineWidth = 4.5; g.stroke();
    g.strokeStyle = '#f4dc90'; g.lineWidth = 1.2; g.beginPath(); g.arc(-6, -6, 21, 3.6, 5.2); g.stroke();
    g.strokeStyle = 'rgba(255,255,250,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(-6, -6, 13, 3.7, 4.6); g.stroke();
    ell(g, 13, 8, 4, 4, '#c9a04a');
  },
  pena(g) {
    g.save(); g.rotate(.55);
    g.beginPath(); g.moveTo(0, -44); g.quadraticCurveTo(-17, -20, -6, 22); g.lineTo(0, 24); g.lineTo(5, 18); g.quadraticCurveTo(15, -16, 0, -44); g.closePath();
    g.fillStyle = grad(g, -14, 0, 14, 0, [[0, '#9a8a74'], [.45, '#ece4d4'], [1, '#b8aa94']]); g.fill(); g.strokeStyle = 'rgba(60,45,30,.6)'; g.lineWidth = 1; g.stroke();
    for (let y = -36; y < 18; y += 4) { line(g, 0, y, -9 + (y + 36) * .05, y + 7, 'rgba(110,95,75,.5)', .8); line(g, 0, y, 8 - (y + 36) * .04, y + 6, 'rgba(110,95,75,.5)', .8); }
    for (const y of [-26, -14]) { g.fillStyle = 'rgba(90,60,35,.55)'; g.fillRect(-10, y, 20, 4); }
    line(g, 0, -42, 0, 34, '#f4ecdc', 2.2); poly(g, [[-2, 30], [2, 30], [.5, 46], [-.5, 46]], '#2a2018');
    g.restore();
  },
  bussola(g) {
    g.strokeStyle = ESC; g.lineWidth = 6; g.beginPath(); g.arc(0, -36, 6, 0, TAU); g.stroke(); g.strokeStyle = '#c9a04a'; g.lineWidth = 3.5; g.stroke();
    box(g, -5, -32, 10, 6, '#8a6428', 2);
    ell(g, 0, 0, 31, 31, ESC); ell(g, 0, 0, 29, 29, cil(g, -29, 29, '#b8862f', 1)); ell(g, 0, 0, 24, 24, '#5a3a14'); ell(g, 0, 0, 22, 22, '#e8dcbc');
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16; line(g, Math.cos(a) * 18, Math.sin(a) * 18, Math.cos(a) * 21, Math.sin(a) * 21, '#3a2a1a', i % 4 ? .8 : 1.8); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; poly(g, [[Math.cos(a) * 17, Math.sin(a) * 17], [Math.cos(a + .8) * 4, Math.sin(a + .8) * 4], [0, 0], [Math.cos(a - .8) * 4, Math.sin(a - .8) * 4]], i % 2 ? '#8a7a5a' : '#3a2a1a'); }
    poly(g, [[-3, 3], [13, -13], [3, -3]], '#a8202a'); poly(g, [[3, -3], [-13, 13], [-3, 3]], '#2a2420'); ell(g, 0, 0, 2.5, 2.5, '#c9a04a');
    g.strokeStyle = 'rgba(255,255,250,.6)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 17, 3.7, 4.7); g.stroke();
  },
  ancora(g) {
    for (const [c, e] of [[ESC, 3], ['#9a7a3a', 0]]) {
      g.strokeStyle = c; g.lineWidth = 4.5 + e; g.beginPath(); g.arc(0, -33, 7, 0, TAU); g.stroke();
      line(g, 0, -26, 0, 30, c, 6.5 + e); line(g, -19, -18, 19, -18, c, 5 + e); ell(g, -20, -18, 4 + e / 2, 4 + e / 2, c); ell(g, 20, -18, 4 + e / 2, 4 + e / 2, c);
      g.strokeStyle = c; g.lineWidth = 6.5 + e; g.beginPath(); g.arc(0, 6, 26, .3, Math.PI - .3); g.stroke();
      for (const s of [-1, 1]) poly(g, [[s * 25, 12], [s * 36, 2], [s * 31, 20]], c, e ? c : null, e);
    }
    line(g, -1.5, -24, -1.5, 26, 'rgba(255,230,160,.55)', 1.5);
  },
  concha(g) {
    poly(g, [[-12, 24], [-6, 34], [6, 34], [12, 24]], '#c99a7a', 'rgba(90,50,30,.6)', 1);
    g.beginPath(); g.moveTo(0, 28); g.arc(0, 28, 46, -2.55, -.59); g.closePath(); const q = g.createRadialGradient(0, 28, 4, 0, 28, 46); q.addColorStop(0, '#f2dcc6'); q.addColorStop(1, '#cf8e6e'); g.fillStyle = q; g.fill();
    for (let i = 0; i <= 10; i++) { const a = -2.55 + i * (1.96 / 10); line(g, 0, 28, Math.cos(a) * 46, 28 + Math.sin(a) * 46, i % 2 ? 'rgba(150,80,55,.55)' : 'rgba(255,235,215,.6)', i % 2 ? 2.2 : 1.6); }
    g.strokeStyle = 'rgba(80,40,25,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 28); g.arc(0, 28, 46, -2.55, -.59); g.closePath(); g.stroke();
  },
  coruja(g) {
    box(g, -20, 32, 40, 8, cil(g, -20, 20, '#b8862f', 1), 2);
    const f = cil(g, -24, 24, '#e6dcc6', 1);
    ell(g, 0, 10, 22, 24, f); ell(g, 0, -16, 20, 17, f);
    poly(g, [[-18, -24], [-14, -40], [-6, -28]], f); poly(g, [[18, -24], [14, -40], [6, -28]], f);
    for (const s of [-1, 1]) { ell(g, s * 9, -16, 9, 9, '#c9a04a'); ell(g, s * 9, -16, 6.5, 6.5, '#f4eedc'); ell(g, s * 9, -16, 3.5, 3.5, '#1a1410'); ell(g, s * 9 + 1, -17.5, 1, 1, '#fff'); }
    poly(g, [[-3, -10], [3, -10], [0, -3]], '#a8743a');
    g.strokeStyle = 'rgba(120,100,70,.55)'; g.lineWidth = 1.2; for (let r = 0; r < 3; r++) for (let c = -1; c <= 1; c++) { g.beginPath(); g.arc(c * 8 + (r % 2) * 4, 4 + r * 8, 4, 0, Math.PI); g.stroke(); }
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, -2); g.quadraticCurveTo(s * 26, 16, s * 14, 32); g.strokeStyle = 'rgba(120,100,70,.6)'; g.lineWidth = 2; g.stroke(); }
    ell(g, 8, -24, 5, 3, 'rgba(255,255,250,.6)');
  },
  dado(g) {
    poly(g, [[-20, -8], [12, -8], [24, -20], [-8, -20]], '#f6eedc', ESC, 1.5); poly(g, [[12, -8], [24, -20], [24, 12], [12, 24]], '#b8a888', ESC, 1.5); poly(g, [[-20, -8], [12, -8], [12, 24], [-20, 24]], '#e8dcc0', ESC, 1.5);
    for (const [x, y] of [[-12, 0], [4, 0], [-4, 8], [-12, 16], [4, 16]]) ell(g, x, y, 3, 3, '#1a1410');
    ell(g, 2, -14, 2.6, 1.4, '#1a1410');
    for (const [x, y] of [[16, -6], [20, 6]]) ell(g, x, y, 1.6, 2.6, '#1a1410');
  },
  ampulheta(g) {
    const M = '#5a3a20';
    box(g, -24, -42, 48, 9, cil(g, -24, 24, M, 1), 3); box(g, -24, 33, 48, 9, cil(g, -24, 24, M, 1), 3);
    g.beginPath(); g.moveTo(-15, -33); g.bezierCurveTo(-16, -10, -3, -6, -2, 0); g.bezierCurveTo(-3, 6, -16, 10, -15, 33); g.lineTo(15, 33); g.bezierCurveTo(16, 10, 3, 6, 2, 0); g.bezierCurveTo(3, -6, 16, -10, 15, -33); g.closePath();
    g.fillStyle = 'rgba(200,225,230,.25)'; g.fill(); g.strokeStyle = 'rgba(230,240,240,.6)'; g.lineWidth = 1.4; g.stroke();
    poly(g, [[-13, 32], [13, 32], [6, 22], [0, 16], [-6, 22]], '#d8b060'); poly(g, [[-8, -12], [8, -12], [2, -4], [-2, -4]], '#d8b060'); line(g, 0, -3, 0, 18, '#e8c070', 1);
    for (const x of [-20, 20]) { line(g, x, -33, x, 33, ESC, 6); line(g, x, -33, x, 33, '#7a5430', 4); for (const y of [-20, 0, 20]) ell(g, x, y, 3.5, 2.5, '#7a5430'); }
    line(g, -9, -26, -6, -14, 'rgba(255,255,255,.6)', 2);
  },
  carta(g) {
    g.save(); g.rotate(-.12);
    box(g, -36, -23, 72, 46, '#e2d4b0', 2); g.strokeStyle = 'rgba(70,50,25,.7)'; g.lineWidth = 1.4; g.strokeRect(-36, -23, 72, 46);
    line(g, -36, 23, -5, 3, 'rgba(110,85,50,.45)', 1.2); line(g, 36, 23, 5, 3, 'rgba(110,85,50,.45)', 1.2);
    poly(g, [[-36, -23], [36, -23], [0, 6]], '#d6c69e', 'rgba(70,50,25,.6)', 1.2);
    poly(g, Array.from({ length: 12 }, (_, i) => { const a = i * TAU / 12, r = i % 2 ? 9 : 10.5; return [Math.cos(a) * r, 5 + Math.sin(a) * r]; }), '#8e1c20');
    ell(g, 0, 5, 6.5, 6.5, '#a8282c'); g.strokeStyle = '#6a1014'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 5, 4, 0, TAU); g.stroke(); ell(g, -2, 2, 2, 1.5, 'rgba(255,200,190,.5)');
    g.restore();
  },
  relogio(g) {
    for (let t = 0; t <= 1.001; t += .07) { const x = lerp(lerp(4, 30, t), lerp(30, 40, t), t), y = lerp(lerp(-40, -38, t), lerp(-38, -8, t), t); ell(g, x, y, 2.8, 2, t * 14 % 2 < 1 ? '#d4aa50' : '#8a6428', t * 2); }
    g.strokeStyle = ESC; g.lineWidth = 5; g.beginPath(); g.arc(0, -36, 7, 0, TAU); g.stroke(); g.strokeStyle = '#c9a04a'; g.lineWidth = 3; g.stroke();
    box(g, -4, -31, 8, 6, '#b88a36', 2);
    ell(g, 0, 0, 28, 28, ESC); const q = g.createRadialGradient(-8, -8, 2, 0, 0, 28); q.addColorStop(0, '#f6dc8a'); q.addColorStop(1, '#8a6420'); ell(g, 0, 0, 27, 27, q);
    ell(g, 0, 0, 22, 22, '#6a4a18'); ell(g, 0, 0, 20.5, 20.5, '#f2ead6');
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(g, Math.cos(a) * 16, Math.sin(a) * 16, Math.cos(a) * 19, Math.sin(a) * 19, '#2a2018', i % 3 ? 1 : 2.2); }
    g.strokeStyle = 'rgba(40,30,20,.6)'; g.lineWidth = .8; g.beginPath(); g.arc(0, 9, 4.5, 0, TAU); g.stroke();
    line(g, 0, 0, 9, -6, '#1a1410', 2); line(g, 0, 0, -3, -15, '#1a1410', 1.3); ell(g, 0, 0, 1.8, 1.8, '#1a1410');
    g.strokeStyle = 'rgba(255,255,250,.7)'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 15, 3.6, 4.6); g.stroke();
  },
  borboleta(g) {
    for (const s of [-1, 1]) {
      ell(g, s * 18, -9, 22, 13.5, ESC, s * -.5); ell(g, s * 18, -9, 19.5, 11, '#c8742a', s * -.5);
      ell(g, s * 12, 12, 15, 12, ESC, s * .45); ell(g, s * 12, 12, 12.5, 9.5, '#b8642a', s * .45);
      for (const a of [-.9, -.5, -.15, .3]) line(g, s * 2, -2, s * (2 + Math.cos(a) * 30), -2 + Math.sin(a) * 22, 'rgba(20,14,10,.85)', 1.2);
      for (const a of [.5, .9, 1.3]) line(g, s * 2, 2, s * (2 + Math.cos(a) * 20), 2 + Math.sin(a) * 20, 'rgba(20,14,10,.85)', 1.1);
      for (let i = 0; i < 5; i++) ell(g, s * (30 + i * 2 - (i > 2 ? 8 : 0)), -20 + i * 5, 1.4, 1.4, '#f4ecdc');
    }
    ell(g, 0, 2, 3, 15, '#1a1410'); ell(g, 0, -14, 3, 3, '#1a1410');
    g.strokeStyle = '#1a1410'; g.lineWidth = 1; g.beginPath(); g.moveTo(-1, -16); g.quadraticCurveTo(-6, -28, -10, -32); g.moveTo(1, -16); g.quadraticCurveTo(6, -28, 10, -32); g.stroke();
    ell(g, 0, -6, 4, 4, '#d8d8d0'); ell(g, -1, -7, 1.5, 1.5, '#fff');
  },
  lupa(g) {
    line(g, 12, 12, 36, 36, ESC, 13); line(g, 14, 14, 36, 36, '#5a3420', 9); line(g, 18, 16, 34, 32, 'rgba(255,200,150,.35)', 2); line(g, 11, 11, 19, 19, '#b88a36', 12);
    ell(g, -8, -8, 24, 24, 'rgba(200,220,225,.3)');
    g.strokeStyle = ESC; g.lineWidth = 9; g.beginPath(); g.arc(-8, -8, 24, 0, TAU); g.stroke(); g.strokeStyle = cil(g, -32, 16, '#b8862f', 1); g.lineWidth = 6; g.stroke();
    g.strokeStyle = 'rgba(255,255,250,.75)'; g.lineWidth = 3; g.beginPath(); g.arc(-8, -8, 16, 3.6, 4.6); g.stroke();
  },
  tinteiro(g) {
    poly(g, [[-22, -4], [22, -4], [14, -14], [-14, -14]], '#3a4250', ESC, 1.5);
    box(g, -22, -4, 44, 34, grad(g, -22, 0, 22, 0, [[0, '#0c0e14'], [.7, '#2a3040'], [1, '#10121a']]), 3); g.strokeStyle = ESC; g.lineWidth = 1.5; g.strokeRect(-22, -4, 44, 34);
    box(g, -18, 8, 36, 20, 'rgba(10,10,30,.85)', 2); line(g, 14, -2, 14, 26, 'rgba(220,230,255,.45)', 2);
    box(g, -9, -26, 18, 13, cil(g, -9, 9, '#b8862f', 1), 2); box(g, -12, -32, 24, 8, cil(g, -12, 12, '#c9a04a', 1), 3); ell(g, 0, -34, 4, 3, '#8a6428');
  },
  medalha(g) {
    box(g, -15, -42, 30, 6, cil(g, -15, 15, '#c9a04a', 1), 2);
    g.save(); poly(g, [[-13, -36], [13, -36], [11, -6], [0, -1], [-11, -6]], '#6e1f24'); g.clip(); g.fillStyle = '#1f4a35'; g.fillRect(-4, -40, 8, 40); g.fillStyle = '#d4aa50'; g.fillRect(-7, -40, 2, 40); g.fillRect(5, -40, 2, 40); g.restore();
    g.strokeStyle = '#8a6428'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.stroke();
    ell(g, 0, 20, 19, 19, ESC); const q = g.createRadialGradient(-6, 14, 2, 0, 20, 19); q.addColorStop(0, '#f8e090'); q.addColorStop(1, '#8a6420'); ell(g, 0, 20, 18, 18, q);
    poly(g, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 13; return [Math.cos(a) * r, 20 + Math.sin(a) * r]; }), '#b0822a', 'rgba(80,50,10,.6)', 1);
    g.strokeStyle = 'rgba(80,50,10,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 20, 15.5, 0, TAU); g.stroke();
  },
  oculos(g) {
    line(g, -31, -3, 22, -13, 'rgba(110,95,70,.9)', 2); line(g, 31, -3, -22, -13, 'rgba(110,95,70,.9)', 2);
    for (const s of [-1, 1]) { ell(g, s * 18, 0, 14, 14, 'rgba(210,225,230,.25)'); g.strokeStyle = ESC; g.lineWidth = 4.5; g.beginPath(); g.arc(s * 18, 0, 14, 0, TAU); g.stroke(); g.strokeStyle = '#9a8a62'; g.lineWidth = 2.5; g.stroke(); g.strokeStyle = 'rgba(255,255,250,.65)'; g.lineWidth = 2; g.beginPath(); g.arc(s * 18, 0, 9, 3.7, 4.5); g.stroke(); }
    g.strokeStyle = ESC; g.lineWidth = 4.5; g.beginPath(); g.moveTo(-4, -2); g.quadraticCurveTo(0, -9, 4, -2); g.stroke(); g.strokeStyle = '#9a8a62'; g.lineWidth = 2.5; g.stroke();
  },
  colher(g) {
    g.save(); g.rotate(.5);
    const q = g.createLinearGradient(-12, 0, 12, 0); q.addColorStop(0, '#6a6a66'); q.addColorStop(.6, '#e8e8e2'); q.addColorStop(1, '#8a8a84');
    ell(g, 0, 21, 13.5, 19.5, ESC); ell(g, 0, 21, 12, 18, q); ell(g, 1, 23, 8.5, 13, '#9a9a94'); ell(g, 4, 18, 3, 6, 'rgba(255,255,255,.7)');
    poly(g, [[-3, 4], [3, 4], [2, -26], [-2, -26]], q, ESC, 1); ell(g, 0, -33, 6, 9, q); g.strokeStyle = ESC; g.lineWidth = 1; g.beginPath(); g.ellipse(0, -33, 6, 9, 0, 0, TAU); g.stroke();
    ell(g, 0, -34, 2.5, 4, '#7a7a74');
    g.restore();
  },
  mapa(g) {
    g.save(); g.rotate(-.12);
    box(g, -30, 2, 52, 30, '#d6c194', 1); g.strokeStyle = 'rgba(80,55,30,.7)'; g.lineWidth = 1; g.strokeRect(-30, 2, 52, 30);
    g.fillStyle = 'rgba(70,120,120,.45)'; g.fillRect(-28, 4, 48, 26);
    poly(g, [[-26, 8], [-10, 6], [-4, 16], [-14, 28], [-26, 26]], '#c8b080', 'rgba(90,60,30,.8)', 1); poly(g, [[4, 14], [16, 10], [20, 22], [8, 28]], '#c8b080', 'rgba(90,60,30,.8)', 1);
    g.setLineDash([2, 2]); g.strokeStyle = '#8e1c20'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-14, 16); g.quadraticCurveTo(0, 8, 12, 18); g.stroke(); g.setLineDash([]);
    line(g, 9, 15, 15, 21, '#8e1c20', 1.5); line(g, 15, 15, 9, 21, '#8e1c20', 1.5);
    g.fillStyle = grad(g, 0, -12, 0, 6, [[0, '#ecdcb6'], [.5, '#cfb888'], [1, '#8a7048']]); g.fillRect(-38, -12, 76, 18); g.strokeStyle = 'rgba(60,40,20,.7)'; g.strokeRect(-38, -12, 76, 18);
    for (const x of [-38, 38]) { ell(g, x, -3, 4, 9, '#b8a070'); g.strokeStyle = 'rgba(80,55,30,.8)'; g.beginPath(); g.ellipse(x, -3, 2, 5, 0, 0, TAU); g.stroke(); }
    line(g, 12, -13, 12, 7, '#a8202a', 3); g.strokeStyle = '#a8202a'; g.lineWidth = 2; g.beginPath(); g.moveTo(12, 6); g.quadraticCurveTo(6, 14, 2, 18); g.moveTo(12, 6); g.quadraticCurveTo(18, 14, 20, 20); g.stroke();
    g.restore();
  },
  chapeu(g) {
    ell(g, 0, 12, 41, 11, ESC); ell(g, 0, 11, 39, 9.5, grad(g, 0, 2, 0, 20, [[0, '#4a4036'], [1, '#18140f']]));
    g.beginPath(); g.moveTo(-25, 10); g.bezierCurveTo(-28, -10, -24, -32, 0, -32); g.bezierCurveTo(24, -32, 28, -10, 25, 10); g.closePath(); g.fillStyle = cil(g, -26, 26, '#2e2822', 1); g.fill(); g.strokeStyle = ESC; g.lineWidth = 1.5; g.stroke();
    g.save(); g.clip(); g.fillStyle = '#0c0a08'; g.fillRect(-30, 0, 60, 9); g.restore();
    ell(g, 18, 4, 4, 3.5, '#0c0a08'); g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(0, -8, 20, -2.2, -1.3); g.stroke();
  },
  xicara(g) {
    ell(g, 0, 26, 40, 10, ESC); ell(g, 0, 25, 39, 9, '#d8ccb2'); ell(g, 0, 24, 29, 6, '#ece2cc'); g.strokeStyle = '#c9a04a'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 25, 36, 8, 0, 0, TAU); g.stroke();
    g.strokeStyle = ESC; g.lineWidth = 6; g.beginPath(); g.arc(28, 2, 9, -1.4, 1.6); g.stroke(); g.strokeStyle = '#e6dcc6'; g.lineWidth = 3.5; g.stroke();
    g.beginPath(); g.moveTo(-26, -12); g.quadraticCurveTo(-24, 22, -4, 24); g.lineTo(4, 24); g.quadraticCurveTo(24, 22, 26, -12); g.closePath(); g.fillStyle = cil(g, -26, 26, '#e6dcc6', 1); g.fill(); g.strokeStyle = ESC; g.lineWidth = 1.5; g.stroke();
    ell(g, 0, -12, 26, 7, '#e6dcc6'); ell(g, 0, -11.5, 22.5, 5, '#5a3018'); g.strokeStyle = '#c9a04a'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -12, 26, 7, 0, 0, TAU); g.stroke();
    for (const [x, y] of [[-12, 4], [2, 8], [14, 2]]) { ell(g, x, y, 3, 3, '#8e2a2e'); ell(g, x - 4, y + 2, 3, 1.5, '#3a6a44', .5); ell(g, x + 4, y + 2, 3, 1.5, '#3a6a44', -.5); }
  }
};

/* ---------- itens: posição, modo, z ---------- */
const ITENS = [
  { id: 'chave', nome: 'Chave de ferro', modo: 'icone', x: 262, y: 506, r: 40, s: .9, rot: .08, z: 515 },
  { id: 'coruja', nome: 'Coruja de porcelana', modo: 'nome', x: 640, y: 212, r: 40, s: .95, z: 246 },
  { id: 'ampulheta', nome: 'Ampulheta', modo: 'silhueta', x: 1010, y: 1142, r: 42, s: .95, z: 1176 },
  { id: 'relogio', nome: 'Relógio de bolso', modo: 'icone', x: 440, y: 1985, r: 38, s: .85, rot: .4, z: 2333 },
  { id: 'lupa', nome: 'Lupa', modo: 'icone', x: 880, y: 1935, r: 42, s: .95, rot: .6, z: 1940 },
  { id: 'mapa', nome: 'Mapa enrolado', modo: 'icone', x: 1225, y: 1842, r: 42, s: 1, rot: -.35, z: 2065.5 },
  { id: 'pena', nome: 'Pena de escrever', modo: 'silhueta', x: 1282, y: 2248, r: 42, s: 1, rot: 1.05, z: 2386.5 },
  { id: 'dado', nome: 'Dado', modo: 'nome', x: 1468, y: 1700, r: 26, s: .7, z: 1905 },
  { id: 'carta', nome: 'Carta lacrada', modo: 'icone', x: 1690, y: 1832, r: 40, s: .9, rot: -.25, z: 2012 },
  { id: 'medalha', nome: 'Medalha', modo: 'nome', x: 1802, y: 1120, r: 34, s: .8, z: 1501 },
  { id: 'ancora', nome: 'Âncora em miniatura', modo: 'silhueta', x: 2060, y: 1214, r: 36, s: .85, z: 1252 },
  { id: 'monoculo', nome: 'Monóculo', modo: 'nome', x: 2190, y: 1672, r: 34, s: .85, z: 1964 },
  { id: 'tinteiro', nome: 'Tinteiro', modo: 'nome', x: 2470, y: 1660, r: 30, s: .9, z: 1964 },
  { id: 'oculos', nome: 'Óculos', modo: 'silhueta', x: 2265, y: 2272, r: 38, s: .85, rot: -.15, z: 2311 },
  { id: 'colher', nome: 'Colher de prata', modo: 'nome', x: 2640, y: 1228, r: 30, s: .75, rot: 1.35, z: 1253 },
  { id: 'chapeu', nome: 'Chapéu-coco', modo: 'silhueta', x: 3277, y: 772, r: 40, s: .9, z: 800 },
  { id: 'xicara', nome: 'Xícara', modo: 'icone', x: 3090, y: 2124, r: 38, s: .85, z: 2292 },
  { id: 'borboleta', nome: 'Borboleta alfinetada', modo: 'silhueta', x: 3480, y: 360, r: 36, s: .8, z: 47 },
  { id: 'bussola', nome: 'Bússola', modo: 'icone', x: 3480, y: 814, r: 34, s: .85, z: 836 },
  { id: 'concha', nome: 'Concha', modo: 'icone', x: 3620, y: 2160, r: 40, s: 1, rot: .3, z: 2385 }
];
RESERVA.push([215, 310, 520], [590, 690, 250], [975, 1050, 1180], [3440, 3520, 840]);

function bancoJanela(R) {
  add(1499, 1860, 1290, 2740, 1570, g => {
    LD = 1;
    box(g, 1870, 1420, 860, 140, cil(g, 1870, 2730, '#4a2a16', 1), 2);
    for (let i = 0; i < 4; i++) { const x = 1900 + i * 210; box(g, x, 1440, 180, 100, 'rgba(0,0,0,.25)', 3); g.strokeStyle = 'rgba(255,210,150,.12)'; g.lineWidth = 1.5; g.strokeRect(x + 2, 1442, 180, 100); }
    box(g, 1866, 1384, 868, 44, vgr(g, 1384, 1428, '#2a5a3e'), 14); line(g, 1880, 1390, 2720, 1390, 'rgba(200,255,220,.18)', 2);
    for (let x = 1900; x < 2720; x += 80) ell(g, x, 1404, 3, 3, '#123020');
    for (const [x, w, c, r] of [[1960, 120, '#6e1f24', -.12], [2090, 110, '#a07a30', .05], [2600, 130, '#6e1f24', .1]]) { g.save(); g.translate(x, 1350); g.rotate(r); box(g, -w / 2, -48, w, 92, cil(g, -w / 2, w / 2, c, 1), 22); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2 + 10, -2); g.quadraticCurveTo(0, 6, w / 2 - 10, -2); g.stroke(); for (const [px, py] of [[-w / 2, -48], [w / 2, -48], [-w / 2, 44], [w / 2, 44]]) ell(g, px, py, 6, 6, '#c9a04a'); g.restore(); }
    g.translate(2380, 1386); pilha(g, [{ w: 150, t: 20, c: '#3b2a1c' }, { w: 136, t: 16, c: '#1f3d2c', p: 1 }, { w: 120, t: 22, c: '#7a5a32' }]);
    g.translate(150, 0); ell(g, 0, -6, 60, 12, '#4a3a30'); poly(g, [[-60, -6], [60, -6], [52, -24], [-50, -24]], '#5a4a3e'); for (let k = -50; k < 50; k += 10) line(g, k, -22, k + 4, -8, 'rgba(0,0,0,.25)', 2);
  });
  colocar(1499.5, 2215, 1386, .9, 'caixa', R);
}
function caixote(x, base, w, h, z, R) {
  const sd = R() * 1e9 | 0;
  add(z, x - 20, base - h - 60, x + w + 20, base + 12, g => {
    LD = 1; const r = rnd(sd); ell(g, x + w / 2, base, w * .6, 10, 'rgba(0,0,0,.5)');
    for (let i = 0; i < 6; i++) { const ya = base - h * .55 - 34 + r() * 16, xa = x + 10 + r() * (w - 30); poly(g, [[xa, base - h + 4], [xa + 14, base - h + 4], [xa + 12, ya], [xa + 2, ya]], esc(VIDROS, r)); box(g, xa + 3, ya - 8, 8, 10, '#6e1f24', 2); }
    for (let i = 0; i < 26; i++) { const xa = x + r() * w; line(g, xa, base - h + 2, xa + (r() - .5) * 30, base - h - 10 - r() * 20, 'rgba(210,180,110,.8)', 1.5); }
    const tab = h / 4; for (let i = 0; i < 4; i++) { box(g, x, base - h + i * tab + 1, w, tab - 2, vgr(g, base - h + i * tab, base - h + (i + 1) * tab, esc(['#9a7448', '#8a6640', '#a67e50'], r)), 1); }
    for (const xx of [x, x + w - 14]) box(g, xx, base - h, 14, h, cil(g, xx, xx + 14, '#5a3c22', 1));
    g.fillStyle = 'rgba(40,20,10,.55)'; g.font = `bold ${h * .16}px serif`; g.fillText(['FRÁGIL', 'LISBOA', 'Nº 17', 'VINHO'][sd % 4], x + w * .22, base - h * .42);
    for (const [xx, yy] of [[x + 7, base - h + 8], [x + w - 7, base - h + 8], [x + 7, base - 8], [x + w - 7, base - 8]]) ell(g, xx, yy, 2.5, 2.5, '#2a2420');
  });
}
function violino(x, y, z) {
  add(z, x - 200, y - 90, x + 200, y + 40, g => {
    LD = 1; g.translate(x, y); g.rotate(-.08); ell(g, 0, 14, 170, 14, 'rgba(0,0,0,.45)');
    g.beginPath(); g.moveTo(-40, 0); g.bezierCurveTo(-40, -36, -110, -40, -112, -6); g.bezierCurveTo(-114, 30, -44, 32, -40, 10); g.bezierCurveTo(-30, 16, -16, 16, -6, 8); g.bezierCurveTo(6, 30, 60, 26, 62, -2); g.bezierCurveTo(60, -30, 6, -34, -6, -10); g.bezierCurveTo(-16, -16, -30, -16, -40, -6); g.closePath();
    g.fillStyle = grad(g, 0, -36, 0, 30, [[0, '#c8703a'], [.6, '#8a3a1a'], [1, '#4a1a0a']]); g.fill(); g.strokeStyle = '#2a0e04'; g.lineWidth = 2; g.stroke();
    box(g, 60, -6, 110, 12, '#1a120c', 3); ell(g, 178, 0, 12, 9, '#3a1a0a'); for (const k of [150, 160, 170]) line(g, k, -12, k, 12, '#2a1a10', 3);
    for (let k = -4; k <= 4; k += 2.6) line(g, -90, k, 170, k * .6, 'rgba(230,220,200,.6)', .8);
    box(g, -60, -6, 6, 12, '#1a120c'); for (const s of [-1, 1]) { g.strokeStyle = '#1a0a04'; g.lineWidth = 2; g.beginPath(); g.moveTo(-28, s * 12); g.bezierCurveTo(-34, s * 4, -20, s * 4, -26, s * 18); g.stroke(); }
    line(g, -150, 40, 200, 26, '#4a2a16', 3); line(g, -150, 36, 200, 22, 'rgba(230,220,200,.5)', 1);
  });
}

function erva(x, y1, sd) {
  add(1550, x - 50, 225, x + 50, y1 + 90, g => {
    const r = rnd(sd); line(g, x, 226, x, y1, 'rgba(190,170,130,.7)', 1.5);
    for (let i = 0; i < 14; i++) { const a = (r() - .5) * .5, L = 50 + r() * 50, c = esc(['#5a5a32', '#6a6a3a', '#4a4a2a', '#7a6a3a', '#6e3a2a'], r); g.save(); g.translate(x, y1); g.rotate(a); line(g, 0, 0, 0, L, '#4a3a22', 1.5); for (let k = 10; k < L; k += 8) { ell(g, -4, k, 5, 2, c, .7); ell(g, 4, k + 3, 5, 2, c, -.7); } g.restore(); }
    box(g, x - 7, y1 - 4, 14, 10, '#8a6a3a', 2); line(g, x - 7, y1, x + 7, y1 + 2, '#6e1f24', 2);
  });
}
function teia(x, y, r, a0, a1) {
  add(1551, x - r - 4, y - r - 4, x + r + 4, y + r + 4, g => {
    g.strokeStyle = 'rgba(225,220,205,.22)'; g.lineWidth = 1;
    const n = 7, A = k => a0 + (a1 - a0) * k / (n - 1);
    for (let k = 0; k < n; k++) line(g, x, y, x + Math.cos(A(k)) * r, y + Math.sin(A(k)) * r, 'rgba(225,220,205,.25)', 1);
    for (let d = r * .15; d < r; d += r * .14) { g.beginPath(); for (let k = 0; k < n; k++) { const q = d * (1 + (k % 2) * .06); g.lineTo(x + Math.cos(A(k)) * q, y + Math.sin(A(k)) * q); } g.stroke(); }
  });
}

/* ---------- montagem ---------- */
function montar() {
  CHAMAS.length = 0; LUZES.length = 0;
  const R = rnd(2024);
  estrutura(); janela(); varao();
  cortina(1680, 1912, 1800, 1060, 1650, 1905, 16, 1);
  cortina(2688, 2920, 2800, 1060, 2695, 2950, 16, -1);
  estante([0, 420, 840, 1262], 38, 300, [520, 740, 960, 1180, 1400], CHAO, R);
  nicho(14, 1290, 250, 150, R, false);
  estante([3330, 3648, 3962], 38, 620, [840, 1060, 1280], CHAO, R);
  nicho(3336, 3990, 570, 120, R, false);
  cortica(3350, 250, 300, 200); leme(3850, 340, 96);
  retrato(1432, 420, 196, 300); retrato(3680, 260, 90, 120, 46.3);
  relogioPe(); gaiola(3080, 300); chaveiro(3080, 760); mapaParede(2950, 870, 270, 230);
  lanternaPend(560, 380); lanternaPend(3560, 440); lanternaPend(1150, 236, 1549);
  escada(); bancoJanela(R);
  erva(1450, 330, 1); erva(1620, 300, 2); erva(2985, 360, 3); erva(3190, 320, 4); erva(1250, 310, 5);
  teia(1374, 232, 110, 0, Math.PI / 2); teia(3240, 232, 120, Math.PI / 2, Math.PI); teia(4000, 232, 130, Math.PI / 2, Math.PI); teia(0, 232, 100, 0, Math.PI / 2);
  caixote(30, 1810, 250, 150, 1810, R); caixote(60, 1660, 200, 120, 1811, R); caixote(560, 1740, 170, 110, 1740, R);
  for (const [x, s, r] of [[350, 1.9, -.1], [420, 1.6, -.06], [470, 1.3, -.02]]) { const o = G.quadro(R); peca(1720 + s, x, 1725, s, r, o.w, o.h, o.d); }
  violino(1800, 2345, 2350);
  tapete(); lunetaTripe(); escrivaninha(); poltrona(); mesinhaXadrez(); gramofone(); bauEsq(); barril(); pilhasFrente(R);
  livroAbertoChao(2265, 2312, 240, 2310); banquinho(); cavalete(); globoChao(); malas(); bauTesouro(R);
  // gancho do chapéu e cachecol (isca)
  add(790, 3255, 720, 3300, 760, g => { line(g, 3262, 742, 3290, 736, '#2a2420', 5); ell(g, 3292, 735, 4, 4, '#8a6428'); });
  add(1010, 3236, 930, 3320, 1260, g => { ell(g, 3290, 940, 5, 5, '#8a6428'); poly(g, [[3270, 940], [3300, 940], [3312, 1240], [3284, 1250], [3290, 1000], [3262, 1220], [3240, 1212]], '#5a2a1e', 'rgba(0,0,0,.4)', 1.5); for (let y = 1000; y < 1240; y += 30) line(g, 3262, y, 3300, y + 4, 'rgba(255,190,150,.15)', 2); });
  // em cima da escrivaninha
  const zM = 1961;
  add(zM, 2010, 1590, 2170, 1700, g => { LD = 1; g.translate(2085, 1692); pilha(g, [{ w: 130, t: 22, c: '#3a1d24' }, { w: 120, t: 18, c: '#1f3d2c', p: 1 }, { w: 110, t: 24, c: '#5c4a2e' }, { w: 96, t: 16, c: '#6e2626', p: 1 }]); });
  colocar(zM + 1, 2070, 1612, .8, 'vela', R);
  add(zM, 2135, 1650, 2425, 1700, g => { poly(g, [[2140, 1690], [2400, 1694], [2420, 1664], [2170, 1658]], '#cbb68a', 'rgba(80,60,30,.6)', 1); poly(g, [[2160, 1686], [2390, 1690], [2405, 1668], [2180, 1662]], 'rgba(70,120,120,.35)'); poly(g, [[2200, 1680], [2250, 1672], [2270, 1684]], '#a8946a'); poly(g, [[2320, 1686], [2350, 1670], [2380, 1680]], '#a8946a'); });
  colocar(zM + 3, 2600, 1694, .9, 'caveira', R);
  colocar(zM + 3, 2540, 1694, .6, 'ampola', R);
  colocar(zM + 3, 2310, 1694, .45, 'papeis', R);
  add(zM + 5, 2200, 1670, 2295, 1700, g => { poly(g, [[2208, 1690], [2286, 1694], [2282, 1682], [2214, 1676]], '#d8c8a2', 'rgba(80,60,30,.5)', .8); for (let k = 0; k < 4; k++) line(g, 2220, 1680 + k * 3, 2272, 1683 + k * 3, 'rgba(60,40,20,.4)', .6); });
  colocar(zM + 2, 2420, 1692, .55, 'moedas', R);
  add(zM + 2, 2490, 1675, 2600, 1700, g => { line(g, 2500, 1690, 2580, 1682, '#1a1410', 4); line(g, 2560, 1684, 2582, 1682, '#c9a04a', 4); });
  lampadaVerde(2700, 1690, zM + 4);
  // poltrona: almofada sobre a carta
  add(2014, 1700, 1740, 1860, 1880, g => { g.translate(1772, 1812); g.rotate(.22); box(g, -48, -44, 96, 84, cil(g, -48, 48, '#1f4a35', 1), 18); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(0, 8, 40, 0); g.stroke(); for (const [x, y] of [[-48, -44], [48, -44], [-48, 40], [48, 40]]) { line(g, x, y, x + Math.sign(x) * 8, y + 10, '#c9a04a', 3); ell(g, x + Math.sign(x) * 8, y + 14, 3, 6, '#c9a04a'); } });
  // chão perto do gramofone
  add(1945, 840, 1915, 1020, 1975, g => { g.translate(925, 1952); g.rotate(-.1); poly(g, [[-60, 6], [50, 12], [58, -10], [-50, -20]], '#cbb890', 'rgba(70,50,25,.5)', 1); for (let k = -14; k < 6; k += 4) line(g, -44, k, 46, k + 4, 'rgba(60,40,20,.35)', 1); poly(g, [[-60, 6], [-50, -20], [-30, -8]], '#b8a47a'); });
  colocar(1930, 1030, 1920, .9, 'lampiao', R);
  colocar(1950, 640, 1990, .9, 'caixa', R);
  // em cima do baú esquerdo
  add(2335, 470, 1930, 640, 2000, g => { LD = 1; g.translate(560, 1990); g.rotate(-.04); pilha(g, [{ w: 150, t: 22, c: '#2b4a36' }, { w: 130, t: 18, c: '#5a1e1e', p: 1 }]); });
  colocar(2334, 250, 1990, .8, 'moedas', R); colocar(2336, 190, 1996, .9, 'vela', R); colocar(2334, 330, 1980, .6, 'rolos', R);
  add(2334.5, 440, 1960, 540, 2020, g => { g.translate(488, 1992); g.rotate(.2); poly(g, [[-30, -16], [26, -22], [34, 10], [-24, 18]], '#5e1a20', 'rgba(0,0,0,.4)', 1.2); line(g, -26, -10, 28, -16, 'rgba(255,190,170,.25)', 2); line(g, -20, 12, 30, 6, '#c9a04a', 1.5); });
  // peitoril
  colocar(1254, 2085, 1246, .55, 'conchaD', R); colocar(1251, 1960, 1246, .8, 'navioGarrafa', R); colocar(1251, 2200, 1246, .7, 'planta', R);
  colocar(1255, 2690, 1246, .75, 'bule', R); colocar(1251, 2420, 1246, .8, 'frasco', R); colocar(1251, 2540, 1246, .6, 'cristal', R); colocar(1251, 2750, 1246, .55, 'vela', R);
  // banquinho
  colocar(2291, 3010, 2172, .7, 'bule', R); colocar(2291, 3130, 2172, .5, 'ampola', R);
  // pincéis
  add(2072, 3320, 1940, 3420, 2082, g => { LD = -1; box(g, 3340, 2010, 50, 66, cil(g, 3340, 3390, '#5a6a6a', -1), 4); for (const [a, c] of [[-.3, '#8e2a2e'], [-.1, '#c9a04a'], [.15, '#2a4a36'], [.3, '#3a2010']]) { g.save(); g.translate(3365, 2014); g.rotate(a); line(g, 0, 0, 0, -60, '#4a2c16', 4); ell(g, 0, -64, 3, 7, c); g.restore(); } });
  // chão direito e espalhados
  colocar(1700, 3420, 1690, 1, 'caixa', R); colocar(1702, 3400, 1650, .8, 'rolos', R);
  colocar(2200, 2520, 2350, 1, 'papeis', R); colocar(2205, 1960, 2360, .9, 'moedas', R); colocar(2210, 2860, 2380, .9, 'caneca', R);
  colocar(2398, 90, 2398, 1, 'caixa', R); colocar(2370, 900, 2380, 1.2, 'garrafa', R); colocar(2372, 960, 2384, 1, 'garrafa', R);
  // oclusores dos itens
  add(2386.8, 1250, 2220, 1400, 2260, g => { LD = 1; g.translate(1340, 2252); g.rotate(.06); pilha(g, [{ w: 104, t: 18, c: '#5a1e1e', p: 1 }]); });
  { const Z = [[40, 760, 1830, 1900], [1000, 1150, 1780, 1850], [2860, 2960, 1700, 1990], [3330, 3460, 1760, 2100], [2420, 2960, 2330, 2392], [1530, 1600, 2050, 2280], [780, 1000, 1990, 2060]]; const L = [['papeis', 3], ['moedas', 1.5], ['ampola', 1], ['vela', 1], ['caneca', 1], ['conchaD', .6], ['caixa', 1.4], ['rolos', 1.2], ['garrafa', 1], ['frasco', .6], ['figura', .5]];
    for (const [a, b, c, d] of Z) { const n = Math.round((b - a) * (d - c) / 9000) + 1; for (let i = 0; i < n; i++) { const y = c + R() * (d - c), k = sortear(L, R); colocar(y, a + R() * (b - a), y, .7 + (y - 1560) / 840 * .5, k, R); } } }
  colocar(518, 300, 521, .6, 'garrafa', R);
  colocar(248, 676, 251, .8, 'figura', R); colocar(247, 590, 251, .7, 'figura', R);
  colocar(838, 3520, 841, .55, 'ampola', R);
  add(48, 3490, 330, 3560, 420, g => { g.translate(3525, 372); g.rotate(.12); box(g, -22, -30, 44, 56, '#d8c8a0'); for (let k = -22; k < 20; k += 7) line(g, -16, k, 14, k, 'rgba(60,40,20,.45)', 1); ell(g, 0, -26, 4, 4, '#8e1c20'); });
}

/* ---------- luz por cima ---------- */
function pos(g, x0, y0, x1, y1) {
  x1 = Math.min(x1, WD); y1 = Math.min(y1, HT); if (x1 <= x0 || y1 <= y0) return;
  const w = x1 - x0, h = y1 - y0;
  g.globalCompositeOperation = 'multiply';
  const q = g.createRadialGradient(2300, 1150, 250, 2250, 1250, 2700); q.addColorStop(0, 'rgb(255,246,230)'); q.addColorStop(.4, 'rgb(218,184,150)'); q.addColorStop(.75, 'rgb(140,102,78)'); q.addColorStop(1, 'rgb(62,42,32)');
  g.fillStyle = q; g.fillRect(x0, y0, w, h);
  g.globalCompositeOperation = 'screen';
  if (x1 > 1300 && x0 < 3300 && y1 > 300) {
    const f = grad(g, 0, 400, 0, 2300, [[0, 'rgba(255,200,130,.14)'], [.5, 'rgba(255,190,120,.09)'], [1, 'rgba(255,190,120,0)']]);
    for (const [a, b, c, d] of [[1880, 2050, 1500, 1820], [2120, 2300, 1850, 2220], [2380, 2560, 2240, 2620]]) poly(g, [[a, 420], [b, 420], [d, 2300], [c, 2300]], f);
    g.save(); g.translate(2200, 2030); g.scale(1, .32); const r = g.createRadialGradient(0, 0, 0, 0, 0, 900); r.addColorStop(0, 'rgba(255,200,130,.28)'); r.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = r; g.fillRect(-900, -900, 1800, 1800); g.restore();
    const r2 = g.createRadialGradient(JX, 950, 100, JX, 950, 900); r2.addColorStop(0, 'rgba(255,200,130,.22)'); r2.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = r2; g.fillRect(JX - 900, 50, 1800, 1800);
  }
  for (const [lx, ly, r, a] of LUZES) {
    if (lx + r < x0 || lx - r > x1 || ly + r < y0 || ly - r > y1) continue;
    const q2 = g.createRadialGradient(lx, ly, 0, lx, ly, r); q2.addColorStop(0, `rgba(255,190,110,${a})`); q2.addColorStop(.35, `rgba(220,140,60,${a * .45})`); q2.addColorStop(1, 'rgba(200,120,50,0)');
    g.fillStyle = q2; const ax = Math.max(x0, lx - r), ay = Math.max(y0, ly - r); g.fillRect(ax, ay, Math.min(x1, lx + r) - ax, Math.min(y1, ly + r) - ay);
  }
  g.globalCompositeOperation = 'source-over';
}
const POEIRA = []; { const R = rnd(333); for (let i = 0; i < 110; i++) POEIRA.push([R(), R(), R(), R()]); }
function dinamico(g, t, x0, y0, x1, y1) {
  for (const [x, y, s] of CHAMAS) {
    if (x < x0 - 60 || x > x1 + 60 || y < y0 - 80 || y > y1 + 80) continue;
    const f = 1 + Math.sin(t * 13 + x) * .08 + Math.sin(t * 23 + y) * .06, k = 44 * s;
    const q = g.createRadialGradient(x, y, 0, x, y, k); q.addColorStop(0, 'rgba(255,200,110,.32)'); q.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = q; g.fillRect(x - k, y - k, 2 * k, 2 * k);
    ell(g, x, y - s, 4.5 * s, 10 * s * f, 'rgba(255,140,50,.85)'); ell(g, x, y + 1.5 * s, 3 * s, 6.5 * s * f, '#ffd98a'); ell(g, x, y + 3 * s, 1.5 * s, 3 * s, '#fff6e0');
  }
  if (x1 > 1490 && x0 < 1590 && y1 > 1110 && y0 < 1400) {
    const a = Math.sin(t * 2.4) * .13; g.save(); g.translate(1540, 1116); g.rotate(a); line(g, 0, 0, 0, 236, '#5a4420', 3); ell(g, 0, 250, 21, 21, '#4a3814'); ell(g, 0, 250, 17, 17, '#7a5c24'); ell(g, -5, 244, 6, 6, 'rgba(255,230,160,.35)'); g.restore();
  }
  if (x1 > 1500 && x0 < 3000 && y1 > 450 && y0 < 2200) {
    for (const [a, b, c, d] of POEIRA) {
      const yy = 450 + ((b * 1700 + t * (6 + d * 10)) % 1700), u = (yy - 420) / 1880, xa = lerp(1880, 1500, u), xb = lerp(2560, 2620, u), xx = lerp(xa, xb, a) + Math.sin(t * .5 + c * 9) * 20;
      if (xx < x0 || xx > x1 || yy < y0 || yy > y1) continue;
      ell(g, xx, yy, 1.2 + c * 1.6, 1.2 + c * 1.6, `rgba(255,225,170,${.1 + .22 * Math.sin(t * 1.3 + d * 20) ** 2})`);
    }
  }
}

CENARIOS.sotao = {
  id: 'sotao', ordem: 1, nome: 'Sótão do Colecionador', icone: '🕰️', desc: 'Vigas, baús e mil curiosidades à luz dos lampiões',
  W: WD, H: HT, corFundo: '#120c08', vinheta: .55, par: [540, 960],
  itens: ITENS, DES, fundo, montar, pos, dinamico
};
