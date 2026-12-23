// Batalhas, munições, oficina e cenários. Distâncias em metros.
export const MUNICOES = {
  pedra:  { nome: 'Pedra',    angulo: 40, raio: .72, dens: 8,  dica: 'Bloco de granito. Nunca acaba.', base: Infinity, desde: 1 },
  ferro:  { nome: 'Ferro',    angulo: 21, raio: .6,  dens: 26, dica: 'Pesada e reta: atravessa muralhas.', base: 2, desde: 2 },
  barril: { nome: 'Pólvora',  angulo: 43, raio: .7,  dens: 4,  dica: 'Explode no impacto. Toque na tela para explodir antes.', base: 2, desde: 3 },
  trio:   { nome: 'Trinca',   angulo: 44, raio: .66, dens: 9,  dica: 'Toque durante o voo para abrir em três.', base: 2, desde: 5 },
  fogo:   { nome: 'Piche',    angulo: 40, raio: .62, dens: 5,  dica: 'Espalha fogo, que consome a madeira.', base: 2, desde: 7 }
};
export const OFICINA = {
  contrapeso: { nome: 'Contrapeso', dica: '+12% de impacto em todo tiro' },
  polvora:    { nome: 'Pólvora fina', dica: 'Explosões 10% maiores' },
  cantaria:   { nome: 'Cantaria', dica: 'Suas pedras aguentam +20%' },
  arsenal:    { nome: 'Arsenal', dica: '+1 de uma munição especial por nível' },
  luneta:     { nome: 'Luneta', dica: 'Mostra mais do caminho do tiro' }
};
export const preco = n => Math.round(90 * Math.pow(1.6, n) / 10) * 10;

// u = para a frente (na direção do rival), v = para o lado
// torres [u, v, tamanho(2.4|3.6), camadas, telhado] · muros [u, v, blocos, altura, portão] · laterais [u, v, blocos, altura] · sino [u, v, camadas] · barris [u, v]
const A = { torres: [[2, -6, 2.4, 5, 1], [2, 6, 2.4, 5, 1]], muros: [[2, 0, 3, 3, 1]], sino: [-4.6, 0, 5], barris: [[-.4, 3.4]] };
const B = { torres: [[3, -7.2, 2.4, 6, 1], [3, 7.2, 2.4, 6, 1]], muros: [[3, 0, 4, 4, 0]], sino: [-3.8, -2.4, 6], barris: [[.6, 1.5], [.6, 3]] };
const C = { torres: [[4, -6, 2.4, 7, 1], [4, 6, 2.4, 5, 0], [-5, 6.4, 2.4, 7, 1]], muros: [[4, 0, 3, 4, 1]], sino: [-4.6, -1.4, 7], barris: [[0, 3.2], [0, -3]] };
const D = { torres: [[4, 0, 3.6, 7, 1], [1, -8, 2.4, 5, 0], [1, 8, 2.4, 5, 0]], muros: [[1, -4.5, 1, 4, 0], [1, 4.5, 1, 4, 0]], sino: [-5.2, 0, 7], barris: [[-1.6, 2.6], [-1.6, -2.6]] };
const E = { torres: [[5, -7.2, 2.4, 7, 1], [5, 7.2, 2.4, 7, 1], [-6, -7.2, 2.4, 6, 1], [-6, 7.2, 2.4, 6, 1]], muros: [[5, 0, 4, 4, 1], [1.6, 0, 3, 3, 0]], sino: [-3.6, 0, 8], barris: [[-.2, 4.2], [-.2, -4.2]] };
const F = { torres: [[6, -5.6, 3.6, 7, 1], [6, 5.6, 3.6, 7, 1], [-5, 7.6, 2.4, 8, 1], [-5, -7.6, 2.4, 8, 1]], muros: [[6.2, 0, 2, 5, 1], [2.2, 0, 4, 4, 0]], sino: [-3.2, 0, 9], barris: [[0, 4.4], [0, -4.4], [4, 0]] };
export const MEU = { torres: [[4, -7.2, 2.4, 5, 1], [4, 7.2, 2.4, 5, 1]], muros: [[4, 0, 4, 3, 1]], sino: [-3.4, 0, 6], barris: [] };

