// VÔLEI — 2 contra 2 de praia, arcade (inspirado em Hyper V-Ball). Canvas 2D, pixel art 480x270.
// Física própria da bola, recepção, levantamento, cortada, bloqueio, mergulho e Hyper Shot.
import { Som } from './audio.js';

export const W = 480, H = 270;
const GY = 232, KX = 26, X0 = 32, NET = 8, NETH = 2.6, G = 14, RB = .24, POSTE = 16;
const sx = m => X0 + m * KX, sy = m => GY - m * KX;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };

export const VDIF = {
  facil:   { vel: 4.6, err: 1.1, reac: .30, spk: .45, blk: .12 },
  normal:  { vel: 5.5, err: .55, reac: .17, spk: .72, blk: .35 },
  dificil: { vel: 6.4, err: .2,  reac: .08, spk: .95, blk: .6 },
};
export const TEMAS = [
  { nome: 'PRAIA DE DIA', ceu: ['#1763d1', '#2279e0', '#3590ec', '#4fa8f4', '#74c0f8', '#9cd4f8', '#c4e6f2', '#f2f0d0'], mar: ['#7ad2e6', '#3cb8d6', '#1ea0c4'], areia: ['#f2dea4', '#ead08c', '#dcc07a'], sol: [372, 46, '#fff8d8', 15], noite: 0 },
  { nome: 'PÔR DO SOL', ceu: ['#3a1a78', '#7a2a9a', '#c8408c', '#f0605a', '#ff8a4a', '#ffb050', '#ffd070', '#fff0a0'], mar: ['#ee8a62', '#c0587a', '#7a3e86'], areia: ['#eebf98', '#dea27c', '#cd8c6c'], sol: [110, 104, '#fff2b0', 22], noite: 0, tom: 'rgba(255,120,60,.10)' },
  { nome: 'NOITE COM HOLOFOTES', ceu: ['#050a24', '#0a1440', '#10205a', '#183070', '#204088', '#2a50a0', '#3560b0', '#4070b8'], mar: ['#1c4a8a', '#12366e', '#0c2858'], areia: ['#9db4cc', '#8aa2bc', '#7a92ac'], sol: [380, 40, '#f4f8ff', 12], noite: 1, tom: 'rgba(10,20,70,.28)' },
];
const PELE = ['#f0a878', '#c88050', '#f4c898', '#8a5a3a'], CABELO = ['#4a2a18', '#1a1008', '#d8a028', '#2a1a10'];

export class Volei {
  constructor(canvas) {
    this.cv = canvas; canvas.width = W; canvas.height = H;
    this.g = canvas.getContext('2d', { alpha: false }); this.g.imageSmoothingEnabled = false;
    this.on = { evento() {}, fim() {}, ponto() {} };
    this.inp = { x: 0, y: 0, grab: false };
    this.spr = document.createElement('canvas'); this.spr.width = 80; this.spr.height = 80; this.sg = this.spr.getContext('2d'); this.sg.imageSmoothingEnabled = false;
    this.t = 0; this.fase = 'parado'; this.parts = []; this.shake = 0; this.flash = 0; this.torcida = 0;
    this.fundos = [];
    this.nuvens = [0, 1, 2, 3, 4].map(i => ({ x: i * 110 + hash(i, 1) * 50, y: 12 + hash(i, 2) * 44, v: 2 + hash(i, 3) * 3, t: i % 3 }));
    this.comecar('normal', 0, true);
  }

  // ---------- partida ----------
  comecar(dif, nivel, mudo) {
    this.dif = dif; this.nivel = nivel; this.P = Object.assign({}, VDIF[dif]);
    const b = nivel * .12; this.P.vel += b * 3; this.P.err = Math.max(.1, this.P.err * (1 - b * 1.5)); this.P.reac = Math.max(.05, this.P.reac * (1 - b)); this.P.spk = Math.min(1, this.P.spk + b); this.P.blk = Math.min(.9, this.P.blk + b);
    this.tema = TEMAS[nivel % 3]; this.montaFundo();
    this.pl = [0, 1, 2, 3].map(i => ({ id: i, team: i < 2 ? 0 : 1, idx: i & 1, x: 0, y: 0, vx: 0, vy: 0, st: 'idle', stT: 0, dir: i < 2 ? 1 : -1, cool: 0, want: 0, jumpAge: 9, ai: { t: 0, tx: 4, vou: false, plano: 'tocar', chave: '', blk: false }, pele: i, humano: false }));
    this.sc = [0, 0]; this.sets = [0, 0]; this.setN = 1; this.hyper = [0, 0]; this.srv = 0; this.ctl = this.pl[0];
    this.ball = { x: 4, y: 3, vx: 0, vy: 0, live: false, hyper: false, spike: false, hitCool: 0, rot: 0, trail: [] };
    this.tq = [0, 0]; this.quem = [null, null]; this.tx_ = [4, 12]; this.msg = ''; this.msgT = 0; this.mudo = !!mudo;
    this.novoSaque();
  }
  parar() { this.fase = 'parado'; }
  time(t) { return this.pl.filter(p => p.team === t); }
  novoSaque() {
    const s = this.srv, d = s === 0 ? 1 : -1;
    const [a, b, c, e] = this.pl;
    const f = { 0: [[1, 5.4], [3.4, 5.6]], 1: [[15, 10.6], [12.6, 10.4]] };
    for (const t of [0, 1]) { const pa = this.time(t), pos = (t === s ? f[t][0] : f[t][1]); pa[0].x = pos[0]; pa[1].x = pos[1]; }
    for (const p of this.pl) { p.y = 0; p.vx = p.vy = 0; p.st = 'idle'; p.stT = 0; p.want = 0; p.dir = p.team === 0 ? 1 : -1; p.cool = 0; }
    this.server = this.time(s)[0]; this.server.x = s === 0 ? 1 : 15;
    this.tq = [0, 0]; this.fase = 'saque'; this.saqueT = 0; this.toss = false;
    const bl = this.ball; bl.live = false; bl.hyper = false; bl.spike = false; bl.trail = []; bl.hitCool = 0; bl.vx = bl.vy = 0; bl.ult = null;
    this.ctl = s === 0 ? this.server : this.time(0)[0]; this.humanos();
    this.aviso(s === 0 ? 'SEU SAQUE' : 'SAQUE DO ADVERSÁRIO', 1.6);
  }
  humanos() { for (const p of this.pl) p.humano = p === this.ctl; }
  aviso(t, d) { this.msg = t; this.msgT = d; }

