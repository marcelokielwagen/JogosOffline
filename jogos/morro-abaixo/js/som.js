// Canhões, explosões, ricochetes e fogo são gravações de verdade (CC0, montadas por ferramentas/morro-abaixo/sons-tiros.py); o resto é gerado na hora
// (Web Audio), com eco de vale e atraso pela distância. Se o arquivo faltar, os sons gerados tomam o lugar dos gravados.
const TIROS = {disparo0:[0.3,1.3393], disparo1:[1.6993,1.4286], disparo2:[3.1878,1.5789], explosao0:[4.8268,2.4], explosao1:[7.2868,2.2609], explosao2:[9.6076,2.5882], capsula0:[12.2559,0.42], capsula1:[12.7359,0.42], metal0:[13.2159,0.4], metal1:[13.6759,0.4], metal2:[14.1359,0.45], metal3:[14.6459,0.4], fogo:[15.1059,3.5], troca:[18.6659,0.4468]};
export function criarSom(prefs) {
  let A = null, seco, eco, amb, mus, ru, laco = null, ambNos = [], vivos = 0, cen = 'vale', prox = 0, passoM = 0, tenso = false, ass = null;
  const cam = { x: -46, y: 10, z: 0, s: 1 }, r = (a, b) => a + Math.random() * (b - a), ultimo = {};
  const G = {}, arquivo = fetch(new URL('../audio/tiros.aac', import.meta.url)).then(q => q.ok ? q.arrayBuffer() : null).catch(() => null); let pronto = null;
  async function abrirGravados() {
    const dados = await arquivo; if (!dados) return; const tudo = await A.decodeAudioData(dados), x = tudo.getChannelData(0), sr = tudo.sampleRate;
    let m = 0; while (m < .28 * sr && Math.abs(x[m]) < .3) m++; const atraso = m < .28 * sr ? m / sr - .05 : 0;   // cada aparelho atrasa um pouco o começo do arquivo: o estalo em 0,05 s mostra quanto
    for (const n in TIROS) { const [ini, dur] = TIROS[n], a = Math.max(0, Math.round((ini + atraso) * sr)), b = A.createBuffer(1, Math.round(dur * sr), sr); b.copyToChannel(x.subarray(a, a + b.length), 0); (G[n.replace(/\d+$/, '')] ||= []).push(b); }
  }
  function gravado(n, s, t, vol, v = r(.95, 1.06)) { const L = G[n]; if (!L) return false; const o = A.createBufferSource(), g = A.createGain(); o.buffer = L[Math.random() * L.length | 0]; o.playbackRate.value = v; g.gain.value = vol; o.connect(g).connect(s); o.start(t); vivos++; o.onended = () => { vivos--; g.disconnect(); }; return true; }
  function ligar() {
    if (A) { if (A.state === 'suspended') A.resume(); return; }
    const K = window.AudioContext || window.webkitAudioContext; if (!K) return; A = new K();
    const comp = A.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; const meia = A.createGain(), teto = A.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 3, m = Math.abs(x); cv[i] = Math.sign(x) * (m < .6 ? m : .6 + .36 * Math.tanh((m - .6) / .36)); } teto.curve = cv; meia.gain.value = 1 / 3; comp.connect(meia).connect(teto).connect(A.destination);   // arredonda os picos em vez de estourar no alto-falante
    seco = A.createGain(); seco.connect(comp); const conv = A.createConvolver(), n = Math.floor(A.sampleRate * 3), b = A.createBuffer(2, n, A.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let s = 0; for (let i = 0; i < n; i++) { const t = i / A.sampleRate, k = Math.min(.95, t * .5); s = s * k + (Math.random() * 2 - 1) * (1 - k); d[i] = s * Math.exp(-t * 1.7) * 1.5; }
      for (const e of [.29, .47, .71]) { const i = Math.floor((e + c * .03) * A.sampleRate); for (let j = 0; j < 500; j++) d[i + j] += (Math.random() * 2 - 1) * .5 * (1 - j / 500) * (1 - e * .7); }   // paredões do vale
    }
    conv.buffer = b; conv.connect(comp); eco = A.createGain(); eco.connect(conv);
    amb = A.createGain(); amb.connect(comp); mus = A.createGain(); mus.connect(comp); const me = A.createGain(); me.gain.value = .5; mus.connect(me).connect(conv);
    ru = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); { const d = ru.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    volumes(); ambiente(cen); setInterval(musica, 120); pronto = abrirGravados().catch(() => 0);
  }
  function volumes() { if (!A) return; seco.gain.value = prefs.som ? .9 : 0; eco.gain.value = prefs.som ? .42 : 0; amb.gain.value = prefs.som ? .5 : 0; mus.gain.value = prefs.musica ? .34 : 0; }
  function saida(p) {
    const g = A.createGain(), e = A.createGain(), pan = A.createStereoPanner(), d = p ? Math.hypot(p.x - cam.x, p.z - cam.z) : 0;
    pan.pan.value = p ? Math.max(-.8, Math.min(.8, (p.z - cam.z) / (d + 12) * cam.s)) : 0; g.gain.value = 1 / (1 + d / 46); e.gain.value = .35 + Math.min(1, d / 80) * .75;
    g.connect(pan).connect(seco); g.connect(e).connect(eco); return { g, t: A.currentTime + Math.min(.22, d / 340) + .003 };
  }
  function sopro(s, t, dur, tipo, f0, f1, q, vol, ata = .003) {
    if (vivos > 60) return; const n = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); n.buffer = ru; n.playbackRate.value = r(.85, 1.15); n.loop = true;
    f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + ata); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    n.connect(f).connect(g).connect(s); n.start(t, r(0, 1.5)); n.stop(t + dur + .05); vivos++; n.onended = () => { vivos--; g.disconnect(); };
  }
  function tom(s, t, dur, f0, f1, vol, tipo = 'sine', ata = .003) {
    if (vivos > 90) return; const o = A.createOscillator(), g = A.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(8, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + ata); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
    o.connect(g).connect(s); o.start(t); o.stop(t + dur + .05); vivos++; o.onended = () => { vivos--; g.disconnect(); };
  }
  const SONS = {
    pedra(s, t, f) { sopro(s, t, .13 + f * .12, 'bandpass', r(500, 1100), 260, 1.2, f * .9); tom(s, t, .16, r(130, 190), 55, f * .55); },
    quebra(s, t, f) { sopro(s, t, .4, 'lowpass', 2600, 240, .7, .75 * f); tom(s, t, .3, 110, 38, .6 * f); for (let i = 0; i < 7; i++) sopro(s, t + r(.05, .75), r(.03, .09), 'bandpass', r(900, 3400), r(500, 900), 3, r(.08, .28) * f); },
    baque(s, t, f) { f = Math.min(1, f); tom(s, t, .55, 88, 28, 1.1 * f); sopro(s, t, .34, 'lowpass', 1500, 120, .6, .9 * f); },
    madeira(s, t, f) { for (let i = 0; i < 3; i++) sopro(s, t + i * r(.01, .05), r(.04, .12), 'bandpass', r(700, 1900), r(350, 600), 4, f * .9); tom(s, t, .12, r(210, 320), 120, f * .35, 'triangle'); },
    explosao(s, t, f) { if (gravado('explosao', s, t, Math.min(1.9, .75 + f * .85), r(.94, 1.08) * (f > 1.1 ? .86 : f < .7 ? 1.12 : 1))) { tom(s, t, 1.1, 70, 22, .7 * f); return; } tom(s, t, 1.5, 82, 20, 1.5 * f); sopro(s, t, 1.7, 'lowpass', 3800, 70, .5, 1.5 * f); sopro(s, t, .09, 'highpass', 1800, 900, .5, .9 * f); sopro(s, t + .25, 2.6, 'lowpass', 300, 45, .5, .6 * f, .2); },
    sino(s, t, f) { for (let i = 0; i < 3; i++) { tom(s, t + i * .5, .27, 620, 640, .16 * f, 'square', .02); tom(s, t + i * .5 + .25, .27, 465, 480, .16 * f, 'square', .02); } },   // sirene
    ranger(s, t, f) { for (let i = 0; i < 5; i++) tom(s, t + i * .035 + r(0, .015), .05, r(95, 150), r(70, 110), .1 * f, 'sawtooth'); },
    disparo(s, t) { if (gravado('disparo', s, t, 1.35)) { gravado('capsula', s, t + r(.55, .8), .22); return; } tom(s, t, .5, 150, 30, 1.3); sopro(s, t, .06, 'highpass', 2400, 1200, .5, .8); sopro(s, t, .7, 'lowpass', 3000, 110, .6, 1.2); sopro(s, t + .32, .07, 'bandpass', 2300, 1300, 6, .2); sopro(s, t + .46, .06, 'bandpass', 1700, 900, 6, .22); },
    metal(s, t, f) { if (gravado('metal', s, t, .55 * f, r(.7, .95))) f *= .45; const b = r(190, 330); for (const [m, v] of [[1, .3], [2.76, .2], [5.4, .1]]) tom(s, t, r(.25, .5), b * m, b * m * .98, v * f, 'triangle'); sopro(s, t, .12, 'bandpass', r(1400, 2600), 700, 2, .6 * f); },
    vidro(s, t, f) { sopro(s, t, .08, 'highpass', 4200, 2600, .7, .5 * f); for (let i = 0; i < 8; i++) { const q = r(2400, 5600); tom(s, t + r(0, .35), r(.05, .16), q, q * .97, .07 * f); } },
    estouro(s, t) { sopro(s, t, .07, 'highpass', 1500, 700, .6, 1.1); tom(s, t, .1, 620, 160, .5); },
    caixa(s, t) { for (const [i, f] of [[0, 392], [.09, 523], [.18, 659]]) tom(s, t + i, .22, f, f, .14, 'square', .005); sopro(s, t, .1, 'bandpass', 1100, 500, 2, .6); },
    fogo(s, t, f) { if (!gravado('fogo', s, t, .5 * f)) sopro(s, t, 3, 'lowpass', 900, 300, .6, .5 * f, .2); },
    troca(s, t) { if (!gravado('troca', s, t, .7)) SONS.ranger(s, t, .8); },
    passo(s, t, f) { sopro(s, t, .06, 'lowpass', 900, 250, .8, .5 * f); },
    jato(s, t) { sopro(s, t, 2.6, 'bandpass', 420, 1500, .8, 1.1, 1.1); tom(s, t, 2.4, 190, 90, .22, 'sawtooth', 1); },
    duplica(s, t) { for (const [i, f] of [[0, 523], [.07, 784], [.14, 1047], [.21, 1568]]) for (const k of [.996, 1.004]) tom(s, t + i, .45, f * k, f * k, .13, 'triangle', .01); sopro(s, t, .5, 'bandpass', 600, 4200, 2, .4, .2); },
    agua(s, t) { sopro(s, t, .9, 'bandpass', 900, 2600, .8, .8, .03); tom(s, t, .3, 180, 60, .4); },
    trovao(s, t, f) { sopro(s, t, 4.5, 'lowpass', 420, 42, .6, 1.5 * f, .08); sopro(s, t + .5, 3.6, 'lowpass', 200, 40, .6, 1.1 * f, .5); sopro(s, t, .3, 'bandpass', 1500, 300, .6, .35 * f); },
    toque(s, t) { tom(s, t, .07, 520, 380, .14, 'triangle'); },
    moeda(s, t) { tom(s, t, .5, 988, 988, .14); tom(s, t + .08, .5, 1319, 1319, .14); },
    vitoria(s, t) { for (const [d, f] of [[0, 293.7], [.18, 349.2], [.36, 440], [.62, 587.3], [.62, 440], [.62, 293.7]]) for (const k of [.997, 1.003]) tom(s, t + d, d > .5 ? 2.4 : .5, f * k, f * k, .13, 'sawtooth', .04); tom(s, t + .62, 1, 73, 60, .7); },
    derrota(s, t) { for (const [d, f] of [[0, 220], [.4, 196], [.8, 174.6], [1.3, 146.8]]) tom(s, t + d, d > 1 ? 2.6 : .7, f, f * .995, .24, 'triangle', .05); tom(s, t + 1.3, 1.6, 60, 40, .6); }
  };
  function assobio(p, v) {            // o projétil cortando o ar
    if (!A) return;
    if (!p) { if (ass) { const a = ass; ass = null; a.g.gain.setTargetAtTime(0, A.currentTime, .05); setTimeout(() => { a.n.stop(); a.g.disconnect(); }, 400); } return; }
    if (!ass) { const n = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); n.buffer = ru; n.loop = true; f.type = 'bandpass'; f.Q.value = 5; g.gain.value = 0; n.connect(f).connect(g).connect(seco); g.connect(eco); n.start(); ass = { n, f, g }; }
    const d = Math.hypot(p.x - cam.x, p.y - cam.y, p.z - cam.z); ass.f.frequency.setTargetAtTime(260 + v * 26, A.currentTime, .08); ass.g.gain.setTargetAtTime(.5 * Math.min(1, v / 30) / (1 + d / 18), A.currentTime, .08);
  }
  function ambiente(c) {
    cen = c; if (!A) return; for (const n of ambNos) { if (n.stop) n.stop(); n.disconnect(); } ambNos = []; clearInterval(laco);
    const leito = (tipo, f, q, vol, vel, onda) => { const n = A.createBufferSource(), fi = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), og = A.createGain(); n.buffer = ru; n.loop = true; n.playbackRate.value = r(.7, 1); fi.type = tipo; fi.frequency.value = f; fi.Q.value = q; g.gain.value = vol; o.frequency.value = vel; og.gain.value = vol * onda; o.connect(og).connect(g.gain); n.connect(fi).connect(g).connect(amb); n.start(); o.start(); ambNos.push(n, o, g); };
    const V = { vale: .05, costa: .05, neve: .15, areia: .12, chuva: .13, vulcao: .16, lua: .03 }[c] || .06; leito('lowpass', 420, .5, V, .07, .5); leito('bandpass', c === 'neve' ? 720 : 520, 3, V * .5, .11, .8);
    if (c === 'costa') { leito('lowpass', 900, .4, .16, .12, .85); leito('highpass', 2600, .4, .03, .12, .9); }
    if (c === 'vulcao') leito('lowpass', 130, .8, .5, .2, .5);
    if (c === 'chuva') { leito('highpass', 1700, .4, .11, .05, .15); leito('bandpass', 700, .5, .12, .09, .2); }
    laco = setInterval(() => {
      if (document.hidden || Math.random() > .42) return; const t = A.currentTime + .02, g = A.createGain(), p = A.createStereoPanner(), e = A.createGain(); e.gain.value = prefs.som ? .4 : 0; p.pan.value = r(-.8, .8); g.connect(p).connect(amb); g.connect(e).connect(eco); setTimeout(() => { g.disconnect(); e.disconnect(); }, 4000);
      if (c === 'vale') { const f = r(2300, 4200), n = 2 + (Math.random() * 5 | 0); for (let i = 0; i < n; i++) tom(g, t + i * r(.09, .15), .08, f * r(.9, 1.15), f * r(.85, 1.2), .05, 'sine', .02); }
      else if (c === 'costa') for (let i = 0; i < 3; i++) tom(g, t + i * .34, .28, 1250, 780, .035, 'triangle', .05);
      else if (c !== 'chuva' && c !== 'lua') sopro(g, t, 2.6, 'bandpass', 380, 900, 6, .16, 1.2);
    }, 1900);
  }
  // música própria, sorteada na hora: batida seca, baixo pulsante e notas curtas de sintetizador
  const ESC = [146.8, 164.8, 174.6, 196, 220, 246.9, 261.6, 293.7, 329.6, 349.2]; let grau = 4;
  function corda(t, f, v) { tom(mus, t, .34, f, f, v * .3, 'square', .006); tom(mus, t + .27, .3, f * 1.003, f * 1.003, v * .12, 'square', .006); tom(mus, t, .5, f / 2, f / 2, v * .5, 'triangle', .006); }
  function musica() {
    if (!prefs.musica || document.hidden || A.state !== 'running') { prox = 0; return; } const P = 60 / 104 / 2; if (prox < A.currentTime) prox = A.currentTime + .1;
    while (prox < A.currentTime + .35) {
      const k = passoM % 16, t = prox, parte = Math.floor(passoM / 64) % 4;
      if (k === 0) { const f = ESC[[0, 0, 3, 4, 0, 6, 3, 0][Math.floor(passoM / 16) % 8]] / 2; for (const q of [1, 1.5, 2.003]) tom(mus, t, P * 17, f * q, f * q, .1, 'triangle', 1.2); }
      if (k % 2 === 0 || k % 8 === 3) { const f = ESC[[0, 0, 3, 4, 0, 6, 3, 0][Math.floor(passoM / 16) % 8]] / 2; tom(mus, t, .2, f, f * .995, .2, 'triangle', .005); tom(mus, t, .12, f * 2, f, .035, 'sawtooth', .005); }
      if (tenso || parte !== 0) { if (k === 0 || k === 6 || k === 8) { tom(mus, t, .7, 92, 44, k ? .42 : .65); sopro(mus, t, .12, 'lowpass', 900, 200, .6, .25); } if (k % 4 === 2 || (tenso && k % 2)) sopro(mus, t, .06, 'bandpass', 1900, 900, 1.5, .09); }
      if (parte !== 3 && [0, 3, 4, 6, 8, 10, 11, 14].includes(k) && Math.random() < .74) { grau = k === 0 ? [0, 2, 4, 7][Math.random() * 4 | 0] : Math.max(0, Math.min(9, grau + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0])); corda(t, ESC[grau] * (parte === 2 ? 2 : 1), .2); }
      passoM++; prox += P;
    }
  }
  return { ligar, volumes, ambiente, assobio, tensao: v => { tenso = v; }, ouvir(p, s) { cam.x = p.x; cam.y = p.y; cam.z = p.z; cam.s = s; },
    tocar(n, p, f = 1) { if (!A || !prefs.som || A.state !== 'running') return; const t0 = A.currentTime, esp = { pedra: .05, quebra: .05, madeira: .05, sino: .22, baque: .06 }[n] || 0; if (t0 - (ultimo[n] ?? -9) < esp) return; ultimo[n] = t0; const s = saida(p); SONS[n](s.g, s.t, f); setTimeout(() => s.g.disconnect(), 8000); },
    get pronto() { return pronto; }, pausar() { if (A) A.suspend(); } };
}
