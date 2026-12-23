/* Zen.Audio: toda a música e todos os efeitos, criados na hora (Web Audio, nenhum arquivo).

   Caminho do som:
     pads ─► filtro passa-baixa (LFO) ─► balanço (LFO) ─┐
     sinos, brisa ──────────────────────────────────────┴─► MÚSICA ─┐
     efeitos dos jogos ──────────────────────────────────► EFEITOS ─┴─► MESTRE ─► compressor ─► saída
     música e efeitos também mandam um pouco para o ECO (vai e volta) e para a SALA (reverberação)

   Os efeitos usam as notas do acorde que a música está tocando naquele momento,
   por isso qualquer peça girada ou forma atingida soa afinada com o fundo.         */
(() => {
'use strict';

// alto-falante de celular quase não reproduz graves: ali o som precisa ser mais agudo e mais forte
const PEQUENO = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 600);
const MAX_VOZES = PEQUENO ? 48 : 80;          // efeitos ao mesmo tempo
const ACORDE_SEG = 15, ENTRA = 5, SAI = 9;    // duração, entrada e saída de cada acorde do pad
const ALEA = (a, b) => a + Math.random() * (b - a);
const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);

/* Cada ambiente: acordes (notas MIDI), escala de cinco notas (em semitons) e a nota que a inicia. */
const AMBIENTES = {
  menu: { acordes: [[50, 57, 61, 64, 66], [43, 50, 57, 59, 66], [47, 54, 57, 62, 64], [45, 52, 57, 59, 64]], escala: [0, 2, 4, 7, 9], base: 62, sino: .7 },
  loop: { acordes: [[50, 57, 61, 64, 66], [47, 54, 57, 61, 64], [43, 50, 57, 59, 66], [45, 52, 57, 59, 64], [52, 59, 62, 66, 67], [43, 54, 57, 59, 62]], escala: [0, 2, 4, 7, 9], base: 62, sino: 1 },
  okay: { acordes: [[41, 48, 52, 57, 60], [45, 52, 55, 60, 62], [48, 55, 59, 62, 64], [43, 50, 57, 59, 64], [50, 57, 60, 64, 65], [41, 48, 55, 57, 64]], escala: [0, 2, 4, 7, 9], base: 60, sino: .55, pad: .5 }
};
const TOM_GRUPO = [0, -2, 3, 1, -4];          // cada grupo de 10 fases muda de tom

const cfg = { musica: .7, efeitos: .8, mudo: false };
let ctx = null, G = null;                     // contexto e "nós" fixos
let cena = AMBIENTES.menu, nomeCena = 'menu', grupo = 0, hora = 'facil';
let acordeAtual = cena.acordes[0], passo = 0, proxAcorde = 0, proxSino = 0, padAtivo = [];
let vozes = 0, relogio = 0, vigia = null, refeitos = 0, sono = 0;

/* ======================= contexto e ligação ======================= */

// Chamado a cada gesto. O navegador só libera som com um gesto e, no celular,
// o gesto só vale quando o dedo SOLTA a tela (touchend/click).
function iniciar() {
  if (cfg.mudo && !ctx) return;
  if (ctx && !precisaRefazer()) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  montar();
  volumes(true);
  passo = 0; proxAcorde = ctx.currentTime + .05; proxSino = ctx.currentTime + 6; padAtivo = []; vozes = 0;
  clearInterval(relogio); relogio = setInterval(agendar, 400);
  agendar();
  if (ctx.state !== 'running') retomar();
}
function retomar() { const p = ctx.resume(); if (p) p.catch(() => {}); }

// Depois de uma ligação ou de outro app, o áudio do celular às vezes diz que toca
// mas o relógio dele está parado. Dois toques com o relógio parado = refaz tudo.
function precisaRefazer() {
  if (document.hidden || cfg.mudo) return false;
  const tocando = ctx.state === 'running', agora = performance.now();
  if (!tocando && ctx.state !== 'closed') retomar();
  if (!vigia || vigia.tocando !== tocando || vigia.t !== ctx.currentTime) { vigia = { tocando, t: ctx.currentTime, em: agora }; return false; }
  if (agora - vigia.em < 2500 || refeitos >= 3) return false;
  refeitos++; vigia = null;
  const velho = ctx; ctx = G = null;
  if (velho.state !== 'closed') velho.close().catch(() => {});
  return true;
}

function ganho(v, destino) { const g = ctx.createGain(); g.gain.value = v; if (destino) g.connect(destino); return g; }
function filtro(tipo, f, q = .7, db = 0) { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; b.gain.value = db; return b; }
function lado(pan) {
  if (!ctx.createStereoPanner) return ctx.createGain();
  const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); return p;
}
function lfo(freq, alcance, alvo) { const o = ctx.createOscillator(), g = ganho(alcance, alvo); o.frequency.value = freq; o.connect(g); o.start(); }
function limitador(limiar, razao, ataque, solta) { const c = ctx.createDynamicsCompressor(); c.threshold.value = limiar; c.knee.value = 8; c.ratio.value = razao; c.attack.value = ataque; c.release.value = solta; return c; }

