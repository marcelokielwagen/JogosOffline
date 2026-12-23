// Texturas e materiais feitos na hora (nada é baixado): ruído com relevo, madeira, galho de pinheiro, e neve que se acumula em cima das coisas.
let tR = null, tM = null, tG = null, tP = null;

// ruído que emenda nas bordas: xy = inclinação (relevo), w = altura
export function texRuido() {
  if (tR) return tR; const N = 256, h = new Float32Array(N * N); let s = 4711; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let o = 0, f = 4, a = .5; o < 6; o++, f *= 2, a *= .55) {
    const g = new Float32Array(f * f).map(r), q = N / f;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / q, Y = y / q, i = X | 0, j = Y | 0; let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const G = (a, b) => g[(b % f) * f + a % f]; h[y * N + x] += a * ((G(i, j) * (1 - u) + G(i + 1, j) * u) * (1 - v) + (G(i, j + 1) * (1 - u) + G(i + 1, j + 1) * u) * v); }
  }
  let mn = 9, mx = -9; for (const v of h) { mn = Math.min(mn, v); mx = Math.max(mx, v); } for (let i = 0; i < h.length; i++) h[i] = (h[i] - mn) / (mx - mn);
  const d = new Uint8Array(N * N * 4), c = v => Math.max(0, Math.min(255, v));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = h[y * N + (x + 1) % N] - h[y * N + (x + N - 1) % N], dy = h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]; d[i * 4] = c(127.5 - dx * 1300); d[i * 4 + 1] = c(127.5 - dy * 1300); d[i * 4 + 2] = 255; d[i * 4 + 3] = h[i] * 255; }
  tR = new THREE.DataTexture(d, N, N); tR.wrapS = tR.wrapT = THREE.RepeatWrapping; tR.magFilter = THREE.LinearFilter; tR.minFilter = THREE.LinearMipmapLinearFilter; tR.generateMipmaps = true; tR.anisotropy = 8; tR.needsUpdate = true; return tR;
}
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// galho de pinheiro visto de cima, com agulhas e neve pousada
export function texGalho() {
  if (tG) return tG; const W = 512, H = 256, [c, g] = tela(W, H); let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.lineCap = 'round';
  const ramo = (x, y, an, l, esp) => { // um raminho com agulhas dos dois lados
    const n = Math.floor(l / 2.1); for (let i = 0; i < n; i++) { const t = i / n, px = x + Math.cos(an) * l * t, py = y + Math.sin(an) * l * t; for (const k of [-1, 1]) { const a = an + k * (.55 + r() * .45), L = (11 + r() * 8) * (1 - t * .45), v = 34 + r() * 46; g.strokeStyle = `rgb(${v * .55 | 0},${v | 0},${v * .62 | 0})`; g.lineWidth = 1.9; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); } }
    g.strokeStyle = '#3a2a1e'; g.lineWidth = esp; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); g.stroke();
  };
  const lista = []; for (let i = 0; i < 19; i++) { const t = .04 + i / 19 * .9, x = t * W * .96, l = (1 - t) ** .75 * 118 * (.8 + r() * .35) + 14; for (const k of [-1, 1]) lista.push([x, 128, k * (.85 - t * .3 + r() * .15), l]); }
  for (const a of lista) ramo(...a, 2.5); ramo(0, 128, 0, W * .95, 5);
  // neve: montinhos ao longo dos ramos
  for (const [x, y, an, l] of [...lista, [0, 128, 0, W * .9]]) { const n = l / 8; for (let i = 1; i < n; i++) if (r() < .66) { const t = i / n, px = x + Math.cos(an) * l * t, py = y + Math.sin(an) * l * t, R = (5 + r() * 7) * (1.1 - t * .5), v = 222 + r() * 26 | 0; g.fillStyle = `rgba(${v - 8},${v - 2},${v},${.75 + r() * .25})`; g.beginPath(); g.ellipse(px, py, R * 1.35, R, an, 0, 7); g.fill(); } }
  // cor por baixo da transparência (evita borda escura ao longe)
  const im = g.getImageData(0, 0, W, H), D = im.data; for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 8) { D[i] = 70; D[i + 1] = 88; D[i + 2] = 84; } else D[i + 3] = Math.min(255, D[i + 3] * 1.3);
  tG = new THREE.DataTexture(new Uint8Array(D.buffer.slice(0)), W, H); tG.colorSpace = THREE.SRGBColorSpace; tG.generateMipmaps = true; tG.minFilter = THREE.LinearMipmapLinearFilter; tG.magFilter = THREE.LinearFilter; tG.anisotropy = 8; tG.needsUpdate = true; return tG;
}
export function texPuff() {
  if (tP) return tP; const [c, g] = tela(128, 128); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const a = r() * 7, d = r() ** .6 * 34, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, R = 12 + r() * 16, G = g.createRadialGradient(x, y, 0, x, y, R); G.addColorStop(0, 'rgba(255,255,255,.22)'); G.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = G; g.fillRect(0, 0, 128, 128); }
  tP = new THREE.CanvasTexture(c); return tP;
}

