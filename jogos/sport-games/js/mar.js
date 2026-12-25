// MAR LIVRE (inspirado no Horizon Swell): o surfista anda pelo mar inteiro. Aqui só regras; o desenho fica em mar-cena.js.
// Zonas: "frente" = coordenada w (negativa: água lisa entre a onda e a praia; positiva: parede da onda) e "tras" = s, metros atrás da crista.
// Remar para o fundo no mar -> a próxima onda chega -> remar com ela -> levantar -> surfar -> sair por cima da crista -> voltar para a onda ou para o fundo.
import { Surf, DIFS, robo } from './surf.js';
import { forma, ponto, base } from '../motor/onda.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, { sin, cos, abs, PI, hypot, max, min } = Math, G = PI / 180;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const CALMA = .55;   // enquanto se rema, a onda quebra mais devagar: dá tempo de se ajeitar
export const SOBE = .55, TEMPO = 150, SALTO_Z = 60, LETRAS = 'SURF';   // duração da sessão (s); quanto o mar "anda" quando a onda velha some atrás da câmera e nasce a nova

// H = altura em unidades; esc = metros por unidade; wp = velocidade com que a onda quebra; dur = duração da onda (s); pesos das seções; alvo = pontos da 1ª estrela
export const PRAIAS = [
  { id: 'joaquina', nome: 'Joaquina', lugar: 'Florianópolis, SC', H: 3.1, esc: .95, wp: 6.4, dur: 30, tubo: 1, rapida: 1, lenta: 3, perigo: 'barbatana', sobre: 'Onda cheia e comportada. A melhor para aprender.', metas: [{ t: 'pts', n: 15000 }, { t: 'letras' }, { t: 'voltas', n: 2 }] },
  { id: 'maresias', nome: 'Maresias', lugar: 'São Sebastião, SP', H: 3.3, esc: 1.05, wp: 7.2, dur: 26, tubo: 3, rapida: 2, lenta: 1, perigo: 'barbatana', sobre: 'Fundo de areia, onda curta e oca. Tubo rápido.', metas: [{ t: 'pts', n: 18000 }, { t: 'letras' }, { t: 'tubos', n: 3 }] },
  { id: 'noronha', nome: 'Cacimba do Padre', lugar: 'Fernando de Noronha, PE', H: 3.5, esc: 1.15, wp: 7.6, dur: 28, tubo: 3, rapida: 2, lenta: 1, perigo: 'pedra', sobre: 'Água transparente aos pés do Morro Dois Irmãos.', metas: [{ t: 'pts', n: 20000 }, { t: 'letras' }, { t: 'aereos', n: 3 }] },
  { id: 'uluwatu', nome: 'Uluwatu', lugar: 'Bali, Indonésia', H: 3.4, esc: 1.2, wp: 7.8, dur: 40, tubo: 2, rapida: 3, lenta: 2, perigo: 'pedra', sobre: 'Onda comprida, com seção rápida e seção lenta sem parar.', metas: [{ t: 'pts', n: 24000 }, { t: 'letras' }, { t: 'cutbacks', n: 4 }] },
  { id: 'teahupoo', nome: "Teahupo'o", lugar: 'Taiti', H: 3.9, esc: 1.45, wp: 8.2, dur: 22, tubo: 5, rapida: 1, lenta: 0, perigo: 'pedra', sobre: 'Pesada e muito oca, em cima do coral. É entubar ou cair.', metas: [{ t: 'pts', n: 18000 }, { t: 'letras' }, { t: 'tuboMax', n: 5 }] },
  { id: 'nazare', nome: 'Nazaré', lugar: 'Portugal', H: 4.6, esc: 2.9, wp: 8.4, dur: 28, tubo: 1, rapida: 3, lenta: 1, perigo: 'pedra', sobre: 'Uma montanha de água. Remar e descer já é vitória.', metas: [{ t: 'pts', n: 20000 }, { t: 'letras' }, { t: 'ondas', n: 5 }] },
];
export const META = { pts: n => n.toLocaleString('pt-BR') + ' pontos', letras: () => 'juntar S-U-R-F', voltas: n => 'sair e voltar para a onda ' + n + 'x', tubos: n => n + ' tubos', aereos: n => n + ' aéreos', cutbacks: n => n + ' cutbacks', tuboMax: n => 'um tubo de ' + n + ' s', ondas: n => 'surfar ' + n + ' ondas' };

