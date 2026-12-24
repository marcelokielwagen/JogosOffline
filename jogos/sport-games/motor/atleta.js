// Atleta 3D: malha orgânica com esqueleto, roupa, rosto e cabelo; postura por direções e mistura suave entre movimentos.
//   const a = new Atleta({ sexo:'ele', roupa:['regata','short','tenis','joelheira'], cabelo:'curto', cores:{...}, numero:7, leve:false });
//   cena.add(a.raiz); a.ir('correr'); a.olhar = new THREE.Vector3(); a.atualiza(dt)
// Olha para +Z; a esquerda dele é +X. Posturas: direções dos braços no espaço do peito, das pernas no espaço do corpo.
import { OSSOS, PAI, BASE, ESCALA, INDICE, DADOS } from '../modelos/atleta.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), N = OSSOS.length, O = Object.fromEntries(OSSOS.map((n, i) => [n, i]));
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;

// ---------- malha ----------
let buf = null; const geos = new Map();
const dados = () => { if (!buf) { const s = atob(DADOS), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); buf = u.buffer; } return buf; };
const PARTE = { corpo: 0, camisa: 1, regata: 1, moletom: 1, short: 2, calca: 2, tenis: 3, curto: 4, espetado: 4, longo: 4, rabo: 4, joelheira: 5, bone: 6, capacete: 6 };
const DA = [Math.cos(.5585), -Math.sin(.5585)];
function geometria(sexo, pecas, lod) {
  const chave = [lod, sexo, ...pecas].join('|'); if (geos.has(chave)) return geos.get(chave);
  const b = dados(), L = ['corpo', ...pecas].map(n => [n, INDICE[`${lod}.${sexo}.${n}`] || INDICE[`${lod}.ele.${n}`]]).filter(p => p[1]);
  const n = L.reduce((a, p) => a + p[1].n, 0), pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), pa = new Float32Array(n), ind = []; let v = 0;
  const blusa = pecas.find(p => PARTE[p] === 1), baixo = pecas.find(p => PARTE[p] === 2), om = BASE[sexo][O.bracoE][0];
  for (const [nome, I] of L) {
    const P = new Int16Array(b, I.p, I.n * 4), T = new Uint16Array(b, I.i, I.t), esc = new Uint8Array(I.n);
    nor.set(new Int8Array(b, I.o, I.n * 4), v * 4); si.set(new Uint8Array(b, I.si, I.n * 4), v * 4); sw.set(new Uint8Array(b, I.sw, I.n * 4), v * 4);
    for (let i = 0; i < I.n; i++) {
      const x = P[i * 4] * ESCALA, y = P[i * 4 + 1] * ESCALA; pos[(v + i) * 3] = x; pos[(v + i) * 3 + 1] = y; pos[(v + i) * 3 + 2] = P[i * 4 + 2] * ESCALA; pa[v + i] = PARTE[nome];
      if (nome === 'corpo') { // pele que fica sempre escondida debaixo da roupa não é desenhada
        const ax = Math.abs(x), t = (ax - om) * DA[0] + (y - 1.43) * DA[1];
        if (blusa && y > .97 && y < 1.40 && (ax < .13 || (t > -.1 && t < (blusa === 'moletom' ? .46 : blusa === 'camisa' ? .12 : -.03)))) esc[i] = 1;
        if (baixo && y < .97 && y > (baixo === 'calca' ? .16 : sexo === 'ela' ? .76 : .70) && ax < .3) esc[i] = 1;
        if (pecas.includes('tenis') && y < .075) esc[i] = 1;
      }
    }
    for (let i = 0; i < I.t; i += 3) if (!(esc[T[i]] && esc[T[i + 1]] && esc[T[i + 2]])) ind.push(T[i] + v, T[i + 1] + v, T[i + 2] + v);
    v += I.n;
  }
  const g = new THREE.BufferGeometry(), at = (k, a, t, q) => g.setAttribute(k, new THREE.BufferAttribute(a, t, q));
  at('position', pos, 3); at('normal', nor, 4, true); at('skinIndex', si, 4); at('skinWeight', sw, 4, true); at('parte', pa, 1); g.setIndex(ind);
  g.boundingSphere = new THREE.Sphere(V(0, .95, 0), 1.6); geos.set(chave, g); return g;
}

