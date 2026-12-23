// Céu, luz, montanhas ao longe, floresta, casas, teleférico e os modelos do que aparece na pista.
import { altura, centro, descida, gelo, regiao, ruido, fbm, cristas, suave, mis, fendas, meiaFenda, TRECHO, MEIA, RAMPA, perfilRampa, uNeve } from './terreno.js';
import { material, junta, caixa, cano, texGalho, texRuido, uNoiteG } from './materiais.js';
const C = s => new THREE.Color(s), V = (x, y, z) => new THREE.Vector3(x, y, z);

// uma hora do dia por região: manhã dourada, entardecer, dia de gelo, noite violeta com aurora
const HORAS = [
  { zen: '#3f7fc4', hor: '#f3d9c0', nev: '#dcd9dc', sol: '#ffdcae', forca: 3.6, ceuL: '#9fc0ee', chaoL: '#cfc6c4', hemi: .75, dir: [-.62, .36, -.60], expo: 1.06, dens: .0021, noite: 0, nuv: .46, env: .55 },
  { zen: '#59639f', hor: '#ffab78', nev: '#d9a9a4', sol: '#ff9d5c', forca: 3.3, ceuL: '#9a9bd8', chaoL: '#d8b0a4', hemi: .72, dir: [.60, .17, -.74], expo: 1.0, dens: .0024, noite: .35, nuv: .56, env: .55 },
  { zen: '#2d74bb', hor: '#cfe6f5', nev: '#cfe0ec', sol: '#fff4e2', forca: 3.7, ceuL: '#a5cdf2', chaoL: '#bcd2e2', hemi: .85, dir: [.42, .66, -.45], expo: .95, dens: .0023, noite: 0, nuv: .36, env: .6 },
  { zen: '#241f3d', hor: '#6a5a86', nev: '#4d4569', sol: '#c9cdff', forca: 1.25, ceuL: '#8d86c9', chaoL: '#5d5680', hemi: .95, dir: [-.38, .52, -.66], expo: 1.12, dens: .0021, noite: 1, nuv: .30, env: .5 },
].map(h => ({ ...h, zen: C(h.zen), hor: C(h.hor), nev: C(h.nev), sol: C(h.sol), ceuL: C(h.ceuL), chaoL: C(h.chaoL), dir: V(...h.dir).normalize() }));

