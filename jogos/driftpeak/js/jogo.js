// Driftpeak: regras, física do trenó, câmera, controles e telas.
import { Terreno, centro, descida, altura, chao, gelo, regiao, suave, mis, rampas, fendas, naFenda, RAMPA, REGIAO, REGIOES, MEIA, uNeve } from './terreno.js';
import { criarCeu, modelos, Cenario, malhaFenda } from './cena.js';
import { material, junta, caixa } from './materiais.js';
import { Heroi, TRENOS } from './heroi.js';
import { Po, Flocos, Sulcos, Fisica } from './efeitos.js';
import { Som } from './som.js';
const $ = s => document.querySelector(s), lim = (v, a, b) => Math.min(b, Math.max(a, v)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ac = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), rnd = (a, b) => a + Math.random() * (b - a), sorte = l => l[Math.floor(Math.random() * l.length)];
const movel = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- salvo ----------
const S = { guizos: 0, recorde: 0, metros: 0, trenos: ['carvalho'], treno: 'carvalho', nivel: 1, mis: [0, 1, 2], prog: {}, viu: false, desc: 0 };
try { Object.assign(S, JSON.parse(localStorage.getItem('driftpeak.v1') || '{}')); } catch (e) {}
const salvar = () => { try { localStorage.setItem('driftpeak.v1', JSON.stringify(S)); } catch (e) {} };
const MISSOES = [['Junte 80 guizos numa descida', 'guizos', 80], ['Pule 5 obstáculos numa descida', 'pulos', 5], ['Entregue 2 encomendas', 'entregas', 2, 1], ['Passe raspando 8 vezes numa descida', 'raspadas', 8], ['Faça 3 manobras no ar', 'truques', 3, 1], ['Desça 1.500 m de uma vez', 'dist', 1500], ['Suba em 6 rampas', 'rampas', 6, 1], ['Derrube 5 bonecos de neve', 'bonecos', 5, 1], ['Use o embalo 3 vezes', 'embalos', 3, 1], ['Chegue à Garganta de Gelo', 'dist', 2200], ['Junte 600 guizos no total', 'guizos', 600, 1], ['Entregue 5 encomendas numa descida', 'entregas', 5], ['Desça 1.200 m sem tropeçar', 'limpo', 1200], ['Faça 4 manobras numa descida', 'truques', 4], ['Salte 6 fendas de gelo', 'fendas', 6, 1], ['Veja a aurora (3.300 m)', 'dist', 3300], ['Junte 250 guizos numa descida', 'guizos', 250], ['Passe raspando 60 vezes no total', 'raspadas', 60, 1], ['Entregue 25 encomendas no total', 'entregas', 25, 1], ['Dê a volta completa (4.400 m)', 'dist', 4400], ['Faça 30 manobras no total', 'truques', 30, 1], ['Desça 6.000 m de uma vez', 'dist', 6000]];

// ---------- cena ----------
const MARCO = [['inicio', performance.now()]], marco = n => MARCO.push([n, performance.now()]);
const tela = $('#c'), R = new THREE.WebGLRenderer({ canvas: tela, antialias: false, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .15, 2600), LONGE = movel ? 400 : 560;
const ceu = criarCeu(cena, R, movel), mod = modelos(), ter = new Terreno(cena), cen = new Cenario(cena, mod, movel), heroi = new Heroi(cena, mod, movel), po = new Po(cena, movel ? 320 : 640), flocos = new Flocos(cena, movel ? 420 : 900), sul = new Sulcos(cena), fis = new Fisica(cena);
marco('modelos'); ter.aoCriar = k => cen.criar(k); ter.aoSoltar = k => cen.soltar(k);
const Vis = Visual.montar({ R, cena, cam, movel, suaviza: 4, cantos: false, brilho: { forca: .34, raio: .6, limiar: 1.35 }, grade: { vinheta: .24, cor: 1.08, contraste: 1.05, grao: 0 } });
mod.G.ima = junta([[new THREE.TorusGeometry(.34, .12, 10, 26, Math.PI).translate(0, .1, 0), '#d63a2c'], ...[-1, 1].flatMap(s => [[caixa(.24, .22, .24, s * .34, .0, 0), '#d63a2c'], [caixa(.24, .18, .24, s * .34, -.2, 0), '#e8ecef']])]); mod.G.escudo = junta([[new THREE.IcosahedronGeometry(.42, 1), '#8fe6ff', .9]]);
mod.G.bandeira = junta([[new THREE.CylinderGeometry(.035, .035, 2.6, 6).translate(0, 1.3, 0), '#222'], [caixa(.75, .45, .02, .39, 2.3, 0), '#e8622c']]);
const guizos = new THREE.InstancedMesh(mod.G.guizo, mod.ouro, 220); guizos.frustumCulled = false; guizos.castShadow = !movel; cena.add(guizos);

// ---------- coisas na pista ----------
const TIPO = { arvore: [.62, 99], pedra: [1.2, 1.25], gelo: [.95, 99], tronco: [3.6, .72], cerca: [2.6, 1.0], passagem: [12, 0], boneco: [.75, 2.2], bola: [1.1, 2.1], pacote: [1.1, 2.4], ima: [1.2, 2.4], escudo: [1.2, 2.4], rampa: [0, 0], portal: [0, 0], bandeira: [0, 0] };
let itens = [], linhas = [], moedas = []; const reserva = {};
function malha(t) { const r = reserva[t]?.pop(); if (r) { r.visible = true; return r; } let m; if (t === 'arvore') m = cen.avulso(Math.random() < .5 ? 2 : 0); else if (t === 'pedra') m = new THREE.Mesh(sorte(cen.pedras), cen.mP); else m = new THREE.Mesh(mod.G[t], t === 'ima' || t === 'escudo' ? mod.M.liso : mod.mat(t)); m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); cena.add(m); return m; }
const solta = o => { o.m.visible = false; (reserva[o.t] ??= []).push(o.m); };
function assenta(m, u, d, dy = 0, dir = 0) { const x = centro(d) + u; m.position.set(x, altura(x, d) + dy, -d); m.rotation.order = 'YXZ'; m.rotation.set(dir ? Math.atan(descida(d + 5) - descida(d - 5)) / 1 * .1 : 0, -Math.atan((centro(d + 2) - centro(d - 2)) / 4), 0); }
function poe(t, u, d, ex = {}) { const m = malha(t), [hw, h] = TIPO[t], o = { t, u, d, hw, h, m, ...ex }; assenta(m, u, d, { arvore: -.25, pedra: .1, passagem: 0, pacote: .75, ima: 1, escudo: 1 }[t] || 0);
  if (t === 'arvore') { const e = rnd(.5, .68); m.scale.setScalar(e); m.rotation.y = rnd(0, 6); } if (t === 'pedra') { m.scale.set(1.15, .95, 1.1); m.rotation.y = rnd(0, 6); } if (t === 'gelo') m.rotation.y = rnd(0, 6); if (t === 'passagem') m.position.y = altura(centro(d), d);
  if (t === 'rampa') { const k = (altura(centro(d + 11) + u, d + 11) - altura(centro(d) + u, d)) / 11; m.rotation.x = Math.atan(k); } itens.push(o); return o; }
const moeda = (u, d, h = .75) => moedas.push({ u, d, h, f: 0 });

