'use strict';
// Jogo: progresso salvo, painel, telas, toque/mouse, disposição na tela e laço de desenho.
const SAVE = 'tico:v1', VIDA_MAX = 5, VIDA_MIN = 10;
// progresso salvo no aparelho (localStorage); versão 2 completa campos que faltarem e corrige valores fora do lugar
const S = (() => {
  const novo = { v: 6, nivel: 1, estrelas: {}, moedas: 500, vidas: VIDA_MAX, vidaT: 0, baus: {}, reforcos: { martelo: 0, flecha: 0, canhao: 0 } };
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE)); } catch (e) {}
  if (!s || typeof s !== 'object' || !s.nivel) return novo;
  if ((s.v || 1) < 3) { // a pintura saiu: renumera níveis e estrelas da lista antiga de 22
    const tirados = [8, 14, 19, 22], novoN = n => n - tirados.filter(t => t < n).length, est = {};
    for (const k in s.estrelas || {}) if (!tirados.includes(+k)) est[novoN(+k)] = s.estrelas[k];
    s.estrelas = est; s.nivel = novoN(+s.nivel || 1);
  }
  if ((s.v || 1) < 4) { // v4: modos virais intercalados; RENUMERAR_V4 (niveis.js) diz o número novo de cada nível antigo
    const est = {}, bau = {}; for (const k in s.estrelas || {}) est[RENUMERAR_V4(+k)] = s.estrelas[k];
    for (const k in s.baus || {}) bau[RENUMERAR_V4_BAU(+k)] = s.baus[k];
    s.estrelas = est; s.baus = bau; s.nivel = RENUMERAR_V4(+s.nivel || 1);
    if (est[RENUMERAR_V4(18)]) s.nivel = RENUMERAR_V4(18) + 1; // quem já tinha vencido o último nível antigo segue para os novos do fim
  }
  if ((s.v || 1) < 5) { // v5: Arremesso saiu e 30 níveis novos entraram; V4_V5 (niveis.js) diz o número novo de cada nível v4
    const est = {}, bau = {}; for (const k in s.estrelas || {}) { const m = V4_V5[+k - 1]; if (m) est[m] = Math.max(est[m] || 0, s.estrelas[k]); }
    for (const k in s.baus || {}) { const i = BAUS_V4.indexOf(+k); if (i >= 0 && s.baus[k]) bau[BAUS[i]] = true; }
    s.estrelas = est; s.baus = bau; s.nivel = Math.max(RENUMERAR_V5(+s.nivel || 1), ...Object.keys(est).map(k => +k + 1)); // quem venceu um nível tem o seguinte aberto
  }
  if ((s.v || 1) < 6) { s.estrelas = s.estrelas || {}; while (s.estrelas[s.nivel] && s.nivel < NIVEIS.length) s.nivel++; } // v6: 300 desafios; quem tinha terminado os 64 segue no 65
  s = Object.assign({}, novo, s); s.v = 6; s.reforcos = Object.assign({ martelo: 0, flecha: 0, canhao: 0 }, s.reforcos || {});
  s.nivel = clamp(Math.floor(+s.nivel) || 1, 1, NIVEIS.length); s.moedas = Math.max(0, Math.floor(+s.moedas) || 0); s.vidas = clamp(Math.floor(+s.vidas), 0, VIDA_MAX);
  for (const k in s.estrelas) if (+k > NIVEIS.length) delete s.estrelas[k];
  return s;
})();
addEventListener('pagehide', () => salvar()); document.addEventListener('visibilitychange', () => { if (document.hidden) salvar(); });
function salvar() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} }
function regenerarVidas() {
  if (S.vidas >= VIDA_MAX) { S.vidaT = 0; return; }
  const agora = Date.now(); if (!S.vidaT) S.vidaT = agora;
  const n = Math.floor((agora - S.vidaT) / (VIDA_MIN * 60000)); if (n > 0) { S.vidas = Math.min(VIDA_MAX, S.vidas + n); S.vidaT = S.vidas >= VIDA_MAX ? 0 : S.vidaT + n * VIDA_MIN * 60000; salvar(); }
}
const estrelasMundo = w => { let t = 0; for (let i = 1; i <= POR_MUNDO; i++) t += S.estrelas[w * POR_MUNDO + i] || 0; return t; };
const aberto = n => n <= S.nivel || (n - 1) % POR_MUNDO === 0 || !!S.estrelas[n - 1];
const proximo = () => { const u = (S.ultimoVenceu || 0) + 1; return u > 1 && u <= NIVEIS.length && !S.estrelas[u] ? u : Math.min(S.nivel, NIVEIS.length); }; // segue de onde a pessoa parou
const totalEstrelas = () => Object.values(S.estrelas).reduce((a, b) => a + b, 0);

// ---------- painel ----------
const HUD = {
  topo() {
    regenerarVidas(); $('#hVidas').textContent = S.vidas; $('#hMoedas').textContent = S.moedas; $('#hEstrelas').textContent = totalEstrelas();
    if (S.vidas < VIDA_MAX && S.vidaT) { const f = Math.max(0, VIDA_MIN * 60000 - (Date.now() - S.vidaT)), m = Math.floor(f / 60000), s = Math.floor(f / 1000) % 60; $('#hVidaT').textContent = `+1 em ${m}:${String(s).padStart(2, '0')}`; } else $('#hVidaT').textContent = '';
  },
  jogadas() { $('#hJog').textContent = T.jogadas; $('#painel .jogadas').classList.toggle('pouco', T.ativo && T.jogadas <= 5 && !metasFeitas()); },
  pontos() { $('#hPontos').textContent = T.pontos.toLocaleString('pt-BR'); },
  montarMetas() { $('#hMetas').innerHTML = T.metas.map((m, i) => `<div class="meta" data-i="${i}">${svgMeta(m)}<b>${m.falta}</b></div>`).join(''); },
  meta(m) { const el = $(`#hMetas .meta[data-i="${T.metas.indexOf(m)}"]`); if (!el) return; el.querySelector('b').textContent = m.falta; el.classList.remove('bate'); void el.offsetWidth; el.classList.add('bate'); el.classList.toggle('feita', m.falta <= 0); },
};

