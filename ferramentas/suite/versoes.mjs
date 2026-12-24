// Escreve js/versoes.js: versão, data e resumo da última atualização de cada jogo, mostrados no menu.
// Rodar ANTES de publicar, com a pasta e um resumo curto e simples (até 90 letras) de cada jogo que vai nesta publicação:
//   node ferramentas/suite/versoes.mjs "cozinha-da-le=Rostos novos e abraço no final"
//   node ferramentas/suite/versoes.mjs "menu=Menu com as novidades de cada jogo"      (mudança só no menu)
// Os outros jogos ficam com a versão e a data já publicadas no git; mudanças em andamento de outras conversas não entram.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const RAIZ = new URL('../../', import.meta.url), SAIDA = new URL('js/versoes.js', RAIZ), roda = promisify(execFile);
const git = async (...a) => (await roda('git', a, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 28 })).stdout.trim();
const sair = m => { console.error(m); process.exit(1); };
const local = d => new Date(d).toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).slice(0, 16); // 2026-12-24 13:48
const ler = f => readFileSync(new URL(f, RAIZ), 'utf8');
const agora = local(Date.now()), pastas = [...new Set([...ler('js/jogos.js').matchAll(/ u: '([^/']+)\//g)].map(m => m[1]))];
const novos = {};
for (const a of process.argv.slice(2)) {
  const i = a.indexOf('='), p = a.slice(0, i), r = a.slice(i + 1).trim();
  if (i < 1 || !r || r.length > 90) sair(`Use "pasta=resumo", com até 90 letras: ${a}`);
  if (p !== 'menu' && !pastas.includes(p)) sair(`Jogo que não está no menu: ${p}`);
  novos[p] = r;
}
if (!Object.keys(novos).length) sair('Diga o que mudou: "pasta=resumo" ou "menu=resumo"');
const antes = existsSync(SAIDA) ? new Function(ler('js/versoes.js') + ';return VERSOES')() : {};
const VERSOES = Object.fromEntries(await Promise.all(pastas.map(async p => {
  const f = `jogos/${p}/index.html`, novo = p in novos, html = novo ? ler(f) : await git('show', `HEAD:${f}`);
  const n = +(html.match(/versao\.js" data-v="(\d+)"/) || [])[1]; if (!n) sair(`Sem data-v: ${f}`);
  const v = `v${Math.floor(n / 10) + 1}.${n % 10}`, q = novo ? agora : local(await git('log', '-1', '--format=%cI', '--', f)), a = antes[p];
  if (!novo && a && a[0] !== v) console.warn(`ATENÇÃO: ${p} foi de ${a[0]} para ${v} sem resumo novo`);
  // versão igual: mantém o que já estava, para a hora não mudar a cada rodada
  return [p, !novo && a && a[0] === v ? a : [v, q, novos[p] || '']];
})));
const nomes = Object.fromEntries([...ler('js/jogos.js').matchAll(/ u: '([^/']+)\/.*? n: '([^']+)'/g)].map(m => [m[1], m[2]]));
const resumo = Object.entries(novos).map(([p, r]) => p === 'menu' ? r : `${nomes[p]} ${VERSOES[p][0]}: ${r}`).join(' · ');
writeFileSync(SAIDA, `// Gerado por ferramentas/suite/versoes.mjs: não editar à mão. Pasta do jogo: [versão, data e hora de Brasília, o que mudou].
const ATUALIZADO = ${JSON.stringify([agora, resumo])};
const VERSOES = {
${Object.entries(VERSOES).map(([p, v]) => `  ${JSON.stringify(p)}: ${JSON.stringify(v)},`).join('\n')}
};
`);
console.log(ler('js/versoes.js'));
