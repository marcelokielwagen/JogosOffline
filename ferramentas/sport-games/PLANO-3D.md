# Sport Games 3D: plano em fases

Pedido do dono em 19/12/2026. Regra: entregar uma fase, parar e esperar o "OK".

| Fase | O quê | Situação |
|---|---|---|
| 1 | Motor 3D compartilhado, atletas, cenários, efeitos, som e placar | feita e aprovada em 19/12/2026 |
| 2 | Surf: onda tubular 3D, bombeio, cutback, bottom turn, floater, aéreo, tubo com câmera e som abafado | feita em 19/12/2026 (local, sem commit); ele mandou seguir |
| 3 | Vôlei: quadra coberta 6x6, recepção, levantamento, cortada, bloqueio duplo/triplo, Hyper Shot, rodízio e cobertura | feita em 19/12/2026 (local, sem commit), aguardando OK |
| 4 | Half-pipe, foot bag, BMX, flying disk e roller em 3D | não começou |

## [CHECKPOINT DE SESSÃO] Fase 1
- Os 7 jogos atuais (`js/*.js`, 2D) não foram tocados e seguem no ar. Nada foi publicado.
- Vitrine (fora do menu): `jogos/sport-games/vitrine.html` (`?cena=praia`, `?q=0|1|2` fixa a qualidade, `?movel` força o modo celular).
- `jogos/sport-games/motor/`
  - `motor.js`: Motor (laço, câmera lenta, congelada no impacto, qualidade automática), Camera, criaCeu, Espelho (reflexo do piso).
  - `atleta.js`: classe Atleta, POSTURAS e ciclos; `ir()`, `sequencia()`, `olhar`, `ik.E/D` (prende o pé na prancha, no skate ou no pedal).
  - `cenarios.js`: Ginasio, Praia, Rede, BolaVolei, prancha, criaMar. `efeitos.js`: Particulas, Rastro, Choques, Marcador, Torcida.
  - `audio.js`: Audio3 (`abafar(1)` = dentro do tubo). `hud.js` + `hud.css`: placar, energia, avisos.
  - `texturas.js`: texturas por código, `Mat`, `junta`, `onde`.
- `modelos/atleta.js` (4 MB) é gerado por `node ferramentas/sport-games/gerar-atleta.mjs`. Não editar à mão.
- Testes: `testa-motor.mjs`, `vitrine.mjs`, `ver-atleta.mjs` (recebem a pasta das fotos).
- Cuidados: objeto transparente ou com vértice animado precisa de `userData.semAO = true` (senão aparece retângulo escuro); `pow()` com base negativa no sombreador apaga a tela inteira.
- Ao publicar: incluir `motor/`, `modelos/`, `lib/visual/visual.js` no `sw.js`, subir o cache e o `data-v` do jogo.

## [CHECKPOINT DE SESSÃO] Fase 2 (surf)
- O surf 2D foi trocado pelo 3D no menu. Os outros seis seguem 2D no canvas `#c`; o 3D usa `#c3` dentro de `#tres` (classe `tres` no `#stage` = tela cheia e visual novo). `palco3(v)` em `nucleo.js` liga e desliga.
- `js/surf.js`: regras, física, `DIFS` e `robo()`; não desenha. `js/surf-cena.js`: onda, surfista, câmera, água, sons. `motor/onda.js`: forma da onda, a MESMA conta em JS e no sombreador (mudar sempre nos dois).
- O 3D carrega depois do menu (`pronto3`). Sem sombreamento de cantos no surf (a onda é deformada no sombreador e ele vazava através da água).
- Notas: 3 ondas, 2 melhores, medalhas iguais às de antes (8/12/16). `ref` de cada dificuldade calibrada com os robôs.
- Testes: `surf-robo.mjs` (equilíbrio), `surf-novato.mjs` (iniciantes), `surf3d.mjs pasta [movel]` (fotos), `surf-toque.mjs pasta` (toque, teclado, medalha e os outros esportes).
- Falta: teste num celular de verdade. Ao publicar, incluir também `js/surf-cena.js` no `sw.js`.