  // ---------- entrada ----------
  aperta(k) {
    const p = this.ctl; if (!p || this.fase === 'parado' || this.fase === 'fim') return;
    if (k === 'B') { if (this.fase === 'jogo' && p.y <= 0 && p.st !== 'dive' && p.cool <= 0) this.pula(p); return; }
    if (k === 'A') {
      if (this.fase === 'saque' && this.srv === 0 && p === this.server) this.saqueAcao(p);
      else p.want = .2;
    }
  }
  pula(p) { p.vy = 8.7; p.y = .001; p.st = 'jump'; p.stT = 0; p.jumpAge = 0; this.poeira(p.x, 5, 40); Som.pulo(); }

  // ---------- saque ----------
  saqueAcao(p) {
    const b = this.ball;
    if (!this.toss) { this.toss = true; this.tossT = 0; b.x = p.x + p.dir * .3; b.y = 2.2; b.vx = 0; b.vy = 7.2; b.live = false; p.st = 'bump'; p.stT = 0; Som.pulo(); return; }
    // segunda ação: bater (qualidade pela altura da bola)
    const q = clamp(1 - Math.abs(b.y - 3.1) / 1.6, 0, 1);
    if (p.y <= 0 && b.y > 2.2) { p.vy = 7.5; p.y = .001; p.st = 'spike'; p.stT = 0; p.jumpAge = 0; }
    const T = lerp(1.8, 1.1, q), alvo = NET + p.dir * (3 + (this.srv === 0 ? this.inp.x * p.dir * 2 : hash(this.t, 1) * 4));
    this.lanca(b, clamp(alvo, p.dir > 0 ? NET + .8 : 1, p.dir > 0 ? 15.2 : NET - .8), .3, T, true);
    this.fase = 'jogo'; b.live = true; b.spike = q > .7; b.ult = p; b.hitCool = .15; this.tq[p.team] = 0; this.lado = b.x < NET ? 0 : 1;
    Som.truque(); this.fx(b.x, b.y, 12);
  }
  saqueIA(d) {
    const p = this.server, b = this.ball; this.saqueT += d;
    if (!this.toss && this.saqueT > 1.2 + hash(this.t, 3) * .6) this.saqueAcao(p);
    else if (this.toss) { this.tossT += d; if ((b.y < 3.4 && b.vy < 0 && this.tossT > .5) || this.tossT > 1.0) this.saqueAcao(p); }
  }

  // ---------- balística ----------
  // dá à bola a velocidade para passar por (tx, ty) em T segundos
  lanca(b, tx, ty, T, livre) {
    b.vx = (tx - b.x) / T; b.vy = (ty - b.y) / T + .5 * G * T;
    if (!livre) return;
  }
  limpaRede(b, tx, ty, T, dir) {
    // aumenta o tempo de voo até a bola passar acima da rede
    for (let i = 0; i < 12; i++) {
      const vx = (tx - b.x) / T, vy = (ty - b.y) / T + .5 * G * T;
      if (Math.abs(vx) < .01) break; const tn = (NET - b.x) / vx;
      if (tn <= 0 || tn >= T) break;
      const yn = b.y + vy * tn - .5 * G * tn * tn; if (yn > NETH + .3) break; T += .08;
    }
    return T;
  }
  preveX(b, yT) { const disc = b.vy * b.vy + 2 * G * (b.y - yT); if (disc < 0) return b.x; const t = (b.vy + Math.sqrt(disc)) / G; return b.x + b.vx * Math.max(0, t); }

