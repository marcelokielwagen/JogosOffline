// VÔLEI 6x6 de quadra: regras, rodízio, contatos e inteligência dos dois times. Aqui não há desenho (fica em volei-cena.js).
// Quadra: x ao longo (time 0 em x<0, time 1 em x>0), z na largura (+z = perto da câmera), y altura. Rede em x=0.
// "Local" = visto por cada time: lx negativo é a própria quadra, lz positivo é a direita de quem olha para a rede.
// Dois modos com as mesmas regras: '3d' (a quadra toda, corre para os lados também) e '2d' (vista de lado, à moda Hyper V-Ball: o jogador só vai para frente e para trás;
// a profundidade é achatada por ZK e se resolve sozinha). No 2D a pessoa controla um defensor fixo (this.meu) e o bloqueio é só o tempo do salto.
// Posições do rodízio (0 a 5): 0 = posição 1 (saque, fundo direita), 1 = pos 2 (rede direita), 2 = pos 3 (rede meio), 3 = pos 4 (rede esquerda), 4 = pos 5 (fundo esquerda), 5 = pos 6 (fundo meio).
const { abs, min, max, hypot, random, sin, sign, PI, sqrt } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, G = 9.8, rnd = (a, b) => a + random() * (b - a);
export const REDE = 2.43, RAIO = .125, SOLO = .82;                // SOLO = duração de um salto
const GOLPE = .085, ANTES = .10;                                                  // o momento perfeito do botão é um tiquinho antes do contato

export const VDIF = {
  //        velocidade rival | recepção | defesa | mira | bloqueio | erro de ataque | janela do botão | câmera lenta na defesa | ajuda de corrida
  facil:   { vel: 4.7, rec: .88, def: .40, mira: .25, blq: .25, erro: .15, duro: .45, jan: 1.45, lento: .50, ajuda: 1,   hyper: .5, sozinho: .50 },
  normal:  { vel: 5.5, rec: .95, def: .62, mira: .6, blq: .48, erro: .08, duro: .72, jan: 1.0,  lento: .62, ajuda: .9,  hyper: .75, sozinho: .34 },
  dificil: { vel: 6.1, rec: .97, def: .72, mira: .85, blq: .60, erro: .05, duro: .82, jan: .8,   lento: .78, ajuda: .75, hyper: .75, sozinho: .12 },
};
export const TEMAS = [
  { nome: 'ITÁLIA', piso: '#2f7fd6', camisa: '#1f6fe0', detalhe: '#ffffff', short: '#12306e', cor: '#1f6fe0' },
  { nome: 'JAPÃO', piso: '#19a78b', camisa: '#e5322d', detalhe: '#ffffff', short: '#23262f', cor: '#e5322d' },
  { nome: 'POLÔNIA', piso: '#f0683c', camisa: '#ffffff', detalhe: '#d81e3a', short: '#d81e3a', cor: '#d81e3a' },
];
export const PONTOS_SET = 5, TETO_SET = 7;
const DEFESA = [[-5.9, 3.0], [-1.0, 3.0], [-1.0, 0], [-1.0, -3.0], [-5.9, -3.0], [-7.6, 0]];
const RECEBE = [[-6.4, 2.9], [-3.4, 3.2], [-2.7, .4], [-3.4, -3.2], [-6.4, -2.9], [-7.0, 0]];
const ATACA = { 1: [-.62, 3.15], 2: [-.62, .1], 3: [-.62, -3.15], 5: [-3.15, 0], 0: [-3.15, 2.2], 4: [-3.15, -2.2] };
// 2D: os seis em fila, sem um tapar o outro
const DEFESA2 = [[-4.5, 2.6], [-1.0, 3.0], [-2.0, 0], [-3.1, -3.0], [-8.1, -2.8], [-6.3, 1.0]];
const RECEBE2 = [[-4.7, 2.6], [-2.8, 3.0], [-1.5, .4], [-3.7, -3.0], [-8.2, -2.8], [-6.3, 1.0]];
const REDEPOS = [1, 2, 3], ZK = .42, VAI = 5.9;                                // VAI = velocidade de quem está sob controle no 2D
const CORRE = { facil: .75, normal: .35, dificil: 0 };                        // 2D sem tocar no direcional: quanto o jogador anda sozinho até a bola
const SOLTO = { facil: 1, normal: .8, dificil: .55 };                         // 3D, idem

export class Volei {
  constructor() { this.inp = { x: 0, y: 0, grab: false }; this.on = { evento() {}, fim() {} }; this.ouve = {}; this.fase = 'parado'; this.comecar('normal', 0); this.fase = 'parado'; }
  avisa(q, ...a) { if (this.ouve[q]) this.ouve[q](...a); }
  get d2() { return this.modo === '2d'; } get DF() { return this.d2 ? DEFESA2 : DEFESA; }
  // quem a pessoa faz saltar no bloqueio
  get muro() { return this.d2 ? (this.blq || [])[0] || null : this.ativo; }
  comecar(dif, nivel, modo) {
    this.modo = modo || this.modo || '3d'; this.blq = [];
    this.dif = dif; this.nivel = nivel; const d = this.D = { ...VDIF[dif] }, n = nivel; d.vel += n * .25; d.rec = min(.985, d.rec + n * .02); d.duro *= 1 + n * .12; d.def = min(.84, d.def + n * .05); d.mira = min(1, d.mira + n * .12); d.blq = min(.75, d.blq + n * .06); d.erro *= 1 - n * .2;
    this.tema = TEMAS[nivel % 3]; this.pl = [0, 1].flatMap(t => [0, 1, 2, 3, 4, 5].map(i => ({ t, i, pos: i, x: 0, z: 0, tx: 0, tz: 0, vx: 0, vz: 0, y: 0, salto: null, gesto: 0, fila: null, preso: 0, levantador: i === 1 })));
    this.sc = [0, 0]; this.sets = [0, 0]; this.setN = 1; this.hyper = [0, 0]; this.saca = 0; this.T = 0; this.est = { aces: 0, cortadas: 0, bloqueios: 0, hypers: 0, rali: 0, maior: 0 }; this.avisa('inicio'); this.novoSaque();
  }
  parar() { this.fase = 'parado'; this.voo = null; }
  time(t) { return this.pl.filter(p => p.t === t); } em(t, pos) { return this.pl.find(p => p.t === t && p.pos === pos); }
  mundo(t, lx, lz) { const s = t ? -1 : 1; return [lx * s, lz * s * (this.d2 ? ZK : 1)]; }
  vai(p, lx, lz) { [p.tx, p.tz] = this.mundo(p.t, lx, lz); }
  faz(p, ...fila) { p.fila = fila; p.gesto++; p.preso = fila.reduce((s, f) => s + f[2], 0); }
  pula(p, h = .80, vx = 0) { if (p.salto) return; p.salto = { t: 0, h, vx }; this.avisa('pulo', p); }
  forma(t, F) { for (const p of this.time(t)) this.vai(p, ...F[p.pos]); }

