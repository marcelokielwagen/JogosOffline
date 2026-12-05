/* ====================================================================
   AJUDANTES DE DESENHO (usados pelo motor e por todos os cenários)
   ==================================================================== */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const $ = id => document.getElementById(id);
/* sorteio que se repete igual: const R = rnd(7); R() -> 0..1 */
function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ell(g, x, y, rx, ry, fill, rot) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); g.fill(); }
function box(g, x, y, w, h, fill, r) { g.fillStyle = fill; g.beginPath(); if (r && g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); }
function poly(g, pts, fill, stroke, lw) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.lineJoin = 'round'; g.stroke(); } }
function line(g, x1, y1, x2, y2, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
/* gradiente linear: grad(g, x0,y0,x1,y1, [[0,'#fff'],[1,'#000']]) */
function grad(g, x0, y0, x1, y1, stops) { const r = g.createLinearGradient(x0, y0, x1, y1); for (const [p, c] of stops) r.addColorStop(p, c); return r; }
/* mancha de luz suave (radial): luz(g, x, y, raio, 'rgba(255,200,120,', .6) */
function luz(g, x, y, r, cor, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, cor + a + ')'); q.addColorStop(1, cor + '0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
/* sombra elíptica no chão */
const sombra = (g, x, y, rx, a) => ell(g, x, y, rx, rx * .26, `rgba(0,0,0,${a == null ? .3 : a})`);

/* ---- o motor liga estas duas coisas a cada fase ---- */
let props = [];                                             // peças do cenário, ordenadas por z (fundo -> frente)
const add = (z, x0, y0, x1, y1, fn) => props.push({ z, x0, y0, x1, y1, fn });   // fn(g) desenha em coordenadas do mundo
const CENARIOS = {};                                        // cada arquivo cenario-*.js registra o seu aqui
