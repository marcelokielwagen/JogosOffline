// Cenário realista: céu, chão, água, cidade ao fundo e a ponte suspensa. Cada nível tem seu clima e seu lugar (os outros lugares ficam em lugares.js).
import * as THREE from 'three';
import { materialDesenho, ambiente, real } from './desenho.js';
import { LUGARES } from './lugares.js';

export const PERIODO = 120;   // a ponte se repete a cada 120 m
const CABO_X = 9.4, LARG = 7.6;
export const SOL = new THREE.Vector3(.42, .2, -1).normalize();
// clima de cada nível: céu (alto, meio, horizonte), nuvens (luz e sombra) e quanto cobrem, sol, névoa (cor, início, fim), chão, água, prédios e luzes
// noite = quanto as janelas acendem; molhado = quanto a pista reflete; farda = camuflagem do pelotão
export const CLIMAS = {
  tarde: { expo: .95, alto: '#3f6a9c', meio: '#c99a78', baixo: '#f2c48c', nuvem: '#ffd9a8', nuvemS: '#8a6a6c', cobre: .5, disco: '#fff0c8', tamDisco: .9988, nevoa: '#dcb48c', longe: [30, 240], asfalto: '#6e6a66', faixa: '#d8c9a0', agua: '#2c4a52', predio: '#a58a78', aco: '#94402c', conc: '#a89a86', chave: '#ffc98a', forca: 3.7, ceu: '#b4c8e8', chao: '#7a6250', hemi: 1.15, cidade: '#a88470', noite: .25, molhado: .1, farda: 'mata', lugar: 'ponte' },
  manha: { expo: .78, alto: '#1f62b4', meio: '#6aa6d8', baixo: '#cfe0e8', nuvem: '#ffffff', nuvemS: '#9aabb8', cobre: .46, disco: '#ffffff', tamDisco: .9992, nevoa: '#a4c6de', longe: [60, 380], asfalto: '#66635c', faixa: '#e4ddc4', agua: '#2f5f6a', predio: '#a7aaa6', aco: '#c08a26', conc: '#b4ad9e', chave: '#fff0d4', forca: 3.9, ceu: '#bcd4ec', chao: '#85785f', hemi: 1, cidade: '#a3b5bf', noite: 0, molhado: 0, farda: 'areia', lugar: 'obra', terra: '#a68a62' },
  noite: { alto: '#0e1a38', meio: '#2a3c62', baixo: '#a07a62', nuvem: '#5a5f78', nuvemS: '#161e32', cobre: .52, disco: '#f4f2e8', tamDisco: .9993, nevoa: '#4a4c5c', longe: [22, 170], asfalto: '#606367', faixa: '#d8d0b4', agua: '#101e2e', predio: '#8a8478', aco: '#5a6470', conc: '#a8a49c', chave: '#c8d8f8', forca: 3.6, ceu: '#8ea2d0', chao: '#8a7058', hemi: 2.1, cidade: '#3a4058', noite: 1.1, molhado: .75, farda: 'cidade', lugar: 'avenida', terra: '#3a3a3e' },
  mare: { expo: .78, alto: '#1a66a8', meio: '#5cacca', baixo: '#cfe6e2', nuvem: '#ffffff', nuvemS: '#8fb0b8', cobre: .52, disco: '#ffffff', tamDisco: .999, nevoa: '#98c8d4', longe: [60, 380], asfalto: '#5a5f60', faixa: '#e4dcc0', agua: '#1f7a7c', predio: '#b8b4a6', aco: '#4a7690', conc: '#c0b8a6', chave: '#fff2d8', forca: 3.8, ceu: '#bce0e8', chao: '#7a8072', hemi: 1, cidade: '#9ab8bc', noite: 0, molhado: .4, farda: 'areia', lugar: 'orla' },
  aurora: { expo: .95, alto: '#4a5a8c', meio: '#d08a8c', baixo: '#f6cda0', nuvem: '#ffd4c0', nuvemS: '#86688a', cobre: .5, disco: '#fff0d0', tamDisco: .9985, nevoa: '#dcae94', longe: [36, 280], asfalto: '#5c585a', faixa: '#dccca4', agua: '#3a5468', predio: '#a08c8a', aco: '#2f7468', conc: '#ab9e94', chave: '#ffd2a4', forca: 3.5, ceu: '#b4b4d8', chao: '#7a665c', hemi: 1, cidade: '#a08088', noite: .4, molhado: .3, farda: 'cidade', lugar: 'cais', terra: '#6e6a66' },
  brasa: { alto: '#1c1418', meio: '#6a2e1c', baixo: '#e8843a', nuvem: '#b45a30', nuvemS: '#2a1614', cobre: .44, disco: '#ffd890', tamDisco: .998, nevoa: '#b0643c', longe: [24, 190], asfalto: '#6a6664', faixa: '#c99a30', agua: '#5a2410', predio: '#6a4a40', aco: '#565c62', conc: '#7e6c60', chave: '#ffd0a0', forca: 3.3, ceu: '#a8a4bc', chao: '#8a5040', hemi: 1.5, cidade: '#5a2a20', noite: 1, molhado: .1, farda: 'mata', lugar: 'fundicao' },
  inverno: { expo: .8, lugar: 'neve', terra: '#d4dce2', alto: '#3a74b4', meio: '#90b8d8', baixo: '#f0e4d4', nuvem: '#f4f8fa', nuvemS: '#8aa6c0', cobre: .42, disco: '#ffffff', tamDisco: .999, nevoa: '#b8d0e2', longe: [36, 260], asfalto: '#c4ced6', faixa: '#7a7f80', agua: '#5a7a88', predio: '#8a949c', aco: '#4a6478', conc: '#d0d6da', chave: '#ffe6c4', forca: 3.4, ceu: '#a4c8ee', chao: '#9a968e', hemi: .95, cidade: '#a4b4c0', noite: .3, molhado: 0, farda: 'neve' },
  apocalipse: { lugar: 'ruinas', terra: '#4c423c', alto: '#241c1e', meio: '#7a4230', baixo: '#e09048', nuvem: '#a4603c', nuvemS: '#2e2020', cobre: .4, disco: '#ffc878', tamDisco: .9984, nevoa: '#a4684a', longe: [20, 170], asfalto: '#75706c', faixa: '#a8946c', agua: '#4a2a20', predio: '#94857a', aco: '#5c4640', conc: '#8c7c70', chave: '#ffd0a4', forca: 3.8, ceu: '#a8a8c0', chao: '#7a5444', hemi: 1.7, cidade: '#54302a', noite: 0, molhado: 0, farda: 'mata' },
  eclipse: { alto: '#0a0c18', meio: '#33304c', baixo: '#e0944c', nuvem: '#7a6278', nuvemS: '#141424', cobre: .48, disco: '#08060a', tamDisco: .9965, nevoa: '#74564e', longe: [26, 200], asfalto: '#67656a', faixa: '#c8ac6c', agua: '#1e2030', predio: '#605864', aco: '#9a7430', conc: '#867c7c', chave: '#ffc890', forca: 3.4, ceu: '#8c86b0', chao: '#80563c', hemi: 1.6, cidade: '#3a3040', noite: 1.1, molhado: .35, farda: 'areia', lugar: 'ponte' },
  tempestade: { alto: '#2c3a42', meio: '#547884', baixo: '#a8b89c', nuvem: '#8a9894', nuvemS: '#2c383c', cobre: .3, disco: '#e8ecd8', tamDisco: .9999, nevoa: '#84928c', longe: [18, 150], asfalto: '#5c5548', faixa: '#c4b888', agua: '#2c484a', predio: '#6c7674', aco: '#80483a', conc: '#84867a', chave: '#e4ecd4', forca: 3, ceu: '#a4bcb8', chao: '#6a6452', hemi: 1.5, cidade: '#6c7c7c', noite: .6, molhado: .95, chuva: true, farda: 'mata', lugar: 'patio', terra: '#6c5e44' },
};

