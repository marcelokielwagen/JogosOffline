// Testa o capítulo E (boeiro, torneira, contenção, porcentagem). Uso: node t13.mjs [arquivo.json]
import { readFileSync } from 'node:fs';
import { regras } from './resolvedor.mjs';
const arq = process.argv[2] || 'fases/mundo15.json';
const lista = JSON.parse(readFileSync(new URL(arq, import.meta.url), 'utf8'));
const OFF = +process.argv[3] || 0; const fases = Array(OFF).fill(null).concat(lista).map((x, k) => k < OFF ? { n: "x", m: ". ." } : x).map(x => ({ n: 'x', m: x.m, ...(x.a ? { a: x.a } : {}), ...(x.h ? { h: x.h } : {}) }));
const N = regras(fases); let erros = 0;
fases.forEach((f, i) => { if (i < OFF) return;
  for (const dif of [0, 1, 2]) {
    let F; try { F = N.lerFase(i, dif); } catch (e) { console.log(i - OFF + 1, dif, 'ERRO', e.message); erros++; continue; }
    const msg = [];
    if (!F.resolvido) msg.push('solução não completa');
    if (dif === 2 && !F.estanque) msg.push('vaza na solução');
    N.correr(F); if (N.venceu(F)) msg.push('já começa vencida');
    for (const c of F.celulas) if (!c.lugar) { c.giro = c.certo; if (c.tipo === "torneira") c.abre = c.abreCerto; }
    N.correr(F); if (!N.completa(F)) msg.push('solução não confere ao refazer');
    if (msg.length) { erros++; console.log(i - OFF + 1, 'dif', dif, msg.join('; ')); }
  }
  const F = N.lerFase(i, 1); for (const c of F.celulas) if (!c.lugar) { c.giro = c.certo; if (c.tipo === "torneira") c.abre = c.abreCerto; } N.correr(F);
  console.log(i - OFF + 1, 'ok', F.larg + 'x' + F.prof, 'destinos', F.celulas.filter(c => c.destino).map(c => (c.pct ?? '-') + '/' + Math.round(c.nos[0].vazao * 100) / 100).join(' '), 'giráveis', F.unidades.filter(u => !u.membros[0].fixa).length);
});
console.log(erros ? erros + ' problemas' : 'tudo certo');