function montar() {
  G = {};
  // saída
  G.final = ganho(PEQUENO ? .72 : .85, ctx.destination);
  const teto = limitador(-9, 16, .002, .22); teto.connect(G.final);
  const comp = limitador(-18, 3, .012, .35);
  if (PEQUENO) comp.connect(filtro('highpass', 120)).connect(filtro('highshelf', 500, .7, 5)).connect(ganho(2.6)).connect(teto);
  else comp.connect(teto);
  G.mestre = ganho(0, comp);
  G.musica = ganho(0, G.mestre);
  G.efeitos = ganho(0, G.mestre);

  // ECO: dois atrasos que se alternam entre os lados, cada volta mais abafada
  G.eco = ganho(1);
  const a = ctx.createDelay(2), b = ctx.createDelay(2), pa = lado(-.55), pb = lado(.55), volta = ganho(.44), abafa = filtro('lowpass', 2300, .3);
  a.delayTime.value = .46; b.delayTime.value = .69;
  G.eco.connect(a); a.connect(b); b.connect(abafa).connect(volta).connect(a);
  a.connect(pa).connect(ganho(.5, G.mestre)); b.connect(pb).connect(ganho(.42, G.mestre));
  lfo(.11, .0016, a.delayTime); lfo(.083, .0019, b.delayTime);      // leve ondulação, como fita

  // SALA: reverberação feita de ruído que se apaga
  const n = ctx.sampleRate * 3.4 | 0, imp = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); let s = 0; for (let i = 0; i < n; i++) { s += ((Math.random() * 2 - 1) - s) * .34; d[i] = s * Math.pow(1 - i / n, 2.7); } }
  G.sala = ctx.createConvolver(); G.sala.buffer = imp; G.sala.connect(ganho(.34, G.mestre));

  // os envios da música passam pelo volume da música (assim o eco também obedece a ele)
  G.musica.connect(ganho(.3, G.eco)); G.musica.connect(ganho(.5, G.sala));
  G.efeitos.connect(ganho(.2, G.eco)); G.efeitos.connect(ganho(.36, G.sala));

  // PAD: passa-baixa que abre e fecha devagar + volume que respira
  G.corte = filtro('lowpass', PEQUENO ? 1350 : 780, .5);
  G.respira = ganho(.85, G.musica);
  G.pad = ganho(1); G.pad.connect(G.corte).connect(G.respira);
  lfo(.062, PEQUENO ? 420 : 300, G.corte.frequency); lfo(.041, 130, G.corte.frequency); lfo(.053, .14, G.respira.gain);

  // BRISA: ruído bem baixo, filtrado, indo e vindo
  const m = ctx.sampleRate * 6 | 0, x = ctx.sampleRate * .4 | 0, buf = ctx.createBuffer(1, m, ctx.sampleRate), d = buf.getChannelData(0), bruto = new Float32Array(m + x);
  for (let i = 0, u = 0; i < m + x; i++) { u = (u + .03 * (Math.random() * 2 - 1)) / 1.03; bruto[i] = u * 3; }
  for (let i = 0; i < m; i++) d[i] = i < x ? bruto[i] * Math.sqrt(i / x) + bruto[m + i] * Math.sqrt(1 - i / x) : bruto[i];   // emenda sem estalo
  const s = ctx.createBufferSource(), bf = filtro('bandpass', 620, .5), bg = ganho(.03, G.musica);
  s.buffer = G.ruido = buf; s.loop = true; s.connect(bf).connect(bg); s.start();
  lfo(.071, 240, bf.frequency); lfo(.047, .02, bg.gain);
  if (nomeCena === 'okay') ambientar();
}

/* ======================= música ======================= */