// ---------- número da camisa ----------
const nums = new Map();
function texNumero(n, nome = '') {
  const k = n + '|' + nome; if (nums.has(k)) return nums.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
  if (nome) { g.font = '800 34px system-ui,sans-serif'; g.fillText(nome, 128, 34, 230); }
  if (n !== '') { g.font = '900 178px system-ui,sans-serif'; g.fillText(n, 128, 152); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; nums.set(k, t); return t;
}

// ---------- material: pele, rosto, tecido e cabelo desenhados no próprio sombreador (nítido em qualquer distância) ----------
const CORES = { pele: '#d99a72', cabelo: '#3a2114', olho: '#4a6a3a', camisa: '#e5322d', detalhe: '#ffffff', short: '#1c2f6e', tenis: '#ffffff', sola: '#f2f2f2', meia: '#ffffff', joelheira: '#16181d', chapeu: '#ffd23a', numero: '#ffffff', macacao: '#14181f' };
const GLSL = `#include <common>
varying float vPa;varying vec3 vB;varying vec3 vBN;uniform sampler2D uNum;uniform float uPisca,uMac,uMeia,uTemCab,uLabio,uOm,uManga,uBarra;uniform vec3 uBrilho;
${Object.keys(CORES).map(k => 'uniform vec3 c_' + k + ';').join('')}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bd(float e,float d){float w=fwidth(d)*.75+1e-5;return 1.-smoothstep(e-w,e+w,d);}
float gRug;float gDobra;
vec3 rosto(vec3 c,vec3 b,float ax){
  vec3 q=vec3(ax/1.1,(b.y-1.585)/1.1+1.585,b.z/1.1);
  vec2 bo=q.xy-vec2(.044,1.672);c=mix(c,c*vec3(1.10,.80,.76),.45*exp(-dot(bo,bo)*1900.)*step(.02,q.z));
  vec3 na=q-vec3(0.,1.671,.104);c=mix(c,c*vec3(1.07,.82,.78),.35*exp(-dot(na,na)*2600.));
  c=mix(c,c_cabelo*.6,uTemCab*smoothstep(1.772,1.778,q.y));
  if(q.z<.045)return c;
  vec2 e=q.xy-vec2(.0310,1.6945);e.y-=e.x*.10;float ab=1.-uPisca,arco=1.-pow(abs(e.x)/.0178,2.),cima=.0118*ab*arco,baixo=-.0088*ab*arco,w=fwidth(e.y);
  float dentro=step(abs(e.x),.0178)*(1.-smoothstep(-w,w,e.y-cima))*smoothstep(-w,w,e.y-baixo);
  vec2 o=e-vec2(-.0006,.0004);float r=length(o);
  vec3 olho=vec3(.93,.94,.95)*(.80+.2*smoothstep(.010,.0,e.y));
  olho=mix(olho,c_olho*(.55+.9*smoothstep(.006,-.006,o.y)),bd(.0090,r));olho=mix(olho,c_olho*.25,bd(.0090,r)*(1.-bd(.0077,r)));olho=mix(olho,vec3(.012),bd(.0046,r));
  olho=mix(olho,vec3(1.5),bd(.0017,length(vec2(sign(b.x)*e.x-.0026,e.y-.0034))));
  c=mix(c,olho,dentro);gRug=mix(gRug,.12,dentro);
  float cil=step(abs(e.x),.0196)*bd(.0013+.0007*uLabio,abs(e.y-.0118*ab*(1.-pow(abs(e.x)/.0190,2.))-.0004));c=mix(c,c_cabelo*.22,cil*.92);
  float sb=q.y-(1.7245+.0020*uLabio-18.*(q.x-.028)*(q.x-.028)),es=mix(.0036,.0015,smoothstep(.02,.05,q.x))*mix(1.15,.72,uLabio);
  c=mix(c,c_cabelo*.5,step(.0095,q.x)*step(q.x,.0505)*bd(es,abs(sb))*.93);
  vec2 l=vec2(q.x,q.y-1.6437);float lab=bd(1.,length(l/vec2(.0205,.0072)));
  c=mix(c,mix(c*vec3(.93,.62,.58),vec3(.72,.16,.17),uLabio*.55),lab*.85);c=mix(c,vec3(.16,.03,.03),bd(.0009,abs(l.y+.0016-12.*l.x*l.x))*step(l.x,.019)*.75);
  return c;
}
vec3 pintaPele(vec3 b){
  vec3 c=c_pele*(.96+.08*n3(b*9.));float ax=abs(b.x);gRug=.56;gDobra=0.;
  if(b.y>(uMac>2.5?1.548:1.5)&&ax<.16)return rosto(c,b,ax);
  float t=(ax-uOm)*.848-(b.y-1.43)*.53;
  if(uMac>.5){float corte=uMac>1.5?.50:.16,barra=uMac>1.5?.13:.62;float d=(ax>.16&&(b.y>1.10||ax>.32))?t-corte:barra-b.y;float k=bd(0.,d);
    if(uMac>2.5){ // neoprene: painel colorido no peito e nas mangas, recorte curvo claro, costura fina
      vec3 z=c_macacao*(.94+.10*n3(b*60.));float br=smoothstep(.16,.19,ax)*step(1.05,b.y),on=1.235+.55*ax*ax*4.-.05*smoothstep(0.,.1,b.z);
      float pt=max(bd(0.,on-b.y)*(1.-br),br*bd(0.,t-.23));z=mix(z,c_camisa,pt);
      z=mix(z,c_detalhe,max(bd(.008,abs(b.y-on))*(1.-br),br*bd(.007,abs(t-.23))));
      float pa=.118+.018*sin(b.y*5.+.4);z=mix(z,c_camisa,bd(.009,abs(ax-pa-.012))*step(b.y,.80)*step(.17,b.y));
      z*=1.-.35*bd(.0016,abs(b.y-1.035-.25*ax*ax))*step(ax,.2);z=mix(z,c_macacao*.7,bd(.012,abs(t-corte+.012))*step(.2,ax)+bd(.012,abs(b.y-barra-.012))*step(b.y,.5));
      float gl=length((b-vec3(0.,1.535,.012))/vec3(.078,.075,.088));z=mix(z,c_macacao*.85,bd(1.22,gl));
      float gola=ax<.13?bd(0.,b.y-1.530+.22*b.z):1.;c=mix(c,z,k*gola);gRug=mix(gRug,.38,k);gDobra=k*.55;return c;}
    vec3 r=c_macacao;r=mix(r,c_detalhe,bd(.011,abs(ax-.125-.02*sin(b.y*7.)))*step(b.y,1.40)*step(.2,b.y));r=mix(r,c_camisa,smoothstep(1.28,1.285,b.y)*step(t,corte));
    c=mix(c,r,k);gRug=mix(gRug,.42,k);gDobra=k*.35;}
  if(uMeia>0.&&b.y<uMeia){c=mix(c_meia,c_camisa,bd(.008,abs(b.y-uMeia+.03)));gRug=.92;}
  return c;
}
vec3 pintaAtleta(){
  vec3 b=vB,c;float ax=abs(b.x);
  if(vPa<.5)return pintaPele(b);
  if(vPa<1.5){gRug=.82;gDobra=1.;c=c_camisa;float t=(ax-uOm)*.848-(b.y-1.43)*.53;
    if(b.y<.898||(uManga>0.?(t>uManga&&ax>.18&&b.y>1.08):(ax-uOm+.012-.16*smoothstep(1.33,1.16,b.y)>0.&&b.y>1.2)))discard;
    c=mix(c,c_detalhe,smoothstep(.118,.121,ax+.16*(b.y-1.12)*(b.y-1.12)*4.)*step(b.y,1.30)*max(step(ax,uOm+.012),step(b.y,1.12)));c=mix(c,c_detalhe,bd(.0075,abs(t-(uManga-.016)))*step(.2,ax));c=mix(c,c*.8,bd(.0012,abs(b.y-.913))+bd(.0012,abs(t-uManga+.028))*step(.2,ax));
    float gl=length((b-vec3(0.,1.535,.012))/vec3(.078,.075,.088));if(gl<1.09)discard;c=mix(c,c_detalhe,bd(1.21,gl));c*=1.-.25*bd(.015,abs(gl-1.215));
    bool tras=vBN.z<0.;vec2 uv=tras?vec2(-b.x/.25+.5,(b.y-1.085)/.27):vec2(b.x/.17+.5,(b.y-1.16)/.18);float nu=texture2D(uNum,clamp(uv,0.,1.)).a;
    if(abs(vBN.z)>.25&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)c=mix(c,c_numero,nu);
    return c*(.95+.05*sin(b.x*900.)*sin(b.y*900.)*smoothstep(.004,.0008,fwidth(b.y)));}
  if(vPa<2.5){gRug=.80;gDobra=.8;if(b.y<uBarra||b.y>1.018)discard;c=mix(c_short,c_detalhe,bd(.016,abs(b.z+.004))*step(.1,ax));return mix(c,c*.72,bd(.0015,abs(b.y-.985)));}
  if(vPa<3.5){gRug=.48;gDobra=0.;c=c_tenis;float la=step(.45,abs(vBN.x));
    float f=bd(.0085,abs(b.y-.052+(b.z-.01)*.55))*step(-.03,b.z)*step(b.z,.075)*la;f=max(f,bd(.006,abs(b.y-.085+(b.z-.01)*.55))*step(-.05,b.z)*step(b.z,.05)*la);
    c=mix(c,c_camisa,f);c=mix(c,c_camisa,smoothstep(-.068,-.072,b.z));
    float cad=step(.02,b.z)*step(b.z,.088)*step(abs(ax-.126),.018)*step(.35,vBN.y),li=step(.45,fract(b.z*72.));c=mix(c,mix(c*.8,vec3(.97),li),cad);
    c=mix(c,c_sola,smoothstep(.0335,.0315,b.y));return mix(c,c_sola*.35,smoothstep(.006,.004,b.y));}
  if(vPa<4.5){gRug=.46;gDobra=0.;return c_cabelo*(.62+.75*n3(vec3(b.x*150.,b.y*18.,b.z*150.)));}
  if(vPa<5.5){if(abs(b.y-.515)>.076)discard;gRug=.9;gDobra=.5;return mix(c_joelheira,c_detalhe,bd(.008,abs(b.y-.515))*step(.06,b.z));}
  gRug=.28;gDobra=0.;return mix(c_chapeu,c_detalhe,bd(.012,abs(b.x))*.9);
}
float dobra(vec3 b){return (n3(b*vec3(26.,9.,26.))+.5*n3(b*vec3(52.,20.,52.)+7.))*.0042*gDobra;}`;
function material(o) {
  const m = new THREE.MeshStandardMaterial({ roughness: .7, metalness: 0, envMapIntensity: .9, side: THREE.DoubleSide, shadowSide: THREE.FrontSide });
  const U = { uNum: { value: texNumero(o.numero ?? '', o.nome) }, uPisca: { value: 0 }, uMac: { value: o.macacao === 'surf' ? 3 : o.macacao === 'longo' ? 2 : o.macacao === 'curto' ? 1 : 0 }, uMeia: { value: o.roupa.includes('tenis') ? (o.meia ?? .2) : 0 }, uTemCab: { value: o.cabelo || o.chapeu ? 1 : 0 }, uLabio: { value: o.sexo === 'ela' ? 1 : .35 }, uOm: { value: BASE[o.sexo][O.bracoE][0] }, uBrilho: { value: new THREE.Color(0) }, uManga: { value: o.roupa.includes('moletom') ? .505 : o.roupa.includes('camisa') ? .160 : 0 }, uBarra: { value: o.roupa.includes('calca') ? .08 : o.sexo === 'ela' ? .70 : .625 } };
  for (const k in CORES) U['c_' + k] = { value: new THREE.Color((o.cores || {})[k] || CORES[k]) };
  m.userData.u = U;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float parte;varying float vPa;varying vec3 vB;varying vec3 vBN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPa=parte;vB=position;vBN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=pintaAtleta();')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=gRug;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float hh=dobra(vB);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);if(gDobra>0.)normal=normalize(abs(dt)*normal-gr);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{float f=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);if(vPa<.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.42,.28)*(.05+.22*f*f);totalEmissiveRadiance+=uBrilho*(.25+f*f*1.6);}`);
  };
  m.customProgramCacheKey = () => 'atleta2'; return m;
}

