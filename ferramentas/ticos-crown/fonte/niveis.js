'use strict';
// Níveis do modo Joias (match-3). Mapa: . normal  # buraco  i gelo  I gelo duplo  c caixa  C caixa reforçada
// v cofre (3 batidas)  k joia acorrentada  K acorrentada sobre gelo  L cadeado  P cadeado reforçado (2 batidas).
// resgate: { perigo: 'espinhos' | 'teto' | 'agua', material: 'pedras' | 'bolas' | 'cubos', reserva: linhas de entulho no depósito }
// = nível de Resgate: a sala do rei fica em cima; E = canal de entulho (colunas da direita, contínuo a partir do topo). Objetivo sem "n" = conta tudo do mapa.
// (Pintura saiu do jogo em 27/11/2026: difícil de entender. O código continua em pintura.js.)
// modo: 'pintura' = Modo 4: forma = relevo (dígito = altura, . vazio, N pedra, T solvente, R arco-íris), inicio [linha, coluna],
// cores, semente (cores sorteadas fixas), folga (jogadas além do resolvedor guloso).
// Cores: 0 rubi, 1 safira, 2 esmeralda, 3 topázio, 4 ametista, 5 coral.
// Ordem do mapa (05/12/2026): 64 níveis; Joias e Resgate espaçados e os 5 modos virais (10 níveis cada) intercalados, em dificuldade crescente.
// O Arremesso (canhão) saiu em 05/12/2026: código e níveis estão em guardados/ticos-crown-arremesso.
// modo: 'portoes' (Portões Reais v2): tema (ponte, floresta, deserto, neve, pantano, vulcao, cristal, dragao); reserva = súditos que o jogador pode soltar; trilha = portões {z, g:[2 ou 3 raias]} (x2 x3 multiplicam, +N reforço, -N come N soldados), muralhas {z, muro: vida}, inimigos {z, inim: quantidade} (1 soldado seu derruba 1 inimigo), lâminas {z, lam: x, mov: balanço}; chefe {z, hp, golpe}. Trilhas longas (chefe abaixo de -36) viram várias etapas: a câmera avança sozinha.
// modo: 'buraco' (Buraco do Mago v2, mapa grande): tema (vila, feira, fazenda, floresta, deserto, neve, vulcao, pantano, cristal, dragao); tempo em segundos; itens = [tipo, quantidade] (moeda, gema, espada, barril, caixote, bau, arvore, estatua, torre, casa, moinho, castelo, relogio = +4 s); semente fixa; chefe {frac} (vida = fração do valor total) ou {hp}.
// modo: 'pino' (Puxe o Pino v2): tema (castelo, masmorra, gelo, deserto, vulcao, ceu); mapa em texto (ver nucleo-pino.js); meta = ouro que o Rei precisa juntar (padrão: todo); otimo = menor número de pinos (3 estrelas; +1 = 2 estrelas).
// modo: 'torre' (Torre Esmagadora v2): tema (ceu, poente, noite, gelo, doce, vulcao, espaco); gira = [chance de um anel girar sozinho, velocidade]; aneis = andares; vidas = corações; buracos [min,max] casas vazias por anel (de 12); armadilhas = chance de peça preta; armTam = tamanho máximo da faixa preta.
// modo: 'saida' (Saída Real v2): tema (reino, outono, deserto, neve, vulcao, noite); liberados ficam verdes; n = lado do pátio; veic = [tipo, x, y, casas, eixo 'h'|'v', direção +1|-1] (a carruagem 'real' tem de sair); otimo = toques mínimos; toques = limite. Pátios feitos por gera-saida.mjs.
const NIVEIS = [
  { jogadas: 22, cores: 5, metas: [{ t: 'cor', cor: 0, n: 15 }, { t: 'cor', cor: 1, n: 15 }], dica: 'Arraste uma joia para o lado e junte 3 iguais!',
    mapa: ['........', '........', '........', '........', '........', '........', '........', '........'] },
  { jogadas: 25, cores: 5, metas: [{ t: 'gelo' }], dica: 'Faça jogadas em cima do gelo para quebrá-lo.',
    mapa: ['........', '........', '..iiii..', '.iiiiii.', '.iiiiii.', '..iiii..', '........', '........'] },
  { jogadas: 22, cores: 5, metas: [{ t: 'caixa' }], dica: 'Junte joias ao lado das caixas para quebrá-las.',
    mapa: ['........', '........', '........', 'cc....cc', 'cc....cc', '..cccc..', '........', '........'] },
  { resgate: { perigo: 'espinhos', material: 'pedras', reserva: 1 }, jogadas: 23, cores: 5, metas: [{ t: 'entulho' }],
    mapa: ['....EEEE', '.....EE.', '........', '........', '........', '........', '........', '........'] },
  { modo: 'portoes', tema: 'ponte', reserva: 10, dica: 'Toque rápido e arraste: a tropa vai atrás do dedo. Passe pelos portões azuis!',
    trilha: [{ z: -7, g: ['x2', '-4'] }, { z: -17, g: ['-4', 'x3'] }], chefe: { z: -26, hp: 20 } },
  { jogadas: 23, cores: 5, metas: [{ t: 'corrente' }, { t: 'cor', cor: 2, n: 18 }], dica: 'Joias acorrentadas não se mexem: use-as numa combinação para soltar.',
    mapa: ['........', '.k....k.', '..k..k..', '...kk...', '...kk...', '..k..k..', '.k....k.', '........'] },
  { modo: 'buraco', tema: 'vila', tempo: 40, semente: 11, dica: 'Arraste o dedo: o portal corre atrás. Engula moedas e gemas para crescer!',
    itens: [['moeda', 50], ['gema', 16], ['espada', 12], ['barril', 8], ['caixote', 6], ['arvore', 8], ['bau', 2], ['casa', 3]], chefe: { frac: 0.7 } },
  { modo: 'portoes', tema: 'floresta', reserva: 12, dica: 'O portão verde dá reforços. Muralhas seguram a ponte: derrube!',
    trilha: [{ z: -7, g: ['+8', 'x2'] }, { z: -16, g: ['-6', 'x2'] }, { z: -23, muro: 8 }], chefe: { z: -31, hp: 26 } },
  { modo: 'pino', tema: 'castelo', otimo: 1, dica: 'Toque no pino dourado para puxar: o ouro cai até o Rei. Cuidado com o pino da lava!',
    mapa: ['############', '#GGGGG#LLLL#', '#GGGGG#LLLL#', '#11111#2222#', '#.....#....#', '#.....#....#', '#..........#', '#....K.....#', '#....K.....#', '############'] },
  { jogadas: 26, cores: 5, metas: [{ t: 'gelo' }], dica: 'Gelo duplo precisa de duas batidas.',
    mapa: ['#......#', '........', '..IIII..', '..I##I..', '..I##I..', '..IIII..', '........', '#......#'] },
  { modo: 'saida', tema: 'reino', n: 7, otimo: 5, toques: 8, dica: 'Toque num veículo livre para ele sair. Libere a carruagem do Rei!',
    veic: [['real',1,2,2,'h',1],['carroca',1,4,2,'h',-1],['carroca',5,4,2,'v',1],['cavalo',4,3,2,'v',-1],['cavalo',0,3,2,'h',-1],['carroca',0,0,2,'h',-1],['carroca',5,1,2,'v',1],['cavalo',6,1,2,'v',-1],['carroca',6,3,3,'v',1],['dragao',3,2,3,'v',1]] },
  { modo: 'buraco', tema: 'feira', tempo: 42, semente: 23, dica: 'Pegue a ampulheta azul: ela dá mais tempo. Coisas maiores só cabem quando o portal cresce!',
    itens: [['moeda', 60], ['gema', 20], ['espada', 14], ['barril', 12], ['caixote', 10], ['bau', 4], ['estatua', 3], ['arvore', 8], ['casa', 5], ['relogio', 1]], chefe: { frac: 0.75 } },
  { modo: 'portoes', tema: 'deserto', reserva: 14, dica: 'Cuidado: o chefe bate com a clava e derruba quem estiver perto!',
    trilha: [{ z: -7, g: ['x2', '+10'] }, { z: -12, inim: 8 }, { z: -16, g: ['x3', '-8'] }, { z: -25, g: ['-8', 'x2'] }], chefe: { z: -34, hp: 45, golpe: true } },
  { modo: 'torre', tema: 'ceu', aneis: 10, vidas: 3, semente: 5, buracos: [3, 4], armadilhas: 0, dica: 'Arraste para girar a torre. Segure o dedo para a bola esmagar as cores!' },
  { modo: 'pino', tema: 'masmorra', otimo: 2, dica: 'Nem todo pino é amigo: a lava e o monstro machucam o Rei. Puxe só o que traz ouro!',
    mapa: ['#############', '#WWW#LLL#WWW#', '#WWW#LLL#WWW#', '#111#333#555#', '#GGG#MMM#GGG#', '#GGG#MMM#GGG#', '#222#444#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { jogadas: 27, cores: 5, metas: [{ t: 'cofre' }], dica: 'Cofres aguentam 3 batidas. Foguetes e dinamites ajudam muito!',
    mapa: ['........', '........', '.v....v.', '........', '...vv...', '........', '.v....v.', '........'] },
  { modo: 'saida', tema: 'reino', n: 7, otimo: 7, toques: 10, dica: 'Quem está na frente fica vermelho: tire ele primeiro!',
    veic: [['real',0,2,2,'h',1],['carroca',6,1,3,'v',-1],['dragao',3,5,3,'h',1],['carroca',3,2,2,'v',-1],['carroca',5,4,2,'h',1],['carroca',2,4,3,'v',1],['cavalo',3,4,2,'h',1],['carroca',1,3,3,'v',1],['dragao',3,0,3,'h',-1],['carroca',2,1,2,'v',1],['dragao',4,1,3,'v',-1],['carroca',0,5,2,'v',-1],['carroca',5,6,2,'h',-1]] },
  { modo: 'buraco', tema: 'fazenda', tempo: 45, semente: 37, dica: 'Casas e o moinho dão muitos pontos. Cresça primeiro e engula tudo!',
    itens: [['moeda', 60], ['gema', 22], ['espada', 14], ['barril', 14], ['caixote', 12], ['bau', 5], ['estatua', 3], ['arvore', 12], ['torre', 2], ['casa', 8], ['moinho', 2], ['relogio', 2]], chefe: { frac: 0.8 } },
  { modo: 'portoes', tema: 'neve', reserva: 16, dica: 'Desafio do castelo! Escolha bem o caminho.',
    trilha: [{ z: -7, g: ['x2', 'x2'] }, { z: -11, lam: -1.8, mov: 1.2 }, { z: -16, g: ['-6', 'x3'] }, { z: -23, muro: 12 }, { z: -27, inim: 12 }, { z: -31, g: ['x2', '-8'] }], chefe: { z: -39, hp: 28, golpe: true } },
  { modo: 'torre', tema: 'ceu', aneis: 14, vidas: 3, semente: 9, buracos: [2, 3], armadilhas: .3, armTam: 2, dica: 'Peça preta com espinhos machuca! Solte o dedo antes de cair nela.' },
  { modo: 'pino', tema: 'gelo', otimo: 3, dica: 'A ordem importa! Pense no que cai primeiro e onde vai parar.',
    mapa: ['#############', '#GGG#WWW#WWW#', '#GGG#WWW#WWW#', '#111#333#555#', '#MMM#WWW#GGG#', '#MMM#WWW#GGG#', '#222#444#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { modo: 'saida', tema: 'outono', n: 8, otimo: 9, toques: 12, dica: 'Outono no Reino: o pátio ficou grande. Siga a cadeia de bloqueios!',
    veic: [['real',0,4,2,'h',1],['carroca',1,0,2,'h',1],['carroca',4,3,3,'h',1],['carroca',0,2,2,'v',1],['carroca',5,4,2,'h',1],['dragao',3,7,3,'h',-1],['cavalo',0,0,2,'v',1],['dragao',3,1,3,'v',1],['carroca',4,4,3,'v',1],['dragao',5,2,3,'h',1],['carroca',5,0,2,'v',-1],['carroca',7,4,2,'v',1],['carroca',2,3,3,'v',-1],['carroca',3,0,2,'h',1],['carroca',6,5,3,'v',1]] },
  { resgate: { perigo: 'teto', material: 'bolas', reserva: 2 }, jogadas: 25, cores: 5, metas: [{ t: 'entulho' }],
    mapa: ['....EEEE', '....EEEE', '....EEEE', '.....EE.', '........', '........', '........', '........'] },
  { modo: 'buraco', tema: 'floresta', tempo: 50, semente: 41, dica: 'Desafio! A floresta mágica esconde castelos. Cresça o mais rápido que puder!',
    itens: [['moeda', 70], ['gema', 26], ['espada', 16], ['barril', 14], ['caixote', 12], ['bau', 6], ['estatua', 4], ['arvore', 16], ['torre', 3], ['casa', 8], ['moinho', 3], ['castelo', 1], ['relogio', 2]], chefe: { frac: 0.82 } },
  { modo: 'portoes', tema: 'pantano', reserva: 22, dica: 'Pântano Sombrio: lâminas giratórias cortam a tropa. Passe pelo lado livre!',
    trilha: [{ z: -6, g: ['x2', '-5'] }, { z: -11, lam: -1.8, mov: 1.2 }, { z: -16, g: ['+10', 'x2', '-6'] }, { z: -26, g: ['x3', '-8'] }, { z: -31, inim: 14 }, { z: -36, g: ['x2', 'x2', '+12'] }], chefe: { z: -52, hp: 30, golpe: true } },
  { modo: 'torre', tema: 'poente', aneis: 18, vidas: 3, semente: 13, buracos: [2, 3], armadilhas: .5, armTam: 3, dica: 'Passe 3 anéis seguidos sem quicar e a bola vira fogo: ela quebra até o preto!' },
  { modo: 'pino', tema: 'vulcao', otimo: 2, dica: 'Desafio do castelo! A lava está de olho no Rei: nada de puxar o pino errado.',
    mapa: ['#############', '#GGG#WWW#LLL#', '#GGG#WWW#LLL#', '#111#333#555#', '#MMM#WWW#LLL#', '#MMM#WWW#LLL#', '#222#444#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { modo: 'saida', tema: 'deserto', n: 8, otimo: 10, toques: 13, dica: 'Oásis do Faraó: veículo verde = acabou de ser liberado.',
    veic: [['real',0,4,2,'h',1],['cavalo',5,6,2,'v',1],['dragao',2,1,3,'h',-1],['dragao',6,5,3,'v',-1],['cavalo',7,5,2,'v',1],['dragao',2,3,3,'v',-1],['carroca',1,2,2,'v',-1],['dragao',4,3,3,'v',-1],['carroca',7,1,2,'v',1],['carroca',0,6,2,'h',-1],['cavalo',5,0,2,'h',1],['cavalo',5,1,2,'h',-1],['cavalo',4,2,2,'h',-1],['dragao',1,0,3,'h',-1],['dragao',5,3,3,'v',-1],['cavalo',4,6,2,'v',-1],['cavalo',3,6,2,'v',-1],['dragao',0,7,3,'h',1]] },
  { modo: 'buraco', tema: 'deserto', tempo: 52, semente: 51, dica: 'Oásis do Deserto: muita coisa espalhada. Siga as fileiras de moedas!',
    itens: [['moeda', 80], ['gema', 30], ['espada', 18], ['barril', 16], ['caixote', 14], ['bau', 8], ['estatua', 5], ['arvore', 14], ['torre', 3], ['casa', 10], ['moinho', 3], ['castelo', 1], ['relogio', 2]], chefe: { frac: 0.85 } },
  { jogadas: 30, cores: 5, metas: [{ t: 'caixa' }, { t: 'gelo' }], dica: 'Abra caminho pela muralha para chegar ao gelo.',
    mapa: ['........', '........', '........', 'CCC..CCC', 'iiiiiiii', 'iiiiiiii', 'iiiiiiii', 'iiiiiiii'] },
  { modo: 'portoes', tema: 'vulcao', reserva: 24, dica: 'Vulcão: a tropa é grande, mas o caminho é longo. A câmera avança sozinha!',
    trilha: [{ z: -6, g: ['x2', 'x2'] }, { z: -11, inim: 12 }, { z: -16, g: ['-6', 'x3'] }, { z: -26, lam: 1.8, mov: 1.2 }, { z: -31, g: ['+12', '-8', 'x2'] }, { z: -36, muro: 12 }, { z: -46, g: ['x2', 'x3'] }, { z: -51, lam: -1.8, mov: 1.2 }, { z: -56, g: ['x2', '-10', '+10'] }], chefe: { z: -72, hp: 80, golpe: true } },
  { modo: 'torre', tema: 'noite', aneis: 24, vidas: 3, semente: 17, buracos: [1, 2], armadilhas: .6, armTam: 3, dica: 'Desafio da torre! Mire nos buracos e esmague com cuidado.' },
  { modo: 'pino', tema: 'deserto', otimo: 2, dica: 'Oásis do Faraó: o ouro está por todo lado. Dois pinos bastam!',
    mapa: ['#############', '#...#...#WWW#', '#WWW#LLL#MMM#', '#111#222#333#', '#LLL#GGG#GGG#', '#...#GGG#MMM#', '#444#555#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { modo: 'saida', tema: 'neve', n: 9, otimo: 11, toques: 14, dica: 'Vale Nevado: poucos toques sobram. Não mexa no que não precisa!',
    veic: [['real',0,4,2,'h',1],['carroca',2,3,2,'h',1],['dragao',2,6,3,'h',1],['cavalo',1,0,2,'h',-1],['cavalo',5,4,2,'h',1],['dragao',4,5,3,'h',1],['carroca',8,1,3,'v',-1],['carroca',5,1,3,'h',1],['cavalo',0,2,2,'h',1],['carroca',2,7,3,'h',1],['carroca',0,6,3,'v',-1],['cavalo',4,8,2,'h',1],['dragao',7,5,3,'v',1],['cavalo',1,8,2,'h',-1],['cavalo',6,2,2,'v',1],['carroca',5,0,2,'h',-1],['carroca',3,1,2,'v',1],['carroca',4,2,3,'v',1],['dragao',8,4,3,'v',-1],['cavalo',5,7,2,'h',1]] },
  { modo: 'buraco', tema: 'neve', tempo: 54, semente: 61, dica: 'Vale Nevado: o frio não segura o portal. Engula tudo!',
    itens: [['moeda', 80], ['gema', 32], ['espada', 18], ['barril', 18], ['caixote', 16], ['bau', 8], ['estatua', 6], ['arvore', 20], ['torre', 4], ['casa', 12], ['moinho', 3], ['castelo', 2], ['relogio', 2]], chefe: { frac: 0.85 } },
  { jogadas: 28, cores: 6, metas: [{ t: 'corrente' }, { t: 'caixa' }], dica: 'Seis cores agora: combos ficam mais raros. Pense antes!',
    mapa: ['........', '.k....k.', '..k..k..', '...cc...', '...cc...', '..k..k..', '.k....k.', '........'] },
  { modo: 'portoes', tema: 'cristal', reserva: 26, dica: 'Cidade de Cristal: três etapas! Use cada portão para crescer.',
    trilha: [{ z: -6, g: ['x2', 'x3', '-6'] }, { z: -11, inim: 16 }, { z: -16, g: ['+10', '-6'] }, { z: -26, g: ['x2', '-8', '-8'] }, { z: -31, lam: 1.8, mov: 1.2 }, { z: -36, g: ['+16', '-8'] }, { z: -46, g: ['-10', 'x2', '-10'] }, { z: -51, muro: 18 }, { z: -56, g: ['x2', '-8'] }], chefe: { z: -80, hp: 70, golpe: true } },
  { modo: 'torre', tema: 'gelo', aneis: 16, vidas: 3, semente: 21, buracos: [2, 3], armadilhas: 0.35, armTam: 3, gira: [.25, .5], dica: 'Palácio de Gelo: alguns anéis giram sozinhos! Espere o buraco chegar.' },
  { modo: 'pino', tema: 'ceu', otimo: 3, dica: 'Castelo nas Nuvens: o monstro e a lava querem o Rei. Escolha o pino certo!',
    mapa: ['#############', '#MMM#MMM#GGG#', '#LLL#...#GGG#', '#111#222#333#', '#LLL#GGG#MMM#', '#LLL#WWW#MMM#', '#444#555#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { modo: 'saida', tema: 'noite', n: 9, otimo: 12, toques: 15, dica: 'Pátio da Noite: olhe a cadeia inteira antes de tocar.',
    veic: [['real',4,5,2,'h',1],['cavalo',5,1,2,'h',-1],['carroca',5,3,3,'h',1],['carroca',7,1,2,'h',-1],['carroca',7,6,2,'v',1],['dragao',1,6,3,'h',-1],['cavalo',6,2,2,'h',1],['carroca',3,0,2,'v',-1],['cavalo',0,1,2,'h',-1],['carroca',0,8,2,'h',-1],['cavalo',1,4,2,'v',1],['dragao',6,5,3,'v',-1],['cavalo',4,3,2,'v',1],['carroca',2,4,2,'h',-1],['cavalo',1,3,2,'h',1],['cavalo',2,1,2,'v',-1],['carroca',6,0,2,'h',-1],['cavalo',4,2,2,'h',-1],['carroca',2,7,2,'v',1],['dragao',4,6,3,'v',1],['carroca',0,2,2,'v',-1],['carroca',6,4,2,'h',1],['carroca',8,5,3,'v',-1]] },
  { modo: 'buraco', tema: 'vulcao', tempo: 56, semente: 71, dica: 'Vulcão em Chamas: o chefe está mais forte. Não perca tempo!',
    itens: [['moeda', 90], ['gema', 34], ['espada', 20], ['barril', 18], ['caixote', 16], ['bau', 10], ['estatua', 6], ['arvore', 14], ['torre', 5], ['casa', 12], ['moinho', 4], ['castelo', 2], ['relogio', 3]], chefe: { frac: 0.88 } },
  { resgate: { perigo: 'agua', material: 'cubos', reserva: 2 }, jogadas: 24, cores: 5, metas: [{ t: 'entulho' }],
    mapa: ['....EEEE', '....EEEE', '....EEE.', '....EE..', '....E...', '........', '........', '........'] },
  { modo: 'portoes', tema: 'neve', reserva: 30, dica: 'Vale Nevado: muitos inimigos! Engorde a tropa antes de lutar.',
    trilha: [{ z: -6, g: ['x2', '-6', '+8'] }, { z: -11, inim: 18 }, { z: -16, g: ['x3', '-8', '-8'] }, { z: -26, g: ['+14', 'x2'] }, { z: -31, lam: -1.8, mov: 1.2 }, { z: -36, g: ['x2', '-8', '-8'] }, { z: -46, inim: 30 }, { z: -51, g: ['x2', '+12', '-8'] }, { z: -56, muro: 24 }, { z: -66, g: ['x3', '-8'] }], chefe: { z: -90, hp: 70, golpe: true } },
  { modo: 'torre', tema: 'noite', aneis: 20, vidas: 3, semente: 25, buracos: [2, 3], armadilhas: 0.45, armTam: 3, gira: [.3, .6], dica: 'Torre da Noite: os anéis que giram mudam o buraco de lugar. Olhe antes de soltar!' },
  { modo: 'pino', tema: 'castelo', otimo: 3, dica: 'Sala do Tesouro: puxe só o que ajuda. A ordem muda tudo!',
    mapa: ['#############', '#GGG#MMM#WWW#', '#MMM#LLL#...#', '#111#222#333#', '#GGG#MMM#LLL#', '#...#GGG#...#', '#444#555#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { modo: 'saida', tema: 'vulcao', n: 10, otimo: 13, toques: 16, dica: 'Pátio do Vulcão: enorme! Pense antes de cada toque.',
    veic: [['real',1,5,2,'h',1],['dragao',0,4,3,'v',-1],['carroca',5,4,2,'h',1],['dragao',7,8,3,'h',1],['carroca',6,7,2,'v',-1],['carroca',1,7,2,'h',1],['dragao',2,0,3,'h',1],['dragao',7,2,3,'v',-1],['cavalo',2,6,2,'h',1],['cavalo',9,4,2,'v',-1],['dragao',4,5,3,'v',-1],['carroca',4,9,2,'h',-1],['dragao',4,3,3,'h',-1],['carroca',5,1,2,'h',1],['carroca',6,9,3,'h',1],['cavalo',3,2,2,'h',1],['dragao',0,1,3,'v',-1],['cavalo',2,8,2,'v',-1],['carroca',3,1,2,'h',1],['carroca',7,5,2,'v',-1],['dragao',7,1,3,'h',1],['cavalo',0,8,2,'v',-1],['cavalo',2,3,2,'h',-1],['cavalo',5,7,2,'v',-1],['carroca',1,4,3,'h',1]] },
  { modo: 'buraco', tema: 'pantano', tempo: 58, semente: 81, dica: 'Pântano Sombrio: guarde fôlego para os castelos da chegada!',
    itens: [['moeda', 90], ['gema', 36], ['espada', 20], ['barril', 20], ['caixote', 18], ['bau', 10], ['estatua', 7], ['arvore', 24], ['torre', 5], ['casa', 14], ['moinho', 4], ['castelo', 2], ['relogio', 3]], chefe: { frac: 0.88 } },
  { modo: 'portoes', tema: 'deserto', reserva: 34, dica: 'Deserto: duas lâminas ao mesmo tempo. Olhe antes de soltar!',
    trilha: [{ z: -6, g: ['x3', '-6', '-6'] }, { z: -9.5, lam: -2, mov: .8 }, { z: -13, lam: 2, mov: .8 }, { z: -16, g: ['+12', 'x2', '-8'] }, { z: -26, g: ['x2', '-10', '-8'] }, { z: -31, inim: 16 }, { z: -36, g: ['x2', '-8', '+14'] }, { z: -46, g: ['-10', 'x3', '-8'] }, { z: -51, lam: 1.8, mov: 1.2 }, { z: -56, g: ['x2', '+14'] }, { z: -66, muro: 14 }, { z: -71, g: ['x2', '-8'] }], chefe: { z: -100, hp: 45, golpe: true } },
  { modo: 'torre', tema: 'doce', aneis: 22, vidas: 3, semente: 29, buracos: [1, 2], armadilhas: 0.5, armTam: 3, gira: [.35, .7], dica: 'Torre de Doces: muita peça preta. Cuidado com o açúcar que espeta!' },
  { modo: 'pino', tema: 'gelo', otimo: 4, dica: 'Palácio de Gelo: lava e água se encontram e viram pedra. Use isso!',
    mapa: ['#############', '#GGG#MMM#LLL#', '#GGG#GGG#LLL#', '#111#222#333#', '#GGG#GGG#WWW#', '#MMM#GGG#LLL#', '#444#555#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { jogadas: 30, cores: 5, metas: [{ t: 'cofre' }, { t: 'caixa' }, { t: 'gelo' }],
    mapa: ['........', '..v..v..', '........', 'CC.ii.CC', 'CC.ii.CC', '........', '..v..v..', 'iiiiiiii'] },
  { modo: 'saida', tema: 'outono', n: 10, otimo: 14, toques: 17, dica: 'Grande Outono: muitos veículos, mas só alguns atrapalham o Rei.',
    veic: [['real',2,5,2,'h',1],['cavalo',5,4,2,'h',1],['carroca',0,4,2,'h',1],['carroca',0,1,2,'h',-1],['dragao',4,3,3,'v',-1],['carroca',2,9,2,'h',1],['cavalo',6,5,2,'v',1],['cavalo',2,4,2,'h',1],['cavalo',5,2,2,'v',-1],['cavalo',9,6,2,'v',1],['dragao',3,1,3,'h',-1],['dragao',4,7,3,'h',1],['dragao',6,0,3,'h',-1],['carroca',8,6,3,'v',-1],['carroca',0,5,3,'v',1],['cavalo',8,3,2,'v',-1],['dragao',1,6,3,'h',-1],['dragao',6,1,3,'v',1],['carroca',5,9,3,'h',1],['cavalo',0,8,2,'h',1],['carroca',2,2,2,'h',1],['dragao',9,1,3,'v',1],['cavalo',1,3,2,'h',-1],['cavalo',1,7,2,'h',1],['cavalo',0,0,2,'h',-1],['carroca',7,5,3,'h',1],['cavalo',9,8,2,'v',1],['carroca',0,2,2,'h',1]] },
  { modo: 'buraco', tema: 'cristal', tempo: 60, semente: 91, dica: 'Cidade de Cristal: gemas por todo lado!',
    itens: [['moeda', 100], ['gema', 60], ['espada', 20], ['barril', 20], ['caixote', 18], ['bau', 12], ['estatua', 8], ['arvore', 18], ['torre', 6], ['casa', 14], ['moinho', 4], ['castelo', 3], ['relogio', 3]], chefe: { frac: 0.9 } },
  { modo: 'portoes', tema: 'dragao', reserva: 40, dica: 'Covil do Dragão! Tropa enorme contra um chefe gigante!',
    trilha: [{ z: -6, g: ['x2', 'x3', '-8'] }, { z: -11, inim: 20 }, { z: -16, g: ['+14', 'x2', '-8'] }, { z: -26, g: ['x3', '-8'] }, { z: -31, lam: -1.8, mov: 1.2 }, { z: -36, g: ['x2', '-10', '-8'] }, { z: -46, g: ['x2', '-8', '+16'] }, { z: -51, inim: 26 }, { z: -56, g: ['x3', '-10', '-8'] }, { z: -66, muro: 24 }, { z: -71, g: ['x2', '-8'] }, { z: -76, lam: 1.8, mov: 1.2 }, { z: -86, g: ['x3', '+16', '-8'] }], chefe: { z: -110, hp: 60, golpe: true } },
  { modo: 'torre', tema: 'vulcao', aneis: 26, vidas: 3, semente: 33, buracos: [1, 2], armadilhas: 0.6, armTam: 3, gira: [.4, .8], dica: 'Torre do Vulcão: anéis giram rápido. Três seguidos viram fogo!' },
  { modo: 'pino', tema: 'vulcao', otimo: 4, dica: 'Forja do Dragão: monstros demais. Deixe a lava trabalhar por você!',
    mapa: ['#############', '#GGG#LLL#LLL#', '#MMM#...#WWW#', '#111#222#333#', '#GGG#GGG#MMM#', '#MMM#GGG#GGG#', '#444#555#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { jogadas: 32, cores: 5, metas: [{ t: 'gelo' }, { t: 'cofre' }, { t: 'corrente' }], dica: 'Desafio do castelo! Guarde os especiais para o centro.',
    mapa: ['#......#', '.IIIIII.', '.I.kk.I.', '.IkvvkI.', '.IkvvkI.', '.I.kk.I.', '.IIIIII.', '#......#'] },
  { modo: 'saida', tema: 'neve', n: 10, otimo: 15, toques: 18, dica: 'Neve Profunda: quase lá! Respire e siga a cadeia.',
    veic: [['real',1,4,2,'h',1],['dragao',6,6,3,'h',1],['carroca',9,4,2,'v',-1],['dragao',0,5,3,'h',1],['dragao',7,1,3,'v',-1],['carroca',4,4,2,'h',1],['carroca',6,4,2,'h',1],['cavalo',2,2,2,'h',-1],['carroca',3,3,2,'v',-1],['dragao',4,7,3,'v',-1],['carroca',3,7,3,'v',1],['carroca',5,1,2,'v',-1],['carroca',3,0,2,'h',1],['cavalo',6,2,2,'v',-1],['dragao',9,1,3,'v',-1],['cavalo',0,3,2,'h',-1],['cavalo',2,6,2,'v',-1],['cavalo',1,1,2,'v',-1],['dragao',0,8,3,'h',-1],['dragao',9,6,3,'v',1],['dragao',5,0,3,'h',1],['carroca',5,7,2,'h',1],['cavalo',7,8,2,'v',1],['dragao',3,6,3,'h',1],['dragao',6,5,3,'h',1],['cavalo',0,0,2,'h',1],['carroca',6,8,2,'v',-1],['cavalo',3,1,2,'h',1],['carroca',0,7,2,'h',1],['dragao',8,2,3,'v',-1]] },
  { modo: 'buraco', tema: 'dragao', tempo: 62, semente: 101, dica: 'Covil do Dragão! Engula o reino inteiro!',
    itens: [['moeda', 110], ['gema', 50], ['espada', 24], ['barril', 22], ['caixote', 20], ['bau', 14], ['estatua', 9], ['arvore', 20], ['torre', 7], ['casa', 16], ['moinho', 5], ['castelo', 4], ['relogio', 4]], chefe: { frac: 0.92 } },
  { modo: 'torre', tema: 'espaco', aneis: 30, vidas: 3, semente: 37, buracos: [1, 2], armadilhas: 0.65, armTam: 4, gira: [.45, .9], dica: 'Torre das Estrelas: quase tudo gira. Use o fogo para passar pelo preto!' },
  { modo: 'pino', tema: 'masmorra', otimo: 5, dica: 'Masmorra Profunda: pense bem antes de puxar!',
    mapa: ['#############', '#LLL#GGG#GGG#', '#WWW#GGG#WWW#', '#111#222#333#', '#...#GGG#MMM#', '#GGG#...#LLL#', '#444#555#666#', '#...........#', '#.....K.....#', '#.....K.....#', '#############'] },
  { resgate: { perigo: 'espinhos', material: 'pedras', reserva: 2 }, jogadas: 29, cores: 5, metas: [{ t: 'entulho' }],
    mapa: ['....EEEE', '....EEEE', '.....EE.', '.....EE.', '.....EE.', '.....EE.', 'cc......', 'cc......'] },
  { modo: 'saida', tema: 'noite', n: 10, otimo: 15, toques: 18, dica: 'Grande Pátio Real: leve o Rei para fora com calma.',
    veic: [['real',1,7,2,'h',1],['carroca',2,0,2,'h',1],['dragao',6,2,3,'v',-1],['carroca',1,2,2,'h',-1],['dragao',0,4,3,'h',1],['cavalo',0,6,2,'h',1],['carroca',7,5,2,'v',1],['dragao',6,7,3,'v',-1],['dragao',9,3,3,'v',-1],['cavalo',1,8,2,'h',-1],['cavalo',2,5,2,'v',1],['carroca',4,3,2,'v',1],['cavalo',3,6,2,'v',-1],['dragao',5,4,3,'v',-1],['carroca',7,7,2,'h',1],['dragao',9,0,3,'v',-1],['dragao',9,7,3,'v',-1],['carroca',3,9,3,'h',-1],['dragao',7,2,3,'v',-1],['carroca',5,2,2,'v',-1],['dragao',0,1,3,'h',1],['carroca',5,1,2,'h',1],['cavalo',0,0,2,'h',-1],['dragao',8,0,3,'v',-1],['cavalo',3,2,2,'h',-1],['dragao',8,3,3,'v',1],['carroca',7,0,2,'v',-1],['carroca',7,9,2,'h',1],['dragao',0,9,3,'h',-1],['cavalo',1,3,2,'h',1],['carroca',0,5,2,'h',-1],['carroca',3,3,3,'v',-1]] },
  { modo: 'torre', tema: 'poente', aneis: 34, vidas: 3, semente: 41, buracos: [1, 2], armadilhas: 0.7, armTam: 4, gira: [.5, 1], dica: 'Torre do Poente: bem alta! Respire e desça com calma!' },
];

// Salvamento: a ordem do mapa mudou duas vezes. v3 -> v4 (modos virais intercalados) e v4 -> v5 (Arremesso saiu, 30 níveis novos
// entraram). NOVO_N diz para onde foi cada nível v3 (1-18) na ordem v4; V4_V5 diz para onde foi cada nível v4 (1-68) na ordem
// atual (0 = nível do Arremesso, que saiu). Assim estrelas, baús e progresso de quem já jogava não se perdem.
const NOVO_N = [1, 2, 3, 4, 6, 7, 9, 10, 12, 13, 15, 17, 19, 21, 23, 26, 30, 33];
const RENUMERAR_V4 = n => NOVO_N[Math.min(Math.max(Math.floor(n) || 1, 1), 18) - 1], RENUMERAR_V4_BAU = RENUMERAR_V4;
const V4_V5 = [1, 2, 3, 4, 5, 6, 0, 7, 10, 16, 9, 23, 30, 11, 0, 14, 36, 8, 42, 12, 51, 15, 0, 17, 20, 57, 13, 18, 21, 62, 22, 26, 0, 19, 24, 27, 28, 32, 29, 35, 41, 47, 53, 59, 25, 31, 37, 43, 48, 54, 33, 39, 45, 50, 56, 61, 38, 44, 49, 55, 60, 64, 34, 40, 46, 52, 58, 63];
// nível v4 -> v5; quem era do Arremesso (0) vai para o próximo nível que continua existindo
const RENUMERAR_V5 = n => { n = Math.min(Math.max(Math.floor(n) || 1, 1), V4_V5.length); while (n <= V4_V5.length && !V4_V5[n - 1]) n++; return n > V4_V5.length ? 64 : V4_V5[n - 1]; };
const BAUS_V4 = [6, 13, 23, 33], BAUS = [8, 20, 34, 48, 62, ...Array.from({ length: 24 }, (_, i) => 70 + i * 10)]; // baús ficam depois destes níveis (ordem atual)

// 15 mundos de 20 desafios = 300. O primeiro desafio de cada mundo fica sempre aberto; o último é o desafio grande.
const POR_MUNDO = 20, MUNDOS = ['vila', 'floresta', 'neve', 'praia', 'cerejeira', 'oceano', 'outono', 'cogumelo', 'deserto', 'doces', 'aurora', 'cristal', 'nuvens', 'lua', 'dragao'];
NIVEIS.push(...NIVEIS_NOVOS); // 65 a 300 (niveis-novos.js, feito por gera-300.mjs)
const mundoDe = n => Math.min(MUNDOS.length - 1, Math.floor((n - 1) / POR_MUNDO));
const temaDe = n => { const nv = NIVEIS[n - 1] || {}; return cenario(nv.tema || MUNDOS[mundoDe(n)], nv.hora || (nv.tema ? undefined : ['dia', 'tarde', 'dia', 'noite'][n % 4])); };