// Material geral: cor por vértice, grão do material e neve acumulada nas faces viradas para cima.
//   neve: 0 a 1 (quanto acumula) ; grao: 'pedra' | 'madeira' | 'liso' ; aBrilho por vértice acende janelas e lanternas
export const uNoiteG = { value: 0 };
export function material({ neve = .6, grao = 'liso', rug = .8, metal = 0, ...o } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rug, metalness: metal, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tRu: { value: texRuido() }, uNv: { value: neve }, uNoiteG });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aBrilho;varying float vBr;varying vec3 vL;varying vec3 vNL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBr=aBrilho;vL=position;vNL=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBr;varying vec3 vL;varying vec3 vNL;uniform sampler2D tRu;uniform float uNv,uNoiteG;')
      .replace('#include <normal_fragment_maps>', `{
        vec3 an=abs(vNL);vec2 q=an.y>max(an.x,an.z)?vL.xz:an.x>an.z?vL.zy:vL.xy;
        ${grao === 'pedra' ? 'vec4 a=texture2D(tRu,q*.16),b=texture2D(tRu,q*.7);vec2 gr=(a.xy-.5)*1.5+(b.xy-.5)*1.1;diffuseColor.rgb*=.45+.8*a.w+.35*b.w;'
        : grao === 'madeira' ? 'vec4 a=texture2D(tRu,vec2(q.x*.22,q.y*2.6)),b=texture2D(tRu,q*.9);vec2 gr=vec2(0.,(a.y-.5)*.9)+(b.xy-.5)*.25;diffuseColor.rgb*=.5+.75*a.w+.25*b.w;'
        : grao === 'tecido' ? 'vec4 a=texture2D(tRu,q*1.9),b=texture2D(tRu,q*13.);vec2 gr=(a.xy-.5)*.75+(b.xy-.5)*.55;diffuseColor.rgb*=.74+.30*a.w+.22*b.w;float pel=1.-max(0.,dot(normal,normalize(vViewPosition)));diffuseColor.rgb+=diffuseColor.rgb*pel*pel*.55;'
        : 'vec4 a=texture2D(tRu,q*1.7),b=a;vec2 gr=(a.xy-.5)*.10;'}
        vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);wn=normalize(wn+vec3(gr.x,gr.y*.5,gr.y)*.55);
        float k=uNv>0.?smoothstep(1.02-uNv*.75,1.16-uNv*.75,wn.y+(a.w-.5)*.45)*(1.-step(.01,vBr)):0.;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.93,.97),k);roughnessFactor=mix(roughnessFactor*(.8+.4*a.w),.85,k);
        normal=normalize((viewMatrix*vec4(mix(wn,normalize(wn+vec3(0.,.8,0.)),k),0.)).xyz);
        totalEmissiveRadiance+=diffuseColor.rgb*vBr*(1.1+uNoiteG*3.2);}`);
  };
  m.customProgramCacheKey = () => 'dp' + grao; return m;
}

