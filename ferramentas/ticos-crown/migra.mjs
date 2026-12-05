// Teste da migração do progresso antigo (v3, 18 níveis) para a ordem nova.   node migra.mjs
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 390, h: 844, movel: true, dpr: 1, url: '/jogos/ticos-crown/index.html#manifest' }), av = p.av;
await dorme(1200);
async function caso(nome, save) {
  await av(`localStorage.setItem('tico:v1', ${JSON.stringify(JSON.stringify(save))})`); await av('Storage.prototype.setItem=()=>{};location.reload()'); await dorme(3500);
  console.log(nome, await av('JSON.stringify({v:__tico.S.v,nivel:__tico.S.nivel,est:__tico.S.estrelas,baus:__tico.S.baus,tot:__tico.NIVEIS?__tico.NIVEIS.length:null})'));
}
const base = { v: 3, moedas: 700, vidas: 5, reforcos: { martelo: 1, flecha: 1, canhao: 1 } };
await caso('meio (parou no 7, baú 5 aberto):', { ...base, nivel: 7, estrelas: { 1: 3, 2: 2, 3: 3, 4: 1, 5: 2, 6: 3 }, baus: { 5: true } });
await caso('fim (venceu o 18):', { ...base, nivel: 18, estrelas: { 1: 3, 17: 2, 18: 3 }, baus: { 5: true, 10: true, 15: true } });
await caso('zerado:', { ...base, nivel: 1, estrelas: {} });
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
