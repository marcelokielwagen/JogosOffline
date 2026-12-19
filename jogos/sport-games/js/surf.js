// SURF — motor 2D em pixel art (visual Super Nintendo / Mega Drive) + física da onda.
// Visão da praia: a onda quebra da esquerda para a direita e o surfista corre à frente da espuma.
import { Som } from './audio.js';

export const W = 480, H = 270, HZ = 112, BASE = 206, SX = 196, KX = 6, KY = 21;
const D2R = Math.PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

export const DIFS = {
  facil:   { nome: 'Fácil',   H: 2.5, wp: 8.4,  tube: .55, tol: 75, assist: 1,  foam: -1.8, drag: .0046, dur: 50, ref: 900 },
  normal:  { nome: 'Normal',  H: 3.1, wp: 10.4, tube: .8,  tol: 52, assist: .3, foam: -1.1, drag: .0056, dur: 55, ref: 1350 },
  dificil: { nome: 'Difícil', H: 3.8, wp: 12.4, tube: 1,   tol: 36, assist: 0,  foam: -.6,  drag: .0064, dur: 60, ref: 1900 },
};

// ---------- paleta (cores vivas, poucas faixas, tramado nas bordas) ----------
const C = {
  ceu: ['#1763d1', '#2279e0', '#3590ec', '#4fa8f4', '#74c0f8', '#9cd4f8', '#c4e6f2', '#f2f0d0'],
  mar: ['#d4ecee', '#a6dcea', '#5cc8e0', '#22aed0', '#1496bd', '#0e82aa'],
  face: ['#effffd', '#c2f7ee', '#80e8d4', '#36d0c8', '#16aac2', '#0e86ac', '#0a6894', '#084a78'],
  cav: ['#0a4468', '#06304f', '#042138', '#021526'],
  frente: ['#18b0d4', '#129cc4', '#0d86ae', '#0a7098', '#075a80'],
  contorno: '#0f1d3a',
};

export class Surf {
  constructor(canvas) {
    this.cv = canvas; canvas.width = W; canvas.height = H;
    this.g = canvas.getContext('2d', { alpha: false }); this.g.imageSmoothingEnabled = false;
    this.on = { evento() {}, fim() {} };
    this.inp = { x: 0, y: 0, grab: false };
    this.time = 0; this.mode = 'demo'; this.d = DIFS.normal;
    this.spr = document.createElement('canvas'); this.spr.width = 72; this.spr.height = 72; this.sg = this.spr.getContext('2d');
    this.parts = []; this.fx = []; this.trail = [];
    this.nuvens = [0, 1, 2, 3, 4, 5, 6].map(i => ({ x: i * 190 + hash(i, 1) * 80, y: 14 + hash(i, 2) * 56, t: i % 3, v: 1.5 + hash(i, 3) * 2.5 }));
    this.gaivotas = [0, 1, 2].map(i => ({ x: 80 + i * 150, y: 40 + i * 14, f: i }));
    this.montar();
    this.novaOnda('normal', 0); this.mode = 'demo'; this.pronto = false;
  }

