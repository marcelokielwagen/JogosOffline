// Dragões da Mesa dos Dragões, esculpidos por código: a cabeça é uma forma lisa (várias massas fundidas, como barro) transformada
// em malha; o corpo é um tubo de grossura variável. As escamas são relevo calculado no material, com brasa entre elas.
import * as THREE from 'three';
import { membro } from '../modelagem.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const minS = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, maxS = (a, b, k) => -minS(-a, -b, k);
const elip = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = Math.sqrt(a * a + b * b + c * c); return (k - 1) * Math.min(rx, ry, rz); };
function caps(x, y, z, ax, ay, az, bx, by, bz, ra, rb) { const dx = bx - ax, dy = by - ay, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz))); return Math.hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - (ra + (rb - ra) * t); }

// Massas da cabeça (frente = +z, cima = +y, lados iguais)
function cranio(x0, y, z) {
  const x = Math.abs(x0);
  let d = elip(x, y, z, 0, 47, -44, 27, 19, 27);                                                    // crânio
  d = minS(d, elip(x, y, z, 0, 37, -10, 21, 13, 33), 12);                                            // focinho
  d = minS(d, elip(x, y, z, 0, 41, 15, 16, 9, 9), 7);                                                // ponta do nariz
  d = minS(d, elip(x, y, z, 10, 46, 15, 6, 5, 7), 4);                                                // narinas
  d = minS(d, elip(x, y, z, 27, 36, -40, 12, 13, 17), 9);                                            // bochecha
  d = minS(d, caps(x, y, z, 17, 28, 12, 31, 28, -34, 4.6, 5.4), 5);                                  // lábio de cima
  d = minS(d, caps(x, y, z, 7, 53, -9, 27, 61, -40, 4.2, 7), 5);                                     // sobrancelha
  d = minS(d, caps(x, y, z, 27, 61, -40, 33, 66, -58, 7, 3), 5);
  d = minS(d, caps(x, y, z, 0, 50, 10, 0, 62, -40, 3, 5), 6);                                        // crista do focinho
  for (let i = 0; i < 4; i++) d = minS(d, elip(x, y, z, 0, 52.5 + i * 2.6, 6 - i * 9, 3.4, 3.2, 3), 2.4);
  for (let i = 0; i < 3; i++) d = minS(d, caps(x, y, z, 9 + i * 1.5, 49 - i * 3.5, 4 - i * 2, 19 + i * 2, 45 - i * 4, -16, 1.6, 1.8), 2.6);   // rugas do rosnado
  d = minS(d, caps(x, y, z, 0, 44, -58, 0, 12, -84, 25, 27), 12);                                    // pescoço
  d = maxS(d, -elip(x, y, z, 21, 49, -21, 9, 6.4, 9.5), 3);                                          // órbita
  d = maxS(d, -elip(x, y, z, 10.5, 47, 22.5, 3.2, 2.6, 5), 2);                                       // furo da narina
  if (z > -52) d = maxS(d, -elip(x, y, z, 0, 19, -10, 19, 12.5, 40), 3);                             // céu da boca
  return Math.max(d, z > -56 ? 24 - y : -y - 2);
}
function mandibula(x0, y, z) {
  const x = Math.abs(x0);
  let d = caps(x, y, z, 38, 5, 17, 36, 7, -30, 5, 7); d = minS(d, caps(x, y, z, 36, 7, -30, 24, 12, -62, 7, 9), 6);
  d = minS(d, elip(x, y, z, 38, 7, 18, 6.5, 8, 7), 4); for (let i = 0; i < 4; i++) d = minS(d, elip(x, y, z, 43, 9, 8 - i * 13, 3, 4, 4), 3);
  return Math.max(d, -y);
}

// Transforma a forma em malha (redes de superfície: um ponto por célula cortada, sem tabelas)
export function malha(f, [x0, y0, z0], [x1, y1, z1], p) {
  const nx = Math.ceil((x1 - x0) / p) + 1, ny = Math.ceil((y1 - y0) / p) + 1, nz = Math.ceil((z1 - z0) / p) + 1, c = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k), id = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], idx = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) c[I(i, j, k)] = f(x0 + i * p, y0 + j * p, z0 + k * p);
  const canto = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], arestas = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], e = .4;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = canto.map(q => c[I(i + q[0], j + q[1], k + q[2])]); let n = 0; for (const q of v) if (q < 0) n++; if (!n || n === 8) continue;
    let sx = 0, sy = 0, sz = 0, m = 0; for (const [a, b] of arestas) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]), A = canto[a], B = canto[b]; sx += A[0] + (B[0] - A[0]) * t; sy += A[1] + (B[1] - A[1]) * t; sz += A[2] + (B[2] - A[2]) * t; m++; }
    const x = x0 + (i + sx / m) * p, y = y0 + (j + sy / m) * p, z = z0 + (k + sz / m) * p, gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
    id[I(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(gx / l, gy / l, gz / l);
  }
  const face = (a, b, d, g, inv) => { if (a < 0 || b < 0 || d < 0 || g < 0) return; inv ? idx.push(a, d, b, a, g, d) : idx.push(a, b, d, a, d, g); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = c[I(i, j, k)] < 0;
    if (s !== c[I(i + 1, j, k)] < 0) face(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], !s);
    if (s !== c[I(i, j + 1, k)] < 0) face(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], !s);
    if (s !== c[I(i, j, k + 1)] < 0) face(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], !s);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); return g;
}

