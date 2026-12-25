// Lista de jogos do menu. Jogo novo: uma linha aqui, a capa em capas/, o recorte em ferramentas/suite/icones-jogos.py e os arquivos no sw.js.
const CATEGORIAS = [['relaxar', 'Para relaxar'], ['achar', 'Combinar e achar'], ['acao', 'Ação'], ['cartas', 'Cartas'], ['palavras', 'Palavras']];
// c = capa e ícone, u = pasta, n = nome, f = frase curta, d = descrição, k = categoria
const JOGOS = [
  { c: 'nascente', u: 'nascente/index.html', n: 'Nascente', k: 'relaxar', f: 'Gire os canais e leve a água', d: '800 fases em 38 mundos, com boeiros, torneiras e estrela dourada.' },
  { c: 'aetherdrift', u: 'aetherdrift/index.html', n: 'Passeio Contemplativo', k: 'relaxar', f: 'Parapente nos Alpes', d: 'Corra na rampa, decole e voe por um vale com cachoeira, vila, trem e pouso no prado.' },
  { c: 'luz-zen', u: 'luz-zen/index.html', n: 'Luz Zen', k: 'relaxar', f: 'Acenda flores e lanternas', d: 'Do jardim ao santuário: 400 fases e sons que mudam com a luz.' },
  { c: 'zen-ricochet', u: 'zen/index.html?jogo=okay', n: 'Estilingue Zen', k: 'relaxar', f: 'Mire, solte o seixo e relaxe', d: 'Cinco jardins japoneses, 150 fases, 30 desafios e um desafio por dia.' },
  { c: 'ache-me-2d', u: 'ache-me-2d/index.html', n: 'Ache-me', k: 'achar', f: 'Objetos escondidos', d: '207 cenários: fotos, sapos, pontos turísticos do mundo e estilo revista.' },
  { c: 'cozinha-da-le', u: 'cozinha-da-le/index.html', n: 'Cozinha da Le', k: 'achar', f: 'Empilhe os pratos e sirva', d: 'Um balcão cheio de comida e dois cachorros fantasiados.' },
  { c: 'ticos-crown', u: 'ticos-crown/index.html', n: 'Crown & Chaos', k: 'achar', f: 'Desafios do Rei Minhoca', d: '300 desafios em 15 mundos: joias, resgates e baús.' },
  { c: 'pinball-show', u: 'pinball-show/index.html', n: 'Galatic Pinball', k: 'acao', f: 'Fliperama no espaço', d: '6 missões, loopings em planetas, cometa, astronauta e nave.' },
  { c: 'pinball-medieval', u: 'pinball-medieval/index.html', n: 'Medieval Pinball', k: 'acao', f: 'Fliperama no castelo do dragão', d: 'Acorde o dragão, prenda 3 bolas e vença o duelo em 3 rodadas.' },
  { c: 'ponte-zero', u: 'ponte-zero/index.html', n: 'Soldier Survivor', k: 'acao', f: 'Pelotão contra zumbis', d: '50 fases, caminhos surpresa, bombas e gigantes que caem do céu.' },
  { c: 'morro-abaixo', u: 'morro-abaixo/index.html', n: 'Morro Abaixo', k: 'acao', f: 'Derrube as três torres', d: '24 batalhas por turnos, com balões que abrem o tiro e medalhas.' },
  { c: 'tsunami-bc', u: 'tsunami-bc/index.html', n: 'Tsunami em Balneário', k: 'acao', f: 'O mar sumiu. Corra!', d: 'Corra pela avenida e ache o prédio que salva: muda a cada partida.' },
  { c: 'sport-games', u: 'sport-games/index.html', n: 'Sport Games', k: 'acao', f: 'Surf e skate em 3D', d: 'Ondas gigantes e half-pipe na praia.' },
  { c: 'paciencia', u: 'paciencia/index.html', n: 'Paciência', k: 'cartas', f: 'O clássico das cartas', d: 'Do muito fácil ao difícil, no feltro verde.' },
  { c: 'freecell', u: 'freecell/index.html', n: 'FreeCell', k: 'cartas', f: 'Paciência com células livres', d: 'Quatro células livres e muita estratégia.' },
  { c: 'cruzadas', u: 'cruzadas/index.html', n: 'Palavras Cruzadas', k: 'palavras', f: 'Dicas e grades em português', d: 'Partidas rápidas e grades grandes, na caneta e no papel.' },
  { c: 'caca-palavras', u: 'caca-palavras/index.html', n: 'Caça-Palavras', k: 'palavras', f: 'Letras de madeira em 3D', d: '10 fases por tema.' },
];
