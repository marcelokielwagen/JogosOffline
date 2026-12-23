/* desafios.js: pedras de cada fase, 30 desafios, desafio do dia, recordes e prêmios do Estilingue Zen.
   Nada aqui tem relógio, vida ou derrota. Fica salvo à parte (localStorage "zen.desafios.v1");
   o progresso das fases continua em "zen.v1" e só é lido.                                         */
(() => {
'use strict';

const CHAVE = 'zen.desafios.v1', N = Zen.FASES, DIFS = Zen.DIFS, TOTAL = N * DIFS.length;
const LUGAR = ['Jardim de areia', 'Jardim de musgo', 'Bambuzal', 'Lago', 'Outono'];
const int = (v, max) => Number.isInteger(v) && v > 0 ? Math.min(v, max) : 0, ehFase = k => typeof k === 'string' && /^(facil|medio|dificil)\/([1-9]|[1-4]\d|50)$/.test(k);

/* ======================= os 30 desafios ======================= */

// [código, grupo, nome, o que fazer, meta, quanto já tem (r: resumo do progresso)]
const LISTA = [
  ['c1', 'Caminho', 'Primeira pedra', 'Conclua uma fase', 1, r => r.feitas],
  ['c10', 'Caminho', 'Dez passos', 'Conclua 10 fases', 10, r => r.feitas],
  ['c30', 'Caminho', 'Trilha conhecida', 'Conclua 30 fases', 30, r => r.feitas],
  ['c75', 'Caminho', 'Meio do caminho', 'Conclua 75 fases', 75, r => r.feitas],
  ['c150', 'Caminho', 'Caminho inteiro', 'Conclua as 150 fases', 150, r => r.feitas],
  ['j5', 'Caminho', 'Cinco jardins', 'Conclua uma fase em cada jardim', 5, r => r.lugares],
  ['l3', 'Caminho', 'Três luzes', 'Conclua uma fase em cada dificuldade', 3, r => r.luzes],
  ['df', 'Caminho', 'Manhã completa', 'Conclua as 50 fases do Fácil', 50, r => r.porDif.facil],
  ['dm', 'Caminho', 'Tarde completa', 'Conclua as 50 fases do Médio', 50, r => r.porDif.medio],
  ['dd', 'Caminho', 'Entardecer completo', 'Conclua as 50 fases do Difícil', 50, r => r.porDif.dificil],
  ['p1', 'Pontaria', 'De primeira', 'Limpe uma fase com um só lançamento', 1, r => r.primeiras],
  ['p10', 'Pontaria', 'Mão firme', 'Limpe 10 fases com um só lançamento', 10, r => r.primeiras],
  ['p40', 'Pontaria', 'Olhar treinado', 'Limpe 40 fases com um só lançamento', 40, r => r.primeiras],
  ['p100', 'Pontaria', 'Mestre do ricochete', 'Limpe 100 fases com um só lançamento', 100, r => r.primeiras],
  ['pd', 'Pontaria', 'Pouca luz', 'Limpe 10 fases do Difícil com um só lançamento', 10, r => r.primDificil],
  ['s3', 'Pontaria', 'Três seguidas', 'Limpe 3 fases diferentes seguidas, sem errar', 3, r => r.sequencia],
  ['s5', 'Pontaria', 'Cinco seguidas', 'Limpe 5 fases diferentes seguidas, sem errar', 5, r => r.sequencia],
  ['s10', 'Pontaria', 'Dez seguidas', 'Limpe 10 fases diferentes seguidas, sem errar', 10, r => r.sequencia],
  ['b4', 'Batidas', 'Quatro toques', 'Faça 4 batidas em um lançamento', 4, r => r.batidas],
  ['b6', 'Batidas', 'Seis toques', 'Faça 6 batidas em um lançamento', 6, r => r.batidas],
  ['b7', 'Batidas', 'Sete toques', 'Faça 7 batidas em um lançamento', 7, r => r.batidas],
  ['m5', 'Batidas', 'Limpeza completa', 'Apague as 5 formas de uma fase com um só lançamento', 5, r => r.limpas],
  ['m7', 'Batidas', 'Sete de uma vez', 'Apague as 7 formas de uma fase com um só lançamento', 7, r => r.limpas],
  ['t50', 'Pedras', 'Punhado de pedras', 'Junte 50 pedras', 50, r => r.pedras],
  ['t150', 'Pedras', 'Cesto de pedras', 'Junte 150 pedras', 150, r => r.pedras],
  ['t300', 'Pedras', 'Jardim de pedras', 'Junte 300 pedras', 300, r => r.pedras],
  ['g1', 'Pedras', 'Jardim perfeito', 'Ganhe 3 pedras nas 10 fases de um jardim', 10, r => r.melhorJardim],
  ['g5', 'Pedras', 'Cinco jardins perfeitos', 'Ganhe 3 pedras em todas as fases de 5 jardins', 5, r => r.perfeitos],
  ['d1', 'Desafio do dia', 'Bom dia', 'Conclua um desafio do dia', 1, r => r.dias],
  ['d10', 'Desafio do dia', 'Dez visitas', 'Conclua 10 desafios do dia, em qualquer data', 10, r => r.dias]
].map(([id, grupo, nome, texto, meta, valor]) => ({ id, grupo, nome, texto, meta, valor }));

// prêmios só de aparência: quantos desafios cada um pede
const PREMIOS = [
  { tipo: 'seixo', id: 'rio', nome: 'Seixo de rio', pede: 0 }, { tipo: 'seixo', id: 'jade', nome: 'Jade', pede: 3 },
  { tipo: 'seixo', id: 'marmore', nome: 'Mármore', pede: 12 }, { tipo: 'seixo', id: 'ambar', nome: 'Âmbar', pede: 24 },
  { tipo: 'enfeite', id: 'nenhum', nome: 'Sem enfeite', pede: 0 }, { tipo: 'enfeite', id: 'torre', nome: 'Pedras empilhadas', pede: 7 },
  { tipo: 'enfeite', id: 'bacia', nome: 'Bacia de água', pede: 18 }, { tipo: 'enfeite', id: 'tsuru', nome: 'Tsuru de papel', pede: 30 }
];

/* ======================= salvamento ======================= */

const D = { feitos: [], seq: [], sequencia: 0, batidas: 0, limpas: 0, dias: 0, dia: '', diaPedras: 0, seixo: 'rio', enfeite: 'nenhum' };
function carregar() {
  let d = null; try { d = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { /* vazio ou estragado */ }
  if (!d || typeof d !== 'object') d = {};
  D.feitos = LISTA.map(x => x.id).filter(id => Array.isArray(d.feitos) && d.feitos.includes(id));
  D.seq = Array.isArray(d.seq) ? [...new Set(d.seq.filter(ehFase))].slice(0, TOTAL) : [];
  D.sequencia = Math.max(D.seq.length, int(d.sequencia, TOTAL)); D.batidas = int(d.batidas, 99); D.limpas = int(d.limpas, 9); D.dias = int(d.dias, 1e5);
  D.dia = typeof d.dia === 'string' && /^\d{4}-\d\d-\d\d$/.test(d.dia) ? d.dia : ''; D.diaPedras = D.dia ? int(d.diaPedras, 3) : 0;
  for (const t of ['seixo', 'enfeite']) { const p = PREMIOS.find(x => x.tipo === t && x.id === d[t]); D[t] = p && p.pede <= D.feitos.length ? p.id : PREMIOS.find(x => x.tipo === t).id; }
}
function gravar() { try { localStorage.setItem(CHAVE, JSON.stringify(D)); } catch (e) { /* sem espaço: o jogo segue */ } }

/* ======================= contas ======================= */

// pedras de uma fase: 3 com um lançamento, 2 com até três, 1 por concluir
const nota = n => n === 1 ? 3 : n > 1 && n <= 3 ? 2 : 1;
const pedras = (S, dif, f) => S.feitas['okay/' + dif][f - 1] === '1' ? nota(S.melhor['okay/' + dif + '/' + f] || 9) : 0;
function resumo(S) {
  const r = { feitas: 0, porDif: {}, lugares: 0, luzes: 0, primeiras: 0, primDificil: 0, pedras: 0, melhorJardim: 0, perfeitos: 0, sequencia: D.sequencia, batidas: D.batidas, limpas: D.limpas, dias: D.dias }, lugar = new Set();
  for (const d of DIFS) {
    r.porDif[d] = 0; const g = [0, 0, 0, 0, 0];
    for (let f = 1; f <= N; f++) { const p = pedras(S, d, f), j = Math.floor((f - 1) / 10); if (!p) continue; r.feitas++; r.porDif[d]++; r.pedras += p; lugar.add(j); if (p === 3) { r.primeiras++; g[j]++; if (d === 'dificil') r.primDificil++; } }
    if (r.porDif[d]) r.luzes++; for (const q of g) { r.melhorJardim = Math.max(r.melhorJardim, q); if (q === 10) r.perfeitos++; }
  }
  r.lugares = lugar.size; return r;
}
// marca o que acabou de ser cumprido; devolve os desafios e os prêmios novos
function conferir(S) {
  const r = resumo(S), antes = D.feitos.length, novos = LISTA.filter(x => !D.feitos.includes(x.id) && x.valor(r) >= x.meta);
  for (const x of novos) D.feitos.push(x.id);
  return { novos, premios: PREMIOS.filter(p => p.pede > antes && p.pede <= D.feitos.length) };
}

/* ======================= desafio do dia ======================= */

const doisD = n => String(n).padStart(2, '0');
// uma fase por dia, igual em qualquer aparelho e sem internet; só repete depois de passar pelas 150
let ordem = null;
function doDia(agora = new Date()) {
  if (!ordem) { ordem = Array.from({ length: TOTAL }, (_, i) => i); const r = Zen.sorteio(Zen.semente('desafio do dia')); for (let i = TOTAL - 1; i > 0; i--) { const j = r.inteiro(0, i); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; } }
  const a = agora.getFullYear(), m = agora.getMonth(), d = agora.getDate(), k = ordem[(Math.floor(Date.UTC(a, m, d) / 864e5) % TOTAL + TOTAL) % TOTAL], fase = k % N + 1;
  return { data: `${a}-${doisD(m + 1)}-${doisD(d)}`, dif: DIFS[Math.floor(k / N)], fase, lugar: LUGAR[Math.floor((fase - 1) / 10)] };
}

/* ======================= o que o app avisa ======================= */

function errou(S, batidas) { D.seq = []; D.batidas = Math.max(D.batidas, int(batidas, 99)); const n = conferir(S); gravar(); return n; }
function venceu(S, kf, v, dia) {
  D.batidas = Math.max(D.batidas, int(v.combo, 99));
  if (v.lancamentos === 1) { D.limpas = Math.max(D.limpas, int(v.total, 9)); if (!D.seq.includes(kf)) D.seq.push(kf); D.sequencia = Math.max(D.sequencia, D.seq.length); } else D.seq = [];
  if (dia) { const p = nota(v.lancamentos); if (D.dia !== dia) { D.dias++; D.dia = dia; D.diaPedras = p; } else D.diaPedras = Math.max(D.diaPedras, p); }
  const n = conferir(S); gravar(); return { ...n, pedras: nota(v.lancamentos) };
}

/* ======================= janela ======================= */

const $ = id => document.getElementById(id), el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; };
function pedrinhas(n) { const e = el('span', 'pedrinhas'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', n === 1 ? '1 pedra' : n + ' pedras'); for (let i = 0; i < 3; i++) e.append(el('i', i < n ? 'cheia' : '')); return e; }
function barra(n, meta) { const b = el('span', 'progresso'), i = el('i'); i.style.width = Math.min(100, n / meta * 100) + '%'; b.append(i); return b; }
function pintarMenu(S) {
  const d = doDia(), feito = D.dia === d.data, q = D.feitos.length;
  $('dia-fase').textContent = `Fase ${d.fase}, ${Zen.NOMES[d.dif]}. ${d.lugar}`;
  $('dia-estado').replaceChildren(feito ? pedrinhas(D.diaPedras) : el('span', 'ir', 'Jogar')); $('dia').classList.toggle('feito', feito);
  $('des-conta').textContent = `${q} de ${LISTA.length}`; $('des-barra').replaceChildren(barra(q, LISTA.length));
}
function pintar(S, aoEscolher) {
  const r = resumo(S), q = D.feitos.length;
  $('t-desafios').replaceChildren('Desafios ', el('span', '', `${q} de ${LISTA.length}`)); $('des-total').replaceChildren(barra(q, LISTA.length));
  const lista = $('lista-desafios'); lista.replaceChildren(); let grupo = '';
  for (const x of LISTA) {
    if (x.grupo !== grupo) { grupo = x.grupo; lista.append(el('h3', '', grupo)); }
    const ok = D.feitos.includes(x.id), n = Math.min(x.meta, x.valor(r)), li = el('div', 'desafio' + (ok ? ' feito' : '')), t = el('div', 'texto');
    t.append(el('b', '', x.nome), el('span', '', x.texto)); if (!ok && x.meta > 1) t.append(barra(n, x.meta));
    li.append(el('i', 'marca'), t, el('span', 'conta', ok ? 'Feito' : `${n} de ${x.meta}`)); lista.append(li);
  }
  $('recordes').replaceChildren(...[['Fases de primeira', r.primeiras], ['Maior sequência sem errar', D.sequencia], ['Mais batidas em um lançamento', D.batidas], ['Total de pedras', `${r.pedras} de ${TOTAL * 3}`]].map(([n, v]) => { const e = el('div', 'recorde'); e.append(el('b', '', v), el('span', '', n)); return e; }));
  for (const tipo of ['seixo', 'enfeite']) $('premios-' + tipo).replaceChildren(...PREMIOS.filter(p => p.tipo === tipo).map(p => {
    const b = el('button', 'premio'), livre = q >= p.pede; b.type = 'button'; b.disabled = !livre; b.setAttribute('aria-pressed', D[tipo] === p.id);
    b.append(el('i', 'amostra ' + p.id), el('b', '', p.nome), el('span', '', livre ? (D[tipo] === p.id ? 'Em uso' : 'Usar') : `${p.pede} desafios`));
    b.addEventListener('click', () => { D[tipo] = p.id; gravar(); aoEscolher(); pintar(S, aoEscolher); const n = $('premios-' + tipo).querySelector('[aria-pressed=true]'); if (n) n.focus({ preventScroll: true }); }); return b;
  }));
}

carregar();
Zen.Desafios = { LISTA, PREMIOS, D, CHAVE, carregar, gravar, nota, pedras, resumo, conferir, doDia, errou, venceu, pedrinhas, pintarMenu, pintar };
})();
