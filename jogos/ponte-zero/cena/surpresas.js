// A bifurcação da pista (placas com os dois lugares e o canteiro que separa os lados), o avião do bombardeio e a curva da estrada.
import * as THREE from 'three';
import { materialDesenho, Pecas, caixaRedonda, caixaChanfro, acesa } from './desenho.js';
import { CLIMAS } from './ponte.js';
import { ROTAS } from '../dados/balanco.js';

// Curva da estrada: entorta só o desenho (as regras continuam numa pista reta). Todo ponto longe da câmera anda para o lado,
// cada vez mais. O valor viaja escondido num canto da matriz de projeção que não altera a imagem.
const INI = 13, CABE = 1e-5; // no desenho, CABE volta multiplicado por 100000
export function entortar(gl) {
  const original = gl.shaderSource.bind(gl);
  gl.shaderSource = (sh, fonte) => {
    // o céu (vDir) e os desenhos sem perspectiva (sombra e acabamento) ficam como são
    if (gl.getShaderParameter(sh, gl.SHADER_TYPE) === gl.VERTEX_SHADER && /projectionMatrix/.test(fonte) && !/varying vec3 vDir/.test(fonte.replace(/\bout\b/g, 'varying'))) {
      const f = fonte.lastIndexOf('}'); fonte = fonte.slice(0, f) + `\n if (projectionMatrix[2][3] < -.5) { float cvW = clamp(gl_Position.w - ${INI}., 0., 90.); gl_Position.x += projectionMatrix[0][0] * projectionMatrix[0][3] * 100000. * cvW * cvW; }\n}` + fonte.slice(f + 1);
    }
    original(sh, fonte);
  };
}
export function porCurva(cam, k) { cam.projectionMatrix.elements[3] = k * CABE; }
export const desvio = (k, w) => { const q = Math.min(90, Math.max(0, w - INI)); return k * q * q; };

