// Montanha do BMX, só as contas (sem desenho): relevo, duas trilhas, saltos, bermas, árvores, pedras, troncos e portões.
// x = descida (0 na largada), z = lado (positivo é a direita de quem desce), y = altura. A cena desenha a partir de H(x, z).
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const ANTES = 60, DEPOIS = 260;   // metros de terreno antes da largada e depois da chegada
export class Montanha {
  // d: { L, meia (meia largura da trilha), salto: [min, max], troncos }
  constructor(sem, d) {
    this.d = d; this.L = d.L; this.meia = d.meia; const r = this.r = rng(sem * 7919 + 13), N = this.N = ANTES + d.L + DEPOIS + 2; this.g = new Float32Array(65536).map(() => r());
    // ---- desnível: plataforma, rampa de largada, encosta que varia, chegada plana ----
    this.S = new Float32Array(N); this.B = new Float32Array(N); const f1 = r() * 9, f2 = r() * 9;
    for (let i = 0; i < N; i++) { const x = i - ANTES; this.S[i] = x < 2 ? 0 : (.175 + .055 * Math.sin(x * .021 + f1) + .03 * Math.sin(x * .053 + f2) + .13 * (1 - ss(6, 34, x))) * ss(2, 9, x) * (1 - ss(d.L - 45, d.L + 8, x)) + .5 * ss(d.L + 60, d.L + 110, x); }   // depois da chegada o morro cai de novo e abre a vista
    for (let i = 1; i < N; i++) this.B[i] = this.B[i - 1] - (this.S[i - 1] + this.S[i]) / 2; const y0 = this.B[ANTES]; for (let i = 0; i < N; i++) this.B[i] -= y0;
    // ---- trilhas: retas (com saltos) e curvas alternadas ----
    this.Z = [0, 1].map(() => new Float32Array(N)); this.D = [0, 1].map(() => new Float32Array(N)); this.K = [0, 1].map(() => new Float32Array(N)); this.saltos = []; const Z = this.Z[0], retas = []; let x = 0, z = 0, k = 0;
    while (x < d.L - 95) {
      const lr = k ? 58 + r() * 16 : 52; retas.push({ x0: x, x1: x + lr, z, k }); for (let i = 0; i < lr; i++) if (ANTES + (x | 0) + i < N) Z[ANTES + (x | 0) + i] = z; x = (x | 0) + Math.ceil(lr);
      if (x > d.L - 95) break; const lc = 48 + r() * 16 | 0, A = (.62 + r() * .26) * (Math.abs(z) > 14 ? -Math.sign(z) : r() < .5 ? -1 : 1), a = z; for (let i = 0; i <= lc; i++) { const t = i / lc; Z[ANTES + x + i] = a + A * lc * (t / 2 - Math.sin(t * Math.PI * 2) / (4 * Math.PI)); } z = a + A * lc / 2; x += lc; k++;
    }
    for (let i = ANTES + (x | 0); i < N; i++) Z[i] = z;
    // segunda trilha: sai numa reta, serpenteia e volta duas retas adiante
    const O = new Float32Array(N); this.ramos = []; for (let i = 1; i + 2 < retas.length; i += 3) { const a = retas[i].x0 + 4, b = retas[i + 2].x1 - 6, m = retas[i].z, lado = m > 6 ? -1 : m < -6 ? 1 : r() < .5 ? -1 : 1; retas[i].divide = retas[i + 2].divide = true; this.ramos.push([a, b]); for (let q = Math.ceil(a); q < b; q++) { const e = ss(a, a + 46, q) * (1 - ss(b - 46, b, q)); O[ANTES + q] = lado * (e * 17 + 3.4 * Math.sin((q - a) * .085) * ss(a + 46, a + 62, q) * (1 - ss(b - 62, b - 46, q))); } }
    for (let i = 0; i < N; i++) this.Z[1][i] = Z[i] + O[i];
    for (let l = 0; l < 2; l++) { const q = this.Z[l], D = this.D[l], K = this.K[l]; for (let i = 1; i < N - 1; i++) D[i] = (q[i + 1] - q[i - 1]) / 2; const T = new Float32Array(N); for (let i = 2; i < N - 2; i++) T[i] = (D[i + 1] - D[i - 1]) / 2; for (let i = 6; i < N - 6; i++) { let s = 0; for (let j = -5; j <= 5; j++) s += T[i + j]; K[i] = s / 11; } }
    // fundo do vale: média das trilhas, com paredes que sobem dos dois lados
    this.M = new Float32Array(N); this.W = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0, w = 22; for (let j = -40; j <= 40; j += 4) { const q = clamp(i + j, 0, N - 1); s += (Z[q] + this.Z[1][q]) / 2; } this.M[i] = s / 21; for (let j = -24; j <= 24; j += 4) { const q = clamp(i + j, 0, N - 1); w += Math.max(0, Math.max(Math.abs(Z[q] - this.M[i]), Math.abs(this.Z[1][q] - this.M[i])) - 13) / 13; } this.W[i] = w; }
    this.poeSaltos(retas); this.poeCoisas();
  }
  // ---- consulta das tabelas ----
  _i(x) { const v = clamp(x + ANTES, 0, this.N - 2.001); this.i = v | 0; return v - this.i; }
  lin(T, x) { const t = this._i(x), i = this.i; return T[i] + (T[i + 1] - T[i]) * t; }
  base(x) { const t = this._i(x), i = this.i; return this.B[i] - this.S[i] * t - (this.S[i + 1] - this.S[i]) * t * t / 2; }
  tz(l, x) { const t = this._i(x), i = this.i, Z = this.Z[l], D = this.D[l], t2 = t * t, t3 = t2 * t; return Z[i] * (2 * t3 - 3 * t2 + 1) + D[i] * (t3 - 2 * t2 + t) + Z[i + 1] * (3 * t2 - 2 * t3) + D[i + 1] * (t3 - t2); }
  rumo(l, x) { return Math.atan(this.lin(this.D[l], x)); }
  n2(x, z) { const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = this.g, a = (i & 255) + ((j & 255) << 8), b = (i + 1 & 255) + ((j & 255) << 8), c = (i & 255) + ((j + 1 & 255) << 8), e = (i + 1 & 255) + ((j + 1 & 255) << 8); return lerp(lerp(g[a], g[b], u), lerp(g[c], g[e], u), v); }
  // trilha mais perto: { l, d (distância com sinal), w (0 a 1 dentro dela) }
  perto(x, z) { const c = l => (z - this.tz(l, x)) / Math.hypot(1, this.lin(this.D[l], x)), a = c(0), b = c(1), l = Math.abs(b) < Math.abs(a) - .01 ? 1 : 0, d = l ? b : a; return { l, d, w: 1 - ss(this.meia, this.meia + 2.2, Math.abs(d)) }; }
  // ---- perfil de um salto ao longo da descida ----
  perfil(s, x) {
    const t = x - s.x; if (t <= 0 || t >= s.fim) return 0;
    if (s.tipo === 'rolos') return s.h * .5 * (1 - Math.cos(t / s.passo * Math.PI * 2));
    if (s.tipo === 'degrau') return t < s.lr ? s.h * ss(0, s.lr, t) : s.h * (1 - ss(s.lr, s.fim, t));
    if (t < s.lr) return s.h * Math.pow(t / s.lr, 1.75); if (t < s.lr + s.mesa) return s.h * (1 - .14 * ss(0, .5, t - s.lr)); return s.h * .86 * (1 - ss(s.lr + s.mesa, s.fim, t));
  }
  H(x, z) {
    const m = this.meia; let y = this.base(x), w = 0, dm = 1e9, extra = 0;
    for (let l = 0; l < 2; l++) {
      const D = this.lin(this.D[l], x), d = (z - this.tz(l, x)) / Math.sqrt(1 + D * D), a = Math.abs(d); if (a < dm) dm = a; const q = 1 - ss(m, m + 2.4, a); if (q > w) w = q;
      if (a < m + 5) { const K = this.lin(this.K[l], x), s = K > 0 ? -d : d, b = Math.min(1, Math.abs(K) / .024) * 1.25 * ss(m * .1, m * 1.05, s) * (1 - ss(m * 1.2, m * 1.2 + 2.8, s)); if (b > extra) extra = b; }
    }
    const mid = this.lin(this.M, x), W = this.lin(this.W, x), q = Math.max(0, Math.abs(z - mid) - W), n = this.n2(x * .045 + 7, z * .045 + 3), f = this.n2(x * .21, z * .21 + 40);
    y += ((n - .5) * 3 * ss(2.5, 13, dm) + (f - .5) * .5 + (this.n2(x * .8, z * .8) - .5) * .11) * (1 - w);
    if (q > 0) y += (q < 12 ? .026 * q * q : 3.744 + .624 * (q - 12)) + (this.n2(x * .09, z * .09 + 90) - .5) * 7 * Math.min(1, q / 16);
    const S = this.saltos, L = this.porX[clamp((x + ANTES) / 20 | 0, 0, this.porX.length - 1)]; for (const i of L) { const s = S[i], c = s.l >= 0 ? this.tz(s.l, x) : s.z + (x - s.x) * s.inc, k = 1 - ss(s.meia, s.meia + 1.3, Math.abs(z - c)); if (k > 0) y += this.perfil(s, x) * k; }
    return y + extra - .16 * w;
  }
  poeSaltos(retas) {
    const d = this.d, r = this.r, S = this.saltos, faz = (x, l, tipo, h, o = {}) => { const lr = tipo === 'degrau' ? 9 : h * 2.75, mesa = o.mesa ?? 3.5 + h * 2.2; const s = { x, l, tipo, h, lr, mesa, passo: 6.2, meia: this.meia + .2, ...o }; s.fim = tipo === 'rolos' ? s.passo * (o.n || 3) : tipo === 'degrau' ? lr + .9 : lr + mesa + h * 4.6; S.push(s); return s; };
    retas.forEach((q, i) => {
      const h = lerp(d.salto[0], d.salto[1], clamp(i / retas.length * .6 + r() * .4, 0, 1)); if (!i) { faz(q.x0 + 30, 0, 'rampa', d.salto[0] * .8); return; } if (q.x1 > this.L - 40) return;
      if (q.divide && this.ramos.some(([a]) => Math.abs(a - 4 - q.x0) < 1)) { faz(q.x0 + 6, 0, 'rolos', .55, { n: 3 }); faz(q.x0 + 33, 0, 'rampa', h * .85, { mesa: 3 }); return; } const t = i % 6 === 5 && h > 1.05 ? 'degrau' : 'rampa', s = faz(q.x0 + 12, 0, t, t === 'degrau' ? h * 1.15 : h); if (s.x + s.fim + 22 < q.x1 && t === 'rampa') faz(s.x + s.fim + 9, 0, 'rampa', h * .7, { mesa: 2.5 });
    });
    // a outra trilha tem ondinhas; no mato há rampas naturais de terra
    for (const [a, b] of this.ramos) { faz((a + b) / 2 - 8, 1, 'rolos', .5, { n: 3 }); for (let k = 0; k < 2; k++) { const x = a + 58 + k * (b - a - 150) + r() * 14, m = (this.tz(0, x) + this.tz(1, x)) / 2; faz(x, -1, 'rampa', d.salto[0] * .95 + r() * .3, { z: m, inc: this.lin(this.D[0], x) * .8, meia: 1.7, mesa: 3 }); } }
    this.porX = Array.from({ length: Math.ceil(this.N / 20) + 1 }, () => []); S.forEach((s, i) => { for (let b = Math.floor((s.x + ANTES) / 20); b <= Math.floor((s.x + s.fim + ANTES) / 20); b++) this.porX[b] && this.porX[b].push(i); });
  }
  poeCoisas() {
    const r = this.r, d = this.d, L = this.L; this.arvores = []; this.pedras = []; this.troncos = []; this.portoes = [];
    const livre = (x, z, folga) => { if (Math.abs(this.perto(x, z).d) < this.meia + folga) return false; if (x < 26 && Math.abs(z) < 17 || x > L - 42 && Math.abs(z - this.tz(0, x)) < 27) return false; for (const s of this.saltos) if (s.l < 0 && x > s.x - 16 && x < s.x + s.fim + 24 && Math.abs(z - s.z - (x - s.x) * s.inc) < 3.4 + folga * .3) return false; return true; };
    for (let x = -50; x < L + 235; x += 1.55) { const u = r(), dentro = r() < .30, W = this.lin(this.W, x), z = this.lin(this.M, x) + (dentro ? (u * 2 - 1) * W : (u < .5 ? -1 : 1) * (W - 2 + r() * r() * 68)); if (dentro && r() > d.mata || !livre(x, z, 2)) continue; if (this.arvores.some(a => a.x > x - 5 && Math.hypot(a.x - x, a.z - z) < 2.6)) continue; const s = .8 + r() * .55; this.arvores.push({ x, z, s, g: r() * 6.28, tipo: r(), r: .26 * s + .12 }); }
    for (let x = 10; x < L + 120; x += 2.6) { const z = this.lin(this.M, x) + (r() * 2 - 1) * (this.lin(this.W, x) + 16), s = .35 + r() * r() * 1.5; if (!livre(x, z, 1 + s)) continue; this.pedras.push({ x, z, s, g: r() * 6.28, r: s * .62, h: s * .62 }); }
    // troncos atravessados na trilha, longe dos saltos
    for (let k = 0, t = 0; k < d.troncos && t < 200; t++) { const x = 110 + r() * (L - 200), l = r() < .5 ? 0 : 1; if (this.saltos.some(s => s.l >= 0 && x > s.x - 14 && x < s.x + s.fim + 26) || this.troncos.some(q => Math.abs(q.x - x) < 45) || Math.abs(this.lin(this.K[l], x)) > .016) continue; this.troncos.push({ x, z: this.tz(l, x), l, a: this.rumo(l, x), meia: this.meia * .78, h: .34 }); k++; }
    for (let l = 0; l < 2; l++) for (let x = 44; x < L - 40; x += 38) { const s = this.saltos.find(s => s.l === l && x > s.x - 5 && x < s.x + s.fim + 3), q = s ? s.x + s.fim + 5 : x; if (l && Math.abs(this.tz(1, q) - this.tz(0, q)) < 9) continue; if (this.portoes.some(p => p.l === l && Math.abs(p.x - q) < 16) || this.troncos.some(t => Math.abs(t.x - q) < 7)) continue; this.portoes.push({ x: q, z: this.tz(l, q), l, a: this.rumo(l, q), meia: 1.9 }); }
    this.portoes.sort((a, b) => a.x - b.x); this.celas = new Map(); const poe = (o, k) => { const c = Math.floor(o.x / 6); if (!this.celas.has(c)) this.celas.set(c, []); this.celas.get(c).push({ ...o, k }); }; for (const a of this.arvores) poe(a, 'arvore'); for (const p of this.pedras) if (p.s > .5) poe(p, 'pedra');
  }
  vizinhos(x) { const c = Math.floor(x / 6), L = []; for (let i = c - 1; i <= c + 1; i++) { const q = this.celas.get(i); if (q) L.push(...q); } return L; }
}
