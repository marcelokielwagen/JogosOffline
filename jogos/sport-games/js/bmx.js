// BMX: regras e física da pista de terra (o roller herda daqui). Aqui não há desenho (fica em corrida-cena.js).

const GSL = 9, GA = 12;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const wrap = a => ((a + 540) % 360) - 180;

export const BMD = {
  facil:   { nome: 'Fácil',   tol: 50, assist: 220, haz: .6, vmax: 12,   L: 420, kick: [.8, 1.3], ref: 7500, dur: 90 },
  normal:  { nome: 'Normal',  tol: 36, assist: 140, haz: 1,  vmax: 12,   L: 480, kick: [.9, 1.6], ref: 13000, dur: 85 },
  dificil: { nome: 'Difícil', tol: 26, assist: 80,  haz: 1.5, vmax: 12.5, L: 540, kick: [1, 1.9],  ref: 19000, dur: 80 },
};
const TEMAS = [{ nome: 'TERRA', big: 0 }, { nome: 'BOSQUE', big: .15 }, { nome: 'RAMPA GIGANTE', big: .5 }];

export class BMX {
  get DIFS() { return BMD; } get TEMAS() { return TEMAS; } get NOMEP() { return { nh: 'NO HANDS', sup: 'SUPERMAN', tab: 'TABLETOP', esp: 'TAILWHIP' }; }
  constructor() {
    this.on = { evento() {}, fim() {} }; this.ouve = {}; this.inp = { x: 0, y: 0, grab: false }; this.t = 0; this.torcida = 0;
    this.comecar('normal', 0); this.modo = 'parado';
  }
  avisa(q, ...a) { if (this.ouve[q]) this.ouve[q](...a); }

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
    this.ar = null; this.pose = ''; this.poseT = {};
    this.stats = { manobras: 0, quedas: 0, flips: 0, altMax: 0, perfeitos: 0, tempo: 0, terminou: false, poses: 0 };
    this.rochaPassada = 0;
    this.avisa('nova');
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'rola'; this.v = 2; this.avisa('apito'); } }
  parar() { this.modo = 'parado'; }
  aperta(k) { if (k === 'A' && this.modo === 'rola' && !this.air) this.pedala(); }
  pedala() {
    const dt = this.tt - this.lastTap, vm = this.d.vmax; this.lastTap = this.tt;
    const g = (dt > .16 && dt < .7 ? 1 : .5) * 1.0; this.v += g * Math.max(0, 1 - this.v / vm) * 1.15; this.crank += .9;
  }
  pontua(texto, pts, cls) {
    const m = this.combo; this.pts += pts * m; this.comboT = 7; this.chain++; this.combo = Math.min(4, 1 + Math.floor(this.chain / 2));
    this.on.evento(texto, cls || 'bom', Math.round(pts * m), m);
  }

  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    if (this.modo !== 'parado') { let r = dt; while (r > 0) { const d = Math.min(r, 1 / 120); this.sim(d); r -= d; } }
    this.torcida = Math.max(0, this.torcida - dt);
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
    else if (m === 'fim') { this.fimT += d; this.x += this.v * d; this.y = this.ter(this.x); this.v = Math.max(0, this.v - 3 * d); if (this.fimT > 2 && !this.fimFeito) { this.fimFeito = true; this.modo = 'parado'; this.on.fim({ pts: this.pts, stats: this.stats }); } }
  }
  fecha(ok) {
    this.modo = 'fim'; this.fimT = 0; this.fimFeito = false; this.stats.tempo = this.tt; this.stats.terminou = ok; this.air = false;
    const par = this.d.L / 7.5; let bonus = ok ? 300 + Math.max(0, par - this.tt) * 35 : 200 * clamp(this.x / this.d.L, 0, 1);
    this.pts += Math.round(bonus); this.torcida = 2.5; if (ok) { this.avisa('fanfarra', 2); this.avisa('aplauso', .9); }
    this.on.evento(ok ? 'CHEGADA! +' + Math.round(bonus) : 'TEMPO ESGOTADO', ok ? 'otimo' : 'ruim', 0, 1);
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
  decola(hop) { const th = Math.atan(this.decl(this.x)); this.air = true; this.vx = this.v * Math.cos(th); this.vy = this.v * Math.sin(th) + hop; this.novoAr(Math.atan(this.decl(this.x)) / Math.PI * 180); this.avisa('pulo'); }
  novoAr(a0) { this.ar = { t: 0, hmax: 0, rot: 0, poseT: { nh: 0, sup: 0, tab: 0 }, y0: this.y, h: -1, esp: -1, espN: 0 }; this.a = a0; this.pose = ''; }
  chao(d) {
    const th = Math.atan(this.decl(this.x)), p = this.d;
    // tombo (b) só se o botão B foi apertado antes: carregar. Gravidade na rampa, atrito
    this.v += -GSL * Math.sin(th) * d;
    const cr = this.inp.y < -.4 ? .7 : 1;
    this.v -= (.35 + .035 * Math.abs(this.v)) * cr * d; this.v = clamp(this.v, 0, p.vmax + 4);
    if (this.invul <= 0 || true) { // poças
      for (const q of this.puds) if (this.x > q.x0 && this.x < q.x1) { this.v *= 1 - 1.6 * d; if (this.v > 2) this.agua = .1; }
    }
    const nx = this.x + this.v * Math.cos(th) * d, ny = this.ter(nx);
    // decolagem: a trajetória balística passa acima do terreno
    const thb = Math.atan(this.declB(this.x)), vyg = this.v * Math.sin(thb), pred = this.y + vyg * d - .5 * GA * d * d;
    if (this.v > 1.5 && pred > ny + .004 && this.decl(nx) < this.decl(this.x) + .0001 && thb > -0.05) { this.x = nx; this.air = true; this.vx = this.v * Math.cos(thb); this.vy = vyg * (thb > .2 ? 1.3 : 1); this.novoAr(thb / Math.PI * 180); this.y = Math.max(this.y, ny); this.avisa('pulo'); return; }
    this.x = nx; this.y = ny; this.a = th / Math.PI * 180; this.wrot += this.v * d / .33; this.crank += this.v * d * 1.6;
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
    // toque rápido no ar = manobra especial (tailwhip / giro 360); tem de terminar antes do chão
    if (this.inp.grab) { if (A.h >= 0) A.h += d; } else { if (A.h > 0 && A.h < .2 && A.esp < 0 && this.y - solo > .25) { A.esp = 0; this.avisa('truque'); } A.h = 0; }
    if (A.esp >= 0) { A.esp += d; if (A.esp >= .5) { A.esp = -1; A.espN++; } }
    // poses
    if (this.inp.grab && A.esp < 0) { const k = this.inp.y > .5 ? 'sup' : this.inp.y < -.5 ? 'tab' : 'nh'; this.pose = k; A.poseT[k] += d; } else this.pose = '';
    this.wrot += 3 * d;
    this.colide(); if (this.modo !== 'rola') return;
    if (this.vy < 0 && this.y <= solo) this.pousa(solo);
  }
  pousa(solo) {
    const A = this.ar, th = Math.atan(this.decl(this.x)) / Math.PI * 180, err = Math.abs(wrap(this.a - th)), pequeno = A.hmax < .45, tol = this.d.tol * (pequeno ? 1.6 : 1);
    this.y = solo;
    if (A.esp >= 0) { if (A.esp > .38) { A.esp = -1; A.espN++; } else { this.cair('FALTOU TEMPO!', this.x); return; } }
    if (err > tol) { this.cair(err > 100 ? 'DE CABEÇA!' : 'POUSO TORTO!', this.x); return; }
    const fl = Math.floor((Math.abs(A.rot) + 70) / 360), perfeito = err < 9;
    let melhor = '', mt = 0; for (const k of ['nh', 'sup', 'tab']) if (A.poseT[k] > mt) { mt = A.poseT[k]; melhor = k; }
    const pose = mt >= .3 ? melhor : '';
    if (!pequeno || fl || pose || A.espN) {
      const baseP = { nh: 110, tab: 160, sup: 190 };
      let pts = 40 + 70 * Math.max(0, A.hmax) + (pose ? baseP[pose] * (.6 + .2 * Math.min(2, mt)) : 0) + 450 * fl + (fl > 1 ? 300 * (fl - 1) : 0) + 240 * A.espN;
      if (perfeito) pts *= 1.25;
      const sig = fl + '|' + pose + '|' + A.espN; if (sig === this.ultSig) pts *= .5; this.ultSig = sig;
      const nomes = []; if (fl) nomes.push(fl > 1 ? fl + 'x ' + (A.rot > 0 ? 'BACKFLIP' : 'FRONTFLIP') : (A.rot > 0 ? 'BACKFLIP' : 'FRONTFLIP')); if (A.espN) nomes.push((A.espN > 1 ? A.espN + 'x ' : '') + this.NOMEP.esp); if (pose) nomes.push(this.NOMEP[pose]);
      const nome = nomes.length ? nomes.join(' + ') : 'AIR ' + A.hmax.toFixed(1) + 'm';
      if (A.hmax >= .45 || fl || pose || A.espN) { this.stats.manobras++; this.stats.flips += fl; if (pose) this.stats.poses++; if (perfeito) this.stats.perfeitos++; this.pontua((perfeito ? 'LIMPO! ' : '') + nome, pts, fl || pose || A.espN || perfeito ? 'otimo' : 'bom'); this.torcida = Math.max(this.torcida, fl ? 1.6 : .8); }
    }
    this.air = false; this.a = th; this.ar = null; this.pose = '';
    const sp = Math.hypot(this.vx, this.vy), proj = this.vx * Math.cos(th / 57.3) + this.vy * Math.sin(th / 57.3);
    this.v = clamp(Math.max(proj, this.vx * .8), 0, this.d.vmax + 3) * (1 - .1 * err / tol);
    if (perfeito && !pequeno) this.v = Math.min(this.d.vmax + 3, this.v + 1.2);   // pouso limpo na descida dá embalo
    this.cg = -1; this.avisa('pouso', perfeito, pequeno);
  }
  cair(motivo, xr) {
    this.queda = { t: 0, rot: 0, xr, rochaX: xr }; this.stats.quedas++; this.chain = 0; this.combo = 1; this.comboT = 0; this.ultSig = '';
    this.modo = 'queda'; this.air = false; this.ar = null; this.pose = ''; this.v = 0; this.avisa('caiu');
    this.on.evento(motivo, 'ruim', 0, 1); this.y = Math.max(this.y, this.ter(this.x)); this.vyq = 4;
  }
  cai(d) {
    const q = this.queda; q.t += d; q.rot = Math.min(1, q.t / .7);
    this.vyq -= 14 * d; this.y = Math.max(this.ter(this.x), this.y + this.vyq * d);
    if (q.t > 1.5) { this.x = Math.max(this.x, q.xr || this.x); this.y = this.ter(this.x); this.modo = 'rola'; this.v = 2.5; this.queda = null; this.air = false; this.invul = .9; this.cg = -1; this.a = Math.atan(this.decl(this.x)) / Math.PI * 180; }
  }

  hud() {
    const s = Math.floor(this.tt), mm = Math.floor(s / 60), ss = ('0' + (s % 60)).slice(-2), th = Math.atan(this.decl(this.x)) / Math.PI * 180;
    return { pts: Math.round(this.pts), combo: this.combo, comboT: clamp(this.comboT / 7, 0, 1), v: this.v / (this.d.vmax + 1), prog: clamp(this.x / this.d.L, 0, 1), pump: this.modo === 'rola' && !this.air && this.carga > .05, ar: this.air && !!this.ar && this.ar.hmax > .3, giro: -wrap(this.a - th), perigo: 0, rotulo: 'PISTA ' + (this.idx + 1) + '/3 · ' + this.TEMAS[this.idx % 3].nome + ' · ' + mm + ':' + ss, modo: this.modo, dica: this.dica() };
  }
  // aviso curto na tela na hora certa
  dica() {
    if (this.modo !== 'rola' || this.air) return ''; const x = this.x, v = Math.max(3, this.v); if (this.carga > .05) return this.decl(x) > .15 && this.decl(x + v * .16) < .1 ? 'SOLTE!' : ''; if (this.tt > .8 && this.tt - this.lastTap > 1.2 && this.v < 5) return 'TOQUE EM RITMO!';
    if (this.rocks.some(r => r.x > x && r.x - x < v * .62 + .3)) return 'PULE!'; if (this.rails && this.rails.some(r => r.x0 > x - .4 && r.x0 - x < v * .45)) return 'PULE E SEGURE!'; return '';
  }
}
