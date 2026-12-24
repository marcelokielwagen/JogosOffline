// Arrancada: velocidade depois de ficar em pé, com três jeitos de jogar. node mar-arranca.mjs
import { Mar, PRAIAS } from '../../jogos/sport-games/js/mar.js';
const J = { 'sem tocar': S => { S.inp.x = 0; S.inp.y = 0; }, 'dedo p/ direita': S => { S.inp.x = .9; S.inp.y = 0; }, 'desce e sobe': S => { S.inp.x = .5; S.inp.y = S.w_.t % 1.8 < .7 ? -1 : .9; } };
for (const dif of ['facil', 'normal', 'dificil']) for (const p of PRAIAS) for (const n in J) {
  const N = 12, T = [0, .25, .5, 1, 1.5, 2, 3, 4, 6], V = T.map(() => 0), C = T.map(() => 0); let agua = 0, caiu = 0;
  for (let i = 0; i < N; i++) { const S = new Mar(); S.praia = p; S.comecar(dif); S.soltar(); let t = 0; while (S.mode === 'rema' && t < 40) { S.inp.x = .8; S.inp.y = S.w > -8 ? -.6 : 0; if (S.w > -7 && Math.random() < .06) S.aperta('pump'); if (S.pode) S.aperta('jump'); S.passo(1 / 60); t += 1 / 60; } agua += t; let u = 0, k = 0; while (k < T.length && S.mode !== 'wipe' && S.mode !== 'rema') { if (u >= T[k]) { V[k] += S.v; C[k]++; k++; } J[n](S); S.passo(1 / 60); u += 1 / 60; } if (k < T.length) caiu++; }
  console.log(dif.padEnd(8), p.id.padEnd(9), n.padEnd(16), 'até levantar', (agua / N).toFixed(1) + 's', '| onda', p.wp, '|', T.map((t, i) => t + 's:' + (C[i] ? (V[i] / C[i]).toFixed(1) : '-')).join(' '), '| perdeu', caiu); }