// ---------- desenho da placa: um retrato pequeno do lugar, com o nome e a seta; nada diz qual é o caminho difícil ----------
const W = 512, H = 300;
function pintar(x, lugar, lado) {
  const c = CLIMAS[lugar], g = x.createLinearGradient(0, 0, 0, 190); g.addColorStop(0, c.alto); g.addColorStop(.6, c.meio); g.addColorStop(1, c.baixo); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const P = (cor, ...p) => { x.fillStyle = cor; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.fill(); }, R = (cor, a, b, w, h) => { x.fillStyle = cor; x.fillRect(a, b, w, h); }, O = (cor, a, b, r) => { x.fillStyle = cor; x.beginPath(); x.arc(a, b, r, 0, 6.3); x.fill(); };
  O(c.disco, 390, 62, 26); const chao = lugar === 'inverno' ? '#e6edf2' : lugar === 'mare' ? '#d8c08a' : c.asfalto; R(chao, 0, 168, W, 40);
  if (lugar === 'inverno') { P('#8fa4b8', [60, 170], [170, 40], [280, 170]); P('#f4f8fa', [130, 88], [170, 40], [210, 88], [184, 78], [168, 96], [150, 78]); for (const a of [40, 320, 440]) { P('#24402f', [a - 34, 172], [a, 84], [a + 34, 172]); P('#e6edf2', [a - 13, 118], [a, 84], [a + 13, 118]); } }
  else if (lugar === 'mare') { R('#1f8a94', 0, 128, W, 46); R('#e8f4f2', 0, 164, W, 6); x.strokeStyle = '#7a5232'; x.lineWidth = 13; x.beginPath(); x.moveTo(120, 190); x.quadraticCurveTo(126, 110, 160, 62); x.stroke(); for (let k = 0; k < 7; k++) { const a = -3.3 + k * .6; x.strokeStyle = '#2f6a34'; x.lineWidth = 11; x.beginPath(); x.moveTo(160, 62); x.quadraticCurveTo(160 + Math.cos(a) * 44, 40 + Math.sin(a) * 26, 160 + Math.cos(a) * 78, 76 + Math.sin(a) * 34); x.stroke(); } }
  else if (lugar === 'noite') { for (let k = 0; k < 9; k++) { const h = 60 + (k * 37) % 80; R('#141a28', k * 58 - 6, 172 - h, 52, h); for (let y = 0; y < h - 18; y += 17) for (let q = 0; q < 3; q++) if ((k * 7 + y + q * 5) % 4 < 2) R('#ffca70', k * 58 + 3 + q * 15, 180 - h + y, 8, 9); } }
  else if (lugar === 'apocalipse') { for (let k = 0; k < 7; k++) { const h = 50 + (k * 53) % 84, a = k * 76; P('#2c2220', [a, 172], [a, 172 - h], [a + 18, 184 - h], [a + 30, 160 - h], [a + 58, 192 - h], [a + 58, 172]); } for (const a of [90, 250, 420]) { P('#ff7a1f', [a - 24, 174], [a - 8, 112], [a + 2, 138], [a + 14, 96], [a + 26, 174]); P('#ffd060', [a - 10, 174], [a + 4, 134], [a + 14, 174]); } }
  else if (lugar === 'brasa') { for (const a of [70, 230, 410]) { P('#241a1c', [a - 44, 172], [a - 26, 60], [a + 26, 60], [a + 44, 172]); R('#ff8a30', a - 14, 132, 28, 30); O('#ff9a3a', a, 52, 18); } R('#ff5a14', 0, 166, W, 14); }
  else if (lugar === 'aurora') { for (const [a, b, q] of [[20, 128, '#b0382c'], [130, 128, '#2f6a9c'], [130, 86, '#c08a26'], [240, 128, '#3a7a58'], [350, 128, '#a8542a'], [350, 86, '#2f6a9c']]) { R(q, a, b, 104, 40); for (let k = 0; k < 8; k++) R('rgba(0,0,0,.2)', a + 8 + k * 12, b + 4, 4, 32); } R('#1f7a6e', 296, 24, 10, 146); R('#1f7a6e', 190, 24, 200, 11); }
  else if (lugar === 'manha') { R('#d8a020', 120, 30, 12, 142); R('#d8a020', 60, 34, 250, 11); R('#444', 280, 44, 3, 50); R('#8a8276', 262, 94, 40, 18); for (let k = 0; k < 6; k++) { P('#e8641c', [40 + k * 84, 174], [58 + k * 84, 126], [76 + k * 84, 174]); R('#f6f0e2', 50 + k * 84, 146, 16, 8); } }
  else if (lugar === 'tempestade') { for (let k = 0; k < 15; k++) { const a = (k % 5) * 104 + (k > 9 ? 40 : k > 4 ? 18 : 0), b = 142 - Math.floor(k / 5) * 34; R(['#8a221c', '#2f5578', '#8f7a3c', '#3a5c44', '#77736a'][(k * 3) % 5], a, b, 94, 24); R('#1c2226', a + 22, b - 8, 48, 14); } }
  else { R(c.agua, 0, 172, W, 36); x.strokeStyle = c.aco; x.lineWidth = 9; for (const a of [130, 380]) R(c.aco, a - 8, 30, 16, 160); x.beginPath(); x.moveTo(0, 90); x.quadraticCurveTo(70, 110, 130, 32); x.quadraticCurveTo(255, 210, 380, 32); x.quadraticCurveTo(440, 110, W, 90); x.stroke(); if (lugar === 'eclipse') { R(c.asfalto, 0, 146, 210, 16); R(c.asfalto, 304, 146, 210, 16); O('#0a080c', 255, 60, 34); x.strokeStyle = '#ffb860'; x.lineWidth = 5; x.beginPath(); x.arc(255, 60, 36, 0, 6.3); x.stroke(); } else R(c.asfalto, 0, 146, W, 16); }
  R('#12171a', 0, 206, W, H - 206); x.strokeStyle = '#f2c230'; x.lineWidth = 12; x.strokeRect(6, 6, W - 12, H - 12);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 74px "Arial Black", system-ui, sans-serif'; const nome = ROTAS[lugar].placa, k = Math.min(1, 350 / x.measureText(nome).width); x.save(); x.translate(W / 2 + (lado ? -44 : 44), 254); x.scale(k, 1); x.fillText(nome, 0, 0); x.restore();
  const s = lado ? 1 : -1, ax = lado ? 452 : 60; P('#f2c230', [ax + s * 34, 253], [ax - s * 4, 220], [ax - s * 4, 240], [ax - s * 32, 240], [ax - s * 32, 266], [ax - s * 4, 266], [ax - s * 4, 286]);
}

