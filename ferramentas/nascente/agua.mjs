// Fotos de perto e de longe, e peso de cada quadro: node agua.mjs <pasta> <nome> <página> fase:zoom[:n] ...  (n = câmera da abertura, na nascente)   (página: caminho a partir da raiz)
// zoom 1 = tabuleiro inteiro; o peso é medido na 1ª fase, em celular simulado (412x892, tela 2x), já com a água correndo.
import { writeFileSync } from 'node:fs'; import { abrir, dorme } from './nav.mjs';
const [, , pasta, nome, pagina, ...itens] = process.argv;
const p = await abrir({ w: 412, h: 892, movel: true, dpr: 2, url: '/' + pagina + '#semescolha' });
await p.av('window.requestAnimationFrame=f=>setTimeout(()=>f(0),1e6),document.getElementById("veu").style.display="none"');
for (const it of itens) {
  const [f, z] = it.split(':').map(Number), nasc = it.endsWith(':n');
  await p.av(`(()=>{const N=__nascente;N.salvo.dif=1;N.salvo.andamento={};N.J.estado='jogando';N.J.fim=false;N.J.onda=0;N.montar(${f - 1});N.J.estado='jogando';N.J.surgir=1;N.Cam.parar();N.Cam.trocar('frente');N.resolver();
    for(let t=0;t<9;t+=.07)N.passo(.07);N.Cam.deriva=0;N.Cam.quer.az=0;for(const n in N.Cam.quer)N.Cam[n]=N.Cam.quer[n];N.camera.zoom=${z};N.camera.updateProjectionMatrix();N.Cam.deriva=0;if(${nasc}){N.Cam.abrir(N.J.F.celulas.find(c=>c.tipo==='nascente'));N.Cam.intro.segura=1e6;}for(let i=0;i<8;i++)N.passo(.03);document.querySelectorAll('.fim,.barra,.aviso').forEach(e=>e.style.visibility='hidden')})()`);
  const r = await p.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); writeFileSync(`${pasta}/${nome}-${f}-${z}${nasc ? 'n' : ''}.jpg`, Buffer.from(r.data, 'base64'));
  const ms = await p.av(`(()=>{const N=__nascente,g=N.R.getContext(),b=new Uint8Array(4),fim=()=>g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);const v=[];for(let i=0;i<60;i++){const t=performance.now();N.passo(.016);fim();v.push(performance.now()-t);}v.sort((a,b)=>a-b);return v[30].toFixed(2)})()`);
  console.log(nome, 'fase', f, 'zoom', z, 'quadro', ms, 'ms');
}
console.log(nome, 'erros:', [...new Set(p.erros)].slice(0, 4).join('\n') || 'nenhum'); p.fim();
