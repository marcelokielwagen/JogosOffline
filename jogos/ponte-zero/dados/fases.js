// Os 50 níveis. Os 13 primeiros foram desenhados à mão (em balanco.js); do 14 ao 50 são montados aqui a partir deles,
// misturando o céu de um cenário com o chão e os perigos de outro. Todos os níveis ganham 3 chefes:
// dois meio-chefes (um antes e um depois do meio da pista) e o chefe final.
// Tudo é calculado com sorteio de semente fixa: o nível 37 é sempre o mesmo, em qualquer aparelho.

const clona = o => JSON.parse(JSON.stringify(o));
const semente = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const arred = (v, m = 1) => Math.round(v / m) * m;

// ---------- nomes e cores dos chefes repetidos ----------
// cada chefe volta várias vezes: a cada volta ganha um adjetivo e outras cores (giro de matiz)
const ADJ = [['Rubro', 'Rubra'], ['Gélido', 'Gélida'], ['Sombrio', 'Sombria'], ['Dourado', 'Dourada'], ['Tóxico', 'Tóxica'], ['Elétrico', 'Elétrica'], ['Abissal', 'Abissal'], ['Furioso', 'Furiosa'], ['Real', 'Real'], ['Antigo', 'Antiga'], ['Ferrenho', 'Ferrenha'], ['Colossal', 'Colossal']];
const MATIZ = [.5, .33, .66, .16, .83, .25, .58, .08, .42, .75, .92, .05];
const FEMININO = new Set(['cancela', 'sirene', 'carcaca', 'afogada', 'fornalha', 'mae', 'turbina', 'britadeira', 'tampa']);
// vida de referência de cada chefe (a do nível em que ele nasceu); a Mãe vale por 3 etapas
const REF_VIDA = { cancela: 85000, operario: 85000, sirene: 95000, carcaca: 95000, nevasca: 100000, pararaios: 115000, afogada: 125000, guindaste: 130000, fornalha: 105000, mae: 44000, turbina: 120000, colosso: 105000, tita: 125000 };
// quem aparece em cada cenário (o primeiro do lugar, o segundo do céu)
const CHEFES_DE = { tarde: ['cancela', 'carcaca'], manha: ['operario', 'turbina'], noite: ['sirene', 'turbina'], tempestade: ['carcaca', 'pararaios'], inverno: ['nevasca', 'tita'], mare: ['afogada', 'sirene'], aurora: ['guindaste', 'colosso'], apocalipse: ['pararaios', 'colosso', 'tita'], brasa: ['fornalha', 'colosso'], eclipse: ['mae', 'sirene'] };
const MEIOS_DE = { tarde: ['fiscal', 'motoqueiro'], manha: ['britadeira', 'lenhador'], noite: ['motoqueiro', 'arauto'], tempestade: ['tampa', 'estivador'], inverno: ['lenhador', 'tampa'], mare: ['mergulhador', 'estivador'], aurora: ['estivador', 'mergulhador'], apocalipse: ['pregador', 'arauto'], brasa: ['fundidor', 'britadeira'], eclipse: ['arauto', 'pregador'] };

const TODOS_MEIOS = ['fiscal', 'britadeira', 'motoqueiro', 'tampa', 'lenhador', 'pregador', 'mergulhador', 'estivador', 'fundidor', 'arauto'];
const PREMIOS = [{ texto: '+3% de dano para sempre', dano: .03 }, { texto: '+3% de cadência para sempre', cadencia: .03 }, { texto: '+1 soldado no começo de toda partida', soldados: 1 }];

