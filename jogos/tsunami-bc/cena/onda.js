// O tsunami: o mar recua, uma parede de água vem do horizonte, arremessa o navio, atravessa a areia e entra na avenida.
import { orla, cortes, SOL, NEVOA, mis, sua, lim, ale } from './mundo.js';
import { DIR_UV } from './ceu.js';
import { matriz } from './lote.js';
// tempo desde o recuo (s) -> distância da frente até a linha d'água (m; negativo = já em terra)
// CHEGA = segundo em que ela toca a areia. Todo o resto do jogo (sons, finais, multidão, testes) conta a partir dele: para dar mais ou menos tempo, mude só aqui.
export const CHEGA = 56;
const TEMPO = [[0, 5200], [.17, 3300], [.37, 1750], [.57, 880], [.77, 360], [.92, 90], [1, 0]].map(([k, d]) => [k * CHEGA, d]).concat([[7, -68], [12, -108], [19, -165], [26, -260], [35, -420], [57, -800]].map(([s, d]) => [CHEGA + s, d]));
const TAN = TEMPO.map((p, i) => { const a = TEMPO[i - 1], b = TEMPO[i + 1]; if (!a) return (b[1] - p[1]) / (b[0] - p[0]); if (!b) return -4; const m = (p[1] - a[1]) / (p[0] - a[0]), n = (b[1] - p[1]) / (b[0] - p[0]); return 2 * m * n / (m + n); });
export function distancia(T) { let i = 0; while (i < TEMPO.length - 2 && T > TEMPO[i + 1][0]) i++; const [a, p] = TEMPO[i], [b, q] = TEMPO[i + 1], h = b - a, t = lim((T - a) / h), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * TAN[i] + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * TAN[i + 1]; }
const alturaOnda = D => D > 1080 ? mis(64, 40, lim((D - 1080) / 1900)) : D > 0 ? mis(56, 64, lim(D / 600)) : D > -170 ? mis(56, 24, lim(-D / 170)) : mis(24, 5, lim((-D - 170) / 200));
export function criarOnda(cena, ceu, mar, Q, M) {
  // perfil: [avanço (x altura), recuo em metros, altura 0..1, normal p/ praia, normal p/ cima]
  const PF = [[.62, 0, -.02, .35, .93], [.44, 0, .035, .45, .9], [.31, 0, .10, .75, .66], [.21, 0, .20, .9, .42], [.14, 0, .32, .97, .22], [.095, 0, .45, 1, .06], [.075, 0, .58, .99, -.08], [.08, 0, .70, .95, -.3], [.11, 0, .81, .86, -.5], [.165, 0, .90, .7, -.71], [.225, 0, .955, .5, -.86], [.262, 0, .982, .95, .1], [.24, 0, 1.004, .35, .94], [.14, 0, 1.022, .12, .99], [0, 0, 1.02, -.03, 1], [-.35, 0, .985, -.08, 1], [-.7, -20, .93, -.05, 1], [-.7, -90, .86, 0, 1], [-.7, -240, .80, 0, 1], [-.7, -520, .74, 0, 1]];
  const Ls = cortes(-1400, 3950, 230, Q.movel ? 4.5 : 3, 50), p = [], nd = [], s1 = [], a1 = [], a2 = [], I = [], n = PF.length;
  for (const s of Ls) { const [x, z, a] = orla(s, 0); for (const [f, m, h, nf, nu] of PF) { p.push(x, 0, z); nd.push(Math.sin(a), Math.cos(a)); s1.push(s); a1.push(f, m, h); a2.push(nf, nu); } }
  for (let i = 0; i < Ls.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); for (const [k, v, t] of [['position', p, 3], ['nd', nd, 2], ['s1', s1, 1], ['pf', a1, 3], ['nf', a2, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, t)); g.setIndex(I);
  const u = { D: { value: 5200 }, H: { value: 30 }, t: { value: 0 }, terra: { value: 0 }, ceu: { value: ceu.textura }, nrm: mar.u.nrm, esp: mar.u.esp, piloto: { value: new THREE.Vector2(0, 0) }, atr: mar.u.atr, sol: { value: SOL }, nev: { value: NEVOA.cor }, dens: { value: NEVOA.dens } };   // piloto = (posição do jet ski, 1 = está na onda): ali a crista fica lisa, para o jet ski encostar na água
  const mat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: `attribute vec2 nd,nf;attribute vec3 pf;attribute float s1;uniform float D,H,t,terra,atr;uniform vec2 piloto;varying vec3 P,N;varying float vH,vS,vV;varying vec2 F;
    float r1(float n){return fract(sin(n*127.1)*43758.5453);}float rs(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(r1(i),r1(i+1.),f);}
    float r2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(r1(n),r1(n+1.),f.x),mix(r1(n+57.),r1(n+58.),f.x),f.y);}
    void main(){float hh=H*mix(.84+.20*rs(s1*.013+1.)+.10*rs(s1*.047+t*.05)+.06*rs(s1*.15+t*.4),1.02,piloto.y*exp(-pow((s1-piloto.x)/55.,2.))),baixo=1.-smoothstep(.0,.45,pf.z),frente=step(-.01,pf.x);
      float av=pf.x*hh*(1.-.6*terra*frente*(1.-smoothstep(.2,.8,pf.z)))+pf.y+frente*(1.-.7*terra)*((r2(vec2(s1*.09,pf.z*5.-t*1.6))-.5)*(5.+baixo*7.)+(r2(vec2(s1*.33,pf.z*11.-t*3.))-.5)*(1.2+baixo*3.))+(rs(s1*.021+4.)-.5)*9.*(1.-.7*terra);
      float z=-D-atr*470.*clamp((s1-250.)/1400.,0.,1.)+av,chao=z<=0.?max(-7.,z*.052):min(2.5,2.3*(1.-pow(max(.0001,1.-min(z,70.)/70.),1.6)));float base=mix(chao,max(chao,-3.2),step(z,-20.));
      float y=base-.5+max(pf.z,0.)*hh+(r2(vec2(s1*.2,t*2.+pf.z*8.))-.4)*(1.+2.2*baixo)*step(.02,pf.z);
      vec3 w=vec3(position.x+nd.x*z,y,position.z+nd.y*z);w=mix(w,vec3(s1*3.2,y,z),smoothstep(700.,1500.,D));P=w;vH=pf.z;vS=s1;vV=pf.x>0.?pf.z:1.+(-pf.x*hh-pf.y)*.02;F=nd;float e=(r2(vec2(s1*.09+.35,pf.z*5.-t*1.6))-r2(vec2(s1*.09-.35,pf.z*5.-t*1.6)))*1.2;N=normalize(vec3(nd.x*nf.x-nd.y*e,nf.y,nd.y*nf.x+nd.x*e));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `uniform float t,terra,dens,H;uniform sampler2D ceu,nrm,esp;uniform vec3 sol,nev;varying vec3 P,N;varying float vH,vS,vV;varying vec2 F;${DIR_UV}
    void main(){vec3 v=cameraPosition-P;float d=length(v);v/=d;float sob=t*.16;
      vec2 q=vec2(vS*.022,vV*.95-sob);vec3 n1=texture2D(nrm,q*vec2(1.6,1.)).xyz*2.-1.,n2=texture2D(nrm,vec2(vS*.12,vV*3.4-sob*3.)).xyz*2.-1.;float pe=exp(-d*.004);
      vec3 tg=vec3(F.y,0.,-F.x);vec3 n=normalize(N+tg*(n1.x*.55+n2.x*.4*pe)+vec3(0,1,0)*(n1.y*.35+n2.y*.3*pe));if(dot(n,v)<0.)n=normalize(n-1.9*dot(n,v)*v);
      float e1=texture2D(esp,vec2(vS*.017,vV*.55-sob*.8)).r,e2=texture2D(esp,vec2(vS*.07,vV*1.3-sob*2.2)).r,e3=texture2D(esp,vec2(vS*.21,vV*4.-sob*5.)).r;
      vec3 c=mix(vec3(.012,.060,.072),vec3(.030,.185,.195),smoothstep(.02,.75,vH));float tr=smoothstep(.45,.96,vH)*step(vV,1.02);c+=vec3(.05,.33,.28)*tr*(.55+.45*e1);
      c=mix(c,vec3(.155,.125,.080),terra*(1.-.45*smoothstep(.3,1.,vH))*.85);
      float dl=max(dot(n,sol),0.);c*=.72+.55*dl;vec3 R=reflect(-v,n);R.y=abs(R.y)+.02;float f=.03+.6*pow(1.-max(dot(n,v),0.),4.);c=mix(c,texture2D(ceu,dirUv(normalize(R))).rgb*.8,f*.75);
      float linhas=e1*.5+e2*.38+e3*.30*pe;float es=smoothstep(.74-.13*terra,1.02,linhas+.22*smoothstep(.5,1.,vH));
      es=max(es,smoothstep(.90,.985,vH+(e2-.5)*.10)*step(vV,1.25)*.96);es=max(es,smoothstep(.24,.05,vH+(e2-.5)*.18+(e3-.5)*.10*pe)*.95);es=max(es,step(1.0001,vV)*smoothstep(.35,.8,linhas)*.8);
      vec3 b=mix(vec3(.93,.96,.97),vec3(.74,.70,.62),terra*.75)*(.42+.38*max(n.y*.5+.5,0.)+.35*dl+.14*(e3-.5));c=mix(c,b,clamp(es,0.,1.));
      float k=d*dens*.85;c=mix(nev*.96,c,exp(-k*k));gl_FragColor=vec4(c,1.);}` });
  const parede = new THREE.Mesh(g, mat); parede.frustumCulled = false; parede.visible = false; cena.add(parede);

  // borrifo: bolinhas de água na crista, no pé da onda e na queda do navio
  const NB = Q.movel ? 420 : 950, bp = new Float32Array(NB * 3), bt = new Float32Array(NB * 2), B = Array.from({ length: NB }, () => ({ v: [0, 0, 0], vida: 0, m: 1 })), gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.BufferAttribute(bp, 3)); gb.setAttribute('tm', new THREE.BufferAttribute(bt, 2));
  const mb = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 900 }, terra: u.terra }, vertexShader: 'attribute vec2 tm;uniform float px;varying float a;varying float g;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(tm.x*px/max(-p.z,.5),px*.28);a=tm.y;g=fract(position.x*.37)*6.28;}', fragmentShader: 'varying float a;varying float g;uniform float terra;void main(){vec2 p=gl_PointCoord-.5;float r=length(p),w=r+.05*sin(p.x*13.+g)*sin(p.y*11.+g*1.7)+.035*sin(p.x*27.-g)*sin(p.y*31.+g);float k=smoothstep(.44,.0,w)*a;if(k<.01)discard;gl_FragColor=vec4(mix(vec3(.90,.94,.96),vec3(.74,.71,.65),terra*.7),k);}' });
  const pts = new THREE.Points(gb, mb); pts.frustumCulled = false; pts.renderOrder = 10; pts.visible = false; cena.add(pts);

  // coisas soltas que a água carrega
  const soltos = []; let prox = 0; for (const G of M.soltos) G.traverse(m => { if (m.isInstancedMesh) for (let i = 0; i < m.count; i++) { const o = new THREE.Matrix4(); m.getMatrixAt(i, o); const e = o.elements; soltos.push({ m, i, o, x: e[12], y: e[13], z: e[14], f: Math.abs(Math.sin(e[12] * 12.9 + e[14] * 78.2)) }); } }); soltos.sort((a, b) => a.z - b.z); let vivos = [];
  const some = new THREE.Matrix4().makeScale(0, 0, 0), mt = new THREE.Matrix4(), RP = new THREE.Vector3();
  const nav = M.navio, pos0 = nav.position.clone(), rot0 = nav.rotation.clone();
  const W = { T: -1, D: 5200, H: 30, vel: 0, soltos, frente: s => W.T < 0 ? -1e6 : -W.D - (s > 250 ? mar.u.atr.value * 470 * lim((s - 250) / 1400) : 0) + W.H * .62 * (1 - .6 * u.terra.value) + 1.5,
    // na fuga de patinete a onda bate primeiro no norte e vem correndo pela orla: até 470 m de atraso no canto sul (dq = quanto muda; 0 zera só na volta ao começo)
    atraso: dq => { mar.u.atr.value = W.T < 0 ? 0 : lim(mar.u.atr.value + dq); }, topo: () => W.H, navioSolto: 0, piloto: u.piloto.value, borrifo: mb };
  W.ini = () => { for (const s of soltos) s.m.userData.fora?.clear(); W.T = -1; mar.u.atr.value = 0; W.D = 5200; W.navioSolto = 0; W.naufrago = 0; parede.visible = pts.visible = false; nav.position.copy(pos0); nav.rotation.copy(rot0); nav.visible = true; for (const s of soltos) { s.m.setMatrixAt(s.i, s.o); s.m.instanceMatrix.needsUpdate = true; s.m.frustumCulled = true; } for (const c of M.colisores) c.varrido = false; prox = 0; vivos = []; mar.u.rec.value = 0; mar.u.D.value = 1e5; for (const b of B) b.vida = 0; bt.fill(0); };
  W.tomba = (x, y, z, f, tau, saida) => { const v = W.vel * (.55 + f * .4), k = Math.max(0, 1 - tau / 2.4); return saida.compose(RP.set(x + Math.sin(f * 40) * tau * 2.5, y + (3 + f * 5) * tau - .9 * tau * tau, z + v * tau), new THREE.Quaternion().setFromEuler(new THREE.Euler(tau * (1.5 + f * 2.2), f * 6 + tau, tau * (f - .5) * 3)), new THREE.Vector3(1, 1, 1).multiplyScalar(k > .02 ? 1 : 0)); };
  let nb = 0; const joga = (x, y, z, vx, vy, vz, m, vida) => { nb = (nb + 1) % NB; const b = B[nb]; bp.set([x, y, z], nb * 3); b.v = [vx, vy, vz]; b.vida = b.total = vida; b.m = m; };
  W.atualiza = (dt, t, cam) => { u.t.value = t; if (W.T < 0) { nav.position.x = pos0.x + t * 1.1; nav.position.y = pos0.y + Math.sin(t * .4) * .25; W.navX = nav.position.x; return; }
    W.T += dt; const T = W.T, d0 = W.D; W.D = distancia(T); W.vel = dt > 0 ? (d0 - W.D) / dt : W.vel; W.H = alturaOnda(W.D); mar.u.rec.value = sua(.5, 13, T); mar.u.D.value = W.D; mar.u.H.value = W.H; u.D.value = W.D; u.H.value = W.H; u.terra.value = sua(30, -60, W.D); parede.visible = pts.visible = T > 5;
    // navio: sobe na parede, tomba, voa por cima da crista e afunda
    let dn = 1; if (M.jet?.on) { const x = W.navX - M.jet.x; dn = x > 0 ? 1 : -1; if (Math.abs(x) < 270) W.navX += dn * 20 * dt; }   /* o navio manobra para não cair em cima do jet ski */ if (!W.navioSolto) nav.position.x = W.navX; const ds = -pos0.z, cont = ds + W.H * .7; if (W.D < cont) { if (!W.navioSolto) W.navioT = T; W.navioSolto = 1; const k = (T - W.navioT) / 13, z = -W.D + mis(W.H * .5, -30, sua(.45, 1, k)), sobe = Math.sin(Math.min(1, k * 1.08) * Math.PI); nav.position.set(W.navX + k * 70 * dn, mis(-1.6, W.H * .62, sua(0, .22, k)) + sobe * 24 - sua(.72, 1.05, k) * 80, z); nav.rotation.set(sua(0, .8, k) * 2.7, rot0.y + k * .75, Math.sin(k * 3.6) * .42 - k * .15); nav.visible = k < 1.12; if (W.naufrago) { nav.visible = true; nav.position.set(cam.position.x + (cam.position.x > 60 ? -185 : 175), 9 - 16 * (1 - W.naufrago) + Math.sin(t * .5) * .3, -120); nav.rotation.set(1.12, .5, .05); }
      if (k < 1.1) for (let i = 0; i < 5; i++) joga(nav.position.x + ale(-150, 150), mis(5, W.H * 1.05, ale()), nav.position.z + ale(-5, 25), ale(-8, 8), ale(10, 34), W.vel * .5 + ale(20), ale(16, 42), ale(1.6, 3)); }
    // borrifo perto de quem olha
    const zf = -W.D, pto = lim(1 - W.D / 900), lar = 60 + Math.max(0, W.D) * .9; for (let i = 0, q = dt * NB * .42 * (.25 + pto); i < q; i++) { const cr = ale() < .55, x = cam.position.x + ale(-lar, lar); if (x > 520) continue; cr ? joga(x, W.H * ale(.92, 1.06), zf + W.H * .22, ale(-3, 3), ale(2, 9), W.vel * .95 + ale(2, 9), ale(2.5, 7) + pto * 1.5 + Math.max(0, W.D) * .012, ale(.8, 1.9)) : joga(x, ale(0, 3) + (W.D < 0 ? 1.5 : 0), zf + W.H * .55, ale(-4, 4), ale(5, 13), W.vel + ale(1, 8), ale(1.6, 5) + Math.max(0, W.D) * .012, ale(.6, 1.3)); }
    for (let i = 0; i < NB; i++) { const b = B[i]; if (b.vida <= 0) { bt[i * 2 + 1] = 0; continue; } b.vida -= dt; b.v[1] -= 9 * dt; bp[i * 3] += b.v[0] * dt; bp[i * 3 + 1] += b.v[1] * dt; bp[i * 3 + 2] += b.v[2] * dt; const k = b.vida / b.total; bt[i * 2] = b.m * (1.5 - k * .6); bt[i * 2 + 1] = Math.max(0, Math.sin(k * 3.14)) * .5; } gb.attributes.position.needsUpdate = gb.attributes.tm.needsUpdate = true;
    // varre a praia
    const fr = W.frente(); while (prox < soltos.length && soltos[prox].z < fr) { const s = soltos[prox++]; if (s.m.userData.fora?.has(s.i)) continue; s.t = T; s.m.frustumCulled = false; vivos.push(s); } vivos = vivos.filter(s => { const tau = T - s.t; s.m.setMatrixAt(s.i, tau > 2.2 ? some : W.tomba(s.x, s.y, s.z, s.f, tau, mt)); s.m.instanceMatrix.needsUpdate = true; return tau <= 2.2; }); };
  W.escala = h => { mb.uniforms.px.value = h; }; return W;
}
