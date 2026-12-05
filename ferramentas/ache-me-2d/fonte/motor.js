/* ====================================================================
   [MODULO_PROGRESSAO]  moedas, estrelas e salvamento local
   ==================================================================== */
const Save = {
  k: 'acheme2d.v2', d: { moedas: 0, mudo: false, fases: {}, dif: 'medio' },
  ler() { try { Object.assign(this.d, JSON.parse(localStorage.getItem(this.k) || '{}')); } catch (e) {} },
  gravar() { try { localStorage.setItem(this.k, JSON.stringify(this.d)); } catch (e) {} }
};
Save.ler();

/* ====================================================================
   MOTOR 2D HD
   - O cenário é desenhado por código (vetorial) em ladrilhos que ficam guardados
     em várias resoluções (LOD): quanto mais perto o zoom, mais nítido o ladrilho.
   - Câmera com arrasto + inércia, pinça, roda do mouse. Arrastar nunca vira toque.
   - Objetos ficam sempre visíveis na cena (nada de clicar para revelar).
   ==================================================================== */
const cv = $('c'), g = cv.getContext('2d');
let DPR = 1, VW = 0, VH = 0, W = 4000, H = 2400, ITENS = [], TODOS = [], cenAtual = null, quadro = 0;
/* ---------- dificuldades: quanto maior a dificuldade, maior o pedaço do cenário em jogo ---------- */
const DIFS = {
  facil:   { nome: 'Fácil',   emoji: '🌱', fw: .4, n: 8,  dica: 'Cena bem pequena, poucos objetos, todos com figura', par: .45 },
  medio:   { nome: 'Médio',   emoji: '🔎', fw: .85, n: 14, dica: 'Cena média, 14 objetos', par: .72 },
  dificil: { nome: 'Difícil', emoji: '🕵️', fw: 1,   n: 20, ampl: 1.6, dica: 'Cena enorme, 20 objetos, alguns só pelo nome', par: 1.25 }
};
let DIF = 'medio', WX0 = 0, WY0 = 0, WX1 = 4000, WY1 = 2400;
function escolherJanela(c, dif) {
  const d = DIFS[dif], fw = d.fw, ww = c.W * fw, wh = c.H * fw, its = c.itens;
  if (fw >= 1) return { x0: 0, y0: 0, x1: c.W, y1: c.H, itens: its.slice() };
  let melhor = null;
  for (let y = 0; y <= c.H - wh + .1; y += 100) for (let x = 0; x <= c.W - ww + .1; x += 100) {
    const dentro = its.filter(i => i.x > x + 90 && i.x < x + ww - 90 && i.y > y + 90 && i.y < y + wh - 90), cx = x + ww / 2, cy = y + wh / 2;
    const folga = Math.hypot(cx - c.W / 2, cy - c.H / 2), pont = Math.min(dentro.length, d.n) * 10000 - folga;
    if (!melhor || pont > melhor.pont) melhor = { pont, x, y, dentro, cx, cy };
  }
  const dentro = melhor.dentro.sort((a, b) => Math.hypot(a.x - melhor.cx, a.y - melhor.cy) - Math.hypot(b.x - melhor.cx, b.y - melhor.cy)).slice(0, d.n);
  return { x0: melhor.x, y0: melhor.y, x1: melhor.x + ww, y1: melhor.y + wh, itens: dentro };
}
function aplicarDif(dif) {
  DIF = DIFS[dif] ? dif : 'medio'; const j = escolherJanela(cenAtual, DIF), ids = new Set(j.itens.map(i => i.id));
  WX0 = j.x0; WY0 = j.y0; WX1 = j.x1; WY1 = j.y1;
  ITENS = TODOS.filter(i => ids.has(i.id)); for (const it of ITENS) it.modo = DIF === 'facil' ? 'icone' : it.modo0;
}
const cam = { x: 0, y: 0, z: 1, vx: 0, vy: 0, tw: null };
const J = { estado: 'menu', t: 0, achados: 0, tempoPen: 0, erros: 0, foco: 100, focoQuieto: 0, moedasGanhas: 0 };
const particulas = [], ondas = [], voos = [];
let dica = null, lupaPronta = 15, shake = 0, tAnim = 0, gVinheta = null, vinChave = '';
const LUPA_RECARGA = 45, LUPA_CUSTO = 15;

