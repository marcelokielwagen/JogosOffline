# Crown & Chaos (ex-Coroa do Minhoca, ex-Tico's Crown) — plano e ponto de parada

Jogo casual 3D de vários desafios, 100% offline (um arquivo HTML só). Pedido de 26/11/2026 (prompt colado).
Nome e personagem próprios (Rei Tico, anime caricato de cabelo laranja, coroa torta, capa vermelha). Nada de nomes,
personagens, arte ou músicas de outros jogos: o pedido citava jogos famosos só como referência de estilo.

## Arquitetura
- Three.js local (`lib/three`), embutido pelo `ferramentas/ticos-crown/montar.mjs` (fonte em `ferramentas/ticos-crown/fonte`).
- Uma tela só, com duas áreas 3D desenhadas no mesmo canvas: o palco do rei e o tabuleiro; mais uma camada de confete por cima.
- Rosto do rei desenhado ao vivo numa textura (troca de expressão sem modelos extras). Joias com material de verniz e reflexo de ambiente.
- Física da Fase 3: própria e pequena (esferas, caixas, impulsos), sem baixar nada. Cannon-es/Rapier só se ele autorizar baixar o arquivo.
- Som: Web Audio gerado na hora (Fase 1 tem os efeitos; música e motor completo na Fase 5).

## Fases (5, uma por comando, com [CHECKPOINT DE SESSÃO] no fim de cada resposta)
1. **Feita (26/11/2026)** Rei Tico 3D com 8 expressões (normal, aceno, feliz, combo, susto, pânico com suor, vitória, choro),
   corpo que pula, gira, treme e segura a cabeça, coroa com mola, capa que balança, olhos que seguem o toque e balão de fala.
   Painel com vidas (voltam 1 a cada 10 min), moedas, estrelas, jogadas e objetivos. Modo Joias: 6 joias (rubi, safira,
   esmeralda, topázio-estrela, ametista, coral-coração), Foguete (4 em linha), Dinamite (L/T), Bola Arco-Íris (5 em linha),
   toque na especial para soltar, 6 super combos (foguete+foguete, foguete+dinamite, dinamite+dinamite, arco-íris+joia,
   arco-íris+especial, arco-íris+arco-íris), gelo (1 e 2 camadas), caixas (1 e 2), cofre (3 batidas), correntes, buracos no
   tabuleiro, queda com deslize na diagonal, dica após 6 s parado, embaralhar sem jogadas, "Festa Real" (jogadas que sobram
   viram foguetes), estrelas por jogadas sobrando, +5 jogadas por 300 moedas, 10 níveis, progresso salvo.
   Testes: `fotos.mjs pasta [celular] [nível]` e `telas.mjs [nível] [celular]`.
2. **Refeita (26/11/2026)** Modo Resgate (`fonte/resgate.js`). A primeira versão (jaula num quadro ao lado) foi rejeitada:
   "sempre igual, só muda a imagem". Agora cena e tabuleiro são uma coisa só (referência de mecânica que ele mandou, arte
   própria): em cima do tabuleiro fica a sala do Rei Tico, que segura a porta contra um depósito de entulho; o entulho desce
   por um canal (E no mapa) dentro do tabuleiro, e cada pedaço quebrado (combinação ao lado ou explosão) faz a pilha descer
   uma casa até esvaziar. Armadilha na sala avança a cada jogada: parede de espinhos, teto de espinhos ou água. Materiais:
   pedras, bolinhas de metal, cubos coloridos. Rei com pose de esforço (dentes cerrados) segurando a porta, "Ufa!" quando a
   pilha sai do depósito, porta abre na vitória, rei espremido/achatado/boiando na derrota. Casas presas embaixo da pilha
   puxam joia do lado. Níveis 4 (pedras+espinhos), 9 (bolinhas+teto), 13 (cubos+água), 17 (pedras+espinhos, canal fundo) — números depois da Fase 3.
   Robô guloso venceu 4, 8 e 11; o 14 é o mais difícil. Testes: `resgate.mjs pasta nível [celular]`, `volta.mjs pasta`.
