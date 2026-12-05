/* ====================================================================
   [MODULO_AUDIO]  Web Audio: trilha calma em tom menor + sons de toque
   ==================================================================== */
const Som = (() => {
  let ac, mus, fx, ruidoBuf, prox = 0, passo = 0, timer = null, mudo = false;
  const f = s => 261.63 * Math.pow(2, s / 12);
  const PENTA = [0, 3, 5, 7, 10];
  const ACORDES = [[-3, 0, 4], [-7, -3, 0], [0, 4, 7], [-5, -1, 2]];
  function ini() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A();
    mus = ac.createGain(); mus.gain.value = mudo ? 0 : .42; mus.connect(ac.destination);
    fx = ac.createGain(); fx.gain.value = mudo ? 0 : .9; fx.connect(ac.destination);
    ruidoBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    prox = ac.currentTime + .1; timer = setInterval(agenda, 100);
  }
  function tom(fr, t, dur, vol, tipo, dest) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo || 'sine'; o.frequency.value = fr;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(dest || fx); o.start(t); o.stop(t + dur + .05);
  }
  const marimba = (fr, t, v, d) => { tom(fr, t, .5, v, 'sine', d); tom(fr * 4, t, .09, v * .3, 'sine', d); };
  const violao = (fr, t, v, d) => { tom(fr, t, 1, v * .55, 'triangle', d); tom(fr * 2, t, .4, v * .18, 'sine', d); };
  function ruido(t, dur, f0, f1, vol) {
    const s = ac.createBufferSource(); s.buffer = ruidoBuf;
    const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 1.2;
    b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .25); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(b); b.connect(g); g.connect(fx); s.start(t); s.stop(t + dur + .05);
  }
  function agenda() {
    if (!ac || mudo) { if (ac) prox = Math.max(prox, ac.currentTime); return; }
    const sub = 60 / 66 / 2;
    while (prox < ac.currentTime + .35) {
      const bar = Math.floor(passo / 8) % 4, i = passo % 8, ch = ACORDES[bar];
      violao(f(ch[[0, 1, 2, 1, 0, 1, 2, 1][i]] - 12), prox, .16, mus);
      if (i === 0) violao(f(ch[0] - 24), prox, .2, mus);
      if ([0, 3, 5, 6].includes(i) && Math.random() < .5) marimba(f(PENTA[Math.floor(Math.random() * 5)] + (Math.random() < .35 ? 12 : 0)), prox + .01, .09, mus);
      prox += sub; passo++;
    }
  }
  const ok = fn => (...a) => { if (ac && !mudo) fn(...a); };
  return {
    iniciar: ini,
    get mudo() { return mudo; },
    setMudo(m) { mudo = m; if (ac) { mus.gain.value = m ? 0 : .42; fx.gain.value = m ? 0 : .9; } },
    achou: ok(n => { const t = ac.currentTime, s = PENTA[n % 5] + 12 * Math.floor((n % 10) / 5) + 12; marimba(f(s), t, .3, fx); tom(f(s + 12), t + .07, .5, .1, 'sine'); tom(f(s + 19), t + .14, .6, .08, 'sine'); }),
    errou: ok(() => { const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(80, t + .18); g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g); g.connect(fx); o.start(t); o.stop(t + .25); }),
    abrir: ok(tipo => { const t = ac.currentTime; if (tipo === 'tampa') { tom(150, t, .15, .3, 'sine'); tom(300, t + .05, .1, .12, 'triangle'); ruido(t, .12, 900, 400, .1); } else if (tipo === 'balde') { tom(330, t, .2, .25, 'sine'); tom(495, t + .06, .2, .15, 'sine'); } else if (tipo === 'arbusto') ruido(t, .4, 700, 2200, .22); else ruido(t, .3, 400, 1800, .18); }),
    radar: ok(() => { const t = ac.currentTime; tom(1175, t, .9, .22, 'sine'); tom(1175, t + .28, .8, .09, 'sine'); tom(1760, t, .5, .05, 'sine'); }),
    liberar: ok(() => { const t = ac.currentTime; [0, 4, 7, 12, 16, 19].forEach((s, i) => marimba(f(s + 12), t + i * .09, .25, fx)); ruido(t, .9, 300, 3000, .12); }),
    tique: ok(() => { tom(880, ac.currentTime, .08, .08, 'sine'); }),
    fanfarra: ok(() => { const t = ac.currentTime; [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => { marimba(f(s + 12), t + i * .11, .3, fx); }); [0, 4, 7, 12].forEach(s => tom(f(s + 12), t + .85, 1.6, .12, 'triangle')); [12, 16, 19, 24].forEach(s => tom(f(s + 12), t + .85, 1.4, .07, 'sine')); })
  };
})();

