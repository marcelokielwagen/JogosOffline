// Trilha progressiva do Galatic Pinball: uma música só, original, que cresce com as missões.
// Cada instrumento é gravado uma vez por código (sem arquivos) e toca em volta contínua; o jogo só abre e fecha os volumes e
// o filtro. Missão 1 = festa ouvida do lado de fora; missão 6 (Reentrada) = tudo aberto, com o refrão.
// Letra cantada pelo robô: "Eu vou voar, lá na lua / eu vou voar até o sol" e, no refrão, "Sobe, sobe mais".
const TAXA = 32000;
export const ACORDES = [[56, 60, 63, 67], [58, 62, 65, 70], [55, 58, 62, 65], [55, 60, 63, 70], [56, 60, 63, 67], [58, 62, 65, 67], [55, 60, 63, 67], [53, 56, 60, 67]];
const BAIXO = [44, 46, 43, 48, 44, 46, 48, 41];
const hz = n => 440 * Math.pow(2, (n - 69) / 12), curva = k => { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) c[i] = Math.tanh((i / 511.5 - 1) * k) / Math.tanh(k); return c; };
const VOGAIS = { a: [820, 1250, 2650], e: [470, 2000, 2700], i: [310, 2350, 3050], o: [500, 900, 2500], u: [340, 760, 2350] };
// [passo, nota, duração, vogais, consoante]
const ESTROFE = [
  [[2, 67, 2, 'eu'], [4, 70, 5, 'ou', 'v'], [10, 67, 2, 'o', 'v'], [12, 70, 4, 'a']],
  [[0, 74, 5, 'a'], [8, 72, 2, 'a', 'l'], [10, 70, 2, 'a', 'n'], [12, 70, 2, 'u', 'l'], [14, 67, 2, 'a']],
  [[0, 65, 7, 'a']], [],
  [[2, 67, 2, 'eu'], [4, 70, 5, 'ou', 'v'], [10, 72, 2, 'o', 'v'], [12, 75, 4, 'a']],
  [[0, 74, 4, 'a'], [6, 72, 2, 'a'], [8, 70, 2, 'e', 't'], [10, 70, 2, 'o'], [12, 74, 4, 'ou', 's']],
  [[0, 72, 9, 'ou']], [],
];
const sobe = (a, b) => [[0, a, 2.6, 'o', 's'], [3, b, 3, 'i', 'b'], [8, a, 2.6, 'o', 's'], [11, b, 3, 'i', 'b']];
const REFRAO = [
  sobe(72, 75), [[0, 77, 3, 'a', 'm'], [3, 74, 7, 'aii']], sobe(70, 74), [[0, 75, 3, 'a', 'm'], [3, 72, 7, 'aii']],
  sobe(72, 75), [[0, 77, 3, 'a', 'm'], [3, 79, 7, 'aii']], [[0, 79, 3.6, 'o', 's'], [4, 77, 3.6, 'i', 'b'], [8, 75, 3.6, 'o', 's'], [12, 74, 3.6, 'i', 'b']], [[0, 72, 10, 'aai', 'm']],
];
// resposta do sintetizador nos respiros da voz: [compasso, passo, nota, duração]
const SOLO = [[2, 8, 74, 1.5], [2, 10, 75, 1.5], [2, 12, 77, 3], [3, 0, 79, 5], [3, 6, 77, 1.5], [3, 8, 75, 3], [3, 12, 72, 3], [6, 10, 75, 1.5], [6, 12, 77, 1.5], [6, 14, 79, 2], [7, 0, 80, 5], [7, 6, 79, 1.5], [7, 8, 77, 3], [7, 12, 75, 1.5], [7, 14, 74, 2]];
const METAIS = [[0, 2.6], [3, 1.2], [6, 1.6], [10, 1.2], [13, 2.4]], METAIS2 = [[0, 1.4], [3, 1.4], [6, 1.4], [8, 1], [11, 1.4], [14, 1.8]];

