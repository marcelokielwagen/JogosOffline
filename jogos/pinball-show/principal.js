// Galatic Pinball: mesa com duas plataformas (astronauta e ônibus espacial), loopings, cometa e missões em fases.
// Aqui ficam o controle do jogo (bolas, pontos, mensagens), os controles e o laço de cada quadro.
// Regras em regras/conexoes.js, física em fisica/mundo.js, desenho em mesa/ e música em audio/som.js.
// Duas mesas: a do espaço e a dos dragões (mesa/dragoes/, aberta com ?mesa=dragoes depois de liberada). Só uma é carregada por vez.
import { criarFisica, PASSO } from './fisica/mundo.js';
import { criarSom } from './audio/som.js';
import { criarVisor } from './mesa/visor.js';

const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('pt-BR');
const ESCALA = .82;       // velocidade da mesa em relação ao tempo real
const SALVA = 8;          // segundos depois do lançamento em que a bola perdida volta

const dados = JO.carregar('pinballShow', { melhor: 0, jogos: 0 });
// mesa dos dragões: abre para sempre com 1 milhão numa partida ou 3 milhões somados (o recorde antigo já conta)
const NUMA = 1e6, SOMA = 3e6;
dados.somados = dados.somados ?? dados.melhor; dados.melhorDragoes = dados.melhorDragoes || 0;
if (dados.melhor >= NUMA || dados.somados >= SOMA) dados.dragoes = true;
const DRAGOES = !!dados.dragoes && new URLSearchParams(location.search).get('mesa') === 'dragoes', RECORDE = DRAGOES ? 'melhorDragoes' : 'melhor';
const [L, { criarConexoes, FASES, MUSICA = i => i }, { criarCena }] = await Promise.all(DRAGOES
  ? [import('./mesa/dragoes/layout.js'), import('./mesa/dragoes/regras.js'), import('./mesa/dragoes/cena.js')]
  : [import('./mesa/layout.js'), import('./regras/conexoes.js'), import('./mesa/cena3d.js')]);
const { palhetas, COMETA } = L;
let j = { estado: 'pronto', pontos: 0, bola: 1, total: 3, salvaAte: 0, lancada: false };

const som = criarSom(() => JO.carregar('som', true), { dragoes: DRAGOES });
let comMusica = JO.carregar('pinballShowMusica', true);
som.musica(comMusica);
const F = criarFisica(aoEvento, L);
let cena;
try { cena = criarCena($('mesa')); cena.ouvir?.(nome => { if (j.estado === 'jogando') som.efeito(nome); }); }
catch (e) { $('sem3d').hidden = false; throw e; }
const X = criarConexoes({
  pontuar,
  msg,
  faisca: (de, para) => cena.faisca(de, para),
  salvar: s => { j.salvaAte = Math.max(j.salvaAte, F.relogio + s); },
  explodir: (n, espera) => {
    if (DRAGOES) { cena.evento('explosao'); if (!calmo) lenta = .28; som.efeito('vencido'); JO.vibrar(200); return; }
    COMETA.volta = F.relogio + espera;
    cena.explodir(); cena.evento('explosao'); if (!calmo) lenta = .28; som.efeito('explosao'); JO.vibrar(200);
    F.bolasBonus(COMETA.x, COMETA.y, Math.min(n, Math.max(1, 6 - F.bolas.length)));
  },
  fase: (i, nivel) => { if (!cena) return; cena.evento('fase', { i }); som.fase(MUSICA(i)); if (j.estado === 'jogando') som.efeito(DRAGOES ? ['', 'acordou', 'duelo'][i] : 'fase'); },
  efeito: (tipo, lugar, n) => { if (tipo === 'missao') { cena.evento('missao'); som.efeito('missao'); } else if (n > 1) cena.evento('combo', { n }); },
  // dragão alado derrubado: some por um tempo e volta
  alado: s => { COMETA.volta = F.relogio + s; cena.evento('abatido'); if (!calmo) lenta = .4; som.efeito('vencido'); JO.vibrar(150); },
  // os três ninhos devolvem as bolas de uma vez, cada uma para um lado
  soltarNinhos: () => L.NINHOS.forEach((n, i) => F.soltarDe(n, [60, -60, 30][i], [-250, -250, 120][i])),
  bolaExtra: n => { while (n-- > 0 && F.bolas.length < 3) F.bolaNoLancador(true); },
});
$('objetivos').innerHTML = FASES.map((f, i) => `<span id="obj-${i}">${i + 1}</span>`).join('') + '<b id="fase-nome"></b>';

