// mesma partida, mesma sorte: pelo laço do jogo (com o alisamento) e direto nas regras; têm de terminar idênticas
const { abrir } = await import('./nav.mjs'); const n = await abrir({ w: 412, h: 860, movel: true });
try { await n.av('window.pronto'); console.log(await n.av(`(()=>{const MR=Math.random,pn=performance.now.bind(performance),raf=requestAnimationFrame,out=[];const semente=()=>{let s=99;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
 const foto=S=>JSON.stringify([S.d,S.x,S.n,S.mortos,S.tempo,S.estado,S.soldados.map(s=>[s.x,s.d]),S.zumbis.map(z=>[z.x,z.d,z.y,z.vida]),S.tiros.map(t=>[t.x,t.d]),S.chefe&&[S.chefe.x,S.chefe.d,S.chefe.alt,S.chefe.vida]]);
 const novo=(k,chefe)=>{Math.random=semente();jogo.escolher(k);Math.random=semente();jogo.comecar();Math.random=MR;jogo.pause();if(chefe){jogo.sim.somar(50);jogo.sim.pularParaChefe()}return jogo.sim};
 for(const [k,ch,seg] of [[0,0,45],[4,1,25],[12,1,25],[19,0,40]]){novo(k,ch);novo(k,ch);
  let S=novo(k,ch),passos=0,p0=S.passo;S.passo=t=>{passos++;p0(t)};let fn,agora=pn()+1e5;window.requestAnimationFrame=f=>{fn=f;return 1};performance.now=()=>agora;const C=jogo.cena;C.quadro=()=>{};jogo.resume();for(let i=0;i<120*seg;i++){agora+=1000/120;fn(agora)}delete C.quadro;jogo.pause();performance.now=pn;window.requestAnimationFrame=raf;const a=foto(S),q=passos;
  S=novo(k,ch);for(let i=0;i<q;i++)S.passo(1/60);const b=foto(S);out.push('nível '+(k+1)+(ch?' chefe':'')+': '+q+' passos, '+S.estado+', n='+S.n+' mortos='+S.mortos+' -> '+(a===b?'IDÊNTICO':'DIFERENTE'))}
 return out.join('\\n')})()`)); } catch (e) { console.log('ERRO', e.message); } console.log(n.erros.slice(0, 4).join('\n') || 'sem erros'); n.fim();
