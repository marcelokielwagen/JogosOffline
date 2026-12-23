// HALF-PIPE: regras e física do skate na rampa em U. Aqui não há desenho (fica em halfpipe-cena.js).
// Você bombeia no fundo da rampa, sobe a parede, voa, gira, agarra e pousa para os juízes.

const G = 11, GA = 15, VMAX = 14.5;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180;

export const HPD = {
  facil:   { nome: 'Fácil',   R: 3.4, F: 3.0, tol: 75, zona: 2.5, atrito: .35, ref: 14000, dur: 45 },
  normal:  { nome: 'Normal',  R: 3.8, F: 3.2, tol: 52, zona: 2.0, atrito: .5,  ref: 17000, dur: 45 },
  dificil: { nome: 'Difícil', R: 4.2, F: 3.2, tol: 36, zona: 1.6, atrito: .7,  ref: 16000, dur: 45 },
};
const GIRO_PTS = [0, 150, 400, 800, 1400, 2200, 3200];

export class HalfPipe {
  constructor() {
    this.on = { evento() {}, fim() {} }; this.ouve = {}; this.inp = { x: 0, y: 0, grab: false }; this.t = 0; this.torcida = 0;
    this.comecar('normal', 0); this.modo = 'parado';
  }
  avisa(q, ...a) { if (this.ouve[q]) this.ouve[q](...a); }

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

