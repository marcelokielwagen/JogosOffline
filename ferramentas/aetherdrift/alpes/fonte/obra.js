/* =====================================================================
   OBRA — o jeito de construir: junta faces com textura medida em metros
   (madeira, pedra, reboco, telha, vidro) numa malha só. Aqui ficam também
   as peças que se repetem: janela com floreira, telhado e os chalés.
   ===================================================================== */
const MT = { madeira: 7, pedra: 8, reboco: 6, cascalho: 2, liso: -1, telha: 20, vidro: 21, lenha: 22, ardosia: 23 }, CORES_O = {};
class Obra {
  constructor() { this.P = []; this.N = []; this.C = []; this.O = []; this.em(0, 0, 0); }
  em(x, y, z, rot = 0) { this.x = x; this.y = y; this.z = z; this.k = Math.cos(rot); this.s = Math.sin(rot); return this; }
  // face convexa, pontos em ordem anti-horária vista de fora · op: { giro: textura deitada, tom: [por ponto], n: [normais] }
  face(p, cor, mt = -1, op = {}) {
    const [a, b, c] = p; let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let ux, uz; if (Math.abs(ny) > 0.97) { ux = 1; uz = 0; } else { const q = Math.hypot(nx, nz); ux = nz / q; uz = -nx / q; }
    const vx = ny * uz, vy = nz * ux - nx * uz, vz = -ny * ux, k = CORES_O[cor] ||= new THREE.Color(cor);
    const poe = i => {
      const [x, y, z] = p[i], n = op.n ? op.n[i] : [nx, ny, nz], t = op.tom ? op.tom[i] : 1, u = x * ux + z * uz, v = x * vx + y * vy + z * vz;
      this.P.push(this.x + x * this.k + z * this.s, this.y + y, this.z - x * this.s + z * this.k); this.N.push(n[0] * this.k + n[2] * this.s, n[1], -n[0] * this.s + n[2] * this.k); this.C.push(k.r * t, k.g * t, k.b * t);
      op.giro ? this.O.push(v, u, mt) : this.O.push(u, v, mt);
    };
    for (let i = 1; i < p.length - 1; i++) { poe(0); poe(i); poe(i + 1); } return this;
  }
  // caixa com giro próprio (rz, rx, ry); mt pode ser { lado, topo }; sem: faces que não se veem ('b' baixo, 't' trás)
  caixa(cor, mt, w, h, d, x, y, z, { rz = 0, rx = 0, ry = 0, giro, sem = '', tom, corTopo } = {}) {
    const cz = Math.cos(rz), sz = Math.sin(rz), cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), m = typeof mt === 'object' ? mt : { lado: mt, topo: mt }, o = { giro, tom };
    const V = (a, b, c) => { let X = a * w / 2, Y = b * h / 2, Z = c * d / 2, t = Y * cx - Z * sx; Z = Y * sx + Z * cx; Y = t; t = X * cz - Y * sz; Y = X * sz + Y * cz; X = t; t = X * cy + Z * sy; Z = -X * sy + Z * cy; return [x + t, y + Y, z + Z]; };
    this.face([V(-1, -1, 1), V(1, -1, 1), V(1, 1, 1), V(-1, 1, 1)], cor, m.lado, o); if (!sem.includes('t')) this.face([V(1, -1, -1), V(-1, -1, -1), V(-1, 1, -1), V(1, 1, -1)], cor, m.lado, o);
    this.face([V(1, -1, 1), V(1, -1, -1), V(1, 1, -1), V(1, 1, 1)], cor, m.lado, o); this.face([V(-1, -1, -1), V(-1, -1, 1), V(-1, 1, 1), V(-1, 1, -1)], cor, m.lado, o);
    this.face([V(-1, 1, 1), V(1, 1, 1), V(1, 1, -1), V(-1, 1, -1)], corTopo || cor, m.topo); if (!sem.includes('b')) this.face([V(-1, -1, -1), V(1, -1, -1), V(1, -1, 1), V(-1, -1, 1)], cor, m.lado, { tom: [0.6, 0.6, 0.6, 0.6] }); return this;
  }
  tubo(cor, mt, a, b, r, n = 6, r2 = r) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), e = d.map(v => v / l), t = Math.abs(e[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], u0 = X(e, t), ul = Math.hypot(...u0), u = u0.map(v => v / ul), w = X(e, u);
    const pt = (o, i, R) => { const c = Math.cos(i / n * TAU), s = Math.sin(i / n * TAU); return [o[0] + (u[0] * c + w[0] * s) * R, o[1] + (u[1] * c + w[1] * s) * R, o[2] + (u[2] * c + w[2] * s) * R]; }, nn = i => pt([0, 0, 0], i, 1);
    for (let i = 0; i < n; i++) this.face(r2 < 0.01 ? [pt(a, i, r), pt(a, i + 1, r), b] : [pt(a, i, r), pt(a, i + 1, r), pt(b, i + 1, r2), pt(b, i, r2)], cor, mt, { n: r2 < 0.01 ? [nn(i), nn(i + 1), nn(i + 0.5)] : [nn(i), nn(i + 1), nn(i + 1), nn(i)] }); return this;
  }
  bola(cor, x, y, z, r, ry = r) {
    const T = [x, y + ry, z], B = [x, y - ry * 0.7, z], e = i => [x + Math.cos(i * TAU / 5) * r, y, z + Math.sin(i * TAU / 5) * r], d = i => [Math.cos(i * TAU / 5), 0.25, Math.sin(i * TAU / 5)];
    for (let i = 0; i < 5; i++) { this.face([T, e(i + 1), e(i)], cor, -1, { n: [[0, 1, 0], d(i + 1), d(i)] }); this.face([B, e(i), e(i + 1)], cor, -1, { n: [[0, -1, 0], d(i), d(i + 1)] }); } return this;
  }
  malha(raiz, mat, sombra = true) {
    if (!this.P.length) return null; const g = new THREE.BufferGeometry(), n = this.P.length, c = new Uint8Array(n), nn = new Int8Array(n); for (let i = 0; i < n; i++) { c[i] = lim(this.C[i], 0, 1) * 255; nn[i] = Math.round(this.N[i] * 127); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 3, true)); g.setAttribute('aObra', new THREE.Float32BufferAttribute(this.O, 3)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.castShadow = sombra; m.receiveShadow = true; m.renderOrder = 4; raiz.add(m); this.P = this.N = this.C = this.O = null; return m;
  }
}
function materialObra() {
  const m = comNeblina(new THREE.MeshLambertMaterial({ vertexColors: true })), antes = m.onBeforeCompile; m.customProgramCacheKey = () => 'obra';
  m.onBeforeCompile = sh => {
    antes(sh); Object.assign(sh.uniforms, { uChao: TX.uChao, uMedia: TX.uMedia });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aObra; varying vec3 vObra, vNO;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vObra = aObra; vNO = mat3(modelMatrix) * normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObra, vNO; float vidro;\n' + GLSL_FOTO).replace('#include <color_fragment>', `#include <color_fragment>
      { int k = int(floor(vObra.z + .5)); vec2 q = vObra.xy; float d = distance(vMundo, cameraPosition); vidro = 0.;
        if (k == 7) { diffuseColor.rgb *= mix(vec3(1.), foto(7, q * .55), .85); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .55, .15))) * vec3(1.06, 1., .9), diffuseColor.rgb, .60); }
        else if (k == 8) diffuseColor.rgb *= mix(vec3(1.), foto(8, q * .36), .9);
        else if (k == 6) diffuseColor.rgb *= mix(vec3(1.), foto(6, q * .16), .4) * (.9 + .16 * texture2D(uRuido, q * .05).b);
        else if (k == 2) diffuseColor.rgb *= foto(2, q * .5);
        else if (k == 20 || k == 23) {   // telhas de madeira ou de ardósia, com musgo
          float e = k == 20 ? .42 : .26, f = q.y / e, r = floor(f), c = q.x / (e * .62) + mod(r, 2.) * .5 + h21(vec2(r, 3.)) * .3, h = h21(vec2(floor(c), r)), lod = smoothstep(260., 40., d); f = fract(f);
          diffuseColor.rgb *= mix(.90, (.70 + .5 * h) * mix(1., .45, smoothstep(.78, 1., f)) * mix(.7, 1., smoothstep(.0, .1, fract(c))), lod); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10, .115, .05), smoothstep(.55, .85, texture2D(uRuido, q * .037 + .4).b) * .45); }
        else if (k == 21) vidro = 1.;
        else if (k == 22) { vec2 c = q * 5.5; c.x += mod(floor(c.y), 2.) * .5; vec2 f = fract(c) - .5; float r = length(f), h = h21(floor(c)); diffuseColor.rgb *= mix(vec3(.12), vec3(.75 + .5 * h), smoothstep(.48, .40, r)) * (.82 + .18 * sin(r * 40.)); } }`)
      .replace('gl_FragColor.rgb = comAr(gl_FragColor.rgb, vMundo);', `if (vidro > .5) { vec3 v = normalize(vMundo - cameraPosition), n = normalize(vNO), r = reflect(v, n); float fr = .10 + .75 * pow(1. - max(dot(-v, n), 0.), 3.); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(.10, .14, .10), vec3(.62, .76, .92), smoothstep(-.05, .35, r.y)), fr); }
      gl_FragColor.rgb = comAr(gl_FragColor.rgb, vMundo);`);
  };
  return m;
}

// ---------- peças ----------
const GERANIO = ['#d3202a', '#e0453f', '#c8202e', '#e88aa0', '#d3202a'];
const arcoPts = (w, h, n = 6) => { const p = [[-w / 2, 0], [w / 2, 0]], r = w / 2; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI; p.push([Math.cos(a) * r, h - r + Math.sin(a) * r]); } return p; };
// janela na parede: (x, y do peitoril, z) olhando para o ângulo r (0 = frente) · folha: cor da veneziana · vaso: floreira
function janela(O, F, x, y, z, r, w, h, folha, vaso) {
  const c = Math.cos(r), s = Math.sin(r), V = (a, b, q) => [x + a * c + q * s, y + b, z - a * s + q * c], Q = (K, cor, mt, a0, b0, a1, b1, q) => K.face([V(a0, b0, q), V(a1, b0, q), V(a1, b1, q), V(a0, b1, q)], cor, mt), W = w / 2;
  Q(O, '#efe9dc', -1, -W - 0.1, -0.1, W + 0.1, h + 0.1, 0.03); Q(O, '#27323a', MT.vidro, -W, 0, W, h, 0.06);
  if (folha) for (const l of [-1, 1]) Q(O, folha, MT.madeira, l < 0 ? -W - 0.12 - W : W + 0.12, -0.04, l < 0 ? -W - 0.12 : W + 0.12 + W, h + 0.04, 0.05);
  Q(F, '#efe9dc', -1, -0.03, 0, 0.03, h, 0.085); Q(F, '#efe9dc', -1, -W, h * 0.55, W, h * 0.55 + 0.05, 0.085);
  if (vaso) {
    F.caixa('#5b3a22', MT.madeira, w + 0.25, 0.2, 0.22, ...V(0, -0.2, 0.16), { ry: r }); const n = Math.max(3, Math.round(w / 0.3));
    for (let k = 0; k <= n; k++) { const a = -W + k * w / n; F.bola('#3f6a2a', ...V(a, -0.04, 0.18), 0.15, 0.12); F.bola(GERANIO[(k * 3 + Math.abs(x * 7 | 0)) % 5], ...V(a + 0.05, 0.05 + (k % 2) * 0.05, 0.24), 0.12, 0.09); }
  }
}
// duas águas, com a cumeeira ao longo de z (zc = meio do telhado)
function telhado(O, w, d, y, inc, bx, bz, cor, mad, mt = MT.telha, esp = 0.24, zc = 0) {
  const a = Math.atan(inc), L = (w / 2 + bx) / Math.cos(a), H = w / 2 * inc;
  for (const l of [-1, 1]) O.caixa(mad, { lado: MT.madeira, topo: mt }, L, esp, d + 2 * bz, l * (w / 2 + bx) / 2, y + H - (w / 2 + bx) * inc / 2 + esp / 2 / Math.cos(a), zc, { rz: -l * a, corTopo: cor });
  O.caixa(mad, MT.madeira, 0.34, 0.16, d + 2 * bz, 0, y + H + esp * 1.1, zc, { giro: true }); return y + H;
}
const MADEIRAS = ['#7a4c2a', '#8a5a34', '#66412a', '#97683d', '#5a3e2c', '#7f6143'], FOLHAS_J = ['#3e6b45', '#9c2f25', '#3e6b45', '#e6dfcf', '#35597c', '#8a2f26'], TELHAS = ['#6f6257', '#5f5650', '#7a5140', '#66605a'];
function fazerChale(Z, c, i) {
  const { O, F } = Z; O.em(c.x, c.y, c.z, c.rot); F.em(c.x, c.y, c.z, c.rot);
  const w = c.w, d = c.d, W = w / 2, D = d / 2, celeiro = c.tipo === 'celeiro', mad = MADEIRAS[i % 6], folha = FOLHAS_J[(i * 5 + 1) % 6], h1 = celeiro ? 1.1 : 2.75, ha = 2.55, h2 = h1 + (celeiro ? 2.8 : c.n * ha), inc = 0.44 + (i % 3) * 0.05, claro = i % 3 !== 1, H = W * inc, vig = '#4b3322';
  // embasamento: pedra ou reboco branco; desce 3 m para nunca aparecer vão no terreno
  O.caixa('#a59a89', MT.pedra, w + 0.16, 3.7, d + 0.16, 0, -1.35, 0, { sem: 'b' }); O.caixa(claro ? '#e9e3d6' : '#b0a593', claro ? MT.reboco : MT.pedra, w, h1, d, 0, h1 / 2, 0, { sem: 'b', tom: [0.86, 0.86, 0.78, 0.78] });
  O.caixa(mad, MT.madeira, w + 0.3, h2 - h1, d + 0.3, 0, (h1 + h2) / 2, 0, { giro: true, tom: [1, 1, 0.66, 0.66] });
  for (const l of [1, -1]) O.face([[-l * (W + 0.15), h2, l * (D + 0.15)], [l * (W + 0.15), h2, l * (D + 0.15)], [0, h2 + H + 0.06, l * (D + 0.15)]], mad, MT.madeira, { tom: [0.8, 0.8, 0.5] });
  const topo = telhado(O, w + 0.3, d, h2, inc, celeiro ? 0.7 : 1.15, celeiro ? 0.8 : 1.5, TELHAS[i % 4], vig);
  for (let k = 0; k < 5; k++) { const x = (k - 2) * W * 0.5; F.caixa(vig, MT.madeira, 0.2, 0.24, 1.35, x, h2 + H - Math.abs(x) * inc - 0.2, D + 0.75); }   // pontas das terças
  if (celeiro) { O.face([[-1.3, 0.2, D + 0.18], [1.3, 0.2, D + 0.18], [1.3, 2.9, D + 0.18], [-1.3, 2.9, D + 0.18]], '#3b281a', MT.madeira); O.caixa('#7a5a3a', MT.lenha, 0.7, 1.5, 3.2, W + 0.5, 0.7, -1.2); return; }
  const chx = W * 0.38, chz = -d * 0.18, chy = topo - chx * inc; O.caixa('#d8d0c0', MT.reboco, 0.9, 3, 0.9, chx, chy + 0.3, chz); O.caixa('#6a625a', MT.pedra, 1.15, 0.16, 1.15, chx, chy + 1.86, chz); c.fumaca = [chx, chy + 2, chz];
  // janelas: térreo, andares e sótão; porta
  const nj = Math.max(2, Math.floor((w - 1.2) / 2.5)), nl = Math.max(2, Math.floor((d - 1) / 2.9)), px = i % 2 ? -1 : 1, vao = (w - 1.4) / nj;
  for (let k = 0; k < nj; k++) {
    const x = (k - (nj - 1) / 2) * vao; if (k !== (px < 0 ? 0 : nj - 1)) janela(O, F, x, 1.0, D, 0, 0.95, 1.15, claro ? folha : null, false); janela(O, F, x, 1.0, -D, Math.PI, 0.95, 1.15, folha, false);
    for (let a = 0; a < c.n; a++) { const y = h1 + 0.95 + a * ha; janela(O, F, x, y, D + 0.15, 0, 1.0, 1.15, folha, false); janela(O, F, x, y, -D - 0.15, Math.PI, 0.95, 1.1, folha, false); }
  }
  for (const l of [-1, 1]) for (let k = 0; k < nl; k++) { const z = (k - (nl - 1) / 2) * (d - 1) / nl; for (let a = 0; a < c.n; a++) janela(O, F, l * (W + 0.15), h1 + 0.85 + a * ha, z, l * Math.PI / 2, 0.95, 1.1, folha, true); if (k) janela(O, F, l * W, 1.0, z, l * Math.PI / 2, 0.9, 1.0, null, false); }
  if (H > 1.9) for (const x of [-0.85, 0.85]) janela(O, F, x, h2 + 0.3, D + 0.15, 0, 0.7, 0.85, folha, false);
  { const x = px * (nj - 1) / 2 * vao; O.face([[x - 0.62, 0, D + 0.05], [x + 0.62, 0, D + 0.05], [x + 0.62, 2.2, D + 0.05], [x - 0.62, 2.2, D + 0.05]], '#4a2f1c', MT.madeira); O.caixa('#8f887c', MT.pedra, 1.9, 0.5, 1.0, x, -0.12, D + 0.55); }
  for (let a = 0; a < c.n; a++) {   // sacadas floridas em cada andar de madeira
    const y = h1 + 0.06 + a * ha, sw = w + 0.3 - (a ? 1.2 : 0), sd = 1.25, zf = D + 0.15 + sd, n = Math.round(sw / 0.5), alt = a === c.n - 1 ? h2 - y - 0.2 : ha;
    O.caixa(vig, MT.madeira, sw, 0.14, sd, 0, y, D + 0.15 + sd / 2); O.caixa(mad, MT.madeira, sw, 0.82, 0.07, 0, y + 0.52, zf); O.caixa(vig, MT.madeira, sw + 0.06, 0.1, 0.16, 0, y + 0.98, zf);
    for (const l of [-1, 1]) { O.caixa(mad, MT.madeira, 0.07, 0.82, sd, l * sw / 2, y + 0.52, D + 0.15 + sd / 2); F.caixa(vig, MT.madeira, 0.15, alt, 0.15, l * (sw / 2 - 0.12), y + alt / 2, zf - 0.1); }
    O.caixa('#4c7a33', -1, sw - 0.3, 0.16, 0.2, 0, y + 1.06, zf + 0.12, { sem: 'bt' }); O.caixa('#c42a2e', -1, sw - 0.4, 0.1, 0.16, 0, y + 1.17, zf + 0.15, { sem: 'bt' });
    for (let k = 0; k <= n; k++) { const x = -sw / 2 + 0.2 + k * (sw - 0.4) / n; F.bola('#3f6a2a', x, y + 0.98 - (k % 3) * 0.05, zf + 0.21, 0.27, 0.2); F.bola(GERANIO[(k + i) % 5], x + 0.1, y + 1.12 + (k % 2) * 0.05, zf + 0.25, 0.22, 0.15); F.bola(GERANIO[(k + i + 2) % 5], x - 0.14, y + 0.98, zf + 0.35, 0.15, 0.11); }
  }
  O.caixa('#8a6a48', MT.lenha, 0.6, 1.35, 2.6, -px * (W + 0.42), 0.6, -D * 0.4);   // pilha de lenha e banco
  { const x = -px * W * 0.35, b = '#6b4a2e'; F.caixa(b, MT.madeira, 1.7, 0.08, 0.45, x, 0.47, D + 0.5); F.caixa(b, MT.madeira, 1.7, 0.45, 0.06, x, 0.72, D + 0.3); for (const l of [-1, 1]) F.caixa(b, MT.madeira, 0.08, 0.47, 0.4, x + l * 0.7, 0.23, D + 0.5); }
}
