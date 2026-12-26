// Os 15 abrigos da avenida e o sorteio de cada partida. Poucos salvam; o resto falha por um motivo real, sempre com uma pista visível.
// Desfechos: escada = salva. Os outros (menos "trancada") terminam com a água entrando.
import { Z } from '../cena/mundo.js';
import { TERREO } from '../cena/predios.js';
const P = s => TERREO.find(p => p.s === s), z0 = Z.predios;   // cada prédio é achado pela posição na avenida
export const ABRIGOS = [
  { id: 'flat', p: P(-177), tipo: 'hall', nome: 'Flat Barra Norte', art: 'o', botao: 'Entrar no flat', falhas: ['elevador', 'corrente', 'vidro'], perto: 1 },
  { id: 'hotel', p: P(-150), tipo: 'hall', nome: 'Hotel Maré Alta', art: 'o', botao: 'Entrar no hotel', falhas: ['elevador', 'corrente', 'vidro'], perto: 1 },
  { id: 'escadaH', p: P(-150), x: -135, tipo: 'externa', nome: 'escada de fora do Hotel Maré Alta', art: 'a', botao: 'Subir a escada', falhas: ['ferrugem'], perto: 1 },
  { id: 'azul', p: P(-118), tipo: 'hall', nome: 'Azul Infinito', art: 'o', botao: 'Entrar no prédio', falhas: ['elevador', 'corrente', 'vidro'], perto: 1 },
  { id: 'anexo', p: P(-100), x: -100, tipo: 'servico', nome: 'Torre de Serviço', art: 'a', botao: 'Abrir a porta', falhas: ['trancada', 'deposito'], perto: 1 },
  { id: 'moda', p: P(-84), tipo: 'loja', nome: 'Moda Praia Sul', art: 'a', botao: 'Entrar na loja', falhas: ['corrente', 'vidro'], perto: 1 },
  { id: 'rampa1', p: P(-38), tipo: 'rampa', nome: 'garagem', art: 'a', botao: 'Descer a garagem', falhas: ['subsolo'], nunca: 1 },
  { id: 'servico1', p: P(-38), tipo: 'servico', nome: 'porta ao lado da garagem', art: 'a', botao: 'Abrir a porta', falhas: ['trancada', 'deposito'], perto: 1 },
  { id: 'dourado', p: P(-4), tipo: 'hall', nome: 'Dourado da Barra', art: 'o', botao: 'Entrar no prédio', falhas: ['elevador', 'corrente', 'vidro'] },
  { id: 'pontal', p: P(30), tipo: 'externa', nome: 'escada do Edifício Pontal', art: 'a', botao: 'Subir a escada', falhas: ['ferrugem'] },
  { id: 'obra', p: P(84), tipo: 'obra', nome: 'obra', art: 'a', botao: 'Entrar na obra', falhas: ['desaba'] },
  { id: 'aco', p: P(114), tipo: 'aco', nome: 'Residencial Laranjeiras', art: 'o', botao: 'Abrir a porta de aço', falhas: ['trancada', 'deposito'], nunca: 1 },
  { id: 'mercado', p: P(144), tipo: 'loja', nome: 'Mercado da Orla', art: 'o', botao: 'Entrar no mercado', falhas: ['terreo'], nunca: 1 },
  { id: 'rampa2', p: P(174), tipo: 'rampa', nome: 'garagem', art: 'a', botao: 'Descer a garagem', falhas: ['subsolo'], nunca: 1 },
  { id: 'servico2', p: P(174), tipo: 'servico', nome: 'porta ao lado da garagem', art: 'a', botao: 'Abrir a porta', falhas: ['trancada', 'deposito'], nunca: 1 }];   // a porta de aço e a última ficam longe demais da cadeira (alcance.mjs)
