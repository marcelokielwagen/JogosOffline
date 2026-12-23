// Realismo do Galatic Pinball: estúdio refletido, bola espelhada, chão envernizado que reflete a mesa, vidro, céu de
// galáxia, sombras de contato e o acabamento da imagem. Tudo por código, sem arquivos externos.
import * as THREE from 'three';
import { ShaderPass } from '../../../lib/three/addons/ShaderPass.js';

const RUIDO = `
  float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float rd(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 7; i++) { s += a * rd(p); p = m * p + 3.1; a *= .5; } return s; }`;

// ---------- Curvas lisas: junta as normais das faces quase alinhadas (tira os "degraus" dos metais) ----------
export function alisar(g, graus = 40) {
  const p = g.attributes.position, n = g.attributes.normal, lim = Math.cos(graus * Math.PI / 180), mapa = new Map(), novo = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 50) + ',' + Math.round(p.getY(i) * 50) + ',' + Math.round(p.getZ(i) * 50); if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(i); }
  for (const l of mapa.values()) for (const i of l) {
    const ax = n.getX(i), ay = n.getY(i), az = n.getZ(i); let x = 0, y = 0, z = 0;
    for (const j of l) { const bx = n.getX(j), by = n.getY(j), bz = n.getZ(j); if (ax * bx + ay * by + az * bz > lim) { x += bx; y += by; z += bz; } }
    const L = Math.hypot(x, y, z) || 1; novo[i * 3] = x / L; novo[i * 3 + 1] = y / L; novo[i * 3 + 2] = z / L;
  }
  g.setAttribute('normal', new THREE.BufferAttribute(novo, 3)); return g;
}

