// Fumaça, poeira, fogo, faíscas, clarões e tremor da câmera.
/* global THREE */
export function criarEfeitos({ cena, T, movel }) {
  const MAX = movel ? 420 : 900, ps = []; let cab = 0;
  for (let i = 0; i < MAX; i++) ps.push({ v: 0 });
  const g = new THREE.BufferGeometry(), P = new Float32Array(MAX * 3), C = new Float32Array(MAX * 4), D = new Float32Array(MAX * 3);
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('cor', new THREE.BufferAttribute(C, 4)); g.setAttribute('dad', new THREE.BufferAttribute(D, 3));
  const u = { uM: { value: T.fumaca }, uH: { value: 800 }, uLuz: { value: new THREE.Color(1, 1, 1) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 cor;attribute vec3 dad;varying vec4 vC;varying vec2 vD;uniform float uH;void main(){vec4 q=modelViewMatrix*vec4(position,1.);vC=cor;vD=dad.yz;gl_PointSize=min(dad.x*uH/max(.1,-q.z),900.);vC.a*=smoothstep(.8,3.,-q.z);gl_Position=projectionMatrix*q;}',
    fragmentShader: 'uniform sampler2D uM;varying vec4 vC;varying vec2 vD;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vD.x),s=sin(vD.x);float a=texture2D(uM,mat2(c,-s,s,c)*p+.5).a*vC.a;if(a<.004)discard;float vol=.78+.4*(.5-gl_PointCoord.y);gl_FragColor=vec4(vC.rgb*a*mix(vol,1.,vD.y),a*(1.-vD.y));}' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 8; cena.add(pts);
  const r = (a, b) => a + Math.random() * (b - a);
  function por(o) { const p = ps[cab]; cab = (cab + 1) % MAX; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, v: 1, a: .5, t0: 1, t1: 3, r: 1, g: 1, b: 1, ad: 0, gr: 0, ar: 1.5, rot: r(0, 6), vr: r(-.6, .6) }, o); }
  const luzes = [0, 1].map(() => { const l = new THREE.PointLight(0xffa050, 0, 45, 1.6); cena.add(l); return l; }); let li = 0;
  const F = {
    tremor: 0, luz: u.uLuz.value,
    altura(h, fov) { u.uH.value = h / (2 * Math.tan(fov * Math.PI / 360)); },
    poeira(p, n, f = 1, cor = [.6, .55, .48]) { for (let i = 0; i < n; i++) { const k = r(.75, 1.1), l = u.uLuz.value; por({ x: p.x + r(-.7, .7) * f, y: p.y + r(-.5, .6) * f, z: p.z + r(-.7, .7) * f, vx: r(-3, 3) * f, vy: r(.2, 3) * f, vz: r(-3, 3) * f, v: r(1.1, 2.8), a: r(.22, .48), t0: r(.8, 1.6) * f, t1: r(3, 5.5) * f, r: cor[0] * k * l.r, g: cor[1] * k * l.g, b: cor[2] * k * l.b, ar: 2.2, gr: .4 }); } },
    rastro(p, tipo) { if (tipo === 'fogo' || tipo === 'barril') por({ ...xyz(p, .15), vy: .6, v: r(.25, .5), a: .8, t0: .9, t1: .2, r: 5, g: 1.8, b: .35, ad: 1 }); const c = tipo === 'fogo' ? .12 : .55; por({ ...xyz(p, .15), v: r(.6, 1.3), a: tipo === 'fogo' ? .4 : .16, t0: .5, t1: 1.7, r: c, g: c, b: c }); },
    chama(p, t = 1) { por({ ...xyz(p, .4 * t), vy: r(1.4, 3.2), v: r(.35, .8), a: r(.5, .9), t0: r(.8, 1.5) * t, t1: .25, r: r(3, 6), g: r(1, 2), b: .25, ad: 1, ar: .4 }); if (Math.random() < .3) por({ ...xyz(p, .5), y: p.y + 1, vy: r(1.5, 3), vx: .8, v: r(1.5, 3), a: .3, t0: .8, t1: 3.2, r: .07, g: .065, b: .06, ar: .3 }); },
    faisca(p, n) { for (let i = 0; i < n; i++) por({ ...xyz(p, .2), vx: r(-9, 9), vy: r(1, 11), vz: r(-9, 9), v: r(.3, .9), a: 1, t0: .22, t1: .06, r: 9, g: 4.5, b: 1.2, ad: 1, gr: 14, ar: .4 }); },
    respingo(p, n) { for (let i = 0; i < n; i++) por({ ...xyz(p, .6), vx: r(-3, 3), vy: r(5, 15), vz: r(-3, 3), v: r(.7, 1.5), a: .5, t0: .5, t1: 1.5, r: .8, g: .88, b: .95, gr: 14, ar: .3 }); },
    explosao(p, f = 1) {
      for (let i = 0; i < 34; i++) { const a = r(0, 6.28), e = r(-.3, 1), k = r(3, 15) * f; por({ ...xyz(p, .5), vx: Math.cos(a) * k * (1 - e * .4), vy: e * k + 2, vz: Math.sin(a) * k * (1 - e * .4), v: r(.3, .85), a: r(.6, 1), t0: r(1.3, 2.6) * f, t1: r(2.5, 4) * f, r: r(5, 9), g: r(1.8, 3.4), b: r(.3, .8), ad: 1, ar: 4.5 }); }
      for (let i = 0; i < 34; i++) { const a = r(0, 6.28), k = r(2, 9) * f, c = r(.05, .17); por({ ...xyz(p, 1), vx: Math.cos(a) * k, vy: r(1, 8) * f, vz: Math.sin(a) * k, v: r(1.8, 4.4), t: -r(0, .12), a: r(.4, .75), t0: 1.5 * f, t1: r(4.5, 8) * f, r: c, g: c * .95, b: c * .9, ar: 2.4, gr: -.5 }); }
      F.faisca(p, 34); F.clarao(p, 900 * f); F.tremor = Math.min(1.6, F.tremor + .95 * f);
    },
    clarao(p, f) { const l = luzes[li++ % 2]; l.position.copy(p).y += 1.5; l.intensity = f; },
    passo(dt) {
      for (const l of luzes) l.intensity *= Math.exp(-dt * 6); F.tremor *= Math.exp(-dt * 3.2);
      for (let i = 0; i < MAX; i++) {
        const p = ps[i], j = i * 3; if (p.v <= 0 || (p.t += dt) >= p.v || p.t < 0) { D[j] = 0; C[i * 4 + 3] = 0; if (p.t >= p.v) p.v = 0; continue; }
        const k = Math.exp(-p.ar * dt); p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
        const f = p.t / p.v; P[j] = p.x; P[j + 1] = p.y; P[j + 2] = p.z; D[j] = p.t0 + (p.t1 - p.t0) * Math.sqrt(f); D[j + 1] = p.rot; D[j + 2] = p.ad;
        C[i * 4] = p.r; C[i * 4 + 1] = p.g; C[i * 4 + 2] = p.b; C[i * 4 + 3] = p.a * Math.min(1, f * 12) * (1 - f) * (p.ad ? 1 : 1 - f * .3);
      }
      g.attributes.position.needsUpdate = g.attributes.cor.needsUpdate = g.attributes.dad.needsUpdate = true;
    }
  };
  const xyz = (p, e) => ({ x: p.x + r(-e, e), y: p.y + r(-e, e), z: p.z + r(-e, e) });
  return F;
}
