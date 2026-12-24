// Desenho 3D do Medieval Pinball: castelo sombrio à noite, iluminado só por fogo, com lava nas fendas da pedra. O dragão de
// obsidiana guarda a boca no centro e dois dragões se enrolam nas laterais (dragao.js); chamas, brasas e jatos em fogo.js.
// Devolve as mesmas funções de mesa/cena3d.js.
import * as THREE from 'three';
import { EffectComposer } from '../../../../lib/three/addons/EffectComposer.js';
import { RenderPass } from '../../../../lib/three/addons/RenderPass.js';
import { UnrealBloomPass } from '../../../../lib/three/addons/UnrealBloomPass.js';
import { OutputPass } from '../../../../lib/three/addons/OutputPass.js';
import { W, H, R, Z, ZA, ARENA, COMETA, LINHAS, palhetas, ESTILINGUES, BUMPERS, TECLAS, ALVOS, PORTAS, NINHOS, BOCA, TRILHAS, LANCADOR, CATRACAS, LETRAS, PINOS } from './layout.js';
import { criarCabeca, criarCorpo, couro, pata } from './dragao.js';
import { criarFogo, RUIDO } from './fogo.js';
import { criarAlado, criarGuerreiro } from './alado.js';
import { fundir, tela, membro } from '../modelagem.js';
import { criarEfeitos } from '../efeitos.js';
import { alisar, criarEstudio, criarVistaDeCima, materialBola, criarReflexo, criarAcabamento, criarFumaca } from '../realismo.js';

// fotos de pedra (as mesmas do Estilingue Zen); sem elas a mesa abre do mesmo jeito, com pedra desenhada
const foto = n => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = new URL(`./texturas/${n}.webp`, import.meta.url).href; });
const [fotoPedra, fotoRelevo] = await Promise.all([foto('pedra-diff'), foto('pedra-nor')]);
const P = (x, y, z = 0) => new THREE.Vector3(x - W / 2, z, y - H / 2);
const BRASA = 0xff6a1a, OURO = 0xffb648, JADE = 0x46c08a, MARFIM = 0xffe6bc;
const CORES = { paletas: [[OURO, BRASA, MARFIM], [JADE, OURO, MARFIM], [0xff3a12, BRASA, OURO]], vivas: [BRASA, OURO, MARFIM, 0xff3a12, JADE], comEstrelas: false };

