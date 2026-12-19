// FOOT BAG — embaixadinha com a bolinha de couro (inspirado em California Games). Canvas 2D, pixel art 480x270.
// Mantenha a bola no ar com pés, joelhos, peito e cabeça; manobras e sequências rendem pontos.
import { Som } from './audio.js';

export const W = 480, H = 270;
const GY = 226, KX = 28, CX = 240;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

export const FBD = {
  facil:   { nome: 'Fácil',   G: 8,    alcance: .9,  vel: 6.4, jit: .3,  ref: 1500, dur: 60 },
  normal:  { nome: 'Normal',  G: 9.5,  alcance: .72, vel: 6.0, jit: .6,  ref: 2300, dur: 60 },
  dificil: { nome: 'Difícil', G: 11.5, alcance: .56, vel: 5.6, jit: 1,   ref: 3200, dur: 60 },
};
// zonas de altura da bola (em metros acima dos pés)
const ZONAS = [['pe', 0, .8, .25, .55], ['joelho', .8, 1.15, .95, .2], ['peito', 1.15, 1.55, 1.35, .2], ['cabeca', 1.55, 2.2, 1.85, .33]];
const NOMES = { pe: 'PÉ', pealto: 'PÉ ALTO', calcanhar: 'CALCANHAR', cruzado: 'PÉS CRUZADOS', joelho: 'JOELHO', peito: 'PEITO', cabeca: 'CABEÇA' };
const BASE = { pe: 15, pealto: 22, calcanhar: 42, cruzado: 48, joelho: 30, peito: 36, cabeca: 46 };
const COR = { contorno: '#0f1d3a' };

export class FootBag {
  constructor(canvas) {
    this.cv = canvas; canvas.width = W; canvas.height = H;
    this.g = canvas.getContext('2d', { alpha: false }); this.g.imageSmoothingEnabled = false;
    this.on = { evento() {}, fim() {} };
    this.inp = { x: 0, y: 0, grab: false };
    this.spr = document.createElement('canvas'); this.spr.width = 72; this.spr.height = 80; this.sg = this.spr.getContext('2d'); this.sg.imageSmoothingEnabled = false;
    this.t = 0; this.parts = []; this.shake = 0; this.flash = 0; this.torcida = 0;
    this.comecar('normal', 0); this.modo = 'parado';
  }

