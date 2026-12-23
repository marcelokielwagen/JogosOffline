// decompõe o que mexe a imagem: tremor (sacudida), curva (entorta a pista), dedo e passo da simulação
const NAV = './nav.mjs'; const { abrir, dorme } = await import(NAV);
const n = await abrir({ w: 412, h: 860, movel: true, dpr: 2 });
try {
  await n.av('window.pronto'); const t = await n.av(`(()=>{const t=performance.now();jogo.escolher(0);jogo.comecar();jogo.pause();return performance.now()-t})()`); console.log('montar a partida (PC):', Math.round(t), 'ms');
  const R = await n.av(`(()=>{
    const out=[], W=innerWidth, H=innerHeight;
    // posição na tela de um ponto da pista, com a curva que o desenho aplica
    const tela=(C,S,x,y,d)=>{const cam=C.cam;cam.updateMatrixWorld();const e=cam.matrixWorldInverse.elements,p=cam.projectionMatrix.elements,z=-d;const vx=e[0]*x+e[4]*y+e[8]*z+e[12],vy=e[1]*x+e[5]*y+e[9]*z+e[13],vz=e[2]*x+e[6]*y+e[10]*z+e[14],w=-vz,q=Math.min(90,Math.max(0,w-13));return [((p[0]*vx)/w+p[0]*C.curva*q*q/w)*.5*W+W/2,H/2-(p[5]*vy/w)*.5*H,w]};
    for(const nivel of [0,4,9,19,29,49]) for(const modo of ['parado','dedo']){
      jogo.escolher(nivel);jogo.comecar();jogo.pause();const C=jogo.cena,S=jogo.sim,ev={},ant=C.evento;let quem='';
      C.evento=function(a,b){const t0=this.tremor;ant.call(this,a,b);if(this.tremor>t0+1e-6)ev[a]=(ev[a]||0)+1};
      let q=0,tr=0,trForte=0,trMax=0,mx=0,vira=0,sinal=0,minL=1e9,maxL=-1e9,antL=null,velL=0,trPx=0,nq=0,somaL=0;const serie=[];
      while(S.estado==='jogando'&&q<60*60){q++;if(S.n<40)S.somar(40-S.n);if(modo==='dedo')S.alvoX=Math.sin(S.tempo*.9)*2.2;S.passo(1/60);C.t+=1/60;C.camera(1/60,S);for(let i=C.espera.length-1;i>=0;i--)if((C.espera[i][0]-=1/60)<=0)C.espera.splice(i,1);
        const trNow=C.tremor;nq++;if(trNow>.01){tr++;trPx=Math.max(trPx,trNow)}if(trNow>.12)trForte++;
        const L=tela(C,S,0,0,C.camD+45);serie.push(L[0]);
      }
      const min=Math.min(...serie),max=Math.max(...serie);let passeio=0,trocas=0,s0=0,ext=serie[0];for(let i=1;i<serie.length;i++){passeio+=Math.abs(serie[i]-serie[i-1]);}
      // idas e voltas maiores que 12 px
      let dir=0,pico=serie[0];for(const v of serie){if(dir>=0){if(v>pico)pico=v;else if(pico-v>12){dir=-1;pico=v;trocas++}}else{if(v<pico)pico=v;else if(v-pico>12){dir=1;pico=v;trocas++}}}
      // pixels de uma sacudida de 0,25 na altura do pelotão
      const a=tela(C,S,0,1,S.d)[0];C.cam.position.x+=.25*.25;const b=tela(C,S,0,1,S.d)[0];
      out.push({nivel:nivel+1,modo,seg:+S.tempo.toFixed(0),'% tremendo':Math.round(tr/nq*100),'% forte':Math.round(trForte/nq*100),tremorMax:+trPx.toFixed(2),'px por .25':+Math.abs(b-a).toFixed(1),'pista longe: de':Math.round(min),'ate':Math.round(max),'idas/voltas':trocas,ev:Object.entries(ev).sort((a,b)=>b[1]-a[1]).map(x=>x.join(':')).join(' ')});
      C.evento=ant;
    }
    // passos fixos x tela de 60, 90 e 120 quadros: quanto o avanço do chão varia de quadro para quadro
    const jud=[];for(const hz of [60,90,120]){jogo.escolher(0);jogo.comecar();jogo.pause();const C=jogo.cena,S=jogo.sim;let r=0,g=null,sold=null;const dg=[],ds=[];for(let i=0;i<hz*8;i++){const dt=1/hz*(1+(Math.random()-.5)*.06);r+=dt;while(r>=1/60){S.passo(1/60);r-=1/60}C.camera(dt,S);C.tremor=0;if(i>hz*4){const s=S.soldados[0],y=tela(C,S,s.x,0,s.d)[1],G=C.camD;if(g!==null){dg.push(G-g);ds.push(Math.abs(y-sold))}g=G;sold=y}}const m=dg.reduce((a,b)=>a+b)/dg.length;jud.push({hz,'avanço médio (cm)':+(m*100).toFixed(2),'variação %':Math.round(Math.sqrt(dg.reduce((a,b)=>a+(b-m)**2,0)/dg.length)/m*100),'pelotão treme px/quadro':+(ds.reduce((a,b)=>a+b)/ds.length).toFixed(2),max:+Math.max(...ds).toFixed(2)})}
    return {out,jud}})()`);
  console.table(R.out.map(({ ev, ...r }) => r)); R.out.filter(r => r.modo === 'parado').forEach(r => console.log(r.nivel, r.ev)); console.table(R.jud);
} catch (e) { console.log('ERRO', e.message); } console.log(n.erros.slice(0, 4).join('\n') || 'sem erros'); n.fim();
