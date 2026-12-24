// 3º passo dos sons gravados: comprime o .wav em audio/natureza.aac e grava a tabela no jogo. node sons-natureza-aac.mjs <tudo.wav> <tabela.json>
import { abrir } from '../ponte-zero/nav.mjs'; import { readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [, , WAV, TAB] = process.argv, J = new URL('../../jogos/nascente/audio/', import.meta.url), n = await abrir({ w: 300, h: 300, url: '/' + path.basename(WAV) + '?manifest', raiz: path.dirname(WAV) });
writeFileSync(path.join(path.dirname(WAV), 'x.html'), '<!doctype html><title>x</title>'); await n.cmd('Page.navigate', { url: n.base + '/x.html' }); await new Promise(r => setTimeout(r, 800));
const r = await n.av(`(async()=>{const b=await new OfflineAudioContext(1,1,44100).decodeAudioData(await(await fetch('/${path.basename(WAV)}')).arrayBuffer());const x=b.getChannelData(0),q=[];let erro='';
const e=new AudioEncoder({output:c=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);q.push(d)},error:z=>erro=''+z});e.configure({codec:'mp4a.40.2',sampleRate:44100,numberOfChannels:1,bitrate:96000,aac:{format:'adts'}});
for(let i=0;i<x.length;i+=4410){const s=x.slice(i,i+4410);e.encode(new AudioData({format:'f32-planar',sampleRate:44100,numberOfFrames:s.length,numberOfChannels:1,timestamp:i/44100*1e6,data:s}))}await e.flush();if(erro)return erro;
const k=q.reduce((a,d)=>a+d.length,0),o=new Uint8Array(k);let p=0;for(const d of q){o.set(d,p);p+=d.length}const y=(await new OfflineAudioContext(1,1,44100).decodeAudioData(o.slice().buffer)).getChannelData(0);
let m=0;while(m<12000&&Math.abs(y[m])<.3)m++;const at=m-Math.round(.05*44100);const T=${JSON.stringify(JSON.parse(readFileSync(TAB, 'utf8')).tab)},ruim=[];for(const n in T){const a=Math.round(T[n][0]*44100),L=Math.min(9000,Math.round(T[n][1]*44100));let c=-1;for(let z=-6;z<=6;z++){let xy=0,xx=0,yy=0;for(let i=a;i<a+L;i++){const u=x[i],v=y[i+at+z]||0;xy+=u*v;xx+=u*u;yy+=v*v}c=Math.max(c,xy/Math.sqrt(xx*yy))}if(c<.9)ruim.push(n+' '+c.toFixed(2))}
let t='';for(let i=0;i<k;i+=8192)t+=String.fromCharCode(...o.subarray(i,i+8192));return [btoa(t),at,y.length/44100,x.length/44100,ruim]})()`);
if (!Array.isArray(r)) { console.log('ERRO', r); n.fim(); } else {
  writeFileSync(new URL('natureza.aac', J), Buffer.from(r[0], 'base64')); const { tab } = JSON.parse(readFileSync(TAB, 'utf8')), s = readFileSync(new URL('../index.html', J), 'utf8');
  writeFileSync(new URL('../index.html', J), s.replace(/^  const NATUREZA = .*$/m, () => '  const NATUREZA = {' + Object.entries(tab).map(([k, v]) => k + ':[' + v + ']').join(', ') + '};'));
  console.log('natureza.aac', (r[0].length * .75 / 1024 | 0) + ' KB', 'atraso (amostras)', r[1], 'duração', r[2], r[3], 'pouco parecidos depois da compressão:', r[4].join(', ') || 'nenhum'); n.fim(); }