3. **Feita (26/11/2026)** Modo Arremesso (`fonte/arremesso.js`), jogo à parte, sem tabuleiro: pátio do castelo em 3D, canhão
   de ouro, prateleira com as próximas bolas, rei num quadrinho no canto reagindo. Arraste para mirar (pontos da trajetória +
   anel) e solte para atirar; no toque a mira fica 70 px acima do dedo. Física própria: cada peça é esfera de colisão com
   giro; pilhas dormem até serem atingidas e quem perde o apoio cai em cadeia; voltam a dormir paradas. Peças: lata (alvo),
   cristal (alvo, quebra em impacto forte ou fogo), pedra (pesada, só atrapalha), barril (explode e leva tudo em volta).
   Bolas: ferro, fogo (quebra cristal e acende barril), bomba (explode no primeiro toque). Plataformas fixas e móveis.
   Conta quando a peça cai da plataforma. Vitória: bolas que sobram viram fogos (+1000). Derrota: +3 bolas por 300 moedas.
   Níveis 6, 11, 15 e 18 (agora são 18). Robô (mira no alvo mais baixo, sem prever o movimento) venceu 6, 11 e 18.
   Testes: `arremesso.mjs pasta nível [celular]`, `volta.mjs pasta`.
4. **Feita (27/11/2026)** Modo Pintura (`fonte/pintura.js`): escultura 3D de blocos em relevo num pedestal que balança
   (coração, coroa, castelo, escudo). A cada jogada escolhe-se um pote: a parte pintada vira essa cor e engole os vizinhos da
   mesma cor (onda de cor + respingos). Potes mostram quantos blocos cada cor pinta. Pedra não pega tinta; arco-íris pinta
   tudo em volta; solvente, na primeira vez que a tinta encosta, apaga os blocos pintados em volta e vira bloco comum (a
   regra antiga de apagar toda jogada travava a fase). Limite de jogadas = resolvedor guloso (2 jogadas à frente) + folga;
   cores sorteadas fixas por semente. Níveis 8, 14, 19, 22.
   Mapa (`jogo.js`): trilha que sobe com os 22 níveis, cor e ícone por modo, coroa marcando o atual, rola até ele.
   Baús (`fonte/bau.js`) depois dos níveis 5, 10, 15, 20: baú 3D cai, treme, abre com raios e moedas; dá moedas e reforços.
   Reforços nos níveis de joias e resgate (barra embaixo do tabuleiro, só aparece se tiver algum): martelo (quebra 1 peça),
   flecha (linha), canhão (coluna); não gastam jogada. Testes: `pintura.mjs`, `mapa.mjs`, `volta.mjs`.
5. **Feita (27/11/2026), falta o OK para menu/publicar.** Música de aventura gerada na hora (`som.js`): sequenciador de
   semicolcheias com bateria, baixo, acordes, harpa e melodia sorteada com semente fixa; um tema por modo (mapa, joias,
   resgate em menor e mais rápido, arremesso em marcha, pintura saltitante); a bateria acelera com o perigo do resgate e com
   poucas jogadas; para na vitória/derrota. Salvamento versão 2 (completa campos, corrige valores, salva ao sair da página).
   Balanceamento com robôs (`todos.mjs`): aumentei jogadas dos níveis 2, 4, 9, 10, 11, 13, 20, +1 bola nos arremessos 6, 12,
   21 e folga no 22; robô vence todos (arremesso testado com mira de verdade, `arremesso.mjs`). Capa: `capa.mjs` ->
   `capas/ticos-crown.webp`. Teste da música: `musica.mjs`.

Fora do menu e do sw.js até o sim dele (cartão sugerido: categoria "Combinar e achar").

## Depois de publicado (27/11/2026, pedidos dele)
- Nome: **Coroa do Minhoca**; o rei virou **Rei Minhoca** (pasta continua `jogos/ticos-crown`).
- Pintura saiu (difícil de entender): os 4 níveis foram tirados, o código ficou em `fonte/pintura.js`; agora são 18 níveis
  (resgate 4, 9, 13, 17; arremesso 6, 11, 15, 18); baús depois do 5, 10, 15 e 18. Progresso salvo v3 renumera os níveis.
- Dicas: lâmpada com 3 dicas por nível (mãozinha mostra a melhor jogada); parado 7 s, o rei oferece e a lâmpada pulsa;
  sem dicas, as peças da jogada balançam. Teste: `dica.mjs pasta [celular]`.
- Canhão: toque direto onde quer acertar, sem mira nem trajetória.
- 27/11/2026: nome do jogo trocado para **Crown & Chaos** (o rei continua Rei Minhoca).

