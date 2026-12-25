/* =====================================================================
   CAPIM — folhas e flores de verdade em volta da câmera, só quando ela
   está perto do chão. Os tufos moram numa grade presa ao mundo: conforme
   a câmera anda, os de trás reaparecem à frente, sempre no mesmo lugar.
   A cor é a mesma conta do chão, para o capim sumir nele sem emenda.
   ===================================================================== */
const CAMPO = { esc: 2, x0: -400, z0: -1560, w: 400, h: 1425 };
function texturaCampo() {   // r = altura do chão desenhado · g = quanto capim cabe ali
  const { w, h, esc, x0, z0 } = CAMPO, d = new Float32Array(w * h * 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i * esc, z = z0 + j * esc, y = alturaMalha(x, z), o = (j * w + i) * 2, s = x >= RX(z) ? 1 : -1, p = perfil(s, z), u = s * (x - VX(z)); d[o] = y; if (u > p.pU - 4 && u < p.tU + 1.5 || u > p.tU + 130) continue;
    const r = Math.abs(x - RX(z)), margem = u < p.pU ? suave(LARG_RIO(z) + 5, LARG_RIO(z) + 10, r) * suave(0.35, 1.2, y - (NIVEL(z) - 0.4)) : 1, trilho = z < TUNEL[0] && z > TUNEL[1] && u < p.pU ? suave(4.2, 5.4, Math.abs(x - TRILHO.x(z)) / Math.sqrt(1 + TRILHO.inc(z) ** 2)) : 1;
    d[o + 1] = margem * trilho * (1 - Math.max(0, -seixoEm(p, u))) * (1 - 0.72 * lePint(x, z, 1));
  }
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const o = (j * w + i) * 2, a = Math.hypot(d[o + 2] - d[o - 2], d[o + 2 * w] - d[o - 2 * w]) / (4 * esc); if (a > 0.95) d[o + 1] = 0; }   // barranco não tem capim
  const t = new THREE.DataTexture(d, w, h, THREE.RGFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}