## [CHECKPOINT DE SESSÃO] Fase 3 (vôlei 6x6)
- `js/volei.js`: regras em metros, sem desenho (rodízio, 3 toques, recepção/levantamento/cortada, bloqueio de 1 a 3, mergulho, Hyper, IA dos dois times, `VDIF`, `TEMAS` = rivais Itália/Japão/Polônia, `robo()`). `js/volei-cena.js`: atletas, câmera, anel do tempo, marcadores, efeitos e sons.
- Cada voo tem `T` (hora do contato, na altura dos braços), `Tf` (hora do chão) e `cont` (onde o corpo deve estar). Alturas de contato: manchete .74, toque 2.02, cortada 3.06. Se mudar, conferir com `volei-perto.mjs` (distância mão x bola).
- Sets de 5 pontos (teto 7), melhor de 3, torneio de 3 partidas; medalhas e salvamento iguais aos de antes.
- `nucleo.js`: um Motor só (`M3`) e uma cena por vez; `monta3(id)` troca surf/vôlei (a anterior é descartada), `prepara3` mostra a espera no botão. Para os próximos esportes 3D: criar `XCena(M, J, hud)` e acrescentar em `monta3`.
- Na pausa os controles de toque somem (antes o direcional cobria metade do CONTINUAR, em todos os esportes).
- Testes: `volei-robo.mjs [partidas]`, `volei3d.mjs pasta [movel]`, `volei-perto.mjs pasta`, `volei-toque.mjs pasta [P]` (torneio completo, volta ao surf, outros esportes).
- Falta: teste num celular de verdade. Ao publicar, incluir também `js/volei-cena.js` no `sw.js`.

## [CHECKPOINT DE SESSÃO] Fase 4 (half-pipe, BMX, roller, foot bag, flying disk)
- Os 7 esportes são 3D. O canvas 2D `#c`, os `toasts` e `palco3` foram retirados de `nucleo.js`, `index.html` e `sport.css`.
- Regras sem desenho em `js/{halfpipe,bmx,patins,footbag,disco}.js`, avisam a cena com `J.avisa()`; `hud().dica` é o aviso curto na tela. Cenas: `js/cena-base.js` (base comum), `halfpipe-cena.js`, `corrida-cena.js` (BMXCena e PatinsCena), `footbag-cena.js`, `disco-cena.js`. Cada rodada troca cenário ou hora do dia.
- Motor: `motor/mundo.js` (cenários ao ar livre, peças repetidas em grupo com `fila`), `motor/equipo.js` (skate, bicicleta, patins, bolinha, disco), `Atleta.pega()` (mão vai até um ponto).
- Mecânicas novas: parada de mão e 3 pegadas (half-pipe), tailwhip (BMX), giro 360 (roller), parada no pé e várias bolinhas (foot bag), lançamento com curva (disk).
- Testes: `cinco-robo.mjs [esporte]` (equilíbrio), `cinco-toque.mjs pasta [P] [esporte]` (botões de verdade até a medalha), `cena-foto.mjs pasta esporte "dif|rodada" "nome=condicao;..." [movel]`.
- Falta: teste num celular de verdade. Ao publicar: no `sw.js` incluir `motor/`, `modelos/`, `js/cena-base.js`, `js/*-cena.js`, `lib/visual/visual.js` e three-novo; subir cache (v135) e `data-v`. `js/robos.js` e `vitrine.html` são só de teste.

