// MAR LIVRE: o que se vê e se ouve. Herda o surfista, a prancha e os respingos de surf-cena.js; aqui ficam a câmera de frente para o horizonte, a remada e as praias.
import { SurfCena, V, clamp, lerp, G } from './surf-cena.js';
import { criaCeu, suave } from '../motor/motor.js';
import { POSTURAS, ciclos } from '../motor/atleta.js';
import { Audio3 as S } from '../motor/audio.js';
import { forma, rugas, pesoRugas } from '../motor/onda.js';
import { criaOnda, costaLonge } from '../motor/nazare.js';
import { CEU, MARES, terra, letra, pedraMar, barbatana } from '../motor/praias.js';
import { SALTO_Z, LETRAS } from './mar.js';
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// sentado na prancha esperando a onda; deitado para remar; mergulhando por baixo da espuma
const perna = { cE: [.55, -.42, .72], cD: [-.55, -.42, .72], nE: [.12, -1, -.05], nD: [-.12, -1, -.05] };
Object.assign(POSTURAS, { surfMergulha: { solo: 0, y: .20, z: -.12, qd: [1.5, 0, 0], lo: [.05, 0, 0], pe: [0, 0, 0], ca: [-.1, 0, 0], b: [.22, -.35, .9], a: [-.1, -.1, 1], c: [.10, .0, -1], n: [.06, .10, -1], t: [1.2, .05] } });
ciclos.surfSenta = t => ({ solo: 0, y: .27, qd: [.06, Math.sin(t * .7) * .18, 0], lo: [.10, 0, 0], pe: [.04, 0, 0], ca: [-.10, Math.sin(t * .5) * .5, 0], bE: [.42, -.85, .35], aE: [.10, -.55, .80], bD: [-.42, -.85, .35], aD: [-.10, -.55, .80], ...perna, t: [0, .1] });
ciclos.surfRema = (t, vel = 1) => { const br = (f, s) => { const a = t * 5.2 + f, y = Math.sin(a), z = Math.cos(a); return [[s * .42, y * .75 - .10, z * .95], [s * .12, y * .5 - .50 * (y < .2 ? 1 : 0), z * .5 + .55]]; }, [bE, aE] = br(0, 1), [bD, aD] = br(Math.PI, -1), s = Math.sin(t * 5.2) * .10; return { solo: 0, y: .20, z: -.12, qd: [1.40, 0, s], lo: [-.16, s, 0], pe: [-.24, s, 0], ca: [-.85, -s, 0], bE, aE, bD, aD, c: [.10, .02, -1], n: [.06, .14 + .1 * Math.sin(t * 7), -1], t: [1.1, .05] }; };

