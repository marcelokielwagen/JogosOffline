// FLYING DISK: regras do disco na praia, com vento. Aqui não há desenho (fica em disco-cena.js).
// Segure LANÇAR e solte para atirar o disco ao parceiro; quando ele voltar, toque PEGAR na altura certa.

const G = 5.2, ST = .01;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / .7;

export const DSD = {
  facil:   { nome: 'Fácil',   D0: 12, sig: .8, cobre: 2.4,  vento: 1.5, tolY: .75, ref: 4200, dur: 60 },
  normal:  { nome: 'Normal',  D0: 16, sig: 1.2, cobre: 2,  vento: 2.8, tolY: .55, ref: 5400, dur: 60 },
  dificil: { nome: 'Difícil', D0: 20, sig: 1.6, cobre: 1.6,  vento: 4.2, tolY: .4,  ref: 6200, dur: 60 },
};
const STY = { alto: { y: 1.75, mult: 1.4, nome: 'PEGADA ALTA' }, medio: { y: 1.05, mult: 1, nome: 'PEGADA' }, baixo: { y: .35, mult: 1.5, nome: 'PEGADA RASTEIRA' }, mergulho: { y: .8, mult: 2, nome: 'MERGULHO' } };

export class Disco {
  constructor() {
    this.on = { evento() {}, fim() {} }; this.ouve = {}; this.inp = { x: 0, y: 0, grab: false }; this.t = 0; this.torcida = 0;
    this.comecar('normal', 0); this.modo = 'parado';
  }
  avisa(q, ...a) { if (this.ouve[q]) this.ouve[q](...a); }

