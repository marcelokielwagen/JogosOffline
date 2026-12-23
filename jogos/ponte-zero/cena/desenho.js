// Acabamento realista: luz contínua, reflexo do céu, relevo e sujeira, usado por personagens, armas e cenário.
import * as THREE from 'three';

// materiais gravados nos modelos (o mesmo número em ferramentas/ponte-zero/personagens.js)
export const MAT = { pele: 0, roupa: 1, calca: 2, couro: 3, colete: 4, capacete: 5, cabelo: 6, visor: 7, olho: 8, boca: 9, mochila: 10, lenco: 11, preto: 12, osso: 13, amarelo: 14, metal: 15, vermelho: 16, branco: 17, laranja: 18, borracha: 19, madeira: 20, listra: 21, unha: 22, azul: 23, gira: 24, brilho: 25, cano: 26, NUM: 28 };
const BASE = { pele: '#b98465', roupa: '#5b6146', calca: '#6a6449', couro: '#3c2a1e', colete: '#3f4433', capacete: '#4c523b', cabelo: '#2c1d14', visor: '#3b5560', olho: '#e8e4d8', boca: '#4a1518', mochila: '#6b5d40', lenco: '#8a5a34', preto: '#1a1a1b', osso: '#cfc4a6', amarelo: '#d29a17', metal: '#6d7378', vermelho: '#9c261d', branco: '#d6d1c4', laranja: '#c9601c', borracha: '#1b1c1e', madeira: '#6f4a2c', listra: '#d6d1c4', unha: '#b8aa80', azul: '#2f4a78', gira: '#4a4f54', brilho: '#ffd27a', cano: '#2e3134' };
// paleta: cores por material; "troca" muda só algumas
export function paleta(troca = {}) { const r = Array.from({ length: MAT.NUM }, () => new THREE.Vector3(.5, .5, .5)), c = new THREE.Color(), t = { ...BASE, ...troca }; for (const n in t) { c.copy(n in troca && n !== 'brilho' ? real(t[n], .58, .8) : new THREE.Color(t[n])); r[MAT[n]].set(c.r, c.g, c.b); } return r; }

// Cores do mundo real: menos saturadas; os roxos-escuros do estilo antigo viram aço, borracha e vidro
const REAIS = { '#3a3550': '#3d4247', '#2a2430': '#151617', '#2c2a33': '#1d1e20', '#1d1822': '#161616', '#8fd0ee': '#22313a', '#86c9e8': '#22313a', '#fbf6ea': '#d6d1c4', '#ffc62e': '#d29a17', '#ffc21f': '#cf9a18', '#8d97a6': '#83898f', '#9aa5b5': '#8b9196', '#6b6478': '#63666a', '#b9aecb': '#a39e95', '#7d7488': '#7b776f', '#8f859e': '#8a857c', '#d8d4e0': '#a9acae', '#b8b4c0': '#a2a5a7', '#fff3c0': '#efe6c8' };
const HSL = {};
export function real(cor, sat = .72, luz = .88) {
  if (typeof cor !== 'string') return cor; const k = REAIS[cor.toLowerCase()]; const c = new THREE.Color(k || cor); if (k) return c;
  c.getHSL(HSL); const roxo = HSL.h > .68 && HSL.h < .92 ? .4 : 1; return c.setHSL(roxo < 1 ? HSL.h * .4 + .02 : HSL.h, HSL.s * sat * roxo, HSL.l * luz); // roxo e lilás quase não existem na rua: viram ferrugem apagada
}
// cor que acende (letreiro, farol, janela): o material lê valores acima de 1 como luz própria
export const acesa = cor => { const c = new THREE.Color(cor); c.r += 1; c.g += 1; c.b += 1; return c; };

// ---------- reflexo do céu ----------
// todo material registrado reflete o céu da fase (a imagem é refeita quando o clima muda)
const REFLETE = new Set(); let ceuAtual = null;
export function reflete(m, forca = 1) { m.envMap = ceuAtual; m.envMapIntensity = forca; REFLETE.add(m); m.addEventListener('dispose', () => REFLETE.delete(m)); return m; }
export function ambiente(tex) { ceuAtual = tex; for (const m of REFLETE) { if (!m.envMap !== !tex) m.needsUpdate = true; m.envMap = tex; } }

