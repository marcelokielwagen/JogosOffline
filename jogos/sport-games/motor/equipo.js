// Equipamentos: skate, bicicleta BMX, patins de quatro rodas, bolinha de foot bag e disco. Andam para +X.
import { tex, junta, onde } from './texturas.js';
import { malha, bloco, tubo, corV } from './mundo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
const roda = (r, l, c, seg = 20) => [new THREE.CylinderGeometry(r, r, l, seg), onde(0, 0, 0, PI / 2), c];

// prancha de skate com bico e rabo curvados, lixa em cima e desenho embaixo. Origem = chão sob o centro; topo da lixa em y = .115
export function Skate(cor = '#ff5a2a', cor2 = '#ffd21f') {
  const G = new THREE.Group(), L = .84, S = new THREE.Shape(), r = .105, a = L / 2; S.moveTo(-a + r, -r); S.lineTo(a - r, -r); S.absarc(a - r, 0, r, -PI / 2, PI / 2); S.lineTo(-a + r, r); S.absarc(-a + r, 0, r, PI / 2, PI * 1.5);
  // divide em fatias no comprimento para poder curvar bico e rabo
  const faz = (y, lado) => { const N = 40, W = 8, p = [], u = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= W; j++) { const x = -a + i / N * L, d = Math.max(0, Math.abs(x) - (a - r)), z = (j / W * 2 - 1) * Math.sqrt(Math.max(0, r * r - d * d)), q = Math.max(0, Math.abs(x) - .28) / .14; p.push(x, y + .05 * q * q + z * z * .9, z); u.push(i / N, j / W); if (i && j) { const b = i * (W + 1) + j, e = b - W - 1; lado > 0 ? I.push(e - 1, e, b - 1, e, b, b - 1) : I.push(e - 1, b - 1, e, e, b - 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return tex(c); };
  const lixa = tela(256, 64, g => { g.fillStyle = '#24272e'; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? '#343841' : '#17191e'; g.fillRect(Math.random() * 256, Math.random() * 64, 1.5, 1.5); } g.fillStyle = cor2; g.fillRect(122, 0, 5, 64); });
  const arte = tela(512, 128, x => { x.fillStyle = cor; x.fillRect(0, 0, 512, 128); x.fillStyle = cor2; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(40 + i * 70, 0); x.lineTo(80 + i * 70, 0); x.lineTo(40 + i * 70, 128); x.lineTo(i * 70, 128); x.fill(); } x.fillStyle = '#fff'; x.font = '900 78px "Arial Black",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SPORT', 256, 68); });
  G.add(malha(faz(.115, 1), new THREE.MeshStandardMaterial({ map: lixa, roughness: .95 })), malha(faz(.103, -1), new THREE.MeshStandardMaterial({ map: arte, roughness: .4 })), malha(faz(.109, 1), new THREE.MeshStandardMaterial({ color: '#e0ad6c', roughness: .7, side: THREE.DoubleSide })));
  const P = [], R = []; for (const s of [-1, 1]) { P.push(bloco(s * .24, .078, 0, .07, .03, .06, '#c9d1dc'), tubo(V(s * .24, .058, -.085), V(s * .24, .058, .085), .011, '#e4e9f0')); for (const z of [-1, 1]) { const q = malha(junta([roda(.030, .036, '#fff6e0'), roda(.013, .040, cor2, 10), bloco(0, .018, 0, .006, .012, .038, cor)]), corV(.4)); q.position.set(s * .24, .030, z * .085); G.add(q); R.push(q); } }
  G.add(malha(junta(P), corV(.35, { metalness: .5 }))); G.userData = { gira(d) { for (const q of R) q.rotation.z -= d / .030; } }; return G;
}

