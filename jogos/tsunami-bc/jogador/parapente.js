// Parapente: quatro pontos de decolagem na areia. Vira inclinando, mergulha com o direcional para a frente, sobe para trás; correntes de ar (onde as gaivotas giram) levantam a vela.
// Pousa sozinho ao chegar perto do chão ou em cima de um prédio alto. Com a onda, dá para escapar por cima dela.
import { ALT, ILHA, altura, orla, daOrla, lim, sua, mis } from '../cena/mundo.js';
import { TERREO } from '../cena/predios.js';
import { CHEGA } from '../cena/onda.js';
import { Lote, matriz } from '../cena/lote.js';
import { ponto, PERFIL } from '../cena/parapentes.js';
import { pose } from '../gente/poses.js';
import { topoPredio } from './jetski.js';
const PI = Math.PI, ESC = 1.28, FRENTE = 101.3, FUNDO = 126, TETO = 230;
export const TERMICAS = [[-95, 34], [36, 52], [132, 24], [-20, -70], [400, 10], [760, 20], [1180, 10]];
export const TOMBOS = {
  onda: ['A onda alcançou o parapente', 'Decole antes de ela chegar. Quem já está no ar passa por cima da onda.'],
  agua: ['O parapente desceu na enchente', 'Depois da onda não há chão para pousar. Continue voando ou desça no terraço de um prédio.'] };
