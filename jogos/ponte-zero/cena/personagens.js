// Multidões: cada tipo de personagem é desenhado de uma vez só (InstancedMesh), animado pela placa de vídeo.
import * as THREE from 'three';
import { gravarMovimentos, NB, proporcaoJuntas, proporcaoMalha } from './animacoes.js';
import { MAT, RELEVO, paleta, contorno, reflete } from './desenho.js';

const ESCALA = 1 / 14000;

export async function carregarModelos(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('modelos: ' + r.status);
  const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), ini = 4 + n;
  const le = (T, [o, c]) => new T(buf.slice(ini + o, ini + o + c * T.BYTES_PER_ELEMENT)), out = {};
  for (const nome in cab.modelos) {
    const m = cab.modelos[nome];
    out[nome] = {
      juntas: m.juntas,
      lods: m.lods.map(l => {
        const g = new THREE.BufferGeometry(), q = le(Int16Array, l.p), p = new Float32Array(q.length);
        for (let i = 0; i < q.length; i++) p[i] = q[i] * ESCALA;
        g.setAttribute('position', new THREE.BufferAttribute(p, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(tres(le(Int8Array, l.n)), 3, true));
        g.setAttribute('aB', new THREE.BufferAttribute(le(Uint8Array, l.b), 4)); g.setAttribute('aW', new THREE.BufferAttribute(le(Uint8Array, l.w), 4, true));
        g.setIndex(new THREE.BufferAttribute(le(Uint16Array, l.i), 1));
        return g;
      }),
    };
  }
  return out;
}
function tres(a) { const n = a.length / 4, r = new Int8Array(n * 3); for (let i = 0; i < n; i++) { r[i * 3] = a[i * 4]; r[i * 3 + 1] = a[i * 4 + 1]; r[i * 3 + 2] = a[i * 4 + 2]; } return r; }

// ruído usado para manchas de tinta, sujeira, nuvens e sangue (R=manchas, G=médio, B=fio, A=respingos)
export function texturaRuido() {
  const N = 256, d = new Uint8Array(N * N * 4);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const camada = per => { const g = Float32Array.from({ length: per * per }, rnd); return (x, y) => { const u = x / N * per, v = y / N * per, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, f = t => t * t * (3 - 2 * t), q = (m, n) => g[((n + per) % per) * per + (m + per) % per]; return (q(i, j) * (1 - f(a)) + q(i + 1, j) * f(a)) * (1 - f(b)) + (q(i, j + 1) * (1 - f(a)) + q(i + 1, j + 1) * f(a)) * f(b); }; };
  const A = [4, 8, 16, 32, 64].map(camada), B = [16, 32, 64, 128].map(camada), C = [8, 16, 32].map(camada), D = camada(5);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = (y * N + x) * 4;
    d[o] = 255 * (A[0](x, y) * .4 + A[1](x, y) * .3 + A[2](x, y) * .18 + A[3](x, y) * .08 + A[4](x, y) * .04);
    d[o + 1] = 255 * (B[0](x, y) * .4 + B[1](x, y) * .3 + B[2](x, y) * .2 + B[3](x, y) * .1);
    d[o + 2] = 255 * (.5 + .25 * Math.sin(x * Math.PI / 2) * Math.sin(y * Math.PI / 2) + (rnd() - .5) * .4);
    d[o + 3] = 255 * Math.min(1, Math.max(0, (C[0](x, y) * .5 + C[1](x, y) * .3 + C[2](x, y) * .2 - .5) * 5 + .35) * (.4 + D(x, y)));
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

const OSSOS = /* glsl */`
  attribute vec4 aB; attribute vec4 aW; attribute vec4 aAnim;
  uniform highp sampler2D tOssos;
  mat4 ossoMat(int b, int q) { vec4 x = texelFetch(tOssos, ivec2(b * 3, q), 0), y = texelFetch(tOssos, ivec2(b * 3 + 1, q), 0), z = texelFetch(tOssos, ivec2(b * 3 + 2, q), 0);
    return mat4(x.x, y.x, z.x, 0., x.y, y.y, z.y, 0., x.z, y.z, z.z, 0., x.w, y.w, z.w, 1.); }
  mat4 pele() { int q = int(aAnim.x); return ossoMat(int(aB.x), q) * aW.x + ossoMat(int(aB.y), q) * aW.y + ossoMat(int(aB.z), q) * aW.z; }
`;
// canos da metralhadora giram em volta do próprio eixo (altura .02)
const GIRA = `if (aB.w > 23.5 && aB.w < 24.5) { float cg = cos(uGiro), sg = sin(uGiro); posO.y -= .02; posO.xy = mat2(cg, sg, -sg, cg) * posO.xy; posO.y += .02; nO.xy = mat2(cg, sg, -sg, cg) * nO.xy; }`;
function ligarOssos(sh, tex) {
  sh.uniforms.tOssos = { value: tex };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + OSSOS).replace('#include <begin_vertex>', 'mat4 mPele = pele();\nvec3 transformed = (mPele * vec4(position, 1.)).xyz;');
}

