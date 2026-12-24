// Salvamento automático (localStorage) do Sport Games. O que já estava salvo dos esportes que saíram do menu fica guardado como está.
const K = 'sportgames.v1', NIV = ['facil', 'normal', 'dificil'];
const dif = () => ({ melhorOnda: 0, melhorHeat: 0, medalha: 0, heats: 0 }), tres = x => ({ facil: dif(), normal: dif(), dificil: dif(), ...x });
const padrao = () => ({ som: true, surf: tres({ tubos: 0, aereos: 0, ondas: 0, tuboTempo: 0 }), halfpipe: tres({ manobras: 0, quedas: 0 }), mar: tres({ praias: {}, ondas: 0, ultima: 'joaquina', modo: 'sessao' }) });
const dados = padrao();
try {
  const l = JSON.parse(localStorage.getItem(K));
  if (l) for (const k in l) { if (!dados[k] || k === 'som') { dados[k] = l[k]; continue; } Object.assign(dados[k], l[k]); for (const n of NIV) dados[k][n] = Object.assign(dif(), l[k][n]); }
} catch (e) {}
export const Dados = dados;
export function salvar() { try { localStorage.setItem(K, JSON.stringify(dados)); } catch (e) {} }
