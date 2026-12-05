'use strict';
// Níveis do modo Joias (match-3). Mapa: . normal  # buraco  i gelo  I gelo duplo  c caixa  C caixa reforçada
// v cofre (3 batidas)  k joia acorrentada  K acorrentada sobre gelo  L cadeado  P cadeado reforçado (2 batidas).
// resgate: { perigo: 'espinhos' | 'teto' | 'agua', material: 'pedras' | 'bolas' | 'cubos', reserva: linhas de entulho no depósito }
// = nível de Resgate: a sala do rei fica em cima; E = canal de entulho (colunas da direita, contínuo a partir do topo). Objetivo sem "n" = conta tudo do mapa.
// modo: 'arremesso' = Modo 3 (canhão e física): plataformas {x,y(topo),z,w,d,mov:[amplitude,velocidade]}, pilhas de
// linhas (de baixo para cima) com [peça, deslocamento x]; peças: lata, pedra, cristal, barril; bolas: bola, fogo, bomba.
// (Pintura saiu do jogo em 27/11/2026: difícil de entender. O código continua em pintura.js.)
// modo: 'pintura' = Modo 4: forma = relevo (dígito = altura, . vazio, N pedra, T solvente, R arco-íris), inicio [linha, coluna],
// cores, semente (cores sorteadas fixas), folga (jogadas além do resolvedor guloso).
// Cores: 0 rubi, 1 safira, 2 esmeralda, 3 topázio, 4 ametista, 5 coral.
// Ordem do mapa (Etapa 6): modos virais intercalados com Joias/Resgate/Arremesso; o 4º nível de cada modo novo é o desafio.
// modo: 'portoes' (Portões Reais): reserva = súditos que o jogador pode soltar; trilha = portões {z, g:[esquerda, direita]} (x2 x3 multiplicam, +N reforço, -N come N soldados) e muralhas {z, muro: vida}; chefe {z, hp, golpe}.
// modo: 'buraco' (Buraco do Mago): tempo em segundos; itens = [tipo, quantidade] (moeda, espada, barril, bau, estatua, torre, relogio = +4 s); semente fixa para o espalhamento; chefe {hp}.
// modo: 'pino' (Puxe o Pino): mapa em texto (ver nucleo-pino.js); meta = ouro que o Rei precisa juntar (padrão: todo); otimo = menor número de pinos (3 estrelas; +1 = 2 estrelas).
// modo: 'torre' (Torre Esmagadora): aneis = andares; vidas = corações; buracos [min,max] casas vazias por anel (de 12); armadilhas = chance de peça preta; armTam = tamanho máximo da faixa preta.
// modo: 'saida' (Saída Real): n = lado do pátio; veic = [tipo, x, y, casas, eixo 'h'|'v', direção +1|-1] (a carruagem 'real' tem de sair); otimo = toques mínimos; toques = limite. Pátios feitos por gera-saida.mjs.
const NIVEIS = [
  { jogadas: 22, cores: 5, metas: [{ t: 'cor', cor: 0, n: 15 }, { t: 'cor', cor: 1, n: 15 }], dica: 'Arraste uma joia para o lado e junte 3 iguais!',
    mapa: ['........', '........', '........', '........', '........', '........', '........', '........'] },
  { jogadas: 25, cores: 5, metas: [{ t: 'gelo' }], dica: 'Faça jogadas em cima do gelo para quebrá-lo.',
    mapa: ['........', '........', '..iiii..', '.iiiiii.', '.iiiiii.', '..iiii..', '........', '........'] },
  { jogadas: 22, cores: 5, metas: [{ t: 'caixa' }], dica: 'Junte joias ao lado das caixas para quebrá-las.',
    mapa: ['........', '........', '........', 'cc....cc', 'cc....cc', '..cccc..', '........', '........'] },
  { resgate: { perigo: 'espinhos', material: 'pedras', reserva: 1 }, jogadas: 23, cores: 5, metas: [{ t: 'entulho' }],
    mapa: ['....EEEE', '.....EE.', '........', '........', '........', '........', '........', '........'] },
  { modo: 'portoes', reserva: 10, dica: 'Toque rápido e arraste: a tropa vai atrás do dedo. Passe pelos portões azuis!',
    trilha: [{ z: -7, g: ['x2', '-4'] }, { z: -17, g: ['-4', 'x3'] }], chefe: { z: -26, hp: 20 } },
  { jogadas: 23, cores: 5, metas: [{ t: 'corrente' }, { t: 'cor', cor: 2, n: 18 }], dica: 'Joias acorrentadas não se mexem: use-as numa combinação para soltar.',
    mapa: ['........', '.k....k.', '..k..k..', '...kk...', '...kk...', '..k..k..', '.k....k.', '........'] },
  { modo: 'arremesso', bolas: ['bola', 'bola', 'bola', 'bola', 'bola'], dica: 'Mire na base da pirâmide para derrubar tudo!',
    plataformas: [{ x: 0, y: 1.9, z: -7.5, w: 2.2, d: .9 }],
    pilhas: [{ p: 0, linhas: [[['lata', -.56], ['lata', 0], ['lata', .56]], [['lata', -.28], ['lata', .28]], [['lata', 0]]] }] },
  { modo: 'buraco', tempo: 22, semente: 11, dica: 'Arraste o portal e engula as moedas e espadas. Ele cresce a cada coisa engolida!',
    itens: [['moeda', 26], ['espada', 8]], chefe: { hp: 22 } },
  { jogadas: 26, cores: 5, metas: [{ t: 'gelo' }], dica: 'Gelo duplo precisa de duas batidas.',
    mapa: ['#......#', '........', '..IIII..', '..I##I..', '..I##I..', '..IIII..', '........', '#......#'] },
  { jogadas: 27, cores: 5, metas: [{ t: 'cofre' }], dica: 'Cofres aguentam 3 batidas. Foguetes e dinamites ajudam muito!',
    mapa: ['........', '........', '.v....v.', '........', '...vv...', '........', '.v....v.', '........'] },
  { modo: 'pino', otimo: 1, dica: 'Toque no pino dourado para puxar: o ouro cai até o Rei. Cuidado com o pino da lava!',
    mapa: ['############', '#GGGGG#LLLL#', '#GGGGG#LLLL#', '#11111#2222#', '#.....#....#', '#.....#....#', '#..........#', '#....K.....#', '#....K.....#', '############'] },
  { resgate: { perigo: 'teto', material: 'bolas', reserva: 2 }, jogadas: 25, cores: 5, metas: [{ t: 'entulho' }],
    mapa: ['....EEEE', '....EEEE', '....EEEE', '.....EE.', '........', '........', '........', '........'] },
  { jogadas: 30, cores: 5, metas: [{ t: 'caixa' }, { t: 'gelo' }], dica: 'Abra caminho pela muralha para chegar ao gelo.',
    mapa: ['........', '........', '........', 'CCC..CCC', 'iiiiiiii', 'iiiiiiii', 'iiiiiiii', 'iiiiiiii'] },
  { modo: 'saida', n: 5, otimo: 5, toques: 8, dica: 'Toque num veículo para ele sair. Libere a carruagem do Rei!',
    veic: [['real', 0, 1, 2, 'h', 1], ['carroca', 2, 1, 3, 'v', 1], ['dragao', 2, 0, 3, 'h', 1], ['carroca', 0, 2, 2, 'v', -1], ['cavalo', 3, 3, 2, 'v', 1], ['cavalo', 4, 1, 2, 'v', -1], ['dragao', 0, 4, 3, 'h', -1]] },
  { modo: 'arremesso', bolas: ['bola', 'bola', 'bola', 'fogo', 'bola', 'bola'], dica: 'A bola de fogo quebra cristais em qualquer toque!',
    plataformas: [{ x: -1.8, y: 1.7, z: -7.2, w: 1.7, d: .9 }, { x: 1.9, y: 2.3, z: -8.6, w: 2.1, d: .9 }],
    pilhas: [{ p: 0, linhas: [[['pedra', -.38], ['pedra', .38]], [['lata', -.3], ['lata', .3]], [['lata', 0]]] },
      { p: 1, linhas: [[['lata', -.56], ['lata', 0], ['lata', .56]], [['cristal', -.28], ['cristal', .28]]] }] },
  { modo: 'torre', aneis: 10, vidas: 3, semente: 5, buracos: [3, 4], armadilhas: 0, dica: 'Arraste para girar a torre. Segure o dedo para a bola esmagar as cores!' },
  { jogadas: 28, cores: 6, metas: [{ t: 'corrente' }, { t: 'caixa' }], dica: 'Seis cores agora: combos ficam mais raros. Pense antes!',
    mapa: ['........', '.k....k.', '..k..k..', '...cc...', '...cc...', '..k..k..', '.k....k.', '........'] },
  { modo: 'portoes', reserva: 12, dica: 'O portão verde dá reforços. Muralhas seguram a ponte: derrube!',
    trilha: [{ z: -7, g: ['+8', 'x2'] }, { z: -16, g: ['-6', 'x2'] }, { z: -23, muro: 8 }], chefe: { z: -31, hp: 26 } },
  { resgate: { perigo: 'agua', material: 'cubos', reserva: 2 }, jogadas: 24, cores: 5, metas: [{ t: 'entulho' }],
    mapa: ['....EEEE', '....EEEE', '....EEE.', '....EE..', '....E...', '........', '........', '........'] },
  { modo: 'buraco', tempo: 24, semente: 23, dica: 'Pegue a ampulheta azul: ela dá mais tempo. Barris cabem desde o começo!',
    itens: [['moeda', 22], ['espada', 8], ['barril', 6], ['relogio', 1]], chefe: { hp: 44 } },
  { jogadas: 30, cores: 5, metas: [{ t: 'cofre' }, { t: 'caixa' }, { t: 'gelo' }],
    mapa: ['........', '..v..v..', '........', 'CC.ii.CC', 'CC.ii.CC', '........', '..v..v..', 'iiiiiiii'] },
  { modo: 'pino', otimo: 2, dica: 'Nem todo pino é amigo: a lava e o monstro machucam o Rei. Puxe só o que traz ouro!',
    mapa: ['#############', '#WWW#LLL#WWW#', '#WWW#LLL#WWW#', '#111#333#555#', '#GGG#MMM#GGG#', '#GGG#MMM#GGG#', '#222#444#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { modo: 'arremesso', bolas: ['bola', 'bomba', 'bola', 'bola', 'fogo'], dica: 'Acerte o barril vermelho: ele explode e leva tudo junto!',
    plataformas: [{ x: 0, y: 2.1, z: -8.4, w: 2.6, d: .95, mov: [1.2, .7] }, { x: -2.4, y: 1.5, z: -6.8, w: 1.3, d: .9 }],
    pilhas: [{ p: 0, linhas: [[['lata', -.9], ['barril', 0], ['lata', .9]], [['lata', -.45], ['lata', .45]], [['cristal', 0]]] },
      { p: 1, linhas: [[['lata', -.28], ['lata', .28]], [['lata', 0]]] }] },
  { modo: 'saida', n: 6, otimo: 7, toques: 10, dica: 'Quem está na frente fica vermelho: tire ele primeiro!',
    veic: [['real', 1, 4, 2, 'h', 1], ['carroca', 2, 0, 2, 'h', 1], ['dragao', 5, 2, 3, 'v', 1], ['carroca', 0, 1, 3, 'v', 1], ['cavalo', 4, 1, 2, 'h', 1], ['carroca', 3, 3, 2, 'v', -1], ['cavalo', 3, 5, 2, 'h', 1], ['carroca', 0, 5, 2, 'h', -1], ['cavalo', 3, 2, 2, 'h', -1]] },
  { modo: 'torre', aneis: 14, vidas: 3, semente: 9, buracos: [2, 3], armadilhas: .3, armTam: 2, dica: 'Peça preta com espinhos machuca! Solte o dedo antes de cair nela.' },
  { jogadas: 32, cores: 5, metas: [{ t: 'gelo' }, { t: 'cofre' }, { t: 'corrente' }], dica: 'Desafio do castelo! Guarde os especiais para o centro.',
    mapa: ['#......#', '.IIIIII.', '.I.kk.I.', '.IkvvkI.', '.IkvvkI.', '.I.kk.I.', '.IIIIII.', '#......#'] },
  { modo: 'portoes', reserva: 14, dica: 'Cuidado: o chefe bate com a clava e derruba quem estiver perto!',
    trilha: [{ z: -7, g: ['x2', '+10'] }, { z: -16, g: ['x3', '-8'] }, { z: -25, g: ['-8', 'x2'] }], chefe: { z: -34, hp: 42, golpe: true } },
  { modo: 'buraco', tempo: 26, semente: 37, dica: 'Baús e estátuas só cabem quando o portal estiver maior. Cresça primeiro!',
    itens: [['moeda', 18], ['espada', 8], ['barril', 6], ['bau', 4], ['estatua', 2], ['relogio', 1]], chefe: { hp: 66 } },
  { modo: 'pino', otimo: 3, dica: 'A ordem importa! Pense no que cai primeiro e onde vai parar.',
    mapa: ['#############', '#GGG#WWW#WWW#', '#GGG#WWW#WWW#', '#111#333#555#', '#MMM#WWW#GGG#', '#MMM#WWW#GGG#', '#222#444#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { resgate: { perigo: 'espinhos', material: 'pedras', reserva: 2 }, jogadas: 29, cores: 5, metas: [{ t: 'entulho' }],
    mapa: ['....EEEE', '....EEEE', '.....EE.', '.....EE.', '.....EE.', '.....EE.', 'cc......', 'cc......'] },
  { modo: 'saida', n: 6, otimo: 9, toques: 11, dica: 'Nem todo veículo precisa sair. Pense na cadeia de bloqueios!',
    veic: [['real', 0, 4, 2, 'h', 1], ['cavalo', 0, 1, 2, 'h', 1], ['cavalo', 2, 2, 2, 'h', 1], ['cavalo', 2, 4, 2, 'v', -1], ['cavalo', 3, 0, 2, 'v', -1], ['dragao', 0, 0, 3, 'h', 1], ['cavalo', 4, 4, 2, 'v', -1], ['carroca', 5, 3, 3, 'v', -1], ['cavalo', 0, 2, 2, 'h', -1], ['carroca', 4, 0, 3, 'v', -1], ['dragao', 0, 3, 3, 'h', 1]] },
  { modo: 'torre', aneis: 18, vidas: 3, semente: 13, buracos: [2, 3], armadilhas: .5, armTam: 3, dica: 'Passe 3 anéis seguidos sem quicar e a bola vira fogo: ela quebra até o preto!' },
  { modo: 'arremesso', bolas: ['bola', 'bola', 'fogo', 'bola', 'bomba', 'bola', 'fogo'], dica: 'Desafio! A plataforma do meio não para quieta.',
    plataformas: [{ x: -2.3, y: 1.6, z: -7, w: 1.7, d: 1.5 }, { x: 0, y: 2.5, z: -9.2, w: 2.1, d: .95, mov: [1.1, .85] }, { x: 2.3, y: 1.9, z: -7.6, w: 2.1, d: .9 }],
    pilhas: [{ p: 0, z: .35, linhas: [[['pedra', -.38], ['pedra', .38]]] }, { p: 0, z: -.35, linhas: [[['cristal', -.3], ['cristal', .3]], [['cristal', 0]]] },
      { p: 1, linhas: [[['barril', -.5], ['barril', .5]], [['lata', -.55], ['lata', 0], ['lata', .55]]] },
      { p: 2, linhas: [[['lata', -.56], ['lata', 0], ['lata', .56]], [['lata', -.28], ['lata', .28]], [['lata', 0]]] }] },
  { modo: 'portoes', reserva: 16, dica: 'Desafio do castelo! Escolha bem o caminho.',
    trilha: [{ z: -7, g: ['x2', 'x2'] }, { z: -16, g: ['-6', 'x3'] }, { z: -23, muro: 12 }, { z: -31, g: ['x2', '-8'] }], chefe: { z: -39, hp: 58, golpe: true } },
  { modo: 'buraco', tempo: 28, semente: 41, dica: 'Engula uma torre inteira! Mas só depois de crescer bastante.',
    itens: [['moeda', 18], ['espada', 8], ['barril', 8], ['bau', 5], ['estatua', 3], ['torre', 3], ['relogio', 2]], chefe: { hp: 105 } },
  { modo: 'pino', otimo: 2, dica: 'Desafio do castelo! A lava está de olho no Rei: nada de puxar o pino errado.',
    mapa: ['#############', '#GGG#WWW#LLL#', '#GGG#WWW#LLL#', '#111#333#555#', '#MMM#WWW#LLL#', '#MMM#WWW#LLL#', '#222#444#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { modo: 'saida', n: 7, otimo: 11, toques: 13, dica: 'Desafio do castelo! Gaste poucos toques para ganhar as 3 estrelas.',
    veic: [['real', 0, 4, 2, 'h', 1], ['carroca', 2, 3, 3, 'v', -1], ['carroca', 0, 0, 2, 'v', -1], ['dragao', 3, 1, 3, 'v', 1], ['carroca', 1, 0, 2, 'h', 1], ['dragao', 5, 0, 3, 'v', 1], ['carroca', 4, 5, 2, 'h', 1], ['dragao', 6, 2, 3, 'v', -1], ['carroca', 5, 3, 2, 'v', 1], ['dragao', 0, 2, 3, 'h', 1], ['cavalo', 6, 5, 2, 'v', 1], ['carroca', 3, 6, 2, 'h', 1], ['carroca', 0, 3, 2, 'h', -1], ['carroca', 0, 6, 2, 'h', 1]] },
  { modo: 'torre', aneis: 24, vidas: 3, semente: 17, buracos: [1, 2], armadilhas: .6, armTam: 3, dica: 'Desafio da torre! Mire nos buracos e esmague com cuidado.' },
];

// Salvamento v3 -> v4: os níveis dos modos virais foram intercalados; estas funções dizem para onde foi cada nível antigo
// (1-18) e cada baú (que fica depois de um nível). Assim estrelas, baús e progresso de quem já jogava não se perdem.
const NOVO_N = [1, 2, 3, 4, 6, 7, 9, 10, 12, 13, 15, 17, 19, 21, 23, 26, 30, 33];
const RENUMERAR_V4 = n => NOVO_N[Math.min(Math.max(Math.floor(n) || 1, 1), 18) - 1], RENUMERAR_V4_BAU = RENUMERAR_V4;
