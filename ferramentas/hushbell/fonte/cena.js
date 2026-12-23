/* Cena: luz, céu, névoa, água e o monumento da abertura. As cores são pintadas por direção
   (topo, face esquerda, face direita), como numa gravura, e mudam com a hora do dia. */
THREE.ColorManagement.enabled = false;
const HORAS = [   // as "horas" agora são quatro noites
  { id: 'luar', nome: 'lua cheia', ceu: ['#0b0e0d', '#1c2321', '#414b45'], topo: '#8f9a92', esq: '#565d58', dir: '#292d2b', nada: '#151817', sombra: '#5c625e', nevoa: '#2b322f', sol: '#e6e6d2', solPos: [.66, .74, .1], borda: .13, janela: '#ffb04e', aguaA: '#0f1a18', aguaB: '#33443e', tinta: '#d3ccb8' },
  { id: 'sangue', nome: 'lua de sangue', ceu: ['#0f0605', '#2f100c', '#64241a'], topo: '#a5847a', esq: '#6b443c', dir: '#2f1c19', nada: '#190e0c', sombra: '#6a4a44', nevoa: '#38150f', sol: '#e8552f', solPos: [.62, .72, .13], borda: .13, janela: '#ffb04e', aguaA: '#240a08', aguaB: '#5e1f17', tinta: '#dcc4b2' },
  { id: 'neblina', nome: 'neblina', ceu: ['#1d201d', '#3a3f39', '#5f655b'], topo: '#a0a596', esq: '#686c62', dir: '#383b36', nada: '#22241f', sombra: '#666a60', nevoa: '#4d5249', sol: '#c9ccb6', solPos: [.36, .7, .06], borda: .1, janela: '#ffb75c', aguaA: '#1e2621', aguaB: '#4d584f', tinta: '#ddd8c6' },
  { id: 'meianoite', nome: 'meia-noite', ceu: ['#050505', '#100f0e', '#262320'], topo: '#6d6a63', esq: '#3f3c38', dir: '#1c1a19', nada: '#0e0d0c', sombra: '#53504b', nevoa: '#161413', sol: '#b9b09a', solPos: [.3, .8, .035], borda: .11, janela: '#ffa53f', aguaA: '#0b0c0b', aguaB: '#262722', tinta: '#cfc5b0' }
];
/* Climas das noites molhadas (não entram na roda do botão de noite). chuva: 0 a 1; raios: se há trovoada. */
const CLIMAS = {
  chuva: { id: 'chuva', nome: 'noite chuvosa', chuva: .6, raios: false, ceu: ['#0c100f', '#1d2523', '#36403b'], topo: '#7f8b84', esq: '#4b5450', dir: '#252a28', nada: '#141716', sombra: '#565d59', nevoa: '#272f2c', sol: '#aab5a8', solPos: [.64, .76, .045], borda: .12, janela: '#ffb04e', aguaA: '#0e1817', aguaB: '#2f403b', tinta: '#cfcab8' },
  tempestade: { id: 'tempestade', nome: 'tempestade', chuva: 1, raios: true, ceu: ['#070909', '#141a19', '#29302d'], topo: '#6f7a75', esq: '#414946', dir: '#1f2322', nada: '#101312', sombra: '#4f5653', nevoa: '#1c2220', sol: '#8f9b90', solPos: [.4, .8, .02], borda: .11, janela: '#ffa947', aguaA: '#0a1211', aguaB: '#283632', tinta: '#cbc7b6' }
};
const U = { uTempo: { value: 0 } }, NOMES_COR = ['topo', 'esq', 'dir', 'nada', 'sombra', 'nevoa', 'sol', 'janela', 'aguaA', 'aguaB'];
for (const n of NOMES_COR) U['c_' + n] = { value: new THREE.Color() };
U.c_ceu = { value: [new THREE.Color(), new THREE.Color(), new THREE.Color()] }; U.uSol = { value: new THREE.Vector3() }; U.uBorda = { value: .2 }; U.uAspecto = { value: 1 };
U.uLamp = { value: new THREE.Vector3(0, -99, 0) }; U.uAlvo = { value: new THREE.Vector4(0, -99, 0, 0) }; U.uOlho = { value: new THREE.Vector3(1, 1, 1).normalize() };   // luz do sininho, luz da chegada, de onde a câmera olha
U.uOndas = { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -99, 0, 9)) };   // toques: ponto e idade
U.uChuva = { value: 0 }; U.uRaio = { value: 0 }; U.uRaioX = { value: .5 }; U.uRaioSem = { value: 1 }; U.uPxTela = { value: 1 };   // chuva, clarão do raio, onde ele cai no céu
function aplicarHora(h, k) {   // k=1 aplica de uma vez; menor aproxima aos poucos
  for (const n of NOMES_COR) U['c_' + n].value.lerp(luzTema(cor(h[n])), k);
  h.ceu.forEach((c, i) => U.c_ceu.value[i].lerp(luzTema(cor(c)), k)); U.uSol.value.lerp(new THREE.Vector3(...h.solPos), k); U.uBorda.value += (h.borda - U.uBorda.value) * k;
}
const RUIDO = `float sorte(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sorte(i),sorte(i+vec2(1,0)),f.x),mix(sorte(i+vec2(0,1)),sorte(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ruido(p);p=p*2.03+7.1;a*=.5;}return s;}`;

