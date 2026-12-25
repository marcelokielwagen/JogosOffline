/* =====================================================================
   VALE — um vale glacial suíço em "U": prado no fundo, paredões verticais
   de calcário dos dois lados, terraços de floresta em cima deles, serras
   e, no fim do vale, o maciço nevado.
   O relevo não é um "pano" visto de cima: cada fatia do vale é uma linha
   que corre pelo prado, SOBE o paredão de pé e segue pelo alto. Assim a
   pedra vertical tem tantos pontos quanto o chão.
   u = distância ao meio do vale; lado +1 = direita de quem olha o maciço.
   ===================================================================== */
const VALE = { zIni: -3900, zFim: 3500, voaIni: -1850, voaFim: 1450, zQueda: -430 };
const ultimo = f => { let a = NaN, b = 0; return z => z === a ? b : (b = f(z), a = z, b); };   // guarda a última conta: quase sempre pedem o mesmo z de novo
const VX = ultimo(z => 70 * Math.sin(z / 640 + 0.6) - (z < -1500 ? (z + 1500) ** 2 * 0.00011 : 0) + (z > 1300 ? (z - 1300) ** 2 * 0.00016 : 0));   // meio do vale: faz curva nas pontas
const RX = ultimo(z => VX(z) + 78 * Math.sin(z / 285 + 1.1) + 26 * Math.sin(z / 118 + 0.4) - 20);                                                   // rio
const NIVEL = z => 34 - z * 0.0165;      // o fundo do vale desce na direção da saída
const LARG_RIO = z => 8.8 + 2.6 * Math.sin(z / 170) + 1.6 * Math.sin(z / 61) + 1.5 * Math.sin(z / 23 + 1);

