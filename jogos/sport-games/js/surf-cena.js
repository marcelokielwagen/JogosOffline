// SURF 3D: tudo o que se vê e se ouve. As regras ficam em surf.js; a forma da onda em motor/onda.js.
import { Motor, criaCeu, suave } from '../motor/motor.js';
import { Atleta, POSTURAS, ciclos } from '../motor/atleta.js';
import { prancha } from '../motor/cenarios.js';
import { Particulas } from '../motor/efeitos.js';
import { Texturas, tex, junta, onde, sorte, nuvem } from '../motor/texturas.js';
import { Audio3 as S } from '../motor/audio.js';
import { forma, ponto, base, GLSL_ONDA } from '../motor/onda.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, G = Math.PI / 180, Y = V(0, 1, 0), SUBIDA = 2.6;   // SUBIDA = água subindo a parede, m/s

// posturas de prancha: "y" é a altura do quadril, os pés ficam presos na prancha
Object.assign(POSTURAS, {
  surf: { ...POSTURAS.base, y: .80 }, surfBaixo: { ...POSTURAS.agachaBase, y: .60 },
  surfCurva: { ...POSTURAS.agachaBase, y: .62, qd: [.50, -.45, -.10], lo: [.34, .30, 0], pe: [.14, .55, 0], bE: [.70, -.50, .50], aE: [.62, -.50, .60], bD: [-.80, .35, .25], aD: [-.70, .55, .45] },
  surfTubo: { ...POSTURAS.agachaBase, y: .54, qd: [.62, -.35, 0], lo: [.40, .20, 0], pe: [.12, .45, 0], ca: [-.55, .80, 0], bE: [.88, -.10, .30], aE: [.95, .05, .20], bD: [-.45, -.10, .88], aD: [-.35, .05, .93] },
  surfFlo: { ...POSTURAS.base, y: .74, bE: [.85, .35, .25], aE: [.85, .45, .20], bD: [-.85, .35, .05], aD: [-.85, .45, .10] },
  surfAr: { ...POSTURAS.aereo, solo: 1, y: .56, bE: [.75, .55, .20], aE: [.65, .70, .30], bD: [-.80, .40, .20], aD: [-.70, .55, .30] }, surfGrab: { ...POSTURAS.aereo, solo: 1, y: .46 },
  // virada no alto: braço de trás joga a água, tronco abre para a praia
  surfTopo: { ...POSTURAS.agachaBase, y: .66, qd: [.34, -.10, .06], lo: [.26, .34, 0], pe: [.08, .62, 0], ca: [-.40, .62, 0], bE: [.66, .42, .50], aE: [.45, .55, .60], bD: [-.92, .30, -.10], aD: [-.80, .55, .10] },
  surfPousa: { ...POSTURAS.base, y: .84, bE: [.82, .30, .35], aE: [.78, .45, .30], bD: [-.84, .30, .10], aD: [-.75, .50, .20] },
  surfApoio: { solo: 0, y: .42, qd: [1.05, 0, 0], lo: [-.10, 0, 0], pe: [-.20, 0, 0], ca: [-.60, 0, 0], b: [.22, -.30, .92], a: [.02, -.20, .98], c: [.20, -.45, .30], n: [.06, -.30, -.95], t: [.6, .1] },
});
// deitado na prancha, remando com um braço de cada vez
ciclos.remar = t => { const f = t * 6.4, br = (k, s) => { const u = Math.sin(k), c = Math.cos(k); return [[s * (.34 + .16 * Math.max(0, -u)), c * .9, u > 0 ? u * .85 : u * .40], [s * .10, c * .9 - .15, u > 0 ? u * 1.1 : -.10]]; }, e = br(f, 1), d = br(f + Math.PI, -1), r = Math.sin(f); return { solo: 0, y: .17, qd: [1.50, r * .05, r * .08], lo: [-.16, 0, r * .05], pe: [-.26, -r * .12, 0], ca: [-.80, r * .06, 0], bE: e[0], aE: e[1], bD: d[0], aD: d[1], c: [.07, -.04, -1], cE: [.07, -.04 + .05 * r, -1], cD: [-.07, -.04 - .05 * r, -1], n: [.03, .03, -1], t: [1.3, 0] }; };
// caldo: braços e pernas soltos na água; boiando: cabeça de fora, braço abanando
ciclos.caldo = t => { const s = (k, f) => Math.sin(t * f + k), c = Math.cos; return { solo: 0, y: .95, qd: [.3 + .5 * s(0, 5), .3 * s(1, 6), 0], lo: [.35 * s(2, 5.5), 0, .2 * s(3, 6)], pe: [.2 * s(4, 7), .3 * s(5, 5), 0], ca: [.3 * s(6, 6), .4 * s(7, 5), 0], bE: [.7, .7 * s(0, 8), .6 * s(1.6, 7)], aE: [.5, .8 * s(.8, 9), .6 * c(t * 7)], bD: [-.7, .7 * s(2.4, 7.4), .6 * s(4, 8)], aD: [-.5, .8 * s(3.2, 8.6), .6 * s(1, 7)], cE: [.3, -.8, .7 * s(0, 6)], nE: [.1, -.7, -.5 + .5 * s(1, 7)], cD: [-.3, -.8, .7 * s(3, 6.6)], nD: [-.1, -.7, -.5 + .5 * s(4, 7.4)] }; };
ciclos.boiar = t => { const s = Math.sin(t * 3.4), w = Math.sin(t * 7); return { solo: 0, y: .97, qd: [.10, 0, s * .05], ca: [-.15, s * .2, 0], bE: [.80, -.25 + .25 * s, .45], aE: [.70, .05 + .2 * s, .55], bD: [-.35, .92, .10], aD: [-.10 + .35 * w, .95, .12], cE: [.15, -.95, .3 * s], cD: [-.15, -.95, -.3 * s] }; };

// espuma rendada: R = bolhas e filetes, G = nuvem macia (repete sem emenda)
let guardaEsp = null;
function texEspuma() {
  if (guardaEsp) return tex(guardaEsp, { cor: false }); const n = 512, C = 22, r = sorte(31), P = Array.from({ length: C * C }, () => [r(), r()]), nv = nuvem(n, 6, 5, 12), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), e = C / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = nv[y * n + x], u = x * e + (k - .5) * 1.5, v = y * e + (nv[((y + 170) % n) * n + x] - .5) * 1.5, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const p = P[((j + q + C) % C) * C + (i + w + C) % C], d = Math.hypot(i + w + p[0] - u, j + q + p[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const o = (y * n + x) * 4; im.data[o] = clamp(1 - (b - a) * 1.9, 0, 1) * 255; im.data[o + 1] = clamp((k - .5) * 1.6 + .5, 0, 1) * 255; im.data[o + 2] = clamp(a, 0, 1) * 255; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); guardaEsp = c; return tex(c, { cor: false });
}

