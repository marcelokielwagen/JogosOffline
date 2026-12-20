// Texturas "fotográficas" calculadas na hora: pedra, madeira, telha, areia, rocha, folhas.
/* global THREE */
export const N = 512;
let semente = 7;
export const sorte = () => { semente = (semente * 1664525 + 1013904223) >>> 0; return semente / 4294967296; };
export const semear = s => { semente = s >>> 0; };

function ruido(fx, fy, out, peso) {
  const g = new Float32Array(fx * fy); for (let i = 0; i < g.length; i++) g[i] = sorte();
  const xs = new Int32Array(N), xt = new Float32Array(N);
  for (let x = 0; x < N; x++) { const u = x / N * fx, i = Math.floor(u), t = u - i; xs[x] = i; xt[x] = t * t * (3 - 2 * t); }
  for (let y = 0; y < N; y++) {
    const v = y / N * fy, j = Math.floor(v), t = v - j, ty = t * t * (3 - 2 * t), a = (j % fy) * fx, b = ((j + 1) % fy) * fx;
    for (let x = 0; x < N; x++) {
      const i = xs[x], i1 = (i + 1) % fx, tx = xt[x];
      const c = g[a + i] + (g[a + i1] - g[a + i]) * tx, d = g[b + i] + (g[b + i1] - g[b + i]) * tx;
      out[y * N + x] += (c + (d - c) * ty) * peso;
    }
  }
}
export function fbm(fx, fy, oit, queda = .5) {
  const o = new Float32Array(N * N); let p = 1, s = 0;
  for (let k = 0; k < oit && fx <= N && fy <= N; k++) { ruido(fx, fy, o, p); s += p; p *= queda; fx *= 2; fy *= 2; }
  let a = 1e9, b = -1e9; for (const v of o) { if (v < a) a = v; if (v > b) b = v; }
  for (let i = 0; i < o.length; i++) o[i] = (o[i] - a) / (b - a); return o;
}
function celulas(n, torce) {          // distância entre as duas células mais próximas: vira rachadura
  const px = [], py = []; for (let i = 0; i < n * n; i++) { px.push(sorte()); py.push(sorte()); }
  const o = new Float32Array(N * N), w = fbm(6, 6, 4), w2 = fbm(6, 6, 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, u = x / N * n + (w[i] - .5) * torce, v = y / N * n + (w2[i] - .5) * torce, cx = Math.floor(u), cy = Math.floor(v); let a = 9, b = 9;
    for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
      const k = ((cy + dy + n * 4) % n) * n + (cx + dx + n * 4) % n, ex = cx + dx + px[k] - u, ey = cy + dy + py[k] - v, d = Math.hypot(ex, ey);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    o[i] = b - a;
  }
  return o;
}
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function tex(data, cor) {
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8;
  if (cor) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
function pintar(f) { const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { const c = f(i, i % N, (i / N) | 0); d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = c[3] ?? 255; } return d; }
function relevo(h, f) {
  return tex(pintar((i, x, y) => {
    const a = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], b = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x];
    const nx = -a * f, ny = -b * f, l = 1 / Math.hypot(nx, ny, 1); return [(nx * l * .5 + .5) * 255, (ny * l * .5 + .5) * 255, (l * .5 + .5) * 255];
  }));
}
const asp = (h, a, b) => tex(pintar(i => { const v = (a + (b - a) * h[i]) * 255; return [255, v, 0]; }));