// ---------- balão, gritos ----------
let balaoT = 0;
const FALAS = {
  inicio: ['Me ajude a juntar as joias do reino!', 'Hoje o tesouro vai crescer!', 'Pronto para a aventura real?'],
  combo: ['UAU! Que combo!', 'Isso é que é realeza!', 'Brilhou mais que a minha coroa!', 'Majestade aprova!'],
  feliz: ['Boa jogada!', 'Isso aí!', 'Que lindo!', 'Mais, mais!'],
  susto: ['Só 5 jogadas!', 'Ai ai ai... está acabando!', 'Rápido, rápido!'],
  panico: ['Socorro! Poucas jogadas!', 'Minha coroa treme!', 'Pense bem nessa!'],
  vitoria: ['Vitória do reino!', 'Viva! O tesouro é nosso!', 'Você é demais!'],
  triste: ['Ah não... quase!', 'Minha coroa caiu de tristeza...', 'Vamos tentar de novo?'],
};
const Jogo = {
  oferecerDica() {
    const b = document.querySelector('#reforcos button[data-r="dica"]'); if (!b || !T.ativo || T.ocupado) return;
    if (T.dicas > 0) { b.classList.add('oferta'); Rei.reagir('aceno'); Jogo.balao('Está difícil? Toque na lâmpada que eu mostro uma jogada!', 3.4); }
    else { const j = melhorJogada(); if (j) { T.dica = j; T.dicaT = 0; } Jogo.balao('Olha ali, as peças que estão mexendo!', 2.4); }
  },
  esconderDica() { const m = $('#maoDica'); m.hidden = true; m.getAnimations().forEach(a => a.cancel()); document.querySelectorAll('#reforcos button.oferta').forEach(b => b.classList.remove('oferta')); },
  mostrarDica() {
    const j = melhorJogada(); if (!j) return false;
    const pt = k => { const q = posCel(k.r, k.c); const [x, y] = telaDe(q.x, q.y, .3); return [x - 14, y - 6]; }, m = $('#maoDica'); m.hidden = false;
    if (j.esp) { const [x, y] = pt(j.esp); m.animate([{ transform: `translate(${x}px,${y}px) scale(1)` }, { transform: `translate(${x}px,${y + 12}px) scale(.85)` }], { duration: 500, iterations: Infinity, direction: 'alternate' }); Jogo.balao('Toque nessa peça especial!', 2.4); }
    else { const [x0, y0] = pt(j.a), [x1, y1] = pt(j.b); m.animate([{ transform: `translate(${x0}px,${y0}px)`, opacity: 0 }, { transform: `translate(${x0}px,${y0}px)`, opacity: 1, offset: .2 }, { transform: `translate(${x1}px,${y1}px)`, opacity: 1, offset: .8 }, { transform: `translate(${x1}px,${y1}px)`, opacity: 0 }], { duration: 1300, iterations: Infinity }); Jogo.balao('Arraste essa peça para o lado da mãozinha!', 2.6); }
    T.dica = j; T.dicaT = 0; return true;
  },
  balao(txt, dur = 2.6) { const b = $('#balao'); b.textContent = txt; b.classList.add('ver'); balaoT = dur; posicionarBalao(); },
  grito(txt) { const g = $('#grito'), b = document.createElement('b'); b.textContent = txt; g.innerHTML = ''; g.appendChild(b); g.style.left = (L.tab.x + L.tab.w / 2) + 'px'; g.style.top = (L.tab.y + L.tab.h * .42) + 'px'; },
  reagirJogada() {
    const m = T.mov;
    if (m.especiais >= 2 || m.removidas >= 20) { Rei.reagir('combo'); Jogo.grito(pega(['Majestoso!', 'Divino!', 'Espetacular!'])); Som.uau(); Jogo.balao(pega(FALAS.combo)); }
    else if (m.removidas >= 12 || T.cascata >= 3) { Rei.reagir('feliz'); Jogo.grito(pega(['Incrível!', 'Sensacional!', 'Ótimo!'])); Jogo.balao(pega(FALAS.feliz), 1.8); }
    else if (m.especiais) Rei.reagir('feliz');
    const perigo = T.jogadas <= 5 && T.jogadas > 0 && !metasFeitas();
    if (perigo && !T.perigo) { Rei.reagir('susto'); Som.susto(); Jogo.balao(T.jogadas === 5 ? 'Só 5 jogadas!' : pega(FALAS.panico)); }
    T.perigo = perigo; if (!Resgate.ativo) Som.intensidade(perigo ? .8 : 0); Rei.base(perigo || (Resgate.ativo && Resgate.p >= .65 && !metasFeitas()) ? 'panico' : 'normal'); HUD.jogadas();
  },
  async vencer() {
    T.ativo = false; HUD.jogadas(); Rei.base('normal'); Rei.reagir('combo');
    const sobra = T.jogadas; await espera(.4); if (Resgate.ativo) await Resgate.libertar(); if (MA()) await MA().mod.festa(); else await festaReal();
    const ini = T.jogadasIni, est = sobra >= ini * .3 ? 3 : sobra >= ini * .15 ? 2 : 1;
    const ant = S.estrelas[T.nivel] || 0, ganhoM = 20 + est * 10 + (ant ? 0 : 30);
    S.estrelas[T.nivel] = Math.max(ant, est); S.moedas += ganhoM; while (S.estrelas[S.nivel] && S.nivel < NIVEIS.length) S.nivel++; S.ultimoVenceu = T.nivel; salvar(); HUD.topo();
    Rei.reagir('vitoria'); Jogo.balao(pega(FALAS.vitoria), 4); Som.musica(null); Som.vitoria();
    Confete.chuva(L.W, L.H, 160); Confete.explodir(0, -L.H / 2, 90, 900);
    await espera(.8);
    mostrarFim(true, est, ganhoM);
  },
  async perder() {
    T.ativo = false; HUD.jogadas(); if (Resgate.ativo) await Resgate.final();
    Rei.base('triste'); Rei.reagir('triste'); Som.musica(null); Som.derrota(); Jogo.balao(Resgate.ativo ? 'O rei precisa de ajuda!' : pega(FALAS.triste), 4);
    setTimeout(() => mostrarFim(false, 0, 0), 900);
  },
};
function posicionarBalao() {
  const b = $('#balao'); let x, y;
  if (Resgate.ativo) { const q = Rei.pontoBalao();[x, y] = telaDe(q.x, q.y, q.z); }
  else { const p = Rei.pontoBalao().project(Rei.cam); x = L.rei.x + (p.x + 1) / 2 * L.rei.w; y = L.rei.y + (1 - p.y) / 2 * L.rei.h; }
  b.style.left = Math.min(x, L.W - 180) + 'px'; b.style.top = Math.max((Resgate.ativo ? L.tab.y : L.rei.y) + 4, y - b.offsetHeight) + 'px';
}

