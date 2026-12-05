// Monta jogos/ache-me-2d/index.html juntando fonte/*.  node montar.mjs [--cen sotao,tinta] [--out caminho.html]
// Sem --cen: todos os fonte/cenario-*.js (menos o "modelo").
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url'; import path from 'node:path';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonte'), raiz = path.resolve(dir, '../../..');
const arg = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
const out = arg('out') || path.join(raiz, 'jogos/ache-me-2d/index.html');
const lista = (arg('cen') ? arg('cen').split(',') : readdirSync(dir).filter(f => /^cenario-.+\.js$/.test(f)).map(f => f.slice(8, -3)).filter(n => n !== 'modelo'));
const ler = f => readFileSync(path.join(dir, f), 'utf8');
const cen = lista.map(n => `/* ===== cenário: ${n} ===== */\n(() => {\n${ler(`cenario-${n}.js`)}\n})();`).join('\n\n');
let h = ler('base.html');
for (const [k, v] of [['/*{{ESTILO}}*/', ler('estilo.css')], ['//{{HELPERS}}', ['helpers.js', 'kit.js', 'kit-objetos.js', 'kit-pecas.js'].map(ler).join(String.fromCharCode(10))], ['//{{AUDIO}}', ler('audio.js')], ['//{{CENARIOS}}', cen], ['//{{MOTOR}}', ler('motor.js')]]) h = h.split(k).join(v);
writeFileSync(out, h); console.log('montado', path.relative(raiz, out), (h.length / 1024).toFixed(0) + ' KB', 'cenários:', lista.join(', '));
