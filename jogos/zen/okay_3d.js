/* Estilingue Zen: o jardim de areia em 3D.
   Só DESENHA. O jogo (mira, batidas, fases) continua em okay_game.js, no plano de 1000 x 1400 unidades.
   Se o aparelho não tiver 3D, ou algo falhar, Zen.Jardim3D.pronto fica falso e okay_game.js usa o desenho plano.

   Medidas: 100 unidades do jogo = 1 aqui.  x do jogo -> x, y do jogo -> z, altura -> y.
   A areia: um mapa de altura feito uma vez por fase (sulcos do ancinho em volta de cada peça) e outro, vivo,
   com o rastro da bola, que a brisa vai apagando.                                                          */
(() => {
'use strict';
const E = .01, CX = 500, CZ = 700, R = 23, MAXF = 24, MAXV = 80, NPET = 180, NPON = 160, NOND = 6;
const J3 = Zen.Jardim3D = { pronto: false, falhou: false, carregar, montar };
let R3 = null, cena, cam, V, sol, ceu, noiteLuz, areia, uA, assa, uAssa, rtBase, rtRastro, sela, uSela, apaga, quadCena, quadCam;
let bola, forq, elast = [], bolsa, petalas, pontos, marcas, decor, fase = null, movel = false, texM = {}, pondo = null;
const px = v => (v - CX) * E, pz = v => (v - CZ) * E, trava = (v, a, b) => Math.max(a, Math.min(b, v)), suave = t => { t = trava(t, 0, 1); return t * t * (3 - 2 * t); };

/* ======================= carregar ======================= */

const script = src => new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = erro; document.head.append(s); });
function carregar() {
  if (pondo) return pondo;
  return pondo = (async () => {
    try {
      if (!document.createElement('canvas').getContext('webgl2')) throw new Error('sem WebGL2');
      if (!window.THREE) await script('../../lib/three-novo/three-bundle.js');
      if (!window.THREE) { window.THREE = __T.THREE || __T; window.EXTRA = __T.EXTRA || __T; }
      if (typeof Visual === 'undefined') await script('../../lib/visual/visual.js');
      await preparar(); J3.pronto = true;
    } catch (e) { J3.falhou = true; console.info('Jardim 3D indisponível, usando o desenho plano:', e && e.message); }
  })();
}
function textura(nome, cor) {
  const t = new THREE.Texture(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (cor) t.colorSpace = THREE.SRGBColorSpace;
  return new Promise(ok => { const i = new Image(); i.onload = () => { t.image = i; t.needsUpdate = true; ok(t); }; i.onerror = () => ok(null); i.src = 'texturas/' + nome + '.webp'; });
}

/* ======================= os 5 jardins e as 3 luzes ======================= */

/* Um jardim a cada 10 fases. A área do jogo é sempre areia; muda o que cresce em volta dela.
   margem: 0 nada, 1 musgo, 2 terra com folhas, 3 água, 4 musgo de outono */
const JARDINS = [
  { nome: 'areia',  margem: 0, areia: 0xd9c9a6, folhas: 1 },
  { nome: 'musgo',  margem: 1, areia: 0xbdb897, folhas: 1.15 },
  { nome: 'bambu',  margem: 2, areia: 0xcbbd90, folhas: 1.5 },
  { nome: 'lago',   margem: 3, areia: 0xccbf9f, folhas: .7 },
  { nome: 'outono', margem: 4, areia: 0xd8c3a0, folhas: 1.1 }
];
const LUZES = {
  facil:   { sol: 0xffe9c6, f: 2.9, ceu: .4,  amb: .62, alt: 10,  sombra: .3,  lant: 0,  brilho: .5, seixo: 1 },      // manhã
  medio:   { sol: 0xffd294, f: 2.9, ceu: .3,  amb: .5,  alt: 7.4, sombra: .34, lant: 0,  brilho: .7, seixo: 1.2 },    // tarde dourada
  dificil: { sol: 0xffab68, f: 2.1, ceu: .24, amb: .4,  alt: 5.6, sombra: .3,  lant: 9,  brilho: 3,  seixo: 2 },      // fim de tarde, lanternas acesas
  noite:   { sol: 0xffb877, f: .85, ceu: .18, amb: .2,  alt: 8,   sombra: .22, lant: 11, brilho: 3.2, seixo: 7 }      // tema Noite
};

/* ======================= areia ======================= */

const RUIDO = `float hz(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float rz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}`;
const TELA_V = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
function fazerAreia() {
  const meia = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  rtBase = new THREE.WebGLRenderTarget(movel ? 1536 : 2048, movel ? 1536 : 2048, meia); rtRastro = new THREE.WebGLRenderTarget(1024, 1024, meia);
  quadCena = new THREE.Scene(); quadCam = new THREE.Camera(); const plano = new THREE.PlaneGeometry(2, 2);
  // altura: anéis em volta das peças e, longe delas, linhas compridas e calmas
  uAssa = { uCentro: { value: new THREE.Vector2() }, uTam: { value: 26 }, uN: { value: 0 }, uD: { value: new THREE.DataTexture(new Float32Array(MAXV * 2 * 4), MAXV, 2, THREE.RGBAFormat, THREE.FloatType) }, uGira: { value: 0 } };
  assa = new THREE.Mesh(plano, new THREE.ShaderMaterial({ uniforms: uAssa, depthTest: false, depthWrite: false, vertexShader: TELA_V, fragmentShader: `precision highp float;varying vec2 vU;uniform vec2 uCentro;uniform float uTam,uGira;uniform int uN;uniform highp sampler2D uD;${RUIDO}
    float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,w=p-a;return length(w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.));}
    void main(){vec2 p=uCentro+(vU-.5)*uTam;float d=1e3,faixa=.75;
      for(int k=0;k<uN;k++){vec4 f=texelFetch(uD,ivec2(k,0),0);int a=int(f.x+.5),n=int(f.y+.5);float m=1e3,s=-1.;
        for(int i=0;i<n;i++){vec2 A=texelFetch(uD,ivec2(a+i,1),0).xy,B=texelFetch(uD,ivec2(a+(i+1==n?0:i+1),1),0).xy;m=min(m,seg(p,A,B));if(n>2){vec2 e=B-A,w=p-A;if(e.x*w.y-e.y*w.x<0.)s=1.;}else s=1.;}
        m=m*s-f.z;if(m-f.w<d-faixa){d=m;faixa=f.w;}}
      float o=uGira>.5?p.x:p.y,l=uGira>.5?p.y:p.x;
      float onda=o+.1*sin(l*.62+.4)+.05*sin(l*1.37+o*.3);
      float passo=.17,perto=1.-smoothstep(faixa-.015,faixa+.015,d);
      float q=mix(onda,d-.04,step(.5,perto)),h=pow(abs(sin(3.14159*q/passo)),.75);
      h*=mix(.86,1.,rz(p*3.));                                        // o ancinho não aperta sempre igual
      float beira=smoothstep(0.,.035,abs(d-faixa));h=mix(.75,h,beira);
      h=mix(.55,h,smoothstep(.0,.06,d));
      gl_FragColor=vec4(h,exp(-max(d,0.)*7.),0.,1.);}` }));
  // carimbo do rastro e a brisa que o apaga
  uSela = { uCentro: uAssa.uCentro, uTam: uAssa.uTam, uA: { value: new THREE.Vector2() }, uB: { value: new THREE.Vector2() } };
  sela = new THREE.Mesh(plano, new THREE.ShaderMaterial({ uniforms: uSela, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: TELA_V, fragmentShader: `precision highp float;varying vec2 vU;uniform vec2 uCentro,uA,uB;uniform float uTam;
    void main(){vec2 p=uCentro+(vU-.5)*uTam,e=uB-uA,w=p-uA;float d=length(w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.));gl_FragColor=vec4(clamp(1.-d/.34,0.,1.));}` }));
  apaga = new THREE.Mesh(plano, new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.ReverseSubtractEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: TELA_V, fragmentShader: 'uniform float uK;void main(){gl_FragColor=vec4(uK);}' }));
  for (const m of [assa, sela, apaga]) { m.frustumCulled = false; m.visible = false; quadCena.add(m); }

  uA = { uBase: { value: rtBase.texture }, uRastro: { value: rtRastro.texture }, uFolhas: { value: folhagem() }, uCentro: uAssa.uCentro, uTam: uAssa.uTam, uT: { value: 0 }, uTela: { value: 1 / rtBase.width }, uSombraF: { value: .3 }, uMargem: { value: 0 }, uO: { value: Array.from({ length: NOND }, () => new THREE.Vector4(0, 0, -9, 0)) } };
  const m = new THREE.MeshStandardMaterial({ color: 0xd9c9a6, roughness: .95 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uA);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vP;uniform sampler2D uBase,uRastro,uFolhas;uniform vec2 uCentro;uniform float uTam,uT,uTela,uSombraF,uMargem;float gZ,gAg,gPe;uniform vec4 uO[${NOND}];${RUIDO}
      vec2 aU(vec2 p){vec2 u=(p-uCentro)/uTam+.5;return u;}
      // quanto o ponto já saiu da areia (0 a 1); a beira é irregular
      float saiu(vec2 p){if(uMargem<.5)return -1.;vec2 q=abs(p)-vec2(5.2,7.2);return length(max(q,0.))+min(max(q.x,q.y),0.)+(rz(p*.8)-.5)*.6+(rz(p*2.3)-.5)*.1;}
      float cal(float c){return -.95*smoothstep(.3,.62,c)+.5*smoothstep(.02,.2,c)*(1.-smoothstep(.2,.42,c));}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 gu=aU(vP);vec4 gb=texture2D(uBase,gu);float gc=max(texture2D(uRastro,gu).r,0.),liso=smoothstep(.12,.45,gc);
      float alt=mix(gb.r,.3,liso);
      float gr=hz(floor(vP*95.)),gr2=rz(vP*38.),mancha=rz(vP*.55)*.6+rz(vP*1.7)*.4;
      diffuseColor.rgb*=mix(.8,1.05,alt)*mix(.86,1.1,gr*.55+gr2*.45)*mix(.93,1.05,mancha);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.7,.6),step(.965,gr)*.8);
      diffuseColor.rgb*=1.-.38*gb.g;
      float fora=saiu(vP);gZ=smoothstep(-.02,.05,fora);gAg=0.;gPe=0.;
      if(fora>-.5&&uMargem>.5){
        float n1=rz(vP*2.3),n2=rz(vP*9.),n3=rz(vP*55.);vec3 c;
        if(uMargem<1.5||uMargem>3.5){ // musgo
          vec3 a=uMargem<2.?vec3(.035,.06,.015):vec3(.085,.075,.02),b=uMargem<2.?vec3(.145,.185,.05):vec3(.27,.21,.055);
          c=mix(a,b,clamp(n1*.35+n2*.3+n3*.45-.05,0.,1.));c*=mix(.55,1.,smoothstep(0.,.25,fora));gPe=1.;
          diffuseColor.rgb*=1.-.35*smoothstep(-.14,0.,fora);
        }else if(uMargem<2.5){ // terra coberta de folhas secas de bambu
          c=mix(vec3(.085,.06,.033),vec3(.2,.145,.08),n2*.5+n3*.5);c=mix(c,vec3(.11,.135,.04),smoothstep(.5,.75,n1)*.7);gPe=.9;
          diffuseColor.rgb*=1.-.3*smoothstep(-.12,0.,fora);
        }else{ // água: rasa e clara na beira, verde e funda longe dela
          float fundo=smoothstep(0.,1.1,fora);c=mix(vec3(.24,.235,.14),vec3(.045,.07,.045),fundo);c*=mix(.8,1.15,n2*(1.-fundo)+.5*fundo);gAg=gZ;
          diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.52,.44),smoothstep(-.3,-.02,fora));                 // areia molhada
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,c,gZ);
      }`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.09,gAg);')
    .replace('#include <normal_fragment_maps>', `{
      float e=uTela*1.2,er=1./1024.;vec2 g=vec2(texture2D(uBase,gu+vec2(e,0.)).r-texture2D(uBase,gu-vec2(e,0.)).r,texture2D(uBase,gu+vec2(0.,e)).r-texture2D(uBase,gu-vec2(0.,e)).r)/(2.*e*uTam)*.034*(1.-liso);
      g+=vec2(cal(texture2D(uRastro,gu+vec2(er,0.)).r)-cal(texture2D(uRastro,gu-vec2(er,0.)).r),cal(texture2D(uRastro,gu+vec2(0.,er)).r)-cal(texture2D(uRastro,gu-vec2(0.,er)).r))/(2.*er*uTam)*.085;
      for(int i=0;i<${NOND};i++){vec4 o=uO[i];if(o.w<=0.)continue;vec2 w=vP-o.xy;float l=max(length(w),1e-3),x=(l-o.z)/.2;if(abs(x)<3.)g+=w/l*cos(x*2.6)*exp(-x*x)*o.w;}
      g+=(vec2(hz(floor(vP*95.)+7.),hz(floor(vP*95.)+19.))-.5)*.3+(vec2(rz(vP*24.),rz(vP*24.+31.))-.5)*.16;
      if(gZ>0.){vec2 m;
        if(gAg>0.){vec2 q=vP*3.+vec2(uT*.16,-uT*.12),r=vP*5.3-vec2(uT*.13,uT*.17);m=(vec2(rz(q+.2)-rz(q),rz(q+vec2(0.,.2))-rz(q))+vec2(rz(r+.2)-rz(r),rz(r+vec2(0.,.2))-rz(r))*.6)*.32;}
        else{vec2 q=vP*42.,r=vP*3.2;m=(vec2(rz(q),rz(q+31.))-.5)*1.5*gPe+vec2(rz(r+.3)-rz(r),rz(r+vec2(0.,.3))-rz(r))*1.3;}
        g=mix(g,m,gZ);}
      normal=normalize((viewMatrix*vec4(-g.x,1.,-g.y,0.)).xyz);}`)
    .replace('#include <opaque_fragment>', `{float f1=texture2D(uFolhas,vP*.083+vec2(sin(uT*.31)*.012,cos(uT*.23)*.01)).r,f2=texture2D(uFolhas,vP*.061+vec2(.37+cos(uT*.27)*.014,.2+sin(uT*.19)*.012)).r;
      outgoingLight*=mix(vec3(1.),vec3(.66,.68,.74),clamp(f1*.75+f2*.6,0.,1.)*uSombraF*2.);}
      #include <opaque_fragment>`);
  };
  areia = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m); areia.receiveShadow = true; cena.add(areia);
}
// sombra de folhas lá do alto, desfocada, que se repete sem emenda
function folhagem() {
  const n = 512, c = document.createElement('canvas'), d = document.createElement('canvas'); c.width = c.height = d.width = d.height = n; const g = c.getContext('2d'), r = Zen.sorteio(77);
  g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.fillStyle = '#fff';
  for (let k = 0; k < 9; k++) { const x = r() * n, y = r() * n, a = r() * 6.283; for (let i = 0; i < 15; i++) { const t = i * 11, lado = i % 2 ? 1 : -1, fx = x + Math.cos(a) * t, fy = y + Math.sin(a) * t; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { g.save(); g.translate(fx + ox, fy + oy); g.rotate(a + lado * .8); g.beginPath(); g.ellipse(20, 0, 24, 5.5, 0, 0, 7); g.fill(); g.restore(); } } }
  const h = d.getContext('2d'); h.filter = 'blur(5px)'; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) h.drawImage(c, ox, oy);
  const t = new THREE.CanvasTexture(d); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function noAlvo(rt, malha, limpa) {
  const antes = R3.getRenderTarget(), auto = R3.autoClear; malha.visible = true; R3.autoClear = false; R3.setRenderTarget(rt); if (limpa) { R3.setClearColor(0, 0); R3.clear(); }
  R3.render(quadCena, quadCam); R3.setRenderTarget(antes); R3.autoClear = auto; malha.visible = false;
}