// ---------- telas ----------
const telas = ['#telaInicio', '#telaNivel', '#telaFim', '#telaPausa', '#telaBau', '#telaMundos'];
function mostrar(id) { document.body.classList.toggle('noMapa', id === '#telaInicio' || id === '#telaMundos'); telas.forEach(t => $(t).hidden = t !== id); }
// Modos "à parte" (sem tabuleiro de joias). Para entrar um modo novo: criar fonte/modo-xxx.js com a mesma forma de Torre
// e acrescentar uma linha aqui (e o nome do arquivo em montar.mjs). Cada módulo oferece: carregar(nv), entrada(), festa(),
// sair(), update(dt), enquadrar(), cena, cam, fx[], ativo; e, se quiser, toque(tipo, e) e recarregar(n).
// chave = T.modo; nivel = valor de `modo` em niveis.js; cheia = cena ocupa a tela toda (rei num canto); extra = jogadas/bolas
// vendidas por 300 moedas; barra = id da barra de baixo (só Pintura).
const MODOS = {
  pin: { mod: Pintura, nivel: 'pintura', rotulo: 'Pintura', faixa: 'Pintura! Nível ', unidade: 'jogadas', painel: 'Jogadas', musica: 'pintura', cheia: false, extra: 3, barra: 'potes', fala: 'Os números nos potes mostram quantos blocos cada cor pinta!', falaT: 3.6,
    intro: 'Escolha os potes de tinta: a parte pintada engole os blocos vizinhos da mesma cor. Pinte a escultura inteira!' },
  bur: { mod: Buraco, nivel: 'buraco', rotulo: 'Buraco do Mago', faixa: 'Buraco do Mago! Nível ', unidade: 'segundos', painel: 'Segundos', musica: 'buraco', cheia: true, extra: 8, fala: 'Arraste o portal pelo chão e engula tudo!', falaT: 3.4,
    intro: 'Arraste o portal mágico para engolir tesouros: quanto mais engole, maior ele fica. Antes do tempo acabar, tudo vira bola de fogo contra o dragão!' },
  sai: { mod: Saida, nivel: 'saida', rotulo: 'Saída Real', faixa: 'Saída Real! Nível ', unidade: 'toques', painel: 'Toques', musica: 'saida', cheia: true, extra: 3, perda: 'Engarrafamento real!', fala: 'Toque num veículo para ele sair. Libere a carruagem do Rei!', falaT: 3.6,
    intro: 'Toque nos veículos na ordem certa para abrir caminho e tirar a carruagem real do pátio. Quem está na frente fica vermelho!' },
  tor: { mod: Torre, nivel: 'torre', rotulo: 'Torre Esmagadora', faixa: 'Torre Esmagadora! Nível ', unidade: 'corações', painel: 'Corações', musica: 'torre', cheia: true, extra: 2, perda: 'Ai, os espinhos!', fala: 'Segure para esmagar e arraste para girar a torre!', falaT: 3.6,
    intro: 'Arraste para girar a torre e segure o dedo para a bola esmagar. Passe pelos buracos, quebre as cores e fuja das peças pretas! 3 anéis seguidos viram bola de fogo.' },
  pno: { mod: Pino, nivel: 'pino', rotulo: 'Puxe o Pino', faixa: 'Puxe o Pino! Nível ', unidade: 'pinos', painel: 'Pinos', musica: 'pino', cheia: true, extra: 0, perda: 'O Rei se deu mal!', fala: 'Toque num pino dourado para puxá-lo!', falaT: 3.4,
    intro: 'Puxe os pinos para o ouro cair até o Rei. Lava e monstros machucam: pense antes de puxar! Lava + água vira pedra.' },
  por: { mod: Portoes, nivel: 'portoes', rotulo: 'Portões Reais', faixa: 'Portões Reais! Nível ', unidade: 'súditos', painel: 'Súditos', musica: 'portoes', cheia: true, extra: 8, fala: 'Toque rápido e arraste: a tropa vai atrás do dedo!', falaT: 3.6,
    intro: 'Toque bem rápido para soltar súditos e arraste o dedo para guiá-los. Passe pelos portões que multiplicam, fuja dos vermelhos e derrube o chefe!' },
};
const chaveModo = nv => Object.keys(MODOS).find(k => MODOS[k].nivel === nv.modo) || 'joias';
const MA = () => MODOS[T.modo] || null; // modo à parte em andamento (ou null: joias/resgate)
const modoDe = nv => { const k = chaveModo(nv); return k !== 'joias' ? MODOS[k].nivel : nv.resgate ? 'resgate' : 'joias'; };
const SVG_BAU = '<svg viewBox="0 0 60 52"><path d="M6 22h48v26H6z" fill="#b8642a" stroke="#5a2a08" stroke-width="2.5"/><path d="M6 22c0-14 48-14 48 0z" fill="#d07a34" stroke="#5a2a08" stroke-width="2.5"/><path d="M4 21h52v5H4z" fill="#ffc83a" stroke="#8a5a00" stroke-width="2"/><path d="M26 24h8v10h-8z" fill="#ffc83a" stroke="#8a5a00" stroke-width="2"/><path d="M14 22v26M46 22v26" stroke="#ffc83a" stroke-width="3"/></svg>';
const SVG_COROA = '<svg viewBox="0 0 46 40"><path d="M4 32L2 10l11 9 10-15 10 15 11-9-2 22z" fill="#ffd34d" stroke="#8a5a00" stroke-width="2.5" stroke-linejoin="round"/><rect x="4" y="31" width="38" height="6" rx="2" fill="#f0a20b" stroke="#8a5a00" stroke-width="2"/><circle cx="23" cy="21" r="3.5" fill="#ff2f55"/></svg>';
const ICONE = { joias: { t: 'cor', cor: 0 }, resgate: { t: 'entulho' }, portoes: { t: 'portao' }, buraco: { t: 'portal' }, pino: { t: 'pino' }, torre: { t: 'torre' }, saida: { t: 'carruagem' } };
const NOME_MODO = nv => ({ joias: 'Joias', resgate: 'Resgate' })[modoDe(nv)] || MODOS[chaveModo(nv)].rotulo;
const CADEADO = '<svg viewBox="0 0 40 40"><path d="M12 19v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#e8edf4" stroke-width="4.5"/><rect x="7" y="18" width="26" height="18" rx="4" fill="#ffc83a" stroke="#8a5a00" stroke-width="2"/><circle cx="20" cy="27" r="3" fill="#5a3a00"/></svg>';
// Mapa: um trecho pintado para cada mundo (de baixo para cima). As pinturas só existem enquanto estão perto da tela.
const Mapa = { PASSO: 92, BASE: 190, TOPO: 260, olho: null };
Mapa.SH = Mapa.PASSO * POR_MUNDO + 130;
Mapa.H = Mapa.BASE + Mapa.SH * MUNDOS.length + Mapa.TOPO;
Mapa.x = y => 50 + Math.sin((Mapa.H - y) / Mapa.PASSO * .85) * 27;
Mapa.y = n => { const w = mundoDe(n); return Mapa.H - Mapa.BASE - w * Mapa.SH - 95 - (n - 1 - w * POR_MUNDO) * Mapa.PASSO; };
Mapa.pintar = el => {
  const w = +el.dataset.w, cv = el.querySelector('canvas'), lar = el.clientWidth, alt = el.clientHeight, k = Math.min(devicePixelRatio || 1, 1.5), y0 = el.offsetTop; if (cv.width === Math.round(lar * k)) return;
  cv.width = Math.round(lar * k); cv.height = Math.round(alt * k); const T3 = cenario(MUNDOS[w]), g = cv.getContext('2d'), tx = y => Mapa.x(y0 + y / k) / 100 * cv.width;
  const linha = (l, cor, tr) => { g.beginPath(); for (let y = -10; y <= cv.height + 10; y += 8) y < 0 ? g.moveTo(tx(y), y) : g.lineTo(tx(y), y); g.lineWidth = l * k; g.strokeStyle = cor; g.setLineDash(tr || []); g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); g.setLineDash([]); };
  pintarTrecho(cv, T3, w + 3, tx);
  linha(44, 'rgba(20,10,50,.25)'); linha(38, cssH(hexMix(T3.rua, 0x2a1040, .45))); linha(31, cssH(T3.rua)); linha(23, cssH(hexMix(T3.rua, 0xffffff, .22))); linha(4, cssH(hexMix(T3.rua, 0x3a2050, .35)), [2 * k, 17 * k]);
};
Mapa.soltar = el => { const cv = el.querySelector('canvas'); cv.width = cv.height = 1; };
Mapa.ir = (n, suave) => { const t = $('#telaInicio'); t.scrollTo({ top: Mapa.y(n) - t.clientHeight * .52, behavior: suave ? 'smooth' : 'instant' }); };
function montarMapa() {
  const mapa = $('#mapa'), nos = $('#mapaNos'), N = NIVEIS.length, prox = proximo(); mapa.style.height = Mapa.H + 'px';
  if (!Mapa.olho) {
    Mapa.olho = new IntersectionObserver(l => l.forEach(e => e.isIntersecting ? Mapa.pintar(e.target) : Mapa.soltar(e.target)), { root: $('#telaInicio'), rootMargin: '500px 0px' });
    MUNDOS.forEach((m, w) => {
      const s = document.createElement('div'), ini = w ? 0 : Mapa.BASE, fim = w === MUNDOS.length - 1 ? Mapa.TOPO : 0; s.className = 'trecho'; s.dataset.w = w; s.innerHTML = '<canvas width="1" height="1"></canvas>';
      s.style.top = Mapa.H - Mapa.BASE - (w + 1) * Mapa.SH - fim + 'px'; s.style.height = Mapa.SH + ini + fim + 'px'; s.style.background = cssH(CEN[m].chao); $('#mapaTrechos').appendChild(s); Mapa.olho.observe(s);
      const d = document.createElement('div'); d.className = 'divisa'; d.style.top = Mapa.H - Mapa.BASE - w * Mapa.SH + 'px'; d.innerHTML = `<div><small>Mundo ${w + 1}</small><b>${CEN[m].nome}</b><span></span></div>`; $('#mapaTrechos').appendChild(d);
    });
    let y0 = null; $('#telaInicio').addEventListener('scroll', e => { const y = e.target.scrollTop; if (y0 === null || !Mapa.pronto) y0 = y; $('#logo').classList.toggle('some', Math.abs(y - y0) > 60); }, { passive: true });
  }
  Mapa.pronto = false; $('#logo').classList.remove('some');
  document.querySelectorAll('.divisa span').forEach((s, w) => s.textContent = `★ ${estrelasMundo(w)}/${POR_MUNDO * 3}`);
  const f = document.createDocumentFragment();
  NIVEIS.forEach((nv, i) => {
    const n = i + 1, y = Mapa.y(n), x = Mapa.x(y), e = S.estrelas[n] || 0, tranc = !aberto(n), modo = modoDe(nv);
    const b = document.createElement('button'); b.className = `no ${modo}` + (tranc ? ' trancado' : n === prox ? ' atual' : ' feito') + (n % POR_MUNDO === 0 ? ' grande' : '');
    b.style.left = x + '%'; b.style.top = y + 'px'; b.title = b.ariaLabel = `Desafio ${n}: ${NOME_MODO(nv)}`;
    b.innerHTML = `<span>${n}</span><em>${tranc ? CADEADO : svgMeta(ICONE[modo])}</em>` + (tranc ? '' : `<small>${'★'.repeat(e)}<i>${'★'.repeat(3 - e)}</i></small>`);
    b.onclick = () => { Som.init(); Som.clique(); if (!tranc) abrirNivel(n); else { Som.nao(); Jogo.balao('Vença o desafio anterior primeiro!'); } };
    f.appendChild(b);
    if (n === prox) { const r = document.createElement('div'); r.className = 'reiMarca'; r.innerHTML = SVG_COROA; r.style.left = x + '%'; r.style.top = (y - 44) + 'px'; f.appendChild(r); }
    if (BAUS.includes(n)) {
      const yb = y - Mapa.PASSO / 2, xb = Mapa.x(yb), estado = S.baus && S.baus[n] ? 'aberto' : S.estrelas[n] || S.nivel > n ? 'pronto' : 'fechado';
      const c = document.createElement('button'); c.className = 'bauNo ' + estado; c.innerHTML = SVG_BAU; c.title = 'Baú Real';
      c.style.left = (xb > 50 ? xb - 33 : xb + 33) + '%'; c.style.top = yb + 'px';
      c.onclick = () => { Som.init(); if (estado === 'pronto') abrirBau(n); else if (estado === 'fechado') { Som.nao(); Jogo.balao(`Vença o desafio ${n} para abrir este baú!`); } else Jogo.balao('Esse baú já foi aberto.'); };
      f.appendChild(c);
    }
  });
  nos.replaceChildren(f);
  $('#bJogar').textContent = `Jogar ${prox}`; $('#bJogar').onclick = () => { Som.init(); Som.clique(); abrirNivel(prox); };
  requestAnimationFrame(() => { Mapa.ir(prox); setTimeout(() => Mapa.pronto = true, 300); });
}
// tela com os 15 mundos
function abrirMundos() {
  const l = $('#listaMundos'); l.innerHTML = '';
  MUNDOS.forEach((m, w) => {
    const b = document.createElement('button'), T3 = cenario(m), cv = document.createElement('canvas'); cv.width = 260; cv.height = 150; pintarPaisagem(cv, T3, { hz: .5, sem: w + 2 }); b.appendChild(cv);
    const feitos = Array.from({ length: POR_MUNDO }, (_, i) => S.estrelas[w * POR_MUNDO + i + 1] ? 1 : 0).reduce((a, c) => a + c, 0);
    b.insertAdjacentHTML('beforeend', `<b>${T3.nome}</b><small>${w * POR_MUNDO + 1} a ${(w + 1) * POR_MUNDO}<i>★ ${estrelasMundo(w)}/${POR_MUNDO * 3}</i></small><u style="width:${feitos / POR_MUNDO * 100}%"></u>`);
    b.onclick = () => { Som.clique(); mostrar('#telaInicio'); let n = w * POR_MUNDO + 1; while (n < (w + 1) * POR_MUNDO && S.estrelas[n]) n++; Mapa.ir(n); };
    l.appendChild(b);
  });
  mostrar('#telaMundos');
}
$('#bMundos').onclick = () => { Som.init(); Som.clique(); abrirMundos(); }; $('#bFecharMundos').onclick = () => { Som.clique(); mostrar('#telaInicio'); };
async function abrirBau(n) {
  const i = BAUS.indexOf(n), premio = { moedas: 150 + Math.min(i, 10) * 75, martelo: 1 + (i % 2), flecha: 1, canhao: i >= 1 ? 1 : 0 };
  S.baus = S.baus || {}; S.baus[n] = true; S.moedas += premio.moedas; S.reforcos = S.reforcos || { martelo: 0, flecha: 0, canhao: 0 };
  for (const k of ['martelo', 'flecha', 'canhao']) S.reforcos[k] = (S.reforcos[k] || 0) + premio[k];
  salvar(); mostrar('#telaBau'); $('#bauPremios').innerHTML = ''; $('#bPegar').hidden = true; $('.bauCartao').style.visibility = 'hidden'; balaoT = 0; $('#balao').classList.remove('ver');
  await Bau.abrir();
  const ic = r => document.querySelector(`#reforcos button[data-r="${r}"] svg`).outerHTML;
  $('#bauPremios').innerHTML = `<span><i class="ico moeda"></i>+${premio.moedas}</span>` + ['martelo', 'flecha', 'canhao'].filter(k => premio[k]).map((k, j) => `<span style="animation-delay:${.15 * (j + 1)}s">${ic(k)}+${premio[k]}</span>`).join('');
  $('#bPegar').hidden = false; $('.bauCartao').style.visibility = ''; HUD.topo(); Rei.reagir('vitoria'); Jogo.balao('Reforços! Use nos níveis de joias.', 3);
}
$('#bPegar').onclick = () => { Som.clique(); Bau.fechar(); Rei.parar(); irInicio(); };
function atualizarReforcos() {
  const r = S.reforcos || {};
  document.querySelectorAll('#reforcos button').forEach(b => { const n = b.dataset.r === 'dica' ? (T.dicas || 0) : r[b.dataset.r] || 0; b.hidden = b.dataset.r !== 'dica' && !n; b.querySelector('b').textContent = n; b.disabled = n <= 0; b.classList.toggle('ativo', T.reforco === b.dataset.r); });
}
document.querySelectorAll('#reforcos button').forEach(b => b.onclick = () => {
  Som.init(); if (!T.ativo || T.ocupado || T.modo !== 'joias') return; const r = b.dataset.r;
  if (r === 'dica') { if ((T.dicas || 0) > 0 && Jogo.mostrarDica()) { T.dicas--; Som.especial(); } atualizarReforcos(); return; }
  T.reforco = T.reforco === r ? null : r; Som.clique(); atualizarReforcos();
  if (T.reforco) Jogo.balao({ martelo: 'Toque na peça que o martelo vai quebrar.', flecha: 'Toque numa peça: a flecha limpa a linha inteira.', canhao: 'Toque numa peça: o canhão limpa a coluna inteira.' }[r], 2.6);
});
const martelo = (() => { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1.1, 10), new THREE.MeshStandardMaterial({ color: 0xa0602a, roughness: .6 })); c.position.y = -.55; g.add(c); const h = new THREE.Mesh(new THREE.BoxGeometry(.65, .34, .34), MAT.ouro); h.position.y = -1.1; g.add(h); g.visible = false; tabG.add(g); return g; })();
async function usarReforco(k) {
  const r = T.reforco; T.reforco = null;
  if (!k || !S.reforcos || (S.reforcos[r] || 0) <= 0 || T.ocupado) { atualizarReforcos(); return; }
  S.reforcos[r]--; salvar(); atualizarReforcos(); T.ocupado = true; desselecionar(); inicioJogada();
  if (r === 'martelo') {
    const p = posCel(k.r, k.c); martelo.visible = true; martelo.position.set(p.x + .4, p.y + 1.6, 1.4);
    await Anim.add(.32, t => { martelo.rotation.z = -1.4 + t * 2.1; martelo.position.y = p.y + 1.6 - t * .2; }, Ease.inn);
    Som.pancada(10); tremerTela(.25); fxBr.emitir(p.x, p.y, .5, { tam: 2, vida: .3 }); atingir(k); await espera(.15); martelo.visible = false;
  } else { Som.foguete(); await linhaFoguete(k.r, k.c, r === 'flecha' ? 'h' : 'v', true); }
  Som.uau(); await resolver(); await fimJogada();
}
function irInicio() {
  T.ativo = false; T.emNivel = false; Resgate.sair(); sairModos(); T.modo = 'joias'; T.reforco = null; $('#painel').hidden = true; $('#bPausa').hidden = true; Rei.base('normal'); Rei.parar();
  mostrar('#telaInicio'); fundoDe(temaDe(proximo())); dispor(); montarMapa(); Som.musica('mapa'); HUD.topo(); setTimeout(() => { Rei.reagir('aceno'); Jogo.balao(pega(FALAS.inicio)); }, 300);
}
function abrirNivel(n) {
  regenerarVidas();
  if (S.vidas <= 0) { HUD.topo(); Jogo.balao('Sem vidas! Espere um pouquinho que elas voltam.', 3); Rei.reagir('susto'); return; }
  const nv = NIVEIS[n - 1], T3 = temaDe(n); T.nivel = n; corDoTabuleiro(T3); fundoDe(T3); const ck = chaveModo(nv), M = MODOS[ck] || null; T.modo = ck; T.reforco = null; T.dicas = 3; T.ofereceu = false;
  $('#nNum').textContent = n; { const cv = $('#nFoto'); pintarPaisagem(cv, T3, { hz: .62, sem: n }); $('#nLugar').textContent = T3.nome + ({ tarde: ' ao entardecer', noite: ' à noite' }[T3.hora] || '') + ` · ${n} de ${NIVEIS.length}`; } $('#nJog').nextSibling.textContent = ' ' + (M ? M.unidade : 'jogadas');
  sairModos(M); if (M) { Resgate.sair(); M.mod.carregar(nv); } else { carregarNivel(nv); for (const o of pecasG.children) o.visible = false; }
  $('#nJog').textContent = T.jogadas;
  $('#nFaixa').classList.toggle('resgate', !!nv.resgate); $('#nFaixa').firstChild.textContent = nv.resgate ? 'Resgate! Nível ' : M ? M.faixa : 'Nível ';
  for (const k in MODOS) $('#nFaixa').classList.toggle(MODOS[k].nivel, k === ck);
  document.querySelector('#painel .jogadas span').textContent = M ? M.painel : 'Jogadas';
  $('#nResgate').hidden = !M && !nv.resgate; if (M) $('#nResgate').textContent = M.intro;
  if (nv.resgate) $('#nResgate').textContent = { lava: 'A lava está subindo na sala do rei!', agua: 'A sala do rei está enchendo de água!', teto: 'O teto de espinhos está descendo!', espinhos: 'Uma parede de espinhos vem chegando!' }[nv.resgate.perigo] + ' Quebre o entulho do canal para a pilha descer e soltar o Rei Minhoca.';
  $('#nMetas').innerHTML = T.metas.map(m => `<div class="meta">${svgMeta(m)}<b>${m.n}</b></div>`).join('');
  T.emNivel = true; atualizarReforcos(); $('#painel').hidden = false; HUD.montarMetas(); HUD.jogadas(); HUD.pontos(); $('#hNivel').textContent = n;
  dispor(); mostrar('#telaNivel');
}
async function comecarNivel() {
  mostrar(null); $('#bPausa').hidden = false; T.perigo = false; Rei.base('normal');
  Som.musica(musicaDe()); Som.intensidade(0);
  if (MA()) await MA().mod.entrada(); else await entradaPecas(); T.ativo = true; T.ocupado = false;
  const nv = NIVEIS[T.nivel - 1];
  if (MA()) { Rei.reagir('aceno'); Jogo.balao(nv.dica || MA().fala, MA().falaT); }
  else if (Resgate.ativo) { Rei.reagir('susto'); Som.susto(); Jogo.balao(Resgate.fala(0), 3.2); } else { Rei.reagir('aceno'); Jogo.balao(nv.dica || pega(FALAS.inicio), 3.4); }
}
function mostrarFim(venceu, est, moedas) {
  const tf = $('#telaFim'); tf.classList.toggle('perdeu', !venceu);
  $('#fTitulo').textContent = venceu ? 'Nível concluído!' : MA() && MA().perda || 'Acabaram as jogadas!';
  const estr = [...tf.querySelectorAll('.estrelasFim i')]; estr.forEach(e => e.className = ''); tf.querySelector('.estrelasFim').hidden = !venceu;
  $('#fGanho').innerHTML = venceu ? `<span><i class="ico moeda"></i>+${moedas}</span><span>${T.pontos.toLocaleString('pt-BR')} pts</span>` : '';
  const b1 = $('#bFim1'), b2 = $('#bFim2');
  if (venceu) {
    $('#fTexto').textContent = T.nivel >= NIVEIS.length ? `Você venceu os ${NIVEIS.length} desafios do reino!` : T.nivel % POR_MUNDO === 0 ? `Mundo ${mundoDe(T.nivel) + 1} concluído! Próxima parada: ${CEN[MUNDOS[mundoDe(T.nivel + 1)]].nome}!` : 'O reino agradece!';
    b1.textContent = T.nivel >= NIVEIS.length ? 'Jogar de novo' : 'Próximo nível'; b1.className = 'botao verde grande'; b1.disabled = false;
    b1.onclick = () => { Som.clique(); abrirNivel(Math.min(NIVEIS.length, T.nivel + 1)); };
    b2.textContent = 'Mapa'; b2.onclick = () => { Som.clique(); irInicio(); };
    estr.forEach((e, i) => { if (i < est) setTimeout(() => { e.className = 'on'; Som.estrela(i); }, 450 + i * 420); });
    setTimeout(() => Som.moeda(), 450 + est * 420);
  } else {
    const falta = T.metas.reduce((a, m) => a + Math.max(0, m.falta), 0), semExtra = MA() && !MA().extra;
    $('#fTexto').textContent = `Faltou pouco: ${falta} para completar. ` + `Comprar +${MA() ? MA().extra : 5} ${MA() ? MA().unidade : 'jogadas'}?`;
    const extra = MA() ? MA().extra : 5; b1.textContent = `Mais ${extra} ${MA() ? MA().unidade : 'jogadas'} (300 moedas)`; b1.className = 'botao dourado'; b1.disabled = S.moedas < 300;
    b1.onclick = () => { if (S.moedas < 300) return; Som.moeda(); S.moedas -= 300; salvar(); HUD.topo(); T.jogadas += extra; if (MA() && MA().mod.recarregar) MA().mod.recarregar(extra); Resgate.recuar(); Som.musica(musicaDe()); mostrar(null); T.ativo = true; T.ocupado = false; T.perigo = false; Rei.parar(); Rei.base('normal'); Rei.reagir('feliz'); Jogo.balao('Ufa! Mais uma chance!'); HUD.jogadas(); };
    b2.textContent = 'Tentar de novo (−1 vida)'; b2.onclick = () => { Som.clique(); perderVida(); Rei.parar(); if (S.vidas > 0) abrirNivel(T.nivel); else irInicio(); };
    if (semExtra) { $('#fTexto').textContent = 'Tente outra ordem de pinos!'; b1.textContent = 'Tentar de novo (−1 vida)'; b1.className = 'botao verde grande'; b1.disabled = false; b1.onclick = b2.onclick; b2.textContent = 'Níveis'; b2.onclick = () => { Som.clique(); Rei.parar(); irInicio(); }; }
    b2.insertAdjacentHTML('afterend', '');
  }
  mostrar('#telaFim');
}
const musicaDe = () => MA() ? MA().musica : Resgate.ativo ? 'resgate' : 'joias';
function sairModos(exceto) { for (const k in MODOS) if (MODOS[k] !== exceto) MODOS[k].mod.sair(); }
function perderVida() { regenerarVidas(); if (S.vidas >= VIDA_MAX) S.vidaT = Date.now(); S.vidas = Math.max(0, S.vidas - 1); salvar(); HUD.topo(); }