// ---------- junta peças por material, com textura em metros ----------
class Mescla {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; this.c = []; }
  juntar(g, esc = .4, cor = 1) {
    const b = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k), nx = n.getX(k), ny = n.getY(k), nz = n.getZ(k), ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      this.p.push(x, y, z); this.n.push(nx, ny, nz);
      if (ay > ax && ay > az) this.u.push(x * esc, z * esc); else if (ax > az) this.u.push(z * esc, y * esc); else this.u.push(x * esc, y * esc);
      const l = cor.isColor ? [cor.r, cor.g, cor.b] : [cor, cor, cor]; this.c.push(...l);
    }
    if (g.index) for (const x of g.index.array) this.i.push(b + x); else for (let k = 0; k < p.count; k++) this.i.push(b + k);
    g.dispose(); return this;
  }
  caixa(x, y, z, w, h, d, { rx = 0, ry = 0, rz = 0, cor = 1, esc } = {}) { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); g.translate(x, y, z); return this.juntar(g, esc, cor); }
  barra(a, b, r, lados = 5, cor = 1) { const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, d.length(), lados, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return this.juntar(g, .4, cor); }
  pronta() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    return g;
  }
}
export const v = (x, y, z) => new THREE.Vector3(x, y, z);
function semente(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------- carro com carroceria de perfil ----------
function perfil(pts, larg, ch) { const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))), g = new THREE.ExtrudeGeometry(s, { depth: larg - ch * 2, bevelEnabled: true, bevelThickness: ch, bevelSize: ch * .7, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -(larg - ch * 2) / 2); g.rotateY(-Math.PI / 2); return g; }
export function carro(M, x, z, ry, cor, tipo, queimado) {
  const por = (g, m, c) => { g.rotateY(ry); g.translate(x, 0, z); m.juntar(g, .4, c); };
  const alto = tipo === 'van' ? .42 : tipo === 'suv' ? .16 : 0, L = tipo === 'van' ? 2.45 : 2.2;
  const lata = queimado ? new THREE.Color(.06, .042, .034) : cor;
  por(perfil([[-L, .34], [-L, .72 + alto * .4], [-L + .12, .86 + alto * .6], [-1.1, .93 + alto * .6], [1.0, .9 + alto * .6], [L - .25, .78 + alto * .4], [L, .62], [L, .34], [1.75, .28], [-1.75, .28]], 1.78, .12), M.lata, lata);
  const teto = 1.42 + alto, tras = tipo === 'sedan' ? -1.55 : -L + .12;
  por(perfil([[tras, .88 + alto * .6], [tras + (tipo === 'sedan' ? .55 : .22), teto - .04], [tras + .9, teto], [.15, teto], [.5, teto - .07], [1.15, .88 + alto * .6]], 1.5, .13), M.lata, lata);
  // vidros
  const vid = queimado ? new THREE.Color(.02, .018, .016) : new THREE.Color('#141c20');
  por(perfil([[tras + .22, .98 + alto * .6], [tras + (tipo === 'sedan' ? .6 : .36), teto - .1], [.12, teto - .1], [.42, teto - .14], [.98, .98 + alto * .6]], 1.565, .05), M.vidro, vid);
  por(perfil([[.5, teto - .1], [1.16, .95 + alto * .6], [1.2, .93 + alto * .6], [.56, teto - .12]], 1.3, .02), M.vidro, vid);
  for (const [wx, wz] of [[-.8, 1.35], [.8, 1.35], [-.8, -1.35], [.8, -1.35]]) { const g = new THREE.CylinderGeometry(.33, .33, .24, 14); g.rotateZ(Math.PI / 2); g.translate(wx, .33, wz); por(g, M.vidro, new THREE.Color('#141414')); const c = new THREE.CylinderGeometry(.19, .19, .26, 8); c.rotateZ(Math.PI / 2); c.translate(wx, .33, wz); por(c, M.lata, new THREE.Color('#9a9ea2')); }
  for (const s of [-.62, .62]) { const f = new THREE.BoxGeometry(.34, .12, .06); f.translate(s, .68, L + .02); por(f, M.vidro, new THREE.Color('#cfd0c4')); const t = new THREE.BoxGeometry(.3, .13, .06); t.translate(s, .74, -L - .02); por(t, M.vidro, new THREE.Color('#6a100c')); }
}
export function onibus(M, x, z, ry) {
  const por = (g, m, c) => { g.rotateY(ry); g.translate(x, 0, z); m.juntar(g, .4, c); };
  por(perfil([[-5, .4], [-5.05, 1.2], [-4.95, 3], [-4.7, 3.15], [4.6, 3.15], [4.95, 2.95], [5.1, 1.4], [5.05, .4]], 2.4, .12), M.lata, new THREE.Color('#c48a14'));
  for (let k = 0; k < 7; k++) { const g = new THREE.BoxGeometry(2.46, .85, 1.05); g.translate(0, 2.2, -4.1 + k * 1.28); por(g, M.vidro, new THREE.Color('#141c20')); }
  for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(2.1, 1.2, .1); g.translate(0, 2.1, s * 5.06); por(g, M.vidro, new THREE.Color('#141c20')); }
  for (const [wx, wz] of [[-1.05, 3.2], [1.05, 3.2], [-1.05, -3], [1.05, -3]]) { const g = new THREE.CylinderGeometry(.48, .48, .34, 14); g.rotateZ(Math.PI / 2); g.translate(wx, .48, wz); por(g, M.vidro, new THREE.Color('#141414')); }
}

// ---------- céu ----------
const CEU_FRAG = /* glsl */`
  varying vec3 vDir; uniform sampler2D tRuido; uniform vec3 uSol, uAlto, uMeio, uBaixo, uNuvem, uNuvemS, uDiscoC, uCid; uniform float uTam, uCobre, uT, uVeu; uniform vec3 uVeuC;
  float fbm(vec2 q) { return texture2D(tRuido, q).r * .56 + texture2D(tRuido, q * 2.7 + .31).r * .26 + texture2D(tRuido, q * 7.1 + .7).r * .12 + texture2D(tRuido, q * 15.).g * .06; }
  void main() {
    vec3 d = normalize(vDir); float h = d.y, s = max(0., dot(d, uSol));
    vec3 c = mix(uBaixo, uMeio, smoothstep(-.02, .22, h)); c = mix(c, uAlto, smoothstep(.12, .7, h));
    // claridade em volta do sol e disco
    c += uDiscoC * uBaixo * (pow(s, 9.) * .28 + pow(s, 90.) * .4); c = mix(c, uDiscoC * 2.4, smoothstep(uTam - .0006, uTam, s));
    if (h > .015) {
      vec2 q = d.xz / (h + .2) * .052 + uT * .0006; float n = fbm(q), n2 = fbm(q + uSol.xz * .018), nu = smoothstep(uCobre, uCobre + .16, n);
      float luz = clamp(.55 + (n - n2) * 5. - (n - uCobre) * 1.5, 0., 1.); vec3 cn = mix(uNuvemS, uNuvem, luz) + uDiscoC * uBaixo * pow(s, 14.) * .5 * (1. - nu * .6);
      c = mix(c, cn, nu * smoothstep(.015, .16, h) * .94);
    }
    // cidade ao longe, apagada pela névoa
    float a = atan(d.x, -d.z), topo = 0.; for (int k = 0; k < 2; k++) { float e = k == 0 ? 46. : 27., b = floor(a * e + float(k) * .4), pr = fract(sin(b * 12.98 + float(k)) * 4375.5), pr2 = fract(sin(b * 4.1 + 2.) * 911.7); topo = max(topo, .006 + .045 * pr * pr2); }
    c = mix(c, mix(uCid, uBaixo, .45), (1. - smoothstep(topo - .0012, topo + .0012, h)) * .85);
    if (h < 0.) c = mix(c, uCid * .55, smoothstep(0., -.25, h));
    c = mix(c, uVeuC, uVeu);
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
  }`;
