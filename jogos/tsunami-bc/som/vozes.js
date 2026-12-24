// Gritos falados em português (4 frases x homem, mulher e criança), guardados num arquivo só, compactado em 4 bits por amostra (ADPCM).
// Feitos em ferramentas/tsunami-bc/vozes a partir das vozes pt-BR do Windows, com as vogais esticadas e o tom de grito.
import { SR } from './receitas.js';
export const FRASES = ['socorro', 'page', 'maes', 'ele'];          // "socorro", "ai pagééé", "eu não tenho mães", "faz o éééééleeeeee"
const PASSO = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IDX = [-1, -1, -1, -1, 2, 4, 6, 8];
function abre(B, ini, n) { const o = new Float32Array(n); let p = 0, i = 0; for (let k = 0; k < n; k++) { const c = k & 1 ? B[ini + (k >> 1)] >> 4 : B[ini + (k >> 1)] & 15, s = PASSO[i]; let q = s >> 3; if (c & 4) q += s; if (c & 2) q += s >> 1; if (c & 1) q += s >> 2; p = Math.max(-32768, Math.min(32767, c & 8 ? p - q : p + q)); i = Math.max(0, Math.min(88, i + IDX[c & 7])); o[k] = p / 32768; } return o; }
// passa para a taxa dos outros sons, com curva suave entre as amostras
function taxa(x, de) { const k = de / SR, n = Math.floor((x.length - 3) / k), y = new Float32Array(n); for (let j = 0; j < n; j++) { const q = j * k + 1, i = q | 0, t = q - i, a = x[i - 1], b = x[i], c = x[i + 1], d = x[i + 2]; y[j] = b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); } return y; }
export const vozes = () => pacote('./vozes.bin', 'fala_');
// carros gravados: passando, acelerando com o turbo no fim e só o turbo (ferramentas/tsunami-bc/vozes/carros.py)
export const carros = () => pacote('./carros.bin', 'carro_');
// gritos reais gravados: avulsos e a multidão em pânico (Freesound, licença CC0; ferramentas/tsunami-bc/vozes/gritos.py)
export const gritos = () => pacote('./gritos.bin', '');
// motor de jet ski gravado: marcha lenta, andando, no máximo e a arrancada do turbo (Freesound, CC0; ferramentas/tsunami-bc/vozes/motor.py)
export const motores = () => pacote('./motor.bin', '');
async function pacote(arq, pre) { const r = await fetch(new URL(arq, import.meta.url)); if (!r.ok) throw new Error(arq + ' ' + r.status); const b = await r.arrayBuffer(), h = new DataView(b).getUint32(0, true), c = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))), B = new Uint8Array(b, 4 + h), S = {}; for (const n in c.n) S[pre + n] = [taxa(abre(B, ...c.n[n]), c.taxa)]; return S; }
