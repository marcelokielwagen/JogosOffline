// Efeitos: partículas na placa de vídeo, rastro de energia, onda de choque, marcador de queda e sombra.
import { Texturas, tex } from './texturas.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), c1 = new THREE.Color();

// Um lote só para tudo. tipos: luz (soma brilho: faíscas, energia) ou normal (água, poeira, papel)
//   P.solta({ p, v, abre, n, vida, tam, cor, grav, freio })
export class Particulas {
  constructor(cena, n = 900, luz = false) {
    this.n = n; this.i = 0; this.t = 0; this.novas = 0; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const a = (k, s) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }; this.a = { o: a('aO', 4), v: a('aV', 4), c: a('aC', 4), d: a('aD', 4) }; this.a.o.array.fill(-99);
    this.u = { uT: { value: 0 }, uMapa: { value: tex(Texturas.bolha().cor) } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: luz ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute vec4 aO,aV,aC,aD;uniform float uT;varying vec2 vU;varying vec4 vC;varying float vF;
        void main(){float t=uT-aO.w,k=t/aV.w;vU=position.xy*.5+.5;vF=aD.w;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);vC=vec4(0.);return;}
        float fr=aD.y,e=fr>0.?(1.-exp(-fr*t))/fr:t;vec3 p=aO.xyz+aV.xyz*e;p.y-=.5*aD.x*t*t;p.y=max(p.y,.015);
        float s=aD.z*(vF>.5?1.:mix(.55,1.45,k));vec4 m=modelViewMatrix*vec4(p,1.);vec2 q=position.xy*s;float g=aO.w*57.+k*(vF>.5?9.:1.5);
        vec3 vv=mat3(modelViewMatrix)*(aV.xyz*exp(-fr*t)-vec3(0.,aD.x*t,0.));
        if(vF>1.5){float l=length(vv.xy)+1e-4;vec2 d=vv.xy/l;q=d*position.x*s*(1.+l*.22)+vec2(-d.y,d.x)*position.y*s*.35;}else{float c=cos(g),n=sin(g);q=mat2(c,n,-n,c)*q;if(vF>.5)q.y*=.35+.65*abs(sin(g*1.7));}
        m.xy+=q;gl_Position=projectionMatrix*m;vC=aC;vC.a*=vF>.5&&vF<1.5?1.-smoothstep(.85,1.,k):(1.-k)*(1.-k)*smoothstep(0.,.06,k);}`,
      fragmentShader: `uniform sampler2D uMapa;varying vec2 vU;varying vec4 vC;varying float vF;void main(){float a=(vF>.5&&vF<1.5)?1.:texture2D(uMapa,vU).a;if(a*vC.a<.004)discard;gl_FragColor=vec4(vC.rgb,vC.a*a);}` }));
    this.m.frustumCulled = false; this.m.userData.semAO = true; this.m.renderOrder = luz ? 6 : 5; cena.add(this.m);
  }
  // forma: 0 bolinha, 1 papel picado, 2 risco (faísca, gota rápida)
  solta({ p, v = V(), abre = 1, n = 10, vida = .7, tam = .08, cor = '#ffffff', grav = 9, freio = 0, alfa = 1, forma = 0, caixa = 0, ganho = 1 }) {
    const { o, v: w, c, d } = this.a, L = Array.isArray(cor) ? cor : [cor], r = () => Math.random() * 2 - 1;
    for (let k = 0; k < n; k++) { const i = this.i; this.i = (i + 1) % this.n; let x, y, z; do { x = r(); y = r(); z = r(); } while (x * x + y * y + z * z > 1); o.setXYZW(i, p.x + r() * caixa, p.y + r() * caixa, p.z + r() * caixa, this.t); w.setXYZW(i, v.x + x * abre, v.y + y * abre, v.z + z * abre, vida * (.6 + Math.random() * .6)); c1.set(L[Math.random() * L.length | 0]).multiplyScalar(ganho); c.setXYZW(i, c1.r, c1.g, c1.b, alfa); d.setXYZW(i, grav, freio, tam * (.6 + Math.random() * .8), forma); }
    this.novas += n;
  }
  // manda para a placa de vídeo só as partículas novas deste quadro, e não o lote inteiro
  envia() { const m = Math.min(this.novas, this.n), i = this.i; this.novas = 0; if (!m) return; for (const k in this.a) { const b = this.a[k]; b.clearUpdateRanges(); if (m < this.n) { const a = i - m; if (a >= 0) b.addUpdateRange(a * 4, m * 4); else { b.addUpdateRange(0, i * 4); b.addUpdateRange((a + this.n) * 4, -a * 4); } } b.needsUpdate = true; } }
  atualiza(dt) { this.envia(); this.t += dt; this.u.uT.value = this.t; }
}

// fita de energia atrás de um objeto (cortada Hyper, prancha, roda)
export class Rastro {
  constructor(cena, { n = 26, larg = .16, cor = '#ff8a1e', nucleo = '#fff3c0', ganho = 2.4 } = {}) {
    this.n = n; this.larg = larg; this.pts = []; this.forca = 0; const g = this.g = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage); const uv = new Float32Array(n * 4), I = []; for (let i = 0; i < n; i++) { uv.set([i / (n - 1), 0, i / (n - 1), 1], i * 4); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute('position', this.pos); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(I);
    this.u = { uC: { value: new THREE.Color(cor) }, uN: { value: new THREE.Color(nucleo) }, uF: { value: 0 }, uG: { value: ganho }, uT: { value: 0 } };
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 vU;uniform vec3 uC,uN;uniform float uF,uG,uT;void main(){float b=max(1.-abs(vU.y*2.-1.),0.),k=clamp(1.-vU.x,0.,1.);float l=.75+.25*sin(vU.x*38.+uT*60.+vU.y*5.);float a=pow(b,1.4)*k*k*uF*l;gl_FragColor=vec4(mix(uC,uN,pow(b,3.)*k)*uG,a);}` })); this.m.frustumCulled = false; this.m.userData.semAO = true; this.m.renderOrder = 6; cena.add(this.m);
  }
  liga(f = 1) { this.forca = f; this.pts.length = 0; } desliga() { this.apaga = true; }
  atualiza(dt, p, cam) {
    if (this.apaga) { this.forca = Math.max(0, this.forca - dt * 3.5); if (!this.forca) this.apaga = false; } this.u.uF.value = this.forca; this.u.uT.value += dt; this.m.visible = this.forca > 0; if (!this.m.visible) return;
    if (dt > 0) { this.pts.unshift(p.clone()); if (this.pts.length > this.n) this.pts.length = this.n; } const P = this.pts, a = V(), b = V(), l = V();
    for (let i = 0; i < this.n; i++) { const q = P[Math.min(i, P.length - 1)] || p, r = P[Math.min(i + 1, P.length - 1)] || p; a.copy(q).sub(r); if (a.lengthSq() > 1e-8) { b.copy(cam.position).sub(q); l.crossVectors(a, b).normalize(); } const w = this.larg * (1 - i / this.n * .75); this.pos.setXYZ(i * 2, q.x + l.x * w, q.y + l.y * w, q.z + l.z * w); this.pos.setXYZ(i * 2 + 1, q.x - l.x * w, q.y - l.y * w, q.z - l.z * w); } this.pos.needsUpdate = true;
  }
}