## Expansão "modos virais de anúncio" (proposta aprovada em 04/12/2026) — NADA publicado, sem commit
Proposta: 5 modos novos intercalados com Joias/Resgate/Arremesso: Portões Reais, Buraco do Mago, Puxe o Pino, Torre Esmagadora,
Saída Real (reserva: Screw Jam). Nomes e arte próprios. Etapas: 0 arrumação · 1 Portões · 2 Buraco · 3 Pino · 4 Torre · 5 Saída ·
6 intercalar no mapa/balancear/capa · 7 publicar (só com OK dele).
- **Etapa 0 feita:** `jogo.js` ganhou a lista `MODOS` (um módulo por modo, mesma forma do Arremesso: carregar/entrada/festa/sair/
  update/enquadrar/cena/cam/fx/ativo, e opcional toque/recarregar). Modo novo = arquivo `fonte/modo-xxx.js` + 1 linha em `MODOS` +
  nome em `montar.mjs` + tema em `som.js` + CSS `.faixa.xxx/.no.xxx/.niveis button.xxx`. Salvamento v4 com `RENUMERAR_V4` e
  `RENUMERAR_V4_BAU` (niveis.js, hoje iguais; preencher na etapa 6 quando os níveis novos forem intercalados e mudar BAUS em jogo.js).
- **Etapa 1 feita:** Portões Reais (`fonte/modo-portoes.js`, níveis 19–22 no fim da lista por enquanto). Toque = solta 1 súdito
  (segurar = 9/s), a tropa vai deslizando atrás do dedo; portões x2/x3 (clonam), +N (reforço único), −N (comem N e quebram), muralhas
  e chefe Ogro com vida (níveis 21–22 com clavada). Tropa em 3 InstancedMesh (teto 240; acima disso o soldado fica "mais pesado").
  Sobras da tropa rendem estrelas. Testes: `portoes.mjs pasta nivel [celular] [semfoto]` (robô segura e arrasta o dedo; vence ~7 de 8).
  Regressão: `todos.mjs 1 18` roda sem erros (robô guloso varia de rodada para rodada).
- **Etapa 2 feita (04/12/2026):** Buraco do Mago (`fonte/modo-buraco.js`, níveis 23–26 no fim da lista). Pátio visto de cima; arrasta-se
  o portal (desliza a 6,6 u/s) e ele engole o que cabe (raio² = 0,52 + 0,032 × valor engolido; cabe se item ≤ 85% do raio):
  moeda 1, espada 2, barril 3, baú 5, estátua 7, torre 10, ampulheta +4 s. Tempo acabou (ou poder ≥ vida do chefe, "Já chega!")
  → tudo vira bola mágica e bombardeia o Dragão Guloso. Derrota → "+8 segundos (300 moedas)" continua de onde parou (vida do
  dragão já reduzida). Estrelas pelo tempo que sobra. Vida dos chefes ≈ 55–70% do valor total do nível. Teste: `buraco.mjs pasta nivel
  [celular] [semfoto]` (robô arrasta o portal; VEL=3 acelera; TRACE=1 imprime estado). Robô vence os 4 níveis com 5–14 s de folga.
- **Etapa 3 feita (04/12/2026):** Puxe o Pino (níveis 27–30 no fim da lista). Motor sem gráficos em `fonte/nucleo-pino.js` (grade: ouro rola
  até o Rei, lava/água escorrem, monstro só cai; lava+água=obsidiana, lava queima ouro e mata monstro; lava/monstro ao lado do Rei = derrota;
  ouro ao lado = coletado). Visual em `fonte/modo-pino.js` (castelo em corte, pinos 3D tocáveis, Rei mini preso, dica: parado 10 s um pino
  brilha, calculada por `PinoNucleo.proximo`). Mapas em texto no niveis.js. Estrelas pelos pinos puxados vs `otimo`. Derrota: só "Tentar de novo".
  Verificador `node verifica-pino.mjs` prova solução e conta ordens; teste visual `pino.mjs pasta nivel [celular] [semfoto]` (ERRADO=1 mostra a derrota).
