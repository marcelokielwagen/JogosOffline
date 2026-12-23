// Sons do Galatic Pinball: tudo original, criado na hora pelo próprio aparelho (sem arquivos de áudio).
// A música fica em trilha.js (uma trilha só, que cresce com as missões); aqui ficam os sons das peças e a saída final.
import { criarTrilha } from './trilha.js';
export const BPM = 121;
const SEMI = 15 / BPM;                                   // duração de 1/16
// curvas de distorção
function curva(f) { const n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = f(i / (n - 1) * 2 - 1); return c; }
const SATURA = k => curva(x => Math.tanh(x * k) / Math.tanh(k)), DEGRAUS = n => curva(x => Math.round(x * n) / n);

// ---------- Fabrica os sons das peças ----------
// Cada som é gravado uma vez, no começo, e depois só tocado (fica mais encorpado e mais leve para o celular).
// Os afinados são gravados em dó (nota 72) e tocados na nota do acorde que a música está fazendo.
const BASE = 72, NIVEL_EFEITOS = .9, NIVEL_FUNDO = .7;
const PECAS = {
  // afinados
  stab: [.6, 2.4, o => { for (const d of [-14, -5, 6, 15]) o.osc('sawtooth', 523.25, 0, .46, .3, { afina: d, corte: 7500, corteAte: 900, q: 3 }); o.osc('sawtooth', 261.6, 0, .4, .3, { corte: 3000, corteAte: 500 }); o.osc('square', 1046.5, 0, .14, .16); }],
  sino: [1.2, 1.3, o => { o.fm(523.25, 3.5, 5, 0, 1.1, .5); o.fm(1046.5, 1.41, 3, 0, .5, .35); o.osc('triangle', 1046.5, 0, .7, .3); o.osc('square', 2093, 0, .03, .25); }],
  pluck: [.5, 3.2, o => { o.osc('square', 523.25, 0, .38, .45, { corte: 6500, corteAte: 420, q: 9 }); o.osc('sawtooth', 1046.5, 0, .3, .4, { afina: 8, corte: 8000, corteAte: 600, q: 5 }); }, 12],
  voz: [.6, 2.6, o => { for (const [i, f] of [[0, 760], [1, 1180], [2, 2500]]) for (const [m, d] of [[1, -7], [1, 8], [.5, 0]]) o.osc('sawtooth', 523.25 * m, 0, .5, [1, .8, .6][i], { afina: d, corte: f * .55, corteAte: f, q: 6, filtro: 'bandpass', ataque: .012 }); }, 14],
  // batidas
  tum: [.42, 3, o => { o.osc('sine', 260, 0, .36, 1, { ate: 50, em: .08 }); o.osc('triangle', 1100, 0, .07, .7, { ate: 220 }); o.ruido(0, .02, .6, 'highpass', 2500); }],
  estalo: [.32, 2.4, o => { for (const [t, v] of [[0, .7], [.011, .5], [.023, .9]]) o.ruido(t, .16, v, 'bandpass', 1900, 1300, .8); o.osc('triangle', 420, 0, .12, .7, { ate: 190 }); }],
  clique: [.16, 2.4, o => { o.ruido(0, .05, 1.4, 'bandpass', 1900); o.ruido(0, .012, .6, 'highpass', 5000); o.osc('square', 210, 0, .06, .5, { ate: 85 }); o.osc('sine', 120, 0, .12, .6, { ate: 60 }); }],
  toc: [.2, 1.6, o => { o.osc('triangle', 1300, 0, .07, .8, { ate: 780 }); o.fm(930, 2.76, 3, 0, .16, .5); o.ruido(0, .03, .5, 'bandpass', 3200); }],
  tic: [.07, 1.6, o => { o.ruido(0, .035, .8, 'highpass', 5500); o.osc('square', 2400, 0, .022, .5); }],
  zap: [.36, 2.8, o => { o.osc('sawtooth', 2600, 0, .3, .7, { ate: 170, em: .16, corte: 7500, corteAte: 600, q: 8 }); o.osc('square', 1300, 0, .22, .4, { ate: 90, em: .14 }); }],
  prato: [1.7, 1.3, o => { o.ruido(0, 1.6, .8, 'highpass', 5200, 7500); o.ruido(0, .3, .5, 'bandpass', 3600); for (const f of [3120, 4370, 5230]) o.osc('square', f, 0, .7, .05); }],
  boom: [2.3, 3.4, o => { o.ruido(0, 2.1, 1.1, 'lowpass', 6000, 80); o.ruido(0, .5, .7, 'bandpass', 1500, 300, .7); o.osc('sine', 150, 0, 1.5, 1, { ate: 28 }); for (let i = 0; i < 9; i++) o.osc('square', 500 + i * 310 % 1500, i * .06, .14, .22, { ate: 110 }); }],
  sobe: [1, 1.8, o => { o.ruido(0, .95, .7, 'bandpass', 400, 5500, 1.6); for (const d of [-9, 9]) o.osc('sawtooth', 130.8, 0, .9, .3, { afina: d, ate: 1046, corte: 700, corteAte: 6500, q: 4, ataque: .12 }); }],
  cai: [.9, 2, o => { for (const d of [-10, 10]) o.osc('sawtooth', 988, 0, .85, .45, { afina: d, ate: 62, corte: 5000, corteAte: 300, q: 5 }); o.osc('sine', 494, 0, .8, .4, { ate: 40 }); }],
};
// só na mesa dos dragões (gravados quando ela abre)
const PECAS_DRAGOES = {
  // gongo: parciais de metal que não combinam entre si, com o brilho chegando depois da pancada
  gongo: [4.2, 1.5, o => { for (const [f, v, d, a] of [[98, .9, 4, .004], [147, .55, 3.6, .01], [203, .6, 3.4, .03], [271, .42, 3, .07], [388, .4, 2.6, .12], [517, .3, 2.2, .18], [742, .24, 1.8, .22], [1130, .16, 1.4, .25]]) for (const z of [-5, 6]) o.osc('sine', f, 0, d, v * .5, { afina: z, ataque: a }); o.ruido(0, .09, .5, 'bandpass', 900, 300); o.ruido(.02, 1.6, .14, 'bandpass', 2600, 1200, 2); o.osc('sine', 72, 0, .5, .8, { ate: 48 }); }],
  // rugido: garganta grave que sobe e desce, com sopro áspero por cima
  rugido: [2.5, 4.2, o => { for (const [f, m, v] of [[62, 96, .5], [67, 104, .5], [93, 141, .32], [124, 188, .2]]) for (const [c, q] of [[340, 3], [720, 4], [1250, 5]]) { o.osc('sawtooth', f, 0, 1.1, v, { ate: m, em: .5, corte: c * .6, corteAte: c, q, filtro: 'bandpass', ataque: .14 }); o.osc('sawtooth', m, .5, 1.95, v, { ate: f * .72, corte: c, q, filtro: 'bandpass', ataque: .12 }); } o.ruido(.05, 2.2, .5, 'bandpass', 420, 900, .9); for (let i = 0; i < 26; i++) o.ruido(.1 + i * .072, .06, .34, 'lowpass', 520 - i * 9, 180); }],
  // labareda: sopro de fogo que abre e some
  labareda: [1.7, 1.8, o => { o.ruido(0, 1.6, .8, 'lowpass', 2600, 160); o.ruido(0, .55, .5, 'bandpass', 700, 2400, .8); for (let i = 0; i < 34; i++) o.ruido(.05 + Math.random() * 1.3, .012 + Math.random() * .02, .35, 'bandpass', 1200 + Math.random() * 3000, 0, 3); }],
  // pedra pesada que encaixa (bola presa no ninho)
  pedra: [.8, 2.6, o => { o.osc('sine', 130, 0, .4, 1, { ate: 42 }); o.ruido(0, .3, .7, 'lowpass', 900, 200); for (const [f, i] of [[611, .03], [923, .05], [1490, .04]]) o.fm(f, 1.7, 2, i, .22, .25); }],
  // espada: aço batendo e deslizando
  espada: [1.3, 1.8, o => { for (const [f, v] of [[1870, .5], [2690, .4], [3840, .35], [5230, .25]]) o.fm(f, 1.37, 1.6, 0, 1.1, v); o.ruido(0, .07, .8, 'highpass', 3600); o.ruido(.02, .3, .35, 'bandpass', 3200, 7000, 3); }],
  // asa: batida de couro no ar
  asa: [.6, 1.6, o => { o.ruido(0, .5, .9, 'lowpass', 520, 110); o.osc('sine', 88, .02, .3, .5, { ate: 44, ataque: .05 }); }],
  // fundo: fogo crepitando e vento, em volta contínua
  ambiente: [7, 1.2, o => { o.ruido(0, 60, .2, 'lowpass', 210); o.ruido(0, 60, .05, 'bandpass', 480, 0, 2); for (let i = 0; i < 60; i++) o.ruido(.05 + Math.random() * 6.8, .006 + Math.random() * .02, .05 + Math.random() ** 3 * .5, 'bandpass', 900 + Math.random() * 3800, 0, 4); }],
};
// Gravações de verdade (CC0, montadas por ferramentas/pinball-show/sons-batalha.mjs): [início, duração] dentro de batalha.aac
const BATALHA = {rugido1:[0.2,3], rugido2:[3.4,2.4], dor1:[6,1.7], dor2:[7.9,1.198], dor3:[9.298,1.5], morte:[10.998,4.2], aco1:[15.398,0.878], aco2:[16.476,1], aco3:[17.676,0.9], lamina:[18.776,0.554], medo1:[19.53,0.577], medo2:[20.307,0.658], medo3:[21.165,0.871], esforco:[22.236,0.667], vitoria:[23.103,1.651], ferido:[24.954,1.055], fogo:[26.208,3.229]};
async function abrirBatalha(ctx, pecas) {
  const r = await fetch(new URL('./batalha.aac', import.meta.url)), tudo = await ctx.decodeAudioData(await r.arrayBuffer()), x = tudo.getChannelData(0), sr = tudo.sampleRate;
  for (const nome in BATALHA) {
    // cada aparelho atrasa um pouco o começo do arquivo: procura onde o som começa de fato, perto do lugar marcado
    const [ini, dur] = BATALHA[nome], a = Math.max(0, (ini - .06) * sr | 0), fim = Math.min(x.length, (ini + dur + .1) * sr | 0); let i = a; while (i < a + .2 * sr && Math.abs(x[i]) < .012) i++;
    const b = ctx.createBuffer(1, Math.max(1, Math.min(fim - i, dur * sr | 0)), sr); b.copyToChannel(x.subarray(i, i + b.length), 0); pecas[nome] = b;
  }
}
async function gravarPeca([dur, garra, monta, degraus], taxa) {
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new OC(1, Math.ceil(dur * taxa), taxa);
  const entra = c.createWaveShaper(); entra.curve = SATURA(garra);
  if (degraus) { const q = c.createWaveShaper(); q.curve = DEGRAUS(degraus); entra.connect(q); q.connect(c.destination); } else entra.connect(c.destination);
  const chia = c.createBuffer(1, taxa, taxa), dd = chia.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
  const envelope = (t, d, vol, ataque = .002) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(entra); return g; };
  const filtro = (tipo, f, fAte, t, d, q, para) => { const b = c.createBiquadFilter(); b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (fAte) b.frequency.exponentialRampToValueAtTime(fAte, t + d); b.connect(para); return b; };
  monta({
    osc(tipo, f, t, d, vol, o = {}) {
      const s = c.createOscillator(), g = envelope(t, d, vol, o.ataque); s.type = tipo; s.detune.value = o.afina || 0; s.frequency.setValueAtTime(f, t);
      if (o.ate) s.frequency.exponentialRampToValueAtTime(o.ate, t + (o.em || d));
      s.connect(o.corte ? filtro(o.filtro || 'lowpass', o.corte, o.corteAte, t, o.filtro ? .07 : d, o.q || 1, g) : g); s.start(t); s.stop(t + d + .01);
    },
    ruido(t, d, vol, tipo, f, fAte, q = 1) { const s = c.createBufferSource(); s.buffer = chia; s.loop = true; s.connect(filtro(tipo, f, fAte, t, d, q, envelope(t, d, vol, .001))); s.start(t); s.stop(t + d + .01); },
    fm(f, razao, indice, t, d, vol) { const s = c.createOscillator(), m = c.createOscillator(), q = c.createGain(); s.frequency.value = f; m.frequency.value = f * razao; q.gain.setValueAtTime(f * indice, t); q.gain.exponentialRampToValueAtTime(f * .05, t + d * .6); m.connect(q); q.connect(s.frequency); s.connect(envelope(t, d, vol)); s.start(t); m.start(t); s.stop(t + d + .01); m.stop(t + d + .01); },
  });
  const buf = await c.startRendering(), a = buf.getChannelData(0);
  // todos saem com o mesmo pico, e o fim é suavizado para não estalar
  let pico = 1e-6; for (const v of a) pico = Math.max(pico, Math.abs(v));
  const fim = Math.min(a.length, Math.ceil(taxa * .02)); for (let i = 0; i < a.length; i++) a[i] *= Math.min(1, (a.length - i) / fim) / pico;
  return buf;
}

