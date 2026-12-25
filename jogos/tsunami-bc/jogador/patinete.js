// Patinete azul: pega um dos estacionados no calçadão e anda pela ciclofaixa. Com a onda vindo, dá para fugir até o Iate House, no canto sul.
// Tudo é medido ao longo da orla: s = posição na praia, z = distância da água; só o desenho passa pela curva da enseada.
import { ALT, CICLO, orla, lim, sua, mis } from '../cena/mundo.js';
import { geoPatinete } from '../gente/rodas.js';
const PI = Math.PI, NORTE = -176, SAIDA = 184;          // entre estes dois pontos dá para descer e andar a pé
export const IATE = { s: 1698, entra: 1650 };
export const MOTIVO = f => ['A onda alcançou o patinete', `Faltavam ${f} metros para o Iate House. Pegue o patinete assim que o mar recuar e use o turbo.`];
export function criarPatinete(cena, cam, C, M, Q, { onda, corpo }) {
  const J = M.jogador, G = new THREE.Mesh(geoPatinete(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .1 })); G.castShadow = true; G.frustumCulled = false; G.visible = false; G.rotation.order = 'YXZ'; cena.add(G);
  const volta = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; }, lente = v => { const f = (cam.userData.fov || cam.fov) + v; if (Math.abs(cam.fov - f) > .05) { cam.fov = f; cam.updateProjectionMatrix(); } };
  const K = { on: 0, modo: 'solto', s: 0, z: CICLO, v: 0, dir: 1, turbo: 0, falta: 0, fala: () => {}, cai: () => {} }; let olho = 0, h = 0, cy = 0, ent = 0, inc = 0, tf = 0, espera = 0, tras = 0, re = 0, dv = 0, bat = 0, y = 0, zumbe = 0; const c0 = new THREE.Vector3(), r0 = [0, 0];
  K.ini = () => { if (K.on || K.modo === 'caiu') lente(0); Object.assign(K, { on: 0, modo: 'solto', v: 0, turbo: 0, dir: 1, falta: 0 }); G.visible = false; olho = inc = tf = espera = tras = re = bat = 0; onda.atraso(0); if (M.povo?.jetista) M.povo.jetista.on = 0; };
  // o mais perto, a pé: um dos estacionados ou o que o jogador já largou
  const acha = () => { if (espera > 0 || J.quer || J.sentado > 0 || J.x < NORTE - 6 || J.x > SAIDA + 4) return null; let m = null, d = 2.3; if (G.visible) { const e = Math.hypot(J.x - K.s, J.z - K.z); if (e < d) { d = e; m = K; } } for (const q of M.povo.rodas.PP) { if (q.fora || q.s > SAIDA) continue; const e = Math.hypot(J.x - q.x, J.z - q.z); if (e < d) { d = e; m = q; } } return m; };
  K.perto = () => !K.on && K.modo === 'solto' && !!acha();
  const rumo = a => a - K.dir * PI / 2;
  K.monta = () => { const q = acha(); if (!q) return; if (q !== K) { M.povo.rodas.pega(q); K.s = q.x; K.z = q.z; h = q.yaw; } K.on = 1; K.v = 0; K.turbo = 0; const olha = -Math.sin(J.yaw); K.dir = M.fuga || Math.abs(olha) < .35 ? 1 : Math.sign(olha); ent = 0; olho = 0; cy = J.yaw; c0.copy(cam.position); r0[0] = cam.rotation.x; J.v = [0, 0]; J.pit = 0; J.tv = -1; J.vira = 0; corpo.mao.visible = false; G.visible = true; espera = .5; C.correr = !!M.fuga; M.som?.('ei', J.x, J.z, .01); K.fala(M.fuga ? 'Para o Iate House! Acelere e use o turbo!' : 'Acelere e siga pela ciclofaixa. No fim dela fica o Iate House.', 5); };
  K.podeDescer = () => K.on && K.s < SAIDA && K.s > NORTE - 4;
  K.desce = () => { if (!K.podeDescer() || espera > 0) return; K.on = 0; K.v = K.turbo = 0; lente(0); M.povo.jetista.on = 0; corpo.mao.visible = true; espera = .8; const vira = K.dir * -PI / 2; K.z = lim(K.z, 82.9, 85.6); poe(0); Object.assign(J, { x: K.s, z: 81.6, yaw: vira + olho, pit: -.03, v: [0, 0], tv: -1, vira: 0, quer: 0, sentado: 0, y: ALT.calcada }); C.correr = !!M.fuga; };
  K.acelera = () => { if (!K.on) return; K.turbo = K.turbo ? 0 : 1; if (K.turbo) { C.correr = true; M.som?.('turbo', J.x, J.z, .7); } };
  K.vira = () => { if (K.on && !(dv > 0)) { dv = 1; K.dir *= -1; K.v *= .3; K.turbo = 0; } };
  K.olha = () => { if (K.on && tras <= 0) tras = 1.5; };
  const poe = r => { const [x, z, a] = orla(K.s, K.z); G.position.set(x, ALT.calcada, z); G.rotation.set(0, h + a, r); return [x, z, a]; };
  K.solta = () => { K.on = 0; lente(0); M.povo.jetista.on = 0; };
  K.atualiza = (dt, t) => {
    espera -= dt; const T = onda.T; onda.atraso(M.fuga && K.on ? dt * .5 : K.on || K.modo === 'caiu' ? 0 : -dt * .5);
    if (K.modo === 'caiu') { J.tl += dt; const k = J.tl; [J.x, J.z] = orla(K.s, K.z += Math.max(6, onda.vel) * .5 * dt); cam.position.set(J.x + Math.sin(k * 1.7) * .8, ALT.calcada + 1.6 + Math.sin(k * 2.1) * 1.1, J.z); cam.rotation.set(Math.sin(k * 2.3) * .7, cy + k * 1.1, Math.sin(k * 1.9) * 1.1 + k * .4); return; }
    if (!K.on) { if (G.visible && T > 0 && onda.frente(K.s) > K.z) G.visible = false; return; }
    let [ex, ey] = C.eixos(); if (!C.correndo() && ey > .2) K.turbo = 0; const freia = ey > .35, gas = !freia && (C.correndo() || ey < -.2 || !!K.turbo), tb = K.turbo && gas ? 1 : 0; tf += (tb - tf) * Math.min(1, dt * 2); if (freia) K.turbo = 0;
    // freio até parar e, se continuar segurando, dá meia-volta
    re = freia && K.v < .3 ? re + dt : 0; if (re > .7) { re = -1.5; K.vira(); } dv = Math.max(0, dv - dt * 1.4);
    const fim = K.dir > 0 ? IATE.s - K.s : K.s - NORTE, quer = Math.min(gas ? tb ? 26 : 9 : freia ? 0 : Math.max(0, K.v - 3 * dt), Math.sqrt(Math.max(0, fim - .4) * 14)); K.v += (quer - K.v) * Math.min(1, dt * (quer > K.v ? tb ? 1.5 : 1.1 : freia ? 2.6 : quer < K.v - 6 ? 2.4 : 5)); if (K.v < .05 && quer < .05) K.v = 0;
    const bebado = J.tont * (Math.sin(t * .9) + .5 * Math.sin(t * 1.9)) * .5; ex = lim(ex + bebado, -1, 1); const lado = ex * lim(K.v / 3) * (1.5 + tf * .9); K.s = lim(K.s + K.dir * K.v * dt, NORTE - 1, IATE.s); K.z = lim(K.z + K.dir * lado * dt, 82.85, 85.75); if (Math.abs(ex) < .12) K.z += (CICLO - K.z) * Math.min(1, dt * .8 * lim(K.v / 3));   // sem comando, volta para o meio da faixa
    // quem está na frente na ciclofaixa: esbarrão, perde velocidade
    bat -= dt; for (const p of M.povo.rodas.V) { if (p.est !== 'calma' || p.some || bat > 0) continue; const e = (p.s - K.s) * K.dir; if (e > -.2 && e < 1.5 && Math.abs((p.zl ?? CICLO) - K.z) < .52) { bat = 1.1; K.v = Math.min(K.v * .35, 3); J.tranco = .9; M.som?.('ei', p.x, p.z, .5); M.som?.('tombo', J.x, J.z, .4); K.z += K.z > (p.zl ?? CICLO) ? .35 : -.35; K.s -= K.dir * .4; } }
    const [mx, mz, a] = orla(K.s, K.z); inc += (-ex * .16 * lim(K.v / 6) - inc) * Math.min(1, dt * 5); const alvoH = rumo(0) - ex * .16 * lim(K.v / 4); h += volta(alvoH - h) * Math.min(1, dt * 6); y = ALT.calcada + Math.abs(Math.sin(t * 17)) * .004 * lim(K.v / 8); poe(inc); G.position.y = y;
    M.povo.rodas.conduz(M.povo.jetista, { x: mx, y, z: mz, yaw: h + a, inc, t, v: K.v }); K.falta = Math.max(0, Math.round((IATE.s - K.s) / 10) * 10);
    if (K.v > 1 && (zumbe -= dt) < 0) { zumbe = .42; M.som?.('motorzinho', J.x, J.z, .16 + .16 * tf, { ritmo: .8 + K.v / 26 }); }
    // câmera atrás e um pouco acima
    olho -= C.dx * .0034; J.pit = lim(J.pit - C.dy * .0034, -.5, .7); if (C.dx === 0) olho -= olho * Math.min(1, dt * .8); olho = lim(olho, -2.8, 2.8); C.dx = C.dy = 0; tras -= dt; const vt = tras > 0 ? PI * .93 : 0; ent = Math.min(1, ent + dt / .8);
    cy += volta(rumo(a) + olho + vt - cy) * Math.min(1, dt * (tras > -.5 && tras < 1.5 ? 9 : 5)); J.tranco = Math.max(0, J.tranco - dt * 2); const e = sua(0, 1, ent), l = (cam.aspect < 1 ? 3.9 : 3.3) + tf * .9, tre = J.tranco * J.tranco * .04 + .0012 * tf, alt = y + 2.25; cam.position.set(mis(c0.x, mx + Math.sin(cy) * l, e), mis(c0.y, alt, e), mis(c0.z, mz + Math.cos(cy) * l, e)); cam.rotation.set(mis(r0[0], -.16 + J.pit * .8, e) + Math.sin(t * 41) * tre, cy + Math.sin(t * 37 + 1) * tre, inc * .25 + J.tont * .1 * Math.sin(t * .91)); lente(11 * tf);
    J.x = mx; J.z = mz; J.y = y; J.yaw = cy; J.vira = 0; J.corre = J.anda = 0;
    if (T > 0 && onda.frente(K.s) - .8 > K.z) { K.on = 0; K.modo = 'caiu'; G.visible = false; M.povo.jetista.on = 0; lente(0); J.tl = 0; K.cai(); } };
  Object.defineProperty(K, 'agua', { get: () => K.z - onda.frente(K.s) }); K.ini(); return K;
}