function agendar() {
  if (!ctx || ctx.state !== 'running' || cfg.mudo || cfg.musica <= 0) return;
  const t = ctx.currentTime;
  if (t >= proxAcorde - .5) tocarAcorde(Math.max(t + .05, proxAcorde));
  if (nomeCena === 'okay') { jardimVivo(t); return; }          // o jardim troca os sinos por koto, flauta e bichos
  if (t >= proxSino - .5) {
    const q = Math.max(t + .05, proxSino), notas = escalaDoAcorde(), k = Math.floor(Math.random() * notas.length), p = ALEA(-.6, .6);
    sinoFundo(hz(notas[k]), q, .05 * cena.sino, p);
    if (Math.random() < .4) sinoFundo(hz(notas[(k + 2) % notas.length]), q + ALEA(.35, .8), .034 * cena.sino, -p);
    proxSino = q + ALEA(4.5, 9.5);
  }
}
function tocarAcorde(t) {
  const tom = TOM_GRUPO[grupo], lista = cena.acordes;
  acordeAtual = lista[passo % lista.length].map(n => n + tom); passo++;
  proxAcorde = t + ACORDE_SEG;
  padAtivo = padAtivo.filter(v => v.fim > t);
  acordeAtual.forEach((n, i) => vozPad(hz(n), t, i));
  if (PEQUENO) {                                            // notas a mais no agudo, que o celular consegue tocar
    vozPad(hz(acordeAtual[2] + 12), t, 5);
    if (nomeCena === 'okay') { vozPad(hz(acordeAtual[3] + 12), t, 3); vozPad(hz(acordeAtual[4] + 12), t, 4); }
  }
}
function vozPad(f, t, i) {
  const g = ganho(0, null), p = lado((i % 2 ? 1 : -1) * .16 * i), v = [.105, .1, .085, .075, .06, .05][i] * (cena.pad || 1), fim = t + ACORDE_SEG + SAI;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + ENTRA + i * .5);
  g.gain.setValueAtTime(v, t + ACORDE_SEG - 1);
  g.gain.linearRampToValueAtTime(0, fim);
  g.connect(p).connect(G.pad);
  for (const [tipo, det, q] of [['triangle', -5, 1], ['triangle', 6, .8], ['sawtooth', 2, .16]]) {
    const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = det + ALEA(-2, 2);
    o.connect(ganho(q, g)); o.start(t); o.stop(fim + .05);
    padAtivo.push({ o, g, fim });
  }
  // solta os nós quando a última nota acaba
  padAtivo[padAtivo.length - 1].o.onended = () => { g.disconnect(); p.disconnect(); };
}
function sinoFundo(f, t, v, pan) {
  nota(f, t, 4.2, v, { destino: G.musica, pan, ataque: .02 });
  nota(f * 2.003, t, 2.4, v * .3, { destino: G.musica, pan, ataque: .02 });
}

// notas do acorde atual, espalhadas na região média e aguda (para os efeitos)
function escalaDoAcorde() {
  const r = [];
  for (let m = 64; m <= 88; m++) if (acordeAtual.some(n => (m - n) % 12 === 0)) r.push(m);
  return r;
}
// escala de cinco notas que sobe com o combo; no topo, fica ondulando entre as notas mais agudas
function notaDoCombo(c) {
  const e = cena.escala, TOPO = 14;
  let i = Math.max(0, c | 0);
  if (i > TOPO) { const k = (i - TOPO) % 8; i = TOPO - (k < 4 ? k : 8 - k); }
  return hz(cena.base + TOM_GRUPO[grupo] + e[i % 5] + 12 * Math.floor(i / 5));
}

/* ======================= timbres ======================= */

const pronto = () => !!ctx && ctx.state === 'running' && !cfg.mudo && cfg.efeitos > 0;

function nota(f, t, dur, v, { tipo = 'sine', ataque = .006, pan = 0, ate = 0, destino = G.efeitos } = {}) {
  if (vozes >= MAX_VOZES) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), p = lado(pan);
  o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur * .7);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(p).connect(destino);
  vozes++; o.onended = () => { vozes--; p.disconnect(); };
  o.start(t); o.stop(t + dur + .03);
}
// vidro: um oscilador treme a frequência do outro (FM) e o brilho se apaga antes do corpo
function vidro(f, t, dur, v, pan = 0, brilho = 1) {
  if (vozes >= MAX_VOZES) return;
  const o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain(), p = lado(pan);
  o.frequency.value = f; m.frequency.value = f * 3.51;
  mg.gain.setValueAtTime(f * 1.5 * brilho, t); mg.gain.exponentialRampToValueAtTime(f * .02, t + dur * .35);
  m.connect(mg).connect(o.frequency);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(p).connect(G.efeitos);
  vozes++; o.onended = () => { vozes--; p.disconnect(); mg.disconnect(); };
  o.start(t); m.start(t); o.stop(t + dur + .03); m.stop(t + dur + .03);
}
// lâmina de madeira (kalimba): corpo, harmônico curto e um estalinho
function lamina(f, t, v, pan = 0, dur = 1.5) {
  nota(f, t, dur, v, { pan, ataque: .004 });
  nota(f * 2, t, dur * .55, v * (PEQUENO ? .42 : .26), { pan, ataque: .004 });
  nota(f * 5.43, t, .09, v * .16, { pan, ataque: .002 });
}
function sopro(t, dur, v, f0, f1, pan = 0) {
  if (vozes >= MAX_VOZES) return;
  const s = ctx.createBufferSource(), b = filtro('bandpass', f0, 1.1), g = ctx.createGain(), p = lado(pan);
  s.buffer = G.ruido; s.playbackRate.value = 3;
  b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(b).connect(g).connect(p).connect(G.efeitos);
  vozes++; s.onended = () => { vozes--; p.disconnect(); };
  s.start(t, Math.random() * 3, dur * 3 + .2); s.stop(t + dur + .03);
}

