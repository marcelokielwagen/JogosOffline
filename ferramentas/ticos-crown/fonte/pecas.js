'use strict';
// Peças: joias, especiais (foguete, dinamite, bola arco-íris) e obstáculos (gelo, caixa, cofre, corrente).
const COR_HEX = [0xe01230, 0x2f86ff, 0x0fb85c, 0xffa81a, 0x9a3cf0, 0xff8fb0];
// joia lapidada: cintura, coroa facetada e mesa. "degrau" = lapidação esmeralda (degraus retos)
function lapidar(pts, degrau) {
  const n = pts.length, p = [], tri = (...v) => v.forEach(q => p.push(...q)), em = (l, k, z) => l.map(([x, y]) => [x * k, y * k, z]), meio = l => l.map((q, i) => { const w = l[(i + 1) % n]; return [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2]; });
  const A = em(pts, 1, 0), M = degrau ? em(pts, .8, .13) : em(meio(pts), .88, .13), C = em(pts, degrau ? .58 : .56, .2), D = em(pts, .97, -.05), F = em(degrau ? pts : meio(pts), .5, -.22);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n;
    if (degrau) { tri(A[i], A[j], M[j]); tri(A[i], M[j], M[i]); tri(M[i], M[j], C[j]); tri(M[i], C[j], C[i]); } else { tri(A[i], A[j], M[i]); tri(A[j], M[j], M[i]); tri(M[i], C[j], C[i]); tri(M[i], M[j], C[j]); }
    tri([0, 0, .2], C[i], C[j]); tri(D[i], D[j], A[j]); tri(D[i], A[j], A[i]); tri(F[i], F[j], D[j]); tri(F[i], D[j], D[i]); tri([0, 0, -.34], F[j], F[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const poli = (n, rx, ry = rx, g = 0) => Array.from({ length: n }, (_, i) => { const a = g + i / n * Math.PI * 2; return [Math.cos(a) * rx, Math.sin(a) * ry]; });
const COR_NOME = ['rubis', 'safiras', 'esmeraldas', 'topázios', 'ametistas', 'corais'];

function retRedondo(w, h, r, s = new THREE.Shape()) {
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function estrelaShape(n, ro, ri) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, r = i % 2 ? ri : ro; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; }
function coracaoShape() {
  const s = new THREE.Shape(); s.moveTo(0, -.36);
  s.bezierCurveTo(.1, -.25, .44, -.05, .41, .15); s.bezierCurveTo(.38, .37, .12, .41, 0, .21);
  s.bezierCurveTo(-.12, .41, -.38, .37, -.41, .15); s.bezierCurveTo(-.44, -.05, -.1, -.25, 0, -.36); return s;
}
const extrudar = (shape, prof, bev, seg = 2) => { const g = new THREE.ExtrudeGeometry(shape, { depth: prof, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: seg, curveSegments: 12 }); g.center(); return g; };

const GEO = {};
GEO.gema = [
  lapidar(poli(10, .41)),                                                                                              // rubi redondo
  lapidar([[0, -.47], [.2, -.24], [.33, 0], [.2, .24], [0, .47], [-.2, .24], [-.33, 0], [-.2, -.24]]),                   // safira em losango
  lapidar([[-.24, -.38], [.24, -.38], [.38, -.24], [.38, .24], [.24, .38], [-.24, .38], [-.38, .24], [-.38, -.24]], true), // esmeralda em degraus
  lapidar([[-.1, -.33], [.1, -.33], [.42, -.3], [.44, -.17], [.09, .43], [-.09, .43], [-.44, -.17], [-.42, -.3]]), // topázio triangular
  lapidar(poli(6, .43, .43, Math.PI / 6), true),                                                                         // ametista sextavada
  lapidar([[0, -.4], [.2, -.35], [.33, -.18], [.3, .04], [.14, .28], [0, .46], [-.14, .28], [-.3, .04], [-.33, -.18], [-.2, -.35]]), // quartzo em gota
];
const MAT = {};
MAT.gema = COR_HEX.map(h => {
  const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(h).multiplyScalar(.5), roughness: .05, metalness: .35, clearcoat: 1, clearcoatRoughness: .02, flatShading: true, envMap: ENV_SOMBRIO, envMapIntensity: 1.7, emissive: h, emissiveIntensity: .62 });
  // fogo interno: as faces de frente brilham por dentro, as de lado escurecem
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    vec3 fN=normalize(cross(dFdx(vO),dFdy(vO)));float fc=fract(sin(dot(floor(fN*7.+.5),vec3(12.9,78.2,37.7)))*437.5);vec2 g=vO.xy*2.3;
    float raio=pow(.5+.5*cos(atan(g.y,g.x)*8.+normal.x*9.),2.);float fundo=smoothstep(-.9,.9,g.x*.35-g.y);
    totalEmissiveRadiance*=.1+fundo*1.05+(fc-.4)*.55+raio*.35*(1.-smoothstep(.1,.9,length(g)));totalEmissiveRadiance+=emissive*emissive*1.1*pow(fundo,4.);totalEmissiveRadiance=max(totalEmissiveRadiance,vec3(0.));`); };
  return m;
});
MAT.ouro = new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: .22, envMapIntensity: 1.5, emissive: 0x7a4a00, emissiveIntensity: .35 });
MAT.ouroEsc = new THREE.MeshStandardMaterial({ color: 0xd8941a, metalness: 1, roughness: .32 });
MAT.branco = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .25, clearcoat: 1 });
MAT.vermelho = new THREE.MeshPhysicalMaterial({ color: 0xff2440, roughness: .2, clearcoat: 1, emissive: 0x500010, emissiveIntensity: .5 });
MAT.escuro = new THREE.MeshStandardMaterial({ color: 0x2a2030, roughness: .6 });
MAT.faisca = new THREE.MeshBasicMaterial({ color: 0xfff1a0, toneMapped: false });
MAT.ferro = new THREE.MeshStandardMaterial({ color: 0x737b8a, metalness: 1, roughness: .32, envMapIntensity: 1.2 });

// ---------- especiais ----------
GEO.lanHaste = new THREE.CylinderGeometry(.045, .045, .56, 10).rotateZ(Math.PI / 2);
GEO.lanPonta = (() => { const s = new THREE.Shape(); s.moveTo(.27, 0); s.lineTo(.02, .15); s.lineTo(-.06, .04); s.lineTo(-.06, -.04); s.lineTo(.02, -.15); s.closePath(); const g = extrudar(s, .03, .03, 1); return g; })();
GEO.lanAnel = new THREE.TorusGeometry(.065, .024, 8, 16).rotateY(Math.PI / 2);
GEO.lanBrasa = new THREE.OctahedronGeometry(.1);
MAT.hasteEsc = new THREE.MeshStandardMaterial({ color: 0x5a3018, roughness: .6 }); MAT.aco = new THREE.MeshStandardMaterial({ color: 0xdcd6cc, metalness: 1, roughness: .2, envMap: ENV_SOMBRIO, envMapIntensity: 1.8, emissive: 0xff6a20, emissiveIntensity: .22 });
MAT.brasa = new THREE.MeshBasicMaterial({ color: 0xffa040, toneMapped: false });
function meshFoguete() { // lança de fogo com duas pontas
  const g = new THREE.Group(); g.add(new THREE.Mesh(GEO.lanHaste, MAT.hasteEsc), new THREE.Mesh(GEO.lanBrasa, MAT.brasa));
  for (const s of [-1, 1]) { const p = new THREE.Mesh(GEO.lanPonta, MAT.aco); p.position.x = s * .32; p.rotation.y = s < 0 ? Math.PI : 0; g.add(p); const a = new THREE.Mesh(GEO.lanAnel, MAT.ouroEsc); a.position.x = s * .17; g.add(a); }
  return g;
}
function meshPontaFoguete() { const g = new THREE.Group(), p = new THREE.Mesh(GEO.lanPonta, MAT.aco), c = new THREE.Mesh(GEO.lanHaste, MAT.hasteEsc); p.position.x = .2; c.scale.x = .6; c.position.x = -.08; g.add(p, c); return g; }
GEO.barril = new THREE.LatheGeometry([[0, -.32], [.22, -.32], [.285, -.12], [.295, 0], [.285, .12], [.22, .32], [0, .32]].map(q => new THREE.Vector2(...q)), 20);
GEO.barAro = [[-.24, .262], [-.1, .295], [.1, .295], [.24, .262]].map(([y, r]) => new THREE.CylinderGeometry(r + .008, r + .008, .055, 22, 1, true).translate(0, y, 0));
GEO.dinPavio = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, .3, .05), new THREE.Vector3(.04, .38, .07), new THREE.Vector3(.12, .4, .07), new THREE.Vector3(.17, .45, .06)]), 10, .018, 6);
GEO.faisca = new THREE.SphereGeometry(.05, 10, 8); GEO.barMarca = new THREE.CircleGeometry(.13, 20);
MAT.barMarca = new THREE.MeshBasicMaterial({ transparent: true, map: texCanvas(64, 64, g => { g.fillStyle = '#ffb040'; g.beginPath(); g.moveTo(32, 4); g.quadraticCurveTo(56, 30, 48, 46); g.quadraticCurveTo(40, 62, 30, 60); g.quadraticCurveTo(10, 56, 16, 36); g.quadraticCurveTo(22, 38, 24, 28); g.quadraticCurveTo(24, 14, 32, 4); g.fill(); }), toneMapped: false });
MAT.barril = Foto.mat('madeira', { color: 0xd08a60, rep: [3, 1] });
function meshDinamite() { // barril de pólvora com pavio aceso
  const g = new THREE.Group(); g.add(new THREE.Mesh(GEO.barril, MAT.barril)); for (const a of GEO.barAro) g.add(new THREE.Mesh(a, MAT.ferro));
  const m = new THREE.Mesh(GEO.barMarca, MAT.barMarca); m.position.z = .31; g.add(m, new THREE.Mesh(GEO.dinPavio, MAT.escuro));
  const fa = new THREE.Mesh(GEO.faisca, MAT.faisca); fa.position.set(.17, .45, .06); g.add(fa); g.userData.faisca = fa; g.rotation.z = .14; return g;
}
GEO.disco = new THREE.SphereGeometry(.35, 32, 24); GEO.discoAro = new THREE.TorusGeometry(.42, .03, 8, 48);
// orbe: vidro negro com fogo de todas as cores girando dentro
const ORBE_T = { value: 0 }; MAT.disco = new THREE.MeshPhysicalMaterial({ color: 0x0c080c, roughness: .04, clearcoat: 1, envMap: ENV_SOMBRIO, envMapIntensity: 1.6, emissive: 0xffffff, emissiveIntensity: 1 });
MAT.disco.onBeforeCompile = s => { s.uniforms.uO = ORBE_T; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position*3.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform float uO;').replace('#include <emissivemap_fragment>', 'vec3 q=vO;for(int i=0;i<4;i++){q+=.55*sin(q.yzx*2.1+uO*1.3+float(i));}float fi=pow(.5+.5*sin(q.x+q.y*1.3),3.);totalEmissiveRadiance=(.55+.55*cos(6.283*(q.z*.13+vec3(0.,.33,.67))))*fi*1.7*pow(clamp(dot(normalize(vViewPosition),normal),0.,1.),1.5);'); };
function meshDisco() {
  const g = new THREE.Group(); g.add(new THREE.Mesh(GEO.disco, MAT.disco));
  const a = new THREE.Mesh(GEO.discoAro, MAT.ouroEsc); a.rotation.x = 1.2; g.add(a); g.userData.aro = a; return g;
}

// envelope: externo (posição/escala) > interno (giro de enfeite)
function meshGema(cor, tipo) {
  const ext = new THREE.Group(); let int;
  if (tipo === 'n') int = new THREE.Mesh(GEO.gema[cor], MAT.gema[cor]);
  else if (tipo === 'fh' || tipo === 'fv') { int = new THREE.Group(); const f = meshFoguete(); if (tipo === 'fv') f.rotation.z = Math.PI / 2; int.add(f); }
  else if (tipo === 'din') int = meshDinamite();
  else int = meshDisco();
  ext.add(int); ext.userData.int = int; return ext;
}

// ---------- obstáculos ----------
const TEX_CAIXA = [1, 2].map(nv => texCanvas(128, 128, (g, w, h) => {
  for (let i = 0; i < 4; i++) { g.fillStyle = ['#c98a4b', '#d6995a', '#c4833f', '#d1924f'][i]; g.fillRect(i * 32, 0, 32, h); }
  g.strokeStyle = 'rgba(110,60,20,.35)'; g.lineWidth = 1.2;
  for (let i = 0; i < 26; i++) { const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6, 40, x - 6, 80, x + 3, h); g.stroke(); }
  g.strokeStyle = '#8a5526'; g.lineWidth = 3; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.stroke(); }
  g.strokeStyle = '#7a461c'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
  g.lineWidth = 13; g.beginPath(); g.moveTo(16, h - 16); g.lineTo(w - 16, 16); g.stroke();
  if (nv === 2) {
    for (const y of [26, 90]) { g.fillStyle = '#7d8796'; g.fillRect(0, y, w, 14); g.fillStyle = '#aeb8c6'; g.fillRect(0, y, w, 4); g.fillStyle = '#d9e0ea'; for (let x = 10; x < w; x += 27) { g.beginPath(); g.arc(x, y + 8, 3.2, 0, 7); g.fill(); } }
  }
  g.fillStyle = '#4e2f14'; for (const [x, y] of [[16, 16], [112, 16], [16, 112], [112, 112]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
}));
const TEX_COFRE = texCanvas(128, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#6a6461'); gr.addColorStop(.5, '#4a4442'); gr.addColorStop(1, '#2c2827'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a87a34'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.strokeRect(15, 15, w - 30, h - 30);
  g.fillStyle = '#e8edf4'; for (let i = 0; i < 4; i++) for (const [x, y] of [[6 + i * 38.6, 6], [6 + i * 38.6, 122], [6, 6 + i * 38.6], [122, 6 + i * 38.6]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
});
const TEX_GELO = texCanvas(128, 128, (g, w, h) => {
  g.fillStyle = '#cfe9fb'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2;
  for (let i = 0; i < 7; i++) { let x = 64, y = 64; g.beginPath(); g.moveTo(x, y); const a = i / 7 * Math.PI * 2 + Math.random() * .4; for (let k = 0; k < 4; k++) { x += Math.cos(a + rnd(-.5, .5)) * 18; y += Math.sin(a + rnd(-.5, .5)) * 18; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,255,255,${rnd(.2, .6)})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, rnd(2, 7), 0, 7); g.fill(); }
});
for (const [i, t] of TEX_CAIXA.entries()) Foto.quando('madeira-diff', im => { const g = t.image.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.filter = 'brightness(1.5)'; g.drawImage(im, 0, 0, 300, 300, 0, 0, 128, 128); g.filter = 'none'; g.strokeStyle = 'rgba(10,4,2,.8)'; g.lineWidth = 3; for (const y of [32, 64, 96]) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
  g.strokeStyle = i ? '#6a625e' : '#3a322f'; g.lineWidth = i ? 22 : 13; g.strokeRect(5, 5, 118, 118); if (!i) { g.lineWidth = 15; g.strokeStyle = '#8a4a24'; g.beginPath(); g.moveTo(14, 114); g.lineTo(114, 14); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,.7)'; for (const d of [-7, 7]) { g.beginPath(); g.moveTo(14 + d, 114 + d); g.lineTo(114 + d, 14 + d); g.stroke(); } } if (i) { g.lineWidth = 12; g.beginPath(); g.moveTo(12, 116); g.lineTo(116, 12); g.moveTo(12, 12); g.lineTo(116, 116); g.stroke(); } g.fillStyle = '#b8a890'; for (const x of [9, 64, 119]) for (const y of [9, 64, 119]) if (x !== 64 || y !== 64) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } t.needsUpdate = true; });
GEO.caixa = new THREE.BoxGeometry(.9, .9, .52);
MAT.caixa = TEX_CAIXA.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: .75 }));
function meshCaixa(hp) { const m = new THREE.Mesh(GEO.caixa, MAT.caixa[hp - 1]); const g = new THREE.Group(); g.add(m); g.userData.m = m; return g; }
function atualizarCaixa(o, hp) { o.userData.m.material = MAT.caixa[Math.max(0, hp - 1)]; }

GEO.cofre = new THREE.BoxGeometry(.9, .9, .56);
MAT.cofre = new THREE.MeshStandardMaterial({ map: TEX_COFRE, metalness: .75, roughness: .32, envMapIntensity: 1.3 });
GEO.disco3 = new THREE.CylinderGeometry(.19, .19, .07, 32).rotateX(Math.PI / 2);
GEO.raio3 = new THREE.BoxGeometry(.04, .3, .04);
GEO.luz = new THREE.SphereGeometry(.055, 12, 10);
MAT.luzOn = new THREE.MeshStandardMaterial({ color: 0x33ff77, emissive: 0x22ff66, emissiveIntensity: 1.4 });
MAT.luzOff = new THREE.MeshStandardMaterial({ color: 0x3a0d14, roughness: .4 });
function meshCofre(hp) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(GEO.cofre, MAT.cofre));
  const d = new THREE.Group(); d.position.z = .3; g.add(d);
  d.add(new THREE.Mesh(GEO.disco3, MAT.ouro));
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(GEO.raio3, MAT.ouroEsc); r.rotation.z = i * Math.PI / 3; r.position.z = .05; d.add(r); }
  const luzes = []; for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(GEO.luz, i < hp ? MAT.luzOn : MAT.luzOff); l.position.set(-.24 + i * .24, .33, .29); g.add(l); luzes.push(l); }
  g.userData.dial = d; g.userData.luzes = luzes; return g;
}
function atualizarCofre(o, hp) { o.userData.luzes.forEach((l, i) => l.material = i < hp ? MAT.luzOn : MAT.luzOff); }

// gosma: bolota verde de olhos arregalados
MAT.gosma = new THREE.MeshPhysicalMaterial({ color: 0x1d3a16, roughness: .1, clearcoat: 1, envMap: ENV_SOMBRIO, envMapIntensity: 1.5, emissive: 0x1f7a10, emissiveIntensity: .3 });
GEO.gosma = (() => { const g = new THREE.SphereGeometry(.47, 22, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = 1 + .07 * Math.sin(Math.atan2(y, x) * 6); p.setXYZ(i, x * k, y * k, p.getZ(i) * .62); } g.computeVertexNormals(); return g; })();
GEO.olhoG = new THREE.SphereGeometry(.12, 12, 10);
function meshGosma() {
  const g = new THREE.Group(), c = new THREE.Group(); g.add(c); c.add(new THREE.Mesh(GEO.gosma, MAT.gosma));
  for (const x of [-.14, .14]) { const o = new THREE.Mesh(GEO.olhoG, MAT.escuro); o.position.set(x, .1, .25); const u = new THREE.Mesh(GEO.olhoG, MAT.brasa); u.scale.set(.55, .3, .5); u.position.set(x * .9, .08, .345); c.add(o, u); }
  const b = new THREE.Mesh(GEO.olhoG, MAT.escuro); b.scale.set(.9, .35, .3); b.position.set(0, -.14, .28); c.add(b); g.userData.corpo = c; return g;
}

GEO.gelo = extrudar(retRedondo(.9, .9, .14), .08, .04);
MAT.gelo = [
  new THREE.MeshPhysicalMaterial({ color: 0xaee4ff, map: TEX_GELO, transparent: true, opacity: .72, roughness: .08, clearcoat: 1, emissive: 0x4aa0d8, emissiveIntensity: .55, depthWrite: false }),
  new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: TEX_GELO, transparent: true, opacity: .95, roughness: .2, clearcoat: 1, emissive: 0x8cc8f0, emissiveIntensity: .7, depthWrite: false }),
];
function meshGelo(n) { const m = new THREE.Mesh(GEO.gelo, MAT.gelo[n - 1]); m.renderOrder = 2; return m; }

GEO.elo = new THREE.TorusGeometry(.075, .024, 8, 18); GEO.elo.scale(1.45, 1, 1);
function meshCorrente() {
  const g = new THREE.Group();
  for (const d of [1, -1]) for (let i = -3; i <= 3; i++) {
    const e = new THREE.Mesh(GEO.elo, MAT.ferro), t = i * .13;
    e.position.set(t * .7071, t * .7071 * d, .3 + (i % 2 ? .01 : 0)); e.rotation.z = d * Math.PI / 4; if (i % 2) e.rotation.x = Math.PI / 2;
    g.add(e);
  }
  const cad = new THREE.Mesh(new THREE.BoxGeometry(.16, .14, .07), MAT.ouro); cad.position.z = .35; g.add(cad);
  return g;
}

// cadeado do resgate: bloco de veludo com cadeado de ouro (1 ou 2 batidas)
GEO.cadCorpo = extrudar(retRedondo(.34, .27, .06), .1, .025);
GEO.cadAlca = new THREE.TorusGeometry(.12, .036, 10, 24, Math.PI);
GEO.cadFuro = new THREE.CylinderGeometry(.03, .03, .06, 10).rotateX(Math.PI / 2);
GEO.cadFuro2 = new THREE.BoxGeometry(.025, .06, .06);
MAT.prata = new THREE.MeshStandardMaterial({ color: 0xdfe6ef, metalness: 1, roughness: .2, envMapIntensity: 1.5, emissive: 0x303844, emissiveIntensity: .4 });
function meshCadeadoSo(mat = MAT.ouro) {
  const g = new THREE.Group(), c = new THREE.Mesh(GEO.cadCorpo, mat); g.add(c);
  const a = new THREE.Mesh(GEO.cadAlca, MAT.prata); a.position.y = .13; g.add(a);
  for (const geo of [GEO.cadFuro, GEO.cadFuro2]) { const f = new THREE.Mesh(geo, MAT.escuro); f.position.set(0, geo === GEO.cadFuro ? .02 : -.03, .07); g.add(f); }
  return g;
}
GEO.cadBloco = extrudar(retRedondo(.88, .88, .16), .42, .05);
MAT.cadBloco = [new THREE.MeshPhysicalMaterial({ color: 0xd8173c, roughness: .5, sheen: 1, sheenColor: new THREE.Color(0xff6a8a), emissive: 0x400010, emissiveIntensity: .4 }),
  new THREE.MeshPhysicalMaterial({ color: 0x7a0c28, roughness: .4, sheen: 1, sheenColor: new THREE.Color(0xff3a6a), emissive: 0x200008 })];
function meshCadeado(hp) {
  const g = new THREE.Group(), b = new THREE.Mesh(GEO.cadBloco, MAT.cadBloco[hp - 1]); g.add(b);
  const c = meshCadeadoSo(); c.scale.setScalar(1.45); c.position.set(0, -.05, .3); g.add(c);
  const tachas = []; if (hp > 1) for (const [x, y] of [[-.33, -.33], [.33, -.33], [-.33, .33], [.33, .33]]) { const t = new THREE.Mesh(GEO.luz, MAT.ouro); t.position.set(x, y, .25); g.add(t); tachas.push(t); }
  g.userData.b = b; g.userData.c = c; g.userData.tachas = tachas; return g;
}
function atualizarCadeado(o, hp) { o.userData.b.material = MAT.cadBloco[hp - 1]; o.userData.tachas.forEach(t => t.visible = hp > 1); }

// ícones (SVG) dos objetivos no painel
function svgMeta(m) {
  const S = (c) => `<svg viewBox="0 0 40 40">${c}</svg>`;
  if (m.t === 'cor') {
    const c = '#' + COR_HEX[m.cor].toString(16).padStart(6, '0'), brilho = '<ellipse cx="15" cy="13" rx="5" ry="3" fill="#fff" opacity=".75"/>';
    const forma = [
      `<circle cx="20" cy="20" r="16" fill="${c}" stroke="#5a0010" stroke-width="2"/><polygon points="20,10 28,14 30,22 24,29 16,29 10,22 12,14" fill="#fff" opacity=".28"/>`,
      `<polygon points="20,3 33,20 20,37 7,20" fill="${c}" stroke="#0a2f8a" stroke-width="2"/><polygon points="20,3 33,20 20,20" fill="#fff" opacity=".3"/>`,
      `<rect x="6" y="6" width="28" height="28" rx="4" fill="${c}" stroke="#05602c" stroke-width="2"/><rect x="12" y="12" width="16" height="16" fill="#fff" opacity=".3"/>`,
      `<path d="M17 4h6l15 24-2 6H4l-2-6z" fill="${c}" stroke="#7a4200" stroke-width="2" stroke-linejoin="round"/><polygon points="20,13 28,28 12,28" fill="#fff" opacity=".35"/>`,
      `<polygon points="20,3 35,12 35,28 20,37 5,28 5,12" fill="${c}" stroke="#4a1080" stroke-width="2"/><polygon points="20,3 35,12 20,20 5,12" fill="#fff" opacity=".3"/>`,
      `<path d="M20 2C25 12 33 18 33 26a13 12 0 0 1-26 0C7 18 15 12 20 2z" fill="${c}" stroke="#8a2a4a" stroke-width="2"/>`,
    ][m.cor];
    return S(forma + brilho);
  }
  if (m.t === 'gosma') return S('<path d="M20 4c9 0 15 7 15 17s-5 14-15 14S5 31 5 21 11 4 20 4z" fill="#3c5a2a" stroke="#12200c" stroke-width="2"/><path d="M11 17l8 3-6 4zM29 17l-8 3 6 4z" fill="#ffb03a"/><path d="M12 28l4-2 4 2 4-2 4 2" stroke="#12200c" stroke-width="2.4" fill="none"/><path d="M10 11c4-4 9-4 12-3" stroke="#7a9a5a" stroke-width="2" fill="none" opacity=".7"/>');
  if (m.t === 'portal') return S('<circle cx="20" cy="20" r="16" fill="#1c0808" stroke="#6a5a50" stroke-width="4"/><path d="M20 9a11 11 0 1 1-10 14c4 5 11 5 14 1 3-5-1-10-5-8" fill="none" stroke="#ff6a20" stroke-width="3"/><circle cx="20" cy="20" r="3" fill="#000"/>');
  if (m.t === 'pino') return S('<circle cx="9" cy="20" r="6" fill="none" stroke="#e09a10" stroke-width="4.5"/><rect x="14" y="17" width="23" height="6" rx="3" fill="#ffc83a" stroke="#8a5a00" stroke-width="1.5"/>');
  if (m.t === 'portao') return S('<path d="M4 37V9h6v28M30 37V9h6v28" fill="#4a4242" stroke="#140e0e" stroke-width="1.2"/><circle cx="7" cy="7" r="3.6" fill="#d09a48"/><circle cx="33" cy="7" r="3.6" fill="#d09a48"/><path d="M10 11h20v24H10z" fill="#1e5a94"/><path d="M10 30c4-8 6 0 9-9s6 2 11-8v22H10z" fill="#58b0f0" opacity=".7"/><text x="20" y="28" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">×2</text>');
  if (m.t === 'gelo') return S('<rect x="4" y="4" width="32" height="32" rx="7" fill="#bfe9ff" stroke="#5fb4ea" stroke-width="2.5"/><path d="M20 20l-8-9M20 20l9-6M20 20l2 12M20 20l-10 5" stroke="#fff" stroke-width="2.4" fill="none"/>');
  if (m.t === 'caixa') return S('<rect x="4" y="4" width="32" height="32" rx="3" fill="#d6995a" stroke="#7a461c" stroke-width="3"/><path d="M8 32L32 8" stroke="#7a461c" stroke-width="4"/><path d="M13 4v32M20 4v32M27 4v32" stroke="#8a5526" stroke-width="1.2" opacity=".6"/>');
  if (m.t === 'cofre') return S('<rect x="4" y="4" width="32" height="32" rx="4" fill="#9aa4b4" stroke="#4b5463" stroke-width="3"/><circle cx="20" cy="21" r="8" fill="#ffc83a" stroke="#a46a00" stroke-width="2"/><path d="M20 15v12M14 21h12" stroke="#a46a00" stroke-width="2"/><circle cx="11" cy="9" r="2" fill="#33ff77"/><circle cx="20" cy="9" r="2" fill="#33ff77"/><circle cx="29" cy="9" r="2" fill="#33ff77"/>');
  if (m.t === 'tinta') return S('<path d="M20 4c3 6 12 9 12 18a12 12 0 0 1-24 0c0-9 9-12 12-18z" fill="#e04cd8" stroke="#7a1a80" stroke-width="2"/><circle cx="8" cy="34" r="3" fill="#2f7bff"/><circle cx="33" cy="33" r="2.5" fill="#1fcf6c"/><ellipse cx="15" cy="20" rx="3" ry="5" fill="#fff" opacity=".5"/>');
  if (m.t === 'chefe') return S('<path d="M9 14C3 11 2 5 5 1c1 6 5 7 9 8zM31 14c6-3 7-9 4-13-1 6-5 7-9 8z" fill="#c8b890" stroke="#1c120c" stroke-width="1.2"/><path d="M20 6c9 0 14 6 13 15-1 9-6 16-13 16S8 30 7 21C6 12 11 6 20 6z" fill="#5e6c4c" stroke="#161a10" stroke-width="1.8"/><path d="M9 17l9 4M31 17l-9 4" stroke="#20261a" stroke-width="3.4" stroke-linecap="round"/><path d="M11 21l7 2-5 2zM29 21l-7 2 5 2z" fill="#ffb03a"/><path d="M12 29c4-2 12-2 16 0-2 5-14 5-16 0z" fill="#160807"/><path d="M13 31l1-7 3 6zM27 31l-1-7-3 6z" fill="#e6d8b4"/>');
  if (m.t === 'ouro') return S('<g stroke="#8a5a00" stroke-width="2"><ellipse cx="14" cy="28" rx="10" ry="6" fill="#ffd34d"/><ellipse cx="27" cy="27" rx="10" ry="6" fill="#ffc21a"/><ellipse cx="20" cy="18" rx="10" ry="6" fill="#ffe27a"/></g><path d="M16 17h8" stroke="#a46a00" stroke-width="2"/>');
  if (m.t === 'torre') return S('<g stroke="#160e0c" stroke-width="1.5"><ellipse cx="20" cy="29" rx="16" ry="6" fill="#6a5a50"/><path d="M4 24v5c0 8 32 8 32 0v-5z" fill="#544640"/><ellipse cx="20" cy="24" rx="16" ry="6" fill="#8a3038"/><path d="M4 17v5c0 8 32 8 32 0v-5z" fill="#6a2028"/><ellipse cx="20" cy="17" rx="16" ry="6" fill="#3e6a8a"/></g><circle cx="20" cy="9" r="7" fill="#241a18" stroke="#c88a3a" stroke-width="1.5"/><path d="M16 8l3 2 1-4 2 5 3-1" stroke="#ff8a2a" stroke-width="1.6" fill="none"/>');
  if (m.t === 'carruagem') return S('<rect x="5" y="18" width="30" height="12" rx="3" fill="#ffc83a" stroke="#8a5a00" stroke-width="2"/><path d="M9 18c0-9 22-9 22 0z" fill="#d8203c" stroke="#7a0c28" stroke-width="2"/><circle cx="20" cy="15" r="3" fill="#d8c8a4"/><circle cx="11" cy="32" r="4" fill="#3a2a24" stroke="#ffc83a" stroke-width="1.5"/><circle cx="29" cy="32" r="4" fill="#3a2a24" stroke="#ffc83a" stroke-width="1.5"/><polygon points="15,5 18,9 20,4 22,9 25,5 24,10 16,10" fill="#ffd34d" stroke="#8a5a00" stroke-width="1"/>');
  if (m.t === 'lata') return S('<rect x="10" y="5" width="20" height="30" rx="4" fill="#e8203c" stroke="#7a0016" stroke-width="2"/><rect x="10" y="15" width="20" height="9" fill="#ffd34d"/><ellipse cx="20" cy="6" rx="10" ry="3" fill="#dfe6ef" stroke="#7a8696" stroke-width="1.5"/><rect x="13" y="9" width="3" height="22" fill="#fff" opacity=".35"/>');
  if (m.t === 'cristal') return S('<polygon points="20,2 32,17 20,38 8,17" fill="#b06bff" stroke="#5a1a9a" stroke-width="2"/><polygon points="20,2 32,17 20,20" fill="#fff" opacity=".35"/><polygon points="8,17 20,20 20,38" fill="#000" opacity=".15"/>');
  if (m.t === 'entulho') return S('<g stroke="#4a3424" stroke-width="1.5"><polygon points="4,34 9,24 17,26 15,35" fill="#9a7a5a"/><polygon points="14,35 17,22 27,20 30,33" fill="#b08d68"/><polygon points="28,34 30,24 37,26 36,35" fill="#7d6450"/><polygon points="10,24 14,13 23,12 25,21 17,23" fill="#c49a70"/><polygon points="22,13 26,5 33,9 31,19 25,20" fill="#8a6e55"/></g>');
  if (m.t === 'cadeado') return S('<rect x="3" y="3" width="34" height="34" rx="7" fill="#d8173c" stroke="#7a0c28" stroke-width="2"/><path d="M14 19v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#e8edf4" stroke-width="3.5"/><rect x="10" y="18" width="20" height="15" rx="3" fill="#ffc83a" stroke="#a46a00" stroke-width="2"/><circle cx="20" cy="24" r="2.5" fill="#3a2a10"/><rect x="19" y="25" width="2" height="5" fill="#3a2a10"/>');
  if (m.t === 'corrente') return S('<g fill="none" stroke="#5d6470" stroke-width="4"><rect x="3" y="14" width="14" height="10" rx="5"/><rect x="13" y="14" width="14" height="10" rx="5" stroke="#8a93a3"/><rect x="23" y="14" width="14" height="10" rx="5"/></g>');
  return S('');
}
