// Sport Games — núcleo: menu, telas, controles de toque/teclado, juízes, medalhas. Três esportes: surf, skate e BMX.
import { Surf, DIFS } from './surf.js';
import { HalfPipe, HPD } from './halfpipe.js';
import { BMX, BMD } from './bmx.js';
import { Som } from './audio.js';
import { Hud } from '../motor/hud.js';
import { Audio3 } from '../motor/audio.js';
import { Dados, salvar } from './salvar.js';

const $ = id => document.getElementById(id), clamp = (v, a, b) => v < a ? a : v > b ? b : v, MED = ['—', '🥉', '🥈', '🥇'];
const stage = $('stage'), inp = { x: 0, y: 0, a: false, grab: false, hold: false };   // a = botão grande, grab = botão de cima, hold = segurar a prancha
const vir = v => v.toFixed(1).replace('.', ',');

// ---------- os três esportes ----------
// tela/lista/botão = pedaços do index.html; volta = como se chama cada tentativa; res = texto do resultado
const E = {
  surf: { J: new Surf(), D: DIFS, nome: 'SURF', ic: '🏄', sub: 'Ondas gigantes', cena: ['surf-cena', 'SurfCena'], tela: 'sel', difs: 'difs', jogar: 'jogar', espera: 'ENCHENDO O MAR…', volta: 'ONDA', prox: 'PRÓXIMA ONDA ▶', outra: '↻ SURFAR DE NOVO', refaz: '↻ RECOMEÇAR A ONDA', botoes: ['IMPULSO', 'SALTO'],
    abre: J => Math.round(J.metros) + ' METROS DE ALTURA · segure SEGURAR para pegar o tubo!', frases: ['Tente de novo: segure a prancha no tubo e mande aéreos!', 'Bronze! Boa. Procure tubos e giros.', 'Prata! Quase lá.', 'OURO! Você domina a onda.'],
    guarda: (S, i) => { S.ondas++; S.tubos += i.stats.tubos; S.aereos += i.stats.aereos; S.tuboTempo += i.stats.tuboTempo; }, sub2: i => i.tipo === 'queda' ? 'Caiu! ' + ({ 'lábio': 'O lábio engoliu você.', espuma: 'A espuma pegou você.', ombro: 'Você se adiantou demais e perdeu a onda.' }[i.motivo] || 'Pouso ruim.') : 'Onda completa!', info: i => i.stats.tubos + ' tubo(s) · ' + i.stats.aereos + ' aéreo(s) · ' + i.stats.manobras + ' manobra(s)' },
  halfpipe: { J: new HalfPipe(), D: HPD, nome: 'SKATE', ic: '🛹', sub: 'Half-pipe na praia', cena: ['halfpipe-cena', 'HalfPipeCena'], tela: 'hsel', difs: 'hdifs', jogar: 'hjogar', espera: 'MONTANDO A RAMPA…', volta: 'CORRIDA', prox: 'PRÓXIMA CORRIDA ▶', outra: '↻ ANDAR DE NOVO', refaz: '↻ RECOMEÇAR', botoes: ['BOMBEAR', 'MANOBRA'],
    abre: () => 'bombeie no fundo da rampa!', frases: ['Tente de novo: pegue velocidade e mande giros!', 'Bronze! Boa. Procure giros e agarrões.', 'Prata! Quase lá.', 'OURO! A rampa é sua.'],
    guarda: (S, i) => { S.manobras += i.stats.manobras; S.quedas += i.stats.quedas; }, sub2: i => i.stats.manobras ? i.stats.manobras + ' manobra(s) completas · ' + i.stats.quedas + ' queda(s)' : 'Nenhuma manobra completa. Pegue velocidade e voe!', info: i => 'altura máx. ' + vir(i.stats.altMax) + ' m · giro máx. ' + Math.round(i.stats.giroMax) + '°' },
  bmx: { J: new BMX(), D: BMD, nome: 'BMX', ic: '🚴', sub: 'Descida livre', cena: ['bmx-cena', 'BMXCena'], tela: 'bsel', difs: 'bdifs', jogar: 'bjogar', espera: 'SUBINDO A MONTANHA…', volta: 'DESCIDA', prox: 'PRÓXIMA MONTANHA ▶', outra: '↻ DESCER DE NOVO', refaz: '↻ RECOMEÇAR A DESCIDA', botoes: ['PEDALAR', 'SALTO'],
    abre: J => J.tema.nome + ' · escolha o seu caminho!', frases: ['Tente de novo: passe nos portões e pouse alinhado!', 'Bronze! Boa. Tente mais manobras nos saltos.', 'Prata! Quase lá.', 'OURO! A montanha é sua!'],
    guarda: (S, i) => { S.manobras += i.stats.manobras; S.quedas += i.stats.quedas; }, sub2: i => (i.stats.terminou ? 'Tempo ' + vir(i.stats.tempo) + ' s' : 'Não chegou ao fim') + ' · ' + i.stats.manobras + ' manobra(s) · ' + i.stats.quedas + ' queda(s)', info: i => i.stats.portoes + ' portões · voo máx. ' + vir(i.stats.altMax) + ' m · ' + i.stats.kmh + ' km/h' },
};
const IDS = Object.keys(E); for (const id of IDS) E[id].J.inp = inp;
let esporte = 'surf', estado = 'menu', heat = null, retrato = false; const dif = {}; for (const id of IDS) dif[id] = Dados[id].normal.heats || Dados[id].facil.heats ? 'normal' : 'facil';

