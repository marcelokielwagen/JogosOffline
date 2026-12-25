// Movimentos gravados de gente (Universal Animation Library, Quaternius, licença CC0), convertidos para os 13 ossos do jogo por ferramentas/tsunami-bc/gente/movimentos.py.
const NV = 41, C = {}; let D = null;
export const temMov = () => !!D, MOV = C;
export async function carregaMovimentos() { if (D) return; const r = await fetch(new URL('./movimentos.bin', import.meta.url)); if (!r.ok) throw new Error('movimentos ' + r.status); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); const I = new Int16Array(b, 4 + n); D = new Float32Array(I.length); for (let i = 0; i < I.length; i++) D[i] = I[i] / 5000; for (const k in h) { const [o, q, dur, laco, vel] = h[k]; C[k] = { o, q, dur, laco, vel }; } }
// pose média do ciclo, em volta da qual a passada balança
export function media(nome) { const c = C[nome]; if (!c.m) { c.m = new Float32Array(NV); for (let i = 0; i < c.q; i++) for (let k = 0; k < NV; k++) c.m[k] += D[c.o + i * NV + k] / c.q; } return c.m; }
// escreve em T o quadro da animação; f = fração (0 a 1). peso < 1 mistura com o que já está em T
export function quadro(T, nome, f, peso = 1) { const c = C[nome], m = c.laco ? c.q : c.q - 1, u = c.laco ? (f - Math.floor(f)) * m : Math.min(.99999, Math.max(0, f)) * m, i = u | 0, t = u - i, a = c.o + i * NV, b = c.o + (i + 1) % c.q * NV; for (let k = 0; k < NV; k++) { const v = D[a + k] + (D[b + k] - D[a + k]) * t; T[k] += (v - T[k]) * peso; } }
