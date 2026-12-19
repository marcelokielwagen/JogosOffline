// ROLLER SKATING — patinação de rua no calçadão (inspirado em California Games).
// Reaproveita a física e a câmera do BMX; muda a pista (cones, latas, buracos, corrimãos), o grind e a patinadora.
import { BMX } from './bmx.js';

export const W = 480, H = 270;
const GA = 12;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const COR = { contorno: '#0f1d3a' };

export const PTD = {
  facil:   { nome: 'Fácil',   tol: 50, assist: 220, haz: .6,  vmax: 11,   L: 380, kick: [.5, .9],  ref: 6000, dur: 90 },
  normal:  { nome: 'Normal',  tol: 36, assist: 140, haz: 1,   vmax: 11.5, L: 440, kick: [.6, 1.1], ref: 8000, dur: 85 },
  dificil: { nome: 'Difícil', tol: 26, assist: 80,  haz: 1.5, vmax: 12,   L: 500, kick: [.7, 1.3], ref: 11000, dur: 80 },
};
const TEMAS = [
  { nome: 'CALÇADÃO', ceu: ['#4a9ee8', '#66b4ee', '#8cc8f2', '#b4dcf2', '#dcecde', '#f8e8b0'], longe: '#6cb0cc', colina: '#4a90a8', copa: ['#2f8a4a', '#48a85a'], grama: '#eceff6', terra: ['#c4c8d4', '#b0b4c4', '#9a9eb0'], sol: [380, 70], big: 0 },
  { nome: 'AVENIDA', ceu: ['#4a2a8e', '#8a3a96', '#c8488e', '#f0607a', '#ff8a62', '#ffd078'], longe: '#7a4a8a', colina: '#5a3a78', copa: ['#2a5a4a', '#3a7a5a'], grama: '#e8e0e8', terra: ['#bcb4c4', '#a8a0b8', '#928aa4'], sol: [130, 112], big: .1 },
  { nome: 'RAMPA FINAL', ceu: ['#0a1030', '#141c48', '#222a60', '#363a78', '#4a4a88', '#6a5a98'], longe: '#2a3a78', colina: '#1e2a60', copa: ['#143a2c', '#1c5038'], grama: '#c8d0e8', terra: ['#8a90a8', '#767c98', '#646a88'], sol: [360, 60], big: .5 },
];

export class Patins extends BMX {
  get DIFS() { return PTD; } get TEMAS() { return TEMAS; } get NOMEP() { return { nh: 'SPREAD EAGLE', sup: 'GRAB', tab: 'TUCK' }; }

  gera() {
    const d = this.d, rnd = rng(this.idx * 733 + 17 + d.L), th = TEMAS[this.idx % 3], ST = .1, hs = [], rocks = [], puds = [], rails = [];
    const add = (len, fn) => { const n = Math.max(1, Math.round(len / ST)); for (let i = 0; i < n; i++) hs.push(fn((i + 1) / n)); };
    const pos = () => hs.length * ST;
    add(12, () => 0);
    while (pos() < d.L + 10) {
      add(lerp(8, 14, rnd()) / (d.haz > 1 ? 1.15 : 1), () => 0);
      const r = rnd();
      if (r < .3) { const big = rnd() < th.big, hk = lerp(d.kick[0], d.kick[1], rnd()) * (big ? 1.5 : 1), lr = hk / .5, ld = hk / .55; add(lr, t => hk * t); add(ld, t => hk * (1 - t)); }
      else if (r < .52) { const x0 = pos(); add(12, () => 0); rails.push({ x0: x0 + 2.5, x1: x0 + 10, h: .55 }); }
      else if (r < .64) { const n = 2 + Math.floor(rnd() * 2), amp = lerp(.15, .25, rnd()); add(5 * n, t => amp * (1 - Math.cos(2 * Math.PI * t * n)) / 2); }
      else if (r < .88) {
        if (rnd() < d.haz) { const x0 = pos(), k = rnd(); add(8, () => 0);
          if (k < .45) { rocks.push({ x: x0 + 3, w: .3, h: .55, tipo: 'cone', nome: 'CONE!' }); if (rnd() < .5) rocks.push({ x: x0 + 5, w: .3, h: .55, tipo: 'cone', nome: 'CONE!' }); }
          else if (k < .75) rocks.push({ x: x0 + 3.5, w: .28, h: .35, tipo: 'lata', nome: 'LATA!' });
          else rocks.push({ x: x0 + 3.5, w: .75, h: .13, tipo: 'buraco', nome: 'BURACO!' }); }
        else add(5, () => 0);
      } else { const x0 = pos(); add(4.5, () => 0); puds.push({ x0, x1: x0 + 4.5 }); }
    }
    add(40, () => 0);
    this.hs = hs; this.rocks = rocks; this.puds = puds; this.rails = rails; this.th = th; this.gr = null; this.gbT = 0;
  }
  comecar(dif, idx) { super.comecar(dif, idx); this.gr = null; this.gbT = 0; }