// ---------- parte 3D: carrega depois do menu aparecer; um motor só, uma cena por vez ----------
const H3 = new Hud($('tres')); let cena3 = null, M3 = null, qual3 = '', erro3 = false;
const script = src => new Promise((ok, ruim) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ruim(new Error(src)); document.head.appendChild(s); });
const pronto3 = (async () => {
  if (!window.__T) await script('../../lib/three-novo/three-bundle.js'); window.THREE ??= window.__T.THREE; window.EXTRA ??= window.__T.EXTRA; if (!window.Visual) await script('../../lib/visual/visual.js');
  const { Motor } = await import('./../motor/motor.js'), q = new URLSearchParams(location.search); M3 = new Motor($('c3'), { fixar: q.has('q') ? +q.get('q') : null }); if (q.has('movel')) M3.movel = true; await monta3('surf'); $('tres').classList.add('pronto');
})().catch(e => { console.error(e); erro3 = true; });
async function monta3(id, d) {
  if (qual3 === id && cena3) return; limpa3(); for (const k of IDS) { E[k].J.ouve = {}; E[k].J.parar(); }
  const [arq, nome] = E[id].cena, Cena = (await import('./' + arq + '.js'))[nome]; cena3 = new Cena(M3, E[id].J, H3, d); qual3 = id; H3.maxNotas = id === 'surf' ? 3 : 2; $('hVel').querySelector('span').textContent = 'VELOCIDADE'; cache = {};
  window.__surf = { surf: E.surf.J, cena: cena3 }; window.__jogo = { J: E[id].J, cena: cena3 };
}
function limpa3() { H3.semPlacar(); H3.velocidade(0); H3.n.innerHTML = ''; H3.a.classList.remove('v'); }
// troca a cena mostrando um aviso no botão; devolve false se o aparelho não conseguir
async function prepara3(id, b, d) {
  const e = E[id], cenario = id !== 'surf'; Som.iniciar(); Audio3.iniciar(); Som.clique();
  if (qual3 !== id || (cenario && cena3.chave !== d + '|0')) { const t = b.textContent; b.disabled = true; b.textContent = e.espera; await new Promise(k => setTimeout(k, 60)); try { await pronto3; if (!erro3) { await monta3(id, d); if (cenario && cena3.chave !== d + '|0') { e.J.comecar(d, 0); e.J.parar(); } } } catch (x) { console.error(x); erro3 = true; } b.disabled = false; b.textContent = t; if (estado !== 'sel') return false; }
  if (erro3 || !cena3) { $('erro').hidden = false; $('erro').textContent = 'Este aparelho não conseguiu abrir o jogo em 3D. Feche outras abas e abra o jogo de novo.'; return false; } return true;
}
stage.classList.add('tres');

