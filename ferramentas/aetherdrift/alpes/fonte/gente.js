/* =====================================================================
   GENTE — pessoas de verdade no vale. Um corpo só (malha contínua, com
   ossos) desenhado muitas vezes: cada pessoa tem pose, roupa, pele,
   cabelo e tamanho próprios, e se mexe direto na placa de vídeo.
   Poses: ver POSE. O piloto do parapente usa o mesmo corpo.
   ===================================================================== */
const POSE = { parado: 0, acenar: 1, andar: 2, sentado: 3, enxada: 4, pescar: 5, dancar: 6, remar: 7, pedalar: 8, piloto: 9, correr: 10, foto: 11, chao: 12, segurar: 13, pilotoAcena: 14, decolar: 15 };

// ---------- corpo: tubos com seção oval, pesos suaves nas juntas ----------
// ossos: 0 tronco · 1 cabeça · 2/3 braço e/d · 4/5 antebraço · 6/7 coxa · 8/9 canela (o desenho dobra ombro→cotovelo e quadril→joelho)
function geoPessoa(fino) {
  const P = [], N = [], M = [], O = [], I = [], NS = fino ? 14 : 8;
  // anéis: [y, x, z, rx, rz, material] — materiais: 0 pele 1 camisa 2 calça 3 cabelo 4 sapato 5 chapéu/capacete
  const tubo = (aneis, membro, lado) => {
    const ini = P.length / 3, na = aneis.length;
    aneis.forEach(([y, x, z, rx, rz, mat], k) => {
      const a = aneis[Math.max(k - 1, 0)], b = aneis[Math.min(k + 1, na - 1)], dy = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1e-3, dr = ((b[3] + b[4]) - (a[3] + a[4])) / 2;
      for (let i = 0; i <= NS; i++) {
        const t = i / NS * TAU, c = Math.cos(t), s = Math.sin(t); P.push(x + c * rx, y, z + s * rz);
        const n = [c / Math.max(rx, 0.01) * 0.1, -dr / dy * Math.sign(b[0] - a[0] || 1), s / Math.max(rz, 0.01) * 0.1], l = Math.hypot(...n) || 1; N.push(n[0] / l, n[1] / l, n[2] / l); M.push(mat); O.push(membro, lado);
      }
    });
    for (let k = 0; k < na - 1; k++) for (let i = 0; i < NS; i++) { const a = ini + k * (NS + 1) + i, b = a + NS + 1, sobe = aneis[na - 1][0] > aneis[0][0]; sobe ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b); }
  };
  // tronco (z negativo = frente): quadril, cintura, peito, ombros, pescoço
  tubo([[0.84, 0, 0, 0.02, 0.02, 2], [0.86, 0, 0.005, 0.13, 0.095, 2], [0.93, 0, 0.01, 0.168, 0.118, 2], [1.0, 0, 0.005, 0.156, 0.108, 2], [1.02, 0, 0.004, 0.16, 0.112, 1], [1.12, 0, -0.002, 0.15, 0.105, 1], [1.24, 0, -0.006, 0.17, 0.117, 1], [1.34, 0, -0.004, 0.186, 0.115, 1], [1.42, 0, 0.004, 0.172, 0.092, 1], [1.465, 0, 0.01, 0.1, 0.068, 1], [1.49, 0, 0.01, 0.056, 0.054, 1], [1.5, 0, 0.008, 0.05, 0.05, 0], [1.56, 0, 0, 0.049, 0.05, 0]], 0, 0);
  // cabeça: queixo, rosto, crânio; cabelo por cima e atrás; nariz
  tubo([[1.535, 0, -0.012, 0.012, 0.014, 0], [1.545, 0, -0.018, 0.042, 0.05, 0], [1.575, 0, -0.012, 0.06, 0.073, 0], [1.63, 0, -0.004, 0.073, 0.088, 0], [1.69, 0, 0, 0.076, 0.092, 0], [1.735, 0, 0.004, 0.068, 0.082, 0], [1.76, 0, 0.006, 0.02, 0.03, 0]], 1, 0);
  tubo([[1.6, 0, 0.045, 0.06, 0.055, 3], [1.65, 0, 0.032, 0.081, 0.072, 3], [1.7, 0, 0.018, 0.086, 0.09, 3], [1.74, 0, 0.008, 0.08, 0.094, 3], [1.775, 0, 0.008, 0.058, 0.07, 3], [1.79, 0, 0.008, 0.012, 0.014, 3]], 1, 0);
  tubo([[1.605, 0, -0.088, 0.014, 0.016, 0], [1.62, 0, -0.094, 0.013, 0.018, 0], [1.655, 0, -0.086, 0.007, 0.01, 0]], 1, 0);
  // chapéu ou capacete: encolhido some dentro da cabeça (vale o tipo da pessoa)
  tubo([[1.695, 0, 0, 0.19, 0.2, 5], [1.7, 0, 0, 0.192, 0.202, 5], [1.708, 0, 0, 0.1, 0.112, 5], [1.76, 0, 0, 0.094, 0.106, 5], [1.81, 0, 0, 0.07, 0.082, 5], [1.825, 0, 0, 0.01, 0.012, 5]], 1, 0);
  tubo([[1.6, 0, 0.03, 0.098, 0.075, 6], [1.66, 0, 0.018, 0.112, 0.108, 6], [1.71, 0, 0.004, 0.117, 0.132, 6], [1.77, 0, 0.004, 0.104, 0.12, 6], [1.815, 0, 0.006, 0.066, 0.078, 6], [1.832, 0, 0.006, 0.01, 0.01, 6]], 1, 0);
  for (const l of [-1, 1]) {
    // braço pendurado: ombro, manga, cotovelo, pulso, mão
    tubo([[1.44, l * 0.175, 0.004, 0.02, 0.02, 1], [1.425, l * 0.187, 0.004, 0.052, 0.055, 1], [1.38, l * 0.2, 0.004, 0.058, 0.062, 1], [1.28, l * 0.208, 0.004, 0.05, 0.054, 1], [1.22, l * 0.211, 0.004, 0.047, 0.05, 7], [1.13, l * 0.214, 0.004, 0.039, 0.043, 7], [1.04, l * 0.216, 0.002, 0.039, 0.043, 7], [0.95, l * 0.218, 0, 0.032, 0.035, 7], [0.885, l * 0.219, -0.002, 0.026, 0.029, 0], [0.86, l * 0.219, -0.004, 0.024, 0.036, 0], [0.82, l * 0.218, -0.008, 0.02, 0.043, 0], [0.77, l * 0.216, -0.01, 0.017, 0.036, 0], [0.735, l * 0.214, -0.01, 0.008, 0.014, 0]], 2, l);
    // perna: coxa, joelho, panturrilha, tornozelo
    tubo([[0.95, l * 0.08, 0.004, 0.05, 0.06, 2], [0.9, l * 0.088, 0.006, 0.084, 0.098, 2], [0.8, l * 0.092, 0.004, 0.08, 0.09, 2], [0.66, l * 0.092, 0, 0.066, 0.073, 2], [0.54, l * 0.092, -0.002, 0.056, 0.062, 2], [0.48, l * 0.092, -0.002, 0.053, 0.058, 2], [0.38, l * 0.092, 0.008, 0.054, 0.062, 2], [0.24, l * 0.092, 0.006, 0.045, 0.05, 2], [0.11, l * 0.092, 0.004, 0.044, 0.05, 2], [0.085, l * 0.092, 0.002, 0.035, 0.04, 4]], 3, l);
    tubo([[0.12, l * 0.092, 0.01, 0.036, 0.044, 4], [0.085, l * 0.093, -0.012, 0.044, 0.078, 4], [0.05, l * 0.095, -0.045, 0.049, 0.122, 4], [0.012, l * 0.095, -0.048, 0.051, 0.13, 4], [0, l * 0.095, -0.048, 0.046, 0.124, 4], [0, l * 0.095, -0.04, 0.004, 0.004, 4]], 3, l);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('aMat', new THREE.Float32BufferAttribute(M, 1)); g.setAttribute('aOsso', new THREE.Float32BufferAttribute(O, 2)); g.setIndex(I); return g;
}