/* ======================= sons do jardim (Estilingue Zen) ======================= */

/* Cada batida é calculada como a peça vibra de verdade: um material é a lista dos seus tons
   [altura, força, segundos até sumir], mais o estalo do toque. Fica pronta uma vez e toca mais grave ou mais aguda. */
const MATERIAIS = {
  ceramica: { f: 660, seg: 1.7, tons: [[1, 1, .42], [1.007, .4, .5], [2.74, .5, .24], [5.12, .28, .1], [8.3, .16, .04]], estalo: .35, abafa: .5, dura: .0025 },
  madeira:  { f: 330, seg: .7, tons: [[1, 1, .11], [2.71, .42, .045], [5.2, .22, .02], [.5, .25, .06]], estalo: .5, abafa: .18, dura: .005 },
  pedra:    { f: 980, seg: .45, tons: [[1, .8, .045], [1.47, .7, .04], [2.21, .6, .03], [3.13, .45, .024], [4.7, .35, .014]], estalo: .8, abafa: .7, dura: .006 },
  bambu:    { f: 392, seg: .8, tons: [[1, 1, .1], [1.03, .5, .15], [2.92, .4, .04], [5.6, .18, .018]], estalo: .6, abafa: .3, dura: .014 },
  tigela:   { f: 262, seg: 6, tons: [[1, 1, 1.7], [1.005, .8, 1.6], [2.73, .5, 1], [2.745, .35, .95], [5.2, .2, .5], [8.4, .08, .22]], estalo: .05, abafa: .1, dura: .01 }
};
const prontas = {};
function gravada(nome, seg, faz) { if (prontas[nome] && prontas[nome].sampleRate === ctx.sampleRate) return prontas[nome]; const sr = ctx.sampleRate, n = seg * sr | 0, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); faz(d, sr, n); let m = 1e-6; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < n; i++) d[i] *= .9 / m; return prontas[nome] = b; }
function batida(nome) {
  const M = MATERIAIS[nome]; return gravada(nome, M.seg, (d, sr, n) => {
    for (const [r, a, q] of M.tons) { const w = 2 * Math.PI * M.f * r / sr, fase = r * 1.7; if (M.f * r > sr * .45) continue; const e = Math.exp(-1 / sr / q), c1 = 2 * e * Math.cos(w), c2 = -e * e, sobe = sr * .0012, fimT = Math.min(n, sr * q * 9 | 0); let y1 = a * Math.sin(fase - w) / e, y2 = a * Math.sin(fase - 2 * w) / e / e; for (let i = 0; i < fimT; i++) { const y = c1 * y1 + c2 * y2; y2 = y1; y1 = y; d[i] += i < sobe ? y * i / sobe : y; } }
    let u = 0; for (let i = 0; i < n && i < sr * M.dura * 8; i++) { u += ((Math.random() * 2 - 1) - u) * M.abafa; d[i] += u * M.estalo * 2.4 * Math.exp(-i / sr / M.dura); }
    for (let i = 0, k = Math.min(n, sr * .04 | 0); i < k; i++) d[n - 1 - i] *= i / k;
  });
}
// corda dedilhada (koto): um beliscão que dá voltas e se amacia a cada uma
const koto = () => gravada('koto', 3, (d, sr, n) => { const P = Math.round(sr / 261.63), c = new Float32Array(P); let u = 0; for (let i = 0; i < P; i++) { u += ((Math.random() * 2 - 1) - u) * .55; c[i] = u; } for (let i = 0; i < P; i++) d[i] = c[i] - .6 * c[(i + P - (P / 7 | 0)) % P]; for (let i = P; i < n; i++) d[i] = .9965 * (.5 * d[i - P] + .5 * d[i > P ? i - P - 1 : 0]); for (let i = 0; i < 6000 && i < n; i++) d[n - 1 - i] *= i / 6000; });
// elástico solto: corda grossa que afrouxa enquanto vibra
const elastico = () => gravada('elastico', .55, (d, sr, n) => { let a = 0; for (let i = 0; i < n; i++) { const t = i / sr; a += 2 * Math.PI * 118 * (1 + .5 * Math.exp(-t * 22)) / sr; for (let h = 1; h < 10; h++) d[i] += Math.sin(a * h) / Math.pow(h, .8) * Math.exp(-t * (9 + h * 3.2)); d[i] *= Math.min(1, t * 900); } });
// riacho: centenas de bolhas pequenas, cada uma um "plim" que sobe. Dá a volta sem emenda
// Feito em pedacinhos, entre um quadro e outro, porque a conta é longa
function riacho(pronto) {
  const sr = ctx.sampleRate, n = 6 * sr | 0; if (prontas.riacho && prontas.riacho.sampleRate === sr) return pronto(prontas.riacho);
  const d = new Float32Array(n), x = sr * .5 | 0; let k = 0, u = 0, v = 0, i = 0;
  const bolha = (f, a, q, i0) => { let w = 0; const m = q * 3.6 * sr | 0, p = 2 * Math.PI * f / sr, cai = Math.exp(-1 / sr / q); for (let i = 0; i < m; i++) { w += p * (1 + i / sr * 5); d[(i0 + i) % n] += a * Math.sin(w) * Math.min(1, i / sr * 700); a *= cai; } };
  (function parte() {
    if (!ctx || ctx.sampleRate !== sr) return; const ate = performance.now() + 5;
    while (k < 300 && performance.now() < ate) { k++; const g = Math.random(); bolha(380 + 1500 * g * g, (.12 + Math.random() * .5) * (1 - g * .6), .012 + Math.random() * .03 * (1.2 - g), Math.random() * n | 0); }
    while (k >= 300 && i < n + x && performance.now() < ate) for (let z = 0; z < 4000 && i < n + x; z++, i++) { u += ((Math.random() * 2 - 1) - u) * .16; v += (u - v) * .02; const s = (u - v) * .32; if (i < n) d[i] += i < x ? s * i / x : s; else d[i - n] += s * (1 - (i - n) / x); }
    if (i < n + x) return setTimeout(parte, 8);
    pronto(gravada('riacho', 6, r => r.set(d)));
  })();
}
const grilos = () => gravada('grilos', 6, (d, sr, n) => { for (const [f, cada, a, o] of [[4150, .82, 1, 0], [4480, 1.13, .5, .3], [3900, 1.47, .35, .7]]) for (let t0 = o; t0 < 5.7; t0 += cada) for (let k = 0; k < 4; k++) { const i0 = (t0 + k * .038) * sr | 0, m = .026 * sr | 0; for (let i = 0; i < m && i0 + i < n; i++) d[i0 + i] += a * Math.sin(2 * Math.PI * f * i / sr) * Math.sin(Math.PI * i / m) * (.55 + k * .15); } });
function tocar(buf, taxa, t, v, pan = 0, destino = G.efeitos, corta = 0) {
  if (vozes >= MAX_VOZES) return; const s = ctx.createBufferSource(), g = ganho(v), p = lado(pan); s.buffer = buf; s.playbackRate.value = taxa;
  (corta ? s.connect(filtro('lowpass', corta)) : s).connect(g).connect(p).connect(destino); vozes++; s.onended = () => { vozes--; p.disconnect(); }; s.start(t);
}
const bater = (nome, f, t, v, pan = 0, destino) => tocar(batida(nome), f / MATERIAIS[nome].f, t, v, pan, destino);
const dedilha = (midi, t, v, pan = 0, destino = G.musica) => tocar(koto(), hz(midi) / 261.63, t, v, pan, destino, 3200);

