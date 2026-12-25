/* =====================================================================
   ÁGUA — a cachoeira de ~300 m, o poço, os riachos, o rio e a névoa.
   Queda: tubos de água que caem com gravidade e resistência do ar de
   verdade; o desenho desce junto porque é pintado no tempo de queda.
   Em volta, flocos de spray; embaixo, a nuvem de névoa e o arco-íris,
   que só aparece no ângulo certo (42° do ponto oposto ao sol).
   ===================================================================== */
const VT = 41, GRAV = 9.8, ALT_Q = QUEDA.yTopo - 1.2 - QUEDA.y, T_Q = VT / GRAV * Math.acosh(Math.exp(ALT_Q * GRAV / (VT * VT)));   // segundos para cair
function luzQueda(h) { return luzEm(QUEDA.x - 6, mix(QUEDA.y + 8, QUEDA.yTopo + 4, h), QUEDA.z, U.uSolD.value)[0]; }
const U_Q = { uQTopo: { value: new THREE.Vector3(QUEDA.xTopo - 1, QUEDA.yTopo - 1.2, QUEDA.z) }, uTQ: { value: T_Q }, uSolQ: { value: [1, 1, 1, 1, 1, 1] } };
const GLSL_QUEDA = `uniform vec3 uQTopo; uniform float uTQ, uSolQ[6];
float caiu(float t){ return ${(VT * VT / GRAV).toFixed(3)} * log(cosh(t * ${(GRAV / VT).toFixed(5)})); }
vec3 eixo(float t, float tempo){   // meio do jato: sai da borda, perde o impulso e balança no vento
  float s = t / uTQ, r = sin(tempo * .31 + t * .22) + .6 * sin(tempo * .73 - t * .41);
  return uQTopo + vec3(-3.6 * (1. - exp(-t * .30)) / .30 - r * s * s * 1.2, -caiu(t), r * s * s * 4.2 - s * s * 3.); }
float solQ(float y){ float k = clamp((y - uQTopo.y) / caiu(uTQ) + 1., 0., 1.) * 5.; int i = int(min(k, 4.)); return mix(uSolQ[i], uSolQ[i + 1], k - float(i)); }`;

