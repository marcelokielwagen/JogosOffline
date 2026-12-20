// Vitrine da Fase 1: mostra o motor 3D funcionando (atletas, ginásio, praia, efeitos, som, placar). Não é jogo e não está no menu.
import { Motor, suave } from './motor.js';
import { Atleta } from './atleta.js';
import { Ginasio, Praia, Rede, BolaVolei, prancha } from './cenarios.js';
import { Particulas, Rastro, Choques, Marcador } from './efeitos.js';
import { Audio3 as S } from './audio.js';
import { Hud } from './hud.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = s => document.querySelector(s), palcoEl = $('#palco');
const q = new URLSearchParams(location.search), M = new Motor($('#c'), { fixar: q.has('q') ? +q.get('q') : null }), H = new Hud(palcoEl); if (q.has('movel')) M.movel = true;
let perto = false, giro = 0, incl = 0, hiper = .4, atual = null;

const PELES = ['#f0bd98', '#d99a72', '#a86b45', '#6b4128', '#e8ad86', '#c48358'], CAB = ['#3a2114', '#1a120c', '#c98a3a', '#1a120c', '#7a3a1c', '#2a1a12'], TIPO = ['curto', 'espetado', 'curto', 'curto', 'longo', 'espetado'];
function efeitos(cena) { return { agua: new Particulas(cena, 700), luz: new Particulas(cena, 600, true), rastro: new Rastro(cena, { larg: .2 }), choque: new Choques(cena) }; }

