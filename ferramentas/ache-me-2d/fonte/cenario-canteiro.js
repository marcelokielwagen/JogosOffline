/* ====================================================================
   CENÁRIO: ESTALEIRO INDUSTRIAL (id canteiro)
   Complexo portuário-industrial em vista isométrica 2:1 ao anoitecer.
   Coordenadas de chão (u,v) e altura h:  x = OX + u - v ;  y = OY + (u+v)/2 - h
   Convenção de z: z = y da base frontal do objeto (ZB). Decalques do chão: z muito negativo.
   ==================================================================== */
const OX = 2000, OY = -1200, S2 = Math.SQRT2;
const PX = (u, v) => OX + u - v, PY = (u, v, h) => OY + (u + v) / 2 - (h || 0);
const P = (u, v, h) => [OX + u - v, OY + (u + v) / 2 - (h || 0)];
const ZB = (u, v) => OY + (u + v) / 2;
const vis = (u, v, m) => { m = m == null ? 160 : m; const x = PX(u, v), y = PY(u, v); return x > -m && x < 4000 + m && y > -m && y < 2400 + m; };
const pick = (a, R) => a[Math.floor(R() * a.length)];
const CONT = 'rgba(4,7,12,.62)';

/* ---------- cores ---------- */
const _tc = new Map();
function rgbOf(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function tom(h, f) { const c = rgbOf(h); return `rgb(${c.map(x => Math.round(f > 1 ? x + (255 - x) * Math.min(1, f - 1) : x * f)).join(',')})`; }
function TT(h) { let t = _tc.get(h); if (!t) { t = { b: h, t: tom(h, 1.14), l: tom(h, .82), r: tom(h, .58), e: tom(h, 1.55), k: tom(h, .36) }; _tc.set(h, t); } return t; }

/* ---------- caminhos e planos isométricos ---------- */
function pth(g, pts) { g.beginPath(); for (let i = 0; i < pts.length; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); }
function fp(g, pts, c) { pth(g, pts); g.closePath(); g.fillStyle = c; g.fill(); }
function emChao(g, h) { g.translate(OX, OY - (h || 0)); g.transform(1, .5, -1, .5, 0, 0); }          // (u,v)
function emFaceL(g, v) { const p = P(0, v); g.translate(p[0], p[1]); g.transform(1, .5, 0, -1, 0, 0); }  // plano v: (u,h)
function emFaceR(g, u) { const p = P(u, 0); g.translate(p[0], p[1]); g.transform(-1, .5, 0, -1, 0, 0); } // plano u: (v,h)
function ln(g, a, b, c, w) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }

/* bloco isométrico com faces clara/média/escura, contorno e aresta de luz */
function cubo(g, u, v, h0, w, d, h, c, leve) {
  const t = typeof c === 'string' ? TT(c) : c, z1 = h0 + h;
  const A = P(u, v, z1), B = P(u + w, v, z1), C = P(u + w, v + d, z1), D = P(u, v + d, z1), C0 = P(u + w, v + d, h0), D0 = P(u, v + d, h0), B0 = P(u + w, v, h0);
  fp(g, [D0, C0, C, D], t.l); fp(g, [C0, B0, B, C], t.r); fp(g, [A, B, C, D], t.t);
  if (leve) return;
  g.lineJoin = 'round'; g.lineWidth = .7; g.strokeStyle = CONT; pth(g, [A, B, B0, C0, D0, D]); g.closePath(); g.stroke();
  g.strokeStyle = t.e; g.lineWidth = .5; pth(g, [D, C, B]); g.stroke();
}
function sombraCubo(g, u, v, w, d, h, a) { const s = Math.min(h * .6, 160), s2 = s * .3; fp(g, [P(u, v), P(u + w, v), P(u + w + s, v + s2), P(u + w + s, v + d + s2), P(u + s, v + d + s2), P(u, v + d)], `rgba(0,3,10,${a == null ? .3 : a})`); }
function addCubo(z, u, v, w, d, hTop, fn) { add(z == null ? ZB(u + w, v + d) : z, PX(u, v + d) - 14, PY(u, v, hTop) - 14, PX(u + w, v) + 14 + Math.min(hTop * .7, 170), PY(u + w, v + d) + 14 + Math.min(hTop * .4, 100), fn); }

/* cilindro vertical (tanque) visto de cima: centro P(u,v), raio de chão r */
function cil(g, x, y, rx, h, cor, topo) {
  const ry = rx / 2, gr = g.createLinearGradient(x - rx, 0, x + rx, 0);
  gr.addColorStop(0, tom(cor, .9)); gr.addColorStop(.3, tom(cor, 1.22)); gr.addColorStop(.62, tom(cor, .82)); gr.addColorStop(1, tom(cor, .42));
  g.beginPath(); g.moveTo(x + rx, y - h); g.lineTo(x + rx, y); g.ellipse(x, y, rx, ry, 0, 0, Math.PI, false); g.lineTo(x - rx, y - h); g.ellipse(x, y - h, rx, ry, 0, Math.PI, 0, true); g.closePath();
  g.fillStyle = gr; g.fill(); g.strokeStyle = CONT; g.lineWidth = .7; g.stroke();
  ell(g, x, y - h, rx, ry, topo || tom(cor, 1.08)); g.strokeStyle = tom(cor, 1.5); g.lineWidth = .6; g.beginPath(); g.ellipse(x, y - h, rx, ry, 0, 0, TAU); g.stroke();
}
function anel(g, x, y, rx, c, w) { g.strokeStyle = c; g.lineWidth = w || .8; g.beginPath(); g.ellipse(x, y, rx, rx / 2, 0, 0, Math.PI, false); g.stroke(); }
/* tubo horizontal entre dois pontos 3D */
function tubo(g, a, b, r, cor) { const t = TT(cor); g.lineCap = 'butt'; ln(g, a, b, t.k, r * 2 + 1.2); ln(g, a, b, t.l, r * 2); ln(g, [a[0], a[1] - r * .45], [b[0], b[1] - r * .45], t.e, Math.max(.6, r * .55)); }

/* ---------- luzes (para pos/dinamico) ---------- */
const LUZES = [], PISCA = [], FUMACA = [];
const LUZ_Q = 'rgba(255,168,84,', LUZ_B = 'rgba(190,220,255,', LUZ_C = 'rgba(70,225,255,', LUZ_V = 'rgba(255,70,60,';
function luzChao(x, y, r, cor, a) { LUZES.push({ x, y, r, cor, a, k: .5 }); }
function luzPonto(x, y, r, cor, a) { LUZES.push({ x, y, r, cor, a, k: 1 }); }

/* ---------- ocupação do chão (evita sobreposição da bagunça) ---------- */
const OCN = 280, CEL = 20, OC = new Uint8Array(OCN * OCN);
function ocupar(u, v, w, d) { for (let i = Math.max(0, Math.floor(u / CEL)); i <= Math.min(OCN - 1, Math.floor((u + w) / CEL)); i++) for (let j = Math.max(0, Math.floor(v / CEL)); j <= Math.min(OCN - 1, Math.floor((v + d) / CEL)); j++) OC[i * OCN + j] = 1; }
function livre(u, v, w, d) { if (u < 0 || v < 0) return false; for (let i = Math.floor(u / CEL); i <= Math.floor((u + w) / CEL); i++) for (let j = Math.floor(v / CEL); j <= Math.floor((v + d) / CEL); j++) { if (i >= OCN || j >= OCN || OC[i * OCN + j]) return false; } return true; }

/* ---------- lotes do chão (fundo) ---------- */
const LOTES = [
  { u0: -900, v0: 1250, u1: 5400, v1: 1462, c: '#474d55', gr: 42, gc: 'rgba(0,0,0,.22)' },       // cais
  { u0: 1030, v0: 1462, u1: 4400, v1: 2032, c: '#363c44', gr: 0 },                                // pátio de contêineres
  { u0: -900, v0: 1250, u1: 1030, v1: 2032, c: '#4a3628', gr: 0 },                                // pátio de minério (terra)
  { u0: -900, v0: 2350, u1: 2286, v1: 3292, c: '#363b42', gr: 56, gc: 'rgba(0,0,0,.2)' },         // logística
  { u0: 2404, v0: 2350, u1: 5400, v1: 3292, c: '#37383a', gr: 64, gc: 'rgba(0,0,0,.18)' },         // refinaria
  { u0: -900, v0: 3405, u1: 5400, v1: 3662, c: '#3c4249', gr: 50, gc: 'rgba(0,0,0,.2)' },         // pátio de aeronaves
  { u0: -900, v0: 3662, u1: 5400, v1: 5400, c: '#232b23', gr: 0 },                                 // grama
  { u0: 600, v0: 3712, u1: 5400, v1: 3882, c: '#1b1e22', gr: 0 },                                  // pista
  { u0: 600, v0: 3666, u1: 5400, v1: 3704, c: '#24282d', gr: 0 },                                  // taxiway
  { u0: -900, v0: 2036, u1: 5400, v1: 2226, c: '#3b3530', gr: 0 },                                 // lastro da ferrovia
  { u0: -900, v0: 2230, u1: 5400, v1: 2346, c: '#1f2328', gr: 0 },                                 // avenida
  { u0: -900, v0: 3296, u1: 5400, v1: 3402, c: '#1f2328', gr: 0 },                                 // rua do aeroporto
  { u0: 2290, v0: 1462, u1: 2402, v1: 5400, c: '#1f2328', gr: 0 }                                  // rua transversal
];
const MANCHAS = (() => { const R = rnd(911), a = []; for (let i = 0; i < 700; i++) { const u = R() * 5000 - 200, v = 1250 + R() * 3300; if (!vis(u, v, 300)) continue; a.push({ u, v, r: 30 + R() * 160, e: .3 + R() * .7, c: R() < .55 ? `rgba(0,0,0,${.04 + R() * .07})` : `rgba(200,190,170,${.02 + R() * .035})` }); } return a; })();

/* ====================================================================
   PEÇAS
   ==================================================================== */
const CORES_CT = ['#8c3a28', '#a65a2a', '#2e5875', '#2d6a66', '#5d646c', '#b08a2a', '#3b5a38', '#8f979c', '#6a2e3a', '#3a4a6a', '#c0702c', '#7a2a22', '#45607a'];
function conteiner(g, u, v, h0, ori, cor, L, R) {
  L = L || 84; const w = ori === 'u' ? L : 17, d = ori === 'u' ? 17 : L, h = 18, t = TT(cor);
  cubo(g, u, v, h0, w, d, h, t);
  g.save(); g.strokeStyle = t.k; g.globalAlpha = .38; g.lineWidth = .9;
  if (ori === 'u') { emFaceL(g, v + d); g.beginPath(); for (let a = u + 3; a < u + w - 1; a += 3.4) { g.moveTo(a, h0 + 1.5); g.lineTo(a, h0 + h - 1.5); } g.stroke(); }
  else { emFaceR(g, u + w); g.beginPath(); for (let a = v + 3; a < v + d - 1; a += 3.4) { g.moveTo(a, h0 + 1.5); g.lineTo(a, h0 + h - 1.5); } g.stroke(); }
  g.restore();
  // portas na face curta
  g.save(); g.lineWidth = .7;
  if (ori === 'u') { emFaceR(g, u + w); g.strokeStyle = t.k; g.beginPath(); g.moveTo(v + d / 2, h0 + 1); g.lineTo(v + d / 2, h0 + h - 1); g.stroke(); g.strokeStyle = t.e; g.globalAlpha = .7; g.beginPath(); for (const a of [.22, .4, .6, .78]) { g.moveTo(v + d * a, h0 + 2); g.lineTo(v + d * a, h0 + h - 2); } g.stroke(); }
  else { emFaceL(g, v + d); g.strokeStyle = t.k; g.beginPath(); g.moveTo(u + w / 2, h0 + 1); g.lineTo(u + w / 2, h0 + h - 1); g.stroke(); g.strokeStyle = t.e; g.globalAlpha = .7; g.beginPath(); for (const a of [.22, .4, .6, .78]) { g.moveTo(u + w * a, h0 + 2); g.lineTo(u + w * a, h0 + h - 2); } g.stroke(); }
  g.restore();
  if (R && R() < .3) { g.save(); emFaceL(g, v + d); g.fillStyle = R() < .5 ? 'rgba(230,230,225,.55)' : 'rgba(20,20,20,.35)'; g.fillRect(u + w * .3, h0 + 7, Math.min(w * .3, 22), 5); g.restore(); }
  if (R && R() < .35) { g.save(); emFaceL(g, v + d); g.fillStyle = 'rgba(60,24,10,.35)'; const a = u + R() * (w - 6); g.fillRect(a, h0 + 2, 1.5 + R() * 3, 8 + R() * 8); g.restore(); }
}
function pilha(u, v, n, ori, R, cores) {
  const L = 84, w = ori === 'u' ? L : 17, d = ori === 'u' ? 17 : L, cs = []; for (let i = 0; i < n; i++) cs.push(cores ? cores[i % cores.length] : pick(CORES_CT, R));
  const R2 = rnd(Math.floor(u * 7 + v * 13));
  addCubo(null, u, v, w, d, n * 18, g => { sombraCubo(g, u, v, w, d, n * 18, .3); for (let i = 0; i < n; i++) conteiner(g, u, v, i * 18, ori, cs[i], L, R2); });
  ocupar(u, v, w, d);
}

/* pessoa minúscula */
const COLETES = ['#e07a1f', '#d8b21c', '#e07a1f', '#c9d23a', '#3a6fa8', '#d8b21c'], CAPAC = ['#e8e4d8', '#d8b21c', '#e07a1f', '#2f6fb0', '#e8e4d8'];
function pessoa(u, v, R) {
  const [x, y] = P(u, v), vc = pick(COLETES, R), hc = pick(CAPAC, R), m = R() < .5 ? 1 : -1, pa = R() * 1.6 - .8;
  add(y, x - 8, y - 16, x + 8, y + 4, g => {
    ell(g, x + 3, y + .6, 4.2, 1.3, 'rgba(0,0,0,.4)');
    line(g, x - 1, y, x - 1 + pa, y - 5.2, '#1b2027', 1.7); line(g, x + 1.2, y, x + 1.2 - pa, y - 5.2, '#1b2027', 1.7);
    box(g, x - 2.5, y - 10.6, 5, 6.2, vc, 1.6); line(g, x - 2.4, y - 7.4, x + 2.4, y - 7.4, 'rgba(235,245,240,.85)', .6);
    line(g, x + 2.4 * m, y - 9.6, x + 3.4 * m, y - 6, vc, 1.2);
    ell(g, x, y - 12, 1.7, 1.8, '#c48e6a'); ell(g, x, y - 12.8, 2.2, 1.3, hc);
  });
}
/* poste */
function poste(u, v, h, cor, R) {
  h = h || 62; const [x, y] = P(u, v), hx = x - 7, hy = y - h + 3;
  add(y, x - 14, y - h - 8, x + 6, y + 4, g => {
    ell(g, x + 2, y + .5, 3.2, 1.2, 'rgba(0,0,0,.4)');
    line(g, x, y, x, y - h, '#3c434b', 2); line(g, x + .6, y, x + .6, y - h, '#59616a', .6); line(g, x, y - h, hx, hy, '#3c434b', 1.4);
    box(g, hx - 3, hy - 1.2, 6, 2.6, '#22272d', 1); ell(g, hx, hy + 1.3, 2.4, 1, cor === LUZ_B ? '#eef6ff' : '#ffe2a8');
  });
  luzChao(hx, y + 4, 95 + R() * 35, cor, .2); luzPonto(hx, hy + 1, 9, cor, .65);
}
function mastro(u, v, h) {
  const [x, y] = P(u, v);
  add(y, x - 22, y - h - 14, x + 22, y + 6, g => {
    ell(g, x + 4, y + 1, 7, 2.4, 'rgba(0,0,0,.4)');
    poly(g, [[x - 3, y], [x + 3, y], [x + 1.3, y - h], [x - 1.3, y - h]], '#4a525b', CONT, .6); line(g, x - 1.5, y, x - .6, y - h, '#6c7580', .6);
    box(g, x - 14, y - h - 6, 28, 3, '#2a3036'); for (let i = 0; i < 4; i++) { box(g, x - 13 + i * 7, y - h - 11, 5.5, 5, '#1d2227', 1); box(g, x - 12.3 + i * 7, y - h - 7.6, 4, 1.6, '#fff3d6'); }
  });
  luzChao(x, y + 10, 260, LUZ_B, .16); luzPonto(x, y - h - 6, 26, LUZ_B, .5); PISCA.push({ x, y: y - h - 14, f: 1.3 + (u % 7) * .1, c: 0 });
}

/* barril, caixote, palete, bobina */
const BARRIS = ['#2f5b8a', '#8a2f25', '#b08a2a', '#3f6a3c', '#5b5f66', '#2f5b8a'];
function barril(g, u, v, cor) { const [x, y] = P(u, v); cil(g, x, y, 5.2, 10, cor); anel(g, x, y - 3.5, 5.2, 'rgba(0,0,0,.4)', .6); anel(g, x, y - 7, 5.2, 'rgba(0,0,0,.4)', .6); ell(g, x - 1.5, y - 10, 1.2, .6, 'rgba(0,0,0,.5)'); }
function caixote(g, u, v, h0, s, cor) { cubo(g, u, v, h0, s, s, s * .8, cor || '#7a5a3a'); g.save(); emFaceL(g, v + s); g.strokeStyle = 'rgba(30,18,8,.55)'; g.lineWidth = .6; g.beginPath(); for (let a = 1; a < 4; a++) { g.moveTo(u, h0 + s * .8 * a / 4); g.lineTo(u + s, h0 + s * .8 * a / 4); } g.moveTo(u, h0); g.lineTo(u + s, h0 + s * .8); g.stroke(); g.restore(); }
function bobina(g, u, v, r, cor) { // carretel de cabo de madeira, em pé no plano v
  const [x, y] = P(u, v, r); const c = TT(cor || '#8a6a42');
  ell(g, x + 3, y + 2, r * .9, r * 1.05, c.r); ell(g, x + 1.5, y + 1, r * .5, r * .62, '#26292c'); ell(g, x, y, r * .9, r * 1.05, c.t); ell(g, x, y, r * .38, r * .45, '#1b1d20');
  g.strokeStyle = c.k; g.lineWidth = .6; g.beginPath(); g.ellipse(x, y, r * .9, r * 1.05, 0, 0, TAU); g.stroke(); ell(g, x - r * .25, y - r * .35, r * .18, r * .1, c.e);
}

/* ---------- guindaste de cais (STS) ---------- */
function guindasteCais(u, cor, trolV, carga, R) {
  const W = 58, vA = 1288, vB = 1408, H = 196, col = TT(cor), cabo = 'rgba(30,34,40,.9)', corCarga = pick(CORES_CT, R);
  // pernas traseiras (lado da água) — z atrás
  addCubo(ZB(u + W, vA + 8), u, vA, W + 8, 8, H, g => { cubo(g, u, vA, 0, 8, 8, H, col); cubo(g, u + W, vA, 0, 8, 8, H, col); cubo(g, u, vA, 54, W + 8, 7, 9, col); cubo(g, u - 4, vA - 6, 0, 16, 20, 7, '#2b3036'); cubo(g, u + W - 4, vA - 6, 0, 16, 20, 7, '#2b3036'); ln(g, P(u + 8, vA + 4, 63), P(u + W, vA + 4, H - 4), col.l, 2); ln(g, P(u + W, vA + 4, 63), P(u + 8, vA + 4, H - 4), col.r, 2); });
  ocupar(u - 4, vA - 6, W + 16, 20);
  // frente: pernas, viga, lança, cabine
  const tip = 850, back = 1480;
  add(ZB(u + W + 8, vB + 8) + 1, PX(u, back) - 30, PY(u, tip, 330) - 20, PX(u + W + 8, tip) + 30, PY(u + W + 8, vB + 30) + 10, g => {
    sombraCubo(g, u, vB, W + 8, 8, 60, .25);
    cubo(g, u - 4, vB - 6, 0, 16, 20, 7, '#2b3036'); cubo(g, u + W - 4, vB - 6, 0, 16, 20, 7, '#2b3036');
    cubo(g, u, vB, 0, 8, 8, H, col); cubo(g, u + W, vB, 0, 8, 8, H, col); cubo(g, u, vB, 54, W + 8, 7, 9, col);
    ln(g, P(u + 8, vB + 4, 63), P(u + W, vB + 4, H - 4), col.l, 2); ln(g, P(u + W, vB + 4, 63), P(u + 8, vB + 4, H - 4), col.l, 2);
    // vigas laterais (ao longo de v) no topo
    cubo(g, u, vA, H, 8, vB - vA + 8, 10, col); cubo(g, u + W, vA, H, 8, vB - vA + 8, 10, col);
    // A-frame
    for (const uu of [u + 4, u + W + 4]) { ln(g, P(uu, vA + 4, H + 10), P(uu, 1350, 300), col.r, 3); ln(g, P(uu, vB + 4, H + 10), P(uu, 1350, 300), col.l, 3); }
    ln(g, P(u + 4, 1350, 300), P(u + W + 4, 1350, 300), col.t, 3);
    // lança
    const ub = u + W / 2 - 4;
    cubo(g, ub - 6, tip, H + 10, 28, back - tip, 12, col);
    g.save(); emFaceR(g, ub + 22); g.strokeStyle = col.k; g.lineWidth = 1; g.beginPath(); for (let a = tip; a < back - 20; a += 22) { g.moveTo(a, H + 11); g.lineTo(a + 11, H + 21); g.lineTo(a + 22, H + 11); } g.stroke(); g.restore();
    // estais
    for (const [a, b] of [[tip + 6, 300], [tip + 180, 300], [back - 6, 300]]) { ln(g, P(ub + 8, 1350, 300), P(ub + 8, a, H + 22), cabo, 1); }
    // casa de máquinas
    cubo(g, ub - 8, 1418, H + 22, 34, 42, 22, '#d9dcd6'); g.save(); emFaceL(g, 1460); g.fillStyle = '#1b2330'; g.fillRect(ub - 4, H + 30, 26, 6); g.fillStyle = 'rgba(255,214,140,.85)'; g.fillRect(ub + 2, H + 31, 5, 4); g.restore();
    // carrinho e cabos
    cubo(g, ub - 2, trolV, H + 2, 20, 16, 8, '#2b3036');
    const hs = carga;
    ln(g, P(ub + 4, trolV + 8, H + 2), P(ub + 4, trolV + 8, hs + 22), cabo, .8); ln(g, P(ub + 14, trolV + 8, H + 2), P(ub + 14, trolV + 8, hs + 22), cabo, .8);
    cubo(g, ub - 34, trolV, hs + 18, 84, 17, 3, '#c9a227');
    conteiner(g, ub - 34, trolV, hs, 'u', corCarga, 84);
    // cabine do operador
    cubo(g, ub + 22, trolV - 6, H - 14, 12, 12, 14, '#d9dcd6'); g.save(); emFaceL(g, trolV + 6); g.fillStyle = 'rgba(110,210,255,.8)'; g.fillRect(ub + 23, H - 10, 10, 6); g.restore();
  });
  const pt = P(u + W / 2, 850, 230); PISCA.push({ x: pt[0], y: pt[1], f: 1.1 + R() * .4, c: 0 }); const p2 = P(u + 4, 1350, 304); PISCA.push({ x: p2[0], y: p2[1], f: .9 + R() * .4, c: 0 });
  const pl = P(u + W / 2, 1350, 0); luzChao(pl[0], pl[1], 170, LUZ_B, .13);
  ocupar(u - 4, vB - 6, W + 16, 20);
}