  // ---------- saque ----------
  novoSaque() {
    this.fase = 'saque'; this.ft = 0; this.voo = null; this.n = 0; this.ralis = 0; this.perfeitos = 0; this.barra = 0; this.bt = 0; this.ativo = null; this.ap = {}; this.lento = 1; this.escolha = null; this.soltou = false; const s = this.saca; this.forma(s, this.DF); this.forma(1 - s, this.d2 ? RECEBE2 : RECEBE);
    const L = this.time(1 - s).find(p => p.levantador); this.vai(L, REDEPOS.includes(L.pos) ? -1.2 : -4.2, REDEPOS.includes(L.pos) ? ATACA[L.pos][1] * .7 : this.DF[L.pos][1]); const q = this.sacador = this.em(s, 0); this.vai(q, -9.75, 2.3);
    for (const p of this.pl) { p.salto = null; p.y = 0; p.preso = 0; if (this.T < .1) { p.x = p.tx; p.z = p.tz; } } if (s === 0) this.ativo = q; this.meu = [5, 4, 0].map(k => this.em(0, k)).find(p => !p.levantador && p !== q); if (this.d2 && s) this.ativo = this.meu; this.bola = this.bolaParada(); this.avisa('saque', s);
  }
  get noLugar() { const p = this.sacador; return p && hypot(p.x - p.tx, p.z - p.tz) < .25; }
  bolaParada() { const p = this.sacador, s = p.t ? -1 : 1; return { x: p.x + s * .34, y: 1.12, z: p.z + s * .18 }; }
  saque(q, mx, mz) { // q = qualidade 0..1 ; mx,mz = mira -1..1
    const p = this.sacador, s = p.t ? -1 : 1; this.soltou = true; const fora = q < 0; q = abs(q); this.faz(p, ['armaCortada', .16, .34], ['cortadaAlto', .08, .10], ['cortada', .10, .30], ['pronto', .25, .1]); this.saqueEm = { t: .42, q, fora, mx, mz }; this.avisa('lancou', p); this.ft = 0; p.preso = .9; s;
  }
  bate() { const { q, fora, mx, mz } = this.saqueEm, p = this.sacador, s = p.t ? -1 : 1, a = this.ativo; this.saqueEm = null; this.fase = 'rali'; this.ativo = null; const e = (1 - q) * .9, alvo = { x: s * clamp(6.3 + mx * 2 + (fora ? 3.6 : rnd(-e, e)), 2.5, 10.6), y: RAIO, z: clamp(mz * 3.4 + rnd(-e, e), -4.2, 4.2) }; this.bola = { x: p.x + s * .3, y: 2.55, z: p.z }; this.voa('saque', alvo, 1.42 - .40 * q, { forca: .18 + .42 * q, autor: p, lado: 1 - p.t }); this.avisa('bateuSaque', p, q); a; }

  // ---------- voo da bola ----------
  // sempre uma parábola que chega em "alvo" no tempo T; se for raspar na rede, sobe um pouco
  voa(tipo, alvo, T, o = {}) {
    if (this.d2) { alvo = { ...alvo }; if (abs(alvo.z) > 4.5 && tipo !== 'solta') alvo.x = sign(alvo.x) * rnd(9.7, 10.7); alvo.z = clamp(alvo.z, -4.2, 4.2); if (tipo !== 'leva' && !o.rede) alvo.z *= ZK; }
    const b = this.bola, v = { tipo, p0: { ...b }, alvo: { ...alvo }, T, t: 0, forca: 0, ...o }; for (let k = 0; k < 30; k++) { v.vx = (alvo.x - b.x) / v.T; v.vz = (alvo.z - b.z) / v.T; v.vy = (alvo.y - b.y) / v.T + .5 * G * v.T; if (b.x * alvo.x >= 0 || o.rede) break; const tn = -b.x / v.vx, y = b.y + v.vy * tn - .5 * G * tn * tn; v.tn = tn; v.yn = y; v.zn = b.z + v.vz * tn; if (y > REDE + .17) break; v.T *= 1.045; }
    // bola que vem baixa: o contato é na altura dos braços (T), o chão fica para depois (Tf)
    if (v.lado != null && alvo.y <= RAIO + .01 && b.y > 1) { v.Tf = v.T; v.T = (v.vy + sqrt(v.vy * v.vy + 2 * G * (b.y - .74))) / G; } v.cont = this.lugar(v, v.T); v.passou = false; this.voo = v; this.ap = {}; this.planeja(); return v;
  }
  lugar(v, t) { return { x: v.p0.x + v.vx * t, y: v.p0.y + v.vy * t - .5 * G * t * t, z: v.p0.z + v.vz * t }; }
  fora(a) { return abs(a.x) > 9 + RAIO || abs(a.z) > 4.5 + RAIO; }
  chega(p, x, z) { return hypot(p.x - x, (p.z - z) * (this.d2 ? .35 : 1)); }