// rampa de decolagem: campo limpo no alto do paredão esquerdo, descendo até a borda
const RAMPA = { z: 1010, yaw: -0.4, topo: 338, comp: 74, x: 0, zE: 1010 }; RAMPA.dx = -Math.sin(RAMPA.yaw); RAMPA.dz = -Math.cos(RAMPA.yaw);
const descidaRampa = a => 0.25 * a - 0.21 * 5 * Math.log(1 + Math.exp((a - 54) / 5));   // altura acima da borda, a metros dela: ladeira e, atrás, um plano
function naRampa(x, z) { const X = x - RAMPA.x, Z = z - RAMPA.zE; return { a: -(X * RAMPA.dx + Z * RAMPA.dz), b: X * RAMPA.dz - Z * RAMPA.dx }; }   // a = metros até a borda; b = desvio para o lado
const _pf = {};   // contas que só dependem do z, guardadas por lado
function perfil(s, z) {
  const c = _pf[s]; if (c && c.z === z) return c;
  const k = s > 0 ? 0 : 500, p = { z, s };
  p.meia = (s > 0 ? 262 : 300) + 46 * perlin(z / 520 + k, 3.3) + (Math.abs(z) > 1900 ? Math.min((Math.abs(z) - 1900) * 0.05, 60) : 0);
  if (s < 0) p.meia -= 58 * (1 - suave(30, 170, Math.abs(z - RAMPA.z - 30)));   // a rampa fica num esporão: dali se vê o vale inteiro
  p.talus = (s > 0 ? 58 : 92) + 34 * perlin(z / 300 + k, 8.1); p.larg = s > 0 ? 120 : 150;
  const dzq = Math.abs(z - VALE.zQueda), queda = s > 0 ? Math.exp(-((dzq / 60) ** 2)) : 0; p.queda = queda; p.nicho = s > 0 ? 1 - suave(26, 74, dzq) : 0;
  p.talus = mix(p.talus, 27, queda);
  p.alt = (s > 0 ? 318 : 236) + 62 * perlin(z / 430 + k, 1.7) + 16 * perlin(z / 95 + k, 5.2) - queda * 14 - (s > 0 ? 5 * Math.exp(-((dzq / 7) ** 2)) : 0);
  p.piso = NIVEL(z); p.pe = p.piso + p.talus; p.rampa = s < 0 ? 1 - suave(66, 112, Math.abs(z - RAMPA.z - 46)) : 0; if (s < 0 && z > 480 && z < 1010) p.alt = mix(p.alt, RAMPA.topo - 52 - p.pe, suave(480, 700, z)); if (p.rampa) p.alt = mix(p.alt, RAMPA.topo + descidaRampa(Math.max((z - RAMPA.z) * -RAMPA.dz, 0)) - p.pe, p.rampa);   p.topo = p.pe + p.alt;
  p.contra = 54 * Math.min(Math.abs(perlin(z / 235 + k, 0.4)) * 2.3, 1) * (1 - queda * 0.8) * (s > 0 ? 1 - 0.8 * Math.exp(-(((z - VALE.zQueda - 110) / 190) ** 2)) : 1 - p.rampa);      // grandes contrafortes arredondados com gargantas entre eles
  p.deg = [0.27, 0.55, 0.8].map((h, i) => [p.alt * h + 16 * perlin(z / 160 + k, 20 + i), lim(4 + 26 * perlin(z / 210 + k, 40 + i * 3), 0.5, 22) * (1 - queda * 0.7)]);
  p.pU = parede(p, 0); p.tU = parede(p, p.alt);
  return _pf[s] = p;
}
// a que distância do meio do vale está a pedra, na altura v acima do pé do paredão
function parede(p, v) {
  const z = p.z, k = p.s > 0 ? 0 : 77, inteiro = p.contra * (1 - 0.35 * suave(0, p.alt, v));
  let u = p.meia - inteiro + v * 0.075 + p.queda * 30 * suave(0, p.alt * 0.9, p.alt - v * 0.2);
  const cr = 1 - 0.75 * (p.rampa || 0) * suave(p.alt * 0.5, p.alt, v), u0 = u; u -= 19 * Math.min(Math.abs(perlin(z / 78 + k, v / 330)) * 2.2, 1) + 8 * Math.abs(perlin(z / 31 + k, v / 95 + 9)) + 5 * perlin(z / 19 + k, v / 34) + 2.2 * perlin(z / 8 + k, v / 11); u = u0 + (u - u0) * cr;
  for (const [h, a] of p.deg) u += a * suave(h - 5, h + 5, v);
  u += 9 * suave(p.alt - 16, p.alt, v);   // borda de cima arredondada
  if (p.nicho) u = mix(u, p.meia + 36 - 11 * suave(p.alt * 0.35, p.alt, v) + 5 * perlin(z / 26, v / 60) + 2 * perlin(z / 9, v / 16), p.nicho);   // atrás da cachoeira: parede a prumo, com o topo avançado
  return u;
}
function fundo(p, u) { const x = VX(p.z) + p.s * u; return moldar(x, p.z, fundo0(p, u)); }
function fundo0(p, u) {   // prado, barranco do rio e a rampa de terra e pedra que encosta no paredão
  const z = p.z, ur = p.s * (RX(z) - VX(z)), d = Math.abs(u - ur), w = LARG_RIO(z), x = VX(z) + p.s * u;
  const longe = suave(w + 6, w + 90, d); let y = p.piso + 0.5 + longe * smax(6 + 10 * perlin(x / 150, z / 170) + 4 * perlin(x / 62, z / 58 + 5) + 1.2 * perlin(x / 21, z / 23), 3.2, 4);
  if (p.s > 0) y += (1 - suave(150, 60, Math.abs(z - VALE.zQueda))) * 26 * longe * suave(0.05, 0.45, perlin(x / 210 + 3.1, z / 260 + 1.7)) ;   // morrotes do lado direito
  y -= 3.6 * (1 - suave(w - 1, w + 7, d));
  const t = lim((u - (p.pU - p.larg)) / p.larg, 0, 1), tt = t * t * (0.55 + 0.45 * t); y = mix(y, p.pe, tt) + (1 - Math.abs(2 * t - 1)) * 5 * perlin(x / 34, z / 34) * (t > 0 ? 1 : 0);
  if (p.s > 0 && Math.abs(z - VALE.zQueda) < 110) {   // poço e riacho que leva a água da cachoeira até o rio, e o poço
    const r = Math.hypot(u - QUEDA.u, z - QUEDA.z) + 2.5 * perlin(x / 13, z / 13); if (r < 46) y = mix(QUEDA.y - 3.2 + 4.4 * suave(9, 25, r) + 1.2 * perlin(x / 5, z / 5) * suave(17, 24, r), y, suave(24, 44, r));
    const R = riacho(u); if (R.k < 1.12) { const dz = Math.abs(z - R.z), alvo = R.y - 1.5 * (1 - suave(1.5, 6, dz)) + suave(4, 14, dz) * 1.8 + 0.8 * perlin(x / 6, z / 6) * suave(3, 7, dz); const n = mix(alvo, y, suave(6, 30, dz)), w = LARG_RIO(z); y = mix(Math.min(y, n), n, suave(w + 3, w + 16, u - QUEDA.uRio)); }
  }
  return y;
}
function alto(p, u) {   // terraço, floresta e serra acima do paredão
  const z = p.z, e = u - p.tU, x = VX(z) + p.s * u, k = p.s > 0 ? 0 : 31, ini = (p.s > 0 ? 190 : 90) + 110 * perlin(z / 380 + k, 12.5);
  let y = p.topo + e * (p.s > 0 ? 0.15 : 0.24) + suave(0, 60, e) * (9 * perlin(x / 120, z / 120) + 3 * perlin(x / 40, z / 40));
  const q = e - ini; if (q > 0) {
    const tx = x / 760 + 0.35 * perlin(x / 900 + 4, z / 900), tz = z / 760 + 0.35 * perlin(x / 900, z / 900 + 8), c = cristas(tx * 0.8 + k, tz * 0.8, 3);
    y += Math.min(q, 60) * q / 60 * 0.10 + suave(0, 1050, q) * (230 + 560 * c * (0.45 + 0.55 * c)) + suave(0, 200, q) * (26 * perlin(x / 90, z / 90) + 60 * perlin(x / 230, z / 230));
  }
  if (p.rampa && e < 150) { const R = naRampa(x, z), m = (1 - suave(17, 42, Math.abs(R.b))) * (1 - suave(92, 122, R.a)); if (m > 0) y = mix(y, mix(p.topo, RAMPA.topo + descidaRampa(Math.max(R.a, 0)), suave(0, 9, e)), m); }
  if (p.s > 0 && Math.abs(z - VALE.zQueda) < 60 && e < 420) { const dz = z - zAlto(e); y -= 5.5 * Math.exp(-((dz / 7) ** 2)) * suave(420, 300, e) * suave(0, 24, e); }   // leito do riacho de cima
  return y;
}
const zAlto = e => VALE.zQueda + 15 * Math.sin(e / 48) * suave(0, 70, e);
function altura(x, z) { const s = x >= RX(z) ? 1 : -1, p = perfil(s, z), u = s * (x - VX(z)); return u < p.pU ? fundo(p, u) : u < p.tU ? mix(p.pe, p.topo, (u - p.pU) / Math.max(p.tU - p.pU, 1)) : alto(p, u); }
// chão para quem voa na altura y: abaixo da borda, o paredão não conta como chão (quem segura é a folgaParede)
function piso(x, z, y = 1e9) {
  const s = x >= RX(z) ? 1 : -1, p = perfil(s, z), u = s * (x - VX(z)); if (u < p.pU) return Math.max(fundo(p, u), p.piso - 1.1);
  return y < p.topo - 6 ? Math.min(p.pe, y - 30) : u < p.tU ? (u > p.tU - 2 || y > 1e8 ? p.topo : p.pe) : alto(p, u);
}
function folgaParede(x, y, z) {   // metros até a pedra (na horizontal); lado
  const s = x >= VX(z) ? 1 : -1, p = perfil(s, z), v = y - p.pe; if (v < -40 || v > p.alt + 2.6) return { d: 1e3, s }; if (v < 0) return { d: parede(p, 0) - s * (x - VX(z)) - v, s };   // abaixo do pé: já sente a pedra chegando
  const u = s * (x - VX(z)); if (v > p.alt - 6 && u >= p.tU && y >= alto(p, u) - 1) return { d: 1e3, s };   // já está em cima do terraço
  return { d: parede(p, Math.min(v, p.alt)) - u + 5 * suave(p.alt - 6, p.alt + 2.6, v), s };
}

