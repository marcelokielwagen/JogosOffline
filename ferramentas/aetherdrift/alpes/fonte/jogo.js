/* =====================================================================
   JOGO — desenho 3D, câmera, controles, telas e laço principal.
   O passeio começa na rampa, no alto do paredão: correr, decolar, voar e,
   quando der vontade, pousar no prado.
   ===================================================================== */
const $ = s => document.querySelector(s), tela = $('#tela'); let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: false, powerPreference: 'high-performance' }); } catch (e) { $('#semgl').hidden = false; $('#abertura').hidden = true; return; }
const PX = ehToque ? 1.5 : 1.75, SOMBRA = ehToque ? 1024 : 2048;
renderer.setPixelRatio(Math.min(devicePixelRatio, PX)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.debug.checkShaderErrors = /[?&]teste/.test(location.search);

const t0 = performance.now(), medir = {}; const marca = n => { medir[n] = Math.round(performance.now() - t0); };
await Promise.all([carregarFotos(), carregarParedao()]); marca('fotos');
const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 1, 15000), raiz = new THREE.Group(); cena.add(raiz); raiz.matrixAutoUpdate = false;
const V = Visual.montar({ R: renderer, cena, cam: camera, movel: ehToque, pr: Math.min(devicePixelRatio, PX), cantos: false, suaviza: ehToque ? 2 : 4, brilho: { forca: .16, raio: .6, limiar: 1.3 }, grade: { vinheta: .10, cor: 1.16, contraste: 1.06, tinta: [1.0, 1, 1.0], grao: .007 } });
const hemi = new THREE.HemisphereLight('#b4cdec', '#87895f', 2.25); cena.add(hemi);
const solDir = U.uSolD.value, sol = new THREE.DirectionalLight('#fff0da', 4.3); sol.castShadow = true; sol.shadow.mapSize.set(SOMBRA, SOMBRA); Object.assign(sol.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 1500 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.6; cena.add(sol, sol.target);
const ceu = criarCeu(); cena.add(ceu); U.uQueda.value.set(QUEDA.x, QUEDA.y, QUEDA.z, QUEDA.yTopo);
let passoCarga = 0; const respira = () => new Promise(r => { const p = $('#veu p'); if (p) p.textContent = `Preparando o vale… ${Math.min(99, ++passoCarga * 13)}%`; const s = () => setTimeout(r, 0); let f = false; const u = () => { if (!f) { f = true; s(); } }; requestAnimationFrame(u); setTimeout(u, 80); });
pintarTracado(); const mat = materialVale(); malhaVale(raiz, solDir, mat); prepararPontes(); marca('vale'); await respira();
publicarLuz(solDir); marca('luz'); await respira();
macico(raiz, mat, solDir, { x: -260, z: -6100, larg: 6800, alt: 2700, base: 60, sem: 31 });
macico(raiz, mat, solDir, { x: 900, z: 7200, larg: 7600, alt: 1500, base: -120, sem: 77 }); marca('macico'); await respira();
/*AGUA*/ criarAguas(raiz); criarPedras(raiz); criarQueda(raiz); marca('agua'); await respira(); const nArv = plantarVale(raiz); marca('mata'); await respira(); const nuvens = criarNuvens(raiz); marca('nuvens'); const vila = criarVila(raiz); marca('vila'); await respira(); const capim = criarCapim(raiz); marca('capim'); await respira(); const bichos = criarBichos(raiz), gente = criarGente(raiz, bichos); marca('vida'); const aguias = criarAguias(raiz), biruta = criarBiruta(raiz);

const gotas = criarGotas(V), camG = {}; let molhado = 0;
const mundo = {
  piso: (x, z, y) => { const h = piso(x, z, y); return y === undefined ? h : sobreObstaculos(x, z, y, h); }, folga: folgaParede,
  encosta(p) { const F = folgaParede(p.x, p.y, p.z), sol = F.s > 0 ? 1 : 0.6; return F.d < 90 ? (1 - F.d / 90) * 1.6 * sol : 0; },   // o vento sobe junto do paredão
  borda(p) { const u = Math.abs(p.x - VX(p.z)), f = Math.max(suave(VALE.voaFim - 150, VALE.voaFim, p.z), suave(VALE.voaIni + 150, VALE.voaIni, p.z), suave(820, 1000, u)), z = lim(p.z, VALE.voaIni + 500, VALE.voaFim - 500); return { f, x: VX(z), z }; },
};
const plan = new Planador(cena); let modoTela = 'abertura', tempo = 0, visao = 0, tDetalhe = 0;
const estado = { piloto: false, k: 0, idade: 0, lugar: null, tLugar: 0, dicaTermica: false, dicaPouso: false, dicaVoo: false, voltando: false };
const INICIO = { x: VX(980) - 330, z: 980, y: 470, yaw: -0.42 };
function comecarVoo() { plan.pousar(INICIO.x, INICIO.y, INICIO.z, INICIO.yaw); plan.estado = 'voando'; plan.v = 13; plan.infla = 1; plan.vel.set(0, 0, -13); camPos.set(0, 0, 0); estado.k = 0; fora = 1; }
function irParaRampa() { alternarPiloto(false); plan.subirNaRampa(mundo); estado.idade = 0; estado.voltando = false; estado.dicaVoo = false; estado.lugar = null; fora = 1; camPos.set(0, 0, 0); orbYaw = orbPitch = 0; filaAviso.length = 0; avisoAte = 0; aviso(ehToque ? 'Sem pressa. Quando quiser, <b>segure o botão correr</b>.' : 'Sem pressa. Quando quiser, segure <b>Espaço</b> para correr.', 6); }
function comVeu(f) { $('#veu').classList.add('on'); setTimeout(() => { f(); $('#veu').classList.remove('on'); }, 420); }
plan.aoSaltar = () => { filaAviso.length = 0; avisoAte = 0; };
plan.aoPousar = () => { alternarPiloto(false); aviso('Você chegou. Fique o quanto quiser.', 5); };
// ---------- pousar: procura à frente um pedaço de prado plano e sem árvores ----------
function procurarLugar() {
  const P = plan.pos, h = P.y - piso(P.x, P.z, P.y); if (plan.estado !== 'voando' || plan.lev < 1 || h > 95 || Math.abs(P.x - VX(P.z)) > perfil(P.x >= VX(P.z) ? 1 : -1, P.z).pU - 25) return null;
  for (let d = Math.max(45, h * 2.9 + 12); d < h * 4.5 + 190; d += 14) for (const g of [0, 0.18, -0.18, 0.4, -0.4, 0.7, -0.7]) {
    const a = plan.yaw + g, ux = -Math.sin(a), uz = -Math.cos(a), x = P.x + ux * d, z = P.z + uz * d; if (!pousavel(x, z)) continue; let livre = true; for (let k = -28; k <= 50 && livre; k += 2) { const a = x - ux * k, b = z - uz * k, q = piso(a, b); livre = pousavel(a, b) && sobreObstaculos(a, b, q + 2, q) < q + 0.5; } if (livre) { const y1 = piso(x, z); for (let q = 12; q < d - 22 && livre; q += 6) livre = piso(P.x + ux * q, P.z + uz * q) + 2.5 < mix(P.y, y1 + 2, q / (d - 18)); } if (livre && piso(x + ux * 45, z + uz * 45) - piso(x, z) < -3) livre = false; if (livre) return { x, z };
  }
  return null;
}
function pousar() { const l = procurarLugar() || estado.lugar; if (!l || plan.estado !== 'voando') return; alternarPiloto(false); plan.tocarChao(l); estado.lugar = null; filaAviso.length = 0; avisoAte = 0; }

// ---------- avisos e painel ----------
const filaAviso = []; let avisoAte = 0;
function aviso(t, s = 3.5) { filaAviso.push([t, s]); }
function tocarAvisos() { if (tempo < avisoAte) return; const el = $('#aviso'); if (!filaAviso.length) { el.classList.remove('on'); return; } const [t, s] = filaAviso.shift(); el.innerHTML = t; el.classList.add('on'); avisoAte = tempo + s; }
let tPainel = 0; const painel = dt => { if ((tPainel -= dt) > 0) return; tPainel = 0.2; $('#painelVoo').innerHTML = `<b>${altitude(plan.pos.y)}</b> m <i>·</i> <b>${Math.round(plan.v * 3.6)}</b> km/h`; };

// ---------- câmera ----------
let fora = 1, camOrb = 0; const qF = new THREE.Quaternion(), pF = new THREE.Vector3(); let camDist = 17, arrasto = null, orbYaw = 0, orbPitch = 0, ultArrasto = -9; const alvoCam = new THREE.Vector3(), camPos = new THREE.Vector3(), tmpV = new THREE.Vector3();
function atualizarCamera(dt) {
  if (modoTela !== 'jogo') {   // abertura: deriva lenta pelo vale, olhando para o maciço
    camOrb += dt * 0.02; const z = 760 - 260 * Math.sin(camOrb), x = VX(z) - 60 + 50 * Math.sin(camOrb * 1.7); camera.position.set(x, 150 + 30 * Math.sin(camOrb * 1.3), z); alvoCam.set(VX(z - 900) + 90, 190, z - 900); camera.lookAt(alvoCam); camera.near = 1; camera.fov = camera.aspect < 1 ? 74 : 56; camera.updateProjectionMatrix(); return;
  }
  // fora = 0 nos olhos do piloto · 1 atrás dele. Na rampa: mostra a cena, entra nos olhos; quando os pés soltam o chão, sai para fora numa tomada só
  const naRampaAgora = plan.estado === 'rampa'; if (naRampaAgora) estado.idade += dt;
  const alvoFora = visao === 1 ? 0 : naRampaAgora ? (estado.idade < 4.2 && plan.v < 0.5 ? 1 : plan.infla > 0.72 ? 1 : 0) : 1, dur = naRampaAgora && alvoFora === 0 ? (plan.v > 0.3 ? 1.6 : 2.6) : 3.4;
  fora = alvoFora > fora ? Math.min(alvoFora, fora + dt / (visao === 0 && !naRampaAgora && !plan.decolou ? 0.7 : dur)) : Math.max(alvoFora, fora - dt / (visao === 1 ? 0.7 : dur)); const k = fora * fora * (3 - 2 * fora);
  plan.primeira = fora < 0.12; const perto = fora < 0.9 ? 0.15 : 1; if (camera.near !== perto) camera.near = perto;
  if (tempo - ultArrasto > 1.8 && !arrasto) { orbYaw *= Math.exp(-dt * 1.4); orbPitch *= Math.exp(-dt * 1.4); }
  if (k < 1) {   // olhos: a cabeça sobe e desce com os passos e respira parada
    const anda = plan.senta < 1 ? plan.forca : 0, ar = plan.estado === 'voando' ? plan.lev : plan.estado === 'pousando' ? 1 - suave(6, 1, plan.folgaChao) : 0;
    pF.set(Math.sin(plan.fase) * 0.035 * anda, 0.74 + (Math.abs(Math.cos(plan.fase)) - 0.6) * 0.085 * anda + Math.sin(tempo * 1.5) * 0.006, mix(-0.04, 0.02, ar)).applyMatrix4(plan.corpo.matrixWorld);
    camera.rotation.set(mix(-0.12, camera.aspect < 1 ? -0.2 : -0.24, ar) + Math.sin(plan.fase * 2) * 0.008 * anda + plan.pitch * 0.35 * ar - orbPitch * 1.3, plan.yaw + orbYaw + plan.taxaYaw * 0.3 * ar, (plan.roll * 0.45 + plan.pendZ * 0.4) * ar + Math.sin(plan.fase) * 0.009 * anda, 'YXZ'); qF.copy(camera.quaternion);
  }
  if (k > 0) {
    const solo = plan.estado === 'rampa' || plan.estado === 'pousado' ? 1 : plan.estado === 'pousando' ? suave(14, 2, plan.folgaChao) : 1 - plan.lev, giro = plan.estado === 'pousado' || naRampaAgora && plan.v < 0.5 ? 0.5 : 0; volta += (giro - volta) * Math.min(1, dt * 0.35);
    const dist = camDist * (innerWidth < innerHeight ? 1.5 : 1) * mix(1, 0.82, solo), y = plan.yaw + orbYaw + volta, el = 0.17 + orbPitch;
    tmpV.set(plan.pos.x + Math.sin(y) * dist * Math.cos(el), plan.pos.y + dist * Math.sin(el) + mix(3.2, 0.6, solo), plan.pos.z + Math.cos(y) * dist * Math.cos(el));
    const chao = piso(tmpV.x, tmpV.z, tmpV.y) + 1.8; if (tmpV.y < chao) tmpV.y = chao; const F = folgaParede(tmpV.x, tmpV.y, tmpV.z); if (F.d < 4) tmpV.x -= F.s * (4 - F.d);
    if (camPos.lengthSq() < 1) camPos.copy(tmpV); else camPos.lerp(tmpV, 1 - Math.exp(-dt * 3.4)); camera.position.copy(camPos);
    const f = plan.frente; alvoCam.set(plan.pos.x + f.x * 10, plan.pos.y + f.y * 6 + mix(2.6, 1.8, solo), plan.pos.z + f.z * 10); camera.lookAt(alvoCam); camera.rotateZ(plan.roll * 0.2 * (1 - solo));
  } else camPos.copy(pF);
  if (k < 1) { camera.position.lerp(pF, 1 - k); if (k === 0) camera.position.copy(pF); camera.quaternion.slerp(qF, 1 - k); }
  camera.fov += (mix(camera.aspect < 1 ? 84 : 76, 60 + suave(16, 27, plan.v) * 9, k) - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix();
}
let volta = 0;

// ---------- controles ----------
const teclas = new Set(); let joy = null, soproToque = false;
addEventListener('keydown', e => { const k = e.key.toLowerCase(); teclas.add(k); if (modoTela !== 'jogo') { if ((k === ' ' || k === 'enter') && document.activeElement !== $('#bComecar')) { entrar(); e.preventDefault(); } return; } if (k === ' ' || k.startsWith('arrow')) e.preventDefault(); if (e.repeat) return; if (k === 'v') alternarPiloto(); if (k === 'c') trocarVisao(); if (k === 'n') { trocarMusica(); aviso(Som.musica ? 'Música ligada' : 'Música desligada', 2); } if (k === 'p') pousar(); if ((k === ' ' || k === 'enter') && plan.estado === 'pousado' && !estado.voltando) { estado.voltando = true; comVeu(irParaRampa); } if (k === 'm') { Som.alternarMudo(); sincronizarSom(); } });
addEventListener('keyup', e => teclas.delete(e.key.toLowerCase())); addEventListener('blur', () => { teclas.clear(); soproToque = false; acomodarJoy(); });
const tecla = (...ks) => ks.some(k => teclas.has(k));
function lerEntrada() { let x = 0, y = 0; if (tecla('a', 'arrowleft')) x--; if (tecla('d', 'arrowright')) x++; if (tecla('w', 'arrowup')) y++; if (tecla('s', 'arrowdown')) y--; if (joy) { x += joy.x; y += joy.y; } return { x: lim(x, -1, 1), y: lim(y, -1, 1), sopro: tecla(' ') || soproToque }; }
tela.addEventListener('pointerdown', e => { if (modoTela !== 'jogo') return; arrasto = { x: e.clientX, y: e.clientY, id: e.pointerId }; tela.setPointerCapture(e.pointerId); });
tela.addEventListener('pointermove', e => { if (!arrasto || e.pointerId !== arrasto.id) return; orbYaw -= (e.clientX - arrasto.x) * 0.006; orbPitch = lim(orbPitch + (e.clientY - arrasto.y) * 0.004, -0.3, 0.9); arrasto.x = e.clientX; arrasto.y = e.clientY; ultArrasto = tempo; });
const soltar = e => { if (arrasto && e.pointerId === arrasto.id) { arrasto = null; ultArrasto = tempo; } }; tela.addEventListener('pointerup', soltar); tela.addEventListener('pointercancel', soltar);
tela.addEventListener('wheel', e => { camDist = lim(camDist + Math.sign(e.deltaY) * 2, 9, 40); e.preventDefault(); }, { passive: false });
const joyEl = $('#joy'), joyBase = $('#joyBase'), joyPino = $('#joyPino');
joyEl.addEventListener('pointerdown', e => { if (joy) return; joy = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x: 0, y: 0 }; joyEl.setPointerCapture(e.pointerId); const r = joyEl.getBoundingClientRect(); joyBase.style.left = (e.clientX - r.left - 60) + 'px'; joyBase.style.top = (e.clientY - r.top - 60) + 'px'; joyBase.style.bottom = 'auto'; joyBase.style.opacity = 1; });
joyEl.addEventListener('pointermove', e => { if (!joy || e.pointerId !== joy.id) return; let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy; const d = Math.hypot(dx, dy), m = 50; if (d > m) { dx *= m / d; dy *= m / d; } joy.x = dx / m; joy.y = -dy / m; joyPino.style.transform = `translate(${dx}px, ${dy}px)`; });
function acomodarJoy() { joy = null; joyPino.style.transform = ''; joyBase.style.left = joyBase.style.top = joyBase.style.bottom = joyBase.style.opacity = ''; }   // volta ao lugar de descanso (também ao virar o aparelho)
const soltarJoy = e => { if (joy && e.pointerId === joy.id) acomodarJoy(); }; joyEl.addEventListener('pointerup', soltarJoy); joyEl.addEventListener('pointercancel', soltarJoy);
const bSopro = $('#bSopro'); bSopro.addEventListener('pointerdown', e => { e.preventDefault(); soproToque = true; bSopro.classList.add('on'); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) bSopro.addEventListener(n, () => { soproToque = false; bSopro.classList.remove('on'); });
if (ehToque) document.body.classList.add('toque');
// trava total de zoom: pinça, toque duplo e gestos do iPhone
for (const n of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
let ultToque = 0, xT = 0, yT = 0; document.addEventListener('touchend', e => { const q = e.changedTouches[0], n = performance.now(); if (n - ultToque < 350 && Math.hypot(q.clientX - xT, q.clientY - yT) < 40 && !(e.target.closest && e.target.closest('button, input, jo-saida'))) e.preventDefault(); ultToque = n; xT = q.clientX; yT = q.clientY; }, { passive: false });

// ---------- o vento leva: uma volta grande pelo vale, passando rente aos paredões ----------
const ROTA = [[700, 60, 330], [350, 190, 260], [-50, 205, 230], [-300, 214, 235], [VALE.zQueda, 226, 205], [-560, 190, 200], [-850, 60, 190], [-1300, -120, 230], [-1560, 0, 280], [-1300, 150, 330], [-800, -170, 330], [-300, -215, 300], [200, -190, 250], [650, 0, 160], [1000, 60, 260], [1120, -90, 340]].map(([z, u, h]) => ({ x: VX(z) + u, y: NIVEL(z) + h, z }));
function comandoPiloto() { const p = ROTA[estado.k % ROTA.length], q = ROTA[(estado.k + 1) % ROTA.length], dx = p.x - plan.pos.x, dz = p.z - plan.pos.z, d = Math.hypot(dx, dz); if (d < 45 || (d < 200 && (plan.pos.x - p.x) * (q.x - p.x) + (plan.pos.z - p.z) * (q.z - p.z) > 0)) { estado.k++; return comandoPiloto(); } const dy = p.y - plan.pos.y; return { yaw: Math.atan2(-dx, -dz), pitch: lim(Math.atan2(dy, Math.max(d, 40)) + 0.06, -0.4, 0.26), sopro: dy > 12 }; }
function alternarPiloto(f) { estado.piloto = f !== undefined ? f : !estado.piloto; if (estado.piloto && plan.estado !== 'voando') aviso('O vento cuida de tudo. É só olhar.', 4); else if (estado.piloto) { let m = 1e9; ROTA.forEach((p, k) => { const fr = plan.frente, d = Math.hypot(p.x - plan.pos.x, p.z - plan.pos.z) - 160 * ((p.x - plan.pos.x) * fr.x + (p.z - plan.pos.z) * fr.z > 0 ? 1 : 0); if (d < m) { m = d; estado.k = k; } }); aviso('O vento te leva pelo vale. Mexa nos controles para voltar a pilotar.', 4); } $('#bPiloto').classList.toggle('on', estado.piloto); }
function trocarVisao() { visao = 1 - visao; orbYaw = orbPitch = 0; $('#bVisao').classList.toggle('on', visao === 1); }

// ---------- telas ----------
function entrar() { if (modoTela === 'jogo') return; Som.iniciar(); sincronizarSom(); $('#veu').classList.add('on'); setTimeout(() => { modoTela = 'jogo'; irParaRampa(); $('#abertura').hidden = true; $('#hud').hidden = false; $('#veu').classList.remove('on'); }, 380); }
$('#bComecar').onclick = entrar; $('#bPiloto').onclick = () => alternarPiloto(); $('#bPousar').onclick = pousar; $('#bDeNovo').onclick = () => comVeu(irParaRampa); $('#bVisao').onclick = trocarVisao;
const bSom = $('#bSom'), caixaVol = $('#volume'), rVol = $('#rVolume'); function sincronizarSom() { bSom.classList.toggle('mudo', Som.mudo); rVol.value = Math.round((Som.mudo ? 0 : Som.volume) * 100); const m = $('#bMusica'); m.classList.toggle('on', Som.musica); m.setAttribute('aria-pressed', Som.musica); m.textContent = Som.musica ? 'música ligada' : 'música desligada'; }
bSom.onclick = () => { Som.iniciar(); caixaVol.hidden = !caixaVol.hidden; sincronizarSom(); }; rVol.oninput = () => { Som.definirVolume(rVol.value / 100); sincronizarSom(); }; $('#bMudo').onclick = () => { Som.alternarMudo(); sincronizarSom(); }; const bMusica = $('#bMusica'); function trocarMusica() { Som.iniciar(); Som.ligarMusica(!Som.musica); if (Som.musica && Som.mudo) Som.alternarMudo(); sincronizarSom(); } bMusica.onclick = trocarMusica; sincronizarSom();

// ---------- laço ----------
let pxAtual = PX; const NITIDEZ_ATUAL = () => pxAtual; function redimensionar() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); V.ajustar(w, h, Math.min(devicePixelRatio, NITIDEZ_ATUAL())); acomodarJoy(); }
addEventListener('resize', redimensionar); addEventListener('orientationchange', () => { setTimeout(redimensionar, 250); setTimeout(redimensionar, 800); }); redimensionar();
function mover(dt, e) {   // um passo do voo, igual no jogo e nos testes
  if (estado.piloto && plan.estado === 'rampa') e = { x: 0, y: 0, sopro: true, piloto: { yaw: RAMPA.yaw, pitch: 0 } };
  else if (estado.piloto) { if (!estado.rota) { estado.rota = true; alternarPiloto(true); } const c = comandoPiloto(); e = { x: 0, y: 0, sopro: c.sopro, piloto: c }; }
  if (!estado.piloto || plan.estado === 'rampa') estado.rota = plan.estado !== 'rampa';
  plan.termica = plan.estado === 'voando' && plan.lev === 1 && !estado.piloto ? termicaEm(plan.pos) : null; plan.atualizar(dt, e, tempo, mundo);
}
function voar(dt) {
  const e = lerEntrada(); if (estado.piloto && (e.x || e.y)) alternarPiloto(false); mover(dt, e); const P = plan.estado, cl = document.body.classList;
  cl.toggle('rampa', P === 'rampa'); cl.toggle('pousou', P === 'pousado'); cl.toggle('pousando', P === 'pousando');
  if (P === 'rampa' && plan.tParado > 1.6 && !estado.voltando) { estado.voltando = true; comVeu(irParaRampa); }   // parou no meio da ladeira: volta ao começo, sem drama
  if (P === 'voando' && plan.lev === 1 && !estado.dicaVoo) { estado.dicaVoo = true; if (!estado.piloto) aviso(ehToque ? 'Dedo na esquerda: curvas e altura. Segure a <b>seta</b> para subir.' : '<b>Setas</b> fazem curva e mudam a altura · <b>Espaço</b> sobe · <b>V</b> deixa o vento levar · <b>C</b> olhos do piloto', 7); }
  if (plan.termica && !estado.dicaTermica) { estado.dicaTermica = true; aviso('Ar quente! <b>Solte os controles</b> e suba girando com as águias.', 6); }
  if ((estado.tLugar -= dt) <= 0) { estado.tLugar = 0.4; estado.lugar = procurarLugar(); $('#bPousar').hidden = !estado.lugar; if (estado.lugar && !estado.dicaPouso && !estado.piloto) { estado.dicaPouso = true; aviso('Perto do prado aparece o botão <b>pousar</b>, se quiser descer.', 5); } }
}
function passo(dt) {
  tempo += dt; U.uTempo.value = tempo; plan.g.visible = modoTela === 'jogo'; if (modoTela === 'jogo') { voar(dt); tocarAvisos(); painel(dt); }
  if (window.__vista) { camera.position.copy(window.__vista.p); camera.lookAt(window.__vista.a); if (window.__vista.fov) { camera.fov = window.__vista.fov; camera.updateProjectionMatrix(); } } else atualizarCamera(dt);
  vila.passar(dt, camera.position); capim.passar(camera); bichos.passar(camera.position); gente.passar(dt, camera.position, modoTela === 'jogo' && plan.estado !== 'rampa' ? plan.pos : null); nuvens.userData.passar(dt); aguias.userData.passar(tempo); biruta.userData.passar(tempo); if ((tDetalhe -= dt) <= 0) { tDetalhe = 0.5; nuvens.userData.ordenar(camera.position); } ceu.position.copy(camera.position);
  if (modoTela === 'jogo' && !window.__vista) { const f = plan.frente; tmpV.copy(plan.pos); const ad = plan.estado === 'voando' ? 90 * plan.lev : 0; tmpV.x += f.x * ad; tmpV.z += f.z * ad; } else { camera.getWorldDirection(tmpV); tmpV.multiplyScalar(130).add(camera.position); }
  tmpV.set(Math.round(tmpV.x / 2) * 2, Math.round(tmpV.y / 2) * 2, Math.round(tmpV.z / 2) * 2); sol.target.position.copy(tmpV); sol.position.copy(tmpV).addScaledVector(solDir, 750);
  camG.x = camera.position.x; camG.y = camera.position.y; camG.z = camera.position.z; camG.asp = camera.aspect; molhado = gotas(dt, tempo, camG);
  if (ehToque) { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = nQuadro++ % (Q.px ? 3 : 2) === 0; }   // celular: sombra em quadros alternados
  Som.atualizar(dt, { bichos }, plan, camera, modoTela === 'jogo'); V.render();
}
// prepara os efeitos na placa de vídeo antes de abrir, sem congelar a tela
renderer.setRenderTarget(V.composer.readBuffer); try { await Promise.race([renderer.compileAsync(cena, camera), new Promise(r => setTimeout(r, 20000))]); } catch (e) {} renderer.setRenderTarget(null); marca('efeitos');
// celular: a nitidez se ajusta ao aparelho. Só fica menor se isso deixar mesmo o voo mais liso (no modo de economia do iPhone, que trava em 30, não adianta e volta a ficar nítido)
const Q = { px: 0, fase: 'olha', t: [], calma: 2, antes: 0 }, NITIDEZ = [PX, 1.25, 1]; if (ehToque) V.fixar(2);
function nitidez(n) { Q.px = n; pxAtual = NITIDEZ[n]; Q.calma = 1; V.ajustar(innerWidth, innerHeight, Math.min(devicePixelRatio, NITIDEZ[n])); }
function cuidarNitidez(ms) {
  if (Q.fase === 'fim' || document.hidden || ms > 250) return; Q.t.push(ms); if (Q.t.length < 60) return; const m = Q.t.sort((a, b) => a - b)[30]; Q.t = []; if (Q.calma > 0) { Q.calma--; return; }
  if (Q.fase === 'olha') { if (m > 24) { Q.antes = m; Q.fase = 'baixou'; nitidez(2); } }
  else if (Q.fase === 'baixou') { if (m > Q.antes * 0.88) { Q.fase = 'fim'; nitidez(0); } else { Q.fase = 'meio'; nitidez(1); } }
  else { Q.fase = 'fim'; if (m > 21) nitidez(2); }
}
{ const L = []; cena.traverse(m => { if (m.frustumCulled) { m.frustumCulled = false; L.push(m); } }); atualizarCamera(0.01); plan.g.visible = true; V.render(); L.forEach(m => { m.frustumCulled = true; }); $('#veuTexto').textContent = ''; }   // um quadro com tudo, ainda debaixo do véu: nada engasga ao aparecer pela primeira vez
// a tela não apaga enquanto se voa
let vigia = null, pedindo = false; async function telaAcesa(quer) { if (quer === !!vigia || pedindo || !navigator.wakeLock || document.hidden) return; pedindo = true; try { if (quer) { vigia = await navigator.wakeLock.request('screen'); vigia.addEventListener('release', () => { vigia = null; }); } else { const v = vigia; vigia = null; await v.release(); } } catch (e) { vigia = null; } pedindo = false; }
setInterval(() => telaAcesa(modoTela === 'jogo' && (plan.estado === 'voando' || plan.estado === 'pousando')), 3000);
// se o aparelho tomar a memória de vídeo (jogo esquecido em segundo plano), recomeça sozinho
tela.addEventListener('webglcontextlost', e => { e.preventDefault(); $('#veu').classList.add('on'); const volta = () => { if (!document.hidden) location.reload(); }; document.addEventListener('visibilitychange', volta); setTimeout(volta, 600); });
let antes = performance.now(), nQuadro = 0; function laco(agora) { requestAnimationFrame(laco); if (ehToque) cuidarNitidez(agora - antes); const dt = Math.min(Math.max((agora - antes) / 1000, 0), 0.05); antes = agora; passo(dt); }
{ const b = $('#bComecar'); b.disabled = false; b.textContent = 'começar'; } $('#veu').classList.remove('on'); marca('pronto'); requestAnimationFrame(laco);
if (/[?&]teste/.test(location.search)) {
  window.__ad = { Q, cuidarNitidez, get vigia() { return !!vigia; }, Som, gente, bichos, PONTES, CAMINHOS, TREM, TRILHO, vila, alturaMalha, aguias, V, plan, mundo, estado, camera, renderer, cena, entrar: () => { entrar(); setTimeout(() => { filaAviso.length = 0; estado.dicaVoo = true; comecarVoo(); }, 420); }, naRampa: entrar, irParaRampa, pousar, procurarLugar, pousavel, termicaEm, TERMICAS, RAMPA, naRampaEm: naRampa, get fora() { return fora; }, alternarPiloto, trocarVisao, altura, piso, folgaParede, VX, RX, NIVEL, perfil, VALE, QUEDA, U, sol, hemi, medir, nArv, passo };
  window.sim = (s, e) => { for (let i = 0; i < s * 30; i++) { tempo += 1 / 30; mover(1 / 30, e || { x: 0, y: 0, sopro: false }); } camPos.set(0, 0, 0); };
}
