// BMX — corrida de bicicleta em pista de terra com rampas e manobras (inspirado em California Games).
// Canvas 2D, pixel art 480x270, rolagem lateral com paralaxe.
import { Som } from './audio.js';

export const W = 480, H = 270;
const KS = 22, GY = 206, BX = 150, GSL = 9, GA = 12;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const wrap = a => ((a + 540) % 360) - 180;
const COR = { contorno: '#0f1d3a' };

export const BMD = {
  facil:   { nome: 'Fácil',   tol: 50, assist: 220, haz: .6, vmax: 12,   L: 420, kick: [.8, 1.3], ref: 4500, dur: 90 },
  normal:  { nome: 'Normal',  tol: 36, assist: 140, haz: 1,  vmax: 12,   L: 480, kick: [.9, 1.6], ref: 6500, dur: 85 },
  dificil: { nome: 'Difícil', tol: 26, assist: 80,  haz: 1.5, vmax: 12.5, L: 540, kick: [1, 1.9],  ref: 9000, dur: 80 },
};
const TEMAS = [
  { nome: 'TERRA', ceu: ['#4a9ee8', '#66b4ee', '#8cc8f2', '#b4dcf2', '#dcecde', '#f8e8b0'], longe: '#78a8cc', colina: '#5c9a62', copa: ['#3f8a4a', '#58a858'], grama: '#6dbb4a', terra: ['#c98a4a', '#b87a3c', '#a06a30'], sol: [380, 70], big: 0 },
  { nome: 'BOSQUE', ceu: ['#1e5a6e', '#2a7a80', '#3e9a88', '#68b890', '#a0cc94', '#d8dc98'], longe: '#4a8a7a', colina: '#2f6e4c', copa: ['#1f5a3a', '#2c7a48'], grama: '#4a9a44', terra: ['#9a6a40', '#855a34', '#704a2a'], sol: [90, 90], big: .15 },
  { nome: 'RAMPA GIGANTE', ceu: ['#4a2a8e', '#8a3a96', '#c8488e', '#f0607a', '#ff8a62', '#ffd078'], longe: '#8a4a8a', colina: '#a05a6a', copa: ['#7a4a5a', '#9a6a5a'], grama: '#c8a050', terra: ['#d8a060', '#c48a4c', '#a8723c'], sol: [300, 100], big: .5 },
];

export class BMX {
  get DIFS() { return BMD; } get TEMAS() { return TEMAS; } get NOMEP() { return { nh: 'NO HANDS', sup: 'SUPERMAN', tab: 'TABLETOP' }; }
  constructor(canvas) {
    this.cv = canvas; canvas.width = W; canvas.height = H;
    this.g = canvas.getContext('2d', { alpha: false }); this.g.imageSmoothingEnabled = false;
    this.on = { evento() {}, fim() {} };
    this.inp = { x: 0, y: 0, grab: false };
    this.spr = document.createElement('canvas'); this.spr.width = 88; this.spr.height = 72; this.sg = this.spr.getContext('2d'); this.sg.imageSmoothingEnabled = false;
    this.t = 0; this.parts = []; this.shake = 0; this.flash = 0; this.torcida = 0;
    this.comecar('normal', 0); this.modo = 'parado';
  }

  // ---------- pista ----------
  gera() {
    const d = this.d, rnd = rng(this.idx * 977 + 31 + d.L), th = this.TEMAS[this.idx % 3], ST = .1, hs = [], rocks = [], puds = [];
    const add = (len, fn) => { const n = Math.max(1, Math.round(len / ST)); for (let i = 0; i < n; i++) hs.push(fn((i + 1) / n)); };
    const pos = () => hs.length * ST;
    add(12, () => 0);
    while (pos() < d.L + 10) {
      add(lerp(9, 15, rnd()) / (d.haz > 1 ? 1.15 : 1), () => 0);
      const r = rnd();
      if (r < .42) { // rampa de salto
        const big = rnd() < th.big, hk = lerp(d.kick[0], d.kick[1], rnd()) * (big ? 1.4 : 1), lr = hk / .5, ld = hk / .55;
        add(lr, t => hk * t); add(ld, t => hk * (1 - t));
      } else if (r < .58) { const n = 3 + Math.floor(rnd() * 2), amp = lerp(.3, .45, rnd()); add(5 * n, t => amp * (1 - Math.cos(2 * Math.PI * t * n)) / 2); }
      else if (r < .66) { add(7, t => -.45 * (1 - Math.cos(2 * Math.PI * t)) / 2); }
      else if (r < .84) { if (rnd() < d.haz) { const x0 = pos(); add(6, () => 0); rocks.push({ x: x0 + 3, w: .4, h: .55 }); } else add(5, () => 0); }
      else { const x0 = pos(); add(4.5, () => 0); puds.push({ x0, x1: x0 + 4.5 }); }
    }
    add(40, () => 0);
    this.hs = hs; this.rocks = rocks; this.puds = puds; this.th = th;
  }
  ter(x) { const i = x / .1, k = Math.floor(i), f = i - k, hs = this.hs; if (k < 0) return 0; if (k >= hs.length - 1) return 0; return lerp(hs[k], hs[k + 1], f); }
  declB(x) { return (this.ter(x) - this.ter(x - .25)) / .25; }
  decl(x) { return (this.ter(x + .15) - this.ter(x - .15)) / .3; }

