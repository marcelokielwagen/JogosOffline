// Vitrine dos carros.  node carros.mjs <foto.png> [parâmetros: g=giro, p=carro de perto, leve]
import { abrir, dorme } from './nav.mjs'; const p = await abrir({ w: 1700, h: 800, url: '/ferramentas/tsunami-bc/carros.html?' + (process.argv[3] || '') }); await dorme(600); await p.foto(process.argv[2]); console.log(await p.av('JSON.stringify(jogo.tri)'), p.erros.slice(0, 4)); p.fim();