export function criarSom(permitido, { dragoes = false } = {}) {
  let ctx = null, mestre, efeitos, saida, ruido, passo = 0, proximo = 0, inicio = 0, fase = 0, ligada = true, abaixa, entradaEco, vozes = 0;
  let trilha = null, volTrilha = null, volAgora = -1;
  const pecas = {}; let volAmbiente = null, ambienteAgora = -1;
  const pode = () => ctx && ctx.state === 'running' && permitido();

  async function prepararPecas() {
    if (dragoes) try { await abrirBatalha(ctx, pecas); } catch { /* sem o arquivo: ficam os sons feitos por código */ }
    const todas = dragoes ? { ...PECAS, ...PECAS_DRAGOES } : PECAS;
    for (const nome in todas) try { pecas[nome] = await gravarPeca(todas[nome], 32000); } catch { /* aparelho sem suporte: fica sem este som */ }
    for (const nome of ['ambiente', 'fogo']) if (pecas[nome]) { const s = ctx.createBufferSource(); volAmbiente ||= ctx.createGain(); if (nome === 'ambiente') { volAmbiente.gain.value = 0; volAmbiente.connect(abaixa); } s.buffer = pecas[nome]; s.loop = true; s.connect(volAmbiente); s.start(); }
  }
  function acordar() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      const nivel = (v, para) => { const g = ctx.createGain(); g.gain.value = v; g.connect(para); return g; }, forma = (c, para) => { const s = ctx.createWaveShaper(); s.curve = c; s.connect(para); return s; };
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 8; comp.attack.value = .004; comp.release.value = .16;
      // saída final: um limitador que só segura os picos, para nada estourar quando música e batidas somam
      const limite = ctx.createDynamicsCompressor(); limite.threshold.value = -2; limite.knee.value = 0; limite.ratio.value = 20; limite.attack.value = .001; limite.release.value = .08; limite.connect(nivel(.88, ctx.destination)); saida = limite;
      abaixa = nivel(1, limite); comp.connect(nivel(NIVEL_FUNDO, abaixa));                         // a música abaixa um instante quando a bola bate
      mestre = nivel(.85, comp);
      // os sons das peças têm caminho próprio: não passam pelo compressor da música (era ele que os escondia)
      efeitos = nivel(.8, forma(SATURA(1.3), nivel(NIVEL_EFEITOS, limite)));
      const ecoF = ctx.createBiquadFilter(), ecoE = ctx.createDelay(1), ecoV = nivel(.34, ecoE); ecoF.type = 'bandpass'; ecoF.frequency.value = 1700; ecoF.Q.value = .5; ecoE.delayTime.value = SEMI * 3;
      ecoF.connect(ecoE); ecoE.connect(ecoV); ecoE.connect(nivel(.5, efeitos)); entradaEco = ecoF;
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      inicio = proximo = ctx.currentTime + .1;
      setInterval(agendar, 25);
      volTrilha = nivel(0, mestre); trilha = criarTrilha(ctx, volTrilha, SEMI, chiado); trilha.fase(fase);
      prepararPecas().then(() => trilha.preparar());
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function pausar(sim) { if (!ctx) return; if (sim && ctx.state === 'running') ctx.suspend(); else if (!sim && ctx.state === 'suspended') ctx.resume(); }

  // ---------- Música: agenda cada passo (1/16) um pouco antes ----------
  function chiado(t, dur, vol, saida, tipo, f, fAte, q = 1) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(); s.buffer = ruido; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (fAte) b.frequency.exponentialRampToValueAtTime(fAte, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(saida); s.start(t, Math.random()); s.stop(t + dur + .02);
  }
  function agendar() {
    if (!ctx || ctx.state !== 'running') return;
    if (proximo < ctx.currentTime - .3) { const atraso = Math.ceil((ctx.currentTime - proximo) / SEMI); passo += atraso; proximo += atraso * SEMI; }
    if (volAmbiente) { const a = permitido() ? .16 : 0; if (a !== ambienteAgora) { ambienteAgora = a; volAmbiente.gain.setTargetAtTime(a, ctx.currentTime, .6); } }
    const v = ligada && permitido() ? 1.05 : 0; if (v !== volAgora) { volAgora = v; volTrilha.gain.setTargetAtTime(v, ctx.currentTime, .1); }
    while (proximo < ctx.currentTime + .14) { trilha.tocar(passo, proximo); passo++; proximo += SEMI; }
  }
  // ---------- Sons das peças ----------
  // passo da música que está soando em t, e o próximo instante que cai no ritmo
  const passoEm = t => passo + Math.floor((t - proximo) / SEMI + 1e-6), noRitmo = t => proximo + Math.ceil((t - proximo) / SEMI + .25) * SEMI;
  // nota do acorde do momento: k sobe pelo acorde, uma oitava a cada 4
  function grau(k, t) {
    const ac = trilha.acorde(passoEm(t)).map(n => n % 12).sort((a, b) => a - b);
    return 60 + ac[k % 4] + 12 * Math.floor(k / 4);
  }
  function tocar(nome, t, vol, o = {}) {
    const buf = pecas[nome]; if (!buf || vozes > 26) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = vol;
    s.playbackRate.value = o.n ? Math.pow(2, (o.n - BASE) / 12) : o.vel || 1;
    s.connect(g); let sai = g;
    if (lugar && ctx.createStereoPanner) { sai = ctx.createStereoPanner(); sai.pan.value = lugar; g.connect(sai); }
    sai.connect(efeitos); if (o.eco) { const q = ctx.createGain(); q.gain.value = o.eco; g.connect(q); q.connect(entradaEco); }
    vozes++; s.onended = () => { vozes--; }; s.start(t);
  }
  // batidas seguidas sobem a melodia; depois de um respiro ela recomeça
  let degrau = 3, ultimaBatida = -9, ultimaResposta = -9, lugar = 0;
  function sobeDegrau(t) { degrau = t - ultimaBatida > 1.6 ? 3 : degrau >= 11 ? 5 : degrau + 1; ultimaBatida = t; return degrau; }
  // a música "responde" à batida: notas do acorde, dentro do ritmo
  function resposta(nome, t, k, vol, quantas = 3) {
    if (t - ultimaResposta < .3 || vozes > 14) return; ultimaResposta = t;
    const r = noRitmo(t); for (let i = 0; i < quantas; i++) tocar(nome, r + i * SEMI, vol * Math.pow(.72, i), { n: grau(Math.min(12, k + 1 + i), r + i * SEMI) });
  }
  function frase(nome, t, graus, vol, passoT = SEMI, eco = .25) { graus.forEach((k, i) => tocar(nome, t + i * passoT, vol, { n: grau(k, t), eco })); }
  // gravação de verdade; se não abriu, toca a peça feita por código
  let vez = 0, ultimoGrito = -9;
  const real = (nome, t, v, vel = 1, reserva = null, velR = 1) => pecas[nome] ? tocar(nome, t, v, { vel }) : reserva && tocar(reserva, t, v, { vel: velR });
  const dor = (t, v, vel = 1) => real('dor' + (1 + vez++ % 3), t, v, vel, 'rugido', 1.45);
  // o guerreiro não grita sem parar
  const grito = (nomes, t, v, folga = 1.6) => { if (t - ultimoGrito < folga) return; ultimoGrito = t; real(nomes[Math.random() * nomes.length | 0], t, v, .97 + Math.random() * .06); };
  const varia = v => v * (.95 + Math.random() * .1);
  // [quanto a música abaixa (0 a 1), som]
  const EF = {
    palheta: [0, t => tocar('clique', t, .8, { vel: varia(1) })],
    batida: [0, (t, f) => tocar('toc', t, .22 + .55 * Math.min(1, f / 1800), { vel: varia(.8 + Math.min(.4, f / 4000)) })],
    bumper: [.45, (t, i) => { const k = sobeDegrau(t); tocar('tum', t, .65, { vel: varia(1.1 - (i % 3) * .08) }); tocar('stab', t, 1.15, { n: grau(k, t), eco: .35 }); resposta('pluck', t, k, .4); }],
    estilingue: [.4, t => { const k = sobeDegrau(t); tocar('estalo', t, .8, { vel: varia(1) }); tocar('zap', t, .6, { vel: varia(1) }); tocar('stab', t, .4, { n: grau(Math.max(0, k - 3), t) }); }],
    tecla: [.45, (t, i) => { tocar('tum', t, .5, { vel: 1.3 }); tocar('pluck', t, .9, { n: grau(4 + i % 5, t), eco: .5 }); tocar('voz', t, .45, { n: grau(2 + i % 4, t) }); resposta('pluck', t, 4 + i % 5, .45); }],
    alvo: [.45, (t, i) => { const k = 4 + i % 4; sobeDegrau(t); tocar('estalo', t, .5, { vel: 1.25 }); tocar('sino', t, .9, { n: grau(k, t), eco: .5 }); tocar('voz', t, .5, { n: grau(k - 2, t) }); resposta('sino', t, k, .4, 2); }],
    letra: [.3, (t, i) => { tocar('sino', t, .7, { n: grau(5 + i % 4, t) }); tocar('sino', t + SEMI, .55, { n: grau(7 + i % 4, t), eco: .4 }); }],
    alta: [.3, (t, i) => { tocar('pluck', t, .7, { n: grau(5 + i % 4, t) }); tocar('sino', t + SEMI, .55, { n: grau(8, t), eco: .4 }); }],
    catraca: [0, t => tocar('tic', t, .6, { vel: varia(1) })],
    vinil: [.2, t => { tocar('zap', t, .45, { vel: 1.4 }); tocar('pluck', t, .5, { n: grau(sobeDegrau(t), t), eco: .3 }); }],
    volta: [.4, t => frase('pluck', t, [0, 2, 4, 6, 8, 10], .5, SEMI / 2)],
    cano: [.35, t => { tocar('sobe', t, .65); frase('pluck', t, [2, 3, 4, 5, 6, 7], .3); }],
    chegou: [.5, (t, i) => { const b = Math.min(4, Math.max(0, i - 1)); tocar('tum', t, .7); tocar('prato', t, .4); for (const k of [0, 2, 3]) tocar('stab', t, .32, { n: grau(b + k, t) }); frase('sino', t + SEMI, [b + 3, b + 4, b + 5, b + 7], .5); }],
    buraco: [.4, t => { tocar('tum', t, .7, { vel: .8 }); tocar('cai', t, .65, { vel: 1.5 }); }],
    lancou: [.35, t => { tocar('tum', t, .8, { vel: .9 }); tocar('sobe', t, .75, { vel: 1.3 }); }],
    pouso: [0, (t, f) => { if (f > 150) tocar('tum', t, .3 + .3 * Math.min(1, f / 900), { vel: 1.25 }); }],
    voltouMola: [0, t => tocar('toc', t, .35, { vel: .7 })],
    // cada batida no cometa é mais aguda que a anterior, até ele explodir
    cometa: [.55, (t, i) => { tocar('tum', t, .95, { vel: .75 }); tocar('estalo', t, .6, { vel: .8 }); tocar('voz', t, .8, { n: grau(Math.min(11, i), t), eco: .5 }); tocar('zap', t, .4, { vel: .8 + i * .06 }); resposta('stab', t, Math.min(10, i), .4, 2); }],
    cometaVoltou: [.2, t => frase('sino', t, [7, 5, 4], .45)],
    explosao: [.8, t => { tocar('boom', t, 1); tocar('prato', t, .6); for (const k of [0, 2, 3, 5]) tocar('stab', t, .4, { n: grau(k, t), eco: .4 }); frase('voz', noRitmo(t), [8, 7, 6, 4, 3, 2, 0], .5); }],
    missao: [.4, t => { tocar('voz', t, .7, { n: grau(4, t) }); tocar('voz', t + SEMI * 2, .75, { n: grau(6, t), eco: .4 }); }],
    fase: [.65, t => { tocar('sobe', t, .6); const r = noRitmo(t); frase('stab', r, [0, 2, 3, 4, 5, 6, 7, 8], .7); frase('voz', r + SEMI * 8, [4, 8], .8, SEMI * 2); tocar('prato', r + SEMI * 8, .7); tocar('tum', r + SEMI * 8, .8); }],
    perdeu: [.6, t => { tocar('cai', t, .65); frase('voz', t + SEMI, [5, 3, 2, 0], .5, SEMI * 1.5); }],
    gongo: [.6, t => { sobeDegrau(t); tocar('gongo', t, 1.15, { vel: varia(1) }); tocar('tum', t, .5, { vel: .7 }); }],
    ninho: [.45, t => { tocar('pedra', t, 1); tocar('gongo', t, .3, { vel: 1.9 }); frase('sino', noRitmo(t), [3, 5], .45, SEMI * 2); }],
    boca: [.75, t => { dor(t, 1.15, .82); tocar('labareda', t + .25, .7); tocar('tum', t, .9, { vel: .7 }); }],
    acordou: [.75, t => { tocar('gongo', t, .8, { vel: .8 }); real('rugido1', t + .12, 1.2, 1, 'rugido', .92); tocar('labareda', t + .3, .7); }],
    duelo: [.7, t => { real('rugido2', t, 1.2, 1, 'rugido', 1.12); grito(['esforco'], t + .5, .7); tocar('labareda', t + .1, .8, { vel: 1.1 }); tocar('gongo', t, .5, { vel: 1.2 }); }],
    vencido: [.85, t => { tocar('boom', t, .9); real('morte', t, 1.25, 1, 'rugido', .7); grito(['vitoria'], t + 1.5, .75, 0); tocar('labareda', t + .2, .8, { vel: .8 }); tocar('gongo', t + .5, .7, { vel: .75 }); }],
    golpe: [.6, (t, i) => { real('aco' + (1 + i % 3), t, 1, varia(1), 'espada'); dor(t + .04, 1.05, varia(1.12)); if (i % 2) grito(['esforco'], t + .1, .6); tocar('tum', t, .8, { vel: .8 }); }],
    arma: [.4, (t, i) => { real('lamina', t, .8, [1, .8, 1.15][i % 3], 'espada'); real('aco' + (1 + i % 3), t + .16, .6, 1.05); tocar('sino', t + SEMI, .4, { n: grau(5 + i, t) }); }],
    asa: [0, t => tocar('asa', t, .5, { vel: varia(1) })],
    fogoAlado: [.35, t => { real('rugido2', t, .7, 1.2, 'rugido', 1.3); tocar('labareda', t + .12, .6, { vel: 1.25 }); grito(['medo1', 'medo2', 'medo3', 'ferido'], t + .35, .7, 5); }],
    volta2: [.4, t => { real('rugido1', t, .9, 1.12, 'rugido', 1.2); grito(['medo1', 'medo3'], t + .9, .7); }],
    sopro: [.3, t => tocar('labareda', t, .5, { vel: 1.3 })],
    salva: [.4, t => frase('pluck', t, [3, 4, 6, 7], .55)],
  };
  const ultimo = {};
  // i = qual peça (ou a força, nas pancadas); x = lugar da mesa, de -1 (esquerda) a 1 (direita)
  function efeito(nome, i = 0, x = 0) {
    if (!pode() || !EF[nome]) return;
    const t = ctx.currentTime; if (t - (ultimo[nome] || -1) < (nome === 'batida' ? .06 : .035)) return; ultimo[nome] = t;
    const [quanto, som] = EF[nome]; lugar = Math.max(-.6, Math.min(.6, x * .6)); som(t, i);
    if (quanto) { abaixa.gain.cancelScheduledValues(t); abaixa.gain.setTargetAtTime(1 - quanto, t, .006); abaixa.gain.setTargetAtTime(1, t + .07 + quanto * .12, .11); }
  }
  // ---------- Bola rolando: ronco baixo na madeira, chiado metálico nos trilhos e canos ----------
  let rola = null;
  function rolar(bolas) {
    if (!pode()) return;
    if (!rola) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createBiquadFilter(), g = ctx.createGain(), gm = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      s.buffer = ruido; s.loop = true; f.type = 'lowpass'; f.Q.value = 2.5; a.type = 'bandpass'; a.Q.value = 7; g.gain.value = gm.gain.value = 0;
      s.connect(f); f.connect(g); g.connect(p); s.connect(a); a.connect(gm); gm.connect(p); p.connect(efeitos); s.start(); rola = { s, f, a, g, gm, p };
    }
    let v = 0, metal = 0, x = 185;
    for (const b of bolas) { if (b.naMola || b.presa) continue; const q = b.trilha ? Math.abs(b.trilha.cinem || b.v) : Math.hypot(b.vx, b.vy); if (q > v) { v = q; x = b.x; metal = b.trilha && b.trilha.nome !== 'lancador' ? 1 : 0; } }
    const t = ctx.currentTime, k = Math.min(1, v / 1500);
    rola.g.gain.setTargetAtTime(k * (metal ? .10 : .26), t, .05); rola.f.frequency.setTargetAtTime(110 + k * 520, t, .05);
    rola.gm.gain.setTargetAtTime(metal * (.05 + k * .16), t, .04); rola.a.frequency.setTargetAtTime(1500 + k * 2400, t, .06);
    if (rola.p.pan) rola.p.pan.setTargetAtTime(Math.max(-.6, Math.min(.6, (x - 185) / 185 * .6)), t, .05);
  }
  return {
    acordar, pausar, efeito, rolar, paraTestes: () => ({ ctx, mestre: abaixa, trilha, efeitos, saida, pecas }),
    fase(i) { fase = i; if (trilha) trilha.fase(i); },
    energia(e) { if (trilha) trilha.energia(e); },
    progresso(x) { if (trilha) trilha.progresso(x); }, perdeu() { if (trilha) trilha.perdeu(); },
    musica(sim) { ligada = sim; },
    batida() { return ctx && ctx.state === 'running' ? Math.max(0, ctx.currentTime - inicio - (ctx.outputLatency || 0)) * BPM / 60 : performance.now() / 1000 * BPM / 60; },
  };
}
