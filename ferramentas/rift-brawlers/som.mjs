// Testa a trilha e os efeitos: cada tema toca e tem volume.   node som.mjs
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 960, h: 540, url: '/jogos/rift-brawlers/index.html#manifest' }); await dorme(1000);
await p.clique(480, 270); await dorme(800);
const med = async () => { let m = 0; for (let i = 0; i < 8; i++) { m = Math.max(m, await p.av('RB.SFX.medir()')); await dorme(120); } return m.toFixed(3); };
console.log('menu', await p.av('RB.SFX.tema'), await med());
for (const [f, nome] of [[0, 'cyber'], [1, 'selva'], [2, 'estrada'], [3, 'fortaleza']]) {
  await p.av(`(RB.G.trans=null,RB.G.scene='select',RB.G.sel=0,RB.prs.ok=1,1)`); await dorme(300);
  await p.av(`(RB.G.trans=null,RB.startFase(${f}),RB.G.trans=null,RB.G.banner=null,1)`); await dorme(700);
  console.log(nome.padEnd(10), await p.av('RB.SFX.tema'), await med());
}
await p.av(`(()=>{const h=RB.hero,e=RB.mkEnemy('mutante',h.x+300,h.z);RB.EN.push(e);return 1})()`); await dorme(900);
console.log('chefe    ', await p.av('RB.SFX.tema'), await med());
await p.av(`(RB.G.scene='fim',1)`); await dorme(900); console.log('vitória  ', await p.av('RB.SFX.tema'), await med());
await p.av(`(RB.G.scene='over',RB.G.overT=600,1)`); await dorme(1200); console.log('game over', await p.av('RB.SFX.tema'), await med());
await p.av(`(()=>{for(const n of['soco','forte','corte','zap','whoosh','pulo','dano','queda','explosao','canhao','clang','agarra','especial','levelup','go','rugido','vidro','pagina','menu'])RB.SFX.play(n);return 1})()`);
console.log('efeitos  ', await med());
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
