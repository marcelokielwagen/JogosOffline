// Trabuco: turnos, mira, câmera, rival, progresso e telas.
/* global THREE, EXTRA, Visual */
import { criar as criarTexturas } from './texturas.js';
import { criarCenario, NIVEL_AGUA } from './cenario.js';
import { criarEfeitos } from './efeitos.js';
import { criarMundo, criarTrabuco, caixa } from './castelo.js';
import { criarSom } from './som.js';
import { MUNICOES, OFICINA, BATALHAS, CENARIOS, MEU, preco } from './dados.js';

const $ = s => document.querySelector(s), espera = ms => new Promise(f => setTimeout(f, ms)), lim = (x, a, b) => Math.min(b, Math.max(a, x));
const movel = matchMedia('(pointer:coarse)').matches || innerWidth < 720, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CH = 'jo:trabuco:v1', J = { estado: 'menu', fase: 0, muni: 'pedra', mira: { d: 62, a: 0 }, estoque: {}, tiro: null, turno: 0, erro: 0 };
const SAL = Object.assign({ aberta: 1, estrelas: {}, moedas: 0, of: {}, som: true, musica: true, viu: false }, (() => { try { return JSON.parse(localStorage.getItem(CH)) || {}; } catch (e) { return {}; } })());
const salvar = () => { try { localStorage.setItem(CH, JSON.stringify(SAL)); } catch (e) { /* sem armazenamento: segue o jogo */ } };
const nivel = k => SAL.of[k] || 0, som = criarSom(SAL);

// ---------- motor de imagem ----------
const R = new THREE.WebGLRenderer({ canvas: $('#tela3d'), antialias: false, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping;
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .4, 1700);
const V = Visual.montar({ R, cena, cam, movel, cantos: true, brilho: { forca: .22, raio: .6, limiar: 1.6 }, grade: { vinheta: .2, cor: 1.16, contraste: 1.06, grao: .018 } });
let FOV = 50;
function tamanho() { const w = innerWidth, h = innerHeight, a = w / h; FOV = a < 1 ? 62 : 46; cam.aspect = a; cam.fov = FOV; cam.updateProjectionMatrix(); R.setSize(w, h, false); V.ajustar(w, h, Math.min(devicePixelRatio || 1, movel ? 1.5 : 1.75)); if (F) F.altura(h * R.getPixelRatio(), FOV); }

const foto = u => new Promise((ok, no) => new THREE.TextureLoader().load(u, t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; ok(t); }, undefined, no));
let T, F, C, W, T0, T1; const pontos = [], malhasTiro = {};
const progresso = (n, t) => { $('#carga i').style.width = n + '%'; $('#carga span').textContent = t; return espera(30); };

