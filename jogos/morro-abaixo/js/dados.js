// Batalhas, munições, castelos e cenários do Morro Abaixo.
export const L = 2000, H = 900, AGUA = 850, CEL = 20, GRAV = 420;
export const MUNICOES = {
  pedra:  { nome: 'Pedra',   dica: 'Nunca acaba. Boa para rachar parede.', base: Infinity, desde: 1, raio: 9 },
  bomba:  { nome: 'Pólvora', dica: 'Explosão grande: abre um buraco no morro.', base: 2, desde: 1, raio: 10 },
  broca:  { nome: 'Broca',   dica: 'Fura o morro por dentro e explode do outro lado.', base: 2, desde: 2, raio: 8 },
  trio:   { nome: 'Trinca',  dica: 'Toque durante o voo para abrir em três.', base: 2, desde: 4, raio: 9 },
  piche:  { nome: 'Piche',   dica: 'Espalha fogo, que queima madeira e guardas.', base: 2, desde: 6, raio: 9 }
};
// # pedra · s seteira · = madeira · < r > telhado · m ameia · b barril · f vão aberto · g/G guarda
const A = ['..........<>.', '.........<rr>', '.........#gf#', 'mG.m.....====', '====m.G.m####', '#s##=====#s##', '#############', '#s####s###bf#', '#############'];
const B = ['.<>.........<>.', '<rr>.......<rr>', '#gf#.......#fg#', '====.......====', '####m..G..m####', '#s##=======##s#', '###############', '#s####fbbf###s#', '###############'];
const D = ['......<>........', '.....<rr>.......', '.....#gf#.......', '.....====.......', 'm.Gm.#s##.m.G..m', '====m####m======', '#s##=####=##s###', '################', '#fb##########bf#', '################'];
const E = ['........<>........', '.......<rr>.......', '.<>....#gf#....<>.', '<rr>...====...<rr>', '#fg#...#s##...#gf#', '====m..####..m====', '#s##===##s#===##s#', '##################', '#s##fbf####fbf##s#', '##################'];
export const MEU = B;
// pico = altura do morro · largo = largura · lago = água dos dois lados · erro = pontaria do rival (menor é melhor)
export const BATALHAS = [
  { nome: 'O morro do vizinho', cen: 'vale',  forte: A, pico: 280, largo: 140, vento: 0,  vida: .8,  erro: .1 },
  { nome: 'Duas corcovas',      cen: 'vale',  forte: B, pico: 300, largo: 130, duplo: 1, vento: 0, vida: .85, erro: .1 },
  { nome: 'Vento de cima',      cen: 'vale',  forte: D, pico: 290, largo: 150, vento: 25, vida: 1,   erro: .075 },
  { nome: 'A ilha do meio',     cen: 'costa', forte: A, pico: 260, largo: 140, lago: 1, vento: 30, vida: 1, erro: .065 },
  { nome: 'Farol sem luz',      cen: 'costa', forte: D, pico: 330, largo: 150, lago: 1, vento: 35, vida: 1.1, erro: .06 },
  { nome: 'Poente em brasa',    cen: 'costa', forte: E, pico: 310, largo: 170, lago: 1, duplo: 1, vento: 40, vida: 1.1, erro: .055 },
  { nome: 'Dente de gelo',      cen: 'neve',  forte: B, pico: 400, largo: 120, vento: 40, vida: 1.2, erro: .05 },
  { nome: 'A nevasca',          cen: 'neve',  forte: D, pico: 380, largo: 160, duplo: 1, vento: 55, vida: 1.25, erro: .045 },
  { nome: 'O cume branco',      cen: 'neve',  forte: E, pico: 450, largo: 150, vento: 45, vida: 1.3, erro: .04 },
  { nome: 'Mesa de barro',      cen: 'areia', forte: D, pico: 340, largo: 210, mesa: 1, vento: 45, vida: 1.35, erro: .037 },
  { nome: 'Cânion partido',     cen: 'areia', forte: E, pico: 390, largo: 150, duplo: 1, vento: 50, vida: 1.4, erro: .033 },
  { nome: 'Noite de trovão',    cen: 'chuva', forte: E, pico: 440, largo: 170, lago: 1, vento: 65, vida: 1.5, erro: .03 }
];
export const CENARIOS = {
  vale:  { nome: 'Vale verde',    alto: [70, 122, 178], baixo: [205, 224, 232], sol: [.74, .2], halo: [255, 240, 205], longe: [128, 148, 168], perto: [82, 108, 84], rocha: [148, 138, 122], terra: [104, 76, 50], capa: [92, 124, 48], agua: [36, 82, 92], luz: 1, pinho: 1 },
  costa: { nome: 'Costa dourada', alto: [66, 80, 124], baixo: [250, 186, 128], sol: [.7, .5], halo: [255, 196, 110], longe: [146, 118, 132], perto: [96, 84, 78], rocha: [164, 132, 106], terra: [112, 74, 48], capa: [128, 122, 50], agua: [54, 74, 96], luz: .96, pinho: .5 },
  neve:  { nome: 'Serra gelada',  alto: [98, 134, 172], baixo: [226, 234, 240], sol: [.3, .3], halo: [255, 250, 236], longe: [172, 190, 208], perto: [120, 140, 158], rocha: [120, 126, 136], terra: [92, 88, 88], capa: [234, 240, 247], agua: [44, 78, 104], luz: 1, pinho: 1, neve: 1, clima: 'neve' },
  areia: { nome: 'Deserto de ocre', alto: [92, 142, 178], baixo: [243, 220, 180], sol: [.6, .18], halo: [255, 236, 190], longe: [204, 164, 130], perto: [178, 124, 84], rocha: [190, 122, 78], terra: [170, 112, 68], capa: [214, 170, 110], agua: [62, 104, 100], luz: 1.02, pinho: 0, estrato: 1 },
  chuva: { nome: 'Tempestade',    alto: [34, 42, 54], baixo: [112, 124, 134], sol: [.5, .1], halo: [130, 142, 156], longe: [74, 86, 98], perto: [48, 58, 60], rocha: [102, 102, 104], terra: [70, 56, 44], capa: [62, 82, 46], agua: [28, 44, 54], luz: .8, pinho: 1, clima: 'chuva' }
};
