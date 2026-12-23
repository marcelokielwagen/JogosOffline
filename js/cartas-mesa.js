// A mesa das cartas, usada pela Paciência e pelo FreeCell: monta as cartas, faz voar, virar e pousar, solta o pó dourado, os sons e a festa da vitória.
const Mesa = (() => {
  const calmo = Materiais.calmo;

  // ---------- Sons de baralho (feitos na hora) ----------
  const Som = (() => {
    let ctx = null, sai, eco, ruido;
    function abrir() {
      if (!JO.carregar('som', true)) return false;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        ctx = new AC({ latencyHint: 'interactive' }); const teto = ctx.createDynamicsCompressor(); teto.threshold.value = -10; teto.ratio.value = 8; teto.connect(ctx.destination); sai = ctx.createGain(); sai.gain.value = .9; sai.connect(teto);
        const n = ctx.sampleRate; ruido = ctx.createBuffer(1, n, n); const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const t = Math.floor(n * 1.3), ir = ctx.createBuffer(2, t, n); for (let c = 0; c < 2; c++) { const y = ir.getChannelData(c); for (let i = 0; i < t; i++) y[i] = (Math.random() * 2 - 1) * (1 - i / t) ** 3.2 * .5; }
        const cv = ctx.createConvolver(); cv.buffer = ir; eco = ctx.createGain(); eco.gain.value = .45; eco.connect(cv); cv.connect(sai);
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    }
    const env = (v, t, a, d, molha) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(sai); if (molha) { const m = ctx.createGain(); m.gain.value = molha; g.connect(m); m.connect(eco); } return g; };
    const sopro = (v, t, a, d, f, q, vai) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = ruido; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (vai) b.frequency.exponentialRampToValueAtTime(vai, t + a + d); s.connect(b); b.connect(env(v, t, a, d)); s.start(t, Math.random() * .6); s.stop(t + a + d + .02); };
    const tom = (f, v, t, d, molha = 0, cai = 0, a = .003) => { const o = ctx.createOscillator(); o.frequency.setValueAtTime(f, t); if (cai) o.frequency.exponentialRampToValueAtTime(f * cai, t + d); o.connect(env(v, t, a, d, molha)); o.start(t); o.stop(t + a + d + .03); };
    const sino = (f, v, t, d = 1.1) => [[1, 1, 1], [2.01, .4, .7], [3.02, .16, .45], [4.9, .07, .25]].forEach(([k, g, q]) => tom(f * k, v * g, t, d * q, .5));
    const PENTA = [0, 2, 4, 7, 9], hz = k => 392 * 2 ** ((12 * Math.floor(k / 5) + PENTA[k % 5]) / 12);
    const FAZ = {
      pega(t) { sopro(.22, t, .004, .035, 3200, 1.1, 4600); },
      desliza(t) { sopro(.2, t, .03, .11, 1700, .7, 3400); },
      pousa(t, forca = 1) { const r = .92 + Math.random() * .16; tom(128 * r, .4 * forca, t, .07, 0, .6); sopro(.42 * forca, t, .002, .035, 1500 * r, .9); sopro(.14 * forca, t, .001, .016, 5200, 1.2); },
      vira(t) { sopro(.24, t, .012, .05, 2600, .9, 5200); sopro(.3, t + .085, .002, .03, 1900, 1); },
      distribui(t, n = 28, passo = .03) { for (let i = 0; i < n; i++) { const q = t + i * passo; sopro(.13 + Math.random() * .06, q, .006, .045, 2300 + Math.random() * 1500, 1); tom(120 + Math.random() * 30, .1, q + .19, .04, 0, .7); } },
      monte(t, v = 0) { this.pousa(t, .8); sino(hz(v), .17, t + .02); sino(hz(v + 2), .08, t + .07); },
      naipe(t) { [0, 2, 4, 5, 7].forEach((k, i) => sino(hz(k + 5), .15, t + i * .075, 1.6)); },
      erro(t) { tom(150, .24, t, .09, 0, .8); tom(134, .22, t + .1, .11, 0, .8); },
      vitoria(t) { [[0, 0], [2, .13], [4, .26], [5, .39], [7, .56], [9, .56], [10, .8]].forEach(([k, d]) => sino(hz(k + 3), .2, t + d, 2)); [98, 147, 196].forEach(f => tom(f, .1, t + .56, 1.8, .4, 0, .2)); },
      triste(t) { [4, 2, 0].forEach((k, i) => sino(hz(k) / 2, .16, t + i * .2)); },
    };
    return (nome, atraso = 0, ...a) => { try { if (abrir()) FAZ[nome](ctx.currentTime + .004 + atraso / 1000, ...a); } catch (e) {} };
  })();

  function criar(tab) {
    const cartas = [], versoCv = document.createElement('canvas');
    for (let id = 0; id < 52; id++) {
      const el = document.createElement('div'); el.className = 'carta'; el.dataset.id = id;
      el.innerHTML = '<i class="sb"></i><div class="corpo"><i class="fr"></i><i class="vs"></i><i class="luz"></i></div>';
      el._corpo = el.children[1]; el._sb = el.children[0]; el._fr = el._corpo.children[0]; tab.appendChild(el); cartas.push(el);
    }
    // ---------- Desenho na medida da tela (só refaz quando o tamanho muda) ----------
    let feito = '', usadas = [];
    function vestir(cw, ch, indiceAlt) {
      const pr = Math.min(3, window.devicePixelRatio || 1), k = [Math.round(cw * pr), Math.round(ch * pr), indiceAlt].join(); if (k === feito) return; feito = k; const velhas = usadas; usadas = []; const img = () => { const u = Materiais.url(versoCv); usadas.push(u); return `url(${u})`; };
      // vira imagem comum: 52 telas de desenho ao vivo pesariam na placa de vídeo do celular
      cartas.forEach((el, id) => { CartasArte.frente(versoCv, id, cw, ch, pr, indiceAlt); el._fr.style.backgroundImage = img(); });
      CartasArte.verso(versoCv, cw, ch, pr); tab.style.setProperty('--costas', img()); setTimeout(() => velhas.forEach(u => URL.revokeObjectURL(u)), 2000);
    }

    // ---------- Voo, virada e pouso ----------
    const P = 'perspective(620px) ', parar = el => { clearTimeout(el._espera); el._espera = 0; if (el._an) { el._an.forEach(a => a.cancel()); el._an = null; } if (el._junto) { el._junto = false; el.style.transition = ''; } };
    function lado(el, costas, espera) {
      clearTimeout(el._vt); el._costas = costas;
      if (!espera) el.classList.toggle('costas', costas); else el._vt = setTimeout(() => el.classList.toggle('costas', costas), espera);
    }
    // Põe a carta em (x, y). voa: levanta, atravessa a mesa e pousa; costas diferente de antes: vira no ar.
    function por(id, x, y, z, { costas = false, voa = false, atraso = 0, fundo = false, leve = false } = {}) {
      const el = cartas[id]; clearTimeout(el._espera); el._espera = 0;
      // Na distribuição, a carta só entra em movimento na sua vez (52 em espera ao mesmo tempo deixavam a mesa lenta).
      if (atraso > 60 && !calmo() && el._costas !== undefined) { Cartas.pos(el, el._x, el._y, z); el._espera = setTimeout(() => por(id, x, y, z, { costas, voa, fundo, leve: true }), atraso); return; }
      const novo = el._costas === undefined, vira = !novo && el._costas !== costas, dx = x - (el._x ?? x), dy = y - (el._y ?? y), dist = Math.hypot(dx, dy);
      const solta = performance.now() - (el._solta || -1e9) < 60;
      if (el._corpo.style.transform) el._corpo.style.transform = '';
      if (leve && dist > 2 && !calmo()) { // distribuição: andar e virar num movimento só (dois por carta engasgavam o celular)
        const x0 = el._x, y0 = el._y, em = (a, b, r, k) => ({ transform: `translate3d(${a}px,${b}px,0) perspective(620px) scale(${k}) rotateY(${r}deg)` }), mx = x0 + dx * .6, my = y0 + dy * .6;
        parar(el); clearTimeout(el._vt); el.style.transitionDelay = ''; el.style.transition = 'none'; el._junto = true; el._fundo = fundo; el.classList.toggle('fundo', fundo); Cartas.pos(el, x, y, z);
        const q = vira ? [em(x0, y0, 0, 1), { ...em(mx, my, 90, 1.07), offset: .5, easing: 'steps(1)' }, { ...em(mx, my, -90, 1.07), offset: .501 }, em(x, y, 0, 1)] : [em(x0, y0, 0, 1), em(x, y, 0, 1)];
        const an = el.animate(q, { duration: 280, easing: 'ease-out' }); el._an = [an]; an.onfinish = () => { if (el._an && el._an[0] === an) parar(el); };
        if (vira) lado(el, costas, 140); return;
      }
      const t = atraso ? atraso + 'ms' : ''; if (el.style.transitionDelay !== t) el.style.transitionDelay = t;
      if (el._fundo !== fundo) { el._fundo = fundo; el.classList.toggle('fundo', fundo); } // no meio do monte: sem sombra própria
      Cartas.pos(el, x, y, z);
      if (calmo() || novo || (!vira && !(voa && dist > 2 && !solta))) { if (novo || vira) lado(el, costas); return; }
      parar(el); clearTimeout(el._vt);
      const dur = vira ? 300 : 270, alto = Math.min(1.16, 1.05 + dist / 4200), rz = Math.max(-7, Math.min(7, dx * .03)), rx = Math.max(-16, Math.min(16, -dy * .05));
      const meio = `translateY(-6px) scale(${alto}) rotateZ(${rz}deg)`, op = { duration: dur, delay: atraso, easing: 'ease-in-out' };
      const q = vira ? [{ transform: P + 'rotateY(0deg)' }, { transform: P + meio + ' rotateY(90deg)', offset: .5, easing: 'steps(1)' }, { transform: P + meio + ' rotateY(-90deg)', offset: .501 }, { transform: P + 'rotateY(0deg)' }]
        : [{ transform: P + 'scale(1)' }, { transform: P + meio + ` rotateX(${rx}deg)`, offset: .45 }, { transform: P + 'scale(1)' }];
      el._an = [el._corpo.animate(q, op)]; if (!leve) el._an.push(el._sb.animate([{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'translate(7px,17px)', offset: .5 }, { opacity: 0, transform: 'none' }], op));
      if (vira) lado(el, costas, atraso + dur / 2);
    }
    // Carta na mão: inclina conforme o movimento do dedo.
    const inclina = (el, vx, vy) => { if (calmo()) return; const l = (v, m) => Math.max(-m, Math.min(m, v)); el._corpo.style.transform = `${P}translateY(-4px) scale(1.09) rotateX(${l(-vy * 14, 20).toFixed(2)}deg) rotateY(${l(vx * 16, 24).toFixed(2)}deg) rotateZ(${l(vx * 5, 9).toFixed(2)}deg)`; };
    function soltar(el) {
      const de = el._corpo.style.transform; el._corpo.style.transform = ''; if (!de || calmo()) return; el._solta = performance.now(); parar(el);
      el._an = [el._corpo.animate([{ transform: de }, { transform: P + 'translateY(0px) scale(.985) rotateX(0deg) rotateY(0deg) rotateZ(0deg)', offset: .75 }, { transform: P + 'translateY(0px) scale(1) rotateX(0deg) rotateY(0deg) rotateZ(0deg)' }], { duration: 230, easing: 'cubic-bezier(.3,.7,.4,1)' }), el._sb.animate([{ opacity: 1, transform: 'translate(9px,20px)' }, { opacity: 0, transform: 'none' }], { duration: 210, easing: 'ease-in' })];
    }

    // ---------- Pó dourado ----------
    const fx = document.createElement('canvas'); fx.className = 'fx'; tab.appendChild(fx); const x2 = fx.getContext('2d'); let gr = [], aneis = [], rodando = 0, W = 1, H = 1, antes = 0;
    const ponto = document.createElement('canvas'); ponto.width = ponto.height = 32; { const c = ponto.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,250,225,1)'); g.addColorStop(.25, 'rgba(255,214,120,.9)'); g.addColorStop(1, 'rgba(230,150,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
    function medir() { W = tab.clientWidth; H = tab.clientHeight; const pr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(W * pr), h = Math.round(H * pr); if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; } x2.setTransform(pr, 0, 0, pr, 0, 0); }
    function brilho(x, y, cw, ch, forca = 1, atraso = 0) {
      if (calmo()) return;
      setTimeout(() => {
        medir(); aneis.push({ x: x - cw / 2, y: y - ch / 2, w: cw, h: ch, v: 1, f: forca });
        for (let i = 0; i < 16 * forca; i++) { const l = Math.random() * 2 * (cw + ch), [px, py] = l < cw ? [l, 0] : l < 2 * cw ? [l - cw, ch] : l < 2 * cw + ch ? [0, l - 2 * cw] : [cw, l - 2 * cw - ch], a = Math.atan2(py - ch / 2, px - cw / 2) + (Math.random() - .5) * .8, v = (30 + Math.random() * 95) * (.7 + forca * .3); gr.push({ x: x - cw / 2 + px, y: y - ch / 2 + py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 45, t: 0, d: .5 + Math.random() * .8, r: 2 + Math.random() * 4.5 }); }
        if (gr.length > 420) gr.splice(0, gr.length - 420);
        if (!rodando) { antes = performance.now(); rodando = requestAnimationFrame(quadro); }
      }, atraso);
    }
    function quadro(t) {
      const dt = Math.min(.04, Math.max(.001, (t - antes) / 1000)); antes = t; x2.clearRect(0, 0, W, H); x2.globalCompositeOperation = 'lighter';
      aneis = aneis.filter(a => (a.v -= dt * 1.9) > 0); for (const a of aneis) { const k = (1 - a.v) * 15 * a.f; x2.globalAlpha = a.v * a.v; x2.strokeStyle = '#ffd98a'; x2.lineWidth = 1 + 3.5 * a.v; x2.beginPath(); x2.roundRect ? x2.roundRect(a.x - k, a.y - k, a.w + 2 * k, a.h + 2 * k, 7 + k) : x2.rect(a.x - k, a.y - k, a.w + 2 * k, a.h + 2 * k); x2.stroke(); }
      gr = gr.filter(g => (g.t += dt) < g.d); for (const g of gr) { g.vy += 150 * dt; g.vx *= 1 - 1.6 * dt; g.vy *= 1 - 1.1 * dt; g.x += g.vx * dt; g.y += g.vy * dt; const v = 1 - g.t / g.d; x2.globalAlpha = v * (.6 + .4 * Math.sin(g.t * 34 + g.r)); const r = g.r * (.6 + v * .7); x2.drawImage(ponto, g.x - r, g.y - r, 2 * r, 2 * r); }
      x2.globalAlpha = 1;
      if (gr.length || aneis.length) rodando = requestAnimationFrame(quadro); else { rodando = 0; x2.clearRect(0, 0, W, H); }
    }

    // ---------- Festa: as cartas saltam dos montes, giram e quicam ----------
    function festa(fila, xy, G, vale) {
      if (calmo()) return;
      const LW = tab.clientWidth, chao = tab.clientHeight - G.ch, vivos = []; let prox = 0, rel = 0, ant = performance.now(), espera = 0;
      requestAnimationFrame(function passo(t) {
        if (!vale()) return;
        const dt = Math.min(.034, (t - ant) / 1000); ant = t; rel += dt; espera -= dt;
        if (espera <= 0 && prox < fila.length) {
          espera = .085; const id = fila[prox++], el = cartas[id], lado = Math.random() < .5 ? -1 : 1; parar(el); el.classList.add('arrasta'); el.style.transitionDelay = ''; Cartas.pos(el, xy[id].x, xy[id].y, 3000 + prox);
          vivos.push({ el, x: xy[id].x, y: xy[id].y, vx: lado * (70 + Math.random() * 190), vy: -120 - Math.random() * 330, ry: 0, wy: lado * (150 + Math.random() * 330), rz: 0, wz: lado * (15 + Math.random() * 60), n: 0 });
          if (prox % 4 === 1) { brilho(xy[id].x + G.cw / 2, xy[id].y + G.ch / 2, G.cw, G.ch, .8); Som('desliza'); }
        }
        for (const a of vivos) {
          if (a.fora) continue; a.vy += 1500 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.ry += a.wy * dt; a.rz += a.wz * dt;
          if (a.y > chao) { a.y = chao; a.vy *= -.74; a.wy *= .8; if (a.n++ < 1) Som('pousa', 0, .35); }
          Cartas.pos(a.el, a.x, a.y); const g = ((a.ry % 360) + 360) % 360; a.el.classList.toggle('costas', g > 90 && g < 270); a.el._corpo.style.transform = `${P}rotateZ(${a.rz.toFixed(1)}deg) rotateY(${(g > 90 && g < 270 ? g + 180 : g).toFixed(1)}deg)`;
          if (a.x < -G.cw * 1.6 || a.x > LW + G.cw * .6) { a.fora = true; a.el.style.visibility = 'hidden'; }
        }
        if (prox < fila.length || vivos.some(a => !a.fora)) requestAnimationFrame(passo);
      });
    }
    // Junta tudo no baralho, de costas, para distribuir de novo.
    function juntar(x, y) { cartas.forEach((el, i) => { parar(el); clearTimeout(el._vt); el._corpo.style.transform = ''; el.classList.remove('mira', 'pega', 'dica'); el.classList.add('arrasta', 'costas'); el._costas = true; el.style.transitionDelay = ''; el.style.visibility = ''; Cartas.pos(el, x, y - Math.floor(i / 5)); }); void tab.offsetWidth; cartas.forEach(el => el.classList.remove('arrasta')); }
    return { cartas, vestir, por, inclina, soltar, parar, brilho, medir, festa, juntar };
  }
  Materiais.aplicar(['madeira', 'feltro']);
  return { criar, som: Som, calmo };
})();