// ---------- Mensagens e placar ----------
const visor = criarVisor($('visor'));
let msgAte = 0, msgAnim = null;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CORES_LETREIRO = DRAGOES ? ['#ff6a1a', '#ffb648', '#ffe6bc', '#ff3a12', '#46c08a', '#ffd23a', '#ffffff'] : ['#ff2fa0', '#1fd0ff', '#ffd23a', '#35ff9a', '#ff6a2a', '#9a5cff', '#ffffff'];
// estilhaços coloridos saindo do meio do letreiro (as mesmas peças são reaproveitadas)
const estilhacos = Array.from({ length: 44 }, (_, i) => { const e = document.createElement('i'); e.style.background = CORES_LETREIRO[i % 7]; e.className = i % 3 ? 'risco' : 'estrela'; $('estouro').appendChild(e); return e; });
function estilhacar(n, forca, largura) {
  if (calmo) return;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.random() * .4, d = forca * (.55 + Math.random() * .7), x0 = Math.cos(a) * largura * .35, y0 = Math.sin(a) * 22, g = a * 180 / Math.PI;
    estilhacos[i].animate([
      { transform: `translate(${x0}px, ${y0}px) rotate(${g}deg) scale(1.3)`, opacity: 1 },
      { transform: `translate(${Math.cos(a) * (d + largura * .3)}px, ${Math.sin(a) * d * .8}px) rotate(${g}deg) scale(.15)`, opacity: 0 },
    ], { duration: 380 + Math.random() * 220, easing: 'cubic-bezier(.1,.8,.3,1)' });
  }
}
function msg(texto, s = 1.8) {
  const el = $('msg');
  if (msgAnim) { msgAnim.onfinish = null; msgAnim.cancel(); msgAnim = null; }
  el.replaceChildren(...texto.split('\n').map((l, i) => {
    const b = document.createElement('span'); b.textContent = l;
    b.className = /^[\d.]+$/.test(l) ? 'pontos' : i ? 'sub' : 'titulo';
    if (!calmo) b.animate([{ transform: 'scale(2.6)', opacity: 0 }, { transform: 'scale(.88)', opacity: 1, offset: .6 }, { transform: 'scale(1)' }], { duration: 200, delay: i * 45, fill: 'backwards', easing: 'cubic-bezier(.2,.9,.3,1)' });
    return b;
  }));
  el.classList.toggle('baixo', DRAGOES && F.bolas.some(b => b.andar === 1 && !b.trilha));
  el.hidden = false; msgAte = performance.now() + Math.max(650, Math.min(1500, s * 480));
  estilhacar(s > 2 ? 44 : 28, s > 2 ? 210 : 140, el.offsetWidth);
  visor.mensagem(texto, Math.max(1.1, s * .8));
  $('anuncio').textContent = texto;
}
function tirarMsg() {
  const el = $('msg'); msgAte = 0;
  if (calmo) { el.hidden = true; return; }
  estilhacar(20, 120, el.offsetWidth);
  msgAnim = el.animate([{ transform: 'translate(-50%, -50%) scale(1)', opacity: 1, filter: 'blur(0)' }, { transform: 'translate(-50%, -50%) scale(1.8)', opacity: 0, filter: 'blur(6px)' }], { duration: 150, easing: 'ease-in' });
  msgAnim.onfinish = () => { el.hidden = true; msgAnim = null; };
}
function pontuar(n) { if (j.estado === 'jogando') j.pontos += n; }
// 1 milhão numa partida: libera e guarda na hora, mesmo que a partida não termine
function conferirTrava() { if (DRAGOES || dados.dragoes || j.pontos < NUMA) return; dados.dragoes = true; JO.salvar('pinballShow', dados); pintarMesas(); msg('MESA DOS DRAGÕES\nLIBERADA!', 3); som.efeito('missao'); }
const escrever = (id, v) => { const el = $(id); if (el.textContent !== v) el.textContent = v; }, esconder = (id, v) => { const el = $(id); if (el.hidden !== v) el.hidden = v; };
let faseNaTela = -1;
function placar() {
  escrever('pontos', fmt(j.pontos));
  escrever('bola', j.estado === 'fim' ? '–' : `${j.bola}/${j.total}`);
  escrever('recorde', fmt(Math.max(dados[RECORDE], j.pontos)));
  escrever('vinil', 'x' + X.vinil);
  const jogando = j.estado === 'jogando', combo = jogando && X.combo > 1 && X.tCombo > 0, show = jogando && X.show > 0;
  esconder('combo', !combo);
  if (combo) { escrever('combo-n', `COMBO x${X.combo}`); $('combo-tempo').style.transform = `scaleX(${X.tCombo / X.T_COMBO})`; }
  esconder('show', !show);
  if (show) $('show-tempo').style.transform = `scaleX(${X.show / X.T_SHOW})`;
  if (faseNaTela !== X.fase) { faseNaTela = X.fase; FASES.forEach((f, i) => { const e = $('obj-' + i); e.classList.toggle('feito', i < X.fase); e.classList.toggle('agora', i === X.fase); }); }
  const nf = `${X.nivel > 1 ? 'N' + X.nivel + ' · ' : ''}${FASES[X.fase].nome}`; if ($('fase-nome').textContent !== nf) $('fase-nome').textContent = nf;
  esconder('cartao', !jogando);
  esconder('salva', !(jogando && F.relogio < j.salvaAte));
  const d = jogando ? X.dica() : '';
  if ($('dica').textContent !== d) { $('dica').textContent = d; }
  visor.mostrar({ jogando, pontos: j.pontos, bola: j.bola, total: j.total, turbo: X.vinil, nomeTurbo: DRAGOES ? 'BRASA' : 'TURBO', melhor: Math.max(dados[RECORDE], j.pontos) });
}

