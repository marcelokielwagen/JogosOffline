/* A Biblioteca Esquecida — estantes até o teto, escadas, globos e pó dourado. */
CRIAR({
  id: 'biblioteca', ordem: 5, nome: 'A Biblioteca Esquecida', icone: '📚', desc: 'Estantes até o teto, pergaminhos e segredos empoeirados', seed: 51, corFundo: '#1a120c', vinheta: .55,
  pal: [], zona: { y0: 220 }, solo: [760], n: 560, escItem: 1.15,
  fundo: FUNDO({ stops: [[0, '#2a1a12'], [.36, '#3a2418'], [.4, '#4a3020'], [1, '#2a1a10']], grao: ['rgba(0,0,0,.18)', 60, 2.2],
    extra(g, x0, y0, x1, y1) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let y = 960; y < 2400; y += 60 + (y - 960) * .05) { if (y > y1 + 60 || y < y0 - 60) continue; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } const R = rnd(7); for (let x = 0; x < 4000; x += 260) { if (x > x1 + 300 || x < x0 - 300) continue; g.strokeStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(x + R() * 80, 960); g.lineTo(x + 160 + R() * 300, 2400); g.stroke(); } } }),
  estantes: [0, 1, 2, 3].map(i => ({ x: 70 + i * 975, y: 130, w: 900, h: 780, rows: 4, cor: ['#4a2c18', '#3e2414', '#52301a', '#44281a'][i], props: ['livros_pe', 'livros_pe', 'livros_pe', 'livros_pe', 'pilha_livros', 'globo', 'busto', 'pergaminhos', 'jarra', 'frasco'], vazio: .05 })),
  props: [['livros_pe', 4], ['pilha_livros', 5], ['caixote', 2], ['papelao', 1], ['mesa', 1], ['banco', 1], ['globo', 1], ['pergaminhos', 2], ['vaso', 1], ['tecido', 1], ['papeis', 4], ['lampada', 1], ['jarra', 1], ['mala', 1], ['busto', 1]],
  cobre: ['livros_pe', 'pilha_livros', 'jarra', 'globo', 'pergaminhos'],
  itens: MODOS([['chave', 'Chave de ferro'], ['pena', 'Pena de escrever'], ['lupa', 'Lupa'], ['oculos', 'Óculos'], ['vela', 'Vela'], ['carta', 'Carta lacrada'], ['relogio', 'Relógio de bolso'], ['anel', 'Anel com rubi'], ['bussola', 'Bússola'], ['ampulheta', 'Ampulheta'], ['tinteiro', 'Tinteiro'], ['cranio', 'Crânio'], ['mapa', 'Mapa enrolado'], ['pocao', 'Poção roxa'], ['moeda', 'Moeda antiga'], ['tesoura', 'Tesoura'], ['sino', 'Sininho'], ['coroa', 'Coroa'], ['dado', 'Dado'], ['trofeu', 'Troféu']]),
  luzes: [[1100, 1500, 900, 'rgba(255,200,120,', .16], [3000, 1700, 800, 'rgba(255,190,110,', .13], [2000, 400, 1200, 'rgba(255,215,150,', .1]],
  estrutura() { add(2, 500, 1500, 3500, 2250, g => { ell(g, 2000, 1880, 1400, 330, '#5a1e22'); ell(g, 2000, 1880, 1340, 300, '#7a2a2c'); ell(g, 2000, 1880, 1100, 240, 'rgba(0,0,0,.2)'); arco(g, 2000, 1880, 900, 0, TAU, 'rgba(212,169,90,.5)', 6); }); }
});
