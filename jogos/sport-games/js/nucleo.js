// Sport Games — núcleo: menu, telas, controles de toque/teclado, juízes, medalhas.
import { Surf, DIFS } from './surf.js';
import { Volei, TEMAS } from './volei.js';
import { HalfPipe, HPD } from './halfpipe.js';
import { FootBag, FBD } from './footbag.js';
import { BMX, BMD } from './bmx.js';
import { Disco, DSD } from './disco.js';
import { Patins, PTD } from './patins.js';
import { Som } from './audio.js';
import { Dados, salvar } from './salvar.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const stage = $('stage');
const ESPORTES = [
  { id: 'surf', nome: 'SURF', ic: '🏄', sub: 'California Games', ok: true },
  { id: 'volei', nome: 'VÔLEI', ic: '🏐', sub: 'Hyper V-Ball', ok: true },
  { id: 'halfpipe', nome: 'HALF-PIPE', ic: '🛹', sub: 'Skate', ok: true },
  { id: 'footbag', nome: 'FOOT BAG', ic: '⚽', sub: 'Embaixadinha', ok: true },
  { id: 'bmx', nome: 'BMX', ic: '🚴', sub: 'Manobras', ok: true },
  { id: 'disco', nome: 'FLYING DISK', ic: '🥏', sub: 'Frisbee', ok: true },
  { id: 'patins', nome: 'ROLLER', ic: '🛼', sub: 'Patinação', ok: true },
];
let surf;
try { surf = new Surf($('c')); } catch (e) { const er = $('erro'); er.hidden = false; er.textContent = 'Não consegui abrir o jogo neste aparelho.'; throw e; }

let volei; try { volei = new Volei($('c')); volei.inp = surf.inp; } catch (e) { console.error(e); }
let hp; try { hp = new HalfPipe($('c')); hp.inp = surf.inp; } catch (e) { console.error(e); }
let fb; try { fb = new FootBag($('c')); fb.inp = surf.inp; } catch (e) { console.error(e); }
let bm; try { bm = new BMX($('c')); bm.inp = surf.inp; } catch (e) { console.error(e); }
let dc; try { dc = new Disco($('c')); dc.inp = surf.inp; } catch (e) { console.error(e); }
let pt; try { pt = new Patins($('c')); pt.inp = surf.inp; } catch (e) { console.error(e); }
let esporte = 'surf', torneio = null, difV = 'normal', difH = 'normal', difF = 'normal', difB = 'normal', difD = 'normal', difP = 'normal';
const tabela = () => Dados[esporte] || Dados.surf, nomesDif = () => esporte === 'halfpipe' ? HPD : esporte === 'footbag' ? FBD : esporte === 'bmx' ? BMD : esporte === 'disco' ? DSD : esporte === 'patins' ? PTD : DIFS;
const motor = () => esporte === 'volei' ? volei : esporte === 'halfpipe' ? hp : esporte === 'footbag' ? fb : esporte === 'bmx' ? bm : esporte === 'disco' ? dc : esporte === 'patins' ? pt : surf;
const acaoA = () => esporte === 'surf' ? surf.aperta('pump') : motor().aperta('A'), acaoB = () => esporte === 'surf' ? surf.aperta('jump') : motor().aperta('B');
let estado = 'menu', dif = Dados.surf.normal.heats || Dados.surf.facil.heats ? 'normal' : 'facil', heat = null, retrato = false;

// ---------- escala da interface (1 unidade = 1 pixel do jogo em 480 de largura) ----------
function ajusta() {
  const w = stage.getBoundingClientRect().width; document.documentElement.style.setProperty('--u', (w / 480) + 'px');
  retrato = matchMedia('(orientation: portrait) and (max-aspect-ratio: 4/5)').matches;
}
addEventListener('resize', ajusta); ajusta();

function tela(id) { for (const t of document.querySelectorAll('.tela')) t.hidden = t.id !== id; }
function mostrarHud(v) { $('hud').hidden = !v; $('ctl').hidden = !v; }

// ---------- menu ----------
function resumo() {
  const s = Dados.surf, m = ['', '🥉', '🥈', '🥇'];
  const melhor = Math.max(s.facil.melhorHeat, s.normal.melhorHeat, s.dificil.melhorHeat);
  const med = Math.max(s.facil.medalha, s.normal.medalha, s.dificil.medalha);
  const vm = Math.max(Dados.volei.facil.medalha, Dados.volei.normal.medalha, Dados.volei.dificil.medalha), hm = Math.max(Dados.halfpipe.facil.medalha, Dados.halfpipe.normal.medalha, Dados.halfpipe.dificil.medalha), fm = Math.max(Dados.footbag.facil.medalha, Dados.footbag.normal.medalha, Dados.footbag.dificil.medalha), bmm = Math.max(Dados.bmx.facil.medalha, Dados.bmx.normal.medalha, Dados.bmx.dificil.medalha), dm = Math.max(Dados.disco.facil.medalha, Dados.disco.normal.medalha, Dados.disco.dificil.medalha), pm = Math.max(Dados.patins.facil.medalha, Dados.patins.normal.medalha, Dados.patins.dificil.medalha);
  $('resumo').textContent = melhor || vm || hm || fm || bmm || dm || pm ? (melhor ? 'SURF ' + melhor.toFixed(1) + ' ' + m[med] : '') + (melhor && vm ? '  ·  ' : '') + (vm ? 'VÔLEI ' + m[vm] : '') + (hm ? '  ·  HALF-PIPE ' + m[hm] : '') + (fm ? '  ·  FOOT BAG ' + m[fm] : '') + (bmm ? '  ·  BMX ' + m[bmm] : '') + (dm ? '  ·  DISK ' + m[dm] : '') + (pm ? '  ·  ROLLER ' + m[pm] : '') : 'ESCOLHA UM ESPORTE';
}
function montaMenu() {
  const box = $('esportes'); box.innerHTML = '';
  for (const e of ESPORTES) {
    const b = document.createElement('button'); b.className = 'esp' + (e.ok ? '' : ' breve');
    b.innerHTML = '<span class="ic">' + e.ic + '</span><b>' + e.nome + '</b><small>' + (e.ok ? e.sub : 'EM BREVE') + '</small>' + (e.ok ? '' : '<span class="tag">EM BREVE</span>');
    if (e.ok) b.onclick = () => { Som.iniciar(); Som.clique(); e.id === 'volei' ? abreVsel() : e.id === 'halfpipe' ? abreHsel() : e.id === 'footbag' ? abreFsel() : e.id === 'bmx' ? abreBsel() : e.id === 'disco' ? abreDsel() : e.id === 'patins' ? abrePsel() : abreSel(); };
    box.appendChild(b);
  }
}
$('mSom').onclick = () => { Som.iniciar(); alternaSom(); };
$('bSom').onclick = () => alternaSom(); $('vSom').onclick = () => alternaSom();
function alternaSom() { const m = !Som.eMudo(); Som.mudo(m); Dados.som = !m; salvar(); $('mSom').textContent = m ? '♪ SOM: NÃO' : '♪ SOM: SIM'; $('bSom').style.opacity = m ? .4 : 1; }
$('mTela').onclick = () => { const d = document.documentElement; try { (d.requestFullscreen || d.webkitRequestFullscreen).call(d); screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} };
if (Dados.som === false) { Som.mudo(true); $('mSom').textContent = '♪ SOM: NÃO'; }

