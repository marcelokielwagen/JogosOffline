// Iara, a mensageira da montanha, o cachorro Tonho e o trenó de encomendas.
import { Atleta, POSTURAS } from '../../sport-games/motor/atleta.js';
import { material, junta, caixa, cano, esculpir, uniao, bola, capsula } from './materiais.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// posturas sentada no trenó (alturas em metros a partir do chão)
const B = { solo: 0, y: .50, z: -.30, qd: [-.10, 0, 0], lo: [.16, 0, 0], pe: [.10, 0, 0], ca: [-.12, 0, 0], b: [.22, -.72, .58], a: [-.10, -.10, .98], c: [.20, .20, .95], n: [.02, -.62, .78], t: [-.5, .08] };
Object.assign(POSTURAS, {
  dpSenta: B,
  dpDeita: { ...B, qd: [-1.12, 0, 0], lo: [.10, 0, 0], pe: [.06, 0, 0], ca: [.62, 0, 0], b: [.20, -.25, .92], a: [-.02, .02, 1], c: [.16, .02, .98], n: [.02, -.25, .95] },
  dpSalta: { ...B, y: .60, qd: [.22, 0, 0], lo: [.26, 0, 0], ca: [-.4, 0, 0], b: [.34, -.60, .66], a: [.02, -.30, .95] },
  dpManobra: { ...B, y: .62, qd: [-.25, 0, 0], pe: [-.12, 0, 0], ca: [-.25, 0, 0], bE: [.62, .74, .05], aE: [.30, .94, .10], bD: [-.2, -.7, .6], aD: [.05, -.3, .95] },
  dpFesta: { ...B, qd: [-.15, 0, 0], pe: [-.14, 0, 0], ca: [-.3, 0, 0], b: [.55, .80, .10], a: [.15, .95, .20] },
  dpAcena: { ...B, qd: [-.05, .25, 0], pe: [0, .3, 0], ca: [-.1, .5, 0], bE: [.72, .55, .25], aE: [.25, .95, .15] },
});

// trenós: mesmas peças, proporções e cores diferentes
export const TRENOS = [
  { id: 'carvalho', nome: 'Carvalho', preco: 0, txt: 'O de sempre: firme e equilibrado', madeira: '#a8713f', metal: '#8d959c', faixa: '#c9472b', vel: 1, curva: 1, pulo: 1 },
  { id: 'andorinha', nome: 'Andorinha', preco: 350, txt: 'Leve: vira bem mais rápido', madeira: '#d9b98a', metal: '#c8ced3', faixa: '#2f8a80', vel: 1, curva: 1.3, pulo: 1.04 },
  { id: 'cabrito', nome: 'Cabrito', preco: 900, txt: 'Salta mais alto e fica mais no ar', madeira: '#6d4630', metal: '#d09a3f', faixa: '#e0a531', vel: 1.03, curva: 1.1, pulo: 1.2 },
  { id: 'trovoada', nome: 'Trovoada', preco: 2000, txt: 'O mais veloz: mais pontos e mais risco', madeira: '#3a3436', metal: '#e8ecef', faixa: '#d63f5c', vel: 1.12, curva: 1.18, pulo: 1.08 },
];
function geoTreno(t) {
  const L = [], w = .34; for (const s of [-1, 1]) {
    L.push([cano([[s * w, .05, -.95], [s * w, .035, -.5], [s * w, .035, .6], [s * w, .10, .95], [s * w * .98, .30, 1.20], [s * w * .92, .47, 1.16], [s * w * .88, .50, 1.02]], .024, 40, 8), t.metal]);
    L.push([cano([[s * w, .085, -.92], [s * w, .075, .6], [s * w, .14, .94], [s * w * .98, .30, 1.15]], .030, 30, 8), t.madeira]);
    for (const z of [-.7, -.05, .6]) L.push([caixa(.045, .20, .07, s * (w - .015), .18, z, 0, 0, s * .10), t.madeira]);
    L.push([cano([[s * .36, .42, -.95], [s * .39, .44, -.2], [s * .37, .42, .45]], .020, 18, 8), t.madeira]); for (const z of [-.8, -.2, .38]) L.push([caixa(.03, .16, .03, s * .375, .35, z), t.metal]);
  }
  for (const z of [-.7, -.05, .6]) L.push([caixa(.72, .045, .08, 0, .265, z), t.madeira]);
  for (let i = -3; i <= 3; i++) L.push([caixa(.088, .026, 1.95, i * .098, .30, -.02), i % 2 ? t.madeira : t.faixa === '' ? t.madeira : new THREE.Color(t.madeira).offsetHSL(0, 0, .04)]);
  L.push([caixa(.10, .012, 1.96, 0, .316, -.02), t.faixa]); L.push([cano([[-.31, .50, 1.02], [0, .53, 1.06], [.31, .50, 1.02]], .024, 14, 8), t.madeira]);
  L.push([caixa(.56, .09, .50, 0, .36, -.34), t.faixa]); L.push([caixa(.50, .03, .44, 0, .41, -.34), '#efe6d6']); return junta(L);
}

