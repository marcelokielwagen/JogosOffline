// Passada do boneco do jogador: caminhada e corrida saem de curvas de quadril, joelho e tornozelo de gente de verdade, sem quina, e uma vira a outra aos poucos.
// Cada curva tem 10 pontos num ciclo (0 = o pé toca o chão); a série de senos passa por eles sem tranco.
const PI2 = Math.PI * 2, G = Math.PI / 180, s = Math.sin, c = Math.cos, mis = (a, b, t) => a + (b - a) * t;
const serie = L => { const n = L.length, H = []; for (let h = 0; h < 5; h++) { let a = 0, b = 0; L.forEach((v, i) => { a += v * c(PI2 * h * i / n); b += v * s(PI2 * h * i / n); }); const k = (h ? 2 : 1) / n * G * [1, 1, 1, .8, .45][h]; H.push(a * k, b * k); } return H; };
const le = (H, f) => { let v = H[0]; for (let h = 1; h < 5; h++) v += H[h * 2] * c(PI2 * h * f) + H[h * 2 + 1] * s(PI2 * h * f); return v; };
const ANDA = [[30, 24, 12, 0, -10, -14, -2, 18, 30, 32], [5, 16, 16, 8, 5, 12, 36, 60, 52, 20], [-7, -8, 4, 8, 13, 4, -17, -6, 2, 2]].map(serie);
const CORRE = [[32, 24, 10, -6, -16, -8, 14, 36, 46, 42], [18, 36, 36, 22, 16, 48, 86, 98, 72, 32], [-9, 12, 26, 16, -18, -14, -4, 2, 2, -6]].map(serie);
// quanto a perna alcança para baixo do quadril, contando calcanhar e ponta do pé
const alcance = (q, j, p) => { const g = q - j + p; return .42 * c(q) + .415 * c(q - j) + Math.max(.05 * s(g) + .085 * c(g), -.15 * s(g) + .085 * c(g)); };
// p = passo (PI por pisada), a = tamanho da passada (0 a 1), r = 0 caminhada, 1 corrida
export function passada(T, p, a, r) {
  T.fill(0); const f = p / PI2, D = []; for (let k = 0; k < 2; k++) { const u = f + k * .5, [q, j, e] = [0, 1, 2].map(i => mis(le(ANDA[i], u), le(CORRE[i], u), r)), Q = q * a + .05 * r, J = Math.max(.03, j * a), E = e * a + (1 - a) * .02, b = k ? 30 : 21; T[b] = Q; T[b + 2] = (k ? 1 : -1) * mis(.035, .012, r); T[b + 3] = -J; T[b + 6] = E; D.push(alcance(Q - .05 * r, J, E)); }
  // altura do quadril: segue o pé que está mais embaixo; na corrida há um voo curto entre as pisadas
  const m = Math.max(...D), d = Math.min(...D), x = Math.max(0, .06 - (m - d)) / .06, voo = ((1 - c(PI2 * 2 * (f - .18))) / 2) ** 3; T[39] = m + x * x * .015 - .92 + voo * .045 * r * a;
  const frente = c(PI2 * (f - .84)), apoio = c(PI2 * (f - .18));          // perna esquerda à frente; peso na perna esquerda
  T[0] = -.05 * r; T[1] = frente * mis(.07, .12, r) * a; T[2] = -apoio * mis(.03, .035, r) * a; T[3] = -.03 - .13 * r; T[4] = -frente * mis(.16, .30, r) * a; T[5] = apoio * mis(.035, .045, r) * a; T[6] = .02 + .12 * r;
  // braços: vão contra as pernas, e o antebraço chega um pouco depois do ombro
  for (const k of [-1, 1]) { const b = k < 0 ? 9 : 15, u = f + (k < 0 ? .5 : 0) - .87, w = c(PI2 * u), w2 = c(PI2 * (u - .07)); T[b] = mis(.04 + .36 * w, -.12 + .60 * w, r) * mis(.35, 1, a); T[b + 1] = k * -.12 * r * w; T[b + 2] = k * (mis(.10, .17, r) - .05 * r * w); T[b + 3] = mis(.30 + .16 * w2, 1.50 + .24 * w2, r); }
}
