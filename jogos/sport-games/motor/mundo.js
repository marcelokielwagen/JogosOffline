// Cenários ao ar livre: céu por horário, chão, morros, árvores, prédios, lojas, arquibancada e enfeites. Cada esporte monta o seu com estas peças.
import { Mat, tex, junta, onde, sorte, nuvem } from './texturas.js';
import { criaCeu } from './motor.js';
import { Torcida } from './efeitos.js';
import { coqueiro } from './cenarios.js';
export { coqueiro };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), CX = new THREE.BoxGeometry(1, 1, 1), CIL = new THREE.CylinderGeometry(1, 1, 1, 14), PI = Math.PI;
export const malha = (g, m, s = 1, r = 1) => { const o = new THREE.Mesh(g, m); o.castShadow = !!s; o.receiveShadow = !!r; return o; };
export const bloco = (x, y, z, w, h, d, c, rx, ry, rz) => [CX, onde(x, y, z, rx, ry, rz, [w, h, d]), c];
export const tubo = (a, b, r, c, seg = 10) => { const d = V().subVectors(b, a), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); return [new THREE.CylinderGeometry(r, r, 1, seg), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), q, V(1, L, 1)), c]; };
export const corV = (rug = .85, x = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rug, ...x });

const CEUS = {
  manha: { alto: '#1769d8', meio: '#62b4f6', baixo: '#dcf2ff', dir: V(.50, .62, .52), sol: '#fff0d4', f: 3.2, hemi: ['#bfe4ff', '#d8e0a8'], contra: '#cfe8ff' },
  dourada: { alto: '#2a7fe0', meio: '#86c6f2', baixo: '#fff0cf', dir: V(-.66, .48, .55), sol: '#ffe0a8', f: 3.5, hemi: ['#cfe6ff', '#f2d9a0'], contra: '#cfe0ff' },
  // beira-mar com o sol atrás da rampa: contorno dourado no corpo
  praiaTarde: { alto: '#4f86b8', meio: '#a9c3cf', baixo: '#f6dfb8', dir: V(-.62, .44, -.52), sol: '#ffd59a', f: 4.2, hemi: ['#cfdcea', '#c9a984'], contra: '#ffe2c0' },
  praiaPoente: { alto: '#6d7fa6', meio: '#e3a98a', baixo: '#ffc98a', dir: V(.60, .26, -.62), sol: '#ffae62', f: 4.4, hemi: ['#d8c8d8', '#c08a62'], contra: '#ffc79a' },
  praiaRosa: { alto: '#6a5f86', meio: '#c98a92', baixo: '#ffb58a', dir: V(-.50, .20, -.72), sol: '#ff9a68', f: 2.8, hemi: ['#c9b4cc', '#a87862'], contra: '#ffb09a' },
  rosada: { alto: '#3f7be0', meio: '#9cc3f2', baixo: '#ffd6bd', dir: V(.72, .40, .50), sol: '#ffd09a', f: 3.5, hemi: ['#e0dcff', '#f5c9a0'], contra: '#ffd9e8' },
};
export function Mundo(M, { hora = 'manha', raio = 11, nevoa = [60, 330], nuvens = .5 } = {}) {
  const h = CEUS[hora], c = new THREE.Scene(), ceu = criaCeu({ alto: h.alto, meio: h.meio, baixo: h.baixo, sol: h.dir, corSol: h.sol, nuvens }), u = ceu.userData.u; c.add(ceu); c.fog = new THREE.Fog(h.baixo, ...nevoa); u.uHdr.value = .25; M.ambiente(c, new THREE.Mesh(ceu.geometry, ceu.material), .62, .02); u.uHdr.value = 1;
  c.add(new THREE.HemisphereLight(...h.hemi, .7)); const sol = M.sol(c, h.dir, h.sol, h.f, raio), k = new THREE.DirectionalLight(h.contra, .75); k.position.set(-h.dir.x * 9, 4, h.dir.z * 8); c.add(k);
  return {
    c, ceu, sol, dir: h.dir, leve: M.movel, tempo(t) { u.uT.value = t; },
    poe(g, m, x = 0, y = 0, z = 0, ry = 0, s = 1, sombra = 1) { const o = g.isBufferGeometry ? malha(g, m, sombra, 1) : g; o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); c.add(o); return o; },
    // muitas cópias [x,y,z,giro,escala,cor?] em lotes por trecho: o que está fora da tela não é desenhado
    fila(g, m, L, { passo = 45, sombra = 1, recebe = 1 } = {}) {
      const B = new Map(), cc = new THREE.Color(); for (const l of L) { const q = Math.floor(l[0] / passo); if (!B.has(q)) B.set(q, []); B.get(q).push(l); }
      for (const b of B.values()) { const o = new THREE.InstancedMesh(g, m, b.length); b.forEach(([x, y, z, r = 0, s = 1, cor], i) => { o.setMatrixAt(i, onde(x, y, z, 0, r, 0, s)); if (cor) o.setColorAt(i, cc.set(cor)); }); o.castShadow = !!sombra; o.receiveShadow = !!recebe; o.computeBoundingSphere(); c.add(o); }
    },
  };
}
// chão grande com manchas suaves (evita parecer azulejo repetido)
export function chao(W, nome, { tam = 700, rx = 260, cor = ['#ffffff', '#dfe8c8'], y = 0, alt = null, seg = 90 } = {}) {
  const g = new THREE.PlaneGeometry(tam, tam, seg, seg); g.rotateX(-PI / 2); const p = g.attributes.position, C = new Float32Array(p.count * 3), nv = nuvem(128, 7, 4, 5), a = new THREE.Color(cor[0]), b = new THREE.Color(cor[1]), q = new THREE.Color(), m128 = v => (Math.floor(v) % 128 + 128) % 128;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), n = nv[m128(z * .7) * 128 + m128(x * .7)]; if (alt) p.setY(i, alt(x, z, n)); q.copy(a).lerp(b, Math.min(1, Math.max(0, n * 1.9 - .45))).toArray(C, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); const m = malha(g, Mat(nome, { rx, rugoso: .97, relevo: .8, vertexColors: true }), 0, 1); m.position.y = y; W.c.add(m); return m;
}
// esfera irregular (copa, pedra, arbusto)
export function bola(r, det, irr) {
  const g = new THREE.SphereGeometry(1, det * 5, det * 3 + 1), p = g.attributes.position, n = g.attributes.normal, v = V(), a = r() * 9, b = r() * 9;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + irr * (Math.sin(v.x * 4.1 + a) * Math.cos(v.y * 3.7 + b) + .6 * Math.sin(v.z * 7.3 + a * 2) * Math.cos(v.x * 6.1 + b)); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g;
}
export function arvore(r, leve, tons = ['#4f9a34', '#63b041', '#7cc650', '#3f8a30']) {
  const P = [[new THREE.CylinderGeometry(.13, .24, 2.6, 9), onde(0, 1.2, 0), '#86603c'], [new THREE.CylinderGeometry(.06, .11, 1.5, 7), onde(.35, 2.5, 0, 0, 0, -.6), '#86603c'], [new THREE.CylinderGeometry(.06, .11, 1.4, 7), onde(-.32, 2.4, .1, 0, 0, .65), '#7a5636']], n = leve ? 12 : 18;
  for (let i = 0; i < n; i++) { const a = i * 2.4, k = i / n, R = (1 - k * .75) * 1.35 * (i ? 1 : 0), y = 2.7 + k * 2.1 + r() * .25, s = .80 - k * .26 + r() * .2; P.push([bola(r, leve ? 2 : 3, .10), onde(Math.cos(a) * R, y, Math.sin(a) * R, r() * 3, r() * 6, 0, [s, s * .82, s]), k > .62 ? tons[2] : k > .3 ? tons[1] : tons[i % 2 ? 0 : 3]]); } return junta(P);
}
export function pinheiro(r, tons = ['#2f7a4c', '#3c9158', '#57ac68']) {
  const P = [[new THREE.CylinderGeometry(.10, .20, 1.6, 8), onde(0, .7, 0), '#7a5436']], n = 7;
  for (let i = 0; i < n; i++) { const k = i / n, R = 1.55 * (1 - k * .86), g = new THREE.ConeGeometry(R, 1.35, 18, 2), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), q = 1 + .16 * Math.sin(a * 9 + i * 2) * (p.getY(j) < 0 ? 1 : .3); p.setX(j, p.getX(j) * q); p.setZ(j, p.getZ(j) * q); if (p.getY(j) < -.6) p.setY(j, p.getY(j) - .14 * Math.sin(a * 9 + i * 2)); } g.computeVertexNormals(); P.push([g, onde(0, 1.5 + k * 4.6, 0, 0, r() * 6, 0), tons[Math.min(2, i / 2.6 | 0)]]); }
  return junta(P);
}
export function arbusto(r, tons = ['#4f9a34', '#6ab546', '#86cb58'], flor) {
  const P = []; for (let i = 0; i < 6; i++) { const a = i * 1.9, s = .28 + r() * .2; P.push([bola(r, 2, .12), onde(Math.cos(a) * .34 * (i ? 1 : 0), s * .7, Math.sin(a) * .34, 0, r() * 6, 0, [s * 1.2, s, s * 1.2]), tons[i % 3]]); }
  if (flor) for (let i = 0; i < 18; i++) { const a = r() * 6.28, b = r() * 1.2; P.push([new THREE.SphereGeometry(.05, 6, 5), onde(Math.cos(a) * Math.cos(b) * .62, .2 + Math.sin(b) * .42, Math.sin(a) * Math.cos(b) * .62), flor[i % flor.length]]); } return junta(P);
}
export const pedra = (r, tons = ['#b9a48c', '#a08a74']) => junta([[bola(r, 3, .16), onde(0, .34, 0, r(), r() * 6, 0, [.7, .5, .6]), tons[0]], [bola(r, 3, .2), onde(.55, .18, .25, r(), r() * 6, 0, [.34, .28, .32]), tons[1]]]);
export function cacto() { const c = '#4f9a58', C = (x, y, z, r, h, rz = 0) => [new THREE.CapsuleGeometry(r, h, 6, 12), onde(x, y, z, 0, 0, rz), c]; return junta([C(0, 1.3, 0, .24, 2.2), C(.5, 1.25, 0, .14, .5, PI / 2), C(.78, 1.7, 0, .14, .8), C(-.45, 1.6, 0, .13, .4, PI / 2), C(-.68, 1.95, 0, .13, .6), [new THREE.SphereGeometry(.13, 8, 6), onde(0, 2.72, 0), '#ff7ab0']]); }
// montanha de topo chato, em camadas de rocha (deserto)
export function mesa(r, w = 30, h = 34) {
  const g = new THREE.CylinderGeometry(w * .62, w, h, 48, 22), p = g.attributes.position, C = new Float32Array(p.count * 3), T = ['#e0935e', '#d07a48', '#ecb07a', '#c26a42', '#f2c592'].map(c => new THREE.Color(c)), a = r() * 9;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i) + h / 2, an = Math.atan2(z, x), k = y / h, q = 1 + .13 * Math.sin(an * 5 + a) + .07 * Math.sin(an * 13 + a * 2) + (k > .55 ? -.10 : .16 * (1 - k)); p.setX(i, x * q); p.setZ(i, z * q); p.setY(i, y + (k > .98 ? Math.sin(x * .3) * .5 : 0)); T[(Math.floor(k * 11 + Math.sin(an * 3) * .4) + 5) % 5].toArray(C, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
export function morros(W, { z = -190, x = 0, larg = 520, alt = 30, tons = ['#6fb15a', '#86c468', '#5a9e58'], sem = 3, n = 16 } = {}) {
  const r = sorte(sem), P = []; for (let i = 0; i < n; i++) { const g = new THREE.SphereGeometry(1, 36, 18), p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setY(j, p.getY(j) * (1 + .06 * Math.sin(p.getX(j) * 7 + i) * Math.cos(p.getZ(j) * 6))); g.computeVertexNormals(); P.push([g, onde(x + (i / (n - 1) - .5) * larg + r() * 18, -5, z + (r() - .5) * 60, 0, r() * 6, 0, [34 + r() * 34, alt * (.45 + r() * .75), 28]), tons[i % tons.length]]); }
  const m = malha(junta(P), corV(1), 0, 0); m.userData.semAO = true; W.c.add(m); return m;
}
// prédios com janelas
let janela = null;
export function predios(W, lista) {
  if (!janela) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 64); for (let i = 0; i < 4; i++) { const d = g.createLinearGradient(0, 14, 0, 52); d.addColorStop(0, ['#9fd2f2', '#b9e2f8', '#86bfe6', '#a9d8f4'][i]); d.addColorStop(1, '#4f86b4'); g.fillStyle = '#e4e8ee'; g.fillRect(i * 32 + 4, 11, 24, 44); g.fillStyle = d; g.fillRect(i * 32 + 6, 14, 20, 38); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(i * 32 + 15, 14, 1.5, 38); } g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, 61, 128, 3); janela = c; }
  const P = []; for (const [x, z, w, h, d, cor, y = 0] of lista) { const b = new THREE.BoxGeometry(w, h, d), u = b.attributes.uv; for (let i = 0; i < 24; i++) { const f = i / 4 | 0, l = f < 2 ? d : w; if (f === 2 || f === 3) u.setXY(i, .01, .99); else u.setXY(i, Math.round(u.getX(i) * l / 9 * 4) / 4, Math.round(u.getY(i) * h / 3.2)); } P.push([b, onde(x, y + h / 2, z), cor]); const k = new THREE.BoxGeometry(w * 1.03, .6, d * 1.03); k.attributes.uv.array.fill(.005); P.push([k, onde(x, y + h + .3, z), '#ffffff']); if (h > 20) { const q = new THREE.BoxGeometry(w * .3, 2.2, d * .3); q.attributes.uv.array.fill(.005); P.push([q, onde(x - w * .2, y + h + 1.6, z), cor]); } }
  const m = malha(junta(P), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, map: tex(janela) }), 0, 0); W.c.add(m); return m;
}
export function cidade(W, { x = 0, z = -150, larg = 220, n = 26, alt = 46, sem = 8, cores = ['#f4e3c8', '#e9c9ae', '#cfe0ea', '#f2d4c2', '#dfe6ee', '#f7efe0'] } = {}) { const r = sorte(sem), L = []; for (let i = 0; i < n; i++) { const k = i / (n - 1) - .5; L.push([x + k * larg + r() * 5, z - r() * 34, 9 + r() * 8, 9 + alt * Math.exp(-k * k * 11) * (.35 + r() * .65), 10 + r() * 5, cores[i % cores.length]]); } return predios(W, L); }
// placa com texto
export function placa(txt, { w = 4, h = 1, cor = '#e5322d', letra = '#ffffff', faixa = null, pos = [0, 0, 0], ry = 0 } = {}) {
  const c = document.createElement('canvas'), k = Math.min(256, 1024 / w); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'), F = t => { g.font = `900 ${t}px "Arial Black",Arial,sans-serif`; }; g.fillStyle = cor; g.fillRect(0, 0, c.width, c.height); if (faixa) { g.fillStyle = faixa; g.fillRect(0, 0, c.width, c.height * .09); g.fillRect(0, c.height * .91, c.width, c.height * .09); }
  g.fillStyle = letra; g.textAlign = 'center'; g.textBaseline = 'middle'; let t = c.height * .62; F(t); const l = g.measureText(txt).width; if (l > c.width * .9) F(t *= c.width * .9 / l); g.fillText(txt, c.width / 2, c.height * .53);
  const m = malha(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex(c), roughness: .7, side: THREE.DoubleSide })); m.position.set(...pos); m.rotation.y = ry; return m;
}
// arquibancada com torcida animada; devolve a torcida (userData.atualiza(t, animo))
export function arquibancada(W, { x = 0, z = -12, larg = 22, filas = 5, base = .6, prof = .85, sobe = .55, vazio = .08, cor = '#dfe6ee', cor2 = '#b9cedd', banco = '#e9a24a', frente = '#1f9fe0', cores } = {}) {
  const P = [], L = [], r = sorte(5); for (let f = 0; f < filas; f++) { const y = base + f * sobe, zz = z - f * prof; P.push(bloco(x, y / 2 - .02, zz, larg, y, prof, f % 2 ? cor : cor2), bloco(x, y + .03, zz + prof * .30, larg, .06, .3, banco)); for (let i = 0; i < larg / .62 - 1; i++) if (r() > vazio) L.push({ x: x - larg / 2 + .5 + i * .62 + (r() - .5) * .12, y: y + .02, z: zz + .02, r: (r() - .5) * .3 }); }
  P.push(bloco(x, base / 2 + .35, z + prof / 2 + .06, larg + .2, base + .7, .1, frente), bloco(x, base + .74, z + prof / 2 + .06, larg + .3, .08, .16, '#ffffff')); for (const s of [-1, 1]) P.push(bloco(x + s * (larg / 2 + .06), (base + filas * sobe) / 2, z - filas * prof / 2 + prof / 2, .1, base + filas * sobe, filas * prof, frente));
  W.c.add(malha(junta(P), corV(.8))); const t = Torcida(L, { leve: W.leve, ...(cores ? { cores } : {}) }, junta, onde); t.castShadow = false; W.c.add(t); return t;
}
export function tenda(a = '#ff5a3c', b = '#ffffff') {
  const P = []; for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) P.push([CIL, onde(x, 1.15, z, 0, 0, 0, [.035, 2.3, .035]), '#f4f6fa']); const q = [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]], y = 2.3, t = 3.2;
  for (let i = 0; i < 4; i++) { const g = new THREE.BufferGeometry(), A = q[i], B = q[(i + 1) % 4]; g.setAttribute('position', new THREE.Float32BufferAttribute([A[0], y, A[1], 0, t, 0, B[0], y, B[1], A[0], y, A[1], B[0], y, B[1], B[0], y - .32, B[1], A[0], y, A[1], B[0], y - .32, B[1], A[0], y - .32, A[1]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(18).fill(0), 2)); g.computeVertexNormals(); P.push([g, onde(0, 0, 0), i % 2 ? a : b]); }
  P.push(bloco(0, .75, .9, 2.4, .08, .7, '#c98f52'), bloco(0, .38, .9, 2.3, .7, .06, a)); return junta(P);
}
export const guardaSol = (a, b) => { const P = [[CIL, onde(0, 1.1, 0, 0, 0, 0, [.025, 2.3, .025]), '#ffffff']], n = 12; for (let i = 0; i < n; i++) P.push([new THREE.SphereGeometry(1.35, 4, 8, i / n * 6.2832, 6.2832 / n, 0, 1.12), onde(0, 1.35, 0, 0, 0, 0, [1, .68, 1]), i % 2 ? a : b]); return junta(P); };
export const banco = () => junta([bloco(0, .45, 0, 1.6, .07, .16, '#c98f52'), bloco(0, .45, .2, 1.6, .07, .16, '#b97f45'), bloco(0, .85, -.2, 1.6, .16, .06, '#c98f52'), bloco(0, .65, -.16, 1.6, .12, .06, '#b97f45'), bloco(-.65, .23, .05, .08, .46, .45, '#4f5b6c'), bloco(.65, .23, .05, .08, .46, .45, '#4f5b6c')]);
export const poste = () => junta([[CIL, onde(0, 2.4, 0, 0, 0, 0, [.06, 4.8, .06]), '#3f8f8a'], [CIL, onde(0, .2, 0, 0, 0, 0, [.14, .4, .14]), '#3f8f8a'], bloco(0, 4.75, 0, 1.3, .06, .06, '#3f8f8a'), [new THREE.SphereGeometry(.2, 16, 12), onde(-.6, 4.95, 0), '#fffbe8'], [new THREE.SphereGeometry(.2, 16, 12), onde(.6, 4.95, 0), '#fffbe8']]);
// bandeirinhas num fio entre dois pontos
export function bandeirinhas(W, a, b, n = 16, cai = .6, cores = ['#e5322d', '#ffd21f', '#1fa6e0', '#2fb56a', '#ff7ab0', '#ffffff']) {
  const P = [], q = i => { const k = i / n; return V().lerpVectors(a, b, k).add(V(0, -cai * 4 * k * (1 - k), 0)); }, v = V().subVectors(b, a).normalize().multiplyScalar(.15);
  for (let i = 0; i < n; i++) { P.push(tubo(q(i), q(i + 1), .008, '#ffffff', 4)); const p = q(i + .5), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([p.x - v.x, p.y, p.z - v.z, p.x, p.y - .36, p.z, p.x + v.x, p.y, p.z + v.z], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2)); g.computeVertexNormals(); P.push([g, onde(0, 0, 0), cores[i % cores.length]]); }
  const m = malha(junta(P), corV(.8, { side: THREE.DoubleSide }), 1, 0); W.c.add(m); return m;
}
// tufos de capim
export function tufo(r, tons = ['#5fae3c', '#86cc4e', '#a4dc66']) {
  const P = []; for (let i = 0; i < 9; i++) { const g = new THREE.BufferGeometry(), a = r() * 6.28, h = .12 + r() * .2, x = (r() - .5) * .22, z = (r() - .5) * .22, w = .016, c = Math.cos(a), s = Math.sin(a), q = .05 + r() * .08; g.setAttribute('position', new THREE.Float32BufferAttribute([x - c * w, 0, z - s * w, x + c * w, 0, z + s * w, x + s * q, h, z - c * q], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2)); P.push([g, onde(0, 0, 0), tons[i % 3]]); } return junta(P);
}
