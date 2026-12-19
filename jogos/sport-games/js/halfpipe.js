// HALF-PIPE — skate em rampa em U (inspirado em California Games). Canvas 2D, pixel art 480x270.
// Você bombeia no fundo da rampa, sobe a parede, voa, gira, agarra e pousa para os juízes.
import { Som } from './audio.js';

export const W = 480, H = 270;
const GY = 232, KS = 24, CX = 240, G = 11, GA = 15, VMAX = 14.5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
const D2R = Math.PI / 180;

export const HPD = {
  facil:   { nome: 'Fácil',   R: 3.4, F: 3.0, tol: 75, zona: 2.5, atrito: .35, ref: 1800, dur: 45 },
  normal:  { nome: 'Normal',  R: 3.8, F: 3.2, tol: 52, zona: 2.0, atrito: .5,  ref: 3000, dur: 45 },
  dificil: { nome: 'Difícil', R: 4.2, F: 3.2, tol: 36, zona: 1.6, atrito: .7,  ref: 4200, dur: 45 },
};
const GIRO_PTS = [0, 150, 400, 800, 1400, 2200, 3200];
const COR = { contorno: '#0f1d3a', madeira: ['#d09450', '#bb7e3c'], conc: ['#9aa6b8', '#8794a8', '#7686a0'] };

export class HalfPipe {
  constructor(canvas) {
    this.cv = canvas; canvas.width = W; canvas.height = H;
    this.g = canvas.getContext('2d', { alpha: false }); this.g.imageSmoothingEnabled = false;
    this.on = { evento() {}, fim() {} };
    this.inp = { x: 0, y: 0, grab: false };
    this.spr = document.createElement('canvas'); this.spr.width = 72; this.spr.height = 72; this.sg = this.spr.getContext('2d'); this.sg.imageSmoothingEnabled = false;
    this.t = 0; this.parts = []; this.shake = 0; this.flash = 0; this.torcida = 0;
    this.comecar('normal', 0); this.modo = 'parado';
  }

  // ---------- geometria da rampa ----------
  get meia() { return this.d.F + this.d.R; }
  get umax() { return this.d.F + this.d.R * Math.PI / 2; }
  ponto(u) {
    const a = Math.abs(u), s = u < 0 ? -1 : 1, { F, R } = this.d;
    if (a <= F) return { x: u, y: 0, th: 0 };
    const f = Math.min(Math.PI / 2, (a - F) / R);
    return { x: s * (F + R * Math.sin(f)), y: R * (1 - Math.cos(f)), th: f };
  }
  alturaEm(x) { const a = Math.abs(x), { F, R } = this.d; if (a <= F) return { y: 0, f: 0 }; const f = Math.asin(clamp((a - F) / R, 0, 1)); return { y: R * (1 - Math.cos(f)), f }; }
  px(x) { return CX + x * KS; } py(y) { return GY - y * KS; }