// ---------- textos ----------
const SUBSTANTIVO = { tarde: ['Viaduto', 'Ponte'], manha: ['Obra', 'Canteiro'], noite: ['Avenida', 'Centro'], tempestade: ['Pátio', 'Ferro-velho'], inverno: ['Geleira', 'Pico'], mare: ['Orla', 'Praia'], aurora: ['Cais', 'Estaleiro'], apocalipse: ['Ruínas', 'Escombros'], brasa: ['Fundição', 'Forja'], eclipse: ['Travessia', 'Ponte'] };
const ADJETIVO = { tarde: 'Poente', manha: 'Alvorada', noite: 'Noite', tempestade: 'Tempestade', inverno: 'Gelo', mare: 'Maresia', aurora: 'Aurora', apocalipse: 'Cinzas', brasa: 'Brasa', eclipse: 'Eclipse' };
const DO_LUGAR = { tarde: 'Ponte com hordas pesadas', manha: 'Pista estreita, muros e caixas de armas', noite: 'Portões que correm e cuspidores', tempestade: 'Carros no caminho e portões triplos', inverno: 'O chão escorrega e rolam bolas de neve', mare: 'Zumbis sobem pelas laterais', aurora: 'Carros caem do alto', apocalipse: 'Chuva de meteoros', brasa: 'Jatos de fogo e muros', eclipse: 'A ponte desaba' };
// o que cada um dos primeiros níveis apresenta de novo na horda; depois do 13 tudo se mistura
const ESTREIA = { 1: ['rastejador', 'zumbi caído que continua se arrastando'], 2: ['inchado', 'inchados que estouram: atire de longe'], 3: ['minas', 'minas na pista'], 4: ['saltador', 'saltadores que pulam a linha de frente'], 5: ['gritadora', 'gritadora que apressa a horda'], 6: ['caminhao', 'caminhões sem freio'], 7: ['cacador', 'caçadores que correm de quatro em zigue-zague'], 9: ['ninhada', 'ninhada: ao cair solta três filhotes'], 8: ['elite', 'zumbis de elite'] };
// põe os tipos novos no meio das hordas grandes, sem encostar nas lutas com chefe
function temperar(T, i, rnd, livre) {
  const k = i / 49, tem = t => Object.entries(ESTREIA).some(([n, e]) => e[0] === t && i >= +n), novos = ['inchado', 'saltador', 'gritadora', 'elite', 'cacador', 'ninhada'].filter(tem);
  if (tem('rastejador')) T.rasteja = +(.08 + .12 * k).toFixed(2); if (novos.length) T.novos = novos;
  if (T.defesa) return;
  const QUANTOS = { inchado: 1 + Math.round(2 * k), saltador: 2 + Math.round(4 * k), gritadora: 1 + Math.round(k), elite: 1 + Math.round(2 * k), cacador: 4 + Math.round(5 * k), ninhada: 2 + Math.round(2 * k) }; let j = 0; const mais = [];
  if (novos.length) for (const h of T.hordas) if (h[1] === 'comum' && h[3] !== 'L' && h[2] >= 9 && h[0] > 100 && (rnd() < .42 + .3 * k || !j)) { const e = ESTREIA[i]?.[0], t = novos.includes(e) && j % 2 === 0 ? e : novos[Math.floor(rnd() * novos.length)]; j++; mais.push([h[0] + (t === 'gritadora' ? 5 : 2), t, QUANTOS[t], Math.max(4, h[3] - 1), 4]); }
  T.hordas.push(...mais); T.perigos = T.perigos || [];
  if (tem('minas') && (i === 3 || rnd() < .4)) { T.minas = []; for (let d = 56 + rnd() * 14; d < T.comprimento - 44; d += (36 - 8 * k) * (.7 + rnd() * .6)) if (livre(d)) { const x = (rnd() - .5) * 7.6; T.minas.push([+d.toFixed(1), +x.toFixed(1)]); if (rnd() < .3 + k * .3) T.minas.push([+(d + 1.2).toFixed(1), +(x > 0 ? x - 2.4 - rnd() * 2 : x + 2.4 + rnd() * 2).toFixed(1)]); } }
  if (tem('caminhao') && (i === 6 || rnd() < .35)) for (let d = 60 + rnd() * 20; d < T.comprimento - 50; d += 46 - 14 * k + rnd() * 14) if (livre(d) && livre(d + 24) && !T.perigos.some(p => Math.abs(p[0] - d) < 16) && !(T.blocos || []).some(b => b[1] > d - 10 && b[0] < d + 28)) T.perigos.push([Math.round(d), 'caminhao', [-3.2, 0, 3.2][Math.floor(rnd() * 3)]]);
  T.perigos.sort((a, b) => a[0] - b[0]); ordena(T);
}
const TEMPO = { chuva: 'debaixo de chuva', neblina: 'na neblina' };
const DO_EXTRA = { meteoro: 'meteoros caem do céu', fogo: 'jatos de fogo no caminho', carro: 'carros caem do alto', desaba: 'trechos da ponte desabam', gelo: 'placas de gelo no chão', lateral: 'zumbis sobem pelas laterais' };

