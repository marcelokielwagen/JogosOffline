// ROLLER SKATING — patinação de rua no calçadão (inspirado em California Games).
// Reaproveita a física do BMX; muda a pista (cones, latas, buracos, corrimãos), o grind e a patinadora.
import { BMX } from './bmx.js';

const GA = 12;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

export const PTD = {
  facil:   { nome: 'Fácil',   tol: 50, assist: 220, haz: .6,  vmax: 11,   L: 380, kick: [.5, .9],  ref: 7500, dur: 90 },
  normal:  { nome: 'Normal',  tol: 36, assist: 140, haz: 1,   vmax: 11.5, L: 440, kick: [.6, 1.1], ref: 12000, dur: 85 },
  dificil: { nome: 'Difícil', tol: 26, assist: 80,  haz: 1.5, vmax: 12,   L: 500, kick: [.7, 1.3], ref: 17000, dur: 80 },
};
const TEMAS = [{ nome: 'CALÇADÃO', big: 0 }, { nome: 'AVENIDA', big: .1 }, { nome: 'RAMPA FINAL', big: .5 }];

export class Patins extends BMX {
  get DIFS() { return PTD; } get TEMAS() { return TEMAS; } get NOMEP() { return { nh: 'SPREAD EAGLE', sup: 'GRAB', tab: 'TUCK', esp: 'GIRO 360' }; }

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
      for (const r of this.rails) if (this.x >= r.x0 && this.x <= r.x1 - 1 && this.y >= r.h - .02 && ny <= r.h) { this.gr = { r, t: 0, x0: this.x }; this.y = r.h; this.a = 0; this.pose = 'grind'; this.vy = 0; this.vx = Math.max(this.vx, 4); this.v = this.vx; this.avisa('grind'); this.ultG = this.ultSig; return; }
    }
    super.voa(d);
  }
  grind(d) {
    const G = this.gr, r = G.r; G.t += d; this.pose = 'grind'; this.x += this.v * d; this.y = r.h; this.v = Math.max(3, this.v - .35 * d); this.vx = this.v; this.vy = 0; this.a = 0;
    this.carga = 0;
    if (this.stats) this.stats.altMax = Math.max(this.stats.altMax, 0);
    if (!this.inp.grab || this.x >= r.x1) this.saiGrind(this.x >= r.x1);
  }
  saiGrind(fim) {
    const G = this.gr, t = G.t; this.gr = null; this.pose = '';
    if (t > .25) {
      let pts = 110 + 170 * Math.min(3, t); const sig = 'grind'; if (this.ultSig === sig) pts *= .5; this.ultSig = sig; this.stats.manobras++; this.stats.poses++;
      this.pontua((t > 1.2 ? 'GRIND LONGO!' : 'GRIND!'), pts, 'otimo'); this.torcida = Math.max(this.torcida, 1);
    }
    this.vy = 2.4; this.vx = this.v; this.ar = { t: 0, hmax: 0, rot: 0, poseT: { nh: 0, sup: 0, tab: 0 }, y0: this.y, h: -1, esp: -1, espN: 0 }; this.a = 0;
  }
  cai(d) { this.gr = null; super.cai(d); }
  cair(m, xr) { this.gr = null; super.cair(m, xr); }
}
