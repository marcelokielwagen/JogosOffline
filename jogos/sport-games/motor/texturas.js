// Texturas geradas por código (madeira, areia, concreto, asfalto, grama, água...), com relevo (mapa de normais) e aspereza. Tudo se repete sem emenda.
const T = {}, cria = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const sorte = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lerp = (a, b, t) => a + (b - a) * t;
// ruído que se repete a cada "per" células
function ruido(per, sem) { const r = sorte(sem), g = new Float32Array(per * per).map(() => r()); return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (a, b) => g[((a % per) + per) % per + (((b % per) + per) % per) * per]; return lerp(lerp(q(i, j), q(i + 1, j), u), lerp(q(i, j + 1), q(i + 1, j + 1), u), v); }; }
export function nuvem(n, per, oit, sem) { const o = new Float32Array(n * n); let amp = 1, tot = 0; for (let k = 0; k < oit; k++) { const f = ruido(per, sem + k), e = per / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) o[y * n + x] += f(x * e, y * e) * amp; tot += amp; amp *= .5; per *= 2; } for (let i = 0; i < o.length; i++) o[i] /= tot; return o; }
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
function pinta(n, f) { const c = cria(n), g = c.getContext('2d'), d = g.createImageData(n, n); for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const p = f(x, y, y * n + x); d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; }
export function relevo(alt, n, forca) { return pinta(n, (x, y) => { const q = (a, b) => alt[((b + n) % n) * n + (a + n) % n], dx = (q(x - 1, y) - q(x + 1, y)) * forca, dy = (q(x, y - 1) - q(x, y + 1)) * forca, l = Math.hypot(dx, dy, 1); return [(dx / l * .5 + .5) * 255, (-dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255]; }); }
export function tex(c, { cor = true, rx = 1, ry = rx, aniso = 8 } = {}) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = aniso; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t; }
const guarda = (k, f) => T[k] || (T[k] = f());
const mistura = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
// material comum: duas cores + ruído + relevo
function granulado(k, n, per, oit, c1, c2, forca, fino) { return guarda(k, () => { const a = nuvem(n, per, oit, k.length * 31 + 7), r = sorte(99), g = new Float32Array(n * n).map(() => r()), A = hex(c1), B = hex(c2), alt = a.map((v, i) => v + g[i] * fino); return { cor: pinta(n, (x, y, i) => { const m = mistura(A, B, Math.min(1, Math.max(0, (a[i] - .28) * 2.1))), s = 1 + (g[i] - .5) * fino * 1.6; return [m[0] * s, m[1] * s, m[2] * s]; }), relevo: relevo(alt, n, forca) }; }); }
export const Texturas = {
  areia: () => guarda('areia', () => { const n = 512, a = nuvem(n, 6, 5, 11), r = sorte(5), g = new Float32Array(n * n).map(() => r()), alt = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; alt[i] = a[i] * 2.2 + Math.sin((y / n * 14 + a[i] * 1.9) * Math.PI * 2) * .10 + g[i] * .10; } const A = hex('#e6c48c'), B = hex('#fbe7bd'); return { cor: pinta(n, (x, y, i) => { const m = mistura(A, B, a[i]), s = .95 + g[i] * .10; return [m[0] * s, m[1] * s, m[2] * s]; }), relevo: relevo(alt, n, 2.6) }; }),
  concreto: () => granulado('concreto', 512, 5, 6, '#aeb4bd', '#d3d7dc', 2.2, .10),
  asfalto: () => granulado('asfalto', 512, 8, 5, '#54585f', '#70757d', 3.2, .35),
  terra: () => granulado('terra', 512, 6, 6, '#a8693a', '#d0945a', 4.0, .18),
  grama: () => granulado('grama', 512, 10, 5, '#4c9a34', '#86cc4e', 4.2, .40),
  rocha: () => granulado('rocha', 512, 5, 7, '#6e6a66', '#cfc8bf', 7, .16),
  mato: () => granulado('mato', 512, 12, 5, '#8a8a7c', '#e2e2cf', 4.2, .42),   // quase sem cor: cada tema pinta do seu jeito
  agua: () => guarda('agua', () => ({ relevo: relevo(nuvem(512, 5, 6, 77), 512, 7) })),
  // piso de quadra: tábuas de bordo envernizadas (cor, relevo das juntas, aspereza)
  madeira: () => guarda('madeira', () => {
    const n = 1024, c = cria(n), g = c.getContext('2d'), q = cria(n), h = q.getContext('2d'), r = sorte(21), L = 16, w = n / L; h.fillStyle = '#b0b0b0'; h.fillRect(0, 0, n, n);
    for (let i = 0; i < L; i++) { let y = -r() * 500; while (y < n) { const al = 260 + r() * 320, t = r(), b = mistura(hex('#d8a262'), hex('#eec286'), t); for (const dy of [0, n, -n]) { if (y + dy > n || y + dy + al < 0) continue; g.fillStyle = `rgb(${b.map(v => v | 0)})`; g.fillRect(i * w, y + dy, w, al); g.save(); g.beginPath(); g.rect(i * w, y + dy, w, al); g.clip(); const s = sorte((i * 977 + al * 13) | 0); for (let k = 0; k < 22; k++) { g.strokeStyle = `rgba(${s() < .6 ? '120,68,28' : '255,226,170'},${.05 + s() * .13})`; g.lineWidth = .6 + s() * 1.8; const x = i * w + s() * w, a = s() * 7; g.beginPath(); g.moveTo(x, y + dy); g.bezierCurveTo(x + a, y + dy + al * .3, x - a, y + dy + al * .7, x + a * .4, y + dy + al); g.stroke(); } g.restore(); g.fillStyle = 'rgba(82,44,18,.55)'; g.fillRect(i * w, y + dy - .8, w, 1.6); h.fillStyle = '#fff'; h.fillRect(i * w, y + dy - 1, w, 2); } y += al; } g.fillStyle = 'rgba(82,44,18,.5)'; g.fillRect(i * w - .7, 0, 1.4, n); h.fillStyle = '#fff'; h.fillRect(i * w - 1, 0, 2, n); }
    return { cor: c, aspereza: q };
  }),
  // rede: malha de cordas com fundo transparente
  rede: () => guarda('rede', () => { const n = 128, c = cria(n), g = c.getContext('2d'); g.strokeStyle = '#f4f6fa'; g.lineWidth = 9; g.strokeRect(0, 0, n, n); g.fillStyle = '#fff'; for (const [x, y] of [[0, 0], [n, 0], [0, n], [n, n]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } return { cor: c }; }),
  bolha: () => guarda('bolha', () => { const c = cria(64), g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.35, 'rgba(255,255,255,.75)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return { cor: c }; }),
};
// material pronto: Mat('areia', { rx: 20, rugoso: .9, relevo: .6 })
export function Mat(nome, { rx = 1, ry = rx, rugoso = .9, relevo: f = 1, cor = '#ffffff', ...resto } = {}) {
  const t = Texturas[nome](), m = new THREE.MeshStandardMaterial({ roughness: rugoso, color: cor, ...resto }); if (t.cor) m.map = tex(t.cor, { rx, ry }); if (t.relevo) { m.normalMap = tex(t.relevo, { cor: false, rx, ry }); m.normalScale.setScalar(f); } return m;
}
// junta várias peças [geometria, matriz, cor] numa malha só, com cor por vértice (menos desenhos = mais leve)
export function junta(pecas) {
  let n = 0, ni = 0; const L = pecas.map(([g, m, c]) => { const q = g.index ? g : g.clone(); n += q.attributes.position.count; ni += q.index ? q.index.count : q.attributes.position.count; return [q, m, new THREE.Color(c || '#fff')]; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), U = new Float32Array(n * 2), I = new Uint32Array(ni), v = new THREE.Vector3(), nm = new THREE.Matrix3(); let o = 0, k = 0;
  for (const [g, m, c] of L) { const p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv; if (m) nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); v.toArray(P, (o + i) * 3); v.fromBufferAttribute(q, i); if (m) v.applyMatrix3(nm).normalize(); v.toArray(N, (o + i) * 3); c.toArray(C, (o + i) * 3); if (u) { U[(o + i) * 2] = u.getX(i); U[(o + i) * 2 + 1] = u.getY(i); } } if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = g.index.getX(i) + o; else for (let i = 0; i < p.count; i++) I[k++] = i + o; o += p.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
export const onde = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const e = Array.isArray(s) ? s : [s, s, s]; return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...e)); };
