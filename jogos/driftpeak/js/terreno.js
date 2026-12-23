// Montanha sem fim: relevo, curvas da pista, regiões e neve.
// d = metros descidos (o mundo desce para -z, então z = -d); u = distância lateral ao meio da pista.
import { texRuido } from './materiais.js';

export const MEIA = 9;            // meia largura da pista
export const REGIAO = 1100;       // metros de cada região
export const TRECHO = 48;         // comprimento de cada pedaço de terreno
export const REGIOES = ['Bosque Alto', 'Vila do Vale', 'Garganta de Gelo', 'Noite da Aurora'];

export const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mis = (a, b, t) => a + (b - a) * t;

// ---------- ruído ----------
const P = new Uint8Array(512); { let s = 90210; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
export function ruido(x, y) { // valor suave em -1..1
  const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const g = (a, b, dx, dy) => { const h = P[P[(a & 255)] + (b & 255)] * .0245436926; return Math.cos(h) * dx + Math.sin(h) * dy; };
  return 1.5 * mis(mis(g(X, Y, fx, fy), g(X + 1, Y, fx - 1, fy), u), mis(g(X, Y + 1, fx, fy - 1), g(X + 1, Y + 1, fx - 1, fy - 1), u), v);
}
export const fbm = (x, y, n = 4) => { let s = 0, a = .5; for (let i = 0; i < n; i++) { s += a * ruido(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 5.3; a *= .5; } return s; };
export const cristas = (x, y, n = 5) => { let s = 0, a = .5, p = 1; for (let i = 0; i < n; i++) { const r = 1 - Math.abs(ruido(x, y)); const k = r * r; s += a * k * p; p = k; x = x * 2.07 + 3.7; y = y * 2.07 + 11.9; a *= .5; } return s; };

// ---------- forma ----------
export const centro = d => 26 * Math.sin(d * .0031) + 13 * Math.sin(d * .0083 + 1.3) - 12.53;
export const descida = d => -.25 * d + 2.6 * Math.sin(d * .013) + 1.0 * Math.sin(d * .037 + .6);
// mistura de regiões: [índice atual, próximo, quanto já virou a próxima]
export function regiao(d) { const q = Math.max(0, d) / REGIAO, i = Math.floor(q), f = q - i; return [i % 4, (i + 1) % 4, suave(.86, 1, f)]; }
const GELO = [0, 0, 1, 0];
export const gelo = d => { const [a, b, t] = regiao(d); return mis(GELO[a], GELO[b], t); };

export function altura(x, d) {
  const u = x - centro(d), a = Math.abs(u), lado = u < 0 ? -7.3 : 4.1, g = gelo(d);
  let h = descida(d) + .10 * ruido(x * .22, d * .22) * suave(0, 4, a) + .25 * ruido(x * .05 + 9, d * .05);
  if (a > MEIA - .5) {
    const e = a - MEIA + .5, k = suave(0, 22, e), enc = 1 + .75 * ruido(d * .006, lado);
    h += (1 - Math.exp(-e / 34)) * 26 * enc * k + fbm(x * .028, d * .028, 4) * 9 * k + .9 * Math.exp(-((e - 1.3) ** 2) / 1.6);  // barranco e bordinha de neve empurrada
    if (g > 0) h += g * (cristas(x * .03, d * .022, 3) * 15 + 13) * suave(2.5, 10, e);                                          // paredões de gelo
  }
  return h;
}

// ---------- rampas e fendas ----------
// o jogo coloca aqui; o terreno recorta as fendas e o trenó sobe nas rampas
export const rampas = [], fendas = [];
export const RAMPA = { comp: 11, alto: 2.5, meia: 2.3 };
export const perfilRampa = t => t * t * (1.6 - .6 * t);
export const meiaFenda = (f, u) => f.meia * Math.max(0, 1 - (u / 13) ** 2) * (1 + .18 * Math.sin(u * 1.7 + f.d) + .1 * Math.sin(u * 4.1));
export const naFenda = (u, d) => fendas.some(f => Math.abs(d - f.d) < meiaFenda(f, u));
export function chao(u, d) {
  if (naFenda(u, d)) return altura(centro(d) + u, d) - 30;
  let h = altura(centro(d) + u, d);
  for (const r of rampas) { const t = (d - r.d) / RAMPA.comp; if (t >= 0 && t <= 1 && Math.abs(u - r.u) < RAMPA.meia + .4) h += perfilRampa(t) * RAMPA.alto; }
  return h;
}

// ---------- malha ----------
const COL = (() => { const c = [0]; let p = 1; for (let x = 1; x < 170; x += p) { c.push(x); if (x > 13) p *= 1.17; } return [...c.slice(1).reverse().map(v => -v), ...c]; })();
const LIN = 24, NC = COL.length, uF = { value: Array.from({ length: 4 }, () => new THREE.Vector2(-1e6, 0)) };
export const uNeve = { uT: { value: 0 }, uSolD: { value: new THREE.Vector3(0, 1, 0) }, uBrilhoNeve: { value: 1 } };

function materialNeve() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .82, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uNeve, { uF, tRu: { value: texRuido() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aPista;varying vec2 vPi;varying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPi=aPista;vW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vPi;varying vec3 vW;uniform sampler2D tRu;uniform vec2 uF[4];uniform vec3 uSolD;uniform float uBrilhoNeve;float gPed,gAz;vec3 gN;
      float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      for(int i=0;i<4;i++){float u=vPi.x,mf=uF[i].y*max(0.,1.-u*u/169.)*(1.+.18*sin(u*1.7+uF[i].x)+.1*sin(u*4.1));if(abs(-vW.z-uF[i].x)<mf)discard;}`)
      .replace('#include <normal_fragment_maps>', `
      { // neve: ondinhas do vento, marcas da máquina de pista, pedra e gelo nos barrancos
        vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);float dist=length(vViewPosition);vec2 q=vW.xz;
        vec4 a=texture2D(tRu,q*.11),b=texture2D(tRu,q*.021+.3),c=texture2D(tRu,q*.63);
        float ing=1.-wn.y,g=vPi.y,per=smoothstep(60.,6.,dist);
        float pista=smoothstep(9.2,7.6,abs(vPi.x));
        vec2 gr=(a.xy-.5)*mix(.55,.30,pista)+(b.xy-.5)*.55+(c.xy-.5)*.38*per;
        float fr=vPi.x*52.,fw=fwidth(fr),solta=smoothstep(.40,.62,b.w*.6+a.w*.4);            // sulcos finos da máquina, cobertos aqui e ali por neve solta
        gr.x+=cos(fr)*.30*pista*smoothstep(2.4,.6,fw)*(1.-solta)*(1.-g*.8);
        vec4 vt=texture2D(tRu,vec2(q.x*.34+q.y*.05,q.y*.075));gr+=(vt.xy-.5)*vec2(.42,.16)*mix(1.,.5,pista);   // ondas compridas do vento
        gr+=(texture2D(tRu,q*2.9).xy-.5)*.30*smoothstep(16.,3.,dist);                                          // grão da neve de perto
        vec4 pa=texture2D(tRu,vec2(vW.x+vW.z,vW.y*1.7)*.045),pb=texture2D(tRu,vec2(vW.x-vW.z,vW.y*1.4)*.19);
        gPed=smoothstep(.30,.42,ing+(pa.w-.5)*.35+(b.w-.5)*.15)*(1.-pista);
        vec3 rn=vec3((pa.xy-.5)*2.4+(pb.xy-.5)*1.6,0.);
        gN=normalize(wn+vec3(gr.x,0.,gr.y)*(1.-gPed*.8)+rn.xzy*gPed*.55);normal=normalize((viewMatrix*vec4(gN,0.)).xyz);
        vec3 rocha=mix(vec3(.10,.095,.095),vec3(.30,.275,.25),pa.w*.65+pb.w*.45);
        vec3 azul=mix(vec3(.16,.42,.60),vec3(.62,.84,.93),pa.w*.8+pb.w*.35);
        vec3 neve=mix(vec3(.80,.86,.94),vec3(.95,.965,.985),a.w*.6+b.w*.5);
        neve*=1.-.07*pista*(1.-c.w)-.05*pista*(1.-solta);gAz=g*max(gPed,pista*smoothstep(.50,.60,b.w)*.75);
        diffuseColor.rgb=mix(mix(neve,rocha,gPed),azul,gAz);
        roughnessFactor=mix(mix(.80,.92,gPed),.16+.25*c.w,gAz);
        // cristais que faíscam conforme a câmera anda
        vec3 ce=floor(vW*58.);float f=hh(ce)*step(length(fract(vW*58.)-.5),.42);vec3 V=normalize(cameraPosition-vW);float al=pow(max(0.,dot(normalize(vec3(hh(ce+3.)-.5,.9,hh(ce+7.)-.5)),normalize(V+uSolD))),90.);
        totalEmissiveRadiance+=vec3(1.,.97,.9)*step(.955,f)*al*5.*uBrilhoNeve*smoothstep(17.,3.,dist)*(1.-gPed);
        totalEmissiveRadiance+=vec3(.05,.20,.30)*gAz*.55*uBrilhoNeve;
      }`)
      // luz que atravessa a neve: a sombra fica azulada, nunca cinza
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {float r=pow(max(0.,dot(-normalize(vViewPosition),normalize((viewMatrix*vec4(uSolD,0.)).xyz))),3.);reflectedLight.indirectDiffuse*=mix(vec3(.90,.97,1.09),vec3(1.),gPed);reflectedLight.directDiffuse*=1.+r*.25*(1.-gPed);}`);
  };
  return m;
}