/* O que se ouve em cada jardim: areia, musgo, bambu, lago, outono. No Difícil é fim de tarde: grilos no lugar dos pássaros */
const JARDIM = [{ agua: 0, folhas: .5, passaros: .7 }, { agua: .3, folhas: .35, passaros: 1 }, { agua: .16, folhas: 1, passaros: .45, fonte: 1 }, { agua: 1, folhas: .25, passaros: .55, fonte: .6 }, { agua: 0, folhas: .85, passaros: .35 }];
let proxFrase = 0, proxFlauta = 0, proxBicho = 0, proxFonte = 0;
function ambientar() {
  if (!ctx || !G) return; const t = ctx.currentTime, on = nomeCena === 'okay', J = JARDIM[grupo], tarde = hora === 'dificil';
  if (on && !G.jardim) {
    const meu = ctx, laco = (faz, taxa, nos, quando) => { const g = ganho(0, G.musica); setTimeout(() => ctx === meu && faz(buf => { if (ctx !== meu) return; const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = taxa; nos.reduce((a, b) => a.connect(b), s).connect(g); s.start(0, Math.random() * 2); }), quando); return g; };
    const vento = filtro('bandpass', 2600, .45); lfo(.09, 900, vento.frequency); const rajada = ganho(.6); lfo(.063, .34, rajada.gain); lfo(.17, .16, rajada.gain);
    G.jardim = { agua: laco(riacho, 1, [filtro('highpass', 220)], 520), folhas: laco(f => f(G.ruido), 2.2, [vento, rajada], 0), grilos: laco(f => f(grilos()), 1, [], 620) };
    // deixa as batidas prontas aos poucos, para a primeira não engasgar
    [() => batida('ceramica'), () => batida('madeira'), () => batida('pedra'), () => batida('bambu'), elastico, koto, () => batida('tigela')].forEach((faz, i) => setTimeout(() => { if (ctx) faz(); }, 60 + i * 60));
    proxFrase = t + 4; proxFlauta = t + 16; proxBicho = t + 3; proxFonte = t + 9;
  }
  if (!G.jardim) return; const vai = (g, v) => g.gain.setTargetAtTime(on ? v : 0, t, 1.4);
  vai(G.jardim.agua, J.agua * .2); vai(G.jardim.folhas, J.folhas * .3); vai(G.jardim.grilos, tarde ? .035 : 0);
}
function flauta(midi, t, dur, v) {                              // sopro de bambu: ataque com ar, vibrato que chega depois
  if (vozes >= MAX_VOZES) return; const f = hz(midi), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ganho(0), p = lado(.25), vib = ctx.createOscillator(), vg = ganho(0);
  o.frequency.setValueAtTime(f * .97, t); o.frequency.exponentialRampToValueAtTime(f, t + .18); o2.frequency.value = f * 2; vib.frequency.value = 4.7; vg.gain.setValueAtTime(0, t + .5); vg.gain.linearRampToValueAtTime(f * .009, t + dur * .7); vib.connect(vg).connect(o.frequency);
  o.connect(g); o2.connect(ganho(.16, g)); const s = ctx.createBufferSource(), b = filtro('bandpass', f * 2, 2.5); s.buffer = G.ruido; s.loop = true; s.playbackRate.value = 3; s.connect(b).connect(ganho(.5, g));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .22); g.gain.setValueAtTime(v, t + dur * .6); g.gain.linearRampToValueAtTime(0, t + dur); g.connect(p).connect(G.musica);
  vozes++; o.onended = () => { vozes--; p.disconnect(); }; for (const x of [o, o2, vib, s]) { x.start(t); x.stop(t + dur + .05); }
}
function passaro(t, v) {
  const pan = ALEA(-.7, .7), pia = (f, f2, d, em, k = 1) => nota(f, t + em, d, v * k, { ate: f2, pan, ataque: d * .3, destino: G.musica }), q = Math.random();
  if (q < .4) { const f = ALEA(2500, 3200), n = 2 + Math.random() * 4 | 0; for (let i = 0; i < n; i++) pia(f * (1 + (i % 2) * .12), f * 1.28, .1, i * .17); }          // piu-piu curto
  else if (q < .75) { const f = ALEA(2000, 2500); pia(f, f * 1.03, .42, 0, .8); pia(f * 1.34, f * 1.12, .2, .46); pia(f * .9, f * 1.25, .16, .7, .8); }              // assobio longo e volta
  else { const f = ALEA(3300, 3900); for (let i = 0; i < 9; i++) pia(f * (1 - i * .018), f * .86, .05, i * .062, .55 + i * .05); }                                    // trinado
}
function jardimVivo(t) {
  const J = JARDIM[grupo], tarde = hora === 'dificil', q = t + .1;
  if (t >= proxFrase) { const n = escalaDoAcorde().filter(m => m < 82), k = 2 + Math.random() * 3 | 0; let i = Math.random() * n.length | 0, em = q; for (let j = 0; j < k; j++) { dedilha(n[i], em, ALEA(.13, .2), ALEA(-.35, .35)); if (Math.random() < .22) dedilha(n[i] - 12, em + .02, .11); i = Math.max(0, Math.min(n.length - 1, i + (Math.random() < .5 ? -1 : 1) * (1 + (Math.random() < .3)))); em += [.32, .48, .64, .96][Math.random() * 4 | 0]; } proxFrase = em + ALEA(4.5, 8); }
  if (t >= proxFlauta) { const n = escalaDoAcorde().filter(m => m >= 67 && m <= 81), i = Math.random() * (n.length - 1) | 0; flauta(n[i + 1], q, 1.9, .034); flauta(n[i], q + 1.75, 3, .03); proxFlauta = t + ALEA(26, 42); }
  if (!tarde && t >= proxBicho) { passaro(q, .028 * J.passaros); proxBicho = t + ALEA(4, 11) / (.4 + J.passaros); }
  if (J.fonte && t >= proxFonte) { bater('bambu', 232, q + .5, .2 * J.fonte, .45, G.musica); bater('bambu', 224, q + .66, .07 * J.fonte, .45, G.musica); proxFonte = t + ALEA(19, 31); }     // fonte de bambu: enche, vira e bate na pedra
}