  // decide quem vai na bola e para onde os doze correm
  planeja() {
    const v = this.voo, t = v.lado, s = t ? -1 : 1, meu = this.time(t), a = v.cont; this.dono = null; this.ativo = null; this.lento = 1; if (t == null) return;
    if (v.tipo === 'leva') { // 3º toque: atacante já escolhido
      const p = this.dono = v.para; this.padrao = clamp(a.z * .3 + (random() < .5 ? -1.6 : 1.6), -3.6, 3.6); p.tx = a.x - s * 1.7; p.tz = a.z; p.ataque = { salta: false }; for (const q of meu) if (q !== p) { const l = q.pos, longe = this.DF[l]; this.vai(q, lerp(longe[0], -2.6, .45), lerp(longe[1], a.z * s, .5)); } // cobertura do ataque
      this.marcaBloqueio(1 - t, a, p);
    } else if (v.tipo === 'passe') { // 2º toque: levantador
      let p = meu.find(q => q.levantador); if (p === v.autor || this.chega(p, a.x, a.z) / 5.2 > v.T + .15) p = meu.filter(q => q !== v.autor).sort((x, y) => this.chega(x, a.x, a.z) - this.chega(y, a.x, a.z))[0]; this.dono = p; p.tx = a.x - s * .26; p.tz = a.z + s * .15;
      for (const q of meu) if (q !== p) { const l = q.pos; if (REDEPOS.includes(l)) this.vai(q, -3.5, ATACA[l][1] * 1.02); else this.vai(q, l === 5 ? -5.2 : -5.8, this.DF[l][1] * .85); } this.forma(1 - t, this.DF);
    } else { // bola vindo da outra quadra (ou desviada): escolhe quem recebe
      const c = this.corpo(a, t), ap = v.tipo === 'saque' ? meu.filter(q => !q.levantador) : meu; let m = null, mk = 1e9; for (const p of ap) { const d = this.chega(p, c.x, c.z), k = d + (p.levantador ? .9 : 0) + (p.preso > v.T ? 3 : 0) + (p.salto ? 1.6 : 0); if (k < mk) { mk = k; m = p; } } if (this.d2 && t === 0) m = this.meu; this.dono = m;
      if (this.bolaFora = this.fora(v.alvo)) { const longe = max(abs(v.alvo.x) - 9, abs(v.alvo.z) - 4.5); if (v.tipo === 'bloq' || (longe < .35 && random() < .5)) this.bolaFora = false; }
      for (const q of meu) { if (q === m) { q.tx = c.x; q.tz = c.z; } else if (v.tipo !== 'saque') { const l = q.pos, b = this.DF[l]; this.vai(q, b[0], b[1]); if (q.levantador) this.vai(q, -1.6, .9); } }
      if (v.tipo !== 'bloq') this.forma(1 - t, this.DF); if (t === 0 && (v.tipo === 'ataque')) this.lento = v.hyper ? this.D.lento * .85 : this.D.lento;
    }
    if (t === 0) this.ativo = this.dono; else if (this.d2) this.ativo = this.meu; else if (v.tipo === 'leva') this.ativo = this.blq[0] || null;
    this.avisa('voo', v);
  }
  corpo(a, t) { const s = t ? -1 : 1; return { x: a.x - s * .42, z: a.z }; }                  // onde o corpo fica para a bola cair nos braços
  altura(v) { return v.tipo === 'passe' ? 2.28 : v.tipo === 'leva' ? 3.06 : .88; }

  // bloqueio: quem está na rede corre para a frente do atacante; simples, duplo ou triplo
  marcaBloqueio(t, a, at) {
    const R = this.time(t).filter(p => REDEPOS.includes(p.pos)).sort((x, y) => abs(x.z - a.z) - abs(y.z - a.z)), s = t ? -1 : 1, fundo = abs(a.x) > 2, le = t ? this.D.blq : .72, quer = fundo || this.voo.rapida ? 1 : 1 + (random() < .35 + le * .7) + (random() < (abs(a.z) < 1 ? .30 : .12) + (this.hyper[1 - t] >= 1 ? .35 : 0)); this.blq = []; const lado = [0, a.z > 0 ? -.62 : .62, a.z > 0 ? -1.2 : 1.2]; if (abs(a.z) < 1) lado[2] = -lado[1];
    R.forEach((p, k) => { if (k < quer) { p.tx = -s * .42; p.tz = clamp(a.z + lado[k], -4.2, 4.2); p.bloq = { k, q: t ? clamp(this.D.blq + rnd(-.3, .4), .1, 1) : .55, foi: false, atraso: t ? (this.voo.rapida ? -.12 : 0) + rnd(-.06, .10) * (1.2 - this.D.blq) : rnd(-.03, .05) }; this.blq.push(p); } else { p.tx = -s * 2.9; p.tz = a.z * .4; } });
    const D = this.time(t).filter(p => !REDEPOS.includes(p.pos)); for (const p of D) { const b = this.DF[p.pos], [x, z] = this.mundo(t, b[0], b[1]); p.tx = x * (p.pos === 5 ? 1 : .98); p.tz = z * .95 - a.z * .10; } at;
  }

  // ---------- botões ----------
  aperta(k) {
    if (this.fase === 'saque' && this.saca === 0 && !this.soltou && k === 'A' && this.bt > .1) { const b = this.barra, certo = .80, e = abs(b - certo); this.saque(b > .94 ? -(.9) : clamp(1 - max(0, e - .05) * 1.7, .25, 1), clamp(this.inp.x, -1, 1), -clamp(this.inp.y, -1, 1)); this.qSaque = b > .94 ? 'FORTE DEMAIS' : e < .07 ? 'SAQUE PERFEITO' : ''; return; }
    if (this.fase !== 'rali' || !this.voo) return; const v = this.voo, falta = v.T - v.t;
    if (k === 'A') { if (v.lado === 0) { this.ap.A = falta; this.ap.n = (this.ap.n || 0) + 1; } else if (v.tipo === 'leva' && this.muro) this.saltaBloqueio(); }
    else { if (v.lado === 1 && v.tipo === 'leva' && this.muro) this.saltaBloqueio(); else if (v.lado === 0 && v.tipo === 'leva' && this.dono && !this.dono.salto && falta < .85) { this.dono.ataque.q = clamp(1 - max(0, abs(falta - SOLO / 2) - .06) / (.26 * this.D.jan), 0, 1); this.pula(this.dono, .80 + .10 * this.dono.ataque.q); this.faz(this.dono, ['armaCortada', .15, .6]); if (this.dono.ataque.q > .7) this.nota('SALTO PERFEITO', 1); } }
  }
  saltaBloqueio() { const p = this.muro, v = this.voo; if (!p || p.salto || !p.bloq) return; const ideal = SOLO / 2 - .05, e = abs((v.T - v.t) - ideal); p.bloq.foi = true; p.bloq.q = clamp(1.05 - max(0, e - .07) / (.28 * this.D.jan), .05, 1); this.faz(p, ['bloqueio', .14, .62], ['pronto', .2, .1]); this.pula(p, .62); }
  // qualidade do contato pelo tempo do botão (0 = não apertou)
  tempo() { const a = this.ap.A; if (a == null) return 0; const e = abs(a - ANTES), j = .30 * this.D.jan; if (a > ANTES + j) return .12; return clamp(1.12 - e / j, .15, 1) * (this.ap.n > 2 ? .6 : 1); }
  get janela() { const v = this.voo; if (!v || v.lado !== 0 || this.fase !== 'rali') return false; const f = v.T - v.t; return abs(f - ANTES) < .11 * this.D.jan; }
  nota(txt, q) { this.on.evento(txt, q >= .8 ? 'otimo' : q >= .4 ? 'bom' : 'ruim'); }
  ganha(t, v) { const a = this.hyper[t]; this.hyper[t] = min(1, a + .62 * v * (t ? this.D.hyper : 1)); if (a < 1 && this.hyper[t] >= 1 && this.fase !== 'parado') this.avisa('cheio', t); }