const velAlvo = d => 19.5 + 23 * (1 - Math.exp(-d / 2700)), G = 20, PULO = 8.7;
let prox = 0, seg = 0, ultTipo = '', aula = 0, desdePac = 0, desdePod = 0;
function fila(u0, d0, u1, d1) { const n = Math.min(8, Math.floor((d1 - d0) / 3)); for (let i = 0; i < n; i++) { const t = (i + .5) / n; moeda(mis(u0, u1, t * t * (3 - 2 * t)), mis(d0, d1, t)); } }
function arco(u, d, v, h0, vy, t0, t1, n) { for (let i = 0; i < n; i++) { const t = mis(t0, t1, i / (n - 1)); moeda(u, d + v * t, h0 + vy * t - G / 2 * t * t + .75); } }
function gerar(ate) {
  while (prox < ate) {
    const d = prox, dif = Math.min(1, d / 4800), v = velAlvo(d), [a, b, t] = regiao(d), r = t > .5 ? b : a, ant = seg, meta = Math.round((d + 20) / REGIAO) * REGIAO - 60;
    if (meta > 0 && Math.abs(d - meta) < 34 && ultTipo !== 'portal') { poe('portal', 0, meta); linhas.push({ t: 'portal', u: 0, d: meta }); ultTipo = 'portal'; prox = meta + 42; fila(seg, meta - 14, 0, meta + 14); seg = 0; continue; }
    let passo = v * mis(1.35, 1.0, dif), tipo;
    seg = lim(seg + rnd(-1, 1) * (3.2 + dif * 3), -6, 6);
    if (aula < 3) tipo = ['desvio', 'salto', 'passagem'][aula++]; else { const p = [[['desvio', 44], ['salto', 17], ['passagem', 10], ['rampa', 13], ['respiro', 9], ['bola', 6]], [['desvio', 34], ['bonecos', 17], ['salto', 18], ['passagem', 8], ['rampa', 13], ['respiro', 9]], [['desvio', 40], ['fenda', 24], ['rampa', 12], ['bola', 13], ['respiro', 9]], [['desvio', 34], ['salto', 12], ['passagem', 11], ['rampa', 14], ['bola', 14], ['bonecos', 6], ['respiro', 8]]][r].filter(x => x[0] !== ultTipo || x[0] === 'desvio'); let s = Math.random() * p.reduce((q, x) => q + x[1], 0); tipo = p.find(x => (s -= x[1]) <= 0)?.[0] || 'desvio'; }
    const ocup = [], lado = (n, lista, m = 1.45) => { for (let i = 0, k = 0; k < n && i < 30; i++) { const q = sorte(lista), u = rnd(-8, 8), hw = TIPO[q][0], dd = rnd(-2.5, 2.5); if (Math.abs(u - seg) < hw + m || ocup.some(o => Math.abs(o[0] - u) < o[1] + hw + .5)) continue; poe(q, u, d + dd); ocup.push([u, hw]); k++; } };
    const L = [['arvore', 'arvore', 'pedra'], ['pedra', 'arvore', 'boneco'], ['gelo', 'gelo', 'pedra'], ['arvore', 'gelo', 'pedra']][r], lin = { t: tipo, u: seg, d };
    if (tipo === 'desvio') { lado(2 + Math.floor(Math.random() * 1.6 + dif * 1.7), L); fila(ant, d - passo * .7, seg, d + 4); }
    else if (tipo === 'salto') { const q = r === 1 || Math.random() < .35 ? 'cerca' : 'tronco'; lin.q = q; poe(q, seg * .7, d); lin.u = seg * .7; ocup.push([seg * .7, TIPO[q][0]]); seg = lin.u; lado(1 + Math.floor(dif * 2), L, TIPO[q][0] - .3); arco(lin.u, d - v * .43, v, 0, PULO, .16, .70, 5); }
    else if (tipo === 'passagem') { poe('passagem', 0, d); fila(seg, d - 8, seg, d + 8); }
    else if (tipo === 'rampa') { const o = poe('rampa', seg, d); rampas.push({ u: seg, d, o }); arco(seg, d + RAMPA.comp, v, RAMPA.alto, .318 * v, .08, 1.0, 8); if (dif > .15) lado(1, L, 2.2); passo = RAMPA.comp + v * 2.1; }
    else if (tipo === 'fenda') { const f = { d, meia: rnd(1.7, 2.1 + dif * .6) }; f.m = malhaFenda(f); cena.add(f.m); fendas.push(f); for (const s of [-1, 1]) poe('bandeira', s * 9.3, d - 4); arco(seg, d - v * .43, v, 0, PULO, .12, .74, 5); }
    else if (tipo === 'bonecos') { for (let i = -3; i <= 3; i++) { const u = i * 2.5; if (Math.abs(u - seg) > 2.2) poe('boneco', u, d + Math.abs(i) * .8); } fila(ant, d - passo * .6, seg, d + 4); }
    else if (tipo === 'bola') { const s = Math.random() < .5 ? -1 : 1; let u = seg + s * rnd(3.2, 4.4); if (Math.abs(u) > 8.5) { u = seg - s * 3.8; poe('bola', u, d, { lado: -s }); } else poe('bola', u, d, { lado: s }); fila(ant, d - passo * .6, seg, d + 4); }
    else { fila(ant, d - passo * .4, seg, d + passo * .4); passo *= .8; }
    // encomendas e ajudas ficam no meio do caminho entre uma linha e outra, um pouco fora do trajeto fácil
    if (d > 160 && tipo !== 'rampa') { desdePac++; desdePod++; if (desdePac > 4 && Math.random() < .5) { desdePac = 0; poe('pacote', lim(seg + sorte([-2.4, 2.4]), -7, 7), d + passo * .5); } else if (desdePod > 13 && Math.random() < .5) { desdePod = 0; poe(sorte(['ima', 'escudo']), lim(seg + sorte([-2, 2]), -7, 7), d + passo * .5); } }
    linhas.push(lin); ultTipo = tipo; prox += passo;
  }
}

