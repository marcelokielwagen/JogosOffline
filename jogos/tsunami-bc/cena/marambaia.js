// Hotel Marambaia: o último prédio antes da roda-gigante, redondo e branco, com letreiro no alto, bandeiras e piscina. E o bar de caipirinha no térreo do Azul Infinito.
import { ALT, Z, ale, semente } from './mundo.js';
import { Lote, matriz } from './lote.js';
import * as T from './texturas.js';
export const HOTEL = { x: -226, z: 135, r: 19 };
const BR = 0xf4f3ee, CINZA = 0xd9dbd8;
export function criarMarambaia(cena, Q, M) {
  const { x: X, z: W, r: R } = HOTEL, base = ALT.calcada, P = new Lote(), V = new Lote(), N = Q.movel ? 56 : 96, C = matriz(X, base, W); P.dentro(C); V.dentro(C);
  const anel = (r0, r1, y0, y1, cor) => { const g = new THREE.LatheGeometry([[r0, y0], [r1, y0], [r1, y0], [r1, y1], [r1, y1], [r0, y1], [r0, y1], [r0, y0]].map(p => new THREE.Vector2(...p)), N); const n = g.attributes.normal, p = g.attributes.position, m = 8; for (let i = 0; i < p.count; i++) { const k = i % m >> 1, a = Math.atan2(p.getX(i), p.getZ(i)); k === 0 ? n.setXYZ(i, 0, -1, 0) : k === 2 ? n.setXYZ(i, 0, 1, 0) : n.setXYZ(i, Math.sin(a) * (k === 1 ? 1 : -1), 0, Math.cos(a) * (k === 1 ? 1 : -1)); } P.geo(g, null, cor); };
  const raio = (a, r, y, sx, sy, sz, cor, L = P) => L.caixa(Math.sin(a) * r, y, Math.cos(a) * r, sx, sy, sz, cor, a);
  // piso, piscina e jardim
  P.caixa(0, -.1, -10, 46, .2, 46, 0xcdc6ba).caixa(0, .12, -26.5, 40, .3, 10.4, 0xe9e4d8).caixa(1, .28, -26.6, 19, .06, 5.4, 0xf6f4ee); V.caixa(1, .30, -26.6, 18, .06, 4.6, 0x2fb4cc);
  for (const [px, pz, lx, lz] of [[0, -31.4, 40, .5], [-20, -26.5, .5, 10], [20, -26.5, .5, 10]]) P.caixa(px, .55, pz, lx, .75, lz, 0x3b7434);
  for (let i = 0; i < 9; i++) { const x = -15 + i * 3.1; if (Math.abs(x - 1) < 0) continue; P.caixa(x, .62, -22.4, .75, .12, 1.7, 0xffffff).caixa(x, .85, -21.4, .75, .12, .8, 0xffffff, 0, .7).caixa(x, .42, -22.4, .6, .3, 1.4, 0xb9b3a6); if (i % 3 === 1) P.tubo([x + 1.4, .3, -22.4], [x + 1.4, 2.7, -22.4], .04, 0xffffff, 6).geo(new THREE.ConeGeometry(1.5, .55, 10), matriz(x + 1.4, 2.75, -22.4), i % 2 ? 0x1f6fc0 : 0xf2b01e); }
  // térreo largo, de vidro, com pilares
  P.caixa(0, 4.55, -4, 42, 1.3, 36, BR).caixa(0, 2, 13.8, 42, 4, .5, CINZA); for (const k of [-1, 1]) P.caixa(k * 20.8, 2, 0, .4, 4, 28, BR); V.caixa(0, 2, -17.5, 40, 3.9, .1, 0x2c4650); P.caixa(0, 2, -10, 40, 3.8, .2, 0xb79a72);
  for (let i = 0; i <= 10; i++) { const x = -20 + i * 4; P.tubo([x, 0, -21.4], [x, 4, -21.4], .22, 0xffffff, 12); P.caixa(x, 2, -17.55, .09, 3.9, .16, 0x3a4246); } P.caixa(0, 3, -17.55, 40, .08, .14, 0x3a4246).caixa(0, .1, -17.6, 40, .2, .2, 0x3a4246);
  // quatro andares redondos: faixa branca, sacada funda, divisórias em cunha, portas de vidro com cortina
  semente(411); const y0 = 5.2, pe = 3.25, nq = 30; anel(0, R - .1, y0 - .1, y0 + .05, CINZA);
  for (let k = 0; k < 4; k++) { const y = y0 + k * pe, r = R + (k === 3 ? .5 : 0); anel(R - .28, R, y, y + 1.15, BR); anel(0, R - .2, y + pe - .18, y + pe, 0xe9e8e3);
    for (let i = 0; i < nq; i++) { const a = i / nq * 6.2832, b = a + 3.1416 / nq; if (Math.cos(a) > .75) continue; raio(a, R - 1.5, y + 1.6, .16, pe - .1, 2.9, BR); raio(b, R - 2.9, y + 1.5, 3.6, 2.9, .12, ale() < .16 ? 0x7f6b52 : 0x21343c, V); const cort = ale(); if (cort < .7) raio(b + (cort < .35 ? .07 : -.07), R - 2.82, y + 1.45, 1.1, 2.6, .05, 0xeee6d6); for (const q of [-.075, 0, .075]) raio(b + q, R - 2.8, y + 1.5, .07, 2.9, .1, 0xf1f1ee); if (ale() < .4) { raio(b + .04, R - 1.2, y + .45, .5, .8, .5, 0xb58a55); raio(b - .05, R - 1.2, y + .45, .5, .8, .5, 0xb58a55); } } }
  const yt = y0 + 4 * pe; anel(R - .4, R + .15, yt, yt + 1.5, BR); anel(0, R - .3, yt + .1, yt + .3, 0xc9c8c2); anel(0, R - 6, yt + .2, yt + 4.4, 0xeceae4); anel(0, R - 5.4, yt + 4.4, yt + 4.8, BR);
  for (let i = 0; i < nq; i++) { const a = i / nq * 6.2832; raio(a, R - 2.2, yt + 1.5, .18, 2.6, 4.2, BR); }          // divisórias da cobertura
  P.caixa(3, yt + 6.2, 4, 7, 3.2, 6, BR);
  cena.add(P.malha(M.mat.pintado), V.malha(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08, metalness: .35, envMapIntensity: 1.5 }), { sombra: false }));
  // letreiro em arco: camadas do mesmo desenho dão espessura às letras
  { const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 250px "Segoe UI",Arial,sans-serif'; x.letterSpacing = '34px'; x.fillText('MARAMBAIA', 1040, 138, 1990); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const ab = 1.72, meio = Math.PI - .42, h = 3.5;
    for (let i = 0; i < 4; i++) { const g = new THREE.CylinderGeometry(R - 1 + i * .1, R - 1 + i * .1, h, 48, 1, true, meio - ab / 2, ab), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ alphaMap: t, alphaTest: .5, color: i === 3 ? 0xe9edf0 : 0x8b959c, roughness: .4, metalness: .3, side: THREE.DoubleSide, emissive: i === 3 ? 0x555a5e : 0 })); m.position.set(X, base + yt + 1.6 + h / 2 + .7, W); m.matrixAutoUpdate = false; m.updateMatrix(); m.castShadow = i === 3; cena.add(m); }
    const S = new Lote(); S.dentro(C); for (let i = 0; i < 18; i++) raio(meio - ab / 2 + ab * (i + .5) / 18, R - 1.2, yt + 1.9, .09, 1.6, .09, 0x8b959c, S); cena.add(S.malha(M.mat.pintado)); }
  // bandeiras na entrada
  { const B = new Lote(), mastro = new Lote(); const F = [[0x1f8f3f, 0xf6d21b, 0x1f8f3f], [0xd42a2a, 0xffffff, 0x1f4fb0], [0x6fb4e8, 0xffffff, 0x6fb4e8], [0xffffff, 0x3a78c8, 0xffffff], [0xffffff, 0xffffff, 0xd42a2a], [0x1c3f94, 0xf4f4f4, 0x1c3f94]];
    F.forEach((f, i) => { const x = X + 6 + i * 2.4, z = W - 32.6; mastro.tubo([x, base, z], [x, base + 7.2, z], .045, 0xe8eaec, 8).geo(new THREE.SphereGeometry(.09, 8, 6), matriz(x, base + 7.25, z), 0xe2c04a); for (let k = 0; k < 3; k++) { const g = new THREE.PlaneGeometry(1.7, .37, 8, 1), p = g.attributes.position; for (let q = 0; q < p.count; q++) { const u = p.getX(q) + .85; p.setZ(q, Math.sin(u * 4 + i) * .14 * u); p.setY(q, p.getY(q) - u * u * .07); } g.computeVertexNormals(); B.geo(g, matriz(x + .87, base + 6.8 - k * .37, z), f[k]); } });
    cena.add(mastro.malha(M.mat.pintado), B.malha(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .85 }))); }
}
// ---------- bar ----------
export const BAR = { x0: -110.2, x1: -103.5 };
// o que o bar vende: preço, quanto cada gole deixa tonto e as cores do copo
export const BEBIDAS = [
  { nome: 'Caipirinha', preco: 20, forca: .15, cor: 0xd5e0a0, casca: 0x3f8f2c, polpa: 0xcfe59a },
  { nome: 'Caipifruta', preco: 25, forca: .09, cor: 0xe2405c, casca: 0xf08a1d, polpa: 0xffc24a },
  { nome: 'Capeta', preco: 30, forca: .24, cor: 0xb98249, casca: 0xd3303a, polpa: 0xf3a0a0 }];
