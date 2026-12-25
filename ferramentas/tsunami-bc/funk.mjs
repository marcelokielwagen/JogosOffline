// Volume real do funk na saída do jogo, por distância do carro vinho.  node funk.mjs
import { abrir, dorme } from './nav.mjs'; const p = await abrir({ w: 480, h: 270 });
await p.av("jogo.pular();document.getElementById('bComecar').click();1"); await p.av('jogo.som.pronto.then(()=>1)'); await dorme(1500);
await p.av("window.an=jogo.som.saida.context.createAnalyser();an.fftSize=32768;jogo.som.saida.connect(an);window.nv=()=>{const d=new Float32Array(32768);an.getFloatTimeDomainData(d);let s=0,m=0;for(const v of d){s+=v*v;m=Math.max(m,Math.abs(v))}return[Math.sqrt(s/32768),m]};1");
console.log(await p.av('jogo.som.saida.context.state')); for (const [x, z] of [[-89, 98], [-89, 90], [-89, 78], [-70, 78], [-50, 78], [-20, 78], [-89, 40]]) { await p.av(`jogo.ir(${x},${z},0);1`); await dorme(1600); const a = []; for (let i = 0; i < 4; i++) { a.push(await p.av('nv()')); await dorme(350); } console.log(x, z, 'funk a', await p.av("jogo.M.funk.d.toFixed(0)+' m, volume '+(jogo.som.funk||0).toFixed(3)"), 'força', (a.reduce((s, v) => s + v[0], 0) / 4).toFixed(3), 'pico', Math.max(...a.map(v => v[1])).toFixed(2)); }
console.log(p.erros.slice(0, 3)); p.fim();
