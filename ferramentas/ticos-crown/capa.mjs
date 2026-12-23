// Gera a capa do cartão (720x900): o Rei Amaldiçoado no pátio, com o corvo, e as joias.   node capa.mjs pasta [gravar]
import { writeFileSync } from 'node:fs'; import { abrir, dorme } from '../nascente/nav.mjs';
const [d, grava] = process.argv.slice(2), p = await abrir({ w: 360, h: 450, dpr: 2, url: '/jogos/ticos-crown/index.html#manifest' }), av = p.av; for (let k = 0; k < 80 && !await av('!!window.__pronto').catch(() => 0); k++) await dorme(200);
await av(`Storage.prototype.setItem=()=>{};__tico.S.vidas=5;__tico.S.nivel=22;__tico.abrirNivel(3)`); await dorme(300); await av('__tico.comecarNivel()'); for (let k = 0; k < 80 && !await av('__tico.T.ativo'); k++) await dorme(200);
await av(`(()=>{const e=document.createElement('style');e.textContent='body>*:not(canvas){visibility:hidden!important}';document.head.append(e);const t=__tico,L=t.L;
  L.rei={x:22,y:4,w:360,h:262};L.tab={x:-46,y:232,w:452,h:586};t.Rei.enquadrar(L.rei,'busto');t.enquadrarTab();t.Patio.enquadrar(360,450,.6);t.T.ativo=false;t.Rei.base('normal');t.Rei.calor(.6);
  for(const [r,c,tp] of [[1,2,'fh'],[2,7,'disco'],[3,5,'din']]){const k=t.celula(r,c);if(k.gema)k.gema.mesh.parent.remove(k.gema.mesh);t.novaGema(k,0,tp);}t.Patio.calor(1);})()`);
await dorme(900); await av(`(()=>{const t=__tico;t.Rei.calor(.6);t.Patio.calor(1);})()`); await dorme(500);
const q = await p.cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(d + '/capa.png', Buffer.from(q.data, 'base64'));
if (grava) { const r = await p.cmd('Page.captureScreenshot', { format: 'webp', quality: 88 }); writeFileSync('C:/Users/Minhoca/Projetos/JogosOffline/capas/ticos-crown.webp', Buffer.from(r.data, 'base64')); console.log('gravada', r.data.length * .75 / 1024 | 0, 'KB'); }
console.log('erros:', p.erros.join('\n') || 'nenhum'); p.fim();
