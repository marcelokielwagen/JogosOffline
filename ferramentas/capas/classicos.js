// Capas dos quatro clássicos repaginados. Usam o mesmo papel, feltro, madeira, cartas e letra à mão dos próprios jogos.
import * as THREE from 'three';
import { V, sorte, entre, mat, verniz, metal, luz, tela, malha, caixa, estudio, fotografar, camera } from './base.js';

const W = 720, H = 900, PI = Math.PI;
// Cor + textura cinza do jogo; k = contraste do veio.
function pintado(nome, cor, k = 1.6, rep = 1, lado = 1024) {
  const t = tela(lado, lado, (c, w, h) => { c.fillStyle = cor; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'overlay'; c.filter = `contrast(${k})`; c.imageSmoothingQuality = 'high'; c.drawImage(Materiais.canvas(nome), 0, 0, w, h); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
}
const relevoTx = (nome, rep) => { const t = new THREE.CanvasTexture(Materiais.canvas(nome)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 16; return t; };
const chao = (s, m) => { const o = malha(new THREE.PlaneGeometry(40, 40), m); o.rotation.x = -PI / 2; o.castShadow = false; s.add(o); return o; };
const feltro = cor => mat({ map: pintado('feltro', cor, 1.5, 9), bumpMap: relevoTx('feltro', 9), bumpScale: 1.6, roughness: 1, envMapIntensity: .12, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color(cor) });
const pau = (cor, rep, o = {}) => mat({ map: pintado('madeira', cor, 1.9, rep), roughness: .42, clearcoat: .55, clearcoatRoughness: .25, ...o });
const latao = () => metal('#e0ab4c', .2);
const torno = (pts, m) => malha(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 96), m);

// ---------- Cartas do jogo (largura 1, altura 1,4) ----------
let bordaT; const cv = f => { const c = document.createElement('canvas'); f(c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
function carta(id, curva = .05) {
  const geo = new THREE.PlaneGeometry(1, 1.4, 24, 32), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -(x * x * .7 + y * y * .5) * curva); } geo.computeVertexNormals();
  bordaT ||= tela(400, 560, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, w, h, 44); c.fill(); });
  const papel = { alphaTest: .5, roughness: .45, clearcoat: .3, clearcoatRoughness: .3 }, g = new THREE.Group();
  const f = malha(geo, mat({ ...papel, map: cv(c => CartasArte.frente(c, id, 100, 140, 9, 36)), side: THREE.FrontSide, shadowSide: THREE.DoubleSide }));
  const m = malha(geo, mat({ map: bordaT, alphaTest: .5, color: '#d9cdb2', side: THREE.DoubleSide }), 0, 0, -.007), b = malha(geo, mat({ ...papel, map: cv(c => CartasArte.verso(c, 100, 140, 9)), side: THREE.BackSide }), 0, 0, -.014); b.castShadow = false;
  // o verso é visto por trás: espelha para o desenho ficar direito
  g.add(f, m, b); return g;
}
const A = 0, J = 10, Q = 11, K = 12, ESP = 0, COP = 13, PAUS = 26, OUR = 39;
function deitada(s, id, x, z, ang, y, esc, costas) { const g = new THREE.Group(), c = carta(id, .012); c.rotation.x = costas ? PI / 2 : -PI / 2; g.add(c); g.position.set(x, y, z); g.rotation.y = ang; g.scale.setScalar(esc); s.add(g); return g; }
function po(s, n, caixaP, t = .02) { const m = luz('#ffc766', 5); for (let i = 0; i < n; i++) { const o = malha(new THREE.SphereGeometry(entre(t * .5, t * 1.5), 12, 8), m, entre(...caixaP[0]), entre(...caixaP[1]), entre(...caixaP[2])); o.castShadow = o.receiveShadow = false; s.add(o); } }

