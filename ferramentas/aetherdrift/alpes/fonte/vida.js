/* =====================================================================
   VIDA — vacas malhadas e pardas, ovelhas, cavalos, cães e galinhas, e
   as pessoas: moradores na rua, quem espera o trem, caminhantes nas
   trilhas, piquenique, quem trabalha no feno e quem assiste à decolagem.
   ===================================================================== */
// ---------- bichos: tubos ovais ao longo de uma linha; a cabeça abaixa para pastar e o rabo balança ----------
class Bicho {
  constructor(ns = 9) { this.P = []; this.N = []; this.C = []; this.I = []; this.ns = ns; }
  // pontos: [x, y, z, raio de lado, raio de altura] · parte: 0 corpo, 1 cabeça, 2 rabo, 3 perna · tinta: 0 pelo, 1 escuro, 2 focinho, 3 chifre, 4 branco
  tubo(pts, parte, tinta = 0) {
    const n = this.ns, o = this.P.length / 3, m = pts.length;
    pts.forEach(([x, y, z, rx, ry], k) => {
      const a = pts[Math.max(k - 1, 0)], b = pts[Math.min(k + 1, m - 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, t = d.map(v => v / l), u = Math.abs(t[1]) > 0.96 ? [1, 0, 0] : (() => { const q = Math.hypot(t[2], t[0]); return [t[2] / q, 0, -t[0] / q]; })(), w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], dr = (b[3] + b[4] - a[3] - a[4]) / 2 / l;
      for (let i = 0; i <= n; i++) { const c = Math.cos(i / n * TAU), s = Math.sin(i / n * TAU), v = [0, 1, 2].map(j => u[j] * c * rx + w[j] * s * ry), q = [0, 1, 2].map(j => u[j] * c / Math.max(rx, 0.01) + w[j] * s / Math.max(ry, 0.01)), ql = Math.hypot(...q) || 1; this.P.push(x + v[0], y + v[1], z + v[2]); this.N.push(...q.map((e, j) => e / ql - t[j] * dr)); this.C.push(parte, tinta); }
    });
    for (let k = 0; k < m - 1; k++) for (let i = 0; i < n; i++) { const a = o + k * (n + 1) + i, b = a + n + 1; this.I.push(a, a + 1, b, a + 1, b + 1, b); } return this;
  }
  fim() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(this.C, 2)); g.setIndex(this.I); return g; }
}
const pernas = (B, dx, zf, zt, h, r, tinta) => { for (const l of [-1, 1]) for (const z of [zf, zt]) { const t = z < 0; B.tubo([[l * dx * 0.8, h * 1.12, z, r * 1.9, r * (t ? 3 : 2.2)], [l * dx, h * 0.78, z + (t ? 0.02 : 0), r * 1.35, r * (t ? 2.1 : 1.6)], [l * dx, h * 0.5, z + (t ? -0.05 : 0.01), r, r * 1.15], [l * dx, h * 0.24, z + (t ? -0.03 : 0), r * 0.72, r * 0.8], [l * dx, h * 0.09, z, r * 0.85, r * 0.95]], 3, tinta).tubo([[l * dx, h * 0.09, z, r * 0.9, r], [l * dx, 0, z + 0.02, r * 1.05, r * 1.25], [l * dx, -0.02, z + 0.02, 0.01, 0.01]], 3, 1); } };
function geoVaca() {
  const B = new Bicho(); B.tubo([[0, 1.2, -1.02, 0.02, 0.02], [0, 1.2, -1.0, 0.2, 0.2], [0, 1.14, -0.85, 0.33, 0.33], [0, 1.08, -0.5, 0.39, 0.41], [0, 1.02, -0.05, 0.44, 0.45], [0, 1.03, 0.35, 0.40, 0.44], [0, 1.1, 0.68, 0.31, 0.38], [0, 1.18, 0.85, 0.2, 0.27], [0, 1.2, 0.92, 0.05, 0.05]], 0);
  B.tubo([[0, 1.16, 0.66, 0.2, 0.31], [0, 1.28, 0.95, 0.15, 0.24], [0, 1.42, 1.18, 0.13, 0.17]], 1).tubo([[0, 1.5, 1.1, 0.02, 0.02], [0, 1.5, 1.13, 0.12, 0.13], [0, 1.46, 1.27, 0.125, 0.135], [0, 1.37, 1.45, 0.095, 0.1], [0, 1.29, 1.6, 0.085, 0.085]], 1, 4).tubo([[0, 1.3, 1.58, 0.088, 0.088], [0, 1.25, 1.68, 0.09, 0.075], [0, 1.23, 1.71, 0.02, 0.02]], 1, 2);
  for (const l of [-1, 1]) B.tubo([[l * 0.1, 1.53, 1.16, 0.03, 0.02], [l * 0.22, 1.52, 1.14, 0.055, 0.025], [l * 0.33, 1.47, 1.13, 0.01, 0.01]], 1).tubo([[l * 0.07, 1.6, 1.15, 0.026, 0.026], [l * 0.17, 1.68, 1.16, 0.02, 0.02], [l * 0.2, 1.78, 1.2, 0.004, 0.004]], 1, 3).tubo([[l * 0.1, 1.47, 1.3, 0.022, 0.02], [l * 0.125, 1.47, 1.31, 0.01, 0.01]], 1, 1);
  B.tubo([[0, 1.0, 1.0, 0.16, 0.025], [0, 1.02, 1.03, 0.16, 0.025]], 1, 1).tubo([[0, 1.03, 1.0, 0.03, 0.03], [0, 0.93, 1.02, 0.075, 0.06], [0, 0.85, 1.02, 0.09, 0.075], [0, 0.835, 1.02, 0.01, 0.01]], 1, 3);   // coleira e sino
  B.tubo([[0, 0.78, -0.32, 0.1, 0.04], [0, 0.66, -0.42, 0.17, 0.14], [0, 0.6, -0.55, 0.15, 0.1], [0, 0.62, -0.66, 0.02, 0.02]], 0, 2).tubo([[0, 1.3, -1.0, 0.03, 0.03], [0, 1.0, -1.09, 0.018, 0.018], [0, 0.66, -1.07, 0.02, 0.02], [0, 0.5, -1.06, 0.05, 0.045], [0, 0.36, -1.06, 0.01, 0.01]], 2); pernas(B, 0.24, 0.55, -0.78, 0.78, 0.07, 0); return B.fim();
}
function geoOvelha() {
  const B = new Bicho(8); B.tubo([[0, 0.62, -0.52, 0.03, 0.03], [0, 0.62, -0.47, 0.2, 0.2], [0, 0.6, -0.3, 0.27, 0.27], [0, 0.58, 0, 0.29, 0.28], [0, 0.6, 0.27, 0.26, 0.26], [0, 0.66, 0.42, 0.17, 0.18], [0, 0.68, 0.48, 0.03, 0.03]], 0).tubo([[0, 0.68, 0.36, 0.13, 0.15], [0, 0.8, 0.5, 0.1, 0.11]], 1).tubo([[0, 0.9, 0.46, 0.02, 0.02], [0, 0.89, 0.49, 0.075, 0.08], [0, 0.84, 0.6, 0.065, 0.07], [0, 0.77, 0.7, 0.045, 0.045], [0, 0.76, 0.73, 0.01, 0.01]], 1, 1);
  for (const l of [-1, 1]) B.tubo([[l * 0.06, 0.9, 0.51, 0.02, 0.014], [l * 0.13, 0.86, 0.5, 0.03, 0.014], [l * 0.18, 0.82, 0.5, 0.006, 0.006]], 1, 1); B.tubo([[0, 0.66, -0.5, 0.04, 0.04], [0, 0.5, -0.55, 0.035, 0.035], [0, 0.42, -0.55, 0.01, 0.01]], 2); pernas(B, 0.14, 0.26, -0.32, 0.38, 0.034, 1); return B.fim();
}
function geoCavalo() {
  const B = new Bicho(); B.tubo([[0, 1.3, -0.92, 0.03, 0.03], [0, 1.28, -0.88, 0.2, 0.24], [0, 1.24, -0.6, 0.29, 0.32], [0, 1.2, -0.1, 0.29, 0.31], [0, 1.2, 0.35, 0.28, 0.34], [0, 1.24, 0.62, 0.2, 0.28], [0, 1.26, 0.72, 0.04, 0.05]], 0).tubo([[0, 1.3, 0.5, 0.17, 0.3], [0, 1.55, 0.78, 0.11, 0.21], [0, 1.82, 0.98, 0.085, 0.14]], 1).tubo([[0, 1.94, 0.94, 0.02, 0.02], [0, 1.92, 0.98, 0.085, 0.12], [0, 1.82, 1.14, 0.08, 0.11], [0, 1.66, 1.34, 0.055, 0.07], [0, 1.58, 1.45, 0.055, 0.055], [0, 1.57, 1.47, 0.01, 0.01]], 1);
  B.tubo([[0, 1.98, 1.0, 0.02, 0.05], [0, 1.9, 0.84, 0.03, 0.1], [0, 1.66, 0.62, 0.03, 0.13], [0, 1.48, 0.42, 0.02, 0.04]], 1, 1); for (const l of [-1, 1]) B.tubo([[l * 0.05, 2.0, 0.99, 0.025, 0.02], [l * 0.06, 2.12, 1.0, 0.004, 0.004]], 1); B.tubo([[0, 1.42, -0.88, 0.04, 0.04], [0, 1.2, -1.04, 0.06, 0.06], [0, 0.85, -1.06, 0.07, 0.06], [0, 0.55, -1.02, 0.01, 0.01]], 2, 1); pernas(B, 0.17, 0.46, -0.66, 0.98, 0.058, 0); return B.fim();
}
function geoCao() {
  const B = new Bicho(7); B.tubo([[0, 0.5, -0.36, 0.02, 0.02], [0, 0.49, -0.33, 0.1, 0.1], [0, 0.47, 0, 0.11, 0.13], [0, 0.48, 0.22, 0.12, 0.15], [0, 0.52, 0.34, 0.03, 0.04]], 0).tubo([[0, 0.52, 0.26, 0.09, 0.1], [0, 0.66, 0.38, 0.07, 0.08]], 1, 4).tubo([[0, 0.76, 0.34, 0.02, 0.02], [0, 0.75, 0.37, 0.08, 0.08], [0, 0.71, 0.48, 0.055, 0.055], [0, 0.68, 0.58, 0.035, 0.035], [0, 0.68, 0.61, 0.01, 0.01]], 1); for (const l of [-1, 1]) B.tubo([[l * 0.06, 0.8, 0.37, 0.03, 0.015], [l * 0.1, 0.74, 0.37, 0.03, 0.012], [l * 0.1, 0.67, 0.38, 0.006, 0.006]], 1, 1);
  B.tubo([[0, 0.53, -0.34, 0.03, 0.03], [0, 0.6, -0.48, 0.04, 0.04], [0, 0.72, -0.55, 0.03, 0.03], [0, 0.78, -0.53, 0.005, 0.005]], 2, 4); pernas(B, 0.08, 0.2, -0.25, 0.37, 0.025, 4); return B.fim();
}
const GLSL_BICHO = `attribute vec2 aP; attribute vec4 aB; uniform float uTempo; varying vec3 vLoc; varying float vTin, vPar; varying vec4 vB;
void moverBicho(inout vec3 p, inout vec3 n){ float f = aB.y * 40., pasta = smoothstep(-.25, .25, sin(uTempo * .11 + f) + .35), masca = sin(uTempo * 2.6 + f) * .035;
  if (aP.x == 1.) { float a = (aB.z > 0. ? pasta * aB.z + masca * pasta : sin(uTempo * .3 + f) * .12) * smoothstep(.0, .3, p.z - uGola.y + .25), g = sin(uTempo * .37 + f) * .22 * (1. - pasta * .6) * smoothstep(.0, .3, p.z - uGola.y + .15); vec3 o = vec3(0., uGola.x, uGola.y); p -= o; float c = cos(a), s = sin(a); p.yz = mat2(c, s, -s, c) * p.yz * vec2(1.); n.yz = mat2(c, s, -s, c) * n.yz; c = cos(g); s = sin(g); p.xz = mat2(c, -s, s, c) * p.xz; n.xz = mat2(c, -s, s, c) * n.xz; p += o; }
  if (aP.x == 2.) { float k = clamp(uGola.x * 1.15 - p.y, 0., 1.); p.x += sin(uTempo * (1.6 + aB.y) + f) * .28 * k; }
  if (aP.x == 3. && aB.w > 0.) { float k = clamp(1. - p.y / (uGola.x * .7), 0., 1.); p.z += sin(uTempo * aB.w + (p.x > 0. ? 0. : 3.14) + (p.z > 0. ? 0. : 1.57)) * .22 * k * uGola.x; } }`;
