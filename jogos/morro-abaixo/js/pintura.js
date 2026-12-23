// Tudo que é pintado antes da batalha: céu, serras, morro, alvenaria, madeira, telha e lascas.
import { L, H, AGUA, CEL } from './dados.js';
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
function alvenaria() {
  const f = Array.from({ length: 24 }, () => { let x = 0; const ps = []; while (x < T2) { const w = 24 + sorte() * 26; ps.push({ a: x, b: Math.min(T2, x + w), t: sorte(), q: sorte() }); x += w; } return ps; }), h = 20;
  const alt = new Float32Array(T2 * T2), tom = new Float32Array(T2 * T2), q = new Float32Array(T2 * T2);
  for (let y = 0; y < T2; y++) for (let x = 0; x < T2; x++) { const p = f[y / h | 0].find(p => x < p.b), fy = y % h, dx = Math.min(x - p.a, p.b - x), dy = Math.min(fy, h - fy), c = 5, d = dx < c && dy < c ? c - Math.hypot(c - dx, c - dy) : Math.min(dx, dy), i = y * T2 + x; alt[i] = sm(.4, 4, d + (r2(x * 3, y * 3) - .5) * 4) * (.75 + r1(x * 2, y * 2) * .5); tom[i] = p.t; q[i] = p.q; }
  return pixels(T2, T2, (x, y) => { const i = y * T2 + x, a = alt[i], l = a - (alt[Math.max(0, i - T2 - 1)] || 0), k = (.42 + .5 * Math.min(1, a)) * (.78 + tom[i] * .36) * (.8 + r2(x * 4, y * 4) * .4) + l * .55, s = q[i]; return [(186 + s * 22) * k, (174 + s * 10) * k, (152 - s * 8) * k]; });
}
const madeira = () => pixels(T2, T2, (x, y) => { const f = y % 13, j = sm(0, 2.4, f) * sm(13, 11, f), v = r1(x * .35 + (y / 13 | 0) * 77, y * 9), k = (.4 + v * .75) * (.35 + .65 * j); return [152 * k, 108 * k, 68 * k]; });
const telhado = () => pixels(T2, T2, (x, y) => { const l = y / 12 | 0, fy = y % 12 / 12, u = x / 15 + (l % 2) * .5, c = Math.floor(u), fx = Math.abs(u - c - .5) * 2, t = r2(c * 37, l * 53), k = (.45 + fy * .6) * (1 - fx ** 8 * .6) * (.7 + t * .5) * (.85 + r1(x * 3, y * 3) * .3); return [178 * k, 84 * k, 58 * k]; });
export const MAT = { pedra: alvenaria(), madeira: madeira(), telha: telhado() };
MAT.barril = (() => { const c = tela(48, 60), g = c.getContext('2d'); g.beginPath(); g.moveTo(8, 2); g.lineTo(40, 2); g.quadraticCurveTo(50, 30, 40, 58); g.lineTo(8, 58); g.quadraticCurveTo(-2, 30, 8, 2); g.clip(); g.drawImage(MAT.madeira, 0, 0, 60, 48, 0, 0, 60, 60); const d = g.createLinearGradient(0, 0, 48, 0); d.addColorStop(0, '#0004'); d.addColorStop(.35, '#ffe9b833'); d.addColorStop(1, '#000a'); g.fillStyle = d; g.fillRect(0, 0, 48, 60); g.fillStyle = '#2c2a29'; g.fillRect(0, 12, 48, 5); g.fillRect(0, 43, 48, 5); g.fillStyle = '#c4531f'; g.beginPath(); g.moveTo(24, 20); g.lineTo(34, 39); g.lineTo(14, 39); g.fill(); return c; })();
export const LASCAS = {}; for (const m of ['pedra', 'madeira', 'telha']) LASCAS[m] = Array.from({ length: 10 }, () => {
  const c = tela(48, 48), g = c.getContext('2d'), n = 7, ps = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + sorte() * .5, d = 13 + sorte() * 9; ps.push([24 + Math.cos(a) * d * (m === 'madeira' ? 1.1 : 1), 24 + Math.sin(a) * d * (m === 'madeira' ? .32 : .8)]); }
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
// ---------- céu e serras ----------
export function fundo(c) {
  const W = 800, A = 560, sx = c.sol[0] * W, sy = c.sol[1] * A, mist = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k);
  const ceu = pixels(W, A, (x, y) => {
    const v = y / A, b = mist(c.alto, c.baixo, Math.pow(sm(0, .85, v), .8)), d = Math.hypot(x - sx, (y - sy) * 1.1), hal = Math.exp(-d / 90) * .75 + Math.exp(-d / 330) * .22;
    const p = 60 / (v * .9 + .22), n = liso((x - 400) * p * .012 + 900, p * 5.2) * .7 + liso(x * .5 * p * .02 + 300, p * 14) * .3, lim = c.clima === 'chuva' ? .28 : .5, k = sm(lim, lim + .26, n) * sm(.98, .5, v) * .85, br = liso((x - 400) * p * .012 + 905, p * 5.2 + 7) , so = sm(-.1, .12, n - br + .02);
    const nu = mist(mist(c.alto, c.baixo, .55), [255, 250, 242].map(q => q * (c.clima === 'chuva' ? .55 : 1)), .25 + so * .7); let o = mist(b, nu, k); o = mist(o, c.halo, Math.min(1, hal * (1 - k * .5))); if (d < 11 && c.clima !== 'chuva') o = mist(o, [255, 253, 240], sm(11, 8, d)); return o;
  });
  const serra = (W, A, base, amp, f, cor, seed, luz, nev, nevoa) => { const alt = new Float32Array(W + 4); for (let x = 0; x < W + 4; x++) { const t = x / W, q = (o, k) => liso(((x * f * k) % 512 + 512) % 512, seed + o); alt[x] = base - amp * (1 - Math.abs(q(0, .12) * 2 - 1)) * (.55 + q(40, .4) * .9) - amp * .1 * q(80, 2.2); }
    return pixels(W, A, (x, y) => { const d = y - alt[x]; if (d < 0) return null; const e = liso(x * 1.1 + d * .45 + seed, y * .8), g = liso(x * 1.1 + d * .45 + seed + 3, y * .8 + 2), s = .84 + (e - g) * 4.5 * luz + (alt[x + 3] - alt[x]) * .035 * Math.exp(-d / 45); let o = cor.map(v => v * s); if (nev) { const k = sm(amp * .55, amp * .1, d + (e - .5) * amp * .7); o = mist(o, [238, 243, 250].map(v => v * (s * .5 + .5)), k); } return [...mist(o, c.baixo, Math.max(nevoa + sm(0, A - base + amp * .7, d) * .5 * (1 - nevoa), sm(A - 110, A - 4, y))), 255 * Math.min(1, d + .3)]; }); };
  const longe = serra(1000, 420, 330, 270, 1.6, c.longe, 60, 1, c.pinho === 1, .32), perto = serra(1300, 420, 330, 170, 2.3, c.perto, 260, .8, c.neve, .1);
  if (c.pinho) { const g = perto.getContext('2d'), dd = (() => { const q = tela(1300, 420), k = q.getContext('2d', { willReadFrequently: true }); k.drawImage(perto, 0, 0); return k.getImageData(0, 0, 1300, 420).data; })(), t = pinheiro(c.perto.map(v => v * .72), c.neve); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 150 * c.pinho; i++) { const x = sorte() * 1300, xi = x | 0; let y = 0; while (y < 419 && dd[(y * 1300 + xi) * 4 + 3] < 200) y++; y += sorte() * 130; const s = .16 + (y / 420) * .16; g.globalAlpha = .8; g.drawImage(t, x - 45 * s, y - 154 * s, 90 * s, 160 * s); } g.globalAlpha = 1; }
  return { ceu, longe, perto };
}
// ---------- o terreno ----------
export function relevo(b, i) {
  const s = new Float32Array(L), pl = 640, dir = 640 - (i * 53 % 4) * 18; for (let x = 0; x < L; x++) {
    const m = pl + (dir - pl) * sm(800, 1200, x), d = Math.abs(x - 1000), n = (liso(x * .55 + i * 71, 30 + i * 9) - .5), n2 = liso(x * 2.4 + i * 31, 90) - .5; let q = Math.exp(-((d / b.largo) ** 2)); if (b.duplo) q = Math.max(Math.exp(-(((x - 1000 + b.largo * .95) / (b.largo * .72)) ** 2)), .8 * Math.exp(-(((x - 1000 - b.largo * .95) / (b.largo * .72)) ** 2))); if (b.mesa) q = sm(b.largo * 1.5, b.largo * .75, d);
    const vale = sm(420, 300, Math.abs(d)) * 0 + sm(470, 380, d), chao = sm(400, 440, d); let y = m + (1 - chao) * (b.lago ? 260 * sm(b.largo * 1.1, b.largo * 1.7, d) * sm(440, 330, d) : 46 * vale); y -= b.pico * q * (1 + n * .5); y += (n * 60 + n2 * 22) * (1 - chao); const bor = Math.min(x, L - x) + n2 * 46; y += (H - y) * Math.pow(sm(92, -6, bor), 1.3); s[x] = Math.min(H - 14, y); }
  return s;
}
export function terreno(s, c) {
  const mask = new Uint8Array(L * H), cp = new Float32Array(L); for (let x = 0; x < L; x++) cp[x] = 5 + r2(x * 2, 9) * (c.neve ? 17 : 9);
  const im = pixels(L, H, (x, y) => {
    const d = y - s[x]; if (d < 0) return null; mask[y * L + x] = 1; const i = Math.max(4, Math.min(L - 5, x)), inc = (s[i + 4] - s[i - 4]) / 8;
    const wx = x + r2(x * .5, y * .5) * 60, e = liso(wx * .9 + 512, y * .9), g = liso(wx * .9 + 515, y * .9 + 3), f = r1(x * 3, y * 3), luz = 1 + (e - g) * 6.5; let k, o;
    const terra = 20 + r2(x, 200) * 34 - Math.abs(inc) * 16;
    const str = c.estrato ? .8 + .36 * r1(7, y * 2.2 + r1(x * .5, 50) * 26) : .9 + .16 * r1(x * .12, y * 1.7 + x * .25);
    if (d < cp[x] * (Math.abs(inc) > 1.5 && !c.neve ? .45 : 1)) { k = (.72 + f * .5) * (1.12 - d * .025); o = c.capa; } else if (d < terra) { k = (.62 + f * .55) * (.9 + (e - g) * 3); o = c.terra; } else { k = (.6 + f * .34) * luz * str; o = c.rocha; }
    k *= c.luz * (1 - .42 * sm(40, 420, d)) * (1 - .16 * Math.max(-1, Math.min(1, -inc * .8))); if (y > AGUA - 26) k *= 1 - .4 * sm(AGUA - 26, AGUA, y); return [o[0] * k, o[1] * k, o[2] * k, 255 * Math.min(1, d + .2)];
  });
  const g = im.getContext('2d'); if (!c.neve) for (let x = 0; x < L; x += c.estrato ? 23 : 1.6) { const i = x | 0, inc = Math.abs((s[Math.min(L - 1, i + 3)] - s[Math.max(0, i - 3)]) / 6); if (inc > 1.6 || s[i] > AGUA - 8) continue; const v = .6 + sorte() * .7, a = 5 + sorte() * 9 * (r1(x * 2, 77) + .3); g.strokeStyle = `rgb(${c.capa.map(q => q * v | 0)})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, s[i] + 3); g.quadraticCurveTo(x, s[i] - a * .5, x + (sorte() - .4) * 7, s[i] - a); g.stroke(); }
  return { im, g, mask };
}
