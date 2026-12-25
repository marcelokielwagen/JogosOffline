/* =====================================================================
   AR E MATERIAIS — luz, céu, perspectiva do ar, névoa do fundo do vale,
   chão/rocha/neve pintados ponto a ponto, rio e nuvens.
   ===================================================================== */
const U = {
  uTempo: { value: 0 }, uRuido: { value: texturaRuido() }, uLuz: { value: null }, uLuzO: { value: new THREE.Vector2() }, uLuzT: { value: new THREE.Vector2(1, 1) },
  uSolD: { value: new THREE.Vector3(-0.44, 0.66, 0.6).normalize() }, uSolC: { value: new THREE.Color('#fff0d8') },
  uCTopo: { value: new THREE.Color('#2f74c4') }, uCHoriz: { value: new THREE.Color('#bcd8ee') }, uArLonge: { value: new THREE.Color('#a3c4e2') }, uNevCor: { value: new THREE.Color('#e4edf3') },
  uArDist: { value: 11500 }, uNevForca: { value: 0.5 }, uParC: { value: null }, uParN: { value: null }, uQueda: { value: new THREE.Vector4() }, uPint: { value: null }, uPintO: { value: new THREE.Vector4() },   // poço da cachoeira (x, y, z) e altura da borda
};
U.uRuido.value.userData.fixa = true;
const GLSL_RUIDO = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), u.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), u.x), u.y); }`;
// ar: o longe azula devagar (escala gigante), a névoa da manhã mora no fundo do vale, e contra o sol tudo clareia
const GLSL_AR = `
uniform float uTempo, uArDist, uNevForca; uniform vec3 uArLonge, uNevCor, uSolD, uSolC;
vec3 comAr(vec3 c, vec3 pm){
  vec3 v = pm - cameraPosition; float d = length(v), s = max(dot(v / d, uSolD), 0.);
  float dens = mix(1.15, .5, smoothstep(0., 1500., max(pm.y, cameraPosition.y)));
  vec3 f = 1. - exp(-pow(d / uArDist, 1.12) * dens * vec3(.8, 1.05, 1.5));
  c = c * (1. - f) + mix(uArLonge, uSolC * 1.1, pow(s, 5.) * .55) * f;
  float piso = 34. - pm.z * .0165, baixo = exp(-max(pm.y - piso, 0.) / 58.), ond = .35 + .9 * vnoise(pm.xz * .0032 + vec2(uTempo * .010, uTempo * .006));
  return mix(c, uNevCor * (.82 + .3 * s), baixo * ond * smoothstep(500., 3000., d) * uNevForca);
}`;
const GLSL_LUZ = `uniform sampler2D uRuido, uLuz; uniform vec2 uLuzO, uLuzT;
vec4 luzVale(vec2 p){ vec2 t = (p - uLuzO) / uLuzT, b = step(abs(t - .5), vec2(.498)); return mix(vec4(0., 1., 1., 0.), textureLod(uLuz, t, 0.), b.x * b.y); }`;
const GLSL_CEU = `uniform vec3 uCTopo, uCHoriz;
vec3 ceuCor(vec3 d, float cirros){
  float h = max(d.y, 0.), s = max(dot(d, uSolD), 0.);
  vec3 c = mix(uCHoriz, uCTopo, 1. - exp(-h * 3.4)); c *= mix(1., .72, smoothstep(.35, 1., h));
  c += uSolC * (pow(s, 7.) * .16 + pow(s, 60.) * .22) ; 
  if (cirros > 0. && d.y > .01) {
    vec2 p = d.xz / (d.y + .2); float a = texture2D(uRuido, p * vec2(.07, .13) + uTempo * .0004).b, b = texture2D(uRuido, p * vec2(.27, .6) + a * .35 - uTempo * .0007).b;
    c = mix(c, vec3(.95, .97, 1.), smoothstep(.5, .86, a * .66 + b * .42) * smoothstep(.04, .3, d.y) * cirros);
  }
  return c;
}`;

// luz e ar em qualquer material Lambert (árvores, gente, parapente)
function comNeblina(mat, op = {}) {
  mat.customProgramCacheKey = () => 'alpes' + JSON.stringify([op.variar]);
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;').replace('#include <project_vertex>', `#include <project_vertex>
        vec4 pmw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          pmw = instanceMatrix * pmw;
        #endif
        vMundo = (modelMatrix * pmw).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;' + GLSL_RUIDO + GLSL_AR + GLSL_LUZ)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb = comAr(gl_FragColor.rgb, vMundo);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec4 lv = luzVale(vMundo.xz);
        reflectedLight.directDiffuse *= mix(.34, 1., lv.g);
        reflectedLight.indirectDiffuse *= mix(.45, 1., lv.b) * mix(vec3(.86, .97, 1.14), vec3(1.), lv.g);`);
    if (op.variar) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= .8 + .4 * texture2D(uRuido, vMundo.xz * .011 + vMundo.y * .007).b;');
  };
  return mat;
}

// ---------- chão, paredão e neve ----------
function materialVale() {
  const m = new THREE.MeshLambertMaterial({ color: '#fff' }); m.customProgramCacheKey = () => 'vale';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, TX);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aVale; varying vec4 vVale; varying vec3 vMundo, vNM;').replace('#include <project_vertex>', '#include <project_vertex>\n vMundo = (modelMatrix * vec4(transformed, 1.)).xyz; vVale = aVale; vNM = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vVale; varying vec3 vMundo, vNM; uniform sampler2D uParC, uParN, uPint; uniform vec4 uQueda, uPintO; vec3 nDet; float molh; float cavR;
      ${GLSL_RUIDO}${GLSL_AR}${GLSL_LUZ}${GLSL_FOTO}
      // projeção pelos dois lados em pé, com derivadas próprias (sem risco na emenda)
      vec2 w2, ux, uz, dxx, dxy, dzx, dzy;
      #define P2(T, e, o) (textureGrad(T, ux * (e) + (o), dxx * (e), dxy * (e)) * w2.x + textureGrad(T, uz * (e) + (o), dzx * (e), dzy * (e)) * w2.y)`)
    .replace('#include <color_fragment>', `
      vec3 pm = vMundo, nm = normalize(vNM), gx = dFdx(pm), gy = dFdy(pm); float dc = distance(pm, cameraPosition);
      vec4 c0 = texture2D(uRuido, pm.xz * .0011), c1 = texture2D(uRuido, pm.xz * .0061), c2 = texture2D(uRuido, pm.xz * .034 + .3), c3 = texture2D(uRuido, pm.xz * .21);
      w2 = pow(abs(nm.xz) + .001, vec2(9.)); w2 /= w2.x + w2.y; float torto = (c0.b - .5) * 26.;
      ux = vec2(pm.z, pm.y + torto); uz = vec2(pm.x, pm.y + torto); dxx = vec2(gx.z, gx.y); dxy = vec2(gy.z, gy.y); dzx = vec2(gx.x, gx.y); dzy = vec2(gy.x, gy.y);
      // --- quanto é pedra: inclinação + irregularidade; no paredão, prateleiras ganham capim ---
      float borda = (c2.b - .5) * .22 + (c3.b - .5) * .10;
      float ped = 1. - smoothstep(.56, .68, nm.y + borda - vVale.x * .06);
      vec3 cor = vec3(0.), nR = vec3(0.); cavR = 1.;
      if (ped > .01) {
        float per = 1. - smoothstep(60., 420., dc); vec4 lent = texture2D(uRuido, vec2(pm.z + pm.x, pm.y * .55) * .00135);
        vec4 a = P2(uParC, 1. / 240., 0.), b = P2(uParC, 1. / 91., vec2(.37, .61)); vec4 na = P2(uParN, 1. / 240., 0.), nb = P2(uParN, 1. / 91., vec2(.37, .61));
        vec3 roc = a.rgb * mix(vec3(1.), b.rgb / .30, .36); cavR = mix(1., na.b * 2., .55) * mix(1., nb.b * 2., .35);
        vec2 n2 = (na.xy - .5) * 1.7 + (nb.xy - .5) * 1.0;
        if (per > .01) { vec4 d = P2(uParC, 1. / 24., vec2(.71, .13)), nd = P2(uParN, 1. / 24., vec2(.71, .13)); roc *= mix(vec3(1.), d.rgb / .30, .42 * per); n2 += (nd.xy - .5) * 1.0 * per; cavR *= mix(1., nd.b * 2., .35 * per); }
        roc *= mix(vec3(.86, .92, 1.0), vec3(1.12, 1.07, .97), smoothstep(.3, .72, lent.b)) * (.82 + .36 * lent.a);
        // musgo e capim miúdo nas pequenas saliências
        float musgo = smoothstep(.62, .80, c2.b * .5 + na.b * .55 + nm.y * .55) * (1. - smoothstep(1000., 1350., pm.y)); roc = mix(roc, vec3(.085, .115, .035), musgo * .75);
        roc = mix(vec3(dot(roc, vec3(.3, .5, .2))), roc, .62); cor = roc * 1.02; nR = vec3(-n2.x * w2.y, 0., -n2.x * w2.x) * sign(1.) + vec3(0., n2.y, 0.);
      }
      vec3 nG = vec3(0.);
      if (ped < .99) {
        // --- capim: manchas de pasto, partes ceifadas, trilhas de gado; foto de campo só de perto ---
        float pt = 1. - smoothstep(25., 260., dc); vec3 f1 = foto(0, pm.xz * .16), f2 = foto(0, pm.zx * .031 + .37);
        float man = c1.b * .6 + c0.b * .55 + (c2.b - .5) * .25;
        vec3 cap = mix(vec3(.058, .128, .016), vec3(.150, .235, .030), smoothstep(.38, .82, man)); cap = mix(cap, vec3(.235, .245, .055), smoothstep(.62, .95, c0.a * .55 + c1.a * .4 + (c2.b - .5) * .3) * .45);
        cap = mix(cap, vec3(.16, .155, .062), smoothstep(560., 1000., pm.y + c1.b * 200.) * .75);
        cap *= mix(1., dot(f1, vec3(.33)), pt * .75) * mix(1., dot(f2, vec3(.33)), .42) * (.84 + .32 * c3.b);
        // --- flores vistas do alto: manchas salpicadas de branco, amarelo e lilás ---
        vec4 pin = texture2D(uPint, (pm.xz - uPintO.xy) * uPintO.zw) * step(max(abs((pm.x - uPintO.x) * uPintO.z - .5), abs((pm.z - uPintO.y) * uPintO.w - .5)), .5);
        { float fl = smoothstep(.50, .72, texture2D(uRuido, pm.xz * .0137 + .21).b) * (1. - pin.g) * smoothstep(620., 420., pm.y), tp = texture2D(uRuido, pm.xz * .0043 + .6).b, gr = mix(.32, smoothstep(.62, .80, texture2D(uRuido, pm.xz * .55).b), smoothstep(420., 60., dc));
          vec3 cf = mix(vec3(.62, .60, .50), vec3(.60, .47, .03), smoothstep(.42, .50, tp)); cf = mix(cf, vec3(.30, .17, .42), smoothstep(.60, .68, tp)); cap = mix(cap, cf, fl * gr * .42 * smoothstep(12., 60., dc)); }
        // --- campo ceifado: mais claro, com as faixas da máquina ---
        { float fx = smoothstep(-.35, .35, sin((pm.x * .8 + pm.z * .6) * .78)); cap = mix(cap, vec3(.185, .265, .045) * (.88 + .24 * fx) * mix(1., dot(f1, vec3(.33)), pt * .5), smoothstep(.35, .65, pin.g + (c3.b - .5) * .3) * .8); }
        cap = mix(cap, vec3(.045, .050, .020) * mix(vec3(1.), foto(5, pm.xz * .11), pt), clamp(vVale.w, 0., 1.) * .72);
        // cascalho no pé do paredão e na beira do rio
        float cas = smoothstep(.70, .60, nm.y + borda) * .7; cap = mix(cap, vec3(.27, .255, .225) * foto(2, pm.xz * .12), cas);
        float beiraRio = smoothstep(1.0, -.3, pm.y - (34. - pm.z * .0165) + (c3.b - .5) * .6 + (c2.b - .5) * 1.0 + .25); beiraRio = max(beiraRio, smoothstep(.15, .75, -vVale.w + (c2.b - .5) * .9 + (c3.b - .5) * .4)); cap = mix(cap, vec3(.30, .29, .265) * mix(vec3(1.), foto(2, pm.xz * .21), .85) * mix(1., .5, smoothstep(-.5, -1.2, pm.y - (34. - pm.z * .0165))), beiraRio);
        // --- estrada de terra clara e trilhas pisadas, com a beirada irregular ---
        { float te = smoothstep(.34, .62, pin.r + (c3.b - .5) * .55 + (c2.b - .5) * .2), pe_ = smoothstep(.05, .4, pin.r + (c3.b - .5) * .3) * .5; vec3 tr = mix(vec3(.36, .315, .245), vec3(.43, .40, .35), c2.b) * mix(vec3(1.), foto(3, pm.xz * .37) * .5 + foto(2, pm.xz * .45) * .5, pt * .8);
          cap = mix(cap, cap * vec3(1.05, .9, .7), pe_); cap = mix(cap, tr * .82, te * .92); }
        cor = mix(cap, cor, ped); nG = vec3(-(c2.x - .5) * .42 - (c3.x - .5) * .5 * pt, 0., -(c2.y - .5) * .42 - (c3.y - .5) * .5 * pt);
      }
      // --- molhado: a pedra atrás da queda e o chão em volta do poço escurecem e brilham ---
      { float h = clamp((pm.y - uQueda.y) / (uQueda.w - uQueda.y), 0., 1.1), larg = mix(40., 9., pow(h, .55)) * (.75 + .6 * c2.b), dq = abs(pm.z - uQueda.z);
        molh = smoothstep(larg * 1.5, larg * .55, dq) * smoothstep(75., 45., abs(pm.x - uQueda.x - 8.)) * step(pm.y, uQueda.w + 1.); molh = max(molh, smoothstep(46., 22., distance(pm, uQueda.xyz)));
        cor *= mix(vec3(1.), vec3(.40, .42, .42), molh * ped); cor *= mix(1., .58, molh * (1. - ped)); cor = mix(cor, vec3(.035, .075, .018), molh * smoothstep(.50, .72, c3.b * .5 + c2.b * .5) * .5); }
      // --- neve: agarra no que é deitado, acima de uma linha irregular ---
      float nev = smoothstep(-60., 90., pm.y - 1010. + (c1.b - .5) * 420. + (c2.b - .5) * 160. + nm.z * -90.) * smoothstep(.40, .60, nm.y + (c2.b - .5) * .30 + (c3.b - .5) * .1 + smoothstep(1300., 2100., pm.y) * .16);
      cor = mix(cor, vec3(.80, .85, .92), nev); cavR = mix(cavR, 1., nev);
      diffuseColor.rgb = cor; nDet = mix(nG, nR, ped) * (1. - nev * .75);`)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(normal + mat3(viewMatrix) * nDet);')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directDiffuse *= vVale.y * mix(1., clamp(cavR, .5, 1.25), .7);
      reflectedLight.indirectDiffuse *= mix(.55, 1.12, vVale.z) * clamp(cavR, .45, 1.3) * mix(vec3(.92, .99, 1.10), vec3(1.), vVale.y * .7) * (1. - .35 * clamp(vVale.w, 0., 1.));
      if (molh > .01) { vec3 vv = normalize(vViewPosition); float fz = pow(1. - max(dot(normal, vv), 0.), 4.); reflectedLight.indirectDiffuse += vec3(.42, .52, .62) * (.05 + .5 * fz) * molh * vVale.z;
        #if NUM_DIR_LIGHTS > 0
          reflectedLight.directDiffuse += directionalLights[0].color * pow(max(dot(normal, normalize(vv + directionalLights[0].direction)), 0.), 48.) * .16 * molh * vVale.y;
        #endif
      }`)
    .replace('#include <fog_fragment>', 'gl_FragColor.rgb = comAr(gl_FragColor.rgb, vMundo);');
  };
  return m;
}
async function carregarParedao() {
  const f = async (n, cor) => { const i = new Image(); i.src = FOTOS[n]; await i.decode(); const t = new THREE.Texture(i); t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = ehToque ? 2 : 8; t.needsUpdate = true; return t; };
  [U.uParC.value, U.uParN.value] = await Promise.all([f('paredao-cor', true), f('paredao-nor')]);
}

// ---------- céu ----------
function criarCeu() {
  const c = new THREE.Mesh(new THREE.SphereGeometry(12000, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D uRuido; uniform vec3 uSolD, uSolC; uniform float uTempo; varying vec3 vDir; ${GLSL_CEU}
      void main(){ vec3 d = normalize(vDir), c = ceuCor(d, .55); float s = max(dot(d, uSolD), 0.); c += uSolC * (smoothstep(.99955, .9999, s) * 8. + pow(s, 1200.) * .8); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` }));
  c.renderOrder = 10; c.frustumCulled = false; return c;
}

