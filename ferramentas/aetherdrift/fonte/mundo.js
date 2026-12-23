/* =====================================================================
   MUNDO — o vale onde se voa:
   relevo grande (2 km) com montanhas, cumes e um rio em degraus que
   vira lagos e cachoeiras; água animada; árvores, flores e pedras;
   neblina que mora no fundo dos vales; nuvens macias; cordilheiras
   ao longe; pássaros e pólen.
   ===================================================================== */
const TAU = Math.PI * 2;
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const angDif = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };

// ---------- números "aleatórios" repetíveis (cada voo sempre igual) ----------
let semente = 1;
const semear = s => { semente = s % 2147483646 || 1; };
const rnd = () => { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; };
const entre = (a, b) => a + rnd() * (b - a);

// ---------- ruído ----------
const DIR = Array.from({ length: 256 }, (_, k) => [Math.cos(k / 256 * TAU), Math.sin(k / 256 * TAU)]).flat();
const sorteio = (x, z) => { let k = Math.imul(x, 374761393) + Math.imul(z, 668265263); k = Math.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) & 255) * 2; };
function perlin(x, z) {   // ruído de gradiente, -1..1
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = zf * zf * zf * (zf * (zf * 6 - 15) + 10);
  const a = sorteio(xi, zi), b = sorteio(xi + 1, zi), c = sorteio(xi, zi + 1), d = sorteio(xi + 1, zi + 1);
  const n00 = DIR[a] * xf + DIR[a + 1] * zf, n10 = DIR[b] * (xf - 1) + DIR[b + 1] * zf, n01 = DIR[c] * xf + DIR[c + 1] * (zf - 1), n11 = DIR[d] * (xf - 1) + DIR[d + 1] * (zf - 1);
  return (n00 + (n10 - n00) * u + (n01 - n00) * v + (n00 - n10 - n01 + n11) * u * v) * 1.41;
}
function fbm(x, z, oit = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oit; i++) { s += a * perlin(x * f, z * f); f *= 2.03; a *= 0.5; } return s; }
// cristas: montanhas com arestas (multifractal "ridged"), 0..1
function cristas(x, z, oit = 5) {
  let s = 0, a = 1, f = 1, w = 1, n0 = 0;
  for (let i = 0; i < oit; i++) { let n = 1 - Math.abs(perlin(x * f, z * f)); n *= n; s += n * a * w; n0 += a; w = lim(n * 1.3, 0, 1); f *= 2.07; a *= 0.48; }
  return s / n0;
}

