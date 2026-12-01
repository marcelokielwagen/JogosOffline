# Rift Brawlers — plano e ponto de parada

Beat 'em up 2.5D de fliperama, 100% offline (um HTML só + `sprites/`). Pedido de 30/11/2026 (prompt colado com 5 fases e
[CHECKPOINT DE SESSÃO]). Mistura mecânicas de clássicos do gênero com nomes, heróis e desenho próprios (nada copiado).

## Fases (todas feitas em 30/11/2026)
1. Motor 2.5D, 4 heróis (Rocco Brasa, Jin Corvo, Sir Aurel, VEX-9), combos, corrida, agarrão (joelhada, pilão, suplex,
   arremesso contra a tela), especial, fúria (J+K), hit-stop, onomatopeias, transições de HQ.
   Visual dos personagens refeito com volume e sombra; ele ainda achou "mal desenhado" e escolheu usar IMAGENS:
   o jogo lê `sprites/<personagem>/<animacao>_<n>.png` listados em `sprites/manifest.js` (guia em `sprites/LEIA-ME.md`).
2. Barris, comida, armas (cano, espada, facas, escopeta, metralhadora), raptor e dragão para montar, orbes (Fera
   Cibernética), poções (raios / meteoros).
3. Eras 1, 2 e 4 com cenários em camadas e chefes (Brutamontes, Caçador Mutante, Dragão-Ciborgue).
4. Era 3: conversível na estrada (`[MODULO_CARRO]`), raptors perseguindo, chefe T-rex da Fenda.
5. Trilha própria por era (+ chefe, menu, vitória) e efeitos na Web Audio API, botões de pausa e som, rótulos de toque
   por modo, capa `capas/rift-brawlers.webp`, cartão em "Ação" no menu, sw.js v95.

## Testes (`ferramentas/rift-brawlers/`)
`completa.mjs [forte] [herói]` (robô joga as 4 eras), `itens.mjs`, `chefes.mjs`, `carro.mjs`, `carrofoto.mjs`,
`som.mjs`, `celular.mjs`, `teste-sprites.mjs`, `capa.mjs` (regera a capa), `close.mjs` (close dos personagens).

## Pendente
- Imagens dos personagens (dependem dele).
- Publicar (commit + push) só com o OK dele.
