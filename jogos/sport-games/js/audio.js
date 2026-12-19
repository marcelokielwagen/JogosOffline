// Sintetizador procedural (Web Audio): música tropical em chiptune, ondas, apito, aplausos. Sem arquivos de som.
let ctx = null, mestre, musG, sfxG, ruido, amb, ambG, carG, carF, tubG, mudo = false, tocando = false, timer = 0, passo = 0, proximo = 0;
const mid = n => 440 * Math.pow(2, (n - 69) / 12);
const ACORDES = [[48, 0, 4, 7], [45, 0, 3, 7], [41, 0, 4, 7], [43, 0, 4, 7]];
const MELO = [[76, 79, 81, 79, 76, 0, 74, 76], [72, 76, 81, 0, 79, 76, 74, 72], [77, 81, 84, 81, 77, 0, 76, 74], [79, 83, 86, 83, 79, 76, 74, 0]];
const BPM = 126, P16 = 60 / BPM / 4;

function osc(tipo, f, t, dur, vol, dest, f2) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || sfxG); o.start(t); o.stop(t + dur + 0.05);
}
function rui(t, dur, vol, freq, q, tipo, dest, f2) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = ruido; s.loop = true; f.type = tipo || 'bandpass'; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = q || 1;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || sfxG); s.start(t); s.stop(t + dur + 0.05);
}
function nota(passoN, t) {
  const bar = (passoN >> 4) & 3, p = passoN & 15, ac = ACORDES[bar];
  if (p % 4 === 0 || p === 6 || p === 10) osc('triangle', mid(ac[0] + (p === 6 || p === 14 ? 12 : 0)), t, P16 * 1.8, 0.26, musG);
  const arp = ac[1 + (p % 3)] + ac[0] + 12 + (p % 8 > 4 ? 12 : 0);
  osc('square', mid(arp), t, P16 * 0.8, 0.045, musG);
  if (p % 2 === 0) { const m = MELO[bar][p >> 1]; if (m) osc('triangle', mid(m), t, P16 * 1.9, 0.11, musG); }
  if (p % 8 === 0) osc('sine', 120, t, 0.16, 0.5, musG, 40);
  if (p % 8 === 4) rui(t, 0.1, 0.12, 1800, 0.8, 'highpass', musG);
  if (p % 2 === 1) rui(t, 0.03, 0.05, 7000, 0.7, 'highpass', musG);
}
function agenda() {
  if (!tocando) return;
  while (proximo < ctx.currentTime + 0.18) { nota(passo & 63, proximo); proximo += P16; passo++; }
}
export const Som = {
  iniciar() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    mestre = ctx.createGain(); mestre.gain.value = mudo ? 0 : 0.8; mestre.connect(ctx.destination);
    musG = ctx.createGain(); musG.gain.value = 0.55; musG.connect(mestre);
    sfxG = ctx.createGain(); sfxG.gain.value = 0.9; sfxG.connect(mestre);
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; ruido = b;
    // mar ao fundo
    amb = ctx.createBufferSource(); amb.buffer = ruido; amb.loop = true; const af = ctx.createBiquadFilter(); af.type = 'lowpass'; af.frequency.value = 520; ambG = ctx.createGain(); ambG.gain.value = 0.14;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 0.08; lfo.connect(lg); lg.connect(ambG.gain); lfo.start();
    amb.connect(af); af.connect(ambG); ambG.connect(sfxG); amb.start();
    // risco da prancha (acompanha a velocidade)
    const c = ctx.createBufferSource(); c.buffer = ruido; c.loop = true; carF = ctx.createBiquadFilter(); carF.type = 'bandpass'; carF.frequency.value = 1400; carF.Q.value = 0.7; carG = ctx.createGain(); carG.gain.value = 0; c.connect(carF); carF.connect(carG); carG.connect(sfxG); c.start();
    // tubo: rumor grave
    const t = ctx.createBufferSource(); t.buffer = ruido; t.loop = true; const tf = ctx.createBiquadFilter(); tf.type = 'lowpass'; tf.frequency.value = 260; tubG = ctx.createGain(); tubG.gain.value = 0; t.connect(tf); tf.connect(tubG); tubG.connect(sfxG); t.start();
  },
  musica(on) {
    if (!ctx) return; if (on && !tocando) { tocando = true; passo = 0; proximo = ctx.currentTime + 0.05; timer = setInterval(agenda, 30); }
    if (!on && tocando) { tocando = false; clearInterval(timer); }
  },
  mudo(m) { mudo = m; if (mestre) mestre.gain.value = m ? 0 : 0.8; },
  eMudo() { return mudo; },
  pausar(p) { if (!ctx) return; p ? ctx.suspend() : ctx.resume(); },
  surfe(v, carv, tubo) { if (!ctx) return; const t = ctx.currentTime; carG.gain.setTargetAtTime(Math.min(0.2, v / 32 * 0.14 + carv * 0.07), t, 0.05); carF.frequency.setTargetAtTime(900 + v * 55, t, 0.05); tubG.gain.setTargetAtTime(tubo * 0.35, t, 0.1); },
  calar() { if (!ctx) return; const t = ctx.currentTime; carG.gain.setTargetAtTime(0, t, 0.05); tubG.gain.setTargetAtTime(0, t, 0.05); },
  apito() { if (!ctx) return; const t = ctx.currentTime; osc('square', 880, t, 0.5, 0.18); osc('square', 1180, t + 0.01, 0.5, 0.14); osc('sawtooth', 440, t, 0.6, 0.1); },
  pulo() { if (!ctx) return; const t = ctx.currentTime; osc('square', 300, t, 0.18, 0.2, 0, 900); rui(t, 0.2, 0.15, 2500, 0.6, 'highpass'); },
  pouso(perfeito) { if (!ctx) return; const t = ctx.currentTime; rui(t, 0.25, 0.4, 500, 0.7, 'lowpass', 0, 120); osc('triangle', 180, t, 0.15, 0.4, 0, 60); if (perfeito) { osc('square', mid(84), t + 0.08, 0.12, 0.12); osc('square', mid(91), t + 0.18, 0.2, 0.12); } },
  impulso(q) { if (!ctx) return; const t = ctx.currentTime; osc('square', mid(72), t, 0.09, 0.14); osc('square', mid(q > 0.75 ? 84 : 79), t + 0.07, 0.15, 0.14); if (q > 0.75) osc('square', mid(88), t + 0.14, 0.2, 0.12); },
  falha() { if (!ctx) return; const t = ctx.currentTime; osc('square', 140, t, 0.12, 0.12, 0, 90); },
  truque() { if (!ctx) return; const t = ctx.currentTime; osc('triangle', mid(79), t, 0.12, 0.2); osc('triangle', mid(86), t + 0.08, 0.2, 0.2); },
  tubo() { if (!ctx) return; const t = ctx.currentTime; rui(t, 0.7, 0.3, 300, 0.5, 'lowpass', 0, 1200); osc('sine', mid(60), t, 0.5, 0.15); },
  caiu() { if (!ctx) return; const t = ctx.currentTime; rui(t, 1.2, 0.6, 3000, 0.6, 'lowpass', 0, 120); osc('sawtooth', 330, t, 0.9, 0.18, 0, 55); },
  ding(i) { if (!ctx) return; const t = ctx.currentTime; osc('triangle', mid(72 + (i || 0) * 2), t, 0.35, 0.3); osc('sine', mid(84 + (i || 0) * 2), t, 0.35, 0.12); },
  aplauso(f) { if (!ctx) return; const t = ctx.currentTime, d = 0.6 + (f || 1) * 1.8; for (let i = 0; i < 26 * (f || 1); i++) rui(t + Math.random() * d, 0.05, 0.12 * (f || 1), 1200 + Math.random() * 2500, 0.8, 'bandpass'); },
  fanfarra(n) { if (!ctx) return; const t = ctx.currentTime, seq = n >= 3 ? [72, 76, 79, 84, 88, 91] : n === 2 ? [72, 76, 79, 84] : [72, 76, 79]; seq.forEach((m, i) => { osc('square', mid(m), t + i * 0.12, 0.3, 0.14); osc('triangle', mid(m - 12), t + i * 0.12, 0.3, 0.2); }); },
  clique() { if (!ctx) return; const t = ctx.currentTime; osc('square', mid(76), t, 0.06, 0.1); },
};