- **Etapa 4 feita (04/12/2026):** Torre Esmagadora (`fonte/modo-torre.js`, níveis 31–34 no fim da lista; 10/14/18/24 anéis). Torre de 12 setores por anel
  (InstancedMesh), bola real dourada; arrastar gira a torre, segurar esmaga (quebra o anel inteiro), buraco deixa passar, peça preta com espinhos tira 1 coração
  (3 por nível; "+2 corações por 300 moedas"). 3 anéis seguidos sem quicar = bola de fogo, que quebra também o preto, mas vale só para 1 anel. Pausa de 0,11 s depois
  de cada anel quebrado (tempo para girar). Marcador no anel logo abaixo (verde = buraco, vermelho = espinho). Estrelas pelos corações perdidos. Teste: `torre.mjs pasta nivel [celular] [semfoto]`
  (robô gira e segura só quando é seguro; toque real testado à parte). Jogador desatento (segura sempre) perde nos níveis 32–34.
- **Etapa 5 feita (04/12/2026):** Saída Real (`fonte/modo-saida.js` + motor `fonte/nucleo-saida.js`, níveis 35–38 no fim da lista; pátios 5x5, 6x6, 6x6, 7x7).
  Toque num veículo (carroça, dragão, cavaleiro) = ele anda para a frente e sai do pátio se o caminho estiver livre; se não, buzina, treme e quem bloqueia fica vermelho (não gasta toque).
  Objetivo: tirar a carruagem real (Rei dentro). Limite de toques = mínimo + 3/3/2/2; estrelas pelos toques usados vs mínimo (`otimo`). Dica: parado 8 s, um veículo pulsa (`NucleoSaida.proximo`).
  Pátios gerados por `node gera-saida.mjs N veiculos fechoMin fechoMax semente` (todos os veículos conseguem sair; sem becos). Teste: `saida.mjs pasta nivel [celular] [semfoto]` (ALEATORIO=1 toca ao acaso).
  Todos os 5 modos novos prontos (níveis 19–38). Falta a Etapa 6 (intercalar no mapa, renumerar salvamento v4/baús, balancear, capa, cache) e a 7 (publicar, só com OK).
- **Etapa 6 feita (05/12/2026):** 38 níveis intercalados (`ferramentas/ticos-crown/ordena.mjs` rodou uma vez). Ordem: J J J R P1 J A B1 J J N1 J J S1 A T1 J P2 J B2 J N2 A S2 T2 J P3 B3 N3 J S3 T3 A P4 B4 N4 S4 T4
  (P Portões, B Buraco, N Pino, S Saída, T Torre, A Arremesso, R Resgate). Salvamento v3→v4: `NOVO_N` em niveis.js leva cada nível antigo ao número novo (estrelas, baús, progresso);
  quem tinha vencido o 18 vai para o 34. Baús agora depois dos níveis 6, 13, 23 e 33 (`BAUS`). Teste `node migra.mjs`. Robôs: todos os 20 níveis novos vencidos, sem erros.
  Falta: capa/texto do cartão ("18 níveis"), cache do sw.js e Etapa 7 (publicar, só com OK).

## Pedido de 05/12/2026 (Marcelo): modos virais maiores, 10 fases cada, tirar o Arremesso
Ele gostou dos níveis, mas achou os modos pequenos/lentos. Pedidos: (1) mínimo 10 fases em cada modo viral; (2) mecânica maior, mais viva e viciante,
cenários amplos; (3) Buraco do Mago lento e "não acompanha o dedo": corrigir primeiro; (4) tirar o modo de "ir atirando" (Arremesso/canhão) do jogo
(guardar código em guardados/, ajustar NOVO_N/renumeração, BAUS, testes). Combinado: um modo por vez, testar com robô, nada de commit/cache sem OK.
- **Buraco do Mago v2 feito (05/12/2026, sem commit):** mapa 30x40 com câmera que segue o portal; portal corre até o dedo (VMAX 16+2,4·raio, ganho 11/s, no
  toque fica 52 px acima do dedo); 13 tipos de coisas (moeda, gema, espada, barril, caixote, baú, árvore, estátua, torre, casa, moinho, castelo, ampulheta) com
  InstancedMesh (um desenho por tipo, ~100–300 peças, 60 fps no celular simulado); 10 cenários por tema (vila, feira, fazenda, floresta, deserto, neve, vulcão,
  pântano, cristal, covil); chefe com vida = fração do valor total (`chefe: {frac}`); números "+N", "MAIOR!", tremor de tela, portal vai para a frente do dragão no
  bombardeio (bolas agrupadas em até 40). 10 níveis: 8, 20, 28, 35 (já existiam, dados novos) + 39–44 (novos, no fim da lista por enquanto). Robô (`buraco.mjs pasta nivel [celular]`)
  vence todos com 3 estrelas. Falta na etapa final: intercalar os níveis novos no mapa e migrar o salvamento (v4→v5), junto com a retirada do Arremesso.