// a cachoeira: borda de cima, poço embaixo (u, y, z) e o caminho do riacho até o rio
const QUEDA = (() => { const z = VALE.zQueda, p = perfil(1, z), u = p.tU - 15; return { z, u, x: VX(z) + u, y: p.piso + 17, uTopo: p.tU, xTopo: VX(z) + p.tU, yTopo: p.topo, uRio: RX(z) - VX(z), nivel: p.piso - 1.1 }; })();
function riacho(u) { const k = (u - QUEDA.uRio) / (QUEDA.u - 17 - QUEDA.uRio), q = lim(k, 0, 1); return { k: k < 0 ? 9 : k, z: QUEDA.z + 26 * Math.sin(q * 5.2) * (1 - q) * suave(0, 0.25, q) + 16 * (1 - q), y: QUEDA.nivel + (QUEDA.y - 0.5 - QUEDA.nivel) * (0.35 * q + 0.65 * q * q) }; }

{ const p = perfil(-1, RAMPA.z); RAMPA.x = VX(RAMPA.z) - p.tU; RAMPA.zE = RAMPA.z; RAMPA.x0 = RAMPA.x - RAMPA.dx * RAMPA.comp; RAMPA.z0 = RAMPA.zE - RAMPA.dz * RAMPA.comp; }

