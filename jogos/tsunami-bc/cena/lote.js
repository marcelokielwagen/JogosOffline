// Lote: junta muitas peças paradas numa malha só (um desenho para a placa de vídeo). Cor por peça.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _n = new THREE.Matrix3(), _c = new THREE.Color(), CIMA = new THREE.Vector3(0, 1, 0);
export const matriz = (x, y, z, ry = 0, esc = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), Array.isArray(esc) ? new THREE.Vector3(...esc) : new THREE.Vector3(esc, esc, esc));
const CUBO = new THREE.BoxGeometry(1, 1, 1);
const cache = {};
const cil = n => cache[n] ||= new THREE.CylinderGeometry(1, 1, 1, n, 1);
export class Lote {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.base = null; }
  dentro(m) { this.base = m; return this; }              // tudo o que vier depois é posicionado por esta matriz
  geo(g, m, cor = 0xffffff, uvx = 1, uvy = 1) {
    let M = m || _m.identity(); if (this.base) M = new THREE.Matrix4().multiplyMatrices(this.base, M);
    const o = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, K = g.attributes.color; _n.getNormalMatrix(M); _c.set(cor);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(M); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); if (!(_v.lengthSq() > .1)) _v.copy(CIMA); this.n.push(_v.x, _v.y, _v.z);
      this.u.push(U ? U.getX(i) * uvx : 0, U ? U.getY(i) * uvy : 0);
      K ? this.c.push(_c.r * K.getX(i), _c.g * K.getY(i), _c.b * K.getZ(i)) : this.c.push(_c.r, _c.g, _c.b);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(o + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(o + i);
    return this;
  }
  caixa(x, y, z, sx, sy, sz, cor, ry = 0, rx = 0, rz = 0) { return this.geo(CUBO, matriz(x, y, z, ry, [sx, sy, sz], rx, rz), cor); }
  // caixa com fachada: vão = largura de cada janela, pé = altura do andar, T = janelas por lado da textura
  predio(x, y, z, larg, alt, prof, cor, ry = 0, vao = 3.6, pe = 3, T = 8, du = 0) {
    const M = matriz(x, y, z, ry); const hx = larg / 2, hz = prof / 2, n1 = Math.max(1, Math.round(larg / vao)) / T, n2 = Math.max(1, Math.round(prof / vao)) / T, a = Math.max(1, Math.round(alt / pe)) / T;
    const g = new THREE.BufferGeometry(), P = [], N = [], U = [], I = [];
    const face = (A, B, C, D, n, u, v) => { const o = P.length / 3; P.push(...A, ...B, ...C, ...D); for (let i = 0; i < 4; i++) N.push(...n); U.push(du, 0, du + u, 0, du + u, v, du, v); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    face([hx, 0, -hz], [-hx, 0, -hz], [-hx, alt, -hz], [hx, alt, -hz], [0, 0, -1], n1, a); face([-hx, 0, hz], [hx, 0, hz], [hx, alt, hz], [-hx, alt, hz], [0, 0, 1], n1, a);
    face([hx, 0, hz], [hx, 0, -hz], [hx, alt, -hz], [hx, alt, hz], [1, 0, 0], n2, a); face([-hx, 0, -hz], [-hx, 0, hz], [-hx, alt, hz], [-hx, alt, -hz], [-1, 0, 0], n2, a);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    return this.geo(g, M, cor);
  }
  tubo(a, b, r, cor, lados = 8, r2 = r) {
    _v.set(...a); _w.set(...b).sub(_v); const L = _w.length(); _q.setFromUnitVectors(CIMA, _w.divideScalar(L)); _v.addScaledVector(_w, L / 2);
    const g = r2 === r ? cil(lados) : new THREE.CylinderGeometry(r2 / r, 1, 1, lados, 1);
    return this.geo(g, new THREE.Matrix4().compose(_v, _q, new THREE.Vector3(r, L, r)), cor);
  }
  geometria() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g;
  }
  malha(mat, { sombra = true, recebe = true } = {}) { const m = new THREE.Mesh(this.geometria(), mat); m.castShadow = sombra; m.receiveShadow = recebe; m.matrixAutoUpdate = false; return m; }
}
// muitas cópias da mesma forma. São repartidas em trechos de 90 m: o que está fora da vista (ou da sombra) nem é desenhado.
export function espalha(geo, mat, ms, cores, op) { const G = new THREE.Group(), T = new Map(); ms.forEach((m, i) => { const k = Math.floor(m.elements[12] / 90) + '/' + Math.floor(m.elements[14] / 180); T.has(k) || T.set(k, [[], []]); const t = T.get(k); t[0].push(m); if (cores) t[1].push(cores[i]); }); for (const [a, b] of T.values()) G.add(copias(geo, mat, a, cores && b, op)); return G; }
export function copias(geo, mat, ms, cores, { sombra = true, recebe = true } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, ms.length); ms.forEach((x, i) => { m.setMatrixAt(i, x); if (cores) m.setColorAt(i, _c.set(cores[i])); }); m.castShadow = sombra; m.receiveShadow = recebe; m.computeBoundingSphere(); return m;
}
