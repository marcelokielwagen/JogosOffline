/* Mercado de Pulgas — barracas de antiguidades, tralhas e achados. */
CRIAR({
  id: 'mercado', ordem: 14, nome: 'Mercado de Pulgas', icone: '🛍️', desc: 'Barracas de antiguidades e tralhas de todo tipo', seed: 140, corFundo: '#18120e', vinheta: .5,
  zona: { y0: 760 }, n: 560, sMin: 1.05, sMax: 2,
  fundo: FUNDO({ stops: [[0, '#d8a870'], [.2, '#e8c898'], [.38, '#b89a6a'], [.4, '#8a7a62'], [1, '#5a4e40']], grao: ['rgba(0,0,0,.18)', 70, 2.4],
    extra(g, x0, y0, x1, y1) { if (y0 < 960) { const R = rnd(9); for (let i = 0; i < 18; i++) { const x = i * 235, h = 240 + R() * 340; if (x > x1 + 250 || x < x0 - 250) continue; box(g, x, 960 - h, 220, h, ['#a8826a', '#8a8a7a', '#b09870', '#7a8a8a'][i % 4]); for (let q = 0; q < 6; q++) for (let w = 0; w < 3; w++) box(g, x + 22 + w * 66, 960 - h + 26 + q * 80, 42, 54, R() < .3 ? '#f4e0a0' : 'rgba(40,50,60,.7)'); } } g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2; for (let y = 980; y < 2400; y += 100) { if (y > y1 + 80 || y < y0 - 80) continue; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } } }),
  props: [['mesa', 2], ['caixote', 3], ['cesta', 2], ['tecido', 3], ['vaso', 1], ['jarra', 2], ['garrafas', 2], ['mala', 2], ['lampada', 1], ['livros_pe', 1], ['pilha_livros', 1], ['espelho', 1], ['estandarte', 1], ['papelao', 1], ['barril', 1]],
  cobre: ['mala', 'tecido', 'cesta', 'caixote', 'jarra', 'garrafas'],
  itens: MODOS([['telefone', 'Telefone antigo'], ['radio', 'Rádio'], ['disco', 'Disco de vinil'], ['camera', 'Câmera'], ['violino', 'Violino'], ['chapeu', 'Chapéu'], ['sapato', 'Sapato'], ['ursinho', 'Ursinho'], ['soldadinho', 'Soldadinho'], ['trem', 'Trenzinho'], ['relogio', 'Relógio'], ['lanterna', 'Lanterna'], ['chave', 'Chave'], ['tesoura', 'Tesoura'], ['trofeu', 'Troféu'], ['cavalinho', 'Cavalinho'], ['coroa', 'Coroa'], ['oculos', 'Óculos'], ['moeda', 'Moeda'], ['sino', 'Sino']]),
  luzes: [[1000, 1500, 1000, 'rgba(255,220,150,', .14], [3000, 1700, 1000, 'rgba(255,220,150,', .12]]
});