/* ---------- ladrilhos em várias resoluções ---------- */
const TS = 512, LODS = [.25, .5, 1, 2, 4, 8], tiles = new Map(), MAX_TILES = 110;
const lodAlvo = () => { const need = cam.z * DPR; for (const l of LODS) if (l >= need * .8) return l; return LODS[LODS.length - 1]; };
function criarTile(l, tx, ty) {
  const c = document.createElement('canvas'); c.width = c.height = TS; const k = c.getContext('2d'), tw = TS / l, x0 = tx * tw, y0 = ty * tw;
  k.setTransform(l, 0, 0, l, -x0 * l, -y0 * l);
  k.save(); cenAtual.fundo(k, x0, y0, x0 + tw, y0 + tw); k.restore();
  for (const p of props) if (p.x1 > x0 && p.x0 < x0 + tw && p.y1 > y0 && p.y0 < y0 + tw) { k.save(); p.fn(k); k.restore(); }
  if (cenAtual.pos) { k.save(); cenAtual.pos(k, x0, y0, x0 + tw, y0 + tw); k.restore(); }
  return { c, last: quadro, l };
}
function pegarTile(l, tx, ty, criar) {
  const key = l + ':' + tx + ':' + ty; let t = tiles.get(key);
  if (!t && criar) { t = criarTile(l, tx, ty); tiles.set(key, t); }
  if (t) t.last = quadro; return t;
}
function desenharTile(t, l, tx, ty) { const tw = TS / l, e = 1 / (cam.z * DPR); g.drawImage(t.c, tx * tw, ty * tw, tw + e, tw + e); }
function desenharFallback(l, tx, ty) {
  const tw = TS / l, rx = tx * tw, ry = ty * tw;
  for (let i = LODS.indexOf(l) - 1; i >= 0; i--) { const l2 = LODS[i], tw2 = TS / l2, tx2 = Math.floor(rx / tw2), ty2 = Math.floor(ry / tw2), t2 = tiles.get(l2 + ':' + tx2 + ':' + ty2);
    if (t2) { g.drawImage(t2.c, (rx - tx2 * tw2) * l2, (ry - ty2 * tw2) * l2, tw * l2, tw * l2, rx, ry, tw + 1 / (cam.z * DPR), tw + 1 / (cam.z * DPR)); return true; } }
  return false;
}
function pintarMundo(x0, y0, x1, y1, orcamento) {
  const l = lodAlvo(), tw = TS / l, nx = Math.ceil(W / tw), ny = Math.ceil(H / tw);
  const i0 = clamp(Math.floor(x0 / tw), 0, nx - 1), i1 = clamp(Math.floor(x1 / tw), 0, nx - 1), j0 = clamp(Math.floor(y0 / tw), 0, ny - 1), j1 = clamp(Math.floor(y1 / tw), 0, ny - 1), falta = [];
  for (let ty = j0; ty <= j1; ty++) for (let tx = i0; tx <= i1; tx++) { const t = pegarTile(l, tx, ty, false); if (t) desenharTile(t, l, tx, ty); else { falta.push([tx, ty]); desenharFallback(l, tx, ty); } }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; falta.sort((a, b) => Math.hypot((a[0] + .5) * tw - cx, (a[1] + .5) * tw - cy) - Math.hypot((b[0] + .5) * tw - cx, (b[1] + .5) * tw - cy));
  const t0 = performance.now(); let feitos = 0;
  for (const [tx, ty] of falta) { const t = pegarTile(l, tx, ty, true); desenharTile(t, l, tx, ty); feitos++; if (performance.now() - t0 > orcamento) break; }
  return falta.length - feitos;
}
function limparTiles() { tiles.clear(); }
function podarTiles() {
  if (tiles.size <= MAX_TILES) return; const v = [...tiles.entries()].filter(([, t]) => t.l > .5 && t.last < quadro - 20).sort((a, b) => a[1].last - b[1].last);
  for (const [k] of v) { tiles.delete(k); if (tiles.size <= MAX_TILES * .8) break; }
}
function prepararBase() { for (const l of [.25, .5]) { const tw = TS / l; for (let ty = Math.floor(WY0 / tw); ty < Math.ceil(WY1 / tw); ty++) for (let tx = Math.floor(WX0 / tw); tx < Math.ceil(WX1 / tw); tx++) pegarTile(l, tx, ty, true); } }

