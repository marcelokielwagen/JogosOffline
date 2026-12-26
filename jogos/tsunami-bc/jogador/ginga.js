// Corpo do jogador em movimento: mistura os movimentos gravados conforme a velocidade, com pulo, queda e rolamento.
// passo = 2 PI por ciclo de duas pisadas (0 = pé esquerdo à frente).
import { MOV, quadro, media } from '../gente/movimentos.js';
const PI2 = Math.PI * 2, lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, macio = x => (x = lim(x)) * x * (3 - 2 * x), mis = (a, b, t) => a + (b - a) * t;
// comprimento de um ciclo (duas pisadas) para cada velocidade, em metros: é o que faz o pé não escorregar
export const ciclo = v => Math.max(.85, 1.5 + (v - 1.1) * .43);
// quanto a perna alcança para baixo do quadril, contando calcanhar e ponta do pé
const alcance = (q, j, p) => { const g = q - j + p; return .42 * Math.cos(q) + .415 * Math.cos(q - j) + Math.max(.05 * Math.sin(g) + .085 * Math.cos(g), -.15 * Math.sin(g) + .085 * Math.cos(g)); };
// endireita as costas: a gravação corre muito caída para a frente. q, t = inclinação média do quadril e do tronco na gravação; alvo = a que fica. Pernas e braços seguem balançando igual
export function apruma(T, q, t, alvo) { const a = alvo * .3 - q, b = alvo * .7 - t; T[0] += a; T[21] -= a; T[30] -= a; T[3] += b; T[9] -= (a + b) * .55; T[15] -= (a + b) * .55; T[6] = -.02 - alvo + (T[6] + q + t) * .3; }
export const retoParado = (T, k = 1) => { const m = media('parado'), a = -.07 * .7 - m[3]; T[3] += a * k; T[9] -= a * .5 * k; T[15] -= a * .5 * k; T[6] -= a * .6 * k;
  // de frente e com os pés para a frente: a gravação parada girava o quadril 13 graus e um pé 41
  const z = (i, v, w = 1) => { T[i] += (v - T[i]) * k * w; }; z(1, 0); z(2, 0); z(7, T[7] - m[7]); z(9, T[9] * .6); z(11, -.16, .8); z(17, .16, .8); z(16, 0); z(19, 0); z(12, .32, .7); z(18, .32, .7); z(20, 0); for (const [c, s] of [[21, -1], [30, 1]]) { z(c, .06 + s * .03, .8); z(c + 1, s * .07); z(c + 2, s * .075); z(c + 3, -.12, .8); z(c + 4, 0); z(c + 5, 0); z(c + 6, .06, .8); z(c + 7, 0); z(c + 8, -s * .075); } };
// altura do quadril para o pé mais baixo encostar no chão
export const apoio = T => Math.max(alcance(T[0] + T[21], -T[24], T[27]), alcance(T[0] + T[30], -T[33], T[36])) - .92;
const A = new Float32Array(42), B = new Float32Array(42);
// gestos do caminhar: escreve em T a passada para a velocidade v
export function marcha(T, passo, v) {
  const f = passo / PI2, r = macio((v - 1.3) / 1.9), sp = macio((v - 4.4) / 1.6) * .55; quadro(A, 'anda', f); quadro(B, 'trota', f); if (sp > 0) quadro(B, 'corre', f, sp);
  const mA = media('anda'), mT = media('trota'), mC = media('corre'), a = lim(ciclo(v) / mis(1.5, 2.85 + sp, r), .3, 1.15);          // passada curta: o mesmo gesto, menor
  for (let i = 0; i < 39; i++) { const m = mis(mA[i], mis(mT[i], mC[i], sp), r), g = i >= 21 ? a : mis(1, a, .6); T[i] = m + (mis(A[i], B[i], r) - m) * g; }
  apruma(T, mis(mA[0], mis(mT[0], mC[0], sp), r), mis(mA[3], mis(mT[3], mC[3], sp), r), mis(-.06, -.10, r) - .03 * sp);
  // correndo, a gravação torcia o tronco (38 graus) e tombava de lado (21), com os braços quase parados. Aqui o tronco fica firme, com contragiro leve, e são os braços que balançam, cada um contra a perna do mesmo lado
  if (r > 0) { const s = Math.sin(PI2 * (f - faseP())), mv = (i, a) => { T[i] += (a - T[i]) * r; }; mv(1, s * .07); mv(2, T[2] * .35); mv(4, -s * .17); mv(5, T[5] * .12); mv(7, s * .09); mv(8, 0);
    const bal = mis(.42, .66, sp / .55), ab = .20; for (const [o, k] of [[9, -1], [15, 1]]) { const q = s * k; mv(o, .02 + q * bal); mv(o + 1, 0); mv(o + 2, (o === 9 ? -1 : 1) * ab); mv(o + 3, 1.38 + q * .24); mv(o + 4, (o === 9 ? -1 : 1) * -.10); mv(o + 5, 0); } }
  const voo = ((1 - Math.cos(PI2 * 2 * (f - .14))) / 2) ** 3; T[39] = apoio(T); T[40] = 0; T[41] = 0; return voo * .05 * r * a;
}
// altura da sola mais baixa em relação aos pés do boneco, com os ossos já calculados
export function sola(povo, chao) { let m = 9; for (const b of [9, 12]) { const M = povo.M[b], x = povo.tipos.homem.juntas[b][0]; for (const z of [.05, -.15]) m = Math.min(m, M[4] * x + M[5] * .004 + M[6] * z + M[7]); } return m - chao; }
// em que ponto do ciclo a perna esquerda está mais à frente (medido na gravação uma vez)
let fP = null; const faseP = () => { if (fP !== null) return fP; let a = 0, b = 0; for (let i = 0; i < 48; i++) { quadro(B2, 'trota', i / 48); const d = B2[21] - B2[30], w = PI2 * i / 48; a += d * Math.sin(w); b += d * Math.cos(w); } return fP = Math.atan2(-b, a) / PI2; };
const B2 = new Float32Array(42);
// parado: respira, muda o peso de perna
export const parado = (T, t) => { quadro(T, 'parado', t / MOV.parado.dur); retoParado(T); T[41] = 0; };
// no ar (h > 0) e caindo; k = tempo desde o pulo, q = tempo desde a queda, forte = queda com o corpo parado
export function salto(T, k, peso) { if (peso <= 0) return; quadro(T, 'pula', .10 + lim(k / .30) * .24, peso * (1 - macio((k - .16) / .2))); quadro(T, 'ar', k * .4, peso * macio((k - .16) / .2)); }
export function queda(T, q, forte) { const d = mis(.30, .75, forte), w = q < d ? (1 - macio(q / d)) * mis(.45, 1, forte) : 0; if (w > 0) quadro(T, 'cai', .06 + q / d * .42, w); }
export function rolando(T, f) { quadro(A, 'rola', f); if (A[0] < -Math.PI) A[0] += PI2; const w = macio(f / .10) * (1 - macio((f - .82) / .18)); for (let i = 0; i < 41; i++) T[i] += (A[i] - T[i]) * w; }          // depois da meia cambalhota conta a volta que falta, para não desvirar