// BMX: quadro de tubos, rodas com raios, guidão alto e pedivela que gira. Origem = chão no meio das rodas
export const BIKE = { raio: .255, eixo: .48, pedal: V(-.03, .30, 0), braco: .165, mao: V(.29, .962, .30), giro: V(.325, .57, 0) };
export function Bicicleta(cor = '#e5322d', cor2 = '#ffd21f') {
  const G = new THREE.Group(), r = BIKE.raio, e = BIKE.eixo, met = corV(.28, { metalness: .35 }), A = V(-e, r, 0), B = V(-.03, .30, 0), S = V(-.17, .60, 0), T = V(.30, .68, 0), T2 = BIKE.giro;
  const q = [tubo(B, S, .017, cor), tubo(S, T, .018, cor), tubo(B, T2, .022, cor), tubo(T2, T, .024, cor), tubo(S, V(-.185, .68, 0), .012, '#e4e9f0')]; for (const z of [-.052, .052]) q.push(tubo(V(-.03, .30, z * .5), V(A.x, A.y, z), .010, cor), tubo(V(S.x, S.y, z * .3), V(A.x, A.y, z), .009, cor), tubo(V(A.x, A.y, z), V(A.x, A.y, z * 2.2), .016, '#c9d1dc'));
  q.push([new THREE.CapsuleGeometry(.045, .16, 6, 12), onde(-.19, .70, 0, 0, 0, PI / 2 + .12, [.6, 1, 1.15]), '#20242c'], [new THREE.CylinderGeometry(.025, .025, .075, 14), onde(-.03, .30, 0, PI / 2), '#c9d1dc'], tubo(V(-.03, .368, .045), V(-e, r + .030, .045), .005, '#8d96a4', 5), tubo(V(-.03, .232, .045), V(-e, r - .030, .045), .005, '#8d96a4', 5)); G.add(malha(junta(q), met));
  const faz = () => { const P = [[new THREE.TorusGeometry(r - .022, .024, 12, 40), null, '#23262e'], [new THREE.TorusGeometry(r - .046, .010, 8, 40), null, cor2], [new THREE.CylinderGeometry(.022, .022, .09, 12), onde(0, 0, 0, PI / 2), '#e4e9f0']]; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; P.push(tubo(V(0, 0, i % 2 ? .02 : -.02), V(Math.cos(a) * (r - .05), Math.sin(a) * (r - .05), 0), .0028, '#f4f6fa', 4)); } for (let i = 0; i < 44; i++) { const a = i / 44 * PI * 2; P.push(bloco(Math.cos(a) * (r + .001), Math.sin(a) * (r + .001), 0, .010, .016, .040, '#2c3038', 0, 0, a)); } return malha(junta(P), corV(.55)); };
  const tras = faz(); tras.position.copy(A); G.add(tras); const dir = new THREE.Group(); dir.position.copy(T2); G.add(dir); const o = (x, y, z) => V(x - T2.x, y - T2.y, z), D = []; for (const z of [-.055, .055]) D.push(tubo(o(.335, .555, z), o(e, r, z), .012, cor2), tubo(o(.315, .72, 0), o(.36, .74, z * .8), .012, '#e4e9f0'), tubo(o(.36, .74, z * .8), o(.31, .95, z * 3.3), .011, '#e4e9f0'), tubo(o(.31, .95, z * 3.3), o(.285, .968, z * 6.6), .011, '#e4e9f0'), tubo(o(.297, .960, z * 4.6), o(.285, .968, z * 6.8), .017, '#23262e'));
  D.push(tubo(o(.335, .555, -.055), o(.335, .555, .055), .015, cor2), tubo(o(.335, .85, -.135), o(.335, .85, .135), .009, '#e4e9f0'), bloco(.37 - T2.x, .84 - T2.y, 0, .012, .17, .20, '#ffffff', 0, 0, .2), bloco(.377 - T2.x, .84 - T2.y, 0, .010, .10, .12, cor, 0, 0, .2)); dir.add(malha(junta(D), met)); const frente = faz(); frente.position.copy(o(e, r, 0)); dir.add(frente);
  const ped = new THREE.Group(); ped.position.copy(BIKE.pedal); G.add(ped); const K = [[new THREE.TorusGeometry(.068, .008, 6, 26), onde(0, 0, .045), '#e4e9f0']]; for (let i = 0; i < 5; i++) K.push(bloco(Math.cos(i * 1.257) * .034, Math.sin(i * 1.257) * .034, .045, .062, .012, .006, '#e4e9f0', 0, 0, i * 1.257)); for (const s of [1, -1]) K.push(tubo(V(0, 0, s * .065), V(s * BIKE.braco, 0, s * .075), .012, '#e4e9f0')); ped.add(malha(junta(K), met));
  const pd = [1, -1].map(s => { const m = malha(new THREE.BoxGeometry(.095, .022, .09), new THREE.MeshStandardMaterial({ color: '#23262e', roughness: .6 })); m.position.set(s * BIKE.braco, 0, s * .125); ped.add(m); return m; });
  G.userData = { dir, ped, pd, gira(w, k) { tras.rotation.z = frente.rotation.z = -w; ped.rotation.z = -k; for (const m of pd) m.rotation.z = k; } }; return G;
}