/* ======================= peças ======================= */

// contorno arredondado, igual ao que a bola sente. "menos" encolhe por igual
function contorno(f, menos) {
  const r = Math.max(.5, f.rr - menos), v = f.v, n = v.length, p = [];
  if (n === 1) { for (let i = 0; i < 56; i++) { const a = i / 56 * 2 * Math.PI; p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; }
  const ang = i => { const a = v[(i + n) % n], b = v[(i + 1 + n) % n]; return Math.atan2(-(b[0] - a[0]), b[1] - a[1]); };
  for (let i = 0; i < n; i++) { let a = ang(i - 1), b = ang(i); while (b < a) b += 2 * Math.PI; for (let k = 0; k <= 8; k++) { const t = a + (b - a) * k / 8; p.push([v[i][0] - f.x + Math.cos(t) * r, v[i][1] - f.y + Math.sin(t) * r]); } }
  return p;
}
function bloco(f, alt, chanfro, menos = 0) {
  const s = new THREE.Shape(contorno(f, menos + chanfro).map(([x, y]) => new THREE.Vector2(x * E, y * E)));
  const g = new THREE.ExtrudeGeometry(s, { depth: (alt - chanfro) * E, bevelEnabled: true, bevelThickness: chanfro * E, bevelSize: chanfro * E, bevelSegments: movel ? 4 : 6, curveSegments: 1 });
  g.rotateX(Math.PI / 2); g.translate(0, (alt - chanfro) * E, 0); return g;
}
// textura no comprimento da peça, em tamanho real
function uvReta(g, f, k) {
  let ax = 1, ay = 0; if (f.v.length > 1) { let m = 0; f.v.forEach((a, i) => { const b = f.v[(i + 1) % f.v.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > m) { m = d; ax = (b[0] - a[0]) / d; ay = (b[1] - a[1]) / d; } }); }
  const p = g.attributes.position, u = g.attributes.uv, o = (f.x * 7 + f.y * 3) % 10; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); u.setXY(i, (x * ax + z * ay) * k + o, (-x * ay + z * ax + p.getY(i)) * k + o); }
}
const ESMALTES = [0x2c6350, 0x9c3d1c, 0x6e2737, 0xa66f16];            // celadon, caqui, ameixa, mostarda
let matEsm, matFrisa, matMad, matPed, matGran, matMusgo, matLant;
// acrescenta desenho ao material usando a posição no jardim: p = posição, y = altura
function comDesenho(m, cor, normal = '') {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + RUIDO + `
      float trinca(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(hz(i+g),hz(i+g+57.));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 p=vW;' + cor + '}').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal);
  };
  m.customProgramCacheKey = () => cor + normal; return m;
}
// esmalte: escorre e acumula, com manchas, craquelê fino e o barro aparecendo no pé
const ESMALTE = `float q=rz(p.xz*2.6+p.y*3.)*.6+rz(p.xz*8.+p.y*5.)*.4;diffuseColor.rgb*=mix(.62,1.45,q);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+vec3(.03,.025,.015),smoothstep(.62,.8,rz(p.xz*14.+9.))*.5);
  diffuseColor.rgb*=mix(.72,1.,smoothstep(.0,.05,trinca(p.xz*7.)));
  diffuseColor.rgb=mix(vec3(.32,.17,.09)*mix(.8,1.1,rz(p.xz*30.+p.y*40.)),diffuseColor.rgb,smoothstep(.07,.1,p.y+.04*rz(p.xz*6.)));`;
function materiais() {
  const nor = (o, t, k) => { if (t) { o.normalMap = t; o.normalScale = new THREE.Vector2(k, k); } return o; };
  matEsm = ESMALTES.map(c => comDesenho(new THREE.MeshPhysicalMaterial({ color: c, roughness: .45, clearcoat: .85, clearcoatRoughness: .16 }), ESMALTE));
  matFrisa = ESMALTES.map(c => comDesenho(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c).lerp(new THREE.Color(0xc9b48c), .42), roughness: .5, clearcoat: .7, clearcoatRoughness: .2 }), ESMALTE));
  // bambu: fibras no comprimento e um nó a cada tanto
  { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'), r = Zen.sorteio(3); g.fillStyle = '#a9a358'; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < .5 ? '225,212,140' : '80,86,34'},${.05 + r() * .12})`; g.fillRect(r() * 512, r() * 64, 60 + r() * 200, 1); } for (const x of [0, 256]) { const d = g.createLinearGradient(x, 0, x + 26, 0); d.addColorStop(0, 'rgba(70,62,26,.9)'); d.addColorStop(.2, 'rgba(226,216,160,.9)'); d.addColorStop(.45, 'rgba(90,82,36,.6)'); d.addColorStop(1, 'rgba(90,82,36,0)'); g.fillStyle = d; g.fillRect(x, 0, 26, 64); }
    const b = new THREE.CanvasTexture(c); b.colorSpace = THREE.SRGBColorSpace; b.wrapS = b.wrapT = THREE.RepeatWrapping; b.anisotropy = 4; matBambu = new THREE.MeshStandardMaterial({ map: b, roughness: .42 }); }
  // granito cinza, para as barreiras de pedra e as lanternas
  matGran = comDesenho(new THREE.MeshStandardMaterial({ color: 0x77736b, roughness: .85 }), 'vec2 u=p.xz+p.y*vec2(.7,1.3);float g=hz(floor(u*70.)),h=hz(floor(u*41.)+5.);diffuseColor.rgb*=mix(.72,1.2,rz(u*5.)*.5+rz(u*19.)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05),step(.86,g)*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.6,.55),step(.88,h)*.55);','{vec2 u=vW.xz*22.+vW.y*13.;normal=normalize(normal+(viewMatrix*vec4(rz(u)-.5,0.,rz(u+17.)-.5,0.)).xyz*.35);}');
  matMad = new THREE.MeshStandardMaterial(nor({ color: texM.md ? new THREE.Color(1.05, 1.7, 1.9) : 0x6d4c33, map: texM.md, roughness: .72 }, texM.mn, .8));
  matPed = new THREE.MeshStandardMaterial(nor({ color: texM.pd ? 0xb9b4aa : 0x827d73, map: texM.pd, roughness: .9 }, texM.pn, 1));
  // pedra com musgo por cima (só onde a face olha para o céu)
  matMusgo = matPed.clone(); matMusgo.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vNW;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvNW=mat3(modelMatrix)*objectNormal;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vNW;float gMus;' + RUIDO).replace('#include <color_fragment>', `#include <color_fragment>
      gMus=smoothstep(.45,.75,vNW.y/max(length(vNW),1e-4)+(rz(vW.xz*4.)-.5)*.9+(rz(vW.xz*17.)-.5)*.3);
      vec3 mu=mix(vec3(.045,.065,.02),vec3(.15,.175,.06),rz(vW.xz*60.)*.6+rz(vW.xz*23.)*.4);diffuseColor.rgb=mix(diffuseColor.rgb,mu,gMus);`)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec2 q=vW.xz*48.;normal=normalize(normal+(viewMatrix*vec4(rz(q)-.5,0.,rz(q+17.)-.5,0.)).xyz*1.5*gMus);}');
  };
  matLant = new THREE.MeshStandardMaterial({ color: 0xffcf8a, emissive: 0xffa545, emissiveIntensity: .5, roughness: .8 });
}
function pedraNatural(semente, achata = .7) {
  const r = Zen.sorteio(semente), g = new THREE.IcosahedronGeometry(1, movel ? 12 : 18), p = g.attributes.position, u = g.attributes.uv, cortes = [];
  for (let i = 0; i < 11; i++) { const a = r() * 6.283, y = r() * 1.5 - .5, q = Math.sqrt(Math.max(0, 1 - Math.min(1, y * y))), m = Math.hypot(q, y); cortes.push([Math.cos(a) * q / m, y / m, Math.sin(a) * q / m, .62 + r() * .3]); }
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = 1; for (const c of cortes) { const d = x * c[0] + y * c[1] + z * c[2]; if (d > .01) { const k = c[3] / d, h = trava(.5 + (e - k) / .1, 0, 1); e = e + (k - e) * h - .05 * h * (1 - h); } }
    e *= 1 + .02 * Math.sin(x * 9 + y * 7) * Math.sin(z * 8 + y * 5); p.setXYZ(i, x * e, y * e * achata, z * e);
    const ay = Math.abs(y); u.setXY(i, ay > .6 ? x * .55 : (x + z) * .5, ay > .6 ? z * .55 : y * .6);
  }
  // junta os pontos iguais para a luz correr lisa
  const mapa = new Map(), nx = []; g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2000)).join(); let a = mapa.get(k); if (!a) mapa.set(k, a = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); nx.push(a); }
  nx.forEach((a, i) => { const m = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / m, a[1] / m, a[2] / m); }); return g;
}
const PEDRAS = [];
const poe = (g, geo, mat, x, y, z, s = 1, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
function lanterna() {
  const g = new THREE.Group(), cil = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n), M = matGran;
  poe(g, cil(.34, .42, .16, 6), M, 0, .08, 0); poe(g, cil(.13, .17, .5), M, 0, .4, 0); poe(g, cil(.36, .24, .13, 6), M, 0, .7, 0);
  const l = poe(g, new THREE.BoxGeometry(.3, .28, .3), matLant, 0, .9, 0); l.castShadow = false;
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) poe(g, new THREE.BoxGeometry(.07, .3, .07), M, a * .18, .9, b * .18);
  poe(g, new THREE.LatheGeometry([[0, .34], [.06, .33], [.1, .22], [.3, .12], [.56, .03], [.58, -.03], [.5, -.05], [0, -.05]].reverse().map(([x, y]) => new THREE.Vector2(x, y)), 6), M, 0, 1.08, 0); poe(g, new THREE.SphereGeometry(.075, 14, 10), M, 0, 1.45, 0); return g;
}
/* Enfeites, sempre fora da área do jogo. [x, y do jogo, tamanho, qual pedra, giro] */
const ENFEITES = [[985, 1560, .95, 0, .4], [860, 1640, .5, 1, 2], [20, 1590, .62, 2, 1.2], [500, -165, .42, 1, .5], [610, -140, .22, 2, 3], [1175, 250, .8, 1, .9], [1150, 385, .4, 0, 2.4], [-170, 1080, .85, 2, 0], [-140, 930, .36, 1, 1], [1190, 1130, .6, 2, 2], [-180, 330, .55, 0, 5], [180, 1960, .9, 1, 4], [800, 2020, .8, 0, 3]];
let premios = {}, lajota;
let jardins = [], carpas = [], caindo, matBambu;
const uCarpa = { value: 0 };
// folha de bordo: cinco pontas
function folhaBordo() {
  const s = new THREE.Shape(), pt = [[0, -.5], [.05, -.12], [.3, -.2], [.24, -.06], [.5, .08], [.3, .12], [.34, .34], [.14, .22], [0, .56]]; s.moveTo(...pt[0]); for (const p of pt.slice(1)) s.lineTo(...p); for (const [x, y] of pt.slice(1, -1).reverse()) s.lineTo(-x, y);
  const g = new THREE.ShapeGeometry(s), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (p.getX(i) ** 2) * .5 + (p.getY(i) ** 2) * .25); g.scale(.3, .3, .3); g.computeVertexNormals(); return g;
}
function folhaBambu() { const g = new THREE.PlaneGeometry(.075, .62, 2, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / .62 + .5; p.setXYZ(i, p.getX(i) * Math.sin(Math.PI * Math.min(.98, .1 + v * .9)) * 1.3, p.getY(i), -Math.abs(p.getX(i)) * .5 - v * v * .12); } g.computeVertexNormals(); return g; }
function espalha(geo, mat, n, f, sombra = true) { const m = new THREE.InstancedMesh(geo, mat, n), o = new THREE.Object3D(), c = new THREE.Color(); o.rotation.order = 'YXZ'; for (let i = 0; i < n; i++) { c.set(0xffffff); f(o, c, i); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c); } m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; return m; }
// ponto ao acaso na moldura em volta da areia, até "larg" para fora
function naMoldura(r, larg, dentro = 0) { const a = 5.2 - dentro, b = 7.2 - dentro; for (;;) { const x = (r() * 2 - 1) * (a + larg), z = (r() * 2 - 1) * (b + larg); if (Math.abs(x) > a || Math.abs(z) > b) return [x, z]; } }
function carpa(k) {
  const g = new THREE.PlaneGeometry(1, 1, 8, 26).rotateX(-Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3), r = Zen.sorteio(200 + k), base = [[.86, .8, .7], [.85, .3, .07], [.88, .84, .76]][k % 3], man = [[.85, .24, .05], [.92, .86, .78], [.1, .09, .08]][k % 3], f = r() * 9;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getZ(i) + .5; /* 0 cabeça, 1 cauda */
    let l = v < .72 ? .13 * Math.sqrt(Math.max(0, 1 - ((v - .27) / .47) ** 2)) + .012 : .025 + .13 * ((v - .72) / .28) ** 1.2; if (v > .2 && v < .34) l += .07 * Math.pow(Math.abs(u), 4) * Math.sin((v - .2) / .14 * Math.PI);
    p.setXYZ(i, u * l, (1 - u * u) * (v < .72 ? .07 * Math.sin(Math.PI * Math.min(1, v / .72 + .05)) : .006), v - .4 - (v > .9 ? .05 * (1 - Math.abs(u)) : 0));
    const m = Math.sin(v * 11 + f) + Math.sin(u * 2.2 + v * 5 + f * 2) * .7 > .35 ? 1 : 0, e = v > .72 || Math.abs(u) > .9 ? .75 : 1; for (let q = 0; q < 3; q++) c[i * 3 + q] = (base[q] + (man[q] - base[q]) * m) * e; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
function fazerJardins() {
  const r = Zen.sorteio(451), giro = () => r() * 6.283; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); jardins.push(g); decor.add(g); }
  const duplo = o => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .75, ...o }), deitada = (o, y) => { const [x, z] = o.p; o.position.set(x, y, z); o.rotation.set(-Math.PI / 2 + (r() - .5) * .5, giro(), 0); };
  // MUSGO: almofadas fofas e samambaias
  const fofo = new THREE.IcosahedronGeometry(1, movel ? 4 : 6).scale(1, .4, 1); jardins[1].add(espalha(fofo, matMusgo, 26, o => { const [x, z] = naMoldura(r, 2.6, -.35), s = .18 + r() * .5; o.position.set(x, 0, z); o.rotation.set(0, giro(), 0); o.scale.set(s, s, s * (.7 + r() * .5)); }));
  const fr = folhaBambu().translate(0, .31, 0), pesF = []; for (let i = 0; i < 9; i++) pesF.push(naMoldura(r, 1.6, -.55)); jardins[1].add(espalha(fr, duplo({ color: 0x6d8a3a }), 9 * 11, (o, c, i) => { const [x, z] = pesF[i / 11 | 0]; o.position.set(x, .08, z); o.rotation.set(-1.05 + r() * .25, i % 11 / 11 * 6.283 + r() * .3, 0); o.scale.setScalar(1 + r() * .5); c.setHSL(.22 + r() * .05, .4, .5 + r() * .25); }));
  // BAMBUZAL: colmos altos, folhas em cima e folhas secas na areia
  const pes = [[40, -130], [95, -165], [190, -210], [150, -120], [860, -120], [905, -165], [960, -215], [1000, -130], [-30, 1530], [20, 1585], [70, 1640], [945, 1520], [985, 1570], [1010, 1640], [905, 1690], [-150, 200], [-190, 420], [-140, 760], [-170, 1130], [1150, 120], [1180, 480], [1140, 820], [1190, 1180], [600, -260]], alt = pes.map(() => 2.6 + r() * 1.6);
  const colmo = new THREE.CylinderGeometry(.07, .09, 1, 14, 1).translate(0, .5, 0); { const u = colmo.attributes.uv; for (let i = 0; i < u.count; i++) { const x = u.getX(i); u.setXY(i, u.getY(i) * 3.2, x); } }
  jardins[2].add(espalha(colmo, matBambu, pes.length, (o, c, i) => { o.position.set(px(pes[i][0]), 0, pz(pes[i][1])); o.rotation.set((r() - .5) * .12, giro(), (r() - .5) * .12); o.scale.set(1, alt[i], 1); c.setHSL(.2, .25, .8 + r() * .15); }));
  const fina = folhaBambu(); jardins[2].add(espalha(fina, duplo({ color: 0x8a9a55 }), pes.length * 26, (o, c, i) => { const k = i / 26 | 0, a = giro(), d = .12 + r() * .75; o.position.set(px(pes[k][0]) + Math.cos(a) * d, alt[k] * (.45 + r() * .55), pz(pes[k][1]) + Math.sin(a) * d); o.rotation.set(-1.9 + r() * .7, -a - Math.PI / 2 + (r() - .5) * 1.2, 0); o.scale.setScalar(.45 + r() * .4); c.setHSL(.2 + r() * .06, .4, .5 + r() * .3); }));
  jardins[2].add(espalha(folhaBambu(), duplo({ color: 0xffffff }), 520, (o, c, i) => { o.p = naMoldura(r, 2.4, i < 34 ? .4 : -.05); deitada(o, .03 + r() * .05); o.scale.setScalar(.5 + r() * .5); c.setHSL(.11 + r() * .05, .45, .4 + r() * .2); }));
  // LAGO: pedrinhas na beira, vitórias-régias e carpas
  jardins[3].add(espalha(new THREE.IcosahedronGeometry(1, 2), matGran, 230, (o, c, i) => { const lado = i % 4, t = r() * 2 - 1, f = (r() - .35) * .5, s = .05 + r() * r() * .17; o.position.set(lado < 2 ? t * 5.3 : (lado === 2 ? -1 : 1) * (5.25 + f), s * .2, lado > 1 ? t * 7.3 : (lado ? -1 : 1) * (7.25 + f)); o.rotation.set(0, giro(), 0); o.scale.set(s, s * .55, s * (.7 + r() * .4)); c.setHSL(.09, .1 + r() * .1, .55 + r() * .4); }));
  const pad = new THREE.CircleGeometry(.34, 30, .25, 5.85); pad.rotateX(-Math.PI / 2); const pads = [[130, -170], [215, -205], [900, -160], [70, 1625], [165, 1680], [930, 1660], [-190, 700], [-230, 780], [1200, 600], [1240, 690]];
  jardins[3].add(espalha(pad, duplo({ color: 0x5d7d3c, roughness: .5 }), pads.length, (o, c, i) => { o.position.set(px(pads[i][0]), .1, pz(pads[i][1])); o.rotation.set(0, giro(), 0); o.scale.setScalar(.75 + r() * .5); c.setHSL(.25, .2, .7 + r() * .3); }));
  const mc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, side: THREE.DoubleSide }); mc.onBeforeCompile = q => { q.uniforms.uC = uCarpa; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nuniform float uC;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float v=position.z+.4;transformed.x+=sin(v*5.5-uC*4.6+modelMatrix[3][0])*.07*v*v*1.4+sin(v*3.-uC*4.6)*.012;}'); q.fragmentShader = q.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.12,.09),.22);'); };
  // [centro x, y, raio x, raio y, segundos por volta, tamanho]
  [[520, -165, 400, 55, 46, .95], [480, 1615, 420, 75, 52, 1.1], [560, 1640, 330, 50, -44, .85], [-190, 640, 60, 560, 70, 1.05], [1200, 760, 60, 560, -64, .95], [430, -200, 300, 40, -50, .8]].forEach((q, i) => { const m = new THREE.Mesh(carpa(i), mc); m.userData.q = q; m.scale.setScalar(q[5]); m.frustumCulled = false; jardins[3].add(m); carpas.push(m); });
  // OUTONO: folhas de bordo caídas em volta, algumas na areia
  const vermelha = (c) => c.setHSL(.005 + r() * .085, .8, .3 + r() * .2), bordo = folhaBordo(), mb = duplo({ color: 0xffffff }); jardins[4].add(espalha(bordo, mb, 260, (o, c, i) => { o.p = naMoldura(r, 2.6, i < 26 ? .45 : -.05); deitada(o, .04 + r() * .05); o.scale.setScalar(.7 + r() * .7); vermelha(c); }));
  // folhas que caem devagar (outono e bambuzal)
  caindo = espalha(bordo, mb, 7, (o, c) => vermelha(c)); caindo.v = Array.from({ length: 7 }, () => ({ x: (r() - .5) * 12, z: (r() - .5) * 16, y: r() * 6, f: r() * 6.28 })); cena.add(caindo);
}
function vivos(dt, j) {
  if (j === 3) { uCarpa.value += dt; for (const m of carpas) { const [cx, cy, rx, ry, seg] = m.userData.q, a = uCarpa.value / seg * 6.283 + cx, dx = -Math.sin(a) * rx * Math.sign(seg), dy = Math.cos(a) * ry * Math.sign(seg); m.position.set(px(cx + Math.cos(a) * rx), .035, pz(cy + Math.sin(a) * ry)); m.rotation.y = Math.atan2(-dx, -dy); } }
  if (j === 4) { const o = new THREE.Object3D(); caindo.v.forEach((p, i) => { p.y -= dt * .42; p.x += (Math.sin(p.f + p.y * 1.6) * .5 + .12) * dt; if (p.y < .05) { p.y = 5 + Math.random() * 3; p.x = (Math.random() - .5) * 11; p.z = (Math.random() - .5) * 15; } o.position.set(p.x, p.y, p.z); o.rotation.set(-1.2 + Math.sin(p.y * 2 + p.f) * .7, p.f + p.y * .8, Math.cos(p.y * 1.7) * .5); o.scale.setScalar(.8 * Math.min(1, p.y * 3)); o.updateMatrix(); caindo.setMatrixAt(i, o.matrix); }); caindo.instanceMatrix.needsUpdate = true; }
}
function fazerDecor() {
  decor = new THREE.Group(); cena.add(decor); PEDRAS.push(pedraNatural(5, .72), pedraNatural(12, .6), pedraNatural(31, .85));
  for (const [x, y, s, k, a] of ENFEITES) { const m = poe(decor, PEDRAS[k], matMusgo, px(x), s * .22, pz(y), s, a); m.userData.soEmPe = x < 300 && y > 1500; }      // deitado, esse canto fica atrás do título
  const l = lanterna(); l.position.set(px(95), 0, pz(1690)); l.rotation.y = .5; l.userData.soEmPe = true; decor.add(l); const l2 = lanterna(); l2.position.set(px(1230), 0, pz(-60)); l2.rotation.y = 1.8; decor.add(l2);
  noiteLuz = [l, l2].map(q => { const p = new THREE.PointLight(0xffa04a, 0, 9, 1.6); p.position.copy(q.position).setY(1.05); cena.add(p); return p; }); fazerJardins(); fazerPremios();
}

// enfeites de prêmio (desafios.js): ficam sobre uma laje, no canto de baixo
function fazerPremios() {
  const lugar = g => { g.position.set(px(790), 0, pz(1512)); g.visible = false; decor.add(g); g.userData.premio = true; return g; };
  lajota = lugar(new THREE.Group()); poe(lajota, PEDRAS[1], matGran, 0, .01, 0, [.7, .07, .62], .4);
  const torre = premios.torre = lugar(new THREE.Group()); let y = .04; const claras = [0x8f877a, 0xd8cfbd, 0x6f6a62, 0xe6dcc8].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 })); [[.46, .17, 0, 0], [.35, .15, .07, -.03], [.25, .13, -.03, .03], [.15, .1, .04, 0]].forEach(([s, h, dx, dz], i) => { y += h * .8; poe(torre, new THREE.IcosahedronGeometry(1, 5), claras[i], dx, y, dz, [s, h, s * .8], i * 1.1); y += h * .8; });
  const bacia = premios.bacia = lugar(new THREE.Group()), perfil = [[0, .08], [.34, .08], [.43, .2], [.46, .42], [.42, .46], [.36, .43], [.32, .3], [0, .27]].map(p => new THREE.Vector2(...p)); poe(bacia, new THREE.LatheGeometry(perfil, 40), matGran, 0, 0, 0);
  const agua = new THREE.Mesh(new THREE.CircleGeometry(.36, 36).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2f4a40, roughness: .06, metalness: .1 })); agua.position.y = .405; agua.receiveShadow = true; bacia.add(agua);
  const col = new THREE.MeshStandardMaterial({ color: 0xb79a5c, roughness: .6 }); poe(bacia, new THREE.CylinderGeometry(.022, .022, 1.05, 10).rotateZ(Math.PI / 2), col, .1, .5, .12); poe(bacia, new THREE.CylinderGeometry(.07, .06, .13, 16), col, -.3, .51, .12);
  // tsuru: dobradura em faces retas
  const V3 = { c: [0, .3, 0], b: [0, .1, 0], f: [0, .2, .2], t: [0, .2, -.2], e: [.13, .17, 0], d: [-.13, .17, 0], ae: [.72, .42, -.12], ad: [-.72, .42, -.12], p: [0, .5, .52], q: [0, .36, .72], r: [0, .5, -.62] }, pos = [];
  for (const t of ['cfe', 'cdf', 'cet', 'ctd', 'bef', 'bfd', 'bte', 'bdt']) for (const k of t) pos.push(...V3[k]);
  const tri = (...l) => { for (const k of l) pos.push(...(Array.isArray(k) ? k : V3[k])); };
  tri('ae', [.02, .3, .2], [.02, .27, -.2]); tri('ad', [-.02, .27, -.2], [-.02, .3, .2]);                       // asas
  tri('p', [.05, .22, .1], [0, .2, .22]); tri('p', [0, .2, .22], [-.05, .22, .1]); tri('p', 'q', [.03, .55, .36]); tri('p', [-.03, .55, .36], 'q');      // pescoço e bico
  tri('r', [.05, .22, -.1], [0, .2, -.22]); tri('r', [0, .2, -.22], [-.05, .22, -.1]);                              // cauda
  const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gt.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); gt.computeVertexNormals();
  const tsuru = premios.tsuru = lugar(new THREE.Group()); poe(tsuru, gt, new THREE.MeshStandardMaterial({ color: 0xf1e9da, roughness: .8, side: THREE.DoubleSide, flatShading: true }), 0, .06, 0, 1.05, -2.5);
  poe(tsuru, new THREE.CylinderGeometry(.62, .66, .1, 36), matMad, 0, .05, 0);                                       // bandeja de madeira escura, para o papel claro aparecer
}
// o seixo escolhido: textura, brilho e quanto clareia à noite
const seixos = {};
function trocarSeixo(nome) {
  if (!seixos.rio) seixos.rio = { map: bola.material.map, luz: 1 };
  if (!seixos[nome]) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), r = Zen.sorteio(Zen.semente('seixo ' + nome)), [base, nuvem, veio, qtd] = { jade: ['#3f7d5c', ['130,190,150', '20,70,48'], '200,230,205', 4], marmore: ['#a8a39a', ['205,200,190', '110,110,112'], '52,52,58', 8], ambar: ['#b5651a', ['246,176,70', '98,40,8'], '255,214,130', 3] }[nome];
    g.fillStyle = base; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 256, q = 18 + r() * 60, cor = nuvem[r() < .55 ? 0 : 1]; for (const dx of [-512, 0, 512]) { const d = g.createRadialGradient(x + dx, y, 0, x + dx, y, q); d.addColorStop(0, `rgba(${cor},.22)`); d.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = d; g.fillRect(x + dx - q, y - q, q * 2, q * 2); } }
    for (let i = 0; i < qtd; i++) { g.strokeStyle = `rgba(${veio},${.25 + r() * .4})`; g.lineWidth = .8 + r() * 2.6; g.beginPath(); const y0 = 20 + r() * 216, a = 8 + r() * 30, k = 1 + Math.floor(r() * 2), f = r() * 6; for (let x = 0; x <= 512; x += 8) g.lineTo(x, y0 + Math.sin(x / 512 * 6.283 * k + f) * a + Math.sin(x / 512 * 6.283 * 5 + f) * 4); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; seixos[nome] = { map: t, luz: .1 };
  }
  bola.material.map = seixos[nome].map; return seixos[nome].luz;
}

function fazerPecas() {
  // seixo polido, com veios
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), r = Zen.sorteio(9); g.fillStyle = '#34322f'; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < .5 ? '255,245,225' : '0,0,0'},${r() * .07})`; g.fillRect(r() * 512, r() * 256, 1 + r() * 3, 1 + r() * 2); }
  for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(236,226,206,${.25 + r() * .45})`; g.lineWidth = .8 + r() * 3; g.beginPath(); const y0 = 30 + r() * 196, a = 8 + r() * 26, q = 1 + Math.floor(r() * 2), f = r() * 6; for (let x = 0; x <= 512; x += 8) g.lineTo(x, y0 + Math.sin(x / 512 * 6.283 * q + f) * a); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  bola = new THREE.Mesh(new THREE.SphereGeometry(R * E, 40, 28), new THREE.MeshPhysicalMaterial({ map: t, roughness: .3, clearcoat: .8, clearcoatRoughness: .12 })); bola.castShadow = true; cena.add(bola);
  // forquilha: um galho em U, com o elástico amarrado nas pontas
  forq = new THREE.Group(); cena.add(forq);
  const curva = new THREE.CatmullRomCurve3([[-.47, .56, .01], [-.46, .36, 0], [-.4, .14, .01], [-.2, -.03, 0], [0, -.08, 0], [.2, -.03, -.01], [.4, .14, 0], [.46, .36, .01], [.48, .56, 0]].map(p => new THREE.Vector3(...p)));
  const tubo = new THREE.TubeGeometry(curva, 40, .062, 12); { const u = tubo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1.5, u.getY(i) * .5); } poe(forq, tubo, matMad, 0, 0, 0);
  const corda = new THREE.MeshStandardMaterial({ color: 0xcdb98f, roughness: .95 });
  for (const [x, z] of [[-.47, .01], [.48, 0]]) { poe(forq, new THREE.SphereGeometry(.066, 14, 10), matMad, x, .56, z, [1, .6, 1]); for (let i = 0; i < 3; i++) poe(forq, new THREE.TorusGeometry(.066, .013, 8, 18).rotateX(Math.PI / 2), corda, x, .47 + i * .024, z); }
  const borracha = new THREE.MeshStandardMaterial({ color: 0x5a2f22, roughness: .55 }); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 10), borracha); m.castShadow = true; cena.add(m); elast.push(m); }
  bolsa = new THREE.Mesh(new THREE.CylinderGeometry(R * E * 1.1, R * E * 1.1, .2, 20, 1, true, -1.15, 2.3), new THREE.MeshStandardMaterial({ color: 0x6d432a, roughness: .8, side: THREE.DoubleSide })); bolsa.castShadow = true; cena.add(bolsa);
  // pétalas
  const pg = new THREE.PlaneGeometry(.13, .19, 4, 6), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const v = pp.getY(i) / .19 + .5, x = pp.getX(i) * Math.sin(Math.PI * Math.min(.97, .12 + v * .8)) * 1.15; pp.setXYZ(i, x, pp.getY(i), x * x * 7 + (v - .5) * (v - .5) * .12); } pg.computeVertexNormals();
  petalas = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .7, side: THREE.DoubleSide }), NPET); petalas.setColorAt(0, new THREE.Color(1, 1, 1)); petalas.castShadow = true; petalas.frustumCulled = false; petalas.count = 0; petalas.lista = []; cena.add(petalas);
  // pontilhado da mira: contas claras com borda escura, para aparecer na areia clara e na escura
  const conta = (cor, n) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: .9 }), n); m.frustumCulled = false; m.count = 0; cena.add(m); return m; };
  pontos = conta(0x3a2a1c, NPON); marcas = conta(0x7c6a4e, NPON);
}

/* ======================= montagem geral ======================= */

function ambiente() {
  const s = new THREE.Scene(), ceuM = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 vD;void main(){float y=normalize(vD).y;vec3 c=mix(vec3(1.25,1.12,.92),vec3(.78,.86,.9),smoothstep(0.,.8,y));c=mix(vec3(.5,.42,.3),c,smoothstep(-.12,.06,y));gl_FragColor=vec4(c,1.);}' })); s.add(ceuM);
  const pn = (cor, k, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  pn(0xfff1d8, 16, 2.6, 2.6, [-6, 9, -5]); pn(0x3b4a2a, .5, 9, 5, [9, 3, -4]); pn(0x44552f, .5, 7, 6, [-10, 3, 5]); pn(0xffffff, 4, 5, 1.2, [3, 10, 5]);
  const g = new THREE.PMREMGenerator(R3), t = g.fromScene(s, .02).texture; g.dispose(); return t;
}
const respira = () => new Promise(r => setTimeout(r, 0));
async function preparar() {
  const tempos = J3.tempos = []; let tm = performance.now(); const marco = n => { const a = performance.now(); tempos.push(n + ' ' + (a - tm | 0)); tm = a; };
  movel = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600;
  const cv = document.createElement('canvas'); cv.id = 'quadro3d'; cv.setAttribute('aria-hidden', 'true');
  R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFShadowMap; R3.toneMapping = THREE.ACESFilmicToneMapping; J3.canvas = cv;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); J3.pronto = false; J3.falhou = true; cv.hidden = true; if (fase && fase.aoPerder) fase.aoPerder(); });
  const nomes = location.protocol === 'file:' ? [] : [['md', 'madeira-diff', 1], ['mn', 'madeira-nor', 0], ['pd', 'pedra-diff', 1], ['pn', 'pedra-nor', 0]];
  await Promise.all(nomes.map(async ([k, n, c]) => { texM[k] = await textura(n, c); }));
  marco('texturas'); await respira(); cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(22, 1, 1, 200); cena.environment = ambiente(); marco('ambiente'); await respira();
  sol = new THREE.DirectionalLight(0xffe6bf, 3); sol.position.set(-9, 10, -7.5); sol.castShadow = true; sol.shadow.mapSize.setScalar(movel ? 1536 : 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 3; cena.add(sol, sol.target);
  ceu = new THREE.HemisphereLight(0xf2f0e6, 0xb79f78, .4); cena.add(ceu);
  materiais(); fazerAreia(); marco('areia'); await respira(); fazerDecor(); marco('decor'); await respira(); fazerPecas(); marco('pecas'); await respira();
  V = Visual.montar({ R: R3, cena, cam, movel, suaviza: 4, cantos: false, brilho: { forca: .12, raio: .5, limiar: 1 }, grade: { vinheta: .22, cor: 1.04, contraste: 1.04 } }); J3.V = V;
  if (movel) V.nivel = 1;
  // prepara os materiais sem travar a tela; o esmalte entra por uma peça provisória
  const prova = new THREE.Group(); for (const m of [matEsm[0], matFrisa[0], matGran, matPed]) { const q = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1), m); q.castShadow = q.receiveShadow = true; prova.add(q); } cena.add(prova);
  R3.setSize(64, 64, false); V.ajustar(64, 64, 1);
  if (R3.compileAsync) {                                         // compila para o mesmo destino que o acabamento usa; senão compilaria tudo de novo
    const filtros = new THREE.Scene(), pl = new THREE.PlaneGeometry(2, 2), inclui = m => { if (m && m.isMaterial) { const q = new THREE.Mesh(pl, m); q.frustumCulled = false; filtros.add(q); } };
    for (const p of V.composer.passes) for (const v of Object.values(p)) Array.isArray(v) ? v.forEach(inclui) : inclui(v);
    for (const m of [assa, sela, apaga]) m.visible = true;
    R3.setRenderTarget(V.composer.renderTarget1); const juntos = [R3.compileAsync(cena, cam), R3.compileAsync(quadCena, quadCam), R3.compileAsync(filtros, quadCam)]; R3.setRenderTarget(null); marco('pedir'); await Promise.all(juntos); marco('compilar');
    for (const m of [assa, sela, apaga]) m.visible = false;
  }
  // um quadro pequeno e escondido, com tudo à vista: assim o primeiro lançamento não engasga
  cam.position.set(0, 40, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); areia.scale.set(26, 1, 26);
  const nada = new THREE.Matrix4(); for (const m of [petalas, pontos, marcas]) { m.setMatrixAt(0, nada); m.count = 1; } noAlvo(rtBase, assa, true); marco('assar'); await respira(); noAlvo(rtRastro, apaga, true); noAlvo(rtRastro, sela); marco('rastro'); await respira(); V.composer.render(); R3.getContext().finish(); marco('quadro'); for (const m of [petalas, pontos, marcas]) m.count = 0;
  cena.remove(prova); prova.children[0].geometry.dispose();
}

/* ======================= uma fase ======================= */

/* montar(F, canvas): F é a fase de okay_game.js; canvas é a tela que recebe os toques (fica transparente por cima). */
function montar(F, canvas, material, aoPerder) {
  if (fase) fase.destruir();
  const T = { aoPerder }, grupo = new THREE.Group(), pecas = [], v3 = new THREE.Vector3(), o3 = new THREE.Object3D(), q3 = new THREE.Quaternion(), eixo = new THREE.Vector3(), mat4 = new THREE.Matrix4(); cena.add(grupo); fase = T;
  if (J3.canvas.parentNode !== canvas.parentNode) canvas.parentNode.insertBefore(J3.canvas, canvas); J3.canvas.hidden = false;
  const jard = Math.max(0, Math.min(4, Math.floor((F.fase - 1) / 10))), JD = JARDINS[jard]; let L = LUZES[F.dif] || LUZES.facil; T.jardim = JD.nome;
  jardins.forEach((g, i) => { g.visible = i === jard; }); caindo.visible = jard === 4 && !Zen.menosMovimento;
  const gosto = Zen.Desafios ? Zen.Desafios.D : {}, luzSeixo = trocarSeixo(gosto.seixo || 'rio'); for (const k in premios) premios[k].visible = k === gosto.enfeite; lajota.visible = gosto.enfeite === 'torre' || gosto.enfeite === 'bacia';
  uA.uMargem.value = JD.margem; areia.material.color.set(JD.areia); vivos(0, jard);
  let nAlvo = 0; const comeco = (F.fase * 7) % ESMALTES.length;
  F.formas.forEach((f, k) => {
    const g = new THREE.Group(); g.position.set(px(f.x), 0, pz(f.y)); grupo.add(g);
    if (f.alvo) {
      const c = (comeco + nAlvo++) % ESMALTES.length, fino = f.rr < 9 || f.tipo === 'barra';
      poe(g, bloco(f, 46, Math.min(9, f.rr * .6)), matEsm[c], 0, 0, 0);
      if (!fino) { const d = f.br * .2 + 5, e = { ...f, rr: Math.max(3, f.rr * .7), v: f.v.length > 1 ? f.v.map(([x, y]) => [f.x + (x - f.x) * .56, f.y + (y - f.y) * .56]) : f.v }; if (f.v.length === 1) e.rr = f.rr - d; poe(g, bloco(e, 49, 3), matFrisa[c], 0, 0, 0); }
      pecas.push({ g, c });
    } else {
      const pedra = material[k] === 'pedra', geo = bloco(f, pedra ? 50 : 44, Math.min(pedra ? 8 : 5, f.rr * .7)); uvReta(geo, f, pedra ? .45 : .5); poe(g, geo, pedra ? matGran : material[k] === 'bambu' ? matBambu : matMad, 0, 0, 0); pecas.push({ g, c: -1 });
    }
  });
  petalas.lista.length = 0; petalas.count = 0; for (const o of uA.uO.value) o.w = 0;
  let W = 1, H = 1, deitado = false, jac = null, ultB = null, ang = 0, angAlvo = 0, sobe = 0, solto = 9, solForca = 0, solDir = [0, -1], poeira = 99, caminhoDe = null, marcaDe = null, t0 = 0;

  // mapa de altura da areia para esta fase
  function assar() {
    let nv = 0, nf = 0; const D = uAssa.uD.value.image.data, L2 = MAXV * 4; const pf = (pts, rr, faixa) => { if (nf >= MAXF || nv + pts.length > MAXV) return; D.set([nv, pts.length, rr * E, faixa], nf++ * 4); for (const [x, y] of pts) D.set([px(x), pz(y)], L2 + nv++ * 4); };
    for (const f of F.formas) pf(f.v, f.rr, .68);
    pf([[F.x, F.y]], R + 4, .51); for (const [x, y, s] of ENFEITES.slice(0, movel ? 5 : 11)) if (!(deitado && x < 300 && y > 1500)) pf([[x, y]], s * 88, .68);
    uAssa.uD.value.needsUpdate = true; uAssa.uN.value = nf; uAssa.uGira.value = deitado ? 1 : 0; noAlvo(rtBase, assa, true);
  }
  T.medir = (w, h, dpr, m, deit) => {
    W = w; H = h; const virou = deit !== deitado; deitado = deit; T.deitado = deit; cam.aspect = w / h;
    // enquadra o campo inteiro na área livre entre os botões: câmera quase a prumo, com um toque de inclinação
    const inc = 17 * Math.PI / 180, bx = deit ? Math.sin(inc) : 0, bz = deit ? 0 : Math.sin(inc), cantos = [[0, 0], [1000, 0], [0, 1400], [1000, 1400]];
    const caixa = d => { cam.clearViewOffset(); cam.up.set(deit ? -1 : 0, 0, deit ? 0 : -1); cam.position.set(bx * d, Math.cos(inc) * d, bz * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (const [x, y] of cantos) { v3.set(px(x), 0, pz(y)).project(cam); const sx = (v3.x + 1) / 2 * w, sy = (1 - v3.y) / 2 * h; a = Math.min(a, sx); b = Math.max(b, sx); c = Math.min(c, sy); e = Math.max(e, sy); } return [a, b, c, e]; };
    const lw = Math.max(60, w - m.esq - m.dir), lh = Math.max(60, h - m.topo - m.base); let lo = 8, hi = 160; for (let i = 0; i < 26; i++) { const d = (lo + hi) / 2, [a, b, c, e] = caixa(d); if (b - a > lw || e - c > lh) lo = d; else hi = d; }
    const [a, b, c, e] = caixa(hi), dx = m.esq + lw / 2 - (a + b) / 2, dy = m.topo + lh / 2 - (c + e) / 2; cam.setViewOffset(w, h, -dx, -dy, w, h); cam.updateProjectionMatrix();
    // quanto de chão aparece: a areia cobre tudo, com folga
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [sx, sy] of [[0, 0], [w, 0], [0, h], [w, h]]) { const p = chao(sx, sy); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    const tam = Math.max(x1 - x0, z1 - z0) + 1.5; uAssa.uCentro.value.set((x0 + x1) / 2, (z0 + z1) / 2); uAssa.uTam.value = tam; areia.scale.set(tam, 1, tam); areia.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const s = sol.shadow.camera, q = Math.min(tam / 2 + 1, 13); s.left = s.bottom = -q; s.right = s.top = q; s.near = 1; s.far = 45; s.updateProjectionMatrix(); porSol();
    for (const o of decor.children) if (!jardins.includes(o) && !o.userData.premio) o.visible = !(deit && o.userData.soEmPe);
    R3.setSize(w, h, false); V.ajustar(w, h, Math.min(dpr, 2)); assar(); noAlvo(rtRastro, apaga, true); poeira = 99; ultB = null;
    const p0 = T.tela(F.x, F.y), p1 = T.tela(F.x + 10, F.y), p2 = T.tela(F.x, F.y + 10); jac = [(p1[0] - p0[0]) / 10, (p2[0] - p0[0]) / 10, (p1[1] - p0[1]) / 10, (p2[1] - p0[1]) / 10]; if (virou) caminhoDe = marcaDe = null;
  };
  function chao(sx, sy) { v3.set(sx / W * 2 - 1, 1 - sy / H * 2, .5).unproject(cam); const d = v3.sub(cam.position), k = d.y < -1e-4 ? -cam.position.y / d.y : 50; return new THREE.Vector3(cam.position.x + d.x * k, 0, cam.position.z + d.z * k); }
  T.tela = (x, y) => { v3.set(px(x), R * E, pz(y)).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
  // direção do dedo na tela -> direção no chão, já descontando a inclinação da câmera
  T.direcao = (sx, sy) => { const [a, b, c, d] = jac, k = a * d - b * c; return [(d * sx - b * sy) / k, (a * sy - c * sx) / k]; };
  const porSol = () => deitado ? sol.position.set(-7.5, L.alt, 9) : sol.position.set(-9, L.alt, -7.5);
  T.cores = C => {
    const claro = (C.areia[0] + C.areia[1] + C.areia[2]) / 765, n = claro < .5; T.noite = n;
    L = n ? LUZES.noite : LUZES[F.dif] || LUZES.facil; sol.color.set(L.sol); sol.intensity = L.f; ceu.intensity = L.ceu; cena.environmentIntensity = L.amb; uA.uSombraF.value = L.sombra * JD.folhas; porSol();
    bola.material.color.setScalar(1 + (L.seixo - 1) * luzSeixo);
    noiteLuz.forEach(l => { l.intensity = L.lant; }); matLant.emissiveIntensity = L.brilho; pontos.material.color.set(n ? 0xf6e3bd : 0x35271b); marcas.material.color.set(n ? 0xb59c72 : 0x7a6545);
  };
  T.bater = (ev, f, k) => {
    if (!f.alvo) { onda(ev.x, ev.y, .5, .16, 0); return; }
    onda(f.x, f.y, 1.4, .34, f.br * E * .7);
    const c1 = new THREE.Color(ESMALTES[pecas[k].c]), c2 = new THREE.Color(0xf0cdbd), c = new THREE.Color();
    for (let i = 0; i < 26; i++) { if (petalas.lista.length >= NPET) petalas.lista.shift(); const a = Math.random() * 6.283, r = Math.random() * f.br * .8, q = .5 + Math.random() * 1.7; c.copy(c1).lerp(c2, Math.random() * .85);
      petalas.lista.push({ x: px(f.x + Math.cos(a) * r), y: .1 + Math.random() * .4, z: pz(f.y + Math.sin(a) * r), vx: Math.cos(a) * q - ev.nx * .8, vy: 1.2 + Math.random() * 2.2, vz: Math.sin(a) * q - ev.ny * .8, a: Math.random() * 6, b: Math.random() * 6, g: (Math.random() - .5) * 9, f: Math.random() * 6, t: 0, dur: 2.6 + Math.random() * 2.2, s: .7 + Math.random() * .7, r: c.r, gg: c.g, bb: c.b }); }
  };
  const ondas = []; function onda(x, y, dur, forca, r0, alcance = 1.5, atraso = 0) { if (Zen.menosMovimento) return; if (ondas.length >= NOND) ondas.shift(); ondas.push({ x: px(x), z: pz(y), t: -atraso, dur, forca, r0, alcance }); }
  T.vitoria = (x, y) => { for (let i = 0; i < 4; i++) onda(x, y, 3.2, .3, .1, 15, i * .34); };
  T.soltar = m => { solto = 0; solForca = m.forca; solDir = [m.dx, m.dy]; };
  T.zerar = () => { ondas.length = 0; petalas.lista.length = 0; poeira = 99; noAlvo(rtRastro, apaga, true); };

  const cil = (m, a, b, r) => { m.position.addVectors(a, b).multiplyScalar(.5); eixo.subVectors(b, a); const l = Math.max(eixo.length(), 1e-3); eixo.divideScalar(l); m.quaternion.setFromUnitVectors(o3.up, eixo); m.scale.set(r, l, r); };
  const pa = new THREE.Vector3(), pb = new THREE.Vector3(), pc = new THREE.Vector3();
  function contas(malha, pts, passo, raio, some) {
    let n = 0, falta = 26, total = 0, andou = 0; if (pts) for (let i = 0; i + 1 < pts.length; i++) total += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    if (pts) for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], d = Math.hypot(bx - ax, by - ay); if (!d) continue;
      let t = falta; for (; t < d && n < NPON; t += passo) { const r = raio * (some ? 1 - .55 * (andou + t) / total : 1) * E; mat4.makeScale(r, r * .5, r).setPosition(px(ax + (bx - ax) * t / d), .06, pz(ay + (by - ay) * t / d)); malha.setMatrixAt(n++, mat4); }
      falta = t - d; andou += d; }
    malha.count = n; malha.instanceMatrix.needsUpdate = true;
  }

  /* estado do quadro: { dt, estado, mira, caminho, marca, bola: {x, y, alfa}, A } */
  T.desenhar = (s, calmo) => {
    const dt = s.dt; t0 += dt; if (!Zen.menosMovimento) { uA.uT.value += dt; vivos(dt, jard); }
    pecas.forEach((p, k) => { const a = s.A[k], v = suave(a.entra) * (1 - suave(a.some)); p.g.visible = v > .004; const q = .7 + .3 * v; p.g.scale.set(q * (1 + a.treme * .04), Math.max(.01, v) * (1 - a.treme * .05), q * (1 + a.treme * .04)); p.g.position.y = -.5 * (1 - suave(a.entra)) * E; });
    // bola: rola de verdade pela distância que andou
    const b = s.bola, x = px(b.x), z = pz(b.y), naMira = s.estado === 'mira';
    if (ultB && !naMira) { const dx = x - ultB[0], dz = z - ultB[1], d = Math.hypot(dx, dz); if (d > 1e-5 && d < 3) { eixo.set(dz / d, 0, -dx / d); q3.setFromAxisAngle(eixo, d / (R * E)); bola.quaternion.premultiply(q3); if (b.alfa > .6) { uSela.uA.value.set(ultB[0], ultB[1]); uSela.uB.value.set(x, z); noAlvo(rtRastro, sela); poeira = 0; } } }
    ultB = [x, z]; bola.position.set(x, R * E + (naMira ? (1 - b.alfa) * .7 : 0), z); bola.scale.setScalar(Math.max(.001, naMira ? .4 + .6 * b.alfa : b.alfa)); bola.visible = b.alfa > .01;
    if (poeira < 14) { poeira += dt; apaga.material.uniforms.uK.value = dt * .085; noAlvo(rtRastro, apaga); }
    // forquilha: gira com a mira, afunda na areia durante o voo e volta
    if (s.mira) angAlvo = Math.atan2(-s.mira.dy, s.mira.dx) - Math.PI / 2; let dif = (angAlvo - ang) % (2 * Math.PI); if (dif > Math.PI) dif -= 2 * Math.PI; if (dif < -Math.PI) dif += 2 * Math.PI; ang += dif * (s.mira ? 1 - Math.exp(-dt * 30) : 1);
    solto += dt; const quer = naMira || solto < .3 ? 1 : 0; sobe += trava(quer - sobe, -dt * 3.2, dt * 3.2); const alt = suave(sobe); forq.position.set(px(F.x), -.72 * (1 - alt), pz(F.y)); forq.rotation.y = ang; forq.visible = alt > .01; forq.updateMatrixWorld();
    pa.set(-.47, .5, .01).applyMatrix4(forq.matrixWorld); pb.set(.48, .5, 0).applyMatrix4(forq.matrixWorld);
    const segura = naMira, balanco = Math.exp(-solto * 9) * Math.cos(solto * 62) * solForca * .5; let dx = s.mira ? s.mira.dx : Math.sin(-ang), dy = s.mira ? s.mira.dy : -Math.cos(ang);
    if (segura && b.alfa > .5) pc.set(x - dx * R * E * .95, R * E + .03, z - dy * R * E * .95); else { pc.addVectors(pa, pb).multiplyScalar(.5); pc.x += solDir[0] * balanco; pc.z += solDir[1] * balanco; }
    const estica = s.mira ? s.mira.forca : 0; elast.forEach((m, i) => { m.visible = alt > .3; cil(m, i ? pb : pa, pc, .03 - .013 * estica); });
    bolsa.visible = alt > .3; bolsa.position.copy(pc); if (segura) bolsa.position.set(x, R * E + .02, z); else bolsa.position.addScaledVector(eixo.set(dx, 0, dy), R * E); bolsa.rotation.set(0, Math.atan2(-dx, -dy), 0);
    // pontilhados
    if (s.caminho !== caminhoDe) { caminhoDe = s.caminho; contas(pontos, caminhoDe, 30, 6.2, true); } if (s.marca !== marcaDe) { marcaDe = s.marca; contas(marcas, marcaDe, 36, 4, false); }
    // ondas na areia
    for (let i = ondas.length - 1; i >= 0; i--) { ondas[i].t += dt; if (ondas[i].t > ondas[i].dur) ondas.splice(i, 1); }
    uA.uO.value.forEach((u, i) => { const o = ondas[i]; if (!o || o.t <= 0) { u.w = 0; return; } const t = o.t / o.dur; u.set(o.x, o.z, o.r0 + o.alcance * (1 - (1 - t) * (1 - t)), o.forca * (1 - t) * Math.min(1, t * 12)); });
    // pétalas: sobem, planam, pousam e somem
    const L = petalas.lista, cor = new THREE.Color(); for (let i = L.length - 1; i >= 0; i--) { const p = L[i]; p.t += dt; if (p.t > p.dur) { L.splice(i, 1); continue; } const at = Math.exp(-dt * 2.1), chaoP = p.y <= .035 && p.vy <= 0; p.vx *= at; p.vz *= at; p.vy = (p.vy - 3.4 * dt) * at; if (chaoP) { p.y = .035; p.vx *= .8; p.vz *= .8; p.a += (Math.PI / 2 - p.a) * Math.min(1, dt * 8); } else { p.a += p.g * dt * .6; p.b += p.g * dt * .5; p.x += Math.sin(p.t * 5 + p.f) * dt * .35 + dt * .22; } p.x += p.vx * dt; p.y = Math.max(.035, p.y + p.vy * dt); p.z += p.vz * dt; }
    L.forEach((p, i) => { o3.position.set(p.x, p.y, p.z); o3.rotation.set(p.a, p.b, 0, 'YXZ'); o3.scale.setScalar(p.s * Math.min(1, (p.dur - p.t) * 2)); o3.updateMatrix(); petalas.setMatrixAt(i, o3.matrix); petalas.setColorAt(i, cor.setRGB(p.r, p.gg, p.bb)); }); petalas.count = L.length; petalas.instanceMatrix.needsUpdate = true; if (petalas.instanceColor) petalas.instanceColor.needsUpdate = true;
    T.mexe = ondas.length > 0 || L.length > 0 || poeira < 14 || (sobe > 0 && sobe < 1) || solto < .6;
    if (calmo || t0 < 1.5) V.composer.render(); else V.render();        // parado ou recém-aberto, desenha menos vezes e não conta para a medida de velocidade
  };
  T.destruir = () => { cena.remove(grupo); grupo.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); if (fase === T) { fase = null; J3.canvas.hidden = true; } };
  return T;
}
})();
