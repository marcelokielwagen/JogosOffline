// Pessoas: 4 corpos (homem, barrigudo, mulher, criança), cada um com 13 ossos. Os ossos de todos vão numa textura só,
// e a placa de vídeo dobra os corpos. Roupa, cabelo e rosto são pintados no sombreador, pela posição do ponto no corpo em repouso.
import { corpo } from '../cena/organico.js';
import { extras, junta } from './tia.js';
export const O = { bacia: 0, tronco: 1, cabeca: 2, bracoE: 3, anteE: 4, bracoD: 5, anteD: 6, coxaE: 7, canelaE: 8, peE: 9, coxaD: 10, canelaD: 11, peD: 12 };
const PAI = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 8, 0, 10, 11], A = Math.PI / 6, NC = 45;        // A = braços abertos 30° no repouso
const PRE = [0, 0, 0, A, A, -A, -A, 0, 0, 0, 0, 0, 0], CONJ = [0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0];
const ombro = .175, cot = [ombro + .14, 1.153], pul = [cot[0] + .125, .937], mao = [pul[0] + .045, .859];
const JUNTA = [[0, .95, 0], [0, 1.03, 0], [0, 1.47, .005], [-ombro, 1.395, 0], [-cot[0], cot[1], 0], [ombro, 1.395, 0], [cot[0], cot[1], 0], [-.09, .92, 0], [-.10, .50, 0], [-.105, .085, .01], [.09, .92, 0], [.10, .50, 0], [.105, .085, .01]];
// [osso, ax,ay,az, bx,by,bz, ra,rb, cabelo]
function pecas(tipo) {
  const P = [], dois = (e, d, f) => { for (const s of [-1, 1]) P.push([s < 0 ? e : d, ...f(s)]); }, ti = tipo === 'tia', m = tipo === 'mulher' || ti, b = tipo === 'barrigudo', om = m ? .145 : .165;
  P.push([0, -.07, .95, .01, .07, .95, .01, m ? .118 : .104, m ? .118 : .104], [1, 0, 1.05, 0, 0, 1.18, 0, m ? .098 : .114, m ? .096 : .12], [1, -.07, 1.28, .005, .07, 1.28, .005, m ? .092 : .112, m ? .092 : .112], [1, -om + .02, 1.385, .005, om - .02, 1.385, .005, m ? .048 : .06, m ? .048 : .06]);
  if (ti) P.push([0, -.078, .95, .012, .078, .95, .012, .135, .135], [1, -.025, 1.06, -.018, .025, 1.17, -.016, .142, .138], [1, -.06, 1.27, .008, .06, 1.27, .008, .112, .112], [1, -.075, 1.235, -.078, .075, 1.235, -.078, .068, .068]);
  if (b) P.push([1, 0, 1.08, -.075, 0, 1.13, -.075, .15, .14]);
  if (m) P.push([1, -.062, 1.265, -.068, -.062, 1.255, -.07, .055, .055], [1, .062, 1.265, -.068, .062, 1.255, -.07, .055, .055]);
  P.push([2, 0, 1.42, .012, 0, 1.53, .002, m ? .043 : .052, m ? .042 : .05], [2, 0, 1.605, .016, 0, 1.64, .004, .08, .083], [2, 0, 1.553, -.034, 0, 1.575, -.036, .044, .052], [2, 0, 1.606, -.086, 0, 1.588, -.099, .009, .0135]);
  if (ti) P.push([2, 0, 1.44, .012, 0, 1.53, .002, .060, .056], [2, -.034, 1.575, -.040, .034, 1.575, -.040, .040, .040], [2, 0, 1.60, .036, 0, 1.645, .024, .083, .086]);
  if (m && !ti) P.push([2, 0, 1.655, .03, 0, 1.60, .055, .082, .075, 1], [2, 0, 1.58, .075, 0, 1.40, .095, .062, .046, 1], [2, -.065, 1.62, .03, -.07, 1.48, .06, .034, .028, 1], [2, .065, 1.62, .03, .07, 1.48, .06, .034, .028, 1]); else P.push([2, 0, 1.655, .012, 0, 1.63, .035, .088, .082, 1]);
  const f = ti ? 1.12 : m ? .84 : 1;
  dois(3, 5, s => [s * ombro, 1.39, 0, s * cot[0], cot[1], 0, .05 * f, .038 * f]); dois(4, 6, s => [s * cot[0], cot[1], 0, s * pul[0], pul[1], 0, .039 * f, .026 * f]); dois(4, 6, s => [s * pul[0], pul[1], 0, s * mao[0], mao[1], -.004, .024 * f, .031 * f]); dois(4, 6, s => [s * mao[0], mao[1], -.004, s * (mao[0] + .03), mao[1] - .06, -.018, .027 * f, .021 * f]); dois(4, 6, s => [s * (pul[0] + .015), pul[1] - .035, -.02, s * (pul[0] + .02), pul[1] - .085, -.045, .013, .01]);
  dois(7, 10, s => [s * .092, .90, .008, s * .10, .52, 0, m ? .09 : .083, .056]); dois(8, 11, s => [s * .10, .50, 0, s * .103, .33, .016, .054, .05]); dois(8, 11, s => [s * .103, .33, .014, s * .105, .09, .012, .048, .031]); dois(9, 12, s => [s * .105, .05, .022, s * .118, .032, -.13, .036, .029]); dois(9, 12, s => [s * .105, .045, .03, s * .105, .04, .03, .036, .036]);
  return P;
}
function geometria(tipo, passo) {
  const cri = tipo === 'crianca', kb = cri ? .655 : 1, kh = cri ? .86 : 1, ny = 1.47, tr = (x, y, z, o) => o === 2 ? [x * kh, ny * kb + (y - ny) * kh, z * kh] : [x * kb, y * kb, z * kb], P = pecas(tipo).map(p => { const o = p[0], k = o === 2 ? kh : kb; return { o, cab: p[9] || 0, c: [...tr(p[1], p[2], p[3], o), ...tr(p[4], p[5], p[6], o), p[7] * k, p[8] * k] }; });
  const g = corpo(P.map(p => p.c), { k: .034 * kb, passo: passo * (cri ? .8 : 1) }); g.deleteAttribute('color'); const V = g.attributes.position, n = V.count, os = new Float32Array(n * 4), re = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const x = V.getX(i), y = V.getY(i), z = V.getZ(i), d = new Array(13).fill(9); let dc = 9, dp = 9; for (const { o, cab, c } of P) { const ux = c[3] - c[0], uy = c[4] - c[1], uz = c[5] - c[2], t = Math.max(0, Math.min(1, ((x - c[0]) * ux + (y - c[1]) * uy + (z - c[2]) * uz) / (ux * ux + uy * uy + uz * uz || 1))), q = Math.hypot(x - c[0] - ux * t, y - c[1] - uy * t, z - c[2] - uz * t) - (c[6] + (c[7] - c[6]) * t); d[o] = Math.min(d[o], q); if (cab) dc = Math.min(dc, q); else if (o === 2) dp = Math.min(dp, q); }
    let a = 0; for (let b = 1; b < 13; b++) if (d[b] < d[a]) a = b; let b2 = -1; for (let b = 0; b < 13; b++) if (b !== a && (PAI[b] === a || PAI[a] === b) && (b2 < 0 || d[b] < d[b2])) b2 = b; const f = Math.max(0, 1 - (d[b2] - d[a]) / (.075 * kb)), w = .5 * f * f * (3 - 2 * f);
    os.set([a, b2, w, dc < dp - .002 && dc < Math.min(...d) + .003 ? 1 : 0], i * 4); const cb = y > ny * kb && Math.abs(x) < .16; re.set(cb ? [x / kh, ny + (y - ny * kb) / kh, z / kh] : [x / kb, y / kb, z / kb], i * 3); }
  g.setAttribute('osso', new THREE.BufferAttribute(os, 4)); g.setAttribute('rep', new THREE.BufferAttribute(re, 3)); return { g: tipo === 'tia' ? junta(g, extras(passo > .025)) : g, juntas: JUNTA.map((j, o) => o === 2 ? [0, ny * kb, .005] : j.map(v => v * kb)), kb };
}
const VERT = `attribute float aId;attribute vec4 osso;attribute vec3 rep;uniform highp sampler2D uOs;
mat4 oss(float b){ivec2 p=ivec2(int(b+.5)*3,int(aId+.5));vec4 x=texelFetch(uOs,p,0),y=texelFetch(uOs,p+ivec2(1,0),0),z=texelFetch(uOs,p+ivec2(2,0),0);return mat4(x.x,y.x,z.x,0.,x.y,y.y,z.y,0.,x.z,y.z,z.z,0.,x.w,y.w,z.w,1.);}
mat4 dobra(){return oss(osso.x)*(1.-osso.z)+oss(osso.y)*osso.z;}`;
export class Povo {
  constructor(cena, n, Q) {
    this.n = n; this.dados = new Float32Array(NC * 4 * n); this.tex = new THREE.DataTexture(this.dados, NC, n, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true; const u = { value: this.tex };
    const mat = new THREE.MeshStandardMaterial({ roughness: .72, envMapIntensity: .9 }); mat.onBeforeCompile = s => { s.uniforms.uOs = u;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT + 'varying vec3 vR;varying float vCab;flat varying vec4 c0,c1,c2,c3;flat varying float vBoca;').replace('#include <beginnormal_vertex>', 'mat4 sk=dobra();vec3 objectNormal=mat3(sk)*normal;').replace('#include <begin_vertex>', 'vec3 transformed=(sk*vec4(position,1.)).xyz;vR=rep;vCab=osso.w;{int r=int(aId+.5);c0=texelFetch(uOs,ivec2(39,r),0);c1=texelFetch(uOs,ivec2(40,r),0);c2=texelFetch(uOs,ivec2(41,r),0);c3=texelFetch(uOs,ivec2(42,r),0);vBoca=texelFetch(uOs,ivec2(43,r),0).x;}');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vR;varying float vCab;flat varying vec4 c0,c1,c2,c3;flat varying float vBoca;
float el(vec2 p,vec2 r){return length(p/r);}
vec3 tiaPeca(vec3 p){vec3 b;                  // avental solto, bacia, rodilha e cocadas
  if(vCab<2.5){float d=smoothstep(.95,.56,p.y);b=vec3(.90,.90,.87)*(1.-.10*d*(.5+.5*sin(atan(p.z,p.x)*9.+1.5)));if(p.z<0.){vec2 q=abs(p.xy-vec2(.115,.80))-vec2(.052,.062);float e=max(q.x,q.y);if(abs(e)<.0035||e<0.&&q.y>-.012&&p.y>.80)b*=.80;if(abs(p.x-.014)<.002)b*=.84;if(length(vec2(p.x,mod(p.y,.1)-.05))<.0065)b=vec3(.62,.62,.60);}if(p.y<.568)b*=.86;}
  else if(vCab<3.5)b=p.y>1.895?vec3(.86,.89,.90):vec3(.78,.82,.83)*(.95+.05*sin(p.y*160.));
  else if(vCab>6.5)b=vec3(.035)*(1.+.6*step(0.,sin(atan(p.z,p.x)*24.+p.y*160.)));
  else b=(vCab<4.5?vec3(.93,.88,.76):vCab<5.5?vec3(.36,.17,.055):vec3(.90,.47,.44))*(.80+.34*sin(p.x*520.+sin(p.z*410.)*2.)*sin(p.z*470.+p.y*380.));
  return b;}
vec3 tiaCorpo(vec3 p,vec3 k,float braco){float ax=abs(p.x);
  if(braco<.5&&p.y>.82&&p.y<1.46&&ax<.28){float gola=p.y-1.265-ax*1.55;if(p.z>0.)gola=p.y-1.425;bool av=gola<0.&&ax<mix(.30,.158,smoothstep(1.06,1.20,p.y))-max(p.y-1.30,0.)*.18;if(av){k=vec3(.90,.90,.87)*(1.-.05*sin(p.y*46.+p.x*21.)*sin(p.x*33.));if(p.z<0.){if(abs(p.x-.014)<.002)k*=.84;if(length(vec2(p.x,mod(p.y,.1)-.05))<.0065)k=vec3(.62,.62,.60);}if(gola>-.010)k*=.86;}else if(p.z<0.&&p.y>1.375-ax*.25&&ax<.10)k=c0.rgb;}
  if(ax<.24&&p.y<.82&&p.y>.27)k=vec3(.035,.045,.075);
  if(p.y<.10&&p.z<-.045&&p.y>.035&&abs(ax-.112)<.045&&abs(p.z+.085)<.014)k=vec3(.05,.16,.42);if(p.y<.014)k=vec3(.05,.16,.42);
  if(p.y>1.46&&ax<.17){vec3 h=p-vec3(0.,1.62,0.);float lin=.050-.35*max(-h.z-.06,0.)+ax*.12;
    if(h.y>.066-h.z*.10)k=vec3(.028)*(1.+.5*sin(p.x*260.)*sin(p.y*240.));
    else if(h.z<-.022-.2*max(h.y,0.)||vCab<.5){k=c0.rgb;                                          // rosto de senhora: pálpebras, bochechas, vincos
      k*=1.+.10*smoothstep(.03,.0,length(vec2(ax-.046,h.y+.032)))*vec3(1.6,.4,.3);
      float r=el(vec2(ax-.034-abs(h.y+.047)*.25,h.y+.043),vec2(.0024,.017));k*=1.-.22*smoothstep(1.4,.5,r);if(h.z<-.05&&ax<.034){k*=1.-.13*smoothstep(.0024,.0,abs(h.y-.040-.003*cos(h.x*60.)));k*=1.-.10*smoothstep(.0020,.0,abs(h.y-.050));}
      if(h.z<-.03){vec2 o=vec2(ax-.031,h.y+.003);k*=1.-.20*smoothstep(1.35,.8,el(o+vec2(0.,.011),vec2(.017,.007)));float e=el(o,vec2(.0135,.0066));if(e<1.){k=vec3(.80,.77,.72);if(length(o)<.0060)k=vec3(.07,.035,.018);if(length(o-vec2(.0018,.0020))<.0013)k=vec3(.95);if(o.y>.0022)k=c0.rgb*.74;}else if(e<1.22&&o.y>0.)k=c0.rgb*.30;
        if(el(vec2(ax-.032,h.y-.018-.05*abs(ax-.034)*-1.),vec2(.018,.0028))<1.)k=mix(k,c3.rgb*.55,.8);
        vec2 q=vec2(h.x,h.y+.058+.007*vBoca);float bo=el(q,vec2(.024,.0062+.013*vBoca)),de=el(q,vec2(.0195,.0008+.0105*vBoca));if(bo<1.)k=vec3(.47,.17,.145);if(de<1.&&vBoca>.08){k=vec3(.10,.018,.018);if(q.y>.0042*vBoca+.0005)k=vec3(.86,.83,.76);if(q.y<-.0055*vBoca)k=vec3(.50,.16,.15);}} }
    float fio=.0035*sin(h.y*330.)+.003*sin(h.z*270.+h.y*90.);if(h.z>-.026-.28*h.y+fio&&h.y<=.066-h.z*.10&&h.y>max(-.060,-.010-1.15*max(h.z+.010,0.))+fio){bool orelha=ax>.070&&length(vec2((h.y+.012)*.75,h.z-.004))<.019;if(!orelha)k=c3.rgb*(.86+.13*sin(h.z*430.+sin(h.y*150.)*2.2+p.x*160.)*sin(h.y*390.+p.x*210.)+.07*sin(h.y*95.+h.z*60.));else if(length(vec2(h.y+.024,h.z-.004))<.0055)k=vec3(.88,.80,.55);} }
  return k;}
vec3 veste(){vec3 p=vR,k=c0.rgb;float ax=abs(p.x),braco=step(.205,ax)*step(p.y,1.36)+step(.165,ax)*step(1.36,p.y)*step(p.y,1.46);float frente=step(p.z,.0);
  k*=1.+.05*sin(p.y*31.)*sin(p.x*37.);k=mix(k,k*vec3(1.1,.86,.8),smoothstep(.06,.0,abs(p.y-.5))*.5*(1.-braco));
  float topo=c0.a,baixo=c1.a;                                     // roupa de cima e de baixo
  if(braco<.5){ if(topo>.5&&topo<2.5&&p.y>.93&&p.y<1.445)k=c1.rgb*(1.-.1*step(.5,fract(p.y*9.))*c3.a); if(topo>2.5&&topo<3.5){if(p.y>1.205&&p.y<1.318-ax*.12)k=c1.rgb;if(p.y>=1.3&&p.y<1.45&&abs(ax-.075)<.009)k=c1.rgb;} if(topo>3.5&&p.y>.9+ax*.35&&p.y<1.33&&p.y>.86)k=c1.rgb; }
  else if(topo>.5&&topo<1.5){float m=(ax-.175)*.5+(1.395-p.y)*.866;if(m<.17)k=c1.rgb;}
  if(ax<.24&&p.y<1.03){ if(baixo<.5){if(p.y>.60){k=c2.rgb;if(p.y>.995||p.y<.615)k*=.8;if(ax>.155)k=mix(k,vec3(.95),.7*c3.a);}} else if(p.y>.815+ax*.55&&p.y<.99)k=topo>3.5?c1.rgb:c2.rgb; }
  if(c2.a>5.&&braco<.5&&p.y>.93&&p.y<1.445){float at=step(0.,p.z),es=mix(.62,1.,at);vec2 q=vec2(p.x*(at*2.-1.),p.y-mix(1.29,1.25,at))/es;if(p.y>1.405)k=c2.rgb*vec3(.1,2.2,.5);bool um=abs(q.x+.052)<.013&&abs(q.y)<.078||abs(q.x+.066)<.012&&abs(q.y-.055)<.013;vec2 z=abs(q-vec2(.028,0.));bool ze=z.x<.038&&z.y<.078&&!(z.x<.014&&z.y<.052);if(um||ze)k=vec3(.01,.16,.07);}   // camisa 10
  if(vCab>.5&&p.y<=1.46)k=c3.rgb*(.8+.35*sin(p.x*190.)*.5);
  if(p.y>1.46&&ax<.17){vec3 h=p-vec3(0.,1.62,0.);float linha=.052-.35*max(-h.z-.06,0.)+ax*.12;if(vCab>.5&&(h.z>-.028||h.y>linha))k=c3.rgb*(.8+.35*sin(p.x*190.+p.y*40.)*.5);
    else if(h.z<-.03){float e=el(vec2(ax-.031,h.y+.002),vec2(.0135,.0075+.003*vBoca));if(e<1.)k=vec3(.9);if(el(vec2(ax-.031,h.y+.002),vec2(.0062,.0066))<1.)k=vec3(.06,.035,.02);if(el(vec2(ax-.032,h.y-.021-.006*vBoca),vec2(.019,.0036))<1.)k=c3.rgb*.6;
      float b=el(vec2(h.x,h.y+.058+.010*vBoca),vec2(.021-.004*vBoca,.0055+.017*vBoca));if(b<1.)k=mix(vec3(.52,.2,.17),vec3(.12,.02,.02),vBoca*step(b,.8));} }
  if(c2.a>1.5&&c2.a<5.){if(vCab>1.5)k=tiaPeca(p);else k=tiaCorpo(p,k,braco);}return k;}`).replace('#include <map_fragment>', 'diffuseColor.rgb=veste();').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(vCab>2.5&&vCab<3.5)roughnessFactor=.28;'); };
    const prof = new THREE.MeshDepthMaterial(); prof.onBeforeCompile = s => { s.uniforms.uOs = u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', 'vec3 transformed=(dobra()*vec4(position,1.)).xyz;'); };
    this.tipos = {}; for (const t of ['homem', 'barrigudo', 'mulher', 'crianca', 'tia']) { this.tipos[t] = [Q.movel ? .021 : .0165, Q.movel ? .042 : .034].map(p => { const { g, juntas, kb } = geometria(t, p), ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; for (const k in g.attributes) ig.setAttribute(k, g.attributes[k]); const id = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); id.setUsage(THREE.DynamicDrawUsage); ig.setAttribute('aId', id); ig.instanceCount = 0; const m = new THREE.Mesh(ig, mat); m.customDepthMaterial = prof; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; cena.add(m); return { m, id, juntas, kb }; }); }
    this.M = Array.from({ length: 13 }, () => new Float64Array(12));
  }
  veste(i, r) { const D = this.dados, o = (i * NC + 39) * 4, c = new THREE.Color(), p = (k, cor, a) => { c.set(cor); D[o + k * 4] = c.r; D[o + k * 4 + 1] = c.g; D[o + k * 4 + 2] = c.b; D[o + k * 4 + 3] = a; }; p(0, r.pele, r.topo); p(1, r.corTopo, r.baixo); p(2, r.corBaixo, r.num || 0); p(3, r.cabelo, r.listra); }
  // P = ângulos (13 x 3) + [39] altura, [40] recuo, [41] boca; R = {x,y,z,yaw,esc}
  posa(i, tipo, P, R) {
    const J = this.tipos[tipo][0].juntas, kb = this.tipos[tipo][0].kb * R.esc, M = this.M, D = this.dados, cy = Math.cos(R.yaw), sy = Math.sin(R.yaw), e = R.esc;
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
  mao(tipo, lado, out) { const k = this.tipos[tipo][0].kb, m = this.M[lado < 0 ? 4 : 6], x = lado * (mao[0] + .008) * k, y = (mao[1] - .02) * k, z = -.03 * k; out.x = m[0] * x + m[1] * y + m[2] * z + m[3]; out.y = m[4] * x + m[5] * y + m[6] * z + m[7]; out.z = m[8] * x + m[9] * y + m[10] * z + m[11]; return out; }
  comeca() { for (const t in this.tipos) for (const l of this.tipos[t]) l.c = 0; }
  mostra(i, tipo, perto) { const l = this.tipos[tipo][perto ? 0 : 1]; l.id.array[l.c++] = i; }
  termina() { this.tex.needsUpdate = true; for (const t in this.tipos) for (const l of this.tipos[t]) { l.m.geometry.instanceCount = l.c; l.m.visible = l.c > 0; l.id.needsUpdate = true; } }
}
