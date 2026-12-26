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
- **Torres gêmeas**: `GEMEAS` em `cena/mundo.js`, desenho em `cena/torres.js`.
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

## v2.0 (feita em 24/12/2026, aguardando OK para publicar)
Pedidos dele: cocada mais tarde, voz no "Faz o L", ouvir os gritos, mais tempo antes da onda, mapa maior, comprar bebida, soco do craque, parapente caindo, carros mais altos, vozes menos robóticas e jet ski estilo Sea-Doo.
- **Calma** de 150 s (`CALMA` em `principal.js`; era 26). A tia só anda aos 6 s e só fala aos ~14 s.
- **Mapa**: `daOrla(x,z,s)` é o inverso de `orla(s,z)`. O jet ski guarda K.x/K.z/K.h na orla e vai até z=-1500 (atrás do navio) e s=1500; `barra()` segura no molhe, morro e navio. Mar com malha própria até 1700 m.
- **Jet ski**: `jogador/jetski-modelo.js` (casco, banco, painel que marca km/h). Com a onda vindo, o limite do mar não tira velocidade.
- **Bar**: `BEBIDAS` em `cena/marambaia.js`, carteira de R$ 80 por partida, 4 goles por copo; os botões somem com o copo na mão.
- ~~Soco do craque~~ (trocado, a pedido dele, pela **falta**: a menos de 2,9 m ele cai, rola e levanta a mão; `pose.falta`, `povo.falta`; `falta.mjs`). Sem nome nem rosto real.
- **Parapente**: `cena/parapente.js`, cai entre T 3,5 e 9,5.
- **Sons**: `som/gritos.bin` (`vozes/gritos.py`) tem gritos reais do Freesound, todos CC0: avulsos 393488, 733539, 556976, 574835, 397686, 319258; multidão 486179, 438438, 479895. Substituem os gritos calculados, que ficam de reserva. `som/carros.bin` ganhou `transito`.
- **Vozes**: `som/vozes.bin` refeito com o Chatterbox (MIT, Resemble AI), instalado em `Projetos/Estudio-Vozes` (fora do repositório).
- Testes novos: `novo110.mjs`, `longe.mjs` (onda pega o jet ski em alto mar), `volumes.mjs` (peso de cada som contínuo), `vitrine-jet.mjs`, `folha.mjs`.

### Atrações (24/12/2026, também na v2.0, aguardando OK para publicar)
Pedidos dele com 7 fotos: avião com faixa, helicóptero, ilha, ETs e bondinho.
- **Avião** (`cena/aviao.js`): volta oval sobre o mar com a faixa "Por do Sol, Centro Geriátrico" (o texto se lê dos dois lados; ali não cruza o morro). Sobe quando a onda vem.
- **Helicóptero** (`cena/helicoptero.js`, fuselagem em `cena/casco.js`): chega aos ~22 s, para na areia (`DESCE`), o homem desce de corda até ~33 s e passa a andar e acenar (`visita` em `multidao.js`, num = 20 na roupa). Careca, camisa verde e calça amarela; **rosto inventado, sem nome**: não copiar o de pessoa real.
- **Ilha** (`cena/ilha.js`, `ILHA` em `mundo.js`): ele pediu no meio da enseada, à direita, não na frente do navio. O jet ski contorna.
- **ETs** (`gente/ets.js`): seis, num = 30 na roupa; passeiam na beira, param e dançam na frente da cadeira.
- **Fim da praia** (`FIM` em `mundo.js`): a pedido dele, depois das torres gêmeas acabam os prédios e vem o morro, com a estação e o bondinho (`cena/bondinho.js`). De longe as cabines crescem até 3,4x para serem vistas. O jet ski agora vai até s=1700.
- **Figura do capacete de chifres** (`gente/chifres.js`, num = .35 pinta o rosto mais velho): passeia na beira e acena. Rosto inventado, sem nome.
- **Bicicletas FG e patinetes azuis** (`gente/rodas.js`): gente andando na ciclovia (sobe até a estrada) e pontos de parada no calçadão. Braços e pernas se ajustam sozinhos a cada corpo; na fuga largam tudo e correm.
- **Estrada da Rainha, praça e bombeiros** (`cena/rainha.js`): a avenida acaba em s=-236 e sobe o morro ao lado da roda-gigante; `corta` abre o relevo, os carros continuam por ela.
- **Senna Tower** (`cena/senna.js`, `SENNA` em `mundo.js`): 600 m, antes das torres gêmeas para quem olha da cadeira. Testes: `rainha.mjs`.
- Testes: `atracoes.mjs`, `somatracoes.mjs`. Custo no celular simulado: cerca de 1 ms a mais por quadro.
- **Ao publicar**, incluir no `sw.js`: `cena/{casco,aviao,helicoptero,ilha,bondinho,parapente,rainha,senna}.js`, `gente/{ets,chifres,rodas}.js`, `jogador/jetski-modelo.js`, `som/gritos.bin`, `som/motor.bin`.