// ---------- ginásio: uma jogada completa em repetição ----------
function cenaGinasio() {
  const G = Ginasio(M), c = G.cena, E = efeitos(c), rede = new Rede(), bola = BolaVolei(.125), alvo = new Marcador(c); c.add(rede.g, bola);
  const pos = [[-1.5, -3], [-1.5, 0], [-4.3, 3.3], [-6.4, -2.8], [-6.7, .4], [-6.3, 3.4]], T = [0, 1].map(t => pos.map(([x, z], i) => {
    const a = new Atleta({ sexo: 'ele', roupa: ['regata', 'short', 'tenis', 'joelheira'], cabelo: TIPO[(i + t * 2) % 6], numero: [7, 10, 4, 12, 1, 9][i] + t, meia: .30, altura: 1.04 + ((i * 7) % 5) * .012, leve: M.movel, cores: { pele: PELES[(i * 5 + t * 3) % 6], cabelo: CAB[(i * 5 + t * 3) % 6], camisa: t ? '#1f6fe0' : '#e5322d', detalhe: t ? '#ffffff' : '#ffe9a8', short: t ? '#0f2350' : '#7c1117', numero: '#ffffff', tenis: t ? '#eaf2ff' : '#fff5ea' } });
    if (t && i === 2) { x = -1.2; z = 3; } a.base = V(t ? -x : x, 0, t ? -z : z); a.frente = t ? -Math.PI / 2 : Math.PI / 2; a.raiz.position.copy(a.base); a.raiz.rotation.y = a.frente; a.olhar = bola.position; c.add(a.raiz); return a;
  })), [A, B] = T;
  const voa = (p0, p1, d, g = 9.8) => ({ p0: p0.clone(), v: p1.clone().sub(p0).divideScalar(d).add(V(0, .5 * g * d, 0)), g, d }), onde = (f, t, o) => o.copy(f.p0).addScaledVector(f.v, t).add(V(0, -.5 * f.g * t * t, 0));
  let t = 0, i = 0, voo = null, vt = 0, pl = [0, 0], modo = 0; const saque = V(8.6, 2.7, -1.2), passe = V(-6.15, .98, .4), leva = V(-.95, 2.36, -.35), bate = V(-.62, 3.10, 3.28), chao = V(5.6, .125, -1.1), tmp = V();
  const salta = (a, h, dur) => { a.salto = { t: 0, h, dur }; S.rangido(a.raiz.position.x / 9); }, anda = (a, x, z, d, clipe = 'correr') => { a.vai = { de: a.raiz.position.clone(), p: V(x, 0, z), t: 0, d }; a.ir(clipe, .12, 1.1); };
  const fita = [
    [0, () => { for (const a of [...A, ...B]) { a.raiz.position.copy(a.base); a.raiz.rotation.y = a.frente; a.ir('pronto', .3); a.vai = a.salto = null; } B[4].raiz.position.set(9.3, 0, -1.2); B[4].ir('armaCortada', .2); bola.position.copy(saque); voo = null; E.rastro.desliga(); G.animo = .18; S.apito(1); modo = 0; }],
    [.75, () => { B[4].sequencia([['cortada', .08, .35], ['pronto', .3, 1]]); voo = voa(saque, passe, 1.15); vt = 0; S.cortada(.6, .5); A[4].ir('manchete', .25); anda(A[4], -6.55, .4, .5, 'lateral'); }],
    [1.35, () => A[4].ir('manchete', .16)],
    [1.90, () => { A[4].sequencia([['mancheteSobe', .07, .3], ['pronto', .35, 2]]); voo = voa(passe, leva, 1.2); vt = 0; S.manchete(-.6, .9); E.agua.solta({ p: passe, n: 5, vida: .3, tam: .05, abre: .7, alfa: .5 }); H.nota('RECEPÇÃO', 'BOA'); hiper = Math.min(1, hiper + .25); anda(A[1], -1.1, -.35, .8); }],
    [2.75, () => { A[1].ir('toque', .2); anda(A[2], -2.35, 3.12, .95); }],
    [3.10, () => { A[1].sequencia([['toqueSobe', .07, .35], ['pronto', .35, 2]]); voo = voa(leva, bate, 1.18); vt = 0; S.toque(-.1, .9); S.perfeito(2); H.nota('LEVANTAMENTO', 'PERFEITO'); hiper = 1; anda(B[0], .52, 3.35, .55, 'lateral'); anda(B[1], .52, 2.55, .6, 'lateral'); }],
    [3.68, () => { A[2].ir('impulso', .14); S.carrega(.55); }],
    [3.86, () => { A[2].vai = { de: A[2].raiz.position.clone(), p: V(-1.12, 0, 3.05), t: 0, d: .42 }; A[2].ir('armaCortada', .2); salta(A[2], .82, .84); for (const b of [B[0], B[1]]) b.ir('impulso', .12); }],
    [4.04, () => { for (const b of [B[0], B[1]]) { b.ir('bloqueio', .16); salta(b, .58, .72); } modo = 1; M.cameraLenta(.45, .34); }],
    [4.28, () => { // cortada Hyper
      A[2].ir('cortada', .07); bola.position.copy(bate); voo = voa(bate, chao, .36, 6); vt = 0; E.rastro.liga(1); S.hyper(-.1); M.impacto(1, { lento: .22, dur: .5 }); H.clarao(.55); H.aviso('HYPER SHOT!', '', 1.2, '#ffd21f'); hiper = 0; E.choque.solta(bate, { raio: 2.4, cor: '#ffb040', dur: .5 }); E.luz.solta({ p: bate, v: V(5, -1.5, -2), abre: 7, n: 60, vida: .55, tam: .07, cor: ['#ffd27a', '#ff7a1e', '#fff3c0'], forma: 2, grav: 5, freio: 2, ganho: 2.2 }); A[2].brilhoT = 1; rede.bate(V(0, 2.4, 2.6), .22); }],
    [4.64, () => { S.quica(.5, 1); S.baque(.5, 1); M.impacto(.6); E.choque.solta(V(chao.x, .03, chao.z), { raio: 2.2, normal: V(0, 1, 0), cor: '#ffe9b0' }); E.agua.solta({ p: chao, v: V(1, 1.6, 0), abre: 2.4, n: 26, vida: .7, tam: .16, cor: '#f4e3c6', alfa: .45, grav: 1.5, freio: 3 }); voo = voa(chao, V(13.5, 3.2, -8.5), 1.15); vt = 0; E.rastro.desliga(); B[4].ir('mergulho', .16); B[4].raiz.position.set(6.9, 0, .2); S.vibra(1); S.apito(2); G.animo = 1; pl[0]++; G.escreve(pl[0], pl[1]); H.pontos(pl[0], pl[1]); modo = 2; }],
    [5.1, () => { H.aviso('PONTO!', 'cortada indefensável', 1.5); for (const a of A) a.ir('festeja', .25); B[0].ir('lamenta', .4); B[1].ir('lamenta', .5); B[3].ir('lamenta', .4); for (let k = 0; k < 5; k++) E.agua.solta({ p: V(-8 + k * 4, 7.5, -3), abre: 2.5, n: 34, vida: 4.5, tam: .07, cor: ['#e5322d', '#ffd21f', '#ffffff', '#1f9fe0', '#2fb56a'], grav: .9, freio: 1.2, forma: 1, caixa: 1.8 }); }],
    [8.6, () => { t = 0; i = 0; }],
  ];
  for (const a of A) a.ir('pronto', .01); H.placar('BRASIL', 'RIVAIS', '#e5322d', '#1f6fe0'); H.pontos(0, 0, 'SET 1');
  return { ...G, bola, A, B, E, torce() { G.animo = 1; S.vibra(1); },
    impacto() { const p = bola.position; S.hyper(0); M.impacto(1, { lento: .25, dur: .4 }); H.clarao(.5); E.choque.solta(p, { raio: 2.2 }); E.luz.solta({ p, abre: 8, n: 60, vida: .6, tam: .07, cor: ['#ffd27a', '#ff7a1e', '#fff3c0'], forma: 2, grav: 5, freio: 2, ganho: 2.2 }); rede.bate(V(0, 2, p.z * .5), .4); S.rede(0); },
    atualiza(dt, tt, real) {
      t += dt; while (i < fita.length && t >= fita[i][0]) { const k = i++; fita[k][1](); if (i === 0) break; }
      if (voo) { vt += dt; onde(voo, vt, bola.position); if (bola.position.y < .125) { bola.position.y = .125; } bola.rotation.x += dt * 9; bola.rotation.z -= dt * 6; }
      const falta = voo && vt < voo.d ? 1 - vt / voo.d : 0; if (voo && vt < voo.d && modo < 2) { onde(voo, voo.d, tmp); alvo.mostra(tmp.x, tmp.z, falta, .8); } else alvo.esconde(); alvo.atualiza(dt);
      for (const a of [...A, ...B]) { if (a.vai) { const v = a.vai; v.t = Math.min(1, v.t + dt / v.d); const k = v.t * v.t * (3 - 2 * v.t), y = a.raiz.position.y; a.raiz.position.lerpVectors(v.de, v.p, k); a.raiz.position.y = y; if (v.t >= 1) { a.vai = null; if (a.clipe === 'lateral' || a.clipe === 'correr') a.ir('pronto', .15); } } if (a.salto) { const s = a.salto; s.t += dt / s.dur; if (s.t >= 1) { a.salto = null; a.raiz.position.y = 0; a.sequencia([['impulso', .08, .12], ['pronto', .25, 1]]); S.baque(a.raiz.position.x / 9, .25); } else a.raiz.position.y = 4 * s.h * s.t * (1 - s.t); } if (a.brilhoT) { a.brilhoT = Math.max(0, a.brilhoT - real * 1.2); a.brilho('#ff8a1e', a.brilhoT * 1.4); } a.atualiza(dt); }
      rede.atualiza(dt); E.agua.atualiza(dt); E.luz.atualiza(dt); E.rastro.atualiza(dt, bola.position, M.camera.cam); E.choque.atualiza(dt, M.camera.cam); if (E.rastro.forca > .5 && dt) E.luz.solta({ p: bola.position, abre: .8, n: 3, vida: .35, tam: .10, cor: ['#ff7a1e', '#ffd27a'], grav: 0, ganho: 1.6 });
      G.atualiza(dt, tt); if (modo < 2) G.animo = suave(G.animo, .18, 1, dt); H.energia(hiper); S.ambiente('torcida', .10 + G.animo * .16);
      const C = M.camera, b = bola.position; C.rola = 0; C.macia = 3.2;
      if (perto) { const a = A[4].raiz.position; C.pos.set(a.x + 2.6 * Math.sin(1.2 + giro), 1.5 + incl, a.z + 2.6 * Math.cos(1.2 + giro)); C.alvo.set(a.x, 1.25, a.z); C.fov = 36; }
      else if (modo === 1) { C.macia = 7; C.pos.set(-4.4, 1.5, 7.6); C.alvo.set(-.4, 2.45, 2.9); C.fov = 40; C.rola = -.05; }
      else { const zx = b.x * .42; C.pos.set(zx + Math.sin(giro) * 12, 4.4 + incl * 3 + Math.max(0, b.y - 3) * .25, 3 + Math.cos(giro) * 11.2); C.alvo.set(zx * 1.15, 1.75 + b.y * .16, -.6); C.fov = 46 - Math.min(5, Math.abs(b.x) * .5); }
      G.sol.segue(0, 0);
    } };
}

