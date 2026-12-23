// A tia da cocada: personagem inventada (sem o rosto de ninguém), de avental branco e blusa azul, com a bacia equilibrada na cabeça.
// Saia, rodilha, bacia e cocadas entram na mesma malha do corpo: a saia acompanha as pernas e a bacia fica presa à cabeça.
// O quarto número de `osso` diz o que pintar: 2 avental, 3 plástico, 4 cocada branca, 5 queimada, 6 rosada, 7 rodilha.
import { CADEIRA } from '../cena/mundo.js';
const PI2 = Math.PI * 2, BASE = 1.768;
// por onde passa: vem pela areia, para na frente da cadeira, contorna a roda do craque pela água e segue
export const CAMINHO = [[13, -2.5], [6, -2.7], [1.4, -3], [-1.7, -2.9], [-3.35, -1.8, 1], [-3.9, -4], [-3.9, -7.2], [-5.6, -10.3], [-12, -10.6], [-22, -9.8], [-40, -9.6]].map(([x, z, para]) => ({ x: CADEIRA.x + x, z: CADEIRA.z + z, para }));
function faixa(aneis, n, osso, fecha) {          // liga anéis de pontos; devolve posição, normal e ossos
  const p = [], I = [], os = [], N = n + 1; aneis.forEach(f => { for (let i = 0; i <= n; i++) { const q = f(i / n * PI2); p.push(...q); os.push(...osso(q)); } }); for (let r = 0; r < aneis.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * N + i, b = a + N; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); const nm = g.attributes.normal; for (let r = 0; r < aneis.length; r++) { const a = r * N, b = a + n, v = [0, 1, 2].map(k => nm.array[a * 3 + k] + nm.array[b * 3 + k]), l = Math.hypot(...v) || 1; for (const k of [a, b]) nm.setXYZ(k, v[0] / l, v[1] / l, v[2] / l); } return { p, n: Array.from(nm.array), I, os, fecha };
}
export function extras(leve) {
  const L = [], n = leve ? 20 : 44, cab = c => () => [2, 2, 0, c];
  // saia do avental: presa na bacia do corpo em cima e, mais embaixo, metade em cada perna
  const saia = q => { const d = Math.min(1, Math.max(0, (.98 - q[1]) / .34)), l = Math.min(1, Math.abs(q[0]) / .13); return [0, q[0] < 0 ? 7 : 10, .62 * d * (.25 + .75 * l), 2]; }, an = (y, rx, rz, w) => a => { const k = 1 + w * Math.sin(a * 9 + 1) + w * .6 * Math.sin(a * 5); return [Math.cos(a) * rx * k, y, Math.sin(a) * rz * k - .004]; };
  const S = [an(1.10, .150, .135, 0), an(1.05, .196, .170, 0), an(.99, .232, .180, 0), an(.91, .247, .187, .004), an(.81, .253, .194, .012), an(.70, .257, .200, .020), an(.60, .261, .205, .028), an(.555, .263, .207, .032)]; L.push(faixa(S.slice().reverse(), n, saia), faixa(S.map(f => a => { const q = f(a); return [q[0] * .975, q[1], q[2] * .975]; }), n, saia));
  // rodilha de pano entre a cabeça e a bacia
  L.push(faixa(Array.from({ length: leve ? 6 : 10 }, (_, i, m = leve ? 5 : 9) => a => { const b = -i / m * PI2, r = .070 + .026 * Math.cos(b) * (1 + .08 * Math.sin(a * 11)); return [Math.cos(a) * r, 1.748 + .024 * Math.sin(b), Math.sin(a) * r + .012]; }), n, cab(7)));
  // bacia: retângulo de cantos redondos
  const ret = (rx, rz, y) => a => { const c = Math.cos(a), s = Math.sin(a), e = .42; return [Math.sign(c) * Math.abs(c) ** e * rx, BASE + y, Math.sign(s) * Math.abs(s) ** e * rz + .012]; }, tira = (...R) => L.push(faixa(R, n, cab(3)));
  tira(ret(.001, .001, 0), ret(.165, .112, 0)); tira(ret(.165, .112, 0), ret(.180, .124, .010), ret(.196, .138, .070), ret(.207, .148, .128)); tira(ret(.207, .148, .128), ret(.225, .166, .130), ret(.227, .168, .137), ret(.222, .163, .142), ret(.202, .143, .140)); tira(ret(.202, .143, .140), ret(.192, .134, .095)); L.push(faixa([ret(.194, .136, .098), ret(.001, .001, .100)], n, cab(5)));
  // cocadas empilhadas, tortinhas
  let q = 7; const sorte = () => (q = q * 16807 % 2147483647) / 2147483647; const nc = leve ? 12 : 26;
  for (let i = 0; i < nc; i++) { const cima = i >= nc * .68, col = i % 6, lin = Math.floor(i / 6), x = cima ? (sorte() - .5) * .24 : (col - 2.5) * .062 + (sorte() - .5) * .012, z = cima ? (sorte() - .5) * .13 : (lin - 1) * .078 + (sorte() - .5) * .012, r = .030 + sorte() * .007, g = new THREE.IcosahedronGeometry(1, leve ? 0 : 1), P = g.attributes.position, ry = sorte() * 6; for (let k = 0; k < P.count; k++) { const u = P.getX(k), v = P.getY(k), w = P.getZ(k), m = 1 + .16 * Math.sin(u * 7 + i) * Math.sin(v * 9 + w * 6 + i * 2); P.setXYZ(k, x + (u * Math.cos(ry) - w * Math.sin(ry) * .8) * r * m, BASE + (cima ? .150 : .118) + v * r * .62 * m + sorte() * 0, z + .012 + (u * Math.sin(ry) + w * Math.cos(ry) * .8) * r * m); }
    g.computeVertexNormals(); const os = [], c = [4, 5, 4, 6, 4, 5][(i * 5 + (cima ? 1 : 0)) % 6]; for (let k = 0; k < P.count; k++) os.push(2, 2, 0, c); L.push({ p: Array.from(P.array), n: Array.from(g.attributes.normal.array), I: Array.from({ length: P.count }, (_, k) => k), os }); }
  return L;
}
export function junta(g, L) {          // soma as peças à malha do corpo
  const A = { position: 3, normal: 3, osso: 4, rep: 3 }, n0 = g.attributes.position.count, tot = L.reduce((s, o) => s + o.p.length / 3, n0), S = {}; for (const k in A) { S[k] = new Float32Array(tot * A[k]); S[k].set(g.attributes[k].array); } const I = Array.from(g.index.array); let b = n0;
  for (const o of L) { S.position.set(o.p, b * 3); S.rep.set(o.p, b * 3); S.normal.set(o.n, b * 3); S.osso.set(o.os, b * 4); for (const i of o.I) I.push(i + b); b += o.p.length / 3; }
  const r = new THREE.BufferGeometry(); for (const k in A) r.setAttribute(k, new THREE.BufferAttribute(S[k], A[k])); r.setIndex(I); return r;
}
// cartaz colado na frente e atrás da bacia
export function cartaz(cena) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#f6b52c'; x.beginPath(); x.roundRect(4, 4, 248, 152, 22); x.fill(); x.lineWidth = 7; x.strokeStyle = '#b8261f'; x.stroke();
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI2; x.fillStyle = '#ffd873'; x.beginPath(); x.moveTo(128, 56); x.arc(128, 56, 70, a, a + .17); x.fill(); } x.fillStyle = '#5a3218'; x.beginPath(); x.arc(128, 54, 37, 0, PI2); x.fill(); x.fillStyle = '#fffaf0'; x.beginPath(); x.ellipse(128, 50, 29, 24, 0, 0, PI2); x.fill(); x.fillStyle = '#e6eef0'; x.beginPath(); x.ellipse(128, 54, 20, 15, 0, 0, PI2); x.fill();
  x.textAlign = 'center'; x.fillStyle = '#b8261f'; x.font = '900 45px "Segoe UI",Arial,sans-serif'; x.fillText('COCADA', 128, 126, 216); x.fillStyle = '#5a3218'; x.font = '700 21px "Segoe UI",Arial,sans-serif'; x.fillText('da tia', 128, 148);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const a = new THREE.PlaneGeometry(.150, .094), g = new THREE.BufferGeometry(), p = [], n = [], u = [], I = []; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const px = a.attributes.position.getX(i), py = a.attributes.position.getY(i); p.push(px * s, BASE + .066 + py, .012 + s * (.1405 + py * .17)); n.push(0, -.17, s); u.push(a.attributes.uv.getX(i), a.attributes.uv.getY(i)); } for (const b of [0, 4]) for (const i of a.index.array) I.push(i + b);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); m.matrixAutoUpdate = false; m.frustumCulled = false; m.receiveShadow = true; cena.add(m); return m;
}