// aA: pose, fase, mão erguida extra (0..1), tipo de cabeça (0 nada, 1 chapéu, 2 capacete, 3 cabelo comprido)
const GLSL_GENTE = `
attribute float aMat; attribute vec2 aOsso; attribute vec4 aA; attribute vec3 aCamisa, aCalca, aPele, aCabelo; uniform float uTempo; varying vec3 vCorG;
mat3 rX(float a){ float c = cos(a), s = sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 rZ(float a){ float c = cos(a), s = sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
mat3 rY(float a){ float c = cos(a), s = sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
void moverGente(inout vec3 p, inout vec3 n){
  float ps = aA.x, f = aA.y, t = uTempo + f * 7., L = aOsso.y, S = sin(t * 1.7) * .5, md = step(0., L);
  // ombro: x = para a frente (+), z = abrir para o lado (+); cot, quadril, joelho = dobras; tr = tronco inclina para a frente
  float ox = .04 * S, oz = .1, cot = .18, qd = 0., qz = .02, jo = 0., tr = .0, sobe = .008 * sin(t * 1.7), giro = .06 * sin(t * .5), cab = .12 * sin(t * .43 + f * 3.);
  if (ps == 1.) { if (L > 0.) { oz = 2.45 + .1 * sin(t * 2.); ox = .15; cot = .35 + .5 * sin(t * 7.); } }
  else if (ps == 2. || ps == 10.) { float v = ps == 2. ? 5.2 : 10.5, a = ps == 2. ? .5 : .95, w = sin(t * v) * L; qd = w * a; jo = (ps == 2. ? .12 : .5) + a * max(0., -cos(t * v) * L) * 1.15; ox = -w * a * .85; cot = ps == 2. ? .3 : 1.5; tr = ps == 2. ? .04 : .2; sobe = abs(cos(t * v)) * .03 - .02; }
  else if (ps == 3.) { qd = 1.5; jo = 1.45; ox = .55 + .1 * S; cot = .7; sobe = -.42; }
  else if (ps == 12.) { qd = 1.35 + .1 * L; jo = .35 + .5 * step(.5, fract(f * 3.)); ox = L > 0. ? .8 + .3 * sin(t * 1.3) : -.5; cot = L > 0. ? 1.1 : .1; sobe = -.83; tr = -.12; }
  else if (ps == 4.) { float w = sin(t * 2.4); w = w * abs(w); tr = .5 + .22 * w; ox = 1.25 - .6 * w; oz = -.12; cot = .55 - .25 * w; qd = .28 + .14 * L; jo = .3; }
  else if (ps == 5.) { ox = L > 0. ? .85 + .05 * sin(t * .9) : .6; cot = L > 0. ? .75 : 1.1; oz = L > 0. ? .02 : -.2; tr = .05; }
  else if (ps == 6.) { float w = sin(t * 5.6); ox = .6 + .6 * w * L; oz = .9 + .5 * sin(t * 2.8 + L); cot = 1.1; qd = max(0., w * L) * .6; jo = max(0., w * L) * 1.; sobe = abs(w) * .05; giro = sin(t * 1.4) * .9; }
  else if (ps == 7.) { float w = sin(t * 2.6); qd = 1.42; jo = .25; sobe = -.83; ox = 1.1 + .4 * w * L; oz = .1; cot = .75 - .35 * w * L; giro = .32 * w; tr = .14; }
  else if (ps == 8.) { float w = t * 5.; qd = 1.05 + .42 * sin(w + (L > 0. ? 0. : 3.1416)); jo = 1.15 + .42 * sin(w - 1.2 + (L > 0. ? 0. : 3.1416)); sobe = .12; tr = .55; ox = 1.45; cot = .28; oz = .02; cab = 0.; }
  else if (ps == 9. || ps == 14.) { qd = 1.38; jo = .5 + .05 * S; qz = .06; sobe = 0.; float pu = max(0., L * aA.z); ox = 1.75 - pu * .9; oz = .3; cot = 1.15 - pu * .2; tr = -.3; cab = 0.; giro = 0.; }
  else if (ps == 11.) { ox = 1.35; oz = -.25; cot = 1.35; tr = .02; giro = .35 * sin(t * .4); cab = 0.; }
  else if (ps == 13.) { ox = 2.35 + .08 * S; oz = .1; cot = .55 + .1 * sin(t * 2.2 + L); tr = -.12; cab = .0; }
  // decolar: braços erguidos nos tirantes; aA.z = passada (dezenas = força da corrida), aA.y = quanto já sentou na selete
  if (ps == 15.) { float am = floor(aA.z / 10.) / 20., ph = mod(aA.z, 10.), w = sin(ph) * L, se = f; S = sin(uTempo * 1.7) * .5; qd = mix(w * .95 * am, 1.38, se); jo = mix(.06 + .42 * am + am * max(0., -cos(ph) * L) * 1.1, .5, se); qz = mix(.02, .06, se);
    ox = mix(2.25 - .5 * am + .05 * S, 1.75, se); oz = mix(.12, .3, se); cot = mix(.6 + .5 * am, 1.15, se); tr = mix(.05 + .3 * am, -.3, se); if (aA.w == 9.) { oz -= .30 * (1. - se); ox += .1 * (1. - se); } sobe = (abs(cos(ph)) * .05 - .03) * am * (1. - se); giro = 0.; cab = 0.; }
  if (ps == 14. && L > 0.) { ox = .2; oz = 2.3 + .15 * sin(t * 2.); cot = .3 + .5 * sin(t * 7.); }
  if (aA.z > 0. && ps != 9. && ps != 15. && L > 0.) { ox = mix(ox, .15, aA.z); oz = mix(oz, 2.45 + .1 * sin(t * 2.), aA.z); cot = mix(cot, .35 + .5 * sin(t * 7.), aA.z); }   // alguém passou perto voando: acena
  if (aOsso.x == 2.) {
    if (aA.w == 9.) { float fi = ps == 15. ? .24 : .34; p.xz = vec2(L * .2 + (p.x - L * .2) * fi, p.z * fi); }   // visão do piloto: braço mais fino, não tapa a paisagem
    vec3 o = vec3(L * .19, 1.405, .004), c = vec3(L * .214, 1.12, .004); float w = smoothstep(1.2, 1.04, p.y), m = smoothstep(1.47, 1.36, p.y);
    mat3 A = rX(cot * w); p = A * (p - c) + c; n = A * n; mat3 B = rZ(L * oz * m) * rX(ox * m); p = B * (p - o) + o; n = B * n;
  } else if (aOsso.x == 3.) {
    vec3 o = vec3(L * .09, .91, .004), c = vec3(L * .092, .5, .0); float w = smoothstep(.57, .43, p.y), m = smoothstep(.96, .84, p.y);
    mat3 A = rX(-jo * w); p = A * (p - c) + c; n = A * n; mat3 B = rZ(L * qz * m) * rX(qd * m); p = B * (p - o) + o; n = B * n;
  } else if (aOsso.x == 1.) { mat3 A = rY(cab * 2.) * rX(aA.z > 0. && ps != 9. && ps != 15. ? .4 * aA.z : (ps == 13. ? .5 : ps == 8. || ps == 4. ? .3 : 0.)); vec3 o = vec3(0., 1.53, .01); p = A * (p - o) + o; n = A * n; }
  if (aOsso.x < 3.) { float w = smoothstep(.88, 1.12, p.y + (aOsso.x == 2. ? 1. : 0.)); mat3 A = rY(giro * w) * rX(-tr * w); vec3 o = vec3(0., .93, 0.); p = A * (p - o) + o; n = A * n; }
  p.y += sobe;
  // chapéu, capacete e cabelo comprido
  if (aMat == 5. && aA.w != 1. || aMat == 6. && aA.w != 2.) p = vec3(0., 1.6 + sobe, 0.);
  if (aOsso.x == 1. && aA.w == 9.) p = vec3(0., 1.3 + sobe, 0.);   // visão do piloto: a própria cabeça some
  vCorG = aMat == 0. ? aPele : aMat == 1. ? aCamisa : aMat == 7. ? (fract(f * 5.3) > .5 || ps == 9. || ps >= 14. ? aCamisa : aPele) : aMat == 2. ? aCalca : aMat == 3. ? aCabelo : aMat == 4. ? vec3(.045, .036, .03) : aMat == 5. ? vec3(.62, .47, .25) : vec3(.82, .82, .8);
}`;
function materialGente(op = {}) {
  const m = comNeblina(new THREE.MeshLambertMaterial({ color: '#fff' })), antes = m.onBeforeCompile;
  m.customProgramCacheKey = () => 'gente';
  m.onBeforeCompile = sh => {
    antes(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_GENTE)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal; vec3 pGente = position; moverGente(pGente, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = pGente;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCorG;').replace('#include <color_fragment>', 'diffuseColor.rgb = vCorG;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= 1.25;');
  };
  return m;
}
function sombraGente() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.customProgramCacheKey = () => 'genteS';
  m.onBeforeCompile = sh => { sh.uniforms.uTempo = U.uTempo; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_GENTE).replace('#include <begin_vertex>', 'vec3 transformed = position, nG = normal; moverGente(transformed, nG);'); };
  return m;
}
const PELES = ['#f0c8a4', '#e2ac82', '#c68a5e', '#9a6440', '#6d432b', '#f3d2b4'], CABELOS = ['#1c1512', '#3a261a', '#6a4426', '#a87a42', '#8d8b88', '#241a16'],
  CAMISAS = ['#c23b32', '#2f6fae', '#f1ece0', '#e0a52e', '#3f8a5a', '#7b4a8c', '#e5793b', '#29405e', '#d6d2c8', '#b85a72'], CALCAS = ['#2b3a55', '#4a4a4c', '#6e5a43', '#8b7a5c', '#23272e', '#5a6a4c'];
