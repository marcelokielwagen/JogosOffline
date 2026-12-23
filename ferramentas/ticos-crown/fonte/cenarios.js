'use strict';
// Cenários do reino: 20 lugares (paleta, árvore, clima) que valem para todos os modos, cada um de dia, à tarde e à noite.
// Aqui também ficam as peças comuns do visual: céu com nuvens/sol/estrelas/aurora, água e lava animadas, clima (neve, pétalas,
// brasas, bolhas...), luz com sombra, árvores de cada lugar e a paisagem pintada do mapa e do fundo das joias.
const CEN = {
  vila:      { nome: 'Vila Maldita',          chao: 0x4c5232, rua: 0x8c7e6c, ceuT: 0x30242a, ceuH: 0xc67c4c, copa: 0x3e4c28, copa2: 0x5e6030, telha: 0x54262c, parede: 0x9c8e7a, muro: 0x83786c, monte: 0x4c4438, agua: 0x2c5054, arv: 'redonda', clima: 'cinza', pal: [0xb02a3c, 0x46789e, 0xcc9640, 0x4e8c5e, 0x7e4ea4] },
  feira:     { nome: 'Feira das Sombras',     chao: 0x565030, rua: 0x94826a, ceuT: 0x33262c, ceuH: 0xd09058, copa: 0x4a4c28, copa2: 0x8a6428, telha: 0x2e4654, parede: 0xa4927a, muro: 0x86766c, monte: 0x504634, agua: 0x2c5054, arv: 'redonda', clima: 'cinza', pal: [0xb8482c, 0xcc9640, 0x3e7896, 0x9c3c68, 0x4e8c5e] },
  fazenda:   { nome: 'Moinho Abandonado',     chao: 0x6c6434, rua: 0x86704e, ceuT: 0x3a3030, ceuH: 0xd4a064, copa: 0x4c5428, copa2: 0x726c30, telha: 0x5a3224, parede: 0xa09076, muro: 0x7c6c56, monte: 0x5c5434, agua: 0x30524e, arv: 'redonda', clima: 'cinza', pal: [0xa8502c, 0xc4943c, 0x6c8444, 0x40788c, 0x8c6440] },
  floresta:  { nome: 'Floresta Assombrada',   chao: 0x2e4030, rua: 0x6e6050, ceuT: 0x1c2428, ceuH: 0x76887a, copa: 0x263e2c, copa2: 0x42603c, telha: 0x3a3040, parede: 0x868878, muro: 0x666c62, monte: 0x2c3c34, agua: 0x264a44, arv: 'redonda', clima: 'vagalume', fogo: 0x7cffa0, pal: [0x6e4a9c, 0x3c9c74, 0xa84a70, 0x3e6e9c, 0x9cac48] },
  deserto:   { nome: 'Tumbas do Deserto',     chao: 0xa88252, rua: 0x9a7448, ceuT: 0x5a4236, ceuH: 0xe4b078, copa: 0x4c5c38, copa2: 0x9c4a50, telha: 0x8c4c28, parede: 0xb89868, muro: 0xa08058, monte: 0x94703f, agua: 0x2c6464, arv: 'cacto', clima: 'areia', pal: [0xc47a2c, 0x2e8488, 0xa8442c, 0xc8a458, 0x64508c] },
  neve:      { nome: 'Vale do Inverno',       chao: 0xb6bec6, rua: 0x808a94, ceuT: 0x48525e, ceuH: 0xbcc4ca, copa: 0x2a4038, copa2: 0xdce2e6, telha: 0x38444e, parede: 0xa6a8a8, muro: 0x7c848c, monte: 0x8e98a2, agua: 0x365664, arv: 'pinheiro', neve: true, clima: 'neve', fogo: 0x8cd4ff, pal: [0x4c8cb4, 0xc4ccd0, 0x3c6496, 0x6cb0b8, 0x74688c] },
  vulcao:    { nome: 'Vulcão em Chamas',      chao: 0x3c3030, rua: 0x625048, ceuT: 0x200e10, ceuH: 0xc05424, copa: 0x4a3c3c, copa2: 0xd84c14, telha: 0x6c241a, parede: 0x7c6c68, muro: 0x5c4c4a, monte: 0x302526, agua: 0xff5a10, lava: true, arv: 'rocha', clima: 'brasa', pal: [0xc4481a, 0xcc8a20, 0xa82430, 0xc8a440, 0x643c94] },
  pantano:   { nome: 'Pântano Sombrio',       chao: 0x444c2e, rua: 0x6e6040, ceuT: 0x222c28, ceuH: 0x949c66, copa: 0x48562a, copa2: 0x64702e, telha: 0x4e3424, parede: 0x908868, muro: 0x5e6450, monte: 0x36422e, agua: 0x46582a, arv: 'morta', clima: 'vagalume', fogo: 0xa0ff70, pal: [0x6c9038, 0x3c7858, 0xa8982e, 0x60487c, 0x2e9080] },
  cristal:   { nome: 'Minas de Cristal',      chao: 0x3c3642, rua: 0x6c6470, ceuT: 0x18131e, ceuH: 0x74506e, copa: 0x369a9e, copa2: 0xa03e72, telha: 0x4c2c48, parede: 0x86808c, muro: 0x625a68, monte: 0x322c3a, agua: 0x2a7478, arv: 'cristal', clima: 'brilho', estrelas: .5, fogo: 0xc070ff, pal: [0x329c9c, 0xb04480, 0x6450a8, 0xc09c48, 0x409c70] },
  dragao:    { nome: 'Covil do Dragão',       chao: 0x3c2e2e, rua: 0x564440, ceuT: 0x160809, ceuH: 0xac3c1a, copa: 0x322628, copa2: 0x8a2c18, telha: 0x641820, parede: 0x7c6c6a, muro: 0x544646, monte: 0x2a1f20, agua: 0xff4a10, lava: true, arv: 'morta', clima: 'brasa', estrelas: .2, pal: [0xa82230, 0x603090, 0xc07c1c, 0x50403c, 0xac4460] },
  praia:     { nome: 'Costa dos Naufrágios',  chao: 0xa28e6a, rua: 0x84704e, ceuT: 0x33434c, ceuH: 0xccA078, copa: 0x38502e, copa2: 0x58682e, telha: 0x4a3c34, parede: 0x9a9080, muro: 0x847660, monte: 0x505a4c, agua: 0x205e62, arv: 'palmeira', clima: 'cinza', pal: [0x2a8488, 0xb45c40, 0xc8a452, 0x42805c, 0x984a68] },
  cerejeira: { nome: 'Jardim de Sangue',      chao: 0x4c4c38, rua: 0x8c7a6c, ceuT: 0x2e1e26, ceuH: 0xc07466, copa: 0x8c2030, copa2: 0xb83e46, telha: 0x34282e, parede: 0xa49488, muro: 0x7c6e6a, monte: 0x4c4440, agua: 0x2e4c50, arv: 'cerejeira', clima: 'petala', pal: [0xb03e58, 0xc08c80, 0x5c8450, 0x8c2038, 0x58789c] },
  oceano:    { nome: 'Reino Afogado',         chao: 0x345450, rua: 0x787c68, ceuT: 0x061a22, ceuH: 0x2e7470, copa: 0x8c4a3a, copa2: 0xa88448, telha: 0x344e50, parede: 0x7c9088, muro: 0x526c68, monte: 0x1e4448, agua: 0x1c6a70, arv: 'coral', clima: 'bolha', mar: true, fogo: 0x6cffe0, pal: [0xb0563e, 0x2a9090, 0xc09a4a, 0x545094, 0x309c6c] },
  cogumelo:  { nome: 'Vale dos Venenos',      chao: 0x364632, rua: 0x74644e, ceuT: 0x1e2622, ceuH: 0x808c58, copa: 0x82202a, copa2: 0x5c3c70, telha: 0x5c2028, parede: 0x9c9078, muro: 0x68685c, monte: 0x2c3e30, agua: 0x3c6440, arv: 'cogumelo', clima: 'vagalume', fogo: 0xb0ff60, pal: [0xa82a36, 0xb4a88c, 0x644090, 0x3a8a58, 0xb87c2c] },
  doces:     { nome: 'Banquete Amaldiçoado',  chao: 0x54222a, rua: 0x9c7e56, ceuT: 0x1e0e14, ceuH: 0x94443a, copa: 0xa87a34, copa2: 0xe8dcc0, telha: 0x4a1c24, parede: 0x9c8468, muro: 0x74584c, monte: 0x3c2024, agua: 0x5c0c1c, arv: 'doce', clima: 'cinza', pal: [0xa82c48, 0xc89640, 0x508870, 0x6c4694, 0xb8643c] },
  outono:    { nome: 'Outono Eterno',         chao: 0x6c5028, rua: 0x94785a, ceuT: 0x403438, ceuH: 0xdca25c, copa: 0xa04018, copa2: 0xc88024, telha: 0x4e2822, parede: 0xa89474, muro: 0x7e6c58, monte: 0x64462a, agua: 0x34545a, arv: 'redonda', clima: 'folha', pal: [0xb04e24, 0xc88a28, 0x7e2c24, 0x6c7834, 0x48648c] },
  aurora:    { nome: 'Terra da Aurora',       chao: 0x8c9ca6, rua: 0x64727c, ceuT: 0x081216, ceuH: 0x2e625e, copa: 0x20403e, copa2: 0xc4d0d6, telha: 0x2c3a40, parede: 0x8c9698, muro: 0x606c72, monte: 0x64767e, agua: 0x265660, arv: 'pinheiro', neve: true, clima: 'neve', estrelas: 1, aurora: 1, fogo: 0x70ffd0, pal: [0x32a47c, 0x446ca8, 0x7a4cac, 0xb8c4c8, 0x2a8c9c] },
  nuvens:    { nome: 'Cidadela da Tempestade', chao: 0x646a70, rua: 0x8a8880, ceuT: 0x24272d, ceuH: 0x8e9296, copa: 0x9c9a94, copa2: 0xb8b4aa, telha: 0x343c46, parede: 0x9a9a98, muro: 0x787a7c, monte: 0x565c62, agua: 0x3c545e, arv: 'algodao', clima: 'chuva', pal: [0x98506c, 0x4c7ca4, 0xc4a04c, 0xaca8a0, 0x64589c] },
  lua:       { nome: 'Lua Morta',             chao: 0x706e68, rua: 0x8c8880, ceuT: 0x040406, ceuH: 0x2c2830, copa: 0x46a486, copa2: 0x984678, telha: 0x3a3842, parede: 0x9a988f, muro: 0x74716c, monte: 0x5a5854, agua: 0x2c4a6c, arv: 'cristal', clima: 'brilho', estrelas: 1, fogo: 0xa0c0ff, pal: [0x38a07c, 0x44709c, 0xa83e70, 0xc4a43c, 0x7440a0] },
  festa:     { nome: 'Noite das Máscaras',    chao: 0x34402e, rua: 0x8a7058, ceuT: 0x100c12, ceuH: 0x6c3a3e, copa: 0x2e4028, copa2: 0x8c6a28, telha: 0x541c34, parede: 0x9c8870, muro: 0x6c6060, monte: 0x2c3430, agua: 0x2c3e54, arv: 'redonda', clima: 'cinza', estrelas: .8, pal: [0xa8305c, 0xc89a3c, 0x348ca0, 0x5c409c, 0x44986a] },
};
// nomes antigos usados nos primeiros níveis de cada modo
const CEN_APELIDO = { ponte: ['vila'], reino: ['vila'], castelo: ['vila', 'tarde'], masmorra: ['pantano', 'noite'], gelo: ['neve'], ceu: ['nuvens'], poente: ['outono', 'tarde'], noite: ['festa'], doce: ['doces'], espaco: ['lua'] };
const _cenC = {};
const hexMix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(), cssH = h => '#' + new THREE.Color(h).getHexString();
function cenario(nome, hora) {
  const ap = CEN_APELIDO[nome]; if (ap) { nome = ap[0]; hora = hora || ap[1]; } if (!CEN[nome]) nome = 'vila'; hora = hora || 'dia';
  const ch = nome + hora; if (_cenC[ch]) return _cenC[ch];
  const B = CEN[nome], T = { luz: 0xffdcb4, hemiC: hexMix(B.ceuH, 0xe8e0d8, .45), hemiF: hexMix(B.chao, 0x201818, .3), sol: 3.4, hemi: 1.45, solPos: [-7, 11, 6], estrelas: 0, aurora: 0, nuvem: hexMix(B.ceuT, B.ceuH, .3), ...B, id: nome, hora };
  if (T.lava) { T.luz = 0xffb080; T.hemiF = 0x6a2410; } if (T.neve || nome === 'nuvens') T.luz = 0xf0ece4; if (T.estrelas > .7) { T.luz = 0xd8dce0; T.sol = 2.7; T.hemi = 1.3; }
  if (hora === 'tarde' && !(T.estrelas > .7)) { T.ceuT = hexMix(T.ceuT, 0x3c1c20, .4); T.ceuH = hexMix(T.ceuH, 0xe08850, .32); T.luz = 0xffbc84; T.hemiC = hexMix(T.ceuH, 0xe8dcd4, .55); T.solPos = [-11, 7, 4]; T.nuvem = hexMix(T.ceuT, 0x8c4030, .35); T.sol = 3.7; T.hemi = 1.3; }
  if (hora === 'noite') { T.ceuT = hexMix(T.ceuT, 0x08080b, .8); T.ceuH = hexMix(T.ceuH, 0x38343c, .68); T.luz = 0xc4ccd8; T.hemiC = 0x9a98a4; T.hemiF = hexMix(T.hemiF, 0x18161a, .4); T.sol = 2.6; T.hemi = 1.6; T.estrelas = Math.max(T.estrelas, .8); T.nuvem = hexMix(T.ceuT, T.ceuH, .5); if (!/vagalume|brasa|brilho|neve|chuva/.test(T.clima)) T.clima = 'brasa'; }
  T.tocha = T.fogo || 0xff9a40;
  return _cenC[ch] = T;
}

