// SURF 3D (clima de True Surf + Horizon Swell): regras, física e manobras. Aqui não há desenho: a imagem fica em surf-cena.js.
// O surfista anda na parede da onda: x ao longo dela, "w" = metros parede acima, "dir" = para onde a prancha aponta (0 = para a frente, + = subindo).
import { forma, ponto } from '../motor/onda.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, { sin, cos, abs, PI, sign, hypot } = Math;
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, volta = a => Math.atan2(sin(a), cos(a)), G = PI / 180;

// Onda gigante: 1 unidade daqui = "esc" metros. Coisa grande se mexe devagar, por isso o tempo da onda anda a RITMO.
export const RITMO = .80, KMH = 5.6;
export const DIFS = {
  facil:   { nome: 'Fácil',   H: 3.4, esc: 3.5, wp: 7.0, tol: 75, assist: 1,   folga: 1.6, grav: 8.2, deriva: .25, lab: 200, dur: 46, ref: 11000 },
  normal:  { nome: 'Normal',  H: 4.0, esc: 4.2, wp: 8.0, tol: 52, assist: .45, folga: .8,  grav: 9.2, deriva: .6,  lab: 145, dur: 50, ref: 19000 },
  dificil: { nome: 'Difícil', H: 4.8, esc: 4.8, wp: 9.0, tol: 36, assist: 0,   folga: .2,  grav: 9.8, deriva: 1,   lab: 137, dur: 55, ref: 27000 },
};

export class Surf {
  constructor() { this.inp = { x: 0, y: 0, grab: false }; this.on = { evento() {}, fim() {} }; this.ouve = {}; this.cena = null; this.novaOnda('normal', 0); this.mode = 'demo'; }
  avisa(q, d) { if (this.ouve[q]) this.ouve[q](d); }

  // ---------- partida ----------
  novaOnda(dif, idx) {
    const d = this.d = DIFS[dif]; this.dif = dif; this.agua = 0; this.vmax = 0; this.P = { H: d.H * (.95 + .1 * Math.random()) * (1 + .05 * idx), abre: 0, vida: 1 };
    this.w_ = { t: 0, xb: 0, wp0: d.wp * (1 + .03 * idx), wp: d.wp, ph: Math.random() * 6.28 };
    // seções de tubo: quando o lábio se joga mais à frente
    this.secoes = []; let t = 7 + Math.random() * 3; while (t < d.dur - 9) { const du = 5 + Math.random() * 1.8; this.secoes.push([t, t + du]); t += du + 10 + Math.random() * 4; }
    this.x = 6; this.w = 2.2; this.v = d.wp * 1.35; this.dir = -.35; this.om = 0; this.pts = 0; this.combo = 1; this.chain = 0; this.comboT = 0; this.pump = null; this.pumpCool = 0; this.salto = 0;
    this.drop = false; this.rasga = 0; this.sobe = 0; this.curva = null; this.flo = null; this.air = null; this.wipe = null; this.tubo = 0; this.emTubo = false; this.saiu = 9; this.fimT = 0; this.perigo = 0; this.freia = 0; this.agacha = 0; this.maxDir = 0; this.topo = 0; this.repete = {}; this.rob = { sobe: false, t: 0 }; this.avisado = -1;
    this.stats = { tubos: 0, tuboTempo: 0, tuboMax: 0, aereos: 0, quedas: 0, impulsos: 0, giroMax: 0, batidas: 0, cutbacks: 0, floaters: 0 };
  }
  comecar(dif, idx) { this.novaOnda(dif, idx); const f = forma(this.a, this.P); this.w = .66 * Math.min(f.ang, 150 * G) * f.r; this.dir = -.25; this.mode = 'pronto'; this.tPronto = 0; this.avisa('inicio'); }
  soltar() { this.mode = 'ride'; this.avisa('solta'); }
  parar() { this.novaOnda('normal', 0); this.mode = 'demo'; this.avisa('inicio'); }
  // altura da onda em metros e velocidade em km/h, para mostrar na tela
  get metros() { return Math.round(this.P.H * this.d.esc); } get kmh() { return Math.round(this.v * KMH); }
  get a() { return this.x - this.w_.xb; }