  // ---------- simulação ----------
  passo(dt) { let r = min(dt, .05); while (r > 1e-6) { const d = min(r, 1 / 120); this.sub(d * (this.fase === 'rali' ? this.lento : 1)); r -= d; } }
  sub(dt) {
    if (this.fase === 'parado' || this.fase === 'acabou') { this.move(dt); return; } this.T += dt; this.ft += dt;
    if (this.fase === 'saque') { this.move(dt); this.bola = this.bolaParada(); if (this.saqueEm) { const q = this.saqueEm; q.t -= dt; const k = 1 - q.t / .42; this.bola.y = lerp(1.2, 2.55, sin(k * PI / 2)); if (q.t <= 0) this.bate(); } else if (this.saca === 0) { if (this.noLugar) { this.bt += dt; const k = this.bt / 1.2 % 2; this.barra = k < 1 ? k : 2 - k; } if (this.bt > 9) this.saque(.45, 0, 0); } else if (this.noLugar && (this.bt += dt) > .7 && this.ft > 1.6 && !this.soltou) { const e = random() < this.D.erro * .55; this.saque(e ? -1 : rnd(.35, .55) + this.D.mira * .4, rnd(-.6, .7), rnd(-1, 1)); } return; }
    if (this.fase === 'ponto') { this.move(dt); this.quica(dt); if (this.ft > 2.5) this.proximo(); return; }
    this.move(dt); const v = this.voo; v.t += dt; this.bola = this.lugar(v, min(v.t, v.T)); this.saltos(v);
    if (v.tn && !v.passou && v.t >= v.tn) { v.passou = true; if (v.tipo === 'ataque' && this.noBloqueio(v)) return; } if (v.rede && v.t >= v.T) return this.naRede(v);
    const y = v.lado == null ? RAIO : v.tipo === 'passe' || v.tipo === 'leva' ? 0 : 0; y; if (v.t >= v.T) this.contato(v);
  }
  move(dt) {
    const h = this.ativo, I = this.inp; for (const p of this.pl) {
      if (p.preso > 0) p.preso -= dt; const s = p.t ? -1 : 1; if (p.salto) { const j = p.salto; j.t += dt; const k = j.t / SOLO; if (k >= 1) { p.salto = null; p.y = 0; this.avisa('pousou', p); } else { p.y = 4 * j.h * k * (1 - k); p.x += j.vx * dt; p.x = s < 0 ? max(.28, p.x) : min(-.28, p.x); } continue; }
      if (p.mergulho) { p.mergulho.t += dt; const k = clamp(p.mergulho.t / .28, 0, 1); p.x = lerp(p.mergulho.x0, p.mergulho.x, k); p.z = lerp(p.mergulho.z0, p.mergulho.z, k); if (p.mergulho.t > .9) p.mergulho = null; continue; }
      let dx = p.tx - p.x, dz = p.tz - p.z, d = hypot(dx, dz), vel = p.t ? this.D.vel : 5.6; const mao = p === h && p.t === 0 && this.fase === 'rali' && hypot(I.x, I.y) > .25, perto2 = this.d2 && p === h && p.t === 0 && this.fase === 'rali' && p === this.meu && this.voo && !(this.voo.lado === 0 && (this.voo.tipo === 'passe' || this.voo.tipo === 'leva')), livre = !this.d2 && mao && this.voo && this.voo.lado === 0 && this.voo.tipo !== 'passe' && this.voo.tipo !== 'leva', bl = !this.d2 && mao && p.bloq && this.voo && this.voo.lado === 1;
      if (p.preso > .15 && this.fase === 'rali') vel *= .15; if (p === h && p.t === 0 && this.fase === 'rali' && !perto2) vel *= this.D.ajuda * (this.voo && this.voo.lado === 0 && this.voo.tipo !== 'passe' && this.voo.tipo !== 'leva' && !mao ? SOLTO[this.dif] : 1); if (this.fase === 'saque' || this.fase === 'ponto') vel = this.fase === 'saque' ? (p === this.sacador ? 6.5 : 4.6) : p.abraco > 0 ? (p.abraco -= dt, 4.8) : 1.2;
      if (p === this.dono && this.voo && this.voo.tipo === 'leva') vel = p.ataque && !p.salto ? (this.voo.T - this.voo.t > .95 ? 3.4 : 5.2) : vel;
      let vx = 0, vz = 0; if (d > .03) { const q = min(vel, d / max(dt, .016)), e = min(1, d / .5) * .7 + .3; vx = dx / d * min(q, vel * e); vz = dz / d * min(q, vel * e); } if (livre) { const m = 1.0, b = this.D.ajuda * .40; vx = vx * b + I.x * 5.4 * m; vz = vz * b - I.y * 5.4 * m; const l = hypot(vx, vz); if (l > 6) { vx *= 6 / l; vz *= 6 / l; } } if (bl) vz = -I.y * 4.2;
      if (perto2) { // 2D: o direcional leva para frente e para trás; a profundidade se ajusta sozinha
        const vem = this.voo.lado === 0; vz = clamp(dz * 9, -6, 6); if (abs(I.x) > .2) { vx = clamp(I.x * 1.25, -1, 1) * VAI; if (vem && this.dif !== 'dificil' && sign(vx) === sign(dx) && abs(dx) < .40) vx *= .25 + abs(dx); } else vx = vem ? clamp(dx * 7, -1, 1) * 5.4 * (abs(dx) < .45 && this.dif !== 'dificil' ? .8 : CORRE[this.dif]) : 0;
      }
      p.vx = lerp(p.vx, vx, min(1, dt * 14)); p.vz = lerp(p.vz, vz, min(1, dt * 14)); p.x += p.vx * dt; p.z += p.vz * dt; const R = p.t ? [.3, 12] : [-12, -.3]; p.x = clamp(p.x, ...R); p.z = clamp(p.z, -7, 7);
    }
  }
  saltos(v) { // atacante e bloqueadores saem do chão na hora certa
    const f = v.T - v.t; if (v.tipo !== 'leva') return; const p = this.dono, s = p.t ? -1 : 1; if (f < SOLO / 2 + .30 && !p.ataque.arma) { p.ataque.arma = true; this.faz(p, ['impulso', .12, .25]); p.preso = 0; }
    if (!p.salto && !p.ataque.salta && f <= SOLO / 2 - (p.t === 0 && this.dif !== 'facil' ? .02 : 0)) { p.ataque.salta = true; const ax = v.alvo.x - s * .17; this.pula(p, .80, (ax - p.x) / (SOLO / 2) * .95); p.vz = 0; p.z = lerp(p.z, v.alvo.z, .5); this.faz(p, ['armaCortada', .15, .6]); } if (p.salto && !p.ataque.mira) { p.ataque.mira = true; p.ataque.dz = (v.alvo.z - s * .22 - p.z) / max(.05, f); if (!p.salto.vx) p.salto.vx = (v.alvo.x - s * .17 - p.x) / max(.05, f); } if (p.salto && f > 0) p.z += p.ataque.dz / 120 * this.lento;
    if (!p.ataque.bateu && f <= GOLPE) { p.ataque.bateu = true; this.faz(p, ['cortadaAlto', .08, .10], ['cortada', .10, .36], ['pronto', .25, .05]); }
    for (const b of this.blq) if (!b.salto && !b.bloq.foi && f <= SOLO / 2 - .05 + b.bloq.atraso) { if (b.t === 0 && b === this.muro) { if (this.dif !== 'facil') continue; b.bloq.q = .4; } b.bloq.foi = true; if (abs(b.z - b.tz) < 1.3) { this.faz(b, ['bloqueio', .14, .62], ['pronto', .2, .1]); this.pula(b, .60); } }
  }

