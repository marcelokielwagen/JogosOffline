// Mede o equilíbrio em paralelo. Uso: node ferramentas/ponte-zero/equilibrio.mjs [níveis: 1,8,20] [modo] [dificuldades: 0,2,4] [partidas] [processos]
import { fork } from 'node:child_process'; import { jogar } from './robo.mjs'; import { NIVEIS } from '../../jogos/ponte-zero/dados/balanco.js';
const PR = NIVEIS.map(n => n.premio || {}), mel = k => { const m = {}; PR.slice(0, k).forEach(p => { for (const n in p) m[n] = (m[n] || 0) + p[n]; }); return m; };
if (process.send) process.on('message', ({ n, modo, dif, s }) => { const r = jogar(n - 1, modo, s * 77 + n, mel(n - 1), dif); process.send({ n, dif, r }); });
else {
  const [niv = '1,5,8,10,14,20,30,40,50', modo = 'bom', difs = '0,2,4', N = '2', P = '4'] = process.argv.slice(2), fila = [], R = {};
  for (const n of niv.split(',')) for (const dif of difs.split(',')) for (let s = 1; s <= +N; s++) fila.push({ n: +n, modo, dif: +dif, s }); let vivos = +P;
  for (let i = 0; i < +P; i++) { const f = fork(import.meta.filename), dar = () => fila.length ? f.send(fila.shift()) : (f.kill(), --vivos || mostrar()); f.on('message', m => { process.stderr.write(`${m.n}|${m.dif} ${m.r.estado} n${m.r.n} d${m.r.d}\n`); (R[m.n + '|' + m.dif] ??= []).push(m.r); dar(); }); dar(); }
  const mostrar = () => { console.log(modo); for (const k of Object.keys(R).sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b))) { const l = R[k], md = f => (l.reduce((a, r) => a + r[f], 0) / l.length).toFixed(0); console.log(k.padEnd(6), `venceu ${l.filter(r => r.estado === 'vitoria').length}/${l.length} | meio ${md('nM')} chefe ${md('nChefe')} fim ${md('n')} | luta ${md('tLuta')}s dist ${md('dist')} | perdas ${md('perd')} | tempo ${md('tempo')} | parou ${l.filter(r => r.estado !== 'vitoria').map(r => r.d + (r.dist ? '*' : '')).join(' ')}`); } };
}
