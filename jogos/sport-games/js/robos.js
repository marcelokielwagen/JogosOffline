// Robôs que jogam sozinhos, só para testes de equilíbrio e fotos (o jogo não usa). m guarda a memória do robô; m.hab = habilidade de 0 a 1.
const sorteia = Math.random;
export const ROBOS = {
  halfpipe(S, m) {
    const h = m.hab ?? .9, i = S.inp; i.y = 0;
    if (S.modo === 'rola') { i.x = 0; m.plano = null; i.grab = !!m.plant && Math.abs(S.u) > S.umax - .6; if (!S.bombeou && Math.abs(S.u) < S.d.zona * (1.05 - h) + .12 && Math.abs(S.v) > .3 && Math.sign(S.u) !== Math.sign(S.v) | Math.abs(S.u) < .2) S.aperta('A'); }
    else if (S.modo === 'plant') i.grab = S.pl.t < (m.planta ?? .75);
    else if (S.modo === 'ar') {
      const a = S.ar, T = a.vy0T || 2 * a.vy / 15; if (!m.plano) { const g = Math.max(0, Math.floor((T - .25) * 540 / 180 * h)); m.k = (m.k || 0) + 1; m.plano = { alvo: 180 * Math.max(0, g - (m.k % 2 && g > 1 ? 1 : 0) - (h < .5 && g > 2 ? g - 2 : 0)), flip: m.k % 3 === 2 && T > 1.05, grab: m.k % 3 !== 2 && T > .7, y: [0, 1, -1][m.k % 3], erro: (sorteia() - .5) * 230 * (1 - h) }; }
      const p = m.plano, falta = p.alvo + p.erro - a.spin; i.x = falta > Math.max(12, a.spinV * a.spinV / 3600) ? 1 : a.spinV > 60 ? -1 : 0; if (falta < 8 && Math.abs(a.spinV) < 90) i.x = 0;
      if (p.flip) i.grab = a.t > .1 && a.t < .2; else i.grab = p.grab && a.t > .12 && a.t < T - .3; i.y = p.grab ? p.y : 0;
    } else { i.x = 0; i.grab = false; }
  },
  corrida(S, m) {
    const h = m.hab ?? .9, i = S.inp; i.x = 0; i.y = 0; if (S.modo !== 'rola') { i.grab = false; return; }
    m.t = (m.t || 0) + 1 / 60; if (!S.air) {
      if (m.t > (m.rit || .3)) { m.t = 0; m.rit = .28 + sorteia() * .9 * (1 - h); S.aperta('A'); } const v = Math.max(3, S.v), x = S.x, rr = S.rocks.find(r => r.x > x && r.x - x < v * .42 + .3), rl = (S.rails || []).find(r => r.x0 > x - .5 && r.x0 - x < v * .30), q = [.5, 1, 1.5].map(d => S.ter(x + d) - S.ter(x)), sobe = q[0] > .12, topo = S.decl(x) > .3 && S.decl(x + v * .10) < .1;
      m.plano = null; if (topo && m.carr) { i.grab = false; m.carr = 0; } else if (sobe || S.ter(x + v * .5) - S.ter(x) > .4) { i.grab = true; m.carr = 1; } else if (rr && sorteia() < .5 + h / 2) { i.grab = !m.pul; m.pul = !m.pul; } else if (rl) { i.grab = !m.pul; m.pul = !m.pul; } else { i.grab = false; m.pul = 0; m.carr = 0; }
      return;
    }
    if (S.gr) { i.grab = S.gr.r.x1 - S.x > .5; return; } m.pul = 0; m.carr = 0;
    // no ar: prevê quanto tempo falta e escolhe manobra
    let t = 0, y = S.y, vy = S.vy, x = S.x; while (t < 3) { t += .02; vy -= 12 * .02; y += vy * .02; x += S.vx * .02; if (y <= S.ter(x)) break; } if (!m.plano) { m.k = (m.k || 0) + 1; const ousa = sorteia() < .15 + h * .9; m.plano = { flip: ousa && t > 1.15 && h > .5, giro: ousa && t > .85 && m.k % 2, pose: ousa && t > .6, torto: sorteia() > .72 + h * .3, y: [0, 1, -1][m.k % 3], T: t }; }
    const p = m.plano, tr = S.rails && S.rails.find(r => x > r.x0 - .3 && S.x < r.x1 - 1); if (tr && S.y > tr.h - .1) { i.grab = true; return; }
    if (p.flip && Math.abs(S.ar.rot) < 350) { i.x = -1; i.grab = false; return; } const ter = Math.atan(S.decl(x)) * 57.3; if (p.giro && S.ar.t > .10 && S.ar.t < .18) { i.grab = true; return; } i.grab = !p.giro && p.pose && t > .28; i.y = p.y; if (p.torto) i.x = Math.sin(S.ar.t * 4 + m.k) > 0 ? 1 : -1; else if (t < .5) { const e = ((S.a - ter + 540) % 360) - 180; i.x = Math.abs(e) > 12 ? Math.sign(e) : 0; }
  },
  footbag(S, m) {
    const h = m.hab ?? .9, i = S.inp, b = S.b, p = S.p; i.y = 0; i.grab = false; if (S.segura) { i.grab = S.segura.t < .9; return; } if (S.modo !== 'joga') { i.x = 0; return; }
    if (b.vy > 0) { m.al = [.25, .95, 1.35, 1.85, .3, .28][(sorteia() * (h > .6 ? 6 : 2)) | 0] + (sorteia() - .5) * .5 * (1 - h); } const al = m.al ?? .3, dd = Math.max(0, b.vy * b.vy + 2 * S.d.G * (b.y - al)), t = (b.vy + Math.sqrt(dd)) / S.d.G, x = b.x + b.vx * t; i.x = Math.max(-1, Math.min(1, (x - p.x) * 4));
    if (b.vy < 0 && b.y <= al + .04 && !S.pend && !(S.volta > 0)) { const pe = al < .8; if (pe && sorteia() < .3) i.y = [1, -1][(sorteia() * 2) | 0]; S.inp.x = 0; if (pe && h > .6 && sorteia() < .25) { i.y = -1; i.grab = true; S.aperta('B'); } else S.aperta(pe ? 'A' : 'B'); }
  },
  disco(S, m) {
    const h = m.hab ?? .9, i = S.inp; i.x = 0; if (S.modo === 'mira') { i.y = -.1; if (!S.ready) { i.grab = false; return; } const { th } = S.params(), s = 3.2 + 10 * Math.min(1, S.carga + .012), l = S.voo(S.pl.x + .5, 1.2, s * Math.cos(th), s * Math.sin(th), S.wind).x; if (S.carga === 0) { m.err = (sorteia() - .5) * 8 * (1 - h); i.x = 0; } i.grab = l < S.pq.x + (m.err || 0); if (m.k % 2) i.x = .8; return; }
    i.grab = false; i.y = 0; if (S.modo === 'voo' && S.de === 'q') { const D = S.disc; if (m.alvo == null) { m.k = (m.k || 0) + 1; m.alvo = S.gap > 0 || Math.abs(S.offL) > 1 ? 'm' : ['alto', 'baixo', 'medio'][m.k % 3]; m.e = (sorteia() - .5) * 1.1 * (1 - h); } const y = { m: .8, alto: 1.75, baixo: .35, medio: 1.05 }[m.alvo]; if (D.vy < 0 && D.y <= y + .05 + m.e && !S.pend && !S.perd) { i.y = { m: 0, alto: 1, baixo: -1, medio: 0 }[m.alvo]; i.x = m.alvo === 'm' ? S.reach : 0; S.aperta('A'); } } else m.alvo = null;
  },
};
ROBOS.bmx = ROBOS.patins = ROBOS.corrida;
