# AetherDrift: Solar Valley — plano e ponto de parada

Jogo 3D contemplativo e claro, **só de voo**: o planador salta de um cume e desce devagar por vales grandes
(rio em degraus, lagos, cachoeiras, florestas, montanhas, névoa no fundo do vale), sobe em espirais de vento
e chega à coroa de luz do próximo cume. Arcos de luz pelo caminho são opcionais.
Sem relógio e sem queda: o vento de baixo nunca deixa o planador encostar no chão ou na água.

## Histórico
- 26–27/11/2026: versão antiga (andar, carro e voo; 3 fases com quebra-cabeças). Marcelo não gostou do boneco andando
  nem do carro e pediu só o voo contemplativo, com cenário mais bonito (inspirado no Nascente), começando por saltar de montanhas.
- **27/11/2026 — refeito do zero (só voo).** Arquivos antigos (`jogador.js`, `elementos.js`, `fases.js`, `fase2.js`, `fase3.js`) apagados;
  estão no Git até o commit 12f8e9c (fase3.js nunca foi para o Git).

- **27/11/2026 (2ª rodada)** — pedido dele: salto do cume, passar por baixo da cachoeira, cenário igual ao Nascente, com corredeiras e aquedutos.
  Feito: aquedutos de pedra creme cruzando o vale (vão central largo sobre o rio, água correndo em cima e cortina de água caindo do arco central;
  atravessar dá respingos na tela e som), corredeiras (degrau com 'c': descida longa com espuma e pedras no rio), 1º vale virou **Vale das Fontes**
  no estilo Nascente (terra clara, verde só perto da água, oliveiras e ciprestes). 2 aquedutos e 2 corredeiras em cada vale.

- **27/11/2026 (3ª rodada)** — pedido dele: mais vegetação, cachoeiras no meio das montanhas estilo Suíça, vales lindos, mais vida e aves.
  Feito: vale novo **Vale das Cascatas** (2º da lista: fundo plano e verde, paredões altos de pedra, 12 cascatas descendo pelas encostas, casinhas e vacas);
  cascatas nas encostas também nos outros vales (4, 5 e 7); mais árvores e moitas nas margens; ovelhas e casinhas no Vale das Fontes;
  aves: bandos maiores, andorinhas rente ao rio, águias planando e um bando que de vez em quando voa ao lado do planador.
  Piloto do vento mergulha mais forte quando está alto demais e se alinha antes de cada vão.
- **27/11/2026 (4ª rodada)** — ele não gostou das bolinhas amarelas (brilho das espirais de vento e pólen): tiradas; agora 2 águias girando mostram cada espiral do caminho.
  Menos pássaros; mais cascatas (7/20/8/12); montanhas mais verdes (pedra só no mais íngreme, musgo em volta das cascatas); mais pedras (também ao lado dos riachos);
  fumacinha nas chaminés, casinhas também nos Lagos do Céu, barquinhos a vela nos lagos largos. Espirais extras ficam longe do caminho.
- **27/11/2026 (5ª rodada)** — asa mais real com piloto: asa-delta com vela listrada e varetas, tubos de alumínio, mastro e cabos, trapézio;
  piloto de capacete deitado na cadeirinha segurando a barra (de pé no cume antes de saltar, inclina o corpo nas curvas). Câmera um pouco mais alta e perto.
- **27/11/2026 (6ª rodada)** — mais casas com quintal (cerca com portão, horta, árvore de fruta, galinhas), vacas/ovelhas/cabras com pernas e cavalos,
  casas também no Entardecer; cascatas: Fontes 10, Cascatas 30, Entardecer 12, Lagos 18.

## O que existe agora
- **4 voos (vales), todos abertos desde o início:** (o Vale das Cascatas é o 2º)
  1. Vale das Fontes — estilo Nascente: terra clara, oliveiras e ciprestes, 3 cachoeiras, 2 corredeiras, 2 aquedutos, Arco de Pedra, Oliveira Anciã, Lago Espelho.
  2. Desfiladeiro do Entardecer — mesas de arenito em degraus, árvores de outono, 4 cachoeiras, Janela do Desfiladeiro, Bordo Dourado.
  3. Lagos do Céu — picos com neve, lagos turquesa largos, mar de nuvens baixo, Portal de Gelo e Pedra, Lariço Antigo.
- Cada voo: 4 cumes (salta do 1º; passa pela coroa de luz do 2º, 3º e 4º). Cada trecho: mergulho até o rio, arcos de luz
  baixinho sobre a água, espiral de vento perto do próximo cume (sobe sozinha girando), coroa de luz no topo.
