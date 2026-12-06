// Níveis do modo Arremesso (canhão) retirados do Crown & Chaos em 05/12/2026. Posições antigas (v4): 7, 15, 23, 33.
const NIVEIS_ARREMESSO = [
  { modo: 'arremesso', bolas: ['bola', 'bola', 'bola', 'bola', 'bola'], dica: 'Mire na base da pirâmide para derrubar tudo!',
    plataformas: [{ x: 0, y: 1.9, z: -7.5, w: 2.2, d: .9 }],
    pilhas: [{ p: 0, linhas: [[['lata', -.56], ['lata', 0], ['lata', .56]], [['lata', -.28], ['lata', .28]], [['lata', 0]]] }] },
  { modo: 'arremesso', bolas: ['bola', 'bola', 'bola', 'fogo', 'bola', 'bola'], dica: 'A bola de fogo quebra cristais em qualquer toque!',
    plataformas: [{ x: -1.8, y: 1.7, z: -7.2, w: 1.7, d: .9 }, { x: 1.9, y: 2.3, z: -8.6, w: 2.1, d: .9 }],
    pilhas: [{ p: 0, linhas: [[['pedra', -.38], ['pedra', .38]], [['lata', -.3], ['lata', .3]], [['lata', 0]]] },
      { p: 1, linhas: [[['lata', -.56], ['lata', 0], ['lata', .56]], [['cristal', -.28], ['cristal', .28]]] }] },
  { modo: 'arremesso', bolas: ['bola', 'bomba', 'bola', 'bola', 'fogo'], dica: 'Acerte o barril vermelho: ele explode e leva tudo junto!',
    plataformas: [{ x: 0, y: 2.1, z: -8.4, w: 2.6, d: .95, mov: [1.2, .7] }, { x: -2.4, y: 1.5, z: -6.8, w: 1.3, d: .9 }],
    pilhas: [{ p: 0, linhas: [[['lata', -.9], ['barril', 0], ['lata', .9]], [['lata', -.45], ['lata', .45]], [['cristal', 0]]] },
      { p: 1, linhas: [[['lata', -.28], ['lata', .28]], [['lata', 0]]] }] },
  { modo: 'arremesso', bolas: ['bola', 'bola', 'fogo', 'bola', 'bomba', 'bola', 'fogo'], dica: 'Desafio! A plataforma do meio não para quieta.',
    plataformas: [{ x: -2.3, y: 1.6, z: -7, w: 1.7, d: 1.5 }, { x: 0, y: 2.5, z: -9.2, w: 2.1, d: .95, mov: [1.1, .85] }, { x: 2.3, y: 1.9, z: -7.6, w: 2.1, d: .9 }],
    pilhas: [{ p: 0, z: .35, linhas: [[['pedra', -.38], ['pedra', .38]]] }, { p: 0, z: -.35, linhas: [[['cristal', -.3], ['cristal', .3]], [['cristal', 0]]] },
      { p: 1, linhas: [[['barril', -.5], ['barril', .5]], [['lata', -.55], ['lata', 0], ['lata', .55]]] },
      { p: 2, linhas: [[['lata', -.56], ['lata', 0], ['lata', .56]], [['lata', -.28], ['lata', .28]], [['lata', 0]]] }] },
];
