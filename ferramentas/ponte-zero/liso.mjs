// joga pelo laço real do jogo (rAF trocado por relógio controlado) em 60/90/120 Hz e mede o tremido do pelotão; confere também que desfazer não muda as regras
const { abrir, dorme } = await import('./nav.mjs');
const n = await abrir({ w: 412, h: 860, movel: true, dpr: 1 });
try { await n.av('window.pronto');
 const r = await n.av(`(()=>{const raf=window.requestAnimationFrame,out=[];let fn=null,agora=performance.now()+1000;jogo.pause();window.requestAnimationFrame=f=>{fn=f;return 1};const pn=performance.now.bind(performance);
  for(const hz of [60,90,120]){jogo.escolher(0);jogo.comecar();performance.now=()=>agora;jogo.resume();const C=jogo.cena,S=jogo.sim,V=C.V.constructor;let pos=[],zum=[],tiro=[],ant=C.quadro,fora=0;
   C.quadro=function(dt,S2){ant.call(this,dt,S2);const s=S2.soldados[0],p=new V(s.x,0,-s.d).project(this.cam);pos.push(p.y*430);const z=S2.zumbis[0];zum.push(z?[z.id,z.d]:null)};
   for(let i=0;i<hz*6;i++){const antes=[S.d];agora+=1000/hz*(1+(Math.random()-.5)*.1);const f=fn;f(agora);if(S.d<antes[0]-1e-9)fora++}
   delete C.quadro;jogo.pause();performance.now=pn;const d=[];for(let i=hz*3|0;i<pos.length;i++)d.push(Math.abs(pos[i]-pos[i-1]));const vz=[];for(let i=1;i<zum.length;i++)if(zum[i]&&zum[i-1]&&zum[i][0]===zum[i-1][0])vz.push(zum[i-1][1]-zum[i][1]);const m=vz.reduce((a,b)=>a+b,0)/vz.length;
   out.push({hz,'pelotão px/quadro':+(d.reduce((a,b)=>a+b)/d.length).toFixed(2),max:+Math.max(...d).toFixed(2),'zumbi variação %':Math.round(Math.sqrt(vz.reduce((a,b)=>a+(b-m)**2,0)/vz.length)/m*100),'regra andou para trás':fora,d:+S.d.toFixed(2)})}
  window.requestAnimationFrame=raf;return out})()`); console.table(r);
 console.log('trava de zoom:', await n.av('!!window.__travaZoom'), await n.av(`document.querySelector('meta[name=viewport]').content`));
} catch (e) { console.log('ERRO', e.message); } console.log(n.erros.slice(0, 4).join('\n') || 'sem erros'); n.fim();