// sons próprios da mesa dos dragões, no lugar dos sons do espaço
const SOM_DRAGOES = { alvo: 'gongo', buraco: 'boca', cometa: 'golpe', cometaVoltou: 'volta2' };
function aoEvento(nome, d) {
  if (j.estado !== 'jogando') return;
  if (nome !== 'perdeu') cena.evento(nome, d);
  const qualSom = nome === 'trilha' ? (d.sobe && d.nome[0] !== 't' ? 'cano' : '') : nome === 'chegou' && d.nome === 'lancador' || nome === 'perdeu' && F.bolas.length ? '' : nome;
  if (DRAGOES && nome === 'volta') som.efeito('sopro');
  if (qualSom) som.efeito(DRAGOES && (d && d.grupo === 'armas' ? 'arma' : SOM_DRAGOES[qualSom]) || qualSom, nome === 'cometa' ? COMETA.batidas : nome === 'chegou' ? X.combo : d ? d.i || d.forca || 0 : 0, d ? ((d.x ?? d.ax ?? 185) - 185) / 185 : 0);
  switch (nome) {
    case 'estilingue': pontuar(100); JO.vibrar(12); break;
    case 'tecla': X.tecla(d); break;
    case 'letra': X.letra(d); break;
    case 'vinil': X.girouNoVinil(); break;
    case 'bumper': X.bumper(d); JO.vibrar(10); break;
    case 'cometa': X.cometa(); JO.vibrar(25); break;
    case 'alvo': X.alvo(d); JO.vibrar(12); break;
    case 'alta': X.alta(d); break;
    case 'catraca': X.catraca(); break;
    case 'volta': X.caminho('volta'); break;
    case 'chegou': if (d.nome !== 'lancador') { X.caminho(d.nome); JO.vibrar(20); } break;
    case 'ninho': X.ninho(d); JO.vibrar(40); break;
    case 'buraco':
      JO.vibrar(30); if (d.nome === 'boca') X.boca();
      // o elevador escolhe a varanda que ainda falta; se não, alterna
      if (d.nome === 'elevador') F.elevadorVai = X.feito.djs !== X.feito.casal ? (X.feito.djs ? 'elevD' : 'elevE') : (F.elevadorVai === 'elevE' ? 'elevD' : 'elevE');
      break;
    case 'pouso': if (d.forca > 500) JO.vibrar(15); break;
    case 'lancou': if (!j.lancada) { j.lancada = true; j.salvaAte = F.relogio + SALVA; } break;
    case 'perdeu':
      // a bola salva vale uma vez; na Hora do Show vale até acabar o tempo
      if (!d.bonus && F.relogio < j.salvaAte && F.bolas.length < 3) { if (!X.show) j.salvaAte = 0; F.bolaNoLancador(true); msg('BOLA\nDE VOLTA!', 1.6); som.efeito('salva'); return; }
      if (F.bolas.length) return;
      JO.vibrar(120); cena.evento('perdeu'); som.perdeu();
      X.perdeuBola();
      if (j.bola < j.total) { j.bola++; prepararBola(); msg(`BOLA ${j.bola}`, 1.6); }
      else fimDeJogo();
      break;
  }
}

