// Tudo que é pintado antes da batalha: céu, serras, torres ao longe, morro, concreto, aço, vidro e lascas.
import { L, H, AGUA, MX, PLANO, CEL } from './dados.js';
let sem = 7; export const sorte = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; }; export const semear = s => { sem = s >>> 0; };
export const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const N = 512, R1 = new Float32Array(N * N), R2 = new Float32Array(N * N);
function fbm(o, f, oit, q) {
  let p = 1, s = 0; for (let k = 0; k < oit; k++, f *= 2, p *= q) {
    s += p; const g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = sorte();
    for (let y = 0; y < N; y++) { const v = y / N * f, j = v | 0, t = v - j, ty = t * t * (3 - 2 * t), a = j % f * f, b = (j + 1) % f * f; for (let x = 0; x < N; x++) { const u = x / N * f, i = u | 0, w = u - i, tx = w * w * (3 - 2 * w), m = (i + 1) % f, c = g[a + i] + (g[a + m] - g[a + i]) * tx, d = g[b + i] + (g[b + m] - g[b + i]) * tx; o[y * N + x] += (c + (d - c) * ty) * p; } }
  }
  let a = 9e9, b = -9e9; for (const v of o) { if (v < a) a = v; if (v > b) b = v; } for (let i = 0; i < o.length; i++) o[i] = (o[i] - a) / (b - a);
}
semear(41); fbm(R1, 4, 7, .56); fbm(R2, 5, 6, .6);
const r1 = (x, y) => R1[((y | 0) & 511) * N + ((x | 0) & 511)], r2 = (x, y) => R2[((y | 0) & 511) * N + ((x | 0) & 511)];
const liso = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (r1(i, j) * (1 - a) + r1(i + 1, j) * a) * (1 - b) + (r1(i, j + 1) * (1 - a) + r1(i + 1, j + 1) * a) * b; };
function pixels(w, h, f) { const c = tela(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const k = f(x, y); if (!k) continue; d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = k[3] ?? 255; } g.putImageData(im, 0, 0); return copia(c); }
const copia = c => { const o = tela(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); return o; };   // cópia limpa: fica na placa de vídeo

