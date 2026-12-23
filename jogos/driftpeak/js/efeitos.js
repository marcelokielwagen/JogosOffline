// Neve no ar, sulcos do trenó, avalanche, e a física de tombos e pedaços (motor cannon-es).
import * as CANNON from '../../../lib/cannon/cannon-es.js';
import { altura } from './terreno.js';
import { texPuff } from './materiais.js';
const R = (a = 1) => (Math.random() - .5) * 2 * a;

// nuvens de neve macias (avalanche, curvas, batidas)
export class Po {
  constructor(cena, n) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.d = new Float32Array(n * 4); this.vida = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.tam = new Float32Array(n); this.op = new Float32Array(n); this.gr = new Float32Array(n);
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aD', new THREE.BufferAttribute(this.d, 4));
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uE: { value: 500 }, tP: { value: texPuff() }, uC: { value: new THREE.Color('#fff') }, uS: { value: new THREE.Color('#aab8d0') } },
      vertexShader: 'attribute vec4 aD;uniform float uE;varying vec2 vA;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float z=max(.3,-m.z);gl_PointSize=min(uE*aD.x/z,900.);vA=vec2(aD.y*smoothstep(.3,1.6,z),aD.z);}',
      fragmentShader: 'uniform sampler2D tP;uniform vec3 uC,uS;varying vec2 vA;void main(){vec2 c=gl_PointCoord-.5;float s=sin(vA.y),k=cos(vA.y);c=mat2(k,-s,s,k)*c;float a=texture2D(tP,c+.5).a;if(a*vA.x<.004)discard;gl_FragColor=vec4(mix(uS,uC,clamp(.75-(gl_PointCoord.y-.5)*1.1,0.,1.)),a*vA.x);}' });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 5; cena.add(this.o);
  }
  solta(x, y, z, vx, vy, vz, tam, vida, op = .6, grav = 2.5) { const i = this.i; this.i = (i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.vida[i] = this.max[i] = vida * (.7 + Math.random() * .6); this.tam[i] = tam * (.7 + Math.random() * .6); this.op[i] = op; this.gr[i] = grav; this.d[i * 4 + 2] = Math.random() * 6; }
  estouro(x, y, z, n, f, vz = 0) { for (let i = 0; i < n; i++) this.solta(x + R(.5), y + Math.random() * .5, z + R(.5), R(f), Math.random() * f * .9, R(f) + vz, .5 + Math.random() * .9, .9, .7, 5); }
  atualizar(dt, escala, luz, sombra) {
    this.m.uniforms.uE.value = escala; this.m.uniforms.uC.value.copy(luz); this.m.uniforms.uS.value.copy(sombra); const f = Math.exp(-1.6 * dt);
    for (let i = 0; i < this.n; i++) { if (this.vida[i] <= 0) { this.d[i * 4 + 1] = 0; continue; } this.vida[i] -= dt; const k = i * 3, t = 1 - Math.max(0, this.vida[i]) / this.max[i]; this.v[k] *= f; this.v[k + 1] = this.v[k + 1] * f - this.gr[i] * dt; this.v[k + 2] *= f; this.p[k] += this.v[k] * dt; this.p[k + 1] += this.v[k + 1] * dt; this.p[k + 2] += this.v[k + 2] * dt; this.d[i * 4] = this.tam[i] * (.5 + t * 1.6); this.d[i * 4 + 1] = this.op[i] * Math.min(1, t * 9) * (1 - t) ** 1.3; }
    this.g.attributes.position.needsUpdate = this.g.attributes.aD.needsUpdate = true;
  }
  limpar() { this.vida.fill(0); }
}

