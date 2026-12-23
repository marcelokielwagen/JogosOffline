// Dragão alado inteiro (cabeça, corpo, asas de couro, patas e cauda) e o guerreiro que foge dele, na arena da Mesa dos Dragões.
import * as THREE from 'three';
import { membro, torno, fundir } from '../modelagem.js';
import { criarCabeca, criarCorpo, couro, pata } from './dragao.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Corpo que ondula: o mesmo movimento entra em todos os materiais, para espinhos e patas acompanharem as escamas
function ondular(m, uni) {
  const antes = m.onBeforeCompile, c = m; c.onBeforeCompile = (s, r) => { antes.call(c, s, r); s.uniforms.onda = uni; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float onda;').replace('#include <project_vertex>', '{ float k = clamp((-position.z - 55.) / 170., 0., 1.); transformed.x += sin(position.z * .035 + onda) * k * k * 42.; transformed.y += sin(position.z * .03 + onda * .7 + 1.) * k * 13.; }\n#include <project_vertex>'); }; c.customProgramCacheKey = () => 'onda' + (c.defines && 'CORPO' in c.defines ? 'c' : c.brasa ? 'p' : ''); return c;
}
let couroAsaT = null;
function texturaAsa() {
  if (couroAsaT) return couroAsaT; const q = document.createElement('canvas'); q.width = q.height = 256; const g = q.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  const veia = (x, y, a, l, w) => { if (w < .4) return; g.strokeStyle = `rgba(20,20,20,${.25 + w * .12})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 6; i++) { a += (Math.random() - .5) * .5; x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); if (Math.random() < .55) veia(x, y, a + (Math.random() < .5 ? -.8 : .8), l * .75, w * .55); } g.stroke(); };
  for (let i = 0; i < 11; i++) veia(i * 25, 0, 1.5, 17, 3); for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 12, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(q); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return couroAsaT = t;
}
// Película da asa: leque entre dedos, com a beirada recortada em arcos e levemente estufada
function pelicula(origem, pontas, m) {
  const pos = [], uv = [], N = 9, K = 8, linha = []; for (let i = 0; i < pontas.length - 1; i++) for (let k = i ? 1 : 0; k <= K; k++) { const u = k / K, p = pontas[i].clone().lerp(pontas[i + 1], u); p.lerp(origem, Math.sin(u * Math.PI) * .2); linha.push(p); }
  const idx = []; linha.forEach((p, i) => { for (let r = 0; r <= N; r++) { const t = r / N, q = origem.clone().lerp(p, t); q.y -= Math.sin(t * Math.PI) * 3.2 * Math.abs(Math.sin(i / K * Math.PI)); pos.push(q.x, q.y, q.z); uv.push(q.x / 70, q.z / 70); } });
  for (let i = 0; i < linha.length - 1; i++) for (let r = 0; r < N; r++) { const a = i * (N + 1) + r, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = true; return o;
}

// Dragão completo. Tamanho original: uns 230 de comprimento e 230 de ponta a ponta das asas
export function criarAlado(M, { cor, realce, barriga, asa }, detalhe) {
  const onda = { value: 0 }, g = new THREE.Group(), corpo = new THREE.Group(), pele = couro({ cor, realce, barriga, tamanho: 24 }), peleC = ondular(couro({ cor, realce, barriga, corpo: true, relevo: 1 }), onda), peleP = ondular(couro({ cor, realce, barriga, tamanho: 11 }), onda), Mo = { ...M, espinho: ondular(M.espinho.clone(), onda), chifre: ondular(M.chifre.clone(), onda) };
  const h = criarCabeca(pele, M, { detalhe, inteira: true }); h.g.scale.setScalar(.34); h.g.position.set(0, -6, 26); fundir(h.cima); fundir(h.baixo);
  const b = criarCorpo([V(0, 8, 4), V(0, 9, -12), V(0, 5, -32), V(0, 1, -54), V(0, 0, -80), V(0, 0, -112), V(0, 0, -150), V(0, 0, -190), V(0, 1, -226)], [7.5, 6.6, 8.5, 12, 11, 8, 5, 2.6, .5], peleC, Mo, { espinhos: 34, n: 110 }); corpo.add(b.g);
  corpo.add(membro([[0, 1, -218], [0, 2, -232], [0, 1, -252]], [1.2, 9, .3], Mo.espinho, { achat: .18, n: 12 }));
  for (const s of [-1, 1]) { corpo.add(pata(V(s * 7, -4, -46), V(s * 15, -13, -40), V(s * 13, -21, -30), V(s * .1, -.35, 1).normalize(), 3.4, peleP, Mo)); corpo.add(pata(V(s * 7, -3, -88), V(s * 17, -10, -98), V(s * 14, -20, -108), V(0, -.5, -1).normalize(), 3.8, peleP, Mo)); }
  const solto = new THREE.Group(); b.g.children.slice().forEach(o => solto.add(o)); corpo.children.slice().forEach(o => { if (o.isGroup) o.children.slice().forEach(x => solto.add(x)); else solto.add(o); }); fundir(solto); solto.traverse(o => { o.frustumCulled = false; }); g.add(h.g, solto);
  const mAsa = new THREE.MeshStandardMaterial({ color: asa, map: texturaAsa(), side: THREE.DoubleSide, roughness: .5, envMapIntensity: 1.1, emissive: asa, emissiveMap: texturaAsa(), emissiveIntensity: .22 });
  const asas = [-1, 1].map(s => {
    const e = v => V(v[0] * s, v[1], v[2]), ombro = new THREE.Group(), cot = new THREE.Group(), osso = (pts, r, o) => o.add(membro(pts.map(e), r, pele, { n: 12, seg: 9 })); ombro.position.set(s * 7, 7, -44);
    osso([[0, 0, 0], [20, 4, 9], [40, 2, 4]], [4.6, 3.6, 3.2], ombro); const q = [e([40, 1.5, 4]), e([36, 0, -46]), e([12, -1, -50]), e([2, -2, -52])]; ombro.add(pelicula(e([6, 0, 0]), q, mAsa));
    cot.position.copy(e([40, 2, 4])); const pulso = [24, 3, 13], dedos = [[84, 0, 2], [80, -1, -34], [56, -2, -58], [24, -2, -62], [-4, -2, -50]]; osso([[0, 0, 0], [13, 3, 9], pulso], [3.2, 2.7, 2.4], cot); dedos.slice(0, 4).forEach(d => osso([pulso, [(pulso[0] + d[0]) / 2, 4, (pulso[2] + d[2]) / 2 + 4], d], [2, 1.4, .4], cot));
    cot.add(pelicula(e(pulso), dedos.map(e), mAsa)); cot.add(pelicula(e([0, 0, 0]), [e(pulso), e(dedos[4])], mAsa)); cot.add(membro([pulso, [27, 6, 20], [31, 5, 27]].map(e), [2, 1.3, .1], M.chifre, { n: 6, seg: 7 })); fundir(ombro); fundir(cot); ombro.add(cot); g.add(ombro); return { ombro, cot, s };
  });
  // t = tempo, ritmo = batidas de asa, planar = 0 bate, 1 plana
  return { g, h, pele, peleC, peleP, mover(t, ritmo = 4.2, planar = 0) { onda.value = t * 2.4; const k = 1 - planar * .85, a = Math.sin(t * ritmo), b2 = Math.sin(t * ritmo - 1); for (const w of asas) { w.ombro.rotation.set(.05 - b2 * .1 * k, 0, w.s * (.16 + .55 * a * k)); w.cot.rotation.z = w.s * (-.12 + .5 * b2 * k); } h.g.rotation.x = .1 - a * .06 * k; return a; } };
}

// Guerreiro de armadura, com capa, elmo de chifres e espada: uns 26 de altura
export function criarGuerreiro() {
  const m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o }), aco = m(0xa8adb4, { metalness: .95, roughness: .3, envMapIntensity: 2.4 }), ouro = m(0xd09038, { metalness: 1, roughness: .3, envMapIntensity: 2.4 }), couroM = m(0x4a2816), pele = m(0xb87f5c), pano = m(0x9a1a10, { side: THREE.DoubleSide, roughness: .8 }), lamina = m(0xdfe6ee, { metalness: 1, roughness: .12, envMapIntensity: 3, emissive: 0xff8a30, emissiveIntensity: 0 });
  const g = new THREE.Group(), tronco = new THREE.Group(), s2 = o => { o.castShadow = o.receiveShadow = true; return o; }, por = (pai, geo, mt, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = s2(new THREE.Mesh(geo, mt)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); pai.add(o); return o; };
  tronco.position.y = 12.5; g.add(tronco); tronco.add(torno([[0, 2.2, 1.7], [2, 2, 1.5], [5, 3, 2], [7, 3.1, 1.9], [8.4, 1.5, 1.2]], aco, { n: 18, seg: 20 })); tronco.add(torno([[-3.6, 3.5, 2.8], [-1, 2.7, 2.2], [.6, 2.3, 1.8]], couroM, { n: 8, seg: 18, onda: a => 1 + Math.cos(a * 9) * .05 }));
  por(tronco, new THREE.TorusGeometry(2.25, .4, 8, 22), ouro, 0, .4, 0, Math.PI / 2).scale.y = .8; por(tronco, new THREE.SphereGeometry(.8, 10, 8), ouro, 0, 5.4, 1.9);
  const cab = new THREE.Group(); cab.position.y = 9.4; tronco.add(cab); por(cab, new THREE.SphereGeometry(1.75, 18, 14), pele, 0, 1.3, .2); por(cab, new THREE.SphereGeometry(2.1, 20, 12, 0, 7, 0, 1.75), aco, 0, 1.6, 0); por(cab, new THREE.CylinderGeometry(2.15, 2.6, 1.6, 20, 1, true, .9, 4.5), aco, 0, .7, 0); por(cab, new THREE.BoxGeometry(.5, 2.4, .5), ouro, 0, 1.7, 2);
  for (const s of [-1, 1]) { cab.add(membro([[s * 1.8, 2.6, .3], [s * 3.2, 3.4, .5], [s * 3.6, 5.4, .8]], [.6, .45, .08], ouro, { n: 8, seg: 7 })); const o = por(tronco, new THREE.SphereGeometry(1.7, 14, 10, 0, 7, 0, 1.7), aco, s * 3.6, 7.3, 0, 0, 0, -s * .35); o.scale.set(1.1, 1, 1.15); }
  const membros = {}; for (const s of [-1, 1]) {
    const br = new THREE.Group(), ante = new THREE.Group(); br.position.set(s * 3.7, 6.9, 0); br.add(membro([[0, 0, 0], [0, -4.2, 0]], [1, .85], couroM, { n: 5, seg: 10 })); ante.position.y = -4.2; ante.add(membro([[0, 0, 0], [0, -3.8, 0]], [.95, .7], aco, { n: 5, seg: 10 })); por(ante, new THREE.SphereGeometry(.85, 10, 8), pele, 0, -4.4, 0); br.add(ante); tronco.add(br);
    const co = new THREE.Group(), can = new THREE.Group(); co.position.set(s * 1.5, 11.4, 0); co.add(membro([[0, 0, 0], [0, -5.4, 0]], [1.45, 1.05], couroM, { n: 5, seg: 10 })); can.position.y = -5.4; can.add(membro([[0, 0, 0], [0, -4.8, 0]], [1.15, .8], aco, { n: 5, seg: 10 })); por(can, new THREE.SphereGeometry(1.2, 12, 8), ouro, 0, 0, .4); can.add(membro([[0, -5.2, -.6], [0, -5.3, 1.8]], [.95, .7], couroM, { n: 4, seg: 9 })); co.add(can); g.add(co); membros[s] = { br, ante, co, can };
  }
  const esp = new THREE.Group(); por(esp, new THREE.BoxGeometry(.9, 12, .22), lamina, 0, 7.4, 0); por(esp, new THREE.ConeGeometry(.45, 1.6, 4), lamina, 0, 14.2, 0, 0, Math.PI / 4).scale.z = .35; por(esp, new THREE.BoxGeometry(3.4, .6, .7), ouro, 0, 1.2, 0); por(esp, new THREE.CylinderGeometry(.35, .35, 2.4, 8), couroM, 0, 0, 0); esp.position.y = -4.5; esp.rotation.x = 1.5; membros[1].ante.add(esp);
  const esc = por(membros[-1].ante, new THREE.SphereGeometry(4.4, 22, 10, 0, 7, 0, .75), ouro, -1.2, -2.4, 0, 0, 0, 1.57); esc.visible = false;
  // capa de pano: ondula ao correr
  const gc = new THREE.PlaneGeometry(6.4, 11, 6, 8); gc.translate(0, -5.5, 0); const capa = s2(new THREE.Mesh(gc, pano)), base = gc.attributes.position.array.slice(); capa.position.set(0, 7.8, -1.7); tronco.add(capa); g.scale.setScalar(1.15);
  return { g, lamina, escudo: esc, mover(t, corre, golpe) {
    const f = t * 11, A = corre; for (const s of [-1, 1]) { const a = Math.sin(f) * s, q = membros[s]; q.co.rotation.x = -a * .95 * A; q.can.rotation.x = Math.max(0, Math.sin(f * 1 + (s > 0 ? 1.2 : 4.34))) * 1.5 * A + .1; q.br.rotation.x = a * .9 * A - .1; q.ante.rotation.x = -(.35 + A * 1.05); q.br.rotation.z = s * .16; }
    if (golpe > 0) { const u = 1 - golpe; membros[1].br.rotation.x = -2.9 + Math.min(1, u * 2.4) * 2.7; membros[1].ante.rotation.x = -.25; } tronco.rotation.x = .3 * A; tronco.rotation.y = Math.sin(f) * .16 * A; g.position.y += Math.abs(Math.cos(f)) * 1.5 * A; cab.rotation.y = Math.sin(t * 1.6) * .5 * (1 - A * .4) + A * .25;
    const p = gc.attributes.position; for (let i = 0; i < p.count; i++) { const y = -base[i * 3 + 1] / 11; p.setZ(i, -y * (1.2 + A * 7.5) + Math.sin(t * 9 - y * 5 + base[i * 3]) * y * (.4 + A * .9)); p.setY(i, base[i * 3 + 1] * (1 - A * .3 * y)); } p.needsUpdate = true; gc.computeVertexNormals();
  } };
}