/* ======================= efeitos ======================= */

const ultimo = {};
const cedo = (nome, seg) => { const t = ctx.currentTime; if (t - (ultimo[nome] ?? -9) < seg) return true; ultimo[nome] = t; return false; };

const efeitos = {
  toque() { const t = ctx.currentTime; nota(hz(acordeAtual[2] + 24), t, .32, .07); },

  /* LOOP ZEN: cada rotação, uma nota do acorde que está no ar.
     coluna/linha (0 a 1) escolhem o lado e a altura; volta (0 a 3) sobe o arpejo. */
  girar(coluna = .5, linha = .5, volta = 0) {
    const t = ctx.currentTime, n = escalaDoAcorde();
    const i = (Math.round((1 - linha) * (n.length - 4)) + volta) % n.length;
    lamina(hz(n[Math.max(0, i)]), t, .22, (coluna - .5) * 1.1);
    sopro(t, .12, .035, 900, 1700, (coluna - .5) * 1.1);
  },
  // duas pontas se encontraram
  encaixar(coluna = .5) { if (cedo('encaixar', .05)) return; const n = escalaDoAcorde(); vidro(hz(n[n.length - 2]), ctx.currentTime + .05, .9, .035, (coluna - .5) * 1.1, .5); },
  // circuito fechado: acorde cristalino que se abre
  fechar() {
    const t = ctx.currentTime + .04, n = escalaDoAcorde(), q = n.filter((_, i) => i % 2 === 0).slice(0, 6);
    q.forEach((m, i) => { vidro(hz(m), t + i * .11, 4.4 - i * .2, .17 - i * .012, (i % 2 ? 1 : -1) * .13 * i, .8); });
    nota(hz(acordeAtual[0] + 12), t, 4, .12, { ataque: .25 }); nota(hz(acordeAtual[1] + 12), t, 4, .08, { ataque: .3 });
    q.slice(-3).forEach((m, i) => vidro(hz(m + 12), t + .95 + i * .16, 2.4, .026, (i - 1) * .5, .4));
  },

  /* RICOCHET ZEN */
  // puxando o estilingue: um tiquinho a cada novo ponto de força (0 a 1)
  esticar(forca = 0) { if (cedo('esticar', .06)) return; const t = ctx.currentTime; for (let i = 0; i < 3; i++) tocar(batida('madeira'), 1.5 + forca * 1.1 + i * .12, t + i * .021, .035 + forca * .04, 0, G.efeitos, 2600); sopro(t, .09, .05 + forca * .06, 700 + forca * 500, 1100 + forca * 900); },     // borracha rangendo
  soltar(forca = .5) { const t = ctx.currentTime; tocar(elastico(), .95 + forca * .3, t, .24 + forca * .16); sopro(t, .3, .25 + forca * .3, 500, 1900); },
  // o seixo rolando na areia: ligado durante o voo
  rolar(liga) {
    if (!G.rola) { if (!liga) return; const s = ctx.createBufferSource(), b = filtro('bandpass', 1500, .6), r = ganho(.7); G.rola = ganho(0, G.efeitos); s.buffer = G.ruido; s.loop = true; s.playbackRate.value = 3.4; lfo(13, .22, r.gain); lfo(7.3, .16, r.gain); s.connect(b).connect(r).connect(G.rola); s.start(); }
    G.rola.gain.setTargetAtTime(liga ? (PEQUENO ? .05 : .09) : 0, ctx.currentTime, liga ? .05 : .16);
  },
  /* cada ricochete sobe um degrau da escala. combo: quantos já houve neste lançamento.
     tipo: 'alvo' (cerâmica) ou o material da barreira: 'madeira', 'pedra', 'bambu' */
  ricochete(combo = 0, tipo = 'alvo', forca = .7, pan = 0) {
    if (cedo('ric' + tipo, .025)) return;
    const t = ctx.currentTime, f = notaDoCombo(combo), v = .45 + .55 * Math.min(1, forca);
    if (tipo === 'alvo') { bater('ceramica', notaDoCombo(Math.min(9, combo)) * 2, t, .27 * v, pan); bater('pedra', 1500, t, .05 * v, pan); sopro(t + .03, .5, .07 * v, 2600, 1200, pan); }   // a cerâmica e as pétalas
    else if (tipo === 'pedra') { bater('pedra', 820 + (f % 90), t, .3 * v, pan); bater('madeira', 190, t, .1 * v, pan); }
    else { const b = tipo === 'bambu' ? 'bambu' : 'madeira'; bater(b, notaDoCombo(Math.min(6, combo)), t, .36 * v, pan); }
  },
  // tudo apagado: acorde final que resolve na nota do ambiente
  limpar(combo = 0) {
    const t = ctx.currentTime + .05, r = cena.base + TOM_GRUPO[grupo];
    bater('tigela', hz(r), t, .3); bater('tigela', hz(r + 7), t + .35, .1, .2);                        // tigela tibetana e um arpejo de koto
    [0, 7, 12, 16, 19, 24].forEach((s, i) => dedilha(r + s, t + .12 + i * .13, .26 - i * .018, (i % 2 ? 1 : -1) * .1 * i, G.efeitos));
    if (combo > 6) [28, 31].forEach((s, i) => dedilha(r + s, t + 1.05 + i * .2, .12, i ? .5 : -.5, G.efeitos));
  },
  // lançamento que não limpou tudo: duas notas calmas descendo, sem tom de castigo
  quase() { const t = ctx.currentTime, r = cena.base + TOM_GRUPO[grupo]; dedilha(r + 7, t, .24, -.1, G.efeitos); dedilha(r + 4, t + .3, .22, .1, G.efeitos); }
};

