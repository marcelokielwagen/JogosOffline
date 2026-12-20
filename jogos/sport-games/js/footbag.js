// FOOT BAG: regras da bolinha (embaixadinhas). Aqui não há desenho (fica em footbag-cena.js).
// Mantenha a bola no ar com pés, joelhos, peito e cabeça; manobras e sequências rendem pontos.

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;

export const FBD = {
  facil:   { nome: 'Fácil',   G: 8,    alcance: .9,  vel: 6.4, jit: .3,  bolas: 5, ref: 1400, dur: 60 },
  normal:  { nome: 'Normal',  G: 9.5,  alcance: .72, vel: 6.0, jit: .6,  bolas: 4, ref: 3300, dur: 60 },
  dificil: { nome: 'Difícil', G: 11.5, alcance: .56, vel: 5.6, jit: 1,   bolas: 4, ref: 4000, dur: 60 },
};
// zonas de altura da bola (em metros acima dos pés)
const ZONAS = [['pe', 0, .8, .25, .55], ['joelho', .8, 1.15, .95, .2], ['peito', 1.15, 1.55, 1.35, .2], ['cabeca', 1.55, 2.2, 1.85, .33]];
const NOMES = { pe: 'PÉ', pealto: 'PÉ ALTO', calcanhar: 'CALCANHAR', cruzado: 'PÉS CRUZADOS', joelho: 'JOELHO', peito: 'PEITO', cabeca: 'CABEÇA', parada: 'PARADA NO PÉ' };
const BASE = { pe: 15, pealto: 22, calcanhar: 42, cruzado: 48, joelho: 30, peito: 36, cabeca: 46, parada: 40 };

export class FootBag {
  constructor() {
    this.on = { evento() {}, fim() {} }; this.ouve = {}; this.inp = { x: 0, y: 0, grab: false }; this.t = 0; this.torcida = 0;
    this.comecar('normal', 0); this.modo = 'parado';
  }
  avisa(q, ...a) { if (this.ouve[q]) this.ouve[q](...a); }