// ---------- malha ----------
const FATIAS = [];   // z de cada fatia
const L_PRADO = ehToque ? 40 : 56, L_PAREDE = ehToque ? 38 : 60, L_ALTO = ehToque ? 42 : 60, LINHAS = L_PRADO + L_PAREDE + L_ALTO + 1;
{
  const passo = ehToque ? 9 : 5.6; let z = VALE.voaFim + 60; const frente = [];
  for (let q = z, d = passo; q < VALE.zFim; d = Math.min(d * 1.05, 45)) { q += d; frente.push(q); } FATIAS.push(...frente.reverse());
  for (; z > VALE.voaIni - 200; z -= Math.abs(z - VALE.zQueda) < 62 || Math.abs(z - RAMPA.z - 30) < 62 ? Math.min(passo, 3) : passo) FATIAS.push(z);   // fatias mais finas na cachoeira
  for (let d = passo; z > VALE.zIni; d = Math.min(d * 1.04, 40)) { FATIAS.push(z); z -= d; }
}
const GR = { cel: 12, x0: -1980, z0: -3960, nx: 331, nz: 641, h: null };   // grade para as contas de sombra
function alturaGrade(x, z) {
  const i = (x - GR.x0) / GR.cel, j = (z - GR.z0) / GR.cel; if (i < 0 || j < 0 || i >= GR.nx - 1 || j >= GR.nz - 1) return -1e3;
  const a = i | 0, b = j | 0, f = i - a, g = j - b, c = b * GR.nx + a, h = GR.h; return (h[c] * (1 - f) + h[c + 1] * f) * (1 - g) + (h[c + GR.nx] * (1 - f) + h[c + GR.nx + 1] * f) * g;
}
const _az = Array.from({ length: 8 }, (_, k) => [Math.cos(k * TAU / 8 + 0.2), Math.sin(k * TAU / 8 + 0.2)]);
function luzEm(x, y, z, sol) {   // [sol 0..1 com penumbra, céu aberto 0..1]
  let v = 1; const lh = Math.hypot(sol.x, sol.z), dx = sol.x / lh, dz = sol.z / lh, inc = sol.y / lh;
  for (let d = 14; d < 1500; d *= 1.17) { const f = (y + inc * d - alturaGrade(x + dx * d, z + dz * d)) / (d * 0.035 + 5); if (f < v) { v = f; if (v < -1) break; } }
  let c = 0; for (const [ax, az] of _az) { let m = 0; for (let d = 16; d < 760; d *= 1.8) { const t = (alturaGrade(x + ax * d, z + az * d) - y) / d; if (t > m) m = t; } c += 1 - m / Math.sqrt(1 + m * m); }
  return [suave(-1, 1, v), c / 8];
}
// densidade de mata (0..1) — usada para plantar e para escurecer o chão embaixo das copas
function mataEm(p, u, y, ny) {
  const x = VX(p.z) + p.s * u, z = p.z; if (u < p.pU && semArvore(x, z)) return 0; const n = perlin(x / 130 + 9, z / 130) + 0.5 * perlin(x / 47, z / 47 + 4);
  if (p.s > 0 && Math.abs(z - VALE.zQueda) < 110) { if (u < p.pU ? Math.hypot(u - QUEDA.u, z - QUEDA.z) < 44 || (u > QUEDA.uRio && u < QUEDA.u && Math.abs(z - riacho(u).z) < 13) : Math.abs(z - zAlto(u - p.tU)) < 11) return 0; }
  if (u < p.pU) {
    const t = (u - (p.pU - p.larg * 1.25)) / p.larg, ladeira = suave(0.32, 0.85, t + n * 0.75) * (p.s > 0 ? 0.72 : 1), solta = suave(0.72, 0.95, n) * 0.6, r = Math.abs(u - p.s * (RX(z) - VX(z)));
    return Math.max(ladeira, solta, suave(0.1, 0.5, n) * suave(34, 20, r) * 0.45) * suave(LARG_RIO(z) + 5, LARG_RIO(z) + 9, r) * (1 - 0.9 * p.queda * suave(0.2, 0.6, t));
  }
  const e = u - p.tU; if (e < 4) return 0; if (p.rampa) { const R = naRampa(x, z); if (Math.abs(R.b) < 19 && R.a < 104 || R.b > 0 && R.b < 95 && R.a < 62 - R.b * 0.15 || R.b < 0 && R.b > -34 && R.a < 30) return 0; }
  return Math.max(suave(-0.35, 0.25, n + (p.s < 0 ? 0.3 : 0.05)), suave(40, 8, e) * 0.7) * suave(840, 690, y + n * 70) * suave(0.5, 0.66, ny);
}