  comecar(dif, idx) {
    this.dif = dif; this.d = FBD[dif]; this.idx = idx; this.montaFundo();
    this.modo = 'pronto'; this.tempo = this.d.dur; this.pts = 0; this.seq = 0; this.mult = 1; this.fimT = 0; this.fimFeito = false;
    this.p = { x: 0, vx: 0, anim: null, hop: 0, dir: 1 };
    this.b = { x: 0, y: 2.6, vx: 0, vy: 0, rot: 0 }; this.pend = null; this.ultTipo = ''; this.parts = []; this.trail = [];
    this.stats = { toques: 0, maxSeq: 0, perfeitos: 0, truques: 0, tipos: {} };
    this.marcos = new Set();
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'joga'; this.b.vy = 0; Som.apito(); } }
  parar() { this.modo = 'parado'; Som.calar(); }
  aperta(k) { if (this.modo === 'joga') this.pend = { k, t: .15, y: this.inp.y, x: this.inp.x }; }

  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    if (this.modo !== 'parado') { let r = dt; while (r > 0) { const d = Math.min(r, 1 / 120); this.sim(d); r -= d; } }
    for (const q of this.parts) { q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.l -= dt; }
    this.parts = this.parts.filter(q => q.l > 0);
    this.shake = Math.max(0, this.shake - 20 * dt); this.flash = Math.max(0, this.flash - 2 * dt); this.torcida = Math.max(0, this.torcida - dt);
    this.desenha();
  }
  sim(d) {
    const m = this.modo, p = this.p, b = this.b;
    if (m === 'parado') return;
    if (m === 'pronto') { b.y = 2.6 + Math.sin(this.t * 3) * .06; return; }
    // jogador
    const alvo = this.inp.x * this.d.vel; p.vx = lerp(p.vx, m === 'fim' ? 0 : alvo, 14 * d); p.x = clamp(p.x + p.vx * d, -7.4, 7.4);
    if (Math.abs(p.vx) > .5) p.dir = p.vx > 0 ? 1 : -1;
    if (p.anim) { p.anim.t += d; if (p.anim.t > .34) p.anim = null; }
    p.hop = Math.max(0, p.hop - 5 * d);
    // bola
    b.vy -= this.d.G * d; b.x += b.vx * d; b.y += b.vy * d; b.rot += b.vx * d * 2 + d * 3;
    if (b.x < -7.8) { b.x = -7.8; b.vx = Math.abs(b.vx) * .6; } if (b.x > 7.8) { b.x = 7.8; b.vx = -Math.abs(b.vx) * .6; }
    if (this.mult >= 3 && Math.random() < .5) this.trail.push({ x: b.x, y: b.y, t: .3 });
    for (const t of this.trail) t.t -= d; this.trail = this.trail.filter(t => t.t > 0);
    if (m === 'joga') {
      this.tempo -= d; if (this.tempo <= 0) { this.tempo = 0; this.acaba('TEMPO!'); return; }
      if (this.pend) { if (this.tenta()) this.pend = null; else { this.pend.t -= d; if (this.pend.t <= 0) { this.pend = null; Som.falha(); } } }
    }
    if (b.y <= .12 && b.vy < 0) {
      if (m === 'joga') { b.y = .12; this.acaba('A BOLA CAIU!'); b.vy = 3; b.vx *= .5; this.poeira(b.x, 8, 50); Som.pouso(false); }
      else { b.y = .12; b.vy = Math.abs(b.vy) * .35; b.vx *= .7; }
    }
    if (m === 'fim') { this.fimT += d; if (this.fimT > 1.7 && !this.fimFeito) { this.fimFeito = true; this.modo = 'parado'; this.on.fim({ pts: this.pts, stats: this.stats }); } }
  }
  acaba(txt) { this.modo = 'fim'; this.fimT = 0; this.pend = null; this.on.evento(txt, txt === 'TEMPO!' ? 'otimo' : 'ruim', 0, 1); if (txt === 'TEMPO!') { this.torcida = 2; Som.aplauso(.8); } else { this.shake = 4; Som.caiu(); } }

  zonaDe(y) { for (const z of ZONAS) if (y >= z[1] && y < z[2]) return z; return null; }
  tenta() {
    const b = this.b, p = this.p, pe = this.pend, dx = b.x - p.x;
    if (b.vy > 2.5) return false;
    if (Math.abs(dx) > this.d.alcance + .35) return false;
    const z = this.zonaDe(b.y); if (!z) return false;
    const nome = z[0];
    if (pe.k === 'A' && nome !== 'pe') return false;
    // qualidade: centro da zona e distância horizontal
    const qy = 1 - Math.abs(b.y - z[3]) / z[4], qx = 1 - Math.abs(dx) / (this.d.alcance + .35), q = clamp(qy * .6 + qx * .6 - .2, 0, 1);
    let tipo = nome, dirY = pe.y;
    if (nome === 'pe') { if (pe.k === 'B') tipo = q > .3 ? 'cruzado' : 'pe'; else tipo = dirY > .5 ? 'pealto' : dirY < -.5 && q > .35 ? 'calcanhar' : 'pe'; }
    this.golpe(tipo, q, dx, pe);
    return true;
  }
  golpe(tipo, q, dx, pe) {
    const b = this.b, p = this.p, d = this.d, corpo = tipo === 'joelho' || tipo === 'peito' || tipo === 'cabeca';
    const perfeito = q > .8 && Math.abs(dx) < .22, giro = corpo && Math.abs(pe.x) > .7;
    let Hh = 2.25 + (tipo === 'pealto' ? .95 : 0) + (tipo === 'cabeca' ? .15 : 0) + (perfeito ? 0 : (1 - q) * (Math.random() - .5) * d.jit);
    const vy = Math.sqrt(2 * d.G * Math.max(.9, Hh - b.y));
    let vx = clamp(dx * 3.2 * (1.15 - q) + (Math.random() - .5) * (1 - q) * 1.6 * d.jit, -4.5, 4.5);
    if (giro) vx = Math.sign(pe.x) * 2.4; if (tipo === 'calcanhar') vx -= p.dir * .8;
    b.vy = vy; b.vx = vx;
    // pontos
    this.seq++; this.stats.toques++; this.stats.maxSeq = Math.max(this.stats.maxSeq, this.seq);
    this.mult = Math.min(5, 1 + Math.floor(this.seq / 10));
    let pts = BASE[tipo] + (giro ? 30 : 0); const chave = tipo + (giro ? 'g' : '');
    if (chave === this.ultTipo) pts *= .5; if (perfeito) { pts *= 1.3; this.stats.perfeitos++; }
    this.ultTipo = chave; pts = Math.round(pts * this.mult); this.pts += pts;
    if (tipo !== 'pe') { this.stats.truques++; }
    this.stats.tipos[tipo] = (this.stats.tipos[tipo] || 0) + 1;
    const nome = (giro ? 'GIRO ' : '') + NOMES[tipo];
    const trick = tipo !== 'pe' || giro;
    this.on.evento((perfeito ? 'PERFEITO! ' : '') + (trick || perfeito ? nome : ''), perfeito || trick ? 'otimo' : 'bom', trick || perfeito ? pts : 0, this.mult);
    p.anim = { t: 0, tipo, dir: dx >= 0 ? 1 : -1, giro }; if (tipo === 'cabeca') p.hop = 1;
    Som.impulso(.4 + q * .5); if (trick) Som.truque(); this.poeira(b.x, 5, 40); this.estrelas(b.x, b.y, perfeito ? 10 : 4);
    for (const mk of [10, 25, 50, 100, 150]) if (this.seq === mk && !this.marcos.has(mk)) { this.marcos.add(mk); const bo = mk * 10; this.pts += bo; this.on.evento(mk + ' TOQUES!', 'otimo', bo, 1); this.torcida = 2.2; Som.aplauso(Math.min(1, mk / 50 + .3)); Som.fanfarra(2); this.flash = .25; }
  }
  poeira(xm, n, f) { for (let i = 0; i < n; i++) this.parts.push({ x: CX + xm * KX + (Math.random() - .5) * 10, y: GY + 2, vx: (Math.random() - .5) * f, vy: -Math.random() * f * .8, g: 140, l: .3 + Math.random() * .3, c: Math.random() < .5 ? '#f0dca0' : '#c8b078' }); }
  estrelas(xm, ym, n) { for (let i = 0; i < n; i++) this.parts.push({ x: CX + xm * KX, y: GY - ym * KX, vx: (Math.random() - .5) * 130, vy: (Math.random() - .5) * 130, g: 80, l: .3 + Math.random() * .25, c: Math.random() < .5 ? '#ffe840' : '#ffffff' }); }

  hud() {
    const s = Math.ceil(this.tempo), mm = Math.floor(s / 60), ss = ('0' + (s % 60)).slice(-2);
    return { pts: Math.round(this.pts), combo: this.mult, comboT: (this.seq % 10) / 10, v: (this.seq % 10) / 10, prog: clamp(1 - this.tempo / this.d.dur, 0, 1), pump: false, ar: false, giro: 0, perigo: 0, rotulo: 'RODADA ' + (this.idx + 1) + '/3 · ' + mm + ':' + ss, cbTxt: 'TOQUES ' + this.seq + (this.mult > 1 ? ' · x' + this.mult : ''), modo: this.modo };
  }

  // ---------- desenho ----------
  circ(g, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  montaFundo() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; this.fundoC = c;
    const ceu = ['#3a82d8', '#58a0e4', '#7cb8ec', '#a0cff0', '#c8e0e8', '#ecebc8', '#f8dc98', '#f8c070'], HZ = 130, bh = HZ / ceu.length;
    ceu.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh) + 1); if (i < ceu.length - 1) { g.fillStyle = ceu[i + 1]; const y0 = Math.floor((i + 1) * bh) - 2; for (let y = y0; y < y0 + 4; y++) for (let x = (y & 1); x < W; x += 2) g.fillRect(x, y, 1, 1); } });
    g.globalAlpha = .25; g.fillStyle = '#fff'; this.circ(g, 90, 112, 40); g.globalAlpha = .4; g.fillStyle = '#ffe8a0'; this.circ(g, 90, 112, 28); g.globalAlpha = 1; g.fillStyle = '#fff6c8'; this.circ(g, 90, 112, 19);
    for (const [x, y, w] of [[250, 24, 90], [370, 50, 70], [20, 44, 60]]) { g.fillStyle = '#fff'; g.fillRect(x, y, w, 7); g.fillRect(x + 10, y - 5, w - 30, 6); g.fillStyle = '#e4e8f4'; g.fillRect(x + 4, y + 7, w - 8, 3); }
    // colinas e árvores em duas camadas
    g.fillStyle = '#7aae78'; for (let x = 0; x < W; x += 2) { const h = 12 + Math.sin(x * .014) * 8 + Math.sin(x * .05) * 3; g.fillRect(x, HZ - h, 2, h + 40); }
    for (let i = 0; i < 22; i++) { const x = i * 23 + hash(i, 1) * 10, r = 9 + hash(i, 2) * 7; g.fillStyle = '#3f8a4a'; this.circ(g, x | 0, 118 - r + 6, r | 0); g.fillStyle = '#5ca85a'; this.circ(g, (x - 2) | 0, 116 - r + 6, (r - 3) | 0); g.fillStyle = '#6b4a2a'; g.fillRect(x | 0, 118, 3, 12); }
    // postes de luz e faixas
    for (const lx of [40, 440]) { g.fillStyle = '#4a5368'; g.fillRect(lx, 80, 3, 100); g.fillStyle = '#ffe9a0'; g.fillRect(lx - 5, 76, 13, 6); }
    // grama
    const verdes = ['#4aa05a', '#52ac62'];
    for (let y = 150; y < H; y++) { g.fillStyle = verdes[((y - 150) >> 4) & 1]; g.fillRect(0, y, W, 1); }
    for (let i = 0; i < 90; i++) { g.fillStyle = '#6cc070'; g.fillRect((hash(i, 3) * W) | 0, 154 + ((hash(i, 4) * 110) | 0), 2, 1); }
    // faixa de patrocinadores
    const cores = ['#ff3d6e', '#ffd23a', '#38e0e8', '#5ff08a'];
    for (let x = 0; x < W; x += 60) { g.fillStyle = cores[(x / 60) % 4]; g.fillRect(x + 2, 150, 56, 10); g.fillStyle = '#0f1d3a'; g.fillRect(x + 6, 154, 22, 2); g.fillRect(x + 32, 154, 14, 2); g.fillStyle = '#4a5368'; g.fillRect(x + 2, 160, 56, 2); }
    // área de areia da roda
    g.fillStyle = '#e8d49a'; for (let y = -26; y <= 26; y++) { const w = Math.floor(236 * Math.sqrt(Math.max(0, 1 - (y / 26) ** 2))); g.fillRect(CX - w, GY + 6 + y, w * 2, 1); }
    g.fillStyle = '#d8c080'; for (let y = -26; y <= 26; y += 3) { const w = Math.floor(236 * Math.sqrt(Math.max(0, 1 - (y / 26) ** 2))); g.fillRect(CX - w + 4, GY + 6 + y, w * 2 - 8, 1); }
    g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.ellipse(CX, GY + 6, 236, 26, 0, 0, 7); g.stroke();
    this.plateia = []; for (let i = 0; i < 62; i++) this.plateia.push({ x: 6 + i * 7.6, y: 166 + (i % 3) * 6 + ((hash(i, 6) * 3) | 0), c: ['#ff5a5a', '#ffd23a', '#5ad2ff', '#ffffff', '#ff9ad0', '#7aff9a'][i % 6], h: hash(i, 7) });
  }
  desenha() {
    const g = this.g, t = this.t, ox = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0, oy = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0;
    g.save(); g.translate(ox, oy);
    g.drawImage(this.fundoC, 0, 0);
    for (const q of this.plateia) { const pulo = this.torcida > 0 ? Math.abs(Math.sin(t * 9 + q.h * 6)) * 5 * Math.min(1, this.torcida) : Math.sin(t * 2 + q.h * 9) * .6; g.fillStyle = '#2a2236'; g.fillRect(Math.round(q.x), Math.round(q.y - pulo + 3), 5, 5); g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y - pulo + 3), 5, 3); g.fillStyle = '#f0b890'; g.fillRect(Math.round(q.x), Math.round(q.y - pulo), 5, 3); if (this.torcida > 0 && q.h > .5) { g.fillStyle = '#f0b890'; g.fillRect(Math.round(q.x) - 1, Math.round(q.y - pulo - 3), 1, 4); g.fillRect(Math.round(q.x) + 5, Math.round(q.y - pulo - 3), 1, 4); } }
    const p = this.p, b = this.b, px = CX + p.x * KX;
    // sombras
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(px - 11), GY + 4, 22, 3);
    const sw = Math.max(4, 12 - b.y * 2); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(Math.round(CX + b.x * KX - sw / 2), GY + 4, Math.round(sw), 2);
    // zona de acerto (dica sutil)
    if (this.modo === 'joga') { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(Math.round(px - (this.d.alcance + .35) * KX), GY + 8, Math.round((this.d.alcance + .35) * 2 * KX), 2); }
    this.jogador(g, t);
    for (const tr of this.trail) { g.globalAlpha = tr.t / .3; g.fillStyle = '#ffe840'; g.fillRect(Math.round(CX + tr.x * KX) - 1, Math.round(GY - tr.y * KX) - 1, 3, 3); } g.globalAlpha = 1;
    this.bola(g);
    for (const q of this.parts) { g.fillStyle = q.c; const s = q.l > .15 ? 2 : 1; g.fillRect(Math.round(q.x), Math.round(q.y), s, s); }
    g.restore();
    if (this.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + this.flash * .5 + ')'; g.fillRect(0, 0, W, H); }
  }
  bola(g) {
    const b = this.b, x = Math.round(CX + b.x * KX), y = Math.round(GY - b.y * KX - 6), r = 5;
    g.fillStyle = COR.contorno; this.circ(g, x, y, r + 1); g.fillStyle = '#d88a30'; this.circ(g, x, y, r); g.fillStyle = '#a85a1c';
    for (let i = 0; i < 3; i++) { const an = b.rot + i * 2.094; g.fillRect(Math.round(x + Math.cos(an) * 2.6) - 1, Math.round(y + Math.sin(an) * 2.6) - 1, 2, 2); }
    g.fillStyle = '#f4c060'; g.fillRect(x - 3, y - 3, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(x + Math.round(Math.cos(b.rot) * 1), y + Math.round(Math.sin(b.rot) * 1), 1, 1);
  }
  jogador(g, t) {
    const p = this.p, an = p.anim, k = an ? clamp(an.t / .34, 0, 1) : 0, tipo = an ? an.tipo : '', dir = an ? an.dir : p.dir;
    const s = this.sg; s.clearRect(0, 0, 72, 80); const ox = 36, oy = 70, ps = [], pele = '#f0a878', cam = '#ff5a8a', sho = '#2e6ad0';
    const corre = Math.abs(p.vx) > .6, sw = corre ? Math.sin(t * 16) * 4 : 0, puxa = Math.sin(k * Math.PI);
    let incl = 0, braco = 0, cabeY = 0; if (tipo === 'peito') incl = -dir * 3 * puxa; if (tipo === 'cabeca') cabeY = -2 * puxa;
    const quadril = oy - 24, ombro = quadril - 19 + (tipo === 'joelho' ? 1 : 0);
    // pernas
    let pa = [ox - 6 - sw, oy], pb = [ox + 6 + sw, oy]; // pés
    let joa = [ox - 6, quadril + 12], job = [ox + 6, quadril + 12];
    const perna = (lado) => { // lado: dir do chute
      if (tipo === 'pe' || tipo === 'pealto') return { f: [ox + dir * (6 + 10 * puxa), oy - 4 - 10 * puxa], j: [ox + dir * (5 + 4 * puxa), quadril + 12 - 4 * puxa] };
      if (tipo === 'calcanhar') return { f: [ox - dir * (4 + 8 * puxa), oy - 8 - 14 * puxa], j: [ox - dir * 2, quadril + 12] };
      if (tipo === 'joelho') return { f: [ox + dir * 5, oy - 10 - 6 * puxa], j: [ox + dir * (10 * puxa + 4), quadril + 6 - 3 * puxa] };
      return null;
    };
    const L = perna(dir);
    if (tipo === 'cruzado') { pa = [ox + 5 * (1 - puxa) + 3, oy]; pb = [ox - 5 * (1 - puxa) - 3, oy]; joa = [ox - 2, quadril + 12]; job = [ox + 2, quadril + 12]; if (puxa > .4) { pa = [ox + 6, oy - 5 * puxa]; pb = [ox - 6, oy - 5 * puxa]; } }
    const lado = dir > 0 ? 1 : 0, ativa = L;
    const fa = ativa && lado ? L.f : pa, ja = ativa && lado ? L.j : joa, fb = ativa && !lado ? L.f : pb, jb = ativa && !lado ? L.j : job;
    ps.push(['l', fa[0], fa[1], ja[0], ja[1], 5, pele], ['l', ja[0], ja[1], ox - 4, quadril, 5, pele], ['r', fa[0] - 4, fa[1] - 3, 9, 4, '#ffffff'], ['r', fa[0] - 4, fa[1] - 1, 9, 2, '#e8483a']);
    ps.push(['l', fb[0], fb[1], jb[0], jb[1], 5, pele], ['l', jb[0], jb[1], ox + 4, quadril, 5, pele], ['r', fb[0] - 4, fb[1] - 3, 9, 4, '#ffffff'], ['r', fb[0] - 4, fb[1] - 1, 9, 2, '#e8483a']);
    ps.push(['r', ox - 9, quadril - 4, 18, 12, sho], ['r', ox - 9, quadril - 4, 18, 2, '#ffffff'], ['r', ox - 1, quadril - 4, 2, 12, '#9ac0ff']);
    ps.push(['l', ox, quadril - 2, ox + incl, ombro + 2, 14, cam], ['r', ox - 7 + incl, ombro, 14, 3, '#ffa0c0']);
    const mao = (dx, dy) => { ps.push(['l', ox + incl + (dx < 0 ? -6 : 6), ombro + 4, ox + incl + dx, ombro + dy, 4, pele], ['r', ox + incl + dx - 2, ombro + dy - 2, 5, 5, '#f8c498']); };
    if (tipo === 'peito') { mao(-14, 2 - 4 * puxa); mao(14, 2 - 4 * puxa); } else if (tipo === 'cabeca') { mao(-12, -4); mao(12, -4); } else if (corre) { mao(-9, 12 + sw * .6); mao(9, 12 - sw * .6); } else { mao(-10, 10); mao(10, 10); }
    const hx = ox + incl * 1.4, hy = ombro - 8 + cabeY;
    ps.push(['r', hx - 6, hy - 6, 12, 13, pele], ['r', hx - 7, hy - 8, 14, 6, '#4a2a18'], ['r', hx - 7, hy - 5, 3, 7, '#4a2a18'], ['r', hx + 4, hy - 5, 3, 7, '#4a2a18'], ['r', hx - 4, hy, 3, 3, '#ffffff'], ['r', hx + 1, hy, 3, 3, '#ffffff'], ['r', hx - 3, hy + 1, 2, 2, '#102040'], ['r', hx + 2, hy + 1, 2, 2, '#102040'], ['r', hx - 2, hy + 5, 5, 1, '#a04030']);
    ps.push(['r', hx - 7, hy - 9, 14, 3, '#38e0e8']);
    for (const q of ps) { s.fillStyle = COR.contorno; if (q[0] === 'r') s.fillRect(q[1] - 1, q[2] - 1, q[3] + 2, q[4] + 2); else this.linha(s, q[1], q[2], q[3], q[4], q[5] + 2); }
    for (const q of ps) { s.fillStyle = q[q.length - 1]; if (q[0] === 'r') s.fillRect(q[1], q[2], q[3], q[4]); else this.linha(s, q[1], q[2], q[3], q[4], q[5]); }
    const esc = an && an.giro ? Math.cos(k * Math.PI * 2) : 1;
    g.save(); g.translate(Math.round(CX + p.x * KX), Math.round(GY + 4 - p.hop * 5)); g.scale(esc || .05, 1); g.drawImage(this.spr, -36, -70); g.restore();
  }
  linha(s, x0, y0, x1, y1, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i < n + 1; i++) s.fillRect(Math.round(lerp(x0, x1, i / n) - w / 2), Math.round(lerp(y0, y1, i / n) - w / 2), w, w); }
}