// ---------- escala da interface (1 unidade = 1 pixel do jogo em 480 de largura) ----------
function ajusta() {
  const r = stage.getBoundingClientRect(); document.documentElement.style.setProperty('--u', Math.min(r.width / 480, r.height / 262) + 'px');
  retrato = matchMedia('(orientation: portrait) and (max-aspect-ratio: 4/5)').matches;
}
addEventListener('resize', ajusta); ajusta();

function tela(id) { for (const t of document.querySelectorAll('.tela')) t.hidden = t.id !== id; }
function mostrarHud(v) { $('hud').hidden = !v; $('ctl').hidden = !v; }

// ---------- menu ----------
function resumo() {
  const L = IDS.map(id => { const d = Dados[id], m = Math.max(...['facil', 'normal', 'dificil'].map(k => d[k].medalha)), n = Math.max(...['facil', 'normal', 'dificil'].map(k => d[k].melhorHeat)); return n ? E[id].nome + ' ' + vir(n) + (m ? ' ' + MED[m] : '') : ''; }).filter(Boolean);
  $('resumo').textContent = L.join('  ·  ') || 'ESCOLHA UM ESPORTE';
}
function montaMenu() {
  const box = $('esportes'); box.innerHTML = '';
  for (const id of IDS) { const e = E[id], b = document.createElement('button'); b.className = 'esp'; b.innerHTML = '<span class="ic">' + e.ic + '</span><b>' + e.nome + '</b><small>' + e.sub + '</small>'; b.onclick = () => { Som.iniciar(); Som.clique(); abreSel(id); }; box.appendChild(b); }
}
$('mSom').onclick = () => { Som.iniciar(); alternaSom(); }; $('bSom').onclick = () => alternaSom();
function alternaSom() { const m = !Som.eMudo(); Som.mudo(m); Audio3.mudo(m); Dados.som = !m; salvar(); mostraSom(m); }
function mostraSom(m) { $('mSom').textContent = m ? '♪ SOM: NÃO' : '♪ SOM: SIM'; $('bSom').style.opacity = m ? .4 : 1; }
$('mTela').onclick = () => { const d = document.documentElement; try { (d.requestFullscreen || d.webkitRequestFullscreen).call(d); screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} };
if (Dados.som === false) { Som.mudo(true); Audio3.mudo(true); }

// ---------- escolha de dificuldade ----------
function abreSel(id) {
  esporte = id; estado = 'sel'; const e = E[id]; tela(e.tela); const box = $(e.difs); box.innerHTML = '';
  for (const k of ['facil', 'normal', 'dificil']) {
    const s = Dados[id][k], b = document.createElement('button'); b.className = 'dif' + (dif[id] === k ? ' on' : ''); b.innerHTML = e.D[k].nome.toUpperCase() + '<small>' + (s.melhorHeat ? vir(s.melhorHeat) + ' ' + MED[s.medalha] : 'sem recorde') + '</small>';
    b.onclick = () => { dif[id] = k; Som.clique(); abreSel(id); }; box.appendChild(b);
  }
}
for (const id of IDS) {
  const e = E[id]; $(e.tela + 'Voltar').onclick = () => { Som.clique(); voltaMenu(); };
  $(e.jogar).onclick = async () => { if (!await prepara3(id, $(e.jogar), dif[id])) return; heat = { dif: dif[id], i: 0, notas: [] }; inicia(); };
  e.J.on.evento = evento; e.J.on.fim = fimVolta;
}
function voltaMenu() { clearTimeout(inicia.t); for (const id of IDS) E[id].J.parar(); estado = 'menu'; mostrarHud(false); tela('menu'); resumo(); Som.calar(); Audio3.calar(); Audio3.abafar(0); limpa3(); }