// ---------- Estúdio: grava um compasso de cada vez (não trava o jogo) e emenda as sobras no compasso seguinte ----------
async function gravar(compassos, canais, SEMI, desenha, molho = 0) {
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, um = 16 * SEMI, N = Math.round(um * compassos * TAXA), tudo = Array.from({ length: canais }, () => new Float32Array(N));
  for (let b = 0; b < compassos; b++) {
    const c = new OC(canais, Math.ceil(um * 2 * TAXA), TAXA), saida = c.createGain(); saida.connect(c.destination);
    if (molho) { const r = c.createConvolver(), g = c.createGain(), n = TAXA * 1.3 | 0, ir = c.createBuffer(2, n, TAXA); for (let q = 0; q < 2; q++) { const d = ir.getChannelData(q); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } r.buffer = ir; g.gain.value = molho; saida.connect(r); r.connect(g); g.connect(c.destination); }
    const chia = c.createBuffer(1, TAXA, TAXA), dc = chia.getChannelData(0); for (let i = 0; i < TAXA; i++) dc[i] = Math.random() * 2 - 1;
    const k = {
      c, S: SEMI, saida,
      ganho(v, para = saida) { const g = c.createGain(); g.gain.value = v; g.connect(para); return g; },
      satura(q, para = saida) { const s = c.createWaveShaper(); s.curve = curva(q); s.connect(para); return s; },
      filtro(tipo, f, q, para = saida) { const x = c.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; x.connect(para); return x; },
      lado(p, para = saida) { const x = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (x.pan) x.pan.value = p; x.connect(para); return x; },
      env(t, d, v, at, para, solta = .4) { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, Math.max(t + at, t + d * (1 - solta))); g.gain.linearRampToValueAtTime(0, t + d); g.connect(para); return g; },
      osc(tipo, f, t, d, para, afina = 0) { const o = c.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.detune.value = afina; o.connect(para); o.start(t); o.stop(t + d + .01); return o; },
      ruido(t, d, v, tipo, f, para = saida, q = 1) { const s = c.createBufferSource(), g = c.createGain(); s.buffer = chia; s.loop = true; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(k.filtro(tipo, f, q, g)); g.connect(para); s.start(t, (t * 7.3) % .9); s.stop(t + d); },
    };
    desenha(k, b);
    const r = await c.startRendering(), de = Math.round(b * um * TAXA);
    for (let q = 0; q < canais; q++) { const d = r.getChannelData(q), o = tudo[q]; for (let i = 0; i < d.length; i++) o[(de + i) % N] += d[i]; }
    await new Promise(q => setTimeout(q, 0));
  }
  // todas saem no mesmo pico; o volume de cada uma é decidido na mesa de som, abaixo
  let pico = 1e-6; for (const o of tudo) for (const v of o) if (v > pico || -v > pico) pico = Math.abs(v);
  for (const o of tudo) for (let i = 0; i < N; i++) o[i] *= .9 / pico;
  return tudo;
}

