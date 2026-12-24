// As capas dos jogos clássicos. As dos pinballs ficam em pinballs.js.
import * as THREE from 'three';
import { V, semear, sorte, entre, mat, verniz, metal, luz, tela, malha, esfera, caixa, relevo, letras, naipe3d, carta, estudio, infinito, fotografar, camera } from './base.js';
import { paciencia, freecell, cruzadas, cacaPalavras } from './classicos.js';
import { pinballGalaxia, galaticPinball, medievalPinball } from './pinballs.js';

const W = 720, H = 900;
const X = '#ff5c78', O = '#3fd6c2', OURO = '#ffc34d', AZUL = '#6d7dff';
const tubo = (pts, r, m, n = 200) => malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 20), m);
const grao = (cor, forca = .06, esc = 1) => tela(512, 512, (c, w, h) => { c.fillStyle = cor; c.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${sorte() < .5 ? '0,0,0' : '255,255,255'},${sorte() * forca})`; c.fillRect(sorte() * w, sorte() * h, esc, esc * (1 + sorte() * 2)); } });
function madeira(claro, escuro, veio) {
  return tela(1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, claro); g.addColorStop(.5, escuro); g.addColorStop(1, claro); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const y = sorte() * h, a = entre(4, 26); c.strokeStyle = veio + (.03 + sorte() * .13).toFixed(3) + ')'; c.lineWidth = entre(.5, 3.5); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y + entre(-a, a), w * .6, y + entre(-a, a), w, y + entre(-a, a)); c.stroke(); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(40,16,0,${sorte() * .1})`; c.fillRect(sorte() * w, sorte() * h, entre(4, 22), 1); }
  });
}

// ---------- Jogo da Velha ----------
function velha(rapido) {
  const s = new THREE.Scene(); infinito(s, '#5a49d8', '#1a1250', { z: -5, cy: .5, r: .42 });
  const g = new THREE.Group(); s.add(g);
  const base = verniz('#2b2f8f', { roughness: .22 }), pad = verniz('#4650c8', { roughness: .3 });
  g.add(caixa(4.5, .5, 4.5, .22, base, 0, 0, 0));
  for (let i = 0; i < 9; i++) g.add(caixa(1.26, .26, 1.26, .11, pad, (i % 3 - 1) * 1.4, .25, (Math.floor(i / 3) - 1) * 1.4, 6));
  const mx = verniz(X, { roughness: .18 }), mo = verniz(O, { roughness: .18 });
  const xis = () => { const q = new THREE.Group(); for (const k of [-1, 1]) { const b = malha(new THREE.CapsuleGeometry(.155, .86, 16, 40), mx); b.rotation.z = k * Math.PI / 4; q.add(b); } q.rotation.x = -Math.PI / 2; return q; };
  const bola = () => malha(new THREE.TorusGeometry(.37, .15, 40, 100), mo);
  const põe = (o, c, l, y = .54) => { const q = new THREE.Group(); q.add(o); if (o.isMesh) o.rotation.x = Math.PI / 2; q.position.set((c - 1) * 1.4, y, (l - 1) * 1.4); g.add(q); return q; };
  põe(xis(), 0, 0); põe(xis(), 1, 1); põe(bola(), 2, 0); põe(bola(), 0, 1); põe(bola(), 1, 2);
  const cai = põe(xis(), 2, 2, 1.75); cai.rotation.set(.75, .5, -.35); cai.scale.setScalar(1.12);
  g.rotation.y = .3; g.position.y = .32;
  const c = camera(W, H, 29.5, [0, 10.6, 9.4], [.08, .6, .1]);
  return fotografar(s, c, { raio: 6, alvo: V(0, .6, 0), abertura: .08, chaves: [{ cor: 0xffe6cf, k: 2.7, pos: [-3, 5, 2.2], suave: .28 }, { cor: 0xff5fd0, k: 1.1, pos: [5, 2.4, -3], suave: .4 }], domo: { ceu: 0xa9b4ff, chao: 0x4a2f9a, k: 1.15 }, bloom: { f: .2, r: .6, l: .95 } }, W, H, rapido);
}

