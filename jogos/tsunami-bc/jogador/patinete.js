// Patinete, bicicleta ou moto elétrica: o jogador pega um parado (ou derruba quem passa) e anda pela ciclofaixa. Com a onda vindo, dá para fugir até o Iate House, no canto sul.
// Tudo é medido ao longo da orla: s = posição na praia, z = distância da água; só o desenho passa pela curva da enseada.
import { ALT, CICLO, orla, lim, sua, mis } from '../cena/mundo.js';
const PI = Math.PI, NORTE = -176, SAIDA = 184;          // entre estes dois pontos dá para descer e andar a pé
export const IATE = { s: 1698, entra: 1650 };
export const NOME = ['a bicicleta', 'o patinete', 'a moto'], MOTIVO = (f, tipo = 1) => [`A onda alcançou ${NOME[tipo]}`, `Faltavam ${f} metros para o Iate House. Pegue ${NOME[tipo]} assim que o mar recuar e use o turbo.`];
export function criarPatinete(cena, cam, C, M, Q, { onda, corpo }) {
  const J = M.jogador, R = () => M.povo.rodas, L = []; let G = null, cur = null;          // L = veículos que o jogador já usou e deixou por aí
  const novo = (tipo, br) => { let v = L.find(q => q !== cur && !q.G.visible && q.tipo === tipo && q.br === br); if (!v) { v = { tipo, br, G: R().veiculo(tipo, br) }; cena.add(v.G); L.push(v); } v.G.visible = true; return v; };
  const volta = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; }, lente = v => { const f = (cam.userData.fov || cam.fov) + v; if (Math.abs(cam.fov - f) > .05) { cam.fov = f; cam.updateProjectionMatrix(); } };
  const TURBO = [25, 26, 27], ANDA = [8.5, 9, 10], MEIO = [.86, .62, .90];          // velocidade e metade do comprimento de cada um
  const K = { tipo: 1, rot: '', emp: 0, lado: 1, ped: 0, giro: 0, on: 0, modo: 'solto', s: 0, z: CICLO, v: 0, dir: 1, turbo: 0, falta: 0, fala: () => {}, cai: () => {} }; let olho = 0, h = 0, cy = 0, ent = 0, inc = 0, tf = 0, espera = 0, tras = 0, re = 0, dv = 0, bat = 0, y = 0, zumbe = 0; const c0 = new THREE.Vector3(), r0 = [0, 0];
  K.ini = () => { if (K.on || K.modo === 'caiu') lente(0); Object.assign(K, { on: 0, modo: 'solto', v: 0, turbo: 0, dir: 1, falta: 0 }); for (const v of L) v.G.visible = false; cur = G = null; K.emp = 0; olho = inc = tf = espera = tras = re = bat = 0; onda.atraso(0); if (M.povo?.jetista) M.povo.jetista.on = 0; };
  // o mais perto, a pé: um parado, um que o jogador deixou, um caído no chão ou alguém passando
  const acha = () => { if (espera > 0 || J.quer || J.sentado > 0 || J.x < NORTE - 6 || J.x > SAIDA + 4) return null; let m = null, d = 1e9; const ve = (x, z, raio, o) => { const e = Math.hypot(J.x - x, J.z - z); if (e < raio && e < d) { d = e; m = o; } }, F = R();
    for (const v of L) if (v.G.visible) ve(v.s, v.z, 2.3, { v, tipo: v.tipo }); for (const q of F.PP) if (!q.fora && q.s < SAIDA) ve(q.x, q.z, 2.3, { q, tipo: 1 }); for (const q of F.PB) if (!q.fora) ve(q.x, q.z, 2.3, { q, tipo: 0 });
    for (const q of M.motosPar) if (!q.m.userData.fora.has(q.i) && !q.c.varrido && !(q.moca && F.ocMoca[1].est === 'calma')) ve(q.x, q.z, 2.3, { mt: q, tipo: 2, br: q.br });
    for (const p of F.V) { if (p.larg && !p.larg.fora && p.larg.y < 9) ve(p.larg.x, p.larg.z, 2.2, { l: p.larg, tipo: p.pat, br: p.br }); else if (p.est === 'calma' && !p.some && !(p.queda >= 0) && Math.abs(p.s) < 175) ve(p.x, p.z, 2.4, { p, tipo: p.pat, br: p.br }); } return m; };
  K.perto = () => { if (K.on || K.modo !== 'solto') return false; const m = acha(); if (m) K.rot = (m.p ? 'Derrubar e pegar ' : 'Pegar ') + NOME[m.tipo]; return !!m; };
  // andando: quem está ao lado, ao alcance do braço
  K.vizinho = () => { if (!K.on) return null; let m = null, d = 9; for (const p of R().V) { if (p.est !== 'calma' || p.some || p.queda >= 0) continue; const e = Math.abs(p.s - K.s), l = Math.abs(p.zl - K.z); if (e < 1.7 && l < 1.6 && e + l < d) { d = e + l; m = p; } } return m; };
  K.empurra = () => { const p = K.vizinho(); if (!p || K.emp > 0) return false; const o = Math.sign(p.zl - K.z) || 1; K.emp = 1; K.lado = o * K.dir; R().derruba(p, o); J.tranco = Math.max(J.tranco, .3); return true; };
  const rumo = a => a - K.dir * PI / 2;
  K.monta = () => { const m = acha(); if (!m) return; K.tipo = m.tipo; if (m.v) { cur = m.v; K.s = cur.s; K.z = cur.z; h = cur.h; } else { cur = novo(m.tipo, m.br ? 1 : 0); const q = m.q || m.mt || m.l || m.p; K.s = q.x; K.z = q.z; h = q.yaw; if (m.q) R().pega(m.q); if (m.l) m.l.fora = 2; if (m.p) { R().derruba(m.p, Math.sign(m.p.z - J.z) || 1, 1); J.tranco = .5; } if (m.mt) { m.mt.m.userData.fora.add(m.mt.i); m.mt.m.setMatrixAt(m.mt.i, new THREE.Matrix4().makeScale(0, 0, 0)); m.mt.m.instanceMatrix.needsUpdate = true; m.mt.c.varrido = true; } } G = cur.G; K.on = 1; K.v = 0; K.turbo = 0; const olha = -Math.sin(J.yaw); K.dir = M.fuga || Math.abs(olha) < .35 ? 1 : Math.sign(olha); ent = 0; olho = 0; cy = J.yaw; c0.copy(cam.position); r0[0] = cam.rotation.x; J.v = [0, 0]; J.pit = 0; J.tv = -1; J.vira = 0; corpo.mao.visible = false; G.visible = true; espera = .5; C.correr = !!M.fuga; M.som?.('ei', J.x, J.z, .01); K.fala(M.fuga ? 'Para o Iate House! Acelere e use o turbo!' : 'Acelere e siga pela ciclofaixa. No fim dela fica o Iate House.', 5); };
  K.podeDescer = () => K.on && K.s < SAIDA && K.s > NORTE - 4;
  K.desce = () => { if (!K.podeDescer() || espera > 0) return; K.on = 0; K.v = K.turbo = 0; lente(0); M.povo.jetista.on = 0; corpo.mao.visible = true; espera = .8; const vira = K.dir * -PI / 2; K.z = lim(K.z, 82.9, 85.6); poe(0); Object.assign(cur, { s: K.s, z: K.z, h }); cur = null; Object.assign(J, { x: K.s, z: 81.6, yaw: vira + olho, pit: -.03, v: [0, 0], tv: -1, vira: 0, quer: 0, sentado: 0, y: ALT.calcada }); C.correr = !!M.fuga; };
  K.acelera = () => { if (!K.on) return; K.turbo = K.turbo ? 0 : 1; if (K.turbo) { C.correr = true; M.som?.('turbo', J.x, J.z, .7); } };
  K.vira = () => { if (K.on && !(dv > 0)) { dv = 1; K.dir *= -1; K.v *= .3; K.turbo = 0; } };
  K.olha = () => { if (K.on && tras <= 0) tras = 1.5; };
  const poe = r => { const [x, z, a] = orla(K.s, K.z); G.position.set(x, ALT.calcada, z); G.rotation.set(0, h + a, r); return [x, z, a]; };
  K.solta = () => { K.on = 0; cur = null; lente(0); M.povo.jetista.on = 0; };
  K.atualiza = (dt, t) => {
    espera -= dt; const T = onda.T; onda.atraso(M.fuga && K.on ? dt * .5 : K.on || K.modo === 'caiu' ? 0 : -dt * .5);
    if (K.modo === 'caiu') { J.tl += dt; const k = J.tl; [J.x, J.z] = orla(K.s, K.z += Math.max(6, onda.vel) * .5 * dt); cam.position.set(J.x + Math.sin(k * 1.7) * .8, ALT.calcada + 1.6 + Math.sin(k * 2.1) * 1.1, J.z); cam.rotation.set(Math.sin(k * 2.3) * .7, cy + k * 1.1, Math.sin(k * 1.9) * 1.1 + k * .4); return; }
    if (T > 0) for (const v of L) if (v !== cur && v.G.visible && onda.frente(v.s) > v.z) v.G.visible = false; if (!K.on) return;
    let [ex, ey] = C.eixos(); if (!C.correndo() && ey > .2) K.turbo = 0; const freia = ey > .35, gas = !freia && (C.correndo() || ey < -.2 || !!K.turbo), tb = K.turbo && gas ? 1 : 0; tf += (tb - tf) * Math.min(1, dt * 2); if (freia) K.turbo = 0;
    // freio até parar e, se continuar segurando, dá meia-volta
    re = freia && K.v < .3 ? re + dt : 0; if (re > .7) { re = -1.5; K.vira(); } dv = Math.max(0, dv - dt * 1.4);
    const fim = K.dir > 0 ? IATE.s - K.s : K.s - NORTE, quer = Math.min(gas ? tb ? TURBO[K.tipo] : ANDA[K.tipo] : freia ? 0 : Math.max(0, K.v - 3 * dt), Math.sqrt(Math.max(0, fim - .4) * 14)); K.v += (quer - K.v) * Math.min(1, dt * (quer > K.v ? tb ? 1.5 : 1.1 : freia ? 2.6 : quer < K.v - 6 ? 2.4 : 5)); if (K.v < .05 && quer < .05) K.v = 0;
    const bebado = J.tont * (Math.sin(t * .9) + .5 * Math.sin(t * 1.9)) * .5; ex = lim(ex + bebado, -1, 1); const lado = ex * lim(K.v / 3) * (1.5 + tf * .9); K.s = lim(K.s + K.dir * K.v * dt, NORTE - 1, IATE.s); K.z = lim(K.z + K.dir * lado * dt, 82.85, 85.75); if (Math.abs(ex) < .12) K.z += (CICLO - K.z) * Math.min(1, dt * .8 * lim(K.v / 3));   // sem comando, volta para o meio da faixa
    // só bate quando encosta de verdade: roda com roda. De leve, freia atrás da pessoa; com força, ela cai. De lado, só raspa o guidão
    bat -= dt; for (const p of R().V) { if (p.est !== 'calma' || p.some || p.queda >= 0) continue; const e = (p.s - K.s) * K.dir, l = Math.abs(p.zl - K.z), perto = MEIO[K.tipo] + MEIO[p.pat] - .14, deles = p.vv * p.dir * K.dir, rel = K.v - deles;
      if (l < .33 && e > 0 && e < perto && rel > 0) { const o = Math.sign(p.zl - K.z) || 1; if (rel > 7) { R().derruba(p, o); K.v *= .5; J.tranco = .8; bat = .6; } else { if (bat < 0) { bat = 1; J.tranco = .3; M.som?.('ei', p.x, p.z, .4); } K.v = Math.max(0, deles); K.s = p.s - K.dir * perto; if (gas) K.z = lim(K.z - o * dt * 1.1, 82.85, 85.75); } }
      else if (l < .47 && Math.abs(e) < .45 && bat < 0) { bat = .9; J.tranco = Math.max(J.tranco, .22); K.z += (K.z > p.zl ? 1 : -1) * .07; M.som?.('ei', p.x, p.z, .25); } }
    const [mx, mz, a] = orla(K.s, K.z); inc += (-ex * .16 * lim(K.v / 6) - inc) * Math.min(1, dt * 5); const alvoH = rumo(0) - ex * .16 * lim(K.v / 4); h += volta(alvoH - h) * Math.min(1, dt * 6); y = ALT.calcada + Math.abs(Math.sin(t * 17)) * .004 * lim(K.v / 8); poe(inc); G.position.y = y;
    K.emp = Math.max(0, K.emp - dt / .5); K.giro += K.v * dt / .335; K.ped += dt * (K.v > .4 ? 2 + Math.min(K.v, 14) * .75 : 0); G.userData.gira?.(K.giro, K.ped); R().conduz(M.povo.jetista, { tipo: K.tipo, ped: K.ped, emp: K.emp, lado: K.lado, x: mx, y, z: mz, yaw: h + a, inc, t, v: K.v }); K.falta = Math.max(0, Math.round((IATE.s - K.s) / 10) * 10);
    if (K.v > 1 && K.tipo && (zumbe -= dt) < 0) { zumbe = .42; M.som?.('motorzinho', J.x, J.z, .16 + .16 * tf, { ritmo: .8 + K.v / 26 }); }
    // câmera atrás e um pouco acima
    olho -= C.dx * .0034; J.pit = lim(J.pit - C.dy * .0034, -.5, .7); if (C.dx === 0) olho -= olho * Math.min(1, dt * .8); olho = lim(olho, -2.8, 2.8); C.dx = C.dy = 0; tras -= dt; const vt = tras > 0 ? PI * .93 : 0; ent = Math.min(1, ent + dt / .8);
    cy += volta(rumo(a) + olho + vt - cy) * Math.min(1, dt * (tras > -.5 && tras < 1.5 ? 9 : 5)); J.tranco = Math.max(0, J.tranco - dt * 2); const e = sua(0, 1, ent), l = (cam.aspect < 1 ? 3.9 : 3.3) + tf * .9, tre = J.tranco * J.tranco * .04 + .0012 * tf, alt = y + 2.25; cam.position.set(mis(c0.x, mx + Math.sin(cy) * l, e), mis(c0.y, alt, e), mis(c0.z, mz + Math.cos(cy) * l, e)); cam.rotation.set(mis(r0[0], -.16 + J.pit * .8, e) + Math.sin(t * 41) * tre, cy + Math.sin(t * 37 + 1) * tre, inc * .25 + J.tont * .1 * Math.sin(t * .91)); lente(11 * tf);
    J.x = mx; J.z = mz; J.y = y; J.yaw = cy; J.vira = 0; J.corre = J.anda = 0;
    if (T > 0 && onda.frente(K.s) - .8 > K.z) { K.on = 0; K.modo = 'caiu'; G.visible = false; cur = null; M.povo.jetista.on = 0; lente(0); J.tl = 0; K.cai(); } };
  Object.defineProperty(K, 'agua', { get: () => K.z - onda.frente(K.s) }); K.ini(); return K;
}