// ---------- escolha de dificuldade ----------
function abreSel() {
  esporte = 'surf'; estado = 'sel'; tela('sel'); const med = ['—', '🥉', '🥈', '🥇'];
  const box = $('difs'); box.innerHTML = '';
  for (const k of ['facil', 'normal', 'dificil']) {
    const s = Dados.surf[k], b = document.createElement('button'); b.className = 'dif' + (dif === k ? ' on' : '');
    b.innerHTML = DIFS[k].nome.toUpperCase() + '<small>' + (s.melhorHeat ? s.melhorHeat.toFixed(1) + ' ' + med[s.medalha] : 'sem recorde') + '</small>';
    b.onclick = () => { dif = k; Som.clique(); abreSel(); }; box.appendChild(b);
  }
}
$('selVoltar').onclick = () => { Som.clique(); voltaMenu(); };
function voltaMenu() { esporte = 'surf'; if (volei) volei.parar(); if (hp) hp.parar(); if (fb) fb.parar(); if (bm) bm.parar(); if (dc) dc.parar(); if (pt) pt.parar(); $('vhud').hidden = true; surf.parar(); estado = 'menu'; mostrarHud(false); tela('menu'); resumo(); Som.musica(false); Som.calar(); }
$('jogar').onclick = () => { Som.iniciar(); Som.clique(); heat = { dif, i: 0, notas: [] }; iniciaOnda(); };

// ---------- partida ----------
function iniciaOnda() {
  esporte = 'surf'; $('btnA').textContent = 'IMPULSO'; $('vhud').hidden = true; tela(''); mostrarHud(true); estado = 'jogo'; limpaToasts();
  surf.comecar(heat.dif, heat.i); surf.inp.x = surf.inp.y = 0;
  $('ondaN').textContent = 'ONDA ' + (heat.i + 1) + '/3'; $('aviso').innerHTML = 'ONDA ' + (heat.i + 1) + '<small>' + DIFS[heat.dif].nome.toUpperCase() + ' · fique à frente da espuma!</small>';
  $('pts').textContent = '0'; $('comb').textContent = '';
  Som.musica(true);
  clearTimeout(iniciaOnda.t); iniciaOnda.t = setTimeout(() => { if (estado !== 'jogo') return; $('aviso').innerHTML = 'VAI!'; surf.soltar(); setTimeout(() => { if (estado === 'jogo') $('aviso').innerHTML = ''; }, 900); }, 2100);
}
function limpaToasts() { $('toasts').innerHTML = ''; }
surf.on.evento = (txt, cls, pts, m) => {
  const t = document.createElement('div'); t.className = 'toast ' + cls; t.innerHTML = txt + (pts ? '<small>+' + pts + (m > 1 ? ' (x' + m + ')' : '') + '</small>' : '');
  const box = $('toasts'); box.appendChild(t); while (box.children.length > 3) box.removeChild(box.firstChild); setTimeout(() => t.remove(), 1500);
};
surf.on.fim = info => fimOnda(info);

function fimOnda(info) {
  const d = DIFS[heat.dif], S = Dados.surf;
  let nota = 10 * (1 - Math.exp(-info.pts / d.ref));
  if (info.tipo === 'queda') nota *= .55; else nota = Math.min(10, nota + .3);
  nota = Math.round(nota * 10) / 10;
  const juizes = [0, 1, 2, 3, 4].map(i => clamp(Math.round((nota + (Math.sin(info.pts * 0.37 + i * 2.1) * .45)) * 10) / 10, 0, 10));
  const media = Math.round(juizes.reduce((a, b) => a + b, 0) / 5 * 10) / 10;
  heat.notas.push(media);
  S.ondas++; S.tubos += info.stats.tubos; S.aereos += info.stats.aereos; S.tuboTempo += info.stats.tuboTempo;
  const rec = S[heat.dif]; if (media > rec.melhorOnda) rec.melhorOnda = media; salvar();
  mostrarHud(false); estado = 'res'; tela('res');
  $('resT').textContent = 'ONDA ' + (heat.i + 1) + ' DE 3'; $('resSub').textContent = info.tipo === 'queda' ? 'Caiu! ' + (info.motivo === 'lábio' ? 'O lábio engoliu você.' : info.motivo === 'espuma' ? 'A espuma pegou você.' : 'Pouso ruim.') : 'Onda completa!';
  const ju = $('juizes'); ju.innerHTML = juizes.map((j, i) => '<div class="juiz" id="j' + i + '"><small>JUIZ ' + (i + 1) + '</small>' + j.toFixed(1) + '</div>').join('');
  $('nota').textContent = '—'; $('resInfo').textContent = info.pts ? Math.round(info.pts) + ' pontos · ' + info.stats.tubos + ' tubo(s) · ' + info.stats.aereos + ' aéreo(s)' : '';
  $('resBt').hidden = true; $('resBt').textContent = heat.i < 2 ? 'PRÓXIMA ONDA ▶' : 'VER RESULTADO ▶';
  juizes.forEach((j, i) => setTimeout(() => { if (estado !== 'res') return; $('j' + i).classList.add('v'); Som.ding(i); }, 500 + i * 480));
  setTimeout(() => { if (estado !== 'res') return; $('nota').textContent = media.toFixed(1); Som.aplauso(media / 10); $('resBt').hidden = false; }, 500 + 5 * 480 + 200);
}
$('resBt').onclick = () => { Som.clique(); if (heat.i < 2) { heat.i++; esporte === 'patins' ? iniciaPatins() : esporte === 'disco' ? iniciaDisco() : esporte === 'bmx' ? iniciaPista() : esporte === 'footbag' ? iniciaRodada() : esporte === 'halfpipe' ? iniciaCorrida() : iniciaOnda(); } else fimBateria(); };

