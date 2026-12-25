// Medidas do lugar (metros), sem desenho. s = posição ao longo da orla (+ = sul), z = distância da linha d'água (+ = cidade, - = mar).
// O trecho jogável é reto (s = x); depois de s = 200 a orla faz a curva da enseada, em direção ao mar.
export const Z = { calcada: 70, ciclo: 82.5, borda: 86, p1: 86.5, passeio: 97.5, predios: 103 };          // calçadão, ciclovia, meio-fio, pista (mão única, duas faixas e vagas), calçada dos prédios
export const FAIXAS = [88.9, 92.8], VAGA = 96.3, CICLO = 84.25;          // meio de cada faixa, das vagas e da ciclovia
export const ALT = { calcada: 2.5, rua: 2.36 };
export const LIM = { s0: -186, s1: 188, z0: -9, z1: 102.3, ponte: -228, zPonte: 70.7 };          // pela avenida dá para ir até o fim da ponte
export const CADEIRA = { x: -112, z: 13.2, a: .74 };   // a = para onde a cadeira olha (à esquerda do mar aberto: roda-gigante, molhe e navio)
export const RODA = { x: -256, z: -20 };
export const GEMEAS = { s: 1750, z: 135, alt: 380 };        // as duas torres iguais do canto sul (maiores que as de verdade, para dominar de longe como na foto)
export const SENNA = { s: 1010, z: 178, alt: 600 };           // Senna Tower: antes das gêmeas para quem olha da cadeira, e bem mais alta
// prédios das fotos que se repetem pela orla (desenhados uma vez e copiados): par = o clássico e o de vidro, esguios, lado a lado; fg = branco com vidro verde-água
export const REPETE = [['fg', -178, 170], ['par', -88, 172], ['fg', -28, 172], ['fg', 148, 160], ['par', 320, 124], ['fg', 440, 122], ['par', 500, 124], ['fg', 640, 122], ['par', 720, 124], ['fg', 830, 122], ['par', 935, 124], ['fg', 1130, 122], ['par', 1260, 124], ['fg', 1390, 122], ['par', 1560, 124]].map(([t, s, z], i) => ({ t, s, z, larg: t === 'par' ? 46 : 34, k: [1, .92, 1.08][i % 3] }));
export const TORRES = { boreal: { s: 214, z: 116, alt: 225, larg: 50 }, neo: { s: 267, z: 116, alt: 172, larg: 48 }, one: { s: 385, z: 118, alt: 290, larg: 60 }, inf: { s: 560, z: 118, alt: 262, larg: 56 } };          // torres das fotos (cena/torres.js); larg = terreno reservado
export const FIM = 1850;                              // a praia e a cidade acabam aqui, logo depois das torres gêmeas: daí em diante é morro
export const ILHA = { x: 440, z: -430, rx: 78, rz: 46 };        // ilha no meio da enseada (e não na frente do navio)
export const RUAS = [-62, 62];                       // ruas transversais
export const SOL = new THREE.Vector3(.34, .62, -.70).normalize();
export const NEVOA = { cor: new THREE.Color(.62, .76, .88), dens: .00016 };

let _s = 77; export const semente = n => { _s = n; };
export const ale = (a = 1, b) => { _s = (_s * 1664525 + 1013904223) >>> 0; const r = _s / 4294967296; return b === undefined ? r * a : a + r * (b - a); };
export const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const sua = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mis = (a, b, t) => a + (b - a) * t;

const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// ruído suave; com p > 0 ele se repete a cada p (para texturas sem emenda)
export function ruido(x, y, p = 0) {
  let xi = Math.floor(x), yi = Math.floor(y); const u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  let x1 = xi + 1, y1 = yi + 1; if (p) { xi = (xi % p + p) % p; yi = (yi % p + p) % p; x1 = (x1 % p + p) % p; y1 = (y1 % p + p) % p; }
  return mis(mis(h2(xi, yi), h2(x1, yi), a), mis(h2(xi, y1), h2(x1, y1), a), b);
}
export function fbm(x, y, o = 4, p = 0) { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * ruido(x, y, p); t += a; a *= .5; x *= 2; y *= 2; p *= 2; } return s / t; }

// perfil da areia: sobe suave do mar até o calçadão
export const perfilAreia = z => z <= 0 ? Math.max(-7, z * .052) : 2.3 * (1 - Math.pow(1 - Math.min(z, 70) / 70, 1.6));
export function altAreia(s, z) {
  const seca = sua(9, 20, z) * (1 - sua(66, 70, z));
  return perfilAreia(z) + seca * ((fbm(s * .16, z * .16, 3) - .5) * .32 + (ruido(s * .9, z * .9) - .5) * .06);
}
// guia rebaixada da calçada dos prédios: 1 = no nível da calçada, 0 = no nível da rua
export const RAMPAS = [-118, -62, -4, 30, 62, 114, 160], RAMPA = 1.25;          // onde há faixa de pedestre, e até onde a rampa entra na calçada
export const rebaixo = s => { let k = 1; for (const q of RAMPAS) k = Math.min(k, sua(1.5, 2.4, Math.abs(s - q))); return k; };
export function altura(s, z) {
  if (z >= Z.passeio && z < Z.passeio + RAMPA) { const k = rebaixo(s); if (k < 1) return ALT.calcada - (ALT.calcada - ALT.rua - .015) * (1 - k) * (1 - (z - Z.passeio) / RAMPA); }
  if (z < Z.calcada) return altAreia(s, z);
  if (z < Z.p1 || z >= Z.passeio) return ALT.calcada;
  return ALT.rua;
}

// curva da orla
const PASSO = 10, INI = 200, tab = [[INI, 0, 0]];
for (let i = 1; i < 460; i++) { const [x, z, t] = tab[i - 1], s = INI + i * PASSO, k = .00052 * sua(200, 800, s) * (1 - sua(3300, 3900, s)); tab.push([x + Math.cos(t) * PASSO, z - Math.sin(t) * PASSO, t + k * PASSO]); }
export function orla(s, z) {
  if (s <= INI) return [s, z, 0];
  const f = Math.min((s - INI) / PASSO, tab.length - 1.001), i = f | 0, r = f - i, A = tab[i], B = tab[i + 1], t = mis(A[2], B[2], r);
  return [mis(A[0], B[0], r) + Math.sin(t) * z, mis(A[1], B[1], r) + Math.cos(t) * z, t];
}
// caminho de volta: do mapa (x, z) para a posição na orla [s, z, ângulo]. s0 = palpite (a posição do quadro anterior)
export function daOrla(x, z, s0 = x) {
  let s = s0 < INI && x < INI ? x : Math.max(INI, s0), A = orla(s, 0), d = z;
  for (let i = 0; i < 4 && (s > INI || x > INI); i++) { const c = Math.cos(A[2]), n = Math.sin(A[2]), a = x - A[0], b = z - A[1]; d = a * n + b * c; const k = (orla(s + 10, 0)[2] - A[2]) / 10; s = Math.min(3800, s + (a * c - b * n) / Math.max(.2, 1 + k * d)); A = orla(s, 0); }
  if (s <= INI) return [x, z, 0]; return [s, (x - A[0]) * Math.sin(A[2]) + (z - A[1]) * Math.cos(A[2]), A[2]];
}
// posições em s: apertadas perto do jogador, largas ao longe
export function cortes(s0, s1, perto, passo, longe = 40) { const L = []; let s = s0; while (s < s1) { L.push(s); const d = Math.max(0, Math.abs(s) - perto); s += Math.min(longe, passo + d * .05); } L.push(s1); return L; }