async function iniciar() {
  await progresso(8, 'Talhando as pedras…'); T = criarTexturas();
  await progresso(40, 'Semeando o campo…'); [T.grama, T.agua] = await Promise.all([foto('img/grama.webp'), foto('img/agua.webp')]); T.grama.colorSpace = THREE.SRGBColorSpace;
  F = criarEfeitos({ cena, T, movel }); C = criarCenario({ R, cena, T, movel }); C.aoRaio(d => setTimeout(() => som.tocar('trovao', null, .8 / (.6 + d * .4)), d * 1000));
  await progresso(62, 'Erguendo as muralhas…'); W = await criarMundo({ cena, T, F, movel, aoSom: (n, p, f) => som.tocar(n, p, f) });
  T0 = criarTrabuco({ cena, T }, 1); T1 = criarTrabuco({ cena, T }, -1); fazerTiros(); W.aoBater = bateu;
  const gp = new THREE.SphereGeometry(.2, 10, 8); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(gp, new THREE.MeshBasicMaterial({ color: 0xfff2cf, transparent: true, fog: false, depthWrite: false })); m.visible = false; m.renderOrder = 9; cena.add(m); pontos.push(m); }
  tamanho(); addEventListener('resize', tamanho); await progresso(84, 'Afinando o sino…');
  montar(Math.min(SAL.aberta, BATALHAS.length) - 1); camera(true); R.compile(cena, cam); await progresso(100, 'Pronto'); irMenu(); $('#carga').classList.add('some'); requestAnimationFrame(quadro);
}
function fazerTiros() {
  const pd = new THREE.MeshStandardMaterial({ map: T.pedra, normalMap: T.pedraN, roughness: .95, color: 0xb9b2a6 }), fe = new THREE.MeshStandardMaterial({ color: 0x35363a, metalness: .9, roughness: .42 }), md = new THREE.MeshStandardMaterial({ map: T.madeira, normalMap: T.madeiraN, color: 0xc98f62, roughness: .8 }), br = new THREE.MeshStandardMaterial({ color: 0x1a0d06, emissive: 0xff5a10, emissiveIntensity: 2.2, roughness: 1 });
  const rocha = e => { const g = new THREE.IcosahedronGeometry(e, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .09 * Math.sin(p.getX(i) / e * 4 + 1) * Math.sin(p.getY(i) / e * 3.3) + .05 * Math.sin(p.getZ(i) / e * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
  const grupo = (...m) => { const g = new THREE.Group(); for (const x of m) { x.castShadow = true; g.add(x); } return g; };
  const M = MUNICOES, ferro = [new THREE.Mesh(new THREE.SphereGeometry(M.ferro.raio, 24, 16), fe)];
  for (let i = 0; i < 14; i++) { const y = 1 - (i + .5) / 7, a = i * 2.4, q = Math.sqrt(1 - y * y), e = new THREE.Mesh(new THREE.ConeGeometry(.11, .26, 6), fe); e.position.set(Math.cos(a) * q, y, Math.sin(a) * q).multiplyScalar(M.ferro.raio + .08); e.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e.position.clone().normalize()); ferro.push(e); }
  const aro = y => { const a = new THREE.Mesh(new THREE.TorusGeometry(.55, .04, 6, 24), fe); a.rotation.x = Math.PI / 2; a.position.y = y; return a; };
  malhasTiro.pedra = grupo(new THREE.Mesh(rocha(M.pedra.raio), pd)); malhasTiro.ferro = grupo(...ferro);
  malhasTiro.barril = grupo(new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1.25, 18), md), new THREE.Mesh(new THREE.CylinderGeometry(.56, .56, .5, 18), md), aro(.4), aro(-.4));
  malhasTiro.trio = grupo(...[[0, .3, 0], [.3, -.2, .18], [-.3, -.2, -.12]].map(p => { const m = new THREE.Mesh(rocha(.4), pd); m.position.set(...p); return m; })); malhasTiro.seixo = grupo(new THREE.Mesh(rocha(.52), pd));
  malhasTiro.fogo = grupo(new THREE.Mesh(rocha(M.fogo.raio), br));
}
const porCarga = (tb, m) => { tb.carga.clear(); tb.carga.add(malhasTiro[m].clone()); };

// ---------- preparar a batalha ----------
function montar(i) {
  J.fase = i; const b = BATALHAS[i], c = CENARIOS[b.cen];
  if (J.cen !== b.cen) { C.usar(b.cen); J.cen = b.cen; som.ambiente(b.cen); }
  F.luz.setRGB(...c.baixo).lerp(new THREE.Color(c.luz), .5).multiplyScalar(b.cen === 'chuva' ? .55 : 1.25);
  tirarTiros(); W.limpar(c.pedra, c.telha); W.polvora = 1; W.erguer(1, b.forte, b.vida); W.erguer(0, MEU, 1.1 * (1 + nivel('cantaria') * .2)); W.preparar();
  T0.zerar(); T1.zerar(); J.muni = 'pedra'; porCarga(T0, 'pedra'); porCarga(T1, 'pedra'); J.mira = { d: 62, a: 0 }; J.turno = 0; J.erro = b.erro; J.vidas = [1, 1]; J.estoque = {};
  const cartas = Object.keys(MUNICOES).filter(k => MUNICOES[k].desde <= i + 1), esp = cartas.slice(1); for (const k of cartas) J.estoque[k] = MUNICOES[k].base; for (let n = 0; n < nivel('arsenal') && esp.length; n++) J.estoque[esp[n % esp.length]]++;
}
function comecar(i) {
  som.ligar(); montar(i); telas(null); document.body.classList.add('jogando'); $('#nomeBat').textContent = `${i + 1}. ${BATALHAS[i].nome}`; barras(); cartas(); som.tensao(false);
  J.estado = 'abertura'; J.relogio = 0; aviso(BATALHAS[i].nome, 'Derrube o sino do forte rival');
}
function vezMinha() { if (J.estado === 'fim') return; J.estado = 'mirar'; J.puxando = false; if (!J.estoque[J.muni]) J.muni = 'pedra'; porCarga(T0, J.muni); T0.zerar(); cartas(); mostrarMira(); if (!SAL.viu) $('#ajuda').hidden = false; else dica(MUNICOES[J.muni].dica); }

