// Escada de verdade atrás das portas: degraus com fita amarela, corrimão, paredes e luz. Pintada já com a sombra (material sem luz), para ficar clara mesmo dentro do prédio.
import { Lote } from '../cena/lote.js';
let mat;
const tom = (c, k) => new THREE.Color(c).multiplyScalar(k);
// x = meio da porta, z = plano da porta (a escada sobe para +z), w = largura por dentro, prof = fundura
export function escada3D(x, y, z, w = 2.1, prof = 3.7, { alt = 4.4, parede = 0xe9e2d0, aberta = false } = {}) {
  const L = new Lote(), n = 11, piso = .62, r = .182, d = (prof - piso) / n, h = w / 2;
  L.caixa(x, y + .02, z + piso / 2 + .02, w, .04, piso + .05, tom(0xb9b0a0, .85));
  for (let i = 0; i < n; i++) { const zz = z + piso + i * d, yy = y + (i + 1) * r, k = .62 + .038 * i; L.caixa(x, yy - r / 2, zz + .012, w, r, .024, tom(0xa79d8a, k)).caixa(x, yy, zz + d / 2, w, .035, d + .03, tom(0xd8d0be, k + .18)).caixa(x, yy + .019, zz + .035, w, .006, .06, tom(0xf5c518, k + .3)); }
  if (!aberta) {
    for (let j = 0; j < 6; j++) { const q = alt / 6, k = .66 + j * .055; for (const s of [-1, 1]) for (let m = 0; m < 4; m++) L.caixa(x + s * (h + .02), y + q * (j + .5), z + prof * (m + .5) / 4, .04, q + .01, prof / 4 + .01, tom(j < 2 ? 0x9fb7a8 : parede, k * (1 - .045 * (3 - m)))); L.caixa(x, y + q * (j + .5), z + prof, w, q + .01, .05, tom(j < 2 ? 0x9fb7a8 : parede, k + .1)); }
    L.caixa(x, y + alt, z + prof / 2, w, .05, prof, tom(parede, .8)).caixa(x, y + alt - .07, z + prof - 1, .9, .07, .22, new THREE.Color(1.5, 1.45, 1.25)).caixa(x, y + 2.72, z + prof - .06, .95, .34, .03, new THREE.Color(.03, .55, .24)).caixa(x - .1, y + 2.72, z + prof - .085, .36, .07, .02, 0xffffff).caixa(x + .16, y + 2.76, z + prof - .085, .2, .06, .02, 0xffffff, 0, 0, .75).caixa(x + .16, y + 2.68, z + prof - .085, .2, .06, .02, 0xffffff, 0, 0, -.75);
  }
  for (const s of [-1, 1]) { const px = x + s * (h - .09), a = [px, y + 1.02, z + .35], b = [px, y + 1.02 + n * r, z + piso + n * d]; L.tubo(a, b, .026, tom(0x4a5357, 1), 8); for (let i = 0; i < (aberta ? 7 : 4); i++) { const t = (i + .3) / (aberta ? 6.6 : 4), yy = a[1] + (b[1] - a[1]) * t, zz = a[2] + (b[2] - a[2]) * t; aberta ? L.tubo([px, yy - 1, zz], [px, yy, zz], .016, tom(0x4a5357, .9), 6) : L.caixa(px + s * .05, yy - .03, zz, .1, .02, .03, 0x4a5357); } }
  return L.malha(mat ||= new THREE.MeshBasicMaterial({ vertexColors: true }), { sombra: false, recebe: false });
}
// caixa de escada que avança no saguão, com o vão da porta e moldura de aço
export function caixaEscada(l, x, y, z, prof, cor, w = 2.1, larg = 1.7, h = 2.5, alt = 4.55) {
  const W = w + .36; for (const s of [-1, 1]) l.caixa(x + s * (w / 2 + .11), y + alt / 2, z + prof / 2, .14, alt, prof, cor).caixa(x + s * (larg / 2 + (W - larg) / 4), y + alt / 2, z, (W - larg) / 2, alt, .14, cor).caixa(x + s * (larg / 2 + .02), y + h / 2, z - .02, .09, h, .2, 0x6d767a);
  l.caixa(x, y + h + (alt - h) / 2, z, larg, alt - h, .14, cor).caixa(x, y + h + .03, z - .02, larg + .13, .09, .2, 0x6d767a).caixa(x, y + alt, z + prof / 2, W, .1, prof + .14, cor).caixa(x, y + .06, z - .08, W, .12, .03, 0x5c5f60);
}
