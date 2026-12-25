/* =====================================================================
   BASE — contas, sorteio repetível, ruídos, textura de ruído, erosão e
   o desenho dos flocos de nuvem (vieram do jogo anterior).
   ===================================================================== */
const TAU = Math.PI * 2;
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const angDif = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

// ---------- números "aleatórios" repetíveis (cada voo sempre igual) ----------
let semente = 1;
const semear = s => { semente = s % 2147483646 || 1; };
const rnd = () => { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; };
const entre = (a, b) => a + rnd() * (b - a);

// ---------- ruído ----------
const DIR = Array.from({ length: 256 }, (_, k) => [Math.cos(k / 256 * TAU), Math.sin(k / 256 * TAU)]).flat();
const sorteio = (x, z) => { let k = Math.imul(x, 374761393) + Math.imul(z, 668265263); k = Math.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) & 255) * 2; };
function perlin(x, z) {   // ruído de gradiente, -1..1
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = zf * zf * zf * (zf * (zf * 6 - 15) + 10);
  const a = sorteio(xi, zi), b = sorteio(xi + 1, zi), c = sorteio(xi, zi + 1), d = sorteio(xi + 1, zi + 1);
  const n00 = DIR[a] * xf + DIR[a + 1] * zf, n10 = DIR[b] * (xf - 1) + DIR[b + 1] * zf, n01 = DIR[c] * xf + DIR[c + 1] * (zf - 1), n11 = DIR[d] * (xf - 1) + DIR[d + 1] * (zf - 1);
  return (n00 + (n10 - n00) * u + (n01 - n00) * v + (n00 - n10 - n01 + n11) * u * v) * 1.41;
}
function fbm(x, z, oit = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oit; i++) { s += a * perlin(x * f, z * f); f *= 2.03; a *= 0.5; } return s; }
// cristas: montanhas com arestas (multifractal "ridged"), 0..1
function cristas(x, z, oit = 5) {
  let s = 0, a = 1, f = 1, w = 1, n0 = 0;
  for (let i = 0; i < oit; i++) { let n = 1 - Math.abs(perlin(x * f, z * f)); n *= n; s += n * a * w; n0 += a; w = lim(n * 1.3, 0, 1); f *= 2.07; a *= 0.48; }
  return s / n0;
}

