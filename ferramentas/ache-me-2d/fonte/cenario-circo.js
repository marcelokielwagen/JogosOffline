/* Circo Esquecido — lona listrada, pistas de picadeiro e brinquedos de palhaço. */
CRIAR({
  id: 'circo', ordem: 11, nome: 'Circo Esquecido', icone: '🎪', desc: 'Lona listrada, bolas, balões e a bagunça do palhaço', seed: 117, corFundo: '#1a0e12', vinheta: .55,
  zona: { y0: 760 }, n: 540, sMin: 1.1, sMax: 2,
  fundo: FUNDO({ stops: [[0, '#3a1420'], [.38, '#5a2230'], [.4, '#c8a060'], [1, '#8a6a3a']], grao: ['rgba(60,30,10,.2)', 70, 2.4],
    extra(g, x0, y0, x1, y1) { for (let x = -200; x < 4200; x += 200) { if (x > x1 + 300 || x < x0 - 300) continue; g.fillStyle = (x / 200 | 0) % 2 ? '#a82a30' : '#efe0c0'; g.beginPath(); g.moveTo(x + 100, 0); g.lineTo(x, 960); g.lineTo(x + 200, 960); g.closePath(); g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; } if (y1 > 940) { g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 3; g.beginPath(); g.ellipse(2000, 1650, 1700, 600, 0, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(168,42,48,.35)'; g.lineWidth = 16; g.beginPath(); g.ellipse(2000, 1650, 1680, 580, 0, 0, TAU); g.stroke(); } } }),
  props: [['bola', 4], ['pino_p', 3], ['balao_p', 3], ['caixote', 2], ['saco', 1], ['tecido', 2], ['barril', 1], ['barraca', 1], ['balde', 1], ['papelao', 1], ['estandarte', 1], ['mala', 1], ['banco', 1]],
  cobre: ['bola', 'tecido', 'caixote', 'saco', 'balao_p'],
  itens: MODOS([['cartola', 'Cartola'], ['varinha', 'Varinha mágica'], ['as', 'Ás de copas'], ['mascara', 'Máscara'], ['coroa', 'Coroa'], ['ingresso', 'Ingresso'], ['balao', 'Balão'], ['trompete', 'Trompete'], ['tambor', 'Tambor'], ['gaita', 'Gaita de fole'], ['pirulito', 'Pirulito'], ['sorvete', 'Sorvete'], ['cartaz', 'Cartaz do circo'], ['bola', 'Bola listrada'], ['piao', 'Pião'], ['ursinho', 'Ursinho'], ['soldadinho', 'Soldadinho'], ['patinho', 'Patinho de borracha'], ['cavalinho', 'Cavalinho'], ['disco', 'Disco de vinil']]),
  luzes: [[2000, 1400, 1300, 'rgba(255,220,150,', .16], [500, 1900, 700, 'rgba(255,120,150,', .08], [3500, 1900, 700, 'rgba(150,170,255,', .08]]
});
