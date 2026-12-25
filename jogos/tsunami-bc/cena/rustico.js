// Madeira de tábuas e palha com relevo, e os móveis rústicos dos quiosques (banquetas, mesas, cadeiras e caixotes de coco).
import { normal, tex } from './texturas.js';
import { fbm, ruido } from './mundo.js';
import { Lote, matriz } from './lote.js';
const folha = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// sorteio próprio: não mexe na sequência que espalha as árvores e os carros
const sorte = n => () => (n = Math.imul(n ^ n >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 >>> 0) / 4294967296;
const deCampo = (N, H, cor) => { const [c, g] = folha(N, N), d = g.createImageData(N, N); for (let i = 0; i < N * N; i++) { const [a, b, e] = cor(i % N / N, (i / N | 0) / N, H[i], i); d.data[i * 4] = a; d.data[i * 4 + 1] = b; d.data[i * 4 + 2] = e; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); return c; };
// 1,2 m x 1,2 m: seis tábuas ao longo de u, com veios, frestas e pregos
export function madeira(N) {
  const T = 6, H = new Float32Array(N * N), tom = [.96, 1.08, .88, 1.02, .82, 1.1];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N, v = y / N, k = Math.floor(v * T), f = v * T - k, veio = fbm(u * 3 + k * 7.3, v * 48 + (ruido(u * 4 + k * 3, k + .5, 4) - .5) * 5, 3, 0) * .5 + ruido(u * 9 + k * 5, v * 150) * .5, borda = Math.min(f, 1 - f), fr = Math.min(1, borda / .05), pr = Math.min(Math.hypot((u - .04) * 1.2, (f - .28) * .2), Math.hypot((u - .04) * 1.2, (f - .72) * .2)) < .007 ? 0 : 1; H[y * N + x] = (.45 + veio * .4) * fr * (.6 + .4 * pr); }
  return { map: tex(deCampo(N, H, (u, v, h) => { const k = tom[Math.floor(v * T) % T], e = Math.min(1, h * 1.75); return [202 * k * (.30 + .70 * e), 175 * k * (.27 + .73 * e), 143 * k * (.22 + .78 * e)]; })), normalMap: normal(H, N, N / 110) };
}
// 1 m x 1 m: fios de palha em pé, em feixes de tamanhos diferentes
export function palha(N) {
  const r = sorte(91), [c, g] = folha(N, N), [q, h] = folha(N, N); g.fillStyle = '#5d4a2c'; g.fillRect(0, 0, N, N); h.fillStyle = '#000'; h.fillRect(0, 0, N, N); const e = N / 512;
  for (let i = 0; i < 2600; i++) { const x = r() * N, y = r() * N, L = (60 + r() * 150) * e, dx = (r() - .5) * 26 * e, k = i / 2600, t = .42 + .58 * k * (.65 + .35 * r()), a = r() < .12 ? 26 : 0; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (x + ox < -30 * e || x + ox > N + 30 * e || y + oy + L < 0 || y + oy > N) continue; g.strokeStyle = `rgb(${(196 - a) * t | 0},${(166 - a) * t | 0},${(124 - a * 1.2) * t | 0})`; h.strokeStyle = `rgb(${255 * k | 0},0,0)`; for (const z of [g, h]) { z.lineWidth = (1.6 + (i % 3) * .7) * e; z.beginPath(); z.moveTo(x + ox, y + oy); z.quadraticCurveTo(x + ox + dx * .2, y + oy + L * .5, x + ox + dx, y + oy + L); z.stroke(); } } }
  const d = h.getImageData(0, 0, N, N).data, H = new Float32Array(N * N); for (let i = 0; i < N * N; i++) H[i] = d[i * 4] / 255; return { map: tex(c), normalMap: normal(H, N, N / 170) };
}
// beirada desfiada, 1 m x 0,34 m, com transparência
export function franja(N) { const r = sorte(17), [c, g] = folha(N, N / 2); for (let i = 0; i < 620; i++) { const x = r() * N, L = (.35 + .62 * r() ** .7) * N / 2, dx = (r() - .5) * N * .05, t = .45 + .55 * r(); for (const o of [-N, 0, N]) { g.strokeStyle = `rgb(${188 * t | 0},${158 * t | 0},${116 * t | 0})`; g.lineWidth = N / 512 * (2.2 + r()); g.beginPath(); g.moveTo(x + o, 0); g.quadraticCurveTo(x + o + dx * .3, L * .5, x + o + dx, L); g.stroke(); } } const t = tex(c); t.wrapT = THREE.ClampToEdgeWrapping; return t; }
export function mancha() { const [c, g] = folha(64, 64), d = g.createImageData(64, 64); for (let i = 0; i < 4096; i++) { const x = Math.abs((i % 64 - 31.5) / 32), y = Math.abs(((i / 64 | 0) - 31.5) / 32), k = Math.max(0, 1 - (x ** 5 + y ** 5)); d.data[i * 4 + 3] = 255 * Math.min(1, k * k * 1.15); } g.putImageData(d, 0, 0); return tex(c, { rep: false }); }

