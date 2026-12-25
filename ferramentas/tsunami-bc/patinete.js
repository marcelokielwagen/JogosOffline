// Fuga de patinete inteira, sem foto: sai 15 s depois do alarme e precisa chegar.  Roteiro para a sessao.mjs
await recarrega(); await av("(()=>{jogo.J.levantar();anda(1.6);jogo.roteiro.vai(10.2);const q=jogo.povo.rodas.PP.filter(q=>q.s<184&&q.s>-90&&q.s<-60)[0]||jogo.povo.rodas.PP.find(q=>q.s>-60);jogo.ir(q.x,q.z+1.4,-1.57,0);})()");
// chega ao patinete 15 s depois do alarme
await av("while(jogo.onda.T<25)jogo.passo(.03);jogo.C.acao('entrar');jogo.C.acao('turbo');1"); diz(await av("[jogo.pat.on,jogo.pat.s,jogo.onda.T,document.getElementById('dica').textContent]"));
let k=0; for (const s of [900,1600]) { diz(await av(`(()=>{let n=0;while(jogo.pat.on&&jogo.pat.s<${s}&&n++<900){const p=jogo.pat;let z=null;for(const v of jogo.povo.rodas.V){const e=v.s-p.s;if(v.est==='calma'&&!v.some&&e>-1&&e<26&&Math.abs(v.zl-p.z)<.7)z=v.zl}jogo.C.x=z!==null?(z>84.25?-1:1)*(p.dir):(84.25-p.z)*.5;if(!p.turbo)jogo.C.acao('turbo');jogo.passo(.03)}return [p=jogo.pat.s|0,jogo.pat.v|0,jogo.onda.T|0,'agua '+(jogo.pat.agua|0),jogo.pat.modo]})()`)); await av("jogo.V.render();1");  }
await av("(()=>{let n=0;while(!jogo.finais.a&&n++<400&&jogo.pat.modo!=='caiu')jogo.passo(.03);jogo.C.x=0})()"); diz(await av("[jogo.finais.a&&jogo.finais.a.id,jogo.onda.T,jogo.pat.modo]"));
for (const s of [2.5,6,7,7,7]) { await av(`anda(${s});jogo.V.render();1`); } diz(await av("[document.getElementById('fim').hidden,document.getElementById('fim').innerText]"));
await av("jogo.reinicia();anda(.5);jogo.V.render();1");