// Desenho das escamas que se repete: r = altura, g = sulco, b = tom de cada escama
let escamasT = null;
function texturaEscamas() {
  if (escamasT) return escamasT;
  const T = 256, N = 8, d = new Uint8Array(T * T * 4), tom = Array.from({ length: N * N * 2 }, () => Math.random());
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    // escamas sobrepostas: vale a primeira (de cima para baixo) que cobre o ponto
    const u = x / T * N, v = y / T * N * 1.0; let h = 0, sulco = 1, qual = 0;
    for (let l = Math.floor(v) + 1, feito = false; l >= Math.floor(v) - 1 && !feito; l--) { const des = (l & 1) * .5, c = Math.floor(u - des); const dx = u - des - c - .5, dy = v - l; const r = Math.hypot(dx / .56, (dy < 0 ? dy / .3 : dy / 1.12)); if (dy > -.02 && r < 1) { h = (1 - r * r) * .35 + dy * .55 * (1 - Math.abs(dx) * .6) + .12 * (1 - Math.min(1, Math.abs(dx) / .07)); sulco = Math.max(0, Math.min(1, (r - .8) / .2)); qual = (((l % N) + N) % N) * N + ((c % N) + N) % N; feito = true; } }
    const i = (y * T + x) * 4; d[i] = Math.max(0, Math.min(255, h * 255)); d[i + 1] = sulco * 255; d[i + 2] = tom[qual] * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, T, T); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return escamasT = t;
}
// Couro: cor escura de fundo, cor de luz nas quinas das escamas, barriga clara; `brasa` acende o sulco (uniforme `brasa.value`)
export function couro({ cor, realce, barriga, tamanho = 26, corpo = false, relevo = 1.5 }) {
  const brasa = { value: 0 }, m = new THREE.MeshStandardMaterial({ color: cor, roughness: .42, metalness: .35, envMapIntensity: 1.5 });
  if (corpo) m.defines = { ...m.defines, USE_UV: '', CORPO: '' };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { esc: { value: texturaEscamas() }, tam: { value: tamanho }, realce: { value: new THREE.Color(realce) }, barr: { value: new THREE.Color(barriga) }, brasa, rel: { value: relevo } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 oP, oN;\n#ifdef CORPO\nvarying vec2 oU;\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\noP = position; oN = normal;\n#ifdef CORPO\noU = uv;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 oP, oN; uniform sampler2D esc; uniform float tam, brasa, rel; uniform vec3 realce, barr; vec3 eK; float eB;
      #ifdef CORPO
      varying vec2 oU; vec3 escama() { return texture2D(esc, oU).rgb; }
      #else
      vec3 escama() { vec3 w = pow(abs(normalize(oN)), vec3(5.)); w /= w.x + w.y + w.z; vec3 p = oP / tam; p.x = abs(p.x); return texture2D(esc, vec2(p.z, -p.y)).rgb * w.x + texture2D(esc, vec2(p.x, -p.z)).rgb * w.y + texture2D(esc, vec2(p.x, -p.y)).rgb * w.z; }
      #endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        eK = escama();
        #ifdef CORPO
        eB = smoothstep(.36, .44, abs(fract(oU.y / 3. + .25) - .5));
        #else
        eB = 0.;
        #endif
        diffuseColor.rgb = mix(diffuseColor.rgb * (.55 + eK.b * .7), realce, smoothstep(.3, .85, eK.r) * (.35 + eK.b * .35)); diffuseColor.rgb = mix(diffuseColor.rgb, barr, eB * .75); diffuseColor.rgb *= 1. - eK.g * .8;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float h = eK.r * rel; vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1) * faceDirection; vec3 gr = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); normal = normalize(abs(det) * normal - gr); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .2, .025) * eK.g * eK.g * brasa * (.35 + eK.b);');
  };
  m.brasa = brasa; return m;
}

