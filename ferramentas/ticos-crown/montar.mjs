// Junta as partes de fonte/ e o Three.js num arquivo só, que abre sem internet e até com dois cliques.   node montar.mjs
import { readFileSync as le, readdirSync, writeFileSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..'), f = n => le(path.join(AQUI, 'fonte', n), 'utf8');
// Three.js novo (r187), o mesmo dos outros jogos (lib/three-novo)
const three = le(path.join(RAIZ, 'lib/three-novo/three-bundle.js'), 'utf8') + '\nconst {THREE,EXTRA}=__T;\n' + le(path.join(RAIZ, 'lib/visual/visual.js'), 'utf8');
// texturas de foto (Poly Haven, CC0) e a trava do zoom vão dentro do arquivo
const fotos = 'const TEXTURAS=' + JSON.stringify(Object.fromEntries(readdirSync(path.join(AQUI, 'fonte/texturas')).filter(n => n.endsWith('.webp')).map(n => [n.slice(0, -5), 'data:image/webp;base64,' + le(path.join(AQUI, 'fonte/texturas', n)).toString('base64')]))) + ';\n';
const partes = fotos + ['som.js', 'base.js', 'sombrio.js', 'pecas.js', 'cenarios.js', 'patio.js', 'criaturas.js', 'rei.js', 'niveis-novos.js', 'niveis.js', 'tabuleiro.js', 'resgate.js', 'pintura.js', 'modo-portoes.js', 'modo-buraco.js', 'nucleo-pino.js', 'modo-pino.js', 'modo-torre.js', 'nucleo-saida.js', 'modo-saida.js', 'bau.js', 'jogo.js'].map(n => `/* ===== ${n} ===== */\n${f(n)}`).join('\n');
const html = f('pagina.html').replace('/*ESTILO*/', () => f('estilo.css'))
  .replace('/*TRAVA*/', () => le(path.join(RAIZ, 'js/trava-zoom.js'), 'utf8')).replace('/*THREE*/', () => three.replace(/<\/script/g, '<\\/script')).replace('/*JOGO*/', () => partes);
mkdirSync(path.join(RAIZ, 'jogos/ticos-crown'), { recursive: true });
writeFileSync(path.join(RAIZ, 'jogos/ticos-crown/index.html'), html); console.log('jogos/ticos-crown/index.html', (html.length / 1024).toFixed(0) + ' KB');