/* ---------- carregar uma fase ---------- */
function carregar(id) {
  const c = CENARIOS[id]; cenAtual = c; W = c.W; H = c.H; props = []; limparTiles();
  TODOS = c.itens.map((x, i) => Object.assign({ s: 1, rot: 0, z: 5000, r: 34 }, x, { i, achado: false, popT: -1, modo0: x.modo })); ITENS = TODOS.slice();
  c.montar(); finalizarCenario(); $('titulo').firstChild.textContent = c.nome;
}
function finalizarCenario() {
  for (const it of TODOS) add(it.z, it.x - 140, it.y - 140, it.x + 140, it.y + 140, k => { k.translate(it.x, it.y); k.rotate(it.rot); k.scale(it.s, it.s); cenAtual.DES[it.id](k); });
  props.sort((a, b) => a.z - b.z);
}

/* ---------- câmera ---------- */
function redimensionar() { DPR = Math.min(window.devicePixelRatio || 1, 2.5); VW = innerWidth; VH = innerHeight; cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR); gVinheta = null; }
const zMin = () => Math.max(VW / (WX1 - WX0), VH / (WY1 - WY0), .01, (DIFS[DIF].ampl || 0) * Math.max(VW / W, VH / H));   // difícil: cena ampliada, mais chão para andar
const zMax = () => Math.max(5, zMin() * 3);
function prender() {
  cam.z = clamp(cam.z, zMin(), zMax()); const hw = VW / 2 / cam.z, hh = VH / 2 / cam.z;
  const ww = WX1 - WX0, wh = WY1 - WY0; cam.x = ww < 2 * hw ? (WX0 + WX1) / 2 : clamp(cam.x, WX0 + hw, WX1 - hw); const bi = 110 / cam.z; cam.y = wh - 2 * hh + bi < 0 ? (WY0 + WY1) / 2 : clamp(cam.y, WY0 + hh, WY1 - hh + bi);
}
const paraMundo = (sx, sy) => ({ x: cam.x + (sx - VW / 2) / cam.z, y: cam.y + (sy - VH / 2) / cam.z });
const paraTela = (wx, wy) => ({ x: (wx - cam.x) * cam.z + VW / 2, y: (wy - cam.y) * cam.z + VH / 2 });
function zoomEm(sx, sy, fator) { const w = paraMundo(sx, sy); cam.z = clamp(cam.z * fator, zMin(), zMax()); cam.x = w.x - (sx - VW / 2) / cam.z; cam.y = w.y - (sy - VH / 2) / cam.z; prender(); }
function focar(x, y, z, dur) { cam.tw = { x0: cam.x, y0: cam.y, z0: cam.z, x1: x, y1: y, z1: z || cam.z, t: 0, d: dur || 1 }; cam.vx = cam.vy = 0; }