  aperta(q) { if (this.mode === 'ride') q === 'pump' ? this.impulso() : (this.salto = .38); }
  impulso() {
    if (this.emTubo) { this.v += 1.2; this.avisa('falha'); return; }
    if (this.pump) { const q = clamp(1 - abs(this.pump.t - .2) / .32, 0, 1); if (q > .05) { this.v = Math.min(19, this.v + 1.4 + 2.4 * q); this.pump = null; this.stats.impulsos++; this.pontua(q > .72 ? 'IMPULSO PERFEITO!' : 'IMPULSO', 40 + 80 * q, q > .72 ? 'otimo' : 'bom'); this.avisa('impulso', q); return; } }
    this.v = Math.max(3, this.v - .5); this.avisa('falha');
  }
  // repetir a mesma manobra vale cada vez menos, como na nota dos juízes
  pontua(txt, pts, cls, chave) { if (chave) { const n = this.repete[chave] = (this.repete[chave] || 0) + 1; pts *= Math.max(.4, 1.12 - n * .12); } const m = this.combo; this.pts += pts * m; this.comboT = 4.5; this.chain++; this.combo = Math.min(4, 1 + Math.floor(this.chain / 4)); if (this.mode !== 'demo') this.on.evento(txt, cls || 'bom', Math.round(pts * m), m); }