## v2.1 (feita em 24/12/2026, aguardando OK para publicar)
Pedidos dele com 4 fotos: avenida de mão única, calçada, rio com ponte, olhar ao contrário, dois quiosques e helicóptero que espera.
- **Avenida** (`Z`, `FAIXAS`, `VAGA`, `CICLO` em `mundo.js`): calçadão de 12,5 m em pedra portuguesa, ciclovia vermelha, duas faixas só no sentido da Estrada da Rainha (-x) e vagas do lado dos prédios. Não existe mais canteiro nem `Z.p2`.
- **Rio e ponte** (`cena/rio.js`, `RIO`): entra entre o molhe e a roda-gigante, passa torto por baixo da avenida e sai entre o Flat e o Marambaia (o hotel não deixa ir reto). Seca quando o mar recua. O jogador pode ir pela avenida até x=-228 (`LIM.ponte`).
- **Quiosques** (`cena/quiosques.js`, `QUIOSQUES`): `balcao` (foto 3) e `casa` (foto 4), virados para a avenida.
- **Olhar**: o olhar vai para onde o dedo vai (antes a paisagem era puxada). Vale no jet ski também. NÃO voltar ao modo antigo.
- **Helicóptero**: para em `ESPERA` até o jogador chegar a `CHEGOU` = 17 m; se a onda vier antes, o homem não desce.
- Teste: `avenida21.mjs <pasta> <olhar|ponte|heli>`.

### Mais 7 fotos (24/12/2026, também na v2.1)
- **Pizza Hot** (`cena/pizzahot.js`, `PIZZA`): esquina da rua, no lugar de parte da vitrine da Moda Praia (o abrigo `moda` continua igual). Letras do letreiro desenhadas por traços. Quem come (`mesa`, `dentro`) foge para os fundos.
- **Posto 5, gazebos, Banana Boat, estrelas, barras, carrinhos de lixo** (`cena/posto.js`). `ocupado()` diz onde não nasce guarda-sol. O guarda-vidas da torre não foge.
- **Vendedor de picolé** (`gente/picole.js`): carrinho empurrado na beira (`VENDE`), para perto do jogador. Da foto NÃO foram copiados nome, telefone, Instagram nem marcas de cerveja.
- **Vôlei** (`gente/volei.js`, quadra `VOLEI` em `praia.js`): rali com manchete, levantada e cortada. **Varredores**: `gari`, num = 16 na roupa.
- Teste: `orla21.mjs <pasta>`.

