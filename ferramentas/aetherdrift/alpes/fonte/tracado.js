/* =====================================================================
   TRAÇADO — a planta do vale: ferrovia, estrada, trilhas, pastos, cercas
   e o lugar de cada casa. Tudo aqui é medido em [z, u]: z ao longo do
   vale, u = metros à direita (+) ou à esquerda (-) do meio.
   Daqui saem: o chão moldado (moldar), a pintura das trilhas, onde não
   nasce árvore, onde não dá para pousar e a altura exata do chão.
   ===================================================================== */
const noVale = ([z, u]) => ({ x: VX(z) + u, z });
// ---------- ferrovia: x e altura como função de z, de túnel a túnel ----------
const PONTE_T = { z0: 138, z1: 26, x0: 0, x1: 0 }; PONTE_T.x0 = VX(138) + 12; PONTE_T.x1 = VX(26) + 98;   // viaduto: trecho reto
const TRILHO = (() => {
  const reta = z => mix(PONTE_T.x0, PONTE_T.x1, (z - PONTE_T.z0) / (PONTE_T.z1 - PONTE_T.z0));
  const C = [[560, -178], [470, -126], [400, -88], [300, -46], [215, -18]].map(([z, u]) => [z, VX(z) + u]).concat([160, 138, 110, 80, 50, 26, 8].map(z => [z, reta(z)]), [[-40, 116], [-100, 98], [-170, 92], [-250, 92], [-330, 94], [-410, 92], [-500, 90], [-600, 104], [-700, 66], [-800, 42], [-900, 40], [-1000, 48], [-1090, 46], [-1160, 62], [-1215, 88], [-1290, 130]].map(([z, u]) => [z, VX(z) + u]));
  const H = [[560, 10], [470, 9], [300, 7.4], [200, 9], [140, 11.5], [20, 11.5], [-60, 10], [-150, 7], [-335, 7], [-420, 9], [-600, 9], [-800, 9.5], [-1000, 9], [-1290, 9.5]];
  const pega = (T, z) => { let k = 0; while (k < T.length - 2 && z < T[k + 1][0]) k++; const [a, p] = T[k], [b, q] = T[k + 1], t = (z - a) / (b - a), inc = i => i <= 0 || i >= T.length - 1 ? (T[Math.min(i + 1, T.length - 1)][1] - T[Math.max(i - 1, 0)][1]) / (T[Math.min(i + 1, T.length - 1)][0] - T[Math.max(i - 1, 0)][0]) : (() => { const d1 = (T[i][1] - T[i - 1][1]) / (T[i][0] - T[i - 1][0]), d2 = (T[i + 1][1] - T[i][1]) / (T[i + 1][0] - T[i][0]); return d1 * d2 <= 0 ? 0 : 2 * d1 * d2 / (d1 + d2); })(), h = b - a, m0 = inc(k) * h, m1 = inc(k + 1) * h, t2 = t * t, t3 = t2 * t; return p * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + q * (3 * t2 - 2 * t3) + m1 * (t3 - t2); };
  const zA = 560, zB = -1290, P = 4, n = Math.round((zA - zB) / P) + 1; let X = Array.from({ length: n }, (_, i) => pega(C, zA - i * P)), Y = Array.from({ length: n }, (_, i) => pega(H, zA - i * P));
  const alisa = (V, s) => V.map((_, i) => { let a = 0, b = 0; for (let j = -12; j <= 12; j++) { const w = Math.exp(-((j / s) ** 2) / 2), k = lim(i + j, 0, n - 1); a += (V[k] + (k !== i + j ? 0 : 0)) * w; b += w; } return a / b; });
  X = alisa(X, 4.5); Y = alisa(Y, 5).map((h, i) => h + NIVEL(zA - i * P));
  const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(X[i] - X[i - 1], P, Y[i] - Y[i - 1]));
  const le = (V, z) => { const f = lim((zA - z) / P, 0, n - 1.001), i = f | 0; return mix(V[i], V[i + 1], f - i); };
  return { zA, zB, x: z => le(X, z), y: z => le(Y, z), inc: z => (le(X, z + 3) - le(X, z - 3)) / 6, s: z => le(S, z), total: S[n - 1],
    em(s) { let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? a = m : b = m; } const t = (s - S[a]) / (S[b] - S[a]); return { x: mix(X[a], X[b], t), y: mix(Y[a], Y[b], t), z: zA - (a + t) * P }; } };
})();
const TUNEL = [470, -1206];   // bocas dos túneis
const ZR = riachoNoTrilho(); function riachoNoTrilho() { let z = -410; for (let k = 0; k < 8; k++) z = riacho(TRILHO.x(z) - VX(z)).z; return z; }   // onde o trilho cruza o riacho da cachoeira
const emPonte = z => z < PONTE_T.z0 && z > PONTE_T.z1 ? Math.min(suave(PONTE_T.z0, PONTE_T.z0 - 5, z), suave(PONTE_T.z1, PONTE_T.z1 + 5, z)) : 1 - suave(6, 10, Math.abs(z - ZR));