// ---------- uniformes que vários materiais dividem (tempo, névoa do vale) ----------
const U = {
  uTempo: { value: 0 },
  uNevCor: { value: new THREE.Color('#fff') }, uNevTopo: { value: 60 }, uNevEsp: { value: 50 }, uNevForca: { value: 0.5 },
  uFogCor: { value: new THREE.Color('#fff') }, uFogPerto: { value: 300 }, uFogLonge: { value: 2400 },
  uSolD: { value: new THREE.Vector3(0, 1, 0) }, uSolC: { value: new THREE.Color('#fff') }, uCTopo: { value: new THREE.Color() }, uCHoriz: { value: new THREE.Color() }, uCBaixo: { value: new THREE.Color() }, uCirro: { value: 0.6 },
  uRuido: { value: null }, uLuz: { value: null }, uCorVale: { value: null }, uLuzE: { value: new THREE.Vector2() },   // preenchidos em natureza.js
};
const GLSL_RUIDO = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), u.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), u.x), u.y); }`;
const GLSL_NEVOA = `
uniform float uTempo, uNevTopo, uNevEsp, uNevForca, uFogPerto, uFogLonge; uniform vec3 uNevCor, uFogCor, uSolD, uSolC, uCTopo;
vec3 neblinaVale(vec3 c, vec3 pm){
  float dc = distance(pm, cameraPosition);
  float alt = smoothstep(uNevTopo, uNevTopo - uNevEsp, pm.y);
  float ond = .55 + .45 * vnoise(pm.xz * .0045 + vec2(uTempo * .012, -uTempo * .007));
  return mix(c, uNevCor, alt * ond * smoothstep(60., 700., dc) * uNevForca * .7);
}
// perspectiva do ar: o longe fica azulado e, na direção do sol, dourado
vec3 nevoaLonge(vec3 c, vec3 pm){
  vec3 v = pm - cameraPosition; float d = length(v), f = 1. - exp(-pow(d / uFogLonge * 1.5, 1.55) * mix(1.12, .72, smoothstep(0., 600., pm.y)));
  float s = max(dot(v / d, uSolD), 0.);
  vec3 ar = mix(mix(uCTopo, uFogCor, .45), uFogCor, smoothstep(.15, .95, f)); ar = mix(ar, uSolC * 1.08, pow(s, 6.) * .5);
  return mix(c, ar, f);
}`;
const GLSL_LUZ = `uniform sampler2D uRuido, uLuz; uniform vec2 uLuzE;
vec4 luzVale(vec2 p){ vec2 t = p * uLuzE.x + uLuzE.y; vec4 l = textureLod(uLuz, t, 0.); vec2 b = step(abs(t - .5), vec2(.498)); return mix(vec4(0., 1., 1., 0.), l, b.x * b.y); }`;
// céu: usado no próprio céu e no reflexo da água
const GLSL_CEU = `uniform vec3 uCHoriz, uCBaixo; uniform float uCirro;
vec3 ceuCor(vec3 d, float cirros){
  float h = max(d.y, 0.), s = max(dot(d, uSolD), 0.);
  vec3 alto = uCTopo * vec3(.42, .66, .96), c = mix(uCHoriz, uCTopo, 1. - exp(-h * 5.)); c = mix(c, alto, smoothstep(.12, .95, h));
  if (d.y < 0.) c = mix(uCHoriz, uCBaixo, min(-d.y * 4., 1.));
  c = mix(c, uSolC, pow(s, 5.) * .3 * (1. - h * .5));
  if (cirros > 0. && d.y > .01) {
    vec2 p = d.xz / (d.y + .16);
    float a = texture2D(uRuido, p * vec2(.09, .16) + uTempo * .0006).b, b = texture2D(uRuido, p * vec2(.31, .72) + a * .3 - uTempo * .0009).b;
    float n = smoothstep(.46, .82, a * .68 + b * .4) * smoothstep(.02, .26, d.y);
    c = mix(c, mix(vec3(1.), uSolC, .35) * (1. + .35 * pow(s, 8.)), n * cirros);
  }
  return c;
}`;

// injeta num material Lambert: ar do vale, sombra das montanhas e, se pedido, detalhe do chão, folhas ou vento
function comNeblina(mat, op = {}) {
  if (typeof op === 'number') op = op ? { variar: 1 } : {};
  mat.customProgramCacheKey = () => 'ad' + JSON.stringify([op.variar, op.chao, op.folha, op.vento, op.pedra, op.foto]);
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, op.uniforms || {}); const usaFoto = op.chao || op.pedra || op.foto; if (usaFoto) Object.assign(sh.uniforms, TX);
    let v = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;' + (op.chao ? 'attribute vec3 aMasc; varying vec3 vMasc; varying vec3 vNMundo;' : '') + (op.vento ? 'uniform float uTempo;' : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 pmw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pmw = instanceMatrix * pmw;
        #endif
        vMundo = (modelMatrix * pmw).xyz;${op.chao ? ' vMasc = aMasc; vNMundo = normal;' : ''}`);
    if (op.vento) v = v.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float fv = dot(instanceMatrix[3].xz, vec2(.045, .061)); float av = max(position.y + ${op.vento === 2 ? '1.' : '0.'}, 0.);
          transformed.x += (sin(uTempo * 1.1 + fv) + .4 * sin(uTempo * 2.7 + fv * 3. + position.z * 2.)) * av * av * .022;
          transformed.z += cos(uTempo * .9 + fv * 1.3) * av * av * .016;
        #endif`);
    sh.vertexShader = v;
    let f = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;' + GLSL_RUIDO + GLSL_NEVOA + GLSL_LUZ + (usaFoto ? GLSL_FOTO + 'uniform sampler2D uRochaN;' : '') + (op.chao ? 'varying vec3 vMasc; varying vec3 vNMundo; uniform vec3 uRo1, uRo2, uNeveC; uniform float uPedraDe; vec3 nDet;' : ''))
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb = nevoaLonge(neblinaVale(gl_FragColor.rgb, vMundo), vMundo);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec4 lv = luzVale(vMundo.xz);
        reflectedLight.directDiffuse *= mix(.34, 1., lv.g);
        reflectedLight.indirectDiffuse *= ${op.chao ? 'mix(1., lv.b, .8) * 1.12 * (1. - .4 * min(lv.a, 1.))' : 'mix(1., lv.b, .6)'} * mix(vec3(.88, .97, 1.12), vec3(1.), lv.g);
        ${op.folha ? `#if NUM_DIR_LIGHTS > 0
          float tras = pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.), 3.);
          reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.05, 1., .6) * directionalLights[0].color * (tras * .3 + .035) * lv.g;
        #endif` : ''}`);
    if (op.folha) f = f.replace('#include <map_fragment>', `#ifdef USE_MAP
        vec4 fo = texture2D(map, vMapUv); diffuseColor.a *= smoothstep(.2, .62, fo.a); diffuseColor.rgb *= fo.rgb / max(fo.a, .08) * 1.25;
      #endif`);
    if (op.variar) f = f.replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= .84 + .3 * texture2D(uRuido, vMundo.xz * .021 + vMundo.y * .013).b;`);
    if (op.pedra) f = f.replace('#include <color_fragment>', `#include <color_fragment>
        vec4 rp = texture2D(uRuido, vMundo.xz * .13 + vMundo.y * .09); vec3 nPd = normalize(cross(dFdx(vMundo), dFdy(vMundo))); diffuseColor.rgb *= mix(vec3(1.), fotoTri(1, vMundo, nPd, .16), .85) * (.85 + .25 * rp.b);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + mat3(viewMatrix) * vec3(rp.x - .5, 0., rp.y - .5) * 1.1);');
    if (op.foto) f = f.replace('#include <color_fragment>', `#include <color_fragment>
        vec3 nFt = normalize(cross(dFdx(vMundo), dFdy(vMundo))); diffuseColor.rgb *= mix(vec3(1.), fotoTri(${op.foto[0]}, vMundo, nFt, ${op.foto[1].toFixed(3)}), ${(op.foto[2] || 0.8).toFixed(2)});`);
    if (op.chao) f = f.replace('#include <color_fragment>', `#include <color_fragment>
        vec3 pm = vMundo, nm = normalize(vNMundo); float dcam = distance(pm, cameraPosition), pertoC = 1. - smoothstep(60., 420., dcam);
        vec4 c1 = texture2D(uRuido, pm.xz * .0053), c2 = texture2D(uRuido, pm.xz * .031 + .3), c3 = texture2D(uRuido, pm.xz * .19);
        // pedra: foto de rocha projetada pelos lados, em dois tamanhos (perto e longe) para não denunciar a repetição
        vec3 l3 = pow(abs(nm) + .001, vec3(4.)); l3 /= l3.x + l3.y + l3.z; vec2 w2 = l3.xz / max(l3.x + l3.z, .001); vec3 gx3 = dFdx(pm), gy3 = dFdy(pm);
        float longe1 = smoothstep(120., 700., dcam), torto = (c1.b - .5) * 16.; vec3 rocF = vec3(1.); vec3 nRo = vec3(0.); vec4 p1 = c2;
        if (l3.y < .97) {
          vec2 ux = vec2(pm.z, -pm.y + torto), uz = vec2(pm.x, -pm.y + torto), dxx = vec2(gx3.z, -gx3.y), dxy = vec2(gy3.z, -gy3.y), dzx = vec2(gx3.x, -gx3.y), dzy = vec2(gy3.x, -gy3.y);
          #define RF(u, a, b, e) (textureGrad(uChao, vec3((u) * e, 1.), (a) * e, (b) * e).rgb / uMedia[1])
          vec3 miuda = RF(ux, dxx, dxy, .052) * w2.x + RF(uz, dzx, dzy, .052) * w2.y, grande = RF(ux, dxx, dxy, .0113) * w2.x + RF(uz, dzx, dzy, .0113) * w2.y;
          rocF = mix(miuda, vec3(1.), longe1 * .55) * mix(vec3(1.), grande, .42); rocF = pow(max(rocF, vec3(.02)), vec3(.72)) * (.8 + .4 * texture2D(uRuido, vec2(pm.x + pm.z, pm.y * 1.6) * .0031).b);
          vec3 nx = textureGrad(uRochaN, ux * .052, dxx * .052, dxy * .052).xyz - .5, nz = textureGrad(uRochaN, uz * .052, dzx * .052, dzy * .052).xyz - .5, gxn = textureGrad(uRochaN, ux * .0113, dxx * .0113, dxy * .0113).xyz - .5, gzn = textureGrad(uRochaN, uz * .0113, dzx * .0113, dzy * .0113).xyz - .5;
          vec2 a = nx.xy * (1. - longe1 * .7) + gxn.xy * 1.1, q = nz.xy * (1. - longe1 * .7) + gzn.xy * 1.1; nRo = vec3(q.x * w2.y, a.y * w2.x + q.y * w2.y, a.x * w2.x) * 1.5;
          p1.b = clamp(dot(grande, vec3(.18)), 0., 1.);
        }
        float ped = smoothstep(uPedraDe, uPedraDe + .11, vMasc.x + (c2.b - .5) * .2 + (p1.b - .5) * .3);
        float estr = texture2D(uRuido, vec2(c1.b * .25, pm.y * .012 + c1.a * .05)).b;
        vec3 roc = mix(uRo2, uRo1, smoothstep(.25, .75, estr)) * mix(vec3(dot(rocF, vec3(.33))), rocF, .55) * .66;
        // capim: foto de campo em três tamanhos, manchas de verde e um pouco de terra
        vec3 f1 = foto(0, pm.xz * .13), f2 = foto(0, pm.zx * .029 + .37), f3 = foto(0, pm.xz * .0071); float deita = smoothstep(.62, .86, nm.y);
        if (deita < 1.) {   // encosta: a foto acompanha a ladeira, sem esticar
          vec2 gx = vec2(pm.z, pm.y), gz = vec2(pm.x, pm.y), axx = vec2(gx3.z, gx3.y), axy = vec2(gy3.z, gy3.y), azx = vec2(gx3.x, gx3.y), azy = vec2(gy3.x, gy3.y);
          #define GF(e, o) min((textureGrad(uChao, vec3(gx * e + o, 0.), axx * e, axy * e).rgb * w2.x + textureGrad(uChao, vec3(gz * e + o, 0.), azx * e, azy * e).rgb * w2.y) / uMedia[0], vec3(3.))
          f1 = mix(GF(.13, 0.), f1, deita); f2 = mix(GF(.029, .37), f2, deita); f3 = mix(GF(.0071, 0.), f3, deita);
        }
        vec3 det = mix(f1, vec3(1.), smoothstep(30., 380., dcam) * .8) * mix(f2, vec3(1.), .25 + .35 * smoothstep(200., 900., dcam)) * mix(f3, vec3(1.), .45);
        vec3 verde = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, .8) * vec3(.68, .62, .54), cap = verde * mix(vec3(dot(det, vec3(.33))), det, .22) * (.8 + .4 * c1.b);
        cap = mix(cap, uRo2 * vec3(.5, .44, .36) * foto(3, pm.xz * .07), smoothstep(uPedraDe - .2, uPedraDe + .04, vMasc.x + (c2.b - .5) * .34) * .6);
        float sm = min(luzVale(pm.xz).a, 1.); cap = mix(cap, vec3(.105, .098, .052) * foto(5, pm.xz * .11), sm * .75);
        cap = mix(cap, diffuseColor.rgb * .62 * foto(2, pm.xz * .17) * mix(vec3(1.), foto(2, pm.xz * .043), .5), smoothstep(.25, .7, vMasc.z + (c3.b - .5) * .5));
        vec3 cor = mix(cap, roc, ped);
        // neve: segura no que é deitado; o paredão fica de pedra
        float nev = smoothstep(-14., 16., vMasc.y + (c2.b - .5) * 70. + (c3.b - .5) * 26.) * (1. - smoothstep(.3, .44, vMasc.x + (p1.b - .5) * .34 + (c3.b - .5) * .12));
        cor = mix(cor, uNeveC * vec3(.74, .82, .94) * mix(vec3(1.), foto(4, pm.xz * .06), .35), nev);
        diffuseColor.rgb = cor;
        vec2 gc = (c2.xy - .5) * .4 + (c3.xy - .5) * .45 * pertoC; gc *= 1. - nev * .55;
        nDet = mix(vec3(-gc.x, 0., -gc.y), nRo, ped * (1. - nev * .8));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + mat3(viewMatrix) * nDet);');
    sh.fragmentShader = f;
  };
  return mat;
}

// =====================================================================
// RELEVO: grade de alturas (2 km × 2 km) com rio, vales e cumes
// =====================================================================
const TER = { tam: 2000, seg: 400, cel: 5, n: 401, ini: -1000, h: null, dist: null, idx: null, rio: null, def: null, compRio: 0 };

// trecho de descida de cada degrau: curto (cachoeira) ou longo (corredeira, marcada com 'c')
const compDegrau = g => g[2] === 'c' ? 150 : 11;
function nivelRio(def, t, comp) {   // nível da água ao longo do rio
  const d = def.rio.degraus;
  for (let k = d.length - 1; k > 0; k--) {
    const dq = compDegrau(d[k]) / comp;
    if (t >= d[k][0]) return d[k][1];
    if (t >= d[k][0] - dq) { const u = (t - (d[k][0] - dq)) / dq; return mix(d[k - 1][1], d[k][1], d[k][2] === 'c' ? u : Math.pow(u, 1.6)); }
  }
  return d[0][1];
}
function emCorredeira(def, t, comp) { return def.rio.degraus.some(g => g[2] === 'c' && t <= g[0] + 4 / comp && t >= g[0] - compDegrau(g) / comp - 4 / comp); }
function larguraRio(def, t) {
  let w = def.rio.largura;
  for (const [a, b, W] of def.rio.lagos || []) w = Math.max(w, W * suave(a, a + 0.025, t) * (1 - suave(b - 0.012, b, t)));
  return w;
}

function construirRelevo(def, seg) {
  const tam = TER.tam, cel = tam / seg, n = seg + 1, ini = -tam / 2;
  Object.assign(TER, { seg, cel, n, ini, def });
  // --- rio: curva suave amostrada a cada 4 m ---
  const curva = new THREE.CatmullRomCurve3(def.rio.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const comp = curva.getLength(), N = Math.ceil(comp / 4), pts = curva.getSpacedPoints(N);
  TER.compRio = comp;
  const rio = pts.map((p, i) => { const t = i / N, tg = curva.getTangentAt(t); return { x: p.x, z: p.z, t, L: nivelRio(def, t, comp), w: larguraRio(def, t), tx: tg.x, tz: tg.z }; });
  for (let i = 0; i < rio.length; i++) { const a = rio[Math.max(i - 2, 0)], b = rio[Math.min(i + 2, rio.length - 1)]; rio[i].corr = emCorredeira(def, rio[i].t, comp); rio[i].queda = Math.max(Math.abs(a.L - b.L) / 16, rio[i].corr ? 0.5 : 0); }
  // nível do chão longe do rio: desce em rampa depois de cada degrau (o paredão fica só junto da água)
  for (let i = 0; i < rio.length; i++) { let m = rio[i].L; for (let j = Math.max(0, i - 45); j < i; j++) m = Math.max(m, rio[j].L - (i - j) * 0.8); rio[i].Lp = m; }
  TER.rio = rio;
  // --- distância de cada ponto da grade até o rio (carimbo em volta de cada ponto do rio) ---
  const R = def.vale.raio, R2 = R * R, dist2 = new Float32Array(n * n).fill(R2), idx = new Int32Array(n * n);
  for (let k = 0; k < rio.length; k++) {
    const p = rio[k], ci = Math.round((p.x - ini) / cel), cj = Math.round((p.z - ini) / cel), rc = Math.ceil(R / cel);
    for (let j = Math.max(cj - rc, 0); j <= Math.min(cj + rc, n - 1); j++) {
      const dz = ini + j * cel - p.z, dz2 = dz * dz; if (dz2 >= R2) continue;
      for (let i = Math.max(ci - rc, 0); i <= Math.min(ci + rc, n - 1); i++) {
        const dx = ini + i * cel - p.x, d2 = dx * dx + dz2, c = j * n + i;
        if (d2 < dist2[c]) { dist2[c] = d2; idx[c] = k; }
      }
    }
  }
  // pontos longe do rio herdam o ponto do rio mais próximo pela direção (só para nível de base)
  const dist = new Float32Array(n * n); for (let c = 0; c < n * n; c++) dist[c] = Math.sqrt(dist2[c]);
  for (let c = 0; c < n * n; c++) if (dist2[c] >= R2) { const i = c % n, j = (c - i) / n; idx[c] = rioMaisPerto(ini + i * cel, ini + j * cel); }
  // --- alturas ---
  const h = new Float32Array(n * n), forca = new Float32Array(n * n), rel = def.relevo, vale = def.vale;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i, x = ini + i * cel, z = ini + j * cel, d = dist[c], r = rio[idx[c]], w = r.w, L = mix(r.L, r.Lp, suave(w + 3, w + 34, d));
    let m = rel.base + rel.amp * cristas(x / rel.escala + 3.1, z / rel.escala - 7.3, 5) * (0.6 + 0.5 * fbm(x / 900 + 9, z / 900, 2));
    if (rel.plato) { const p = rel.plato, q = m / p, f = q - Math.floor(q); m = (Math.floor(q) + suave(0.62, 0.9, f)) * p; }
    const e = Math.max(Math.abs(x), Math.abs(z)); m += suave(640, 960, e) * rel.borda;
    for (const cu of def.cumes) {   // cone largo, de topo arredondado, com arestas
      const dx = x - cu.x, dz = z - cu.z, rr = Math.sqrt(dx * dx + dz * dz), inc = cu.inc || 0.8; if (rr > cu.h / inc + 60) continue;
      const f = rr < 34 ? rr * rr / 68 : rr - 17, pk = cu.h - f * inc * (0.8 + 0.4 * cristas(x / 110 + cu.x * 0.01, z / 110, 3));
      m = smax(m, pk, 30);
    }
    const chao = w + vale.chao, v = suave(chao, chao + vale.largo, d), alto = Math.max(m, L + 8);
    let y = L + 1.4 + (alto - L - 1.4) * Math.pow(v, 1.35) + (1 - v) * 2.2 * fbm(x / 60, z / 60, 2);
    if (d < w + 6) { const prof = w > 18 ? 6.5 : 2.8; y = mix(r.L - prof, y, suave(w * 0.45, w + 6, d)); }
    // detalhe fino (menos no fundo do vale, nada na água)
    y += (perlin(x / 26, z / 26) * 1.8 + perlin(x / 9, z / 9) * 0.5) * (0.25 + v) * suave(w + 2, w + 12, d);
    h[c] = y; forca[c] = suave(w + vale.chao * 0.7, w + vale.chao + 45, d);
    for (const cu of def.cumes) forca[c] *= suave(16, 60, Math.hypot(x - cu.x, z - cu.z));
  }
  erodir(h, n, cel, forca, Math.round(n * n * 0.42));
  // topo dos cumes bem plano (o mirante fica ali)
  for (const cu of def.cumes) {
    const ci = Math.round((cu.x - ini) / cel), cj = Math.round((cu.z - ini) / cel), rc = Math.ceil(16 / cel);
    for (let j = cj - rc; j <= cj + rc; j++) for (let i = ci - rc; i <= ci + rc; i++) {
      if (i < 0 || j < 0 || i >= n || j >= n) continue;
      const dd = Math.hypot(ini + i * cel - cu.x, ini + j * cel - cu.z); h[j * n + i] = mix(cu.h, h[j * n + i], suave(9, 16, dd));
    }
  }
  Object.assign(TER, { h, dist, idx });
  return TER;
}
function rioMaisPerto(x, z) {
  let m = 1e18, k = 0; const rio = TER.rio;
  for (let i = 0; i < rio.length; i += 3) { const dx = rio[i].x - x, dz = rio[i].z - z, d = dx * dx + dz * dz; if (d < m) { m = d; k = i; } }
  return k;
}

// altura exata do chão desenhado (interpola no mesmo triângulo da malha)
function alturaTerreno(x, z) {
  const { cel, n, h, ini } = TER; if (!h) return 0;
  let gx = (x - ini) / cel, gz = (z - ini) / cel;
  gx = lim(gx, 0, n - 1.001); gz = lim(gz, 0, n - 1.001);
  const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j;
  const h00 = h[j * n + i], h10 = h[j * n + i + 1], h01 = h[(j + 1) * n + i], h11 = h[(j + 1) * n + i + 1];
  return fx + fz <= 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
}
function celula(x, z) { const { cel, n, ini } = TER; const i = lim(Math.round((x - ini) / cel), 0, n - 1), j = lim(Math.round((z - ini) / cel), 0, n - 1); return j * n + i; }
// nível da água sob (x,z), ou -Infinity se não há água ali
function nivelAgua(x, z) { const c = celula(x, z), r = TER.rio[TER.idx[c]]; return TER.dist[c] < r.w + 1 ? r.L - 0.35 : -Infinity; }
// o que está embaixo do planador: chão ou água
function piso(x, z) { return Math.max(alturaTerreno(x, z), nivelAgua(x, z)); }
function declive(x, z) { const a = alturaTerreno(x, z); return Math.hypot(alturaTerreno(x + 3, z) - a, alturaTerreno(x, z + 3) - a) / 3; }

// ---------- malha do terreno, com cor por vértice ----------
function malhaTerreno(def) {
  const { n, cel, ini, h, dist, idx, rio } = TER, cor = def.cores;
  const pos = new Float32Array(n * n * 3);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = j * n + i; pos[c * 3] = ini + i * cel; pos[c * 3 + 1] = h[c]; pos[c * 3 + 2] = ini + j * cel; }
  const ind = new Uint32Array((n - 1) * (n - 1) * 6); let k = 0;
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = (j + 1) * n + i, c = a + 1, d = b + 1;
    ind[k++] = a; ind[k++] = b; ind[k++] = c; ind[k++] = c; ind[k++] = b; ind[k++] = d;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(new THREE.BufferAttribute(ind, 1));
  geo.computeVertexNormals();
  const nor = geo.attributes.normal.array, cols = new Float32Array(n * n * 3), masc = new Float32Array(n * n * 3);
  const C = k => new THREE.Color(k), g1 = C(cor.grama[0]), g2 = C(cor.grama[1]), g3 = C(cor.prado), seco = C(cor.seco), ro1 = C(cor.rocha[0]), ro2 = C(cor.rocha[1]),
    neve = C(cor.neve), areia = C(cor.areia), alpino = C(cor.alpino), tmp = new THREE.Color(), ro = new THREE.Color(), c = new THREE.Color();
  for (let v = 0; v < n * n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], ny = nor[v * 3 + 1], incl = 1 - ny, d = dist[v], r = rio[idx[v]];
    // grama: duas cores em manchas grandes + clareiras de prado e capim seco
    const m1 = 0.5 + 0.5 * perlin(x / 240 + 4, z / 240), m2 = 0.5 + 0.5 * perlin(x / 90 - 2, z / 90 + 5);
    c.copy(g1).lerp(g2, suave(0.3, 0.75, m1)).lerp(g3, suave(0.62, 0.85, m2) * 0.8).lerp(seco, suave(0.55, 0.85, 0.5 + 0.5 * perlin(x / 150 + 11, z / 150 - 3)) * cor.secoQto);
    if (cor.aridez) {   // terra clara longe da água, verde só nas margens (como no Nascente)
      tmp.set(cor.arido[0]).lerp(ro.set(cor.arido[1]), 0.5 + 0.5 * perlin(x / 110 - 5, z / 110 + 2));
      c.lerp(tmp, suave(r.w + 30, r.w + 150, d + perlin(x / 60, z / 60) * 40) * cor.aridez);
    }
    // acima da linha das árvores a grama fica clara e rala
    c.lerp(alpino, suave(cor.linhaArvore, cor.linhaArvore + 70, y + perlin(x / 70, z / 70) * 20));
    // pedra nas encostas e neve no alto: aqui só o "quanto"; o desenho fino é feito ponto a ponto no material
    masc[v * 3] = incl + perlin(x / 30, z / 30) * 0.06; masc[v * 3 + 1] = y - cor.linhaNeve - perlin(x / 80 + 7, z / 80) * 26;
    if (TER.ocupado && TER.ocupado[v]) c.lerp(tmp.copy(g1).offsetHSL(0.01, 0.06, -0.03), 0.75);
    // margens de areia e seixos
    const ar = (1 - suave(r.w + 1, r.w + 7 + 3 * perlin(x / 20, z / 20), d)) * (y < r.L + 3.5 ? 1 : 0.3); c.lerp(areia, ar); masc[v * 3 + 2] = ar;
    cols[v * 3] = c.r; cols[v * 3 + 1] = c.g; cols[v * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  geo.setAttribute('aMasc', new THREE.BufferAttribute(masc, 3));
  const m = new THREE.Mesh(geo, comNeblina(new THREE.MeshLambertMaterial({ vertexColors: true }), { chao: 1, uniforms: { uRo1: { value: ro1 }, uRo2: { value: ro2 }, uNeveC: { value: neve.clone().multiplyScalar(0.8) }, uPedraDe: { value: cor.pedraDe } } }));
  m.receiveShadow = true; m.renderOrder = 5;   // depois das árvores e casas: não gasta tempo pintando chão que fica escondido
  return m;
}

// ---------- água: rio, lagos e cachoeiras numa malha só ----------
function malhaAgua(def) {
  const { n, cel, ini, h, dist, idx, rio } = TER, perto = c => dist[c] < rio[idx[c]].w + 7;
  const mapa = new Int32Array(n * n).fill(-1), pos = [], flu = [], que = [], pro = [], ind = [];
  const vert = c => {
    if (mapa[c] >= 0) return mapa[c];
    const i = c % n, j = (c - i) / n, r = rio[idx[c]], y = r.L - 0.35;
    pos.push(ini + i * cel, y, ini + j * cel); flu.push(r.tx, r.tz); que.push(lim(r.queda, 0, 1.5)); pro.push(lim(y - h[c], 0, 10));
    return (mapa[c] = pos.length / 3 - 1);
  };
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = (j + 1) * n + i, c = a + 1, d = b + 1;
    if (!(perto(a) || perto(b) || perto(c) || perto(d))) continue;
    const va = vert(a), vb = vert(b), vc = vert(c), vd = vert(d);
    ind.push(va, vb, vc, vc, vb, vd);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aFlux', new THREE.Float32BufferAttribute(flu, 2));
  geo.setAttribute('aQueda', new THREE.Float32BufferAttribute(que, 1));
  geo.setAttribute('aProf', new THREE.Float32BufferAttribute(pro, 1));
  geo.setIndex(ind);
  const cor = def.cores;
  const mat = new THREE.ShaderMaterial({
    transparent: true, defines: { PASSOS: Q.reflexo },
    uniforms: { ...U, uRaso: { value: new THREE.Color(cor.aguaRasa) }, uFundo: { value: new THREE.Color(cor.aguaFunda) } },
    vertexShader: `attribute vec2 aFlux; attribute float aQueda, aProf; varying vec2 vFlux; varying float vQueda, vProf; varying vec3 vMundo;
      void main(){ vFlux = aFlux; vQueda = aQueda; vProf = aProf; vec4 w = modelMatrix * vec4(position, 1.0); vMundo = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uRaso, uFundo; uniform sampler2D uCorVale; varying vec2 vFlux; varying float vQueda, vProf; varying vec3 vMundo;
      ${GLSL_RUIDO}${GLSL_NEVOA}${GLSL_LUZ}${GLSL_CEU}
      void main(){
        vec2 fl = normalize(vFlux + 1e-4), pe = vec2(-fl.y, fl.x), p = vMundo.xz; float q = clamp(vQueda, 0., 1.);
        float vel = 1.1 + vQueda * 15.; vec2 s = vec2(dot(p, pe), dot(p, fl) - vMundo.y * q * 1.3 - uTempo * vel);
        // três tamanhos de onda; a brisa cruza a correnteza
        vec2 o1 = texture2D(uRuido, s * .021).xy - .5, o2 = texture2D(uRuido, s * .083 + .4).xy - .5, o3 = texture2D(uRuido, p * .05 + uTempo * vec2(.013, .009)).xy - .5;
        float dc = distance(cameraPosition, vMundo); vec2 o = (o1 * .5 + o2 * .5 + o3 * .45) * mix(.075, .75, q);
        vec3 N = normalize(vec3(o.x * pe.x + o.y * fl.x, 1., o.x * pe.y + o.y * fl.y)), V = (cameraPosition - vMundo) / dc;
        float nv = max(dot(N, V), 0.), fres = .03 + .97 * pow(max(1. - nv, 0.), 5.);
        vec3 R = reflect(-V, N); R.y = abs(R.y) + .015; R = normalize(R);
        // reflexo: procura montanha e mata no caminho do raio; se não achar, é céu
        vec3 refl = ceuCor(R, .8); float t = 5.; vec4 lv = luzVale(p);
        for (int i = 0; i < PASSOS; i++) {
          vec3 r = vMundo + R * t; vec4 l = luzVale(r.xz);
          if (r.y < l.r + l.a * 7.) { refl = nevoaLonge(textureLod(uCorVale, r.xz * uLuzE.x + uLuzE.y, 0.).rgb * 1.7, r); break; }
          t *= 1. + 8.5 / float(PASSOS) * .55;
        }
        float fundo = 1. - exp(-vProf * .42);
        vec3 c = mix(uRaso * vec3(.86, .9, .84), uFundo * vec3(.5, .62, .66), fundo); c = mix(vec3(dot(c, vec3(.3, .6, .1))), c, .74) * (.42 + .5 * lv.g);
        c = mix(c, refl, clamp(fres * 1.25 + .1, 0., .94));
        c += uSolC * pow(max(dot(R, uSolD), 0.), 420.) * 5. * lv.g + uSolC * pow(max(dot(R, uSolD), 0.), 40.) * .16 * lv.g;
        // espuma: fios compridos na queda, rendada na margem
        float fio = texture2D(uRuido, vec2(s.x * .13, s.y * .012)).b, fio2 = texture2D(uRuido, vec2(s.x * .4, s.y * .045)).b, renda = texture2D(uRuido, p * .11 + uTempo * .012).a;
        float esp = smoothstep(.18, .85, vQueda) * smoothstep(.3, .66, fio * .55 + fio2 * .45 + q * .2);
        esp = max(esp, (1. - smoothstep(.1, .8, vProf + (renda - .5) * .9)) * .4 * renda);
        c = mix(c, vec3(.94, .97, 1.) * (.62 + .36 * lv.g) * (.82 + .3 * fio2), clamp(esp, 0., 1.));
        c = nevoaLonge(neblinaVale(c, vMundo), vMundo);
        gl_FragColor = vec4(c, max(mix(.35, .97, smoothstep(0., 2.2, vProf)), max(esp, fres)) * smoothstep(0., .25, vProf + .05));
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = 1;
  return m;
}

// =====================================================================
// CÉU: esfera com degradê e brilho do sol
// =====================================================================
function criarCeu() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uRuido; uniform vec3 uSolD, uSolC, uCTopo; uniform float uTempo; varying vec3 vDir; ${GLSL_CEU}
      void main(){ vec3 d = normalize(vDir), c = ceuCor(d, uCirro); float s = max(dot(d, uSolD), 0.);
        c += uSolC * (smoothstep(.99935, .9998, s) * 7. + pow(s, 900.) * .9 + pow(s, 90.) * .22);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(5000, 40, 20), mat);
  ceu.renderOrder = 10;   // por último: só pinta onde não há mais nada
  ceu.frustumCulled = false;
  return ceu;
}

// =====================================================================
// CASCATAS NAS ENCOSTAS (estilo vale suíço) e VILAREJO — só o traçado aqui;
// as malhas são feitas em voos.js. Os lugares ocupados ficam sem árvores.
// =====================================================================
function marcarOcupado(x, z, raio) {
  const { cel, ini, n } = TER, ci = Math.round((x - ini) / cel), cj = Math.round((z - ini) / cel), rc = Math.ceil(raio / cel);
  for (let j = cj - rc; j <= cj + rc; j++) for (let i = ci - rc; i <= ci + rc; i++) if (i >= 0 && j >= 0 && i < n && j < n) TER.ocupado[j * n + i] = 1;
}
function tracarCascatas(def) {
  TER.ocupado = new Uint8Array(TER.n * TER.n); TER.cascatas = []; TER.chales = []; TER.rebanho = [];
  const qtd = (def.cascatas && def.cascatas.qtd) || 0, V = def.vale, lista = TER.cascatas;
  for (let tent = 0; tent < 12000 && lista.length < qtd; tent++) {
    const x0 = entre(-830, 830), z0 = entre(-830, 830), c0 = celula(x0, z0), r0 = TER.rio[TER.idx[c0]], d0 = TER.dist[c0];
    if (d0 < r0.w + V.chao + V.largo * 0.4 || d0 > r0.w + V.chao + V.largo + 110) continue;
    const y0 = alturaTerreno(x0, z0); if (y0 - r0.L < 70 || y0 > def.cores.linhaNeve + 60) continue;
    if (def.cumes.some(cu => Math.hypot(x0 - cu.x, z0 - cu.z) < 120)) continue;
    if (lista.some(o => Math.hypot(o.pts[0].x - x0, o.pts[0].z - z0) < 85 || Math.hypot(o.fim.x - x0, o.fim.z - z0) < 55)) continue;
    // a água desce pela linha de maior declive; no plano, segue para o rio
    const pts = []; let x = x0, z = z0, ok = false, queda = 0;
    for (let k = 0; k < 520; k++) {
      const y = alturaTerreno(x, z), c = celula(x, z), r = TER.rio[TER.idx[c]];
      pts.push({ x, y, z });
      if (TER.dist[c] < r.w + 0.5) { ok = true; break; }
      if (k > 1 && pts[k - 1].y - y > 2.4) queda += pts[k - 1].y - y;
      const gx = (alturaTerreno(x + 2, z) - alturaTerreno(x - 2, z)) / 4, gz = (alturaTerreno(x, z + 2) - alturaTerreno(x, z - 2)) / 4, g = Math.hypot(gx, gz) || 1e-6;
      const rx = r.x - x, rz = r.z - z, rl = Math.hypot(rx, rz) || 1, w = 1 - suave(0.06, 0.3, g);
      let dx = mix(-gx / g, rx / rl, w), dz = mix(-gz / g, rz / rl, w); const l = Math.hypot(dx, dz) || 1;
      x += dx / l * 3; z += dz / l * 3;
    }
    if (!ok || queda < 40) continue;
    if (lista.some(o => o.pts.some(p => Math.hypot(p.x - pts[pts.length - 1].x, p.z - pts[pts.length - 1].z) < 24))) continue;
    for (let k = 0; k < pts.length; k++) {   // declive (queda por metro andado), suavizado
      const a = pts[Math.max(k - 2, 0)], b = pts[Math.min(k + 2, pts.length - 1)], hd = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      pts[k].s = (a.y - b.y) / hd;
    }
    for (const p of pts) marcarOcupado(p.x, p.z, 8);
    lista.push({ pts, fim: pts[pts.length - 1], queda });
  }
  escolherVilarejo(def);
}
function escolherVilarejo(def) {
  const vila = def.vilarejo; if (!vila) return;
  const V = def.vale, livre = (x, z) => !TER.ocupado[celula(x, z)];
  const plano = (x, z) => {
    const c = celula(x, z), r = TER.rio[TER.idx[c]], d = TER.dist[c], y = alturaTerreno(x, z);
    return d > r.w + 16 && d < r.w + V.chao + 50 && y > r.L + 1.5 && declive(x, z) < 0.16 && livre(x, z) && !def.cumes.some(cu => Math.hypot(x - cu.x, z - cu.z) < 60);
  };
  const quintalOk = (x, z) => { const c = celula(x, z), r = TER.rio[TER.idx[c]]; return TER.dist[c] > r.w + 8 && alturaTerreno(x, z) > r.L + 1 && declive(x, z) < 0.3 && livre(x, z); };
  const centros = [];
  for (let tent = 0; tent < 3000 && centros.length < vila.grupos; tent++) {
    const x = entre(-860, 860), z = entre(-860, 860);
    if (plano(x, z) && !centros.some(c => Math.hypot(c.x - x, c.z - z) < 200)) centros.push({ x, z });
  }
  for (const c of centros) {
    const n = 4 + Math.floor(rnd() * 5);
    for (let k = 0, t = 0; k < n && t < 250; t++) {
      const x = c.x + entre(-75, 75), z = c.z + entre(-75, 75), rot = rnd() * TAU;
      if (TER.chales.some(o => Math.hypot(o.x - x, o.z - z) < 30)) continue;
      // o quintal inteiro (cerca 18 x 17 m, na frente da casa) precisa caber no plano
      const canto = (lx, lz) => [x + lx * Math.cos(rot) + lz * Math.sin(rot), z - lx * Math.sin(rot) + lz * Math.cos(rot)];
      if (!plano(x, z) || ![[-9, -6], [9, -6], [-9, 11], [9, 11]].every(([a, b]) => quintalOk(...canto(a, b)))) continue;
      TER.chales.push({ x, z, y: alturaTerreno(x, z), rot, esc: entre(0.9, 1.15) });
      for (const [a, b] of [[0, 0], [0, 7], [-6, 4], [6, 4]]) marcarOcupado(...canto(a, b), 9);
      k++;
    }
    // um rebanho pastando perto de cada grupo de casas
    const ang = rnd() * TAU, bx = c.x + Math.cos(ang) * 80, bz = c.z + Math.sin(ang) * 80;
    for (let k = 0, t = 0; k < vila.bichos && t < 80; t++) {
      const x = bx + entre(-30, 30), z = bz + entre(-30, 30), cl = celula(x, z), r = TER.rio[TER.idx[cl]];
      if (TER.dist[cl] < r.w + 6 || declive(x, z) > 0.3) continue;
      TER.rebanho.push({ x, z, y: alturaTerreno(x, z), rot: rnd() * TAU, tipo: k < 3 ? 'cavalo' : 'vaca' }); k++;
    }
  }
}

// =====================================================================
// VEGETAÇÃO E PEDRAS (instanciadas e em blocos, para o celular aguentar)
// =====================================================================
function juntarGeos(lista) {
  const gs = lista.map(g => g.index ? g.toNonIndexed() : g);
  const tot = gs.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(tot * 3), nor = new Float32Array(tot * 3);
  let o = 0; for (const g of gs) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return r;
}
function geoPinheiro() {
  const a = new THREE.ConeGeometry(1, 0.55, 8).translate(0, 0.28, 0), b = new THREE.ConeGeometry(0.78, 0.48, 8).translate(0, 0.56, 0), c = new THREE.ConeGeometry(0.52, 0.42, 8).translate(0, 0.8, 0);
  return juntarGeos([a, b, c]);
}
function geoCopa() {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.14 * Math.sin(x * 5.1 + y * 3.3) * Math.cos(z * 4.7); p.setXYZ(i, x * k, y * k * 0.85, z * k); }
  g.computeVertexNormals(); return g;
}