// junta várias formas numa malha só: [[geometria, cor, brilho?], ...]
export function junta(lista) {
  const P = [], N = [], C = [], B = [], cor = new THREE.Color();
  for (const [g0, c, b = 0] of lista) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, vc = g.attributes.color; cor.set(c);
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(cor.r * (vc ? vc.getX(i) : 1), cor.g * (vc ? vc.getY(i) : 1), cor.b * (vc ? vc.getZ(i) : 1)); B.push(b); } }
  const g = new THREE.BufferGeometry(), at = (k, a, t) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, t)); at('position', P, 3); at('normal', N, 3); at('color', C, 3); at('aBrilho', B, 1); g.computeBoundingSphere(); return g;
}
export const caixa = (w, h, p, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new THREE.BoxGeometry(w, h, p).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
export const cano = (pts, r, seg = 24, lados = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, lados);

// Escultor: transforma uma função de distância (massa de modelar) em malha lisa. cores(x,y,z) pinta cada ponto.
export function esculpir(f, min, max, passo, cores) {
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / passo) + 1), [X, Y, Z] = n, v = new Float32Array(X * Y * Z), id = (x, y, z) => x + X * (y + Y * z);
  for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) v[id(x, y, z)] = f(min[0] + x * passo, min[1] + y * passo, min[2] + z * passo);
  const cel = new Int32Array(v.length).fill(-1), P = [], I = [];
  for (let z = 0; z < Z - 1; z++) for (let y = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) {
    let a = 0, b = 0, c = 0, q = 0; const e = (x0, y0, z0, x1, y1, z1) => { const A = v[id(x + x0, y + y0, z + z0)], B = v[id(x + x1, y + y1, z + z1)]; if ((A < 0) !== (B < 0)) { const t = A / (A - B); a += x0 + (x1 - x0) * t; b += y0 + (y1 - y0) * t; c += z0 + (z1 - z0) * t; q++; } };
    for (const [i, j] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { e(0, i, j, 1, i, j); e(i, 0, j, i, 1, j); e(i, j, 0, i, j, 1); }
    if (q) { cel[id(x, y, z)] = P.length / 3; P.push(min[0] + (x + a / q) * passo, min[1] + (y + b / q) * passo, min[2] + (z + c / q) * passo); }
  }
  const quad = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; inv ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let z = 1; z < Z - 1; z++) for (let y = 1; y < Y - 1; y++) for (let x = 1; x < X - 1; x++) { const s = v[id(x, y, z)] < 0;
    if (s !== (v[id(x + 1, y, z)] < 0)) quad(cel[id(x, y - 1, z - 1)], cel[id(x, y, z - 1)], cel[id(x, y, z)], cel[id(x, y - 1, z)], !s);
    if (s !== (v[id(x, y + 1, z)] < 0)) quad(cel[id(x - 1, y, z - 1)], cel[id(x - 1, y, z)], cel[id(x, y, z)], cel[id(x, y, z - 1)], !s);
    if (s !== (v[id(x, y, z + 1)] < 0)) quad(cel[id(x - 1, y - 1, z)], cel[id(x, y - 1, z)], cel[id(x, y, z)], cel[id(x - 1, y, z)], !s); }
  const g = new THREE.BufferGeometry(), N = [], C = [], k = new THREE.Color(), h = passo * .5; for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]], a = f(x + h, y, z) - f(x - h, y, z), b = f(x, y + h, z) - f(x, y - h, z), c = f(x, y, z + h) - f(x, y, z - h), l = Math.hypot(a, b, c) || 1; N.push(a / l, b / l, c / l); k.set(cores ? cores(x, y, z) : '#ffffff'); C.push(k.r, k.g, k.b); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aBrilho', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1)); g.setIndex(I); return g;
}
export const uniao = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const bola = (x, y, z, a, b, c, r, s = 1, t = 1) => (Math.hypot((x - a) / 1, (y - b) / s, (z - c) / t) - r) * Math.min(1, s, t);
export const capsula = (x, y, z, A, B, r0, r1) => { const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2], px = x - A[0], py = y - A[1], pz = z - A[2], t = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - (r0 + (r1 - r0) * t); };