// ---------- partida ----------
const J = { estado: 'menu', t: 0, d: 14, u: 0, vu: 0, y: 0, vy: 0, v: 0, ar: false, cam: 0, camY: 0 }; let alvoU = 0, robo = false, escala = 1, dedo = movel; // dedo: a última direção veio do toque (resposta mais macia que a do teclado)
function zerar(d0 = 14) {
  for (const o of itens) solta(o); for (const f of fendas) { cena.remove(f.m); f.m.geometry.dispose(); } itens = []; linhas = []; moedas = []; rampas.length = fendas.length = 0; fis.limpar(); po.limpar(); sul.limpar(); juntaHeroi(); ter.limpar();
  Object.assign(J, { d: d0, u: 0, vu: 0, v: 0, vy: 0, ar: false, arT: 0, deita: 0, man: null, manN: 0, av: 46, pts: 0, guizos: 0, pac: 0, mult: 1 + (S.nivel - 1) * .25, embalo: 0, turbo: 0, graca: 0, ima: 0, escudo: 0, tropT: 9, gyv: 0, rola: 0, yaw: 0, arfa: 0, tremor: 0, yS: 0, combo: 0, comboT: 0, pulou: false, dRec: false, reg: regiao(d0)[0], st: { guizos: 0, pulos: 0, entregas: 0, raspadas: 0, truques: 0, dist: 0, rampas: 0, bonecos: 0, embalos: 0, limpo: 0, fendas: 0 }, limpoD: d0 });
  alvoU = 0; seg = 0; ultTipo = ''; prox = d0 + 62; aula = S.viu ? 9 : 0; desdePac = 2; desdePod = 4; J.y = chao(0, d0); J.camY = J.y; heroi.pacotes(0); ceu.aplicar(d0); ter.atualizar(d0, LONGE, 99); gerar(d0 + LONGE * .7);
}
const treno = () => TRENOS.find(t => t.id === S.treno);
function comecar() { Som.iniciar(); Som.musica(true); zerar(); J.estado = 'jogo'; J.t = 0; J.v = 9; J.entra = 0; mostra('hud'); Som.latido(.1); Som.sopro(200, 900, .4, .5, 1.2); dica(S.viu ? '' : movel ? 'Arraste o dedo para os lados' : 'Vire com as setas ← →', 3.2); pintaHud(true); if (movel && !document.fullscreenElement && window.matchMedia('(display-mode: browser)').matches) document.documentElement.requestFullscreen?.().catch(() => {}); }
let tDica = 0; function dica(t, s = 2) { const e = $('#dica'); e.textContent = t; e.classList.toggle('on', !!t); tDica = s; }
function aviso(t, c = '') { const e = document.createElement('div'); e.className = 'av ' + c; e.textContent = t; const p = $('#avisos'); p.append(e); while (p.children.length > 3) p.firstChild.remove(); setTimeout(() => e.remove(), 1300); }
const vibra = n => { try { if (JSON.parse(localStorage.getItem('jo:vibra') ?? '1')) navigator.vibrate?.(n); } catch (e) { } };
const soma = (n, t, c) => { J.pts += n * J.mult; if (t) aviso(`${t} +${Math.round(n * J.mult)}`, c); };
function pular() {
  if (J.estado !== 'jogo') return; if (!J.ar) { J.vy = J.gyv + PULO * treno().pulo; J.ar = true; J.arT = 0; J.pulou = true; J.deita = 0; J.manN = 0; Som.pulo(); po.estouro(hx(), J.y, -J.d, 8, 2.5, -J.v * .7); } else manobra('mortal');
}
function manobra(t) { if (J.estado !== 'jogo' || !J.ar || J.man || J.y - chao(J.u, J.d) < .55) return; J.man = { t, k: 0, dur: t === 'mortal' ? .72 : .56, s: J.vu > 0 ? -1 : 1 }; Som.sopro(400, 1500, .25, .1, .4); }
function deitar() { if (J.estado !== 'jogo') return; if (J.ar) J.vy = Math.min(J.vy, J.gyv - 13); J.deita = .85; }
function embalar() { if (J.estado !== 'jogo' || J.embalo < 1 || J.turbo > 0) return; J.embalo = 0; J.turbo = 3.6; J.st.embalos++; Som.turbo(); aviso('Embalo!', 'q'); vibra(40); }
const carga = n => { const a = J.embalo; J.embalo = Math.min(1, J.embalo + n); if (a < 1 && J.embalo >= 1) { aviso(movel ? 'Embalo pronto: toque duas vezes' : 'Embalo pronto: Shift', 'q'); Som.poder(); } };
const hx = () => centro(J.d) + J.u;
function tropecar(o) { J.tropT = 0; J.av -= 27; J.v *= .62; J.tremor = .7; J.st.limpo = Math.max(J.st.limpo, J.d - J.limpoD); J.limpoD = J.d; J.combo = 0; Som.tropeco(); vibra([30, 30, 60]); po.estouro(hx(), J.y + .3, -J.d, 22, 4, -J.v * .6); if (J.pac) { J.pac--; heroi.pacotes(J.pac); const m = new THREE.Mesh(mod.G.pacote, mod.mat('pacote')); m.scale.setScalar(.6); cena.add(m); fis.chaoEm(hx(), J.d); fis.corpo(m, fis.caixa(.2, .14, .16), 1, [hx(), J.y + 1, -J.d + .6], [rnd(-4, 4), 5, -J.v * .8], [6, 4, 5], 2.5); aviso('Perdeu uma encomenda', 'r'); } else aviso('Cuidado!', 'r'); if (J.av <= 0) fim('avalanche'); }
function bateu(o, over) {
  const quebra = ['cerca', 'boneco', 'bola'].includes(o.t);
  if (J.turbo > 0 || J.graca > 0 || J.escudo > 0 || o.t === 'boneco') { // atravessa quebrando tudo
    if (o.t === 'passagem' || o.t === 'gelo' || o.t === 'pedra' || quebra || o.t === 'tronco' || o.t === 'arvore') { fis.estilhaca(o.t === 'boneco' || o.t === 'bola' ? 'boneco' : 'madeira', o.m.position.x, o.m.position.y, o.m.position.z, o.d, J.v); o.m.visible = false; o.fora = true; po.estouro(o.m.position.x, o.m.position.y + .8, o.m.position.z, 26, 5, -J.v * .6); J.tremor = .5; o.t === 'gelo' ? Som.gelo() : o.t === 'boneco' || o.t === 'bola' ? Som.neve() : Som.madeira(); vibra(35); }
    if (o.t === 'boneco') { J.st.bonecos++; if (J.turbo <= 0 && J.graca <= 0) { J.v *= .86; } soma(40, 'Boneco!'); } else if (J.turbo <= 0 && J.graca <= 0) { J.escudo = 0; aviso('O escudo segurou', 'q'); } else soma(60, 'Quebrou!'); return;
  }
  if (over < .44 && o.t !== 'passagem') { o.fora = true; J.u += Math.sign(J.u - o.u) * .35; alvoU = J.u + Math.sign(J.u - o.u) * 1.2; tropecar(o); return; }
  if (quebra) { fis.estilhaca(o.t === 'bola' ? 'boneco' : 'madeira', o.m.position.x, o.m.position.y, o.m.position.z, o.d, J.v * .5); o.m.visible = false; } o.t === 'gelo' ? Som.gelo() : o.t === 'pedra' ? Som.neve() : Som.madeira(); fim(o.t);
}

