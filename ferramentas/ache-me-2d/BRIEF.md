# Ache-me — roteiro para criar um cenário

Jogo de **objetos escondidos para adultos**: cenas grandes, densas, nítidas, com clima (escuro/sério ou preto-e-branco).
Nada é clicável para "revelar": **todos os objetos ficam à vista na cena**, camuflados na bagunça. O jogador anda (arrasto), aproxima (pinça/roda) e toca no objeto que a lista de baixo pede.

Dono do projeto: Marcelo. Respostas e textos do jogo em **português do Brasil**. Ele rejeitou a versão infantil/cartoon colorida: queremos algo **sério, denso, detalhado, bonito e desafiador**.

## O que ler antes de começar
1. `ferramentas/ache-me-2d/fonte/cenario-modelo.js` — o contrato do cenário (leia o comentário do topo).
2. `ferramentas/ache-me-2d/fonte/helpers.js` — funções de desenho prontas (`ell, box, poly, line, grad, luz, sombra, rnd`, `add`, `CENARIOS`).
3. `ferramentas/ache-me-2d/fonte/motor.js` — só para entender como os ladrilhos são desenhados (NÃO edite o motor nem outros arquivos).
4. A(s) imagem(ns) de referência indicada(s) no seu pedido (use a ferramenta Read nelas e **estude o estilo**: densidade, paleta, iluminação, tipo de objetos).

## Seu entregável
**Um único arquivo:** `ferramentas/ache-me-2d/fonte/cenario-<id>.js` (o id está no seu pedido). Ele roda dentro de uma função fechada: use `CENARIOS.<id> = {...}`; todos os helpers são globais. Pode declarar funções/constantes próprias no arquivo.

Requisitos do cenário:
- `W: 4000, H: 2400`. O mundo inteiro precisa estar **preenchido de detalhe**, sem áreas vazias ou repetitivas. Pense em "ilustração de jogo de objetos escondidos de loja" (Gardenscapes/Hidden City/June's Journey/Where's Waldo), em vez de um cenário esparso.
- **Densidade:** centenas de peças pequenas e médias (objetos de cenário, texturas, sombras, brilhos), com profundidade: camadas de fundo, meio e frente, sombras de contato, iluminação coerente (luz principal, sombras suaves, vinheta). Use `rnd(semente)` para variação determinística (a cena tem que sair idêntica toda vez).
- **Nitidez:** é tudo vetorial; detalhes pequenos devem valer a pena quando o jogador aproxima (zoom até 8x). Capriche em contornos, reflexos, texturas (madeira, metal, tecido, pedra), pequenos detalhes. Evite blocos chapados sem textura.
- **20 objetos escondidos** (`itens`), nomes em português. Distribuídos por TODO o mundo (não amontoados), em modos mistos: ~8 `icone`, ~6 `silhueta`, ~6 `nome` (o `nome` mostra só o texto na lista: o mais difícil). Cada objeto tem arte própria em `DES.<id>(g)` desenhada **no mesmo estilo da cena** (centrada em 0,0, ~±40 unidades na escala 1; use `s` para ajustar). A mesma função desenha o objeto na cena e na cartela da lista.
- **Desafio justo:** objetos pequenos (≈ 30–90 unidades visíveis; o mundo tem 4000), camuflados por cor e forma parecidas com o entorno, parcialmente cobertos por outros objetos (sempre **pelo menos ~40% visível e reconhecível**, nunca totalmente escondido), girados, com *decoys* parecidos espalhados (ex.: vários livros, várias chaves de formatos diferentes). Alguns fáceis (para dar ritmo), a maioria média, alguns difíceis.
- Os itens entram na pintura por `z` (menor = mais ao fundo). Coloque o `z` do item logo acima do que está atrás e abaixo do que o cobre parcialmente. As peças do cenário também usam `add(z, x0,y0,x1,y1, fn)` — escolha uma convenção (ex.: `z = y` da base do objeto) e use-a em tudo.
- `itens[].r` é o raio do toque em unidades do mundo (≥ metade do tamanho visível; generoso mas não absurdo).
- `par:[t3,t2]` em segundos para 3★/2★ (cena com 20 itens difíceis: algo como `[540, 960]`).
- `ordem`, `nome`, `icone` (um emoji), `desc` (uma frase curta), `corFundo`, `vinheta`.
- **Desempenho:** cada ladrilho (512 px, até 1024x1024 unidades no zoom mais afastado) é desenhado uma vez e guardado. Mantenha o total em até ~6000 peças (`add`) e cada peça barata (evite `shadowBlur`, `filter`, milhares de gradientes por peça; gradiente radial/linear simples é ok). Evite loops gigantes dentro de uma peça. A cena inteira (`montar`) deve montar em menos de ~1,5 s.
- Opcional: `dinamico(g,t,x0,y0,x1,y1)` com efeitos baratos animados (chama de vela piscando, poeira, ondas) — só se acrescentar clima.

## Ferramentas (rode a partir de `ferramentas/ache-me-2d/`)
- Montar só o seu cenário: `node montar.mjs --cen <id> --out ../../jogos/ache-me-2d/_dev-<id>.html`
- Fotografar: `node render.mjs <id> ../../jogos/ache-me-2d/_dev-<id>.html <pasta-de-fotos> x,y,zoom x,y,zoom ...`
  - gera `visao.png` (cena toda, 1600x900) e `detalhe-N.png` para cada `x,y,zoom` (centro em coordenadas do mundo; zoom 1 = 1 unidade por pixel; use 1.5 a 4 para ver detalhes).
  - Variáveis: `DPR=2` (mais resolução), `MOVEL=1` (tela de celular).
  - Pasta de fotos: use uma pasta dentro de `C:/Users/Minhoca/AppData/Local/Temp/claude/720b0d1584418be3/608ee725-731e-421b-9e51-27e5ecdb39ce/scratchpad/<id>/`.
  - Imprime "erros: nenhum" quando não há erros de JavaScript no console.
- Depois de fotografar, **olhe as imagens com Read** e critique com honestidade: está denso? bonito? sério? comparável à referência? Itere **várias rodadas** (mínimo 4) melhorando o que estiver fraco antes de entregar. Confira também se cada um dos 20 objetos está visível/identificável no zoom (fotografe cada objeto de perto: o centro `x,y` dele com zoom 3).
- Cuidado: não edite `motor.js`, `helpers.js`, `base.html`, `estilo.css`, outros `cenario-*.js` nem arquivos fora de `ferramentas/ache-me-2d/fonte/cenario-<id>.js` e das suas fotos/`_dev-<id>.html`. Não faça commit.

## Ao terminar, responda com (curto)
- caminho do arquivo e do `_dev-<id>.html`
- lista dos 20 objetos (id, nome, modo, posição x,y, nível de dificuldade)
- caminhos das melhores fotos (visão geral + 3 a 4 detalhes)
- número aproximado de peças e tempo de montagem; qualquer limitação do motor que atrapalhou
