// Vitrine das poses.  node bonecos.mjs <foto.png> [giro]
import { abrir, dorme } from './nav.mjs'; const p = await abrir({ w: 1800, h: 900, url: '/ferramentas/tsunami-bc/bonecos.html?g=' + (process.argv[3] || 0) }); await dorme(2500); await p.foto(process.argv[2]); console.log(await p.av('JSON.stringify([jogo.tri,jogo.v])'), p.erros); p.fim();