$('#bComecar').onclick = () => { Som.init(); Som.clique(); comecarNivel(); };
$('#bVoltarNivel').onclick = () => { Som.clique(); irInicio(); };
$('#bPausa').onclick = () => { Som.init(); Som.clique(); if (!T.emNivel) return; mostrar('#telaPausa'); };
$('#bContinuar').onclick = () => { Som.clique(); mostrar(null); };
$('#bReiniciar').onclick = () => { Som.clique(); if (T.ocupado && T.ativo) return; perderVida(); if (S.vidas > 0) abrirNivel(T.nivel); else irInicio(); };
$('#bSairNivel').onclick = () => { Som.clique(); perderVida(); irInicio(); };
$('#bSom').onclick = () => { Som.init(); const on = Som.alternar(); $('#bSom').classList.toggle('mudo', !on); };
$('#bSom').classList.toggle('mudo', !Som.ligado());
addEventListener('keydown', e => { if (e.key === 'm' || e.key === 'M') $('#bSom').click(); if (e.key === 'Escape' && T.emNivel) $('#telaPausa').hidden ? $('#bPausa').click() : $('#bContinuar').click(); });

// ---------- toque e mouse ----------
const tela = $('#tela'); let toque = null;
const pausado = () => telas.some(t => !$(t).hidden);
tela.addEventListener('pointerdown', e => {
  Som.init();
  if (MA() && MA().mod.toque) { if (!pausado()) { MA().mod.toque('down', e); tela.setPointerCapture?.(e.pointerId); } return; }
  if (L.rei.w > 2) { const rx = (e.clientX - (L.rei.x + L.rei.w / 2)) / (L.rei.w / 2), ry = (e.clientY - (L.rei.y + L.rei.h * .3)) / (L.rei.h / 2); Rei.olhar(rx, ry); }
  if (e.clientX >= L.rei.x && e.clientX <= L.rei.x + L.rei.w && e.clientY >= L.rei.y && e.clientY <= L.rei.y + L.rei.h) { if (!T.ativo || !T.ocupado) { Rei.reagir(pega(['feliz', 'aceno', 'susto'])); Jogo.balao(pega(['Ei! Isso faz cócegas!', 'Minha coroa!', 'Hehe!', 'Sou o Rei Minhoca!'])); } return; }
  if (MA() || !T.ativo || T.ocupado || pausado()) return;
  const k = celulaNaTela(e.clientX, e.clientY); if (!k) { desselecionar(); return; }
  toque = { k, x: e.clientX, y: e.clientY, moveu: false }; tela.setPointerCapture?.(e.pointerId);
});
tela.addEventListener('pointermove', e => {
  if (MA() && MA().mod.toque) { if (!pausado()) MA().mod.toque('move', e); return; }
  if (!toque || toque.moveu || T.reforco) return;
  const dx = e.clientX - toque.x, dy = e.clientY - toque.y, lim = Math.max(14, L.tab.h / T.Nr * .3);
  if (Math.hypot(dx, dy) < lim) return;
  toque.moveu = true; const k = toque.k;
  const alvo = Math.abs(dx) > Math.abs(dy) ? celula(k.r, k.c + Math.sign(dx)) : celula(k.r + Math.sign(dy), k.c);
  if (alvo) tentarTroca(k, alvo); else { if (k.gema) balancar(k.gema.mesh); }
});
tela.addEventListener('pointerup', e => {
  if (MA() && MA().mod.toque) { if (!pausado()) MA().mod.toque('up', e); return; }
  if (!toque) return; const t = toque; toque = null; if (t.moveu || !T.ativo || T.ocupado) return;
  const k = t.k;
  if (T.reforco) { usarReforco(k); return; }
  if (k.gema && k.gema.tipo !== 'n' && !k.corrente) { tocarEspecial(k); return; }
  if (T.sel && T.sel !== k && Math.abs(T.sel.r - k.r) + Math.abs(T.sel.c - k.c) === 1) { tentarTroca(T.sel, k); return; }
  if (T.sel === k) { desselecionar(); return; }
  desselecionar(); if (movel(k)) selecionar(k); else { const o = k.bloco || k.gema; if (o && o.mesh) { balancar(o.mesh); Som.nao(); } }
});
tela.addEventListener('pointercancel', () => { toque = null; });

