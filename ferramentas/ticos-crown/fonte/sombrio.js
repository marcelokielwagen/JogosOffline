'use strict';
// Visual sombrio: texturas de foto (Poly Haven, uso livre CC0), peças comuns e os corvos.
const Foto = (() => {
  const img = {}, usos = {};
  for (const n in TEXTURAS) { usos[n] = []; const i = img[n] = new Image(); i.onload = () => usos[n].forEach(f => f(i)); i.src = TEXTURAS[n]; }
  const quando = (n, f) => { usos[n].push(f); if (img[n].complete && img[n].naturalWidth) f(img[n]); };
  function tex(n, rx = 1, ry = rx) { const t = new THREE.Texture(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; if (/diff/.test(n)) t.colorSpace = THREE.SRGBColorSpace; quando(n, i => { t.image = i; t.needsUpdate = true; }); return t; }
  const mat = (n, o = {}) => { const { rep = [1, 1], relevo = 1, ...r } = o; return new THREE.MeshStandardMaterial({ map: tex(n + '-diff', ...rep), normalMap: tex(n + '-nor', ...rep), roughnessMap: tex(n + '-rough', ...rep), normalScale: new THREE.Vector2(relevo, relevo), ...r }); };
  const prontas = Promise.race([Promise.all(Object.values(img).map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 4000))]);
  // versão em cinza com brilho médio igual a "media": serve para pintar por cima de qualquer cor (multiplicar)
  const cz = {}; function cinza(n, media = .62, contraste = 1.25) {
    if (cz[n]) return cz[n]; const c = document.createElement('canvas'), i = img[n + '-diff']; c.width = c.height = 512; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 512, 512); const d = g.getImageData(0, 0, 512, 512), p = d.data; let s = 0;
    for (let k = 0; k < p.length; k += 4) s += p[k] * .3 + p[k + 1] * .59 + p[k + 2] * .11; s /= p.length / 4 || 1; for (let k = 0; k < p.length; k += 4) { const v = ((p[k] * .3 + p[k + 1] * .59 + p[k + 2] * .11) / Math.max(1, s) - 1) * contraste * media + media; p[k] = p[k + 1] = p[k + 2] = v * 255; } g.putImageData(d, 0, 0); return cz[n] = c;
  }
  // pinta uma cor com o relevo da foto dentro da área já recortada. tam = tamanho da foto em px
  function pintar(g, n, x, y, w, h, tam, cor) { g.fillStyle = cssH(new THREE.Color(cor).multiplyScalar(2.1)); g.fillRect(x, y, w, h); const c = cinza(n); g.save(); g.globalCompositeOperation = 'multiply'; const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().translate(x, y).scale(tam / 512)); g.fillStyle = p; g.fillRect(x, y, w, h); g.restore(); }
  return { tex, mat, quando, prontas, cinza, pintar };
})();
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, sino = (x, y) => Math.exp(-(x * x + y * y));
// junta várias geometrias (cada uma já no lugar) numa só
function fundir(l) {
  l = l.map(g => g.index ? g.toNonIndexed() : g); const n = l.reduce((a, g) => a + g.attributes.position.count, 0), s = new THREE.BufferGeometry();
  for (const [k, t] of [['position', 3], ['normal', 3], ['uv', 2]]) { const v = new Float32Array(n * t); let o = 0; for (const g of l) { if (g.attributes[k]) v.set(g.attributes[k].array, o); o += g.attributes.position.count * t; } s.setAttribute(k, new THREE.BufferAttribute(v, t)); }
  return s;
}
// caixa com a textura em tamanho real (u = metros por repetição)
function caixaUV(w, h, d, u = 3) { const g = new THREE.BoxGeometry(w, h, d), a = g.attributes.uv, t = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const q = t[i >> 2]; a.setXY(i, a.getX(i) * q[0] / u, a.getY(i) * q[1] / u); } return g; }
function tuboUV(r0, r1, h, n = 20, u = 3) { const g = new THREE.CylinderGeometry(r0, r1, h, n, 1), a = g.attributes.uv, k = Math.max(1, Math.round(6.28 * r1 / u)); for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * k, a.getY(i) * h / u); return g; }

