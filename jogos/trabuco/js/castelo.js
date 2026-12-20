// Blocos dos fortes: física (Rapier), rachaduras, quebra em cacos, barris e o sino.
/* global THREE */
import RAPIER from '../../../lib/rapier/rapier.js';
import { MEU } from './dados.js';
export const GRAV = 12;
const r = (a, b) => a + Math.random() * (b - a);

export function caixa(x, y, z, quina = .07, amassa = .035) {       // bloco com quinas gastas
  const g = new THREE.BoxGeometry(x, y, z, 6, 4, 4), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, cor = [], a = new THREE.Vector3(), b = new THREE.Vector3();
  const encaixa = (v, h, seg) => { const k = Math.round((v / h + 1) / 2 * seg); return k === 0 ? -h : k === seg ? h : k === 1 ? -h + quina : k === seg - 1 ? h - quina : v; };
  for (let i = 0; i < p.count; i++) {
    const ox = p.getX(i), oy = p.getY(i), oz = p.getZ(i), nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    a.set(encaixa(ox, x / 2, 6), encaixa(oy, y / 2, 4), encaixa(oz, z / 2, 4));
    b.set(Math.max(-x / 2 + quina, Math.min(x / 2 - quina, a.x)), Math.max(-y / 2 + quina, Math.min(y / 2 - quina, a.y)), Math.max(-z / 2 + quina, Math.min(z / 2 - quina, a.z)));
    const d = a.clone().sub(b), borda = (Math.abs(d.x) > .001) + (Math.abs(d.y) > .001) + (Math.abs(d.z) > .001) > 1; d.normalize();
    const s = (Math.sin(a.x * 3.1 + a.y * 5.3) + Math.sin(a.z * 4.7 + a.x * 2.3 + 1)) * .5 * amassa; b.addScaledVector(d, quina + s - amassa * .6);
    p.setXYZ(i, b.x, b.y, b.z); n.setXYZ(i, d.x, d.y, d.z); const c = borda ? .42 : 1; cor.push(c, c, c);
    if (nx > .5) u.setXY(i, oz / 3.2, oy / 3.2); else if (ny > .5) u.setXY(i, ox / 3.2, oz / 3.2); else u.setXY(i, ox / 3.2, oy / 3.2);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); return g;
}
const branco = g => { g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g; };

const FORMAS = {
  longo:  { t: [2.4, 1.2, 1.2], mat: 'pedra', n: 330, vida: 11 }, meio: { t: [1.2, 1.2, 1.2], mat: 'pedra', n: 130, vida: 8 },
  grande: { t: [3.6, 1.2, 1.2], mat: 'pedra', n: 150, vida: 15 }, ameia: { t: [.9, .9, .9], mat: 'pedra', n: 110, vida: 6 },
  portao: { t: [2.4, 1.2, .8], mat: 'madeira', n: 12, vida: 6 }, tabua: { t: [3.6, .35, 1.2], mat: 'madeira', n: 60, vida: 5 },
  pranchao: { t: [4.8, .35, 1.2], mat: 'madeira', n: 24, vida: 6 }, pilar: { t: [.6, 2.8, .6], mat: 'madeira', n: 12, vida: 9 },
  telhado: { mat: 'telha', n: 14, vida: 7, cone: [2.15, 2.7] }, coroa: { mat: 'telha', n: 3, vida: 12, cone: [2.45, 3.2] },
  barril: { mat: 'barril', n: 14, vida: 2.2, cil: [.55, 1.3] }, sino: { mat: 'bronze', n: 2, vida: 1e9, cil: [.95, 1.7] }
};
const DENS = { pedra: 2.4, madeira: .75, telha: .9, barril: 1.1, bronze: 4 };

