// BMX: descida livre de montanha. Aqui ficam as regras e a física (o desenho está em bmx-cena.js e o relevo em motor/montanha.js).
import { Montanha } from '../motor/montanha.js';
const GA = 12, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, suave = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const volta = a => { a = (a + Math.PI) % (Math.PI * 2); return (a < 0 ? a + Math.PI * 2 : a) - Math.PI; }, resto = a => { a = (a + 180) % 360; return (a < 0 ? a + 360 : a) - 180; };
// tol = erro de pouso aceito em graus; guia = quanto a bicicleta procura a trilha sozinha; fecha = velocidade com que termina o giro sozinha
export const BMD = {
  facil:   { nome: 'Fácil',   L: 900,  meia: 3.3, salto: [1.0, 1.6], mata: .32, troncos: 0, tol: 62, guia: 1.5, fecha: 640, ref: 12000 },
  normal:  { nome: 'Normal',  L: 1050, meia: 2.8, salto: [1.1, 1.9], mata: .45, troncos: 4, tol: 46, guia: .8, fecha: 520, ref: 17000 },
  dificil: { nome: 'Difícil', L: 1200, meia: 2.4, salto: [1.2, 2.2], mata: .62, troncos: 8, tol: 34, guia: .3, fecha: 380, ref: 25000 },
};
export const TEMAS = [{ nome: 'CÂNION VERMELHO' }, { nome: 'BOSQUE DE OUTONO' }, { nome: 'PICO NEVADO' }];
const POSES = { nh: ['NO HANDS', 170], sup: ['SUPERMAN', 300], tab: ['TABLETOP', 220], can: ['CAN-CAN', 230] };

