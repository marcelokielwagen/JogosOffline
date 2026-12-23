'use strict';
// Motor do modo Saída Real (sem gráficos, usado pelo jogo e pelo gerador de pátios). Pátio N x M (largura x comprimento) com veículos de 2 ou 3 casas,
// cada um virado para um lado do seu eixo. Tocar num veículo o faz andar para a frente até sair do pátio, se o caminho estiver livre.
// Veículo = { t: tipo, x, y (canto de cima/esquerda), l: casas, h: true se na horizontal, d: +1 (direita/baixo) ou -1 (esquerda/cima) }.
const NucleoSaida = (() => {
  const celulas = q => Array.from({ length: q.l }, (_, i) => q.h ? [q.x + i, q.y] : [q.x, q.y + i]);
  const frente = q => q.h ? [q.d > 0 ? q.x + q.l - 1 : q.x, q.y] : [q.x, q.d > 0 ? q.y + q.l - 1 : q.y];
  function criar(N, vs, M = N) { return { N, M, v: vs.map((q, i) => ({ ...q, id: i, vivo: true })) }; }
  function ocupacao(e) { const m = new Map(); for (const q of e.v) if (q.vivo) for (const [x, y] of celulas(q)) m.set(y * e.N + x, q.id); return m; }
  function caminho(e, q) { const [fx, fy] = frente(q), dx = q.h ? q.d : 0, dy = q.h ? 0 : q.d, r = []; let x = fx + dx, y = fy + dy; while (x >= 0 && x < e.N && y >= 0 && y < e.M) { r.push([x, y]); x += dx; y += dy; } return r; }
  function bloqueadores(e, q, m = ocupacao(e)) { const s = new Set(); for (const [x, y] of caminho(e, q)) { const id = m.get(y * e.N + x); if (id !== undefined && id !== q.id) s.add(id); } return [...s]; }
  function sair(e, id) { e.v[id].vivo = false; }
  // quem precisa sair antes para o veículo id sair (inclui ele); ok = false se houver ciclo (um trava o outro)
  function fecho(e, id, m = ocupacao(e)) {
    const feito = new Set(), pilha = new Set(); let ok = true;
    (function rec(i) { if (pilha.has(i)) { ok = false; return; } if (feito.has(i)) return; pilha.add(i); for (const b of bloqueadores(e, e.v[i], m)) rec(b); pilha.delete(i); feito.add(i); })(id);
    return { ok, ids: feito };
  }
  const tudoSolucionavel = e => { const m = ocupacao(e); return e.v.every(q => fecho(e, q.id, m).ok); };
  // dica: um veículo livre que faz parte do fecho do veículo real (o primeiro a mover)
  function proximo(e, real) { const m = ocupacao(e), f = fecho(e, real, m); if (!f.ok) return null; for (const i of f.ids) if (e.v[i].vivo && !bloqueadores(e, e.v[i], m).length) return i; return null; }
  return { celulas, frente, criar, ocupacao, caminho, bloqueadores, sair, fecho, tudoSolucionavel, proximo };
})();