## [CHECKPOINT DE SESSÃO] 20/12/2026: surfista, movimento e vôlei 2D (v1.2)
- **Surfista sumia:** jogo aberto com o celular em pé = cena pausada (dt 0) e `ir(nome, 0)` dividia 0 por 0 (posição NaN para sempre). Corrigido em `Atleta.ir/ja`. Teste: `surf-empe.mjs`.
- **Movimento:** `motor/atleta.js` usa uma mola por osso (`RAP`, `AMO`), balanço miúdo (`VIDA`), inclinação e amortecimento de queda (`pesa`), `quica(f)` = flexão. `atual` é só a saída (pode ser mexida em `extra`); o estado da mola fica em `sc` e `w`.
- **Surf:** rema e sobe na prancha (`pe` 0 a 1), corpo torce antes da prancha (`tw`), cai de verdade (`caldo`) e volta à tona (`boiar`).
- **Vôlei:** `comecar(dif, nivel, modo)` com '2d' ou '3d'. No 2D a pessoa controla `meu` (só frente e trás), profundidade achatada por `ZK`, formações `DEFESA2`/`RECEBE2`, `socorro()` = companheiro salva. Câmera lateral em `VoleiCena.camera`.
- Testes novos: `tira.mjs` (quadros seguidos do movimento; `MODO=2d` para o vôlei), `volei2d.mjs`, `volei2d-teclas.mjs`, `volei-robo.mjs N 2d`.

## [CHECKPOINT DE SESSÃO] 22/12/2026: ondas gigantes, half-pipe realista e vôlei só em 2D (v1.3)
- **Surf (Nazaré):** `motor/nazare.js` = água do Atlântico, morro com forte e farol, costa ao longe, moto aquática. Escala: 1 unidade = `DIFS.esc` metros (~4); só gente, prancha e moto encolhem (`k = 1/esc`). `RITMO` deixa o tempo da onda mais lento. Reboque na abertura, resgate depois da queda, DROP e RASGADA. `rugas()` em `motor/onda.js` é a mesma conta no JS e no sombreador. Fotos: `surf-nazare.mjs pasta [dif] [movel] ["nome=cond"]`.
- **Half-pipe:** praia no fim da tarde (3 horários em `CEUS`: praiaTarde/Poente/Rosa), rampa escura, refletores, flashes. Regras novas: `borda` (grind, smith, rock, quando chega devagar com direção), `ar.inv` (McTwist: girar com ↓), heelflip, nomes de manobra. O voo desce rente à parede, por isso `ref` subiu.
- **Vôlei:** no menu só 2D (o código do 3D continua em `volei.js`/`volei-cena.js`, `modoV` fixo em nucleo.js). `Ginasio`: o público fica em outra cena (`fs`), desenhada pequena e desfocada; `festa`, `tensao`, `flashes(n)`. Câmera de lado com lente longa que fecha nos lances; SET/MATCH POINT; time corre para comemorar junto.
- Cuidado repetido: `pow()` com base negativa no sombreador apaga a tela inteira.

## [CHECKPOINT DE SESSÃO] 23/12/2026: só surf, skate e BMX (v1.4)
- Vôlei, foot bag, disco e patins saíram para `guardados/sport-games-4-esportes/`. Índices no menu: surf 0, skate 1, BMX 2 (`tira.mjs` ainda usa os antigos).
- **BMX refeito:** descida livre em 3D, câmera atrás. `motor/montanha.js` (relevo, saltos, árvores, portões, sem desenho), `motor/natureza.js` (terreno, plantas, serras), `js/bmx.js` (regras), `js/bmx-cena.js`. Três montanhas: cânion, bosque de outono, pico nevado.
- **Surf:** `vx`/`vw` contínuos (`anda`), `vira` escolhe o lado da meia-volta uma vez, botão SEGURAR (`inp.hold`), salto calculado para pousar na água (`mira`), manobras de `truque()`, `lay`, carve 360.
- **Tranco na entrada do tubo:** era o som (trocar o eco custava 122 ms). Agora cada lugar tem o eco pronto em `SALAS` e só muda o volume.
- Testes: `cinco-toque.mjs pasta 0|1|2 [pc]`, `cinco-robo.mjs halfpipe|bmx [dif]`, `surf-robo.mjs N`, `surf-fluidez.mjs`, `surf-manobras.mjs pasta`, `bmx-foto.mjs`; capa: `capa-foto.mjs` + `capa.py`.
- `surf.js` precisa do número da onda em `comecar(dif, idx)`: sem ele tudo vira NaN.
- Ao publicar: no `sw.js` tirar volei*, footbag*, disco*, patins, corrida-cena; incluir `js/bmx-cena.js`, `motor/montanha.js`, `motor/natureza.js`; próximo cache livre.