// anel que se abre no impacto
export class Choques {
  constructor(cena, n = 6) { this.L = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k;uniform vec3 c;void main(){float r=length(u),e=mix(.15,.95,1.-pow(1.-k,3.));float a=smoothstep(.16*(1.-k)+.02,0.,abs(r-e))*(1.-k);a+=smoothstep(.5,0.,r)*pow(1.-k,6.);gl_FragColor=vec4(c*2.,a);}' })); m.visible = false; m.userData.semAO = true; m.renderOrder = 7; cena.add(m); return { m, t: 1, d: 1 }; }); this.i = 0; }
  solta(p, { cor = '#ffd27a', raio = 1.6, dur = .45, normal = null } = {}) { const s = this.L[this.i = (this.i + 1) % this.L.length]; s.t = 0; s.d = dur; s.n = normal; s.m.position.copy(p); s.m.scale.setScalar(raio); s.m.material.uniforms.c.value.set(cor); s.m.visible = true; if (normal) s.m.lookAt(p.clone().add(normal)); }
  atualiza(dt, cam) { for (const s of this.L) { if (!s.m.visible) continue; s.t += dt / s.d; if (s.t >= 1) { s.m.visible = false; continue; } s.m.material.uniforms.k.value = s.t; if (!s.n) s.m.quaternion.copy(cam.quaternion); } }
}

// marcador no chão: onde a bola vai cair (o anel fecha conforme a hora do toque chega)
export class Marcador {
  constructor(cena, cor = '#ffe14a') { this.u = { k: { value: 1 }, c: { value: new THREE.Color(cor) }, t: { value: 0 }, a: { value: 1 } }; this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: this.u, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float k,t,a;uniform vec3 c;float b(float e,float w,float r){float f=fwidth(r);return 1.-smoothstep(w-f,w+f,abs(r-e));}
    void main(){float r=length(u),g=atan(u.y,u.x);float s=b(.36,.035,r)*step(.28,fract(g*.6366+t*.35));float q=b(.36+.58*k,.022,r)*(1.-k*.55);float p=(1.-smoothstep(.0,.36,r))*.28;float o=clamp(s+q+p,0.,1.);vec3 f=mix(c,vec3(1.),s*.35);float e=clamp(b(.36,.06,r)+b(.36+.58*k,.04,r),0.,1.)*.35;gl_FragColor=vec4(mix(vec3(.05,.08,.16),f,step(.02,o)),max(o,e)*a);}` })); this.m.rotation.x = -Math.PI / 2; this.m.position.y = .012; this.m.renderOrder = 2; this.m.userData.semAO = true; cena.add(this.m); }
  // falta: 1 = longe da hora, 0 = agora
  mostra(x, z, falta, raio = 1) { this.m.visible = true; this.m.position.x = x; this.m.position.z = z; this.m.scale.setScalar(raio); this.u.k.value = THREE.MathUtils.clamp(falta, 0, 1); } esconde() { this.m.visible = false; } atualiza(dt) { this.u.t.value += dt; }
}

// torcida: centenas de pessoas com volume num desenho só; pulam e batem palmas conforme "animo" (0 a 1)
export function Torcida(lugares, { cores = ['#e5322d', '#ffffff', '#ffd23a', '#1fa6e0', '#2fb56a', '#f2762e', '#7b4be0'], leve = false } = {}, junta, onde) {
  const s = leve ? 6 : 9, esf = new THREE.SphereGeometry(1, s, s - 2), cap = new THREE.CapsuleGeometry(1, 1.1, 3, s); const g = junta([[cap, onde(0, .50, 0, 0, 0, 0, [.165, .20, .12]), '#ffffff'], [esf, onde(0, .76, 0, 0, 0, 0, [.235, .10, .115]), '#ffffff'], [esf, onde(0, 1.02, .02, 0, 0, 0, [.105, .13, .115]), '#ff0000'], [esf, onde(0, 1.055, -.005, 0, 0, 0, [.115, .125, .12]), '#0000ff'], [cap, onde(-.235, .62, .07, -.45, 0, -.12, [.042, .13, .042]), '#fe0000'], [cap, onde(.235, .62, .07, -.45, 0, .12, [.042, .13, .042]), '#fe0000'], [cap, onde(-.09, .28, .14, Math.PI / 2, 0, 0, [.075, .16, .075]), '#00ff00'], [cap, onde(.09, .28, .14, Math.PI / 2, 0, 0, [.075, .16, .075]), '#00ff00'], [cap, onde(-.09, .10, .36, 0, 0, 0, [.055, .11, .06]), '#00ff00'], [cap, onde(.09, .10, .36, 0, 0, 0, [.055, .11, .06]), '#00ff00']]);
  const n = lugares.length, m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .85 }), n), d = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), PE = ['#f0bd98', '#d99a72', '#a86b45', '#6b4128'], CA = ['#1a120c', '#3a2114', '#7a4a22', '#d8a84a', '#2a2a30'], cc = new THREE.Color(), u = { uT: { value: 0 }, uA: { value: 0 } }; const pe = new Float32Array(n * 3), cb = new Float32Array(n * 3);
  lugares.forEach((l, i) => { m.setMatrixAt(i, onde(l.x, l.y, l.z, 0, l.r || 0, 0, .95 + Math.random() * .14)); m.setColorAt(i, cc.set(l.cor || cores[Math.random() * cores.length | 0])); d.setXYZW(i, Math.random() * 6.28, .6 + Math.random() * .8, Math.random(), 0); cc.set(PE[Math.random() * 4 | 0]).toArray(pe, i * 3); cc.set(CA[Math.random() * 5 | 0]).toArray(cb, i * 3); });
  g.setAttribute('aD', d); g.setAttribute('aPe', new THREE.InstancedBufferAttribute(pe, 3)); g.setAttribute('aCb', new THREE.InstancedBufferAttribute(cb, 3)); m.material.vertexColors = true;
  m.material.onBeforeCompile = q => { Object.assign(q.uniforms, u); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aD;attribute vec3 aPe,aCb;uniform float uT,uA;').replace('#include <begin_vertex>', `#include <begin_vertex>
    {float w=sin(uT*(5.+aD.y*4.)+aD.x),a=uA*smoothstep(aD.z*.75,aD.z*.75+.25,uA+.12);transformed.y+=abs(w)*.26*a+sin(uT*1.6*aD.y+aD.x)*.008;if(color.r>.99&&color.g<.01&&position.y<.86){float s=sign(position.x);transformed.y+=a*(.52+.10*w);transformed.x-=s*a*.06;transformed.z-=.04*a;}transformed.x+=sin(uT*aD.y+aD.x)*.012*transformed.y;}`).replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb=color.r<.01?(color.g>.5?vec3(.05,.07,.16):aCb):(color.g<.01?aPe:instanceColor.rgb);'); }; m.frustumCulled = false; m.userData.atualiza = (t, a) => { u.uT.value = t; u.uA.value = a; }; return m;
}