function plantarVegetacao(raiz, def, qtd) {
  const v = def.vegetacao, cor = def.cores, BL = 250, nb = Math.ceil(TER.tam / BL);
  const blocos = Array.from({ length: nb * nb }, () => ({ pin: [], fol: [], arb: [] })), ocup = TER.ocupado;
  const tenta = qtd * 9;
  for (let t = 0; t < tenta; t++) {
    const x = entre(-930, 930), z = entre(-930, 930), y = alturaTerreno(x, z), c = celula(x, z), r = TER.rio[TER.idx[c]];
    if (TER.dist[c] < r.w + 9 || y < r.L + 1.5 || (ocup && ocup[c])) continue;
    if (y > cor.linhaArvore + perlin(x / 60, z / 60) * 30) continue;
    const dcl = declive(x, z); if (dcl > (v.encosta || 0.62)) continue;
    let dens = 0.5 + 0.5 * perlin(x / 160 + 21, z / 160 - 8) + 0.25 * perlin(x / 40, z / 40);
    if (cor.aridez) dens += 0.45 * (1 - suave(r.w + 10, r.w + 110, TER.dist[c])) - 0.3 * suave(r.w + 80, r.w + 220, TER.dist[c]);
    if (dens < v.mata && rnd() < 0.93) continue;
    if (def.cumes.some(cu => Math.hypot(x - cu.x, z - cu.z) < 26)) continue;
    const b = blocos[Math.floor((z + 1000) / BL) * nb + Math.floor((x + 1000) / BL)]; if (!b) continue;
    const pinheiro = y > v.pinheiroAcima + perlin(x / 90, z / 90) * 40 || rnd() < v.pinheiroQto;
    (pinheiro ? b.pin : b.fol).push([x, y, z]); marcarMata(x, z, 5, 0.5);
  }
  // arbustos e moitas ao longo das margens do rio
  for (let t = 0; t < qtd * 0.5; t++) {
    const r = TER.rio[Math.floor(rnd() * TER.rio.length)], o = (r.w + entre(3, 26)) * (rnd() < 0.5 ? -1 : 1), x = r.x - r.tz * o, z = r.z + r.tx * o;
    const c = celula(x, z), y = alturaTerreno(x, z); if (TER.dist[c] < TER.rio[TER.idx[c]].w + 2.5 || y < r.L + 0.6 || (ocup && ocup[c]) || declive(x, z) > 0.8) continue;
    if (r.L > cor.linhaArvore + 40) continue;
    const b = blocos[Math.floor((z + 1000) / BL) * nb + Math.floor((x + 1000) / BL)]; if (b) b.arb.push([x, y, z]);
  }
  // cada bloco é um desenho só: árvores fotografadas (2 triângulos cada), de qualquer distância
  let total = 0; const E = ESPECIE, mist = v.mistura ?? 0.5;
  blocos.forEach(b => {
    const l = [];
    for (const [x, y, z] of b.arb) { const h = entre(1.5, 3.4) * v.escala; l.push([x, y - h * 0.32, z, h * 1.35, v.estreito && rnd() < 0.5 ? E.oliveira : E.folhosa, tinta(v.folhas), h * 0.68]); }
    for (const [x, y, z] of b.pin) { const g = rnd(), h = mix(8, 21, g * g * 0.8 + 0.2 * rnd()) * v.escala, e = v.estreito ? E.cipreste : rnd() < (v.pinhoQto ?? 0.12) ? E.pinheiro : E.abeto; l.push([x, y - 0.5, z, e === E.cipreste ? h * 0.9 : h, e, tinta(v.pinheiros), h * FINURA[e] * entre(0.9, 1.25)]); }
    for (const [x, y, z] of b.fol) { const h = entre(6.5, 12.5) * v.escala, e = v.estreito && rnd() < 0.75 ? E.oliveira : E.folhosa; l.push([x, y - 0.4, z, e === E.oliveira ? h * 0.72 : h, e, tinta(v.folhas), h * (e === E.oliveira ? 0.42 : 0.44) * entre(0.88, 1.15)]); }
    if (l.length) { plantar(raiz, l, mist); total += l.length; }
  });
  return { total };
}
const _corT = new THREE.Color(), tinta = lista => '#' + _corT.set(lista[Math.floor(rnd() * lista.length)]).offsetHSL(entre(-0.012, 0.012), entre(-0.05, 0.03), entre(-0.07, 0.04)).getHexString();