export function paciencia(rapido) {
  const s = new THREE.Scene(); chao(s, feltro('#145c3b'));
  const g = new THREE.Group(); s.add(g); g.rotation.y = .2; g.position.set(-.35, 0, -.2);
  // coluna em ordem, vermelha e preta
  [ESP + K, COP + Q, PAUS + J, OUR + 9].forEach((id, i) => deitada(g, id, entre(-.04, .04), -2.3 + i * 1.17, entre(-.03, .03), .03 + i * .035, 2.25));
  // colunas vizinhas e o baralho de costas
  for (let i = 0; i < 4; i++) deitada(g, 1, -2.6, -3 + i * .38, entre(-.03, .03), .03 + i * .03, 2.25, true); deitada(g, COP + 6, -2.62, -1.35, .03, .3, 2.25);
  for (let i = 0; i < 9; i++) deitada(g, 1, 2.75 + entre(-.03, .03), -2.6 + entre(-.03, .03), entre(-.025, .025) - .08, .03 + i * .045, 2.25, true);
  // o Ás chegando no ar
  { const a = carta(COP + A, .16); a.scale.setScalar(2.3); a.position.set(1.3, 1.9, 1.75); a.rotation.set(-1.16, .16, -.26); s.add(a); }
  po(s, 46, [[-.6, 3], [.4, 2.8], [.2, 3.4]], .018);
  const c = camera(W, H, 30, [0, 13, 7.4], [-.02, 0, .1]);
  return fotografar(s, c, { raio: 7, alvo: V(0, .4, 0), abertura: .1, foco: 13.2, exposicao: 1, chaves: [{ cor: 0xffe2b4, k: 3.1, pos: [-5, 5, 1], suave: .16 }], domo: { ceu: 0xe8f0ff, chao: 0x1a5a3c, k: .55 }, bloom: { f: .1, r: .5, l: 1 }, vinheta: .55 }, W, H, rapido);
}

export function freecell(rapido) {
  const s = new THREE.Scene(); chao(s, feltro('#561527'));
  // borda de madeira da mesa, ao fundo
  { const b = caixa(16, .55, 1.5, .16, pau('#7a4422', 1), 0, .2, -4.9); s.add(b); const f = malha(new THREE.CylinderGeometry(.045, .045, 16, 20), latao(), 0, .1, -4.08); f.rotation.z = PI / 2; s.add(f); }
  // as quatro vagas livres, com friso de latão
  const rr = (p, w, h, e) => { p.moveTo(-w + e, -h); p.lineTo(w - e, -h); p.quadraticCurveTo(w, -h, w, -h + e); p.lineTo(w, h - e); p.quadraticCurveTo(w, h, w - e, h); p.lineTo(-w + e, h); p.quadraticCurveTo(-w, h, -w, h - e); p.lineTo(-w, -h + e); p.quadraticCurveTo(-w, -h, -w + e, -h); };
  const ou = latao(); for (let i = 0; i < 4; i++) { const f = new THREE.Shape(); rr(f, .66, .91, .12); const q = new THREE.Path(); rr(q, .615, .865, .095); f.holes.push(q); const o = malha(new THREE.ExtrudeGeometry(f, { depth: .03, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 14 }), ou); o.rotation.x = -PI / 2; o.position.set((i - 1.5) * 1.47, .01, 2.2); s.add(o); }
  deitada(s, ESP + A, -2.205, 2.2, .02, .035, 1.19);
  // os quatro reis em leque
  const g = new THREE.Group(); s.add(g);
  [OUR, PAUS, COP, ESP].forEach((n, i) => { const q = new THREE.Group(), k = carta(n + K, .1); k.position.y = 1.55; q.add(k); q.position.set(0, -1.05, i * .035); q.rotation.z = (1.5 - i) * .3; g.add(q); });
  g.scale.setScalar(2.02); g.position.set(-.1, 2.0, -1); g.rotation.x = -.42;
  // uma dama escapando para a vaga
  { const d = carta(COP + Q, .2); d.scale.setScalar(1.5); d.position.set(1.2, 1.25, 1.55); d.rotation.set(-1.15, .2, -.28); s.add(d); }
  po(s, 44, [[-3, 3], [.5, 4.6], [-1.5, 2.6]], .018);
  const c = camera(W, H, 31, [0, 8.4, 11.6], [0, 1.45, -.4]);
  return fotografar(s, c, { raio: 7, alvo: V(0, 1.2, 0), abertura: .1, foco: 13.2, exposicao: 1.08, chaves: [{ cor: 0xffe2b8, k: 3.3, pos: [-3.4, 5, 3], suave: .18 }, { cor: 0xffb080, k: .7, pos: [5, 3, -3], suave: .4 }], domo: { ceu: 0xf2ecff, chao: 0x5a1a2a, k: .65 }, bloom: { f: .12, r: .5, l: 1 }, vinheta: .55 }, W, H, rapido);
}