// serra com cristas arredondadas pelo tempo (sem pontas de agulha)
const serra = (x, y) => { let s = 0, a = .5, p = 1; for (let i = 0; i < 6; i++) { const n = ruido(x, y), r = 1.06 - Math.sqrt(n * n + .014), k = r * r; s += a * k * p; p = Math.min(1, k * 1.05); x = x * 2.07 + 3.7; y = y * 2.07 + 11.9; a *= .47; } return s; };
export function criarCeu(cena, R, movel) {
  const u = { cZ: { value: C('#000') }, cH: { value: C('#000') }, cS: { value: C('#000') }, uD: { value: V(0, 1, 0) }, uNo: { value: 0 }, uNu: { value: .5 }, uT: { value: 0 }, uHdr: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 vD;uniform vec3 cZ,cH,cS,uD;uniform float uNo,uNu,uT,uHdr;
      float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<${movel ? 4 : 6};i++){s+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*2.04+3.1;a*=.5;}return s;}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(cH,cZ,1.-exp(-y*3.4));
        float s=max(dot(d,uD),0.);c+=cS*(pow(s,6.)*.14+pow(s,60.)*.35)*(1.-uNo*.7);
        // estrelas e aurora
        if(uNo>.4){float k=(uNo-.4)/.6;vec2 q=d.xz/(d.y+.35)*210.;vec2 i=floor(q);float r=h(i);vec2 o=fract(q)-vec2(.3+.4*h(i+7.),.3+.4*h(i+13.));c+=vec3(1.,.95,.9)*k*step(.982,r)*smoothstep(.16,.0,length(o))*(.5+.5*sin(uT*2.+r*900.))*1.6*smoothstep(.05,.3,d.y);
          vec2 a=d.xz/(d.y+.22);float f=0.;vec3 ac=vec3(0.);for(int j=0;j<3;j++){float J=float(j);float w=a.y*.9+.45*sin(a.x*1.5+uT*.10+J*2.1)+.25*n(a*2.1+uT*.06+J*5.)+J*.62-.15;float b=exp(-abs(w)*5.5)*(.45+.55*n(vec2(a.x*13.+J*9.,uT*.35)));f+=b;ac+=b*mix(vec3(.18,.95,.52),vec3(.62,.28,.95),smoothstep(.15,.7,d.y+J*.1));}
          c+=ac*k*1.05*smoothstep(.06,.28,d.y);}
        // nuvens iluminadas pelo sol
        if(d.y>.01){vec2 p=d.xz/(d.y+.20)*1.05+vec2(uT*.006,uT*.002);float f=fb(p*1.6),k=smoothstep(1.-uNu,1.-uNu+.34,f+.12)*smoothstep(.01,.16,d.y);
          float l=clamp((f-fb(p*1.6+uD.xz*.16))*3.6+.62,0.,1.);vec3 cl=mix(mix(cZ,cH,.45)*.85,mix(vec3(1.),cS,.5)*mix(1.12,.45,uNo),l);c=mix(c,cl+cS*pow(s,8.)*.35*(1.-uNo),k*mix(.92,.5,uNo));}
        float disco=smoothstep(.99955,.99975,s);c+=cS*disco*mix(14.,3.,uNo)*uHdr;
        gl_FragColor=vec4(c,1.);}` });
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(1500, 40, 24), mat); ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);

  // cordilheira de verdade ao redor (relevo em anel), que acompanha a câmera
  const NA = movel ? 260 : 420, NR = movel ? 26 : 40, pos = [], idx = [];
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * Math.PI * 2, r = 560 + j / NR * 820, x = Math.cos(a) * r, z = Math.sin(a) * r, t = j / NR, vale = .40 + .60 * (1 - Math.exp(-((Math.atan2(x, -z)) ** 2) / .16)); pos.push(x, (serra(x * .0024 + 40, z * .0024) * 500 - 95) * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2) * vale * (1 - suave(.8, 1, t) * .5) - (j ? mis(290, 60, suave(0, .42, t)) : 620), z); }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const k = j * (NA + 1) + i; idx.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); }
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gp.setIndex(idx); gp.computeVertexNormals();
  const picos = new THREE.Mesh(gp, new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, uniforms: { ...u, tRu: { value: texRuido() }, cL: { value: C('#fff') }, cN: { value: C('#fff') } },
    vertexShader: 'varying vec3 vN,vP;void main(){vN=normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vN,vP;uniform vec3 cS,cL,cN,uD;uniform float uNo;uniform sampler2D tRu;
      void main(){vec3 n=normalize(vN);if(n.y<0.)n=-n;vec4 a=texture2D(tRu,vP.xz*.006),b=texture2D(tRu,vP.xz*.021+vP.y*.008);n=normalize(n+vec3(a.x-.5,0.,a.y-.5)*1.1+vec3(b.x-.5,0.,b.y-.5)*.8);
        float p=smoothstep(.60,.44,n.y+(a.w-.5)*.4);vec3 alb=mix(vec3(.88,.91,.96),vec3(.16,.15,.16)+.12*b.w,p);float mata=smoothstep(.40,.56,a.w*.6+b.w*.5)*smoothstep(70.,-40.,vP.y);alb=mix(alb,vec3(.13,.18,.19)+.22*b.w*b.w,mata*.85);float l=max(dot(n,uD),0.);
        vec3 c=alb*(cS*l*mix(1.05,.32,uNo)+cL*(.34+.2*n.y));float y=smoothstep(-330.,150.,vP.y);c=mix(cN,c,mix(.0,.84,y));gl_FragColor=vec4(c,1.);}` }));
  picos.frustumCulled = false; picos.renderOrder = -9; cena.add(picos);

  cena.fog = new THREE.FogExp2('#fff', .002);
  const hemi = new THREE.HemisphereLight('#fff', '#fff', 1), sol = new THREE.DirectionalLight('#fff', 3); sol.castShadow = true; sol.shadow.mapSize.setScalar(movel ? 1024 : 2048);
  const S = movel ? 26 : 38; Object.assign(sol.shadow.camera, { left: -S, right: S, top: S, bottom: -S, near: 1, far: 260 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .11; sol.shadow.radius = 3; cena.add(hemi, sol, sol.target);
  const farol = new THREE.SpotLight('#ffdfae', 0, 46, .52, .7, 1.2); cena.add(farol, farol.target);

  // luz do ambiente fotografada do próprio céu, uma por região
  const pm = new THREE.PMREMGenerator(R), cE = new THREE.Scene(), bola = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), mat), chaoE = new THREE.Mesh(new THREE.CircleGeometry(9.5, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial()); chaoE.position.y = -.8; cE.add(bola, chaoE);
  const hdr = new Array(4), agora = { noite: 0, expo: 1, nev: C('#fff'), luz: C('#fff'), dir: V(0, 1, 0), i: -1 };
  const por = (A, B, t) => { u.cZ.value.lerpColors(A.zen, B.zen, t); u.cH.value.lerpColors(A.hor, B.hor, t); u.cS.value.lerpColors(A.sol, B.sol, t); u.uD.value.lerpVectors(A.dir, B.dir, t).normalize(); u.uNo.value = mis(A.noite, B.noite, t); u.uNu.value = mis(A.nuv, B.nuv, t); };
  HORAS.forEach((h, i) => { por(h, h, 0); u.uHdr.value = 0; chaoE.material.color.copy(h.nev).multiplyScalar(.8); hdr[i] = pm.fromScene(cE, .02).texture; }); u.uHdr.value = 1;
  return { agora, sol, farol, u,
    aplicar(d) {
      const [a, b, t] = regiao(d), A = HORAS[a], B = HORAS[b]; por(A, B, t);
      cena.fog.color.lerpColors(A.nev, B.nev, t); cena.fog.density = mis(A.dens, B.dens, t); picos.material.uniforms.cN.value.copy(cena.fog.color).lerp(u.cH.value, .35); picos.material.uniforms.cL.value.lerpColors(A.ceuL, B.ceuL, t).multiplyScalar(mis(1, .42, u.uNo.value));
      hemi.color.lerpColors(A.ceuL, B.ceuL, t); hemi.groundColor.lerpColors(A.chaoL, B.chaoL, t); hemi.intensity = mis(A.hemi, B.hemi, t); sol.color.copy(u.cS.value); sol.intensity = mis(A.forca, B.forca, t);
      const i = t < .5 ? a : b; if (agora.i !== i) { agora.i = i; cena.environment = hdr[i]; } cena.environmentIntensity = mis(A.env, B.env, t);
      agora.noite = uNoiteG.value = u.uNo.value; agora.expo = mis(A.expo, B.expo, t); agora.dir.copy(u.uD.value); agora.nev.copy(cena.fog.color); agora.luz.copy(cena.fog.color).lerp(C('#fff'), .45 * (1 - agora.noite)); uNeve.uSolD.value.copy(agora.dir); uNeve.uBrilhoNeve.value = 1 - agora.noite * .72; farol.intensity = Math.max(0, agora.noite - .3) * 160;
    },
    seguir(cam, alvo, t) {
      u.uT.value = t; ceu.position.copy(cam.position); picos.position.set(cam.position.x, cam.position.y, cam.position.z);
      const q = S * 2 / sol.shadow.mapSize.x * 4, f = v => Math.round(v / q) * q; sol.target.position.set(f(alvo.x), f(alvo.y), f(alvo.z - S * .55)); sol.position.copy(sol.target.position).addScaledVector(agora.dir, 130);
    } };
}

