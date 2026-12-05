// Gerador dos pátios da Saída Real: sorteia veículos, exige que todos consigam sair (sem ciclos) e guarda o pátio com a cadeia
// de bloqueios mais comprida em volta da carruagem real.   node gera-saida.mjs N veiculos fechoMin fechoMax semente [tentativas]
import { readFileSync } from 'node:fs';
const Nu = new Function(readFileSync(new URL('./fonte/nucleo-saida.js', import.meta.url), 'utf8') + '; return NucleoSaida;')();
const [N, n, min, max, sem0, tent = 40000] = process.argv.slice(2).map(Number); let seed = sem0 || 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const TIPOS = ['carroca', 'dragao', 'cavalo'];
let melhor = null;
for (let a = 0; a < tent; a++) {
  const vs = [], livre = new Set(); const pos = q => Nu.celulas(q).map(([x, y]) => y * N + x);
  const real = { t: 'real', l: 2, h: true, y: 1 + Math.floor(rnd() * (N - 2)), d: 1, x: Math.floor(rnd() * (N - 3)) }; vs.push(real); for (const c of pos(real)) livre.add(c);
  let falha = 0;
  while (vs.length < n && falha < 80) {
    const t = TIPOS[Math.floor(rnd() * 3)], l = t === 'dragao' ? 3 : (rnd() < .3 ? 3 : 2), h = rnd() < .5, q = { t: t === 'cavalo' && l === 3 ? 'carroca' : t, l, h, d: rnd() < .5 ? 1 : -1, x: Math.floor(rnd() * (N - (h ? l - 1 : 0))), y: Math.floor(rnd() * (N - (h ? 0 : l - 1))) };
    if (pos(q).some(c => livre.has(c))) { falha++; continue; } vs.push(q); for (const c of pos(q)) livre.add(c);
  }
  if (vs.length < n) continue; const e = Nu.criar(N, vs); if (!Nu.tudoSolucionavel(e)) continue;
  const f = Nu.fecho(e, 0); if (f.ids.size < min || f.ids.size > max) continue; if (!melhor || f.ids.size > melhor.k) melhor = { k: f.ids.size, vs };
}
if (!melhor) { console.log('nada achado'); process.exit(1); }
console.log('fecho (toques mínimos):', melhor.k, 'veículos:', melhor.vs.length);
console.log(JSON.stringify(melhor.vs.map(q => [q.t, q.x, q.y, q.l, q.h ? 'h' : 'v', q.d])));