export class Terreno {
  constructor(cena) { this.cena = cena; this.mat = materialNeve(); this.livres = []; this.vivos = new Map(); this.aoCriar = this.aoSoltar = null; }
  novo() {
    const g = new THREE.BufferGeometry(), n = NC * (LIN + 1), idx = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aPista', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let j = 0; j < LIN; j++) for (let i = 0; i < NC - 1; i++) { const k = j * NC + i; idx.push(k, k + 1, k + NC, k + 1, k + NC + 1, k + NC); }
    g.setIndex(idx); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = true; m.frustumCulled = false; this.cena.add(m); return m;
  }
  preencher(m, k) {
    const d0 = k * TRECHO, y0 = descida(d0), p = m.geometry.attributes.position.array, nn = m.geometry.attributes.normal.array, pi = m.geometry.attributes.aPista.array; let v = 0;
    for (let j = 0; j <= LIN; j++) {
      const d = d0 + j * TRECHO / LIN, c = centro(d), g = gelo(d);
      for (let i = 0; i < NC; i++, v++) {
        const x = c + COL[i], h = altura(x, d), e = .7, hx = altura(x + e, d) - h, hd = altura(x, d + e) - h, l = 1 / Math.hypot(hx, e, hd);
        p[v * 3] = x; p[v * 3 + 1] = h - y0; p[v * 3 + 2] = -(d - d0); nn[v * 3] = -hx * l; nn[v * 3 + 1] = e * l; nn[v * 3 + 2] = hd * l; pi[v * 2] = COL[i]; pi[v * 2 + 1] = g;
      }
    }
    m.position.set(0, y0, -d0); for (const a of ['position', 'normal', 'aPista']) m.geometry.attributes[a].needsUpdate = true;
  }
  atualizar(d, longe, max = 1) {
    const a = Math.floor((d - 40) / TRECHO), b = Math.floor((d + longe) / TRECHO);
    for (const [k, m] of this.vivos) if (k < a || k > b) { this.vivos.delete(k); m.visible = false; this.livres.push(m); this.aoSoltar?.(k); }
    for (let k = a; k <= b && max > 0; k++) if (!this.vivos.has(k)) { const m = this.livres.pop() || this.novo(); m.visible = true; this.preencher(m, k); this.vivos.set(k, m); this.aoCriar?.(k); max--; }
    const perto = fendas.filter(f => f.d > d - 30).slice(0, 4); uF.value.forEach((v, i) => perto[i] ? v.set(perto[i].d, perto[i].meia) : v.set(-1e6, 0));
  }
  limpar() { for (const [k, m] of this.vivos) { m.visible = false; this.livres.push(m); this.aoSoltar?.(k); } this.vivos.clear(); }
}
