// Balões, caixas de armas e soldados que andam pela base para se esconder.
import { L, AGUA, CEL as C, BALOES, MUNICOES } from './dados.js';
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
    for (let k = 0; k < 9; k++) { const a = r(.72, 1.25), b = W.boca(m, a), f = W.forcaPara(b, a, g.x, g.y - 14); if (f) { const v = W.vm() * f; if (W.prever(b.x, b.y, Math.cos(a) * v, -Math.sin(a) * v, g) > 70) continue;
      const X = r(780, 1220), h = .01; let x = b.x, y = b.y, vx = Math.cos(a) * v, vy = -Math.sin(a) * v; while (x < X && y < AGUA) { vx += W.vento * h; vy += W.grav * h; x += vx * h; y += vy * h; } if (y > 60 && y < 470 && y < chaoEm(x) - 45 && livre(x, y)) return { x, y }; } }
    return null;
  }
  const livre = (x, y) => W.baloes.every(b => Math.hypot(b.x0 - x, b.y0 - y) > 90) && !W.cheio(x, y);
  function solto() { for (let k = 0; k < 40; k++) { const x = r(700, 1300), y = Math.max(70, chaoEm(x) - r(70, 260)); if (livre(x, y) && y < 470 && y < chaoEm(x) - 45) return { x, y }; } return null; }
  W.soltarBaloes = fase => {
    const n = fase < 3 ? 3 : 4, tipos = ['forca', 'cura', 'vento', 'escudo']; if (fase > 2) tipos.push('x3');
    while (W.baloes.length < n) { const t = W.baloes.some(b => b.tipo === 'x2') ? sorteia(tipos.filter(q => !W.baloes.some(b => b.tipo === q))) : 'x2', p = (t[0] === 'x' && noCaminho()) || solto(); if (!p) break; W.baloes.push({ tipo: t, x: p.x, y: p.y, x0: p.x, y0: p.y, f: r(0, 6), n: 0 }); }
  };
  function multiplicar(t, n) { for (let i = 1; i < n && W.tiros.length < 9; i++) { const s = i % 2 ? 1 : -1, c = W.atirar(t.x, t.y, t.vx * (1 + s * .014), t.vy + s * 11, t.tipo, t.raio); c.idade = t.idade; c.forte = t.forte; c.ja = t.ja; } }
  function estourar(b, t) {
    const l = W.quem, c = BALOES[b.tipo]; W.baloes.splice(W.baloes.indexOf(b), 1); W.res.baloes++; som('estouro', b.x, 1); W.poeira(b.x, b.y, 8, .8, 'claro'); W.faisca(b.x, b.y, 12); W.texto(b.x, b.y - 26, c.nome, c.cor);
    if (b.tipo === 'x2' || b.tipo === 'x3') { multiplicar(t, b.tipo === 'x3' ? 3 : 2); som('duplica', b.x, 1); }
    else if (b.tipo === 'forca') t.forte = true;
    else if (b.tipo === 'cura') { for (const g of W.vivos(l)) if (!g.fim) { const q = Math.min(100, g.hp + 25) - g.hp; g.hp += q; if (q) W.texto(g.x, g.y - 44, '+' + q, '#9cf0a0'); } }
    else if (b.tipo === 'vento') W.vendaval[1 - l] = true;
    else W.escudo[l] = true;
    W.aoBonus?.(b.tipo, l);
  }

  // ---------- caixas de arma ----------
  W.soltarCaixa = () => { if (W.caixas.length > 1) return; const x = r(640, 1360); if (chaoEm(x) > AGUA - 6) return; W.caixas.push({ x, y: Math.max(-60, chaoEm(x) - 420), solo: false, tipo: sorteia(Object.keys(MUNICOES).filter(k => MUNICOES[k].especial)), a: r(0, 6) }); };
  W.pegarCaixa = c => { const i = W.caixas.indexOf(c); if (i < 0) return; W.caixas.splice(i, 1); som('caixa', c.x, 1); W.faisca(c.x, c.y - 10, 10); W.poeira(c.x, c.y - 10, 5, .6); W.res.caixa = c.tipo; W.texto(c.x, c.y - 34, W.quem ? 'Caixa do rival' : MUNICOES[c.tipo].nome + ' +1', '#ffe08a'); W.aoCaixa?.(c.tipo, W.quem); };
  W.tocarBonus = t => { for (const b of [...W.baloes]) if (Math.hypot(b.x - t.x, b.y - t.y) < 30 + t.raio * .5 && !t.ja?.includes(b)) { (t.ja ||= []).push(b); estourar(b, t); } for (const c of [...W.caixas]) if (Math.hypot(c.x - t.x, c.y - 11 - t.y) < 22) W.pegarCaixa(c); };
  W.passoBonus = h => {
    for (const b of W.baloes) { b.n = Math.min(1, b.n + h * 1.6); b.x = b.x0 + Math.sin(W.t * .7 + b.f) * 7; b.y = b.y0 + Math.sin(W.t * 1.1 + b.f) * 6; }
    for (const c of [...W.caixas]) { if (c.solo && W.cheio(c.x, c.y + 2)) continue; c.solo = false; c.a += h; c.y += 88 * h; if (W.cheio(c.x, c.y + 1)) { c.solo = true; som('baque', c.x, .4); W.poeira(c.x, c.y, 4, .6); } else if (c.y > AGUA) W.caixas.splice(W.caixas.indexOf(c), 1); }
  };

  // ---------- andar e se esconder ----------
  const cel = (x, y) => { for (const k of W.cas) { const c = Math.floor((x - k.x) / C), l = Math.floor((y - k.y) / C); if (c >= 0 && l >= 0 && c < k.nc && l < k.nl) return [k, l * k.nc + c]; } return null; };
  W.temEscada = (k, o) => !!k.esc[o] && !!(k.cel[o - 1] || k.cel[o + 1] || k.cel[o - k.nc] || k.cel[o + k.nc]);
  W.escada = (x, y) => { const q = cel(x, y); return !!q && !q[0].cel[q[1]] && W.temEscada(...q); };
  W.apoia = (x, y) => W.cheio(x, y) || W.escada(x, y);
  W.alcance = (g, n) => {      // casas onde o soldado chega com n passos
    const k = W.cas[g.lado], X = c => k.x + (c + .5) * C, Y = l => k.y + (l + .5) * C, li = (c, l) => X(c) > 20 && X(c) < L - 20 && !W.cheio(X(c), Y(l)) && !W.cheio(X(c), Y(l) - 5), es = (c, l) => W.escada(X(c), Y(l));
    const pe = (c, l) => { for (let q = 0; q <= 19; q++) if (W.cheio(X(c), Y(l) + q)) return Y(l) + q - .5; return es(c, l) || es(c, l + 1) ? Y(l) + C / 2 - .5 : null; };
    const c0 = Math.floor((g.x - k.x) / C), l0 = Math.floor((g.y - 5 - k.y) / C), v = new Map(), f = [{ c: c0, l: l0, n: 0, x: g.x, y: g.y, de: null }]; v.set(c0 + ',' + l0, f[0]);
    while (f.length) { const o = f.shift(); if (o.n >= n) continue; const { c, l } = o, viz = []; for (const s of [-1, 1]) { if (li(c + s, l)) { if (pe(c + s, l) != null) viz.push([c + s, l]); else if (li(c + s, l + 1) && pe(c + s, l + 1) != null) viz.push([c + s, l + 1]); } else if (li(c, l - 1) && li(c + s, l - 1) && pe(c + s, l - 1) != null) viz.push([c + s, l - 1]); }
      if (es(c, l) && li(c, l - 1) && pe(c, l - 1) != null) viz.push([c, l - 1]); if (es(c, l + 1)) viz.push([c, l + 1]);
      for (const [a, b] of viz) { const q = a + ',' + b; if (v.has(q)) continue; const y = pe(a, b); if (y == null || y > AGUA - 4) continue; const e = { c: a, l: b, n: o.n + 1, x: X(a), y, de: o }; v.set(q, e); f.push(e); } }
    return [...v.values()].slice(1).filter(e => W.guardas.every(q => q === g || q.morto || Math.hypot(q.x - e.x, q.y - e.y) > 13));
  };
  W.caminhar = (g, e) => { const p = []; for (let q = e; q.de; q = q.de) p.unshift({ x: q.x, y: q.y }); g.rota = p; g.solo = true; };
  W.passoAndar = (g, h) => { const p = g.rota[0], dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy), v = 92 * h; if (Math.abs(dx) > 1) g.face = Math.sign(dx); g.and = (g.and || 0) + h; if (d <= v) { g.x = p.x; g.y = p.y; g.rota.shift(); som('passo', g.x, .5); if (!g.rota.length) { g.rota = null; g.face = g.lado ? -1 : 1; W.mudou = true; } } else { g.x += dx / d * v; g.y += dy / d * v; } };
  // quanto do céu está tapado para quem está neste ponto (0 = aberto, 1 = escondido)
  W.cobertura = (x, y) => { let n = 0; for (const a of [-1.05, -.6, -.2, .2, .6, 1.05]) for (let d = 14; d < 190; d += 7) if (W.cheio(x + Math.sin(a) * d, y - 14 - Math.cos(a) * d)) { n++; break; } return n / 6; };
  W.parede = (x, y, g) => { const dx = g.x - x, dy = g.y - 14 - y, d = Math.hypot(dx, dy); let n = 0; for (let q = 6; q < d - 5; q += 4) if (W.cheio(x + dx / d * q, y + dy / d * q)) n++; return n >= 3; };
  W.andando = () => W.guardas.some(g => g.rota && !g.morto);
}