// Lote de madeira: as medidas da textura seguem o tamanho da peça, com o veio no comprido
export class Tabuas extends Lote {
  tabua(x, y, z, sx, sy, sz, cor = 0xffffff, ry = 0, rx = 0, rz = 0) { const g = new THREE.BoxGeometry(sx, sy, sz), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, S = [sx, sy, sz], o = (x * 7.13 + y * 3.7 + z * 5.9) % 1; for (let i = 0; i < P.count; i++) { const n = [N.getX(i), N.getY(i), N.getZ(i)].findIndex(q => Math.abs(q) > .5), e = [0, 1, 2].filter(q => q !== n).sort((a, b) => S[b] - S[a]), p = [P.getX(i), P.getY(i), P.getZ(i)]; U.setXY(i, p[e[0]] / 1.2 + o, S[e[1]] < .2 ? (Math.floor(o * 6) + .12 + .76 * (p[e[1]] / S[e[1]] + .5)) / 6 : p[e[1]] / 1.2 + o); } return this.geo(g, matriz(x, y, z, ry, 1, rx, rz), cor); }
  tora(a, b, r, cor = 0xffffff, n = 9, r2 = r) { const i0 = this.u.length, L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); this.tubo(a, b, r, cor, n, r2); for (let i = i0; i < this.u.length; i += 2) { const u = this.u[i], v = this.u[i + 1]; this.u[i] = v * L / 1.2; this.u[i + 1] = u * .16 + .01; } return this; }
  banqueta(x, z, y = 0, cor = 0xc79a68) { this.tora([x, y + .70, z], [x, y + .76, z], .19, cor, 14); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) this.tora([x + a * .15, y, z + b * .15], [x + a * .10, y + .71, z + b * .10], .022, cor, 6); for (const s of [-1, 1]) this.tabua(x, y + .26, z + s * .13, .27, .03, .02, cor).tabua(x + s * .13, y + .30, z, .02, .03, .27, cor); return this; }
  mesa(x, z, y, r = .46, cor = 0xb98a5a) { this.tora([x, y + .70, z], [x, y + .75, z], r, cor, 18).tora([x, y, z], [x, y + .70, z], .05, cor, 8); for (const s of [-1, 1]) this.tabua(x, y + .04, z, .62, .06, .08, cor, s * .785); return this; }
  cadeira(x, z, y, yaw, cor = 0xb98a5a) { const v = this.base; this.base = (v || new THREE.Matrix4()).clone().multiply(matriz(x, y, z, yaw)); for (const [a, b, h] of [[-.19, .19, .45], [.19, .19, .45], [-.19, -.19, .92], [.19, -.19, .92]]) this.tabua(a, h / 2, b, .04, h, .04, cor); for (let i = 0; i < 4; i++) this.tabua(0, .46, -.16 + i * .11, .44, .025, .095, cor); for (let i = 0; i < 3; i++) this.tabua(0, .60 + i * .13, -.195, .40, .085, .02, cor); this.base = v; return this; }
  caixote(x, y, z, yaw = 0, cor = 0xd2a874) { const v = this.base; this.base = (v || new THREE.Matrix4()).clone().multiply(matriz(x, y, z, yaw)); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) this.tabua(0, .06 + i * .125, s * .24, .66, .10, .018, cor).tabua(s * .32, .06 + i * .125, 0, .018, .10, .46, cor); for (const t of [-1, 1]) this.tabua(s * .30, .18, t * .215, .04, .36, .04, cor); } this.tabua(0, .02, 0, .62, .02, .46, cor); this.base = v; return this; }
}
