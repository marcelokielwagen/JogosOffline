// Formas orgânicas (mãos, pernas): soma suave de cápsulas virada em malha lisa ("surface nets").
//   peça = [ax,ay,az, bx,by,bz, ra, rb]   k = maciez da emenda   passo = tamanho do grão
export function corpo(pecas, { k = .01, passo = .01, cor } = {}) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const c of pecas) for (let i = 0; i < 3; i++) { const r = Math.max(c[6], c[7]) + passo * 2; mn[i] = Math.min(mn[i], c[i] - r, c[i + 3] - r); mx[i] = Math.max(mx[i], c[i] + r, c[i + 3] + r); }
  const D = pecas.map(c => { const d = [c[3] - c[0], c[4] - c[1], c[5] - c[2]]; return [...d, 1 / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1)]; });
  const f = (x, y, z) => { let r = 1e3; for (let i = 0; i < pecas.length; i++) { const c = pecas[i], d = D[i], px = x - c[0], py = y - c[1], pz = z - c[2]; let t = (px * d[0] + py * d[1] + pz * d[2]) * d[3]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - d[0] * t, ey = py - d[1] * t, ez = pz - d[2] * t, q = Math.sqrt(ex * ex + ey * ey + ez * ez) - (c[6] + (c[7] - c[6]) * t), h = Math.max(k - Math.abs(r - q), 0) / k; r = Math.min(r, q) - h * h * k * .25; } return r; };
  const nx = Math.ceil((mx[0] - mn[0]) / passo) + 1, ny = Math.ceil((mx[1] - mn[1]) / passo) + 1, nz = Math.ceil((mx[2] - mn[2]) / passo) + 1, F = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) F[id(x, y, z)] = f(mn[0] + x * passo, mn[1] + y * passo, mn[2] + z * passo);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], C = [], I = [], col = new THREE.Color(), e = passo * .5;
  const AR = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) AR.push([a, a | b]);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let sx = 0, sy = 0, sz = 0, n = 0; const v = []; let m = 0; for (let q = 0; q < 8; q++) { v[q] = F[id(x + (q & 1), y + (q >> 1 & 1), z + (q >> 2))]; if (v[q] < 0) m++; } if (!m || m === 8) continue;
    for (const [a, b] of AR) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    const X = mn[0] + (x + sx / n) * passo, Y = mn[1] + (y + sy / n) * passo, W = mn[2] + (z + sz / n) * passo; V[id(x, y, z)] = P.length / 3; P.push(X, Y, W);
    let gx = f(X + e, Y, W) - f(X - e, Y, W), gy = f(X, Y + e, W) - f(X, Y - e, W), gz = f(X, Y, W + e) - f(X, Y, W - e); const L = Math.hypot(gx, gy, gz) || 1; N.push(gx / L, gy / L, gz / L);
    col.set(0xffffff); cor && cor(col, X, Y, W); C.push(col.r, col.g, col.b);
  }
  const quad = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; inv ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const a = F[id(x, y, z)] < 0;
    if (a !== F[id(x + 1, y, z)] < 0) quad(V[id(x, y - 1, z - 1)], V[id(x, y, z - 1)], V[id(x, y, z)], V[id(x, y - 1, z)], !a);
    if (a !== F[id(x, y + 1, z)] < 0) quad(V[id(x - 1, y, z - 1)], V[id(x - 1, y, z)], V[id(x, y, z)], V[id(x, y, z - 1)], !a);
    if (a !== F[id(x, y, z + 1)] < 0) quad(V[id(x - 1, y - 1, z)], V[id(x, y - 1, z)], V[id(x, y, z)], V[id(x - 1, y, z)], !a);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