// fogo: plano voltado para a câmera com ruído que sobe
const matFogo = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uF: { value: 1 }, uC: { value: new THREE.Color(1, .5, .15) }, uK: { value: 0 } },
  vertexShader: 'varying vec2 vU;varying float vS;void main(){vU=uv;vec4 w=modelMatrix*vec4(0.,0.,0.,1.);\n#ifdef USE_INSTANCING\nw=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vS=w.x*3.1+w.z*1.7;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);\n#else\nvS=w.x*3.1;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);\n#endif\n}',
  fragmentShader: `uniform float uT,uF,uK;uniform vec3 uC;varying vec2 vU;varying float vS;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec2 u=vU;float t=uT*1.6+vS;float r=n(vec2(u.x*3.+vS,u.y*3.-t*2.))*.6+n(vec2(u.x*7.,u.y*6.-t*3.4))*.4;float x=(u.x-.5)*2.+(r-.5)*.9*u.y;float larg=mix(.62,.05,pow(u.y,.8))*smoothstep(0.,.12,u.y);
    float f=smoothstep(larg,larg*.15,abs(x))*smoothstep(1.,.35,u.y+r*.35);vec3 c=mix(vec3(1.,.18,.02),vec3(1.,.62,.18),smoothstep(.15,.7,f));c=mix(c,vec3(1.,.93,.7),smoothstep(.75,1.,f)*(1.-u.y));c=mix(c,mix(uC,vec3(1.),smoothstep(.7,1.,f)*(1.-u.y)*.7)*(.35+f*.75),uK);gl_FragColor=vec4(c*f*2.4*uF,f);\n#include <colorspace_fragment>\n}` });
const GEO_FOGO = new THREE.PlaneGeometry(1, 1.7).translate(0, .7, 0);