// balanço do mar aberto: a mesma conta do sombreador (nazare.js, função mar)
const VAGAS = [[.055, .21, .62, .62], [-.12, .36, .9, .26], [.31, .62, 1.3, .10], [-.74, .95, 1.8, .045], [1.7, .8, 2.4, .022]];
export function balanco(x, z, t) { let h = 0; for (const [a, b, f, m] of VAGAS) h += sin(x * a + z * b + t * f) * m; return h; }
// costas da onda: mesma curva do sombreador. s = distância atrás da crista
export function costas(f, s) {
  const b = min(f.ang, 150 * G), jz = f.zc - f.rz * sin(b), jy = f.ry * (1 - cos(b)) - f.mr; let dz = -f.rz * cos(b), dy = f.ry * sin(b) - 2 * f.mr / (.28 * f.ang), l = hypot(dz, dy) || 1; dz /= l; dy /= l;
  if (f.ang < PI / 2) { const k = max(f.arr, .35 + .65 * ss(62 * G, 90 * G, f.ang)); dz = lerp(dz, -1, k); dy = lerp(dy, 0, k); } else { const k = ss(90 * G, 150 * G, b); dz = lerp(-1, cos(150 * G), k); dy = lerp(0, -.5, k); } l = hypot(dz, dy); dz /= l; dy /= l;
  const H = f.H, bz = -dz * H * .45, by = jy + dy * H * .45; let y = 0; if (s < H * 5.5) { let a = 0, c = 1; for (let i = 0; i < 14; i++) { const k = (a + c) / 2, q = 1 - k; 3 * q * q * k * bz + 3 * q * k * k * H * 2.6 + k * k * k * H * 5.5 < s ? a = k : c = k; } const k = a, q = 1 - k; y = q * q * q * jy + 3 * q * q * k * by + 3 * q * k * k * H * .16; } return { y, z: jz - s, z0: jz };
}

export class Mar extends Surf {
  get ritmo() { return this.d && this.d.esc > 2 ? .85 : .95; }
  get praia() { return this.praia_ || PRAIAS[0]; } set praia(p) { this.praia_ = p; }
  regra(dif) { const p = this.praia, d = DIFS[dif], f = { facil: .90, normal: 1, dificil: 1.1 }[dif]; return { ...d, H: p.H * { facil: .94, normal: 1, dificil: 1.08 }[dif], esc: p.esc, wp: p.wp * f, dur: p.dur, kmh: p.esc * 2.6, folga: d.folga + .4, c: 4.2, trilho: 1, base: .30, curva: .30, volta: 2.6, fundo: -11, need: { facil: 1.9, normal: 2.6, dificil: 3.1 }[dif] }; }

