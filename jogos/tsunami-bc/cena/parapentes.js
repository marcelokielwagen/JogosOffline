// Parapentes: vários, pequenos, voando devagar sobre o morro atrás da roda-gigante. Cada um faz um oito na frente da encosta, inclinando nas curvas.
import { copias, matriz, Lote } from './lote.js';
const NX = 18; export const PERFIL = [[-.32, .02], [-.27, .20], [-.10, .30], [.15, .24], [.42, .12], [.68, 0], [.35, -.02], [0, -.03], [-.24, -.05]]; const NP = PERFIL.length, ESC = 1.55;
// ponto da vela: u = -1..1 de ponta a ponta
export const ponto = (u, cz, cy) => { const f = u * 1.12, corda = 2.7 * (1 - .5 * u ** 4); return [Math.sin(f) * 6.1, 1.6 + Math.cos(f) * 5.4 + cy * corda, cz * corda]; };
function asa(brancos) {          // vela em gomos ; brancos = 1 devolve só os gomos brancos, 0 os coloridos (a cor vem da cópia)
  const p = [], c = [], I = []; for (let i = 0; i < NX; i++) { const m = Math.abs((i + .5) / NX * 2 - 1), k = m < .3 || m > .9 ? 1 : .82, br = m > .5 && m < .74 ? 1 : 0; if (br !== brancos) continue; const o = p.length / 3; for (const q of [i, i + 1]) for (const [z, y] of PERFIL) { p.push(...ponto(q / NX * 2 - 1, z, y)); c.push(k, k, k); } for (let j = 0; j < NP; j++) { const a = o + j, b = o + (j + 1) % NP; I.push(a, b, a + NP, b, b + NP, a + NP); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function gente() { const L = new Lote(), esc = 0x20242a; for (const u of [-.9, -.62, -.34, .34, .62, .9]) for (const z of [-.2, .28]) L.tubo([Math.sign(u) * .22, .25, 0], ponto(u, z, -.03), .018, 0x4b5258, 3);
  L.geo(new THREE.SphereGeometry(.19, 10, 8), matriz(0, .42, -.02), 0xf0b429).tubo([0, -.28, .10], [0, .22, 0], .20, 0xc8402a, 8).caixa(0, -.38, .16, .5, .5, .62, esc, 0, .3); for (const s of [-1, 1]) L.tubo([s * .12, -.36, 0], [s * .13, -.30, -.56], .08, esc, 6).tubo([s * .13, -.30, -.56], [s * .13, -.72, -.70], .065, esc, 6).tubo([s * .2, .16, 0], [s * .36, .62, -.12], .05, 0xc8402a, 5); return L.geometria(); }
// [x, y, z do meio do oito, largura, fundo, fase, cor]
const VOOS = [[-352, 118, -96, 62, 26, 0, 0xff5a1f], [-398, 146, -30, 70, 30, 1.9, 0xffd21f], [-344, 98, 24, 46, 22, 3.4, 0xe0304a], [-452, 172, -120, 84, 34, 4.6, 0x35b36b], [-420, 128, 70, 60, 26, 5.6, 0xff8fb0], [-374, 162, 10, 58, 24, 2.7, 0x2f8fe6], [-318, 84, -150, 40, 20, 1.1, 0xb05ae0]];
export function criarParapentes(cena, Q) {
  const N = VOOS.length, nada = VOOS.map(() => matriz(0, -90, 0)), op = { sombra: false }, mv = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .75, emissive: 0x222222 }), vela = copias(asa(0), mv, nada, VOOS.map(v => v[6]), op), branca = copias(asa(1), mv, nada, VOOS.map(() => 0xffffff), op), pil = copias(gente(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), nada, null, op); const T = [vela, branca, pil]; for (const m of T) { m.frustumCulled = false; cena.add(m); }
  const A = { VOOS, L: VOOS.map(() => [0, 0, 0]) }, em = (v, a) => [v[0] + Math.sin(a) * v[4], v[1] + Math.sin(a * .7 + v[5]) * 7, v[2] + Math.sin(a * 2) * .5 * v[3] * .6 + Math.cos(a) * v[3]];
  A.atualiza = t => { for (let i = 0; i < N; i++) { const v = VOOS[i], w = 7.5 / v[3], a = t * w + v[5], P = em(v, a), F = em(v, a + .05), G = em(v, a + .25), h = (p, q) => Math.atan2(-(q[0] - p[0]), -(q[2] - p[2])), yaw = h(P, F); let g = h(F, G) - yaw; g = Math.atan2(Math.sin(g), Math.cos(g)); const m = matriz(...P, yaw, ESC, Math.sin(t * .6 + i) * .03, Math.max(-.5, Math.min(.5, g * 1.5)) + Math.sin(t * .8 + i * 2) * .04); A.L[i] = P; for (const q of T) q.setMatrixAt(i, m); } for (const q of T) q.instanceMatrix.needsUpdate = true; };
  A.atualiza(0); return A;
}