// ---------- materiais (2x a resolução do mundo; 12 x 12 células) ----------
const T2 = CEL * 24;
const concreto = () => pixels(T2, T2, (x, y) => {     // placas de 2 x 2 células, com junta, furos de forma e escorridos
  const px = x % 80, py = y % 80, n = (x / 80 | 0) * 37 + (y / 80 | 0) * 91, dx = Math.min(px, 79 - px), dy = Math.min(py, 79 - py), j = sm(.2, 2.6, Math.min(dx, dy)), fu = Math.hypot(Math.abs(px - 40) - 26, Math.abs(py - 40) - 26), g = r2(x * 4, y * 4), m = r1(x * .9, y * .9), es = sm(.52, .8, r1(x * 2.6, y * .16 + 90)) * .2;
  let k = (.66 + r2(n, 11) * .16 + g * .2 + (m - .5) * .34 - es) * (.42 + .58 * j); if (py < 5 && j > .9) k += .1; if (fu < 3.6) k *= fu < 2.6 ? .45 : 1.12; return [176 * k, 177 * k, 172 * k];
});
const aco = () => pixels(T2, T2, (x, y) => {          // chapa nervurada com rebites
  const u = (x % 20) / 20, v = y % 40, r = .72 + .34 * Math.sin(u * 6.283), b = Math.min(v, 39 - v), rb = Math.hypot((x % 20) - 10, Math.abs(v - 19.5) - 15.5), fe = sm(.62, .86, r1(x * 1.4, y * 1.1)), g = .88 + r2(x * 4, y * 4) * .24;
  let k = (b < 8 ? .86 : r) * g * sm(-.5, 2, b); if (rb < 2.6) k *= rb < 1.6 ? 1.35 : .6; return [(92 + 62 * fe) * k, (104 - 14 * fe) * k, (104 - 46 * fe) * k];
});
const vidro = () => pixels(T2, T2, (x, y) => {        // janela blindada por célula
  const px = x % 40, py = y % 40, b = Math.min(px, 39 - px, py, 39 - py); if (b < 4) { const k = b < 1 ? .5 : 1; return [54 * k, 60 * k, 64 * k]; }
  const n = r2((x / 40 | 0) * 61, (y / 40 | 0) * 47), f = sm(.45, .5, ((px + py * .7) / 34) % 1) * sm(.75, .7, ((px + py * .7) / 34) % 1), k = 1.05 - py / 40 * .5 + f * .4; return n > .52 ? [246 * k, 200 * k, 118 * k] : [70 * k, 118 * k, 136 * k];
});
export const MAT = { pedra: concreto(), aco: aco(), vidro: vidro() };
MAT.barril = (() => { const c = tela(48, 60), g = c.getContext('2d'); const d = g.createLinearGradient(3, 0, 45, 0); d.addColorStop(0, '#5e120c'); d.addColorStop(.3, '#e2543a'); d.addColorStop(.6, '#b32a1c'); d.addColorStop(1, '#3d0a07'); g.fillStyle = d; g.beginPath(); g.roundRect(4, 1, 40, 58, 4); g.fill(); for (const y of [3, 19, 38, 54]) { g.fillStyle = '#0005'; g.fillRect(3, y + 2, 42, 2); g.fillStyle = '#ffb09a66'; g.fillRect(3, y, 42, 2); } g.fillStyle = '#f4c33a'; g.beginPath(); g.moveTo(24, 21); g.lineTo(34, 37); g.lineTo(14, 37); g.fill(); g.fillStyle = '#231507'; g.fillRect(23, 26, 2.4, 6); g.fillRect(23, 33.4, 2.4, 2.2); return c; })();
export const LASCAS = {}; for (const m of ['pedra', 'aco', 'vidro']) LASCAS[m] = Array.from({ length: 10 }, () => {
  const c = tela(48, 48), g = c.getContext('2d'), n = 7, ps = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + sorte() * .5, d = 13 + sorte() * 9; ps.push([24 + Math.cos(a) * d * (m === 'aco' ? 1.1 : 1), 24 + Math.sin(a) * d * (m === 'aco' ? .32 : .8)]); }
  g.beginPath(); ps.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.save(); g.clip(); g.drawImage(MAT[m], sorte() * 400, sorte() * 400, 40, 40, 0, 0, 48, 48); const d = g.createLinearGradient(8, 4, 38, 46); d.addColorStop(0, '#fff5'); d.addColorStop(.45, '#0000'); d.addColorStop(1, '#0009'); g.fillStyle = d; g.fillRect(0, 0, 48, 48); g.restore(); g.strokeStyle = '#0007'; g.stroke(); return c; });