/* ---------- gestos: arrastar (com inércia), pinça, roda, toque ---------- */
const ptr = new Map(); let gesto = { tap: true, t0: 0, x0: 0, y0: 0, arrasto: false, dist: 0, mx: 0, my: 0, lt: 0 };
cv.addEventListener('pointerdown', e => {
  if (e.button > 0) return; Som.iniciar(); cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); cam.tw = null; cam.vx = cam.vy = 0;
  if (ptr.size === 1) gesto = { tap: true, t0: performance.now(), x0: e.clientX, y0: e.clientY, arrasto: false, dist: 0, mx: e.clientX, my: e.clientY, lt: performance.now(), touch: e.pointerType !== 'mouse' };
  else { gesto.tap = false; const [a, b] = [...ptr.values()]; gesto.dist = Math.hypot(a.x - b.x, a.y - b.y); gesto.mx = (a.x + b.x) / 2; gesto.my = (a.y + b.y) / 2; }
});
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return; const px = p.x, py = p.y; p.x = e.clientX; p.y = e.clientY;
  if (ptr.size >= 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (gesto.dist > 0) zoomEm(mx, my, d / gesto.dist); cam.x -= (mx - gesto.mx) / cam.z; cam.y -= (my - gesto.my) / cam.z; prender(); gesto.dist = d; gesto.mx = mx; gesto.my = my; gesto.arrasto = true; return; }
  const dx = e.clientX - px, dy = e.clientY - py;
  if (!gesto.arrasto && Math.hypot(e.clientX - gesto.x0, e.clientY - gesto.y0) > (gesto.touch ? 12 : 6)) { gesto.arrasto = true; gesto.tap = false; cv.classList.add('arrasta'); }
  if (gesto.arrasto) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; prender(); const now = performance.now(), dt = Math.max(1, now - gesto.lt) / 1000; gesto.lt = now; cam.vx = lerp(cam.vx, -dx / cam.z / dt, .4); cam.vy = lerp(cam.vy, -dy / cam.z / dt, .4); }
});
function soltar(e) {
  if (!ptr.delete(e.pointerId)) return; cv.classList.remove('arrasta');
  if (ptr.size === 0) { if (gesto.tap && performance.now() - gesto.t0 < 650 && e.type === 'pointerup') { cam.vx = cam.vy = 0; toque(e.clientX, e.clientY); } else if (performance.now() - gesto.lt > 90) cam.vx = cam.vy = 0; }
  else if (ptr.size === 1) { gesto.tap = false; gesto.arrasto = true; gesto.lt = performance.now(); cam.vx = cam.vy = 0; }
}
cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
cv.addEventListener('wheel', e => { e.preventDefault(); Som.iniciar(); cam.tw = null; zoomEm(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
$('zmais').onclick = () => { cam.tw = null; zoomEm(VW / 2, VH / 2, 1.5); };
$('zmenos').onclick = () => { cam.tw = null; zoomEm(VW / 2, VH / 2, 1 / 1.5); };
addEventListener('keydown', e => { if (e.key === '+' || e.key === '=') $('zmais').click(); if (e.key === '-') $('zmenos').click(); });

/* ---------- jogo: toque, achar, errar ---------- */
function toque(sx, sy) {
  if (J.estado !== 'jogo') return;
  const w = paraMundo(sx, sy); let m = null, md = 1e9;
  for (const it of ITENS) { if (it.achado || it.popT >= 0) continue; const r = Math.max(it.r, 24 / cam.z), d = Math.hypot(w.x - it.x, w.y - it.y); if (d < r && d < md) { md = d; m = it; } }
  if (m) return achar(m); errou(w.x, w.y);
}
function errou(x, y) {
  ondas.push({ x, y, t: 0 }); Som.errou(); J.erros++; J.foco -= 14; J.focoQuieto = 0;
  if (J.foco <= 0) { J.tempoPen += 10; shake = 16; J.foco = 55; $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); msg('Calma, detetive. Toques a esmo custam <b>+10 s</b>', 1600); if (navigator.vibrate) navigator.vibrate(80); }
}
function achar(it) { it.popT = 0; J.achados++; Som.achou(J.achados - 1); burst(it.x, it.y, 22); J.moedasGanhas += 10; Save.d.moedas += 10; Save.gravar(); hud(); }
function burst(x, y, n) { const cs = ['#d4a95a', '#efe3cc', '#e0573f', '#6fbf73', '#ffe9a8']; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 90 + Math.random() * 260; particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, l: 0, d: .7 + Math.random() * .6, c: cs[i % cs.length], s: 3 + Math.random() * 5, r: Math.random() * TAU }); } }

/* ---------- lupa sonar ---------- */
function usarLupa() {
  Som.iniciar(); if (J.estado !== 'jogo') return;
  if (lupaPronta > 0) { if (Save.d.moedas >= LUPA_CUSTO) { Save.d.moedas -= LUPA_CUSTO; Save.gravar(); hud(); } else { msg(`Lupa recarregando… ${Math.ceil(lupaPronta)} s <br><small>(ou ${LUPA_CUSTO} moedas)</small>`); Som.tique(); return; } }
  const cand = ITENS.filter(i => !i.achado); if (!cand.length) return; const it = cand[Math.floor(Math.random() * cand.length)];
  dica = { x: it.x + (Math.random() - .5) * 260, y: it.y + (Math.random() - .5) * 200, t: 0 }; lupaPronta = LUPA_RECARGA; Som.radar();
}
$('lupa').onclick = usarLupa;