- **Portões Reais v2 feito (05/12/2026, sem commit):** 10 níveis (5, 18, 27, 34 com dados novos + 45–50 novos no fim da lista por enquanto). Ponte mais larga (3,6), tropa mais rápida (7/s, 10 toques/s),
  portões de 2 ou 3 raias, **inimigos** (bloco de soldados vermelhos: 1 súdito derruba 1) e **lâminas giratórias** que balançam (matam quem passa), 8 temas de cenário (ponte, floresta, deserto, neve,
  pântano, vulcão, cristal, covil) com céu, água/lava, árvores dos lados e castelo ao fundo. Trilhas longas (chefe além de -36) têm câmera por etapas (avança quando a cabeça da tropa passa do fim da etapa).
  Teste: `portoes.mjs pasta nivel [celular] [semfoto]` (HP=99999 mede o dano máximo; o robô desvia das lâminas). Robô vence os 10 (o 50 é o mais difícil e às vezes perde).
- **Puxe o Pino v2 feito (05/12/2026, sem commit):** 10 níveis (11, 22, 29, 36 já existiam + 51–56 novos no fim da lista por enquanto, gerados por sorteio e checados pelo verificador: todos têm solução, a menor pede 2 a 5 pinos). 6 cenários (castelo, masmorra, gelo, deserto, vulcão, céu) com cor própria de parede, fundo e luz; tochas piscando; pilha de ouro ao lado do Rei que cresce a cada moeda; faíscas nos pinos e no ouro, brasas na lava, fumaça quando a lava queima ouro, poeira ao virar obsidiana, estouro verde quando a lava mata um monstro (com tremor de tela e fala do Rei). Motor: eventos (e.ev) só no jogo; vitória e derrota no mesmo passo agora conta vitória (igual ao verificador). Testes: verifica-pino.mjs e pino.mjs pasta nivel [celular] (vence 51–56, 11, 22, 36; 60 quadros/s; ERRADO=1 testa a derrota).
- **Torre Esmagadora v2 feita (05/12/2026, sem commit):** 10 níveis (16, 25, 32, 38 já existiam + 57–62 novos no fim da lista por enquanto, de 16 a 34 anéis). 7 temas (céu, poente, noite, gelo, doce, vulcão, espaço) com céu, cores dos anéis e nuvens próprios; cristais flutuando em volta da torre; **anéis que giram sozinhos** (gira: [chance, velocidade], fica mais comum nas fases altas) — o buraco muda de lugar enquanto se desce; rastro dourado/de fogo quando a bola esmaga. Robô (torre.mjs) vence os 10 com 3 estrelas, 60 quadros/s, sem erros. O robô é perfeito: a dificuldade real só se sente no celular.
- **Saída Real v2 feita (05/12/2026, sem commit):** a pedido dele, cenário maior e veículos menores: pátios de 7x7 até 10x10 (10 a 32 veículos), todos gerados por gera-saida.mjs e conferidos (todos saem, sem ciclos; toques mínimos 5 a 15, limite = mínimo + 3; só toque em veículo livre gasta toque). 10 níveis (14, 24, 31, 37 com pátios novos + 63–68 no fim da lista por enquanto). 6 temas (reino, outono, deserto, neve, vulcão, noite) com céu, chão, pátio, árvores/cactos/pinheiros/rochas grandes em volta, 4 torres com bandeira e folhas/neve/brasas caindo; veículo recém-liberado pisca verde (dica visual). Robô (saida.mjs) vence os 10 com 3 estrelas, 60 quadros/s, sem erros.