## v2.3 (25/12/2026)
- **Patinete** (`jogador/patinete.js`): pega um dos azuis estacionados (`gente/rodas.js`, `PP`) e anda pela ciclofaixa em coordenadas da orla (s, z). Na fuga, quem chega ao Iate House (`IATE.s`) se salva; `onda.atraso` faz a onda chegar mais tarde no sul só nessa fuga. Teste: `ferramentas/tsunami-bc/patinete.js` (roteiro da `sessao.mjs`).
- **Terceira pessoa** (`jogador/visao.js`) é a visão padrão a pé; o botão "1ª pessoa / 3ª pessoa" (tecla V) guarda a escolha e some no patinete e no jet ski.
- **Quiosque**: churros, milho e água de coco (`jogador/lanche.js`). **Motos** e a moça de rosa: `cena/motos.js`, `gente/rodas.js`. **Prédios das fotos**: `cena/torres.js`; **lojas**: `cena/lojas.js`; **cabines**: `cena/cabine.js`; **parapentes**: `cena/parapentes.js`.
- Saíram: "Faz o L", parapente antigo, balão do jet ski. **Pendente**: som, que ele não está gostando; vai mandar os originais.

## v2.4 (25/12/2026)
- Voz da vendedora de cocada gravada de verdade: `fala_cocada` em `som/gritos.bin`, feita por `ferramentas/tsunami-bc/vozes/cocada.py`; a boca segue `BOCA` em `gente/multidao.js`. A gravação original não vai para o GitHub.

## v2.5 (25/12/2026)
- **Passada** do boneco em terceira pessoa: `gente/passada.js` (curvas de quadril, joelho e tornozelo; caminhada vira corrida aos poucos). A multidão segue com `pose.anda`/`pose.corre`.
- **Mão vazia** até comprar. `VENDE` em `jogador/lanche.js`: casinha de telhado = churros e milho; balcão de toldo = cerveja, caipirinha e água de coco.
- **Veículos** (`jogador/patinete.js`): qualquer patinete, bicicleta ou moto, parado, caído ou de quem passa (`rodas.derruba`). Batida só com as rodas encostando (`MEIO`); acima de 7 m/s de diferença a pessoa cai.

## v2.6 (25/12/2026)
- **Homem da live** (`gente/live.js`): roupa preta, "Biel Turismo", boné, mochila e celular. Fica 23 m à esquerda da cadeira (seta na tela até ouvir), fala a gravação (`fala_live` em `gritos.bin`, feita por `ferramentas/tsunami-bc/vozes/live.py`) a menos de 6,5 m; a boca segue `gente/boca-live.js`. Perto dele a tia da cocada não grita.
- **Comprar cocada** da tia (`COCADAS` em `jogador/lanche.js`, R$ 8): perto dela aparecem os três sabores; ela para e atende por até 12 s.
- `som.toca` devolve `{segue, para}` para falas compridas.

## v2.7 (25/12/2026)
- **Música original** (`som/musica.bin`, feita por `ferramentas/tsunami-bc/vozes/musica.py`, sem amostra nem melodia de terceiros) no jet ski, patinete, bicicleta e moto: abafada devagar, abre com a velocidade, melodia cheia no turbo (`tocaMusica` em `som/som.js`).
- Na cadeira a visão é em **primeira pessoa**; ao levantar, recua para a terceira (`atras()` em `jogador/visao.js`).
- **Correr** a pé: um toque vai em frente sozinho (`C.auto`), outro para. Vale antes e depois do alarme.
- Com algo comprado na mão a visão é em primeira pessoa até acabar; o botão "3ª pessoa" joga fora o que sobrou (`trocaVisao`).
- Biel maior (1,2) e à vista da cadeira; balões em cima dele e da tia só de perto (`gente/balao.js`), sem seta.
- Saíram as frases gritadas ("socorro", "ai pagé"...) e `vozes.bin`; no pânico ficam só os berros gravados.
- Os ETs param e dançam para o jogador que chega a menos de 7 m.

