/* Oficina do Relojoeiro — engrenagens, gavetinhas e mil relógios parados. */
CRIAR({
  id: 'relojoeiro', ordem: 6, nome: 'Oficina do Relojoeiro', icone: '⚙️', desc: 'Engrenagens, gavetinhas e relógios que pararam no tempo', seed: 62, corFundo: '#14161a', vinheta: .55,
  zona: { y0: 220 }, solo: [760], n: 540, escItem: 1.15,
  fundo: FUNDO({ stops: [[0, '#26302e'], [.38, '#2e3a36'], [.4, '#3a2c20'], [1, '#22180f']], grao: ['rgba(0,0,0,.2)', 50, 2],
    extra(g, x0, y0, x1, y1) { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; for (let y = 960; y < 2400; y += 70) { if (y > y1 + 60 || y < y0 - 60) continue; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } } }),
  estantes: [0, 1, 2].map(i => ({ x: 110 + i * 1260, y: 150, w: 1180, h: 720, rows: 4, cor: ['#5a3a20', '#4a3018', '#5e3e22'][i], props: ['relogio_p', 'relogio_p', 'engrenagens', 'gavetas', 'frasco', 'caneca', 'livros_pe', 'lampada', 'jarra'], vazio: .06 })),
  props: [['relogio_p', 3], ['engrenagens', 4], ['gavetas', 2], ['caixote', 2], ['mesa', 2], ['banco', 1], ['lampada', 2], ['livros_pe', 2], ['papeis', 3], ['jarra', 1], ['panela', 1], ['papelao', 1], ['frasco', 1], ['balde', 1], ['tabuas', 1]],
  cobre: ['relogio_p', 'engrenagens', 'gavetas', 'livros_pe', 'caneca'],
  itens: MODOS([['relogio', 'Relógio de bolso'], ['engrenagem', 'Engrenagem'], ['lupa', 'Lupa de relojoeiro'], ['chave', 'Chave de dar corda'], ['chave_inglesa', 'Chave inglesa'], ['bussola', 'Bússola'], ['oculos', 'Óculos'], ['ampulheta', 'Ampulheta'], ['martelo', 'Martelinho'], ['sino', 'Sininho'], ['moeda', 'Moeda'], ['fita', 'Fita métrica'], ['termometro', 'Termômetro'], ['tesoura', 'Tesoura'], ['velho_relogio_parede', 'Relógio de armário'], ['balanca', 'Balança'], ['pincel', 'Pincel'], ['anel', 'Anel'], ['apito', 'Apito'], ['vela', 'Vela']]),
  luzes: [[600, 1400, 800, 'rgba(255,205,130,', .15], [2000, 1900, 900, 'rgba(255,200,120,', .14], [3400, 1500, 800, 'rgba(255,205,130,', .13]]
});
