// Trilha no motor de verdade do jogo.  node trilha-real.mjs medir [nova|atual]   |   node trilha-real.mjs gravar saida [nova|atual]
import { abrir, dorme } from '../nascente/nav.mjs'; import { writeFileSync } from 'node:fs';
const modo = process.argv[2], qual = process.argv[modo === 'medir' ? 3 : 4] || 'nova', p = await abrir({ url: `/ferramentas/pinball-show/ouvir.html?manifest${qual === 'nova' ? '&trilha=nova' : ''}` });
await dorme(700); await p.clique(60, 45); await dorme(300); if (!(await p.av('window.tocou||0'))) console.log('NAO TOCOU');
await p.av(`(async()=>{const e=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<100;i++){const t=som.paraTestes().trilha;if(!t||t.prontos()===t.total)break;await e(200)}if(!som.paraTestes().trilha)await e(5000)})()`);
if (modo === 'medir') {
  const r = await p.av(`(async()=>{const e=ms=>new Promise(r=>setTimeout(r,ms)),{ctx,mestre}=som.paraTestes(),A=ctx.createAnalyser(),h=ctx.createBiquadFilter(),B=ctx.createAnalyser(),d=new Float32Array(8192);h.type='highpass';h.frequency.value=400;A.fftSize=B.fftSize=8192;mestre.connect(A);mestre.connect(h);h.connect(B);const o=[];som.energia(.4);
   for(let f=0;f<6;f++){som.fase(f);som.progresso(.5);await e(4200);let a=0,b=0,k=0,m=0;for(let i=0;i<24;i++){await e(160);A.getFloatTimeDomainData(d);for(const x of d){a+=x*x;m=Math.max(m,Math.abs(x))}B.getFloatTimeDomainData(d);for(const x of d)b+=x*x;k+=8192}o.push([a,b].map(x=>(10*Math.log10(x/k+1e-12)).toFixed(1)).join('/')+' pico '+m.toFixed(2))}return o})()`);
  console.log(qual, '(total dB / acima de 400 Hz)', r.join('  |  '));
} else {
  // compassos por missão; na 3 e na 6 entram batidas, para ouvir a mesa junto com a música
  const r = await p.av(`(async()=>{const e=ms=>new Promise(r=>setTimeout(r,ms)),{ctx,mestre}=som.paraTestes(),D=ctx.createMediaStreamDestination(),tipo=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)),bar=16*15/121*1000;mestre.connect(D);const R=new MediaRecorder(D.stream,{mimeType:tipo,audioBitsPerSecond:192000}),q=[];R.ondataavailable=x=>q.push(x.data);R.start();som.energia(.35);
   const n=[4,4,6,8,8,8];for(let f=0;f<6;f++){som.fase(f);const t0=performance.now(),T=n[f]*bar;let prox=3500,i=0;while(performance.now()-t0<T-120){const u=performance.now()-t0;som.progresso(u/T);if((f===2||f===5)&&u>prox){som.efeito(['bumper','bumper','estilingue','alvo','bumper'][i%5],i,Math.sin(i));i++;prox+=[260,340,900,1500][i%4]}await e(40)}}
   const fim=new Promise(r=>R.onstop=r);await e(1500);R.stop();await fim;const u=new Uint8Array(await new Blob(q).arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return [tipo,btoa(s)]})()`);
  const arq = process.argv[3] + (r[0].includes('mp4') ? '.m4a' : '.webm'), b = Buffer.from(r[1], 'base64'); writeFileSync(arq, b); console.log(arq, (b.length / 1024 | 0) + ' KB');
}
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
