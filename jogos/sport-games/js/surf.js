// SURF 3D (clima de True Surf + Horizon Swell): regras, física e manobras. Aqui não há desenho: a imagem fica em surf-cena.js.
// O surfista anda na parede da onda: x ao longo dela, "w" = metros parede acima, "dir" = para onde a prancha aponta (0 = para a frente, + = subindo).
import { forma, ponto } from '../motor/onda.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, { sin, cos, abs, PI, sign, hypot } = Math;
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, volta = a => Math.atan2(sin(a), cos(a)), G = PI / 180;

// Onda gigante: 1 unidade daqui = "esc" metros. Coisa grande se mexe devagar, por isso o tempo da onda anda a RITMO.
export const RITMO = .80, KMH = 5.6;
export const DIFS = {
  facil:   { nome: 'Fácil',   H: 3.4, esc: 3.5, wp: 7.0, tol: 75, assist: 1,   folga: 1.6, grav: 8.2, deriva: .25, lab: 200, dur: 46, ref: 15000 },
  normal:  { nome: 'Normal',  H: 4.0, esc: 4.2, wp: 8.0, tol: 52, assist: .45, folga: .8,  grav: 9.2, deriva: .6,  lab: 145, dur: 50, ref: 20000 },
  dificil: { nome: 'Difícil', H: 4.8, esc: 4.8, wp: 9.0, tol: 36, assist: 0,   folga: .2,  grav: 9.8, deriva: 1,   lab: 137, dur: 55, ref: 24000 },
};

export class Surf {
  constructor() { this.inp = { x: 0, y: 0, grab: false, hold: false }; this.on = { evento() {}, fim() {} }; this.ouve = {}; this.cena = null; this.novaOnda('normal', 0); this.mode = 'demo'; }
  get ritmo() { return RITMO; } regra(dif) { return DIFS[dif]; }
  avisa(q, d) { if (this.ouve[q]) this.ouve[q](d); }

  // ---------- partida ----------
  novaOnda(dif, idx) {
    const d = this.d = this.regra(dif); this.dif = dif; this.agua = 0; this.vmax = 0; this.P = { H: d.H * (.95 + .1 * Math.random()) * (1 + .05 * idx), abre: 0, vida: 1 };
    this.w_ = { t: 0, xb: 0, wp0: d.wp * (1 + .03 * idx), wp: d.wp, ph: Math.random() * 6.28 };
    // seções de tubo: quando o lábio se joga mais à frente
    this.secoes = [[2.2, 8.4]]; /* o primeiro tubo já abre depois do reboque */ let t = 17 + Math.random() * 3; while (t < d.dur - 9) { const du = 5 + Math.random() * 1.8; this.secoes.push([t, t + du]); t += du + 10 + Math.random() * 4; }
    this.x = 6; this.w = 2.2; this.v = d.wp * 1.35; this.dir = -.35; this.om = 0; this.pts = 0; this.combo = 1; this.chain = 0; this.comboT = 0; this.pump = null; this.pumpCool = 0; this.salto = 0;
    this.drop = false; this.rasga = 0; this.sobe = 0; this.curva = null; this.flo = null; this.air = null; this.wipe = null; this.tubo = 0; this.emTubo = false; this.saiu = 9; this.vx = this.v * cos(this.dir); this.vw = 0; this.ladoV = 0; this.holdAnt = false; this.lay = null; this.volt = 0; this.cospe = 0; this.segurou = false; this.solte = false; this.resto = 0; this.fimT = 0; this.perigo = 0; this.freia = 0; this.agacha = 0; this.maxDir = 0; this.topo = 0; this.repete = {}; this.rob = { sobe: false, t: 0 }; this.avisado = -1;
    this.stats = { tubos: 0, tuboTempo: 0, tuboMax: 0, aereos: 0, quedas: 0, impulsos: 0, giroMax: 0, batidas: 0, cutbacks: 0, floaters: 0, manobras: 0 };
  }
  comecar(dif, idx) { this.novaOnda(dif, idx); const f = forma(this.a, this.P); this.w = .66 * Math.min(f.ang, 150 * G) * f.r; this.dir = -.25; this.vx = this.v * cos(this.dir); this.mode = 'pronto'; this.tPronto = 0; this.avisa('inicio'); }
  soltar() { this.mode = 'ride'; this.avisa('solta'); }
  parar() { this.novaOnda('normal', 0); this.mode = 'demo'; this.avisa('inicio'); }
  // altura da onda em metros e velocidade em km/h, para mostrar na tela
  get metros() { return Math.round(this.P.H * this.d.esc); } get kmh() { return Math.round(this.v * (this.d.kmh || KMH)); }
  get a() { return this.x - this.w_.xb; }