  voa(d) {
    if (this.inp.grab) this.gbT = .35; else this.gbT = Math.max(0, this.gbT - d);
    if (this.gr) { this.grind(d); return; }
    if (this.vy < 0 && this.gbT > 0) {
      const ny = this.y + (this.vy - GA * d) * d;
      for (const r of this.rails) if (this.x >= r.x0 && this.x <= r.x1 - 1 && this.y >= r.h - .02 && ny <= r.h) { this.gr = { r, t: 0, x0: this.x }; this.y = r.h; this.a = 0; this.pose = 'grind'; this.vy = 0; this.vx = Math.max(this.vx, 4); this.v = this.vx; this.shake = 1.5; this.ultG = this.ultSig; return; }
    }
    super.voa(d);
  }
  grind(d) {
    const G = this.gr, r = G.r; G.t += d; this.pose = 'grind'; this.x += this.v * d; this.y = r.h; this.v = Math.max(3, this.v - .35 * d); this.vx = this.v; this.vy = 0; this.a = 0;
    this.carga = 0; if (Math.random() < .8) this.parts.push({ x: this.sx(this.x) + 2, y: this.sy(this.y) + 2, vx: (Math.random() - .3) * 90, vy: -30 - Math.random() * 60, g: 220, l: .25, c: Math.random() < .5 ? '#ffe840' : '#ffffff' });
    if (this.stats) this.stats.altMax = Math.max(this.stats.altMax, 0);
    if (!this.inp.grab || this.x >= r.x1) this.saiGrind(this.x >= r.x1);
  }
  saiGrind(fim) {
    const G = this.gr, t = G.t; this.gr = null; this.pose = '';
    if (t > .25) {
      let pts = 110 + 170 * Math.min(3, t); const sig = 'grind'; if (this.ultSig === sig) pts *= .5; this.ultSig = sig; this.stats.manobras++; this.stats.poses++;
      this.pontua((t > 1.2 ? 'GRIND LONGO!' : 'GRIND!'), pts, 'otimo'); this.torcida = Math.max(this.torcida, 1);
    }
    this.vy = 2.4; this.vx = this.v; this.ar = { t: 0, hmax: 0, rot: 0, poseT: { nh: 0, sup: 0, tab: 0 }, y0: this.y }; this.a = 0;
  }
  cai(d) { this.gr = null; super.cai(d); }
  cair(m, xr) { this.gr = null; super.cair(m, xr); }