function ceu(ruido) {
  const C = () => ({ value: new THREE.Color() }), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { tRuido: { value: ruido }, uSol: { value: SOL }, uAlto: C(), uMeio: C(), uBaixo: C(), uNuvem: C(), uNuvemS: C(), uDiscoC: C(), uCid: C(), uTam: { value: .996 }, uCobre: { value: .5 }, uT: { value: 0 }, uVeu: { value: 0 }, uVeuC: C() }, vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: CEU_FRAG });
  const o = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}

// ---------- pista: asfalto com pedrisco, trincas, remendos, marcas de pneu e poças ----------
const PISO = /* glsl */`
  vec2 w = vMundo.xz; float r1 = texture2D(tRuido, w * .021).r, r2 = texture2D(tRuido, w * .07 + .4).r, r3 = texture2D(tRuido, w * .33).r, c1 = texture2D(tRuido, w * .9).g, c2 = texture2D(tRuido, w * 1.7 + .5).b; rugP = 0.;
  float rac = 1. - smoothstep(.0, .013, abs(texture2D(tRuido, w * .055 + .2).r + (r3 - .5) * .12 - .5)), rac2 = 1. - smoothstep(.0, .02, abs(texture2D(tRuido, w * .19 + .7).r + (c1 - .5) * .06 - .5));
  float trilha = exp(-pow(abs(abs(abs(w.x) - 2.1) - .85), 2.) * 4.);
  float gasto = smoothstep(.3, .52, r3 * .5 + c1 * .5 + .04), lin = max(1. - smoothstep(.1, .13, abs(abs(w.x) - 5.35)), (1. - smoothstep(.09, .12, abs(abs(w.x) - 1.85))) * step(.45, fract(w.y / 6.)));
  if (uTipo < .5 || uTipo > 3.5) {
    diffuseColor.rgb = diffuse * (.62 + .36 * r1 + .22 * r2) * (.72 + .5 * c2) * (.86 + .28 * c1);
    float rem = step(.66, texture2D(tRuido, floor(w / vec2(2.4, 5.)) * .137).r) * smoothstep(.03, .06, fract(w.x / 2.4)) * smoothstep(.015, .03, fract(w.y / 5.)); diffuseColor.rgb *= 1. - .34 * rem;
    diffuseColor.rgb *= 1. - .2 * trilha * (.5 + r3); float oleo = smoothstep(.62, .72, texture2D(tRuido, w * vec2(.16, .09) + .13).r) * exp(-pow(abs(abs(w.x) - 3.6), 2.) * .5); diffuseColor.rgb *= 1. - .5 * oleo; rugP -= oleo * .35;
    float pneu = (1. - smoothstep(.09, .13, abs(abs(w.x + sin(w.y * .05) * 1.6 + 1.2) - .75))) * smoothstep(.55, .62, texture2D(tRuido, vec2(.3, w.y * .012)).r); diffuseColor.rgb *= 1. - .5 * pneu * (.5 + c1);
    float tr = max(rac * smoothstep(.5, .56, r2), rac2 * smoothstep(.6, .66, r1) * .7); diffuseColor.rgb *= 1. - .72 * tr; altura = c2 * .0035 + c1 * .008 - tr * .02;
    if (uTipo < .5) { float t = lin * gasto * (.86 - .5 * trilha * r3); diffuseColor.rgb = mix(diffuseColor.rgb, uFaixa * (.8 + .3 * c1), t); float jz = abs(fract(w.y / 30.) - .5) * 30.; diffuseColor.rgb *= 1. - .7 * smoothstep(14.8, 14.88, jz); }
    else { diffuseColor.rgb = mix(diffuseColor.rgb, uFaixa * .7, lin * gasto * smoothstep(.45, .55, r2) * .7); float fe = abs(texture2D(tRuido, w * .026 + .61).r + (r3 - .5) * .09 - .5), on = smoothstep(.49, .53, texture2D(tRuido, w * .012 + .3).r), ab = on * (1. - smoothstep(.0, .02, fe)), cin = smoothstep(.52, .7, r2 * .6 + c1 * .4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .145, .13), cin * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .009, .008), ab); brilhoP = vec3(2.2, .42, .05) * on * (1. - smoothstep(.0, .0065 + .003 * c1, fe)) * (.4 + r3); altura -= ab * .05; }
  }
  else if (uTipo < 1.5) { // neve pisada: fofa nas bordas, suja e compactada nas trilhas, gelo brilhando
    float tri = smoothstep(.75, .1, abs(abs(w.x + (r1 - .5) * 1.3) - 1.9)); diffuseColor.rgb = diffuse * (.86 + .16 * r1 + .1 * c1); vec3 lama = mix(vec3(.2, .19, .18), vec3(.42, .44, .46), c1); diffuseColor.rgb = mix(diffuseColor.rgb, lama, tri * smoothstep(.38, .62, r3 * .5 + r2 * .5) * .75);
    float pl = smoothstep(.58, .63, texture2D(tRuido, w * vec2(.05, .034) + .7).r); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .38, .46), pl * .7); rugP -= pl * .62; altura = (r3 * .05 + c1 * .03 + c2 * .003) * (1. - pl * .9) - tri * .02 * c1; diffuseColor.rgb += step(.93, c2) * .16 * (1. - pl); }
  else if (uTipo < 2.5) { // terra batida com sulcos
    float tri = smoothstep(.6, .1, abs(abs(w.x + (r1 - .5)) - 1.9)); diffuseColor.rgb = diffuse * vec3(1.1, .95, .74) * (.6 + .4 * r1 + .3 * r3) * (.8 + .36 * c2); diffuseColor.rgb *= 1. - .34 * tri * (.4 + c1); float pd = smoothstep(.66, .7, c1); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.34, .31, .27), pd * .5); altura = r3 * .05 + c1 * .03 + c2 * .006 - tri * .04; }
  else { // placas de concreto com juntas e faixa de segurança
    vec2 q = abs(fract(w / vec2(3.8, 5.)) - .5) * vec2(3.8, 5.); float j = max(smoothstep(1.84, 1.87, q.x), smoothstep(2.44, 2.47, q.y)), idp = fract(sin(dot(floor(w / vec2(3.8, 5.)), vec2(12.9, 78.2))) * 4375.5);
    diffuseColor.rgb = diffuse * (.74 + .28 * idp) * (.76 + .3 * r2 + .2 * c1) * (.86 + .26 * c2); diffuseColor.rgb *= 1. - .22 * trilha; float man = smoothstep(.55, .72, texture2D(tRuido, w * .13 + .37).r); diffuseColor.rgb *= 1. - .42 * man; rugP -= man * .25; diffuseColor.rgb *= 1. - .75 * j; diffuseColor.rgb *= 1. - .6 * rac2 * smoothstep(.6, .66, r1);
    float am = step(6.1, abs(w.x)) * step(abs(w.x), 6.75); diffuseColor.rgb = mix(diffuseColor.rgb, step(.5, fract((w.x + w.y) * .5)) > .5 ? uFaixa * .9 : vec3(.025), am * (.55 + .4 * gasto)); altura = c2 * .003 + c1 * .007 - j * .03; }
  // roda de luz quente embaixo de cada poste (avenida)
  if (uPoste > 0.) { vec2 q = vec2(abs(w.x) - 6.1, (fract((w.y + 14.) / 30. + .5) - .5) * 30.); brilhoP += diffuseColor.rgb * vec3(1., .68, .36) * exp(-dot(q, q) * .045) * uPoste; }
  // água: escurece, alisa e forma poças que refletem o céu
  { float po = smoothstep(.64 - .24 * uMolha, .7 - .2 * uMolha, r2 * .5 + r1 * .5 + trilha * .05) * step(.05, uMolha) * (uTipo > .5 && uTipo < 1.5 ? 0. : 1.), um = uMolha * .7; diffuseColor.rgb *= 1. - .42 * max(um, po); rugP -= um * .42 + po * .8; altura *= 1. - po * .97;
    if (uChuva > 0.) { vec2 ce = floor(w * 2.2), fr = fract(w * 2.2) - .5; float t = fract(uT * 1.1 + fract(sin(dot(ce, vec2(12.9, 78.2))) * 4375.5)), an = abs(length(fr) - t * .46); altura += (1. - smoothstep(0., .05, an)) * (1. - t) * .012 * uChuva; } }`;