function fimBateria() {
  const n = heat.notas.slice().sort((a, b) => b - a), total = Math.round((n[0] + n[1]) * 10) / 10;
  const med = total >= 16 ? 3 : total >= 12 ? 2 : total >= 8 ? 1 : 0, rec = tabela()[heat.dif]; rec.heats++;
  const novo = total > rec.melhorHeat; if (novo) rec.melhorHeat = total; if (med > rec.medalha) rec.medalha = med; salvar();
  estado = 'fin'; tela('fin'); Som.fanfarra(med); if (med) Som.aplauso(1);
  $('medalha').innerHTML = ['😓', '🥉', '🥈', '🥇'][med] + '<small>' + total.toFixed(1) + ' / 20' + (novo ? ' · NOVO RECORDE!' : '') + '</small>';
  const ordenado = heat.notas.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v), usa = new Set([ordenado[0].i, ordenado[1].i]);
  $('finNotas').innerHTML = heat.notas.map((v, i) => '<span class="' + (usa.has(i) ? 'usa' : '') + '">' + v.toFixed(1) + '</span>').join('');
  $('finInfo').textContent = ['Tente de novo: segure o tubo e mande aéreos!', 'Bronze! Boa. Procure tubos e giros.', 'Prata! Quase lá.', 'OURO! Você domina a onda.'][med] + ' (' + nomesDif()[heat.dif].nome + ')';
  if (esporte === 'halfpipe') $('finInfo').textContent = ['Tente de novo: pegue velocidade e mande giros!', 'Bronze! Boa. Procure giros e agarrões.', 'Prata! Quase lá.', 'OURO! A rampa é sua.'][med] + ' (' + HPD[heat.dif].nome + ')';
  if (esporte === 'footbag') $('finInfo').textContent = ['Tente de novo: mantenha a bola no ar e varie as manobras!', 'Bronze! Boa. Tente mais toques seguidos.', 'Prata! Quase lá.', 'OURO! Que domínio de bola!'][med] + ' (' + FBD[heat.dif].nome + ')';
  if (esporte === 'bmx') $('finInfo').textContent = ['Tente de novo: pedale em ritmo e pouse alinhado!', 'Bronze! Boa. Tente mais manobras.', 'Prata! Quase lá.', 'OURO! Rei da pista!'][med] + ' (' + BMD[heat.dif].nome + ')';
  if (esporte === 'disco') $('finInfo').textContent = ['Tente de novo: acerte o marcador e pegue no tempo!', 'Bronze! Boa. Tente pegadas mais difíceis.', 'Prata! Quase lá.', 'OURO! Mestre do disco!'][med] + ' (' + DSD[heat.dif].nome + ')';
  if (esporte === 'patins') $('finInfo').textContent = ['Tente de novo: pedale em ritmo e pouse alinhado!', 'Bronze! Boa. Tente grinds e mais manobras.', 'Prata! Quase lá.', 'OURO! Rainha do calçadão!'][med] + ' (' + PTD[heat.dif].nome + ')';
  $('finOutra').textContent = esporte === 'patins' ? '↻ PATINAR DE NOVO' : esporte === 'disco' ? '↻ JOGAR DE NOVO' : esporte === 'bmx' ? '↻ PEDALAR DE NOVO' : esporte === 'halfpipe' ? '↻ ANDAR DE NOVO' : esporte === 'footbag' ? '↻ JOGAR DE NOVO' : '↻ SURFAR DE NOVO';
}
$('finOutra').onclick = () => { Som.clique(); heat = { dif: heat.dif, i: 0, notas: [] }; esporte === 'patins' ? iniciaPatins() : esporte === 'disco' ? iniciaDisco() : esporte === 'bmx' ? iniciaPista() : esporte === 'footbag' ? iniciaRodada() : esporte === 'halfpipe' ? iniciaCorrida() : iniciaOnda(); };
$('finMenu').onclick = () => { Som.clique(); voltaMenu(); };

// ---------- pausa ----------
let antes = 'jogo';
function pausa(p) {
  if (p && (estado === 'jogo' || estado === 'vjogo')) { antes = estado; estado = 'pausa'; tela('pausa'); Som.pausar(true); }
  else if (!p && estado === 'pausa') { estado = antes; tela(''); Som.pausar(false); }
}
$('bPausa').onclick = () => pausa(true); $('vPausa').onclick = () => pausa(true);
$('pCont').onclick = () => pausa(false);
$('pRef').onclick = () => { Som.pausar(false); esporte === 'volei' ? iniciaPartida(true) : esporte === 'patins' ? iniciaPatins() : esporte === 'disco' ? iniciaDisco() : esporte === 'bmx' ? iniciaPista() : esporte === 'footbag' ? iniciaRodada() : esporte === 'halfpipe' ? iniciaCorrida() : iniciaOnda(); };
$('pSai').onclick = () => { Som.pausar(false); voltaMenu(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(true); });

// ---------- controles: arrastar à esquerda + 2 botões ----------
const pad = $('pad'), base = $('base'), pino = $('pino'); let padId = null, ox = 0, oy = 0;
const R = 52;
pad.addEventListener('pointerdown', e => { if (padId !== null) return; padId = e.pointerId; pad.setPointerCapture(padId); ox = e.clientX; oy = e.clientY; const r = pad.getBoundingClientRect(); base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; base.classList.add('on'); pino.style.transform = ''; $('padDica').style.opacity = 0; });
pad.addEventListener('pointermove', e => {
  if (e.pointerId !== padId) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy);
  if (d > R * 1.6) { ox += dx * (1 - R * 1.6 / d); oy += dy * (1 - R * 1.6 / d); dx = e.clientX - ox; dy = e.clientY - oy; }
  const dd = Math.min(R, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); pino.style.transform = 'translate(' + Math.cos(a) * dd + 'px,' + Math.sin(a) * dd + 'px)';
  const f = v => Math.abs(v) < .14 ? 0 : v; surf.inp.x = f(clamp(dx / R, -1, 1)); surf.inp.y = f(clamp(-dy / R, -1, 1));
});
const solta = e => { if (e.pointerId !== padId) return; padId = null; base.classList.remove('on'); surf.inp.x = surf.inp.y = 0; };
pad.addEventListener('pointerup', solta); pad.addEventListener('pointercancel', solta);
function botao(el, baixo, cima) { el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('press'); baixo(); }); const up = () => { el.classList.remove('press'); cima && cima(); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }
botao($('btnA'), () => acaoA());
botao($('btnB'), () => { acaoB(); surf.inp.grab = true; }, () => { surf.inp.grab = false; });