// ---------- estrada e trilhas: { largura, pontos } ----------
const CAMINHOS = [
  { n: 'estrada', w: 4.4, p: [[960, 34], [860, 24], [760, 6], [660, 8], [560, 12], [480, 26], [445, 22], [418, -14], [380, -26], [300, 2], [220, 26], [150, 38], [108, 34.5], [60, 26], [0, 14], [-60, -8], [-112, -22], [-146, -24], [-152, 28], [-166, 46], [-200, 52], [-240, 50], [-285, 50], [-330, 54], [-352, 66]] },
  { n: 'cachoeira', w: 2.8, p: [[-352, 66], [-358, 94], [-360, 126], [-374, 160], [-384, 196], [-396, 224], [-408, 236]] },
  { n: 'norte', w: 2.2, p: [[-352, 66], [-372, 48], [-398, 32], [-440, 26], [-500, 14], [-560, -18], [-640, -34], [-720, -34], [-800, -20], [-880, 2], [-960, 8], [-1040, 12], [-1110, 6], [-1160, 14]] },
  { n: 'pasto', w: 2.0, p: [[60, 26], [66, -8], [58, -40], [40, -74], [-10, -92], [-70, -88], [-140, -84], [-220, -92], [-300, -104], [-390, -108], [-480, -112], [-600, -108], [-720, -128], [-860, -150]] },
  { n: 'celeiro', w: 1.8, p: [[66, -8], [120, -34], [176, -62], [214, -92]] },
  { n: 'cais', w: 1.6, p: [[760, 6], [772, 34], [742, 62], [700, 84]] },
  { n: 'igreja', w: 2.6, p: [[-200, 52], [-192, 40], [-190, 27]] },
  { n: 'gare', w: 3.4, p: [[-240, 50], [-248, 66], [-252, 80]] },
  { n: 'casas', w: 2.2, p: [[-166, 46], [-170, 74], [-172, 92], [-186, 108], [-220, 112], [-270, 113], [-330, 112], [-360, 126]] },
];
for (const c of CAMINHOS) {   // vira uma linha lisa, com um ponto a cada ~3 m
  const Q = c.p.map(noVale), L = []; for (let i = 0; i < Q.length - 1; i++) { const a = Q[Math.max(i - 1, 0)], b = Q[i], d = Q[i + 1], e = Q[Math.min(i + 2, Q.length - 1)], n = Math.max(2, Math.round(Math.hypot(d.x - b.x, d.z - b.z) / 3)), cr = (p, q, r, s, t) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3); for (let k = 0; k < n; k++) L.push({ x: cr(a.x, b.x, d.x, e.x, k / n), z: cr(a.z, b.z, d.z, e.z, k / n) }); } L.push(Q[Q.length - 1]);
  c.l = L; c.s = [0]; for (let i = 1; i < L.length; i++) c.s.push(c.s[i - 1] + Math.hypot(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z)); c.total = c.s[L.length - 1];
  c.em = s => { let a = 0, b = L.length - 1; s = lim(s, 0, c.total - 0.01); while (b - a > 1) { const m = (a + b) >> 1; c.s[m] <= s ? a = m : b = m; } const t = (s - c.s[a]) / (c.s[b] - c.s[a]); return { x: mix(L[a].x, L[b].x, t), z: mix(L[a].z, L[b].z, t), dx: (L[b].x - L[a].x), dz: (L[b].z - L[a].z) }; };
}
const caminho = n => CAMINHOS.find(c => c.n === n);
// pontes de gente: onde a estrada ou a trilha passa por cima da água
const PONTES = []; for (const [n, coberta] of [['estrada', 1], ['norte', 0], ['cais', 0]]) {
  const c = caminho(n), agua = q => Math.abs(q.x - RX(q.z)) < LARG_RIO(q.z) + 3.5 || q.z < -330 && q.z > -500 && q.x - VX(q.z) > QUEDA.uRio + 12 && Math.abs(q.z - riacho(q.x - VX(q.z)).z) < 6.5; let ini = -1;
  for (let i = 0; i <= c.l.length; i++) { const m = i < c.l.length && agua(c.l[i]); if (m && ini < 0) ini = i; if (!m && ini >= 0) { const a = c.l[Math.max(ini - 1, 0)], b = c.l[Math.min(i, c.l.length - 1)]; for (let k = ini; k < i; k++) { const t = (k - ini + 1) / (i - ini + 1); c.l[k].x = mix(a.x, b.x, t); c.l[k].z = mix(a.z, b.z, t); } PONTES.push({ a, b, w: c.w, coberta: coberta && a.z < 0, rua: n === 'estrada' }); ini = -1; } }
}