/* ======================= volumes ======================= */

const curva = v => Math.pow(Math.max(0, Math.min(1, v)), 1.5);
function volumes(inicio) {
  // iPhone: 'playback' toca mesmo com a chavinha de silencioso; mudo, deixa a música de outros apps em paz
  try { if (navigator.audioSession) navigator.audioSession.type = cfg.mudo ? 'ambient' : 'playback'; } catch (e) { /* sem esse ajuste */ }
  if (!ctx) return;
  const t = ctx.currentTime;
  G.mestre.gain.setTargetAtTime(cfg.mudo ? 0 : 1, t, inicio ? .6 : .15);
  G.musica.gain.setTargetAtTime(curva(cfg.musica) * .5, t, .15);
  G.efeitos.gain.setTargetAtTime(curva(cfg.efeitos) * 1.5, t, .08);
  clearTimeout(sono);
  if (cfg.mudo) sono = setTimeout(() => { if (cfg.mudo && ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }, 1200);   // poupa bateria
  else if (ctx.state !== 'running' && !document.hidden) retomar();
}

/* ======================= o que os outros arquivos usam ======================= */

const Audio = {
  iniciar,
  /* ajustar({ musica: 0..1, efeitos: 0..1, mudo: true/false }), qualquer combinação */
  ajustar(novo) {
    const semMusica = cfg.musica <= 0, eraMudo = cfg.mudo;
    for (const k of ['musica', 'efeitos']) if (Number.isFinite(novo[k])) cfg[k] = Math.max(0, Math.min(1, novo[k]));
    if (typeof novo.mudo === 'boolean') cfg.mudo = novo.mudo;
    if (eraMudo && !cfg.mudo && !ctx) iniciar();          // abriu o jogo no mudo e ligou o som agora
    if (ctx && semMusica && cfg.musica > 0 && proxAcorde < ctx.currentTime) proxAcorde = ctx.currentTime + .05;
    volumes();
  },
  get config() { return { ...cfg }; },
  /* cena('menu' | 'loop' | 'okay', fase 1..50): o tom muda a cada 10 fases.
     A troca é gradual: o acorde novo entra enquanto o antigo ainda se apaga. */
  cena(nome, fase = 1, dif = 'facil') {
    const g = nome === 'menu' ? 0 : Math.floor((Math.max(1, Math.min(50, fase)) - 1) / 10);
    if (!AMBIENTES[nome]) return;
    if (nome === nomeCena && g === grupo) { if (dif !== hora) { hora = dif; ambientar(); } return; }
    hora = dif;
    nomeCena = nome; cena = AMBIENTES[nome]; grupo = g; passo = 0;
    acordeAtual = cena.acordes[0].map(n => n + TOM_GRUPO[g]);
    if (!ctx) return;
    ambientar();
    const t = ctx.currentTime;
    for (const v of padAtivo) if (v.fim > t + 3) {
      const a = v.g.gain;
      if (a.cancelAndHoldAtTime) a.cancelAndHoldAtTime(t); else { const atual = a.value; a.cancelScheduledValues(t); a.setValueAtTime(atual, t); }
      a.linearRampToValueAtTime(0, t + 2.8);
      try { v.o.stop(t + 2.9); } catch (e) { /* já parou */ }
      v.fim = t + 2.9;
    }
    proxAcorde = t + .3; proxSino = Math.max(proxSino, t + 4);
  },
  // app em segundo plano
  dormir(sim) {
    vigia = null;
    if (!ctx || ctx.state === 'closed') return;
    if (sim) { const p = ctx.suspend(); if (p) p.catch(() => {}); } else if (!cfg.mudo) retomar();
  },
  get estado() { return ctx ? ctx.state : 'parado'; },
  // para os testes de volume
  get contexto() { return ctx; }, get saida() { return G && G.final; }, get mestre() { return G && G.mestre; }, get vozes() { return vozes; }, pequeno: PEQUENO
};
for (const nome of Object.keys(efeitos)) Audio[nome] = (...a) => { if (pronto()) efeitos[nome](...a); };

for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, iniciar, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => Audio.dormir(document.hidden));

Zen.Audio = Audio;
})();