// relevo tirado de uma altura qualquer, sem textura extra: h em metros
export const RELEVO = /* glsl */`
  vec3 relevo( vec3 n, float h ) { vec3 sx = dFdx( vViewPosition ), sy = dFdy( vViewPosition ), r1 = cross( sy, n ), r2 = cross( n, sx ); float det = dot( sx, r1 );
    vec3 g = sign( det ) * ( dFdx( h ) * r1 + dFdy( h ) * r2 ); return normalize( abs( det ) * n + g ); }`;

// material de objeto de cenário, com cores por vértice: sujeira nos cantos, relevo fino, metal ou pintura
// tipo: 'pintura' (lata pintada), 'concreto', 'metal', 'vidro'
const TIPOS = { pintura: [.46, .12, .0016, .9], concreto: [.92, 0, .012, .5], metal: [.52, .55, .003, .9], vidro: [.16, .1, 0, 1.25] };
export function materialDesenho(op = {}, { ruido = null, pinta = '', tipo = 'pintura' } = {}) {
  const [rug, met, alt, env] = TIPOS[tipo], m = reflete(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rug, metalness: met, ...op }), env);
  m.onBeforeCompile = sh => {
    sh.uniforms.tRuido = { value: ruido };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; varying vec3 vNm;').replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz; vNm = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRuido; varying vec3 vMundo; varying vec3 vNm; vec3 brilhoP = vec3(0.); float altura = 0., rugP = 0.;')
      .replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n' + RELEVO)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 aN = abs(vNm); vec2 uvM = aN.y > aN.x && aN.y > aN.z ? vMundo.xz : aN.x > aN.z ? vMundo.zy : vMundo.xy;
        #ifdef USE_COLOR
        if (min(vColor.r, min(vColor.g, vColor.b)) >= .999 && max(vColor.r, max(vColor.g, vColor.b)) > 1.02) { brilhoP = (vColor.rgb - 1.) * 1.35; diffuseColor.rgb = (vColor.rgb - 1.) * .3; }
        #endif
        { float g1 = texture2D(tRuido, uvM * .11).r, g2 = texture2D(tRuido, uvM * .53 + .3).g, g3 = texture2D(tRuido, uvM * 2.1).b;
          float suj = smoothstep(.42, .7, g1 * .6 + g2 * .4 + .16 * (1. - smoothstep(0., 1.1, vMundo.y)) * aN.x);
          diffuseColor.rgb *= mix(1.04, .78, suj) * (.94 + .12 * g3); rugP = suj * .3 + (g2 - .5) * .16; altura = (g2 + g3 * .35) * ${alt.toFixed(4)}; }
        ${pinta}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + rugP, .05, 1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${alt || pinta ? 'if (vViewPosition.z < 38.) normal = relevo(normal, altura);' : ''}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += brilhoP;');
  };
  m.customProgramCacheKey = () => 'real' + tipo + pinta.length + pinta.slice(0, 40);
  return m;
}

// o contorno preto do estilo antigo saiu: devolve um material que não é desenhado, para as peças que ainda o pedem
export function contorno() { return new THREE.MeshBasicMaterial({ visible: false }); }

// normais contínuas por posição: tira o facetado de pedras e montes
export function alisar(g) {
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, soma = new Map(), ch = i => Math.round(p.getX(i) * 400) + ',' + Math.round(p.getY(i) * 400) + ',' + Math.round(p.getZ(i) * 400);
  for (let i = 0; i < p.count; i++) { const k = ch(i), q = soma.get(k) || [0, 0, 0]; q[0] += n.getX(i); q[1] += n.getY(i); q[2] += n.getZ(i); soma.set(k, q); }
  for (let i = 0; i < p.count; i++) { const q = soma.get(ch(i)), l = Math.hypot(...q) || 1; n.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); } return g;
}
// pedra irregular
export function rocha(r, d = 1, f = r * 9) { const g = new THREE.IcosahedronGeometry(r, d), q = g.attributes.position; for (let k = 0; k < q.count; k++) { const a = q.getX(k) / r, b = q.getY(k) / r, c = q.getZ(k) / r, e = .84 + .15 * Math.sin(a * 3.1 + f) * Math.cos(c * 3.7 + f) + .12 * Math.sin(b * 6.1 + a * 5 + f) + .07 * Math.sin(c * 11 + b * 9 + f) + (d > 1 ? .04 * Math.sin(a * 19 + c * 17) : 0); q.setXYZ(k, a * r * e, b * r * e, c * r * e); } return alisar(g); }

