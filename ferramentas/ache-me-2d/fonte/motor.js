/* ACHE-ME — cada cenário é uma foto (ou um desenho a traço) de 3200x1920 em cenas/<id>.webp, feita no estúdio
   (projeto AcheMe-Estudio). cenas/dados.js diz onde está cada objeto, com o contorno exato para o toque.
   A foto é baixada na primeira vez e fica guardada no aparelho (cache "acheme-cenas-1"). */
const TAU = Math.PI * 2, $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const CENAS = window.ACHEME_CENAS || [], W = 4000, H = 2400, CACHE = 'acheme-cenas-1';
const Save = { k: 'acheme2d.v2', d: { moedas: 0, mudo: false, dif: 'medio', casos: {}, filtro: 'todos' },
  ler() { try { Object.assign(this.d, JSON.parse(localStorage.getItem(this.k) || '{}')); } catch (e) {} if (!this.d.casos) this.d.casos = {}; },
  gravar() { try { localStorage.setItem(this.k, JSON.stringify(this.d)); } catch (e) {} } };
Save.ler();
const DIFS = {
  facil: { nome: 'Fácil', fw: .55, n: 8, par: [100, 200], desc: '8 objetos, todos com figura.' },
  medio: { nome: 'Médio', fw: .8, n: 14, par: [240, 450], desc: '14 objetos, alguns só pela silhueta ou pelo nome.' },
  dificil: { nome: 'Difícil', fw: 1, n: 20, par: [420, 780], desc: '20 objetos espalhados pela cena toda.' } };
/* cenas de achar vários iguais: quantos de cada grupo valem em cada dificuldade */
const META = { sapos: { facil: 8, medio: 14, dificil: 20 }, mundo: { facil: 2, medio: 3, dificil: 5 } };
const DESC = { sapos: { facil: 'Ache 8 dos 20 sapos.', medio: 'Ache 14 dos 20 sapos.', dificil: 'Ache os 20 sapos.' }, mundo: { facil: '6 tipos, 2 de cada.', medio: '6 tipos, 3 de cada.', dificil: '6 tipos, 5 de cada: ache todos.' } };
const FILTROS = [['todos', 'Todos'], ['sapos', 'Sapos'], ['mundo', 'Pelo mundo'], ['riscos', 'Revista'], ['chao', 'De cima'], ['mesa', 'Mesas'], ['estante', 'Estantes'], ['quarto', 'Cômodos'], ['natureza', 'Ao ar livre']];

/* ---------- fotos: guardadas no aparelho depois da primeira vez ---------- */
/* cena redesenhada ganha nome de arquivo novo (v), para o aparelho não misturar com a foto antiga guardada */
const NOVA = Object.fromEntries(CENAS.filter(c => c.v).map(c => [c.id, '_' + c.v])), url = (id, s) => `cenas/${id}${NOVA[id] || ''}${s || ''}.webp`;
async function arquivo(u) {
  let c = null; try { c = await caches.open(CACHE); const r = await c.match(u); if (r) return r.blob(); } catch (e) {}
  const r = await fetch(u); if (!r.ok || !/image/.test(r.headers.get('content-type') || '')) throw new Error('sem foto');
  if (c) try { await c.put(u, r.clone()); } catch (e) {}
  return r.blob();
}
function imagem(blob) { return new Promise((ok, ruim) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 4000); }); i.onerror = ruim; i.src = u; }); }

const cv = $('c'), g = cv.getContext('2d');
let DPR = 1, VW = 0, VH = 0, ITENS = [], cena = null, foto = null, icones = null, DIF = 'medio', pedido = 0; let cores = null, GR = null;
const X0 = 0, Y0 = 0, X1 = W, Y1 = H;
const cam = { x: 0, y: 0, z: 1, vx: 0, vy: 0, tw: null };
const J = { estado: 'menu', t: 0, achados: 0, pen: 0, erros: 0, foco: 100, quieto: 0, ganhas: 0 };
const particulas = [], ondas = [], voos = [];
let dica = null, lupaPronta = 15, shake = 0, tAnim = 0;
const LUPA_RECARGA = 45, LUPA_CUSTO = 15;