  // ---------- sessão ----------
  comecar(dif) {
    this.novaOnda(dif, 0); Object.assign(this.stats, { voltas: 0, furadas: 0, ondas: 0, letras: 0, melhor: 0 }); this.pranchas = 3; this.tempo = TEMPO; this.ultima = false; this.letras = 0; this.ondas = 0; this.surfou = false; this.ptsOnda = 0; this.fez = {};
    this.zona = 'frente'; this.s = 0; this.w = -16; this.v = 0; this.dir = -.3; this.boost = 0; this.folego = 1; this.mergulho = 0; this.subindo = 0; this.lostT = 0; this.tDica = 0; this.proxima(5.5); this.mode = 'pronto'; this.avisa('inicio');
  }
  soltar() { this.mode = 'rema'; this.avisa('solta'); }
  // prepara a próxima onda: ela vem do horizonte e começa a quebrar à esquerda do surfista
  proxima(a0) {
    const d = this.d, p = this.praia, W = this.w_, r = Math.random; this.P = { H: d.H * (.88 + .24 * r()), abre: 0, vida: .3, cria: 0, red: 1 }; this.cresce(); W.t = 0; W.wp0 = d.wp * (.95 + .1 * r()); W.wp = W.wp0; W.ph = r() * 6.28; W.xb = this.x - (a0 ?? 6 + r() * 5) - W.wp0 * CALMA * (-this.w / (d.c - .6));
    // seções: normal, tubo, rápida e lenta, conforme a praia
    const L = this.trechos = [], pes = { tubo: p.tubo, rapida: p.rapida, lenta: p.lenta }; let t = 3 + r() * 1.5, ant = ''; while (t < d.dur - 3) { const S = Object.keys(pes).filter(k => k !== ant && pes[k]), tot = S.reduce((q, k) => q + pes[k], 0); let k = r() * tot, tipo = S[0]; for (const q of S) { if ((k -= pes[q]) <= 0) { tipo = q; break; } } const du = tipo === 'tubo' ? 5 + r() * 2 : 3.6 + r() * 1.8; L.push({ t0: t, t1: t + du, tipo }); t += du + 1.6 + r() * 2; ant = tipo; }
    this.secoes = L.filter(q => q.tipo === 'tubo').map(q => [q.t0, q.t1]); this.avisado = -1; this.trecho = null; this.objs = []; this.prox = 2.2; this.pega = 0; this.pode = false; this.semPega = false; this.furou = false; this.lostT = 0; this.fechou = false;
  }
  // de longe é só uma ondulação lisa; perto da praia ela sobe, empina e mostra a parede
  cresce() { this.P.vida = .30 + .70 * ss(-27, -4, this.w); this.P.cria = ss(-25, -2.5, this.w); }
  // a onda velha ficou para trás da câmera: o surfista passa para a frente da nova sem ninguém notar
  troca() { const f = forma(this.a, this.P), z = costas(f, this.s).z + SALTO_Z; this.zona = 'frente'; this.w = -z; this.proxima(); this.w = forma(this.a, this.P).zc - z; this.cresce(); this.avisa('troca', SALTO_Z); }
  encerra() { if (!this.surfou) return; this.surfou = false; const g = Math.round(this.pts - this.ptsOnda); this.stats.melhor = max(this.stats.melhor, g); this.on.evento('ONDA ' + this.ondas, 'otimo', g, 1); }
  acaba(tipo) { this.encerra(); this.mode = 'parado'; this.on.fim({ tipo, pts: this.pts, stats: this.stats, letras: this.letras }); }
  get surfando() { return this.mode === 'ride' || this.mode === 'air' || this.mode === 'tras'; }