export async function criarMundo({ cena, T, F, movel, aoSom }) {
  await RAPIER.init();
  const mats = {}, uT = { value: 0 };
  function material(nome, o) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDano;varying float vDano;').replace('#include <uv_vertex>', `#include <uv_vertex>
        vDano=aDano;vec2 des=${nome === 'pedra' ? 'fract(vec2(float(gl_InstanceID)*.377,float(gl_InstanceID)*.619))' : 'vec2(0.)'};
        #ifdef USE_MAP\n vMapUv+=des;\n#endif\n#ifdef USE_NORMALMAP\n vNormalMapUv+=des;\n#endif\n#ifdef USE_ROUGHNESSMAP\n vRoughnessMapUv+=des;\n#endif`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDano;').replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP\n diffuseColor.rgb*=mix(1.,smoothstep(.1,1.,sampledDiffuseColor.a),clamp(vDano*1.5,0.,1.))*(1.-vDano*.28);diffuseColor.a=1.;\n#endif');
    };
    m.customProgramCacheKey = () => 'forte-' + nome; return mats[nome] = m;
  }
  material('pedra', { map: T.pedra, normalMap: T.pedraN, roughnessMap: T.pedraR });
  material('madeira', { map: T.madeira, normalMap: T.madeiraN, roughnessMap: T.madeiraR });
  material('telha', { map: T.telha, normalMap: T.telhaN, roughnessMap: T.telhaR });
  material('barril', { map: T.madeira, normalMap: T.madeiraN, color: 0xc98f62, roughness: .8 });
  material('bronze', { color: 0xb98a45, metalness: 1, roughness: .3, envMapIntensity: 1.6 });
  const matMastro = new THREE.MeshStandardMaterial({ color: 0x4a3826 });

  const geo = f => {
    if (f.t) return caixa(...f.t, f.mat === 'pedra' ? .075 : .04, f.mat === 'pedra' ? .04 : .015);
    if (f.cone) { const g = new THREE.ConeGeometry(f.cone[0], f.cone[1], 8, 6).toNonIndexed(); g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4, u.getY(i) * 1.25); return branco(g); }
    if (f.mat === 'barril') return branco(new THREE.LatheGeometry([[0, -.65], [.44, -.65], [.46, -.5], [.48, -.49], [.48, -.4], [.5, -.39], [.56, 0], [.5, .39], [.48, .4], [.48, .49], [.46, .5], [.44, .65], [0, .65]].map(p => new THREE.Vector2(...p)), 18));
    return branco(new THREE.LatheGeometry([[0, -.62], [.7, -.62], [.82, -.84], [.97, -.85], [.95, -.72], [.8, -.5], [.68, -.15], [.6, .3], [.5, .56], [.3, .7], [.14, .72], [.14, .85], [0, .87]].map(p => new THREE.Vector2(...p)), 36));
  };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), cor = new THREE.Color(), nada = new THREE.Matrix4().makeScale(0, 0, 0);
  const malha = (g, mat, n) => { g.setAttribute('aDano', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); const m = new THREE.InstancedMesh(g, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < n; i++) { m.setMatrixAt(i, nada); m.setColorAt(i, cor.set(0xffffff)); } m.livre = [...Array(n).keys()].reverse(); cena.add(m); return m; };
  for (const k in FORMAS) FORMAS[k].malha = malha(geo(FORMAS[k]), mats[FORMAS[k].mat], FORMAS[k].n);
  const NC = movel ? 70 : 150, gC = new THREE.IcosahedronGeometry(1, 1);
  { const p = gC.attributes.position; for (let i = 0; i < p.count; i++) { const k = .72 + .3 * Math.sin(p.getX(i) * 5 + p.getY(i) * 7.7 + p.getZ(i) * 3.1); p.setXYZ(i, p.getX(i) * k * 1.15, p.getY(i) * k * .8, p.getZ(i) * k); } gC.computeVertexNormals(); branco(gC); }
  const cacos = { pedra: malha(gC, mats.pedra, NC), madeira: malha(caixa(1.2, .16, .22, .03, .02), mats.madeira, NC), telha: malha(caixa(.5, .1, .4, .02, .02), mats.telha, NC) };

  // bandeiras: verde-petróleo (jogador) e ferrugem (rival)
  const matPano = [0x1f6b63, 0xb3521f].map(c => { const m = new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: .9 }); m.onBeforeCompile = s => { s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z+=sin(position.x*3.2-uT*6.)*.16*position.x;transformed.y+=sin(position.x*2.-uT*4.)*.06*position.x;'); }; return m; });
  const gPano = new THREE.PlaneGeometry(1.9, 1.05, 12, 4).translate(.97, 0, 0), gMastro = new THREE.CylinderGeometry(.04, .05, 2.4, 6);

  let mundo = null, blocos = [], lascas = [], tinta = 0xffffff, tintaT = 0xffffff, quebras = 0, bandeiras = [], ac = 0; const tiros = [];
  const conta = b => b.f.mat !== 'barril' && b.nome !== 'sino';
  const W = { GRAV, lento: 1, golpe: 1, polvora: 1, tiros, aoBater: () => {}, sinos: [null, null], total: [1, 1], get blocos() { return blocos; },
    limpar(cPedra, cTelha) {
      for (const b of blocos) if (!b.morto) esconder(b); for (const l of lascas) esconder(l); for (const b of bandeiras) b.removeFromParent();
      if (mundo) mundo.free(); blocos = []; lascas = []; bandeiras = []; tiros.length = 0; tinta = cPedra; tintaT = cTelha; ac = 0; W.lento = 1;
      mundo = new RAPIER.World({ x: 0, y: -GRAV, z: 0 });
      const ch = (x, y, z, a, b, c) => mundo.createCollider(RAPIER.ColliderDesc.cuboid(a, b, c).setFriction(.95).setTranslation(x, y, z));
      ch(64, -2, 0, 41, 2, 60); ch(-64, -2, 0, 41, 2, 60); ch(0, -11, 0, 30, 2, 60);
    },
    erguer(lado, forte, vida) {      // lado 0 = jogador (olha para +x), 1 = rival
      const f = forte || MEU, d = lado ? -1 : 1, cx = lado ? 44 : -60;
      const B = (forma, u, y, v, ang = 0) => novo(forma, cx + d * u, y, d * v, ang, lado, vida);
      const torre = (u, v, L, n, teto) => {
        const gr = L > 3, a = L / 2, fm = gr ? 'grande' : 'longo', O = L + 1.2;
        for (let y = 0; y < n; y++) for (let k = 0; k < 4; k++) { const e = y % 2 ? 1 : -1, g = k * Math.PI / 2, x0 = e * .6, z0 = a; B(fm, u + x0 * Math.cos(g) + z0 * Math.sin(g), .6 + y * 1.2, v - x0 * Math.sin(g) + z0 * Math.cos(g), g); }
        const Y = n * 1.2, np = gr ? 4 : 3; for (let i = 0; i < np; i++) B(gr ? 'pranchao' : 'tabua', u, Y + .175, v + (i - (np - 1) / 2) * 1.2);
        const q = O / 2 - .45; for (const [x, z] of gr ? [[1, 1], [1, -1], [-1, 1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]] : [[1, 1], [1, -1], [-1, 1], [-1, -1]]) B('ameia', u + x * q, Y + .8, v + z * q);
        if (teto === 1 && !gr) { for (const z of [-1.2, 1.2]) B('tabua', u, Y + 1.425, v + z); bandeira(B('telhado', u, Y + 1.6 + 1.35, v), lado, 1.2); }
        else if (teto === 1) bandeira(B('meio', u, Y + .95, v), lado, .5);
        return Y + .35;
      };
      const [su, sv, sn] = f.sino, Y = torre(su, sv, 3.6, sn, 2);                      // campanário
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) B('pilar', su + x * 1.15, Y + 1.4, sv + z * 1.15);
      for (const z of [-1.2, 1.2]) B('tabua', su, Y + 2.975, sv + z);
      bandeira(B('coroa', su, Y + 3.15 + 1.6, sv), lado, 1.45); B('ameia', su, Y + .45, sv);
      W.sinos[lado] = B('sino', su, Y + .9 + .85, sv);
      for (const [u, v, L, n, t] of f.torres) torre(u, v, L, n, t);
      for (const [u, v, n, h, porta] of f.muros) {
        const c = n * 2.4, z0 = v - c / 2, meio = (n - 1) / 2;
        for (let y = 0; y < h; y++) {
          const Y2 = .6 + y * 1.2;
          if (porta && n % 2 && y < 2) for (let i = 0; i < n; i++) { const z = z0 + 1.2 + i * 2.4; if (i === meio) B('portao', u, Y2, z, Math.PI / 2); else if (y % 2) { B('meio', u, Y2, z - .6); B('meio', u, Y2, z + .6); } else B('longo', u, Y2, z, Math.PI / 2); }
          else if (y % 2) { B('meio', u, Y2, z0 + .6); for (let i = 0; i < n - 1; i++) B('longo', u, Y2, z0 + 2.4 + i * 2.4, Math.PI / 2); B('meio', u, Y2, z0 + c - .6); }
          else for (let i = 0; i < n; i++) B('longo', u, Y2, z0 + 1.2 + i * 2.4, Math.PI / 2);
        }
        for (let i = 0; i < n; i++) B('ameia', u, h * 1.2 + .45, z0 + 1.2 + i * 2.4);
      }
      for (const [u, v] of f.barris) B('barril', u, .65, v);
      W.total[lado] = blocos.filter(b => b.lado === lado && conta(b)).length;
    },
    preparar() { for (let i = 0; i < 4; i++) mundo.step(); for (const b of blocos) { b.o.copy(b.c.translation()); b.pv = null; b.c.sleep(); desenhar(b); } for (const b of W.sinos) if (b) b.y0 = b.o.y; sujar(); },
    inteiro(lado) {                  // 0..1: quanto do forte está de pé (25% já é ruína); sino no chão = 0
      let n = 0; for (const b of blocos) if (b.lado === lado && !b.morto && conta(b) && b.p.distanceTo(b.o) < 1) n++;
      const s = W.sinos[lado]; if (!s || s.p.y < s.y0 - 2.6) return 0; return Math.max(0, (n / W.total[lado] - .25) / .75);
    },
    atirar(p, v, o) {
      const c = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x, p.y, p.z).setLinvel(v.x, v.y, v.z).setAngvel({ x: r(-4, 4), y: r(-2, 2), z: r(-4, 4) }).setCcdEnabled(true));
      mundo.createCollider(RAPIER.ColliderDesc.ball(o.raio).setDensity(o.dens).setFriction(.8).setRestitution(.12), c);
      const t = { c, o, p: new THREE.Vector3().copy(p), v: new THREE.Vector3().copy(v), q: new THREE.Quaternion(), idade: 0, bateu: false, depois: 0, fim: false }; tiros.push(t); return t;
    },
    removerTiro(t) { if (!t.fim) { t.fim = true; mundo.removeRigidBody(t.c); } const i = tiros.indexOf(t); if (i >= 0) tiros.splice(i, 1); },
    explodir(p, raio, forca, dano) {
      raio *= W.polvora; F.explosao(p, raio / 5.2); aoSom('explosao', p, Math.min(1.3, raio / 5));
      for (const b of [...blocos]) { if (b.morto) continue; const dx = b.p.x - p.x, dy = b.p.y - p.y, dz = b.p.z - p.z, d = Math.hypot(dx, dy, dz); if (d > raio) continue; const k = 1 - d / raio, m = b.c.mass() * forca * k / (d + .4); b.c.applyImpulse({ x: dx * m, y: (dy + 1.1) * m, z: dz * m }, true); b.pv = null; ferir(b, dano * k); }
    },
    incendiar(p, raio, tempo) { for (const b of blocos) if (!b.morto && b.nome !== 'sino' && b.p.distanceTo(p) < raio) b.fogo = Math.max(b.fogo, b.f.mat === 'pedra' ? tempo * .45 : tempo); },
    agitado() { let n = 0; for (const b of blocos) if (!b.morto && b.vel > .7) n++; return n; },
    ardendo() { return blocos.some(b => !b.morto && b.fogo > 0); },
    passo(dt) {
      uT.value += dt; ac = Math.min(ac + dt, .05); let mexeu = false;
      while (ac >= 1 / 60) { ac -= 1 / 60; mundo.timestep = W.lento / 60; mundo.step(); tique(W.lento / 60); mexeu = true; }
      if (!mexeu) return;
      for (const b of blocos) if (!b.morto && (b.suja || !b.c.isSleeping())) desenhar(b);
      for (let i = lascas.length - 1; i >= 0; i--) { const l = lascas[i]; l.t -= dt; if (l.t <= 0 || l.p.y < -9) { tirar(l); lascas.splice(i, 1); } else desenhar(l, Math.min(1, l.t * 1.5)); }
      for (const t of tiros) { t.p.copy(t.c.translation()); t.q.copy(t.c.rotation()); }
      sujar();
    }
  };
  function sujar() { for (const m of [...Object.values(FORMAS).map(f => f.malha), ...Object.values(cacos)]) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aDano.needsUpdate = true; if (m.pintou) { m.instanceColor.needsUpdate = true; m.pintou = false; } } }
  function desenhar(b, e = 1) { b.p.copy(b.c.translation()); Q.copy(b.c.rotation()); S.setScalar(e); if (b.esc) S.multiply(b.esc); b.m.setMatrixAt(b.i, M.compose(b.p, Q, S)); b.suja = false; if (b.band) { b.band.position.copy(b.p); b.band.quaternion.copy(Q); } }
  function esconder(b) { b.m.setMatrixAt(b.i, nada); b.m.livre.push(b.i); b.m.geometry.attributes.aDano.array[b.i] = 0; b.m.instanceMatrix.needsUpdate = true; if (b.band) b.band.visible = false; }
  function tirar(b) { b.morto = true; mundo.removeRigidBody(b.c); esconder(b); }
  function bandeira(b, lado, y) { const g = new THREE.Group(), m = new THREE.Mesh(gMastro, matMastro), p = new THREE.Mesh(gPano, matPano[lado]); m.position.y = y + 1; p.position.y = y + 1.65; p.rotation.y = .9; m.castShadow = p.castShadow = true; g.add(m, p); cena.add(g); b.band = g; bandeiras.push(g); }
  function pinta(m, i, mat, v) { m.setColorAt(i, cor.set(mat === 'pedra' ? tinta : mat === 'telha' ? tintaT : 0xffffff).multiplyScalar(v)); m.pintou = true; }
  function novo(nome, x, y, z, ang, lado, vida) {
    const f = FORMAS[nome], i = f.malha.livre.pop(); if (i == null) throw new Error('faltou espaço para ' + nome);
    const c = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setRotation(Q.setFromAxisAngle(P.set(0, 1, 0), ang)).setLinearDamping(.02).setAngularDamping(.12));
    let d; if (f.t) d = RAPIER.ColliderDesc.cuboid(f.t[0] / 2 - .012, f.t[1] / 2, f.t[2] / 2 - .012);
    else if (f.cone) { const pts = [0, f.cone[1] / 2, 0]; for (let k = 0; k < 8; k++) pts.push(Math.sin(k * Math.PI / 4) * f.cone[0], -f.cone[1] / 2, Math.cos(k * Math.PI / 4) * f.cone[0]); d = RAPIER.ColliderDesc.convexHull(new Float32Array(pts)); }
    else d = RAPIER.ColliderDesc.cylinder(f.cil[1] / 2, f.cil[0]);
    mundo.createCollider(d.setDensity(DENS[f.mat] * (nome === 'pilar' ? 2.5 : 1)).setFriction(.9).setRestitution(.02), c);
    const hp = f.vida * (f.mat === 'barril' ? 1 : vida) * (nome === 'pilar' && !lado ? 2.5 : 1), b = { nome, f, m: f.malha, i, c, lado, p: new THREE.Vector3(x, y, z), o: new THREE.Vector3(x, y, z), vida: hp, max: hp, pv: null, vel: 0, fogo: 0, som: 0 };
    pinta(b.m, i, f.mat, r(.8, 1.12)); blocos.push(b); return b;
  }
  function ferir(b, d) { if (b.morto || d <= 0 || b.nome === 'sino') return; b.vida -= d; b.m.geometry.attributes.aDano.array[b.i] = Math.min(1, 1 - Math.max(0, b.vida) / b.max); b.suja = true; if (b.vida <= 0) b.cair = true; }
  function quebrar(b) {
    const w = { ...b.c.linvel() }, mat = b.f.mat, p = b.p.clone(); tirar(b); if (b.fogo > 0) F.faisca(p, 6);
    if (mat === 'barril') { W.explodir(p, 6.4, 13, 15); return; }
    const k = mat === 'pedra' ? 'pedra' : mat === 'telha' ? 'telha' : 'madeira', q = movel || b.nome === 'ameia' ? 3 : 6, t = b.f.t || [2, 1.4, 2], m = cacos[k];
    for (let i = 0; i < q; i++) {
      if (!m.livre.length) { const j = lascas.findIndex(l => l.m === m); if (j < 0) break; tirar(lascas[j]); lascas.splice(j, 1); }
      const s = k === 'pedra' ? r(.2, .5) : r(.7, 1.15), id = m.livre.pop(), c = mundo.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x + r(-.4, .4) * t[0], p.y + r(-.3, .4) * t[1], p.z + r(-.4, .4) * t[2]).setRotation(Q.setFromEuler(new THREE.Euler(r(0, 6), r(0, 6), r(0, 6)))).setLinvel(w.x * .7 + r(-3, 3), w.y * .5 + r(0, 4), w.z * .7 + r(-3, 3)).setAngvel({ x: r(-7, 7), y: r(-7, 7), z: r(-7, 7) }));
      mundo.createCollider((k === 'pedra' ? RAPIER.ColliderDesc.cuboid(s * .62, s * .5, s * .6) : k === 'telha' ? RAPIER.ColliderDesc.cuboid(.25 * s, .06, .2 * s) : RAPIER.ColliderDesc.cuboid(.6 * s, .08, .11)).setDensity(DENS[k] * .6).setFriction(.8).setRestitution(.2), c);
      pinta(m, id, k, r(.75, 1.1)); lascas.push({ m, i: id, c, p: new THREE.Vector3(), esc: k === 'pedra' ? new THREE.Vector3(s, s * r(.7, 1), s * r(.7, 1.1)) : new THREE.Vector3(s, 1, k === 'telha' ? s : 1), t: r(4, 9) });
    }
    F.poeira(p, movel ? 4 : 8, 1, k === 'pedra' ? [.62, .57, .5] : k === 'telha' ? [.5, .33, .26] : [.42, .33, .24]); aoSom(k === 'madeira' ? 'madeira' : 'quebra', p, 1);
  }
  function tique(h) {
    for (const t of [...tiros]) {
      const v = t.c.linvel(), dv = Math.hypot(v.x - t.v.x, v.y - t.v.y + GRAV * h, v.z - t.v.z); t.idade += h; t.p.copy(t.c.translation()); t.v.copy(v); if (t.bateu) t.depois += h;
      if (dv > 2.2 && t.idade > .05) { if (!t.bateu) { t.bateu = true; W.aoBater(t, dv); } else if (dv > 5) { aoSom('baque', t.p, dv / 22); F.poeira(t.p, 4, .8); } }
    }
    quebras = 0;
    for (const b of [...blocos]) {
      if (b.morto) continue;
      if (b.fogo > 0) { b.fogo -= h; ferir(b, h * (b.f.mat === 'pedra' ? .5 : 2)); if (Math.random() < h * (movel ? 7 : 14)) F.chama({ x: b.p.x, y: b.p.y + .5, z: b.p.z }); if (b.fogo > 2 && Math.random() < h * .35) for (const o of blocos) if (!o.morto && o.fogo <= 0 && o.f.mat !== 'pedra' && o.nome !== 'sino' && o.p.distanceTo(b.p) < 3) { o.fogo = b.fogo * .8; break; } }
      if (b.cair) { if (quebras++ < 10) quebrar(b); continue; }
      if (b.c.isSleeping()) { b.pv = null; b.vel = 0; continue; }
      const v = b.c.linvel(); b.vel = Math.hypot(v.x, v.y, v.z);
      if (b.pv) {
        const d = Math.hypot(v.x - b.pv.x, v.y - b.pv.y + GRAV * h, v.z - b.pv.z); b.som -= h;
        if (d > 3.2) { ferir(b, (d - 3.2) * .85 * W.golpe); if (b.nome === 'sino') aoSom('sino', b.p, Math.min(1, d / 12)); else if (b.som <= 0) { b.som = .3; aoSom(b.f.mat === 'pedra' ? 'pedra' : 'madeira', b.p, Math.min(1, d / 14)); if (d > 5) F.poeira({ x: b.p.x, y: b.p.y - .5, z: b.p.z }, 2, .9); } }
      }
      b.pv = v; if (b.p.y < -8.2 && b.nome !== 'sino') { tirar(b); F.respingo({ x: b.p.x, y: -5, z: b.p.z }, 6); }
    }
    blocos = blocos.filter(b => !b.morto);
  }
  return W;
}