/* Material de pedra. longe: 0 perto, 1 sumindo no céu. nevoa: alturas onde a névoa começa e termina. */
function pedra({ longe = 0, nevoa = [-9.5, -.5] } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }); m.shadowSide = THREE.DoubleSide;
  const prop = { uLonge: { value: longe }, uNev: { value: new THREE.Vector2(...nevoa) }, uRealce: { value: 0 } }; m.userData = prop;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, prop);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 aUv,aTam;attribute vec4 aBorda;attribute vec3 aExtra;varying vec2 vU,vTam;varying vec4 vBo;varying vec3 vEx,vNM,vPM,vPL,vNL;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vU=aUv;vTam=aTam;vBo=aBorda;vEx=aExtra;vNM=normalize(mat3(modelMatrix)*normal);vPM=(modelMatrix*vec4(transformed,1.)).xyz;vPL=position;vNL=normal;`);
    s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform vec3 c_topo,c_esq,c_dir,c_nada,c_sombra,c_nevoa,c_janela;uniform float uBorda,uTempo,uLonge,uRealce,uChuva,uRaio;uniform vec4 uOndas[4];uniform vec2 uNev;uniform vec3 c_sol,uLamp,uOlho;uniform vec4 uAlvo;
varying vec2 vU,vTam;varying vec4 vBo;varying vec3 vEx,vNM,vPM,vPL,vNL;${RUIDO}
float naTela(vec3 v){return length(v-uOlho*dot(v,uOlho));}   // distância como se vê na tela: a luz também acredita na ilusão
float fio(float d,float l){float w=fwidth(d);return 1.-smoothstep(l-w,l+w,d);}`)
      .replace('#include <opaque_fragment>', `
vec3 n=normalize(vNM),q=n*n;
vec3 luz=q.x*(n.x>0.?c_dir:mix(c_nada,c_esq,.55))+q.y*(n.y>0.?c_topo:c_nada)+q.z*(n.z>0.?c_esq:mix(c_nada,c_dir,.55));
float recebe=smoothstep(.02,.3,dot(n,normalize(vec3(-.42,1.,.62))));
float sm=mix(1.,getShadowMask(),recebe*.8);
vec3 alb=vColor.rgb;
float lat=1.-q.y;vec3 nl=abs(vNL);   // pedra velha: relevo, fiadas de blocos, rachaduras e escorridos (presos à peça, giram com ela)
vec2 tp=nl.y>.6?vPL.xz:nl.x>nl.z?vec2(vPL.z,vPL.y):vec2(vPL.x,vPL.y);tp+=floor(dot(vNL,vec3(3.,5.,7.)))*1.7;
float eBloco=step(1e-5,fwidth(vU.x)+fwidth(vU.y)),g0=fbm(tp*3.),g1=fbm(tp*3.+vec2(-.14,.18)),man=fbm(tp*.9+3.);
alb*=.78+.36*g0;alb*=1.+clamp((g0-g1)*1.7,-.24,.26);alb*=.72+.5*man;
float rac=smoothstep(.016,.002,abs(fbm(tp*1.7+11.)-.5))*smoothstep(.45,.62,man);alb*=1.-rac*.6;
if(eBloco>.5&&nl.y<.6){float ln=floor(tp.y*2.),fy=fract(tp.y*2.),fx=fract(tp.x*1.+ln*.5+.25);vec2 jw=vec2(.035,.055)+g0*.03;
 float ju=max(smoothstep(jw.x,jw.x*.3,min(fx,1.-fx)),smoothstep(jw.y,jw.y*.3,min(fy,1.-fy)));alb*=1.-ju*.42;alb*=.9+.2*sorte(vec2(ln,floor(tp.x+ln*.5+.25)));
 alb*=1.-.4*smoothstep(.5,.85,ruido(vec2(tp.x*7.,tp.y*.7)))*(.4+.6*man);}
luz*=mix(c_sombra*.86+.1,vec3(1.),vEx.x);
luz=mix(luz*c_sombra,luz,sm);
vec3 c=alb*luz*1.06;
float e=max(max(vBo.x*fio(vU.x,.035),vBo.y*fio(vTam.x-vU.x,.035)),max(vBo.z*fio(vU.y,.035),vBo.w*fio(vTam.y-vU.y,.035)));
c=mix(c,min(c*1.25+c_topo*.12,vec3(1.)),e*uBorda*3.2*(.4+.6*sm)*smoothstep(.3,.6,g0));   // quinas gastas
if(vEx.z>.5){vec2 k=min(vU,vTam-vU);c*=1.-.1*fio(abs(min(k.x,k.y)-.15),.014);}   // ladrilho do caminho
float dl=naTela(vPM-uLamp),fl=.92+.05*sin(uTempo*9.+1.)+.05*sin(uTempo*14.3);   // o sininho leva a própria luz; a chegada brilha
c+=alb*vec3(1.,.6,.27)*fl*(uNev.x<-90.?.34:1.5/(1.+dl*dl*.75))*smoothstep(6.5,0.,dl)*(.42+.58*max(n.y,0.)+.25*max(n.z,0.));
float da=naTela(vPM-uAlvo.xyz);c+=alb*vec3(1.,.72,.34)*uAlvo.w*(1.7/(1.+da*da*1.1))*smoothstep(5.,0.,da)*(.5+.5*max(n.y,0.));
c+=vec3(1.,.72,.34)*uAlvo.w*.5*smoothstep(.09,0.,abs(da-.35-fract(uTempo*.35)*.9))*(1.-fract(uTempo*.35))*step(.9,n.y);
if(vEx.y>1.5){float pe=fract(uTempo*.045+sorte(floor(vPM.xz))*7.),ab=step(.5,pe)*step(.05,abs(fract(uTempo*.31+pe)-.5));c=mix(c,vec3(1.,.24,.08),ab);}
else c=mix(c,c_janela*(.8+.13*sin(uTempo*7.3+vPM.x*3.)*sin(uTempo*3.1+vPM.y)+.07*g0),vEx.y);
for(int i=0;i<4;i++){vec4 o=uOndas[i];c+=c_janela*.3*smoothstep(.55,0.,abs(distance(vPM,o.xyz)-o.w*4.2))*max(0.,1.-o.w*.8);}
c+=vec3(1.,.2,.1)*uRealce*(.16+.1*sin(uTempo*3.4-(vPM.x+vPM.y+vPM.z)*1.6));   // peça que gira: brilho que passa por ela
if(uChuva>.01&&n.y>.9){   // chão molhado: escurece um pouco e as gotas abrem anéis na pedra
 c*=1.-.1*uChuva;vec2 g=vPM.xz*2.4,id=floor(g),f=fract(g)-.5;float r1=sorte(id),r2=sorte(id+9.7),ph=fract(uTempo*(.55+r2*.5)+r1*13.);
 vec2 ctr=(vec2(r1,r2)-.5)*.5;float d=length(f-ctr),vivo=step(r1,uChuva*.34);
 c+=c_sol*.3*vivo*smoothstep(.045,0.,abs(d-ph*.36))*(1.-ph)*(1.-ph);}
if(uRaio>.01)c+=alb*vec3(.8,.9,.95)*uRaio*(.35+.5*max(n.y,0.)+.3*max(n.z,0.));
float h=smoothstep(uNev.x,uNev.y,vPM.y+(fbm(vec2((vPM.x-vPM.z)*.35+uTempo*.04,vPM.y*.5))-.5)*1.6);
c=mix(c_nevoa,c,h*(1.-uLonge));
c+=(sorte(gl_FragCoord.xy)-.5)*.012;
gl_FragColor=vec4(c,1.);`);
  };
  m.customProgramCacheKey = () => 'pedra'; return m;
}
const matPlano = (frag, vert, uniforms, extra = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...uniforms }, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, ...extra });