  sub(dt) {
    const m = this.mode; if (m === 'demo' || (m === 'air' && this.mode0 === 'demo')) return super.sub(dt); const W = this.w_, d = this.d; if (m === 'pronto') { this.tPronto = (this.tPronto || 0) + dt; W.xb += 0; return; } if (m === 'parado') { this.v = 0; return; }
    if (!this.livre && m !== 'wipe') { this.tempo = max(0, this.tempo - dt / this.ritmo); if (!this.tempo) { if (!this.surfando) return this.acaba('tempo'); if (!this.ultima) { this.ultima = true; this.on.evento('ÚLTIMA ONDA!', 'otimo', 0, 1); this.avisa('ultima'); } } }
    const anda = m === 'ride' || m === 'air'; if (anda) W.t += dt; this.saiu += dt; const T = this.trecho = anda ? this.trechos.find(q => W.t > q.t0 && W.t < q.t1) || null : null, sec = this.secao = T && T.tipo === 'tubo' ? this.secoes.find(q => q[0] === T.t0) : undefined;
    if (T && this.avisado !== T.t0) { this.avisado = T.t0; this.avisa(T.tipo === 'tubo' ? 'abrindo' : T.tipo); }
    const mult = T ? { rapida: 1.22, lenta: .66, tubo: 1 }[T.tipo] : 1; this.multS = lerp(this.multS || 1, mult, 1 - Math.exp(-1.4 * dt)); const longe = anda ? clamp(this.a - 8, 0, 9) : m === 'rema' && this.zona === 'frente' ? clamp((this.a - 9) * 1.6, 0, 14) : 0; this.corre = lerp(this.corre || 0, longe, 1 - Math.exp(-2 * dt)); W.wp = W.wp0 * this.multS * (1 + .05 * sin(W.t * .7 + W.ph)) * (1 + .055 * this.corre);   // quem dispara na frente leva a parte forte da onda junto
    W.xb += W.wp * (m === 'rema' && this.zona === 'frente' ? CALMA : 1) * dt;
    this.P.abre += clamp((sec ? 1 : 0) - this.P.abre, -.55 * dt, .55 * dt); if (m === 'rema' && this.zona === 'frente') this.cresce();
    if (this.subindo > 0) this.subindo -= dt; if (this.mergulho > 0) this.mergulho -= dt;
    if (m === 'ride') this.ride(dt); else if (m === 'air') { this.noAr(dt); this.coisas(dt); } else if (m === 'tras') this.tras(dt); else if (m === 'rema') this.rema(dt);
    else if (m === 'wipe') { const k = this.wipe; k.t += dt; if (k.t > 2.6) { if (!this.livre && this.pranchas <= 0) return this.acaba('pranchas'); this.wipe = null; this.mode = 'rema'; this.zona = 'tras'; this.s = 14; this.v = 0; this.dir = 1.2; this.om = 0; this.avisa('voltou'); } }
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) { this.chain = 0; this.combo = 1; }
  }
  pontua(txt, pts, cls, chave) { if (this.trecho && this.trecho.tipo === 'lenta' && chave === 'cut') pts *= 1.6; super.pontua(txt, pts, cls, chave); }

  // ---------- botões ----------
  aperta(q) {
    if (this.mode === 'rema') { if (q === 'pump') { if (this.folego > .12) { this.folego -= .13; this.boost = min(3.4, this.boost + 1.15); this.avisa('bracada'); } return; } if (this.pode) return this.levanta(1 - min(1, abs(this.fr - .40) / .45)); this.avisa('falha'); return; }
    if (this.mode === 'tras') { if (q === 'pump') this.v = min(12, this.v + .9); return; } super.aperta(q);
  }

  // ---------- deitado na prancha, remando para qualquer lado ----------
  rema(dt) {
    const I = this.inp, d = this.d, est = min(1, hypot(I.x, I.y)); this.folego = min(1, this.folego + .22 * dt); this.boost = max(0, this.boost - 1.5 * dt); this.pode = false; this.frac = .5; if (est > .25) this.vira(Math.atan2(I.y, I.x), 2.8, dt); else this.om = lerp(this.om, 0, 6 * dt);
    if (I.hold && !this.holdAnt && this.mergulho <= -.6) { this.mergulho = 1.5; this.avisa('mergulha'); } if (this.mergulho <= 0 && this.mergulho > -1) this.mergulho -= dt; this.holdAnt = I.hold;
    const fundo = this.mergulho > 0; this.v = lerp(this.v, fundo ? 1 : est > .25 ? 2.5 * est + this.boost : this.boost * .8, 1 - Math.exp(-2.4 * dt)); this.vx = this.v * cos(this.dir); this.x += this.vx * dt; const sobe = this.v * sin(this.dir); this.perigo = 0;
    if (this.zona === 'tras') { this.s = max(.2, this.s + (d.c + sobe) * dt); if (this.s >= 26) this.troca(); return; }
    const a = this.a, f = this.f = forma(a, this.P), alt = min(f.ang, 150 * G) * f.r; this.fr = this.w / alt; this.perigo = clamp(1 - (a - 1) / 4, 0, 1) * ss(-9, -2, this.w);
    if (this.w < -1.3) { this.w += (d.c + sobe) * dt; return; }
    // a onda chegou
    if (fundo) { this.w += d.c * 1.7 * dt; this.furou = true; } else if (a < 1.0 && !this.furou) return this.cair('caldo');
    else {
      const emb = this.v * max(0, cos(this.dir + .55)) + (d.assist > .9 ? .3 : 0), need = d.need * (1 + .55 * ss(7, 17, a)); this.need = need;
      if (emb >= need && !this.semPega && a < 19) { this.pega += dt; this.w += (this.fr > .5 && this.pega < 2 ? .2 : 2.2) * dt; this.v = min(this.w_.wp * 1.05, this.v + 12 * dt); this.boost = max(this.boost, 1.2); this.pode = this.fr > .02; if (this.pode && this.pega > (d.assist > .9 ? .5 : d.assist > 0 ? .8 : 9)) return this.levanta(.3); }
      else { this.pega = max(0, this.pega - dt); this.w += (d.c * .8 + sobe * .4) * dt; }
    }
    if (this.w >= alt * .96) { this.zona = 'tras'; this.s = .3; if (this.furou) { this.stats.furadas++; this.pontua('FUROU A ONDA!', 60, 'bom', 'fura'); this.avisa('curva', .6); } else if (!this.semPega) this.on.evento('A ONDA PASSOU', 'bom', 0, 1); }
  }
  levanta(q) {
    const W = this.w_; this.mode = 'ride'; this.zona = 'frente'; W.t = 0; this.P.vida = this.P.cria = 1; this.w = max(this.w, .2); this.dir = -.5; this.om = 0; this.v = max(this.v, W.wp * (1.15 + .3 * q)); this.vx = this.v * .85; this.vw = -.6; this.subindo = SOBE; this.embalo = 4.4 + .8 * q; this.ondas++; this.stats.ondas = this.ondas; this.surfou = true; this.ptsOnda = this.pts; this.boost = 0;
    Object.assign(this, { lay: null, pump: null, pumpCool: .5, flo: null, cut: 0, rasga: 0, sobe: 0, topo: 0, volt: 0, emTubo: false, tubo: 0, cospe: 0, segurou: false, rebote: 0, resto: 0, labT: 0, salto: 0, holdAnt: true, baixo: 0, drop: false, lostT: 0, pode: false, repete: {} });
    this.pontua(q > .72 ? 'ENTRADA PERFEITA!' : 'DE PÉ!', 60 + 160 * q, q > .72 ? 'otimo' : 'bom'); this.avisa('levanta', q);
  }

  // ---------- por cima da crista: o mar atrás da onda ----------
  cruza(s, f) { if (this.mode !== 'ride' || this.inp.y < .35 || s < .2 || f.ang > 100 * G || this.a < 1.5) return false; this.mode = 'tras'; this.zona = 'tras'; this.s = .05; this.topo = 0; this.pump = null; this.lay = null; this.sTras = 0; this.v = max(this.v, 7.5); this.on.evento('NO MAR ABERTO', 'bom', 0, 1); this.avisa('curva', .7); return true; }
  tras(dt) {
    const I = this.inp, d = this.d, est = hypot(I.x, I.y); this.frac = .5; this.sTras += dt; this.vira(est > .25 ? Math.atan2(I.y, I.x) : clamp(this.dir, -.1, .1), 4.8, dt); this.v = max(1.5, this.v - (.55 + .04 * this.v + .008 * this.v * this.v + abs(this.om) * .10) * dt); this.vx = lerp(this.vx, this.v * cos(this.dir), 1 - Math.exp(-9 * dt)); this.x += this.vx * dt;
    this.s += (this.v * sin(this.dir) * .92 + d.c * (1 - (.80 + .12 * d.assist) * min(1, this.v / 6.5))) * dt; this.coisas(dt); const a = this.a; this.f = forma(a, this.P);
    if (this.s <= 0) { if (a > 1.2 && this.P.vida > .6) { const f = this.f, alt = min(f.ang, 150 * G) * f.r; this.mode = 'ride'; this.zona = 'frente'; this.w = alt * .98; this.dir = clamp(this.dir, -1.25, -.4); this.vw = -2.4; this.v += 1.8; this.topo = 0; this.drop = true; this.holdAnt = true; this.lostT = 0; this.stats.voltas++; this.pontua('VOLTOU PARA A ONDA!', 240, 'otimo', 'volta'); this.avisa('batida', .7); return; } this.s = .05; if (this.sTras > .4 && this.dir < 0) this.dir *= 1 - 6 * dt; }
    if (this.v < 2.8 || this.s > 13) { this.mode = 'rema'; this.holdAnt = true; this.mergulho = -1; this.encerra(); this.avisa('deita'); }
  }

  // ---------- perigos e coisas da onda ----------
  perigos(dt, coberto, f) {
    const d = this.d, W = this.w_, a = this.a; this.labT = coberto && this.ang > d.lab * G ? (this.labT || 0) + dt : 0; if (this.labT > .5 - .15 * d.deriva) return this.cair('lábio'), true; if (a < f.fim + 1.2 - d.folga) return this.cair('espuma'), true;
    this.lostT = (a > 15 && this.v < 4.6) || a > 32 ? this.lostT + dt : 0; if (this.lostT > .45) { this.lostT = 0; this.mode = 'rema'; this.semPega = true; this.mergulho = -1; this.pega = 0; this.encerra(); this.on.evento('A ONDA PASSOU', 'bom', 0, 1); this.avisa('deita'); return true; }
    if (W.t > d.dur) { this.P.vida -= .30 * dt; if (!this.fechou) { this.fechou = true; if (this.emTubo) this.saiDoTubo(); this.pontua('ONDA ATÉ O FIM!', 300, 'otimo'); this.avisa('completa'); } if (this.P.vida < .42) { this.emTubo = false; this.avisa('saiu', 0); this.mode = 'tras'; this.zona = 'tras'; this.s = 1.2; this.sTras = 0; return true; } }
    this.coisas(dt); return this.mode !== 'ride';
  }
  // coordenada única do surfista: parede acima e, depois da crista, mar adentro
  onde() { if (this.mode === 'tras') { const f = this.f; return min(f.ang, 150 * G) * f.r + this.s; } return this.air ? this.air.alvoW : this.w; }
  cObj(o) { const f = forma(o.x - this.w_.xb, this.P), alt = min(f.ang, 150 * G) * f.r; return o.mar ? alt + o.mar : o.w != null ? o.w : o.f * alt; }
  coisas(dt) {
    const W = this.w_, t = W.t, O = this.objs; if (this.mode !== 'air' && t < this.d.dur - 6 && (this.prox -= dt) <= 0) {
      const lado = this.par = !this.par, tb = this.trechos.some(q => q.tipo === 'tubo' && t + 3 > q.t0 && t < q.t1), x = max(this.x, W.xb + 5) + 24;
      if (lado && this.letras < 4 && !O.some(o => o.l)) { O.push({ tipo: 'letra', l: LETRAS[this.letras], x, ...(this.letras % 2 ? { mar: 3.4 } : { f: .3 + .5 * Math.random() }) }); this.prox = 2.6; }
      else if (!tb && this.dif !== 'facil' || (!tb && Math.random() < .5)) { O.push({ tipo: this.praia.perigo, x, w: this.praia.perigo === 'pedra' ? -.2 : undefined, f: .25 + .35 * Math.random() }); this.prox = { facil: 5, normal: 3.6, dificil: 2.6 }[this.dif]; } else this.prox = 1.5;
    }
    const c = this.onde(); for (let i = O.length; i--;) { const o = O[i]; if (o.x < W.xb - 7) { O.splice(i, 1); continue; } if (o.tipo === 'barbatana') o.x += 1.6 * dt; const dx = o.x - this.x, dc = this.cObj(o) - c;
      if (o.tipo === 'letra') { if (abs(dx) < 1.3 && abs(dc) < (this.air || o.mar ? 2.4 : 1.7)) { O.splice(i, 1); this.letras++; this.stats.letras = this.letras; this.prox = 1.5; const tudo = this.letras === 4; if (tudo && !this.livre) this.tempo += 20; this.pontua(tudo ? 'S-U-R-F COMPLETO!' : 'LETRA ' + o.l, tudo ? 1500 : 200, 'otimo'); this.avisa('letra', tudo); } }
      else if (!o.bateu && !this.air && this.mode === 'ride' && abs(dx) < .75 && abs(dc) < .62) { o.bateu = true; if (this.dif === 'facil') { this.v = max(4, this.v * .6); this.combo = 1; this.chain = 0; this.on.evento('RASPOU!', 'ruim', 0, 1); this.avisa('batida', .8); } else return this.cair(o.tipo); } }
  }
  cair(m) { if (this.mode === 'wipe') return; const era = this.mode; super.cair(m); this.mergulho = -1; if (m !== 'caldo' && era !== 'rema' && !this.livre) this.pranchas--; this.encerra(); }

  // ---------- tela ----------
  dica() {
    const m = this.mode, a = this.a, w = this.w; if (m === 'tras') return this.s < 8 && this.v > 4.2 && a > 0 ? 'VOLTE  ↓' : ''; if (m === 'ride') { const o = this.objs.find(q => q.tipo !== 'letra' && q.x > this.x && q.x - this.x < 11 && abs(this.cObj(q) - w) < 1.5); return o ? (o.tipo === 'pedra' ? 'PEDRA!' : 'TUBARÃO!') : super.dica(); }
    if (m !== 'rema') return ''; if (this.mergulho > 0) return ''; if (this.zona === 'tras') return this.s > 3 ? 'REME PARA O FUNDO  ↑' : ''; if (this.semPega) return ''; if (this.pode) return 'LEVANTE!'; if (w > -7 && a - this.w_.wp * CALMA * max(0, -w / (this.d.c - 1)) < 1) return 'FURE A ONDA!'; if (w > -8) return 'REME COM A ONDA  →↓'; const ch = a - this.w_.wp * CALMA * (-w / (this.d.c - .6)); return ch < 2.5 ? 'VÁ PARA A DIREITA  →' : ch > 13 ? '←  VÁ PARA O PICO' : 'A ONDA VEM AÍ';
  }
  hud() {
    const h = super.hud(), m = this.mode, rem = m === 'rema'; return { ...h, prog: this.livre ? (this.surfou ? clamp(this.w_.t / this.d.dur, 0, 1) : 0) : clamp(this.tempo / TEMPO, 0, 1), relogio: this.livre ? '' : Math.ceil(this.tempo), pranchas: this.pranchas, letras: this.letras, livre: this.livre, pump: rem ? this.zona === 'frente' && this.w > -7 && !this.pode : h.pump, pode: rem && this.pode, segura: rem ? this.dica() === 'FURE A ONDA!' : h.segura, folego: rem ? this.folego : null, botoes: rem ? ['REMAR', 'LEVANTE', 'FURAR'] : m === 'tras' ? ['IMPULSO', 'SALTO', 'SEGURAR'] : null };
  }

  // posição, direções e normal da água onde o surfista (ou um objeto) está
  piso(a, zona, c, t) {
    const P = this.P, X = a + this.w_.xb, cs = this.d.c, m = this.d.mar ?? .34; const alt = (a, c) => { const f = forma(a, P), x = a + this.w_.xb; if (zona === 'tras') { const q = costas(f, max(c, 0)), l = ss(8, 24, c); return { y: q.y + balanco(x, q.z + cs * t + SALTO_Z, t) * m * l, z: q.z }; } const q = ponto(f, c / f.r), l = ss(3, 20, -c); return { y: q.y + balanco(x, q.z + cs * t, t) * m * l, z: q.z }; };
    if (zona !== 'tras' && c > 0) { const f = forma(a, P), b = base(a, c / f.r, P); return { y: b.p.y, z: b.p.z, T: b.T, U: b.U, N: b.N }; }
    const p = alt(a, c), q = alt(a + .3, c), r = alt(a, c + .3), n = v => { const l = hypot(...v) || 1; return v.map(k => k / l); }, T = n([.3, q.y - p.y, q.z - p.z]), U = n([0, r.y - p.y, r.z - p.z]); return { y: p.y, z: p.z, T, U, N: n([T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]]) };
  }
}

