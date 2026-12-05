/* ====================================================================
   CENÁRIO MODELO — copie este arquivo para cenario-<id>.js e troque tudo.
   Contrato com o motor (veja motor.js):
     CENARIOS.<id> = {
       id, ordem, nome, icone, desc,
       W, H            tamanho do mundo (use 4000 x 2400)
       corFundo, vinheta (0..1, escurece as bordas da tela), par:[segundos 3★, segundos 2★]
       itens:[{ id, nome, modo:'icone'|'silhueta'|'nome', x, y, r, s, rot, z, chip }]
              x,y = centro no mundo; r = raio do toque (>= metade do tamanho visível);
              s = escala do desenho; z = ordem de pintura (menor = mais ao fundo) — itens
              entram no meio da bagunça: coloque z logo acima do que está atrás e abaixo do
              que cobre parcialmente o item.
       DES:{ <id>(g){ desenho do objeto CENTRADO em 0,0, cerca de ±40 unidades na escala 1 } }
              é usado na cena E na cartela de baixo (por isso fica isolado).
       fundo(g,x0,y0,x1,y1)  pinta o fundo só da região pedida (ladrilho). Use coordenadas do mundo.
       montar()              chama add(z, x0,y0,x1,y1, g => { ...desenha em coords do mundo... }) para cada peça.
                             (x0..y1 = caixa que a peça ocupa; o motor só desenha se tocar o ladrilho)
       pos(g,x0,y0,x1,y1)    opcional: luz/sombra/granulado por cima de tudo (também por ladrilho).
       dinamico(g,t,x0,y0,x1,y1) opcional: efeitos animados baratos (chama de vela, poeira).
     }
   Tudo é desenhado em ladrilhos 512px guardados em várias resoluções: pode ter milhares de peças
   (só as que tocam o ladrilho são desenhadas), mas cada peça deve ser barata.
   ==================================================================== */
CENARIOS.modelo = {
  id: 'modelo', ordem: 99, nome: 'Modelo', icone: '🕵️', desc: 'Cenário de teste do motor', W: 4000, H: 2400, corFundo: '#14100d', vinheta: .45,
  itens: [
    { id: 'chave', nome: 'Chave', modo: 'icone', x: 900, y: 1300, r: 46, z: 300 },
    { id: 'vela', nome: 'Vela', modo: 'silhueta', x: 2000, y: 1100, r: 46, z: 300 },
    { id: 'livro', nome: 'Livro velho', modo: 'nome', x: 3000, y: 1500, r: 50, z: 300 }
  ],
  DES: {
    chave(g) { g.strokeStyle = '#d4a95a'; g.lineWidth = 8; g.beginPath(); g.arc(-18, 0, 14, 0, TAU); g.stroke(); line(g, -4, 0, 34, 0, '#d4a95a', 8); line(g, 24, 0, 24, 12, '#d4a95a', 7); line(g, 34, 0, 34, 10, '#d4a95a', 7); },
    vela(g) { box(g, -10, -10, 20, 44, '#e8dcc0', 4); ell(g, 0, -14, 4, 8, '#ffcf6b'); line(g, 0, -10, 0, -4, '#3a2a1a', 2); },
    livro(g) { box(g, -34, -22, 68, 44, '#6b2f2a', 4); box(g, -30, -18, 60, 36, '#8a3f36', 3); line(g, -20, -6, 20, -6, '#d4a95a', 3); line(g, -20, 4, 12, 4, '#d4a95a', 3); }
  },
  fundo(g, x0, y0, x1, y1) { g.fillStyle = grad(g, 0, 0, 0, 2400, [[0, '#2a1f17'], [1, '#14100d']]); g.fillRect(x0, y0, x1 - x0, y1 - y0); },
  montar() {
    const R = rnd(3);
    for (let i = 0; i < 260; i++) { const x = R() * 3900 + 50, y = 700 + R() * 1500, w = 40 + R() * 120, h = 30 + R() * 90, c = ['#4a3426', '#5c4130', '#33261c', '#6b4e36'][Math.floor(R() * 4)]; add(y, x - w, y - h, x + w, y + 20, g => { box(g, x - w / 2, y - h, w, h, c, 6); box(g, x - w / 2, y - h, w, 6, 'rgba(255,230,180,.15)'); }); }
  },
  pos(g, x0, y0, x1, y1) { luz(g, 2000, 1000, 1400, 'rgba(255,190,110,', .25); }
};