// ---------- tombo: cada parte vira um corpo de verdade ----------
let soltos = [];
function separa(m, meio, forma, massa, v, w, fixo) { m.updateWorldMatrix(true, false); const g = new THREE.Group(); g.position.copy(meio); cena.add(g); g.attach(m); const it = fis.corpo(g, forma, massa, meio.toArray(), v, w, 99, true); if (fixo) { it.b.fixedRotation = true; it.b.updateMassProperties(); } soltos.push({ m, g }); }
function juntaHeroi() { for (const { m, g } of soltos) { heroi.virado.add(m); m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.setScalar(1); cena.remove(g); } soltos = []; heroi.cao.position.set(0, .31, .58); heroi.cao.scale.setScalar(.86); heroi.corda.visible = true; }
const CAUSA = { avalanche: 'A avalanche alcançou você', fenda: 'O trenó caiu na fenda', arvore: 'Um pinheiro no caminho', pedra: 'Pedra na pista', gelo: 'Bateu na coluna de gelo', tronco: 'Faltou pular o tronco', cerca: 'Faltou pular a cerca', passagem: 'Faltou deitar no trenó', bola: 'A bola de neve pegou você' };
function fim(c) {
  if (J.estado !== 'jogo') return; J.estado = 'fim'; J.tF = 0; J.causa = c; J.tremor = 1; J.st.limpo = Math.max(J.st.limpo, J.d - J.limpoD); Som.fim(); Som.musica(false); vibra([60, 40, 120]); const x = hx(), y = J.y, z = -J.d, vz = -J.v; po.estouro(x, y + .4, z, 60, 7, vz * .5); J.vF = J.v; J.yF = y;
  if (c !== 'fenda') { fis.chaoEm(x, J.d, 80); const k = c === 'avalanche' ? .8 : .42; separa(heroi.treno, V(x, y + .3, z), fis.caixa(.36, .16, .95), 12, [rnd(-3, 3), 5, vz * k * .7], [5, rnd(-3, 3), rnd(-6, 6)]); separa(heroi.a.raiz, V(x, y + .85, z + .25), [[fis.esfera(.26), [0, .25, 0]], [fis.esfera(.25), [0, -.2, 0]], [fis.esfera(.17), [0, -.25, -.55]]], 40, [J.vu * .4, 6.5, vz * k], [-3.5, 1.5, rnd(-2, 2)]); separa(heroi.cao, V(x, y + .62, z - .55), fis.esfera(.32), 8, [rnd(-2, 2), 7, vz * k * 1.1], [0, 0, 0], true); heroi.a.ir('dpManobra', .3); heroi.corda.visible = false; Som.latido(.7, 3); }
}
function encerrar() {
  J.estado = 'placar'; S.viu = true; S.desc++; const dist = Math.floor(J.d - 14), pts = Math.floor(J.pts), novo = pts > S.recorde; J.st.dist = J.d; S.metros += dist; S.recorde = Math.max(S.recorde, pts); let premio = 0; const feitas = [];
  S.mis = S.mis.map((i, k) => { if (i == null) return null; const [txt, ch, n, total] = MISSOES[i], a = total ? (S.prog[i] || 0) + J.st[ch] : J.st[ch]; if (total) S.prog[i] = Math.min(n, a); if (a < n) return i; feitas.push(txt); premio += 60; S.nivel = Math.min(13, S.nivel + 1); const usados = new Set([...S.mis, ...(S.feitas ||= [])]); S.feitas.push(i); const p = MISSOES.findIndex((_, q) => !usados.has(q)); S.mis[k] = p; return p < 0 ? null : p; });
  S.guizos += J.guizos + premio; salvar(); $('#fCausa').textContent = CAUSA[J.causa]; $('#fPts').textContent = pts.toLocaleString('pt-BR'); $('#fNovo').hidden = !novo; $('#fDet').innerHTML = `<div><b>${dist.toLocaleString('pt-BR')} m</b><span>descidos</span></div><div><b>${J.guizos}</b><span>guizos</span></div><div><b>${J.st.entregas}</b><span>entregas</span></div>`; $('#fMis').innerHTML = feitas.map(t => `<li class="ok">${t}<b>+60</b></li>`).join('') + listaMis(); mostra('fim');
}
const listaMis = () => S.mis.filter(i => i != null).map(i => { const [t, , n, tot] = MISSOES[i]; return `<li>${t}${tot ? `<b>${Math.min(n, S.prog[i] || 0)}/${n}</b>` : ''}</li>`; }).join('');