// teclado
const teclas = new Set();
function eixos() { const k = teclas; surf.inp.x = (k.has('ArrowRight') || k.has('d') ? 1 : 0) - (k.has('ArrowLeft') || k.has('a') ? 1 : 0); surf.inp.y = (k.has('ArrowUp') || k.has('w') ? 1 : 0) - (k.has('ArrowDown') || k.has('s') ? 1 : 0); }
addEventListener('keydown', e => {
  if (e.repeat) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === 'Escape' || k === 'p') { (estado === 'jogo' || estado === 'vjogo') ? pausa(true) : pausa(false); return; }
  if (k === ' ' || k === 'k' || k === 'x') { e.preventDefault(); acaoB(); surf.inp.grab = true; }
  if (k === 'Shift' || k === 'z' || k === 'j') acaoA();
  if (k.startsWith('Arrow') || 'wasd'.includes(k)) { teclas.add(k); eixos(); e.preventDefault(); }
});
addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === ' ' || k === 'k' || k === 'x') surf.inp.grab = false; teclas.delete(k); eixos(); });

// ---------- laço principal ----------
let ult = performance.now(), cache = {};
const set = (el, k, v, f) => { if (cache[k] !== v) { cache[k] = v; f(el, v); } };
function quadro(agora) {
  const dt = Math.min(.05, (agora - ult) / 1000); ult = agora;
  const parado = estado === 'pausa' || retrato, noV = esporte === 'volei' && (estado === 'vjogo' || estado === 'vfim' || estado === 'pausa'), noH = esporte === 'halfpipe' && ['jogo', 'res', 'fin', 'pausa'].includes(estado), noP = esporte === 'patins' && ['jogo', 'res', 'fin', 'pausa'].includes(estado), noD = esporte === 'disco' && ['jogo', 'res', 'fin', 'pausa'].includes(estado), noB = esporte === 'bmx' && ['jogo', 'res', 'fin', 'pausa'].includes(estado), noF = esporte === 'footbag' && ['jogo', 'res', 'fin', 'pausa'].includes(estado);
  if (!parado) (noV ? volei : noH ? hp : noF ? fb : noB ? bm : noD ? dc : noP ? pt : surf).update(dt); else if (noV) volei.desenha(); else if (noH) hp.desenha(); else if (noF) fb.desenha(); else if (noB) bm.desenha(); else if (noD) dc.desenha(); else if (noP) pt.desenha();
  if (estado === 'jogo') {
    const h = (esporte === 'halfpipe' ? hp : esporte === 'footbag' ? fb : esporte === 'bmx' ? bm : esporte === 'disco' ? dc : esporte === 'patins' ? pt : surf).hud();
    if (h.rotulo) set($('ondaN'), 'rot', h.rotulo, (e, v) => e.textContent = v);
    set($('pts'), 'pts', h.pts, (e, v) => e.textContent = v.toLocaleString('pt-BR'));
    set($('comb'), 'cb', h.cbTxt || h.combo, (e, v) => e.textContent = h.cbTxt ? h.cbTxt : v > 1 ? 'COMBO x' + v : '');
    set($('combBar').firstChild, 'cbb', Math.round(h.comboT * 40), (e, v) => e.style.width = (v * 2.5) + '%');
    set($('prog').firstChild, 'pr', Math.round(h.prog * 100), (e, v) => e.style.width = v + '%');
    set($('vel'), 'vl', Math.round(h.v * 50), (e, v) => e.style.width = (v * 2) + '%');
    set($('btnA'), 'pp', h.pump, (e, v) => e.classList.toggle('pronto', v));
    set($('perigo'), 'pg', Math.round(h.perigo * 20), (e, v) => e.style.opacity = v / 20);
    $('aro').hidden = !h.ar; if (h.ar) { $('aroSeta').style.transform = 'rotate(' + (180 + h.giro) + 'deg)'; }
    set($('btnB'), 'bb', h.ar + esporte, (e) => e.textContent = esporte === 'patins' ? (h.ar ? 'MANOBRA' : 'PULO') : esporte === 'disco' ? 'LANÇAR' : esporte === 'bmx' ? (h.ar ? 'MANOBRA' : 'SALTO') : esporte === 'footbag' ? 'MANOBRA' : esporte === 'halfpipe' ? (h.ar ? 'AGARRAR' : 'MANOBRA') : (h.ar ? 'AGARRAR' : 'SALTO'));
  }
  if (estado === 'vjogo') {
    const h = volei.hud();
    set($('vA'), 'va', h.a, (e, v) => e.textContent = v); set($('vB'), 'vb', h.b, (e, v) => e.textContent = v);
    set($('vSets'), 'vs', h.sa + '|' + h.sb + '|' + h.set, (e, v) => e.textContent = 'SET ' + h.set + '  ·  SETS ' + h.sa + ' x ' + h.sb);
    set($('vhy'), 'vh', Math.round(h.hyper * 50), (e, v) => e.style.width = (v * 2) + '%');
    set($('vHyper'), 'vc', h.hyper >= 1, (e, v) => e.classList.toggle('cheio', v));
    set($('vmsg'), 'vm', h.msg, (e, v) => e.textContent = v); set($('vajuda'), 'vaj', h.ajuda, (e, v) => e.textContent = v);
  }
  requestAnimationFrame(quadro);
}
montaMenu(); resumo(); tela('menu'); alternaSomIni();
function alternaSomIni() { $('bSom').style.opacity = Som.eMudo() ? .4 : 1; }
requestAnimationFrame(quadro);
// primeira interação libera o áudio no celular
addEventListener('pointerdown', () => Som.iniciar(), { once: true });
if ('serviceWorker' in navigator && location.protocol !== 'file:') { /* o sw.js da suíte já guarda os arquivos */ }