## [CHECKPOINT DE SESSÃO] 24/12/2026: só surf e skate (v1.5)
- BMX saiu para `guardados/sport-games-bmx/` (regras, cena, montanha, natureza, telas e testes da v1.4). Índices: surf 0, skate 1.
- Capa sem BMX: `capa-foto.mjs pasta 0|1` + `capa.py`.

## [CHECKPOINT DE SESSÃO] 24/12/2026: surf no MAR LIVRE, inspirado no Horizon Swell (v1.6, local)
- **Regras:** `js/mar.js` (`Mar` herda de `Surf`; 6 praias em `PRAIAS`; modos sessão 2:30 com 3 pranchas e livre). Modos novos: `rema` (deitado), `tras` (em pé atrás da crista). Zonas: `frente` (w, negativo = água lisa) e `tras` (s = metros atrás da crista). `cruza()` sai por cima com ↑, `s<=0` volta para a onda.
- **Uma onda só:** com s >= 26 a onda velha já está atrás da câmera e `troca()` põe o surfista à frente da nova (z + `SALTO_Z` = 60). Câmera, balanço do mar e texturas são deslocados junto (`uCosta`), por isso não se vê a emenda.
- **Desenho:** `js/mar-cena.js` (herda de `SurfCena`: câmera de frente, remada, letras, pedras, barbatanas) e `motor/praias.js` (céu por horário, terra no horizonte). `uLivre` no sombreador liga o que é do mar livre; com 0 as ondas gigantes ficam como antes. `balanco()` e `costas()` são a mesma conta do sombreador.
- Campeonato antigo (moto e 3 ondas) = botão GIGANTES, id `surf`; o novo é id `mar`.
- Testes: `mar-robo.mjs N [dif]`, `mar-foto.mjs pasta praia hora [movel|pc] [dif] ["nome=cond@@..."]`, `mar-toque.mjs pasta toque|teclas|tranco|velhos`.
- Ao publicar: `sw.js` incluir `js/mar.js`, `js/mar-cena.js`, `motor/praias.js`; próximo cache livre; rodar `ferramentas/suite/versoes.mjs`.

## [CHECKPOINT DE SESSÃO] 24/12/2026: surfista, arrancada e fluidez (v1.7)
- **Arrancada:** antes ficava em pé a 8-9, caía para 3-4 e só recuperava em 6 s. Agora `embalo` (surf.js/mar.js), `trilho`, `base`, `curva` em `regra()`, e a onda acompanha quem dispara (`corre`). Medir: `mar-arranca.mjs`.
- **Corpo:** `js/surfista.js` = uma postura contínua (`surfVivo`), mistura de `POSES` com pesos (`estilo`). Não voltar a trocar entre poses prontas. Olhar em `SurfCena.olha`, mãos ao levantar em `apoia`, `ik.k` = quanto os pés estão presos.
- **Roupa:** `macacao: 'surf'` (neoprene pintado no corpo, sem a regata solta).
- Fotos em sequência: `mar-tira.mjs arquivo.jpg "condicao" passo quadros [praia] [zoom] ["mando"]`.
- Publicado com cache v192.

## [CHECKPOINT DE SESSÃO] 25/12/2026: onda vindo mais real (v1.8, publicada com cache v193.1)
- **Forma:** `P.cria` (0 = ondulação lisa longe, 1 = parede armada; `Mar.cresce()` calcula por `w`) e `P.red` (crista arredondada no ombro, `f.mr`), iguais em `onda.js` (JS e sombreador) e `costas()` em `mar.js`. GIGANTES não usa nenhum dos dois.
- **Água:** ondulação do mar por ponto da tela (`GLSL_MAR`), céu refletido azul em vez de cinza, textura contínua entre mar e parede, riscos verticais e manchas de espuma só perto de onde quebra. Rastro da prancha mais macio e também na água plana.
- Testes: `mar-continuo.mjs` (tranco da água sob o surfista) e `mar-robo.mjs N dif praia`.
- Ao publicar: subir para v1.8 em `js/versoes.js`, próximo cache livre; outra conversa mexe em `sport.css` e `index.html` (botão Sair).