// ---------- casas: [z, u, giro, tipo, largura, fundo, andares] ----------
// giro 0 = frente virada para a entrada do vale (é onde bate o sol)
const CASAS = [
  [-207, 24, 0, 'igreja', 9, 26, 0], [-250, 81, -1.571, 'gare', 13, 7.5, 1],
  [-160, 66, -0.25, 'hotel', 15, 12, 3], [-186, 70, -0.1, 'chale', 10.5, 9.5, 2], [-212, 71, 0.05, 'chale', 9.5, 9, 1], [-284, 71, -0.12, 'chale', 11, 10, 2], [-311, 74, 0.1, 'chale', 9.5, 9, 1], [-334, 36, 0.2, 'chale', 10.5, 9.5, 2],
  [-252, 24, 0.08, 'chale', 11, 10, 2], [-279, 27, -0.05, 'chale', 9.5, 9, 1], [-306, 26, 0.12, 'chale', 10, 9.5, 2], [-172, 24, 0.3, 'chale', 9, 8.5, 1],
  [-196, 128, -0.35, 'chale', 10, 9.5, 2], [-226, 130, -0.2, 'chale', 9.5, 9, 1], [-256, 132, -0.3, 'chale', 11, 10, 2], [-290, 130, -0.15, 'celeiro', 8, 9, 1], [-318, 130, -0.2, 'chale', 9.5, 9, 1],
  [-352, 152, -0.5, 'chale', 10, 9, 2], [-364, 186, -0.6, 'chale', 9.5, 9, 1], [-346, 206, -0.7, 'celeiro', 7.5, 8, 1], [-404, 178, -0.45, 'chale', 9, 8.5, 1],
  [38, -48, 0.25, 'chale', 11, 10, 2], [84, -52, 0.1, 'chale', 9.5, 9, 1], [-28, -106, 0.5, 'chale', 10, 9, 1], [192, -84, 0.35, 'celeiro', 8, 9, 1], [-150, -100, 0.4, 'chale', 10, 9.5, 2], [-318, -84, 0.3, 'celeiro', 8, 9, 1],
  [-470, 40, -0.1, 'chale', 10, 9.5, 2], [-520, 30, 0.15, 'chale', 9.5, 9, 1], [-790, 4, 0.1, 'chale', 10.5, 9.5, 2], [-868, 22, -0.1, 'chale', 9.5, 9, 1], [-930, -12, 0.2, 'celeiro', 8, 9, 1], [-1010, 26, 0.1, 'chale', 10, 9, 1], [-560, -92, 0.3, 'chale', 9.5, 9, 1], [-740, -146, 0.4, 'celeiro', 8, 9, 1],
  [880, 46, -0.2, 'chale', 10, 9.5, 2], [736, 28, 0.1, 'chale', 11, 10, 2], [630, 32, -0.1, 'chale', 9.5, 9, 1], [548, -10, 0.2, 'celeiro', 8, 9, 1], [328, -22, 0.2, 'chale', 9.5, 9, 1],
].map(([z, u, rot, tipo, w, d, n]) => ({ ...noVale([z, u]), rot, tipo, w, d, n, y: 0 }));
const CELULA = 40, CASA_EM = {}; CASAS.forEach(c => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) (CASA_EM[(Math.floor(c.x / CELULA) + i) + ',' + (Math.floor(c.z / CELULA) + j)] ||= []).push(c); });
const distCasa = (c, x, z) => { const X = x - c.x, Z = z - c.z, s = Math.sin(c.rot), k = Math.cos(c.rot); return Math.hypot(Math.max(Math.abs(X * k - Z * s) - c.w / 2, 0), Math.max(Math.abs(X * s + Z * k) - c.d / 2, 0)); };
let _plantas = false;
function moldar(x, z, y) {   // aplaina o chão debaixo das casas e da ferrovia
  if (!_plantas) { _plantas = true; for (const c of CASAS) c.y = fundo(perfil(c.x >= RX(c.z) ? 1 : -1, c.z), (c.x >= RX(c.z) ? 1 : -1) * (c.x - VX(c.z))) + (c.tipo === 'igreja' ? 2.2 : 0.2); _plantas = 2; }
  if (_plantas !== 2) return trilhoNoChao(x, z, y);
  const L = CASA_EM[Math.floor(x / CELULA) + ',' + Math.floor(z / CELULA)]; if (L) for (const c of L) { const d = distCasa(c, x, z); if (d < 16) y = mix(y, c.y, 1 - suave(3.5, c.tipo === 'igreja' ? 16 : 11, d)); }
  return trilhoNoChao(x, z, y);
}
function trilhoNoChao(x, z, y) {
  for (const [q, l] of [[TUNEL[0], 1], [TUNEL[1], -1]]) { const a = (z - q) * l; if (a > 0 && a < 120) { const t = lim(z, TUNEL[1] - 60, TUNEL[0] + 60), h = TRILHO.y(q) + 9.4, dl = Math.abs(x - TRILHO.x(t)), k = suave(1.5, 9, a + 0) * (1 - suave(10, 58, dl)) * (dl < 7.5 ? suave(11, 19, a) : 1) * (1 - suave(45, 120, a)); if (y < h) y = mix(y, h, k); } }   // o morro que cobre o túnel
  if (z > TUNEL[0] + 14 || z < TUNEL[1] - 14) return y; const dentro = z > TUNEL[0] || z < TUNEL[1]; const i = TRILHO.inc(z), d = Math.abs(x - TRILHO.x(z)) / Math.sqrt(1 + i * i); if (d > 40) return y;
  const alvo = TRILHO.y(z) - 0.62, k = (1 - suave(5.2, dentro ? 7.5 : 9 + Math.min(Math.abs(y - alvo) * 2.1, 26), d)) * (1 - emPonte(z)) * Math.min(suave(TUNEL[0] + 14, TUNEL[0] + 10, z), suave(TUNEL[1] - 14, TUNEL[1] - 10, z)); return mix(y, alvo, k);
}

