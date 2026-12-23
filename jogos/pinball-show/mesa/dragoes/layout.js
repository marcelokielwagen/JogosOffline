// Desenho da "Mesa dos Dragões" (mesmas medidas e mesmos nomes de mesa/layout.js, para a física servir às duas).
// Embaixo: o gongo tapa a boca do dragão no centro; dois ninhos nos lados e um atrás dele; duas voltas por fora; 3 braseiros.
// Em cima (andar 1): a Arena, suspensa no fundo. As duas rampas de metal sobem até ela; lá um dragão alado persegue um
// guerreiro, há 3 armas para acertar e duas palhetas pequenas. Quem cai da arena desce por um trilho até a palheta.
export const W = 400, H = 960, R = 8, ZV = 70, ZA = 110, Z = [0, ZA], RALO = 958, VARANDAS = { 1: { jogo: { x0: 70, x1: 300, y0: 48, y1: 214 } } };

function curva(pts, n = 10) {
  const s = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let k = 0; k < n; k++) s.push(a.map((_, e) => cr(a[e], b[e], c[e], d[e], k / n))); }
  s.push(pts[pts.length - 1]); return s;
}
const espelho = pts => pts.map(([x, ...r]) => [370 - x, ...r]);

// ---------- Paredes ----------
export const paredes = [], LINHAS = [];
function seg(ax, ay, bx, by, o) { const p = Object.assign({ ax, ay, bx, by, r: 3, e: .45, f: .015, andar: 0, tipo: 'parede' }, o); paredes.push(p); return p; }
function linha(pts, o = {}) { LINHAS.push(Object.assign({ andar: 0, pts, tipo: 'parede' }, o)); for (let i = 0; i < pts.length - 1; i++) seg(...pts[i], ...pts[i + 1], o); }
const dupla = (pts, o) => { linha(pts, o); linha(espelho(pts), o); };

export const ARCO = [];
for (let i = 0; i <= 48; i++) { const t = Math.PI * (1 + i / 48); ARCO.push([200 + 180 * Math.cos(t), 200 + 180 * Math.sin(t)]); }
linha([[20, 966], [20, 200], ...ARCO.slice(1, -1), [380, 200], [380, 966]], { tipo: 'contorno' });
linha([[350, 966], [350, 164]], { tipo: 'madeira' });
seg(380, 140, 352, 162, { tipo: 'portao', mao: [-.62, -.79] });
seg(112, 80, 94, 52, { tipo: 'portinhola', porta: 'arco', mao: [.84, -.54], e: .18 });

// Voltas por fora
dupla(curva([[56, 606], [56, 420], [56, 236], [62, 184], [78, 146]], 5), { tipo: 'guia' });
// Telhado das rampas: quem desce por cima escorrega para o meio
dupla([[56, 474], [112, 502], [112, 540]], { tipo: 'rampa' });
// Cabeça do dragão: um "U" de cabeça para baixo, aberto para o jogador
linha([[144, 372], [148, 326], [162, 300], [185, 284], [208, 300], [222, 326], [226, 372]], { tipo: 'cabeca' });
// Parte de baixo: desvios, corredores, estilingues e pinos
dupla([[20, 680], [43, 716], [43, 726], [20, 746]], { tipo: 'desvio', e: .25 });
dupla([[46, 754], [46, 804], [114, 841]], { tipo: 'guia' });
export const ESTILINGUES = [{ a: [72, 746], b: [72, 786], c: [104, 804], flash: 0 }, { a: [298, 746], b: [298, 786], c: [266, 804], flash: 0 }];
for (const s of ESTILINGUES) { seg(...s.a, ...s.b, { e: .6, tipo: 'borracha', est: s }); seg(...s.b, ...s.c, { e: .6, tipo: 'borracha', est: s }); seg(...s.a, ...s.c, { e: .6, tipo: 'borracha', est: s, chute: 420 }); }
export const PINOS = [[98, 722], [272, 722]];
for (const [x, y] of PINOS) seg(x, y, x, y, { r: 5, e: .7, tipo: 'pino' });

// Arena: paredes de pedra em volta, funil para as palhetas pequenas
export const ARENA = [[130, 193], [70, 160], [70, 62], [88, 46], [282, 46], [300, 62], [300, 160], [240, 193]];
linha(ARENA, { andar: 1, tipo: 'arena', e: .4 });

// ---------- Peças ----------
export const BUMPERS = [[140, 214], [230, 214], [185, 172]].map(([x, y], i) => ({ x, y, r: 15, andar: 0, i, flash: 0 }));        // lanternas
// Escamas: 4 alvos que caem, dois de cada lado, na beirada das rampas
export const TECLAS = [[116, 503], [116, 522], [254, 503], [254, 522]].map(([x, y], i) => ({ i, ax: x, bx: x, ay: y, by: y + 16, andar: 0, acesa: false, toque: -9 }));
// Gongo: tapa a boca do dragão; quando a boca abre ele sobe e a bola passa
export const ALVOS = [{ grupo: 'gongo', andar: 0, ax: 156, ay: 372, bx: 214, by: 372, porta: 'boca', i: 0, aceso: false, toque: -9 },
  ...[100, 185, 270].map((x, i) => ({ grupo: 'armas', andar: 1, ax: x - 13, bx: x + 13, ay: 54, by: 54, i, aceso: false, toque: -9 }))];
