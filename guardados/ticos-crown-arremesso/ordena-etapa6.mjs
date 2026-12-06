// Etapa 6: intercala os níveis novos entre os antigos (rodar uma vez). Mantém uma cópia niveis.js.bak.
import fs from 'fs';
const f = 'fonte/niveis.js', src = fs.readFileSync(f, 'utf8');
fs.writeFileSync(f + '.bak', src);
const i0 = src.indexOf('const NIVEIS = [\n') + 'const NIVEIS = [\n'.length, i1 = src.indexOf('\n];', i0);
const linhas = src.slice(i0, i1).split('\n'), ent = []; let cur = null;
for (const l of linhas) { if (l.startsWith('  //')) continue; if (l.startsWith('  {')) { cur = [l]; ent.push(cur); } else if (cur) cur.push(l); }
if (ent.length !== 38) throw new Error('esperava 38, achei ' + ent.length);
const O = n => ent[n - 1], P = n => ent[18 + n - 1], B = n => ent[22 + n - 1], N = n => ent[26 + n - 1], T = n => ent[30 + n - 1], S = n => ent[34 + n - 1];
const ordem = [O(1), O(2), O(3), O(4), P(1), O(5), O(6), B(1), O(7), O(8), N(1), O(9), O(10), S(1), O(11), T(1), O(12), P(2), O(13), B(2), O(14), N(2), O(15), S(2), T(2), O(16), P(3), B(3), N(3), O(17), S(3), T(3), O(18), P(4), B(4), N(4), S(4), T(4)];
if (new Set(ordem).size !== 38) throw new Error('repetido');
const cab = src.slice(0, i0).split('\n'); // comentários dos modos novos ficam no topo
const notas = '  // Ordem do mapa (Etapa 6): modos virais intercalados com Joias/Resgate/Arremesso; cada modo novo aparece cedo e o 4º nível dele é o desafio.\n';
fs.writeFileSync(f, src.slice(0, i0) + notas + ordem.map(e => e.join('\n')).join('\n') + src.slice(i1));
console.log('ok', ordem.length);
