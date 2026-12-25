// Passeio Contemplativo (Alpes): junta tudo num arquivo só, que abre sem internet.   node ferramentas/aetherdrift/alpes/montar.mjs [saida.html]
// Sai em jogos/aetherdrift/index.html. O jogo antigo (4 vales, v1.9) está em guardados/aetherdrift-4-vales.
import { readFileSync as le, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../../..'), f = n => le(path.join(AQUI, 'fonte', n), 'utf8'), saida = 'jogos/aetherdrift/' + (process.argv[2] || 'index.html');
const three = (le(path.join(RAIZ, 'lib/three-novo/three-bundle.js'), 'utf8') + '\nconst {THREE,EXTRA}=__T;\n' + le(path.join(RAIZ, 'lib/visual/visual.js'), 'utf8')).replace(/<\/script/g, '<\\/script');
const partes = ['base.js', 'som.js', 'musica.js', 'ar.js', 'fotos.js', 'vale.js', 'tracado.js', 'obra.js', 'vila.js', 'agua.js', 'capim.js', 'ares.js', 'gente.js', 'vida.js', 'planador.js', 'jogo.js'].map(n => `/* ===== ${n} ===== */\n${f(n)}`).join('\n');
const fotos = "const ehToque = matchMedia('(pointer: coarse)').matches;\nconst FOTOS=" + JSON.stringify(Object.fromEntries(['arv-cor', 'arv-nor', 'chao', 'rocha-nor', 'paredao-cor', 'paredao-nor'].map(n => [n, 'data:image/webp;base64,' + le(path.join(AQUI, 'fonte/fotos', n + '.webp')).toString('base64')]))) + ';\n' + 'const SONS={aac:"' + le(path.join(AQUI, 'fonte/sons/alpes.aac')).toString('base64') + '",tab:' + f('sons/tabela.json') + '};\n';
const html = f('pagina.html').replace('/*ESTILO*/', () => f('estilo.css')).replace('/*THREE*/', () => three).replace('/*JOGO*/', () => fotos + partes);
writeFileSync(path.join(RAIZ, saida), html); console.log(saida, (html.length / 1048576).toFixed(1) + ' MB');
