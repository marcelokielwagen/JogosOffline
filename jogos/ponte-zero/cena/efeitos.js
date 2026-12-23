// Efeitos: rastros dos tiros (cada arma com sua cor), impactos, foguetes, fogo, explosões, marcas dos golpes.
// Nada pisca sozinho: todo efeito nasce de um tiro, acerto ou golpe e some suavemente.
import * as THREE from 'three';
import { materialDesenho, acesa, rocha, Pecas, caixaRedonda } from './desenho.js';
import { foguete, BOCA } from './armas.js';
import { PEGADAS, sobe } from './animacoes.js';
import { ARMAS } from '../dados/balanco.js';

const NP = 2400, MARCAS = 18;
// cor, meia largura e meio comprimento do rastro de cada arma
const RASTRO = [['#ffb347', .05, 1.1], ['#ffd27a', .045, 1.1], ['#ffc05a', .055, 1.7], ['#ff8a2a', .07, 1.7], ['#ff5a2a', 0, 0], ['#ff7a1f', 0, 0]];
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const COR_ARMA = RASTRO.map(r => lin(r[0]));
const R = (a = 1) => (Math.random() - .5) * 2 * a;

export function criarEfeitos(cena, ruido, maxTiros) {
  const lixo = [], D = o => (lixo.push(o), o), V2 = RASTRO.map(r => new THREE.Vector2(r[1], r[2])), V3 = COR_ARMA.map(c => new THREE.Vector3(...c));
  const por = (g, m, ordem) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = ordem; cena.add(o); return o; };
  // ---------- rastros: bala traçante, miolo quente e cauda que some, sempre de frente para a câmera ----------
  const gT = D(new THREE.InstancedBufferGeometry()); gT.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  const aT = new THREE.InstancedBufferAttribute(new Float32Array(maxTiros * 4), 4).setUsage(THREE.DynamicDrawUsage), aK = new THREE.InstancedBufferAttribute(new Float32Array(maxTiros), 1).setUsage(THREE.DynamicDrawUsage); gT.setAttribute('aT', aT); gT.setAttribute('aK', aK); gT.instanceCount = 0;
  const mT = D(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, uniforms: { uCor: { value: V3 }, uTam: { value: V2 } },
    vertexShader: 'attribute vec4 aT; attribute float aK; uniform vec3 uCor[6]; uniform vec2 uTam[6]; varying vec2 vU; varying float vA; varying vec3 vC; void main(){ int k = int(aK + .5); vU = position.xy; vA = aT.w; vC = uCor[k]; vec2 t = uTam[k]; vec3 dir = vec3(sin(aT.z), 0., -cos(aT.z)), c = vec3(aT.x, 1.27, aT.y); vec3 lado = normalize(cross(dir, cameraPosition - c)); float longe = max(1., distance(cameraPosition, c) * .045); gl_Position = projectionMatrix * viewMatrix * vec4(c + dir * position.y * t.y + lado * position.x * t.x * longe, 1.); }',
    fragmentShader: 'varying vec2 vU; varying float vA; varying vec3 vC; void main(){ float y = vU.y * .5 + .5, x = abs(vU.x), k = smoothstep(1., 0., x) * smoothstep(0., .8, y) * smoothstep(1., .93, y); vec3 c = mix(vC, vec3(1., .93, .78), smoothstep(.45, .95, k)) * (1. + 1.5 * k); float a = vA * k * .8; gl_FragColor = vec4(c, 1.); \n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * a, a * .25); }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  }));
  const tiros = por(gT, mT, 6);

  // ---------- estrela na boca do cano: acende com o tiro e apaga devagar (tiro seguido = brilho firme, sem piscar) ----------
  const gB = D(new THREE.InstancedBufferGeometry()); gB.setAttribute('position', gT.attributes.position);
  const aB = new THREE.InstancedBufferAttribute(new Float32Array(110 * 4), 4).setUsage(THREE.DynamicDrawUsage), aBk = new THREE.InstancedBufferAttribute(new Float32Array(110), 1).setUsage(THREE.DynamicDrawUsage); gB.setAttribute('aB', aB); gB.setAttribute('aK', aBk); gB.instanceCount = 0;
  const mB = D(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { uCor: { value: V3 } },
    vertexShader: 'attribute vec4 aB; attribute float aK; uniform vec3 uCor[6]; varying vec2 vU; varying float vA; varying vec3 vC; void main(){ vU = position.xy; vA = aB.w; vC = uCor[int(aK + .5)]; vec4 c = viewMatrix * vec4(aB.xyz, 1.); c.xy += position.xy * (.16 + .2 * aB.w); gl_Position = projectionMatrix * c; }',
    fragmentShader: 'varying vec2 vU; varying float vA; varying vec3 vC; void main(){ float r = length(vU), a = atan(vU.y, vU.x), e = .42 + .5 * pow(abs(cos(a * 2.5 + .6)), 6.), k = max(0., 1. - r / e); if (r > 1.) discard; k = k * k + max(0., 1. - r) * max(0., 1. - r) * .22; k *= min(1., vA * 1.4); gl_FragColor = vec4(mix(vec3(1., .42, .1), vec3(1., .88, .6), min(1., k * 1.6)) * 2.2, 1.); \n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * k, k * .2); }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  }));
  const bocas = por(gB, mB, 7); let nb = 0;

  // ---------- partículas ----------
  // tipos: 0 brilho, 1 pingo/pedrinha, 2 fumaça e poeira, 3 clarão de impacto, 4 fogo, 5 onda no ar, 6 fagulha acesa
  const gP = D(new THREE.BufferGeometry()), pos = new Float32Array(NP * 3), cor = new Float32Array(NP * 4), ext = new Float32Array(NP * 3);
  for (const [n, a, t] of [['position', pos, 3], ['aC', cor, 4], ['aE', ext, 3]]) gP.setAttribute(n, new THREE.BufferAttribute(a, t).setUsage(THREE.DynamicDrawUsage));
  const mP = D(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uAlt: { value: 800 }, tRuido: { value: ruido } },
    vertexShader: 'attribute vec4 aC; attribute vec3 aE; varying vec4 vC; varying vec3 vE; uniform float uAlt; void main(){ vC = aC; vE = aE; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(420., aE.x * uAlt * projectionMatrix[1][1] / -p.z); }',
    fragmentShader: `varying vec4 vC; varying vec3 vE; uniform sampler2D tRuido; void main(){ vec2 u = gl_PointCoord * 2. - 1.; float r = length(u), k = vC.a; if (r > 1.) discard; vec3 c = vC.rgb; float a = 1.; int t = int(vE.y + .5); float s = vE.z * 6.28;
      if (t == 0) { a = k * (1. - r) ; a *= a; gl_FragColor = vec4(c * a * 1.6, 0.); return; }
      if (t == 1) { a = smoothstep(1., .7, r) * min(1., k * 3.); c *= .75 + .5 * smoothstep(.5, -.6, u.y + u.x * .5); }
      else if (t == 2) { float n = texture2D(tRuido, gl_PointCoord * .3 + vE.z).r * .65 + texture2D(tRuido, gl_PointCoord * .85 + vE.z * 3.).r * .35, d = smoothstep(1., .1, r + (n - .5) * 1.5); a = d * smoothstep(0., .55, k) * .62; c *= .62 + .6 * smoothstep(.7, -.8, u.y * .8 + u.x * .5 + (n - .5) * 1.6); }
      else if (t == 3) { float an = atan(u.y, u.x) + s, q = max(0., 1. - r / (.35 + .6 * pow(abs(cos(an * 2.5)), 5.))); q = (q * q + pow(max(0., 1. - r), 3.) * .5) * min(1., k * 1.8); vec3 h = mix(c, vec3(1., .9, .7), min(1., q * 1.5)) * 2.4; gl_FragColor = vec4(h, 1.); \n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * q, q * .2); return; }
      else if (t == 4) { float n = texture2D(tRuido, gl_PointCoord * .34 + vE.z).r * .6 + texture2D(tRuido, gl_PointCoord * .9 + vE.z * 2. - k * .3).r * .4, q = smoothstep(.95, .05, r + (n - .5) * 1.7 + (1. - k) * .45); float cal = q * (.35 + .75 * k); vec3 h = mix(vec3(.12, .035, .015), vec3(.95, .2, .02), smoothstep(.08, .34, cal)); h = mix(h, vec3(1., .55, .12) * 1.7, smoothstep(.34, .62, cal)); h = mix(h, vec3(1., .86, .5) * 2.4, smoothstep(.62, .95, cal)); a = q * min(1., k * 3.); gl_FragColor = vec4(h, 1.); \n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * a, a * mix(.75, .3, smoothstep(.2, .6, cal))); return; }
      else if (t == 6) { float q = pow(1. - r, 1.5) * min(1., k * 2.5); gl_FragColor = vec4(mix(c, vec3(1., .85, .5), k * .6) * 2.6, 1.); \n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * q, 0.); return; }
      else { a = k * .4 * smoothstep(.2, .0, abs(r - .8)); }
      gl_FragColor = vec4(c, 1.); \n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * a, a); }`,
  }));
  const pontos = new THREE.Points(gP, mP); pontos.frustumCulled = false; pontos.renderOrder = 5; cena.add(pontos);
  const P = Array.from({ length: NP }, () => ({ v: 0 })); let prox = 0;
  function particula(x, y, z, vx, vy, vz, vida, tam, cresce, c, tipo, grav = 0) { const p = P[prox]; prox = (prox + 1) % NP; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.v = p.vt = vida; p.tam = tam; p.cresce = cresce; p.c = c; p.tipo = tipo; p.grav = grav; p.s = Math.random(); }
  const VERM = [.2, .008, .008], FUM = [.3, .28, .26], FUM2 = [.05, .045, .042], FOGO = [1, .36, .04], FOGO2 = [.85, .12, .02], AMAR = [1, .62, .16], PO = [.42, .36, .29], AZUL = [.2, .5, .95], BRANCO = [1, .97, .88];

  // ---------- manchas no chão ----------
  const NM = 110, gM = D(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), mM = D(new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  mM.onBeforeCompile = sh => { sh.uniforms.tRuido = { value: ruido }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUm; varying float vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUm = position.xz; vS = instanceMatrix[3].x * .37 + instanceMatrix[3].z * .21;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRuido; varying vec2 vUm; varying float vS;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat rr = length(vUm) * 2.; diffuseColor.a = smoothstep(.0, .09, texture2D(tRuido, vUm * .5 + vS).r * 1.25 + (texture2D(tRuido, vUm * 1.9 + vS).g - .5) * .35 - rr * .72 - .1) * .85;'); };
  const SANGUE = new THREE.Color('#4a0a0a'), CARVAO = new THREE.Color('#0c0a09');
  const manchas = new THREE.InstancedMesh(gM, mM, NM); manchas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NM * 3).fill(1), 3); manchas.frustumCulled = false; manchas.renderOrder = 1; manchas.count = 0; cena.add(manchas); lixo.push(manchas); let im = 0; const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), EY = new THREE.Vector3(0, 1, 0), P1 = new THREE.Vector3(), E1 = new THREE.Vector3();

  // ---------- anéis que se abrem no chão ----------
  const NA = 16, gA = D(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), mA = D(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, vertexShader: 'attribute vec4 aA; varying vec2 vU; varying vec4 vA; void main(){ vU = position.xz; vA = aA; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vU; varying vec4 vA; void main(){ float r = length(vU), q = smoothstep(.3, 0., abs(r - .74)); q *= q; if (r > 1.) discard; gl_FragColor = vec4(vA.rgb, q * vA.w * vA.w * .55); \n#include <colorspace_fragment>\n }' }));
  const aA = new THREE.InstancedBufferAttribute(new Float32Array(NA * 4), 4).setUsage(THREE.DynamicDrawUsage); gA.setAttribute('aA', aA); const aneis = new THREE.InstancedMesh(gA, mA, NA); aneis.frustumCulled = false; aneis.renderOrder = 4; cena.add(aneis); lixo.push(aneis); const AN = Array.from({ length: NA }, () => ({ t: 1, dur: 1 })); let ia = 0;
  const anel = (x, z, r, c, dur = .5, espera = 0) => { const a = AN[ia]; ia = (ia + 1) % NA; Object.assign(a, { x, z, r, c, dur, t: -espera }); };

  // ---------- marcas dos golpes do chefe: área vermelha no chão que se enche até a hora do golpe ----------
  const gK = D(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), mK = D(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'attribute vec4 aM; varying vec2 vU; varying vec4 vM; void main(){ vU = position.xz * 2.; vM = aM; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); }',
    // aM: forma (0 faixa, 1 círculo), andamento, meia largura, meio comprimento
    fragmentShader: 'varying vec2 vU; varying vec4 vM; void main(){ vec2 m = vU * vM.zw; float borda, cheio, k = vM.y; if (vM.x > .5) { float r = length(vU); if (r > 1.) discard; borda = (1. - r) * vM.z; cheio = step(r, k); } else { borda = min((1. - abs(vU.x)) * vM.z, (1. - abs(vU.y)) * vM.w); cheio = step(-vU.y, k * 2. - 1.); } vec3 c = mix(vec3(1., .3, .04), vec3(.95, .04, .02), cheio); float a = .16 + cheio * .24 + .3 * exp(-borda * 2.2); float bd = smoothstep(.17, .1, borda); c = mix(c, vec3(1.7, .55, .16), bd); a = mix(a, .92, bd); a *= smoothstep(0., .035, borda); gl_FragColor = vec4(c, a * smoothstep(0., .06, k + .02)); \n#include <colorspace_fragment>\n }' }));
  const aM = new THREE.InstancedBufferAttribute(new Float32Array(MARCAS * 4), 4).setUsage(THREE.DynamicDrawUsage); gK.setAttribute('aM', aM); const marcas = new THREE.InstancedMesh(gK, mK, MARCAS); marcas.frustumCulled = false; marcas.renderOrder = 2; marcas.count = 0; cena.add(marcas); lixo.push(marcas);

  // ---------- objetos sólidos: foguetes, pedras, porta arremessada, buracos ----------
  const mS = D(materialDesenho({}, { ruido })), mola = (P, n) => { const g = D(P.pronta()), m = new THREE.InstancedMesh(g, mS, n); m.frustumCulled = false; m.count = 0; cena.add(m); lixo.push(m); m.castShadow = true; return { m, n: 0, por(M) { if (this.n < n) m.setMatrixAt(this.n++, M); }, fechar() { m.count = this.n; m.visible = this.n > 0; m.instanceMatrix.needsUpdate = true; this.n = 0; } }; };
  const pF = new Pecas(); for (const [g, c] of foguete()) pF.por(g, c); const foguetes = mola(pF, 48);
  const pedras = mola(new Pecas().por(rocha(.62), '#8c8478').por(rocha(.36), '#6c665c', { x: .45, y: -.2 }).por(caixaRedonda(.12, 1.1, .12, .03, 1), '#b5562e', { x: -.3, y: .3, rz: .6 }), 6);
  const brasas = mola(new Pecas().por(rocha(.5), acesa('#d8481a')).por(rocha(.36), acesa('#ffb040'), { y: -.24 }).por(rocha(.36), '#2a201c', { x: .3, y: .25 }), 8);
  const bolas = mola(new Pecas().por(rocha(1.42, 2), '#e8eef2').por(rocha(.5), '#c0ccd4', { x: .9, y: .5 }).por(rocha(.45), '#c0ccd4', { x: -.8, y: -.6, z: .4 }).por(rocha(.4), '#6a665e', { y: .9, z: -.6 }), 4);
  const bombas = mola(new Pecas().por(new THREE.SphereGeometry(.34, 14, 10), '#3c4238', { s: [1, 1.7, 1] }).por(new THREE.CylinderGeometry(.352, .352, .16, 14), '#d8a020', { y: -.12 }).por(new THREE.CylinderGeometry(.12, .3, .5, 10), '#2c302a', { y: .6 }).por(caixaRedonda(.8, .4, .05, .02, 1), '#2c302a', { y: .82 }).por(caixaRedonda(.05, .4, .8, .02, 1), '#2c302a', { y: .82 }), 14);
  const gosmas = mola(new Pecas().por(new THREE.IcosahedronGeometry(.3, 1), '#7a9a24').por(new THREE.IcosahedronGeometry(.16, 1), '#a8b84a', { x: .12, y: .2 }), 8);
  const tampas = mola(new Pecas().por(new THREE.CylinderGeometry(.95, .95, .2, 20).rotateX(Math.PI / 2), '#5d6678').por(new THREE.TorusGeometry(.78, .08, 6, 20), '#9aa5b8', { z: .1 }).por(caixaRedonda(1.2, .14, .14, .03, 1), '#9aa5b8', { z: .09 }).por(caixaRedonda(.14, 1.2, .14, .03, 1), '#9aa5b8', { z: .09 }), 2);
  const portas = mola(new Pecas().por(caixaRedonda(1.9, 1.5, .26, .1, 1), '#3fa34d').por(caixaRedonda(1.5, .7, .22, .06, 1), '#86c9e8', { y: .5, z: .05 }).por(caixaRedonda(.4, .12, .12, .04, 1), '#2c2a33', { x: .5, y: -.2, z: .15 }).por(caixaRedonda(1.9, .2, .34, .06, 1), '#2c2a33', { y: -.62 }), 2);
  const minas = mola(new Pecas().por(new THREE.CylinderGeometry(.3, .36, .1, 16), '#4c5038', { y: .05 }).por(new THREE.CylinderGeometry(.17, .19, .06, 14), '#2a2c22', { y: .12 }).por(new THREE.TorusGeometry(.27, .025, 5, 18).rotateX(Math.PI / 2), '#c8a020', { y: .1 }).por(new THREE.SphereGeometry(.05, 8, 6), acesa('#ff2a14'), { y: .165 }), 24);
  // caminhão desgovernado: vem de frente (+z), farol aceso
  const pCam = new Pecas().por(caixaRedonda(2.3, 1.5, 1.9, .16, 2), '#8a2a1c', { y: 1.5, z: 2.3 }).por(caixaRedonda(2.1, .85, 1.5, .14, 2), '#8a2a1c', { y: 2.5, z: 2.15 }).por(caixaRedonda(1.9, .62, .12, .05, 1), '#8fd0ee', { y: 2.52, z: 2.9, rx: -.12 }).por(caixaRedonda(2.4, .3, .3, .06, 1), '#3a3d40', { y: .72, z: 3.3 }).por(caixaRedonda(1.5, .7, .1, .03, 1), '#1b1c1e', { y: 1.4, z: 3.26 }).por(caixaRedonda(2.4, 2.5, 5, .08, 1), '#a89a7c', { y: 2.15, z: -1.4 }).por(caixaRedonda(2.2, .25, 7.4, .05, 1), '#26282a', { y: .8, z: -.3 });
  for (const s of [-1, 1]) { pCam.por(caixaRedonda(.36, .24, .1, .04, 1), acesa('#ffe0a0'), { x: s * .86, y: 1.1, z: 3.27 }); for (const z of [2.2, -1.9, -3]) pCam.por(new THREE.CylinderGeometry(.52, .52, .36, 16).rotateZ(Math.PI / 2), '#151617', { x: s * 1.02, y: .52, z }).por(new THREE.CylinderGeometry(.24, .24, .38, 10).rotateZ(Math.PI / 2), '#83898f', { x: s * 1.02, y: .52, z }); for (let k = 0; k < 6; k++) pCam.por(caixaRedonda(.06, 2.3, .08, .02, 1), '#7c7058', { x: s * 1.21, y: 2.15, z: -3.5 + k * .85 }); }
  const caminhoes = mola(pCam, 3), passando = [];
  const gBu = D(new THREE.CircleGeometry(1, 26).rotateX(-Math.PI / 2)), mBu = D(new THREE.ShaderMaterial({ fog: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { tRuido: { value: ruido } }, vertexShader: 'varying vec2 vU; void main(){ vU = position.xz; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D tRuido; varying vec2 vU; void main(){ float a = atan(vU.y, vU.x), r = length(vU) + .07 * sin(a * 7.) + .05 * sin(a * 13. + 1.); if (r > .97) discard; float n = texture2D(tRuido, vU * .4).r; r += (n - .5) * .3; vec3 c = mix(vec3(.006), vec3(.2, .185, .165) * (.6 + n), smoothstep(.6, .9, r)); c = mix(c, vec3(.05), smoothstep(.78, .72, r) * smoothstep(-.1, -.6, vU.y) * .8); gl_FragColor = vec4(c, 1.); \n#include <colorspace_fragment>\n }' }));
  const buracos = new THREE.InstancedMesh(gBu, mBu, 4); buracos.frustumCulled = false; buracos.renderOrder = 1; buracos.count = 0; cena.add(buracos); lixo.push(buracos);

  // ---------- raios: risco quebrado do céu ao chão, some aos poucos ----------
  const NR = 10, LR = [], pR = [], iR = []; { let sx = 5; const al = () => (sx = (sx * 16807) % 2147483647) / 2147483647 - .5, nS = 11; for (let k = 0; k <= nS; k++) { const y = k / nS, x = k && k < nS ? al() * 1.5 * Math.min(1, y * 3) : 0, w = .07 + .1 * y; pR.push(x - w, y, -1, x + w, y, 1); if (k) { const a = (k - 1) * 2; iR.push(a, a + 1, a + 3, a, a + 3, a + 2); } } }
  const gR = D(new THREE.InstancedBufferGeometry()); gR.setAttribute('position', new THREE.Float32BufferAttribute(pR, 3)); gR.setIndex(iR); const aR = new THREE.InstancedBufferAttribute(new Float32Array(NR * 4), 4).setUsage(THREE.DynamicDrawUsage); gR.setAttribute('aR', aR); gR.instanceCount = 0;
  const mR = D(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, vertexShader: 'attribute vec4 aR; varying float vX, vA; void main(){ vX = position.z; vA = aR.z; vec3 r = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); vec3 p = vec3(aR.x, 0., aR.y) + r * position.x * aR.w * (.5 + .5 * vA) + vec3(0., position.y * 15., 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', fragmentShader: 'varying float vX, vA; void main(){ float x = abs(vX); float q = 1. - x; vec3 c = mix(vec3(.35, .5, 1.), vec3(1., .97, .95), smoothstep(.3, .7, q)) * 2.6; gl_FragColor = vec4(c, q * min(1., vA * 2.)); \n#include <colorspace_fragment>\n }' }));
  const raios = por(gR, mR, 6); function raio(x, z) { if (LR.length >= NR) LR.shift(); LR.push({ x, z, v: 1, s: Math.random() < .5 ? 1 : -1 }); }
  // luz local das explosões (só clareia em volta, sem clarão de tela)
  const luzExp = new THREE.PointLight('#ffa04a', 0, 16, 1.6); cena.add(luzExp);
  let comSangue = true, tempo = 0; const ALTO = sobe('soldado');
  const mat4 = (x, y, z, rx, ry, rz, e) => Mx.compose(P1.set(x, y, z), Q.setFromEuler(new THREE.Euler(rx, ry, rz)), E1.setScalar(e));

  const fx = {
    sangueLigado(s) { comSangue = s; manchas.visible = true; },
    sangue(x, y, z, n, forca = 1) { const c = comSangue ? VERM : PO; for (let i = 0; i < n; i++) particula(x + R(.12), y + R(.15), z, R(1.8) * forca, .8 + Math.random() * 2.4 * forca, -Math.random() * 3.2 * forca, .35 + Math.random() * .3, .025 + Math.random() * .045, 0, c, 1, 9); if (comSangue && n > 2) particula(x, y, z, R(.6), .4, -.6, .4, .3, .5, [.16, .012, .01], 2, 1); },
    queimado(x, z, t) { fx.mancha(x, z, t, CARVAO); },
    mancha(x, z, t, tom = SANGUE) { if (tom === SANGUE && !comSangue) return; const i = im; im = (im + 1) % NM; Q.setFromAxisAngle(EY, Math.random() * 6.28); Mx.compose(P1.set(x, .012 + i * .00008, z), Q, E1.set(t, 1, t)); manchas.setMatrixAt(i, Mx); manchas.setColorAt(i, tom); manchas.instanceColor.needsUpdate = true; manchas.count = Math.min(NM, Math.max(manchas.count, i + 1)); manchas.instanceMatrix.needsUpdate = true; },
    // impacto do tiro: clarão curto e fagulhas
    impacto(x, y, z, arma, forca = 1) { const c = COR_ARMA[arma]; particula(x + R(.08), y + R(.1), z, 0, .3, .3, .16 + forca * .05, .24 * forca, .26 * forca, c, 3); for (let i = 0; i < 3; i++) particula(x, y, z, R(3.4), 1 + Math.random() * 2.6, Math.random() * 3.4, .22 + Math.random() * .2, .045, -.02, AMAR, 6, 8); },
    faisca(x, y, z, n, c = AMAR) { for (let i = 0; i < n; i++) particula(x, y, z, R(3.4), 1 + Math.random() * 3, Math.random() * 3.5, .28 + Math.random() * .3, .05 + Math.random() * .03, -.02, c, c === AMAR ? 6 : 1, 8); },
    nuvem(x, y, z, n, c, tam, forca = 1, vida = .8) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = (.3 + Math.random()) * forca; particula(x + Math.cos(a) * tam * .3, y + R(.2), z + Math.sin(a) * tam * .3, Math.cos(a) * f, .4 + Math.random() * 1.2 * forca, Math.sin(a) * f, vida * (.6 + Math.random() * .6), tam * (.6 + Math.random() * .6), tam * .5, c, 2, -.2); } },
    explosao(x, z, raio = 3, y = .6) {
      const e = raio / 3; anel(x, z, raio * 1.3, [1, .8, .55], .4);
      for (let i = 0; i < 18; i++) { const a = Math.random() * 6.28, f = .5 + Math.random() * 2.4; particula(x + R(.35) * e, y + R(.3), z + R(.35) * e, Math.cos(a) * f * e, .8 + Math.random() * 3.2 * e, Math.sin(a) * f * e, .4 + Math.random() * .4, (.75 + Math.random() * .7) * e, .9 * e, FOGO, 4, -1.4); }
      for (let i = 0; i < 13; i++) { const a = Math.random() * 6.28, f = .4 + Math.random() * 1.7; particula(x + R(.5) * e, y + .3, z + R(.5) * e, Math.cos(a) * f * e, 1.2 + Math.random() * 2.2 * e, Math.sin(a) * f * e, 1.2 + Math.random() * 1.1, (.8 + Math.random() * .7) * e, 1.5 * e, i % 3 ? FUM2 : [.12, .11, .1], 2, -.5); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; particula(x + Math.cos(a) * .4 * e, .2, z + Math.sin(a) * .4 * e, Math.cos(a) * 5 * e, .4, Math.sin(a) * 5 * e, .8, .7 * e, 1.2 * e, PO, 2, 0); }
      for (let i = 0; i < 22; i++) { const a = Math.random() * 6.28, f = 3 + Math.random() * 6; particula(x, y, z, Math.cos(a) * f * e, 2 + Math.random() * 6, Math.sin(a) * f * e, .6 + Math.random() * .6, .06 + Math.random() * .06, -.02, i % 3 ? AMAR : FUM2, i % 3 ? 6 : 1, 11); }
      particula(x, y + .4, z, 0, .4, 0, .2, 1.8 * e, 1.6 * e, AMAR, 3);
      if (y < 1.5) fx.queimado(x, z, raio * .8);
      luzExp.position.set(x, 1.6, z); luzExp.intensity = 60 * Math.min(1.4, e);
    },
    anel,
    // inchado que estoura: jato de sangue escuro e bile, sem fogo
    estouro(x, z, raio) {
      const B = comSangue ? [.3, .3, .05] : PO; anel(x, z, raio, [.5, .5, .2], .35); fx.sangue(x, 1, z, 12, 1.4); fx.nuvem(x, .9, z, 7, B, .9, 1.8, .8); if (comSangue) fx.mancha(x, z, raio * .9);
      for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, f = 1.5 + Math.random() * 3.5; particula(x, 1, z, Math.cos(a) * f, 1.5 + Math.random() * 3.5, Math.sin(a) * f, .6 + Math.random() * .3, .05 + Math.random() * .1, 0, i % 2 ? B : comSangue ? VERM : PO, 1, 11); }
    },
    grito(x, z) { for (let i = 0; i < 3; i++) particula(x, 1.6, z + .2, 0, 0, 0, .8, .5 + i * .6, 3.4, [.9, .82, .7], 5); },
    portal(x, z, larg, bom) { const c = bom === 2 ? AMAR : bom ? AZUL : [1, .12, .06]; for (let i = 0; i < 46; i++) particula(x + R(larg), .2 + Math.random() * 2.8, z + R(.1), R(.6), R(.6), -1 - Math.random() * 3, .45 + Math.random() * .4, .1 + Math.random() * .08, -.06, c, i % 4 ? 6 : 0, 0); },
    // golpe do chefe: levanta poeira e pedras na área marcada
    golpe(m, dt) {
      if (m.caminhao) { passando.push({ x: m.x, d: m.caminhao }); fx.nuvem(m.x, .4, -m.caminhao, 8, PO, 1.1, 2.4); return; }
      const pedra = [.24, .22, .19];
      if (m.som === 'grito') { const c = [.85, .45, 1]; for (let i = 0; i < 6; i++) { const k = i / 5; particula(m.x, 1.6, -(m.d1 + (m.d0 - m.d1) * k * .4), 0, 0, 16 + i * 2, .75, .9 + i * .25, 3.2, c, 5); } return; }
      if (m.som === 'gosma') { const c = [.32, .42, .06]; anel(m.x, -m.d, m.r * 1.2, c, .45); for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28; particula(m.x + R(.3), .25, -m.d + R(.3), Math.cos(a) * 2.4, 2 + Math.random() * 2.6, Math.sin(a) * 2.4, .6, .12 + Math.random() * .16, 0, c, 1, 10); } return; }
      if (m.som === 'gelo') { const c = [.55, .85, 1]; anel(m.x, -m.d, m.r * 1.2, c, .5); for (let i = 0; i < 24; i++) { const a = Math.random() * 6.28; particula(m.x + Math.cos(a) * m.r * .5, .2, -m.d + Math.sin(a) * m.r * .5, Math.cos(a) * 2, 2.5 + Math.random() * 3.5, Math.sin(a) * 2, .7, .14 + Math.random() * .16, 0, i % 3 ? c : BRANCO, 1, 10); } return; }
      if (m.som === 'raio') { raio(m.x, -m.d); anel(m.x, -m.d, m.r * 1.2, [1, .85, .2], .45); for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28, f = 2 + Math.random() * 3; particula(m.x, .2, -m.d, Math.cos(a) * f, 1.5 + Math.random() * 3, Math.sin(a) * f, .45, .1 + Math.random() * .07, -.04, i % 2 ? [1, .85, .2] : [.4, .7, 1], 1, 7); } return; }
      if (m.bola) { const n = 22; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = 1 + Math.random() * 4; particula(m.x + R(.8), .6, -(m.d0 + 1.5) + R(.8), Math.cos(a) * f, 2 + Math.random() * 3, Math.sin(a) * f, .8, .2 + Math.random() * .3, 0, i % 3 ? BRANCO : [.75, .87, 1], i % 4 ? 1 : 2, 9); } return; }
      if (m.som === 'agua') { const c = m.forma === 'circulo'; if (c) { fx.agua(m.x, -m.d, 1.6, 44); anel(m.x, -m.d, m.r * 1.25, [.5, .9, 1], .5); } else for (let i = 0; i < 9; i++) fx.agua(m.x + R(m.larg * .4), -(m.d1 + (m.d0 - m.d1) * i / 8), 1.1, 12); return; }
      if (m.som === 'fogo') { const n = m.forma === 'circulo' ? 10 : 34, L = m.forma === 'faixa'; if (!L) anel(m.x, -m.d, m.r * 1.2, FOGO, .45); for (let i = 0; i < n; i++) { const x = m.x + R(L ? m.larg * .45 : m.r * .7), z = L ? -(m.d0 + (m.d1 - m.d0) * Math.random()) : -m.d + R(m.r * .7); particula(x, .2, z, R(.5), 2.6 + Math.random() * 3.4, R(.5), .5 + Math.random() * .4, .7 + Math.random() * .6, .5, i % 3 ? FOGO : AMAR, 4, -1); if (i % 3 === 0) particula(x, 1, z, R(.4), 1.6, R(.4), .9, .6, .6, FUM2, 2, -.4); } return; }
      if (m.vao) { for (let i = 0; i < 46; i++) { const x = m.vao.x0 + Math.random() * (m.vao.x1 - m.vao.x0), d = m.vao.d0 + Math.random() * (m.vao.d1 - m.vao.d0); particula(x, .1, -d, R(1), 1 + Math.random() * 2.5, R(1), 1.1, .25 + Math.random() * .4, 0, i % 3 ? pedra : [.4, .37, .33], 1, 14); if (i % 2) particula(x, .2, -d, R(.8), .6 + Math.random(), R(.8), .9, .9, .7, PO, 2, -.1); } return; }
      if (m.forma === 'circulo') { anel(m.x, -m.d, m.r * 1.25, m.som === 'onda' ? [.85, .45, 1] : AMAR, .5); fx.nuvem(m.x, .3, -m.d, 9, PO, .9, 2.2); for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28; particula(m.x + Math.cos(a) * m.r * .5, .2, -m.d + Math.sin(a) * m.r * .5, Math.cos(a) * 3, 3 + Math.random() * 4, Math.sin(a) * 3, .7, .12 + Math.random() * .14, 0, pedra, 1, 12); } return; }
      const n = Math.min(26, Math.round((m.d1 - m.d0) * .9)); for (let i = 0; i < n; i++) { const d = m.d0 + (m.d1 - m.d0) * (i + .5) / n, x = m.x + R(m.larg * .4); particula(x, .3, -d, R(.8), .8 + Math.random(), R(.6), .6 + Math.random() * .4, .8 + Math.random() * .5, .5, i % 2 ? PO : FUM, 2, -.2); particula(m.x + R(m.larg * .45), .15, -d, R(2), 2.5 + Math.random() * 4.5, R(2), .8, .13 + Math.random() * .14, 0, pedra, 1, 11); }
      for (let i = 0; i < 4; i++) anel(m.x, -(m.d1 + (m.d0 - m.d1) * i / 3.4), Math.min(2.6, m.larg * .5), AMAR, .4, i * .05);
    },
    agua(x, z, forca, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, f = Math.random() * 1.7 * forca; particula(x + R(.4) * forca, .2, z + R(.4) * forca, Math.cos(a) * f, (2.5 + Math.random() * 5) * Math.min(1.6, forca), Math.sin(a) * f, .7 + Math.random() * .4, .06 + Math.random() * .13, 0, i % 3 ? [.42, .55, .6] : [.8, .86, .88], 1, 10); if (i % 5 === 0) particula(x + R(.6), .6, z + R(.6), R(1), 2, R(1), .6, .6 * forca, .6, [.8, .95, 1], 2, .4); } },
    brasa(x, y, z) { particula(x, y, z, R(.5), 1.6 + Math.random(), R(.5), .9, .06, -.02, FOGO, 6, -.6); },
    pingo(x, y, z) { particula(x, y, z, R(.4), 0, R(.4), .8, .07, 0, [.42, .55, .6], 1, 9); },
    pouso(x, z, r) { anel(x, z, r * 2.8, PO, .6); fx.nuvem(x, .4, z, 22, PO, 1.6, 5, 1.1); for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, f = 3 + Math.random() * 6; particula(x + Math.cos(a) * r, .2, z + Math.sin(a) * r, Math.cos(a) * f, 3 + Math.random() * 6, Math.sin(a) * f, .9, .14 + Math.random() * .2, 0, FUM, 1, 12); } },
    confete(x, y, z, n = 60) { const C = [AMAR, AZUL, [1, .15, .1], [.2, .85, .25], BRANCO]; for (let i = 0; i < n; i++) particula(x + R(4), y + Math.random() * 3, z + R(3), R(1.6), 2 + Math.random() * 3, R(1.6), 1.6 + Math.random() * 1.2, .13 + Math.random() * .07, -.03, C[i % 5], 1, 2.6); },
    chama(x, y, z, dx, forca) { const f = 8.5 + Math.random() * 2.5; particula(x, y, z, dx * f + R(.7), .25 + R(.5), -f, .62 + Math.random() * .22, .22, 1.25 * forca, Math.random() < .25 ? AMAR : Math.random() < .6 ? FOGO : FOGO2, 4, -.7); },
    altura(px) { mP.uniforms.uAlt.value = px / 2; },
    // S = simulação; pos = função que diz onde fica a boca do cano
    atualizar(dt, S) {
      tempo += dt; let n = 0;
      for (const t of S.tiros) { if (t.arma === 4) { const a = Math.atan2(t.vx, t.vel); foguetes.por(mat4(t.x, 1.35, -t.d, 0, -a, (t.nasceu * 7 + t.d * .5) % 6.28, 1.25)); if (dt) { particula(t.x + R(.05), 1.35 + R(.05), -t.d + .5, R(.3), .2, 1.5, .7, .3, .5, FUM, 2, -.2); particula(t.x, 1.35, -t.d + .42, 0, 0, 2, .16, .34, -.1, AMAR, 4); } continue; } if (n >= maxTiros) break; if (S.tiros.length > 130 && ((t.nasceu * 977 + t.x0 * 131) | 0) % 5 > (S.tiros.length > 260 ? 1 : 2)) continue; /* com muita gente atirando, só parte das balas deixa rastro */ aT.array.set([t.x, -t.d, Math.atan2(t.vx, t.vel), Math.min(1, t.resta / 4)], n * 4); aK.array[n++] = t.arma; }
      gT.instanceCount = n; for (const [a, t] of [[aT, 4], [aK, 1]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * t); a.needsUpdate = true; }
      nb = 0; for (const s of S.soldados) { if (s.calor < .08) continue; const arma = s.arma || S.arma, pg = ARMAS[arma].pegada, p = PEGADAS[pg].pos, py = p[1] + ALTO, [bz, by] = BOCA[pg]; if (arma === 5) { if (dt && s.calor > .4) for (let i = 0; i < 2; i++) fx.chama(s.x - p[0], py + by, -s.d - p[2] - bz, s.mira || 0, 1); continue; } if (nb < 110) { aB.array.set([s.x - p[0], py + by, -s.d - p[2] - bz - .05, s.calor * (arma === 4 ? 1.8 : .9)], nb * 4); aBk.array[nb++] = arma; } }
      gB.instanceCount = nb; aB.needsUpdate = aBk.needsUpdate = true;
      for (const z of S.zumbis) if (z.fogo > 0 && dt && Math.random() < .25) particula(z.x + R(.2), .4 + Math.random() * .9, -z.d + .1, R(.3), 1.2, 0, .4, .32, .1, FOGO, 4, -1);
      // marcas, pedras que caem e porta arremessada
      let k = 0; for (const m of S.marcas) { if (k >= MARCAS) break; const q = Math.min(1, m.t / m.dur), w = m.forma === 'faixa' ? m.larg : m.r * 2, h = m.forma === 'faixa' ? m.d1 - m.d0 : m.r * 2, cd = m.forma === 'faixa' ? (m.d0 + m.d1) / 2 : m.d; Mx.compose(P1.set(m.x, .035, -cd), Q.identity(), E1.set(w, 1, h)); marcas.setMatrixAt(k, Mx); aM.array.set([m.forma === 'faixa' ? 0 : 1, q, w / 2, h / 2], k * 4); k++;
        const falta = m.dur - m.t; if (m.cai === 'bomba') { if (falta < .8) bombas.por(mat4(m.x, falta * 17 + .5, -m.d + falta * 5, .28, tempo * 2, 0, 1.15)); } else if (m.cai && falta < .65) (m.cai === 'brasa' ? brasas : pedras).por(mat4(m.x, falta * 18 + .5, -m.d, tempo * 6, tempo * 4, 0, 1.1)); if (m.cai === 'brasa' && falta < .65 && dt) particula(m.x, falta * 18 + .9, -m.d, R(.4), 1, R(.4), .3, .5, .2, FOGO, 4); if (m.bola && falta < .95) { const f = 1 - falta / .95, dd = m.d1 + (m.d0 + 1.5 - m.d1) * f; bolas.por(mat4(m.x, 1.25, -dd, tempo * 9, 0, .2, 1)); if (dt) particula(m.x + R(.9), .3, -dd - 1, R(1), 1 + Math.random(), -1, .5, .45, .3, [.92, .96, 1], 2, -.1); } if (m.cospe) { const f = q; gosmas.por(mat4(m.cospe.x + (m.x - m.cospe.x) * f, 1.3 + Math.sin(f * Math.PI) * 4.2 - f * 1.1, -(m.cospe.d + (m.d - m.cospe.d) * f), tempo * 5, 0, tempo * 4, 1)); if (dt && Math.random() < .4) particula(m.cospe.x + (m.x - m.cospe.x) * f, 1.2 + Math.sin(f * Math.PI) * 4.2 - f, -(m.cospe.d + (m.d - m.cospe.d) * f), 0, 0, 0, .35, .16, -.05, [.32, .42, .06], 1, 5); } if (m.caminhao && falta < 1.7) { const dd = m.caminhao + falta * 26; caminhoes.por(mat4(m.x + Math.sin(tempo * 7) * .06, 0, -dd, 0, Math.sin(tempo * 3) * .04, 0, 1)); if (dt && Math.random() < .5) particula(m.x + R(1), .3, -dd - 4, R(.6), .5, -1, .8, .7, 1, PO, 2, -.1); } if (m.lanca && falta < .6 && S.chefe) { const f = 1 - falta / .6; ((S.chefe.T.visual || S.chefe.id) === 'tampa' ? tampas : portas).por(mat4(S.chefe.x + (m.x - S.chefe.x) * Math.min(1, f * 1.6), 3.4 * (1 - f) + .9, -(S.chefe.d - 1 + (S.d + S.frente - 2 - S.chefe.d) * f), Math.PI / 2 - .3, 0, tempo * 14, 1.25)); } }
      for (let i = passando.length - 1; i >= 0; i--) { const c = passando[i]; c.d -= 26 * dt; if (c.d < S.d - 26) { passando.splice(i, 1); continue; } caminhoes.por(mat4(c.x + Math.sin(tempo * 7) * .06, 0, -c.d, 0, Math.sin(tempo * 3) * .04, 0, 1)); }
      for (const q of S.minas) if (q.d < S.d + 90) minas.por(mat4(q.x, 0, -q.d, 0, q.d, 0, 1));
      for (let i = LR.length - 1; i >= 0; i--) if ((LR[i].v -= dt * 2.4) <= 0) LR.splice(i, 1); LR.forEach((r, i) => aR.array.set([r.x, r.z, r.v, r.s], i * 4)); gR.instanceCount = LR.length; raios.visible = LR.length > 0; aR.needsUpdate = true;
      marcas.count = k; marcas.visible = k > 0; marcas.instanceMatrix.needsUpdate = aM.needsUpdate = true; foguetes.fechar(); pedras.fechar(); portas.fechar(); brasas.fechar(); gosmas.fechar(); bombas.fechar(); tampas.fechar(); bolas.fechar(); minas.fechar(); caminhoes.fechar();
      if (S.adrT > 0 && dt) for (let i = 0; i < 2; i++) { const s = S.soldados[Math.floor(Math.random() * S.soldados.length)]; if (s) particula(s.x + R(.25), .15, -s.d + .2, 0, 1.6 + Math.random(), 1.2, .5, .13, -.05, i ? AMAR : FOGO, 1, -.5); }
      k = 0; for (const b of S.buracos) { const e = b.r * Math.min(1, b.t * 5, Math.max(0, (b.dur - b.t) * 2)); Mx.compose(P1.set(b.x, .02, -b.d), Q.setFromAxisAngle(EY, b.x * 3), E1.set(e, 1, e)); buracos.setMatrixAt(k++, Mx); } buracos.count = k; buracos.visible = k > 0; buracos.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NA; i++) { const a = AN[i]; a.t += dt; const q = Math.min(1, Math.max(0, a.t / a.dur)), vivo = a.t > 0 && q < 1, e = vivo ? a.r * (.25 + .75 * (1 - (1 - q) ** 2)) : 0; Mx.compose(P1.set(a.x || 0, .05, a.z || 0), Q.identity(), E1.set(e, 1, e)); aneis.setMatrixAt(i, Mx); aA.array.set([...(a.c || BRANCO), vivo ? 1 - q : 0], i * 4); } aneis.instanceMatrix.needsUpdate = aA.needsUpdate = true;
      for (let i = 0; i < NP; i++) {
        const p = P[i], o = i * 4, e = i * 3; if (p.v <= 0) { if (ext[e]) { ext[e] = 0; cor[o + 3] = 0; pos[e + 1] = -99; } continue; }
        p.v -= dt; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.tipo === 2 || p.tipo === 4) { const q = 1 - dt * (p.tipo === 2 ? 1.6 : .9); p.vx *= q; p.vz *= q; } if (p.y < .03 && p.grav > 0) { p.y = .03; p.vx = p.vz = p.vy = 0; }
        const q = Math.max(0, p.v / p.vt); pos[e] = p.x; pos[e + 1] = p.y; pos[e + 2] = p.z; cor[o] = p.c[0]; cor[o + 1] = p.c[1]; cor[o + 2] = p.c[2]; cor[o + 3] = q; ext[e] = Math.max(.001, p.tam + p.cresce * (p.tipo === 3 ? 1 - q * q : 1 - q)); ext[e + 1] = p.tipo; ext[e + 2] = p.s;
      }
      gP.attributes.position.needsUpdate = gP.attributes.aC.needsUpdate = gP.attributes.aE.needsUpdate = true;
      luzExp.intensity = Math.max(0, luzExp.intensity - dt * 130);
    },
    limpar() { LR.length = 0; passando.length = 0; for (const p of P) p.v = 0; for (const a of AN) a.t = 9; manchas.count = 0; im = 0; luzExp.intensity = 0; },
    dispose() { for (const o of lixo) o.dispose(); for (const o of [raios, tiros, bocas, pontos, manchas, aneis, marcas, buracos, luzExp, ...[bombas, minas, caminhoes, foguetes, pedras, portas, brasas, gosmas, tampas, bolas].map(q => q.m)]) o.removeFromParent(); },
  };
  return fx;
}