/* região da dificuldade: de onde saem os objetos pedidos (a cena aparece sempre inteira) */
function escolherJanela(its, dif) {
  const d = DIFS[dif], ww = W * d.fw, wh = H * d.fw; if (d.fw >= 1) return { x: 0, y: 0, ww, wh, itens: its.slice(0, d.n) };
  let m = null;
  for (let y = 0; y <= H - wh + 1; y += 80) for (let x = 0; x <= W - ww + 1; x += 80) {
    const dentro = its.filter(i => i.bx > x + 20 && i.bx + i.bw < x + ww - 20 && i.by > y + 20 && i.by + i.bh < y + wh - 20), p = Math.min(dentro.length, d.n) * 1e4 - Math.hypot(x + ww / 2 - W / 2, y + wh / 2 - H / 2);
    if (!m || p > m.p) m = { p, x, y, ww, wh, itens: dentro };
  }
  m.itens = m.itens.slice(0, d.n); return m;
}
/* contorno do objeto: grade de 1 bit; toque vale dentro dele ou bem perto */
function abrirMascara(m) { const n = m.b.length / 2, b = new Uint8Array(n * 8); for (let i = 0; i < n; i++) { const v = parseInt(m.b.substr(i * 2, 2), 16); for (let k = 0; k < 8; k++) b[i * 8 + k] = v >> (7 - k) & 1; } m.bits = b; m.h = Math.floor(n * 8 / m.w); }
function distancia(it, x, y, max) {
  const m = it.m, cx = (x - m.x) / m.p, cy = (y - m.y) / m.p, r = Math.ceil(max / m.p); let d = 1e9;
  for (let j = Math.max(0, Math.floor(cy) - r); j <= Math.min(m.h - 1, Math.floor(cy) + r); j++) for (let i = Math.max(0, Math.floor(cx) - r); i <= Math.min(m.w - 1, Math.floor(cx) + r); i++) if (m.bits[j * m.w + i]) d = Math.min(d, Math.hypot(Math.max(0, Math.abs(i + .5 - cx) - .5), Math.max(0, Math.abs(j + .5 - cy) - .5)) * m.p);
  return d <= max ? d : 1e9;
}
/* o pedaço da cena com o achado colorido (sapo verde, objeto da revista pintado) */
function pintado(it, a) { const S = cores.width / 6, w = it.bw, h = Math.ceil(it.m.b.length * 4 / it.m.w) * it.m.p, e = .8, k = Math.min(1, S / (w * e), S / (h * e)), cw = w * e * k, ch = h * e * k; g.globalAlpha = a; g.drawImage(cores, it.n0 % 6 * S, Math.floor(it.n0 / 6) * S, cw, ch, it.bx, it.by, w, h); g.globalAlpha = 1; }

/* ---------- câmera ---------- */
function redimensionar() { DPR = Math.min(window.devicePixelRatio || 1, 2.5); VW = innerWidth; VH = innerHeight; cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR); medirArea(); }
/* área livre da tela, entre os botões: é nela que a cena inteira aparece ao abrir */
const area = { l: 0, t: 60, r: 0, b: 0 }, deitado = matchMedia('(max-height:480px) and (orientation:landscape)');
function medirArea() {
  if ($('jogoUI').hidden) return; const b = $('barra').getBoundingClientRect(); area.t = $('hud').getBoundingClientRect().bottom + 12;
  if (deitado.matches) { area.l = b.right; area.r = $('lupa').getBoundingClientRect().left - 8; area.b = VH - 8; } else { area.l = 0; area.r = VW; area.b = b.top; }
}
const zMin = () => Math.max(.02, Math.min((area.r - area.l) / (X1 - X0), (area.b - area.t) / (Y1 - Y0))), zMax = () => Math.max(2.2, zMin() * 2.5);
function eixo(v, a, b, p, q, meio) { const lo = a - (p - meio) / cam.z, hi = b - (q - meio) / cam.z; return lo > hi ? (lo + hi) / 2 : clamp(v, lo, hi); }   // se cabe na área livre, centraliza
function prender() {
  cam.z = clamp(cam.z, zMin(), zMax());
  cam.x = eixo(cam.x, X0, X1, area.l, area.r, VW / 2); cam.y = eixo(cam.y, Y0, Y1, area.t, area.b, VH / 2);
}
const paraMundo = (x, y) => ({ x: cam.x + (x - VW / 2) / cam.z, y: cam.y + (y - VH / 2) / cam.z }), paraTela = (x, y) => ({ x: (x - cam.x) * cam.z + VW / 2, y: (y - cam.y) * cam.z + VH / 2 });
function zoomEm(sx, sy, f) { const w = paraMundo(sx, sy); cam.z = clamp(cam.z * f, zMin(), zMax()); cam.x = w.x - (sx - VW / 2) / cam.z; cam.y = w.y - (sy - VH / 2) / cam.z; prender(); }

