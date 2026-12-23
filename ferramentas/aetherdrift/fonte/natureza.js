/* =====================================================================
   NATUREZA — o que dá realismo ao vale:
   textura de ruído (relevo fino do chão, da pedra e das ondas), erosão
   da chuva nas montanhas, sombra das montanhas e cantos escuros
   calculados uma vez ao abrir o vale, serras de verdade ao longe,
   árvores com folhas e pedras arredondadas.
   ===================================================================== */

// ---------- textura de ruído que se repete sem emenda: RG = inclinação, B = altura, A = rachaduras ----------
function texturaRuido() {
  const n = 256, H = new Float32Array(n * n), A = new Float32Array(n * n); semear(777);
  const camada = (per, amp, dest, crista) => {
    const g = new Float32Array(per * per * 2); for (let i = 0; i < per * per; i++) { const a = rnd() * TAU; g[i * 2] = Math.cos(a); g[i * 2 + 1] = Math.sin(a); }
    const pt = (ix, iz, dx, dz) => { const k = ((iz % per) * per + ix % per) * 2; return g[k] * dx + g[k + 1] * dz; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i / n * per, z = j / n * per, xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
      const r = mix(mix(pt(xi, zi, xf, zf), pt(xi + 1, zi, xf - 1, zf), u), mix(pt(xi, zi + 1, xf, zf - 1), pt(xi + 1, zi + 1, xf - 1, zf - 1), u), v) * 1.4;
      dest[j * n + i] += amp * (crista ? 1 - Math.abs(r) * 2 : r);
    }
  };
  [[5, 0.5], [11, 0.3], [23, 0.18], [47, 0.1], [90, 0.06]].forEach(([p, a]) => camada(p, a, H));
  [[7, 0.5], [15, 0.3], [34, 0.2]].forEach(([p, a]) => camada(p, a, A, true));
  const d = new Uint8Array(n * n * 4), b = v => lim(Math.round(v * 255), 0, 255);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, gx = H[j * n + (i + 1) % n] - H[j * n + (i + n - 1) % n], gz = H[((j + 1) % n) * n + i] - H[((j + n - 1) % n) * n + i];
    d[c * 4] = b(0.5 + gx * 4); d[c * 4 + 1] = b(0.5 + gz * 4); d[c * 4 + 2] = b(0.5 + H[c] * 0.95); d[c * 4 + 3] = b(A[c] * 1.1 - 0.05);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = matchMedia('(pointer: coarse)').matches ? 2 : 4; t.needsUpdate = true;
  return t;
}
U.uRuido.value = texturaRuido();

// ---------- erosão: gotas de chuva descem o morro, cavam sulcos e largam terra no pé da encosta ----------
function erodir(h, n, cel, forca, gotas) {
  const raio = 2, pinc = []; let soma = 0;
  for (let j = -raio; j <= raio; j++) for (let i = -raio; i <= raio; i++) { const w = raio + 0.5 - Math.hypot(i, j); if (w > 0) { pinc.push([j * n + i, w]); soma += w; } }
  for (const p of pinc) p[1] /= soma;
  for (let g = 0; g < gotas; g++) {
    let x = entre(4, n - 5), z = entre(4, n - 5), dx = 0, dz = 0, vel = 1, agua = 1, carga = 0;
    for (let k = 0; k < 42; k++) {
      const i = Math.floor(x), j = Math.floor(z), c = j * n + i, fx = x - i, fz = z - j;
      const a = h[c], b = h[c + 1], e = h[c + n], f = h[c + n + 1], y = a * (1 - fx) * (1 - fz) + b * fx * (1 - fz) + e * (1 - fx) * fz + f * fx * fz;
      const gx = ((b - a) * (1 - fz) + (f - e) * fz) / cel, gz = ((e - a) * (1 - fx) + (f - b) * fx) / cel;
      dx = dx * 0.12 - gx * 0.88; dz = dz * 0.12 - gz * 0.88; const l = Math.hypot(dx, dz); if (l < 1e-5) break; dx /= l; dz /= l;
      x += dx; z += dz; if (x < 4 || z < 4 || x > n - 5 || z > n - 5) break;
      const i2 = Math.floor(x), j2 = Math.floor(z), c2 = j2 * n + i2, u = x - i2, v = z - j2;
      const dh = (h[c2] * (1 - u) * (1 - v) + h[c2 + 1] * u * (1 - v) + h[c2 + n] * (1 - u) * v + h[c2 + n + 1] * u * v - y) / cel;
      const cap = Math.max(-dh, 0.01) * vel * agua * 4;
      if (carga > cap || dh > 0) {
        const q = (dh > 0 ? Math.min(dh, carga) : (carga - cap) * 0.3) , m = q * cel * forca[c]; carga -= q;
        h[c] += m * (1 - fx) * (1 - fz); h[c + 1] += m * fx * (1 - fz); h[c + n] += m * (1 - fx) * fz; h[c + n + 1] += m * fx * fz;
      } else {
        const q = Math.min((cap - carga) * 0.3, -dh), m = q * cel * forca[c]; if (m > 0) for (const p of pinc) h[c + p[0]] -= m * p[1] * (forca[c + p[0]] > 0 ? 1 : 0);
        carga += q;
      }
      vel = Math.sqrt(Math.max(vel * vel - dh * 4, 0.05)); if (vel > 4) vel = 4; agua *= 0.98;
    }
  }
}

