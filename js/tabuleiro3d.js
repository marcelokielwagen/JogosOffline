// Tabuleiro 3D do Caça-Palavras: peças entalhadas numa bandeja, sobre uma escrivaninha.
// O tabuleiro mede sempre 10 x 10; as peças encolhem conforme o número de casas. y é a altura, -z é o fundo.
import * as THREE from 'three';

// Material das peças em cada uma das 10 fases. tx: textura (força, repetição); r: aspereza; m: metal; v: verniz.
export const PELES = [
  { nome: 'Madeira', cor: '#d9b27a', tinta: '#2c1808', base: '#6e4524', r: .55, m: 0, v: .25, tx: ['madeira', .75, .34] },
  { nome: 'Nogueira', cor: '#7d4e2d', tinta: '#f3dcb2', base: '#3c2213', r: .42, m: 0, v: .5, tx: ['madeira', .8, .34] },
  { nome: 'Porcelana', cor: '#f3efe4', tinta: '#1c3766', base: '#2c4a78', r: .34, m: 0, v: .45, tx: ['papel', .15, 1] },
  { nome: 'Pedra', cor: '#8f969d', tinta: '#0f1216', base: '#3f454d', r: .8, m: 0, v: 0, tx: ['feltro', 1.25, .8] },
  { nome: 'Bronze', cor: '#b87a45', tinta: '#1d0d03', base: '#43260f', r: .36, m: .85, v: 0, tx: ['madeira', .3, .2] },
  { nome: 'Prata', cor: '#c9cfd8', tinta: '#10151f', base: '#3a4250', r: .3, m: .9, v: 0, tx: ['madeira', .22, .2] },
  { nome: 'Ouro', cor: '#e2ac45', tinta: '#2a1900', base: '#5c3d0c', r: .27, m: .92, v: 0, tx: ['madeira', .18, .2] },
  { nome: 'Esmeralda', cor: '#12805a', tinta: '#ffeebc', base: '#083a2a', r: .1, m: .1, v: 1, tx: ['papel', .7, .5] },
  { nome: 'Rubi', cor: '#9d1f3d', tinta: '#ffeebc', base: '#430a1a', r: .1, m: .1, v: 1, tx: ['papel', .7, .5] },
  { nome: 'Diamante', cor: '#c4deec', tinta: '#0d2d55', base: '#2c5c86', r: .3, m: .1, v: .35, tx: ['papel', .5, .5] },
];
const MESAS = { eletronica: '#4a3428', calma: '#6d472a', alegre: '#855832' };

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÇ', COL = 6, LIN = 5, MAX = 196;
const glifo = ch => ch ? LETRAS.indexOf(ch) : -1;

// Folha com todas as letras: vermelho = letra nítida (tinta), verde = letra borrada (profundidade do entalhe).
function folha() {
  const L = 160, faz = borra => {
    const c = document.createElement('canvas'); c.width = COL * L; c.height = LIN * L; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    [...LETRAS].forEach((t, k) => { x.font = `800 ${t === 'Ç' ? 112 : 130}px "Segoe UI", Roboto, system-ui, sans-serif`; x.fillText(t, (k % COL + .5) * L, (Math.floor(k / COL) + .53) * L); });
    if (!borra) return x.getImageData(0, 0, c.width, c.height);
    // borrão por redução: funciona também onde o filtro do canvas não existe
    const p = document.createElement('canvas'); p.width = c.width / 5; p.height = c.height / 5; const y = p.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, p.width, p.height); x.imageSmoothingQuality = 'high'; x.drawImage(p, 0, 0, c.width, c.height); return x.getImageData(0, 0, c.width, c.height);
  };
  const a = faz(false), b = faz(true); for (let i = 0; i < a.data.length; i += 4) a.data[i + 1] = b.data[i];
  const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').putImageData(a, 0, 0);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; return t;
}

