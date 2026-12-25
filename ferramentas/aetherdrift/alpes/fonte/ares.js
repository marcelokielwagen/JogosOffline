/* =====================================================================
   ARES — térmicas (colunas de ar quente que sobem), as águias que giram
   dentro delas e a biruta da rampa de decolagem.
   ===================================================================== */
const TERMICAS = [[600, 10], [40, 95], [-820, 60], [-1250, -110]].map(([z, u]) => ({ x: VX(z) + u, z, r: 58, forca: 5.4, teto: NIVEL(z) + 640 }));
let termicaFora = null;   // depois de chegar ao alto, só volta a pegar a mesma coluna quem sair dela
function termicaEm(p) {
  if (termicaFora) { if (Math.hypot(p.x - termicaFora.x, p.z - termicaFora.z) > termicaFora.r * 1.8 || p.y < termicaFora.teto - 220) termicaFora = null; else return null; }
  for (const T of TERMICAS) if (Math.hypot(p.x - T.x, p.z - T.z) < T.r) { if (p.y > T.teto) { termicaFora = T; return null; } return { x: T.x, z: T.z, r: T.r, forca: T.forca * (0.25 + 0.75 * suave(T.teto, T.teto - 110, p.y)) }; }
  return null;
}
function criarAguias(raiz) {
  // corpo fuselado, cauda em leque e asas largas, com as pontas abertas e viradas para cima
  const P = [], C = [], tri = (c, ...v) => { for (const q of v) { P.push(...q); C.push(...c); } }, esc = [0.045, 0.03, 0.02], med = [0.10, 0.07, 0.045], ouro = [0.26, 0.16, 0.07];
  const an = [[-0.52, 0.02, 0.012], [-0.42, 0.055, 0.03], [-0.2, 0.09, 0.0], [0.1, 0.085, -0.01], [0.34, 0.03, 0]], N = 7;
  for (let k = 0; k < an.length - 1; k++) for (let i = 0; i < N; i++) { const f = (q, j) => { const [z, r, y] = an[q], a = j / N * TAU; return [Math.cos(a) * r, y + Math.sin(a) * r, z]; }, c = k < 1 ? ouro : esc; tri(c, f(k, i), f(k + 1, i), f(k, i + 1)); tri(c, f(k, i + 1), f(k + 1, i), f(k + 1, i + 1)); }
  tri(med, [0, 0, 0.25], [-0.17, 0, 0.62], [0, 0, 0.66]); tri(med, [0, 0, 0.25], [0, 0, 0.66], [0.17, 0, 0.62]);
  for (const l of [-1, 1]) {
    const q = [[0.06, 0.02, -0.24, 0.2], [0.42, 0.10, -0.33, 0.17], [0.8, 0.13, -0.27, 0.16]].map(([x, y, a, b]) => [[l * x, y, a], [l * x, y, b]]);
    for (let k = 0; k < 2; k++) { const [a, b] = q[k], [c, d] = q[k + 1], m = (p, r) => p.map((v, i) => (v * 0.45 + r[i] * 0.55)); tri(esc, a, m(a, b), c, c, m(a, b), m(c, d)); tri(med, m(a, b), b, m(c, d), m(c, d), b, d); }
    for (let k = 0; k < 5; k++) { const z0 = -0.27 + k * 0.086, x1 = 1.2 - k * 0.055, z1 = -0.36 + k * 0.15; tri(esc, [l * 0.8, 0.13, z0], [l * 0.8, 0.13, z0 + 0.086], [l * x1, 0.23 - k * 0.012, z1]); }   // penas da ponta
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  semear(321); const L = []; for (const T of TERMICAS) for (let k = 0; k < 2; k++) L.push({ T, h: entre(170, 560), r: entre(20, 34), f: rnd() * TAU, v: entre(0.27, 0.36), e: entre(1.15, 1.45) });
  const im = new THREE.InstancedMesh(g, comNeblina(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), L.length); im.frustumCulled = false; raiz.add(im);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3();
  im.userData.passar = tempo => { L.forEach((a, i) => { const t = tempo * a.v + a.f, r = a.r + 4 * Math.sin(tempo * 0.11 + a.f); p.set(a.T.x + Math.cos(t) * r, NIVEL(a.T.z) + a.h + 26 * Math.sin(tempo * 0.05 + a.f * 2), a.T.z + Math.sin(t) * r); im.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(0.04, Math.atan2(Math.sin(t), -Math.cos(t)), -0.42 + 0.06 * Math.sin(tempo * 0.7 + a.f))), s.setScalar(a.e))); }); im.instanceMatrix.needsUpdate = true; };
  return im;
}
function criarBiruta(raiz) {
  const a = 34, b = 11, x = RAMPA.x - RAMPA.dx * a + RAMPA.dz * b, z = RAMPA.zE - RAMPA.dz * a - RAMPA.dx * b, g = new THREE.Group(); g.position.set(x, piso(x, z), z); raiz.add(g);
  const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 5.2, 8), comNeblina(new THREE.MeshLambertMaterial({ color: '#d8d5cc' }))); mastro.position.y = 2.6; mastro.castShadow = true; g.add(mastro);
  const geo = new THREE.CylinderGeometry(0.17, 0.36, 2.3, 14, 25, true); geo.rotateX(Math.PI / 2); geo.translate(0, 0, 1.2); const n = geo.attributes.position, cor = []; for (let i = 0; i < n.count; i++) { const on = Math.floor((n.getZ(i) - 0.04) / 0.47) % 2 ? [0.92, 0.9, 0.85] : [0.88, 0.2, 0.05]; cor.push(...on); } geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  const mt = comNeblina(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })), antes = mt.onBeforeCompile; mt.customProgramCacheKey = () => 'biruta';
  mt.onBeforeCompile = sh => { antes(sh); if (!sh.vertexShader.includes('uniform float uTempo;')) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTempo;'); sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; { float k = position.z / 2.3; transformed.y -= k * k * .55 - sin(uTempo * 5. - position.z * 3.) * .09 * k; transformed.x += sin(uTempo * 3.7 - position.z * 2.6) * .14 * k; }'); };
  const pano = new THREE.Mesh(geo, mt); pano.position.y = 5.05; pano.castShadow = true; g.add(pano);
  g.userData.passar = tempo => { pano.rotation.y = RAMPA.yaw + 0.25 * Math.sin(tempo * 0.31) + 0.12 * Math.sin(tempo * 0.83); }; return g;   // o vento vem de frente: a biruta aponta para trás
}