  comecar(dif, idx) {
    this.dif = dif; this.d = FBD[dif]; this.idx = idx;
    this.modo = 'pronto'; this.tempo = this.d.dur; this.pts = 0; this.seq = 0; this.mult = 1; this.bolas = this.d.bolas; this.volta = 0; this.fimT = 0; this.fimFeito = false;
    this.p = { x: 0, vx: 0, anim: null, hop: 0, dir: 1 };
    this.b = { x: 0, y: 2.6, vx: 0, vy: 0, rot: 0 }; this.pend = null; this.segura = null; this.ultTipo = '';
    this.stats = { toques: 0, maxSeq: 0, perfeitos: 0, truques: 0, tipos: {} };
    this.marcos = new Set();
    this.avisa('nova');
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'joga'; this.b.vy = 0; this.avisa('apito'); } }
  parar() { this.modo = 'parado'; }
  aperta(k) { if (this.modo === 'joga') this.pend = { k, t: .15, y: this.inp.y, x: this.inp.x }; }

  update(dt) {
    dt = Math.min(dt, 1 / 20); this.t += dt;
    if (this.modo !== 'parado') { let r = dt; while (r > 0) { const d = Math.min(r, 1 / 120); this.sim(d); r -= d; } }
    this.torcida = Math.max(0, this.torcida - dt);
  }
  sim(d) {
    const m = this.modo, p = this.p, b = this.b;
    if (m === 'parado') return;
    if (m === 'pronto') { b.y = 2.6 + Math.sin(this.t * 3) * .06; return; }
    // jogador
    const alvo = this.inp.x * this.d.vel; p.vx = lerp(p.vx, m === 'fim' ? 0 : alvo, 14 * d); p.x = clamp(p.x + p.vx * d, -7.4, 7.4);
    if (Math.abs(p.vx) > .5) p.dir = p.vx > 0 ? 1 : -1;
    if (p.anim) { p.anim.t += d; if (p.anim.t > (p.anim.giro ? .5 : .34)) p.anim = null; }
    p.hop = Math.max(0, p.hop - 5 * d);
    // bola equilibrada no peito do pé: segure para pontuar, solte para continuar
    if (this.segura) { const g = this.segura; g.t += d; this.tempo -= d; b.x += (p.x + g.dir * .24 - b.x) * Math.min(1, 14 * d); b.y += (.40 - b.y) * Math.min(1, 14 * d); b.vx = b.vy = 0; if (!this.inp.grab || g.t > 1.3 || this.tempo <= 0) { this.segura = null; this.golpe('parada', g.t > 1.3 ? .3 : g.q, 0, { x: 0, y: 0 }, 110 * Math.min(1, g.t)); } return; }
    // bola
    if (this.volta > 0) { this.volta -= d; if (this.volta <= 0) { b.x = p.x; b.y = 2.6; b.vx = 0; b.vy = 1; this.avisa('outra'); } }
    b.vy -= this.d.G * d; b.x += b.vx * d; b.y += b.vy * d; b.rot += b.vx * d * 2 + d * 3;
    if (b.x < -7.8) { b.x = -7.8; b.vx = Math.abs(b.vx) * .6; } if (b.x > 7.8) { b.x = 7.8; b.vx = -Math.abs(b.vx) * .6; }
    if (m === 'joga') {
      this.tempo -= d; if (this.tempo <= 0) { this.tempo = 0; this.acaba('TEMPO!'); return; }
      if (this.pend && !(this.volta > 0)) { if (this.tenta()) this.pend = null; else { this.pend.t -= d; if (this.pend.t <= 0) { this.pend = null; this.avisa('falha'); } } }
    }
    if (this.volta > 0 && b.y <= .075 && b.vy < 0) { b.y = .075; b.vy = b.vy < -.8 ? -b.vy * .4 : 0; b.vx *= .7; }
    else if (b.y <= .12 && b.vy < 0) {
      if (m === 'joga' && this.bolas > 1) { this.bolas--; this.seq = 0; this.mult = 1; this.ultTipo = ''; this.pend = null; this.volta = 1.5; b.y = .075; b.vy = 2; b.vx *= .4; this.on.evento('CAIU! ' + (this.bolas > 1 ? 'RESTAM ' + this.bolas : 'ÚLTIMA BOLINHA'), 'ruim', 0, 1); this.avisa('solo'); }
      else if (m === 'joga') { b.y = .12; this.acaba('A BOLA CAIU!'); b.vy = 3; b.vx *= .5; this.avisa('pouso', false); }
      else { b.y = .12; b.vy = Math.abs(b.vy) * .35; b.vx *= .7; }
    }
    if (m === 'fim') { this.fimT += d; if (this.fimT > 1.7 && !this.fimFeito) { this.fimFeito = true; this.modo = 'parado'; this.on.fim({ pts: this.pts, stats: this.stats }); } }
  }
  acaba(txt) { this.modo = 'fim'; this.fimT = 0; this.pend = null; this.on.evento(txt, txt === 'TEMPO!' ? 'otimo' : 'ruim', 0, 1); if (txt === 'TEMPO!') { this.torcida = 2; this.avisa('aplauso', .8); } else { this.avisa('caiu'); } }

  zonaDe(y) { for (const z of ZONAS) if (y >= z[1] && y < z[2]) return z; return null; }
  tenta() {
    const b = this.b, p = this.p, pe = this.pend, dx = b.x - p.x;
    if (b.vy > 2.5) return false;
    if (Math.abs(dx) > this.d.alcance + .35) return false;
    const z = this.zonaDe(b.y); if (!z) return false;
    const nome = z[0];
    if (pe.k === 'A' && nome !== 'pe') return false;
    // qualidade: centro da zona e distância horizontal
    const qy = 1 - Math.abs(b.y - z[3]) / z[4], qx = 1 - Math.abs(dx) / (this.d.alcance + .35), q = clamp(qy * .6 + qx * .6 - .2, 0, 1);
    let tipo = nome, dirY = pe.y;
    if (nome === 'pe' && pe.k === 'B' && dirY < -.5 && q > .3) { this.segura = { t: 0, dir: dx >= 0 ? 1 : -1, q: Math.max(q, .6) }; p.anim = null; this.avisa('segurou'); return true; }
    if (nome === 'pe') { if (pe.k === 'B') tipo = q > .3 ? 'cruzado' : 'pe'; else tipo = dirY > .5 ? 'pealto' : dirY < -.5 && q > .35 ? 'calcanhar' : 'pe'; }
    this.golpe(tipo, q, dx, pe);
    return true;
  }
  golpe(tipo, q, dx, pe, extra = 0) {
    const b = this.b, p = this.p, d = this.d, corpo = tipo === 'joelho' || tipo === 'peito' || tipo === 'cabeca';
    const perfeito = q > .8 && Math.abs(dx) < .22, giro = corpo && Math.abs(pe.x) > .7;
    let Hh = 2.25 + (tipo === 'pealto' ? .95 : 0) + (tipo === 'cabeca' ? .15 : 0) + (perfeito ? 0 : (1 - q) * (Math.random() - .5) * d.jit);
    const vy = Math.sqrt(2 * d.G * Math.max(.9, Hh - b.y));
    let vx = clamp(dx * 3.2 * (1.15 - q) + (Math.random() - .5) * (1 - q) * 1.6 * d.jit, -4.5, 4.5);
    if (giro) vx = Math.sign(pe.x) * 2.4; if (tipo === 'calcanhar') vx -= p.dir * .8;
    b.vy = vy; b.vx = vx;
    // pontos
    this.seq++; this.stats.toques++; this.stats.maxSeq = Math.max(this.stats.maxSeq, this.seq);
    this.mult = Math.min(5, 1 + Math.floor(this.seq / 10));
    let pts = BASE[tipo] + extra + (giro ? 30 : 0); const chave = tipo + (giro ? 'g' : '');
    if (chave === this.ultTipo) pts *= .5; if (perfeito) { pts *= 1.3; this.stats.perfeitos++; }
    this.ultTipo = chave; pts = Math.round(pts * this.mult); this.pts += pts;
    if (tipo !== 'pe') { this.stats.truques++; }
    this.stats.tipos[tipo] = (this.stats.tipos[tipo] || 0) + 1;
    const nome = (giro ? 'GIRO ' : '') + NOMES[tipo];
    const trick = tipo !== 'pe' || giro;
    this.on.evento((perfeito ? 'PERFEITO! ' : '') + (trick || perfeito ? nome : ''), perfeito || trick ? 'otimo' : 'bom', trick || perfeito ? pts : 0, this.mult);
    this.avisa('tocou', tipo, q, perfeito); p.anim = { t: 0, tipo, dir: dx >= 0 ? 1 : -1, giro }; if (tipo === 'cabeca') p.hop = 1;
    this.avisa('impulso', .4 + q * .5); if (trick) this.avisa('truque');
    for (const mk of [10, 25, 50, 100, 150]) if (this.seq === mk && !this.marcos.has(mk)) { this.marcos.add(mk); const bo = mk * 10; this.pts += bo; this.on.evento(mk + ' TOQUES!', 'otimo', bo, 1); this.torcida = 2.2; this.avisa('aplauso', Math.min(1, mk / 50 + .3)); this.avisa('fanfarra', 2); }
  }

  hud() {
    const s = Math.ceil(this.tempo), mm = Math.floor(s / 60), ss = ('0' + (s % 60)).slice(-2);
    return { pts: Math.round(this.pts), combo: this.mult, comboT: (this.seq % 10) / 10, v: (this.seq % 10) / 10, prog: clamp(1 - this.tempo / this.d.dur, 0, 1), pump: false, ar: false, giro: 0, perigo: 0, rotulo: 'RODADA ' + (this.idx + 1) + '/3 · ' + mm + ':' + ss, cbTxt: '● '.repeat(this.bolas) + 'TOQUES ' + this.seq + (this.mult > 1 ? ' · x' + this.mult : ''), modo: this.modo, dica: this.dica() };
  }
  dica() {
    const b = this.b; if (this.modo !== 'joga' || this.volta > 0) return ''; if (this.segura) return this.segura.t > .95 ? 'SOLTE!' : 'SEGURE…'; if (b.vy > 1 || Math.abs(b.x - this.p.x) > this.d.alcance + .3) return ''; const z = this.zonaDe(b.y); return !z ? '' : z[0] === 'pe' ? 'CHUTE!' : 'MANOBRA!';
  }
}
