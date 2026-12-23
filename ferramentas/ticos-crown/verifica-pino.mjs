// Verificador das fases do Puxe o Pino: lê os níveis de fonte/niveis.js e diz se têm solução e quantas ordens vencem.   node verifica-pino.mjs
import { readFileSync } from 'node:fs';
const nucleo = readFileSync(new URL('./fonte/nucleo-pino.js', import.meta.url), 'utf8'), niv = ['niveis-novos.js', 'niveis.js'].map(f => readFileSync(new URL('./fonte/' + f, import.meta.url), 'utf8')).join('\n');
const PinoNucleo = new Function(nucleo + '; return PinoNucleo;')(), NIVEIS = new Function(niv + '; return NIVEIS;')();
NIVEIS.forEach((nv, i) => {
  if (nv.modo !== 'pino') return; const r = PinoNucleo.resolver(nv.mapa, nv.meta), e = PinoNucleo.criar(nv.mapa, nv.meta);
  console.log(`nível ${i + 1}: ${r.pinos} pinos, ouro ${e.ouro0}/${e.meta}; menor solução ${r.melhor ? r.melhor.n + ' pinos (' + r.melhor.ordem.join('→') + ')' : 'NENHUMA'}; ordens que vencem com ela: ${r.ordensMelhor}; vitórias entre ${r.tentativas} jogadas testadas: ${r.vitorias}${nv.otimo ? '; ótimo declarado ' + nv.otimo : ''}`);
});
