// NAZARÉ: a água da onda gigante, o morro do farol com o forte e o público, e a moto aquática do reboque.
// Escala: 1 unidade do mundo = "esc" metros (perto de 4). A física trabalha em unidades; só o que tem tamanho de gente (surfista, prancha, moto) é encolhido.
import { Texturas, tex, junta, onde, sorte, nuvem } from './texturas.js';
import { bloco, tubo, corV, malha } from './mundo.js';
import { GLSL_ONDA } from './onda.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const SUBIDA = 2.6;                                   // água subindo a parede, unidades/s
export const LUZ = { dir: V(.80, .46, .34), sol: '#ffe2b4', alto: '#3f78ba', meio: '#93bcd9', baixo: '#efe3cf', nevoa: '#dfe0d8' };

// espuma rendada: R = bolhas e filetes, G = nuvem macia (repete sem emenda)
let guardaEsp = null;
export function texEspuma() {
  if (guardaEsp) return tex(guardaEsp, { cor: false }); const n = 512, C = 22, r = sorte(31), P = Array.from({ length: C * C }, () => [r(), r()]), nv = nuvem(n, 6, 5, 12), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), e = C / n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = nv[y * n + x], u = x * e + (k - .5) * 1.5, v = y * e + (nv[((y + 170) % n) * n + x] - .5) * 1.5, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const p = P[((j + q + C) % C) * C + (i + w + C) % C], d = Math.hypot(i + w + p[0] - u, j + q + p[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const o = (y * n + x) * 4; im.data[o] = clamp(1 - (b - a) * 1.9, 0, 1) * 255; im.data[o + 1] = clamp((k - .5) * 1.6 + .5, 0, 1) * 255; im.data[o + 2] = clamp(a, 0, 1) * 255; im.data[o + 3] = 255; }
  g.putImageData(im, 0, 0); guardaEsp = c; return tex(c, { cor: false });
}

// ondulação do mar aberto: [altura, inclinação x, inclinação z]; a mesma conta de balanco() em mar.js
const GLSL_MAR = `
    vec3 mar(vec2 p){vec3 r=vec3(0.);vec2 d;float k;
      d=vec2(.055,.21);k=dot(p,d)+uT*.62;r+=vec3(sin(k),d*cos(k))*.62;d=vec2(-.12,.36);k=dot(p,d)+uT*.9;r+=vec3(sin(k),d*cos(k))*.26;
      d=vec2(.31,.62);k=dot(p,d)+uT*1.3;r+=vec3(sin(k),d*cos(k))*.10;d=vec2(-.74,.95);k=dot(p,d)+uT*1.8;r+=vec3(sin(k),d*cos(k))*.045;d=vec2(1.7,.8);k=dot(p,d)+uT*2.4;r+=vec3(sin(k),d*cos(k))*.022;return r;}`;

