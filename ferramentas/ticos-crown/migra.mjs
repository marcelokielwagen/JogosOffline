// Teste da migração do progresso antigo (v3 com 18 níveis e v4 com 68, com Arremesso) para a ordem atual (os 64 primeiros continuam no mesmo lugar; depois vieram os 236 novos).   node migra.mjs
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 390, h: 844, movel: true, dpr: 1, url: '/jogos/ticos-crown/index.html#manifest' }), av = p.av;
const pronto = async () => { for (let k = 0; k < 200 && !await av('!!window.__pronto').catch(() => 0); k++) await dorme(200); }; await pronto();
async function caso(nome, save) {
  await av(`localStorage.setItem('tico:v1', ${JSON.stringify(JSON.stringify(save))})`); await av('Storage.prototype.setItem=()=>{};location.reload()'); await dorme(800); await pronto();
  console.log(nome, await av('JSON.stringify({v:__tico.S.v,nivel:__tico.S.nivel,est:__tico.S.estrelas,baus:__tico.S.baus,tot:__tico.NIVEIS?__tico.NIVEIS.length:null})'));
}
const base = { v: 3, moedas: 700, vidas: 5, reforcos: { martelo: 1, flecha: 1, canhao: 1 } };
await caso('v3 meio (parou no 7, baú 5 aberto):', { ...base, nivel: 7, estrelas: { 1: 3, 2: 2, 3: 3, 4: 1, 5: 2, 6: 3 }, baus: { 5: true } });
await caso('v3 fim (venceu o 18):', { ...base, nivel: 18, estrelas: { 1: 3, 17: 2, 18: 3 }, baus: { 5: true, 10: true, 15: true } });
await caso('v3 zerado:', { ...base, nivel: 1, estrelas: {} });
const b4 = { ...base, v: 4 };
await caso('v4 parou no 16 (arremesso 15 vencido, 7 vencido):', { ...b4, nivel: 16, estrelas: { 1: 3, 7: 2, 8: 3, 15: 1, 14: 3 }, baus: { 6: true, 13: true } });
await caso('v4 parou no arremesso 23 (vira o próximo):', { ...b4, nivel: 23, estrelas: { 22: 2 }, baus: { 6: true } });
await caso('v4 fim (68):', { ...b4, nivel: 68, estrelas: { 68: 3, 33: 3 }, baus: { 6: true, 13: true, 23: true, 33: true } });
const b5 = { ...base, v: 5 }, cheio = Object.fromEntries(Array.from({ length: 64 }, (_, i) => [i + 1, 1 + i % 3]));
await caso('v5 parou no 30:', { ...b5, nivel: 30, estrelas: { 1: 3, 29: 2 }, baus: { 8: true } });
await caso('v5 venceu os 64 (deve abrir o 65):', { ...b5, nivel: 64, estrelas: cheio, baus: { 8: true, 62: true } });
await caso('v5 no 64 sem vencer (fica no 64):', { ...b5, nivel: 64, estrelas: { 63: 1 }, baus: {} });
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