/* ---------- gestos: arrastar com inércia, pinça, roda, toque ---------- */
const ptr = new Map(); let gesto = {};
cv.addEventListener('pointerdown', e => {
  if (e.button > 0) return; Som.iniciar(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); cam.tw = null; cam.vx = cam.vy = 0;
  if (ptr.size === 1) gesto = { tap: true, t0: e.timeStamp, x0: e.clientX, y0: e.clientY, arrasto: false, lt: e.timeStamp, touch: e.pointerType !== 'mouse' };
  else { gesto.tap = false; const [a, b] = [...ptr.values()]; gesto.dist = Math.hypot(a.x - b.x, a.y - b.y); gesto.mx = (a.x + b.x) / 2; gesto.my = (a.y + b.y) / 2; }
});
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return; const px = p.x, py = p.y; p.x = e.clientX; p.y = e.clientY;
  if (ptr.size >= 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (gesto.dist > 0) zoomEm(mx, my, d / gesto.dist); cam.x -= (mx - gesto.mx) / cam.z; cam.y -= (my - gesto.my) / cam.z; prender(); gesto.dist = d; gesto.mx = mx; gesto.my = my; gesto.arrasto = true; return; }
  if (!gesto.arrasto && Math.hypot(e.clientX - gesto.x0, e.clientY - gesto.y0) > (gesto.touch ? 12 : 6)) { gesto.arrasto = true; gesto.tap = false; cv.classList.add('arrasta'); }
  if (gesto.arrasto) { const dx = e.clientX - px, dy = e.clientY - py; cam.x -= dx / cam.z; cam.y -= dy / cam.z; prender(); const n = e.timeStamp, dt = Math.max(1, n - gesto.lt) / 1000; gesto.lt = n; cam.vx = lerp(cam.vx, -dx / cam.z / dt, .4); cam.vy = lerp(cam.vy, -dy / cam.z / dt, .4); }
});
function soltar(e) {
  if (!ptr.delete(e.pointerId)) return; cv.classList.remove('arrasta');
  if (!ptr.size) { if (gesto.tap && e.timeStamp - gesto.t0 < 650 && e.type === 'pointerup') { cam.vx = cam.vy = 0; toque(e.clientX, e.clientY); } else if (e.timeStamp - gesto.lt > 90) cam.vx = cam.vy = 0; }
  else { gesto.tap = false; gesto.arrasto = true; gesto.lt = e.timeStamp; cam.vx = cam.vy = 0; }
}
cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
cv.addEventListener('wheel', e => { e.preventDefault(); cam.tw = null; zoomEm(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016))); }, { passive: false });
const zoomBotao = f => { cam.tw = null; cam.vx = cam.vy = 0; zoomEm((area.l + area.r) / 2, (area.t + area.b) / 2, f); }; $('zmais').onclick = () => zoomBotao(1.8); $('zmenos').onclick = () => zoomBotao(1 / 1.8);
addEventListener('keydown', e => { if (J.estado !== 'jogo') return; const p = 90 / cam.z; if (e.key === '+' || e.key === '=') $('zmais').click(); else if (e.key === '-') $('zmenos').click(); else if (e.key === 'ArrowLeft') cam.x -= p; else if (e.key === 'ArrowRight') cam.x += p; else if (e.key === 'ArrowUp') cam.y -= p; else if (e.key === 'ArrowDown') cam.y += p; prender(); });