// ---------- Instrumentos ----------
function cantar(k, notas, acorde) {
  const { c, S } = k, mix = k.satura(1.6, k.ganho(.9));
  for (const [s, n, dur, vog, cons] of notas) {
    const t = s * S, d = dur * S, g = c.createGain(), sus = 'lmnvb'.includes(cons || '-') ? .055 : .012;
    g.gain.setValueAtTime(0, t); if (cons === 't') g.gain.setValueAtTime(0, t + .02); if (cons === 's') g.gain.setValueAtTime(0, t + .05);
    const t1 = t + (cons === 't' ? .02 : cons === 's' ? .05 : 0); g.gain.linearRampToValueAtTime(sus > .02 ? .3 : 1, t1 + .012); g.gain.linearRampToValueAtTime(1, t1 + sus + .012); g.gain.setValueAtTime(1, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d); g.connect(mix);
    if (cons === 's') k.ruido(t, .085, .32, 'highpass', 5200, mix); if (cons === 't') k.ruido(t, .03, .5, 'bandpass', 3400, mix); if (cons === 'b') k.osc('sine', 130, t, .03, k.ganho(.3, mix));
    const fs = [1, 1.15, 1].map((v, i) => { const f = k.filtro('bandpass', 500, 6 + i * 3, k.ganho(v * 2.1, g)); if (sus > .02) f.frequency.setValueAtTime([260, 1150, 2350][i], t); else f.frequency.setValueAtTime(VOGAIS[vog[0]][i], t); [...vog].forEach((q, j) => f.frequency.setTargetAtTime(VOGAIS[q][i], t1 + sus * .6 + j * d * .62 / vog.length, .028)); return f; });
    const corpo = k.filtro('lowpass', 420, .7, k.ganho(.16, g));                         // um pouco de peito, para não soar fino
    const terca = acorde.map(a => a + 12).filter(a => a < n - 2).pop() || n - 5;
    for (const [tipo, m, af, v] of [['sawtooth', n, -7, .5], ['sawtooth', n, 7, .5], ['square', n - 12, 0, .26], ['sawtooth', terca, 4, .24]]) {
      const q = c.createGain(); q.gain.value = v; for (const f of fs) q.connect(f); q.connect(corpo); const o = k.osc(tipo, hz(m), t, d, q, af); if (m === n) { o.frequency.setValueAtTime(hz(n) * .965, t); o.frequency.setTargetAtTime(hz(n), t, .014); }
    }
    k.ruido(t1, d * .8, .06, 'highpass', 3800, g);
  }
}
const STEMS = {
  bumbo: [1, 1, k => { const m = k.satura(2.2); for (let s = 0; s < 16; s += 4) { const t = s * k.S, o = k.osc('sine', 185, t, .34, k.env(t, .33, 1, .001, m, .8)); o.frequency.exponentialRampToValueAtTime(47, t + .075); k.ruido(t, .012, .3, 'highpass', 2600, m); } }],
  bateria: [2, 2, (k, b) => {
    for (const s of [4, 12]) { const t = s * k.S; for (const [q, v] of [[0, .5], [.01, .42], [.021, .7]]) k.ruido(t + q, .15, v, 'bandpass', 1650, k.lado(-.05), .8); k.ruido(t, .2, .16, 'highpass', 4500, k.lado(.25)); }
    for (let s = 0; s < 16; s++) { const t = (s + (s % 2 ? .13 : 0)) * k.S; if (s % 4 === 2) k.ruido(t, .16, .42, 'highpass', 7600, k.lado(.18)); else k.ruido(t, .035, s % 2 ? .13 : .2, 'highpass', 9200, k.lado(.18)); }
    if (b) for (const [s, v] of [[14, .22], [15, .34]]) k.ruido((s + .1) * k.S, .07, v, 'bandpass', 1900, k.lado(-.2));
  }],
  percussao: [2, 2, (k, b) => {
    const bong = (s, f, v, p) => { const t = (s + (s % 2 ? .13 : 0)) * k.S, o = k.osc('sine', f * 1.5, t, .16, k.env(t, .16, v, .002, k.lado(p), .9)); o.frequency.exponentialRampToValueAtTime(f, t + .03); };
    for (const [s, f, v] of [[2, 330, .5], [3, 330, .32], [6, 240, .6], [9, 330, .4], [10, 330, .55], [13, 240, .5], [15, 420, .42]]) bong(s, f, v, f > 300 ? .45 : -.4);
    for (let s = 0; s < 16; s++) k.ruido((s + (s % 2 ? .13 : 0)) * k.S, .05, s % 4 === 2 ? .3 : .15, 'bandpass', 6200, k.lado(-.5), 1.4);
    if (b) for (const s of [0, 3, 6, 11]) for (const f of [562, 845]) k.osc('square', f, s * k.S, .1, k.env(s * k.S, .1, .07, .001, k.lado(.5), .9));
  }],
  baixo: [8, 1, (k, b) => {
    const m = k.satura(2.4), r = BAIXO[b], prox = BAIXO[(b + 1) % 8];
    const L = [[0, 0, 1.7], [2, 12, .8], [3, 0, 1.3], [6, 12, 1], [7, 10, .8], [8, 0, 1.6], [10, 12, .9], [11, 7, 1.2], [13, 12, .8], [14, prox - r + (prox < r ? 1 : -1), 1.7]];
    for (let [s, q, d] of L) { if (q === 10 && !(b % 4)) q = 7; const t = (s + (s % 2 ? .13 : 0)) * k.S, D = d * k.S, f = hz(r + q), e = k.env(t, D, .8, .004, m), x = k.filtro('lowpass', 1300, 5, e); x.frequency.setValueAtTime(1500, t); x.frequency.exponentialRampToValueAtTime(260, t + D); k.osc('sawtooth', f, t, D, x); k.osc('sine', f, t, D, k.env(t, D, .7, .004, m)); }
  }],
  // a "gravação de discoteca": metais e órgão
  metais: [8, 2, (k, b) => {
    const m = k.filtro('highpass', 170, .7, k.satura(1.9));
    for (const [s, d] of b % 2 ? METAIS2 : METAIS) { const t = (s + (s % 2 ? .13 : 0)) * k.S, D = d * k.S; ACORDES[b].forEach((n, j) => { const e = k.env(t, D, .2, .012, k.lado((j - 1.5) * .35, m), .3), x = k.filtro('lowpass', 900, 1.6, e); x.frequency.setValueAtTime(700, t); x.frequency.linearRampToValueAtTime(4300, t + .05); x.frequency.exponentialRampToValueAtTime(1500, t + D); for (const a of [-12, 3, 13]) k.osc('sawtooth', hz(n + 12), t, D, x, a); if (j === 3) k.osc('square', hz(n + 24), t, D, k.env(t, D, .05, .01, m)); }); }
  }, .1],
  guitarra: [8, 1, (k, b) => {
    const m = k.satura(1.5);
    for (const [s, v] of [[0, .5], [2, .9], [3, .5], [5, .8], [6, .4], [8, .5], [10, .9], [11, .6], [13, .9], [15, .6]]) { const t = (s + (s % 2 ? .13 : 0)) * k.S; ACORDES[b].slice(1).forEach((n, j) => { const x = k.filtro('bandpass', 1500 + (s % 4) * 420, 1.6, k.env(t + j * .004, k.S * .62, .3 * v, .002, m, .85)); k.osc('sawtooth', hz(n + 12), t, k.S * .7, x); k.osc('square', hz(n + 24), t, k.S * .7, x, 5); }); k.ruido(t, .02, .1 * v, 'highpass', 3500, m); }
  }],
  cordas: [8, 2, (k, b) => {
    const D = 16.6 * k.S, m = k.filtro('highpass', 320, .7);
    ACORDES[b].forEach((n, j) => { for (const [a, p] of [[-11, -.7], [2, 0], [12, .7]]) { const e = k.env(0, D, .1, .22, k.lado(p, m), .1), x = k.filtro('lowpass', 3000 + j * 400, .6, e); k.osc('sawtooth', hz(n + (j > 1 ? 12 : 24)), 0, D, x, a + j * 2); } });
  }, .55],
  estrofe: [8, 1, (k, b) => cantar(k, ESTROFE[b], ACORDES[b]), .16],
  refrao: [8, 1, (k, b) => cantar(k, REFRAO[b], ACORDES[b]), .16],
  solo: [8, 2, (k, b) => {
    const m = k.satura(1.4);
    for (const [bb, s, n, d] of SOLO) if (bb === b) { const t = s * k.S, D = d * k.S; for (const [a, p] of [[-9, -.35], [9, .35]]) { const e = k.env(t, D, .34, .01, k.lado(p, m), .25), x = k.filtro('lowpass', 1200, 7, e); x.frequency.setValueAtTime(900, t); x.frequency.linearRampToValueAtTime(3600, t + D * .4); const o = k.osc('sawtooth', hz(n) * .94, t, D, x, a); o.frequency.setTargetAtTime(hz(n), t, .02); } }
    // arpejo miúdo que brilha por baixo
    const ac = ACORDES[b]; for (let s = 0; s < 16; s++) if (s % 8 !== 7) { const t = s * k.S, n = ac[(s * 3) % 4] + 24; k.osc('triangle', hz(n), t, .12, k.env(t, .12, .13, .002, k.lado(s % 2 ? .6 : -.6, m), .9)); }
  }, .3],
};
// volume de cada instrumento em cada missão
const MESA = {
  bumbo: [.32, .29, .29, .29, .28, .29], bateria: [0, .74, .82, .66, .84, .88], percussao: [0, 0, .24, .20, .26, .30], baixo: [.24, .20, .20, .17, .19, .19], metais: [.62, .56, .64, .30, .56, .60],
  guitarra: [.20, .44, .42, .36, .40, .42], cordas: [0, .16, .30, .56, .36, .42], estrofe: [0, 0, 0, .66, .70, 0], refrao: [0, 0, 0, 0, 0, .70], solo: [0, 0, .36, .38, .36, .42],
};
const ABRE = [.42, .62, .74, .78, .90, 1], ORDEM = ['bumbo', 'baixo', 'metais', 'bateria', 'guitarra', 'percussao', 'cordas', 'solo', 'estrofe', 'refrao'];