// ---------- Resta Um ----------
function restaUm(rapido) {
  const s = new THREE.Scene(); infinito(s, '#e9a15a', '#5a2413', { z: -5, r: .45 });
  const tex = madeira('#8a4a22', '#6b3214', 'rgba(30,8,0,'); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(.16, .16); tex.offset.set(.5, .5);
  const pau = verniz(0xffffff, { map: tex, roughness: .42, clearcoat: .9, clearcoatRoughness: .12 }), g = new THREE.Group(); s.add(g);
  // tabuleiro torneado, com calha em volta, e furos de verdade
  const forma = new THREE.Shape(); forma.absarc(0, 0, 3.02, 0, Math.PI * 2);
  const casas = []; for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) if (Math.abs(x) < 2 || Math.abs(y) < 2) casas.push([x, y]);
  for (const [x, y] of casas) { const f = new THREE.Path(); f.absarc(x * .72, y * .72, .27, 0, Math.PI * 2, true); forma.holes.push(f); }
  const tampo = malha(new THREE.ExtrudeGeometry(forma, { depth: .2, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 60 }), pau); tampo.rotation.x = -Math.PI / 2; tampo.position.y = .1; g.add(tampo);
  g.add(malha(new THREE.CylinderGeometry(3.06, 3.06, .04, 128), verniz('#2c1208', { roughness: .6 }), 0, .09, 0));
  const aro = malha(new THREE.LatheGeometry([[2.9, .06], [3.06, .08], [3.12, .2], [3.2, .13], [3.34, .1], [3.48, .15], [3.56, .3], [3.64, .38], [3.76, .38], [3.84, .3], [3.86, .1], [3.8, -.14], [3.6, -.24], [0, -.24]].reverse().map(p => new THREE.Vector2(...p)), 160), pau); g.add(aro);
  // bolinhas de vidro com miolo colorido
  const cores = ['#ff3d6e', '#31c4ff', '#ffb52e', '#58e07a', '#b26bff', '#ff7a33', '#20d8c0'], vidro = mat({ color: 0xffffff, roughness: .02, transmission: 1, thickness: .5, ior: 1.46, clearcoat: 1, clearcoatRoughness: .01, specularIntensity: 1, envMapIntensity: 1.25 });
  const bolinha = (cor, r) => {
    const q = new THREE.Group(), m = vidro.clone(); m.attenuationColor = new THREE.Color(cor); m.attenuationDistance = .9; m.color.set(cor).lerp(new THREE.Color('#fff'), .62);
    q.add(malha(new THREE.SphereGeometry(r, 64, 48), m)); q.children[0].castShadow = false;
    const som = malha(new THREE.SphereGeometry(r * .62, 32, 24), mat({ color: cor })); som.material.colorWrite = false; som.material.depthWrite = false; q.add(som);
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14 - .5, a = t * 4.4 + k * 2.1; pts.push(V(Math.cos(a) * r * .34 * Math.cos(t * 2.6), t * r * 1.5, Math.sin(a) * r * .34 * Math.cos(t * 2.6))); } const f = tubo(pts, r * .17, mat({ color: k === 1 ? '#ffffff' : cor, roughness: .4, emissive: k === 1 ? '#ffffff' : cor, emissiveIntensity: .4 }), 60); f.castShadow = false; q.add(f); }
    q.rotation.set(entre(0, 3), entre(0, 3), entre(0, 3)); return q;
  };
  let n = 0; for (const [x, y] of casas) { if ((x === 0 && y === 0) || (x === 1 && y === 0) || (x === -1 && y === 2)) continue; const b = bolinha(cores[n++ * 5 % 7], .29); b.position.set(x * .72, .5, -y * .72); g.add(b); }
  for (let i = 0; i < 9; i++) { const a = 1.0 + i * .19, b = bolinha(cores[i % 7], .22); b.position.set(Math.cos(a) * 3.34, .32, Math.sin(a) * 3.34); g.add(b); }
  // a última bolinha, dourada, saltando
  const ouro = bolinha('#ffc23d', .4); ouro.position.set(.1, 1.62, .25); g.add(ouro);
  g.rotation.y = .35; g.position.y = .25;
  const c = camera(W, H, 33, [0, 9.6, 10.6], [0, .35, .05]);
  return fotografar(s, c, { raio: 5.4, alvo: V(0, .4, 0), abertura: .09, foco: 13.6, chaves: [{ cor: 0xffe2bd, k: 3, pos: [-4, 5, 1.5], suave: .25 }, { cor: 0xff9a60, k: .9, pos: [4, 2, -4], suave: .4 }], domo: { ceu: 0xffe9d2, chao: 0x7a3a18, k: .95 }, bloom: { f: .28, r: .5, l: .9 }, amostras: 160 }, W, H, rapido);
}