export function criar() {
  semear(41);
  const T = {};
  // pedra lavrada: manchas largas, grão fino, furinhos e limo
  {
    const a = fbm(4, 4, 7, .62), b = fbm(3, 3, 4), c = fbm(48, 48, 3), r = celulas(5, 1.6), h = new Float32Array(N * N);
    for (let i = 0; i < h.length; i++) h[i] = a[i] * .75 + c[i] * .2 - sm(.72, .9, c[i]) * .22;
    T.pedra = tex(pintar(i => {
      const k = .5 + h[i] * .62, m = sm(.58, .85, b[i]) * .45, q = sm(.3, .05, b[i]) * .25, tr = sm(.015, .075, r[i]);
      return [(196 - m * 40 + q * 20) * k, (186 - m * 14) * k, (168 - m * 60 - q * 24) * k, 40 + tr * 215];
    }), true);
    T.pedraN = relevo(h, 5.5); T.pedraR = asp(h, .98, .74);
  }
  { // madeira: veios compridos e tábuas
    const v = fbm(2, 48, 4, .6), w = fbm(3, 10, 4), h = new Float32Array(N * N);
    for (let i = 0; i < h.length; i++) { const y = (i / N) | 0, f = (y % 128) / 128, junta = sm(0, .035, f) * sm(1, .965, f); h[i] = (v[i] * .6 + w[i] * .4) * (.35 + .65 * junta); }
    T.madeira = tex(pintar(i => { const k = .32 + h[i] * .95; return [156 * k, 128 * k, 96 * k, 60 + sm(.2, .34, v[i]) * 195]; }), true);
    T.madeiraN = relevo(h, 5); T.madeiraR = asp(h, .95, .7);
  }
  { // telhas em escama
    const a = fbm(6, 6, 6), h = new Float32Array(N * N), cor = new Float32Array(N * N), n = 8, tom = Array.from({ length: n * n }, sorte);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, l = Math.floor(y / N * n), fy = y / N * n - l, u = x / N * n + (l % 2) * .5, c = Math.floor(u), fx = u - c - .5;
      h[i] = (1 - fy * .75) * (1 - Math.pow(Math.abs(fx * 2), 8)) + a[i] * .14; cor[i] = tom[l * n + c % n];
    }
    T.telha = tex(pintar(i => { const k = (.28 + h[i] * .62) * (.75 + cor[i] * .5) * (.7 + a[i] * .5); return [176 * k, 106 * k, 82 * k]; }), true);
    T.telhaN = relevo(h, 4); T.telhaR = asp(a, .9, .65);
  }
  { // rocha e relevo do chão
    const a = fbm(3, 3, 8, .58), l = fbm(2, 14, 5), h = new Float32Array(N * N);
    for (let i = 0; i < h.length; i++) h[i] = (1 - Math.abs(a[i] * 2 - 1)) * .55 + l[i] * .45;
    T.rocha = tex(pintar(i => { const k = .35 + h[i] * .8; return [150 * k, 142 * k, 130 * k]; }), true); T.rochaN = relevo(h, 6);
  }
  { // areia com ondinhas de vento
    const a = fbm(4, 4, 4), g = fbm(128, 128, 2), h = new Float32Array(N * N);
    for (let i = 0; i < h.length; i++) { const x = i % N, y = (i / N) | 0; h[i] = (.5 + .5 * Math.sin((y / N * 18 + a[i] * 1.6 + Math.sin(x / N * 6.283) * .25) * 6.283)) * .35 * a[i] + g[i] * .25 + a[i] * .4; }
    T.areia = tex(pintar(i => { const k = .72 + h[i] * .42; return [204 * k, 170 * k, 122 * k]; }), true);
    T.neve = tex(pintar(i => { const k = .86 + h[i] * .16; return [228 * k, 234 * k, 242 * k]; }), true);
  }
  { // nuvens e variação larga
    const a = fbm(4, 4, 8, .55), b = fbm(3, 3, 5), c = fbm(16, 16, 5); T.ruido = tex(pintar(i => [a[i] * 255, b[i] * 255, c[i] * 255]));
  }
  T.ramo = tela(256, 128, (c, w, h) => { // galho de pinheiro
    c.lineCap = 'round';
    const agulhas = (x0, y0, x1, y1, t) => { for (let i = 0; i < 230; i++) { const k = i / 150, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, s = i % 2 ? 1 : -1, L = t * (1 - k * .6) * (.7 + sorte() * .5), v = 36 + sorte() * 46; c.strokeStyle = `rgb(${v * .62},${v * 1.02},${v * .52})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L * .75, y + s * L * .7); c.stroke(); } };
    for (let i = 1; i < 9; i++) { const x = 10 + i * 24, s = (1 - i / 11) * 56; agulhas(x, h / 2, x + s * .8, h / 2 - s, 15); agulhas(x, h / 2, x + s * .8, h / 2 + s, 15); }
    agulhas(0, h / 2, w - 18, h / 2, 17); c.strokeStyle = '#3a2b1c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w * .7, h / 2); c.stroke();
  });
  T.capim = tela(256, 128, (c, w, h) => {
    for (let i = 0; i < 95; i++) {
      const x = 14 + sorte() * (w - 28), a = h * (.45 + sorte() * .53), d = (sorte() - .5) * 46, l = 2 + sorte() * 2.6, v = .6 + sorte() * .5, g = c.createLinearGradient(0, h, 0, h - a);
      g.addColorStop(0, `rgb(${66 * v},${88 * v},${38 * v})`); g.addColorStop(1, `rgb(${150 * v},${178 * v},${92 * v})`); c.fillStyle = g;
      c.beginPath(); c.moveTo(x - l, h); c.quadraticCurveTo(x - l + d * .2, h - a * .6, x + d, h - a); c.quadraticCurveTo(x + l + d * .2, h - a * .5, x + l, h); c.fill();
    }
  });
  T.fumaca = tela(128, 128, (c, w) => {
    for (let i = 0; i < 46; i++) { const a = sorte() * 6.283, d = Math.sqrt(sorte()) * w * .27, r = w * (.09 + sorte() * .14), x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }
  });
  return T;
}
function tela(w, h, f) { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