  desenhaObjs(g) {
    for (const p of this.rails) { const a = Math.round(this.sx(p.x0)), b = Math.round(this.sx(p.x1)); if (b < -10 || a > W + 10) continue; const y = Math.round(this.sy(0)), hy = Math.round(this.sy(p.h));
      g.fillStyle = COR.contorno; g.fillRect(a - 1, hy - 3, b - a + 2, 6); for (let x = a + 2; x < b; x += 36) g.fillRect(x - 1, hy, 4, y - hy + 1);
      g.fillStyle = '#c8d0e0'; g.fillRect(a, hy - 2, b - a, 3); g.fillStyle = '#ffffff'; g.fillRect(a, hy - 2, b - a, 1); g.fillStyle = '#7a86a0'; for (let x = a + 2; x < b; x += 36) g.fillRect(x, hy + 1, 2, y - hy);
      g.fillStyle = '#ffd23a'; g.fillRect(a, hy - 6, 6, 3); g.fillRect(b - 6, hy - 6, 6, 3); }
    for (const r of this.rocks) { const x = Math.round(this.sx(r.x)); if (x < -20 || x > W + 20) continue; const y = Math.round(this.sy(this.ter(r.x)));
      if (r.tipo === 'cone') { g.fillStyle = COR.contorno; g.fillRect(x - 9, y - 1, 19, 4); for (let i = 0; i < 16; i++) g.fillRect(x - 7 + (i >> 1) * .8 | 0, y - 3 - i, 15 - (i >> 1) * 1.6 | 0, 1); g.fillStyle = '#ff7a1a'; g.fillRect(x - 8, y - 1, 17, 2); for (let i = 0; i < 14; i++) g.fillRect(x - 6 + (i >> 1) * .8 | 0, y - 3 - i, 13 - (i >> 1) * 1.6 | 0, 1); g.fillStyle = '#fff'; g.fillRect(x - 4, y - 9, 9, 3); g.fillRect(x - 2, y - 14, 5, 2); }
      else if (r.tipo === 'lata') { g.fillStyle = COR.contorno; g.fillRect(x - 6, y - 12, 13, 13); g.fillStyle = '#b8c0d0'; g.fillRect(x - 5, y - 11, 11, 11); g.fillStyle = '#e83a4a'; g.fillRect(x - 5, y - 8, 11, 4); g.fillStyle = '#fff'; g.fillRect(x - 3, y - 7, 3, 2); g.fillStyle = '#8a92a8'; g.fillRect(x + 3, y - 11, 3, 11); }
      else { g.fillStyle = COR.contorno; this.elip(g, x, y + 1, 17, 4); g.fillStyle = '#1a1a26'; this.elip(g, x, y + 1, 15, 3); g.fillStyle = '#4a4a5c'; g.fillRect(x - 15, y - 2, 30, 1); g.fillStyle = '#ffd23a'; g.fillRect(x - 17, y - 8, 2, 8); g.fillRect(x + 16, y - 8, 2, 8); } }
  }

