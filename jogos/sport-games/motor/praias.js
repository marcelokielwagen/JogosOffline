// As praias do MAR LIVRE: cor da água, céu por horário e a terra no horizonte de cada lugar.
import { junta, onde, sorte, nuvem } from './texturas.js';
import { bloco, tubo, corV, malha, coqueiro } from './mundo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const CEU = {
  manha: { alto: '#1a68c8', meio: '#66aee8', baixo: '#dcecf2', dir: V(.55, .60, .40), sol: '#fff3dc', f: 3.4, nuvens: .50, chao: '#2a7a80' },
  tarde: { alto: '#2867b8', meio: '#86bade', baixo: '#fbe6c4', dir: V(-.60, .42, .36), sol: '#ffdfa8', f: 3.5, nuvens: .52, chao: '#3a7a78' },
  poente: { alto: '#3b4c8a', meio: '#d4868a', baixo: '#ffbf7a', dir: V(-.34, .13, -.92), sol: '#ffb066', f: 3.2, nuvens: .55, chao: '#5a5a72' },
  cinza: { alto: '#567a9a', meio: '#9db6c6', baixo: '#e2e8e6', dir: V(.52, .56, .42), sol: '#f8efdc', f: 2.9, nuvens: .72, chao: '#40646c' },
};
export const MARES = {
  joaquina: { agua: ['#0d4a4a', '#17786c', '#35a592', '#b5f0d8'], horas: ['manha', 'tarde', 'poente'], terra: 'morros' }, maresias: { agua: ['#0b4f43', '#178261', '#3fb083', '#c2f5d2'], horas: ['tarde', 'manha', 'poente'], terra: 'serra' },
  noronha: { agua: ['#06506e', '#0d8aa0', '#3cc4c4', '#c8fff0'], horas: ['manha', 'tarde', 'poente'], terra: 'irmaos' }, uluwatu: { agua: ['#083f66', '#0f7396', '#2fabbd', '#b8f4ee'], horas: ['poente', 'manha', 'tarde'], terra: 'falesia' },
  teahupoo: { agua: ['#062f5c', '#0c5a94', '#2590c0', '#a8e6f2'], horas: ['manha', 'cinza', 'tarde'], terra: 'vulcao' }, nazare: { agua: ['#10343f', '#175560', '#2a8088', '#a5dcd0'], horas: ['cinza', 'tarde', 'manha'], terra: 'farol' },
};