// ---------- a onda ----------
export function criaOnda(sol, leve) {
  const n = leve ? 190 : 300, seg = leve ? [34, 10, 34, 30] : [40, 16, 56, 44], aP = [], aS = [], I = []; let b = 0;
  seg.forEach((m, s) => { for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; aP.push(17 * u + 383 * u ** 5); aS.push(s, j / m); if (i && j) { const q = b + j * (n + 1) + i, w = q - n - 1; I.push(w - 1, w, q - 1, w, q, q - 1); } } b += (m + 1) * (n + 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(aP.length * 3), 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(aP, 1)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 2)); g.setIndex(I);
  const c = h => ({ value: new THREE.Color(h) }), u = { uH: { value: 4 }, uAbre: { value: 0 }, uVida: { value: 1 }, uCria: { value: 1 }, uRed: { value: 0 }, uXb: { value: 0 }, uT: { value: 0 }, uMorro: { value: 90 }, tF: { value: texEspuma() }, tN: { value: tex(Texturas.agua().relevo, { cor: false }) }, uSol: { value: sol.clone().normalize() }, cF: c('#10423f'), cM: c('#17645c'), cE: c('#2a8f86'), cL: c('#a5ecd0'), cC: c('#5f93bf'), cB: c(LUZ.nevoa), cS: c(LUZ.sol), uS: { value: V(0, -9, 0) }, uD: { value: V(1, 0, 0) }, uSf: { value: 0 }, uSr: { value: .3 }, uLivre: { value: 0 }, uSub: { value: SUBIDA }, uMar: { value: 1 }, uFar: { value: 260 }, uRisco: { value: 1 }, uNev: { value: .0062 }, uCosta: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: GLSL_ONDA + `attribute float aP;attribute vec2 aS;uniform float uXb,uT,uSub,uLivre,uMar,uCosta;uniform sampler2D tF;varying vec3 vP,vN,vTg;varying vec4 vI;varying vec4 vF;varying vec3 vBr;` + GLSL_MAR + `
    void main(){vec2 T,T2;float ar,fr,an,a2,f2,n2;Fo f,g;vec2 p=onda(aP,aS.x,aS.y,T,ar,fr,an,f),q=onda(aP+.12,aS.x,aS.y,T2,a2,f2,n2,g);
      vec3 X=vec3(.12,q.y-p.y,q.x-p.x),Tv=vec3(0.,T.y,T.x),N=normalize(cross(Tv,X));vec3 P=vec3(aP+uXb,p.y,p.x);
      // mar aberto: ondulação longa que some perto da parede
      float longe=aS.x<.5?S(.55,.12,aS.y):aS.x>2.5?S(.10,.42,aS.y):0.;if(uLivre>.5){float z0=f.zc-f.rz*sin(min(f.ang,2.618));longe=aS.x<.5?S(8.,24.,z0-P.z):aS.x>2.5?S(3.,20.,P.z-f.zc):0.;}
      vec3 o=mar(uLivre>.5?vec2(P.x,P.z+uSub*uT+(aS.x<1.5?uCosta:0.)):P.xz)*uMar;if(longe>0.){P.y+=o.x*longe*S(230.,90.,length(P.xz-cameraPosition.xz));}
      // parede enrugada pelo vento: a mesma conta da prancha (relevo em onda.js)
      if(aS.x>.5&&aS.x<2.5){float w=S(.10,.55,an)*S(0.,.55,f.ang-an);vec3 r=rugas(P.x,ar-uT*uSub)*w;P+=N*r.x;N=normalize(N-vec3(1.,0.,0.)*r.y-Tv*r.z);}
      // avalanche de espuma: massa que ferve, sobe e desaba depois que o lábio cai
      float br=S(f.fim+3.8,f.fim-2.,f.A)*uCria*(aS.x>2.5?S(.34,.03,aS.y):aS.x<.5?S(.45,.85,aS.y):1.);if(br>.001){float b1=textureLod(tF,vec2(P.x*.030+uT*.035,ar*.034-uT*.10),0.).g,b2=textureLod(tF,vec2(P.x*.092-uT*.05,ar*.10-uT*.23),0.).g,b3=textureLod(tF,vec2(P.x*.27+uT*.04,ar*.29-uT*.45),0.).g;float d=(b1*.80+b2*.42+b3*.14-.40)*br*(.35+.62*f.H);P+=N*d+vec3(0.,max(d,0.)*.35,0.);N=normalize(N+vec3((b2-.5)*1.5+(b3-.5)*.9,(b1-.4)*.9,(b1-.5)*1.2+(b3-.5)*.8)*br);}
      vBr=vec3(br,longe,f.zc);vP=P;vN=N;vTg=Tv;vI=vec4(ar,fr,an,aS.x);vF=vec4(f.A,f.ang,f.H,f.fim);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader: `uniform float uMar,uCria,uT,uXb,uSf,uSr,uH,uMorro,uLivre,uSub,uRisco,uNev,uCosta;uniform sampler2D tF,tN;uniform vec3 uSol,cF,cM,cE,cL,cC,cB,cS,uS,uD;varying vec3 vP,vN,vTg;varying vec4 vI,vF;varying vec3 vBr;` + GLSL_MAR + `
    float S(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
    vec3 ceu(vec3 d){float y=max(d.y,0.);return mix(cB*1.02,cC,S(.0,.62,y));}
    void main(){float ar=vI.x,fr=vI.y,an=vI.z,sg=vI.w,A=vF.x,ang=vF.y,H=vF.z,fim=vF.w;float face=step(1.5,sg)*step(sg,2.5),frente=step(2.5,sg),costas=step(sg,.5);
      vec3 E=cameraPosition-vP;float dist=length(E);E/=dist;float corre=ar-uT*uSub;float gz=vP.z+uSub*uT+costas*uCosta;float par=S(0.,mix(.35,.95,uLivre),an)*(1.-costas);
      vec2 uv=mix(uLivre>.5?vec2(vP.x,gz):vP.xz+vec2(0.,uT*.5),vec2(vP.x,uLivre>.5?(frente>.5?gz:vBr.z-corre):corre),1.-costas);
      // água agitada: do balanço grande até a rugazinha perto da câmera
      vec3 n1=texture2D(tN,uv*vec2(.075,.050)).xyz*2.-1.,n2=texture2D(tN,uv*vec2(.23,.13)+vec2(uT*.012,.3)).xyz*2.-1.,n3=texture2D(tN,uv*vec2(.71,.42)+vec2(-uT*.03,.1)).xyz*2.-1.,n4=texture2D(tN,uv*vec2(2.1,1.5)+vec2(uT*.05,uT*.03)).xyz*2.-1.;
      float pf=1./(1.+dist*.035),pg=1./(1.+dist*.010);vec2 w=n1.xy*.42+n2.xy*.36*pg+n3.xy*.30*pf+n4.xy*.20*pf*pf;
      vec3 Nb=normalize(vN);if(vBr.y>.001){vec3 o=mar(uLivre>.5?vec2(vP.x,gz):vP.xz)*uMar;Nb=normalize(Nb-vec3(o.y,0.,o.z)*vBr.y*mix(1.,1.+1.6*S(10.,60.,dist),uLivre));}if(!gl_FrontFacing&&sg<2.5&&dot(Nb,E)<0.)Nb=-Nb;vec3 N=normalize(Nb+(vec3(1.,0.,0.)*w.x*.80+vTg*w.y*.60)*(1.+.55*par*uLivre*(1.-smoothstep(1.6,2.4,ang))));if(dot(N,E)<.02&&sg<2.5)N=normalize(N+E*(.04-dot(N,E)));
      float h=clamp(vP.y/uH,0.,1.15),tubo=face*S(2.4,4.,ang)*S(.12,1.3,an),luz=max(dot(N,uSol),0.),contra=max(dot(-E,uSol),0.);
      // cor do corpo da água: escura embaixo, verde-garrafa onde a parede afina e a luz atravessa
      vec3 c=mix(cF,cM,S(.05,.70,h+w.x*.16));c=mix(c,cE,S(.52,1.08,h+w.y*.10)*(.50+.35*par));
      c*=.50+.80*luz+.16*par;c+=cE*(.10+.30*contra)*S(.35,1.,h)*(.5+.5*n2.y)*par;
      float fino=pow(clamp(fr,0.,1.),5.)*S(.75,1.4,ang)*(1.-costas);c=mix(c,cL*(.60+.55*luz+.5*contra),fino*.50);c+=cE*S(1.5,3.2,an)*face*.26;
      if(uLivre>.5){float o1=texture2D(tF,uv*vec2(.050,.085)+vec2(0.,uT*.006)).g,o2=texture2D(tF,uv*vec2(.21,.33)+.4).g;c*=1.+((o1-.5)*.55+(o2-.5)*.32*pg)*par*(1.-tubo);}
      {float alto=S(.55,1.02,h)*par*uLivre*(.35+.65*uCria)*(1.-tubo);c+=cL*alto*(.05+.09*luz+.16*contra)*(.55+.9*n2.y*n2.y+.5*S(.35,.7,texture2D(tF,uv*vec2(.06,.10)).g));}
      // filetes que a água desenha ao ser puxada parede acima
      float arma=mix(1.,S(48.,84.,ang/.01745329)*S(.35,1.,uCria),uLivre);float fil=texture2D(tF,vec2(vP.x*.33+corre*.03,corre*.030)).g,fil2=texture2D(tF,vec2(vP.x*.95,corre*.075)).g;c*=1.+(S(.35,.75,fil)-.45)*mix(.10,.42,arma)*par+(fil2-.5)*mix(.10,.34,arma)*par*pg;
      // reflexo do céu e brilho do sol
      vec3 R=reflect(-E,N);float f0=.02+.98*pow(clamp(1.-max(dot(N,E),0.),0.,1.),5.);vec3 sk=ceu(vec3(R.x,mix(R.y,abs(R.y)*.75+.30,uLivre),R.z));sk=mix(sk,cM*.8,max(tubo*.85,mix(S(.04,-.30,R.y),.80*S(-.05,-.75,R.y)*(1.-vBr.y),uLivre)));c=mix(c,sk,clamp(f0*.85,0.,mix(.70,.38,uLivre)));
      float sp=max(dot(R,uSol),0.);c+=cS*(pow(sp,260.)*5.*pf+pow(sp,60.)*mix(.75,.42,uLivre)+pow(sp,14.)*mix(.10,.05,uLivre))*(1.-tubo*.8)*mix(1.,.38,uLivre);
      vec3 d=vP-uS;float l=dot(d,uD),pe=length(d-uD*l);c*=1.-uSf*S(uSr,.05,pe)*S(uSr*2.6,uSr*1.2,abs(l));                                          // sombra do surfista
      // ---------- espuma ----------
      vec2 fu=vec2(vP.x,costas>.5?(uLivre>.5?2.6-gz:vP.z-uT*.4):corre);float e1=texture2D(tF,fu*vec2(.43,.20)).r,e2=texture2D(tF,fu*vec2(1.13,.62)+.3).r,e3=texture2D(tF,fu*vec2(.040,.026)).g,e4=texture2D(tF,fu*vec2(2.7,1.7)).r,e5=texture2D(tF,fu*vec2(.13,.030)+.17).g,mi=texture2D(tF,fu*vec2(6.1,4.3)).r;float renda=e1*.32+e2*.42+e4*.22*pf*1.6+e2*.22*(1.-pf*1.6)*step(pf,.625);
      float q=vBr.x*uCria*1.30;                                                                                               // avalanche
      q=max(q,mix(1.,uCria*uCria,uLivre)*S(.955-.05*e3,1.,fr)*S(.72,1.15,ang)*step(.5,sg)*(.82+.4*e3));                                              // crista se desfazendo
      q=max(q,S(.62,1.,fr)*S(1.0,1.8,ang)*(1.-costas)*(.34+.34*e5));                                                        // lábio
      q=max(q,uCria*costas*S(3.,-5.,A)*exp(min(0.,vP.z+H*.4)*.07)*.86);q=max(q,costas*S(.62,1.,fr)*S(-3.2*H,0.,vP.z)*S(.80,1.2,ang)*.52);                     // rastro atrás
      q=max(q,face*(.06+.40*S(.42,.80,e5)*S(.05,.5,an)*mix(1.,S(13.,-1.,A)*uCria,uLivre)+.20*S(6.,-2.,A)*uCria+.30*e3*S(1.5,.1,an)*mix(1.,arma,uLivre))*(1.-tubo*.35));                                 // riscos de espuma puxados para cima
      float cai=uCria*S(-2.6,-4.6,A)*S(fim-34.,fim,A);q=max(q,frente*max(cai*S(-.4,1.4,vP.z)*exp(-max(vP.z-H*.85,0.)*.26)*(.62+.55*e3),max(uCria*S(mix(10.,1.,uLivre),-8.,A)*.56*exp(-max(vP.z-2.,0.)*.05),(.10+.42*S(.42,.72,e3))*S(90.,20.,vP.z)*uRisco)));
      q=max(q,uCria*face*S(-3.4,-5.,A)*S(.9,.0,an)*(.62+.45*e3));q=max(q,S(4.2,5.3,an)*(1.-costas)*.95);
      {vec2 m=vec2(vP.x-uXb-uMorro,vP.z);float lm=m.x>0.?abs(m.y+6.-m.x*.10)-(3.5+m.x*.34):length(m+vec2(0.,6.))-3.5;q=max(q,S(9.,0.,lm+3.*sin(uT*.8+vP.z*.2))*(.55+.4*e3)*(1.-face));}                                             // espuma no pé do morro
      float br=S(1.00-q,1.42-q,renda*.80+e3*.26+mi*.08);br*=mix(.62,1.,S(.35,.85,q));br=max(br,S(.92,1.18,q));c=mix(c,mix(vec3(.20,.40,.44),vec3(.46,.62,.62),luz),S(.12,.95,q)*(.16+.34*e3)*(1.-tubo*.7));   // água leitosa em volta da renda
      
      // espuma com volume: a luz bate nas bolhas
      vec2 bx=fu*vec2(.17,.11)+vec2(uT*.012,-uT*.03);float g0=texture2D(tF,bx).g,gx=texture2D(tF,bx+vec2(.012,0.)).g-g0,gy=texture2D(tF,bx+vec2(0.,.012)).g-g0;vec2 b2=fu*vec2(.60,.42);float k0=texture2D(tF,b2).g,kx=texture2D(tF,b2+vec2(.012,0.)).g-k0,ky=texture2D(tF,b2+vec2(0.,.012)).g-k0;
      vec3 Ne=normalize(Nb-(vec3(1.,0.,0.)*(gx*4.+kx*3.*pg)+vTg*(gy*4.+ky*3.*pg))*(.4+.9*vBr.x));float le=max(dot(Ne,uSol),0.),oc=mix(1.,.50+.62*S(.22,.66,g0*.6+k0*.4),.35+.65*vBr.x)*(.90+.10*mi);
      vec3 esp=mix(vec3(.36,.47,.54),vec3(.62,.70,.74),clamp(Ne.y*.5+.5,0.,1.))+cS*le*.62;esp*=oc;esp=mix(esp,cL*.75,tubo*.45);c=mix(c,esp,br*(.80+.18*vBr.x));
      float nv=1.-exp(-pow(dist*uNev,1.35));c=mix(c,mix(cB,cB*1.10+cS*.10,pow(max(dot(-E,uSol),0.),6.)),clamp(nv,0.,.93));gl_FragColor=vec4(c,1.);}` }));
  m.frustumCulled = false; m.userData = { u, semAO: true }; return m;
}

// ---------- morro do farol: falésia em camadas, forte, farol vermelho e gente assistindo ----------
// a ponta fica em x = 0 e a terra se alarga para +x; quem chama desloca o grupo
export function morroFarol(leve) {
  const G = new THREE.Group(), r = sorte(17), nx = leve ? 110 : 190, nz = leve ? 90 : 150, P = [], C = [], I = [], nv = nuvem(256, 9, 5, 41), N = (x, z) => nv[((Math.floor(z) % 256 + 256) % 256) * 256 + (Math.floor(x) % 256 + 256) % 256], cc = new THREE.Color(), rocha = ['#8d6f4c', '#b08d62', '#7a5e42', '#c2a075', '#96774f'].map(q => new THREE.Color(q)), mato = new THREE.Color('#6f7c46'), mato2 = new THREE.Color('#97925a'), areia = new THREE.Color('#cdb58a');
  const alt = (x, z) => { const zc = -6 + x * .10, l = 3.2 + x * .34 + (N(x * 3, z * 3) - .5) * 9 + (N(x * 9, z * 9) - .5) * 3, d = Math.min(l - Math.abs(z - zc), (x + 3.2) * 1.3 + (N(z * 6, 40) - .5) * 5), topo = 8.6 + Math.min(16, x * .13) + (N(x * 1.5, z * 1.5) - .5) * 3; return d <= 0 ? -1.5 : topo * Math.pow(ss(0, 3.4, d), .55) * (.86 + .14 * ss(0, 14, d)) - .2; };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / nz * 2 - 1, x = -7 + 190 * u ** 1.8, w = 10 + (x + 7) * .46, z = -6 + x * .10 + v * w, y = alt(x, z), e = .35, sx = (alt(x + e, z) - y) / e, sz = (alt(x, z + e) - y) / e, incl = Math.hypot(sx, sz); P.push(x + (N(z * 14, y * 20) - .5) * 1.1, y, z + (N(x * 14, y * 20 + 90) - .5) * 1.1); const fx = Math.floor(y * 1.5 + N(x * 5, z * 5) * 3 + 50) % 5; cc.copy(rocha[fx]).multiplyScalar(.74 + .5 * N(x * 21, z * 21 + y * 17)); const pl = 1 - ss(.45, 1.3, incl); if (y > 5) cc.lerp(N(x * 6, z * 6) > .5 ? mato : mato2, pl * .85); cc.lerp(areia, ss(1.1, .2, y) * .5); cc.toArray(C, C.length); if (i && j) { const b = j * (nx + 1) + i, q = b - nx - 1; I.push(q - 1, b - 1, q, q, b - 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide })); m.userData.semAO = true; G.add(m);
  // forte de pedra com guaritas e o farol vermelho
  const y0 = alt(6, -5.4) - .3, cal = '#d9cdb4', som = '#b9aa8c', L = [bloco(5, y0 + 1.1, -5.4, 9.4, 2.6, 6.2, cal), bloco(5, y0 + 2.46, -5.4, 9.8, .18, 6.6, som), bloco(8.6, y0 + 2.9, -5.4, 2.6, 1.1, 4.2, '#efe6d2'), bloco(8.6, y0 + 3.5, -5.4, 2.8, .14, 4.4, '#b5583c')]; for (let i = 0; i < 15; i++) for (const s of [-1, 1]) L.push(bloco(.5 + i * .66, y0 + 2.75, -5.4 + s * 3.15, .36, .42, .22, cal)); for (let i = 0; i < 9; i++) L.push(bloco(.25, y0 + 2.75, -8.2 + i * .7, .22, .42, .36, cal));
  const cil = (x, y, z, a, b, h, c) => L.push([new THREE.CylinderGeometry(a, b, h, 18), onde(x, y, z), c]); for (const [x, z] of [[.4, -8.4], [.4, -2.4], [9.6, -8.4], [9.6, -2.4]]) { cil(x, y0 + 2.1, z, .42, .30, 2.6, cal); L.push([new THREE.SphereGeometry(.44, 14, 8), onde(x, y0 + 3.4, z, 0, 0, 0, [1, .8, 1]), som]); }
  cil(3.4, y0 + 4.2, -5.4, .62, .80, 3.4, '#c4271d'); cil(3.4, y0 + 5.98, -5.4, 1.0, .86, .20, '#f1ece0'); cil(3.4, y0 + 6.50, -5.4, .46, .46, .90, '#ffe9a8'); for (let i = 0; i < 8; i++) L.push(tubo(V(3.4 + Math.cos(i * .785) * .48, y0 + 6.05, -5.4 + Math.sin(i * .785) * .48), V(3.4 + Math.cos(i * .785) * .48, y0 + 6.98, -5.4 + Math.sin(i * .785) * .48), .035, '#c4271d', 6)); L.push([new THREE.ConeGeometry(.66, .60, 18), onde(3.4, y0 + 7.25, -5.4), '#c4271d'], [new THREE.SphereGeometry(.12, 10, 8), onde(3.4, y0 + 7.6, -5.4), '#c4271d']);
  const f = malha(junta(L), corV(.92), 0, 0); f.userData.semAO = true; G.add(f);
  // o público: gente miúda na beira da falésia e em cima do forte
  const cor = ['#d8342c', '#f2f2ee', '#f0bd2a', '#2c6fc4', '#22262e', '#e8762c', '#3e9a5c', '#8c3a86'], n = leve ? 260 : 620, pe = new THREE.InstancedMesh(junta([[new THREE.CapsuleGeometry(.075, .24, 3, 7), onde(0, .24, 0), '#ffffff'], [new THREE.SphereGeometry(.055, 7, 6), onde(0, .47, 0), '#c98f6a']]), corV(.9), n); let k = 0, t = 0;
  while (k < n && t++ < 40000) { const forte = r() < .22, x = forte ? .8 + r() * 6.6 : 1 + Math.pow(r(), 1.6) * 74, z = forte ? -5.4 + (r() < .5 ? -1 : 1) * (2.4 + r() * .5) : -6 + x * .10 + (r() * 2 - 1) * (4 + x * .36), y = forte ? y0 + 2.55 : alt(x, z); if (!forte) { const inc = Math.hypot(alt(x + .4, z) - y, alt(x, z + .4) - y) / .4; if (y < 6.5 || inc > .55 || Math.abs(z + 6 - x * .10) < 1.4 + x * .15) continue; } pe.setMatrixAt(k, onde(x, y - .04, z, 0, r() * 6, 0, .9 + r() * .35)); pe.setColorAt(k++, cc.set(cor[r() * 8 | 0])); }
  pe.count = k; pe.frustumCulled = false; pe.userData.semAO = true; G.add(pe);
  const B = []; for (let i = 0; i < 16; i++) { const x = 2 + r() * 40, z = -6 + x * .10 + (r() < .5 ? -1 : 1) * (2.5 + x * .24), y = alt(x, z); if (y < 6) continue; B.push(tubo(V(x, y, z), V(x, y + 1.5, z), .02, '#eeeeee', 5), bloco(x + .42, y + 1.26, z, .8, .46, .02, ['#1f8a4c', '#d8342c', '#f0bd2a', '#2c6fc4'][i % 4])); } if (B.length) { const b = malha(junta(B), corV(.9, { side: THREE.DoubleSide }), 0, 0); b.userData.semAO = true; G.add(b); }
  G.userData = { farol: V(3.4, y0 + 6.5, -5.4) }; return G;
}

// linha de costa bem longe, quase sumindo na névoa, e gaivotas
export function costaLonge() {
  const G = new THREE.Group(), r = sorte(9), P = [], E = new THREE.SphereGeometry(1, 28, 14); for (let i = 0; i < 16; i++) P.push([E, onde(-120 + i * 24, -6, 255 + r() * 30, 0, r() * 6, 0, [26 + r() * 20, 16 + r() * 16, 16]), ['#a39a78', '#8e8e68', '#b7a681'][i % 3]]); const m = new THREE.Mesh(junta(P), corV(1)); m.userData.semAO = true; G.add(m);
  const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .22, 0, 0, -.22, .7, .12, 0, 1.5, 0, -.18, 0, 0, .22, -.7, .12, 0, 0, 0, -.22, -1.5, 0, -.18], 3)); ag.setIndex([0, 2, 1, 2, 3, 1, 4, 6, 5, 5, 6, 7]); ag.computeVertexNormals(); const uG = { value: 0 }, gm = new THREE.MeshBasicMaterial({ color: '#f4f2ec', side: THREE.DoubleSide }); gm.onBeforeCompile = s => { s.uniforms.uT = uG; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y+=abs(position.x)*.42*sin(uT*5.+instanceMatrix[3].x);'); };
  const ga = new THREE.InstancedMesh(ag, gm, 11); ga.frustumCulled = false; ga.userData.semAO = true; G.add(ga); G.userData.atualiza = t => { uG.value = t; for (let i = 0; i < 11; i++) { const a = t * .09 + i * .7, R = 12 + i * 2.2; ga.setMatrixAt(i, onde(24 + Math.cos(a) * R, 7.5 + i * .6 + Math.sin(t * .5 + i) * .5, -10 + Math.sin(a) * R, 0, -a, .25, .20)); } ga.instanceMatrix.needsUpdate = true; }; return G;
}

// ---------- moto aquática (anda para +z local, origem na linha d'água, em metros) ----------
export function motoAquatica() {
  const G = new THREE.Group(), P = [], E = new THREE.SphereGeometry(1, 26, 16), casco = new THREE.SphereGeometry(1, 30, 18), p = casco.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i), x = p.getX(i); p.setXYZ(i, x * (z > .1 ? 1 - (z - .1) ** 2 * .75 : 1), y * (y < 0 ? 1 - Math.abs(x) * .35 : .75) + Math.max(0, z) ** 2 * .35, z); } casco.computeVertexNormals();
  P.push([casco, onde(0, .16, 0, 0, 0, 0, [.60, .40, 1.62]), '#f3f4f2'], [casco, onde(0, .34, -.06, 0, 0, 0, [.54, .30, 1.40]), '#d8231c'], [E, onde(0, .64, .52, -.35, 0, 0, [.32, .24, .52]), '#d8231c'], [new THREE.CapsuleGeometry(.17, .80, 8, 16), onde(0, .66, -.42, Math.PI / 2, 0, 0, [1.05, 1, .85]), '#1d2026'], bloco(0, .92, .46, .16, .30, .14, '#1d2026', -.4), tubo(V(-.36, 1.05, .40), V(.36, 1.05, .40), .022, '#23262e'), bloco(0, .22, -1.70, .95, .10, 1.10, '#f0bd2a'), bloco(0, .29, -1.70, .80, .05, .95, '#23262e'), tubo(V(0, .70, -.95), V(0, 1.02, -.98), .03, '#c9d1dc'));
  G.add(malha(junta(P), corV(.38))); return G;
}