let geoCranio = null, geoMand = null;
// Cabeça completa. Devolve o grupo, a parte de cima que se levanta e os materiais que acendem
export function criarCabeca(pele, M, { detalhe = 1.7, inteira = false } = {}) {
  geoCranio = geoCranio || malha(cranio, [-46, -3, -114], [46, 74, 27], detalhe); geoMand = geoMand || malha(mandibula, [-52, -2, -76], [52, 25, 29], detalhe);
  const g = new THREE.Group(), cima = new THREE.Group(), baixo = new THREE.Group(), s2 = m => { m.castShadow = m.receiveShadow = true; return m; }; cima.position.set(0, 30, -60); g.add(baixo, cima);
  const c = o => { o.position.y -= 30; o.position.z += 60; cima.add(s2(o)); return o; }, b = o => { baixo.add(s2(o)); return o; };
  c(new THREE.Mesh(geoCranio, pele)); b(new THREE.Mesh(geoMand, pele));
  const olho = new THREE.MeshStandardMaterial({ color: 0x120602, roughness: .08, emissive: 0xffffff, emissiveIntensity: .1, emissiveMap: (() => { const q = document.createElement('canvas'); q.width = q.height = 256; const k = q.getContext('2d'); k.fillStyle = '#1a0400'; k.fillRect(0, 0, 256, 256); const r = k.createRadialGradient(128, 128, 4, 128, 128, 74); r.addColorStop(0, '#fff0a0'); r.addColorStop(.4, '#ffa020'); r.addColorStop(.85, '#d03006'); r.addColorStop(1, '#300600'); k.fillStyle = r; k.beginPath(); k.arc(128, 128, 74, 0, 7); k.fill(); for (let i = 0; i < 90; i++) { const a = i * .07 * Math.PI; k.strokeStyle = i % 2 ? 'rgba(90,10,0,.35)' : 'rgba(255,230,120,.25)'; k.lineWidth = 1.5; k.beginPath(); k.moveTo(128 + Math.cos(a) * 14, 128 + Math.sin(a) * 14); k.lineTo(128 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); k.stroke(); } k.fillStyle = '#000'; k.beginPath(); k.ellipse(128, 128, 10, 66, 0, 0, 7); k.fill(); const t = new THREE.CanvasTexture(q); t.colorSpace = THREE.SRGBColorSpace; return t; })() });
  for (const s of [-1, 1]) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(7.4, 26, 18), olho); o.position.set(s * 19.5, 48.6, -21); o.rotation.set(-.55, -Math.PI / 2 + s * .5, 0, 'YXZ'); c(o);
    const T = (pts, r, m, o = {}) => c(membro(pts.map(([x, y, z]) => [x * s, y, z]), r, m, { n: 12, seg: 9, ...o }));
    // chifres com anéis, dois por lado
    T([[17, 60, -50], [27, 71, -64], [38, 74, -84], [47, 82, -104]], [6.4, 5.4, 3.4, .4], M.chifre, { n: 46, anel: t => 1 + Math.sin(t * 95) * .07 * (1 - t) }); T([[27, 52, -56], [39, 56, -68], [49, 60, -84]], [4, 2.8, .3], M.chifre, { n: 28, anel: t => 1 + Math.sin(t * 60) * .07 });
    // juba de espinhos atrás das bochechas
    for (let i = 0; i < 7; i++) { const a = -.5 + i * .3, r = 1 - Math.abs(i - 3) * .09; T([[27, 42 + Math.sin(a) * 12, -52], [38 * r + 4, 42 + Math.sin(a) * 22, -64], [54 * r, 40 + Math.sin(a) * 34, -84 - i * 2]], [4.2, 3, .2], i % 2 ? M.espinho : pele, { achat: .6, n: 8, seg: 7 }); }
    // presas e dentes de cima
    for (let i = 0; i < 9; i++) { const u = i / 8, x = 15.5 + u * 14.5, z = 15 - u * 46, l = i === 1 ? 15 : i === 4 ? 11 : 6.5 + (i % 2) * 2; T([[x, 28, z], [x + .6, 28 - l * .55, z + 1], [x - .4, 28 - l, z - 1.2]], [2.1 + l * .06, 1.6, .15], M.dente, { n: 6, seg: 8 }); }
    if (s > 0) for (const x of [-9, -3, 3, 9]) c(membro([[x, 28, 19], [x, 21, 20]], [1.9, .15], M.dente, { n: 4, seg: 7 }));
    // bigodes
    T([[14, 36, 19], [28, 31, 30], [44, 36, 28], [58, 48, 14], [66, 46, -4]], [1.9, 1.5, 1.1, .7, .1], M.espinho, { n: 26, seg: 7 });
    // dentes de baixo, presos na mandíbula
    for (let i = 0; i < 7; i++) { const z = 18 - i * 8, l = i ? 6 + (i % 2) * 2.5 : 12; b(membro([[s * 37, 9, z], [s * 36.4, 9 + l * .6, z + .8], [s * 37, 9 + l, z - .8]], [2.2, 1.5, .15], M.dente, { n: 6, seg: 8 })); }
    b(membro([[s * 38, 4, 24], [s * 42, 3, 33], [s * 47, 9, 36]], [2.4, 1.6, .2], M.espinho, { n: 6, seg: 7 }));
  }
  if (inteira) { const l = b(membro([[0, 9, -40], [0, 12, -10], [0, 9, 14]], [11, 9, 2], M.lingua, { achat: 1 })); l.scale.y = .6; baixo.position.y = -6; const q = new THREE.Mesh(new THREE.BoxGeometry(62, 4, 70), M.lingua); q.position.set(0, 4, -26); b(q); }
  // línguas de luz no fundo da garganta
  return { g, cima, baixo, olho };
}