/* ---------- RTG (pórtico de pátio) sobre um bloco ---------- */
function rtg(u, v0, rows) {
  const W = 30, D = rows * 20 + 14, H = 98, va = v0 - 10, col = TT('#c9a227');
  addCubo(ZB(u + W, va + 6), u, va, W + 6, 6, H, g => { cubo(g, u, va, 0, 6, 6, H, col); cubo(g, u + W, va, 0, 6, 6, H, col); cubo(g, u - 3, va - 2, 0, W + 12, 10, 6, '#2c3238'); });
  const vb = va + D;
  add(ZB(u + W + 6, vb + 6) + .5, PX(u, vb + 10) - 20, PY(u, va, H + 30) - 10, PX(u + W + 6, va) + 40, PY(u + W + 6, vb + 10) + 20, g => {
    cubo(g, u - 3, vb - 2, 0, W + 12, 10, 6, '#2c3238'); cubo(g, u, vb, 0, 6, 6, H, col); cubo(g, u + W, vb, 0, 6, 6, H, col);
    cubo(g, u, va, H, 6, D + 6, 9, col); cubo(g, u + W, va, H, 6, D + 6, 9, col); cubo(g, u, va, H - 6, W + 6, 6, 6, col); cubo(g, u, vb, H - 6, W + 6, 6, 6, col);
    cubo(g, u + 4, va + 18, H + 9, W - 2, 22, 10, '#5b6168'); cubo(g, u + W - 2, vb - 28, 30, 8, 10, 10, '#d9dcd6');
    g.save(); emFaceL(g, vb - 18); g.fillStyle = 'rgba(120,215,255,.8)'; g.fillRect(u + W - 1, 33, 6, 5); g.restore();
    const pp = P(u + W / 2, va + D * .6, H); ln(g, pp, [pp[0], pp[1] + 40], 'rgba(25,28,32,.9)', .8);
  });
  const pt = P(u + W / 2, va + D / 2, 0); luzChao(pt[0], pt[1], 110, LUZ_B, .1);
}

/* ---------- navio porta-contêiner ---------- */
function navio(u0, u1, v0, v1, cascoCor, ponteDir, R) {
  const fb = 30, bw = v1 - v0, vm = (v0 + v1) / 2, proa = 110;
  const casco = ponteDir ? [[u0 + proa, v0], [u1 - 8, v0], [u1, v0 + 10], [u1, v1 - 10], [u1 - 8, v1], [u0 + proa, v1], [u0, vm]] : [[u0 + 8, v0], [u1 - proa, v0], [u1, vm], [u1 - proa, v1], [u0 + 8, v1], [u0, v1 - 10], [u0, v0 + 10]];
  const bays = [], u2 = ponteDir ? u1 - 150 : u1 - proa - 20, uS = ponteDir ? u0 + proa + 10 : u0 + 150;
  for (let v = v0 + 8; v + 17 <= v1 - 6; v += 19) for (let u = uS; u + 84 <= u2; u += 90) { const n = R() < .08 ? 0 : 1 + Math.floor(R() * 4.5); const cs = []; for (let i = 0; i < n; i++) cs.push(pick(CORES_CT, R)); bays.push({ u, v, cs }); }
  const ub = ponteDir ? u1 - 120 : u0 + 40;
  add(ZB(u1, v1), PX(u0, v1) - 30, PY(u0, v0, 230) - 30, PX(u1, v0) + 60, PY(u1, v1) + 30, g => {
    // sombra/rastro na água
    g.save(); emChao(g); g.fillStyle = 'rgba(0,8,16,.45)'; g.beginPath(); casco.forEach((p, i) => i ? g.lineTo(p[0] + 10, p[1] + 10) : g.moveTo(p[0] + 10, p[1] + 10)); g.closePath(); g.fill(); g.restore();
    // costado (faces visíveis)
    for (let i = 0; i < casco.length; i++) { const a = casco[i], b = casco[(i + 1) % casco.length], nu = b[1] - a[1], nv = -(b[0] - a[0]); if (nu + nv <= 0.01) continue; const lum = clamp(.55 + (nv - nu) / (Math.hypot(nu, nv) * 4), .35, .9);
      fp(g, [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], fb), P(a[0], a[1], fb)], tom(cascoCor, lum));
      fp(g, [P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], 7), P(a[0], a[1], 7)], tom('#7a2a22', lum));
      ln(g, P(a[0], a[1], fb - 1), P(b[0], b[1], fb - 1), 'rgba(230,230,220,.55)', .8); }
    // convés
    fp(g, casco.map(p => P(p[0], p[1], fb)), '#3c434a'); g.save(); emChao(g, fb); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); for (let u = uS - 4; u < u2; u += 90) { g.moveTo(u, v0 + 4); g.lineTo(u, v1 - 4); } g.stroke(); g.restore();
    // nome no costado
    g.save(); emFaceL(g, v1); g.fillStyle = 'rgba(225,225,215,.5)'; const nu0 = ponteDir ? u0 + proa + 30 : u1 - proa - 140; for (let i = 0; i < 9; i++) g.fillRect(nu0 + i * 11, fb - 13, 7, 6); g.restore();
    // contêineres (fundo -> frente)
    for (const b of bays) for (let i = 0; i < b.cs.length; i++) conteiner(g, b.u, b.v, fb + i * 18, 'u', b.cs[i], 84);
    // superestrutura
    const sh = 120;
    cubo(g, ub, v0 + 12, fb, 60, bw - 24, sh, '#c9cdd0');
    g.save(); emFaceL(g, v1 - 12); for (let k = 0; k < 6; k++) for (let j = 0; j < 7; j++) { g.fillStyle = (k * 7 + j) % 5 === 1 ? 'rgba(255,214,140,.9)' : (k * 3 + j) % 4 === 0 ? 'rgba(140,220,255,.55)' : '#26303a'; g.fillRect(ub + 4 + j * 8, fb + 14 + k * 17, 5, 7); } g.restore();
    g.save(); emFaceR(g, ub + 60); for (let k = 0; k < 6; k++) for (let j = 0; j < 9; j++) { g.fillStyle = (k + j) % 6 === 0 ? 'rgba(255,214,140,.8)' : '#1e262e'; g.fillRect(v0 + 16 + j * 10, fb + 14 + k * 17, 6, 7); } g.restore();
    cubo(g, ub - 6, v0 + 4, fb + sh, 72, bw - 8, 5, '#aeb3b6'); cubo(g, ub + 10, vm - 10, fb + sh + 5, 30, 20, 14, '#d9dcd6');
    const fu = ponteDir ? ub + 70 : ub - 34; cubo(g, fu, vm - 14, fb, 24, 28, sh + 18, '#2a3138'); cubo(g, fu, vm - 14, fb + sh - 6, 24, 28, 10, '#a8352a');
    ln(g, P(ub + 25, vm, fb + sh + 19), P(ub + 25, vm, fb + sh + 60), '#9aa0a6', 1.2); ln(g, P(ub + 15, vm, fb + sh + 48), P(ub + 35, vm, fb + sh + 48), '#9aa0a6', 1);
    // mastro de proa
    const mu = ponteDir ? u0 + proa + 4 : u1 - proa - 4; ln(g, P(mu, vm, fb), P(mu, vm, fb + 50), '#c9cdd0', 1.5);
  });
  const lp = P(ub + 25, (v0 + v1) / 2, fb + 180); PISCA.push({ x: lp[0], y: lp[1], f: 1.4, c: 0 });
  const lb = P(ub + 30, v1, fb + 60); luzPonto(lb[0], lb[1], 60, LUZ_Q, .22);
}
function rebocador(u, v, ori, cor) {
  add(ZB(u + 60, v + 24), PX(u, v + 24) - 20, PY(u, v, 50) - 10, PX(u + 60, v) + 30, PY(u + 60, v + 24) + 16, g => {
    const pts = [[u, v + 4], [u + 44, v], [u + 60, v + 12], [u + 44, v + 24], [u, v + 20]];
    g.save(); emChao(g); g.strokeStyle = 'rgba(190,225,240,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(u - 4, v + 8); g.lineTo(u - 70, v - 6); g.moveTo(u - 4, v + 16); g.lineTo(u - 70, v + 32); g.stroke(); g.restore();
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((b[1] - a[1]) - (b[0] - a[0]) <= 0) continue; fp(g, [P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], 9), P(a[0], a[1], 9)], tom(cor, .7)); }
    fp(g, pts.map(p => P(p[0], p[1], 9)), '#4a3a30'); cubo(g, u + 16, v + 6, 9, 22, 12, 12, '#d9dcd6'); cubo(g, u + 20, v + 8, 21, 14, 8, 8, '#d9dcd6'); cubo(g, u + 10, v + 9, 9, 5, 5, 20, '#262a2e');
    g.save(); emFaceL(g, v + 18); g.fillStyle = 'rgba(255,214,140,.85)'; g.fillRect(u + 18, 15, 4, 3); g.fillRect(u + 25, 15, 4, 3); g.restore();
    for (let k = 0; k < 4; k++) ell(g, ...P(u + 8 + k * 11, v + 22, 4), 2.4, 1.6, '#1a1c1e');
  });
}

/* ---------- trem ---------- */
function vagao(u, vc, tipo, cor, R0) {
  const S = Math.floor(R0() * 1e9), v = vc - 8, L = tipo === 'loco' ? 70 : 92, w = L, d = 16;
  addCubo(null, u, v, w, d, 40, g => { const R = rnd(S);
    sombraCubo(g, u, v, w, d, 16, .3);
    cubo(g, u + 3, v + 2, 0, 16, 12, 4, '#1a1c1f'); cubo(g, u + w - 19, v + 2, 0, 16, 12, 4, '#1a1c1f');
    if (tipo === 'loco') { cubo(g, u, v, 4, w, d, 6, '#2a2d30'); cubo(g, u + 4, v + 2, 10, w - 22, d - 4, 16, cor); cubo(g, u + w - 18, v, 10, 18, d, 22, cor); g.save(); emFaceL(g, v + d); g.fillStyle = '#e8c23a'; g.fillRect(u + 4, 12, w - 22, 2.5); g.fillStyle = 'rgba(140,220,255,.75)'; g.fillRect(u + w - 15, 24, 11, 6); g.restore(); g.save(); emFaceR(g, u + w); g.fillStyle = 'rgba(140,220,255,.75)'; g.fillRect(v + 2, 24, 12, 6); g.fillStyle = '#fff3c8'; g.fillRect(v + 3, 13, 3, 3); g.fillRect(v + 10, 13, 3, 3); g.restore(); }
    else if (tipo === 'tanque') { cubo(g, u, v, 4, w, d, 4, '#26292c'); const a = P(u + 6, vc, 17), b = P(u + w - 6, vc, 17), t = TT(cor); g.lineCap = 'round'; ln(g, a, b, t.k, 20); ln(g, a, b, t.r, 18); ln(g, [a[0], a[1] - 2], [b[0], b[1] - 2], t.l, 14); ln(g, [a[0], a[1] - 5], [b[0], b[1] - 5], t.t, 6); ln(g, [a[0], a[1] - 7], [b[0], b[1] - 7], t.e, 1.4); g.lineCap = 'butt'; const m = P(u + w / 2, vc, 27); cubo(g, u + w / 2 - 4, vc - 4, 25, 8, 8, 3, '#2a2d30'); }
    else if (tipo === 'graneleiro') { cubo(g, u, v, 4, w, d, 4, '#26292c'); cubo(g, u + 2, v, 8, w - 4, d, 18, cor); g.save(); emChao(g, 26); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(u + 6, v + 3, w - 12, d - 6); g.fillStyle = R() < .5 ? '#2a2b2d' : '#7a4a30'; g.fillRect(u + 8, v + 4, w - 16, d - 8); g.restore(); g.save(); emFaceL(g, v + d); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); for (let a = u + 10; a < u + w - 4; a += 10) { g.moveTo(a, 9); g.lineTo(a, 25); } g.stroke(); g.restore(); }
    else { cubo(g, u, v, 4, w, d, 3, '#2b2e31'); if (tipo === 'ct') { conteiner(g, u + 4, v - .5, 7, 'u', cor, 42); conteiner(g, u + 46, v - .5, 7, 'u', pick(CORES_CT, R), 42); } else if (tipo === 'vigas') { for (let k = 0; k < 3; k++) cubo(g, u + 4, v + 1 + k * 5, 7, w - 8, 4, 4 + (k === 1 ? 4 : 0), '#6a5a50'); cubo(g, u + 20, v, 7, 4, d, 10, '#3a3e42'); cubo(g, u + w - 24, v, 7, 4, d, 10, '#3a3e42'); } }
  });
}

/* ---------- caminhão / carro / empilhadeira ---------- */
const CABINES = ['#b8402c', '#2f5f8f', '#d9dcd6', '#c99a2a', '#3d6b47', '#5a6068', '#d9dcd6'];
function caminhao(u, v, ori, frente, carga, R0) {
  // ori 'u': comprimento ao longo de u; frente = +1 (cabine em +u) ou -1
  const L = 104, D = 15, cab = pick(CABINES, R0), cc = pick(CORES_CT, R0), S = Math.floor(R0() * 1e9);
  const w = ori === 'u' ? L : D, d = ori === 'u' ? D : L;
  addCubo(null, u, v, w, d, 40, g => { const R = rnd(S);
    sombraCubo(g, u, v, w, d, 20, .32);
    const seg = (a0, a1, h0, hh, c) => ori === 'u' ? cubo(g, u + a0, v, h0, a1 - a0, D, hh, c) : cubo(g, u, v + a0, h0, D, a1 - a0, hh, c);
    const cabA = frente > 0 ? L - 18 : 0, trA = frente > 0 ? 0 : 20;
    seg(2, L - 2, 1, 4, '#1c1e21');
    if (carga === 'ct') { seg(trA, trA + 84, 5, 3, '#2b2e31'); if (ori === 'u') conteiner(g, u + trA, v - 1, 8, 'u', cc, 84, R); else conteiner(g, u - 1, v + trA, 8, 'v', cc, 84, R); }
    else if (carga === 'tanque') { seg(trA, trA + 84, 5, 3, '#2b2e31'); const a = ori === 'u' ? P(u + trA + 6, v + D / 2, 15) : P(u + D / 2, v + trA + 6, 15), b = ori === 'u' ? P(u + trA + 78, v + D / 2, 15) : P(u + D / 2, v + trA + 78, 15); g.lineCap = 'round'; ln(g, a, b, '#3a3f44', 18); ln(g, a, b, '#9aa3aa', 16); ln(g, [a[0], a[1] - 4], [b[0], b[1] - 4], '#c9d0d5', 6); g.lineCap = 'butt'; }
    else if (carga === 'bau') { seg(trA, trA + 84, 5, 22, '#c8ccd0'); }
    else { seg(trA, trA + 84, 5, 4, '#4a4f55'); }
    seg(cabA, cabA + 18, 4, 18, cab);
    g.save(); if (ori === 'u') { emFaceR(g, u + (frente > 0 ? L : 18)); g.fillStyle = 'rgba(120,200,240,.6)'; g.fillRect(v + 2, 13, D - 4, 6); if (frente > 0) { g.fillStyle = '#fff3c8'; g.fillRect(v + 1, 6, 3, 2.5); g.fillRect(v + D - 4, 6, 3, 2.5); } } else { emFaceL(g, v + (frente > 0 ? L : 18)); g.fillStyle = 'rgba(120,200,240,.6)'; g.fillRect(u + 2, 13, D - 4, 6); if (frente > 0) { g.fillStyle = '#fff3c8'; g.fillRect(u + 1, 6, 3, 2.5); g.fillRect(u + D - 4, 6, 3, 2.5); } } g.restore();
    for (const a of [8, 30, 62, 74, L - 10]) { const p = ori === 'u' ? P(u + a, v + D, 3) : P(u + D, v + a, 3); ell(g, p[0], p[1], 2.6, 2.6, '#111316'); ell(g, p[0], p[1], 1, 1, '#555b60'); }
  });
  if (frente > 0) { const p = ori === 'u' ? P(u + L + 6, v + D / 2) : P(u + D / 2, v + L + 6); luzChao(p[0] + (ori === 'u' ? 30 : -30), p[1] + 15, 55, LUZ_Q, .2); }
  ocupar(u, v, w, d);
}
const CARROS = ['#5b6168', '#2a2f36', '#8a8f94', '#7a2a24', '#2f4a6a', '#c9ccce', '#3c4a3c', '#6a5a48'];
function carro(g, u, v, ori, cor) {
  const w = ori === 'u' ? 22 : 11, d = ori === 'u' ? 11 : 22; sombraCubo(g, u, v, w, d, 8, .3);
  cubo(g, u, v, 1.5, w, d, 5, cor); if (ori === 'u') cubo(g, u + 5, v + 1, 6.5, 11, d - 2, 4, '#1a2230'); else cubo(g, u + 1, v + 5, 6.5, w - 2, 11, 4, '#1a2230');
  if (ori === 'u') cubo(g, u + 5, v + 1, 10.5, 11, d - 2, 1, cor, 1); else cubo(g, u + 1, v + 5, 10.5, w - 2, 11, 1, cor, 1);
}
function empilhadeira(g, u, v, cor, carga) {
  sombraCubo(g, u, v, 18, 12, 14, .3); cubo(g, u, v, 1, 14, 12, 7, cor || '#d8a21c'); cubo(g, u + 2, v + 2, 8, 6, 8, 2, '#222222'); ln(g, P(u + 2, v + 2, 8), P(u + 2, v + 2, 20), '#222222', 1); ln(g, P(u + 10, v + 2, 8), P(u + 10, v + 2, 20), '#222222', 1); ln(g, P(u + 2, v + 10, 8), P(u + 2, v + 10, 20), '#222222', 1); ln(g, P(u + 10, v + 10, 8), P(u + 10, v + 10, 20), '#222222', 1); cubo(g, u + 1, v + 1, 20, 11, 10, 1.5, '#333333', 1);
  cubo(g, u + 14, v + 1, 0, 2, 10, 22, '#2a2a2a'); cubo(g, u + 16, v + 2, 3, 6, 8, 1, '#444444'); if (carga) caixote(g, u + 16, v + 2, 4, 8, '#7a5a3a');
}