// ---------- posturas ----------
// y: altura do quadril; qd/lo/pe/ca: giros [x,y,z] de quadril, lombar, peito e cabeça; b/a/m: braço, antebraço, mão; c/n: coxa, canela; t: pé [ponta para baixo, para fora]
// Letra sem lado vale para os dois (espelhada); com E/D vale só para aquele lado (direção no eixo real). solo:1 encosta o pé mais baixo no chão.
const P0 = { solo: 1, y: .97, qd: [0, 0, 0], lo: [.02, 0, 0], pe: [-.02, 0, 0], ca: [0, 0, 0], b: [.28, -.95, .02], a: [.14, -.95, .24], c: [.10, -1, .03], n: [.03, -1, -.03], t: [0, .16] };
export const POSTURAS = {
  parado: {},
  pronto: { qd: [.22, 0, 0], lo: [.18, 0, 0], pe: [.06, 0, 0], ca: [-.34, 0, 0], b: [.34, -.78, .42], a: [-.12, -.22, .95], c: [.30, -.82, .48], n: [.06, -.92, -.38], t: [0, .25] },
  manchete: { qd: [.34, 0, 0], lo: [.16, 0, 0], pe: [.04, 0, 0], ca: [-.42, 0, 0], b: [-.16, -.62, .78], a: [-.36, -.52, .80], m: [-.22, -.62, .76], c: [.34, -.74, .58], n: [.04, -.86, -.50], t: [0, .22] },
  mancheteSobe: { qd: [.12, 0, 0], lo: [.04, 0, 0], ca: [-.28, 0, 0], b: [-.16, -.10, .98], a: [-.36, -.02, .95], m: [-.2, -.1, .95], c: [.24, -.95, .22], n: [.05, -.97, -.18], t: [0, .2] },
  toque: { qd: [.06, 0, 0], pe: [-.12, 0, 0], ca: [-.42, 0, 0], b: [.46, .42, .72], a: [-.42, .86, .12], m: [-.2, .8, .0], c: [.18, -.93, .32], n: [.04, -.95, -.28], t: [0, .18] },
  toqueSobe: { pe: [-.10, 0, 0], ca: [-.40, 0, 0], b: [.24, .86, .42], a: [-.04, .96, .20], m: [.10, .7, .65], c: [.11, -1, .06], n: [.03, -1, -.05], t: [.35, .15] },
  impulso: { qd: [.46, 0, 0], lo: [.20, 0, 0], ca: [-.42, 0, 0], b: [.34, -.50, -.80], a: [.18, -.34, -.90], c: [.18, -.72, .66], n: [.05, -.82, -.56], t: [0, .1] },
  armaCortada: { solo: 0, y: 1.02, qd: [-.16, -.35, 0], lo: [-.16, -.18, 0], pe: [-.16, -.26, .06], ca: [-.06, .55, 0], bE: [.42, .80, .42], aE: [.18, .88, .36], bD: [-.86, .36, -.42], aD: [-.10, .72, -.70], c: [.08, -.96, -.30], n: [.03, -.48, -.88], t: [.8, .05] },
  cortada: { solo: 0, y: 1.02, qd: [.18, .28, 0], lo: [.22, .14, 0], pe: [.16, .30, -.08], ca: [-.12, -.35, 0], bE: [.50, -.52, .36], aE: [.10, -.62, .62], bD: [-.18, .72, .72], aD: [.02, .62, .80], mD: [.05, -.25, .95], c: [.10, -.92, .36], n: [.04, -.96, -.22], t: [.6, .05] },
  bloqueio: { solo: 0, y: 1.02, lo: [.05, 0, 0], ca: [-.18, 0, 0], b: [.14, .97, .16], a: [-.02, .97, .24], m: [.02, .86, .5], c: [.08, -.98, .10], n: [.03, -.92, -.34], t: [.75, .05] },
  mergulho: { solo: 0, y: .34, qd: [1.32, 0, 0], lo: [.10, 0, 0], pe: [-.12, 0, 0], ca: [-.75, 0, 0], b: [-.04, .74, .60], a: [-.10, .86, .44], c: [.12, -.14, -.98], n: [.05, .16, -.98], t: [1.3, .1] },
  vibra: { qd: [-.06, 0, 0], pe: [-.14, 0, 0], ca: [-.28, 0, 0], b: [.52, .82, .10], a: [.10, .92, .30], c: [.16, -.98, .02], n: [.02, -1, -.05], t: [0, .2] },
  lamenta: { qd: [.14, 0, 0], lo: [.22, 0, 0], pe: [.16, 0, 0], ca: [.42, 0, 0], b: [.22, -.96, .10], a: [.02, -.97, .22], c: [.10, -.99, .08], n: [.03, -.99, -.08] },
  // prancha e skate: corpo de lado
  base: { qd: [.20, -.30, 0], lo: [.18, .22, 0], pe: [.06, .42, 0], ca: [-.22, .70, 0], bE: [.80, -.22, .40], aE: [.78, .05, .50], bD: [-.80, -.18, .05], aD: [-.62, .10, .60], cE: [.52, -.70, .42], nE: [.10, -.92, -.36], cD: [-.46, -.70, .50], nD: [-.20, -.88, -.40], t: [0, .3] },
  agachaBase: { qd: [.52, -.30, 0], lo: [.36, .20, 0], pe: [.12, .40, 0], ca: [-.50, .70, 0], bE: [.80, -.35, .46], aE: [.80, -.10, .40], bD: [-.72, -.35, .30], aD: [-.40, -.35, .80], cE: [.56, -.30, .72], nE: [.06, -.78, -.56], cD: [-.50, -.28, .76], nD: [-.16, -.74, -.60], t: [0, .3] },
  aereo: { solo: 0, y: .80, qd: [.48, -.20, .1], lo: [.40, .1, 0], pe: [.12, .3, 0], ca: [-.40, .5, 0], bE: [.75, .60, .10], aE: [.60, .72, .30], bD: [-.28, -.86, .40], aD: [-.05, -.96, .22], cE: [.50, -.16, .82], nE: [.04, -.72, -.62], cD: [-.46, -.10, .84], nD: [-.10, -.70, -.64], t: [0, .25] },
};
export const ciclos = {
  correr(t, v = 1) {
    const f = t * 11.2 * v, p = {}, perna = k => { const s = Math.sin(k), th = s * .66 + .20, kn = .32 + 1.35 * Math.max(0, Math.cos(k - .1)) ** 1.3; return { c: [-Math.cos(th), Math.sin(th)], n: [-Math.cos(th - kn), Math.sin(th - kn)], t: [clamp(-.15 + kn * .55 - th * .3, -.3, .9), .04] }; };
    const E = perna(f), D = perna(f + Math.PI), s = Math.sin(f);
    p.sobe = Math.cos(f) ** 2 * .07; p.qd = [.16, s * .16, 0]; p.lo = [.08, -s * .12, 0]; p.pe = [.02, -s * .22, 0]; p.ca = [-.16, s * .16, 0];
    p.cE = [.05, ...E.c]; p.nE = [.02, ...E.n]; p.tE = E.t; p.cD = [-.05, ...D.c]; p.nD = [-.02, ...D.n]; p.tD = D.t;
    const br = q => [[.26, -.86, -q * .85], [.10 - Math.max(0, -q) * .28, .05 - q * .45, .92]], be = br(s), bd = br(-s); p.bE = be[0]; p.aE = be[1]; p.bD = [-bd[0][0], bd[0][1], bd[0][2]]; p.aD = [-bd[1][0], bd[1][1], bd[1][2]]; return p;
  },
  // esperando a bola: peso passando de um pé para o outro, joelhos molejando
  pronto(t, v = 1, f = 0) { const s = Math.sin(f * 3.1), c = Math.sin(f * 6.2 + .6) * .5 + .5, P = POSTURAS.pronto; return { ...P, x: s * .035, qd: [.20 + c * .05, s * .05, s * .05], lo: [.17 + c * .04, 0, -s * .05], pe: [.06, -s * .07, 0], bE: [.34, -.78 + c * .06, .42 + s * .07], bD: [-.34, -.78 + c * .06, .42 - s * .07], cE: [.30 - s * .05, -.86 + c * .06, .40 + c * .12], nE: [.06 - s * .05, -.92, -.32 - c * .10], cD: [-.30 - s * .05, -.86 + c * .06, .40 + c * .12], nD: [-.06 - s * .05, -.92, -.32 - c * .10] }; },
  parado(t, v = 1, f = 0) { const s = Math.sin(f * .9), q = Math.sin(f * 1.8); return { ...P0, qd: [0, s * .05, s * .035], lo: [.03, 0, -s * .04], pe: [-.01 + q * .01, -s * .06, 0], bE: [.28, -.95, .02 + s * .05], bD: [-.28, -.95, .02 - s * .05], aE: [.12, -.95, .28 + s * .06], aD: [-.12, -.95, .28 - s * .06], cE: [.10 - s * .02, -1, .03 + .03 * s], cD: [-.10 - s * .02, -1, .03 - .03 * s] }; },
  lateral(t, v = 1) { const s = Math.sin(t * 13 * v), c = Math.cos(t * 13 * v); return { ...POSTURAS.pronto, sobe: Math.abs(c) * .05, cE: [.42 + s * .22, -.82, .40], nE: [.10, -.92, -.34], cD: [-.42 + s * .22, -.82, .40], nD: [-.10, -.92, -.34] }; },
  festeja(t) { const q = Math.sin(t * 6.5), s = Math.abs(q); return { ...POSTURAS.vibra, sobe: s * .34, b: [.48, .84, .12 + q * .12], a: [.12 + q * .1, .92, .25], c: [.14, -.95, .10 + (1 - s) * .42], n: [.02, -.96, -.10 - (1 - s) * .42], t: [s * .6, .15] }; },
  aplaude(t) { const s = Math.sin(t * 15) * .5 + .5; return { ca: [-.1, 0, 0], b: [.34, -.72, .52], a: [-.28 - .22 * s, .12, .94], m: [-.1, .3, .9] }; },
};
// direção de um osso para o lado l (0 = esquerda, 1 = direita)
const lado = (p, k, l) => { const d = p[k + 'ED'[l]]; if (d) return d; const s = p[k] || P0[k]; return l ? [-s[0], s[1], s[2]] : s; };
const e1 = new THREE.Euler(), v1 = V(), v2 = V(), v3 = V(), q1 = Q(), q2 = Q(), q3 = Q(), m1 = new THREE.Matrix4(), BRACO = [V(DA[0], DA[1], 0), V(-DA[0], DA[1], 0)], CAMPOS = ['y', 'x', 'z', 'solo', 'sobe'];
const QP = [Q(), Q(), Q()], giro = (q, e, k = 1) => q.setFromEuler(e1.set(e[0] * k, e[1] * k, e[2] * k, 'XYZ'));

