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
};