// ---------- passo da física ----------
function passo(dt) {
  const tr = treno(); J.t += dt; J.tropT += dt; const g = gelo(J.d), alvo = velAlvo(J.d) * tr.vel + (J.turbo > 0 ? 13 : 0); J.v = ac(J.v, alvo, J.v < alvo ? (J.turbo > 0 ? 2.4 : .75) : 1.2, dt);
  if (J.turbo > 0) J.graca = .9; for (const k of ['turbo', 'ima', 'escudo', 'deita', 'graca']) J[k] = Math.max(0, J[k] - dt); if (J.ar && J.turbo <= 0 && J.graca > 0) J.graca = Math.max(J.graca, .35); // o embalo nunca acaba no meio de um salto
  if (teclas.baixo && !J.ar) J.deita = Math.max(J.deita, .12);
  if (teclas.esq || teclas.dir) alvoU = lim(J.u + ((teclas.dir ? 1 : 0) - (teclas.esq ? 1 : 0)) * 3.1, -MEIA - 1, MEIA + 1); else if (teclas.solta) { alvoU = J.u + J.vu * .06; teclas.solta = false; }
  if (robo) pilotar(); alvoU = lim(alvoU, -MEIA - .6, MEIA + .6);
  const maxL = (15 + J.v * .10) * tr.curva * (dedo ? .85 : 1), vuA = lim((alvoU - J.u) * (dedo ? (J.ar ? 4 : mis(5.5, 4, g)) : 9.5), -maxL, maxL); J.vu = ac(J.vu, vuA, J.ar ? 7 : dedo ? mis(14, 7.5, g) : mis(17, 7.5, g), dt); J.u += J.vu * dt;
  const borda = Math.abs(J.u) - MEIA + .4; if (borda > 0 && !J.ar) { J.v *= 1 - .5 * dt; J.u -= Math.sign(J.u) * borda * 5 * dt; if (Math.random() < .5) po.solta(hx() + Math.sign(J.u) * .5, J.y + .2, -J.d, Math.sign(J.u) * 2, 3, -J.v * .6, .8, .6, .5); }
  const c0 = chao(J.u, J.d), dA = J.d; J.d += J.v * dt; const c1 = chao(J.u, J.d), vao = naFenda(J.u, J.d);
  if (!J.ar) { const gv = (c1 - c0) / dt; J.vy -= G * dt; const y = J.y + J.vy * dt, sol = c1 + (c0 - c1 > 6 ? -9 : 0);
    if (vao) { J.ar = true; J.pulou = false; J.arT = 0; J.y = y; }
    else if (J.y - c1 > 1.1 + J.v * dt * .6) { J.ar = true; J.arT = 0; J.pulou = false; J.rampa = true; J.manN = 0; J.y += J.vy * dt; J.st.rampas++; Som.pulo(); } // saiu da ponta da rampa
    else { J.y = c1; J.vy = J.gyv = lim(gv, -22, 14); } }
  else { J.arT += dt; J.vy -= G * dt; J.y += J.vy * dt; J.gyv = J.v * -.25;
    if (vao && J.y < altura(hx(), J.d) - 1.6) { fim('fenda'); return; } if (!vao && J.y <= c1) pousar(c1); }
  if (J.man) { J.man.k += dt / J.man.dur; if (J.man.k >= 1) { J.man = null; J.manN++; J.st.truques++; Som.truque(); soma(120 * J.manN, J.manN > 1 ? `Manobra x${J.manN}` : 'Manobra!', 'q'); carga(.26); } }
  // o que está no caminho
  const pe = J.y - altura(hx(), J.d), topo = pe + (J.deita > 0 && !J.ar ? .95 : 1.5); for (const o of itens) {
    if (o.fora) continue; if (o.t === 'bola') { const q = o.d - J.d; if (q < J.v * 2.6 && q > -12) { const n = o.u + o.lado * (q / J.v) * 6.4; o.m.position.x = centro(o.d) + n; o.m.position.y = altura(o.m.position.x, o.d) + 1.0; o.m.rotation.z = n * .9; o.uA = n; if (Math.random() < .3) po.solta(o.m.position.x, o.m.position.y - .7, o.m.position.z, 0, 1, 0, .8, .8, .5); } else { o.uA = o.u + o.lado * 16; o.m.position.x = centro(o.d) + o.uA; o.m.position.y = altura(o.m.position.x, o.d) + 1; } }
    const ou = o.uA ?? o.u, item = o.t === 'pacote' || o.t === 'ima' || o.t === 'escudo'; if (item) { o.m.rotation.y += dt * 2; o.m.position.y = altura(o.m.position.x, o.d) + 1 + Math.sin(J.t * 3 + o.d) * .12; }
    if (o.d < dA - .1 || o.d > J.d + (item ? .8 : .55)) continue; const du = Math.abs(J.u - ou), over = o.hw + .34 - du;
    if (item) { if (over > 0 && pe < o.h) { o.fora = true; o.m.visible = false; if (o.t === 'pacote') { if (J.pac < 5) { J.pac++; heroi.pacotes(J.pac); } soma(50, 'Encomenda!'); Som.poder(); } else { J[o.t] = o.t === 'ima' ? 11 : 22; aviso(o.t === 'ima' ? 'Ímã de guizos' : 'Escudo de gelo', 'q'); Som.poder(); } vibra(15); } continue; }
    if (o.t === 'portal') { o.fora = true; J.regN = true; if (J.pac) { J.st.entregas += J.pac; soma(J.pac * 250, `${J.pac} ${J.pac > 1 ? 'entregas' : 'entrega'}!`, 'q'); J.guizos += J.pac * 10; J.st.guizos += J.pac * 10; J.pac = 0; heroi.pacotes(0); Som.entrega(); carga(.5); } continue; } if (!o.hw) continue;
    if (o.t === 'passagem') { o.fora = true; if (topo > 1.32 && pe < 1.95) bateu(o, 9); else { soma(30); J.st.pulos += pe > 1.9 ? 1 : 0; carga(.06); } if (J.estado !== 'jogo') return; continue; }
    if (over > 0 && pe < o.h) { bateu(o, over); if (J.estado !== 'jogo') return; continue; }
    if (o.d <= J.d) { o.fora = true; if (over > 0) { J.st.pulos++; soma(25); carga(.07); } else if (over > -.8 && J.tropT > .5) { J.st.raspadas++; J.combo++; J.comboT = 4; soma(20 * Math.min(8, J.combo), J.combo > 1 ? `Raspando x${J.combo}` : 'Raspando!'); carga(.12); Som.desvio(Math.sign(ou - J.u) * .8); } }
  }
  for (const f of fendas) if (!f.ok && J.d > f.d + f.meia * 1.3) { f.ok = true; J.st.fendas++; J.st.pulos++; soma(40); carga(.1); }
  for (const m of moedas) { if (m.f) continue; const a = altura(centro(m.d) + m.u, m.d) + m.h, dd = m.d - J.d; if (J.ima > 0 && dd < 15 && dd > -3) { m.u = ac(m.u, J.u, 9, dt); m.h = ac(m.h, pe + .7, 9, dt); if (dd < 5) m.d = Math.max(m.d, J.d - .2); } if (dd > 1 || dd < -1.6 - J.v * dt) continue; if (Math.abs(m.u - J.u) < 1.15 && Math.abs(a - J.y - .7) < 1.35) { m.f = 1; J.guizos++; J.st.guizos++; J.pts += 5 * J.mult; J.seq = J.t - (J.seqT || 0) < .6 ? (J.seq || 0) + 1 : 0; J.seqT = J.t; Som.guizo(J.seq, lim((m.u - J.u) * .4, -.6, .6)); if (J.guizos % 25 === 0) carga(.15); } }
  J.comboT -= dt; if (J.comboT < 0) J.combo = 0; J.pts += J.v * dt * J.mult * (J.turbo > 0 ? 2 : 1); J.av = Math.min(60, J.av + dt * (J.turbo > 0 ? 8 : 2.3)); J.st.dist = J.d;
  const nr = regiao(J.d + 60); const rr = nr[2] > .5 ? nr[1] : nr[0]; if (rr !== J.reg) { J.reg = rr; const e = $('#lugar'); e.textContent = REGIOES[rr]; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  if (!S.viu) { const n = linhas.find(l => l.d > J.d); if (n && n.d - J.d < J.v * 1.8) { if (n.t === 'salto' && !J.a1) { J.a1 = 1; dica(movel ? 'Deslize para cima para pular' : 'Pule com ↑ ou espaço', 2.2); } if (n.t === 'passagem' && !J.a2) { J.a2 = 1; dica(movel ? 'Deslize para baixo para deitar' : 'Deite com ↓', 2.2); } } }
}
function pousar(c1) {
  const f = lim((J.gyv - J.vy) / 22, 0, 1); J.y = c1; J.vy = J.gyv; J.ar = false; J.rampa = false; if (J.man) { const k = J.man.k; J.man = null; if (k < .74) { tropecar(); return; } J.manN++; J.st.truques++; soma(120 * J.manN, 'Por um triz!', 'q'); carga(.26); }
  if (J.arT > .25) { Som.pouso(f); J.tremor = Math.max(J.tremor, f * .55); po.estouro(hx(), J.y + .1, -J.d, 8 + f * 18 | 0, 2 + f * 3.5, -J.v * .75); if (f > .5) vibra(20); if (J.arT > 1.1) soma(60, 'Belo salto!'); }
}
// piloto automático (só para testes): segue o caminho livre
function pilotar() { const n = linhas.find(l => l.d > J.d - .5); if (!n) return; alvoU = n.u; const q = n.d - J.d; if (n.t === 'salto' || n.t === 'fenda') { if (q < J.v * .42 && !J.ar) pular(); } else if (n.t === 'passagem' && q < J.v * .4) { if (J.ar) deitar(); J.deita = .3; } if (J.rampa && J.ar && J.arT > .05 && J.arT < .2) manobra('mortal'); if (robo === 'solto' || (J.embalo >= 1 && Math.random() < .01)) embalar(); }

// ---------- controles ----------
const teclas = {}; const MAPA = { ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir', ArrowDown: 'baixo', KeyS: 'baixo' };
addEventListener('keydown', e => { if (e.repeat) { if (MAPA[e.code] || e.code === 'Space') e.preventDefault(); return; } const k = MAPA[e.code]; if (J.estado === 'jogo') { if (k) { teclas[k] = true; dedo = false; if (k === 'baixo') deitar(); e.preventDefault(); } if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) { pular(); e.preventDefault(); } if (e.code === 'KeyQ' || e.code === 'KeyE') manobra('giro'); if (e.key === 'Shift') embalar(); if (e.code === 'Escape' || e.code === 'KeyP') pausar(); } else if (J.estado === 'pausa' && (e.code === 'Escape' || e.code === 'KeyP')) voltar(); else if ((J.estado === 'menu' || J.estado === 'placar') && (e.code === 'Enter' || e.code === 'Space') && document.activeElement?.tagName !== 'BUTTON' && $('#loja').hidden) { e.preventDefault(); comecar(); } if (e.code === 'KeyM') trocaSom(); });
addEventListener('keyup', e => { const k = MAPA[e.code]; if (k) { teclas[k] = false; if (k !== 'baixo') teclas.solta = true; } });
let P = null, ultToque = 0; tela.addEventListener('pointerdown', e => { if (J.estado !== 'jogo') return; tela.setPointerCapture(e.pointerId); const t = performance.now(); P = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, t, usado: false, u: J.u, andou: 0, tm: e.timeStamp }; dedo = true; alvoU = J.u + J.vu * .06; });
tela.addEventListener('pointermove', e => { if (!P || P.id !== e.pointerId || J.estado !== 'jogo') return; const dx = e.clientX - P.x, w = Math.min(innerWidth, 560), dy = e.clientY - P.oy, dX = e.clientX - P.ox, t = performance.now(); const sy = Math.abs(e.clientY - P.y), rap = Math.min(1, Math.abs(dx) / Math.max(4, e.timeStamp - P.tm) / 1.1), ganho = (10 + 7 * rap) * (sy > Math.abs(dx) * 1.3 ? .25 : 1); // devagar = ajuste fino; rápido = desvio largo; gesto para cima ou para baixo quase não vira
  P.andou += Math.abs(dx) + sy; P.x = e.clientX; P.y = e.clientY; P.tm = e.timeStamp; alvoU = lim(alvoU + dx / w * ganho, -MEIA - .6, MEIA + .6); if (t - P.t > 240) { P.t = t; P.ox = e.clientX; P.oy = e.clientY; P.usado = false; } const m = 30; if (!P.usado) { if (dy < -m && -dy > Math.abs(dX) * .9) { P.usado = true; pular(); } else if (dy > m && dy > Math.abs(dX) * .9) { P.usado = true; deitar(); } else if (J.ar && Math.abs(dX) > 95) { P.usado = true; manobra('giro'); } } });