  // ---------- contatos ----------
  contato(v) {
    const p = this.dono, a = v.cont, t = v.lado; if (t == null || !p) return this.chao(v); const hum = t === 0, q0 = hum ? this.tempo() : 0;
    if (v.tipo === 'leva') return this.ataca(p, v, q0); if (v.tipo === 'passe') return this.levanta(p, v, q0);
    if (this.bolaFora && !(hum && q0 > .2)) return this.descer(v); const c = this.corpo(a, t), d = this.chega(p, c.x, c.z); let q, alcance = .85;
    if (hum) { alcance += .35 * (this.D.jan - .6); if (d > alcance) { const quer = this.ap.A != null || random() < this.D.sozinho * .6; if (!quer || d > 2.5) return this.socorro(v, c) || this.descer(v); this.mergulha(p, c); q = max(.22, q0 * .72) * (d > 2 ? .7 : 1); } else q = q0 || (random() < this.D.sozinho + (v.tipo === 'ataque' ? -.12 : .33) + (this.d2 && d < .45 ? .30 : 0) ? .34 : 0); if (!q) return this.descer(v, p); const f = v.forca; if (v.hyper) { if (q < .72) return this.espirra(p, v); q *= .7; } else if (random() < (f - .22) * this.D.duro * (1.12 - q)) return this.espirra(p, v); q *= 1 - f * .22; }
    else { const base = v.matou ? .42 : v.tipo === 'ataque' ? this.D.def + .30 * (1 - v.forca) - .13 * max(0, d - .3) : this.D.rec - v.forca * .10; if (d > 2.3) return this.descer(v); if (d > alcance) this.mergulha(p, c); if (random() > (v.hyper ? .10 : base - (d > alcance ? .16 : 0))) return d < 1.4 ? this.espirra(p, v) : this.descer(v); q = clamp(rnd(.45, 1) * (d > alcance ? .65 : 1) - v.forca * .12, .2, 1); }
    // recepção ou defesa boa: bola sobe para o levantador
    this.bola = { x: a.x, y: .74, z: a.z }; if (!p.mergulho) this.faz(p, ['mancheteSobe', .06, .30], ['pronto', .3, .05]); const s = t ? -1 : 1, e = (1 - q) * 2.6; this.n = 1; this.ralis++; if (hum) { this.perfeitos = q0 >= .93 ? 1 : 0; this.nota((v.tipo === 'ataque' ? 'DEFESA ' : 'RECEPÇÃO ') + (q0 >= .8 ? 'PERFEITA' : q >= .5 ? 'BOA' : 'DIFÍCIL'), q0); } this.ganha(t, (q >= .75 ? .16 : .07) + (v.tipo === 'ataque' ? .07 : 0)); this.avisa('manchete', p, q);
    this.voa('passe', { x: clamp(-s * 1.0 + rnd(-e, e) * .7 - s * e * .35, s > 0 ? -6 : .5, s > 0 ? -.5 : 6), y: 2.02, z: clamp(s * .9 + rnd(-e, e), -4.3, 4.3) }, 1.28 + (1 - q) * .25, { lado: t, autor: p, q });
  }
  // 2D: bola longe do jogador controlado, mas em cima de um companheiro: ele tenta salvar
  socorro(v, c) {
    if (!this.d2 || v.hyper || v.lado !== 0) return false; const m = this.time(0).filter(q => q !== this.meu && !q.salto && q.preso <= 0).sort((x, y) => this.chega(x, c.x, c.z) - this.chega(y, c.x, c.z))[0]; if (!m || this.chega(m, c.x, c.z) > 1.15 || random() > this.D.sozinho + .30 - v.forca * .25) return false;
    this.dono = m; this.bola = { x: v.cont.x, y: .74, z: v.cont.z }; this.mergulha(m, c); this.n = 1; this.ralis++; this.perfeitos = 0; this.nota('SALVOU!', .5); this.avisa('manchete', m, .4); this.voa('passe', { x: rnd(-3.2, -1.2), y: 2.02, z: rnd(-1.5, 1.5) }, 1.5, { lado: 0, autor: m, q: .4 }); return true;
  }
  mergulha(p, c) { p.mergulho = { t: .12, x0: p.x, z0: p.z, x: lerp(p.x, c.x, .82), z: lerp(p.z, c.z, .82) }; this.faz(p, ['mergulho', .10, .62], ['impulso', .25, .2], ['pronto', .2, .05]); this.avisa('mergulho', p); }
  levanta(p, v, q0) {
    const t = p.t, s = t ? -1 : 1, hum = t === 0, a = v.alvo, d = this.chega(p, a.x - s * .26, a.z + s * .15), meu = this.time(t); let q = hum ? (q0 || .48) : clamp(rnd(.5, 1), 0, 1); if (d > .9) q *= .6; this.bola = { x: a.x, y: 2.02, z: a.z }; this.n = 2;
    const rap = this.d2 && hum && this.inp.x > .4 && q >= .4; const op = meu.filter(x => x !== p && x.pos in ATACA && (REDEPOS.includes(x.pos) || x.pos === 5)), I = this.inp; let alvo; if (this.d2) { if (hum) alvo = I.x < -.4 ? op.find(x => x.pos === 5) : rap ? op.find(x => x.pos === 2) || op.find(x => x.pos !== 5) : null; } else if (hum && (abs(I.y) > .3 || I.x < -.45)) { if (I.x < -.45 && abs(I.y) < .5) alvo = op.find(x => x.pos === 5); else { const quer = -sign(I.y) * 3; alvo = op.filter(x => x.pos !== 5).sort((x, y) => abs(ATACA[x.pos][1] - quer) - abs(ATACA[y.pos][1] - quer))[0]; } }
    if (!alvo) { const B = this.time(1 - t).filter(x => REDEPOS.includes(x.pos)); const nota = x => { const z = ATACA[x.pos][1] * s; return min(...B.map(b => abs(b.z - z))) * .5 + random() * 1.6 - (x.pos === 5 ? .5 : 0) - (x.pos === 2 && v.q < .55 ? 2 : 0) - (x === v.autor && x.pos !== 5 ? .3 : 0); }; alvo = op.sort((x, y) => nota(y) - nota(x))[0] || op[0]; } if (!alvo) alvo = meu.find(x => x !== p && x.pos !== 0);
    const m = ATACA[alvo.pos], e = (1 - q) * .55, [x, z] = this.mundo(t, m[0] - rnd(0, e) * .7, clamp(m[1] + rnd(-e, e), -4, 4)); this.faz(p, ['toqueSobe', .06, .34], ['pronto', .3, .05]); if (hum) { if (q0 >= .93) this.perfeitos++; this.nota((rap ? 'BOLA RÁPIDA ' : 'LEVANTAMENTO ') + (q0 >= .8 ? rap ? 'PERFEITA' : 'PERFEITO' : rap ? '' : q >= .5 ? 'BOM' : 'TORTO'), q0); } this.ganha(t, q >= .8 ? .13 : .05); this.avisa('levantou', p, q, alvo);
    this.voa('leva', { x, y: 3.06, z }, rap ? .92 : (alvo.pos === 2 ? 1.12 : 1.32) + (1 - q) * .1, { lado: t, autor: p, para: alvo, q, rapida: rap });
  }
  ataca(p, v, q0) {
    const t = p.t, s = t ? -1 : 1, hum = t === 0, D = this.D, a = v.alvo; this.bola = { x: a.x, y: a.y, z: a.z }; this.n = 3; let q = hum ? q0 : clamp(rnd(.45, .85) + D.mira * .25, 0, 1), al, largada = false; const R = this.time(1 - t), fundo = abs(a.x) > 2; if (d3(p, a) > 1.5) q *= .5;
    if (hum && !q0) { if (random() > D.sozinho) { this.nota('SEM TEMPO!', 0); return this.livre(p); } q = .3; }
    const sq = p.ataque.q || 0; if (hum) { q = min(1, q + sq * .08); al = this.mira(); largada = !!al.largada; const e = (1 - q) * 1.5; al.x += rnd(-e, e * .8); al.z += rnd(-e, e) * .8; al.z = clamp(al.z, -5.2, 5.2); if (q >= .5) { al.x = min(al.x, 8.75); al.z = clamp(al.z, -4.3, 4.3); } }
    else { // rival mira onde tem menos gente
      let mk = -1e9; for (let k = 0; k < 4 + D.mira * 10; k++) { const c = { x: rnd(3.4, 8.5), z: rnd(-4.1, 4.1) }, wx = s * c.x; let n = this.d2 ? min(abs(this.meu.x - wx), 1 + 2.2 * D.mira) + random() * (1.4 - D.mira) : min(...R.map(r => hypot(r.x - wx, r.z - c.z))); const zn = a.z + (c.z - a.z) * abs(a.x) / (c.x + abs(a.x)); for (const b of this.blq) if (!this.d2 && abs(b.z - zn) < .5) n -= 1.1 * D.mira; if (n > mk) { mk = n; al = c; } } largada = random() < .07 + D.mira * .05; if (largada) al = { x: rnd(1.8, 2.8), z: clamp(a.z + rnd(-1.5, 1.5), -4, 4) }; else if (random() < D.erro) al = random() < .5 ? { x: rnd(9.4, 10.4), z: al.z } : { x: al.x, z: sign(al.z) * rnd(4.9, 5.6) };
    }
    const combo = hum && this.perfeitos >= 2 && q0 >= .93 && sq > .8, hyper = !largada && !al.cima && q >= .45 && (this.hyper[t] >= 1 || combo); if (hyper) { if (this.hyper[t] >= 1) this.hyper[t] = 0; q = 1; } const cima = !hyper && !!al.cima, crava = !!al.crava, forca = largada ? .12 : hyper ? 1 : cima ? .26 : (fundo ? .42 : .50) + .40 * q + (crava ? .07 : 0);
    if (hum) { this.est.cortadas++; if (hyper) this.est.hypers++; else this.nota(largada ? 'LARGADINHA' : cima ? 'POR CIMA DO BLOQUEIO' : q0 >= .8 ? 'CORTADA PERFEITA' : q >= .5 ? 'CORTADA' : 'CORTADA FRACA', q0); if (q < .25 && random() < .4) { this.voa('ataque', { x: -s * .12, y: REDE - .35, z: a.z }, .16, { rede: true, lado: null, autor: p, forca }); this.avisa('cortou', p, this.voo); return; } }
    const alvo = { x: s * al.x, y: RAIO, z: al.z }, dist = hypot(alvo.x - a.x, alvo.z - a.z); const vel = hyper ? 17 : 8.5 + 6.5 * forca; this.perfeitos = 0; this.voa('ataque', alvo, largada ? .95 : cima ? 1.08 : max(.34, dist / vel), { lado: 1 - t, autor: p, forca, hyper, largada, combo, crava, rapida: v.rapida }); this.avisa('cortou', p, this.voo);
  }
  mira() {
    const I = this.inp, a = this.voo.alvo; if (this.d2) { const z = a.z / ZK * .4; if (I.x < -.4) return { x: 2.1, z, largada: true }; if (I.y > .4) return { x: 7.9 + (I.x > .4 ? .7 : 0), z, cima: true }; if (I.y < -.4) return { x: 4.0, z, crava: true }; return { x: 6.0 + max(0, I.x) * 2.5, z }; }
    if (I.x < -.4) return { x: 2.2, z: clamp(a.z * .5 - I.y * 3, -3.8, 3.8), largada: true }; return { x: 6.2 + (I.x > 0 ? I.x * 2 : 0), z: abs(I.y) > .2 ? -I.y * 3.7 : this.padrao }; }
  livre(p) { const s = p.t ? -1 : 1; this.ralis++; this.bola.y = 2.5; this.voa('livre', { x: s * rnd(5, 7), y: RAIO, z: rnd(-2.5, 2.5) }, 1.55, { lado: 1 - p.t, autor: p, forca: .05 }); this.avisa('toque', p); }
  naRede(v) { this.avisa('rede', this.bola, v.forca); this.ponto(1 - v.autor.t, 'NA REDE', v.autor); }