export const FUMO = (() => { const c = tela(96, 96), g = c.getContext('2d'); for (let i = 0; i < 40; i++) { const a = sorte() * 6.3, d = Math.sqrt(sorte()) * 24, r = 9 + sorte() * 14, x = 48 + Math.cos(a) * d, y = 48 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#ffffff38'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 96, 96); } return c; })();
const tinge = cor => { const c = tela(96, 96), g = c.getContext('2d'); g.drawImage(FUMO, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, 96, 96); return c; };
export const NUVEM = { po: tinge('#b5a58c'), terra: tinge('#7d6143'), escuro: tinge('#2b2826'), claro: tinge('#e9e4da'), agua: tinge('#d3e6ec') };
export const BRASA = (() => { const c = tela(64, 64), g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff4c8'); q.addColorStop(.25, '#ffc44d'); q.addColorStop(.6, '#f0641488'); q.addColorStop(1, '#a01e0000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return c; })();

export function pinheiro(cor = [44, 70, 42], neve) {
  const c = tela(90, 160), g = c.getContext('2d'); g.fillStyle = '#3d2c1e'; g.fillRect(42, 60, 6, 100); g.lineCap = 'round';
  for (let i = 0; i < 640; i++) { const k = i / 640, y = 6 + k * 138 + sorte() * 5, w = (4 + k * 36) * (.55 + .45 * ((k * 9) % 1)), s = sorte() * 2 - 1, x = 45 + s * w, v = (.55 + sorte() * .55) * (s < 0 ? 1.2 : .75), nv = neve && sorte() < .4; g.strokeStyle = nv ? `rgb(${220 * v},${228 * v},${240 * v})` : `rgb(${cor[0] * v},${cor[1] * v},${cor[2] * v})`; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 7, y + 6); g.stroke(); }
  return c;
}
// sinais do nosso tempo na paisagem: cidade ao longe, linha de alta tensão e turbinas de vento
function modernizar(longe, perto, c) {
  const topo = im => { const q = tela(im.width, im.height), k = q.getContext('2d', { willReadFrequently: true }); k.drawImage(im, 0, 0); const d = k.getImageData(0, 0, im.width, im.height).data; return x => { let y = 0; x = Math.max(0, Math.min(im.width - 1, x | 0)); while (y < im.height - 1 && d[(y * im.width + x) * 4 + 3] < 200) y++; return y; }; };
  const cor = (a, k) => `rgb(${a.map((v, i) => (v * (1 - k) + c.baixo[i] * k) | 0)})`, noite = c.noite || c.clima === 'chuva' || c.sol[1] > .4;
  { const g = longe.getContext('2d'), y = topo(longe); g.globalCompositeOperation = 'source-over'; for (const x0 of [180, 640]) for (let i = 0; i < 17; i++) { const x = x0 + i * 11 + sorte() * 5, w = 8 + sorte() * 9, p = Math.max(y(x), y(x + w)) + 6, h = 22 + sorte() * 34 + 52 * Math.exp(-(((i - 8) / 3.4) ** 2)); const e = .62 + sorte() * .2; g.fillStyle = cor(c.longe.map(v => v * e), .28); g.fillRect(x, p - h, w, h + 14); if (sorte() < .3) g.fillRect(x + w / 2 - .6, p - h - 11, 1.2, 11); g.fillStyle = noite ? '#ffd98ab0' : '#ffffff40'; for (let a = p - h + 4; a < p - 4; a += 5) for (let b = x + 1.6; b < x + w - 2; b += 3.2) if (sorte() < .42) g.fillRect(b, a, 1.5, 2.2); } }
  { const g = perto.getContext('2d'), y = topo(perto); g.globalCompositeOperation = 'source-over'; g.lineCap = 'round'; const L1 = [], esc = cor(c.perto.map(v => v * .45), .12);
    for (const x of [90, 330, 570]) { const b = y(x) + 5, h = 86; g.strokeStyle = esc; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x - 11, b); g.lineTo(x - 2, b - h); g.lineTo(x + 2, b - h); g.lineTo(x + 11, b); for (let i = 0; i < 5; i++) { const a = b - i * 16, w = 11 - i * 1.7; g.moveTo(x - w, a); g.lineTo(x + w - 1.7, a - 16); g.moveTo(x + w, a); g.lineTo(x - w + 1.7, a - 16); } for (const q of [62, 76]) { g.moveTo(x - 17, b - q); g.lineTo(x + 17, b - q); } g.stroke(); L1.push([x, b - 62]); }
    g.lineWidth = .8; for (let i = 0; i < 2; i++) for (const k of [-16, 16]) { const [a, b] = L1[i], [d, e] = L1[i + 1]; g.beginPath(); g.moveTo(a + k, b); g.quadraticCurveTo((a + d) / 2 + k, Math.max(b, e) + 22, d + k, e); g.stroke(); }
    for (const [x, h, a] of [[790, 104, .3], [905, 122, 1.1], [1040, 98, 1.8], [1190, 114, .7]]) { const b = y(x) + 5; g.fillStyle = cor([226, 230, 232], .2); g.beginPath(); g.moveTo(x - 2.6, b); g.lineTo(x - 1.2, b - h); g.lineTo(x + 1.2, b - h); g.lineTo(x + 2.6, b); g.fill(); for (let i = 0; i < 3; i++) { const t = a + i * 2.094; g.save(); g.translate(x, b - h); g.rotate(t); g.beginPath(); g.moveTo(0, -1.4); g.quadraticCurveTo(14, -4, 44, -.4); g.lineTo(0, 1.8); g.fill(); g.restore(); } g.beginPath(); g.arc(x, b - h, 3, 0, 7); g.fill(); } }
}
// ---------- céu e serras ----------
export function fundo(c) {
  const W = 800, A = 560, sx = c.sol[0] * W, sy = c.sol[1] * A, mist = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k);
  const ceu = tela(W, A), meia = pixels(W / 2, A / 2, (x, y) => {      // pintado na metade do tamanho: as nuvens são macias e abre bem mais rápido
    x *= 2; y *= 2;
    const v = y / A, b = mist(c.alto, c.baixo, Math.pow(sm(0, .85, v), .8)), d = Math.hypot(x - sx, (y - sy) * 1.1), hal = Math.exp(-d / 90) * .75 + Math.exp(-d / 330) * .22;
    const p = 60 / (v * .9 + .22), n = liso((x - 400) * p * .012 + 900, p * 5.2) * .7 + liso(x * .5 * p * .02 + 300, p * 14) * .3, lim = c.clima === 'chuva' ? .28 : .5, k = sm(lim, lim + .26, n) * sm(.98, .5, v) * (c.lua ? 0 : .85), br = liso((x - 400) * p * .012 + 905, p * 5.2 + 7) , so = sm(-.1, .12, n - br + .02);
    const nu = mist(mist(c.alto, c.baixo, .55), [255, 250, 242].map(q => q * (c.clima === 'chuva' ? .55 : 1)), .25 + so * .7); let o = mist(b, nu, k); o = mist(o, c.halo, Math.min(1, hal * (1 - k * .5))); if (d < 11 && c.clima !== 'chuva' && !c.lua && !c.lava) o = mist(o, [255, 253, 240], sm(11, 8, d)); return o;
  });
  ceu.getContext('2d').drawImage(meia, 0, 0, W, A);
  if (c.noite) { const g = ceu.getContext('2d'); g.globalCompositeOperation = 'source-over'; if (!c.lava) for (let i = 0; i < (c.lua ? 330 : 130); i++) { const y = sorte() * (c.lua ? 520 : 260); g.fillStyle = `rgba(235,240,255,${(.25 + sorte() * .7) * (1 - y / 620)})`; const q = sorte() < .1 ? 1.7 : .9; g.fillRect(sorte() * W, y, q, q); }
    if (c.lua) { const R = 46, q = g.createRadialGradient(sx - 14, sy - 14, 4, sx, sy, R); q.addColorStop(0, '#7cc4ee'); q.addColorStop(.6, '#2b6cb0'); q.addColorStop(1, '#0a1c38'); g.fillStyle = q; g.beginPath(); g.arc(sx, sy, R, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#5f9a5cc0'; for (const [x, y, a, b] of [[-18, -8, 15, 10], [-6, 14, 9, 15], [20, -14, 12, 8], [24, 12, 8, 7]]) { g.beginPath(); g.ellipse(sx + x, sy + y, a, b, .5, 0, 7); g.fill(); } g.strokeStyle = '#ffffff66'; g.lineWidth = 2; for (const y of [-29, -9, 21]) { g.beginPath(); g.moveTo(sx - 40, sy + y); g.quadraticCurveTo(sx, sy + y - 10, sx + 30, sy + y + 3); g.stroke(); } const e = g.createLinearGradient(sx - 30, sy - 30, sx + 40, sy + 40); e.addColorStop(.4, '#0000'); e.addColorStop(1, '#020610e8'); g.fillStyle = e; g.fillRect(sx - R, sy - R, R * 2, R * 2); g.restore(); } }
  const serra = (W, A, base, amp, f, cor, seed, luz, nev, nevoa) => { const alt = new Float32Array(W + 4); for (let x = 0; x < W + 4; x++) { const t = x / W, q = (o, k) => liso(((x * f * k) % 512 + 512) % 512, seed + o); alt[x] = base - amp * (1 - Math.abs(q(0, .12) * 2 - 1)) * (.55 + q(40, .4) * .9) - amp * .1 * q(80, 2.2); }
    const cv = tela(W, A), gc = cv.getContext('2d'), im = gc.createImageData(W, A), D = im.data, [B0, B1, B2] = c.baixo, fundoD = A - base + amp * .7;
    for (let y = 0, o = 0; y < A; y++) { const pe = sm(A - 110, A - 4, y); for (let x = 0; x < W; x++, o += 4) {
      const d = y - alt[x]; if (d < 0) continue; const m = Math.max(nevoa + sm(0, fundoD, d) * .5 * (1 - nevoa), pe); let R = B0, G = B1, B = B2;
      if (m < .985) { const u = x * 1.1 + d * .45 + seed, v = y * .8, e = liso(u, v), g = liso(u + 3, v + 2), s = .84 + (e - g) * 4.5 * luz + (alt[x + 3] - alt[x]) * .035 * Math.exp(-d / 45); R = cor[0] * s; G = cor[1] * s; B = cor[2] * s; if (nev) { const k = sm(amp * .55, amp * .1, d + (e - .5) * amp * .7), q = s * .5 + .5; R += (238 * q - R) * k; G += (243 * q - G) * k; B += (250 * q - B) * k; } R += (B0 - R) * m; G += (B1 - G) * m; B += (B2 - B) * m; }
      D[o] = R; D[o + 1] = G; D[o + 2] = B; D[o + 3] = 255 * Math.min(1, d + .3); } }
    gc.putImageData(im, 0, 0); return copia(cv); };
  const longe = serra(1000, 420, 330, 270, 1.6, c.longe, 60, 1, c.pinho === 1, .32), perto = serra(1300, 420, 330, 170, 2.3, c.perto, 260, .8, c.neve, .1), meio = serra(1100, 260, 170, 96, 2.9, mist(c.perto, c.lua ? c.rocha : c.capa, .35).map(v => v * .74), 410, .9, 0, .02);
  if (c.pinho) { const g = perto.getContext('2d'), dd = (() => { const q = tela(1300, 420), k = q.getContext('2d', { willReadFrequently: true }); k.drawImage(perto, 0, 0); return k.getImageData(0, 0, 1300, 420).data; })(), t = pinheiro(c.perto.map(v => v * .72), c.neve); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 150 * c.pinho; i++) { const x = sorte() * 1300, xi = x | 0; let y = 0; while (y < 419 && dd[(y * 1300 + xi) * 4 + 3] < 200) y++; y += sorte() * 130; const s = .16 + (y / 420) * .16; g.globalAlpha = .8; g.drawImage(t, x - 45 * s, y - 154 * s, 90 * s, 160 * s); } g.globalAlpha = 1; }
  if (!c.lua) modernizar(longe, perto, c);
  if (c.pinho) { const g = meio.getContext('2d'), k = tela(1100, 260).getContext('2d', { willReadFrequently: true }); k.drawImage(meio, 0, 0); const dd = k.getImageData(0, 0, 1100, 260).data, t = pinheiro(c.perto.map(v => v * .5), c.neve); g.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 95 * c.pinho; i++) { const x = 20 + sorte() * 1060, xi = x | 0; let y = 0; while (y < 259 && dd[(y * 1100 + xi) * 4 + 3] < 200) y++; const s = .24 + sorte() * .2; g.drawImage(t, x - 45 * s, y + 5 - 154 * s, 90 * s, 160 * s); } }
  // luz do sol que transborda por cima da cena, neblina e escurecido das bordas
  const brilho = tela(128, 128), bg = brilho.getContext('2d'), q = bg.createRadialGradient(64, 64, 0, 64, 64, 64), h = c.halo; q.addColorStop(0, `rgba(${h},.55)`); q.addColorStop(.3, `rgba(${h},.2)`); q.addColorStop(1, `rgba(${h},0)`); bg.fillStyle = q; bg.fillRect(0, 0, 128, 128);
  const nevoa = pixels(512, 96, (x, y) => { const n = liso(x, y * 1.4 + 120) * .65 + liso(x * 2, y * 3 + 40) * .35; return [...c.baixo, 255 * sm(.3, .75, n) * sm(0, 40, y) * sm(96, 52, y)]; });
  const borda = tela(128, 128), vg = borda.getContext('2d'), v = vg.createRadialGradient(64, 60, 56, 64, 64, 98); v.addColorStop(0, '#05080c00'); v.addColorStop(1, '#05080c66'); vg.fillStyle = v; vg.fillRect(0, 0, 128, 128);
  return { ceu, longe, perto, meio, brilho, nevoa, borda };
}
// ---------- o terreno ----------
export function relevo(b, i) {
  const s = new Float32Array(L), pl = PLANO, dir = PLANO - (i * 53 % 4) * 18; for (let x = 0; x < L; x++) {
    const m = pl + (dir - pl) * sm(MX - 200, MX + 200, x), d = Math.abs(x - MX), n = (liso(x * .55 + i * 71, 30 + i * 9) - .5), n2 = liso(x * 2.4 + i * 31, 90) - .5; let q = Math.exp(-((d / b.largo) ** 2)); if (b.duplo) q = Math.max(Math.exp(-(((x - MX + b.largo * .95) / (b.largo * .72)) ** 2)), .8 * Math.exp(-(((x - MX - b.largo * .95) / (b.largo * .72)) ** 2))); if (b.mesa) q = sm(b.largo * 1.5, b.largo * .75, d);
    const vale = sm(640, 530, d), chao = sm(550, 610, d); let y = m + (1 - chao) * (b.lago ? 260 * sm(b.largo * 1.1, b.largo * 1.7, d) * sm(600, 480, d) : 46 * vale); y -= b.pico * q * (1 + n * .5); y += (n * 60 + n2 * 22) * (1 - chao); const bor = Math.min(x, L - x) + n2 * 46; y += (H - y) * Math.pow(sm(92, -6, bor), 1.3); s[x] = Math.min(H - 14, y); }
  return s;
}
export function terreno(s, c, ilhas = []) {
  const mask = new Uint8Array(L * H), cp = new Float32Array(L); for (let x = 0; x < L; x++) cp[x] = 5 + r2(x * 2, 9) * (c.neve ? 17 : 9);
  // volume: um mapa de alturas em baixa resolução (paredões, sulcos e lombadas) iluminado pelo lado do sol do cenário
  const Q = 4, lw = L / Q + 2, lh = H / Q + 2, al = new Float32Array(lw * lh), lz = new Float32Array(lw * lh), sol = c.sol[0] < .5 ? -1 : 1, lar = new Float32Array(L);
  for (let x = 0; x < L; x++) lar[x] = Math.max(-1, Math.min(1, (s[Math.min(L - 1, x + 34)] - s[Math.max(0, x - 34)]) / 68 * .75));   // para onde a encosta olha: -1 esquerda, 1 direita
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) { const x = i * Q, y = j * Q, d = y - s[Math.min(L - 1, x)], cv = lar[Math.min(L - 1, x)], u = x * .30 - cv * d * .16 + liso(x * .5, y * .5 + 150) * 16, v = y * .21 + 200; const a = 1 - Math.abs(liso(u + 40, v) * 2 - 1), b = 1 - Math.abs(liso(u * 2.3 + 90, v * 2.1 + 50) * 2 - 1); al[j * lw + i] = a * 1.25 + b * .7 + liso(x * .7, y * .7 + 300) * .35 - 1.3 * Math.exp(-Math.max(0, d) / 26); }
  for (let j = 0; j < lh - 1; j++) for (let i = 1; i < lw - 1; i++) { const o = j * lw + i, gx = (al[o + 1] - al[o - 1]) * 3.2, gy = (al[o + lw] - al[Math.max(0, o - lw)]) * 3.2, n = 1 / Math.hypot(gx, gy, 1); lz[o] = Math.max(.3, (gx * sol * -.62 + gy * .5 + .72) * n + .28) * (.8 + .2 * Math.min(1, al[o] / 1.3)); }
  const relevoLuz = (x, y) => { const u = x / Q, v = y / Q, i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * lw + i; return (lz[o] * (1 - a) + lz[o + 1] * a) * (1 - b) + (lz[o + lw] * (1 - a) + lz[o + lw + 1] * a) * b; };
  // im = frente do morro · dor = o topo e as paredes que se veem atrás da borda (dá a espessura)
  const im0 = tela(L, H), dor0 = tela(L, H), g0 = im0.getContext('2d'), g1 = dor0.getContext('2d'), da = g0.createImageData(L, H), db = g1.createImageData(L, H), A = da.data, D = db.data;
  for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < L; x++, o += 4) {
    let d = y - s[x], solta = false; if (d < 0) { for (const [ix, iy, rx, ry] of ilhas) { const u = (x - ix) / rx; if (u <= -1 || u >= 1) continue; const t = y - iy + (r2(x * .7, iy) - .5) * 26 - 8 * (1 - u * u); if (t >= 0 && t < ry * Math.sqrt(1 - u * u) * (.55 + r2(x * 1.3, 40 + iy) * .8)) { d = t; solta = true; } } if (!solta) continue; } mask[y * L + x] = 1; const i = Math.max(4, Math.min(L - 5, x)), inc = solta ? 0 : (s[i + 4] - s[i - 4]) / 8;
    const f = r1(x * 3, y * 3), gr = r2(x * 1.7, y * 1.7), terra = 20 + r2(x, 200) * 34 - Math.abs(inc) * 16, capa = d < cp[x] * (Math.abs(inc) > 1.5 && !c.neve ? .45 : 1);
    const str = c.estrato ? .8 + .36 * r1(7, y * 2.2 + r1(x * .5, 50) * 26) : .9 + .16 * r1(x * .12, y * 1.7 + x * .25), vol = relevoLuz(x, y), lado = solta ? 0 : lar[x] * sol; let k, q;
    if (capa) { k = (.72 + f * .5) * (1.12 - d * .025); q = c.capa; } else if (d < terra) { k = (.62 + f * .45) * (.62 + vol * .42); q = c.terra; } else { const wx = x * .9 + gr * 26, wy = y * .9; k = (.62 + f * .2 + gr * .2) * vol * str * (1 + (liso(wx, wy) - liso(wx - 2.6 * sol, wy + 3)) * 5.2); q = c.rocha; }
    k *= c.luz * (1 + lado * (lado > 0 ? .2 : .42) * Math.exp(-d / 420)) * (1 - .42 * sm(60, 460, d)); if (y > AGUA - 26) k *= 1 - .4 * sm(AGUA - 26, AGUA, y);
    A[o] = q[0] * k; A[o + 1] = q[1] * k; A[o + 2] = q[2] * k; A[o + 3] = 255 * Math.min(1, d + .2);
    const mato = (capa || d < 12) && (c.neve || Math.abs(inc) < 1.1), kd = c.luz * (mato ? (.98 + f * .34) : .5 + f * .34) * (1 + lado * .16), t = mato ? c.capa : d < terra && Math.abs(inc) < 1.6 ? c.terra : c.rocha; D[o] = t[0] * kd; D[o + 1] = t[1] * kd; D[o + 2] = t[2] * kd; D[o + 3] = 255;
  }
  g0.putImageData(da, 0, 0); g1.putImageData(db, 0, 0); const im = copia(im0), dor = copia(dor0);
  const g = im.getContext('2d'); if (!c.neve && !c.lua && !c.lava) for (let x = 0; x < L; x += c.estrato ? 23 : 1.6) { const i = x | 0, inc = Math.abs((s[Math.min(L - 1, i + 3)] - s[Math.max(0, i - 3)]) / 6); if (inc > 1.6 || s[i] > AGUA - 8) continue; const v = .6 + sorte() * .7, a = 5 + sorte() * 9 * (r1(x * 2, 77) + .3); g.strokeStyle = `rgb(${c.capa.map(q => q * v | 0)})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, s[i] + 3); g.quadraticCurveTo(x, s[i] - a * .5, x + (sorte() - .4) * 7, s[i] - a); g.stroke(); }
  return { im, g, mask, dor, gd: dor.getContext('2d') };
}