export function criarSurpresas(cena, ruido) {
  const lixo = [], D = o => (lixo.push(o), o), mat = D(materialDesenho({}, { ruido })), raiz = new THREE.Group(); raiz.visible = false; cena.add(raiz);
  const malha = (P, pai) => { const m = new THREE.Mesh(D(P.pronta()), mat); m.castShadow = m.receiveShadow = true; pai.add(m); return m; };
  // canteiro em cunha com setas amarelas, tambores na ponta e o pórtico das placas
  const P = new Pecas().por(caixaRedonda(1.3, .5, 9.6, .08, 1), '#8d8a80', { y: .25, z: 4 }).por(caixaChanfro(.5, 1.3, 9, .06), '#f2c230', { y: .9, z: 3.8 });
  for (let k = 0; k < 7; k++) P.por(caixaChanfro(.54, .5, .55, .03), '#16181a', { y: 1.1, z: -.2 + k * 1.3, rx: .7 });
  for (const [x, z] of [[-.36, 9.2], [.36, 9.2], [0, 9.8]]) P.por(new THREE.CylinderGeometry(.32, .36, 1.1, 12), '#e8641c', { x, y: .55, z }).por(new THREE.CylinderGeometry(.345, .35, .2, 12), '#fbf6ea', { x, y: .68, z });
  for (const x of [-5.7, 0, 5.7]) P.por(new THREE.CylinderGeometry(.13, .17, 5.4, 10), '#5b6066', { x, y: 2.7 }).por(caixaChanfro(.7, .3, .7, .06), '#3a3d40', { x, y: .15 });
  P.por(caixaRedonda(11.8, .26, .26, .06, 1), '#5b6066', { y: 5.3 }); for (const x of [-4.6, -1.2, 1.2, 4.6]) P.por(new THREE.SphereGeometry(.09, 8, 6), acesa('#ffd890'), { x, y: 5.5 });
  malha(P, raiz);
  const gPl = D(new THREE.PlaneGeometry(5, 2.93)), placas = [0, 1].map(i => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = D(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(gPl, D(new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }))); m.position.set(i ? 2.85 : -2.85, 3.75, .2); m.rotation.x = -.3; raiz.add(m); return { c, t }; });
  // avião do bombardeio
  const av = new THREE.Group(); av.visible = false; cena.add(av);
  const A = new Pecas().por(new THREE.CylinderGeometry(.62, .42, 7, 14).rotateX(-Math.PI / 2), '#59614a').por(new THREE.SphereGeometry(.62, 14, 10), '#59614a', { z: -3.5, s: [1, 1, 1.7] }).por(new THREE.SphereGeometry(.46, 12, 8), '#8fd0ee', { y: .42, z: -2.7, s: [.8, .8, 1.5] }).por(caixaRedonda(11, .16, 1.7, .06, 1), '#4b523d', { y: .1, z: -.6 }).por(caixaRedonda(4, .12, .9, .05, 1), '#4b523d', { y: .15, z: 3.1 }).por(caixaRedonda(.14, 1.5, 1, .05, 1), '#4b523d', { y: .8, z: 3.1 });
  for (const s of [-1, 1]) for (const x of [1.9, 3.5]) A.por(new THREE.CylinderGeometry(.27, .2, 1.7, 12).rotateX(-Math.PI / 2), '#383c30', { x: s * x, y: .02, z: -1.4 });
  malha(A, av); const gS = D(new THREE.PlaneGeometry(11, 1.7).rotateX(-Math.PI / 2)), mS = D(new THREE.MeshBasicMaterial({ color: '#0c0a10', transparent: true, opacity: .32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })), s1 = new THREE.Mesh(gS, mS), s2 = new THREE.Mesh(gS, mS); s2.rotation.y = Math.PI / 2; s2.scale.set(.75, 1, .7); const sombra = new THREE.Group(); sombra.add(s1, s2); sombra.visible = false; cena.add(sombra);
  let voo = null, ultimo = null;
  return {
    abrir(f) { placas.forEach((p, i) => { pintar(p.c.getContext('2d'), f.rotas[i].lugar, i); p.t.needsUpdate = true; }); raiz.position.z = -f.d; raiz.visible = true; ultimo = f; },
    aviao(d) { voo = { d: d - 42, x: (Math.random() - .5) * 3, r: (Math.random() - .5) * .16 }; },
    aquecer(S, L) { this.abrir({ d: S.d + 20, rotas: [{ lugar: L[1] }, { lugar: L[2] }] }); av.visible = sombra.visible = true; av.position.set(0, 4, -S.d - 14); sombra.position.set(0, .05, -S.d - 14); },
    limpar() { av.visible = sombra.visible = false; raiz.visible = false; voo = null; ultimo = null; },
    atualizar(dt, S) {
      if (ultimo && S.d + S.frente > ultimo.d + 2.5) raiz.visible = false; // some dentro da neblina, antes de tapar a câmera
      av.visible = sombra.visible = !!voo; if (!voo) return;
      voo.d += 34 * dt; voo.x += voo.r * 34 * dt; av.position.set(voo.x, 8.2, -voo.d); av.rotation.set(0, -voo.r, Math.sin(voo.d * .06) * .06); sombra.position.set(voo.x + 1.5, .05, -voo.d); sombra.rotation.y = -voo.r; if (voo.d > S.d + 120) voo = null;
    },
    dispose() { for (const o of lixo) o.dispose(); raiz.removeFromParent(); av.removeFromParent(); sombra.removeFromParent(); },
  };
}