  // bola cruzando a rede: alguém tocou no bloqueio?
  noBloqueio(v) {
    const t = v.lado, s = t ? -1 : 1, y = v.yn, z = v.zn, B = (this.blq || []).filter(b => b.salto && b.t === t && abs(b.z - z) < .40 + .10 * (b.bloq.q) && 2.36 + b.y + .12 > y - .05); if (!B.length) return false; const fortes = B.reduce((m, b) => m + b.bloq.q, 0) / B.length + (B.length - 1) * .22, mao = B.sort((a, b) => abs(a.z - z) - abs(b.z - z))[0], hum = t === 0;
    if (v.hyper && random() < .8) { this.avisa('furou', mao, v); return false; } const k = random(), pega = (this.d2 ? .52 : 1) * clamp(fortes * .62 + (hum && mao === this.muro && mao.bloq.q > .75 ? .22 : 0) - v.forca * .22 + (v.largada ? -.5 : 0) + (v.crava ? .12 : 0) - (v.rapida ? .14 : 0), .03, .78), at = v.autor; this.bola = { x: s * -.06, y, z }; this.ganha(t, .10);
    if (k < pega) { if (hum) this.est.bloqueios++; this.avisa('bloqueou', mao, B.length, true); this.on.evento(B.length > 2 ? 'BLOQUEIO TRIPLO!' : B.length > 1 ? 'BLOQUEIO DUPLO!' : 'BLOQUEIO!', hum ? 'otimo' : 'ruim'); this.ganha(t, .15); this.voa('bloq', { x: s * rnd(1, 2.8), y: RAIO, z: clamp(z + rnd(-1, 1), -4.2, 4.2) }, .48, { lado: at.t, autor: mao, forca: .85, matou: true }); return true; }
    if (k < pega + .30) { this.avisa('bloqueou', mao, B.length, false); const a = { x: -s * rnd(4.4, 7), y: RAIO, z: clamp(z + rnd(-2, 2), -4.2, 4.2) }; this.voa('bloq', a, 1.25, { lado: t, autor: mao, forca: .15 }); return true; }
    if (k < pega + .40) { this.avisa('bloqueou', mao, B.length, false); this.voa('bloq', { x: -s * rnd(3, 6), y: RAIO, z: sign(z || 1) * rnd(5.8, 7) }, .8, { lado: null, autor: mao, forca: .3, explora: at.t }); return true; } return false;
  }
  espirra(p, v) { // tocou, mas a bola fugiu
    this.bola = { x: v.cont.x, y: .9, z: v.cont.z }; if (!p.mergulho) this.faz(p, ['mancheteSobe', .05, .25], ['lamenta', .3, 1.2]); const s = p.t ? -1 : 1; this.avisa('espirrou', p, v); this.voa('solta', { x: v.cont.x - s * rnd(2, 5), y: RAIO, z: v.cont.z + rnd(-4, 4) }, .85, { lado: null, autor: v.autor, forca: v.forca, explora: v.autor.t, hyper0: v.hyper, tipo0: v.tipo });
  }
  descer(v) { // ninguém alcançou: segue até o chão
    if (v.Tf > v.t) { v.T = v.Tf; v.lado = null; this.dono = null; this.ativo = null; this.lento = 1; this.avisa('passou', v); return; } this.chao(v);
  }
  chao(v) {
    const a = v.alvo, b = this.bola = { ...a, y: RAIO }, vx = v.vx, vz = v.vz, at = v.autor; let g, txt; const dentro = !this.fora(a); if (v.explora != null) { g = v.explora; txt = v.hyper0 ? 'HYPER SHOT!' : v.tipo0 === 'saque' ? 'ACE!' : v.tipo0 ? 'PONTO!' : 'EXPLOROU O BLOQUEIO'; } else if (v.tipo === 'bloq') { g = v.matou ? at.t : dentro ? 1 - at.t : 1 - at.t; txt = 'PONTO DE BLOQUEIO'; } else if (dentro) { g = at.t; txt = v.tipo === 'saque' ? 'ACE!' : v.hyper ? 'HYPER SHOT!' : v.largada ? 'LARGADINHA!' : 'PONTO!'; } else { g = 1 - at.t; txt = 'BOLA FORA'; }
    if ((v.tipo === 'saque' || v.tipo0 === 'saque') && g === 0 && dentro | v.explora === 0) this.est.aces++; this.kica = { vx: vx * .55, vz: vz * .55, vy: clamp(abs(v.vy - G * v.t) * .45, 1.5, 4.2) }; this.avisa('chao', b, v, dentro); this.ponto(g, txt, at);
  }
  quica(dt) { const k = this.kica, b = this.bola; if (!k) { if (b.y > RAIO) { this.kica = { vx: 0, vz: 0, vy: 0 }; } return; } k.vy -= G * dt; b.x += k.vx * dt; b.y += k.vy * dt; b.z += k.vz * dt; if (b.y < RAIO) { b.y = RAIO; if (abs(k.vy) > .8) this.avisa('quicou', b, abs(k.vy)); k.vy = abs(k.vy) * .55; k.vx *= .75; k.vz *= .75; } if (b.z < -8.9) { b.z = -8.9; k.vz = abs(k.vz) * .5; } if (abs(b.x) > 15) { b.x = sign(b.x) * 15; k.vx *= -.5; } }