// ---------- reflexo para metais: um céu claro com chão quente (o ouro fica dourado em qualquer cena) ----------
const ENV_METAL = (() => {
  const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 32, 16), a = g.attributes.position, c = [], k = new THREE.Color();
  for (let i = 0; i < a.count; i++) { const y = a.getY(i) / 10; k.set(y > .55 ? 0xffffff : y > .05 ? 0xffe8c0 : y > -.15 ? 0xb07838 : 0x7a5030).multiplyScalar(y > .55 ? 2.4 : 1.25); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const pm = new THREE.PMREMGenerator(R), t = pm.fromScene(s, .05).texture; pm.dispose(); return t;
})();
for (const m of [MAT.ouro, MAT.ouroEsc, MAT.ferro, MAT.prata]) if (m) { m.envMap = ENV_METAL; m.envMapIntensity = 1; m.metalness = Math.min(m.metalness, .92); }
MAT.ouro.color.setHex(0xd09438); MAT.ouro.emissive.setHex(0x5a2c00); MAT.ouro.emissiveIntensity = .25; MAT.ouro.roughness = .32; fotografar(MAT.ouro, 'metal', .8, .45, .02);
const MAT_FERRO = Foto.mat('metal', { color: 0x4a4342, metalness: .85, envMap: ENV_SOMBRIO, envMapIntensity: 1.1 }), MAT_ACO = new THREE.MeshStandardMaterial({ color: 0xaeb0b2, metalness: .95, roughness: .3, envMap: ENV_SOMBRIO, envMapIntensity: 1.6 }); fotografar(MAT_ACO, 'metal', .8, .5, .02);
const MAT_FERRO2 = MF(0x4c4646, 'metal', { metalness: .85, roughness: .45, esc: .7, forca: .7, envMap: ENV_SOMBRIO, envMapIntensity: 1.3 }), MAT_MADEIRA = MF(0x7a4c2c, 'madeira', { esc: .5, forca: .9, relevo: .04 }), MAT_BRASA = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.1, .25), toneMapped: false });
const JANELA = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1, .32), toneMapped: false });

