// Céu, sol, montanhas, água, árvores, capim e clima.
/* global THREE */
import { sorte, semear } from './texturas.js';
import { CENARIOS } from './dados.js';
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const NIVEL_AGUA = -5;

// ruído simples para as montanhas
const G = new Float32Array(65536); semear(99); for (let i = 0; i < G.length; i++) G[i] = sorte();
const v2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), g = (p, q) => G[((q & 255) << 8) | (p & 255)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
const fb = (x, y, o) => { let s = 0, p = .5; for (let k = 0; k < o; k++) { s += v2(x, y) * p; x = x * 2.03 + 17; y = y * 2.03 + 9; p *= .5; } return s; };
const crista = (x, y, o) => { let s = 0, p = .5, w = 1; for (let k = 0; k < o; k++) { let n = 1 - Math.abs(v2(x, y) * 2 - 1); n *= n * w; w = Math.min(1, n * 1.8); s += n * p; x = x * 2.07 + 31; y = y * 2.07 + 11; p *= .5; } return s; };

export function altura(x, z, c) {
  const fora = Math.hypot(Math.max(0, Math.abs(x) - 78), Math.max(0, Math.abs(z) - 24));
  const rio = sm(25, 9, Math.abs(x + Math.sin(z * .028) * 9 * sm(20, 60, Math.abs(z))));
  let h = fora > 0 ? (fb(x * .03, z * .03, 4) - .42) * 12 * sm(0, 40, fora) : 0;
  let m = sm(25, 270, fora) * (1 - rio * sm(330, 120, Math.abs(z)) * .92);
  if (c.mar) { const p = sm(-20, 90, z + x * .1); m *= p; h -= (1 - p) * sm(6, 46, fora) * 20; }
  h += m * (crista(x * .0062 + 3.1, z * .0062 + 7.7, 7) * c.monte * 1.5 + 4);
  return h * (1 - rio * .85) - rio * 9 * (1 - m * .5);
}

const CEU = `
uniform vec3 uAlto,uBaixo,uHalo,uSol;uniform float uNuvem,uT,uRaio;uniform sampler2D uR;varying vec3 vD;
float nuv(vec2 p){return texture2D(uR,p*.11+uT*.0011).r*.62+texture2D(uR,p*.37-uT*.0007).b*.26+texture2D(uR,p*1.3).b*.12;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);
 vec3 c=mix(uBaixo,uAlto,pow(smoothstep(0.,.75,y),.55));
 float s=max(dot(d,uSol),0.);c+=uHalo*(pow(s,7.)*.22+pow(s,60.)*.4);
 vec2 p=d.xz/(y+.16)*1.1;float q=nuv(p),b=1.-uNuvem;float k=smoothstep(b,b+.26,q)*smoothstep(.015,.2,d.y);
 float som=clamp((nuv(p+uSol.xz*.16)-b)*2.6,0.,1.);
 vec3 luz=mix(uBaixo*1.25+uHalo*.42,(uAlto+uBaixo)*.4,som*.85);luz+=uHalo*pow(s,10.)*(1.-som)*.9;
 c=mix(c,luz,k*.93);c+=uHalo*9.*smoothstep(.99945,.9998,s)*(1.-k);c+=vec3(.7,.8,1.)*uRaio*(.25+k*.9);
 gl_FragColor=vec4(c,1.);}`;

export function criarCenario({ R, cena, T, movel }) {
  const grupo = new THREE.Group(); cena.add(grupo);
  const uCeu = { uAlto: { value: new THREE.Vector3() }, uBaixo: { value: new THREE.Vector3() }, uHalo: { value: new THREE.Vector3() }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uNuvem: { value: .5 }, uT: { value: 0 }, uRaio: { value: 0 }, uR: { value: T.ruido } };
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(1300, 48, 24), new THREE.ShaderMaterial({ uniforms: uCeu, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: CEU }));
  ceu.renderOrder = -10; ceu.frustumCulled = false; cena.add(ceu);
  const pm = new THREE.PMREMGenerator(R); let amb = null;
  const sol = new THREE.DirectionalLight(0xffffff, 4); sol.castShadow = true; const q = movel ? 1536 : 3072; sol.shadow.mapSize.set(q, q);
  Object.assign(sol.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 10, far: 320 }); sol.shadow.bias = -.0004; sol.shadow.normalBias = .06; cena.add(sol, sol.target);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x555544, .25); cena.add(hemi);
  cena.fog = new THREE.FogExp2(0xffffff, .002);
  const tempo = { value: 0 }; let c = CENARIOS.vale, clima = null, proxRaio = 6, aoRaio = null; const dir = new THREE.Vector3();

  // ---------- chão ----------
  const solos = { grama: T.grama, neve: T.neve, areia: T.areia };
  const uS = { uSolo: { value: null }, uRocha: { value: T.rocha }, uRu: { value: T.ruido }, uTS: { value: new THREE.Vector3() }, uTR: { value: new THREE.Vector3() }, uNev: { value: 999 }, uMolhado: { value: 0 } };
  const matSolo = new THREE.MeshStandardMaterial({ roughness: 1, normalMap: T.rochaN, normalScale: new THREE.Vector2(.55, .55) });
  matSolo.onBeforeCompile = s => {
    Object.assign(s.uniforms, uS);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;varying vec3 vNm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMu=(modelMatrix*vec4(position,1.)).xyz;vNm=normalize(mat3(modelMatrix)*normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMu;varying vec3 vNm;uniform sampler2D uSolo,uRocha,uRu;uniform vec3 uTS,uTR;uniform float uNev,uMolhado;float gRocha;`)
      .replace('#include <map_fragment>', `
      vec2 p=vMu.xz;vec3 mac=texture2D(uRu,p*.0071).rgb,mac2=texture2D(uRu,p*.031).rgb;
      vec3 s1=texture2D(uSolo,p*.16).rgb,s2=texture2D(uSolo,vec2(p.y,-p.x)*.047+.3).rgb;vec3 so=mix(s1,s2,.4);so=mix(vec3(dot(so,vec3(.3,.59,.11))),so,.68)*uTS*(.62+mac.r*.45+mac2.g*.35);
      so=mix(so,so*vec3(1.18,1.0,.62),smoothstep(.45,.8,mac.g)*.6);
      vec3 w=abs(vNm);w=pow(w,vec3(4.));w/=w.x+w.y+w.z;
      vec3 ro=(texture2D(uRocha,vMu.zy*.05).rgb*w.x+texture2D(uRocha,p*.05).rgb*w.y+texture2D(uRocha,vMu.xy*.05).rgb*w.z);
      vec3 rf=texture2D(uRocha,vMu.zy*.23).rgb*w.x+texture2D(uRocha,p*.23).rgb*w.y+texture2D(uRocha,vMu.xy*.23).rgb*w.z;ro*=rf*2.1;
      ro*=mix(vec3(1.),texture2D(uRocha,vMu.xy*.011+vMu.z*.007).rgb*1.9,.6)*uTR*1.15;
      gRocha=smoothstep(.12,.3,1.-vNm.y+(mac2.b-.5)*.16);gRocha=max(gRocha,smoothstep(-3.2,-5.2,vMu.y+mac2.r*1.5)*.85);
      vec3 cc=mix(so,ro,gRocha);
      float nv=smoothstep(uNev-14.,uNev+16.,vMu.y+(mac.b-.5)*40.)*smoothstep(.5,.78,vNm.y+(mac2.g-.5)*.3);cc=mix(cc,vec3(.86,.9,.96),nv);
      cc*=1.-uMolhado*.35;cc*=mix(1.,.5,smoothstep(-4.2,-5.,vMu.y));diffuseColor.rgb*=cc;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.97,.86,gRocha);roughnessFactor-=uMolhado*(.35+.4*smoothstep(.55,.75,texture2D(uRu,vMu.xz*.05).r)*step(.97,vNm.y));');
  };
  const n = movel ? 190 : 270, geoSolo = new THREE.PlaneGeometry(2, 2, n, n); geoSolo.rotateX(-Math.PI / 2);
  { const p = geoSolo.attributes.position, e = t => Math.sign(t) * (Math.abs(t) * 95 + Math.pow(Math.abs(t), 3.2) * 520); for (let i = 0; i < p.count; i++) p.setXYZ(i, e(p.getX(i)), 0, e(p.getZ(i))); const u = geoSolo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .13, p.getZ(i) * .13); }
  const chao = new THREE.Mesh(geoSolo, matSolo); chao.receiveShadow = true; chao.frustumCulled = false; grupo.add(chao);

  // ---------- água ----------
  const matAgua = new THREE.MeshStandardMaterial({ color: 0x1d4a4c, roughness: .07, metalness: .0, normalMap: T.agua, transparent: true, opacity: .93, envMapIntensity: 1.5 });
  matAgua.onBeforeCompile = s => {
    s.uniforms.uT = tempo;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMu=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMu;uniform float uT;').replace('#include <normal_fragment_maps>', `
      vec3 a=texture2D(normalMap,vMu.xz*.06+vec2(uT*.012,uT*.03)).xyz*2.-1.,b=texture2D(normalMap,vMu.zx*.021-vec2(uT*.011,uT*.006)).xyz*2.-1.;
      vec2 o=(a.xy+b.xy)*.2/(1.+length(vViewPosition)*.004);normal=normalize((viewMatrix*vec4(o.x,1.,o.y,0.)).xyz);`);
  };
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), matAgua); agua.position.y = NIVEL_AGUA; agua.receiveShadow = true; grupo.add(agua);

  // ---------- árvores, pedras e capim ----------
  const vento = (mat, f) => { mat.onBeforeCompile = s => { s.uniforms.uT = tempo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;float k=${f};transformed.x+=k*(sin(uT*1.7+ip.x*.21+ip.z*.13)+.4*sin(uT*4.3+ip.z));transformed.z+=k*.6*cos(uT*1.3+ip.z*.3);\n#endif`); }; return mat; };
  const juntar = gs => { const P = [], Nn = [], U = [], I = []; let b = 0; for (const g of gs) { P.push(...g.attributes.position.array); Nn.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); for (const i of g.index.array) I.push(i + b); b += g.attributes.position.count; } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(I); return o; };
  const folhas = [];
  const AND = movel ? 12 : 16;
  for (let t = 0; t < AND; t++) {
    const q = t / AND, y = .9 + q * 9.5, L = 3.3 * Math.pow(1 - q, .85) + .35, k = t < AND * .6 ? 8 : 6;
    for (let i = 0; i < k; i++) { const g = new THREE.PlaneGeometry(L, L * .78 + .2, 2, 1); g.translate(L / 2, 0, 0); g.rotateX(-Math.PI / 2 + (i % 2 ? .35 : -.35)); g.rotateZ(-.42 - (1 - q) * .16 + Math.sin(t * 7.3 + i * 4.1) * .12); g.rotateY(i / k * 6.283 + t * 1.1 + Math.sin(i * 9.7 + t) * .2); g.translate(0, y, 0); const nn = g.attributes.normal, pp = g.attributes.position; for (let j = 0; j < nn.count; j++) { const v = new THREE.Vector3(pp.getX(j), .9, pp.getZ(j)).normalize(); nn.setXYZ(j, v.x, v.y, v.z); } folhas.push(g); }
  }
  const maxArv = movel ? 420 : 900, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Pp = new THREE.Vector3(), S = new THREE.Vector3(), cor = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0);
  const matFolha = vento(new THREE.MeshStandardMaterial({ map: T.ramo, alphaTest: .35, side: THREE.DoubleSide, roughness: .95 }), 'position.y*.012');
  const copas = new THREE.InstancedMesh(juntar(folhas), matFolha, maxArv), troncos = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .24, 10.6, 6).translate(0, 5.3, 0), new THREE.MeshStandardMaterial({ color: 0x3d3227, roughness: 1 }), maxArv);
  copas.castShadow = troncos.castShadow = true; copas.receiveShadow = true;
  const gp = new THREE.IcosahedronGeometry(1, 3); { const p = gp.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .72 + fb(x * 1.3 + 9, y * 1.3 + z * 1.7 + 5, 4) * .65; p.setXYZ(i, x * k, y * k * .72, z * k); } gp.computeVertexNormals(); }
  const pedras = new THREE.InstancedMesh(gp, new THREE.MeshStandardMaterial({ map: T.rocha, normalMap: T.rochaN, roughness: .95 }), 170); pedras.castShadow = pedras.receiveShadow = true;
  const tufo = juntar([0, 1.05, 2.1].map(a => { const g = new THREE.PlaneGeometry(1.5, .75); g.translate(0, .34, 0); g.rotateY(a); const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); return g; }));
  const maxCap = movel ? 3500 : 11000, capim = new THREE.InstancedMesh(tufo, vento(new THREE.MeshStandardMaterial({ map: T.capim, alphaTest: .42, side: THREE.DoubleSide, roughness: 1 }), 'position.y*position.y*.16'), maxCap); capim.receiveShadow = true;
  for (const m of [copas, troncos, pedras, capim]) { m.frustumCulled = false; grupo.add(m); }
  const castelo = (x, z) => (x > 31 && x < 56 && Math.abs(z) < 11) || (x < -49 && x > -72 && Math.abs(z) < 11);

  function plantar() {
    semear(1234); let a = 0;
    const na = Math.round(maxArv * Math.min(1, c.arvores));
    for (let t = 0; t < 30000 && a < na; t++) {
      const r = 30 + Math.pow(sorte(), 1.5) * 330, g = sorte() * 6.283, x = Math.cos(g) * r * 1.15, z = Math.sin(g) * r; if (Math.abs(z) < 21 && Math.abs(x) < 90) continue; if (x < -20 && x > -90 && Math.abs(z) < 26) continue; if (Math.hypot(x - 44, z) < (z > -6 ? 54 : 30) || (z > 0 && Math.hypot(x + 58, z) < 54) || (z > 0 && z < 48 && Math.abs(x) < 30)) continue;
      const h = altura(x, z, c); if (h < -2.5 || h > c.monte * .62 || Math.abs(altura(x + 3, z, c) - h) > 2.8 || fb(x * .02 + 40, z * .02, 3) < .4) continue;
      const s = .75 + sorte() * .85; M.compose(Pp.set(x, h - .3, z), Q.setFromAxisAngle(Y, sorte() * 6.283), S.set(s, s * (.9 + sorte() * .35), s)); copas.setMatrixAt(a, M); troncos.setMatrixAt(a, M);
      const v = .75 + sorte() * .5; copas.setColorAt(a, c.solo === 'neve' ? cor.setRGB(2.1 * v, 2.1 * v, 2.5 * v) : cor.setRGB(1.5 * v, 1.45 * v, 1.15 * v)); a++;
    }
    copas.count = troncos.count = a; copas.instanceMatrix.needsUpdate = troncos.instanceMatrix.needsUpdate = true; if (copas.instanceColor) copas.instanceColor.needsUpdate = true;
    let p = 0; for (let t = 0; t < 4000 && p < 170; t++) { const x = (sorte() - .5) * 260, z = (sorte() - .5) * 190; if (castelo(x, z) || (Math.abs(z) < 15 && Math.abs(x) > 22 && Math.abs(x) < 78)) continue; const s = .3 + Math.pow(sorte(), 4) * (z > 10 && z < 56 ? 1 : 3.4); M.compose(Pp.set(x, altura(x, z, c) - s * .2, z), Q.setFromAxisAngle(Y, sorte() * 6.283), S.set(s, s, s)); pedras.setMatrixAt(p, M); pedras.setColorAt(p++, cor.setRGB(...c.rocha).multiplyScalar(.75 + sorte() * .4)); }
    pedras.count = p; pedras.instanceMatrix.needsUpdate = true; pedras.instanceColor.needsUpdate = true;
    let k = 0; const nc = Math.round(maxCap * c.capim); for (let t = 0; t < nc * 3 && k < nc; t++) {
      const perto = sorte() < .55, x = perto ? -52 + Math.pow(sorte(), 1.3) * 34 : 20 + sorte() * 50, z = (sorte() - .5) * (perto ? 44 : 60); if (castelo(x, z) || (perto && x < -50 && Math.abs(z) < 4)) continue; if (fb(x * .13, z * .13 + 8, 3) < .36) continue;
      const h = altura(x, z, c); if (h < -3.4) continue; const s = .5 + sorte() * .7; M.compose(Pp.set(x, h - .04, z), Q.setFromAxisAngle(Y, sorte() * 6.283), S.set(s, s * (.6 + sorte() * .6), s)); capim.setMatrixAt(k, M);
      const v = .7 + sorte() * .45; capim.setColorAt(k++, c.solo === 'grama' ? cor.setRGB(v * c.tinta[0] * 1.05, v * c.tinta[1], v * c.tinta[2] * .9) : c.solo === 'areia' ? cor.setRGB(1.9 * v, 1.05 * v, 1.1 * v) : cor.setRGB(1.5 * v, 1.15 * v, v));
    }
    capim.count = k; capim.instanceMatrix.needsUpdate = true; if (capim.instanceColor) capim.instanceColor.needsUpdate = true;
  }

  // ---------- chuva e neve ----------
  function fazerClima(tipo) {
    if (clima) { grupo.remove(clima); clima.geometry.dispose(); clima.material.dispose(); clima = null; } if (!tipo) return;
    const ch = tipo === 'chuva', q = movel ? 1100 : 2600, P = [], E = []; for (let i = 0; i < q; i++) { const x = sorte(), y = sorte(), z = sorte(); P.push(x, y, z); E.push(0); if (ch) { P.push(x, y, z); E.push(1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(E, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: tempo }, vertexShader: `attribute float e;uniform float uT;varying float vA;void main(){vec3 L=vec3(46.,30.,46.);vec3 v=${ch ? 'vec3(-5.,-38.,2.)' : 'vec3(-1.6,-2.4,.8)'};vec3 p=position*L+v*uT;${ch ? '' : 'p.x+=sin(uT+position.y*40.)*.5;'}p=mod(p-cameraPosition,L)-L*.5+cameraPosition;p-=v*e*.016;vec4 q=viewMatrix*vec4(p,1.);vA=smoothstep(1.,4.,-q.z)*smoothstep(26.,10.,-q.z);gl_PointSize=clamp(70./-q.z,1.5,9.);gl_Position=projectionMatrix*q;}`, fragmentShader: ch ? 'varying float vA;void main(){gl_FragColor=vec4(.75,.82,.9,vA*.26);}' : 'varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,vA*.8*smoothstep(.5,.15,d));}' });
    clima = ch ? new THREE.LineSegments(g, m) : new THREE.Points(g, m); clima.frustumCulled = false; clima.renderOrder = 5; grupo.add(clima);
  }

  const api = {
    sol, get dados() { return c; }, aoRaio: f => { aoRaio = f; },
    usar(nome) {
      c = CENARIOS[nome]; const [al, az] = c.sol.map(g => g * Math.PI / 180);
      dir.set(Math.cos(al) * Math.cos(az), Math.sin(al), Math.cos(al) * Math.sin(az));
      uCeu.uSol.value.copy(dir); uCeu.uAlto.value.set(...c.alto); uCeu.uBaixo.value.set(...c.baixo); uCeu.uHalo.value.set(...c.halo); uCeu.uNuvem.value = c.nuvem; uCeu.uRaio.value = 0;
      sol.color.set(c.luz); sol.intensity = c.forca; hemi.color.setRGB(...c.baixo); R.toneMappingExposure = c.exp;
      cena.fog.color.setRGB(c.baixo[0] * .82 + c.alto[0] * .12, c.baixo[1] * .82 + c.alto[1] * .12, c.baixo[2] * .82 + c.alto[2] * .12); cena.fog.density = c.nevoa;
      uS.uSolo.value = solos[c.solo]; uS.uTS.value.set(...c.tinta); uS.uTR.value.set(...c.rocha); uS.uNev.value = c.nevada; uS.uMolhado.value = c.clima === 'chuva' ? 1 : 0;
      matAgua.color.set(c.agua);
      const p = geoSolo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, altura(p.getX(i), p.getZ(i), c)); p.needsUpdate = true; geoSolo.computeVertexNormals();
      plantar(); fazerClima(c.clima);
      const cs = new THREE.Scene(), d = ceu.clone(); cs.add(d); const novo = pm.fromScene(cs, 0, 1, 2000); if (amb) amb.dispose(); amb = novo; cena.environment = amb.texture; cena.environmentIntensity = c.amb; proxRaio = 5;
    },
    focar(x, z) { sol.target.position.set(x, 2, z); sol.position.set(x, 2, z).addScaledVector(dir, 150); },
    passo(dt, cam) {
      tempo.value += dt; uCeu.uT.value = tempo.value; ceu.position.copy(cam.position); uCeu.uRaio.value *= Math.exp(-dt * 7);
      if (c.clima === 'chuva' && (proxRaio -= dt) < 0) { proxRaio = 6 + Math.random() * 11; uCeu.uRaio.value = 1; if (aoRaio) aoRaio(.5 + Math.random() * 2); }
      cena.environmentIntensity = c.amb + uCeu.uRaio.value * 2.2;
    }
  };
  return api;
}
