// Fogo da Mesa dos Dragões: chamas contínuas (braseiros), brasas subindo no ar e jatos de fogo da boca dos dragões.
// O movimento é suave e contínuo; nada pisca.
import * as THREE from 'three';

export const RUIDO = (() => { let t = null; return () => { if (t) return t; const N = 128, d = new Uint8Array(N * N * 4), oit = [4, 8, 16, 32].map(n => ({ n, v: Array.from({ length: n * n }, () => Math.random()) })), s = x => x * x * (3 - 2 * x);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 0, p = .5; for (const { n, v } of oit) { const u = x / N * n, w = y / N * n, i = u | 0, j = w | 0, fu = s(u - i), fw = s(w - j), q = (a, b) => v[(a % n) + (b % n) * n]; a += p * ((q(i, j) * (1 - fu) + q(i + 1, j) * fu) * (1 - fw) + (q(i, j + 1) * (1 - fu) + q(i + 1, j + 1) * fu) * fw); p *= .5; } const k = (y * N + x) * 4; d[k] = d[k + 1] = d[k + 2] = Math.min(255, a * 272); d[k + 3] = 255; }
  t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; })();

export function criarFogo(cena, escala, { chamas = [], brasas = 90, W = 400, H = 960 } = {}) {
  const tempo = { value: 0 }, forca = { value: 1 };
  // ---------- Chamas: placas viradas para a câmera ----------
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = chamas.length;
  g.setAttribute('onde', new THREE.InstancedBufferAttribute(new Float32Array(chamas.flatMap(c => [c.p.x, c.p.y, c.p.z, c.t])), 4));
  const placas = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: tempo, r: { value: RUIDO() }, k: forca },
    vertexShader: 'attribute vec4 onde; varying vec2 u; varying float f; void main(){ u = position.xy; f = onde.x * .13 + onde.z * .07; vec4 c = viewMatrix * vec4(onde.xyz, 1.), c2 = viewMatrix * vec4(onde.xyz + vec3(0., onde.w, 0.), 1.); vec3 up = c2.xyz - c.xyz; up.xy = length(up.xy) < onde.w * .75 ? normalize(up.xy + vec2(0., .001)) * onde.w * .75 : up.xy; c.xyz += vec3(position.x * onde.w * .42, 0., 0.) + up * position.y; gl_Position = projectionMatrix * c; }',
    fragmentShader: `uniform float t, k; uniform sampler2D r; varying vec2 u; varying float f;
      void main(){ float y = u.y; float n = texture2D(r, vec2(u.x * .32 + f, y * .42 - t * .55 + f)).r * .65 + texture2D(r, vec2(u.x * .7 - f, y * .9 - t * .95)).r * .35;
        float x = u.x + (n - .5) * y * 1.3; float larg = (1. - y) * (.35 + .65 * smoothstep(0., .22, y)) * .95; float d = 1. - abs(x) / max(.02, larg); float v = clamp(d * 1.5, 0., 1.) * smoothstep(0., .05, y); v *= smoothstep(.12, .62, n + (1. - y) * .5);
        vec3 c = mix(vec3(.75, .07, .005), vec3(1.25, .42, .045), smoothstep(.15, .6, v)); c = mix(c, vec3(1.5, 1.05, .42), smoothstep(.62, 1., v * (1.15 - y))); gl_FragColor = vec4(c * v * k, 1.); }` }));
  placas.frustumCulled = false; placas.renderOrder = 6; placas.userData.movel = true; if (chamas.length) cena.add(placas);
  // ---------- Brasas no ar ----------
  const q = new THREE.BufferGeometry(), o = new Float32Array(brasas * 4); for (let i = 0; i < brasas * 4; i++) o[i] = Math.random(); q.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(brasas * 3), 3)); q.setAttribute('o', new THREE.BufferAttribute(o, 4));
  const ar = new THREE.Points(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: tempo, escala, k: forca },
    vertexShader: `attribute vec4 o; uniform float t, escala, k; varying float v; void main(){ float u = fract(o.x + t * (.035 + o.y * .05)); vec3 p = vec3((o.z - .5) * ${(W * 1.5).toFixed(1)}, u * 330. + 6., (o.w - .5) * ${(H * 1.05).toFixed(1)}); p.x += sin(t * .5 + o.y * 40.) * 16. + sin(u * 9. + o.z * 20.) * 12.; p.z += cos(t * .4 + o.x * 30.) * 14.; v = smoothstep(0., .1, u) * smoothstep(1., .45, u) * (.4 + o.y) * k; vec4 c = modelViewMatrix * vec4(p, 1.); gl_PointSize = (2. + o.y * 2.6) * escala / max(1., -c.z); gl_Position = projectionMatrix * c; }`,
    fragmentShader: 'varying float v; void main(){ float d = max(0., 1. - length(gl_PointCoord - .5) * 2.); gl_FragColor = vec4(vec3(1.7, .5, .08) * d * d * v, 1.); }' }));
  ar.frustumCulled = false; ar.renderOrder = 6; ar.userData.movel = true; cena.add(ar);
  // ---------- Jatos ----------
  const N = 260, pos = new Float32Array(N * 3), dado = new Float32Array(N * 3), P = Array.from({ length: N }, () => ({ t: 9, T: 1, x: 0, y: 0, z: 0, s: 1 })), gj = new THREE.BufferGeometry(); gj.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gj.setAttribute('dado', new THREE.BufferAttribute(dado, 3));
  const nuvem = new THREE.Points(gj, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { escala, r: { value: RUIDO() } },
    vertexShader: 'attribute vec3 dado; uniform float escala; varying vec2 d; void main(){ d = dado.yz; vec4 c = modelViewMatrix * vec4(position, 1.); gl_PointSize = dado.x * escala / max(1., -c.z); gl_Position = projectionMatrix * c; }',
    fragmentShader: `uniform sampler2D r; varying vec2 d; void main(){ float u = d.x; if (u >= 1.) discard; vec2 q = gl_PointCoord - .5; float a = d.y * 6.28 + u; q = mat2(cos(a), -sin(a), sin(a), cos(a)) * q; float n = texture2D(r, q * .55 + d.y * 7.).r, v = clamp((1. - length(q) * 2.) * 1.7 - (1. - n) * (.5 + u * .9), 0., 1.);
      vec3 c = mix(vec3(1.5, .95, .32), vec3(1.15, .33, .035), smoothstep(0., .35, u)); c = mix(c, vec3(.5, .045, .01), smoothstep(.35, .75, u)); c = mix(c, vec3(.03, .02, .018), smoothstep(.7, .95, u)); float k = v * smoothstep(1., .6, u); gl_FragColor = vec4(c * k * .55, k * mix(.12, .5, smoothstep(.45, .8, u))); }` }));
  nuvem.frustumCulled = false; nuvem.renderOrder = 7; nuvem.userData.movel = true; nuvem.visible = false; cena.add(nuvem); let prox = 0; const jatos = [];
  const nasce = (j, t) => { const p = P[prox]; prox = (prox + 1) % N; const e = .3, v = j.v * (.75 + Math.random() * .5); Object.assign(p, { t: 0, T: j.vida * (.7 + Math.random() * .6), x: j.de.x + (Math.random() - .5) * j.s, y: j.de.y + (Math.random() - .5) * j.s * .5, z: j.de.z, vx: (j.dir.x + (Math.random() - .5) * e) * v, vy: (j.dir.y + (Math.random() - .5) * e) * v, vz: (j.dir.z + (Math.random() - .5) * e) * v, s: j.s * (.8 + Math.random() * .7), g: Math.random() }); };
  return { chamas: placas, brasas: ar, forca, semReflexo: [ar],
    jato(de, dir, { dur = .6, v = 260, s = 26, vida = .7, taxa = 130 } = {}) { jatos.push({ de: de.clone(), dir: dir.clone().normalize(), v, s, vida, taxa, resta: dur, sobra: 0 }); },
    atualizar(t, dt) {
      tempo.value = t % 600;
      for (let i = jatos.length - 1; i >= 0; i--) { const j = jatos[i]; j.resta -= dt; j.sobra += j.taxa * dt; while (j.sobra > 1) { j.sobra--; nasce(j); } if (j.resta <= 0) jatos.splice(i, 1); }
      let vivas = 0; P.forEach((p, i) => { if (p.t < p.T) { vivas++; p.t += dt; const f = Math.exp(-dt * 2.2); p.vx *= f; p.vy = p.vy * f + 95 * dt; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } const u = Math.min(1, p.t / p.T); pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; dado[i * 3] = p.s * (.6 + u * 2.6); dado[i * 3 + 1] = u; dado[i * 3 + 2] = p.g || 0; });
      if (vivas || nuvem.visible) gj.attributes.position.needsUpdate = gj.attributes.dado.needsUpdate = true; nuvem.visible = vivas > 0;
    } };
}