// ---------- pastos ceifados e cercas ----------
const CEIFADO = [[[30, -20], [24, 8], [-46, -14], [-96, -34], [-84, -72], [-14, -78], [24, -62]], [[290, -14], [226, 14], [176, 22], [182, -20], [236, -36]], [[-466, 58], [-466, 78], [-540, 78], [-546, 46]], [[-820, 22], [-822, -14], [-866, -8], [-860, 12]], [[850, 8], [772, -8], [780, -34], [850, -36]], [[-168, -34], [-172, -74], [-262, -84], [-268, -46]]];
const CERCAS = [
  [[118, -44], [100, -20], [84, 0], [80, 14], [128, 20], [170, 8], [186, -40], [150, -64], [118, -44]], [[-4, -4], [-60, -22], [-104, -38], [-110, -80], [-62, -82], [-8, -84], [22, -68]],
  [[-160, -30], [-166, -78], [-262, -88], [-272, -42], [-215, -36], [-160, -30]], [[-150, 34], [-172, 38], [-188, 44]], [[-222, 43], [-262, 41], [-318, 43]],
  [[-366, 106], [-378, 146], [-392, 172]], [[-352, 108], [-354, 140]], [[-372, 176], [-388, 212]], [[-452, 16], [-492, 6], [-536, 14], [-545, 80], [-462, 82], [-450, 52], [-452, 36]],
  [[-770, -28], [-850, -14], [-906, 10], [-962, 16]], [[-812, 24], [-900, 30], [-985, 40]], [[-640, -24], [-712, -24], [-716, 34], [-650, 40], [-640, -24]], [[860, 32], [770, 14], [690, 0]], [[700, 16], [640, 16], [580, 20]], [[290, 10], [230, 33], [170, 45]],
];
const REBANHOS = [   // [tipo, z, u, raio, quantos]
  ['vaca', 128, -10, 30, 13], ['vaca', -66, -56, 26, 10], ['vaca', -216, -62, 34, 12], ['vaca', -676, 6, 28, 10], ['vaca', 640, -6, 16, 5], ['ovelha', -500, 60, 24, 24], ['ovelha', -930, 24, 14, 12], ['ovelha', 250, -4, 12, 10], ['cavalo', -400, -70, 22, 5], ['cavalo', 810, -20, 18, 4],
];