function seixoEm(p, u) {   // negativo = cascalho (leito dos riachos e volta do poço)
  if (p.s < 0 || Math.abs(p.z - VALE.zQueda) > 110) return 0; if (u > p.tU) return -suave(8, 4, Math.abs(p.z - zAlto(u - p.tU))) * suave(400, 300, u - p.tU);
  const R = riacho(u); return -Math.max(suave(48, 27, Math.hypot(u - QUEDA.u, p.z - QUEDA.z)), R.k < 1.1 ? suave(11, 5, Math.abs(p.z - R.z)) : 0);
}
function malhaVale(raiz, sol, mat) {
  const nc = FATIAS.length, nl = LINHAS;
  GR.h = new Float32Array(GR.nx * GR.nz); for (let j = 0; j < GR.nz; j++) for (let i = 0; i < GR.nx; i++) GR.h[j * GR.nx + i] = altura(GR.x0 + i * GR.cel, GR.z0 + j * GR.cel);
  for (const s of [-1, 1]) {
    const P = new Float32Array(nc * nl * 3), N = new Float32Array(nc * nl * 3), A = new Float32Array(nc * nl * 4), U_ = new Float32Array(nc * nl);
    for (let c = 0; c < nc; c++) {
      const z = FATIAS[c], p = perfil(s, z), ur = s * (RX(z) - VX(z)), vx = VX(z);
      for (let l = 0; l < nl; l++) {
        let u, y; if (l <= L_PRADO) { const t = l / L_PRADO; u = ur + (p.pU - ur) * (0.5 * t + 0.5 * t * t); y = l === L_PRADO ? p.pe : fundo(p, u); }
        else if (l <= L_PRADO + L_PAREDE) { const v = (l - L_PRADO) / L_PAREDE * p.alt; u = parede(p, v); y = p.pe + v; }
        else { const t = (l - L_PRADO - L_PAREDE) / L_ALTO; u = p.tU + 1650 * (0.12 * t + 0.88 * t ** 1.8); y = alto(p, u); }
        const o = (c * nl + l) * 3; P[o] = vx + s * u; P[o + 1] = y; P[o + 2] = z; U_[c * nl + l] = u;
      }
    }
    { const M = MALHA[s] = { y: new Float32Array(nc * nl), ur: [], pU: [], tU: [] }; for (let i = 0; i < nc * nl; i++) M.y[i] = P[i * 3 + 1]; for (const z of FATIAS) { const p = perfil(s, z); M.ur.push(s * (RX(z) - VX(z))); M.pU.push(p.pU); M.tU.push(p.tU); } }
    for (let c = 0; c < nc; c++) { const p = perfil(s, FATIAS[c]); for (let l = 0; l < nl; l++) {
      const o = (c * nl + l) * 3, a = (Math.max(c - 1, 0) * nl + l) * 3, b = (Math.min(c + 1, nc - 1) * nl + l) * 3, d = (c * nl + Math.max(l - 1, 0)) * 3, e = (c * nl + Math.min(l + 1, nl - 1)) * 3;
      const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[e] - P[d], by = P[e + 1] - P[d + 1], bz = P[e + 2] - P[d + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const q = -s / (Math.hypot(nx, ny, nz) || 1); nx *= q; ny *= q; nz *= q; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz;
      const naP = l > L_PRADO && l < L_PRADO + L_PAREDE, meio = ehToque && c % 2 && c < nc - 1, lz = meio ? [0, 0] : luzEm(P[o] + nx * 13, P[o + 1] + ny * 6 + 1, P[o + 2] + nz * 13, sol), i = (c * nl + l) * 4;
      A[i] = naP ? 1 : 0; A[i + 1] = lz[0]; A[i + 2] = lz[1]; A[i + 3] = naP ? 0 : seixoEm(p, U_[c * nl + l]) || mataEm(p, U_[c * nl + l], P[o + 1], ny);
    } }
    if (ehToque) for (let c = 1; c < nc - 1; c += 2) for (let l = 0; l < nl; l++) for (const k of [1, 2]) { const i = (c * nl + l) * 4 + k; A[i] = (A[i - nl * 4] + A[i + nl * 4]) / 2; }   // celular: a luz das fatias do meio é a média das vizinhas
    const POR = 48; for (let c0 = 0; c0 < nc - 1; c0 += POR) {   // pedaços ao longo do vale: só desenha o que a câmera vê
      const c1 = Math.min(c0 + POR, nc - 1), n = c1 - c0 + 1, I = new Uint32Array((n - 1) * (nl - 1) * 6); let k = 0;
      for (let c = 0; c < n - 1; c++) for (let l = 0; l < nl - 1; l++) { const a = c * nl + l, b = a + nl; if (s > 0) { I[k++] = a; I[k++] = a + 1; I[k++] = b; I[k++] = b; I[k++] = a + 1; I[k++] = b + 1; } else { I[k++] = a; I[k++] = b; I[k++] = a + 1; I[k++] = b; I[k++] = b + 1; I[k++] = a + 1; } }
      const g = new THREE.BufferGeometry(), f = (X, m) => new THREE.BufferAttribute(X.slice(c0 * nl * m, (c1 + 1) * nl * m), m);
      g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('aVale', f(A, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 5; raiz.add(m);
    }
  }
}
function publicarLuz(sol) {   // luz vista de cima, para árvores, gente e tudo que fica no chão
  const n = GR.nx * GR.nz, d = new Uint8Array(n * 4), P = ehToque ? 2 : 1;
  for (let j = 0; j < GR.nz; j++) for (let i = 0; i < GR.nx; i++) { const c = j * GR.nx + i; d[c * 4] = lim(GR.h[c] / 1600, 0, 1) * 255; if (i % P || j % P) continue; const l = luzEm(GR.x0 + i * GR.cel, GR.h[c] + 6, GR.z0 + j * GR.cel, sol); d[c * 4 + 1] = l[0] * 255; d[c * 4 + 2] = l[1] * 255; }
  if (P > 1) for (let j = 0; j < GR.nz; j++) for (let i = 0; i < GR.nx; i++) if (i % 2 || j % 2) { const c = (j * GR.nx + i) * 4, a = (i % 2) * 4, b = (j % 2) * GR.nx * 4; for (const k of [1, 2]) d[c + k] = (d[c + k - a - b] + d[c + k + a - b] + d[c + k - a + b] + d[c + k + a + b]) / 4; }   // nx e nz são ímpares: as bordas sempre têm vizinho
  const t = new THREE.DataTexture(d, GR.nx, GR.nz, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  U.uLuz.value = t; U.uLuzO.value.set(GR.x0 - GR.cel / 2, GR.z0 - GR.cel / 2); U.uLuzT.value.set(GR.nx * GR.cel, GR.nz * GR.cel);
}

// ---------- maciços nevados ao longe: relevo próprio, com erosão ----------
function macico(raiz, mat, sol, { x, z, larg, fundo: prof, alt, base, sem, perto }) {
  const cel = ehToque ? 38 : 27, n = Math.round(larg / cel), h = new Float32Array(n * n), F = new Float32Array(n * n).fill(0.55); semear(sem);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = i / (n - 1) * 2 - 1, b = j / (n - 1) * 2 - 1, X = a * larg / 2, Z = b * larg / 2, wx = 0.45 * perlin(X / 1700 + sem, Z / 1700) + 0.10 * perlin(X / 420, Z / 420 + sem), wz = 0.45 * perlin(X / 1700, Z / 1700 + sem) + 0.10 * perlin(X / 420 + sem, Z / 420);
    const c = cristas(X / 2300 + wx + sem, Z / 2300 + wz, 7), dc = Math.hypot(a * (a > 0 ? 0.92 : 1.35) + 0.05, b * 1.5), cume = Math.max(0, 1 - dc * 1.35) ** 1.25, ombro = Math.exp(-((a * 0.95) ** 2) - ((b * 1.8) ** 2));
    h[j * n + i] = base + (alt * (0.36 * cume + 0.56 * ombro * (0.12 + 1.15 * c)) + 150 * ombro * fbm(X / 420, Z / 420, 5)) * suave(1, 0.75, Math.abs(a)) * suave(1, 0.7, Math.abs(b)) - 60 * suave(0.7, 1, Math.max(Math.abs(a), Math.abs(b)));
  }
  erodir(h, n, cel, F, ehToque ? 9000 : 22000);
  const P = new Float32Array(n * n * 3), A = new Float32Array(n * n * 4), I = new Uint32Array((n - 1) * (n - 1) * 6); let k = 0; const H = (i, j) => h[lim(j, 0, n - 1) * n + lim(i, 0, n - 1)];
  const lh = Math.hypot(sol.x, sol.z), sx = sol.x / lh, sz = sol.z / lh, inc = sol.y / lh;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = j * n + i; P[c * 3] = x + (i / (n - 1) - 0.5) * larg; P[c * 3 + 1] = h[c]; P[c * 3 + 2] = z + (j / (n - 1) - 0.5) * larg;
    let v = 1, av = 0; for (let d = 1.5; d < 40; d *= 1.3) v = Math.min(v, (h[c] + inc * d * cel - H(Math.round(i + sx * d), Math.round(j + sz * d))) / (d * 1.4 + 12)); for (const [ax, az] of _az) av += H(Math.round(i + ax * 5), Math.round(j + az * 5));
    A[c * 4 + 1] = suave(-1, 1, v); A[c * 4 + 2] = lim(0.72 + (h[c] - av / 8) / 260, 0.35, 1);
    if (i < n - 1 && j < n - 1) { I[k++] = c; I[k++] = c + n; I[k++] = c + 1; I[k++] = c + 1; I[k++] = c + n; I[k++] = c + n + 1; }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aVale', new THREE.BufferAttribute(A, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.renderOrder = 6; raiz.add(m); return m;
}

// ---------- onde dá para pousar: prado plano, longe da água e das árvores ----------
const ARV = {};
function pousavel(x, z) {
  const s = x >= RX(z) ? 1 : -1, p = perfil(s, z), u = s * (x - VX(z)); if (u > p.pU - p.larg * 0.75 || Math.abs(x - RX(z)) < LARG_RIO(z) + 11 || z > VALE.voaFim || z < VALE.voaIni || obstaculo(x, z)) return false;
  if (s > 0 && Math.abs(z - VALE.zQueda) < 110 && (Math.abs(z - riacho(u).z) < 18 || Math.hypot(u - QUEDA.u, z - QUEDA.z) < 60)) return false;
  const i = Math.floor(x / 20), j = Math.floor(z / 20); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const t of ARV[(i + a) + ',' + (j + b)] || []) if (Math.hypot(t[0] - x, t[1] - z) < 9) return false;
  const h = fundo(p, u); return Math.abs(altura(x + 5, z) - h) < 1.5 && Math.abs(altura(x, z + 5) - h) < 1.5;
}

// ---------- floresta ----------
function plantarVale(raiz) {
  semear(4242); const N = ehToque ? 15000 : 34000, blocos = {}, verdes = ['#4c6b3a', '#56763f', '#40603a', '#5f7d42'], claras = ['#5f7d38', '#6d8a3e', '#557536', '#7f8a3a'];
  let feitas = 0; for (let t = 0; t < N * 9 && feitas < N; t++) {
    const s = rnd() < 0.5 ? -1 : 1, z = entre(-2900, 2400), p = perfil(s, z), fora = rnd() < 0.62, u = fora ? p.tU + 5 + 900 * rnd() ** 1.5 : entre(s * (RX(z) - VX(z)), p.pU - 3);
    const y = fora ? alto(p, u) : fundo(p, u), y2 = fora ? alto(p, u + 5) : fundo(p, Math.min(u + 5, p.pU)), ny = 1 / Math.hypot(1, (y2 - y) / 5), m = mataEm(p, u, y, ny); if (rnd() > m * 1.15) continue;
    const x = VX(z) + s * u, beira = Math.abs(x - RX(z)), folhosa = !fora && rnd() < (beira < 60 ? 0.85 : u > p.pU - p.larg * 0.9 ? 0.22 : 0.62), h = folhosa ? entre(8, 17) : entre(13, 29) * (y > 620 ? 0.72 : 1);
    const L = blocos[Math.floor((z + 3000) / 420)] ||= []; if (!fora) (ARV[Math.floor(x / 20) + ',' + Math.floor(z / 20)] ||= []).push([x, z]); L.push([x, y - 0.4, z, h, folhosa ? ESPECIE.folhosa : rnd() < 0.86 ? ESPECIE.abeto : ESPECIE.pinheiro, sorteiaDe(folhosa ? claras : verdes)]); feitas++;
  }
  // pinheiros agarrados nas prateleiras do paredão
  for (let k = 0; k < (ehToque ? 900 : 2400); k++) { const s = rnd() < 0.5 ? -1 : 1, z = entre(-2300, 1900), p = perfil(s, z), [h, a] = p.deg[Math.floor(rnd() * 3)]; if (a < 7 || p.queda > 0.2) continue; const v = h + entre(1, 6), u = parede(p, v); (blocos[Math.floor((z + 3000) / 420)] ||= []).push([VX(z) + s * (u - 0.5), p.pe + v - 1, z, entre(6, 14), ESPECIE.abeto, sorteiaDe(verdes)]); }
  for (const k in blocos) plantar(raiz, blocos[k], 0.62, true); return feitas;
}
const sorteiaDe = l => l[Math.floor(rnd() * l.length)];