// ---------- a ponte suspensa: trecho de 120 m (z de 0 a -120) ----------
function ponteSuspensa(M, rnd) {
  // muretas
  const pts = [[0, 0], [.6, 0], [.6, .08], [.42, .32], [.36, .95], [.24, .95], [.18, .32], [0, .08]];
  for (const s of [-1, 1]) for (let k = 0; k < 20; k++) {
    if ((s > 0 && (k === 7)) || (s < 0 && k === 14)) continue; // trecho derrubado
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a - .3, b))), { depth: 5.9, bevelEnabled: false });
    if (rnd() < .18) g.rotateY((rnd() - .5) * .09); g.translate(s * (LARG + .1), 0, -k * 6 - 6); M.conc.juntar(g, .35, .75 + rnd() * .3);
  }
  // calçada, bordas e vigas
  for (const s of [-1, 1]) {
    M.conc.caixa(s * (LARG + 1.1), -.02, -60, 1.7, .3, 120, { cor: .7 });
    M.aco.caixa(s * 9.5, -.5, -60, .35, 1.7, 120, { cor: .8 }); M.aco.caixa(s * 9.5, .38, -60, .7, .1, 120); M.aco.caixa(s * 9.5, -1.3, -60, .7, .1, 120);
    for (let k = 0; k < 40; k++) M.aco.caixa(s * 9.28, .9, -k * 3, .07, 1.1, .07);
    M.aco.caixa(s * 9.28, 1.42, -60, .1, .08, 120); M.aco.caixa(s * 9.28, .95, -60, .05, .05, 120);
    // treliça de baixo
    for (let k = 0; k < 20; k++) { M.aco.barra(v(s * 9.5, -1.3, -k * 6), v(s * 9.5, -6, -k * 6 - 3), .16); M.aco.barra(v(s * 9.5, -6, -k * 6 - 3), v(s * 9.5, -1.3, -k * 6 - 6), .16); }
    M.aco.caixa(s * 9.5, -6, -60, .4, .4, 120);
  }
  M.conc.caixa(0, -.75, -60, 19, 1.2, 120, { cor: .4 });
  // cabos e pendurais
  const yCabo = z => { const t = ((z % PERIODO) + PERIODO) % PERIODO / PERIODO - .5; return 4.2 + 31 * Math.pow(Math.abs(t - 0) * 2, 2); }; // baixo no meio (z=60), alto nas torres (z=0)
  for (const s of [-1, 1]) for (let k = 0; k < 40; k++) {
    const z = k * 3, a = v(s * CABO_X, yCabo(z), -z), b = v(s * CABO_X, yCabo(z + 2.999), -z - 3); M.aco.barra(a, b, .27, 7, .55);
    if (k % 2 === 0 && k && rnd() > .07) for (const o of [-.14, .14]) M.aco.barra(v(s * CABO_X, .4, -z + o), v(s * CABO_X, yCabo(z), -z + o), .035, 4, .5);
  }
  // torre em z=0
  for (const s of [-1, 1]) {
    for (const [y0, y1, w] of [[-60, 8, 2.2], [8, 22, 1.95], [22, 37, 1.7]]) { M.aco.caixa(s * CABO_X, (y0 + y1) / 2, 0, w, y1 - y0, w * 1.5); for (const q of [-1, 1]) M.aco.caixa(s * CABO_X + q * w * .5, (y0 + y1) / 2, 0, .12, y1 - y0, w * 1.1, { cor: .7 }); }
    for (const y of [8, 22]) M.aco.caixa(s * CABO_X, y, 0, 2.7, .5, 3.9, { cor: .8 }); M.aco.caixa(s * CABO_X, 37.2, 0, 2.6, .9, 3.6, { cor: .8 });
  }
  for (const [y, h] of [[20.5, 2], [29, 1.6], [36, 1.8]]) { M.aco.caixa(0, y, 0, CABO_X * 2, h, 1.6); M.aco.caixa(0, y + h / 2, 0, CABO_X * 2, .2, 2.1, { cor: .75 }); M.aco.caixa(0, y - h / 2, 0, CABO_X * 2, .2, 2.1, { cor: .75 }); }
  for (const s of [-1, 1]) { M.aco.barra(v(-CABO_X * s, 22, 0), v(CABO_X * s, 28.2, 0), .42, 6); M.aco.barra(v(-CABO_X * s, 30, 0), v(CABO_X * s, 35, 0), .38, 6); }
  // postes de luz
  for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1, z = -15 - k * 30, x = s * (LARG + .75), q = k === 2 ? .16 : 0; M.aco.barra(v(x, 0, z), v(x + s * q * 6, 7.4, z + q * 9), .09, 6, .45); M.aco.barra(v(x + s * q * 6, 7.4, z + q * 9), v(x + s * q * 6 - s * 1.7, 7.9, z + q * 9), .06, 5, .45); M.aco.caixa(x + s * q * 6 - s * 1.9, 7.9, z + q * 9, .7, .12, .28, { cor: .4 }); }
  // placas
  M.aco.barra(v(-LARG - .6, 0, -88), v(-LARG - .6, 4.4, -88), .08, 6, .5); M.lata.caixa(-LARG - .35, 3.6, -87.9, 2.1, 1.3, .06, { rz: -.12, cor: new THREE.Color('#1f8a5a') });
  // carros, ônibus, contêiner e entulho no acostamento
  const CORES = ['#7c1d18', '#2a4a6c', '#b8a884', '#33503c', '#c9c6bc', '#8a4a24', '#3a3d42'].map(c => new THREE.Color(c));
  const lista = [[6.45, -9, .06, 'sedan'], [-6.5, -22, 3.2, 'suv'], [6.4, -34, -.1, 'van'], [-6.35, -43, .22, 'sedan'], [6.5, -63, 3.1, 'sedan'], [-6.55, -78, -.04, 'van'], [6.35, -92, .3, 'suv'], [-6.45, -106, 3.0, 'sedan'], [6.6, -112, .04, 'sedan']];
  lista.forEach(([x, z, r, t], i) => carro(M, x, z, r, CORES[i % CORES.length], t, i % 4 === 2));
  onibus(M, -6.7, -59, .035);
  M.aco.caixa(6.55, 1.25, -78, 2.3, 2.5, 6, { ry: .05, esc: .28, cor: 1.25 }); M.lata.caixa(6.55, 2.52, -78, 2.36, .08, 6.1, { ry: .05, cor: new THREE.Color('#2d7bd0') });
  for (let k = 0; k < 70; k++) { const s = rnd() < .5 ? -1 : 1, t = .08 + rnd() * rnd() * .5; M.conc.caixa(s * (5.5 + rnd() * 1.8), t * .3, -rnd() * 120, t, t * .7, t * (.6 + rnd()), { rx: rnd(), ry: rnd() * 3, rz: rnd(), cor: .5 + rnd() * .5 }); }
  for (let k = 0; k < 9; k++) { const s = rnd() < .5 ? -1 : 1, z = -8 - rnd() * 105, x = s * 5.75; for (let a = 0; a < 5; a++) for (let l = 0; l < 2; l++) { const g = new THREE.SphereGeometry(.3, 8, 5); g.scale(1, .45, .62); g.translate(x + (l % 2) * .1, .14 + l * .23, z + a * .42 + l * .2); M.conc.juntar(g, .8, new THREE.Color('#a08a62')); } }

  return { ponte: true, cidade: true };
}