## v2.8 (visual da foto de referência e parapente)
- **Referência**: foto estilo GTA mandada pelo Marcelo. "Não quero só o painel, gráfico igual também." Prédios não mudaram.
- **Luz e cor**: dia já com nuvens (`tempoFecha`, base .30), fecha de vez com a onda; areia dourada com relevo; onda verde translúcida que enrola, com trechos lisos; navio sobe de pé antes de tombar.
- **Homem**: camiseta com dobras (`dobraP` em `gente/boneco.js`; ajustes só dele usam num = 1), bermuda, chinelo, óculos escuros (`jogador/visao.js`); câmera mais perto. Patinete preto, jet ski branco.
- **Quiosques**: madeira e palha (`cena/rustico.js`), mesmo lugar e formato.
- **Parapente** (`jogador/parapente.js`): 4 na areia; sobe nas térmicas e na frente da onda; pousa na areia, na avenida ou no terraço; finais `voo` e `terraco`.
- **Cocada**: uma mordida rápida em 1ª pessoa (vale na fuga), recupera fôlego; Q joga fora ou recusa a tia.
- **Painel** (`jogador/painel.js`): mapa redondo, fôlego, modos, rótulos nos veículos. F = veículo/entrar, E = comer/sentar, Q = jogar fora.
- Patinete anda no calçadão, na ciclovia e nas duas faixas. Esteira do jet ski: `renderOrder` tem de ser maior que o do mar (8).
- Custo: cerca de 1 ms a mais por quadro que a v2.7 (`ab.mjs`, celular simulado).

## v2.9
- Patinete de volta ao **azul** (pedido do Marcelo); motos elétricas seguem como sempre.
- **Quem está voando de parapente sobrevive**: o vento da onda levanta o parapente por cima dela (`al` em `jogador/parapente.js`); perto da onda não dá para pousar (`longe()`).

## v3.0 (25/12/2026)
- Avenida: `cena/comuns.js` (carros comuns), `cena/funk.js` + `som/funk.bin` (três carros com funk original).
- Boneco e câmera: `jogador/ginga.js` + `gente/movimentos.bin` (Quaternius, CC0; conversor em `ferramentas/tsunami-bc/gente/movimentos.py`).
- Carros dirigíveis: `jogador/carro.js` (física própria). Testes: `dirige.mjs`, `batidas.mjs`, `carrotoque.mjs`, `carrocusto.mjs`.
- `gente/passada.js` ficou sem uso e saiu do cache.

## v3.1 (25/12/2026)
- Pessoas: `gente/reacao.js` (desvio, pulo de lado, susto, reclamação, tropeço, volta ao lugar, motorista do carro tomado); poses com os movimentos gravados.
- Costas retas na corrida: `apruma` em `jogador/ginga.js`. Testes: `gentegta.mjs`, `closes.mjs`, `perfil.mjs`, `pesogente.mjs`.

## v3.2 (25/12/2026)
- Luz e materiais: sombra de longe, sombra mais fria, reflexo da avenida nos carros e vidros (cena/luz.js); areia, asfalto, reboco e casca com fotos CC0 da Poly Haven (cena/fotos.js, fotos/).
- Corrida em 3a pessoa: a gravação torcia o tronco 38 graus e tombava 21 para o lado, com os braços quase parados. Corrigido em jogador/ginga.js, visao.js e camera.js. Conferir com ferramentas/tsunami-bc/torto.mjs.

## v3.3 (25/12/2026) - vida urbana, caos e conquistas
- Mar (cena/agito.js): jet skis com espuma e zerinhos, um explode nas pedras do molhe, lanchas com tapetes flutuantes. Caiaque e banana boat (jogador/boias.js) usam as regras do jet ski, com menos folga.
- Areia: caixinhas de som, tiozão, alerta no celular e barracas voando (gente/caos.js); viatura, prisão e perseguição (gente/policia.js); cachorros (gente/cachorros.js); toalhas com estampa e objetos (cena/praia.js); carrinhos (cena/carrinhos.js). Quem é quem: gente/elenco.js.
- Avenida: ônibus com teto que dá para subir (cena/onibus.js); postes, sombra da onda e helicóptero da TV (cena/clima.js, cálculo da sombra em cena/luz.js).
- Rota secreta: parapente para o sul, com vento de cauda, até a pista laranja no morro do bondinho; final no mirante (finais.js, unipraias).
- Selos (jogador/selos.js): 6, guardados no aparelho em jo:tsunami:selos.
- Ferramentas: novo.mjs (fotos) e mecanicas.mjs (joga sozinho as novidades).