function espalharPedras(raiz, def, qtd) {
  const geo = geoPedra(2.3), m = new THREE.InstancedMesh(geo, comNeblina(new THREE.MeshLambertMaterial({ vertexColors: true }), { pedra: 1 }), qtd);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), p0 = new THREE.Vector3(), c = new THREE.Color(), e = new THREE.Euler();
  let k = 0; const naCena = (x, z) => TER.sit.some(s => Math.hypot(s.x - x, s.z - z) < (s.tipo === 'campo' ? 30 : 17));   // onde tem gente não cai pedra
  for (let t = 0; t < qtd * 6 && k < qtd * 0.62; t++) {
    const x = entre(-940, 940), z = entre(-940, 940), cl = celula(x, z), r = TER.rio[TER.idx[cl]], d = TER.dist[cl], y = alturaTerreno(x, z);
    if (declive(x, z) > 0.8 || naCena(x, z)) continue;   // em paredão a pedra pareceria flutuar
    const margem = d > r.w + 1 && d < r.w + 14, encosta = declive(x, z) > 0.35, seco = def.cores.aridez && d > r.w + 60 && rnd() < 0.012, prado = !encosta && rnd() < 0.01;
    if (!margem && !seco && !prado && !(encosta && rnd() < 0.12)) continue;
    if (def.cumes.some(cu => Math.hypot(x - cu.x, z - cu.z) < 30)) continue;
    const tam = margem ? entre(0.6, 2.2) : entre(1.5, 5.5);
    q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd() * 3));
    m.setMatrixAt(k, m4.compose(p.set(x, y - tam * (0.12 + 0.55 * Math.min(declive(x, z), 1)), z), q, s.set(tam * entre(0.9, 1.5), tam * entre(0.5, 0.9), tam)));
    m.setColorAt(k++, c.set(def.cores.rocha[0]).offsetHSL(0, -0.03, entre(-0.1, 0.02)));
  }
  // pedras ao lado das cascatas e dos riachos que descem das montanhas
  for (const cs of TER.cascatas || []) for (let i = 2; i < cs.pts.length && k < qtd; i += 3) {
    const p = cs.pts[i], b = cs.pts[Math.min(i + 1, cs.pts.length - 1)], tl = Math.hypot(b.x - p.x, b.z - p.z) || 1, lado = rnd() < 0.5 ? -1 : 1, o = lado * entre(3.5, 7);
    const x = p.x - (b.z - p.z) / tl * o, z = p.z + (b.x - p.x) / tl * o, tam = entre(0.9, 3); if (declive(x, z) > 0.9 || naCena(x, z)) continue;
    q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd() * 3));
    m.setMatrixAt(k, m4.compose(p0.set(x, alturaTerreno(x, z) - tam * (0.2 + 0.5 * Math.min(declive(x, z), 1)), z), q, s.set(tam * entre(1, 1.5), tam * entre(0.6, 0.9), tam)));
    m.setColorAt(k++, c.set(def.cores.rocha[rnd() < 0.5 ? 0 : 1]).offsetHSL(0, -0.02, entre(-0.02, 0.08)));
  }
  // pedras grandes nas duas pontas de cada cachoeira do rio (escondem o corte seco do barranco)
  for (const g of def.rio.degraus.slice(1)) {
    if (g[2] === 'c') continue; const i0 = Math.round(g[0] * (TER.rio.length - 1));
    for (let di = -4; di <= 2; di++) for (const lado of [-1, 1]) for (let n = 0; n < 3 && k < qtd; n++) {
      const r = TER.rio[lim(i0 + di, 0, TER.rio.length - 1)], o = lado * (r.w + entre(-0.5, 6.5)), x = r.x - r.tz * o, z = r.z + r.tx * o, tam = entre(2, 4.6);
      q.setFromEuler(e.set(rnd() * 0.6, rnd() * 6, rnd() * 0.6)); m.setMatrixAt(k, m4.compose(p.set(x, mix(r.L, alturaTerreno(x, z), 0.6) - tam * 0.25, z), q, s.set(tam * 1.2, tam * entre(0.8, 1.15), tam)));
      m.setColorAt(k++, c.set(def.cores.rocha[1]).offsetHSL(0, -0.02, entre(0.02, 0.12)));
    }
  }
  // pedras redondas no meio das corredeiras (a água espuma em volta)
  for (let i = 0; i < TER.rio.length && k < qtd; i += 2) {
    const r = TER.rio[i]; if (!r.corr) continue;
    for (let n = 0; n < 2 && k < qtd; n++) {
      const o = entre(-0.85, 0.85) * r.w, x = r.x - r.tz * o, z = r.z + r.tx * o, tam = entre(0.8, 2.4);
      q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd() * 3));
      m.setMatrixAt(k, m4.compose(p.set(x, r.L - 0.6, z), q, s.set(tam * 1.3, tam * 0.8, tam)));
      m.setColorAt(k++, c.set(def.cores.rocha[1]).offsetHSL(0, -0.03, entre(-0.02, 0.06)));
    }
  }
  m.count = k; m.castShadow = true; m.receiveShadow = true; raiz.add(m);
}