- Lugares para descobrir (cachoeiras e especiais): aviso com nome e frase.
- Controles: ← → curva · ↑ mergulha · ↓ sobe · Espaço segurado sobe com o vento · V "deixar o vento levar" (piloto pela rota)
  · arrastar gira a câmera · roda do mouse aproxima · M som · Esc voos. Toque: joystick + botão de subir + botão do vento.
- Progresso em `localStorage['aetherdrift-voos']` = { id: { feito, arcos, lugares } }.

## Como funciona
- Editar em `ferramentas/aetherdrift/fonte/` e rodar `node ferramentas/aetherdrift/montar.mjs`
  (gera `jogos/aetherdrift/index.html`, arquivo único com o Three.js dentro; abre sem internet).
- `som.js` áudio (pad lídio 432 Hz, brisa, cachoeira, sinos) · `mundo.js` relevo 2 km (rio com degraus e lagos, campo de distância ao rio,
  cumes em cone), malha do terreno com cor por vértice, água animada, vegetação em blocos instanciados, pedras, flores, nuvens
  (um desenho só, sempre de frente), cordilheiras ao longe, pássaros, pólen, névoa do vale (`comNeblina`) ·
  `planador.js` modelo e voo (chão macio, térmica em espiral, borda que traz de volta, rastros) · `dados.js` os 3 vales (VOOS) ·
  `voos.js` peças (ArcoLuz, Termica, Cume com coroa e coluna de luz, borrifo de cachoeira, arco de pedra, árvore anciã),
  posição dos cumes e rota de cada trecho · `jogo.js` laço, câmera, controles, telas, piloto do vento.
- **Novo vale:** um item a mais em `VOOS` (dados.js): pontos do rio, degraus (t, nível, 'c' = corredeira), lagos, cumes (t, lado, altura, nome), cascatas ({ qtd, nomes }), vilarejo (casas e bichos), trechoAqueduto (em qual trecho vai o 1º aqueduto), aquedutos (nomes; a posição é escolhida sozinha perto do fim do 1º e do último trecho, num trecho reto do rio), cores (`aridez: 1` = estilo Nascente).
- Teste no console: `__ad` e `sim(segundos, entrada)`; `__ad.alternarPiloto(true); sim(200)` faz o voo inteiro sozinho.
- Capa: `node ferramentas/aetherdrift/capa.mjs`. A cada mudança, subir a versão do `sw.js`.

## Próximos passos possíveis (só com o OK do Marcelo)
- Testar no celular (desempenho: 300 segmentos de relevo e ~9.000 tentativas de árvore no toque).
- Mais vales; hora do dia mudando devagar; modo foto.

## Visual realista (22/12/2026, v1.6)
- `fonte/natureza.js`: textura de ruído, erosão das montanhas, sombra do vale calculada ao abrir, serras ao longe, árvores com folhas, pedras e texturas das casas/aquedutos.
- `fonte/mundo.js`: ar (perspectiva azulada/dourada), céu com nuvens altas, água com reflexo das montanhas, chão pintado ponto a ponto, nuvens iluminadas.
- Folhas detalhadas só perto da câmera (`Q.folhas`); chão e céu são desenhados por último para poupar o celular.
- Conferir: `node ferramentas/aetherdrift/voar.mjs [celular]` (voo guiado nos 4 vales) e `node ferramentas/aetherdrift/fotos.mjs <pasta> [celular] [vales]`.

## Parapente e vida nos vales (23/12/2026, v1.7)
- `planador.js`: parapente no lugar da asa-delta (vela com gomos, linhas, selete, corrida de decolagem, pouso, balanço de pêndulo). C ou o botão do olho = visão do piloto.
- `fotos.js` + `fonte/fotos/`: árvores e chão vindos de fotos (Poly Haven, CC0), geradas no Blender por `estudio/arvores.py`, `estudio/chao.py` e `estudio/juntar.py`.
- `gente.js`: pessoas animadas. `situacoes.js`: piquenique, festa, casamento, pesca, lavoura, camping, pipas e futebol, pastor, praia, campo de pouso, balões, caiaques, outros parapentes e o amigo que voa ao lado.
- Depois do último cume a seta aponta o campo de pouso; pousar devolve o botão "subir e decolar de novo".
- Conferir: `voar.mjs [pc|celular] [vales]` (inclui o pouso), `olhar.mjs <pasta> <vale> <vistas>` (fotos de cada situação), `custo.mjs` (peso de um quadro), `fps.mjs` (rodar sozinho).