// piloto automático da sessão: rema, pega a onda, surfa, sai e volta. Usado nos testes de equilíbrio
export function roboMar(S, dt, hab = .8) {
  const I = S.inp; if (S.mode === 'ride' || S.mode === 'air') {
    robo(S, dt, hab); if (S.mode !== 'ride' || S.emTubo || I.hold) return; const o = S.objs.find(q => q.x > S.x && q.x - S.x < 12); const L = S.objs.find(q => q.mar && q.x > S.x - 1 && q.x - S.x < 13);
    if (L && !S.secao && S.a > 2.5) { I.x = .5; I.y = 1; return; } if (o && o.tipo !== 'letra' && abs(S.cObj(o) - S.w) < 1.6 && Math.random() < hab) I.y = S.w > S.cObj(o) ? 1 : -1; return; }
  I.x = I.y = 0; I.hold = false; if (S.mode === 'tras') { const L = S.objs.find(q => q.mar && q.x > S.x); I.x = .8; I.y = L && S.s < L.mar ? .5 : -1; return; } if (S.mode !== 'rema') return; if (S.zona === 'tras') { I.y = 1; return; }
  const ch = S.a - S.w_.wp * CALMA * max(0, -S.w / (S.d.c - .6)); if (S.w < -7) { I.x = ch < 4 ? 1 : ch > 10 ? -1 : 0; return; } if (S.a + S.w_.wp * CALMA * S.w / (S.d.c - 1) < .8 && S.w < .1) { I.hold = S.w > -4; return; } I.x = .8; I.y = -.6; if (S.folego > .3 && Math.random() < dt * 6) S.aperta('pump'); if (S.pode && S.fr > .15 && Math.random() < dt * 8 * hab) S.aperta('jump');
}