// ---------- disposição na tela ----------
// paisagem pintada atrás de tudo (joias, resgate, telas); muda com o lugar do nível
const Fundo = { T: null, k: '' };
function fundoDe(T3) { Fundo.T = T3; }
function pintarFundo() {
  const T3 = Fundo.T; if (!T3) return; const hz = T.emNivel && !L.paisagem ? .3 : .56, k = [T3.id, T3.hora, L.W, L.H, hz].join(); if (k === Fundo.k) return; Fundo.k = k;
  const cv = $('#fundo'), q = Math.min(1.5, Math.max(1, 900 / Math.max(L.W, L.H)) * Math.min(devicePixelRatio || 1, 1.5)); cv.width = Math.round(L.W * q); cv.height = Math.round(L.H * q); pintarPaisagem(cv, T3, { hz, sem: 7 });
}
function dispor() {
  const W = innerWidth, H = innerHeight; L.W = W; L.H = H; R.setSize(W, H, false);
  camOver.left = -W / 2; camOver.right = W / 2; camOver.top = H / 2; camOver.bottom = -H / 2; camOver.updateProjectionMatrix();
  const topoB = $('#topo').getBoundingClientRect().bottom + 4, pn = $('#painel'), naTela = T.emNivel, m = 8;
  L.paisagem = W > H * 1.15;
  if (L.paisagem) {
    const cw = Math.min(W * .36, 440);
    let y = topoB;
    if (naTela) { Object.assign(pn.style, { left: m + 'px', top: y + 'px', width: (cw - m * 2) + 'px', flexWrap: 'wrap' }); y += pn.offsetHeight + 8; }
    L.rei = { x: m, y, w: cw - m * 2, h: H - y - m };
    L.tab = { x: cw, y: topoB, w: W - cw - m, h: H - topoB - m };
  } else {
    let y = topoB;
    if (naTela) { Object.assign(pn.style, { left: m + 'px', top: y + 'px', width: (W - m * 2) + 'px', flexWrap: 'nowrap' }); y += pn.offsetHeight + 8; }
    const rh = Math.round(naTela ? (MA() && MA().barra ? clamp(H * .19, 110, 190) : clamp(H - y - 14 - W * (T.Nr + 1.5) / (T.Nc + 1.2), 120, 330)) : clamp(H * .3, 120, 300));
    L.rei = { x: m, y, w: W - m * 2, h: rh };
    L.tab = { x: 0, y: y + rh + 6, w: W, h: H - (y + rh + 6) - m };
  }
  if (!naTela) { L.tab = { x: 0, y: 0, w: W, h: H }; const h = L.paisagem ? Math.min(H * .5, 400) : Math.min(H * .25, 215); L.rei = L.paisagem ? { x: m, y: H - h - m, w: Math.min(W * .25, 320), h } : { x: 0, y: H - h - 4, w: Math.min(W * .42, 200), h }; }
  if (Resgate.ativo) { L.rei = { x: 0, y: 0, w: 0, h: 0 }; if (L.paisagem) { const cw = Math.min(W * .3, 360); Object.assign(pn.style, { left: m + 'px', top: topoB + 'px', width: (cw - m * 2) + 'px', flexWrap: 'wrap' }); L.tab = { x: cw, y: topoB, w: W - cw - m, h: H - topoB - m }; } else { const y = topoB + pn.offsetHeight + 8, hNec = W * (T.Nr + 1.1 + Resgate.alturaTopo) / (T.Nc + 1.1) * 1.05; L.tab = { x: 0, y, w: W, h: Math.min(H - y - m, hNec) }; } }
  if (MA() && MA().cheia && MA().mod.ativo) { L.rei = { x: 0, y: 0, w: 0, h: 0 }; if (L.paisagem) { Object.assign(pn.style, { left: m + 'px', top: topoB + 'px', width: Math.min(W * .3, 360) - m * 2 + 'px', flexWrap: 'wrap' }); L.tab = { x: 0, y: 0, w: W, h: H }; L.rei = { x: m, y: H - Math.min(H * .42, 320) - m, w: Math.min(W * .22, 260), h: Math.min(H * .42, 320) }; } else { const y = topoB + pn.offsetHeight + 4; L.tab = { x: 0, y, w: W, h: H - y }; L.rei = { x: 0, y: H - Math.min(H * .24, 230), w: Math.min(W * .4, 220), h: Math.min(H * .24, 230) }; } }
  pintarFundo();
  for (const id of ['#telaInicio']) Object.assign($(id).style, { left: L.tab.x + 'px', top: L.tab.y + 'px', width: L.tab.w + 'px', height: L.tab.h + 'px' });
  const barra = T.emNivel ? (MA() ? (MA().barra ? $('#' + MA().barra) : null) : T.modo === 'joias' ? $('#reforcos') : null) : null;
  $('#reforcos').hidden = !(barra && barra.id === 'reforcos');
  if (barra) { const hb = barra.id === 'potes' ? 88 : 62; L.tab.h -= hb; Object.assign(barra.style, { left: L.tab.x + 'px', top: (L.tab.y + L.tab.h + 2) + 'px', width: L.tab.w + 'px', height: (hb - 6) + 'px' }); }
  if (MA() && MA().mod.ativo) MA().mod.enquadrar();
  if (MA() && MA().cheia && MA().mod.ativo) Rei.enquadrar(L.rei, false); else if (!Resgate.ativo) Rei.enquadrar(L.rei, naTela && !L.paisagem && L.rei.w / L.rei.h > 1.7); enquadrarTab(); posicionarBalao();
}
addEventListener('resize', dispor);