// ---------- VÔLEI ----------
function abreVsel() {
  estado = 'vsel'; esporte = 'volei'; tela('vsel'); const med = ['—', '🥉', '🥈', '🥇'], box = $('vdifs'); box.innerHTML = '';
  for (const k of ['facil', 'normal', 'dificil']) {
    const d = Dados.volei[k], b = document.createElement('button'); b.className = 'dif' + (difV === k ? ' on' : '');
    b.innerHTML = DIFS[k].nome.toUpperCase() + '<small>' + (d.torneios ? med[d.medalha] + ' · ' + d.vitorias + 'V ' + d.derrotas + 'D' : 'sem torneio') + '</small>';
    b.onclick = () => { difV = k; Som.clique(); abreVsel(); }; box.appendChild(b);
  }
}
$('vselVoltar').onclick = () => { Som.clique(); voltaMenu(); };
$('vjogar').onclick = () => { Som.iniciar(); Som.clique(); torneio = { dif: difV, nivel: 0, vit: 0 }; iniciaPartida(); };
function iniciaPartida(refaz) {
  esporte = 'volei'; tela(''); $('vhud').hidden = false; $('ctl').hidden = false; $('hud').hidden = true; estado = 'vjogo';
  $('btnA').textContent = 'TOQUE'; $('btnB').textContent = 'SALTO'; $('vtoasts').innerHTML = '';
  volei.comecar(torneio.dif, torneio.nivel); volei.mudo = false; Som.musica(true);
  volei.aviso('PARTIDA ' + (torneio.nivel + 1) + '/3 · ' + TEMAS[torneio.nivel % 3].nome, 2.2);
}
volei && (volei.on.evento = (txt, cls) => { if (!txt) return; const t = document.createElement('div'); t.className = 'toast ' + cls; t.textContent = txt; const box = $('vtoasts'); box.appendChild(t); while (box.children.length > 3) box.removeChild(box.firstChild); setTimeout(() => t.remove(), 1500); });
volei && (volei.on.fim = r => setTimeout(() => fimPartida(r), 1800));
function fimPartida(r) {
  if (estado !== 'vjogo') return; const d = Dados.volei[torneio.dif]; estado = 'vfim'; tela('vfim'); $('vhud').hidden = true; $('ctl').hidden = true;
  const sc = r.sets[0] + ' x ' + r.sets[1] + ' em sets';
  if (r.win) torneio.vit++;
  const fim = !r.win || torneio.nivel >= 2;
  if (fim) { d.torneios++; if (r.win) d.vitorias++; else d.derrotas++; d.medalha = Math.max(d.medalha, torneio.vit); salvar(); }
  else if (r.win) { d.vitorias++; salvar(); }
  const med = ['😓', '🥉', '🥈', '🥇'];
  if (!fim) { $('vfimT').textContent = 'VITÓRIA!'; $('vmedalha').innerHTML = '🏐<small>' + sc + '</small>'; $('vfimInfo').textContent = 'Próxima: ' + TEMAS[(torneio.nivel + 1) % 3].nome + ' (adversário mais forte)'; $('vfimBt').textContent = 'PRÓXIMA PARTIDA ▶'; $('vfimBt').onclick = () => { Som.clique(); torneio.nivel++; iniciaPartida(); }; }
  else { $('vfimT').textContent = r.win ? 'CAMPEÃO!' : 'ELIMINADO'; $('vmedalha').innerHTML = med[torneio.vit] + '<small>' + sc + '</small>'; $('vfimInfo').textContent = (r.win ? 'Torneio vencido!' : 'Você caiu na partida ' + (torneio.nivel + 1) + '.') + ' Medalha: ' + ['nenhuma', 'bronze', 'prata', 'ouro'][torneio.vit] + ' (' + DIFS[torneio.dif].nome + ')'; $('vfimBt').textContent = '↻ NOVO TORNEIO'; $('vfimBt').onclick = () => { Som.clique(); torneio = { dif: torneio.dif, nivel: 0, vit: 0 }; iniciaPartida(); }; Som.musica(false); }
}
$('vfimMenu').onclick = () => { Som.clique(); voltaMenu(); };


// ---------- HALF-PIPE ----------
function abreHsel() {
  esporte = 'halfpipe'; estado = 'hsel'; tela('hsel'); const med = ['—', '🥉', '🥈', '🥇'], box = $('hdifs'); box.innerHTML = '';
  for (const k of ['facil', 'normal', 'dificil']) {
    const s2 = Dados.halfpipe[k], b = document.createElement('button'); b.className = 'dif' + (difH === k ? ' on' : '');
    b.innerHTML = HPD[k].nome.toUpperCase() + '<small>' + (s2.melhorHeat ? s2.melhorHeat.toFixed(1) + ' ' + med[s2.medalha] : 'sem recorde') + '</small>';
    b.onclick = () => { difH = k; Som.clique(); abreHsel(); }; box.appendChild(b);
  }
}
$('hselVoltar').onclick = () => { Som.clique(); voltaMenu(); };
$('hjogar').onclick = () => { Som.iniciar(); Som.clique(); heat = { dif: difH, i: 0, notas: [] }; iniciaCorrida(); };
function iniciaCorrida() {
  esporte = 'halfpipe'; $('vhud').hidden = true; tela(''); mostrarHud(true); estado = 'jogo'; limpaToasts();
  $('btnA').textContent = 'BOMBEAR'; $('btnB').textContent = 'MANOBRA';
  hp.comecar(heat.dif, heat.i); hp.inp.x = hp.inp.y = 0; hp.inp.grab = false;
  $('aviso').innerHTML = 'CORRIDA ' + (heat.i + 1) + '<small>' + HPD[heat.dif].nome.toUpperCase() + ' · bombeie no fundo da rampa!</small>';
  $('pts').textContent = '0'; $('comb').textContent = ''; Som.musica(true);
  clearTimeout(iniciaCorrida.t); iniciaCorrida.t = setTimeout(() => { if (estado !== 'jogo') return; $('aviso').innerHTML = 'VAI!'; hp.soltar(); setTimeout(() => { if (estado === 'jogo') $('aviso').innerHTML = ''; }, 900); }, 2100);
}
hp && (hp.on.evento = surf.on.evento);
hp && (hp.on.fim = info => fimCorrida(info));
function fimCorrida(info) {
  const d = HPD[heat.dif], S = Dados.halfpipe;
  const nota = Math.round(10 * (1 - Math.exp(-info.pts / d.ref)) * 10) / 10;
  const juizes = [0, 1, 2, 3, 4].map(i => clamp(Math.round((nota + (Math.sin(info.pts * 0.37 + i * 2.1) * .45)) * 10) / 10, 0, 10));
  const media = Math.round(juizes.reduce((a, b) => a + b, 0) / 5 * 10) / 10;
  heat.notas.push(media); S.manobras += info.stats.manobras; S.quedas += info.stats.quedas;
  const rec = S[heat.dif]; if (media > rec.melhorOnda) rec.melhorOnda = media; salvar();
  mostrarHud(false); estado = 'res'; tela('res');
  $('resT').textContent = 'CORRIDA ' + (heat.i + 1) + ' DE 3'; $('resSub').textContent = info.stats.manobras ? info.stats.manobras + ' manobra(s) completas · ' + info.stats.quedas + ' queda(s)' : 'Nenhuma manobra completa. Pegue velocidade e voe!';
  $('juizes').innerHTML = juizes.map((j, i) => '<div class="juiz" id="j' + i + '"><small>JUIZ ' + (i + 1) + '</small>' + j.toFixed(1) + '</div>').join('');
  $('nota').textContent = '—'; $('resInfo').textContent = Math.round(info.pts) + ' pontos · altura máx. ' + info.stats.altMax.toFixed(1) + ' m · giro máx. ' + Math.round(info.stats.giroMax) + '°';
  $('resBt').hidden = true; $('resBt').textContent = heat.i < 2 ? 'PRÓXIMA CORRIDA ▶' : 'VER RESULTADO ▶';
  juizes.forEach((j, i) => setTimeout(() => { if (estado !== 'res') return; $('j' + i).classList.add('v'); Som.ding(i); }, 500 + i * 480));
  setTimeout(() => { if (estado !== 'res') return; $('nota').textContent = media.toFixed(1); Som.aplauso(media / 10); $('resBt').hidden = false; }, 500 + 5 * 480 + 200);
}

