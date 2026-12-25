// Pessoas: 5 corpos (homem, barrigudo, mulher, criança, tia) feitos do MakeHuman (CC0; ferramentas/tsunami-bc/gente), cada um com 13 ossos.
// Os ossos de todos vão numa textura só, e a placa de vídeo dobra os corpos. Camiseta, bermuda, cabelo e chapéu são peças soltas que vestem o mesmo corpo;
// biquíni, sunga e estampas são pintados no sombreador, pela posição do ponto no corpo em repouso.
import { extras } from './tia.js';
export const O = { bacia: 0, tronco: 1, cabeca: 2, bracoE: 3, anteE: 4, bracoD: 5, anteD: 6, coxaE: 7, canelaE: 8, peE: 9, coxaD: 10, canelaD: 11, peD: 12 };
const PAI = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 8, 0, 10, 11], A = Math.PI / 6, NC = 45;        // A = braços abertos 30° no repouso
const PRE = [0, 0, 0, A, A, -A, -A, 0, 0, 0, 0, 0, 0], CONJ = [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0];
// medidas do corpo de referência, usadas para pintar: chão, tornozelo, joelho, quadril, cintura, ombro, pescoço, topo
const REF = [0, .085, .50, .92, 1.03, 1.395, 1.47, 1.73];
let DADOS;
export async function carregaGente(anis = 4) {
  if (DADOS) return DADOS; const u = n => new URL(n, import.meta.url), r = await fetch(u('./gente.bin')); if (!r.ok) throw new Error('gente ' + r.status); const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const tex = async (f, srgb) => { const i = new Image(); i.src = u(f); await i.decode(); const t = new THREE.Texture(i); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = anis; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
  const T = Object.keys(cab.tipos), I = await Promise.all([...T.map(t => tex(`./pele-${t}.webp`, true)), tex('./cabelos.webp', false)]); return DADOS = { cab, buf, o: 4 + n, peles: Object.fromEntries(T.map((t, i) => [t, I[i]])), cabelos: I[T.length] };
}
function peca(D, p, tp, vaza) {          // lê uma peça do arquivo e calcula a posição de referência de cada ponto
  const at = (C, o, n) => new C(D.buf, D.o + o, n), q = at(Int16Array, p.P, p.n * 4), P = new Float32Array(p.n * 3), re = new Float32Array(p.n * 3), J = tp.juntas, Y = [0, J[9][1], J[8][1], J[7][1], J[1][1], J[3][1], J[2][1], tp.topo], kx = .175 / Math.abs(J[3][0]), kz = 1 / tp.kb;
  for (let i = 0; i < p.n; i++) { const x = q[i * 4] / 14000, y = q[i * 4 + 1] / 14000, z = q[i * 4 + 2] / 14000; P.set([x, y, z], i * 3); let k = 0; while (k < 6 && y > Y[k + 1]) k++; re.set([x * kx, REF[k] + (y - Y[k]) / (Y[k + 1] - Y[k]) * (REF[k + 1] - REF[k]), z * kz], i * 3); }
  const w = at(Uint8Array, p.W, p.n * 4), os = new Float32Array(p.n * 4); for (let i = 0; i < p.n * 4; i++) os[i] = i % 4 === 2 ? w[i] / 255 : w[i];          // o quarto número leva o código da peça e, na parte quebrada, a sombra de contato
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const n4 = at(Int8Array, p.N, p.n * 4), nm = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) { for (let k = 0; k < 3; k++) nm[i * 3 + k] = n4[i * 4 + k] / 127; os[i * 4 + 3] += .4 * (1 - n4[i * 4 + 3] / 127); } g.setAttribute('normal', new THREE.BufferAttribute(nm, 3)); g.setAttribute('uv', new THREE.BufferAttribute(at(Uint16Array, p.U, p.n * 2), 2, true)); g.setAttribute('osso', new THREE.BufferAttribute(os, 4)); g.setAttribute('rep', new THREE.BufferAttribute(re, 3));
  if (p.B !== undefined) g.setAttribute('labio', new THREE.BufferAttribute(at(Int8Array, p.B, p.n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(at(Uint16Array, p.I, p.i), 1)); return g;
}
function bacia(tp, leve) {          // saia do avental, rodilha, bacia e cocadas da tia, ajustadas ao corpo dela
  const L = extras(leve), n = L.reduce((s, o) => s + o.p.length / 3, 0), P = new Float32Array(n * 3), re = new Float32Array(n * 3), N = new Float32Array(n * 3), os = new Float32Array(n * 4), I = []; let b = 0;
  for (const o of L) { const m = o.p.length / 3; for (let i = 0; i < m; i++) { const c = o.os[i * 4 + 3], s = c < 2.5, x = o.p[i * 3], y = o.p[i * 3 + 1], z = o.p[i * 3 + 2], k = b + i; re.set([x, y, z], k * 3); P.set(s ? [x * tp.saia[0], y + tp.saia[1], z * tp.saia[2] + tp.saia[3]] : [x, y + tp.sobe, z + tp.dz], k * 3); N.set([o.n[i * 3], o.n[i * 3 + 1], o.n[i * 3 + 2]], k * 3); } os.set(o.os, b * 4); for (const i of o.I) I.push(i + b); b += m; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setAttribute('osso', new THREE.BufferAttribute(os, 4)); g.setAttribute('rep', new THREE.BufferAttribute(re, 3)); g.setIndex(I); return g;
}
const VERT = `attribute float aId;attribute vec4 osso,labio;attribute vec3 rep;uniform highp sampler2D uOs;
mat4 oss(float b){ivec2 p=ivec2(int(b+.5)*3,int(aId+.5));vec4 x=texelFetch(uOs,p,0),y=texelFetch(uOs,p+ivec2(1,0),0),z=texelFetch(uOs,p+ivec2(2,0),0);return mat4(x.x,y.x,z.x,0.,x.y,y.y,z.y,0.,x.z,y.z,z.z,0.,x.w,y.w,z.w,1.);}
mat4 dobra(){return oss(osso.x)*(1.-osso.z)+oss(osso.y)*osso.z;}
vec3 solto(){int r=int(aId+.5);vec3 q=position+labio.xyz*.05*texelFetch(uOs,ivec2(43,r),0).x;float a=step(2.5,osso.x)*step(osso.x,6.5),nuu=texelFetch(uOs,ivec2(41,r),0).a,eu=step(.9,nuu)*step(nuu,1.1);
if(osso.w<.45){float topo=texelFetch(uOs,ivec2(39,r),0).a,baixo=texelFetch(uOs,ivec2(40,r),0).a,cab=texelFetch(uOs,ivec2(42,r),0).a,m=0.;          // o corpo encolhe um pouco por baixo da roupa e do cabelo
  if(cab>.5)m=smoothstep(1.60,1.66,rep.y+max(rep.z,-.2)*.9)*.013;
  if(topo>.5&&topo<2.5||topo>4.5)m=max(m,(1.-a*.6)*smoothstep(topo>4.5?1.17:.95,topo>4.5?1.20:1.0,rep.y)*smoothstep(1.44,1.38,rep.y)*step(abs(rep.x),.27)*.016);
  if(eu>.5&&a>.5&&topo>.5)m+=.018*smoothstep(1.16,1.22,rep.y)*smoothstep(1.46,1.42,rep.y);if(baixo<.5&&a<.5)m=max(m,smoothstep(.72,.80,rep.y)*smoothstep(1.0,.95,rep.y)*.012);q-=normal*m;}
else if(osso.w<1.45||osso.w>11.9)q+=normal*.003;else if(osso.w>7.9&&osso.w<8.5){float an=atan(rep.z,rep.x);q+=normal*(smoothstep(1.28,1.0,rep.y)*(.011+.008*sin(an*5.+rep.y*7.))*(1.-a)-.014*smoothstep(1.28,1.36,rep.y)*smoothstep(.13,.18,abs(rep.x))-eu*.016*smoothstep(.12,.18,abs(rep.x)));}else if(osso.w>8.9&&osso.w<9.5)q+=normal*smoothstep(.80,.55,rep.y)*(.008+.006*sin(atan(rep.z,abs(rep.x)-.1)*4.+rep.y*9.));if(osso.w<.45){float nu=texelFetch(uOs,ivec2(41,r),0).a;if(nu>.42&&nu<.5&&a<.5){if(rep.y<.085)q-=normal*.010;else q+=normal*(.010+.026*smoothstep(.90,.74,rep.y)*smoothstep(.07,.13,rep.y)+.003*sin(rep.y*52.))*smoothstep(.93,.84,rep.y);}if(nu>.9&&nu<1.1&&rep.y<.035)q+=normal*vec3(.010,.004,.010);if(nu>15.){if(nu>25.){if(rep.y<.085)q+=normal*.016;}else if(rep.y>.07&&a<.5)q+=normal*(.020+.010*smoothstep(.45,.10,rep.y)+.004*sin(rep.y*48.))*smoothstep(.93,.84,rep.y);}}return q;}`;
const FRAG = `#include <common>
varying vec3 vR;varying vec4 vX;varying vec2 vU;flat varying vec4 c0,c1,c2,c3,c4;uniform sampler2D uTex;uniform vec3 uPele;float vCab;
float bw(float a){return step(vCab,a+.5)*step(a-.5,vCab);}
float rnd(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
vec3 tiaPeca(vec3 p){vec3 b;                  // avental solto, bacia, rodilha e cocadas
  if(vCab<2.5){float d=smoothstep(.95,.56,p.y);b=vec3(.90,.90,.87)*(1.-.10*d*(.5+.5*sin(atan(p.z,p.x)*9.+1.5)));if(p.z<0.){vec2 q=abs(p.xy-vec2(.115,.80))-vec2(.052,.062);float e=max(q.x,q.y);if(abs(e)<.0035||e<0.&&q.y>-.012&&p.y>.80)b*=.80;if(abs(p.x-.014)<.002)b*=.84;if(length(vec2(p.x,mod(p.y,.1)-.05))<.0065)b=vec3(.62,.62,.60);}if(p.y<.568)b*=.86;}
  else if(vCab<3.5)b=p.y>1.895?vec3(.86,.89,.90):vec3(.78,.82,.83)*(.95+.05*sin(p.y*160.));
  else if(vCab>6.5)b=vec3(.035)*(1.+.6*step(0.,sin(atan(p.z,p.x)*24.+p.y*160.)));
  else b=(vCab<4.5?vec3(.93,.88,.76):vCab<5.5?vec3(.36,.17,.055):vec3(.90,.47,.44))*(.80+.34*sin(p.x*520.+sin(p.z*410.)*2.)*sin(p.z*470.+p.y*380.));
  return b;}

vec3 estampa(vec3 k,vec3 p,float t){          // bermudas e camisetas: listras, flores, faixa
  if(t<.5)return k;if(t<1.5)return mix(k,k*.45+.02,step(.5,fract(p.y*11.)));
  if(t<2.5){vec2 q=vec2(atan(p.z,p.x)*2.6+floor(p.y*9.)*.5,p.y*9.),f=fract(q)-.5;float a=atan(f.y,f.x),r=length(f);return mix(k,mix(vec3(.92,.90,.82),k*.35,step(r,.09)),step(r,.30+.10*cos(a*5.+floor(q.y)*2.)));}
  if(t<3.5)return mix(k,vec3(.9),step(abs(p.y-1.23),.035)+step(abs(p.y-.72),.03));
  return mix(k,k*.5,step(.5,fract(p.y*16.))*.6+step(.5,fract(atan(p.z,p.x)*4.))*.4);}
// dobras do pano: vincos compridos e tortos, que puxam da axila e do quadril
float rv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
float dobraP(vec3 p){float l=0.,ax=abs(p.x);vec2 q=vec2(p.x*7.+p.z*8.,p.y*7.);q+=(rv(q*.9+3.)-.5)*1.5;float a=1.-abs(rv(vec2(q.x*.9+q.y*1.5,q.y*.9-q.x*1.1)*1.25+l)*2.-1.),b=1.-abs(rv(vec2(q.x*2.1-q.y*1.3,q.y*2.+q.x)*1.1+l+9.)*2.-1.);float f=p.y>.96?smoothstep(1.42,1.22,p.y)*.75+.25+smoothstep(.12,.2,ax)*.3:.8;return ((a*a*1.1+b*b*.55)-.55)*f;}
vec3 tecido(vec3 k,vec3 p){float d=dobraP(p);return k*(.86+.20*smoothstep(-.35,.75,d))*(.97+.06*sin(p.y*900.)*sin((p.x+p.z)*900.)*smoothstep(4.,1.5,length(vViewPosition)));}
// letras de 3 x 5 quadradinhos: BRASIL
float letra(vec2 q){if(q.x<0.||q.x>=6.||q.y<0.||q.y>=1.)return 0.;int g[6]=int[6](31471,27565,11245,31183,29847,18727);int n=int(q.x);vec2 f=vec2(fract(q.x)*4.,(1.-q.y)*5.);if(f.x>=3.)return 0.;int b=14-(int(f.y)*3+int(f.x));return float((g[n]>>b)&1);}
vec3 camisa(vec3 p,float ax){vec3 k=estampa(c1.rgb,p,c4.y);
  if(c2.a>15.&&c2.a<17.&&(abs(p.y-1.16)<.022||abs(p.y-1.08)<.022))k=vec3(.86,.88,.78);          // faixas refletivas do varredor
  if(c2.a>18.&&c2.a<25.&&vX.y<.5&&p.z<0.){vec3 am=vec3(.98,.78,.05);k=mix(k,am,letra(vec2((.112-p.x)/.0385,(p.y-1.235)/.062)));if(abs(p.x)<.108&&(abs(p.y-1.215)<.004||abs(p.y-1.315)<.004))k=am;}
  if(c2.a>5.&&c2.a<15.){float at=step(0.,p.z),es=mix(.62,1.,at);vec2 q=vec2(p.x*(at*2.-1.),p.y-mix(1.29,1.25,at))/es;k=c1.rgb;if(p.y>1.415)k=c2.rgb*vec3(.1,2.2,.5);bool um=abs(q.x+.052)<.013&&abs(q.y)<.078||abs(q.x+.066)<.012&&abs(q.y-.055)<.013;vec2 z=abs(q-vec2(.028,0.));bool ze=z.x<.038&&z.y<.078&&!(z.x<.014&&z.y<.052);if((um||ze)&&vX.y<.5)k=vec3(.01,.16,.07);}
  if(c2.a>1.5&&c2.a<5.&&vX.y<.5){float gola=p.y-1.265-ax*1.55;if(p.z>0.)gola=p.y-1.40;if(gola<0.&&ax<mix(.30,.158,smoothstep(1.06,1.20,p.y))-max(p.y-1.30,0.)*.18){k=vec3(.90,.90,.87);if(p.z<0.){if(abs(p.x-.014)<.002)k*=.84;if(length(vec2(p.x,mod(p.y,.1)-.05))<.0065)k=vec3(.62,.62,.60);}if(gola>-.010)k*=.86;}}
  return k;}
vec3 vs;
void veste(){vs=vec3(0.);vCab=floor(vX.x+.5);vec3 p=vR;float ax=abs(p.x),br=vX.y,topo=c0.a,baixo=c1.a;
  if(vCab<.5||bw(11.)>.5){vec3 t=texture2D(uTex,vU).rgb;if(vCab>10.){vs=t*1.25;return;}
    vec3 k=t/uPele*c0.rgb;k=mix(k,t*.8,.12);if(c3.a>.5&&p.y>1.5)k=mix(k,c3.rgb*.45,smoothstep(1.60,1.65,p.y+max(p.z,-.2)*.9));
    if(br<.5){
      if(topo>.5&&topo<2.5&&p.y>.96&&p.y<1.40&&ax<.13)k=c1.rgb*.8;
      if(topo>2.5&&topo<3.5){float c=1.262-p.y;if(p.z<0.?(abs(c)<.055&&ax>.012&&p.y<1.335-ax*.35):abs(c+.01)<.013)k=estampa(c1.rgb,p,c4.y);if(p.z<0.&&abs(c)<.012)k=c1.rgb;if(p.y>1.28&&p.y<1.46&&abs(ax-.082-(p.z<0.?0.:.0))<.007)k=c1.rgb;}
      if(topo>3.5&&topo<4.5&&p.y>.86+ax*.45&&p.y<(p.z<0.?1.335-ax*.2:1.23))k=estampa(c1.rgb,p,c4.y);if(topo>3.5&&topo<4.5&&p.y>1.2&&p.y<1.46&&abs(ax-.085)<.012)k=c1.rgb;
      if(topo>4.5&&p.y>1.19&&p.y<1.38&&ax<.13)k=c1.rgb*.8;
      if(p.y<.99&&p.y>(p.z<0.?.80:.795)+ax*.62)k=baixo>.5?(topo>3.5&&topo<4.5?estampa(c1.rgb,p,c4.y):estampa(c2.rgb,p,c4.y)):c2.rgb*.8;
      if(c2.a>1.5&&c2.a<5.){if(p.y<.99&&p.y>.27)k=vec3(.035,.045,.075);if(p.y<.10&&p.z<-.045&&p.y>.035&&abs(abs(p.x)-.112)<.045&&abs(p.z+.085)<.014)k=vec3(.05,.16,.42);}}
    if(c2.a>.2&&c2.a<.5&&p.y>1.47&&p.z<0.){          // rosto marcado de sol: barba grisalha rala, sulcos da boca, pés de galinha e bochecha funda
      float n=rnd(floor(p.xy*1100.)),b=smoothstep(1.562,1.545,p.y+ax*-.30)*smoothstep(1.475,1.495,p.y)*smoothstep(.02,-.02,p.z);if(ax<.027&&abs(p.y-1.525)<.0095)b=0.;k=mix(k,vec3(.40,.38,.36)*(.6+.6*n),b*.30);
      float s1=abs(ax-(.019+(1.578-p.y)*.34));k*=1.-.34*smoothstep(.0040,.0,s1)*smoothstep(1.528,1.538,p.y)*smoothstep(1.582,1.574,p.y);
      for(int i=0;i<3;i++){float y0=1.614+(float(i)-1.)*.0065*(1.+(ax-.045)*22.);k*=1.-.34*smoothstep(.0014,.0,abs(p.y-y0))*smoothstep(.044,.050,ax)*smoothstep(.070,.058,ax);}
      k*=1.-.28*smoothstep(.0026,.0,abs(p.y-1.599+abs(ax-.031)*-.35))*smoothstep(.016,.022,ax)*smoothstep(.048,.040,ax);k*=1.-.20*smoothstep(.018,.0,length(vec2((ax-.047)*.9,p.y-1.556)));}
    if(c2.a>.42&&c2.a<.5){if(p.y>1.47&&p.z<.01){float n=rnd(floor(p.xy*900.)),b=smoothstep(1.566,1.548,p.y-ax*.42)*smoothstep(1.475,1.492,p.y);if(ax<.025&&abs(p.y-1.527)<.0085)b=0.;k=mix(k,vec3(.20,.185,.175)*(.55+.9*n),b*.62);}          // homem da live: barba por fazer, calça e tênis pretos
      if(br<.5&&p.y<.99){k=c2.rgb*(.9+.12*sin(p.y*90.+sin(ax*60.)));if(p.y<.085)k=p.y<.020?vec3(.62):vec3(.018);}}
    if(c2.a>15.&&c2.a<25.){if(br<.5&&p.y<.99&&p.y>.06)k=c2.rgb*(.92+.08*sin(p.y*90.+sin(ax*60.)));}          // calça comprida
    if(c2.a>25.){vec2 q=vec2(p.x*46.+.5*floor(p.y*46.),p.y*46.),f=fract(q)-.5;k=c1.rgb*mix(1.,.55,step(length(f),.24)*step(.5,fract(ax*7.+p.y*2.)));          // macacão de ET, short de bolinhas, meia e tênis
      if(p.y>1.02&&p.y<1.05&&br<.5)k=c1.rgb*.45;if(br<.5&&p.y>.64&&p.y<1.0){vec2 g=vec2((p.z<0.?p.x:p.x+.5)*17.+.5*floor(p.y*17.),p.y*17.),h=fract(g)-.5;k=mix(vec3(.012),c1.rgb*1.1,step(length(h),.27));if(p.y>.975)k=vec3(.02);}
      if(p.y<.25&&p.y>.075){vec2 h=fract(vec2(atan(p.z,ax-.1)*2.2,p.y*20.))-.5;k=mix(vec3(.012),c1.rgb,step(length(h),.26));}if(p.y<=.075)k=p.y<.016?vec3(.85):c2.rgb;}
    if(c2.a<1.5&&c2.a>.5&&br<.5){if(p.y<.020)k=vec3(.022);else{float fx=abs(ax-.112);if(p.y>.03&&p.y<.10&&p.z<-.03&&abs(fx-(p.z+.16)*.36)<.009)k=vec3(.03);}}{vs=k;return;}}
  if(vCab<1.5){vec4 t=texture2D(uTex,vU);if(t.a<.30)discard;{vs=c3.rgb*(.25+1.75*t.r);return;}}
  if(bw(12.)>.5){vs=c3.rgb*(.85+.35*sin(atan(p.z,p.x)*34.+p.y*9.)*sin(p.y*30.+p.x*50.));return;}
  if(bw(10.)>.5){vs=vec3(.80,.62,.34)*(.75+.25*step(.5,fract(p.y*95.+.5*step(.5,fract(atan(p.x,p.z)*16.)))))*(p.y>1.64&&p.y<1.672?.3:1.);return;}
  if(bw(8.)>.5){if(topo>1.5&&topo<2.5){if(br>.30)discard;}{vs=tecido(camisa(p,ax),p);return;}}
  if(bw(9.)>.5){if(c2.a>.42&&c2.a<.5&&p.y<.74)discard;vec3 k=estampa(c2.rgb,p,c4.z);if(p.y>.975)k*=.82;if(p.z<0.&&p.y>.90&&p.y<.99&&abs(ax-.012-(.99-p.y)*.12)<.0035&&!(c2.a>.42&&c2.a<.5))k=vec3(.88);{vs=tecido(k,p);return;}}
  {vs=tiaPeca(p);return;}}
float prega(vec3 p){return .0080*dobraP(p)+.4*(.0035*sin(p.y*34.+sin(p.x*23.+p.z*9.)*2.2)*smoothstep(1.30,1.0,p.y)*step(.90,p.y)+.004*sin(atan(p.z,abs(p.x)-.1)*7.+p.y*13.)*step(p.y,.90)+.003*sin((abs(p.x)*.8+p.y)*70.)*smoothstep(.10,.17,abs(p.x)));}`;
export class Povo {
  constructor(cena, n, Q) {
    const D = DADOS; this.n = n; this.dados = new Float32Array(NC * 4 * n); this.rou = Array.from({ length: n }, () => ({})); this.tex = new THREE.DataTexture(this.dados, NC, n, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true; const u = { value: this.tex };
    const material = (tex, pele, duplo) => { const m = new THREE.MeshStandardMaterial({ roughness: .62, envMapIntensity: .9, side: duplo ? THREE.DoubleSide : THREE.FrontSide }); m.onBeforeCompile = s => { s.uniforms.uOs = u; s.uniforms.uTex = { value: tex }; s.uniforms.uPele = { value: new THREE.Vector3(...pele) };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT + 'varying vec3 vR;varying vec4 vX;varying vec2 vU;flat varying vec4 c0,c1,c2,c3,c4;').replace('#include <beginnormal_vertex>', 'mat4 sk=dobra();vec3 objectNormal=mat3(sk)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(sk*vec4(solto(),1.)).xyz;vR=rep;vU=uv;{float a=step(2.5,osso.x)*step(osso.x,6.5),b=step(2.5,osso.y)*step(osso.y,6.5);float cd=floor(osso.w+.05);vX=vec4(cd,mix(a,b,osso.z),1.-(osso.w-cd)*2.5,0.);int r=int(aId+.5);c0=texelFetch(uOs,ivec2(39,r),0);c1=texelFetch(uOs,ivec2(40,r),0);c2=texelFetch(uOs,ivec2(41,r),0);c3=texelFetch(uOs,ivec2(42,r),0);c4=texelFetch(uOs,ivec2(43,r),0);}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', FRAG).replace('#include <map_fragment>', 'veste();diffuseColor.rgb=vs*mix(1.,vX.z,.7);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(bw(8.)+bw(9.)+bw(10.)>.5)roughnessFactor=.93;if(bw(3.)>.5)roughnessFactor=.28;if(bw(11.)>.5)roughnessFactor=.14;if(bw(1.)>.5)roughnessFactor=.5;').replace('#include <normal_fragment_maps>', 'if(bw(8.)+bw(9.)>.5){float h=prega(vR);vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition),r1=cross(b,normal),r2=cross(normal,a);float d=dot(a,r1);vec3 g=sign(d)*((prega(vR+dFdx(vR))-h)*r1+(prega(vR+dFdy(vR))-h)*r2);normal=normalize(abs(d)*normal+g*1.1);}'); }; return m; };
    const prof = duplo => { const m = new THREE.MeshDepthMaterial({ side: duplo ? THREE.DoubleSide : THREE.FrontSide }); m.onBeforeCompile = s => { s.uniforms.uOs = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', 'vec3 transformed=(dobra()*vec4(solto(),1.)).xyz;'); }; return m; }, pf = prof(false), pd = prof(true);
    const pano = material(D.cabelos, [1, 1, 1], true); this.lotes = []; this.tipos = {}; const NIV = Q.movel ? [1, 2] : [0, 2];
    const lote = (g, mat, sombra = true) => { const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); const id = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); id.setUsage(THREE.DynamicDrawUsage); ig.setAttribute('aId', id); ig.instanceCount = 0; const m = new THREE.Mesh(ig, mat); m.customDepthMaterial = mat === pano ? pd : pf; m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = true; m.matrixAutoUpdate = false; cena.add(m); const l = { m, id, c: 0 }; this.lotes.push(l); return l; };
    for (const t in D.cab.tipos) { const d = D.cab.tipos[t], tp = this.tipos[t] = { juntas: d.juntas, topo: d.topo, kb: d.juntas[7][1] / .92, maoP: d.mao }, pele = material(D.peles[t], d.pele, false), par = (l, mat) => l && NIV.map(q => lote(peca(D, l[q], tp), mat));
      tp.corpo = par(d.corpo, pele); tp.camisa = par(d.camisa, pano); tp.calca = par(d.calca, pano); tp.top = par(d.top, pano); tp.cab = Object.keys(d.cab).map(c => d.cab[c].map(p => lote(peca(D, p, tp), pano))); if (d.chapeu) { const l = lote(peca(D, d.chapeu, tp), pano); tp.chapeu = [l, l]; }
      if (t === 'tia') { const J = d.juntas; Object.assign(tp, { sobe: d.topo - 1.738, dz: J[2][2] - .035, saia: [1.0, J[7][1] - .90, 1.06, .012] }); tp.extra = [bacia(tp, false), bacia(tp, true)].map(g => lote(g, pano)); } }
    this.M = Array.from({ length: 13 }, () => new Float64Array(12));
  }
  // topo: 0 sem, 1 camiseta, 2 regata, 3 biquíni, 4 maiô, 5 camiseta curta; baixo: 0 bermuda, 1 sunga ou biquíni; cab: corte; chapeu; est e estB: estampas
  veste(i, r) { const D = this.dados, o = (i * NC + 39) * 4, c = new THREE.Color(), p = (k, cor, a) => { c.set(cor); D[o + k * 4] = c.r; D[o + k * 4 + 1] = c.g; D[o + k * 4 + 2] = c.b; D[o + k * 4 + 3] = a; }; p(0, r.pele, r.topo); p(1, r.corTopo, r.baixo); p(2, r.corBaixo, r.num || 0); p(3, r.cabelo, r.chapeu || r.cab < 0 ? 0 : 1); D[o + 17] = r.est || 0; D[o + 18] = r.estB || 0; this.rou[i] = { camisa: r.topo === 1 || r.topo === 2, top: r.topo === 5, calca: r.baixo === 0, cab: r.cab ?? i, chapeu: !!r.chapeu }; }
  // P = ângulos (13 x 3) + [39] altura, [40] recuo, [41] boca; R = {x,y,z,yaw,esc}
  posa(i, tipo, P, R) {
    const J = this.tipos[tipo].juntas, kb = this.tipos[tipo].kb * R.esc, M = this.M, D = this.dados, cy = Math.cos(R.yaw), sy = Math.sin(R.yaw), e = R.esc;
    for (let b = 0; b < 13; b++) {
      const j = J[b], x = P[b * 3], y = P[b * 3 + 1], z = P[b * 3 + 2], cx = Math.cos(x), sx = Math.sin(x), c2 = Math.cos(y), s2 = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
      // R = Rx * Rz * Ry
      let r0 = cz * c2, r1 = -sz, r2 = cz * s2, r3 = cx * sz * c2 + sx * s2, r4 = cx * cz, r5 = cx * sz * s2 - sx * c2, r6 = sx * sz * c2 - cx * s2, r7 = sx * cz, r8 = sx * sz * s2 + cx * c2;
      const pr = PRE[b]; if (pr) { const c = Math.cos(pr), s = Math.sin(pr); let a = r0, q = r1; r0 = a * c + q * s; r1 = -a * s + q * c; a = r3; q = r4; r3 = a * c + q * s; r4 = -a * s + q * c; a = r6; q = r7; r6 = a * c + q * s; r7 = -a * s + q * c; if (CONJ[b]) { let u0 = r0, u1 = r1, u2 = r2; r0 = c * u0 + s * r3; r1 = c * u1 + s * r4; r2 = c * u2 + s * r5; r3 = -s * u0 + c * r3; r4 = -s * u1 + c * r4; r5 = -s * u2 + c * r5; } }
      const tx = j[0] - (r0 * j[0] + r1 * j[1] + r2 * j[2]), ty = j[1] - (r3 * j[0] + r4 * j[1] + r5 * j[2]), tz = j[2] - (r6 * j[0] + r7 * j[1] + r8 * j[2]), m = M[b]; let a0, a1, a2, a3, a4, a5, a6, a7, a8, b0, b1, b2;
      if (b === 0) { a0 = cy * e; a1 = 0; a2 = sy * e; a3 = 0; a4 = e; a5 = 0; a6 = -sy * e; a7 = 0; a8 = cy * e; const dz = P[40] * kb; b0 = R.x + sy * dz; b1 = R.y + P[39] * kb; b2 = R.z + cy * dz; } else { const p = M[PAI[b]]; a0 = p[0]; a1 = p[1]; a2 = p[2]; b0 = p[3]; a3 = p[4]; a4 = p[5]; a5 = p[6]; b1 = p[7]; a6 = p[8]; a7 = p[9]; a8 = p[10]; b2 = p[11]; }
      m[0] = a0 * r0 + a1 * r3 + a2 * r6; m[1] = a0 * r1 + a1 * r4 + a2 * r7; m[2] = a0 * r2 + a1 * r5 + a2 * r8; m[3] = a0 * tx + a1 * ty + a2 * tz + b0; m[4] = a3 * r0 + a4 * r3 + a5 * r6; m[5] = a3 * r1 + a4 * r4 + a5 * r7; m[6] = a3 * r2 + a4 * r5 + a5 * r8; m[7] = a3 * tx + a4 * ty + a5 * tz + b1; m[8] = a6 * r0 + a7 * r3 + a8 * r6; m[9] = a6 * r1 + a7 * r4 + a8 * r7; m[10] = a6 * r2 + a7 * r5 + a8 * r8; m[11] = a6 * tx + a7 * ty + a8 * tz + b2;
      D.set(m, (i * NC + b * 3) * 4);
    }
    D[(i * NC + 43) * 4] = P[41];
  }
  mao(tipo, lado, out) { const [a, y, z] = this.tipos[tipo].maoP, m = this.M[lado < 0 ? 4 : 6], x = lado * a; out.x = m[0] * x + m[1] * y + m[2] * z + m[3]; out.y = m[4] * x + m[5] * y + m[6] * z + m[7]; out.z = m[8] * x + m[9] * y + m[10] * z + m[11]; return out; }
  // encosta o corpo no chão: o ponto mais baixo (juntas, mãos, pés, cabeça, costas e quadril) fica na altura dada. Devolve quanto subir ou descer.
  assenta(tipo, e, chao) { const tp = this.tipos[tipo], J = tp.juntas, M = this.M; let m = 1e9; const v = (b, x, y, z, r) => { const q = M[b]; m = Math.min(m, q[4] * x + q[5] * y + q[6] * z + q[7] - r * e); }, k = tp.kb; for (const b of [3, 5]) v(b, ...J[b], .055); for (const b of [4, 6]) v(b, ...J[b], .04); for (const l of [-1, 1]) { v(l < 0 ? 4 : 6, l * tp.maoP[0], tp.maoP[1], tp.maoP[2], .035); v(0, l * .10 * k, J[7][1], .05, .10); v(1, l * .09 * k, J[2][1] - .14, .02, .10); } for (const b of [8, 11]) v(b, ...J[b], .055); for (const b of [9, 12]) { v(b, J[b][0], .03, .06, .03); v(b, J[b][0], .03, -.17 * k, .025); } v(2, 0, tp.topo - .10, 0, .10); return chao - m; }
  comeca() { for (const l of this.lotes) l.c = 0; }
  mostra(i, tipo, perto) { const T = this.tipos[tipo], r = this.rou[i], k = perto ? 0 : 1, poe = L => { if (L) { const l = L[k]; l.id.array[l.c++] = i; } }; poe(T.corpo); if (r.camisa) poe(T.camisa); if (r.top) poe(T.top || T.camisa); if (r.calca) poe(T.calca); if (r.chapeu && T.chapeu) poe(T.chapeu); else if (r.cab >= 0) poe(T.cab[r.cab % T.cab.length]); poe(T.extra); }
  termina() { this.tex.needsUpdate = true; for (const l of this.lotes) { l.m.geometry.instanceCount = l.c; l.m.visible = l.c > 0; l.id.needsUpdate = true; } }
}