// ---------- pintura: r = terra e cascalho · g = ceifado · b = não nasce árvore ----------
const PINT = { esc: 0.8, x0: -400, z0: -1560, w: 1000, h: 3562, d: null }, OBST = { esc: 2, x0: -400, z0: -1560, w: 400, h: 1425, d: null };
function pintarTracado() {
  const novo = o => { const c = document.createElement('canvas'); c.width = o.w; c.height = o.h; const k = c.getContext('2d', { willReadFrequently: true }); k.fillStyle = '#000'; k.fillRect(0, 0, o.w, o.h); k.globalCompositeOperation = 'lighter'; k.setTransform(1 / o.esc, 0, 0, 1 / o.esc, -o.x0 / o.esc, -o.z0 / o.esc); k.lineCap = k.lineJoin = 'round'; return k; };
  const linha = (k, pts, w, cor) => { k.strokeStyle = cor; k.lineWidth = w; k.beginPath(); pts.forEach((p, i) => i ? k.lineTo(p.x, p.z) : k.moveTo(p.x, p.z)); k.stroke(); };
  const a = novo(PINT), b = novo(OBST), tr = []; for (let z = TUNEL[0]; z >= TUNEL[1]; z -= 4) tr.push({ x: TRILHO.x(z), z });
  for (const c of CAMINHOS) { linha(a, c.l, c.w, c.w > 4 ? '#f00' : '#e00000'); linha(a, c.l, c.w + 9, '#0000ff'); }
  linha(a, tr, 21, '#0000ff'); linha(b, tr, 26, '#f00');
  for (const P of CEIFADO) { const q = P.map(noVale); a.fillStyle = '#00ff00'; a.beginPath(); q.forEach((p, i) => i ? a.lineTo(p.x, p.z) : a.moveTo(p.x, p.z)); a.fill(); linha(a, q, 4, '#0000ff'); a.fillStyle = '#0000ff'; a.fill(); }
  for (const c of CERCAS) { const q = c.map(noVale); linha(a, q, 7, '#0000ff'); linha(b, q, 9, '#f00'); }
  for (const c of CASAS) for (const [k, m, cor] of [[a, c.tipo === 'igreja' ? 10 : 6.5, '#0000ff'], [a, 0.9, '#a00000'], [b, 9, '#f00']]) { k.save(); k.translate(c.x, c.z); k.rotate(-c.rot); k.fillStyle = cor; k.fillRect(-c.w / 2 - m, -c.d / 2 - m, c.w + 2 * m, c.d + 2 * m); k.restore(); }
  for (const [t, z, u, r] of REBANHOS) { const p = noVale([z, u]); for (const [k, m, cor] of [[a, 3, '#0000ff'], [b, 6, '#f00']]) { k.fillStyle = cor; k.beginPath(); k.arc(p.x, p.z, r + m, 0, TAU); k.fill(); } }
  { const f = (s, t) => ({ x: RAMPA.x - RAMPA.dx * s + RAMPA.dz * t, z: RAMPA.zE - RAMPA.dz * s - RAMPA.dx * t }); linha(a, [f(150, 34), f(118, 18), f(96, 6), f(80, 1)], 1.7, '#d00000'); linha(a, [f(80, 1), f(60, 0), f(40, 0)], 1.5, '#700000'); }   // trilha que chega à rampa
  PINT.d = a.getImageData(0, 0, PINT.w, PINT.h).data; OBST.d = b.getImageData(0, 0, OBST.w, OBST.h).data;
  const t = new THREE.DataTexture(new Uint8Array(PINT.d.buffer), PINT.w, PINT.h, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = ehToque ? 2 : 8; t.needsUpdate = true; U.uPint.value = t; U.uPintO.value.set(PINT.x0, PINT.z0, 1 / (PINT.w * PINT.esc), 1 / (PINT.h * PINT.esc));
}
const lePint = (x, z, k) => { const i = Math.floor((x - PINT.x0) / PINT.esc), j = Math.floor((z - PINT.z0) / PINT.esc); return i < 0 || j < 0 || i >= PINT.w || j >= PINT.h ? 0 : PINT.d[(j * PINT.w + i) * 4 + k] / 255; };
const semArvore = (x, z) => lePint(x, z, 2) > 0.3;
const obstaculo = (x, z) => { const i = Math.floor((x - OBST.x0) / 2), j = Math.floor((z - OBST.z0) / 2); return i >= 0 && j >= 0 && i < OBST.w && j < OBST.h && OBST.d[(j * OBST.w + i) * 4] > 60; };

// ---------- altura do chão desenhado (a malha, não a conta): nada flutua nem afunda ----------
const MALHA = {}; let _vf = null, _rf = null;
function alturaMalha(x, z) {
  if (!_vf) { _vf = FATIAS.map(q => VX(q)); _rf = FATIAS.map(q => RX(q)); } let a = 0, b = FATIAS.length - 1; while (b - a > 1) { const m = (a + b) >> 1; FATIAS[m] >= z ? a = m : b = m; }
  const f = lim((FATIAS[a] - z) / (FATIAS[a] - FATIAS[b]), 0, 1), va = _vf[a], vb = _vf[b], rx = mix(_rf[a], _rf[b], f), s = x >= rx ? 1 : -1, M = MALHA[s], u = s * (x - mix(va, vb, f)), I = k => mix(M[k][a], M[k][b], f), ur = I('ur'), pU = I('pU'), tU = I('tU');
  const Y = l => { l = lim(l, 0, LINHAS - 1.001); const i = l | 0, g = l - i, y = (c, q) => M.y[c * LINHAS + q]; return mix(mix(y(a, i), y(a, i + 1), g), mix(y(b, i), y(b, i + 1), g), f); };
  if (u < pU) return Y(L_PRADO * (Math.sqrt(0.25 + 2 * lim((u - ur) / (pU - ur), 0, 1)) - 0.5)); if (u < tU) return Y(L_PRADO + L_PAREDE);
  const alvo = (u - tU) / 1650; if (alvo >= 1) return Y(LINHAS - 1); let p = (alvo / 0.88) ** (1 / 1.8); for (let k = 0; k < 5; k++) { const e = p ** 0.8; p = Math.max(p - (0.12 * p + 0.88 * p * e - alvo) / (0.12 + 1.584 * e), 0); } return Y(L_PRADO + L_PAREDE + p * L_ALTO);
}
function pisoGente(x, z) {   // o chão de quem anda: conta as pontes
  let y = alturaMalha(x, z); for (const p of PONTES) { const dx = p.b.x - p.a.x, dz = p.b.z - p.a.z, l2 = dx * dx + dz * dz, t = ((x - p.a.x) * dx + (z - p.a.z) * dz) / l2; if (t < 0 || t > 1) continue; if (Math.abs((x - p.a.x) * dz - (z - p.a.z) * dx) / Math.sqrt(l2) < p.w / 2 + 0.6) y = Math.max(y, p.y(t)); } return y;
}
function prepararPontes() { for (const p of PONTES) { p.ya = alturaMalha(p.a.x, p.a.z) + 0.25; p.yb = alturaMalha(p.b.x, p.b.z) + 0.25; const L = Math.hypot(p.b.x - p.a.x, p.b.z - p.a.z), alto = NIVEL(p.a.z) - 1.1 + (p.coberta ? 1.9 : 1.6); p.comp = L; p.arco = Math.max(p.coberta ? 0.35 : L * 0.03, alto - (p.ya + p.yb) / 2); p.y = t => mix(p.ya, p.yb, t) + p.arco * 4 * t * (1 - t); } }

// ---------- obstáculos altos: o parapente passa por cima, macio ----------
const ALTOS = [];
function sobreObstaculos(x, z, y, h) {   // h = chão ali; devolve o "chão" que o voo deve respeitar
  if (Math.abs(x - VX(z)) > 260) return h; for (const o of ALTOS) { const d = Math.hypot(x - o.x, z - o.z); if (d < o.r + o.m) h = Math.max(h, o.y + (o.h) * (1 - suave(o.r, o.r + o.m, d)) + (h - o.y) * suave(o.r, o.r + o.m, d)); } return h;
}