// ---------- mira e tiro ----------
const vel = (d, ang, dy) => { const a = ang * Math.PI / 180, k = 2 * Math.cos(a) ** 2 * (d * Math.tan(a) + dy); return Math.sqrt(W.GRAV * d * d / Math.max(1, k)); };
function vetor(d, lado, ang, dir, boca) { const v = vel(d, ang, boca), a = ang * Math.PI / 180; return new THREE.Vector3(Math.cos(a) * Math.cos(lado) * v * dir, Math.sin(a) * v, Math.cos(a) * Math.sin(lado) * v); }
function mostrarMira() {
  const on = J.estado === 'mirar', m = MUNICOES[J.muni]; if (!on) { for (const p of pontos) p.visible = false; return; }
  const v = vetor(J.mira.d, J.mira.a, m.angulo, 1, T0.boca.y), tv = (v.y + Math.sqrt(v.y * v.y + 2 * W.GRAV * T0.boca.y)) / W.GRAV, parte = Math.min(1, .62 - J.fase * .014 + nivel('luneta') * .08);
  pontos.forEach((p, i) => { const k = (i + 1) / pontos.length, t = tv * k * parte; p.visible = true; p.position.set(T0.boca.x + v.x * t, T0.boca.y + v.y * t - W.GRAV * t * t / 2, T0.boca.z + v.z * t); p.scale.setScalar(.55 + k * 1.25); p.material.opacity = .95 - k * .6; });
  T0.girar(-J.mira.a); T0.puxar(J.puxando ? (J.mira.d - 35) / 70 : 0);
}
function disparar() {
  if (J.estado !== 'mirar') return; const m = J.muni; if (J.estoque[m] !== Infinity) J.estoque[m]--; SAL.viu = true; salvar(); $('#ajuda').hidden = true; J.estado = 'lance'; mostrarMira(); cartas(); som.tocar('disparo', T0.g.position); dica(m === 'barril' ? 'Toque para explodir no ar' : m === 'trio' ? 'Toque para abrir em três' : '');
  const v = vetor(J.mira.d, J.mira.a, MUNICOES[m].angulo, 1, T0.boca.y); T0.soltar(() => { J.estado = 'voo'; J.quem = 0; W.golpe = 1 + nivel('contrapeso') * .12; W.polvora = 1 + nivel('polvora') * .1; J.tiro = lancar(T0.boca, v, m); });
}
function lancar(p, v, m, o) { const d = o || MUNICOES[m], t = W.atirar(p, v, { tipo: m, raio: d.raio, dens: d.dens }); t.malha = malhasTiro[o ? 'seixo' : m].clone(); t.malha.position.copy(p); cena.add(t.malha); J.relogio = 0; return t; }
function tirarTiros() { for (const t of [...W.tiros]) { if (t.malha) t.malha.removeFromParent(); W.removerTiro(t); } J.tiro = null; som.assobio(null); }
function especial() {      // toque durante o voo
  const t = J.tiro; if (J.estado !== 'voo' || J.quem || !t || t.bateu || t.usou || t.idade < .35) return; t.usou = true;
  if (t.o.tipo === 'barril') estourar(t);
  if (t.o.tipo === 'trio') { const v = t.v.clone(), p = t.p.clone(); apagar(t); F.poeira(p, 6, .7); som.tocar('pedra', p, .7); [-1, 0, 1].forEach(k => { const n = lancar({ x: p.x, y: p.y + Math.abs(k) * .3, z: p.z + k * 1.1 }, { x: v.x * (1 + k * .03), y: v.y + (k ? 0 : 1.2), z: v.z + k * 2.6 }, 'seixo', { raio: .52, dens: 11 }); n.usou = true; if (!k) J.tiro = n; }); }
}
function apagar(t) { if (t.malha) t.malha.removeFromParent(); W.removerTiro(t); if (J.tiro === t) { J.ultimo = t.p.clone(); J.tiro = null; } }
function estourar(t) { const p = t.p.clone(); J.tocou = true; apagar(t); W.explodir(p, 5.4, 14, 17); J.relogio = 0; }
const pend = [];
function bateu(t, dv) {
  J.tocou = true; if (t === J.tiro) { som.assobio(null); J.relogio = 0; } const f = Math.min(1, dv / 24); som.tocar('baque', t.p, .5 + f * .6); F.poeira(t.p, 9, 1 + f * .4); F.tremor = Math.min(1.2, F.tremor + f * .45);
  if (t.o.tipo === 'barril') pend.push(() => estourar(t));
  if (t.o.tipo === 'fogo') { F.faisca(t.p, 22); F.clarao(t.p, 380); W.incendiar(t.p, 3.7, 6); pend.push(() => apagar(t)); }
}