  // ---------- placar ----------
  ponto(g, txt, autor) {
    this.fase = 'ponto'; this.ft = 0; this.voo = null; this.ativo = null; this.lento = 1; if (!this.kica) this.kica = { vx: 0, vz: 0, vy: 0 }; this.sc[g]++; this.ganha(g, .08); this.est.maior = max(this.est.maior, this.ralis); this.ganhou = g; this.dono = null; for (const p of this.pl) { p.tx = p.x * .9; p.tz = p.z * .8; p.abraco = 0; if (p.salto || p.mergulho) continue; if (p.t === g && this.d2) { const a = p.i * 1.047 + .5, k = p.t ? 1 : -1; p.tx = k * 4.4 + (p.i - 2.5) * .62; p.tz = Math.sin(a * 2.6) * .8; const q = Math.min(1.15, hypot(p.tx - p.x, p.tz - p.z) / 4.4 + .05); p.abraco = q; this.faz(p, ['correr', .12, q], ['festeja', .2, 2.0 - q], ['pronto', .3, .1]); }   // corre para comemorar no meio da quadra
      else if (p.t === g) this.faz(p, ['festeja', .25 + random() * .2, 1.9], ['pronto', .3, .1]); else if (random() < .75) this.faz(p, ['lamenta', .3 + random() * .3, 1.7], ['pronto', .3, .1]); p.preso = 0; } this.avisa('ponto', g, txt, autor);
    if (g !== this.saca) { this.saca = g; for (const p of this.time(g)) p.pos = (p.pos + 5) % 6; this.rodou = g; } else this.rodou = null;
  }
  proximo() {
    this.kica = null; const [a, b] = this.sc, m = max(a, b), w = a > b ? 0 : 1; if (m >= PONTOS_SET && (abs(a - b) >= 2 || m >= TETO_SET)) { this.sets[w]++; if (this.sets[w] >= 2) { this.fase = 'acabou'; for (const p of this.pl) this.faz(p, [p.t === w ? 'festeja' : 'lamenta', .3, 99]); this.avisa('acabou', w); this.on.fim({ win: w === 0, sets: [...this.sets], est: this.est }); return; } this.avisa('set', w, [...this.sets]); this.sc = [0, 0]; this.setN++; this.saca = this.setN % 2 ? 0 : 1; } else if (this.rodou != null) this.avisa('rodizio', this.rodou); this.novoSaque();
  }