// ---------- ajustes de dados de um nível ----------
// empurra tudo que está depois de X por D metros, abrindo espaço para o segundo meio-chefe
function desloca(T, X, D) {
  const c = a => { if (a[0] >= X) a[0] += D; }; (T.minas || []).forEach(c);
  for (const p of T.portoes) if (p.d >= X) p.d += D;
  T.hordas.forEach(c); (T.barris || []).forEach(c); (T.caixas || []).forEach(c); (T.perigos || []).forEach(c);
  for (const b of T.blocos || []) if (b[0] >= X) { b[0] += D; b[1] += D; }
  for (const g of T.gelo || []) if (g[0] >= X) { g[0] += D; g[1] += D; }
  T.comprimento += D;
}
// o melhor lugar para o segundo meio-chefe: o ponto mais longe de tudo, entre 35% e 75% do trecho depois do primeiro
function melhorX(T, m1) {
  const pts = [], ini = m1 + 26, fim = T.comprimento - 60;
  for (const p of T.portoes) pts.push([p.d, p.d]); for (const h of T.hordas) pts.push([h[0], h[0] + (h[4] || 0)]);
  for (const a of [...(T.barris || []), ...(T.caixas || []), ...(T.perigos || [])]) pts.push([a[0], a[0]]);
  for (const b of [...(T.blocos || []), ...(T.gelo || [])]) pts.push([b[0], b[1]]);
  let melhor = null;
  for (let X = m1 + (T.comprimento - m1) * .35; X <= m1 + (T.comprimento - m1) * .75; X += 1) {
    let s = 1e9; for (const [a, b] of pts) if (b > m1 + 6) s = Math.min(s, X < a ? a - X : X > b ? X - b : 0);
    if (!melhor || s > melhor.s) melhor = { X, s };
  }
  return Math.max(ini, Math.min(fim, melhor.X));
}
const escalaPortao = (s, f) => s.replace(/^(t?)([+-])(\d+)$/, (_, t, sg, n) => `${t}${sg}${Math.max(1, Math.round(n * f))}`);
const ordena = T => { T.hordas.sort((a, b) => a[0] - b[0]); T.portoes.sort((a, b) => a.d - b.d); };

// ---------- um chefe repetido vira outro: nome, cor, força ----------
function criaVariante(CHEFES, usos, baseId, k, meio) {
  const B = CHEFES[baseId], n = usos[baseId] = (usos[baseId] ?? 0) + 1, id = `${baseId}_${n}`, f = FEMININO.has(baseId), adj = ADJ[(n - 1) % ADJ.length][f ? 1 : 0];
  const g = B.golpes, dura = !meio && !B.etapas && g.length === 3 && k > .3;
  CHEFES[id] = {
    ...B, nome: `${B.nome} ${adj}`, visual: B.visual || baseId, cor: baseId, matiz: MATIZ[(n - 1) % MATIZ.length] * (k > .6 ? 1 : -1), luz: 0,
    carros: baseId === 'guindaste' || B.carros, golpes: dura ? [g[1], g[2], g[2]] : g,
    aviso: +(B.aviso * (1 - .2 * k)).toFixed(2), pausa: +(B.pausa * (1 - .24 * k)).toFixed(2), vel: +(B.vel * (1 + .18 * k)).toFixed(2), perda: +Math.min(.62, B.perda * (1 + .22 * k)).toFixed(2),
  };
  return id;
}

