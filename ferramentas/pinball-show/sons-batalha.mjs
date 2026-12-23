// Monta audio/batalha.aac (sons gravados da Mesa dos Dragões) a partir das gravações CC0 do OpenGameArt já decodificadas (mono, 32 kHz, 16 bits).
// node sons-batalha.mjs <pasta com .pcm> <saida.aac> [amostra.wav]   Origem: monster-sound-effects-pack, monster-snarls, cc0-deep-monster-roar,
// 20-sword-sound-effects-attacks-and-clashes, male-gruntyelling-sounds, death-sounds-0, fire-crackling (todas CC0).
import { readFileSync, writeFileSync } from 'node:fs'; import { abrir } from '../nascente/nav.mjs';
const [, , de, saida, amostra] = process.argv, SR = 32000;
const le = n => { const b = readFileSync(`${de}/${n}.pcm`); return Float32Array.from(new Int16Array(b.buffer, b.byteOffset, b.length >> 1), v => v / 32768); };
const pico = x => x.reduce((a, v) => Math.max(a, Math.abs(v)), 1e-6), vol = (x, p) => { const k = p / pico(x); return x.map(v => v * k); };
// tira o silêncio das pontas
const apara = (x, l = .04) => { const m = pico(x) * l; let a = 0, b = x.length - 1; while (a < b && Math.abs(x[a]) < m) a++; while (b > a && Math.abs(x[b]) < m) b--; return x.slice(Math.max(0, a - 60), b + 400); };
// trechos separados por silêncio
const trechos = x => { const h = 640, r = []; let ini = -1, quieto = 0; for (let i = 0; i < x.length; i += h) { const p = pico(x.subarray(i, i + h)); if (p > .05) { if (ini < 0) ini = i; quieto = 0; } else if (ini >= 0 && ++quieto > 6) { r.push(x.slice(ini, i)); ini = -1; } } if (ini >= 0) r.push(x.slice(ini)); return r.filter(t => t.length > SR * .3).map(t => apara(t)); };
// velocidade v (menor = mais grave e lento); v2 = velocidade no fim
const vel = (x, v, v2 = v) => { const o = []; for (let p = 0; p < x.length - 2;) { const i = p | 0, f = p - i; o.push(x[i] * (1 - f) + x[i + 1] * f); p += v + (v2 - v) * (p / x.length); } return Float32Array.from(o); };
const passaAlta = (x, f) => { const k = Math.exp(-2 * Math.PI * f / SR); let y = 0, a = 0; return x.map(v => { y = k * (y + v - a); a = v; return y; }); };
const cheio = (x, g) => x.map(v => Math.tanh(v * g));
const soma = (...p) => { const n = Math.max(...p.map(([x, t]) => x.length + (t * SR | 0))), o = new Float32Array(n); for (const [x, t, g] of p) { const d = t * SR | 0; for (let i = 0; i < x.length; i++) o[i + d] += x[i] * g; } return o; };
const corta = (x, s, some = .25) => { const n = Math.min(x.length, s * SR | 0), f = some * SR; return x.slice(0, n).map((v, i) => v * Math.min(1, i / 40, (n - i) / f)); };
const N = n => vol(apara(le(n), n.startsWith('espadas') ? .006 : .04), 1), bicho = x => vol(cheio(passaAlta(vol(x, 1), 75), 2), .92);