  // ---------- simulação ----------
  passo(dt) { let r = Math.min(dt, .05) * RITMO; this.agua += r; while (r > 1e-6) { const d = Math.min(r, 1 / 120); this.sub(d); r -= d; } }
  sub(dt) {
    const W = this.w_, m = this.mode; if (m === 'pronto' || m === 'parado') { W.xb += W.wp * dt; this.x += W.wp * dt; this.tPronto = (this.tPronto || 0) + dt; return; }
    W.t += dt; W.wp = W.wp0 * (1 + .10 * sin(W.t * .31 + W.ph) + .04 * sin(W.t * .9 + W.ph)); W.xb += W.wp * dt; this.saiu += dt;
    const sec = this.secoes.find(s => W.t > s[0] && W.t < s[1]); this.P.abre += clamp((sec ? 1 : 0) - this.P.abre, -.55 * dt, .55 * dt); if (m !== 'fim') this.P.vida = 1 - .5 * sst(this.d.dur - 3, this.d.dur + 1, W.t);
    if (sec && this.avisado !== sec[0]) { this.avisado = sec[0]; if (m === 'ride') this.avisa('abrindo'); }
    if (m === 'demo') { robo(this, dt, .8); this.ride(dt); if (W.t > this.d.dur - 4 || this.mode !== 'demo') { if (this.mode === 'air') return this.noAr(dt); this.novaOnda('normal', 0); this.mode = 'demo'; this.avisa('inicio'); } }
    else if (m === 'ride') this.ride(dt); else if (m === 'air') this.noAr(dt);
    else if (m === 'wipe') { const k = this.wipe; k.t += dt; if (k.t > 3.3 && !k.fim) { k.fim = true; this.mode = 'parado'; this.on.fim({ tipo: 'queda', motivo: k.motivo, pts: this.pts, stats: this.stats }); } }
    else if (m === 'fim') { this.fimT += dt; this.P.vida = Math.max(.12, this.P.vida - dt * .25); this.x += this.v * .7 * dt; this.w = lerp(this.w, .6, dt); this.dir = lerp(this.dir, -.1, 3 * dt); this.om = 0; if (this.fimT > 2) { this.mode = 'parado'; this.on.fim({ tipo: 'fim', pts: this.pts, stats: this.stats }); } }
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) { this.chain = 0; this.combo = 1; }
  }
  ride(dt) {
    const d = this.d, W = this.w_, I = this.inp, f = forma(this.a, this.P), demo = this.mode === 'demo', a = this.a, lim = Math.min(f.ang, 150 * G), alt = lim * f.r, ang = Math.max(0, this.w / f.r);
    const coberto = f.ang > 205 * G && ang < 150 * G; this.f = f; this.ang = ang; this.frac = clamp(this.w / alt, 0, 1); this.salto -= dt;
    this.freia = lerp(this.freia, 0, 6 * dt); this.agacha = lerp(this.agacha, I.x > .3 ? I.x : 0, 5 * dt);
    if (this.flo) return this.floater(dt, f, alt);

    if (coberto) { this.pump = null; // a água puxa para trás cada vez mais: uma hora é preciso acelerar ---------- dentro do tubo: esquerda segura, direita acelera, cima/baixo acha a linha ----------
      const meio = 62 * G * f.r, cen = (meio - this.w) * .5 * d.assist; this.dir = lerp(this.dir, clamp(I.y * .42 + cen * .25 + .10 * d.deriva * sin(W.t * 1.9 + W.ph), -.6, .6), 1 - Math.exp(-7 * dt)); this.om = 0;
      const alvo = W.wp + (I.x > 0 ? I.x * 4.6 : I.x * 2.6) - .25 * d.deriva - Math.min(1.6, this.tubo * (.10 + .10 * d.deriva)) - (this.P.abre < .3 ? .35 : 0); this.v = lerp(this.v, alvo, 1 - Math.exp(-2.6 * dt)); if (I.x < -.2) this.freia = 1; this.x += this.v * dt; this.w = Math.max(.1, this.w + this.v * sin(this.dir) * .55 * dt); const teto = 100 * G * f.r; if (this.w > teto) this.w += (teto - this.w) * (1.2 + 2.5 * d.assist) * dt;
    } else {
      const est = hypot(I.x, I.y), trava = a < 3.6 + 2.4 * this.P.abre && I.x < -.3 && abs(this.dir) < .9; let alvo;
      if (trava) alvo = I.y * .5; else if (est > .25) alvo = I.x >= -.35 ? Math.atan2(I.y * 1.3, .5 + .75 * d.assist + Math.max(I.x, 0) * .9) : Math.atan2(I.y * .8, I.x); else alvo = clamp((alt * .45 - this.w) * .14, -.28, .28);
      let dif = volta(alvo - this.dir); if (abs(dif) > 2.6) dif = this.frac > .45 ? -abs(dif) : abs(dif);        // meia-volta: do alto vira descendo, de baixo vira subindo
      const giro = (2.5 + .10 * this.v) * (1 + .25 * d.assist), om = clamp(dif * 4.8, -giro, giro); this.om = lerp(this.om, om, 1 - Math.exp(-(abs(om) > abs(this.om) ? 6.5 : 9) * dt)); const antes = this.dir; this.dir = volta(this.dir + this.om * dt);
      const s = sin(this.dir), inc = sin(Math.min(ang, PI / 2)), forca = a < 4 ? 1 : Math.exp(-(((a - 4) / 9) ** 2)), v = this.v;
      let dv = -d.grav * inc * s * (s < 0 ? .95 : .42) + (4.6 * forca * Math.min(1, ang / .8) + .5) * (1 + .22 * this.agacha) - (.013 * v * v + .22 * v) - abs(this.om) * .55; if (trava) { dv -= 8 * -I.x; this.freia = 1; } if (v < W.wp * 1.08 && !trava) dv += 3.2 * d.assist * forca; if (this.w <= .05) dv -= 1.6;
      this.v = clamp(v + dv * dt, 2.6, 19); this.x += this.v * cos(this.dir) * dt; this.w += this.v * s * .82 * dt; if (this.w < -.6) { this.w = -.6; if (this.dir < 0) this.dir *= 1 - 5 * dt; }
      this.manobras(dt, antes, f, alt);
      if (this.mode === 'air' || this.flo) return;
    }

    // ---------- tubo: contagem ----------
    if (coberto) { if (!this.emTubo) { this.emTubo = true; this.tubo = 0; this.avisa('entrou'); if (!demo) this.on.evento('TUBO!', 'otimo', 0, 1); } this.tubo += dt; this.pts += 60 * dt * this.combo; this.comboT = Math.max(this.comboT, 2.5); }
    else if (this.emTubo) this.saiDoTubo();
    // ---------- perigos ----------
    if (!demo) { if (coberto && ang > d.lab * G) return this.cair('lábio'); if (a < f.fim + 1.2 - d.folga) return this.cair('espuma'); if (a > 30) return this.cair('ombro'); } else if (a < f.fim + 2.5) this.x += 6 * dt; else if (a > 20) this.x -= 6 * dt;
    this.perigo = clamp(1 - (a - f.fim - 1.2) / 3.2, 0, 1); this.pts += this.v * .5 * dt; this.vmax = Math.max(this.vmax, this.kmh); if (!demo && W.t >= d.dur + (coberto ? 2.5 : 0)) { if (this.emTubo) this.saiDoTubo(); this.mode = 'fim'; this.fimT = 0; this.pontua('ONDA COMPLETA!', 200, 'otimo'); this.avisa('completa'); }
  }
  saiDoTubo() { this.emTubo = false; this.saiu = 0; const t = this.tubo; this.tubo = 0; if (t > .8) { const s = this.stats; s.tubos++; s.tuboTempo += t; s.tuboMax = Math.max(s.tuboMax, t); this.v += 2.5; this.pontua((t > 3.5 ? 'TUBAÇO ' : 'TUBO ') + t.toFixed(1).replace('.', ',') + ' s!', 100 * t, 'otimo'); this.avisa('saiu', t); } else this.avisa('saiu', 0); }

  manobras(dt, antes, f, alt) {
    const s = sin(this.dir), fr = this.w / alt, d = this.d;
    // impulso (bombeio): a janela abre quando a prancha sai da descida e começa a subir, na base
    this.pumpCool -= dt; if (fr < .5 && antes < -.02 && antes > -2 && this.dir >= -.02 && this.dir < 1 && this.pumpCool <= 0) { this.pump = { t: 0 }; this.pumpCool = .6; } if (this.pump && (this.pump.t += dt) > .55) this.pump = null;
    // curva na base: virou bastante para cima, embaixo, com velocidade
    if (fr < .42) { if (antes < -.25 && abs(antes) < 2) this.baixo = antes; if (this.baixo && this.dir > .55) { this.pontua('BOTTOM TURN', 50 + this.v * 3, 'bom', 'bt'); this.baixo = 0; this.avisa('curva', .6); } } else if (fr > .6) this.baixo = 0;
    // cutback: a prancha aponta de volta para a espuma e depois retoma
    if (abs(this.dir) > 2.1) this.cut = Math.max(this.cut || 0, abs(this.dir)); else if (this.cut && abs(this.dir) < 1.2) { const r = this.cut > 2.9; this.stats.cutbacks++; this.pontua(r ? 'ROUNDHOUSE CUTBACK!' : 'CUTBACK', (r ? 190 : 130) + this.v * 5, r ? 'otimo' : 'bom', 'cut'); this.cut = 0; this.avisa('curva', 1); }
    // rasgada: no meio da parede, a prancha sobe e é virada com força para baixo
    if (antes > .12 && this.dir <= .12) this.rasga = fr > .34 && fr < .70 && this.sobe > .5 ? this.v : 0; if (antes > .3) this.sobe = Math.max(this.sobe, antes); if (this.dir < -.35) { if (this.rasga) { this.pontua(this.rasga > 11 ? 'RASGADA GIGANTE!' : 'RASGADA', 60 + this.rasga * 7, this.rasga > 11 ? 'otimo' : 'bom', 'ras'); this.avisa('curva', 1.2); } this.rasga = 0; this.sobe = 0; }
    // o "drop": despencar do alto até a base logo depois do reboque
    if (!this.drop && fr < .30) { this.drop = true; this.pontua('DROP DE ' + this.metros + ' METROS!', 150, 'otimo'); this.avisa('curva', .8); }
    // aéreo: saltar perto do lábio, subindo
    if (this.salto > 0 && fr > .8 && s > .25 && f.ang < 150 * G) return this.voa(fr);
    if (fr > .80) { this.topo = .9; } else this.topo -= dt;
    if (this.w >= alt) { // bateu no lábio
      this.w = alt; if (this.a < 3.5 && this.a > f.fim + 3 && this.inp.y > .4 && abs(this.dir) < 1.2 && f.ang > 62 * G) { this.flo = { t: 0 }; this.avisa('floater'); return; }
      if (s > .12) this.dir = volta(this.dir - sign(cos(this.dir)) * 7.5 * dt);
    }
    if (this.topo > 0 && antes > -.1 && this.dir <= -.1 && this.dir > -1.2 && fr > .68) { this.topo = 0; const g = this.v * (this.batF || 1); this.stats.batidas++; this.pontua(g > 11.5 ? 'BATIDA NO LÁBIO!' : 'BATIDA', 80 + g * 8, g > 11.5 ? 'otimo' : 'bom', 'bat'); this.avisa('batida', clamp(g / 14, .4, 1)); }
  }
  // floater: desliza por cima do lábio que quebra e despenca com ele
  floater(dt, f, alt) {
    const F = this.flo; F.t += dt; this.dir = lerp(this.dir, 0, 8 * dt); this.om = 0; this.v = lerp(this.v, this.w_.wp + 2.2, 2 * dt); this.x += this.v * dt; this.w = alt; this.a < f.fim + 1.5 && (F.t = 9);
    if (F.t > 1.5 || (this.inp.y < .2 && F.t > .25) || this.a > 7) { const t = Math.min(F.t, 1.5); this.flo = null; if (F.t >= 9 && this.mode !== 'demo') return this.cair('espuma'); this.stats.floaters++; this.pontua('FLOATER', 90 + 130 * t, t > .9 ? 'otimo' : 'bom', 'flo'); this.w = alt * .72; this.dir = -.75; this.v += 1.2; this.topo = 0; this.avisa('batida', .7); }
  }
  voa(fr) {
    const perf = fr > .92, f = this.f, al = Math.min(f.ang, 150 * G) * f.r, p = ponto(f, this.w / f.r), vy = 4.5 + this.v * Math.max(.3, sin(this.dir)) * .30 + (perf ? .8 : 0);
    const alvoW = al * .62, q = ponto(f, alvoW / f.r), T = (vy + Math.sqrt(vy * vy + 2 * this.d.grav * Math.max(.1, p.y - q.y))) / this.d.grav; this.air = { y: p.y, z: p.z, vy, vz: (q.z + .1 - p.z) / T, vx: Math.max(this.w_.wp * .92, this.v * Math.max(.55, cos(this.dir))), spin: 0, spinV: 0, grab: 0, hmax: 0, y0: p.y, t: 0, T, dir0: this.dir, alvoW }; this.mode0 = this.mode; this.mode = 'air'; this.salto = 0; this.pump = null; this.topo = 0; this.avisa('salto', perf ? 1 : .6);
  }
  noAr(dt) {
    const a = this.air, I = this.inp, d = this.d; a.t += dt; a.vy -= d.grav * dt; a.y += a.vy * dt; a.z += a.vz * dt; a.hmax = Math.max(a.hmax, a.y - a.y0); this.x += a.vx * dt; this.f = forma(this.a, this.P);
    const alvo = abs(I.x) > .3 ? -sign(I.x) * 470 : 0; a.spinV += clamp(alvo - a.spinV, -1700 * dt, 1700 * dt) * (alvo ? 1 : .5); if (!alvo) { const fim = a.spin + a.spinV * abs(a.spinV) / 1700, certo = Math.round(fim / 360) * 360; if (abs(certo - fim) < 110) a.spin += (certo - fim) * (1.2 + 2.2 * d.assist) * dt; } a.spin += a.spinV * dt; if (I.grab && a.t > .12) a.grab += dt; this.om = 0;
    if (a.t < a.T) return; this.mode = this.mode0; this.air = null; this.w = Math.min(a.alvoW, Math.min(this.f.ang, 150 * G) * this.f.r * .7); this.dir = -.45;
    const e = abs(((a.spin % 360) + 540) % 360 - 180), demo = this.mode === 'demo'; this.stats.giroMax = Math.max(this.stats.giroMax, abs(a.spin)); if (!demo) { if (this.a < this.f.fim + 1.2 - d.folga) return this.cair('espuma'); if (e > d.tol) return this.cair('pouso'); }
    const perf = e < 18, n = Math.round(abs(a.spin) / 360); let p = 150 + a.hmax * 60 + n * 300 + Math.min(a.grab, 1.2) * 130; if (perf) p *= 1.35; this.stats.aereos++; this.v = Math.min(19, a.vx + (perf ? 2.5 : 1));
    this.pontua((n ? 'AÉREO ' + n * 360 : a.grab > .35 ? 'AÉREO COM GRAB' : 'AÉREO') + (perf ? ' PERFEITO!' : '!'), p, n || perf ? 'otimo' : 'bom', 'ar' + n); this.avisa('pouso', perf ? 1 : .6);
  }
  cair(motivo) { if (this.mode === 'wipe') return; this.wipe = { t: 0, motivo, fim: false, air: this.air }; this.mode = 'wipe'; this.emTubo = false; this.flo = null; this.pump = null; this.air = null; this.stats.quedas++; this.combo = 1; this.chain = 0; this.comboT = 0; this.on.evento({ 'lábio': 'O LÁBIO ENGOLIU VOCÊ!', espuma: 'A ESPUMA PEGOU!', ombro: 'A ONDA FICOU PARA TRÁS!' }[motivo] || 'POUSO RUIM!', 'ruim', 0, 1); this.avisa('caiu', motivo); }

  hud() { const a = this.air; return { pts: Math.round(this.pts), combo: this.combo, comboT: clamp(this.comboT / 4.5, 0, 1), v: clamp((this.v - 3) / 14, 0, 1), prog: clamp(this.w_.t / this.d.dur, 0, 1), kmh: this.kmh, pump: !!this.pump, ar: !!a, giro: a ? a.spin : 0, tol: this.d.tol, perigo: this.emTubo ? this.perigo * .4 : this.perigo, tubo: this.tubo, corre: this.mode === 'ride' && this.perigo > .4 }; }
}

