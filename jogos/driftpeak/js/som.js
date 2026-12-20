// Som 100% gerado na hora (Web Audio, sem arquivos): lâminas na neve e no gelo, vento, avalanche, guizos, cachorro e trilha original
// que ganha camadas com a velocidade e o perigo.
let X = null, sai, eco, mus, B = {}, N = {}, ligado = true, prox = 0, passo = 0;
try { ligado = localStorage.getItem('driftpeak.som') !== '0'; } catch (e) {}
const G = v => { const g = X.createGain(); g.gain.value = v; return g; }, F = (t, f, q = .7) => { const b = X.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }, liga = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n.at(-1); }, ir = (p, v, t = .08) => p.setTargetAtTime(v, X.currentTime, t), pan = v => { const p = X.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, v)); return p; };
function ruido(tipo, s = 3) { const n = X.sampleRate * s | 0, b = X.createBuffer(1, n, X.sampleRate), d = b.getChannelData(0); let a = 0, c = 0, e = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (tipo === 'rosa') { a = .997 * a + w * .029; c = .985 * c + w * .032; e = .95 * e + w * .048; d[i] = (a + c + e + w * .04) * 2.2; } else if (tipo === 'marrom') { a = (a + .02 * w) / 1.02; d[i] = a * 3.5; } else d[i] = w; } const m = 2400; for (let i = 0; i < m; i++) d[i] = d[i] * i / m + d[n - m + i] * (1 - i / m); return b; }
const laco = (b, dst) => { const s = X.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = b.duration - .06; s.connect(dst); s.start(0, Math.random()); };

// nota de corda dedilhada (Karplus-Strong), calculada uma vez por altura
const cordas = new Map(); function corda(m) { if (cordas.has(m)) return cordas.get(m); const f = 440 * 2 ** ((m - 69) / 12), n = X.sampleRate * 1.9 | 0, b = X.createBuffer(1, n, X.sampleRate), d = b.getChannelData(0), p = Math.round(X.sampleRate / f), q = new Float32Array(p); let u = 0; for (let i = 0; i < p; i++) { u = u * .45 + (Math.random() * 2 - 1) * .55; q[i] = u; } for (let i = 0; i < n; i++) { const k = i % p, v = q[k]; d[i] = v * Math.min(1, i / 60) * (1 - i / n); q[k] = (v + q[(k + 1) % p]) * .4975; } cordas.set(m, b); return b; }

