// Fotos das pistas vistas da calçada.  node pistas.mjs <pasta> <pc|celular> id:desfecho ...
import { abrir, dorme } from './nav.mjs'; const [, , pasta, modo, ...L] = process.argv, p = await abrir(modo === 'celular' ? { w: 390, h: 844, movel: true, dpr: 2 } : { w: 1200, h: 675 });
await p.av("jogo.pular();document.getElementById('bComecar').click();jogo.parado=true;jogo.V.fixar(2);Object.assign(jogo.J,{x:180,z:101,quer:0,sentado:0});jogo.roteiro.vai(30);1"); await dorme(800);
for (const c of L) { const [id, f] = c.split(':'); await p.av(`jogo.forca('${id}','${f}');{const a=jogo.ABRIGOS.find(a=>a.id==='${id}');Object.assign(jogo.J,{x:a.x,z:a.z-${'${'}0}4,yaw:3.14,pit:.05,quer:0,sentado:0,v:[0,0],tv:-1});for(let i=0;i<4;i++)jogo.passo(.01);jogo.V.render()}1`.replace('${0}', '')); await dorme(120); await p.foto(`${pasta}/z-${id}-${f}.png`); }
console.log(p.erros.slice(0, 4)); p.fim();