// ---------- vez do rival ----------
function vezRival() {
  if (J.estado === 'fim') return; J.estado = 'rival'; J.relogio = 0; J.turno++; dica('O rival está mirando…'); const b = BATALHAS[J.fase], m = J.turno < 2 ? 'pedra' : b.tiros[Math.random() * b.tiros.length | 0]; porCarga(T1, m);
  const s = W.sinos[0].p, alvos = W.blocos.filter(x => x.lado === 0 && x.o.y < 6.5 && x.p.distanceTo(x.o) < 1), a = Math.random() < .08 + J.fase * .022 || !alvos.length ? s : alvos[Math.random() * alvos.length | 0].p, e = () => (Math.random() + Math.random() + Math.random() - 1.5) * J.erro * 1.9;
  const x = a.x + e(), z = a.z + e() * .7, y = Math.max(0, a.y - 1); J.erro = Math.max(b.erro * .5, J.erro * .93);
  const dx = T1.boca.x - x, dz = z - T1.boca.z, d = Math.hypot(dx, dz), lado = Math.atan2(dz, dx), v = vetor(d, lado, MUNICOES[m].angulo, -1, T1.boca.y - y); T1.girar(lado);
  setTimeout(() => { if (J.estado !== 'rival') return; som.tocar('disparo', T1.g.position); J.estado = 'lanceR'; T1.soltar(() => { if (J.estado !== 'lanceR') return; J.estado = 'voo'; J.quem = 1; W.golpe = .5 + J.fase * .03; W.polvora = .72 + J.fase * .015; J.tiro = lancar(T1.boca, v, m); dica(''); }); }, 1500);
}