let _geoGente = null, _geoGenteFina = null;
const sorteia = l => l[Math.floor(rnd() * l.length)];

class Multidao {   // guarda todas as pessoas; só desenha as que estão perto o bastante para serem vistas
  constructor(raiz, max = 260, fino = false) {
    const base = fino ? (_geoGenteFina = _geoGenteFina || geoPessoa(true)) : (_geoGente = _geoGente || geoPessoa(false)), g = base.clone(); this.max = max; this.l = []; this.at = {};
    for (const [k, n] of [['aA', 4], ['aCamisa', 3], ['aCalca', 3], ['aPele', 3], ['aCabelo', 3]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.at[k] = a; }
    this.im = new THREE.InstancedMesh(g, materialGente(), max); this.im.customDepthMaterial = sombraGente(); this.im.castShadow = this.im.receiveShadow = true; this.im.frustumCulled = false; this.im.count = 0; raiz.add(this.im);
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.s = new THREE.Vector3(); this.p = new THREE.Vector3(); this.c = new THREE.Color();
  }
  // o: { x, y, z, rot, pose, fase, esc, chapeu, camisa, calca, pele, cabelo, acena: false para nunca acenar }
  por(o) {
    const p = Object.assign({ rot: 0, pose: 0, fase: rnd(), esc: entre(0.93, 1.06), chapeu: 0, camisa: sorteia(CAMISAS), calca: sorteia(CALCAS), pele: sorteia(PELES), cabelo: sorteia(CABELOS), oi: 0 }, o);
    p.cores = [p.camisa, p.calca, p.pele, p.cabelo].map(k => new THREE.Color(k)); this.l.push(p); return p;
  }
  atualizar(dt, cam, plan, alcance = 520) {
    let k = 0; const A = this.at, a = A.aA.array;
    for (const p of this.l) {
      if (p.some) continue; const dx = p.x - cam.x, dy = p.y - cam.y, dz = p.z - cam.z, d2 = dx * dx + dy * dy + dz * dz;
      if (plan) { const d = Math.hypot(plan.x - p.x, plan.z - p.z, (plan.y - p.y) * 0.8), quer = p.acena !== false && d < 95 ? 1 : 0; p.oi += (quer - p.oi) * Math.min(1, dt * 2.2); if (p.oi < 0.01) p.oi = 0; if (quer) p.perto = true; }
      if (d2 > alcance * alcance || k >= this.max) continue;
      let rot = p.rot; if (p.oi > 0.02 && p.vira !== false && plan && p.pose !== POSE.sentado) rot += angDif(rot, Math.atan2(-(plan.x - p.x), -(plan.z - p.z))) * p.oi * 0.8;
      this.q.setFromEuler(this.e.set(p.rx || 0, rot, p.rz || 0)); this.im.setMatrixAt(k, this.m4.compose(this.p.set(p.x, p.y, p.z), this.q, this.s.setScalar(p.esc)));
      a[k * 4] = p.pose; a[k * 4 + 1] = p.fase; a[k * 4 + 2] = p.oi; a[k * 4 + 3] = p.chapeu;
      p.cores[0].toArray(A.aCamisa.array, k * 3); p.cores[1].toArray(A.aCalca.array, k * 3); p.cores[2].toArray(A.aPele.array, k * 3); p.cores[3].toArray(A.aCabelo.array, k * 3); k++;
    }
    this.im.count = k; this.im.visible = k > 0; this.im.instanceMatrix.needsUpdate = true; for (const n in A) A[n].needsUpdate = true;
  }
}
