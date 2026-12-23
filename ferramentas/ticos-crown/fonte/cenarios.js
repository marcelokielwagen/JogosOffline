'use strict';
// Cenários do reino: 20 lugares (paleta, árvore, clima) que valem para todos os modos, cada um de dia, à tarde e à noite.
// Aqui também ficam as peças comuns do visual: céu com nuvens/sol/estrelas/aurora, água e lava animadas, clima (neve, pétalas,
// brasas, bolhas...), luz com sombra, árvores de cada lugar e a paisagem pintada do mapa e do fundo das joias.
const CEN = {
  vila:      { nome: 'Vila Real',            chao: 0x58b53a, rua: 0xe2c48e, ceuT: 0x2f8df0, ceuH: 0xcdeeff, copa: 0x3aa034, copa2: 0x6cc83e, telha: 0xe0344e, parede: 0xfff0cf, muro: 0xb9adcf, monte: 0x4aa040, agua: 0x2a9be8, arv: 'redonda', clima: 'polen', pal: [0xff4f7a, 0x33b4ff, 0xffd34d, 0x4fe08a, 0xb06bff] },
  feira:     { nome: 'Feira do Reino',       chao: 0x74c244, rua: 0xe8c078, ceuT: 0x3a9af4, ceuH: 0xfff0c0, copa: 0x4aae3a, copa2: 0xffb63a, telha: 0x3a7bd8, parede: 0xffe8c0, muro: 0xc8a0c0, monte: 0x5cb040, agua: 0x2ab0d8, arv: 'redonda', clima: 'confete', pal: [0xff5a3a, 0xffd34d, 0x33b4ff, 0xff6ad0, 0x4fe08a] },
  fazenda:   { nome: 'Fazenda do Moinho',    chao: 0x9cc83a, rua: 0xc99a58, ceuT: 0x46a8f4, ceuH: 0xfff2c0, copa: 0x5cae3a, copa2: 0x8ac83a, telha: 0xc8402e, parede: 0xf6ecd4, muro: 0xa88a60, monte: 0x86b83a, agua: 0x3aa8d8, arv: 'redonda', clima: 'polen', pal: [0xe85a2a, 0xffc83a, 0x7ac83a, 0x3aa8e8, 0xc88a4a] },
  floresta:  { nome: 'Floresta Encantada',   chao: 0x2a8a4e, rua: 0x9a7a4a, ceuT: 0x5a48c8, ceuH: 0xffb8e0, copa: 0x7a48d8, copa2: 0x3ab88a, telha: 0x6a3ab8, parede: 0xe0d4f0, muro: 0x7a6aa0, monte: 0x2a7050, agua: 0x2ac0b8, arv: 'redonda', clima: 'vagalume', pal: [0x9a5aff, 0x3ae0a0, 0xff7ad0, 0x4a9aff, 0xc8f04a] },
  deserto:   { nome: 'Dunas do Faraó',       chao: 0xeebc62, rua: 0xc88a42, ceuT: 0x2f9ae0, ceuH: 0xffe2a0, copa: 0x4a9a3a, copa2: 0xff6a9a, telha: 0xd8702a, parede: 0xf8d898, muro: 0xd8a860, monte: 0xdca850, agua: 0x20b8c0, arv: 'cacto', clima: 'areia', pal: [0xff9a2a, 0x20b8c0, 0xe85a3a, 0xffd86a, 0x7a5ad8] },
  neve:      { nome: 'Vale Nevado',          chao: 0xe2eefc, rua: 0xa8c4e4, ceuT: 0x4a9ae8, ceuH: 0xe8f6ff, copa: 0x2a7a5e, copa2: 0xffffff, telha: 0x3a6ac8, parede: 0xe8eef8, muro: 0x98acd0, monte: 0xc8dcf4, agua: 0x5ab0e8, arv: 'pinheiro', neve: true, clima: 'neve', pal: [0x4ab8ff, 0xf4faff, 0x3a7ae8, 0x8ae8ff, 0xa08aff] },
  vulcao:    { nome: 'Vulcão em Chamas',     chao: 0x4a3840, rua: 0x7a5444, ceuT: 0x4a1830, ceuH: 0xff8a40, copa: 0x5a4048, copa2: 0xff5a1a, telha: 0xb0301a, parede: 0x8a7078, muro: 0x685058, monte: 0x3a2a32, agua: 0xff5a10, lava: true, arv: 'rocha', clima: 'brasa', pal: [0xff5a1a, 0xffb01a, 0xe82a3a, 0xffe04a, 0x8a3aff] },
  pantano:   { nome: 'Pântano Sombrio',      chao: 0x56783a, rua: 0x8a7040, ceuT: 0x2f5a50, ceuH: 0xc0e08a, copa: 0x5a7a2a, copa2: 0x8aa83a, telha: 0x7a4a2a, parede: 0xc8c090, muro: 0x6a7a5a, monte: 0x3a5a34, agua: 0x6a9a2a, arv: 'morta', clima: 'vagalume', pal: [0x8ac83a, 0x4a9a6a, 0xd8c83a, 0x7a5a9a, 0x3ac8b0] },
  cristal:   { nome: 'Cidade de Cristal',    chao: 0x5a48a8, rua: 0x9a88e8, ceuT: 0x2a1a78, ceuH: 0xe88aff, copa: 0x40e0e0, copa2: 0xff6ad8, telha: 0xff4aa8, parede: 0xe0d0ff, muro: 0x9a88e0, monte: 0x4a389a, agua: 0x38e0e0, arv: 'cristal', clima: 'brilho', estrelas: .5, pal: [0x40e0e0, 0xff5ab8, 0x8a6aff, 0xffe06a, 0x5affb0] },
  dragao:    { nome: 'Covil do Dragão',      chao: 0x5c4a6c, rua: 0x4a3458, ceuT: 0x240830, ceuH: 0xff6a4a, copa: 0x4a2a5a, copa2: 0xff4a2a, telha: 0xc8202a, parede: 0xb0a0b8, muro: 0x604a70, monte: 0x342044, agua: 0xff4a10, lava: true, arv: 'morta', clima: 'brasa', estrelas: .3, pal: [0xe82a3a, 0x8a3aff, 0xffa01a, 0x4a3a8a, 0xff5ab0] },
  praia:     { nome: 'Praia Dourada',        chao: 0xf6d890, rua: 0xe0a860, ceuT: 0x18a0f0, ceuH: 0xd8f8ff, copa: 0x34b048, copa2: 0x8ad83a, telha: 0xff6a4a, parede: 0xfff8e4, muro: 0xe0c08a, monte: 0x4ab060, agua: 0x14c4d8, arv: 'palmeira', clima: 'polen', pal: [0x14c4d8, 0xff7a5a, 0xffe05a, 0x3ad08a, 0xff6ab0] },
  cerejeira: { nome: 'Jardim das Cerejeiras', chao: 0x86c860, rua: 0xe8ccb0, ceuT: 0x68b0f4, ceuH: 0xffdcec, copa: 0xff8ac0, copa2: 0xffc4e0, telha: 0xc83a5a, parede: 0xfff4f0, muro: 0xc8a8b8, monte: 0x7ab878, agua: 0x4ac0e0, arv: 'cerejeira', clima: 'petala', pal: [0xff7ab8, 0xffc8e0, 0x7ad87a, 0xd83a6a, 0x8ac8ff] },
  oceano:    { nome: 'Fundo do Mar',         chao: 0x2f98a8, rua: 0xd8d098, ceuT: 0x084a9a, ceuH: 0x3ad0e0, copa: 0xff6a7a, copa2: 0xffb04a, telha: 0xff7a5a, parede: 0xc8f0f0, muro: 0x5aa8c0, monte: 0x1a6a9a, agua: 0x18b8e0, arv: 'coral', clima: 'bolha', mar: true, pal: [0xff7a6a, 0x2ad8e0, 0xffd05a, 0x7a6aff, 0x3af0a0] },
  cogumelo:  { nome: 'Vale dos Cogumelos',   chao: 0x3aa068, rua: 0xb89060, ceuT: 0x3a3ab0, ceuH: 0xffc890, copa: 0xf0384a, copa2: 0x9a5aff, telha: 0xf0384a, parede: 0xfff0dc, muro: 0x8a7ab0, monte: 0x2a7a5a, agua: 0x3ad0c0, arv: 'cogumelo', clima: 'vagalume', pal: [0xf0384a, 0xfff0dc, 0x9a5aff, 0x3ad080, 0xffb83a] },
  doces:     { nome: 'Reino dos Doces',      chao: 0xff9ccc, rua: 0xfff0c8, ceuT: 0x78c0ff, ceuH: 0xffe0f4, copa: 0xff4a9a, copa2: 0x5ae0c0, telha: 0xa85a3a, parede: 0xfff0dc, muro: 0xf0a86a, monte: 0xc89af0, agua: 0x9a5030, arv: 'doce', clima: 'confete', pal: [0xff5aa8, 0xffd84a, 0x5ae8c8, 0xa87aff, 0xff9a5a] },
  outono:    { nome: 'Outono do Reino',      chao: 0xc09a3a, rua: 0xd8b480, ceuT: 0x5a98d8, ceuH: 0xffdca0, copa: 0xe8602a, copa2: 0xffb02a, telha: 0x9a3a2a, parede: 0xf8e4c0, muro: 0xb09078, monte: 0xb0702a, agua: 0x3a98b8, arv: 'redonda', clima: 'folha', pal: [0xe8602a, 0xffb02a, 0xa83a2a, 0x8a9a3a, 0x5a7ab8] },
  aurora:    { nome: 'Terra da Aurora',      chao: 0xa8c8ec, rua: 0x7a98cc, ceuT: 0x081444, ceuH: 0x2a7a9a, copa: 0x1a6a6a, copa2: 0xe0f4ff, telha: 0x5a4ab8, parede: 0xd8e4f8, muro: 0x7a88c0, monte: 0x6a8ac8, agua: 0x2a88c8, arv: 'pinheiro', neve: true, clima: 'neve', estrelas: 1, aurora: 1, pal: [0x3af0b0, 0x5a8aff, 0xb06aff, 0xe0f4ff, 0x2ac8e8] },
  nuvens:    { nome: 'Reino das Nuvens',     chao: 0xf4eefc, rua: 0xffdca0, ceuT: 0x3a8cf0, ceuH: 0xffd8ec, copa: 0xffffff, copa2: 0xffd0ec, telha: 0x6a8af8, parede: 0xffffff, muro: 0xd8c8f0, monte: 0xe8dcfa, agua: 0x7ad0ff, arv: 'algodao', clima: 'brilho', pal: [0xff8ac8, 0x6ab8ff, 0xffe07a, 0xffffff, 0xa89aff] },
  lua:       { nome: 'Lua do Rei',           chao: 0x9a98b8, rua: 0xd0cce8, ceuT: 0x04041c, ceuH: 0x3a2a78, copa: 0x5affc8, copa2: 0xff6ad8, telha: 0x4a5ae8, parede: 0xe8e8f8, muro: 0x8a88b0, monte: 0x7a78a0, agua: 0x4a7aff, arv: 'cristal', clima: 'brilho', estrelas: 1, pal: [0x4affb0, 0x4a9aff, 0xff4aa8, 0xffe04a, 0xb04aff] },
  festa:     { nome: 'Noite de Festa',       chao: 0x3a7a58, rua: 0xd8a878, ceuT: 0x100a48, ceuH: 0x8a3ab0, copa: 0x2a8a5a, copa2: 0xffd04a, telha: 0xe83a8a, parede: 0xffe0c0, muro: 0x8a6ab0, monte: 0x2a5a58, agua: 0x4a5ae8, arv: 'redonda', clima: 'confete', estrelas: .8, pal: [0xff4a9a, 0xffd34d, 0x3ad8ff, 0x8a5aff, 0x5aff9a] },
};
// nomes antigos usados nos primeiros níveis de cada modo
const CEN_APELIDO = { ponte: ['vila'], reino: ['vila'], castelo: ['vila', 'tarde'], masmorra: ['pantano', 'noite'], gelo: ['neve'], ceu: ['nuvens'], poente: ['outono', 'tarde'], noite: ['festa'], doce: ['doces'], espaco: ['lua'] };
const _cenC = {};
const hexMix = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k).getHex(), cssH = h => '#' + new THREE.Color(h).getHexString();
function cenario(nome, hora) {
  const ap = CEN_APELIDO[nome]; if (ap) { nome = ap[0]; hora = hora || ap[1]; } if (!CEN[nome]) nome = 'vila'; hora = hora || 'dia';
  const ch = nome + hora; if (_cenC[ch]) return _cenC[ch];
  const T = { luz: 0xfff0d4, hemiC: hexMix(CEN[nome].ceuH, 0xffffff, .5), hemiF: hexMix(CEN[nome].chao, 0xffffff, .15), sol: 2.7, hemi: 1.15, solPos: [-6, 14, 7], estrelas: 0, aurora: 0, nuvem: 0xffffff, ...CEN[nome], id: nome, hora };
  if (T.lava) { T.luz = 0xffc8a0; T.nuvem = 0x8a5058; } if (T.estrelas > .7) { T.nuvem = hexMix(T.ceuH, 0xffffff, .25); T.luz = 0xdfe4ff; T.sol = 2.3; }
  if (hora === 'tarde' && !(T.estrelas > .7)) { T.ceuT = hexMix(T.ceuT, 0x6a3aa8, .5); T.ceuH = hexMix(T.ceuH, 0xff9a4a, .72); T.luz = 0xffb878; T.hemiC = 0xffd0c0; T.solPos = [-11, 9, 5]; T.nuvem = 0xffc0a8; T.sol = 3; T.hemi = 1.05; }
  if (hora === 'noite') { T.ceuT = hexMix(T.ceuT, 0x050828, .88); T.ceuH = hexMix(T.ceuH, 0x3a4aa8, .74); T.luz = 0xa8c0ff; T.hemiC = 0x8a9aff; T.hemiF = hexMix(T.hemiF, 0x202a60, .5); T.sol = 1.9; T.hemi = 1.1; T.estrelas = 1; T.nuvem = 0x5a68b0; if (!/vagalume|brasa|brilho|neve/.test(T.clima)) T.clima = 'vagalume'; }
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
MAT.ouro.color.setHex(0xffc22e); MAT.ouro.emissive.setHex(0x8a4c00); MAT.ouro.emissiveIntensity = .3; MAT.ouro.roughness = .26;

// ---------- céu ----------
const RUIDO_GLSL = 'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}';
const MODELOS_CEU = [];
function criarCeu(cena, raio = 250, volta = false) { // volta = cena vista de todos os ângulos (torre)
  const u = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, nuv: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, .3, -1) }, solC: { value: new THREE.Color() }, est: { value: 0 }, aur: { value: 0 }, mar: { value: 0 }, t: { value: 0 }, volta: { value: volta ? 1 : 0 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(raio, 32, 20), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: RUIDO_GLSL + `uniform vec3 top,hor,nuv,sol,solC;uniform float est,aur,mar,t,volta;varying vec3 vD;
      void main(){vec3 d=normalize(vD);float y=mix(d.y,d.y*.55+.5,volta),k=pow(clamp(y,0.,1.),.6);vec3 c=mix(hor,top,k);
        float s=max(dot(d,normalize(sol)),0.);c+=solC*(pow(s,8.)*.18+pow(s,60.)*.35+smoothstep(.9982,.999,s)*.9);
        vec2 q=volta>.5?vec2(atan(d.z,d.x)*2.2,d.y*3.4):d.xz/(abs(d.y)+.22)*1.1;
        if(est>0.){vec2 g=(volta>.5?vec2(atan(d.z,d.x),d.y)*22.:d.xz/(abs(d.y)+.4)*26.);vec2 i=floor(g),f=fract(g)-.5;float r=h2(i);vec2 o=vec2(h2(i+3.),h2(i+7.))*.6-.3;float e=smoothstep(.09,.0,length(f-o))*step(.72,r)*(.6+.4*sin(t*2.+r*40.));c+=e*est*smoothstep(0.,.25,volta>.5?1.:y);}
        if(aur>0.){float w=sin(d.x*5.+t*.15+fb(d.xz*3.+t*.05)*4.);float b=smoothstep(.05,.25,y)*smoothstep(.85,.3,y);c+=aur*b*pow(.5+.5*w,3.)*mix(vec3(.1,.95,.55),vec3(.55,.25,1.),smoothstep(.2,.6,y))*.75;}
        if(mar>0.){c+=vec3(.25,.5,.5)*pow(fb(vec2(d.x*6.+d.y*2.,t*.12)),2.)*smoothstep(0.,.8,y);}
        else{float n=fb(q+vec2(t*.012,0.));float a=smoothstep(.5,.72,n)*(volta>.5?.85:smoothstep(.02,.16,y));vec3 cn=mix(nuv*.8+hor*.12,nuv,smoothstep(.5,.85,n));c=mix(c,cn,a*(1.-est*.45));}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = -10; cena.add(m);
  m.userData.pintar = T => { u.top.value.set(T.ceuT); u.hor.value.set(T.ceuH); u.nuv.value.set(T.nuvem); u.sol.value.set(T.solPos[0] * .8, volta ? 2 : 4.5, -14); u.solC.value.set(T.luz).multiplyScalar(T.mar ? .2 : 1); u.est.value = T.estrelas; u.aur.value = T.aurora; u.mar.value = T.mar ? 1 : 0; };
  m.userData.tick = dt => { u.t.value += dt; }; return m;
}

// ---------- luz do sol com sombra de verdade ----------
const CELULAR = matchMedia('(pointer: coarse)').matches; const SOIS = [];
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
function criarLuz(cena, alcance = 14, longe = 60) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0x446644, 1.1), sol = new THREE.DirectionalLight(0xffffff, 2.6), contra = new THREE.DirectionalLight(0xb0c8ff, .5);
  contra.position.set(6, 5, -8); sol.castShadow = true; sol.shadow.mapSize.setScalar(CELULAR ? 1024 : 2048); const c = sol.shadow.camera; c.left = c.bottom = -alcance; c.right = c.top = alcance; c.near = 1; c.far = longe; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03; sol.shadow.radius = 3;
  cena.add(hemi, sol, sol.target, contra); cena.environmentIntensity = .32; SOIS.push(sol); const dir = new THREE.Vector3(-6, 14, 7);
  const L = { hemi, sol, contra, pintar(T) { hemi.color.set(T.hemiC); hemi.groundColor.set(T.hemiF); hemi.intensity = T.hemi; sol.color.set(T.luz); sol.intensity = T.sol; dir.set(...T.solPos).normalize(); L.seguir(0, 0, 0); },
    seguir(x, y, z) { const p = alcance / 24; x = Math.round(x / p) * p; z = Math.round(z / p) * p; sol.target.position.set(x, y, z); sol.position.set(x, y, z).addScaledVector(dir, longe * .5); } };
  return L;
}
function sombrear(g, faz = true, recebe = true) { g.traverse(o => { if (!o.isMesh || !o.material || o.material.visible === false || o.material.isMeshBasicMaterial) return; o.castShadow = faz && !o.material.transparent; o.receiveShadow = recebe; }); return g; }

// ---------- clima: neve, pétalas, folhas, brasas, bolhas... (um desenho só, animado na placa de vídeo) ----------
const CLIMAS = { // cor 1, cor 2, velocidade [x,y,z], tamanho, achatado, balanço, luz própria
  polen: [0xfff6c0, 0xffffff, [.25, .12, 0], .07, 1, .5, 1], neve: [0xffffff, 0xe0f0ff, [.25, -1, 0], .13, 1, .6, 0], petala: [0xff9ccc, 0xffd8ea, [.55, -.75, .1], .2, 1.9, 1, 0], folha: [0xe8702a, 0xffc03a, [.6, -.9, .1], .24, 1.8, 1.1, 0],
  brasa: [0xff6a1a, 0xffd04a, [.2, 1.2, 0], .1, 1, .5, 1], bolha: [0xbff4ff, 0xffffff, [0, 1, 0], .2, 1, .35, 2], vagalume: [0xd8ff6a, 0x8affc8, [.1, .08, 0], .17, 1, 1.4, 3], confete: [0xff5aa8, 0x5ad8ff, [.2, -.9, 0], .16, 1.6, .9, 0], areia: [0xffe6a8, 0xf0c070, [1.8, -.12, .2], .06, 1, .3, 0], brilho: [0xffffff, 0xffc8ff, [.05, .15, 0], .15, 1, .7, 3],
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
        else{c=mix(cor*.55,cor,a*1.3);c=mix(c,cor+vec3(.3),smoothstep(.72,.95,l)*.6);c+=smoothstep(.93,1.,l)*.55;}
        c=mix(c,neb,smoothstep(perto,longe,vZ));gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` });
  m.userData.pintar = T => { u.cor.value.set(T.agua); if (T.hora === 'noite' && !T.lava) u.cor.value.multiplyScalar(.55); u.neb.value.set(T.ceuH); u.lava.value = T.lava ? 1 : 0; }; m.userData.tick = dt => { u.t.value += dt; }; return m;
}

