// 1º passo dos sons gravados: mp3 -> mono 44,1 kHz (.pcm). node sons-natureza-ler.mjs <pasta dos .mp3> <pasta de saída>
import { readdirSync, writeFileSync } from 'node:fs'; import { abrir } from '../ponte-zero/nav.mjs';
const [, , raiz, sai] = process.argv, L = readdirSync(raiz).filter(f => f.endsWith('.mp3')); writeFileSync(raiz + '/x.html', '<!doctype html><title>x</title>');
const n = await abrir({ w: 300, h: 300, url: '/x.html?manifest', raiz });
for (const f of L) { const r = await n.av(`(async()=>{const b=await new OfflineAudioContext(1,1,44100).decodeAudioData(await(await fetch('/${f}')).arrayBuffer()),o=new Int16Array(b.length),c=b.numberOfChannels;for(let k=0;k<c;k++){const x=b.getChannelData(k);for(let i=0;i<o.length;i++)o[i]+=Math.max(-1,Math.min(1,x[i]))*32000/c}const u=new Uint8Array(o.buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t)})()`).catch(e => 'ERRO ' + e.message); if (r.startsWith('ERRO')) { console.log(f, r); continue; } writeFileSync(sai + '/' + f.replace('.mp3', '.pcm'), Buffer.from(r, 'base64')); }
console.log(L.length, 'lidos'); n.fim();
