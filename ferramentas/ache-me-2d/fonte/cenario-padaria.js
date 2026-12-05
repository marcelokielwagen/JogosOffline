/* Padaria Antiga — fornadas, farinha e prateleiras de potes. */
CRIAR({
  id: 'padaria', ordem: 9, nome: 'Padaria Antiga', icone: '🥖', desc: 'Pães quentinhos, potes de geleia e farinha pelo chão', seed: 95, corFundo: '#1c130d', vinheta: .5,
  zona: { y0: 220 }, solo: [760], n: 520, escItem: 1.15,
  fundo: FUNDO({ stops: [[0, '#d8c49a'], [.36, '#c8b080'], [.4, '#8a5a38'], [1, '#5a3a22']], grao: ['rgba(90,60,30,.18)', 60, 2.4],
    extra(g, x0, y0, x1, y1) { g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 3; for (let y = 0; y < 960; y += 80) { if (y > y1 + 90 || y < y0 - 90) continue; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } for (let x = 0; x < 4000; x += 160) { if (x > x1 + 200 || x < x0 - 200) continue; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 960); g.stroke(); } g.strokeStyle = 'rgba(0,0,0,.2)'; for (let y = 980; y < 2400; y += 100) { if (y > y1 + 80 || y < y0 - 80) continue; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } } }),
  estantes: [0, 1, 2].map(i => ({ x: 110 + i * 1260, y: 150, w: 1180, h: 720, rows: 4, cor: ['#7a4a26', '#6a4020', '#84522a'][i], props: ['pao_p', 'pao_p', 'pao_p', 'cesta', 'jarra', 'caneca', 'bolo', 'tabuleiro', 'saco', 'frasco'], vazio: .05 })),
  props: [['saco', 4], ['cesta', 3], ['pao_p', 3], ['bolo', 2], ['tabuleiro', 2], ['caixote', 2], ['mesa', 1], ['panela', 2], ['balde', 1], ['jarra', 1], ['caneca', 1], ['barril', 1], ['papelao', 1], ['tecido', 1]],
  cobre: ['saco', 'cesta', 'pao_p', 'bolo', 'tabuleiro'],
  itens: MODOS([['pao', 'Pão francês'], ['croissant', 'Croissant'], ['cupcake', 'Cupcake'], ['cereja', 'Cerejas'], ['ovo', 'Ovo'], ['queijo', 'Queijo'], ['rolo', 'Rolo de massa'], ['batedor', 'Batedor de claras'], ['colher_pau', 'Colher de pau'], ['garfo', 'Garfo'], ['prato', 'Prato'], ['pote', 'Pote de geleia'], ['balanca', 'Balança'], ['tomate', 'Tomate'], ['maca', 'Maçã'], ['banana', 'Banana'], ['chaleira', 'Chaleira'], ['relogio', 'Relógio'], ['funil', 'Funil'], ['sorvete', 'Casquinha de sorvete']]),
  luzes: [[1000, 1500, 900, 'rgba(255,200,120,', .16], [3000, 1700, 800, 'rgba(255,200,120,', .15]]
});