// ---------- Objetos de mesa ----------
function xicara() {
  const x = new THREE.Group(), lou = mat({ color: '#f1eadb', roughness: .18, clearcoat: 1, clearcoatRoughness: .05, side: THREE.DoubleSide });
  x.add(torno([[0, .02], [.9, .02], [1.5, .16], [1.62, .2], [1.6, .24], [1.45, .19], [.9, .08], [0, .08]], lou), torno([[0, .1], [.5, .1], [.62, .2], [.86, .52], [.97, .8], [1.03, 1.13], [1.0, 1.16], [.96, 1.13], [.9, .82], [.78, .54], [.5, .3], [0, .28]], lou));
  const cafe = malha(new THREE.CircleGeometry(.94, 72), mat({ map: tela(512, 512, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, w * .3, w / 2, w / 2, w / 2); g.addColorStop(0, '#2a1206'); g.addColorStop(.85, '#3a1a09'); g.addColorStop(.95, '#8a5424'); g.addColorStop(1, '#5a2f12'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), roughness: .1, clearcoat: 1 })); cafe.rotation.x = -PI / 2; cafe.position.y = .95;
  const asa = malha(new THREE.TorusGeometry(.34, .08, 20, 60), lou, 1.2, .66, 0); x.add(cafe, asa); return x;
}
function livro(w, h, d, cor) {
  const g = new THREE.Group(), capa = mat({ map: pintado('feltro', cor, 1.2, 3), roughness: .6, clearcoat: .15 }), ou = latao();
  g.add(caixa(w, .1, d, .04, capa, 0, .05, 0), caixa(w, .1, d, .04, capa, 0, h - .05, 0), caixa(w - .2, h - .18, d - .2, .02, mat({ map: pintado('madeira', '#dccba6', 1.2, 1), roughness: .95 }), 0, h / 2, 0));
  for (const x of [-.4, -.35, .35, .4]) g.add(caixa(.045, .02, d - .1, .008, ou, x * w, h, 0, 3)); const t = malha(new THREE.TorusGeometry(d * .17, .02, 12, 90), ou, 0, h, 0); t.rotation.x = PI / 2; g.add(t); return g;
}

