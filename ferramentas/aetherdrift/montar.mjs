// AetherDrift: junta as partes de fonte/ e o Three.js num arquivo só (abre sem internet, até com dois cliques).
//   node ferramentas/aetherdrift/montar.mjs
import { readFileSync as le, writeFileSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..'), f = n => le(path.join(AQUI, 'fonte', n), 'utf8');
// Three.js novo (r187) com complementos + pacote visual (lib/visual)
const three = (le(path.join(RAIZ, 'lib/three-novo/three-bundle.js'), 'utf8') + '\nconst {THREE,EXTRA}=__T;\n' + le(path.join(RAIZ, 'lib/visual/visual.js'), 'utf8')).replace(/<\/script/g, '<\\/script');
// ordem importa: cada parte usa o que as anteriores definiram
const partes = ['som.js', 'mundo.js', 'natureza.js', 'fotos.js', 'gente.js', 'planador.js', 'situacoes.js', 'dados.js', 'voos.js', 'jogo.js'].map(n => `/* ===== ${n} ===== */\n${f(n)}`).join('\n');
const fotos = 'const FOTOS=' + JSON.stringify(Object.fromEntries(['arv-cor', 'arv-nor', 'chao', 'rocha-nor'].map(n => [n, 'data:image/webp;base64,' + le(path.join(AQUI, 'fonte/fotos', n + '.webp')).toString('base64')]))) + ';\n';
const html = f('pagina.html').replace('/*ESTILO*/', () => f('estilo.css')).replace('/*THREE*/', () => three).replace('/*JOGO*/', () => fotos + partes);
mkdirSync(path.join(RAIZ, 'jogos/aetherdrift'), { recursive: true });
writeFileSync(path.join(RAIZ, 'jogos/aetherdrift/index.html'), html); console.log('jogos/aetherdrift/index.html', (html.length / 1024).toFixed(0) + ' KB');