  // ---------- corrida ----------
  comecar(dif, idx) {
    this.dif = dif; this.d = HPD[dif]; this.idx = idx;
    this.modo = 'pronto'; this.tempo = this.d.dur; this.pts = 0; this.combo = 1; this.chain = 0; this.comboT = 0; this.ultSig = '';
    this.u = -this.umax + .02; this.v = 0; this.dir = 1; this.bombeou = false; this.fimT = 0; this.pl = null;
    this.ar = null; this.queda = null; this.hold = 0; this.flipPend = false; this.ang = 0; this.z = 0; this.bd = null;
    this.stats = { manobras: 0, quedas: 0, giroMax: 0, altMax: 0, grabs: 0, flips: 0, grinds: 0 };
    this.avisa('nova');
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'rola'; this.v = .5; this.avisa('apito'); } }
  parar() { this.modo = 'parado'; }
  aperta(k) { if (k === 'A' && this.modo === 'rola') this.bombeia(); }

  bombeia() {
    const z = this.d.zona, p = this.ponto(this.u);
    if (Math.abs(this.u) <= z && !this.bombeou) {
      const q = 1 - Math.abs(this.u) / z, agach = this.inp.y < -.4;
      const s = Math.sign(this.v) || this.dir, b = (1.6 + 3.0 * q) * (agach ? 1.25 : 1);
      this.v = clamp(this.v + s * b, -VMAX, VMAX); this.bombeou = true; this.stats.bombeios = (this.stats.bombeios || 0) + 1;
      const bp = 15 + 35 * q; this.pts += bp; this.on.evento(q > .75 ? 'BOMBEIO PERFEITO!' : 'BOMBEIO', q > .75 ? 'otimo' : 'bom', Math.round(bp), 1); this.avisa('impulso', q);
    } else { this.v -= Math.sign(this.v || 1) * .5; this.avisa('falha'); }
  }
  pontua(texto, pts, cls) {
    const m = this.combo; this.pts += pts * m; this.comboT = 6; this.chain++; this.combo = Math.min(4, 1 + Math.floor(this.chain / 2));
    this.on.evento(texto, cls || 'bom', Math.round(pts * m), m);
  }

  // ---------- simulação ----------
  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    if (this.modo !== 'parado') { let r = dt; while (r > 0) { const d = Math.min(r, 1 / 120); this.sim(d); r -= d; } }
    this.torcida = Math.max(0, this.torcida - dt);
  }
  sim(d) {
    const m = this.modo;
    if (m === 'pronto' || m === 'parado') return;
    if (this.comboT > 0) { this.comboT -= d; if (this.comboT <= 0) { this.chain = 0; this.combo = 1; } }
    if (m === 'rola' || m === 'ar' || m === 'plant' || m === 'borda') { this.tempo -= d; if (this.tempo <= 0 && m === 'rola') { this.tempo = 0; this.acaba(); return; } this.tempo = Math.max(0, this.tempo); }
    if (m === 'rola') this.rola(d);
    else if (m === 'ar') this.voa(d);
    else if (m === 'plant') this.planta(d);
    else if (m === 'borda') this.naBorda(d);
    else if (m === 'queda') this.cai(d);
    else if (m === 'fim') { this.fimT += d; this.rola(d, true); if (this.fimT > 1.8 && !this.fimFeito) { this.fimFeito = true; this.modo = 'parado'; this.on.fim({ pts: this.pts, stats: this.stats }); } }
  }
  acaba() { this.modo = 'fim'; this.fimT = 0; this.fimFeito = false; this.torcida = 2; this.avisa('aplauso', .7); this.on.evento('TEMPO!', 'otimo', 0, 1); }

  rola(d, solto) {
    const p = this.ponto(this.u), s = this.u < 0 ? -1 : 1, atr = this.d.atrito;
    // gravidade ao longo da superfície, atrito de rolamento e leve arrasto
    this.v += -G * Math.sin(p.th) * s * d;
    this.v -= Math.sign(this.v) * Math.min(Math.abs(this.v), atr * d) + this.v * Math.abs(this.v) * .004 * d;
    this.v = clamp(this.v, -VMAX, VMAX);
    this.u += this.v * d; this.z += (1.3 * Math.sin(this.t * .32) - this.z) * (1 - Math.exp(-1.3 * d));   // cada passada desce por uma linha diferente
    if (Math.abs(this.v) > .4) this.dir = this.v > 0 ? 1 : -1;
    if (Math.abs(this.u) > this.d.zona + .8) this.bombeou = false;
    // saiu pela borda: decola
    if (!solto && Math.abs(this.u) >= this.umax) {
      const q = this.ponto(this.umax), sg = this.u < 0 ? -1 : 1, vv = Math.abs(this.v);
      if (vv < .8) { this.u = sg * (this.umax - .02); this.v = -sg * .3; return; }
      if (vv < 5.2 && this.inp.grab) { this.pl = { t: 0, lado: sg, vv }; this.modo = 'plant'; this.hold = 1; this.avisa('plant'); return; }   // devagar na borda: apoio de mão
      if (vv < 5.4 && !this.inp.grab && (Math.abs(this.inp.x) > .4 || this.inp.y < -.5)) { this.bd = { t: 0, lado: sg, vv, tipo: Math.abs(this.inp.x) > .4 ? (this.inp.y < -.4 ? 'smith' : 'grind') : 'rock', dir: Math.sign(this.inp.x) || 1 }; this.modo = 'borda'; this.avisa('grind'); return; }   // devagar na borda com direção: desliza no cano
      this.ar = { x: sg * this.meia, y: this.d.R, vx: -sg * .16 * GA / (2 * Math.max(2, vv)), vy: vv * .97, inv: false, heel: false, spin: 0, spinV: 0, grabT: 0, flipN: 0, flipT: -1, hmax: 0, t: 0, lado: sg, grabbing: false, ang0: -sg * 1.25 };
      this.modo = 'ar'; this.hold = 0; this.avisa('pulo');
    }
    this.inputsB(d, false);
  }
  // apoio de mão na borda (handplant): segure para equilibrar, solte antes de cair
  planta(d) {
    const p = this.pl; p.t += d; if (p.t > 1.25) { this.ar = { x: p.lado * this.meia, y: this.d.R }; this.pl = null; this.cair('DEMOROU DEMAIS!'); return; }
    if (this.inp.grab || p.t < .18) return; let pts = 90 + 330 * Math.min(1, p.t); if (this.ultSig === 'plant') pts *= .5; this.ultSig = 'plant'; this.stats.manobras++;
    this.pontua(p.t > .85 ? 'HANDPLANT NO LIMITE!' : 'HANDPLANT', pts, 'otimo'); this.u = p.lado * (this.umax - .05); this.v = -p.lado * (p.vv * .6 + 2.2); this.modo = 'rola'; this.pl = null; this.hold = 0; this.bombeou = false; this.avisa('pouso', true);
  }
  // truques no cano: grind (segure para o lado e deslize) e rock (para baixo: metade da prancha passa da borda e volta)
  naBorda(d) {
    const b = this.bd, rock = b.tipo === 'rock'; b.t += d; if (!rock) this.z += b.dir * 3.6 * d * Math.min(1, b.t * 6); const segura = Math.abs(this.inp.x) > .3 && Math.sign(this.inp.x) === b.dir;
    if (rock ? b.t < .62 : (segura || b.t < .25) && b.t < 1.15 && Math.abs(this.z) < 3.9) return; const pts = (rock ? 110 : 90 + 330 * b.t) * (this.ultSig === b.tipo ? .5 : 1); this.ultSig = b.tipo; this.stats.manobras++; this.stats.grinds++;
    this.pontua(rock ? 'ROCK TO FAKIE' : b.tipo === 'smith' ? 'SMITH GRIND' : b.t > .9 ? 'GRIND LONGO!' : '50-50 GRIND', pts, b.t > .9 ? 'otimo' : 'bom'); this.u = b.lado * (this.umax - .05); this.v = -b.lado * (b.vv * .55 + 2.4); this.modo = 'rola'; this.bd = null; this.bombeou = false; this.avisa('pouso', false);
  }
  inputsB(d, ar) {
    // botão MANOBRA: segurar = agarrar; toque rápido = kickflip
    if (this.inp.grab) { this.hold += d; if (ar && this.ar && this.hold > .22) { if (!this.ar.grabbing) { this.ar.grabbing = true; this.stats.grabs++; this.avisa('truque'); } this.ar.grabT += d; this.ar.pega = this.inp.y > .5 ? 'METHOD' : this.inp.y < -.5 ? 'STALEFISH' : Math.abs(this.inp.y) < .2 && this.ar.pega ? this.ar.pega : 'INDY'; } }
    else { if (this.hold > 0 && this.hold < .22 && ar && this.ar && this.ar.flipT < 0 && this.ar.t < this.ar.vy0T - .5) { this.ar.flipT = 0; this.ar.flipN++; this.ar.heel = this.inp.y < -.4; this.stats.flips++; this.avisa('truque'); } this.hold = 0; if (this.ar) this.ar.grabbing = false; }
  }
  voa(d) {
    const a = this.ar; if (a.t === 0) { a.vy0T = 2 * a.vy / GA; }
    a.t += d; a.vy -= GA * d; a.y += a.vy * d; a.x += a.vx * d; a.hmax = Math.max(a.hmax, a.y - this.d.R);
    const alvo = Math.abs(this.inp.x) > .3 ? Math.sign(this.inp.x) * 540 : 0;
    a.spinV += clamp(alvo - a.spinV, -1800 * d, 1800 * d) * (alvo ? 1 : .4); a.spin += a.spinV * d;
    this.stats.giroMax = Math.max(this.stats.giroMax, Math.abs(a.spin)); this.stats.altMax = Math.max(this.stats.altMax, a.hmax);
    if (!a.inv && this.inp.y < -.5 && alvo && !a.grabbing && a.t < a.vy0T * .45 && a.vy0T > .75) { a.inv = true; this.avisa('truque'); }   // girando com ↓: vira de cabeça para baixo (McTwist)
    if (a.flipT >= 0) { a.flipT += d; if (a.flipT > .55) a.flipT = -2; }
    this.inputsB(d, true);
    const sup = this.alturaEm(a.x);
    if (a.vy < 0 && a.y <= sup.y) this.pousa(sup);
  }
  pousa(sup) {
    const a = this.ar, sg = a.x < 0 ? -1 : 1; a.y = sup.y;
    const e = Math.abs(a.spin - 180 * Math.round(a.spin / 180));
    if (a.flipT >= 0 || e > this.d.tol) { this.cair(e > this.d.tol ? 'POUSO TORTO!' : 'CAIU NO MEIO DO FLIP!'); return; }
    const perfeito = e < 14, n = Math.round(Math.abs(a.spin) / 180), grab = a.grabT >= .25;
    const sig = n + '|' + (grab ? 1 : 0) + '|' + a.flipN + (a.inv ? 'i' : '') + (grab ? a.pega : '');
    let pts = 60 + 55 * Math.max(0, a.hmax) + GIRO_PTS[Math.min(6, n)] + (grab ? 90 + 110 * Math.min(4, a.grabT) : 0) + 250 * a.flipN + (a.inv ? 450 : 0);
    if (perfeito) pts *= 1.25; if (sig === this.ultSig) pts *= .5;
    this.ultSig = sig; this.stats.manobras++;
    const nomes = []; if (a.inv) nomes.push(n >= 3 ? 'McTWIST ' + n * 180 : 'INVERT ' + (n * 180 || '')); else if (n > 1) nomes.push(n * 180); else if (n && !grab && !a.flipN) nomes.push(a.spin * a.lado > 0 ? 'FRONTSIDE AIR' : 'BACKSIDE AIR'); if (a.flipN) nomes.push(a.flipN > 1 ? 'DOUBLE FLIP' : a.heel ? 'HEELFLIP' : 'KICKFLIP'); if (grab) nomes.push((a.pega || 'INDY') + (n < 2 && !a.flipN && !a.inv ? ' AIR' : ''));
    const nome = nomes.length ? nomes.join(' ') : 'AIR ' + a.hmax.toFixed(1) + 'm';
    this.pontua((perfeito ? 'LIMPO! ' : '') + nome, pts, n >= 2 || a.flipN || perfeito ? 'otimo' : 'bom');
    // volta a rolar com a velocidade do voo projetada na parede
    const f = sup.f, vOut = a.vx * sg * Math.cos(f) + a.vy * Math.sin(f);
    this.u = sg * (this.d.F + this.d.R * f); this.v = clamp(vOut * sg, -VMAX, VMAX) * .98;
    this.modo = 'rola'; this.ar = null; this.bombeou = true; this.hold = 0;
    this.avisa('pouso', perfeito); this.torcida = Math.max(this.torcida, n >= 2 ? 1.5 : .8);
  }
  cair(motivo) {
    const a = this.ar; this.queda = { t: 0, x: a ? a.x : this.ponto(this.u).x, y: a ? a.y : 0, rot: 0 };
    this.stats.quedas++; this.chain = 0; this.combo = 1; this.comboT = 0; this.ultSig = '';
    this.modo = 'queda'; this.ar = null; this.avisa('caiu');
    this.on.evento(motivo, 'ruim', 0, 1);
  }
  cai(d) {
    const q = this.queda; q.t += d; q.rot += 9 * d; q.y = Math.max(0, q.y - 9 * d * (q.t < .6 ? 1 : .2)); q.x = lerp(q.x, 0, 2 * d);
    if (q.t > 1.3) { this.modo = 'rola'; this.u = 0; this.v = Math.sign(this.dir) * 2.5; this.queda = null; this.bombeou = false; }
  }


  hud() {
    const a = this.ar, s = Math.floor(this.tempo), mm = Math.floor(s / 60), ss = ('0' + (s % 60)).slice(-2);
    return { pts: Math.round(this.pts), combo: this.combo, comboT: clamp(this.comboT / 6, 0, 1), v: Math.abs(this.v) / VMAX, prog: clamp(1 - this.tempo / this.d.dur, 0, 1), pump: this.modo === 'rola' && Math.abs(this.u) <= this.d.zona && !this.bombeou, ar: !!a, giro: a ? a.spin : 0, perigo: 0, rotulo: 'CORRIDA ' + (this.idx + 1) + '/3 · ' + mm + ':' + ss, modo: this.modo, dica: this.modo === 'rola' && !this.bombeou && Math.abs(this.u) <= this.d.zona && Math.abs(this.v) > .8 ? 'BOMBEIE!' : this.modo === 'plant' ? (this.pl.t > .85 ? 'SOLTE!' : 'SEGURE…') : this.modo === 'borda' && this.bd.tipo !== 'rock' ? 'SEGURE P/ DESLIZAR' : '' };
  }
}