// Cores, aspereza e relevo por material. TIPO 0 = soldado, 1 = zumbi, 2 = chefe. vAn.y = semente, vAn.w = variação
const CORES = /* glsl */`
  vec4 n1 = texture2D(tRuido, vRep.xy * 1.15 + vRep.z * .9 + vAn.y * 7.31), n2 = texture2D(tRuido, vRep.xy * 4.3 + vRep.zx * 3.1 + vAn.y * 3.7);
  float s1 = fract(vAn.y * 13.17), s2 = fract(vAn.y * 37.71), s3 = fract(vAn.y * 91.3), s4 = fract(vAn.y * 173.9);
  int mt = int(vMat + .5); vec3 c = uPal[mt]; int va = int(vAn.w + .05); float luz = 0., rug = .86, met = 0., dobra = .5;
  bool pano = mt == 1 || mt == 2 || mt == 10 || mt == 11, chapa = mt == 15 || mt == 24 || mt == 26;
  if (chapa) { rug = .4; met = .75; dobra = .05; } else if (mt == 12) { rug = .5; dobra = .05; } else if (mt == 3) { rug = .62; dobra = .3; } else if (mt == 7) { rug = .12; met = .2; dobra = 0.; } else if (mt == 0) { rug = .6; dobra = .3; } else if (mt == 14 || mt == 16 || mt == 17 || mt == 18 || mt == 23) { rug = .45; met = .15; dobra = .06; } else if (mt == 8 || mt == 9) { rug = .2; dobra = 0.; }
  #if TIPO == 0
    vec3 K = va == 1 ? vec3(.62, .36, .03) : va == 2 ? vec3(.46, .035, .025) : va == 3 ? vec3(.2, .08, .3) : va == 4 ? vec3(.6, .56, .46) : vec3(.05, .2, .42);
    // farda camuflada com as cores do lugar
    float m1 = n1.r * .75 + n2.r * .25, m2 = texture2D(tRuido, vRep.yz * 1.4 + vRep.x * .8 + s1).r; vec3 camo = m1 > .56 ? uCamo[2] : m2 > .54 ? uCamo[1] : uCamo[0]; camo = m1 < .4 ? uCamo[2] * .55 : camo;
    if (mt == 0) c = s1 < .34 ? uPal[0] : s1 < .62 ? vec3(.32, .17, .1) : s1 < .84 ? vec3(.13, .065, .04) : vec3(.62, .38, .27);
    else if (mt == 6) c = s2 < .5 ? vec3(.03, .02, .015) : s2 < .8 ? vec3(.1, .05, .025) : vec3(.24, .15, .07);
    else if (mt == 5) { c = camo * 1.06; rug = .7; dobra = .12; float fx = step(1.425, vRep.y) * step(vRep.y, 1.468); c = mix(c, K, fx * .95); } // faixa colorida no capacete: quem é quem
    else if (mt == 4) { c = mix(uCamo[1] * .72, K * .5, va > 0 ? .6 : 0.); dobra = .35; c *= .8 + .2 * step(.18, fract(vRep.y * 13.)); }
    else if (mt == 1 || mt == 2) c = camo;
    else if (mt == 10) { c = uCamo[1] * .85; if (va > 0) c = mix(c, K, .3); c *= .8 + .2 * step(.14, fract(vRep.y * 9.)); }
    else if (mt == 11) c = va > 0 ? K : uCamo[0] * .7;
    c *= 1. - .35 * smoothstep(.5, .05, vRep.y) * n1.g * 1.6;
  #elif TIPO == 1
    // 9 caçador, 10 escavador, 11 ninhada, 12 filhote, 13 gigante
    // va: 0 comum, 1 corredor, 2 cuspidor, 3 escudeiro, 4 inchado, 5 rastejador, 6 saltador, 7 gritadora, 8 elite
    bool fogo = fract(vAn.w + .1) > .4;
    if (mt == 0) {
      c = s1 < .4 ? vec3(.24, .27, .17) : s1 < .72 ? vec3(.2, .25, .22) : vec3(.33, .3, .2); if (va == 1) c = vec3(.38, .22, .15); if (va == 2) c = vec3(.27, .15, .27); if (va == 4) c = vec3(.42, .36, .1); if (va == 6) c = vec3(.27, .16, .14); if (va == 7) c = vec3(.45, .44, .42); if (va == 8) c = vec3(.17, .1, .1); if (va == 9) c = vec3(.2, .13, .12); if (va == 10) c = vec3(.3, .2, .11); if (va == 11) c = vec3(.46, .2, .24); if (va == 12) c = vec3(.55, .3, .3); if (va == 13) c = vec3(.21, .1, .085);
      c = mix(c, c * vec3(.45, .3, .34), smoothstep(.5, .62, n1.r)); float veia = 1. - smoothstep(.0, .02, abs(n2.r - .5)); c = mix(c, vec3(.1, .05, .09), veia * .45); rug = .5;
      if (va == 4) { float pu = smoothstep(.62, .7, n2.g); c = mix(c, vec3(.75, .62, .08), pu); luz = pu * .35; }
      if (va == 11) { float pu = smoothstep(.6, .68, n2.g); c = mix(c, vec3(.85, .3, .3), pu); luz = pu * .3; }
      if (va == 13) { float fe = 1. - smoothstep(.0, .035, abs(n1.r - .5)); c = mix(c, vec3(.95, .2, .03), fe); luz = fe * 1.1; }
    }
    else if (mt == 1) {
      // roupas de gente comum, e algumas de trabalho: polícia, enfermagem, obra, escritório
      float r = s2 * 9.; c = r < 1. ? vec3(.34, .31, .27) : r < 2. ? vec3(.17, .055, .045) : r < 3. ? vec3(.07, .1, .17) : r < 4. ? vec3(.32, .33, .34) : r < 5. ? vec3(.09, .15, .11) : r < 6. ? vec3(.04, .055, .1) : r < 7. ? vec3(.28, .43, .42) : r < 8. ? vec3(.62, .22, .03) : vec3(.42, .4, .36);
      if (r >= 7. && r < 8.) { c = mix(c, vec3(.7, .7, .55), step(.62, fract(vRep.y * 6.5))); }
      else if (r >= 3. && r < 4.) { vec2 q = step(.55, fract(vRep.xy * 11.)); c *= .62 + .2 * (q.x + q.y); }
      else if (r < 1.) c *= .7 + .3 * step(.5, fract(vRep.y * 9.));
      if (va == 1) c = vec3(.19, .05, .035); if (va == 2) c = vec3(.27, .3, .06); if (va == 3) c = vec3(.03, .04, .065); if (va == 7) c = vec3(.5, .48, .45); if (va == 8) c = vec3(.045, .04, .045); if (va == 9) c = vec3(.09, .035, .03); if (va == 10) c = vec3(.25, .17, .09); if (va == 11) c = vec3(.3, .24, .28); if (va == 13) c = vec3(.05, .035, .035);
    }
    else if (mt == 2) c = s3 < .4 ? vec3(.06, .07, .1) : s3 < .7 ? vec3(.13, .1, .07) : vec3(.05, .05, .055);
    else if (mt == 6) { c = s2 < .4 ? vec3(.02, .017, .015) : s2 < .7 ? vec3(.1, .055, .03) : vec3(.25, .24, .22); if (va == 7) c = vec3(.4, .4, .38); }
    else if (mt == 8) { c = va == 8 ? vec3(1., .1, .03) : va == 1 ? vec3(1., .4, .1) : va == 9 || va == 13 ? vec3(1., .55, .05) : vec3(.85, .82, .6); luz = va == 8 || va == 9 || va == 13 ? 1.6 : .35; }
    else if (mt == 11) c = s1 < .5 ? vec3(.25, .04, .035) : vec3(.06, .11, .2);
    if (pano) { float ras = smoothstep(.66, .7, n2.a * .5 + n1.g * .62); c = mix(c, vec3(.13, .07, .06), ras * .8); c *= .62 + .5 * n1.g; }
    if (mt <= 3 || mt == 6 || mt == 9) { float sang = smoothstep(.6, .72, n1.a * (.6 + s1 * .4) + (mt == 0 ? .05 : 0.)) * uSangue; c = mix(c, vec3(.13, .006, .006), sang); rug = mix(rug, .24, sang); }
    if (fogo) { c = mix(c, vec3(.03, .022, .02), .72); luz += smoothstep(.6, .7, n2.g) * .5; }
  #else
    c *= .66 + .62 * mix(n1.r, n2.g, .4);
    if (mt == 0) { float veia = 1. - smoothstep(.0, .016, abs(n1.r - .5)); c = mix(c, c * vec3(.4, .25, .28), veia * .6); float fer = smoothstep(.66, .74, n1.a * .7 + n2.g * .3); c = mix(c, vec3(.2, .03, .02), fer); rug = mix(.52, .22, fer); dobra = .8; }
    else if (mt == 21) c = fract(vRep.z * 2.6 + vRep.y * 1.2) < .5 ? uPal[16] : uPal[17];
    else if (mt == 8) { c = mix(uPal[8], vec3(.9, .34, .06), .8) * .7; luz = .9; }
    if (chapa || mt == 14 || mt == 16) { float fer = smoothstep(.5, .64, n1.r * .6 + n2.g * .4); c = mix(c, vec3(.2, .075, .03), fer * .8); rug += fer * .4; met *= 1. - fer; }
  #endif
  if (mt == 25) { luz = 2.2; } if (mt == 7) luz = max(luz, .06);
  if (chapa || mt == 12) c *= .8 + .4 * n2.g;
  diffuseColor.rgb = c * mix(.32, 1., vAO);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.9, .32, .2), vAn.z * (TIPO == 2 ? .16 : .42));
  float altP = (n1.r * 1.3 + n2.r * .5 + (pano ? n2.b * .06 : 0.)) * dobra * .05;
`;

