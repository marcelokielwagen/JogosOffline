// Fotos para a capa: node capa-foto.mjs pasta esporte   (depois montar com capa.py)
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , d, n] = process.argv, i = +n, p = await abrir({ w: 1440, h: 1000, url: '/jogos/sport-games/index.html?q=2#manifest' }), B = ['#jogar', '#hjogar', '#bjogar'][i];
const av = s => p.av(s).catch(e => 'ERRO ' + e.message.slice(0, 600)); for (let k = 0; k < 100 && !(await p.av('!!window.__surf').catch(() => 0)); k++) await dorme(250);
await p.av(`document.querySelectorAll('.esp')[${i}].click();document.querySelector('${B}').click()`); for (let k = 0; k < 160 && !(await p.av(`!!window.__jogo&&__jogo.J.inp&&['pronto'].includes(__jogo.J.mode||__jogo.J.modo)&&!!document.querySelector('${['#sel', '#hsel', '#bsel'][i]}').hidden`).catch(() => 0)); k++) await dorme(150);
const tomadas = [
  [['surf', 'S.emTubo&&S.tubo>1.6', 0, null]],
  [['skate', "S.modo==='ar'&&S.ar.t>.55&&(S.ar.grab||S.ar.pega||S.inp.grab)", 0, null]],
  [['bmx', "A&&A.pose==='can'&&A.poseT>.25", 1, '[J.x+3.1,J.y-.55,J.z+3.0,J.x+.1,J.y+.72,J.z]'], ['bmx2', "A&&A.pose==='nh'&&A.poseT>.2", 1, '[J.x+3.4,J.y-.7,J.z-2.6,J.x+.1,J.y+.78,J.z]']],
][i];
console.log(await av(`(async()=>{const J=__jogo.J,C=__surf.cena,M=C.M,rp=M.passo.bind(M);M.passo=()=>{};for(const e of document.querySelectorAll('#hud,#ctl,#tres>*:not(canvas),#aviso,.tela'))if(!e.contains(document.querySelector('#c3')))e.style.opacity=0;const rb=${i ? `(await import('./js/robos.js')).ROBOS['${['', 'halfpipe', 'bmx'][i]}']` : `(await import('./js/surf.js')).robo`},mm={hab:.9};J.on.fim=()=>{};const ca=M.camera.atualiza.bind(M.camera);
window.vai=(q,tema,cam)=>{M.camera.atualiza=ca;if(tema&&J.idx!==tema)J.comecar(J.dif,tema);const rd=M.V.render;const f=new Function('S','A','return '+q);let n=0;while(n++<60*70){const m=J.mode||J.modo;if(m==='parado')J.comecar(J.dif,J.idx);if((J.mode||J.modo)==='pronto')J.soltar();${i ? 'rb(J,mm)' : 'rb(J,1/60,1)'};if(${i === 2}&&J.ar){const c=q.includes("'can'")?1:0;J.inp.x=c;J.inp.y=0;const g=J.ar.t>.15;if(g&&!window.g0)J.aperta('B');J.inp.grab=window.g0=g}M.V.render=()=>{};rp(1/60);if(f(J,J.ar))break}
if(cam){const v=new Function('J','return '+cam)(J),K=M.camera.cam;M.camera.atualiza=()=>{K.position.set(v[0],v[1],v[2]);K.fov=42;K.lookAt(v[3],v[4],v[5]);K.updateProjectionMatrix()}}M.V.render=rd;rp(1/600);return n};return 'ok'})()`));
for (const [nome, q, tema, cam] of tomadas) { console.log(nome, await av(`vai(${JSON.stringify(q)},${tema},${JSON.stringify(cam)})`)); await dorme(150); await p.foto(`${d}/${nome}.png`); } console.log([...new Set(p.erros)].filter(e => !/X4000/.test(e)).join('\n').slice(0, 900) || 'sem erros'); p.fim();