/* ---------- jogo ---------- */
function toque(sx, sy) {
  if (J.estado !== 'jogo') return; const w = paraMundo(sx, sy), folga = Math.max(10, 13 / cam.z); let m = null, md = 1e9;
  for (const it of ITENS) { if (it.achado || it.popT >= 0) continue; const d = distancia(it, w.x, w.y, folga); if (d < md) { md = d; m = it; } }
  if (m && GR && GR[m.gr].n >= GR[m.gr].meta) msg(GR[m.gr].nome + ': você já achou o que faltava'); else if (m) achar(m); else errou(w.x, w.y);
}
function errou(x, y) {
  ondas.push({ x, y, t: 0 }); Som.errou(); J.erros++; J.foco -= 14; J.quieto = 0;
  if (J.foco <= 0) { J.pen += 10; shake = 12; J.foco = 55; const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); msg('Calma! Tocar sem mirar custa 10 segundos.', 1800); if (navigator.vibrate) navigator.vibrate(80); }
}
function achar(it) { it.popT = 0; if (GR) GR[it.gr].n++; J.achados++; Som.achou(J.achados - 1); if (navigator.vibrate) navigator.vibrate(15); burst(it.x, it.y, 18); J.ganhas += 10; Save.d.moedas += 10; Save.gravar(); hud(); }
function burst(x, y, n) { const e = Math.max(1, .5 / cam.z), cs = ['#f4b63f', '#fff', '#5fc27e', '#ffd98a']; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (90 + Math.random() * 260) * e; particulas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * e, e, l: 0, d: .6 + Math.random() * .5, c: cs[i % 4], s: 3 + Math.random() * 5, r: Math.random() * TAU }); } }
$('lupa').onclick = () => {
  Som.iniciar(); if (J.estado !== 'jogo') return;
  if (lupaPronta > 0) { if (Save.d.moedas >= LUPA_CUSTO) { Save.d.moedas -= LUPA_CUSTO; Save.gravar(); msg(`Lupa antecipada por ${LUPA_CUSTO} moedas`, 1200); } else { msg(`A lupa volta em ${Math.ceil(lupaPronta)} s`); Som.tique(); return; } }
  const c = ITENS.filter(i => !i.achado && i.popT < 0 && !(GR && GR[i.gr].n >= GR[i.gr].meta)); if (!c.length) return; const it = c[Math.floor(Math.random() * c.length)];
  dica = { x: it.x + (Math.random() - .5) * 220, y: it.y + (Math.random() - .5) * 180, t: 0 }; lupaPronta = LUPA_RECARGA; Som.radar();
};