// ---------- pinheiros ----------
function geoPinheiro(alto, andares, porAndar, semente, seg) {
  let s = semente; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = [], N = [], U = [], I = [], K = [];
  for (let a = 0; a < andares; a++) {
    const t = a / (andares - 1), y = alto * (.10 + .86 * t), L = alto * .30 * (1 - t) ** .82 + .28, n = Math.max(3, Math.round(porAndar * (1 - t * .45)));
    for (let k = 0; k < n; k++) {
      const an = (k + r() * .6) / n * 6.283 + a * 1.9, l = L * (.78 + r() * .4), ca = Math.cos(an), sa = Math.sin(an), cai = .24 + .30 * (1 - t) + r() * .12, sobe = .18 + t * .5, w = l * .44, tor = (r() - .5) * .5, b = P.length / 3;
      for (let j = 0; j <= seg; j++) { const q = j / seg, R = l * q, yy = y + R * sobe * (1 - q) - l * cai * q * q; for (const e of [-1, 1]) { const ox = -sa * e * w, oz = ca * e * w, yb = yy - Math.abs(w) * .22 + e * tor * w; P.push(ca * R + ox, yb, sa * R + oz); const nx = ca * (.25 + R * .5) + ox * .7, nz = sa * (.25 + R * .5) + oz * .7, ny = 1.0, m = 1 / Math.hypot(nx, ny, nz); N.push(nx * m, ny * m, nz * m); U.push(q, e * .5 + .5); const o = .42 + .58 * q; K.push(o, o, o); } if (j < seg) { const v = b + j * 2; I.push(v, v + 2, v + 1, v + 1, v + 2, v + 3); } }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}
const geoTronco = alto => junta([[new THREE.CylinderGeometry(.012, alto * .024 + .05, alto * .93, 8, 1, true).translate(0, alto * .465, 0), '#7d5f49']]);

// pedra de montanha: bloco quebrado, com camadas
function geoPedra(semente, det = 4) {
  const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, v = V(), pl = []; let s = semente; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 13; i++) pl.push([V(r() - .5, r() - .42, r() - .5).normalize(), .62 + r() * .30]);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let R = 1.05; for (const [n, d] of pl) { const k = v.dot(n); if (k > .01) R = Math.min(R, d / k); } R += fbm(v.x * 2.6 + semente, v.y * 3.4 + v.z * 2.2, 4) * .16; p.setXYZ(i, v.x * R, v.y * R * .86, v.z * R); }
  g.deleteAttribute('uv'); // normais lisas mesmo sem índice: soma por posição
  const m = new Map(), k = i => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const q = m.get(k(i)) || V(); q.x += n.getX(i); q.y += n.getY(i); q.z += n.getZ(i); m.set(k(i), q); } for (let i = 0; i < p.count; i++) { const q = m.get(k(i)), l = q.length() || 1; n.setXYZ(i, q.x / l, q.y / l, q.z / l); }
  return junta([[g, '#8b857f']]);
}