// junta várias peças numa geometria só, com cor por vértice (cenário, portões, chefes)
export class Pecas {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  por(g, cor, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 } = {}) {
    const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)); g.applyMatrix4(M);
    const b = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal, k = new THREE.Color(real(cor));
    for (let q = 0; q < p.count; q++) { this.p.push(p.getX(q), p.getY(q), p.getZ(q)); this.n.push(n.getX(q), n.getY(q), n.getZ(q)); this.c.push(k.r, k.g, k.b); }
    if (g.index) for (const x of g.index.array) this.i.push(b + x); else for (let q = 0; q < p.count; q++) this.i.push(b + q); g.dispose(); return this;
  }
  pronta() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
// caixa de cantos redondos (boa para contorno: as normais são contínuas)
export function caixaRedonda(w, h, d, r = .05, seg = 2) {
  const g = new THREE.BoxGeometry(1, 1, 1, seg * 2 + 1, seg * 2 + 1, seg * 2 + 1), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2], v = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const t = [p.getX(i), p.getY(i), p.getZ(i)].map((x, k) => { const q = Math.round((x + .5) * (seg * 2 + 1)), m = seg * 2 + 1, f = q <= seg ? q / seg : (m - q) / seg, l = q <= seg ? -1 : 1; return [l * (H[k] - r), l * r * (1 - f)]; });
    o.set(t[0][0], t[1][0], t[2][0]); v.set(t[0][1], t[1][1], t[2][1]); const L = v.length() || 1; v.multiplyScalar(1 / L); p.setXYZ(i, o.x + v.x * r, o.y + v.y * r, o.z + v.z * r); n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
// caixa chanfrada barata (44 triângulos), com normais contínuas
export function caixaChanfro(w, h, d, r) {
  const H = [w / 2, h / 2, d / 2], p = [], n = [], id = {}, idx = [], S = [-1, 1];
  for (const x of S) for (const y of S) for (const z of S) for (let k = 0; k < 3; k++) { const s = [x, y, z]; id[s + ',' + k] = p.length / 3; p.push(...s.map((q, e) => q * (e === k ? H[e] : H[e] - r))); const v = s.map((q, e) => q * (e === k ? 1 : .3)), L = Math.hypot(...v); n.push(...v.map(q => q / L)); }
  const P = i => p.slice(i * 3, i * 3 + 3), tri = (a, b, c) => { const [A, B, C] = [P(a), P(b), P(c)], u = B.map((q, e) => q - A[e]), v = C.map((q, e) => q - A[e]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; idx.push(...(m[0] * (A[0] + B[0] + C[0]) + m[1] * (A[1] + B[1] + C[1]) + m[2] * (A[2] + B[2] + C[2]) > 0 ? [a, b, c] : [a, c, b])); }, quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
  for (let k = 0; k < 3; k++) { const [l, m] = [0, 1, 2].filter(e => e !== k), v = (sk, sl, sm, q) => { const s = []; s[k] = sk; s[l] = sl; s[m] = sm; return id[s + ',' + q]; }; for (const sk of S) quad(v(sk, -1, -1, k), v(sk, 1, -1, k), v(sk, 1, 1, k), v(sk, -1, 1, k)); for (const sl of S) for (const sm of S) quad(v(-1, sl, sm, l), v(1, sl, sm, l), v(1, sl, sm, m), v(-1, sl, sm, m)); }
  for (const x of S) for (const y of S) for (const z of S) { const s = [x, y, z] + ','; tri(id[s + 0], id[s + 1], id[s + 2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(idx); return g;
}