  desenhaSprite(o) {
    const s = this.sg; s.clearRect(0, 0, 88, 72); const ox = 44, oy = 60, ps = [], cs = o.crank, st = Math.sin(cs), sp = o.pose;
    const cr = o.crouch; let hip = [ox - 3, oy - 22 + cr * 6], sh = [ox + 2 + cr * 3, oy - 37 + cr * 10], head = [sh[0] + 2, sh[1] - 7];
    let fa = [ox + st * 7, oy - 4], fb = [ox - st * 7, oy - 4], ha = [sh[0] + 5, sh[1] + 10 - cr * 3], hb = [sh[0] - 5, sh[1] + 11 - cr * 3];
    if (sp === 'nh') { fa = [ox + 11, oy - 5]; fb = [ox - 11, oy - 5]; ha = [sh[0] + 14, sh[1] - 2]; hb = [sh[0] - 14, sh[1] - 2]; }
    else if (sp === 'sup') { hip = [ox - 3, oy - 17]; sh = [ox + 8, oy - 29]; head = [sh[0] + 3, sh[1] - 7]; fa = [ox + 10, oy - 15]; fb = [ox - 6, oy - 4]; ha = [fa[0] - 2, fa[1] + 1]; hb = [sh[0] - 8, sh[1] - 6]; }
    else if (sp === 'tab') { hip = [ox - 3, oy - 17]; sh = [ox + 3, oy - 30]; head = [sh[0] + 2, sh[1] - 7]; fa = [ox + 4, oy - 12]; fb = [ox - 2, oy - 10]; ha = [ox + 9, oy - 19]; hb = [ox + 8, oy - 16]; }
    else if (sp === 'grind') { hip = [ox - 3, oy - 17]; sh = [ox + 4, oy - 31]; head = [sh[0] + 2, sh[1] - 7]; fa = [ox + 8, oy - 3]; fb = [ox - 8, oy - 3]; ha = [sh[0] + 13, sh[1] + 2]; hb = [sh[0] - 12, sh[1] + 1]; }
    if (o.caiu) { hip = [ox - 5, oy - 12]; sh = [ox + 9, oy - 18]; head = [ox + 15, oy - 20]; fa = [ox - 14, oy - 10]; fb = [ox - 12, oy - 6]; ha = [ox + 12, oy - 8]; hb = [ox + 5, oy - 8]; }
    const joe = (h, f) => [(h[0] + f[0]) / 2 + 3, (h[1] + f[1]) / 2 - 1];
    const patim = f => { ps.push(['r', f[0] - 5, f[1] - 6, 11, 6, '#ffffff'], ['r', f[0] - 5, f[1] - 3, 11, 2, '#e8483a'], ['r', f[0] - 6, f[1], 13, 2, '#202030']); for (const dx of [-4, 0, 4]) ps.push(['c', f[0] + dx, f[1] + 2, 2, '#ffd23a']); };
    const perna = (f) => { const k = joe(hip, f); ps.push(['l', hip[0], hip[1], k[0], k[1], 4, '#f0a878'], ['l', k[0], k[1], f[0], f[1] - 5, 4, '#f0a878']); patim(f); };
    perna(fb);
    ps.push(['l', hip[0], hip[1] - 2, sh[0], sh[1] + 2, 9, '#ff5a8a'], ['r', hip[0] - 6, hip[1] - 4, 12, 8, '#2e6ad0'], ['l', hip[0] + 1, hip[1] - 3, sh[0] + 1, sh[1] + 3, 3, '#ffa0c0']);
    perna(fa);
    ps.push(['l', sh[0] + 2, sh[1] + 2, ha[0], ha[1], 3, '#f0a878'], ['r', ha[0] - 1, ha[1] - 1, 3, 3, '#f8c498'], ['l', sh[0] - 2, sh[1] + 2, hb[0], hb[1], 3, '#f0a878'], ['r', hb[0] - 1, hb[1] - 1, 3, 3, '#f8c498']);
    ps.push(['r', head[0] - 4, head[1] - 3, 9, 9, '#f0a878'], ['r', head[0] - 5, head[1] - 6, 11, 4, '#4a2a18'], ['r', head[0] - 8, head[1] - 4 + (st > 0 ? 1 : 0), 4, 8, '#4a2a18'], ['r', head[0] - 5, head[1] - 4, 11, 2, '#ff5a8a'], ['r', head[0] + 1, head[1], 2, 2, '#102040'], ['r', head[0] + 1, head[1] + 3, 3, 1, '#c04050']);
    for (const q of ps) { s.fillStyle = COR.contorno; const t = q[0]; if (t === 'r') s.fillRect(q[1] - 1, q[2] - 1, q[3] + 2, q[4] + 2); else if (t === 'c') this.circ(s, Math.round(q[1]), Math.round(q[2]), q[3] + 1); else this.linha(s, q[1], q[2], q[3], q[4], q[5] + 2); }
    for (const q of ps) { s.fillStyle = q[q.length - 1]; const t = q[0]; if (t === 'r') s.fillRect(q[1], q[2], q[3], q[4]); else if (t === 'c') this.circ(s, Math.round(q[1]), Math.round(q[2]), q[3]); else this.linha(s, q[1], q[2], q[3], q[4], q[5]); }
  }
}
