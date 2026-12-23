// Confere a etapa A: toque duplo não dá zoom, visor mostra os números certos, batidas comuns não soltam círculos. node etapa-a.mjs [pasta]
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 390, h: 844, dpr: 2, movel: true, url: '/jogos/pinball-show/index.html?manifest&qualidade=5' }), pasta = process.argv[2];
for (let i = 0; i < 200 && !(await p.av('!!window.__pinball').catch(() => 0)); i++) await dorme(150);
const ok = (n, v, x = '') => console.log(v ? 'OK   ' : 'FALHA', n, x), zoom = () => p.av('visualViewport.scale');
const b = await p.av('(()=>{const r=document.getElementById("jogar").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()');
await p.toque(...b); await dorme(600); ok('botão Jogar funciona com toque', await p.av('document.getElementById("inicio").hidden'));
for (const [n, x, y] of [['mesa', 120, 500], ['visor', 150, 90], ['título', 60, 30], ['cartão', 195, 800]]) { for (let k = 0; k < 4; k++) { await p.toque(x, y); await dorme(60); } await dorme(350); const z = await zoom(); ok('toque duplo: ' + n, z <= 1.01, z); }
ok('a trava está ativa', await p.av('!!window.__travaZoom'));
await p.toque(300, 500); await dorme(100);
// eventos comuns: nenhum anel visível na cena; explosão: um
await p.av(`for(const [n,d] of [['bumper',{x:185,y:284,i:2,andar:0}],['estilingue',{x:90,y:790}],['alvo',{ax:38,bx:62,ay:135,by:135,andar:1}],['cometa',{x:185,y:448}],['chegou',{nome:'canoE'}],['volta',{}]])__pinball.cena.evento(n,d)`);
await dorme(80); ok('batidas comuns sem círculo', (await p.av('__pinball.cena.aneis()')) === 0, await p.av('__pinball.cena.aneis()'));
await p.av('__pinball.cena.evento("explosao")'); await dorme(80); ok('explosão do cometa com 1 círculo no ar', (await p.av('__pinball.cena.aneis()')) === 1);
ok('placar para leitor de tela', /\d/.test(await p.av('document.getElementById("pontos").textContent')));
if (pasta) { const v = async (n, x) => { await p.av(x); await dorme(250); const r = await p.av('(()=>{const r=document.querySelector(".painel").getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,scale:2}})()'); const f = await p.cmd('Page.captureScreenshot', { format: 'png', clip: r }); (await import('node:fs')).writeFileSync(`${pasta}/visor-${n}.png`, Buffer.from(f.data, 'base64')); };
  await v('a', '__pinball.teste(36472850)'); await v('b', '__pinball.msg("CAMINHADA ESPACIAL\\nCOMPLETA! 100.000\\nFASE 5: MISSÃO ÓRBITA",3)'); await v('c', '__pinball.msg("PONTE DE VIDRO\\n20.000",3)'); }
ok('sem erros', !p.erros.length, [...new Set(p.erros)].slice(0, 3).join(' | ')); p.fim();