// patins: bota com cano, base e quatro rodas; vai preso no osso do pé
export const ALT_PATINS = .082;
export function Patim(bota = '#ffffff', cor = '#ff4fa0', rodas = '#ffd21f') {
  const G = new THREE.Group(), y0 = -.085, P = [bloco(0, y0 - .016, .035, .075, .022, .25, '#c9d1dc'), [new THREE.CapsuleGeometry(.056, .13, 8, 16), onde(0, y0 + .048, .045, PI / 2, 0, 0, [.86, 1, .92]), bota], [new THREE.CylinderGeometry(.060, .056, .17, 20, 1), onde(0, y0 + .145, -.012, .06, 0, 0, [.95, 1, 1.15]), bota], [new THREE.TorusGeometry(.058, .010, 8, 20), onde(0, y0 + .228, -.012, PI / 2, 0, 0, [.95, 1.15, 1]), cor], [new THREE.SphereGeometry(.026, 12, 10), onde(0, y0 - .012, .168, 0, 0, 0, [1, .8, 1]), cor]];
  for (let i = 0; i < 4; i++) P.push(bloco(0, y0 + .092 + i * .026, .058 - i * .006, .06, .007, .02, cor)); G.add(malha(junta(P), corV(.45))); const R = [];
  for (const z of [-.045, .115]) for (const x of [-.052, .052]) { const q = malha(junta([[new THREE.CylinderGeometry(.031, .031, .036, 18), onde(0, 0, 0, 0, 0, PI / 2), rodas], [new THREE.CylinderGeometry(.013, .013, .042, 10), onde(0, 0, 0, 0, 0, PI / 2), '#ffffff'], bloco(0, .020, 0, .040, .010, .008, cor)]), corV(.4)); q.position.set(x, y0 - ALT_PATINS + .031, z); G.add(q); R.push(q); }
  G.userData = { gira(d) { for (const q of R) q.rotation.x += d / .031; } }; return G;
}

// bolinha de crochê com gomos coloridos
export function Bolinha(raio = .075) {
  const m = new THREE.MeshStandardMaterial({ roughness: .95 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <color_fragment>', `{vec3 d=normalize(vO);float a=atan(d.z,d.x)*1.2732+d.y*.8+8.,k=floor(mod(a,4.));vec3 c=k<.5?vec3(.95,.10,.08):k<1.5?vec3(1.,.78,.04):k<2.5?vec3(.03,.42,.86):vec3(.06,.62,.22);c=mix(c,vec3(1.),step(.84,abs(d.y)));float p=sin(d.y*60.)*sin(a*26.);c*=.88+.16*p;c*=mix(.55,1.,smoothstep(0.,.06,min(fract(a),1.-fract(a))));diffuseColor.rgb=c;}`); }; return malha(new THREE.SphereGeometry(raio, 28, 20), m);
}

// disco voador com aba arredondada e desenho em cima
export function DiscoVoador(cor = '#ff4a2a', raio = .145) {
  const P = [[0, .024], [.50, .024], [.80, .018], [.92, -.004], [.95, -.014], [1, -.010], [1, .004], [.93, .020], [.80, .030], [.55, .034], [0, .034]].map(([r, y]) => new THREE.Vector2(r * raio, y)), g = new THREE.LatheGeometry(P, 48), m = new THREE.MeshPhysicalMaterial({ roughness: .35, clearcoat: .6, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.cc = { value: new THREE.Color(cor) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;uniform vec3 cc;').replace('#include <color_fragment>', `{float r=length(vO.xz)/${raio.toFixed(3)},a=atan(vO.z,vO.x);vec3 c=cc;c=mix(c,vec3(1.),step(.70,r)*step(r,.79));c=mix(c,vec3(1.,.80,.06),step(r,.28+.26*pow(abs(cos(a*2.5)),2.)));diffuseColor.rgb=c;}`); };
  const G = new THREE.Group(); G.add(malha(g, m)); return G;
}
