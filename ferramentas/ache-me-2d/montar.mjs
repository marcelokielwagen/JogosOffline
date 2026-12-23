// Monta jogos/ache-me-2d/index.html a partir de fonte/.   node montar.mjs
import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const d = path.dirname(fileURLToPath(import.meta.url)), ler = f => readFileSync(path.join(d, 'fonte', f), 'utf8'); let h = ler('base.html');
for (const [k, f] of [['/*{{ESTILO}}*/', 'estilo.css'], ['//{{AUDIO}}', 'audio.js'], ['//{{MOTOR}}', 'motor.js']]) h = h.split(k).join(ler(f));
writeFileSync(path.join(d, '../../jogos/ache-me-2d/index.html'), h); console.log('montado', (h.length / 1024).toFixed(0) + ' KB');
