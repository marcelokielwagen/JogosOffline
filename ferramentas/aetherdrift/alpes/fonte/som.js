/* =====================================================================
   SOM — gravações reais (CC0) presas ao lugar de onde vêm: cada uma tem
   posição no vale, some com a distância, vem do lado certo e perde o
   brilho ao longe. Sinos, trem e bichos ganham o eco dos paredões.
   Só toca o que se ouve; o resto fica parado, para poupar o celular.
   ===================================================================== */
const Som = (() => {
  let ctx, mestre, eco, musica = null, querMusica = false, B = null, volume = 0.7, mudo = false, fontes = null, t = 0, tUlt = 0, passoAnt = 0, tFolego = 0, nFolego = 0, abriu = false, tocouChao = false, tremAnt = 0, tremSaiu = false; const hora = {}, ult = {};
  try { volume = +(localStorage.getItem('aetherdrift-vol') ?? 0.7); mudo = localStorage.getItem('aetherdrift-mudo') === '1'; querMusica = localStorage.getItem('aetherdrift-musica') === '1'; } catch (e) {}
  function sessao() { try { if (navigator.audioSession) navigator.audioSession.type = mudo || !volume ? 'ambient' : 'playback'; } catch (e) {} }   // iPhone: toca mesmo com a chave no silencioso; sem som, não cala a música do aparelho
  const aplicar = () => { sessao(); try { localStorage.setItem('aetherdrift-vol', volume); localStorage.setItem('aetherdrift-mudo', mudo ? 1 : 0); } catch (e) {} if (mestre) mestre.gain.setTargetAtTime(mudo ? 0 : volume, ctx.currentTime, 0.08); };
  const ac = (a, b) => a + Math.random() * (b - a), vai = (p, v, k = 0.12) => p.setTargetAtTime(v, ctx.currentTime, k);

  function abrirGravacoes() {
    const bin = atob(SONS.aac), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i); SONS.aac = '';
    ctx.decodeAudioData(u.buffer, tudo => {   // o estalo em 0,05 s mostra o atraso que cada aparelho põe no começo
      const x = tudo.getChannelData(0), sr = tudo.sampleRate; let m = 0; while (m < sr * 0.27 && Math.abs(x[m]) < 0.3) m++; const at = m - Math.round(0.05 * sr), r = {};
      for (const n in SONS.tab) { const [a, d] = SONS.tab[n], c = Math.max(0, Math.round(a * sr) + at), b = ctx.createBuffer(1, Math.round(d * sr), sr); b.copyToChannel(x.subarray(c, c + b.length), 0); r[n] = b; } B = r;
    }, e => console.error('sons não abriram', e));
  }
  function fazerEco() {   // o vale devolve o som: paredão da direita, da esquerda e o fundo
    const sr = ctx.sampleRate, n = Math.round(sr * 2.6), b = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let q = 0; for (let i = 0; i < n; i++) { const s = i / sr; q += (Math.random() * 2 - 1 - q) * (0.5 * Math.exp(-s * 1.3) + 0.04); d[i] = s < 0.12 ? 0 : q * Math.exp(-s * 2.1) * 0.16 * Math.min(1, (s - 0.12) * 6); } for (const [s, g] of c ? [[0.41, 0.5], [0.93, 0.26], [1.52, 0.12]] : [[0.58, 0.44], [1.11, 0.22], [1.74, 0.1]]) { const o = Math.round(s * sr); for (let i = 0; i < 260; i++) d[o + i] += (Math.random() * 2 - 1) * g * Math.exp(-i / 70); } }
    const cv = ctx.createConvolver(); cv.normalize = false; cv.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; eco = ctx.createGain(); eco.gain.value = 0.5; eco.connect(cv); cv.connect(f); f.connect(mestre);
  }
  // onde o ouvido percebe o ponto: distância, lado e abafamento
  const olho = new THREE.Vector3(), dir = new THREE.Vector3(), frente = new THREE.Vector3();
  function ouvir(x, y, z, r0, max) {
    const a = x - olho.x, b = y - olho.y, c = z - olho.z, d = Math.hypot(a, b, c) || 0.01, perto = Math.min(1, d / 12), tras = Math.max(0, -(a * frente.x + b * frente.y + c * frente.z) / d);
    return { d, g: d >= max ? 0 : 1 / (1 + (d / r0) ** 1.5) * (1 - suave(max * 0.6, max, d)) * (1 - tras * 0.15), lado: lim((a * dir.x + b * dir.y + c * dir.z) / d * 0.85 * perto, -0.9, 0.9), corte: Math.max(500, 17000 * Math.exp(-d / 420) * (1 - tras * 0.35)) };
  }
  function cadeia(ecoK) { const g = ctx.createGain(), f = ctx.createBiquadFilter(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; g.gain.value = 0; f.type = 'lowpass'; f.connect(g); if (p) { g.connect(p); p.connect(mestre); } else g.connect(mestre); let e = null; if (ecoK) { e = ctx.createGain(); e.gain.value = ecoK; g.connect(e); e.connect(eco); } return { g, f, p, e }; }
  // som de uma vez só: preso a um ponto (onde = [x, y, z, r0, max]) ou junto de quem ouve
  function toca(nome, ganho, { onde, eco: ek = 0, tom = 1, lado = 0, corte = 18000, atraso = 0 } = {}) {
    if (!B || !B[nome]) return false; let o = { g: 1, lado, corte }; if (onde) { o = ouvir(...onde); if (o.g * ganho < 0.004) return false; }
    const c = cadeia(ek), s = ctx.createBufferSource(); s.buffer = B[nome]; s.playbackRate.value = tom; c.f.frequency.value = o.corte; if (c.p) c.p.pan.value = o.lado; c.g.gain.value = o.g * ganho; s.connect(c.f); s.start(ctx.currentTime + atraso); s.onended = () => { c.f.disconnect(); c.g.disconnect(); if (c.p) c.p.disconnect(); if (c.e) c.e.disconnect(); }; ult[nome] = (ult[nome] || 0) + 1; return true;
  }
  // som contínuo: liga quando dá para ouvir, desliga quando não dá
  class Laco {
    constructor(nome, ek = 0, tom = 1) { this.nome = nome; this.ek = ek; this.tom = tom; this.s = null; this.calmo = 0; }
    vale(g, lado = 0, corte = 18000, tom = 1) {
      this.nivel = g; if (g > 0.003 && !this.s) { this.c = cadeia(this.ek); this.s = ctx.createBufferSource(); this.s.buffer = B[this.nome]; this.s.loop = true; this.s.connect(this.c.f); this.c.f.frequency.value = corte; if (this.c.p) this.c.p.pan.value = lado; this.s.start(0, Math.random() * this.s.buffer.duration * 0.9); }
      if (!this.s) return; vai(this.c.g.gain, g, 0.25); vai(this.c.f.frequency, corte, 0.2); if (this.c.p) vai(this.c.p.pan, lado, 0.2); vai(this.s.playbackRate, this.tom * tom, 0.3);
      if (g > 0.002) this.calmo = t; else if (t - this.calmo > 2) { this.s.stop(); this.c.g.disconnect(); if (this.c.p) this.c.p.disconnect(); if (this.c.e) this.c.e.disconnect(); this.s = null; }
    }
    em(x, y, z, r0, max, ganho, tom = 1) { const o = ouvir(x, y, z, r0, max); this.vale(o.g * ganho, o.lado, o.corte, tom); return o; }
  }
  function montarFontes(m) {
    const L = (n, e, k) => new Laco(n, e, k), C = t => m.bichos.L[t].filter(b => !b.anda), igreja = CASAS.find(c => c.tipo === 'igreja');
    const rebanhos = REBANHOS.filter(r => r[0] !== 'cavalo').map(([tipo, z, u, r], i) => { const p = noVale([z, u]); return { tipo, x: p.x, z: p.z, y: alturaMalha(p.x, p.z) + 1, r, a: L(tipo === 'vaca' ? 'sinos' : 'sinosOv', 0.12, 0.95 + (i % 4) * 0.035), b: tipo === 'vaca' ? L('sinosL', 0.2, 0.96 + (i % 3) * 0.04) : null }; });
    fontes = { vento: L('vento'), vento2: L('vento', 0, 0.83), vela: L('vela'), tecido: L('tecido'), queda: L('queda'), queda2: L('queda', 0, 0.8), rio: L('rio'), passaros: L('passaros'), prado: L('prado'), trem: L('trem', 0.15), ponte: L('ponte', 0.1), criancas: L('criancas', 0.1), bandeiras: BANDEIRAS.map(b => [L('bandeira'), b]), rebanhos, igreja, vacas: C('vaca'), ovelhas: C('ovelha'), cavalos: C('cavalo'), caes: C('cao'), quintais: CASAS.filter((c, i) => c.tipo !== 'igreja' && c.tipo !== 'gare' && i % 3 === 0) };
    Object.assign(hora, { muu: 6, mee: 9, cavalo: 14, cao: 18, galinha: 5, butio: 12, igreja: 55, relogio: 130 });
  }
  const pronto = (n, a, b) => { if (t < hora[n]) return false; hora[n] = t + ac(a, b); return true; };
  function algum(l, max) { const q = []; for (const b of l) { const d = Math.hypot(b.x - olho.x, b.y - olho.y, b.z - olho.z); if (d < max) q.push([d, b]); } if (!q.length) return null; q.sort((a, b) => a[0] - b[0]); return q[Math.floor(Math.random() ** 2 * Math.min(q.length, 7))][1]; }

  return {
    iniciar() {
      if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; sessao(); ctx = new AC(); mestre = ctx.createGain(); mestre.gain.value = mudo ? 0 : volume;
      const seg = ctx.createDynamicsCompressor(); seg.threshold.value = -13; seg.ratio.value = 5; seg.knee.value = 10; seg.attack.value = 0.006; seg.release.value = 0.25; mestre.connect(seg); seg.connect(ctx.destination); this.saida = seg; fazerEco(); abrirGravacoes(); if (querMusica) this.ligarMusica(true);
      document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : ctx.resume());
      for (const n of ['pointerdown', 'touchend']) document.addEventListener(n, () => { if (ctx.state !== 'running' && !document.hidden) ctx.resume(); }, { capture: true, passive: true });   // depois de uma ligação o iPhone só devolve o som num toque
    },
    get volume() { return volume; }, get mudo() { return mudo; }, definirVolume(v) { volume = v; mudo = v <= 0.001; aplicar(); }, alternarMudo() { mudo = !mudo; if (!mudo && volume < 0.05) volume = 0.6; aplicar(); },
    get musica() { return querMusica; }, get peca() { return musica; }, ligarMusica(v) { querMusica = v; try { localStorage.setItem('aetherdrift-musica', v ? 1 : 0); } catch (e) {} if (!ctx) return; if (v && !musica) musica = criarMusica(ctx, mestre); if (musica) musica.ligar(v); },
    get ctx() { return ctx; }, get pronto() { return !!B; }, get contagem() { return ult; }, get ligados() { const r = {}; if (fontes) for (const k in fontes) { const f = fontes[k]; if (f instanceof Laco) { if (f.s) r[k] = +f.nivel.toFixed(3); } } if (fontes) { fontes.rebanhos.forEach((q, i) => { if (q.a.s) r[q.tipo + i] = +q.a.nivel.toFixed(3); if (q.b && q.b.s) r[q.tipo + i + 'L'] = +q.b.nivel.toFixed(3); }); fontes.bandeiras.forEach((q, i) => { if (q[0].s) r['bandeira' + i] = +q[0].nivel.toFixed(3); }); } return r; },
    adiantar(n) { hora[n] = 0; },
    atualizar(dt, m, plan, cam, ativo) {
      if (!ctx || !B || !ativo) return; t += dt; cam.updateMatrixWorld(); olho.copy(cam.position); dir.setFromMatrixColumn(cam.matrixWorld, 0); frente.setFromMatrixColumn(cam.matrixWorld, 2).negate(); if (!fontes) montarFontes(m); const F = fontes, chaoAqui = piso(olho.x, olho.z), alto = Math.max(0, olho.y - chaoAqui), noAr = plan.estado === 'voando' || plan.estado === 'pousando' && plan.folgaChao > 0.3;

      // ---- passos, fôlego e a vela que se abre (todo quadro, para casar com o corpo) ----
      const pe = Math.floor(plan.fase / Math.PI), pisando = plan.estado === 'rampa' || plan.estado === 'pousando' && plan.folgaChao < 0.3; if (pe !== passoAnt) { passoAnt = pe; if (pisando && plan.v > 0.4) toca('passo' + Math.floor(Math.random() * 8), (0.16 + 0.34 * lim(plan.v / 7, 0, 1)) * (0.45 + 0.55 * (plan.estado === 'rampa' ? plan.peso : 1)), { lado: pe % 2 ? 0.16 : -0.16, tom: ac(0.93, 1.07) }); }
      if (plan.estado === 'rampa' && plan.v > 2.4 || plan.estado === 'pousando' && plan.folgaChao < 0.3) { if (t > tFolego) { tFolego = t + ac(1.5, 1.9); toca('folego' + nFolego++ % 4, 0.11 + 0.05 * lim(plan.v / 7, 0, 1), { corte: 4200, tom: ac(0.95, 1.05) }); } }
      if (plan.estado === 'rampa') { if (!abriu && plan.infla > 0.12) { abriu = true; toca('abre', 0.55); } else if (plan.infla < 0.04) abriu = false; tocouChao = false; }
      if (plan.estado === 'pousando' && !tocouChao && plan.folgaChao < 0.12) { tocouChao = true; toca('chao' + Math.floor(Math.random() * 2), 0.5); } if (plan.estado === 'voando') tocouChao = false;
      if (t - tUlt < 0.1) return; const dq = t - tUlt; tUlt = t;

      // ---- ar: o vento cresce com a velocidade; a vela sussurra em cima ----
      const v = noAr ? plan.v : plan.v * 0.5, k = lim((v - 6) / 14, 0, 1), alt = suave(20, 320, alto); F.vento.vale((noAr ? 0.24 + 0.52 * k * k + 0.10 * alt : 0.10 + 0.10 * suave(200, 420, olho.y - NIVEL(olho.z))) + plan.sopro * 0.10, -0.35, 700 + 5200 * k + 1500 * plan.sopro, 0.9 + 0.22 * k); F.vento2.vale((noAr ? 0.18 + 0.42 * k * k + 0.08 * alt : 0.08) + plan.sopro * 0.08, 0.35, 600 + 4200 * k, 0.92 + 0.2 * k);
      F.vela.vale(noAr ? 0.20 + 0.16 * k : 0, 0, 5200, 0.94 + 0.12 * k); F.tecido.vale(plan.estado === 'rampa' ? 0.55 * 4 * plan.infla * (1 - plan.infla) * lim(plan.v / 3, 0, 1) : plan.estado === 'voando' ? 0.10 * lim(Math.abs(plan.roll) * 1.6 - 0.25, 0, 1) : plan.estado === 'pousado' ? 0.4 * 4 * plan.infla * (1 - plan.infla) : 0.06, 0, 6000);

      // ---- água ----
      { const h = lim((olho.y - QUEDA.y) / (QUEDA.yTopo - QUEDA.y), 0, 1), x = QUEDA.x + (QUEDA.xTopo - QUEDA.x) * h; F.queda.em(x, lim(olho.y, QUEDA.y, QUEDA.yTopo), QUEDA.z, 46, 1000, 2.4); F.queda2.em(QUEDA.x, QUEDA.y, QUEDA.z, 70, 1400, 0.9); }
      { const x = RX(olho.z), l = LARG_RIO(olho.z), a = x + lim(olho.x - x, -l, l); F.rio.em(a, NIVEL(olho.z), olho.z - 0.1, 16, 230, 0.75); }
      // ---- prado e mata: só perto do chão ----
      const longeAgua = suave(30, 160, Math.hypot(olho.x - QUEDA.x, olho.z - QUEDA.z)); F.passaros.vale(0.42 * (1 - suave(30, 210, alto)) * (0.35 + 0.65 * longeAgua), 0.2, 15000 - 11000 * suave(20, 160, alto)); F.prado.vale(0.34 * (1 - suave(6, 60, alto)) * longeAgua, -0.2, 14000);
      // ---- bichos ----
      for (const r of F.rebanhos) { const d = Math.hypot(r.x - olho.x, r.y - olho.y, r.z - olho.z), p = Math.max(0, 1 - r.r * 0.6 / (d || 1)), x = olho.x + (r.x - olho.x) * p, z = olho.z + (r.z - olho.z) * p, y = olho.y + (r.y - olho.y) * p; r.a.em(x, y, z, r.b ? 26 : 34, r.b ? 330 : 380, r.b ? 0.62 : 0.55); if (r.b) { const o = ouvir(r.x, r.y, r.z, 120, 780); r.b.vale(o.g * 0.6 * suave(60, 170, o.d), o.lado, Math.max(o.corte, 2400)); } }
      if (pronto('muu', 9, 24)) { const b = algum(F.vacas, 380); if (b) toca('muu' + (Math.random() < 0.6 ? 0 : 1), 0.95, { onde: [b.x, b.y + 1.3, b.z, 34, 520], eco: 0.35, tom: ac(0.86, 1.06) / Math.sqrt(b.esc) }); }
      if (pronto('mee', 5, 15)) { const b = algum(F.ovelhas, 260); if (b) toca('mee' + Math.floor(Math.random() * 4), 0.6, { onde: [b.x, b.y + 0.8, b.z, 24, 340], eco: 0.22, tom: ac(0.94, 1.1) / Math.sqrt(b.esc) }); }
      if (pronto('cavalo', 14, 34)) { const b = algum(F.cavalos, 110); if (b) toca('cavalo' + Math.floor(Math.random() * 2), 0.7, { onde: [b.x, b.y + 1.5, b.z, 14, 140], tom: ac(0.93, 1.05) }); }
      if (pronto('cao', 24, 60)) { const b = algum(F.caes, 420); if (b) { const n = 'cao' + Math.floor(Math.random() * 4), o = { onde: [b.x, b.y + 0.6, b.z, 34, 520], eco: 0.3, tom: ac(0.95, 1.08) }; toca(n, 0.55, o); if (Math.random() < 0.6) toca(n, 0.5, { ...o, atraso: ac(1.1, 1.7) }); } }
      if (pronto('galinha', 4, 11)) { const b = algum(F.quintais, 90); if (b) toca('galinha' + Math.floor(Math.random() * 4), 0.4, { onde: [b.x + 3, b.y + 0.3, b.z + b.d / 2 + 5, 9, 100], tom: ac(0.95, 1.08) }); }
      if (pronto('butio', 16, 38) && noAr) { let q = null, dm = 420; for (const T of TERMICAS) { const d = Math.hypot(T.x - olho.x, T.z - olho.z); if (d < dm) { dm = d; q = T; } } if (q) { const a = Math.random() * TAU; toca('butio' + (Math.random() < 0.7 ? 0 : 1), 0.5, { onde: [q.x + Math.cos(a) * q.r, Math.max(olho.y + 25, NIVEL(q.z) + 170), q.z + Math.sin(a) * q.r, 90, 620], eco: 0.45, tom: ac(0.92, 1.02) }); } }
      // ---- vila: o repique de vez em quando, as horas, crianças e bandeiras ----
      { const c = F.igreja, o = [c.x, c.y + 14, c.z, 95, 1900]; if (pronto('igreja', 300, 420)) { if (toca('igreja', 0.46, { onde: o, eco: 0.3 })) hora.relogio = Math.max(hora.relogio, t + 60); } else if (pronto('relogio', 170, 260)) for (let i = 0; i < 3; i++) toca('relogio', 0.44, { onde: o, eco: 0.35, atraso: i * 2.7 }); }
      { const p = noVale([-226, 53]); F.criancas.em(p.x, NIVEL(-226) + 6, p.z, 26, 230, 0.42); } for (const [l, b] of F.bandeiras) l.em(b[0], b[1] + b[3], b[2], 7, 70, 0.4);
      // ---- trem ----
      { let q = TREM.carros[1].position, dm = 1e9; for (const c of TREM.carros) { const d = c.position.distanceTo(olho); if (d < dm) { dm = d; q = c.position; } } const z = q.z, dentro = z > TUNEL[0] || z < TUNEL[1], mov = lim(TREM.v / 12.5, 0, 1), pt = Math.max(...TREM.carros.map(c => emPonte(c.position.z))); F.trem.em(q.x, q.y + 1, q.z, 30, 640, (dentro ? 0.2 : 1.15) * mov ** 0.8, 0.72 + 0.32 * mov); F.ponte.em(q.x, q.y, q.z, 34, 560, dentro ? 0 : pt * mov * 0.95, 0.85 + 0.2 * mov);
        const onde = [q.x, q.y + 2, q.z, 42, 900]; if (tremAnt > 0.5 && TREM.v < tremAnt && TREM.v > 3 && TREM.v < 6.5 && !TREM.parou && !tremSaiu) { tremSaiu = true; toca('chega', 0.42, { onde, eco: 0.15 }); } if (tremAnt < 0.05 && TREM.v > 0.05 && !dentro) { toca('parte', 0.75, { onde, eco: 0.4 }); tremSaiu = false; } if (dentro) tremSaiu = false; tremAnt = TREM.v; }
    },
  };
})();