  aperta(q) { if (this.air) { if (q === 'jump') this.truque(); } else if (this.mode === 'ride') q === 'pump' ? this.impulso() : (this.salto = .38); }
  impulso() {
    if (this.emTubo) { this.v += 1.2; this.avisa('falha'); return; }
    if (this.pump) { const q = clamp(1 - abs(this.pump.t - .2) / .32, 0, 1); if (q > .05) { this.v = Math.min(19, this.v + 1.4 + 2.4 * q); this.pump = null; this.stats.impulsos++; this.pontua(q > .72 ? 'IMPULSO PERFEITO!' : 'IMPULSO', 40 + 80 * q, q > .72 ? 'otimo' : 'bom'); this.avisa('impulso', q); return; } }
    this.v = Math.max(3, this.v - .5); this.avisa('falha');
  }
  // repetir a mesma manobra vale cada vez menos, como na nota dos juízes
  pontua(txt, pts, cls, chave) { if (chave) { this.stats.manobras++; const n = this.repete[chave] = (this.repete[chave] || 0) + 1; pts *= Math.max(.4, 1.12 - n * .12); } const m = this.combo; this.pts += pts * m; this.comboT = 4.5; this.chain++; this.combo = Math.min(4, 1 + Math.floor(this.chain / 4)); if (this.mode !== 'demo') this.on.evento(txt, cls || 'bom', Math.round(pts * m), m); }