// ---------- Estúdio refletido nos metais: caixas de luz com borda macia, como em foto de produto ----------
export function criarEstudio(renderer) {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec3 d; void main(){ vec3 n = normalize(d); vec3 c = mix(vec3(.012, .009, .024), vec3(.026, .024, .056), smoothstep(-.3, .9, n.y)); c += vec3(.13, .075, .13) * exp(-abs(n.y) * 8.); gl_FragColor = vec4(c, 1.); }' })));
  const painel = (x, y, z, w, h, cor, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, uniforms: { c: { value: new THREE.Color(cor).multiplyScalar(k) } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 c; varying vec2 u; void main(){ vec2 q = min(u, 1. - u); float k = smoothstep(0., .1, q.x) * smoothstep(0., .22, q.y); gl_FragColor = vec4(c * (.65 + .35 * k), k); }' }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  painel(0, 9, -3, 10, 1.7, 0xfff4e6, 11); painel(0, 9, 2.5, 8, 1.1, 0xfff4e6, 7);
  painel(-9, 4, 0, 1.4, 6, 0xff4fb8, 7); painel(9, 4, 0, 1.4, 6, 0x3fc8ff, 7);
  painel(0, 3.5, -9, 11, 1.1, 0xffc36a, 5); painel(-5, 6, 7, 2.4, 2.4, 0xb89cff, 3.4); painel(5, 6, 7, 2.4, 2.4, 0xffe0c0, 3.4);
  const pm = new THREE.PMREMGenerator(renderer), suave = pm.fromScene(env, .015).texture; pm.dispose();
  const alvo = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  new THREE.CubeCamera(.1, 100, alvo).update(renderer, env);
  env.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return { suave, cubo: alvo.texture };
}

// ---------- Mesa vista de cima: é o que a bola espelhada enxerga embaixo e em volta dela ----------
export function criarVistaDeCima(renderer, cena, W, H) {
  const alvo = new THREE.WebGLRenderTarget(512, 1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 1, 400);
  cam.position.set(0, 135, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  return { textura: alvo.texture, fotografar(esconder) {
    const antes = esconder.map(o => o.visible); esconder.forEach(o => { o.visible = false; });
    const r0 = renderer.getRenderTarget(); renderer.setRenderTarget(alvo); renderer.clear(); renderer.render(cena, cam); renderer.setRenderTarget(r0);
    esconder.forEach((o, i) => { o.visible = antes[i]; });
  } };
}

// ---------- Bola de aço polido ----------
export function materialBola(cubo, topo, W, H) {
  return new THREE.ShaderMaterial({
    uniforms: { cubo: { value: cubo }, topo: { value: topo }, piso: { value: 0 }, tinta: { value: new THREE.Color(1, 1, 1) }, golpe: { value: new THREE.Color(0, 0, 0) }, golpeEm: { value: new THREE.Vector3() }, mesa: { value: new THREE.Vector2(W, H) } },
    vertexShader: 'varying vec3 n, p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform samplerCube cubo; uniform sampler2D topo; uniform float piso; uniform vec3 tinta, golpe, golpeEm; uniform vec2 mesa; varying vec3 n, p;
      void main(){
        vec3 N = normalize(n), V = normalize(p - cameraPosition), r = reflect(V, N);
        float beira = pow(1. - clamp(dot(-V, N), 0., 1.), 4.);
        vec3 ceu = textureCube(cubo, r).rgb;
        // para baixo: acha onde o raio toca o chão e lê a mesa ali
        float d = max(p.y - piso, 1.) / max(-r.y, .035); vec2 q = p.xz + r.xz * d;
        vec2 u = vec2(q.x / mesa.x + .5, .5 - q.y / mesa.y);
        vec3 chao = textureLod(topo, clamp(u, .004, .996), clamp(log2(d / 14.), 0., 5.)).rgb * 1.5;
        chao = min(chao, vec3(.85)); ceu = min(ceu * 1.2, vec3(2.1));                  // nada estoura em branco: é aço, não lâmpada
        chao *= mix(.3, 1., smoothstep(5., 26., d));                                   // sombra da própria bola
        vec2 fora = max(abs(u - .5) - .5, 0.); chao = mix(chao, vec3(.05, .035, .09), smoothstep(0., .5, fora.x + fora.y));
        vec3 c = mix(chao, ceu, smoothstep(-.10, .06, r.y));
        c *= 1. - .8 * exp(-pow((r.y - .02) / .09, 2.));                               // faixa escura do horizonte, a marca do cromado
        c = mix(c, c * c * 1.7, .4);
        c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .62);                             // aço puxa tudo para o cinza
        float alto = smoothstep(-.35, .95, N.y * .8 + N.z * -.35);
        c = c * tinta + tinta * vec3(.20, .215, .24) * alto * alto;                    // luz da sala por cima: a bola nunca some no escuro
        c *= 1. - .72 * smoothstep(.66, .97, 1. - clamp(dot(-V, N), 0., 1.));           // contorno escuro, separa a bola da arte
        c += beira * vec3(.16, .18, .24) * tinta;
        vec3 L = golpeEm - p; float dl = length(L); c += min(golpe, vec3(.5)) * (max(0., dot(N, L / dl)) * .5 + pow(max(0., dot(r, L / dl)), 24.) * 3.) / (1. + dl * .02);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}

// ---------- Verniz do chão: um segundo olhar, espelhado, da mesma cena ----------
export function criarReflexo(renderer, cena, camera) {
  const alvo = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cam = new THREE.PerspectiveCamera(), matriz = new THREE.Matrix4(), plano = new THREE.Plane(), v4 = new THREE.Vector4(), q = new THREE.Vector4(), alvoV = new THREE.Vector3();
  const uni = { rTex: { value: alvo.texture }, rMat: { value: matriz }, rForca: { value: 1 } };
  return {
    ligado: true, uni,
    tamanho(w, h) { alvo.setSize(Math.max(8, w | 0), Math.max(8, h | 0)); },
    // põe o reflexo dentro do material do chão
    vestir(m) {
      m.onBeforeCompile = s => {
        Object.assign(s.uniforms, uni);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 rMat; varying vec4 rUv; varying vec3 rP;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w = modelMatrix * vec4(transformed, 1.); rP = w.xyz; rUv = rMat * w; }');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D rTex; uniform float rForca; varying vec4 rUv; varying vec3 rP;')
          .replace('#include <opaque_fragment>', `{
            vec2 u = rUv.xy / rUv.w; vec3 vd = normalize(cameraPosition - rP);
            u += vec2(sin(rP.x * .21 + rP.z * .05) + sin(rP.z * .17), cos(rP.z * .13 + rP.x * .09)) * .0007;       // verniz nunca é um espelho perfeito
            float f = .27 + .73 * pow(1. - clamp(vd.y, 0., 1.), 4.);
            vec3 rf = textureLod(rTex, u, .6).rgb * .6 + textureLod(rTex, u, 2.4).rgb * .4;
            outgoingLight += min(rf, vec3(3.)) * f * rForca * (1. - roughnessFactor * .5);
          }
          #include <opaque_fragment>`);
      };
    },
    desenhar(esconder) {
      uni.rForca.value = this.ligado ? 1 : 0; if (!this.ligado) return;
      // câmera do outro lado do chão
      camera.updateMatrixWorld();
      const e = camera.matrixWorld.elements;
      cam.position.set(camera.position.x, -camera.position.y, camera.position.z);
      alvoV.set(camera.position.x - e[8], -(camera.position.y - e[9]), camera.position.z - e[10]);
      cam.up.set(e[4], -e[5], e[6]); cam.lookAt(alvoV);
      cam.near = camera.near; cam.far = camera.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
      matriz.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      // só desenha o que está acima do chão
      plano.set(alvoV.set(0, 1, 0), -.9).applyMatrix4(cam.matrixWorldInverse); v4.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
      const p = cam.projectionMatrix.elements; q.set((Math.sign(v4.x) + p[8]) / p[0], (Math.sign(v4.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); v4.multiplyScalar(2 / v4.dot(q));
      p[2] = v4.x; p[6] = v4.y; p[10] = v4.z + 1; p[14] = v4.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      const antes = esconder.map(o => o.visible); esconder.forEach(o => { o.visible = false; });
      const sm = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false;
      renderer.setRenderTarget(alvo); renderer.clear(); renderer.render(cena, cam); renderer.setRenderTarget(null);
      renderer.shadowMap.needsUpdate = sm; esconder.forEach((o, i) => { o.visible = antes[i]; });
    },
  };
}

// ---------- Vidro em cima da mesa: reflexo bem fraco da sala, que escorrega quando a câmera se mexe ----------
export function criarVidro(cubo, W, H) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W - 24, H + 10), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { cubo: { value: cubo }, k: { value: .011 } },
    vertexShader: 'varying vec3 p; void main(){ vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform samplerCube cubo; uniform float k; varying vec3 p; void main(){ vec3 v = normalize(p - cameraPosition); vec3 r = reflect(v, vec3(0., 1., 0.)); r.x += p.x * .0016 + p.z * .0007; float f = 1. + 6. * pow(1. - abs(v.y), 5.); gl_FragColor = vec4(min(textureLod(cubo, r, 1.5).rgb, vec3(6.)) * k * f, 1.); }' }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 9; m.userData.movel = true; return m;
}

// ---------- Céu: a galáxia é pintada uma vez numa textura e depois só desliza ----------
export function criarCeu(renderer, cores) {
  const alvo = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.HalfFloatType }), cs = new THREE.Scene(), cc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // r = gás brilhante, g = poeira escura, b = estrelas, a = gás distante
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; ${RUIDO}
      void main(){
        vec2 p = v * 1.7, a = vec2(fbm(p * 1.3 + 2.), fbm(p * 1.3 + 9.)), b = vec2(fbm(p * 1.6 + a * 2.2 + 4.), fbm(p * 1.6 + a * 2.2 + 13.));
        float faixa = dot(v, normalize(vec2(.55, 1.))) + (a.x - .5) * .7, via = exp(-faixa * faixa * 5.);
        float g = fbm(p * 1.8 + b * 2.4), gas = pow(smoothstep(.36, .86, g), 1.7) * (.25 + via), longe = pow(smoothstep(.3, .9, fbm(p * .9 + a * 1.6 + 21.)), 2.);
        float po = smoothstep(.46, .72, fbm(p * 2.6 + b * 1.8 + 31.)) * via;
        float s = 0.; for (int k = 0; k < 3; k++) { float e = 110. + float(k) * 95.; vec2 c = (v + float(k) * 7.3) * e, i = floor(c), f = fract(c) - .5; float h = h2(i); vec2 o = vec2(h2(i + 3.1), h2(i + 7.7)) * .6 - .3; s += step(.972 - via * .035, h) * smoothstep(.24, .0, length(f - o)) * pow(h2(i + 1.7), 9.) * 2.6; }
        gl_FragColor = vec4(gas, po, s * (1. - po * .7), longe);
      }` }));
  cs.add(q); renderer.setRenderTarget(alvo); renderer.render(cs, cc); renderer.setRenderTarget(null); q.geometry.dispose(); q.material.dispose();
  const uni = { m: { value: alvo.texture }, t: { value: 0 }, asp: { value: 1 }, dx: { value: new THREE.Vector2() }, c1: { value: cores[0] }, c2: { value: cores[1] } };
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: uni, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, .9999, 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D m; uniform float t, asp; uniform vec2 dx; uniform vec3 c1, c2;
      void main(){
        vec2 p = v * vec2(min(1., asp), min(1., 1. / asp)) * .43; float a = t * .004; p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
        vec4 q = texture2D(m, p + .5 + dx), l = texture2D(m, p * .8 + .5 + dx * .5);
        vec3 c = vec3(.006, .007, .018) + vec3(.05, .055, .13) * l.a;
        c += q.r * mix(vec3(.24, .15, .34), c1, .26) * .24 + q.r * q.r * vec3(.80, .52, .46) * .13 + l.r * mix(vec3(.08, .15, .38), c2, .22) * .17;
        c *= 1. - q.g * .8; c += vec3(.92, .95, 1.) * q.b * 1.1;
        gl_FragColor = vec4(c * .8, 1.);
      }` }));
  fundo.frustumCulled = false; fundo.renderOrder = -20; fundo.userData.movel = true;
  return { fundo, uni };
}

