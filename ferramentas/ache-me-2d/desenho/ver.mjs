// Prova de desenho: node ver.mjs <pasta> [cor] id id ...   (salva jpg de cada cena)
import { aba } from './aba.mjs'; import { writeFileSync, mkdirSync } from 'node:fs';
let [d, ...ids] = process.argv.slice(2); const cor = ids[0] === 'cor' ? (ids.shift(), 2) : 1; mkdirSync(d, { recursive: true }); const parte = /^\d+\/\d+$/.test(ids.at(-1) || '') ? ids.pop().split('/').map(Number) : [0, 1];
const p = await aba('/ferramentas/ache-me-2d/desenho/pagina.html');
for (let i = 0; i < 100 && !(await p.av('!!window.PRONTO')); i++) await new Promise(r => setTimeout(r, 100));
if (ids[0] === 'todos' && ids[1] === 'mundo') ids = await p.av('LUG.map(c=>c.id)'); else if (ids[0] === 'todos') ids = await p.av(`CENAS2D().filter(c=>c.tipo==='${ids[1]}').map(c=>c.id)`);
ids = ids.filter((_, i) => i % parte[1] === parte[0]);
for (const id of ids) { try { const t = Date.now(), o = await p.av(id.startsWith('mundo') ? `gerarMundo('${id}',1)` : `gerar('${id}',${cor})`); writeFileSync(`${d}/${id}.webp`, Buffer.from(o.img.split(',')[1], 'base64')); delete o.img; if (o.marcas) { writeFileSync(`${d}/${id}.json`, JSON.stringify(o.marcas)); delete o.marcas; } console.log(id, JSON.stringify(o), Date.now() - t, 'ms'); } catch (e) { console.log('ERRO', id, e.message.slice(0, 600)); } }
if (p.erros.length) console.log([...new Set(p.erros)].join('\n').slice(0, 1500)); p.fim();