export const BATALHAS = [
  { nome: 'O vau do moinho',     cen: 'vale',  forte: A, vida: .75, erro: 15, tiros: ['pedra'] },
  { nome: 'Torres gêmeas do prado', cen: 'vale', forte: B, vida: .85, erro: 12, tiros: ['pedra'] },
  { nome: 'A colina murada',     cen: 'vale',  forte: C, vida: .95, erro: 10.5, tiros: ['pedra', 'ferro'] },
  { nome: 'Farol partido',       cen: 'costa', forte: B, vida: 1.05, erro: 10, tiros: ['pedra', 'ferro'] },
  { nome: 'O bastião da maré',   cen: 'costa', forte: D, vida: 1.1, erro: 9, tiros: ['pedra', 'barril'] },
  { nome: 'Pôr do sol em brasa', cen: 'costa', forte: E, vida: 1.15, erro: 8.5, tiros: ['pedra', 'barril'] },
  { nome: 'Passo gelado',        cen: 'neve',  forte: C, vida: 1.25, erro: 8, tiros: ['pedra', 'ferro'] },
  { nome: 'A guarda do cume',    cen: 'neve',  forte: D, vida: 1.35, erro: 7, tiros: ['ferro', 'barril'] },
  { nome: 'Inverno de pedra',    cen: 'neve',  forte: F, vida: 1.4, erro: 6.5, tiros: ['pedra', 'trio'] },
  { nome: 'Poeira no horizonte', cen: 'areia', forte: E, vida: 1.5, erro: 6, tiros: ['pedra', 'barril', 'fogo'] },
  { nome: 'Cidadela do sol',     cen: 'areia', forte: F, vida: 1.6, erro: 5.5, tiros: ['ferro', 'barril', 'trio'] },
  { nome: 'A última tempestade', cen: 'chuva', forte: F, vida: 1.75, erro: 5, tiros: ['ferro', 'barril', 'trio', 'fogo'] }
];

// sol = [altura, direção em graus]; cores lineares do céu
export const CENARIOS = {
  vale:  { nome: 'Vale verde', sol: [38, 128], luz: 0xfff0d8, forca: 4.2, alto: [.10, .26, .62], baixo: [.5, .72, 1.0], halo: [1, .82, .55], nuvem: .46, nevoa: .0013, amb: .7, solo: 'grama', tinta: [1.12, 1.0, .78], rocha: [1.05, 1.02, .96], pedra: 0xe6dfd0, telha: 0xffffff, monte: 66, nevada: 50, arvores: 1, capim: 1, agua: 0x1d4a4c, exp: 1.08 },
  costa: { nome: 'Costa dourada', sol: [9, 38], luz: 0xffb070, forca: 4.4, alto: [.13, .2, .46], baixo: [1.0, .56, .3], halo: [1.6, .7, .25], nuvem: .56, nevoa: .0017, amb: .8, solo: 'grama', tinta: [1.15, .92, .62], rocha: [1, .86, .72], pedra: 0xeeddc4, telha: 0xffd9c0, monte: 45, nevada: 999, arvores: .45, capim: 1, agua: 0x15404f, mar: true, exp: .9 },
  neve:  { nome: 'Serra gelada', sol: [24, 205], luz: 0xfff2e2, forca: 3.4, alto: [.16, .33, .62], baixo: [.74, .83, .93], halo: [1, .9, .75], nuvem: .55, nevoa: .0034, amb: .7, solo: 'neve', tinta: [.92, .95, 1], rocha: [.62, .66, .74], pedra: 0xc9ced6, telha: 0x93a0b4, monte: 92, nevada: -50, arvores: 1.2, capim: .08, agua: 0x1b3f55, clima: 'neve', exp: .72 },
  areia: { nome: 'Deserto de ocre', sol: [30, 150], luz: 0xffdfb0, forca: 4.6, alto: [.14, .32, .62], baixo: [.82, .74, .62], halo: [1.0, .75, .45], nuvem: .28, nevoa: .0019, amb: .75, solo: 'areia', tinta: [1, .9, .76], rocha: [1.15, .78, .54], pedra: 0xf0cf9c, telha: 0xffc9a0, monte: 75, nevada: 999, arvores: 0, capim: .12, agua: 0x2c6a62, exp: .72 },
  chuva: { nome: 'Tempestade', sol: [32, 130], luz: 0xb9c8dc, forca: 1.5, alto: [.07, .09, .13], baixo: [.26, .31, .37], halo: [.35, .4, .45], nuvem: .9, nevoa: .0052, amb: .9, solo: 'grama', tinta: [.5, .58, .48], rocha: [.6, .62, .66], pedra: 0xa7a8a8, telha: 0x8b8f9c, monte: 78, nevada: 999, arvores: 1, capim: 1, agua: 0x1a2c33, clima: 'chuva', exp: 1.15 }
};