export const Som = {
  get ligado() { return ligado; },
  iniciar() {
    if (X) { if (!document.hidden) X.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; X = new A();
    const c = X.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 3.5; sai = G(0); liga(sai, c, X.destination); ir(sai.gain, ligado ? .9 : 0, .3); this.no = c; this.X = X;
    const n = X.sampleRate * 2.8 | 0, im = X.createBuffer(2, n, X.sampleRate); for (let k = 0; k < 2; k++) { const d = im.getChannelData(k); let u = 0; for (let i = 0; i < n; i++) { u += ((Math.random() * 2 - 1) - u) * .45; d[i] = u * (1 - i / n) ** 3; } } eco = X.createConvolver(); eco.buffer = im; liga(eco, G(.55), sai);
    B = { br: ruido('branco'), ro: ruido('rosa', 4), ma: ruido('marrom', 4) };
    const camada = (b, fs, env) => { const g = G(0); laco(b, fs[0]); liga(...fs, g, sai); if (env) g.connect(env); return g; };
    N.fN = F('bandpass', 1500, .6); N.neve = camada(B.br, [N.fN, F('highpass', 420)]); N.ronco = camada(B.ma, [F('lowpass', 300)]); N.fG = F('bandpass', 3100, 3.5); N.gelo = camada(B.br, [N.fG]);
    N.fV = F('bandpass', 620, .6); N.pV = pan(0); N.vento = camada(B.ro, [N.fV, N.pV], eco); N.asso = camada(B.ro, [N.fA = F('bandpass', 1900, 7)], eco); N.av1 = camada(B.ma, [F('lowpass', 130)]); N.av2 = camada(B.ro, [F('bandpass', 340, .5)], eco);
    mus = G(.0); mus.connect(sai); const e2 = G(.35); mus.connect(e2); e2.connect(eco); this.musica(true); prox = X.currentTime + .3; [38, 45, 50, 53, 57, 60, 62, 65, 67, 69, 72, 74, 77, 79, 81].forEach((m, i) => setTimeout(() => corda(m), 60 * i));
    document.addEventListener('visibilitychange', () => { if (X) document.hidden ? X.suspend() : X.resume(); });
  },
  alternar() { ligado = !ligado; try { localStorage.setItem('driftpeak.som', ligado ? '1' : '0'); } catch (e) {} if (X) ir(sai.gain, ligado ? .9 : 0, .05); return ligado; },
  musica(l) { if (X) ir(mus.gain, l ? .62 : .18, .5); },
  // e: v(0-1), curva(-1..1), ar, gelo, perigo(0-1), turbo, deita, jogo
  atualizar(e) {
    if (!X || X.state !== 'running') return; const c = e.ar ? 0 : 1, a = Math.abs(e.curva), j = e.jogo ? 1 : 0, t = X.currentTime;
    ir(N.neve.gain, j * c * (.05 + e.v * .13 + a * .20) * (1 - e.gelo * .6), .05); ir(N.fN.frequency, 1000 + e.v * 1100 + a * 1700, .06); ir(N.ronco.gain, j * c * (.10 + e.v * .34), .07); ir(N.gelo.gain, j * c * e.gelo * (.10 + a * .28) * (.4 + e.v), .05); ir(N.fG.frequency, 2500 + e.v * 1300 + a * 900, .08);
    ir(N.vento.gain, .05 + j * e.v ** 1.5 * .26 + (e.ar ? .10 : 0), .2); ir(N.fV.frequency, 360 + e.v * 800 + 160 * Math.sin(t * .5), .3); ir(N.pV.pan, .5 * Math.sin(t * .21) - e.curva * .35, .3); ir(N.asso.gain, j * Math.max(0, e.v - .45) * .12 + e.turbo * .12, .2); ir(N.fA.frequency, 1500 + e.v * 900 + 300 * Math.sin(t * .8), .3);
    const p = e.perigo; ir(N.av1.gain, p * 1.15, .25); ir(N.av2.gain, p * p * .42, .25); this.toca(e, t);
  },
  // trilha original em ré menor: dedilhado, baixo, tambor e chocalho; cada camada entra conforme a corrida esquenta
  toca(e, t) {
    const bpm = 108 + e.v * 20, q = 60 / bpm / 4, H = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64], [50, 57, 62, 65], [43, 50, 58, 62], [45, 52, 57, 61], [45, 52, 57, 64]], M = [74, 0, 0, 72, 0, 69, 0, 0, 77, 0, 74, 0, 0, 72, 0, 0, 69, 0, 0, 67, 69, 0, 72, 0, 74, 0, 0, 0, 0, 0, 0, 0];
    if (prox < t - .5) prox = t + .05; while (prox < t + .14) { const s = passo++ % 128, c = H[s >> 4], k = s % 16, j = e.jogo, T = prox;
      if ([0, 3, 6, 8, 11, 14].includes(k)) this.dedilha(c[[0, 2, 3, 1, 2, 3][[0, 3, 6, 8, 11, 14].indexOf(k)]] + 12, T, .20, (k - 8) / 20); if (k === 0 || (j && (k === 6 || k === 10))) this.baixo(c[0] - 12, T, k ? .18 : .3); if (j && M[s % 32] && s >= 32) this.dedilha(M[s % 32], T, .26, .15);
      if (j) { if (k === 0 || k === 8 || (e.v > .5 && k === 11)) this.tambor(T, 62, .55); if (k === 4 || k === 12) this.batida(T, 900, .16, .12); if (e.v > .25 && k % 2 === 0) this.batida(T, 7000, k % 4 ? .05 : .03, .035); if (e.perigo > .4 && k % 2 === 0) this.tambor(T, 48, .45 * e.perigo); } prox += q; }
  },
  dedilha(m, t, v, p = 0) { const s = X.createBufferSource(); s.buffer = corda(m); const g = G(v); liga(s, g, pan(p), mus); s.start(t); },
  baixo(m, t, v) { const o = X.createOscillator(), g = G(0); o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((m - 69) / 12); liga(o, F('lowpass', 420), g, mus); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .55); o.start(t); o.stop(t + .6); },
  tambor(t, f, v, d = mus) { const o = X.createOscillator(), g = G(0); o.frequency.setValueAtTime(f * 2.4, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); liga(o, g, d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.start(t); o.stop(t + .3); },
  batida(t, f, v, d) { const s = X.createBufferSource(), g = G(0); s.buffer = B.br; liga(s, F('bandpass', f, .8), g, mus); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.start(t, Math.random() * 2, d + .02); },
  sopro(f0, f1, v, at, d, p = 0, q = .8) { if (!X) return; const t = X.currentTime, s = X.createBufferSource(), g = G(0), f = F('bandpass', f0, q), P = pan(p); s.buffer = B.ro; liga(s, f, g, P, sai); P.connect(eco); f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + at + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.001, t + at + d); s.start(t, Math.random() * 2, at + d + .05); },
  sino(m, v, t0 = 0, p = 0) { if (!X) return; const t = X.currentTime + t0, f = 440 * 2 ** ((m - 69) / 12), P = pan(p); P.connect(sai); P.connect(eco); for (const [k, a, d] of [[1, 1, .5], [2.76, .45, .28], [5.4, .25, .14], [8.9, .12, .07]]) { const o = X.createOscillator(), g = G(0); o.frequency.value = f * k; liga(o, g, P); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.start(t); o.stop(t + d + .02); } },
  guizo(n, p) { const E = [74, 77, 79, 81, 84, 86, 89, 91]; this.sino(E[Math.min(n, 7)] + 12, .09, 0, p); this.sino(E[Math.min(n, 7)] + 12.3, .05, .03, p); },
  pulo() { this.sopro(500, 1700, .22, .03, .28); }, pouso(f) { if (!X) return; this.sopro(900, 260, .25 + f * .3, .005, .4); this.tambor(X.currentTime, 55, .3 + f * .5, sai); }, desvio(p) { this.sopro(500, 2200, .35, .07, .22, p, 1.6); },
  madeira() { if (!X) return; for (let i = 0; i < 5; i++) { const t = X.currentTime + i * .035 * Math.random() * 2; this.tambor(t, 150 + Math.random() * 170, .32, sai); } this.sopro(2600, 700, .4, .002, .25); }, neve() { this.sopro(1300, 300, .5, .004, .5); if (X) this.tambor(X.currentTime, 80, .5, sai); }, gelo() { for (let i = 0; i < 8; i++) this.sino(88 + Math.random() * 22, .06, Math.random() * .25, Math.random() - .5); this.neve(); },
  tropeco() { this.neve(); this.latido(.16); }, turbo() { this.sopro(260, 2600, .5, .18, .8); [62, 69, 74, 81].forEach((m, i) => this.sino(m + 12, .10, i * .06)); }, poder() { [74, 79, 83, 86].forEach((m, i) => this.sino(m + 7, .10, i * .07)); }, entrega() { [74, 77, 81, 86, 89].forEach((m, i) => this.sino(m + 5, .13, i * .10, (i - 2) / 4)); this.latido(.5); }, truque() { [81, 84, 88].forEach((m, i) => this.sino(m, .1, i * .05)); }, toque() { this.sino(86, .05); },
  fim() { if (!X) return; this.neve(); this.tambor(X.currentTime, 44, .9, sai); this.sopro(700, 120, .6, .02, 1.6); [62, 58, 53, 50].forEach((m, i) => { const s = X.createBufferSource(); s.buffer = corda(m); liga(s, G(.4), sai); s.start(X.currentTime + .5 + i * .22); }); },
  latido(t0 = 0, n = 2) { if (!X) return; for (let i = 0; i < n; i++) { const t = X.currentTime + t0 + i * .21, o = X.createOscillator(), g = G(0), f = F('bandpass', 900, 1.4), f2 = F('bandpass', 1700, 2), r = X.createBufferSource(), rg = G(.5); o.type = 'sawtooth'; o.frequency.setValueAtTime(240, t); o.frequency.linearRampToValueAtTime(430, t + .035); o.frequency.exponentialRampToValueAtTime(170, t + .13); r.buffer = B.ro; r.connect(rg); for (const x of [f, f2]) { o.connect(x); rg.connect(x); x.connect(g); } g.connect(sai); g.connect(eco); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.42, t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.start(t); o.stop(t + .17); r.start(t, 0, .17); } },
};