// ---------- partida ----------
function zeraInp() { inp.x = inp.y = 0; inp.a = inp.grab = inp.hold = false; }
function inicia() {
  const e = E[esporte], J = e.J; stage.dataset.esporte = $('ctl').dataset.esporte = esporte; tela(''); mostrarHud(true); estado = 'jogo'; limpa3(); cache = {}; $('btnA').textContent = e.botoes[0]; $('btnB').textContent = e.botoes[1]; $('btnA').classList.remove('pronto');
  J.comecar(heat.dif, heat.i); zeraInp(); $('ondaN').textContent = e.volta + ' ' + (heat.i + 1) + '/3'; $('aviso').innerHTML = e.volta + ' ' + (heat.i + 1) + '<small>' + e.abre(J) + '</small>'; $('pts').textContent = '0'; $('comb').textContent = ''; Som.musica(false);
  clearTimeout(inicia.t); inicia.t = setTimeout(function vai() { if (estado === 'pausa') { inicia.t = setTimeout(vai, 200); return; } if (estado !== 'jogo') return; $('aviso').innerHTML = 'VAI!'; J.soltar(); setTimeout(() => { if (estado === 'jogo') $('aviso').innerHTML = ''; }, 900); }, 2100);
}
function evento(txt, cls, pts, m) {
  if (!txt) return; const s = pts ? '+' + pts.toLocaleString('pt-BR') + (m > 1 ? '  x' + m : '') : '', grande = cls === 'ruim' || txt === 'TUBO!' || pts >= 260 && !/^(IMPULSO|BOTTOM|BATIDA$|CUTBACK|PORTÃO|RASPÃO)/.test(txt);
  if (grande) H3.aviso(txt, s, 1.3, cls === 'ruim' ? '#ff8a6a' : cls === 'otimo' ? '#ffe14a' : '#ffffff'); else H3.nota(txt, s, cls === 'otimo' ? '#ffe14a' : '#7dffe0');
}
function fimVolta(info) {
  if (!heat || estado === 'menu') return; const e = E[esporte], S = Dados[esporte], rec = S[heat.dif]; let nota = 10 * (1 - Math.exp(-info.pts / e.D[heat.dif].ref)); if (esporte === 'surf') nota = info.tipo === 'queda' ? nota * .55 : Math.min(10, nota + .3); nota = Math.round(nota * 10) / 10;
  const juizes = [0, 1, 2, 3, 4].map(i => clamp(Math.round((nota + Math.sin(info.pts * .37 + i * 2.1) * .45) * 10) / 10, 0, 10)), media = Math.round(juizes.reduce((a, b) => a + b, 0) / 5 * 10) / 10;
  heat.notas.push(media); e.guarda(S, info); if (media > rec.melhorOnda) rec.melhorOnda = media; salvar(); mostrarHud(false); limpa3(); estado = 'res'; tela('res');
  $('resT').textContent = e.volta + ' ' + (heat.i + 1) + ' DE 3'; $('resSub').textContent = e.sub2(info); $('juizes').innerHTML = juizes.map((j, i) => '<div class="juiz" id="j' + i + '"><small>JUIZ ' + (i + 1) + '</small>' + (j >= 10 ? '10' : vir(j)) + '</div>').join('');
  $('nota').textContent = '—'; $('resInfo').textContent = Math.round(info.pts).toLocaleString('pt-BR') + ' pontos · ' + e.info(info); $('resBt').hidden = true; $('resBt').textContent = heat.i < 2 ? e.prox : 'VER RESULTADO ▶'; const h = heat, n = heat.i;
  juizes.forEach((j, i) => setTimeout(() => { if (estado !== 'res' || heat !== h || h.i !== n) return; $('j' + i).classList.add('v'); Som.ding(i); }, 500 + i * 480));
  setTimeout(() => { if (estado !== 'res' || heat !== h || h.i !== n) return; $('nota').textContent = vir(media); Som.aplauso(media / 10); $('resBt').hidden = false; }, 500 + 5 * 480 + 200);
}
$('resBt').onclick = () => { Som.clique(); if (heat.i < 2) { heat.i++; inicia(); } else fimBateria(); };
function fimBateria() {
  const e = E[esporte], o = heat.notas.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v), usa = new Set([o[0].i, o[1].i]), total = Math.round((o[0].v + o[1].v) * 10) / 10, med = total >= 16 ? 3 : total >= 12 ? 2 : total >= 8 ? 1 : 0, rec = Dados[esporte][heat.dif]; rec.heats++;
  const novo = total > rec.melhorHeat; if (novo) rec.melhorHeat = total; if (med > rec.medalha) rec.medalha = med; salvar(); estado = 'fin'; tela('fin'); Som.fanfarra(med); if (med) Som.aplauso(1);
  $('medalha').innerHTML = ['😓', '🥉', '🥈', '🥇'][med] + '<small>' + vir(total) + ' / 20' + (novo ? ' · NOVO RECORDE!' : '') + '</small>'; $('finNotas').innerHTML = heat.notas.map((v, i) => '<span class="' + (usa.has(i) ? 'usa' : '') + '">' + vir(v) + '</span>').join('');
  $('finInfo').textContent = e.frases[med] + ' (' + e.D[heat.dif].nome + ')'; $('finOutra').textContent = e.outra;
}
$('finOutra').onclick = () => { Som.clique(); heat = { dif: heat.dif, i: 0, notas: [] }; inicia(); };
$('finMenu').onclick = () => { Som.clique(); voltaMenu(); };