// ---------- corvos ----------
const GEO_CORVO = (() => {
  const p = [], a = [], tri = (...v) => { for (const [x, y, z, w = 0] of v) { p.push(x, y, z); a.push(w); } };
  const anel = (z, r, y = 0) => [[r, y, z], [0, y + r * .9, z], [-r, y, z], [0, y - r * .8, z]], A = [anel(-.34, .03), anel(-.12, .09), anel(.12, .1, .01), anel(.27, .07, .04), anel(.38, .045, .04)];
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; tri(A[i][k], A[i][m], A[i + 1][m]); tri(A[i][k], A[i + 1][m], A[i + 1][k]); }
  for (let k = 0; k < 4; k++) tri(A[4][k], A[4][(k + 1) % 4], [0, .02, .54]); // bico
  tri([-.03, 0, -.3], [.03, 0, -.3], [.13, 0, -.6]); tri([-.03, 0, -.3], [.13, 0, -.6], [-.13, 0, -.6]); // cauda
  for (const s of [-1, 1]) { const q = [[.07, .16], [.42, .24], [.8, .1], [.74, -.06], [.6, -.02], [.55, -.2], [.42, -.12], [.35, -.26], [.2, -.16], [.07, -.14]].map(([x, z]) => [x * s, .02, z, x]); for (let i = 1; i < q.length - 1; i++) tri(q[0], q[i], q[i + 1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('asa', new THREE.Float32BufferAttribute(a, 1)); g.computeVertexNormals(); return g;
})();
class Bando { // muitos corvos num desenho só; cada um segue uma função de caminho f(k, v) com k de 0 a 1
  constructor(cena, max = 24) {
    this.max = max; this.l = []; this.u = { value: 0 }; const g = GEO_CORVO.clone(); this.fase = new THREE.InstancedBufferAttribute(new Float32Array(max).map(() => Math.random() * 6.28), 1); g.setAttribute('fase', this.fase);
    const m = new THREE.MeshStandardMaterial({ color: 0x17131a, roughness: .5, metalness: .1, side: THREE.DoubleSide, emissive: 0x0a0608 });
    m.onBeforeCompile = s => { s.uniforms.uT = this.u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float asa,fase;uniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat bt=sin(uT*13.+fase)*.8+.15;transformed.y+=asa*bt*.8;transformed.x*=1.-asa*abs(bt)*.3;'); };
    this.m = new THREE.InstancedMesh(g, m, max); this.m.count = 0; this.m.frustumCulled = false; cena.add(this.m); this.o = new THREE.Object3D(); this.v = new THREE.Vector3();
  }
  voar(dur, f, esc = 1, atraso = 0, sempre = false) { if (this.l.length >= this.max) return Promise.resolve(); return new Promise(res => this.l.push({ t: -atraso, dur, f, esc, res, sempre, p: null })); }
  limpar() { this.l.length = 0; this.m.count = 0; }
  tick(dt) {
    this.u.value += dt; let n = 0; const o = this.o, v = this.v;
    for (let i = this.l.length - 1; i >= 0; i--) { const c = this.l[i]; c.t += dt; if (c.t >= c.dur) { if (c.sempre) { c.t %= c.dur; c.p = null; } else { this.l.splice(i, 1); c.res(); } } }
    for (const c of this.l) { if (c.t < 0) continue; const k = Math.min(1, c.t / c.dur), esc = c.f(k, v) ?? 1; if (!c.p) { c.p = v.clone(); c.f(Math.min(1, k + .01), v); o.position.copy(c.p); o.lookAt(v); c.q = o.quaternion.clone(); v.copy(c.p); } else if (v.distanceToSquared(c.p) > 1e-6) { o.position.copy(c.p); o.lookAt(v); c.q.slerp(o.quaternion, .3); } c.p.copy(v); o.position.copy(v); o.quaternion.copy(c.q); o.scale.setScalar(c.esc * esc); o.updateMatrix(); this.m.setMatrixAt(n++, o.matrix); }
    this.m.count = n; this.m.instanceMatrix.needsUpdate = true;
  }
}
// reflexos do visual sombrio: salão escuro com fogo de um lado, luz fria de janela do outro
const ENV_SOMBRIO = (() => {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x0c0809);
  const painel = (cor, int, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(int), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  painel(0xfff0dc, 9, 5, 1.2, [-1, 6, 3]); painel(0xff9a40, 6, 1.6, 5, [-6, 1, 2]); painel(0xb8c4d4, 5, 1.2, 5, [6, 2, 1]); painel(0xffffff, 14, .9, .9, [2.2, 3.4, 6]); painel(0xffffff, 8, .5, 1.8, [-2.6, 1, 6.4]); painel(0x7a2a1a, 1.2, 9, 3, [0, -5, 2]); painel(0x3a2a2a, 1, 9, 6, [0, 0, 8]);
  const pm = new THREE.PMREMGenerator(R), t = pm.fromScene(s, .015).texture; pm.dispose(); return t;
})();

// grão de foto em qualquer peça, sem precisar de costura: a pedra, a madeira ou o ferro aparecem no volume e no relevo
const GRAO = {}; function grao(n) { if (GRAO[n]) return GRAO[n]; const t = { v: Foto.tex(n + '-diff'), m: { value: .2 } }; Foto.quando(n + '-diff', i => { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(i, 0, 0, 16, 16); const p = g.getImageData(0, 0, 16, 16).data; let s = 0; for (let k = 0; k < p.length; k += 4) s += Math.pow((p[k] + p[k + 1] + p[k + 2]) / 765, 2.2); t.m.value = Math.max(.02, s / 256); }); return GRAO[n] = t; }
function fotografar(mat, nome = 'pedra', esc = .45, forca = .8, relevo = .05, folha = false) {
  const t = grao(nome), ant = mat.onBeforeCompile, u = { uGr: { value: t.v }, uGm: t.m, uGe: { value: esc }, uGf: { value: forca }, uGb: { value: relevo } }; mat.userData.grao = u;
  mat.onBeforeCompile = function (s, r) {
    if (ant) ant.call(this, s, r); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp,vGn;uniform float uGe;' + (folha ? 'attribute float fol;varying float vFo;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvGp=position*uGe;vGn=normal;' + (folha ? 'vFo=fol;' : '') + '\n#ifdef USE_INSTANCING\nvGp+=instanceMatrix[3].xyz*.37;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp,vGn;uniform sampler2D uGr;uniform float uGm,uGf,uGb;' + (folha ? 'varying float vFo;' : '')).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 gw=vGn*vGn;gw*=gw;gw/=(gw.x+gw.y+gw.z+1e-5);float gl=dot(texture2D(uGr,vGp.zy).rgb*gw.x+texture2D(uGr,vGp.xz).rgb*gw.y+texture2D(uGr,vGp.xy).rgb*gw.z,vec3(.3333))/uGm;` + (folha ? `
      if(vFo>.5){vec3 q=vGp*26.;float n=sin(q.x+sin(q.y*1.7))*sin(q.y*1.1+sin(q.z*1.3))*sin(q.z+sin(q.x*1.5));float fr=abs(dot(normalize(vNormal),normalize(vViewPosition)));if(n<mix(.12,-.55,smoothstep(.15,.85,fr)))discard;gl=.75+n*1.1;}` : '') + `
      diffuseColor.rgb*=mix(1.,clamp(gl,.2,2.4),uGf);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 gax=abs(vGn),px=dFdx(vGp),py=dFdy(vGp);vec2 u0=gax.x>gax.y&&gax.x>gax.z?vGp.zy:gax.y>gax.z?vGp.xz:vGp.xy,ux=gax.x>gax.y&&gax.x>gax.z?px.zy:gax.y>gax.z?px.xz:px.xy,uy=gax.x>gax.y&&gax.x>gax.z?py.zy:gax.y>gax.z?py.xz:py.xy;float gx=(textureGrad(uGr,u0+ux,ux,uy).g-textureGrad(uGr,u0,ux,uy).g)/uGm,gy=(textureGrad(uGr,u0+uy,ux,uy).g-textureGrad(uGr,u0,ux,uy).g)/uGm;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gd=sign(det)*(gx*r1+gy*r2)*uGb;vec3 nn=abs(det)*normal-gd;float nl=dot(nn,nn);if(nl>1e-20&&nl<1e20)normal=nn/sqrt(nl);}`);
  };
  mat.customProgramCacheKey = () => 'grao' + folha + (ant ? ant.toString() : ''); return mat;
}
const MF = (c, nome = 'pedra', o = {}) => { const { esc, forca, relevo, ...r } = o; return fotografar(new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...r }), nome, esc, forca, relevo); };

// ---------- escultura: junta tubos e bolas numa pele lisa só (monstros, cavalos, o Rei pequeno) ----------
// cada parte: [x0,y0,z0, x1,y1,z1, raio0, raio1, cor]. n = finura da malha, liga = quanto uma parte derrete na outra
const _esc = {};
function esculpir(chave, partes, n = 40, liga = .14) {
  if (_esc[chave]) return _esc[chave];
  const P = partes.map(p => { const c = new THREE.Color(p[8]), dx = p[3] - p[0], dy = p[4] - p[1], dz = p[5] - p[2]; return [...p.slice(0, 3), dx, dy, dz, dx * dx + dy * dy + dz * dz || 1e-9, p[6], p[7] - p[6], c.r, c.g, c.b]; });
  const mi = [1e9, 1e9, 1e9], ma = [-1e9, -1e9, -1e9]; for (const p of partes) for (let k = 0; k < 3; k++) { mi[k] = Math.min(mi[k], p[k] - p[6], p[k + 3] - p[7]); ma[k] = Math.max(ma[k], p[k] + p[6], p[k + 3] + p[7]); }
  const h = Math.max(ma[0] - mi[0], ma[1] - mi[1], ma[2] - mi[2]) / n; for (let k = 0; k < 3; k++) mi[k] -= h * 2.2 + liga * .3; const N = [0, 1, 2].map(k => Math.ceil((ma[k] + h * 2.2 + liga * .3 - mi[k]) / h) + 1);
  const dist = (p, x, y, z) => { const a = x - p[0], b = y - p[1], c = z - p[2], t = Math.max(0, Math.min(1, (a * p[3] + b * p[4] + c * p[5]) / p[6])), u = a - p[3] * t, v = b - p[4] * t, w = c - p[5] * t; return Math.sqrt(u * u + v * v + w * w) - p[7] - p[8] * t; };
  const campo = (x, y, z) => { let d = 1e9; for (const p of P) { const e = dist(p, x, y, z), k = Math.max(0, liga - Math.abs(d - e)) / liga; d = Math.min(d, e) - k * k * liga * .25; } return d; };
  const F = new Float32Array(N[0] * N[1] * N[2]), id = (i, j, k) => i + N[0] * (j + N[1] * k); for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) F[id(i, j, k)] = campo(mi[0] + i * h, mi[1] + j * h, mi[2] + k * h);
  const V = new Int32Array(F.length).fill(-1), pos = [], nor = [], cor = [], idx = [], e = h * .5;
  for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
    let m = 0, x = 0, y = 0, z = 0, c = 0; const f = []; for (let q = 0; q < 8; q++) { f[q] = F[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (f[q] < 0) m++; } if (!m || m === 8) continue;
    for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) { if (q & b) continue; const r = q | b; if (f[q] < 0 === f[r] < 0) continue; const t = f[q] / (f[q] - f[r]); x += (q & 1) + (b === 1 ? t : 0); y += (q >> 1 & 1) + (b === 2 ? t : 0); z += (q >> 2) + (b === 4 ? t : 0); c++; }
    x = mi[0] + (i + x / c) * h; y = mi[1] + (j + y / c) * h; z = mi[2] + (k + z / c) * h; V[id(i, j, k)] = pos.length / 3; pos.push(x, y, z);
    const nx = campo(x + e, y, z) - campo(x - e, y, z), ny = campo(x, y + e, z) - campo(x, y - e, z), nz = campo(x, y, z + e) - campo(x, y, z - e), l = Math.hypot(nx, ny, nz) || 1; nor.push(nx / l, ny / l, nz / l);
    let r = 0, g = 0, b = 0, w = 0; for (const p of P) { const q = Math.exp(-Math.max(0, dist(p, x, y, z)) * 22); r += p[9] * q; g += p[10] * q; b += p[11] * q; w += q; } const ao = .62 + .38 * Math.max(0, Math.min(1, campo(x + nx / l * h * 4, y + ny / l * h * 4, z + nz / l * h * 4) / (h * 4))); cor.push(r / w * ao, g / w * ao, b / w * ao);
  }
  const quad = (a, b, c, d, v) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; v ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) { const a = F[id(i, j, k)] < 0;
    if (a !== F[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], a);
    if (a !== F[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], a);
    if (a !== F[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.setIndex(idx); return _esc[chave] = g;
}

// ---------- aquecer: prepara os materiais de uma cena em segundo plano, para a primeira aparição não travar ----------
// enquanto "fria" a cena não é desenhada; resolve quando ficar pronta (no máximo 7 s)
const _rtAq = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
// direto: a cena vai para a tela sem passar pelo pacote visual (tabuleiro de joias); o destino faz parte da receita do material
function aquecer(cena, cam, direto) {
  if (window.__semFoto) return;
  const u = cena.userData, a = R.getRenderTarget(), v = u.vezAq = (u.vezAq || 0) + 1; let p; u.fria = true; R.setRenderTarget(direto ? null : _rtAq); try { p = R.compileAsync(cena, cam); } catch (e) { p = Promise.resolve(); } R.setRenderTarget(a);
  return u.quente = Promise.race([p.catch(() => {}), new Promise(r => setTimeout(r, 7000))]).then(() => { if (u.vezAq === v) u.fria = false; });
}

// ---------- retrato: desenha um objeto (ou cena) 3D num canvas comum (mapa, cartões) ----------
const Retrato = (() => {
  function ler(rt, cv) { const w = rt.width, h = rt.height, b = new Uint8Array(w * h * 4); R.readRenderTargetPixels(rt, 0, 0, w, h, b); const im = new ImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((h - 1 - y) * w + x) * 4, a = b[i + 3] / 255; for (let k = 0; k < 3; k++) d[o + k] = a ? 255 * Math.pow(Math.min(1, b[i + k] / 255 / a), .4545) : 0; d[o + 3] = b[i + 3]; } cv.width = w; cv.height = h; cv.getContext('2d').putImageData(im, 0, 0); return cv; }
  function tirar(cena, cam, w, h, cv = document.createElement('canvas')) { const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), ant = R.getRenderTarget(), so = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.clear(); R.render(cena, cam); ler(rt, cv); R.setRenderTarget(ant); R.shadowMap.autoUpdate = so; rt.dispose(); return cv; }
  const guarda = {}, pal = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60); pal.environment = ENV_SOMBRIO; pal.environmentIntensity = .5; const hemi = new THREE.HemisphereLight(0xffeedd, 0x2a2020, 1.5), sol = new THREE.DirectionalLight(0xffd8b0, 3.2); sol.position.set(-5, 8, 6); pal.add(hemi, sol);
  // devolve { cv, k: px por metro, x, y: onde fica o pé da peça dentro do canvas }
  function peca(chave, cria, tam = 150, inclina = .5) {
    if (guarda[chave]) return guarda[chave]; const o = cria(); pal.add(o); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()), r = Math.max(s.x, s.y * Math.cos(inclina) + s.z * Math.sin(inclina)) * .54;
    cam.left = cam.bottom = -r; cam.right = cam.top = r; cam.position.set(c.x, c.y + Math.sin(inclina) * 25, c.z + Math.cos(inclina) * 25); cam.lookAt(c); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const cv = tirar(pal, cam, tam, tam), pe = new THREE.Vector3(0, b.min.y, 0).project(cam); pal.remove(o); o.traverse(q => q.geometry && q.geometry.dispose());
    return guarda[chave] = { cv, k: tam / (2 * r), x: (pe.x + 1) / 2 * tam, y: (1 - pe.y) / 2 * tam };
  }
  return { tirar, peca };
})();