/* ---------- edifícios ---------- */
function galpao(u, v, w, d, h, cor, teto, R0, op) {
  op = op || {}; const S = Math.floor(R0() * 1e9);
  addCubo(null, u, v, w, d, h + 20, g => { const R = rnd(S);
    sombraCubo(g, u, v, w, d, h, .34); cubo(g, u, v, 0, w, d, h, cor);
    const t = TT(cor);
    // faixas de parede (ondulado)
    g.save(); emFaceL(g, v + d); g.strokeStyle = t.k; g.globalAlpha = .28; g.lineWidth = .8; g.beginPath(); for (let a = u + 4; a < u + w; a += 4) { g.moveTo(a, 1); g.lineTo(a, h - 1); } g.stroke(); g.globalAlpha = 1;
    if (op.docas) { const n = Math.floor((w - 20) / 30); for (let i = 0; i < n; i++) { const a = u + 12 + i * 30, aceso = R() < .5; g.fillStyle = '#15191e'; g.fillRect(a, 0, 20, 22); g.fillStyle = aceso ? 'rgba(255,200,120,.75)' : '#2a3038'; g.fillRect(a + 2, 0, 16, aceso ? 20 : 10 + R() * 10); g.fillStyle = '#c9a227'; g.fillRect(a - 2, 0, 2, 22); g.fillRect(a + 20, 0, 2, 22); g.fillStyle = '#e8e4d8'; g.fillRect(a + 3, 24, 14, 1.5); } }
    if (op.janelas !== false) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(u + 6, h - 12, w - 12, 6); for (let a = u + 8; a < u + w - 10; a += 9) { g.fillStyle = R() < .3 ? 'rgba(255,210,140,.85)' : R() < .2 ? 'rgba(130,220,255,.6)' : '#1c232b'; g.fillRect(a, h - 11, 6, 4); } }
    g.restore();
    g.save(); emFaceR(g, u + w); g.strokeStyle = t.k; g.globalAlpha = .28; g.lineWidth = .8; g.beginPath(); for (let a = v + 4; a < v + d; a += 4) { g.moveTo(a, 1); g.lineTo(a, h - 1); } g.stroke(); g.globalAlpha = 1;
    g.fillStyle = '#15191e'; g.fillRect(v + d * .35, 0, Math.min(34, d * .3), Math.min(30, h * .6)); g.fillStyle = 'rgba(255,200,120,.5)'; g.fillRect(v + d * .35 + 3, 0, Math.min(34, d * .3) - 6, 6);
    if (op.letreiro) { g.fillStyle = op.letreiro; g.fillRect(v + 8, h - 14, Math.min(60, d * .4), 6); }
    g.restore();
    // telhado
    const tt = TT(teto);
    g.save(); emChao(g, h); g.fillStyle = tt.t; g.fillRect(u + 1, v + 1, w - 2, d - 2); g.strokeStyle = tt.r; g.globalAlpha = .55; g.lineWidth = 1; g.beginPath(); for (let a = u + 4; a < u + w; a += 5) { g.moveTo(a, v + 2); g.lineTo(a, v + d - 2); } g.stroke(); g.globalAlpha = 1;
    g.fillStyle = 'rgba(150,200,220,.28)'; for (let b = v + 18; b < v + d - 14; b += 34) g.fillRect(u + 10, b, w - 20, 5);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5; g.strokeRect(u + 1, v + 1, w - 2, d - 2);
    for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(0,0,0,${.05 + R() * .08})`; g.beginPath(); g.ellipse(u + R() * w, v + R() * d, 10 + R() * 30, 6 + R() * 14, R() * 3, 0, TAU); g.fill(); }
    g.restore();
    // equipamentos do teto
    const nAC = op.ac == null ? 3 + Math.floor(R() * 5) : op.ac;
    for (let i = 0; i < nAC; i++) { const a = u + 10 + R() * (w - 34), b = v + 8 + R() * (d - 30); if (R() < .6) { cubo(g, a, b, h, 14, 10, 7, '#8a9198'); const c = P(a + 7, b + 5, h + 7); ell(g, c[0], c[1], 4.5, 2.2, '#2a2e33'); ell(g, c[0], c[1], 3, 1.4, '#555c63'); } else { const c = P(a, b, h); cil(g, c[0], c[1], 3.4, 8, '#9aa1a8', '#3a3f44'); } }
  });
  ocupar(u, v, w, d);
}
function hangar(u, v, w, d, h, rh, cor, R0) {
  const S = Math.floor(R0() * 1e9);
  addCubo(null, u, v, w, d, h + rh + 10, g => { const R = rnd(S);
    sombraCubo(g, u, v, w, d, h + rh * .6, .34); cubo(g, u, v, 0, w, d, h, cor);
    const N = 12, pts = []; for (let i = 0; i <= N; i++) { const th = Math.PI * i / N; pts.push([v + d / 2 - Math.cos(th) * d / 2, h + Math.sin(th) * rh]); }
    for (let i = N - 1; i >= 0; i--) { const a = pts[i], b = pts[i + 1], nrm = (a[1] - b[1]); const lum = clamp(.62 + (i / N) * .5, .5, 1.15);
      fp(g, [P(u, a[0], a[1]), P(u + w, a[0], a[1]), P(u + w, b[0], b[1]), P(u, b[0], b[1])], tom('#7d8790', lum)); }
    g.save(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .7; g.beginPath(); for (let a = u + 6; a < u + w; a += 6) { pts.forEach((p, i) => { const q = P(a, p[0], p[1]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); } g.stroke(); g.restore();
    // frente (face u+w) em arco com portão
    fp(g, pts.map(p => P(u + w, p[0], p[1])).concat([P(u + w, v + d, h), P(u + w, v, h)]), tom(cor, .6));
    g.save(); emFaceR(g, u + w); g.fillStyle = '#12161b'; g.fillRect(v + 10, 0, d - 20, h + rh * .55); g.fillStyle = 'rgba(255,214,150,.5)'; g.fillRect(v + 14, 0, d - 28, h * .8); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); for (let a = v + 14; a < v + d - 14; a += 12) { g.moveTo(a, 0); g.lineTo(a, h * .8); } g.stroke(); g.restore();
    g.save(); emFaceL(g, v + d); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(u + 4, h - 8, w - 8, 4); for (let a = u + 8; a < u + w - 8; a += 12) { g.fillStyle = R() < .35 ? 'rgba(255,214,140,.85)' : '#1c232b'; g.fillRect(a, h - 7, 7, 3); } g.restore();
  });
  const p = P(u + w + 40, v + d / 2); luzChao(p[0], p[1], 150, LUZ_Q, .2);
  ocupar(u, v, w, d);
}
function predio(u, v, w, d, h, cor, R0, neon) {
  const S = Math.floor(R0() * 1e9);
  addCubo(null, u, v, w, d, h + 30, g => { const R = rnd(S);
    sombraCubo(g, u, v, w, d, h, .34); cubo(g, u, v, 0, w, d, h, cor);
    g.save(); emFaceL(g, v + d); for (let k = 8; k < h - 6; k += 11) for (let a = u + 5; a < u + w - 6; a += 8) { g.fillStyle = R() < .32 ? 'rgba(255,212,140,.9)' : R() < .12 ? 'rgba(120,220,255,.7)' : '#1b222a'; g.fillRect(a, k, 5, 6); } g.restore();
    g.save(); emFaceR(g, u + w); for (let k = 8; k < h - 6; k += 11) for (let a = v + 5; a < v + d - 6; a += 8) { g.fillStyle = R() < .2 ? 'rgba(255,212,140,.75)' : '#161c23'; g.fillRect(a, k, 5, 6); } if (neon) { g.fillStyle = neon; g.fillRect(v + 6, h - 6, d - 12, 3); } g.restore();
    cubo(g, u + 4, v + 4, h, 16, 12, 8, '#7d848b'); cubo(g, u + w - 18, v + d - 14, h, 12, 10, 5, '#5f666d');
    const c = P(u + w / 2, v + d / 2, h); ln(g, c, [c[0], c[1] - 28], '#a0a6ac', 1);
  });
  if (neon) { const c = P(u + w, v + d / 2, h - 5); luzPonto(c[0], c[1], 40, neon.startsWith('rgba(70') ? LUZ_C : LUZ_V, .25); }
  ocupar(u, v, w, d);
}
function portaCabine(g, u, v, cor, R) { conteiner(g, u, v, 0, 'u', cor, 44, null); g.save(); emFaceL(g, v + 17); g.fillStyle = '#20262c'; g.fillRect(u + 6, 0, 7, 13); g.fillStyle = R() < .6 ? 'rgba(255,214,140,.9)' : 'rgba(120,200,240,.6)'; g.fillRect(u + 20, 7, 10, 6); g.restore(); cubo(g, u + 30, v + 4, 18, 8, 6, 4, '#8a9198'); }

/* ---------- refinaria ---------- */
function tanque(u, v, r, h, cor, flut, R0) {
  const [x, y] = P(u, v), rx = r * S2, rotulo = R0() < .7;
  const dq = r >= 40 ? r * 1.32 : 0;
  add(y + r * .7 + dq * .5, x - rx - 6 - dq * 1.5, y - h - rx, x + rx + h * .8 + 10 + dq * 1.5, y + rx * .6 + 10 + dq, g => {
    if (dq) { g.save(); emChao(g); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(u - dq, v - dq, dq * 2, dq * 2); g.restore(); cubo(g, u - dq, v - dq, 0, dq * 2, 3, 5, '#5a5e62', 1); cubo(g, u - dq, v - dq, 0, 3, dq * 2, 5, '#5a5e62', 1); }
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,3,10,.32)'; g.beginPath(); g.ellipse(rx * .5, rx * .12, rx * 1.25, rx * .6, 0, 0, TAU); g.fill(); g.restore();
    ell(g, x, y + 1, rx + 3, rx / 2 + 1.5, '#2a2e33');
    cil(g, x, y, rx, h, cor, flut ? '#4a5056' : null);
    for (let k = 1; k < 4; k++) anel(g, x, y - h * k / 4, rx, 'rgba(0,0,0,.22)', .7);
    if (flut) { ell(g, x, y - h + 2, rx * .88, rx * .42, tom(cor, .5)); ell(g, x - rx * .1, y - h + 4, rx * .74, rx * .34, '#5a6067'); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = .6; g.beginPath(); g.ellipse(x - rx * .1, y - h + 4, rx * .5, rx * .24, 0, 0, TAU); g.stroke(); }
    else { ell(g, x, y - h - 2, rx * .9, rx * .44, tom(cor, 1.18)); ell(g, x, y - h - 4, rx * .25, rx * .12, tom(cor, .8)); }
    // escada em espiral
    g.strokeStyle = 'rgba(30,30,30,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - rx * .9, y + rx * .2); g.lineTo(x + rx * .3, y - h + rx * .45); g.stroke();
    g.strokeStyle = '#c9a227'; g.lineWidth = .6; g.beginPath(); g.moveTo(x - rx * .9, y + rx * .2 - 3); g.lineTo(x + rx * .3, y - h + rx * .45 - 3); g.stroke();
    if (rotulo) { g.fillStyle = 'rgba(230,230,220,.6)'; g.fillRect(x - rx * .55, y - h * .55, rx * .5, 4); g.fillStyle = 'rgba(180,40,30,.7)'; g.fillRect(x - rx * .55, y - h * .55 + 5, rx * .3, 2); }
    if (dq) { cubo(g, u - dq, v + dq - 3, 0, dq * 2, 3, 5, '#6a6e72'); cubo(g, u + dq - 3, v - dq, 0, 3, dq * 2, 5, '#6a6e72'); }
  });
  ocupar(u - r - dq * .3, v - r - dq * .3, r * 2 + dq * .6, r * 2 + dq * .6);
}
function esfera(u, v, r) {
  const [x, y] = P(u, v), cy = y - r - 12;
  add(y + r * .5, x - r - 8, cy - r - 4, x + r * 1.8, y + r * .5, g => {
    g.fillStyle = 'rgba(0,3,10,.3)'; g.beginPath(); g.ellipse(x + r * .6, y + 2, r * 1.3, r * .45, 0, 0, TAU); g.fill();
    for (const a of [-.8, -.3, .3, .8]) { ln(g, [x + a * r * .9, cy + r * .4], [x + a * r, y + Math.abs(a) * 2 - 2], '#4a5056', 2.4); }
    const q = g.createRadialGradient(x - r * .35, cy - r * .4, r * .1, x, cy, r); q.addColorStop(0, '#f2f2ec'); q.addColorStop(.6, '#b8bcbc'); q.addColorStop(1, '#5d6266');
    g.fillStyle = q; g.beginPath(); g.arc(x, cy, r, 0, TAU); g.fill(); g.strokeStyle = CONT; g.lineWidth = .8; g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, cy, r, r * .3, 0, 0, Math.PI); g.stroke();
    g.strokeStyle = 'rgba(40,40,40,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + r * .2, y); g.quadraticCurveTo(x + r * 1.1, cy, x + r * .1, cy - r * .98); g.stroke();
  });
  ocupar(u - r * .7, v - r * .7, r * 1.4, r * 1.4);
}
function chamine(u, v, r, h, bandas, fumaca) {
  const [x, y] = P(u, v), rx = r * S2;
  add(y + 2, x - rx - 4, y - h - 260, x + rx + 260, y + rx, g => {
    g.fillStyle = 'rgba(0,3,10,.3)'; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + h * .5, y + h * .18); g.lineTo(x + h * .5 + 4, y + h * .18 + 3); g.lineTo(x + 4, y + 3); g.fill();
    cil(g, x, y, rx, h, '#8e9499', '#1a1c1e');
    if (bandas) for (let k = 0; k < 4; k++) { const h0 = h * (.56 + k * .11); g.fillStyle = 'rgba(178,48,36,.85)'; g.beginPath(); g.moveTo(x - rx, y - h0); g.ellipse(x, y - h0, rx, rx / 2, 0, Math.PI, 0, true); g.lineTo(x + rx, y - h0 - h * .055); g.ellipse(x, y - h0 - h * .055, rx, rx / 2, 0, 0, Math.PI, false); g.closePath(); g.fill(); }
    ell(g, x, y - h, rx * .7, rx * .35, '#0c0d0f');
    cubo(g, u - r - 2, v - r - 2, h * .7, r * 2 + 4, r * 2 + 4, 2, '#3a3f44', 1);
    if (fumaca) { const R = rnd(Math.floor(u + v)); for (let i = 0; i < 16; i++) { const t = i / 15, px = x + t * 230 + Math.sin(i * 1.7) * 8, py = y - h - 8 - t * 120 - Math.sin(t * 3) * 10, rr = 7 + t * 34; g.fillStyle = `rgba(${150 + i * 3},${158 + i * 3},${168 + i * 2},${.32 * (1 - t) + .05})`; g.beginPath(); g.ellipse(px, py, rr, rr * .7, 0, 0, TAU); g.fill(); g.fillStyle = `rgba(255,190,140,${.08 * (1 - t)})`; g.beginPath(); g.ellipse(px - rr * .2, py + rr * .25, rr * .7, rr * .4, 0, 0, TAU); g.fill(); } }
  });
  PISCA.push({ x, y: y - h - 3, f: .8 + (u % 5) * .1, c: 0 });
  ocupar(u - r, v - r, r * 2, r * 2);
}
function tocha(u, v, h) {
  const [x, y] = P(u, v);
  add(y + 2, x - 30, y - h - 60, x + 70, y + 6, g => {
    g.fillStyle = 'rgba(0,3,10,.3)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + h * .5, y + h * .18); g.lineTo(x + h * .5 + 3, y + h * .18 + 2); g.lineTo(x + 3, y + 2); g.fill();
    for (const a of [-1, 1]) ln(g, [x + a * 8, y], [x + a * 1.5, y - h], '#5a6168', 1.4); g.strokeStyle = '#5a6168'; g.lineWidth = .7; g.beginPath(); for (let k = 0; k < h; k += 14) { const a = 8 - k / h * 6.5, b = 8 - (k + 14) / h * 6.5; g.moveTo(x - a, y - k); g.lineTo(x + b, y - k - 14); g.moveTo(x + a, y - k); g.lineTo(x - b, y - k - 14); } g.stroke();
    ln(g, [x, y], [x, y - h - 6], '#8e9499', 2.2);
    const q = g.createRadialGradient(x, y - h - 18, 2, x, y - h - 16, 20); q.addColorStop(0, 'rgba(255,250,200,1)'); q.addColorStop(.4, 'rgba(255,170,60,.9)'); q.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x - 9, y - h - 6); g.quadraticCurveTo(x - 10, y - h - 30, x + 6, y - h - 48); g.quadraticCurveTo(x + 2, y - h - 26, x + 9, y - h - 6); g.closePath(); g.fill();
  });
  luzPonto(x, y - h - 18, 120, 'rgba(255,140,50,', .35); luzChao(x, y + 20, 260, 'rgba(255,140,50,', .12);
  FUMACA.push({ x, y: y - h - 30 });
  ocupar(u - 8, v - 8, 16, 16);
}
function coluna(u, v, r, h, cor) {
  const [x, y] = P(u, v), rx = r * S2;
  add(y + 3, x - rx - 10, y - h - 30, x + rx + h * .6, y + rx, g => {
    g.fillStyle = 'rgba(0,3,10,.3)'; g.beginPath(); g.moveTo(x - rx, y); g.lineTo(x + h * .5, y + h * .18); g.lineTo(x + h * .5 + rx * 2, y + h * .18); g.lineTo(x + rx, y); g.fill();
    cil(g, x, y, rx, h, cor);
    for (let k = 30; k < h; k += 34) { g.strokeStyle = '#c9a227'; g.lineWidth = 1.1; g.beginPath(); g.ellipse(x, y - k, rx + 5, (rx + 5) / 2, 0, 0, Math.PI, false); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .6; g.beginPath(); g.ellipse(x, y - k + 2, rx + 5, (rx + 5) / 2, 0, 0, Math.PI, false); g.stroke(); }
    ln(g, [x - rx * .5, y], [x - rx * .5, y - h], 'rgba(30,30,30,.6)', 1.6); ln(g, [x + rx + 2, y - 10], [x + rx + 2, y - h + 6], '#6a7178', 2.2);
    ln(g, [x, y - h], [x, y - h - 22], '#8e9499', 1.4);
  });
  const p = [x, y - h - 22]; PISCA.push({ x: p[0], y: p[1], f: 1 + (v % 3) * .2, c: 0 }); luzPonto(x - rx - 3, y - h * .6, 18, LUZ_Q, .5);
  ocupar(u - r, v - r, r * 2, r * 2);
}
function torreResfr(u, v, r, h) {
  const [x, y] = P(u, v), rx = r * S2;
  add(y + r * .7, x - rx - 10, y - h - 220, x + rx + 200, y + rx * .6, g => {
    g.fillStyle = 'rgba(0,3,10,.3)'; g.beginPath(); g.ellipse(x + rx * .6, y + 4, rx * 1.4, rx * .55, 0, 0, TAU); g.fill();
    const rt = rx * .72, rw = rx * .62, gr = g.createLinearGradient(x - rx, 0, x + rx, 0); gr.addColorStop(0, '#9a9d9a'); gr.addColorStop(.3, '#c8cac4'); gr.addColorStop(.7, '#7d817f'); gr.addColorStop(1, '#4d5150'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(x - rx, y); g.quadraticCurveTo(x - rw * .9, y - h * .6, x - rt, y - h); g.lineTo(x + rt, y - h); g.quadraticCurveTo(x + rw * .9, y - h * .6, x + rx, y); g.ellipse(x, y, rx, rx / 2, 0, 0, Math.PI, false); g.closePath(); g.fill(); g.strokeStyle = CONT; g.lineWidth = .8; g.stroke();
    ell(g, x, y - h, rt, rt / 2, '#2a2c2c'); g.strokeStyle = '#d8dad4'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - h, rt, rt / 2, 0, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(x - rx, y); g.lineTo(x + rx, y); g.ellipse(x, y, rx, rx / 2, 0, 0, Math.PI, false); g.fill();
    for (let i = 0; i < 14; i++) { const t = i / 13, px = x + t * 160, py = y - h - 10 - t * 150, rr = rt * (.7 + t * 1.1); g.fillStyle = `rgba(215,222,228,${.38 * (1 - t) + .04})`; g.beginPath(); g.ellipse(px, py, rr, rr * .6, 0, 0, TAU); g.fill(); }
  });
  ocupar(u - r, v - r, r * 2, r * 2);
}
const TUBOS_C = ['#9aa3aa', '#a8562a', '#c9a227', '#5d7a6a', '#7a8590', '#8a3a2a', '#d0d4d6'];
function rackU(u0, u1, v, n, R) { // pipe rack ao longo de u
  const cores = []; for (let i = 0; i < n; i++) cores.push(pick(TUBOS_C, R));
  for (let s = u0; s < u1; s += 150) { const e = Math.min(u1, s + 150);
    addCubo(ZB(e, v + 22), s, v, e - s, 22, 60, g => {
      g.save(); emChao(g); g.fillStyle = 'rgba(0,3,10,.25)'; g.fillRect(s + 10, v + 6, e - s, 22); g.restore();
      for (let a = s; a < e; a += 50) { cubo(g, a, v, 0, 3, 3, 44, '#5a6168', 1); cubo(g, a, v + 19, 0, 3, 3, 44, '#5a6168', 1); cubo(g, a, v, 42, 3, 22, 3, '#6a7178', 1); }
      for (let i = 0; i < n; i++) { const vv = v + 3 + i * (16 / Math.max(1, n - 1)), hh = 46 + (i % 2) * 2; tubo(g, P(s, vv, hh), P(e, vv, hh), 2.2 + (i === 0 ? 1.5 : 0), cores[i]); }
    });
  }
  ocupar(u0, v, u1 - u0, 22);
}
function rackV(u, v0, v1, n, R) {
  const cores = []; for (let i = 0; i < n; i++) cores.push(pick(TUBOS_C, R));
  for (let s = v0; s < v1; s += 150) { const e = Math.min(v1, s + 150);
    addCubo(ZB(u + 22, e), u, s, 22, e - s, 60, g => {
      for (let a = s; a < e; a += 50) { cubo(g, u, a, 0, 3, 3, 30, '#5a6168', 1); cubo(g, u + 19, a, 0, 3, 3, 30, '#5a6168', 1); cubo(g, u, a, 28, 22, 3, 3, '#6a7178', 1); }
      for (let i = 0; i < n; i++) { const uu = u + 3 + i * (16 / Math.max(1, n - 1)); tubo(g, P(uu, s, 32), P(uu, e, 32), 2.2, cores[i]); }
    });
  }
  ocupar(u, v0, 22, v1 - v0);
}

/* ---------- pátio de minério ---------- */
function monte(u, v, r, h, cor) {
  const [x, y] = P(u, v), rx = r * S2, ry = rx / 2, c = TT(cor), R = rnd(Math.floor(u * 3 + v));
  add(y + ry * .6, x - rx - 4, y - h - 6, x + rx * 1.5, y + ry + 6, g => {
    g.fillStyle = 'rgba(0,3,10,.32)'; g.beginPath(); g.ellipse(x + rx * .35, y + 3, rx * 1.1, ry * 1.1, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(x - rx, y); g.quadraticCurveTo(x - rx * .35, y - h * .9, x, y - h); g.lineTo(x, y + ry); g.ellipse(x, y, rx, ry, 0, Math.PI / 2, Math.PI, false); g.closePath(); g.fillStyle = c.t; g.fill();
    g.beginPath(); g.moveTo(x + rx, y); g.quadraticCurveTo(x + rx * .35, y - h * .9, x, y - h); g.lineTo(x, y + ry); g.ellipse(x, y, rx, ry, 0, Math.PI / 2, 0, true); g.closePath(); g.fillStyle = c.r; g.fill();
    g.beginPath(); g.moveTo(x - rx * .5, y + ry * .85); g.quadraticCurveTo(x - rx * .1, y - h * .4, x, y - h); g.quadraticCurveTo(x + rx * .15, y - h * .3, x + rx * .45, y + ry * .88); g.closePath(); g.fillStyle = c.l; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1;
    g.fillStyle = c.k; g.beginPath(); for (let i = 0; i < 70; i++) { const a = R() * 2 - 1, b = R(); const px = x + a * rx * (1 - b * .9) * .95, py = y - h * b * (1 - Math.abs(a) * .6) + R() * ry * .5; g.rect(px, py, 1.4, 1.1); } g.fill();
    g.fillStyle = c.e; g.globalAlpha = .5; g.beginPath(); for (let i = 0; i < 40; i++) { const a = -R(), b = R(); g.rect(x + a * rx * (1 - b) * .8, y - h * b * .95 + R() * 6, 1.2, 1); } g.fill(); g.globalAlpha = 1;
  });
  ocupar(u - r * .8, v - r * .8, r * 1.6, r * 1.6);
}
function esteira(u0, v0, h0, u1, v1, h1) { // correia inclinada
  const a = P(u0, v0, h0), b = P(u1, v1, h1), bx = Math.min(a[0], b[0]), by = Math.min(a[1], b[1]);
  add(Math.max(ZB(u0, v0), ZB(u1, v1)) + 4, bx - 20, by - 20, Math.max(a[0], b[0]) + 20, Math.max(PY(u0, v0), PY(u1, v1)) + 10, g => {
    const n = Math.max(2, Math.floor(Math.hypot(u1 - u0, v1 - v0) / 40));
    for (let i = 1; i < n; i++) { const t = i / n, uu = lerp(u0, u1, t), vv = lerp(v0, v1, t), hh = lerp(h0, h1, t); if (hh > 6) { ln(g, P(uu, vv, 0), P(uu, vv, hh), '#3e454c', 1.6); ln(g, P(uu, vv + 8, 0), P(uu, vv + 8, hh), '#3e454c', 1.6); } }
    const q = (dv, dh) => [P(u0, v0 + dv, h0 + dh), P(u1, v1 + dv, h1 + dh)];
    const [p1, p2] = q(10, 0), [p3, p4] = q(10, 9), [p5, p6] = q(0, 9);
    fp(g, [p1, p2, p4, p3], '#5a6168'); fp(g, [p3, p4, p6, p5], '#7a828a');
    g.strokeStyle = '#2c3237'; g.lineWidth = .7; g.beginPath(); for (let i = 0; i <= n * 2; i++) { const t = i / (n * 2), m = P(lerp(u0, u1, t), lerp(v0, v1, t) + 10, lerp(h0, h1, t)); const m2 = P(lerp(u0, u1, t + .5 / n), lerp(v0, v1, t + .5 / n) + 10, lerp(h0, h1, t + .5 / n) + 9); g.moveTo(m[0], m[1]); g.lineTo(m2[0], m2[1]); } g.stroke();
    ln(g, P(u0, v0 + 5, h0 + 10), P(u1, v1 + 5, h1 + 10), 'rgba(122,74,48,.9)', 2.2);
  });
}
function turbina(u, v, h, ang, R) {
  const [x, y] = P(u, v), L = 150;
  add(y + 2, x - L - 20, y - h - L - 20, x + L + h * .6, y + h * .25, g => {
    g.strokeStyle = 'rgba(0,3,10,.28)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + h * .55, y + h * .2); g.stroke(); g.lineWidth = 2; for (let k = 0; k < 3; k++) { const a = ang + k * TAU / 3; g.beginPath(); g.moveTo(x + h * .55, y + h * .2); g.lineTo(x + h * .55 + Math.cos(a) * L * .7, y + h * .2 + Math.sin(a) * L * .25); g.stroke(); }
    cubo(g, u - 10, v - 10, 0, 20, 20, 4, '#5a6168');
    fp(g, [[x - 4.5, y], [x, y + 1.5], [x, y - h], [x - 2, y - h]], '#d6dade'); fp(g, [[x, y + 1.5], [x + 4.5, y], [x + 2, y - h], [x, y - h]], '#8d949a');
    ln(g, [x - 4.5, y - 20], [x + 4.5, y - 20], 'rgba(50,90,70,.6)', 2);
    cubo(g, u - 6, v - 3, h - 3, 18, 7, 7, '#c9cdd0');
    const hx = x + 9, hy = y - h + 2;
    for (let k = 0; k < 3; k++) { const a = ang + k * TAU / 3, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca; g.fillStyle = '#e4e7ea'; g.beginPath(); g.moveTo(hx + nx * 3, hy + ny * 3); g.lineTo(hx + ca * L * .25 + nx * 4.2, hy + sa * L * .25 + ny * 4.2); g.lineTo(hx + ca * L, hy + sa * L); g.lineTo(hx - nx * 1.5, hy - ny * 1.5); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .6; g.stroke(); line(g, hx + ca * L * .85, hy + sa * L * .85, hx + ca * L, hy + sa * L, '#b8322a', 2); }
    ell(g, hx, hy, 4, 4, '#f0f2f4'); ell(g, hx + 1, hy + 1, 2, 2, '#9aa0a6');
  });
  PISCA.push({ x: x + 4, y: y - h - 6, f: .7, c: 0 });
  ocupar(u - 12, v - 12, 24, 24);
}
function guindasteTorre(u, v, h, R) {
  const [x, y] = P(u, v), col = '#b83a26', jib0 = -90, jib1 = 300;
  add(y + 3, PX(u + jib0, v) - 30, y - h - 70, PX(u + jib1, v) + 40, y + 10, g => {
    g.fillStyle = 'rgba(0,3,10,.3)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + h * .5, y + h * .18); g.lineTo(x + h * .5 + 8, y + h * .18); g.lineTo(x + 8, y); g.fill();
    cubo(g, u - 10, v - 10, 0, 20, 20, 6, '#5a5f64');
    const a = 5; ln(g, [x - a, y], [x - a, y - h], col, 1.6); ln(g, [x + a, y], [x + a, y - h], tom(col, .6), 1.6); ln(g, [x, y + 2.5], [x, y - h], tom(col, .8), 1.2);
    g.strokeStyle = col; g.lineWidth = .8; g.beginPath(); for (let k = 0; k < h; k += 10) { g.moveTo(x - a, y - k); g.lineTo(x + a, y - k - 10); g.moveTo(x + a, y - k); g.lineTo(x - a, y - k - 10); } g.stroke();
    const J0 = P(u + jib0, v, h), J1 = P(u + jib1, v, h), T0 = P(u + jib0, v, h + 8), T1 = P(u + jib1, v, h + 8);
    ln(g, J0, J1, col, 2); ln(g, T0, T1, tom(col, 1.2), 1.4); g.strokeStyle = col; g.lineWidth = .7; g.beginPath(); for (let t = jib0; t < jib1; t += 12) { const p = P(u + t, v, h), q = P(u + t + 12, v, h + 8); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.stroke();
    ln(g, P(u, v, h + 40), P(u + jib1 * .7, v, h + 8), 'rgba(30,30,30,.8)', .8); ln(g, P(u, v, h + 40), P(u + jib0, v, h + 8), 'rgba(30,30,30,.8)', .8); ln(g, [x, y - h], [x, y - h - 40], col, 2);
    cubo(g, u + jib0 + 4, v - 5, h - 14, 22, 10, 14, '#6a6e72'); cubo(g, u + 6, v + 2, h - 18, 12, 10, 12, '#d9dcd6');
    const tu = u + 200; cubo(g, tu - 4, v - 3, h - 4, 8, 6, 4, '#2a2e32'); ln(g, P(tu, v, h - 4), P(tu, v, 60), 'rgba(25,25,25,.9)', .8);
    for (let k = 0; k < 3; k++) cubo(g, tu - 30, v - 6 + k * 4, 52 + (k === 1 ? 3 : 0), 60, 4, 4, '#6a5a50');
  });
  PISCA.push({ x: PX(u + jib1, v), y: PY(u + jib1, v, h + 10), f: 1.2, c: 0 }); PISCA.push({ x, y: y - h - 42, f: 1, c: 0 });
  ocupar(u - 10, v - 10, 20, 20);
}
function escavadeira(g, u, v, cor, ang) {
  sombraCubo(g, u, v, 26, 18, 14, .3); cubo(g, u, v, 0, 26, 5, 5, '#1d1f22'); cubo(g, u, v + 13, 0, 26, 5, 5, '#1d1f22'); cubo(g, u + 3, v + 2, 5, 18, 14, 9, cor); cubo(g, u + 12, v + 3, 14, 8, 8, 8, cor); g.save(); emFaceL(g, v + 11); g.fillStyle = 'rgba(130,210,240,.6)'; g.fillRect(u + 13, 16, 6, 4); g.restore();
  const b = P(u + 20, v + 8, 18), c = P(u + 20 + Math.cos(ang) * 30, v + 8 + Math.sin(ang) * 30, 34), d = P(u + 20 + Math.cos(ang) * 46, v + 8 + Math.sin(ang) * 46, 6);
  ln(g, b, c, tom(cor, .7), 4); ln(g, b, c, cor, 2.5); ln(g, c, d, tom(cor, .7), 3); ln(g, c, d, cor, 2); fp(g, [[d[0] - 4, d[1] - 3], [d[0] + 4, d[1] - 2], [d[0] + 3, d[1] + 4], [d[0] - 3, d[1] + 3]], '#2a2c2e');
}
function basculante(g, u, v, cor, carga) {
  sombraCubo(g, u, v, 40, 18, 16, .3); cubo(g, u, v, 1, 40, 18, 4, '#1d1f22'); cubo(g, u + 28, v + 1, 5, 12, 16, 14, cor); cubo(g, u + 1, v, 5, 26, 18, 12, cor);
  if (carga) { const c = P(u + 14, v + 9, 18); ell(g, c[0], c[1], 14, 6, carga); }
  for (const a of [6, 20, 34]) { const p = P(u + a, v + 18, 3); ell(g, p[0], p[1], 3.2, 3.2, '#111'); }
}

/* ---------- aeroporto ---------- */
function aviao(u, v, L, cor, faixa, h) {
  h = h || 22; const env = L * .95, cv = 0;
  const local = (a, c, hh) => P(u + a, v + c, hh);
  add(ZB(u + L, v + env / 2) + 5, PX(u, v + env / 2) - 30, PY(u, v - env / 2, h + 60) - 20, PX(u + L, v - env / 2) + 60, PY(u + L, v + env / 2) + 40, g => {
    // sombra no chão
    const sh = (a, c) => P(u + a + 18, v + c + 6, 0);
    g.fillStyle = 'rgba(0,3,10,.38)';
    pth(g, [sh(0, -3), sh(L * .92, -5), sh(L, 0), sh(L * .92, 5), sh(0, 3)]); g.closePath(); g.fill();
    pth(g, [sh(L * .38, -6), sh(L * .55, -env / 2), sh(L * .62, -env / 2), sh(L * .6, 0), sh(L * .62, env / 2), sh(L * .55, env / 2), sh(L * .38, 6)]); g.closePath(); g.fill();
    // asa distante (-v) e motores
    const wing = (s) => [local(L * .38, s * 6, h - 2), local(L * .55, s * env / 2, h + 2), local(L * .62, s * env / 2, h + 2), local(L * .6, s * 7, h - 2)];
    fp(g, wing(-1), tom(cor, .92)); ln(g, wing(-1)[1], wing(-1)[2], faixa, 1.5);
    const mot = (s) => { const a = local(L * .45, s * env * .2, h - 7), b = local(L * .55, s * env * .2, h - 7); g.lineCap = 'round'; ln(g, a, b, '#2a2e33', 7.5); ln(g, a, b, tom(cor, .8), 6); ln(g, [a[0], a[1] - 1.5], [b[0], b[1] - 1.5], tom(cor, 1.2), 2); g.lineCap = 'butt'; };
    mot(-1);
    // estabilizador distante
    fp(g, [local(L * .03, 0, h + 2), local(L * -.02, -L * .14, h + 4), local(L * .04, -L * .14, h + 4), local(L * .13, 0, h + 2)], tom(cor, .9));
    // fuselagem
    const a = local(L * .06, 0, h + 1), b = local(L * .93, 0, h + 1); g.lineCap = 'round';
    ln(g, a, b, tom(cor, .45), 15); ln(g, a, b, tom(cor, .72), 13.5); ln(g, [a[0], a[1] - 2.5], [b[0], b[1] - 2.5], tom(cor, 1.02), 9); ln(g, [a[0], a[1] - 4.5], [b[0], b[1] - 4.5], tom(cor, 1.2), 3.5);
    ln(g, [a[0], a[1] + 1.5], [b[0] - 6, b[1] - 1.5], faixa, 1.5); g.lineCap = 'butt';
    const n = local(L * .97, 0, h + 1); ell(g, n[0] - 2, n[1] - 1, 5, 5.5, tom(cor, .9)); const cp = local(L * .95, 2, h + 4); fp(g, [[cp[0] - 3, cp[1] - 2], [cp[0] + 3, cp[1] - 1], [cp[0] + 2, cp[1] + 1.5], [cp[0] - 3.5, cp[1] + .5]], '#1b2530');
    g.fillStyle = 'rgba(30,40,50,.8)'; for (let i = 0; i < 14; i++) { const p = local(L * (.2 + i * .05), 5.5, h + 1); g.fillRect(p[0], p[1], 1.6, 1.4); }
    // asa próxima e motor
    mot(1); fp(g, wing(1), tom(cor, 1.08)); g.strokeStyle = CONT; g.lineWidth = .6; pth(g, wing(1)); g.closePath(); g.stroke(); ln(g, wing(1)[1], wing(1)[2], faixa, 1.5);
    fp(g, [local(L * .03, 0, h + 2), local(L * -.02, L * .14, h + 4), local(L * .04, L * .14, h + 4), local(L * .13, 0, h + 2)], tom(cor, 1.05));
    // deriva
    fp(g, [local(L * .02, 0, h + 4), local(L * -.03, 0, h + 34), local(L * .04, 0, h + 34), local(L * .16, 0, h + 5)], faixa); fp(g, [local(L * .02, 0, h + 4), local(L * .0, 0, h + 20), local(L * .1, 0, h + 5)], tom(cor, .85));
    const pv = local(L * .6, env / 2, h + 2); ell(g, pv[0], pv[1], 1.5, 1.5, '#3cff6a'); const pr = local(L * .6, -env / 2, h + 2); ell(g, pr[0], pr[1], 1.5, 1.5, '#ff4040');
  });
  ocupar(u, v - env / 2, L, env);
}
function heli(g, u, v, cor) {
  const c = P(u, v, 10); g.save(); emChao(g); g.strokeStyle = 'rgba(230,230,220,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(u, v, 30, 0, TAU); g.stroke(); g.fillStyle = 'rgba(230,230,220,.7)'; g.fillRect(u - 10, v - 12, 4, 24); g.fillRect(u + 6, v - 12, 4, 24); g.fillRect(u - 6, v - 2, 12, 4); g.restore();
  ell(g, c[0] + 10, c[1] + 12, 16, 6, 'rgba(0,0,0,.35)'); ln(g, P(u - 8, v - 4, 1), P(u + 8, v - 4, 1), '#222222', 1.4); ln(g, P(u - 8, v + 4, 1), P(u + 8, v + 4, 1), '#222222', 1.4);
  ln(g, P(u - 4, v, 10), P(u - 34, v, 13), tom(cor, .8), 2.4); fp(g, [P(u - 34, v, 12), P(u - 38, v, 22), P(u - 32, v, 14)], cor);
  ell(g, c[0], c[1] - 2, 11, 7, tom(cor, .75)); ell(g, c[0] - 1, c[1] - 4, 10, 5.5, cor); ell(g, c[0] + 5, c[1] - 3, 4.5, 3.4, 'rgba(110,200,240,.75)');
  const r = P(u, v, 20); ln(g, [r[0], r[1] + 5], r, '#333333', 1.2); ln(g, [r[0] - 38, r[1] - 6], [r[0] + 38, r[1] + 6], '#1f2226', 1.3); ln(g, [r[0] - 22, r[1] + 14], [r[0] + 22, r[1] - 14], '#1f2226', 1.3);
}
function torreControle(u, v) {
  const [x, y] = P(u, v);
  add(y + 6, x - 40, y - 260, x + 160, y + 20, g => {
    g.fillStyle = 'rgba(0,3,10,.3)'; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 110, y + 40); g.lineTo(x + 124, y + 40); g.lineTo(x + 8, y); g.fill();
    cubo(g, u - 22, v - 22, 0, 44, 44, 26, '#5e666e'); cil(g, x, y - 24, 11, 150, '#a9aeb2'); for (let k = 40; k < 150; k += 20) { g.fillStyle = 'rgba(255,214,140,.7)'; g.fillRect(x - 3, y - 24 - k, 3, 5); }
    const hy = y - 178; ell(g, x, hy + 10, 26, 12, '#3b4148'); g.fillStyle = 'rgba(80,210,255,.75)'; g.beginPath(); g.moveTo(x - 28, hy - 10); g.lineTo(x - 26, hy + 8); g.ellipse(x, hy + 8, 26, 12, 0, Math.PI, 0, true); g.lineTo(x + 28, hy - 10); g.ellipse(x, hy - 10, 28, 13, 0, 0, Math.PI, false); g.fill();
    g.strokeStyle = 'rgba(10,30,40,.6)'; g.lineWidth = .8; g.beginPath(); for (let a = -24; a <= 24; a += 8) { g.moveTo(x + a, hy - 9 + Math.abs(a) * .0); g.lineTo(x + a * .95, hy + 18 - Math.abs(a) * .45); } g.stroke();
    ell(g, x, hy - 11, 30, 14, '#2a3036'); ell(g, x, hy - 13, 26, 12, '#454c53'); ln(g, [x, hy - 13], [x, hy - 50], '#9aa0a6', 1.4);
  });
  PISCA.push({ x, y: y - 228, f: .9, c: 0 }); luzPonto(x, y - 175, 70, LUZ_C, .3);
  ocupar(u - 22, v - 22, 44, 44);
}

/* ---------- subestação e cerca ---------- */
function transformador(g, u, v) { sombraCubo(g, u, v, 16, 14, 18, .3); cubo(g, u, v, 0, 16, 14, 14, '#6a7a72'); g.save(); emFaceL(g, v + 14); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); for (let a = u + 2; a < u + 16; a += 2) { g.moveTo(a, 1); g.lineTo(a, 12); } g.stroke(); g.restore(); for (const a of [3, 8, 13]) { const p = P(u + a, v + 4, 14); ln(g, p, [p[0], p[1] - 9], '#c9b48a', 2); ell(g, p[0], p[1] - 9, 1.6, 1, '#e8dcc0'); } }
function cerca(u0, v0, u1, v1) {
  const a = P(u0, v0), b = P(u1, v1);
  add(Math.max(ZB(u0, v0), ZB(u1, v1)) + 1, Math.min(a[0], b[0]) - 4, Math.min(a[1], b[1]) - 20, Math.max(a[0], b[0]) + 4, Math.max(a[1], b[1]) + 4, g => {
    const n = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 24));
    g.fillStyle = 'rgba(150,165,175,.12)'; fp(g, [a, b, [b[0], b[1] - 14], [a[0], a[1] - 14]], 'rgba(150,165,175,.1)');
    g.strokeStyle = 'rgba(150,165,175,.22)'; g.lineWidth = .5; g.beginPath(); for (let i = 0; i < n * 4; i++) { const t = i / (n * 4), t2 = (i + 1) / (n * 4); const p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], q = [lerp(a[0], b[0], t2), lerp(a[1], b[1], t2)]; g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1] - 14); g.moveTo(p[0], p[1] - 14); g.lineTo(q[0], q[1]); } g.stroke();
    for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); line(g, x, y, x, y - 16, '#7a838c', 1.1); }
    ln(g, [a[0], a[1] - 15], [b[0], b[1] - 15], '#8a939c', .8);
  });
}

/* ---------- extras: painéis solares, árvores, trocadores ---------- */
function solar(u0, v, L) {
  for (let s = u0; s < u0 + L; s += 160) { const e = Math.min(u0 + L, s + 160);
    addCubo(ZB(e, v + 16), s, v, e - s, 16, 14, g => {
      g.save(); emChao(g); g.fillStyle = 'rgba(0,3,10,.35)'; g.fillRect(s + 4, v + 10, e - s, 9); g.restore();
      for (let a = s + 6; a < e; a += 24) { ln(g, P(a, v + 12, 0), P(a, v + 12, 5), '#3a3f44', 1); ln(g, P(a, v + 2, 0), P(a, v + 2, 11), '#3a3f44', 1); }
      const q = [P(s, v, 12), P(e, v, 12), P(e, v + 14, 4), P(s, v + 14, 4)];
      const gr = g.createLinearGradient(q[0][0], q[0][1], q[3][0], q[3][1]); gr.addColorStop(0, '#2c4a6e'); gr.addColorStop(1, '#16263a'); fp(g, q, gr);
      g.strokeStyle = 'rgba(150,190,230,.25)'; g.lineWidth = .5; g.beginPath(); for (let a = s + 8; a < e; a += 8) { const p1 = P(a, v, 12), p2 = P(a, v + 14, 4); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); } const m1 = P(s, v + 7, 8), m2 = P(e, v + 7, 8); g.moveTo(m1[0], m1[1]); g.lineTo(m2[0], m2[1]); g.stroke();
      ln(g, q[0], q[1], 'rgba(200,225,255,.4)', .8); ln(g, P(s + 10, v + 2, 11.2), P(e - 30, v + 2, 11.2), 'rgba(255,170,110,.18)', 2);
    });
  }
  ocupar(u0, v, L, 16);
}
const VERDES = ['#2c3d2a', '#34452e', '#263626', '#3a4a30'];
function arvore(u, v, r, R) {
  const [x, y] = P(u, v), c = pick(VERDES, R), h = r * 1.3;
  add(y, x - r - 4, y - h - r, x + r * 2, y + r * .5, g => {
    ell(g, x + r * .8, y + 1, r * 1.2, r * .45, 'rgba(0,3,10,.35)'); line(g, x, y, x, y - h * .6, '#2a2018', 2);
    ell(g, x, y - h, r, r * .85, tom(c, .7)); ell(g, x - r * .2, y - h - r * .15, r * .78, r * .66, c); ell(g, x - r * .35, y - h - r * .35, r * .4, r * .32, tom(c, 1.3));
    ell(g, x + r * .45, y - h + r * .2, r * .3, r * .25, tom(c, .55));
  });
  ocupar(u - 4, v - 4, 8, 8);
}
function trocador(u, v, L, cor) { // cilindro deitado sobre selas
  addCubo(null, u, v, L, 14, 24, g => {
    sombraCubo(g, u, v, L, 14, 14, .3); for (const a of [6, L - 10]) cubo(g, u + a, v + 1, 0, 4, 12, 8, '#4a5056', 1);
    const a = P(u + 4, v + 7, 13), b = P(u + L - 4, v + 7, 13), t = TT(cor); g.lineCap = 'round'; ln(g, a, b, t.k, 16); ln(g, a, b, t.r, 14.5); ln(g, [a[0], a[1] - 2], [b[0], b[1] - 2], t.l, 10); ln(g, [a[0], a[1] - 4.5], [b[0], b[1] - 4.5], t.t, 4); ln(g, [a[0], a[1] - 6], [b[0], b[1] - 6], t.e, 1); g.lineCap = 'butt';
    ell(g, b[0] + 4, b[1] + 2, 3.5, 6.5, t.r); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = .7; for (const k of [.33, .66]) { const m = P(u + L * k, v + 7, 13); g.beginPath(); g.ellipse(m[0], m[1], 3.6, 7, 0, -1.2, 1.9); g.stroke(); }
    const m = P(u + L * .5, v + 7, 21); ln(g, m, [m[0], m[1] - 10], '#8e9499', 2);
  });
  ocupar(u, v, L, 14);
}

/* ---------- miudezas do chão (textura e falsos alvos) ---------- */
const MIU_COR = ['#b8402c', '#2f5f8f', '#d8a21c', '#e07a1f', '#5d646c', '#3d6b47', '#8a6a42', '#c9ccce', '#6a2e3a'];
function miudo(u, v, R, tf, cf) {
  const t0 = Math.floor(R() * 11), c0 = pick(MIU_COR, R), t = tf == null ? t0 : tf, c = cf || c0, S = Math.floor(R() * 1e9), [x, y] = P(u, v);
  const fn = {
    0: g => { const L = 18 + rnd(S)() * 22; cubo(g, u, v, 0, L, 3.5, 1.4, '#7a5a3a', 1); g.save(); emChao(g, 1.4); g.fillStyle = 'rgba(40,24,10,.4)'; g.fillRect(u, v + 1.5, L, .5); g.restore(); }, // tábua
    1: g => { cil(g, x, y, 3.2, 5, c, '#1a1c1e'); g.strokeStyle = '#999'; g.lineWidth = .5; g.beginPath(); g.ellipse(x, y - 6, 3, 2.2, 0, Math.PI, 0); g.stroke(); }, // balde
    2: g => { cubo(g, u, v, 0, 10, 5, 4.5, c); ln(g, P(u + 2, v + 2.5, 4.5), P(u + 2, v + 2.5, 6.5), '#222222', .8); ln(g, P(u + 8, v + 2.5, 4.5), P(u + 8, v + 2.5, 6.5), '#222222', .8); ln(g, P(u + 2, v + 2.5, 6.5), P(u + 8, v + 2.5, 6.5), '#222222', .8); }, // caixa de ferramentas
    3: g => { const Q = rnd(S); g.save(); emChao(g, .5); g.fillStyle = tom(c, .8); g.beginPath(); g.moveTo(u, v); g.lineTo(u + 22 + Q() * 8, v + 2); g.lineTo(u + 24, v + 16 + Q() * 6); g.lineTo(u + 2, v + 14); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .8; g.beginPath(); g.moveTo(u + 6, v + 1); g.lineTo(u + 9, v + 14); g.moveTo(u + 15, v + 2); g.lineTo(u + 14, v + 15); g.stroke(); g.restore(); }, // lona
    4: g => { for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? '#15171a' : '#2a2d31'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y - k * .8, 7 - k * .6, 3.4 - k * .3, 0, 0, TAU); g.stroke(); } }, // rolo de cabo
    5: g => { const L = 14 + rnd(S)() * 20, t2 = TT(pick(TUBOS_C, rnd(S + 1))); g.lineCap = 'round'; ln(g, P(u, v, 1.5), P(u + L, v, 1.5), t2.k, 4); ln(g, P(u, v, 1.5), P(u + L, v, 1.5), t2.l, 3); ln(g, P(u, v, 2.3), P(u + L, v, 2.3), t2.e, .7); g.lineCap = 'butt'; }, // pedaço de tubo
    6: g => { ell(g, x, y, 5, 2.4, tom('#9a8a64', .55)); ell(g, x, y - 1, 4.6, 2.2, '#9a8a64'); line(g, x - 2, y - 2, x + 2, y - 1, 'rgba(0,0,0,.3)', .6); }, // saco
    7: g => { cubo(g, u, v, 0, 16, 12, .8, '#6a7178', 1); g.save(); emChao(g, .8); g.fillStyle = 'rgba(120,60,30,.35)'; g.fillRect(u + 3, v + 2, 6, 5); g.restore(); }, // chapa de aço
    8: g => { ln(g, P(u, v), P(u, v, 7), '#ddd', 1); ln(g, P(u + 14, v), P(u + 14, v, 7), '#ddd', 1); fp(g, [P(u - 1, v, 7), P(u + 15, v, 7), P(u + 15, v, 4), P(u - 1, v, 4)], '#e8661c'); fp(g, [P(u + 3, v, 7), P(u + 7, v, 7), P(u + 9, v, 4), P(u + 5, v, 4)], '#eef0ea'); fp(g, [P(u + 10, v, 7), P(u + 13, v, 7), P(u + 15, v, 4.6), P(u + 12, v, 4)], '#eef0ea'); }, // cavalete
    9: g => { const Q = rnd(S); g.strokeStyle = '#4a4f55'; g.lineWidth = 1; g.beginPath(); for (let k = 0; k < 9; k++) { const a = x + k * 2.2 - 9, b = y + Math.sin(k * 1.3 + Q()) * 1.6; g.moveTo(a, b); g.arc(a, b, .9, 0, TAU); } g.stroke(); }, // corrente
    10: g => { cubo(g, u, v, 0, 8, 8, 6, '#7a5a3a'); cubo(g, u + 9, v + 1, 0, 6, 6, 5, '#8a6a44'); } // caixinhas
  }[t];
  add(ZB(u + 12, v + 8), x - 30, y - 20, x + 34, y + 20, g => { ell(g, x + 4, y + 2, 9, 2.5, 'rgba(0,0,0,.25)'); fn(g); });
}

/* ---------- bagunça genérica (preenche o chão) ---------- */
function bagunca(u, v, tipo, R) {
  const z = ZB(u + 24, v + 24), S = Math.floor(R() * 1e9);
  switch (tipo) {
    case 'barris': { const n = 3 + Math.floor(R() * 5), cor = pick(BARRIS, R), pos = []; for (let i = 0; i < n; i++) pos.push([u + (i % 3) * 10 + R() * 2, v + Math.floor(i / 3) * 10 + R() * 2, R() < .2 ? pick(BARRIS, R) : cor]); pos.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
      addCubo(z, u - 6, v - 6, 36, 30, 14, g => { for (const p of pos) barril(g, p[0], p[1], p[2]); }); ocupar(u - 4, v - 4, 32, 26); break; }
    case 'caixas': { const n = 1 + Math.floor(R() * 3), cor = pick(['#7a5a3a', '#6a5038', '#8a6a44', '#5a6a4a'], R); addCubo(z, u, v, 30, 30, 30, g => { sombraCubo(g, u, v, 24, 24, 16, .3); caixote(g, u, v, 0, 12, cor); if (n > 1) caixote(g, u + 13, v, 0, 11, cor); if (n > 2) caixote(g, u + 1, v + 1, 9.6, 10, cor); caixote(g, u + 2, v + 13, 0, 10, cor); }); ocupar(u, v, 26, 26); break; }
    case 'paletes': { const n = 3 + Math.floor(R() * 8); addCubo(z, u, v, 22, 18, 30, g => { sombraCubo(g, u, v, 20, 16, n * 2.2, .3); for (let i = 0; i < n; i++) { cubo(g, u, v, i * 2.2, 20, 16, 1.6, '#8a6a42', 1); } g.save(); emFaceL(g, v + 16); g.fillStyle = 'rgba(20,10,5,.5)'; for (let i = 0; i < n; i++) { g.fillRect(u + 3, i * 2.2 + .3, 4, 1); g.fillRect(u + 13, i * 2.2 + .3, 4, 1); } g.restore(); }); ocupar(u, v, 20, 16); break; }
    case 'bobinas': { const n = 1 + Math.floor(R() * 3), cs = []; for (let i = 0; i < n; i++) cs.push(pick(['#8a6a42', '#6a5038', '#3a3e42', '#7a3a2a'], R)); addCubo(z, u, v, 40, 20, 30, g => { for (let i = 0; i < n; i++) bobina(g, u + i * 13, v + 6, 7 + (i % 2) * 2, cs[i]); }); ocupar(u, v, 38, 16); break; }
    case 'tubos': { const cor = pick(TUBOS_C, R), n = 4 + Math.floor(R() * 6); addCubo(z, u, v, 70, 22, 16, g => { sombraCubo(g, u, v, 70, 20, 8, .28); const t = TT(cor); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const row = i < 4 ? 0 : 1, vv = v + 3 + (i % 4) * 4.5 + row * 2, hh = 2.5 + row * 4; ln(g, P(u, vv, hh), P(u + 66, vv, hh), t.k, 4.8); ln(g, P(u, vv, hh), P(u + 66, vv, hh), t.l, 3.6); ln(g, P(u, vv, hh + 1), P(u + 66, vv, hh + 1), t.e, 1); const e = P(u + 66, vv, hh); ell(g, e[0], e[1], 2.1, 2, '#15171a'); } g.lineCap = 'butt'; }); ocupar(u, v, 68, 20); break; }
    case 'vigas': { addCubo(z, u, v, 80, 22, 16, g => { sombraCubo(g, u, v, 80, 20, 8, .28); for (let k = 0; k < 3; k++) cubo(g, u + 2, v + 2, k * 3.5, 76, 16, 3, '#5a3a2a'); g.save(); emChao(g, 10.5); g.fillStyle = 'rgba(0,0,0,.3)'; for (let a = v + 4; a < v + 16; a += 4) g.fillRect(u + 2, a, 76, 1); g.restore(); }); ocupar(u, v, 80, 20); break; }
    case 'cabine': { const cor = pick(['#d9dcd6', '#2f5f8f', '#c99a2a', '#8f979c'], R); addCubo(z, u, v, 46, 20, 34, g => { sombraCubo(g, u, v, 44, 17, 18, .3); portaCabine(g, u, v, cor, rnd(S)); }); luzChao(PX(u + 22, v + 24), PY(u + 22, v + 24), 50, LUZ_Q, .18); ocupar(u, v, 44, 17); break; }
    case 'carros': { const n = 2 + Math.floor(R() * 4), cs = []; for (let i = 0; i < n; i++) cs.push(pick(CARROS, R)); addCubo(z, u, v, 24, n * 15, 20, g => { const R = rnd(S); g.save(); emChao(g); g.strokeStyle = 'rgba(230,230,220,.4)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= n; i++) { g.moveTo(u - 2, v + i * 15 - 2); g.lineTo(u + 24, v + i * 15 - 2); } g.stroke(); g.restore(); for (let i = 0; i < n; i++) if (R() < .85) carro(g, u + 1, v + i * 15, 'u', cs[i]); }); ocupar(u, v, 24, n * 15); break; }
    case 'empilhadeira': { const cor = R() < .7 ? '#d8a21c' : '#c8501e', cg = R() < .5; addCubo(z, u, v, 30, 16, 30, g => empilhadeira(g, u, v, cor, cg)); ocupar(u, v, 26, 14); break; }
    case 'cacamba': { const cor = pick(['#2f5f8f', '#3d6b47', '#8a3a2a', '#b08a2a'], R); addCubo(z, u, v, 30, 18, 20, g => { const R = rnd(S); sombraCubo(g, u, v, 28, 16, 12, .3); cubo(g, u, v, 0, 28, 16, 11, cor); g.save(); emChao(g, 11); g.fillStyle = '#1a1c1e'; g.fillRect(u + 2, v + 2, 24, 12); g.fillStyle = 'rgba(120,110,90,.7)'; for (let i = 0; i < 6; i++) g.fillRect(u + 3 + R() * 18, v + 3 + R() * 8, 3 + R() * 5, 2 + R() * 3); g.restore(); }); ocupar(u, v, 28, 16); break; }
    case 'banheiro': { addCubo(z, u, v, 24, 10, 30, g => { for (let i = 0; i < 2; i++) { cubo(g, u + i * 11, v, 0, 10, 10, 22, '#2f6aa8'); cubo(g, u + i * 11, v, 22, 10, 10, 1.5, '#d9dcd6', 1); g.save(); emFaceL(g, v + 10); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(u + i * 11 + 2, 1, 6, 16); g.restore(); } }); ocupar(u, v, 22, 10); break; }
    case 'gerador': { addCubo(z, u, v, 34, 16, 24, g => { sombraCubo(g, u, v, 30, 14, 14, .3); cubo(g, u, v, 0, 30, 14, 13, '#c99a2a'); g.save(); emFaceL(g, v + 14); g.fillStyle = 'rgba(0,0,0,.35)'; for (let a = u + 3; a < u + 26; a += 3) g.fillRect(a, 3, 1.5, 7); g.restore(); const p = P(u + 6, v + 4, 13); ln(g, p, [p[0], p[1] - 8], '#222222', 2); }); ocupar(u, v, 30, 14); break; }
    case 'cilindros': { const cor = pick(['#3d6b47', '#2a2c30', '#8a2f25', '#7a8590'], R), n = 4 + Math.floor(R() * 5); addCubo(z, u, v, 30, 14, 30, g => { cubo(g, u - 2, v - 2, 0, 28, 12, 1, '#555b60', 1); for (let i = 0; i < n; i++) { const p = P(u + (i % 6) * 4, v + 2 + Math.floor(i / 6) * 5); cil(g, p[0], p[1], 2.4, 16, cor); ell(g, p[0], p[1] - 17, 1.4, 1, '#9aa0a6'); } ln(g, P(u - 2, v + 2, 11), P(u + 26, v + 2, 11), '#2a2c2e', .8); }); ocupar(u, v, 26, 12); break; }
    case 'pneus': { const n = 3 + Math.floor(R() * 6); addCubo(z, u, v, 30, 24, 24, g => { const R = rnd(S); for (let i = 0; i < n; i++) { const p = P(u + (i % 3) * 8 + R() * 3, v + Math.floor(i / 3) * 8, (i > 5 ? 4 : 0)); ell(g, p[0], p[1] - 2, 7, 3.6, '#121416'); ell(g, p[0], p[1] - 3.2, 7, 3.6, '#24272a'); ell(g, p[0], p[1] - 3.2, 3, 1.5, '#0b0c0d'); } }); ocupar(u, v, 28, 22); break; }
    case 'sacos': { const cor = pick(['#9a8a64', '#7a7058', '#b0a078'], R); addCubo(z, u, v, 28, 20, 14, g => { for (let i = 0; i < 9; i++) { const p = P(u + (i % 3) * 8, v + Math.floor(i / 3) * 6, (i % 2) * 2); ell(g, p[0], p[1] - 2, 5.5, 3, tom(cor, .6)); ell(g, p[0], p[1] - 3, 5.2, 2.6, cor); } }); ocupar(u, v, 26, 18); break; }
    case 'sucata': { const cor = pick(['#6a4a38', '#5a5048', '#7a5a40'], R); addCubo(z, u - 10, v - 10, 60, 40, 30, g => { const R = rnd(S); const c = P(u + 16, v + 10); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(c[0] + 6, c[1] + 3, 30, 12, 0, 0, TAU); g.fill(); g.fillStyle = tom(cor, .7); g.beginPath(); g.ellipse(c[0], c[1] - 2, 26, 10, 0, Math.PI, 0); g.lineTo(c[0] + 26, c[1]); g.ellipse(c[0], c[1], 26, 10, 0, 0, Math.PI); g.fill(); for (let i = 0; i < 18; i++) { const px = c[0] - 20 + R() * 40, py = c[1] - 10 + R() * 12; g.save(); g.translate(px, py); g.rotate(R() * 3); g.fillStyle = tom(pick(['#6a4a38', '#7a8590', '#5a3a2a', '#8a6a44', '#3a3e42'], R), .7 + R() * .6); g.fillRect(-4 - R() * 5, -1.2, 8 + R() * 8, 2 + R() * 2); g.restore(); } }); ocupar(u, v, 40, 26); break; }
  }
}

/* ====================================================================
   OBJETOS ESCONDIDOS
   ==================================================================== */
const ESC = '#0b0f14';
function contorno(g, w) { g.strokeStyle = ESC; g.lineWidth = w || 2; g.lineJoin = 'round'; g.stroke(); }
const DES = {
  chave(g) { g.lineCap = 'round'; line(g, -24, 16, 14, -8, ESC, 11); line(g, -24, 16, 14, -8, '#7f8a93', 8); line(g, -22, 13, 12, -9, '#c3ccd3', 2.4);
    g.save(); g.translate(18, -11); g.rotate(-.55); g.beginPath(); g.moveTo(-6, -11); g.lineTo(6, -12); g.lineTo(11, -6); g.lineTo(4, -4); g.lineTo(4, 4); g.lineTo(11, 6); g.lineTo(6, 12); g.lineTo(-6, 11); g.lineTo(-9, 0); g.closePath(); g.fillStyle = '#7f8a93'; g.fill(); contorno(g, 2); line(g, -5, -9, 5, -10, '#c3ccd3', 1.6); g.restore();
    ell(g, -24, 16, 4, 4, '#5a636b'); ell(g, -24, 16, 1.8, 1.8, ESC); g.lineCap = 'butt'; },
  capacete(g) { ell(g, 0, 10, 30, 11, ESC); ell(g, 0, 9, 28, 9.5, '#c9971c'); g.beginPath(); g.ellipse(0, 6, 22, 22, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#e8b52a'; g.fill(); contorno(g, 2);
    g.beginPath(); g.ellipse(0, 6, 5, 22, 0, Math.PI, 0); g.fillStyle = '#f6cd52'; g.fill(); g.beginPath(); g.ellipse(-9, -4, 6, 9, -.4, 0, TAU); g.fillStyle = 'rgba(255,250,220,.45)'; g.fill(); line(g, -20, 6, 20, 6, '#a87a14', 1.6); },
  engrenagem(g) { g.save(); g.scale(1, .72); for (const [dy, c] of [[8, '#3e454c'], [0, '#8d969e']]) { g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * TAU / 20, r = i % 2 ? 24 : 32, a2 = (i + 1) * TAU / 20; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + dy); g.lineTo(Math.cos(a2 - .06) * r, Math.sin(a2 - .06) * r + dy); } g.closePath(); g.fillStyle = c; g.fill(); contorno(g, 2.4); }
    ell(g, 0, 0, 16, 16, '#a8b1b8'); ell(g, 0, 0, 8, 8, ESC); ell(g, -6, -10, 7, 3, 'rgba(255,255,255,.35)'); g.restore(); },
  martelo(g) { g.lineCap = 'round'; line(g, -24, 22, 8, -10, ESC, 9); line(g, -24, 22, 8, -10, '#8a5a32', 6); line(g, -23, 19, 6, -10, '#b88050', 1.6); g.lineCap = 'butt';
    g.save(); g.translate(10, -12); g.rotate(-.78 + Math.PI / 2); g.beginPath(); g.moveTo(-20, -6); g.lineTo(10, -7); g.lineTo(16, -4); g.lineTo(16, 4); g.lineTo(10, 7); g.lineTo(-20, 6); g.lineTo(-24, 0); g.closePath(); g.fillStyle = '#4a5157'; g.fill(); contorno(g, 2); line(g, -18, -4, 10, -5, '#9aa3aa', 2); g.restore(); },
  lanterna(g) { g.save(); g.rotate(-.45); g.fillStyle = 'rgba(255,240,180,.22)'; g.beginPath(); g.moveTo(22, -7); g.lineTo(42, -16); g.lineTo(42, 16); g.lineTo(22, 7); g.fill();
    g.beginPath(); g.roundRect(-28, -7, 38, 14, 4); g.fillStyle = '#23272c'; g.fill(); contorno(g, 2); g.beginPath(); g.moveTo(10, -7); g.lineTo(22, -10); g.lineTo(22, 10); g.lineTo(10, 7); g.closePath(); g.fillStyle = '#e0a82a'; g.fill(); contorno(g, 2);
    ell(g, 22, 0, 3, 10, '#fff6c8'); line(g, -24, -4, 6, -4, '#5a6068', 1.6); box(g, -8, -9, 7, 3, '#e0a82a', 1); g.restore(); },
  extintor(g) { g.beginPath(); g.roundRect(-11, -18, 22, 46, 9); g.fillStyle = '#b8241c'; g.fill(); contorno(g, 2); box(g, -7, -14, 5, 38, 'rgba(255,170,150,.35)', 2); box(g, -10, 2, 20, 10, '#e8e4d8', 1); line(g, -6, 7, 6, 7, '#b8241c', 1.4);
    box(g, -4, -26, 8, 9, '#2a2c2e', 1); line(g, -2, -26, 12, -30, ESC, 3.4); line(g, -2, -26, 12, -30, '#5a5f64', 2); g.lineCap = 'round'; g.strokeStyle = ESC; g.lineWidth = 3.4; g.beginPath(); g.moveTo(3, -22); g.quadraticCurveTo(22, -20, 18, 8); g.stroke(); g.strokeStyle = '#2a2c2e'; g.lineWidth = 2; g.stroke(); g.lineCap = 'butt'; ell(g, 0, -22, 3, 3, '#e8e4d8'); },
  botijao(g) { g.beginPath(); g.ellipse(0, 6, 22, 22, 0, 0, TAU); g.fillStyle = '#b8562a'; g.fill(); contorno(g, 2); box(g, -22, 20, 44, 8, '#3a3e42', 3); g.beginPath(); g.ellipse(-8, -2, 7, 12, -.3, 0, TAU); g.fillStyle = 'rgba(255,210,170,.35)'; g.fill();
    line(g, -21, 8, 21, 8, 'rgba(0,0,0,.35)', 1.6); g.beginPath(); g.ellipse(0, -18, 13, 8, 0, Math.PI, 0); g.strokeStyle = ESC; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#c86a36'; g.lineWidth = 3; g.stroke(); box(g, -4, -19, 8, 6, '#9aa0a6', 1); box(g, -2, -23, 4, 4, '#5a5f64', 1); },
  mangueira(g) { g.save(); g.scale(1, .62); for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(0, 4 - k * 6, 30 - k * 1.5, 30 - k * 1.5, 0, 0, TAU); g.strokeStyle = ESC; g.lineWidth = 8; g.stroke(); g.strokeStyle = k % 2 ? '#3f6e34' : '#4f8a40'; g.lineWidth = 5.5; g.stroke(); g.strokeStyle = 'rgba(200,255,170,.35)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 2 - k * 6, 30 - k * 1.5, 30 - k * 1.5, 0, Math.PI * 1.1, Math.PI * 1.7); g.stroke(); } ell(g, 0, -16, 18, 18, '#14181c'); g.restore();
    g.lineCap = 'round'; line(g, 22, 2, 34, 16, ESC, 6); line(g, 22, 2, 34, 16, '#4f8a40', 4); line(g, 32, 14, 38, 22, ESC, 6); line(g, 32, 14, 38, 22, '#c9a227', 4); g.lineCap = 'butt'; },
  radio(g) { g.save(); g.rotate(.18); line(g, 6, -18, 8, -38, ESC, 4); line(g, 6, -18, 8, -38, '#2a2e33', 2.4); g.beginPath(); g.roundRect(-12, -20, 24, 42, 5); g.fillStyle = '#23272c'; g.fill(); contorno(g, 2); box(g, -10, -18, 4, 38, '#3a4047', 2);
    box(g, -8, -14, 16, 9, '#7ad08a', 1.5); box(g, -7, -13, 6, 2, 'rgba(255,255,255,.4)'); g.fillStyle = '#0f1215'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g.fillRect(-7 + j * 5.5, 0 + i * 4.5, 3, 2.4); ell(g, -5, -23, 3, 2, '#e07a1f'); g.restore(); },
  trena(g) { g.beginPath(); g.roundRect(-22, -20, 34, 34, 9); g.fillStyle = '#e0b11c'; g.fill(); contorno(g, 2); ell(g, -5, -3, 9, 9, '#23272c'); ell(g, -5, -3, 4, 4, '#9aa0a6'); box(g, -18, -17, 10, 4, 'rgba(255,250,210,.5)', 2);
    g.beginPath(); g.moveTo(12, 8); g.lineTo(38, 8); g.lineTo(38, 14); g.lineTo(12, 14); g.closePath(); g.fillStyle = '#f0d24a'; g.fill(); contorno(g, 1.4); g.strokeStyle = ESC; g.lineWidth = 1; g.beginPath(); for (let a = 15; a < 38; a += 4) { g.moveTo(a, 8); g.lineTo(a, a % 8 < 4 ? 12 : 10.5); } g.stroke(); box(g, 36, 6, 3, 10, '#5a5f64', 1); box(g, 10, -24, 6, 6, '#23272c', 1); },
  marmita(g) { const pts = [[-26, -2], [0, -14], [26, -2], [0, 10]]; fp(g, [[-26, -2], [0, 10], [0, 24], [-26, 12]], '#8d969e'); fp(g, [[0, 10], [26, -2], [26, 12], [0, 24]], '#5d656c'); fp(g, pts, '#c3ccd3'); pth(g, [[-26, -2], [0, -14], [26, -2], [26, 12], [0, 24], [-26, 12]]); g.closePath(); contorno(g, 2);
    line(g, -26, 3, 0, 15, 'rgba(0,0,0,.4)', 1.2); line(g, 0, 15, 26, 3, 'rgba(0,0,0,.4)', 1.2); g.strokeStyle = ESC; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-12, -8); g.quadraticCurveTo(0, -24, 12, -8); g.stroke(); g.strokeStyle = '#9aa3aa'; g.lineWidth = 2; g.stroke(); line(g, -14, -2, 12, -10, 'rgba(255,255,255,.55)', 1.4); box(g, -2, 16, 4, 6, '#3a3e42', 1); },
  binoculo(g) { for (const s of [-1, 1]) { const x = s * 12; g.beginPath(); g.roundRect(x - 9, -16, 18, 34, 6); g.fillStyle = '#23272c'; g.fill(); contorno(g, 2); box(g, x - 7, -10, 14, 10, '#3a4047', 2); ell(g, x, 18, 9, 4.5, '#15181c'); ell(g, x, 18, 6, 3, '#5a8aa8'); ell(g, x - 2, 17, 2, 1, 'rgba(255,255,255,.7)'); ell(g, x, -16, 6, 3, '#3a4047'); }
    box(g, -4, -12, 8, 12, '#3a4047', 2); ell(g, 0, -14, 4, 3, '#5a5f64'); line(g, -18, -6, -16, 14, 'rgba(255,255,255,.2)', 1.4); },
  luva(g) { g.save(); g.rotate(-.25); const c = '#c8873a'; g.beginPath(); g.moveTo(-14, 26); g.lineTo(-16, 0); g.quadraticCurveTo(-28, -6, -26, -14); g.quadraticCurveTo(-22, -18, -14, -8); g.lineTo(-12, -22); g.quadraticCurveTo(-8, -28, -4, -22); g.lineTo(-3, -12); g.lineTo(-1, -26); g.quadraticCurveTo(3, -31, 7, -25); g.lineTo(7, -12); g.lineTo(10, -22); g.quadraticCurveTo(14, -26, 17, -20); g.lineTo(15, -8); g.lineTo(19, -14); g.quadraticCurveTo(23, -15, 22, -9); g.lineTo(16, 6); g.lineTo(14, 26); g.closePath(); g.fillStyle = c; g.fill(); contorno(g, 2);
    box(g, -15, 16, 30, 11, '#d8b21c', 2); line(g, -14, 21, 14, 21, '#a07a14', 1.2); line(g, -8, -6, -6, 8, 'rgba(90,50,20,.5)', 1.2); line(g, 3, -8, 3, 8, 'rgba(90,50,20,.5)', 1.2); ell(g, -6, -16, 2, 4, 'rgba(255,220,170,.4)'); g.restore(); },
  cone(g) { fp(g, [[-22, 20], [0, 30], [22, 20], [0, 10]], '#23272c'); pth(g, [[-22, 20], [0, 30], [22, 20], [0, 10]]); g.closePath(); contorno(g, 1.6); g.beginPath(); g.moveTo(-14, 20); g.lineTo(-3, -28); g.lineTo(3, -28); g.lineTo(14, 20); g.ellipse(0, 20, 14, 5, 0, 0, Math.PI); g.closePath(); g.fillStyle = '#e8661c'; g.fill(); contorno(g, 2);
    g.beginPath(); g.moveTo(-10.5, 5); g.lineTo(-6.5, -11); g.lineTo(6.5, -11); g.lineTo(10.5, 5); g.ellipse(0, 5, 10.5, 3.6, 0, 0, Math.PI); g.closePath(); g.fillStyle = '#eef0ea'; g.fill(); line(g, -10, 16, -3, -24, 'rgba(255,200,150,.45)', 2); },
  fusiveis(g) { fp(g, [[-20, -24], [16, -30], [16, 22], [-20, 28]], '#7a848c'); fp(g, [[16, -30], [26, -24], [26, 26], [16, 22]], '#4d555c'); fp(g, [[-20, -24], [-10, -30], [26, -24], [16, -30]], '#9aa3aa'); pth(g, [[-20, -24], [16, -30], [26, -24], [26, 26], [16, 22], [-20, 28]]); g.closePath(); contorno(g, 2);
    fp(g, [[-4, -14], [6, 4], [-14, 6]], '#e8c21c'); g.fillStyle = ESC; g.fillRect(-5, -6, 2, 6); g.fillRect(-5, 2, 2, 2); box(g, -16, 12, 26, 3, '#3a3e42', 1); box(g, 12, -2, 3, 10, '#2a2c2e', 1); line(g, -18, -20, 12, -26, 'rgba(255,255,255,.35)', 1.2); },
  cadeado(g) { g.beginPath(); g.moveTo(-11, -2); g.lineTo(-11, -16); g.arc(0, -16, 11, Math.PI, 0); g.lineTo(11, -2); g.strokeStyle = ESC; g.lineWidth = 8; g.stroke(); g.strokeStyle = '#a8b1b8'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#e0e6ea'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -16, 11, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
    g.beginPath(); g.roundRect(-18, -4, 36, 30, 5); g.fillStyle = '#b8922a'; g.fill(); contorno(g, 2); box(g, -15, -1, 9, 24, 'rgba(255,240,180,.3)', 3); ell(g, 0, 8, 3.5, 3.5, ESC); box(g, -1.2, 9, 2.4, 8, ESC); },
  parafuso(g) { g.save(); g.rotate(-.6); box(g, -6, -8, 46, 16, ESC, 3); box(g, -4, -6, 42, 12, '#8d969e', 2); g.strokeStyle = '#4d555c'; g.lineWidth = 1.6; g.beginPath(); for (let a = 0; a < 38; a += 4) { g.moveTo(a, -6); g.lineTo(a + 3, 6); } g.stroke(); line(g, -4, -3, 38, -3, 'rgba(255,255,255,.4)', 1.4);
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.lineTo(-16 + Math.cos(a) * 7, Math.sin(a) * 16); } g.closePath(); g.fillStyle = '#6f7880'; g.fill(); contorno(g, 2); fp(g, [[-23, -8], [-10, -8], [-9, 8], [-23, 8]], '#a8b1b8'); line(g, -22, -6, -11, -6, 'rgba(255,255,255,.5)', 1.4); g.restore(); },
  caneca(g) { g.beginPath(); g.ellipse(16, 2, 10, 12, 0, -Math.PI / 2, Math.PI / 2); g.strokeStyle = ESC; g.lineWidth = 7; g.stroke(); g.strokeStyle = '#e8e8e0'; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.moveTo(-16, -14); g.lineTo(-16, 18); g.ellipse(0, 18, 16, 6, 0, Math.PI, 0, true); g.lineTo(16, -14); g.closePath(); g.fillStyle = '#e8e8e0'; g.fill(); contorno(g, 2); box(g, -12, -10, 6, 26, 'rgba(255,255,255,.6)', 3);
    ell(g, 0, -14, 16, 6, '#2f5f8f'); ell(g, 0, -13, 13, 4.4, '#3a2416'); g.strokeStyle = '#2f5f8f'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 18, 16, 6, 0, 0, Math.PI); g.stroke(); box(g, -9, 0, 14, 8, '#b8322a', 2);
    g.strokeStyle = 'rgba(230,230,230,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -20); g.bezierCurveTo(-10, -26, 2, -30, -4, -36); g.moveTo(5, -20); g.bezierCurveTo(-1, -26, 11, -30, 5, -36); g.stroke(); },
  prancheta(g) { g.save(); g.rotate(.2); g.beginPath(); g.roundRect(-20, -28, 40, 56, 4); g.fillStyle = '#7a5332'; g.fill(); contorno(g, 2); box(g, -15, -20, 30, 44, '#e8e4d8', 1); g.strokeStyle = 'rgba(40,50,60,.6)'; g.lineWidth = 1.2; g.beginPath(); for (let k = -12; k < 20; k += 5) { g.moveTo(-11, k); g.lineTo(k % 2 ? 9 : 11, k); } g.stroke();
    box(g, -9, -32, 18, 9, '#a8b1b8', 2); box(g, -9, -32, 18, 9, 'rgba(0,0,0,0)'); g.beginPath(); g.roundRect(-9, -32, 18, 9, 2); contorno(g, 1.6); line(g, -11, 12, 5, 12, '#b8322a', 1.4); g.restore(); },
  passaro(g) { ell(g, 4, 26, 14, 4, 'rgba(0,0,0,.3)'); line(g, 0, 14, -2, 26, '#e0a03a', 2); line(g, 6, 14, 8, 26, '#e0a03a', 2); g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(-10, -12, 12, -6); g.quadraticCurveTo(22, 4, 10, 16); g.quadraticCurveTo(-8, 18, -26, 0); g.fillStyle = '#eceee8'; g.fill(); contorno(g, 2);
    g.beginPath(); g.moveTo(-28, -2); g.quadraticCurveTo(-8, -10, 10, -2); g.quadraticCurveTo(-4, 8, -28, -2); g.fillStyle = '#8d969e'; g.fill(); contorno(g, 1.4); fp(g, [[-28, -2], [-36, -6], [-30, 2]], '#2a2c2e');
    ell(g, 15, -12, 9, 8, '#eceee8'); g.beginPath(); g.ellipse(15, -12, 9, 8, 0, 0, TAU); contorno(g, 2); fp(g, [[22, -12], [32, -10], [22, -8]], '#e8b22a'); ell(g, 31, -10, 1.2, 1.2, '#c8322a'); ell(g, 17, -14, 1.6, 1.6, ESC); }
};

/* posições dos itens em (u,v,h) */
const IT = (id, nome, modo, u, v, h, r, s, rot, dz) => { const [x, y] = P(u, v, h); return { id, nome, modo, x: Math.round(x), y: Math.round(y), r, s, rot, z: ZB(u, v) + (dz || 0), _u: u, _v: v, _h: h }; };
const ITENS_C = [
  IT('chave', 'Chave inglesa', 'icone', 1530, 1640, 0, 26, .55, .5, 0),
  IT('capacete', 'Capacete amarelo', 'icone', 3300, 1838, 0, 24, .48, 0, 0),
  IT('engrenagem', 'Engrenagem', 'silhueta', 3770, 3060, 0, 26, .55, .2, 0),
  IT('martelo', 'Martelo', 'nome', 1180, 2128, 0, 26, .55, .55, 0),
  IT('lanterna', 'Lanterna', 'icone', 2235, 1300, 0, 24, .5, .3, 0),
  IT('extintor', 'Extintor', 'silhueta', 3060, 2712, 0, 24, .5, 0, 0),
  IT('botijao', 'Botijão de gás', 'nome', 1415, 2560, 0, 24, .5, 0, 0),
  IT('mangueira', 'Mangueira enrolada', 'silhueta', 3480, 2470, 0, 26, .55, 0, 0),
  IT('radio', 'Rádio comunicador', 'nome', 2730, 3560, 0, 22, .48, .3, 0),
  IT('trena', 'Trena', 'icone', 2050, 3690, 0, 22, .46, -.2, 0),
  IT('marmita', 'Marmita', 'nome', 1625, 2948, 9, 22, .42, 0, 30),
  IT('binoculo', 'Binóculo', 'silhueta', 2960, 1446, 0, 22, .42, .5, 0),
  IT('luva', 'Luva de trabalho', 'icone', 780, 1985, 0, 24, .52, .4, 0),
  IT('cone', 'Cone de trânsito', 'icone', 1950, 2300, 0, 24, .5, 0, 0),
  IT('fusiveis', 'Caixa de fusíveis', 'nome', 706, 2470, 0, 20, .36, 0, 0),
  IT('cadeado', 'Cadeado', 'silhueta', 2272, 2860, 0, 20, .4, .2, 0),
  IT('parafuso', 'Parafuso gigante', 'icone', 2870, 2172, 14, 26, .55, .3, 30),
  IT('caneca', 'Caneca', 'nome', 1950, 2615, 30, 20, .4, 0, 200),
  IT('prancheta', 'Prancheta', 'silhueta', 2440, 2246, 0, 22, .45, -.2, 0),
  IT('passaro', 'Gaivota', 'icone', 2600, 1270, 0, 22, .45, 0, 0)
];

/* ====================================================================
   MONTAGEM
   ==================================================================== */
function montarTudo() {
  const R = rnd(4242);
  LUZES.length = PISCA.length = FUMACA.length = 0; OC.fill(0);
  // reserva espaço dos itens no chão
  for (const it of ITENS_C) if (!it._h) ocupar(it._u - 22, it._v - 22, 44, 44);

  /* ---------- decalques do chão ---------- */
  let zd = -1e6; const dec = (x0, y0, x1, y1, fn) => add(zd++, x0, y0, x1, y1, fn);
  // água: ondas e reflexos
  for (let i = 0; i < 520; i++) { const u = 900 + R() * 3000, v = 200 + R() * 1040; if (!vis(u, v, 40)) continue; const L = 14 + R() * 50, a = .06 + R() * .14, c = R() < .12 ? `rgba(255,190,120,${a + .05})` : `rgba(150,200,230,${a})`; const p = P(u, v), q = P(u + L, v); const lw = 1 + R() * .8; dec(p[0] - 2, p[1] - 4, q[0] + 2, q[1] + 4, g => ln(g, p, q, c, lw)); }
  for (let i = 0; i < 40; i++) { const u = 1250 + R() * 2100, v = 1180 + R() * 60, [x, y] = P(u, v); if (!vis(u, v, 0)) continue; const c = R() < .5 ? 'rgba(255,190,110,' : 'rgba(150,220,255,'; dec(x - 4, y - 2, x + 4, y + 60, g => { for (let k = 0; k < 6; k++) { g.fillStyle = c + (.25 - k * .035) + ')'; g.fillRect(x - 2 + Math.sin(k) * 2, y + k * 8, 4 - k * .3, 4); } }); }
  // borda do cais
  dec(PX(0, 1250) - 10, PY(5000, 1250) + 10, PX(5000, 1250) + 10, PY(0, 1250) - 10, g => { ln(g, P(0, 1251), P(5000, 1251), '#7a828b', 3); ln(g, P(0, 1248), P(5000, 1248), 'rgba(0,0,0,.5)', 3); });
  // trilhos do guindaste no cais
  for (const vr of [1292, 1412]) dec(PX(0, vr) - 4, PY(0, vr) - 4, PX(5000, vr) + 4, PY(5000, vr) + 4, g => { ln(g, P(0, vr), P(5000, vr), '#22262b', 3); ln(g, P(0, vr - .5), P(5000, vr - .5), '#8a929a', .9); });
  // faixas amarelas do cais
  dec(PX(0, 1450) - 4, PY(0, 1450) - 4, PX(5000, 1450) + 4, PY(5000, 1450) + 4, g => { g.save(); emChao(g); g.fillStyle = 'rgba(210,170,40,.7)'; g.fillRect(0, 1446, 5000, 3); for (let u = 0; u < 5000; u += 40) { g.fillStyle = 'rgba(210,170,40,.55)'; g.fillRect(u, 1268, 22, 2.5); } g.restore(); });
  // ferrovia
  for (const vc of [2090, 2170]) for (let s = 0; s < 4800; s += 160) { if (!vis(s + 80, vc, 300)) continue; dec(PX(s, vc + 12) - 4, PY(s, vc - 12) - 4, PX(s + 160, vc - 12) + 4, PY(s + 160, vc + 12) + 4, g => {
      g.save(); emChao(g); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(s, vc - 13, 160, 26); g.fillStyle = '#2c241e'; for (let a = s; a < s + 160; a += 7) g.fillRect(a, vc - 9, 3.2, 18); g.restore();
      ln(g, P(s, vc - 5), P(s + 160, vc - 5), '#20242a', 2.2); ln(g, P(s, vc + 5), P(s + 160, vc + 5), '#20242a', 2.2); ln(g, P(s, vc - 5.6), P(s + 160, vc - 5.6), '#a8b0b8', .9); ln(g, P(s, vc + 4.4), P(s + 160, vc + 4.4), '#a8b0b8', .9); }); }
  // marcas das vias
  const faixaU = (vc, cor, trac) => { for (let s = -400; s < 5000; s += 300) { if (!vis(s + 150, vc, 300)) continue; dec(PX(s, vc) - 4, PY(s, vc) - 4, PX(s + 300, vc) + 4, PY(s + 300, vc) + 4, g => { g.save(); emChao(g); g.fillStyle = cor; if (trac) for (let a = s; a < s + 300; a += 50) g.fillRect(a, vc - 1.5, 26, 3); else g.fillRect(s, vc - 1, 300, 2); g.restore(); }); } };
  const faixaV = (uc, cor, trac) => { for (let s = 1460; s < 5000; s += 300) { if (!vis(uc, s + 150, 300)) continue; dec(PX(uc, s + 300) - 4, PY(uc, s) - 4, PX(uc, s) + 4, PY(uc, s + 300) + 4, g => { g.save(); emChao(g); g.fillStyle = cor; if (trac) for (let a = s; a < s + 300; a += 50) g.fillRect(uc - 1.5, a, 3, 26); else g.fillRect(uc - 1, s, 2, 300); g.restore(); }); } };
  faixaU(2288, 'rgba(220,180,40,.8)', true); faixaU(2236, 'rgba(225,225,215,.55)'); faixaU(2340, 'rgba(225,225,215,.55)');
  faixaU(3349, 'rgba(220,180,40,.8)', true); faixaU(3300, 'rgba(225,225,215,.5)'); faixaU(3398, 'rgba(225,225,215,.5)');
  faixaV(2346, 'rgba(220,180,40,.8)', true); faixaV(2294, 'rgba(225,225,215,.5)'); faixaV(2398, 'rgba(225,225,215,.5)');
  // faixa de pedestres e PARE
  for (const [u0, v0, ori] of [[2290, 2216, 'u'], [2290, 2350, 'u'], [2290, 3282, 'u'], [2290, 3404, 'u'], [2272, 2232, 'v'], [2404, 2232, 'v']]) dec(PX(u0, v0 + 30) - 6, PY(u0, v0) - 6, PX(u0 + 120, v0) + 6, PY(u0 + 120, v0 + 30) + 6, g => { g.save(); emChao(g); g.fillStyle = 'rgba(225,225,215,.55)'; if (ori === 'u') for (let a = u0 + 4; a < u0 + 110; a += 12) g.fillRect(a, v0, 6, 12); else for (let a = v0 + 4; a < v0 + 110; a += 12) g.fillRect(u0, a, 12, 6); g.restore(); });
  // pátio: faixas de corredor e vagas
  for (const vb of [1490, 1670, 1850]) for (const [ua, ub] of [[1060, 2240], [2430, 4100]]) { dec(PX(ua, vb + 120) - 6, PY(ua, vb - 10) - 6, PX(ub, vb - 10) + 6, PY(ub, vb + 130) + 6, g => { g.save(); emChao(g); g.strokeStyle = 'rgba(225,225,215,.22)'; g.lineWidth = 1; g.beginPath(); for (let r = 0; r <= 6; r++) { g.moveTo(ua, vb + r * 20 - 1.5); g.lineTo(ub, vb + r * 20 - 1.5); } for (let a = ua - 2; a < ub; a += 88) { g.moveTo(a, vb - 2); g.lineTo(a, vb + 118); } g.stroke(); g.fillStyle = 'rgba(210,170,40,.55)'; g.fillRect(ua, vb + 140, ub - ua, 2.5); g.fillRect(ua, vb - 22, ub - ua, 2.5); g.fillStyle = 'rgba(230,230,220,.35)'; g.font = 'bold 22px sans-serif'; for (let a = ua; a < ub; a += 352) g.fillText(String.fromCharCode(65 + Math.floor((vb - 1490) / 180)) + Math.floor((a - ua) / 352 + 1), a + 6, vb + 138); g.restore(); }); }
  // pista do aeroporto
  for (let s = 600; s < 5000; s += 300) { if (!vis(s + 150, 3800, 300)) continue; dec(PX(s, 3882) - 4, PY(s, 3712) - 4, PX(s + 300, 3712) + 4, PY(s + 300, 3882) + 4, g => { g.save(); emChao(g); g.fillStyle = 'rgba(235,235,230,.75)'; for (let a = s; a < s + 300; a += 60) g.fillRect(a, 3795, 34, 3); g.fillRect(s, 3716, 300, 2); g.fillRect(s, 3876, 300, 2); g.fillStyle = 'rgba(220,180,40,.8)'; g.fillRect(s, 3684, 300, 2); g.fillStyle = 'rgba(0,0,0,.25)'; for (let a = s; a < s + 300; a += 23) g.fillRect(a, 3760 + (a % 3) * 20, 18, 4); g.restore(); for (let a = s; a < s + 300; a += 30) { const p = P(a, 3714), q = P(a, 3880), t = P(a + 15, 3668); g.fillStyle = '#fff0c0'; g.fillRect(p[0] - 1, p[1] - 1, 2, 2); g.fillRect(q[0] - 1, q[1] - 1, 2, 2); g.fillStyle = '#5ab0ff'; g.fillRect(t[0] - 1, t[1] - 1, 2, 2); } }); }
  dec(PX(1500, 3880) - 6, PY(1500, 3712) - 6, PX(1800, 3712) + 6, PY(1800, 3880) + 6, g => { g.save(); emChao(g); g.fillStyle = 'rgba(235,235,230,.75)'; for (let a = 3724; a < 3870; a += 14) g.fillRect(1520, a, 60, 8); g.font = 'bold 60px sans-serif'; g.save(); g.translate(1660, 3800); g.rotate(Math.PI / 2); g.fillText('09', -34, 20); g.restore(); g.restore(); });
  // pátio de aeronaves: linhas de guia
  for (const u0 of [1900, 2560, 3100]) dec(PX(u0, 3660) - 10, PY(u0, 3420) - 10, PX(u0 + 300, 3420) + 10, PY(u0 + 300, 3660) + 10, g => { g.save(); emChao(g); g.strokeStyle = 'rgba(220,180,40,.75)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(u0, 3660); g.quadraticCurveTo(u0 + 40, 3530, u0 + 260, 3530); g.stroke(); g.strokeStyle = 'rgba(230,60,40,.5)'; g.strokeRect(u0 + 20, 3436, 260, 200); g.restore(); });
  // manchas, rachaduras, poças, tampas
  for (let i = 0; i < 1300; i++) {
    const u = R() * 5000 - 300, v = 1260 + R() * 3200; if (!vis(u, v, 20)) continue; const [x, y] = P(u, v), t = R();
    if (t < .34) { const r = 5 + R() * 22, a = .2 + R() * .3; dec(x - r * 2.4, y - r * 1.4, x + r * 2.4, y + r * 1.4, g => { ell(g, x, y, r * 1.6, r * .7, `rgba(5,6,8,${a})`); ell(g, x + r * .5, y + r * .2, r * .9, r * .4, `rgba(5,6,8,${a * .8})`); if (a > .4) ell(g, x - r * .3, y - r * .1, r * .5, r * .2, 'rgba(90,70,140,.12)'); }); }
    else if (t < .6) { const pts = [[x, y]]; let px = x, py = y; const n = 3 + Math.floor(R() * 4); for (let k = 0; k < n; k++) { px += (R() - .4) * 22; py += (R() - .5) * 12; pts.push([px, py]); } const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); dec(Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2, g => { g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = .8; pth(g, pts); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = .6; g.beginPath(); g.moveTo(pts[0][0] + .8, pts[0][1] + .8); for (const p of pts) g.lineTo(p[0] + .8, p[1] + .8); g.stroke(); }); }
    else if (t < .72 && v > 1300) { const r = 10 + R() * 26; dec(x - r * 2.2, y - r, x + r * 2.2, y + r, g => { ell(g, x, y, r * 1.9, r * .8, 'rgba(18,34,48,.55)'); ell(g, x - r * .3, y - r * .1, r * 1.2, r * .4, 'rgba(120,170,200,.14)'); line(g, x - r * .8, y - r * .15, x + r * .2, y - r * .3, 'rgba(255,200,140,.25)', 1); }); }
    else if (t < .8) { dec(x - 8, y - 5, x + 8, y + 5, g => { ell(g, x, y, 6.5, 3.3, '#1c1f22'); ell(g, x, y, 5.5, 2.7, '#3a3f44'); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.moveTo(x - 2.5, y - 1.8); g.lineTo(x + 2.5, y + 1.8); g.stroke(); }); }
    else if (t < .9) { const L = 30 + R() * 80, du = R() < .5; const p = P(u, v), q = du ? P(u + L, v) : P(u, v + L); dec(Math.min(p[0], q[0]) - 4, Math.min(p[1], q[1]) - 6, Math.max(p[0], q[0]) + 4, Math.max(p[1], q[1]) + 6, g => { ln(g, p, q, 'rgba(0,0,0,.18)', 2); ln(g, [p[0] + (du ? -4 : 4), p[1] + 3], [q[0] + (du ? -4 : 4), q[1] + 3], 'rgba(0,0,0,.18)', 2); }); }
    else { const n = 12 + Math.floor(R() * 20), pts = []; for (let k = 0; k < n; k++) pts.push([x + (R() - .5) * 40, y + (R() - .5) * 20, R()]); dec(x - 22, y - 12, x + 22, y + 12, g => { for (const p of pts) { g.fillStyle = p[2] < .5 ? 'rgba(0,0,0,.35)' : 'rgba(200,190,170,.18)'; g.fillRect(p[0], p[1], 1.3, 1); } }); }
  }

  /* ---------- água: navios, rebocadores, quebra-mar, boias ---------- */
  navio(1180, 2230, 1112, 1236, '#1f2b38', true, R);
  navio(2420, 3330, 1110, 1236, '#3a1f1c', false, R);
  // graneleiro ao fundo
  add(ZB(2950, 960), PX(2150, 960) - 20, PY(2150, 860, 80) - 20, PX(2950, 860) + 40, PY(2950, 960) + 20, g => {
    const u0 = 2150, u1 = 2950, v0 = 870, v1 = 960, pts = [[u0, v0 + 6], [u1 - 80, v0], [u1, (v0 + v1) / 2], [u1 - 80, v1], [u0, v1 - 6]];
    g.save(); emChao(g); g.strokeStyle = 'rgba(190,225,240,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(u0, v0 + 10); g.lineTo(u0 - 260, v0 - 60); g.moveTo(u0, v1 - 10); g.lineTo(u0 - 260, v1 + 60); g.stroke(); g.restore();
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((b[1] - a[1]) - (b[0] - a[0]) <= 0) continue; fp(g, [P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], 26), P(a[0], a[1], 26)], '#24323a'); fp(g, [P(a[0], a[1]), P(b[0], b[1]), P(b[0], b[1], 6), P(a[0], a[1], 6)], '#6a2620'); }
    fp(g, pts.map(p => P(p[0], p[1], 26)), '#4a4038'); for (let k = 0; k < 7; k++) { const a = u0 + 90 + k * 82; cubo(g, a, v0 + 14, 26, 64, v1 - v0 - 28, 6, '#5a3a2c'); g.save(); emChao(g, 32); g.fillStyle = k % 2 ? '#7a4a30' : '#2a2b2d'; g.fillRect(a + 6, v0 + 18, 52, v1 - v0 - 36); g.restore(); }
    cubo(g, u0 + 10, v0 + 12, 26, 50, v1 - v0 - 24, 70, '#c9cdd0'); g.save(); emFaceL(g, v1 - 12); for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) { g.fillStyle = (k + j) % 3 === 0 ? 'rgba(255,214,140,.85)' : '#26303a'; g.fillRect(u0 + 14 + j * 8, 40 + k * 14, 5, 6); } g.restore();
    for (let k = 0; k < 3; k++) { const a = u0 + 170 + k * 200; ln(g, P(a, (v0 + v1) / 2, 26), P(a, (v0 + v1) / 2, 100), '#c9a227', 2.4); ln(g, P(a, (v0 + v1) / 2, 96), P(a + 90, (v0 + v1) / 2, 40), '#c9a227', 1.6); }
  });
  rebocador(1980, 1020, 'u', '#b8402c'); rebocador(2300, 1060, 'u', '#2f5f8f'); rebocador(3060, 1010, 'u', '#b8402c');
  // barcaça com minério
  add(ZB(1900, 1050), PX(1620, 1050) - 10, PY(1620, 990, 30) - 10, PX(1900, 990) + 20, PY(1900, 1050) + 10, g => { cubo(g, 1620, 990, 0, 280, 60, 12, '#4a3a30'); g.save(); emChao(g, 12); g.fillStyle = '#2a2622'; g.fillRect(1626, 996, 268, 48); g.restore(); for (let k = 0; k < 4; k++) { const c = P(1660 + k * 65, 1020, 12); g.fillStyle = k % 2 ? '#7a4030' : '#9a8a64'; g.beginPath(); g.moveTo(c[0] - 40, c[1] + 4); g.quadraticCurveTo(c[0], c[1] - 26, c[0] + 40, c[1] + 4); g.fill(); } });
  // quebra-mar com farol
  add(ZB(2800, 560), PX(1900, 560) - 10, PY(1900, 500, 80) - 10, PX(2800, 500) + 20, PY(2800, 560) + 20, g => { for (let a = 1900; a < 2800; a += 16) { const R2 = rnd(a); cubo(g, a, 500 + R2() * 8, 0, 16 + R2() * 6, 44 + R2() * 8, 6 + R2() * 6, R2() < .5 ? '#5a5f64' : '#6a6e70', 1); } const [x, y] = P(1990, 520, 12); cil(g, x, y, 6, 60, '#d9dcd6'); for (let k = 0; k < 3; k++) { g.fillStyle = '#b83a26'; g.fillRect(x - 6, y - 14 - k * 18, 12, 6); } ell(g, x, y - 62, 6, 3, '#2a2c2e'); });
  { const [x, y] = P(1990, 520, 78); luzPonto(x, y, 60, LUZ_Q, .55); PISCA.push({ x, y, f: .5, c: 1 }); }
  for (let i = 0; i < 10; i++) { const u = 1500 + R() * 1500, v = 500 + R() * 600; if (!vis(u, v, 0)) continue; const [x, y] = P(u, v); add(y, x - 6, y - 16, x + 6, y + 4, g => { ell(g, x, y, 5, 2.4, 'rgba(0,0,0,.3)'); fp(g, [[x - 4, y], [x + 4, y], [x + 1.5, y - 12], [x - 1.5, y - 12]], i % 2 ? '#b8322a' : '#2f8a4a'); }); PISCA.push({ x, y: y - 13, f: .6 + R(), c: i % 2 ? 0 : 2 }); }

  /* ---------- cais: guindastes, cabeços, contêineres ---------- */
  const STS = [[1340, '#c8692c', 1160, 120], [1660, '#3f6f8f', 1150, 60], [1980, '#c8692c', 1190, 140], [2520, '#c9a227', 1170, 90], [2840, '#3f6f8f', 1160, 150], [3160, '#c8692c', 1180, 70]];
  for (const [u, cor, tv, hs] of STS) guindasteCais(u, cor, tv, hs, R);
  for (let u = 1000; u < 3800; u += 56) { if (!vis(u, 1262)) continue; const [x, y] = P(u, 1262); add(y, x - 6, y - 10, x + 6, y + 4, g => { ell(g, x, y, 4, 2, '#15181b'); cil(g, x, y - 1, 2.6, 5, '#2a2e33'); ell(g, x, y - 6, 3.6, 1.8, '#3a3f44'); }); }
  for (let u = 1000; u < 3800; u += 34) { if (!vis(u, 1250)) continue; const [x, y] = P(u, 1252); add(ZB(u, 1250) - 5, x - 6, y - 6, x + 6, y + 8, g => { ell(g, x - 3, y + 2, 5, 3, '#121416'); ell(g, x - 3, y + 1.5, 2, 1.2, '#2a2c2e'); }); }
  // amarras dos navios
  for (const u of [1250, 1500, 2050, 2180, 2470, 2700, 3100, 3300]) { const a = P(u, 1236, 28), b = P(u + 40, 1262, 4); dec(Math.min(a[0], b[0]) - 2, a[1] - 2, Math.max(a[0], b[0]) + 2, b[1] + 2, g => { g.strokeStyle = 'rgba(200,190,160,.6)'; g.lineWidth = .8; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, b[1] + 2, b[0], b[1]); g.stroke(); }); }
  // contêineres e caminhões no cais (entre as pernas)
  for (let u = 1040; u < 3600; u += 92) { if (!vis(u, 1330)) continue; if (R() < .4) pilha(u, 1308 + Math.floor(R() * 4) * 20, 1 + Math.floor(R() * 2), 'u', R); else if (R() < .5) { const ug = u + 4, cq = pick(CORES_CT, R); addCubo(null, ug, 1340, 60, 15, 30, g => { sombraCubo(g, ug, 1340, 60, 14, 14, .3); cubo(g, ug + 40, 1340, 2, 16, 14, 14, '#c9a227'); cubo(g, ug, 1340, 2, 40, 14, 3, '#2b2e31'); conteiner(g, ug - 10, 1338.5, 5, 'u', cq, 50); }); ocupar(ug, 1340, 60, 15); } }
  for (let u = 1080; u < 3600; u += 230) { if (vis(u, 1440)) poste(u, 1440, 70, LUZ_B, R); }
  for (const u of [1500, 2140, 2700, 3300]) mastro(u, 1455, 150);

  /* ---------- pátio de contêineres ---------- */
  for (const vb of [1490, 1670, 1850]) for (const [ua, ub] of [[1060, 2240], [2430, 4100]]) {
    for (let r = 0; r < 6; r++) for (let u = ua; u + 84 <= ub; u += 88) { const v = vb + r * 20; if (!vis(u + 40, v, 60)) continue; if (!livre(u + 2, v + 2, 80, 13)) continue; const q = R(); if (q < .07) continue; const n = q < .25 ? 1 : q < .5 ? 2 : q < .82 ? 3 : 4; pilha(u, v, n, 'u', R); }
    for (let u = ua + 120; u < ub - 60; u += 352 + Math.floor(R() * 200)) { if (vis(u, vb + 60)) rtg(u, vb, 6); }
  }
  for (const [u, v] of [[1150, 1640], [1600, 1820], [2000, 1990], [2600, 1640], [3050, 1820], [3500, 1640], [3800, 2000], [2850, 2000], [1300, 2000]]) { if (vis(u, v)) mastro(u, v, 160); }
  // caminhões nos corredores do pátio
  for (const vl of [1625, 1805, 1985]) for (let u = 1080; u < 4000; u += 160 + R() * 260) { if (!vis(u, vl) || !livre(u, vl, 104, 15)) continue; caminhao(u, vl, 'u', R() < .5 ? 1 : -1, R() < .8 ? 'ct' : 'plana', R); }
  // reach stackers / straddle
  for (let i = 0; i < 14; i++) { const u = 1080 + R() * 2950, v = pick([1615, 1795, 1975], R) + R() * 20; if (!vis(u, v) || !livre(u, v, 26, 14)) continue; bagunca(u, v, 'empilhadeira', R); }
  // gaivota decoy (voando) e pessoas no pátio
  for (let i = 0; i < 70; i++) { const u = 1050 + R() * 3100, v = 1260 + R() * 760; if (!vis(u, v, 0) || !livre(u, v, 4, 4)) continue; pessoa(u, v, R); }

  /* ---------- pátio de minério (esquerda) ---------- */
  const MIN = ['#7a4030', '#26282c', '#9a8460', '#6a6a66', '#8a5a3a'];
  for (const [u, v, r, h, c] of [[220, 2050 - 100, 120, 70, 0], [520, 1880, 90, 56, 1], [760, 1720, 95, 60, 2], [330, 1700, 80, 48, 3], [880, 1960, 70, 40, 4], [100, 1880, 70, 44, 1], [640, 1540, 80, 50, 0], [940, 1500, 60, 36, 3]]) if (vis(u, v, 200)) monte(u, v, r, h, MIN[c]);
  esteira(420, 2000, 6, 760, 1730, 70); esteira(900, 1500, 4, 1020, 1380, 50); esteira(100, 1700, 4, 520, 1880, 64);
  guindasteTorre(700, 2010, 330, R);
  for (const [u, v, c, a] of [[560, 2010, '#d8a21c', 2.6], [300, 1820, '#c8501e', -2.2], [820, 1620, '#d8a21c', 2.2]]) { if (!vis(u, v)) continue; addCubo(null, u, v, 60, 40, 40, g => escavadeira(g, u, v, c, a)); ocupar(u, v, 28, 18); }
  for (const [u, v] of [[420, 1940], [980, 1700], [700, 1900], [180, 2000]]) { if (!vis(u, v)) continue; addCubo(null, u, v, 42, 20, 30, g => basculante(g, u, v, pick(['#d8a21c', '#b8402c', '#c8501e'], R), pick(MIN, R))); ocupar(u, v, 42, 20); }
  // subestação
  { const u0 = 640, v0 = 2380; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const u = u0 + i * 32, v = v0 + j * 30; if (!vis(u, v)) continue; addCubo(null, u, v, 18, 16, 34, g => transformador(g, u, v)); }
    for (let i = 0; i < 5; i++) { const u = u0 - 6 + i * 32, v = v0 - 8; addCubo(ZB(u + 4, v + 100), u, v, 4, 100, 70, g => { ln(g, P(u, v), P(u, v, 60), '#7a838c', 1.4); ln(g, P(u, v + 96), P(u, v + 96, 60), '#7a838c', 1.4); ln(g, P(u, v, 60), P(u, v + 96, 60), '#7a838c', 1.6); g.strokeStyle = 'rgba(120,130,140,.6)'; g.lineWidth = .6; g.beginPath(); for (let k = 0; k < 96; k += 12) { const a = P(u, v + k, 60), b = P(u, v + k + 12, 52); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke(); }); }
    // armários elétricos (decoys da caixa de fusíveis)
    for (let i = 0; i < 9; i++) { const u = u0 - 40 + (i % 3) * 22 + (i > 5 ? 150 : 0), v = v0 + 60 + Math.floor(i / 3) * 18; if (!vis(u, v) || !livre(u, v, 14, 10)) continue; addCubo(null, u, v, 14, 10, 24, g => { sombraCubo(g, u, v, 12, 8, 16, .3); cubo(g, u, v, 0, 12, 8, 16, '#7a848c'); g.save(); emFaceL(g, v + 8); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = .6; g.strokeRect(u + 1.5, 2, 9, 12); g.fillStyle = '#2a2c2e'; g.fillRect(u + 9, 7, 1, 3); g.restore(); }); ocupar(u, v, 12, 8); }
    cerca(u0 - 60, v0 - 30, u0 + 170, v0 - 30); cerca(u0 - 60, v0 - 30, u0 - 60, v0 + 130); cerca(u0 - 60, v0 + 130, u0 + 170, v0 + 130); cerca(u0 + 170, v0 - 30, u0 + 170, v0 + 130);
    ocupar(u0 - 60, v0 - 30, 230, 160); }

  /* ---------- trens ---------- */
  { let u = 160; const tipos = ['loco', 'ct', 'ct', 'tanque', 'tanque', 'ct', 'graneleiro', 'graneleiro', 'graneleiro', 'ct', 'vigas', 'vigas', 'ct', 'tanque', 'ct', 'graneleiro', 'ct', 'ct']; for (const t of tipos) { if (vis(u + 40, 2090, 200)) vagao(u, 2090, t, t === 'loco' ? '#c8501e' : t === 'tanque' ? pick(['#2a2c30', '#d9dcd6', '#3a4a6a'], R) : pick(CORES_CT, R), R); u += (t === 'loco' ? 70 : 92) + 4; } }
  { let u = 2470; const tipos = ['loco', 'tanque', 'tanque', 'tanque', 'vigas', 'vigas', 'ct', 'tanque', 'tanque', 'graneleiro', 'graneleiro', 'ct', 'ct']; for (const t of tipos) { if (vis(u + 40, 2170, 200)) vagao(u, 2170, t, t === 'loco' ? '#2f5f8f' : t === 'tanque' ? pick(['#2a2c30', '#d9dcd6', '#8a3a2a'], R) : pick(CORES_CT, R), R); u += (t === 'loco' ? 70 : 92) + 4; } }
  ocupar(0, 2040, 5000, 190);
  // passagem de nível
  for (const v of [2050, 2210]) { const [x, y] = P(2286, v); add(y, x - 30, y - 30, x + 6, y + 4, g => { line(g, x, y, x, y - 20, '#d9dcd6', 1.6); line(g, x, y - 18, x - 28, y - 4, '#d9dcd6', 2); for (let k = 0; k < 4; k++) line(g, x - k * 7, y - 18 + k * 3.5, x - k * 7 - 3.5, y - 16 + k * 3.5, '#b8322a', 2); ell(g, x + 2, y - 21, 2, 2, '#ff4030'); }); PISCA.push({ x: x + 2, y: y - 21, f: 2, c: 0 }); }

  /* ---------- avenida: caminhões, carros, obras ---------- */
  for (let u = -200; u < 4600; u += 90 + R() * 200) { const vv = R() < .5 ? 2246 : 2296; if (!vis(u, vv) || !livre(u, vv, 104, 15)) continue; if (u > 1880 && u < 2060) continue; if (R() < .55) caminhao(u, vv, 'u', vv < 2280 ? -1 : 1, pick(['ct', 'ct', 'tanque', 'bau', 'plana'], R), R); else { const cor = pick(CARROS, R), uu = u; addCubo(null, uu, vv + 2, 24, 12, 16, g => carro(g, uu, vv + 2, 'u', cor)); ocupar(uu, vv + 2, 22, 11); } }
  // obra na avenida (cone)
  for (let k = 0; k < 6; k++) { const u = 1880 + k * 26, v = 2312; addCubo(null, u, v, 24, 8, 14, g => { sombraCubo(g, u, v, 22, 6, 8, .3); cubo(g, u, v, 0, 22, 6, 9, k % 2 ? '#d9dcd6' : '#e07a1f'); g.save(); emFaceL(g, v + 6); g.fillStyle = k % 2 ? '#e07a1f' : '#eef0ea'; for (let a = 2; a < 22; a += 8) g.fillRect(u + a, 2, 4, 5); g.restore(); }); }
  { const u = 1990, v = 2265; addCubo(null, u, v, 40, 30, 20, g => { g.save(); emChao(g); g.fillStyle = '#2a2420'; g.fillRect(u - 40, v, 100, 40); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(u - 30, v + 8, 60, 20); g.restore(); }); }
  { const u = 2010, v = 2250; addCubo(null, u, v, 60, 40, 40, g => escavadeira(g, u, v, '#d8a21c', 2.3)); }
  for (const u of [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2500, 2800, 3100, 3400, 3700, 4000]) { if (vis(u, 2226)) poste(u, 2226, 64, LUZ_Q, R); if (vis(u + 150, 2350)) poste(u + 150, 2352, 64, LUZ_Q, R); }

  /* ---------- zona logística ---------- */
  galpao(900, 2390, 360, 150, 46, '#5a6470', '#6d7781', R, { docas: true, letreiro: 'rgba(70,225,255,.8)' });
  galpao(1330, 2390, 300, 140, 40, '#6a5a4a', '#7a6a58', R, { docas: true });
  galpao(1700, 2400, 260, 160, 52, '#4a5a6a', '#5d6d7d', R, { docas: true, letreiro: 'rgba(255,70,60,.85)' });
  galpao(900, 2700, 240, 200, 44, '#55606a', '#6a737c', R, { docas: true });
  galpao(1240, 2720, 200, 120, 36, '#7a6048', '#8a7058', R, {});
  predio(1500, 2700, 90, 70, 96, '#4c5560', R, 'rgba(70,225,255,.9)');
  predio(1630, 2720, 60, 60, 64, '#5a5048', R, null);
  hangar(1000, 3000, 260, 150, 30, 50, '#5d6670', R);
  // silos com esteira
  for (let i = 0; i < 4; i++) { const u = 1900 + (i % 2) * 52, v = 2700 + Math.floor(i / 2) * 52, [x, y] = P(u, v); add(y + 20, x - 40, y - 190, x + 120, y + 30, g => { g.fillStyle = 'rgba(0,3,10,.3)'; g.beginPath(); g.ellipse(x + 30, y + 6, 50, 18, 0, 0, TAU); g.fill(); cil(g, x, y, 32, 120, '#a8acae'); for (let k = 1; k < 6; k++) anel(g, x, y - k * 20, 32, 'rgba(0,0,0,.2)', .7); g.fillStyle = tom('#a8acae', 1.1); g.beginPath(); g.moveTo(x - 32, y - 120); g.lineTo(x, y - 150); g.lineTo(x + 32, y - 120); g.ellipse(x, y - 120, 32, 16, 0, 0, Math.PI, false); g.fill(); g.fillStyle = tom('#a8acae', .7); g.beginPath(); g.moveTo(x, y - 150); g.lineTo(x + 32, y - 120); g.ellipse(x, y - 120, 32, 16, 0, 0, Math.PI / 2, false); g.closePath(); g.fill(); ell(g, x, y - 150, 5, 3, '#5a5f64'); }); ocupar(u - 24, v - 24, 48, 48); }
  esteira(1720, 2900, 4, 1950, 2720, 150);
  { const u = 2000, v = 2600; galpao(u - 140, v - 40, 110, 80, 30, '#6a7078', '#7d848b', R, { ac: 2, janelas: true }); }
  // estacionamento
  for (let i = 0; i < 9; i++) { const u = 1300 + i * 30, v = 2880; if (!livre(u, v, 24, 75)) continue; bagunca(u, v, 'carros', R); }
  // área de descanso (marmita): mesa + cabines
  { const u = 1610, v = 2940; addCubo(null, u, v, 40, 20, 14, g => { sombraCubo(g, u, v, 36, 14, 8, .3); cubo(g, u, v + 4, 7, 36, 12, 2, '#6a5038'); for (const a of [2, 32]) { cubo(g, u + a, v + 5, 0, 2, 2, 7, '#3a2a1e', 1); cubo(g, u + a, v + 13, 0, 2, 2, 7, '#3a2a1e', 1); } cubo(g, u, v - 4, 4, 36, 5, 1.5, '#6a5038'); cubo(g, u, v + 19, 4, 36, 5, 1.5, '#6a5038'); });
    bagunca(1570, 2900, 'cabine', R); bagunca(1680, 2910, 'cabine', R); pessoa(1620, 2968, R); pessoa(1652, 2930, R); pessoa(1600, 2950, R); luzChao(...P(1630, 2950), 80, LUZ_Q, .25); }
  // docas: barris e botijão
  { bagunca(1380, 2545, 'barris', R); bagunca(1440, 2545, 'cilindros', R); bagunca(1340, 2580, 'paletes', R); }

  /* ---------- refinaria ---------- */
  const TQ = ['#c9ccce', '#b8bcbe', '#d4d6d2', '#8a9296', '#a6a08e'];
  for (const [u, v, r, h, f] of [[2560, 2470, 60, 54, 1], [2720, 2470, 60, 54, 0], [2560, 2620, 52, 46, 1], [2900, 2480, 44, 70, 0], [3620, 2560, 66, 50, 1], [3800, 2560, 60, 50, 1], [3640, 2740, 50, 60, 0], [3980, 2620, 48, 44, 0], [4120, 2520, 52, 48, 1], [2560, 3150, 54, 46, 0], [2740, 3160, 48, 58, 1], [3260, 3180, 46, 44, 0], [3420, 3180, 46, 44, 1], [4200, 2760, 44, 52, 0], [2940, 3200, 40, 52, 0]]) { if (vis(u, v, 200)) tanque(u, v, r, h, pick(TQ, R), f, R); }
  for (const [u, v, r] of [[3120, 2460, 34], [3220, 2460, 34], [3320, 2460, 34], [3420, 2470, 30]]) esfera(u, v, r);
  coluna(3100, 2900, 12, 220, '#b8bcbe'); coluna(3150, 2860, 9, 180, '#9aa0a4'); coluna(3200, 2920, 14, 250, '#c9ccce'); coluna(3060, 2960, 8, 150, '#a8acae');
  chamine(3380, 2860, 10, 360, true, true); chamine(3460, 2800, 8, 300, true, true); chamine(2700, 2900, 9, 260, false, true);
  tocha(4010, 2860, 240); tocha(3900, 3120, 180);
  torreResfr(3720, 2950, 70, 150);
  rackU(2440, 4300, 2590, 5, R); rackU(2440, 3600, 3060, 4, R); rackV(3000, 2600, 3060, 4, R); rackV(3540, 2420, 3060, 5, R); rackV(2860, 2600, 3060, 3, R);
  // casas de bombas e salas de controle
  for (const [u, v, w, d, h] of [[3250, 2700, 80, 60, 34], [2600, 2760, 90, 50, 28], [3600, 3120, 70, 60, 30], [4000, 3000, 80, 70, 40]]) if (vis(u, v, 200)) predio(u, v, w, d, h, pick(['#5a6068', '#6a645a', '#4c5560'], R), R, R() < .4 ? 'rgba(255,70,60,.85)' : null);
  cerca(2420, 2370, 4400, 2370); cerca(2420, 2370, 2420, 3280);
  // válvulas vermelhas (decoys do extintor)
  for (let i = 0; i < 26; i++) { const u = 2450 + R() * 1900, v = 2420 + R() * 840; if (!vis(u, v) || !livre(u, v, 10, 10)) continue; const [x, y] = P(u, v); add(y, x - 10, y - 18, x + 10, y + 4, g => { ell(g, x + 2, y + 1, 6, 2, 'rgba(0,0,0,.35)'); line(g, x - 6, y - 3, x + 6, y + 3, '#7a8590', 3); box(g, x - 1.5, y - 10, 3, 9, '#5a5f64'); g.strokeStyle = '#b8241c'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, y - 11, 5, 2.4, 0, 0, TAU); g.stroke(); }); ocupar(u, v, 10, 10); }
  // extintor: vizinhança com hidrantes vermelhos
  for (const [u, v] of [[3020, 2690], [3110, 2730], [2990, 2740]]) { const [x, y] = P(u, v); add(y, x - 8, y - 18, x + 8, y + 4, g => { ell(g, x + 2, y + 1, 5, 2, 'rgba(0,0,0,.35)'); cil(g, x, y, 4, 12, '#b8241c'); ell(g, x, y - 13, 3, 2, '#8a1a14'); line(g, x - 6, y - 7, x + 6, y - 7, '#9a2018', 2.4); }); ocupar(u - 4, v - 4, 8, 8); }

  /* ---------- aeroporto ---------- */
  hangar(1300, 3430, 240, 170, 34, 60, '#5d6670', R); hangar(3350, 3440, 220, 160, 30, 56, '#56606a', R);
  torreControle(3700, 3520);
  aviao(1900, 3540, 220, '#d9dde0', '#2f6fb0'); aviao(2560, 3550, 200, '#d0d3d5', '#c8322a'); aviao(3060, 3540, 170, '#c9cdd0', '#d8a21c'); aviao(1800, 3800, 230, '#d9dde0', '#2a8a8a', 26);
  { const u = 2380 + 120, v = 3480; addCubo(null, u - 40, v - 40, 80, 80, 40, g => heli(g, 3290, 3620, '#c8501e')); }
  for (let i = 0; i < 16; i++) { const u = 1600 + R() * 2000, v = 3420 + R() * 230; if (!vis(u, v) || !livre(u, v, 30, 16)) continue; const t = R(); if (t < .4) { const S = Math.floor(R() * 1e9); addCubo(null, u, v, 50, 12, 16, g => { const R = rnd(S); cubo(g, u, v, 1, 12, 10, 8, '#d8a21c'); for (let k = 0; k < 3; k++) { cubo(g, u + 15 + k * 13, v, 2, 11, 10, 3, '#4a4f55'); cubo(g, u + 16 + k * 13, v + 1, 5, 9, 8, 5, pick(['#2f5f8f', '#7a2a22', '#3a3e42', '#6a5a48'], R)); } }); ocupar(u, v, 54, 12); } else if (t < .7) caminhao(u, v, 'u', 1, 'tanque', R); else bagunca(u, v, pick(['empilhadeira', 'gerador', 'paletes', 'caixas'], R), R); }
  for (let i = 0; i < 40; i++) { const u = 1500 + R() * 2200, v = 3420 + R() * 240; if (!vis(u, v, 0) || !livre(u, v, 4, 4)) continue; pessoa(u, v, R); }
  for (const u of [1300, 1700, 2100, 2500, 2900, 3300, 3700]) if (vis(u, 3410)) poste(u, 3410, 70, LUZ_B, R);
  turbina(2250, 3960, 300, .4, R); turbina(2650, 4010, 300, 1.4, R); turbina(1150, 2820 + 340, 320, 2.2, R); turbina(4300, 2980, 300, .9, R);

  /* ---------- itens: vizinhanças de camuflagem ---------- */
  // martelo: dormentes ao lado (o chão já é lastro); pilha de dormentes velhos
  { const u = 1120, v = 2116; addCubo(null, u, v, 40, 12, 10, g => { for (let k = 0; k < 4; k++) cubo(g, u + k * 2, v + k * 3, k * 2, 34, 3, 2, '#3a2a1e', 1); }); }
  // lanterna no cais: cabeços e caixas
  bagunca(2190, 1270, 'caixas', R); bagunca(2260, 1330, 'bobinas', R);
  // engrenagem: ferro-velho
  for (const [u, v] of [[3700, 3010], [3800, 3010], [3720, 3100], [3840, 3110], [3660, 3060], [3880, 3060]]) if (livre(u, v, 30, 20)) bagunca(u, v, pick(['sucata', 'pneus', 'sucata', 'vigas'], R), R);
  // polias (decoys sem dentes)
  for (const [u, v] of [[3740, 3045], [3810, 3080], [3700, 3110]]) { const [x, y] = P(u, v); add(y + 1, x - 14, y - 14, x + 14, y + 8, g => { g.save(); g.translate(x, y - 4); g.scale(1, .6); ell(g, 0, 5, 12, 12, '#3e454c'); ell(g, 0, 0, 12, 12, '#7f888f'); ell(g, 0, 0, 7, 7, '#5a6168'); ell(g, 0, 0, 3, 3, '#15171a'); g.restore(); }); }
  // mangueira: tubos no chão
  bagunca(3420, 2440, 'tubos', R); bagunca(3510, 2500, 'cilindros', R);
  // rádio: carrinhos de bagagem
  bagunca(2690, 3590, 'caixas', R);
  // luva: monte de minério ao lado, sacos
  bagunca(740, 1950, 'sacos', R);
  // cadeado: portão de cerca
  cerca(2200, 2820, 2280, 2820); cerca(2200, 2900, 2280, 2900);
  // prancheta: guarita
  { const u = 2420, v = 2252; addCubo(null, u, v, 30, 26, 40, g => { sombraCubo(g, u, v, 26, 22, 26, .3); cubo(g, u, v, 0, 26, 22, 24, '#d9dcd6'); g.save(); emFaceL(g, v + 22); g.fillStyle = 'rgba(130,210,240,.75)'; g.fillRect(u + 3, 10, 20, 9); g.restore(); g.save(); emFaceR(g, u + 26); g.fillStyle = 'rgba(255,214,140,.8)'; g.fillRect(v + 4, 10, 14, 9); g.restore(); cubo(g, u - 3, v - 3, 24, 32, 28, 3, '#3a3f44'); }); ocupar(u, v, 26, 22); luzChao(...P(u + 10, v + 40), 60, LUZ_Q, .25); }
  { const [x, y] = P(2440, 2232); add(y, x - 60, y - 30, x + 4, y + 6, g => { line(g, x, y, x, y - 14, '#3a3f44', 2); line(g, x, y - 12, x - 56, y + 16, '#eef0ea', 2.4); for (let k = 0; k < 5; k++) line(g, x - k * 11 - 3, y - 10 + k * 5.5, x - k * 11 - 8, y - 7 + k * 5.5, '#b8322a', 2.4); }); }
  // parafuso: vagão de vigas já ali; pilha de porcas no chão
  // caneca: no telhado do galpão menor (2000-140,2600-40) -> h=30

  /* ---------- estruturas extras ---------- */
  const seLivre = (u, v, w, d, fn) => { if (vis(u + w / 2, v + d / 2, 200) && livre(u, v, w, d)) fn(); };
  // zona logística: mais galpões, pátio de carretas e contêineres vazios
  seLivre(1280, 2560, 150, 110, () => galpao(1280, 2560, 150, 110, 34, '#5a5048', '#6d6358', R, { docas: true }));
  seLivre(1480, 2560, 160, 100, () => galpao(1480, 2560, 160, 100, 38, '#4a5560', '#5f6a74', R, { docas: true, letreiro: 'rgba(70,225,255,.8)' }));
  seLivre(1300, 3060, 200, 110, () => galpao(1300, 3060, 200, 110, 40, '#5d6670', '#6f7881', R, { docas: true }));
  for (let i = 0; i < 9; i++) { const u = 1560 + i * 22, v = 3040; seLivre(u, v, 16, 104, () => caminhao(u, v, 'v', R() < .5 ? 1 : -1, pick(['ct', 'bau', 'plana', 'ct'], R), R)); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const u = 1800 + i * 88, v = 3040 + j * 20; seLivre(u, v, 84, 17, () => pilha(u, v, 1 + Math.floor(R() * 3), 'u', R)); }
  for (let i = 0; i < 6; i++) { const u = 2140 + (i % 2) * 22, v = 2440 + Math.floor(i / 2) * 104; seLivre(u, v, 16, 104, () => caminhao(u, v, 'v', 1, pick(['ct', 'bau', 'tanque'], R), R)); }
  // refinaria: trocadores e tanques pequenos
  for (let i = 0; i < 22; i++) { const u = 2480 + R() * 1800, v = 2420 + R() * 820, L = 40 + R() * 50; seLivre(u, v, L, 14, () => trocador(u, v, L, pick(['#b8bcbe', '#9aa3aa', '#a8562a', '#c9ccce', '#5d7a6a'], R))); }
  for (let i = 0; i < 18; i++) { const u = 2480 + R() * 1800, v = 2420 + R() * 820, r = 12 + R() * 14; seLivre(u - r, v - r, r * 2, r * 2, () => tanque(u, v, r, 20 + R() * 30, pick(['#c9ccce', '#b8bcbe', '#8a9296', '#a8562a'], R), false, R)); }
  // aeroporto: tanques de combustível
  for (const [u, v] of [[3960, 3460], [4040, 3460], [3960, 3540]]) seLivre(u - 30, v - 30, 60, 60, () => tanque(u, v, 28, 34, '#c9ccce', false, R));
  // usina solar e árvores no gramado
  for (let r = 0; r < 9; r++) { const v = 3910 + r * 30; solar(1900 + r * 20, v, 1300 - r * 60); }
  for (let i = 0; i < 700; i++) { const u = 1800 + R() * 1700, v = 3895 + R() * 900; if (!vis(u, v, 60) || !livre(u, v, 10, 10)) continue; arvore(u, v, 8 + R() * 10, R); }
  for (let i = 0; i < 60; i++) { const u = R() * 1030, v = 1300 + R() * 730; if (!vis(u, v, 40) || !livre(u, v, 10, 10)) continue; arvore(u, v, 6 + R() * 6, R); }
  cerca(1880, 3895, 3300, 3895);

  /* ---------- enchimento ---------- */
  const ZONAS = [
    { u0: 1000, v0: 1262, u1: 3700, v1: 1450, tipos: ['caixas', 'bobinas', 'barris', 'paletes'], n: 22 },
    { u0: 1040, v0: 1470, u1: 4100, v1: 2030, tipos: ['barris', 'paletes', 'caixas', 'cabine', 'empilhadeira', 'cacamba', 'gerador'], n: 45 },
    { u0: 0, v0: 1300, u1: 1030, v1: 2030, tipos: ['sacos', 'pneus', 'vigas', 'tubos', 'cabine', 'barris', 'cacamba', 'sucata'], n: 40 },
    { u0: 500, v0: 2360, u1: 2280, v1: 3290, tipos: ['barris', 'paletes', 'caixas', 'cabine', 'carros', 'empilhadeira', 'cacamba', 'bobinas', 'banheiro', 'cilindros', 'gerador', 'paletes', 'caixas'], n: 110 },
    { u0: 2410, v0: 2380, u1: 4600, v1: 3290, tipos: ['barris', 'tubos', 'cilindros', 'gerador', 'cabine', 'bobinas', 'vigas', 'paletes', 'sucata', 'tubos'], n: 120 },
    { u0: 1200, v0: 3410, u1: 4000, v1: 3660, tipos: ['caixas', 'paletes', 'gerador', 'empilhadeira', 'barris', 'cabine'], n: 25 },
    { u0: 1400, v0: 3890, u1: 3400, v1: 4300, tipos: ['sacos', 'pneus', 'cabine', 'gerador'], n: 6 }
  ];
  for (const Zn of ZONAS) for (let i = 0; i < Zn.n; i++) { const cu = Zn.u0 + R() * (Zn.u1 - Zn.u0), cv = Zn.v0 + R() * (Zn.v1 - Zn.v0); if (!vis(cu, cv, 40)) continue; const t0 = pick(Zn.tipos, R), m = 3 + Math.floor(R() * 5);
    for (let k = 0; k < m * 2; k++) { const u = cu + (R() - .5) * 120, v = cv + (R() - .5) * 90, t = R() < .6 ? t0 : pick(Zn.tipos, R); if (!vis(u, v, 40)) continue; if (!livre(u, v, t === 'tubos' || t === 'vigas' ? 80 : 44, 26)) continue; bagunca(u, v, t, R); } }
  // miudezas espalhadas (densidade de perto e falsos alvos), mais densas perto dos itens
  const perto = [];
  for (const it of ITENS_C) for (let k = 0; k < 14; k++) { const a = R() * TAU, d = 30 + R() * 90; perto.push([it._u + Math.cos(a) * d, it._v + Math.sin(a) * d]); }
  for (let i = 0; i < 9000; i++) { const u = R() * 4700 - 100, v = 1265 + R() * 2700; perto.push([u, v]); }
  let nm = 0; for (const [u, v] of perto) { if (nm > 2300) break; if (!vis(u, v, 20) || !livre(u, v, 14, 10)) continue; if (v > 3880 && u > 1850) continue; miudo(u, v, R); ocupar(u + 4, v + 3, 6, 4); nm++; }
  // tubulação rasteira na refinaria
  for (let i = 0; i < 24; i++) { const u = 2460 + R() * 1800, v = 2400 + R() * 850, L = 80 + R() * 260, du = R() < .5, cor = pick(TUBOS_C, R), h = 3 + R() * 3; if (!vis(u, v)) continue; const a = P(u, v, h), b = du ? P(u + L, v, h) : P(u, v + L, h); add(Math.min(a[1], b[1]) + h, Math.min(a[0], b[0]) - 6, Math.min(a[1], b[1]) - 8, Math.max(a[0], b[0]) + 6, Math.max(a[1], b[1]) + 8, g => { for (let k = 0; k < 2; k++) { const o = k * 5, a2 = du ? P(u, v + o, h) : P(u + o, v, h), b2 = du ? P(u + L, v + o, h) : P(u + o, v + L, h); tubo(g, a2, b2, 1.6, cor); } }); }
  // vizinhança de camuflagem: miudezas da mesma cor/forma em volta dos itens
  const VZ = { chave: [[5, 7, 9], '#7a8590'], capacete: [[2, 1, 10], '#d8a21c'], luva: [[6, 3, 0], '#c8873a'], trena: [[2, 1], '#d8a21c'], radio: [[4, 2, 9], '#23272c'], lanterna: [[4, 1, 2], '#23272c'], passaro: [[1, 6, 3], '#c9ccce'], marmita: [[2, 1], '#8d969e'], botijao: [[1, 2], '#b8562a'], martelo: [[0, 5, 9], '#5a3a2a'], prancheta: [[0, 10, 2], '#7a5332'], cone: [[8, 1], '#e07a1f'], extintor: [[2, 1], '#b8241c'], cadeado: [[2, 9, 7], '#b8922a'], mangueira: [[4, 5], '#3f6e34'], engrenagem: [[5, 7, 9], '#7f888f'] };
  for (const it of ITENS_C) { const z = VZ[it.id]; if (!z || it._h) continue; for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + R() * .6, d = 32 + R() * 34, u = it._u + Math.cos(a) * d, v = it._v + Math.sin(a) * d * .8; if (!vis(u, v, 0)) continue; miudo(u, v, R, pick(z[0], R), R() < .7 ? z[1] : null); } }
  // pessoas e postes nas zonas
  for (let i = 0; i < 160; i++) { const u = R() * 4600, v = 1300 + R() * 2500; if (!vis(u, v, 0) || !livre(u, v, 4, 4)) continue; pessoa(u, v, R); }
  for (let i = 0; i < 70; i++) { const u = R() * 4600, v = 1300 + R() * 2400; if (!vis(u, v, 0) || !livre(u, v, 8, 8)) continue; poste(u, v, 56 + R() * 20, R() < .5 ? LUZ_Q : LUZ_B, R); ocupar(u, v, 8, 8); }
  // gaivotas voando (decoys longe da gaivota pousada)
  for (let i = 0; i < 12; i++) { const x = 600 + R() * 3300, y = 100 + R() * 2000; if (Math.hypot(x - ITENS_C[19].x, y - ITENS_C[19].y) < 600) continue; add(5e5 + i, x - 10, y - 6, x + 10, y + 6, g => { g.strokeStyle = 'rgba(235,238,232,.85)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 8, y - 2); g.quadraticCurveTo(x - 4, y - 5, x, y); g.quadraticCurveTo(x + 4, y - 5, x + 8, y - 2); g.stroke(); }); }
}

/* ====================================================================
   REGISTRO
   ==================================================================== */
CENARIOS.canteiro = {
  id: 'canteiro', ordem: 3, nome: 'Estaleiro Industrial', icone: '🏗️', desc: 'Porto, trens e refinaria ao anoitecer — ferramentas perdidas na engrenagem',
  W: 4000, H: 2400, corFundo: '#0b1016', vinheta: .5, par: [540, 960],
  itens: ITENS_C.map(({ _u, _v, _h, ...o }) => o),
  DES,
  fundo(g, x0, y0, x1, y1) {
    g.fillStyle = '#23282e'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.save(); emChao(g);
    const gw = g.createLinearGradient(0, 1250, 0, 0); gw.addColorStop(0, '#1a3546'); gw.addColorStop(.35, '#132a3a'); gw.addColorStop(1, '#0c1c29'); g.fillStyle = gw; g.fillRect(-3000, -3000, 9000, 4250);
    for (const L of LOTES) { g.fillStyle = L.c; g.fillRect(L.u0, L.v0, L.u1 - L.u0, L.v1 - L.v0); if (L.gr) { g.strokeStyle = L.gc; g.lineWidth = 1; g.beginPath(); for (let a = L.u0; a < L.u1; a += L.gr) { g.moveTo(a, L.v0); g.lineTo(a, L.v1); } for (let b = L.v0; b < L.v1; b += L.gr) { g.moveTo(L.u0, b); g.lineTo(L.u1, b); } g.stroke(); } }
    for (const m of MANCHAS) { g.fillStyle = m.c; g.beginPath(); g.ellipse(m.u, m.v, m.r, m.r * m.e, 0, 0, TAU); g.fill(); }
    // meio-fio nas bordas das vias
    g.strokeStyle = 'rgba(150,155,160,.35)'; g.lineWidth = 2; g.beginPath(); for (const v of [2230, 2346, 3296, 3402]) { g.moveTo(-900, v); g.lineTo(5400, v); } for (const u of [2290, 2402]) { g.moveTo(u, 1462); g.lineTo(u, 5400); } g.stroke();
    g.restore();
  },
  montar() { montarTudo(); },
  pos(g, x0, y0, x1, y1) {
    g.fillStyle = 'rgba(8,14,30,.2)'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    // brilho de crepúsculo no horizonte (alto da cena)
    const q = g.createLinearGradient(0, 0, 0, 900); q.addColorStop(0, 'rgba(255,120,60,.13)'); q.addColorStop(1, 'rgba(255,120,60,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; if (y0 < 900) g.fillRect(x0, y0, x1 - x0, Math.min(900, y1) - y0);
    for (const L of LUZES) { if (L.x + L.r < x0 || L.x - L.r > x1 || L.y + L.r < y0 || L.y - L.r > y1) continue; if (L.k === 1) luz(g, L.x, L.y, L.r, L.cor, L.a); else { g.save(); g.translate(L.x, L.y); g.scale(1, L.k); luz(g, 0, 0, L.r, L.cor, L.a); g.restore(); } }
    g.globalCompositeOperation = 'source-over';
  },
  dinamico(g, t, x0, y0, x1, y1) {
    for (const p of PISCA) { if (p.x < x0 - 20 || p.x > x1 + 20 || p.y < y0 - 20 || p.y > y1 + 20) continue; const s = Math.sin(t * p.f * 3 + p.x * .01); if (s < .2) continue; const a = (s - .2) / .8, c = p.c === 1 ? '255,220,140' : p.c === 2 ? '80,255,140' : '255,60,50'; g.fillStyle = `rgba(${c},${.25 * a})`; g.beginPath(); g.arc(p.x, p.y, 7, 0, TAU); g.fill(); g.fillStyle = `rgba(${c},${.95 * a})`; g.beginPath(); g.arc(p.x, p.y, 1.8, 0, TAU); g.fill(); }
    for (const f of FUMACA) { if (f.x < x0 - 40 || f.x > x1 + 40 || f.y < y0 - 60 || f.y > y1 + 40) continue; const k = .85 + Math.sin(t * 9 + f.x) * .15; g.fillStyle = `rgba(255,190,90,${.35 * k})`; g.beginPath(); g.ellipse(f.x, f.y + 10, 5 * k, 9 * k, 0, 0, TAU); g.fill(); }
  }
};