// ---------- pausa ----------
function pausa(p) {
  if (p && estado === 'jogo') { estado = 'pausa'; tela('pausa'); $('ctl').hidden = true; solta({ pointerId: padId }); zeraInp(); $('pRef').textContent = E[esporte].refaz; Som.pausar(true); Audio3.pausar(true); }
  else if (!p && estado === 'pausa') { estado = 'jogo'; tela(''); $('ctl').hidden = false; Som.pausar(false); Audio3.pausar(false); }
}
$('bPausa').onclick = () => pausa(true); $('pCont').onclick = () => pausa(false);
$('pRef').onclick = () => { Som.pausar(false); Audio3.pausar(false); inicia(); };
$('pSai').onclick = () => { Som.pausar(false); Audio3.pausar(false); voltaMenu(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(true); });

// ---------- controles: arrastar à esquerda + botões ----------
const pad = $('pad'), base = $('base'), pino = $('pino'); let padId = null, ox = 0, oy = 0;
const R = 52;
pad.addEventListener('pointerdown', e => { if (padId !== null) return; padId = e.pointerId; pad.setPointerCapture(padId); ox = e.clientX; oy = e.clientY; const r = pad.getBoundingClientRect(); base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; base.classList.add('on'); pino.style.transform = ''; $('padDica').style.opacity = 0; });
pad.addEventListener('pointermove', e => {
  if (e.pointerId !== padId) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy);
  if (d > R * 1.6) { ox += dx * (1 - R * 1.6 / d); oy += dy * (1 - R * 1.6 / d); dx = e.clientX - ox; dy = e.clientY - oy; }
  const dd = Math.min(R, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); pino.style.transform = 'translate(' + Math.cos(a) * dd + 'px,' + Math.sin(a) * dd + 'px)';
  const f = v => Math.abs(v) < .14 ? 0 : v; inp.x = f(clamp(dx / R, -1, 1)); inp.y = f(clamp(-dy / R, -1, 1));
});
const solta = e => { if (e.pointerId !== padId) return; padId = null; base.classList.remove('on'); inp.x = inp.y = 0; };
pad.addEventListener('pointerup', solta); pad.addEventListener('pointercancel', solta);
const acaoA = () => E[esporte].J.aperta(esporte === 'surf' ? 'pump' : 'A'), acaoB = () => E[esporte].J.aperta(esporte === 'surf' ? 'jump' : 'B');
function botao(el, k, baixo) { el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('press'); inp[k] = true; baixo && baixo(); }); const up = () => { el.classList.remove('press'); inp[k] = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }
botao($('btnA'), 'a', acaoA); botao($('btnB'), 'grab', acaoB); botao($('btnC'), 'hold');