// ---------- geometrias unidas com cor por vértice (com sombra suave embaixo) ----------
const _dj = new THREE.Object3D();
function juntaGeo(partes, degrade = true) {
  const pos = [], nor = [], col = [], c = new THREE.Color(); let y0 = 1e9, y1 = -1e9;
  for (const [g0, cor, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of partes) {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); _dj.position.set(...p); _dj.rotation.set(...r); _dj.scale.set(...s); _dj.updateMatrix(); g.applyMatrix4(_dj.matrix);
    c.set(cor); const a = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < a.count; i++) { const y = a.getY(i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); pos.push(a.getX(i), y, a.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); } g.dispose();
  }
  if (degrade) for (let i = 0; i < pos.length / 3; i++) { const k = .74 + .34 * (pos[i * 3 + 1] - y0) / Math.max(.01, y1 - y0); for (let j = 0; j < 3; j++) col[i * 3 + j] *= k; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return o;
}
const Gx = { bx: (w, h, d) => new THREE.BoxGeometry(w, h, d), cil: (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), cone: (r, h, n = 9) => new THREE.ConeGeometry(r, h, n), esf: (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b), oct: r => new THREE.OctahedronGeometry(r, 0), ico: (r, d = 1) => new THREE.IcosahedronGeometry(r, d) };
const TRONCO = 0x8a5226;
const ARVORES = { // altura de ~3, raio de ~1
  redonda: T => [[Gx.cil(.17, .28, 1.3), TRONCO, [0, .6, 0]], [Gx.ico(.95), T.copa, [0, 1.85, 0]], [Gx.ico(.62), T.copa2, [-.52, 2.3, .28]], [Gx.ico(.58), T.copa, [.58, 1.55, .3]], [Gx.ico(.5), T.copa2, [.25, 2.65, -.1]]],
  pinheiro: T => [[Gx.cil(.18, .24, .7), TRONCO, [0, .35, 0]], ...[[1.08, 1.15, 1.1], [.86, 1.05, 1.75], [.62, .95, 2.4], [.36, .75, 2.95]].flatMap(([r, h, y]) => [[Gx.cone(r, h, 9), T.copa, [0, y, 0]], ...(T.neve ? [[Gx.cone(r * .74, h * .66, 9), 0xf6fbff, [0, y + h * .2, 0]]] : [])])],
  palmeira: T => [...[0, 1, 2, 3, 4].map(i => [Gx.cil(.13, .18, .62, 7), i % 2 ? 0xa87440 : 0x946234, [Math.pow(i / 4, 1.6) * .55, .28 + i * .55, 0], [0, 0, -.06 - i * .07]]), ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const a = i / 7 * 6.283; return [[Gx.cone(.24, 1.35, 4), i % 2 ? T.copa : T.copa2, [.62 + Math.cos(a) * .58, 2.72, Math.sin(a) * .58], [Math.sin(a) * 1.85, 0, -Math.cos(a) * 1.85], [1, 1, .35]]]; }), [Gx.esf(.15, 7, 6), 0x7a4420, [.75, 2.55, .12]], [Gx.esf(.15, 7, 6), 0x7a4420, [.5, 2.52, -.14]]],
  cacto: T => [[new THREE.CapsuleGeometry(.34, 1.7, 4, 9), T.copa, [0, 1.15, 0]], [new THREE.CapsuleGeometry(.19, .45, 4, 8), T.copa, [.52, 1.25, 0], [0, 0, 1.35]], [new THREE.CapsuleGeometry(.19, .5, 4, 8), T.copa, [.8, 1.62, 0]], [new THREE.CapsuleGeometry(.17, .35, 4, 8), T.copa, [-.48, .95, 0], [0, 0, -1.35]], [new THREE.CapsuleGeometry(.17, .45, 4, 8), T.copa, [-.7, 1.28, 0]], [Gx.ico(.2, 0), T.copa2, [0, 2.4, 0]], [Gx.ico(.12, 0), T.copa2, [.8, 2.12, 0]]],
  cerejeira: T => [[Gx.cil(.16, .28, 1.2), 0x6a3a34, [0, .55, 0], [0, 0, .1]], [Gx.cil(.09, .14, .9, 6), 0x6a3a34, [-.38, 1.35, 0], [0, 0, .75]], [Gx.cil(.09, .14, .9, 6), 0x6a3a34, [.3, 1.4, .05], [0, 0, -.7]], [Gx.ico(.75), T.copa, [-.62, 1.95, 0]], [Gx.ico(.78), T.copa, [.62, 1.95, .1]], [Gx.ico(.7), T.copa2, [0, 2.45, 0]], [Gx.ico(.5), T.copa2, [.1, 1.9, .58]], [Gx.ico(.48), T.copa, [-.1, 2, -.6]]],
  cogumelo: T => [[Gx.cil(.26, .4, 1.5, 10), 0xfff2dc, [0, .75, 0]], [new THREE.SphereGeometry(1.08, 16, 7, 0, 6.284, 0, 1.6), T.copa, [0, 1.35, 0], [0, 0, 0], [1, .95, 1]], [Gx.cil(1.05, .7, .16, 16), 0xffe0c0, [0, 1.3, 0]], ...[[0, .98, 0], [.62, .72, .35], [-.55, .74, .45], [.1, .66, .78], [-.35, .7, -.65], [.55, .65, -.55]].map(([x, y, z], i) => [Gx.esf(i ? .17 : .22, 7, 5), 0xffffff, [x, 1.35 + y * .95, z]]), [Gx.cil(.09, .13, .5, 7), 0xfff2dc, [.72, .25, .4]], [new THREE.SphereGeometry(.34, 10, 5, 0, 6.284, 0, 1.6), T.copa2, [.72, .46, .4]]],
  coral: T => [[Gx.cil(.18, .3, 1, 7), T.copa, [0, .5, 0]], ...[[-.42, 1.35, .75, 0], [.42, 1.4, -.7, 0], [0, 1.6, 0, .3], [.1, 1.2, -.3, -.8]].flatMap(([x, y, rz, rx]) => [[Gx.cil(.1, .16, 1.15, 6), T.copa, [x, y, rx * .5], [rx, 0, rz]], [Gx.esf(.19, 7, 6), T.copa2, [x - Math.sin(rz) * .58, y + .56, rx * .5 + Math.sin(rx) * .5]]]), [Gx.ico(.42), T.copa2, [.75, .28, .3], [0, 0, 0], [1, .7, 1]], [Gx.cone(.16, 1.7, 5), 0x3ad08a, [-.75, .85, .25], [.1, 0, .12]], [Gx.cone(.13, 1.3, 5), 0x2ab878, [-.6, .65, -.25], [-.1, 0, -.1]]],
  doce: T => [[Gx.cil(.08, .08, 1.9, 7), 0xffffff, [0, .95, 0]], [Gx.cil(.85, .85, .26, 22), T.copa, [0, 2.2, 0], [Math.PI / 2, 0, 0]], [Gx.cil(.6, .6, .3, 20), 0xffffff, [0, 2.2, 0], [Math.PI / 2, 0, 0]], [Gx.cil(.38, .38, .34, 16), T.copa2, [0, 2.2, 0], [Math.PI / 2, 0, 0]], [Gx.cil(.17, .17, .38, 12), 0xffffff, [0, 2.2, 0], [Math.PI / 2, 0, 0]], [Gx.ico(.32), T.copa2, [.6, .28, .3]], [Gx.ico(.26), 0xffd84a, [-.5, .22, .35]]],
  cristal: T => [[Gx.oct(.6), T.copa, [0, 1.35, 0], [0, .4, 0], [.85, 2.2, .85]], [Gx.oct(.45), T.copa2, [.58, .8, .2], [0, .2, -.42], [.8, 1.9, .8]], [Gx.oct(.42), T.copa2, [-.55, .75, .1], [.1, .5, .46], [.8, 1.8, .8]], [Gx.oct(.34), T.copa, [.05, .55, .6], [.5, 0, 0], [.8, 1.7, .8]], [new THREE.DodecahedronGeometry(.62, 0), T.muro, [0, .1, 0], [0, 0, 0], [1.4, .45, 1.2]]],
  rocha: T => [[new THREE.DodecahedronGeometry(.95, 0), T.copa, [0, .6, 0], [.2, .4, 0], [1, 1.15, .9]], [new THREE.DodecahedronGeometry(.6, 0), T.muro, [.65, .35, .35], [.5, 0, .3]], [Gx.cone(.5, 1.9, 5), T.copa, [-.4, 1.2, -.2], [0, .5, .12]], [Gx.oct(.22), T.copa2, [.25, 1.15, .72]], [Gx.oct(.16), T.copa2, [-.3, .75, .75]]],
  morta: T => [[Gx.cil(.13, .32, 1.7, 7), 0x5a4438, [0, .85, 0], [0, 0, .08]], [Gx.cil(.05, .12, 1.3, 5), 0x5a4438, [-.5, 1.95, 0], [0, 0, .85]], [Gx.cil(.05, .12, 1.4, 5), 0x5a4438, [.42, 2.05, .1], [.15, 0, -.7]], [Gx.cil(.04, .08, .9, 5), 0x5a4438, [.02, 2.2, -.25], [-.5, 0, .1]], [Gx.ico(.42, 0), T.copa2, [-1, 2.35, 0], [0, 0, 0], [1, .55, 1]], [Gx.ico(.45, 0), T.copa, [.9, 2.55, .15], [0, 0, 0], [1, .55, 1]], [Gx.ico(.36, 0), T.copa2, [.05, 2.7, -.45], [0, 0, 0], [1, .6, 1]]],
  algodao: T => [[Gx.cil(.12, .16, 1.4, 8), 0xffd98a, [0, .7, 0]], [Gx.ico(.7, 2), T.copa, [0, 1.95, 0]], [Gx.ico(.5, 2), T.copa2, [-.6, 1.75, .1]], [Gx.ico(.52, 2), T.copa, [.6, 1.72, 0]], [Gx.ico(.45, 2), T.copa2, [.15, 2.45, 0]], [Gx.ico(.4, 2), T.copa, [0, 1.65, .55]]],
};
const MAT_VERT = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .7 }), MAT_CRIS = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: .12, metalness: .1, clearcoat: 1, flatShading: true, envMap: ENV, envMapIntensity: 1.4 });
const matArv = T => T.arv === 'cristal' ? MAT_CRIS : MAT_VERT, geoArvore = T => juntaGeo(ARVORES[T.arv](T));
// miudezas do chão: capim, flores, pedrinhas
function geoMiudo(T, k) {
  if (k === 0) { const c = T.neve || T.lava || T.id === 'lua' ? T.muro : hexMix(T.chao, T.copa, .5); return juntaGeo(T.neve || T.lava || T.id === 'lua' || T.id === 'nuvens' ? [[new THREE.DodecahedronGeometry(.2, 0), c, [0, .08, 0], [0, 0, 0], [1.2, .7, 1]], [new THREE.DodecahedronGeometry(.12, 0), c, [.22, .05, .1]]] : [-1, 0, 1, 2].map(i => [Gx.cone(.045, .38 + (i & 1) * .1, 4), c, [i * .07, .18, (i & 1) * .08], [0, 0, -i * .22]])); }
  return juntaGeo([[Gx.cil(.02, .02, .28, 4), 0x3a9a3a, [0, .14, 0]], ...[0, 1, 2, 3, 4].map(i => [Gx.esf(.075, 6, 4), T.pal[k % T.pal.length], [Math.cos(i * 1.257) * .1, .3, Math.sin(i * 1.257) * .1], [0, 0, 0], [1, .5, 1]]), [Gx.esf(.06, 6, 4), 0xffe05a, [0, .33, 0]]]);
}
function espalhar(G, geo, mat, lista, sombra = true) { // lista de [x, y, z, escala, giro]
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lista.length)), d = new THREE.Object3D(), c = new THREE.Color(); m.count = lista.length; m.frustumCulled = false;
  lista.forEach(([x, y, z, s, r], i) => { d.position.set(x, y, z); d.rotation.set(0, r, 0); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); c.setScalar(.88 + ((i * 37) % 10) * .022); m.setColorAt(i, c); }); m.castShadow = sombra; m.receiveShadow = true; G.add(m); return m;
}
const soltar = G => { for (const o of [...G.children]) { G.remove(o); o.traverse(q => { if (q.geometry && !q.isSprite) q.geometry.dispose(); if (q.isInstancedMesh) q.dispose(); }); } }; // geometria compartilhada volta sozinha para a placa quando for usada de novo