## 05/12/2026 — Arremesso retirado e mapa de 64 níveis
- O Arremesso (canhão) saiu do jogo: código, níveis, estilo e música ficaram em guardados/ticos-crown-arremesso (nada apagado). O reforço "canhão" das joias continua.
- 64 níveis: Joias/Resgate (14) espaçados e 5 modos virais com 10 níveis cada, intercalados em dificuldade crescente (primeira aparição: Portões 5, Buraco 7, Pino 9, Saída 11, Torre 14). Baús depois dos níveis 8, 20, 34, 48 e 62.
- Salvamento v5: V4_V5 e RENUMERAR_V5 (niveis.js) levam estrelas, baús e progresso de v3 e v4 para a ordem nova; níveis do Arremesso perdem as estrelas e o progresso passa ao próximo nível; quem venceu um nível tem o seguinte aberto. Teste: node migra.mjs.

## 23/12/2026 — v1.8: 300 desafios em 15 mundos e visual novo (pedido do Marcelo)
- **Mundos** (`fonte/cenarios.js` + `MUNDOS` em niveis.js): 15 mundos de 20 desafios (Vila Real, Floresta, Vale Nevado, Praia, Cerejeiras, Fundo do Mar, Outono, Cogumelos, Deserto, Doces,
  Aurora, Cristal, Nuvens, Lua, Dragão) e lugares de visita (feira, festa, vulcão…); dia, tarde e noite; céu, clima, água e sombras iguais em todos os modos.
- **Novidades de jogo:** gosma que cresce (joias), lava e cristais (resgate), portão que corre (portões), ovelhas e bombas (buraco), anel de ferro (torre), dragão dormindo (saída), barril de pólvora (pino).
- **Mapa novo** pintado por mundo, tela "Mundos", cartão do nível com a paisagem, baús até o 300.
- **Níveis 65–300** em `fonte/niveis-novos.js`, feitos por `gera-300.mjs`; força dos chefes e jogadas medidas por robô (`calibra-300.mjs medir`, valores em `calibra.json`). `gera-300.mjs aplicar` refaz só os
  sem medida; `gera-300.mjs` sem nada refaz TUDO. Conferir: `calibra-300.mjs conferir 1 150` e `151 300` ao mesmo tempo (~1 min cada).
- Salvamento v6: os 64 primeiros continuam no lugar; quem tinha vencido o 64 segue no 65 (`migra.mjs`). Nível 54 suavizado.
- Testes: `vitrine.mjs` (fotos e quadros por segundo), `fluxo.mjs` (mapa, Mundos, jogar, vencer, baú, com toques reais). Falta: OK para publicar (commit só deste jogo + cache do sw.js).

## Repaginada sombria — etapa A (23/12/2026, sem commit, sem publicar)
- Só as fases de joias e resgate do mundo 1 (níveis 1, 2, 3, 4, 6, 10, 16) têm o visual e o tamanho novos. O rei, os botões, as joias, os combos e a Fúria já valem no jogo todo.
- `fonte/sombrio.js` (fotos, fogo, corvos, reflexos), `fonte/patio.js` (cenário 3D de tela cheia), `fonte/rei.js` refeito, `js/trava-zoom.js` (contra o zoom de dois toques).
- Fúria: `usarFuria()` em `tabuleiro.js`, 6 alvos na meta + 8 ao acaso. Trocar peças enquanto outras caem: `trocaJunto()`.
- Medir jogadas do robô sem gravar: `node calibra-300.mjs contar 1 20 joias,resgate`.
- **Retomada:** com o OK dele, etapa B (outros 6 tipos, mapa e 14 mundos), C (fases maiores e 300 recalibrados), D (sons, capa, versão, publicar).

## Repaginada sombria — etapa B (23/12/2026, sem commit, sem publicar)
- Visual da etapa A levado para os 15 mundos (`cenarios.js`: nomes, cores, árvores, céu, água), o pátio 3D em todas as fases de joias, os outros 6 tipos de fase e o mapa. Regras, fases e dificuldade não mudaram.
- `sombrio.js`: `fotografar`/`MF` (grão e relevo de foto em qualquer peça), `esculpir` (monstros de pele lisa), `Retrato` (3D para figura do mapa e cartões), `aquecer` (prepara os materiais em segundo plano). `criaturas.js`: ogro, dragão, cavalo, Rei pequeno, diabrete.
- Cuidado: conta inválida num material (pow de negativo, normalize de zero) apaga a tela inteira por causa do brilho; usar clamp.
- `window.__semFoto` faz os robôs pularem as fotos dos cartões.
- Falta olhar na etapa D: primeira abertura do resgate parada ~3 s no cartão (só na primeira vez) e textura de etiqueta que fica na memória a cada abertura.
- **Retomada:** com o OK dele, etapa C (fases maiores e 300 recalibrados) e D (sons, capa, versão, publicar).