// Caixa com cantos arredondados.
function caixaRedonda(w, h, d, r, s) {
  const n = 2 * s + 1, g = new THREE.BoxGeometry(w, h, d, n, n, n), p = g.attributes.position, nor = g.attributes.normal, m = [w / 2, h / 2, d / 2], v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const a = [p.getX(i), p.getY(i), p.getZ(i)].map((q, e) => { const k = Math.round((q + m[e]) / (2 * m[e]) * n); return k <= s ? -m[e] + r * k / s : m[e] - r * (n - k) / s; });
    const c = a.map((q, e) => Math.max(-m[e] + r, Math.min(m[e] - r, q)));
    v.set(a[0] - c[0], a[1] - c[1], a[2] - c[2]).normalize();
    p.setXYZ(i, c[0] + v.x * r, c[1] + v.y * r, c[2] + v.z * r); nor.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

export function criarTabuleiro(canvas) {
  const calmo = Materiais.calmo();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18;
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 160); cena.background = new THREE.Color('#0e0805');

  // Reflexos: uma sala à noite, com janela fria de um lado e luminária quente do outro.
  {
    const est = new THREE.Scene(), cx = (w, h, d, x, y, z, r, g, b) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) })); k.position.set(x, y, z); est.add(k); };
    est.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), new THREE.MeshBasicMaterial({ color: 0x3a2c22, side: THREE.BackSide })));
    cx(5, 5, .4, -10, 10, -10, 13, 9.5, 6); cx(.4, 6, 3.4, 13, 6, -5, 2.4, 3.2, 4.4); cx(.4, 6, 3.4, 13, 6, 1, 2.4, 3.2, 4.4); cx(10, 3, .4, 0, 9, 14, 1.5, 1.2, .9); cx(40, .4, 40, 0, -10, 0, .14, .09, .05);
    const pm = new THREE.PMREMGenerator(renderer); cena.environment = pm.fromScene(est, .03).texture; pm.dispose(); cena.environmentIntensity = .62;
  }
  const sol = new THREE.SpotLight(0xffd9a6, 1500, 0, .6, .8, 2); sol.position.set(-12, 15.5, -8.5); sol.target.position.set(.6, 0, .4); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 8; sol.shadow.camera.far = 36; sol.shadow.bias = -.0004; sol.shadow.normalBias = .025; sol.shadow.radius = 5;
  const vela = new THREE.PointLight(0xffc873, 0, 9, 1.6); vela.position.set(0, 2.2, 0); // acompanha o dedo
  cena.add(sol, sol.target, new THREE.HemisphereLight(0xcfd9ff, 0x3a2412, .42), vela);

  const tex = (nome, rep) => { const t = new THREE.CanvasTexture(Materiais.canvas(nome)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; };
  const TX = { madeira: tex('madeira', 1), feltro: tex('feltro', 1), papel: tex('papel', 1) };

  // ---------- Peças ----------
  const ALT = .5, atlas = folha(), geo = caixaRedonda(.95, ALT, .95, .085, 4);
  const aG = new THREE.InstancedBufferAttribute(new Float32Array(MAX).fill(-1), 1), aT = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), aO = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 2), 2);
  for (let i = 0; i < MAX * 2; i++) aO.array[i] = Math.random();
  geo.setAttribute('aG', aG); geo.setAttribute('aT', aT); geo.setAttribute('aO', aO);
  const mat = new THREE.MeshPhysicalMaterial({ roughness: .5, clearcoat: .3, clearcoatRoughness: .18 }), U = { uFolha: { value: atlas }, uTex: { value: TX.madeira }, uFor: { value: .5 }, uEsc: { value: .3 } };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aG; attribute vec3 aT; attribute vec2 aO; varying vec2 vU; varying vec3 vP; varying float vTopo; varying float vG; varying vec3 vT; varying vec2 vO; varying vec3 vEx; varying vec3 vEz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = position.xz / .95 + .5; vP = position; vTopo = normal.y; vG = aG; vT = aT; vO = aO; mat3 mi = normalMatrix * mat3(instanceMatrix); vEx = normalize(mi * vec3(1., 0., 0.)); vEz = normalize(mi * vec3(0., 0., 1.));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D uFolha, uTex; uniform float uFor, uEsc; varying vec2 vU; varying vec3 vP; varying float vTopo; varying float vG; varying vec3 vT; varying vec2 vO; varying vec3 vEx; varying vec3 vEz;
      vec2 folhaEm(vec2 u) { vec2 l = (u - .5) / .86 + .5; float k = floor(vG + .5); if (k < 0. || vTopo < .6) return vec2(0.); vec2 c = vec2(mod(k, ${COL}.), floor(k / ${COL}.)); return texture2D(uFolha, (c + clamp(l, .03, .97)) / vec2(${COL}., ${LIN}.)).rg; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 letra = folhaEm(vU); vec2 uvm = (vTopo > .6 ? vP.xz : abs(vP.x) > abs(vP.z) ? vP.zy : vP.xy) * uEsc + vO; float gr = texture2D(uTex, uvm).r;
      diffuseColor.rgb *= max(0., 1. + (gr - .5) * 2. * uFor);
      diffuseColor.rgb = mix(diffuseColor.rgb, vT, letra.r * .94);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (.5 - gr) * uFor * .5 + letra.r * .22, .03, 1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - letra.r;')
      // entalhe: a borda da letra afunda e pega a luz
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e = .011; float hx = folhaEm(vU + vec2(e, 0.)).g - folhaEm(vU - vec2(e, 0.)).g, hz = folhaEm(vU + vec2(0., e)).g - folhaEm(vU - vec2(0., e)).g; normal = normalize(normal + (vEx * hx + vEz * hz) * 1.5); }`);
  };
  const pecas = new THREE.InstancedMesh(geo, mat, MAX); pecas.castShadow = pecas.receiveShadow = true; pecas.frustumCulled = false; pecas.count = 0;
  pecas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  const mesa = new THREE.Group(); mesa.add(pecas); cena.add(mesa);

  // ---------- Bandeja ----------
  const pinta = (m, k = 1.7) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP\n float g = texture2D(map, vMapUv).r; diffuseColor.rgb *= max(0., 1. + (g - .5) * ${k.toFixed(2)});\n#endif`); }; return m; };
  const mBand = pinta(new THREE.MeshPhysicalMaterial({ map: tex('madeira', .8), roughness: .38, clearcoat: .6, clearcoatRoughness: .25 })), mPano = pinta(new THREE.MeshStandardMaterial({ map: tex('feltro', 3), color: '#26140c', roughness: 1 }), 1.2);
  { const pano = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 10.4), mPano); pano.rotation.x = -Math.PI / 2; pano.position.y = -.05; pano.receiveShadow = true; cena.add(pano);
    for (const [w, d, x, z] of [[11.1, .42, 0, -5.34], [11.1, .42, 0, 5.34], [.42, 10.3, -5.34, 0], [.42, 10.3, 5.34, 0]]) { const b = new THREE.Mesh(caixaRedonda(w, .74, d, .12, 3), mBand); b.position.set(x, -.02, z); b.castShadow = b.receiveShadow = true; cena.add(b); } }

  // ---------- Escrivaninha e objetos ----------
  const latao = new THREE.MeshStandardMaterial({ color: '#d2a14a', metalness: 1, roughness: .24 }), preto = new THREE.MeshPhysicalMaterial({ color: '#15110f', roughness: .22, clearcoat: 1 });
  const tMesa = tex('madeira', 3.4); tMesa.rotation = .04; const mMesa = pinta(new THREE.MeshPhysicalMaterial({ map: tMesa, roughness: .5, clearcoat: .35, clearcoatRoughness: .35 }), 1.5);
  { const t = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), mMesa); t.rotation.x = -Math.PI / 2; t.position.y = -.4; t.receiveShadow = true; cena.add(t); }
  const props = new THREE.Group(); cena.add(props);
  const por = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; o.traverse(m => { if (m.isMesh && !m.userData.vidro) { m.castShadow = m.receiveShadow = true; } }); props.add(o); return o; };
  const torno = (pts, m, n = 40) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), m);
  function livro(w, h, d, cor) {
    const g = new THREE.Group(), capa = pinta(new THREE.MeshStandardMaterial({ map: tex('feltro', 2), color: cor, roughness: .7 }), .9), folhas = new THREE.MeshStandardMaterial({ map: tex('madeira', 1), color: '#cdbb97', roughness: .95 });
    const add = (geo, m, x, y, z) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); g.add(k); };
    add(caixaRedonda(w, .09, d, .035, 2), capa, 0, .045, 0); add(caixaRedonda(w, .09, d, .035, 2), capa, 0, h - .045, 0); add(new THREE.BoxGeometry(w - .22, h - .18, d - .22), folhas, 0, h / 2, -.03);
    const lomb = new THREE.Mesh(new THREE.CylinderGeometry(h / 2, h / 2, w, 20, 1, false, 0, Math.PI), capa); lomb.position.set(0, h / 2, d / 2 - .04); lomb.rotation.set(0, 0, Math.PI / 2); lomb.scale.set(1, 1, .5); g.add(lomb);
    for (const x of [-.34, -.27, .27, .34]) add(new THREE.BoxGeometry(.05, .012, d - .16), latao, x * w, h + .001, 0);
    add(new THREE.TorusGeometry(d * .16, .014, 6, 40).rotateX(Math.PI / 2), latao, 0, h + .003, 0); return g;
  }
  { const a = livro(6.2, .8, 3.7, '#5b1a22'), b = livro(5.2, .66, 3.2, '#1d3b34'); const p = new THREE.Group(); p.add(a); b.position.set(.25, .8, -.05); b.rotation.y = -.16; p.add(b); por(p, -2.7, -.4, -8.9, .13); }
  { const l = new THREE.Group(), aro = new THREE.Mesh(new THREE.TorusGeometry(1.2, .11, 14, 60).rotateX(Math.PI / 2), latao), v = new THREE.Mesh(new THREE.SphereGeometry(1.18, 32, 12, 0, 6.3, 0, 1.57).scale(1, .16, 1), new THREE.MeshPhysicalMaterial({ color: '#e9f4ff', transparent: true, opacity: .16, roughness: .02, clearcoat: 1, envMapIntensity: 2.4, depthWrite: false })); v.userData.vidro = true;
    const cabo = torno([[0, 0], [.13, 0], [.13, .3], [.17, .34], [.17, .5], [.12, .55], [.2, 1], [.23, 1.8], [.17, 2.6], [.19, 2.75], [.1, 2.9], [0, 2.92]], preto); cabo.rotation.z = -Math.PI / 2; cabo.position.x = 1.25; l.add(aro, v, cabo); por(l, 2.55, -.2, -8.3, -.72); }
  { const c = torno([[0, 0], [.05, .1], [.13, .55], [.17, .62], [.19, 1.6], [.2, 1.66], [.2, 2.4], [.21, 2.46], [.21, 2.56], [.19, 2.6], [.2, 3.6], [.14, 4.1], [0, 4.16]], preto, 28), an = new THREE.Group(); c.rotation.z = -Math.PI / 2; an.add(c); for (const x of [.6, 2.5]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(.215, .215, .09, 28), latao); t.rotation.z = Math.PI / 2; t.position.x = x; an.add(t); } const cl = new THREE.Mesh(caixaRedonda(1.2, .05, .09, .02, 2), latao); cl.position.set(3.1, .23, 0); an.add(cl); por(an, .4, -.19, -11.5, .16); }
  { const x = new THREE.Group(), lou = new THREE.MeshPhysicalMaterial({ color: '#ece5d6', roughness: .16, clearcoat: 1, side: THREE.DoubleSide }); x.add(torno([[0, .02], [.9, .02], [1.5, .16], [1.62, .2], [1.5, .1], [.9, 0]], lou, 48)); x.add(torno([[0, .1], [.5, .1], [.62, .2], [.95, .7], [1.02, 1.12], [.97, 1.12], [.9, .72]], lou, 48)); const cafe = new THREE.Mesh(new THREE.CircleGeometry(.94, 40).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#2a1206', roughness: .08, clearcoat: 1 })); cafe.position.y = .92; const asa = new THREE.Mesh(new THREE.TorusGeometry(.32, .075, 10, 28), lou); asa.position.set(1.2, .66, 0); x.add(cafe, asa); por(x, 4.9, -.4, -12.6, -.5); }

  // ---------- Laço de latão em volta da palavra ----------
  const RAIO = .435, gMeia = new THREE.TorusGeometry(RAIO, .048, 10, 28, Math.PI), gReta = new THREE.CylinderGeometry(.048, .048, 1, 10).rotateZ(Math.PI / 2);
  function laco() {
    const m = new THREE.MeshStandardMaterial({ color: '#e8b75a', metalness: 1, roughness: .2, emissive: '#ffb23e', emissiveIntensity: 0 }), g = new THREE.Group(), k = [new THREE.Mesh(gMeia, m), new THREE.Mesh(gMeia, m), new THREE.Mesh(gReta, m), new THREE.Mesh(gReta, m)];
    k[0].rotation.set(-Math.PI / 2, 0, Math.PI / 2); k[1].rotation.set(-Math.PI / 2, 0, -Math.PI / 2); k.forEach(o => { o.castShadow = true; g.add(o); }); mesa.add(g); g.visible = false;
    // de a até b (casas), em alturas de peça; q = quanto do caminho já foi (0 a 1)
    return { g, m, brilho: 0, poe(ax, az, bx, bz, y, q = 1) { const dx = (bx - ax) * q, dz = (bz - az) * q, c = Math.hypot(dx, dz); g.visible = true; g.position.set(ax, y, az); g.rotation.y = -Math.atan2(bz - az, bx - ax); k[1].position.x = c; k[2].position.set(c / 2, 0, RAIO); k[3].position.set(c / 2, 0, -RAIO); k[2].scale.x = k[3].scale.x = Math.max(.001, c); }, tirar() { mesa.remove(g); m.dispose(); } };
  }
  const mira = laco(); let lacos = [], miraAlvo = null;

  // ---------- Pó dourado ----------
  const NC = 260, gp = new THREE.BufferGeometry(), pp = new Float32Array(NC * 3), pc = new Float32Array(NC * 3), pz = new Float32Array(NC), grao = Array.from({ length: NC }, () => ({ v: 0 })); let vezC = 0, vivos = 0;
  gp.setAttribute('position', new THREE.BufferAttribute(pp, 3)); gp.setAttribute('color', new THREE.BufferAttribute(pc, 3)); gp.setAttribute('tam', new THREE.BufferAttribute(pz, 1));
  const mp = new THREE.PointsMaterial({ size: 2.2, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  mp.onBeforeCompile = s => { s.vertexShader = 'attribute float tam;\n' + s.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * tam;'); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat dd = length(gl_PointCoord - .5) * 2.; diffuseColor.a *= pow(max(0., 1. - dd), 2.2);'); };
  const po = new THREE.Points(gp, mp); po.frustumCulled = false; po.visible = false; cena.add(po);
  function faiscas(x, y, z, q, forca = 1) {
    if (calmo) return;
    for (let k = 0; k < q; k++) { const i = vezC = (vezC + 1) % NC, a = grao[i], t = Math.random() * 6.283, f = (.4 + Math.random()) * 1.9 * forca; a.v = a.d = .55 + Math.random() * .9; a.x = x + Math.cos(t) * .3; a.y = y; a.z = z + Math.sin(t) * .3; a.vx = Math.cos(t) * f; a.vy = (1.4 + Math.random() * 3.4) * forca; a.vz = Math.sin(t) * f; a.t = .12 + Math.random() * .3; a.c = Math.random(); }
    po.visible = true; acordar();
  }

  // ---------- Estado ----------
  let N = 0, P = [], idx = [], esc = 1, pele = PELES[0], W = 1, H = 1, saindo = null, ativoAte = 0, relogio = 0, morto = false, luzAlvo = 0, entrada = 0;
  const O = new THREE.Object3D(), claro = new THREE.Color('#ffe9b8'), escuro = new THREE.Color('#160d06'), OURO = new THREE.Color('#e9b34a'), alvoV = new THREE.Vector3(0, 2, 0);
  const acordar = (s = .9) => { ativoAte = Math.max(ativoAte, relogio + s); };

  function montar(n, casas, fase, estilo) {
    N = n; esc = 10 / n; pele = PELES[Math.max(0, Math.min(9, fase))]; idx = []; P = []; saindo = null; lacos.forEach(l => l.tirar()); lacos = []; selecao(null);
    mat.roughness = pele.r; mat.metalness = pele.m; mat.clearcoat = pele.v; mat.envMapIntensity = pele.m > .5 ? 3 : 1; U.uTex.value = TX[pele.tx[0]]; U.uFor.value = pele.tx[1]; U.uEsc.value = pele.tx[2]; mat.needsUpdate = true;
    mBand.color.set(pele.base).multiplyScalar(1.15); mMesa.color.set(MESAS[estilo] || MESAS.calma);
    casas.forEach((cs, i) => {
      const l = Math.floor(i / n), c = i % n; idx[i] = P.length;
      const t = .9 + Math.random() * .2, cor = new THREE.Color(pele.cor).multiplyScalar(t); // cada peça tem o seu tom
      P.push({ i, x: c - (n - 1) / 2, z: l - (n - 1) / 2, y: 10, vy: 0, ty: 0, espera: .1 + (l + c) * .03 + Math.random() * .08, rx: 0, incl: (Math.random() - .5) * .9, pulo: null, treme: 0, letra: cs.letra || '', base: cor, cor: cor.clone(), tc: cor.clone(), tinta: new THREE.Color(pele.tinta), tt: new THREE.Color(pele.tinta), alvoCor: null, fora: 0 });
    });
    pecas.count = P.length; mesa.scale.setScalar(esc); mesa.position.y = ALT * esc / 2 - .05;
    P.forEach((p, k) => aG.setX(k, glifo(p.letra))); aG.needsUpdate = true; entrada = calmo ? 0 : 1; if (calmo) P.forEach(p => { p.y = 0; p.espera = 0; }); encaixar(); acordar(2.6);
  }
  const de = i => P[idx[i]];
  // Cor (ou null para o material da fase) e altura da peça.
  function estado(i, cor, alt = 0) {
    const p = de(i); if (!p) return;
    if (p.ty !== alt || p.alvoCor !== cor) acordar(); else return;
    p.ty = alt; p.alvoCor = cor;
    if (!cor) { p.tc.copy(p.base); p.tt.set(pele.tinta); } else { p.tc.set(cor); const b = p.tc.r * .3 + p.tc.g * .59 + p.tc.b * .11; p.tt.copy(b > .3 ? escuro : claro); }
  }
  const pular = (i, atraso = 0, alt = 1) => { const p = de(i); if (p && !calmo) { p.pulo = { t: -atraso, alt }; acordar(1 + atraso); } };
  const tremer = i => { const p = de(i); if (p) { p.treme = .4; acordar(); } };
  const casa = i => [i % N - (N - 1) / 2, Math.floor(i / N) - (N - 1) / 2];
  // Laço que acompanha o dedo, de uma casa à outra (null: some).
  function selecao(a, b) { if (a == null) { miraAlvo = null; mira.g.visible = false; luzAlvo = 0; acordar(); return; } const [ax, az] = casa(a), [bx, bz] = casa(b); if (!miraAlvo) mira.at = [ax, az, bx, bz]; miraAlvo = [ax, az, bx, bz]; luzAlvo = 14; alvoV.set(bx * esc, 2.1, bz * esc); acordar(); }
  // Laço definitivo de uma palavra achada. novo: corre de uma ponta à outra e brilha.
  function prender(a, b, novo) { const l = laco(), [ax, az] = casa(a), [bx, bz] = casa(b); l.p = [ax, az, bx, bz]; l.q = novo && !calmo ? 0 : 1; l.brilho = l.q ? 0 : 1; l.q ? l.poe(...l.p, ALT / 2 + .17) : 0; lacos.push(l); acordar(1.6); }
  function estourar(i, q = 9) { const [x, z] = casa(i); faiscas(x * esc, ALT * esc + .15, z * esc, q, .75 + esc * .2); }
  function festa() {
    P.forEach(p => { const d = Math.hypot(p.x, p.z) * .075; pular(p.i, d, 1.5); if (p.pulo) p.pulo.gira = true; setTimeout(() => { if (!morto && de(p.i) === p) { p.tc.copy(OURO).multiplyScalar(p.base.r > .5 ? 1 : .9); p.tt.copy(escuro); acordar(); } }, d * 1000 + 200); });
    lacos.forEach(l => l.brilho = 1.4); for (let k = 0; k < 9; k++) setTimeout(() => !morto && faiscas((Math.random() - .5) * 8, .8, (Math.random() - .5) * 8, 22, 1.5), k * 120); alvoV.set(0, 3, 0); luzAlvo = 40; setTimeout(() => luzAlvo = 0, 1500); acordar(3.2);
  }
  // As peças caem em onda e o tabuleiro fica livre para a próxima fase.
  function sair() { return new Promise(ok => { lacos.forEach(l => l.tirar()); lacos = []; selecao(null); P.forEach(p => { p.fora = .01 + (p.x + p.z + N) * .022; }); saindo = { ate: relogio + (calmo ? .05 : 1.1), ok }; acordar(1.6); }); }

  // ---------- Câmera: a bandeja na largura toda; sobrando altura, aparece a escrivaninha ----------
  let qualidade = 2, lentos = 0, camD = 40, camEl = 1.1;
  function encaixar() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, qualidade)); renderer.setSize(W, H, false); camera.aspect = W / H;
    camEl = (W / H > 1.15 ? 74 : 70) * Math.PI / 180;
    const v = new THREE.Vector3(), pts = []; for (const x of [-5.6, 5.6]) for (const z of [-5.6, 5.6]) for (const y of [0, .5]) pts.push([x, y, z]);
    const mede = d => { camera.clearViewOffset(); camera.position.set(0, Math.sin(camEl) * d, Math.cos(camEl) * d); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); let mx = 0, a = 9, b = -9; for (const p of pts) { v.set(...p).project(camera); mx = Math.max(mx, Math.abs(v.x)); a = Math.min(a, v.y); b = Math.max(b, v.y); } return { ok: mx <= .995 && b - a <= 1.96, a, b }; };
    let lo = 8, hi = 150; for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; if (mede(m).ok) hi = m; else lo = m; } camD = hi; const r = mede(hi), sobra = 2 - (r.b - r.a);
    camera.setViewOffset(W, H, 0, (-1 + sobra * .2 - r.a) * H / 2, W, H); camera.updateProjectionMatrix(); acordar(.5);
  }

  // ---------- Toque: casa embaixo do dedo ----------
  const raio = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), pt = new THREE.Vector3(), ndc = new THREE.Vector2();
  function pegar(cx, cy) {
    const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2);
    raio.setFromCamera(ndc, camera); plano.constant = -(ALT * esc - .05);
    if (!raio.ray.intersectPlane(plano, pt)) return null;
    const c = Math.floor(pt.x / esc + N / 2), l = Math.floor(pt.z / esc + N / 2), lim = x => Math.max(0, Math.min(N - 1, x));
    return { l: lim(l), c: lim(c), dentro: l >= 0 && c >= 0 && l < N && c < N, longe: l < -1 || c < -1 || l > N || c > N, i: lim(l) * N + lim(c) };
  }
  // Onde a casa aparece na tela (para testes).
  function naTela(i) { const r = canvas.getBoundingClientRect(), [x, z] = casa(i), v = new THREE.Vector3(x * esc, ALT * esc, z * esc).project(camera); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }

  // ---------- Quadro ----------
  function passo(dt) {
    let mexeu = false;
    for (let k = 0; k < P.length; k++) {
      const p = P[k]; let y, rx = 0, rz = 0, dx = 0, s = 1;
      if (p.espera > 0) { p.espera -= dt; mexeu = true; }
      else if (p.fora > 0 && saindo) { p.fora -= dt; if (p.fora <= 0) p.fora = -.0001; mexeu = true; }
      else if (p.fora < 0) { p.vy -= 26 * dt; p.y += p.vy * dt; p.rx += dt * 5; mexeu = true; }
      else {
        const f = (p.ty - p.y) * 210 - p.vy * 20; p.vy += f * dt; p.y += p.vy * dt;
        if (Math.abs(p.ty - p.y) > .002 || Math.abs(p.vy) > .01) mexeu = true; else { p.y = p.ty; p.vy = 0; }
      }
      y = p.y; rx = p.rx + Math.max(0, Math.min(1, (y - .5) / 6)) * p.incl; rz = Math.max(0, Math.min(1, (y - .5) / 6)) * p.incl * .7;
      if (p.fora < 0) s = Math.max(0, Math.min(1, 1 + (p.y + 1) * .12));
      if (p.pulo) { p.pulo.t += dt; mexeu = true; if (p.pulo.t > 0) { const t = p.pulo.t / (p.pulo.gira ? .7 : .42); if (t >= 1) p.pulo = null; else { y += Math.sin(t * Math.PI) * p.pulo.alt; if (p.pulo.gira) rx += t * t * (3 - 2 * t) * Math.PI * 2; else rz += Math.sin(t * Math.PI * 2) * .1; } } }
      if (p.treme > 0) { p.treme -= dt; mexeu = true; dx = Math.sin(p.treme * 60) * .07 * Math.max(0, p.treme / .4); }
      if (!p.cor.equals(p.tc)) { const q = 1 - Math.exp(-dt * 12); p.cor.lerp(p.tc, q); p.tinta.lerp(p.tt, q); if (Math.abs(p.cor.r - p.tc.r) + Math.abs(p.cor.g - p.tc.g) + Math.abs(p.cor.b - p.tc.b) < .006) { p.cor.copy(p.tc); p.tinta.copy(p.tt); } mexeu = true; }
      O.position.set(p.x + dx, y, p.z); O.rotation.set(rx, 0, rz); O.scale.setScalar(s || .0001); O.updateMatrix(); pecas.setMatrixAt(k, O.matrix);
      pecas.instanceColor.setXYZ(k, p.cor.r, p.cor.g, p.cor.b); aT.setXYZ(k, p.tinta.r, p.tinta.g, p.tinta.b);
    }
    pecas.instanceMatrix.needsUpdate = pecas.instanceColor.needsUpdate = aT.needsUpdate = true;
    if (miraAlvo) { const q = 1 - Math.exp(-dt * 26); let d = 0; mira.at.forEach((v, i) => { mira.at[i] += (miraAlvo[i] - v) * q; d += Math.abs(miraAlvo[i] - mira.at[i]); }); mira.poe(...mira.at, ALT / 2 + .47); mira.m.emissiveIntensity = .55 + Math.sin(relogio * 7) * .12; if (d > .002) mexeu = true; }
    for (const l of lacos) { if (l.q < 1) { l.q = Math.min(1, l.q + dt * 3.2); l.poe(...l.p, ALT / 2 + .17 + (1 - l.q) * .3, 1 - (1 - l.q) ** 2); mexeu = true; } if (l.brilho > 0) { l.brilho = Math.max(0, l.brilho - dt * .9); l.m.emissiveIntensity = l.brilho * 1.1; mexeu = true; } }
    const li = vela.intensity; vela.intensity += (luzAlvo - li) * (1 - Math.exp(-dt * 9)); vela.position.lerp(alvoV, 1 - Math.exp(-dt * 14)); if (Math.abs(luzAlvo - vela.intensity) > .05) mexeu = true; else vela.intensity = luzAlvo;
    if (po.visible) {
      vivos = 0;
      for (let i = 0; i < NC; i++) { const a = grao[i]; if (a.v > 0) { vivos++; a.v -= dt; a.vy -= 5 * dt; const f = 1 - dt * 1.4; a.vx *= f; a.vz *= f; a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt; if (a.y < .55 && a.vy < 0) { a.y = .55; a.vy *= -.3; } const k = Math.max(0, a.v / a.d), b = k * (.65 + .35 * Math.sin(relogio * 30 + i)) * 1.5; pp.set([a.x, a.y, a.z], i * 3); pc.set([b, b * (.62 + a.c * .25), b * (.2 + a.c * .3)], i * 3); pz[i] = a.t * (.5 + k * .6); } else pz[i] = 0; }
      gp.attributes.position.needsUpdate = gp.attributes.color.needsUpdate = gp.attributes.tam.needsUpdate = true; if (vivos) mexeu = true; else po.visible = false;
    }
    if (entrada > 0) { entrada = Math.max(0, entrada - dt / 1.5); const e = entrada * entrada * entrada, d = camD * (1 + e * .22), el = camEl - e * .3; camera.position.set(0, Math.sin(el) * d, Math.cos(el) * d); camera.lookAt(0, 0, 0); mexeu = true; }
    if (saindo && relogio >= saindo.ate) { const ok = saindo.ok; saindo = null; ok(); }
    return mexeu;
  }
  let antes = 0, mexendo = true;
  function quadro(t) {
    if (morto) return; requestAnimationFrame(quadro);
    if (document.hidden || !canvas.clientWidth || (window.JO_parado && window.JO_parado())) { antes = t; return; }
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) encaixar();
    const ativo = mexendo || relogio < ativoAte, real = (t - antes) / 1000; antes = t;
    if (!ativo) { relogio += Math.min(.04, real); return; } // nada mudou: não redesenha (poupa bateria)
    const dt = Math.min(.04, real || .016); relogio += dt;
    // Celular lento: baixa a definição uma vez ou duas.
    if (real > .03 && real < .3) { if (++lentos > 45 && qualidade > 1) { qualidade -= .5; lentos = 0; encaixar(); } } else if (lentos > 0 && real < .02) lentos--;
    mexendo = passo(dt); 
    renderer.shadowMap.needsUpdate = true; renderer.render(cena, camera);
  }
  requestAnimationFrame(quadro);
  canvas.addEventListener('webglcontextlost', ev => ev.preventDefault()); canvas.addEventListener('webglcontextrestored', () => acordar(1));

  return {
    montar, estado, pular, tremer, estourar, festa, sair, pegar, naTela, encaixar, selecao, prender,
    get pele() { return pele; },
    get info() { return { tri: renderer.info.render.triangles, chamadas: renderer.info.render.calls, texturas: renderer.info.memory.textures, geometrias: renderer.info.memory.geometries, qualidade, pecas: P.length, parado: !mexendo }; },
    dispose() { morto = true; renderer.dispose(); },
  };
}