// chalé: base de pedra, tábuas, telhado com neve grossa, janelas acesas
function geoChale(l, p, h, cor) {
  const L = [], T = h + l * .42; L.push([caixa(l + .3, 2.4, p + .3, 0, -.5, 0), '#77716b']); L.push([caixa(l, h, p, 0, h / 2 + .6, 0), cor]);
  const sh = new THREE.Shape([[-l / 2, 0], [l / 2, 0], [0, l * .42]].map(q => new THREE.Vector2(...q))); L.push([new THREE.ExtrudeGeometry(sh, { depth: p, bevelEnabled: false }).translate(0, h + .6, -p / 2), cor]);
  for (let i = 1; i < h / .42; i++) for (const s of [-1, 1]) { L.push([caixa(l + .06, .05, .05, 0, .6 + i * .42, s * p / 2), '#3a2517']); L.push([caixa(.05, .05, p + .06, s * l / 2, .6 + i * .42, 0), '#3a2517']); }
  const a = Math.atan2(l * .42, l / 2), c = Math.hypot(l * .42, l / 2) + 1.0;
  for (const s of [-1, 1]) { const ox = s * (c / 2) * Math.cos(a), oy = T + .6 - (c / 2) * Math.sin(a); L.push([caixa(c, .16, p + 1.7, ox, oy, 0, 0, 0, -s * a), '#4b3220']);
    const n = new THREE.BoxGeometry(c + .12, .55, p + 1.9, 10, 3, 10), q = n.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), b = Math.max(Math.abs(x) / (c / 2), Math.abs(z) / (p / 2 + .95)); if (y > 0) q.setY(i, y * (1 - b ** 6 * .75) + ruido(x * .9 + s, z * .9) * .08); } n.computeVertexNormals(); n.applyMatrix4(new THREE.Matrix4().makeRotationZ(-s * a).setPosition(ox + s * .12 * Math.sin(a), oy + .34, 0)); L.push([n, '#eef2f8']); }
  for (const s of [-1, 1]) { for (const x of [-l * .27, l * .27]) jan(x, 1.75, s * p / 2, 0); jan(0, h + .6 + l * .14, s * p / 2, 0); for (const z of [-p * .26, p * .26]) jan(s * l / 2, 1.75, z, 1); }
  function jan(x, y, z, v) { const e = v ? Math.sign(x) : Math.sign(z), G = (w, hh, t, k) => v ? caixa(t, hh, w, x + e * k, y, z) : caixa(w, hh, t, x, y, z + e * k); L.push([G(1.15, 1.35, .08, .04), '#e8dfd2']); L.push([G(.92, 1.12, .06, .07), '#ffb65a', 1]); L.push([G(.06, 1.12, .05, .11), '#e8dfd2']); L.push([G(.92, .06, .05, .11), '#e8dfd2']); }
  L.push([caixa(1.1, 2.1, .12, 0, 1.6, p / 2 + .03), '#5d2a1c']); L.push([caixa(.9, 2.2, .9, l * .2, T + .6, -p * .2), '#6d655f']); L.push([caixa(1.1, .3, 1.1, l * .2, T + 1.8, -p * .2), '#eef2f8']); return junta(L);
}
function geoLampiao() { return junta([[new THREE.CylinderGeometry(.05, .08, 3, 8).translate(0, 1.5, 0), '#23201f'], [cano([[0, 2.9, 0], [.25, 3.15, 0], [.55, 3.05, 0]], .035, 10, 6), '#23201f'], [caixa(.26, .36, .26, .55, 2.78, 0), '#ffc46b', 1.5], [new THREE.ConeGeometry(.26, .2, 4, 1).rotateY(.785).translate(.55, 3.06, 0), '#23201f'], [caixa(.3, .04, .3, .55, 2.58, 0), '#23201f']]); }
function geoTorre() { const L = [[new THREE.CylinderGeometry(.22, .38, 13, 12).translate(0, 5.5, 0), '#5c6670'], [caixa(5.2, .3, .3, 0, 11.8, 0), '#5c6670']]; for (const s of [-1, 1]) { L.push([caixa(.3, .22, 1.8, s * 2.3, 12.05, 0), '#c2512e']); for (const z of [-.6, 0, .6]) L.push([new THREE.CylinderGeometry(.17, .17, .1, 12).rotateZ(1.571).translate(s * 2.3, 12.2, z), '#22262a']); } return junta(L); }
function geoCabine() { const L = [[caixa(1.7, .5, 1.5, 0, -2.75, 0), '#b8452a'], [caixa(1.7, .22, 1.5, 0, -1.2, 0), '#b8452a'], [caixa(1.6, 1.4, 1.4, 0, -2, 0), '#38444d', .12], [caixa(.08, 1.2, .08, 0, -.5, 0), '#333a40']]; for (const x of [-.8, .8]) for (const z of [-.7, .7]) L.push([caixa(.1, 1.5, .1, x, -2, z), '#d8dce0']); L.push([caixa(1.6, .14, 1.4, 0, -1.04, 0), '#eef2f8']); return junta(L); }

