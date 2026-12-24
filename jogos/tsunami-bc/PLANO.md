# Tsunami em Balneário Camboriú: ponto de retomada
Sobrevivência 3D em primeira pessoa. Quatro fases, com OK do Marcelo entre elas..

- [x] **Fase 1** (23/12/2026): cenário, abertura aérea que desce até a cadeira, cerveja, andar e correr até os prédios.
- [x] **Fase 2** (23/12/2026): pessoas, futevôlei/frescobol, mar recua, onda arremessa o navio, pânico e empurrões, olhar para trás.
- [x] **Fase 3** (23/12/2026): abrigos sorteados por partida com pistas, fôlego e distância da onda na tela, finais.
- [x] **Fase 4** (23/12/2026, publicada na v1.4): som (Web Audio) e ajuste de FPS no celular.

## Decisões
- Ele pediu que o canto da roda-gigante com o molhe apareça "que nem nas fotos": a cadeira fica perto dele (`CADEIRA`) e a abertura copia a vista aérea.
- Prédios, lojas e cerveja com nomes inventados. As fotos dele são só referência.
- Sombreamento de cantos (`cantos`) desligado: escurece o mar, que é deformado no sombreador.

## Mapa
- `cena/mundo.js`: medidas, alturas, curva da orla (`orla(s,z)`), posições. s > 0 = sul, z < 0 = mar.
- `cena/lote.js`: `Lote` junta peças paradas; `espalha` faz cópias por trecho. `cena/organico.js`: formas do corpo (serve para as pessoas).
- `cena/{ceu,mar,praia,avenida,predios,marcos}.js`: cenário. `TERREO` em predios.js = os 10 prédios com entrada. `M.navio` = navio separado. `M.colisores` = obstáculos.
- O perfil da areia está em `mundo.js` e repetido no sombreador de `mar.js`: mudar nos dois.
- `jogador/{controles,camera,corpo}.js`. Na página, `jogo.ir(x,z,olhar,altura,sentado)` leva a qualquer ponto.

## Conferir (`ferramentas/tsunami-bc`)
`fotos.mjs <pasta> [pc|celular|deitado] [vistas]`, `andar.mjs [celular|pc]`, `custo.mjs [celular|pc]`, `peso.mjs`, `tempo.mjs`.

## Fase 2 (feita em 23/12/2026)
- `gente/boneco.js`: 4 corpos (homem, barrigudo, mulher, criança), 13 ossos numa textura; roupa/rosto pintados no sombreador; 2 níveis de detalhe.
- `gente/poses.js`: todas as poses (ângulos). `gente/multidao.js`: quem está na praia (168 no PC, 91 no celular), frescobol, futevôlei, pânico, tombos, empurrões; `PORTAS` = para onde correm (base dos abrigos da Fase 3).
- `cena/onda.js`: linha do tempo `TEMPO` (segundos desde o recuo -> distância), parede de água, borrifo, navio, objetos carregados (`M.soltos`). `W.frente()` = até onde a água já pegou.
- Roteiro em `principal.js`: 26 s de calma, recuo, alarme aos 10 s, onda na linha d'água aos 38 s e nos prédios perto dos 48 s. Correndo direto, chega-se aos prédios entre 30 e 38 s: sobram ~10 a 18 s para achar abrigo.
- Final provisório (tela `#fim`): Fase 3 troca pelos abrigos. Fôlego/HUD também ficam para a Fase 3. Som: Fase 4.
- Armadilhas: pow(0,x) vira NaN na placa e abre buraco na onda; véu em HTML sobre a tela travava 0,3 s (agora é um plano na câmera); a abertura desenha tudo uma vez para não engasgar na fuga.
- Testes: `cenas.mjs` (fotos num instante), `fuga.mjs` (partida acelerada), `partida.mjs` (tempo real), `engasgo.mjs` (quadros lentos), `bonecos.mjs` (vitrine de poses). `andar.mjs` é da Fase 1 (a onda chega durante o teste).