function texturaRuido() {
  const n = 256, H = new Float32Array(n * n), A = new Float32Array(n * n); semear(777);
  const camada = (per, amp, dest, crista) => {
    const g = new Float32Array(per * per * 2); for (let i = 0; i < per * per; i++) { const a = rnd() * TAU; g[i * 2] = Math.cos(a); g[i * 2 + 1] = Math.sin(a); }
    const pt = (ix, iz, dx, dz) => { const k = ((iz % per) * per + ix % per) * 2; return g[k] * dx + g[k + 1] * dz; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i / n * per, z = j / n * per, xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
      const r = mix(mix(pt(xi, zi, xf, zf), pt(xi + 1, zi, xf - 1, zf), u), mix(pt(xi, zi + 1, xf, zf - 1), pt(xi + 1, zi + 1, xf - 1, zf - 1), u), v) * 1.4;
      dest[j * n + i] += amp * (crista ? 1 - Math.abs(r) * 2 : r);
    }
  };
  [[5, 0.5], [11, 0.3], [23, 0.18], [47, 0.1], [90, 0.06]].forEach(([p, a]) => camada(p, a, H));
  [[7, 0.5], [15, 0.3], [34, 0.2]].forEach(([p, a]) => camada(p, a, A, true));
  const d = new Uint8Array(n * n * 4), b = v => lim(Math.round(v * 255), 0, 255);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, gx = H[j * n + (i + 1) % n] - H[j * n + (i + n - 1) % n], gz = H[((j + 1) % n) * n + i] - H[((j + n - 1) % n) * n + i];
    d[c * 4] = b(0.5 + gx * 4); d[c * 4 + 1] = b(0.5 + gz * 4); d[c * 4 + 2] = b(0.5 + H[c] * 0.95); d[c * 4 + 3] = b(A[c] * 1.1 - 0.05);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = matchMedia('(pointer: coarse)').matches ? 2 : 4; t.needsUpdate = true;
  return t;
}
function erodir(h, n, cel, forca, gotas) {
  const raio = 2, pinc = []; let soma = 0;
  for (let j = -raio; j <= raio; j++) for (let i = -raio; i <= raio; i++) { const w = raio + 0.5 - Math.hypot(i, j); if (w > 0) { pinc.push([j * n + i, w]); soma += w; } }
  for (const p of pinc) p[1] /= soma;
  for (let g = 0; g < gotas; g++) {
    let x = entre(4, n - 5), z = entre(4, n - 5), dx = 0, dz = 0, vel = 1, agua = 1, carga = 0;
    for (let k = 0; k < 42; k++) {
      const i = Math.floor(x), j = Math.floor(z), c = j * n + i, fx = x - i, fz = z - j;
      const a = h[c], b = h[c + 1], e = h[c + n], f = h[c + n + 1], y = a * (1 - fx) * (1 - fz) + b * fx * (1 - fz) + e * (1 - fx) * fz + f * fx * fz;
      const gx = ((b - a) * (1 - fz) + (f - e) * fz) / cel, gz = ((e - a) * (1 - fx) + (f - b) * fx) / cel;
      dx = dx * 0.12 - gx * 0.88; dz = dz * 0.12 - gz * 0.88; const l = Math.hypot(dx, dz); if (l < 1e-5) break; dx /= l; dz /= l;
      x += dx; z += dz; if (x < 4 || z < 4 || x > n - 5 || z > n - 5) break;
      const i2 = Math.floor(x), j2 = Math.floor(z), c2 = j2 * n + i2, u = x - i2, v = z - j2;
      const dh = (h[c2] * (1 - u) * (1 - v) + h[c2 + 1] * u * (1 - v) + h[c2 + n] * (1 - u) * v + h[c2 + n + 1] * u * v - y) / cel;
      const cap = Math.max(-dh, 0.01) * vel * agua * 4;
      if (carga > cap || dh > 0) {
        const q = (dh > 0 ? Math.min(dh, carga) : (carga - cap) * 0.3) , m = q * cel * forca[c]; carga -= q;
        h[c] += m * (1 - fx) * (1 - fz); h[c + 1] += m * fx * (1 - fz); h[c + n] += m * (1 - fx) * fz; h[c + n + 1] += m * fx * fz;
      } else {
        const q = Math.min((cap - carga) * 0.3, -dh), m = q * cel * forca[c]; if (m > 0) for (const p of pinc) h[c + p[0]] -= m * p[1] * (forca[c + p[0]] > 0 ? 1 : 0);
        carga += q;
      }
      vel = Math.sqrt(Math.max(vel * vel - dh * 4, 0.05)); if (vel > 4) vel = 4; agua *= 0.98;
    }
  }
}
function texturaNuvem() {   // 4 flocos diferentes: borda roída por ruído, miolo cheio
  const T = 256, M = 128, cv = document.createElement('canvas'); cv.width = cv.height = T; const cx = cv.getContext('2d'), im = cx.createImageData(T, T);
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const q = (i >= M ? 1 : 0) + (j >= M ? 2 : 0), x = (i % M) / M * 2 - 1, y = (j % M) / M * 2 - 1, r = Math.hypot(x, y);
    const n = fbm(x * 1.9 + q * 11 + 3, y * 1.9 - q * 7, 5), a = suave(0.02, 0.62, (1 - r) * 1.15 + n * 0.85 * suave(0, 0.5, r) - 0.12) * suave(1, 0.8, r);
    const o = (j * T + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = lim((0.5 + n * 0.9) * 255, 0, 255); im.data[o + 3] = a * 255;
  }
  cx.putImageData(im, 0, 0); return new THREE.CanvasTexture(cv);
}