export class MarCena extends SurfCena {
  get gr() { return { vinheta: .14, cor: 1.12, contraste: 1.05, limiar: 1.15, brilho: .24 }; }
  cenario(c, M, dir0, leve) {
    const J = this.J, id = J.praia.id, m = this.mar = MARES[id], h = this.h0 = CEU[m.horas[(J.hora || 0) % m.horas.length]], dir = h.dir.clone(); this.chave = id + '|' + (J.hora || 0); dir0.copy(dir);
    const ceu = this.ceu = criaCeu({ alto: h.alto, meio: h.meio, baixo: h.baixo, sol: dir, corSol: h.sol, nuvens: h.nuvens }), k = ceu.userData.u; c.add(ceu); c.fog = new THREE.FogExp2(h.baixo, .0017); k.uHdr.value = .25; M.ambiente(c, new THREE.Mesh(ceu.geometry, ceu.material), .85, .02); k.uHdr.value = 1; c.add(new THREE.HemisphereLight(h.meio, h.chao, .9)); this.sol = M.sol(c, dir, h.sol, h.f, 3.4 / Math.max(.6, J.praia.esc) + 1.4); const fr = new THREE.DirectionalLight('#dff0ff', 1.0); fr.position.set(-4, 4, 9); c.add(fr, fr.target);
    this.onda = criaOnda(dir, leve); c.add(this.onda); const u = this.onda.userData.u, cor = q => new THREE.Color(q); u.uLivre.value = 1; u.uSub.value = 4.2; u.uMar.value = .34; u.uFar.value = 640; u.uRisco.value = .30; u.uNev.value = .0019; u.uCosta.value = SALTO_Z; [u.cF.value, u.cM.value, u.cE.value, u.cL.value] = m.agua.map(cor); u.cC.value = cor(h.meio); u.cB.value = cor(h.baixo); u.cS.value = cor(h.sol);
    this.morro = new THREE.Group(); c.add(this.morro); this.pais = costaLonge(); this.pais.children[0].visible = false; c.add(this.pais); this.terra = terra(m.terra, leve); c.add(this.terra);
    this.pool = { letra: Object.fromEntries([...LETRAS].map(l => [l, letra(l)])), pedra: [1, 2, 3].map(pedraMar), barbatana: [1, 2, 3].map(barbatana) }; for (const o of [...Object.values(this.pool.letra), ...this.pool.pedra, ...this.pool.barbatana]) { o.visible = false; c.add(o); } this.deita = 0; this.camT = 0; this.mg = 0;
  }
  inicio(corte) { super.inicio(corte); this.moto.visible = this.cabo.visible = false; this.deita = this.J.mode === 'pronto' ? 1 : 0; this.camT = 0; this.solto = 9; if (this.J.mode === 'pronto') this.a.ir('surfSenta', 0); }
  ouvidos() {
    const o = super.ouvidos(), J = this.J, M = this.M, H = () => this.H, som = (f, ...a) => { if (J.mode !== 'demo') S[f](...a); }, abr = o.abrindo; return { ...o, abrindo: abr,
      rapida: () => { H() && H().nota('SEÇÃO RÁPIDA', 'acelere!', '#ffb24a'); som('assobio', 0, .5); }, lenta: () => { H() && H().nota('SEÇÃO LENTA', 'cutback vale mais', '#8fe3ff'); }, solta: () => som('apito', 1), ultima: () => som('apito', 2),
      bracada: () => { som('espirro', 0, .35); this.gota(16, 1.2); }, mergulha: () => { som('espirro', 0, .7); this.gota(40, 1.6); }, deita: () => { som('espirro', 0, .5); this.est.corta(); this.gota(30, 1.4); },
      levanta: q => { this.vb += 1.6; som('perfeito', Math.round(q * 6)); som('espirro', 0, .6); this.est.limpa(); M.camera.aproxima(.25); }, letra: t => { som('perfeito', t ? 9 : 5); if (t) som('vibra', 1); this.H && this.H.clarao(t ? .3 : .14); },
      troca: z => { this.ant = null; this.erro.set(0, 0, 0); if (this.loc) { this.loc.p.z += z; this.loc.a.z += z; } this.camZ = (this.camZ || 0) + z; this.est.limpa(); }, voltou: () => { this.queda = null; this.corte = true; this.ant = null; this.erro.set(0, 0, 0); this.deita = 1; this.est.limpa(); this.a.ir('surfSenta', 0); S.abafar(0); S.local('praia'); this.H && this.H.clarao(.5); } };
  }
  gota(n, f) { this.agua.solta({ p: this.p.clone().addScaledVector(this.h, .5 * this.k), v: this.h.clone().multiplyScalar(-.6).add(V(0, f, 0)), abre: f * .5, n: this.M.movel ? n / 2 | 0 : n, vida: .7, tam: .04 * this.k, cor: ['#ffffff', '#e4f2f2'], alfa: .7, grav: 5, freio: .6, caixa: .16 * this.k }); }
  reboca(dt) { this.solto += dt; }   // aqui não tem moto: é tudo no braço
  piso() {
    const J = this.J, z = J.zona === 'tras' && (J.mode === 'tras' || J.mode === 'rema' || J.mode === 'parado') ? 'tras' : 'frente', c = z === 'tras' ? J.s : J.w, q = J.piso(J.a, z, c, J.agua), f = forma(J.a, J.P), t = z === 'tras' ? 0 : J.w / f.r, viva = z !== 'tras' && J.w > 0;
    return { y: q.y - this.mg * .75, z: q.z, T: V(...q.T), U: V(...q.U), N: V(...q.N), pr: viva ? pesoRugas(f, t) : 0, rug: rugas(J.x, J.w - J.agua * this.sub), st: viva ? Math.sin(clamp(t, 0, Math.PI / 2)) : 0 };
  }
  postura(p) { const J = this.J, m = J.mode; if (m === 'pronto') return 'surfSenta'; if (m === 'rema' || (m === 'parado' && this.deita > .5)) return J.mergulho > 0 ? 'surfMergulha' : J.v > .55 ? 'surfRema' : 'surfSenta'; if (J.subindo > .42) return 'surfApoio'; if (J.subindo > 0) return 'surfBaixo'; if (m === 'tras') return Math.abs(this.incl) > .3 ? p : 'surfBaixo'; return p; }
  atualiza(dt0, t, real) {
    const J = this.J, dt = dt0 * J.ritmo, m = J.mode, deitado = m === 'rema' || m === 'pronto' || (m === 'parado' && this.deita > .5) || J.subindo > .5; this.deita = suave(this.deita, deitado ? 1 : 0, deitado ? 7 : 11, dt); if (this.deita < .02) this.deita = 0; if (this.deita > .985) this.deita = 1; this.mg = suave(this.mg, J.mergulho > .25 && m === 'rema' ? 1 : 0, 6, dt);
    super.atualiza(dt0, t, real); const T = this.terra, C = this.M.camera; T.position.set(this.p.x + 30 - 60 * Math.sin(this.p.x * .0011), 0, C.p.z - 235); this.onda.userData.u.uMorro.value = 9999; this.coisas(dt, t);
  }
  coisas(dt, t) { // letras, pedras e barbatanas no lugar certo da água
    const J = this.J, usa = { pedra: 0, barbatana: 0 }, viva = J.surfando && J.objs; for (const l in this.pool.letra) this.pool.letra[l].visible = false; for (const k of ['pedra', 'barbatana']) for (const o of this.pool[k]) o.visible = false; if (!viva) return;
    for (const o of J.objs) { const a = o.x - J.w_.xb, c = J.cObj(o), f = forma(a, J.P), alt = Math.min(f.ang, 150 * G) * f.r, q = o.mar ? J.piso(a, 'tras', o.mar, J.agua) : J.piso(a, 'frente', c, J.agua), N = V(...q.N), p = V(o.x, q.y, q.z); let m;
      if (o.tipo === 'letra') { m = this.pool.letra[o.l]; m.position.copy(p).addScaledVector(N, .75).add(V(0, .12 * Math.sin(t * 3.2), 0)); m.scale.setScalar(1.75 + .14 * Math.sin(t * 5)); m.visible = true; if (dt > 0 && Math.random() < dt * 14) this.agua.solta({ p: m.position, v: V(0, .6, 0), abre: .9, n: 1, vida: .7, tam: .05, cor: '#ffe14a', grav: .5, alfa: .9 }); continue; }
      m = this.pool[o.tipo][usa[o.tipo]++]; if (!m) continue; m.visible = true; m.position.copy(p).addScaledVector(N, o.tipo === 'pedra' ? .04 : .02); if (o.tipo === 'pedra') m.rotation.y = o.x; else { const T = V(...q.T), Z = V().crossVectors(T, N); m.quaternion.setFromRotationMatrix(this.m4.makeBasis(T, N, Z)); }
      if (dt > 0 && Math.random() < dt * (o.tipo === 'pedra' ? 60 : 26)) this.agua.solta({ p: p.clone().add(V((Math.random() - .5) * .9, .05, .25)), v: V(-.6, o.tipo === 'pedra' ? 1.5 : .6, .5), abre: .5, n: this.M.movel ? 1 : 3, vida: .7, tam: .07, cor: ['#ffffff', '#e6f3f0'], alfa: .6, grav: 4.5, freio: .5 }); }
  }
  respinga(dt, f, anda) {
    super.respinga(dt, f, anda); if (dt <= 0) return; const J = this.J, k = this.k, m = this.M.movel ? .5 : 1; if (J.mode === 'tras') { const n = 260 * dt * m * clamp(J.v / 9, .2, 1.2) * (.6 + Math.abs(J.om)); this.agua.solta({ p: this.p.clone().addScaledVector(this.h, -.6 * k), v: this.h.clone().multiplyScalar(J.v * .35).add(V(0, .9, 0)), abre: .55, n: (n | 0) + (Math.random() < n % 1 ? 1 : 0), vida: .9, tam: .035 * k, cor: ['#ffffff', '#e6f3f0'], alfa: .65, grav: 4.2, freio: .8, caixa: .06 }); }
    else if (J.mode === 'rema' && J.v > .6 && Math.random() < dt * 9 * J.v * m) this.agua.solta({ p: this.p.clone().addScaledVector(this.h, (Math.random() - .4) * .9 * k).add(V(0, .03, 0)), v: V(0, .8, 0), abre: .45, n: 4, vida: .5, tam: .03 * k, cor: '#ffffff', alfa: .7, grav: 5 });
  }
  // câmera da areia: de frente, um pouco acima da crista, com o horizonte sempre à vista. No tubo ela entra junto
  filma(dt, real, f) {
    const J = this.J, C = this.M.camera, p = this.p, a = J.a, P = J.P, m = J.mode, demo = m === 'demo', H = P.H, gig = clamp((J.d.esc - 1.3) / 1.6, 0, 1), saindo = !J.emTubo && (this.tc || 0) > .5 && J.saiu < 2 && a < 3; { const quer = !demo && ((J.emTubo && J.tubo > .15) || saindo) ? 1 : 0; this.tv = suave(this.tv || 0, this.queda ? -2.4 : quer ? 1.1 : -1.5, 5, dt); this.tc = clamp((this.tc || 0) + this.tv * dt, 0, 1); if (this.tc <= 0 || this.tc >= 1) this.tv = 0; }
    const rap = clamp((J.v - 7) / 9, 0, 1), dist = lerp(8.6, 5.2, gig) + rap * .9, s = m === 'tras' || (m === 'rema' && J.zona === 'tras') || (m === 'parado' && J.zona === 'tras') ? J.s : 0, longe = m === 'rema' && J.zona === 'frente' ? ss(-1, -14, J.w) : 0, sobre = ss(0, 2, s) * (1 - ss(9, 14, s)), lado = Math.cos(J.dir);
    this.fx = suave(this.fx ?? 1, m === 'ride' || demo ? 1 : m === 'tras' ? lado * .8 : .1, 1.6, dt); const alto = Math.max(H * 1.06 + .35, p.y + .7), fora = V(p.x + this.fx * 1.0 - 1.4, lerp(lerp(alto, 3.1, longe), 7.2, sobre), p.z + dist + (s ? 0 : (1 - longe) * .9)), al = V(p.x + this.fx * 1.7, lerp(lerp(H * .50 + p.y * .12, 1.35, longe), p.y + .3, Math.max(sobre, s ? .6 : 0)), Math.min(p.z, 1.5) * 1 - .3); if (longe) al.z = p.z - .3; if (s > 10) { fora.y = lerp(fora.y, 3.1, ss(10, 15, s)); al.y = lerp(al.y, 1.35, ss(10, 15, s)); }
    if (J.air) { const h = Math.max(0, p.y - H * .8); fora.y += h * .75; al.y += h * .80; fora.z -= .8; } if (this.queda) { fora.set(p.x - .6, Math.max(2.4, p.y * .6 + 2), Math.max(p.z, 2) + 7.4); al.set(p.x + .3, Math.max(.7, p.y * .8), p.z); }
    let fov = lerp(43, 39, gig) + rap * 4, rola = clamp(-this.incl * .05, -.05, .05); const k = this.tc * this.tc * (3 - 2 * this.tc);
    if (k > 0) { const ac = Math.max(a - 2.2 * Math.max(.8, this.k * .8), J.f ? f.fim + .9 : -4), g = forma(ac, P), dentro = V(ac + J.w_.xb, lerp(p.y + .5 * this.k, g.ry, .5), g.zc + g.rz * .12), alD = V(p.x + 2, lerp(p.y + .5 * this.k, g.ry, .35), lerp(p.z, g.zc, .45)), arco = Math.sin(Math.PI * k); fora.lerp(dentro, k); al.lerp(alD, k); fora.x += arco * 3.4; al.x -= arco * 1.2; fov = lerp(fov, 74, k); rola += Math.sin(this.M.t * .9) * .02 * k; }
    if (demo) { const q = Math.sin(this.M.t * .11); fora.x += q * 1.6; fora.z += 2; fov = 44; }
    if (m === 'pronto') { this.camT = Math.min(1, (J.tPronto || 0) / 2); const q = 1 - this.camT * this.camT * (3 - 2 * this.camT); fora.x += 9 * q; fora.y += 4.5 * q; fora.z += 9 * q; al.y += .6 * q; } else J.tPronto = 0;
    if (gig && !J.air && !this.queda && m !== 'pronto') { const q = gig * .75 * (1 - k) * (1 - Math.max(sobre, longe)); fora.y = lerp(fora.y, p.y + 2.0, q); al.y = lerp(al.y, p.y + .9, q); }
    C.pos.copy(fora); C.alvo.copy(al); C.fov = fov; C.rola = rola; C.macia = 0;
    // suaviza em relação ao surfista (x) para nunca ficar para trás
    const X = p.x, L = this.loc ??= { p: V(), a: V() }, pl = C.pos.clone().setX(C.pos.x - X), at = C.alvo.clone().setX(C.alvo.x - X), v = m === 'pronto' ? 9 : lerp(3.6, 7.5, k) + Math.sin(Math.PI * k) * 3; if (this.corte) { L.p.copy(pl); L.a.copy(at); this.corte = false; C.f = C.fov; C.r = C.rola; } else { L.p.lerp(pl, 1 - Math.exp(-v * Math.max(dt, 0))); L.a.lerp(at, 1 - Math.exp(-v * 1.5 * Math.max(dt, 0))); }
    C.pos.copy(L.p).setX(L.p.x + X); C.alvo.copy(L.a).setX(L.a.x + X); C.pos.y = Math.max(C.pos.y, .5); C.p.copy(C.pos); C.a.copy(C.alvo);
  }
  sons() {
    const J = this.J, m = J.mode; if (!S.pronto) return; if (m === 'demo' || m === 'parado') return super.sons(); if (m === 'ride' || m === 'air') return super.sons();
    const perto = J.zona === 'frente' ? ss(-24, -1, J.w) : ss(22, 1, J.s); S.ambiente('mar', .20 + .42 * perto, 300 + 380 * perto); S.ambiente('agua', m === 'tras' ? .05 + .02 * J.v : .02 + .02 * J.v, 900 + 160 * J.v); S.ambiente('vento', .07, 420); S.abafar(this.mg > .4 ? .75 : 0);
  }
}