export const PORTAS = { arco: { aberta: true }, boca: { aberta: false }, ninho0: { aberta: false }, ninho1: { aberta: false }, ninho2: { aberta: false } };
export const NINHOS = [{ x: 84, y: 456 }, { x: 286, y: 456 }, { x: 185, y: 226 }].map((n, i) => ({ nome: 'ninho' + i, i, andar: 0, ...n, espera: 0, porta: 'ninho' + i, guarda: true, vmax: 1500 }));
export const BOCA = { x: 185, y: 322 };
export const BURACOS = [...NINHOS, { nome: 'boca', andar: 0, ...BOCA, espera: .9, porta: 'boca', vmax: 3200, saidas: ['bocaE', 'bocaD'] }];
export const LANCADOR = { x: 366, base: 900, curso: 30 };
export const CATRACAS = [{ x0: 23, x1: 53, y: 520, ang: 0, w: 0 }, { x0: 317, x1: 347, y: 520, ang: 0, w: 0 }];
export const LETRAS = [[33, 'F'], [59, 'O'], [311, 'G'], [337, 'O']].map(([x, letra], i) => ({ i, letra, x, y: 776, andar: 0, acesa: false, toque: -9 }));
export const ALTAS = [];
export const VOLTAS = [{ lado: 'E', x: 38, y: 300, toque: -9 }, { lado: 'D', x: 332, y: 300, toque: -9 }];

const palheta = (lado, px, py, len, rb, rt, andar = 0) => { const esq = lado === 'E', rep = esq ? .5 : Math.PI - .5, cima = esq ? -.45 : Math.PI + .45; return { andar, lado, px, py, len, rb, rt, rep, cima, ang: rep, w: 0, wReal: 0, apertada: false }; };
export const palhetas = [palheta('E', 116, 850, 60, 10, 5.5), palheta('D', 254, 850, 60, 10, 5.5), palheta('E', 134, 198, 35, 6, 3.5, 1), palheta('D', 236, 198, 35, 6, 3.5, 1)];

// peças que só existem na outra mesa: ficam desligadas
export const VINIL = { x: 0, y: 0, r: 0, andar: -1, w: 0, alvo: 0, ang: 0 };
// dragão alado da arena (a física chama de COMETA o alvo que se mexe)
export const COMETA = { andar: 1, x: 185, y: 112, x0: 185, y0: 112, amplitude: 74, r: 15, vx: 0, vy: 0, fase: 0, vivo: true, batidas: 0, precisa: 4, toque: -9, volta: 0 };

// ---------- Trilhas ----------
function trilha(pts, extra) { const T = Object.assign({ pts: [], L: 0 }, extra); let d = 0; pts.forEach((p, i) => { if (i) { const a = pts[i - 1]; d += Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]); } T.pts.push({ x: p[0], y: p[1], z: p[2], d }); }); T.L = d; return T; }
export const TRILHAS = { lancador: trilha([[LANCADOR.x, LANCADOR.base, 0], [LANCADOR.x, 520, 0], [LANCADOR.x, 168, 0]], { nome: 'lancador', andarIni: 0, andarFim: 0 }) };
// Costas e Cauda: sobem pelos lados e entram na arena, uma por cada ponta
const subida = [[84, 536, 0], [84, 510, 10], [84, 470, 32], [78, 410, 62], [62, 340, 88], [48, 270, 108], [42, 200, 120], [46, 140, 124], [60, 108, 121], [82, 96, 114], [104, 96, ZA]];
TRILHAS.costas = trilha(curva(subida, 7), { nome: 'costas', andarIni: 0, andarFim: 1, k: 1050, cano: true, vmax: 260, boca: { x0: 62, x1: 109, y: 534, dir: -1 } });
TRILHAS.cauda = trilha(curva(espelho(subida), 7), { nome: 'cauda', andarIni: 0, andarFim: 1, k: 1050, cano: true, vmax: 260, boca: { x0: 261, x1: 308, y: 534, dir: -1 } });
// Descidas: quem cai da arena desce pelo lado e chega macio na palheta
const descida = [[160, 208, ZA], [150, 226, ZA], [130, 256, 108], [112, 310, 100], [98, 380, 88], [74, 460, 72], [46, 540, 56], [31, 620, 38], [30, 690, 22], [49, 740, 12], [57, 768, 3], [59, 790, 0], [59, 798, 0]];
TRILHAS.descidaE = trilha(curva(descida, 6), { nome: 'descidaE', andarIni: 1, andarFim: 0, vmax: 300, boca: { x0: 60, x1: 185, y: 206, dir: 1 } });
TRILHAS.descidaD = trilha(curva(espelho(descida), 6), { nome: 'descidaD', andarIni: 1, andarFim: 0, vmax: 300, boca: { x0: 185, x1: 310, y: 206, dir: 1 } });
// O dragão cospe a bola de volta, para um lado ou para o outro
const cuspe = [[BOCA.x, BOCA.y, 0], [184, 350, 10], [180, 396, 10], [174, 440, 0]];
TRILHAS.bocaE = trilha(cuspe, { nome: 'bocaE', andarIni: 0, andarFim: 0, cinem: 420, saida: 420 });
TRILHAS.bocaD = trilha(espelho(cuspe), { nome: 'bocaD', andarIni: 0, andarFim: 0, cinem: 420, saida: 420 });