// florzinha de cinco pétalas
function texturaFlor() { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d'); c.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(16 + Math.cos(k * 1.257) * 8, 16 + Math.sin(k * 1.257) * 8, 7, 5, k * 1.257, 0, TAU); c.fill(); } c.fillStyle = '#e8b93a'; c.beginPath(); c.arc(16, 16, 4, 0, TAU); c.fill(); return new THREE.CanvasTexture(cv); }
// flores: miudinhas, em touceiras, só se veem de perto
function espalharFlores(raiz, def, qtd) {
  const pos = [], cor = [], cs = def.vegetacao.flores.map(k => new THREE.Color(k));
  for (let t = 0; t < qtd * 5 && pos.length < qtd * 3; t++) {
    const x = entre(-940, 940), z = entre(-940, 940), cl = celula(x, z), r = TER.rio[TER.idx[cl]], y = alturaTerreno(x, z);
    if (TER.dist[cl] < r.w + 4 || y > def.cores.linhaArvore + 40 || declive(x, z) > 0.3) continue;
    if (0.5 + 0.5 * perlin(x / 70 + 3, z / 70 - 9) < 0.58) continue;
    const c = cs[Math.floor(rnd() * cs.length)];
    for (let k = 0; k < 6; k++) { const a = rnd() * TAU, d = rnd() * 1.5, u = x + Math.cos(a) * d, w = z + Math.sin(a) * d, b = entre(0.6, 0.95); pos.push(u, alturaTerreno(u, w) + entre(0.12, 0.3), w); cor.push(c.r * b, c.g * b, c.b * b); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.17, map: texturaFlor(), vertexColors: true, transparent: true, alphaTest: 0.2, depthWrite: false }));
  raiz.add(pts);
}

