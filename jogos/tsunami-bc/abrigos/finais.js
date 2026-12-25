// Direção das cenas finais. Assume a câmera quando o jogador entra em um abrigo.
import { ALT, Z, lim, mis, sua, ale, orla } from '../cena/mundo.js';
import { CHEGA } from '../cena/onda.js';
import { criarCenarios, BASE } from './cenarios.js';
const base = ALT.calcada, z0 = Z.predios, PI = Math.PI;
export function criarFinais(cena, cam, M, Q, { onda, cheia, J, corpo, veu, espuma }) {
  const C = criarCenarios(cena, espuma), F = { a: null, k: 0, pronto: 0, luz: 1, ritmo: 1 }, cor = { preto: 0x050a0b, agua: 0x1d4a49 };
  // estilhaços
  const NE = Q.movel ? 90 : 180, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .34, .06, 0, .1, .46, 0], 3)); g.computeVertexNormals(); const cacos = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xcfe6ea, roughness: .06, metalness: .3, side: THREE.DoubleSide, transparent: true, opacity: .75 }), NE), K = []; cacos.frustumCulled = false; cacos.visible = false; cena.add(cacos); const mt = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), es = new THREE.Vector3();
  const quebra = (x, y, z, w, h) => { K.length = 0; for (let i = 0; i < NE; i++) K.push({ x: x + ale(-w, w) / 2, y: y + ale(h), z, vx: ale(-2, 2), vy: ale(-1, 4), vz: ale(4, 15), f: ale(6), s: ale(.4, 1.8) }); cacos.visible = true; };
  const voa = dt => { K.forEach((k, i) => { k.vy -= 9.8 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; e.set(k.f + k.z * 2, k.f * 3 + k.y * 3, k.x); cacos.setMatrixAt(i, mt.compose(p.set(k.x, k.y, k.z), q.setFromEuler(e), es.setScalar(k.y < base ? 0 : k.s))); }); cacos.instanceMatrix.needsUpdate = true; };
  const olha = (x, y, z, yaw, pit, roll = 0) => { cam.position.set(x, y, z); cam.rotation.set(pit, yaw, roll); J.x = x; J.z = Math.min(z, 112); J.yaw = yaw; };
  const veuCor = (c, o) => { F.molha = c === 'agua' ? o : 0; veu.visible = o > .005; veu.material.color.set(cor[c]); veu.material.opacity = Math.min(1, o); };
  const treme = (f, t) => [Math.sin(t * 43) * f, Math.sin(t * 37 + 1) * f, Math.sin(t * 31 + 2) * f];
  F.ini = () => { F.a = null; F.k = F.pronto = F.molha = 0; F.luz = F.ritmo = 1; F.imp = 0; C.usa(null); cacos.visible = false; cheia.some(); veu.visible = false; corpo.mao.visible = true; };
  F.entra = a => { F.a = a; F.k = 0; F.pronto = 0; F.imp = 0; F.ritmo = 1; F.x0 = cam.position.x; F.y0 = cam.position.y; F.zi = cam.position.z; F.w0 = J.yaw + J.vira; F.p0 = J.pit; J.sentado = 1; J.quer = 0; J.v = [0, 0]; F.salvo = a.fim === 'escada' || a.fim === 'jetski' || a.fim === 'iate' || a.fim === 'voo' || a.fim === 'terraco'; if (a.fim === 'terraco') onda.T = Math.max(onda.T, CHEGA - 9); F.t2 = 0;
    const H = a.p.H || 4, ant = a.p.a ? a.tipo === 'obra' ? base + 4 + a.p.a * 3.1 : base + H + .45 + (a.p.e === 'loja' || a.p.e === 'anexo' ? 0 : 9) + a.p.a * 3 : 8; F.topo = Math.min(ant + 2.9, 61); F.zt = F.topo > ant ? z0 + 3.2 : a.tipo === 'obra' ? z0 + 2.2 : z0 + .7; };
  F.pula = () => { if (F.a && !F.pronto) { if (F.salvo) { while (!F.pronto && F.k < 60) { onda.atualiza(.05 * F.ritmo, F.k, cam); F.atualiza(.05, F.k); } } else F.pronto = 1, veuCor('agua', .9); } };
  F.atualiza = (dt, t) => { const a = F.a; if (!a) return; F.k += dt; const k = F.k, f = a.fim; corpo.mao.visible = false; corpo.per.visible = false; C.tempo(t); if (a.tipo === 'iate') return iate(k, dt, t); if (a.tipo === 'parapente') { a.cena(dt, t); F.ritmo = 1.6; F.luz = mis(1, 1.6, sua(1, 7, k)); if (k > 8) F.pronto = 1; return; }
    if (k < .55) { const s = sua(0, .55, k), dz = a.z + (a.tipo === 'externa' ? 0 : .4); let dy = (PI - F.w0) % (2 * PI); if (dy > PI) dy -= 2 * PI; if (dy < -PI) dy += 2 * PI; olha(mis(F.x0, a.x, s), F.y0, mis(F.zi, dz, s), F.w0 + dy * s, F.p0 * (1 - s)); veuCor('preto', sua(.25, .55, k)); return; }
    const u = k - .55, abre = 1 - sua(0, .4, u);
    if (F.salvo) return salva(a, u, dt, t, abre);
    if (f === 'elevador' || f === 'deposito') return caixa(a, f, u, dt, t, abre);
    termina(a, f, u, dt, t, abre); };

  function salva(a, u, dt, t, abre) {
    const jet = a.tipo === 'jetski', DUR = jet ? 0 : 5.6; if (u < DUR) { if (!C.G.visible) C.usa('escada'); const h = u / .62, i = Math.floor(h), r = h - i, so = lim(r / .84), gi = sua(.5, 1, r), d = i % 2 ? -1 : 1, z = d * mis(1.62, -1.3, so) - d * Math.sin(gi * PI) * .12 - d * .32 * gi, x = mis(-.76 * d, .76 * d, sua(.7, 1, r)), y = i * 1.5 + so * 1.5, b = Math.abs(Math.sin(u * 13)) * .07, ab = sua(2.6, 3.4, u) * (1 - sua(4.4, 5.4, u) * .5), T3 = treme(.004 + ab * .02, t);
      C.luz.lam.value.forEach((l, j) => { const n = i + j - 1; l.set(0, n * 1.5 + 3.45, (n % 2 ? 1 : -1) * 2.2, n < 0 ? 0 : 1.5); }); C.acende(ab > .1 && Math.sin(t * 37) * Math.sin(t * 11) > .15 ? .25 : 1); C.agua.escada.position.y = -1.5 + Math.max(0, u - 1.6) * 2.3;
      olha(x, BASE + y + 1.62 + b, z, -PI * (i + gi) + T3[1], .16 * (1 - Math.sin(gi * PI) * .5) + T3[0], T3[2] + Math.sin(u * 6.5) * .012); veuCor('preto', Math.max(abre, sua(DUR - .4, DUR, u))); return; }
    if (!F.t2) { F.t2 = 1; C.usa(null); if (!jet) onda.T = CHEGA + 3.4; onda.atualiza(0, t, cam); cheia.solta(a.x); }
    const w = u - DUR, T = onda.T - CHEGA; F.ritmo = T < 10.6 ? 1 : T < 40 ? 2.6 : .25; const bate = Math.exp(-Math.abs(T - 10.2) * 1.1), T3 = treme(.012 * bate + .0012, t); const n = Math.max(8.4, onda.H * 1.13 + 1.2); cheia.atualiza(dt, t, T > 6 ? n : 0, onda.frente() - onda.H * .36);
    const pan = sua(11.5, 36, T), lado = a.x > 60 ? 1 : -1; onda.naufrago = sua(18, 22, T); F.luz = mis(1, 1.75, sua(14, 36, T));
    olha(a.x + T3[0] * 6, F.topo + Math.sin(t * 1.4) * .03 + T3[1] * 5, F.zt, lado * mis(.12, 1.16, pan) + T3[1], mis(-.24, -.36, sua(4, 10, T)) + pan * .05 + T3[0], T3[2]); veuCor('preto', 1 - sua(0, .5, w)); if (T > 32) F.pronto = 1;
  }
  // do alto do Iate House: a enseada inteira, com a onda chegando e tomando a praia e a avenida
  function iate(k, dt, t) { if (k < .7) { const s = sua(0, .7, k), [x, z] = orla(1710, 86); olha(mis(F.x0, x, s * .5), F.y0, mis(F.zi, z, s * .5), F.w0, F.p0); J.z = z; veuCor('preto', sua(.2, .68, k)); return; }
    if (!F.t2) { F.t2 = 1; C.usa(null); onda.atraso(-1); onda.T = CHEGA - 7.5; onda.atualiza(0, t, cam); } const u = k - .7, T = onda.T - CHEGA, bate = Math.exp(-Math.abs(T - 6) * .5), tr = treme(.004 * bate + .0006, t), pan = sua(2, 30, u); F.ritmo = T < 12 ? 1 : 2.2; F.luz = mis(1, 1.7, sua(18, 30, u)); const [x, z] = orla(1676, 108), [bx, bz] = orla(mis(1150, 1000, pan), mis(-60, 40, pan)); olha(x + tr[0] * 4, 92 + Math.sin(t * 1.4) * .03, z, Math.atan2(-(bx - x), -(bz - z)) + tr[1], mis(-.13, -.20, pan) + tr[0], tr[2]); J.z = z; veuCor('preto', 1 - sua(0, .8, u)); if (u > 24) F.pronto = 1; }
  function caixa(a, f, u, dt, t, abre) { if (!C.G.visible) { C.usa(f); C.luz.lam.value.forEach((l, j) => l.set(0, f === 'elevador' ? 2.3 : 2.5, 0, j ? 0 : 2.4)); } const x = C.xis[f], el = f === 'elevador', H = el ? 2.4 : 2.7, cai = el ? 1.7 : 2.2, sob = lim((u - cai - .5) / 3.7), tr = treme(u > cai && u < cai + .7 ? .05 : .006 + sob * .012, t);
    C.acende(u < cai ? 1 : u < cai + .5 ? (Math.sin(t * 60) > 0 ? .8 : .05) : .16 + .06 * Math.sin(t * 9)); C.luz.amb.value = u < cai ? .1 : .055; C.agua[f].position.y = -.2 + sob * (H + .3); const ny = 1.62 + lim(sob * (H + .1) - 1.35, 0, H - 1.8) + Math.sin(t * 3) * .03 * sob, olhar = el ? Math.sin(u * 1.7) * .35 * sua(cai, cai + 1, u) : mis(2.6, 0, sua(.7, 1.7, u));
    olha(x + tr[0], BASE + ny, el ? .5 : .8, olhar + tr[1], mis(-.02, -.55, sua(cai + .5, cai + 1.4, u)) + sua(.55, .9, sob) * .95 + tr[0], tr[2] + Math.sin(t * 2) * .05 * sob); const sub = sua(.80, .97, sob); veuCor(sub > abre ? 'agua' : 'preto', Math.max(abre, sub * .93)); if (u > cai + 4.7) F.pronto = 1; }
  function termina(a, f, u, dt, t, abre) { const s = a.s; if (!F.t2) { F.t2 = 1; onda.T = CHEGA + (f === 'corrente' ? 5.2 : Math.max(6.4, Math.min(onda.T - CHEGA, 7.4))); onda.atualiza(0, t, cam); } const fr = onda.frente();
    let P; if (f === 'subsolo') P = [s - 1, base + .28, z0 + 9.8, 0, .08]; else if (f === 'ferrugem') P = [a.x + 3, base + 10.7, z0 - 1.2, .25, -.08]; else if (f === 'desaba') P = [s - .5, base + 8.9, z0 + 6.4, .05, -.05]; else P = [a.tipo === 'loja' ? s + .4 : s + .6, base + 1.62, z0 + mis(2.6, a.tipo === 'hall' || a.tipo === 'loja' ? 6.1 : 8.6, sua(.5, 4, u)), 0, .06];
    if (f === 'corrente') { const v = sua(1.9, 2.5, u), pt = a.porta; P = [mis(pt.x - .1, pt.x - 1.4, v), base + 1.62, pt.z - 1.75 + v * -.6, mis(PI, 2 * PI - .28, v) + (u < 1.9 ? Math.sin(u * 19) * .012 : 0), mis(-.12, .05, v)]; }
    const alvo = f === 'ferrugem' ? z0 - 2.4 : z0, dd = P[2] - fr, med = lim(1 - (alvo - fr) / 30), tr = treme(.003 + med * .012 + (F.imp ? .05 * Math.exp(-F.imp * 1.6) : 0), t);
    if (fr > alvo - 1.2 && !F.imp) { F.imp = .001; if (['corrente', 'vidro', 'terreo', 'elevador'].includes(f)) quebra(P[0], base + .2, z0 + .3, 15, 3.6); } if (F.imp) { F.imp += dt; if (cacos.visible) voa(dt); }
    let y = P[1], z = P[2], ro = tr[2], pi = P[4] + tr[0]; if (f === 'ferrugem' || f === 'desaba') { const q = Math.max(0, F.imp - .1); ro += Math.min(1.1, q * q * .9); y -= Math.min(7, q * q * 4.6); z += q * 2; pi += q * .2; F.ferr = q; }
    const af = lim(F.imp ? (F.imp - (f === 'ferrugem' || f === 'desaba' ? .45 : dd > 0 && dd < 40 ? 0 : 0)) / .9 : 0), cob = fr > P[2] - 1.5 || F.imp > 1.5 ? 1 : 0; if (cob) F.sub = (F.sub || 0) + dt; else F.sub = 0; const sb = F.sub; if (sb) { ro += Math.sin(sb * 1.9) * .9 * lim(sb * 2); pi += Math.sin(sb * 2.4) * .5; }
    olha(P[0] + tr[0] * 3, y, z, P[3] + tr[1] + (sb ? sb * .7 : 0), pi, ro); const m = sb ? Math.min(.93, .5 + sb * .33) : 0; veuCor(m > abre ? 'agua' : 'preto', Math.max(abre, m)); if (sb > 1.7) F.pronto = 1; }
  F.ini(); return F;
}
