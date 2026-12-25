# Passeio Contemplativo — reformulação "Alpes" (proposta aprovada em 25/12/2026)
Um vale suíço só (Lauterbrunnen + Grindelwald). Fonte em `fonte/`; `node ferramentas/aetherdrift/alpes/montar.mjs` gera `jogos/aetherdrift/alpes.html`.
O jogo publicado (`index.html`) só é trocado quando o Marcelo aprovar; aí os 3 vales antigos vão para `guardados/`.

- [x] **Fase 1** (25/12/2026): vale, paredões, maciço, luz, céu, nuvens, floresta, rio simples, voo começando no ar, "vento leva", trava de zoom.
- [x] **Fase 2** (25/12/2026): `agua.js` — queda (gravidade real), spray, névoa, arco-íris a 42°, poço, riachos, rio com reflexo do relevo e corredeiras, pedras, bruma da manhã, gotas na lente. Voo: não escapa mais do vale, trancos suavizados.
- [x] **Fase 3** (25/12/2026): rampa no paredão esquerdo (`RAMPA` em `vale.js`), corrida nos olhos do piloto, vela enche com a velocidade, câmera sai para fora, térmicas com águias e biruta (`ares.js`), botão pousar no prado, "voar de novo". `__ad.entrar()` nos testes ainda começa no ar; `__ad.naRampa()` começa na rampa.
- [x] **Fase 4** (25/12/2026): `tracado.js` (planta: trilhas, casas, ferrovia, cercas, rebanhos), `obra.js` + `vila.js` (igreja, chalés, estação, viaduto, túneis, trem), `capim.js` (capim e flores em volta da câmera), `vida.js` (animais e gente). Pouso refeito: recusa terreno que desce à frente e passa por cima de morrinhos. Testes novos: `pousos.mjs [semente]` (120 pousos), `pouso1.mjs [z u altura rumo]`, `trem.mjs <pasta>`.
- [ ] **Fase 5**, em partes:
  - [x] **Sons** (25/12/2026): 26 gravações CC0 do Freesound (lista aprovada, em `sons-baixar.py`), presas ao lugar (`som.js`). Refazer: `sons-baixar.py <mp3>` → `../../nascente/sons-natureza-ler.mjs <mp3> <pcm>` → `sons-cortar.py <pcm> <wav> <json>` → `sons-aac.mjs <wav> <json>` → `montar.mjs`. Medir: `ouvir.mjs <pasta> a|b`. Ninguém ouviu ainda: cortes escolhidos pelo espectro.
  - [x] **Música** (25/12/2026): peça original em `musica.js` (valsa lenta em ré, piano de feltro e cordas, tocada na hora), desligada de início, botão no painel do som ou tecla N, escolha lembrada. Teste: `musica.mjs <pasta>`.
  - [x] **Celular** (25/12/2026): abertura mais curta (luz calculada em metade dos pontos, efeitos preparados debaixo do véu com %), nitidez que se ajusta ao aparelho, sombra em quadros alternados, tela acesa voando, som volta após ligação, botões conferidos em 7 telas. Testes: `telas.mjs <pasta>`, `firme.mjs`, `celular.mjs` (peso e abertura com processador 4x mais lento), `perfil.mjs`.
  - [x] **Capa** (25/12/2026): `capa.mjs` + `capa.py` → `capa/aetherdrift.webp` (720x900) e `capa/icone.webp` (240x240, recorte 40,112,505). Copiadas para `capas/` e `icones/jogos/`.
  - [x] **Troca** (25/12/2026): o vale novo é o `jogos/aetherdrift/index.html`, v2.0 (data-v 10); o jogo antigo inteiro está em `guardados/aetherdrift-4-vales/`.
  - [x] Publicado em 25/12/2026 (cache v206).

Relevo: `vale.js` faz cada fatia do vale como uma linha (prado → sobe o paredão → terraço → serra); `parede(p, v)` diz onde está a pedra e `folgaParede` impede o choque. Textura do paredão: `estudio/paredao.py`.
Testes: `olhar.mjs <pasta> vale,parede,voo...|celular|deitado`, `voar.mjs` (não bate em nada), `toque.mjs <pasta>`, `fps.mjs celular|pc` (rodar sozinho). `rente.mjs <pasta>` (gotas na lente), `salto.mjs [semente]` (trancos e fuga do vale). `decolar.mjs <pasta> [celular]` (sequência e 10 pousos), `termica.mjs <pasta>`.
