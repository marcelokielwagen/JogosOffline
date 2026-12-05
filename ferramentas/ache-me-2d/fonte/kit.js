/* ====================================================================
   KIT DE CENÁRIOS GERADOS (usado pelos cenários "cena-*.js")
   CRIAR({...}) monta um cenário completo: fundo, estantes, centenas de peças de bagunça,
   20 objetos escondidos (com disfarces, cobertura parcial e "primos" de outras cores).
   Os desenhos de objetos estão em OBJ (centro 0,0, ±40) e os de bagunça em PR (base 0,0).
   ==================================================================== */
const OBJ = {}, PR = {};
const _tn = new Map();
function tonar(hex, k) { const key = hex + k; let v = _tn.get(key); if (v) return v; const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = n >> 8 & 255, b = n & 255; if (k > 0) { r += (255 - r) * k; gg += (255 - gg) * k; b += (255 - b) * k; } else { r *= 1 + k; gg *= 1 + k; b *= 1 + k; } v = `rgb(${r | 0},${gg | 0},${b | 0})`; _tn.set(key, v); return v; }
const pk = (c, a) => a[((c % a.length) + a.length) % a.length];
const cilin = (g, x0, x1, c) => grad(g, x0, 0, x1, 0, [[0, tonar(c, -.45)], [.35, tonar(c, .2)], [.65, c], [1, tonar(c, -.55)]]);
const vert = (g, y0, y1, c) => grad(g, 0, y0, 0, y1, [[0, tonar(c, .22)], [1, tonar(c, -.42)]]);
function caixa(g, x, y, w, h, c, r) { box(g, x, y, w, h, vert(g, y, y + h, c), r == null ? 2 : r); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 1, y + 1, w - 2, 1.4); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x + 1, y + h - 2, w - 2, 2); }
function cilV(g, x, y, w, h, c) { g.fillStyle = cilin(g, x, x + w, c); g.fillRect(x, y, w, h); }
function contorno(g, a) { g.strokeStyle = `rgba(0,0,0,${a || .4})`; g.lineWidth = 1.2; g.stroke(); }
function arco(g, x, y, r, a0, a1, col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); }
function granulado(g, x0, y0, x1, y1, cor, n, tam) { const R = rnd((x0 * 7 + y0 * 13) | 0), q = Math.round(n * (x1 - x0) * (y1 - y0) / 262144); g.fillStyle = cor; for (let i = 0; i < q; i++) g.fillRect(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), (tam || 2) * (.5 + R()), (tam || 2) * (.5 + R())); }
function brilho(g, x, y, w, h) { g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(x, y, w, h, -.5, 0, TAU); g.fill(); }