// Piloto automático: usado no fundo do menu e nos testes. hab = 0..1
export function robo(S, dt, hab = .8) {
  const r = S.rob, I = S.inp, f = S.f || forma(S.a, S.P), a = S.a, fr = S.frac ?? .5; r.t += dt; I.grab = false;
  if (S.mode === 'air') { I.x = S.air.t < .12 || abs(S.air.spin) > 350 - S.air.spinV ** 2 / 1700 || S.air.T < 1.1 ? 0 : r.gira ? 1 : 0; I.grab = !I.x; return; }
  if (S.emTubo) { const alvo = f.fim + lerp(3.2, 4.6, hab); I.x = S.P.abre < .55 ? 1 : clamp((alvo - a) * .6, -1, 1); I.y = clamp((62 * G - S.ang) * 1.6, -1, 1); return; }
  if (S.P.abre > .25 && S.secoes.some(s => S.w_.t > s[0] && S.w_.t < s[1] - 2)) { I.y = clamp((.42 - fr) * 2.5, -1, 1); I.x = a > 5.5 ? (abs(S.dir) < .6 ? -.2 : 0) : -1; if (a > 8) { I.x = -1; I.y = -.3; } return; }
  if (a > 11 && !r.cut) r.cut = fr > .5 ? 1 : 0; if (r.cut) { I.x = -1; I.y = fr > .4 ? -.4 : .2; if (a < 6) r.cut = 0; return; }
  if (fr > .86 || (fr > .78 && r.sobe && Math.random() < dt * 4)) r.sobe = false; if (fr < .2) { if (!r.sobe) r.gira = Math.random() < .5; r.sobe = true; } I.y = r.sobe ? 1 : -1; I.x = a < 2.5 ? .8 : .15;
  if (S.pump && S.pump.t > .2 + (1 - hab) * .25 * Math.random()) S.mode === 'ride' ? S.aperta('pump') : (S.v += 2.5, S.pump = null);
  if (r.sobe && fr > .62 && S.v > 9 && a > 2 && Math.random() < dt * 5 * hab) { if (S.mode === 'ride') S.aperta('jump'); else S.salto = .38; }
}