// Corpo comprido ao longo de uma linha: escamas, placas da barriga e crista de espinhos
export function criarCorpo(pts, raios, pele, M, { espinhos = 40, cima = V(0, 1, 0), n = 220 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5), L = c.getLength(), seg = 22, pos = [], nor = [], uv = [], idx = [], g = new THREE.Group(), lado = V(), alto = V(), p = V(), q = V(); let v = 0, ant = null;
  const raio = t => { const f = t * (raios.length - 1), i = Math.min(raios.length - 2, Math.floor(f)), k = f - i; return raios[i] + (raios[i + 1] - raios[i]) * k * k * (3 - 2 * k); };
  const base = t => { c.getPointAt(t, p); const tg = c.getTangentAt(t); lado.crossVectors(tg, cima); if (lado.lengthSq() < .02 && ant) lado.copy(ant); lado.normalize(); (ant = ant || V()).copy(lado); alto.crossVectors(lado, tg).normalize(); return tg; };
  for (let i = 0; i <= n; i++) {
    const t = i / n, r = raio(t); base(t); v += L / n / Math.max(3, r) * .42;
    // u começa embaixo: a barriga fica na emenda
    for (let s = 0; s <= seg; s++) { const a = s / seg * Math.PI * 2 - Math.PI / 2, x = Math.cos(a), y = Math.sin(a), k = 1 + (y > .8 ? .1 : 0); pos.push(p.x + (lado.x * x + alto.x * y * k) * r, p.y + (lado.y * x + alto.y * y * k) * r, p.z + (lado.z * x + alto.z * y * k) * r); nor.push(lado.x * x + alto.x * y, lado.y * x + alto.y * y, lado.z * x + alto.z * y); uv.push(v, s / seg * 3 - .75); }
  }
  for (let i = 0; i < n; i++) for (let s = 0; s < seg; s++) { const a = i * (seg + 1) + s, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx);
  const m = new THREE.Mesh(ge, pele); m.castShadow = m.receiveShadow = true; g.add(m);
  for (let i = 1; i < espinhos; i++) { const t = i / espinhos, r = raio(t), tg = base(t), h = r * (.95 + (i % 2) * .25), P0 = p.clone().addScaledVector(alto, r * .85); g.add(membro([P0, q.copy(P0).addScaledVector(alto, h * .6).addScaledVector(tg, h * .25).clone(), q.copy(P0).addScaledVector(alto, h).addScaledVector(tg, h * .9).clone()], [r * .26, r * .17, .1], M.espinho, { n: 5, seg: 6, achat: .55 })); }
  return { g, curva: c, raio };
}
// Pata com garras agarrada num ponto (dir = para onde a pata aponta)
export function pata(de, joelho, ate, dir, r, pele, M) {
  const g = new THREE.Group(); g.add(membro([de, joelho, ate], [r * 1.3, r, r * .7], pele, { n: 14, seg: 12 })); const lado = V().crossVectors(dir, V(0, 1, 0)).normalize();
  for (const k of [-1.1, -.35, .4, 1.15]) { const b = ate.clone().addScaledVector(lado, k * r * .7), d = dir.clone().addScaledVector(lado, k * .35).normalize(), m = b.clone().addScaledVector(d, r * 1.5).add(V(0, r * .5, 0)), f = m.clone().addScaledVector(d, r * 1.1).add(V(0, -r * .7, 0)); g.add(membro([ate, b.lerp(m, .4).add(V(0, r * .3, 0)), m], [r * .5, r * .5, r * .42], pele, { n: 8, seg: 8 })); g.add(membro([m, f, f.clone().addScaledVector(d, r * .35).add(V(0, -r * .9, 0))], [r * .4, r * .28, .1], M.chifre, { n: 7, seg: 7 })); }
  return g;
}