## Fase 3 (feita em 23/12/2026)
- `abrigos/sorteio.js`: 12 abrigos, sorteio (2 ou 3 salvam, sempre um perto, nunca a mesma combinação seguida) e textos dos finais. `nunca: 1` = jamais salva. `aco` e `servico2` ficam longe demais da cadeira, por isso nunca salvam; `dourado`, `pontal` e `obra` exigem sair cedo.
- `abrigos/pistas.js`: placa verde, porta, corrente, entulho, ferrugem, rachaduras. `cenarios.js`: escada, elevador e depósito por dentro (y=-420). `cheia.js`: cidade alagada. `finais.js`: as cenas.
- Fôlego em `jogador/camera.js`: acaba em ~21 s correndo, volta em ~8 s andando; sem fôlego fica lento e a câmera balança.
- Colisões: árvore, poste e banco fazem contornar; carro freia antes do jogador (antes prendia de frente e arrastava 80 m).
- Testes novos: `finais.mjs`, `pistas.mjs`, `abrigo.mjs` (tempo real), `alcance.mjs` (dá tempo?), `trava.mjs` (fica preso?), `sorteio.mjs`. Medir quadros SEM tirar foto no meio: a foto causa quadro lento falso.
- `window.jogo.forca(id, desfecho)` escolhe o resultado de um abrigo.

## Fase 4 (feita em 23/12/2026)
- `som/receitas.js`: todos os sons calculados (nenhum arquivo). `som/oficina.js`: fabrica numa tarefa paralela (~3 s, sem alongar a abertura). `som/som.js`: mistura por momento; escolha do botão em `jo:tsunami:som`; tecla M.
- Armadilhas: filtro com valor quase zero fica 6x mais lento (zerar abaixo de 1e-15); o eco (Convolver) exige a taxa do aparelho; só dá para LIGAR o som depois de um toque.
- Engasgo de 0,3 s no alarme: era a barra de fôlego animada com `transform` sobre o 3D. NÃO usar transform/transição em elemento por cima da tela 3D: usar largura/posição.
- Sombras em quadros alternados (celular: 1 em 2; qualidade baixa: 1 em 3) e pessoas distantes animadas na metade do ritmo: quadro ~25% mais leve com processador 4x mais lento.
- Testes novos: `som.mjs` (volume por segundo), `botao.mjs`, `culpado.mjs` (o que rodava no quadro lento), `alarme.mjs`, `lento.mjs`, `compara.mjs` (liga/desliga cada parte na mesma página; é a medição confiável com a máquina ocupada).
- Ao publicar: cartão em "Ação", capa, lista do sw.js (incluir `som/`, `abrigos/`), conferir os arquivos do commit.

## v1.5 (publicada em 23/12/2026)
Pedidos dele: botão de voltar, latinha virada certo com líquido, tontura, gritos em português, onda mais lenta com mais abrigos perto, torres gêmeas (Yachthouse), craque da embaixadinha e jet ski.
- **Onda**: `CHEGA = 56` em `cena/onda.js` (segundo em que toca a areia) manda em tudo: som, finais, multidão e testes contam a partir dele. Substitui os 38/48 s das fases 2 e 3.
- **Abrigos**: 15 (novos `flat`, `escadaH`, `anexo`), 7 com `perto`. O sorteio salva 4 a 6, sempre 3 ou mais perto.
- **Tontura**: `J.alcool`/`J.tont` em `jogador/camera.js`; o sombreador final do jogo é trocado em `principal.js` (NÃO mexer em `lib/visual`). "Reduzir movimento" desliga o balanço e a visão dupla.
- **Gritos**: SÓ as quatro frases dele. `som/vozes.bin` é feito por `ferramentas/tsunami-bc/vozes/` (`gera.ps1` = vozes do Windows, `grita.py` = estica as vogais e transforma em grito); `som/vozes.js` abre.
- **Craque**: camisa amarela 10, inspirado, sem nome nem rosto de pessoa real. Não trocar isso.
- **Torres gêmeas**: `GEMEAS` em `cena/mundo.js`, desenho em `cena/marcos.js`.
- **Jet ski**: `jogador/jetski.js`. Etapas solto, mar, sobe, salto, crista, pulou/caiu. De frente e acelerando sobe; de lado, parado ou torto cai; destroços tiram equilíbrio; perto do prédio aparece "Pular para o prédio!". `W.piloto` alisa a crista perto dele.
- **Vários dedos**: o navegador só gera `click` para um dedo sozinho. Todo botão usado durante a partida passa por `botao()` de `jogador/controles.js` (age no toque; som, recomeço, pular e voltar agem ao soltar). NÃO usar `onclick` direto em botão novo. `C.zera()` solta o direcional no recomeço, na troca de aplicativo e no toque cancelado. Teste: `multitoque.mjs celular|deitado`.
- Testes novos: `gole.mjs`, `jetski.mjs` (acelerado), `jettoque.mjs` (tempo real com toques), `voltar.mjs` (botão pelo menu e direto), `ab.mjs` (custo por quadro contra uma cópia da versão antiga; vale com a máquina ocupada), `programas.mjs` (algo compila no meio da partida?). Com o computador ocupado, usar `LIMITE=280` e no máximo 3 testes juntos.
- **Ao publicar**: pôr no `sw.js` `jogador/jetski.js`, `som/vozes.js` e `som/vozes.bin`, e subir o cache.

