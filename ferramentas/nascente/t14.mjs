// Capítulos E a L no navegador: abre níveis, confere erros, resolve e tira fotos. Uso: node t14.mjs [índices...]
import { abrir, dorme } from './nav.mjs';
const alvo = process.argv.slice(2).map(Number); const lista = alvo.length ? alvo : [200, 210, 225, 250, 275, 300, 399];
const b = await abrir({ w: 390, h: 844, movel: true, url: '/jogos/nascente/index.html#semescolha' });
await b.av('__nascente.salvo.dif = 1; 1');
for (const i of lista) {
  await b.av(`__nascente.abrirFase(${i}); 1`); await dorme(6500);
  const info = await b.av(`(() => { const N = __nascente, F = N.J.F; return { nome: N.FASES[${i}].n, mundo: N.MUNDOS[F.mundo].nome, estado: N.J.estado, dest: F.celulas.filter(c => c.destino).length }; })()`);
  await b.foto(`C:/Users/Minhoca/AppData/Local/Temp/claude/s/648096068161/scratchpad/e${i}a.png`);
  await b.av('__nascente.resolver(); 1'); await dorme(7000);
  const fim = await b.av(`(() => { const N = __nascente, F = N.J.F; return { estado: N.J.estado, perfeita: N.J.perfeita, atendidos: F.celulas.filter(c => c.destino && N.atendido(c)).length, vaz: N.vazamentos(F) }; })()`);
  await b.foto(`C:/Users/Minhoca/AppData/Local/Temp/claude/s/648096068161/scratchpad/e${i}b.png`);
  console.log(i, JSON.stringify(info), JSON.stringify(fim));
}
console.log('erros de página:', b.erros.length ? b.erros.slice(0, 5).join('\n') : 'nenhum');
b.fim();