export function cacaPalavras(rapido) {
  const s = new THREE.Scene(); chao(s, pau('#6b3f22', 4));
  const L = ['MOVELTU', 'BACIRNE', 'TLCRESP', 'GUAHBIO', 'FENTOLA', 'RISDEUM', 'PORVALE'], N = 7, certas = new Set([8, 16, 24, 32, 40]);
  const g = new THREE.Group(); s.add(g); g.rotation.y = .16; g.position.set(-.1, 0, .85);
  // bandeja
  const mb = pau('#4f2a14', 1); g.add(malha(new THREE.BoxGeometry(7.5, .1, 7.5), mat({ color: '#1c0f08', roughness: 1 }), 0, .05, 0)); for (const [w, d, x, z] of [[8.2, .42, 0, -3.85], [8.2, .42, 0, 3.85], [.42, 7.4, -3.85, 0], [.42, 7.4, 3.85, 0]]) g.add(caixa(w, .62, d, .12, mb, x, .3, z));
  // peças: madeira com a letra entalhada; as da palavra são de ouro e sobem
  const veio = Materiais.canvas('madeira');
  L.forEach((t, j) => [...t].forEach((l, i) => {
    const k = j * N + i, ouro = certas.has(k), ox = sorte() * 300, oy = sorte() * 300, escreve = (c, w) => { c.font = `800 ${w * .74}px "Segoe UI",system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l, w / 2, w * .535); };
    const cor = tela(384, 384, (c, w) => { const q = entre(.9, 1.08); c.fillStyle = ouro ? '#f0b84e' : `rgb(${217 * q | 0},${176 * q | 0},${118 * q | 0})`; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'overlay'; c.globalAlpha = ouro ? .3 : 1; c.filter = 'contrast(1.9)'; c.drawImage(veio, ox, oy, 200, 200, 0, 0, w, w); c.filter = 'none'; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = ouro ? '#3a2200' : '#2c1608'; escreve(c, w); });
    const fundo = tela(384, 384, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.fillStyle = '#000'; c.filter = 'blur(5px)'; escreve(c, w); }, true), met = tela(384, 384, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.fillStyle = '#000'; escreve(c, w); }, true);
    const topo = mat({ map: cor, bumpMap: fundo, bumpScale: 9, roughness: ouro ? .24 : .62, metalness: ouro ? 1 : 0, metalnessMap: ouro ? met : null, clearcoat: ouro ? 0 : .12, clearcoatRoughness: .25 }), liso = ouro ? metal('#f0b84e', .24) : mat({ map: pintado('madeira', '#c79a62', 1.6, .5, 128), roughness: .5, clearcoat: .3 });
    const o = caixa(.98, .5, .98, .09, [liso, liso, topo, liso, liso, liso], (i - 3) * 1.04, ouro ? .78 : .36, (j - 3) * 1.04, 6); o.rotation.set(0, entre(-.02, .02), 0); g.add(o);
  }));
  // laço de latão em volta da palavra
  { const a = [-2 * 1.04, -2 * 1.04], c = 4 * 1.04 * Math.SQRT2, R = .72, pts = []; for (let i = 0; i <= 30; i++) { const t = PI / 2 + i / 30 * PI; pts.push(V(Math.cos(t) * R, 0, Math.sin(t) * R)); } for (let i = 0; i <= 30; i++) { const t = -PI / 2 + i / 30 * PI; pts.push(V(c + Math.cos(t) * R, 0, Math.sin(t) * R)); }
    const m = metal('#ffc65c', .16), l = new THREE.Group(), path = new THREE.CurvePath(); pts.forEach((p, i) => path.add(new THREE.LineCurve3(p, pts[(i + 1) % pts.length]))); l.add(malha(new THREE.TubeGeometry(path, 700, .07, 20, true), m)); l.position.set(a[0], 1.1, a[1]); l.rotation.y = -PI / 4; g.add(l); }
  // lupa sobre a última letra
  let lupa; { const q = new THREE.Group(), R = 1.25, ou = latao(); const aro = malha(new THREE.TorusGeometry(R, .12, 40, 160), ou); aro.rotation.x = PI / 2; q.add(aro);
    const lente = malha(new THREE.CircleGeometry(R - .05, 96), new THREE.ShaderMaterial({ uniforms: { t: { value: null }, c: { value: new THREE.Vector2() }, tam: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform sampler2D t; uniform vec2 c, tam; varying vec2 u; void main(){ float r = length(u); vec2 p = gl_FragCoord.xy / tam; float z = mix(.72, 1.08, pow(r, 6.)); vec3 k = texture2D(t, c + (p - c) * z).rgb; float b = smoothstep(.95, .3, length(u - vec2(-.35, .45))) * .05; gl_FragColor = vec4(k * (1.04 - .22 * pow(r, 6.)) + b, 1.); }' })); lente.rotation.x = -PI / 2; lente.castShadow = false; q.add(lente);
    const cabo = torno([[0, 0], [.12, 0], [.12, .3], [.18, .34], [.18, .5], [.13, .55], [.21, 1], [.25, 1.8], [.18, 2.6], [.2, 2.75], [.1, 2.9], [0, 2.92]], verniz('#1a1210', { roughness: .2 })); cabo.rotation.x = PI / 2; cabo.position.z = R + .08; q.add(cabo); const an = malha(new THREE.TorusGeometry(.17, .06, 16, 50), ou, 0, 0, R + .5); q.add(an);
    q.position.set(2.2, 1.9, 2.2); q.rotation.set(.05, .1, -.05); g.add(q); lupa = { malha: lente, esconder: [lente] }; }
  { const a = livro(4.6, .8, 2.9, '#6b1f2a'), b = livro(4, .66, 2.5, '#24483d'); a.position.set(-2.5, 0, -5.1); a.rotation.y = .2; b.position.set(-2.4, .8, -5.1); b.rotation.y = -.02; s.add(a, b); const x = xicara(); x.position.set(2.35, 0, -5); x.rotation.y = -.5; s.add(x); }
  po(s, 40, [[-2.6, 2.4], [1.3, 3], [-1.8, 3]], .018);
  const c = camera(W, H, 31, [0, 15.4, 8.4], [.05, 0, -.45]);
  return fotografar(s, c, { raio: 8, alvo: V(0, .4, 0), abertura: .11, foco: 16.4, chaves: [{ cor: 0xffdba6, k: 3.6, pos: [-4.2, 4, -2.4], suave: .16 }, { cor: 0xa8c4ff, k: .35, pos: [4, 4, 3], suave: .4 }], domo: { ceu: 0xfff0dd, chao: 0x5a3418, k: .7 }, bloom: { f: .2, r: .5, l: 1 }, lupa, vinheta: .55 }, W, H, rapido);
}

export function cruzadas(rapido) {
  const s = new THREE.Scene(); chao(s, pau('#6b3f22', 4));
  // folha: grade impressa, letras à caneta e marca-texto
  const CX = 7, CY = 7, T = 210, MX = 150, MY = 190, PW = CX * T + 2 * MX, PH = 2240, cel = new Map(), poe = (p, x, y, dx, dy) => [...p].forEach((l, i) => cel.set((x + dx * i) + ',' + (y + dy * i), l));
  poe('JOGA', 1, 3, 1, 0); poe('LETRA', 1, 5, 1, 0); poe('DICA', 1, 1, 1, 0); poe('PALAVRA', 4, 0, 0, 1);
  const falta = '4,6', marca = new Set(['1,3', '2,3', '3,3', '4,3']);
  const folha = tela(PW, PH, (c, w, h) => {
    c.fillStyle = '#f7efdc'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'overlay'; c.filter = 'contrast(1.5)'; for (let y = 0; y < h; y += 900) for (let x = 0; x < w; x += 900) c.drawImage(Materiais.canvas('papel'), x, y, 900, 900); c.filter = 'none'; c.globalCompositeOperation = 'source-over';
    let n = 0; const num = { '4,0': 1, '1,1': 2, '1,3': 3, '1,5': 4 };
    for (const k of cel.keys()) { const [i, j] = k.split(',').map(Number), x = MX + i * T, y = MY + j * T; c.fillStyle = marca.has(k) ? '#ffe36e' : k === falta ? '#ffd257' : '#fffdf6'; c.fillRect(x, y, T, T); c.strokeStyle = '#2b2119'; c.lineWidth = 6; c.strokeRect(x, y, T, T); if (num[k]) { c.fillStyle = '#2b2119'; c.font = '700 46px Cambria,Georgia,serif'; c.textBaseline = 'top'; c.fillText(num[k], x + 14, y + 10); } }
    c.lineCap = c.lineJoin = 'round';
    for (const [k, l] of cel) { const [i, j] = k.split(',').map(Number); c.save(); c.translate(MX + (i + .5) * T, MY + (j + .54) * T); c.rotate(entre(-.07, .07)); c.scale(T / 100 * .96, T / 100 * .96); c.translate(-50 + entre(-2, 2), -50); c.strokeStyle = '#1d3f8f'; c.lineWidth = 8.5; Papel.LETRA[l].slice(0, k === falta ? 1 : 9).forEach(d => c.stroke(new Path2D(d))); c.restore(); }
    // pistas impressas embaixo
    c.fillStyle = 'rgba(43,33,25,.75)'; c.font = '700 60px Cambria,Georgia,serif'; c.textBaseline = 'alphabetic'; c.fillText('HORIZONTAIS', MX, 1810); c.fillText('VERTICAIS', MX + 820, 1810); c.font = '400 50px Cambria,Georgia,serif'; ['2  Ajuda para acertar', '3  Brinca, participa', '4  Vai em cada casa'].forEach((t, i) => c.fillText(t, MX, 1890 + i * 74)); c.fillText('1  Termo, vocábulo', MX + 820, 1890);
  });
  const g = new THREE.Group(); s.add(g); g.rotation.y = .17; g.position.set(-.05, 0, .3);
  const LW = 7.4, LH = LW * PH / PW, folhaGeo = f => { const geo = new THREE.PlaneGeometry(LW, LH, 60, 80), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / LW, y = p.getY(i) / LH; p.setZ(i, f * (Math.max(0, x + y - .55) ** 2 * 5 + Math.max(0, -x + y - .75) ** 2 * 3)); } geo.computeVertexNormals(); return geo; };
  const pm = o => mat({ roughness: .85, side: THREE.DoubleSide, bumpMap: relevoTx('papel', 4), bumpScale: .6, ...o });
  [[-.06, .03, .05, '#efe4cb'], [.035, .06, -.04, '#e9dcc0']].forEach(([a, y, x, cor]) => { const o = malha(folhaGeo(.5), pm({ color: cor }), x, y, 0); o.rotation.set(-PI / 2, 0, a); g.add(o); }); const f = malha(folhaGeo(1), pm({ map: folha }), 0, .1, 0); f.rotation.x = -PI / 2; g.add(f);
  // caneta-tinteiro: a ponta termina o último A
  { const q = new THREE.Group(), ou = latao(), corpo = verniz('#5c1220', { roughness: .16 }), pr = verniz('#141010', { roughness: .16 });
    const pena = torno([[0, 0], [.012, .02], [.05, .2], [.13, .5], [.15, .72], [.13, .95]], metal('#f1c566', .2)); pena.scale.z = .45; q.add(pena); q.add(torno([[.11, .8], [.17, .82], [.21, 1.05], [.25, 1.9], [.25, 1.95]], pr), torno([[.25, 1.94], [.285, 1.96], [.285, 2.06], [.25, 2.08]], ou), torno([[.27, 2.06], [.33, 3.2], [.34, 4.4], [.34, 4.5]], corpo), torno([[.34, 4.48], [.375, 4.5], [.375, 4.72], [.34, 4.74]], ou), torno([[.36, 4.72], [.36, 6.8], [.3, 7.3], [.16, 7.5], [0, 7.54]], corpo));
    const cl = caixa(.1, 1.9, .06, .028, ou, 0, 6, .42, 4); q.add(cl);
    const px = (MX + (4 + .73) * T) / PW * LW - LW / 2, pz = (MY + (6 + .84) * T) / PH * LH - LH / 2; q.position.set(px, .12, pz); q.quaternion.setFromUnitVectors(V(0, 1, 0), V(.42, .5, .6).normalize()); q.scale.setScalar(.74); g.add(q); }
  { const x = xicara(); x.position.set(-2.95, 0, -4.75); x.rotation.y = 2.6; s.add(x); }
  const c = camera(W, H, 31, [0, 14.6, 7.3], [.2, 0, -.35]);
  return fotografar(s, c, { raio: 8, alvo: V(0, .3, 0), abertura: .1, foco: 16, chaves: [{ cor: 0xffdfb0, k: 3.1, pos: [-4.2, 4.2, -2.4], suave: .16 }, { cor: 0xa8c4ff, k: .3, pos: [4, 4, 3], suave: .4 }], domo: { ceu: 0xfff2e2, chao: 0x5a3418, k: .75 }, bloom: { f: .08, r: .5, l: 1 }, vinheta: .5 }, W, H, rapido);
}