// ---------- céu ----------
const RUIDO_GLSL = 'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}';
const MODELOS_CEU = [];
function criarCeu(cena, raio = 250, volta = false) { // volta = cena vista de todos os ângulos (torre)
  const u = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, nuv: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, .3, -1) }, solC: { value: new THREE.Color() }, est: { value: 0 }, aur: { value: 0 }, mar: { value: 0 }, t: { value: 0 }, volta: { value: volta ? 1 : 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(raio, 32, 20), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: RUIDO_GLSL + `uniform vec3 top,hor,nuv,sol,solC;uniform float est,aur,mar,t,volta;varying vec3 vD;
      void main(){vec3 d=normalize(vD);float y=mix(d.y,d.y*.55+.5,volta),k=pow(clamp(y,0.,1.),.6);vec3 c=mix(hor,top,k);
        float s=max(dot(d,normalize(sol)),0.);c+=solC*(pow(s,8.)*.18+pow(s,60.)*.5+smoothstep(.9966,.9975,s)*(.7+.35*fb(d.xy*60.)));
        vec2 q=volta>.5?vec2(atan(d.z,d.x)*2.2,d.y*3.4):d.xz/(abs(d.y)+.22)*1.1;
        if(est>0.){vec2 g=(volta>.5?vec2(atan(d.z,d.x),d.y)*22.:d.xz/(abs(d.y)+.4)*26.);vec2 i=floor(g),f=fract(g)-.5;float r=h2(i);vec2 o=vec2(h2(i+3.),h2(i+7.))*.6-.3;float e=smoothstep(.09,.0,length(f-o))*step(.72,r)*(.6+.4*sin(t*2.+r*40.));c+=e*est*smoothstep(0.,.25,volta>.5?1.:y);}
        if(aur>0.){float w=sin(d.x*5.+t*.15+fb(d.xz*3.+t*.05)*4.);float b=smoothstep(.05,.25,y)*smoothstep(.85,.3,y);c+=aur*b*pow(.5+.5*w,3.)*mix(vec3(.1,.95,.55),vec3(.55,.25,1.),smoothstep(.2,.6,y))*.75;}
        if(mar>0.){c+=vec3(.25,.5,.5)*pow(fb(vec2(d.x*6.+d.y*2.,t*.12)),2.)*smoothstep(0.,.8,y);}
        else{vec2 w=vec2(fb(q*1.3+t*.01),fb(q*1.3+9.-t*.013));float n=fb(q+w*1.3+vec2(t*.018,0.)),n2=fb(q+w*1.3+vec2(t*.018+.09,-.07));float a=smoothstep(.36,.66,n)*(volta>.5?.9:smoothstep(.0,.14,y));float borda=clamp((n-n2)*3.5+.35,0.,1.);vec3 cn=mix(nuv*.45,mix(nuv*1.25,hor,.35),borda)+solC*pow(s,5.)*borda*.45;c=mix(c,cn,a*(1.-est*.35));}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = -10; cena.add(m);
  m.userData.pintar = T => { u.top.value.set(T.ceuT); u.hor.value.set(T.ceuH); u.nuv.value.set(T.nuvem); u.sol.value.set(T.solPos[0] * .8, volta ? 2 : 4.5, -14); u.solC.value.set(T.luz).multiplyScalar(T.mar ? .2 : .8); u.est.value = T.estrelas; u.aur.value = T.aurora; u.mar.value = T.mar ? 1 : 0; };
  m.userData.tick = dt => { u.t.value += dt; }; return m;
}

// ---------- luz do sol com sombra de verdade ----------
const CELULAR = matchMedia('(pointer: coarse)').matches; const SOIS = [];
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
function criarLuz(cena, alcance = 14, longe = 60) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x446644, 1.1), sol = new THREE.DirectionalLight(0xffffff, 2.6), contra = new THREE.DirectionalLight(0xffa070, .8);
  contra.position.set(6, 5, -8); sol.castShadow = true; sol.shadow.mapSize.setScalar(CELULAR ? 1024 : 2048); const c = sol.shadow.camera; c.left = c.bottom = -alcance; c.right = c.top = alcance; c.near = 1; c.far = longe; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 3;
  cena.add(hemi, sol, sol.target, contra); cena.environment = ENV_SOMBRIO; cena.environmentIntensity = .42; SOIS.push(sol); const dir = new THREE.Vector3(-6, 14, 7);
  const L = { hemi, sol, contra, pintar(T) { hemi.color.set(T.hemiC); hemi.groundColor.set(T.hemiF); hemi.intensity = T.hemi; sol.color.set(T.luz); sol.intensity = T.sol; dir.set(...T.solPos).normalize(); L.seguir(0, 0, 0); },
    seguir(x, y, z) { const p = alcance / 24; x = Math.round(x / p) * p; z = Math.round(z / p) * p; sol.target.position.set(x, y, z); sol.position.set(x, y, z).addScaledVector(dir, longe * .5); } };
  return L;
}
function sombrear(g, faz = true, recebe = true) { g.traverse(o => { if (!o.isMesh || !o.material || o.material.visible === false || o.material.isMeshBasicMaterial) return; o.castShadow = faz && !o.material.transparent; o.receiveShadow = recebe; }); return g; }

// ---------- clima: neve, pétalas, folhas, brasas, bolhas... (um desenho só, animado na placa de vídeo) ----------
const CLIMAS = { // cor 1, cor 2, velocidade [x,y,z], tamanho, achatado, balanço, luz própria
  polen: [0xfff6c0, 0xffffff, [.25, .12, 0], .07, 1, .5, 1], cinza: [0x8c8278, 0xd0c8bc, [.35, -.35, 0], .06, 1.4, .8, 0], chuva: [0x9ca4a8, 0xd4d8da, [.5, -11, 0], .05, 1, .05, 0], neve: [0xffffff, 0xe0f0ff, [.25, -1, 0], .13, 1, .6, 0], petala: [0xa0202c, 0xd05058, [.55, -.75, .1], .2, 1.9, 1, 0], folha: [0xa8481a, 0xd08a2c, [.6, -.9, .1], .24, 1.8, 1.1, 0],
  brasa: [0xff6a1a, 0xffd04a, [.2, 1.2, 0], .1, 1, .5, 1], bolha: [0x90c8c8, 0xd0f0ec, [0, 1, 0], .2, 1, .35, 2], vagalume: [0xc8e070, 0x80d8a8, [.1, .08, 0], .17, 1, 1.4, 3], confete: [0xff5aa8, 0x5ad8ff, [.2, -.9, 0], .16, 1.6, .9, 0], areia: [0xd8b888, 0xb89060, [1.8, -.12, .2], .06, 1, .3, 0], brilho: [0xffffff, 0xffc8ff, [.05, .15, 0], .15, 1, .7, 3],
};
function criarClima(cena, caixa = [22, 12, 26], n = 150) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p[i * 3] = Math.random(); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random(); s[i * 2] = Math.random(); s[i * 2 + 1] = Math.random(); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 2));
  const u = { t: { value: 0 }, centro: { value: new THREE.Vector3() }, caixa: { value: new THREE.Vector3(...caixa) }, vel: { value: new THREE.Vector3() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, tam: { value: .1 }, ach: { value: 1 }, bal: { value: .5 }, modo: { value: 0 }, escala: { value: 300 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: 'attribute vec2 s;uniform float t,tam,bal,escala;uniform vec3 centro,caixa,vel;varying vec2 vS;varying float vF;void main(){vS=s;vec3 q=position*caixa+vel*t*(.6+s.x*.8);q+=vec3(sin(t*(.7+s.y)+s.x*40.),sin(t*.6+s.x*20.)*.4,cos(t*(.5+s.x)+s.y*30.))*bal;q=mod(q-centro+caixa*.5,caixa)-caixa*.5+centro;vec4 mv=modelViewMatrix*vec4(q,1.);vF=smoothstep(1.,4.,-mv.z);gl_PointSize=min(40.,tam*(.6+s.y*.8)*escala/max(.5,-mv.z));gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 c1,c2;uniform float t,ach,modo;varying vec2 vS;varying float vF;void main(){vec2 p=gl_PointCoord-.5;float a=vS.x*6.28+t*(1.+vS.y*2.)*step(1.1,ach);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;p.x*=ach*(1.+.6*sin(t*3.+vS.y*20.)*step(1.1,ach));float d=length(p),k=smoothstep(.5,modo<.5?.4:.0,d);if(modo>1.5&&modo<2.5)k=smoothstep(.5,.45,d)*(smoothstep(.3,.48,d)*.8+.12)+smoothstep(.12,.0,length(p-vec2(-.15)))*.9;if(modo>2.5)k=(k*k+smoothstep(.16,.05,d))*(.35+.65*sin(t*(1.+vS.x*2.)+vS.y*30.));gl_FragColor=vec4(mix(c1,c2,vS.y)*(modo>.5?1.25:1.),clamp(k,0.,1.)*vF*.95);\n#include <colorspace_fragment>\n}' });
  const o = new THREE.Points(g, mat); o.frustumCulled = false; o.renderOrder = 12; cena.add(o);
  return { mat, obj: o, pintar(T) { const c = CLIMAS[T.clima] || CLIMAS.polen; u.c1.value.set(c[0]); u.c2.value.set(c[1]); u.vel.value.set(...c[2]); u.tam.value = c[3]; u.ach.value = c[4]; u.bal.value = c[5]; u.modo.value = c[6]; }, tick(dt, x = 0, y = 4, z = 0) { u.t.value += dt; u.centro.value.set(x, y, z); } };
}

// ---------- água / lava ----------
function criarAgua() {
  const u = { t: { value: 0 }, cor: { value: new THREE.Color() }, neb: { value: new THREE.Color() }, lava: { value: 0 }, perto: { value: 60 }, longe: { value: 200 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, toneMapped: false, vertexShader: 'varying vec3 vP;varying float vZ;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 mv=viewMatrix*w;vZ=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader: RUIDO_GLSL + `uniform float t,lava,perto,longe;uniform vec3 cor,neb;varying vec3 vP;varying float vZ;
      void main(){vec2 p=vP.xz*.55;float a=fb(p+vec2(t*.12,t*.07)),b=fb(p*1.7-vec2(t*.1,t*.16)+a);float l=1.-abs(a+b-1.)*2.6;vec3 c;
        if(lava>.5){c=mix(vec3(.28,.03,.01),cor,smoothstep(.25,.85,l));c=mix(c,vec3(1.6,1.1,.35),smoothstep(.8,1.,l));}
        else{vec2 o1=vec2(t*.10,t*.05),o2=vec2(-t*.07,t*.11);vec2 e=vec2(.06,0.);float h0=vn(p*1.6+o1)+.5*vn(p*3.7+o2)+.25*vn(p*8.+o1*3.);float hx=vn((p+e)*1.6+o1)+.5*vn((p+e)*3.7+o2)+.25*vn((p+e)*8.+o1*3.),hy=vn((p+e.yx)*1.6+o1)+.5*vn((p+e.yx)*3.7+o2)+.25*vn((p+e.yx)*8.+o1*3.);vec3 n=normalize(vec3((h0-hx)*2.2,1.,(h0-hy)*2.2)),v=normalize(cameraPosition-vP);float fr=pow(clamp(1.-dot(n,v),0.,1.),3.);
          c=mix(cor*.28,cor*.75,h0*.55);c=mix(c,neb*.95,clamp(fr*1.1+.06,0.,.85));vec3 hv=normalize(v+normalize(vec3(-.5,.75,-.45)));c+=vec3(1.,.82,.6)*pow(max(dot(n,hv),0.),90.)*1.1;c+=neb*smoothstep(1.28,1.5,h0)*.22;}
        c=mix(c,neb,smoothstep(perto,longe,vZ));gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` });
  m.userData.pintar = T => { u.cor.value.set(T.agua); if (T.hora === 'noite' && !T.lava) u.cor.value.multiplyScalar(.55); u.neb.value.set(T.ceuH); u.lava.value = T.lava ? 1 : 0; }; m.userData.tick = dt => { u.t.value += dt; }; return m;
}

// ---------- geometrias unidas com cor por vértice (com sombra suave embaixo) ----------
const _dj = new THREE.Object3D();
function juntaGeo(partes, degrade = true) {
  const pos = [], nor = [], col = [], fol = [], c = new THREE.Color(); let y0 = 1e9, y1 = -1e9;
  for (const [g0, cor, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], fo = 0] of partes) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); _dj.position.set(...p); _dj.rotation.set(...r); _dj.scale.set(...s); _dj.updateMatrix(); g.applyMatrix4(_dj.matrix);
    c.set(cor); const a = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < a.count; i++) { const y = a.getY(i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); pos.push(a.getX(i), y, a.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); fol.push(fo); } g.dispose();
  }
  if (degrade) for (let i = 0; i < pos.length / 3; i++) { const k = .74 + .34 * (pos[i * 3 + 1] - y0) / Math.max(.01, y1 - y0); for (let j = 0; j < 3; j++) col[i * 3 + j] *= k; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); o.setAttribute('fol', new THREE.Float32BufferAttribute(fol, 1)); return o;
}
const Gx = { bx: (w, h, d) => new THREE.BoxGeometry(w, h, d), cil: (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), cone: (r, h, n = 9) => new THREE.ConeGeometry(r, h, n), esf: (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b), oct: r => new THREE.OctahedronGeometry(r, 0), ico: (r, d = 1) => new THREE.IcosahedronGeometry(r, d) };
const TRONCO = 0x4c3a2e, Vt3 = (x, y, z) => new THREE.Vector3(x, y, z);
// tufo de folhas: bola amassada; o material fura a borda em forma de folhas
function tufo(r, sem = 1) { const g = new THREE.IcosahedronGeometry(r, CELULAR ? 1 : 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / r, y = a.getY(i) / r, z = a.getZ(i) / r, k = 1 + .2 * Math.sin(x * 5 + sem) * Math.sin(y * 4.3 + sem * 2.1) + .16 * Math.sin(z * 6.1 + sem * 1.3 + x * 3); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * .82, a.getZ(i) * k); } g.computeVertexNormals(); return g; }
const F = (r, cor, p, sem = 1, s = [1, 1, 1]) => [tufo(r, sem), cor, p, [0, sem, 0], s, 1];
// galhos retorcidos que se dividem (mesma semente, mesma árvore)
function galhada(sem, cor, { alt = 1.1, r = .2, niveis = 4, abre = 1.4, cai = 0 } = {}) {
  let q = sem * 7919 + 13; const rr = () => (q = (q * 16807) % 2147483647) / 2147483647, l = [], pontas = [], eu = new THREE.Euler(), Q = new THREE.Quaternion(), cima = Vt3(0, 1, 0);
  const ramo = (p, d, c, e, n) => { eu.setFromQuaternion(Q.setFromUnitVectors(cima, d)); const m = p.clone().addScaledVector(d, c / 2); l.push([Gx.cil(e * .66, e, c * 1.06, n > 2 ? 7 : 4), cor, [m.x, m.y, m.z], [eu.x, eu.y, eu.z]]); const f = p.clone().addScaledVector(d, c); if (!n) { pontas.push(f); return; } const k = n === niveis ? 3 : 2; for (let i = 0; i < k; i++) ramo(f, d.clone().add(Vt3((rr() - .5) * abre, rr() * .5 - .12 - cai, (rr() - .5) * abre)).normalize(), c * (.62 + rr() * .22), e * .64, n - 1); };
  ramo(Vt3(0, -.1, 0), Vt3((rr() - .5) * .3, 1, (rr() - .5) * .3).normalize(), alt, r, niveis); for (let i = 0; i < 4; i++) { const a = i * 1.57 + sem; l.push([Gx.cone(r * .55, .7, 5), cor, [Math.cos(a) * r * 1.2, .06, Math.sin(a) * r * 1.2], [Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25]]); } return { l, pontas };
}
const copada = (T, sem, r, o) => { const g = galhada(sem, TRONCO, { niveis: 2, alt: 1.05, r: .2, abre: 1.9, ...o }); return [...g.l, ...g.pontas.map((p, i) => F(r * (.8 + (i * 37 % 10) * .045), i % 3 ? T.copa : T.copa2, [p.x, p.y + .1, p.z], i + sem))]; };
const ARVORES = { // altura de ~3, raio de ~1
  redonda: T => copada(T, 5, .62), cerejeira: T => copada(T, 11, .6, { abre: 2.4 }),
  pinheiro: T => [[Gx.cil(.06, .2, 3.1, 7), TRONCO, [0, 1.4, 0]], ...[0, 1, 2, 3, 4, 5].flatMap(i => { const y = .85 + i * .42, r = 1.12 * (1 - i / 7.2); return [[new THREE.ConeGeometry(r, .72, 13, 3, true), T.copa, [0, y, 0], [.05 * (i % 2 ? 1 : -1), i, 0], [1, 1, 1], 1], ...(T.neve ? [[new THREE.ConeGeometry(r * .93, .5, 13, 2, true), 0xccd4da, [0, y + .13, 0], [.05 * (i % 2 ? 1 : -1), i + .2, 0], [1, 1, 1], 1]] : [])]; })],
  palmeira: T => [...[0, 1, 2, 3, 4, 5].map(i => [Gx.cil(.09, .14, .56, 8), 0x5c4a38, [Math.pow(i / 5, 1.6) * .6, .24 + i * .47, 0], [0, 0, -.06 - i * .06]]), ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, g = new THREE.PlaneGeometry(.42, 1.7, 4, 7).translate(0, .85, 0), q = g.attributes.position; for (let k = 0; k < q.count; k++) { const y = q.getY(k), x = q.getX(k) * (1 - Math.pow(y / 1.7, 2) * .85); q.setXYZ(k, x, y * .82, -y * y * .42 - Math.abs(x) * .5); } g.rotateX(1.05).rotateY(-a); g.computeVertexNormals(); const v = g.toNonIndexed(), w = v.clone(), p = w.attributes.position; for (let k = 0; k < p.count; k += 3) { const t = [p.getX(k), p.getY(k), p.getZ(k)]; p.setXYZ(k, p.getX(k + 1), p.getY(k + 1), p.getZ(k + 1)); p.setXYZ(k + 1, ...t); } w.computeVertexNormals(); return [[v, i % 2 ? T.copa : T.copa2, [.66, 2.78, 0], [0, 0, 0], [1, 1, 1], 1], [w, i % 2 ? T.copa : T.copa2, [.66, 2.78, 0], [0, 0, 0], [1, 1, 1], 1]]; }).flat(), [Gx.esf(.12, 7, 6), 0x3c2a1e, [.76, 2.62, .12]], [Gx.esf(.12, 7, 6), 0x3c2a1e, [.54, 2.6, -.1]]],
  cacto: T => [[new THREE.CapsuleGeometry(.3, 1.9, 4, 12), T.copa, [0, 1.15, 0]], [new THREE.CapsuleGeometry(.16, .45, 4, 9), T.copa, [.5, 1.25, 0], [0, 0, 1.35]], [new THREE.CapsuleGeometry(.16, .6, 4, 9), T.copa, [.78, 1.66, 0]], [new THREE.CapsuleGeometry(.15, .35, 4, 9), T.copa, [-.45, .95, 0], [0, 0, -1.35]], [new THREE.CapsuleGeometry(.15, .5, 4, 9), T.copa, [-.68, 1.3, 0]], [new THREE.DodecahedronGeometry(.4, 0), T.muro, [.5, .05, .4], [.4, 0, 0], [1.3, .6, 1]]],
  cogumelo: T => [[new THREE.LatheGeometry([[0, 0], [.36, 0], [.24, .4], [.2, 1], [.26, 1.5], [0, 1.5]].map(p => new THREE.Vector2(...p)), 12), 0x9c907a, [0, 0, 0], [0, 0, .06]], [new THREE.LatheGeometry([[0, 2.25], [.4, 2.16], [.78, 1.86], [1.05, 1.42], [1.1, 1.24], [.96, 1.26], [.5, 1.4], [.2, 1.44]].map(p => new THREE.Vector2(...p)), 18), T.copa, [0, 0, 0], [.08, 0, -.1]], ...[[.62, 1.98, .35], [-.55, 1.96, .45], [.1, 2.16, .5], [-.35, 2.1, -.45], [.75, 1.72, -.35]].map(([x, y, z]) => [Gx.esf(.1, 7, 5), 0xb8ac90, [x, y - .04, z], [0, 0, 0], [1, .45, 1]]), [Gx.cil(.06, .1, .6, 7), 0x9c907a, [.72, .3, .4], [0, 0, -.2]], [Gx.cone(.3, .34, 12), T.copa2, [.78, .68, .4], [0, 0, -.2]], [Gx.cil(.05, .08, .4, 7), 0x9c907a, [-.6, .2, .5]], [Gx.cone(.22, .28, 12), T.copa2, [-.6, .5, .5]]],
  coral: T => { const g = galhada(9, T.copa, { alt: .7, r: .17, niveis: 3, abre: 1.5 }); return [...g.l, ...g.pontas.map(p => [Gx.esf(.1, 6, 5), T.copa2, [p.x, p.y, p.z]]), [new THREE.DodecahedronGeometry(.5, 0), T.muro, [.5, .05, .3], [.4, 0, 0], [1.3, .6, 1]]]; },
  doce: T => [[Gx.cil(.3, .42, .16, 12), 0x3a3030, [0, .08, 0]], [Gx.cil(.05, .09, 2.1, 10), 0x4a3e38, [0, 1.15, 0]], [Gx.esf(.13, 10, 8), T.copa, [0, .75, 0]], [Gx.esf(.13, 10, 8), T.copa, [0, 1.6, 0]], ...[0, 1, 2, 3, 4].flatMap(i => { const a = i * 1.2566, x = Math.cos(a) * .72, z = Math.sin(a) * .72; return [[new THREE.TorusGeometry(.36, .035, 6, 12, Math.PI), T.copa, [x / 2, 2.02, z / 2], [Math.PI, -a, 0]], [Gx.cil(.13, .07, .08, 9), T.copa, [x, 2.05, z]], [Gx.cil(.07, .08, .42, 8), T.copa2, [x, 2.28, z]], [Gx.cone(.045, .18, 6), 0xffa040, [x, 2.58, z]]]; }), [Gx.cil(.08, .09, .6, 8), T.copa2, [0, 2.4, 0]], [Gx.cone(.05, .2, 6), 0xffa040, [0, 2.8, 0]]],
  cristal: T => [[Gx.cil(.1, .34, 2.3, 6), T.copa, [0, 1.1, 0], [.05, .3, .08]], [Gx.cone(.1, .4, 6), T.copa, [-.1, 2.42, .06], [.05, .3, .08]], ...[[.5, .7, .2, -.45, 1.5, .24], [-.5, .65, .1, .5, 1.4, .22], [.05, .5, .6, 0, 1.1, .2], [-.2, .45, -.5, .2, 1, .2]].flatMap(([x, y, z, rz, h, r], i) => [[Gx.cil(r * .25, r, h, 6), i % 2 ? T.copa : T.copa2, [x, y, z], [i > 1 ? .5 : .1, i, rz]]]), [new THREE.DodecahedronGeometry(.62, 0), T.muro, [0, .05, 0], [0, 0, 0], [1.4, .45, 1.2]]],
  rocha: T => [[new THREE.DodecahedronGeometry(.95, 1), T.copa, [0, .5, 0], [.2, .4, 0], [1, 1.1, .8]], [new THREE.DodecahedronGeometry(.6, 1), T.muro, [.65, .3, .35], [.5, 0, .3]], [Gx.cone(.45, 2.3, 6), T.copa, [-.4, 1.2, -.2], [0, .5, .16]], [Gx.cone(.3, 1.5, 5), T.muro, [.35, 1, -.3], [.1, .5, -.2]]],
  morta: T => galhada(7, 0x4a3c34, { alt: 1.05, r: .22, niveis: 4, abre: 1.7 }).l,
  algodao: T => [[bxQ(1.1, .22, 1.1), T.copa, [0, .1, 0]], [Gx.cil(.36, .4, 2.1, 12), T.copa, [0, 1.25, 0]], ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [Gx.cil(.05, .055, 2.05, 5), T.copa2, [Math.cos(i * .785) * .37, 1.25, Math.sin(i * .785) * .37]]), [new THREE.DodecahedronGeometry(.42, 0), T.copa, [.05, 2.35, 0], [.3, .2, .4], [1, .6, 1]], [Gx.cil(.32, .34, .7, 10), T.copa2, [.85, .3, .45], [1.4, 0, .6]]],
};
function bxQ(w, h, d) { return new THREE.BoxGeometry(w, h, d); }
const MAT_VERT = fotografar(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .85 }), 'pedra', .5, .7, .05), MAT_ARV = fotografar(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .9 }), 'madeira', .45, .8, .04, true), MAT_CRIS = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: .08, metalness: .15, clearcoat: 1, flatShading: true, envMap: ENV_SOMBRIO, envMapIntensity: 1.8 });
MAT_CRIS.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor.rgb*(.12+.7*pow(clamp(dot(normalize(vViewPosition),normal),0.,1.),2.));'); };
const PEDRAS = {}; // material de pedra na cor pedida (guardado: a mesma cor usa o mesmo)
const matPedra = c => PEDRAS[c] ||= MF(c, 'pedra', { esc: .3, forca: .95, relevo: .1 });
const matChao = () => { const m = new THREE.MeshStandardMaterial({ map: TEX_CHAO, normalMap: Foto.tex('chao-nor', 60), normalScale: new THREE.Vector2(1.2, 1.2), roughness: .95 }); return m; };
const matArv = T => T.arv === 'cristal' ? MAT_CRIS : MAT_ARV, geoArvore = T => juntaGeo(ARVORES[T.arv](T));
// miudezas do chão: capim, flores, pedrinhas
function geoMiudo(T, k) {
  if (k === 0) { const c = T.neve || T.lava || T.id === 'lua' ? T.muro : hexMix(T.chao, T.copa, .5); return juntaGeo(T.neve || T.lava || /lua|nuvens|doces/.test(T.id) ? [[new THREE.DodecahedronGeometry(.2, 0), c, [0, .08, 0], [0, 0, 0], [1.2, .7, 1]], [new THREE.DodecahedronGeometry(.12, 0), c, [.22, .05, .1]]] : [-1, 0, 1, 2].map(i => [Gx.cone(.03, .46 + (i & 1) * .16, 4), hexMix(c, 0x9a8850, .25), [i * .07, .18, (i & 1) * .08], [0, 0, -i * .22]])); }
  if (k % 3 === 2) return juntaGeo([[Gx.esf(.11, 9, 7), 0xb0a48c, [0, .12, 0], [0, 0, 0], [.9, .95, 1.1]], [Gx.esf(.03, 5, 4), 0x100a08, [-.04, .12, .1]], [Gx.esf(.03, 5, 4), 0x100a08, [.04, .12, .1]], [bxQ(.09, .05, .07), 0xa09478, [0, .03, .06]], [Gx.cil(.018, .018, .32, 5), 0xa89c84, [.2, .03, .02], [1.57, 0, .5]]]); // caveirinha
  return juntaGeo([[Gx.cil(.014, .018, .28, 4), 0x3a4a2a, [0, .14, 0]], ...[0, 1, 2, 3, 4].map(i => [Gx.esf(.06, 6, 4), hexMix(T.pal[k % T.pal.length], 0x2a1c1c, .35), [Math.cos(i * 1.257) * .1, .3, Math.sin(i * 1.257) * .1], [0, 0, 0], [1, .5, 1]]), [Gx.esf(.035, 6, 4), 0x9a7a30, [0, .33, 0]]]);
}
function espalhar(G, geo, mat, lista, sombra = true) { // lista de [x, y, z, escala, giro]
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lista.length)), d = new THREE.Object3D(), c = new THREE.Color(); m.count = lista.length; m.frustumCulled = false;
  lista.forEach(([x, y, z, s, r], i) => { d.position.set(x, y, z); d.rotation.set(0, r, 0); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); c.setScalar(.88 + ((i * 37) % 10) * .022); m.setColorAt(i, c); }); m.castShadow = sombra; m.receiveShadow = true; G.add(m); return m;
}
const soltar = G => { for (const o of [...G.children]) { G.remove(o); o.traverse(q => { if (q.geometry && !q.isSprite) q.geometry.dispose(); if (q.isInstancedMesh) q.dispose(); if (q.userData.proprio) { const m = q.material; if (m.map) m.map.dispose(); m.dispose(); } }); } }; // geometria compartilhada volta sozinha para a placa quando for usada de novo

// ---------- chão: textura que se repete, com manchas suaves e capim ----------
const TEX_CHAO = texCanvas(512, 512, () => {}); TEX_CHAO.wrapS = TEX_CHAO.wrapT = THREE.RepeatWrapping; let chaoAtual = '';
function pintarChao(g, w, h, T, n = 1, tam = 512) { // foto de terra com folhas na cor do lugar; pedra no lugar de terra onde não há mato
  const liso = T.lava || /lua|nuvens|doces/.test(T.id), b = new THREE.Color(T.chao); Foto.pintar(g, liso ? 'calcada' : 'chao', 0, 0, w, h, tam, T.chao);
  const vol = (x, y, r, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (x + dx + r > 0 && x + dx - r < w && y + dy + r > 0 && y + dy - r < h) f(x + dx, y + dy); }, esc = cssH(b.clone().multiplyScalar(.35)), cla = cssH(b.clone().lerp(new THREE.Color(T.neve ? 0xe8eef2 : T.copa2), .5));
  for (let i = 0; i < 16 * n; i++) { const x = Math.random() * w, y = Math.random() * h, r = tam * (.08 + Math.random() * .2); vol(x, y, r, (a, c) => { const q = g.createRadialGradient(a, c, 0, a, c, r), k = i % 2 ? esc : cla; g.globalAlpha = .34; q.addColorStop(0, k); q.addColorStop(1, k + '00'); g.fillStyle = q; g.fillRect(a - r, c - r, r * 2, r * 2); }); } g.globalAlpha = 1;
}
function texChao(T) { const k = T.id; if (k !== chaoAtual) { chaoAtual = k; pintarChao(TEX_CHAO.image.getContext('2d'), 512, 512, T); TEX_CHAO.needsUpdate = true; } return TEX_CHAO; }
// calçamento de pedras irregulares dentro de um retângulo (px)
function calcar(g, x0, y0, x1, y1, lado, corH, nome = 'calcada') { Foto.pintar(g, nome, x0, y0, x1 - x0, y1 - y0, lado * 4, corH); }

// ---------- casas e castelos (3D nos modos, e em retrato no mapa) ----------
const geoCasa = T => juntaGeo([[bxQ(2.3, 1.5, 1.9), T.parede, [0, .75, 0]], ...[-1.12, 0, 1.12].flatMap(x => [[bxQ(.13, 1.5, .13), 0x3c2a20, [x, .75, .95]]]), [bxQ(2.36, .13, .13), 0x3c2a20, [0, 1.42, .95]], [bxQ(2.36, .13, .13), 0x3c2a20, [0, .72, .95]], [bxQ(1.3, .1, .1), 0x3c2a20, [-.56, 1.07, .96], [0, 0, .5]], [new THREE.CylinderGeometry(.01, 1.62, 1.35, 4, 1), T.telha, [0, 2.15, 0], [0, Math.PI / 4, 0], [1.2, 1, 1]], [bxQ(.42, .72, .1), 0x2a1c14, [.05, .36, .97]], [bxQ(.32, .74, .32), T.muro, [.7, 2.35, -.3]], [new THREE.DodecahedronGeometry(.24, 0), T.muro, [-1.2, .1, .9]]]);
const geoCastelo = T => juntaGeo([[bxQ(4.2, 2.3, 3.4), T.muro, [0, 1.15, 0]], ...Array.from({ length: 7 }, (_, i) => [bxQ(.34, .34, .3), T.muro, [-1.8 + i * .6, 2.45, 1.6]]), ...[[-1.9, -1.4, 3.9], [1.9, -1.4, 4.4], [-1.9, 1.4, 3.3], [1.9, 1.4, 3.5]].flatMap(([x, z, h]) => [[Gx.cil(.58, .7, h, 14), T.muro, [x, h / 2, z]], [Gx.cil(.74, .6, .34, 14), T.muro, [x, h, z]], [Gx.cone(.8, 1.7, 14), T.telha, [x, h + 1, z]]]), [Gx.cil(.88, 1, 5.2, 14), T.muro, [0, 2.6, -.4]], [Gx.cil(1.1, .9, .4, 14), T.muro, [0, 5.2, -.4]], [Gx.cone(1.2, 2.4, 14), T.telha, [0, 6.5, -.4]], [bxQ(.85, 1.3, .14), 0x1a1210, [0, .65, 1.68]]]);
const geoJanelas = (l, s = .16) => { const g = l.map(([x, y, z, k = 1]) => new THREE.PlaneGeometry(s * k, s * 1.7 * k).translate(x, y, z)); return fundir(g); };
const JAN_CASA = [[-.62, 1.08, .97, 1.6], [.72, 1.08, .97, 1.6]], JAN_CAST = [[-1.9, 2.5, 2.1, 1.3], [1.9, 2.7, 2.1, 1.3], [0, 3.8, .6, 1.6], [0, 4.6, .55, 1.2], [-.95, 1.6, 1.72, 1.4], [.95, 1.6, 1.72, 1.4]];
const montar3D = (geo, jan) => { const g = new THREE.Group(); g.add(new THREE.Mesh(geo, MAT_VERT)); if (jan) g.add(new THREE.Mesh(geoJanelas(jan), JANELA)); return g; };
const spArvore = (T, v = 0) => Retrato.peca(T.id + 'arv' + v, () => { const m = new THREE.Mesh(geoArvore(T), matArv(T)); m.rotation.y = v * 2.1; return m; }, 170, .62), spCasa = T => Retrato.peca(T.id + 'casa', () => { const m = montar3D(geoCasa(T), JAN_CASA); m.rotation.y = -.5; return m; }, 190, .62), spCastelo = T => Retrato.peca(T.id + 'cast', () => { const m = montar3D(geoCastelo(T), JAN_CAST); m.rotation.y = -.45; return m; }, 340, .5);
function carimbo(g, sp, x, y, alt, sombra = 1) { const e = alt / sp.cv.height, w = sp.cv.width * e; if (sombra) { const r = alt * .36, q = g.createRadialGradient(x + r * .35, y, 0, x + r * .35, y, r); q.addColorStop(0, 'rgba(6,3,4,.62)'); q.addColorStop(1, 'rgba(6,3,4,0)'); g.save(); g.translate(0, y); g.scale(1, .42); g.translate(0, -y); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2.8, r * 2); g.restore(); } g.drawImage(sp.cv, x - sp.x * e, y - sp.y * e, w, alt); }
// paisagem para cartões e fundo do Puxe o Pino: uma foto do pátio 3D com as cores do lugar
function pintarPaisagem(cv, T, { hz = .5 } = {}, depois) {
  if (window.__semFoto) return; // robôs de teste: jogam sem desenhar
  const ch = cv._pais = {}; if (!Patio.cena.userData.fria) { Patio.retrato(cv, T, hz); depois && depois(); return; }
  const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, cv.height); gr.addColorStop(0, cssH(T.ceuT)); gr.addColorStop(1, cssH(T.ceuH)); g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height); depois && depois(); // ainda preparando: céu simples por um instante
  Patio.cena.userData.quente.then(() => { if (cv._pais === ch) { Patio.retrato(cv, T, hz); depois && depois(); } });
}
// trecho do mapa visto de cima: chão de foto, lagos, árvores, ruínas e castelo em 3D; "trilha(y)" diz onde passa a trilha
function pintarTrecho(cv, T, sem, trilha, caminho) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, u = w / 390; let q = sem * 977 + 13; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  pintarChao(g, w, h, T, Math.ceil(h / 260), 230 * u);
  const lagos = []; for (let i = 0; i < 4; i++) { // lagos (ou lava)
    const y = h * (.12 + i * .24) + r() * 40 * u, lado = trilha(y) > w / 2 ? 0 : 1, x = lado ? w * .95 : w * .05, a = (66 + r() * 30) * u, b = (40 + r() * 20) * u, f = k => { lagos[i] = [x, y, a, b]; g.beginPath(); for (let j = 0; j <= 40; j++) { const an = j / 40 * 6.283, m = k * (1 + .1 * Math.sin(an * 3 + i) + .06 * Math.sin(an * 7 + i * 2)); g.lineTo(x + Math.cos(an) * a * m, y + Math.sin(an) * b * m); } g.closePath(); };
    g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 16 * u; g.fillStyle = cssH(hexMix(T.muro, 0x1a1414, .55)); f(1.13); g.fill(); g.shadowBlur = 0; const gr = g.createRadialGradient(x, y - b * .3, 0, x, y, a * 1.1); if (T.lava) { gr.addColorStop(0, '#ffb040'); gr.addColorStop(.5, '#e04a10'); gr.addColorStop(1, '#5a1408'); } else { gr.addColorStop(0, cssH(hexMix(T.agua, T.ceuH, .45))); gr.addColorStop(.6, cssH(hexMix(T.agua, 0, .2))); gr.addColorStop(1, cssH(hexMix(T.agua, 0, .65))); } g.fillStyle = gr; f(1); g.fill(); g.save(); f(1); g.clip(); g.strokeStyle = T.lava ? 'rgba(255,220,120,.6)' : 'rgba(255,235,210,.2)'; g.lineWidth = 1.2 * u; for (let k = 0; k < 16; k++) { const xx = x - a + r() * a * 2, yy = y - b + r() * b * 2, c = (6 + r() * 18) * u; g.beginPath(); g.moveTo(xx - c, yy); g.quadraticCurveTo(xx, yy - 2.5 * u, xx + c, yy); g.stroke(); } g.restore();
  }
  caminho(); // a estrada entra antes das árvores: elas fazem sombra nela
  const os = [], cast = h * .355; os.push([trilha(cast) > w / 2 ? w * .2 : w * .8, cast, -1]); for (let i = 0; i < h / u / 10; i++) { const y = 20 * u + r() * (h - 24 * u), t = trilha(y), x = r() * w, d = Math.abs(x - t); if (d < 58 * u || Math.abs(y - cast) < 100 * u && Math.hypot(x - os[0][0], y - cast + 30 * u) < 95 * u || lagos.some(([lx, ly, a, b]) => Math.hypot((x - lx) / (a * 1.35), (y - ly) / (b * 1.4)) < 1)) continue; os.push([x, y, r()]); } os.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of os) k < 0 ? carimbo(g, spCastelo(T), x, y, 172 * u) : k < .08 ? carimbo(g, spCasa(T), x, y, (58 + k * 200) * u) : carimbo(g, spArvore(T, Math.floor(k * 97) % 3), x, y, (56 + k * 44) * u);
  for (let i = 0; i < h / u / 90; i++) { const x = r() * w, y = r() * h, a = (70 + r() * 90) * u, m = g.createRadialGradient(x, y, 0, x, y, a); m.addColorStop(0, cssH(T.ceuH) + '30'); m.addColorStop(1, cssH(T.ceuH) + '00'); g.fillStyle = m; g.save(); g.translate(0, y); g.scale(1, .35); g.translate(0, -y); g.fillRect(x - a, y - a, a * 2, a * 2); g.restore(); }
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(10,5,6,.62)'); gr.addColorStop(.24, 'rgba(10,5,6,.08)'); gr.addColorStop(.76, 'rgba(10,5,6,.08)'); gr.addColorStop(1, 'rgba(10,5,6,.62)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'soft-light'; g.fillStyle = cssH(T.ceuH) + '66'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}