// ---------- o trabuco (máquina de arremesso) ----------
export function criarTrabuco({ cena, T }, dir) {
  const g = new THREE.Group(), md = new THREE.MeshStandardMaterial({ map: T.madeira, normalMap: T.madeiraN, roughness: .9, color: 0xe6d6bd }), fe = new THREE.MeshStandardMaterial({ color: 0x4b4a48, metalness: .85, roughness: .5 }), pd = new THREE.MeshStandardMaterial({ map: T.pedra, normalMap: T.pedraN, roughness: .95 }), corda = new THREE.MeshStandardMaterial({ color: 0x9b8560, roughness: 1 });
  const viga = (x, y, z, p, pai = g, m = md) => { const o = new THREE.Mesh(caixa(x, y, z, .03, .008), m); o.position.set(...p); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };
  const entre = (a, b, e, pai = g, m = md) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), o = viga(A.distanceTo(B), e, e, [0, 0, 0], pai, m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), B.sub(A).normalize()); return o; };
  for (const z of [-1.25, 1.25]) { viga(6.4, .42, .42, [0, .62, z]); entre([-2.3, .8, z], [0, 4.9, z * .8], .34); entre([2.3, .8, z], [0, 4.9, z * .8], .34); entre([-1.3, 2.5, z * .93], [1.3, 2.5, z * .93], .22); entre([0, .8, z], [0, 4.9, z * .8], .26); }
  for (const x of [-2.9, -1, 1, 2.9]) viga(.36, .36, 3, [x, .55, 0]);
  for (const x of [-2.3, 2.3]) for (const z of [-1.75, 1.75]) { const roda = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .26, 20), md), aro = new THREE.Mesh(new THREE.TorusGeometry(.62, .05, 6, 24), fe), cubo = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .4, 10), fe); roda.rotation.x = cubo.rotation.x = Math.PI / 2; for (const o of [roda, aro, cubo]) { o.position.set(x, .62, z); o.castShadow = true; g.add(o); } }
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 2.7, 12), fe); eixo.rotation.x = Math.PI / 2; eixo.position.y = 4.9; g.add(eixo);
  const braco = new THREE.Group(); braco.position.y = 4.9; g.add(braco);          // ponta comprida em -x, contrapeso em +x
  viga(5.2, .34, .34, [-2.2, 0, 0], braco); viga(2.4, .5, .5, [.4, 0, 0], braco); for (const x of [-3.6, -2.4, -1.2, 0, 1]) viga(.14, .56, .56, [x, 0, 0], braco, fe);
  const peso = new THREE.Group(); peso.position.x = 1.45; braco.add(peso); viga(1.5, 1.3, 1.5, [0, -1.35, 0], peso); viga(1.62, .14, 1.62, [0, -.95, 0], peso, fe); viga(1.62, .14, 1.62, [0, -1.75, 0], peso, fe); entre([0, 0, .5], [0, -.8, .6], .12, peso, fe); entre([0, 0, -.5], [0, -.8, -.6], .12, peso, fe);
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(.34, 0), pd); s.position.set(-.4 + (i % 3) * .4, -.62, -.3 + (i % 2) * .6); s.rotation.set(i, i * 2, 0); s.castShadow = true; peso.add(s); }
  const funda = new THREE.Group(); funda.position.x = -4.8; braco.add(funda); for (const z of [-.2, .2]) entre([0, 0, 0], [0, -1.5, z], .05, funda, corda);
  const bolsa = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 8, 0, 6.3, 1.7, 1.4), new THREE.MeshStandardMaterial({ color: 0x5d4128, roughness: 1, side: THREE.DoubleSide })); bolsa.position.y = -1.4; funda.add(bolsa);
  const carga = new THREE.Group(); carga.position.y = -1.45; funda.add(carga); cena.add(g);
  const REPOUSO = .62, SOLTA = -1.35, base = dir > 0 ? 0 : Math.PI; let t = -1, ang = REPOUSO, alvo = REPOUSO, solta = null;
  g.position.set(dir > 0 ? -30 : 31, 0, dir > 0 ? 0 : 15); g.rotation.y = base;
  return { g, carga, dir, boca: new THREE.Vector3(g.position.x + dir * 1.2, 9.6, g.position.z),
    puxar(k) { alvo = REPOUSO + k * .14; }, girar(a) { g.rotation.y = base + a; }, soltar(f) { t = 0; solta = f; }, zerar() { t = -1; solta = null; ang = alvo = REPOUSO; carga.visible = true; },
    passo(dt) {
      if (t < 0) ang += (alvo - ang) * Math.min(1, dt * 8);
      else {
        t += dt;
        if (t < .42) { const k = t / .42; ang = REPOUSO + .1 + (SOLTA - REPOUSO - .1) * k * k * k; }
        else { if (solta) { carga.visible = false; const f = solta; solta = null; f(); } const k = t - .42; if (t < 3.4) ang = SOLTA - .22 * Math.sin(k * 5) * Math.exp(-k * 1.9); else ang += (REPOUSO - ang) * Math.min(1, dt * 2.2); if (t > 5.4) { t = -1; alvo = REPOUSO; carga.visible = true; } }
      }
      braco.rotation.z = ang; peso.rotation.z = -ang; funda.rotation.z = t >= 0 && t < .42 ? -ang - t / .42 * 1.9 : t >= .42 ? -ang - 1.9 * Math.exp(-(t - .42) * 2) * Math.cos((t - .42) * 6) : -ang;
    } };
}