// cachorro modelado como massinha: corpo peludo branco e caramelo, sentado
function geoCao() {
  const f = (x, y, z) => { const a = Math.abs(x); let d = capsula(x, y, z, [0, .20, -.17], [0, .42, .05], .155, .135);
    d = uniao(d, bola(a, y, z, .11, .13, -.13, .115, 1.05, 1.15), .07); d = uniao(d, capsula(a, y, z, [.085, .34, .09], [.082, .04, .135], .055, .038), .05); d = uniao(d, bola(a, y, z, .083, .032, .165, .046, .75, 1.35), .03); d = uniao(d, bola(a, y, z, .13, .035, .05, .046, .75, 1.6), .03);
    d = uniao(d, capsula(x, y, z, [0, .44, .06], [0, .60, .12], .115, .095), .07); d = uniao(d, bola(x, y, z, 0, .665, .135, .118, .95, 1.02), .05); d = uniao(d, capsula(x, y, z, [0, .635, .20], [0, .618, .305], .062, .046), .05); d = uniao(d, bola(x, y, z, 0, .575, .25, .036, .6, 1.5), .03);
    d = uniao(d, capsula(a, y, z, [.095, .725, .10], [.145, .62, .115], .034, .042), .025); d = uniao(d, capsula(x, y, z, [0, .12, -.30], [.16, .10, -.44], .05, .055), .06);
    return d + (Math.sin(x * 61 + z * 33) * Math.sin(y * 57 + x * 20) * Math.sin(z * 64)) * .0035; };
  const cor = (x, y, z) => { const a = Math.abs(x), m = Math.sin(x * 9 + 1.7) + Math.sin(z * 11 + y * 5); if (y > .60 && z > .18 && a < .05 + (y - .6) * .12) return '#f1ebe2'; if (y > .55) return z > .255 ? '#f1ebe2' : a > .10 ? '#6e3f20' : '#a9652f'; if (z > .06 && y > .16 && a < .12) return '#f1ebe2'; if (y < .12) return '#f1ebe2'; return m > .25 ? '#a9652f' : '#f1ebe2'; };
  const g = esculpir(f, [-.27, -.04, -.55], [.27, .84, .40], .019, cor), e = []; geoCao.corpo = g;
  for (const s of [-1, 1]) { e.push([new THREE.SphereGeometry(.0165, 14, 10).translate(s * .050, .690, .236), '#120b07']); e.push([new THREE.SphereGeometry(.0045, 6, 5).translate(s * .046, .697, .251), '#ffffff', .8]); }
  e.push([new THREE.SphereGeometry(.024, 14, 10).scale(1.2, .85, .8).translate(0, .640, .350), '#14100e']); e.push([new THREE.SphereGeometry(.022, 12, 8).scale(1, .35, 1.8).translate(0, .568, .312), '#d8737b']);
  e.push([new THREE.TorusGeometry(.112, .036, 10, 26).rotateX(1.25).translate(0, .50, .10), '#d8472b']); e.push([caixa(.10, .17, .025, .04, .40, .215, -.15, 0, .2), '#d8472b']); return junta([[g, '#ffffff'], ...e]);
}