// ---------- FOOT BAG ----------
function abreFsel() {
  esporte = 'footbag'; estado = 'fsel'; tela('fsel'); const med = ['—', '🥉', '🥈', '🥇'], box = $('fdifs'); box.innerHTML = '';
  for (const k of ['facil', 'normal', 'dificil']) {
    const s2 = Dados.footbag[k], b = document.createElement('button'); b.className = 'dif' + (difF === k ? ' on' : '');
    b.innerHTML = FBD[k].nome.toUpperCase() + '<small>' + (s2.melhorHeat ? s2.melhorHeat.toFixed(1) + ' ' + med[s2.medalha] : 'sem recorde') + '</small>';
    b.onclick = () => { difF = k; Som.clique(); abreFsel(); }; box.appendChild(b);
  }
}
$('fselVoltar').onclick = () => { Som.clique(); voltaMenu(); };
$('fjogar').onclick = () => { Som.iniciar(); Som.clique(); heat = { dif: difF, i: 0, notas: [] }; iniciaRodada(); };
function iniciaRodada() {
  esporte = 'footbag'; $('vhud').hidden = true; tela(''); mostrarHud(true); estado = 'jogo'; limpaToasts();
  $('btnA').textContent = 'CHUTE'; $('btnB').textContent = 'MANOBRA';
  fb.comecar(heat.dif, heat.i); fb.inp.x = fb.inp.y = 0; fb.inp.grab = false;
  $('aviso').innerHTML = 'RODADA ' + (heat.i + 1) + '<small>' + FBD[heat.dif].nome.toUpperCase() + ' · não deixe a bola cair!</small>';
  $('pts').textContent = '0'; $('comb').textContent = ''; Som.musica(true);
  clearTimeout(iniciaRodada.t); iniciaRodada.t = setTimeout(() => { if (estado !== 'jogo') return; $('aviso').innerHTML = 'VAI!'; fb.soltar(); setTimeout(() => { if (estado === 'jogo') $('aviso').innerHTML = ''; }, 900); }, 2100);
}
fb && (fb.on.evento = surf.on.evento);
fb && (fb.on.fim = info => fimRodada(info));
function fimRodada(info) {
  const d = FBD[heat.dif], S = Dados.footbag;
  const nota = Math.round(10 * (1 - Math.exp(-info.pts / d.ref)) * 10) / 10;
  const juizes = [0, 1, 2, 3, 4].map(i => clamp(Math.round((nota + (Math.sin(info.pts * 0.37 + i * 2.1) * .45)) * 10) / 10, 0, 10));
  const media = Math.round(juizes.reduce((a, b) => a + b, 0) / 5 * 10) / 10;
  heat.notas.push(media); S.toques += info.stats.toques; S.maxSeq = Math.max(S.maxSeq, info.stats.maxSeq);
  const rec = S[heat.dif]; if (media > rec.melhorOnda) rec.melhorOnda = media; salvar();
  mostrarHud(false); estado = 'res'; tela('res');
  $('resT').textContent = 'RODADA ' + (heat.i + 1) + ' DE 3'; $('resSub').textContent = info.stats.toques + ' toques · sequência máxima ' + info.stats.maxSeq + ' · ' + info.stats.truques + ' manobra(s)';
  $('juizes').innerHTML = juizes.map((j, i) => '<div class="juiz" id="j' + i + '"><small>JUIZ ' + (i + 1) + '</small>' + j.toFixed(1) + '</div>').join('');
  $('nota').textContent = '—'; $('resInfo').textContent = Math.round(info.pts) + ' pontos · perfeitos ' + info.stats.perfeitos;
  $('resBt').hidden = true; $('resBt').textContent = heat.i < 2 ? 'PRÓXIMA RODADA ▶' : 'VER RESULTADO ▶';
  juizes.forEach((j, i) => setTimeout(() => { if (estado !== 'res') return; $('j' + i).classList.add('v'); Som.ding(i); }, 500 + i * 480));
  setTimeout(() => { if (estado !== 'res') return; $('nota').textContent = media.toFixed(1); Som.aplauso(media / 10); $('resBt').hidden = false; }, 500 + 5 * 480 + 200);
}

