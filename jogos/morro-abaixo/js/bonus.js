// Balões e caixas de armas.
import { L, AGUA, MX, MEIO, BALOES, MUNICOES } from './dados.js';
const r = (a, b) => a + Math.random() * (b - a), sorteia = v => v[Math.random() * v.length | 0];
export function instalarBonus(W, som) {
  Object.assign(W, { baloes: [], caixas: [], escudo: [false, false], vendaval: [false, false], res: null });
  W.zerarRes = () => { W.res = { ferido: false, mortes: 0, direto: false, caixa: null, baloes: 0 }; }; W.zerarRes();
  const chaoEm = x => { let y = 0; while (y < AGUA && !W.cheio(x, y)) y++; return y; };

  // força exata para, neste ângulo, o tiro passar pelo alvo (conta direta, já com o vento); null se não der
  W.forcaPara = (b, a, x, y, dir = 1) => { const dx = (x - b.x) * dir, dy = y - b.y, w = W.vento * dir, q = 2 * (dy + dx * Math.tan(a)) / (W.grav + w * Math.tan(a)); if (!(q > 0)) return null; const t = Math.sqrt(q), f = (dx - w * q / 2) / (Math.cos(a) * t) / W.vm(); return f >= .4 && f <= 1 ? f : null; };

  // ---------- balões ----------
  // o balão de dobrar nasce sempre no caminho de um tiro que chega ao rival
  function noCaminho() {
    const m = W.arma(0), vs = W.vivos(1), g = sorteia(vs); if (!g) return null;
    for (let k = 0; k < 9; k++) { const a = r(.72, 1.25), b = W.boca(m, a), f = W.forcaPara(b, a, g.x, g.y - MEIO); if (f) { const v = W.vm() * f; if (W.prever(b.x, b.y, Math.cos(a) * v, -Math.sin(a) * v, g) > 70) continue;
      const X = r(MX - 270, MX + 270), h = .01; let x = b.x, y = b.y, vx = Math.cos(a) * v, vy = -Math.sin(a) * v; while (x < X && y < AGUA) { vx += W.vento * h; vy += W.grav * h; x += vx * h; y += vy * h; } if (y > 50 && y < 640 && y < chaoEm(x) - 45 && livre(x, y)) return { x, y }; } }
    return null;
  }
  const livre = (x, y) => W.baloes.every(b => Math.hypot(b.x0 - x, b.y0 - y) > 90) && !W.cheio(x, y);
  function solto() { for (let k = 0; k < 40; k++) { const x = r(MX - 370, MX + 370), y = Math.max(70, chaoEm(x) - r(70, 260)); if (livre(x, y) && y < 640 && y < chaoEm(x) - 45) return { x, y }; } return null; }
  W.soltarBaloes = fase => {
    const n = fase < 3 ? 3 : 4, tipos = ['forca', 'cura', 'vento', 'escudo']; if (fase > 2) tipos.push('x3');
    while (W.baloes.length < n) { const t = W.baloes.some(b => b.tipo === 'x2') ? sorteia(tipos.filter(q => !W.baloes.some(b => b.tipo === q))) : 'x2', p = (t[0] === 'x' && noCaminho()) || solto(); if (!p) break; W.baloes.push({ tipo: t, x: p.x, y: p.y, x0: p.x, y0: p.y, f: r(0, 6), n: 0 }); }
  };
  // onde este tiro cairia, com a mesma conta do voo de verdade: [x, segundos até lá]
  function queda(x, y, vx, vy, raio) { const h = 1 / 120; for (let i = 1; i < 1200; i++) { vx += W.vento * h; vy += W.grav * h; const n = Math.max(1, Math.ceil(Math.hypot(vx, vy) * h / 5)); for (let k = 0; k < n; k++) { x += vx * h / n; y += vy * h / n; if (y > AGUA || W.cheio(x, y) || W.acerta(x, y, raio * .6)) return [x, i * h]; } } return [x, 10]; }
  // o tiro original segue a mira; os outros se abrem no ar e caem longe dele (uns 100 pontos), de preferência ainda dentro da base inimiga
  function multiplicar(t, n) {
    const [x, s] = queda(t.x, t.y, t.vx, t.vy, t.raio), k = W.cas[1 - W.quem], cai = [x], T = Math.max(.45, s);
    for (let i = 1; i < n && W.tiros.length < 9; i++) {
      let me = { n: -1e9, d: 105 }; for (const d of [105, -105, 80, -80, 135, -135, 165, -165, 200, -200]) { const X = queda(t.x, t.y, t.vx + d / T, t.vy, t.raio)[0], longe = Math.min(...cai.map(q => Math.abs(q - X))), nota = Math.min(100, longe) + (X > k.x - 30 && X < k.x + k.nc * 20 + 30 ? 60 : 0) - (X < 10 || X > L - 10 ? 90 : 0) - Math.abs(d) * .1; if (nota > me.n) me = { n: nota, d, X }; }
      cai.push(me.X); const c = W.atirar(t.x, t.y, t.vx + me.d / T, t.vy, t.tipo, t.raio); c.idade = t.idade; c.forte = t.forte; c.ja = t.ja;
    }
  }
  function estourar(b, t) {
    const l = W.quem, c = BALOES[b.tipo]; W.baloes.splice(W.baloes.indexOf(b), 1); W.res.baloes++; som('estouro', b.x, 1); W.poeira(b.x, b.y, 8, .8, 'claro'); W.faisca(b.x, b.y, 12); W.texto(b.x, b.y - 26, c.nome, c.cor);
    if (b.tipo === 'x2' || b.tipo === 'x3') { multiplicar(t, b.tipo === 'x3' ? 3 : 2); som('duplica', b.x, 1); }
    else if (b.tipo === 'forca') t.forte = true;
    else if (b.tipo === 'cura') { for (const g of W.vivos(l)) { const q = Math.min(100, g.hp + 25) - g.hp; g.hp += q; if (q) W.texto(g.x, g.y - 62, '+' + q, '#9cf0a0'); } }
    else if (b.tipo === 'vento') W.vendaval[1 - l] = true;
    else W.escudo[l] = true;
    W.aoBonus?.(b.tipo, l);
  }

  // ---------- caixas de arma ----------
  W.soltarCaixa = () => { if (W.caixas.length > 1) return; const x = r(MX - 440, MX + 440); if (chaoEm(x) > AGUA - 6) return; W.caixas.push({ x, y: Math.max(-60, chaoEm(x) - 420), solo: false, tipo: sorteia(Object.keys(MUNICOES).filter(k => MUNICOES[k].especial)), a: r(0, 6) }); };
  W.pegarCaixa = c => { const i = W.caixas.indexOf(c); if (i < 0) return; W.caixas.splice(i, 1); som('caixa', c.x, 1); W.faisca(c.x, c.y - 10, 10); W.poeira(c.x, c.y - 10, 5, .6); W.res.caixa = c.tipo; W.texto(c.x, c.y - 34, W.quem ? 'Caixa do rival' : MUNICOES[c.tipo].nome + ' +1', '#ffe08a'); W.aoCaixa?.(c.tipo, W.quem); };
  W.tocarBonus = t => { for (const b of [...W.baloes]) if (Math.hypot(b.x - t.x, b.y - t.y) < 30 + t.raio * .5 && !t.ja?.includes(b)) { (t.ja ||= []).push(b); estourar(b, t); } for (const c of [...W.caixas]) if (Math.hypot(c.x - t.x, c.y - 11 - t.y) < 22) W.pegarCaixa(c); };
  W.passoBonus = h => {
    for (const b of W.baloes) { b.n = Math.min(1, b.n + h * 1.6); b.x = b.x0 + Math.sin(W.t * .7 + b.f) * 7; b.y = b.y0 + Math.sin(W.t * 1.1 + b.f) * 6; }
    for (const c of [...W.caixas]) { if (c.solo && W.cheio(c.x, c.y + 2)) continue; c.solo = false; c.a += h; c.y += 88 * h; if (W.cheio(c.x, c.y + 1)) { c.solo = true; som('baque', c.x, .4); W.poeira(c.x, c.y, 4, .6); } else if (c.y > AGUA) W.caixas.splice(W.caixas.indexOf(c), 1); }
  };

  W.temEscada = (k, o) => !!k.esc[o] && !!(k.cel[o - 1] || k.cel[o + 1] || k.cel[o - k.nc] || k.cel[o + k.nc]);

}
