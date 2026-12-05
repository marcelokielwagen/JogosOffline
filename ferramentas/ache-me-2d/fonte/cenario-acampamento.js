/* Acampamento Noturno — fogueira, barracas e a floresta escura ao redor. */
CRIAR({
  id: 'acampamento', ordem: 7, nome: 'Acampamento Noturno', icone: '🏕️', desc: 'Fogueira, barracas e tralhas de aventureiro na floresta', seed: 73, corFundo: '#07100d', vinheta: .6,
  zona: { y0: 820 }, solo: [60], n: 520, sMin: 1.1, sMax: 2.1,
  fundo: FUNDO({ stops: [[0, '#0a1424'], [.22, '#16283a'], [.36, '#1c3a38'], [.38, '#1f2e1c'], [1, '#14200f']], grao: ['rgba(0,0,0,.25)', 70, 2.4],
    extra(g, x0, y0, x1, y1) { if (y0 < 800) { const R = rnd(11); g.fillStyle = '#e8eef8'; for (let i = 0; i < 260; i++) { const x = R() * 4000, y = R() * 700, r = .6 + R() * 1.6; if (x > x0 - 4 && x < x1 + 4 && y > y0 - 4 && y < y1 + 4) ell(g, x, y, r, r, 'rgba(235,240,255,' + (.4 + R() * .6) + ')'); } ell(g, 3200, 220, 90, 90, '#f0ecd8'); ell(g, 3170, 205, 80, 80, '#f8f4e4'); luz(g, 3200, 220, 420, 'rgba(200,220,255,', .18); } } }),
  estrutura(R) { for (let i = 0; i < 26; i++) { const x = 40 + i * 155 + R() * 60, h = 1 + R() * .8; add(3 + i * .01, x - 90, 600 - 190 * h, x + 90, 780, g => { g.translate(x, 780); g.scale(h * 1.8, h * 1.8); PR.pinheiro.d(g, rnd(i * 5 + 1), 0); }); } },
  props: [['pedra', 3], ['tronco', 2], ['toco', 2], ['arbusto', 3], ['lenha', 1], ['saco_dormir', 1], ['barraca', 1], ['fogueira', 1], ['balde', 1], ['caixote', 1], ['panela', 1], ['saco', 1], ['folhas', 4], ['pinheiro', 1]],
  cobre: ['pedra', 'toco', 'arbusto', 'lenha', 'tronco', 'folhas'],
  itens: MODOS([['lanterna', 'Lanterna'], ['cantil', 'Cantil'], ['chaleira', 'Chaleira'], ['canivete', 'Canivete'], ['bussola', 'Bússola'], ['cogumelo', 'Cogumelo'], ['machado', 'Machado'], ['espeto', 'Espeto de marshmallow'], ['binoculos', 'Binóculos'], ['mapa', 'Mapa'], ['folha', 'Folha de outono'], ['caracol', 'Caracol'], ['joaninha', 'Joaninha'], ['camera', 'Câmera'], ['luva', 'Luva'], ['pa', 'Pá'], ['apito', 'Apito'], ['relogio', 'Relógio'], ['chave', 'Chave'], ['borboleta', 'Borboleta']]),
  luzes: [[2000, 1500, 900, 'rgba(255,150,60,', .32], [900, 1900, 700, 'rgba(255,150,60,', .14], [3300, 1700, 700, 'rgba(255,150,60,', .12]],
  extras(R) { for (const [x, y, s] of [[2000, 1500, 2.2], [1000, 1980, 1.6], [3250, 1780, 1.7]]) add(y + 1, x - 100, y - 120, x + 100, y + 20, g => { g.translate(x, y); g.scale(s, s); PR.fogueira.d(g, rnd(x), 0); }); }
});