// ---------- luz do vale: sombra das montanhas + vales mais fechados recebem menos céu ----------
function calcularLuz(def) {
  const { h, n, cel } = TER, s = new THREE.Vector3(...def.ceu.sol).normalize(), hl = Math.hypot(s.x, s.z), sx = s.x / hl, sz = s.z / hl, sobe = s.y / hl * 1.45;   // sol um pouco mais alto: sombra existe, mas o vale continua claro
  const som = new Float32Array(n * n), ao = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, y = h[c]; let pior = -1;
    for (let d = 2.5, k = 0; k < 40; k++, d *= 1.13) {
      const x = Math.round(i + sx * d), z = Math.round(j + sz * d); if (x < 0 || z < 0 || x >= n || z >= n) break;
      const q = (h[z * n + x] - y) / (d * cel) - sobe; if (q > pior) pior = q;
    }
    som[c] = 1 - suave(-0.07, 0.05, pior);
  }
  const borra = (src, r) => {   // média em volta (horizontal e depois vertical)
    const t = new Float32Array(n * n), o = new Float32Array(n * n), w = 2 * r + 1;
    for (let j = 0; j < n; j++) { let a = 0; for (let i = -r; i <= r; i++) a += src[j * n + lim(i, 0, n - 1)]; for (let i = 0; i < n; i++) { t[j * n + i] = a / w; a += src[j * n + Math.min(i + r + 1, n - 1)] - src[j * n + Math.max(i - r, 0)]; } }
    for (let i = 0; i < n; i++) { let a = 0; for (let j = -r; j <= r; j++) a += t[lim(j, 0, n - 1) * n + i]; for (let j = 0; j < n; j++) { o[j * n + i] = a / w; a += t[Math.min(j + r + 1, n - 1) * n + i] - t[Math.max(j - r, 0) * n + i]; } }
    return o;
  };
  const b1 = borra(h, Math.round(14 / cel)), b2 = borra(h, Math.round(65 / cel));
  for (let c = 0; c < n * n; c++) ao[c] = lim(1 - Math.max(b1[c] - h[c], -2) * 0.075 - Math.max(b2[c] - h[c], -14) * 0.0055, 0.42, 1.12);
  TER.som = borra(som, 1); TER.ao = ao; TER.mata = new Float32Array(n * n);
}
// guarda altura, sombra, cantos e mata numa textura que todos os materiais leem; e a cor já iluminada, para o reflexo na água
let _texLuz = null, _texCor = null;
function publicarLuz(def, geoTer) {
  const { n, cel, ini, h, som, ao, mata } = TER, d = new Uint16Array(n * n * 4), hf = THREE.DataUtils.toHalfFloat, c8 = new Uint8Array(n * n * 4);
  const cor = geoTer.attributes.color.array, nor = geoTer.attributes.normal.array, masc = geoTer.attributes.aMasc.array, sol3 = new THREE.Vector3(...def.ceu.sol).normalize();
  const ro = new THREE.Color(def.cores.rocha[0]), nv = new THREE.Color(def.cores.neve), fol = new THREE.Color(def.vegetacao.pinheiros[0]).lerp(new THREE.Color(def.vegetacao.folhas[0]), 0.5), k = new THREE.Color();
  for (let i = 0; i < n * n; i++) {
    d[i * 4] = hf(h[i]); d[i * 4 + 1] = hf(som[i]); d[i * 4 + 2] = hf(ao[i]); d[i * 4 + 3] = hf(Math.min(mata[i], 1));
    k.setRGB(cor[i * 3], cor[i * 3 + 1], cor[i * 3 + 2]).lerp(ro, suave(def.cores.pedraDe, def.cores.pedraDe + 0.14, masc[i * 3])).lerp(nv, suave(-6, 14, masc[i * 3 + 1])).lerp(fol, Math.min(mata[i], 1) * 0.8);
    const l = 0.42 * ao[i] + 0.75 * Math.max(nor[i * 3] * sol3.x + nor[i * 3 + 1] * sol3.y + nor[i * 3 + 2] * sol3.z, 0) * mix(0.35, 1, som[i]);
    k.multiplyScalar(l).convertLinearToSRGB(); c8[i * 4] = lim(k.r, 0, 1) * 255; c8[i * 4 + 1] = lim(k.g, 0, 1) * 255; c8[i * 4 + 2] = lim(k.b, 0, 1) * 255; c8[i * 4 + 3] = 255;
  }
  if (_texLuz) { _texLuz.dispose(); _texCor.dispose(); }
  _texLuz = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType); _texCor = new THREE.DataTexture(c8, n, n, THREE.RGBAFormat); _texCor.colorSpace = THREE.SRGBColorSpace;
  for (const t of [_texLuz, _texCor]) { t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
  U.uLuz.value = _texLuz; U.uCorVale.value = _texCor; U.uLuzE.value.set(1 / (cel * n), (0.5 - ini / cel) / n);
}
function marcarMata(x, z, r, q) {   // chão sombreado debaixo das copas
  const { n, cel, ini, mata } = TER, gi = (x - ini) / cel, gj = (z - ini) / cel, R = r / cel + 0.8;
  for (let j = Math.max(Math.ceil(gj - R), 0); j <= Math.min(gj + R, n - 1); j++) for (let i = Math.max(Math.ceil(gi - R), 0); i <= Math.min(gi + R, n - 1); i++) mata[j * n + i] += q * Math.max(0, 1 - Math.hypot(i - gi, j - gj) / R);
}

