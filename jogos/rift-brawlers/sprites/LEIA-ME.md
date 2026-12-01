# Imagens dos personagens do Rift Brawlers

O jogo já está pronto para usar imagens. Cada personagem que ganhar imagens aqui troca o desenho feito pelo código pela
imagem; quem ainda não tiver imagens continua como está. Dá para ir colocando aos poucos, um personagem por vez.

## Como cada imagem deve ser

- **Formato PNG com fundo transparente** (sem fundo branco ou colorido).
- **Personagem virado para a DIREITA.** O jogo espelha sozinho quando ele anda para a esquerda.
- **Pés encostados na borda de baixo** da imagem e o corpo **centralizado** na largura.
- **Todas as imagens do mesmo personagem com o mesmo tamanho de tela** (ex.: todas 256 x 256) e na mesma escala,
  senão ele "pula" de tamanho entre um quadro e outro.
- Cada animação é uma sequência numerada: `andar_1.png`, `andar_2.png`, `andar_3.png`...

## Pastas (uma por personagem)

| Pasta | Quem é |
|---|---|
| `rocco/` | Lutador urbano (regata branca, jeans, faixa vermelha, punhos de aço) |
| `jin/` | Artista marcial (colete verde, rabo de cavalo, faixa vermelha) |
| `aurel/` | Cavaleiro paladino de armadura **bronze** (espada, escudo, capa vermelha) |
| `aurel_prata/`, `aurel_ouro/` | (opcional) o mesmo cavaleiro com armadura prata e ouro, para a evolução |
| `vex/` | Caçador ciborgue (armadura escura, visor e lâminas azul-ciano, canhão no ombro) |
| `rato/` | Capanga punk de moicano rosa |
| `lamina/` | Capanga de jaqueta amarela, capuz, óculos escuros e faca |
| `tanque/` | Capanga gigante, careca, barbudo, suspensórios |
| `fera/` | (opcional) a Fera Cibernética, lobisomem robótico em que o herói vira com 3 orbes |

## Animações (nome do arquivo → quando aparece)

Obrigatória só a **parado**. As outras, se faltarem, o jogo usa a mais parecida.

| Nome | Quantas imagens (sugestão) | Quando aparece |
|---|---|---|
| `parado` | 4 | parado em guarda (repete) |
| `andar` | 6 | andando (repete) |
| `correr` | 6 | correndo (só heróis) |
| `golpe1` `golpe2` `golpe3` `golpe4` | 3 a 4 cada | os 4 golpes do combo; capangas só precisam do `golpe1` |
| `golpe5` | 3 | 5º golpe (só o VEX, que tem combo de 5) |
| `pulo` | 2 | no ar |
| `voadora` | 2 | chute voador (pulando ou correndo) |
| `agarrar` | 2 | segurando o inimigo |
| `joelhada` | 2 | joelhada no agarrão |
| `arremesso` | 3 | arremessando o inimigo |
| `especial` | 4 | golpe especial |
| `defesa` | 1 | escudo levantado (só o Aurel) |
| `apanhar` | 2 | levando um golpe |
| `cair` | 3 | voando para trás depois de um golpe forte |
| `caido` | 1 | deitado no chão |
| `levantar` | 3 | levantando |
| `vitoria` | 3 | comemorando no fim da fase |
| `tiro` | 2 | atirando com escopeta, metralhadora ou jogando faca |
| `montado` / `montado_golpe` | 1 / 2 | sentado no raptor ou no dragão / atacando montado |
| `magia` | 2 | usando as poções de magia |
| `preparar` / `investida` | 2 / 4 | só capangas: armando o golpe / investida do Tanque |

Exemplo da pasta `rocco/`: `parado_1.png` … `parado_4.png`, `andar_1.png` … `andar_6.png`, `golpe1_1.png` …

## Depois de colocar as imagens

Me avise. Eu anoto cada animação no `manifest.js`, ajusto a escala e confiro no jogo.
Se preferir, mande as imagens soltas ou uma folha com todos os quadros juntos (sprite sheet) que eu recorto e organizo.

## De onde tirar as imagens

- **Pacotes prontos de personagens de briga de rua 2D** (itch.io, CraftPix, OpenGameArt). Veja a licença: precisa
  permitir uso em jogo (CC0, CC-BY ou licença comercial comprada).
- **Gerador de imagens por IA**: funciona melhor para uma imagem de referência por personagem do que para animação
  completa, porque cada quadro sai um pouco diferente.
- **Não use** imagens recortadas dos jogos clássicos (Final Fight, Streets of Rage etc.): são protegidas por direitos autorais.