// ---------- BMX ----------
function abreBsel() {
  esporte = 'bmx'; estado = 'bsel'; tela('bsel'); const med = ['—', '🥉', '🥈', '🥇'], box = $('bdifs'); box.innerHTML = '';
  for (const k of ['facil', 'normal', 'dificil']) {
    const s2 = Dados.bmx[k], b = document.createElement('button'); b.className = 'dif' + (difB === k ? ' on' : '');
    b.innerHTML = BMD[k].nome.toUpperCase() + '<small>' + (s2.melhorHeat ? s2.melhorHeat.toFixed(1) + ' ' + med[s2.medalha] : 'sem recorde') + '</small>';
    b.onclick = () => { difB = k; Som.clique(); abreBsel(); }; box.appendChild(b);
  }
}
$('bselVoltar').onclick = () => { Som.clique(); voltaMenu(); };
$('bjogar').onclick = () => { Som.iniciar(); Som.clique(); heat = { dif: difB, i: 0, notas: [] }; iniciaPista(); };
function iniciaPista() {
  esporte = 'bmx'; $('vhud').hidden = true; tela(''); mostrarHud(true); estado = 'jogo'; limpaToasts();
  $('btnA').textContent = 'PEDALAR'; $('btnB').textContent = 'SALTO';
  bm.comecar(heat.dif, heat.i); bm.inp.x = bm.inp.y = 0; bm.inp.grab = false;
  $('aviso').innerHTML = 'PISTA ' + (heat.i + 1) + '<small>' + BMD[heat.dif].nome.toUpperCase() + ' · toque PEDALAR em ritmo!</small>';
  $('pts').textContent = '0'; $('comb').textContent = ''; Som.musica(true);
  clearTimeout(iniciaPista.t); iniciaPista.t = setTimeout(() => { if (estado !== 'jogo') return; $('aviso').innerHTML = 'VAI!'; bm.soltar(); setTimeout(() => { if (estado === 'jogo') $('aviso').innerHTML = ''; }, 900); }, 2100);
}
bm && (bm.on.evento = surf.on.evento);
bm && (bm.on.fim = info => fimPista(info));
function fimPista(info) {
  const d = BMD[heat.dif], S = Dados.bmx;
  const nota = Math.round(10 * (1 - Math.exp(-info.pts / d.ref)) * 10) / 10;
  const juizes = [0, 1, 2, 3, 4].map(i => clamp(Math.round((nota + (Math.sin(info.pts * 0.37 + i * 2.1) * .45)) * 10) / 10, 0, 10));
  const media = Math.round(juizes.reduce((a, b) => a + b, 0) / 5 * 10) / 10;
  heat.notas.push(media); S.manobras += info.stats.manobras; S.quedas += info.stats.quedas;
  const rec = S[heat.dif]; if (media > rec.melhorOnda) rec.melhorOnda = media; salvar();
  mostrarHud(false); estado = 'res'; tela('res');
  const st = info.stats;
  $('resT').textContent = 'PISTA ' + (heat.i + 1) + ' DE 3'; $('resSub').textContent = (st.terminou ? 'Tempo ' + st.tempo.toFixed(1) + ' s' : 'Não chegou ao fim') + ' · ' + st.manobras + ' manobra(s) · ' + st.quedas + ' queda(s)';
  $('juizes').innerHTML = juizes.map((j, i) => '<div class="juiz" id="j' + i + '"><small>JUIZ ' + (i + 1) + '</small>' + j.toFixed(1) + '</div>').join('');
  $('nota').textContent = '—'; $('resInfo').textContent = Math.round(info.pts) + ' pontos · altura máx. ' + st.altMax.toFixed(1) + ' m · flips ' + st.flips;
  $('resBt').hidden = true; $('resBt').textContent = heat.i < 2 ? 'PRÓXIMA PISTA ▶' : 'VER RESULTADO ▶';
  juizes.forEach((j, i) => setTimeout(() => { if (estado !== 'res') return; $('j' + i).classList.add('v'); Som.ding(i); }, 500 + i * 480));
  setTimeout(() => { if (estado !== 'res') return; $('nota').textContent = media.toFixed(1); Som.aplauso(media / 10); $('resBt').hidden = false; }, 500 + 5 * 480 + 200);
}

// ---------- FLYING DISK ----------
function abreDsel() {
  esporte = 'disco'; estado = 'dsel'; tela('dsel'); const med = ['—', '🥉', '🥈', '🥇'], box = $('ddifs'); box.innerHTML = '';
  for (const k of ['facil', 'normal', 'dificil']) {
    const s2 = Dados.disco[k], b = document.createElement('button'); b.className = 'dif' + (difD === k ? ' on' : '');
    b.innerHTML = DSD[k].nome.toUpperCase() + '<small>' + (s2.melhorHeat ? s2.melhorHeat.toFixed(1) + ' ' + med[s2.medalha] : 'sem recorde') + '</small>';
    b.onclick = () => { difD = k; Som.clique(); abreDsel(); }; box.appendChild(b);
  }
}
$('dselVoltar').onclick = () => { Som.clique(); voltaMenu(); };
$('djogar').onclick = () => { Som.iniciar(); Som.clique(); heat = { dif: difD, i: 0, notas: [] }; iniciaDisco(); };
function iniciaDisco() {
  esporte = 'disco'; $('vhud').hidden = true; tela(''); mostrarHud(true); estado = 'jogo'; limpaToasts();
  $('btnA').textContent = 'PEGAR'; $('btnB').textContent = 'LANÇAR';
  dc.comecar(heat.dif, heat.i); dc.inp.x = dc.inp.y = 0; dc.inp.grab = false;
  $('aviso').innerHTML = 'RODADA ' + (heat.i + 1) + '<small>' + DSD[heat.dif].nome.toUpperCase() + ' · segure LANÇAR e solte!</small>';
  $('pts').textContent = '0'; $('comb').textContent = ''; Som.musica(true);
  clearTimeout(iniciaDisco.t); iniciaDisco.t = setTimeout(() => { if (estado !== 'jogo') return; $('aviso').innerHTML = 'VAI!'; dc.soltar(); setTimeout(() => { if (estado === 'jogo') $('aviso').innerHTML = ''; }, 900); }, 2100);
}
dc && (dc.on.evento = surf.on.evento);
dc && (dc.on.fim = info => fimDisco(info));
function fimDisco(info) {
  const d = DSD[heat.dif], S = Dados.disco;
  const nota = Math.round(10 * (1 - Math.exp(-info.pts / d.ref)) * 10) / 10;
  const juizes = [0, 1, 2, 3, 4].map(i => clamp(Math.round((nota + (Math.sin(info.pts * 0.37 + i * 2.1) * .45)) * 10) / 10, 0, 10));
  const media = Math.round(juizes.reduce((a, b) => a + b, 0) / 5 * 10) / 10;
  heat.notas.push(media); S.pegadas += info.stats.pegadas; S.maxSeq = Math.max(S.maxSeq, info.stats.maxSeq);
  const rec = S[heat.dif]; if (media > rec.melhorOnda) rec.melhorOnda = media; salvar();
  mostrarHud(false); estado = 'res'; tela('res'); const st = info.stats;
  $('resT').textContent = 'RODADA ' + (heat.i + 1) + ' DE 3'; $('resSub').textContent = st.pegadas + ' pegadas · ' + st.lances + ' lançamentos · ' + st.erros + ' erro(s)';
  $('juizes').innerHTML = juizes.map((j, i) => '<div class="juiz" id="j' + i + '"><small>JUIZ ' + (i + 1) + '</small>' + j.toFixed(1) + '</div>').join('');
  $('nota').textContent = '—'; $('resInfo').textContent = Math.round(info.pts) + ' pontos · seguidos ' + st.maxSeq + ' · mergulhos ' + st.mergulhos;
  $('resBt').hidden = true; $('resBt').textContent = heat.i < 2 ? 'PRÓXIMA RODADA ▶' : 'VER RESULTADO ▶';
  juizes.forEach((j, i) => setTimeout(() => { if (estado !== 'res') return; $('j' + i).classList.add('v'); Som.ding(i); }, 500 + i * 480));
  setTimeout(() => { if (estado !== 'res') return; $('nota').textContent = media.toFixed(1); Som.aplauso(media / 10); $('resBt').hidden = false; }, 500 + 5 * 480 + 200);
}