// ---------- corpo com peso ----------
// Cada osso persegue a postura como uma mola: o quadril puxa, o tronco acompanha e a mão chega por último, passando um pouco do ponto.
// RAP = rapidez de cada osso; AMO = amortecimento (1 = para seco, menos = balança antes de parar)
const RAP = [1.15, 1.02, .95, .88, .80, .95, .92, .80, .70, .95, .92, .80, .70, 1.25, 1.25, 1.2, 1.25, 1.25, 1.2], AMO = [.92, .84, .80, .78, .74, .85, .74, .68, .62, .85, .74, .68, .62, .95, .95, .95, .95, .95, .95];
// balanço miúdo que nunca para: [osso, eixo, tamanho, velocidade]
const VIDA = [[1, 2, .022, 1.1], [2, 1, .030, .8], [2, 0, .018, 1.7], [4, 1, .040, .55], [4, 0, .022, .9], [6, 2, .045, 1.25], [10, 2, .045, 1.05], [7, 0, .060, 1.6], [11, 0, .060, 1.4], [8, 2, .07, 1.9], [12, 2, .07, 2.1]];
// q persegue alvo com velocidade w (vetor), frequência om e amortecimento z
function mola(q, alvo, w, om, z, dt) {
  q3.copy(q).invert().premultiply(alvo); if (q3.w < 0) q3.set(-q3.x, -q3.y, -q3.z, -q3.w); const sn = Math.sqrt(Math.max(0, 1 - q3.w * q3.w)), g = sn > 1e-4 ? 2 * Math.acos(Math.min(1, q3.w)) / sn : 2, a = om * om * dt, b = 1 / (1 + 2 * z * om * dt);
  w.x = (w.x + q3.x * g * a) * b; w.y = (w.y + q3.y * g * a) * b; w.z = (w.z + q3.z * g * a) * b; const L = Math.hypot(w.x, w.y, w.z); if (L < 1e-6) return; const h = L * dt / 2, k = Math.sin(h) / L; q3.set(w.x * k, w.y * k, w.z * k, Math.cos(h)); q.premultiply(q3).normalize();
}

