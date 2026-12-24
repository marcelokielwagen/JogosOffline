// Gera os arquivos do jogo: node gerar.mjs <id... | todos> [k/n]  -> cenas/<id>.webp, -i, -m, -c e desenho/saida/<id>.json
import { aba } from './aba.mjs'; import { writeFileSync, mkdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
/* versão do desenho de cada família: subir quando as imagens já publicadas mudarem (vira o nome do arquivo) */
const VERSAO = { sapo: 2, mundo: 2 };
const aqui = dirname(fileURLToPath(import.meta.url)), cenas = join(aqui, '../../../jogos/ache-me-2d/cenas'), saida = join(aqui, 'saida'); mkdirSync(saida, { recursive: true });
let ids = process.argv.slice(2); const [k, n] = /^\d+\/\d+$/.test(ids.at(-1)) ? ids.pop().split('/').map(Number) : [0, 1];
const p = await aba('/ferramentas/ache-me-2d/desenho/pagina.html'); for (let i = 0; i < 150 && !(await p.av('!!window.PRONTO')); i++) await new Promise(r => setTimeout(r, 100));
if (ids[0] === 'todos') ids = await p.av('[...CENAS2D(),...LUG].map(c=>c.id)');
for (const id of ids.filter((_, i) => i % n === k)) { try { const V = VERSAO[id.split('-')[0]], o = await p.av(id.startsWith('mundo') ? `gerarMundo('${id}')` : `gerar('${id}')`); let kb = 0; for (const [c, s] of [['foto', ''], ['icones', '-i'], ['mini', '-m'], ['cor', '-c']]) if (o[c]) { const b = Buffer.from(o[c].split(',')[1], 'base64'); if (s !== '-m') kb += b.length / 1024; writeFileSync(join(cenas, id + (V ? '_' + V : '') + s + '.webp'), b); } writeFileSync(join(saida, id + '.json'), JSON.stringify({ id, nome: o.nome, desc: o.desc, tipo: o.tipo, ...(V ? { v: V } : {}), kb: Math.round(kb), ...(o.grupos ? { grupos: o.grupos } : {}), itens: o.its })); console.log(id, o.its.length, Math.round(kb) + 'kb'); } catch (e) { console.log('ERRO', id, e.message.slice(0, 300)); } }
if (p.erros.length) console.log([...new Set(p.erros)].join('\n').slice(0, 400)); p.fim();