// ---------- ROLLER SKATING ----------
function abrePsel() {
  esporte = 'patins'; estado = 'psel'; tela('psel'); const med = ['—', '🥉', '🥈', '🥇'], box = $('pdifs'); box.innerHTML = '';
  for (const k of ['facil', 'normal', 'dificil']) {
    const s2 = Dados.patins[k], b = document.createElement('button'); b.className = 'dif' + (difP === k ? ' on' : '');
    b.innerHTML = PTD[k].nome.toUpperCase() + '<small>' + (s2.melhorHeat ? s2.melhorHeat.toFixed(1) + ' ' + med[s2.medalha] : 'sem recorde') + '</small>';
    b.onclick = () => { difP = k; Som.clique(); abrePsel(); }; box.appendChild(b);
  }
}
$('pselVoltar').onclick = () => { Som.clique(); voltaMenu(); };
$('pjogar').onclick = () => { Som.iniciar(); Som.clique(); heat = { dif: difP, i: 0, notas: [] }; iniciaPatins(); };
function iniciaPatins() {
  esporte = 'patins'; $('vhud').hidden = true; tela(''); mostrarHud(true); estado = 'jogo'; limpaToasts();
  $('btnA').textContent = 'IMPULSO'; $('btnB').textContent = 'PULO';
  pt.comecar(heat.dif, heat.i); pt.inp.x = pt.inp.y = 0; pt.inp.grab = false;
  $('aviso').innerHTML = 'PISTA ' + (heat.i + 1) + '<small>' + PTD[heat.dif].nome.toUpperCase() + ' · toque IMPULSO em ritmo!</small>';
  $('pts').textContent = '0'; $('comb').textContent = ''; Som.musica(true);
  clearTimeout(iniciaPatins.t); iniciaPatins.t = setTimeout(() => { if (estado !== 'jogo') return; $('aviso').innerHTML = 'VAI!'; pt.soltar(); setTimeout(() => { if (estado === 'jogo') $('aviso').innerHTML = ''; }, 900); }, 2100);
}
pt && (pt.on.evento = surf.on.evento);
pt && (pt.on.fim = info => fimPatins(info));
function fimPatins(info) {
  const d = PTD[heat.dif], S = Dados.patins;
  const nota = Math.round(10 * (1 - Math.exp(-info.pts / d.ref)) * 10) / 10;
  const juizes = [0, 1, 2, 3, 4].map(i => clamp(Math.round((nota + (Math.sin(info.pts * 0.37 + i * 2.1) * .45)) * 10) / 10, 0, 10));
  const media = Math.round(juizes.reduce((a, b) => a + b, 0) / 5 * 10) / 10;
  heat.notas.push(media); S.manobras += info.stats.manobras; S.quedas += info.stats.quedas;
  const rec = S[heat.dif]; if (media > rec.melhorOnda) rec.melhorOnda = media; salvar();
  mostrarHud(false); estado = 'res'; tela('res'); const st = info.stats;
  $('resT').textContent = 'PISTA ' + (heat.i + 1) + ' DE 3'; $('resSub').textContent = (st.terminou ? 'Tempo ' + st.tempo.toFixed(1) + ' s' : 'Não chegou ao fim') + ' · ' + st.manobras + ' manobra(s) · ' + st.quedas + ' queda(s)';
  $('juizes').innerHTML = juizes.map((j, i) => '<div class="juiz" id="j' + i + '"><small>JUIZ ' + (i + 1) + '</small>' + j.toFixed(1) + '</div>').join('');
  $('nota').textContent = '—'; $('resInfo').textContent = Math.round(info.pts) + ' pontos · altura máx. ' + st.altMax.toFixed(1) + ' m · flips ' + st.flips;
  $('resBt').hidden = true; $('resBt').textContent = heat.i < 2 ? 'PRÓXIMA PISTA ▶' : 'VER RESULTADO ▶';
  juizes.forEach((j, i) => setTimeout(() => { if (estado !== 'res') return; $('j' + i).classList.add('v'); Som.ding(i); }, 500 + i * 480));
  setTimeout(() => { if (estado !== 'res') return; $('nota').textContent = media.toFixed(1); Som.aplauso(media / 10); $('resBt').hidden = false; }, 500 + 5 * 480 + 200);
}

// "COMO JOGAR" em telas baixas (celular deitado): mostra/esconde as instruções
document.querySelectorAll('.painel').forEach(p => {
  const lista = p.querySelector('.como'), ir = p.querySelector('.grande'); if (!lista || !ir) return;
  const b = document.createElement('button'); b.className = 'medio ajuda'; b.textContent = '? COMO JOGAR';
  b.onclick = () => { Som.clique(); const v = p.classList.toggle('mostra'); lista.classList.toggle('ver', v); b.textContent = v ? '◀ VOLTAR' : '? COMO JOGAR'; };
  ir.parentNode.insertBefore(b, ir);
});