// =====================================================================
// NUVENS: muitas "bolas" de algodão num desenho só, sempre de frente
// =====================================================================
function texturaNuvem() {   // 4 flocos diferentes: borda roída por ruído, miolo cheio
  const T = 256, M = 128, cv = document.createElement('canvas'); cv.width = cv.height = T; const cx = cv.getContext('2d'), im = cx.createImageData(T, T);
  for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
    const q = (i >= M ? 1 : 0) + (j >= M ? 2 : 0), x = (i % M) / M * 2 - 1, y = (j % M) / M * 2 - 1, r = Math.hypot(x, y);
    const n = fbm(x * 1.9 + q * 11 + 3, y * 1.9 - q * 7, 5), a = suave(0.02, 0.62, (1 - r) * 1.15 + n * 0.85 * suave(0, 0.5, r) - 0.12) * suave(1, 0.8, r);
    const o = (j * T + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = lim((0.5 + n * 0.9) * 255, 0, 255); im.data[o + 3] = a * 255;
  }
  cx.putImageData(im, 0, 0); return new THREE.CanvasTexture(cv);
}
let _texNuvem = null;
function criarNuvens(raiz, def) {
  const nv = def.nuvens, lista = [];
  for (let i = 0; i < nv.qtd * 0.8; i++) {
    const baixa = rnd() < nv.baixas, x = entre(-1500, 1500), z = entre(-1500, 1500), g = rnd();
    const y = baixa ? entre(nv.altBaixa[0], nv.altBaixa[1]) : entre(nv.alt[0], nv.alt[1]) + 40;
    const larg = baixa ? entre(70, 160) : mix(70, 260, g * g), np = baixa ? 6 : Math.round(mix(7, 15, g * g));
    for (let k = 0; k < np; k++) {   // cúmulo: base reta, topo em cúpulas
      const u = rnd() * 2 - 1, v = rnd() * 2 - 1, m = 1 - Math.abs(u) * 0.75, r = (baixa ? entre(24, 42) : entre(30, 58) * mix(0.75, 1.25, g)) * (0.55 + 0.45 * m), sobe = baixa ? 0 : rnd() * m * mix(20, 75, g);
      lista.push({ x: x + u * larg * 0.62, y: y + r * 0.35 + sobe, z: z + v * larg * 0.4, s: r * 2.3, a: baixa ? 0.36 : 0.9, alt: baixa ? 0.6 : lim((sobe + r * 0.5) / 70, 0, 1), q: Math.floor(rnd() * 4) / 4 + 0.1 });
    }
  }
  _texNuvem = _texNuvem || texturaNuvem();
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...U, mapa: { value: _texNuvem }, uClara: { value: new THREE.Color(nv.luz) }, uSombra: { value: new THREE.Color(nv.sombra) } },
    vertexShader: `varying vec2 vUv, vQ; varying vec3 vMundo, vSolV; varying float vA, vAlt, vDist; uniform vec3 uSolD;
      void main(){ vQ = uv * 2. - 1.; float q = floor(instanceColor.b * 4.); vUv = uv * .5 + vec2(mod(q, 2.), floor(q / 2.)) * .5; vec4 c = instanceMatrix * vec4(0., 0., 0., 1.); vMundo = (modelMatrix * c).xyz;
        float esc = length(instanceMatrix[0].xyz); vec4 mv = viewMatrix * vec4(vMundo, 1.); vSolV = mat3(viewMatrix) * uSolD;
        mv.xy += position.xy * esc; vDist = -mv.z; vMundo.y += position.y * esc; vA = instanceColor.r; vAlt = instanceColor.g; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D mapa; uniform vec3 uClara, uSombra; varying vec2 vUv, vQ; varying vec3 vMundo, vSolV; varying float vA, vAlt, vDist;
      ${GLSL_RUIDO}${GLSL_NEVOA}
      void main(){ vec4 t = texture2D(mapa, vUv); float a = t.a * vA * smoothstep(14., 110., vDist) * (1. - smoothstep(uFogLonge * .9, uFogLonge * 1.5, vDist)); if (a < .006) discard;
        // cada floco é iluminado como uma bolinha; contra o sol a borda brilha
        vec3 n = normalize(vec3(vQ + (t.r - .5) * 1.1, .75)); float l = smoothstep(-.55, .95, dot(n, vSolV) + (vAlt - .5) * .55);
        vec3 c = mix(uSombra * vec3(.78, .84, .93), uClara * 1.08, l);
        float s = max(dot(normalize(vMundo - cameraPosition), uSolD), 0.); c += uSolC * pow(s, 10.) * (1. - t.a * .8) * .7;
        c = nevoaLonge(c, vMundo); gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
  }), lista.length);
  const m4 = new THREE.Matrix4(), cc = new THREE.Color();
  im.setColorAt(0, cc); im.frustumCulled = false; im.renderOrder = 3; raiz.add(im);
  im.userData.vel = nv.vento;
  im.userData.ordenar = cam => {   // de trás para a frente, para as nuvens se cobrirem certo
    for (const o of lista) o.d = (o.x + im.position.x - cam.x) ** 2 + (o.y - cam.y) ** 2 + (o.z - cam.z) ** 2;
    lista.sort((a, b) => b.d - a.d);
    lista.forEach((o, i) => { im.setMatrixAt(i, m4.makeScale(o.s, o.s, o.s).setPosition(o.x, o.y, o.z)); im.setColorAt(i, cc.setRGB(o.a, o.alt, o.q)); });
    im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true;
  };
  im.userData.ordenar(new THREE.Vector3());
  return im;
}

// =====================================================================
// PÁSSAROS: bandos pequenos que circulam devagar
// =====================================================================
function criarPassaros(raiz, def) {
  const asa = (lado, l) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.45, 0, 0, 0.5, l * lado, 0, 0.15], 3)); return g; };
  const gE = asa(-1, 1.7), gD = asa(1, 1.7), gAE = asa(-1, 2.8), gAD = asa(1, 2.8);
  const mat = new THREE.MeshBasicMaterial({ color: def.passaros.cor, side: THREE.DoubleSide });
  const matA = new THREE.MeshBasicMaterial({ color: def.passaros.aguia || '#d8b894', side: THREE.DoubleSide });
  const novaAve = (esc, grande) => {
    const ave = new THREE.Group(), e = new THREE.Mesh(grande ? gAE : gE, grande ? matA : mat), d = new THREE.Mesh(grande ? gAD : gD, grande ? matA : mat);
    ave.add(e, d); ave.scale.setScalar(esc); ave.userData = { o: new THREE.Vector3(), f: entre(2.6, 3.6), fase: rnd() * TAU, e, d }; return ave;
  };
  const bater = (a, t, forca = 0.6) => { const u = a.userData, b = Math.sin(t * u.f + u.fase); u.e.rotation.z = -b * forca; u.d.rotation.z = b * forca; };
  const rio = TER.rio, bandos = [], rasantes = [], aguias = [];
  // bandos que circulam devagar (os do vale e mais alguns sobre o rio)
  const defs = def.passaros.bandos.slice();
  for (let k = 0; k < 1; k++) { const r = rio[Math.floor(entre(0.2, 0.8) * rio.length)]; defs.push([r.x, r.L + entre(55, 110), r.z, entre(70, 130)]); }
  for (const [x, y, z, raio] of defs) {
    const g = new THREE.Group(), aves = [];
    for (let i = 0; i < 5; i++) { const a = novaAve(entre(1.6, 2.2)); a.userData.o.set(entre(-16, 16), entre(-5, 5), entre(-16, 16)); g.add(a); aves.push(a); }
    raiz.add(g); bandos.push({ g, aves, x, y, z, raio, a: rnd() * TAU, v: entre(0.04, 0.08) * (rnd() < 0.5 ? -1 : 1) });
  }
  // andorinhas: sobem e descem o rio, rente à água
  for (let k = 0; k < 2; k++) {
    const g = new THREE.Group(), aves = [];
    for (let i = 0; i < 3; i++) { const a = novaAve(entre(0.8, 1.1)); a.userData.f = entre(6, 8); a.userData.o.set(entre(-5, 5), entre(-1.5, 1.5), entre(-6, 6)); g.add(a); aves.push(a); }
    raiz.add(g); rasantes.push({ g, aves, i: entre(0.05, 0.95) * (rio.length - 1), v: entre(13, 19), dir: rnd() < 0.5 ? -1 : 1, fase: rnd() * TAU });
  }
  // águias: planam em círculos largos sobre as encostas, quase sem bater asa
  // (as águias são postas depois, girando dentro das espirais de vento do caminho)
  // de vez em quando um bando vem voar ao lado do planador
  const comp = { g: new THREE.Group(), aves: [], espera: entre(30, 50), t: -1, lado: 1 };
  for (let i = 0; i < 5; i++) { const a = novaAve(entre(1.3, 1.7)); a.userData.o.set((i % 2 ? 1 : -1) * Math.ceil(i / 2) * 3.2, entre(-1, 1), -Math.ceil(i / 2) * 3.4); comp.g.add(a); comp.aves.push(a); }
  comp.g.visible = false; raiz.add(comp.g);
  const fr = new THREE.Vector3(), di = new THREE.Vector3();
  return {
    // duas águias girando em cada espiral de vento: mostram onde o ar sobe
    nasTermicas(lista) {
      for (const T of lista) for (let k = 0; k < 1; k++) {
        const a = novaAve(entre(2.3, 2.8), true); raiz.add(a);
        aguias.push({ a, x: T.x, z: T.z, y: mix(T.base, T.topo, 0.35 + k * 0.3), raio: T.r * entre(0.35, 0.55), ang: rnd() * TAU, v: 0.22 * (k ? 1 : 1.15) });
      }
    },
    atualizar(dt, t, plan, voando) {
      for (const b of bandos) {
        b.a += b.v * dt;
        b.g.position.set(b.x + Math.cos(b.a) * b.raio, b.y + Math.sin(t * 0.3 + b.x) * 6, b.z + Math.sin(b.a) * b.raio);
        b.g.rotation.y = b.v > 0 ? -b.a : Math.PI - b.a;
        for (const a of b.aves) { const u = a.userData; a.position.set(u.o.x + Math.sin(t * 0.4 + u.fase) * 3, u.o.y + Math.sin(t * 0.7 + u.fase) * 1.5, u.o.z); bater(a, t); }
      }
      for (const r of rasantes) {
        r.i += r.dir * r.v * dt / 4;
        if (r.i < 2 || r.i > rio.length - 3) { r.dir *= -1; r.i = lim(r.i, 2, rio.length - 3); }
        const p = rio[Math.floor(r.i)], s = Math.sin(t * 0.9 + r.fase), o = s * p.w * 0.6;
        r.g.position.set(p.x - p.tz * o, p.L + 4 + 2.5 * Math.sin(t * 1.3 + r.fase), p.z + p.tx * o);
        r.g.rotation.y = Math.atan2(p.tx * r.dir, p.tz * r.dir) + Math.cos(t * 0.9 + r.fase) * 0.5 * r.dir;
        for (const a of r.aves) { const u = a.userData; a.position.set(u.o.x + Math.sin(t * 2 + u.fase) * 1.5, u.o.y, u.o.z); bater(a, t, 0.8); }
      }
      for (const g of aguias) {
        g.ang += g.v * dt;
        g.a.position.set(g.x + Math.cos(g.ang) * g.raio, g.y + Math.sin(t * 0.2 + g.x) * 8, g.z + Math.sin(g.ang) * g.raio);
        g.a.rotation.set(0, g.v > 0 ? -g.ang : Math.PI - g.ang, 0); g.a.rotateZ(g.v > 0 ? 0.32 : -0.32);
        const u = g.a.userData, b = Math.sin(t * 0.8 + u.fase) * 0.08 + 0.12; u.e.rotation.z = -b; u.d.rotation.z = b;
      }
      // bando companheiro: chega por trás, voa junto um pouco e vai embora subindo
      if (comp.t < 0) {
        if (voando) comp.espera -= dt;
        if (comp.espera <= 0 && voando && plan.v > 6) { comp.t = 0; comp.lado = rnd() < 0.5 ? -1 : 1; comp.g.visible = true; }
      }
      if (comp.t >= 0) {
        comp.t += dt; const T = comp.t;
        fr.set(plan.vel.x, 0, plan.vel.z); if (fr.lengthSq() < 0.01) fr.set(0, 0, 1); fr.normalize();
        di.set(fr.z, 0, -fr.x).multiplyScalar(comp.lado);
        const chega = suave(0, 5, T), sai = suave(13, 20, T);
        const tras = mix(-45, 2, chega) + sai * 25, lado = mix(30, 16, chega) + sai * 50, cima = mix(10, 3, chega) + sai * 30;
        comp.g.position.copy(plan.pos).addScaledVector(fr, tras).addScaledVector(di, lado); comp.g.position.y += cima;
        comp.g.rotation.y = Math.atan2(fr.x, fr.z) + comp.lado * -sai * 0.6;
        for (const a of comp.aves) { const u = a.userData; a.position.set(u.o.x, u.o.y + Math.sin(t * 0.8 + u.fase) * 0.8, u.o.z); bater(a, t); }
        if (T > 21) { comp.t = -1; comp.g.visible = false; comp.espera = entre(70, 120); }
      }
    },
  };
}

// libera memória de tudo que estava num voo
const _aposentados = [];   // materiais do vale anterior: só saem depois do primeiro quadro do novo, que aproveita os mesmos efeitos já prontos
function soltarAposentados() { while (_aposentados.length) _aposentados.pop().dispose(); }
function descartar(obj) {
  obj.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map && m.map !== _texBrilho && !m.map.userData.fixa) m.map.dispose(); if (!Object.values(_matArv).includes(m)) _aposentados.push(m); });
  });
}

// textura redonda e macia para partículas
let _texBrilho = null;
function texturaBrilho() {
  if (_texBrilho) return _texBrilho;
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; const cx = cv.getContext('2d');
  const gr = cx.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 32, 32);
  return (_texBrilho = new THREE.CanvasTexture(cv));
}