// ---------- chão: textura que se repete, com manchas suaves e capim ----------
const TEX_CHAO = texCanvas(256, 256, () => {}); TEX_CHAO.wrapS = TEX_CHAO.wrapT = THREE.RepeatWrapping; let chaoAtual = '';
function pintarChao(g, w, h, T, n = 1) {
  const b = new THREE.Color(T.chao), esc = cssH(b.clone().multiplyScalar(.72)), cla = cssH(b.clone().lerp(new THREE.Color(T.copa2), .25).lerp(new THREE.Color(0xffffff), .18)); g.fillStyle = cssH(b); g.fillRect(0, 0, w, h);
  const vol = (x, y, r, f) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (x + dx + r > 0 && x + dx - r < w && y + dy + r > 0 && y + dy - r < h) f(x + dx, y + dy); };
  for (let i = 0; i < 26 * n; i++) { const x = Math.random() * w, y = Math.random() * h, r = 18 + Math.random() * 42; vol(x, y, r, (a, c) => { const q = g.createRadialGradient(a, c, 0, a, c, r), k = i % 2 ? esc : cla; g.globalAlpha = .28; q.addColorStop(0, k); q.addColorStop(1, k + '00'); g.fillStyle = q; g.fillRect(a - r, c - r, r * 2, r * 2); }); }
  g.lineWidth = 1.6; g.lineCap = 'round'; for (let i = 0; i < 520 * n; i++) { const x = Math.random() * w, y = Math.random() * h; g.globalAlpha = .3 + Math.random() * .25; g.strokeStyle = i % 2 ? esc : cla; g.beginPath(); if (T.neve || T.lava || /praia|deserto|lua|nuvens|doces|oceano/.test(T.id)) { g.arc(x, y, .8 + Math.random(), 0, 7); g.fillStyle = g.strokeStyle; g.fill(); } else { g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 4, y - 3 - Math.random() * 5); g.stroke(); } }
  g.globalAlpha = 1;
}
function texChao(T) { const k = T.id; if (k !== chaoAtual) { chaoAtual = k; pintarChao(TEX_CHAO.image.getContext('2d'), 256, 256, T); TEX_CHAO.needsUpdate = true; } return TEX_CHAO; }
// calçamento de pedras irregulares dentro de um retângulo (px)
function calcar(g, x0, y0, x1, y1, lado, corH) { const c = new THREE.Color(corH), t = new THREE.Color(); let l = 0; for (let y = y0; y < y1; y += lado * .8, l++) for (let x = x0 - (l % 2) * lado * .5; x < x1; x += lado) { t.copy(c).multiplyScalar(.86 + Math.random() * .24); g.fillStyle = cssH(t); const m = lado * .07; g.beginPath(); g.roundRect(x + m, y + m, lado - m * 2 + Math.random() * m, lado * .8 - m * 2, lado * .2); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + lado * .2, y + m * 1.6, lado * .5, lado * .07); } }