const GLSL_CAMPO = `
uniform sampler2D uCampo, uRuido, uPint; uniform vec4 uPintO; uniform float uTempo;
vec2 campo(vec2 p){ vec2 q = (p - vec2(${CAMPO.x0}., ${CAMPO.z0}.)) / ${CAMPO.esc}.; ivec2 i = ivec2(floor(q)); if (i.x < 0 || i.y < 0 || i.x > ${CAMPO.w - 2} || i.y > ${CAMPO.h - 2}) return vec2(0.); vec2 f = fract(q);
  return mix(mix(texelFetch(uCampo, i, 0).rg, texelFetch(uCampo, i + ivec2(1, 0), 0).rg, f.x), mix(texelFetch(uCampo, i + ivec2(0, 1), 0).rg, texelFetch(uCampo, i + ivec2(1, 1), 0).rg, f.x), f.y); }
float hc(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 corChao(vec2 p, float y){ vec4 c0 = textureLod(uRuido, p * .0011, 0.), c1 = textureLod(uRuido, p * .0061, 0.), c2 = textureLod(uRuido, p * .034 + .3, 0.); float man = c1.b * .6 + c0.b * .55 + (c2.b - .5) * .25;
  vec3 c = mix(vec3(.058, .128, .016), vec3(.150, .235, .030), smoothstep(.38, .82, man)); c = mix(c, vec3(.235, .245, .055), smoothstep(.62, .95, c0.a * .55 + c1.a * .4 + (c2.b - .5) * .3) * .45); return c; }
vec2 vento(vec2 p){ float r = textureLod(uRuido, p * .012 + vec2(uTempo * .035, uTempo * -.05), 0.).b, g = textureLod(uRuido, p * .05 + uTempo * .06, 0.).b; return vec2(-.35, .9) * (r * 1.5 - .45 + g * .4) + .10 * vec2(sin(uTempo * 3.1 + p.x * 2.), cos(uTempo * 2.7 + p.y * 2.3)); }`;
// g: forma do tufo (aP = folha: x lado, y altura 0..1, z = direção; aK = [raio, giro, tamanho]); passo da grade, n células, alcance
function camadaCapim(raiz, campo, { flor, n, passo, raio0, raio, folhas, segs, larg, alt }) {
  const P = [], K = [], I = []; semear(flor ? 71 : 17);
  const folha = (r, a, gi, t) => { const o = P.length / 3; for (let s = 0; s <= segs; s++) { const y = s / segs; if (s === segs) { P.push(0, y, 0); K.push(r, a, gi, t); } else for (const l of [-1, 1]) { P.push(l * (1 - y * 0.55), y, 0); K.push(r, a, gi, t); } } for (let s = 0; s < segs; s++) { const b = o + s * 2; s === segs - 1 ? I.push(b, b + 1, b + 2) : I.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } };
  if (!flor) for (let k = 0; k < folhas; k++) folha(Math.sqrt(rnd()) * passo * 0.75, rnd() * TAU, rnd() * TAU, entre(0.6, 1.15));
  else for (let k = 0; k < folhas; k++) {   // haste e corola: P.z = 1 marca pétala, 2 o miolo
    const r = Math.sqrt(rnd()) * passo * 0.8, a = rnd() * TAU, t = entre(0.7, 1.1), gi = rnd() * TAU; let o = P.length / 3; for (const [x, y] of [[-1, 0], [1, 0], [0, 1]]) { P.push(x * 0.4, y, 0); K.push(r, a, gi, t); } I.push(o, o + 1, o + 2);
    for (let q = 0; q < 6; q++) { o = P.length / 3; const g = q / 6 * TAU; for (const [e, rr] of [[0, 0.12], [-0.42, 0.85], [0.42, 0.85]]) { P.push(Math.cos(g + e) * rr, Math.sin(g + e) * rr, 1); K.push(r, a, gi, t); } I.push(o, o + 1, o + 2); }
    for (let q = 0; q < 3; q++) { o = P.length / 3; for (const g of [0, 1]) { P.push(Math.cos((q + g) / 3 * TAU) * 0.34, Math.sin((q + g) / 3 * TAU) * 0.34, 2); K.push(r, a, gi, t); } P.push(0, 0, 2); K.push(r, a, gi, t); I.push(o, o + 1, o + 2); }
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I);
  const c = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (Math.hypot(i - n / 2, j - n / 2) < n / 2) c.push(i - n / 2, j - n / 2); g.setAttribute('aCel', new THREE.InstancedBufferAttribute(new Float32Array(c), 2)); g.instanceCount = c.length / 2;
  const uC = { value: new THREE.Vector2() }, m = comNeblina(new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide })), antes = m.onBeforeCompile; m.customProgramCacheKey = () => 'capim' + [flor, passo, raio0, raio, larg, alt].join();
  m.onBeforeCompile = sh => {
    antes(sh); Object.assign(sh.uniforms, { uCampo: { value: campo }, uCentro: uC });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aK; attribute vec2 aCel; uniform vec2 uCentro; varying vec3 vCor; ${GLSL_CAMPO}`).replace('#include <begin_vertex>', `
      vec2 cel = uCentro + aCel, h2 = vec2(hc(cel), hc(cel + 71.3)); vec2 b = (cel + h2) * ${passo.toFixed(3)}; float gr = h2.x * 6.2832, ca = cos(aK.y + gr), sa = sin(aK.y + gr); vec2 pe = b + vec2(ca, sa) * aK.x; vec2 cp = campo(pe); float dist = distance(b, cameraPosition.xz), h3 = hc(cel + 13.7);
      vec4 pin = textureLod(uPint, (pe - uPintO.xy) * uPintO.zw, 0.); float manF = smoothstep(.50, .72, textureLod(uRuido, pe * .0137 + .21, 0.).b), tp = textureLod(uRuido, pe * .0043 + .6, 0.).b; vec2 ve = vento(pe); vec3 transformed;
      float vivo = step(h3 * .85 + .1, cp.y) * step(pin.r, .22 + h3 * .3) * smoothstep(${raio.toFixed(1)}, ${(raio * 0.72).toFixed(1)}, dist + h3 * 3.) * ${raio0 ? `smoothstep(${(raio0 * 0.6).toFixed(1)}, ${raio0.toFixed(1)}, dist)` : '1.'};
      ${flor ? `vivo *= step(h2.y * .95, manF * .95 + .04) * step(pin.g, .4) * step(cp.x, 420.); float alt = ${alt.toFixed(2)} * aK.w * (.75 + .5 * h3) * min(vivo * 1.5, 1.), R = (.030 + .022 * h2.x) * (1. + dist * .055) * vivo; vec2 dob = ve * alt * .45; vec3 topo = vec3(pe.x + dob.x, cp.x + alt, pe.y + dob.y);
      vec3 qual = tp > .64 ? mix(vec3(.34, .16, .55), vec3(.10, .16, .62), step(.55, h3)) : tp > .46 ? vec3(.85, .62, .03) : vec3(.88, .87, .82); if (fract(h3 * 17.) > .82) qual = vec3(.80, .22, .34); if (fract(h3 * 29.) > .8) qual = vec3(.88, .87, .82);
      if (position.z < .5) { vec2 lado = vec2(cos(aK.z), sin(aK.z)); transformed = vec3(pe.x, cp.x - .02, pe.y); transformed = mix(transformed, topo, position.y); transformed.xz += lado * position.x * .009 * vivo; vCor = vec3(.09, .17, .03); }
      else { vec3 n = normalize(vec3(ve.x * .5 + (h2.x - .5) * .9, 1., ve.y * .5 + .35)), ex = normalize(cross(n, vec3(.3, 0., 1.))), ey = cross(ex, n); float cz = position.z > 1.5 ? .15 : 0.; transformed = topo + (ex * position.x + ey * position.y + n * (cz + dot(position.xy, position.xy) * .25 * step(position.z, 1.5))) * R; vCor = position.z > 1.5 ? (qual.r > .8 && qual.b < .1 ? vec3(.55, .30, .01) : vec3(.80, .52, .03)) : qual * (.75 + .3 * length(position.xy)); }`
      : `float alt = ${alt.toFixed(2)} * aK.w * (.55 + .75 * h3) * (.75 + .5 * textureLod(uRuido, pe * .034 + .3, 0.).b) * mix(1., .38, pin.g) * min(vivo * 1.4, 1.) * smoothstep(.05, .7, cp.y); float cv = position.y * position.y; vec2 lado = vec2(cos(aK.z + gr), sin(aK.z + gr)), cai = vec2(-lado.y, lado.x) * (.25 + .35 * h2.y) + ve * .55;
      transformed = vec3(pe.x, cp.x - .03, pe.y); transformed.y += alt * (position.y - .28 * cv * length(cai)); transformed.xz += cai * alt * cv + lado * position.x * ${larg.toFixed(3)} * (.4 + .6 * min(vivo * 2., 1.)) * step(.01, vivo);
      vec3 cc = corChao(pe, cp.x); vCor = cc * mix(.50, 1.38, position.y) * (.86 + .28 * hc(cel + aK.xy)) ; vCor = mix(vCor, vec3(.27, .27, .07) * (.6 + .6 * position.y), step(.86, hc(cel * 1.7 + aK.yz)) * .55); vCor += vec3(.05, .07, .015) * max(ve.y, 0.) * position.y;`}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCor;').replace('#include <color_fragment>', 'diffuseColor.rgb = vCor;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);')
      .replace('reflectedLight.directDiffuse *= mix(.34, 1., lv.g);', `reflectedLight.directDiffuse *= mix(.34, 1., lv.g);
        #if NUM_DIR_LIGHTS > 0
          float tras = pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.), 2.); reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * tras * .16 * lv.g;
        #endif`);
  };
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.renderOrder = 4.5; raiz.add(o); return { o, passo, avanco: raio * 0.62, raio, uC };
}
function criarCapim(raiz) {
  const c = texturaCampo(), t = ehToque, L = [
    camadaCapim(raiz, c, { n: t ? 58 : 92, passo: 0.36, raio0: 0, raio: t ? 11 : 17, folhas: t ? 8 : 13, segs: 2, larg: 0.0085, alt: 0.36 }),
    camadaCapim(raiz, c, { n: t ? 70 : 112, passo: 0.95, raio0: t ? 9.5 : 15, raio: t ? 34 : 54, folhas: t ? 6 : 10, segs: 1, larg: 0.036, alt: 0.46 }),
    camadaCapim(raiz, c, { flor: true, n: t ? 52 : 84, passo: 0.68, raio: t ? 18 : 28, folhas: 3, segs: 1, larg: 0, alt: 0.46 }) ], f = new THREE.Vector3();
  return { passar(cam) {
    const h = cam.position.y - piso(cam.position.x, cam.position.z), perto = h < 34 && Math.abs(cam.position.x) < 420; cam.getWorldDirection(f); const l = Math.hypot(f.x, f.z) || 1, k = Math.min(l * 1.4, 1);
    for (const g of L) { g.o.visible = perto && h < g.raio * 0.9; if (g.o.visible) g.uC.value.set(Math.round((cam.position.x + f.x / l * g.avanco * k) / g.passo), Math.round((cam.position.z + f.z / l * g.avanco * k) / g.passo)); }
  } };
}
