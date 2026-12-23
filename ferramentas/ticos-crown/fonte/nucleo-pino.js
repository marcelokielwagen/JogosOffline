'use strict';
// Motor do modo Puxe o Pino (sem gráficos, para o jogo e para o verificador de fases). O castelo é uma grade; a cada passo o que
// pode cai: ouro empilha e escorrega na diagonal, lava e água também escorrem para os lados, monstro só cai. Lava + água = obsidiana
// (parede); lava queima ouro e mata monstro; lava ou monstro ao lado do Rei = derrota; ouro ao lado do Rei = coletado.
// Barril de pólvora (B): cai como o monstro; se a lava encosta, explode e limpa tudo em volta (3x3), até parede de dentro.
// Mapa em texto: # parede, . vazio, G ouro, L lava, W água, M monstro, K rei (2 casas de altura), 1-9/a-f = pino (todas as casas com o mesmo caractere).
const PinoNucleo = (() => {
  const VAZIO = 0, PAREDE = 1, PINO = 2, OURO = 3, LAVA = 4, AGUA = 5, MONSTRO = 6, REI = 7, OBS = 8, BARRIL = 9;
  const CH = { '#': PAREDE, '.': VAZIO, G: OURO, L: LAVA, W: AGUA, M: MONSTRO, K: REI, B: BARRIL };
  function criar(mapa, meta) {
    const H = mapa.length, W = mapa[0].length, g = new Uint8Array(W * H), pid = new Int16Array(W * H).fill(-1), pinos = {}, rei = [];
    let ouro0 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = mapa[y][x], i = y * W + x;
      if (CH[c] !== undefined) { g[i] = CH[c]; if (c === 'G') ouro0++; if (c === 'K') rei.push(i); }
      else { const id = parseInt(c, 16); if (!(id >= 1)) throw new Error('mapa: caractere ' + c); g[i] = PINO; pid[i] = id; (pinos[id] = pinos[id] || { id, cel: [] }).cel.push(i); }
    }
    for (const id in pinos) { const p = pinos[id], xs = p.cel.map(i => i % W), ys = p.cel.map(i => (i / W) | 0); p.horiz = Math.min(...ys) === Math.max(...ys); p.x0 = Math.min(...xs); p.x1 = Math.max(...xs); p.y0 = Math.min(...ys); p.y1 = Math.max(...ys); }
    return { W, H, g, pid, pinos, rei, ouro0, meta: meta || ouro0, ouro: 0, queimado: 0, perdeu: false, passos: 0, feito: new Uint8Array(W * H), puxados: 0, ordem: [] };
  }
  const copia = e => ({ ...e, ev: null, g: e.g.slice(), pid: e.pid.slice(), feito: new Uint8Array(e.W * e.H), pinos: Object.fromEntries(Object.entries(e.pinos).map(([k, p]) => [k, { ...p }])), ordem: [...e.ordem] });
  function puxar(e, id) { const p = e.pinos[id]; if (!p) return false; for (const i of p.cel) { e.g[i] = VAZIO; e.pid[i] = -1; } delete e.pinos[id]; e.puxados++; e.passos = 0; /* o desempate da queda usa o contador de passos: zerar a cada puxão deixa o resultado igual no jogo e no verificador */ e.ordem.push(+id); return true; }
  function explodir(e, i0) { // cadeia: um barril acende o outro; a moldura do castelo e os pinos não quebram
    const { W, H, g } = e, fila = [i0]; g[i0] = VAZIO;
    while (fila.length) { const i = fila.pop(), cx = i % W, cy = (i / W) | 0; if (e.ev) e.ev.push(['bum', i]);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = cx + dx, y = cy + dy, n = y * W + x; if (x < 1 || y < 1 || x > W - 2 || y > H - 2) continue; const t = g[n]; if (t === BARRIL) { g[n] = VAZIO; fila.push(n); } else if (t === OURO) { g[n] = VAZIO; e.queimado++; } else if (t === REI) { e.perdeu = true; e.causa = 'bum'; } else if (t !== PINO) g[n] = VAZIO; } }
  }
  function reagir(e) {
    const { W, H, g } = e; let mexeu = false; const viz = i => { const x = i % W, r = []; if (i >= W) r.push(i - W); if (i < W * (H - 1)) r.push(i + W); if (x > 0) r.push(i - 1); if (x < W - 1) r.push(i + 1); return r; };
    for (let i = 0; i < W * H; i++) if (g[i] === LAVA) for (const n of viz(i)) {
      if (g[n] === AGUA) { g[i] = OBS; g[n] = VAZIO; mexeu = true; if (e.ev) e.ev.push(['obs', i]); break; }
      if (g[n] === OURO) { g[n] = VAZIO; e.queimado++; mexeu = true; if (e.ev) e.ev.push(['queima', n]); }
      else if (g[n] === MONSTRO) { g[n] = VAZIO; mexeu = true; if (e.ev) e.ev.push(['mata', n]); }
      else if (g[n] === BARRIL) { explodir(e, n); mexeu = true; break; }
    }
    for (const r of e.rei) for (const n of viz(r)) {
      if (g[n] === OURO) { g[n] = VAZIO; e.ouro++; mexeu = true; e.coletou = (e.coletou || 0) + 1; }
      else if (g[n] === LAVA || g[n] === MONSTRO) { e.perdeu = true; e.causa = g[n] === LAVA ? 'lava' : 'monstro'; mexeu = true; }
    }
    return mexeu;
  }
  function passo(e) {
    const { W, H, g, feito } = e; feito.fill(0); let mexeu = false; const par = e.passos++ & 1;
    for (let y = H - 2; y >= 0; y--) for (let k = 0; k < W; k++) {
      const x = par ? W - 1 - k : k, i = y * W + x, t = g[i]; if ((t < OURO || t > MONSTRO) && t !== BARRIL || feito[i]) continue;
      const b = i + W;
      if (g[b] === VAZIO) { g[b] = t; g[i] = VAZIO; feito[b] = 1; mexeu = true; continue; }
      if (t === MONSTRO || t === BARRIL) continue;
      const dl = x > 0 && g[i - 1] === VAZIO && g[b - 1] === VAZIO, dr = x < W - 1 && g[i + 1] === VAZIO && g[b + 1] === VAZIO;
      if (dl || dr) { const d = dl && dr ? (((x + y + e.passos) & 1) ? -1 : 1) : dl ? -1 : 1; g[b + d] = t; g[i] = VAZIO; feito[b + d] = 1; mexeu = true; continue; }
      if (t === OURO) { // o ouro rola em direção ao Rei
        const rx = e.rei.length ? e.rei[0] % W : x, d = Math.sign(rx - x); if (d && g[i + d] === VAZIO) { g[i + d] = t; g[i] = VAZIO; feito[i + d] = 1; mexeu = true; }
      } else { // lava e água escorrem para o lado quando há peso em cima (poça de uma casa só fica parada)
        const peso = y > 0 && g[i - W] >= OURO && g[i - W] <= MONSTRO, el = x > 0 && g[i - 1] === VAZIO, er = x < W - 1 && g[i + 1] === VAZIO;
        if (peso && (el || er)) { const d = el && er ? (((x * 3 + y + e.passos) & 1) ? -1 : 1) : el ? -1 : 1; g[i + d] = t; g[i] = VAZIO; feito[i + d] = 1; mexeu = true; }
      }
    }
    if (reagir(e)) mexeu = true; return mexeu;
  }
  const ganhou = e => e.ouro >= e.meta, impossivel = e => e.ouro0 - e.queimado < e.meta;
  function simular(e, max = 500) { let quieto = 0; for (let n = 0; n < max && !e.perdeu && !ganhou(e) && !impossivel(e); n++) { if (passo(e)) quieto = 0; else if (++quieto >= 4) break; } return e; }
  // verificador: tenta todas as ordens de puxar pinos. Devolve o menor número de pinos que vence e quantas ordens vencem com ele.
  function resolver(mapa, meta) {
    const e0 = criar(mapa, meta), ids = Object.keys(e0.pinos).map(Number); let melhor = null, qtd = 0, vit = 0, tot = 0, conj = new Set();
    (function rec(e) {
      for (const id of ids) {
        if (!e.pinos[id]) continue; const f = copia(e); puxar(f, id); simular(f); tot++;
        if (ganhou(f)) { vit++; if (!melhor || f.puxados < melhor.n) { melhor = { n: f.puxados, ordem: f.ordem }; qtd = 1; conj = new Set([[...f.ordem].sort().join()]); } else if (f.puxados === melhor.n) { qtd++; conj.add([...f.ordem].sort().join()); } }
        else if (!f.perdeu && !impossivel(f)) rec(f);
      }
    })(e0);
    return { pinos: ids.length, melhor, ordensMelhor: qtd, conjuntos: conj.size, vitorias: vit, tentativas: tot };
  }
  // menor sequência de pinos que vence a partir do estado atual: busca por camadas, sem repetir estados iguais (rápida até com 9 pinos)
  function solucao(e0, max = 9) {
    let camada = [copia(e0)]; const base = e0.ordem.length, ja = new Set();
    for (let p = 0; p < max && camada.length; p++) {
      const prox = [];
      for (const e of camada) for (const id in e.pinos) {
        const f = copia(e); puxar(f, +id); simular(f); if (ganhou(f)) return f.ordem.slice(base);
        if (f.perdeu || impossivel(f)) continue; const ch = f.g.join('') + '|' + f.ouro; if (!ja.has(ch)) { ja.add(ch); prox.push(f); }
      }
      camada = prox;
    }
    return null;
  }
  const proximo = e0 => solucao(e0)?.[0] ?? null; // dica
  return { VAZIO, PAREDE, PINO, OURO, LAVA, AGUA, MONSTRO, REI, OBS, BARRIL, criar, copia, puxar, passo, simular, ganhou, impossivel, resolver, solucao, proximo };
})();