  // ---------- corrida ----------
  comecar(dif, idx) {
    this.dif = dif; this.d = this.DIFS[dif]; this.idx = idx; this.gera();
    this.modo = 'pronto'; this.pts = 0; this.combo = 1; this.chain = 0; this.comboT = 0; this.ultSig = ''; this.tt = 0;
    this.x = 0; this.y = 0; this.v = 0; this.vx = 0; this.vy = 0; this.air = false; this.a = 0; this.crank = 0; this.wrot = 0;
    this.lastTap = -9; this.cg = -1; this.carga = 0; this.invul = 0; this.fimT = 0; this.fimFeito = false; this.queda = null;
    this.camY = 0; this.cx = undefined; this.ar = null; this.parts = []; this.pose = ''; this.poseT = {};
    this.stats = { manobras: 0, quedas: 0, flips: 0, altMax: 0, perfeitos: 0, tempo: 0, terminou: false, poses: 0 };
    this.rochaPassada = 0;
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'rola'; this.v = 2; Som.apito(); } }
  parar() { this.modo = 'parado'; Som.calar(); }
  aperta(k) { if (k === 'A' && this.modo === 'rola' && !this.air) this.pedala(); }
  pedala() {
    const dt = this.tt - this.lastTap, vm = this.d.vmax; this.lastTap = this.tt;
    const g = (dt > .16 && dt < .7 ? 1 : .5) * 1.0; this.v += g * Math.max(0, 1 - this.v / vm) * 1.15; this.crank += .9;
    Som.surfe(this.v * 2, 0, 0);
  }
  pontua(texto, pts, cls) {
    const m = this.combo; this.pts += pts * m; this.comboT = 7; this.chain++; this.combo = Math.min(4, 1 + Math.floor(this.chain / 2));
    this.on.evento(texto, cls || 'bom', Math.round(pts * m), m);
  }

  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    if (this.modo !== 'parado') { let r = dt; while (r > 0) { const d = Math.min(r, 1 / 120); this.sim(d); r -= d; } }
    for (const p of this.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
    this.parts = this.parts.filter(p => p.l > 0);
    this.shake = Math.max(0, this.shake - 20 * dt); this.flash = Math.max(0, this.flash - 2 * dt); this.torcida = Math.max(0, this.torcida - dt);
    this.desenha();
  }
  sim(d) {
    const m = this.modo; if (m === 'pronto' || m === 'parado') return;
    this.invul = Math.max(0, this.invul - d);
    if (this.comboT > 0) { this.comboT -= d; if (this.comboT <= 0) { this.chain = 0; this.combo = 1; } }
    if (m === 'rola') {
      this.tt += d; if (this.tt >= this.d.dur) { this.fecha(false); return; }
      this.armado(d);
      if (this.air) this.voa(d); else this.chao(d);
      if (this.x >= this.d.L && m === 'rola') this.fecha(true);
    } else if (m === 'queda') { this.tt += d; this.cai(d); if (this.tt >= this.d.dur) this.fecha(false); }
    else if (m === 'fim') { this.fimT += d; this.x += this.v * d; this.y = this.ter(this.x); this.v = Math.max(0, this.v - 3 * d); if (this.fimT > 2 && !this.fimFeito) { this.fimFeito = true; this.modo = 'parado'; Som.calar(); this.on.fim({ pts: this.pts, stats: this.stats }); } }
  }
  fecha(ok) {
    this.modo = 'fim'; this.fimT = 0; this.fimFeito = false; this.stats.tempo = this.tt; this.stats.terminou = ok; this.air = false;
    const par = this.d.L / 7.5; let bonus = ok ? 300 + Math.max(0, par - this.tt) * 35 : 200 * clamp(this.x / this.d.L, 0, 1);
    this.pts += Math.round(bonus); this.torcida = 2.5; if (ok) { Som.fanfarra(2); Som.aplauso(.9); this.flash = .3; }
    this.on.evento(ok ? 'CHEGADA! +' + Math.round(bonus) : 'TEMPO ESGOTADO', ok ? 'otimo' : 'ruim', 0, 1); Som.calar();
  }
  armado(d) { // botão B: no chão carrega, ao soltar dá o salto
    const gr = this.inp.grab;
    if (!this.air) {
      if (this.cg < 0) { if (!gr) this.cg = 0; }
      else if (gr) { this.cg = Math.min(.6, (this.cg || 0) + d); this.carga = this.cg; }
      else { // soltou
        if (this.cg > 0 || this.hopPed) { const f = clamp(this.cg / .5, 0, 1); const hop = 4.2 + 2.8 * f; this.hopPed = false; this.decola(hop); this.cg = 0; this.carga = 0; }
        this.cg = 0; this.carga = 0;
      }
    } else { this.carga = 0; }
  }
  decola(hop) { const th = Math.atan(this.decl(this.x)); this.air = true; this.vx = this.v * Math.cos(th); this.vy = this.v * Math.sin(th) + hop; this.novoAr(Math.atan(this.decl(this.x)) / Math.PI * 180); Som.pulo(); }
  novoAr(a0) { this.ar = { t: 0, hmax: 0, rot: 0, poseT: { nh: 0, sup: 0, tab: 0 }, y0: this.y }; this.a = a0; this.pose = ''; }
  chao(d) {
    const th = Math.atan(this.decl(this.x)), p = this.d;
    // tombo (b) só se o botão B foi apertado antes: carregar. Gravidade na rampa, atrito
    this.v += -GSL * Math.sin(th) * d;
    const cr = this.inp.y < -.4 ? .7 : 1;
    this.v -= (.35 + .035 * Math.abs(this.v)) * cr * d; this.v = clamp(this.v, 0, p.vmax + 4);
    if (this.invul <= 0 || true) { // poças
      for (const q of this.puds) if (this.x > q.x0 && this.x < q.x1) { this.v *= 1 - 1.6 * d; if (this.v > 2 && Math.random() < .4) this.parts.push({ x: this.sx(this.x), y: this.sy(0), vx: (Math.random() - .3) * 60, vy: -40 - Math.random() * 40, g: 200, l: .4, c: '#bfe8ff' }); }
    }
    const nx = this.x + this.v * Math.cos(th) * d, ny = this.ter(nx);
    // decolagem: a trajetória balística passa acima do terreno
    const thb = Math.atan(this.declB(this.x)), vyg = this.v * Math.sin(thb), pred = this.y + vyg * d - .5 * GA * d * d;
    if (this.v > 1.5 && pred > ny + .004 && this.decl(nx) < this.decl(this.x) + .0001 && thb > -0.05) { this.x = nx; this.air = true; this.vx = this.v * Math.cos(thb); this.vy = vyg * (thb > .2 ? 1.3 : 1); this.novoAr(thb / Math.PI * 180); this.y = Math.max(this.y, ny); Som.pulo(); return; }
    this.x = nx; this.y = ny; this.a = th / Math.PI * 180; this.wrot += this.v * d / .33; this.crank += this.v * d * 1.6;
    if (this.v > 4 && Math.random() < .5) this.parts.push({ x: this.sx(this.x) - 12, y: this.sy(this.y) - 1, vx: -this.v * 6 * Math.random(), vy: -10 - Math.random() * 25, g: 90, l: .3 + Math.random() * .25, c: Math.random() < .5 ? '#d8b078' : '#b08850' });
    Som.surfe(this.v * 2.2, 0, 0);
    this.colide();
  }
  colide() {
    if (this.invul > 0) return;
    for (const r of this.rocks) if (Math.abs(this.x - r.x) < r.w + .25 && this.y - this.ter(this.x) < r.h - .08) { this.cair(r.nome || 'PEDRA!', r.x + 1.2); return; }
  }
  voa(d) {
    const A = this.ar; A.t += d;
    this.vy -= GA * d; this.x += this.vx * d; this.y += this.vy * d;
    const solo = this.ter(this.x); A.hmax = Math.max(A.hmax, this.y - A.y0, this.y - solo); this.stats.altMax = Math.max(this.stats.altMax, this.y - solo);
    // inclinação: stick X (direita = nariz para baixo)
    const sx = Math.abs(this.inp.x) > .3 ? this.inp.x : 0, th = Math.atan(this.decl(this.x)) / Math.PI * 180;
    if (sx) { const da = -sx * 380 * d; this.a += da; A.rot += da; }
    else if (Math.abs(wrap(this.a - th)) < 80) { const e = wrap(th - this.a), mx = this.d.assist * d * (this.inp.grab ? .35 : 1); this.a += clamp(e, -mx, mx); }
    // poses
    if (this.inp.grab) { const k = this.inp.y > .5 ? 'sup' : this.inp.y < -.5 ? 'tab' : 'nh'; this.pose = k; A.poseT[k] += d; } else this.pose = '';
    this.wrot += 3 * d; Som.surfe(0, 0, 0);
    this.colide();
    if (this.vy < 0 && this.y <= solo) this.pousa(solo);
  }
  pousa(solo) {
    const A = this.ar, th = Math.atan(this.decl(this.x)) / Math.PI * 180, err = Math.abs(wrap(this.a - th)), pequeno = A.hmax < .45, tol = this.d.tol * (pequeno ? 1.6 : 1);
    this.y = solo;
    if (err > tol) { this.cair(err > 100 ? 'DE CABEÇA!' : 'POUSO TORTO!', this.x); return; }
    const fl = Math.floor((Math.abs(A.rot) + 70) / 360), perfeito = err < 9;
    let melhor = '', mt = 0; for (const k of ['nh', 'sup', 'tab']) if (A.poseT[k] > mt) { mt = A.poseT[k]; melhor = k; }
    const pose = mt >= .3 ? melhor : '';
    if (!pequeno || fl || pose) {
      const baseP = { nh: 110, tab: 160, sup: 190 };
      let pts = 40 + 70 * Math.max(0, A.hmax) + (pose ? baseP[pose] * (.6 + .2 * Math.min(2, mt)) : 0) + 450 * fl + (fl > 1 ? 300 * (fl - 1) : 0);
      if (perfeito) pts *= 1.25;
      const sig = fl + '|' + pose; if (sig === this.ultSig) pts *= .5; this.ultSig = sig;
      const nomes = []; if (fl) nomes.push(fl > 1 ? fl + 'x ' + (A.rot > 0 ? 'BACKFLIP' : 'FRONTFLIP') : (A.rot > 0 ? 'BACKFLIP' : 'FRONTFLIP')); if (pose) nomes.push(this.NOMEP[pose]);
      const nome = nomes.length ? nomes.join(' + ') : 'AIR ' + A.hmax.toFixed(1) + 'm';
      if (A.hmax >= .45 || fl || pose) { this.stats.manobras++; this.stats.flips += fl; if (pose) this.stats.poses++; if (perfeito) this.stats.perfeitos++; this.pontua((perfeito ? 'LIMPO! ' : '') + nome, pts, fl || pose || perfeito ? 'otimo' : 'bom'); this.torcida = Math.max(this.torcida, fl ? 1.6 : .8); }
    }
    this.air = false; this.a = th; this.ar = null; this.pose = '';
    const sp = Math.hypot(this.vx, this.vy), proj = this.vx * Math.cos(th / 57.3) + this.vy * Math.sin(th / 57.3);
    this.v = clamp(Math.max(proj, this.vx * .8), 0, this.d.vmax + 3) * (1 - .1 * err / tol);
    this.cg = -1; Som.pouso(perfeito); this.shake = pequeno ? 1.5 : 3.5; this.poeira(14);
  }
  cair(motivo, xr) {
    this.queda = { t: 0, rot: 0, xr, rochaX: xr }; this.stats.quedas++; this.chain = 0; this.combo = 1; this.comboT = 0; this.ultSig = '';
    this.modo = 'queda'; this.air = false; this.ar = null; this.pose = ''; this.v = 0; this.shake = 7; this.flash = .35; Som.caiu(); Som.calar(); this.poeira(22);
    this.on.evento(motivo, 'ruim', 0, 1); this.y = Math.max(this.y, this.ter(this.x)); this.vyq = 4;
  }
  cai(d) {
    const q = this.queda; q.t += d; q.rot = Math.min(1, q.t / .7);
    this.vyq -= 14 * d; this.y = Math.max(this.ter(this.x), this.y + this.vyq * d);
    if (q.t > 1.5) { this.x = Math.max(this.x, q.xr || this.x); this.y = this.ter(this.x); this.modo = 'rola'; this.v = 2.5; this.queda = null; this.air = false; this.invul = .9; this.cg = -1; this.a = Math.atan(this.decl(this.x)) / Math.PI * 180; }
  }
  poeira(n) { for (let i = 0; i < n; i++) this.parts.push({ x: this.sx(this.x) + (Math.random() - .5) * 14, y: this.sy(this.y), vx: (Math.random() - .5) * 110, vy: -Math.random() * 80, g: 150, l: .3 + Math.random() * .35, c: Math.random() < .5 ? '#d8b078' : '#b08850' }); }
  sx(x) { return BX + (x - this.cx) * KS; } sy(y) { return GY - (y - this.camY) * KS; }

  hud() {
    const s = Math.floor(this.tt), mm = Math.floor(s / 60), ss = ('0' + (s % 60)).slice(-2), th = Math.atan(this.decl(this.x)) / Math.PI * 180;
    return { pts: Math.round(this.pts), combo: this.combo, comboT: clamp(this.comboT / 7, 0, 1), v: this.v / (this.d.vmax + 1), prog: clamp(this.x / this.d.L, 0, 1), pump: this.modo === 'rola' && !this.air && this.carga > .05, ar: this.air && !!this.ar && this.ar.hmax > .3, giro: -wrap(this.a - th), perigo: 0, rotulo: 'PISTA ' + (this.idx + 1) + '/3 · ' + this.TEMAS[this.idx % 3].nome + ' · ' + mm + ':' + ss, modo: this.modo };
  }

  // ---------- desenho ----------
  circ(g, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  elip(g, cx, cy, rx, ry) { for (let y = -ry; y <= ry; y++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  fundo() {
    const th = this.th, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const bh = 160 / th.ceu.length;
    th.ceu.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh) + 1); if (i < th.ceu.length - 1) { g.fillStyle = th.ceu[i + 1]; const y0 = Math.floor((i + 1) * bh) - 2; for (let y = y0; y < y0 + 4; y++) for (let x = (y & 1); x < W; x += 2) g.fillRect(x, y, 1, 1); } });
    const [sx, sy] = th.sol; g.globalAlpha = .25; g.fillStyle = '#fff'; this.circ(g, sx, sy, 34); g.globalAlpha = .4; g.fillStyle = '#ffe8a0'; this.circ(g, sx, sy, 24); g.globalAlpha = 1; g.fillStyle = '#fff6c8'; this.circ(g, sx, sy, 16);
    for (const [x, y, w] of [[60, 28, 80], [250, 44, 60], [400, 20, 70]]) { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x, y, w, 6); g.fillRect(x + 10, y - 4, w - 28, 5); }
    this.fundoC = c;
  }
  desenha() {
    if (!this.fundoC || this.fundoK !== this.idx + this.dif) { this.fundo(); this.fundoK = this.idx + this.dif; }
    const g = this.g, t = this.t, th = this.th;
    // câmera
    const alvoX = this.x; this.cx = this.cx === undefined ? alvoX : this.cx + (alvoX - this.cx) * .35;
    const alvoY = clamp(this.ter(this.x) * .75, -.4, 2.2); this.camY += (alvoY - this.camY) * .06;
    const ox = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0, oy = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0;
    g.save(); g.translate(ox, oy); g.drawImage(this.fundoC, 0, 0);
    const cpx = this.cx * KS, base = GY + this.camY * KS;
    // colinas distantes (paralaxe .08 e .2)
    g.fillStyle = th.longe; for (let x = 0; x < W; x += 2) { const q = x + cpx * .08, h = 52 + Math.sin(q * .011) * 16 + Math.sin(q * .037) * 6; g.fillRect(x, 160 - h + (base - GY) * .1, 2, h + 30); }
    g.fillStyle = th.colina; for (let x = 0; x < W; x += 2) { const q = x + cpx * .2, h = 26 + Math.sin(q * .02 + 2) * 12 + Math.sin(q * .06) * 3; g.fillRect(x, 168 - h + (base - GY) * .25, 2, h + 40); }
    // árvores
    const tc = 38, off = cpx * .4; for (let i = Math.floor(off / tc) - 1; i < (off + W) / tc + 1; i++) { if (hash(i, 5) < .35) continue; const x = Math.round(i * tc - off + hash(i, 1) * 14), r = 7 + Math.floor(hash(i, 2) * 6), by = 172 + (base - GY) * .4; g.fillStyle = '#5a3a22'; g.fillRect(x - 1, by - 10, 3, 12); g.fillStyle = th.copa[0]; this.circ(g, x, by - 14, r); g.fillStyle = th.copa[1]; this.circ(g, x - 2, by - 16, r - 3); }
    // cerca com público e faixas
    const fc = 54, fo = cpx * .65, by = 176 + (base - GY) * .65, cores = ['#ff3d6e', '#ffd23a', '#38e0e8', '#5ff08a'];
    for (let i = Math.floor(fo / fc) - 1; i < (fo + W) / fc + 1; i++) { const x = Math.round(i * fc - fo); g.fillStyle = cores[((i % 4) + 4) % 4]; g.fillRect(x, by, 50, 10); g.fillStyle = COR.contorno; g.fillRect(x + 4, by + 4, 18, 2); g.fillRect(x + 26, by + 4, 12, 2); g.fillStyle = '#556078'; g.fillRect(x, by + 10, 2, 8);
      for (let k = 0; k < 5; k++) { const hx = x + 3 + k * 9, hh = hash(i, k + 9), pul = this.torcida > 0 ? Math.abs(Math.sin(t * 9 + hh * 6)) * 4 : Math.sin(t * 2 + hh * 9) * .5; g.fillStyle = ['#ff5a5a', '#ffd23a', '#5ad2ff', '#fff', '#ff9ad0'][k]; g.fillRect(hx, Math.round(by - 7 - pul), 5, 4); g.fillStyle = '#f0b890'; g.fillRect(hx, Math.round(by - 11 - pul), 5, 4); } }
    // terreno
    const tex = th.terra;
    for (let sx = 0; sx < W; sx++) { const wx = this.cx + (sx - BX) / KS, y = this.ter(wx), sy = Math.round(GY - (y - this.camY) * KS); g.fillStyle = th.grama; g.fillRect(sx, sy, 1, 3); g.fillStyle = tex[0]; g.fillRect(sx, sy + 3, 1, 12); g.fillStyle = tex[1]; g.fillRect(sx, sy + 15, 1, 14); g.fillStyle = tex[2]; g.fillRect(sx, sy + 29, 1, H); if (((wx * 5) | 0) % 7 === 0) { g.fillStyle = tex[2]; g.fillRect(sx, sy + 6, 1, 2); } }
    // poças, pedras, largada e chegada
    for (const q of this.puds) { const a = this.sx(q.x0), b = this.sx(q.x1); if (b < 0 || a > W) continue; const yy = this.sy(0); g.fillStyle = '#3a78c8'; g.fillRect(Math.round(a), yy + 1, Math.round(b - a), 4); g.fillStyle = '#9ad0ff'; g.fillRect(Math.round(a) + 3, yy + 1, Math.round(b - a) - 6, 1); }
    this.desenhaObjs(g);
    this.portico(g, 2, 'LARGADA'); this.portico(g, this.d.L, 'CHEGADA');
    for (const p of this.parts) { g.fillStyle = p.c; const s = p.l > .15 ? 2 : 1; g.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
    this.ciclista(g, t);
    if (this.v > 9 && this.modo === 'rola') { g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { const x = ((i * 97 - t * 700) % 520 + 520) % 520 - 20, y = 120 + (i * 41 % 70); g.fillRect(x, y, 24, 1); } }
    g.restore();
    if (this.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + this.flash * .5 + ')'; g.fillRect(0, 0, W, H); }
  }
  desenhaObjs(g) {
    for (const r of this.rocks) { const x = Math.round(this.sx(r.x)); if (x < -20 || x > W + 20) continue; const y = Math.round(this.sy(this.ter(r.x))); g.fillStyle = COR.contorno; this.elip(g, x, y - 5, 11, 9); g.fillStyle = '#8a92a0'; this.elip(g, x, y - 5, 10, 8); g.fillStyle = '#aab2c0'; this.elip(g, x - 2, y - 8, 6, 4); g.fillStyle = '#6a7284'; g.fillRect(x - 3, y - 2, 12, 3); }
  }
  portico(g, xm, tipo) {
    const x = Math.round(this.sx(xm)); if (x < -30 || x > W + 30) return; const y = Math.round(this.sy(this.ter(xm)));
    g.fillStyle = COR.contorno; g.fillRect(x - 25, y - 62, 5, 62); g.fillRect(x + 21, y - 62, 5, 62); g.fillRect(x - 25, y - 66, 52, 14);
    g.fillStyle = '#e8eef8'; g.fillRect(x - 24, y - 61, 3, 61); g.fillRect(x + 22, y - 61, 3, 61);
    for (let i = 0; i < 13; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#101820' : '#ffffff'; g.fillRect(x - 24 + i * 4, y - 65 + j * 4, 4, 4); }
    if (tipo === 'CHEGADA') { g.fillStyle = '#ff3d6e'; g.fillRect(x - 24, y - 50, 48, 10); g.fillStyle = '#fff'; g.fillRect(x - 18, y - 46, 36, 2); }
  }
  ciclista(g, t) {
    const m = this.modo; let ang = this.a, rot = 0, y = this.y, crouch = .25, pose = this.pose, caiu = false;
    if (m === 'queda') { const q = this.queda; caiu = true; pose = ''; crouch = .9; rot = q.rot * 1.45 * (this.vyq > 0 ? 1 : 1); ang = q.t < .5 ? this.a - q.t * 300 : 0; }
    else if (this.air) { crouch = pose === 'sup' ? 0 : this.inp.grab ? .5 : .45; }
    else { crouch = this.carga > .05 ? .5 + this.carga : this.inp.y < -.4 ? .9 : this.v > 3 ? .45 + .3 * Math.abs(Math.sin(this.crank)) * .2 : .3; }
    this.desenhaSprite({ crouch: clamp(crouch, 0, 1.2), pose, crank: this.crank, wrot: this.wrot, caiu });
    const x = this.sx(this.x), yy = this.sy(y);
    g.fillStyle = 'rgba(0,0,0,.22)'; const alt = Math.max(0, this.y - this.ter(this.x)), sw = Math.max(8, 24 - alt * 6); g.fillRect(Math.round(x - sw / 2), Math.round(this.sy(this.ter(this.x))) + 1, Math.round(sw), 2);
    g.save(); g.translate(Math.round(x), Math.round(yy)); g.rotate((-ang + (caiu ? rot * 57.3 : 0)) * Math.PI / 180); if (caiu) g.translate(0, -rot * 5);
    g.drawImage(this.spr, -44, -60); g.restore();
  }
  desenhaSprite(o) {
    const s = this.sg; s.clearRect(0, 0, 88, 72); const ox = 44, oy = 60, ps = [], tab = o.pose === 'tab', sup = o.pose === 'sup';
    const R = [ox - 11, oy - 7], F = [ox + 11, oy - 7], B = [ox - 1, oy - 7], S = [ox - 4, oy - 18], Hd = [ox + 8, oy - 17], G = [ox + 10, oy - 23];
    const bike = '#ff6a2a', cs = o.crank;
    const roda = c => { if (tab) { ps.push(['e', c[0], c[1] + 2, 7, 3, '#2a2a38'], ['e', c[0], c[1] + 2, 5, 1, '#b8c4d8']); } else { ps.push(['c', c[0], c[1], 7, '#2a2a38'], ['c', c[0], c[1], 5, '#b8c4d8'], ['c', c[0], c[1], 4, '#3a4a68']); for (let k = 0; k < 3; k++) { const a = o.wrot + k * Math.PI / 3; ps.push(['k', c[0] - Math.cos(a) * 4, c[1] - Math.sin(a) * 4, c[0] + Math.cos(a) * 4, c[1] + Math.sin(a) * 4, 1, '#e8eef8']); } } };
    const cr = o.crouch; let hip = [ox - 5, oy - 23 + cr * 4], sh = [ox + 1 + cr * 2, oy - 38 + cr * 12], head = [sh[0] + 3, sh[1] - 6];
    if (sup) { hip = [ox - 13, oy - 27]; sh = [ox + 3, oy - 30]; head = [ox + 10, oy - 32]; }
    if (o.caiu) { hip = [ox - 5, oy - 14]; sh = [ox + 8, oy - 20]; head = [ox + 13, oy - 22]; }
    const fa = [B[0] + Math.cos(cs) * 5, B[1] + Math.sin(cs) * 5], fb = [B[0] - Math.cos(cs) * 5, B[1] - Math.sin(cs) * 5];
    let pa = fa, pb = fb; if (sup) { pa = [ox - 27, oy - 28]; pb = [ox - 26, oy - 24]; }
    const joelho = (h, f) => [(h[0] + f[0]) / 2 + (sup ? 0 : 4), (h[1] + f[1]) / 2 + (sup ? 1 : -2)];
    roda(R); roda(F);
    ps.push(['l', hip[0], hip[1], joelho(hip, pb)[0], joelho(hip, pb)[1], 4, '#1f2a6e'], ['l', joelho(hip, pb)[0], joelho(hip, pb)[1], pb[0], pb[1], 4, '#1f2a6e'], ['r', pb[0] - 2, pb[1] - 1, 6, 3, '#e8e8f0']);
    ps.push(['l', R[0], R[1], B[0], B[1], 2, bike], ['l', B[0], B[1], S[0], S[1], 2, bike], ['l', S[0], S[1], Hd[0], Hd[1], 2, bike], ['l', B[0], B[1], Hd[0], Hd[1], 2, bike], ['l', R[0], R[1], S[0], S[1], 2, bike], ['l', Hd[0], Hd[1], F[0], F[1], 2, '#c8d0e0'], ['l', Hd[0], Hd[1], G[0], G[1], 2, '#c8d0e0'], ['r', G[0] - 2, G[1] - 2, 5, 3, '#202030'], ['r', S[0] - 3, S[1] - 3, 7, 3, '#202030']);
    ps.push(['l', hip[0], hip[1], joelho(hip, pa)[0], joelho(hip, pa)[1], 4, '#2e3a8a'], ['l', joelho(hip, pa)[0], joelho(hip, pa)[1], pa[0], pa[1], 4, '#2e3a8a'], ['r', pa[0] - 2, pa[1] - 1, 6, 3, '#ffffff']);
    ps.push(['l', hip[0], hip[1], sh[0], sh[1], 8, '#38e0e8'], ['l', hip[0] + 1, hip[1] - 2, sh[0] + 1, sh[1] + 2, 3, '#a8f4f8']);
    let ha = G; if (o.pose === 'nh') ha = [sh[0] + 9, sh[1] - 9]; if (o.caiu) ha = [sh[0] + 6, sh[1] + 6];
    ps.push(['l', sh[0], sh[1] + 1, ha[0], ha[1], 3, '#f0a878'], ['r', ha[0] - 1, ha[1] - 1, 3, 3, '#f8c498']);
    if (o.pose === 'nh') ps.push(['l', sh[0] - 1, sh[1] + 1, sh[0] - 8, sh[1] - 8, 3, '#f0a878']);
    ps.push(['r', head[0] - 4, head[1] - 3, 9, 9, '#f0a878'], ['r', head[0] - 5, head[1] - 6, 11, 5, '#e83a3a'], ['r', head[0] + 3, head[1] - 4, 6, 2, '#e83a3a'], ['r', head[0] - 5, head[1] - 4, 11, 1, '#ffffff'], ['r', head[0] + 1, head[1], 2, 2, '#102040'], ['r', head[0] + 1, head[1] + 3, 3, 1, '#a04030']);
    for (const q of ps) { if (q[0] === 'k') continue; s.fillStyle = COR.contorno; const t = q[0]; if (t === 'r') s.fillRect(q[1] - 1, q[2] - 1, q[3] + 2, q[4] + 2); else if (t === 'c') this.circ(s, Math.round(q[1]), Math.round(q[2]), q[3] + 1); else if (t === 'e') this.elip(s, Math.round(q[1]), Math.round(q[2]), q[3] + 1, q[4] + 1); else this.linha(s, q[1], q[2], q[3], q[4], q[5] + 2); }
    for (const q of ps) { s.fillStyle = q[q.length - 1]; const t = q[0]; if (t === 'r') s.fillRect(q[1], q[2], q[3], q[4]); else if (t === 'c') this.circ(s, Math.round(q[1]), Math.round(q[2]), q[3]); else if (t === 'e') this.elip(s, Math.round(q[1]), Math.round(q[2]), q[3], q[4]); else this.linha(s, q[1], q[2], q[3], q[4], q[5]); }
  }
  linha(s, x0, y0, x1, y1, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i < n + 1; i++) s.fillRect(Math.round(lerp(x0, x1, i / n) - w / 2), Math.round(lerp(y0, y1, i / n) - w / 2), w, w); }
}