  // ---------- corrida ----------
  comecar(dif, idx) {
    this.dif = dif; this.d = HPD[dif]; this.idx = idx;
    this.montaFundo();
    this.modo = 'pronto'; this.tempo = this.d.dur; this.pts = 0; this.combo = 1; this.chain = 0; this.comboT = 0; this.ultSig = '';
    this.u = -this.umax + .02; this.v = 0; this.dir = 1; this.bombeou = false; this.fimT = 0;
    this.ar = null; this.queda = null; this.hold = 0; this.flipPend = false; this.ang = 0;
    this.stats = { manobras: 0, quedas: 0, giroMax: 0, altMax: 0, grabs: 0, flips: 0 };
    this.parts = []; this.ultAr = 0; this.ult = null; this.trail = [];
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'rola'; this.v = .5; Som.apito(); } }
  parar() { this.modo = 'parado'; Som.calar(); }
  aperta(k) { if (k === 'A' && this.modo === 'rola') this.bombeia(); }

  bombeia() {
    const z = this.d.zona, p = this.ponto(this.u);
    if (Math.abs(this.u) <= z && !this.bombeou) {
      const q = 1 - Math.abs(this.u) / z, agach = this.inp.y < -.4;
      const s = Math.sign(this.v) || this.dir, b = (1.6 + 3.0 * q) * (agach ? 1.25 : 1);
      this.v = clamp(this.v + s * b, -VMAX, VMAX); this.bombeou = true; this.stats.bombeios = (this.stats.bombeios || 0) + 1;
      const bp = 15 + 35 * q; this.pts += bp; this.on.evento(q > .75 ? 'BOMBEIO PERFEITO!' : 'BOMBEIO', q > .75 ? 'otimo' : 'bom', Math.round(bp), 1); Som.impulso(q); this.poeira(this.u, 8, 60);
    } else { this.v -= Math.sign(this.v || 1) * .5; Som.falha(); }
  }
  pontua(texto, pts, cls) {
    const m = this.combo; this.pts += pts * m; this.comboT = 6; this.chain++; this.combo = Math.min(4, 1 + Math.floor(this.chain / 2));
    this.on.evento(texto, cls || 'bom', Math.round(pts * m), m);
  }

  // ---------- simulação ----------
  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    if (this.modo !== 'parado') { let r = dt; while (r > 0) { const d = Math.min(r, 1 / 120); this.sim(d); r -= d; } }
    for (const p of this.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
    this.parts = this.parts.filter(p => p.l > 0);
    this.shake = Math.max(0, this.shake - 20 * dt); this.flash = Math.max(0, this.flash - 2 * dt); this.torcida = Math.max(0, this.torcida - dt);
    this.desenha();
  }
  sim(d) {
    const m = this.modo;
    if (m === 'pronto' || m === 'parado') return;
    if (this.comboT > 0) { this.comboT -= d; if (this.comboT <= 0) { this.chain = 0; this.combo = 1; } }
    if (m === 'rola' || m === 'ar') { this.tempo -= d; if (this.tempo <= 0 && m === 'rola') { this.tempo = 0; this.acaba(); return; } this.tempo = Math.max(0, this.tempo); }
    if (m === 'rola') this.rola(d);
    else if (m === 'ar') this.voa(d);
    else if (m === 'queda') this.cai(d);
    else if (m === 'fim') { this.fimT += d; this.rola(d, true); if (this.fimT > 1.8 && !this.fimFeito) { this.fimFeito = true; this.modo = 'parado'; Som.calar(); this.on.fim({ pts: this.pts, stats: this.stats }); } }
  }
  acaba() { this.modo = 'fim'; this.fimT = 0; this.fimFeito = false; this.torcida = 2; Som.aplauso(.7); this.on.evento('TEMPO!', 'otimo', 0, 1); }

  rola(d, solto) {
    const p = this.ponto(this.u), s = this.u < 0 ? -1 : 1, atr = this.d.atrito;
    // gravidade ao longo da superfície, atrito de rolamento e leve arrasto
    this.v += -G * Math.sin(p.th) * s * d;
    this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), atr * d) + this.v * Math.abs(this.v) * .004 * d;
    this.v = clamp(this.v, -VMAX, VMAX);
    this.u += this.v * d;
    if (Math.abs(this.v) > .4) this.dir = this.v > 0 ? 1 : -1;
    if (Math.abs(this.u) > this.d.zona + .8) this.bombeou = false;
    // faíscas das rodas
    if (Math.abs(this.v) > 5 && Math.random() < .5) { const q = this.ponto(this.u); this.parts.push({ x: this.px(q.x), y: this.py(q.y), vx: -this.dir * 30 * Math.random(), vy: -20 - Math.random() * 30, g: 120, l: .2, c: Math.random() < .5 ? '#ffe840' : '#ffffff' }); }
    if (!solto) Som.surfe(Math.abs(this.v) * 2.2, 0, 0);
    // saiu pela borda: decola
    if (!solto && Math.abs(this.u) >= this.umax) {
      const q = this.ponto(this.umax), sg = this.u < 0 ? -1 : 1, vv = Math.abs(this.v);
      if (vv < .8) { this.u = sg * (this.umax - .02); this.v = -sg * .3; return; }
      this.ar = { x: sg * this.meia, y: this.d.R, vx: -sg * (.6 + .08 * vv), vy: vv * .97, spin: 0, spinV: 0, grabT: 0, flipN: 0, flipT: -1, hmax: 0, t: 0, lado: sg, grabbing: false, ang0: -sg * 1.25 };
      this.modo = 'ar'; this.hold = 0; Som.pulo(); this.shake = 2; this.poeira(q.x, 10, 70);
    }
    this.inputsB(d, false);
  }
  inputsB(d, ar) {
    // botão MANOBRA: segurar = agarrar; toque rápido = kickflip
    if (this.inp.grab) { this.hold += d; if (ar && this.ar && this.hold > .22) { if (!this.ar.grabbing) { this.ar.grabbing = true; this.stats.grabs++; Som.truque(); } this.ar.grabT += d; } }
    else { if (this.hold > 0 && this.hold < .22 && ar && this.ar && this.ar.flipT < 0 && this.ar.t < this.ar.vy0T - .5) { this.ar.flipT = 0; this.ar.flipN++; this.stats.flips++; Som.truque(); } this.hold = 0; if (this.ar) this.ar.grabbing = false; }
  }
  voa(d) {
    const a = this.ar; if (a.t === 0) { a.vy0T = 2 * a.vy / GA; }
    a.t += d; a.vy -= GA * d; a.y += a.vy * d; a.x += a.vx * d; a.hmax = Math.max(a.hmax, a.y - this.d.R);
    const alvo = Math.abs(this.inp.x) > .3 ? Math.sign(this.inp.x) * 540 : 0;
    a.spinV += clamp(alvo - a.spinV, -1800 * d, 1800 * d) * (alvo ? 1 : .4); a.spin += a.spinV * d;
    this.stats.giroMax = Math.max(this.stats.giroMax, Math.abs(a.spin)); this.stats.altMax = Math.max(this.stats.altMax, a.hmax);
    if (a.flipT >= 0) { a.flipT += d; if (a.flipT > .55) a.flipT = -2; }
    this.inputsB(d, true); Som.surfe(0, 0, 0);
    const sup = this.alturaEm(a.x);
    if (a.vy < 0 && a.y <= sup.y) this.pousa(sup);
  }
  pousa(sup) {
    const a = this.ar, sg = a.x < 0 ? -1 : 1; a.y = sup.y;
    const e = Math.abs(a.spin - 180 * Math.round(a.spin / 180));
    if (a.flipT >= 0 || e > this.d.tol) { this.cair(e > this.d.tol ? 'POUSO TORTO!' : 'CAIU NO MEIO DO FLIP!'); return; }
    const perfeito = e < 14, n = Math.round(Math.abs(a.spin) / 180), grab = a.grabT >= .25;
    const sig = n + '|' + (grab ? 1 : 0) + '|' + a.flipN;
    let pts = 60 + 55 * Math.max(0, a.hmax) + GIRO_PTS[Math.min(6, n)] + (grab ? 90 + 110 * Math.min(4, a.grabT) : 0) + 250 * a.flipN;
    if (perfeito) pts *= 1.25; if (sig === this.ultSig) pts *= .5;
    this.ultSig = sig; this.stats.manobras++;
    const nomes = []; if (n) nomes.push(n * 180); if (a.flipN) nomes.push(a.flipN > 1 ? 'DOUBLE FLIP' : 'KICKFLIP'); if (grab) nomes.push('GRAB');
    const nome = nomes.length ? nomes.join(' ') : 'AIR ' + a.hmax.toFixed(1) + 'm';
    this.pontua((perfeito ? 'LIMPO! ' : '') + nome, pts, n >= 2 || a.flipN || perfeito ? 'otimo' : 'bom');
    // volta a rolar com a velocidade do voo projetada na parede
    const f = sup.f, vOut = a.vx * sg * Math.cos(f) + a.vy * Math.sin(f);
    this.u = sg * (this.d.F + this.d.R * f); this.v = clamp(vOut * sg, -VMAX, VMAX) * .98;
    this.modo = 'rola'; this.ar = null; this.bombeou = true; this.hold = 0;
    Som.pouso(perfeito); this.poeira(a.x, 14, 90); this.shake = 3; this.torcida = Math.max(this.torcida, n >= 2 ? 1.5 : .8);
  }
  cair(motivo) {
    const a = this.ar; this.queda = { t: 0, x: a ? a.x : this.ponto(this.u).x, y: a ? a.y : 0, rot: 0 };
    this.stats.quedas++; this.chain = 0; this.combo = 1; this.comboT = 0; this.ultSig = '';
    this.modo = 'queda'; this.ar = null; this.shake = 7; this.flash = .4; Som.caiu(); Som.calar(); this.poeira(this.queda.x, 20, 110);
    this.on.evento(motivo, 'ruim', 0, 1);
  }
  cai(d) {
    const q = this.queda; q.t += d; q.rot += 9 * d; q.y = Math.max(0, q.y - 9 * d * (q.t < .6 ? 1 : .2)); q.x = lerp(q.x, 0, 2 * d);
    if (q.t > 1.3) { this.modo = 'rola'; this.u = 0; this.v = Math.sign(this.dir) * 2.5; this.queda = null; this.bombeou = false; }
  }

  poeira(xm, n, f) { for (let i = 0; i < n; i++) this.parts.push({ x: this.px(xm) + (Math.random() - .5) * 8, y: this.py(this.alturaEm(xm).y), vx: (Math.random() - .5) * f, vy: -Math.random() * f * .8, g: 140, l: .3 + Math.random() * .3, c: Math.random() < .5 ? '#f4e6b4' : '#d0c0a0' }); }

  hud() {
    const a = this.ar, s = Math.floor(this.tempo), mm = Math.floor(s / 60), ss = ('0' + (s % 60)).slice(-2);
    return { pts: Math.round(this.pts), combo: this.combo, comboT: clamp(this.comboT / 6, 0, 1), v: Math.abs(this.v) / VMAX, prog: clamp(1 - this.tempo / this.d.dur, 0, 1), pump: this.modo === 'rola' && Math.abs(this.u) <= this.d.zona && !this.bombeou, ar: !!a, giro: a ? a.spin : 0, perigo: 0, rotulo: 'CORRIDA ' + (this.idx + 1) + '/3 · ' + mm + ':' + ss, modo: this.modo };
  }

  // ---------- desenho ----------
  circ(g, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  montaFundo() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; this.fundoC = c;
    const ceu = ['#2a1a6e', '#4a2a8e', '#8a3a96', '#c8488e', '#f0607a', '#ff8a62', '#ffb468', '#ffe090'], HZ = 128, bh = HZ / ceu.length;
    ceu.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh) + 1); if (i < ceu.length - 1) { g.fillStyle = ceu[i + 1]; const y0 = Math.floor((i + 1) * bh) - 2; for (let y = y0; y < y0 + 4; y++) for (let x = (y & 1); x < W; x += 2) g.fillRect(x, y, 1, 1); } });
    g.globalAlpha = .2; g.fillStyle = '#fff'; this.circ(g, 310, 100, 46); g.globalAlpha = .35; g.fillStyle = '#ffe8a0'; this.circ(g, 310, 100, 34); g.globalAlpha = 1; g.fillStyle = '#fff6c8'; this.circ(g, 310, 100, 24);
    // nuvens pintadas
    for (const [x, y, w] of [[40, 30, 70], [180, 20, 90], [400, 38, 60]]) { g.fillStyle = 'rgba(255,170,150,.55)'; g.fillRect(x, y, w, 4); g.fillRect(x + 10, y - 3, w - 24, 3); g.fillStyle = 'rgba(120,60,140,.5)'; g.fillRect(x + 6, y + 4, w - 12, 2); }
    // morros e cidade ao fundo
    g.fillStyle = '#6a3a86'; for (let x = 0; x < W; x += 2) { const h = 14 + Math.sin(x * .02) * 8 + Math.sin(x * .07) * 4; g.fillRect(x, HZ - h, 2, h + 1); }
    g.fillStyle = '#4a2a6a'; for (let x = 0; x < W; x += 12) { const h = 14 + hash(x, 1) * 34; g.fillRect(x, HZ - h, 9, h + 1); g.fillStyle = '#ffd070'; for (let k = 0; k < h - 4; k += 6) if (hash(x, k) > .55) g.fillRect(x + 2, HZ - h + 3 + k, 2, 2); g.fillStyle = '#4a2a6a'; }
    g.fillStyle = '#2f1a50'; g.fillRect(0, HZ, W, 20);
    // fundo da rampa (parede do fim do pipe): evita pixels vazios
    for (let y = HZ + 20; y < H; y++) { g.fillStyle = (y >> 3) & 1 ? '#2c1f4a' : '#32245a'; g.fillRect(0, y, W, 1); }
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < W; x += 24) g.fillRect(x, HZ + 20, 2, H);
    // arquibancada de fundo (torcida desenhada à parte)
    const topo = this.py(this.d.R);
    g.fillStyle = '#3a2a58'; g.fillRect(0, 138, W, topo - 138 + 2);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#4a3a6c' : '#42325f'; g.fillRect(0, 140 + i * 6, W, 6); }
    // faixas de patrocinadores
    const cores = ['#ff3d6e', '#ffd23a', '#38e0e8', '#5ff08a'];
    for (let x = 0; x < W; x += 60) { g.fillStyle = cores[(x / 60) % 4]; g.fillRect(x + 2, topo - 12, 56, 9); g.fillStyle = '#0f1d3a'; g.fillRect(x + 6, topo - 9, 20, 2); g.fillRect(x + 30, topo - 9, 12, 2); }
    this.plateia = []; for (let i = 0; i < 70; i++) this.plateia.push({ x: 4 + i * 6.9, y: 143 + (i % 4) * 6, c: ['#ff5a5a', '#ffd23a', '#5ad2ff', '#ffffff', '#ff9ad0', '#7aff9a'][i % 6], h: hash(i, 7) });
    // convés + rampa (preenchimento coluna a coluna)
    const deck = this.py(this.d.R), meia = this.meia;
    for (let x = 0; x < W; x++) {
      const xm = (x - CX) / KS, a = Math.abs(xm);
      if (a > meia) {
        g.fillStyle = '#b9c2d2'; g.fillRect(x, deck, 1, 3); g.fillStyle = COR.conc[0]; g.fillRect(x, deck + 3, 1, GY + 40 - deck);
        for (let k = 0; k < 5; k++) { g.fillStyle = COR.conc[(k + 1) % 3]; g.fillRect(x, deck + 8 + k * 14 + ((x >> 4) & 1) * 4, 1, 2); }
      } else {
        const s = this.alturaEm(xm), ys = Math.round(this.py(s.y)); const th = s.f;
        // face da rampa em tábuas paralelas à curva
        for (let y = ys; y < H; y++) { const dd = y - ys; let col = COR.madeira[(Math.floor(dd / 6)) & 1]; if (dd < 3) col = '#f2c88a'; else if (dd > 40) col = '#8a5a30'; else if (dd > 22) col = (Math.floor(dd / 6)) & 1 ? '#a8702e' : '#9a6428'; g.fillStyle = col; g.fillRect(x, y, 1, 1); }
        g.fillStyle = '#6a4220'; g.fillRect(x, GY + 12, 1, H - GY - 12);
      }
    }
    // borda metálica (coping) e vigas
    for (const sg of [-1, 1]) { g.fillStyle = '#e8eef8'; g.fillRect(sg < 0 ? this.px(-meia) - 6 : this.px(meia) - 1, deck - 2, 7, 4); g.fillStyle = '#6a7690'; g.fillRect(sg < 0 ? this.px(-meia) - 6 : this.px(meia) - 1, deck + 2, 7, 1); }
    // grade de proteção
    g.fillStyle = '#c8d0e0'; for (let x = 0; x < W; x += 10) { if (Math.abs((x - CX) / KS) > meia) g.fillRect(x, deck - 14, 1, 12); } g.fillRect(0, deck - 14, this.px(-meia) - 6, 1); g.fillRect(this.px(meia) + 6, deck - 14, W, 1);
  }
  desenha() {
    const g = this.g, t = this.t, ox = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0, oy = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0;
    g.save(); g.translate(ox, oy);
    g.drawImage(this.fundoC, 0, 0);
    // torcida
    for (const q of this.plateia) { const pulo = this.torcida > 0 ? Math.abs(Math.sin(t * 9 + q.h * 6)) * 5 * Math.min(1, this.torcida) : Math.sin(t * 2 + q.h * 9) * .6; g.fillStyle = '#2a2236'; g.fillRect(Math.round(q.x), Math.round(q.y - pulo + 3), 4, 4); g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y - pulo + 3), 4, 3); g.fillStyle = '#f0b890'; g.fillRect(Math.round(q.x), Math.round(q.y - pulo), 4, 3); }
    // aro da janela de bombeio no fundo da rampa
    if (this.modo === 'rola' && Math.abs(this.u) <= this.d.zona && !this.bombeou) { const z = this.d.zona * KS, a = .5 + .5 * Math.sin(t * 20); g.strokeStyle = a > .5 ? '#ffe840' : '#ffffff'; g.lineWidth = 1; g.strokeRect(Math.round(CX - z), this.py(0) - 3, Math.round(z * 2), 4); }
    else if (this.modo === 'rola' || this.modo === 'pronto') { const z = this.d.zona * KS; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(Math.round(CX - z), this.py(0) - 1, Math.round(z * 2), 1); }
    for (const p of this.parts) { g.fillStyle = p.c; const s = p.l > .15 ? 2 : 1; g.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
    this.skatista(g, t);
    g.restore();
    if (this.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + this.flash * .5 + ')'; g.fillRect(0, 0, W, H); }
  }
  skatista(g, t) {
    const m = this.modo; let x, y, ang = 0, esc = 1, crouch = .25, spread = .5, grab = false, flip = 0, rot = 0, dir = this.dir;
    if (m === 'rola' || m === 'fim' || m === 'pronto') {
      const p = this.ponto(this.u), s = this.u < 0 ? -1 : 1; x = this.px(p.x); y = this.py(p.y); ang = -s * p.th;
      crouch = this.inp.y < -.4 ? .7 : .25 + Math.min(.3, Math.abs(this.v) * .02); if (p.th > .3) crouch = .15;
      if (m === 'pronto') { dir = this.u < 0 ? 1 : -1; crouch = .3; y -= Math.sin(t * 3) * .6; }
    } else if (m === 'ar') {
      const a = this.ar; x = this.px(a.x); y = this.py(a.y); const sup = this.alturaEm(a.x), alt = a.y - sup.y;
      const ini = a.ang0 * Math.exp(-a.t * 3.2), fim = -(a.x < 0 ? -1 : 1) * sup.f, mix = clamp(1 - alt / 1.8, 0, 1) * (a.vy < 0 ? 1 : 0);
      ang = lerp(ini, fim, mix); esc = Math.cos(a.spin * D2R); crouch = a.grabbing ? .75 : .45; spread = a.grabbing ? .2 : .9; grab = a.grabbing; dir = a.vx > 0 ? 1 : -1;
      if (a.flipT >= 0) flip = a.flipT / .55;
    } else if (m === 'queda') { const q = this.queda; x = this.px(q.x); y = this.py(q.y); rot = q.rot; crouch = .8; spread = 1; }
    else return;
    this.desenhaSprite({ crouch, spread, grab, flip, caiu: m === 'queda' });
    g.save(); g.translate(Math.round(x), Math.round(y) + 1); g.rotate(ang + rot); g.scale((esc || .05) * dir, 1); g.drawImage(this.spr, -36, -52); g.restore();
    if (m === 'queda') { g.save(); g.translate(Math.round(x + 22 + this.queda.t * 20), Math.round(y - Math.max(0, 12 - this.queda.t * 14))); g.rotate(this.queda.rot * .7); g.fillStyle = COR.contorno; g.fillRect(-15, -3, 30, 6); g.fillStyle = '#ff5a8a'; g.fillRect(-14, -2, 28, 3); g.restore(); }
  }
  desenhaSprite(p) {
    const s = this.sg; s.clearRect(0, 0, 72, 72); const ox = 36, oy = 52, ps = [];
    const L = 17 * (1 - p.crouch * .35), joelho = 3 + 7 * p.crouch, quadril = oy - 8 - L, tor = 15 - p.crouch * 2, ombro = quadril - tor, cabeca = ombro - 7, incl = p.crouch * 4;
    if (!p.caiu) {
      // prancha (com giro do flip no plano) + rodas
      if (p.flip > 0) { const a = p.flip * Math.PI * 2, w = Math.abs(Math.cos(a)) * 16 + 2; ps.push(['r', ox - w, oy - 6 + Math.round(Math.sin(a) * 6), w * 2, 3, '#ff5a8a'], ['r', ox - w, oy - 4 + Math.round(Math.sin(a) * 6), w * 2, 1, '#ffe840']); }
      else ps.push(['r', ox - 16, oy - 5, 32, 3, '#ff5a8a'], ['r', ox - 16, oy - 5, 32, 1, '#ffe840'], ['r', ox + 15, oy - 7, 3, 2, '#ff5a8a'], ['r', ox - 18, oy - 7, 3, 2, '#ff5a8a'], ['r', ox - 11, oy - 2, 3, 3, '#e8e8f0'], ['r', ox + 8, oy - 2, 3, 3, '#e8e8f0']);
    }
    const pf = p.flip > 0 ? 4 : 0, fa = [ox - 9, oy - 6 - pf], fb = [ox + 9, oy - 6 - pf];
    ps.push(['l', fa[0], fa[1], ox - 2 - joelho * .4, quadril + 8, 4, '#2e6ad0'], ['l', ox - 2 - joelho * .4, quadril + 8, ox - 1, quadril, 4, '#2e6ad0'], ['r', fa[0] - 3, fa[1] - 2, 7, 3, '#ffffff']);
    ps.push(['l', fb[0], fb[1], ox + 3 + joelho, quadril + 8, 4, '#3a7ae0'], ['l', ox + 3 + joelho, quadril + 8, ox + 1, quadril, 4, '#3a7ae0'], ['r', fb[0] - 3, fb[1] - 2, 7, 3, '#ffffff']);
    ps.push(['l', ox, quadril, ox + incl, ombro + 1, 10, '#18c0b0'], ['r', ox - 4 + incl, ombro - 1, 9, 3, '#6aeadc']);
    const hand = (dx, dy) => { ps.push(['l', ox + incl + 1, ombro + 3, ox + incl + dx, ombro + dy, 3, '#f0a878'], ['r', ox + incl + dx - 1, ombro + dy - 1, 3, 3, '#f8c498']); };
    if (p.grab) { ps.push(['l', ox + incl, ombro + 3, ox + 4, oy - 7, 3, '#f0a878'], ['r', ox + 3, oy - 8, 3, 3, '#f8c498']); hand(-9, 2); }
    else if (p.spread > .6) { hand(12, -5); hand(-11, -3); } else { hand(9, 8 - p.spread * 6); hand(-8, 6 - p.spread * 4); }
    ps.push(['r', ox - 5 + incl * 1.2, cabeca - 4, 10, 10, '#f0a878'], ['r', ox - 6 + incl * 1.2, cabeca - 6, 12, 4, '#d03a3a'], ['r', ox + 4 + incl * 1.2, cabeca - 4, 6, 2, '#d03a3a'], ['r', ox - 6 + incl * 1.2, cabeca - 2, 3, 5, '#4a2a18'], ['r', ox + 1 + incl * 1.2, cabeca - 1, 2, 2, '#ffffff'], ['r', ox + 3 + incl * 1.2, cabeca - 1, 1, 2, '#102040'], ['r', ox + 2 + incl * 1.2, cabeca + 3, 3, 1, '#a04030']);
    for (const q of ps) { s.fillStyle = COR.contorno; if (q[0] === 'r') s.fillRect(q[1] - 1, q[2] - 1, q[3] + 2, q[4] + 2); else this.linha(s, q[1], q[2], q[3], q[4], q[5] + 2); }
    for (const q of ps) { s.fillStyle = q[q.length - 1]; if (q[0] === 'r') s.fillRect(q[1], q[2], q[3], q[4]); else this.linha(s, q[1], q[2], q[3], q[4], q[5]); }
  }
  linha(s, x0, y0, x1, y1, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i < n + 1; i++) s.fillRect(Math.round(lerp(x0, x1, i / n) - w / 2), Math.round(lerp(y0, y1, i / n) - w / 2), w, w); }
}
