// FOOT BAG 3D: gramado à beira da baía, com a ponte ao fundo. As regras ficam em footbag.js.
import { CenaBase, V, Q, Y, PI, S, suave, clamp, lerp, HORAS } from './cena-base.js';
import { Atleta, POSTURAS } from '../motor/atleta.js';
import { Mundo, chao, morros, cidade, arvore, pinheiro, arbusto, tufo, banco, poste, tenda, bandeirinhas, pedra, malha, bloco, tubo, corV } from '../motor/mundo.js';
import { criaMar } from '../motor/cenarios.js';
import { Mat, junta, onde, sorte } from '../motor/texturas.js';
import { Torcida } from '../motor/efeitos.js';
import { Bolinha } from '../motor/equipo.js';

Object.assign(POSTURAS, {
  fbPronto: { qd: [.10, 0, 0], lo: [.08, 0, 0], pe: [.02, 0, 0], ca: [-.10, 0, 0], b: [.62, -.70, .20], a: [.55, -.30, .70], c: [.18, -.94, .28], n: [.04, -.95, -.26], t: [0, .25] },
  fbPe: { qd: [-.04, 0, 0], lo: [.10, 0, 0], pe: [.06, 0, 0], ca: [.10, 0, 0], b: [.88, -.10, .20], a: [.80, .30, .30], c: [.10, -.97, .18], n: [.03, -.96, -.18], t: [0, .25] },
  fbAlto: { qd: [-.18, 0, 0], lo: [-.06, 0, 0], pe: [.02, 0, 0], ca: [.06, 0, 0], b: [.92, .20, -.10], a: [.86, .45, .10], c: [.08, -.98, .08], n: [.03, -.98, -.12], t: [.35, .2] },
  fbAtras: { qd: [.30, .35, 0], lo: [.10, .20, 0], pe: [0, .25, 0], ca: [-.05, .5, 0], b: [.86, .10, .20], a: [.80, .40, .30], c: [.12, -.96, .16], n: [.03, -.95, -.22], t: [0, .25] },
  fbJoelhoE: { qd: [-.06, 0, 0], lo: [.06, 0, 0], ca: [.10, 0, 0], b: [.86, -.10, .15], a: [.78, .35, .30], cE: [.10, .02, .99], nE: [.05, -.95, -.25], cD: [-.08, -.98, .14], nD: [-.03, -.97, -.18], tE: [.5, .05], tD: [0, .2] },
  fbJoelhoD: { qd: [-.06, 0, 0], lo: [.06, 0, 0], ca: [.10, 0, 0], b: [.86, -.10, .15], a: [.78, .35, .30], cD: [-.10, .02, .99], nD: [-.05, -.95, -.25], cE: [.08, -.98, .14], nE: [.03, -.97, -.18], tD: [.5, .05], tE: [0, .2] },
  fbPeito: { qd: [.12, 0, 0], lo: [-.34, 0, 0], pe: [-.40, 0, 0], ca: [.10, 0, 0], b: [.80, -.20, -.50], a: [.80, .10, .30], c: [.16, -.80, .56], n: [.04, -.82, -.56], t: [0, .25] },
  fbCabeca: { qd: [.06, 0, 0], lo: [.04, 0, 0], pe: [-.04, 0, 0], ca: [-.30, 0, 0], b: [.80, -.20, .40], a: [.60, .20, .75], c: [.10, -.96, .20], n: [.03, -.90, -.40], t: [.6, .1] },
});

// ponte pênsil vermelha
function ponte() {
  const P = [], c = '#f0502e', H = 46, y0 = 15; for (const x of [-62, 62]) for (const z of [-3.4, 3.4]) { P.push(bloco(x, H / 2, z, 3.6, H, 2.4, c)); for (const y of [20, 29, 38, 45]) P.push(bloco(x, y, 0, 2.8, 2, 7, '#e24524')); P.push(bloco(x, 1, z, 7, 4, 5, '#e8e2d4')); } P.push(bloco(0, y0, 0, 330, 1.3, 8, c), bloco(0, y0 + 1.4, 3.9, 330, .25, .2, '#ff7a52'), bloco(0, y0 - 1.6, 0, 330, .5, 5, '#d84020'));
  const cabo = x => { const a = Math.abs(x); return a < 62 ? 18 + (H - 18) * (a / 62) ** 2 : H - (H - y0) * Math.min(1, (a - 62) / 92) ** .85; }; for (const z of [-3.6, 3.6]) { for (let x = -154; x < 154; x += 4) P.push(tubo(V(x, cabo(x), z), V(x + 4, cabo(x + 4), z), .42, c, 6)); for (let x = -150; x < 152; x += 6) if (cabo(x) > y0 + 1) P.push(tubo(V(x, y0, z), V(x, cabo(x), z), .12, '#ff7a52', 4)); } return junta(P);
}