// ---------- coisas da pista ----------
export function modelos() {
  const M = { madeira: material({ grao: 'madeira', neve: .55 }), pedra: material({ grao: 'pedra', neve: .62, rug: .92 }), liso: material({ neve: 0, rug: .55 }), neve: material({ neve: 0, rug: .85 }) };
  const gelo = new THREE.MeshPhysicalMaterial({ color: '#d3ebf7', roughness: .14, metalness: 0, vertexColors: true, clearcoat: 1, clearcoatRoughness: .15, emissive: '#0f4a66', emissiveIntensity: .22, normalMap: null });
  // gelo: miolo azul fundo, bolhas e veios claros, geada por cima
  gelo.onBeforeCompile = s => { s.uniforms.tRu = { value: texRuido() }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;uniform sampler2D tRu;').replace('#include <normal_fragment_maps>', `{
      vec2 q=vec2(vL.x+vL.z,vL.y);vec4 a=texture2D(tRu,q*vec2(.55,.16)),b=texture2D(tRu,vec2(vL.x-vL.z,vL.y*.7)*.9);float fz=max(0.,dot(normal,normalize(vViewPosition)));
      normal=normalize(normal+vec3((a.xy-.5)*.55+(b.xy-.5)*.30,0.));float veio=smoothstep(.045,.0,abs(a.w-.52))*.55+smoothstep(.66,.80,b.w)*.35;
      vec3 c=mix(vec3(.62,.83,.93),vec3(.10,.38,.56),fz*fz*(.55+.45*a.w));c=mix(c,vec3(.90,.96,1.),veio);float cima=(vec4(normal,0.)*viewMatrix).y,ge=smoothstep(.30,.62,cima+(b.w-.5)*.5)+smoothstep(.55,.0,vL.y)*.7;ge=clamp(ge,0.,1.);
      diffuseColor.rgb=mix(c,vec3(.90,.94,.98),ge);roughnessFactor=mix(.10+.22*b.w,.8,ge);}`); };
  const tronco = (c, r, x = 0, y = 0) => { const g = new THREE.CylinderGeometry(r, r * 1.12, c, 14, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + ruido(p.getY(i) * .7, Math.atan2(p.getZ(i), p.getX(i)) * 1.2) * .12; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g.rotateZ(Math.PI / 2).translate(x, y, 0); };
  const toco = (x, y, s, r) => [new THREE.CylinderGeometry(r * .5, r * .8, .5, 7).rotateZ(s * .7).translate(x, y, 0), '#7d5f49'];
  const cerca = L => { for (let i = 0; i < 4; i++) L.push([caixa(.16, 1.35, .16, -2.4 + i * 1.6, .5, 0, 0, 0, (i % 2 - .5) * .05), '#6a4b34']); for (const y of [.42, .88]) L.push([caixa(5.1, .17, .07, 0, y, .1, 0, 0, (y - .6) * .04), '#7d5a3e']); return L; };
  const G = {
    tronco: junta([[tronco(7, .42, 0, .36), '#93704f'], toco(-1.6, .85, 1, .3), toco(1.9, .85, -1, .26), [new THREE.CircleGeometry(.44, 14).rotateY(1.571).translate(3.51, .36, 0), '#b98f62'], [new THREE.CircleGeometry(.47, 14).rotateY(-1.571).translate(-3.51, .36, 0), '#b98f62']]),
    cerca: junta(cerca([])),
    passagem: junta([[tronco(23, .40, 0, 1.75), '#93704f'], toco(-4, 2.2, 1, .3), toco(3, 2.2, -1, .3), [caixa(.20, .46, .03, -2.5, 1.24, .25), '#ff5a30'], [caixa(.20, .46, .03, 0, 1.24, .25), '#ff5a30'], [caixa(.20, .46, .03, 2.5, 1.24, .25), '#ff5a30'], [caixa(.20, .46, .03, 5, 1.24, .25), '#ff5a30'], [caixa(.20, .46, .03, -5, 1.24, .25), '#ff5a30']]),
  };
  // rampa de neve batida com bandeirinhas
  const rp = new THREE.BufferGeometry(), P = [], I = [], K = [], S = 12, m = RAMPA.meia, A = RAMPA.alto, c = RAMPA.comp; for (let i = 0; i <= S; i++) { const t = i / S, y = perfilRampa(t) * A, z = -t * c; for (const [x, yy] of [[-m - .9 * t - .2, -.6], [-m, y], [0, y + .02], [m, y], [m + .9 * t + .2, -.6]]) { P.push(x, yy, z); K.push(.93, .95, .98); } if (i < S) for (let k = 0; k < 4; k++) { const b = i * 5 + k; I.push(b, b + 1, b + 5, b + 1, b + 6, b + 5); } }
  const f0 = P.length / 3; for (const [x, y] of [[-m - 1.1, -.6], [-m, A], [m, A], [m + 1.1, -.6]]) { P.push(x, y, -c); K.push(.8, .87, .95); } I.push(f0, f0 + 1, f0 + 2, f0, f0 + 2, f0 + 3); rp.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); rp.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); rp.setIndex(I); rp.computeVertexNormals();
  const faixa = (x0, x1, z, cor) => { const t = -z / c, y = perfilRampa(t) * A + .035; return [caixa(x1 - x0, .02, .22, (x0 + x1) / 2, y, z, Math.atan2(perfilRampa(t + .02) * A - perfilRampa(t) * A, .02 * c)), cor]; };
  const LR = [[rp, '#ffffff']]; for (const z of [-4, -6.5, -9]) LR.push(faixa(-m + .3, m - .3, z, '#d8472b')); for (const s of [-1, 1]) { LR.push([new THREE.CylinderGeometry(.03, .03, 1.7, 6).translate(s * (m + .15), A + .6, -c + .2), '#2a2a2c']); LR.push([caixa(.5, .32, .02, s * (m + .15) + .26, A + 1.25, -c + .2), '#e8622c']); } G.rampa = junta(LR);
  // boneco de neve
  const b = (r, y) => { const g = new THREE.SphereGeometry(r, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + ruido(p.getX(i) * 4 + y, p.getY(i) * 4 + p.getZ(i) * 3) * .05; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .94, p.getZ(i) * k); } g.computeVertexNormals(); return g.translate(0, y, 0); };
  G.boneco = junta([[b(.62, .45), '#eef2f8'], [b(.45, 1.22), '#eef2f8'], [b(.31, 1.80), '#eef2f8'], [new THREE.ConeGeometry(.05, .34, 8).rotateX(1.571).translate(0, 1.8, .42), '#e07a2a'], ...[-1, 1].flatMap(s => [[new THREE.SphereGeometry(.035, 8, 6).translate(s * .1, 1.89, .28), '#111'], [cano([[s * .4, 1.3, 0], [s * .75, 1.5, .05], [s * 1.0, 1.75, 0]], .025, 8, 5), '#7d5f49']]), [new THREE.TorusGeometry(.30, .075, 8, 22).rotateX(1.571).translate(0, 1.55, 0), '#2f6f63'], [new THREE.CylinderGeometry(.26, .28, .36, 18).translate(0, 2.22, 0), '#5b3a6b'], [new THREE.CylinderGeometry(.42, .42, .04, 20).translate(0, 2.04, 0), '#5b3a6b']]);
  // bola de neve que rola
  G.bola = junta([[(() => { const g = new THREE.IcosahedronGeometry(1.15, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + fbm(p.getX(i) * 1.6, p.getY(i) * 1.6 + p.getZ(i) * 2, 3) * .13; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; })(), '#e9eef6']]);
  // coluna de gelo
  { const L = []; for (const [x, z, h, r] of [[0, 0, 3.6, .62], [.6, .25, 2.2, .42], [-.55, .2, 2.7, .42], [.1, -.5, 1.8, .4], [-.3, .6, 1.2, .3]]) { const Q = 26, A = 30, g = new THREE.CylinderGeometry(1, 1, h, Q, A, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = y / h + .5, cx = p.getX(i), cz = p.getZ(i), R = r * Math.max(0, 1 - Math.max(0, t) ** 1.5) ** .8 * (1 + ruido(cx * 1.5 + x * 9, cz * 1.5 + y * .35) * .42 + fbm(cx * 2.6 + z * 7, cz * 2.6 + y * 1.5, 3) * .30 + .07 * Math.sin(y * 7 + ruido(cx, cz + x) * 4)); p.setX(i, cx * R + t * x * .35 + ruido(y * .8, x * 9) * .10); p.setZ(i, cz * R + ruido(y * .8, z * 9 + 4) * .10); } g.computeVertexNormals();
    const n = g.attributes.normal, v = V(); for (let j = 0; j <= A; j++) { const a = j * (Q + 1), b = a + Q; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } L.push([g.translate(x, h / 2 - .3, z), '#dff2ff']); } G.gelo = junta(L); }
  // encomenda embrulhada, com barbante e etiqueta
  G.pacote = junta([[caixa(.62, .44, .5), '#b3814f'], [caixa(.64, .46, .07), '#e9e1d0'], [caixa(.08, .46, .52), '#e9e1d0'], [caixa(.2, .02, .13, .16, .235, .13), '#c83a28']]);
  // guizo dourado (o "dinheiro" do jogo)
  G.guizo = (() => { const g = new THREE.SphereGeometry(.27, 22, 16), p = g.attributes.position; return junta([[g, '#f2b134'], [new THREE.TorusGeometry(.275, .028, 8, 26).rotateX(1.571), '#ffd36b'], [new THREE.TorusGeometry(.07, .022, 6, 14).translate(0, .32, 0), '#ffd36b'], [caixa(.30, .05, .05, 0, -.245, 0), '#3a2408'], [caixa(.05, .05, .30, 0, -.245, 0), '#3a2408']]); })();
  // portal de chegada da região, onde as encomendas são entregues
  { const L = []; for (const s of [-1, 1]) { L.push([tronco(7.6, .34).rotateZ(1.571).translate(s * 10.6, 3, 0), '#93704f']); L.push([caixa(.3, 4.2, .3, s * 9.4, 4.6, 0, 0, 0, s * .62), '#93704f']); L.push([caixa(.3, .42, .3, s * 10.6, 4.2, .55), '#ffc46b', 1.6]); } L.push([tronco(23.5, .36, 0, 6.5), '#93704f']); L.push([caixa(11, 1.5, .22, 0, 5.2, 0), '#6b4a30']); for (const y of [4.75, 5.2, 5.65]) L.push([caixa(11.04, .04, .24, 0, y, 0), '#38251a']); for (let i = 0; i < 12; i++) L.push([new THREE.SphereGeometry(.12, 8, 6).translate(-9 + i * 1.64, 6.05 - .0 - Math.sin(((i * 1.64) % 4.9) / 4.9 * 3.14) * .35, .42), '#ffcf7a', 2]); G.portal = junta(L); }
  const ouro = material({ neve: 0, rug: .36, metal: 1 });
  return { G, M, gelo, ouro, mat: k => ({ tronco: M.madeira, cerca: M.madeira, passagem: M.madeira, portal: M.madeira, pacote: M.liso, gelo, guizo: ouro, rampa: M.neve }[k] || M.neve) };
}

// ---------- cenário ao lado da pista ----------
export class Cenario {
  constructor(cena, mod, movel) {
    this.cena = cena; this.movel = movel; this.vivos = new Map(); this.livres = [];
    const galho = new THREE.MeshStandardMaterial({ map: texGalho(), alphaTest: .42, side: THREE.DoubleSide, vertexColors: true, roughness: .95, envMapIntensity: .7 });
    galho.alphaToCoverage = true; this.galho = galho;
    galho.onBeforeCompile = s => { s.uniforms.uT = this.uT = { value: 0 }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      float fs=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2;transformed.y+=sin(uT*1.7+fs+position.x*1.3)*.05*length(position.xz);transformed.x+=sin(uT*1.1+fs)*.004*position.y*position.y;
      #endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
    const casca = mod.M.madeira;
    this.tipos = [[9, 17, 9, 5], [12.5, 21, 9, 31], [6.5, 13, 8, 99]].map(([h, a, n, s]) => ({ h, perto: geoPinheiro(h, movel ? a - 4 : a, n, s, 2), longe: geoPinheiro(h, Math.round(a * .55), 5, s + 1, 1), tronco: geoTronco(h) }));
    this.pedras = [geoPedra(3, movel ? 3 : 5), geoPedra(17, movel ? 3 : 5)]; this.chales = [geoChale(7, 8, 3, '#7a5236'), geoChale(8.5, 7, 4.2, '#5f3f2b'), geoChale(6, 7, 2.7, '#8a6142')];
    this.lamp = geoLampiao(); this.torre = geoTorre(); this.cabine = geoCabine(); this.mP = mod.M.pedra; this.mM = casca; this.mL = material({ neve: .5, rug: .5 });
    this.cabo = new THREE.MeshBasicMaterial({ color: '#1b1d20' }); this.max = movel ? 34 : 52;
  }
  // um arbusto/pinheiro avulso no meio da pista (obstáculo)
  avulso(i = 2) { const t = this.tipos[i], g = new THREE.Group(), a = new THREE.Mesh(t.perto, this.galho), b = new THREE.Mesh(t.tronco, this.mM); a.castShadow = b.castShadow = true; a.receiveShadow = true; g.add(a, b); return g; }
  novo() {
    const g = new THREE.Group(), im = (geo, m, n, s = 1) => { const x = new THREE.InstancedMesh(geo, m, n); x.frustumCulled = false; x.castShadow = !!s; x.receiveShadow = true; g.add(x); return x; };
    g.userData = { arv: this.tipos.map(t => ({ perto: im(t.perto, this.galho, this.max), longe: im(t.longe, this.galho, this.max, 0), tronco: im(t.tronco, this.mM, this.max) })), ped: this.pedras.map(p => im(p, this.mP, 10)), cas: this.chales.map(c => im(c, this.mM, 4)), lam: im(this.lamp, this.mL, 4), tor: im(this.torre, this.mL, 1), cab: im(this.cabine, this.mL, 2), fio: null };
    const f = new THREE.Mesh(new THREE.BufferGeometry(), this.cabo); f.frustumCulled = false; g.add(f); g.userData.fio = f; this.cena.add(g); return g;
  }
  criar(k) {
    const g = this.livres.pop() || this.novo(), D = g.userData, d0 = k * TRECHO, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = V(), s = V(); let sm = (Math.abs(k) * 7919 + 13) % 2147483647; const r = () => (sm = (sm * 16807) % 2147483647) / 2147483647; r(); r();
    const y0 = descida(d0); g.position.set(0, y0, -d0); g.visible = true;
    const poe = (im, x, d, dy, ry, es, inc = 0) => { const i = im.count++; e.set(inc, ry, inc * .6); im.setMatrixAt(i, m.compose(p.set(x, altura(x, d) - y0 + dy, -(d - d0)), q.setFromEuler(e), s.setScalar(es))); im.instanceMatrix.needsUpdate = true; };
    const [a, b, t] = regiao(d0 + 24), reg = t > .5 ? b : a, cont = [0, 0, 0]; for (const A of D.arv) A.perto.count = A.longe.count = A.tronco.count = 0; for (const x of [...D.ped, ...D.cas, D.lam, D.tor, D.cab]) x.count = 0;
    const ocup = [];
    // vila: casas dos dois lados; nas outras regiões, uma cabana de vez em quando
    const casas = reg === 1 ? 3 : r() < (reg === 3 ? .5 : .16) && reg !== 2 ? 1 : 0;
    for (let i = 0; i < casas; i++) { const l = (i + k) % 2 ? 1 : -1, d = d0 + 8 + i * 15 + r() * 3, u = l * (20 + r() * 9), c = Math.floor(r() * 3); if (l > 0 && Math.abs(u - 27) < 7 && reg !== 1) continue; poe(D.cas[c], centro(d) + u, d, -.5, -l * 1.571 + (r() - .5) * .5, 1); ocup.push([u, d, 8]); }
    if (reg === 1 || reg === 3) for (const [l, d] of [[-1, 6], [1, 30]]) poe(D.lam, centro(d0 + d) + l * 11.2, d0 + d, -.1, l < 0 ? 0 : Math.PI, 1);
    // teleférico
    const tel = reg !== 2; D.fio.visible = tel; if (tel) { const U = 44, yc = d => descida(d) + 34; if (k % 2 === 0) { const x = centro(d0) + U; D.tor.count = 1; D.tor.setMatrixAt(0, m.compose(p.set(x, yc(d0) - 12.2 - y0, 0), q.identity(), s.set(1, 1, 1))); D.tor.instanceMatrix.needsUpdate = true; }
      const gs = [-1, 1].map(l => cano([0, 8, 16, 24, 32, 40, 48].map(z => { const d = d0 + z, f = ((k % 2) * 48 + z) / 96; return [centro(d) + U + l * 2.3, yc(d) - y0 - Math.sin(f * Math.PI) * 2.2, -z]; }), .045, 12, 4)); D.fio.geometry.dispose(); D.fio.geometry = junta(gs.map(x => [x, '#111']));
      for (const l of [-1, 1]) { const z = 24 + l * 9, d = d0 + z, f = ((k % 2) * 48 + z) / 96; D.cab.setMatrixAt(D.cab.count++, m.compose(p.set(centro(d) + U + l * 2.3, yc(d) - y0 - Math.sin(f * Math.PI) * 2.2, -z), q.identity(), s.set(1, 1, 1))); } D.cab.instanceMatrix.needsUpdate = true; }
    // pedras e floresta
    const np = reg === 2 ? 9 : 3; for (let i = 0; i < np; i++) { const l = r() < .5 ? -1 : 1, u = l * (reg === 2 ? 10.7 + r() * 1.6 : 12.5 + r() ** 1.5 * 55), d = d0 + r() * TRECHO; if (ocup.some(o => Math.hypot(u - o[0], d - o[1]) < o[2])) continue; const im = D.ped[i % 2]; const xp = centro(d) + u; if (Math.abs(altura(xp + 1, d) - altura(xp - 1, d)) > 1.5) continue; if (im.count < 10) poe(im, xp, d, -.3, r() * 6, .8 + r() ** 2 * (reg === 2 ? 1.5 : 2.2), (r() - .5) * .5); }
    const na = [this.movel ? 62 : 100, 34, 7, this.movel ? 46 : 74][reg]; for (let i = 0; i < na; i++) {
      const l = r() < .5 ? -1 : 1, u = l * (12.5 + r() ** 1.25 * 108), d = d0 + r() * TRECHO; if (ruido(u * .035, d * .02 + 60) < -.42 || ocup.some(o => Math.hypot(u - o[0], d - o[1]) < o[2]) || (Math.abs(u - 44) < 5 && tel)) continue;
      const T = Math.floor(r() * 3), A = D.arv[T]; if (A.perto.count >= this.max) continue; const es = .62 + r() * .75, x = centro(d) + u, ry = r() * 6.28; poe(A.perto, x, d, -.35, ry, es); poe(A.longe, x, d, -.35, ry, es); poe(A.tronco, x, d, -.35, ry, es);
    }
    this.vivos.set(k, g);
  }
  soltar(k) { const g = this.vivos.get(k); if (g) { g.visible = false; this.vivos.delete(k); this.livres.push(g); } }
  atualizar(d, t) { if (this.uT) this.uT.value = t; for (const [k, g] of this.vivos) { const x = k * TRECHO - d, n = x < (this.movel ? 62 : 115), som = x < 60; for (const A of g.userData.arv) { A.perto.visible = n; A.longe.visible = !n; A.perto.castShadow = som; A.tronco.visible = x < 230; A.tronco.castShadow = som; } for (const i of [...g.userData.ped, ...g.userData.cas]) i.castShadow = som; } }
}

// parede da fenda no gelo
export function malhaFenda(f) {
  const P = [], K = [], I = [], n = 60, c = C('#000'); const y0 = descida(f.d);
  for (const l of [-1, 1]) for (let i = 0; i <= n; i++) { const u = -12.95 + i / n * 25.9, m = meiaFenda(f, u) + .12, d = f.d + l * m, x = centro(d) + u, y = altura(x, d); for (const [dy, cor, dz] of [[.05, '#dff1fb', 0], [-1.2, '#7cc6e6', .15], [-4, '#2c86b4', .3], [-13, '#07273c', .9]]) { P.push(x, y + dy - y0, -(d - f.d) + l * dz * Math.min(1, m)); c.set(cor); K.push(c.r, c.g, c.b); } }
  for (let l = 0; l < 2; l++) for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = (l * (n + 1) + i) * 4 + j; I.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, malhaFenda.m ??= new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .22, emissive: '#0d4d6e', emissiveIntensity: .45 })); m.position.set(0, y0, -f.d); return m;
}