// ---------- praia: atletas dos outros esportes ----------
function cenaPraia() {
  const P = Praia(M), c = P.cena, E = efeitos(c), L = [
    { sexo: 'ele', roupa: ['short'], cabelo: 'longo', cores: { cabelo: '#c98a3a', pele: '#d99a72', short: '#ff5a2a', detalhe: '#ffe14a', olho: '#3a78b8' } },
    { sexo: 'ela', roupa: [], macacao: 'curto', cabelo: 'rabo', cores: { cabelo: '#4a2616', pele: '#c48358', camisa: '#12c5b0', detalhe: '#ffffff', macacao: '#16204a' } },
    { sexo: 'ele', roupa: ['moletom', 'calca', 'tenis'], cabelo: 'espetado', cores: { pele: '#6b4128', cabelo: '#1a120c', camisa: '#ffb020', detalhe: '#ffffff', short: '#31507f', tenis: '#e5322d' } },
    { sexo: 'ela', roupa: ['camisa', 'short', 'tenis', 'joelheira'], cabelo: 'rabo', chapeu: 'capacete', cores: { pele: '#f0bd98', cabelo: '#b5502a', camisa: '#e0348c', short: '#16204a', chapeu: '#ffd21f', detalhe: '#ffffff', olho: '#2f7a4a' } },
    { sexo: 'ele', roupa: ['camisa', 'short', 'tenis'], chapeu: 'bone', cabelo: 'curto', numero: 8, cores: { pele: '#e8ad86', camisa: '#1f9fe0', short: '#f4f6fa', detalhe: '#0f2350', chapeu: '#e5322d', tenis: '#ffd21f' } },
  ].map((o, i) => { const a = new Atleta({ ...o, leve: M.movel }); a.raiz.position.set((i - 2) * 1.35, 0, 1.2 + Math.abs(i - 2) * .22); a.raiz.rotation.y = -(i - 2) * .12; c.add(a.raiz); return a; });
  const pr = prancha('#fff6e0', '#ff5a2a', '#12a5c9'); pr.position.set(-3.45, .80, 1.35); pr.rotation.set(-Math.PI / 2 - .05, 0, .04); c.add(pr); const MV = ['parado', 'base', 'correr', 'agachaBase', 'festeja', 'aereo', 'aplaude', 'vibra']; let m = 0, prox = 3.2; L[0].ir('parado'); L[1].ir('base'); L[2].ir('aplaude'); L[4].ir('festeja');
  return { ...P, E, L, torce() { S.vibra(.7); for (const a of L) a.ir('festeja', .25); prox = 4; }, mov() { m = (m + 1) % MV.length; L.forEach((a, i) => a.ir(MV[m], .25 + i * .05)); H.nota(MV[m].toUpperCase()); prox = 6; },
    impacto() { const p = V(0, .3, .2); S.espirro(0, 1); M.impacto(.7, { lento: .3, dur: .5 }); for (let k = -3; k <= 3; k++) E.agua.solta({ p: V(k * .9, .1, -.6), v: V(k * .4, 5.5, 1.2), abre: 2.6, n: 60, vida: 1.1, tam: .13, cor: ['#ffffff', '#d8fbff', '#9feef0'], alfa: .85, grav: 9.8, freio: .6, forma: 0, caixa: .3 }); for (let k = 0; k < 4; k++) E.agua.solta({ p, v: V(0, 5, 1), abre: 4, n: 30, vida: 1, tam: .05, cor: '#ffffff', grav: 9.8, forma: 2 }); },
    atualiza(dt, t) { P.atualiza(dt, t); if ((prox -= dt) < 0) { prox = 2.6 + Math.random() * 2; L[Math.random() * 5 | 0].ir(MV[Math.random() * MV.length | 0], .35); } for (const a of L) { a.olhar = M.camera.cam.position; const ar = a.clipe === 'aereo'; a.raiz.position.y = suave(a.raiz.position.y, ar ? .55 + Math.sin(t * 2) * .06 : 0, 7, dt); a.atualiza(dt); } E.agua.atualiza(dt); E.luz.atualiza(dt); E.choque.atualiza(dt, M.camera.cam); E.rastro.atualiza(dt, V(), M.camera.cam); S.ambiente('mar', .34 + .12 * Math.sin(t * .95), 620 + 260 * Math.sin(t * .95)); S.ambiente('vento', .03);
      const C = M.camera, g = giro + Math.sin(t * .12) * .22, d = perto ? 3.1 : 8.4; C.macia = 4; C.rola = 0; C.pos.set(Math.sin(g) * d, 1.55 + incl * 2, 1.2 + Math.cos(g) * d); C.alvo.set(0, perto ? 1.35 : 1.25, 1); C.fov = perto ? 40 : 38; P.sol.segue(0, 0); } };
}