function materialBicho(tipo, gola) {
  const uG = { value: new THREE.Vector2(...gola) }, m = comNeblina(new THREE.MeshLambertMaterial({ color: '#fff' })), antes = m.onBeforeCompile, GL = 'uniform vec2 uGola;\n' + GLSL_BICHO; m.customProgramCacheKey = () => 'bicho' + tipo;
  m.onBeforeCompile = sh => {
    antes(sh); sh.uniforms.uGola = uG; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GL).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal, pB = position; moverBicho(pB, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = pB; vLoc = position; vTin = aP.y; vPar = aP.x; vB = aB;');
    const pelo = tipo === 'vaca' ? `float man = sin(vLoc.z * 3.4 + vB.y * 50.) * cos(vLoc.y * 4.3 + vB.y * 31.) + .55 * sin(vLoc.x * 5. + vLoc.z * 4. + vB.y * 77.) + .25 * sin(vLoc.z * 11. + vLoc.y * 9.); vec3 mar = mix(vec3(.30, .105, .035), vec3(.42, .20, .07), fract(vB.y * 9.)), br = vec3(.78, .72, .62);
        if (vB.x < .5) c = mix(br, mar, smoothstep(-.12, .02, man + (abs(vPar - 1.) < .5 ? .3 : 0.))); else c = mix(vec3(.17, .125, .09), vec3(.36, .29, .21), smoothstep(.2, -.7, vLoc.y - 1.2)) * (.9 + .3 * fract(vB.y * 5.)); if (vPar > 2.5 && vB.x < .5) c = mix(br, mar, smoothstep(.45, .75, vLoc.y)); if (vTin > 3.5) c = vB.x < .5 ? br : c * .8;`
      : tipo === 'ovelha' ? `float lã = .5 + .5 * sin(vLoc.x * 38. + sin(vLoc.z * 31.) * 2.) * sin(vLoc.z * 34. + sin(vLoc.y * 29.) * 2.) * cos(vLoc.y * 33.); c = vec3(.74, .69, .58) * (.72 + .4 * lã); if (vTin > .5) c = vB.x < .5 ? vec3(.035, .03, .028) : vec3(.62, .55, .45);`.replace(/lã/g, 'la')
      : tipo === 'cavalo' ? 'c = vB.x < .33 ? vec3(.22, .09, .035) : vB.x < .66 ? vec3(.46, .27, .11) : vec3(.30, .16, .07); c *= mix(.55, 1., smoothstep(.2, .8, vLoc.y));'
      : 'c = vB.x < .5 ? vec3(.05, .045, .04) : vec3(.33, .16, .06); if (vTin > 3.5) c = vec3(.75, .72, .66);';
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc; varying float vTin, vPar; varying vec4 vB;').replace('#include <color_fragment>', `vec3 c; ${pelo} ${tipo === 'ovelha' ? '' : `if (vTin > .5 && vTin < 1.5) c = ${tipo === 'cavalo' ? 'vB.x > .66 ? vec3(.62, .55, .42) : vec3(.03, .025, .02)' : 'vec3(.035, .028, .024)'};`} if (vTin > 1.5 && vTin < 2.5) c = vec3(.46, .27, .22); if (vTin > 2.5 && vTin < 3.5) c = vLoc.y < 1.1 ? vec3(.50, .34, .08) : vec3(.60, .54, .42); diffuseColor.rgb = c;`);
  }; const s = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); s.customProgramCacheKey = () => 'bichoS';
  s.onBeforeCompile = sh => { sh.uniforms.uTempo = U.uTempo; sh.uniforms.uGola = uG; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GL).replace('#include <begin_vertex>', 'vec3 transformed = position, nB = normal; moverBicho(transformed, nB); vLoc = transformed; vTin = 0.; vPar = 0.; vB = aB;'); };
  return [m, s];
}
function criarBichos(raiz) {
  semear(2024); const L = { vaca: [], ovelha: [], cavalo: [], cao: [] }, DEF = { vaca: [geoVaca, [1.15, 0.75], 1.12], ovelha: [geoOvelha, [0.68, 0.38], 0.98], cavalo: [geoCavalo, [1.3, 0.55], 1.02], cao: [geoCao, [0.52, 0.28], 0] }, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), v = new THREE.Vector3(), s = new THREE.Vector3(), malhas = [];
  REBANHOS.forEach(([tipo, z, u, r, n], k) => {
    const c = noVale([z, u]), postos = []; for (let t = 0; t < n * 40 && postos.length < n; t++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r, x = c.x + Math.cos(a) * d, zz = c.z + Math.sin(a) * d, mn = tipo === 'ovelha' ? 1.7 : 4; if (Math.abs(x - RX(zz)) < LARG_RIO(zz) + 6 || lePint(x, zz, 0) > 0.15 || Math.abs(x - TRILHO.x(zz)) < 9 && zz < TUNEL[0] && zz > TUNEL[1] || postos.some(p => Math.hypot(p.x - x, p.z - zz) < mn) || CASAS.some(h => distCasa(h, x, zz) < 3)) continue; postos.push({ x, z: zz }); }
    const giro = rnd() * TAU; for (const p of postos) L[tipo].push({ ...p, rot: giro + entre(-1.3, 1.3), esc: rnd() < 0.18 ? 0.66 : entre(0.92, 1.08), cor: tipo === 'vaca' ? (k % 2 ? 1 : 0) * (rnd() < 0.85 ? 1 : 0) : rnd() });
  });
  for (const [z, u, r] of [[-222, 46, 1], [-498, 40, 2], [34, -38, 0.4], [-250, 64, 3]]) L.cao.push({ ...noVale([z, u]), rot: r, esc: 1.1, cor: rnd() }); const cao = { ...noVale([-900, 6]), rot: 0, esc: 1.1, cor: 0.1, anda: true }; L.cao.push(cao);
  for (const tipo in L) {
    const [geo, gola, pasto] = DEF[tipo], g = geo(), l = L[tipo], a = new Float32Array(l.length * 4), [mt, som] = materialBicho(tipo, gola), im = new THREE.InstancedMesh(g, mt, l.length);
    l.forEach((b, i) => { b.y = alturaMalha(b.x, b.z); const hx = alturaMalha(b.x + Math.sin(b.rot), b.z + Math.cos(b.rot)), ht = alturaMalha(b.x - Math.sin(b.rot), b.z - Math.cos(b.rot)); im.setMatrixAt(i, m4.compose(v.set(b.x, b.y - 0.02, b.z), q.setFromEuler(e.set(-Math.atan((hx - ht) / 2), b.rot, 0)), s.setScalar(b.esc))); a.set([b.cor, rnd(), pasto, b.anda ? 9 : 0], i * 4); });
    g.setAttribute('aB', new THREE.InstancedBufferAttribute(a, 4)); im.customDepthMaterial = som; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; raiz.add(im); malhas.push(im);
  }
  // galinhas ciscando perto das casas
  const O = new Obra(); CASAS.forEach((c, i) => { if (c.tipo === 'igreja' || c.tipo === 'gare' || i % 3) return; for (let k = 0; k < 5; k++) { const x = c.x + entre(-9, 9), z = c.z + c.d / 2 + entre(3, 8), y = alturaMalha(x, z), r = rnd() * TAU, cor = ['#f6f0e4', '#a5623a', '#7a4526', '#f6f0e4'][k % 4], dx = Math.sin(r), dz = Math.cos(r); O.em(0, 0, 0); O.bola(cor, x, y + 0.24, z, 0.15, 0.13).bola(cor, x + dx * 0.15, y + 0.38, z + dz * 0.15, 0.065, 0.1).bola('#c8261c', x + dx * 0.17, y + 0.49, z + dz * 0.17, 0.03, 0.04).bola(cor, x - dx * 0.16, y + 0.33, z - dz * 0.16, 0.08, 0.12).caixa('#c98a2a', -1, 0.02, 0.18, 0.02, x + 0.04, y + 0.07, z).caixa('#c98a2a', -1, 0.02, 0.18, 0.02, x - 0.04, y + 0.07, z); } }); const gal = O.malha(raiz, materialObra(), false); if (gal) malhas.push(gal);
  return { L, cao, caoIm: malhas[3], passar(cam) { const d = cam.y - NIVEL(cam.z); for (const m of malhas) m.visible = d < 480; if (gal) gal.visible = d < 90; } };
}

