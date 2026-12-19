/* Menu vivo: fundo de estrelas em profundidade, cartões que inclinam e entrada animada. */
(function () {
  var root = document.documentElement;
  root.classList.add('js3d');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Cartões que inclinam com o dedo ou o mouse ---------- */
  var MAX = 11; // graus
  function inclinar(c, e) {
    var r = c.getBoundingClientRect();
    var x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    var y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    c.style.setProperty('--ry', ((x - .5) * 2 * MAX).toFixed(2) + 'deg');
    c.style.setProperty('--rx', ((.5 - y) * 2 * MAX).toFixed(2) + 'deg');
    c.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
    c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  }
  function soltar(c) {
    c.classList.remove('toca');
    ['--rx', '--ry', '--gx', '--gy'].forEach(function (p) { c.style.removeProperty(p); });
  }
  var cartoes = [].slice.call(document.querySelectorAll('a.cartao'));
  if (!calmo) cartoes.forEach(function (c) {
    c.addEventListener('pointerenter', function (e) { c.classList.add('toca'); inclinar(c, e); });
    c.addEventListener('pointerdown', function (e) { c.classList.add('toca'); inclinar(c, e); });
    c.addEventListener('pointermove', function (e) { inclinar(c, e); });
    ['pointerleave', 'pointercancel', 'pointerup'].forEach(function (n) { c.addEventListener(n, function () { soltar(c); }); });
  });

  /* ---------- 3. Entrada animada e zoom ao abrir ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (lista) {
    lista.forEach(function (it) {
      if (!it.isIntersecting) return;
      var c = it.target; io.unobserve(c);
      var pos = cartoes.indexOf(c) % 4;
      c.style.transitionDelay = (pos * 70) + 'ms';
      c.classList.add('visto');
      setTimeout(function () { c.style.transitionDelay = ''; c.classList.add('assentado'); }, 900 + pos * 70);
    });
  }, { threshold: .12 }) : null;
  cartoes.forEach(function (c) { if (io) io.observe(c); else c.classList.add('visto', 'assentado'); });

  cartoes.forEach(function (c) {
    c.addEventListener('click', function (e) {
      if (calmo || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      c.classList.add('abrindo');
      document.body.classList.add('saindo');
      setTimeout(function () { location.href = c.href; }, 260);
    });
  });
  addEventListener('pageshow', function () {
    document.body.classList.remove('saindo');
    cartoes.forEach(function (c) { c.classList.remove('abrindo'); soltar(c); });
  });

  /* ---------- 2. Fundo vivo: estrelas em 3 camadas de profundidade ---------- */
  var cv = document.createElement('canvas');
  cv.id = 'fundo-vivo'; cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  var g = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, est = [], px = 0, py = 0, alvoX = 0, alvoY = 0, rolagem = 0, rolAlvo = 0, rodando = false;
  var cores = ['124,140,255', '95,212,196', '255,207,107', '255,122,144'];

  function claro() { return root.getAttribute('data-tema') === 'claro'; }
  function medir() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(110, Math.max(45, W * H / 11000)));
    if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) n = Math.round(n * .7);
    est = [];
    for (var i = 0; i < n; i++) {
      var z = Math.random(); // 0 = longe, 1 = perto
      est.push({ x: Math.random(), y: Math.random(), z: z, r: .6 + z * 2.4, v: .004 + z * .02, c: cores[(Math.random() * cores.length) | 0], f: Math.random() * 6.28 });
    }
  }
  function desenhar(t) {
    g.clearRect(0, 0, W, H);
    var lc = claro();
    // luzes grandes e suaves ao fundo
    var halos = [[.15, .2, 'rgba(124,140,255,', 520], [.9, .55, 'rgba(95,212,196,', 460], [.3, .95, 'rgba(255,122,144,', 480]];
    for (var h = 0; h < halos.length; h++) {
      var hx = halos[h][0] * W + px * 30 * (h + 1), hy = ((halos[h][1] * H - rolagem * (.1 + h * .05)) % (H * 1.4) + H * 1.4) % (H * 1.4) - H * .2, rr = halos[h][3];
      var gr = g.createRadialGradient(hx, hy, 0, hx, hy, rr);
      gr.addColorStop(0, halos[h][2] + (lc ? '.10)' : '.13)')); gr.addColorStop(1, halos[h][2] + '0)');
      g.fillStyle = gr; g.fillRect(hx - rr, hy - rr, rr * 2, rr * 2);
    }
    for (var i = 0; i < est.length; i++) {
      var s = est[i];
      s.y -= s.v * .016; if (s.y < -.05) { s.y = 1.05; s.x = Math.random(); }
      var x = s.x * W + px * (8 + s.z * 46);
      var y = ((s.y * H - rolagem * (.05 + s.z * .5)) % (H * 1.1) + H * 1.1) % (H * 1.1) - H * .05;
      var pisca = .55 + .45 * Math.sin(t / 900 + s.f);
      g.globalAlpha = (lc ? .55 : .35 + s.z * .55) * pisca;
      g.fillStyle = 'rgb(' + (lc ? '70,84,200' : s.c) + ')';
      g.beginPath(); g.arc(x, y, s.r, 0, 6.2832); g.fill();
      if (s.z > .8 && !lc) { g.globalAlpha *= .25; g.beginPath(); g.arc(x, y, s.r * 3, 0, 6.2832); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  var ultimo = 0;
  function quadro(t) {
    if (rodando) requestAnimationFrame(quadro);
    if (t - ultimo < 32) return; // ~30 quadros/s: metade do esforço, o brilho lento nem percebe
    ultimo = t;
    px += (alvoX - px) * .06; py += (alvoY - py) * .06;
    rolagem += (rolAlvo - rolagem) * .12;
    desenhar(t);
  }
  function ligar() { if (rodando || calmo || document.hidden) return; rodando = true; requestAnimationFrame(quadro); }
  function desligar() { rodando = false; }

  medir(); desenhar(0);
  if (!calmo) {
    addEventListener('resize', function () { medir(); if (!rodando) desenhar(0); });
    addEventListener('scroll', function () { rolAlvo = scrollY; }, { passive: true });
    addEventListener('pointermove', function (e) { alvoX = e.clientX / W - .5; alvoY = e.clientY / H - .5; }, { passive: true });
    addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      alvoX = Math.max(-.5, Math.min(.5, e.gamma / 60)); alvoY = Math.max(-.5, Math.min(.5, (e.beta - 45) / 90));
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { document.hidden ? desligar() : ligar(); });
    new MutationObserver(function () { if (!rodando) desenhar(0); }).observe(root, { attributes: true, attributeFilter: ['data-tema'] });
    ligar();
  }
})();