function vela() {          // asa em gomos estufados, linhas e cadeirinha, tudo em uma peça só
  const L = new Lote(), NX = 26, SUB = 3, CORES = [0xff6a1f, 0xff6a1f, 0xffffff, 0x1f57c8, 0x1f57c8], p = [], c = [], I = [], k = new THREE.Color();
  for (let i = 0; i < NX; i++) { const m = Math.abs((i + .5) / NX * 2 - 1); k.set(CORES[m > .92 ? 3 : m > .62 ? 0 : m > .54 ? 2 : m > .2 ? 3 : 0]); const o = p.length / 3, NP = PERFIL.length, f = i % 2 ? 1 : .9; for (let s = 0; s <= SUB; s++) { const u = (i + s / SUB) / NX * 2 - 1, inf = 1 + .16 * Math.sin(s / SUB * PI); for (const [z, y] of PERFIL) { p.push(...ponto(u, z, y > 0 ? y * inf : y * (2 - inf)).map(q => q * ESC)); c.push(k.r * f, k.g * f, k.b * f); } } for (let s = 0; s < SUB; s++) for (let j = 0; j < NP; j++) { const a = o + s * NP + j, b = o + s * NP + (j + 1) % NP; I.push(a, b, a + NP, b, b + NP, a + NP); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); L.geo(g);
  for (const u of [-.92, -.7, -.46, -.2, .2, .46, .7, .92]) for (const z of [-.2, .06, .36]) L.tubo([Math.sign(u) * .24, .30, 0], ponto(u, z, -.03).map(q => q * ESC), .009, 0x2b3236, 3);
  for (const s of [-1, 1]) L.tubo([s * .24, .30, 0], [s * .21, -.36, .10], .022, 0x15181a, 6).caixa(s * .235, -.34, .06, .05, .24, .46, 0x20262a);
  L.caixa(0, -.52, .02, .46, .08, .50, 0x20262a, 0, .12).caixa(0, -.24, .32, .44, .62, .16, 0x1f57c8, 0, -.14).caixa(0, -.24, .41, .30, .44, .08, 0xff6a1f, 0, -.14); return L.geometria();
}
export function criarParapente(cena, cam, C, M, Q, { onda, cheia, corpo }) {
  const J = M.jogador, geo = vela(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .7, emissive: 0x1a1a1a }), G = new THREE.Mesh(geo, mat); G.castShadow = true; G.frustumCulled = false; G.visible = false; cena.add(G);
  // pontos de decolagem: longe de cadeiras e postes
  const livre = x0 => { for (let k = 0; k < 40; k++) { const x = x0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.3; for (const z of [60, 57, 62.5]) if (!M.colisores.some(c => c.r ? Math.hypot(c.x - x, c.z - z) < c.r + 2 : c.x0 < x + 2 && c.x1 > x - 2 && c.z0 < z + 2 && c.z1 > z - 6)) return [x, z]; } return [x0, 60]; };
  const PONTOS = [-128, -66, 8, 126].map(x => { const [a, z] = livre(x); return { x: a, z, y: altura(a, z), c: { x: a, z, r: .55 }, lev: 0 }; }), im = new THREE.InstancedMesh(geo, mat, PONTOS.length), P = new Lote(); im.castShadow = true; im.frustumCulled = false; cena.add(im);
  for (const p of PONTOS) { M.colisores.push(p.c); const X = p.x + 3.4; P.tubo([X, p.y - .3, p.z], [X, p.y + 4.2, p.z], .035, 0xf2f2ee, 8).tubo([X, p.y + 4.0, p.z], [X - .15, p.y + 3.9, p.z + .55], .20, 0xff6a1f, 10, .17).tubo([X - .15, p.y + 3.9, p.z + .55], [X - .3, p.y + 3.72, p.z + 1.1], .17, 0xffffff, 10, .13).tubo([X - .3, p.y + 3.72, p.z + 1.1], [X - .42, p.y + 3.5, p.z + 1.6], .13, 0xff6a1f, 10, .10); M.colisores.push({ x: X, z: p.z, r: .12 });
    P.caixa(p.x, p.y + .12, p.z + .25, .55, .26, .34, 0xc9a86a, .3).caixa(p.x + .05, p.y + .3, p.z + .22, .42, .16, .3, 0xb9985c, -.2); }
  const postes = P.malha(M.mat.pintado); cena.add(postes);
  // gaivotas girando: mostram onde o ar sobe
  const NG = 4, ga = new THREE.BufferGeometry(); ga.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.35, 0, 0, .35, -.7, .22, .05, 0, 0, -.35, 0, 0, .35, .7, .22, .05, -.7, .22, .05, -1.35, .1, .28, -.55, .18, -.12, .7, .22, .05, 1.35, .1, .28, .55, .18, -.12], 3)); ga.computeVertexNormals(); const aves = new THREE.InstancedMesh(ga, new THREE.MeshStandardMaterial({ color: 0xf4f6f6, side: THREE.DoubleSide, roughness: .8, emissive: 0x555a5c }), TERMICAS.length * NG); aves.frustumCulled = false; cena.add(aves);
  const mt = new THREE.Matrix4(), q3 = new THREE.Vector3(), c0 = new THREE.Vector3(), r0 = [0, 0], volta = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a; };
  const K = { on: 0, modo: 'solto', motivo: '', s: 0, z: 0, y: 0, h: 0, v: 0, vy: 0, alt: 0, sobe: 0, fala: () => {}, cai: () => {}, PONTOS }; let inc = 0, pit = 0, imp = 0, desce = 0, espera = 0, olho = 0, cy = 0, ent = 0, te = 0, cob = 0, aviso = 0, freio = 0, predio = null, sai = null, cY = 0;
  K.ini = () => { Object.assign(K, { on: 0, modo: 'solto', motivo: '', v: 0, vy: 0, alt: 0, sobe: 0 }); inc = pit = imp = desce = espera = olho = cob = aviso = 0; predio = sai = null; G.visible = false; for (const p of PONTOS) p.lev = 0; im.visible = postes.visible = true; if (M.povo?.jetista) M.povo.jetista.on = 0; };
  const acha = R => { if (K.on || espera > 0 || J.quer || J.sentado > 0) return null; let m = null, d = R; for (const p of PONTOS) { const e = Math.hypot(p.x - J.x, p.z - J.z); if (!p.lev && e < d) { d = e; m = p; } } return m; };
  K.perto = () => !!acha(3); K.proximo = R => acha(R);
  K.monta = () => { const p = acha(3); if (!p) return; Object.assign(K, { on: 1, modo: 'corre', s: p.x, z: p.z, y: p.y + .95, h: 0, v: 2, vy: 0 }); sai = p; te = 0; desce = 0; inc = pit = 0; entrou(); K.fala('Correndo para decolar…', 2); };
  const entrou = () => { olho = volta(J.yaw - K.h); ent = 0; c0.copy(cam.position); r0[0] = cam.rotation.x; cy = J.yaw; cY = cam.position.y; J.v = [0, 0]; J.pit = 0; J.tv = -1; J.vira = 0; corpo.mao.visible = false; C.correr = C.auto = false; espera = .5; };
  // em cima do prédio: outro impulso
  K.decola = () => { if (K.modo !== 'telhado') return; K.modo = 'voa'; K.h = 0; K.v = 11; K.vy = 4; imp = 1.6; predio = null; desce = 0; K.fala('No ar de novo!', 2); };
  const terra = () => K.z > -1 && K.z < 102 && K.s > -184 && K.s < 186;
  const longe = () => onda.T < 10 || K.z - onda.frente(K.s) > 190;          // perto da onda não dá para pousar: o vento dela segura o parapente no ar
  K.podeDescer = () => K.on && K.modo === 'voa' && terra() && K.alt < 60 && imp <= 0 && onda.T < CHEGA + 4 && longe();
  K.desce = () => { if (K.podeDescer()) desce = 1; };
  const larga = () => { K.on = 0; K.modo = 'solto'; G.visible = false; M.povo.jetista.on = 0; };
  K.solta = larga;
  const pousa = () => { larga(); corpo.mao.visible = true; espera = 2.5; Object.assign(J, { x: K.s, z: lim(K.z, 1, 101), yaw: K.h + olho, pit: -.05, v: [-Math.sin(K.h) * 3, -Math.cos(K.h) * 3], tv: -1, vira: 0, quer: 0, sentado: 0, y: altura(K.s, K.z), tranco: .35 }); C.correr = !!M.fuga; M.som?.('areia0', J.x, J.z, .8); K.fala(M.fuga ? 'Pousou! Corra para um prédio alto!' : 'Belo pouso!', 3); };
  const cai = m => { K.motivo = m; K.modo = 'caiu'; K.on = 0; G.visible = false; M.povo.jetista.on = 0; J.tl = 0; J.x = orla(K.s, K.z)[0]; J.y = K.y; K.cai(m); };
  // topo do que existe entre a calçada dos prédios e o fundo do terreno
  const laje = p => topoPredio(p) + (p.e === 'obra' ? .1 : p.e === 'anexo' ? .3 : 1);          // com o piso do terraço
  const teto = s => { let m = null, a = 0; for (const p of TERREO) { const d = Math.abs(s - p.s) - p.w / 2; if (d < 0) return [p, laje(p)]; if (d < 9) a = Math.max(a, laje(p)); } return [m, a || 60]; };
  // altura da água da onda neste ponto
  const agua = (s, z) => { const T = onda.T; if (T < 5) return -99; const f = onda.frente(s), H = onda.H, zc = Math.min(-onda.D, f - 4), n = T > CHEGA + 6 ? Math.max(8.4, H * 1.13 + 1.2) : -99; return z > f ? -99 : Math.max(n, z > zc ? H * lim((f - z) / (f - zc)) ** .8 : H * 1.03 + 1); };
  K.atualiza = (dt, t, cena2 = 0) => {
    espera -= dt; aviso -= dt; const T = onda.T;
    PONTOS.forEach((p, i) => { if (T > 5 && onda.frente(p.x) > p.z) p.lev += dt; const some = p.lev > .05 || p === sai && K.on; im.setMatrixAt(i, some ? mt.makeScale(0, 0, 0) : matriz(p.x, p.y + .95, p.z, Math.sin(t * .23 + i) * .10, 1, -.10 + Math.sin(t * .7 + i * 2) * .05, Math.sin(t * .51 + i) * .07)); }); im.instanceMatrix.needsUpdate = true; if (T > CHEGA) postes.visible = false;
    if (T < CHEGA) TERMICAS.forEach(([s, z], i) => { const [x, w] = orla(s, z); for (let j = 0; j < NG; j++) { const a = t * (.42 + j * .05) + j * 1.7 + i, r = 9 + j * 3.2, bate = Math.sin(t * 5 + j * 2) > .4 ? .25 * Math.sin(t * 16) : .06; aves.setMatrixAt(i * NG + j, matriz(x + Math.cos(a) * r, 46 + j * 11 + Math.sin(t * .4 + j) * 4, w + Math.sin(a) * r, -a + PI, [1.5, 1.5 + bate * 6, 1.5], 0, -.35)); } }), aves.instanceMatrix.needsUpdate = true;
    if (K.modo === 'caiu') { J.tl += dt; const k = J.tl; K.y += (agua(K.s, K.z) - .5 - K.y) * Math.min(1, dt * 1.5); K.z += Math.max(6, onda.vel) * .4 * dt; J.y = K.y; [J.x, J.z] = orla(K.s, Math.min(K.z, 101)); cam.position.set(J.x + Math.sin(k * 1.7) * .8, K.y + Math.sin(k * 2.1) * .8, J.z); cam.rotation.set(Math.sin(k * 2.3) * .7, cy + k * 1.1, Math.sin(k * 1.9) * 1.1 + k * .4); return; }
    if (!K.on) return;
    let [ex, ey] = C.eixos(); if (cena2) { ex = .25; ey = 0; } ex = lim(ex + J.tont * (Math.sin(t * .9) + .5 * Math.sin(t * 1.9)) * .4, -1, 1); const p = M.povo.jetista;
    if (K.modo === 'corre') { te += dt; K.v = 2 + 4.5 * lim(te / 1.1); K.z -= K.v * dt; K.y = altura(K.s, K.z) + .95 + 1.1 * sua(.85, 1.35, te); if (te > 1.35) { K.modo = 'voa'; K.v = 11; K.vy = 5; imp = 6.2; M.som?.('turbo', J.x, J.z, .3); K.fala(C.toque ? 'Dedo esquerdo: para os lados vira, para trás sobe, para a frente mergulha.' : 'A e D viram, S sobe, W mergulha. As gaivotas mostram onde o ar sobe.', 7); } }
    else if (K.modo === 'voa') {
      imp -= dt; inc += (-ex * .62 - inc) * Math.min(1, dt * 2.4); K.h += inc * 1.02 * dt; const fr = Math.max(0, -ey), tr = Math.max(0, ey), H = onda.H; freio += (tr - freio) * Math.min(1, dt * 3); K.v += (12 + fr * 9 - tr * 3.5 - K.v) * Math.min(1, dt * .9);
      // o ar que sobe: brisa na orla, colunas quentes e o empurrão na frente da onda
      let ar = K.z > 5 && K.z < 104 && K.y < 95 ? .75 : 0; if (T < CHEGA) for (const [s, z] of TERMICAS) { const d = Math.hypot(K.s - s, K.z - z); if (d < 42) ar += 4.6 * (1 - sua(14, 42, d)); } const rc = K.z - onda.frente(K.s); if (T > 10 && rc > -90 && rc < 190 && K.y < H + 45) ar += 8 * (1 - sua(20, 190, rc)); K.sobe = ar;
      let quer = -1.05 - Math.abs(inc) * .9 - fr * 6 + tr * (.9 + Math.max(0, K.v - 9) * .55) + ar * (1 - fr * .7); if (imp > 0) quer = Math.max(quer, 12 * sua(0, 1.4, imp)); if (desce) { quer = Math.min(quer, K.alt > 7 ? -7.5 : -3); if (!terra()) desce = 0; } if (K.y > TETO - 22) quer = Math.min(quer, (TETO - K.y) * .3); if (cena2) quer = Math.max(quer, .4); K.vy += (quer - K.vy) * Math.min(1, dt * 1.7);
      let [wx, wz, an] = orla(K.s, K.z); const wh = K.h + an, s0 = K.s, z0 = K.z; [K.s, K.z, an] = daOrla(wx - Math.sin(wh) * K.v * dt, wz - Math.cos(wh) * K.v * dt, K.s); K.h = volta(wh - an); K.y += K.vy * dt;
      const segura = (a, x) => { K.h += lim(volta(a - K.h), -1, 1) * Math.min(1, dt * 1.6); if (x && aviso < 0) { aviso = 7; K.fala(x, 3); } }; if (K.s < -182) { K.s = -182; segura(-PI / 2); } if (K.s > 1700) { K.s = 1700; segura(PI / 2); } if (K.z < -700) { K.z = -700; segura(PI, 'Vento forte no mar aberto. Volte para a praia.'); }
      let chao = altura(K.s, lim(K.z, 0, 101)), podeP = terra(); predio = null;
      if (K.s > 190) { if (K.z > 96) { K.z = 96; segura(K.h > 0 ? .9 : -.9); } } else if (K.z > FRENTE) { const [pr, tp] = teto(K.s); if (K.y < tp + .6) { if (z0 <= FRENTE + .4) { K.z = FRENTE; segura(K.h > 0 ? .9 : -.9); J.tranco = Math.max(J.tranco, .15); } else { K.s = s0; K.z = z0; const [p2, t2] = teto(s0); predio = p2; chao = p2 ? t2 : tp; } } else { predio = pr; chao = tp; if (K.z > FUNDO) { K.z = FUNDO; segura(0); } } }
      { const a = (K.s - ILHA.x) / (ILHA.rx + 14), b = (orla(K.s, K.z)[1] - ILHA.z) / (ILHA.rz + 14), r = Math.hypot((orla(K.s, K.z)[0] - ILHA.x) / (ILHA.rx + 14), b); if (r < 1 && a > -9) { podeP = 0; chao = 44 * (1 - r * r); if (K.y < chao + 6) { K.y = chao + 6; K.vy = Math.max(K.vy, 3); } } }
      const na = agua(K.s, K.z); if (T > 10) { const rc2 = K.z - onda.frente(K.s), al = Math.max(na + 3.5, (onda.H * 1.03 + 4.5) * sua(190, 22, rc2)); if (K.y < al) { K.y = Math.max(K.y + Math.min(al - K.y, 34 * dt), na + .9); K.vy = Math.max(K.vy, 0); } if (!longe()) { desce = 0; if (!predio && K.y < chao + 4) { K.y += (chao + 4 - K.y) * Math.min(1, dt * 3); K.vy = Math.max(K.vy, 0); } } }          /* quem está voando sobrevive: o ar empurrado pela onda levanta o parapente por cima dela */ K.alt = K.y - .95 - Math.max(chao, na); if (na > chao && K.y < na + .6 && !cena2) return cai(T > CHEGA + 6 ? 'agua' : 'onda');
      if (predio && predio.a > 9 && K.y - .95 < chao + .12 && K.vy < 1 && K.z > 104.5) { K.modo = 'telhado'; K.y = chao + .95; K.v = K.vy = 0; K.pr = predio; inc = 0; J.tranco = .3; M.som?.('pedra0', J.x, J.z, .8); K.fala(M.fuga ? 'Você está no alto! A onda não chega aqui.' : 'Pousou no terraço! Que vista.', 4); }
      else if (podeP && !predio && longe()) { if (K.y - .95 < chao + .05 && K.vy < 0) return pousa(); }
      else if (K.y < chao + 6 && !predio) { K.y = Math.max(K.y, chao + 2.4); K.vy = Math.max(K.vy, 2.6); if (aviso < 0) { aviso = 8; K.fala(K.z < 0 ? 'Cuidado com a água! Volte para a praia para pousar.' : 'Aqui não dá para pousar. Volte para a praia.', 3); } } else if (predio && K.y - .95 < chao) { K.y = chao + .95; K.vy = Math.max(0, K.vy); }
    } else if (K.modo === 'telhado') { K.alt = K.y - ALT.calcada; inc = 0; freio = 0; const e = Math.min(1, dt * 2.5); K.z += (105.4 - K.z) * e; K.s += (lim(K.s, K.pr.s - K.pr.w / 2 + 3.5, K.pr.s + K.pr.w / 2 - 3.5) - K.s) * e; K.h -= volta(K.h) * e; }
    // desenho: vela, piloto e câmera
    const [mx, mz, a] = orla(K.s, K.z), voa = K.modo === 'voa', cor = K.modo === 'corre'; pit += ((voa ? lim(-K.vy * .018 + (12 - K.v) * .02, -.22, .26) : 0) + Math.sin(t * .8) * .02 - pit) * Math.min(1, dt * 3); G.visible = true; G.position.set(mx, K.y, mz); G.rotation.set(pit, K.h + a, inc * .85 + Math.sin(t * 1.1) * .015, 'YXZ'); G.updateMatrix();
    if (voa) { pose.voa(p.T, t, 0, 0); p.T[2] += inc * .3; p.T[9] -= freio * .8; p.T[15] -= freio * .8; } else if (cor) { pose.corre(p.T, te * 15, 0, 0); p.T[9] = p.T[15] = 2.5; p.T[12] = p.T[18] = .4; } else { pose.parado(p.T, t, .7); p.T[9] = p.T[15] = 2.4; p.T[12] = p.T[18] = .5; } const c = 1 - Math.exp(-10 * dt); for (let i = 0; i < 42; i++) p.P[i] += (p.T[i] - p.P[i]) * c;
    const j = M.povo.povo.tipos.homem.juntas[0]; q3.set(0, voa ? -.40 : -.02, voa ? .08 : 0).applyMatrix4(G.matrix); p.on = 1; p.yaw = K.h + a; p.x = q3.x - Math.sin(p.yaw) * j[2]; p.y = q3.y - j[1]; p.z = q3.z - Math.cos(p.yaw) * j[2]; if (voa) { p.P[0] = .38 + G.rotation.x; p.P[2] = G.rotation.z; }
    olho -= C.dx * .0034; J.pit = lim(J.pit - C.dy * .0034, -.9, .8); if (C.dx === 0) olho -= olho * Math.min(1, dt * .55); if (cena2) olho += dt * .32; else olho = lim(olho, -2.9, 2.9); C.dx = C.dy = 0; ent = Math.min(1, ent + dt / 1.1); cy += volta(K.h + a + olho - cy) * Math.min(1, dt * (cena2 ? 6 : 3.2)); J.tranco = Math.max(0, J.tranco - dt * 2);
    const e = sua(0, 1, ent), ret = cam.aspect < 1, l = (K.modo === 'telhado' ? 8 : 12.5) + (ret ? 2 : 0), px = mx + Math.sin(cy) * l, pz = mz + Math.cos(cy) * l; let piso = Math.max(pz < 102 || K.s > 190 ? altura(0, lim(pz, 0, 101)) : 0, agua(K.s, pz)) + .8; const quer = Math.max(piso, K.y + 2.3 - J.pit * 7); cY += (quer - cY) * Math.min(1, dt * 6); let cz = pz; if (pz > FRENTE - .4 && K.s < 190 && (K.z <= FRENTE || K.modo === 'voa') && cY < teto(px)[1] + 1) cz = Math.max(K.z, FRENTE - .4);          // a câmera não entra nos prédios
    const vt = lim(K.v / 20), tre = J.tranco * J.tranco * .04 + (voa ? .0012 * vt : 0); cam.position.set(mis(c0.x, px, e), mis(c0.y, Math.max(cY, piso), e), mis(c0.z, cz, e)); const ang = Math.atan2(K.y + 2.6 - cam.position.y, l); cam.rotation.set(mis(r0[0], ang + .04 + J.pit * .35, e) + Math.sin(t * 41) * tre, cy + Math.sin(t * 37 + 1) * tre, inc * .30 + J.tont * .1 * Math.sin(t * .91)); const f = (cam.userData.fov || cam.fov) + (voa ? 7 * lim((K.v - 12) / 9) : 0); if (Math.abs(cam.fov - f) > .05) { cam.fov = f; cam.updateProjectionMatrix(); }
    J.x = mx; J.z = mz; J.y = K.y; J.yaw = cy; J.vira = 0; J.corre = J.anda = 0;
    if (T > CHEGA) { if (!cob) { cob = 1; cheia.solta(K.s); } cheia.atualiza(dt, t, T > CHEGA + 6 ? Math.max(8.4, onda.H * 1.13 + 1.2) : 0, onda.frente() - onda.H * .36); } };
  Object.defineProperty(K, 'agua', { get: () => K.z - onda.frente(K.s) }); K.atualiza(0, 0); return K;
}