// ---------- nuvens: flocos sempre de frente, iluminados como bolinhas ----------
function criarNuvens(raiz) {
  semear(909); const lista = [], monte = (x, y, z, larg, np, tam, a, sobeMax, prof = 0.45) => { for (let k = 0; k < np; k++) { const u = rnd() * 2 - 1, v = rnd() * 2 - 1, m = 1 - Math.abs(u) * 0.7, r = tam * entre(0.7, 1.3) * (0.5 + 0.5 * m), so = rnd() * m * sobeMax; lista.push({ x: x + u * larg, y: y + r * 0.3 + so, z: z + v * larg * prof, s: r * 2.3, a, alt: lim((so + r * 0.4) / (sobeMax + tam * 0.5), 0, 1), q: Math.floor(rnd() * 4) / 4 + 0.1 }); } };
  for (let i = 0; i < 15; i++) { let a = entre(0, TAU); if (Math.abs(angDif(a, Math.PI)) < 0.42) a += 0.9; const d = entre(2600, 6200); monte(Math.sin(a) * d, entre(1500, 2200), Math.cos(a) * d - 600, entre(300, 800), 16, entre(130, 240), 0.92, entre(120, 330)); }   // cúmulos ao longe
  for (let i = 0; i < 6; i++) monte(entre(-1700, 1700), entre(1250, 1600), entre(-2600, 900), entre(160, 330), 12, entre(70, 120), 0.85, 100);
  monte(900, 1020, -4700, 1100, 16, 150, 0.5, 50, 0.2); monte(-1500, 1150, -4300, 700, 10, 140, 0.5, 50, 0.2);     // faixas atravessando o maciço
  for (let i = 0; i < (ehToque ? 9 : 14); i++) { const s = rnd() < 0.6 ? -1 : 1, z = entre(-2500, 700); if (s > 0 && Math.abs(z - VALE.zQueda) < 260) continue; const p = perfil(s, z); monte(VX(z) + s * (p.tU + entre(-10, 60)), p.topo + entre(-45, 60), z, entre(120, 260), 8, entre(34, 58), 0.17, 14, 0.8); }   // fiapos presos na borda dos paredões
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, mapa: { value: texturaNuvem() } },
    vertexShader: `varying vec2 vUv, vQ; varying vec3 vMundo, vSolV; varying float vA, vAlt, vDist; uniform vec3 uSolD;
      void main(){ vQ = uv * 2. - 1.; float q = floor(instanceColor.b * 4.); vUv = uv * .5 + vec2(mod(q, 2.), floor(q / 2.)) * .5; vec4 c = instanceMatrix * vec4(0., 0., 0., 1.); vMundo = (modelMatrix * c).xyz; float esc = length(instanceMatrix[0].xyz);
        vec4 mv = viewMatrix * vec4(vMundo, 1.); vSolV = mat3(viewMatrix) * uSolD; mv.xy += position.xy * esc; vDist = -mv.z; vMundo.y += position.y * esc; vA = instanceColor.r; vAlt = instanceColor.g; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D mapa; varying vec2 vUv, vQ; varying vec3 vMundo, vSolV; varying float vA, vAlt, vDist; ${GLSL_RUIDO}${GLSL_AR}
      void main(){ vec4 t = texture2D(mapa, vUv); float a = t.a * vA * smoothstep(20., 170., vDist); if (a < .006) discard;
        vec3 n = normalize(vec3(vQ + (t.r - .5) * 1.1, .75)); float l = smoothstep(-.6, .9, dot(n, vSolV) + (vAlt - .5) * .6); vec3 c = mix(vec3(.50, .57, .68), vec3(1.12, 1.09, 1.04), l);
        float s = max(dot(normalize(vMundo - cameraPosition), uSolD), 0.); c += uSolC * pow(s, 10.) * (1. - t.a * .8) * .7; gl_FragColor = vec4(mix(c, comAr(c, vMundo), .55), a);
        #include <colorspace_fragment>
      }` }), lista.length), m4 = new THREE.Matrix4(), cc = new THREE.Color();
  im.setColorAt(0, cc); im.frustumCulled = false; im.renderOrder = 11; raiz.add(im);
  im.userData.ordenar = cam => { for (const o of lista) o.d = (o.x - cam.x) ** 2 + (o.y - cam.y) ** 2 + (o.z - cam.z) ** 2; lista.sort((a, b) => b.d - a.d); lista.forEach((o, i) => { im.setMatrixAt(i, m4.makeScale(o.s, o.s, o.s).setPosition(o.x, o.y, o.z)); im.setColorAt(i, cc.setRGB(o.a, o.alt, o.q)); }); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; };
  im.userData.passar = dt => { for (const o of lista) if (o.y > 1000) { o.x += dt * 3; if (o.x > 7000) o.x -= 14000; } };
  im.userData.ordenar(new THREE.Vector3()); return im;
}