// ---------- Acabamento da imagem: lente, cor de filme e grão finíssimo ----------
export function criarAcabamento() {
  return new ShaderPass({
    uniforms: { tDiffuse: { value: null }, aber: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float aber, t; varying vec2 u;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + t) * 43758.5453); }
      void main(){
        vec2 d = u - .5; float r = dot(d, d); vec2 o = d * r * aber;
        vec3 c = vec3(texture2D(tDiffuse, u + o).r, texture2D(tDiffuse, u).g, texture2D(tDiffuse, u - o).b);
        float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.06);
        c = mix(c, c * c * (3. - 2. * c), .32);                                         // contraste de filme
        c += vec3(.012, .004, .020) * (1. - l) * (1. - l);                              // pretos levemente azulados
        c *= 1. - .30 * smoothstep(.14, .62, r * 1.5);
        c += (h(u * vec2(1920., 1080.)) - .5) * .014;
        gl_FragColor = vec4(max(c, 0.), 1.);
      }` });
}

// ---------- Fumaça ----------
export function criarFumaca(cena, escala) {
  const N = 72, pos = new Float32Array(N * 3), dado = new Float32Array(N * 3), cor = new Float32Array(N * 3), v = Array.from({ length: N }, () => ({ t: 9, T: 1, vx: 0, vy: 0, vz: 0, s: 1, k: 0 }));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('dado', new THREE.BufferAttribute(dado, 3)); g.setAttribute('cor', new THREE.BufferAttribute(cor, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { escala },
    vertexShader: 'attribute vec3 dado, cor; varying vec3 q, c; uniform float escala; void main(){ q = dado; c = cor; vec4 p = modelViewMatrix * vec4(position, 1.); gl_PointSize = min(400., dado.x * escala / max(1., -p.z)); gl_Position = projectionMatrix * p; }',
    fragmentShader: `varying vec3 q, c; ${RUIDO.replace('i < 7', 'i < 4')}
      void main(){ vec2 p = gl_PointCoord - .5; float a = q.z; p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; float n = fbm(p * 4.5 + a * 7.), k = smoothstep(.5, .06, length(p) + (n - .5) * .34); gl_FragColor = vec4(c * (.45 + n * .9) * (1. - p.y * .5), k * q.y); }` }));
  m.frustumCulled = false; m.renderOrder = 7; m.userData.movel = true; m.visible = false; cena.add(m);
  let prox = 0; const cr = new THREE.Color(), al = (a, b) => a + Math.random() * (b - a);
  return {
    m,
    soprar(p, n, o = {}) { cr.setHex(o.cor ?? 0x8f88a8); for (let k = 0; k < n; k++) { const i = prox; prox = (prox + 1) % N; const f = o.f ?? 26, a = Math.random() * 6.283, q = v[i]; Object.assign(q, { t: 0, T: al(.8, 1.7) * (o.vida ?? 1), vx: Math.cos(a) * f * al(.3, 1) + (o.vx || 0), vy: al(8, 26), vz: Math.sin(a) * f * al(.3, 1) + (o.vz || 0), s: (o.s ?? 26) * al(.7, 1.3), k: (o.k ?? .3) * al(.6, 1) }); pos.set([p.x + al(-4, 4), p.y + al(0, 4), p.z + al(-4, 4)], i * 3); cor.set([cr.r, cr.g, cr.b], i * 3); dado[i * 3 + 2] = a; } },
    atualizar(dt) {
      let vivas = 0;
      for (let i = 0; i < N; i++) { const q = v[i]; if (q.t >= q.T) { dado[i * 3] = dado[i * 3 + 1] = 0; continue; } vivas++; q.t += dt; const u = Math.min(1, q.t / q.T), f = Math.exp(-dt * 1.6); q.vx *= f; q.vz *= f; pos[i * 3] += q.vx * dt; pos[i * 3 + 1] += q.vy * dt; pos[i * 3 + 2] += q.vz * dt; dado[i * 3] = q.s * (.5 + 1.5 * Math.sqrt(u)); dado[i * 3 + 1] = q.k * Math.min(1, u * 8) * (1 - u) * (1 - u); dado[i * 3 + 2] += dt * .25; }
      m.visible = vivas > 0; if (vivas) for (const k of ['position', 'dado', 'cor']) g.attributes[k].needsUpdate = true;
    },
  };
}