// ---------- serras ao longe: relevo de verdade em volta do vale, some na distância ----------
function criarSerras(raiz, def, mat) {
  const cel = 50, n = 133, ini = -cel * (n - 1) / 2, rel = def.relevo, alt = def.longe[1][2], pos = new Float32Array(n * n * 3), ind = [];
  const base = rel.base + rel.borda;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ini + i * cel, z = ini + j * cel, e = Math.max(Math.abs(x), Math.abs(z)), r = Math.hypot(x, z), c = j * n + i;
    let y;
    if (e < 1001) y = alturaTerreno(x, z) - (e < 990 ? 45 : 3);
    else {
      let m = base * 0.75 + alt * (0.75 + 0.35 * suave(1100, 2600, r)) * Math.pow(cristas(x / 900 + 5.3, z / 900 - 2.1, 5), 1.5) * (0.75 + 0.5 * fbm(x / 1500 + 2, z / 1500, 2));
      if (rel.plato) { const p = rel.plato * 2, q = m / p, f = q - Math.floor(q); m = (Math.floor(q) + suave(0.5, 0.9, f)) * p; }
      y = mix(alturaTerreno(x, z), m, suave(1000, 1350, e));
    }
    pos[c * 3] = x; pos[c * 3 + 1] = y; pos[c * 3 + 2] = z;
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    if (Math.max(Math.abs(ini + (i + 0.5) * cel), Math.abs(ini + (j + 0.5) * cel)) < 960) continue;
    const a = j * n + i, b = a + n; ind.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(ind); geo.computeVertexNormals();
  const nor = geo.attributes.normal.array, cols = new Float32Array(n * n * 3), masc = new Float32Array(n * n * 3), cor = def.cores;
  const g1 = new THREE.Color(cor.aridez ? cor.arido[1] : cor.grama[1]), g2 = new THREE.Color(cor.alpino), k = new THREE.Color();
  for (let c = 0; c < n * n; c++) {
    const x = pos[c * 3], y = pos[c * 3 + 1], z = pos[c * 3 + 2]; k.copy(g1).lerp(g2, suave(cor.linhaArvore, cor.linhaArvore + 120, y)); cols.set([k.r, k.g, k.b], c * 3);
    masc.set([(1 - nor[c * 3 + 1]) * 1.5 + 0.1 + perlin(x / 200, z / 200) * 0.08, y - cor.linhaNeve - perlin(x / 200 + 7, z / 200) * 50, 0], c * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.setAttribute('aMasc', new THREE.BufferAttribute(masc, 3));
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 6; raiz.add(m);
}

// =====================================================================
// FORMAS: bola deformada com sombreado liso, árvores e pedras
// =====================================================================
class Forma {   // junta pedaços com posição, normal, cor e uv
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  tri(vs) { for (const v of vs) { this.p.push(...v.p); this.n.push(...v.n); this.c.push(v.c, v.c, v.c); this.u.push(...(v.u || [0.5, 0.5])); } }
  fim() { const g = new THREE.BufferGeometry(); for (const [k, a, t] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['uv', this.u, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, t)); return g; }
}
const uni = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };
function bola(F, det, raioDe, corDe, uvDe) {
  const g = new THREE.IcosahedronGeometry(1, det).attributes.position, pt = d => { const r = raioDe(d); return d.map((a, i) => a * (Array.isArray(r) ? r[i] : r)); };
  const vert = i => {
    const d = uni([g.getX(i), g.getY(i), g.getZ(i)]), t1 = uni(Math.abs(d[1]) < 0.9 ? [d[2], 0, -d[0]] : [1, 0, 0]), t2 = [d[1] * t1[2] - d[2] * t1[1], d[2] * t1[0] - d[0] * t1[2], d[0] * t1[1] - d[1] * t1[0]], e = 0.09;
    const p = pt(d), a = pt(uni(d.map((q, k) => q + t1[k] * e))).map((q, k) => q - p[k]), b = pt(uni(d.map((q, k) => q + t2[k] * e))).map((q, k) => q - p[k]);
    let n = uni([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]); if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0) n = n.map(q => -q);
    return { p, n, c: corDe(p, d), u: uvDe && uvDe(d) };
  };
  for (let i = 0; i < g.count; i += 3) F.tri([vert(i), vert(i + 1), vert(i + 2)]);
}
const ondula = (d, f, s) => perlin(d[0] * f + s, d[1] * f - s) + perlin(d[1] * f + 9 + s, d[2] * f) + perlin(d[2] * f - 4, d[0] * f + 5 + s);
function geoPedra(s) {
  const F = new Forma(); bola(F, 2, d => { const q = 1 + 0.2 * ondula(d, 1.3, s) + 0.07 * ondula(d, 3.4, s); return [q, q * (d[1] < -0.3 ? 0.8 : 1), q]; }, (p, d) => 0.82 + 0.18 * suave(-0.6, 0.5, d[1])); return F.fim();
}
// copa com folhas: miolo cheio + ramos de folhas em volta (recortados pela textura)
function folhas(F, C, d, k, T, tom) {   // um ramo: placa com desenho de folhas, virada para fora
  const nd = uni([d[0] + Math.sin(k * 5.1) * 0.75, d[1] + 0.25 + Math.cos(k * 3.3) * 0.4, d[2] + Math.cos(k * 4.7) * 0.75]), cg = Math.cos(k * 1.7), sg = Math.sin(k * 1.7);
  const t1 = uni([nd[2] + 0.01, 0, -nd[0]]), t2 = [nd[1] * t1[2] - nd[2] * t1[1], nd[2] * t1[0] - nd[0] * t1[2], nd[0] * t1[1] - nd[1] * t1[0]];
  const v = (x, z) => { const X = (x * cg - z * sg) * T[0], Z = (x * sg + z * cg) * T[1], p = C.map((q, i) => q + t1[i] * X + t2[i] * Z); return { p, n: uni([p[0], (p[1] - C[1]) * 0.6 + d[1] + 0.15, p[2]]), c: tom(p), u: [x * 0.5 + 0.5, z * 0.5 + 0.5] }; };
  F.tri([v(-1, -1), v(1, -1), v(1, 1)]); F.tri([v(-1, -1), v(1, 1), v(-1, 1)]);
}
const noMiolo = d => [0.5 + d[0] * 0.09, 0.5 + d[2] * 0.09];
function geoFolhagem(ramos, T = 0.52, miolo = 1) {
  const F = new Forma(), forma = d => 0.8 * (1 + 0.22 * ondula(d, 1.5, 3.7)), tom = y => suave(-0.7, 0.8, y);
  bola(F, miolo, d => { const r = forma(d) * (miolo ? 0.94 : 1.02); return [r, r * 0.86, r]; }, (p, d) => mix(0.5, 0.86, tom(d[1])), noMiolo);
  for (let k = 0; k < ramos; k++) {
    const y = 1 - 1.75 * (k + 0.5) / ramos, a = k * 2.39996, rr = Math.sqrt(Math.max(1 - y * y, 0)), d = [Math.cos(a) * rr, y, Math.sin(a) * rr], r = forma(d) * 0.92;
    folhas(F, [d[0] * r, d[1] * r * 0.86, d[2] * r], d, k, [T, T], p => mix(0.6, 1.08, tom(p[1])));
  }
  return F.fim();
}
// abeto: saias de galhos caídos, com pontas irregulares
function geoAbeto(saias, pontas) {
  const F = new Forma();
  for (let s = 0; s < saias; s++) {
    const t = s / (saias - 1), y0 = mix(0.1, 0.84, Math.pow(t, 0.92)), R = mix(1, 0.17, Math.pow(t, 0.85)), alto = mix(0.27, 0.17, t), gira = s * 0.83;
    const V = k => { const a = gira + k / (pontas * 2) * TAU, fora = k % 2 === 0, r = R * (fora ? 1 + 0.16 * Math.sin(k * 2.7 + s * 1.9) : 0.6); return { p: [Math.cos(a) * r, y0 + (fora ? -0.035 : 0.025) + 0.012 * Math.sin(k * 3.1 + s), Math.sin(a) * r], n: uni([Math.cos(a), 0.55, Math.sin(a)]), c: fora ? 1.12 : 0.66 }; };
    const topo = k => { const a = gira + (k + 0.5) / (pontas * 2) * TAU; return { p: [0, y0 + alto, 0], n: uni([Math.cos(a), 0.9, Math.sin(a)]), c: 0.6 + 0.3 * t }; };
    for (let k = 0; k < pontas * 2; k++) F.tri([topo(k), V((k + 1) % (pontas * 2)), V(k)]);
  }
  return F.fim();
}
// cipreste: chama comprida e cheia
function geoCipreste(ramos) {
  const F = new Forma(), larg = y => Math.sqrt(Math.max(1 - y * y, 0)) * (1 - suave(-0.3, 1.05, y) * 0.5), tom = y => mix(0.6, 1.08, suave(-1, 0.7, y));
  bola(F, ramos > 10 ? 1 : 0, d => { const q = 0.9 * (1 - suave(-0.3, 1.05, d[1]) * 0.5) * (1 + 0.1 * ondula(d, 2.2, 2)); return [q, 1, q]; }, (p, d) => tom(d[1]) * 0.8, noMiolo);
  for (let k = 0; k < ramos; k++) { const y = 0.95 - 1.8 * (k + 0.5) / ramos, a = k * 2.39996, r = larg(y) * 0.8, d = [Math.cos(a), 0.1, Math.sin(a)]; folhas(F, [d[0] * r, y, d[2] * r], d, k, ramos > 10 ? [0.42, 0.2] : [0.6, 0.34], p => tom(p[1])); }
  return F.fim().scale(1, 0.5, 1).translate(0, 0.5, 0);
}
let _texFolhas = null;
function texturaFolhas() {
  if (_texFolhas) return _texFolhas;
  const T = 256, cv = document.createElement('canvas'); cv.width = cv.height = T; const cx = cv.getContext('2d'); semear(91);
  const miolo = cx.createRadialGradient(128, 128, 0, 128, 128, 44); miolo.addColorStop(0, '#9a9a9a'); miolo.addColorStop(0.8, '#9a9a9a'); miolo.addColorStop(1, 'rgba(154,154,154,0)'); cx.fillStyle = miolo; cx.fillRect(0, 0, T, T);
  for (let i = 0; i < 330; i++) {
    const a = rnd() * TAU, d = Math.pow(rnd(), 0.62) * 108, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, t = Math.round(mix(132, 255, rnd() * 0.6 + i / 330 * 0.4)), c = entre(6.5, 11);
    cx.save(); cx.translate(x, y); cx.rotate(a + entre(-0.9, 0.9)); cx.fillStyle = `rgb(${t},${t},${Math.round(t * 0.93)})`; cx.beginPath(); cx.moveTo(-c, 0); cx.quadraticCurveTo(0, -c * 0.62, c * 1.15, 0); cx.quadraticCurveTo(0, c * 0.62, -c, 0); cx.fill(); cx.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; t.userData.fixa = true; return (_texFolhas = t);
}
// parede caiada com janelas, telhas e blocos de pedra: desenhados uma vez só
const _texObra = {};
function texturaObra(tipo) {
  if (_texObra[tipo]) return _texObra[tipo];
  const cv = document.createElement('canvas'), W = 256, Hh = tipo === 'parede' ? 160 : 256; cv.width = W; cv.height = Hh; const cx = cv.getContext('2d'); semear(313);
  cx.fillStyle = '#f4f4f4'; cx.fillRect(0, 0, W, Hh);
  if (tipo === 'parede') {
    for (let i = 0; i < 500; i++) { const g = 215 + rnd() * 40; cx.fillStyle = `rgba(${g},${g},${g - 8},.35)`; cx.fillRect(rnd() * W, rnd() * Hh, entre(4, 26), entre(2, 7)); }
    for (const x of [38, 168]) { cx.fillStyle = '#8d6d52'; cx.fillRect(x - 13, 46, 13, 44); cx.fillRect(x + 48 - 9, 46, 13, 44); cx.fillStyle = '#f8f3e8'; cx.fillRect(x, 44, 39, 48); cx.fillStyle = '#5f7480'; cx.fillRect(x + 4, 48, 14, 18); cx.fillRect(x + 21, 48, 14, 18); cx.fillRect(x + 4, 70, 14, 18); cx.fillRect(x + 21, 70, 14, 18); cx.fillStyle = '#d98a72'; cx.fillRect(x - 2, 90, 43, 6); }
    cx.fillStyle = '#7d5d45'; cx.fillRect(108, 74, 36, 86); cx.strokeStyle = '#5f4635'; cx.lineWidth = 2; cx.strokeRect(108, 74, 36, 86);
  } else if (tipo === 'telha') {
    for (let j = 0; j < 16; j++) for (let i = -1; i < 16; i++) { const g = Math.round(entre(190, 255)); cx.fillStyle = `rgb(${g},${g - 4},${g - 8})`; cx.fillRect(i * 16 + (j % 2) * 8, j * 16, 15, 15); cx.fillStyle = 'rgba(60,40,30,.34)'; cx.fillRect(i * 16 + (j % 2) * 8, j * 16 + 13, 16, 3); }
  } else for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) {   // blocos
    const g = Math.round(entre(200, 255)), x = i * 64 + (j % 2) * 32; cx.fillStyle = '#b8ad9c'; cx.fillRect(x, j * 32, 64, 32); cx.fillStyle = `rgb(${g},${g - 3},${g - 9})`; cx.fillRect(x + 1.5, j * 32 + 1.5, 61, 29);
    for (let k = 0; k < 9; k++) { cx.fillStyle = `rgba(110,95,75,${entre(0.04, 0.16)})`; cx.fillRect(x + rnd() * 56, j * 32 + rnd() * 26, entre(3, 14), entre(2, 6)); }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.fixa = true;
  if (tipo === 'bloco') t.repeat.set(0.115, 0.115); if (tipo === 'telha') t.repeat.set(0.3, 0.3);
  return (_texObra[tipo] = t);
}