export function criarTrilha(ctx, saida, SEMI, chiado) {
  const bombeia = ctx.createGain(), filtro = ctx.createBiquadFilter(), filtroB = ctx.createBiquadFilter(), sai = ctx.createGain(), canal = {}, buf = {}, fonte = {};
  filtro.type = filtroB.type = 'lowpass'; filtro.Q.value = 1.2; filtroB.Q.value = .7; filtro.frequency.value = filtroB.frequency.value = 500; sai.gain.value = 1;
  bombeia.connect(filtro); filtro.connect(sai); filtroB.connect(sai);
  // acabamento: tira o ronco que caixa pequena não toca e dá brilho aos agudos
  const corta = ctx.createBiquadFilter(), brilho = ctx.createBiquadFilter(); corta.type = 'highpass'; corta.frequency.value = 42; brilho.type = 'highshelf'; brilho.frequency.value = 3000; brilho.gain.value = 5; sai.connect(corta); corta.connect(brilho); brilho.connect(saida);
  for (const n of ORDEM) { const g = canal[n] = ctx.createGain(); g.gain.value = 0; g.connect(n === 'bumbo' ? filtroB : bombeia); }
  let base = 0, fase = 0, pedida = 0, progresso = 0, energia = 0, abafaAte = -1, entrou = 0, gravando = false;

  async function preparar() {
    if (gravando) return; gravando = true;
    for (const n of ORDEM) try { const [comp, canais, desenha, molho] = STEMS[n], d = await gravar(comp, canais, SEMI, desenha, molho), b = ctx.createBuffer(canais, d[0].length, TAXA); d.forEach((x, i) => b.getChannelData(i).set(x)); buf[n] = b; } catch { /* aparelho sem suporte: fica sem este instrumento */ }
  }
  function ligar(n, t, q) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), dur = buf[n].duration; s.buffer = buf[n]; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .006);
    s.connect(g); g.connect(canal[n]); s.start(t, (q * SEMI) % dur);
    const v = fonte[n]; if (v) { v.g.gain.setValueAtTime(1, t); v.g.gain.linearRampToValueAtTime(0, t + .012); v.s.stop(t + .03); }
    fonte[n] = { s, g };
  }
  const compasso = p => Math.floor((p - base) / 16);
  function tocar(p, t) {
    const s = (((p - base) % 16) + 16) % 16;
    // mudança de missão: espera a virada do compasso, sobe um chiado até lá e recomeça a volta com um prato
    if (pedida !== fase && s === 0) { fase = pedida; base = p; entrou = 1; for (const n in fonte) ligar(n, t, 0); chiado(t, 1.9, .16, sai, 'highpass', 4600, 8500); }
    else if (pedida !== fase) chiado(t, .1, .03 + s * .006, sai, 'bandpass', 1200 + s * 330, 0, 1.2);
    const q = p - base, c = compasso(p), volta = c % 32;
    for (const n of ORDEM) if (buf[n] && !fonte[n]) ligar(n, t, q);
    // respiro a cada 32 compassos: some o chão, fica o canto, e volta tudo
    const respiro = fase !== 5 && volta >= 24 && volta < 28, sobe = fase !== 5 && volta >= 26 && volta < 28, solto = fase === 3 && c % 16 < 4;
    if (s === 0) for (const n of ORDEM) {
      let v = MESA[n][fase];
      if ((respiro || solto) && (n === 'bumbo' || n === 'baixo' || n === 'bateria')) v *= n === 'bateria' && solto ? .5 : 0;
      if (n === 'estrofe' && c % 16 >= 8) v = 0;                                          // canta uma volta, descansa outra
      if (n === 'solo' && fase === 5 && c % 16 < 8) v *= .6;
      if (n === 'metais' && fase >= 4 && MESA.estrofe[fase] && c % 16 < 8) v *= .75;       // abre espaço para a voz
      canal[n].gain.setTargetAtTime(v, t, v > .001 ? .012 : .03);
    }
    if (sobe) chiado(t, .1, .02 + (volta - 26 + s / 16) * .05, sai, 'bandpass', 900 + (volta - 26 + s / 16) * 2600, 0, 1.3);
    if (s === 0 && c && c % 8 === 0) chiado(t, 1.6, .09, sai, 'highpass', 5200, 8000);
    if (s % 4 === 0) {
      if (!respiro && !solto) { bombeia.gain.cancelScheduledValues(t); bombeia.gain.setValueAtTime(.34, t); bombeia.gain.linearRampToValueAtTime(1, t + SEMI * 2.7); }
      const abafa = t < abafaAte, k = abafa ? .1 : Math.min(1, ABRE[fase] + (fase < 5 ? (ABRE[fase + 1] - ABRE[fase]) * .7 * progresso : 0) + energia * .06 - (respiro ? .12 * (28 - volta - s / 16) / 4 : 0)), f = 260 * Math.pow(65, k);
      filtro.frequency.setTargetAtTime(f, t, abafa ? .12 : .3); filtroB.frequency.setTargetAtTime(Math.max(420, Math.min(17000, f * .9)), t, .2);
    }
  }
  return {
    preparar, tocar, saida: sai, prontos: () => Object.keys(buf).length, gravados: buf, total: ORDEM.length, estado: () => ({ fase, pedida, base }),
    fase(i) { pedida = i; }, energia(e) { energia = e; }, progresso(x) { progresso = x; }, perdeu() { abafaAte = ctx.currentTime + SEMI * 28; },
    acorde: p => ACORDES[((compasso(p) % 8) + 8) % 8],
  };
}
