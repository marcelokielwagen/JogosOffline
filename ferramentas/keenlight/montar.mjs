// Junta as partes de fonte/ e o Three.js num arquivo só, que abre sem internet e até com dois cliques.   node montar.mjs
import { readFileSync as le, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..'), f = n => le(path.join(AQUI, 'fonte', n), 'utf8');
// Three.js novo (r187) com complementos + pacote visual (lib/visual)
const three = (le(path.join(RAIZ, 'lib/three-novo/three-bundle.js'), 'utf8') + '\nconst {THREE,EXTRA}=__T;\n' + le(path.join(RAIZ, 'lib/visual/visual.js'), 'utf8')).replace(/<\/script/g, '<\\/script');
const partes = ['texturas.js', 'pecas.js', 'som.js', 'quarto.js', 'praia.js', 'galeria.js', 'noir.js', 'biblioteca.js', 'cozinha.js', 'jogo.js'].map(n => `/* ===== ${n} ===== */\n${f(n)}`).join('\n');
const html = f('pagina.html').replace('/*ESTILO*/', () => f('estilo.css')).replace('/*THREE*/', () => three).replace('/*JOGO*/', () => partes);
writeFileSync(path.join(RAIZ, 'jogos/keenlight/index.html'), html); console.log('jogos/keenlight/index.html', (html.length / 1024).toFixed(0) + ' KB');