  // ---------- física da bola e jogadores ----------
  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    if (this.fase !== 'parado') { let r = dt; while (r > 0) { const d = Math.min(r, 1 / 120); this.sim(d); r -= d; } }
    for (const p of this.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; }
    this.parts = this.parts.filter(p => p.l > 0);
    this.shake = Math.max(0, this.shake - 20 * dt); this.flash = Math.max(0, this.flash - 2 * dt); this.torcida = Math.max(0, this.torcida - dt);
    if (this.msgT > 0) this.msgT -= dt;
    this.desenha();
  }
  sim(d) {
    const b = this.ball;
    for (const p of this.pl) { p.cool -= d; p.want -= d; p.jumpAge += d; p.stT += d; }
    b.hitCool -= d;
    if (this.fase === 'saque') {
      const s = this.server;
      if (!this.toss) { b.x = s.x + s.dir * .3; b.y = 1.9; b.vx = b.vy = 0; }
      else { b.vy -= G * d; b.y += b.vy * d; b.x += b.vx * d; }
      if (this.srv !== 0) this.saqueIA(d);
      else if (this.toss) { this.tossT += d; if (this.tossT > 1.1) this.saqueAcao(s); } // sem apertar de novo: saque fraco automático
      this.mexeTodos(d);
      return;
    }
    if (this.fase === 'ponto') { this.faseT -= d; this.mexeTodos(d, true); if (this.faseT <= 0) this.depoisDoPonto(); return; }
    if (this.fase !== 'jogo') return;
    // bola
    const px = b.x, py = b.y;
    b.vy -= G * d; b.x += b.vx * d; b.y += b.vy * d; b.rot += b.vx * d * 2;
    if (b.hyper) { b.trail.push({ x: b.x, y: b.y, t: .35 }); }
    for (const t of b.trail) t.t -= d; b.trail = b.trail.filter(t => t.t > 0);
    // rede
    if ((px - NET) * (b.x - NET) < 0 && b.y < NETH + RB * .4) {
      if (b.y > NETH - .12) { b.vy = Math.abs(b.vy) * .3 + 2; b.vx *= .5; Som.falha(); }
      else { b.x = NET + (px < NET ? -.12 : .12); b.vx = -b.vx * .3; b.vy *= .5; b.hyper = false; b.spike = false; Som.falha(); this.fx(NET, b.y, 6); this.shake = 2; }
    }
    // mudou de lado: zera toques de quem recebe
    const lado = b.x < NET ? 0 : 1; if (lado !== this.lado) { this.lado = lado; this.tq[lado] = 0; if (this.ball.ult) for (const q of this.time(lado)) q.ai.chave = ''; }
    // chão
    if (b.y <= RB) { this.pontoChao(); return; }
    this.escolheQuem();
    this.mexeTodos(d);
    this.golpes();
  }
  escolheQuem() {
    const b = this.ball; this.quem = [null, null];
    for (const me of [0, 1]) {
      const dir = me === 0 ? 1 : -1, meuLado = me === 0 ? b.x < NET : b.x > NET; if (!meuLado && !(b.vx * dir < 0)) continue;
      const yh = this.tq[me] === 0 ? 1.4 : this.tq[me] === 1 ? 1.9 : 2.2, tx = this.preveX(b, yh); this.alvoX = tx;
      const [a, c] = this.time(me); const da = Math.abs(a.x - tx), dc = Math.abs(c.x - tx); let q = da <= dc ? a : c;
      if (a.humano || c.humano) { const h = a.humano ? a : c; if (Math.abs(h.x - tx) < 1.6 && h.y <= 0.01) q = h; }
      if (b.ult && q === b.ult && this.tq[me] > 0) q = q === a ? c : a;
      this.quem[me] = q; this.tx_[me] = tx;
    }
  }
  mexeTodos(d, parado) {
    for (const p of this.pl) {
      if (p.humano && !parado) this.moveHumano(p, d); else if (!parado) this.cerebro(p, d); else { p.ax = 0; }
      this.fisicaJog(p, d, parado);
    }
    if (!parado) this.trocaControle();
  }
  moveHumano(p, d) { p.ax = Math.abs(this.inp.x) < .12 ? 0 : this.inp.x; if (this.fase === 'saque' && p === this.server) p.ax = 0; }
  fisicaJog(p, d, parado) {
    const lim = p.team === 0 ? [.4, NET - .45] : [NET + .45, POSTE - .4];
    if (p.st === 'dive') { p.vx = p.dir * 6.4 * Math.max(0, 1 - p.stT / .5); p.y = .1; if (p.stT > .55) { p.st = 'idle'; p.cool = .35; p.y = 0; this.poeira(p.x, 8, 60); } }
    else if (p.y > 0 || p.vy > 0) {
      p.vy -= G * d; p.y += p.vy * d; p.vx = lerp(p.vx, (p.ax || 0) * this.P.vel * .55, 4 * d);
      if (p.y <= 0) { p.y = 0; p.vy = 0; p.st = 'idle'; p.cool = .08; this.poeira(p.x, 6, 40); }
    } else {
      const v = (p.humano ? 5.6 : this.P.vel) * (p.ax || 0); p.vx = lerp(p.vx, v, 14 * d);
      if (p.st !== 'bump' && p.st !== 'set' && p.st !== 'spike') p.st = Math.abs(p.vx) > .6 ? 'run' : 'idle';
      else if (p.stT > .28) p.st = 'idle';
    }
    p.x = clamp(p.x + p.vx * d, lim[0], lim[1]);
    if (p.vx > .4) p.dir = 1; else if (p.vx < -.4) p.dir = -1;
    if (p.st === 'bump' || p.st === 'set' || p.st === 'spike' || p.st === 'block') p.dir = p.team === 0 ? 1 : -1;
    if (p.y > 0 && p.st !== 'spike') p.st = this.perto(p) ? 'block' : 'jump';
    if (this.fase === 'jogo' && !p.humano) { /* o cérebro já decidiu */ }
  }
  perto(p) { return Math.abs(p.x - NET) < 1.7 && p.y > .5; }
  trocaControle() {
    if (this.fase !== 'jogo') return; const b = this.ball, t0 = this.time(0), c = this.ctl;
    if (c.y > 0 || c.st === 'dive' || c.st === 'spike' || c.st === 'bump' || c.st === 'set') return;
    if (b.x > NET + 1 && this.tq[0] === 0) return;
    const alvo = this.preveX(b, 1.4), meu = Math.abs(c.x - alvo), o = t0[0] === c ? t0[1] : t0[0], dele = Math.abs(o.x - alvo);
    if ((dele + 1.2 < meu || (b.ult === c && this.tq[0] > 0 && b.x < NET)) && (b.x < NET + 2)) { this.ctl = o; this.humanos(); }
  }

  // ---------- golpes ----------
  golpes() {
    const b = this.ball; if (b.hitCool > 0) return;
    for (const p of this.pl) if (this.tentaBloqueio(p)) return;
    for (const p of this.pl) {
      const lado = p.team === 0 ? b.x < NET + .25 : b.x > NET - .25; if (!lado) continue;
      if (p.humano ? p.want > 0 : p.quer) { if (this.tentaGolpe(p)) { p.want = 0; p.quer = false; return; } }
    }
    const h = this.ctl; if (h && h.want > 0 && h.y <= 0 && h.st !== 'dive' && h.cool <= 0 && b.x < NET && b.y < 1.5 && Math.abs(b.x - h.x) < 3.2) {
      h.dir = b.x >= h.x ? 1 : -1; this.mergulha(h); h.want = 0;
    }
  }
  mergulha(p) { p.st = 'dive'; p.stT = 0; p.cool = .9; this.poeira(p.x, 10, 70); Som.pulo(); }
  alcance(p, tipo) {
    const b = this.ball; const dir = p.team === 0 ? 1 : -1;
    if (tipo === 'ar') return Math.hypot(b.x - p.x, b.y - (p.y + 1.95)) < 1.45;
    if (tipo === 'dive') return Math.hypot(b.x - (p.x + p.dir * .5), b.y - .35) < 1.4;
    return Math.hypot(b.x - (p.x + dir * .15), b.y - (p.y + 1.25)) < 1.35;
  }
  tentaGolpe(p) {
    const b = this.ball, me = p.team;
    if (p.st === 'dive') { if (this.alcance(p, 'dive')) { this.toque(p, 'defesa'); return true; } return false; }
    if (p.y > .25) { if (b.y > 1.9 && this.alcance(p, 'ar')) { this.ataque(p); return true; } return false; }
    if (this.alcance(p, 'chao')) { this.toque(p, this.tq[me] === 0 ? 'recepcao' : this.tq[me] === 1 ? 'levanta' : 'free'); return true; }
    return false;
  }
  registra(p) {
    const me = p.team; this.tq[me]++; this.ball.ult = p; this.ball.hitCool = .13;
    if (this.tq[me] > 3) { this.falta(me); return false; }
    return true;
  }
  toque(p, tipo) {
    const b = this.ball, me = p.team, dir = me === 0 ? 1 : -1; if (!this.registra(p)) return;
    p.st = tipo === 'levanta' ? 'set' : 'bump'; p.stT = 0; b.hyper = false; b.spike = false;
    const err = (p.humano ? .35 : this.P.err) * (Math.random() - .5), dx = Math.abs(b.x - p.x - dir * .15);
    const mal = (dx > .8 ? (dx - .8) * 1.2 : 0) * (Math.random() < .5 ? -1 : 1);
    const aim = p.humano ? this.inp.x * dir : 0;
    let tx, ty, T;
    if (tipo === 'levanta') { tx = NET - dir * (1.3 + (aim < -.4 ? 1.6 : 0)); ty = 3.1; T = .95; }
    else if (tipo === 'free') { tx = NET + dir * (3.5 + aim * 2.5 + (p.humano ? 0 : hash(this.t, 4) * 3)); ty = .3; T = this.limpaRede(b, tx, ty, 1.3, dir); }
    else if (tipo === 'defesa') { tx = NET - dir * 3.2; ty = 2.6; T = 1.35; }
    else { tx = NET - dir * (2.3 + (aim > .4 ? 1.8 : 0)); ty = 2.8; T = 1.25; }
    tx += err + mal; const minha = me === 0 ? [.6, NET - .8] : [NET + .8, 15.4], deles = me === 0 ? [NET + .8, 15.4] : [.6, NET - .8], zn = tipo === 'free' ? deles : minha; tx = clamp(tx, zn[0], zn[1]);
    this.lanca(b, tx, ty, T, true); this.hyperGanha(me, .1); Som.impulso(.6); this.fx(b.x, b.y, 6);
    if (me === 0) this.on.evento(tipo === 'levanta' ? 'LEVANTADA' : tipo === 'free' ? '' : tipo === 'defesa' ? 'DEFESA!' : '', 'bom');
    for (const q of this.time(me)) q.ai.chave = '';
  }
  ataque(p) {
    const b = this.ball, me = p.team, dir = me === 0 ? 1 : -1; if (!this.registra(p)) return;
    p.st = 'spike'; p.stT = 0;
    const q = clamp(1 - Math.abs(p.vy) / 7, 0, 1) * (b.y > p.y + 1.6 ? 1 : .8);
    const aim = p.humano ? this.inp.x * dir : (Math.random() - .5);
    const hyper = this.hyper[me] >= 1 && q > .55 && (p.humano || this.P.spk > .6);
    let tx, ty = .25, T;
    if (aim < -.5) { tx = NET + dir * 1.3; T = .9; }                       // toquinho
    else { tx = NET + dir * (4.5 + aim * 2.8 + (p.humano ? 0 : (Math.random() - .5) * 4 * (1.1 - this.P.spk * .8))); T = lerp(.82, .52, q); }
    if (hyper) { T = .38; this.hyper[me] = 0; b.hyper = true; this.shake = 7; this.flash = .45; this.on.evento('HYPER SHOT!', 'otimo'); Som.fanfarra(2); this.torcida = 1.5; }
    else { b.hyper = false; if (q > .85 && p.humano) this.on.evento('CORTADA!', 'bom'); }
    tx = clamp(tx, me === 0 ? NET + .5 : 1, me === 0 ? 15.4 : NET - .5);
    T = this.limpaRede(b, tx, ty, T, dir);
    this.lanca(b, tx, ty, T, true); b.spike = true; this.hyperGanha(me, .22); Som.pouso(true); this.shake = Math.max(this.shake, 3);
    this.fx(b.x, b.y, hyper ? 26 : 12);
    for (const o of this.time(me)) o.ai.chave = '';
    // rival tenta bloquear
    for (const o of this.time(1 - me)) { o.ai.blk = Math.random() < this.P.blk; }
  }
  tentaBloqueio(p) {
    const b = this.ball, me = p.team; if (p.y < .4 || !this.perto(p) || !b.spike) return false;
    const outroLado = me === 0 ? b.x > NET - .2 : b.x < NET + .2; if (!outroLado || b.vx * (me === 0 ? 1 : -1) > 0) return false;
    const d = Math.hypot(b.x - (p.x + (me === 0 ? .3 : -.3)), b.y - (p.y + 2.3)); if (d > 1.15) return false;
    if (b.hyper && p.jumpAge > .3) { b.vx *= .8; this.on.evento('FURO NO BLOQUEIO!', 'bom'); b.hitCool = .3; return false; }
    const dir = me === 0 ? 1 : -1;
    b.vx = -b.vx * .45 - dir * 1.5 * -1 * 0; b.vx = -Math.sign(b.vx || 1) * Math.abs(b.vx) * .45; b.vy = -Math.abs(b.vy) * .4 - 3;
    b.hyper = false; b.spike = false; b.ult = p; b.hitCool = .15; this.tq[1 - me] = 1; this.hyperGanha(me, .3);
    this.on.evento('BLOQUEIO!', 'otimo'); Som.pouso(true); this.shake = 5; this.fx(b.x, b.y, 16); p.st = 'block'; return true;
  }
  hyperGanha(t, v) { this.hyper[t] = Math.min(1, this.hyper[t] + v); if (t === 0 && this.hyper[0] >= 1 && !this.avisouHyper) { this.avisouHyper = true; this.on.evento('HYPER PRONTO!', 'otimo'); Som.truque(); } if (t === 0 && this.hyper[0] < 1) this.avisouHyper = false; }

  // ---------- pontos ----------
  falta(timeErrou) { const g = 1 - timeErrou; this.fase = 'ponto'; this.ball.live = false; this.marca(g, 'QUATRO TOQUES!'); }
  pontoChao() {
    const b = this.ball; b.y = RB; const dentro = b.x >= 0 && b.x <= POSTE, lado = b.x < NET ? 0 : 1; let g;
    if (dentro) g = 1 - lado; else g = b.ult ? 1 - b.ult.team : 1 - lado;
    this.poeira(b.x, 14, 90); Som.pouso(false);
    this.marca(g, dentro ? '' : 'FORA!');
  }
  marca(g, texto) {
    this.fase = 'ponto'; this.faseT = 1.9; this.sc[g]++; this.ultG = g; this.torcida = 2.2; this.ball.live = false; this.ball.hyper = false;
    this.hyperGanha(g, .15);
    this.aviso((texto ? texto + ' ' : '') + (g === 0 ? 'PONTO SEU!' : 'PONTO DELES'), 1.8); Som.aplauso(g === 0 ? .8 : .4); if (g === 0) Som.ding(2);
    // vence o set?
    const a = this.sc[0], c = this.sc[1], m = Math.max(a, c), l = Math.min(a, c);
    if ((m >= 11 && m - l >= 2) || m >= 13) { this.fimSet = true; this.faseT = 2.6; this.aviso(g === 0 ? 'SET SEU!' : 'SET DELES', 2.4); }
    this.srv = g;
  }
  depoisDoPonto() {
    if (this.fimSet) {
      this.fimSet = false; const v = this.sc[0] > this.sc[1] ? 0 : 1; this.sets[v]++;
      if (this.sets[v] >= 2) { this.fase = 'fim'; this.aviso(v === 0 ? 'VITÓRIA!' : 'DERROTA', 5); this.on.fim({ win: v === 0, sets: this.sets.slice(), sc: this.sc.slice() }); Som.fanfarra(v === 0 ? 3 : 0); return; }
      this.setN++; this.sc = [0, 0]; this.hyper = [0, 0]; this.srv = v === 0 ? 1 : 0;
    }
    this.novoSaque();
  }

  // ---------- inteligência dos jogadores controlados pelo computador ----------
  cerebro(p, d) {
    const b = this.ball, me = p.team, dir = me === 0 ? 1 : -1, ai = p.ai, P = this.P;
    p.quer = false; ai.t -= d;
    const meuLado = me === 0 ? b.x < NET : b.x > NET;
    const parceiro = this.time(me).find(q => q !== p);
    if (this.fase === 'saque') {
      if (p === this.server) { p.ax = 0; return; }
      if (ai.t <= 0) { ai.t = .3; ai.tx = p.x; }
    }
    if (ai.t <= 0) {
      ai.t = P.reac * (.6 + Math.random() * .8); let tx;
      if (this.fase === 'jogo' && (meuLado || (b.vx * dir < 0 && Math.abs(b.x - NET) < 8))) {
        const yh = this.tq[me] === 0 ? 1.4 : this.tq[me] === 1 ? 1.9 : 2.2;
        tx = this.preveX(b, yh) + (Math.random() - .5) * P.err;
        ai.vou = this.quem[me] === p;
        if (!ai.vou) tx = this.tq[me] === 0 ? NET - dir * 2.5 : NET - dir * (p.idx ? 5.5 : 3.8);
      } else {
        ai.vou = false; tx = this.fase === 'saque' ? p.x : NET - dir * (p.idx === 0 ? 3.6 : 6);
      }
      ai.tx = clamp(tx, me === 0 ? .6 : NET + .7, me === 0 ? NET - .6 : 15.4);
    }
    const dx = ai.tx - p.x; p.ax = Math.abs(dx) < .15 ? 0 : clamp(dx * 3, -1, 1);
    if (this.fase !== 'jogo') return;
    // plano da jogada para esta bola
    const chave = this.tq[me] + '|' + (b.ult ? b.ult.id : 'x');
    if (ai.chave !== chave) { ai.chave = chave; ai.plano = (this.tq[me] >= 1 && Math.random() < .35 + .55 * P.spk) ? 'atacar' : 'tocar'; if (this.tq[me] === 2) ai.plano = Math.random() < .3 + .65 * P.spk ? 'atacar' : 'tocar'; }
    // bloqueio
    if (!meuLado && b.spike && ai.blk && p.y <= 0 && Math.abs(p.x - NET) < 2.2 && p.cool <= 0) {
      const t = Math.abs(b.x - NET) / Math.max(1, Math.abs(b.vx)); if (t < .5) { this.pula(p); ai.blk = false; }
    }
    ai.vou = this.quem[me] === p; if (!meuLado || !ai.vou) return;
    const ddx = b.x - p.x;
    if (p.y <= 0 && p.st !== 'dive') {
      if (ai.plano === 'atacar' && this.tq[me] >= 1) {
        if (Math.abs(ddx) < 1.3 && b.y > 3.0 && b.y < 5.6 && b.vy < 0 && p.cool <= 0) this.pula(p);
        else if (b.y < 2.2 && this.alcance(p, 'chao')) p.quer = true;
      } else {
        if (this.alcance(p, 'chao')) p.quer = true;
        else if (b.y < 1.1 && b.vy < 0 && Math.abs(ddx) < 2.6 && Math.abs(ddx) > 1.3 && p.cool <= 0 && Math.random() < .08 + P.spk * .1) { p.dir = ddx > 0 ? 1 : -1; this.mergulha(p); p.quer = true; }
        if (this.tq[me] === 2 && b.y < 1.7 && this.alcance(p, 'chao')) p.quer = true;
      }
    } else if (p.y > .25) { if (this.alcance(p, 'ar')) p.quer = true; }
    if (p.st === 'dive' && this.alcance(p, 'dive')) p.quer = true;
  }

  // ---------- efeitos ----------
  poeira(x, n, f) { for (let i = 0; i < n; i++) this.parts.push({ x: sx(x) + (Math.random() - .5) * 8, y: GY, vx: (Math.random() - .5) * f, vy: -Math.random() * f * .8, g: 140, l: .3 + Math.random() * .3, c: Math.random() < .5 ? '#f4e6b4' : '#d8c082' }); }
  fx(x, y, n) { for (let i = 0; i < n; i++) this.parts.push({ x: sx(x), y: sy(y), vx: (Math.random() - .5) * 120, vy: (Math.random() - .5) * 120, g: 60, l: .25 + Math.random() * .25, c: Math.random() < .5 ? '#ffffff' : '#ffe840' }); }
  hud() { return { a: this.sc[0], b: this.sc[1], sa: this.sets[0], sb: this.sets[1], hyper: this.hyper[0], msg: this.msgT > 0 ? this.msg : '', ajuda: this.fase === 'saque' && this.srv === 0 && !this.toss ? 'TOQUE: lançar a bola' : this.fase === 'saque' && this.srv === 0 ? 'TOQUE de novo: bater!' : '', fase: this.fase, set: this.setN, tema: this.tema.nome }; }

  // ---------- desenho ----------
  montaFundo() {
    const T = this.tema, mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
    const [c, g] = mk(W, H); this.fundoC = c;
    const HZ = 124, n = T.ceu.length, bh = HZ / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = T.ceu[i]; g.fillRect(0, Math.floor(i * bh), W, Math.ceil(bh) + 1);
      if (i < n - 1) { g.fillStyle = T.ceu[i + 1]; const y0 = Math.floor((i + 1) * bh) - 2; for (let y = y0; y < y0 + 4; y++) for (let x = (y & 1); x < W; x += 2) g.fillRect(x, y, 1, 1); }
    }
    if (T.noite) { for (let i = 0; i < 70; i++) { g.fillStyle = hash(i, 9) > .8 ? '#ffffff' : '#9fb4e8'; g.fillRect(Math.floor(hash(i, 1) * W), Math.floor(hash(i, 2) * 80), 1, 1); } }
    const [sxx, syy, cor, r] = T.sol;
    g.globalAlpha = .18; g.fillStyle = '#ffffff'; this.circ(g, sxx, syy, r + 18); g.globalAlpha = .3; g.fillStyle = cor; this.circ(g, sxx, syy, r + 9); g.globalAlpha = 1; g.fillStyle = cor; this.circ(g, sxx, syy, r);
    if (T.noite) { g.fillStyle = '#c8d4f0'; this.circ(g, sxx - 4, syy - 2, 4); }
    // mar
    const mh = 160 - HZ;
    T.mar.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, HZ + Math.floor(i * mh / 3), W, Math.ceil(mh / 3) + 1); });
    // reflexo do sol no mar
    g.fillStyle = T.noite ? '#8fb0f0' : '#fff6c0'; for (let i = 0; i < 24; i++) g.fillRect(sxx - 18 + Math.floor(hash(i, 4) * 36), HZ + 2 + Math.floor(hash(i, 5) * (mh - 4)), 3 + (i % 4), 1);
    // areia (faixas) + arquibancada
    T.areia.forEach((col, i) => { g.fillStyle = col; g.fillRect(0, 160 + i * 25, W, 26); if (i) { g.fillStyle = T.areia[i - 1]; const y = 160 + i * 25; for (let x = (y & 1); x < W; x += 2) g.fillRect(x, y, 1, 1); } });
    g.fillStyle = T.areia[2]; g.fillRect(0, 235, W, 35); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 235, W, 35);
    // palmeiras
    for (const px of [18, 452]) { g.fillStyle = '#6b4a2a'; for (let k = 0; k < 60; k++) g.fillRect(px + Math.round(Math.sin(k * .06) * 3), 168 - k, 4, 1); g.fillStyle = '#1f8a4c'; const ty = 108; for (const [a, b] of [[-18, 8], [-12, -4], [0, -8], [12, -4], [18, 8], [-8, 12], [8, 12]]) { for (let i = 0; i < 12; i++) g.fillRect(px + 2 + Math.round(a * i / 12), ty + Math.round(b * i / 12 + i * i * .06), 4, 2); } }
    // linhas da quadra
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(sx(0), GY + 2, 16 * KX, 2); g.fillRect(sx(0) - 1, GY - 2, 2, 8); g.fillRect(sx(16) - 1, GY - 2, 2, 8);
    if (T.noite) { for (const lx of [60, 420]) { g.fillStyle = '#4a5878'; g.fillRect(lx, 90, 3, 80); g.fillStyle = '#ffffe0'; g.fillRect(lx - 8, 84, 19, 7); g.globalAlpha = .12; g.fillStyle = '#ffffe0'; this.circ(g, lx + 1, 90, 40); g.globalAlpha = 1; } }
    // plateia
    this.plateia = []; for (let i = 0; i < 64; i++) this.plateia.push({ x: 6 + i * 7.3, y: 150 + (i % 3) * 5 + (hash(i, 6) * 3 | 0), c: ['#ff5a5a', '#ffd23a', '#5ad2ff', '#ffffff', '#ff9ad0', '#7aff9a'][i % 6], h: hash(i, 7) });
  }
  circ(g, cx, cy, r) { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } }
  desenha() {
    const g = this.g, t = this.t, ox = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0, oy = this.shake ? Math.round((Math.random() - .5) * this.shake) : 0;
    g.save(); g.translate(ox, oy);
    g.drawImage(this.fundoC, 0, 0);
    for (const n of this.nuvens) { const x = ((n.x - t * n.v) % (W + 80) + W + 80) % (W + 80) - 50; g.fillStyle = this.tema.noite ? '#2a3a78' : '#ffffff'; this.circ(g, Math.round(x), 28 + n.y * .5, 7); this.circ(g, Math.round(x) + 9, 25 + n.y * .5, 9); this.circ(g, Math.round(x) + 20, 29 + n.y * .5, 7); g.fillRect(Math.round(x) - 6, 29 + n.y * .5, 33, 6); }
    // ondinhas
    for (let i = 0; i < 30; i++) { const x = (hash(i, 3) * W + t * 3 * (1 + hash(i, 4))) % W, y = 128 + hash(i, 5) * 28; if (Math.sin(t * 2 + i) > -.2) { g.fillStyle = this.tema.noite ? '#6890d8' : '#d8f6fa'; g.fillRect(Math.round(x), Math.round(y), 3, 1); } }
    // torcida
    for (const q of this.plateia) { const pulo = this.torcida > 0 ? Math.abs(Math.sin(t * 9 + q.h * 6)) * 5 * Math.min(1, this.torcida) : Math.sin(t * 2 + q.h * 9) * .6; g.fillStyle = '#2a2236'; g.fillRect(Math.round(q.x), Math.round(q.y - pulo + 3), 4, 5); g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y - pulo + 3), 4, 3); g.fillStyle = '#f0b890'; g.fillRect(Math.round(q.x), Math.round(q.y - pulo), 4, 3); if (this.torcida > 0 && q.h > .5) { g.fillStyle = '#f0b890'; g.fillRect(Math.round(q.x) - 1, Math.round(q.y - pulo - 2), 1, 3); g.fillRect(Math.round(q.x) + 4, Math.round(q.y - pulo - 2), 1, 3); } }
    // sombras
    for (const p of this.pl) { g.fillStyle = 'rgba(0,0,0,.22)'; const w = 22 - p.y * 3; g.fillRect(Math.round(sx(p.x) - w / 2), GY + 1, Math.round(w), 3); }
    const b = this.ball; { g.fillStyle = 'rgba(0,0,0,.25)'; const w = Math.max(4, 14 - b.y * 1.5); g.fillRect(Math.round(sx(b.x) - w / 2), GY + 1, Math.round(w), 2); }
    // lado de lá da rede: jogadores do time 1 primeiro? (rede de lado: sem profundidade) — desenha rede no meio
    const ordem = this.pl.slice().sort((a, c) => a.y - c.y);
    for (const p of ordem) if (p.team === 1) this.jogador(g, p);
    this.rede(g);
    for (const p of ordem) if (p.team === 0) this.jogador(g, p);
    // rastro e bola
    for (const tr of b.trail) { g.globalAlpha = tr.t / .35; g.fillStyle = Math.random() < .5 ? '#ffb030' : '#ff5a1a'; const r = 3 + tr.t * 8; g.fillRect(Math.round(sx(tr.x) - r / 2), Math.round(sy(tr.y) - r / 2), Math.round(r), Math.round(r)); } g.globalAlpha = 1;
    if (this.fase !== 'parado') this.bola(g);
    for (const p of this.parts) { g.fillStyle = p.c; const s = p.l > .2 ? 2 : 1; g.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
    // indicador de quem você controla
    if (this.ctl && this.fase !== 'fim') { const p = this.ctl, x = Math.round(sx(p.x)), y = Math.round(sy(p.y + 2.5) - 6 + Math.sin(t * 8) * 2); g.fillStyle = '#0f1d3a'; g.fillRect(x - 5, y - 1, 11, 4); g.fillRect(x - 3, y + 2, 7, 4); g.fillRect(x - 1, y + 5, 3, 3); g.fillStyle = '#ffd93a'; g.fillRect(x - 4, y, 9, 2); g.fillRect(x - 2, y + 2, 5, 2); g.fillRect(x, y + 4, 1, 2); }
    g.restore();
    if (this.tema.tom) { g.fillStyle = this.tema.tom; g.fillRect(0, 0, W, H); }
    if (this.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + this.flash * .6 + ')'; g.fillRect(0, 0, W, H); }
  }
  rede(g) {
    const x = Math.round(sx(NET)), top = Math.round(sy(NETH + .1));
    g.fillStyle = '#0f1d3a'; g.fillRect(x - 3, top - 4, 6, GY - top + 6);
    g.fillStyle = '#e8eef8'; g.fillRect(x - 2, top - 3, 4, GY - top + 5);
    g.fillStyle = '#ffffff'; g.fillRect(x - 3, top - 4, 6, 4); g.fillStyle = '#ff3d6e'; g.fillRect(x - 3, top, 6, 2);
    g.fillStyle = '#9aa8c0'; for (let y = top + 4; y < GY; y += 4) g.fillRect(x - 2, y, 4, 1);
    for (let y = top + 4; y < GY; y += 8) { g.fillStyle = '#c8d4e8'; g.fillRect(x - 2, y, 1, 4); g.fillRect(x + 1, y + 4, 1, 4); }
    g.fillStyle = '#0f1d3a'; g.fillRect(x - 2, GY, 4, 5);
  }
  bola(g) {
    const b = this.ball, x = Math.round(sx(b.x)), y = Math.round(sy(b.y)), r = 6;
    g.fillStyle = '#0f1d3a'; this.circ(g, x, y, r + 1);
    g.fillStyle = '#ffffff'; this.circ(g, x, y, r);
    const a = b.rot; g.fillStyle = '#2a6ae8'; for (let i = 0; i < 3; i++) { const an = a + i * 2.094; g.fillRect(Math.round(x + Math.cos(an) * 3.5) - 1, Math.round(y + Math.sin(an) * 3.5) - 1, 3, 3); }
    g.fillStyle = '#ffd23a'; g.fillRect(Math.round(x + Math.cos(a + 1) * 1) - 1, Math.round(y + Math.sin(a + 1) * 1) - 1, 2, 2);
    g.fillStyle = '#dfe8f4'; g.fillRect(x - 4, y + 3, 6, 2);
    if (b.hyper) { g.strokeStyle = '#ff8a2a'; g.lineWidth = 1; g.strokeRect(x - 9, y - 9, 18, 18); }
  }
  jogador(g, p) {
    const s = this.sg; s.clearRect(0, 0, 80, 80); const ox = 40, oy = 68, st = p.st, run = Math.sin(this.t * 16 + p.id * 2);
    const ps = [], C = '#0f1d3a', pele = PELE[p.pele], cab = CABELO[p.pele], top = p.team === 0 ? '#ffd23a' : '#ffffff', sho = p.team === 0 ? '#ff3d6e' : '#2a6ae8';
    let agacha = .12, abre = 5, bracos = 'baixo', juntas = false;
    if (st === 'run') { agacha = .2; } else if (st === 'jump' || st === 'block' || st === 'spike') agacha = .45; else if (st === 'bump') { agacha = .6; bracos = 'frente'; } else if (st === 'set') { agacha = .3; bracos = 'alto'; } else if (st === 'dive') { agacha = .3; bracos = 'frente'; }
    if (st === 'block') bracos = 'alto'; if (st === 'jump') bracos = 'meio'; if (st === 'spike') bracos = 'corte';
    const L = 22 * (1 - agacha * .4), tor = 17, quadril = oy - L, ombro = quadril - tor, cabeca = ombro - 7;
    const fe = [ox - abre, ox + abre]; if (st === 'run') { fe[0] += run * 6; fe[1] -= run * 6; } if (st === 'jump' || st === 'spike' || st === 'block') { fe[0] = ox - 4; fe[1] = ox + 5; }
    const pe = st === 'jump' || st === 'spike' || st === 'block' ? oy - 6 : oy;
    for (let i = 0; i < 2; i++) { const dx = i ? 1 : -1; ps.push(['l', fe[i], pe, ox + dx * 3 + dx * agacha * 4, quadril, 4, pele], ['r', fe[i] - 3, pe - 1, 7, 3, '#e8e0d0']); }
    ps.push(['r', ox - 7, quadril - 3, 14, 9, sho], ['r', ox - 7, quadril - 3, 14, 2, '#ffffff']);
    ps.push(['r', ox - 6, ombro, 12, tor - 1, top], ['r', ox - 6, ombro, 12, 3, p.team === 0 ? '#ffe880' : '#d0e4ff']);
    const bx = ox + 6;
    const bra = (a, b2, c, d) => { ps.push(['l', ox + a, ombro + 3, ox + c, d, 4, pele], ['r', ox + c - 2, d - 2, 5, 5, pele]); };
    if (bracos === 'baixo') { bra(-6, 0, -8 + run * 2 * (st === 'run'), ombro + 14); bra(6, 0, 8 - run * 2 * (st === 'run'), ombro + 14); }
    else if (bracos === 'meio') { bra(-6, 0, -12, ombro - 4); bra(6, 0, 12, ombro - 4); }
    else if (bracos === 'alto') { bra(-4, 0, -4, ombro - 20); bra(4, 0, 5, ombro - 20); }
    else if (bracos === 'frente') { bra(-5, 0, 13, ombro + 10); bra(5, 0, 14, ombro + 11); }
    else if (bracos === 'corte') { const k = clamp(p.stT / .18, 0, 1); bra(-5, 0, lerp(-8, 5, k), ombro - lerp(14, 8, k)); bra(5, 0, lerp(-3, 15, k), ombro - lerp(22, 3, k)); }
    ps.push(['r', ox - 5, cabeca - 5, 11, 11, pele], ['r', ox - 6, cabeca - 6, 12, 5, cab], ['r', ox - 6, cabeca - 3, 3, 6, cab], ['r', ox + 1, cabeca - 1, 2, 2, '#ffffff'], ['r', ox + 3, cabeca - 1, 1, 2, '#102040'], ['r', ox + 2, cabeca + 3, 3, 1, '#a04030']);
    if (p.team === 1) ps.push(['r', ox - 6, cabeca - 6, 12, 2, '#2a6ae8']); else ps.push(['r', ox - 6, cabeca - 6, 12, 2, '#ff3d6e']);
    for (const q of ps) { s.fillStyle = C; if (q[0] === 'r') s.fillRect(q[1] - 1, q[2] - 1, q[3] + 2, q[4] + 2); else this.linha(s, q[1], q[2], q[3], q[4], q[5] + 2); }
    for (const q of ps) { s.fillStyle = q[q.length - 1]; if (q[0] === 'r') s.fillRect(q[1], q[2], q[3], q[4]); else this.linha(s, q[1], q[2], q[3], q[4], q[5]); }
    g.save(); g.translate(Math.round(sx(p.x)), Math.round(sy(p.y)) + 1); g.scale(p.dir, 1);
    if (st === 'dive') { g.rotate(-1.35); g.translate(0, -6); }
    g.drawImage(this.spr, -40, -68); g.restore();
  }
  linha(s, x0, y0, x1, y1, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) s.fillRect(Math.round(lerp(x0, x1, i / n) - w / 2), Math.round(lerp(y0, y1, i / n) - w / 2), w, w); }
}