function CRIAR(cfg) {
  const W = 4000, H = 2400, R = rnd(cfg.seed), zona = Object.assign({ x0: 190, x1: 3810, y0: 760, y1: 2300 }, cfg.zona);
  const linhas = [];                                      // fileiras onde coisas ficam em pé: {y, x0, x1, h}
  for (const e of cfg.estantes || []) for (let k = 1; k <= e.rows; k++) linhas.push({ y: e.y + e.h * k / e.rows, x0: e.x + 22, x1: e.x + e.w - 22, h: e.h / e.rows - 10, e });
  const pontos = [];                                      // objetos escondidos
  const cols = 5, rows = 4, cw = (zona.x1 - zona.x0) / cols, ch = (zona.y1 - zona.y0) / rows, cel = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cel.push([i, j]);
  for (let i = cel.length - 1; i > 0; i--) { const k = R() * (i + 1) | 0; [cel[i], cel[k]] = [cel[k], cel[i]]; }
  const DES = {}, itens = [], reserva = [];
  cfg.itens.forEach(([tipo, nome, modo], n) => {
    const [ci, cj] = cel[n], s = (cfg.escItem || .95) * (.82 + R() * .3); let x = zona.x0 + (ci + .2 + R() * .6) * cw, y = zona.y0 + (cj + .2 + R() * .6) * ch, base;
    if (linhas.length) { let L = null, md = 1e9; for (const l of linhas) { const d = Math.abs(l.y - y) + (x < l.x0 ? l.x0 - x : x > l.x1 ? x - l.x1 : 0) * .5; if (d < md) { md = d; L = l; } } x = clamp(x, L.x0 + 40, L.x1 - 40); base = L.y - 2; y = base - 34 * s; if (md > 500 && cfg.solo) { y = zona.y0 + (cj + .2 + R() * .6) * ch; base = y + 30 * s; } }
    else base = y + 30 * s;
    const rot = (R() - .5) * (cfg.rotItem == null ? .9 : cfg.rotItem);
    itens.push({ id: tipo, nome, modo, x: Math.round(x), y: Math.round(y), r: Math.max(34, 42 * s), s, rot, z: base + .5, base }); DES[tipo] = g => OBJ[tipo](g, 0); reserva.push({ x, y, r: 60 * s });
  });
  /* ---------- peças de bagunça ---------- */
  const lista = cfg.props.flatMap(([n, p]) => Array(p).fill(n)), cobre = cfg.cobre || cfg.props.map(p => p[0]);
  const sombraProp = (g, w) => ell(g, 2, 0, w * .5, 4, 'rgba(0,0,0,.34)');
  function colocar(nome, x, y, s, z, opc) {
    const d = PR[nome]; if (!d) throw new Error('prop? ' + nome); const sd = (R() * 1e9) | 0, c = (R() * 9) | 0, flip = R() < .5 ? -1 : 1, w = d.w * s, h = d.h * s;
    add(z == null ? y : z, x - w * .75 - 10, y - h - 14, x + w * .75 + 10, y + 12, g => { g.translate(x, y); if (!(opc && opc.semSombra)) sombraProp(g, d.w * s); g.scale(s * flip, s); d.d(g, rnd(sd), c, cfg.pal); });
    return { w, h };
  }
  function livre(x, y, w, h) { for (const q of reserva) if (Math.abs(x - q.x) < q.r + w / 2 + 14 && y > q.y - 60 && y - h < q.y + q.r) return false; return true; }
  const montar = () => {
    cfg.estrutura && cfg.estrutura(R);
    for (const e of cfg.estantes || []) estante(e);
    // fileiras
    for (const l of linhas) { let x = l.x0 + 6; const prr = l.e.props || cfg.propsEstante || cfg.props.map(p => p[0]); while (x < l.x1 - 10) {
      const nome = prr[R() * prr.length | 0], d = PR[nome], s = Math.min(l.h * .94 / d.h, 2.7) * (.5 + R() * .5), w = d.w * s; if (x + w > l.x1) break; const cx = x + w / 2;
      if (R() > (l.e.vazio == null ? .1 : l.e.vazio) && !reserva.some(q => Math.abs(cx - q.x) < q.r + w / 2 + 6 && Math.abs(l.y - (q.y + 34)) < 80)) colocar(nome, cx, l.y - 1, s, l.y + 8, { semSombra: true }); x += w + 2 + R() * 7; } }
    // chão
    const n = cfg.n || 520;
    for (let i = 0; i < n; i++) {
      const y = zona.y0 + (cfg.solo ? cfg.solo[0] : 0) + Math.pow(R(), cfg.solo ? 1 : .8) * (zona.y1 - zona.y0 - (cfg.solo ? cfg.solo[0] : 0)) + 20, t = clamp((y - 700) / 1700, 0, 1), s = lerp(cfg.sMin || 1.0, cfg.sMax || 1.9, t) * (.55 + R() * R() * 1.5), nome = lista[R() * lista.length | 0], d = PR[nome], x = 60 + R() * 3880;
      if (cfg.chaoOk && !cfg.chaoOk(x, y)) continue; if (!livre(x, y, d.w * s, d.h * s)) continue; colocar(nome, x, y, s, y);
    }
    // cobertura parcial e "primos" de outras cores
    itens.forEach((it, k) => {
      const nc = R() < .5 ? 1 : 2; for (let q = 0; q < nc; q++) { const nome = cobre[R() * cobre.length | 0], d = PR[nome], lado = q ? -1 : (R() < .5 ? -1 : 1), s = clamp(it.s * 78 / d.w, .4, 1.5) * (.8 + R() * .5), dx = lado * it.s * (30 + R() * 14), by = it.base + 3 + R() * 9;
        colocar(nome, it.x + dx, by, s, it.base + 2 + q, { semSombra: !!linhas.length }); }
      if (it.modo === 'icone') for (let q = 0; q < (cfg.primos || 3); q++) {
        let px, py; if (linhas.length) { const l = linhas[R() * linhas.length | 0]; px = l.x0 + 40 + R() * (l.x1 - l.x0 - 80); py = l.y - 34 * it.s - 2; } else { px = zona.x0 + R() * (zona.x1 - zona.x0); py = zona.y0 + R() * (zona.y1 - zona.y0); }
        const rr = (R() - .5) * .9, c = q + 1; add(py + 34 * it.s, px - 70, py - 70, px + 70, py + 70, g => { g.translate(px, py); g.rotate(rr); g.scale(it.s, it.s); OBJ[it.id](g, c); });
      }
    });
    cfg.extras && cfg.extras(R);
  };
  function estante(e) {
    const c = e.cor || '#4a2c18'; add(4 + e.y * .001, e.x - 30, e.y - 40, e.x + e.w + 30, e.y + e.h + 40, g => {
      box(g, e.x - 4, e.y - 8, e.w + 8, e.h + 16, tonar(c, -.62), 3); box(g, e.x + 8, e.y + 4, e.w - 16, e.h - 8, grad(g, 0, e.y, 0, e.y + e.h, [[0, tonar(c, -.7)], [1, tonar(c, -.5)]]), 2);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = e.x + 14; x < e.x + e.w - 10; x += 26) g.fillRect(x, e.y + 4, 1.4, e.h - 8);
      box(g, e.x - 12, e.y - 22, e.w + 24, 18, vert(g, 0, 1, c), 3); box(g, e.x - 8, e.y - 22, 14, e.h + 44, cilin(g, e.x - 8, e.x + 6, c), 2); box(g, e.x + e.w - 6, e.y - 22, 14, e.h + 44, cilin(g, e.x + e.w - 6, e.x + e.w + 8, c), 2);
      for (let k = 1; k <= e.rows; k++) { const y = e.y + e.h * k / e.rows; box(g, e.x - 6, y - 1, e.w + 12, 12, vert(g, y - 1, y + 11, c), 2); g.fillStyle = 'rgba(255,230,180,.22)'; g.fillRect(e.x - 5, y, e.w + 10, 1.4); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(e.x + 6, y + 11, e.w - 12, 4); }
    });
  }
  const pos = (g, x0, y0, x1, y1) => { for (const l of cfg.luzes || []) luz(g, l[0], l[1], l[2], l[3], l[4]); if (cfg.pos) cfg.pos(g, x0, y0, x1, y1); };
  CENARIOS[cfg.id] = { id: cfg.id, ordem: cfg.ordem, nome: cfg.nome, icone: cfg.icone, desc: cfg.desc, W, H, corFundo: cfg.corFundo || '#0e0b09', vinheta: cfg.vinheta == null ? .5 : cfg.vinheta, par: cfg.par || [560, 980], itens, DES, fundo: cfg.fundo, montar, pos, dinamico: cfg.dinamico };
}

