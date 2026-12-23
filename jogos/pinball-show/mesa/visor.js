// Visor de fliperama: painel de pontinhos cor de âmbar com pontos, bola, turbo e recorde. As mensagens da mesa também passam
// por ele. Nada pisca: a mensagem entra, fica e sai.
const L = 160, A = 30;                     // pontinhos na largura e na altura
// letras de 5 x 7: cada número é uma linha (5 bits)
const F = {
  A: '14,17,17,31,17,17,17', B: '30,17,17,30,17,17,30', C: '14,17,16,16,16,17,14', D: '30,17,17,17,17,17,30', E: '31,16,16,30,16,16,31', F: '31,16,16,30,16,16,16', G: '14,17,16,23,17,17,15',
  H: '17,17,17,31,17,17,17', I: '14,4,4,4,4,4,14', J: '7,2,2,2,2,18,12', K: '17,18,20,24,20,18,17', L: '16,16,16,16,16,16,31', M: '17,27,21,21,17,17,17', N: '17,25,21,19,17,17,17', O: '14,17,17,17,17,17,14',
  P: '30,17,17,30,16,16,16', Q: '14,17,17,17,21,18,13', R: '30,17,17,30,20,18,17', S: '15,16,16,14,1,1,30', T: '31,4,4,4,4,4,4', U: '17,17,17,17,17,17,14', V: '17,17,17,17,17,10,4', W: '17,17,17,21,21,27,17',
  X: '17,17,10,4,10,17,17', Y: '17,17,10,4,4,4,4', Z: '31,1,2,4,8,16,31',
  0: '14,17,17,17,17,17,14', 1: '4,12,4,4,4,4,14', 2: '14,17,1,6,8,16,31', 3: '14,17,1,6,1,17,14', 4: '2,6,10,18,31,2,2', 5: '31,16,30,1,1,17,14', 6: '14,16,16,30,17,17,14', 7: '31,1,2,4,8,8,8', 8: '14,17,17,14,17,17,14', 9: '14,17,17,15,1,1,14',
  '.': '0,0,0,0,0,12,12', ',': '0,0,0,0,4,4,8', '!': '4,4,4,4,4,0,4', '?': '14,17,1,6,4,0,4', ':': '0,12,12,0,12,12,0', '/': '1,1,2,4,8,16,16', '+': '0,4,4,31,4,4,0', '-': '0,0,0,31,0,0,0', '(': '2,4,8,8,8,4,2', ')': '8,4,2,2,2,4,8',
};
for (const k in F) F[k] = F[k].split(',').map(Number);
const LARG = { '.': 2, ' ': 3, I: 5 };
const ACENTO = { '\u0301': [[3, -2], [2, -1]], '\u0300': [[1, -2], [2, -1]], '\u0302': [[2, -2], [1, -1], [3, -1]], '\u0303': [[1, -1], [2, -2], [3, -1], [4, -2]], '\u0327': [[2, 7], [1, 8]] };

