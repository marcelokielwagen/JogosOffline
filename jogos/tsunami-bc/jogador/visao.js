// Boneco visto de fora (terceira pessoa), a visão padrão a pé. Parte da câmera dos olhos (camera.js) e recua por trás do ombro; o botão troca para a primeira pessoa.
import { altura, CADEIRA, lim, LIM } from '../cena/mundo.js';
import { pose } from '../gente/poses.js';
import { Lote, matriz } from '../cena/lote.js';
import { passada } from '../gente/passada.js';
import { criarLanche } from './lanche.js';
const CHAVE = 'tsunami-bc-visao', macio = x => x * x * (3 - 2 * x);
export function criarVisao(cena, cam, M, { J, corpo }) {
  const povo = M.povo, p = povo.jetista, d = new THREE.Vector3(), l = new THREE.Vector3(), m = new THREE.Vector3(), cima = new THREE.Vector3(0, 1, 0); let k = 1, corpoYaw = J.yaw, dist = 3; let guarda = null; try { guarda = localStorage.getItem(CHAVE); } catch {}
  const naMao = () => !!corpo.copo && J.sentado < .6 && (corpo.ehCocada() ? corpo.bebendo() : !M.fuga), atras = () => V.fora && !J.quer && J.sentado < .6 && !naMao();          // na cadeira, com a bebida na mão e no instante da mordida na cocada é pelos olhos; depois a câmera recua para trás do boneco
  const V = { fora: guarda !== '1', get rotulo() { return V.fora && !naMao() ? '1ª pessoa' : '3ª pessoa'; }, naMao, get on() { return k > .5; }, troca() { V.fora = !V.fora; try { localStorage.setItem(CHAVE, V.fora ? '3' : '1'); } catch {} }, ja() { k = atras() ? 1 : 0; } };
  // o que está na mão do boneco: a cerveja, o copo ou o lanche que ele comprou
  const mao = new THREE.Group(), la = new Lote(); la.tubo([0, -.06, 0], [0, .055, 0], .033, 0xf0b01e, 16).tubo([0, .055, 0], [0, .062, 0], .030, 0xd6dbdf, 16, .026).tubo([0, -.062, 0], [0, -.058, 0], .028, 0xd6dbdf, 16); const lata = la.malha(M.mat.metal, { sombra: false }); mao.add(lata);
  const cp = new THREE.Mesh(new THREE.CylinderGeometry(.036, .030, .13, 18), new THREE.MeshStandardMaterial({ roughness: .2 })); mao.add(cp); const lanche = criarLanche(mao, M); mao.traverse(o => { o.frustumCulled = false; }); cena.add(mao); // óculos escuros, presos na cabeça
  const tpH = povo.povo.tipos.homem, oy = tpH.topo - .122, oz = tpH.juntas[2][2] - .132, lo = new Lote(); for (const s of [-1, 1]) lo.geo(new THREE.SphereGeometry(1, 16, 10), matriz(s * .033, oy, oz + .001, -s * .16, [.031, .022, .009]), 0x0b0c0e).geo(new THREE.TorusGeometry(.025, .003, 6, 20), matriz(s * .033, oy, oz - .003, 0, [1.2, .85, 1]), 0x101214).tubo([s * .062, oy + .006, oz + .002], [s * .076, oy + .003, oz + .10], .0032, 0x101214, 6); lo.caixa(0, oy + .006, oz - .004, .016, .005, .005, 0x101214); const oculos = lo.malha(M.mat.vidro, { sombra: false }); oculos.matrixAutoUpdate = false; oculos.frustumCulled = false; oculos.visible = false; cena.add(oculos); V.oculos = oculos;
  let copo, vs = 0, gira = 0, segura = 0; const P0 = new Float32Array(42);
  // a câmera não entra em prédio, quiosque nem no chão
  const barra = (x, z) => z > LIM.z1 + .1 || M.colisores.some(c => !c.r && !c.varrido && (c.x1 - c.x0) * (c.z1 - c.z0) > 5 && x > c.x0 - .25 && x < c.x1 + .25 && z > c.z0 - .25 && z < c.z1 + .25);
  V.mao = v => { mao.visible = v; }; V.some = () => { p.on = 0; oculos.visible = false; mao.visible = false; };
  V.atualiza = (dt, t, noMenu) => {
    { const a = (atras() ? 1 : 0) - k; k += Math.sign(a) * Math.min(Math.abs(a), dt / (J.quer || J.sentado > .01 ? .8 : corpo.ehCocada() ? .22 : .35)); } if (J.levado) { k = 0; V.some(); corpo.mao.visible = !!M.jogando; return; }
    if (k <= .001) { V.some(); corpo.mao.visible = !noMenu; return; }
    const v = Math.hypot(...J.v), s = J.sentado, T = p.T, e = macio(k);
    // para onde o corpo aponta: andando, para o lado em que anda; parado, acompanha o olhar com folga
    let alvo = v > .5 && s < .1 ? Math.atan2(-J.v[0], -J.v[1]) : J.yaw, q = (alvo - corpoYaw) % 6.28319; if (q > 3.14159) q -= 6.28319; if (q < -3.14159) q += 6.28319; if (s > .1) { corpoYaw = CADEIRA.a; } else { const g = v > .5 || Math.abs(q) > .6 ? q * Math.min(1, dt * (v > .5 ? 7 : 4)) : 0; corpoYaw += g; gira += (lim(g / Math.max(dt, .004) / 4, -1, 1) - gira) * Math.min(1, dt * 6); }
    if (s > .5) pose.cadeira(T, t, 1.3); else pose.parado(T, t, .7);
    // parado, andando e correndo são uma coisa só: a velocidade suavizada diz quanto de cada
    vs += ((s < .1 ? v : 0) - vs) * Math.min(1, dt * 6); const mv = macio(lim(vs / .9)), rr = macio(lim((vs - 1.7) / 2.7)); if (mv > .001 && s < .5) { passada(P0, J.passo, lim(.45 + vs / 4), rr); for (let i = 0; i < 42; i++) T[i] += (P0[i] - T[i]) * mv; T[2] += gira * .13 * rr; }
    const seg = !!corpo.copo && (corpo.ehCocada() || !M.fuga && corpo.larga < .5); segura += ((seg ? 1 : 0) - segura) * Math.min(1, dt * 6); if (segura > .01) { const b = [T[15], T[16], T[17], T[18]]; pose.copo(T, corpo.inclina); const g = segura * (1 - .3 * mv * (1 - corpo.inclina)); T[15] = b[0] + (T[15] - b[0]) * g; T[16] = b[1] * (1 - g); T[17] = b[2] + (T[17] - b[2]) * g; T[18] = b[3] + (T[18] - b[3]) * segura; }
    let vy = (J.yaw + J.vira - corpoYaw) % 6.28319; if (vy > 3.14159) vy -= 6.28319; if (vy < -3.14159) vy += 6.28319; T[7] = lim(vy, -1.1, 1.1); T[6] = -lim(J.pit, -.4, .5) * .7 + .12 * rr;
    const c = 1 - Math.exp(-(9 + 31 * mv) * dt); for (let i = 0; i < 42; i++) p.P[i] += (T[i] - p.P[i]) * c; if (J.golpe > 0) p.P[3] += .25;
    p.on = 1; p.x = J.x; p.z = J.z; p.y = s > .1 ? altura(CADEIRA.x, CADEIRA.z) + (altura(J.x, J.z) - altura(CADEIRA.x, CADEIRA.z)) * (1 - s) : J.y; p.yaw = corpoYaw;
    povo.povo.posa(p.i, 'homem', p.P, p); povo.povo.mao('homem', 1, m); const mm = povo.povo.M[6], hc = povo.povo.M[2]; oculos.matrix.set(hc[0], hc[1], hc[2], hc[3], hc[4], hc[5], hc[6], hc[7], hc[8], hc[9], hc[10], hc[11], 0, 0, 0, 1); oculos.matrixWorldNeedsUpdate = true; mao.visible = seg; mao.position.copy(m); mao.quaternion.setFromAxisAngle(cima, corpoYaw); if (corpo.inclina > .02) mao.rotateX(corpo.inclina * .9);
    if (copo !== corpo.copo) { copo = corpo.copo; const tp = copo?.tipo; lata.visible = !!copo?.lata; cp.visible = !!copo && !tp && !copo.lata; if (cp.visible) cp.material.color.set(copo.cor); lanche.mostra(tp); } if (copo?.tipo) lanche.sobra(copo.tipo, copo.resta);
    // recuo por trás do ombro
    const ret = cam.aspect < 1, D = ret ? 3.3 : 2.62; cam.updateMatrixWorld(); cam.getWorldDirection(d); l.set(1, 0, 0).applyQuaternion(cam.quaternion); let o = ret ? .28 : .50; if (barra(J.x + l.x * o, J.z + l.z * o)) o = 0; const px = J.x + l.x * o * e, pz = J.z + l.z * o * e, py = cam.position.y + (s > .5 ? .42 : .22) * e; let livre = D; for (let r = .3; r <= D; r += .2) if (barra(px - d.x * r, pz - d.z * r)) { livre = Math.max(.1, r - .25); break; }
    dist += (livre - dist) * Math.min(1, dt * (livre < dist ? 18 : 3)); const w = dist * e, x = px - d.x * w, z = pz - d.z * w; cam.position.set(cam.position.x + (x - cam.position.x) * e, Math.max(altura(x, Math.min(z, 102)) + .45, py - d.y * w), cam.position.z + (z - cam.position.z) * e);
    p.on = w > .75 ? 1 : 0; oculos.visible = !!p.on; if (!p.on) mao.visible = false; corpo.mao.visible = k < .3 && !noMenu; if (k > .3) corpo.per.visible = false; };
  V.ini = () => { V.ja(); corpoYaw = J.yaw; dist = 3; V.some(); }; return V;
}