/* ---------- interface ---------- */
function msg(h, ms) { const m = $('msg'); m.innerHTML = h; m.classList.add('on'); clearTimeout(msg.t); msg.t = setTimeout(() => m.classList.remove('on'), ms || 1800); }
function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function hud() { $('cont').textContent = J.achados + '/' + ITENS.length; $('moedas').textContent = '🪙 ' + Save.d.moedas; }
const chips = {};
function pintarChip(it, revelado) {
  const d = chips[it.id], c = d.querySelector('canvas'); if (!c) return;
  const s = 44 * DPR; c.width = s; c.height = s; const k = c.getContext('2d'); k.setTransform(DPR, 0, 0, DPR, 0, 0); k.clearRect(0, 0, 44, 44);
  k.save(); k.translate(22, 22); const e = .62 * (it.chip || 1); k.scale(e, e); cenAtual.DES[it.id](k); k.restore();
  if (it.modo === 'silhueta' && !revelado) { k.globalCompositeOperation = 'source-in'; k.fillStyle = '#6a5a48'; k.fillRect(0, 0, 44, 44); k.globalCompositeOperation = 'source-over'; }
}
function montarBarra() {
  const b = $('barra'); b.innerHTML = ''; for (const k of Object.keys(chips)) delete chips[k];
  const ordem = [...ITENS].sort((a, c) => (a.x + a.y * .37) - (c.x + c.y * .37));
  for (const it of ordem) {
    const d = document.createElement('div'); d.className = 'chip' + (it.modo === 'nome' ? ' texto' : ''); chips[it.id] = d;
    d.innerHTML = it.modo === 'nome' ? '<span>' + it.nome + '</span>' : '<canvas></canvas><span>' + (it.modo === 'icone' ? it.nome : 'Quem é?') + '</span>';
    d.onclick = () => { Som.tique(); msg(it.achado ? it.nome + ' ✓' : 'Procure: ' + (it.modo === 'silhueta' ? 'a forma escura da cartela' : it.nome), 2200); };
    b.appendChild(d); if (it.modo !== 'nome') pintarChip(it, false);
  }
}
function chipOk(it) { const d = chips[it.id]; d.classList.add('ok', 'brilha'); const sp = d.querySelector('span'); if (sp) sp.textContent = it.nome; if (it.modo !== 'nome') pintarChip(it, true); setTimeout(() => d.classList.remove('brilha'), 800); const b = $('barra'); b.appendChild(d); b.scrollTo({ left: 0, behavior: 'smooth' }); }   // achado vai para o fim da fila
$('bsom').onclick = () => { Som.iniciar(); Som.setMudo(!Som.mudo); Save.d.mudo = Som.mudo; Save.gravar(); $('bsom').textContent = Som.mudo ? '🔇' : '🔊'; };

const ordemFases = () => Object.values(CENARIOS).sort((a, b) => (a.ordem || 0) - (b.ordem || 0)).map(c => c.id);
const chaveF = (id, d) => d === 'dificil' ? id : id + ':' + d;     // o "difícil" guarda no nome antigo (preserva estrelas já ganhas)
function listaFases() {
  const L = $('lista'); L.innerHTML = '';
  const bd = document.createElement('div'); bd.className = 'difs';
  Object.keys(DIFS).forEach(k => { const d = DIFS[k], b = document.createElement('button'); b.className = 'dif' + (Save.d.dif === k ? ' on' : ''); b.innerHTML = `<i>${d.emoji}</i><b>${d.nome}</b>`;
    b.onclick = () => { Som.tique(); Save.d.dif = k; Save.gravar(); listaFases(); }; bd.appendChild(b); });
  L.appendChild(bd); const ds = document.createElement('p'); ds.className = 'difdesc'; ds.textContent = DIFS[Save.d.dif].dica; L.appendChild(ds);
  ordemFases().forEach(id => { const c = CENARIOS[id], f = Save.d.fases[chaveF(id, Save.d.dif)], est = f ? f.estrelas : 0, b = document.createElement('button');
    b.className = 'fase'; b.innerHTML = `<i>${c.icone}</i><span><b>${c.nome}</b><small>${c.desc}</small></span><em>${'★'.repeat(est)}${'☆'.repeat(3 - est)}</em>`;
    b.onclick = () => { Som.iniciar(); novoJogo(id); }; L.appendChild(b); });
}
function novoJogo(id) {
  $('carregando').hidden = false; $('inicio').hidden = true; $('fim').hidden = true;
  setTimeout(() => {
    if (id && (!cenAtual || cenAtual.id !== id || !props.length)) carregar(id); else if (!cenAtual) carregar(ordemFases()[0]);
    TODOS.forEach(i => { i.achado = false; i.popT = -1; }); aplicarDif(Save.d.dif); limparTiles(); prepararBase();
    Object.assign(J, { estado: 'jogo', t: 0, achados: 0, tempoPen: 0, erros: 0, foco: 100, moedasGanhas: 0 });
    particulas.length = ondas.length = voos.length = 0; dica = null; lupaPronta = 15;
    montarBarra(); cam.z = zMin() * (DIF === 'medio' ? 1.35 : 1.05); cam.x = (WX0 + WX1) / 2; cam.y = (WY0 + WY1) / 2; cam.tw = null; prender(); hud(); $('carregando').hidden = true;
  }, 30);
}
$('denovo').onclick = () => { Som.iniciar(); novoJogo(cenAtual.id); };
$('proxima').onclick = () => { Som.iniciar(); const o = ordemFases(); novoJogo(o[(o.indexOf(cenAtual.id) + 1) % o.length]); };
$('bfases').onclick = () => { Som.tique(); $('fim').hidden = true; listaFases(); $('inicio').hidden = false; };
$('vfases').onclick = () => { $('fim').hidden = true; listaFases(); $('inicio').hidden = false; };

