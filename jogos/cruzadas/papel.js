// Papel e caneta das Cruzadas: letra escrita à mão traço a traço, caneta que acompanha, borracha, marca-texto, carimbo e os sons (tudo feito na hora).
const Papel = (() => {
  const calmo = Materiais.calmo;
  // Alfabeto de traços num quadro de 100 x 100; cada letra é uma lista de traços, na ordem em que a mão faz.
  const C = 'M73 29C62 13 38 15 29 39C21 62 33 86 52 85C62 84 70 79 76 71', O = 'M52 17C33 15 24 34 24 52C24 72 35 86 51 85C68 84 77 68 76 49C75 30 66 17 48 18', P = ['M32 85C32 62 31 42 31 19', 'M28 21C58 11 74 24 70 38C66 52 48 55 33 53'];
  const LETRA = {
    A: ['M24 85C34 62 44 38 51 18', 'M51 18C57 40 66 64 77 85', 'M33 62C45 59 58 59 70 61'], B: ['M31 18C30 40 30 62 31 84', 'M28 20C58 11 69 24 63 36C58 45 45 48 34 49C60 48 75 57 71 70C66 85 44 87 29 83'], C: [C], 'Ç': [C, 'M53 86C52 90 62 90 59 95C56 99 49 98 46 96'],
    D: ['M31 18C30 40 30 62 31 84', 'M25 20C58 11 78 28 76 51C74 76 50 88 27 83'], E: ['M70 19C57 19 44 20 32 21C31 42 31 62 32 83C45 84 58 83 72 81', 'M33 50C45 49 54 49 64 49'], F: ['M73 18C60 19 46 19 32 20C31 42 32 62 32 85', 'M33 50C45 49 54 49 64 49'],
    G: ['M72 29C60 13 37 16 28 40C21 64 33 87 53 85C66 83 74 72 74 56C67 55 60 55 53 56'], H: ['M29 18C29 40 29 62 28 85', 'M72 17C71 40 71 62 73 85', 'M29 52C43 50 58 50 72 51'], I: ['M50 18C49 40 50 62 50 85', 'M37 19C46 18 55 18 64 18', 'M37 85C46 84 55 84 64 84'],
    J: ['M66 18C66 38 67 54 64 68C60 89 34 90 28 69', 'M46 19C56 17 68 17 79 18'], K: ['M31 18C31 40 31 62 31 85', 'M71 18C59 32 47 43 33 52C48 60 60 72 74 85'], L: ['M32 18C31 40 31 62 31 83C45 84 58 83 73 82'], M: ['M21 85C24 62 26 40 29 18C37 36 43 50 50 64C57 50 63 36 71 18C74 40 76 62 79 85'],
    N: ['M28 85C28 62 29 40 29 18C43 40 57 62 72 84C71 62 72 40 72 17'], O: [O], P, Q: [O, 'M56 66C63 74 70 82 79 90'], R: [...P, 'M45 54C54 63 63 74 74 85'], S: ['M70 27C60 13 35 14 32 32C30 49 71 48 71 67C70 88 38 89 27 72'], T: ['M50 19C49 41 50 63 50 85', 'M24 19C41 18 59 18 76 18'],
    U: ['M27 18C27 36 26 50 28 64C32 90 67 90 71 64C73 50 72 36 72 18'], V: ['M25 18C34 40 42 62 50 85C58 62 66 40 75 18'], W: ['M16 18C21 40 27 62 33 85C39 64 45 48 50 34C55 48 61 64 67 85C73 62 79 40 84 18'], X: ['M28 18C43 40 57 62 73 85', 'M72 18C57 40 43 62 27 85'], Y: ['M27 18C34 31 42 43 50 52', 'M74 18C62 42 52 64 43 86'], Z: ['M28 20C43 19 57 19 71 19C57 41 42 62 27 83C43 84 58 83 74 82'],
  };
  const NS = 'http://www.w3.org/2000/svg';
  // Cada casa tem a sua mão: um tiquinho torta, maior ou menor, sempre igual para a mesma casa.
  const mao = x => { const r = k => { const v = Math.sin((x + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) - .5; }; return `translate(50 50) rotate(${(r(1) * 9).toFixed(1)}) scale(${(1 + r(2) * .1).toFixed(3)} ${(1 + r(3) * .08).toFixed(3)}) translate(${(-50 + r(4) * 5).toFixed(1)} ${(-50 + r(5) * 4).toFixed(1)})`; };

  // ---------- Sons ----------
  const som = (() => {
    let ctx = null, sai, eco, ruido;
    function abrir() {
      if (!JO.carregar('som', true)) return false;
      if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC({ latencyHint: 'interactive' }); const t = ctx.createDynamicsCompressor(); t.threshold.value = -10; t.ratio.value = 8; t.connect(ctx.destination); sai = ctx.createGain(); sai.gain.value = .95; sai.connect(t); const n = ctx.sampleRate; ruido = ctx.createBuffer(1, n, n); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const q = Math.floor(n * 1.2), ir = ctx.createBuffer(2, q, n); for (let c = 0; c < 2; c++) { const y = ir.getChannelData(c); for (let i = 0; i < q; i++) y[i] = (Math.random() * 2 - 1) * (1 - i / q) ** 3 * .45; } const cv = ctx.createConvolver(); cv.buffer = ir; eco = ctx.createGain(); eco.gain.value = .5; eco.connect(cv); cv.connect(sai); }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return true;
    }
    const env = (v, t, a, d, molha) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(sai); if (molha) g.connect(eco); return g; };
    const sopro = (v, t, a, d, f, q, vai) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = ruido; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (vai) b.frequency.exponentialRampToValueAtTime(vai, t + a + d); s.connect(b); b.connect(env(v, t, a, d)); s.start(t, Math.random() * .6); s.stop(t + a + d + .02); };
    const tom = (f, v, t, d, molha, cai) => { const o = ctx.createOscillator(); o.frequency.setValueAtTime(f, t); if (cai) o.frequency.exponentialRampToValueAtTime(f * cai, t + d); o.connect(env(v, t, .003, d, molha)); o.start(t); o.stop(t + d + .03); };
    const sino = (f, v, t, d = 1) => [[1, 1, 1], [2.01, .35, .6], [3.02, .13, .4]].forEach(([k, g, q]) => tom(f * k, v * g, t, d * q, true));
    const FAZ = {
      tecla: t => { tom(170, .16, t, .03, false, .6); sopro(.16, t, .001, .018, 2600, 1); },
      caneta: (t, n = 1) => { for (let i = 0; i < n; i++) sopro(.17, t + i * .085, .015, .06, 3300 + Math.random() * 1200, 2.2, 4600 + Math.random() * 1600); },
      borracha: t => { for (let i = 0; i < 4; i++) sopro(.24, t + i * .075, .02, .05, 850 + (i % 2) * 260, 1.3); },
      marca: (t, k = 0) => { sopro(.3, t, .05, .3, 1500, 1.1, 2900); [0, 4, 7].forEach((s, i) => sino(523 * 2 ** ((s + [0, 2, 4, 5, 7][k % 5]) / 12), .12, t + .09 + i * .07)); },
      erro: t => { tom(150, .24, t, .09, false, .8); tom(134, .22, t + .1, .11, false, .8); },
      folha: t => { sopro(.2, t, .1, .16, 2200, .6, 4200); sopro(.16, t + .16, .05, .14, 3600, .7, 1500); },
      carimbo: t => { tom(92, .75, t, .16, false, .5); sopro(.6, t, .001, .05, 700, .7); sopro(.2, t + .1, .02, .06, 1800, 1); },
      vitoria: t => [0, 4, 7, 12, 16].forEach((s, i) => sino(392 * 2 ** (s / 12), .17, t + i * .11, 1.8)),
    };
    return (nome, atraso = 0, ...a) => { try { if (abrir()) FAZ[nome](ctx.currentTime + .004 + atraso / 1000, ...a); } catch (e) {} };
  })();

  // ---------- Caneta ----------
  let folha = null, caneta = null, some = 0, voo = 0;
  function ligar(el) {
    folha = el; caneta = document.createElement('div'); caneta.className = 'caneta'; caneta.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>
      <linearGradient id="cn1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#05070d"/><stop offset=".45" stop-color="#26365e"/><stop offset=".6" stop-color="#6f86bd"/><stop offset="1" stop-color="#0a1122"/></linearGradient><linearGradient id="cn2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7a5212"/><stop offset=".5" stop-color="#ffe9a8"/><stop offset="1" stop-color="#a8761e"/></linearGradient></defs>
      <g transform="rotate(-45)"><path d="M0 0L-6 22Q-8 32 -6.5 40H6.5Q8 32 6 22Z" fill="url(#cn2)" stroke="#5a3b0a" stroke-width=".7"/><path d="M0 1V25" stroke="#3b2606" stroke-width=".9"/><circle cy="26" r="1.8" fill="#3b2606"/><path d="M-7 40H7L10 76H-10Z" fill="url(#cn1)"/><rect x="-10.5" y="75" width="21" height="6" rx="1.5" fill="url(#cn2)"/><path d="M-11 81H11V190Q11 206 0 206Q-11 206 -11 190Z" fill="url(#cn1)"/></g></svg>`; folha.appendChild(caneta);
  }
  function levar(el, traços, dur) { // a ponta segue os traços da letra
    if (!caneta || calmo()) return; cancelAnimationFrame(voo); clearTimeout(some); caneta.classList.add('viva');
    const s = el.querySelector('svg'), m = s.getScreenCTM(), f = folha.getBoundingClientRect(), t0 = performance.now(), tot = traços.map(p => p.getTotalLength()), soma = tot.reduce((a, b) => a + b, 0);
    if (!m) return; const g = traços[0].getCTM ? traços[0].getScreenCTM() : m;
    voo = requestAnimationFrame(function anda(t) { let d = Math.min(1, Math.max(0, (t - t0) / dur)) * soma, i = 0; while (i < tot.length - 1 && d > tot[i]) d -= tot[i++]; const p = traços[i].getPointAtLength(d), x = p.x * g.a + p.y * g.c + g.e - f.left, y = p.x * g.b + p.y * g.d + g.f - f.top; caneta.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (t - t0 < dur) voo = requestAnimationFrame(anda); else some = setTimeout(() => caneta.classList.remove('viva'), 160); });
  }
  // Escreve (ou só mostra) a letra na casa.
  function letra(el, x, ch, escreve, dur = 210) {
    let s = el.querySelector('svg'); if (s) s.remove(); if (!ch || !LETRA[ch]) return;
    s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('aria-hidden', 'true'); const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', mao(x)); s.appendChild(g);
    const ps = LETRA[ch].map(d => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); g.appendChild(p); return p; }); el.appendChild(s);
    if (!escreve || calmo()) return;
    const tam = ps.map(p => p.getTotalLength()), soma = tam.reduce((a, b) => a + b, 0); let t = 0;
    ps.forEach((p, i) => { const d = dur * tam[i] / soma; p.animate([{ strokeDasharray: `0 ${tam[i] + 20}`, opacity: 0 }, { strokeDasharray: `1 ${tam[i] + 20}`, opacity: 1, offset: .02 }, { strokeDasharray: `${tam[i] + 1} ${tam[i] + 20}`, opacity: 1 }], { duration: d, delay: t, fill: 'backwards' }); t += d; });
    levar(el, ps, dur); return ps.length;
  }
  // A borracha passa: a letra some esfregada e deixa farelos.
  function apagar(el) {
    const s = el.querySelector('svg'); if (!s) return; if (calmo()) return s.remove(); s.classList.add('indo');
    s.animate([{ opacity: 1, transform: 'none' }, { opacity: .55, transform: 'translate(3px,-1px)' }, { opacity: .3, transform: 'translate(-3px,1px)' }, { opacity: 0, transform: 'translate(2px,0)' }], { duration: 260 }).onfinish = () => s.remove();
    const r = el.getBoundingClientRect(), f = folha.getBoundingClientRect();
    for (let i = 0; i < 6; i++) { const b = document.createElement('i'); b.className = 'farelo'; b.style.left = r.left - f.left + r.width * (.25 + Math.random() * .5) + 'px'; b.style.top = r.top - f.top + r.height * (.4 + Math.random() * .3) + 'px'; folha.appendChild(b); b.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: `translate(${(Math.random() - .5) * 26}px,${8 + Math.random() * 16}px) rotate(${Math.random() * 300}deg)`, offset: .5 }, { opacity: 0, transform: `translate(${(Math.random() - .5) * 34}px,${16 + Math.random() * 20}px) rotate(${Math.random() * 400}deg)` }], { duration: 700 + Math.random() * 300, easing: 'ease-out' }).onfinish = () => b.remove(); }
  }
  // Marca-texto correndo pela palavra certa.
  function marcar(els, vertical) {
    if (calmo()) return;
    els.forEach((el, k) => { const m = document.createElement('u'); m.className = 'risco'; el.prepend(m); m.animate(vertical ? [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }] : [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 75, delay: k * 62, fill: 'both' }); m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: els.length * 62 + 260, fill: 'forwards' }).onfinish = () => m.remove(); const s = el.querySelector('svg'); if (s) s.animate([{ transform: 'none' }, { transform: 'translateY(-9%) scale(1.13)' }, { transform: 'none' }], { duration: 300, delay: k * 62 + 40, easing: 'ease-out' }); });
  }
  function carimbar(txt) {
    limpar(); const c = document.createElement('div'); c.className = 'carimbo'; c.innerHTML = `<b>${txt}</b>`; folha.appendChild(c); if (calmo()) return;
    c.animate([{ opacity: 0, transform: 'translate(-50%,-50%) rotate(-4deg) scale(2.6)' }, { opacity: .5, offset: .6 }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(-11deg) scale(.95)', offset: .85 }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(-11deg) scale(1)' }], { duration: 300, easing: 'cubic-bezier(.6,0,.9,.6)' });
    folha.animate([{ transform: 'none' }, { transform: 'translateY(4px) scale(.992)' }, { transform: 'none' }], { duration: 190, delay: 250 });
  }
  const limpar = () => { if (folha) folha.querySelectorAll('.carimbo,.farelo').forEach(x => x.remove()); if (caneta) caneta.classList.remove('viva'); };
  Materiais.aplicar(['madeira', 'papel']);
  return { ligar, letra, apagar, marcar, carimbar, limpar, som, calmo, LETRA };
})();