export class Atleta {
  constructor(o = {}) {
    o = { sexo: 'ele', roupa: ['camisa', 'short', 'tenis'], cabelo: 'curto', altura: 1, ...o }; this.o = o; this.sexo = o.sexo;
    const pecas = [...o.roupa]; if (o.chapeu) { if (o.cabelo === 'rabo') pecas.push('rabo'); pecas.push(o.chapeu); } else if (o.cabelo) pecas.push(...(o.cabelo === 'rabo' ? ['longo', 'rabo'] : [o.cabelo]));
    this.raiz = new THREE.Group(); this.corpo = new THREE.Group(); this.raiz.add(this.corpo); this.corpo.scale.setScalar(o.altura * (o.sexo === 'ela' ? .95 : 1));
    const B = BASE[o.sexo].map(p => V(...p));
    this.ossos = OSSOS.map((n, i) => { const b = new THREE.Bone(); b.name = n; b.position.copy(B[i]); if (PAI[i] >= 0) b.position.sub(B[PAI[i]]); return b; });
    this.ossos.forEach((b, i) => { if (PAI[i] >= 0) this.ossos[PAI[i]].add(b); }); this.corpo.add(this.ossos[0]);
    this.mat = material(o); this.u = this.mat.userData.u; this.malha = new THREE.SkinnedMesh(geometria(o.sexo, pecas, o.leve ? 'b' : 'a'), this.mat);
    this.malha.castShadow = true; this.malha.receiveShadow = true; this.malha.frustumCulled = false; this.corpo.add(this.malha);
    this.esq = new THREE.Skeleton(this.ossos, B.map(p => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z))); this.malha.bind(this.esq, new THREE.Matrix4());
    this.alvo = this.novo(); this.atual = this.novo(); this.clipe = 'parado'; this.t = 0; this.mist = 1; this.dur = .2; this.vel = 1; this.fase = Math.random() * 9;
    this.pisca = 2 + Math.random() * 3; this.olhar = null; this.ol = [0, 0]; this.rb = [0, 0, 0, 0]; this.ant = V(); this.ik = { E: null, D: null }; this.extra = null;
    this.w = Array.from({ length: 19 }, () => V()); this.sc = { y: .97, x: 0, z: 0, solo: 1, sobe: 0, vy: 0, vx: 0, vz: 0 }; this.viva = 1; this.peso = { on: false, vy: 0, v: V(), a: V(), lx: 0, lz: 0, wx: 0, wz: 0, b: 0, vb: 0 };
    this.calcula(POSTURAS.parado, this.atual); this.aplica(0);
  }
  novo() { return { q: Array.from({ length: N }, Q), y: .97, x: 0, z: 0, solo: 1, sobe: 0 }; }
  // troca de movimento: sempre parte da posição em que o corpo está, então pode ser interrompida a qualquer momento
  ir(nome, dur = .18, vel = 1) {
    if (this.clipe === nome) { this.vel = vel; return this; }
    this.clipe = nome; this.t = 0; this.mist = 0; this.dur = dur; this.vel = vel; if (!(dur > 0)) this.ja(); return this;
  }
  // assume a postura na hora, sem transição
  ja() { const c = ciclos[this.clipe], a = this.calcula(c ? c(this.t, this.vel, this.fase) : (POSTURAS[this.clipe] || P0), this.atual), s = this.sc; this.mist = 1; for (const k of CAMPOS) s[k] = a[k]; s.vx = s.vy = s.vz = 0; for (const w of this.w) w.set(0, 0, 0); return this; }
  // flexão de impacto: positivo afunda nos joelhos, negativo estica o corpo
  quica(f) { this.peso.vb += f * 9; return this; }
  // lista de [movimento, tempo de mistura, duração]
  sequencia(lista) { this.seq = lista.slice(); const [n, d, e] = this.seq.shift(); this.ir(n, d); this.seqT = e; return this; }
  calcula(p, s) {
    const q = s.q, ca = p.ca || P0.ca; giro(q[0], p.qd || P0.qd); giro(q[1], p.lo || P0.lo); giro(q[2], p.pe || P0.pe); giro(q[3], ca, .45); giro(q[4], ca, .55);
    for (let l = 0; l < 2; l++) {
      const I = l ? 9 : 5, J = l ? 16 : 13, si = l ? -1 : 1, b = v1.set(...lado(p, 'b', l)).normalize();
      q[I].setFromEuler(e1.set(0, -si * clamp(b.z * .22, -.12, .22), si * clamp((b.y + .25) * .46, 0, .52), 'XYZ'));   // o ombro acompanha o braço
      q1.setFromUnitVectors(BRACO[l], b); q[I + 1].copy(q[I]).invert().multiply(q1);
      const a = v2.set(...lado(p, 'a', l)).normalize(); q2.setFromUnitVectors(b, a).multiply(q1); q[I + 2].copy(q1).invert().multiply(q2);
      if (p.m || p['m' + 'ED'[l]]) { q3.setFromUnitVectors(a, v3.set(...lado(p, 'm', l)).normalize()).multiply(q2); q[I + 3].copy(q2).invert().multiply(q3); } else q[I + 3].identity();
      const c = v1.set(...lado(p, 'c', l)).normalize(); q1.setFromUnitVectors(v3.set(0, -1, 0), c); q[J].copy(q[0]).invert().multiply(q1);
      const n = v2.set(...lado(p, 'n', l)).normalize(); q2.setFromUnitVectors(c, n).multiply(q1); q[J + 1].copy(q1).invert().multiply(q2);
      const t = p['t' + 'ED'[l]] || p.t || P0.t; q3.setFromEuler(e1.set(t[0], si * t[1], 0, 'YXZ')); q[J + 2].copy(q2).invert().multiply(q3);
    }
    s.y = p.y ?? P0.y; s.x = p.x || 0; s.z = p.z || 0; s.solo = p.solo ?? 1; s.sobe = p.sobe || 0; return s;
  }
  // perna resolvida para o tornozelo ficar num ponto do espaço do corpo (prancha, skate, pedal). alvo.q opcional gira o pé; joelho = direção do joelho
  resolvePe(l, alvo, joelho) {
    const J = l ? 16 : 13, o = this.ossos, L1 = .4305, L2 = .4362; o[0].updateMatrix();
    const h = V().copy(o[J].position).applyMatrix4(o[0].matrix), d = V().copy(alvo).sub(h), D = clamp(d.length(), .12, L1 + L2 - .002); d.normalize();
    const a = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)), k = V(l ? -.25 : .25, 0, 1); if (joelho) k.copy(joelho); k.addScaledVector(d, -k.dot(d)).normalize();
    const cx = V().copy(d).multiplyScalar(Math.cos(a)).addScaledVector(k, Math.sin(a)), cn = V().copy(d).multiplyScalar(D).addScaledVector(cx, -L1).normalize();
    q1.setFromUnitVectors(v3.set(0, -1, 0), cx); q2.setFromUnitVectors(cx, cn).multiply(q1);
    o[J].quaternion.copy(o[0].quaternion).invert().multiply(q1); o[J + 1].quaternion.copy(q1).invert().multiply(q2); if (alvo.q) o[J + 2].quaternion.copy(q2).invert().multiply(alvo.q);
  }
  aplica(dt) {
    const s = this.atual, o = this.ossos; for (let i = 0; i < 19; i++) o[i].quaternion.copy(s.q[i]);
    o[2].quaternion.multiply(q1.setFromEuler(e1.set(-Math.sin(this.fase * 1.7) * .012, 0, 0, 'XYZ')));   // respiração
    for (const i of [3, 4]) o[i].quaternion.premultiply(q1.setFromEuler(e1.set(this.ol[1] * .5, this.ol[0] * .5, 0, 'XYZ')));
    if (this.viva > 0) for (let i = 0; i < VIDA.length; i++) { const [b, e, g, f] = VIDA[i], k = (Math.sin(this.fase * f * 1.9 + i * 2.3) + .5 * Math.sin(this.fase * f * 4.3 + i)) * g * this.viva * .5; o[b].quaternion.multiply(q1.set(e === 0 ? k : 0, e === 1 ? k : 0, e === 2 ? k : 0, 1).normalize()); }
    const mole = this.viva > 0 && !ciclos[this.clipe] && s.solo > .9 && !this.ik.E ? .08 + .075 * Math.sin(this.fase * 3.6) : 0, bb = clamp(this.peso.b + mole, -.35, .85); if (Math.abs(bb) > .004) { // joelhos, tronco e braços absorvem o impacto
      if (!this.ik.E && s.solo > .5 && bb > 0) for (const J of [13, 16]) { o[J].quaternion.premultiply(q1.setFromAxisAngle(v1.set(1, 0, 0), -bb)); o[J + 1].quaternion.multiply(q1.setFromAxisAngle(v1, bb * 1.9)); o[J + 2].quaternion.multiply(q1.setFromAxisAngle(v1, -bb * .9)); }
      o[1].quaternion.multiply(q1.setFromAxisAngle(v1.set(1, 0, 0), bb * .38)); o[2].quaternion.multiply(q1.setFromAxisAngle(v1, bb * .20)); o[4].quaternion.multiply(q1.setFromAxisAngle(v1, -bb * .45)); o[6].quaternion.premultiply(q1.setFromAxisAngle(v1.set(0, 0, 1), bb * .45)); o[10].quaternion.premultiply(q1.setFromAxisAngle(v1, -bb * .45));
    }
    if (this.extra) this.extra(o);
    o[0].position.set(s.x, s.y - (this.ik.E ? bb * .28 : 0), s.z);
    if (s.solo > .001 && !this.ik.E) { // encosta o pé mais baixo no chão
      o[0].updateMatrix(); let mn = 9;
      for (const J of [13, 16]) { m1.copy(o[0].matrix); for (let k = J; k < J + 3; k++) { o[k].updateMatrix(); m1.multiply(o[k].matrix); } for (const z of [-.07, .16]) mn = Math.min(mn, v1.set(0, -.085, z).applyMatrix4(m1).y); }
      o[0].position.y += (s.sobe - mn) * s.solo;
    }
    const kp = this.ik.k ?? 1; for (const [l, J, al, jo] of [[0, 13, this.ik.E, this.ik.jE], [1, 16, this.ik.D, this.ik.jD]]) if (al) { if (kp < 1) for (let i = 0; i < 3; i++) QP[i].copy(o[J + i].quaternion); this.resolvePe(l, al, jo); if (kp < 1) for (let i = 0; i < 3; i++) o[J + i].quaternion.slerpQuaternions(QP[i], q1.copy(o[J + i].quaternion), kp); }   // ik.k = quanto os pés já estão presos na prancha
    if (dt > 0) { // rabo de cavalo com peso e balanço
      this.raiz.getWorldPosition(v1); v2.copy(v1).sub(this.ant); this.ant.copy(v1); if (v2.lengthSq() > 4) v2.set(0, 0, 0); this.raiz.getWorldQuaternion(q1).invert(); v2.applyQuaternion(q1).divideScalar(dt); this.pesa(v2, dt);
      const r = this.rb, inc = 2 * (s.q[0].x + s.q[1].x + s.q[2].x + s.q[3].x), f1 = clamp(v2.z * .10 + Math.max(0, -v2.y) * .22 - inc * .7, -.6, 1.6), f2 = clamp(-v2.x * .12, -.9, .9), k = Math.min(dt, .033);
      r[2] += ((f1 - r[0]) * 90 - r[2] * 9) * k; r[0] += r[2] * k; r[3] += ((f2 - r[1]) * 90 - r[3] * 9) * k; r[1] += r[3] * k;
    }
    o[19].quaternion.setFromEuler(e1.set(this.rb[0] * .7, 0, this.rb[1] * .7, 'XYZ')); o[20].quaternion.setFromEuler(e1.set(this.rb[0] * .5 + this.rb[2] * .03, 0, this.rb[1] * .5, 'XYZ'));
  }
  // inclina o corpo conforme a velocidade e a arrancada, e afunda ao cair de um salto. v = velocidade no espaço do atleta
  pesa(v, dt) {
    const P = this.peso, pe = this.sc.y > .6 && !this.ik.E ? 1 : 0, f = 1 - Math.exp(-14 * dt); const ax = P.v.x, az = P.v.z; P.v.lerp(v, f); P.a.x += ((P.v.x - ax) / dt - P.a.x) * f; P.a.z += ((P.v.z - az) / dt - P.a.z) * f;
    if (!this.ik.E) { if (P.vy < -1.6 && v.y > P.vy * .35) P.vb += clamp(-P.vy * .85, 0, 6); P.vy = v.y; }
    const ar = this.sc.solo < .5 ? .25 : 1, lx = ar * pe * clamp(P.v.z * .018 + P.a.z * .011, -.20, .26), lz = ar * pe * clamp(-P.v.x * .016 - P.a.x * .011, -.22, .22), n = Math.ceil(dt * 125), h = dt / n;
    for (let i = 0; i < n; i++) { P.wx += ((lx - P.lx) * 130 - P.wx * 15) * h; P.lx += P.wx * h; P.wz += ((lz - P.lz) * 130 - P.wz * 15) * h; P.lz += P.wz * h; P.vb += (-P.b * 150 - P.vb * 15) * h; P.b += P.vb * h; }
    this.corpo.rotation.set(P.lx, 0, P.lz);
  }
  atualiza(dt) {
    if (this.seq && (this.seqT -= dt) <= 0) { if (this.seq.length) { const [n, d, e] = this.seq.shift(); this.ir(n, d); this.seqT = e; } else this.seq = null; }
    this.t += dt; this.fase += dt; const c = ciclos[this.clipe], a = this.atual, A = this.alvo, D = this.de; this.calcula(c ? c(this.t, this.vel, this.fase) : (POSTURAS[this.clipe] || P0), A);
    if (dt > 0) { // mola: rápida durante a troca de movimento, firme depois (para o passo da corrida não atrasar)
      this.mist = Math.min(1, this.mist + dt / Math.max(this.dur, .01)); const tr = clamp(5.6 / Math.max(this.dur, .01), 14, 62), om = lerp(tr, Math.max(tr, c ? 44 : 24), this.mist), n = Math.ceil(dt * 125), h = dt / n, w = this.sc;
      for (let k = 0; k < n; k++) { for (let i = 0; i < 19; i++) mola(a.q[i], A.q[i], this.w[i], om * RAP[i], AMO[i], h); for (const p of ['x', 'y', 'z']) { const v = 'v' + p; w[v] = (w[v] + (A[p] - w[p]) * om * om * h) / (1 + 1.75 * om * h); w[p] += w[v] * h; } }
      const g = 1 - Math.exp(-om * .75 * dt); w.solo += (A.solo - w.solo) * g; w.sobe += (A.sobe - w.sobe) * (c ? 1 - Math.exp(-40 * dt) : g);
    }
    for (const p of CAMPOS) a[p] = this.sc[p];
    let yw = 0, pt = 0;
    if (this.olhar) { // a cabeça segue um ponto (a bola, por exemplo)
      v1.copy(this.olhar); this.raiz.worldToLocal(v1); v1.y -= 1.6; let ix = 0, iy = 0; for (let i = 0; i < 5; i++) { ix += 2 * a.q[i].x; iy += 2 * a.q[i].y; }
      yw = clamp(Math.atan2(v1.x, v1.z) - iy, -1.1, 1.1); pt = clamp(-Math.atan2(v1.y, Math.hypot(v1.x, v1.z)) - ix, -.8, .6); if (v1.z < -.3 && Math.abs(v1.x) < 1) yw = 0;
    }
    const f = 1 - Math.exp(-dt * 10); this.ol[0] += (yw - this.ol[0]) * f; this.ol[1] += (pt - this.ol[1]) * f;
    this.pisca -= dt; this.u.uPisca.value = this.pisca < .14 ? Math.sin(clamp(this.pisca / .14, 0, 1) * Math.PI) : 0; if (this.pisca < 0) this.pisca = 1.5 + Math.random() * 4;
    this.aplica(dt);
  }
  // braço resolvido para a mão chegar num ponto do mundo (guidão, prancha). Chamar depois de atualiza(); k = quanto prende (0 a 1); cot = para onde aponta o cotovelo
  pega(l, alvo, cot, k = 1) {
    const D = l === 'D', I = D ? 9 : 5, o = this.ossos, b = BRACO[D ? 1 : 0]; o[I + 1].updateWorldMatrix(true, false); const e = this.corpo.getWorldScale(V()).x, S = V().setFromMatrixPosition(o[I + 1].matrixWorld), qp = o[I].getWorldQuaternion(Q()).invert();
    const L1 = o[I + 2].position.length() * e, L2 = (o[I + 3].position.length() + .075) * e, d = V().copy(alvo).sub(S), Ds = clamp(d.length(), .1, L1 + L2 - .003); d.normalize(); const an = Math.acos(clamp((L1 * L1 + Ds * Ds - L2 * L2) / (2 * L1 * Ds), -1, 1)), p = cot ? V().copy(cot) : V(0, -1, 0); p.addScaledVector(d, -p.dot(d)).normalize();
    const cx = V().copy(d).multiplyScalar(Math.cos(an)).addScaledVector(p, Math.sin(an)), cn = V().copy(d).multiplyScalar(Ds).addScaledVector(cx, -L1).normalize(); cx.applyQuaternion(qp); cn.applyQuaternion(qp);
    const a = Q().setFromUnitVectors(b, cx), f = Q().setFromUnitVectors(cx, cn).multiply(a), g = a.clone().invert().multiply(f); o[I + 1].quaternion.slerp(a, k); o[I + 2].quaternion.slerp(g, k); o[I + 3].quaternion.slerp(Q(), k);
  }
  // igual a pega(), mas o ponto vem no espaço do corpo (serve para corpo espelhado, como na prancha de surf)
  pegaL(l, alvo, cot, k = 1) {
    const D = l === 'D', I = D ? 9 : 5, o = this.ossos, b = BRACO[D ? 1 : 0], M = new THREE.Matrix4(), qp = Q(), L = []; for (let i = I; i >= 0; i = PAI[i]) L.unshift(i); for (const i of L) { o[i].updateMatrix(); M.multiply(o[i].matrix); qp.multiply(o[i].quaternion); } qp.invert(); const S = o[I + 1].position.clone().applyMatrix4(M);
    const L1 = o[I + 2].position.length(), L2 = o[I + 3].position.length() + .075, d = V().copy(alvo).sub(S), Ds = clamp(d.length(), .1, L1 + L2 - .003); d.normalize(); const an = Math.acos(clamp((L1 * L1 + Ds * Ds - L2 * L2) / (2 * L1 * Ds), -1, 1)), p = V().copy(cot); p.addScaledVector(d, -p.dot(d)).normalize();
    const cx = V().copy(d).multiplyScalar(Math.cos(an)).addScaledVector(p, Math.sin(an)), cn = V().copy(d).multiplyScalar(Ds).addScaledVector(cx, -L1).normalize(); cx.applyQuaternion(qp); cn.applyQuaternion(qp);
    const a = Q().setFromUnitVectors(b, cx), f = Q().setFromUnitVectors(cx, cn).multiply(a), g = a.clone().invert().multiply(f); o[I + 1].quaternion.slerp(a, k); o[I + 2].quaternion.slerp(g, k); o[I + 3].quaternion.slerp(Q(), k);
  }
  mao(l, out = V()) { const i = l === 'E' ? 8 : 12; this.ossos[i].updateWorldMatrix(true, false); return out.set((l === 'E' ? 1 : -1) * .08, -.05, 0).applyMatrix4(this.ossos[i].matrixWorld); }
  numero(n, nome) { this.u.uNum.value = texNumero(n, nome); }
  cor(k, c) { this.u['c_' + k].value.set(c); }
  brilho(cor, f) { this.u.uBrilho.value.set(cor).multiplyScalar(f); }
  descarta() { this.mat.dispose(); this.esq.dispose(); this.raiz.removeFromParent(); }
}
export const movimentos = () => [...Object.keys(POSTURAS), ...Object.keys(ciclos)];