export function criarCenario(cena, renderer, tx, ruido, qual) {
  const lixo = [], D = o => (lixo.push(o), o), rnd = semente(4242);
  // céu e luz do céu
  const domo = ceu(ruido); cena.add(domo); D(domo.geometry); D(domo.material);
  cena.fog = new THREE.Fog('#f7a766', 40, 250);
  const ESCORRE = 'float es = texture2D(tRuido, vec2(uvM.x * .7, uvM.y * .05)).r * step(aN.y, .6); diffuseColor.rgb *= 1. - .34 * smoothstep(.5, .66, es);', FERRUGEM = ESCORRE + 'float fg = smoothstep(.56, .68, texture2D(tRuido, uvM * .23 + .2).r * .6 + texture2D(tRuido, uvM * .9).g * .4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .07, .032), fg * .75); rugP += fg * .3;';
  const mAsf = D(materialDesenho({ vertexColors: false }, { ruido, pinta: PISO, tipo: 'concreto' })), mConc = D(materialDesenho({}, { ruido, pinta: ESCORRE, tipo: 'concreto' })), mAco = D(materialDesenho({}, { ruido, pinta: FERRUGEM, tipo: 'metal' })), mLata = D(materialDesenho({}, { ruido })), mVidro = D(materialDesenho({}, { ruido, tipo: 'vidro' }));
  const uFaixa = { value: new THREE.Color() }, uTipo = { value: 0 }, uMolha = { value: 0 }, uChuva = { value: 0 }, uTp = { value: 0 }, uPoste = { value: 0 }, antes = mAsf.onBeforeCompile; mAsf.onBeforeCompile = sh => { antes(sh); Object.assign(sh.uniforms, { uFaixa, uTipo, uMolha, uChuva, uPoste, uT: uTp }); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uFaixa; uniform float uTipo, uMolha, uChuva, uPoste, uT;'); };
  // o céu da fase vira a imagem refletida por latas, vidros, poças e armas
  const pmrem = qual > 0 ? new THREE.PMREMGenerator(renderer) : null, cenaCeu = new THREE.Scene(); let alvoCeu = null;
  function refletirCeu() { if (!pmrem) return; const pos = domo.position.clone(); domo.position.set(0, 0, 0); cenaCeu.add(domo); const novo = pmrem.fromScene(cenaCeu, 0, .1, 1000); cena.add(domo); domo.position.copy(pos); ambiente(novo.texture); alvoCeu?.dispose(); alvoCeu = novo; }

  // ---------- o lugar da fase: três trechos iguais que andam com o pelotão ----------
  const gPista = new THREE.PlaneGeometry(LARG * 2 + .4, PERIODO); gPista.rotateX(-Math.PI / 2); gPista.translate(0, 0, -PERIODO / 2); D(gPista);
  // cada lugar montado fica guardado: a bifurcação troca de um para outro sem parar o jogo
  let trechos = [], lugar = '', info = {}; const prontos = new Map(); let corNevoa = new THREE.Color(), perto0 = 40, longe0 = 250;
  // chamas do cenário: fogo de desenho que sobe devagar
  const gQ = D(new THREE.PlaneGeometry(1, 1)); gQ.translate(0, .5, 0);
  const mFogo = D(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { tRuido: { value: ruido }, uT: { value: 0 } },
    vertexShader: 'attribute vec4 aF; varying vec2 vU; varying float vS; void main(){ vU = uv; vS = fract(aF.x * .37 + aF.z * .17); vec3 c = (modelMatrix * vec4(aF.xyz, 1.)).xyz, r = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); vec3 p = c + r * position.x * aF.w * 1.1 + vec3(0., position.y * aF.w * 1.7, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'uniform sampler2D tRuido; uniform float uT; varying vec2 vU; varying float vS; void main(){ vec2 u = vec2(vU.x * 2. - 1., vU.y); float n = texture2D(tRuido, vec2(u.x * .14 + vS, u.y * .26 - uT * .24 + vS * 3.)).r * .6 + texture2D(tRuido, vec2(u.x * .42 + vS * 2., u.y * .66 - uT * .5)).r * .4; float x = u.x + (n - .5) * 1.7 * u.y, l = .8 * pow(max(0., 1. - u.y), .7) * smoothstep(-.02, .1, u.y); float k = 1. - smoothstep(0., max(l, .01), abs(x) + max(0., .62 - n) * u.y * 1.5); if (k < .01) discard; vec3 c = mix(vec3(.9, .1, .01), vec3(1., .42, .06), smoothstep(.1, .5, k)); c = mix(c, vec3(1., .82, .42), smoothstep(.5, .95, k)); float a = smoothstep(0., .34, k) * (1. - u.y * .5); gl_FragColor = vec4(c * (1. + k * 1.5), a); \n#include <colorspace_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * a, a * .35); }' })); mFogo.blending = THREE.CustomBlending; mFogo.blendSrc = THREE.OneFactor; mFogo.blendDst = THREE.OneMinusSrcAlphaFactor;
  function chamas(lista) { const g = new THREE.InstancedBufferGeometry(); g.index = gQ.index; g.setAttribute('position', gQ.attributes.position); g.setAttribute('uv', gQ.attributes.uv); g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(lista.flat()), 4)); g.instanceCount = lista.length; return g; }
  function largar(nome) { const p = prontos.get(nome); if (!p) return; for (const o of p.doLugar) o.dispose(); for (const g of p.trechos) { g.clear(); g.removeFromParent(); } prontos.delete(nome); }
  function construir(nome) {
    if (prontos.has(nome)) return prontos.get(nome);
    const doLugar = [], trechos = [0, 1, 2].map(() => new THREE.Group()), M = { conc: new Mescla(), aco: new Mescla(), lata: new Mescla(), vidro: new Mescla(), cid: new Mescla() }, info = (LUGARES[nome] || ponteSuspensa)(M, semente(4242));
    if (!info.ponte) M.conc.caixa(0, -.62, -60, LARG * 2 + .4, 1.2, 120, { cor: .5 });
    const L = [[gPista, mAsf, false]]; for (const [k, m, p] of [['conc', mConc, true], ['aco', mAco, true], ['lata', mLata, true], ['vidro', mVidro, false], ['cid', mCid, nome === 'ruinas']]) if (M[k].p.length) { const g = M[k].pronta(); doLugar.push(g); L.push([g, m, p]); }
    let gF = null; if (info.fogos?.length) doLugar.push(gF = chamas(info.fogos));
    for (const g of trechos) {
      for (const [geo, mat, proj] of L) { const m = new THREE.Mesh(geo, mat); if (proj === 'b') m.userData.borda = true; else { m.receiveShadow = mat !== mCid; m.castShadow = proj && qual > 0; m.userData.semSombra = !proj; } g.add(m); }
      if (gF) { const m = new THREE.Mesh(gF, mFogo); m.frustumCulled = false; m.renderOrder = 2; m.userData.borda = true; g.add(m); }
    }
    const p = { doLugar, trechos, info }; prontos.set(nome, p); return p;
  }
  function montar(nome) {
    if (nome === lugar) return; for (const g of trechos) g.removeFromParent(); lugar = nome; ({ trechos, info } = construir(nome)); for (const g of trechos) { g.userData.s = undefined; cena.add(g); }
    uTipo.value = info.piso || 0; agua.visible = !info.lava && (info.ponte || info.mar !== undefined); agua.position.y = info.mar ?? -46; for (const n of nevoas) n.visible = !!info.ponte; for (const c of cidades) c.visible = !!info.cidade; for (const x of fumos) x.visible = !info.perto;
    chao.visible = info.terra >= 0 && !info.ponte; chao.scale.x = info.mar !== undefined ? .18 : 1; lava.visible = !!info.lava; cai.visible = !!info.cai; if (info.cai) { const [cor, cor2, vy, vx, tam] = { neve: ['#f4f8fa', '#dfe8ee', -2.2, .9, .075], cinza: ['#6a625c', '#ff8a2a', -.7, .7, .055], brasa: ['#ffb040', '#ff5a1a', 1.5, .5, .05] }[info.cai]; const u = mCai.uniforms; u.uC1.value.set(cor); u.uC2.value.set(cor2); u.uV.value.set(vx, vy, .4); u.uTam.value = tam; }
  }

  // ---------- rio ----------
  const uT = { value: 0 }, mAgua = D(new THREE.ShaderMaterial({ fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tRuido: { value: ruido }, uT, uCor: { value: new THREE.Color() }, uCeuA: { value: new THREE.Color() }, uCeuB: { value: new THREE.Color() }, uSolC: { value: new THREE.Color() }, uSolD: { value: SOL } }, vertexShader: 'varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n }', fragmentShader: 'uniform sampler2D tRuido; uniform float uT; uniform vec3 uCor; varying vec3 vP;\n#include <common>\n#include <fog_pars_fragment>\nuniform vec3 uCeuA, uCeuB, uSolC, uSolD; void main(){ vec2 a = vP.xz * vec2(.05, .09) + uT * vec2(.012, .02), b = vP.xz * vec2(.13, .2) - uT * vec2(.02, .013); float e = .02; vec2 g = vec2(texture2D(tRuido, a + vec2(e, 0.)).r - texture2D(tRuido, a - vec2(e, 0.)).r, texture2D(tRuido, a + vec2(0., e)).r - texture2D(tRuido, a - vec2(0., e)).r) * .8 + vec2(texture2D(tRuido, b + vec2(e, 0.)).r - texture2D(tRuido, b - vec2(e, 0.)).r, texture2D(tRuido, b + vec2(0., e)).r - texture2D(tRuido, b - vec2(0., e)).r) * .7; vec3 vv = cameraPosition - vP; float dd = length(vv); vv /= dd; vec3 n = normalize(vec3(-g.x, 1.1 + dd * .004, -g.y)); float f = .03 + .97 * pow(1. - max(0., dot(n, vv)), 5.); vec3 r = reflect(-vv, n); vec3 c = mix(uCor * (.55 + .5 * texture2D(tRuido, vP.xz * .012).r), mix(uCeuB * .6, uCeuA, smoothstep(0., .4, abs(r.y))), min(1., f * 1.2)); c += uSolC * pow(max(0., dot(r, uSolD)), 180.) * 2.; gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n#include <fog_fragment>\n }' }));
  const gAgua = D(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2));
  const agua = new THREE.Mesh(gAgua, mAgua); agua.position.y = -46; cena.add(agua);

  // ---------- cidade ----------
  // fachada: reboco manchado, janelas de vidro com caixilho, algumas acesas (num segundo desenho, só com a luz)
  const NF = qual > 0 ? 512 : 256, tela = () => { const c = document.createElement('canvas'); c.width = c.height = NF; return c; }, fach = tela(), fluz = tela(); { const c = fach.getContext('2d'), l = fluz.getContext('2d'), u = NF / 8; c.fillStyle = '#cfcac2'; c.fillRect(0, 0, NF, NF); l.fillStyle = '#000'; l.fillRect(0, 0, NF, NF);
    for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(${rnd() < .5 ? '60,52,46' : '240,236,228'},${.03 + rnd() * .05})`; const w = u * (.2 + rnd()), h = u * (.3 + rnd() * 2.4); c.fillRect(rnd() * NF, rnd() * NF, w * .5, h); }
    for (let y = 0; y < 8; y++) { c.fillStyle = 'rgba(50,44,40,.4)'; c.fillRect(0, y * u, NF, u * .05);
      for (let x = 0; x < 8; x++) {
        const X = x * u + u * .2, Y = y * u + u * .18, w = u * .6, h = u * .62, q = rnd(); c.fillStyle = '#6a655e'; c.fillRect(X - u * .04, Y - u * .04, w + u * .08, h + u * .08);
        const g = c.createLinearGradient(X, Y, X + w * .5, Y + h); g.addColorStop(0, q < .5 ? '#5e6e7a' : '#48535c'); g.addColorStop(.5, '#1d2429'); g.addColorStop(1, '#12171b'); c.fillStyle = q > .93 ? '#0a0908' : g; c.fillRect(X, Y, w, h);
        if (q < .3) { c.fillStyle = 'rgba(190,182,165,.45)'; c.fillRect(X, Y, w, h * (.2 + rnd() * .5)); }
        if (q > .74 && q < .93) { l.fillStyle = q > .86 ? '#ffc878' : '#e8b060'; l.fillRect(X, Y, w, h); l.fillStyle = 'rgba(0,0,0,.45)'; l.fillRect(X + w * rnd() * .6, Y + h * .4, w * .3, h * .6); l.fillStyle = '#000'; l.fillRect(X + w * .48, Y, w * .05, h); }
        c.fillStyle = '#5d5852'; c.fillRect(X + w * .48, Y, w * .05, h); c.fillStyle = '#b4aea4'; c.fillRect(X - u * .07, Y + h + u * .03, w + u * .14, u * .05); c.fillStyle = 'rgba(40,34,30,.22)'; c.fillRect(X + w * rnd() * .8, Y + h + u * .08, u * .08, u * .3);
      } } }
  const texF = c => { const t = D(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }, tFach = texF(fach), tLuz = texF(fluz);
  const MC = new Mescla();
  for (const s of [-1, 1]) for (let f = 0; f < 3; f++) for (let z = 0; z < 360;) {
    const w = 12 + rnd() * 16, dp = 12 + rnd() * 14, h = 26 + rnd() * 34 + f * 20 * rnd() + (rnd() < .12 ? 40 : 0), x = s * (42 + f * 36 + rnd() * 14), cor = .5 + rnd() * .55, rz = rnd() < .08 ? (rnd() - .5) * .16 : 0;
    MC.caixa(x, -47 + h / 2, -z - dp / 2, w, h, dp, { cor, rz, esc: 1 / 24 });
    for (let k = 0; k < 2 + rnd() * 3; k++) { const ww = w * (.2 + rnd() * .4); MC.caixa(x + (rnd() - .5) * (w - ww), -47 + h + rnd() * 2.5, -z - dp * rnd(), ww, 1 + rnd() * 7, dp * (.2 + rnd() * .3), { cor: cor * .85, rz: rz + (rnd() - .5) * .1, esc: 1 / 24 }); }
    z += dp + 3 + rnd() * 18;
  }
  const gCid = D(MC.pronta()), mCid = D(new THREE.MeshLambertMaterial({ map: tFach, vertexColors: true, emissive: '#ffffff', emissiveMap: tLuz, emissiveIntensity: 0 }));
  const cidades = [0, 1].map(() => { const m = new THREE.Mesh(gCid, mCid); m.frustumCulled = false; cena.add(m); return m; });

  // ---------- chão dos lados, lava e o que cai do céu ----------
  const mChao = D(materialDesenho({ vertexColors: false }, { ruido, tipo: 'concreto', pinta: 'float ch = texture2D(tRuido, vMundo.xz * .03).r * .6 + texture2D(tRuido, vMundo.xz * .11).r * .4; diffuseColor.rgb *= .7 + .55 * ch; altura = texture2D(tRuido, vMundo.xz * .3).r * .06 + texture2D(tRuido, vMundo.xz * 1.1).g * .03;' })), chao = new THREE.Mesh(D(new THREE.PlaneGeometry(240, 420).rotateX(-Math.PI / 2)), mChao); chao.position.y = -.16; chao.receiveShadow = true; cena.add(chao);
  const mLava = D(new THREE.ShaderMaterial({ fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tRuido: { value: ruido }, uT }, vertexShader: 'varying vec3 vP;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n }', fragmentShader: 'uniform sampler2D tRuido; uniform float uT; varying vec3 vP;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){ vec2 q = vP.xz + vec2(0., uT * .5); float n = texture2D(tRuido, q * .024).r * .6 + texture2D(tRuido, q * .07 + uT * .004).r * .4; n += (texture2D(tRuido, q * .3).r - .5) * .12; float cr = smoothstep(.45, .56, n); vec3 c = mix(mix(vec3(3.2, 1.5, .28), vec3(2.2, .42, .03), smoothstep(.32, .46, n)), vec3(.035, .02, .018), cr); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n#include <fog_fragment>\n }' })), lava = new THREE.Mesh(gAgua, mLava); lava.position.y = -1.05; cena.add(lava);
  const NC = [0, 260, 520][qual] || 160, gC = D(new THREE.BufferGeometry()), aC = new Float32Array(NC * 3); for (let i = 0; i < NC * 3; i++) aC[i] = rnd(); gC.setAttribute('position', new THREE.BufferAttribute(aC, 3));
  const mCai = D(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uT, uZ: { value: 0 }, uV: { value: new THREE.Vector3() }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uTam: { value: .1 }, uAlt: { value: 800 } }, vertexShader: 'uniform float uT, uZ, uTam, uAlt; uniform vec3 uV, uC1, uC2; varying vec3 vC; varying float vA; void main(){ float w = -uZ + 8.; vec3 p = vec3(mod(position.x * 34. + uV.x * uT + sin(uT * .6 + position.z * 40.) * .6, 34.) - 17., mod(position.y * 16. + uV.y * uT, 16.), w - mod(w - position.z * 46. - uV.z * uT, 46.)); vC = position.y < .7 ? uC1 : uC2; vec4 m = viewMatrix * vec4(p, 1.); vA = smoothstep(1.5, 5., -m.z); gl_Position = projectionMatrix * m; gl_PointSize = min(26., (uTam + position.x * .06) * uAlt * projectionMatrix[1][1] / -m.z); }', fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - .5); if (r > .5) discard; gl_FragColor = vec4(vC, .9 * vA); \n#include <colorspace_fragment>\n }' })), cai = new THREE.Points(gC, mCai); cai.frustumCulled = false; cai.renderOrder = 5; cai.visible = false; cena.add(cai);

  // ---------- névoa no abismo e fumaça ----------
  const mNev = D(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { tRuido: { value: ruido }, uT: { value: 0 }, uF: { value: [.45, .32, .2][qual] }, uCor: { value: new THREE.Color(.75, .42, .25) } },
    vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'varying vec2 vU; varying vec3 vP; uniform sampler2D tRuido; uniform float uT, uF; uniform vec3 uCor; void main(){ float n = texture2D(tRuido, vP.xz * .004 + uT * .004).r * .6 + texture2D(tRuido, vP.xz * .011 - uT * .003).r * .4; float b = 1. - smoothstep(.25, .5, distance(vU, vec2(.5))); gl_FragColor = vec4(uCor, smoothstep(.36, .72, n) * uF * b); \n#include <colorspace_fragment>\n }',
  }));
  const gNev = D(new THREE.PlaneGeometry(520, 520)); gNev.rotateX(-Math.PI / 2);
  const nevoas = [[-28], [-20, -28, -36], [-15, -20, -25, -30, -35, -40]][qual].map(y => { const m = new THREE.Mesh(gNev, mNev); m.position.y = y; m.frustumCulled = false; m.renderOrder = 1; cena.add(m); return m; });
  const mFum = D(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { tRuido: { value: ruido }, uT: mNev.uniforms.uT, uCor: mNev.uniforms.uCor },
    vertexShader: 'varying vec2 vU; varying float vS; void main(){ vU = uv; vec4 c = modelMatrix * vec4(0., 0., 0., 1.); vS = c.x * .013; vec3 p = c.xyz + vec3(position.x + pow(uv.y, 1.6) * 26., position.y, 0.); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'varying vec2 vU; varying float vS; uniform sampler2D tRuido; uniform float uT; uniform vec3 uCor; void main(){ float n = texture2D(tRuido, vec2(vU.x * .5 + vS, vU.y * 1.1 - uT * .012)).r * .6 + texture2D(tRuido, vec2(vU.x * 1.4 + vS, vU.y * 2.6 - uT * .03)).g * .4; float l = mix(.16, .48, vU.y), m = 1. - smoothstep(l * .4, l, abs(vU.x - .5)); float a = smoothstep(.3, .62, n + m * .3 - .12) * m * (1. - smoothstep(.55, 1., vU.y)) * smoothstep(0., .05, vU.y); a = smoothstep(.12, .7, a); vec3 c = mix(vec3(.03, .028, .027), uCor * .5, .25 + .5 * n); gl_FragColor = vec4(c, a * .72 * (1. - smoothstep(.3, .8, vU.y))); \n\n#include <colorspace_fragment>\n }',
  }));
  const gFum = D(new THREE.PlaneGeometry(46, 110, 1, 12)); gFum.translate(0, 55, 0);
  const fumos = [[-78, -120], [64, -210], [-120, -300], [104, -60]].map(([x, z]) => { const m = new THREE.Mesh(gFum, mFum); m.position.set(x, -10, z); m.userData.z = z; m.frustumCulled = false; m.renderOrder = 2; cena.add(m); return m; });

  // chuva: riscos finos que caem inclinados, em volta da câmera
  const NCh = [140, 420, 900][qual], gCh = D(new THREE.InstancedBufferGeometry()); gCh.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); gCh.setAttribute('aG', new THREE.InstancedBufferAttribute(Float32Array.from({ length: NCh * 3 }, rnd), 3)); gCh.instanceCount = NCh;
  const mCh = D(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: { uT, uC: { value: new THREE.Color() } }, vertexShader: 'attribute vec3 aG; uniform float uT; varying float vA; void main(){ vec3 q = vec3(aG.x * 26. - 13., fract(aG.y - uT * (1.5 + aG.z * .5)) * 18. - 3., -mod(aG.z * 34. - cameraPosition.z, 34.) - 1.); vec3 c = vec3(cameraPosition.x + q.x, cameraPosition.y - 9. + q.y, cameraPosition.z + q.z); vec3 r = normalize(vec3(viewMatrix[0][0], 0., viewMatrix[2][0])); vA = .5 - .3 * smoothstep(8., 34., -q.z); vec3 p = c + r * position.x * .011 + vec3(.1, 1., 0.) * position.y * .75; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ gl_FragColor = vec4(uC, vA * .6); \n#include <colorspace_fragment>\n }' })), chuva = new THREE.Mesh(gCh, mCh); chuva.frustumCulled = false; chuva.renderOrder = 9; chuva.visible = false; cena.add(chuva);

  let ligado = qual > 0;
  return {
    // d = distância percorrida; a câmera está em z = -d
    atualizar(d, t, cam) {
      const b = Math.floor((d - 24) / PERIODO) * PERIODO; trechos.forEach((g, i) => { g.position.z = -(b + i * PERIODO); g.visible = b + i * PERIODO < d + 228; });
      // só o trecho perto do pelotão faz sombra
      trechos.forEach((g, i) => { const z0 = b + i * PERIODO, sim = ligado && z0 < d + 40 && z0 + PERIODO > d - 14; if (g.userData.s !== sim) { g.userData.s = sim; for (const m of g.children) if (!m.userData.semSombra && !m.userData.borda) m.castShadow = sim; } });
      const c = Math.floor((d - 60) / 360) * 360; cidades.forEach((m, i) => { m.position.z = -(c + i * 360); });
      for (const f of fumos) { let z = f.userData.z; while (z > -d + 20) z -= 360; f.position.z = z; }
      domo.position.copy(cam.position); agua.position.z = lava.position.z = -d - 150; chao.position.z = -d - 120; mCai.uniforms.uZ.value = d; mCai.uniforms.uAlt.value = renderer.domElement.height / 2; uTp.value = domo.material.uniforms.uT.value = mNev.uniforms.uT.value = uT.value = mFogo.uniforms.uT.value = t;
      for (const n of nevoas) n.position.z = -d - 120;
    },
    // muda as cores do lugar: cada nível tem seu clima
    clima(nome, de, tempo, corre) {
      const c = CLIMAS[nome] || CLIMAS.tarde, L = CLIMAS[de] || c; montar(L.lugar); if (L.terra || c.terra) mChao.color.set(L.terra || c.terra); const u = domo.material.uniforms; u.uAlto.value.set(c.alto); u.uMeio.value.set(c.meio); u.uBaixo.value.set(c.baixo); u.uNuvem.value.set(c.nuvem); u.uNuvemS.value.set(c.nuvemS); u.uDiscoC.value.set(c.disco); u.uCid.value.set(c.cidade); u.uTam.value = c.tamDisco; u.uCobre.value = c.cobre;
      const chove = c.chuva || tempo === 'chuva', nevoa = tempo === 'neblina', a = mAgua.uniforms, piso = L.lugar === 'neve' ? L : c; if (chove && !c.chuva) u.uCobre.value = .32;
      corNevoa.set(c.nevoa); if (!corre) cena.fog.color.copy(corNevoa); perto0 = nevoa ? 14 : c.longe[0]; longe0 = nevoa ? 88 : chove ? Math.min(160, c.longe[1]) : c.longe[1]; cena.fog.near = perto0; cena.fog.far = longe0;
      mAsf.color.set(piso.asfalto); uFaixa.value.set(piso.faixa); uPoste.value = L.lugar === 'avenida' ? 1.6 * Math.min(1, c.noite + .15) : 0; uMolha.value = chove ? .95 : c.molhado; uChuva.value = chove ? 1 : 0; chuva.visible = !!chove && L.lugar !== 'neve'; mCh.uniforms.uC.value.set(c.baixo).lerp(new THREE.Color('#ffffff'), .35);
      a.uCor.value.set(c.agua); a.uCeuA.value.set(c.alto); a.uCeuB.value.set(c.baixo); a.uSolC.value.set(c.disco); mCid.color.set(c.predio); mCid.emissiveIntensity = c.noite; mAco.color.set(c.aco); mConc.color.set(c.conc); mNev.uniforms.uCor.value.set(c.nevoa); refletirCeu(); return c;
    },
    // monta antes os lugares da partida (nomes de clima) e larga os que não servem mais
    guardar(nomes) { const L = new Set(nomes.map(n => CLIMAS[n].lugar)); for (const n of [...prontos.keys()]) if (!L.has(n) && n !== lugar) largar(n); for (const n of L) construir(n); },
    // neblina que fecha na troca de caminho: v de 0 a 1; dist = distância da câmera ao pelotão
    cortina(v, dist, dt) { const f = cena.fog; f.color.lerp(corNevoa, Math.min(1, dt * 5)); const q = v * v * (3 - 2 * v); f.near = perto0 + (dist - 9 - perto0) * q; f.far = longe0 + (dist + 9 - longe0) * Math.pow(q, .35); const u = domo.material.uniforms; u.uVeu.value = q; u.uVeuC.value.copy(f.color); },
    sombras(sim) { ligado = sim; },
    get lugar() { return info; },
    dispose() { ambiente(null); alvoCeu?.dispose(); pmrem?.dispose(); for (const n of [...prontos.keys()]) largar(n); for (const o of lixo) o.dispose(); cena.fog = null; },
  };
}