function barras() { for (const l of [0, 1]) { const k = W.inteiro(l); J.vidas[l] = k; const e = $(l ? '#vRival' : '#vMeu'); e.style.transform = `scaleX(${k})`; e.parentElement.setAttribute('aria-valuenow', Math.round(k * 100)); e.classList.toggle('mal', k < .4); } som.tensao(Math.min(...J.vidas) < .5); }
function acabou(ganhou) {
  J.estado = 'fim'; J.ganhou = ganhou; J.relogio = 0; dica(''); som.assobio(null); if (!calmo) W.lento = .35; const s = W.sinos[ganhou ? 1 : 0]; som.tocar('sino', s.p, 1); setTimeout(() => som.tocar('sino', s.p, .7), 1300);
  aviso(ganhou ? 'O sino caiu!' : 'Seu sino caiu', ''); setTimeout(() => { W.lento = 1; }, 1900);
  setTimeout(() => {
    if (J.estado !== 'fim') return; const est = ganhou ? J.vidas[0] > .7 ? 3 : J.vidas[0] > .4 ? 2 : 1 : 0, novo = ganhou && !SAL.estrelas[J.fase], premio = ganhou ? Math.round((90 + J.fase * 35) * (novo ? 1 : .4)) + est * 20 : 30;
    SAL.moedas += premio; if (ganhou) { SAL.estrelas[J.fase] = Math.max(est, SAL.estrelas[J.fase] || 0); SAL.aberta = Math.max(SAL.aberta, Math.min(BATALHAS.length, J.fase + 2)); } salvar();
    som.tocar(ganhou ? 'vitoria' : 'derrota'); $('#fimTit').textContent = ganhou ? 'Vitória' : 'Derrota'; $('#fimEst').innerHTML = ganhou ? [1, 2, 3].map(n => `<i class="${n <= est ? 'on' : ''}">★</i>`).join('') : ''; $('#fimEst').setAttribute('aria-label', est + ' de 3 estrelas');
    $('#fimTxt').textContent = ganhou ? (J.fase === BATALHAS.length - 1 ? 'Todos os fortes caíram. O vale é seu.' : est === 3 ? 'Seu forte quase não sentiu.' : 'Seu forte aguentou o cerco.') : 'Melhore o forte na oficina e tente de novo.'; $('#fimMoe').textContent = '+' + premio;
    $('#bProx').hidden = !ganhou || J.fase >= BATALHAS.length - 1; telas('#fim'); (ganhou && !$('#bProx').hidden ? $('#bProx') : $('#bDeNovo')).focus();
  }, calmo ? 1800 : 3600);
}

// ---------- câmera ----------
const cp = new THREE.Vector3(-60, 20, 30), cl = new THREE.Vector3(), dp = new THREE.Vector3(), dl = new THREE.Vector3(), foco = { x: 44, z: 0 };
function camera(ja, dt = .016) {
  const a = cam.aspect, pe = a < 1 ? 1 : 0, t = performance.now() * .001; let k = 2.4; const e = J.estado;
  if (e === 'menu') { const g = calmo ? .5 : .5 + Math.sin(t * .07) * .5; dp.set(44 - Math.cos(g) * (34 + pe * 20), 9 + pe * 5, Math.sin(g) * (34 + pe * 20)); dl.set(43, pe ? 5 : 7, 0); k = 1.2; foco.x = 44; foco.z = 0; }
  else if (e === 'abertura') { const q = lim(J.relogio / 3, 0, 1); dp.set(18 - q * 30, 8 + q * 5, 26 - q * 12); dl.set(44, 7, 0); k = 1.6; foco.x = 44; }
  else if (e === 'mirar' || e === 'lance') { const m = J.mira.a; dp.set(-50, 12.5 + pe * 1.5, -m * 18); dl.set(20, 4.6 - pe * .6, m * 44); k = 3; foco.x = e === 'lance' ? 0 : -18; foco.z = 0; if (e === 'mirar') foco.x = 30; }
  else if (e === 'rival' || e === 'lanceR') { dp.set(6 - pe * 6, 9, 34 + pe * 4); dl.set(31, 5, 13); k = 2; foco.x = 36; foco.z = 8; }
  else if (e === 'voo' || e === 'assenta') {
    const s = J.quem ? -1 : 1, p = J.tiro && !J.tiro.bateu ? J.tiro.p : null, cx = J.quem ? -58 : 44;
    if (p) { const perto = lim(1 - Math.abs(cx - p.x) / 45, 0, 1); dp.set(p.x - s * (13 + perto * 12), Math.max(6, p.y * .8 + 4.5), p.z * .6 + 7 + perto * 15); dl.set(p.x + s * (9 + perto * 4), p.y * (1 - perto * .45) + perto * 2.5, p.z * .7); k = 4.5; }
    else { const g = .85 + J.relogio * .05; dp.set(cx - s * Math.cos(g) * (29 + pe * 15), 11 + pe * 4, Math.sin(g) * (29 + pe * 15)); dl.set(cx, 5, 0); k = 2.2; } foco.x += ((p ? p.x + s * 12 : cx) - foco.x) * (ja ? 1 : .1); foco.z = 0;
  } else if (e === 'fim') { const s = W.sinos[J.ganhou ? 1 : 0].p, g = .9 + J.relogio * .12, d = 19 + pe * 11; dp.set(s.x + (J.ganhou ? -1 : 1) * Math.cos(g) * d, Math.max(5, s.y + 4), s.z + Math.sin(g) * d); dl.set(s.x, s.y * .7 + 1, s.z); k = 2; foco.x = s.x; }
  const fv = FOV * (e === 'mirar' || e === 'lance' ? pe ? .84 : .76 : 1); if (Math.abs(fv - cam.fov) > .02) { cam.fov += (fv - cam.fov) * (ja ? 1 : Math.min(1, dt * 3)); cam.updateProjectionMatrix(); }
  const q = ja ? 1 : 1 - Math.exp(-k * dt); cp.lerp(dp, q); cl.lerp(dl, q); cam.position.copy(cp); cam.lookAt(cl);
  if (F.tremor > .01 && !calmo) { const f = F.tremor * .016; cam.rotation.x += Math.sin(t * 61) * f; cam.rotation.y += Math.sin(t * 47 + 1) * f; cam.rotation.z += Math.sin(t * 53 + 2) * f * .6; }
  C.focar(Math.round(foco.x / 2) * 2, Math.round(foco.z / 2) * 2); som.ouvir(cam.position, cl.x > cp.x ? 1 : -1);
}

