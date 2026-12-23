// Robô sem tela da Mesa dos Dragões: node robo-dragoes.mjs [reflexo 0 a 1] [segundos de teste] — pontos, tempo, rodadas, por onde a bola passa, bola presa
const B = new URL('../../jogos/pinball-show/', import.meta.url).href, L = await import(B + 'mesa/dragoes/layout.js'), { criarFisica, PASSO } = await import(B + 'fisica/mundo.js'), { criarConexoes } = await import(B + 'regras/conexoes.js').then(() => import(B + 'mesa/dragoes/regras.js'));
const reflexo = +(process.argv[2] ?? .3), ate = Date.now() + (+(process.argv[3] ?? 30)) * 1000, res = [], conta = {}, soma = k => { conta[k] = (conta[k] || 0) + 1; }, parados = {}; let j, F, X, tempo = 0;
const morreu = [0, 0, 0];
function ev(n, d) {
  if (!j || j.fim) return; soma(n + (d && d.nome && n !== 'ninho' ? ':' + d.nome : n === 'ninho' ? d.i : ''));
  switch (n) { case 'estilingue': j.p += 100; break; case 'tecla': X.tecla(d); break; case 'letra': X.letra(d); break; case 'bumper': X.bumper(d); break; case 'alvo': X.alvo(d); break; case 'catraca': X.catraca(); break; case 'volta': X.caminho('volta'); break; case 'chegou': X.caminho(d.nome); break;
    case 'ninho': X.ninho(d); break; case 'cometa': X.cometa(); break; case 'buraco': X.boca(); break; case 'empurrao': { const k = Math.round(d.x / 10) * 10 + ',' + Math.round(d.y / 10) * 10; parados[k] = (parados[k] || 0) + 1; break; } case 'lancou': if (!j.l) { j.l = true; j.s = F.relogio + 12; } break;
    case 'perdeu': morreu[d.x < 125 ? 0 : d.x > 245 ? 2 : 1]++; if (F.relogio < j.s && F.bolas.length < 3) { j.s = 0; F.bolaNoLancador(true); return; } if (F.bolas.length) return; X.perdeuBola(); if (j.b < 3) { j.b++; j.l = false; j.s = 0; F.bolaNoLancador(); } else j.fim = true; } }
F = criarFisica(ev, L); X = criarConexoes({ pontuar: n => { j.p += n; }, msg() {}, faisca() {}, efeito() {}, fase: (f, n) => { if (j) { soma('etapa' + f + 'r' + n); } }, salvar: s => { j.s = Math.max(j.s, F.relogio + s); }, explodir() {}, alado: s => { soma('ALADO ABATIDO'); L.COMETA.volta = F.relogio + s; }, bolaExtra: n => { while (n-- > 0) F.bolaNoLancador(true); }, soltarNinhos: () => L.NINHOS.forEach((n, i) => F.soltarDe(n, [60, -60, 30][i], [-250, -250, 120][i])) });
while (Date.now() < ate && res.length < 200) {
  j = { p: 0, b: 1, s: 0, l: false }; F.bolas.length = 0; X.zerar(); F.bolaNoLancador(); const t0 = F.relogio, seg = { E: 0, D: 0 }; let k = 0, pux = 0;
  while (!j.fim && F.relogio - t0 < 900) {
    if (k++ % 20 === 0) {
      if (F.naMola()) { if (!F.puxando) { F.comecarPuxar(); pux = F.relogio + .5 + Math.random() * .6; } else if (F.relogio > pux) F.soltar(); }
      for (const p of L.palhetas) { const e = p.lado === 'E' ? 1 : -1; if (F.bolas.some(b => !b.trilha && b.andar === p.andar && b.vy > -50 && Math.abs(b.y - p.py - (p.andar ? 3 : 8)) < (p.andar ? 20 : 26) && (b.x - p.px) * e > 8 && (b.x - p.px) * e < p.len + 12) && Math.random() < reflexo) seg[p.lado] = F.relogio + .14; }
      for (const p of L.palhetas) p.apertada = F.relogio < seg[p.lado];
    }
    const a = F.relogio; F.passo(PASSO); if (F.bolas.some(b => !b.naMola)) X.passar(F.relogio - a);
    for (const b of F.bolas) if (!Number.isFinite(b.x + b.y)) { console.log('BOLA INVALIDA'); process.exit(1); }
    if (!F.bolas.length && !j.fim) { console.log('MESA SEM BOLA', X.fase, X.ninhos); process.exit(1); }
  }
  tempo += F.relogio - t0; if (!j.fim) soma('passou15min'); res.push({ p: j.p, t: (F.relogio - t0) / .82, v: X.venceu });
}
res.sort((a, b) => a.p - b.p); const q = x => res[Math.floor((res.length - 1) * x)];
console.log('reflexo', reflexo, 'partidas', res.length, [.1, .5, .9].map(x => `${x * 100}%: ${Math.round(q(x).p / 1000)}mil ${Math.round(q(x).t)}s`).join(' | '), '| rodadas vencidas', res.map(r => r.v).reduce((a, b) => a + b, 0), '| saídas esq/meio/dir', morreu.join('/'));
console.log(' por minuto:', Object.entries(conta).filter(([k]) => !/batida|pouso|lancou|perdeu|mola/i.test(k)).map(([k, v]) => k + ' ' + (v / tempo * 60 * .82).toFixed(1)).join(', ')); console.log(' parou em:', JSON.stringify(parados));
