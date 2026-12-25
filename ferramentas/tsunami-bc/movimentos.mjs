// Vitrine dos movimentos gravados, 12 quadros por linha.  node movimentos.mjs <foto.png> anda,trota,corre,rola
import { abrir, dorme } from './nav.mjs'; const p = await abrir({ w: 1800, h: 900, url: '/ferramentas/tsunami-bc/movimentos.html?m=' + process.argv[3] }); await dorme(1200); await p.foto(process.argv[2]); console.log(p.erros); p.fim();
