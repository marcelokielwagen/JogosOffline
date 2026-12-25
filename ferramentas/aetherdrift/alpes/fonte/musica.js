/* =====================================================================
   MÚSICA — peça original para o vale (opcional, desligada de início):
   valsa lenta em ré maior, piano de feltro e cordas ao fundo, tocada na
   hora. Entre uma volta e outra há um respiro só com os sons do vale.
   ===================================================================== */
function criarMusica(ctx, saida) {
  const BAT = 60 / 63, COMP = BAT * 3, bus = ctx.createGain(); bus.gain.value = 0;
  const sala = ctx.createConvolver(), molhado = ctx.createGain(), tom = ctx.createBiquadFilter(); tom.type = 'lowpass'; tom.frequency.value = 5200; molhado.gain.value = 0.42; bus.connect(tom); tom.connect(saida); tom.connect(molhado); molhado.connect(sala); sala.connect(saida);
  function* fazerSala() { const sr = ctx.sampleRate, n = Math.round(sr * 2.4), b = ctx.createBuffer(2, n, sr); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let q = 0; for (let i = 0; i < n; i++) { const s = i / sr; q += (Math.random() * 2 - 1 - q) * (0.55 * Math.exp(-s * 1.1) + 0.05); d[i] = q * Math.exp(-s * 2) * Math.min(1, s * 40); if (i % 6000 === 0) yield; } } yield; sala.buffer = b; return b; }

  // ---- instrumentos: poucas notas prontas, as outras saem delas mudando a velocidade ----
  const SR = 32000, hz = m => 440 * 2 ** ((m - 69) / 12), PIANO = {}, BASES = [38, 45, 52, 59, 66, 73, 80]; let cordas = null;
  function* notaPiano(m) {   // cordas de aço com feltro: harmônicos que se esticam, dois fios quase iguais, martelo macio
    const f = hz(m), dur = 5.5 - (m - 38) * 0.05, n = Math.round(SR * dur), b = ctx.createBuffer(1, n, SR), d = b.getChannelData(0), B = 0.00022 * 2 ** ((m - 50) / 14);
    for (let h = 1; h <= 12; h++) for (const [des, g] of [[-0.00022, 0.55], [0.0003, 0.45]]) {
      const fr = f * h * Math.sqrt(1 + B * h * h) * (1 + des); if (fr > 9000) break; const w = TAU * fr / SR, k = 2 * Math.cos(w), a = g * Math.exp(-(h - 1) * 0.62) / h ** 0.35 * (h === 7 ? 0.4 : 1), q1 = Math.exp(-(1.1 + h * 0.75 + (m - 38) * 0.035) / SR), q2 = Math.exp(-(0.45 + h * 0.3 + (m - 38) * 0.02) / SR); let s1 = 0, s2 = -Math.sin(w), e1 = a * 0.7, e2 = a * 0.3;
      for (let i = 0; i < n; i++) { d[i] += s1 * (e1 + e2); const s = k * s1 - s2; s2 = s1; s1 = s; e1 *= q1; e2 *= q2; } yield;
    }
    let r = 0; for (let i = 0; i < SR * 0.03; i++) { r += (Math.random() * 2 - 1 - r) * 0.10; d[i] += r * 0.16 * Math.exp(-i / SR * 150); } const at = SR * 0.007, fim = SR * 0.4; let mx = 0; for (let i = 0; i < n; i++) { if (i < at) d[i] *= Math.sin(i / at * Math.PI / 2) ** 2; if (i > n - fim) d[i] *= (n - i) / fim; mx = Math.max(mx, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] /= mx; return b;
  }
  function* notaCordas() {   // naipe em volta do lá: ciclos inteiros em 4 s, para emendar sem estalo
    const n = SR * 4, b = ctx.createBuffer(2, n, SR); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let h = 1; h <= 9; h++) for (const des of c ? [-3, 1, 4] : [-4, -1, 3]) { const w = TAU * (220 * h * 4 + des * Math.ceil(h / 2)) / n, k = 2 * Math.cos(w), a = 0.09 / h ** 1.55, f0 = Math.random() * TAU; let s1 = Math.sin(f0), s2 = Math.sin(f0 - w); for (let i = 0; i < n; i++) { d[i] += s1 * a; const s = k * s1 - s2; s2 = s1; s1 = s; } yield; } } return b;
  }
  const piano = (m, t, vel, dur, lado = 0) => {
    const base = BASES.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a), s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; s.buffer = PIANO[base]; s.playbackRate.value = 2 ** ((m - base) / 12); f.type = 'lowpass'; f.frequency.value = 900 + vel * 5200;
    g.gain.setValueAtTime(vel * 0.34, t); g.gain.setValueAtTime(vel * 0.34, t + dur); g.gain.setTargetAtTime(0, t + dur, 0.28); s.connect(f); f.connect(g); if (p) { p.pan.value = lado; g.connect(p); p.connect(bus); } else g.connect(bus); s.start(t); s.stop(t + dur + 1.6); s.onended = () => { g.disconnect(); if (p) p.disconnect(); };
  };
  const naipe = (m, t, dur, vel) => { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = cordas; s.loop = true; s.playbackRate.value = 2 ** ((m - 57) / 12); f.type = 'lowpass'; f.frequency.value = 1500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 1.5); g.gain.setValueAtTime(vel, t + dur - 0.3); g.gain.linearRampToValueAtTime(0, t + dur + 1.6); s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 3); s.stop(t + dur + 1.7); s.onended = () => g.disconnect(); };

  // ---- a peça: [baixo, notas da mão esquerda, notas das cordas] por compasso; melodia em [nota, tempos] ----
  const D = [38, [57, 66], [50, 57, 66]], DF = [42, [57, 62], [54, 57, 62]], AC = [37, [57, 64], [49, 57, 64]], BM = [47, [54, 62], [47, 54, 62]], G = [43, [59, 62], [55, 59, 62]], EM = [40, [55, 62], [52, 55, 62]], AS = [45, [57, 62], [45, 57, 62]], A = [45, [57, 61], [45, 57, 61]], FM = [42, [57, 61], [54, 57, 61]];
  const PARTES = {
    a: [[D, AC, BM, G, DF, G, EM, AS], [[[78, 2], [81, 1]], [[76, 3]], [[74, 2], [78, 1]], [[71, 3]], [[69, 1], [74, 1], [76, 1]], [[74, 2], [71, 1]], [[67, 1], [71, 1], [74, 1]], [[76, 3]]]],
    f: [[D, AC, BM, G, DF, G, A, D], [[[78, 2], [81, 1]], [[76, 3]], [[74, 2], [78, 1]], [[71, 3]], [[81, 2], [78, 1]], [[74, 1], [71, 2]], [[73, 2], [76, 1]], [[74, 3]]]],
    b: [[BM, FM, G, D, G, DF, EM, A], [[[74, 1], [78, 1], [83, 1]], [[81, 2], [78, 1]], [[79, 2], [74, 1]], [[78, 3]], [[74, 1], [79, 1], [78, 1]], [[76, 1], [74, 1], [69, 1]], [[71, 2], [74, 1]], [[73, 3]]]],
  }, FORMA = ['a', 'f', 'b', 'f'];
  let parte = 0, comp = 0, volta = 0, tProx = 0, relogio = 0, pronta = false, ligada = false, tDorme = 0, notas = 0;
  function compasso(t) {
    const [ac, mel] = PARTES[FORMA[parte]], [bx, me, co] = ac[comp], final = parte === 3 && comp === 7, h = () => Math.random() * 0.022, leve = volta % 2 === 1, forca = 0.86 + 0.14 * Math.sin(comp / 7 * Math.PI); notas++;
    piano(bx, t + h(), 0.42 * forca, final ? 5 : COMP * 0.96, -0.22); if (final) { piano(57, t + BAT + h(), 0.26, 4.5, -0.1); piano(66, t + BAT * 2 + h(), 0.24, 4, 0.05); } else if (!leve || comp % 2 === 0) me.forEach((m, i) => piano(m, t + BAT * (i + 1) + h(), (0.27 - i * 0.03) * forca, BAT * (1.9 - i), -0.12 + i * 0.1));
    let q = 0; for (const [m, d] of mel[comp]) { const cala = !final && q > 0 && Math.random() < 0.13; if (!cala) piano(m, t + BAT * q + h() + 0.012, (q ? 0.42 : 0.52) * forca * (0.92 + Math.random() * 0.14), BAT * d * (d >= 3 ? 1.1 : 1.02), 0.16); q += d; }
    if (volta > 0 || parte > 0) co.forEach((m, i) => naipe(m, t, final ? COMP * 1.6 : COMP, [0.075, 0.06, 0.05][i] * (FORMA[parte] === 'b' ? 1.25 : 1)));
    let d = COMP * (comp === 7 ? 1.05 : 1); if (++comp === 8) { comp = 0; if (++parte === 4) { parte = 0; volta++; d += 14 + Math.random() * 8; } } return d;
  }
  function andar() { if (!ligada || !pronta || ctx.state !== 'running') return; const a = ctx.currentTime; if (tProx < a) tProx = a + 0.15; while (tProx < a + 1.6) tProx += compasso(tProx); }
  let fazendo = null, temSala = false; function preparar() {   // aos pouquinhos (3 ms por vez), para o voo não engasgar
    const fim = performance.now() + 3, m = BASES.find(b => !PIANO[b]); fazendo ||= !temSala ? fazerSala() : m ? notaPiano(m) : notaCordas();
    do { const r = fazendo.next(); if (r.done) { fazendo = null; if (!temSala) temSala = true; else if (m) PIANO[m] = r.value; else { cordas = r.value; pronta = true; andar(); return; } break; } } while (performance.now() < fim); setTimeout(preparar, 12);
  }
  let comecou = false;
  return {
    get ligada() { return ligada; }, get pronta() { return pronta; }, get compassos() { return notas; }, bus,
    ligar(v) {
      if (v === ligada) return; ligada = v; clearTimeout(tDorme); clearInterval(relogio); const g = bus.gain, a = ctx.currentTime; g.cancelScheduledValues(a); g.setTargetAtTime(v ? 0.8 : 0, a, v ? 0.9 : 0.4);
      if (v) { tom.connect(saida); tom.connect(molhado); relogio = setInterval(andar, 250); if (pronta) andar(); else if (!comecou) { comecou = true; preparar(); } } else tDorme = setTimeout(() => tom.disconnect(), 4000);
    },
  };
}
