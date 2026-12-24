/* Desenha a cena, escolhe os alvos bem distribuídos e devolve imagens + contornos. */
const CENAS2D = () => [...SAPOS.map(c => ({ ...c, tipo: 'sapos' })), ...(typeof REVISTA === 'undefined' ? [] : REVISTA.map(c => ({ ...c, tipo: 'riscos' })))];
function medir(ctx) {   // onde cada alvo aparece
  const w = ctx.canvas.width, h = ctx.canvas.height, d = ctx.getImageData(0, 0, w, h).data, m = {};
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) if (d[i + 2] === 128 && d[i] && d[i] + d[i + 1] === 255) { const n = d[i], a = m[n] || (m[n] = { a: 0, x0: 1e9, y0: 1e9, x1: 0, y1: 0, px: [] }); a.a++; if (x < a.x0) a.x0 = x; if (x > a.x1) a.x1 = x; if (y < a.y0) a.y0 = y; if (y > a.y1) a.y1 = y; a.px.push(x, y); }
  return m;
}
function mascara(a) { const c = 10 * ESC, x0 = floor(a.x0 / c), y0 = floor(a.y0 / c), w = floor(a.x1 / c) - x0 + 1, h = floor(a.y1 / c) - y0 + 1, q = new Uint16Array(w * h); let sx = 0, sy = 0; for (let i = 0; i < a.px.length; i += 2) { q[(floor(a.px[i + 1] / c) - y0) * w + floor(a.px[i] / c) - x0]++; sx += a.px[i]; sy += a.px[i + 1]; } let b = ''; for (let i = 0; i < w * h; i += 8) { let v = 0; for (let k = 0; k < 8; k++) if (q[i + k] >= c * c * .3) v |= 1 << (7 - k); b += v.toString(16).padStart(2, '0'); } const n = a.px.length / 2; return { x: round(sx / n / ESC), y: round(sy / n / ESC), m: { x: x0 * 10, y: y0 * 10, p: 10, w, b } }; }
function escolher(m, n, seed) {   // longe uns dos outros, sem encostar
  const R = rng(seed), l = Object.entries(m).map(([k, a]) => ({ k: +k, cx: (a.x0 + a.x1) / 2, cy: (a.y0 + a.y1) / 2, ...a })), s = []; if (!l.length) return s; s.push(l.splice(floor(R() * l.length), 1)[0]);
  while (s.length < n && l.length) { let b = -1, bv = -1; l.forEach((a, i) => { let v = 1e9; for (const o of s) { const t = max(0, max(a.x0, o.x0) - min(a.x1, o.x1)) , u = max(0, max(a.y0, o.y0) - min(a.y1, o.y1)); v = min(v, t + u < 24 ? 0 : hypot(a.cx - o.cx, (a.cy - o.cy) * 1.2)); } v = min(v, 420) * (.8 + R() * .4); if (v > bv) { bv = v; b = i; } }); if (bv <= 0) break; s.push(l.splice(b, 1)[0]); } return s;
}
const b64 = (c, q, t = 'image/webp') => c.toDataURL(t, q);
function atlas(lista, S = 144) { const c = document.createElement('canvas'); c.width = S * 6; c.height = S * ceil(max(lista.length, 1) / 6); const g = c.getContext('2d'); lista.forEach((f, q) => { g.save(); g.translate((q % 6 + .5) * S, (floor(q / 6) + .5) * S); f(g, S); g.restore(); }); return c; }
const SAPO_AREA = 8200;
function gerar(id, teste) {
  const c = CENAS2D().find(x => x.id === id); let out;
  if (c.tipo === 'sapos') {
    const base = { neg: true, seed: c.seed, sapos: 1, ts: c.ts || 1 };
    /* só valem sapos bem escondidos; escolhe longe uns dos outros, de preferência onde o desenho é mais cheio */
    const { bons, total } = medirEsconderijos(base, c.fn, c.seed), R = rng(c.seed), l = bons.map(b => ({ ...b, ...b.a, cx: (b.a.x0 + b.a.x1) / 2, cy: (b.a.y0 + b.a.y1) / 2 })), e = [];
    while (e.length < 20 && l.length) { let b = -1, bv = 0; l.forEach((a, i) => { let v = 420; for (const o of e) { if (abs(a.c.x - o.c.x) < 150 && abs(a.c.y - o.c.y) < 150) { v = 0; break; } v = min(v, hypot(a.cx - o.cx, (a.cy - o.cy) * 1.2)); } v *= (.7 + R() * .3) * (.45 + min(1, a.cheio / .3)); if (v > bv) { bv = v; b = i; } }); if (b < 0) break; e.push(l.splice(b, 1)[0]); }
    const esc = e.map((a, i) => ({ ...a.c, id: i + 1 }));
    if (teste) { passar(base, c.fn, esc, undefined, { cor: teste === 2 }); return { img: b64(K.g.canvas, .85), total, bons: bons.length, n: e.length, visto: e.map(a => round(a.v * 100)).join(' ') }; }
    passar(base, c.fn, esc); const foto = K.g.canvas, m = medir(K.i); const its = esc.map((a, i) => ({ id: 's' + i, n: 'Sapo', gr: 'sapo', ...mascara(m[a.id]) }));
    passar(base, c.fn, esc, undefined, { cor: true }); const cor = K.g.canvas;
    comecar({ neg: true, seed: 1, cor: true }); K.g.clearRect(0, 0, W, H); K.alvo = 1; em(500, 500, 3, 0, sapoDesenho); K.alvo = 0; const sp = K.g.canvas;
    out = { its, foto, cor, icones: atlas([(g, S) => g.drawImage(sp, (500 - 62 * 3) * ESC, (500 - 112 * 3) * ESC, 124 * 3 * ESC, 124 * 3 * ESC, -S / 2, -S / 2, S, S)]), grupos: [{ id: 'sapo', n: 'Sapos', q: 0 }], total, bons: Object.keys(m).length };
  } else out = gerarRevista(c, teste);
  if (teste) return out;
  return pacote(c, c.tipo, out);
}
/* recortes coloridos: o pedaço da cena com o alvo pintado, um por casa de 6 por linha */
function recortes(o) { const S = 200; return atlas(o.its.map(it => (g, S) => { const m = it.m, w = m.w * 10, h = ceil(m.b.length * 4 / m.w) * 10, k = min(1, S / (w * ESC), S / (h * ESC)); g.drawImage(o.cor, m.x * ESC, m.y * ESC, w * ESC, h * ESC, -S / 2, -S / 2, w * ESC * k, h * ESC * k); }), S); }
function pacote(c, tipo, out) {
  const mini = document.createElement('canvas'); mini.width = 400; mini.height = 240; const g = mini.getContext('2d'); g.imageSmoothingQuality = 'high'; let f = out.foto; for (const w of [1600, 800]) { const k = document.createElement('canvas'); k.width = w; k.height = w * .6; const q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(f, 0, 0, w, w * .6); f = k; } g.drawImage(f, 0, 0, 400, 240);
  return { id: c.id, nome: c.nome, desc: c.desc, tipo, its: out.its, grupos: out.grupos, foto: b64(out.foto, .72), cor: out.cor && b64(recortes(out), .85), icones: b64(out.icones, .88), mini: b64(mini, .75), total: out.total };
}
