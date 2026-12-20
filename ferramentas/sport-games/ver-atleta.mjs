// Fotos do atleta: node ver-atleta.mjs pasta [quais]
import { abrir, dorme } from '../nascente/nav.mjs';
const d = process.argv[2], so = process.argv[3], p = await abrir({ w: 1500, h: 800, url: '/ferramentas/sport-games/ver-atleta.html#manifest' });
for (let i = 0; i < 40 && !(await p.av('window.pronto')); i++) await dorme(200);
const r = async (n, l, cp, al, f) => { if (so && !so.includes(n)) return; console.log(n, await p.av(`cena(${l},${cp},${al},${f})`).catch(e => e.message.slice(0, 900))); await p.foto(`${d}/${n}.png`); };
await r('a1', `[V,{...V,r:3.14},F,{...F,r:3.14},{...F,r:1.57}]`, '[0,1.3,7.6]', '[0,.95,0]', 26);
await r('a2', `[{...V,x:-.9},{...F,x:-.3},{x:.3,sexo:'ele',roupa:['moletom','calca','tenis'],cabelo:'espetado',cores:{pele:'#6b4128',cabelo:'#1a120c',camisa:'#ffb020',short:'#2b3446'}},{x:.9,sexo:'ela',roupa:['regata','short'],cabelo:'rabo',chapeu:'capacete'},{x:1.5,sexo:'ele',roupa:['short'],cabelo:'longo',r:.5},{x:-1.5,sexo:'ele',roupa:['camisa','short'],chapeu:'bone'}]`, '[0,1.75,4.4]', '[0,1.55,0]', 22);
await r('a3', `['pronto','manchete','mancheteSobe','toque','toqueSobe','impulso'].map(p=>({...V,p,r:.6}))`, '[0,1.4,9]', '[0,.95,0]', 28);
await r('a4', `['armaCortada','cortada','bloqueio','mergulho','vibra','lamenta'].map((p,i)=>({...V,p,r:.6,h:i<3?.6:0}))`, '[0,1.4,9]', '[0,1.1,0]', 30);
await r('a5', `[0,.07,.14,.21,.28,.42].map(t=>({...F,p:'correr',t,r:1.2}))`, '[0,1.4,9]', '[0,.95,0]', 28);
await r('a6', `['base','agachaBase','aereo'].map((p,i)=>({sexo:'ele',roupa:['short'],cabelo:'longo',p,x:(i-1)*1.8,r:.2})).concat([{sexo:'ela',roupa:[],macacao:'curto',cabelo:'rabo',x:3.6,p:'base'},{sexo:'ele',roupa:[],macacao:'longo',cabelo:'curto',x:-3.6}])`, '[0,1.4,9]', '[0,.95,0]', 28);
console.log([...new Set(p.erros)].join('\n').slice(0, 3000) || 'sem erros'); p.fim();
