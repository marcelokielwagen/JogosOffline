// Funcionamento offline: guarda todos os arquivos no aparelho na primeira visita.
// IMPORTANTE: aumente o número abaixo sempre que qualquer arquivo mudar.
const VERSAO = 'jogos-offline-v151'; // v151: Soldier Survivor v1.9: visual realista, 5 dificuldades, zumbis novos, minas, caminhão, chuva e neblina; v150: sport games v1.3: surf com ondas gigantes, half-pipe realista na praia e vôlei 2D com arena de noite; v149: morro abaixo: castelos em 2D com morro que fura, no lugar do trabuco; v148: Cozinha da Le v2.0 realista, final com os quatro abraçados, praia e Alpes chilenos; v144.1: AetherDrift v1.6 com visual realista e capa nova; v144: galatic pinball v1.7: bola de aço que reflete a mesa, chão com reflexo, galáxia, fumaça e câmera lenta; v142.1: hushbell v1.6: tema sombrio, vulto, luz do sininho e objetivo em cada fase; v142: driftpeak v1.3: deslize do dedo mais suave; v141: driftpeak v1.2: neve, montanhas, gelo, pelo e movimento mais realistas; v140: driftpeak: descida de trenó em 3D, jogo novo no menu; v139: trabuco: jogo novo de derrubar castelos por turnos (12 batalhas); v138: sport games: surfista que sumia no celular em pé, corpo com peso nos 7 esportes, vôlei com modo 2D; v137: capa nova em 3D do sport games; v136: sport games refeito em 3D (7 esportes, cenários e jogadas novas); v135: sport games: botão COMO JOGAR no celular deitado e cartão com os 7 esportes; v134: sport games: roller skating (calçadão, grind) no pacote, pacote com os 7 esportes; v133: sport games: flying disk (frisbee com vento) no pacote; v132: sport games: bmx (corrida e manobras) no pacote; v131: sport games: foot bag (embaixadinha) no pacote; v130: sport games: half-pipe (skate) no pacote; v129: jogos respeitam reduzir movimento e deixam dar zoom; v128: menu mais leve e fluido (curvas suaves, estrelas a 30 quadros, imagens sob demanda); v127: hushbell: girar o mapa, toques mais fáceis e botão de dica; v126: nascente: +400 fases (800 no total) e visual novo (Three r187, brilho e reflexo na água); v125: luz zen: 400 fases com formatos novos e cores de mais contraste; v124: menu vivo (cartões 3D que inclinam, fundo de estrelas, entrada animada); v123: texto do cartão do hushbell mais enxuto; v122: texto do cartão do hushbell; v121: hushbell: som nos degraus, 3 fases de melodia, 3 fases do relâmpago (16 no total) e visual papel e bambu; v120: pacote visual 3D (Three r187, brilho, cor e acabamento) em AetherDrift, Soldier Survivor e Crown & Chaos; v119: nascente: +200 níveis (boeiro, torneira, contenção, % de água, estrela dourada); v118: luz zen: efeito imersivo ao quase terminar e ao terminar; v117: hushbell: noites chuvosas e tempestades com trovão, sino de guarda-chuva e capuz, 5 níveis novos (10 no total); v116: soldier survivor: 50 níveis, 3 chefes por nível, cenários misturados; v115: versão dos jogos no formato 1.1, 1.9, 2.0; v114: número da versão em cada tela; v113: ache-me: abre com a cena inteira e permite afastar; v112: crown & chaos: 10 níveis por modo, arremesso retirado, 64 níveis, salvamento v5; v111: selo só com check verde; v110: selos de offline por jogo na tela inicial (download arquivo a arquivo, com progresso); v109: ricochet zen vira Estilingue Zen, mira menos sensível; v108: ricochet zen relaxante (o que apaga continua apagado, menos formas, mais folga, mira maior); v107: ache-me: fácil bem menor, médio maior, difícil enorme; v106: crown & chaos: 5 modos novos (portões reais, buraco do mago, puxe o pino, torre esmagadora, saída real), 38 níveis intercalados, salvamento migrado; v105: ache-me: 3 dificuldades (cena cresce) + 10 casos novos + achados vão pro fim da barra; v104: ache-me reformulado: 4 casos adultos em alta definição (sótão, cabana, estaleiro, nanquim); v103: ache-me 2d: fases 2 (feira) e 3 (parque); v102: ache-me 2d (praia ilustrada) no lugar do 3d; v101: candeia e loop zen guardados (fora do menu; o luz zen os substitui); v100: luz zen (candeia + loop zen unificados) no menu; v99: velha e resta um guardados (fora do menu); nascente: +100 fases em 4 capítulos (200 no total); v97: rift brawlers guardado (fora do menu); v96: rift brawlers: bonecos palito, bastão no chão, sons de porrada, direcional flutuante; v95: rift brawlers: beat 'em up 2.5D novo no menu; v94: cozinha da le: Mafalda, 4ª personagem em revezamento; v93: cozinha da le: pedido vem da mesa, enchimento fixo, vender pilha sem dono; v92: cozinha da le: pilha cheia não vai sozinha; v91: loop zen: salmão claro; v90: cozinha da le: pilha inteira, +7 pratos, placa de pedido, latidos no balão; v89: cozinha da le: nomes, balão de fome, dificuldade crescente, 7 comidas novas, pum e frases; v88: loop zen: cores mais vivas; v87: cozinha da le: pratos maiores, cores vivas, birra de fome e barriga cheia; v86: crown & chaos
const ARQUIVOS = [
  './', './index.html', './manifest.webmanifest',
  './css/base.css', './css/inicio.css', './js/comum.js', './js/suite.js', './js/inicio3d.js', './js/cartas.js', './js/tabuleiro3d.js', './js/cenarios3d.js', './js/sons-palavras.js', './js/fases.js', './js/versao.js', './css/palavras.css', './css/calmo.css',
  './icones/icone-192.png', './icones/icone-512.png',
  './capas/paciencia.webp', './capas/freecell.webp', './capas/cruzadas.webp', './capas/caca-palavras.webp',
  './capas/pinball-show.webp', './capas/ponte-zero.webp', './capas/nascente.webp', './capas/hushbell.webp', './capas/aetherdrift.webp', './capas/cozinha-da-le.webp', './capas/ticos-crown.webp', './capas/ache-me-2d.webp', './capas/zen-ricochet.webp', './capas/luz-zen.webp',
  './jogos/paciencia/index.html', './jogos/paciencia/jogo.css', './jogos/paciencia/jogo.js', './jogos/paciencia/sorteio.js',
  './jogos/freecell/index.html', './jogos/freecell/jogo.css', './jogos/freecell/jogo.js', './jogos/freecell/jogos.js',
  './jogos/cruzadas/index.html', './jogos/cruzadas/jogo.css', './jogos/cruzadas/jogo.js', './jogos/cruzadas/grades.js', './jogos/cruzadas/grades-temas.js', './jogos/cruzadas/banco.js', './jogos/cruzadas/banco-geral.js', './jogos/cruzadas/gerador.js',
  './jogos/caca-palavras/index.html', './jogos/caca-palavras/jogo.css', './jogos/caca-palavras/jogo.js', './jogos/caca-palavras/temas.js',
  './jogos/pinball-show/index.html', './jogos/pinball-show/jogo.css', './jogos/pinball-show/principal.js',
  './jogos/pinball-show/fisica/mundo.js', './jogos/pinball-show/regras/conexoes.js', './jogos/pinball-show/mesa/layout.js', './jogos/pinball-show/mesa/cena3d.js', './jogos/pinball-show/mesa/modelagem.js', './jogos/pinball-show/mesa/astronauta.js', './jogos/pinball-show/mesa/efeitos.js', './jogos/pinball-show/audio/som.js', './jogos/pinball-show/mesa/espaco.js', './jogos/pinball-show/mesa/realismo.js',
  './jogos/ponte-zero/index.html', './jogos/ponte-zero/jogo.css', './jogos/ponte-zero/principal.js', './jogos/ponte-zero/ZombieBridgeGame.js',
  './jogos/ponte-zero/nucleo/simulacao.js', './jogos/ponte-zero/dados/balanco.js', './jogos/ponte-zero/dados/fases.js', './jogos/ponte-zero/audio/som.js', './jogos/ponte-zero/audio/sintese.js', './jogos/ponte-zero/audio/realista.js',
  './jogos/ponte-zero/cena/cena.js', './jogos/ponte-zero/cena/animacoes.js', './jogos/ponte-zero/cena/armas.js', './jogos/ponte-zero/cena/personagens.js', './jogos/ponte-zero/cena/ponte.js', './jogos/ponte-zero/cena/lugares.js', './jogos/ponte-zero/cena/efeitos.js', './jogos/ponte-zero/cena/portoes.js', './jogos/ponte-zero/cena/desenho.js', './jogos/ponte-zero/cena/chefes.js', './jogos/ponte-zero/cena/helicoptero.js',
  './jogos/ponte-zero/recursos/personagens.bin',
  './jogos/nascente/index.html',
  './jogos/hushbell/index.html',
  './jogos/sport-games/index.html', './jogos/sport-games/sport.css', './jogos/sport-games/js/nucleo.js', './jogos/sport-games/js/surf.js', './jogos/sport-games/js/volei.js', './jogos/sport-games/js/halfpipe.js', './jogos/sport-games/js/footbag.js', './jogos/sport-games/js/bmx.js', './jogos/sport-games/js/disco.js', './jogos/sport-games/js/patins.js', './jogos/sport-games/js/audio.js', './jogos/sport-games/js/salvar.js', './jogos/sport-games/js/cena-base.js', './jogos/sport-games/js/surf-cena.js', './jogos/sport-games/js/volei-cena.js', './jogos/sport-games/js/halfpipe-cena.js', './jogos/sport-games/js/footbag-cena.js', './jogos/sport-games/js/corrida-cena.js', './jogos/sport-games/js/disco-cena.js', './jogos/sport-games/motor/hud.css', './jogos/sport-games/motor/motor.js', './jogos/sport-games/motor/hud.js', './jogos/sport-games/motor/audio.js', './jogos/sport-games/motor/atleta.js', './jogos/sport-games/motor/mundo.js', './jogos/sport-games/motor/cenarios.js', './jogos/sport-games/motor/texturas.js', './jogos/sport-games/motor/efeitos.js', './jogos/sport-games/motor/equipo.js', './jogos/sport-games/motor/onda.js', './jogos/sport-games/motor/nazare.js', './jogos/sport-games/modelos/atleta.js', './lib/visual/visual.js', './capas/sport-games.webp',
  './jogos/morro-abaixo/index.html', './jogos/morro-abaixo/morro.css', './jogos/morro-abaixo/js/dados.js', './jogos/morro-abaixo/js/pintura.js', './jogos/morro-abaixo/js/mundo.js', './jogos/morro-abaixo/js/desenho.js', './jogos/morro-abaixo/js/som.js', './jogos/morro-abaixo/js/jogo.js', './capas/morro-abaixo.webp',
  './jogos/driftpeak/index.html', './jogos/driftpeak/jogo.css', './jogos/driftpeak/js/jogo.js', './jogos/driftpeak/js/terreno.js', './jogos/driftpeak/js/materiais.js', './jogos/driftpeak/js/cena.js', './jogos/driftpeak/js/heroi.js', './jogos/driftpeak/js/efeitos.js', './jogos/driftpeak/js/som.js', './lib/cannon/cannon-es.js', './capas/driftpeak.webp',
  './jogos/aetherdrift/index.html',
  './jogos/cozinha-da-le/index.html',
  './jogos/ache-me-2d/index.html',
  './jogos/ticos-crown/index.html',
  './jogos/luz-zen/index.html',
  './jogos/zen/index.html', './jogos/zen/style.css', './jogos/zen/audio.js', './jogos/zen/loop_game.js', './jogos/zen/okay_game.js', './jogos/zen/app.js',
  './lib/three-novo/modulos/three.module.js', './lib/three-novo/modulos/three.core.js',
  './lib/three-novo/modulos/jsm/postprocessing/EffectComposer.js', './lib/three-novo/modulos/jsm/postprocessing/RenderPass.js', './lib/three-novo/modulos/jsm/postprocessing/ShaderPass.js',
  './lib/three-novo/modulos/jsm/postprocessing/MaskPass.js', './lib/three-novo/modulos/jsm/postprocessing/Pass.js', './lib/three-novo/modulos/jsm/postprocessing/ClearPass.js', './lib/three-novo/modulos/jsm/postprocessing/UnrealBloomPass.js', './lib/three-novo/modulos/jsm/postprocessing/OutputPass.js',
  './lib/three-novo/modulos/jsm/shaders/CopyShader.js', './lib/three-novo/modulos/jsm/shaders/LuminosityHighPassShader.js', './lib/three-novo/modulos/jsm/shaders/OutputShader.js',
  './lib/three-novo/three-bundle.js',
  './lib/three/three.module.min.js',
  './lib/three/addons/EffectComposer.js', './lib/three/addons/RenderPass.js', './lib/three/addons/ShaderPass.js',
  './lib/three/addons/MaskPass.js', './lib/three/addons/Pass.js', './lib/three/addons/UnrealBloomPass.js',
  './lib/three/addons/OutputPass.js', './lib/three/addons/CopyShader.js',
  './lib/three/addons/LuminosityHighPassShader.js', './lib/three/addons/OutputShader.js',
];

self.addEventListener('install', e => {
  // cache: 'reload' obriga a buscar a cópia nova de cada arquivo, sem reaproveitar a antiga do navegador.
  // Cada arquivo entra no cache assim que chega (a tela inicial mostra o progresso e os selos por jogo).
  e.waitUntil(caches.open(VERSAO).then(c => Promise.all(ARQUIVOS.map(u => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(nomes => Promise.all(nomes.filter(n => n !== VERSAO).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(guardado =>
      guardado || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
