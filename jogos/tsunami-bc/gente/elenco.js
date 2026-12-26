// Personagens das histórias da praia (caixinha de som, polícia, bandido, tiozão, vendedores). Aqui só quem são, onde ficam e o que vestem;
// o que cada um faz está em gente/policia.js e gente/caos.js.
import { CADEIRA } from '../cena/mundo.js';
const C = CADEIRA.x, PR = [0xe0ab84, 0xc68a63, 0x9a6440, 0x5a3722, 0xb37449, 0xd49b72];
const FARDA = { topo: 1, corTopo: 0x35402f, baixo: 0, corBaixo: 0x2a2f2a, cabelo: 0x17100b, cab: 1, chapeu: 1, num: 20 };
export const CAIXAS = [{ x: C - 17, z: 23, n: 5 }, { x: C + 55, z: 27, n: 3 }];          // onde tocam as caixinhas; na primeira a polícia chega
export const CARRINHOS = [{ t: 'milho', x: C - 6, z: 75.6 }, { t: 'churros', x: C + 9, z: 58 }, { t: 'agua', x: C - 25, z: 36 }];
export function elenco(Q) {
  const L = [], p = (id, tipo, x, z, r, o = {}) => L.push({ id, tipo, x, z, r: { cabelo: 0x17100b, cab: 0, est: 0, estB: 0, baixo: 0, corBaixo: 0x24324c, topo: 0, corTopo: 0, ...r }, o: { medo: .5, ...o } });
  CAIXAS.forEach((c, k) => { for (let i = 0; i < c.n; i++) { const a = i / c.n * 6.283 + .5, m = (i + k) % 2 === 1; p(`som${k}${i}`, m ? 'mulher' : i === 2 ? 'barrigudo' : 'homem', c.x + Math.sin(a) * 1.75, c.z + Math.cos(a) * 1.75, { pele: PR[(i * 2 + k) % 6], topo: m ? 3 : i === 0 ? 0 : 2, corTopo: [0, 0xe0508a, 0x15171a, 0x18a4b8, 0xf2b01e][i], baixo: m ? 1 : 0, corBaixo: [0xd8342c, 0xe0508a, 0x24324c, 0x18a4b8, 0x16896b][i], estB: m ? 0 : [2, 0, 3, 0, 4][i], cab: m ? 2 : 1, chapeu: i === 0 ? 1 : 0 }, { yaw: a, caixa: k, roda: i, vmax: 4.6 }); } });
  for (let i = 0; i < 4; i++) p('pol' + i, i === 3 ? 'mulher' : 'homem', 0, 92, { ...FARDA, pele: PR[(i * 2 + 1) % 6] }, { vmax: 5.4, medo: .2, esc: 1.04 });
  p('ban', 'homem', 0, 40, { pele: PR[1], topo: 2, corTopo: 0xf4f2ea, corBaixo: 0x15171a, chapeu: 1 }, { vmax: 5.4, medo: .6 });
  p('tio', 'barrigudo', C + 4.6, 17.5, { pele: 0xd98a63, topo: 0, baixo: 1, corBaixo: 0x1f6fc0, cabelo: 0x9a9894, cab: -1 }, { yaw: .35, colado: 1, vmax: 6.1, medo: .95, teimoso: 1, esc: 1.05 });
  CARRINHOS.forEach((c, i) => p('ven' + i, i === 1 ? 'mulher' : 'homem', c.x, c.z + (i ? .95 : -.95), { pele: PR[2 + i], topo: 1, corTopo: [0xf2c21a, 0xf4f2ea, 0x18a4b8][i], baixo: 0, corBaixo: 0x24324c, chapeu: i !== 1 ? 1 : 0 }, { yaw: i ? 0 : Math.PI, colado: 1 }));
  return L;
}