export function criarVisor(cv) {
  const g = cv.getContext('2d'), pts = new Uint8Array(L * A);
  let passo = 0, apagado = null, aceso = null, meio = null, ultimo = '', msg = null, msgAte = 0, est = {};
  // pontinho pronto (com o brilho em volta), carimbado depois em cada lugar aceso
  function carimbo(cor, brilho) {
    const c = document.createElement('canvas'), t = Math.ceil(passo * 2); c.width = c.height = t; const q = c.getContext('2d'), m = t / 2;
    if (brilho) { const r = q.createRadialGradient(m, m, 0, m, m, m); r.addColorStop(0, brilho); r.addColorStop(1, 'rgba(255,120,0,0)'); q.fillStyle = r; q.fillRect(0, 0, t, t); }
    q.fillStyle = cor; q.beginPath(); q.arc(m, m, passo * .41, 0, 7); q.fill(); return c;
  }
  function medir() {
    const w = cv.clientWidth; if (!w) return;
    const d = Math.min(3, window.devicePixelRatio || 1); passo = w * d / L; cv.width = Math.round(w * d); cv.height = Math.round(passo * A);
    aceso = carimbo('#ffb53a', 'rgba(255,130,20,.5)'); meio = carimbo('#c56a14', 'rgba(255,110,10,.2)');
    apagado = document.createElement('canvas'); apagado.width = cv.width; apagado.height = cv.height; const q = apagado.getContext('2d'); q.fillStyle = '#0b0604'; q.fillRect(0, 0, cv.width, cv.height); q.fillStyle = '#23120a';
    for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) { q.beginPath(); q.arc((x + .5) * passo, (y + .5) * passo, passo * .34, 0, 7); q.fill(); }
    ultimo = '';
  }
  const poe = (x, y, k) => { if (x >= 0 && x < L && y >= 0 && y < A) pts[y * L + x] = k; };
  const letras = t => { const r = []; for (const c of t.toUpperCase().normalize('NFD')) { if (ACENTO[c]) { if (r.length) r[r.length - 1].ac = ACENTO[c]; } else r.push({ c, l: LARG[c] || 5 }); } return r; };
  const largura = (ls, e) => ls.reduce((s, q) => s + (q.l + 1) * e, -e);
  // e = tamanho (1 ou 2); k = 1 meia-luz, 2 aceso
  function escrever(t, x, y, k = 2, e = 1) {
    for (const q of letras(t)) {
      const f = F[q.c], dx = q.c === '.' ? -1 : 0, p = (a, b) => { for (let i = 0; i < e; i++) for (let u = 0; u < e; u++) poe(x + (a + dx) * e + i, y + b * e + u, k); };
      if (f) for (let b = 0; b < 7; b++) for (let a = 0; a < 5; a++) if (f[b] >> (4 - a) & 1) p(a, b);
      if (q.ac) for (const [a, b] of q.ac) p(a, b);
      x += (q.l + 1) * e;
    }
  }
  const centro = (t, y, k, e = 1) => escrever(t, Math.round((L - largura(letras(t), e)) / 2), y, k, e);
  const curto = n => n >= 1e7 ? Math.floor(n / 1e6) + 'M' : n >= 1e6 ? (Math.floor(n / 1e5) / 10).toLocaleString('pt-BR') + 'M' : n >= 1e4 ? Math.floor(n / 1000) + 'K' : String(n);
  function desenhar() {
    pts.fill(0);
    if (msg && performance.now() < msgAte) {
      const n = msg.length;
      if (n === 1) centro(msg[0], 8, 2, largura(letras(msg[0]), 2) <= L ? 2 : 1);
      else if (n === 2 && largura(letras(msg[1]), 2) <= L && /^[\d.]+$/.test(msg[1])) { centro(msg[0], 3, 1); centro(msg[1], 13, 2, 2); }
      else msg.forEach((t, i) => centro(t, (n === 2 ? [6, 18] : [2, 12, 22])[i], i ? 1 : 2));
    } else if (est.jogando) {
      const t = Math.round(est.pontos).toLocaleString('pt-BR'), l = largura(letras(t), 2), e = l <= 106 ? 2 : 1;
      escrever(t, 1 + Math.round((106 - (e === 2 ? l : largura(letras(t), 1))) / 2), e === 2 ? 8 : 11, 2, e);
      for (let y = 2; y < A - 2; y += 2) poe(109, y, 1);
      escrever(`BOLA ${est.bola}/${est.total}`, 112, 2, 1); escrever(est.nomeTurbo || 'TURBO', 112, 12, 1); escrever('X' + est.turbo, 148, 12, 2); escrever('REC', 112, 22, 1); escrever(curto(est.melhor), 132, 22, 1);
    } else { centro('RECORDE', 3, 1); centro(Math.round(est.melhor || 0).toLocaleString('pt-BR'), 13, 2, 2); }
    const chave = pts.join(''); if (chave === ultimo || !passo) return; ultimo = chave;
    g.drawImage(apagado, 0, 0); const m = aceso.width / 2;
    for (let i = 0; i < pts.length; i++) if (pts[i]) g.drawImage(pts[i] === 2 ? aceso : meio, (i % L + .5) * passo - m, (Math.floor(i / L) + .5) * passo - m);
  }
  medir(); new ResizeObserver(() => { medir(); desenhar(); }).observe(cv);
  let antes = '';
  return {
    mensagem(t, s) { msg = t.split('\n').slice(0, 3); msgAte = performance.now() + s * 1000; antes = ''; },
    // só redesenha quando algum número muda
    mostrar(e) { est = e; const k = [e.jogando, Math.round(e.pontos), e.bola, e.turbo, e.melhor, performance.now() < msgAte, passo].join(); if (k !== antes) { antes = k; desenhar(); } },
  };
}