// ---------- gente ----------
function criarGente(raiz, bichos) {
  semear(515); const G = new Multidao(raiz, 150), andam = [], de = (z, u) => { const p = noVale([z, u]); return { x: p.x, z: p.z }; };
  const por = (z, u, o) => { const p = de(z, u); return G.por({ ...p, y: pisoGente(p.x, p.z), ...o }); }, anda = (n, s0, s1, o = {}) => { const c = caminho(n), g = G.por({ x: 0, y: 0, z: 0, pose: POSE.andar, chapeu: rnd() < 0.35 ? 1 : 0, vira: false, ...o }); andam.push({ g, c, s0, s1: Math.min(s1, c.total), s: entre(s0, Math.min(s1, c.total)), d: rnd() < 0.5 ? 1 : -1, v: o.v || entre(1.05, 1.45), l: entre(-0.32, 0.32) * c.w }); return andam[andam.length - 1]; }, dupla = (n, a, b) => { const p = anda(n, a, b), q = anda(n, a, b); q.s = p.s + 0.3; q.d = p.d; q.v = p.v; p.l = -0.4; q.l = 0.45; };
  const E = caminho('estrada').total; for (let k = 0; k < 7; k++) anda('estrada', E - 230, E); dupla('estrada', E - 200, E); dupla('estrada', 200, E - 100); dupla('cachoeira', 0, 1e4); dupla('cachoeira', 0, 1e4); anda('cachoeira', 0, 1e4); dupla('norte', 0, 1e4); dupla('norte', 200, 1e4); anda('norte', 0, 1e4); dupla('pasto', 0, 1e4); anda('pasto', 0, 1e4); anda('casas', 0, 1e4); anda('casas', 0, 1e4); anda('gare', 0, 1e4); anda('igreja', 0, 1e4);
  // conversa na praça, mirante da cachoeira, porta da igreja
  const roda = (z, u, n, poses) => { for (let k = 0; k < n; k++) { const a = k / n * TAU, p = de(z, u), x = p.x + Math.sin(a) * 0.95, zz = p.z + Math.cos(a) * 0.95; G.por({ x, z: zz, y: pisoGente(x, zz), rot: a, pose: poses[k % poses.length], chapeu: k % 3 === 0 ? 1 : 0 }); } }; roda(-226, 53, 4, [0]); roda(-203, 47, 3, [0]); roda(-185, 27, 5, [0, 0, 1]); roda(-406, 232, 4, [0, 11, 0]); roda(-290, 47, 3, [0, 1, 0]);
  for (const [z, u] of [[-400, 226], [-392, 222], [-404, 224]]) por(z, u, { pose: POSE.foto, rot: Math.atan2(-(QUEDA.x - VX(z) - u), -(QUEDA.z - z)) });
  // esperando o trem
  for (let k = 0; k < 9; k++) { const z = -234 - k * 4.6, x = TRILHO.x(z) - 3.0 + entre(-0.5, 0.5); G.por({ x, z, y: TRILHO.y(z) + 0.48, rot: -Math.PI / 2 + entre(-0.7, 0.7), pose: k === 4 ? POSE.acenar : POSE.parado, esc: k === 5 ? 0.68 : entre(0.93, 1.06), chapeu: k % 4 === 0 ? 1 : 0, vira: false }); }
  // mesas de piquenique
  for (const [z, u] of MESAS) { const p = de(z, u), y = alturaMalha(p.x, p.z), c = Math.cos(0.4), s = Math.sin(0.4); for (const [a, b, r] of [[-0.5, 0.78, 0], [0.45, 0.78, 0], [-0.4, -0.78, Math.PI], [0.5, -0.78, Math.PI]]) if (rnd() < 0.8) G.por({ x: p.x + a * c + b * s, z: p.z - a * s + b * c, y, rot: 0.4 + r, pose: POSE.sentado, vira: false }); }
  // toalha no prado, feno, criança acenando, pastor
  for (const [z, u] of [[24, 6], [-520, 6], [300, 24]]) { const p = de(z, u), y = alturaMalha(p.x, p.z); PANOS.push([p.x, y, p.z]); for (let k = 0; k < 3; k++) { const a = k * 2.1 + z; G.por({ x: p.x + Math.sin(a) * 0.85, z: p.z + Math.cos(a) * 0.85, y, rot: a, pose: POSE.chao, vira: false, chapeu: k === 1 ? 1 : 0 }); } }
  for (const [z, u, r] of [[-24, -36, 1], [-34, -50, 2], [-58, -40, 0], [244, 6, 2.4], [220, -4, 0.5], [-500, 66, 1.4], [-842, 2, 3], [-204, -60, 1]]) por(z, u, { pose: POSE.enxada, rot: r, chapeu: 1, camisa: sorteia(['#8f4a3a', '#4b6a8a', '#e4ddcc']), vira: false });
  for (const [z, u] of [[-268, 40], [-272, 42], [-318, 46], [44, -36], [-476, 34], [742, 34], [886, 38], [-784, 14]]) por(z, u, { pose: POSE.acenar, rot: Math.PI + entre(-0.8, 0.8), esc: entre(0.62, 0.78) });
  // pescador na margem e gente na rampa, vendo quem decola
  { const z = -300; G.por({ x: RX(z) + LARG_RIO(z) + 3.2, z, y: alturaMalha(RX(z) + LARG_RIO(z) + 3.2, z), rot: Math.PI / 2, pose: POSE.pescar, chapeu: 1, vira: false }); }
  const naBorda = (a, b, o) => { const x = RAMPA.x - RAMPA.dx * a + RAMPA.dz * b, z = RAMPA.zE - RAMPA.dz * a - RAMPA.dx * b; return G.por({ x, z, y: alturaMalha(x, z), ...o }); }, olha = RAMPA.yaw + Math.PI * 0.5; for (const [a, b, p] of [[58, 13.5, 0], [56.4, 14.2, 1], [52, 15, 11], [44, 14, 0]]) naBorda(a, b, { pose: p, rot: olha + entre(-0.4, 0.4), chapeu: p === 11 ? 1 : 0 });
  const g = new THREE.PlaneGeometry(2.1, 2.1, 1, 1).rotateX(-Math.PI / 2), cv = document.createElement('canvas'); cv.width = cv.height = 64; const k2 = cv.getContext('2d'); k2.fillStyle = '#f4efe4'; k2.fillRect(0, 0, 64, 64); k2.fillStyle = 'rgba(200,40,40,.6)'; for (let k = 0; k < 4; k++) { k2.fillRect(k * 16, 0, 8, 64); k2.fillRect(0, k * 16, 64, 8); } const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const mp = comNeblina(new THREE.MeshLambertMaterial({ map: tx })); for (const [x, y, z] of PANOS) { const m = new THREE.Mesh(g, mp); m.position.set(x, y + 0.1, z); m.rotation.y = z; const a = (alturaMalha(x + 1, z) - alturaMalha(x - 1, z)) / 2, b = (alturaMalha(x, z + 1) - alturaMalha(x, z - 1)) / 2; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-a, 1, -b).normalize()); m.receiveShadow = true; raiz.add(m); }
  // o pastor da trilha norte e o cão que anda com ele
  const pastor = anda('norte', 330, 560, { camisa: '#6b5136', chapeu: 1, v: 0.9 }), m4 = new THREE.Matrix4();
  return { G, passar(dt, cam, plan) {
    for (const p of andam) { p.s += p.d * p.v * dt; if (p.s > p.s1) { p.s = p.s1; p.d = -1; } if (p.s < p.s0) { p.s = p.s0; p.d = 1; } const q = p.c.em(p.s), l = Math.hypot(q.dx, q.dz) || 1; p.g.x = q.x - q.dz / l * p.l; p.g.z = q.z + q.dx / l * p.l; p.g.some = Math.hypot(p.g.x - cam.x, p.g.z - cam.z) > 540; if (!p.g.some) { p.g.y = pisoGente(p.g.x, p.g.z); const r = Math.atan2(-q.dx * p.d, -q.dz * p.d); p.g.rot = p.g.rot + angDif(p.g.rot, r) * Math.min(1, dt * 4); } }
    if (bichos.caoIm && !pastor.g.some) { const a = pastor.g.rot, x = pastor.g.x + Math.cos(a) * 1.1 - Math.sin(a) * 0.5, z = pastor.g.z - Math.sin(a) * 1.1 - Math.cos(a) * 0.5, im = bichos.caoIm; im.setMatrixAt(im.count - 1, m4.makeRotationY(a + Math.PI).setPosition(x, alturaMalha(x, z), z)); im.instanceMatrix.needsUpdate = true; }
    G.atualizar(dt, cam, plan, ehToque ? 380 : 520);
  } };
}
const PANOS = [];
