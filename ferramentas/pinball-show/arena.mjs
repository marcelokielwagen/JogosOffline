// Teste da Arena (2º andar da Mesa dos Dragões): node arena.mjs pasta movel|pc qualidade
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , pasta, modo = 'movel', q = '3'] = process.argv, m = modo === 'movel', p = await abrir({ w: m ? 390 : 1280, h: m ? 844 : 900, dpr: m ? 2 : 1, movel: m, url: `/jogos/pinball-show/index.html?manifest&mesa=dragoes&qualidade=${q}` });
let falhas = 0; const ok = (n, c, x = '') => { if (!c) falhas++; console.log(modo, c ? 'OK   ' : 'FALHA', n, c ? '' : x); }, J = e => p.av(`(()=>{const {F,X,L,COMETA}=__pinball;${e}})()`), ate = async (e, s) => { const t = Date.now(); while (Date.now() - t < s * 1000) { if (await J('return !!(' + e + ')')) return true; await dorme(50); } return false; };
const poe = (x, y, vx, vy, andar = 0) => J(`F.bolas.length=1;Object.assign(F.bolas[0],{trilha:null,naMola:false,sozinha:0,presa:0,andar:${andar},tempoVaranda:0,ignora:0,x:${x},y:${y},z:${andar ? 110 : 0},vx:${vx},vy:${vy},vz:0})`);
await p.av('localStorage.setItem("jo:pinballShow",JSON.stringify({melhor:2000000,jogos:1}))'); await p.recarregar(); await dorme(400); for (let i = 0; i < 200 && !(await p.av('!!window.__pinball').catch(() => 0)); i++) await dorme(100); await dorme(800);
await p.av('document.getElementById("jogar").click()'); await dorme(1500);
for (const [n, x] of [['costas', 85], ['cauda', 285]]) { await poe(x, 575, 0, -1250); ok(`rampa ${n} leva até a arena`, await ate('F.bolas.some(b=>b.andar===1&&!b.trilha)', 6), JSON.stringify(await J('return F.bolas.map(b=>[b.x|0,b.y|0,b.andar,b.trilha&&b.trilha.nome])'))); }
await p.foto(`${pasta}/${modo}-arena-luta.png`);
for (const [i, x] of [[0, 100], [1, 185], [2, 270]]) { let foi = false; for (let k = 0; k < 4 && !foi; k++) { await poe(x, 80, 0, -500, 1); foi = await ate(`X.golpe||L.ALVOS.filter(a=>a.grupo==='armas')[${i}].aceso`, .6); } ok(['espada', 'escudo', 'lança'][i] + ' acende', foi); }
ok('3 armas dão o golpe do guerreiro', await J('return X.golpe')); await dorme(300); await p.foto(`${pasta}/${modo}-arena-armado.png`);
const antes = await J('return COMETA.batidas'); let bateu = false; for (let k = 0; k < 8 && !bateu; k++) { const [x, y] = await J('return [COMETA.x+COMETA.vx*.1,COMETA.y+40]'); await poe(x, y, 0, -500, 1); bateu = await ate(`COMETA.batidas>${antes}||!COMETA.vivo`, .5); } ok('bola acerta o dragão e vale 2', bateu && (await J('return !COMETA.vivo||COMETA.batidas')) !== antes + 1);
for (let k = 0; k < 40 && (await J('return COMETA.vivo')); k++) { const [x, y] = await J('return [COMETA.x+COMETA.vx*.1,COMETA.y+40]'); await poe(x, y, 0, -500, 1); await dorme(300); } ok('golpes derrubam o dragão', !(await J('return COMETA.vivo'))); await dorme(350); await p.foto(`${pasta}/${modo}-arena-abatido.png`);
await poe(185, 175, -30, 120, 1); ok('quem cai da arena volta à mesa', await ate('F.bolas.some(b=>!b.andar&&!b.trilha&&b.y>700)', 6), JSON.stringify(await J('return F.bolas.map(b=>[b.x|0,b.y|0,b.andar])')));
await J('COMETA.volta=0'); ok('o dragão volta', await ate('COMETA.vivo&&COMETA.precisa===5', 2));
ok('sem erros', !p.erros.length, [...new Set(p.erros)].slice(0, 3).join('\n').slice(0, 900)); console.log(modo, 'falhas', falhas); p.fim();