// ---------- Dobro ----------
function dobro(rapido) {
  const s = new THREE.Scene(); infinito(s, '#ffb050', '#a3154e', { z: -4.5, r: .5 });
  const g = new THREE.Group(); s.add(g);
  const bloco = (v, cor, x, y, z, t = 1.3, ry = 0, emi = 0) => {
    const q = new THREE.Group(); q.add(caixa(t, t, t, t * .16, verniz(cor, { roughness: .22, emissive: cor, emissiveIntensity: emi }), 0, 0, 0));
    const a = t * [0, .78, .62, .47, .36][String(v).length], o = { alt: a, prof: .02, chanfro: .02, frente: verniz('#ffffff', { roughness: .2, emissive: '#ffffff', emissiveIntensity: .12 }) };
    const f = letras(String(v), o); f.position.set(0, -.03, t / 2); q.add(f); const d = letras(String(v), v > 99 ? { ...o, alt: a * .86 } : o); d.position.set(t / 2, -.03, 0); d.rotation.y = Math.PI / 2; q.add(d); const c = letras(String(v), o); c.position.y = t / 2; c.rotation.x = -Math.PI / 2; q.add(c);
    q.position.set(x, y, z); q.rotation.y = ry; g.add(q); return q;
  };
  bloco(2, '#6d7dff', -1.5, .65, .9, 1.3, .12); bloco(4, '#ff4f78', 0, .65, 1.1, 1.3, -.06); bloco(8, '#1fc4ae', 1.5, .65, .85, 1.3, -.16);
  bloco(16, '#a24bff', -.8, .65, -.6, 1.3, .05); bloco(32, '#2c9bff', .75, .65, -.65, 1.3, -.05);
  bloco(64, '#ff6a2a', -.75, 1.96, .25, 1.3, .22); bloco(128, '#e83fa8', .72, 1.96, .2, 1.3, -.12);
  const topo = bloco(256, '#ffb114', .02, 3.5, .2, 1.5, .3, .12); topo.rotation.set(.22, .38, -.14);
  const p1 = bloco(2, '#6d7dff', -1.75, 3.6, -.6, .62); p1.rotation.set(.5, .6, .4); const p2 = bloco(4, '#ff4f78', 1.85, 3.0, -.4, .62); p2.rotation.set(-.3, -.5, .5); const p3 = bloco(8, '#1fc4ae', 1.4, 4.75, -1, .56); p3.rotation.set(.6, -.6, -.4);
  g.rotation.y = -.32; g.position.y = .02;
  const c = camera(W, H, 28, [0, 4.8, 13.4], [.1, 2.35, 0]);
  return fotografar(s, c, { raio: 6, alvo: V(0, 1.8, 0), abertura: .09, foco: 12.8, chaves: [{ cor: 0xfff0dc, k: 2.5, pos: [-3.5, 5, 4], suave: .28 }, { cor: 0xff7ab0, k: 1.1, pos: [5, 3, -3], suave: .4 }], domo: { ceu: 0xffe9d8, chao: 0xa0305a, k: 1.1 }, bloom: { f: .2, r: .6, l: .95 } }, W, H, rapido);
}

const CENAS = {
  velha, 'resta-um': restaUm, paciencia, freecell, cruzadas, 'caca-palavras': cacaPalavras, dobro,
  pinball: r => pinballGalaxia(W, H, r), 'pinball-show': r => galaticPinball(W, H, r), 'pinball-show-larga': r => galaticPinball(1200, 750, r), 'pinball-medieval': r => medievalPinball(W, H, r),
};
export const NOMES = Object.keys(CENAS).filter(n => n !== 'pinball' && n !== 'dobro');   // Pinball Galáxia e Dobro estão em guardados/; dá para pedir pelo nome
export async function capa(nome, rapido) { semear(11); Math.random = sorte; await document.fonts.ready; return CENAS[nome](rapido); }