// ---------- laço ----------
// pacote visual (brilho, cor e contraste) para todos os modos: uma cadeia só, trocando a cena. Em aparelho fraco ela baixa
// a qualidade sozinha e desliga as sombras.
let vis = null, tamVis = '', nivelVis = 2;
function visual(w, h, cena, cam, aberta) {
  if (!vis) { vis = Visual.montar({ R, cena, cam, movel: CELULAR, pr: Math.min(devicePixelRatio || 1, CELULAR ? 1.75 : 2), cantos: false, suaviza: 4, brilho: { forca: .16, raio: .5, limiar: 2.2 }, grade: { vinheta: 0, grao: 0, cor: 1.06, contraste: 1.03 } }); vis.passo = vis.composer.passes[0]; }
  const k = w + 'x' + h; if (k !== tamVis) { tamVis = k; vis.ajustar(w, h); }
  if (vis.nivel !== nivelVis) { nivelVis = vis.nivel; for (const s of SOIS) if (s.castShadow !== nivelVis > 0) s.castShadow = nivelVis > 0; }
  vis.passo.scene = cena; vis.passo.camera = cam; vis.acabamento.uniforms.uVig.value = aberta ? .16 : 0; return vis;
}
// "sobe": quanto a imagem continua para cima, por trás do painel (o enquadramento do jogo não muda)
function desenharArea(r, cena, cam, fxs, sobe = 0, bonito = false) {
  const pr = R.getPixelRatio(), h = r.h + sobe, y = L.H - r.y - r.h;
  R.setViewport(r.x, y, r.w, h); R.setScissor(r.x, y, r.w, h);
  const esc = r.h * pr / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
  for (const f of fxs) f.mat.uniforms.escala.value = esc;
  const v = cam.view && cam.view.enabled ? { ...cam.view } : null; // o Puxe o Pino já usa um deslocamento próprio: some e depois devolva
  if (sobe) cam.setViewOffset(r.w, r.h, 0, (v ? v.offsetY : 0) - sobe, r.w, h);
  R.clearDepth(); if (bonito) visual(r.w, h, cena, cam, true).render(); else R.render(cena, cam);
  if (sobe) v ? cam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height) : cam.clearViewOffset();
}
let ultimo = performance.now(), relogio = 0;
function quadro(agora) {
  requestAnimationFrame(quadro);
  let dt = clamp((agora - ultimo) / 1000, 0, .05); ultimo = agora; dt *= VEL.v; if (dt <= 0) return;
  Anim.tick(dt); Rei.update(dt); Resgate.update(dt); for (const k in MODOS) MODOS[k].mod.update(dt); Bau.update(dt); tickTabuleiro(dt); Confete.tick(dt);
  if (balaoT > 0) { balaoT -= dt; posicionarBalao(); if (balaoT <= 0) $('#balao').classList.remove('ver'); }
  relogio += dt; if (relogio > 1) { relogio = 0; HUD.topo(); }
  R.setScissorTest(false); R.setViewport(0, 0, L.W, L.H); R.clear(); R.setScissorTest(true);
  if (T.emNivel && MA() && MA().cheia) desenharArea(L.tab, MA().mod.cena, MA().mod.cam, MA().mod.fx, L.tab.y, true);
  if (L.rei.w > 2) desenharArea(L.rei, Rei.cena, Rei.cam, [Rei.fx]);
  if (T.emNivel && MA() && !MA().cheia) desenharArea(L.tab, MA().mod.cena, MA().mod.cam, MA().mod.fx);
  if (T.emNivel && (T.modo || 'joias') === 'joias') desenharArea(L.tab, cenaTab, camTab, [fxTab, fxBr, fxCaco]);
  R.setScissorTest(false); Bau.desenhar();
  R.setScissorTest(false); R.setViewport(0, 0, L.W, L.H); R.clearDepth(); R.render(cenaOver, camOver);
}
window.__tico = { melhorJogada, VEL, L, dispor, enquadrarTab, processarFila, Som, T, S, Rei, Resgate, Pintura, Portoes, Buraco, Pino, Torre, Saida, MODOS, Bau, abrirBau, aberto, proximo, abrirMundos, cenario, CEN, MUNDOS, Mapa, PinoNucleo, NucleoSaida, vis: () => vis, usarReforco, montarMapa, atingir, todas, Anim, VEL, R, celula, tentarTroca, tocarEspecial, abrirNivel, comecarNivel, irInicio, existeJogada, telaDe, posCel, NIVEIS, Jogo, novaGema };
try { R.compile(Rei.cena, Rei.cam); R.compile(cenaTab, camTab); } catch (e) {}
irInicio(); requestAnimationFrame(quadro);