// ---------- desenhos em 2D (mapa, fundo das joias, cartões): árvore de cada lugar ----------
function arvore2D(g, x, y, s, T, vivo = 1) {
  const A = T.arv, c = cssH(T.copa), c2 = cssH(T.copa2), sombra = cssH(hexMix(T.copa, 0x101030, .3)), bola = (a, b, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }, tri = (a, b, w, h, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(a - w, b); g.lineTo(a, b - h); g.lineTo(a + w, b); g.closePath(); g.fill(); };
  const troncoR = (w, h, f = '#8a5226') => { g.fillStyle = f; g.fillRect(-w / 2, -h, w, h); };
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= vivo; g.fillStyle = 'rgba(10,10,50,.22)'; g.beginPath(); g.ellipse(4, 1, 17, 5, 0, 0, 7); g.fill();
  if (A === 'redonda' || A === 'cerejeira' || A === 'algodao') { troncoR(6, 22, A === 'algodao' ? '#ffd98a' : '#7a4424'); bola(-9, -26, 12, sombra); bola(10, -25, 12, sombra); bola(0, -34, 15, c); bola(-9, -29, 10, c); bola(9, -29, 9, c); bola(-5, -40, 8, c2); bola(6, -34, 5, c2); }
  else if (A === 'pinheiro') { troncoR(6, 10); for (const [b, w, h] of [[-6, 17, 24], [-19, 14, 22], [-32, 10, 20]]) { tri(0, b, w, h, c); if (T.neve) { g.fillStyle = '#f6fbff'; g.beginPath(); g.moveTo(-w * .5, b - h * .5); g.lineTo(0, b - h); g.lineTo(w * .5, b - h * .5); g.quadraticCurveTo(w * .2, b - h * .38, 0, b - h * .52); g.quadraticCurveTo(-w * .2, b - h * .36, -w * .5, b - h * .5); g.fill(); } } }
  else if (A === 'palmeira') { g.strokeStyle = '#a06c38'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(1, -22, 8, -40); g.stroke(); g.lineWidth = 5.5; g.lineCap = 'round'; [[-16, -34], [-13, -50], [3, -57], [22, -54], [30, -40], [22, -30]].forEach(([a, b], i) => { g.strokeStyle = i % 2 ? c : c2; g.beginPath(); g.moveTo(8, -41); g.quadraticCurveTo((8 + a) / 2, Math.min(-41, b) - 8, a, b); g.stroke(); }); bola(6, -37, 3, '#7a4420'); bola(11, -37, 3, '#7a4420'); }
  else if (A === 'cacto') { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = 11; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -38); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(0, -16); g.lineTo(12, -16); g.lineTo(12, -28); g.moveTo(0, -12); g.lineTo(-11, -12); g.lineTo(-11, -22); g.stroke(); bola(0, -44, 4, c2); }
  else if (A === 'cogumelo') { g.fillStyle = '#fff2dc'; g.fillRect(-6, -22, 12, 22); g.fillStyle = c; g.beginPath(); g.ellipse(0, -21, 20, 20, 0, Math.PI, 0); g.fill(); bola(-9, -29, 3.4, '#fff'); bola(3, -34, 4, '#fff'); bola(12, -26, 2.8, '#fff'); }
  else if (A === 'coral') { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = 6; for (const a of [-.7, -.2, .3, .8]) { g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(a * 10, -16, a * 22, -32 + Math.abs(a) * 8); g.stroke(); bola(a * 22, -32 + Math.abs(a) * 8, 4.5, c2); } }
  else if (A === 'doce') { troncoR(3.4, 26, '#fff'); bola(0, -36, 15, c); bola(0, -36, 11, '#fff'); bola(0, -36, 7, c2); bola(0, -36, 3, '#fff'); }
  else if (A === 'cristal') { for (const [a, r, h, w, f] of [[-9, -.35, 24, 6, c2], [10, .35, 26, 6, c2], [0, 0, 40, 9, c]]) { g.save(); g.translate(a, 0); g.rotate(r); g.fillStyle = f; g.beginPath(); g.moveTo(-w, -4); g.lineTo(-w, -h * .7); g.lineTo(0, -h); g.lineTo(w, -h * .7); g.lineTo(w, -4); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(-w, -4); g.lineTo(-w, -h * .7); g.lineTo(0, -h); g.lineTo(-w * .2, -4); g.fill(); g.restore(); } }
  else if (A === 'rocha') { tri(-5, 0, 13, 36, c); tri(8, 0, 13, 22, cssH(T.muro)); g.fillStyle = c2; g.fillRect(-7, -14, 3, 9); g.fillRect(6, -9, 3, 6); }
  else { g.strokeStyle = '#5a4438'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(-1, -24); g.stroke(); g.lineWidth = 3.4; g.beginPath(); g.moveTo(-1, -20); g.lineTo(-14, -36); g.moveTo(-1, -23); g.lineTo(12, -40); g.moveTo(-1, -23); g.lineTo(-2, -42); g.stroke(); bola(-14, -37, 6, c2); bola(12, -41, 6, c); }
  g.restore();
}
function castelo2D(g, x, y, s, T, a = 1) { g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; const p = cssH(hexMix(T.parede, T.ceuH, .3)), q = cssH(hexMix(T.muro, T.ceuH, .3)), t = cssH(hexMix(T.telha, T.ceuH, .15)); g.fillStyle = q; g.fillRect(-46, -34, 92, 36); for (let i = -46; i < 44; i += 12) g.fillRect(i, -40, 7, 8); for (const [cx, w, h] of [[-46, 15, 58], [46, 15, 58], [-18, 13, 74], [19, 13, 68], [0, 20, 92]]) { g.fillStyle = p; g.fillRect(cx - w / 2, -h, w, h); g.fillStyle = 'rgba(40,20,90,.16)'; g.fillRect(cx, -h, w / 2, h); g.fillStyle = t; g.beginPath(); g.moveTo(cx - w * .72, -h); g.lineTo(cx, -h - w * 1.7); g.lineTo(cx + w * .72, -h); g.fill(); g.fillStyle = T.estrelas > .5 ? '#ffe48a' : 'rgba(50,30,110,.55)'; g.fillRect(cx - 2, -h + 9, 4, 8); } g.fillStyle = 'rgba(50,25,90,.7)'; g.beginPath(); g.arc(0, -10, 8, Math.PI, 0); g.lineTo(8, 2); g.lineTo(-8, 2); g.fill(); g.restore(); }
// paisagem inteira: céu, sol/lua, nuvens, montanhas, castelo, morros com árvores e caminho. hz = altura do horizonte (0 a 1)
function pintarPaisagem(cv, T, { hz = .5, sem = 7, castelo = true } = {}) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, H = h * hz, u = Math.min(w, h * .7) / 390; let q = sem * 131 + 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, mix = (a, b, k) => cssH(hexMix(a, b, k));
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, cssH(T.ceuT)); gr.addColorStop(1, cssH(T.ceuH)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (T.estrelas) for (let i = 0; i < 110; i++) { g.globalAlpha = T.estrelas * (.3 + r() * .7); g.fillStyle = '#fff'; g.beginPath(); g.arc(r() * w, r() * H * .9, (.5 + r() * 1.3) * u, 0, 7); g.fill(); } g.globalAlpha = 1;
  if (T.aurora) for (let k = 0; k < 3; k++) { g.save(); g.globalCompositeOperation = 'lighter'; for (let x = 0; x < w; x += 3 * u) { const y = H * (.3 + k * .12) + Math.sin(x / w * 7 + k * 2) * H * .1, l = g.createLinearGradient(0, y - H * .28, 0, y); l.addColorStop(0, 'rgba(120,60,255,0)'); l.addColorStop(.6, `rgba(60,255,170,${.13 + .08 * Math.sin(x * .09 + k)})`); l.addColorStop(1, 'rgba(60,255,170,0)'); g.fillStyle = l; g.fillRect(x, y - H * .28, 3 * u, H * .28); } g.restore(); }
  { const x = w * .78, y = H * .3, R0 = (T.estrelas > .7 ? 26 : 32) * u, l = g.createRadialGradient(x, y, 0, x, y, R0 * 6); l.addColorStop(0, T.estrelas > .7 ? 'rgba(210,225,255,.55)' : 'rgba(255,244,190,.85)'); l.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); if (!T.mar) { g.fillStyle = T.estrelas > .7 ? '#f0f4ff' : '#fffbe0'; g.beginPath(); g.arc(x, y, R0, 0, 7); g.fill(); } }
  if (T.mar) for (let i = 0; i < 7; i++) { const x = r() * w; g.fillStyle = 'rgba(200,255,255,.10)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 26 * u, 0); g.lineTo(x + 90 * u + 60 * u * r(), h); g.lineTo(x - 30 * u, h); g.fill(); }
  else for (let i = 0; i < 6; i++) { const x = r() * w, y = H * (.1 + r() * .5), s = (.6 + r() * .9) * u; g.fillStyle = cssH(T.nuvem); g.globalAlpha = T.estrelas > .7 ? .35 : .85; for (const [a, b, c] of [[-26, 0, 14], [-8, -8, 19], [14, -4, 16], [31, 2, 11]]) { g.beginPath(); g.arc(x + a * s, y + b * s, c * s, 0, 7); g.fill(); } g.fillRect(x - 28 * s, y, 60 * s, 13 * s); } g.globalAlpha = 1;
  const cam = (base, amp, cor, f, pico) => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, h); const a = r() * 6; const y = x => base - amp * (pico ? Math.abs(Math.sin(x / w * f + a)) * .8 + Math.abs(Math.sin(x / w * f * 2.3 + a * 2)) * .35 : .5 + .5 * Math.sin(x / w * f + a)); for (let x = 0; x <= w + 4; x += 4) g.lineTo(x, y(x)); g.lineTo(w, h); g.fill(); return y; };
  cam(H + 6 * u, 120 * u, mix(T.monte, T.ceuH, .68), 5, 1); cam(H + 8 * u, 74 * u, mix(T.monte, T.ceuH, .45), 7, 1);
  if (castelo) castelo2D(g, w * .27, H + 2 * u, 1.05 * u, T);
  const camadas = [[H + 26 * u, 34, .24, 5, .55, 8], [H + 78 * u, 40, .1, 4, .85, 6], [H + 170 * u, 46, 0, 3, 1.35, 5]];
  for (const [b, amp, k, f, esc, n] of camadas) { const y = cam(b, amp * u, mix(T.chao, T.ceuH, k), f); const lg = g.createLinearGradient(0, b - amp * u, 0, b + 120 * u); lg.addColorStop(0, 'rgba(255,255,255,.12)'); lg.addColorStop(1, 'rgba(20,10,60,.16)'); g.fillStyle = lg; g.fillRect(0, b, w, 200 * u); const xs = Array.from({ length: n }, () => r() * w).sort(); for (const x of xs) if (esc < 1 || x < w * .2 || x > w * .8) arvore2D(g, x, y(x) + 7 * u * esc, esc * u * (.85 + r() * .4), T, 1); }
  gr = g.createLinearGradient(0, H + 170 * u, 0, h); gr.addColorStop(0, cssH(T.chao) + '00'); gr.addColorStop(1, mix(T.chao, 0x140a40, .55)); g.fillStyle = gr; g.fillRect(0, H + 170 * u, w, h);
}
// trecho do mapa visto de cima: chão do lugar, manchas, lago, árvores e casinhas; "livre(y)" diz onde passa a trilha
function pintarTrecho(cv, T, sem, trilha) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, u = w / 390; let q = sem * 977 + 13; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  pintarChao(g, w, h, T, Math.ceil(h / 700)); const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(20,10,60,.28)'); gr.addColorStop(.2, 'rgba(20,10,60,0)'); gr.addColorStop(.8, 'rgba(20,10,60,0)'); gr.addColorStop(1, 'rgba(20,10,60,.28)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const y = h * (.12 + i * .24) + r() * 40 * u, lado = trilha(y) > w / 2 ? 0 : 1, x = lado ? w * .93 : w * .07, a = (62 + r() * 26) * u, b = (38 + r() * 18) * u; g.fillStyle = cssH(hexMix(T.agua, 0xffffff, .5)); g.beginPath(); g.ellipse(x, y, a + 6 * u, b + 6 * u, 0, 0, 7); g.fill(); g.fillStyle = cssH(T.agua); g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2 * u; for (let k = 0; k < 4; k++) { const xx = x - a * .5 + r() * a, yy = y - b * .5 + r() * b; g.beginPath(); g.moveTo(xx - 9 * u, yy); g.quadraticCurveTo(xx, yy - 5 * u, xx + 9 * u, yy); g.stroke(); } }
  const casa = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(10,10,50,.22)'; g.beginPath(); g.ellipse(5, 1, 26, 7, 0, 0, 7); g.fill(); g.fillStyle = cssH(T.parede); g.fillRect(-18, -24, 36, 24); g.fillStyle = cssH(T.telha); g.beginPath(); g.moveTo(-24, -22); g.lineTo(0, -44); g.lineTo(24, -22); g.fill(); g.fillStyle = '#7a4418'; g.fillRect(-5, -14, 10, 14); g.fillStyle = T.estrelas > .5 ? '#ffe48a' : '#7fd0ff'; g.fillRect(-15, -17, 7, 7); g.fillRect(8, -17, 7, 7); g.restore(); };
  const os = []; for (let i = 0; i < h / u / 15; i++) { const y = 20 * u + r() * (h - 24 * u), t = trilha(y), x = r() * w; if (Math.abs(x - t) < 62 * u) continue; os.push([x, y, r()]); } os.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of os) k < .1 ? casa(x, y, (.8 + k * 3) * u) : k < .4 ? (g.fillStyle = cssH(T.pal[Math.floor(k * 50) % 5]), [0, 1, 2, 3, 4].forEach(i => { g.beginPath(); g.arc(x + Math.cos(i * 1.257) * 3.4 * u, y + Math.sin(i * 1.257) * 3.4 * u, 2.4 * u, 0, 7); g.fill(); }), g.fillStyle = '#ffe96a', g.beginPath(), g.arc(x, y, 2 * u, 0, 7), g.fill()) : arvore2D(g, x, y, (.7 + k * .55) * u, T);
  if (T.hora === 'noite' || T.estrelas > .7) { g.fillStyle = 'rgba(16,16,80,.3)'; g.fillRect(0, 0, w, h); }
}