// flocos caindo numa caixa que acompanha a câmera; com velocidade viram riscos
export class Flocos {
  constructor(cena, n) {
    const p = new Float32Array(n * 6), l = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.set([...a, ...a], i * 6); l[i * 2 + 1] = 1; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aL', new THREE.BufferAttribute(l, 1));
    this.u = { uT: { value: 0 }, uV: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uK: { value: new THREE.Color('#fff') }, uO: { value: .6 } };
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: `attribute float aL;uniform float uT;uniform vec3 uV,uC;varying float vO;void main(){vec3 B=vec3(34.,22.,44.);vec3 p=position*B+vec3(sin(uT*.6+position.y*40.)*.6+uT*.5,-uT*1.7,cos(uT*.5+position.x*30.)*.6);p=mod(p-uC,B)-B*.5;p.z-=12.;vO=smoothstep(36.,14.,length(p))*smoothstep(1.2,4.,length(p))*(.35+.65*fract(position.x*91.));p+=uC;p-=uV*(aL-.5)*.016;p.y+=(aL-.5)*.045;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'uniform vec3 uK;uniform float uO;varying float vO;void main(){gl_FragColor=vec4(uK,vO*uO);}' });
    this.o = new THREE.LineSegments(g, m); this.o.frustumCulled = false; this.o.renderOrder = 6; cena.add(this.o);
  }
  atualizar(t, cam, vel, cor) { this.u.uT.value = t; this.u.uC.value.copy(cam.position); this.u.uV.value.copy(vel); this.u.uK.value.copy(cor); }
}

// dois sulcos que ficam marcados na neve
export class Sulcos {
  constructor(cena, M = 1400) {
    this.M = M; this.n = 0; this.ult = [null, null]; this.ba = null; const g = this.g = new THREE.BufferGeometry(), idx = []; for (let i = 0; i < M; i++) { const v = i * 6; for (const k of [0, 1]) idx.push(v + k, v + k + 1, v + k + 3, v + k + 1, v + k + 4, v + k + 3); }
    this.p = new Float32Array(M * 18); this.a = new Float32Array(M * 6); for (let i = 0; i < M; i++) this.a.set([-1, 0, 1, -1, 0, 1], i * 6); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aF', new THREE.BufferAttribute(this.a, 1)); g.setIndex(idx);
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uC: { value: new THREE.Color('#7f93b8') }, uL: { value: new THREE.Color('#fff') } }, vertexShader: 'attribute float aF;varying float f,z;void main(){f=aF;vec4 m=modelViewMatrix*vec4(position,1.);z=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 uC,uL;varying float f,z;void main(){float a=abs(f),fundo=smoothstep(.68,.38,a),beira=smoothstep(.52,.74,a)*smoothstep(1.,.80,a);vec3 c=mix(uC*(.88-.20*f),uL,beira);gl_FragColor=vec4(c,(fundo*.66+beira*.42)*smoothstep(90.,20.,z));}' });
    this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 1; cena.add(this.o);
  }
  marcar(l, x, y, z, larg) { const u = this.ult[l]; if (!u) { this.ult[l] = [x, y, z]; return; } const dx = x - u[0], dz = z - u[2], L = Math.hypot(dx, dz); if (L < .55) return; if (L > 6) { this.ult[l] = [x, y, z]; return; } const nx = -dz / L * larg, nz = dx / L * larg, k = (this.n++ % this.M) * 18; this.p.set([u[0] - nx, u[1], u[2] - nz, u[0], u[1], u[2], u[0] + nx, u[1], u[2] + nz, x - nx, y, z - nz, x, y, z, x + nx, y, z + nz], k); this.ult[l] = [x, y, z]; this.g.attributes.position.needsUpdate = true; }
  solta() { this.ult = [null, null]; }
  limpar() { this.p.fill(0); this.g.attributes.position.needsUpdate = true; this.solta(); }
}

// física de corpos rígidos: usada nos pedaços que voam e no tombo final
export class Fisica {
  constructor(cena) { this.cena = cena; this.w = new CANNON.World({ gravity: new CANNON.Vec3(0, -16, 0) }); this.w.allowSleep = true; this.w.solver.iterations = 8; this.neve = new CANNON.Material('neve'); this.coisa = new CANNON.Material('coisa'); this.w.addContactMaterial(new CANNON.ContactMaterial(this.neve, this.coisa, { friction: .28, restitution: .22 })); this.w.addContactMaterial(new CANNON.ContactMaterial(this.coisa, this.coisa, { friction: .3, restitution: .25 })); this.itens = []; this.solo = null; }
  // pedaço de relevo de verdade em volta do ponto
  chaoEm(x, d, frente = 70) {
    if (this.solo) this.w.removeBody(this.solo); const s = 2, nx = 22, nd = Math.ceil((frente + 8) / s), x0 = x - nx * s / 2, d0 = d - 8, h = []; for (let i = 0; i <= nx; i++) { h.push([]); for (let j = 0; j <= nd; j++) h[i].push(altura(x0 + i * s, d0 + j * s) + 60 - this.base(d)); }
    const b = new CANNON.Body({ mass: 0, material: this.neve }); b.addShape(new CANNON.Heightfield(h, { elementSize: s })); b.quaternion.setFromEuler(-Math.PI / 2, 0, 0); b.position.set(x0, this.base(d) - 60, -d0); this.w.addBody(b); this.solo = b;
  }
  base(d) { return altura(0, d); }
  corpo(obj, forma, massa, p, v, w, vida = 3.2, dono = false) {
    const b = new CANNON.Body({ mass: massa, material: this.coisa, linearDamping: .12, angularDamping: .25 }); const fs = Array.isArray(forma) ? forma : [[forma]]; for (const [f, o] of fs) b.addShape(f, o ? new CANNON.Vec3(...o) : undefined);
    b.position.set(...p); b.velocity.set(...v); b.angularVelocity.set(...w); this.w.addBody(b); const it = { b, obj, vida, dono }; this.itens.push(it); return it;
  }
  caixa(a, b, c) { return new CANNON.Box(new CANNON.Vec3(a, b, c)); }
  esfera(r) { return new CANNON.Sphere(r); }
  // quebra algo em pedaços que voam para a frente
  estilhaca(tipo, x, y, z, d, v, mat) {
    this.chaoEm(x, d); const n = tipo === 'boneco' ? 7 : 9; for (let i = 0; i < n; i++) {
      let g, f; if (tipo === 'boneco') { const r = .16 + Math.random() * .22; g = this.gB ??= new THREE.IcosahedronGeometry(1, 2); f = this.esfera(r); var m = new THREE.Mesh(g, this.mB ??= new THREE.MeshStandardMaterial({ color: '#eef2f8', roughness: .9 })); m.scale.setScalar(r); }
      else { const l = .35 + Math.random() * .7; g = this.gT ??= new THREE.BoxGeometry(2, 2, 2); f = this.caixa(l, .05, .09); m = new THREE.Mesh(g, this.mT ??= new THREE.MeshStandardMaterial({ color: '#7d5a3e', roughness: .85 })); m.scale.set(l, .05, .09); }
      m.castShadow = true; this.cena.add(m); this.corpo(m, f, 1, [x + R(1.6), y + .4 + Math.random() * .9, z - .5 - Math.random()], [R(6), 3 + Math.random() * 6, -v * (.75 + Math.random() * .5)], [R(12), R(12), R(12)], 2.4);
    }
  }
  passo(dt) { if (!this.itens.length) return; this.w.step(1 / 60, dt, 4); for (let i = this.itens.length; i--;) { const t = this.itens[i]; t.vida -= dt; t.obj.position.copy(t.b.position); t.obj.quaternion.copy(t.b.quaternion); if (t.vida < 0 && !t.dono) { this.w.removeBody(t.b); this.cena.remove(t.obj); this.itens.splice(i, 1); } } }
  limpar() { for (const t of this.itens) { this.w.removeBody(t.b); if (!t.dono) this.cena.remove(t.obj); } this.itens = []; }
}