const sobe = e => { if (!P || P.id !== e.pointerId) return; const t = performance.now(); if (P.andou < 14) { if (t - ultToque < 330) { embalar(); ultToque = 0; } else ultToque = t; } P = null; }; tela.addEventListener('pointerup', sobe); tela.addEventListener('pointercancel', sobe);
function pausar() { if (J.estado !== 'jogo') return; J.estado = 'pausa'; Som.musica(false); for (const k in teclas) teclas[k] = false; mostra('pausa'); } function voltar() { J.estado = 'jogo'; Som.musica(true); mostra('hud'); }
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); }); addEventListener('blur', () => { for (const k in teclas) teclas[k] = false; });

// ---------- telas ----------
function mostra(q) { for (const id of ['menu', 'hud', 'pausa', 'fim', 'loja']) $('#' + id).hidden = id !== q && !(id === 'hud' && q === 'pausa'); $('#avisos').hidden = q !== 'hud'; if (q === 'menu') pintaMenu(); }
function pintaMenu() { $('#mRec').textContent = S.recorde ? S.recorde.toLocaleString('pt-BR') : 'primeira descida'; $('#mGui').textContent = S.guizos.toLocaleString('pt-BR'); $('#mNiv').textContent = 'x' + (1 + (S.nivel - 1) * .25).toLocaleString('pt-BR'); $('#mMis').innerHTML = listaMis() || '<li class="ok">Todas cumpridas</li>'; }
function irMenu() { J.estado = 'menu'; zerar(); Som.musica(true); mostra('menu'); }
let vitr = 0; function abreLoja() { vitr = TRENOS.findIndex(t => t.id === S.treno); J.estado = 'menu'; mostra('loja'); pintaLoja(); }
function pintaLoja() { const t = TRENOS[vitr], tem = S.trenos.includes(t.id); heroi.trocar(t); $('#lGui').textContent = S.guizos.toLocaleString('pt-BR'); $('#lNome').textContent = t.nome; $('#lTxt').textContent = t.txt; const b = (n, v) => `<li><span>${n}</span><i><u style="width:${lim((v - .8) / .55 * 100, 12, 100)}%"></u></i></li>`; $('#lAtr').innerHTML = b('Velocidade', t.vel * 1.12) + b('Curva', t.curva) + b('Salto', t.pulo); const k = $('#lAcao'); k.textContent = t.id === S.treno ? 'Em uso' : tem ? 'Usar este' : `Comprar por ${t.preco.toLocaleString('pt-BR')} guizos`; k.disabled = t.id === S.treno || (!tem && S.guizos < t.preco); $('#lFalta').textContent = !tem && S.guizos < t.preco ? `Faltam ${(t.preco - S.guizos).toLocaleString('pt-BR')} guizos` : ''; }
const aoClicar = (q, f) => $(q).addEventListener('click', e => { Som.iniciar(); Som.toque(); f(e); });
aoClicar('#bJogar', comecar); aoClicar('#bDeNovo', comecar); aoClicar('#bMenu', irMenu); aoClicar('#bSair', irMenu); aoClicar('#bPausa', pausar); aoClicar('#bVolta', voltar); aoClicar('#bLoja', abreLoja); aoClicar('#bLoja2', () => { irMenu(); abreLoja(); }); aoClicar('#bEmb', embalar); aoClicar('#lFecha', () => { heroi.trocar(treno()); mostra('menu'); }); aoClicar('#lAnt', () => { vitr = (vitr + 3) % 4; pintaLoja(); }); aoClicar('#lProx', () => { vitr = (vitr + 1) % 4; pintaLoja(); });
aoClicar('#lAcao', () => { const t = TRENOS[vitr]; if (!S.trenos.includes(t.id)) { if (S.guizos < t.preco) return; S.guizos -= t.preco; S.trenos.push(t.id); Som.entrega(); } S.treno = t.id; salvar(); pintaLoja(); });
const pintaSom = () => document.querySelectorAll('.som').forEach(b => { b.textContent = Som.ligado ? 'Som ligado' : 'Som desligado'; b.setAttribute('aria-pressed', Som.ligado); }); function trocaSom() { Som.iniciar(); Som.alternar(); pintaSom(); } document.querySelectorAll('.som').forEach(b => b.addEventListener('click', trocaSom)); pintaSom();
const H = {}; function escreve(id, v, f) { if (H[id] !== v) { H[id] = v; f($(id), v); } } const txt = (e, v) => e.textContent = v;
function pintaHud() { escreve('#hPts', Math.floor(J.pts).toLocaleString('pt-BR'), txt); escreve('#hDist', Math.max(0, Math.floor(J.d - 14)) + ' m', txt); escreve('#hGui', J.guizos, txt); escreve('#hPac', J.pac, (e, v) => { e.textContent = v + '/5'; e.parentNode.classList.toggle('tem', v > 0); }); escreve('#hEmb', Math.round(J.embalo * 50), (e, v) => e.style.transform = `scaleX(${v / 50})`); escreve('#bEmb', J.embalo >= 1 && J.turbo <= 0, (e, v) => e.classList.toggle('on', v)); escreve('#hAv', Math.round((1 - J.av / 60) * 40), (e, v) => { e.style.transform = `scaleX(${v / 40})`; e.parentNode.parentNode.classList.toggle('mal', v > 18); }); escreve('#hPod', (J.escudo > 0 ? 'Escudo ' + Math.ceil(J.escudo) + ' s  ' : '') + (J.ima > 0 ? 'Ímã ' + Math.ceil(J.ima) + ' s' : ''), txt); }