// ---------- troca de cena e botões ----------
function troca(qual) { S.calar(); H.semPlacar(); giro = incl = 0; atual = qual === 'praia' ? cenaPraia() : cenaGinasio(); M.abrir(atual); atual.atualiza(0, M.t, 0); M.camera.corta(); S.local(qual === 'praia' ? 'praia' : 'ginasio'); for (const b of document.querySelectorAll('[data-a=ginasio],[data-a=praia]')) b.setAttribute('aria-pressed', b.dataset.a === qual); }
let tubo = false; const acao = { ginasio: () => troca('ginasio'), praia: () => troca('praia'), impacto: () => atual.impacto(), lenta: () => { M.cameraLenta(.18, 1.6); H.velocidade(1); setTimeout(() => H.velocidade(0), 1600); }, torcida: () => atual.torce(), mov: () => { if (!atual.mov) troca('praia'); atual.mov(); }, perto: b => { perto = !perto; giro = 0; b.setAttribute('aria-pressed', perto); }, tubo: b => { tubo = !tubo; S.abafar(tubo ? 1 : 0); b.setAttribute('aria-pressed', tubo); }, som: b => { S.mudo(!S.eMudo()); b.setAttribute('aria-pressed', !S.eMudo()); } };
$('#bar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.iniciar(); S.clique(); acao[b.dataset.a](b); });
let ar = null; palcoEl.addEventListener('pointerdown', e => { S.iniciar(); ar = [e.clientX, e.clientY]; palcoEl.setPointerCapture(e.pointerId); }); palcoEl.addEventListener('pointermove', e => { if (!ar) return; giro -= (e.clientX - ar[0]) * .006; incl = Math.max(-.35, Math.min(1, incl + (e.clientY - ar[1]) * .005)); ar = [e.clientX, e.clientY]; }); palcoEl.addEventListener('pointerup', () => ar = null); palcoEl.addEventListener('pointercancel', () => ar = null);
document.addEventListener('visibilitychange', () => S.pausar(document.hidden));
let n = 0, u = performance.now(); (function mede() { requestAnimationFrame(mede); n++; const a = performance.now(); if (a - u > 800) { $('#info').textContent = Math.round(n * 1000 / (a - u)) + ' quadros/s · qualidade ' + ['leve', 'média', 'alta'][M.nivel]; n = 0; u = a; } })();
setTimeout(() => { try { troca(q.get('cena') || 'ginasio'); M.iniciar(); $('#carga').classList.add('some'); } catch (e) { console.error(e); $('#carga').textContent = 'Este aparelho não conseguiu abrir o 3D.'; } }, 60);
window.__v = { M, H, S, acao, get atual() { return atual; }, set perto(v) { perto = v; }, set giro(v) { giro = v; } };