function terminar() {
  J.estado = 'fim'; Som.fanfarra(); const seg = J.t + J.tempoPen, pf = DIFS[DIF].par, par = (cenAtual.par || [480, 840]).map(v => v * pf), est = seg <= par[0] ? 3 : seg <= par[1] ? 2 : 1, bonus = est * 20;
  Save.d.moedas += bonus; J.moedasGanhas += bonus; const ck = chaveF(cenAtual.id, DIF), f = Save.d.fases[ck] || (Save.d.fases[ck] = { estrelas: 0, melhor: null });
  f.estrelas = Math.max(f.estrelas, est); f.melhor = f.melhor == null ? seg : Math.min(f.melhor, seg); Save.gravar();
  for (let i = 0; i < 4; i++) setTimeout(() => { const w = paraMundo(VW * (.2 + Math.random() * .6), VH * (.2 + Math.random() * .4)); burst(w.x, w.y, 26); }, i * 250);
  $('fimEstrelas').innerHTML = [0, 1, 2].map(i => `<span class="${i < est ? '' : 'vz'}">★</span>`).join('');
  $('fT').textContent = fmt(J.t) + (J.tempoPen ? ' + ' + J.tempoPen + ' s' : ''); $('fE').textContent = J.erros; $('fM').textContent = '🪙 ' + J.moedasGanhas; $('fTitulo').textContent = cenAtual.nome + ' — ' + DIFS[DIF].nome; hud();
  setTimeout(() => { $('fim').hidden = false; }, 1800);
}

