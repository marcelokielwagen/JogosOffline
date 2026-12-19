// FLYING DISK — frisbee numa praia, com vento (inspirado em California Games). Canvas 2D, pixel art 480x270.
// Segure LANÇAR e solte para atirar o disco ao parceiro; quando ele voltar, toque PEGAR na altura certa.
import { Som } from './audio.js';

export const W = 480, H = 270;
const GY = 214, G = 5.2, ST = .01;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / .7;
const COR = { contorno: '#0f1d3a' };

export const DSD = {
  facil:   { nome: 'Fácil',   D0: 12, sig: .8,  vento: 1.5, tolY: .75, ref: 2200, dur: 60 },
  normal:  { nome: 'Normal',  D0: 16, sig: 1.3, vento: 2.8, tolY: .55, ref: 2600, dur: 60 },
  dificil: { nome: 'Difícil', D0: 20, sig: 1.9, vento: 4.2, tolY: .4,  ref: 3600, dur: 60 },
};
const TEMAS = [
  { ceu: ['#4a9ee8', '#66b4ee', '#8cc8f2', '#b4dcf2', '#dcecde', '#f8e8b0'], mar: ['#3aa0c8', '#2e8ab8'], areia: ['#f0dca0', '#e4cc88'], sol: [380, 62], noite: false },
  { ceu: ['#4a2a8e', '#8a3a96', '#c8488e', '#f0607a', '#ff8a62', '#ffd078'], mar: ['#7a4a9a', '#5a3a8a'], areia: ['#e8c898', '#d8b480'], sol: [140, 112], noite: false },
  { ceu: ['#0a1030', '#141c48', '#222a60', '#363a78', '#4a4a88', '#6a5a98'], mar: ['#1a2a58', '#14204a'], areia: ['#b8a888', '#a89878'], sol: [360, 60], noite: true },
];
const STY = { alto: { y: 1.75, mult: 1.4, nome: 'PEGADA ALTA' }, medio: { y: 1.05, mult: 1, nome: 'PEGADA' }, baixo: { y: .35, mult: 1.5, nome: 'PEGADA RASTEIRA' }, mergulho: { y: .8, mult: 2, nome: 'MERGULHO' } };

export class Disco {
  constructor(canvas) {
    this.cv = canvas; canvas.width = W; canvas.height = H;
    this.g = canvas.getContext('2d', { alpha: false }); this.g.imageSmoothingEnabled = false;
    this.on = { evento() {}, fim() {} };
    this.inp = { x: 0, y: 0, grab: false };
    this.spr = document.createElement('canvas'); this.spr.width = 88; this.spr.height = 80; this.sg = this.spr.getContext('2d'); this.sg.imageSmoothingEnabled = false;
    this.t = 0; this.parts = []; this.shake = 0; this.flash = 0; this.torcida = 0; this.ks = 17;
    this.comecar('normal', 0); this.modo = 'parado';
  }

