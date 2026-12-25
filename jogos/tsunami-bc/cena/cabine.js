// Cabine da roda-gigante, pela foto: bolha de vidro escuro, faixa clara com a porta e as janelas, banco e gente lá dentro, anel do eixo e luz azul embaixo. Centro em 0,0,0; o eixo da roda é z.
import { Lote, matriz } from './lote.js';
export const RC = 1.78;
export function cabine(movel) {
  const V = new Lote(), C = new Lote(), A = new Lote(), n = movel ? 18 : 28, R = RC, cinza = 0xdfe4e8, esc = 0x1a2228;
  V.geo(new THREE.SphereGeometry(R, n, n * .7 | 0), null, 0xffffff);
  // faixa da porta: segue a curva da bolha, de z = -L a +L, com chapas claras em cima e embaixo e vãos de vidro nas laterais
  const L = .66, faixa = (a0, a1, z0, z1, r, cor, k = 5) => { const P = [], N = [], I = []; for (let i = 0; i <= k; i++) for (let j = 0; j <= 2; j++) { const a = a0 + (a1 - a0) * i / k, z = z0 + (z1 - z0) * j / 2, q = Math.sqrt(R * R - z * z) / R, v = [Math.cos(a) * q, Math.sin(a) * q, z / R]; P.push(...v.map(x => x * r)); N.push(...v); if (i < k && j < 2) { const o = i * 3 + j; I.push(o, o + 3, o + 1, o + 1, o + 3, o + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); C.geo(g, null, cor); };
  faixa(.92, 2.22, -L, L, R * 1.035, cinza, 9); faixa(3.86, 5.56, -L, L, R * 1.035, 0xb9c0c6, 11);
  for (const s of [0, Math.PI]) { const f = a => s ? Math.PI - a : a; for (const [a, b, z0, z1, c] of [[-.72, .92, -L, -L + .13, cinza], [-.72, .92, L - .13, L, cinza], [-.72, .92, -.055, .055, cinza], [.44, .53, -L, L, cinza], [-.72, -.58, -L, L, cinza], [-.10, -.05, -L, L, 0x9aa3aa]]) { const p = f(a), q = f(b); faixa(Math.min(p, q), Math.max(p, q), z0, z1, R * 1.035, c, b - a > 1 ? 9 : 2); } for (const z of [-.13, .13]) C.tubo([Math.cos(f(-.18)) * R * 1.05, Math.sin(-.18) * R * 1.05, z], [Math.cos(f(.16)) * R * 1.05, Math.sin(.16) * R * 1.05, z], .022, 0x2a3036, 5); }
  // aros que seguram o vidro, eixo dos dois lados
  for (const z of [-L, L]) C.geo(new THREE.TorusGeometry(Math.sqrt(R * R - L * L) * 1.03, .065, 6, movel ? 26 : 40), matriz(0, 0, z), 0xf4f6f8); for (const k of [-1, 1]) { C.tubo([0, 0, k * (R - .12)], [0, 0, k * (R + .22)], .34, 0xc3cad0, 14, .28).geo(new THREE.TorusGeometry(.62, .05, 6, 20), matriz(0, 0, k * (R - .11)), 0xc3cad0); }
  C.caixa(0, R * 1.04 + .06, 0, .9, .16, .7, 0xcfd5da).caixa(0, R * 1.04 + .17, 0, .5, .1, .4, 0x8f989f);
  // dentro: piso, banco em volta e passageiros (aparecem através do vidro)
  if (!movel) { C.tubo([0, -1.02, 0], [0, -.96, 0], 1.36, 0x4a5258, 20).tubo([0, -.95, 0], [0, -.55, 0], .5, 0x7c868d, 14); [[-.6, .5, 0xd8342c, 0xb37449], [.55, -.45, 0x1f6fc0, 0xd49b72], [.5, .55, 0xf2b01e, 0x7a4c30]].forEach(([x, z, c, p]) => { const e = new THREE.SphereGeometry(1, 12, 9), a = Math.atan2(x, z), dx = Math.cos(a), dz = -Math.sin(a); for (const s of [-1, 1]) { const u = x + dx * s * .085, v = z + dz * s * .085, w = x + dx * s * .21, q = z + dz * s * .21; C.tubo([u, -.95, v], [u, -.12, v], .06, 0x24324c, 7, .085).tubo([w, .33, q], [w + x * .12, .06, q + z * .12], .045, c, 6).tubo([w + x * .12, .06, q + z * .12], [w + x * .42, .10, q + z * .42], .034, p, 6); }   // gente de pé, olhando para fora
      C.geo(e, matriz(x, .14, z, a, [.19, .28, .115]), c).geo(e, matriz(x, .32, z, a, [.215, .09, .10]), c).tubo([x, .36, z], [x, .48, z], .048, p, 7).geo(e, matriz(x, .56, z, a, [.085, .115, .10]), p).geo(e, matriz(x - x * .05, .595, z - z * .05, a, [.095, .105, .108]), 0x1c130e); }); }
  // luz azul em anel por baixo
  A.geo(new THREE.TorusGeometry(1.02, .06, 6, movel ? 20 : 32), matriz(0, -Math.sqrt(R * R - 1.02 ** 2) - .02, 0, 0, 1, Math.PI / 2), 0x2f6dff).tubo([0, -R - .03, 0], [0, -R + .1, 0], .72, 0x1b48d8, 20);
  return { vidro: V.geometria(), chapa: C.geometria(), luz: A.geometria() };
}
