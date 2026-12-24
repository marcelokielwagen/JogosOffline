// Batalhas, munições, fortalezas e cenários do Morro Abaixo.
export const L = 2400, H = 1080, AGUA = 1030, MX = 1200, PLANO = 820, CEL = 20,   // MX = centro do morro, PLANO = altura do chão das bases
  GRAV = 420, MEIO = 18;   // MEIO = altura do centro de um canhão acima da base dele
export const BALOES = {
  x2:     { nome: 'Dobrou!',        cor: '#7fe9ff', c0: '#4fd4f2', c1: '#0c6e92', letra: '×2' },
  x3:     { nome: 'Triplicou!',     cor: '#e3b3ff', c0: '#c17cf0', c1: '#5b2191', letra: '×3' },
  forca:  { nome: 'Superforça!',    cor: '#ffc08a', c0: '#ff7d3c', c1: '#a1270c', letra: '!!' },
  cura:   { nome: 'Curativo!',      cor: '#a9f5ac', c0: '#62cf6c', c1: '#1d6e30', letra: '+' },
  vento:  { nome: 'Vendaval no próximo tiro dele!', cor: '#f3f6f8', c0: '#e4ecf0', c1: '#7f929c', letra: '≈' },
  escudo: { nome: 'Escudo!',        cor: '#ffe69a', c0: '#f6c945', c1: '#97660b', letra: '◆' }
};
export const MUNICOES = {
  pedra:  { nome: 'Obus',   dica: 'Nunca acaba. Bom para rachar concreto.', base: Infinity, desde: 1, raio: 7 },
  bomba:  { nome: 'Míssil', dica: 'Explosão grande: abre um buraco no morro.', base: 2, desde: 1, raio: 9 },
  broca:  { nome: 'Broca',  dica: 'Fura o morro por dentro e explode do outro lado.', base: 2, desde: 2, raio: 8 },
  trio:   { nome: 'Trinca', dica: 'Toque durante o voo para abrir em três.', base: 2, desde: 4, raio: 9 },
  piche:  { nome: 'Napalm', dica: 'Espalha fogo, que queima aço, vidro e torres.', base: 2, desde: 6, raio: 9 },
  // estas só aparecem nas caixas que caem de paraquedas ou como prêmio de tiro certeiro
  quica:  { nome: 'Quica',  dica: 'Granada que pula pelo chão e entra nos buracos.', base: 0, desde: 1, raio: 8, especial: 1 },
  guiado: { nome: 'Guiado', dica: 'Passou do ponto mais alto, procura sozinho uma torre.', base: 0, desde: 1, raio: 8, especial: 1 },
  aereo:  { nome: 'Aéreo',  dica: 'Marque o lugar: um avião solta cinco bombas ali.', base: 0, desde: 1, raio: 7, especial: 1 },
  robo:   { nome: 'Robô',   dica: 'Cai, anda sozinho e explode. Toque para explodir antes.', base: 0, desde: 1, raio: 9, especial: 1 }
};
// # concreto · s fresta · = convés de aço · w vidro · m barreira · b tambor · f vão aberto · h escada de mão
// T torre de tiro (fica na emenda entre esta coluna e a próxima, contando de trás para a frente): 3 por lado, quem perde as três perde a batalha
const A = ['.........T..', '........====', '........#ff#', '.T......=h==', '====.T..fh##', '#ff#====#h##', '##h######h##', '#fhf##bffhf#', '############'];
const B = ['.T..........T..', '====.......====', '#ff#.......#ff#', '==h=.......=h==', '##hf..T....fh##', '#wh#=======#h##', '#fhf#fbbf#ffhf#', '###############', '###############'];
const D = ['..........T.....', '.........====...', '.........#ff#...', '..T......=h==...', '.====.T..fh##...', '.#ff#=====h=====', '###h######h#####', '#ffhf##bffhff#b#', '################', '################'];
const E = ['........T.........', '.......====.......', '.......#ff#.......', '.T.....=h==....T..', '====...#h##...====', '#ff#...#h##...#ff#', '=h======h=======h=', '#h######h#######h#', '#hfff#bfhfb#ffffh#', '##################', '##################'];
const F = ['..T...........T...', '.====...T....====.', '.#ff#=====h==#ff#.', '##h#######h####h##', '#fhfff#bffhff#fhf#', '##################', '##################'];
const G = ['..........T...', '.........====.', '.........#ff#.', '.........=h==.', '.T.......#h##.', '====.....#ff#.', '#ff#.T...=h==.', '==h=======h===', '#fhf#bff##hff#', '##############', '##############'];
export const MEU = B;
// pico = altura do morro · largo = largura · lago = água dos dois lados · erro = pontaria do rival (menor é melhor) · ilhas = pedras no ar [x, y, meia largura, altura]
export const BATALHAS = [
  { nome: 'O morro do vizinho', cen: 'vale',  forte: A, pico: 340, largo: 140, vento: 14,  vida: .8,  erro: .1 },
  { nome: 'Duas corcovas',      cen: 'vale',  forte: B, pico: 340, largo: 130, duplo: 1, vento: 22, vida: .85, erro: .1 },
  { nome: 'Vento de cima',      cen: 'vale',  forte: D, pico: 340, largo: 150, vento: 32, vida: 1,   erro: .075 },
  { nome: 'A ilha do meio',     cen: 'costa', forte: A, pico: 340, largo: 140, lago: 1, vento: 36, vida: 1, erro: .065 },
  { nome: 'Farol sem luz',      cen: 'costa', forte: D, pico: 350, largo: 150, lago: 1, vento: 40, vida: 1.1, erro: .06 },
  { nome: 'Poente em brasa',    cen: 'costa', forte: E, pico: 350, largo: 170, lago: 1, duplo: 1, vento: 44, vida: 1.1, erro: .055 },
  { nome: 'Dente de gelo',      cen: 'neve',  forte: B, pico: 400, largo: 120, vento: 46, vida: 1.2, erro: .062 },
  { nome: 'A nevasca',          cen: 'neve',  forte: D, pico: 380, largo: 160, duplo: 1, vento: 58, vida: 1.25, erro: .056 },
  { nome: 'O cume branco',      cen: 'neve',  forte: E, pico: 450, largo: 150, vento: 52, vida: 1.3, erro: .050 },
  { nome: 'Mesa de barro',      cen: 'areia', forte: D, pico: 340, largo: 210, mesa: 1, vento: 52, vida: 1.35, erro: .046 },
  { nome: 'Cânion partido',     cen: 'areia', forte: E, pico: 390, largo: 150, duplo: 1, vento: 56, vida: 1.4, erro: .041 },
  { nome: 'Noite de trovão',    cen: 'chuva', forte: E, pico: 440, largo: 170, lago: 1, vento: 66, vida: 1.35, erro: .05 },
  { nome: 'Luzes da avenida',   cen: 'cidade', forte: F, pico: 330, largo: 150, vento: 40, vida: 1.15, erro: .061 },
  { nome: 'Pedra no céu',       cen: 'cidade', forte: G, pico: 240, largo: 150, ilhas: [[1000, 190, 95, 70]], vento: 44, vida: 1.20, erro: .057 },
  { nome: 'Dois terraços',      cen: 'cidade', forte: E, pico: 300, largo: 190, mesa: 1, ilhas: [[880, 130, 60, 46], [1130, 170, 60, 50]], vento: 48, vida: 1.25, erro: .054 },
  { nome: 'Apagão',             cen: 'cidade', forte: F, pico: 420, largo: 140, duplo: 1, vento: 60, vida: 1.30, erro: .049 },
  { nome: 'Rio de lava',        cen: 'vulcao', forte: D, pico: 340, largo: 140, lago: 1, vento: 44, vida: 1.25, erro: .054 },
  { nome: 'Boca de fogo',       cen: 'vulcao', forte: G, pico: 410, largo: 150, duplo: 1, lago: 1, vento: 50, vida: 1.30, erro: .050 },
  { nome: 'Cinzas no vento',    cen: 'vulcao', forte: F, pico: 300, largo: 150, lago: 1, ilhas: [[1000, 170, 110, 60]], vento: 58, vida: 1.2, erro: .07 },
  { nome: 'Agulha negra',       cen: 'vulcao', forte: E, pico: 490, largo: 110, lago: 1, vento: 56, vida: 1.35, erro: .043 },
  { nome: 'Pouso suave',        cen: 'lua',    forte: A, pico: 300, largo: 170, grav: .55, vento: 14, vida: 1.35, erro: .049 },
  { nome: 'Crateras gêmeas',    cen: 'lua',    forte: G, pico: 340, largo: 150, duplo: 1, grav: .55, vento: 18, vida: 1.35, erro: .046 },
  { nome: 'Pedras flutuantes',  cen: 'lua',    forte: D, pico: 200, largo: 160, grav: .55, ilhas: [[840, 230, 65, 52], [1000, 130, 75, 60], [1170, 240, 65, 52]], vento: 22, vida: 1.40, erro: .043 },
  { nome: 'Última base',        cen: 'lua',    forte: E, pico: 395, largo: 165, grav: .55, ilhas: [[1000, 105, 70, 46]], vento: 24, vida: 1.25, erro: .058 }
];
// morro maior: 20% na primeira batalha até 45% na última (pico, largura e pedras no ar crescem juntos)
BATALHAS.forEach((b, i) => { b.meta = i < 12 ? 6 : 5; const k = 1.2 + .25 * i / 23; b.pico = Math.min(700, b.pico * k); b.largo *= k; if (b.ilhas) b.ilhas = b.ilhas.map(([x, y, a, h]) => [MX + (x - 1000) * k, Math.max(70, PLANO - (640 - y) * k), a * k, h * k]); });
export const CENARIOS = {
  vale:  { nome: 'Vale verde',    alto: [70, 122, 178], baixo: [205, 224, 232], sol: [.74, .2], halo: [255, 240, 205], longe: [128, 148, 168], perto: [82, 108, 84], rocha: [148, 138, 122], terra: [104, 76, 50], capa: [92, 124, 48], agua: [36, 82, 92], luz: 1, pinho: 1 },
  costa: { nome: 'Costa dourada', alto: [66, 80, 124], baixo: [250, 186, 128], sol: [.7, .5], halo: [255, 196, 110], longe: [146, 118, 132], perto: [96, 84, 78], rocha: [164, 132, 106], terra: [112, 74, 48], capa: [128, 122, 50], agua: [54, 74, 96], luz: .96, pinho: .5 },
  neve:  { nome: 'Serra gelada',  alto: [98, 134, 172], baixo: [226, 234, 240], sol: [.3, .3], halo: [255, 250, 236], longe: [172, 190, 208], perto: [120, 140, 158], rocha: [120, 126, 136], terra: [92, 88, 88], capa: [234, 240, 247], agua: [44, 78, 104], luz: 1, pinho: 1, neve: 1, clima: 'neve' },
  areia: { nome: 'Deserto de ocre', alto: [92, 142, 178], baixo: [243, 220, 180], sol: [.6, .18], halo: [255, 236, 190], longe: [204, 164, 130], perto: [178, 124, 84], rocha: [190, 122, 78], terra: [170, 112, 68], capa: [214, 170, 110], agua: [62, 104, 100], luz: 1.02, pinho: 0, estrato: 1 },
  chuva: { nome: 'Tempestade',    alto: [34, 42, 54], baixo: [112, 124, 134], sol: [.5, .1], halo: [130, 142, 156], longe: [74, 86, 98], perto: [48, 58, 60], rocha: [102, 102, 104], terra: [70, 56, 44], capa: [62, 82, 46], agua: [28, 44, 54], luz: .8, pinho: 1, clima: 'chuva' },
  cidade: { nome: 'Metrópole à noite', alto: [16, 22, 44], baixo: [92, 74, 110], sol: [.3, .16], halo: [210, 214, 236], longe: [62, 60, 92], perto: [36, 42, 60], rocha: [112, 114, 124], terra: [66, 60, 62], capa: [58, 92, 66], agua: [26, 40, 66], luz: .92, pinho: .4, noite: 1 },
  vulcao: { nome: 'Vulcão',        alto: [52, 28, 34], baixo: [214, 104, 58], sol: [.5, .42], halo: [255, 150, 70], longe: [104, 56, 54], perto: [62, 40, 42], rocha: [88, 76, 76], terra: [70, 44, 38], capa: [54, 46, 46], agua: [232, 84, 20], luz: 1, pinho: 0, estrato: 1, noite: 1, lava: 1 },
  lua:    { nome: 'Lua',           alto: [5, 7, 14], baixo: [26, 30, 44], sol: [.76, .22], halo: [70, 120, 190], longe: [84, 88, 98], perto: [112, 114, 120], rocha: [142, 143, 148], terra: [116, 117, 122], capa: [172, 173, 178], agua: [70, 72, 80], luz: 1, pinho: 0, estrato: 1, noite: 1, lua: 1 }
};