function criarQueda(raiz) {
  U_Q.uSolQ.value = Array.from({ length: 6 }, (_, k) => luzQueda(k / 5));
  // --- jato: três tubos ovais, um dentro do outro ---
  const NA = 28, NT = ehToque ? 60 : 90, pos = [], ind = []; [0, 1, 2].forEach(c => { const o = pos.length / 3; for (let j = 0; j <= NT; j++) for (let i = 0; i <= NA; i++) pos.push(i / NA, j / NT, c); for (let j = 0; j < NT; j++) for (let i = 0; i < NA; i++) { const a = o + j * (NA + 1) + i; ind.push(a, a + 1, a + NA + 1, a + NA + 1, a + 1, a + NA + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ind);
  const jato = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, ...U_Q },
    vertexShader: `uniform float uTempo; varying vec3 vMundo, vN; varying float vT, vA, vC; ${GLSL_QUEDA}
      void main(){ float t = position.y * uTQ, s = position.y, a = position.x * 6.28318; vC = position.z; float larg = (mix(3.4, 16., pow(s, .8)) + .35 * sin(t * 2.3 + vC)) * (1. - vC * .27), fund = larg * mix(.35, .55, s);
        vec3 n = vec3(sin(a), 0., cos(a)); vec3 p = eixo(t, uTempo) + vec3(n.x * fund, 0., n.z * larg); vMundo = p; vN = normalize(vec3(n.x / fund, 0., n.z / larg)); vT = t; vA = position.x; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D uRuido; varying vec3 vMundo, vN; varying float vT, vA, vC; ${GLSL_RUIDO}${GLSL_AR}${GLSL_QUEDA}
      void main(){ float s = vT / uTQ, q = vT - uTempo * (1. + vC * .06), torce = .05 * sin(vT * .8 + vC * 2.);
        float a = texture2D(uRuido, vec2(vA * 1. + torce + vC * .37, q * .115 + vC * .31)).b, b = texture2D(uRuido, vec2(vA * 3. - torce, q * .29)).b, c = texture2D(uRuido, vec2(vA * 8., q * .62 + vC * .5)).b;
        float d = texture2D(uRuido, vec2(vA * 17., q * .9)).b, n = a * .42 + b * .34 + c * .26; n += (d - .5) * .22; float corpo = smoothstep(mix(.30, .47, s) - vC * .03, mix(.62, .80, s), n);
        vec3 v = normalize(cameraPosition - vMundo); float beira = smoothstep(.02, mix(.45, .85, s), abs(dot(normalize(vN), normalize(vec3(v.x, 0., v.z) + 1e-4))));
        float al = corpo * beira * mix(.86, .62, s) * smoothstep(0., .012, s) * smoothstep(1., .93, s); if (al < .004) discard;
        float sl = solQ(vMundo.y), luz = mix(.50, 1.08, smoothstep(.34, .78, b * .4 + c * .4 + d * .25)) * (.80 + .20 * dot(normalize(vN), normalize(vec3(uSolD.x, 0., uSolD.z)))); vec3 cor = mix(vec3(.36, .45, .54), vec3(.90, .90, .885), sl) * luz; cor = mix(cor * vec3(.72, .86, .92), cor, smoothstep(0., .25, s + n * .2));
        gl_FragColor = vec4(comAr(cor, vMundo), al);
        #include <colorspace_fragment>
      }` })); jato.frustumCulled = false; jato.renderOrder = 12; raiz.add(jato);

  // --- flocos: 0 = spray que cai com o jato · 1 = névoa que sobe do poço · 2 = respingos no poço · 3 = bruma da manhã sobre o rio ---
  semear(515); const L = [], add = (n, tipo) => { for (let i = 0; i < n; i++) L.push([rnd(), rnd(), rnd(), tipo, rnd() * TAU, Math.floor(rnd() * 4), entre(0.7, 1.35), 0, 0, 0]); };
  add(ehToque ? 260 : 620, 0); add(ehToque ? 60 : 110, 1); add(ehToque ? 90 : 200, 2);
  for (let i = 0; i < (ehToque ? 34 : 64); i++) { const z = entre(-2300, 1300), x = RX(z) + entre(-90, 90); L.push([rnd(), rnd(), rnd(), 3, rnd() * TAU, Math.floor(rnd() * 4), entre(0.7, 1.35), x, NIVEL(z) + entre(7, 20), z]); }
  const f = new THREE.InstancedBufferGeometry(), qd = new THREE.PlaneGeometry(2, 2); f.index = qd.index; f.setAttribute('position', qd.attributes.position); f.instanceCount = L.length;
  f.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(0, 4))), 4)); f.setAttribute('aG', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(4, 7))), 3)); f.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(7))), 3));
  const flocos = new THREE.Mesh(f, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, ...U_Q, mapa: { value: texturaNuvem() } },
    vertexShader: `attribute vec4 aS; attribute vec3 aG, aP; uniform float uTempo; uniform vec4 uQueda; varying vec2 vUv; varying vec3 vMundo; varying float vA, vSol, vTp; ${GLSL_QUEDA}
      void main(){ float vida, tam, al, ang = aS.x * 6.28318, gira = aG.x; vec3 c; vec2 forma = vec2(1.); vTp = aS.w;
        if (aS.w < .5) { vida = fract(aS.y + uTempo / uTQ); float t = vida * uTQ; c = eixo(t, uTempo) + vec3(cos(ang) * .5, 0., sin(ang)) * mix(2.4, 17., pow(vida, .9)) * sqrt(aS.z); tam = mix(1.0, 6.0, vida) * aG.z; forma = vec2(.75, mix(2.2, 3.4, vida)); al = mix(.10, .20, vida) * smoothstep(0., .06, vida) * smoothstep(1., .9, vida); gira = sin(gira) * .25; }
        else if (aS.w < 1.5) { float d = 11. + aG.z * 4.; vida = fract(aS.y + uTempo / d); float r = mix(4., 46., pow(vida, .8)) * (.4 + .8 * aS.z); c = uQueda.xyz + vec3(cos(ang) * r * .7 - vida * 26., 3. + pow(vida, .75) * 46. * (.35 + aS.z * .8), sin(ang) * r + vida * 12.); tam = mix(9., 34., vida) * aG.z; al = .105 * smoothstep(0., .12, vida) * pow(1. - vida, 1.2); gira += uTempo * .04; }
        else if (aS.w < 2.5) { float d = 1.7 + aS.z; vida = fract(aS.y + uTempo / d); float t = vida * d, v = 5. + aS.z * 10.; c = uQueda.xyz + vec3(cos(ang) * (2. + t * 5.5), v * t - 4.9 * t * t, sin(ang) * (6. + t * 6.5)); tam = mix(.8, 3.4, vida) * aG.z; al = .30 * (1. - vida); }
        else { c = aP + vec3(sin(uTempo * .021 + ang) * 26., sin(uTempo * .05 + ang) * 2.5, cos(uTempo * .017 + ang) * 46.); tam = 58. * aG.z; forma = vec2(1.25, .26); al = .16; gira = sin(gira) * .06; }
        vec4 mv = viewMatrix * vec4(c, 1.); float s = sin(gira), k = cos(gira); vec2 p = position.xy * tam * forma; mv.xy += mat2(k, s, -s, k) * p; vMundo = c; vMundo.y += p.y;
        vA = al * (aS.w > 2.5 ? smoothstep(60., 260., -mv.z) * smoothstep(3200., 1500., -mv.z) : smoothstep(1.5, aS.w > .5 && aS.w < 1.5 ? 50. : 14., -mv.z)); vSol = aS.w > 2.5 ? .75 : solQ(vMundo.y); vUv = (position.xy * .5 + .5) * .5 + vec2(mod(aG.y, 2.), floor(aG.y / 2.)) * .5; gl_Position = projectionMatrix * mv; if (vA < .003) gl_Position = vec4(0., 0., 9., 1.); }`,
    fragmentShader: `uniform sampler2D mapa; varying vec2 vUv; varying vec3 vMundo; varying float vA, vSol, vTp; ${GLSL_RUIDO}${GLSL_AR}
      void main(){ vec4 t = texture2D(mapa, vUv); float a = t.a * vA; if (a < .003) discard; float c = max(dot(normalize(vMundo - cameraPosition), uSolD), 0.);
        vec3 cor = mix(vec3(.46, .55, .65), vec3(.92, .92, .90), vSol) * (.62 + .45 * t.r) + uSolC * pow(c, 6.) * .4; gl_FragColor = vec4(comAr(cor, vMundo), a);
        #include <colorspace_fragment>
      }` })); flocos.frustumCulled = false; flocos.renderOrder = 13; raiz.add(flocos);

  // --- arco-íris no spray ---
  const iris = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, ...U_Q },
    vertexShader: 'uniform vec4 uQueda; varying vec3 vMundo; varying vec2 vP; void main(){ vec3 c = uQueda.xyz + vec3(-16., 34., 0.); vec4 mv = viewMatrix * vec4(c, 1.); mv.xy += position.xy * vec2(74., 62.); vP = position.xy; vMundo = (inverse(viewMatrix) * mv).xyz; mv.xyz *= .93; gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uSolD; uniform sampler2D uRuido; uniform float uTempo; varying vec3 vMundo; varying vec2 vP; ${GLSL_QUEDA}
      vec3 cores(float x){ return max(vec3(0.), vec3(1.) - abs(vec3(x) - vec3(.80, .52, .24)) * vec3(3.6, 3.8, 4.)); }
      void main(){ float g = degrees(acos(clamp(dot(normalize(vMundo - cameraPosition), -uSolD), -1., 1.))), x = (g - 40.) / 2.7, y = (54. - g) / 3.6; vec3 c = cores(x) * step(0., x) * step(x, 1.15) + cores(y) * .22 * step(0., y) * step(y, 1.15) + vec3(.05) * smoothstep(30., 40., g) * step(g, 40.4);
        float nev = texture2D(uRuido, vP * vec2(.28, .2) + vec2(uTempo * .008, -uTempo * .02)).b, m = pow(max(1. - length(vP), 0.), .8) * smoothstep(.2, .75, nev); gl_FragColor = vec4((c * .8 + dot(c, vec3(.33)) * .2) * .20 * m * uSolQ[1], 1.);
        #include <colorspace_fragment>
      }` })); iris.frustumCulled = false; iris.renderOrder = 14; raiz.add(iris);
}

// ---------- superfície da água: fundo que aparece no raso, reflexo do vale, espuma ----------
function materialAgua(vel, op = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uVel: { value: vel }, uEscala: { value: op.escala || 1 } },
    vertexShader: 'attribute vec2 aF; attribute vec3 aQ; varying vec3 vMundo; varying vec2 vF; varying vec3 vQ; void main(){ vMundo = position; vF = aF; vQ = aQ; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uVel, uEscala; uniform vec4 uQueda; varying vec3 vMundo; varying vec2 vF; varying vec3 vQ; ${GLSL_RUIDO}${GLSL_AR}${GLSL_LUZ}${GLSL_CEU}
      // reflexo: o raio refletido caminha pelo mapa de alturas do vale até bater num paredão, mata ou neve
      vec3 reflexo(vec3 p, vec3 r){ float d = 9.; for (int i = 0; i < ${ehToque ? 9 : 14}; i++) { vec3 q = p + r * d; vec4 l = luzVale(q.xz); float h = l.r * 1600.; if (l.r > .004 && q.y < h) {
          float sobe = q.y - (34. - q.z * .0165), ro = smoothstep(45., 95., sobe); vec3 alb = mix(vec3(.030, .062, .020), vec3(.26, .25, .235) * (.7 + .6 * texture2D(uRuido, vec2(q.z + q.x, q.y * .4) * .006).b), ro); return comAr(alb * mix(vec3(.55, .66, .80), vec3(1.65, 1.55, 1.38), l.g), q); } d *= ${ehToque ? '1.75' : '1.45'}; } return ceuCor(r, .5); }
      void main(){ float dc = distance(vMundo, cameraPosition), perto = 1. - smoothstep(60., 900., dc); vec2 f = vF * uEscala; float t = uTempo * uVel;
        // duas fases do desenho que se revezam: a corrente anda sem esticar
        float f0 = fract(uTempo * .13), f1 = fract(uTempo * .13 + .5), m = abs(1. - 2. * f0); vec2 des = vec2(0., t);
        vec4 a = texture2D(uRuido, (f + des) * .031), b = texture2D(uRuido, (f * vec2(1.3, 1.) + des * 1.25) * .083 + .4), c = mix(texture2D(uRuido, (f + des * .7) * .27 + vec2(f0 * .12, .0)), texture2D(uRuido, (f + des * .7) * .27 + vec2(f1 * .12, .5)), m);
        vec4 lv = luzVale(vMundo.xz); vec3 v = normalize(cameraPosition - vMundo); float agito = .10 + .22 * vQ.y;
        vec2 inc = ((a.xy - .5) * .9 + (b.xy - .5) * 1.0 + (c.xy - .5) * .8 * perto) * agito * mix(.35, 1., perto); vec3 n = normalize(vec3(inc.x, 1., inc.y));
        float nv = max(dot(n, v), .02), fr = .02 + .98 * pow(1. - nv, 5.); vec3 r = reflect(-v, n); r.y = abs(r.y) + .015; r = normalize(r);
        float prof = max(vQ.x, 0.), op = 1. - exp(-prof * 1.35 / max(nv, .3)); vec3 luz = mix(vec3(.34, .42, .50), vec3(1.05, 1.0, .92), lv.g) * mix(.6, 1., lv.b);
        vec3 cor = mix(vec3(.26, .40, .36), vec3(.085, .235, .235), smoothstep(.1, 1.9, prof) * (.65 + .6 * a.b)) * luz; vec3 rf = reflexo(vMundo, r); cor = mix(cor, rf, fr);
        cor += uSolC * lv.g * (pow(max(dot(r, uSolD), 0.), 420.) * 5. + pow(max(dot(r, uSolD), 0.), 40.) * .10);
        // espuma: fios na corredeira e na beira das pedras; perto da queda, borbulha
        vec2 ge = f + (a.xy - .5) * 9. + (b.xy - .5) * 3.; float e1 = texture2D(uRuido, (ge * vec2(1., .38) + des * .38) * .047 + .13).b, e2 = texture2D(uRuido, mat2(.8, .6, -.6, .8) * (ge * vec2(1., .5) + des * .5) * .121).b, e3 = texture2D(uRuido, (ge + des) * .29 + .7).b, fio = e1 * .42 + e2 * .36 + e3 * .28, esp = smoothstep(mix(.92, .42, clamp(vQ.y, 0., 1.)), mix(1.05, .74, clamp(vQ.y, 0., 1.)), fio + (1. - smoothstep(0., .35, prof)) * .10);
        cor = mix(cor, vec3(.92, .95, .96) * luz * (.82 + .3 * c.b), esp * .88); float al = max(max(op, fr), esp) * smoothstep(0., .16, prof) * vQ.z; gl_FragColor = vec4(comAr(cor, vMundo), al);
        #include <colorspace_fragment>
      }` });
}
// faixa de água que segue uma linha: pts = [{ x, y, z, w, esp, prof(k) }]
function faixaAgua(raiz, pts, vel, op) {
  const P = [], F = [], Q = [], I = [], M = 8; let ac = 0; pts.forEach((p, k) => {
    const a = pts[Math.max(k - 1, 0)], b = pts[Math.min(k + 1, pts.length - 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l; if (k) ac += Math.hypot(p.x - a.x, p.y - a.y, p.z - a.z);
    for (let i = 0; i <= M; i++) { const t = i / M * 2 - 1, q = t * p.w, x = p.x + nx * q, z = p.z + nz * q; P.push(x, p.y, z); F.push(q, -ac); const pr = p.prof ? p.prof * (1 - t * t) : p.y - altura(x, z); Q.push(pr, p.esp, (p.al ?? 1) * (i % M ? 1 : 0)); }
    if (k) for (let i = 0; i < M; i++) { const o = k * (M + 1) + i, u = o - M - 1; I.push(u, u + 1, o, o, u + 1, o + 1); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 2)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, materialAgua(vel, op)); m.renderOrder = 7 + 4; m.frustumCulled = false; raiz.add(m); return m;
}
const agitado = z => suave(0.12, 0.42, perlin(z / 150, 71.3));   // trechos de corredeira
function criarAguas(raiz) {
  faixaAgua(raiz, [...FATIAS].reverse().map(z => ({ x: RX(z), y: NIVEL(z) - 1.1, z, w: LARG_RIO(z) + 5, esp: 0.34 + 0.55 * agitado(z) + 0.3 * Math.exp(-(((z - QUEDA.z - 16) / 26) ** 2)) })), 3.4);
  const baixo = []; for (let k = 0; k <= 60; k++) { const u = mix(QUEDA.u - 16, QUEDA.uRio + 6, k / 60), R = riacho(u); baixo.push({ x: VX(R.z) + u, y: R.y - 0.15, z: R.z, w: mix(5, 6.5, k / 60), esp: 0.74, prof: 0.9, al: suave(0, 0.06, k / 60) * suave(1, 0.78, k / 60) }); } faixaAgua(raiz, baixo, 4.6, { escala: 1.6 });
  const alto_ = []; for (let k = 0; k <= 60; k++) { const e = 300 * (1 - k / 60) - 1.5, z = zAlto(Math.max(e, 0)), p = perfil(1, z), u = p.tU + e; alto_.push({ x: VX(z) + u, y: e > 0 ? alto(p, u) + 1.0 : QUEDA.yTopo - 0.4, z, w: 3.6, esp: 0.6, prof: 0.9, al: suave(0, 0.1, k / 60) }); } faixaAgua(raiz, alto_, 4.2, { escala: 1.6 });
  // poço: anéis em volta de onde a água bate
  const P = [], F = [], Q = [], I = [], NR = 12, NA = 40; for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const r = 27 * j / NR, a = i / NA * TAU, x = QUEDA.x + Math.cos(a) * r, z = QUEDA.z + Math.sin(a) * r; P.push(x, QUEDA.y, z); F.push(x + Math.cos(a) * 3, z + Math.sin(a) * 3); Q.push(Math.min(QUEDA.y - altura(x, z), 4), mix(1.15, 0.3, suave(5, 22, r)), 1); if (j && i) { const o = j * (NA + 1) + i, u = o - NA - 1; I.push(u - 1, o - 1, u, u, o - 1, o); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 2)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); const m = new THREE.Mesh(g, materialAgua(0.9, { escala: 1.4 })); m.renderOrder = 10.5; raiz.add(m);
}

// ---------- pedras do rio, do riacho e do poço ----------
function criarPedras(raiz) {
  semear(88); const formas = [0, 1, 2].map(k => { const g = new THREE.SphereGeometry(1, ehToque ? 9 : 13, ehToque ? 6 : 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = 0.86 + 0.34 * perlin(x * 1.3 + k * 9 + y, z * 1.3 - y * 0.8) + 0.16 * perlin(x * 3.1 + y * 2 + k, z * 3.1 + y); p.setXYZ(i, x * r * 1.1, Math.min(y * r * 0.75, 0.62), z * r); } g.computeVertexNormals(); return g; });
  const listas = [[], [], []], por = (x, z, t, y = altura(x, z)) => listas[Math.floor(rnd() * 3)].push([x, y + t * 0.12, z, t]);
  for (let i = 0; i < (ehToque ? 700 : 1500); i++) { const z = entre(-2000, 1500), w = LARG_RIO(z), l = rnd() < 0.5 ? -1 : 1, dentro = rnd() < 0.22 + 0.4 * agitado(z), d = dentro ? rnd() * w : w + entre(0, 9) * rnd(); por(RX(z) + l * d, z, dentro ? entre(1.0, 2.9) : 0.35 + 1.9 * rnd() ** 3); }
  for (let i = 0; i < 260; i++) { const u = mix(QUEDA.u - 12, QUEDA.uRio + 14, rnd()), R = riacho(u), z = R.z + (rnd() < 0.5 ? -1 : 1) * entre(1.5, 11); por(VX(z) + u, z, 0.4 + 2.0 * rnd() ** 2); }
  for (let i = 0; i < 150; i++) { const a = rnd() * TAU, r = entre(16, 36), x = QUEDA.x + Math.cos(a) * r, z = QUEDA.z + Math.sin(a) * r, p = perfil(1, z), u = x - VX(z); if (u > p.pU - 1 || Math.abs(z - riacho(u).z) < 4 && u < QUEDA.u) continue; por(x, z, 0.7 + 3.6 * rnd() ** 2.2); }
  const m = new THREE.MeshLambertMaterial({ color: '#fff' }); comNeblina(m, { variar: 2 }); const antes = m.onBeforeCompile; m.customProgramCacheKey = () => 'pedraRio';
  m.onBeforeCompile = sh => { antes(sh); sh.vertexShader = sh.vertexShader.replace('varying vec3 vMundo;', 'varying vec3 vMundo, vNP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vNP = normalize(mat3(instanceMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vMundo;', 'varying vec3 vMundo, vNP; uniform sampler2D uParC, uParN; uniform vec4 uQueda;').replace('#include <color_fragment>', `vec3 np = normalize(vNP), wp = pow(abs(np), vec3(4.)); wp /= wp.x + wp.y + wp.z; float ep = 1. / 17.;
      vec3 pc = texture2D(uParC, vMundo.zy * ep).rgb * wp.x + texture2D(uParC, vMundo.xz * ep).rgb * wp.y + texture2D(uParC, vMundo.xy * ep).rgb * wp.z; float nivelR = 34. - vMundo.z * .0165 - 1.1, um = max(1. - smoothstep(.1, .8, vMundo.y - nivelR), smoothstep(48., 26., distance(vMundo, uQueda.xyz)));
      float mu = smoothstep(.55, .85, np.y * .7 + texture2D(uRuido, vMundo.xz * .12).b * .5) * (1. - um * .4); diffuseColor.rgb = mix(mix(vec3(dot(pc, vec3(.33))), pc, .4) * vec3(.94, .98, 1.02), vec3(.07, .11, .025), mu * .65) * mix(1., .42, um);`); };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
  listas.forEach((l, k) => { const im = new THREE.InstancedMesh(formas[k], m, l.length); l.forEach(([x, y, z, t], i) => im.setMatrixAt(i, m4.compose(v.set(x, y, z), q.setFromEuler(e.set(entre(-0.25, 0.25), rnd() * TAU, entre(-0.25, 0.25))), s.set(t * entre(0.8, 1.3), t * entre(0.6, 1), t)))); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; raiz.add(im); });
}

// ---------- gotas na lente quando se passa rente à cachoeira ----------
function criarGotas(V) {
  const p = new EXTRA.ShaderPass({ uniforms: { tDiffuse: { value: null }, uM: { value: 0 }, uT: { value: 0 }, uAsp: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uM, uT, uAsp; varying vec2 vUv; float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec3 camada(vec2 uv, float n, float s){ vec2 g = vec2(uv.x * uAsp, uv.y) * n, id = floor(g); float a = h(id + s), per = 3. + 4. * h(id + s + 7.), k = uT / per + a * 9., vida = fract(k), sorte = h(id + floor(k) * 1.7 + s); if (sorte > uM * .75) return vec3(0.);
        vec2 c = vec2(.3 + .4 * h(id + floor(k) + 3.), .7 - .45 * vida * vida); float r = (.05 + .11 * h(id + floor(k) + 5.)) * smoothstep(1., .7, vida); vec2 d = (fract(g) - c) * vec2(1. + .3 * h(id + 11.), .85); d += .012 * sin(d.yx * 60. + h(id) * 9.); float l = length(d); return vec3(d / max(r, .001), 1.) * smoothstep(r, r * .55, l); }
      void main(){ vec3 a = camada(vUv, 5.5, 1.), b = camada(vUv + .37, 12., 4.); a = a.z > b.z ? a : b; vec2 uv = vUv - a.xy * .022 * a.z; vec3 c = texture2D(tDiffuse, uv).rgb; float borda = dot(a.xy, a.xy); c = mix(c, c * (1.06 - .22 * borda) + smoothstep(.3, .0, length(a.xy - vec2(-.3, .4))) * .10, a.z); c = mix(c, vec3(.88, .92, .95), uM * uM * .16); gl_FragColor = vec4(c, 1.); }` });
  p.enabled = false; V.composer.addPass(p); let m = 0;
  return (dt, tempo, cam) => { const h = lim((cam.y - QUEDA.y) / (QUEDA.yTopo - QUEDA.y), 0, 1), dentro = cam.y > QUEDA.y - 4 && cam.y < QUEDA.yTopo + 6, d = Math.hypot(cam.x - mix(QUEDA.x, QUEDA.xTopo, h), cam.z - QUEDA.z), alvo = dentro ? suave(mix(62, 26, h), mix(20, 7, h), d) : 0; m += (alvo - m) * Math.min(1, dt * (alvo > m ? 2.2 : 0.35)); p.enabled = m > 0.02; p.uniforms.uM.value = m; p.uniforms.uT.value = tempo; p.uniforms.uAsp.value = cam.asp; return m; };
}