// fardas por lugar: três cores de camuflagem
export const FARDAS = { mata: ['#565c3c', '#3b4229', '#2a2a1c'], areia: ['#8f7c58', '#6e5c3e', '#4c3f2c'], neve: ['#d4d6d0', '#8e9284', '#4e5444'], cidade: ['#74766c', '#54584c', '#34372e'] };
// "pal" é a paleta; tex é a textura com as poses
export function materialPersonagem(tipo, tex, ruido, pal, comReflexo = true) {
  const m = new THREE.MeshStandardMaterial({ roughness: .8 }); if (comReflexo) reflete(m, .75);
  m.userData.u = { uSangue: { value: 1 }, uPal: { value: pal }, uGiro: { value: 0 }, uCamo: { value: FARDAS.mata.map(c => new THREE.Color(c)) } };
  m.defines = { ...m.defines, TIPO: tipo };
  m.onBeforeCompile = sh => {
    ligarOssos(sh, tex); sh.uniforms.tRuido = { value: ruido }; Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGiro; varying vec3 vRep; varying vec4 vAn; flat varying float vMat; varying float vAO; flat varying float vArma;')
      .replace('#include <beginnormal_vertex>', `vec3 posO = position, nO = normal; ${GIRA}\nmat4 mN = pele();\nvec3 objectNormal = mat3(mN) * nO;\nvRep = position; vAn = aAnim; vMat = aB.w; vAO = aW.w; vArma = float(aB.x > 15.5);`)
      .replace('mat4 mPele = pele();\nvec3 transformed = (mPele * vec4(position, 1.)).xyz;', 'vec3 transformed = (mN * vec4(posO, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D tRuido; uniform vec3 uPal[${MAT.NUM}]; uniform vec3 uCamo[3]; uniform float uSangue; varying vec3 vRep; varying vec4 vAn; flat varying float vMat; varying float vAO; flat varying float vArma;`)
      .replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n' + RELEVO).replace('#include <color_fragment>', CORES)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rug + (n2.g - .5) * .2, .06, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = met;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (vViewPosition.z < (TIPO == 2 ? 60. : 24.)) normal = relevo(normal, altP);')
      // luz própria e um contraluz suave do céu, que separa o personagem do chão
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += c * luz; { vec3 nM = inverseTransformDirection(normal, viewMatrix); float fr = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); totalEmissiveRadiance += (diffuseColor.rgb * .8 + .03) * fr * smoothstep(-.1, .7, nM.y) * .8; }`);
  };
  m.customProgramCacheKey = () => 'ssreal' + tipo;
  return m;
}
export function contornoPersonagem() { return contorno(); }
export function sombraPersonagem(tex) {
  const invis = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); invis.onBeforeCompile = sh => ligarOssos(sh, tex); invis.customProgramCacheKey = () => 'ssInvis';
  const prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); prof.onBeforeCompile = sh => ligarOssos(sh, tex); prof.customProgramCacheKey = () => 'ssProf';
  return [invis, prof];
}

// Uma multidão com vários níveis de detalhe. A cada quadro: limpar(), por(...) para cada personagem, fechar().
export class Multidao {
  constructor(cena, modelo, nome, { max, tipo, ruido, pal = {}, lods = [0, 1, 2], limites = [14, 30], comContorno = 0, reflexo = true }) {
    this.nome = nome; this.J0 = modelo.juntas; this.mov = gravarMovimentos(nome, proporcaoJuntas(nome, modelo.juntas)); this.max = max; this.limites = limites; this.grupo = new THREE.Group(); cena.add(this.grupo);
    for (const g of modelo.lods) proporcaoMalha(nome, g, modelo.juntas); this.mat = materialPersonagem(tipo, this.mov.tex, ruido, paleta(pal), reflexo); this.matC = contornoPersonagem();
    this.malhas = lods.map(l => this.#malha(modelo.lods[l], this.mat, max));
    // contorno só nos modelos de perto
    this.bordas = this.malhas.slice(0, comContorno).map(b => this.#irma(b, this.matC));
    // sombra: usa o modelo mais simples
    const [invis, prof] = sombraPersonagem(this.mov.tex);
    this.sombra = this.#malha(modelo.lods.at(-1), invis, max); this.sombra.castShadow = true; this.sombra.customDepthMaterial = prof; this.sombra.renderOrder = -1; this.extras = [invis, prof];
    this.acessorios = []; this.n = []; this.M = new THREE.Matrix4();
  }
  #malha(geo, mat, max) {
    const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index);
    const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aAnim', a);
    const m = new THREE.InstancedMesh(g, mat, max); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; this.grupo.add(m); return m;
  }
  // mesma malha e mesmas posições, outro material
  #irma(b, mat) { const m = new THREE.InstancedMesh(b.geometry, mat, 1); m.instanceMatrix = b.instanceMatrix; m.frustumCulled = false; m.count = 0; m.userData.base = b; this.grupo.add(m); return m; }
  // arma na mão (cada arma tem a própria lista, então cada soldado pode levar uma diferente)
  acessorio(geo, borda = false) { proporcaoMalha(this.nome, geo, this.J0); const m = this.#malha(geo, this.mat, this.max); m.receiveShadow = false; const a = { m, geo, n: 0, b: borda ? this.#irma(m, this.matC) : null }; this.acessorios.push(a); return this.acessorios.length - 1; }
  quadro(clipe, fase, volta = true) { const c = this.mov.clipes[clipe]; return c.ini + Math.min(c.n - 1, Math.floor(volta ? (((fase % 1) + 1) % 1) * c.n : fase * c.n)); }
  limpar() { this.n = this.malhas.map(() => 0); this.ns = 0; for (const a of this.acessorios) a.n = 0; }
  por(x, y, z, ang, escX, escY, quadro, semente, dano, dist, extra = 0, sombra = true, arma = -1) {
    let l = 0; while (l < this.limites.length && l < this.malhas.length - 1 && dist > this.limites[l]) l++;
    const m = this.malhas[l], i = this.n[l]; if (i >= this.max) return;
    const c = Math.cos(ang), s = Math.sin(ang), e = this.M.elements;
    e[0] = c * escX; e[2] = -s * escX; e[5] = escY; e[8] = s * escX; e[10] = c * escX; e[12] = x; e[13] = y; e[14] = z;
    const grava = (q, k) => { q.instanceMatrix.array.set(e, k * 16); const a = q.geometry.attributes.aAnim.array, o = k * 4; a[o] = quadro; a[o + 1] = semente; a[o + 2] = dano; a[o + 3] = extra; };
    grava(m, i); this.n[l]++;
    if (sombra && this.ns < this.max) grava(this.sombra, this.ns++);
    if (arma >= 0) { const a = this.acessorios[arma]; if (a.n < this.max) grava(a.m, a.n++); }
  }
  fechar() {
    const envia = (m, n) => { m.count = n; m.visible = n > 0; if (!n) return; for (const [at, t] of [[m.instanceMatrix, 16], [m.geometry.attributes.aAnim, 4]]) { at.clearUpdateRanges(); at.addUpdateRange(0, n * t); at.needsUpdate = true; } };
    this.malhas.forEach((m, i) => envia(m, this.n[i])); envia(this.sombra, this.ns);
    for (const a of this.acessorios) { envia(a.m, a.n); if (a.b) { a.b.count = a.n; a.b.visible = a.n > 0 && a.n <= (this.maxBordaArma ?? 1e9); } }
    for (const b of this.bordas) { b.count = b.userData.base.count; b.visible = b.count > 0; }
  }
  dispose() {
    this.mov.tex.dispose(); this.mat.dispose(); this.matC.dispose(); for (const x of this.extras) x.dispose();
    for (const m of [...this.malhas, ...this.bordas, this.sombra, ...this.acessorios.flatMap(a => a.b ? [a.m, a.b] : [a.m])]) { m.geometry.dispose(); m.dispose(); }
    for (const a of this.acessorios) a.geo.dispose();
    this.grupo.removeFromParent();
  }
}
export { NB };