## Repaginada sombria — etapas C e D (23/12/2026, v1.9)
- **C, fases maiores:** joias até 10×13, resgate 10×12, pátio da Saída até 10×13 (retangular: `m` em niveis; `NucleoSaida.criar(N, vs, M)`), castelos do Pino até 3×3 e 4×2 câmaras, torres até 42 andares,
  pontes até 5 etapas e mapa do Buraco 34×50. Os primeiros níveis continuam fáceis (1, 2, 3, 4, 5, 6, 8, 10 e 16 acertados à mão). A numeração não mudou: o progresso salvo vale igual.
- **300 recalibrados** com o robô (`calibra.json`): joias e resgate com 10 a 20 partidas por fase, percentil 90, teto de 46 jogadas; portões e buraco com 5 medidas.
  Comandos: `calibra-300.mjs medir 65 300 "" 2` → `gera-300.mjs aplicar` → `gera-300.mjs aplicar64` → `montar.mjs` → `calibra-300.mjs conferir 1 100` (depois 101 200 e 201 300).
  `LIM` = tempo máximo em ms; `TUDO=1` mostra cada nível. Não rodar `gera-300.mjs maior64` de novo.
- **Cuidado com o robô:** se duas janelas caem na mesma página (porta sorteada igual), os dois robôs brigam e reprovam dezenas de níveis bons. Agora ele avisa e para: é só rodar de novo.
- **D, sons:** `som.js` refeito (eco de salão, sino, trompas, alaúde, vento, estalos de fogueira; temas em tom menor); fica mudo com a tela apagada. Teste: `sons.mjs` (mede o volume de tudo).
- **D, memória:** a figura da etiqueta agora é descartada (`userData.proprio` em cenarios.js). Teste: `memoria.mjs memoria`.
- **D, primeira abertura do resgate:** luz da tocha sempre na cena, `aquecer(..., true)` para a tela, e `ensaiar()` em jogo.js, que prepara as peças com o mapa já aberto. Teste: `memoria.mjs resgate`.
- **D, deitado e PC:** Pino e Saída ficam afastados do painel; o pátio é visto de lado na tela deitada.
- **D, capa:** `capa.mjs pasta gravar` (com o computador folgado; sobrecarregado, sai com o tabuleiro incompleto).
- **Testes da montagem final:** robô venceu os 300 (`conferir`, sem erros); `fluxo.mjs` celular e pc; `saida.mjs` 63 e `pino.mjs` 21 com `DEITADO=1` (toque real, celular deitado); fotos em 320×568, 568×320, 667×375 e PC
  (`vitrine.mjs pasta celular:320x568 0 4 64`); `migra.mjs`; `sons.mjs`; `offline.mjs` (menu → jogo sem internet).
- **Retomada:** v1.9 PUBLICADA em 23/12/2026 (a09bd11, cache v168.2) e conferida no site com `offline.mjs pasta https://marcelokielwagen.github.io/JogosOffline/`. Aguardando o teste dele no celular: fluidez, primeiro resgate e sons.

## v2.0 (24/12/2026): só joias e resgate — PUBLICADA em 24/12/2026 (cache v182), aguardando teste no celular
Pedido dele, depois de ver fotos dos 15 tipos: tirar Portões Reais, Buraco do Mago, Puxe o Pino, Torre Esmagadora e Saída Real.
- Código, testes e gerador antigos em `guardados/ticos-crown-5-desafios` (LEIA.md diz como voltar). As menções acima a esses modos são históricas.
- Continuam 300 fases: as 85 de joias e resgate ficaram iguais e no mesmo número; as outras 215 foram refeitas por `gera-joias.mjs`
  (204 joias e 96 resgates no total, nunca dois resgates seguidos; lava só depois da 74 e gosma só depois da 91). Salvamento continua v6, sem renumerar.
- Refazer: `gera-joias` → `montar` → `calibra-300 medir 1 300` (até não faltar) → `gera-joias` → `montar` → `calibra-300 conferir 1 300`.