function prepararBola() { j.lancada = false; j.salvaAte = 0; F.bolaNoLancador(); }
function novoJogo() {
  som.acordar();
  F.bolas.length = 0;
  X.zerar();
  j = { estado: 'jogando', pontos: 0, bola: 1, total: 3, salvaAte: 0, lancada: false };
  prepararBola();
  $('inicio').hidden = true;
  cena.modo('jogo');
  msg('PUXE O\nLANÇADOR', 2);
}
function fimDeJogo() {
  j.estado = 'fim';
  dados.jogos++;
  const recorde = j.pontos > dados[RECORDE], liberou = !dados.dragoes && !DRAGOES && dados.somados + j.pontos >= SOMA;
  if (!DRAGOES) dados.somados += j.pontos;
  if (liberou) dados.dragoes = true;
  dados[RECORDE] = Math.max(dados[RECORDE], j.pontos);
  JO.salvar('pinballShow', dados);
  msg(liberou ? 'MESA DOS DRAGÕES\nLIBERADA!' : recorde ? 'NOVO\nRECORDE!' : 'FIM DE\nJOGO', 3); pintarMesas();
  setTimeout(() => { if (j.estado !== 'fim') return; $('inicio-titulo').textContent = `${fmt(j.pontos)} pontos`; $('inicio').hidden = false; cena.modo('vitrine'); }, 1600);
}

// ---------- Controles ----------
const lado = { E: false, D: false };
function apertar(l, on) {
  if (lado[l] === on) return;
  lado[l] = on;
  for (const p of palhetas) if (p.lado === l) p.apertada = on && j.estado === 'jogando';
  if (on && j.estado === 'jogando') { som.efeito('palheta'); if (!F.naMola()) X.girarLetras(l); }
}
const parado = () => JO.pausado() || document.hidden || [...document.querySelectorAll('dialog')].some(d => d.open);

const teclas = { KeyZ: 'E', ArrowLeft: 'E', ShiftLeft: 'E', Slash: 'D', ArrowRight: 'D', ShiftRight: 'D', IntlRo: 'D' };
addEventListener('keydown', e => {
  if (e.target.id === 'codigo') return;
  if (e.repeat || parado()) return;
  if (e.code === 'KeyP') { JO.pausar(); return; }
  if (teclas[e.code]) { apertar(teclas[e.code], true); e.preventDefault(); }
  else if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') {
    e.preventDefault();
    if (j.estado !== 'jogando') novoJogo(); else F.comecarPuxar();
  }
});
addEventListener('keyup', e => {
  if (teclas[e.code]) apertar(teclas[e.code], false);
  else if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') F.soltar();
});

// Toque: metade esquerda = palheta esquerda; metade direita = palheta direita (e lançador, se a bola estiver nele)
const toques = new Map();
const mesa = $('mesa');
mesa.addEventListener('pointerdown', e => {
  if (j.estado !== 'jogando' || parado()) return;
  e.preventDefault();
  mesa.setPointerCapture(e.pointerId);
  const r = mesa.getBoundingClientRect(), l = e.clientX - r.left < r.width / 2 ? 'E' : 'D';
  toques.set(e.pointerId, l);
  apertar(l, true);
  if (l === 'D') F.comecarPuxar();
});
const fimToque = e => {
  const l = toques.get(e.pointerId);
  if (!l) return;
  toques.delete(e.pointerId);
  if (![...toques.values()].includes(l)) apertar(l, false);
  if (l === 'D') F.soltar();
};
mesa.addEventListener('pointerup', fimToque);
mesa.addEventListener('pointercancel', fimToque);
mesa.addEventListener('contextmenu', e => e.preventDefault());
$('jogar').addEventListener('click', novoJogo);

