# Driftpeak: mapa do projeto

Descida de trenó sem fim, em 3D, original (nome, personagens Iara e Tonho, cenários, trilha e sons próprios). Feito em 20/12/2026.

- `jogos/driftpeak/js/terreno.js`: relevo, pista, regiões (1.100 m cada), rampas, fendas e material da neve. `d` = metros descidos (z = -d), `u` = lado.
- `materiais.js`: texturas geradas, neve acumulada nos objetos, escultor de formas. `cena.js`: céu, luz, montanhas, floresta, casas, teleférico, obstáculos.
- `heroi.js`: Iara (usa o atleta do Sport Games: `sport-games/motor/atleta.js` e `modelos/atleta.js`), Tonho, 4 trenós, cachecol.
- `efeitos.js`: neve no ar, sulcos, tombo e pedaços (cannon-es). `som.js`: tudo em Web Audio. `jogo.js`: regras, câmera, controles, telas.
- Motores: Three.js r187 (`lib/three-novo`), `lib/visual`, cannon-es 0.20 MIT (`lib/cannon`).
- Salvo em `driftpeak.v1`. Debug: `window.__driftpeak`.
- Testes: `robo.mjs [descidas] [metros]`, `jogar.mjs <pasta>`, `som.mjs`, `fotos.mjs <pasta> [celular]`, `capa.mjs`.

No menu (categoria Ação) desde 20/12/2026, sw v140.