  // ---------- simulação ----------
  passo(dt) { let r = Math.min(dt, .05) * this.ritmo; this.agua += r; while (r > 1e-6) { const d = Math.min(r, 1 / 120); this.sub(d); r -= d; } }
  sub(dt) {
    const W = this.w_, m = this.mode; if (m === 'pronto' || m === 'parado') { W.xb += W.wp * dt; this.x += W.wp * dt; this.tPronto = (this.tPronto || 0) + dt; return; }
    W.t += dt; W.wp = W.wp0 * (1 + .10 * sin(W.t * .31 + W.ph) + .04 * sin(W.t * .9 + W.ph)); W.xb += W.wp * dt; this.saiu += dt;
    const sec = this.secao = this.secoes.find(s => W.t > s[0] && W.t < s[1]); this.P.abre += clamp((sec ? 1 : 0) - this.P.abre, -.55 * dt, .55 * dt); if (m !== 'fim') this.P.vida = 1 - .5 * sst(this.d.dur - 3, this.d.dur + 1, W.t);
    if (sec && this.avisado !== sec[0]) { this.avisado = sec[0]; if (m === 'ride') this.avisa('abrindo'); }
    if (m === 'demo') { robo(this, dt, .8); this.ride(dt); if (W.t > this.d.dur - 4 || this.mode !== 'demo') { if (this.mode === 'air') return this.noAr(dt); this.novaOnda('normal', 0); this.mode = 'demo'; this.avisa('inicio'); } }
    else if (m === 'ride') this.ride(dt); else if (m === 'air') this.noAr(dt);
    else if (m === 'wipe') { const k = this.wipe; k.t += dt; if (k.t > 3.3 && !k.fim) { k.fim = true; this.mode = 'parado'; this.on.fim({ tipo: 'queda', motivo: k.motivo, pts: this.pts, stats: this.stats }); } }
    else if (m === 'fim') { this.fimT += dt; this.P.vida = Math.max(.12, this.P.vida - dt * .25); this.x += this.v * .7 * dt; this.w = lerp(this.w, .6, dt); this.dir = lerp(this.dir, -.1, 3 * dt); this.om = 0; if (this.fimT > 2) { this.mode = 'parado'; this.on.fim({ tipo: 'fim', pts: this.pts, stats: this.stats }); } }
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) { this.chain = 0; this.combo = 1; }
  }
  // vira a prancha para "alvo" com peso. O lado da meia-volta é escolhido uma vez só: antes ele trocava no meio e a prancha travava
  vira(alvo, giro, dt) {
    let dif = volta(alvo - this.dir); if (abs(dif) > 2.3) { if (!this.ladoV) this.ladoV = (this.frac > .45 ? -1 : 1) * (cos(this.dir) < 0 ? -1 : 1); dif = this.ladoV * (sign(dif) === this.ladoV ? abs(dif) : 2 * PI - abs(dif)); } else if (abs(dif) < 1.9) this.ladoV = 0; else if (this.ladoV && sign(dif) !== this.ladoV) dif += this.ladoV * 2 * PI;
    const om = clamp(dif * 4.8, -giro, giro); this.om = lerp(this.om, om, 1 - Math.exp(-(abs(om) > abs(this.om) ? 6.5 : 9) * dt)); this.dir = volta(this.dir + this.om * dt);
  }
  // velocidade ao longo da onda e parede acima, sempre contínua: nenhuma mudança de situação dá tranco
  anda(vx, vw, kx, kw, dt) { this.vx = lerp(this.vx, vx, 1 - Math.exp(-kx * dt)); this.vw = lerp(this.vw, vw, 1 - Math.exp(-kw * dt)); this.x += this.vx * dt; this.w += this.vw * dt; }
  ride(dt) {
    const d = this.d, W = this.w_, I = this.inp, f = forma(this.a, this.P), demo = this.mode === 'demo', a = this.a, lim = Math.min(f.ang, 150 * G), alt = lim * f.r, ang = Math.max(0, this.w / f.r), antes = this.dir;
    const coberto = f.ang > (this.emTubo ? 196 : 205) * G && ang < 150 * G; this.f = f; this.ang = ang; this.frac = clamp(this.w / alt, 0, 1); this.salto -= dt; this.solte = false;
    this.freia = lerp(this.freia, 0, 6 * dt); this.agacha = lerp(this.agacha, I.x > .3 ? I.x : 0, 5 * dt);
    if (this.flo) return this.floater(dt, f, alt);
    const giro = (2.5 + .10 * this.v) * (1 + .25 * d.assist), alvoA = f.fim + 4.3, pegou = I.hold && !this.holdAnt; this.holdAnt = I.hold;
    // tocar SEGURAR virando no alto joga a rabeta; continuar segurando deita na parede
    if (pegou && !coberto && this.frac > .55 && (this.dir > .2 || this.om < -1)) this.lay = { t: 0, on: true };

    if (coberto) { // ---------- dentro do tubo ----------
      this.pump = null; this.lay = null; if (I.hold) this.segurou = true; const meio = 60 * G * f.r, cen = (meio - this.w) * .5 * Math.max(d.assist, I.hold ? .8 : 0), bal = .10 * d.deriva * sin(W.t * 1.9 + W.ph);
      this.vira(clamp(I.y * .42 + cen * .25 + bal, -.6, .6), 4.6, dt); const limite = 7.5 + 1.5 * d.assist; let alvo;
      if (this.tubo > limite || this.cospe > 0) { if (!(this.cospe > 0)) { this.cospe = 2.2; this.avisa('cuspida'); } this.cospe -= dt; alvo = W.wp + 6.5; }                      // a onda cospe quem fica tempo demais
      else if (I.hold || I.x < -.1) { const puxa = clamp((this.tubo - 3) * (.22 + .20 * d.deriva), 0, 1.0 + 1.3 * d.deriva); alvo = W.wp + clamp((alvoA - (I.hold ? 0 : .7) - a) * .9, -2.4, 3) - puxa; this.solte = puxa > .7 || (this.P.abre < .6 && !this.secao); this.freia = Math.max(this.freia, .35); }
      else alvo = W.wp + (I.x > .1 ? I.x * 5 : this.segurou ? 3.6 : .4) - .25 * d.deriva - (I.x > .1 || this.segurou ? 0 : Math.min(1.6, this.tubo * (.08 + .10 * d.deriva)));
      if (I.x < -.2 && !I.hold) this.freia = 1; this.v = lerp(this.v, Math.max(2.6, alvo), 1 - Math.exp(-2.6 * dt)); this.anda(alvo, this.v * sin(this.dir) * .55, this.vx < W.wp - 2.5 ? 9 : 2.6, 9, dt);
      this.w = Math.max(.1, this.w); const teto = 100 * G * f.r; if (this.w > teto) this.w += (teto - this.w) * (1.2 + 2.5 * d.assist) * dt;
    } else if (I.hold && !this.lay) { // ---------- segurando a prancha: freia no meio da parede e deixa o tubo chegar ----------
      this.pump = null; this.segurou = true; this.vira(clamp((52 * G * f.r - this.w) * .32 + I.y * .25, -.75, .6), giro, dt); const alvo = W.wp + clamp((alvoA - a) * .55, -4.4, 2.4);
      if (alvo < this.vx - .4) this.freia = Math.min(1, this.freia + 9 * dt); this.v = lerp(this.v, Math.max(3, alvo), 1 - Math.exp(-2.4 * dt)); this.anda(alvo, this.v * sin(this.dir) * .8, this.vx < W.wp - 5 ? 6.5 : 2.6, 9, dt); this.w = Math.max(.1, this.w);
    } else {
      this.segurou = false; const est = hypot(I.x, I.y), perto = I.x < -.3 && abs(this.dir) < 1.1 ? sst(6.2 + 2.4 * this.P.abre, 3.2 + 2.4 * this.P.abre, a) : 0; let alvo;
      if (est > .25) alvo = I.x >= -.35 ? Math.atan2(I.y * 1.3, .5 + .75 * d.assist + Math.max(I.x, 0) * .9) : Math.atan2(I.y * .8, I.x); else alvo = clamp((alt * .45 - this.w) * .14, -.28, .28);
      if (d.trilho && est > .25 && I.x > .3) alvo += clamp((alt * .42 - this.w) * .16, -.25, .38) * clamp(1 - abs(I.y) / .35, 0, 1);   // dedo reto para a frente: a prancha procura o meio da parede, onde a onda empurra
      if (this.subindo > 0) alvo = Math.min(alvo, -.35);
      if (perto > .5) alvo = I.y * .5;
      // voltando para a espuma: a prancha bate nela e retoma a frente sozinha, a tempo de entrar no tubo
      if (this.vx < 1 && a < alvoA + 3 + .62 * (W.wp - this.vx)) this.rebote = .45; if ((this.rebote = (this.rebote || 0) - dt) > 0) alvo = clamp((55 * G * f.r - this.w) * .25, -.7, .45);
      if (this.lay) alvo = -1.15; this.vira(alvo, giro * (this.lay ? 1.3 : this.rebote > 0 ? 1.45 : 1), dt);
      const s = sin(this.dir), inc = sin(Math.min(ang, PI / 2)), forca = a < 4 ? 1 : Math.exp(-(((a - 4) / 9) ** 2)), v = this.v;
      let dv = -d.grav * inc * s * (s < 0 ? .95 : .42) + (4.6 * forca * Math.min(1, (d.base || 0) + ang / .8) + .5) * (1 + .22 * this.agacha) - (.013 * v * v + .22 * v) - abs(this.om) * (d.curva ?? .55); if (perto > 0) { dv -= 8 * -I.x * perto; this.freia = Math.max(this.freia, perto); } if (v < W.wp * 1.08 && perto < .2 && this.w > -1) dv += 3.2 * d.assist * forca; if (this.w <= .05) dv -= 1.6; if (this.lay) dv -= 3;
      // embalo da largada: a onda empurra forte até a prancha passar da velocidade dela
      if (this.embalo > 0) { this.embalo -= dt; const al = W.wp * (1.62 - .035 * clamp(a - 5, 0, 12)); if (v < al && I.x > -.3) dv = lerp(dv, Math.max(dv, (al - v) * 4.5), Math.min(1, this.embalo / 2.2)); }
      this.v = clamp(v + dv * dt, 2.6, 19); this.anda(this.v * cos(this.dir), this.v * s * .82, 11, 16, dt); if (this.w < 0 && d.volta) this.w += d.volta * Math.min(1, -this.w) * dt; const fundo = d.fundo ?? -.6; if (this.w < fundo) { this.w = fundo; this.vw = Math.max(0, this.vw); if (this.dir < 0) this.dir *= 1 - 5 * dt; }
      this.manobras(dt, antes, f, alt);
      if (this.mode === 'air' || this.mode === 'tras' || this.flo) return;
    }

    // ---------- tubo: contagem ----------
    if (coberto) { if (!this.emTubo) { this.emTubo = true; this.tubo = 0; this.avisa('entrou'); if (!demo) this.on.evento('TUBO!', 'otimo', 0, 1); } this.tubo += dt; this.pts += 60 * dt * this.combo; this.comboT = Math.max(this.comboT, 2.5); }
    else if (this.emTubo) this.saiDoTubo();
    // ---------- perigos ----------
    if (this.perigos && !demo) { if (this.perigos(dt, coberto, f)) return; } else if (!demo) { this.labT = coberto && ang > d.lab * G ? (this.labT || 0) + dt : 0; if (this.labT > .45 - .15 * d.deriva) return this.cair('lábio'); if (a < f.fim + 1.2 - d.folga) return this.cair('espuma'); if (a > 30) return this.cair('ombro'); } else if (a < f.fim + 3) this.x += 6 * dt * Math.min(1, f.fim + 3 - a); else if (a > 20) this.x -= 6 * dt * Math.min(1, a - 20);
    this.perigo = clamp(1 - (a - f.fim - 1.2) / 3.2, 0, 1); this.pts += this.v * .5 * dt; this.vmax = Math.max(this.vmax, this.kmh); if (!demo && !this.perigos && W.t >= d.dur + (coberto ? 2.5 : 0)) { if (this.emTubo) this.saiDoTubo(); this.mode = 'fim'; this.fimT = 0; this.pontua('ONDA COMPLETA!', 200, 'otimo'); this.avisa('completa'); }
  }
  saiDoTubo() { const seg = this.segurou; this.emTubo = false; this.cospe = 0; this.saiu = 0; const t = this.tubo; this.tubo = 0; if (t > .8) { const s = this.stats; s.tubos++; s.tuboTempo += t; s.tuboMax = Math.max(s.tuboMax, t); this.v = Math.min(19, this.v + 2.5); this.pontua((t > 3.5 ? 'TUBAÇO ' : seg ? 'TUBO COM GRAB ' : 'TUBO ') + t.toFixed(1).replace('.', ',') + ' s!', 100 * t, 'otimo'); this.avisa('saiu', t); } else this.avisa('saiu', 0); }

  manobras(dt, antes, f, alt) {
    const s = sin(this.dir), fr = this.w / alt, d = this.d;
    // impulso (bombeio): a janela abre quando a prancha sai da descida e começa a subir, na base
    this.pumpCool -= dt; if (fr < .5 && antes < -.02 && antes > -2 && this.dir >= -.02 && this.dir < 1 && this.pumpCool <= 0) { this.pump = { t: 0 }; this.pumpCool = .6; } if (this.pump && (this.pump.t += dt) > .55) this.pump = null;
    // curva na base: virou bastante para cima, embaixo, com velocidade
    if (fr < .42) { if (antes < -.25 && abs(antes) < 2) this.baixo = antes; if (this.baixo && this.dir > .55) { this.pontua('BOTTOM TURN', 50 + this.v * 3, 'bom', 'bt'); this.baixo = 0; this.avisa('curva', .6); } } else if (fr > .6) this.baixo = 0;
    // rabetada e layback
    if (this.lay) { const L = this.lay; L.t += dt; if (L.on && !this.inp.hold) L.on = false; if ((!L.on && L.t > .16) || L.t > .75) { const longo = L.t > .36; this.pontua(longo ? 'LAYBACK!' : 'RABETADA!', (longo ? 150 : 115) + this.v * 6, 'otimo', longo ? 'lay' : 'rab'); this.avisa('batida', longo ? .9 : .7); this.lay = null; this.rasga = 0; this.sobe = 0; this.topo = 0; this.v += 1.2; } }
    // carve 360: uma volta inteira na parede sem trocar de lado
    const gd = volta(this.dir - antes); if (gd * this.volt < 0 && abs(this.om) > .25) this.volt = 0; this.volt += gd; if (abs(this.om) < .15) this.volt *= 1 - 3 * dt; if (abs(this.volt) > 5.9) { this.volt = 0; this.cut = 0; this.pontua('CARVE 360!', 260 + this.v * 6, 'otimo', 'c360'); this.avisa('curva', 1.2); }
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
      if (this.cruza && this.cruza(s, f)) return;
      this.w = alt; if (this.a < 3.5 && this.a > f.fim + 3 && this.inp.y > .4 && abs(this.dir) < 1.2 && f.ang > 62 * G) { this.flo = { t: 0 }; this.avisa('floater'); return; }
      this.vw = Math.min(this.vw, 0); if (s > .12 && !(this.rebote > 0)) this.dir = volta(this.dir - sign(cos(this.dir)) * 7.5 * dt);
    }
    if (this.topo > 0 && antes > -.1 && this.dir <= -.1 && this.dir > -1.2 && fr > .68) { this.topo = 0; const g = this.v * (this.batF || 1); this.stats.batidas++; this.pontua(g > 11.5 ? 'BATIDA NO LÁBIO!' : 'BATIDA', 80 + g * 8, g > 11.5 ? 'otimo' : 'bom', 'bat'); this.avisa('batida', clamp(g / 14, .4, 1)); }
  }
  // floater: desliza por cima do lábio que quebra e despenca com ele
  floater(dt, f, alt) {
    const F = this.flo; F.t += dt; this.dir = lerp(this.dir, 0, 8 * dt); this.om = 0; this.v = lerp(this.v, this.w_.wp + 2.2, 2 * dt); this.vx = lerp(this.vx, this.v, 8 * dt); this.vw = 0; this.x += this.vx * dt; this.w = alt; this.a < f.fim + 1.5 && (F.t = 9);
    if (F.t > 1.5 || (this.inp.y < .2 && F.t > .25) || this.a > 7) { const t = Math.min(F.t, 1.5); this.flo = null; if (F.t >= 9 && this.mode !== 'demo') return this.cair('espuma'); this.stats.floaters++; this.pontua('FLOATER', 90 + 130 * t, t > .9 ? 'otimo' : 'bom', 'flo'); this.w = alt * .94; this.vw = -3; this.dir = -.75; this.v += 1.2; this.topo = 0; this.avisa('batida', .7); }
  }
  voa(fr) {
    const perf = fr > .92, f = this.f, al = Math.min(f.ang, 150 * G) * f.r, p = ponto(f, this.w / f.r), vy = 4.0 + this.v * Math.max(.3, sin(this.dir)) * .30 + (perf ? .8 : 0);
    const alvoW = al * .62; this.air = { y: p.y, z: p.z, vy, vz: 0, vx: Math.max(this.w_.wp * .92, this.vx), spin: 0, spinV: 0, grab: 0, pega: '', tp: {}, tr: '', trT: 0, fez: [], hmax: 0, y0: p.y, t: 0, T: 1, dir0: this.dir, alvoW }; this.mode0 = this.mode; this.mode = 'air'; this.salto = 0; this.pump = null; this.lay = null; this.topo = 0; this.mira(); this.avisa('salto', perf ? 1 : .6);
  }
  // acompanha a onda durante o voo: recalcula quando e onde a prancha vai tocar, para o pouso cair exatamente na água
  mira() { const A = this.air, f = this.f = forma(this.a, this.P); A.alvoW = Math.min(A.alvoW, Math.min(f.ang, 150 * G) * f.r * .7); const q = ponto(f, A.alvoW / f.r), g = this.d.grav, rem = Math.max(0, (A.vy + Math.sqrt(Math.max(0, A.vy * A.vy + 2 * g * (A.y - q.y)))) / g); A.T = A.t + rem; if (rem > .02) A.vz = (q.z + .06 - A.z) / rem; return rem; }
  // MANOBRA no ar: parado = shove-it (a prancha gira sob os pés), cima = superman, baixo = rodeo (mortal de lado)
  truque() { const A = this.air, I = this.inp; if (A.tr) return; const q = I.y > .4 ? 'SUPERMAN' : I.y < -.4 ? 'RODEO FLIP' : 'SHOVE-IT'; A.tr = q; A.trT = 0; A.trD = { SUPERMAN: .55, 'RODEO FLIP': .80, 'SHOVE-IT': .45 }[q]; this.avisa('truque'); }
  noAr(dt) {
    const a = this.air, I = this.inp, d = this.d; a.t += dt; a.vy -= d.grav * dt; a.y += a.vy * dt; a.z += a.vz * dt; a.hmax = Math.max(a.hmax, a.y - a.y0); this.x += a.vx * dt; const rem = this.mira();
    // giro com inércia: agarrado o corpo fica encolhido e roda mais depressa; solto, procura terminar na meia-volta certa
    const alvo = abs(I.x) > .3 ? -sign(I.x) * (I.hold ? 530 : 460) : 0; a.spinV += clamp(alvo - a.spinV, -1700 * dt, 1700 * dt) * (alvo ? 1 : .5); if (!alvo) { const fim = a.spin + a.spinV * abs(a.spinV) / 1700, certo = Math.round(fim / 180) * 180; if (abs(certo - fim) < 42 + 48 * d.assist) a.spin += (certo - fim) * (1.6 + 2.6 * d.assist) * dt; } a.spin += a.spinV * dt; this.om = 0;
    if (I.hold && !a.tr && a.t > .10) { a.grab += dt; a.pega = I.y > .4 ? 'METHOD' : I.y < -.4 ? 'TAIL GRAB' : 'INDY'; a.tp[a.pega] = (a.tp[a.pega] || 0) + dt; } else a.pega = '';
    if (a.tr && (a.trT += dt) >= a.trD) { a.fez.push(a.tr); a.tr = ''; }
    if (rem > .004 && a.t < 4) return; this.mode = this.mode0; this.air = null; this.w = a.alvoW; this.dir = -.45; this.vx = a.vx; this.vw = -this.v * .3;
    const n = Math.round(abs(a.spin) / 180), e = abs(a.spin - Math.sign(a.spin) * n * 180), demo = this.mode === 'demo', tol = d.tol * .8, meio = a.tr && a.trT < a.trD * (.75 - .2 * d.assist); this.stats.giroMax = Math.max(this.stats.giroMax, abs(a.spin)); if (!demo) { if (this.a < this.f.fim + 1.2 - d.folga) return this.cair('espuma'); if (e > tol || meio) return this.cair('pouso'); } if (a.tr && !meio) a.fez.push(a.tr);
    this.resto = n % 2 ? Math.sign(a.spin) * 180 : 0; const perf = e < 14, pega = Object.keys(a.tp).sort((x, y) => a.tp[y] - a.tp[x])[0], tg = pega && a.tp[pega] > .28 ? pega : '', vale = { SUPERMAN: 260, 'RODEO FLIP': 420, 'SHOVE-IT': 220 };
    let p = 150 + a.hmax * 60 + n * 150 + (tg ? 90 + Math.min(a.grab, 1.2) * 110 : 0) + a.fez.reduce((q, k) => q + vale[k], 0); if (perf) p *= 1.3; this.stats.aereos++; this.v = Math.min(19, a.vx + (perf ? 2.5 : 1));
    const nome = [...new Set(a.fez), tg, n === 1 ? 'REVERSE' : n > 1 ? String(n * 180) : ''].filter(Boolean).join(' + ') || 'AÉREO'; this.pontua((a.fez.length || tg ? '' : n ? 'AÉREO ' : '') + nome + (perf && n ? ' PERFEITO!' : '!'), p, n || a.fez.length || perf ? 'otimo' : 'bom', 'ar' + nome); this.avisa('pouso', perf ? 1 : .6);
  }
  cair(motivo) { if (this.mode === 'wipe') return; this.wipe = { t: 0, motivo, fim: false, air: this.air }; this.mode = 'wipe'; this.emTubo = false; this.flo = null; this.pump = null; this.air = null; this.stats.quedas++; this.combo = 1; this.chain = 0; this.comboT = 0; this.on.evento({ 'lábio': 'O LÁBIO ENGOLIU VOCÊ!', espuma: 'A ESPUMA PEGOU!', pedra: 'BATEU NA PEDRA!', barbatana: 'TUBARÃO!', caldo: 'CALDO!', ombro: 'A ONDA FICOU PARA TRÁS!' }[motivo] || 'POUSO RUIM!', 'ruim', 0, 1); this.avisa('caiu', motivo); }

  dica() { if (this.mode !== 'ride') return ''; if (this.solte) return 'SOLTE!'; if (this.inp.hold) return ''; if (this.perigo > .4 && !this.emTubo) return 'ACELERE  →'; if (this.secao && !this.emTubo && this.a < 14 && this.P.abre > .2) return 'SEGURE!'; return this.pump ? 'IMPULSO!' : ''; }
  hud() { const a = this.air; return { pts: Math.round(this.pts), combo: this.combo, comboT: clamp(this.comboT / 4.5, 0, 1), v: clamp((this.v - 3) / 14, 0, 1), prog: clamp(this.w_.t / this.d.dur, 0, 1), kmh: this.kmh, pump: !!this.pump, ar: !!a, giro: a ? a.spin : 0, tol: this.d.tol, perigo: this.emTubo ? this.perigo * .4 : this.perigo, tubo: this.tubo, segura: this.mode === 'ride' && !this.inp.hold && !this.emTubo && !!this.secao && this.a < 14, dica: this.dica() }; }
}