// teclado: setas/WASD, Z = botão grande, espaço = salto/manobra, C = segurar a prancha
const teclas = new Set(), TB = { ' ': 'grab', k: 'grab', x: 'grab', Shift: 'a', z: 'a', j: 'a', c: 'hold', l: 'hold', Control: 'hold' };
function eixos() { const k = teclas; inp.x = (k.has('ArrowRight') || k.has('d') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') ? 1 : 0); inp.y = (k.has('ArrowUp') || k.has('w') ? 1 : 0) - (k.has('ArrowDown') || k.has('s') ? 1 : 0); }
addEventListener('keydown', e => {
  if (e.repeat) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === 'Escape' || k === 'p') { pausa(estado === 'jogo'); return; } if (estado !== 'jogo') return;
  if (TB[k]) { if (k === ' ') e.preventDefault(); inp[TB[k]] = true; if (TB[k] === 'grab') acaoB(); else if (TB[k] === 'a') acaoA(); } if (k.startsWith('Arrow') || 'wasd'.includes(k)) { teclas.add(k); eixos(); e.preventDefault(); }
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (TB[k]) inp[TB[k]] = false; if (teclas.delete(k)) eixos(); });

// ---------- laço principal ----------
let ult = performance.now(), cache = {};
const set = (el, k, v, f) => { if (cache[k] !== v) { cache[k] = v; f(el, v); } };
const texto = (e, v) => { e.textContent = v; };
function quadro(agora) {
  const dt = Math.min(.05, (agora - ult) / 1000); ult = agora;
  if (cena3) { cena3.M.pausado = estado === 'pausa' || retrato; cena3.M.passo(dt); }
  if (estado === 'jogo') {
    const h = E[esporte].J.hud(), surf = esporte === 'surf'; if (h.rotulo) set($('ondaN'), 'rot', h.rotulo, texto);
    set($('pts'), 'pts', h.pts, (e, v) => e.textContent = v.toLocaleString('pt-BR')); set($('comb'), 'cb', h.combo, (e, v) => e.textContent = v > 1 ? 'COMBO x' + v : '');
    set($('combBar').firstChild, 'cbb', Math.round(h.comboT * 40), (e, v) => e.style.width = (v * 2.5) + '%'); set($('prog').firstChild, 'pr', Math.round(h.prog * 100), (e, v) => e.style.width = v + '%'); set($('vel'), 'vl', Math.round(clamp(h.v, 0, 1) * 50), (e, v) => e.style.width = (v * 2) + '%');
    set($('btnA'), 'pp', !!h.pump, (e, v) => e.classList.toggle('pronto', v)); set($('btnC'), 'sg', !!h.segura, (e, v) => e.classList.toggle('pronto', v)); set($('perigo'), 'pg', Math.round(h.perigo * 20), (e, v) => e.style.opacity = v / 20);
    if (h.kmh != null) set($('hVel').querySelector('span'), 'kmh', Math.round(h.kmh) + ' KM/H', texto);
    if (surf) { if (h.tubo > 0) H3.energia(h.tubo / 6, 'NO TUBO  ' + vir(h.tubo) + ' s'); else if (H3.e) H3.semPlacar(); } H3.velocidade(esporte !== 'halfpipe' && h.v > .66 && !h.tubo ? (h.v - .66) * 1.8 : 0);
    set($('dicaPump'), 'dp', h.dica || '', (e, v) => { if (v) e.textContent = v; e.classList.toggle('v', !!v); });
    set($('aro'), 'ar', !!h.ar, (e, v) => e.hidden = !v); if (h.ar) $('aroSeta').style.transform = 'rotate(' + (180 + h.giro * (esporte === 'halfpipe' ? 2 : 1)) + 'deg)';
    set($('btnB'), 'bb', surf ? h.ar ? 'MANOBRA' : 'SALTO' : esporte === 'bmx' ? h.ar ? 'MANOBRA' : 'SALTO' : h.ar ? 'AGARRAR' : 'MANOBRA', texto); set($('btnC'), 'bc', h.ar ? 'AGARRAR' : 'SEGURAR', texto);
  }
  requestAnimationFrame(quadro);
}
montaMenu(); resumo(); tela('menu'); mostraSom(Som.eMudo()); requestAnimationFrame(quadro);
// primeira interação libera o áudio no celular
addEventListener('pointerdown', () => { Som.iniciar(); Audio3.iniciar(); }, { once: true });

// "COMO JOGAR" em telas baixas (celular deitado): mostra/esconde as instruções
document.querySelectorAll('.painel').forEach(p => {
  const lista = p.querySelector('.como'), ir = p.querySelector('.grande'); if (!lista || !ir) return;
  const b = document.createElement('button'); b.className = 'medio ajuda'; b.textContent = '? COMO JOGAR';
  b.onclick = () => { Som.clique(); const v = p.classList.toggle('mostra'); for (const l of p.querySelectorAll('.como')) l.classList.toggle('ver', v); b.textContent = v ? '◀ VOLTAR' : '? COMO JOGAR'; };
  ir.parentNode.insertBefore(b, ir);
});
