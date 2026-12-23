// Salvamento automático (localStorage) do Sport Games.
const K = 'sportgames.v1';
const dif = () => ({ melhorOnda: 0, melhorHeat: 0, medalha: 0, heats: 0 });
const dv = () => ({ torneios: 0, melhor: 0, medalha: 0, vitorias: 0, derrotas: 0 });
const padrao = () => ({ som: true, modoVolei: '2d', volei: { facil: dv(), normal: dv(), dificil: dv() }, halfpipe: { facil: dif(), normal: dif(), dificil: dif(), manobras: 0, quedas: 0 }, footbag: { facil: dif(), normal: dif(), dificil: dif(), toques: 0, maxSeq: 0 }, bmx: { facil: dif(), normal: dif(), dificil: dif(), manobras: 0, quedas: 0 }, disco: { facil: dif(), normal: dif(), dificil: dif(), pegadas: 0, maxSeq: 0 }, patins: { facil: dif(), normal: dif(), dificil: dif(), manobras: 0, quedas: 0 }, surf: { facil: dif(), normal: dif(), dificil: dif(), tubos: 0, aereos: 0, ondas: 0, tuboTempo: 0 } });
let dados = padrao();
try {
  const l = JSON.parse(localStorage.getItem(K));
  if (l && l.surf) { dados = Object.assign(padrao(), l); for (const k of ['facil', 'normal', 'dificil']) { dados.surf[k] = Object.assign(dif(), l.surf[k]); dados.volei[k] = Object.assign(dv(), l.volei && l.volei[k]); dados.halfpipe[k] = Object.assign(dif(), l.halfpipe && l.halfpipe[k]); dados.footbag[k] = Object.assign(dif(), l.footbag && l.footbag[k]); dados.bmx[k] = Object.assign(dif(), l.bmx && l.bmx[k]); dados.disco[k] = Object.assign(dif(), l.disco && l.disco[k]); dados.patins[k] = Object.assign(dif(), l.patins && l.patins[k]); } if (l.footbag) { dados.footbag.toques = l.footbag.toques || 0; dados.footbag.maxSeq = l.footbag.maxSeq || 0; } }
} catch (e) {}
export const Dados = dados;
export function salvar() { try { localStorage.setItem(K, JSON.stringify(dados)); } catch (e) {} }