export class BMX {
  constructor() { this.on = { evento() {}, fim() {} }; this.ouve = {}; this.inp = { x: 0, y: 0, a: false, grab: false }; this.torcida = 0; this.t = 0; this.comecar('normal', 0); this.modo = 'parado'; }
  avisa(q, ...a) { if (this.ouve[q]) this.ouve[q](...a); }
  get tema() { return TEMAS[this.idx % 3]; }
  comecar(dif, idx) {
    const k = dif + '|' + idx; this.dif = dif; this.idx = idx; this.d = BMD[dif]; if (this.chave !== k) { this.chave = k; this.m = new Montanha(idx * 3 + { facil: 1, normal: 2, dificil: 3 }[dif], this.d); }
    this.modo = 'pronto'; this.t = this.tt = 0; this.x = 0; this.z = this.m.tz(0, 0); this.y = this.m.H(this.x, this.z); this.rumo = this.m.rumo(0, 0); this.v = 0; this.lado = 0; this.vy = 0; this.vyA = 0; this.vx = this.vz = 0; this.air = false; this.ar = null; this.inclina = 0; this.pitch = 0; this.rola = 0; this.giraV = 0;
    this.pts = 0; this.combo = 1; this.comboT = 0; this.carga = 0; this.pronta = false; this.imune = 0; this.queda = null; this.torcida = 0; this.seq = 0; this.wrot = 0; this.derrapa = 0; this.baque = 0; this.raspaT = 0; this.vistos = new Set(); this.pedalando = false; this.pTrilha = this.m.perto(0, this.z); for (const p of this.m.portoes) p.ok = 0; for (const q of this.m.troncos) q.f = null;
    this.stats = { terminou: false, tempo: 0, manobras: 0, quedas: 0, portoes: 0, altMax: 0, kmh: 0, raspoes: 0 }; this.avisa('nova');
  }
  soltar() { if (this.modo === 'pronto') { this.modo = 'rola'; this.v = 3; this.avisa('apito'); } }
  parar() { this.modo = 'parado'; }
  get vel() { return this.air ? Math.hypot(this.vx, this.vz) : Math.hypot(this.v, this.lado); }
  ponto(txt, cls, p, mult = true) { const m = mult ? this.combo : 1; this.pts += Math.round(p * m); this.on.evento(txt, cls, Math.round(p * m), m); }
  sobe() { this.combo = Math.min(5, this.combo + 1); this.comboT = 1; }
  aperta(q) {
    if (this.modo !== 'rola' || q !== 'B') return;
    if (!this.air) { this.pronta = true; this.carga = Math.max(this.carga, .01); } else if (this.ar.t > .05) { this.ar.aperto = 0; this.ar.livre = true; }
  }
  // ---------- salto ----------
  decola(vy, pop) {
    const c = Math.cos(this.rumo), s = Math.sin(this.rumo); this.vx = this.v * c - this.lado * s; this.vz = this.v * s + this.lado * c; this.vy = Math.min(vy, 7) + pop * clamp(1.1 - Math.max(0, vy) / 13, .4, 1); this.air = true;
    this.ar = { t: 0, y0: this.y, alt: 0, spin: 0, flip: 0, ws: 0, wf: 0, pose: null, poseT: 0, poses: {}, esp: -1, whips: 0, aperto: -1, livre: false, falta: 1, rumo: this.rumo, n: 0 }; this.carga = 0; this.pronta = false; this.mira(); if (this.vy > 2.4 || pop) this.avisa('pulo', this.vy);
  }
  // quanto tempo falta para tocar o chão, seguindo a queda até lá
  mira() { const P = .05; let x = this.x, y = this.y, z = this.z, v = this.vy, t = 0; while (t < 4) { x += this.vx * P; z += this.vz * P; y += v * P - GA * P * P / 2; v -= GA * P; t += P; if (y <= this.m.H(x, z)) break; } this.ar.falta = t; this.ar.total = this.ar.t + t; this.ar.px = x; this.ar.pz = z; }
  gradiente(x, z) { const e = .22, m = this.m; return [(m.H(x + e, z) - m.H(x - e, z)) / (2 * e), (m.H(x, z + e) - m.H(x, z - e)) / (2 * e)]; }
  noAr(dt) {
    const A = this.ar, i = this.inp, d = this.d; A.t += dt; this.x += this.vx * dt; this.z += this.vz * dt; this.y += this.vy * dt - GA * dt * dt / 2; this.vy -= GA * dt; if (++A.n % 8 === 0) this.mira(); else A.falta = Math.max(0, A.falta - dt);
    // a trilha puxa de leve no ar, para o pouso cair nela
    const alvo = this.m.perto(this.x, this.z); if (Math.abs(alvo.d) < 6) this.vz -= clamp(alvo.d, -2, 2) * d.guia * .55 * dt;
    // manobra: toque curto = tailwhip; segurar = pose, escolhida pela direção
    if (A.livre && i.grab) { A.aperto += dt; if (A.aperto > .15 && !A.pose && A.esp < 0) { A.pose = i.y > .4 ? 'sup' : i.y < -.4 ? 'tab' : Math.abs(i.x) > .4 ? 'can' : 'nh'; A.poseT = 0; A.ladoPose = i.x < 0 ? -1 : 1; this.avisa('truque'); } if (A.pose) { A.poseT += dt; if (this.dif !== 'dificil' && A.falta < .2) this.largaPose(); } }
    else if (A.livre) { if (A.pose) this.largaPose(); else if (A.aperto >= 0 && A.aperto <= .15 && A.esp < 0 && A.falta > .34) { A.esp = 0; this.avisa('truque'); } A.aperto = -1; A.livre = false; }
    if (A.esp >= 0) { A.esp += dt; if (A.esp >= .46) { A.esp = -1; A.whips++; } }
    // giros: o direcional manda; sem ele, a bicicleta fecha a volta sozinha
    if (A.trava && Math.abs(i.x) < .3 && Math.abs(i.y) < .3) A.trava = false;   // depois de uma pose, o direcional só volta a girar quando for solto
    const manda = !A.pose && !A.trava && !(A.livre && i.grab), eixo = (ang, w, q, max) => {
      if (manda && Math.abs(q) > .3 && (A.falta > .3 || Math.abs(resto(ang)) > 40)) return suave(w, q * max, 9, dt); const v = ang / 360, perto = Math.round(v), cheia = (w || ang) >= 0 ? Math.ceil(v - .02) : Math.floor(v + .02), quer = Math.abs((cheia * 360 - ang) / Math.max(A.falta - .06, .05)) < d.fecha && Math.abs(v - Math.trunc(v)) > .22 ? cheia : perto; return suave(w, clamp((quer * 360 - ang) * 7, -d.fecha, d.fecha), 14, dt); };
    A.ws = eixo(A.spin, A.ws, i.x, 440); A.wf = eixo(A.flip, A.wf, -i.y, 420); A.spin += A.ws * dt; A.flip += A.wf * dt;
    const h = this.m.H(this.x, this.z); A.alt = Math.max(A.alt, this.y - h); if (this.y <= h && A.t > .04) this.pousa(h);
  }
  largaPose() { const A = this.ar; A.poses[A.pose] = (A.poses[A.pose] || 0) + A.poseT; A.pose = null; A.livre = false; A.aperto = -1; A.trava = true; }
  pousa(h) {
    const A = this.ar, d = this.d, [gx, gz] = this.gradiente(this.x, this.z), vh = Math.hypot(this.vx, this.vz), bate = (gx * this.vx + gz * this.vz) - this.vy, erro = Math.max(Math.abs(resto(A.spin)), Math.abs(resto(A.flip))); this.y = h; this.air = false;
    const presa = A.pose && A.poseT > .1, meio = A.esp >= 0 && A.esp < .34; if (A.pose) this.largaPose(); this.rumo = Math.atan2(this.vz, this.vx); this.lado = 0; this.ar = null; this.v = vh;
    if (this.imune <= 0 && (erro > d.tol || presa && this.dif === 'dificil' || meio || bate > 24)) return this.cai();
    this.v = vh * (1 - clamp((bate - 7) * .02, 0, .2)); this.vyA = gx * this.vx + gz * this.vz; this.baque = clamp(bate / 13, 0, 1); const peq = A.t < .42 && A.alt < .6, st = this.stats; st.altMax = Math.max(st.altMax, A.alt);
    const ns = Math.round(Math.abs(A.spin) / 360), nf = Math.round(Math.abs(A.flip) / 360), nomes = []; let p = 0; if (ns) { nomes.push(ns * 360 + ''); p += 260 * ns * (1 + .4 * (ns - 1)); } if (nf) { nomes.push((nf > 1 ? nf === 2 ? 'DUPLO ' : 'TRIPLO ' : '') + (A.flip > 0 ? 'BACKFLIP' : 'FRONTFLIP')); p += 380 * nf * (1 + .5 * (nf - 1)); }
    if (A.whips) { nomes.push((A.whips > 1 ? A.whips + 'x ' : '') + 'TAILWHIP'); p += 280 * A.whips; } for (const k in A.poses) if (A.poses[k] > .12) { nomes.push(POSES[k][0]); p += POSES[k][1] * (.6 + Math.min(1.2, A.poses[k])); }
    const perf = erro < 12 && bate < 8.5 && !peq;
    if (nomes.length) { if (nomes.length > 1) p *= 1 + .25 * (nomes.length - 1); if (perf) p *= 1.2; p += A.alt * 25; st.manobras++; this.ponto(nomes.slice(0, 3).join(' + ') + (perf ? '!' : ''), perf ? 'otimo' : 'bom', p); this.sobe(); this.torcida = Math.min(1, .5 + p / 1200); if (p > 700) this.avisa('aplauso', .7); }
    else if (A.t > .95) { this.ponto('VOO ' + A.alt.toFixed(1).replace('.', ',') + ' m', 'bom', 50 + 45 * A.t); this.comboT = 1; }
    if (perf) this.v += 1.1; this.avisa('pouso', perf && !!nomes.length, peq, bate);
  }
  // ---------- queda e volta ----------
  cai(motivo) { if (this.modo !== 'rola') return; if (this.air) { this.rumo = Math.atan2(this.vz, this.vx); this.v = this.vel; } this.modo = 'queda'; this.queda = { t: 0, v: Math.max(3, this.v), rumo: this.rumo }; this.stats.quedas++; this.combo = 1; this.comboT = 0; this.seq = 0; this.carga = 0; this.pronta = false; this.air = false; this.ar = null; this.on.evento(motivo || 'CAIU!', 'ruim', 0, 1); this.avisa('caiu'); }
  retoma() { const a = this.m.perto(this.x, this.z); this.z = this.m.tz(a.l, this.x); this.rumo = this.m.rumo(a.l, this.x); this.v = 6; this.lado = 0; this.vyA = null; this.y = this.m.H(this.x, this.z); this.modo = 'rola'; this.queda = null; this.imune = 1.6; this.avisa('volta'); }
  // ---------- no chão ----------
  rolando(dt) {
    const i = this.inp, d = this.d, m = this.m, tr = this.pTrilha = m.perto(this.x, this.z), [gx, gz] = this.gradiente(this.x, this.z), n = 1 + gx * gx + gz * gz; let c = Math.cos(this.rumo), s = Math.sin(this.rumo); const frente = gx * c + gz * s, lateral = -gx * s + gz * c, freia = i.y < -.4, baixo = i.y > .4 || this.pronta;
    // direção: curva mais fechada devagar, mais aberta correndo; a berma ajuda
    const apoio = 14 + Math.abs(lateral) * 9, wm = Math.min(2.5, apoio / Math.max(4, this.v)) * (freia ? 1.35 : 1); this.giraV = suave(this.giraV, i.x * wm, 10, dt); let w = this.giraV; const longe = volta(m.rumo(tr.l, this.x + this.v * .35) - this.rumo);
    if (Math.abs(i.x) < .2) { if (Math.abs(tr.d) < d.meia + 2.5) w += clamp(longe - clamp(tr.d * .09, -.35, .35), -.7, .7) * d.guia * 2.2; else if (this.v < 5) w += clamp(longe, -1, 1) * 1.2; } if (Math.abs(this.rumo) > 1.5 && Math.sign(w) === Math.sign(this.rumo)) w *= .15; this.rumo = volta(this.rumo + w * dt);
    // ao virar, parte da velocidade vira escorregão de lado, e a aderência do pneu recolhe
    const dw = w * dt, v0 = this.v, l0 = this.lado, antes = Math.hypot(v0, l0); this.v = v0 * Math.cos(dw) + l0 * Math.sin(dw); this.lado = (l0 * Math.cos(dw) - v0 * Math.sin(dw)) * Math.exp(-lerp(4.2, 9, tr.w) * (freia ? .42 : 1) * dt) - 9.8 * lateral / n * .22 * dt; if (!freia) this.v += (Math.sqrt(Math.max(0, antes * antes - this.lado * this.lado)) - this.v) * .8;
    this.derrapa = suave(this.derrapa, clamp((Math.abs(this.lado) - 1.1) / 2.6 + (freia && this.v > 4 ? .5 : 0), 0, 1), 10, dt);
    let a = -9.8 * frente / n - lerp(.95, .30, tr.w) - (baixo ? .0036 : .0060) * this.v * this.v; this.pedalando = !!i.a && !freia && this.v < 15; if (this.pedalando) a += 3.4 * (1 - this.v / 15.5); if (freia) a -= 7.5;
    this.v = clamp(this.v + a * dt, 0, 23); if (this.v < 1.4 && !freia) { this.v += 2.2 * dt; if (Math.abs(i.x) < .2) this.rumo = volta(this.rumo + clamp(longe, -1, 1) * 2 * dt); }
    c = Math.cos(this.rumo); s = Math.sin(this.rumo); this.vx = this.v * c - this.lado * s; this.vz = this.v * s + this.lado * c; this.x += this.vx * dt; this.z += this.vz * dt; if (this.x < -8) { this.x = -8; this.v = 0; } const h = m.H(this.x, this.z), sobe = (h - this.y) / dt, ant = this.vyA ?? sobe;
    // salto: segurar comprime, soltar estica; quem sai da ponta segurando também pula
    if (this.pronta) { this.carga = Math.min(1, this.carga + dt / .42); if (!i.grab) { this.y = h; return this.decola(Math.max(sobe, ant, -3), 2.7 + 2.5 * this.carga); } }
    if (ant - GA * dt - sobe > 1.15 && this.v > 3) { const p = this.pronta ? 1.6 + 2.8 * this.carga : 0; if (p > 3.6) this.ponto('SALTO NA PONTA', 'otimo', 60); return this.decola(ant, p); }
    this.y = h; this.vyA = sobe; this.pitch = suave(this.pitch, Math.atan(frente), 16, dt); this.inclina = suave(this.inclina, clamp(Math.atan(this.v * w / 9.8), -.75, .75), 8, dt); this.rola = suave(this.rola, Math.atan(lateral), 9, dt);
  }
  bate() {
    const v = this.vel; let dx = this.air ? this.vx : Math.cos(this.rumo) * this.v, dz = this.air ? this.vz : Math.sin(this.rumo) * this.v;
    for (const o of this.m.vizinhos(this.x)) {
      const ex = o.x - this.x, ez = o.z - this.z, R = o.r + .30; if (Math.abs(ez) > R + 1 || Math.abs(ex) > R + 1) continue; const D = Math.hypot(ex, ez); if (D > R + 1 || o.k === 'pedra' && this.air && this.y > this.m.H(o.x, o.z) + o.h) continue;
      if (D > R) { if (o.k === 'arvore' && v > 8 && !this.vistos.has(o) && ex * dx + ez * dz < 0) { this.vistos.add(o); this.stats.raspoes++; this.ponto('RASPÃO!', 'bom', 70); this.comboT = 1; this.avisa('raspao', Math.sign(ez * dx - ex * dz) || 1); } continue; }
      this.vistos.add(o); const nx = -ex / (D || 1), nz = -ez / (D || 1), dentro = -(dx * nx + dz * nz) / (v || 1); if (this.imune > 0) continue; this.x = o.x + nx * R; this.z = o.z + nz * R; if (dentro > .5 && v > 5.5) return this.cai('BATEU!');
      if (dentro > 0) { const q = dx * nx + dz * nz; dx = (dx - q * 1.3 * nx) * .72; dz = (dz - q * 1.3 * nz) * .72; this.rumo = Math.atan2(dz, dx); if (this.air) { this.vx = dx; this.vz = dz; } else { this.v = Math.hypot(dx, dz); this.lado = 0; } if (v > 4 && this.tt - this.raspaT > .4) { this.raspaT = this.tt; this.avisa('raspou'); } }
    }
    for (const q of this.m.troncos) { if (Math.abs(q.x - this.x) > 6) { q.f = null; continue; } const c = Math.cos(q.a), s = Math.sin(q.a), f = (this.x - q.x) * c + (this.z - q.z) * s, l = -(this.x - q.x) * s + (this.z - q.z) * c, ant = q.f; q.f = f; if (ant == null || ant > 0 || f <= 0 || Math.abs(l) > q.meia + .2) continue; if (this.air && this.y > this.m.H(q.x, q.z) + q.h * .55) { this.ponto('PULOU O TRONCO', 'bom', 90); this.comboT = 1; } else if (this.imune <= 0) { if (v > 6.5) return this.cai('TROPEÇOU!'); this.v *= .4; this.avisa('raspou'); } }
  }
  portao() {
    for (const p of this.m.portoes) {
      if (p.x > this.x + 4) break; if (p.ok) continue; const c = Math.cos(p.a), s = Math.sin(p.a), f = (this.x - p.x) * c + (this.z - p.z) * s, l = -(this.x - p.x) * s + (this.z - p.z) * c; if (f < 0) continue;
      if (Math.abs(l) < p.meia + .15 && f < 2.5) { p.ok = 1; this.seq++; this.stats.portoes++; this.ponto('PORTÃO' + (this.seq > 2 ? ' ' + this.seq + ' SEGUIDOS' : ''), 'bom', 50 + Math.min(10, this.seq) * 6); if (this.combo > 1) this.comboT = 1; if (!this.air) this.v = Math.min(23, this.v + .35); this.avisa('portao', p, this.seq); } else { p.ok = -1; if (p.l === this.pTrilha.l) this.seq = 0; }
    }
  }
  update(dt) {
    this.t += dt; this.torcida = Math.max(0, this.torcida - dt * .5); this.baque = suave(this.baque, 0, 7, dt); if (this.modo === 'parado' || this.modo === 'pronto' || dt <= 0) return; const st = this.stats;
    if (this.modo === 'queda') { const q = this.queda; q.t += dt; this.tt += dt; const v = q.v * Math.max(0, 1 - q.t * 1.25); this.x += Math.cos(q.rumo) * v * dt; this.z += Math.sin(q.rumo) * v * dt; const h = this.m.H(this.x, this.z); this.y = Math.max(h, this.y - 6 * dt); this.v = v; if (q.t > 1.5) this.retoma(); return; }
    if (this.modo === 'fim') {
      this.fimT += dt; this.v = Math.max(0, this.v - 5.5 * dt); this.rumo = volta(this.rumo + clamp(-this.rumo, -1, 1) * dt); this.x += Math.cos(this.rumo) * this.v * dt; this.z += Math.sin(this.rumo) * this.v * dt; this.y = this.m.H(this.x, this.z); this.pitch = suave(this.pitch, 0, 6, dt); this.rola = suave(this.rola, 0, 6, dt); this.inclina = suave(this.inclina, 0, 6, dt); this.wrot += this.v * dt / .255;
      if (this.fimT > 2.6) { this.modo = 'parado'; this.on.fim({ pts: this.pts, tipo: 'fim', stats: st }); } return;
    }
    this.tt += dt; this.imune = Math.max(0, this.imune - dt); const n = Math.max(1, Math.ceil(dt / .0085)), h = dt / n; for (let k = 0; k < n && this.modo === 'rola'; k++) { if (this.air) this.noAr(h); else this.rolando(h); if (this.modo === 'rola') this.bate(); if (this.modo === 'rola') this.portao(); }
    if (this.modo !== 'rola') return; this.wrot += (this.air ? this.vel * .8 : this.v) * dt / .255; this.comboT = Math.max(0, this.comboT - dt / 7); if (!this.comboT) this.combo = 1; st.kmh = Math.max(st.kmh, Math.round(this.vel * 3.6)); if (this.vel > 11) this.pts += this.vel * dt * .8;
    if (this.x >= this.d.L && !this.air || this.x > this.d.L + 14) { st.terminou = true; st.tempo = this.tt; const b = Math.round(clamp((this.d.L / 10.5 - this.tt) * 60, 0, 2500)); this.ponto('CHEGADA!', 'otimo', 500 + b, false); this.acaba(0); this.torcida = 1; this.avisa('fanfarra'); }
    else if (this.tt > 170) { st.tempo = this.tt; this.acaba(1); }
  }
  acaba(t) { if (this.air) this.v = this.vel; this.pts = Math.round(this.pts); this.modo = 'fim'; this.fimT = t; this.air = false; this.ar = null; this.pronta = false; this.pedalando = false; this.lado = 0; this.derrapa = 0; }
  // próxima ponta de rampa no caminho: distância em segundos
  ponta() { let r = 9; for (const s of this.m.saltos) { if (s.tipo === 'rolos') continue; const q = s.x + s.lr - this.x; if (q < 0 || q > 40) continue; const c = s.l >= 0 ? this.m.tz(s.l, s.x + s.lr) : s.z; if (Math.abs(this.z - c) < s.meia + 2) r = Math.min(r, q / Math.max(3, this.v)); } return r; }
  hud() {
    const A = this.ar; let dica = ''; if (this.modo === 'rola') { const p = this.air ? 9 : this.ponta(); if (this.pronta && p < .2) dica = 'SOLTE!'; else if (!this.air && !this.pronta && p > .25 && p < 1.15) dica = 'SEGURE SALTO'; else if (!this.air && this.v < 6.5 && !this.inp.a) dica = 'PEDALE!'; else if (A && A.pose && A.falta < .45) dica = 'SOLTE!'; }
    return { pts: Math.round(this.pts), combo: this.combo, comboT: this.comboT, v: this.vel / 19, kmh: this.vel * 3.6, prog: clamp(this.x / this.d.L, 0, 1), pump: this.modo === 'rola' && !this.air && this.v < 8, ar: !!(this.air && A && A.total > .6), giro: A ? Math.abs(A.flip) > Math.abs(A.spin) ? resto(A.flip) : resto(A.spin) : 0, perigo: 0, modo: this.modo, dica };
  }
}
