// Fotos dos climas: node clima.mjs pasta [celular]  (nível 2 = noite chuvosa, nível 4 = tempestade, com raio)
import { abrir, dorme } from '../nascente/nav.mjs';
const [d, cel] = process.argv.slice(2), movel = !!cel, p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 760, movel, url: '/jogos/hushbell/index.html#manifest' });
await dorme(2500);
for (const i of [1, 3]) {
  await p.av(`__hushbell.irPara(${i})`); for (let k = 0; k < 60 && !(await p.av('!__hushbell.viagem && __hushbell.nivel===' + i)); k++) await dorme(150); await dorme(2500);
  await p.foto(`${d}/${movel ? 'c' : ''}clima${i + 1}.png`);
  if (i === 3) { await p.av('__hushbell.dispararRaio(true)'); await dorme(210); await p.foto(`${d}/${movel ? 'c' : ''}raio.png`); }
}
console.log(await p.av(`[__hushbell.clima&&__hushbell.clima.id, __hushbell.U.uChuva.value.toFixed(2)]`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
