// Vôlei de praia de dupla: saque não, só o rali: manchete, levantada e cortada. A bola faz a parábola de verdade e cada um corre para onde ela vai cair.
import { altura, ale } from '../cena/mundo.js';
import { pose } from './poses.js';
const ALTO = { manchete: .98, levantada: 2.12, corta: 2.86 }, ATRAS = { manchete: .58, levantada: .14, corta: .46 }, SALTO = .36;
export function criarVolei(M, J, cx, cz, vira) {          // J = quatro jogadores: dois com lado -1, dois com lado 1
  const de = new THREE.Vector3(), para = new THREE.Vector3(), bola = new THREE.Vector3(), V = { bola, J, cx, cz, quem: J[0], golpe: 'manchete', t: 0, dur: 1, vy: 0, passes: 0 }, ch = () => altura(cx, cz), par = p => J.find(o => o !== p && o.lado === p.lado);
  const vai = (p, x, z) => { p.ax = x; p.az = z; }, base = (p, i) => vai(p, cx + p.lado * 4.8, cz + (i % 2 ? 2.1 : -2.1));
  const manda = (quem, golpe, x, z, dur) => { V.quem = quem; V.golpe = golpe; V.dur = dur; V.t = 0; de.copy(bola); para.set(x, ch() + ALTO[golpe], z); vai(quem, x + quem.lado * ATRAS[golpe], z); };
  const recebe = lado => { const L = J.filter(o => o.lado === lado), z = cz + ale(-3, 3), x = cx + lado * ale(3.8, 6.6), p = Math.abs(L[0].z - z) < Math.abs(L[1].z - z) ? L[0] : L[1]; manda(p, 'manchete', x, z, .8); vai(par(p), cx + lado * 1.8, cz + (z > cz ? -.6 : .6)); };
  const segue = () => { const p = V.quem, o = par(p), s = p.lado; M.som?.('bola', bola.x, bola.z, V.golpe === 'corta' ? .8 : .45); if (V.golpe === 'manchete') { const z = cz + ale(-.7, .7); manda(o, 'levantada', cx + s * 1.5, z, 1.3); vai(p, cx + s * 2.6, cz + (p.z > z ? 1.9 : -1.9)); } else if (V.golpe === 'levantada') manda(o, 'corta', cx + s * .95, o.az, 1.22); else { V.passes++; J.forEach((q, i) => q.lado === s && base(q, i)); recebe(-s); } };
  V.ini = () => { bola.set(cx + 5, ch() + 2.4, cz); V.vy = 0; J.forEach((p, i) => { base(p, i); p.pt = -1; p.bat = 0; }); recebe(-1); };
  V.anda = (p, dt, t) => { const T = p.T, dx = p.ax - p.x, dz = p.az - p.z, d = Math.hypot(dx, dz), v = Math.min(4.8, d * 4.5); if (d > .03) { p.x += dx / d * v * dt; p.z += dz / d * v * dt; } p.yaw = vira(p.yaw, V.quem === p && V.golpe === 'corta' ? p.lado * 1.571 : Math.atan2(-(bola.x - p.x), -(bola.z - p.z)), Math.min(1, dt * 7)); p.passoA += dt * v * 3.2; if (v > .5) { pose.anda(T, p.passoA, Math.min(1.35, v * .5)); T[3] -= .1; } else pose.espera(T, t, p.f); p.bat = Math.max(0, p.bat - dt * 2.6); if (p.pt > -SALTO) p.pt -= dt;
    if (V.quem === p && p.bat <= 0 && V.golpe !== 'corta' && (1 - V.t) * V.dur < .5) pose[V.golpe](T, 0); if (p.bat > 0) pose[p.golpe](T, Math.sin(p.bat * 3.1416)); if (p.pt > -SALTO) pose.corta(T, p.pt > 0 ? 0 : Math.min(1, -p.pt / .1), 1 - (p.pt / SALTO) ** 2); };
  V.atualiza = dt => { if (J.every(p => p.est === 'calma')) { V.t += dt / V.dur; const k = Math.min(1, V.t), falta = (1 - V.t) * V.dur, p = V.quem; bola.lerpVectors(de, para, k); bola.y += 4.9 * V.dur * V.dur * k * (1 - k); if (V.golpe === 'corta') { if (falta < SALTO && !(p.pt > -SALTO)) p.pt = SALTO; } else if (falta < .18 && !p.bat) { p.bat = 1; p.golpe = V.golpe; } if (V.t >= 1) segue(); }
    else { V.vy -= 9.8 * dt; const y = ch() + .11; bola.y = Math.max(y, bola.y + V.vy * dt); if (bola.y <= y) V.vy *= -.5; } };
  return V;
}