export function criarCena(container) {
  const movel = matchMedia('(pointer: coarse)').matches, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  let pixel = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(0x050302, 1);
  const cv = renderer.domElement; cv.className = 'tela3d'; cv.setAttribute('aria-label', 'Medieval Pinball em 3D'); container.appendChild(cv);
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(23, 1, 10, 5000);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: movel ? 2 : 4 })); composer.renderTarget1.samples = 0;
  composer.addPass(new RenderPass(cena, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .6, 1); composer.addPass(bloom); composer.addPass(new OutputPass());
  const acabamento = criarAcabamento(); composer.addPass(acabamento);
  const estudio = criarEstudio(renderer); cena.environment = estudio.suave; cena.environmentIntensity = .34;

  // ---------- Luz: lua baixa e fraca, e o fogo ----------
  cena.add(new THREE.HemisphereLight(0xc4c0b4, 0x54281a, .8));
  const sol = new THREE.DirectionalLight(0xe6e2d4, 1.7); sol.position.set(-200, 520, 190); sol.castShadow = true; sol.shadow.mapSize.set(movel ? 1536 : 2048, movel ? 1536 : 2048);
  Object.assign(sol.shadow.camera, { left: -260, right: 260, top: 540, bottom: -540, near: 80, far: 1400 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = 1.2; sol.shadow.radius = 3; cena.add(sol, sol.target);
  const tochas = [[70, 90], [330, 90]].map(([x, y]) => { const l = new THREE.PointLight(0xff8a40, 9000, 620, 1.7); l.position.copy(P(x, y, 120)); cena.add(l); return l; });
  const luzBoca = new THREE.PointLight(BRASA, 0, 300, 1.2); luzBoca.position.copy(P(BOCA.x, 385, 34)); cena.add(luzBoca);
  const luzGolpe = new THREE.PointLight(0xffffff, 0, 190, 1.3), golpeCor = new THREE.Color(); let golpe = 0; cena.add(luzGolpe);
  const clarear = (v, hex, k = 1) => { luzGolpe.position.copy(v); luzGolpe.position.y += 16; luzGolpe.color.setHex(hex); golpe = Math.max(golpe, k); };

  // ---------- Materiais ----------
  const mat = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: .6, metalness: 0, ...o }), neon = (cor, k = 1) => mat(0x000000, { emissive: cor, emissiveIntensity: k, roughness: 1 });
  
  const relevo = (r, k) => { if (!fotoRelevo) return {}; const n = new THREE.Texture(fotoRelevo); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(r, r); n.needsUpdate = true; return { normalMap: n, normalScale: new THREE.Vector2(k, k) }; };
  const M = {
    pedra: mat(0x5a4c42, { roughness: .8 }), pedraEscura: mat(0x2c2420, { roughness: .72 }), bronze: mat(0xa8703a, { metalness: 1, roughness: .3, envMapIntensity: 2.6 }),
    bronzeEscuro: mat(0x5a3a1e, { metalness: .95, roughness: .42, envMapIntensity: 2.2 }), jade: mat(0x2f7a58, { roughness: .2, envMapIntensity: 2 }), jadeEscuro: mat(0x143c2c, { roughness: .3, envMapIntensity: 1.8 }),
    aco: mat(0xc6c2ba, { metalness: 1, roughness: .2, envMapIntensity: 2 }), madeira: mat(0x2a120a, { roughness: .42, envMapIntensity: 1.4 }), laca: mat(0x3a0c08, { roughness: .28, envMapIntensity: 1.6 }), marfim: mat(0xeaddc0, { roughness: .4 }), ouro: mat(0xc88a30, { metalness: 1, roughness: .34, envMapIntensity: 1.8 }),
    borracha: mat(0x1a1614, { roughness: .85 }), preto: new THREE.MeshBasicMaterial({ color: 0x050201 }), chifre: mat(0x8a7458, { roughness: .42, envMapIntensity: 1.4 }), espinho: mat(0x3a1a10, { roughness: .4, envMapIntensity: 1.6 }), dente: mat(0xefe2c0, { roughness: .25, envMapIntensity: 1.5 }), lingua: mat(0x5a120a, { roughness: .35, emissive: 0xff3a08, emissiveIntensity: .25 }),
  };
  const sombra = m => { m.castShadow = m.receiveShadow = true; return m; }, add = m => { cena.add(m); return m; };
  const caixa = (w, h, d, m, x, y, z) => { const o = sombra(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); o.position.copy(P(x, y, z)); return add(o); };
  const cilindro = (a, b, h, m, x, y, z, n = 24) => { const o = sombra(new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), m)); o.position.copy(P(x, y, z)); return add(o); };
  const tubo = (pts, r, m, n, lados = 8) => add(sombra(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .5), n || pts.length * 3, r, lados), m)));
  const anel = (x, y, z, r, e, m) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, e, 10, 36), m); o.rotation.x = Math.PI / 2; o.position.copy(P(x, y, z)); return add(o); };
  const forma = poly => { const s = new THREE.Shape(); poly.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x - W / 2, H / 2 - y)); return s; };
  const extrudar = (poly, z0, z1, m) => { const g = new THREE.ExtrudeGeometry(forma(poly), { depth: z1 - z0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, z0, 0); return add(sombra(new THREE.Mesh(g, m))); };
  const doisLados = new Map();
  function malhaDe(pos, m) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); alisar(g); if (!doisLados.has(m)) { const c = m.clone(); c.side = THREE.DoubleSide; doisLados.set(m, c); } return add(sombra(new THREE.Mesh(g, doisLados.get(m)))); }
  function murete(pts, esp, z0, z1, m) {
    const n = pts.length, A = [], B = [], pos = [], v = (p, z) => P(p[0], p[1], z).toArray(), quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * esp / 2, ny = (b[0] - a[0]) / l * esp / 2; A.push([p[0] + nx, p[1] + ny]); B.push([p[0] - nx, p[1] - ny]); });
    for (let i = 0; i < n - 1; i++) { quad(v(A[i], z0), v(A[i + 1], z0), v(A[i + 1], z1), v(A[i], z1)); quad(v(B[i + 1], z0), v(B[i], z0), v(B[i], z1), v(B[i + 1], z1)); quad(v(A[i], z1), v(A[i + 1], z1), v(B[i + 1], z1), v(B[i], z1)); }
    quad(v(B[0], z0), v(A[0], z0), v(A[0], z1), v(B[0], z1)); quad(v(A[n - 1], z0), v(B[n - 1], z0), v(B[n - 1], z1), v(A[n - 1], z1));
    return malhaDe(pos, m);
  }

  // ---------- Chão: lajes de pedra gastas, dragão gravado em ouro e fendas com lava ----------
  let semente = 41; const rnd = () => (semente = semente * 16807 % 2147483647) / 2147483647;
  const fendas = Array.from({ length: 15 }, (_, i) => { const p = [[30 + rnd() * 300, 60 + i * 60 + rnd() * 30]]; let a = rnd() * 6.28; for (let k = 0; k < 7 + rnd() * 9; k++) { a += (rnd() - .5) * 1.5; const [x, y] = p[p.length - 1], l = 8 + rnd() * 16; p.push([x + Math.cos(a) * l, y + Math.sin(a) * l * .8]); } return { p, l: 1 + rnd() * 2.6 }; });
  const risca = (g, f, larg) => { const n = f.p.length; for (let i = 0; i < n - 1; i++) { const u = i / (n - 1); g.lineWidth = Math.max(.4, f.l * larg * Math.sin(Math.PI * (.12 + u * .8))); g.beginPath(); g.moveTo(...f.p[i]); g.lineTo(...f.p[i + 1]); g.stroke(); } };
  // serpente enrolada em espiral, gravada na pedra e dourada
  function gravura(g, cor, escala) {
    g.save(); g.translate(185, 640); g.scale(escala, escala); g.strokeStyle = g.fillStyle = cor; g.lineCap = 'round';
    for (const [r, l] of [[92, 2.4], [87, .8], [27, 1.4]]) { g.lineWidth = l; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    const E = [], pt = u => { const a = u * 11.4 - 1.4, r = 79 - u * 45 + Math.sin(u * 40) * 2.6; return [Math.cos(a) * r, Math.sin(a) * r]; };
    for (let i = 0; i <= 260; i++) { const u = i / 260, [x, y] = pt(u), [x2, y2] = pt(u + .002), l = Math.hypot(x2 - x, y2 - y), w = 9.5 * Math.min(1, u * 5 + .1) * (1 - u * .25); E.push([x, y, -(y2 - y) / l * w, (x2 - x) / l * w, w]); }
    for (const s of [-1, 1]) { g.lineWidth = 1.5; g.beginPath(); E.forEach(([x, y, nx, ny]) => g.lineTo(x + nx * s, y + ny * s)); g.stroke(); }
    g.lineWidth = .8; E.forEach(([x, y, nx, ny, w], i) => { if (i % 4) return; for (const k of [-.5, .5]) { g.beginPath(); g.arc(x + nx * k, y + ny * k, w * .42, Math.atan2(ny, nx) - 1.57 - 1.3, Math.atan2(ny, nx) - 1.57 + 1.3); g.stroke(); } if (i % 8 === 0) { g.beginPath(); g.moveTo(x + nx, y + ny); g.lineTo(x + nx * 1.55, y + ny * 1.55); g.stroke(); } });
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(6, -14, 0, -6); g.quadraticCurveTo(-6, -14, 0, -24); g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); g.restore();
  }
  const azulejo = g => { if (!fotoPedra) return; g.save(); g.globalCompositeOperation = 'overlay'; for (let y = 0; y < H; y += 150) for (let x = 0; x < W; x += 150) g.drawImage(fotoPedra, x, y, 150, 150); g.globalAlpha = .55; g.globalCompositeOperation = 'multiply'; for (let y = -40; y < H; y += 230) for (let x = -60; x < W; x += 230) g.drawImage(fotoPedra, x, y, 230, 230); g.restore(); };
  const lajes = []; for (let y = 0, k = 0; y < H; y += 48, k++) for (let x = k % 2 ? -36 : 0; x < W; x += 72) lajes.push([x, y, 72, 48, rnd()]);
  const arte = tela(1024, 2458, (g, w, h) => {
    g.scale(w / W, h / H); g.fillStyle = '#6a5a4e'; g.fillRect(0, 0, W, H); for (const [x, y, a, b, t] of lajes) { g.fillStyle = t < .5 ? `rgba(18,10,6,${.34 * (1 - t)})` : `rgba(255,214,170,${.13 * t})`; g.fillRect(x, y, a, b); } azulejo(g);
    for (const [x, y, a, b] of lajes) { g.strokeStyle = 'rgba(6,3,2,.85)'; g.lineWidth = 2; g.strokeRect(x, y, a, b); g.strokeStyle = 'rgba(255,214,170,.16)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x + 1.6, y + b - 2); g.lineTo(x + 1.6, y + 1.8); g.lineTo(x + a - 2, y + 1.8); g.stroke(); }
    // sujeira e fuligem nos cantos
    for (let i = 0; i < 70; i++) { const x = rnd() * W, y = rnd() * H, r = 14 + rnd() * 50, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(8,4,2,.3)'); q.addColorStop(1, 'rgba(8,4,2,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.save(); g.translate(1, 1.2); gravura(g, 'rgba(0,0,0,.8)', 1); g.restore(); gravura(g, '#c08a3e', 1); g.strokeStyle = '#0a0403'; g.lineCap = 'round'; for (const f of fendas) risca(g, f, 2.4);
  });
  const lava = tela(512, 1229, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.scale(w / W, h / H); g.lineCap = 'round'; for (const [c, l, b] of [['rgba(110,16,2,.5)', 3.4, 7], ['#d8420a', 1.5, 3], ['#ffb040', .6, 0]]) { g.shadowColor = '#ff5a10'; g.shadowBlur = b; g.strokeStyle = c; for (const f of fendas) risca(g, f, l); } });
  for (const x of [arte, lava]) { x.repeat.set(1 / W, 1 / H); x.offset.set(.5, .5); }
  const matChao = new THREE.MeshPhysicalMaterial({ map: arte, emissiveMap: lava, emissive: 0xffffff, emissiveIntensity: 1, roughness: .46, specularIntensity: .5, clearcoat: .18, clearcoatRoughness: .2, envMapIntensity: .3, ...relevo(1 / 150, .8) });
  const reflexo = criarReflexo(renderer, cena, camera); reflexo.vestir(matChao);
  // a lava anda devagar dentro das fendas
  const uLava = { value: 0 }; { const antes = matChao.onBeforeCompile; matChao.onBeforeCompile = (q, r) => { antes(q, r); q.uniforms.tLava = uLava; q.uniforms.ruido = { value: RUIDO() }; q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float tLava; uniform sampler2D ruido;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= .35 + 1.5 * texture2D(ruido, rP.xz * .006 + vec2(tLava * .013, -tLava * .02)).r;'); }; }
  const chaoMesa = extrudar([[14, 10], [386, 10], [386, 968], [14, 968]], -14, 0, [matChao, M.madeira]);

  // ---------- Gabinete: madeira queimada e bronze; no fundo, o vulcão e o castelo à noite ----------
  for (const [x, s] of [[12, 1], [388, -1]]) { caixa(14, 52, 976, M.madeira, x, 488, 12); caixa(16, 4, 978, M.laca, x - s * 1.5, 488, 40); caixa(3, 4.6, 978, M.bronze, x + s * 7, 488, 40); for (let y = 690; y < 960; y += 44) { const o = cilindro(3.4, 4, 2.6, M.bronze, x - s * 2, y, 43, 8); o.rotation.y = .4; } }
  caixa(402, 46, 16, M.madeira, 200, 976, 9); { const b = cilindro(8, 8, 404, M.bronze, 200, 978, 31); b.rotation.z = Math.PI / 2; b.scale.x = .55; } caixa(402, 40, 12, M.madeira, 200, 4, 6);
  extrudar([[20, 886], [146, 922], [224, 922], [348, 886], [348, 968], [20, 968]], 14, 19, M.pedraEscura).castShadow = false; murete([[20, 886], [146, 922], [224, 922], [348, 886]], 2.6, 14, 20.6, M.bronze);
  const vista = tela(1024, 560, (g, w, h) => {
    const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, '#070303'); c.addColorStop(.45, '#241009'); c.addColorStop(.78, '#6e210c'); c.addColorStop(1, '#a83a10'); g.fillStyle = c; g.fillRect(0, 0, w, h);
    const nuvem = (x, y, r, cor, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${cor},${a})`); q.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
    for (let i = 0; i < 150; i++) { const u = rnd(); nuvem(620 + u * 300 + rnd() * 60, 190 - u * 190 + rnd() * 50, 22 + u * 90, i % 3 ? '16,8,6' : '150,46,14', .2); } for (let i = 0; i < 90; i++) nuvem(rnd() * w, rnd() * 300, 40 + rnd() * 120, i % 4 ? '10,5,4' : '110,34,12', .12);
    const serra = (base, amp, k, cor, cor2) => { const q = g.createLinearGradient(0, base - amp, 0, h); q.addColorStop(0, cor); q.addColorStop(1, cor2); g.fillStyle = q; g.beginPath(); g.moveTo(0, h); let y = 0; for (let x = 0; x <= w; x += 4) { y = base - Math.abs(Math.sin(x * .0047 * k + k * 2)) * amp - Math.abs(Math.sin(x * .017 * k + k)) * amp * .28 - rnd() * 3; g.lineTo(x, y); } g.lineTo(w, h); g.fill(); };
    serra(430, 90, 1.1, '#3a160c', '#7a2a10');
    // vulcão com rios de lava
    g.fillStyle = '#140807'; g.beginPath(); g.moveTo(330, h); g.quadraticCurveTo(540, 380, 588, 206); g.lineTo(612, 214); g.lineTo(640, 204); g.lineTo(664, 212); g.quadraticCurveTo(730, 400, 960, h); g.fill(); nuvem(626, 206, 120, '255,110,30', .75); nuvem(626, 206, 46, '255,220,130', .9);
    for (let i = 0; i < 6; i++) { let x = 604 + i * 9, y = 212; g.strokeStyle = i % 2 ? '#ff6a18' : '#ffb244'; g.shadowColor = '#ff4a08'; g.shadowBlur = 14; g.lineWidth = 3.4 - i * .3; g.beginPath(); g.moveTo(x, y); while (y < 330 + rnd() * 190) { y += 13; x += (x - 626) * .055 + (rnd() - .5) * 12; g.lineTo(x, y); } g.stroke(); } g.shadowBlur = 0;
    for (let i = 0; i < 40; i++) nuvem(rnd() * w, 440 + rnd() * 60, 90, '150,56,24', .1); serra(530, 70, 1.9, '#0e0605', '#050202');
    // castelo com torres, ameias, bandeiras e janelas acesas
    for (const [cx, e] of [[230, 1], [880, .55]]) {
      const borda = 'rgba(214,92,34,.5)', Y = v => 520 - v * e, X = v => cx + v * e;
      const muro = (x, larg, alt) => { g.fillStyle = '#080403'; g.strokeStyle = borda; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X(x), Y(-40)); g.lineTo(X(x), Y(alt)); const n = Math.max(3, Math.round(larg / 11) | 1), d = larg / n; for (let q = 0; q < n; q++) { const t = alt + (q % 2 ? 0 : 9); g.lineTo(X(x + q * d), Y(t)); g.lineTo(X(x + (q + 1) * d), Y(t)); } g.lineTo(X(x + larg), Y(-40)); g.fill(); g.stroke(); };
      const cone = (x, larg, alt, sobe) => { g.beginPath(); g.moveTo(X(x - 7), Y(alt)); g.lineTo(X(x + larg / 2), Y(alt + sobe)); g.lineTo(X(x + larg + 7), Y(alt)); g.fill(); g.stroke(); g.fillStyle = '#b8381c'; g.beginPath(); g.moveTo(X(x + larg / 2), Y(alt + sobe + 24)); g.lineTo(X(x + larg / 2 + 26), Y(alt + sobe + 16)); g.lineTo(X(x + larg / 2), Y(alt + sobe + 9)); g.fill(); g.beginPath(); g.moveTo(X(x + larg / 2), Y(alt + sobe)); g.lineTo(X(x + larg / 2), Y(alt + sobe + 25)); g.stroke(); };
      const janela = (x, y) => { g.fillStyle = '#ffa23a'; g.shadowColor = '#ff7a1a'; g.shadowBlur = 12; g.beginPath(); g.moveTo(X(x - 4), Y(y)); g.lineTo(X(x - 4), Y(y + 13)); g.quadraticCurveTo(X(x), Y(y + 21), X(x + 4), Y(y + 13)); g.lineTo(X(x + 4), Y(y)); g.fill(); g.shadowBlur = 0; };
      muro(-52, 104, 190); muro(-22, 44, 262); cone(-22, 44, 262, 62); muro(-150, 300, 96); for (const x of [-162, 116]) { muro(x, 46, 168); cone(x, 46, 168, 58); } for (const x of [-84, 50]) { muro(x, 34, 214); cone(x, 34, 214, 46); }
      for (const [x, y] of [[-139, 118], [139, 118], [-139, 62], [139, 62], [-67, 168], [67, 168], [-67, 120], [67, 120], [0, 222], [-26, 146], [0, 146], [26, 146], [-98, 54], [98, 54], [-62, 54], [62, 54]]) janela(x, y);
      g.fillStyle = '#ff8a2a'; g.shadowColor = '#ff6a10'; g.shadowBlur = 18; g.beginPath(); g.moveTo(X(-17), Y(-4)); g.lineTo(X(-17), Y(34)); g.quadraticCurveTo(X(0), Y(64), X(17), Y(34)); g.lineTo(X(17), Y(-4)); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#140604'; g.lineWidth = 2.4 * e; for (let q = -11; q <= 11; q += 5.5) { g.beginPath(); g.moveTo(X(q), Y(-4)); g.lineTo(X(q), Y(52)); g.stroke(); } for (const y of [8, 22, 36]) { g.beginPath(); g.moveTo(X(-17), Y(y)); g.lineTo(X(17), Y(y)); g.stroke(); }
    }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,${110 + rnd() * 110 | 0},40,${.3 + rnd() * .7})`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
  });
  const nome = tela(1024, 140, (g, w, h) => { g.fillStyle = '#0c0403'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a26'; g.lineWidth = 3; g.strokeRect(9, 9, w - 18, h - 18); g.font = '700 86px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const f = g.createLinearGradient(0, 30, 0, 112); f.addColorStop(0, '#ffe9a8'); f.addColorStop(.5, '#ff9a2c'); f.addColorStop(1, '#c02c08'); g.shadowColor = '#ff4a08'; g.shadowBlur = 26; g.fillStyle = f; g.fillText('MEDIEVAL PINBALL', w / 2, h / 2 + 4); });
  { const luz = (t, k) => mat(0, { emissiveMap: t, emissive: 0xffffff, emissiveIntensity: k }), q = (m, w, h, d, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [M.madeira, M.madeira, M.madeira, M.madeira, m, M.madeira]); o.position.copy(P(200, -8, z)); add(o); }; q(luz(vista, .95), 402, 176, 12, 98); q(luz(nome, 1), 340, 46, 14, 206); for (const z of [182, 230]) caixa(346, 3, 17, M.bronze, 200, -8, z);
    // muralha com ameias e duas torres de pedra com telhado em cone
    for (const s of [-1, 1]) { const x = 200 + s * 198; cilindro(12, 13.5, 240, M.pedraEscura, x, -2, 120, 20); for (const z of [30, 178]) anel(x, -2, z, 13.4, 2, M.bronze); cilindro(17, 13, 12, M.pedra, x, -2, 244, 20); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; caixa(6.4, 9, 6.4, M.pedra, x + Math.cos(a) * 13.4, -2 + Math.sin(a) * 13.4, 254).rotation.y = -a; } cilindro(.4, 13.5, 32, M.laca, x, -2, 265, 20); }
    caixa(372, 26, 20, M.pedraEscura, 200, -12, 243); caixa(376, 3, 25, M.pedra, 200, -12, 256); for (let i = 0; i < 13; i++) for (const y of [-2.5, -21.5]) caixa(16, 13, 5, M.pedra, 200 + (i - 6) * 28, y, 264); }

  // ---------- Paredes e guias ----------
  for (const l of LINHAS) switch (l.tipo) {
    case 'contorno': murete(l.pts, 6, 0, 26, M.pedraEscura); tubo(l.pts.filter((_, i) => i % 3 === 0 || i < 2).map(p => P(p[0], p[1], 27)), 1.4, M.bronze, 120); break;
    case 'madeira': murete(l.pts, 6, 0, 20, M.pedraEscura); murete(l.pts, 2.4, 20, 22, M.bronze); break;
    case 'guia': murete(l.pts, 5, 0, 14, M.pedra); murete(l.pts, 6, 14, 16, M.bronze); break;
    case 'rampa': murete(l.pts, 6, 0, 14, M.pedraEscura); murete(l.pts, 4, 14, 15.6, M.bronze); break;
    case 'desvio': extrudar([...l.pts], 0, 13, M.jadeEscuro); break;
  }
  murete([[380, 140], [352, 162]], 1.4, 6, 14, M.bronze); const portinhola = murete([[112, 80], [94, 52]], 2.2, 0, 15, M.bronze);
  for (const [x, y] of PINOS) { cilindro(3, 3.4, 16, M.bronze, x, y, 8, 16); anel(x, y, 7, 3.6, 1.4, M.marfim); }

  // ---------- Estilingues, lanternas, escamas, catracas ----------
  const laqueado = tela(256, 256, g => { g.fillStyle = '#4a0c06'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#d89a44'; g.lineWidth = 5; for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) { g.beginPath(); g.arc(x * 32 + (y & 1) * 16, y * 32, 17, 0, 3.15); g.stroke(); } }); laqueado.wrapS = laqueado.wrapT = THREE.RepeatWrapping; laqueado.repeat.set(1 / 60, 1 / 60);
  const estil = ESTILINGUES.map(s => { const m = mat(0xffffff, { map: laqueado, roughness: .3, metalness: .3, envMapIntensity: 1.6, emissive: BRASA, emissiveIntensity: .05 }); for (const p of [s.a, s.b, s.c]) { cilindro(2.6, 3, 19, M.bronze, p[0], p[1], 9.5, 14); const o = sombra(new THREE.Mesh(new THREE.SphereGeometry(3, 14, 10), M.ouro)); o.position.copy(P(p[0], p[1], 20)); add(o); } extrudar(s.a[0] < 185 ? [s.a, s.b, s.c] : [s.a, s.c, s.b], 0, 15, m); for (const [a, b] of [[s.a, s.b], [s.b, s.c], [s.a, s.c]]) tubo([P(...a, 8), P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 8), P(...b, 8)], 2.2, M.marfim, 4); return m; });
  // braseiros: caldeirões de bronze com carvão em brasa e chama em cima
  const carvao = tela(256, 256, g => { g.fillStyle = '#0a0302'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { const x = rnd() * 256, y = rnd() * 256, r = 6 + rnd() * 15; g.fillStyle = ['#ff7a1c', '#d83a08', '#ffb84a', '#1a0603', '#2c0a05', '#7a1a06'][rnd() * 6 | 0]; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * 1.05) * r * (.6 + rnd() * .5), y + Math.sin(k * 1.05) * r * (.6 + rnd() * .5)); g.fill(); } });
  const lanternas = BUMPERS.map(b => {
    const papel = mat(0x0a0403, { roughness: .8, emissive: 0xffffff, emissiveMap: carvao, emissiveIntensity: .8 }); cilindro(b.r + 1, b.r + 2.5, 4, M.bronzeEscuro, b.x, b.y, 2, 32);
    const perfil = [[8, 4], [12, 6], [b.r + .5, 13], [b.r + 1, 18], [b.r - 1, 21], [b.r - 2, 20]].map(p => new THREE.Vector2(...p)), copo = sombra(new THREE.Mesh(new THREE.LatheGeometry(perfil, 34), M.bronze)); copo.position.copy(P(b.x, b.y)); add(copo); anel(b.x, b.y, 13, b.r + .8, 1.2, M.ouro);
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(b.r - 2, 26, 12, 0, 7, 0, 1.57), papel); corpo.scale.y = .34; corpo.position.copy(P(b.x, b.y, 18)); corpo.userData.movel = true; add(corpo); return { papel, corpo };
  });
  const escamas = TECLAS.map(t => { const g = new THREE.Group(), m = mat(0x3f9a70, { roughness: .25, emissive: JADE, emissiveIntensity: .1 }), f = new THREE.Shape(); f.moveTo(-7, 0); f.lineTo(7, 0); f.quadraticCurveTo(9, 12, 0, 21); f.quadraticCurveTo(-9, 12, -7, 0); const ge = new THREE.ExtrudeGeometry(f, { depth: 2, bevelEnabled: true, bevelSize: .8, bevelThickness: .9, bevelSegments: 3 }); ge.translate(0, 0, -1); ge.rotateY(Math.PI / 2); g.add(sombra(new THREE.Mesh(ge, m))); const ne = sombra(new THREE.Mesh(new THREE.BoxGeometry(5.4, 15, .9), M.bronze)); ne.position.y = 8; g.add(ne); g.position.copy(P(t.ax, (t.ay + t.by) / 2)); add(g); return { g, m }; });
  const catracas = CATRACAS.map(q => { const g = new THREE.Group(); g.add(sombra(new THREE.Mesh(new THREE.BoxGeometry(27, 15, 1.4), M.bronzeEscuro))); for (const z of [-1, 1]) for (const x of [-8, 0, 8]) { const o = new THREE.Mesh(new THREE.SphereGeometry(3, 12, 8), M.ouro); o.scale.z = .3; o.position.set(x, 0, z * .8); g.add(o); } g.position.copy(P((q.x0 + q.x1) / 2, q.y, 18)); add(g); return g; });

  // ---------- Rampas: chapa de bronze na entrada, depois dois trilhos com argolas ----------
  const ledRampa = {}, ponto = (p, alto = 0) => P(p.x, p.y, p.z + alto);
  for (const nome of ['costas', 'cauda', 'descidaE', 'descidaD']) {
    const sobe = nome[0] === 'c', T = TRILHAS[nome], led = ledRampa[nome] = neon(sobe ? BRASA : 0x9a5a20, sobe ? .9 : .4), meia = (T.boca.x1 - T.boca.x0) / 2, pos = [], lados = [-1, 1].map(s => T.pts.map((p, i) => {
      const a = T.pts[Math.max(0, i - 1)], b = T.pts[Math.min(T.pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, t = Math.min(1, p.d / 60), w = sobe ? meia + (7.5 - meia) * t * t * (3 - 2 * t) : 7.5; return P(p.x - (b.y - a.y) / l * w * s, p.y + (b.x - a.x) / l * w * s, p.z + 1); }));
    const [A, B] = lados, fim = sobe ? T.pts.findIndex(p => p.d > 95) : 3; for (let i = 0; i < fim; i++) { const [a, b, c, d] = [A[i], A[i + 1], B[i], B[i + 1]].map(v => v.toArray()); pos.push(...a, ...c, ...b, ...b, ...c, ...d); } if (sobe) malhaDe(pos, M.bronze);
    lados.forEach(q => tubo(q.map(v => v.clone().setY(v.y + 5)), 1.3, M.bronze, 240)); tubo(T.pts.slice(fim - 2).map(p => ponto(p, -1.5)), .9, led, 220, 6);
    for (let i = fim; i < T.pts.length - 3; i += 6) tubo([A[i].clone().setY(A[i].y + 5), ponto(T.pts[i], -2), B[i].clone().setY(B[i].y + 5)], .7, M.bronzeEscuro, 8, 5);
    for (let i = fim; i < T.pts.length; i += 22) if (T.pts[i].z > 30 && Math.abs(T.pts[i].x - 185) > 95 && T.pts[i].y > 300) { const p = T.pts[i], o = cilindro(1.4, 1.8, p.z - 2, M.bronzeEscuro, p.x, p.y, (p.z - 2) / 2, 10); o.castShadow = false; }
  }

  // ---------- Arena suspensa: piso de pedra quebrada, muro baixo, correntes e colunas ----------
  const arteArena = tela(1024, 768, (g, w, h) => {
    g.scale(w / 256, h / 192); g.translate(-57, -34); g.fillStyle = '#5c4e44'; g.fillRect(57, 34, 256, 192); if (fotoPedra) { g.save(); g.globalCompositeOperation = 'overlay'; for (const x of [57, 157, 257]) for (const y of [34, 134]) g.drawImage(fotoPedra, x, y, 100, 100); g.restore(); }
    for (const [r, l] of [[70, 2], [64, .7], [34, 1.2]]) { g.strokeStyle = '#b07c36'; g.lineWidth = l; g.beginPath(); g.ellipse(185, 118, r * 1.3, r * .82, 0, 0, 7); g.stroke(); } for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; g.beginPath(); g.moveTo(185 + Math.cos(a) * 45, 118 + Math.sin(a) * 28.5); g.lineTo(185 + Math.cos(a) * 82, 118 + Math.sin(a) * 52); g.stroke(); }
   // brasão: escudo com cruz e duas espadas cruzadas atrás
    g.strokeStyle = g.fillStyle = '#b07c36'; g.lineCap = 'round'; for (const s of [-1, 1]) { g.save(); g.translate(185, 118); g.rotate(s * .95); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -34); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.moveTo(-6, 22); g.lineTo(6, 22); g.stroke(); g.restore(); }
    g.beginPath(); g.moveTo(169, 101); g.lineTo(201, 101); g.lineTo(201, 118); g.quadraticCurveTo(200, 134, 185, 142); g.quadraticCurveTo(170, 134, 169, 118); g.closePath(); g.fillStyle = '#1c100a'; g.fill(); g.lineWidth = 2.4; g.stroke(); g.fillStyle = '#b07c36'; g.fillRect(182.5, 104, 5, 33); g.fillRect(172, 113, 26, 5);
    for (let i = 0; i < 14; i++) { const x = 70 + rnd() * 230, y = 46 + rnd() * 150, q = g.createRadialGradient(x, y, 0, x, y, 24); q.addColorStop(0, 'rgba(6,3,2,.5)'); q.addColorStop(1, 'rgba(6,3,2,0)'); g.fillStyle = q; g.fillRect(x - 24, y - 24, 48, 48); }
    g.strokeStyle = '#080403'; for (let i = 0; i < 9; i++) { let x = 70 + rnd() * 230, y = 46 + rnd() * 140, a = rnd() * 6.3; g.lineWidth = .6 + rnd(); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (rnd() - .5) * 1.4; x += Math.cos(a) * 8; y += Math.sin(a) * 8; g.lineTo(x, y); } g.stroke(); }
  }); arteArena.repeat.set(1 / 256, 1 / 192); arteArena.offset.set((200 - 57) / 256, 1 - (480 - 34) / 192);
  const matArena = mat(0xffffff, { map: arteArena, roughness: .55, envMapIntensity: .8, transparent: true, ...relevo(1 / 100, .7) }), pisoArena = extrudar([[132, 206], [64, 168], [62, 58], [84, 38], [286, 38], [308, 58], [306, 168], [238, 206]], ZA - 9, ZA, [matArena, M.pedraEscura]);
  murete(ARENA, 5, ZA, ZA + 9, M.pedraEscura); murete(ARENA, 6, ZA + 9, ZA + 10.6, M.bronze); for (const [x, y] of ARENA) { cilindro(3.6, 4.4, 15, M.pedraEscura, x, y, ZA + 7, 8); const o = sombra(new THREE.Mesh(new THREE.ConeGeometry(4.4, 6, 8), M.bronze)); o.position.copy(P(x, y, ZA + 17)); add(o); }
  for (const s of [-1, 1]) { cilindro(7, 9, ZA - 6, M.pedraEscura, 185 + s * 122, 50, (ZA - 6) / 2, 10); const a = P(185 + s * 119, 160, ZA + 4), b = P(200 + s * 190, 4, 214), n = 34, geo = new THREE.TorusGeometry(2.7, .75, 6, 12); for (let i = 0; i <= n; i++) { const u = i / n, e = new THREE.Mesh(geo, M.bronzeEscuro); e.position.lerpVectors(a, b, u); e.position.y -= Math.sin(u * Math.PI) * 15; e.lookAt(b); e.rotateY(Math.PI / 2); e.rotateX(i % 2 ? 1.57 : 0); e.scale.x = 1.35; add(e); } }
  // armas: três estandartes com espada, escudo e lança
  const armas = ALVOS.filter(a => a.grupo === 'armas').map((a, i) => { const m = mat(0x5a1008, { roughness: .6, emissive: 0xff7a20, emissiveIntensity: .1, map: tela(128, 96, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 96); g.strokeStyle = g.fillStyle = '#2a0a04'; g.lineWidth = 5; g.strokeRect(5, 5, 118, 86); g.translate(64, 48); g.lineCap = 'round'; if (i === 1) { g.beginPath(); g.moveTo(-24, -28); g.lineTo(24, -28); g.quadraticCurveTo(24, 16, 0, 32); g.quadraticCurveTo(-24, 16, -24, -28); g.fill(); } else { g.rotate(.8); g.lineWidth = i ? 4 : 8; g.beginPath(); g.moveTo(0, 38); g.lineTo(0, -34); g.stroke(); if (i) { g.beginPath(); g.moveTo(0, -48); g.lineTo(10, -24); g.lineTo(-10, -24); g.fill(); } else { g.lineWidth = 6; g.beginPath(); g.moveTo(-14, 18); g.lineTo(14, 18); g.stroke(); } } }) }); m.emissiveMap = m.map; const o = sombra(new THREE.Mesh(new THREE.BoxGeometry(26, 17, 2.4), m)); o.position.copy(P((a.ax + a.bx) / 2, a.ay - 1, ZA + 9)); o.userData.movel = true; add(o); return { m, o }; });

  // ---------- Dragões ----------
  performance.mark('d0');
  const garganta = neon(BRASA, .1), peleObs = couro({ cor: 0x1c1818, realce: 0x8a7c70, barriga: 0x7a5a38 }), H1 = criarCabeca(peleObs, M, { detalhe: movel ? 1.9 : 1.6 }), cabeca = H1.g; cabeca.position.copy(P(BOCA.x, 344)); add(cabeca);
  { const f = new THREE.Mesh(new THREE.CircleGeometry(30, 32), garganta); f.rotation.x = -Math.PI / 2; f.scale.y = 1.35; f.position.copy(P(BOCA.x, 326, .5)); add(f); const l = membro([[0, .6, -44], [0, 1, -10], [0, .8, 14]], [11, 9, 2.5], M.lingua, { n: 10 }); l.scale.y = .22; l.position.copy(P(BOCA.x, 344, .5)); add(l); }
  const LADO = [{ s: 1, cor: 0x1c3c2c, realce: 0x74b88a, barriga: 0x9a7a44 }, { s: -1, cor: 0x4a120c, realce: 0xc85a34, barriga: 0xa87840 }].map(({ s, ...c }) => {
    const X = x => s > 0 ? x : 400 - x, q = (x, y, z) => P(X(x), y, z), pele = couro({ ...c, tamanho: 24 }), peleC = couro({ ...c, corpo: true, relevo: 1.2 });
    const h = criarCabeca(pele, M, { detalhe: movel ? 1.9 : 1.6, inteira: true }); h.g.scale.setScalar(.56); h.g.position.copy(q(27, 122, 58)); h.g.rotation.set(.16, s * .42, 0); add(h.g);
    const pts = [[14, 88, 76], [6, 62, 84], [-8, 44, 74], [-12, 66, 52], [-2, 120, 52], [9, 185, 53], [0, 255, 52], [11, 325, 51], [1, 395, 49], [10, 465, 47], [2, 530, 46], [9, 590, 45], [5, 640, 46], [10, 676, 52]].map(p => q(...p));
    const b = criarCorpo(pts, [14, 14, 13.5, 13, 12.5, 11.5, 10.5, 9.5, 8.5, 7, 5.5, 4, 2.4, .6], peleC, M, { espinhos: 62, n: movel ? 170 : 240 }); add(b.g);
    for (const [t, y] of [[.42, 236], [.62, 392]]) { const c0 = b.curva.getPointAt(t); for (const f of [1]) add(pata(c0.clone().add(new THREE.Vector3(s * 4, 2, 0)), q(22, y + 16, 60), q(18, y + 34, 45), new THREE.Vector3(s * .5, -.25, 1).normalize(), 4.2, pele, M)); }
    return { h, b, pele, peleC, s, abre: 0 };
  });
  performance.measure('dragoes', 'd0');
  // os que voam: o vermelho persegue o guerreiro na arena; os outros dois rondam o castelo
  const alado = criarAlado(M, { cor: 0x6a180e, realce: 0xf08050, barriga: 0xd0a060, asa: 0xb8381c }, 2.6), rondas = [{ cor: 0x2c2c32, realce: 0xb0a698, barriga: 0x8a6c4a, asa: 0x6e5a50 }, { cor: 0x28583e, realce: 0x8ad0a0, barriga: 0xb0905a, asa: 0x3f8058 }].map((c, i) => { const a = criarAlado(M, c, 3); a.g.scale.setScalar(i ? .42 : .58); add(a.g); return a; });
  alado.g.scale.setScalar(.52); add(alado.g); const guerreiro = criarGuerreiro(); guerreiro.g.scale.multiplyScalar(1.45); add(guerreiro.g);
  // luz própria da arena: fria por cima, para o dragão e o guerreiro saírem do fundo vermelho
  const luzArena = new THREE.PointLight(0xffe2bc, 19000, 420, 1.7); luzArena.position.copy(P(185, 190, ZA + 130)); add(luzArena);
  // tesouro: moedas de ouro amontoadas nos cantos do fundo
  { const lugares = []; for (let i = 0; lugares.length < 300 && i < 9000; i++) { const x = 18 + rnd() * 78, y = 14 + rnd() * 80, d = Math.hypot(x - 200, y - 200); if (d < 190) continue; const alt = Math.min(16, (d - 188) * .34); lugares.push([rnd() < .5 ? x : 400 - x, y, rnd() * alt + 1]); }
    const o = new THREE.InstancedMesh(new THREE.CylinderGeometry(3.4, 3.4, .9, 14), M.ouro, lugares.length), k = new THREE.Object3D(); lugares.forEach(([x, y, z], i) => { k.position.copy(P(x, y, z)); k.rotation.set((rnd() - .5) * 1.5, rnd() * 6, (rnd() - .5) * 1.5); k.updateMatrix(); o.setMatrixAt(i, k.matrix); }); o.castShadow = o.receiveShadow = true; o.userData.movel = true; add(o); }
  // braseiros de ferro sobre as laterais e nos cantos
  const BRASEIROS = [[34, 34, 20, 58], [366, 34, 20, 58], [10, 726, 44, 34], [390, 726, 44, 34]];
  for (const [x, y, z, t] of BRASEIROS) { const e = t / 58, copo = sombra(new THREE.Mesh(new THREE.LatheGeometry([[3, 0], [5, 2], [4, 8], [12, 14], [16, 22], [14, 23], [11, 18]].map(p => new THREE.Vector2(p[0] * e, p[1] * e)), 26), M.bronzeEscuro)); copo.position.copy(P(x, y, z)); add(copo); const b = new THREE.Mesh(new THREE.CircleGeometry(13 * e, 24), mat(0, { emissive: 0xffffff, emissiveMap: carvao, emissiveIntensity: 1 })); b.rotation.x = -Math.PI / 2; b.position.copy(P(x, y, z + 20 * e)); add(b); }
  // escudo (no código, "gongo"): disco de bronze que desce quando a boca abre
  const gongo = new THREE.Group(), matGongo = mat(0xd09040, { metalness: .85, roughness: .3, emissive: OURO, emissiveIntensity: .05, envMapIntensity: 1.5 });
  { const d = sombra(new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 3, 44), matGongo)); d.rotation.x = Math.PI / 2; d.scale.x = 1.35; d.position.y = 21; for (const r of [18, 13]) { const a = new THREE.Mesh(new THREE.TorusGeometry(r, .8, 8, 44), M.bronzeEscuro); a.scale.x = 1.35; a.position.set(0, 21, 1.6); gongo.add(a); } for (const x of [-29, 29]) { const p = sombra(new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 30, 10), M.bronzeEscuro)); p.position.set(x, 15, 0); gongo.add(p); } gongo.add(d); const c = sombra(new THREE.Mesh(new THREE.SphereGeometry(6.5, 20, 14), matGongo)); c.scale.z = .4; c.position.set(0, 21, 2); gongo.add(c); gongo.position.copy(P(185, 373)); add(gongo); }
  // ninhos: furo com borda de pedra e tampa de jade
  const ninhos = NINHOS.map(n => { const f = new THREE.Mesh(new THREE.CircleGeometry(12, 30), M.preto); f.rotation.x = -Math.PI / 2; f.position.copy(P(n.x, n.y, .4)); add(f); const luz = neon(OURO, .2); anel(n.x, n.y, 1, 15, 2, luz); const tampa = cilindro(12, 12, 1.4, M.jadeEscuro, n.x, n.y, .8, 30), presa = sombra(new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), M.aco)); presa.position.copy(P(n.x, n.y, 3)); add(presa); for (const o of [tampa, presa]) o.userData.movel = true; return { luz, tampa, presa }; });

  // ---------- Setas e letras do chão ----------
  const setas = [], geoSeta = new THREE.ShapeGeometry(new THREE.Shape([[0, 10], [9, -6], [0, -2], [-9, -6]].map(p => new THREE.Vector2(...p))));
  const seta = (nome, x, y, cor, gira = 0) => { const m = new THREE.MeshBasicMaterial({ color: cor }); for (let k = 0; k < 2; k++) { const o = new THREE.Mesh(geoSeta, m); o.rotation.set(-Math.PI / 2, 0, gira); o.position.copy(P(x + Math.sin(gira) * 17 * k, y + Math.cos(gira) * 17 * k, .6)); add(o); } setas.push({ nome, m, cor: new THREE.Color(cor) }); };
  seta('costas', 85, 566, BRASA); seta('cauda', 285, 566, JADE); seta('volta', 38, 640, OURO); seta('volta', 332, 640, OURO); seta('gongo', 172, 412, OURO); seta('boca', 198, 412, 0xff3a12); seta('ninho0', 84, 482, OURO); seta('ninho1', 286, 482, OURO); seta('ninho2', 185, 146, OURO);
  const letras = LETRAS.map(l => { const t = tela(96, 96, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.fill(); g.fillStyle = '#2a1008'; g.font = '700 58px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.letra, 48, 52); }), m = new THREE.Mesh(new THREE.CircleGeometry(9, 30), new THREE.MeshBasicMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.copy(P(l.x, l.y, .5)); return add(m); });

  // ---------- Palhetas e lançador ----------
  const malhaPalheta = palhetas.map(p => {
    const contorno = f => { const s = new THREE.Shape(), n = 16, rb = p.rb - f, rt = p.rt - f; for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + Math.PI * i / n; s.lineTo(rb * Math.cos(a), rb * Math.sin(a)); } for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + Math.PI * i / n; s.lineTo(p.len + rt * Math.cos(a), rt * Math.sin(a)); } return s; };
    const g = new THREE.Group(), peca = (f, z, alt, m) => { const ge = new THREE.ExtrudeGeometry(contorno(f), { depth: alt, bevelEnabled: true, bevelThickness: .7, bevelSize: .7, bevelSegments: 3 }); ge.rotateX(-Math.PI / 2); const o = sombra(new THREE.Mesh(ge, m)); o.position.y = z; g.add(o); };
    peca(1.6, 1, 12, M.marfim); peca(.6, 3.5, 6.5, mat(0xb23418, { roughness: .6 })); const c = sombra(new THREE.Mesh(new THREE.CylinderGeometry(p.rb * .55, p.rb * .6, 3, 24), M.bronze)); c.position.y = 15; g.add(c); g.position.copy(P(p.px, p.py, Z[p.andar])); if (p.andar) g.scale.y = .7; return add(g);
  });
  const pistao = new THREE.Group(); { const h = sombra(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 44, 16), M.aco)); h.rotation.x = Math.PI / 2; h.position.z = 22; pistao.add(h); const c = sombra(new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 5, 20), M.borracha)); c.rotation.x = Math.PI / 2; pistao.add(c); add(pistao); }
  const molas = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => new THREE.Vector3(Math.cos(i * .7) * 5.4, Math.sin(i * .7) * 5.4, i * .4))), 260, .7, 6), M.aco); add(molas);

  const E = criarEfeitos(cena, P, W, H, CORES), fumaca = criarFumaca(cena, E.escala);
  const fogo = criarFogo(cena, E.escala, { brasas: movel ? 80 : 130, W, H, chamas: [...BRASEIROS.map(([x, y, z, t]) => ({ p: P(x, y, z + t * .3), t: t * 1.25 })), ...BUMPERS.map(b => ({ p: P(b.x, b.y, 19), t: 24 }))] });
  // noite de fumaça iluminada por baixo, atrás de tudo
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: uLava, r: { value: RUIDO() }, a: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: 'uniform sampler2D r; uniform float t, a; varying vec2 u; void main(){ vec2 p = vec2(u.x * a, u.y) * .34; float n = texture2D(r, p + vec2(t * .0035, -t * .006)).r * .6 + texture2D(r, p * 2.3 - vec2(t * .005, t * .009)).r * .4; float k = smoothstep(.38, .85, n); vec3 c = mix(vec3(.007, .004, .003), vec3(.16, .04, .012), k * (.35 + .65 * smoothstep(1., -1., u.y))); gl_FragColor = vec4(c, 1.); }' }));
  ceu.frustumCulled = false; ceu.renderOrder = -30; ceu.userData.movel = true; add(ceu);
  for (const m of [molas, portinhola, chaoMesa]) m.userData.movel = true;
  fundir(cena); for (const m of cena.children) if (m.isMesh && !m.userData.movel) { m.updateMatrix(); m.matrixAutoUpdate = false; }
  for (const g of [pistao, gongo, ...[H1, ...LADO.map(l => l.h)].flatMap(h => [h.cima, h.baixo]), ...LADO.map(l => l.b.g), ...malhaPalheta]) fundir(g);

  // ---------- Bolas ----------
  const geoBola = new THREE.SphereGeometry(R, 48, 32), geoSombra = new THREE.PlaneGeometry(R * 4.4, R * 4.4), bolas = [], sombras = [], deCima = criarVistaDeCima(renderer, cena, W, H), fora = () => [...bolas, ...sombras, ceu, fogo.brasas, fogo.chamas];
  const matSombra = new THREE.MeshBasicMaterial({ color: 0, transparent: true, depthWrite: false, map: tela(128, 128, g => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(.36, 'rgba(0,0,0,.72)'); q.addColorStop(.62, 'rgba(0,0,0,.22)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }) });
  function bolaMalha(i) {
    while (bolas.length <= i) { const m = new THREE.Mesh(geoBola, materialBola(estudio.cubo, deCima.textura, W, H)); m.material.uniforms.golpe.value = golpeCor; m.material.uniforms.golpeEm.value = luzGolpe.position; m.castShadow = true; add(m); bolas.push(m); const s = new THREE.Mesh(geoSombra, matSombra.clone()); s.rotation.x = -Math.PI / 2; s.renderOrder = 2; s.visible = false; add(s); sombras.push(s); }
    return bolas[i];
  }

  // ---------- Câmera: enche a tela com a mesa; antes da partida, chega perto do dragão ----------
  const cantos = []; for (const x of [4, W - 4]) cantos.push(P(x, 980, 20), P(x, 980, 38), P(x, 0, 40), P(x, -8, 280));
  const alvo = new THREE.Vector3(0, 20, 30), jogoPos = new THREE.Vector3(), jogoAlvo = new THREE.Vector3(), olhar = new THREE.Vector3(), posV = new THREE.Vector3(), alvoV = new THREE.Vector3();
  function enquadrar() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1; renderer.setPixelRatio(pixel); renderer.setSize(w, h, false); composer.setPixelRatio(pixel); composer.setSize(w, h); reflexo.tamanho(w * pixel * (movel ? .4 : .6), h * pixel * (movel ? .4 : .6)); bloom.resolution.set(w / 2, h / 2); camera.aspect = w / h; ceu.material.uniforms.a.value = w / h;
    const dir = new THREE.Vector3(), v = new THREE.Vector3();
    const extremos = d => { camera.position.copy(alvo).addScaledVector(dir, d); camera.lookAt(alvo); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); let mx = 0, y0 = 9, y1 = -9; for (const c of cantos) { v.copy(c).applyMatrix4(camera.matrixWorldInverse); if (v.z > -camera.near) return { mx: 9, y0: -9, y1: 9 }; v.copy(c).project(camera); mx = Math.max(mx, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return { mx, y0, y1 }; };
    const ajustar = () => { let a = 200, b = 6000; for (let i = 0; i < 30; i++) { const m = (a + b) / 2, e = extremos(m); if (e.mx > .985 || e.y0 < -.985 || e.y1 > .985) a = m; else b = m; } return extremos(b); };
    for (let g = 58; g >= 38; g -= 2) { dir.set(0, Math.sin(g * Math.PI / 180), Math.cos(g * Math.PI / 180)); for (let k = 0; k < 6; k++) { const e = ajustar(); alvo.z -= (e.y0 + e.y1) / 2 * 300; } if (ajustar().mx > .96) break; }
    jogoPos.copy(camera.position); jogoAlvo.copy(alvo);
  }
  enquadrar(); new ResizeObserver(enquadrar).observe(container);
  let modoCamera = 'vitrine', mistura = 1, segueX = 0, segueY = 0, tremor = 0;
  function moverCamera(t, F, dt) {
    mistura += ((modoCamera === 'vitrine' ? 1 : 0) - mistura) * Math.min(1, dt * 2.2); camera.position.copy(jogoPos); olhar.copy(jogoAlvo);
    if (mistura > .002) { const alto = camera.aspect < .8, m = mistura * mistura * (3 - 2 * mistura); alvoV.copy(P(190, alto ? 330 : 250, alto ? -10 : 34)); posV.copy(alvoV).add(new THREE.Vector3(calmo ? 0 : Math.sin(t * .22) * 120, alto ? 250 : 210, alto ? 640 : 470)); camera.position.lerp(posV, m); olhar.lerp(alvoV, m); }
    const b = modoCamera === 'jogo' && !calmo && F.bolas.find(u => !u.naMola && !u.presa), q = Math.min(1, dt * 2.4); segueX += ((b ? (b.x - 185) * .24 : 0) - segueX) * q; segueY += ((b ? (480 - b.y) * .05 : 0) - segueY) * q; { const k = arena * (1 - mistura) * (calmo ? .5 : 1); if (k > .003) { posV.copy(P(188, 128, ZA)); alvoV.copy(posV).sub(jogoPos).multiplyScalar(.42 * k); camera.position.add(alvoV); olhar.lerp(posV, .6 * k); } } camera.position.x += segueX * (1 - mistura); camera.position.y += segueY * (1 - mistura); camera.lookAt(olhar);
    if (tremor) { camera.position.x += Math.sin(t * 61) * tremor * .55; camera.position.y += Math.sin(t * 47 + 1) * tremor * .5; camera.rotateZ(Math.sin(t * 53) * tremor * .0011); }
  }

  // ---------- Celular lento: baixa a qualidade aos poucos (a mesma nota guardada da outra mesa) ----------
  let comBrilho = true, comSombra = true, degrau = 0, tempos = 0, soma = 0, ultimoQuadro = performance.now();
  const DEGRAUS = [() => {}, () => { reflexo.ligado = false; }, () => { composer.renderTarget2.samples = 0; composer.renderTarget2.dispose(); }, () => { pixel = Math.min(pixel, 1.25); }, () => { comBrilho = false; }, () => { pixel = 1; }, () => { comSombra = false; }, () => { pixel = .8; }];
  const descer = ate => { while (degrau < ate && degrau < DEGRAUS.length - 1) DEGRAUS[++degrau](); enquadrar(); }, fixa = new URLSearchParams(location.search).get('qualidade');
  descer(fixa !== null ? +fixa : Math.min(6, +(localStorage.getItem('galaticQualidade2') || 0)));
  function vigiar(agora) { const d = agora - ultimoQuadro; ultimoQuadro = agora; if (d > 250 || document.hidden || fixa !== null) { tempos = soma = 0; return; } soma += d; if (++tempos < 70) return; const media = soma / tempos; tempos = soma = 0; if (media > 21 && degrau < DEGRAUS.length - 1) { descer(degrau + 1); try { localStorage.setItem('galaticQualidade2', degrau); } catch { /* sem espaço */ } } }

  // ---------- Voo: cada dragão tem um rumo; o corpo inclina nas curvas ----------
  let aoSom = () => {}, arena = 0, golpeT = 0, queda = 0, soproA = 2.5, chegada = performance.now() / 1000, atacando = 0; const vAlvo = new THREE.Vector3(), vAntes = new THREE.Vector3(), rumoDe = (a, alvoV2, dt, k, vira) => { vAntes.copy(a.g.position); a.g.position.lerp(alvoV2, Math.min(1, dt * k)); const dx = a.g.position.x - vAntes.x, dz = a.g.position.z - vAntes.z, dy = a.g.position.y - vAntes.y, l = Math.hypot(dx, dz); if (l > .02) { let d = Math.atan2(dx, dz) - a.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); a.g.rotation.y += d * Math.min(1, dt * vira); a.g.rotation.z += (-d * .55 - a.g.rotation.z) * Math.min(1, dt * 3); a.g.rotation.x += (-Math.atan2(dy, l) * .6 - a.g.rotation.x) * Math.min(1, dt * 3); } };
  for (const a of [alado, ...rondas]) { a.g.rotation.order = 'YXZ'; a.g.position.set(-900, 700, -1500); }
  function voar(t, dt, F, X) {
    const tc = t - chegada; golpeT = Math.max(0, golpeT - dt * 2.2); atacando = Math.max(0, atacando - dt);
    rondas.forEach((a, i) => { const f = t * (i ? .42 : .3) + i * 2.6 + 1, lado = Math.sin(f); vAlvo.set(lado * (i ? 150 : 175) - 8, (i ? 188 : 172) + Math.sin(f * 1.7) * 16, P(0, i ? 34 : 58).z + Math.cos(f) * (i ? 40 : 62)); if (tc > i * 1.4) rumoDe(a, vAlvo, dt, tc < 6 ? 1 : 2.2, 3); a.mover(t + i * 3, i ? 6 : 4.4, Math.max(0, Math.sin(f * 1.3)) * .7); a.h.olho.emissiveIntensity = .8 + X.fase * .4; a.h.cima.rotation.x = -.12; });
    // o vermelho: na arena atrás do guerreiro; abatido, cai rodopiando e some; depois volta voando de longe
    const w = COMETA.vivo; if (!w) { queda += dt; alado.g.position.y -= dt * (60 + queda * 190); alado.g.position.z += dt * -60; alado.g.rotation.z += dt * 3; alado.g.rotation.x = Math.min(1, alado.g.rotation.x + dt); alado.g.visible = queda < 2.4; }
    else {
      if (queda) { queda = 0; alado.g.visible = true; alado.g.position.set(COMETA.x > 185 ? -700 : 700, 620, -1300); alado.g.rotation.set(0, 0, 0); }
      const vx = Math.cos(COMETA.fase), p = P(COMETA.x, COMETA.y, ZA + 27 + Math.sin(t * 2.1) * 4); vAlvo.copy(p); const longe = alado.g.position.distanceTo(vAlvo); rumoDe(alado, vAlvo, dt, longe > 200 ? 1.5 : 9, longe > 200 ? 4 : 0);
      if (longe <= 200) { let d = (vx > 0 ? 1.05 : -1.05) * Math.min(1, Math.abs(vx) * 2.5) - alado.g.rotation.y; alado.g.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4); alado.g.rotation.z += (-vx * .16 - alado.g.rotation.z) * Math.min(1, dt * 4); alado.g.rotation.x += (.12 - alado.g.rotation.x) * Math.min(1, dt * 4); }
      soproA -= dt; if (soproA < 0 && longe < 40 && Math.abs(vx) > .6) { soproA = 3.4 + Math.random() * 2.5; atacando = .7; if (arena > .3) aoSom('fogoAlado'); const de = alado.g.localToWorld(new THREE.Vector3(0, 2, 38)); fogo.jato(de, new THREE.Vector3(Math.sign(vx), -.28, .25), { dur: .5, v: 150, s: 7, vida: .5, taxa: 60 }); }
      const dor = Math.max(0, 1 - (F.relogio - COMETA.toque) / .3); alado.pele.brasa.value = alado.peleC.brasa.value = alado.peleP.brasa.value = .15 + COMETA.batidas / COMETA.precisa * 1.1 + dor * 1.6; alado.g.position.y += dor * 3;
    }
    const asa = alado.mover(t, 6.5, 0); if (arena > .5 && w && asa < -.85 && t - ultimaAsa > .7) { ultimaAsa = t; aoSom('asa'); } alado.h.cima.rotation.x += ((atacando ? -.55 : -.14) - alado.h.cima.rotation.x) * Math.min(1, dt * 9); alado.h.olho.emissiveIntensity = 2;
    // guerreiro: foge na frente do dragão; armado, encara e golpeia
    const gx = COMETA.x0 + Math.sin(COMETA.fase + .62) * COMETA.amplitude * 1.18, gv = Math.cos(COMETA.fase + .62), armado = X.golpe || golpeT > 0, livre = !w; const px = Math.max(84, Math.min(286, armado ? guerreiroX + (185 - guerreiroX) * Math.min(1, dt * 1.5) : livre ? guerreiroX : gx)), corre = armado || livre ? 0 : Math.min(1, Math.abs(gv) * 2.2); guerreiroX = px;
    correr += (corre - correr) * Math.min(1, dt * 7); guerreiro.g.position.copy(P(px, 143 + Math.sin(COMETA.fase * 1.7) * 7, ZA)); let d = (armado || livre ? 0 : Math.sign(gv) * 1.35) - guerreiro.g.rotation.y; guerreiro.g.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 9); guerreiro.mover(t, correr, golpeT); guerreiro.escudo.visible = !!(ALVOS[2].aceso || X.golpe); guerreiro.lamina.emissiveIntensity = X.golpe ? 1.2 : 0;
  }
  let guerreiroX = 185, correr = 0, ultimaAsa = 0;

  // ---------- Cada quadro ----------
  let nQuadro = 0, anterior = performance.now(), energia = .3, relogio = 0, susto = 0, sopro = 0, refoto = 0; renderer.shadowMap.autoUpdate = false;
  function atualizar(F, X) {
    const agora = performance.now(), t = agora / 1000, dt = Math.min(.1, (agora - anterior) / 1000), ir = k => Math.min(1, dt * k); anterior = agora; relogio = t; vigiar(agora); nQuadro++; renderer.shadowMap.needsUpdate = comSombra && nQuadro % 3 === 0;
    energia += ((X.fase === 2 ? .75 : .28 + Math.min(.4, X.combo * .07)) - energia) * ir(.9); const aberta = PORTAS.boca.aberta, acordado = X.fase > 0;
    gongo.position.y += ((aberta ? -42 : 0) - gongo.position.y) * ir(9); gongo.visible = gongo.position.y > -40; matGongo.emissiveIntensity = X.luz('gongo') === 2 ? .22 : .04; gongo.rotation.x = Math.max(0, .25 - (F.relogio - ALVOS[0].toque)) * Math.sin(t * 60) * .5;
    susto *= Math.exp(-dt * 4); sopro = Math.max(0, sopro - dt); const giro = (o, alvoR, k) => { o.rotation.x += (alvoR - o.rotation.x) * ir(k); };
    giro(H1.cima, (aberta ? -.4 : 0) - susto * .22 - (acordado ? Math.sin(t * 1.1) * .018 : 0), 8); cabeca.position.z += (P(0, 344).z + susto * 5 - cabeca.position.z) * ir(10);
    const vivo = acordado ? 1 : .16; H1.olho.emissiveIntensity += (vivo * 2.1 - H1.olho.emissiveIntensity) * ir(3); peleObs.brasa.value += (.18 + X.fase * .55 + (aberta ? .8 : 0) + susto - peleObs.brasa.value) * ir(3);
    garganta.emissiveIntensity += ((aberta ? 1.5 : .06) - garganta.emissiveIntensity) * ir(5); M.lingua.emissiveIntensity = .15 + garganta.emissiveIntensity * .5; luzBoca.intensity = garganta.emissiveIntensity * 2400 + sopro * 7000;
    for (const l of LADO) { l.abre = Math.max(0, l.abre - dt); giro(l.h.cima, (l.abre ? -.5 : -.12) - Math.sin(t * .9 + l.s) * .03, 7); l.h.g.rotation.y = l.s * (.42 + Math.sin(t * .37 + l.s) * .09); l.h.olho.emissiveIntensity += (.5 + X.fase * .6 - l.h.olho.emissiveIntensity) * ir(3); l.pele.brasa.value = l.peleC.brasa.value += (.1 + X.fase * .3 + (l.abre ? 1 : 0) - l.pele.brasa.value) * ir(3); }
    // arena
    const naArena = F.bolas.some(b => b.andar === 1 && !b.trilha), subindo = F.bolas.some(b => b.trilha && b.trilha.andarFim === 1), embaixo = !naArena && F.bolas.some(b => !b.naMola && b.y < 170 && (!b.andar || b.trilha)); const soLa = !F.bolas.some(b => !b.andar && !b.trilha && !b.presa); arena += (((naArena || subindo) && soLa ? 1 : 0) - arena) * ir(2.4); matArena.opacity += ((embaixo ? .45 : 1) - matArena.opacity) * ir(6);
    armas.forEach((k, i) => { const l = X.luz('arma' + i); k.m.emissiveIntensity += ((l === 2 ? .9 : .12) - k.m.emissiveIntensity) * ir(6); k.o.rotation.x = F.relogio - ALVOS[i + 1].toque < .15 ? -.3 : 0; });
    voar(t, dt, F, X);
    uLava.value = t % 3000; matChao.emissiveIntensity += (.7 + X.fase * .35 - matChao.emissiveIntensity) * ir(1.5); tochas.forEach((l, i) => { l.intensity = 9000 * (1 + Math.sin(t * 1.7 + i * 2) * .05) + (LADO[i].abre ? 6000 : 0); });
    NINHOS.forEach((n, i) => { const k = ninhos[i], ab = PORTAS[n.nome].aberta; k.luz.emissiveIntensity = ab ? 1.6 : .12; k.presa.visible = X.fase === 1 && X.ninhos[i]; k.tampa.visible = !ab && !k.presa.visible; });
    for (const s of setas) { const l = X.luz(s.nome); s.m.color.copy(s.cor).multiplyScalar(l === 0 ? .06 : l === 1 ? .45 : 1.15); } for (const n in ledRampa) ledRampa[n].emissiveIntensity = X.luz(n) === 2 ? 1.5 : .7;
    letras.forEach((m, i) => m.material.color.setHex(LETRAS[i].acesa ? OURO : 0x5a3c28).multiplyScalar(LETRAS[i].acesa ? 1.3 : .8));
    TECLAS.forEach((q, i) => { const k = escamas[i]; k.g.position.y += ((q.acesa ? -20 : 0) - k.g.position.y) * ir(16); k.g.visible = k.g.position.y > -18.5; }); ESTILINGUES.forEach((s, i) => { estil[i].emissiveIntensity = s.flash > 0 ? .8 : .05; });
    BUMPERS.forEach((u, i) => { const f = Math.max(0, u.flash) / .16; lanternas[i].papel.emissiveIntensity = .55 + f * 1.4; lanternas[i].corpo.scale.set(1 + f * .06, .82 - f * .05, 1 + f * .06); }); CATRACAS.forEach((q, i) => { catracas[i].rotation.x = q.ang; }); palhetas.forEach((p, i) => { malhaPalheta[i].rotation.y = -p.ang; });
    portinhola.position.y += ((PORTAS.arco.aberta ? -16 : 0) - portinhola.position.y) * ir(12); const yp = LANCADOR.base + R + 4 + LANCADOR.curso * F.puxar; pistao.position.copy(P(LANCADOR.x, yp, 9)); molas.position.copy(P(LANCADOR.x, yp + 3, 9)); molas.scale.z = Math.max(.2, 1 - F.puxar * .7);
    F.bolas.forEach((b, i) => {
      const m = bolaMalha(i), s = sombras[i]; m.visible = !(!b.trilha && b.y > 932) && !(b.presa && b.buraco === 'boca'); m.position.copy(P(b.x, b.naMola ? b.y + LANCADOR.curso * F.puxar : b.y, b.z + R)); s.visible = m.visible && !b.trilha && !b.presa;
      if (s.visible) { const z = Z[b.andar], alto = Math.max(0, b.z - z); s.position.set(m.position.x + 1.6, z + 1.3, m.position.z - 1); s.scale.setScalar(1 + alto * .02); s.material.opacity = Math.max(0, 1 - alto / 60); m.material.uniforms.piso.value = z; }
      const q = F.relogio - b.bateu; if (q < .2 && s.visible) E.rastro(m.position, BRASA, 9 * (1 - q / .2) + 3);
    });
    for (let i = F.bolas.length; i < bolas.length; i++) bolas[i].visible = sombras[i].visible = false;
    tremor = E.atualizar(t, dt, cv.height * 2.457); moverCamera(t, F, dt); golpe *= Math.exp(-dt * 11); if (golpe < .01) golpe = 0; luzGolpe.intensity = golpe * 1500; golpeCor.copy(luzGolpe.color).multiplyScalar(golpe * .8); fumaca.atualizar(dt); fogo.atualizar(t, dt); acabamento.uniforms.t.value = t % 10; acabamento.uniforms.aber.value = Math.min(.018, tremor * .006);
    if (refoto && t > refoto) { refoto = 0; deCima.fotografar(fora()); }
    if (nQuadro % 2) reflexo.desenhar([chaoMesa, ceu, fogo.brasas, ...sombras, ...E.semReflexo]);
    if (comBrilho) composer.render(); else renderer.render(cena, camera);
  }

  // cada batida acende a própria peça e solta poucas faíscas; círculo só quando uma rodada é vencida
  const FOGO = [BRASA, OURO, MARFIM], naBoca = P(BOCA.x, 380, 24);
  // jatos de fogo: o dragão do centro sopra para a frente; os das laterais, para o alto
  const jatoCentro = (dur = .55) => { sopro = dur; fogo.jato(P(BOCA.x, 366, 24), new THREE.Vector3(0, .42, 1), { dur, v: 310, s: 15, vida: .7, taxa: 95 }); }, jatoLado = (i, dur = .5) => { const l = LADO[i]; l.abre = dur + .25; const de = l.h.g.localToWorld(new THREE.Vector3(0, 20, 22)), dir = l.h.g.localToWorld(new THREE.Vector3(0, 60, 110)).sub(de); fogo.jato(de, dir, { dur, v: 220, s: 11, vida: .65, taxa: 60 }); };
  function evento(nome, d = {}) {
    const meio = d.ax !== undefined ? P((d.ax + d.bx) / 2, (d.ay + d.by) / 2, 14 + (d.andar ? ZA : 0)) : d.x !== undefined && d.y !== undefined ? P(d.x, d.y, 14 + (d.andar ? ZA : 0)) : null, faz = (cor, n, f, tr = 0, en = .05) => { if (meio) { clarear(meio, cor, .8); E.estourar(meio, n, f, FOGO, 7); } E.tremer(tr); energia += en; };
    switch (nome) {
      case 'bumper': faz(BRASA, 9, 140, .7); E.brilho(d.x, d.y, 1); break; case 'estilingue': faz(BRASA, 7, 120, .4, .02); E.brilho(d.x, d.y, .7); break; case 'tecla': faz(JADE, 9, 120); break; case 'letra': faz(OURO, 5, 80, 0, .02); break;
      case 'alvo': if (d.grupo === 'armas') { faz(OURO, 16, 120, .4); break; } faz(OURO, 14, 150, 1.6, .08); susto = 1; break;
      case 'cometa': { const v = P(d.x, d.y, ZA + 14); clarear(v, OURO, 1); E.estourar(v, 22, 170, [MARFIM, OURO, BRASA], 6); E.tremer(1.8); golpeT = 1; energia += .08; break; }
      case 'abatido': { const v = P(COMETA.x, COMETA.y, ZA + 20); clarear(v, BRASA, 1.6); E.estourar(v, 90, 260, FOGO, 9); fogo.jato(v, new THREE.Vector3(0, 1, .2), { dur: .5, v: 160, s: 14, vida: .8, taxa: 80 }); fumaca.soprar(v, 20, { f: 80, s: 40, k: .4, vida: 1.6, cor: 0x6a5648 }); E.tremer(6); energia = 1; break; } case 'ninho': faz(OURO, 14, 120, .8, .1); break;
      case 'buraco': clarear(naBoca, BRASA, 1.4); E.estourar(naBoca, 40, 230, FOGO, 11); fumaca.soprar(naBoca, 14, { f: 60, s: 36, k: .36, vida: 1.3, cor: 0x8a6a58 }); jatoCentro(.6); E.tremer(4); susto = 1.6; energia += .2; break;
      case 'batida': if (d.forca > 800 && meio) E.estourar(meio, Math.min(12, d.forca / 160 | 0), 95, [MARFIM, OURO], 3.6, 260); break; case 'catraca': E.estourar(P(38, 520, 18), 2, 60, FOGO, 5); break;
      case 'trilha': case 'chegou': { const T = TRILHAS[d.nome]; if (T && T.boca) { const p = T.pts[nome === 'trilha' ? 0 : T.pts.length - 1]; E.estourar(ponto(p, 10), 10, 130, FOGO, 7); energia += .06; } break; }
      case 'volta': jatoLado(d.de === 'E' ? 0 : 1, .4); energia += .1; E.brilho(38, 300, .8); E.brilho(332, 300, .8); break; case 'lancou': E.estourar(P(LANCADOR.x, LANCADOR.base, 12), 24, 150, FOGO); break; case 'missao': E.fogos(2, relogio); energia += .15; break; case 'combo': E.fogos(Math.min(6, d.n), relogio); break;
      case 'explosao': E.estourar(naBoca, 150, 330, FOGO, 9); clarear(naBoca, BRASA, 2); E.tremer(9); E.fogos(10, relogio); E.anel(naBoca, BRASA, 200); jatoCentro(.9); jatoLado(0, .9); jatoLado(1, .9); energia = 1; break;
      case 'fase': refoto = relogio + .8; E.fase(d.i); E.tremer(3); if (d.i === 1) { jatoCentro(.7); susto = 1.5; } else if (d.i === 2) { jatoLado(0, .7); jatoLado(1, .7); } if (d.i) E.fogos(5, relogio); energia = 1; break; case 'perdeu': E.estourar(P(185, 900, 10), 40, 140, FOGO); E.tremer(2); energia *= .4; break;
    }
    energia = Math.min(1, energia);
  }
  performance.mark('d1');
  { const oc = []; cena.traverse(o => { if (!o.visible) { oc.push(o); o.visible = true; } }); const b0 = bolaMalha(0); renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(composer.renderTarget2); renderer.compile(cena, camera); renderer.setRenderTarget(null); reflexo.desenhar([chaoMesa]); composer.render(); b0.visible = false; oc.forEach(o => { o.visible = false; }); deCima.fotografar(fora()); }
  performance.measure('materiais', 'd1');
  return { ouvir: f => { aoSom = f; }, naArena: () => arena, camera, aneis: E.quantosAneis, atualizar, enquadrar, faisca() {}, explodir() {}, evento, modo: m => { modoCamera = m; }, renderer, energia: () => energia, medir: () => ({ degrau, programas: renderer.info.programs.length, chamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles }) };
}