// ---------- laço ----------
let ult = 0, pausa = false, medir = 0;
function quadro(t) { requestAnimationFrame(quadro); const dt = lim((t - ult) / 1000, 0, .05); ult = t; if (pausa || document.hidden) return; passo(dt); V.render(); }
function passo(dt) {
  J.relogio = (J.relogio || 0) + dt; W.passo(dt); while (pend.length) pend.shift()(); T0.passo(dt); T1.passo(dt); F.passo(dt * (W.lento < 1 ? .5 : 1)); C.passo(dt, cam);
  for (const s of [...W.tiros]) {
    s.malha.position.copy(s.p); s.malha.quaternion.copy(s.q); if (!s.bateu) { s.ra = (s.ra || 0) + dt; if (s.ra > .035) { s.ra = 0; F.rastro(s.p, s.o.tipo); } }
    if (s.p.y < NIVEL_AGUA - .3 && Math.abs(s.p.x) < 24) { F.respingo({ x: s.p.x, y: NIVEL_AGUA, z: s.p.z }, 26); som.tocar('agua', s.p); if (s === J.tiro) J.relogio = 0; apagar(s); }
    else if (s.p.y < -14 || Math.abs(s.p.x) > 125 || s.idade > 14 || s.depois > 7) apagar(s);
  }
  if (J.tiro && !J.tiro.bateu) som.assobio(J.tiro.p, J.tiro.v.length()); else som.assobio(null);
  const e = J.estado;
  if (e === 'abertura' && J.relogio > 3) vezMinha();
  if (e === 'voo' || e === 'assenta') {
    if ((medir += dt) > .25) { medir = 0; barras(); if (J.vidas[1] <= 0) return acabou(true); if (J.vidas[0] <= 0) return acabou(false); }
    const solto = W.tiros.some(s => !s.bateu); if (!solto && J.relogio > 1.6 && ((!W.agitado() && !W.ardendo()) || J.relogio > 8)) { const era = J.quem; for (const s of [...W.tiros]) apagar(s); J.tiro = null; barras(); if (era) vezMinha(); else vezRival(); }
  }
  camera(false, dt);
}