  // física do disco (mesma regra no jogo e na previsão)
  voo(x0, y0, vx, vy, wa, pts) {
    let x = x0, y = y0, t = 0; const tr = [];
    while (y > 0 && t < 9) { const lift = 1 - .35 * Math.min(1, Math.abs(vx) / 10); vx += (wa - .05 * vx) * ST; vy -= G * lift * ST; x += vx * ST; y += vy * ST; t += ST; if (pts && ((t / ST) | 0) % 8 === 0) tr.push([x, y]); }
    return { x, t, tr };
  }
  comecar(dif, idx) {
    this.dif = dif; this.d = DSD[dif]; this.idx = idx; this.th = TEMAS[idx % 3]; this.fundoC = null;
    this.modo = 'pronto'; this.tempo = this.d.dur; this.pts = 0; this.chain = 0; this.mult = 1; this.fimT = 0; this.fimFeito = false;
    this.catches = 0; this.D = this.d.D0; this.windT = Math.random() * 6; this.wind = 0; this.acc = 0; this.pend = null; this.ultSty = '';
    this.pl = { x: -this.D / 2, pose: 'idle', pt: 0, dir: 1 }; this.pq = { x: this.D / 2, pose: 'idle', pt: 0, dir: -1 };
    this.disc = { x: 0, y: 1.2, vx: 0, vy: 0, rot: 0 }; this.de = 'p'; this.carga = 0; this.ready = false; this.miraT = 0; this.trail = [];
    this.stats = { lances: 0, pegadas: 0, perfeitos: 0, erros: 0, mergulhos: 0, maxSeq: 0, distMax: 0 }; this.parts = [];
    this.marcos = new Set(); this.perd = false; this.hint = true;
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'mira'; this.entra(); Som.apito(); } }
  parar() { this.modo = 'parado'; Som.calar(); }
  aperta(k) { if (k === 'A' && this.modo === 'voo' && this.de === 'q') this.pend = { t: .12, y: this.inp.y, x: this.inp.x }; }
  entra() { this.pl.x = -this.D / 2; this.pq.x = this.D / 2; this.pl.pose = 'idle'; this.pq.pose = 'idle'; this.carga = 0; this.ready = false; this.miraT = 0; this.perd = false; this.disc.x = this.pl.x + .5; this.disc.y = 1.2; }

  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    this.ks += (clamp(440 / (this.D + 8), 11, 26) - this.ks) * Math.min(1, 3 * dt);
    if (this.modo !== 'parado') { this.acc += dt; while (this.acc >= ST) { this.sim(ST); this.acc -= ST; } }
    for (const p of this.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
    this.parts = this.parts.filter(p => p.l > 0);
    this.shake = Math.max(0, this.shake - 20 * dt); this.flash = Math.max(0, this.flash - 2 * dt); this.torcida = Math.max(0, this.torcida - dt);
    this.desenha();
  }
  sim(d) {
    const m = this.modo; if (m === 'parado' || m === 'pronto') return;
    this.windT += d; this.wind = clamp(Math.sin(this.windT * .35 + this.idx) * .6 + Math.sin(this.windT * .9) * .4, -1, 1) * this.d.vento;
    for (const q of [this.pl, this.pq]) q.pt += d;
    if (m !== 'fim') { this.tempo -= d; if (this.tempo <= 0) { this.tempo = 0; this.acaba(); return; } }
    if (m === 'mira') this.mira(d);
    else if (m === 'voo') this.voando(d);
    else if (m === 'troca') { this.pq.pt += 0; this.trocaT -= d; this.disc.x = this.pq.x + (-.5); this.disc.y = 1.2; if (this.trocaT <= 0) this.devolve(); }
    else if (m === 'pega') { this.trocaT -= d; if (this.trocaT <= 0) { this.D = Math.min(this.d.D0 + 10, this.d.D0 + 1.2 * Math.floor(this.catches / 3)); this.entra(); this.modo = 'mira'; } }
    else if (m === 'pausa') { this.trocaT -= d; if (this.trocaT <= 0) { this.entra(); this.modo = 'mira'; } }
    else if (m === 'fim') { this.fimT += d; if (this.fimT > 1.8 && !this.fimFeito) { this.fimFeito = true; this.modo = 'parado'; Som.calar(); this.on.fim({ pts: this.pts, stats: this.stats }); } }
    for (const t of this.trail) t.t -= d; this.trail = this.trail.filter(t => t.t > 0);
  }
  acaba() { this.modo = 'fim'; this.fimT = 0; this.pend = null; this.torcida = 2; Som.aplauso(.8); this.on.evento('TEMPO!', 'otimo', 0, 1); }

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
    this.de = 'p'; this.modo = 'voo'; this.perd = false; this.pl.pose = 'throw'; this.pl.pt = 0; this.stats.lances++; this.stats.distMax = Math.max(this.stats.distMax, this.D);
    this.cover = 1.8; this.pqAlvo = this.pq.x + clamp(err, -3, 3); this.pend = null; Som.pulo(); this.carga = 0;
  }
  devolve() {
    const dir = -1, th = (22 + Math.random() * 24) * Math.PI / 180, alvo = this.pl.x + gauss() * this.d.sig;
    let lo = 4, hi = 26; for (let i = 0; i < 22; i++) { const s = (lo + hi) / 2, x = this.voo(this.pq.x - .5, 1.2, dir * s * Math.cos(th), s * Math.sin(th), 0).x; if (x > alvo) lo = s; else hi = s; }
    const s = (lo + hi) / 2, vx = dir * s * Math.cos(th), vy = s * Math.sin(th);
    this.disc = { x: this.pq.x - .5, y: 1.2, vx, vy, rot: 0 }; const land = this.voo(this.disc.x, this.disc.y, vx, vy, this.wind).x, off = land - this.pl.x;
    this.offL = off; this.plAlvo = this.pl.x + clamp(off, -1.6, 1.6); this.gap = Math.max(0, Math.abs(off) - 1.6); this.landQ = land; this.reach = off > 0 ? 1 : -1;
    this.de = 'q'; this.modo = 'voo'; this.perd = false; this.pq.pose = 'throw'; this.pq.pt = 0; this.pend = null; Som.pulo();
  }
  voando(d) {
    const D = this.disc; const lift = 1 - .35 * Math.min(1, Math.abs(D.vx) / 10);
    D.vx += (this.wind - .05 * D.vx) * d; D.vy -= G * lift * d; D.x += D.vx * d; D.y += D.vy * d; D.rot += 16 * d;
    if (Math.random() < .6) this.trail.push({ x: D.x, y: D.y, t: .35 });
    if (this.de === 'p') {
      // parceiro corre até onde o disco vai cair
      this.pq.x += clamp(this.pqAlvo - this.pq.x, -6 * d, 6 * d); this.pq.pose = Math.abs(this.pqAlvo - this.pq.x) > .1 ? 'corre' : this.pq.pose;
      const falta = Math.abs(this.errP); if (D.vy < 0 && D.y < 1.5 && Math.abs(D.x - this.pq.x) < (falta > this.cover ? 1.4 : .9)) { this.pegaQ(); return; }
    } else {
      this.pl.x += clamp(this.plAlvo - this.pl.x, -6 * d, 6 * d); this.pl.pose = Math.abs(this.plAlvo - this.pl.x) > .1 ? 'corre' : 'espera';
      if (this.pend) { if (this.tenta()) { this.pend = null; return; } this.pend.t -= d; if (this.pend.t <= 0) { this.pend = null; Som.falha(); } }
    }
    if (D.y <= 0) { D.y = 0; this.erra(); }
  }
  pegaQ() {
    const err = Math.abs(this.errP), perfeito = err < .6, mergulho = err > this.cover;
    this.modo = 'troca'; this.trocaT = .65; this.pq.pose = mergulho ? 'mergulho' : ['catchmid', 'catchhi', 'catchlo'][(Math.random() * 3) | 0]; this.pq.pt = 0; this.disc.vx = this.disc.vy = 0;
    let pts = (20 + 4 * this.D) * (perfeito ? 1.4 : mergulho ? .8 : 1); this.catches++; this.stats.pegadas++;
    this.pontua(perfeito ? 'LANÇAMENTO PERFEITO!' : mergulho ? 'ELE MERGULHOU!' : 'BOA!', pts, perfeito ? 'otimo' : 'bom'); if (perfeito) this.stats.perfeitos++; if (mergulho) this.stats.mergulhos++;
    Som.impulso(perfeito ? .9 : .5); this.estrelas(this.pq.x, 1.2, perfeito ? 10 : 4); this.marco();
  }
  tenta() {
    const D = this.disc, p = this.pend, d = this.d; if (D.vy > 0 || D.y > 2.4 || this.perd) return false;
    let sty = p.y > .5 ? 'alto' : p.y < -.5 ? 'baixo' : 'medio';
    if (this.gap > 0) { if (Math.abs(p.x) > .5 && Math.sign(p.x) === this.reach && this.gap < 1.4) sty = 'mergulho'; else { this.perd = true; this.on.evento('LONGE DEMAIS! (mergulhe)', 'ruim', 0, 1); Som.falha(); this.pl.pose = 'espera'; return true; } }
    else if (Math.abs(p.x) > .5 && Math.sign(p.x) === this.reach && Math.abs(this.offL) > 1) sty = 'mergulho';
    const S = STY[sty], tol = d.tolY * (sty === 'mergulho' ? 1.3 : 1), q = 1 - Math.abs(D.y - S.y) / tol;
    if (q <= 0) { this.perd = true; this.on.evento(D.y > S.y ? 'CEDO DEMAIS' : 'TARDE DEMAIS', 'ruim', 0, 1); Som.falha(); return true; }
    const perfeito = q > .8; let pts = (40 + 4 * this.D) * S.mult * (perfeito ? 1.25 : 1); if (sty === this.ultSty) pts *= .5; this.ultSty = sty;
    this.catches++; this.stats.pegadas++; if (perfeito) this.stats.perfeitos++; if (sty === 'mergulho') this.stats.mergulhos++;
    this.pl.pose = { alto: 'catchhi', medio: 'catchmid', baixo: 'catchlo', mergulho: 'mergulho' }[sty]; this.pl.pt = 0;
    this.pontua((perfeito ? 'PERFEITA! ' : '') + S.nome, pts, perfeito || sty !== 'medio' ? 'otimo' : 'bom');
    this.modo = 'pega'; this.trocaT = .7; D.vx = D.vy = 0; Som.impulso(.4 + q * .5); Som.truque(); this.estrelas(D.x, D.y, perfeito ? 12 : 5); this.torcida = Math.max(this.torcida, sty === 'mergulho' ? 1.6 : .7); this.marco();
    return true;
  }
  erra() {
    let txt;
    if (this.de === 'p') { txt = this.errP > 0 ? 'LONGE DEMAIS!' : 'CURTO DEMAIS!'; this.pq.pose = 'triste'; }
    else { txt = this.perd ? 'O DISCO CAIU!' : 'NÃO PEGOU!'; this.pl.pose = 'triste'; }
    this.stats.erros++; this.chain = 0; this.mult = 1; this.ultSty = ''; this.modo = 'pausa'; this.trocaT = 1.4; this.shake = 2; Som.caiu(); this.poeira(this.disc.x, 8);
    if (!this.perd || this.de === 'p') this.on.evento(txt, 'ruim', 0, 1);
  }
  pontua(texto, pts, cls) { const m = this.mult; this.pts += pts * m; this.chain++; this.stats.maxSeq = Math.max(this.stats.maxSeq, this.chain); this.mult = Math.min(4, 1 + Math.floor(this.chain / 3)); this.on.evento(texto, cls || 'bom', Math.round(pts * m), m); }
  marco() { for (const mk of [5, 10, 20]) if (this.chain === mk && !this.marcos.has(mk)) { this.marcos.add(mk); const bo = mk * 20; this.pts += bo; this.on.evento(mk + ' SEGUIDOS!', 'otimo', bo, 1); this.torcida = 2.2; Som.fanfarra(2); Som.aplauso(.7); this.flash = .25; } }
  poeira(xm, n) { for (let i = 0; i < n; i++) this.parts.push({ x: this.sx(xm) + (Math.random() - .5) * 8, y: GY + 2, vx: (Math.random() - .5) * 60, vy: -Math.random() * 40, g: 140, l: .3 + Math.random() * .3, c: Math.random() < .5 ? '#f4e6b4' : '#d0c0a0' }); }
  estrelas(xm, ym, n) { for (let i = 0; i < n; i++) this.parts.push({ x: this.sx(xm), y: GY - ym * this.ks, vx: (Math.random() - .5) * 130, vy: (Math.random() - .5) * 130, g: 80, l: .3 + Math.random() * .25, c: Math.random() < .5 ? '#ffe840' : '#ffffff' }); }
  sx(x) { return 240 + x * this.ks; }

  hud() {
    const s = Math.ceil(this.tempo), mm = Math.floor(s / 60), ss = ('0' + (s % 60)).slice(-2);
    return { pts: Math.round(this.pts), combo: this.mult, comboT: clamp(this.chain % 3 / 3, 0, 1), v: this.modo === 'mira' ? this.carga : 0, prog: clamp(1 - this.tempo / this.d.dur, 0, 1), pump: this.modo === 'voo' && this.de === 'q' && this.disc.vy < 0 && this.disc.y < 2.4, ar: false, giro: 0, perigo: 0, rotulo: 'RODADA ' + (this.idx + 1) + '/3 · ' + mm + ':' + ss + ' · ' + Math.round(this.D) + ' m', cbTxt: 'SEGUIDOS ' + this.chain + (this.mult > 1 ? ' · x' + this.mult : ''), modo: this.modo };
  }

  // ---------- desenho ----------
  circ(g, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  elip(g, cx, cy, rx, ry) { for (let y = -ry; y <= ry; y++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / Math.max(1, ry)) ** 2))); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  fundo() {
    const th = this.th, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const HZ = 132, bh = HZ / th.ceu.length;
    th.ceu.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh) + 1); if (i < th.ceu.length - 1) { g.fillStyle = th.ceu[i + 1]; const y0 = Math.floor((i + 1) * bh) - 2; for (let y = y0; y < y0 + 4; y++) for (let x = (y & 1); x < W; x += 2) g.fillRect(x, y, 1, 1); } });
    const [sx, sy] = th.sol; if (th.noite) { for (let i = 0; i < 70; i++) { g.fillStyle = hash(i, 3) > .8 ? '#fff' : '#aab4ff'; g.fillRect((hash(i, 1) * W) | 0, (hash(i, 2) * 100) | 0, 1, 1); } g.fillStyle = '#e8ecff'; this.circ(g, sx, sy, 12); g.fillStyle = '#0a1030'; this.circ(g, sx + 5, sy - 3, 10); }
    else { g.globalAlpha = .25; g.fillStyle = '#fff'; this.circ(g, sx, sy, 38); g.globalAlpha = .4; g.fillStyle = '#ffe8a0'; this.circ(g, sx, sy, 27); g.globalAlpha = 1; g.fillStyle = '#fff6c8'; this.circ(g, sx, sy, 18); }
    // mar com faixas de espuma
    g.fillStyle = th.mar[0]; g.fillRect(0, HZ, W, 30); g.fillStyle = th.mar[1]; for (let y = HZ; y < HZ + 30; y += 6) g.fillRect(0, y + 3, W, 1);
    g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 40; i++) g.fillRect((hash(i, 5) * W) | 0, HZ + 2 + ((hash(i, 6) * 28) | 0), 6, 1);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, HZ + 30, W, 2);
    // areia
    g.fillStyle = th.areia[0]; g.fillRect(0, HZ + 32, W, H - HZ - 32); g.fillStyle = th.areia[1]; for (let y = HZ + 40; y < H; y += 7) g.fillRect(0, y, W, 2);
    for (let i = 0; i < 60; i++) { g.fillStyle = th.areia[1]; g.fillRect((hash(i, 8) * W) | 0, HZ + 36 + ((hash(i, 9) * 90) | 0), 3, 1); }
    // palmeiras
    for (const px of [30, 140, 420]) { g.fillStyle = '#6b4a2a'; for (let k = 0; k < 7; k++) g.fillRect(px + (k >> 1) - 1, HZ + 30 - k * 8, 4, 8); g.fillStyle = th.noite ? '#143a2c' : '#2f8a4a'; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 - Math.PI / 2; for (let r = 0; r < 14; r += 2) g.fillRect(Math.round(px + 2 + Math.cos(a) * r), Math.round(HZ - 28 + Math.sin(a) * r * .6 + r * r * .02), 3, 2); } }
    // público e guarda-sóis ao fundo
    const cs = ['#ff5a5a', '#ffd23a', '#5ad2ff', '#ff9ad0']; for (let i = 0; i < 7; i++) { const x = 20 + i * 70 + hash(i, 2) * 20, y = HZ + 44 + hash(i, 3) * 6; g.fillStyle = '#e8e8f0'; g.fillRect(x + 11, y, 2, 16); g.fillStyle = cs[i % 4]; this.elip(g, x + 12, y, 13, 5); g.fillStyle = '#fff'; g.fillRect(x + 6, y - 2, 4, 2); }
    this.fundoC = c;
  }
  desenha() {
    if (!this.fundoC) this.fundo();
    const g = this.g, t = this.t, ks = this.ks, ox = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0, oy = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0;
    g.save(); g.translate(ox, oy); g.drawImage(this.fundoC, 0, 0);
    // torcida pulando (bonequinhos) atrás da linha de jogo
    for (let i = 0; i < 26; i++) { const hh = hash(i, 7), x = 10 + i * 18 + hh * 6, y = 178 + (hh * 8 | 0), pulo = this.torcida > 0 ? Math.abs(Math.sin(t * 9 + hh * 6)) * 5 * Math.min(1, this.torcida) : Math.sin(t * 2 + hh * 9) * .6; g.fillStyle = '#2a2236'; g.fillRect(Math.round(x), Math.round(y - pulo + 3), 5, 4); g.fillStyle = ['#ff5a5a', '#ffd23a', '#5ad2ff', '#ffffff', '#ff9ad0', '#7aff9a'][i % 6]; g.fillRect(Math.round(x), Math.round(y - pulo + 3), 5, 3); g.fillStyle = '#f0b890'; g.fillRect(Math.round(x), Math.round(y - pulo), 5, 3); }
    // linha do campo
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, GY + 3, W, 1);
    this.bandeiras(g, t);
    // marcador de pouso na mira
    const pl = this.pl, pq = this.pq;
    if (this.modo === 'mira' && this.ready) { const { th, s } = this.params(), r = this.voo(pl.x + .5, 1.2, s * Math.cos(th), s * Math.sin(th), 0, true), mx = this.sx(r.x), perto = Math.abs(r.x - pq.x) < .7;
      for (const q of r.tr) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(this.sx(q[0])), Math.round(GY - q[1] * ks), 1, 1); }
      const mxr = Math.round(mx); g.fillStyle = COR.contorno; g.fillRect(mxr - 7, GY + 3, 15, 5); for (let i = 0; i < 6; i++) g.fillRect(mxr - 6 + i, GY - 9 + i, 13 - i * 2, 1 + (i === 5 ? 1 : 0)); g.fillStyle = perto ? '#2eea6a' : '#ffd020'; g.fillRect(mxr - 6, GY + 4, 13, 3); for (let i = 0; i < 5; i++) g.fillRect(mxr - 5 + i, GY - 8 + i, 11 - i * 2, 1);
      const bx = Math.round(this.sx(pl.x)) - 22, by = GY - 62; g.fillStyle = COR.contorno; g.fillRect(bx - 1, by - 1, 46, 7); g.fillStyle = '#2a3a5a'; g.fillRect(bx, by, 44, 5); g.fillStyle = this.carga > .85 ? '#ff5a5a' : '#ffe840'; g.fillRect(bx, by, Math.round(44 * this.carga), 5); }
    // dica da altura de pegada
    if (this.modo === 'voo' && this.de === 'q' && !this.perd) { const sty = this.inp.y > .5 ? 'alto' : this.inp.y < -.5 ? 'baixo' : 'medio', yT = STY[sty].y, px = Math.round(this.sx(this.pl.x)); g.fillStyle = (Math.sin(t * 20) > 0) ? '#ffe840' : '#ffffff'; g.fillRect(px + 8, Math.round(GY - yT * ks), 12, 1); g.fillRect(px + 8, Math.round(GY - yT * ks) - 2, 1, 5); g.fillRect(px + 19, Math.round(GY - yT * ks) - 2, 1, 5); }
    // sombras e personagens
    for (const q of [pl, pq]) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(this.sx(q.x)) - 10, GY + 4, 20, 3); }
    const D = this.disc, sw = Math.max(3, 9 - D.y * 1.5); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(Math.round(this.sx(D.x) - sw / 2), GY + 4, Math.round(sw), 2);
    this.pessoa(g, pl, '#ff5a8a', '#2e6ad0', 1); this.pessoa(g, pq, '#ffd23a', '#2ea860', -1);
    for (const q of this.trail) { g.globalAlpha = q.t / .35 * .7; g.fillStyle = '#ffffff'; g.fillRect(Math.round(this.sx(q.x)), Math.round(GY - q.y * ks), 2, 1); } g.globalAlpha = 1;
    this.disco(g);
    if (this.hint && this.modo === 'mira') { g.fillStyle = COR.contorno; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(this.ready ? (this.charging ? 'SOLTE PARA LANÇAR!' : 'SEGURE LANÇAR') : '...', 240, 96); g.fillStyle = '#ffe840'; g.fillText('ALINHE O MARCADOR COM O PARCEIRO', 240, 108); }
    if (this.modo === 'voo' && this.de === 'q' && this.disc.vy < 0 && this.disc.y < 2.6 && !this.perd && Math.sin(t * 18) > -.3) { g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillStyle = '#ffe840'; g.fillText('PEGAR!', Math.round(this.sx(this.pl.x)), GY - 78); }
    for (const p of this.parts) { g.fillStyle = p.c; const s = p.l > .15 ? 2 : 1; g.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
    g.restore();
    if (this.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + this.flash * .5 + ')'; g.fillRect(0, 0, W, H); }
  }
  bandeiras(g, t) {
    const w = this.wind / Math.max(1, this.d.vento), len = 6 + Math.abs(w) * 16;
    for (const fx of [46, 440]) { g.fillStyle = '#e8eef8'; g.fillRect(fx, GY - 64, 2, 64); g.fillStyle = COR.contorno; g.fillRect(fx - 1, GY - 66, 4, 3);
      for (let i = 0; i < len; i += 2) { const yy = Math.round(GY - 62 + Math.sin(t * 9 - i * .5) * (1 + Math.abs(w) * 2) + i * .12 * (1 - Math.abs(w))); const xx = fx + 2 + (w >= 0 ? i : -i - 2); g.fillStyle = i % 4 ? '#ff3d6e' : '#ffd23a'; g.fillRect(xx, yy, 2, 6); } }
    // indicador de vento
    g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(212, 40, 56, 11); g.fillStyle = '#fff'; g.fillText('VENTO ' + (Math.abs(this.wind) < .2 ? '·' : this.wind > 0 ? '→' : '←') + ' ' + Math.abs(this.wind).toFixed(1), 240, 49);
  }
  disco(g) {
    const D = this.disc, x = Math.round(this.sx(D.x)), y = Math.round(GY - D.y * this.ks), tilt = this.modo === 'voo' ? 2 + Math.round(Math.abs(Math.sin(D.rot)) * 1) : 1;
    if (this.modo === 'pausa' || this.modo === 'fim') { if (D.y <= 0.05) { g.fillStyle = COR.contorno; this.elip(g, x, GY + 3, 6, 3); g.fillStyle = '#ff5a8a'; this.elip(g, x, GY + 3, 5, 2); return; } }
    g.fillStyle = COR.contorno; this.elip(g, x, y, 7, tilt + 1); g.fillStyle = '#ff3d6e'; this.elip(g, x, y, 6, tilt); g.fillStyle = '#ffd0dc'; this.elip(g, x - 1, y - 1, 3, Math.max(0, tilt - 1));
  }
  pessoa(g, q, camisa, calcao, dir) {
    const pose = q.pose, k = clamp(q.pt / .4, 0, 1), s = this.sg; s.clearRect(0, 0, 88, 80); const ox = 44, oy = 72, ps = [], pele = '#f0a878', run = pose === 'corre', sw = run ? Math.sin(this.t * 18) * 5 : 0;
    let hipY = oy - 25, shY = oy - 41, lean = 0, ha = [ox + 4, oy - 26], hb = [ox - 3, oy - 27], dive = false, sad = false;
    if (pose === 'carga') { lean = -3; ha = [ox - 12, oy - 38]; hb = [ox - 8, oy - 33]; }
    else if (pose === 'throw') { const a = lerp(-2.4, 0.9, Math.min(1, k * 1.6)); ha = [ox + Math.cos(a) * 14, shY + 3 + Math.sin(a) * 14]; hb = [ox - 6, oy - 30]; lean = k < .6 ? 2 : 0; }
    else if (pose === 'catchhi') { ha = [ox + 9, oy - 62]; hb = [ox + 13, oy - 60]; }
    else if (pose === 'catchmid') { ha = [ox + 13, oy - 41]; hb = [ox + 15, oy - 38]; }
    else if (pose === 'catchlo') { hipY = oy - 18; shY = oy - 33; lean = 4; ha = [ox + 12, oy - 12]; hb = [ox + 14, oy - 9]; }
    else if (pose === 'mergulho') { dive = true; ha = [ox + 18, oy - 44]; hb = [ox + 20, oy - 41]; }
    else if (pose === 'triste') { sad = true; lean = 3; shY += 3; ha = [ox + 3, oy - 20]; hb = [ox - 2, oy - 20]; }
    else if (run) { ha = [ox + 8 + sw, oy - 34]; hb = [ox - 8 - sw, oy - 34]; }
    else if (pose === 'espera') { ha = [ox + 9, oy - 38]; hb = [ox + 6, oy - 40]; }
    const fa = [ox + 5 + sw, oy], fb = [ox - 5 - sw, oy]; if (pose === 'catchlo') { fa[0] += 4; fb[0] -= 4; }
    ps.push(['l', ox - 3, hipY, fb[0], fb[1] - 2, 5, '#f0a878'], ['r', fb[0] - 4, fb[1] - 3, 9, 4, '#ffffff'], ['l', ox + 3, hipY, fa[0], fa[1] - 2, 5, '#f0a878'], ['r', fa[0] - 4, fa[1] - 3, 9, 4, '#ffffff']);
    ps.push(['r', ox - 8, hipY - 4, 16, 12, calcao], ['l', ox, hipY - 2, ox + lean, shY + 2, 13, camisa], ['r', ox - 7 + lean, shY, 14, 3, '#ffffff']);
    ps.push(['l', ox + lean + 4, shY + 3, ha[0], ha[1], 4, pele], ['r', ha[0] - 2, ha[1] - 2, 5, 5, '#f8c498'], ['l', ox + lean - 4, shY + 3, hb[0], hb[1], 4, pele], ['r', hb[0] - 2, hb[1] - 2, 5, 5, '#f8c498']);
    const hx = ox + lean * 1.3, hy = shY - 9 + (sad ? 3 : 0);
    ps.push(['r', hx - 6, hy - 6, 12, 13, pele], ['r', hx - 7, hy - 8, 14, 5, dir > 0 ? '#4a2a18' : '#c88a20'], ['r', hx + 1, hy, 3, 3, '#ffffff'], ['r', hx + 2, hy + 1, 2, 2, '#102040'], ['r', hx - 1, hy + 5, 5, 1, '#a04030'], ['r', hx - 7, hy - 9, 14, 2, dir > 0 ? '#38e0e8' : '#ff5a5a']);
    for (const p of ps) { s.fillStyle = COR.contorno; if (p[0] === 'r') s.fillRect(p[1] - 1, p[2] - 1, p[3] + 2, p[4] + 2); else this.linha(s, p[1], p[2], p[3], p[4], p[5] + 2); }
    for (const p of ps) { s.fillStyle = p[p.length - 1]; if (p[0] === 'r') s.fillRect(p[1], p[2], p[3], p[4]); else this.linha(s, p[1], p[2], p[3], p[4], p[5]); }
    g.save(); g.translate(Math.round(this.sx(q.x)), GY + 4); g.scale(dir, 1); if (dive) { g.translate(0, -8); g.rotate(1.25 * (1 - (k > .7 ? (k - .7) * .5 : 0))); } g.drawImage(this.spr, -44, -72); g.restore();
  }
  linha(s, x0, y0, x1, y1, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i < n + 1; i++) s.fillRect(Math.round(lerp(x0, x1, i / n) - w / 2), Math.round(lerp(y0, y1, i / n) - w / 2), w, w); }
}