export class FootBagCena extends CenaBase {
  mundo() {
    const M = this.M, J = this.J, W = this.W = Mundo(M, { hora: HORAS[J.idx % 3], raio: 9, nevoa: [90, 420] }), c = W.c, r = sorte(11 + J.idx), vf = corV(.9), vd = corV(.85, { side: THREE.DoubleSide });
    { const g = new THREE.PlaneGeometry(240, 74, 100, 50); g.rotateX(-PI / 2); const p = g.attributes.position, C = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 3; p.setZ(i, z); p.setY(i, z < -16 ? -(((z + 16) / 12) ** 2) * .30 + Math.sin(x * .12) * .05 : Math.max(0, Math.hypot(x * .5, z) - 8) * .004 * Math.sin(x * .3)); const k = .88 + .12 * Math.sin(x * .25) * Math.cos(z * .3); C.push(k, k, k * .85); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); c.add(malha(g, Mat('grama', { rx: 80, ry: 25, rugoso: .97, relevo: .8, vertexColors: true }), 0, 1)); }
    this.mar = criaMar({ sol: W.dir, praia: -26, tam: 520, raso: '#39c6d6', fundo: '#1478c4' }); c.add(this.mar);
    // pracinha redonda onde ele joga
    { const g = new THREE.CircleGeometry(1, 72), mt = Mat('concreto', { rx: 5, ry: 2.4, cor: '#fff0d8' }); mt.color.multiplyScalar(1.7); const m = malha(g, mt, 0, 1); m.rotation.x = -PI / 2; m.scale.set(9.4, 4.3, 1); m.position.y = .024; c.add(m); const q = malha(new THREE.RingGeometry(.955, 1, 72), new THREE.MeshStandardMaterial({ color: ['#ff7a4a', '#12b5c9', '#e0348c'][J.idx % 3], roughness: .7, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 1); q.rotation.x = -PI / 2; q.scale.copy(m.scale); q.position.y = .03; c.add(q); }
    const po = malha(ponte(), corV(.7), 0, 0); po.position.set(-38, 0, -150); po.rotation.y = .16; po.userData.semAO = true; c.add(po); morros(W, { z: -205, alt: 34, larg: 520, n: 15, tons: ['#7fb86a', '#92c67c', '#6aa862'] }); cidade(W, { x: 130, z: -190, larg: 120, n: 16, alt: 52 });
    const A = [0, 1].map(() => arvore(r, W.leve)), L = []; for (const [x, z, s] of [[-13, -8, 1.1], [-19, -3, 1.2], [-25, -11, 1.3], [14, -9, 1.15], [20, -4, 1.25], [27, -10, 1.3], [-33, -6, 1.2], [35, -7, 1.3]]) L.push([x, 0, z, r() * 6, s]); W.fila(A[0], vf, L.filter((_, i) => i % 2)); W.fila(A[1], vf, L.filter((_, i) => !(i % 2))); W.fila(pinheiro(r), vf, [[-16, 0, -13, 0, 1.1], [17, 0, -14, 1, 1.2], [-22, 0, -15, 2, 1.3], [31, 0, -14, 3, 1.1]]);
    W.fila(arbusto(r, undefined, ['#ff7ab0', '#ffd21f', '#ffffff']), vf, Array.from({ length: 24 }, (_, i) => { const a = i / 24 * PI * 2; return [Math.cos(a) * (11 + r() * 3), 0, Math.sin(a) < .2 ? Math.sin(a) * 7.5 - 1 : 99, r() * 6, .8 + r() * .5]; }).filter(q => q[2] < 50)); W.fila(tufo(r), vd, Array.from({ length: W.leve ? 260 : 620 }, () => { const a = r() * 6.28, d = 1.02 + r() * r() * 1.1; return [Math.cos(a) * 9.6 * d, 0, Math.sin(a) * 4.5 * d, r() * 6, .7 + r() * .9]; }), { sombra: 0 });
    W.fila(banco(), vf, [[-5.5, 0, -5.4, .15, 1.1], [5.6, 0, -5.4, -.15, 1.1]]); W.fila(poste(), vf, [[-9.5, 0, -5.2, 0, 1], [9.5, 0, -5.2, 0, 1]]); bandeirinhas(W, V(-9.5, 4.6, -5.2), V(9.5, 4.6, -5.2), 26, .8); W.poe(tenda('#ff5a3c', '#ffffff'), vd, -11.5, 0, -5.6, .3); W.poe(tenda('#1fa6e0', '#ffd21f'), vd, 11.8, 0, -5.8, -.3);
    // turma: gente sentada na grama e amigos em pé
    const G = []; for (let i = 0; i < 30; i++) { const a = PI + i / 29 * PI, d = 1.12 + (i % 2) * .13; if (Math.abs(Math.cos(a)) * 10 > 4 && Math.abs(Math.cos(a)) * 10 < 7.4) continue; G.push({ x: Math.cos(a) * 8.6 * d, y: -.06, z: Math.sin(a) * 4.6 * d, r: Math.atan2(-Math.cos(a), -Math.sin(a) * 1.5) }); } const t = Torcida(G, { leve: W.leve }, junta, onde); c.add(t); this.torcida = [t];
    this.amigos = [{ sexo: 'ela', roupa: ['camisa', 'short', 'tenis'], cabelo: 'longo', cores: { pele: '#6b4128', cabelo: '#1a120c', camisa: '#ffd21f', detalhe: '#ffffff', short: '#e0348c', tenis: '#ffffff' } }, { sexo: 'ele', roupa: ['regata', 'short', 'tenis'], chapeu: 'bone', cabelo: 'curto', cores: { pele: '#f0bd98', camisa: '#2fb56a', detalhe: '#ffffff', short: '#20345c', chapeu: '#ff5a2a', tenis: '#e5322d' } }, { sexo: 'ela', roupa: ['regata', 'calca', 'tenis'], cabelo: 'rabo', cores: { pele: '#d99a72', cabelo: '#b5502a', camisa: '#1fa6e0', detalhe: '#ffffff', short: '#f4f6fa', tenis: '#ff7ab0' } }].map((o, i) => { const a = new Atleta({ ...o, leve: true }); a.raiz.position.set([-3.6, 3.4, 4.7][i], .02, [-3.9, -3.9, -3.6][i]); a.raiz.rotation.y = [.5, -.5, -.6][i]; c.add(a.raiz); a.ir('parado'); return a; });
    const a = this.a = new Atleta({ sexo: 'ele', roupa: ['camisa', 'short', 'tenis'], cabelo: 'espetado', numero: 11, leve: W.leve, meia: .16, cores: { pele: '#d99a72', cabelo: '#c9822a', camisa: '#ff7a1e', detalhe: '#ffffff', short: '#1b55c4', tenis: '#ffffff', sola: '#e5322d', olho: '#3a78b8' } }); c.add(a.raiz); this.bola = Bolinha(.10); c.add(this.bola);
  }
  reinicia() { this.z = .3; this.zA = .3; this.lev = [0, 0]; this.pw = 0; this.yaw = 0; this.a.ir('fbPronto', .01); S.local('rua'); this.H.semPlacar(); this.rastro.desliga(); this.brasa = false; this.soltaPes(this.a); }
  ouvidos() {
    const b = () => V(this.J.b.x, this.J.b.y, this.z); return this.comuns({
      impulso: () => { }, truque: () => S.assobio(0, .5), segurou: () => { S.mao(0, .4); },
      tocou: (tipo, q, perf) => { S.chute(0, .4 + q * .6); this.luz.solta({ p: b(), abre: 2.2, n: perf ? 10 : 4, vida: .35, tam: .035, cor: perf ? ['#ffe14a', '#ffffff'] : '#ffffff', grav: 4, ganho: 1.1 }); if (tipo === 'pe' || tipo === 'pealto') this.poeira(V(this.J.p.x, .05, .2), 3, ['#ffffff', '#e8dcc0'], .5); if (perf) { S.perfeito(Math.min(9, this.J.seq)); this.choque.solta(b(), { cor: '#ffe14a', raio: .34, dur: .28 }); this.M.camera.aproxima(.10); } if (this.J.mult >= 3 && !this.brasa) { this.brasa = true; this.rastro.liga(.9); } },
      fanfarra: () => { S.perfeito(9); this.papel(V(-2.5, .5, -2), 50); this.papel(V(2.5, .5, -2), 50); this.M.cameraLenta(.45, .5); }, pouso: () => { S.mao(0, .7); this.poeira(V(this.J.b.x, .05, this.z), 10, ['#ffffff', '#e8dcc0'], .6); this.rastro.desliga(); this.brasa = false; }, solo: () => { S.mao(0, .7); S.vibra(.12); this.poeira(V(this.J.b.x, .05, this.z), 12, ['#ffffff', '#e8dcc0'], .6); this.M.camera.treme(.15); this.rastro.desliga(); this.brasa = false; }, outra: () => S.assobio(0, .5),
    });
  }
  quadro(dt, t, real) {
    const J = this.J, a = this.a, b = J.b, p = J.p, A = p.anim, m = J.modo, se = J.segura; let pose = 'fbPronto', pw = 0, al = null, qual = this.qual ?? 1, joelho = null;
    const falta = b.vy < 0 || m !== 'joga' ? Math.max(0, (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * J.d.G * Math.max(0, b.y - .25)))) / J.d.G) : 9, dx = b.x - p.x, perto = Math.abs(dx) < J.d.alcance + .35;
    // bolinha: um pouco à frente do corpo; calcanhar passa por trás
    if (A && A.tipo === 'calcanhar' && A.t < .2) this.zA = -.30; else if (A && A.t < .06) this.zA = { peito: .22, cabeca: .16, joelho: .40 }[A.tipo] ?? .34; else if (b.vy < 0) this.zA = .32; this.z = suave(this.z, this.zA, 7, dt); const bp = V(b.x, b.y, this.z); this.bola.position.copy(bp); if (dt > 0 && !se) { this.bola.rotation.x += dt * 5; this.bola.rotation.z -= b.vx * dt * 4; } this.rastro.atualiza(dt, bp, this.M.camera.cam);
    // golpe em curso
    if (se) { pose = 'fbPe'; qual = se.dir > 0 ? 0 : 1; pw = 1; al = V(b.x, b.y - .10, .40); this.z = suave(this.z, .50, 14, dt); this.zA = .5; }
    else if (A) { const k = A.t / (A.giro ? .5 : .34), w = k < .25 ? 1 : 1 - (k - .25) / .75; qual = A.tipo === 'cruzado' ? (A.dir > 0 ? 1 : 0) : A.dir > 0 ? 0 : 1; if (A.tipo === 'joelho') pose = qual ? 'fbJoelhoD' : 'fbJoelhoE'; else if (A.tipo === 'peito') pose = 'fbPeito'; else if (A.tipo === 'cabeca') pose = 'fbCabeca'; else { pw = w * w * (3 - 2 * w); const sobe = Math.sin(Math.min(1, k * 1.6) * PI / 2); pose = A.tipo === 'pealto' ? 'fbAlto' : A.tipo === 'calcanhar' ? 'fbAtras' : 'fbPe'; const x = this.cx ?? b.x; al = A.tipo === 'pealto' ? V(x, .42 + .5 * sobe, .48) : A.tipo === 'calcanhar' ? V(p.x + (qual ? .05 : -.05), .46 + .12 * sobe, -.42) : A.tipo === 'cruzado' ? V(x, .40 + .10 * sobe, .30) : V(x, .30 + .16 * sobe, .30); if (A.tipo === 'cruzado') joelho = V(qual ? .9 : -.9, 0, .6); else if (A.tipo === 'pe' || A.tipo === 'parada') joelho = V(qual ? -1 : 1, .1, .5); } if (A.t < .03) { this.cx = b.x; } }
    else if (m === 'joga' && perto && b.vy < 0 && b.y < 1.5 && !(J.volta > 0) && Math.abs(J.inp.x) < .6) { pw = clamp(1 - (b.y - .4) / .9, 0, 1) * .6; qual = dx > 0 ? 0 : 1; al = V(b.x, .20, .30); pose = 'fbPe'; joelho = V(qual ? -.8 : .8, 0, .6); }
    else if (m === 'joga' && Math.abs(p.vx) > 4.2) pose = 'correr'; else if (m === 'joga' && Math.abs(p.vx) > .7) pose = 'lateral'; if (m === 'fim' || m === 'parado') pose = J.tempo <= 0 ? 'festeja' : 'lamenta';
    if (pose !== a.clipe) a.ir(pose, /fb/.test(pose) ? (A ? .05 : .16) : .14); if (pose === 'lateral') a.vel = .7 + Math.abs(p.vx) * .08; this.qual = qual;
    const giro = A && A.giro ? A.t / .5 * PI * 2 * A.dir : 0, lado = pose === 'correr' ? Math.sign(p.vx) * 1.25 : clamp(p.vx * .05, -.3, .3); this.yaw = suave(this.yaw, lado, 11, dt); a.raiz.rotation.y = this.yaw + giro; const pulo = A && A.tipo === 'cabeca' ? Math.sin(Math.min(1, A.t / .34 + .25) * PI) * .20 : 0; a.raiz.position.set(p.x, .025 + Math.max(0, pulo), 0); a.olhar = bp; a.atualiza(dt);
    // pé vai até a bolinha
    this.pw = suave(this.pw, pw, pw > this.pw ? 34 : 13, dt); if (al) this.al = this.al && this.lq === qual ? this.al.lerp(al, clamp(1 - Math.exp(-30 * dt), 0, 1)) : al.clone(); if (this.pw > .02 && this.al && !giro) { const l = this.lq ?? qual; if (al) this.lq = qual; a.raiz.updateMatrixWorld(true); const J0 = l ? 18 : 15, pe = V().setFromMatrixPosition(a.ossos[J0].matrixWorld), q = pe.lerp(this.al.clone().add(V(0, -.02, -.10)), this.pw); a.corpo.worldToLocal(q); q.q = Q().setFromEuler(new THREE.Euler(-.15, (l ? -1 : 1) * .9 * this.pw, (l ? -1 : 1) * .30 * this.pw)); a.resolvePe(l, q, joelho); } else if (al) this.lq = qual;
    // onde a bolinha vai cair
    const vis = m === 'joga' && !se && !(J.volta > .6); if (vis && b.y > .3) { const T = (b.vy + Math.sqrt(Math.max(0, b.vy * b.vy + 2 * J.d.G * Math.max(0, b.y - .25)))) / J.d.G; this.marca.mostra(clamp(b.x + b.vx * T, -7.8, 7.8), .30, clamp(T / 1.1, 0, 1), J.d.alcance + .25); this.marca.m.position.y = .045; this.marca.u.c.value.set(Math.abs(b.x + b.vx * T - p.x) < J.d.alcance + .2 ? '#6dffa0' : '#ffe14a'); } else this.marca.esconde();
    for (const g of this.amigos) { const q = J.torcida > .2 ? 'festeja' : J.seq > 6 ? 'aplaude' : 'parado'; if (g.clipe !== q) g.ir(q, .3); g.olhar = bp; g.atualiza(dt); }
    this.mar.userData.u.uT.value = t; this.W.sol.segue(p.x * .6, 0); S.ambiente('mar', .10, 520); S.ambiente('torcida', .03 + .18 * this.animo); S.ambiente('rodas', 0);
    const C = this.M.camera; C.macia = 3; C.rola = 0; if (m === 'pronto') { C.pos.set(2.6, 1.1, 4.6); C.alvo.set(0, 1.55, 0); C.fov = 44; } else { C.pos.set(p.x * .72 + 1.0, 1.45 + Math.max(0, b.y - 2) * .2, 5.7); C.alvo.set(p.x * .88 + b.x * .06, 1.30 + Math.max(0, b.y - 1.8) * .28, 0); C.fov = 42; }
  }
}
