// Rio que passa por baixo da avenida e deságua entre o molhe e a roda-gigante, com a ponte, as margens e os barquinhos.
import { ALT, ale, semente, perfilAreia } from './mundo.js';
import { Lote, espalha, matriz } from './lote.js';
import * as T from './texturas.js';
export const RIO = { x0: -227, x1: -212, c0: -203, c1: -190, fim: 143, nivel: .35 };        // x0..x1 no lado da praia, c0..c1 no lado da cidade
export function criarRio(cena, Q, M) {
  const { x0, x1, c0, c1, fim, nivel } = RIO, c = ALT.calcada, mx = (x0 + x1) / 2, A = new THREE.Group(); cena.add(A);
  // água esverdeada: três trechos (foz, embaixo da ponte, lado da cidade)
  const nm = T.agua(256); nm.repeat.set(1, 1); const agua = new THREE.MeshStandardMaterial({ color: 0x3d6b58, roughness: .10, metalness: .05, normalMap: nm, normalScale: new THREE.Vector2(.32, .32), envMapIntensity: 1.1 }), P = [], U = [], I = [];
  const fita = L => { L.forEach(([a, b, z, y], i) => { const o = P.length / 3; P.push(a, y, z, b, y, z); U.push(a / 9, z / 9, b / 9, z / 9); if (i) I.push(o - 2, o, o - 1, o - 1, o, o + 1); }); };
  fita([[x0 - 9, x1 + 4, -16, -.7], [x0 - 8, x1 + 3, 3, nivel - .12], [x0 - 5, x1 + 1, 13, nivel], [x0 - .7, x1 + .7, 17, nivel], [x0 - .7, x1 + .7, 70, nivel]]); fita([[x0 - 2, c1 + 2, 70, nivel], [x0 - 2, c1 + 2, 103, nivel]]); fita([[c0 - .5, c1 + .5, 103, nivel], [c0 - .5, c1 + .5, fim + 1, nivel]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, agua); m.receiveShadow = true; A.add(m);
  const L = new Lote(), lodo = 0x5b5644, muro = 0x9a9486, esc = 0x35332f, bc = 0xf1f1ec; semente(1207);
  L.caixa(mx - 2, -2.6, 27, 24, .5, 88, lodo).caixa((x0 + c1) / 2, -2.6, 87, c1 - x0 + 6, .5, 34, lodo).caixa((c0 + c1) / 2, -2.6, 123, 14, .5, 42, lodo);
  // muros de pedra das margens
  const pedra = (x, z, y0, y1, e) => { const n = Math.max(1, Math.round((y1 - y0) / .75)); for (let k = 0; k < n; k++) L.caixa(x + ale(-.05, .05), y0 + (y1 - y0) * (k + .5) / n, z, .9, (y1 - y0) / n - .04, e - .05, new THREE.Color().setHSL(.10, .08, ale(.40, .58))); };
  for (let z = 16; z < 70; z += 2) { pedra(x0 - .9, z + 1, -2.4, 2.56, 2); pedra(x1 + .35, z + 1, -2.4, perfilAreia(z + 1) + .18, 2); }
  for (let z = 103.3; z < fim; z += 2) { pedra(c0 - .4, z + 1, -2.4, c + .3, 2); pedra(c1 + .4, z + 1, -2.4, c + .3, 2); } L.caixa((c0 + c1) / 2, 0, fim + .6, c1 - c0 + 2, 5.8, 1, muro).caixa((c0 + c1) / 2, .5, fim, 6, 2.4, .6, 0x141414);
  for (let z = 104; z < fim; z += 2.5) for (const x of [c0 - .3, c1 + .3]) L.tubo([x, c + .2, z], [x, c + 1.15, z], .035, bc, 5).tubo([x, c + 1.1, z], [x, c + 1.1, z + 2.5], .03, bc, 5);
  // ponte: laje, vigas, pilares, paredes escuras dos lados
  L.caixa((x0 + c1) / 2, 1.96, 86.6, c1 - x0 + 5, .72, 32.8, 0x8d897f).caixa(x0 - 2.2, 0, 86.5, .6, 5, 33, esc).caixa(c1 + 2.2, 0, 86.5, .6, 5, 33, esc).caixa((x1 + c1) / 2 + 1, -.3, 70.6, c1 - x1 + 2, 4.4, .5, esc).caixa((x0 + c0) / 2 - 1, -.3, 102.8, c0 - x0 + 2, 4.4, .5, esc);
  for (const [z, a, b] of [[69.85, x0 - 1.4, x1 + .8], [103.2, c0 - .8, c1 + .8]]) { L.caixa((a + b) / 2, 2.05, z, b - a, 1.1, .36, 0xdcd8cd).caixa((a + b) / 2, 1.55, z, b - a, .16, .5, 0xc4bfb2); }
  for (let z = 73; z < 102; z += 7) for (const x of [mx, (c0 + c1) / 2]) L.caixa(x, -.4, z, .9, 4.2, 1.6, 0xa29d91); L.caixa(mx, 1.1, 70.2, 1.1, 1, .8, 0xb5b0a4).caixa(mx, -.6, 70.2, .9, 3, .7, 0xb5b0a4);
  // guarda-corpo branco dos dois lados
  const guarda = (a, b, z) => { const n = Math.round((b - a) / 2.1), d = (b - a) / n; for (let i = 0; i <= n; i++) L.caixa(a + i * d, c + .56, z, .14, 1.12, .14, bc); L.caixa((a + b) / 2, c + .11, z, b - a, .22, .26, 0xd9d5ca).caixa((a + b) / 2, c + 1.12, z, b - a + .1, .09, .16, bc); for (const y of [.42, .66, .9]) L.tubo([a, c + y, z], [b, c + y, z], .026, bc, 6); M.colisores.push({ x0: a, x1: b, z0: z - .12, z1: z + .12 }); };
  guarda(x0 - 3, -187, 70.2); guarda(c0 - 1, c1 + 1, 102.85);
  // o calçamento emenda no molhe
  L.caixa(-205, 2.42, 65.6, 6.4, .62, 8.4, 0xe6e0d2);
  cena.add(L.malha(M.mat.pintado));
  // barquinhos amarrados
  const B = new Lote(); for (const [x, z, a, cor, d] of [[x0 + 2.6, 26, .08, 0x2f7fc2, 0xf4f4ee], [x0 + 2.4, 38, -.06, 0xf2f2ec, 0xc23a2c], [x1 - 2.6, 47, 3.05, 0xe0a526, 0x1d5a86], [x0 + 2.8, 57, .12, 0x2d8a5a, 0xf4f4ee]]) { B.dentro(matriz(x, nivel, z, a)); B.geo(new THREE.SphereGeometry(1, 14, 7, 0, 6.2832, 1.571, 1.571), matriz(0, .48, 0, 0, [.78, .72, 2.3]), cor).geo(new THREE.TorusGeometry(1, .06, 5, 22), matriz(0, .48, 0, 0, [.78, 2.3, .8], 1.571), d).geo(new THREE.CircleGeometry(.96, 18), matriz(0, .24, 0, 0, [.74, 2.2, 1], -1.571), 0x8a6a45); for (const q of [-.8, .5]) B.caixa(0, .42, q, 1.36, .06, .28, 0xb48a58); B.caixa(0, .62, 2.12, .26, .42, .22, 0x23272a); } B.dentro(null); A.add(B.malha(M.mat.pintado));
  // mata baixa na margem da roda-gigante e no fundo do canal
  const ar = [], ac = [], planta = (x, z, r) => { ar.push(matriz(x, c + r * .35, z, ale(6.28), [r, r * ale(.8, 1.05), r])); ac.push(new THREE.Color().setHSL(ale(.2, .31), ale(.1, .35), ale(.9, 1.15))); }; for (let z = 17; z < 46; z += 2.3) planta(x0 - ale(2.6, 4.2), z, ale(1.5, 2.6)); for (let i = 0; i < 9; i++) planta(ale(c0 - 1, c1 + 1), fim + ale(2.6, 8), ale(1.8, 3.2)); for (let z = 112; z < fim; z += 5) planta(c1 + 2.4, z, ale(1, 1.5));
  cena.add(espalha(M.mata.copa, M.mata.folha, ar, ac, { sombra: false }));
  return { atualiza(t) { nm.offset.set(Math.sin(t * .05) * .05, -t * .018); A.position.y = -2.2 * (M.mar ? M.mar.rec.value : 0) + Math.sin(t * .8) * .03; } };          // o rio também seca quando o mar recua
}
