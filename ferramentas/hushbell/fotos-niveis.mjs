// Uma foto de cada nível (e da tela inicial nas quatro noites).   node fotos-niveis.mjs pasta [celular] [de-ate, ex.: 1-8]
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, ...r] = process.argv.slice(2), movel = r.includes('celular'), [de, ate] = (r.find(x => /^\d+-\d+$/.test(x)) || '0-99').split('-').map(Number);
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 760, movel, url: '/jogos/hushbell/index.html#manifest' }), c = movel ? 'c' : ''; setTimeout(() => { console.log('TEMPO'); p.fim(); }, 100000).unref();
await dorme(3500); if (de === 0) { await p.foto(`${d}/${c}ini0.png`); if (!movel) for (const h of [1, 2, 3]) { await p.av(`__hushbell.mudarHora(${h},true)`); await dorme(2600); await p.foto(`${d}/ini${h}.png`); } await p.av('__hushbell.mudarHora(0,true)'); }
const NN = Math.min(ate, await p.av("__hushbell.NIVEIS.length")); for (let i = Math.max(0, de - 1); i < NN; i++) { await p.av(`__hushbell.irPara(${i})`); await dorme(400); for (let k = 0; k < 60 && await p.av('!!__hushbell.viagem'); k++) await dorme(150); await dorme(700); await p.foto(`${d}/${c}nivel${i + 1}.png`); }
console.log('erros:', [...new Set(p.erros)].join('\n').slice(0, 1500) || 'nenhum'); p.fim();
