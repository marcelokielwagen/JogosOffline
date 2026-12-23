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
  bmx(S, m) {
    const h = m.hab ?? .9, i = S.inp, M = S.m; if (S.modo !== 'rola') { i.x = i.y = 0; i.a = i.grab = false; return; }
    if (m.trilha == null) m.trilha = 0; const A = S.ar;
    if (!S.air) {
      m.plano = null; const f = 4 + S.v * .55, l = m.trilha, zx = M.tz(l, S.x + f) + Math.sin(S.tt * 1.7) * (1 - h) * 2.2, quer = Math.atan2(zx - S.z, f), e = Math.atan2(Math.sin(quer - S.rumo), Math.cos(quer - S.rumo)); i.x = Math.max(-1, Math.min(1, e * 3.2)); if (Math.abs(i.x) < .15) i.x = 0; i.y = Math.abs(e) > .5 && S.v > 11 ? -1 : h > .6 && Math.abs(e) < .15 ? 1 : 0; i.a = S.v < 12 && h > .15;
      const p = S.ponta(), tr = M.troncos.find(q => q.l === l && q.x > S.x && q.x - S.x < S.v * .5);
      if (i.grab) { if (p < .03 + (1 - h) * .1 * sorteia() || p > 2 && !tr || tr && tr.x - S.x < S.v * .30) i.grab = false; } else if (p < .55 && p > .2 && sorteia() < h * .3 + .02 || tr && tr.x - S.x > S.v * .35 && sorteia() < .05 + h) { i.grab = true; S.aperta('B'); }
    } else {
      i.a = false; if (!m.plano) { i.grab = false; m.k = (m.k || 0) + 1; const T = A.total - .15, n = Math.floor(T * h * 1.05 / .92), k = m.k % 5; m.plano = { tipo: T < .55 ? 'nada' : k === 0 && T > .8 ? 'spin' : k === 1 ? 'pose' : k === 2 && T > .9 ? 'flip' : k === 3 ? 'whip' : T > 1.3 ? 'spinpose' : 'pose', n: Math.max(1, n), y: [0, 1, -1, 0][m.k % 4], erro: (sorteia() - .3) * (1 - h) * 200 }; return; }
      const p = m.plano, alvo = 360 * p.n - 120 + p.erro; i.x = i.y = 0; let g = false; if ((p.tipo === 'spin' || p.tipo === 'spinpose') && Math.abs(A.spin) < alvo) i.x = m.k % 2 ? 1 : -1; if (p.tipo === 'flip' && Math.abs(A.flip) < alvo) i.y = m.k % 2 ? 1 : -1;
      if (p.tipo === 'pose' || p.tipo === 'spinpose' && Math.abs(A.spin) > 340) { g = A.t > .12 && A.falta > .3; i.y = p.y; } if (p.tipo === 'whip') g = A.t > .1 && A.t < .2; if (g && !i.grab) { i.grab = true; S.aperta('B'); } i.grab = g;
    }
  },
};