// ---------- câmera e desenho ----------
const alvoC = V(), posC = V(), velV = V(); let fov = 60, tAnt = 0, tempo = 0, cx = 0, rolC = 0, entra = 0, chC = 0;
function ajustar() { const w = innerWidth, h = innerHeight; cam.aspect = w / h; R.setPixelRatio(1); R.setSize(w, h, false); Vis.ajustar(w, h, Math.min(devicePixelRatio || 1, movel ? 1.6 : 1.75)); } addEventListener('resize', ajustar); ajustar();
function camera(dt) {
  const pe = cam.aspect < 1, x = hx();
  if (J.estado === 'menu') { const loja = !$('#loja').hidden, a = loja ? tempo * .25 : .62 + Math.sin(tempo * .16) * .22, r = pe ? 4.3 : 3.9; posC.set(x + Math.sin(a) * r * (pe ? .9 : 1), J.y + (pe ? 1.55 : 1.25), -J.d - Math.cos(a) * r); posC.y = Math.max(posC.y, altura(posC.x, -posC.z) + .5); alvoC.set(x, J.y + (pe ? (loja ? .35 : .15) : .78), -J.d); if (!pe) { const l = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(loja ? 1.0 : 1.25); alvoC.add(l); } cam.position.copy(posC); cam.up.set(0, 1, 0); cam.lookAt(alvoC); fov = cam.fov = pe ? 56 : 46; cam.updateProjectionMatrix(); entra = 1; return; }
  let X = x, Y = J.y, D = J.d; if (J.estado === 'fim' || J.estado === 'placar') { const s = soltos[1]; if (s) { X = s.g.position.x; Y = s.g.position.y - .8; D = -s.g.position.z; } else Y = J.yF; }
  J.camY = ac(J.camY, Y - descida(D), J.ar ? 4.5 : 10, dt); const yb = descida(D) + J.camY, v = J.v / 42, tras = (pe ? 6.2 : 4.9) + v * 1.0, alto = (pe ? 2.95 : 2.15) + (J.ar ? .5 : 0); cx = ac(cx, X - centro(D), 9, dt);
  const dB = D - tras; posC.set(centro(dB) + cx * .86, yb + alto + tras * .10, -dB); let ch = altura(posC.x, dB) + 1.2; for (const r of rampas) { const q = (dB - r.d) / RAMPA.comp; if (q > -.5 && q < 1.35 && Math.abs(posC.x - centro(dB) - r.u) < RAMPA.meia + 2) ch = Math.max(ch, altura(centro(dB) + r.u, dB) + RAMPA.alto * suave(-.5, .9, q) + 1.5); } chC = ch > chC ? ac(chC, ch, 16, dt) : ac(chC, ch, 5, dt); if (posC.y < ch) posC.y = Math.max(posC.y, Math.min(ch, chC + 1)); alvoC.set(centro(D + 9) + cx * .92, yb + (pe ? .75 : .95) - 9 * .22, -(D + 9));
  if (entra > 0) { entra = Math.max(0, entra - dt / 1.5); const k = entra * entra * (3 - 2 * entra), a = .62 + (1 - k) * 2.5, r = 4.2; posC.lerp(V(X + Math.sin(a) * r, Y + 1.5, -D - Math.cos(a) * r), k); alvoC.lerp(V(X, Y + .8, -D), k); }
  const s = (J.tremor ** 2 + Math.max(0, .55 - J.av / 60) * .10 + (J.turbo > 0 ? .02 : 0)) * (calmo ? .2 : 1), q = tempo * 37; posC.x += Math.sin(q) * s * .22; posC.y += Math.sin(q * 1.3 + 1) * s * .2; cam.position.copy(posC); rolC = ac(rolC, -J.vu * .0042, 5, dt); cam.up.set(0, 1, 0); cam.lookAt(alvoC); cam.rotateZ((calmo ? .3 : 1) * rolC + Math.sin(q * .9) * s * .03);
  fov = ac(fov, (pe ? 66 : 56) + v * 11 + (J.turbo > 0 ? 11 : 0), 3, dt); cam.fov = fov; cam.updateProjectionMatrix();
}
const COR_SULCO = new THREE.Color('#8fa0c4'), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E4 = new THREE.Euler(), UM = V(1, 1, 1), P4 = V();
function quadro(dt) {
  tempo += dt; let clipe = 'dpSenta', gira = 0, piao = 0;
  if (J.estado === 'jogo') { const n = Math.max(1, Math.ceil(dt / (1 / 90))); for (let i = 0; i < n && J.estado === 'jogo'; i++) passo(dt / n); ter.atualizar(J.d, LONGE); gerar(J.d + LONGE * .72); if ((tDica -= dt) < 0) $('#dica').classList.remove('on'); pintaHud(); }
  else if (J.estado === 'fim') { J.tF += dt; if (J.causa === 'fenda') { J.vy -= 20 * dt; J.y += J.vy * dt; J.d += J.v * dt * .25; J.v *= 1 - dt * 2; } else { const s = soltos[1].g.position; for (let i = 0; i < 2; i++) if (Math.random() < .6) po.solta(s.x, s.y - .3, s.z, rnd(-2, 2), rnd(1, 3), rnd(-3, 0), .9, .8, .5); } J.vu = ac(J.vu, 0, 4, dt); if (J.tF > 2.3) encerrar(); }
  if (J.estado !== 'pausa') fis.passo(dt); J.tremor = Math.max(0, J.tremor - dt * 1.8);
  for (const l of [itens, linhas, moedas]) for (let i = l.length; i--;) if (l[i].d < J.d - 26) { if (l === itens) solta(l[i]); l.splice(i, 1); } for (let i = fendas.length; i--;) if (fendas[i].d < J.d - 40) { cena.remove(fendas[i].m); fendas[i].m.geometry.dispose(); fendas.splice(i, 1); } for (let i = rampas.length; i--;) if (rampas[i].d < J.d - 40) rampas.splice(i, 1);
  for (const o of itens) if (o.hw && o.d < J.d - (o.hw > 6 ? 1.3 : 2.6) && J.estado === 'jogo') o.m.visible = false; // o que já passou não tampa a câmera
  // boneca, cachorro e trenó
  const jogo = J.estado === 'jogo' || J.estado === 'pausa', x = hx(), inc = (chao(J.u, J.d + 1) - chao(J.u, J.d - 1)) / 2, dc = (centro(J.d + 1) - centro(J.d - 1)) / 2;
  if (J.estado !== 'pausa') { J.arfa = ac(J.arfa, J.ar ? lim(J.vy / Math.max(12, J.v) * .6, -.6, .35) : Math.atan(lim(inc, -.6, .5)), J.ar ? 4 : 18, dt); J.rola = ac(J.rola, -J.vu / 17 * .40, 9, dt); J.yaw = ac(J.yaw, -Math.atan2(J.vu * .85 + dc * Math.max(J.v, 4), Math.max(J.v, 4)), 11, dt); }
  if (J.man) { const k = J.man.k, e = k * k * (3 - 2 * k); J.man.t === 'mortal' ? gira = e * 6.283 : piao = e * 6.283 * J.man.s; }
  if (J.estado === 'menu') clipe = Math.sin(tempo * .45) > .55 ? 'dpAcena' : 'dpSenta'; else if (J.estado === 'jogo') clipe = J.man ? 'dpManobra' : J.deita > 0 && !J.ar ? 'dpDeita' : J.ar ? 'dpSalta' : 'dpSenta'; else if (soltos.length) clipe = 'dpManobra';
  if (J.estado === 'pausa') clipe = heroi.a.clipe; if (J.estado !== 'pausa') heroi.atualizar(dt, { x, y: J.y + .01, z: -J.d, yaw: J.yaw, rola: J.rola, arfa: J.arfa, gira, piao, v: J.estado === 'menu' ? 3 : J.v, ar: J.ar, vy: J.vy - J.gyv, gelo: gelo(J.d), parado: J.estado === 'menu', clipe, escudo: J.escudo > 0 });
  // neve levantada pelas lâminas e pela avalanche
  if (jogo && J.estado !== 'pausa') { const a = Math.abs(J.vu) / 15, n = J.ar ? 0 : (.25 + a * 2.2 + (J.turbo > 0 ? 1.4 : 0)) * J.v * dt * (movel ? .9 : 1.7); for (let i = 0; i < n + Math.random() - .5; i++) { const l = a > .12 ? -Math.sign(J.vu) : Math.random() < .5 ? -1 : 1; po.solta(x + l * .34 + rnd(-.1, .1), J.y + .06, -J.d + rnd(-.3, .9), l * (1 + a * 5.5) * rnd(.4, 1), 1 + a * 3.4 * Math.random(), -J.v * (.55 + Math.random() * .25), .34 + a * .5, .55, .42 + a * .3, 6); }
    if (!J.ar) for (const l of [0, 1]) { const e = (l - .5) * .68, xx = x + e * Math.cos(J.yaw), dd = J.d - .9; sul.marcar(l, centro(dd) + J.u + e, altura(centro(dd) + J.u + e, dd) + .025, -dd, .085 + a * .10); } else sul.solta(); }
  const per = J.estado === 'menu' ? .05 : lim(1 - J.av / 60, 0, 1), eng = J.estado === 'fim' || J.estado === 'placar' ? lim((J.tF - .5) / 1.2, 0, 1) : 0;
  if (jogo && J.estado !== 'pausa' && per > .3) { const n = (per - .3) * 150 * dt; for (let i = 0; i < n + Math.random() - .5; i++) { const l = Math.random() < .5 ? -1 : 1, u = J.u * .8 + l * rnd(3.0, 8.5) * (1.2 - per * .6), d = J.d - rnd(0, 5); po.solta(centro(d) + u, altura(centro(d) + u, d) + rnd(0, 1.3), -d, -l * rnd(0, 3), rnd(1, 5), -J.v * (1.05 + per * .35), 2.4 + per * 3.4, 1.0, .92, 1.5); } }
  if (eng && J.estado === 'fim' && J.causa !== 'fenda') for (let i = 0; i < 3; i++) { const c = cam.position; po.solta(c.x + rnd(-5, 5), c.y + rnd(-2.5, 1.5), c.z + rnd(-1, 1), rnd(-2, 2), rnd(-1, 2), -rnd(8, 17), 4.5, 1.3, .55, .6); } $('#branco').style.opacity = J.estado === 'fim' ? lim((J.tF - 1.7) / .55, 0, 1) * .6 : J.estado === 'placar' ? .35 : 0;
  // guizos girando
  let n = 0; for (const m of moedas) { if (m.f || m.d > J.d + 190 || m.d < J.d - 2 || n >= 220) continue; const X = centro(m.d) + m.u; M4.compose(P4.set(X, altura(X, m.d) + m.h + Math.sin(tempo * 3 + m.d) * .07, -m.d), Q4.setFromEuler(E4.set(Math.sin(tempo * 5 + m.d) * .25, tempo * 2.4 + m.d * .3, 0)), UM); guizos.setMatrixAt(n++, M4); } guizos.count = n; guizos.instanceMatrix.needsUpdate = true;
  ceu.aplicar(J.d); R.toneMappingExposure = ceu.agora.expo; camera(dt); ceu.seguir(cam, heroi.raiz.position, tempo); if (ceu.farol.intensity > 0) { ceu.farol.position.set(x, J.y + 1.5, -J.d - .9); ceu.farol.target.position.set(centro(J.d + 18) + J.u, J.y - 4.2, -J.d - 18); }
  cen.atualizar(J.d, tempo); velV.set(0, J.estado === 'jogo' ? J.vy : 0, J.estado === 'jogo' ? -J.v : 0); flocos.atualizar(tempo, cam, velV, ceu.agora.luz); const sb = ceu.agora.nev.clone().multiplyScalar(.62); po.atualizar(J.estado === 'pausa' ? 0 : dt, R.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)), ceu.agora.luz, sb); sul.m.uniforms.uC.value.copy(sb).lerp(COR_SULCO, .7 * (1 - ceu.agora.noite * .6)).multiplyScalar(1 - ceu.agora.noite * .35); sul.m.uniforms.uL.value.copy(ceu.agora.luz);
  uNeve.uT.value = tempo; Vis.efeito({ aberracao: J.turbo > 0 ? .9 : jogo ? Math.max(0, J.v / 42 - .55) * .5 : 0 }); Som.atualizar({ v: jogo ? lim(J.v / 46, 0, 1) : 0, curva: J.vu / 16, ar: J.ar, gelo: gelo(J.d), perigo: J.estado === 'fim' ? 1 : J.estado === 'placar' ? .12 : per, turbo: J.turbo > 0 ? 1 : 0, jogo: J.estado === 'jogo' }); Vis.render();
}
// a qualidade baixa sozinha quando trava; aqui ela volta a subir depois de alguns segundos lisos
let calmaT = 0, subidas = 0, nivAnt = 2; function recupera(ms) { if (Vis.nivel < nivAnt) calmaT = 0; nivAnt = Vis.nivel; if (Vis.nivel > 1 || subidas > 3) return; calmaT = ms < 20 ? calmaT + ms / 1000 : Math.max(0, calmaT - .4); if (calmaT > 5) { calmaT = 0; subidas++; Vis.nivel++; nivAnt = Vis.nivel; ajustar(); } }
function laco(t) { requestAnimationFrame(laco); const dt = Math.min(.05, (t - tAnt) / 1000 || .016); tAnt = t; if (!document.hidden && !laco.para) { recupera(dt * 1000); quadro(dt * escala); } }
heroi.trocar(treno()); zerar(); mostra('menu');
marco('montanha'); { const l = Object.keys(TIPO).map(t => poe(t, 0, 22)), f = malhaFenda({ d: 30, meia: 2 }); cena.add(f); const rt = R.getRenderTarget(); R.setRenderTarget(Vis.composer.renderTarget1); const pronto = R.compileAsync(cena, cam); R.setRenderTarget(rt); await Promise.race([pronto, new Promise(r => setTimeout(r, 9000))]).catch(() => {}); marco('materiais'); quadro(.016); cena.remove(f); for (const o of l) { itens.splice(itens.indexOf(o), 1); solta(o); } }
 $('#carrega').classList.add('foi'); setTimeout(() => $('#carrega').remove(), 700); requestAnimationFrame(laco);
// para os testes
marco('aquecer'); window.__driftpeak = { MARCO, J, S, Vis, R, cena, cam, Som, quadro, comecar, zerar, fim, pular, deitar, manobra, embalar, laco, heroi, itens: () => itens, linhas: () => linhas, robo: v => robo = v, dedo: v => dedo = v, alvo: v => alvoU = v, sorteia: v => aula = v, irPara(d) { zerar(d); J.estado = 'jogo'; J.v = velAlvo(d); J.av = 60; J.entra = 0; entra = 0; mostra('hud'); } };
