/* Estufa Botânica — vidraças, vasos, plantas raras e bichinhos. */
CRIAR({
  id: 'estufa', ordem: 12, nome: 'Estufa Botânica', icone: '🪴', desc: 'Vidraças cobertas de hera, vasos e bichinhos escondidos', seed: 128, corFundo: '#0c1a12', vinheta: .5,
  zona: { y0: 760 }, n: 520, sMin: 1.1, sMax: 2,
  fundo: FUNDO({ stops: [[0, '#6aa88a'], [.3, '#8ac0a0'], [.38, '#5a7a5a'], [.4, '#5a4a36'], [1, '#3a2c20']], grao: ['rgba(0,0,0,.2)', 70, 2.4],
    extra(g, x0, y0, x1, y1) { g.strokeStyle = 'rgba(240,250,245,.55)'; g.lineWidth = 6; for (let x = 0; x <= 4000; x += 250) { if (x > x1 + 10 || x < x0 - 10) continue; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 960); g.stroke(); } for (let y = 0; y <= 960; y += 240) { if (y > y1 + 10 || y < y0 - 10) continue; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let y = 980; y < 2400; y += 110) { if (y > y1 + 80 || y < y0 - 80) continue; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } if (y0 < 960) { const R = rnd(5); for (let i = 0; i < 90; i++) { const x = R() * 4000, y = R() * 900; if (x > x0 - 30 && x < x1 + 30 && y > y0 - 30 && y < y1 + 30) ell(g, x, y, 16 + R() * 14, 8 + R() * 6, 'rgba(40,110,60,' + (.4 + R() * .4) + ')', R() * 3); } } } }),
  props: [['vaso', 5], ['cacto', 2], ['samambaia', 3], ['balde', 1], ['saco', 2], ['mesa', 1], ['caixote', 1], ['tronco', 1], ['pedra', 2], ['arbusto', 2], ['folhas', 2], ['banco', 1]],
  cobre: ['vaso', 'samambaia', 'arbusto', 'cacto', 'saco'],
  itens: MODOS([['regador', 'Regador'], ['pa', 'Pazinha'], ['borboleta', 'Borboleta'], ['joaninha', 'Joaninha'], ['caracol', 'Caracol'], ['folha', 'Folha'], ['cogumelo', 'Cogumelo'], ['flor', 'Flor'], ['maca', 'Maçã'], ['tomate', 'Tomate'], ['banana', 'Banana'], ['cereja', 'Cerejas'], ['tesoura', 'Tesoura de poda'], ['luva', 'Luva de jardim'], ['cantil', 'Cantil'], ['lupa', 'Lupa'], ['chave', 'Chave'], ['termometro', 'Termômetro'], ['colher_pau', 'Colher de pau'], ['vaso', 'Vasinho']]),
  luzes: [[1200, 1000, 1200, 'rgba(255,255,220,', .16], [3000, 1100, 1100, 'rgba(255,255,220,', .14]]
});