for (const a of ABRIGOS) { const s = a.p.s, w = a.p.w, xf = a.x; Object.assign(a, { s, w, ...{ hall: { x: s, r: 2.6 }, loja: { x: s, r: 2.4 }, rampa: { x: s - 1, r: 3.6 }, servico: { x: s + 7.5, r: 2.4 }, externa: { x: s + 9.2, r: 5.2 }, obra: { x: s, r: 2.4 }, aco: { x: s - 3.3, r: 2.2 } }[a.tipo], z: a.tipo === 'externa' ? z0 - 2.2 : z0 }); if (xf !== undefined) a.x = xf; }
let antes = '';
export function sorteia(rnd = Math.random) {
  // salvam 3 ou 4 dos 7 perto da cadeira e mais 1 ou 2 dos distantes
  const um = L => L[rnd() * L.length | 0], tira = (L, n) => { const R = L.slice(); while (R.length > n) R.splice(rnd() * R.length | 0, 1); return R; }; let S; const pe = ABRIGOS.filter(a => a.perto), lo = ABRIGOS.filter(a => !a.perto && !a.nunca);
  for (let i = 0; i < 20; i++) { S = [...tira(pe, rnd() < .5 ? 4 : 3), ...tira(lo, rnd() < .5 ? 2 : 1)]; if (S.map(o => o.id).sort().join() !== antes) break; } antes = S.map(o => o.id).sort().join();
  for (const a of ABRIGOS) { a.fim = S.includes(a) ? 'escada' : um(a.falhas); a.tentou = 0; } return S;
}
export const acha = J => { let m = null, d = 1e9; for (const a of ABRIGOS) { const dx = Math.abs(J.x - a.x), dz = a.z - J.z; if (dx < a.r && dz < (a.tipo === 'externa' ? 2.6 : 3.4) && dx < d && !(a.tentou && a.fim === 'trancada')) { m = a; d = dx; } } return m; };
// [título, o que aconteceu, a pista]
const nm = a => a.art + ' ' + a.nome, em = a => (a.art === 'o' ? 'no ' : 'na ') + a.nome;
export const TEXTO = {
  escada: a => ['Você sobreviveu', a.tipo === 'externa' ? 'A escada levava até o alto do prédio, acima da altura da onda.' : 'A escada estava livre e levava para cima. O concreto aguentou, e a onda passou lá embaixo.', a.tipo === 'externa' ? 'degraus inteiros e a luz verde acesa.' : 'a placa verde acesa e a porta da escada aberta.'],
  jetski: () => ['Você surfou o tsunami', 'Encarou a parede de água de frente, passou por cima e pulou para o prédio antes da pancada.', 'de frente e com velocidade, o jet ski sobe. De lado ou parado, ele vira.'],
  iate: a => ['Você escapou de ' + ['bicicleta', 'patinete', 'moto elétrica', 'carro'][a?.veiculo ?? 1], 'Correu a orla inteira na frente da onda e subiu no Iate House, os prédios mais altos do canto sul.', `a onda bate primeiro no norte. Quem sai cedo e ${a?.veiculo === 3 ? 'não tira o pé do acelerador' : 'usa o turbo'} chega antes dela.`],
  voo: () => ['Você voou por cima do tsunami', 'De parapente, viu a onda passar inteira lá embaixo e a cidade virar mar.', 'o vento da onda levanta o parapente. Quem já está voando passa por cima dela.'],
  unipraias: () => ['Rota secreta: você chegou ao Unipraias', 'De parapente, cruzou a orla inteira e pousou no alto do morro do bondinho. Lá de cima, a onda parece pequena.', 'o vento sopra para o sul, e a pista laranja fica ao lado da estação do alto.'],
  terraco: a => ['Você pousou a salvo no terraço', 'Lá do alto, a onda passou longe dos seus pés.', 'pousar em prédio alto vale tanto quanto subir a escada, e ninguém tranca o terraço.'],
  elevador: () => ['O elevador parou no meio do caminho', 'A água derrubou a energia e a cabine encheu. Em emergência, use sempre a escada.', 'a placa da escada estava apagada e só o elevador estava aberto.'],
  corrente: () => ['A porta da escada estava acorrentada', 'Você ficou preso no térreo quando a onda quebrou os vidros.', 'a placa verde estava acesa, mas havia uma corrente na porta.'],
  vidro: () => ['Os vidros não seguraram a água', 'O térreo não tinha saída para cima e foi tomado em segundos.', 'as luzes piscavam e entulho tapava a porta da escada.'],
  terreo: () => ['Não havia andar de cima', 'O mercado é baixo e ficou inteiro debaixo d’água. Procure prédios altos.', 'só existe o térreo: não há prédio em cima da loja.'],
  subsolo: () => ['A garagem encheu primeiro', 'A água desce para o ponto mais baixo. Subsolo nunca é abrigo em um tsunami.', 'a água já escorria pela rampa.'],
  ferrugem: () => ['A escada não aguentou', 'O metal enferrujado se soltou da parede com a pancada da água.', 'manchas de ferrugem e a fita de interditado.'],
  desaba: () => ['A obra desabou', 'As colunas ainda não estavam prontas para receber tanta força.', 'rachaduras nas colunas e escoras de madeira.'],
  deposito: () => ['Era um depósito sem saída', 'A porta fechou, mas a água entrou pelas frestas até o teto.', 'dentro estava escuro, sem placa e sem degraus.'] };
export const lista = S => { const L = S.filter(a => a.perto).slice(0, 3).map(em), n = S.length - L.length; return L.slice(0, -1).join(', ') + ' ou ' + L[L.length - 1] + (n > 0 ? ` (e em mais ${n === 1 ? 'um lugar' : n + ' lugares'})` : ''); };