// pelo do Tonho: camadas finas em volta do corpo, cada uma só com as pontas dos fios
function pelagem(geo, n) {
  const g = geo.clone(), k = new Float32Array(n).map((_, i) => (i + 1) / n); g.setAttribute('aCam', new THREE.InstancedBufferAttribute(k, 1));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCam;varying float vC;varying vec3 vL;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vC=aCam;vL=position;float rosto=smoothstep(.56,.64,position.y)*smoothstep(.10,.20,position.z),pata=smoothstep(.16,.05,position.y);float cp=.030*(1.-.80*rosto)*(1.-.6*pata);transformed+=normal*cp*aCam+vec3(0.,-.55,-.30)*cp*aCam*aCam;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vC;varying vec3 vL;float hp(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}`).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q=vL*150.;q.xy+=sin(q.yz*.13)*1.5;vec3 ce=floor(q);float al=hp(ce+11.),d=length(fract(q)-.5);if(al<vC*.92||d>.66*(1.15-vC))discard;diffuseColor.rgb*=.52+.56*vC+.16*(hp(ce+5.)-.5);`); };
  const o = new THREE.InstancedMesh(g, m, n), I = new THREE.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, I); o.frustumCulled = false; o.receiveShadow = true; return o;
}

export class Heroi {
  constructor(cena, mod, leve) {
    this.raiz = new THREE.Group(); this.gira = new THREE.Group(); this.gira.position.y = .5; this.dentro = new THREE.Group(); this.dentro.position.y = -.5; this.gira.add(this.dentro); this.raiz.add(this.gira); this.raiz.rotation.order = 'YXZ'; cena.add(this.raiz);
    this.virado = new THREE.Group(); this.virado.rotation.y = Math.PI; this.dentro.add(this.virado); // os modelos olham para +z; a descida é para -z
    this.mTreno = material({ grao: 'madeira', neve: 0, rug: .5 }); this.treno = new THREE.Mesh(geoTreno(TRENOS[0]), this.mTreno); this.treno.castShadow = this.treno.receiveShadow = true;
    const a = this.a = new Atleta({ sexo: 'ela', roupa: ['moletom', 'calca', 'tenis'], cabelo: 'rabo', altura: 1, leve, cores: { pele: '#c68a61', cabelo: '#24150e', olho: '#5a3b22', camisa: '#d9572b', detalhe: '#f4e6cf', short: '#2c3a40', tenis: '#4a3325', sola: '#1d1713', numero: '#d9572b' } }); a.ir('dpSenta', .01);
    // gorro de lã, óculos na testa, mochila e cachecol ao vento
    const la = material({ grao: 'tecido', neve: .05, rug: 1 }), gorro = []; for (let i = 0; i < 30; i++) { const an = i / 30 * 6.283; gorro.push([cano([[Math.cos(an) * .118, .03, Math.sin(an) * .126], [Math.cos(an) * .121, .075, Math.sin(an) * .13], [Math.cos(an) * .098, .155, Math.sin(an) * .106], [Math.cos(an) * .03, .205, Math.sin(an) * .03]], .0155, 8, 5), i % 2 ? '#2f8a80' : '#37998e']); } gorro.push([new THREE.SphereGeometry(.112, 20, 14).scale(1, 1.15, 1.07).translate(0, .075, 0), '#2a776e']); gorro.push([new THREE.TorusGeometry(.121, .026, 8, 34).rotateX(1.571).scale(1, 1, 1.07).translate(0, .045, 0), '#f1e6d2']); for (let i = 0; i < 40; i++) { const t = Math.acos(1 - 2 * (i + .5) / 40), p = i * 2.4; gorro.push([new THREE.SphereGeometry(.02, 6, 5).translate(Math.sin(t) * Math.cos(p) * .036, .238 + Math.cos(t) * .036, Math.sin(t) * Math.sin(p) * .036), '#f1e6d2']); }
    const G = new THREE.Mesh(junta(gorro), la); G.castShadow = true; G.position.set(0, .098, .006); G.rotation.x = -.12; a.ossos[4].add(G);
    const oc = new THREE.Mesh(junta([[new THREE.TorusGeometry(.123, .012, 6, 30).rotateX(1.571).scale(1, 1, 1.08), '#23201f'], [new THREE.CapsuleGeometry(.030, .10, 6, 14).rotateZ(1.571).scale(1, 1, .5).translate(0, 0, .128), '#e8a13c']]), material({ neve: 0, rug: .15 })); oc.position.set(0, .165, .004); oc.rotation.x = -.22; a.ossos[4].add(oc);
    const mo = new THREE.Mesh(junta([[new THREE.CapsuleGeometry(.12, .20, 6, 16).scale(1.15, 1, .72), '#5b4630'], [caixa(.24, .10, .05, 0, -.02, -.095), '#6d563c'], [new THREE.CylinderGeometry(.058, .058, .32, 16).rotateZ(1.571).translate(0, .22, -.01), '#2f8a80'], [caixa(.03, .12, .012, .07, .1, -.088), '#d9b36a'], [caixa(.03, .12, .012, -.07, .1, -.088), '#d9b36a']]), material({ grao: 'tecido', neve: .12, rug: .9 })); mo.castShadow = true; mo.position.set(0, .05, -.215); a.ossos[2].add(mo);
    // colete acolchoado por cima do moletom
    const pf = []; for (let i = 0; i <= 60; i++) { const t = i / 60, y = -.27 + t * .44, r = (.158 + .022 * Math.sin(t * 2.6)) * (t > .93 ? 1 - (t - .93) * 3.5 : 1) + .013 * Math.abs(Math.sin(t * Math.PI * 6)); pf.push(new THREE.Vector2(r, y)); }
    const col = new THREE.Mesh(junta([[new THREE.LatheGeometry(pf, 36).scale(1.10, 1, .86), '#28525a'], [caixa(.014, .40, .02, 0, -.05, .150), '#e9c46a'], ...[-1, 1].map(s => [cano([[s * .088, .08, .128], [s * .104, .165, .09], [s * .110, .205, .0], [s * .104, .165, -.09], [s * .088, .08, -.128]], .044, 18, 10), '#28525a'])]), material({ grao: 'tecido', neve: 0, rug: .62, side: THREE.DoubleSide })); col.castShadow = col.receiveShadow = true; col.position.set(0, .0, .012); a.ossos[2].add(col);
    const gola = new THREE.Mesh(new THREE.TorusGeometry(.088, .036, 10, 26).rotateX(1.45), new THREE.MeshStandardMaterial({ color: '#f0b93f', roughness: 1 })); gola.castShadow = true; gola.position.set(0, .015, .012); a.ossos[3].add(gola);
    this.cao = new THREE.Mesh(geoCao(), material({ neve: 0, rug: .95 })); this.cao.castShadow = this.cao.receiveShadow = true; this.cao.position.set(0, .31, .58); this.cao.scale.setScalar(.86); this.cao.add(pelagem(geoCao.corpo, leve ? 8 : 14)); this.mola = 0; this.molaV = 0; this.eraAr = false; this.quedaV = 0;
    this.virado.add(this.treno, a.raiz, this.cao);
    this.pac = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(mod.G.pacote, mod.mat('pacote')); m.castShadow = true; m.visible = false; m.position.set(i < 4 ? (i % 2 - .5) * .36 : 0, .53 + Math.floor(i / 2) * .36, -.80); m.scale.setScalar(.56 + (i % 3) * .05); m.rotation.y = (i - 2) * .12; this.virado.add(m); this.pac.push(m); }
    // cachecol: fita simulada
    const n = this.nF = 12, g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); for (let i = 0; i < n - 1; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setIndex(idx); this.fita = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#f0b93f', side: THREE.DoubleSide, roughness: 1 })); this.fita.frustumCulled = false; this.fita.castShadow = true; cena.add(this.fita); this.pts = Array.from({ length: n }, () => ({ p: V(0, 0, 0), v: V(0, 0, 0) }));
    // rédeas da mão até a ponta do trenó
    this.corda = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)), new THREE.LineBasicMaterial({ color: '#2a1d14' })); this.corda.frustumCulled = false; cena.add(this.corda);
    this.escudo = new THREE.Mesh(new THREE.SphereGeometry(1.55, 40, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uF: { value: 0 }, uT: { value: 0 } }, vertexShader: 'varying vec3 n,v,p;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,v,p;uniform float uF,uT;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.6);gl_FragColor=vec4(vec3(.55,.9,1.)*(1.+f),uF*(f*.75+.06+.05*sin(p.y*14.+uT*5.)));}' })); this.escudo.position.y = .75; this.raiz.add(this.escudo); this.t = 0; this.freioCao = 0;
  }
  trocar(t) { this.treno.geometry.dispose(); this.treno.geometry = geoTreno(t); }
  pacotes(n) { this.pac.forEach((p, i) => p.visible = i < n); }
  // e: { x,y,z, yaw, rola, arfa, gira (mortal), piao, v, clipe, escudo }
  atualizar(dt, e) {
    this.t += dt; const r = this.raiz; r.position.set(e.x, e.y, e.z); r.rotation.set(e.arfa, e.yaw + e.piao, e.rola); this.gira.rotation.x = e.gira; this.gira.position.y = .5;
    // peso: o corpo afunda no pouso e volta como mola; o trenó treme com o chão e a velocidade
    if (this.eraAr && !e.ar) this.molaV -= Math.min(2.6, Math.max(0, -this.quedaV) * .16); this.eraAr = e.ar; this.quedaV = e.vy; const pd0 = Math.min(dt, 1 / 30); this.molaV += (-this.mola * 210 - this.molaV * 15) * pd0; this.mola = Math.max(-.13, Math.min(.06, this.mola + this.molaV * pd0));
    const tr = e.ar || e.parado ? 0 : Math.min(1, e.v / 38) * (1 - e.gelo * .6), T = this.t * (9 + e.v * .5); r.rotation.x += Math.sin(T * 1.31) * .010 * tr + Math.sin(T * .47) * .012 * tr; r.rotation.z += Math.sin(T * .83 + 2) * .013 * tr; r.position.y += Math.abs(Math.sin(T * .71)) * .012 * tr; const montado = this.a.raiz.parent === this.virado; if (montado) this.a.raiz.position.y = this.mola + Math.sin(T * 1.31 - .9) * .006 * tr;
    const a = this.a; a.ir(e.clipe, e.clipe === 'dpDeita' ? .12 : .2); a.olhar = null; a.atualiza(dt); const o = a.ossos; o[2].rotateZ(-e.rola * .55); o[1].rotateZ(-e.rola * .35); o[4].rotateY(-e.yaw * .7 - e.rola * .3); o[1].rotateX(-this.mola * 1.6); o[4].rotateX(this.mola * 1.3);
    const q = Math.sin(this.t * (7 + e.v * .25)) * Math.min(1, e.v / 30) * .018; this.cao.rotation.set(-.06 + q * 2 + (e.clipe === 'dpDeita' ? .28 : 0), Math.sin(this.t * .9) * .10 - e.rola * .5, -e.rola * .8); if (this.cao.parent === this.virado) this.cao.position.y = .31 + Math.abs(q) * .6 + this.mola * .35; this.cao.scale.y = .86 * (e.clipe === 'dpDeita' ? .72 : 1);
    r.updateMatrixWorld(true);
    // cachecol
    const an = V(0, .02, -.09).applyMatrix4(o[3].matrixWorld), ven = V(-Math.sin(e.yaw) * -1, 0, 1).normalize().multiplyScalar(6 + e.v * .9), L = .072, P = this.pts; if (P[0].p.distanceTo(an) > 6) P.forEach((k, i) => { k.p.copy(an); k.p.z += i * L; k.v.set(0, 0, 0); }); P[0].p.copy(an); const at = this.fita.geometry.attributes.position; for (let i = 1; i < P.length; i++) { const k = P[i], b = P[i - 1].p; k.p.x += (Math.sin(this.t * 11 - i * .9) * .55 + ven.x * .1) * dt * i * .22; k.p.y += (Math.sin(this.t * 8.3 - i * .7) * .5 - .5) * dt * i * .16; k.p.z += ven.z * dt; const d = k.p.clone().sub(b).normalize(); k.p.copy(b).addScaledVector(d, L); }
    for (let i = 0; i < P.length; i++) { const w = .055, p = P[i].p, tw = Math.sin(this.t * 6 - i * .5) * .5; at.setXYZ(i * 2, p.x - w * Math.cos(tw), p.y - w * Math.sin(tw), p.z); at.setXYZ(i * 2 + 1, p.x + w * Math.cos(tw), p.y + w * Math.sin(tw), p.z); } at.needsUpdate = true; this.fita.geometry.computeVertexNormals();
    const c = this.corda.geometry.attributes.position, me = a.mao('E'), md = a.mao('D'), m = this.virado.matrixWorld, pe = V(.31, .5, 1.02).applyMatrix4(m), pd = V(-.31, .5, 1.02).applyMatrix4(m), ml = me.clone().lerp(md, .5); ml.y -= .05; [pe, pe.clone().lerp(me, .5).setY(pe.y * .5 + me.y * .5 - .03), me, md, pd.clone().lerp(md, .5), pd].forEach((p, i) => c.setXYZ(i, p.x, p.y, p.z)); c.needsUpdate = true;
    const u = this.escudo.material.uniforms; u.uT.value = this.t; u.uF.value += ((e.escudo ? 1 : 0) - u.uF.value) * Math.min(1, dt * 8); this.escudo.visible = u.uF.value > .01;
  }
}
