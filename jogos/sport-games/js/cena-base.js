// Base das cenas 3D dos cinco esportes ao ar livre: liga as regras ao palco, efeitos, sons comuns e troca de cenário a cada rodada.
import { suave } from '../motor/motor.js';
import { Particulas, Rastro, Choques, Marcador } from '../motor/efeitos.js';
import { Audio3 as S } from '../motor/audio.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, G = Math.PI / 180, PI = Math.PI, Y = V(0, 1, 0), Q = () => new THREE.Quaternion();
export const passo01 = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export { S, suave };
export const HORAS = ['manha', 'dourada', 'rosada'];

export class CenaBase {
  // cada esporte define: mundo() -> { W, grade?, ... }, quadro(dt, t, real) e ouvidos()
  constructor(M, J, H, dif) { this.M = M; this.J = J; this.H = H; this.chave = ''; J.ouve = { nova: () => this.nova(), ...this.ouvidos() }; this.animo = 0; this.dif0 = dif; J.comecar(dif || J.dif || 'facil', 0); J.parar(); }
  get cena() { return this.W.c; }
  nova() { const J = this.J, k = J.dif + '|' + J.idx; if (k !== this.chave) { this.chave = k; this.monta(); } this.reinicia(); this.quadro(0, this.M.t, 0); this.M.camera.corta(); }
  monta() {
    const g = this.mundo() || {}, c = this.W.c; this.luz = new Particulas(c, 500, true); this.po = new Particulas(c, 700); this.rastro = new Rastro(c, { larg: .10, cor: '#ff9a1e', nucleo: '#fff3c0', ganho: 1.8 }); this.choque = new Choques(c, 5); this.marca = new Marcador(c, '#ffe14a'); this.marca.esconde(); this.atletas = this.atletas || [];
    this.M.abrir({ cena: c, atualiza: (dt, t, real) => this.passo(dt, t, real), cantos: false, grade: { brilho: .24, limiar: 1.15, cor: 1.12, contraste: 1.03, vinheta: .10, exposicao: .96, ...g } });
  }
  reinicia() { }
  passo(dt, t, real) { if (dt > 0) this.J.update(dt); this.W.tempo(t); this.quadro(dt, t, real); const cam = this.M.camera.cam; this.luz.atualiza(dt); this.po.atualiza(dt); this.choque.atualiza(dt, cam); this.marca.atualiza(dt); this.animo = suave(this.animo, clamp(.10 + this.J.torcida * .6, 0, 1), 3, dt); if (this.torcida) for (const q of [].concat(this.torcida)) q.userData.atualiza(t, this.animo); }
  // sons que valem para todos
  comuns(extra = {}) {
    return {
      apito: () => S.apito(1), falha: () => S.toque(0, .25), truque: () => S.assobio(0, .8), aplauso: f => S.vibra(f), fanfarra: () => S.perfeito(7), caiu: () => { S.baque(0, 1); S.vibra(.25); this.M.impacto(.75, { lento: .35, dur: .45 }); this.H.clarao(.25); },
      pulo: () => S.estalo(0, .8), impulso: q => S.impulso(q), ...extra,
    };
  }
  faisca(p, n = 10, v = V(0, 2, 0), cor = ['#ffe9a0', '#ffb03a', '#ffffff']) { this.luz.solta({ p, v, abre: 2.4, n, vida: .45, tam: .035, cor, grav: 9, forma: 2, ganho: 2.2 }); }
  poeira(p, n = 14, cor = ['#e6cfa6', '#d2b483'], f = 1) { this.po.solta({ p, v: V(0, .9 * f, 0), abre: 1.5 * f, n, vida: .9, tam: .20 * f, cor, grav: .8, freio: 2.4, alfa: .5, caixa: .12 }); }
  papel(p, n = 60) { this.po.solta({ p, v: V(0, 5.5, 0), abre: 4.5, n, vida: 2.6, tam: .07, cor: ['#e5322d', '#ffd21f', '#1fa6e0', '#2fb56a', '#ff7ab0', '#ffffff'], grav: 4, freio: 1.4, forma: 1 }); }
  // prende os pés em pontos do mundo. n = normal da sola; giro = pé virado para fora
  pes(a, E, D, n = Y, gE = 0, gD = 0) {
    a.raiz.updateMatrixWorld(true); const inv = a.corpo.matrixWorld.clone().invert(), q = Q().setFromUnitVectors(Y, n.clone().transformDirection(inv)); for (const [k, p, g] of [['E', E, gE], ['D', D, gD]]) { if (!a.ik[k]) { a.ik[k] = V(); a.ik[k].q = Q(); } a.ik[k].copy(p).applyMatrix4(inv); a.ik[k].q.copy(q).multiply(Q().setFromAxisAngle(Y, g)); }
  }
  soltaPes(a) { a.ik.E = a.ik.D = null; }
}
// queda de objeto solto (skate, bicicleta): pula, gira e para no chão
export class Solto {
  constructor(o) { this.o = o; this.v = V(); this.g = V(); this.on = false; }
  joga(v, g) { this.on = true; this.v.copy(v); this.g.copy(g); }
  atualiza(dt, chao, alt = .05) { if (!this.on) return; const o = this.o; this.v.y -= 11 * dt; o.position.addScaledVector(this.v, dt); o.quaternion.premultiply(Q().setFromEuler(new THREE.Euler(this.g.x * dt, this.g.y * dt, this.g.z * dt))); const y = chao(o.position.x) + alt; if (o.position.y < y) { o.position.y = y; if (this.v.y < -1.2) S.pousa(0, .35); this.v.y = Math.abs(this.v.y) * .35; this.v.x *= .7; this.v.z *= .7; this.g.multiplyScalar(.55); } }
}