/* ---------- céu ---------- */
function criarCeu() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matPlano(`varying vec2 vU;uniform vec3 c_ceu[3],c_nevoa,c_sol;uniform vec3 uSol;uniform float uAspecto,uTempo,uRaio,uRaioX,uRaioSem;${RUIDO}
void main(){float y=vU.y;vec3 c=mix(c_ceu[2],c_ceu[1],smoothstep(.3,.62,y));c=mix(c,c_ceu[0],smoothstep(.5,1.05,y));
vec2 p=vec2((vU.x-.5)*uAspecto,y),s=vec2((uSol.x-.5)*min(uAspecto,1.1),uSol.y);float d=distance(p,s),r=uSol.z*min(1.,.55+uAspecto*.45);
float f=fbm(vec2(p.x*1.6+uTempo*.006,y*9.));c=mix(c,mix(c_ceu[2],c_sol,.35),smoothstep(.52,.8,f)*.3*smoothstep(.25,.5,y)*smoothstep(1.,.6,y));
c=mix(c,c_sol,.26*exp(-max(0.,d-r)*8.));float lua=smoothstep(r+.0015,r-.0015,d);vec2 cr=(p-s)/r;float cra=.62+.55*fbm(cr*2.3+4.)-.25*smoothstep(.55,.7,fbm(cr*1.3+9.));
float nu=smoothstep(.45,.72,fbm(vec2(p.x*2.6-uTempo*.012,y*7.+uTempo*.003)));c=mix(c,c_sol*cra*(1.-.28*dot(cr,cr)),lua*.95*(1.-nu*.75));c=mix(c,c_ceu[0]*.6,nu*.35*smoothstep(.35,.6,y));
c=mix(c_nevoa,c,smoothstep(.08,.42,y));
if(uRaio>.01){   // raio: um traço torto que desce das nuvens, com um galho
 float topo=smoothstep(.36+uRaioSem*.04,.46+uRaioSem*.04,y);
 for(int k=0;k<2;k++){float kk=float(k),cam=uRaioX+(fbm(vec2(y*5.+kk*3.,uRaioSem*7.+kk))-.5)*.34+kk*(.9-y)*.2,d=abs(vU.x-cam)*uAspecto;
  c+=vec3(1.,.97,.86)*(smoothstep(.0045,0.,d)+exp(-d*38.)*.22)*topo*(kk>.5?.5*smoothstep(.62,.78,y):1.)*smoothstep(.4,.6,uRaio);}
 c=mix(c,vec3(.55,.62,.62),uRaio*.4*smoothstep(.3,1.,y));}
c+=(sorte(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(c,1.);}`,
    `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,.9999,1.);}`, {}, { transparent: false, depthTest: false }));
  m.frustumCulled = false; m.renderOrder = -10; return m;
}
/* ---------- chuva e clarão: uma camada sobre a tela inteira (por último). Tamanho em pixels da tela, igual em qualquer aparelho ---------- */
function criarChuva() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), matPlano(`varying vec2 vU;uniform vec3 c_sol;uniform float uChuva,uTempo,uRaio,uPxTela;${RUIDO}
float camada(vec2 p,float col,float alt,float vel,float comp,float larg,float inc,float sem,float dens){
 float u=(p.x+p.y*inc)/col,id=floor(u),fx=fract(u)-.5,r1=sorte(vec2(id,sem)),r2=sorte(vec2(id+7.3,sem));
 float y=(p.y+uTempo*vel*(.85+r2*.3))/alt+r1*9.,cel=fract(y),rid=floor(y);
 float ativa=step(sorte(vec2(id+rid*3.1,sem+2.)),dens*uChuva);
 float w=larg/col;return ativa*smoothstep(w,0.,abs(fx-(r1-.5)*.5))*pow(1.-clamp(cel*alt/comp,0.,1.),2.2)*step(cel*alt,comp);}
void main(){vec2 p=gl_FragCoord.xy/uPxTela;float inc=.16+uChuva*.1;
 float a=camada(p,15.,210.,560.,34.,.7,inc,1.,.5)*.3+camada(p,26.,300.,820.,56.,.95,inc,5.,.45)*.42+camada(p,60.,480.,1180.,120.,1.3,inc,9.,.3)*.5;
 a*=min(1.,uChuva*1.4);vec3 gota=mix(c_sol,vec3(.86,.94,.92),.65),clar=vec3(1.,.97,.88);float f=uRaio*.12;
 float al=max(a,f);gl_FragColor=vec4(mix(clar,gota,a/max(al,.0001)*(1.-f*.7)),al);}`,
    `varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`, {}, { depthTest: false }));
  m.frustumCulled = false; m.renderOrder = 30; return m;
}
/* ---------- névoa: faixas macias viradas para a câmera ---------- */
const EIXO = { dir: new THREE.Vector3(1, 0, -1).normalize(), cima: new THREE.Vector3(-1, 2, -1).normalize(), olho: new THREE.Vector3(1, 1, 1).normalize() };
const naTela = (x, y, fundo = 0) => new THREE.Vector3().addScaledVector(EIXO.dir, x).addScaledVector(EIXO.cima, y).addScaledVector(EIXO.olho, -fundo);
function criarNevoa(x, y, fundo, l, a, forca, semente) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), matPlano(`varying vec2 vU;uniform vec3 c_nevoa,c_sol;uniform float uTempo,uF,uS;${RUIDO}
void main(){vec2 p=vU*2.-1.;float n=fbm(vec2(vU.x*3.+uS+uTempo*.016,vU.y*1.7+uS-uTempo*.006));float b=1.-smoothstep(.1,1.,length(p*vec2(1.,.95)));
float a=b*smoothstep(.22,.72,n+b*.3)*uF;gl_FragColor=vec4(mix(c_nevoa,c_sol,.22*smoothstep(-.2,.8,p.y)),a);}`,
    `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, { uF: { value: forca }, uS: { value: semente } }));
  m.position.copy(naTela(x, y, fundo)); m.lookAt(m.position.clone().add(EIXO.olho)); m.renderOrder = fundo < 0 ? 5 : -5; return m;
}
/* ---------- água parada e cascata ---------- */
function criarAgua(x0, x1, z0, z1, y) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, matPlano(`varying vec3 vP;uniform vec3 c_aguaA,c_aguaB,c_sol;uniform vec4 uOndas[4];uniform float uTempo,uChuva;uniform vec4 uCaixa;${RUIDO}
void main(){vec2 p=vP.xz;float t=uTempo*.16;float n=fbm(p*.8+vec2(t,-t*.7));float k=fbm(p*1.7-vec2(t*.8,t)+n*1.4);
vec3 c=mix(c_aguaA,c_aguaB,smoothstep(.2,.8,n*.5+k*.5));c=mix(c,c_sol,smoothstep(.025,0.,abs(k-.52))*smoothstep(.35,.6,n)*.5);
for(int i=0;i<4;i++){vec4 o=uOndas[i];float d=distance(vP,o.xyz);c+=c_sol*.35*(.5+.5*sin(d*11.-o.w*13.))*smoothstep(o.w*2.6,o.w*2.6-.9,d)*max(0.,1.-o.w*.55);}
for(int j=0;j<10;j++){float fj=float(j);if(fj>2.5+uChuva*7.)break;float tt=uTempo/((2.7+fj*.9)/(1.+uChuva*2.2))+fj*.37,id=floor(tt),ph=fract(tt);   // gotas: anéis que nascem e se abrem sozinhos (na chuva, muitos mais)
 vec2 g=uCaixa.xy+(vec2(sorte(vec2(id,fj)),sorte(vec2(fj+3.,id)))-.5)*uCaixa.zw*1.6;float d=distance(p,g);
 c+=c_sol*.28*smoothstep(.05,0.,abs(d-ph*.75))*(1.-ph)*(1.-ph);}
gl_FragColor=vec4(c,.94);}`, `varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, { uCaixa: { value: new THREE.Vector4((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2) } }));
  m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.userData.tipo = 'agua'; return m;
}
function criarCascata(x, y, z, l, a) {
  const g = new THREE.PlaneGeometry(l, a); g.translate(0, -a / 2, 0);
  const m = new THREE.Mesh(g, matPlano(`varying vec2 vU;uniform vec3 c_aguaB,c_sol,c_nevoa;uniform float uTempo;${RUIDO}
void main(){float q=1.-vU.y;float n=fbm(vec2(vU.x*9.,vU.y*2.2+uTempo*.5)),f=ruido(vec2(vU.x*22.,vU.y*3.+uTempo*.85));
vec3 c=mix(c_aguaB,c_sol,.2+.55*smoothstep(.4,.8,f*.5+n*.5));c=mix(c,c_nevoa,smoothstep(.1,.85,q));
float b=smoothstep(0.,.07,vU.x)*smoothstep(1.,.93,vU.x);gl_FragColor=vec4(c,b*(1.-smoothstep(.3,.98,q+n*.22))*.9);}`,
    `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, {}));
  m.position.set(x, y, z); m.userData.tipo = 'agua'; m.renderOrder = 2; return m;
}
/* ---------- sino ---------- */
function perfilSino(r, h) {
  const p = [[.02, .82], [.3, .75], [.45, .5], [.6, .2], [.86, .03], [.93, -.005], [1, 0], [.95, .04], [.78, .14], [.64, .3], [.57, .48], [.53, .68], [.47, .83], [.34, .93], [.16, .985], [.02, 1]];
  return new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a * r, b * h)), 40);
}
const mover = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), deitar = (x, y, z) => new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y, z);

/* ---------- o monumento da abertura ---------- */
const BARRO = { terra: '#dc9b78', terra2: '#d18f6d', ocre: '#e0b07c', creme: '#f0dcbc', rosa: '#dca588', ouro: '#e0b05a', vao: '#7a4a44' };   // (as cores passam pelo tema em obra.js)
function criarMonumento() {
  const grupo = new THREE.Group(), mat = pedra(), o = new Obra();
  const faixa = y => ['#dd9d7a', '#d79572', '#e0a883', '#d18f6d', '#e2b288'][((y % 5) + 5) % 5];
  const base = (x, y) => ({ lado: faixa(y), topo: y === 0 ? BARRO.creme : BARRO.rosa });
  // ilha: platô e degraus que somem na névoa
  o.cheio(-4, 4, -3, 0, -4, 4, base); o.cheio(-4, 3, -7, -4, -4, 3, base); o.cheio(-4, 2, -11, -8, -4, 2, base);
  // poço de degraus no centro: cava dois níveis, depois a água
  for (let x = -1; x <= 3; x++) for (let z = -1; z <= 3; z++) for (let y = -1; y <= 0; y++) o.tira(x, y, z);
  for (let x = 0; x <= 2; x++) for (let z = 0; z <= 2; z++) for (let y = -3; y <= -2; y++) o.tira(x, y, z);
  for (let x = -1; x <= 3; x++) for (let z = -1; z <= 3; z++) if (o.tem(x, -2, z)) o.bloco(x, -2, z, { lado: BARRO.ocre, topo: BARRO.creme, piso: 1 });
  // canal por onde a água sai, na borda da frente
  for (const x of [0, 1]) { for (const y of [-2, -1, 0]) o.tira(x, y, 4); o.tira(x, -2, 3); }
  // caminho de ladrilhos em volta
  for (let i = -2; i <= 4; i++) for (const [x, z] of [[-2, i], [i, -2], [4, i]]) if (o.tem(x, 0, z)) o.bloco(x, 0, z, { ...base(x, 0), piso: 1 });
  for (const x of [-1, 2, 3]) o.bloco(x, 0, 4, { ...base(x, 0), piso: 1 });
  // torre
  o.cheio(-4, -3, 1, 7, -4, -3, (x, y) => ({ lado: y === 7 ? BARRO.creme : ['#e6b090', '#e2a987'][y & 1], topo: BARRO.creme, piso: y === 7 ? 1 : 0 }));
  // terraço e escadaria da esquerda
  const muro = (x, y) => ({ lado: faixa(y), topo: BARRO.creme, piso: 1 });
  o.cheio(-4, -3, 1, 3, -2, -2, muro); o.cheio(-4, -4, 1, 2, -1, -1, muro); o.cheio(-4, -4, 1, 1, 0, 0, muro);
  for (const [y, z] of [[3, -1], [2, 0], [1, 1]]) o.escada(-4, y, z, '-z', BARRO.terra2, BARRO.creme);
  // passarela no alto, apoiada na arcada (primeiro lado do triângulo impossível)
  for (let x = -2; x <= 2; x++) o.bloco(x, 7, -4, { lado: BARRO.creme, topo: BARRO.creme, piso: 1 });
  // canteiro à direita
  o.cheio(3, 4, 1, 1, -4, -3, () => ({ lado: BARRO.rosa, topo: '#b9a27c' })); o.bloco(4, 2, -4, { lado: BARRO.rosa, topo: '#b9a27c' });
  // cais: escada que desce à frente e um pátio pequeno
  o.cheio(7, 8, -5, -2, 2, 3, (x, y) => ({ lado: faixa(y), topo: BARRO.creme, piso: 1 }));
  o.cheio(5, 5, -5, -1, 3, 3, (x, y) => ({ lado: faixa(y) })); o.cheio(6, 6, -5, -2, 3, 3, (x, y) => ({ lado: faixa(y) }));
  o.escada(5, 0, 3, '-x', BARRO.terra2, BARRO.creme); o.escada(6, -1, 3, '-x', BARRO.terra2, BARRO.creme);
  // detalhes
  for (const c of [-.2, 2]) { o.pocoDegraus('+z', c, -1, -1.5, 5, .2, BARRO.ocre, BARRO.creme); o.pocoDegraus('+x', -1.5, -1, c, 5, .2, BARRO.ocre, BARRO.creme); }
  o.caixa(-4.58, 6.72, -4.58, -2.42, 6.9, -2.42, BARRO.ouro);
  o.nicho('+z', -3.5, 4, -2.5, .72, 1.5, BARRO.vao, { moldura: BARRO.creme });
  for (const z of [-3.9, -3.1]) o.nicho('+x', -2.5, 4.9, z, .3, .9, '#ffffff', { luz: 1, moldura: BARRO.creme });
  o.nicho('+x', -2.5, 2, -3.5, .62, 1.35, BARRO.vao, { moldura: BARRO.creme });
  for (const x of [-3.95, -3.05]) o.nicho('+z', x, 5.9, -2.5, .16, .5, '#ffffff', { luz: 1 });
  o.nicho('+x', -2.5, 1, -2, .5, 1.1, '#ffffff', { luz: 1, moldura: BARRO.creme }); o.nicho('+x', -3.5, 1, -1, .46, 1.1, BARRO.vao);
  for (const z of [-3, -1.5, 0, 1.5]) o.nicho('+x', 4.5, -2.7, z, .86, 2.1, '#c4806a');
  for (const x of [-3.2, -1.8, 2.8]) o.nicho('+z', x, -2.7, 4.5, .86, 2.1, '#cf9272');
  // arcada sob a passarela
  for (const x of [-1.25, 1.25]) o.arco('x', x, 1, -4, 2.5, 6, .62, .93, BARRO.terra, 4.2);
  for (const [x, m] of [[-2.3, .2], [0, .4], [2.33, .24]]) o.caixa(x - m, 5, -4.38, x + m, 5.16, -3.62, BARRO.creme, { linha: .6 });
  for (const [x, m] of [[0, .44], [2.33, .28]]) o.caixa(x - m, 1, -4.42, x + m, 1.24, -3.58, BARRO.creme, { linha: .6 });
  // mureta e plantas
  for (const z of [2.5, 3.5]) o.caixa(-4.5, 1, z - .5, -4.26, 1.34, z + .5, BARRO.rosa, { topo: BARRO.creme, linha: .6 });
  o.cipreste(3.98, 3, -4, 2.9); o.cipreste(3.1, 2, -3.8, 2.1, '#abc3a0'); o.arbusto(3.6, 2, -2.9, .34); o.arbusto(4.1, 2, -3.1, .26, '#c2d0ab');
  o.cipreste(-3.1, 1, 3.5, 2.4, '#abc3a0'); o.cipreste(-3.8, 1, 3.9, 1.6); o.arbusto(-3.2, 1, 2.7, .28, '#c2d0ab'); o.cipreste(8.1, -1, 2, 1.9); o.arbusto(7.4, -1, 1.9, .24, '#c2d0ab');
  const principal = new THREE.Mesh(o.fechar(), mat); principal.castShadow = principal.receiveShadow = true; principal.userData.tipo = 'pedra'; grupo.add(principal);

  // ----- o impossível: a coluna sobe e a viga volta para a frente; a ponta (2,13,2) cai, na tela, sobre a torre (-4,7,-4) -----
  const i = new Obra(), ponta = new Obra(), cr = { lado: BARRO.creme, topo: BARRO.creme, piso: 1 };
  for (let y = 8; y <= 12; y++) i.bloco(2, y, -4, { lado: BARRO.creme });
  for (let z = -4; z <= 0; z++) i.bloco(2, 13, z, cr);
  // o último bloco da viga não tem frente, e a ponta é só um ladrilho: o resto dela "é" a própria torre
  i.bloco(2, 13, 1, { ...cr, faces: ['+y', '+x', '-y', '-x'], bordas: { '+y': [0, 0, 1, 1], '+x': [1, 1, 0, 0] } });
  ponta.bloco(2, 13, 2, { ...cr, faces: ['+y'], bordas: { '+y': [0, 0, 1, 0] } });
  for (const y of [8.02, 12.6]) i.caixa(1.42, y, -4.58, 2.58, y + .16, -3.42, BARRO.ouro);
  for (const ob of [i, ponta]) { const m = new THREE.Mesh(ob.fechar(), mat); m.userData.tipo = 'pedra'; grupo.add(m); }

  grupo.add(criarAgua(-.5, 2.5, -.5, 2.5, -1.34), criarAgua(-.5, 1.5, 2.5, 4.5, -1.34), criarCascata(.5, -1.34, 4.515, 2, 9));

  // sinos pendurados (balançam)
  const sinos = [], pendurar = (x, y, z, r, h, fio, nome) => {
    const s = new THREE.Group(), ob = new Obra(); ob.geo(perfilSino(r, h), BARRO.ouro, { m: mover(0, -fio - h, 0), ao: (a, b) => .72 + .28 * Math.min(1, (b + fio + h) / h) });
    ob.geo(new THREE.CylinderGeometry(.022, .022, fio, 8), '#8a5a48', { m: mover(0, -fio / 2, 0) });
    if (r > .5) for (const [k, q] of [[.1, .86], [.62, .56]]) ob.geo(new THREE.TorusGeometry(r * q, .03, 8, 40), '#f0cf86', { m: deitar(0, -fio - h + h * k, 0) });
    const me = new THREE.Mesh(ob.fechar(), mat); me.userData = { tipo: nome, sino: sinos.length };
    s.add(me); s.position.set(x, y, z); s.userData = { ang: 0, vel: 0, fase: x * 3 + z, len: fio + h }; sinos.push(s); grupo.add(s);
  };
  pendurar(2, 13, -1, .92, 1.5, .62, 'sinoGrande'); pendurar(-1.25, 6.1, -4, .2, .32, .3, 'sininho'); pendurar(1.25, 6.1, -4, .2, .32, .42, 'sininho');
  return { grupo, sinos, obras: [o, i, ponta] };
}

/* ---------- ilhotas ao longe ---------- */
function criarLonge() {
  const g = new THREE.Group();
  [[-16, 6, .58, .76, 1], [15, -2.5, .78, .64, 2], [-12.5, -6.5, .5, .72, 3], [20.5, 8, .42, .83, 4], [-24.5, .5, .74, .78, 5], [6.6, 14.2, .2, .87, 6], [-5.6, 12.6, .22, .88, 7]].forEach(([x, y, esc, longe, s]) => {
    const o = new Obra(), al = 3 + s * 5 % 4, c = { lado: '#d9a988', topo: BARRO.creme };
    o.cheio(-2, 2, -2, 0, -2, 2, c); o.cheio(-2, 1, -5, -3, -2, 1, c); o.cheio(-2, 0, -8, -6, -2, 0, c); o.cheio(-2, -1, 1, al, -2, -1, c); if (s % 3 === 1) { o.arco('x', .9, 1, -1.5, 2.8, 3.4, .7, .9, '#d9a988', 2); o.cheio(2, 2, 1, 3, -2, -1, c); }
    else if (s % 3 === 2) { o.cheio(0, 1, 1, 2, -2, -2, c); o.escada(2, 1, -2, '-x', c.lado, c.topo); o.arco('z', 1.6, 1, 1, 2, 2.2, .5, .6, '#d9a988', 1.1); }
    else { o.bloco(-2, 1, 0, c); o.escada(-2, 1, 1, '-z', c.lado, c.topo); o.geo(perfilSino(.7, 1.1), BARRO.ouro, { m: mover(.6, 1.2, -1) }); }
    o.nicho('+z', -1.5, 1, -.5, .6, 1.3, BARRO.vao); o.nicho('+x', -.5, al - .6, -1.5, .4, .9, '#ffffff', { luz: .8 }); o.cipreste(1, 1, 1.2, 2); if (s & 1) o.cipreste(1.6, 1, .4, 1.5);
    if (s % 2) geoVulto(o, -1.5, al + 1, -1.5);
    const p = naTela(x, y, 26 + s), m = new THREE.Mesh(o.fechar(), pedra({ longe, nevoa: [p.y - 7 * esc, p.y + .5] })); m.scale.setScalar(esc); m.position.copy(p); m.userData.deriva = [p.y, s]; g.add(m);
  });
  return g;
}

/* ---------- personagem: um pequeno sino que anda, sem voz ---------- */
function criarPersonagem() {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.scale.setScalar(1.8); const mat = pedra({ nevoa: [-99, -98] }), o = new Obra();
  o.geo(perfilSino(.235, .4), '#f2c867', { m: mover(0, .13, 0), ao: (a, b) => .74 + .26 * Math.min(1, (b - .13) / .3) });
  o.geo(new THREE.TorusGeometry(.058, .02, 8, 20), '#f0cf86', { m: mover(0, .57, 0) }); o.geo(new THREE.TorusGeometry(.2, .016, 8, 30), '#f7dc9c', { m: deitar(0, .19, 0) });
  for (const s of [-1, 1]) { const b = new THREE.SphereGeometry(.026, 12, 10); b.scale(.85, 1.35, .6); o.geo(b, '#ffffff', { m: mover(.058 * s, .4, .13), luz: 1 }); }
  o.geo(new THREE.TorusGeometry(.122, .034, 10, 26), '#6fc0ae', { m: deitar(0, .5, 0) });
  corpo.add(new THREE.Mesh(o.fechar(), mat));
  const pes = [-1, 1].map(s => { const p = new Obra(), b = new THREE.SphereGeometry(.07, 14, 10); b.scale(.85, .7, 1.2); p.geo(b, '#6d4538'); const m = new THREE.Mesh(p.fechar(), mat); m.position.set(.085 * s, .045, .02); g.add(m); return m; });
  // lenço verde-água que esvoaça
  const N = 9, fg = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 6), idx = [];
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  fg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); fg.setIndex(idx); fg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .4, -.2), .8);
  const lenco = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: '#7c1b14', side: THREE.DoubleSide })); lenco.frustumCulled = false; corpo.add(lenco);
  // trajes de chuva: guarda-chuva listrado (noite chuvosa) e capuz de capa (tempestade); o sino é o mesmo, só fica agasalhado
  const guarda = new THREE.Group(), capuz = new THREE.Group(); guarda.visible = capuz.visible = false;
  { const u = new Obra(), perfilU = [[.345, 0], [.3, .06], [.2, .13], [.09, .165], [.001, .172], [.001, .15], [.2, .105], [.33, -.012]].map(([a, b]) => new THREE.Vector2(a, b));
    for (let i = 0; i < 8; i++) u.geo(new THREE.LatheGeometry(perfilU, 5, i * Math.PI / 4, Math.PI / 4), i & 1 ? '#f4e3c6' : '#dd6f58');
    u.geo(new THREE.CylinderGeometry(.014, .014, .34, 8), '#8a5a48', { m: mover(0, -.17, 0) }); u.geo(new THREE.SphereGeometry(.03, 12, 10), '#f0cf86', { m: mover(0, .18, 0) });
    u.geo(new THREE.TorusGeometry(.05, .012, 6, 14), '#8a5a48', { m: mover(0, -.34, 0) });
    guarda.add(new THREE.Mesh(u.fechar(), mat)); guarda.position.set(0, .9, -.03);
    const c = new Obra(), perfilC = [[.185, 0], [.17, .045], [.13, .11], [.085, .17], [.04, .22], [.001, .255], [.001, .235], [.07, .17], [.13, .075], [.172, -.01]].map(([a, b]) => new THREE.Vector2(a, b));
    c.geo(new THREE.LatheGeometry(perfilC, 28), '#ee9440'); c.geo(new THREE.TorusGeometry(.18, .016, 6, 28), '#f7b35e', { m: deitar(0, .005, 0) });
    capuz.add(new THREE.Mesh(c.fechar(), mat)); capuz.position.set(0, .48, -.01); capuz.rotation.x = -.14; }
  corpo.add(guarda, capuz);
  const chao = new THREE.Mesh(new THREE.CircleGeometry(.27, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c_sombra: U.c_sombra }, vertexShader: 'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;uniform vec3 c_sombra;void main(){gl_FragColor=vec4(c_sombra*.55,.5*smoothstep(1.,.25,length(vU)));}' })); chao.rotation.x = -Math.PI / 2; chao.position.y = .012; g.add(chao);
  g.add(corpo); g.traverse(x => { if (x.isMesh) x.userData.tipo = 'personagem'; });
  // parado: respira e olha em volta; quando tocado, dá um pulinho
  let pulo = 9, olha = .6, olhaAlvo = .6, prox = 3, fase = 0; const volta = d => ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  return { grupo: g, andando: 0, rumo: null, vento: 1, pular() { if (pulo > .6) pulo = 0; }, traje(modo) { guarda.visible = modo === 'guarda'; capuz.visible = modo === 'capuz'; this.vento = modo === 'capuz' ? 2.4 : modo === 'guarda' ? 1.5 : 1; },
    quadro(t, dt) {   // andando: 0 parado, 1 andando; rumo: para onde olhar
    pulo += dt; const k = pulo < .6 ? Math.sin(pulo / .6 * Math.PI) : 0, am = pulo > .6 && pulo < .85 ? Math.sin((pulo - .6) / .25 * Math.PI) * .12 : 0, re = Math.sin(t * 1.9) * .015;
    fase += dt * 12 * this.andando; corpo.position.y = k * .42 + Math.abs(Math.sin(fase)) * .045 * this.andando; corpo.scale.set(1 + am - re * .5, 1 - am + re, 1 + am - re * .5); corpo.rotation.z = Math.sin(t * 1.1) * .035 + Math.sin(fase * .5) * .11 * this.andando;   /* andando, o sino balança de um lado para o outro a cada passo */ pes.forEach((p, i) => { const f = Math.sin(fase + i * Math.PI) * this.andando; p.position.y = .045 + k * .36 + Math.max(0, f) * .06; p.position.z = .02 + f * .07; }); chao.scale.setScalar(1 - k * .35);
    if (this.rumo !== null) { olhaAlvo = this.rumo; prox = 1.8; } else if ((prox -= dt) < 0) { prox = 2.5 + Math.random() * 4; olhaAlvo = .75 + (Math.random() - .5) * 1.5; } olha += volta(olhaAlvo - olha) * Math.min(1, dt * (this.rumo !== null ? 10 : 3)); g.rotation.y = olha;
    const vv = this.vento, vr = 1 + (vv - 1) * .5; guarda.rotation.set(-.12 + Math.sin(t * 1.1) * .03, 0, .1 + Math.sin(t * 1.6 * vr) * .04 * vv);
    for (let i = 0; i <= N; i++) { const q = i / N, x = -.05 + Math.sin(t * 1.7 * vr - q * 3) * .05 * q * vv - q * .16, y = .52 - q * .1 + Math.sin(t * 3.1 * vr - q * 4.4) * .075 * q * vv + k * .12 * q, z = -.12 - q * (.5 + (vv - 1) * .12), w = .075 * (1 - q * .35); pos.set([x - w * .35, y + w, z, x + w * .35, y - w, z], i * 6); }
    fg.attributes.position.needsUpdate = true;
  } };
}

/* ---------- o vulto: figura encapuzada que aparece parada, longe, e some ---------- */
function geoVulto(o, x = 0, y = 0, z = 0) {
  const m = mover(x, y, z), pts = [[.5, 0], [.42, .3], [.33, .8], [.27, 1.25], [.3, 1.5], [.24, 1.62], [.15, 1.7], [.19, 1.86], [.17, 2.02], [.08, 2.14], [.001, 2.18]].map(([a, b]) => new THREE.Vector2(a, b)), g = new THREE.LatheGeometry(pts, 30), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getX(i), P.getZ(i)), h = P.getY(i), k = 1 + Math.max(0, 1 - h / 1.4) * .13 * Math.sin(a * 8); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); g.rotateY(Math.PI / 4);
  o.geo(g, '#1c1918', { m }); const r = new THREE.SphereGeometry(.12, 14, 10); r.scale(.9, 1.25, .5); r.rotateY(Math.PI / 4); o.geo(r, '#050404', { m: mover(x + .1, y + 1.86, z + .1) });
  for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(.024, 8, 6); o.geo(e, '#ffffff', { m: mover(x + .165 + s * .035, y + 1.89, z + .165 - s * .035), luz: 1 }); } return o;
}
function criarVulto() { const mat = pedra({ nevoa: [-99, -98] }), g = new THREE.Group(); g.add(new THREE.Mesh(geoVulto(new Obra()).fechar(), mat)); g.visible = false; let t = 0, dur = 0; return { grupo: g, get ativo() { return dur > 0; }, surgir(p, d) { g.position.copy(p); t = 0; dur = d; }, sumir() { dur = Math.min(dur, t + .35); }, quadro(dt) { if (!dur) return; t += dt; const k = Math.min(1, t / .5, (dur - t) / .35); g.visible = k > 0; mat.userData.uLonge.value = 1 - Math.max(0, k) * .96; if (t >= dur) { dur = 0; g.visible = false; } } }; }

/* ---------- poeira dourada flutuando na luz ---------- */
function criarPoeira(n = 150) {
  const g = new THREE.BufferGeometry(), b = new Float32Array(n * 3), v = new Float32Array(n * 3), f = new Float32Array(n);
  for (let i = 0; i < n; i++) { b.set([Math.random(), Math.random(), Math.random()], i * 3); v.set([(Math.random() - .5) * .006, .003 + Math.random() * .007, (Math.random() - .5) * .004], i * 3); f[i] = Math.random(); }
  g.setAttribute('position', new THREE.BufferAttribute(b, 3)); g.setAttribute('aVel', new THREE.BufferAttribute(v, 3)); g.setAttribute('aFase', new THREE.BufferAttribute(f, 1));
  const m = new THREE.Points(g, matPlano(`varying float vA;uniform vec3 c_sol,c_janela;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(c_sol,c_janela,.45),smoothstep(.5,0.,d)*vA);}`,
    `attribute vec3 aVel;attribute float aFase;varying float vA;uniform float uTempo,uPx;uniform vec3 uCentro,uTam,uDir,uCima,uOlho;
void main(){vec3 q=fract(position+aVel*uTempo)-.5;vec3 w=uCentro+uDir*q.x*uTam.x+uCima*q.y*uTam.y+uOlho*q.z*uTam.z;
vA=(1.-smoothstep(.36,.5,abs(q.x)))*(1.-smoothstep(.3,.5,abs(q.y)))*(.45+.4*sin(uTempo*(.8+aFase*1.9)+aFase*40.));
gl_PointSize=uPx*(2.+aFase*aFase*4.4);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    { uPx: { value: 1 }, uCentro: { value: new THREE.Vector3() }, uTam: { value: new THREE.Vector3(30, 30, 30) }, uDir: { value: EIXO.dir }, uCima: { value: EIXO.cima }, uOlho: { value: EIXO.olho } }));
  m.frustumCulled = false; m.renderOrder = 8; return m;
}
/* ---------- brilhos que sobem do sino na chegada ---------- */
function criarBrilhos(n = 70) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), vida = new Float32Array(n), vel = Array.from({ length: n }, () => new THREE.Vector3());
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aVida', new THREE.BufferAttribute(vida, 1));
  const m = new THREE.Points(g, matPlano(`varying float vV;uniform vec3 c_janela,c_sol;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(c_janela,c_sol,vV),smoothstep(.5,0.,d)*min(1.,vV*2.5));}`,
    `attribute float aVida;varying float vV;uniform float uPx;void main(){vV=aVida;gl_PointSize=uPx*(2.+4.*aVida);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, { uPx: { value: 1 } }));
  m.frustumCulled = false; m.renderOrder = 9; let prox = 0;
  m.userData = { soltar(p, k = n) { for (let j = 0; j < k; j++) { const i = prox++ % n, a = Math.random() * 6.28, r = .6 + Math.random() * 1.6; pos.set([p.x, p.y, p.z], i * 3); vel[i].set(Math.cos(a) * r, 1.4 + Math.random() * 2.2, Math.sin(a) * r); vida[i] = 1; } },
    quadro(dt) { for (let i = 0; i < n; i++) { if (vida[i] <= 0) continue; vida[i] = Math.max(0, vida[i] - dt / 2.6); vel[i].y -= dt * 1.1; vel[i].multiplyScalar(1 - dt * 1.4); pos[i * 3] += vel[i].x * dt; pos[i * 3 + 1] += vel[i].y * dt; pos[i * 3 + 2] += vel[i].z * dt; } g.attributes.position.needsUpdate = g.attributes.aVida.needsUpdate = true; } };
  return m;
}