  // física do disco (mesma regra no jogo e na previsão)
  voo(x0, y0, vx, vy, wa, pts) {
    let x = x0, y = y0, t = 0; const tr = [];
    while (y > 0 && t < 9) { const lift = 1 - .35 * Math.min(1, Math.abs(vx) / 10); vx += (wa - .05 * vx) * ST; vy -= G * lift * ST; x += vx * ST; y += vy * ST; t += ST; if (pts && ((t / ST) | 0) % 8 === 0) tr.push([x, y]); }
    return { x, t, tr };
  }
  comecar(dif, idx) {
    this.dif = dif; this.d = DSD[dif]; this.idx = idx;
    this.modo = 'pronto'; this.tempo = this.d.dur; this.pts = 0; this.chain = 0; this.mult = 1; this.fimT = 0; this.fimFeito = false;
    this.catches = 0; this.D = this.d.D0; this.windT = Math.random() * 6; this.wind = 0; this.acc = 0; this.pend = null; this.ultSty = '';
    this.pl = { x: -this.D / 2, pose: 'idle', pt: 0, dir: 1 }; this.pq = { x: this.D / 2, pose: 'idle', pt: 0, dir: -1 };
    this.disc = { x: 0, y: 1.2, vx: 0, vy: 0, rot: 0 }; this.de = 'p'; this.carga = 0; this.ready = false; this.miraT = 0;
    this.stats = { lances: 0, pegadas: 0, perfeitos: 0, erros: 0, mergulhos: 0, maxSeq: 0, distMax: 0 };
    this.marcos = new Set(); this.perd = false; this.hint = true; this.curva = 0;
    this.avisa('nova');
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'mira'; this.entra(); this.avisa('apito'); } }
  parar() { this.modo = 'parado'; }
  aperta(k) { if (k === 'A' && this.modo === 'voo' && this.de === 'q') this.pend = { t: .12, y: this.inp.y, x: this.inp.x }; }
  entra() { this.pl.x = -this.D / 2; this.pq.x = this.D / 2; this.pl.pose = 'idle'; this.pq.pose = 'idle'; this.carga = 0; this.ready = false; this.miraT = 0; this.perd = false; this.disc.x = this.pl.x + .5; this.disc.y = 1.2; }

  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    if (this.modo !== 'parado') { this.acc += dt; while (this.acc >= ST) { this.sim(ST); this.acc -= ST; } }
    this.torcida = Math.max(0, this.torcida - dt);
  }
  sim(d) {
    const m = this.modo; if (m === 'parado' || m === 'pronto') return;
    if (m !== 'voo') this.windT += d; if (m !== 'voo') this.wind = clamp(Math.sin(this.windT * .35 + this.idx) * .6 + Math.sin(this.windT * .9) * .4, -1, 1) * this.d.vento;
    for (const q of [this.pl, this.pq]) q.pt += d;
    if (m !== 'fim') { this.tempo -= d; if (this.tempo <= 0) { this.tempo = 0; this.acaba(); return; } }
    if (m === 'mira') this.mira(d);
    else if (m === 'voo') this.voando(d);
    else if (m === 'troca') { this.pq.pt += 0; this.trocaT -= d; this.disc.x = this.pq.x + (-.5); this.disc.y = 1.2; if (this.trocaT <= 0) this.devolve(); }
    else if (m === 'pega') { this.trocaT -= d; if (this.trocaT <= 0) { this.D = Math.min(this.d.D0 + 10, this.d.D0 + 1.2 * Math.floor(this.catches / 3)); this.entra(); this.modo = 'mira'; } }
    else if (m === 'pausa') { this.trocaT -= d; if (this.trocaT <= 0) { this.entra(); this.modo = 'mira'; } }
    else if (m === 'fim') { this.fimT += d; if (this.fimT > 1.8 && !this.fimFeito) { this.fimFeito = true; this.modo = 'parado'; this.on.fim({ pts: this.pts, stats: this.stats }); } }
  }
  acaba() { this.modo = 'fim'; this.fimT = 0; this.pend = null; this.torcida = 2; this.avisa('aplauso', .8); this.on.evento('TEMPO!', 'otimo', 0, 1); }

  // ---------- lançar ----------
  params() { const th = lerp(10, 50, (this.inp.y + 1) / 2) * Math.PI / 180, s = 3.2 + 10 * this.carga; return { th, s }; }
  mira(d) {
    const g = this.inp.grab;
    if (!this.ready) { if (!g) this.ready = true; return; }
    this.miraT += d;
    if (g) { this.carga = Math.min(1, this.carga + d / 1.4); this.charging = true; this.pl.pose = 'carga'; }
    else if (this.charging) { this.lanca(); return; }
    if (this.miraT > 6 && !this.charging) { this.carga = .5; this.lanca(); return; }
    this.disc.x = this.pl.x + .5; this.disc.y = 1.2;
  }
  lanca() {
    this.charging = false; this.hint = false;
    const { th, s } = this.params(), vx = s * Math.cos(th), vy = s * Math.sin(th); this.disc = { x: this.pl.x + .5, y: 1.2, vx, vy, rot: 0 };
    const land = this.voo(this.disc.x, this.disc.y, vx, vy, this.wind).x, err = land - this.pq.x; this.errP = err; this.landP = land;
    this.de = 'p'; this.modo = 'voo'; this.avisa('lancou', 0); this.perd = false; this.pl.pose = 'throw'; this.pl.pt = 0; this.stats.lances++; this.stats.distMax = Math.max(this.stats.distMax, this.D);
    this.curva = Math.abs(this.inp.x) > .5 ? Math.sign(this.inp.x) : 0; this.cover = this.d.cobre - (this.curva ? .5 : 0); this.pqAlvo = this.pq.x + clamp(err, -3, 3); this.pend = null; this.avisa('pulo'); this.carga = 0;
  }
  devolve() {
    const dir = -1, th = (22 + Math.random() * 24) * Math.PI / 180, alvo = this.pl.x + clamp(gauss() * this.d.sig, -2.7, 2.7); this.curva = (Math.random() - .5) * .8;
    let lo = 4, hi = 26; for (let i = 0; i < 22; i++) { const s = (lo + hi) / 2, x = this.voo(this.pq.x - .5, 1.2, dir * s * Math.cos(th), s * Math.sin(th), this.wind).x; if (x > alvo) lo = s; else hi = s; }
    const s = (lo + hi) / 2, vx = dir * s * Math.cos(th), vy = s * Math.sin(th);
    this.disc = { x: this.pq.x - .5, y: 1.2, vx, vy, rot: 0 }; const land = this.voo(this.disc.x, this.disc.y, vx, vy, this.wind).x, off = land - this.pl.x;
    this.offL = off; this.plAlvo = this.pl.x + clamp(off, -1.6, 1.6); this.gap = Math.max(0, Math.abs(off) - 1.6); this.landQ = land; this.reach = off > 0 ? 1 : -1;
    this.de = 'q'; this.modo = 'voo'; this.avisa('lancou', 1); this.perd = false; this.pq.pose = 'throw'; this.pq.pt = 0; this.pend = null; this.avisa('pulo');
  }
  voando(d) {
    const D = this.disc; const lift = 1 - .35 * Math.min(1, Math.abs(D.vx) / 10);
    D.vx += (this.wind - .05 * D.vx) * d; D.vy -= G * lift * d; D.x += D.vx * d; D.y += D.vy * d; D.rot += 16 * d;
    if (this.de === 'p') {
      // parceiro corre até onde o disco vai cair
      this.pq.x += clamp(this.pqAlvo - this.pq.x, -6 * d, 6 * d); this.pq.pose = Math.abs(this.pqAlvo - this.pq.x) > .1 ? 'corre' : this.pq.pose;
      const falta = Math.abs(this.errP); if (D.vy < 0 && D.y < 1.5 && Math.abs(D.x - this.pq.x) < (falta > this.cover ? 1.4 : .9)) { this.pegaQ(); return; }
    } else {
      this.pl.x += clamp(this.plAlvo - this.pl.x, -6 * d, 6 * d); this.pl.pose = Math.abs(this.plAlvo - this.pl.x) > .1 ? 'corre' : 'espera';
      if (this.pend) { if (this.tenta()) { this.pend = null; return; } this.pend.t -= d; if (this.pend.t <= 0) { this.pend = null; this.avisa('falha'); } }
    }
    if (D.y <= 0) { D.y = 0; this.erra(); }
  }
  pegaQ() {
    const err = Math.abs(this.errP), perfeito = err < .6, mergulho = err > this.cover;
    this.modo = 'troca'; this.trocaT = .65; this.pq.pose = mergulho ? 'mergulho' : ['catchmid', 'catchhi', 'catchlo'][(Math.random() * 3) | 0]; this.pq.pt = 0; this.disc.vx = this.disc.vy = 0;
    let pts = (20 + 4 * this.D) * (perfeito ? 1.4 : mergulho ? .8 : 1) * (this.curva ? 1.5 : 1); this.catches++; this.stats.pegadas++;
    this.pontua((this.curva ? 'CURVA! ' : '') + (perfeito ? 'LANÇAMENTO PERFEITO!' : mergulho ? 'ELE MERGULHOU!' : this.curva ? '' : 'BOA!'), pts, perfeito ? 'otimo' : 'bom'); if (perfeito) this.stats.perfeitos++; if (mergulho) this.stats.mergulhos++;
    this.avisa('impulso', perfeito ? .9 : .5); this.marco();
  }
  tenta() {
    const D = this.disc, p = this.pend, d = this.d; if (D.vy > 0 || D.y > 2.4 || this.perd) return false;
    let sty = p.y > .5 ? 'alto' : p.y < -.5 ? 'baixo' : 'medio';
    if (this.gap > 0) { if (Math.abs(p.x) > .5 && Math.sign(p.x) === this.reach && this.gap < 1.4) sty = 'mergulho'; else { this.perd = true; this.on.evento('LONGE DEMAIS! (mergulhe)', 'ruim', 0, 1); this.avisa('falha'); this.pl.pose = 'espera'; return true; } }
    else if (Math.abs(p.x) > .5 && Math.sign(p.x) === this.reach && Math.abs(this.offL) > 1) sty = 'mergulho';
    const S = STY[sty], tol = d.tolY * (sty === 'mergulho' ? 1.3 : 1), q = 1 - Math.abs(D.y - S.y) / tol;
    if (q <= 0) { this.perd = true; this.on.evento(D.y > S.y ? 'CEDO DEMAIS' : 'TARDE DEMAIS', 'ruim', 0, 1); this.avisa('falha'); return true; }
    const perfeito = q > .8; let pts = (40 + 4 * this.D) * S.mult * (perfeito ? 1.25 : 1); if (sty === this.ultSty) pts *= .5; this.ultSty = sty;
    this.catches++; this.stats.pegadas++; if (perfeito) this.stats.perfeitos++; if (sty === 'mergulho') this.stats.mergulhos++;
    this.pl.pose = { alto: 'catchhi', medio: 'catchmid', baixo: 'catchlo', mergulho: 'mergulho' }[sty]; this.pl.pt = 0;
    this.pontua((perfeito ? 'PERFEITA! ' : '') + S.nome, pts, perfeito || sty !== 'medio' ? 'otimo' : 'bom');
    this.modo = 'pega'; this.trocaT = .7; D.vx = D.vy = 0; this.avisa('impulso', .4 + q * .5); this.avisa('truque'); this.torcida = Math.max(this.torcida, sty === 'mergulho' ? 1.6 : .7); this.marco();
    return true;
  }
  erra() {
    let txt;
    if (this.de === 'p') { txt = this.errP > 0 ? 'LONGE DEMAIS!' : 'CURTO DEMAIS!'; this.pq.pose = 'triste'; }
    else { txt = this.perd ? 'O DISCO CAIU!' : 'NÃO PEGOU!'; this.pl.pose = 'triste'; }
    this.stats.erros++; this.chain = 0; this.mult = 1; this.ultSty = ''; this.modo = 'pausa'; this.trocaT = 1.4; this.avisa('caiu');
    if (!this.perd || this.de === 'p') this.on.evento(txt, 'ruim', 0, 1);
  }
  pontua(texto, pts, cls) { const m = this.mult; this.pts += pts * m; this.chain++; this.stats.maxSeq = Math.max(this.stats.maxSeq, this.chain); this.mult = Math.min(4, 1 + Math.floor(this.chain / 3)); this.on.evento(texto, cls || 'bom', Math.round(pts * m), m); }
  marco() { for (const mk of [5, 10, 20]) if (this.chain === mk && !this.marcos.has(mk)) { this.marcos.add(mk); const bo = mk * 20; this.pts += bo; this.on.evento(mk + ' SEGUIDOS!', 'otimo', bo, 1); this.torcida = 2.2; this.avisa('fanfarra', 2); this.avisa('aplauso', .7); } }

  hud() {
    const s = Math.ceil(this.tempo), mm = Math.floor(s / 60), ss = ('0' + (s % 60)).slice(-2);
    return { pts: Math.round(this.pts), combo: this.mult, comboT: clamp(this.chain % 3 / 3, 0, 1), v: this.modo === 'mira' ? this.carga : 0, prog: clamp(1 - this.tempo / this.d.dur, 0, 1), pump: this.modo === 'voo' && this.de === 'q' && this.disc.vy < 0 && this.disc.y < 2.4, ar: false, giro: 0, perigo: 0, rotulo: 'RODADA ' + (this.idx + 1) + '/3 · ' + mm + ':' + ss + ' · ' + Math.round(this.D) + ' m', cbTxt: 'SEGUIDOS ' + this.chain + (this.mult > 1 ? ' · x' + this.mult : ''), modo: this.modo, dica: this.dica() };
  }
  dica() {
    if (this.modo === 'mira') return !this.charging && this.miraT > 1 ? 'SEGURE LANÇAR' : ''; if (this.modo !== 'voo' || this.de !== 'q' || this.perd) return ''; const D = this.disc; if (D.vy > 0 || D.y > 2.6) return ''; if (this.gap > 0) return this.reach > 0 ? 'MERGULHE →' : '← MERGULHE'; return D.y < 2.1 ? 'PEGUE!' : '';
  }
}