// Piloto automático: usado no fundo do menu e nos testes. hab = 0..1
export function robo(S, dt, hab = .8) {
  const r = S.rob, I = S.inp, f = S.f || forma(S.a, S.P), a = S.a, fr = S.frac ?? .5; r.t += dt; I.grab = false; I.hold = false;
  if (S.mode === 'air') { const A = S.air, q = r.plano ??= [0, 0, 180, 360, 360, 0, 0, 0][Math.random() * 8 | 0], k = r.tr ??= Math.random() * 6 | 0; I.y = [0, 1, -1][k % 3]; I.x = q && A.t > .1 && abs(A.spin) < q - A.spinV ** 2 / 1700 ? 1 : 0; I.hold = k < 3 && A.t < A.T - .2; if (k >= 3 && !q && A.t > .15 && !A.tr && !A.fez.length && A.T - A.t > .9) S.aperta('jump'); return; } r.plano = r.tr = null;
  if (S.emTubo) { I.y = 0; I.x = 0; I.hold = !S.solte && S.P.abre > .55 && S.tubo < 3 + 4 * hab; if (!I.hold) I.x = 1; return; }
  if (S.P.abre > .15 && S.secoes.some(s => S.w_.t > s[0] && S.w_.t < s[1] - 2)) { I.hold = true; I.x = I.y = 0; return; }
  if (a > 11 && !r.cut) r.cut = fr > .5 ? 1 : 0; if (r.cut) { I.x = -1; I.y = fr > .4 ? -.4 : .2; if (a < 6) r.cut = 0; return; }
  if (fr > .86 || (fr > .78 && r.sobe && Math.random() < dt * 4)) r.sobe = false; if (fr < .2) { if (!r.sobe) r.gira = Math.random() < .5; r.sobe = true; } I.y = r.sobe ? 1 : -1; I.x = a < 2.5 ? .8 : .15;
  if (S.pump && S.pump.t > .2 + (1 - hab) * .25 * Math.random()) S.mode === 'ride' ? S.aperta('pump') : (S.v += 2.5, S.pump = null);
  if (r.sobe && fr > .62 && S.v > 9 && a > 2 && Math.random() < dt * 5 * hab) { if (S.mode === 'ride') S.aperta('jump'); else S.salto = .38; }
}