function criaOnda(sol, leve) {
  const n = leve ? 170 : 260, seg = leve ? [14, 10, 26, 18] : [22, 16, 44, 28], aP = [], aS = [], I = []; let b = 0;
  seg.forEach((m, s) => { for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; aP.push(15 * u + 385 * u ** 5); aS.push(s, j / m); if (i && j) { const q = b + j * (n + 1) + i, w = q - n - 1; I.push(w - 1, w, q - 1, w, q, q - 1); } } b += (m + 1) * (n + 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(aP.length * 3), 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(aP, 1)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 2)); g.setIndex(I);
  const c = h => ({ value: new THREE.Color(h) }), u = { uH: { value: 4 }, uAbre: { value: 0 }, uVida: { value: 1 }, uXb: { value: 0 }, uT: { value: 0 }, tF: { value: texEspuma() }, tN: { value: tex(Texturas.agua().relevo, { cor: false }) }, uSol: { value: sol.clone().normalize() }, cF: c('#0b98cc'), cM: c('#0fb6c9'), cE: c('#1fd9ae'), cL: c('#a6ffe6'), cC: c('#5fb4f0'), cB: c('#d6f0ff'), uS: { value: V(0, -9, 0) }, uD: { value: V(1, 0, 0) }, uSf: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: GLSL_ONDA + `attribute float aP;attribute vec2 aS;uniform float uXb,uT;uniform sampler2D tF;varying vec3 vP,vN,vTg;varying vec4 vI;varying vec4 vF;
    void main(){vec2 T,T2;float ar,fr,an,a2,f2,n2;Fo f,g;vec2 p=onda(aP,aS.x,aS.y,T,ar,fr,an,f),q=onda(aP+.12,aS.x,aS.y,T2,a2,f2,n2,g);
      vec3 X=vec3(.12,q.y-p.y,q.x-p.x),Tv=vec3(0.,T.y,T.x),N=normalize(cross(Tv,X));vec3 P=vec3(aP+uXb,p.y,p.x);
      // ondulação do mar aberto (some perto da parede, onde o surfista passa)
      float longe=aS.x<.5?S(.5,.15,aS.y):aS.x>2.5?S(.12,.5,aS.y):0.;float o=sin(P.x*.11+P.z*.17+uT*.9)*.22+sin(P.x*-.21+P.z*.33+uT*1.4)*.11+sin(P.x*.42+P.z*.51+uT*2.1)*.05;P.y+=o*longe;N.xz-=vec2(.11*cos(P.x*.11+P.z*.17+uT*.9)*.22,.17*cos(P.x*.11+P.z*.17+uT*.9)*.22)*longe;
      // água branca: massa de espuma que ferve depois que o lábio cai
      float br=S(f.fim+3.5,f.fim-1.5,f.A)*(aS.x>2.5?S(.22,.02,aS.y):aS.x<.5?S(.45,.8,aS.y):1.);if(br>.001){float b1=textureLod(tF,vec2(P.x*.045+uT*.05,ar*.05-uT*.16),0.).g,b2=textureLod(tF,vec2(P.x*.13-uT*.07,ar*.14-uT*.33),0.).g;float d=(b1*.75+b2*.4-.30)*br*(.28+.34*f.H);P+=N*d;N=normalize(N+vec3((b2-.5)*1.2,(b1-.4)*.8,(b1-.5)*1.1)*br);}
      vP=P;vN=N;vTg=Tv;vI=vec4(ar,fr,an,aS.x);vF=vec4(f.A,f.ang,f.H,f.fim);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader: `uniform float uT,uXb,uSf;uniform sampler2D tF,tN;uniform vec3 uSol,cF,cM,cE,cL,cC,cB,uS,uD;varying vec3 vP,vN,vTg;varying vec4 vI,vF;
    float S(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
    void main(){float ar=vI.x,fr=vI.y,an=vI.z,sg=vI.w,A=vF.x,ang=vF.y,H=vF.z,fim=vF.w;float face=step(1.5,sg)*step(sg,2.5),frente=step(2.5,sg),costas=step(sg,.5);
      vec3 E=normalize(cameraPosition-vP);float dist=length(cameraPosition-vP);float corre=ar-uT*${SUBIDA.toFixed(1)};float par=S(0.,.35,an)*(1.-costas);
      vec2 uv=mix(vP.xz,vec2(vP.x,corre),1.-costas*.999);
      vec3 n1=texture2D(tN,uv*vec2(.11,.055)+vec2(0.,uT*.01)).xyz*2.-1.,n2=texture2D(tN,uv*vec2(.31,.12)+vec2(uT*.02,0.)).xyz*2.-1.,n3=texture2D(tN,uv*vec2(.9,.28)).xyz*2.-1.;float pf=1./(1.+dist*.02);
      vec3 N=normalize(vN);vec2 w=(n1.xy*.34+n2.xy*.26+n3.xy*.14*pf)*(.35+.65*pf);N=normalize(N+vec3(1.,0.,0.)*w.x*.85+vTg*w.y*.55);if(dot(N,E)<0.&&sg<2.5)N=normalize(N-E*dot(N,E)*1.04);
      float h=clamp(vP.y/4.2,0.,1.2),tubo=face*S(2.4,4.,ang);                       // tubo: quanto há de teto em cima
      vec3 c=mix(cF,cM,S(.0,.5,h+w.x*.12));c=mix(c,cE,S(.28,1.,h)*.85);
      // luz atravessando a água fina perto do lábio e na cortina
      float fino=pow(clamp(fr,0.,1.),3.)*S(.9,1.5,ang)*(1.-costas);float contra=.55+.45*max(dot(-E,uSol),0.);c=mix(c,cL,fino*contra*.62);c+=cE*S(1.5,3.2,an)*face*.28;
      c*=1.+.30*(n1.y*.6+n2.x*.5)*(.4+.6*par);c*=.80+.30*max(dot(N,uSol),0.)+.14*par;
      // filetes claros que sobem a parede
      float fil=texture2D(tF,vec2(vP.x*.21+corre*.02,corre*.045)).g;c=mix(c,c*1.28+cL*.05,S(.52,.72,fil)*par*.7);
      vec3 R=reflect(-E,N);float f0=.02+.98*pow(clamp(1.-max(dot(N,E),0.),0.,1.),5.);vec3 ceu=mix(cB,cC,S(0.,.55,R.y));ceu=mix(ceu,cM*.9+cL*.16,max(tubo*.85,S(.05,-.25,R.y)));c=mix(c,ceu,clamp(f0*.80,0.,.66));
      float sp=max(dot(R,uSol),0.);c+=vec3(1.,.96,.84)*(pow(sp,420.)*7.+pow(sp,48.)*.30)*(1.-tubo*.8);
      // sombra do surfista
      vec3 d=vP-uS;float l=dot(d,uD),pe=length(d-uD*l);c*=1.-uSf*S(.62,.10,pe)*S(1.25,.55,abs(l));
      // ---------- espuma ----------
      vec2 fu=vec2(vP.x,costas>.5?vP.z-uT*.6:corre);float e1=texture2D(tF,fu*vec2(.26,.13)).r,e2=texture2D(tF,fu*vec2(.70,.42)+.3).r,e3=texture2D(tF,fu*vec2(.05,.04)).g,miudo=texture2D(tF,fu*1.3).r;float renda=e1*.55+e2*.45;
      float q=0.;                                                                     // quanto de espuma neste ponto
      q=max(q,S(fim+3.2,fim-.5,A)*(1.-frente)*(1.-costas*S(.2,4.,-vP.z-H*1.2)*.4)*1.25);               // água branca
      q=max(q,S(.945-.06*e3,1.,fr)*S(.80,1.25,ang)*step(.5,sg)*1.15);                         // crista
      q=max(q,S(.70,1.,fr)*S(1.1,1.9,ang)*(1.-costas)*.58);                            // lábio se desfazendo
      q=max(q,costas*S(1.5,-5.,A)*exp(min(0.,vP.z+H*.4)*.10)*.80);                      // rastro atrás da onda
      q=max(q,face*(.10+.16*S(5.,-2.,A)+.30*e3*S(1.7,.2,an))*S(.0,.2,an+.1)*(1.-tubo*.35));                        // renda na parede
      float cai=S(-2.6,-4.6,A)*S(fim-34.,fim,A);q=max(q,frente*max(cai*S(-.4,1.4,vP.z)*exp(-max(vP.z-H*.75,0.)*.42)*(.55+.55*e3),S(6.,-8.,A)*.40*exp(-max(vP.z-2.,0.)*.07)));   // onde o lábio bate
      q=max(q,face*S(-3.4,-5.,A)*S(.9,.0,an)*(.62+.45*e3));q=max(q,S(4.2,5.3,an)*(1.-costas)*.95);
      float br=S(1.02-q,1.28-q,renda*.82+e3*.22+miudo*.06);br=max(br,S(.95,1.2,q));float so=.80+.28*clamp(dot(normalize(vN),uSol),0.,1.)-.22*(1.-e3)-.10*(1.-miudo);vec3 esp=mix(vec3(.70,.90,.98),vec3(1.06,1.07,1.05),clamp(so+.12,0.,1.));esp=mix(esp,mix(cE,vec3(.85,1.,.97),.62),tubo*.45);c=mix(c,esp,br*.95);
      float nv=S(70.,330.,dist);c=mix(c,cB*.97,nv*.85);gl_FragColor=vec4(c,1.);}` }));
  m.frustumCulled = false; m.userData = { u, semAO: true }; return m;
}

// fita de espuma que a prancha deixa na parede
class Esteira {
  constructor(cena, n) { this.n = n; this.L = []; this.t = 0; const g = new THREE.BufferGeometry(), I = []; this.p = new THREE.BufferAttribute(new Float32Array(n * 9), 3).setUsage(THREE.DynamicDrawUsage); this.u = new THREE.BufferAttribute(new Float32Array(n * 9), 3).setUsage(THREE.DynamicDrawUsage); for (let i = 1; i < n; i++) for (let k = 0; k < 2; k++) { const a = (i - 1) * 3 + k, b = i * 3 + k; I.push(a, a + 1, b, a + 1, b + 1, b); } g.setAttribute('position', this.p); g.setAttribute('aU', this.u); g.setIndex(I); this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { tF: { value: texEspuma() } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec3 aU;varying vec3 vU;void main(){vU=aU;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tF;varying vec3 vU;void main(){float k=clamp(vU.z,0.,1.),b=max(1.-abs(vU.x),0.);float r=texture2D(tF,vec2(vU.x*.11,vU.y*.21)).r*.5+texture2D(tF,vec2(vU.x*.26+.4,vU.y*.5)).r*.5;float fim=pow(1.-k,1.5),novo=smoothstep(.16,0.,k),beira=smoothstep(.35,.85,abs(vU.x))*.22;float q=.30+fim*.34+novo*.45+beira;float a=smoothstep(1.-q,1.22-q,r)*smoothstep(0.,.22,b)*fim*.85;if(a<.01)discard;gl_FragColor=vec4(vec3(.97,1.04,1.04),a);}' })); this.m.frustumCulled = false; this.m.userData.semAO = true; this.m.renderOrder = 2; cena.add(this.m); }
  limpa() { this.L.length = 0; this.m.visible = false; } corta() { if (this.L.length) this.L[0].corte = 1; }
  atualiza(dt, J, liga) {
    for (const q of this.L) { q.t += dt; q.w += SUBIDA * .55 * dt; } if (liga) { const q = { x: J.x - .55 * Math.cos(J.dir), w: J.w - .55 * Math.sin(J.dir), t: 0, d: (this.L[0] ? this.L[0].d : 0) + J.v * dt, l: .10 + Math.min(.26, Math.abs(J.om) * .06) }; if ((this.t -= dt) <= 0 || !this.L.length) { this.t = .045; this.L.unshift(q); } else Object.assign(this.L[0], { x: q.x, w: q.w, d: q.d, t: 0 }); } while (this.L.length > this.n || (this.L.length && this.L[this.L.length - 1].t > 2.1)) this.L.pop();
    const L = this.L; this.m.visible = L.length > 2; if (!this.m.visible) return; const xb = J.w_.xb, c = V(), l = V(); let ant = null;
    for (let i = 0; i < this.n; i++) { const q = L[Math.min(i, L.length - 1)], a = q.x - xb, f = forma(a, J.P), t = Math.min(q.w / f.r, f.ang * .97), b = base(a, t, J.P), N = V(...b.N); c.set(q.x, b.p.y, b.p.z).addScaledVector(N, .035); const viz = L[Math.min(i + 1, L.length - 1)] === q ? L[L.length - 2] : L[Math.min(i + 1, L.length - 1)]; const dx = q.x - viz.x, dw = q.w - viz.w, s = viz === L[L.length - 2] && i >= L.length - 1 ? -1 : 1; l.set(...b.U).multiplyScalar(dx * s).addScaledVector(V(...b.T), -dw * s); if (l.lengthSq() < 1e-6) l.copy(ant || V(0, 1, 0)); l.normalize(); ant = l.clone(); const lg = q.l * (1 + q.t * 1.7), k = q.corte ? 1 : q.t / 2.1; for (let j = 0; j < 3; j++) { const z = j - 1; this.p.setXYZ(i * 3 + j, c.x + l.x * z * lg, c.y + l.y * z * lg, c.z + l.z * z * lg); this.u.setXYZ(i * 3 + j, z, q.d, k); } } this.p.needsUpdate = this.u.needsUpdate = true;
  }
}

// costa verde, barcos e gaivotas (andam junto com a onda: estão longe)
function paisagem() {
  const P = [], r = sorte(9), E = new THREE.SphereGeometry(1, 40, 24), g = new THREE.Group(), cm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }); cm.onBeforeCompile = s => { s.uniforms.tF = { value: texEspuma() }; const N = 'float b=texture2D(tF,vec2(p.x+p.z,p.y*1.3)*.011).g*.6+texture2D(tF,vec2(p.x-p.z,p.y*1.6)*.034).b*.4;'; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D tF;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec3 p=position;float b=textureLod(tF,vec2(p.x+p.z,p.z*.7)*.009,0.).g-.5;transformed+=normal*b*11.*smoothstep(4.,14.,p.y);vW=p;}'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D tF;').replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 p=vW;' + N + 'float m=smoothstep(3.5,7.,p.y);diffuseColor.rgb*=mix(1.,.50+b*1.15,m);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.46,.38),smoothstep(.36,.26,b)*m*.5);}'); };
  const morro = (x, z, w, h, n) => { for (let i = 0; i < n; i++) { const k = (i + .5) / n, px = x + (k - .5) * w + (r() - .5) * w * .08, al = h * (.35 + .65 * Math.sin(k * Math.PI)) * (.7 + r() * .5); P.push([E, onde(px, -4, z + (r() - .5) * 26, 0, r() * 3, 0, [w / n * (1.1 + r() * .5), al, 24 + r() * 14]), ['#4fa66c', '#62b878', '#3f9467', '#79c283', '#58ab8c'][r() * 5 | 0]]); } P.push([E, onde(x, -1.2, z + 14, 0, 0, 0, [w * .62, 3.4, 30]), '#f3dfae']); };
  morro(330, -150, 190, 62, 9); morro(430, 60, 150, 44, 7); morro(60, -390, 130, 30, 6); morro(-260, -330, 210, 48, 8); morro(-330, 120, 160, 40, 6);
  for (let i = 0; i < 26; i++) { const a = i / 26; P.push([new THREE.BoxGeometry(1, 1, 1), onde(395 + a * 90, 3.5 + r() * 3, 48 + r() * 18 - 20, 0, r(), 0, [5 + r() * 4, 5 + r() * 8, 6]), ['#ffffff', '#ffe9d0', '#ffd0b8', '#e8f4ff'][r() * 4 | 0]]); }
  const m = new THREE.Mesh(junta(P), cm); m.userData.semAO = true; g.add(m);
  const B = []; for (const [x, z, s, c] of [[120, -120, 1.3, '#ff5a3c'], [190, 70, 1.2, '#ffd21f'], [-90, -170, 1.5, '#2a7cff'], [75, 95, 1, '#ff4fa0']]) { const v = new THREE.BufferGeometry(); v.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.2, 0, 4.2, 1.4, 0, 0, 12, 0, 0, 12, 0, -2.8, 1.4, 0, 0, 1.2, 0], 3)); v.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); v.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); v.setIndex([0, 1, 2, 3, 4, 5]); B.push([v, onde(x, 0, z, 0, .5, 0, s), c], [E, onde(x, .7, z, 0, .5, 0, [4.4 * s, 1.1 * s, 1.3 * s]), '#ffffff']); }
  const b = new THREE.Mesh(junta(B), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide })); b.userData.semAO = true; g.add(b);
  const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .22, 0, 0, -.22, .7, .12, 0, 1.5, 0, -.18, 0, 0, .22, -.7, .12, 0, 0, 0, -.22, -1.5, 0, -.18], 3)); ag.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 5, 6, 7]); ag.computeVertexNormals(); const uG = { uT: { value: 0 } }, gm = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }); gm.onBeforeCompile = s => { s.uniforms.uT = uG.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=abs(position.x)*.42*sin(uT*7.+instanceMatrix[3].x);'); };
  const ga = new THREE.InstancedMesh(ag, gm, 9); ga.frustumCulled = false; ga.userData.semAO = true; g.add(ga); g.userData.atualiza = t => { uG.uT.value = t; for (let i = 0; i < 9; i++) { const a = t * .14 + i * .7, R = 22 + i * 3.5; ga.setMatrixAt(i, onde(28 + Math.cos(a) * R, 10 + i * .9 + Math.sin(t * .5 + i), -14 + Math.sin(a) * R, 0, -a, .25, .62)); } ga.instanceMatrix.needsUpdate = true; b.position.y = Math.sin(t * .8) * .3; }; return g;
}

// ---------- palco ----------
export class SurfCena {
  constructor(tela, J, hud, { fixar = null, movel = null } = {}) {   // tela = um Motor já aberto ou um canvas
    this.J = J; this.H = hud; const M = this.M = tela.abrir ? tela : new Motor(tela, { fixar }); if (movel != null) M.movel = movel; const c = this.cena = new THREE.Scene(), dir = V(.46, .60, .52), leve = M.movel;
    const ceu = this.ceu = criaCeu({ alto: '#1f7fe8', meio: '#6fbef7', baixo: '#d6f0ff', sol: dir, nuvens: .46 }), u = ceu.userData.u; c.add(ceu); c.fog = new THREE.Fog('#cfeaff', 120, 620); u.uHdr.value = .25; M.ambiente(c, new THREE.Mesh(ceu.geometry, ceu.material), .72, .02); u.uHdr.value = 1; c.add(new THREE.HemisphereLight('#d2efff', '#27c5c4', 1.0)); this.sol = M.sol(c, dir, '#fff1d6', 3.1, 5); const fr = new THREE.DirectionalLight('#bff6f0', .9); fr.position.set(-6, 3, 7); c.add(fr, fr.target);
    this.onda = criaOnda(dir, leve); c.add(this.onda); this.pais = paisagem(); c.add(this.pais); this.agua = new Particulas(c, leve ? 1500 : 4200); this.est = new Esteira(c, leve ? 30 : 44); this.sDir = dir.clone().normalize();
    const a = this.a = new Atleta({ sexo: 'ela', roupa: [], macacao: 'longo', cabelo: 'rabo', altura: 1.04, leve, cores: { pele: '#d99a72', cabelo: '#5a2f16', macacao: '#ff5a3c', detalhe: '#ffe14a', camisa: '#ff5a3c' } }); a.raiz.scale.x = -1; c.add(a.raiz); a.olhar = V(); a.ir('surf', 0); this.pr = prancha('#ffffff', '#ff3d7f', '#12c5b0', 1.9); c.add(this.pr);
    this.baixo = 0; this.vb = 0; this.tw = 0; this.vtw = 0; this.ro = 0; this.ac = 0; this.vAnt = 0; this.pe = 1; this.ikP = { E: V(), D: V() }; this.ikP.E.q = new THREE.Quaternion(); this.ikP.D.q = new THREE.Quaternion(); const eX = V(1, 0, 0), eZ = V(0, 0, 1), qq = new THREE.Quaternion();
    // o corpo comanda a prancha: cabeça e ombros viram antes, braços equilibram, quadril vai para dentro da curva
    a.extra = o => { const s = a.atual, k = this.pe, w = this.tw * k, i = this.ro * k; s.y -= this.baixo * k; s.z += i * .10; s.x -= clamp(this.ac * .010, -.07, .07) * k; o[1].quaternion.premultiply(qq.setFromAxisAngle(Y, w * .30)); o[2].quaternion.premultiply(qq.setFromAxisAngle(Y, w * .45)); o[4].quaternion.premultiply(qq.setFromAxisAngle(Y, w * .40)); for (const j of [6, 10]) { o[j].quaternion.premultiply(qq.setFromAxisAngle(eZ, -i * .42)); o[j].quaternion.premultiply(qq.setFromAxisAngle(eX, (j === 6 ? -1 : 1) * w * .35)); } };
    this.h = V(1, 0, 0); this.n = V(0, 1, 0); this.up = V(0, 1, 0); this.p = V(); this.erro = V(); this.incl = 0; this.lado = 1; this.tc = 0; this.surge = 0; this.ab = 0; this.m4 = new THREE.Matrix4(); this.intro = 0; this.queda = null;
    J.ouve = this.ouvidos(); M.abrir({ cena: c, atualiza: (dt, t, real) => this.atualiza(dt, t, real), cantos: false, grade: { brilho: .24, limiar: 1.15, cor: 1.10, contraste: 1.03, vinheta: .10, exposicao: .96 } }); this.inicio(true);
  }
  iniciar() { this.M.iniciar(); } parar() { this.M.parar(); S.calar(); S.abafar(0); }
  inicio(corte) { this.est.limpa(); this.queda = null; this.ant = null; this.erro.set(0, 0, 0); this.intro = this.J.mode === 'pronto' ? 1 : 0; this.corte = corte !== false; this.a.raiz.visible = this.pr.visible = true; this.pe = this.J.mode === 'pronto' ? 0 : 1; this.baixo = this.vb = this.tw = this.vtw = this.ro = this.ac = 0; this.vAnt = this.J.v; if (!this.pe) this.a.ir('remar', 0); else if (this.a.clipe === 'boiar' || this.a.clipe === 'caldo') this.a.ir('surf', 0); this.h.set(1, 0, 0); this.n.set(0, 1, 0); this.tc = 0; S.abafar(0); S.local('praia'); }
  ouvidos() {
    const J = this.J, M = this.M, demo = () => J.mode === 'demo', som = (f, ...a) => { if (!demo()) S[f](...a); };
    return {
      inicio: () => this.inicio(), solta: () => { som('apito', 1); }, abrindo: () => { this.H && this.H.nota('O TUBO ESTÁ ABRINDO', '', '#7dffe0'); som('assobio', 0, .8); },
      falha: () => som('toque', 0, .3), impulso: q => { this.vb += 2.6; som('perfeito', Math.round(q * 6)); som('espirro', 0, .5); M.camera.aproxima(.25 + q * .25); this.jato(16, 2.2); }, curva: f => { som('espirro', -.1, .7 * f + .2); this.jato(26 * f, 3.4); },
      batida: f => { this.vb += 1.6 * f; som('espirro', .1, f); som('baque', 0, .4 * f); if (!demo()) M.impacto(.28 * f); this.jato(60 * f, 5, true); }, floater: () => som('espirro', 0, .5), salto: f => { this.vb -= 2.2; som('assobio', 0, 1); som('espirro', 0, .8); this.jato(44, 4, true); this.est.corta(); if (!demo()) M.cameraLenta(.55, .35); },
      pouso: f => { this.vb += 3.4 + 1.2 * f; som('baque', 0, .9 * f); som('espirro', 0, .9); if (f > .9) som('perfeito', 5); if (!demo()) M.impacto(.5 * f); this.est.corta(); this.jato(60, 4.2); },
      entrou: () => { S.local('tubo'); if (!demo()) { S.abafar(.82); this.H && this.H.clarao(.22); } }, saiu: t => { S.abafar(0); S.local('praia'); if (!demo() && J.mode !== 'wipe') { this.H && this.H.clarao(.3); if (t > .8) { som('perfeito', 7); som('vibra', .5); this.jato(50, 5); } } },
      completa: () => { som('vibra', 1); som('apito', 2); }, caiu: mot => { S.abafar(mot === 'ombro' ? 0 : .7); setTimeout(() => S.abafar(0), 900); som('baque', 0, 1); som('espirro', 0, 1); this.cai(mot); },
    };
  }
  // jato de água da borda da prancha, para fora da curva
  jato(n, f, alto) { const J = this.J, l = V().crossVectors(this.n, this.h), s = -Math.sign(J.om || 1), k = this.M.movel ? .6 : 1; this.agua.solta({ p: this.p.clone().addScaledVector(this.h, -.55), v: this.h.clone().multiplyScalar(J.v * .35).addScaledVector(l, s * f * .6).addScaledVector(this.n, f * (alto ? .75 : .5)).add(V(0, f * .35, 0)), abre: f * .45, n: n * 2.4 * k | 0, vida: .75, tam: .062, cor: ['#ffffff', '#e6fffb', '#c8fbf4'], alfa: .60, grav: 9, freio: .9, caixa: .18 }); this.agua.solta({ p: this.p.clone(), v: this.h.clone().multiplyScalar(J.v * .3).addScaledVector(l, s * f * .9).add(V(0, f * .6, 0)), abre: f * .55, n: n * 1.6 * k | 0, vida: .8, tam: .020, cor: '#ffffff', alfa: 1, grav: 9.5, freio: .2, forma: 2 }); }
  cai() { const J = this.J, f = J.f || forma(J.a, J.P); this.queda = { p: this.p.clone(), v: V(J.v * .75, 2.2, 3.4), g: V(), gv: V(3.5 + Math.random() * 2, 2, 4 * (Math.random() < .5 ? -1 : 1)), q0: this.a.raiz.quaternion.clone(), b: this.pr.position.clone(), bv: V(J.v * .6, 4.5, 3), bg: 0, t: 0, agua: false }; this.a.ik.E = this.a.ik.D = null; this.M.impacto(.7, { lento: .4, dur: .6 }); this.jato(80, 5, true); this.a.ir('caldo', .2); }

  // posição e direção da prancha para o estado atual
  pose(dt) {
    const J = this.J, A = J.air, xb = J.w_.xb, P = J.P, p = V(), h = V(), n = V(), up = V(); let duro = 14;
    if (A) {
      const b0 = base(J.a, Math.min(A.t < A.T ? A.alvoW / forma(J.a, P).r : .5, 1.6), P), k = clamp(A.t / A.T, 0, 1), k2 = k * k * (3 - 2 * k), d = lerp(A.dir0, -.45, k2), hb = V(...b0.T).multiplyScalar(Math.cos(d)).addScaledVector(V(...b0.U), Math.sin(d)); p.set(J.x, A.y, A.z); n.set(...b0.N).lerp(V(0, 1, .1), .75 * Math.sin(k * Math.PI)).normalize(); hb.addScaledVector(n, -hb.dot(n)).normalize(); h.copy(hb).applyAxisAngle(n, A.spin * G); up.copy(n).lerp(Y, .35).normalize(); duro = 40;
    } else if (J.flo) { const f = forma(J.a, P), q = ponto(f, Math.min(f.ang, 100 * G)); p.set(J.x, q.y + .10 * f.H + .03, q.z - .15); h.set(1, -.06, 0).normalize(); n.set(0, 1, .12).normalize(); up.copy(n); }
    else { const f = forma(J.a, P), t = J.w / f.r, b = base(J.a, t, P), T = V(...b.T), U = V(...b.U), N = V(...b.N), c = Math.cos(J.dir), s = Math.sin(J.dir), st = Math.sin(clamp(t, 0, Math.PI / 2)); h.copy(T).multiplyScalar(c).addScaledVector(U, s).normalize(); const l = T.clone().multiplyScalar(-s).addScaledVector(U, c); this.incl = suave(this.incl, clamp(J.om * J.v * .035, -.85, .85), 9, dt); const tr = Math.min(1, J.v / 14), T9 = this.M.t; p.set(J.x, b.p.y, b.p.z).addScaledVector(N, .050 + tr * .014 * Math.sin(T9 * 11 + J.x * .9)); h.addScaledVector(N, tr * (.030 * Math.sin(T9 * 7.3 + J.x * .6) + .012 * Math.sin(T9 * 17)) + .03 * tr).normalize(); n.copy(N).addScaledVector(Y, .30 * st).addScaledVector(l, this.incl * .55).normalize(); up.copy(N).addScaledVector(Y, (J.emTubo ? 1.1 : .62) * st).addScaledVector(l, this.incl * .95).normalize(); }
    const loc = V(J.x - xb, p.y, p.z); if (this.ant && dt > 0) { const salto = loc.distanceTo(this.ant); if (salto > .35 + 22 * dt) this.erro.add(this.ant.clone().sub(loc)); } this.ant = loc; this.erro.multiplyScalar(Math.exp(-9 * dt)); p.add(this.erro);
    const k = dt > 0 ? 1 - Math.exp(-duro * dt) : 1; this.h.lerp(h, k); if (this.h.lengthSq() < .05) this.h.copy(h); this.h.normalize(); this.n.lerp(n, k).normalize(); this.up.lerp(up, k).normalize(); this.p.copy(p);
  }
  monta(dt) { // prancha e surfista no lugar, pés presos
    const a = this.a, h = this.h, n = this.n.clone().addScaledVector(h, -this.n.dot(h)).normalize(), x = V().crossVectors(n, h), m = this.m4; m.makeBasis(x, n, h); this.pr.quaternion.setFromRotationMatrix(m); this.pr.position.copy(this.p);
    const u = this.up.clone().addScaledVector(h, -this.up.dot(h)).normalize(), xr = h.clone().negate(), z = V().crossVectors(xr, u), k = this.pe, e = k * k * (3 - 2 * k), q = this.qa ??= new THREE.Quaternion(); m.makeBasis(xr, u, z); a.raiz.quaternion.setFromRotationMatrix(m); a.raiz.position.copy(this.p);
    if (k < 1) { m.makeBasis(x, n, h); q.setFromRotationMatrix(m); a.raiz.quaternion.slerpQuaternions(q, a.raiz.quaternion.clone(), e); a.raiz.position.addScaledVector(h, -.12 * (1 - e)).addScaledVector(n, .10 * (1 - e)); }   // deitado, de frente para o bico
    if (k <= 0) { a.ik.E = a.ik.D = null; return; } a.ik.E = this.ikP.E; a.ik.D = this.ikP.D; a.corpo.rotation.set(0, 0, 0); a.raiz.updateMatrixWorld(true); const inv = a.corpo.matrixWorld.clone().invert(), nl = n.clone().transformDirection(inv); q.setFromUnitVectors(Y, nl);
    const arco = Math.sin(Math.PI * e); for (const [L, d, g, s] of [['E', .34, -.55, 1], ['D', -.40, .12, -1]]) { a.ik[L].copy(this.p).addScaledVector(h, lerp(-.95, d, e)).addScaledVector(x, (1 - e) * .10 * s).addScaledVector(n, .125 + arco * .16).applyMatrix4(inv); a.ik[L].q.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(Y, -g)); }
  }
  rola(dt) { // caldo: o corpo capota solto, afunda e volta à tona ao lado da prancha
    const q = this.queda, a = this.a; q.t += dt; q.v.y -= 9 * dt; q.p.addScaledVector(q.v, dt);
    if (q.p.y < .15 && !q.agua) { q.agua = true; q.ta = 0; S.espirro(0, 1); this.agua.solta({ p: q.p, v: V(2, 3.5, 1), abre: 3, n: this.M.movel ? 50 : 110, vida: 1, tam: .20, cor: ['#ffffff', '#dffbf7'], alfa: .7, grav: 8, freio: 1 }); }
    if (q.agua) { q.ta += dt; const sobe = q.ta > .42; q.p.z = suave(q.p.z, Math.max(q.p.z, 5.6), 2.2, dt); q.v.y = 0; q.v.multiplyScalar(Math.exp(-1.9 * dt)); q.gv.multiplyScalar(Math.exp(-2.2 * dt)); q.p.y = lerp(q.p.y, sobe ? -1.12 + Math.sin(q.t * 2.6) * .07 : -1.75, 1 - Math.exp(-(sobe ? 4.5 : 3.2) * dt)); if (sobe && !q.fora) { q.fora = true; a.ir('boiar', .45); S.espirro(0, .4); this.agua.solta({ p: q.p.clone().setY(.1), v: V(0, 2.2, 0), abre: 1.6, n: 30, vida: .7, tam: .10, cor: '#ffffff', alfa: .6, grav: 8 }); } }
    q.g.addScaledVector(q.gv, dt); const gira = (this.qc ??= new THREE.Quaternion()).copy(q.q0).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(q.g.x, q.g.y, q.g.z))); if (q.fora) { q.em = Math.min(1, (q.em || 0) + dt * 2.2); gira.slerp(new THREE.Quaternion().setFromAxisAngle(Y, .25), q.em); } a.raiz.position.copy(q.p); a.raiz.quaternion.copy(gira);
    q.bv.y -= 9 * dt; q.b.addScaledVector(q.bv, dt); if (q.b.y < .12 || q.bn) { q.bn = true; q.b.y = .12 + Math.sin(q.t * 4) * .05; q.bv.y = 0; q.bv.x *= Math.exp(-2 * dt); q.bv.z *= Math.exp(-2 * dt); const k = 1 - Math.exp(-1.6 * dt); q.b.x += (q.p.x + 1.3 - q.b.x) * k; q.b.z += (q.p.z + .5 - q.b.z) * k; q.bg = suave(q.bg, Math.round(q.bg / (2 * Math.PI)) * 2 * Math.PI, 4, dt); } else q.bg += dt * 7; this.pr.position.copy(q.b); this.pr.rotation.set(q.bg, .8 + q.bg * .1, Math.sin(q.t * 3) * .08); this.p.copy(q.p);
  }

  atualiza(dt, t, real) {
    const J = this.J, M = this.M, C = M.camera, a = this.a, u = this.onda.userData.u; if (dt > 0) J.passo(dt); const xb = J.w_.xb, P = J.P; u.uH.value = P.H; u.uAbre.value = P.abre; u.uVida.value = P.vida; u.uXb.value = xb; u.uT.value = t; this.ceu.userData.u.uT.value = t; this.pais.position.x = xb; this.pais.userData.atualiza(t);
    const anda = J.mode === 'ride' || J.mode === 'demo' || J.mode === 'fim' || J.mode === 'pronto', ar = J.air, f = forma(J.a, P);
    if (this.queda) this.rola(dt); else {
      this.pose(dt); const alto = Math.abs(this.incl), ft = ar ? ar.t / ar.T : 0; if (J.mode === 'pronto') this.pe = clamp(((J.tPronto || 0) - 1.15) / .60, 0, 1); else if (this.pe < 1) this.pe = Math.min(1, this.pe + dt / .5);
      const post = this.pe <= 0 ? 'remar' : this.pe < .35 ? 'surfApoio' : this.pe < 1 ? 'surfBaixo' : ar ? (J.inp.grab && ar.t > .12 ? 'surfGrab' : ft > .74 ? 'surfPousa' : 'surfAr') : J.emTubo ? 'surfTubo' : J.flo ? 'surfFlo' : alto > .30 ? (J.om > 0 ? 'surfCurva' : 'surfTopo') : J.agacha > .4 || J.pump ? 'surfBaixo' : 'surf'; a.ir(post, this.pe < 1 ? .16 : ar ? .16 : .30);
      if (dt > 0) { const ac = clamp((J.v - this.vAnt) / dt, -14, 14); this.vAnt = J.v; this.ac = suave(this.ac, ac, 6, dt); this.ro = suave(this.ro, ar ? 0 : this.incl, 7, dt); const carga = ar ? -.02 : clamp((J.v - 9) * .006 + Math.abs(J.om) * J.v * .0042, 0, .17) + Math.sin(this.M.t * 9.1) * .004 * J.v / 10, tw = ar ? clamp(ar.spinV / 470, -1, 1) * .5 : clamp(-J.om * .26, -.62, .62), n = Math.ceil(dt * 125), q = dt / n; for (let i = 0; i < n; i++) { this.vb += ((carga - this.baixo) * 130 - this.vb * 11) * q; this.baixo = clamp(this.baixo + this.vb * q, -.10, .26); this.vtw += ((tw - this.tw) * 90 - this.vtw * 12) * q; this.tw += this.vtw * q; } }
      this.monta(dt); a.olhar.copy(this.p).addScaledVector(this.h, 5).add(V(1.5, 1.2, 0)); }
    a.atualiza(dt); this.sol.segue(this.p.x, this.p.z, this.p.y); u.uD.value.copy(this.h); const alt = ar ? 1 - clamp(ar.y - ar.y0, 0, 2) * .35 : 1; u.uS.value.copy(this.p).addScaledVector(this.sDir, ar ? -.5 : -.12); u.uSf.value = this.queda ? 0 : .42 * alt;
    this.est.atualiza(dt, J, anda && !ar && !J.flo && J.w > -.3); this.respinga(dt, f, anda); this.agua.atualiza(dt); this.filma(dt, real, f); this.sons(f);
  }
  respinga(dt, f, anda) {
    if (dt <= 0) return; const J = this.J, A = this.agua, k = this.M.movel ? .42 : 1, xb = J.w_.xb, r = Math.random, vez = n => { n *= dt * k; return (n | 0) + (r() < n % 1 ? 1 : 0); };
    let n = vez(150); while (n-- > 0) { // fumaça de água soprada da crista
      const a = -3 + r() * r() * 13, g = forma(a, J.P); if (g.ang < 62 * G) continue; const q = ponto(g, Math.min(g.ang, 110 * G)); A.solta({ p: V(a + xb, q.y + .12 * g.H, q.z - .1), v: V(1, 1.7, -3.6), abre: .9, n: 1, vida: 1.0, tam: .34, cor: '#ffffff', alfa: .11, grav: 3.2, freio: .5 }); }
    n = vez(110); while (n-- > 0) { // pancada do lábio na água
      const a = f.fim - J.P.abre * 0 + 2.6 - r() * 5, g = forma(a, J.P); A.solta({ p: V(a + xb, .2 + r() * .5, g.zc + g.rz + r() * .6), v: V(1.5, 3.4 + r() * 2.2, 1.2), abre: 1.7, n: 1, vida: .9, tam: .26, cor: ['#ffffff', '#e9fffc'], alfa: .55, grav: 7.5, freio: .5 }); }
    n = vez(70); while (n-- > 0) { const a = f.fim - 1 - r() * 16, g = forma(a, J.P); A.solta({ p: V(a + xb, g.H * (.5 + r() * .6), g.zc + g.rz * r()), v: V(1.5, 2.2, 1.4), abre: 1.5, n: 1, vida: .8, tam: .30, cor: '#ffffff', alfa: .42, grav: 6, freio: .4 }); }
    if (J.emTubo) { n = vez(46); while (n-- > 0) { const a = J.a - 1 + r() * 6, g = forma(a, J.P), w = (150 + r() * 70) * G; if (g.ang < w) continue; const q = ponto(g, w); A.solta({ p: V(a + xb, q.y - .05, q.z), v: V(2, -.6, .2), abre: .4, n: 1, vida: .7, tam: .022, cor: '#e8fffa', alfa: .9, grav: 8, forma: 2 }); } }
    if (anda && !J.air && !J.flo) { const força = clamp(J.v / 12, 0, 1.4) * (.3 + Math.abs(J.om) * .75 + J.freia * .8), l = V().crossVectors(this.n, this.h), s = -Math.sign(J.om || .01) * (Math.abs(J.om) > .5 ? 1 : 0), m = vez(330 * força); if (m > 0) A.solta({ p: this.p.clone().addScaledVector(this.h, -.62).addScaledVector(l, s * .12), v: this.h.clone().multiplyScalar(J.v * .42).addScaledVector(l, s * (1.2 + Math.abs(J.om) * .9)).addScaledVector(this.n, .8 + Math.abs(J.om) * .5).add(V(0, .7, 0)), abre: 1.0, n: m, vida: .55, tam: .042, cor: ['#ffffff', '#dcfff8'], alfa: .62, grav: 9, freio: .7, caixa: .08 }); const z = vez(150 * força); if (z > 0) A.solta({ p: this.p.clone().addScaledVector(this.h, .25).addScaledVector(l, (r() < .5 ? -1 : 1) * .2), v: this.h.clone().multiplyScalar(J.v * .55).addScaledVector(l, s * 2).addScaledVector(this.n, 1.1), abre: .9, n: z, vida: .45, tam: .018, cor: '#ffffff', grav: 9, forma: 2 }); }
  }
  filma(dt, real, f) {
    const J = this.J, C = this.M.camera, p = this.p, a = J.a, demo = J.mode === 'demo'; const saindo = !J.emTubo && this.tc > .5 && J.saiu < 2.5 && a < 2.4 + 3.2 * J.P.abre; this.tc = suave(this.tc, (J.emTubo || saindo) && !this.queda ? 1 : 0, J.emTubo ? 2.6 : 3.2, dt); this.lado = suave(this.lado, J.air ? this.lado : clamp(Math.cos(J.dir) * 1.2, -.35, 1), 1.6, dt);
    const tras = clamp(Math.min(5.4, a + 3.6 - 2.4 * J.P.abre), -1.2, 5.4) * (.45 + .55 * this.lado), zf = Math.max(p.z, f.zc + .2), fora = V(p.x - tras, clamp(1.15 + p.y * .62, 1.3, 9), zf + 5.1), alvoF = V(p.x + 2.1 * this.lado + (5.4 - tras) * -.12, lerp(p.y, f.H * .5, .30) + .75, p.z - .2);
    if (this.queda) { fora.set(p.x - 3.5, 2.6, Math.max(zf, 2) + 6.2); alvoF.set(p.x, .9, p.z); }
    const ac = Math.max(a - 2.5, J.f ? f.fim + .9 : -4), g = forma(ac, J.P), dentro = V(ac + J.w_.xb, g.ry * .98, g.zc + g.rz * .10), alvoD = V(p.x + 2.4, lerp(p.y + .8, g.ry, .4), lerp(p.z, g.zc, .45)), k = this.tc * this.tc * (3 - 2 * this.tc);
    C.pos.lerpVectors(fora, dentro, k); C.alvo.lerpVectors(alvoF, alvoD, k); const volta = J.emTubo ? Math.sin(Math.PI * k) : 0; C.pos.x += volta * (4.2 + 3 * J.P.abre); C.alvo.x -= volta * 2.6; C.alvo.y = lerp(C.alvo.y, p.y + .8, volta);   // entra contornando o lábio, pela boca do tubo
    C.fov = lerp(44 + clamp(J.v - 6, 0, 12) * 1.25 + (J.air ? 4 : 0), 78, k); C.rola = lerp(clamp(-this.incl * .13, -.12, .12), Math.sin(this.M.t * .9) * .03 - this.incl * .06, k); C.macia = 0;
    if (demo) { const s = Math.sin(this.M.t * .13); C.pos.set(p.x + 3 + s * 4, 2.1 + p.y * .25, zf + 7.6); C.alvo.set(p.x - .6 + s * 1.5, f.H * .52, p.z); C.fov = 46; C.rola = 0; if (a < 0) { C.pos.x = p.x + 5; C.pos.y = 1.5; } }
    if (this.intro > 0) { if (J.mode !== 'pronto') this.intro = Math.max(0, this.intro - real * 1.1); const q = this.intro * this.intro * (3 - 2 * this.intro), e = Math.min(1, (J.tPronto || 0) / 2.4); C.pos.lerp(V(p.x + 9 - e * 5, 2.2 + e * .6, zf + 8), q); C.alvo.lerp(V(p.x - 3 + e * 2, f.H * .5, 0), q); C.fov = lerp(C.fov, 50, q); C.rola *= 1 - q; } if (J.mode !== 'pronto') J.tPronto = 0;
    // a câmera viaja junto com a onda: suaviza a posição em relação à onda, não em relação ao mundo
    const xb = J.w_.xb, L = this.loc ??= { p: V(), a: V() }; const pl = C.pos.clone().setX(C.pos.x - xb), al = C.alvo.clone().setX(C.alvo.x - xb), v = demo ? 2.2 : lerp(6, 9, k) + volta * 7; if (this.corte) { L.p.copy(pl); L.a.copy(al); this.corte = false; C.f = C.fov; C.r = C.rola; } else { L.p.lerp(pl, 1 - Math.exp(-v * Math.max(dt, 0))); L.a.lerp(al, 1 - Math.exp(-v * 1.5 * Math.max(dt, 0))); }
    C.pos.copy(L.p).setX(L.p.x + xb); C.alvo.copy(L.a).setX(L.a.x + xb); C.p.copy(C.pos); C.a.copy(C.alvo);
  }
  sons() { const J = this.J; if (!S.pronto) return; if (J.mode === 'demo' || J.mode === 'parado') { S.ambiente('mar', .16, 600); S.ambiente('agua', 0); S.ambiente('vento', .02); return; } const t = J.emTubo ? 1 : 0, v = clamp(J.v / 16, 0, 1), ar = J.air ? 0 : 1; S.ambiente('mar', .42 + .35 * J.perigo + .30 * t, 620 + 500 * J.perigo); S.ambiente('agua', (.05 + .16 * v + .05 * Math.min(3, Math.abs(J.om))) * ar, 1100 + 1900 * v); S.ambiente('vento', .05 + .12 * v + (J.air ? .12 : 0), 380 + 700 * v); }
}