export function criarBar(cena, Q, M) {
  // avenida.js não planta árvore na frente do bar
  const { x0, x1 } = BAR, cx = (x0 + x1) / 2, w = x1 - x0, z = Z.predios, b = ALT.calcada, P = new Lote(), D = new Lote(), mad = 0x8a5a30, esc = 0x5a3719; semente(503);
  P.caixa(cx, b + .05, z + 2.5, w, .08, 5, 0x7b5a3c).caixa(cx, b + 1.6, z + 5, w, 3.2, .12, 0x1c6f73).caixa(x0, b + 1.6, z + 2.5, .14, 3.2, 5, 0x1c6f73).caixa(x1, b + 1.6, z + 2.5, .14, 3.2, 5, 0x1c6f73).caixa(cx, b + 3.2, z + 2.5, w, .12, 5, 0xd9c7a2);
  // balcão de ripas, tampo e bancos
  for (let i = 0, n = 26; i < n; i++) P.caixa(x0 + (i + .5) * w / n, b + .52, z + .72, w / n - .02, 1.04, .1, i % 3 ? mad : 0x9c6a3a); P.caixa(cx, b + 1.09, z + .92, w, .09, .85, esc); for (let i = 0; i < 5; i++) { const x = x0 + .9 + i * 1.25; P.tubo([x, b, z - .2], [x, b + .72, z - .2], .035, 0x3a3f42, 8).tubo([x, b + .72, z - .2], [x, b + .79, z - .2], .19, [0xe0562f, 0xf2b01e, 0x16896b, 0x1f6fc0, 0xd34f8a][i], 16).tubo([x, b, z - .2], [x, b + .03, z - .2], .2, 0x3a3f42, 14); }
  // prateleiras com garrafas e frutas
  const garrafa = (x, y, zz, cor, k = 1) => D.tubo([x, y, zz], [x, y + .2 * k, zz], .04, cor, 8).tubo([x, y + .2 * k, zz], [x, y + .25 * k, zz], .04, cor, 8, .015).tubo([x, y + .25 * k, zz], [x, y + .33 * k, zz], .015, cor, 6);
  const LIC = [0xc7e4d2, 0x7a3d14, 0xd9a441, 0x2f7d45, 0xf0f2ee, 0xb9322b, 0x3b6fc4]; for (let k = 0; k < 3; k++) { P.caixa(cx, b + 1.25 + k * .55, z + 4.78, w - .4, .05, .32, mad); for (let i = 0; i < (Q.movel ? 20 : 34); i++) garrafa(x0 + .4 + i * (w - .8) / (Q.movel ? 20 : 34), b + 1.28 + k * .55, z + 4.76 + ale(-.05, .05), LIC[ale(7) | 0], ale(.85, 1.2)); }
  const FR = [0xf08a1d, 0xf6d23a, 0x7bbf3a, 0xd3303a, 0x6fae2e]; for (let c = 0; c < 4; c++) { const x = x0 + 1 + c * 1.55; P.tubo([x, b + 1.13, z + .95], [x, b + 1.2, z + .95], .15, 0xcaa06a, 14, .22); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i < 6 ? .11 : .05; D.geo(new THREE.IcosahedronGeometry(.055, 1), matriz(x + Math.cos(a) * r, b + 1.23 + (i < 6 ? 0 : .07), z + .95 + Math.sin(a) * r), FR[(c + (c === 3 ? i : 0)) % 5]); } }
  // copos coloridos pendurados em cordinhas, na boca do bar
  const CO = [0xff4f6d, 0xffb21e, 0x35d07f, 0x2fa8ff, 0xb45cff, 0xff7a2a, 0xf6ec3a, 0x20d6d2], copo = new Lote(); P.caixa(cx, b + 3.05, z - .55, w + .3, .12, .12, esc).caixa(cx, b + 3.05, z + .12, w, .1, .1, esc);
  for (let f = 0; f < 2; f++) for (let i = 0, n = 15; i < n; i++) { const x = x0 + .3 + (i + f * .5) * (w - .6) / n, y = b + 2.5 + .17 * Math.sin(i * 2.3 + f) + f * .06, zz = z - .55 + f * .67, cor = CO[(i * 3 + f * 5) % 8]; P.tubo([x, y + .15, zz], [x, b + 3, zz], .006, 0xe9e2cf, 4); copo.geo(new THREE.CylinderGeometry(.075, .052, .19, 14, 1, true), matriz(x, y, zz, 0, 1, .08 * Math.sin(i), .1 * Math.cos(i * 1.7)), cor).geo(new THREE.CylinderGeometry(.062, .052, .1, 12), matriz(x, y - .04, zz, 0, 1, .08 * Math.sin(i), .1 * Math.cos(i * 1.7)), new THREE.Color(cor).multiplyScalar(.75)).tubo([x + .02, y - .05, zz], [x + .06, y + .2, zz], .007, 0xffffff, 5); copo.geo(new THREE.CylinderGeometry(.045, .045, .012, 14), matriz(x - .07, y + .09, zz, 0, 1, 1.57), i % 2 ? 0x9bd14a : 0xffa62b); }
  // copos cheios no balcão e cobertura de palha
  for (let i = 0; i < 6; i++) copo.geo(new THREE.CylinderGeometry(.045, .036, .13, 12), matriz(x0 + 1.75 + i * .82, b + 1.2, z + .72), CO[(i * 5 + 1) % 8]);
  for (let i = 0, n = Q.movel ? 60 : 110; i < n; i++) { const x = x0 - .2 + (i + .5) * (w + .4) / n; P.caixa(x, b + 3.32 - ale(.05), z - .62, (w + .4) / n * 1.15, .42 + ale(.14), .05, [0xc9a55c, 0xb8924a, 0xd8b872][ale(3) | 0], 0, -.5, ale(-.06, .06)); }
  // placa pintada à mão
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#5a3719'; q.fillRect(0, 0, 1024, 256); for (let i = 0; i < 5; i++) { q.fillStyle = i % 2 ? '#6b431f' : '#7a4e26'; q.fillRect(6, 6 + i * 49, 1012, 46); } q.strokeStyle = '#f2b01e'; q.lineWidth = 7; q.strokeRect(12, 12, 1000, 232); q.textAlign = 'center'; q.textBaseline = 'middle'; const L = (t, x, y, cor, f, l) => { q.font = f; q.lineWidth = 9; q.lineJoin = 'round'; q.strokeStyle = '#2a1608'; q.strokeText(t, x, y, l); q.fillStyle = cor; q.fillText(t, x, y, l); };
  L('Temos', 205, 78, '#fff6df', 'italic 700 78px Georgia,serif', 300); L('CAPETA', 640, 78, '#ff5a3c', '900 104px "Segoe UI",Arial,sans-serif', 560); L('CAIPIFRUTA', 275, 180, '#ffd23c', '900 78px "Segoe UI",Arial,sans-serif', 450); L('CAIPIRINHA', 750, 180, '#8fe05a', '900 78px "Segoe UI",Arial,sans-serif', 450);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const pl = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshStandardMaterial({ map: t, roughness: .7, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .3 })); pl.position.set(cx, b + 4.35, z - .72); pl.rotation.y = Math.PI; pl.rotation.x = 0; cena.add(pl); P.caixa(cx, b + 4.35, z - .66, 6.5, 1.7, .08, esc);
  // lâmpadas de festa
  for (let i = 0; i < 12; i++) copo.geo(new THREE.SphereGeometry(.045, 8, 6), matriz(x0 + .25 + i * (w - .5) / 11, b + 3.46 + .06 * Math.sin(i * 1.6), z - .8), 0xffe9a8);
  cena.add(P.malha(M.mat.pintado), D.malha(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .18, metalness: .05, envMapIntensity: 1.2 }), { sombra: false }), copo.malha(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .22, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: .0, envMapIntensity: 1.2 }), { sombra: false }));
  M.colisores.push({ x0: x0, x1: x1, z0: z - .1, z1: z + 1 });
}