// ---------- Escolha da mesa ----------
function pintarMesas() {
  $('mesa-espaco').setAttribute('aria-pressed', !DRAGOES); $('mesa-dragoes').setAttribute('aria-pressed', DRAGOES); $('mesa-dragoes').classList.toggle('trancada', !dados.dragoes);
  $('mesa-dragoes-info').textContent = dados.dragoes ? (dados.melhorDragoes ? 'Recorde ' + fmt(dados.melhorDragoes) : 'Liberada') : `Faltam ${fmt(SOMA - dados.somados)}`;
  $('trava-barra').style.transform = `scaleX(${Math.min(1, dados.somados / SOMA)})`; $('trava').hidden = !!dados.dragoes;
}
function trocarMesa(dragoes) {
  if (dragoes === DRAGOES || (dragoes && !dados.dragoes)) return;
  const u = new URL(location.href); if (dragoes) u.searchParams.set('mesa', 'dragoes'); else u.searchParams.delete('mesa');
  history.replaceState(null, '', u); location.reload();                  // recarregar solta a memória da outra mesa
}
$('mesa-espaco').addEventListener('click', () => trocarMesa(false));
$('mesa-dragoes').addEventListener('click', () => trocarMesa(true));
// código de teste: 0000 libera e abre a Mesa dos Dragões
$('codigo').addEventListener('input', e => { if (e.target.value.trim() !== '0000') return; dados.dragoes = true; JO.salvar('pinballShow', dados); trocarMesa(true); });
if (DRAGOES) {
  document.body.classList.add('dragoes'); $('selo').textContent = 'Templo na montanha'; $('inicio-titulo').textContent = 'Mesa dos Dragões';
  $('inicio-texto').textContent = 'Acorde o dragão, prenda 3 bolas e acerte a boca dele. São 3 rodadas.';
}
for (const [id, v] of [['ajuda-espaco', !DRAGOES], ['ajuda-dragoes', DRAGOES], ['ajuda-varandas', !DRAGOES]]) $(id).hidden = !v;
pintarMesas();
const botaoMusica = $('musica'), pintarMusica = () => { botaoMusica.setAttribute('aria-pressed', comMusica); botaoMusica.classList.toggle('desligado', !comMusica); };
botaoMusica.addEventListener('click', () => { comMusica = !comMusica; JO.salvar('pinballShowMusica', comMusica); som.musica(comMusica); pintarMusica(); botaoMusica.blur(); });
pintarMusica();
document.addEventListener('visibilitychange', () => som.pausar(document.hidden));

// ---------- Laço de cada quadro ----------
let ultimo = performance.now(), acumulado = 0, lenta = 1;      // lenta < 1: câmera lenta logo depois da explosão do cometa
function quadro(agora) {
  const dt = Math.max(0, Math.min(.05, (agora - ultimo) / 1000));      // o primeiro quadro pode vir com hora anterior à da abertura
  ultimo = agora;
  som.pausar(parado());
  som.energia(cena.energia()); som.progresso(X.progresso());
  if (!parado()) {
    lenta = Math.min(1, lenta + dt * (lenta < .4 ? .16 : 1.6));
    acumulado += dt * ESCALA * lenta;
    const antes = F.relogio;
    while (acumulado >= PASSO) { F.passo(PASSO); acumulado -= PASSO; }
    if (F.bolas.some(b => !b.naMola)) X.passar(F.relogio - antes);   // com a bola no lançador, os tempos esperam
  } else { apertar('E', false); apertar('D', false); F.soltar(); }
  som.rolar(parado() || j.estado !== 'jogando' ? [] : F.bolas);
  if (msgAte && agora > msgAte) tirarMsg();
  conferirTrava(); placar();
  cena.atualizar(F, X, som.batida());
  requestAnimationFrame(quadro);
}
if (location.search.includes('manifest')) window.__pinball = { F, X, L, cena, som, COMETA, msg, dados, fim: () => fimDeJogo(), teste: n => { j.pontos = n; } };     // só para os testes
placar();
requestAnimationFrame(quadro);