/* ---------- laço principal ---------- */
function atualizar(dt) {
  tAnim += dt;
  if (J.estado === 'jogo') {
    J.t += dt; if (lupaPronta > 0) lupaPronta = Math.max(0, lupaPronta - dt);
    J.focoQuieto += dt; if (J.focoQuieto > 1.2) J.foco = Math.min(100, J.foco + 8 * dt);
    $('tempo').textContent = fmt(J.t + J.tempoPen) + (J.tempoPen ? ' ⚠' : '');
    const fo = $('foco'); fo.firstElementChild.style.width = Math.max(0, J.foco) + '%'; fo.className = J.foco < 25 ? 'critico' : J.foco < 50 ? 'baixo' : '';
    const l = $('lupa'); l.style.setProperty('--p', 1 - lupaPronta / LUPA_RECARGA); l.classList.toggle('pronta', lupaPronta <= 0); $('lupaTxt').textContent = lupaPronta > 0 ? Math.ceil(lupaPronta) + 's' : 'GRÁTIS';
  }
  for (const it of ITENS) if (it.popT >= 0) { it.popT += dt; if (it.popT >= .5) { const p = paraTela(it.x, it.y), chip = chips[it.id]; $('barra').scrollTo({ left: 0, behavior: 'smooth' }); voos.push({ it, sx: p.x, sy: p.y, t: 0 }); it.popT = -1; it.achado = true; } }
  for (let i = voos.length - 1; i >= 0; i--) { const v = voos[i]; v.t += dt; if (v.t >= .9) { voos.splice(i, 1); chipOk(v.it); Som.tique(); if (ITENS.every(x => x.achado) && J.estado === 'jogo') terminar(); } }
  for (let i = particulas.length - 1; i >= 0; i--) { const p = particulas[i]; p.l += dt; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 8; if (p.l > p.d) particulas.splice(i, 1); }
  for (let i = ondas.length - 1; i >= 0; i--) { ondas[i].t += dt; if (ondas[i].t > .6) ondas.splice(i, 1); }
  if (dica) { dica.t += dt; if (dica.t > 8) dica = null; }
  shake = Math.max(0, shake - 40 * dt);
  if (cam.tw) { const w = cam.tw; w.t += dt / w.d; const u = clamp(w.t, 0, 1), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; cam.x = lerp(w.x0, w.x1, e); cam.y = lerp(w.y0, w.y1, e); cam.z = lerp(w.z0, w.z1, e); prender(); if (u >= 1) cam.tw = null; }
  else if (ptr.size === 0 && (Math.abs(cam.vx) > 6 || Math.abs(cam.vy) > 6)) { cam.x += cam.vx * dt; cam.y += cam.vy * dt; const k = Math.exp(-dt * 4.2); cam.vx *= k; cam.vy *= k; const px = cam.x, py = cam.y; prender(); if (px !== cam.x) cam.vx = 0; if (py !== cam.y) cam.vy = 0; }
  else prender();
}
let faltando = 0;
function desenhar() {
  quadro++; if (!cenAtual) return;
  const s = DPR * cam.z, sh = shake ? (Math.random() - .5) * shake : 0, sv = shake ? (Math.random() - .5) * shake : 0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = cenAtual.corFundo || '#0e0b09'; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(s, 0, 0, s, DPR * (VW / 2 - cam.x * cam.z + sh), DPR * (VH / 2 - cam.y * cam.z + sv));
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const x0 = cam.x - VW / 2 / cam.z, x1 = cam.x + VW / 2 / cam.z, y0 = cam.y - VH / 2 / cam.z, y1 = cam.y + VH / 2 / cam.z;
  faltando = pintarMundo(x0, y0, x1, y1, J.estado === 'jogo' ? 9 : 40); podarTiles();
  if (cenAtual.dinamico) { g.save(); cenAtual.dinamico(g, tAnim, x0, y0, x1, y1); g.restore(); }
  // marcas dos objetos achados
  for (const it of ITENS) if (it.achado || it.popT >= 0) {
    const u = it.popT >= 0 ? clamp(it.popT / .5, 0, 1) : 1, r = it.r * (1 + (1 - u) * .8);
    g.strokeStyle = it.popT >= 0 ? `rgba(255,233,168,${1 - u * .3})` : 'rgba(111,191,115,.85)'; g.lineWidth = 3 / cam.z * (cam.z < .6 ? 1.6 : 1); g.beginPath(); g.arc(it.x, it.y, r, 0, TAU); g.stroke();
    if (it.popT >= 0) { g.fillStyle = `rgba(255,233,168,${.35 * (1 - u)})`; g.beginPath(); g.arc(it.x, it.y, r * 1.5, 0, TAU); g.fill(); }
  }
  if (dica) { const fade = clamp((8 - dica.t) / 1.2, 0, 1); for (let k = 0; k < 3; k++) { const u = (dica.t * .55 + k / 3) % 1, r = 40 + u * 330; g.strokeStyle = `rgba(212,169,90,${(1 - u) * .9 * fade})`; g.lineWidth = (8 * (1 - u) + 2) / Math.max(cam.z, .35); g.beginPath(); g.arc(dica.x, dica.y, r, 0, TAU); g.stroke(); } g.fillStyle = `rgba(212,169,90,${.07 * fade})`; g.beginPath(); g.arc(dica.x, dica.y, 330, 0, TAU); g.fill(); }
  for (const o of ondas) { const u = o.t / .6, a = 1 - u, rr = 14 / cam.z; g.strokeStyle = `rgba(224,87,63,${a})`; g.lineWidth = 3 / cam.z; g.beginPath(); g.arc(o.x, o.y, rr + u * 46 / cam.z, 0, TAU); g.stroke(); line(g, o.x - rr * .6, o.y - rr * .6, o.x + rr * .6, o.y + rr * .6, `rgba(224,87,63,${a})`, 4 / cam.z); line(g, o.x + rr * .6, o.y - rr * .6, o.x - rr * .6, o.y + rr * .6, `rgba(224,87,63,${a})`, 4 / cam.z); }
  for (const p of particulas) { g.save(); g.globalAlpha = Math.max(0, 1 - p.l / p.d); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; const q = p.s / Math.max(cam.z, .4); g.fillRect(-q / 2, -q / 4, q, q / 2); g.restore(); }
  // camada em coordenadas de tela
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  const vin = cenAtual.vinheta == null ? .4 : cenAtual.vinheta, ch = VW + 'x' + VH + ':' + vin;
  if (vin > 0) { if (vinChave !== ch || !gVinheta) { vinChave = ch; gVinheta = g.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * .3, VW / 2, VH / 2, Math.hypot(VW, VH) / 2); gVinheta.addColorStop(0, 'rgba(0,0,0,0)'); gVinheta.addColorStop(1, `rgba(0,0,0,${vin})`); } g.fillStyle = gVinheta; g.fillRect(0, 0, VW, VH); }
  for (const v of voos) {
    const rc = chips[v.it.id].getBoundingClientRect(), tx = rc.left + rc.width / 2, ty = rc.top + 26, u = clamp(v.t / .9, 0, 1), e = u * u * (3 - 2 * u);
    const x = lerp(v.sx, tx, e), y = lerp(v.sy, ty, e) - Math.sin(u * Math.PI) * 130, esc = Math.max(lerp(1.5, .5, e) * v.it.s * Math.max(cam.z, .5) * .8, .3);
    g.save(); g.translate(x, y); g.rotate(u * 6.28); g.scale(esc, esc); g.shadowColor = '#ffe9a8'; g.shadowBlur = 22; cenAtual.DES[v.it.id](g); g.restore();
  }
  if (dica) { const p = paraTela(dica.x, dica.y), m = 56; if (p.x < m || p.x > VW - m || p.y < 70 || p.y > VH - 110) {
    const cx = VW / 2, cy = VH / 2 - 20, a = Math.atan2(p.y - cy, p.x - cx), k = Math.min((VW / 2 - m) / Math.abs(Math.cos(a) || .001), (VH / 2 - 120) / Math.abs(Math.sin(a) || .001)), ax = cx + Math.cos(a) * k, ay = cy + Math.sin(a) * k, pul = 1 + Math.sin(tAnim * 8) * .1;
    g.save(); g.translate(ax, ay); g.scale(pul, pul); g.fillStyle = 'rgba(30,23,18,.92)'; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill(); g.strokeStyle = '#d4a95a'; g.lineWidth = 3; g.stroke(); g.rotate(a); poly(g, [[16, 0], [-9, -12], [-4, 0], [-9, 12]], '#d4a95a'); g.restore(); } }
}
let ult = performance.now();
function laco(now) { requestAnimationFrame(laco); const dt = Math.min(.05, (now - ult) / 1000); ult = now; atualizar(dt); desenhar(); }

