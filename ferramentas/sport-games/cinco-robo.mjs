// Equilíbrio do skate e do BMX: node cinco-robo.mjs [halfpipe|bmx] [dif]  -> nota média (0 a 10) e soma das 2 melhores por habilidade
const R = '../../jogos/sport-games/js/', { ROBOS } = await import(R + 'robos.js'); const L = { halfpipe: ['halfpipe.js', 'HalfPipe', 'HPD'], bmx: ['bmx.js', 'BMX', 'BMD'] };
for (const [e, [arq, cl, df]] of Object.entries(L)) {
  if (process.argv[2] && process.argv[2] !== e) continue; const M = await import(R + arq), D = M[df];
  for (const dif of process.argv[3] ? [process.argv[3]] : ['facil', 'normal', 'dificil']) {
    console.log(e, dif);
    for (const hab of [-1, .3, .6, .9]) {
      const N = e === 'bmx' ? 3 : 12, v = N * 3, ev = {}, so = [0, 0, 0, 0]; let sn = 0, sp = 0, ms = 0, qd = 0, tp = 0, po = 0, am = 0, km = 0;
      for (let k = 0; k < N; k++) {
        const ns = [];
        for (let r = 0; r < 3; r++) { const S = new M[cl](); S.comecar(dif, r); S.soltar(); let fim = null; S.on.fim = i => fim = i; S.on.evento = (t, c) => { if (c === 'ruim') ev[t] = (ev[t] || 0) + 1; }; const m = { hab }; let n = 0; while (!fim && n++ < 60 * 180) { if (hab >= 0) ROBOS[e](S, m); S.update(1 / 60); } const p = fim ? fim.pts : S.pts, s = S.stats; sp += p; ms += s.manobras; qd += s.quedas; tp += s.tempo || 0; po += s.portoes || 0; am = Math.max(am, s.altMax || 0); km = Math.max(km, s.kmh || 0); ns.push(10 * (1 - Math.exp(-p / D[dif].ref))); }
        ns.sort((a, b) => b - a); const t = ns[0] + ns[1]; sn += t; so[t >= 16 ? 3 : t >= 12 ? 2 : t >= 8 ? 1 : 0]++;
      }
      console.log(`  h${hab} ${(sn / N).toFixed(1)}/20 pts ${sp / v | 0} man ${(ms / v).toFixed(0)} qd ${(qd / v).toFixed(1)} tempo ${tp / v | 0} portoes ${po / v | 0} alt ${am.toFixed(1)} kmh ${km} med ${so.join('-')} ${JSON.stringify(ev)}`);
    }
  }
}