const roar = N('rugido-monster_roar'), atq = trechos(le('rosnados-monster-snarl-attack')).map(t => vol(t, 1)), sn = trechos(le('rosnados-monster-snarls_0')).map(t => vol(t, 1)), sn5 = trechos(le('rosnados-monster-snarl-5')).map(t => vol(t, 1)), m = i => N('monstros-monster-' + i);
console.log('trechos', atq.map(t => (t.length / SR).toFixed(1)).join(' '), '|', sn.map(t => (t.length / SR).toFixed(1)).join(' '), '|', sn5.map(t => (t.length / SR).toFixed(1)).join(' '));
const S = {
  rugido1: corta(bicho(soma([roar, 0, .9], [vel(atq[0], .62), .08, .55], [vel(m(8), .5), .05, .6])), 3, .9),
  rugido2: corta(bicho(soma([vel(m(8), .46, .56), 0, 1], [vel(sn5[2 % sn5.length], .68), .06, .6])), 2.4, .7),
  dor1: corta(bicho(soma([vel(m(6), .72, .5), 0, 1], [vel(atq[1], .8, .6), .02, .55])), 1.7, .5),
  dor2: corta(bicho(soma([vel(m(4), .5, .4), 0, 1], [vel(atq[3 % atq.length], .85, .62), 0, .6])), 1.5, .45),
  dor3: corta(bicho(soma([vel(m(5), .48, .38), 0, 1], [vel(sn5[4 % sn5.length], .9, .66), .02, .6])), 1.5, .45),
  morte: corta(bicho(soma([vel(m(6), .6, .3), 0, 1], [vel(m(8), .5, .26), .7, .9], [vel(atq[2 % atq.length], .7, .4), .15, .5], [vel(roar, .8, .6), 1.1, .55])), 4.2, 1.6),
  aco1: corta(vol(N('espadas-sword_clash.1'), .95), .9, .4), aco2: corta(vol(N('espadas-sword_clash.6'), .95), 1, .4), aco3: corta(vol(N('espadas-sword_clash.9'), .95), .9, .4), lamina: corta(vol(N('espadas-sword.7'), .8), .7),
  medo1: corta(vol(N('gritos-1yell4'), .85), .8, .1), medo2: corta(vol(N('gritos-2yell9'), .85), .9, .1), medo3: corta(vol(N('gritos-3yell14'), .85), 1, .15),
  esforco: corta(vol(N('gritos-3yell5'), .9), .8, .1), vitoria: corta(vol(N('gritos-yell11'), .9), 1.7, .2), ferido: corta(vol(N('morte-6'), .8), 1.1, .2),
  fogo: (() => { const x = vol(passaAlta(N('fogo-fire-1_0'), 110), .8), k = SR * .3 | 0, n = x.length - k, o = x.slice(0, n); for (let i = 0; i < k; i++) o[i] = x[i] * (i / k) + x[n + i] * (1 - i / k); return o; })(),
};
// tudo num arquivo só, com um respiro entre os sons; a tabela impressa vai para som.js
const FOLGA = .2; let t = FOLGA; const tab = {}, total = Object.values(S).reduce((a, x) => a + x.length / SR + FOLGA, FOLGA), tudo = new Float32Array(Math.ceil(total * SR));
for (const n in S) { tudo.set(S[n], t * SR | 0); tab[n] = [+t.toFixed(3), +(S[n].length / SR).toFixed(3)]; t += S[n].length / SR + FOLGA; }
console.log('TABELA', JSON.stringify(tab).replaceAll('"', '').replaceAll('],', '], '), 'total', total.toFixed(1), 's');
const b16 = Int16Array.from(tudo, v => Math.max(-1, Math.min(1, v)) * 32767), wav = (d, sr) => { const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.byteLength, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.byteLength, 40); return Buffer.concat([h, Buffer.from(d.buffer)]); };
if (amostra) writeFileSync(amostra, wav(b16, SR));
// AAC em quadros ADTS: abre em todo navegador
const p = await abrir({ w: 300, h: 300, url: '/index.html?manifest' });
const r = await p.av(`(async()=>{const u=Uint8Array.from(atob(${JSON.stringify(wav(b16, SR).toString('base64'))}),c=>c.charCodeAt(0));const b=await new OfflineAudioContext(1,1,44100).decodeAudioData(u.buffer);const x=b.getChannelData(0),q=[];let erro='';
const e=new AudioEncoder({output:c=>{const d=new Uint8Array(c.byteLength);c.copyTo(d);q.push(d)},error:z=>erro=''+z});e.configure({codec:'mp4a.40.2',sampleRate:44100,numberOfChannels:1,bitrate:96000,aac:{format:'adts'}});
for(let i=0;i<x.length;i+=4410){const s=x.slice(i,i+4410);e.encode(new AudioData({format:'f32-planar',sampleRate:44100,numberOfFrames:s.length,numberOfChannels:1,timestamp:i/44100*1e6,data:s}))}await e.flush();if(erro)return erro;
const n=q.reduce((a,d)=>a+d.length,0),o=new Uint8Array(n);let k=0;for(const d of q){o.set(d,k);k+=d.length}const volta=await new OfflineAudioContext(1,1,44100).decodeAudioData(o.slice().buffer);let t='';for(let i=0;i<n;i+=8192)t+=String.fromCharCode(...o.subarray(i,i+8192));return [btoa(t),volta.duration,x.length/44100,o[0],o[1]]})()`);
if (Array.isArray(r)) { writeFileSync(saida, Buffer.from(r[0], 'base64')); console.log('aac', (r[0].length * .75 / 1024 | 0) + ' KB', r.slice(1)); } else console.log('ERRO', r); p.fim();