  // ---------- fundos pré-desenhados ----------
  montar() {
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
    // céu em faixas com tramado
    [this.ceuC, this.cg] = mk(W, HZ);
    const n = C.ceu.length, bh = HZ / n;
    for (let i = 0; i < n; i++) {
      this.cg.fillStyle = C.ceu[i]; this.cg.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh) + 1);
      if (i < n - 1) { this.cg.fillStyle = C.ceu[i + 1]; const y0 = Math.floor((i + 1) * bh) - 2; for (let y = y0; y < y0 + 4; y++) for (let x = (y & 1); x < W; x += 2) this.cg.fillRect(x, y, 1, 1); }
    }
    // sol
    const sx = 372, sy = 52;
    for (const [r, c, a] of [[40, '#ffffff', .1], [32, '#fff6c0', .16], [25, '#ffe680', .3]]) { this.cg.globalAlpha = a; this.cg.fillStyle = c; this.pxCirculo(this.cg, sx, sy, r); }
    this.cg.globalAlpha = 1; this.cg.fillStyle = '#fff8d8'; this.pxCirculo(this.cg, sx, sy, 17); this.cg.fillStyle = '#ffffff'; this.pxCirculo(this.cg, sx - 3, sy - 3, 10);
    // nuvens (3 formatos)
    this.nuvC = [0, 1, 2].map(t => {
      const [c, g] = mk(96, 36), blobs = [[[18, 22, 12], [34, 15, 15], [54, 18, 14], [72, 23, 11], [46, 24, 14]], [[16, 24, 10], [32, 18, 13], [50, 22, 12], [64, 25, 8]], [[20, 23, 11], [40, 14, 14], [60, 22, 12], [78, 26, 9], [48, 25, 12]]][t];
      g.fillStyle = '#c3dcf0'; for (const [x, y, r] of blobs) this.pxCirculo(g, x, y + 2, r);
      g.fillStyle = '#ffffff'; for (const [x, y, r] of blobs) this.pxCirculo(g, x, y - 1, r - 1);
      g.fillStyle = '#e6f2fb'; for (const [x, y, r] of blobs) this.pxCirculo(g, x + 1, y + 3, r - 4);
      g.clearRect(0, 30, 96, 6); g.fillStyle = '#d6e8f6'; g.fillRect(8, 30, 70, 1);
      return c;
    });
    // mar de fundo (do horizonte até a base da onda)
    [this.marC, this.mg] = mk(W, BASE - HZ + 2);
    const mh = BASE - HZ, mb = C.mar.length;
    for (let i = 0; i < mb; i++) {
      const y0 = Math.floor(i * mh / mb); this.mg.fillStyle = C.mar[i]; this.mg.fillRect(0, y0, W, Math.ceil(mh / mb) + 2);
      if (i < mb - 1) { this.mg.fillStyle = C.mar[i + 1]; const yy = Math.floor((i + 1) * mh / mb) - 2; for (let y = yy; y < yy + 4; y++) for (let x = (y & 1); x < W; x += 2) this.mg.fillRect(x, y, 1, 1); }
    }
  }
  pxCirculo(g, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }

  // ---------- onda ----------
  novaOnda(dif, idx) {
    const d = this.d = DIFS[dif];
    this.w = { t: 0, xb: 0, H: d.H * (.92 + .16 * Math.random()) * (1 + .04 * idx), wp0: d.wp * (1 + .03 * idx), wp: d.wp, ph: Math.random() * 6.28, tube: d.tube * (.8 + .2 * Math.random()), dur: d.dur };
    this.x = 8; this.s = .3; this.v = this.w.wp * 1.5; this.phi = 0; this.vxs = 1; this.face = 1;
    this.pts = 0; this.combo = 1; this.chain = 0; this.comboT = 0; this.pump = null; this.pumpCool = 0; this.topFlag = false; this.cutT = 0; this.cutCool = 0;
    this.tubeT = 0; this.emTubo = false; this.air = null; this.wipe = null; this.fimT = 0; this.lean = 0; this.tilt = 0; this.sdot = 0;
    this.stats = { tubos: 0, tuboTempo: 0, tuboMax: 0, aereos: 0, quedas: 0, impulsos: 0, giroMax: 0 };
    this.fimLanc = false; this.fimLanc = false; this.trail = []; this.parts = []; this.cx = this.x; this.shake = 0; this.flash = 0; this.demoT = 0;
  }
  comecar(dif, idx) { this.novaOnda(dif, idx); this.mode = 'pronto'; this.pronto = true; this.readyT = 0; }
  soltar() { this.mode = 'ride'; Som.apito(); }
  parar() { this.mode = 'demo'; this.pronto = false; this.novaOnda('normal', 0); Som.calar(); }

  forma(x) {
    const w = this.w, g = x - w.xb, env = 1 - .85 * sstep(w.dur - 6, w.dur, w.t);
    const v = 1 + .07 * Math.sin(x * .21 + w.ph) + .04 * Math.sin(x * .057 + w.ph * 2);
    let h, c = 0, foam = 0;
    if (g < 0) { h = w.H * .3 * Math.exp(g / 9) + .15; foam = 1; }
    else {
      const sh = .35 + .65 * Math.exp(-Math.max(0, g - 14) / 30);
      h = w.H * (.3 + .7 * sstep(0, 3.5, g)) * sh * v;
      c = w.tube * Math.exp(-(((g - 4.6) / 4.6) ** 2)) * sstep(0, 1.2, g);
      foam = 1 - sstep(0, 2.4, g);
    }
    return { g, h: Math.max(.15, h * env * (1 + .4 * c)), c: c * env, foam };
  }
  poder(g) { return g < 0 ? .1 : (.25 + .75 * sstep(0, 3, g)) * (.45 + .55 * Math.exp(-Math.max(0, g - 14) / 30)); }

  // ---------- entrada do jogador ----------
  aperta(qual) {
    if (this.mode === 'ride') {
      if (qual === 'pump') this.fazImpulso();
      else if (qual === 'jump') this.pular();
    }
  }
  fazImpulso() {
    if (this.pump) {
      const q = clamp(1 - Math.abs(this.pump.t - .2) / .3, 0, 1);
      if (q > .05) {
        const f = this.forma(this.x), P = Math.min(1, this.poder(f.g) + .3);
        this.v = Math.min(32, this.v + (2.2 + 4.5 * q) * P); this.pump = null; this.stats.impulsos++;
        this.pontua(q > .75 ? 'IMPULSO PERFEITO!' : 'IMPULSO', 40 + 80 * q, q > .75 ? 'otimo' : 'bom'); Som.impulso(q);
        this.rajada(10 + q * 12, 1.4); return;
      }
    }
    this.v = Math.max(3, this.v - .6); Som.falha();
  }
  pular() {
    const f = this.forma(this.x);
    if (this.s > .72 && this.phi > 4 * D2R && !(f.c > .4)) {
      const perfeito = this.s > .9;
      const vy = 5.6 + .16 * this.v * Math.sin(this.phi) + (perfeito ? 1.4 : 0);
      this.air = { h: 0, vy, spin: 0, spinV: 0, grab: 0, hmax: 0, vx: this.v * Math.cos(this.phi), t: 0 };
      this.mode = 'air'; Som.pulo(); this.rajada(16, 2); this.shake = 3;
    }
  }

  // ---------- pontos ----------
  pontua(texto, pts, cls) {
    const m = this.combo; this.pts += pts * m; this.comboT = 4.5; this.chain++; this.combo = Math.min(4, 1 + Math.floor(this.chain / 2));
    this.on.evento(texto, cls || 'bom', Math.round(pts * m), m);
  }
  rajada(n, f) {
    const p = this.tela(this.x, this.s);
    for (let i = 0; i < n; i++) this.parts.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 90 * f - 20, vy: -Math.random() * 90 * f - 10, l: .5 + Math.random() * .5, c: Math.random() < .3 ? '#aef2f4' : '#ffffff' });
  }
  tela(x, s) { const f = this.forma(x); return { x: SX + (x - this.cx) * KX, y: BASE - s * f.h * KY, f }; }

  // ---------- simulação ----------
  update(dt) {
    dt = Math.min(dt, 1 / 20); this.time += dt;
    let rest = dt; while (rest > 0) { const d = Math.min(rest, 1 / 90); this.passo(d); rest -= d; }
    this.camera(dt); this.desenha(dt);
  }
  passo(dt) {
    const w = this.w, m = this.mode;
    if (m === 'pronto') { this.readyT += dt; return; }
    w.t += dt; w.wp = w.wp0 * (1 + .14 * Math.sin(w.t * .31 + w.ph) + .05 * Math.sin(w.t * .9 + w.ph));
    w.xb += w.wp * dt;
    if (m === 'demo') {
      this.demoT += dt; const g = this.x - w.xb;
      this.inp.y = Math.sin(this.demoT * 1.1) * .85; this.inp.x = g > 9 ? -.9 : g < 3 ? .6 : 0;
      this.ride(dt, true);
      if (w.t > 40 || this.mode !== 'demo') { const k = this.d; this.novaOnda('normal', 0); this.mode = 'demo'; }
    } else if (m === 'ride') this.ride(dt, false);
    else if (m === 'air') this.noAr(dt);
    else if (m === 'wipe') this.caindo(dt);
    else if (m === 'fim') { this.ride(dt, true, true); this.fimT += dt; if (this.fimT > 1.4) { this.mode = 'parado'; this.on.fim({ tipo: 'fim', pts: this.pts, stats: this.stats }); Som.calar(); } }
    if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) { this.chain = 0; this.combo = 1; } }
  }

  ride(dt, auto, coast) {
    const w = this.w, d = this.d, I = coast ? { x: 0, y: 0 } : this.inp, demo = this.mode === 'demo';
    const f = this.forma(this.x), g = f.g, P = this.poder(g);
    const prev = this.phi, phiT = I.y * 52 * D2R, rate = (3.8 - this.v * .045) * dt;
    this.phi += clamp(phiT - this.phi, -rate, rate);
    const tuck = Math.max(0, I.x), cut = Math.max(0, -I.x);
    const slope = .35 + .65 * Math.pow(this.s, 1.2);
    let dv = -27 * P * slope * Math.sin(this.phi) + 3.5 * P * (1 + .3 * tuck) - d.drag * (1 - .28 * tuck) * this.v * this.v;
    if (this.s < .1) dv -= 3 * (1 - this.s / .1);
    dv -= 2 * cut;
    if (this.v < w.wp * 1.05) dv += d.assist * 3.5;
    this.v = clamp(this.v + dv * dt, 3, 32);
    const k = cut > 0 ? lerp(1, -.5, cut) : 1, vx = this.v * Math.cos(this.phi) * k;
    this.x += vx * dt; this.vxs = lerp(this.vxs, vx, 1 - Math.exp(-8 * dt));
    this.sdot = this.v * Math.sin(this.phi) * .55 / Math.max(1.4, f.h * 1.75);
    this.s += this.sdot * dt;
    if (this.s <= 0) { this.s = 0; this.sdot = Math.max(0, this.sdot); if (this.phi < 0) this.phi = lerp(this.phi, 0, 4 * dt); }
    if (this.s >= .985) { this.s = .985; this.sdot = Math.min(0, this.sdot); this.v = Math.max(3, this.v - 5 * dt); this.topFlag = true; }
    this.lean = lerp(this.lean, clamp(-(this.phi - prev) / dt * .25, -1, 1), 1 - Math.exp(-10 * dt));
    this.tuckV = tuck; this.cutV = cut;
    if (coast) return;

    // espuma pegou? lábio acertou?
    if (!demo && g < d.foam) return this.cair('espuma');
    if (demo && g < .5) this.x = w.xb + 2;
    const lipS = 1 - .34 * f.c;
    if (!demo && f.c > .35 && this.s > lipS - .04) return this.cair('lábio');
    // impulso: janela abre quando a curva de baixo vira para cima
    this.pumpCool -= dt;
    if (this.s < .5 && prev < -.02 && this.phi >= -.02 && this.pumpCool <= 0) { this.pump = { t: 0 }; this.pumpCool = .5; }
    if (this.pump) { this.pump.t += dt; if (this.pump.t > .5) this.pump = null; }
    // manobras
    if (this.s < .55) this.topFlag = false;
    if (this.topFlag && this.s > .7 && this.phi < -.08) { this.topFlag = false; this.pontua('TOP TURN', 80 + this.v * 4, 'bom'); this.rajada(18, 1.8); this.shake = 2; Som.truque(); }
    this.cutCool -= dt;
    if (cut > .5) { this.cutT += dt; if (this.cutT > .35 && this.cutCool <= 0) { this.cutCool = 1.6; this.pontua('CUTBACK', 70 + this.v * 2, 'bom'); this.rajada(14, 1.5); } } else if (cut < .2) this.cutT = 0;
    const dentro = f.c > .4 && this.s < lipS - .08 && g > .2;
    if (dentro) {
      if (!this.emTubo) { this.emTubo = true; this.pontua('TUBO!', 60, 'otimo'); Som.tubo(); }
      this.tubeT += dt; this.pts += 60 * (1 + f.c) * dt;
    } else if (this.emTubo) {
      this.emTubo = false;
      if (this.tubeT > .9) { this.stats.tubos++; this.stats.tuboTempo += this.tubeT; this.stats.tuboMax = Math.max(this.stats.tuboMax, this.tubeT); this.pontua('BARREL ' + this.tubeT.toFixed(1) + 's!', 140 * this.tubeT, 'otimo'); Som.truque(); }
      this.tubeT = 0;
    }
    this.pts += this.v * .3 * dt;
    // respingos e marca na água
    this.trilha(dt);
    Som.surfe(this.v, Math.abs(this.phi), dentro ? 1 : 0);
    this.perigo = clamp(1 - (g - d.foam) / 4, 0, 1);
    if (!demo && w.t >= w.dur) { this.mode = 'fim'; this.fimT = 0; this.pontua('ONDA COMPLETA!', 200, 'otimo'); Som.aplauso(.8); }
  }
  trilha(dt) {
    this.trT = (this.trT || 0) - dt;
    if (this.trT <= 0) { this.trT = .035; this.trail.push({ x: this.x, s: this.s, t: .9 }); if (this.trail.length > 40) this.trail.shift(); }
    const p = this.tela(this.x, this.s);
    if (Math.random() < this.v * .03 * (.4 + Math.abs(this.phi) * 1.6)) this.parts.push({ x: p.x - 8 * this.face, y: p.y + 2, vx: -this.face * (25 + Math.random() * 40), vy: -20 - Math.random() * 40, l: .35 + Math.random() * .3, c: '#ffffff' });
  }

  noAr(dt) {
    const a = this.air, I = this.inp, d = this.d, w = this.w;
    a.t += dt; a.vy -= 15 * dt; a.h += a.vy * dt; a.hmax = Math.max(a.hmax, a.h); this.x += a.vx * dt;
    const alvo = Math.abs(I.x) > .3 ? Math.sign(I.x) * 520 : 0;
    a.spinV += clamp(alvo - a.spinV, -1500 * dt, 1500 * dt) * (alvo ? 1 : .35); a.spin += a.spinV * dt;
    if (this.inp.grab) { a.grab += dt; }
    this.stats.giroMax = Math.max(this.stats.giroMax, Math.abs(a.spin));
    Som.surfe(0, 0, 0);
    const g = this.x - w.xb;
    if (a.vy < 0 && a.h <= 0) {
      a.h = 0; const f = this.forma(this.x);
      let e = ((a.spin % 360) + 540) % 360 - 180; e = Math.abs(e);
      if (g < d.foam) return this.cair('espuma');
      if (f.c > .45) return this.cair('lábio');
      if (e > d.tol) return this.cair('pouso');
      const perfeito = e < 16, giros = Math.round(Math.abs(a.spin) / 360);
      let pts = 100 + a.hmax * 40 + giros * 240 + a.grab * 90; if (perfeito) pts *= 1.4;
      this.stats.aereos++;
      const nome = giros >= 1 ? 'AÉREO ' + giros * 360 + '!' : 'AÉREO!';
      this.pontua(perfeito ? 'POUSO PERFEITO! ' + nome : nome, pts, giros || perfeito ? 'otimo' : 'bom');
      this.mode = 'ride'; this.air = null; this.s = .82; this.phi = -.4; this.v = Math.min(32, this.v * .98 + (perfeito ? 2.5 : 1)); this.topFlag = false;
      Som.pouso(perfeito); this.rajada(24, 2.2); this.shake = 4;
    }
  }

  cair(motivo) {
    if (this.mode === 'wipe') return;
    const p = this.tela(this.x, this.s), a = this.air;
    this.wipe = { x: p.x, y: p.y - (a ? a.h * KY : 0), vx: (this.vxs || 10) * KX * .5, vy: -90, rot: 0, rv: (Math.random() < .5 ? -1 : 1) * 9, t: 0, motivo, bx: p.x, by: p.y, bvx: 40, bvy: -140 };
    this.mode = 'wipe'; this.air = null; this.stats.quedas++; this.chain = 0; this.combo = 1; this.comboT = 0; this.pump = null;
    this.rajada(40, 3); this.shake = 8; this.flash = .5; Som.caiu(); Som.calar();
    this.on.evento(motivo === 'lábio' ? 'ENGOLIDO PELO LÁBIO!' : motivo === 'espuma' ? 'PEGOU A ESPUMA!' : 'POUSO RUIM!', 'ruim', 0, 1);
  }
  caindo(dt) {
    const k = this.wipe; k.t += dt; k.vy += 330 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.rv * dt;
    k.bvy += 330 * dt; k.bx += k.bvx * dt; k.by += k.bvy * dt;
    if (k.y > BASE + 14) { k.y = BASE + 14; k.vy *= -.25; k.vx *= .85; k.rv *= .9; if (Math.random() < .5) this.parts.push({ x: k.x, y: k.y, vx: (Math.random() - .5) * 60, vy: -60, l: .4, c: '#fff' }); }
    if (k.by > BASE + 22) { k.by = BASE + 22; k.bvy *= -.2; k.bvx *= .8; }
    k.x -= this.w.wp * KX * dt * .6;
    if (k.t > 2.2 && !this.fimLanc) { this.fimLanc = true; this.mode = 'parado'; this.on.fim({ tipo: 'queda', motivo: k.motivo, pts: this.pts, stats: this.stats }); }
  }

  camera(dt) {
    const alvo = this.mode === 'wipe' ? this.cx + this.w.wp * dt * .6 : this.x + (this.mode === 'pronto' ? 0 : 1.5);
    this.cx = this.mode === 'wipe' ? this.cx + this.w.wp * dt : lerp(this.cx, alvo, 1 - Math.exp(-10 * dt));
    this.shake = Math.max(0, this.shake - 20 * dt); this.flash = Math.max(0, this.flash - dt);
    for (const p of this.parts) { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; p.x -= this.w.wp * KX * dt * .3; }
    this.parts = this.parts.filter(p => p.l > 0 && p.y < H + 4);
    for (const t of this.trail) t.t -= dt; this.trail = this.trail.filter(t => t.t > 0);
    if (this.mode === 'wipe' || this.mode === 'parado') this.fimLanc = this.mode === 'parado' ? this.fimLanc : this.fimLanc;
  }

  // ---------- estado para a tela ----------
  hud() {
    const f = this.forma(this.x), a = this.air;
    return { pts: Math.round(this.pts), combo: this.combo, comboT: clamp(this.comboT / 4.5, 0, 1), v: this.v / 32, prog: clamp(this.w.t / this.w.dur, 0, 1), pump: !!this.pump, pumpT: this.pump ? this.pump.t : 0, ar: !!a, giro: a ? a.spin : 0, tol: this.d.tol, perigo: this.perigo || 0, tubo: this.emTubo ? 1 : 0, g: f.g, modo: this.mode, tuboT: this.tubeT, topo: this.s > .72 && this.phi > 0 };
  }

  // ---------- desenho ----------
  desenha(dt) {
    const g = this.g, t = this.time, cx = this.cx;
    const ox = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0, oy = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0;
    g.save(); g.translate(ox, oy);
    // céu + sol
    g.drawImage(this.ceuC, 0, 0);
    // nuvens (paralaxe lenta)
    for (const n of this.nuvens) { const px = ((n.x - cx * KX * .03 - t * n.v) % (W + 140) + W + 140) % (W + 140) - 100; g.drawImage(this.nuvC[n.t], Math.round(px), Math.round(n.y)); }
    this.montanhas(g, cx);
    // mar de fundo
    g.drawImage(this.marC, 0, HZ);
    this.brilhoMar(g, t, cx);
    for (const gv of this.gaivotas) this.gaivota(g, gv, t, cx);
    this.onda(g, t);
    this.aguaFrente(g, t, cx);
    this.espuma(g, t, cx);
    // marca na onda
    for (const k of this.trail) { const p = this.tela(k.x, k.s); g.fillStyle = k.t > .5 ? '#ffffff' : '#bff4f4'; g.fillRect(Math.round(p.x), Math.round(p.y + 3), 2, 1); }
    this.surfista(g, t);
    this.cortina(g, t);
    // partículas
    for (const p of this.parts) { g.fillStyle = p.c; const s = p.l > .25 ? 2 : 1; g.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
    g.restore();
    this.efeitos(g, t);
  }

  montanhas(g, cx) {
    // duas cordilheiras com paralaxe + ilha com palmeiras
    for (const [seed, par, cor, luz, alt] of [[1, .04, '#7fb0d6', '#9cc6e4', 20], [2, .09, '#4f8fb2', '#6aa8c6', 13]]) {
      const off = cx * KX * par;
      for (let px = 0; px < W; px += 2) {
        const wx = (px + off) * .018 + seed * 10;
        const h = Math.max(0, (Math.sin(wx) * .5 + Math.sin(wx * 2.3 + 1) * .3 + Math.sin(wx * 5.1 + seed) * .12 + .35) * alt);
        if (h < 1) continue;
        g.fillStyle = cor; g.fillRect(px, Math.round(HZ - h), 2, Math.round(h) + 1);
        g.fillStyle = luz; g.fillRect(px, Math.round(HZ - h), 2, 1);
      }
    }
    // ilha com palmeiras
    const ix = ((((300 - cx * KX * .12) % 900) + 900) % 900) - 180;
    if (ix > -60 && ix < W + 60) {
      g.fillStyle = '#2f6e58'; for (let i = -26; i <= 26; i++) { const h = Math.round(Math.sqrt(Math.max(0, 1 - (i / 27) ** 2)) * 7); g.fillRect(ix + i, HZ - h, 1, h + 1); }
      g.fillStyle = '#ecd9a0'; g.fillRect(ix - 24, HZ - 1, 49, 2);
      for (const [dx, hh] of [[-10, 14], [2, 18], [12, 12]]) {
        g.fillStyle = '#6b4a2a'; for (let k = 0; k < hh; k++) g.fillRect(ix + dx + Math.round(Math.sin(k * .2) * 1.5), HZ - 6 - k, 2, 1);
        const tx = ix + dx + 1, ty = HZ - 6 - hh; g.fillStyle = '#1f8a4c';
        for (const [a, b] of [[-7, 2], [-5, -2], [0, -4], [5, -2], [7, 2], [-3, 4], [3, 4]]) { g.fillRect(tx + a, ty + b, 3, 1); g.fillRect(tx + a * .6, ty + b * .6, 2, 1); }
      }
    }
  }
  brilhoMar(g, t, cx) {
    // reflexo do sol e pontinhos de luz
    for (let i = 0; i < 70; i++) {
      const y = HZ + 3 + Math.floor(hash(i, 4) * (BASE - HZ - 6)), prof = (y - HZ) / (BASE - HZ);
      let x = ((hash(i, 5) * W * 2 - cx * KX * (.18 + prof * .25) - t * (4 + prof * 6)) % W + W) % W;
      const tw = Math.sin(t * 3 + i * 1.7); if (tw < -.2) continue;
      g.fillStyle = Math.abs(x - 372) < 40 ? '#fff6c0' : '#bff0f6'; g.fillRect(Math.round(x), y, 2 + Math.round(prof * 3), 1);
    }
  }
  gaivota(g, gv, t, cx) {
    const x = ((gv.x - cx * KX * .15 + t * 16) % (W + 60) + W + 60) % (W + 60) - 30, y = gv.y + Math.sin(t * 1.3 + gv.f * 2) * 5, f = Math.floor(t * 5 + gv.f) % 2;
    g.fillStyle = '#ffffff'; g.fillRect(x, y, 3, 1); g.fillRect(x + 3, y + (f ? -2 : 1), 3, 1); g.fillRect(x - 3, y + (f ? -2 : 1), 3, 1); g.fillRect(x + 6, y + (f ? -3 : 2), 2, 1); g.fillRect(x - 5, y + (f ? -3 : 2), 2, 1);
  }

  // coluna a coluna: face, cavidade do tubo e espuma
  onda(g, t) {
    const cx = this.cx;
    for (let px = 0; px < W; px++) {
      const wx = cx + (px - SX) / KX, f = this.forma(wx);
      f.hp = f.h * KY; this.col = null;
      if (f.g < -.0) { continue; }
      const top = Math.round(BASE - f.hp), n = C.face.length;
      const curt = f.c > .12 ? f.hp * .34 * f.c : 0, tubeTop = top + Math.round(curt);
      const rip = Math.sin(wx * .9 + t * 2.2) * 1.2;
      // costas da onda (mar de fundo até a crista): já está no fundo; desenha só a face
      let y = top;
      // faixas da face (de cima para baixo), com tramado nas divisas
      const alturaFaixa = (BASE - top) / n;
      for (let i = 0; i < n; i++) {
        const y0 = Math.round(top + i * alturaFaixa + (i ? rip * (i < 4 ? 1 : .6) : 0)), y1 = Math.round(top + (i + 1) * alturaFaixa + (i + 1 < n ? rip * ((i + 1) < 4 ? 1 : .6) : 0));
        if (y1 <= y0) continue;
        g.fillStyle = C.face[i]; g.fillRect(px, y0, 1, y1 - y0);
        if (i + 1 < n && (px & 1)) { g.fillStyle = C.face[i + 1]; g.fillRect(px, y1 - 1, 1, 1); }
        if (!(px & 1) && i > 0) { g.fillStyle = C.face[i - 1]; g.fillRect(px, y0, 1, 1); }
      }
      // espuma na base conforme a onda começa a quebrar
      if (f.foam > 0) { const fh = Math.round(f.foam * f.hp * .55); g.fillStyle = '#f4ffff'; g.fillRect(px, BASE - fh, 1, fh); g.fillStyle = '#c8f0f6'; if (hash(px, Math.floor(t * 6)) > .5) g.fillRect(px, BASE - fh - 1, 1, 2); }
      // cavidade do tubo
      if (f.c > .12) {
        const cavTop = tubeTop + 1, cavBot = BASE - Math.round(f.hp * .06);
        const m = C.cav.length;
        for (let i = 0; i < m; i++) {
          const a = Math.round(lerp(cavTop, cavBot, i / m)), b = Math.round(lerp(cavTop, cavBot, (i + 1) / m));
          g.globalAlpha = clamp(f.c * 1.6, 0, 1); g.fillStyle = C.cav[Math.min(m - 1, i < m - 1 ? i : m - 1)]; g.fillRect(px, a, 1, b - a);
        }
        g.globalAlpha = 1;
        // luz no fundo do tubo (saída)
        const al = Math.sin(wx * .5 + t) * .5 + .5; if (f.c > .5 && al > .7) { g.fillStyle = '#0f6a8a'; g.fillRect(px, cavTop + Math.round((cavBot - cavTop) * .45), 1, 1); }
      }
      // linha de luz na crista
      g.fillStyle = '#ffffff'; g.fillRect(px, top, 1, 1); if (px & 1) g.fillRect(px, top + 1, 1, 1);
    }
  }
  // lábio que cai por cima do tubo (desenhado depois do surfista)
  cortina(g, t) {
    const cx = this.cx;
    for (let px = 0; px < W; px++) {
      const wx = cx + (px - SX) / KX, f = this.forma(wx); if (f.g < 0 || f.c < .12) continue;
      const hp = f.h * KY, top = Math.round(BASE - hp), bot = top + Math.round(hp * .34 * f.c), gancho = Math.round(f.c * 5 * (1 + Math.sin(wx * 1.3 + t * 3) * .2));
      g.fillStyle = '#d8fbf6'; g.fillRect(px, top, 1, 2);
      g.fillStyle = '#70e0d2'; g.fillRect(px, top + 2, 1, Math.max(0, Math.round((bot - top) * .45)));
      g.fillStyle = '#2cb8c4'; g.fillRect(px, top + 2 + Math.round((bot - top) * .45), 1, Math.max(0, Math.round((bot - top) * .55) - 1));
      g.fillStyle = '#ffffff'; g.fillRect(px, bot, 1, 2 + (px & 1)); if ((px & 3) === 0) g.fillRect(px, bot + 2, 1, gancho > 2 ? 2 : 1);
      if (hash(px, Math.floor(t * 8)) > .93) { g.fillStyle = '#ffffff'; g.fillRect(px, bot + 3, 1, 3); }
    }
  }
  espuma(g, t, cx) {
    // massa de espuma atrás do ponto de quebra e saia de espuma na frente
    const xbPx = SX + (this.w.xb - cx) * KX;
    for (let px = 0; px < W; px++) {
      const wx = cx + (px - SX) / KX, gg = wx - this.w.xb;
      if (gg > 2.4) continue;
      const k = gg < 0 ? 1 : 1 - gg / 2.4, alt = Math.round((gg < 0 ? (this.w.H * .3 * Math.exp(gg / 9) + .15) * KY : this.forma(wx).h * KY * .15) * (gg < 0 ? 1 : k));
      const saia = Math.round((4 + 16 * Math.exp(Math.min(gg, 0) / 14)) * (gg < 0 ? 1 : k));
      const n1 = hash(px, Math.floor(t * 7)), n2 = hash(px * 3, Math.floor(t * 5));
      g.fillStyle = '#ffffff'; g.fillRect(px, BASE - alt, 1, alt + saia - Math.floor(n1 * 4));
      g.fillStyle = '#d6f3f8'; g.fillRect(px, BASE + saia - 4 - Math.floor(n2 * 3), 1, 2 + Math.floor(n1 * 3));
      if (gg < 0) {
        g.fillStyle = '#ffffff'; g.fillRect(px, BASE - alt - Math.floor(n2 * 4 + 1), 1, 1 + Math.floor(n1 * 3));
        if (n1 > .8) { g.fillStyle = '#a9e4ee'; g.fillRect(px, BASE - Math.floor(alt * n2), 1, 2); }
      }
    }
    // jato de espuma onde a onda quebra
    const bx = Math.round(xbPx);
    if (bx > -30 && bx < W + 30) {
      const hh = Math.round(this.w.H * KY * .8);
      for (let i = 0; i < 22; i++) { const a = hash(i, Math.floor(t * 9)), b = hash(i, 9 + Math.floor(t * 9)); g.fillStyle = a > .4 ? '#ffffff' : '#c8f0f6'; g.fillRect(bx + Math.round((a - .35) * 26), BASE - Math.round(b * hh), 2, 2); }
    }
  }
  aguaFrente(g, t, cx) {
    const nb = C.frente.length, alt = (H - BASE) / nb;
    for (let i = 0; i < nb; i++) { g.fillStyle = C.frente[i]; g.fillRect(0, Math.round(BASE + i * alt), W, Math.ceil(alt) + 1); if (i) { g.fillStyle = C.frente[i - 1]; const y = Math.round(BASE + i * alt); for (let x = (y & 1); x < W; x += 2) g.fillRect(x, y, 1, 1); } }
    for (let i = 0; i < 46; i++) {
      const y = BASE + 5 + Math.floor(hash(i, 7) * (H - BASE - 8)), prof = (y - BASE) / (H - BASE);
      const x = ((hash(i, 8) * W * 2 - cx * KX * (1 + prof * .6) + Math.sin(t * 1.5 + i) * 4) % (W + 20) + W + 20) % (W + 20) - 10;
      if (Math.sin(t * 2.5 + i * 2.1) < -.3) continue;
      g.fillStyle = prof > .5 ? '#7fdcec' : '#a4ecf4'; g.fillRect(Math.round(x), y, 3 + Math.round(prof * 6), 1);
    }
  }

  // ---------- surfista em pixel art ----------
  surfista(g, t) {
    const m = this.mode; if (m === 'parado' && !this.wipe) return;
    const k = this.wipe;
    if (m === 'wipe' || (m === 'parado' && k)) {
      this.desenhaSprite({ crouch: .8, spread: 1, lean: 0, grab: 0, caiu: true });
      g.save(); g.translate(Math.round(k.x), Math.round(k.y)); g.rotate(k.rot); g.drawImage(this.spr, -36, -50); g.restore();
      this.desenhaPrancha(g, k.bx, k.by, k.rot * .6);
      return;
    }
    let sx, sy, tilt, esc = 1, crouch, spread = .6, grab = 0;
    const p = this.tela(this.x, this.s);
    sx = p.x; sy = p.y - 1;
    if (m === 'air') { sy -= this.air.h * KY; esc = Math.cos(this.air.spin * D2R); crouch = .55; spread = 1; grab = this.inp.grab ? 1 : 0; this.tilt = lerp(this.tilt, 0, .1); tilt = this.tilt; }
    else {
      const aim = clamp(Math.atan2(-this.sdot * p.f.h * KY, Math.abs(this.vxs * KX) + 8), -.8, .8);
      this.tilt = lerp(this.tilt, aim, .2); tilt = this.tilt;
      crouch = .25 + .5 * (this.tuckV || 0) + .3 * Math.abs(Math.sin(this.phi)) + (this.emTubo ? .25 : 0); spread = .55 + .3 * (this.pump ? 1 : 0);
    }
    const dir = this.vxs < -.3 ? -1 : 1; this.face = lerp(this.face, dir, .25);
    if (m === 'pronto') { crouch = .3 + Math.sin(t * 3) * .05; sy += Math.sin(t * 2) * 1.5; }
    this.desenhaSprite({ crouch, spread, lean: this.lean, grab });
    g.save(); g.translate(Math.round(sx), Math.round(sy)); g.rotate(tilt * (this.face < 0 ? -1 : 1));
    const fx = m === 'air' ? esc : this.face; g.scale((fx || .05) * .85, .85); g.drawImage(this.spr, -36, -50); g.restore();
    // aro do impulso
    if (this.pump && m === 'ride') { const q = clamp(1 - Math.abs(this.pump.t - .2) / .3, 0, 1); g.strokeStyle = q > .75 ? '#ffe840' : '#ffffff'; g.lineWidth = 1; const r = 22 - this.pump.t * 20; g.strokeRect(Math.round(sx - r), Math.round(sy - r * .5 - 8), Math.round(r * 2), Math.round(r)); }
  }
  desenhaPrancha(g, x, y, rot) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(rot); g.fillStyle = C.contorno; g.fillRect(-22, -3, 44, 6); g.fillStyle = '#ffd23a'; g.fillRect(-21, -2, 42, 3); g.fillStyle = '#e8701a'; g.fillRect(-21, 1, 42, 1); g.restore(); }
  desenhaSprite(p) {
    const s = this.sg; s.clearRect(0, 0, 72, 72); s.imageSmoothingEnabled = false;
    const ox = 36, oy = 50;                                   // ponto de apoio dos pés
    const ps = [];
    const L = 15 * (1 - .32 * p.crouch), joelho = 3 + 5 * p.crouch, quadril = oy - 4 - L;
    const ombro = quadril - 13 * (1 - .12 * p.crouch), cab = ombro - 7, lean = p.lean * 4 + (p.caiu ? 0 : 0);
    const fx = [ox - 7, ox + 7];
    if (!p.caiu) {
      // prancha (vista lateral): contorno + cor + listra
      ps.push(['r', ox - 22, oy - 3, 44, 6, C.contorno], ['r', ox - 21, oy - 2, 42, 3, '#ffd23a'], ['r', ox - 21, oy + 1, 42, 1, '#e8701a'], ['r', ox - 6, oy - 2, 12, 1, '#ffffff'], ['r', ox + 21, oy - 4, 3, 2, '#ffd23a'], ['r', ox + 21, oy - 5, 2, 1, C.contorno]);
    }
    const pe = p.caiu ? [ox - 6, ox + 6] : fx;
    // pernas
    for (let i = 0; i < 2; i++) { const dx = i ? 1 : -1; ps.push(['l', pe[i], oy - 4, pe[i] + dx * joelho, oy - 4 - L * .5, 3, '#e8a070'], ['l', pe[i] + dx * joelho, oy - 4 - L * .5, ox + dx * 3 + lean, quadril, 3, '#e8a070'], ['r', pe[i] - 2, oy - 4, 5, 2, '#f2d0a8']); }
    // bermuda
    ps.push(['r', ox - 6 + lean * .3, quadril - 3, 12, 8, '#ff3d6e'], ['r', ox - 6 + lean * .3, quadril, 12, 2, '#ffffff'], ['r', ox - 1 + lean * .3, quadril - 3, 2, 8, '#ffe840']);
    // tronco
    ps.push(['l', ox + lean * .3, quadril - 2, ox + lean, ombro + 1, 10, '#f0a878'], ['r', ox - 5 + lean, ombro - 1, 10, 3, '#f8c498']);
    // braços
    const sp = p.spread; for (let i = 0; i < 2; i++) { const dx = i ? 1 : -1, hx = ox + lean + dx * (6 + 9 * sp), hy = p.grab ? oy - 5 : ombro + 3 + (1 - sp) * 11 - sp * 7 * (1 + p.lean * -dx * .5); ps.push(['l', ox + lean + dx * 5, ombro + 1, p.grab && i ? ox + 12 : hx, p.grab && i ? oy - 5 : hy, 3, '#f0a878'], ['r', (p.grab && i ? ox + 12 : hx) - 1, (p.grab && i ? oy - 5 : hy) - 1, 3, 3, '#f8c498']); }
    // cabeça
    ps.push(['r', ox - 4 + lean * 1.3, cab - 3, 9, 9, '#f0a878'], ['r', ox - 4 + lean * 1.3, cab - 4, 9, 4, '#4a2a18'], ['r', ox - 5 + lean * 1.3, cab - 3, 2, 6, '#4a2a18'], ['r', ox - 2 + lean * 1.3, cab + 1, 2, 2, '#ffffff'], ['r', ox + 2 + lean * 1.3, cab + 1, 2, 2, '#ffffff'], ['r', ox - 1 + lean * 1.3, cab + 1, 1, 2, '#102040'], ['r', ox + 3 + lean * 1.3, cab + 1, 1, 2, '#102040'], ['r', ox - 1 + lean * 1.3, cab + 4, 4, 1, '#a04030']);
    // contorno (passe 1) e cor (passe 2)
    for (const q of ps) {
      if (q[5] === C.contorno || q[0] === 'r' && q[5] === C.contorno) continue;
      s.fillStyle = C.contorno;
      if (q[0] === 'r') s.fillRect(q[1] - 1, q[2] - 1, q[3] + 2, q[4] + 2); else this.linhaPx(s, q[1], q[2], q[3], q[4], q[5] + 2);
    }
    for (const q of ps) { s.fillStyle = q[q.length - 1]; if (q[0] === 'r') s.fillRect(q[1], q[2], q[3], q[4]); else this.linhaPx(s, q[1], q[2], q[3], q[4], q[5]); }
  }
  linhaPx(s, x0, y0, x1, y1, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) s.fillRect(Math.round(lerp(x0, x1, i / n) - w / 2), Math.round(lerp(y0, y1, i / n) - w / 2), w, w); }

  efeitos(g, t) {
    // escurece dentro do tubo; borda de perigo quando a espuma chega perto
    if (this.emTubo) { const gr = g.createRadialGradient(W / 2, H * .55, 60, W / 2, H * .55, 260); gr.addColorStop(0, 'rgba(0,20,40,0)'); gr.addColorStop(1, 'rgba(0,16,34,.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (this.perigo > .4 && this.mode === 'ride') { g.fillStyle = 'rgba(255,255,255,' + (this.perigo * .25 * (.6 + .4 * Math.sin(t * 20))) + ')'; g.fillRect(0, 0, 14, H); }
    if (this.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + this.flash + ')'; g.fillRect(0, 0, W, H); }
    // linhas de velocidade
    if (this.mode === 'ride' && this.v > 20) { g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 6; i++) { const y = 20 + hash(i, Math.floor(t * 12)) * 200, x = hash(i, 3 + Math.floor(t * 12)) * W; g.fillRect(Math.round(x), Math.round(y), 18, 1); } }
  }
}