/* ---------- interface ---------- */
function msg(h, ms) { const m = $('msg'); m.textContent = h; m.classList.add('on'); clearTimeout(msg.t); msg.t = setTimeout(() => m.classList.remove('on'), ms || 1800); }
const fmt = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function hud() { $('cont').textContent = J.achados + '/' + J.total; }
const chips = {}, chipDe = it => chips[GR ? 'g' + it.gr : it.id];
function icone(k, it, t) { const s = icones.width / 6; k.drawImage(icones, it.q % 6 * s, Math.floor(it.q / 6) * s, s, s, -t / 2, -t / 2, t, t); }
function pintarChip(it, revelado) {
  const c = chips[it.id].querySelector('canvas'); if (!c) return; const t = 108; c.width = c.height = t; const k = c.getContext('2d'); k.translate(t / 2, t / 2); icone(k, it, t);
  if (it.modo === 'silhueta' && !revelado) { k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#4c4d4f'; k.fillRect(0, 0, t, t); }
}
function montarBarra() {
  const b = $('barra'); b.innerHTML = ''; b.scrollLeft = 0; for (const k of Object.keys(chips)) delete chips[k];
  if (GR) { for (const id in GR) { const G = GR[id], d = document.createElement('button'), s = document.createElement('span'), n = document.createElement('small'), c = document.createElement('canvas'); d.className = 'chip grupo'; chips['g' + id] = d; s.textContent = G.nome; n.textContent = '0/' + G.meta; c.width = c.height = 108; const k = c.getContext('2d'); k.translate(54, 54); icone(k, G, 108); d.append(c, s, n); d.onclick = () => { Som.tique(); msg(G.n >= G.meta ? G.nome + ': pronto' : `${G.nome}: ${G.meta - G.n === 1 ? 'falta 1' : 'faltam ' + (G.meta - G.n)}`); }; b.appendChild(d); } return; }
  for (const it of [...ITENS].sort((a, c) => a.q - c.q)) {
    const d = document.createElement('button'), s = document.createElement('span'); d.className = 'chip' + (it.modo === 'nome' ? ' texto' : ''); chips[it.id] = d;
    if (it.modo !== 'nome') d.appendChild(document.createElement('canvas')); s.textContent = it.modo === 'silhueta' ? '?' : it.n; d.appendChild(s);
    d.setAttribute('aria-label', it.modo === 'silhueta' ? 'Objeto em silhueta' : it.n);
    d.onclick = () => { Som.tique(); msg(it.achado ? it.n + ': achado' : it.modo === 'silhueta' ? 'Procure por esta forma' : 'Procure: ' + it.n); }; b.appendChild(d); if (it.modo !== 'nome') pintarChip(it, false);
  }
}
function chipOk(it) {
  if (GR) { const G = GR[it.gr], d = chipDe(it); G.v++; d.querySelector('small').textContent = G.v + '/' + G.meta; d.classList.remove('brilha'); void d.offsetWidth; d.classList.add('brilha'); if (G.v >= G.meta) { d.classList.add('ok'); $('barra').appendChild(d); } return; }
  const d = chips[it.id]; if (!d) return; d.classList.add('ok', 'brilha'); d.querySelector('span').textContent = it.n; if (it.modo !== 'nome') pintarChip(it, true); $('barra').appendChild(d); }
const SOM1 = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>', SOM0 = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>';
function pintarSom() { $('bsom').innerHTML = Som.mudo ? SOM0 : SOM1; $('bsom').setAttribute('aria-label', Som.mudo ? 'Ligar som' : 'Desligar som'); }
$('bsom').onclick = () => { Som.iniciar(); Som.setMudo(!Som.mudo); Save.d.mudo = Som.mudo; Save.gravar(); pintarSom(); };

const feito = (id, d) => Save.d.casos[id + ':' + d], doFiltro = f => CENAS.filter(c => f === 'todos' || c.tipo === f);
function menu() {
  const dif = Save.d.dif = DIFS[Save.d.dif] ? Save.d.dif : 'medio', dd = $('difs'), ff = $('filtros'), L = $('lista'); dd.innerHTML = ff.innerHTML = L.innerHTML = '';
  for (const k in DIFS) { const b = document.createElement('button'); b.textContent = DIFS[k].nome; b.setAttribute('aria-pressed', k === dif); b.onclick = () => { Som.tique(); Save.d.dif = k; Save.gravar(); menu(); }; dd.appendChild(b); }
  $('difdesc').textContent = (DESC[Save.d.filtro] || {})[dif] || DIFS[dif].desc;
  for (const [k, n] of FILTROS) { const b = document.createElement('button'); b.textContent = n; b.setAttribute('aria-pressed', k === Save.d.filtro); b.onclick = () => { Som.tique(); Save.d.filtro = k; Save.gravar(); menu(); }; ff.appendChild(b); }
  let est = 0, ok = 0; for (const c of CENAS) { const f = feito(c.id, dif); if (f) { ok++; est += f.e; } }
  $('resumo').innerHTML = `${ok} de ${CENAS.length} cenários<br>${est} ★ · ${Save.d.moedas} moedas`;
  for (const c of doFiltro(Save.d.filtro)) {
    const f = feito(c.id, dif), b = document.createElement('button'); b.className = 'cena'; b.dataset.id = c.id;
    b.innerHTML = `<span class="foto"><img src="${url(c.id, '-m')}" alt="" loading="lazy" decoding="async" width="400" height="240"></span><b></b>` + (f ? `<span class="est" aria-label="${f.e} de 3 estrelas">${'★'.repeat(f.e)}<u>${'★'.repeat(3 - f.e)}</u></span>` : '<span class="novo"></span>');
    b.querySelector('b').textContent = c.nome; if (!f) b.querySelector('.novo').textContent = c.desc; b.onclick = () => { Som.iniciar(); novoJogo(c.id); }; L.appendChild(b);
  }
}
function abrirMenu() { pedido++; J.estado = 'menu'; $('fim').hidden = true; $('jogoUI').hidden = true; $('carregando').hidden = true; $('inicio').hidden = false; menu(); const b = cena && $('lista').querySelector(`[data-id="${cena.id}"]`); if (b) b.scrollIntoView({ block: 'center' }); }
async function novoJogo(id) {
  const c = CENAS.find(x => x.id === id); if (!c) return; const meu = ++pedido; $('msg').classList.remove('on'); J.estado = 'carregando'; $('carregando').hidden = false; $('fim').hidden = true;
  try {
    if (!cena || cena.id !== id || !foto) { foto = icones = cores = null; const [a, b, k] = await Promise.all(partes(c).map(s => arquivo(url(id, s)).then(imagem))); if (meu !== pedido) return; foto = a; icones = b; cores = k || null; cena = c; }
  } catch (e) { if (meu !== pedido) return; abrirMenu(); msg('Esta foto ainda não está no aparelho. Conecte à internet para baixar.', 3200); return; }
  DIF = Save.d.dif; const its = c.itens.map((x, q) => { if (!x.m.bits) abrirMascara(x.m); return Object.assign({}, x, { q, n0: q, bx: x.m.x, by: x.m.y, bw: x.m.w * x.m.p, bh: x.m.h * x.m.p, achado: false, popT: -1 }); });
  GR = null; if (c.grupos) { GR = {}; for (const G of c.grupos) GR[G.id] = { nome: G.n, q: G.q, n: 0, v: 0, meta: Math.min(META[c.tipo][DIF], its.filter(i => i.gr === G.id).length) }; for (const i of its) i.q = GR[i.gr].q; }
  ITENS = GR ? its : escolherJanela(its, DIF).itens; J.total = GR ? Object.values(GR).reduce((a, G) => a + G.meta, 0) : ITENS.length; if (DIF === 'facil' && !GR) for (const i of ITENS) i.modo = 'icone';
  Object.assign(J, { estado: 'jogo', t: 0, achados: 0, pen: 0, erros: 0, foco: 100, quieto: 9, ganhas: 0 }); particulas.length = ondas.length = voos.length = 0; dica = null; lupaPronta = 15;
  $('inicio').hidden = true; $('jogoUI').hidden = false; $('nomeCena').textContent = c.nome; montarBarra(); redimensionar(); cam.z = zMin(); cam.x = (X0 + X1) / 2; cam.y = (Y0 + Y1) / 2; cam.vx = cam.vy = 0; cam.tw = null; prender(); hud(); $('carregando').hidden = true;
  if (GR) msg(c.tipo === 'sapos' ? `Ache ${J.total} sapos` : `Ache ${META.mundo[DIF]} de cada`, 2200);
}
$('denovo').onclick = () => { Som.iniciar(); novoJogo(cena.id); };
$('proxima').onclick = () => { Som.iniciar(); let l = doFiltro(Save.d.filtro); if (!l.some(c => c.id === cena.id)) l = CENAS; const i = l.findIndex(c => c.id === cena.id), r = [...l.slice(i + 1), ...l.slice(0, i)]; novoJogo((r.find(c => !feito(c.id, DIF)) || r[0] || cena).id); };
$('bfases').onclick = $('vfases').onclick = () => { Som.tique(); abrirMenu(); };
function terminar() {
  J.estado = 'fim'; Som.fanfarra(); const seg = J.t + J.pen, par = GR ? [J.total * 15 + 30, J.total * 30 + 60] : DIFS[DIF].par, e = seg <= par[0] ? 3 : seg <= par[1] ? 2 : 1, k = cena.id + ':' + DIF, f = Save.d.casos[k] || (Save.d.casos[k] = { e: 0, t: 0 });
  Save.d.moedas += e * 20; J.ganhas += e * 20; f.e = Math.max(f.e, e); f.t = f.t ? Math.min(f.t, Math.round(seg)) : Math.round(seg); Save.gravar(); cam.tw = { x0: cam.x, y0: cam.y, z0: cam.z, x1: (X0 + X1) / 2, y1: (Y0 + Y1) / 2, z1: zMin(), t: 0, d: 1.4 };
  $('fimEstrelas').innerHTML = [0, 1, 2].map(i => `<span class="${i < e ? '' : 'vz'}">★</span>`).join(''); $('fT').textContent = fmt(J.t) + (J.pen ? ` + ${J.pen} s` : ''); $('fE').textContent = J.erros; $('fM').textContent = '+' + J.ganhas; $('fTitulo').textContent = cena.nome;
  const meu = pedido; setTimeout(() => { if (meu === pedido) $('fim').hidden = false; }, 1500);
}

/* ---------- guardar tudo no aparelho ---------- */
let baixando = false;
const partes = c => c.tipo === 'sapos' || c.tipo === 'riscos' ? ['', '-i', '-c'] : ['', '-i'];
/* apaga do aparelho as fotos de cenas que saíram do jogo */
async function limparVelhas() { try { const c = await caches.open(CACHE), valem = new Set(CENAS.flatMap(x => partes(x).map(s => new URL(url(x.id, s), location.href).href))); if (!valem.size) return; for (const r of await c.keys()) if (!valem.has(r.url)) await c.delete(r); } catch (e) {} }
async function faltam() { try { const c = await caches.open(CACHE), t = new Set((await c.keys()).map(r => r.url)); return CENAS.filter(x => partes(x).some(s => !t.has(new URL(url(x.id, s), location.href).href))); } catch (e) { return null; } }
async function estadoBaixar() { const f = await faltam(); if (baixando) return; if (!f) { $('baixar').hidden = true; return; } $('baixar').hidden = !f.length; $('baixarTxt').textContent = f.length ? `${CENAS.length - f.length} de ${CENAS.length} no aparelho. Faltam cerca de ${Math.max(1, Math.round(f.reduce((a, c) => a + c.kb, 0) / 1024))} MB.` : 'Todos os cenários estão no aparelho.'; }
$('baixar').onclick = async () => {
  if (baixando) { baixando = false; return; } baixando = true; $('baixar').textContent = 'Parar'; const f = await faltam() || []; let n = CENAS.length - f.length, ruim = 0;
  await Promise.all([0, 1, 2].map(async () => { while (baixando && f.length && ruim < 3) { const c = f.shift(); try { for (const s of partes(c)) await arquivo(url(c.id, s)); n++; $('baixarTxt').textContent = `Baixando: ${n} de ${CENAS.length}`; } catch (e) { ruim++; } } }));
  baixando = false; $('baixar').textContent = 'Guardar todos para jogar sem internet'; await estadoBaixar(); if (ruim) $('baixarTxt').textContent += ' A internet falhou; toque de novo para continuar.';
};

/* ---------- laço ---------- */
function atualizar(dt) {
  tAnim += dt;
  if (J.estado === 'jogo') {
    J.t += dt; lupaPronta = Math.max(0, lupaPronta - dt); J.quieto += dt; if (J.quieto > 1.2) J.foco = Math.min(100, J.foco + 8 * dt);
    const t = fmt(J.t + J.pen); if ($('tempo').textContent !== t) $('tempo').textContent = t;
    const fo = $('foco'); fo.firstElementChild.style.transform = `scaleX(${Math.max(0, J.foco) / 100})`; fo.className = (J.foco < 99 ? 'mostra ' : '') + (J.foco < 25 ? 'critico' : J.foco < 50 ? 'baixo' : '');
    const l = $('lupa'), x = lupaPronta > 0 ? Math.ceil(lupaPronta) + ' s' : 'Lupa'; l.style.setProperty('--p', 1 - lupaPronta / LUPA_RECARGA); l.classList.toggle('pronta', lupaPronta <= 0); if ($('lupaTxt').textContent !== x) $('lupaTxt').textContent = x;
  }
  for (const it of ITENS) if (it.popT >= 0) { it.popT += dt; if (it.popT >= .45) { const p = paraTela(it.x, it.y); chipDe(it).scrollIntoView({ inline: 'center', block: 'nearest' }); voos.push({ it, sx: p.x, sy: p.y, t: 0 }); it.popT = -1; it.achado = true; } }
  for (let i = voos.length - 1; i >= 0; i--) { const v = voos[i]; v.t += dt; if (v.t >= .75) { voos.splice(i, 1); chipOk(v.it); Som.tique(); if (J.estado === 'jogo' && !voos.length && J.achados >= J.total && ITENS.every(x => x.popT < 0)) terminar(); } }
  for (let i = particulas.length - 1; i >= 0; i--) { const p = particulas[i]; p.l += dt; p.vy += 520 * p.e * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 8; if (p.l > p.d) particulas.splice(i, 1); }
  for (let i = ondas.length - 1; i >= 0; i--) { ondas[i].t += dt; if (ondas[i].t > .6) ondas.splice(i, 1); }
  if (dica && (dica.t += dt) > 8) dica = null; shake = Math.max(0, shake - 40 * dt);
  if (cam.tw) { const w = cam.tw; w.t += dt / w.d; const u = clamp(w.t, 0, 1), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; cam.x = lerp(w.x0, w.x1, e); cam.y = lerp(w.y0, w.y1, e); cam.z = lerp(w.z0, w.z1, e); prender(); if (u >= 1) cam.tw = null; }
  else if (!ptr.size && (Math.abs(cam.vx) > 6 || Math.abs(cam.vy) > 6)) { cam.x += cam.vx * dt; cam.y += cam.vy * dt; const k = Math.exp(-dt * 4.2); cam.vx *= k; cam.vy *= k; const px = cam.x, py = cam.y; prender(); if (px !== cam.x) cam.vx = 0; if (py !== cam.y) cam.vy = 0; }
}
function desenhar() {
  if (!foto || J.estado === 'menu' || J.estado === 'carregando') return;
  const s = DPR * cam.z, q = shake ? (Math.random() - .5) * shake : 0, e = foto.width / W; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = cena.tipo === 'riscos' ? '#fff' : cena.tipo === 'sapos' ? '#050505' : '#0d0e0f'; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(s, 0, 0, s, DPR * (VW / 2 - cam.x * cam.z + q), DPR * (VH / 2 - cam.y * cam.z)); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const a = Math.max(X0, cam.x - VW / 2 / cam.z - 12), b = Math.max(Y0, cam.y - VH / 2 / cam.z - 12), c = Math.min(X1, cam.x + VW / 2 / cam.z + 12), d = Math.min(Y1, cam.y + VH / 2 / cam.z + 12); g.drawImage(foto, a * e, b * e, (c - a) * e, (d - b) * e, a, b, c - a, d - b);
  for (const it of ITENS) if (it.achado || it.popT >= 0) {
    const u = it.popT >= 0 ? clamp(it.popT / .45, 0, 1) : 1, rx = it.bw / 2 + 12, ry = it.bh / 2 + 12, cx = it.bx + it.bw / 2, cy = it.by + it.bh / 2;
    if (cores) { pintado(it, u); if (u >= 1) continue; }
    const k = 1 + (1 - u) * .7; g.beginPath(); g.ellipse(cx, cy, rx * k, ry * k, 0, 0, TAU); if (GR) { g.lineWidth = 6 / cam.z; g.strokeStyle = '#fff'; g.stroke(); } g.lineWidth = 3 / cam.z; g.strokeStyle = u < 1 ? '#f4b63f' : GR ? '#1f9d4d' : 'rgba(95,194,126,.9)'; g.stroke();
  }
  if (dica) { const fa = clamp((8 - dica.t) / 1.2, 0, 1); for (let k = 0; k < 3; k++) { const u = (dica.t * .55 + k / 3) % 1; g.strokeStyle = `rgba(244,160,30,${(1 - u) * .95 * fa})`; g.lineWidth = (6 * (1 - u) + 2) / cam.z; g.beginPath(); g.arc(dica.x, dica.y, 40 + u * Math.max(290, 50 / cam.z), 0, TAU); g.stroke(); } }
  for (const o of ondas) { const u = o.t / .6, r = 13 / cam.z; g.strokeStyle = `rgba(239,90,60,${1 - u})`; g.lineCap = 'round'; g.lineWidth = 4 / cam.z; g.beginPath(); g.moveTo(o.x - r, o.y - r); g.lineTo(o.x + r, o.y + r); g.moveTo(o.x + r, o.y - r); g.lineTo(o.x - r, o.y + r); g.stroke(); }
  for (const p of particulas) { g.save(); g.globalAlpha = Math.max(0, 1 - p.l / p.d); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; const z = p.s / cam.z; g.fillRect(-z / 2, -z / 4, z, z / 2); g.restore(); }
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const v of voos) { const r = chipDe(v.it).getBoundingClientRect(), u = clamp(v.t / .75, 0, 1), k = u * u * (3 - 2 * u), t = lerp(clamp(Math.max(v.it.bw, v.it.bh) * cam.z * 1.3, 90, 190), 54, k); g.save(); g.translate(lerp(v.sx, r.left + r.width / 2, k), lerp(v.sy, r.top + 32, k) - Math.sin(u * Math.PI) * 90); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16; icone(g, v.it, t); g.restore(); }
  if (dica) { const p = paraTela(dica.x, dica.y), m = 50; if (p.x < m || p.x > VW - m || p.y < 80 || p.y > VH - 130) { const x = clamp(p.x, m, VW - m), y = clamp(p.y, 90, VH - 140), t = Math.atan2(p.y - y, p.x - x); g.save(); g.translate(x, y); g.fillStyle = '#f4b63f'; g.beginPath(); g.arc(0, 0, 22 + Math.sin(tAnim * 8) * 2, 0, TAU); g.fill(); g.rotate(t); g.strokeStyle = '#1b1405'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-4, -8); g.lineTo(5, 0); g.lineTo(-4, 8); g.stroke(); g.restore(); } }
}
let ult = performance.now(); function laco(n) { requestAnimationFrame(laco); const dt = Math.min(.05, (n - ult) / 1000); ult = n; atualizar(dt); desenhar(); }
redimensionar(); addEventListener('resize', () => { const inteira = cam.z <= zMin() * 1.01; redimensionar(); if (inteira) cam.z = zMin(); prender(); }); Som.setMudo(!!Save.d.mudo); pintarSom(); menu(); limparVelhas().then(estadoBaixar); requestAnimationFrame(laco);
document.addEventListener('visibilitychange', () => { ult = performance.now(); });
window.__acheme = { J, cam, CENAS, get ITENS() { return ITENS; }, get GR() { return GR; }, get cena() { return cena; }, get foto() { return foto; }, paraTela, paraMundo, prender, novoJogo, toque, distancia, Save, zMin, zMax, abrirMenu };