// ---------- bifurcações: a pista se divide em duas depois do começo e depois de cada meio-chefe ----------
// aqui só se abre o espaço; qual lugar fica de cada lado, e qual é o difícil, é sorteado a cada partida na simulação
function bifurcar(T) {
  const abre = (X, D, em) => { desloca(T, X, D); for (const m of T.meios) if (m.d >= X) m.d += D; T.perigos = T.perigos.filter(p => p[0] < em - 34 || p[0] > em + 14); if (T.minas) T.minas = T.minas.filter(m => m[0] < em - 20 || m[0] > em + 14); return em; };
  T.perigos = T.perigos || []; const a = abre(66, 44, 90); T.rampa += 44; const [m1, m2] = T.meios, b = abre(m1.d + 4, 34, m1.d + 30), c = abre(m2.d + 4, 26, m2.d + 30);
  T.forks = [{ d: a, ate: m1.d }, { d: b, ate: m2.d }, { d: c, ate: T.comprimento }];
}
const livreNada = () => false;
export function montarNiveis(BASE, CHEFES) {
  const usos = {}, NIVEIS = [], chavesMeio = [];
  const gate = ['+10', 'm2', 'b2', 'l2', '+14', 'm2', 'b1', '+18', 'l3', 'm3', 'b3', '+22'];

  // ----- os 13 primeiros: ficam como estão, só ganham o segundo meio-chefe e hordas um pouco maiores -----
  BASE.forEach((B0, i) => {
    const T = clona(B0), k = i / 49, lug = T.cenario;
    T.chave = T.chefe; T.premio = CHEFES[T.chefe].premio; T.lugar = lug;
    if (T.defesa) {
      T.defesa.horda = Math.round(T.defesa.horda * 1.1); T.defesa.dur = 150; T.defesa.metros = Math.round(T.defesa.metros * 1.1);
      T.defesa.bonus = T.defesa.bonus.map(([t, v]) => [Math.round(t * 150 / 118), v]); T.defesa.final = 102;
      const a = criaVariante(CHEFES, usos, 'pregador', .1, true), b = criaVariante(CHEFES, usos, 'fundidor', .2, true);
      T.meios = [{ id: a, d: 0, quando: 34, vida: 15000, tropa: 40, premio: 'm2' }, { id: b, d: 0, quando: 68, vida: 20000, tropa: 46, premio: 'b2' }];
      temperar(T, i, semente(300 + i), () => false); NIVEIS.push(T); return;
    }
    const m1 = T.meio, nuns = k + .1, pool = MEIOS_DE[lug];
    for (const h of T.hordas) h[2] = Math.max(1, Math.round(h[2] * 1.08));
    const X = melhorX(T, m1.d), D = 82; desloca(T, X, D);
    const id2 = criaVariante(CHEFES, usos, pool[(pool[0] === m1.id ? 1 : 0)], nuns, true);
    T.meios = [m1, { id: id2, d: Math.round(X + D / 2), vida: Math.round(m1.vida * 1.25), tropa: Math.round(m1.tropa * 1.2), premio: gate[i % gate.length] }];
    delete T.meio; T.rampa = T.meios[0].d * .8; const m2 = T.meios[1].d;
    temperar(T, i, semente(300 + i), d => ![[0, 44], [m1.d - 30, m1.d + 8], [m2 - 30, m2 + 8], [T.comprimento - 40, T.comprimento + 9]].some(([a, b]) => d >= a && d <= b));
    if (i === 2) T.tempo = 'chuva'; if (i === 6) T.tempo = 'neblina'; if (ESTREIA[i]) T.novo += `. Novidade: ${ESTREIA[i][1]}`; NIVEIS.push(T);
  });

  // ----- do 14 ao 50 -----
  const MOLDES = [2, 5, 0, 7, 3, 9, 1, 6, 4, 10, 8, 12], DEFESAS = new Set([19, 26, 33, 40, 47]), CEUS = ['tarde', 'manha', 'noite', 'mare', 'aurora', 'brasa', 'inverno', 'apocalipse', 'eclipse', 'tempestade'];
  const EXTRAS = ['meteoro', 'fogo', 'carro', 'desaba', 'gelo', 'lateral'], nomes = new Set(), nUso = {}; let molde = 0, lastBoss = '';
  for (let i = BASE.length; i < 50; i++) {
    const k = (i - 12) / 37, rnd = semente(1000 + i * 77), defesa = DEFESAS.has(i);
    const modeloIdx = defesa ? BASE.findIndex(n => n.defesa) : MOLDES[molde++ % MOLDES.length], B0 = BASE[modeloIdx], lug = B0.cenario;
    let ceu = CEUS[(i * 3 + 1) % CEUS.length]; if (ceu === lug && i % 3) ceu = CEUS[(i * 3 + 2) % CEUS.length];
    // nome: substantivo do lugar + palavra do céu, sem repetir
    let nome, q = nUso[lug] = nUso[lug] ?? 0; for (let t = 0; t < 4; t++) { nome = `${SUBSTANTIVO[lug][(q + t) % 2]} ${ADJETIVO[ceu]}`; if (!nomes.has(nome)) break; nome += ` ${t + 2}`; }
    nUso[lug]++; nomes.add(nome);
    const candidatos = [...new Set([...CHEFES_DE[lug], ...CHEFES_DE[ceu]])].sort((p, q) => (usos[p] ?? 0) - (usos[q] ?? 0) || (p === lastBoss) - (q === lastBoss));
    const idChefe = criaVariante(CHEFES, usos, candidatos[0], k, false); lastBoss = candidatos[0];
    const baseChefe = CHEFES[idChefe].cor, vidaF = Math.round(REF_VIDA[baseChefe] * (1.2 + 1.5 * k) / 1000) * 1000;
    const menosUsado = (lista, fora) => lista.filter(x => x !== fora).sort((p, q) => (usos[p] ?? 0) - (usos[q] ?? 0))[0];
    const baseA = menosUsado(MEIOS_DE[lug], null), baseB = menosUsado([...MEIOS_DE[ceu], ...TODOS_MEIOS.filter(x => !MEIOS_DE[ceu].includes(x))], baseA);
    const a = criaVariante(CHEFES, usos, baseA, k, true), b = criaVariante(CHEFES, usos, baseB, k, true);
    const premio = PREMIOS[i % 3], forca = +(2.2 + 1.7 * k).toFixed(2), aviso = +Math.max(.8, (B0.aviso || .9) * (1 - .13 * k)).toFixed(2), hf = Math.min(1.9, 1.14 + .85 * k);
    const T = {
      nome, chave: `n${i + 1}`, forca, aviso, cenario: ceu, lugar: lug, chefe: idChefe, premio, vida: vidaF, tropa: Math.round(64 + 28 * k), inicio: B0.inicio, comprimento: B0.comprimento, adrenalina: true,
      entraY: B0.entraY, escorrega: B0.escorrega, lateral: B0.lateral, heli: B0.heli ? clona(B0.heli) : undefined,
    };
    if (defesa) {
      const D0 = B0.defesa, dur = Math.round(150 + 50 * k), horda = Math.round(D0.horda * (1.25 + 1.1 * k));
      Object.assign(T, { inicio: B0.inicio, comprimento: B0.comprimento, portoes: [], hordas: [], barris: [], caixas: [], escolta: [], tropas: [[['corredor', 8]], [['corredor', 10], ['blindado', 1]], [['corredor', 12], ['blindado', 2], ['atirador', 2]]], heli: { cada: 22, da: ['+8', 'b1', '+10', 'm1', '+12', 'l1', '+14', 'm2'] } });
      T.defesa = { final: Math.round(dur * .68), muro: D0.muro, horda, metros: Math.round(horda * .96), dur, longe: D0.longe, bonus: D0.bonus.map(([t, v]) => [Math.round(t * dur / 118), /^[+]\d+$/.test(v) ? escalaPortao(v, 1.2) : v]) };
      T.meios = [{ id: a, d: 0, quando: 34, vida: Math.round(vidaF * .12 / 1000) * 1000, tropa: Math.round(T.tropa * .7), premio: gate[i % gate.length] }, { id: b, d: 0, quando: Math.round(dur * .45), vida: Math.round(vidaF * .18 / 1000) * 1000, tropa: Math.round(T.tropa * .8), premio: gate[(i + 3) % gate.length] }];
      T.novo = `Parado na muralha: ${horda > 750 ? 'uma horda ainda maior' : 'a horda vem de um lado'} e três chefes, um de cada vez`; temperar(T, i, rnd, livreNada); NIVEIS.push(T); continue;
    }
    // corpo do nível: o do molde, com ajustes
    const M = clona(B0), pm = .25 + .5 * k, tipos = ['corredor', ...(k > .08 ? ['blindado'] : []), ...(k > .18 ? ['atirador'] : []), ...(k > .3 ? ['escudeiro'] : [])];
    const gf = hf * .92, X = melhorX(M, M.meio.d), D = 84;
    M.hordas = M.hordas.flatMap(h => {
      const [d, t, q0, l, p] = h, n = Math.max(1, Math.round(q0 * hf)), out = [[d, t, n, l, p]];
      if (t === 'comum' && q0 >= 14 && rnd() < pm) { const tt = tipos[Math.floor(rnd() * tipos.length)], qq = Math.max(2, Math.round(n * (tt === 'blindado' ? .07 : tt === 'corredor' ? .22 : .13))); out.push([d + 3, tt, qq, l === 'L' ? 'L' : Math.max(4, l - 1), Math.max(2, Math.ceil(qq / 3))]); }
      return out;
    });
    for (const p of M.portoes) { p.l = p.l.map(s => escalaPortao(s, gf)); if (rnd() < .5) p.l.reverse(); }
    M.caixas = (M.caixas || []).map(c => [c[0], c[1], Math.round(c[2] * hf), c[3]]);
    const esc = f => ([q, n]) => [q, Math.max(1, Math.round(n * f))];
    M.escolta = (M.escolta || []).map(esc(hf * .9)); M.tropas = (M.tropas || []).map(f => f.map(esc(hf * .85)));
    desloca(M, X, D); ordena(M);
    const m1d = M.meio.d, m2d = Math.round(X + D / 2);
    // perigos extras: o do céu misturado + um de sorteio
    const proibido = [[0, 44], [m1d - 36, m1d + 8], [m2d - 36, m2d + 8], [M.comprimento - 34, M.comprimento + 5]], livre = d => !proibido.some(([a, b]) => d >= a && d <= b);
    const extra = EXTRAS[(i * 5 + 1) % EXTRAS.length], perigos = M.perigos || (M.perigos = []);
    const sorteia = (tipo, passo, ate) => { let d = 52 + rnd() * passo; while (d < M.comprimento - 40) { if (livre(d) && !perigos.some(p => Math.abs(p[0] - d) < 8)) { if (tipo === 'desaba') perigos.push([Math.round(d), tipo, Math.floor(rnd() * 3) - 1]); else perigos.push([Math.round(d), tipo, +((rnd() - .5) * 5.6).toFixed(1)]); } d += passo * (.7 + rnd() * .6); } };
    const passo = 34 - 13 * k;
    if (extra === 'meteoro' || extra === 'fogo' || extra === 'carro') sorteia(extra, passo);
    else if (extra === 'desaba') sorteia('desaba', passo * 1.15);
    else if (extra === 'gelo') { M.gelo = M.gelo || []; const n = 3 + Math.round(4 * k); for (let j = 0; j < n; j++) { const d = 60 + rnd() * (M.comprimento - 130), x0 = -5.4 + rnd() * 5; if (livre(d) && livre(d + 20)) M.gelo.push([Math.round(d), Math.round(d + 14 + rnd() * 10), +x0.toFixed(1), +(x0 + 4 + rnd() * 6).toFixed(1)]); } }
    else if (extra === 'lateral') { const n = 3 + Math.round(4 * k); for (let j = 0; j < n; j++) { const d = 60 + rnd() * (M.comprimento - 140); if (livre(d)) M.hordas.push([Math.round(d), rnd() < .5 ? 'comum' : 'corredor', Math.round((9 + 16 * k) * hf), 'L', 12]); } T.lateral = true; }
    ordena(M);
    // se o molde já tinha perigos do mesmo tipo muito colados, tira o que invadiu a luta com o chefe
    M.perigos = perigos.filter(p => livre(p[0]) || p[0] < 44).sort((x, y) => x[0] - y[0]);
    // segundo "muro/carro" de brinde quando o céu é de pátio ou obra
    if (!M.blocos?.length && (ceu === 'tempestade' || ceu === 'manha')) { M.blocos = []; for (let j = 0; j < 4 + Math.round(3 * k); j++) { const d = 90 + rnd() * (M.comprimento - 170); if (livre(d) && livre(d + 8)) { const x0 = (rnd() - .5) * 6; M.blocos.push([Math.round(d), Math.round(d) + 5, +(x0 - 1.4).toFixed(1), +(x0 + 1.4).toFixed(1), ceu === 'tempestade' ? 'carro' : 'muro']); } } M.blocos.sort((x, y) => x[0] - y[0]); }
    const m1 = M.meio;
    Object.assign(T, {
      comprimento: M.comprimento, portoes: M.portoes, hordas: M.hordas, barris: M.barris, caixas: M.caixas, escolta: M.escolta, tropas: M.tropas, blocos: M.blocos, perigos: M.perigos, gelo: M.gelo, rampa: Math.round(m1d * .9 + 30),
      meios: [
        { id: a, d: m1d, vida: Math.round(vidaF * .13 / 1000) * 1000, tropa: Math.round(m1.tropa * (1 + .45 * k)), premio: gate[(i + 1) % gate.length] },
        { id: b, d: m2d, vida: Math.round(vidaF * .2 / 1000) * 1000, tropa: Math.round(m1.tropa * (1.2 + .5 * k)), premio: gate[(i + 4) % gate.length] },
      ],
    });
    T.novo = `${DO_LUGAR[lug]}; ${DO_EXTRA[extra]}`;
    if (T.heli) T.novo += '; o helicóptero ajuda';
    const r2 = semente(7000 + i); temperar(T, i, r2, livre); if (T.minas) T.novo += '; minas na pista';
    // tempo: chuva ou neblina em parte dos níveis (a neve e a tempestade já têm o seu)
    if (lug !== 'inverno' && ceu !== 'tempestade' && ceu !== 'inverno') { const q = r2(); if (q < .24 && ceu !== 'brasa' && ceu !== 'apocalipse') T.tempo = 'chuva'; else if (q > .82) T.tempo = 'neblina'; if (T.tempo) T.novo += ', ' + TEMPO[T.tempo]; }
    NIVEIS.push(T);
  }
  NIVEIS.forEach((T, i) => { T.indice = i; if (!T.defesa) bifurcar(T); });
  return NIVEIS;
}