## v1.6 (publicada em 23/12/2026)
- **Tia da cocada** (`gente/tia.js`): pedido dele com foto de uma vendedora real. Só a roupa e o jeito foram usados (avental branco, blusa azul, rodilha e bacia); o rosto é inventado e o cartaz "COCADA da tia" também. Saia, bacia e cocadas entram na malha do corpo tipo `tia`; `osso.w` diz o que pintar. Anda por `CAMINHO`, para na frente da cadeira por volta dos 15 s, grita a cada ~7 s e foge segurando a bacia. É a última pessoa criada, para não mudar os sorteios.
- Grito "olhaaaa a cocadaaaaaaa": `grita.py junta <vozes.bin> cocada` acrescenta ao arquivo sem refazer as outras frases.
- **Som da onda**: ele achou o chiado muito ruim e pediu mais pânico. Saiu o ruído branco; entrou `pavor` (multidão montada com as quatro frases dele), `cordas` (sobem de tom com a onda) e ronco/tombos de água sem chiado. `grava.mjs` grava em WAV o que se ouve.
- **Jet ski fácil de ver**: amarelo e laranja, bandeira, placa "JET SKI" sempre do mesmo tamanho (`K.sinaliza`) e aviso na borda (`#setaJet`) quando está fora da tela.
- Corrigido: as raquetes do frescobol iam para a mão da última pessoa desenhada.
- Testes: `tia.mjs`, `verjet.mjs`, `grava.mjs`.

## v1.7 (23/12/2026)
- Ele não viu a tia da cocada (chegava aos 15 s; quem levantava antes a perdia) e não conseguia sair do jet ski (o botão só aparecia devagar e colado na areia).
- Tia: começa perto, para na frente da cadeira aos 5 s e vai atrás de quem está a pé na areia (`vai` em `multidao.js`).
- Jet ski: "Descer" sempre na tela. Na beira desce na hora; longe, volta sozinho até a areia (`K.vem`), com "Cancelar". Botão de pular para o prédio aparece mais cedo e com mais folga nos lados.
- Testes: `desce.mjs`, `visita.mjs`.

## v1.8 (23/12/2026)
- A voz da cocada soava masculina: "a" fechado (406 Hz) e tom de 290 Hz. Agora "a" aberto e tom de mulher gritando; os outros gritos nao mudaram. A frase usa o "a" forte de "cocada" nas partes esticadas.

## v1.9 (publicada em 24/12/2026)
- **Pessoas**: corpos do MakeHuman (CC0) em `gente/gente.bin`, peles e cabelos em `.webp`; receita em `ferramentas/tsunami-bc/gente` (fontes fora do repositório, em `Projetos/Estudio-Gente`). A tia da cocada é morena, de cabelo escuro.
- **Carrões** genéricos (`cena/carroes.js`) com ronco e turbo gravados (`som/carros.bin`, Freesound CC0: 659544, 339137, 457560, 505321, 90404, 517738, 659565).
- **Botão "Fazer o L"** na chegada da onda (`jogador/gesto.js`).
- **Hotel Marambaia e bar** ("Temos Capeta, Caipifruta, Caipirinha") em `cena/marambaia.js`; **FG** na torre Azul Infinito, em letras próprias. As duas marcas foram pedido dele.
- **Sem coqueiros** (pedido dele): só sombreiros (chapéu-de-sol). Banquinhos de madeira de dois lugares na calçada e no calçadão. Nada disso na frente de abrigo, faixa ou bar (`livre` em `avenida.js`).
- **Entradas**: escada 3D atrás das portas (`abrigos/escada.js`), saguão com balcão, sofá e elevadores; as pistas continuam as mesmas.
- **Controles**: metade esquerda da tela anda, empurrar até a borda corre, um dedo só já vira o corpo; vista mais aberta.
- **Pendente**: vozes gravadas por ele (`ferramentas/tsunami-bc/vozes/`). "Faz o L" deve sair de um homem na hora em que começa a correr.
- Testes novos: `empaca.mjs` (ninguém preso na fuga) e `cacaerro.mjs` (muitas partidas ao acaso).