// faixa de terra vista do mar: relevo com cor por altura e inclinação, casas, coqueiros e um marco de cada lugar. Frente (areia) em z = 30
export function terra(tipo, leve) {
  const G = new THREE.Group(), r = sorte({ morros: 5, serra: 8, irmaos: 12, falesia: 21, vulcao: 33, farol: 44 }[tipo]), nv = nuvem(256, 6, 5, 17), N = (x, z) => { const i = ((x % 256) + 256) % 256, j = ((z % 256) + 256) % 256, a = i | 0, b = j | 0, u = i - a, v = j - b, q = (m, n) => nv[(n % 256) * 256 + m % 256]; return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; }, pico = (x, c, l) => Math.exp(-(((x - c) / l) ** 2));
  const alt = (x, v) => { const n = N(x * .55 + 40, v * 40), m = N(x * 1.9, v * 90 + 60), fim = 1 - ss(170, 250, Math.abs(x)); switch (tipo) {
    case 'serra': return fim * ((5 + 34 * n * n * 2.2) * ss(.10, .85, v) + m * 3 * ss(.08, .3, v)) + .4 * ss(0, .06, v) - .3;
    case 'irmaos': return (3 + 13 * n) * ss(.10, .6, v) * (1 - ss(120, 190, Math.abs(x))) + 30 * pico(x, 46, 7) ** .8 * ss(.05, .35, v) * (.85 + .3 * m) + 25 * pico(x, 64, 7.5) ** .8 * ss(.05, .35, v) * (.85 + .3 * m) + 44 * pico(x, -62, 6) * ss(.2, .6, v) + .4 * ss(0, .06, v) - .3;
    case 'falesia': { const l = ss(-120, -60, x) * (1 - ss(190, 240, x)); return l * (11 + 6 * n) * ss(.10 + .10 * m, .17 + .10 * m, v) + 1.4 * m * ss(0, .1, v) * l - .3; }
    case 'vulcao': return fim * 78 * Math.pow(1 - Math.abs(2 * N(x * .42 + 9, v * 26 + 5) - 1), 2.4) * ss(.14, .95, v) + 1.2 * ss(0, .05, v) - .3 + m * 4 * ss(.12, .4, v) * fim;
    case 'farol': return (15 + 4 * n) * ss(34, 52, x + 8 * m) * (1 - ss(150, 200, x)) * ss(.08 + .08 * m, .20 + .08 * m, v) + (3 + 12 * n) * ss(.14, .8, v) * (1 - ss(60, 90, x)) * fim + .4 * ss(0, .06, v) - .3;
    default: return fim * (4 + 26 * n) * ss(.12, .8, v) + m * 2.4 * ss(.1, .3, v) * fim + .4 * ss(0, .06, v) - .3; } };
  const nx = leve ? 200 : 320, nz = leve ? 26 : 40, P = [], C = [], I = [], cc = new THREE.Color(), c = h => new THREE.Color(h), mato = [c('#3f7a3c'), c('#5c9648'), c('#2f6638')], seco = [c('#8d9a58'), c('#a8a468'), c('#78884c')], pedra = c(tipo === 'falesia' ? '#d9cba6' : tipo === 'farol' ? '#b08f64' : '#7d7466'), areia = c('#ecdcb4'), verde = tipo === 'farol' ? seco : mato;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * 520, v = (j / nz) ** 1.25, y = alt(x, v), sx = (alt(x + 1, v) - y), sz = (alt(x, v + .017) - y), inc = Math.hypot(sx, sz); P.push(x, y < .05 ? y - 5 : y, 30 - v * 60); cc.copy(verde[(N(x * 3, v * 200) * 6 | 0) % 3]).lerp(pedra, ss(tipo === 'vulcao' ? 3.2 : 1.1, tipo === 'vulcao' ? 6 : 2.6, inc)).lerp(areia, ss(.10, .05, v)).multiplyScalar((.34 + .62 * N(x * 9, v * 420)) * (v < .1 ? 1.35 : 1)); cc.toArray(C, C.length); if (i && j) { const b = j * (nx + 1) + i, q = b - nx - 1; I.push(q - 1, q, b - 1, q, b, b - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); G.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })));
  // casas e pousadas perto da praia
  const L = [], cor = tipo === 'farol' ? ['#d8d4c8', '#cfc8b6', '#e0ddd4'] : ['#cfc4ae', '#c4ac88', '#dcdad2', '#b4c2c8', '#c9a27c'], tel = tipo === 'falesia' ? '#6a4229' : '#94452b', nC = { morros: 70, serra: 90, irmaos: 14, falesia: 34, vulcao: 16, farol: 120 }[tipo]; let k = 0, t = 0; while (k < nC && t++ < 4000) { const x = (r() - .5) * 330, v = .10 + r() * .34, y = alt(x, v); if (y < .7 || y > (tipo === 'falesia' ? 22 : 13) || (tipo === 'farol' && x > 30) || (tipo === 'falesia' && y < 9)) continue; const w = 2.2 + r() * 3.2, h = tipo === 'serra' && r() < .14 ? 5 + r() * 5 : 1.6 + r() * 1.8, z = 30 - v * 60; L.push(bloco(x, y + h / 2 - .2, z, w, h, 2.6, cor[k % cor.length]), bloco(x, y + h, z, w * 1.12, .55, 3.1, tel), bloco(x, y + h * .45, z + 1.32, w * .66, h * .34, .06, '#4a6a7c')); k++; }
  if (tipo === 'falesia') { const y = alt(58, .3); for (let i = 0; i < 5; i++) L.push(bloco(58, y + 1 + i * 1.9, 11, 5.6 - i, .55, 5.6 - i, '#4a3a2e'), bloco(58, y + 1.8 + i * 1.9, 11, 2.6 - i * .35, 1.5, 2.6 - i * .35, '#8c6a4a')); }   // templo
  if (tipo === 'farol') { const y = alt(66, .32); L.push(bloco(66, y + 1.6, 10, 11, 4, 7, '#d9cdb4'), [new THREE.CylinderGeometry(1.0, 1.3, 6, 16), onde(64, y + 6, 10), '#c4271d'], [new THREE.CylinderGeometry(.8, .8, 1.5, 16), onde(64, y + 9.6, 10), '#ffe9a8'], [new THREE.ConeGeometry(1.2, 1.2, 16), onde(64, y + 10.9, 10), '#c4271d']); }
  if (L.length) G.add(malha(junta(L), corV(.92), 0, 0));
  if (tipo !== 'farol') { const n = leve ? 16 : 40, m = new THREE.InstancedMesh(junta(coqueiro(r)), corV(.9, { side: THREE.DoubleSide }), n); let i = 0, q = 0; while (i < n && q++ < 2000) { const x = (r() - .5) * 340, v = .06 + r() * .12, y = alt(x, tipo === 'falesia' ? v + .2 : v); if (y < .2) continue; m.setMatrixAt(i++, onde(x, y - .2, 30 - (tipo === 'falesia' ? v + .2 : v) * 60, 0, r() * 6, 0, .75 + r() * .5)); } m.count = i; m.frustumCulled = false; G.add(m); }
  G.traverse(o => { o.userData.semAO = true; o.castShadow = o.receiveShadow = false; }); return G;
}

// ---------- coisas na água ----------
export function letra(l) { // boia dourada com a letra
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const d = g.createRadialGradient(64, 64, 30, 64, 64, 64); d.addColorStop(0, 'rgba(255,226,90,.9)'); d.addColorStop(1, 'rgba(255,200,40,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); g.beginPath(); g.arc(64, 64, 40, 0, 7); g.fillStyle = '#ffd21f'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#0b1530'; g.font = '900 58px "Segoe UI",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, 64, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.scale.setScalar(1.9); s.renderOrder = 8; s.userData.semAO = true; return s;
}
export function pedraMar(s) {
  const r = sorte(s), P = []; for (let i = 0; i < 4; i++) { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, v = V(), a = r() * 9; for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j); v.multiplyScalar(1 + .16 * Math.sin(v.x * 4 + a) * Math.cos(v.y * 5 + a) + .10 * Math.sin(v.z * 9 + a)); p.setXYZ(j, v.x, v.y, v.z); } g.computeVertexNormals(); P.push([g, onde((i - 1.5) * .42, .02 + r() * .1, (r() - .5) * .5, r(), r() * 6, r(), [.34 + r() * .24, .28 + r() * .28, .34 + r() * .2]), ['#4c433b', '#5e5348', '#3e3833', '#6a5d4e'][i]]); } return malha(junta(P), corV(.55), 1, 0);
}
export function barbatana() {
  const q = new THREE.Shape(); q.moveTo(-.42, -.15); q.quadraticCurveTo(-.10, .30, -.34 + .12, .74); q.quadraticCurveTo(.26, .46, .44, -.15); const g = new THREE.ExtrudeGeometry(q, { depth: .05, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -.025); const G = new THREE.Group(); G.add(malha(g, new THREE.MeshStandardMaterial({ color: '#4a5560', roughness: .38 }), 1, 0)); return G;
}