  // ---------- estado para a tela ----------
  get acao() { const v = this.voo; if (this.fase === 'saque') return this.saca === 0 && !this.soltou && this.noLugar ? 'SACAR' : ''; if (this.fase !== 'rali' || !v) return ''; if (v.lado === 1) return v.tipo === 'leva' && this.muro ? 'BLOQUEAR' : ''; if (v.lado !== 0 || !this.dono) return ''; return v.tipo === 'leva' ? 'CORTAR' : v.tipo === 'passe' ? 'LEVANTAR' : this.bolaFora ? 'DEIXA!' : 'RECEBER'; }
  // quanto falta (1 = longe, 0 = agora) para o botão perfeito
  get falta() { const v = this.voo; if (!v) return 1; const alvo = this.acao === 'BLOQUEAR' ? SOLO / 2 - .05 : ANTES; return clamp((v.T - v.t - alvo) / 1.1, 0, 1); }
  hud() { return { a: this.sc[0], b: this.sc[1], sa: this.sets[0], sb: this.sets[1], set: this.setN, hyper: this.hyper[0], rival: this.hyper[1], acao: this.acao, falta: this.falta, agora: this.acao === 'BLOQUEAR' ? this.voo && abs(this.voo.T - this.voo.t - SOLO / 2 + .05) < .10 : this.janela, barra: this.fase === 'saque' && this.saca === 0 && !this.soltou && this.noLugar ? this.barra : null }; }
}
const d3 = (p, a) => hypot(p.x - a.x, p.z - a.z);

// jogador automático para testes: hab 0..1 erra o tempo do botão conforme a habilidade
export function robo(S, hab, m) {
  const I = S.inp; if (S.fase === 'saque') { if (S.saca === 0 && !S.soltou && S.bt > .15) { m.sq ??= .8 + (random() - .5) * (1 - hab) * .9; if (abs(S.barra - m.sq) < .03) { I.x = 0; I.y = random() * 2 - 1; S.aperta('A'); m.sq = null; } else if (S.bt > 5) S.aperta('A'); } return; }
  const v = S.voo; if (!v || S.fase !== 'rali') return; if (m.v !== v) { m.v = v; m.e = (random() + random() - 1) * (1 - hab) * .42; m.foi = random() < (1 - hab) * .12; I.x = I.y = 0; if (v.tipo === 'leva') { I.y = random() * 2 - 1; I.x = random() < .15 ? -1 : random(); } else if (v.tipo === 'passe') I.y = random() < .5 ? 0 : sign(random() - .5); }
  const f = v.T - v.t, q = S.ativo, meio = v.tipo !== 'passe' && v.tipo !== 'leva';
  if (S.d2 && q && q === S.meu && (v.lado === 1 || meio)) { const d = (v.lado === 0 && v.t > (1 - hab) * .30 ? S.corpo(v.cont, 0).x : v.lado === 0 ? q.x : -6) - q.x; I.x = abs(d) > .12 ? clamp(d * 3, -1, 1) : 0; if (S.bolaFora && v.lado === 0) I.x = 0; }
  else if (!S.d2 && q && v.lado === 0 && meio) { const c = S.corpo(v.cont, 0), dx = c.x - q.x, dz = c.z - q.z, d = hypot(dx, dz), on = d > .3 && v.t > (1 - hab) * .30; I.x = on ? dx / d : 0; I.y = on ? -dz / d : 0; }
  if (m.foi) return; if (S.bolaFora && v.lado === 0 && meio) return; if (v.lado === 0 && f < ANTES + m.e + .01 || v.lado === 0 && f < .02) { S.aperta('A'); m.foi = true; } if (v.lado === 1 && v.tipo === 'leva' && f < SOLO / 2 - .05 + m.e) { S.aperta('B'); m.foi = true; }
}