/* ---------- partida ---------- */
redimensionar(); addEventListener('resize', () => { redimensionar(); prender(); });
Som.setMudo(!!Save.d.mudo); $('bsom').textContent = Som.mudo ? '🔇' : '🔊';
{ const o = ordemFases(); if (o.length) { carregar(o[0]); aplicarDif(Save.d.dif); prepararBase(); montarBarra(); hud(); cam.z = zMin() * 1.35; cam.x = (WX0 + WX1) / 2; cam.y = (WY0 + WY1) / 2; prender(); } }
listaFases();
document.addEventListener('visibilitychange', () => { ult = performance.now(); });
requestAnimationFrame(laco);
window.__acheme = { J, DIFS, get DIF() { return DIF; }, get TODOS() { return TODOS; }, aplicarDif, get ITENS() { return ITENS; }, cam, CENARIOS, paraTela, paraMundo, focar, toque, achar, usarLupa, novoJogo, carregar, listaFases,
  get pendentes() { return faltando; }, get cenAtual() { return cenAtual; }, prender, zMin,
  passo(s) { for (let i = 0; i < s * 20; i++) atualizar(.05); desenhar(); },
  esconderHud(v) { for (const id of ['hud', 'foco', 'zoom', 'barra', 'lupa', 'msg']) $(id).style.display = v ? 'none' : ''; } };
