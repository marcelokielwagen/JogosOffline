// Mar: ondulação que cresce perto da areia, quebra em faixas de espuma e lambe a praia. Malha própria que acompanha a curva da orla.
import { orla, cortes, SOL, NEVOA } from './mundo.js';
import * as T from './texturas.js';
import { NO_CEU, uCeu } from './ceu.js';
export function criarMar(cena, ceu, Q) {
  const u = { t: { value: 0 }, rec: { value: 0 }, D: { value: 1e5 }, atr: { value: 0 }, H: { value: 0 }, ...uCeu(ceu.textura), nrm: { value: T.agua(Q.movel ? 256 : 512) }, esp: { value: T.espuma(Q.movel ? 256 : 512) }, sol: { value: SOL }, nev: { value: NEVOA.cor }, dens: { value: NEVOA.dens } };
  const faz = longe => new THREE.ShaderMaterial({ defines: { LG: longe }, uniforms: u, transparent: true, side: THREE.DoubleSide,
    vertexShader: `attribute vec2 sd;attribute vec2 tg;uniform float t,rec,D,H,atr;varying vec3 P,N;varying vec2 S;varying float E,A,Hc;
    float r1(float n){return fract(sin(n*127.1)*43758.5453);}
    float rs(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(r1(i),r1(i+1.),f);}
    // devolve (altura, espuma). D = metros mar adentro
    vec2 onda(vec2 q){float s=q.x,dr=q.y,D=max(q.y-rec*104.*(1.-smoothstep(190.,560.,q.y)),-14.),y=0.,e=0.;
      float g=D>0.?pow(D+4.,.72)*.235:.64+D*.075,p=t*.105+g+(rs(s*.011+3.)-.5)*.55,i=floor(p),f=p-i;
      float forca=.45+.75*rs(s*.018+i*7.31),raso=smoothstep(130.,34.,D),fim=smoothstep(-2.,20.,D);
      float am=(.14+.98*raso)*forca*mix(.16,1.,fim),cr=pow(sin(3.14159*f),mix(2.,7.,raso));y+=am*cr;
      float quebra=raso*smoothstep(52.,30.,D+rs(s*.05+i*3.)*16.)*smoothstep(.55,.85,forca);
      float tras=f>.5?exp(-(f-.5)*4.6):smoothstep(.40,.5,f);e=quebra*tras;
      e=max(e,smoothstep(24.,2.,D)*.50*(.4+.6*rs(s*.09+t*.05)));
      y+=smoothstep(7.,-1.,D)*(.13+.15*sin(6.2831*(t*.105)+rs(s*.03)*3.+.5)*(.6+.6*rs(s*.06+9.)));
      float L=smoothstep(8.,70.,D);y+=L*(.13*sin(s*.11+D*.09+t*.8)+.09*sin(s*-.17+D*.13+t*1.1)+.06*sin(s*.31+D*.05-t*1.3)+.05*sin(s*-.42+D*.37+t*1.7));
      y=y*(1.-.45*rec)-5.4*rec*(1.-smoothstep(170.,620.,dr));e*=1.-.55*rec;return vec2(y,e);}
    void main(){vec2 o=onda(sd);float a=max(.6,sd.y*.012);float dD=(onda(sd+vec2(0,a)).x-onda(sd-vec2(0,a)).x)/(2.*a),dS=(onda(sd+vec2(a,0)).x-onda(sd-vec2(a,0)).x)/(2.*a);
      vec3 p=position;p.y+=o.x-4.8*rec*LG;vec3 T=vec3(tg.x,0.,-tg.y),F=vec3(-tg.y,0.,-tg.x);N=normalize(vec3(0,1,0)-T*dS-F*dD);
      float z=-sd.y,chao=z<=0.?max(-7.,z*.052):2.3*(1.-pow(max(.0001,1.-min(z,70.)/70.),1.6));A=p.y-chao+20.*LG;Hc=o.x+5.4*rec*(1.-smoothstep(170.,620.,sd.y));if(sd.y>D+30.+atr*470.*clamp((sd.x-250.)/1400.,0.,1.))p.y=min(p.y,-9.);E=o.y;P=p;S=sd;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform float t,dens,rec;uniform sampler2D nrm,esp;uniform vec3 sol,nev;varying vec3 P,N;varying vec2 S;varying float E,A,Hc;${NO_CEU}
    void main(){if(A<-.02)discard;vec3 v=cameraPosition-P;float d=length(v);v/=d;
      vec2 w=S;vec3 n1=texture2D(nrm,w*.115+vec2(t*.012,t*.045)).xyz*2.-1.,n2=texture2D(nrm,w*.031+vec2(-t*.009,t*.014)).xyz*2.-1.,n3=texture2D(nrm,w*.0062+vec2(t*.002,t*.003)).xyz*2.-1.;
      float perto=exp(-d*.012),meio=exp(-d*.0022),raso=smoothstep(0.,1.1,A);
      vec3 n0=texture2D(nrm,w*.37+vec2(-t*.03,t*.09)).xyz*2.-1.;vec2 r=(n0.xy*.10*exp(-d*.035)+n1.xy*.21*perto+n2.xy*.20*meio+n3.xy*.055)*mix(.18,1.,raso);vec3 n=normalize(mix(N,vec3(0,1,0),rec*.6)+vec3(r.x*(1.-.7*rec),0.,r.y));
      float nv=max(dot(n,v),.02);vec3 R=reflect(-v,n);R.y=abs(R.y)+.012;
      float f=.02+.98*pow(1.-nv,5.);f*=(1.-.45*rec)*mix(1.,.62,smoothstep(20.,400.,d));                       // ao longe as ondinhas escondem parte do reflexo
      vec3 c=mix(vec3(.075,.275,.275),vec3(.028,.185,.235),smoothstep(12.,190.,S.y));c=mix(vec3(.21,.37,.31),c,smoothstep(.2,2.4,A));
      c+=vec3(.06,.19,.165)*smoothstep(.25,1.,Hc)*pow(max(dot(-v,sol)*.5+.5,0.),2.);                 // luz atravessando a crista
      c*=mix(1.,.62,tempo);c+=vec3(.030,.095,.085)*(n1.x*.5+n2.x*.6)*perto*raso;vec3 rf=mix(noCeu(normalize(R)),noCeu(normalize(vec3(R.x*.5,.42,R.z*.5-.3))),.55*smoothstep(8.,60.,d));c=mix(c,rf,f);          /* longe, reflexo mais liso: sem manchas de nuvem */
      float g=max(dot(R,sol),0.);c+=vec3(1.,.90,.70)*(1.-.75*tempo)*(pow(g,420.)*.95+pow(g,60.)*.05)*mix(1.,.4,smoothstep(0.,1500.,d));
      float e1=texture2D(esp,w*vec2(.085,.115)+vec2(0.,t*.022)).r,e2=texture2D(esp,w*vec2(.31,.36)+vec2(t*.01,t*.035)).r,te=mix(e1*.6+e2*.5,.5,smoothstep(60.,420.,d));
      float q=E*1.15,es=smoothstep(1.02-q,1.30-q*.95,te+.30*E);
      float beira=smoothstep(.10,.03,A)*smoothstep(-.02,.015,A)*(.45+.55*e2);es=max(es,beira*.85);
      float cr=smoothstep(.70,.95,te)*smoothstep(.12,.34,Hc)*smoothstep(260.,40.,d)*.35;es=max(es,cr);vec3 br=vec3(.93,.96,.97)*(.66+.40*te)*mix(1.,.74,tempo);br*=.90+.16*dot(n,sol);c=mix(c,br,clamp(es,0.,1.)*.95);
      float al=max(smoothstep(0.,.42,A)*.90+f*.5+.04,es);al=mix(al,1.,smoothstep(.4,1.3,A));al*=smoothstep(-.02,.02,A);
      float k=d*dens;c=mix(nev,c,exp(-k*k));gl_FragColor=vec4(c,clamp(al,0.,1.));}` }), mat = faz('0.');
  const Ls = cortes(-1500, 3950, 130, Q.movel ? 2.6 : 1.7, 60), Ld = []; for (let D = -13; D < 1700;) { Ld.push(D); D += Math.min(Q.movel ? 26 : 18, (Q.movel ? .85 : .6) + Math.max(0, D - 45) * .045); } Ld.push(1700);   // o jet ski vai até depois do navio
  const p = [], sd = [], tg = [], I = [], n = Ld.length; for (const s of Ls) for (const D of Ld) { const [x, z, a] = orla(s, -D); p.push(x, 0, z); sd.push(s, D); tg.push(Math.cos(a), Math.sin(a)); }
  for (let i = 0; i < Ls.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute(sd, 2)); g.setAttribute('tg', new THREE.Float32BufferAttribute(tg, 2)); g.setIndex(I);
  const perto = new THREE.Mesh(g, mat); perto.frustumCulled = false; perto.renderOrder = 8; cena.add(perto);
  // mar aberto até o horizonte
  const G = new THREE.PlaneGeometry(17000, 17000, 24, 24); G.rotateX(-Math.PI / 2); G.translate(0, -6, -4300); const c = G.attributes.position.count, s2 = new Float32Array(c * 2), t2 = new Float32Array(c * 2); for (let i = 0; i < c; i++) { s2[i * 2] = G.attributes.position.getX(i); s2[i * 2 + 1] = Math.max(700, -G.attributes.position.getZ(i)); t2[i * 2] = 1; }
  G.setAttribute('sd', new THREE.BufferAttribute(s2, 2)); G.setAttribute('tg', new THREE.BufferAttribute(t2, 2)); const longe = new THREE.Mesh(G, faz('1.')); longe.frustumCulled = false; longe.renderOrder = 7; cena.add(longe);
  return { u, atualiza(t) { u.t.value = t; } };
}
