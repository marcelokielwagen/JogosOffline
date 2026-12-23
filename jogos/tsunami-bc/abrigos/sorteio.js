// Os 13 abrigos da avenida e o sorteio de cada partida. Poucos salvam; o resto falha por um motivo real, sempre com uma pista visível.
// Desfechos: escada = salva. Os outros (menos "trancada") terminam com a água entrando.
import { Z } from '../cena/mundo.js';
import { TERREO } from '../cena/predios.js';
const P = {}; TERREO.forEach((p, i) => P[i] = p); const z0 = Z.predios;
export const ABRIGOS = [
  { id: 'hotel', p: P[0], tipo: 'hall', nome: 'Hotel Maré Alta', art: 'o', botao: 'Entrar no hotel', falhas: ['elevador', 'corrente', 'vidro'], perto: 1 },
  { id: 'azul', p: P[1], tipo: 'hall', nome: 'Azul Infinito', art: 'o', botao: 'Entrar no prédio', falhas: ['elevador', 'corrente', 'vidro'], perto: 1 },
  { id: 'moda', p: P[2], tipo: 'loja', nome: 'Moda Praia Sul', art: 'a', botao: 'Entrar na loja', falhas: ['corrente', 'vidro'], perto: 1 },
  { id: 'rampa1', p: P[3], tipo: 'rampa', nome: 'garagem', art: 'a', botao: 'Descer a garagem', falhas: ['subsolo'], nunca: 1 },
  { id: 'servico1', p: P[3], tipo: 'servico', nome: 'porta ao lado da garagem', art: 'a', botao: 'Abrir a porta', falhas: ['trancada', 'deposito'], perto: 1 },
  { id: 'dourado', p: P[4], tipo: 'hall', nome: 'Dourado da Barra', art: 'o', botao: 'Entrar no prédio', falhas: ['elevador', 'corrente', 'vidro'] },
  { id: 'pontal', p: P[5], tipo: 'externa', nome: 'escada do Edifício Pontal', art: 'a', botao: 'Subir a escada', falhas: ['ferrugem'] },
  { id: 'obra', p: P[6], tipo: 'obra', nome: 'obra', art: 'a', botao: 'Entrar na obra', falhas: ['desaba'] },
  // os dois mais ao sul nunca salvam: da cadeira não dá tempo de chegar lá (alcance.mjs)
  { id: 'aco', p: P[7], tipo: 'aco', nome: 'Residencial Laranjeiras', art: 'o', botao: 'Abrir a porta de aço', falhas: ['trancada', 'deposito'], nunca: 1 },
  { id: 'mercado', p: P[8], tipo: 'loja', nome: 'Mercado da Orla', art: 'o', botao: 'Entrar no mercado', falhas: ['terreo'], nunca: 1 },
  { id: 'rampa2', p: P[9], tipo: 'rampa', nome: 'garagem', art: 'a', botao: 'Descer a garagem', falhas: ['subsolo'], nunca: 1 },
  { id: 'servico2', p: P[9], tipo: 'servico', nome: 'porta ao lado da garagem', art: 'a', botao: 'Abrir a porta', falhas: ['trancada', 'deposito'], nunca: 1 }];
for (const a of ABRIGOS) { const s = a.p.s, w = a.p.w; Object.assign(a, { s, w, ...{ hall: { x: s, r: 2.6 }, loja: { x: s, r: 2.4 }, rampa: { x: s - 1, r: 3.6 }, servico: { x: s + 7.5, r: 2.4 }, externa: { x: s + 9.2, r: 3.4 }, obra: { x: s, r: 2.4 }, aco: { x: s - 3.3, r: 2.2 } }[a.tipo], z: a.tipo === 'externa' ? z0 - 2.2 : z0 }); }
let antes = '';
export function sorteia(rnd = Math.random) {
  const um = L => L[rnd() * L.length | 0]; let S; const pe = ABRIGOS.filter(a => a.perto), lo = ABRIGOS.filter(a => !a.perto && !a.nunca);
  for (let i = 0; i < 20; i++) { const a = um(pe), b = um(pe.filter(o => o !== a)), c = um(lo); S = rnd() < .55 ? [a, b, c] : [a, c]; if (S.map(o => o.id).sort().join() !== antes) break; } antes = S.map(o => o.id).sort().join();
  for (const a of ABRIGOS) { a.fim = S.includes(a) ? 'escada' : um(a.falhas); a.tentou = 0; } return S;
}
export const acha = J => { let m = null, d = 1e9; for (const a of ABRIGOS) { const dx = Math.abs(J.x - a.x), dz = a.z - J.z; if (dx < a.r && dz < (a.tipo === 'externa' ? 2.6 : 3.4) && dx < d && !(a.tentou && a.fim === 'trancada')) { m = a; d = dx; } } return m; };
// [título, o que aconteceu, a pista]
const nm = a => a.art + ' ' + a.nome, em = a => (a.art === 'o' ? 'no ' : 'na ') + a.nome;
export const TEXTO = {
  escada: a => ['Você sobreviveu', a.tipo === 'externa' ? 'A escada levava até o alto do prédio, acima da altura da onda.' : 'A escada estava livre e levava para cima. O concreto aguentou, e a onda passou lá embaixo.', a.tipo === 'externa' ? 'degraus inteiros e a luz verde acesa.' : 'a placa verde acesa e a porta da escada aberta.'],
  elevador: () => ['O elevador parou no meio do caminho', 'A água derrubou a energia e a cabine encheu. Em emergência, use sempre a escada.', 'a placa da escada estava apagada e só o elevador estava aberto.'],
  corrente: () => ['A porta da escada estava acorrentada', 'Você ficou preso no térreo quando a onda quebrou os vidros.', 'a placa verde estava acesa, mas havia uma corrente na porta.'],
  vidro: () => ['Os vidros não seguraram a água', 'O térreo não tinha saída para cima e foi tomado em segundos.', 'as luzes piscavam e entulho tapava a porta da escada.'],
  terreo: () => ['Não havia andar de cima', 'O mercado é baixo e ficou inteiro debaixo d’água. Procure prédios altos.', 'só existe o térreo: não há prédio em cima da loja.'],
  subsolo: () => ['A garagem encheu primeiro', 'A água desce para o ponto mais baixo. Subsolo nunca é abrigo em um tsunami.', 'a água já escorria pela rampa.'],
  ferrugem: () => ['A escada não aguentou', 'O metal enferrujado se soltou da parede com a pancada da água.', 'manchas de ferrugem e a fita de interditado.'],
  desaba: () => ['A obra desabou', 'As colunas ainda não estavam prontas para receber tanta força.', 'rachaduras nas colunas e escoras de madeira.'],
  deposito: () => ['Era um depósito sem saída', 'A porta fechou, mas a água entrou pelas frestas até o teto.', 'dentro estava escuro, sem placa e sem degraus.'] };
export const lista = S => S.map(em).join(S.length > 2 ? ', ' : ' e ').replace(/, ([^,]*)$/, ' e $1');
