// Mede os sons do Estilingue Zen e grava uma amostra.   node som-jardim.mjs medir [pc]   |   node som-jardim.mjs gravar <arquivo sem extensão>
import { abrir, dorme } from '../nascente/nav.mjs'; import { writeFileSync } from 'node:fs';
const modo = process.argv[2], movel = process.argv[3] !== 'pc' && modo === 'medir', p = await abrir({ w: movel ? 390 : 1280, h: 844, movel, url: '/ferramentas/zen/ouvir.html#manifest' });
setTimeout(() => { console.log('TEMPO ESGOTADO'); process.exit(1); }, 100000).unref();
await dorme(900); movel ? await p.toque(195, 60) : await p.clique(640, 60); await dorme(600);
if (modo === 'medir') {
  const r = await p.av(`(async()=>{const S=Zen.Audio,c=S.contexto,espera=ms=>new Promise(r=>setTimeout(r,ms)),o={};const A=c.createAnalyser(),B=c.createAnalyser(),h=c.createBiquadFilter();h.type='highpass';h.frequency.value=500;A.fftSize=B.fftSize=8192;S.saida.connect(A);S.saida.connect(h).connect(B);const d=new Float32Array(8192);
   const mede=async(nome,f,seg)=>{f&&f();let a=0,b=0,pico=0,k=0,nan=0;const ate=performance.now()+seg*1000;while(performance.now()<ate){await espera(150);A.getFloatTimeDomainData(d);for(const x of d){if(x!==x)nan++;a+=x*x;pico=Math.max(pico,Math.abs(x))}B.getFloatTimeDomainData(d);for(const x of d)b+=x*x;k+=d.length}const db=x=>+(10*Math.log10(x/k+1e-12)).toFixed(1);o[nome]=[db(a),db(b),+pico.toFixed(2)].join(' / ')+(nan?' INVALIDO '+nan:'')};
   let pior=0,ult=performance.now(),viva=true;(function q(){const a=performance.now();pior=Math.max(pior,a-ult);ult=a;if(viva)setTimeout(q,0)})();S.cena('okay',1,'facil');await espera(3500);viva=false;o.maior_travada_ms=Math.round(pior);
   for(const [n,f,x] of [['areia',1,'facil'],['musgo',12,'facil'],['bambu',22,'medio'],['lago',32,'facil'],['outono',42,'medio'],['outono com grilos',43,'dificil']]){S.cena('okay',f,x);await espera(4200);await mede('ambiente '+n,0,3.2)}
   S.ajustar({musica:0});await espera(900);
   for(const q of ['alvo','madeira','pedra','bambu'])await mede('batida '+q,()=>S.ricochete(3,q,1),.75);
   await mede('elastico',()=>S.soltar(1),.7);await mede('rolar',()=>S.rolar(true),1);S.rolar(false);await mede('limpar',()=>S.limpar(7),2.4);await mede('quase',()=>S.quase(),1);
   await mede('20 batidas seguidas',()=>{for(let i=0;i<20;i++)setTimeout(()=>S.ricochete(i,['alvo','alvo','pedra','bambu','madeira'][i%5],1),i*90)},2.2);await espera(4000);o.vozesPresas=S.vozes;return o})()`);
  console.log(movel ? 'CELULAR' : 'PC', '(total dB / acima de 500 Hz dB / pico)'); for (const [k, v] of Object.entries(r)) console.log(' ', k.padEnd(24), v);
} else {
  const r = await p.av(`(async()=>{const S=Zen.Audio,c=S.contexto,espera=ms=>new Promise(r=>setTimeout(r,ms)),D=c.createMediaStreamDestination();const tipo=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t));S.cena('okay',1,'facil');await espera(2500);S.saida.connect(D);const R=new MediaRecorder(D.stream,{mimeType:tipo,audioBitsPerSecond:160000}),q=[];R.ondataavailable=e=>q.push(e.data);R.start();
   for(const [f,x,b] of [[1,'facil',['alvo','madeira','alvo','alvo']],[12,'facil',['alvo','pedra','alvo']],[22,'medio',['alvo','bambu','alvo','bambu','alvo']],[32,'medio',['alvo','pedra','alvo','alvo','alvo']],[42,'dificil',['alvo','madeira','alvo','pedra','alvo','alvo']]]){S.cena('okay',f,x);await espera(4800);for(let i=1;i<=5;i++){S.esticar(i/5);await espera(110)}await espera(250);S.soltar(.9);S.rolar(true);await espera(380);for(let i=0;i<b.length;i++){S.ricochete(i,b[i],.9,Math.sin(i*2)*.5);await espera(330+i%3*90)}S.rolar(false);S.limpar(b.length);await espera(4300)}
   const fim=new Promise(r=>R.onstop=r);R.stop();await fim;const u=new Uint8Array(await new Blob(q).arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return [tipo,btoa(s)]})()`);
  const arq = process.argv[3] + (r[0].includes('mp4') ? '.m4a' : '.webm'), b = Buffer.from(r[1], 'base64'); writeFileSync(arq, b); console.log(arq, (b.length / 1024 | 0) + ' KB');
}
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