// ---------- telas ----------
function telas(id) { for (const t of document.querySelectorAll('.tela')) t.hidden = '#' + t.id !== id; }
let tAviso; function aviso(a, b) { const e = $('#aviso'); e.innerHTML = ''; const h = document.createElement('b'), p = document.createElement('span'); h.textContent = a; p.textContent = b; e.append(h, p); e.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => e.classList.remove('on'), 2600); }
const dica = t => { $('#dica').textContent = t; $('#dica').classList.toggle('on', !!t); };
const ICONES = {
  pedra: '<path d="M8 27 5 18l6-10 11-3 9 6 3 11-7 8-12 2z"/><path d="m11 8 5 9-4 10m4-10 15-5" class="l"/>',
  ferro: '<circle cx="20" cy="20" r="10"/><path d="M20 3v7m0 20v7M3 20h7m20 0h7M8 8l5 5m14 14 5 5M32 8l-5 5M13 27l-5 5" class="t"/>',
  barril: '<path d="M11 5h18q6 15 0 30H11Q5 20 11 5z"/><path d="M9 12h22M9 28h22M20 5v30" class="l"/>',
  trio: '<circle cx="20" cy="11" r="7"/><circle cx="11" cy="27" r="7"/><circle cx="29" cy="27" r="7"/>',
  fogo: '<path d="M20 3c2 8 12 11 12 22a12 12 0 0 1-24 0c0-6 4-8 5-13 3 2 4 4 4 7 3-4 4-9 3-16z"/>'
};
function cartas() {
  const c = $('#cartas'); c.innerHTML = ''; for (const k in J.estoque) { const n = J.estoque[k], b = document.createElement('button'); b.className = 'carta'; b.disabled = !n || J.estado !== 'mirar'; b.setAttribute('aria-pressed', k === J.muni); b.setAttribute('aria-label', `${MUNICOES[k].nome}, ${n === Infinity ? 'sem limite' : n + ' restantes'}`);
    b.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${ICONES[k]}</svg><span>${MUNICOES[k].nome}</span><em>${n === Infinity ? '∞' : n}</em>`; b.onclick = () => { if (J.estado !== 'mirar') return; J.muni = k; porCarga(T0, k); som.tocar('toque'); cartas(); mostrarMira(); dica(MUNICOES[k].dica); }; c.append(b); }
}
function irMenu() { document.body.classList.remove('jogando'); J.estado = 'menu'; dica(''); $('#ajuda').hidden = true; mostrarMira(); tirarTiros(); som.tensao(false); pausa = false; telas('#menu'); lista(); $('#moedas').textContent = SAL.moedas; }
function lista() {
  const o = $('#lista'); o.innerHTML = ''; BATALHAS.forEach((b, i) => { const ab = i < SAL.aberta, e = document.createElement('button'); e.className = 'bat ' + b.cen; e.disabled = !ab; const n = SAL.estrelas[i] || 0; e.innerHTML = `<b>${i + 1}</b><span>${ab ? b.nome : 'Fechada'}<small>${ab ? CENARIOS[b.cen].nome : 'Vença a anterior'}</small></span><i aria-label="${n} de 3 estrelas">${'★'.repeat(n)}<u>${'★'.repeat(3 - n)}</u></i>`; e.onclick = () => comecar(i); o.append(e); });
  const at = o.children[SAL.aberta - 1]; if (at) at.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function oficina() {
  $('#moedas2').textContent = SAL.moedas; const o = $('#melhorias'); o.innerHTML = ''; for (const k in OFICINA) { const n = nivel(k), p = preco(n), e = document.createElement('div'); e.className = 'melh'; e.innerHTML = `<div><b>${OFICINA[k].nome}</b><small>${OFICINA[k].dica}</small><i aria-label="nível ${n} de 5">${'<s class="on"></s>'.repeat(n)}${'<s></s>'.repeat(5 - n)}</i></div>`; const b = document.createElement('button'); b.className = 'bt'; b.textContent = n >= 5 ? 'Completo' : p + ' moedas'; b.disabled = n >= 5 || SAL.moedas < p; b.onclick = () => { SAL.moedas -= p; SAL.of[k] = n + 1; salvar(); som.tocar('moeda'); oficina(); }; e.append(b); o.append(e); }
}
const pausar = v => { if (v && !document.body.classList.contains('jogando')) return; pausa = v; telas(v ? '#pausa' : null); if (v) { som.assobio(null); $('#bSeguir').focus(); } };
$('#bJogar').onclick = () => comecar(SAL.aberta - 1); $('#bOficina').onclick = $('#bOficina2').onclick = () => { som.ligar(); document.body.classList.remove('jogando'); J.estado = 'menu'; oficina(); telas('#oficina'); }; $('#bVoltaOf').onclick = irMenu;
$('#bProx').onclick = () => comecar(J.fase + 1); $('#bDeNovo').onclick = () => comecar(J.fase); $('#bMapa').onclick = irMenu; $('#bPausa').onclick = () => pausar(true); $('#bSeguir').onclick = () => pausar(false); $('#bReinicia').onclick = () => { pausa = false; comecar(J.fase); }; $('#bSair').onclick = irMenu;
for (const [id, k, n] of [['.bSom', 'som', 'Som'], ['.bMus', 'musica', 'Música']]) for (const b of document.querySelectorAll(id)) { const pinta = () => { for (const x of document.querySelectorAll(id)) { x.textContent = `${n}: ${SAL[k] ? 'ligado' : 'desligado'}`.replace('Música: ligado', 'Música: ligada').replace('Música: desligado', 'Música: desligada'); x.setAttribute('aria-pressed', SAL[k]); } }; b.onclick = () => { som.ligar(); SAL[k] = !SAL[k]; salvar(); som.volumes(); pinta(); }; pinta(); }

// dedo ou mouse: arrastar para trás puxa o braço; soltar dispara
const tl = $('#tela3d'); let ini = null, uRange = 0;
tl.addEventListener('pointerdown', e => { som.ligar(); if (J.estado === 'voo') return especial(); if (J.estado !== 'mirar' || ini) return; ini = { id: e.pointerId, x: e.clientX, y: e.clientY, d: J.mira.d, a: J.mira.a, foi: false }; tl.setPointerCapture(e.pointerId); });
tl.addEventListener('pointermove', e => {
  if (!ini || e.pointerId !== ini.id || J.estado !== 'mirar') return; const dx = e.clientX - ini.x, dy = e.clientY - ini.y; if (!ini.foi && Math.hypot(dx, dy) < 9) return; ini.foi = true; J.puxando = true; const b = Math.min(innerHeight, 900);
  J.mira.d = lim(ini.d + dy / b * 95, 35, 105); J.mira.a = lim(ini.a - dx / Math.min(innerWidth, 900) * .42, -.3, .3); mostrarMira(); if (Math.abs(J.mira.d - uRange) > 4) { uRange = J.mira.d; som.tocar('ranger', T0.g.position, .8); }
});
const solta = (e, cancela) => { if (!ini || e.pointerId !== ini.id) return; const i = ini; ini = null; J.puxando = false; if (!i.foi) return; if (cancela) { J.mira = { d: i.d, a: i.a }; mostrarMira(); } else disparar(); };
tl.addEventListener('pointerup', e => solta(e)); tl.addEventListener('pointercancel', e => solta(e, true)); tl.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (ini) { J.mira = { d: ini.d, a: ini.a }; ini = null; J.puxando = false; mostrarMira(); } else if (document.body.classList.contains('jogando') && J.estado !== 'fim') pausar(!pausa); return; }
  if (pausa || !document.body.classList.contains('jogando') || e.target.closest('button')) return; const q = e.shiftKey ? 3 : 1;
  if (J.estado === 'voo' && e.code === 'Space') { e.preventDefault(); return especial(); } if (J.estado !== 'mirar') return;
  const f = { ArrowUp: () => J.mira.d += q * .7, ArrowDown: () => J.mira.d -= q * .7, ArrowLeft: () => J.mira.a -= q * .006, ArrowRight: () => J.mira.a += q * .006, Space: disparar }[e.code]; if (!f) return; e.preventDefault(); f(); J.mira.d = lim(J.mira.d, 35, 105); J.mira.a = lim(J.mira.a, -.3, .3); mostrarMira();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { som.pausar(); if (document.body.classList.contains('jogando') && J.estado !== 'fim') pausar(true); } else som.ligar(); });
window.__trabuco = { J, SAL, get W() { return W; }, cam, V, R, comecar, disparar, passo, montar, especial, pausar: v => { pausa = v; }, quadro: () => { camera(true); V.render(); } };
iniciar().catch(e => { console.error(e); $('#carga span').textContent = 'Não consegui abrir o jogo neste aparelho.'; });