/* fundo simples: gradiente vertical + granulado + um desenho extra opcional */
function FUNDO(o) { return (g, x0, y0, x1, y1) => { g.fillStyle = grad(g, 0, 0, 0, 2400, o.stops); g.fillRect(x0, y0, x1 - x0, y1 - y0); o.extra && o.extra(g, x0, y0, x1, y1); if (o.grao) granulado(g, x0, y0, x1, y1, o.grao[0], o.grao[1], o.grao[2]); }; }
/* modos: os 8 primeiros com figura, 6 silhuetas, 6 só pelo nome */
const MODOS = l => l.map(([t, n], i) => [t, n, i < 8 ? 'icone' : i < 14 ? 'silhueta' : 'nome']);
PR.pao_p = { w: 60, h: 34, d(g, R, c) { const n = 1 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 26, k = pk(c + i, ['#c8903a', '#a86a2a', '#d8a850']); g.beginPath(); g.moveTo(x - 24, 0); g.quadraticCurveTo(x - 28, -26, x, -28); g.quadraticCurveTo(x + 28, -26, x + 24, 0); g.closePath(); g.fillStyle = grad(g, x - 20, -28, x + 20, 0, [[0, tonar(k, .3)], [1, tonar(k, -.35)]]); g.fill(); contorno(g, .3); for (let q = -1; q <= 1; q++) { g.strokeStyle = tonar(k, .5); g.lineWidth = 2; g.beginPath(); g.moveTo(x + q * 9 - 3, -22); g.quadraticCurveTo(x + q * 9 + 3, -14, x + q * 9 - 2, -6); g.stroke(); } } } };
PR.bolo = { w: 56, h: 50, d(g, R, c) { const k = pk(c, ['#e8a0b8', '#8a5a3a', '#f0e0a0']); box(g, -26, -22, 52, 22, cilin(g, -26, 26, tonar(k, -.1)), 2); box(g, -26, -26, 52, 8, '#f4ecd8', 4); ell(g, 0, -34, 26, 8, tonar(k, .15)); for (const x of [-14, 0, 14]) { ell(g, x, -40, 4.5, 4.5, '#c43a3a'); } } };
PR.tabuleiro = { w: 80, h: 30, d(g, R, c) { box(g, -38, -6, 76, 6, cilin(g, 0, 1, '#aeb7bf'), 2); for (let i = 0; i < 5; i++) { const x = -30 + i * 15; ell(g, x, -12, 8, 8, pk(c + i, ['#c8903a', '#a86a2a', '#d8a850'])); brilho(g, x - 2, -15, 3, 1.4); } } };
