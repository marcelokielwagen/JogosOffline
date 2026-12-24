// Texturas desenhadas por código. T = fator de tamanho (1 no computador, .5 no celular).
import { ale, fbm, ruido, semente, lim, mis, sua } from './mundo.js';
const folha = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
export function tex(c, { cor = true, rep = true, aniso = 8 } = {}) { const t = new THREE.CanvasTexture(c); if (cor) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; return t; }
const pinta = (N, f) => { const [c, g] = folha(N), d = g.createImageData(N, N), D = d.data; for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { const r = f(x / N, y / N); D[i] = r[0]; D[i + 1] = r[1]; D[i + 2] = r[2]; D[i + 3] = r[3] ?? 255; } g.putImageData(d, 0, 0); return c; };
// relevo (altura 0..1) -> mapa de normais
export function normal(H, N, forca) { const [c, g] = folha(N), d = g.createImageData(N, N), D = d.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N], b = H[((y + 1) % N) * N + x] - H[((y + N - 1) % N) * N + x]; let nx = -a * forca, ny = b * forca; const L = 1 / Math.hypot(nx, ny, 1), i = (y * N + x) * 4; D[i] = 127.5 + nx * L * 127.5; D[i + 1] = 127.5 + ny * L * 127.5; D[i + 2] = 127.5 + L * 127.5; D[i + 3] = 255; } g.putImageData(d, 0, 0); return tex(c, { cor: false }); }
const campo = (N, f) => { const H = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = f(x / N, y / N); return H; };

export function areia(N) {
  semente(5); const cor = pinta(N, (u, v) => { const a = fbm(u * 6, v * 6, 5, 6), g = (Math.random() - .5) * 26, e = Math.random() < .004 ? -45 : 0, k = (a - .5) * 34 + g + e; return [226 + k, 208 + k, 174 + k * .92]; });
  // pegadas: bacia do calcanhar e da planta com beirada levantada
  const [c, g] = folha(N); g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
  const marca = (x, y, r, a, e, f) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (x + ox < -r * 3 || x + ox > N + r * 3 || y + oy < -r * 3 || y + oy > N + r * 3) continue; g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.scale(1, e); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(30,30,30,${f})`); q.addColorStop(.6, `rgba(60,60,60,${f * .8})`); q.addColorStop(.8, `rgba(190,190,190,${f * .5})`); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } };
  const m = N / 5;                                   // a textura cobre 5 m
  for (let t = 0; t < 13; t++) { let x = ale(N), y = ale(N), a = ale(6.28); const f = ale(.35, .9); for (let i = 0; i < 9; i++) { const l = i % 2 ? .1 : -.1, px = x - Math.sin(a) * l * m, py = y + Math.cos(a) * l * m; marca((px + N) % N, (py + N) % N, .16 * m, a, .42, f); marca((px - Math.cos(a) * .1 * m + N) % N, (py - Math.sin(a) * .1 * m + N) % N, .08 * m, a, .85, f * .8); x += Math.cos(a) * .36 * m; y += Math.sin(a) * .36 * m; a += ale(-.2, .2); } }
  const px = g.getImageData(0, 0, N, N).data, H = campo(N, () => 0); for (let i = 0; i < N * N; i++) { const u = (i % N) / N, v = (i / N | 0) / N; H[i] = px[i * 4] / 255 * .9 + fbm(u * 10, v * 10, 5, 10) * .8 + Math.random() * .035; }
  return { cor: tex(cor), normal: normal(H, N, N / 90) };
}
export function agua(N) { const H = campo(N, (u, v) => { let s = 0, a = 1; for (const f of [4, 8, 16, 32]) { s += a * (1 - Math.abs(ruido(u * f + 3.1, v * f * 1, f) * 2 - 1)); a *= .52; } return s; }); return normal(H, N, N / 60); }
export function espuma(N) {        // renda de espuma: bolhas de tamanhos misturados
  const cel = (u, v, n, k) => { const x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y); let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cx = ((xi + i) % n + n) % n, cy = ((yi + j) % n + n) % n, px = xi + i + ruido(cx * 7 + .5 + k, cy * 13 + .5), py = yi + j + ruido(cx * 11 + .5, cy * 5 + .5 + k), d = Math.hypot(px - x, py - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
  return tex(pinta(N, (u, v) => { const w = (fbm(u * 5, v * 5, 3, 5) - .5) * .09, r = 1 - lim(cel(u + w, v + w, 7, 0) * 2.6), q = 1 - lim(cel(u - w, v + w, 17, 3) * 2.2), n = fbm(u * 8, v * 8, 4, 8), e = lim(r * .62 + q * .3 + (n - .5) * .7) * 255; return [e, e, e]; }), { cor: false });
}
export function asfalto(N) {
  const cor = pinta(N, (u, v) => { const a = fbm(u * 5, v * 5, 5, 5), k = 84 + (a - .5) * 30 + (Math.random() - .5) * 30; return [k, k, k * 1.02]; });
  return { cor: tex(cor), normal: normal(campo(N, () => Math.random()), N, .55) };
}
// pista vista de cima, mão única: 12 m de comprimento x 11 m. De baixo (praia) para cima (prédios): faixa, faixa e vagas
export function pista(N) {
  const [c, g] = folha(N), m = N / 11, k = N / 12, Y = q => N - q * m, G = pinta(256, (u, v) => { const a = fbm(u * 5, v * 5, 4, 5), k = 80 + (a - .5) * 30 + (Math.random() - .5) * 28; return [k, k, k * 1.03]; }); g.fillStyle = g.createPattern(G, 'repeat'); g.fillRect(0, 0, N, N);
  for (const q of [1.6, 3.2, 5.5, 7.1]) { const w = g.createLinearGradient(0, Y(q + .45), 0, Y(q - .45)); w.addColorStop(0, 'rgba(40,40,44,0)'); w.addColorStop(.5, 'rgba(40,40,44,.22)'); w.addColorStop(1, 'rgba(40,40,44,0)'); g.fillStyle = w; g.fillRect(0, Y(q + .45), N, .9 * m); }
  const L = (x, q, a, b) => { g.fillStyle = 'rgba(234,234,228,.88)'; g.fillRect(x * k, Y(q + b / 2), a * k, b * m); }; L(0, .32, 12, .12); for (const x of [1, 7]) L(x, 4.35, 3.2, .12); L(0, 8.35, 12, .11); for (const x of [0, 6]) { g.fillStyle = 'rgba(234,234,228,.88)'; g.fillRect(x * k, Y(10.8), .1 * k, 2.45 * m); }
  g.strokeStyle = 'rgba(30,30,32,.22)'; g.lineWidth = m * .02; semente(9); for (let i = 0; i < 4; i++) { let x = ale(N), y = ale(N); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) g.lineTo(x += ale(.05, .5) * m, y += ale(-.2, .2) * m); g.stroke(); }
  return tex(c, { aniso: 12 });
}
// ciclovia vermelha gasta, 4 m x 3,5 m, com bordas claras e tracejado amarelo no meio
export function ciclovia(N) {
  const c = pinta(N, (u, v) => { const a = fbm(u * 4, v * 4, 5, 4), k = (a - .5) * 46 + (Math.random() - .5) * 20; return [164 + k, 78 + k * .8, 76 + k * .8]; }), g = c.getContext('2d'), p = N / 3.5; g.fillStyle = 'rgba(236,231,222,.9)'; g.fillRect(0, 0, N, p * .14); g.fillRect(0, N - p * .14, N, p * .14); g.fillStyle = 'rgba(232,186,52,.95)'; g.fillRect(N * .1, N / 2 - p * .05, N * .4, p * .1); return tex(c, { aniso: 12 });
}
export function calcadao(N) {      // pedra portuguesa: fundo claro e ondas escuras largas, com filetes ao lado (8 m x 12,5 m, como na foto dele)
  const w = N, h = Math.round(N * 1.5), [c, g] = folha(w, h), nx = 84, ny = 130, px = w / nx, py = h / ny; semente(3); g.fillStyle = '#8f887b'; g.fillRect(0, 0, w, h);
  const O = (u, f = 0) => Math.sin(u * 6.2832 + f), escuro = (u, z) => { const a = z - (9.3 + 1.15 * O(u)), b = z - (3.1 + .85 * O(u, 2.2)), d = z - (6.5 + .5 * O(u, .9)); return Math.abs(a) < .42 + .16 * O(u, 1.2) || Math.abs(a - 1.0) < .09 || Math.abs(a - 1.34) < .09 || Math.abs(a + .95) < .09 || Math.abs(b) < .30 + .12 * O(u, 3) || Math.abs(b + .72) < .08 || Math.abs(b - .72) < .08 || Math.abs(d) < .07; };
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const u = (x + .5) / nx, z = (1 - (y + .5) / ny) * 12.5, k = ale(-17, 17), q = ale(-9, 7), e = escuro(u, z); g.fillStyle = e ? `rgb(${66 + k * .8},${65 + k * .8},${68 + k * .8})` : `rgb(${208 + k},${199 + k + q * .3},${180 + k + q})`; const i = ale(-.10, .10) * px, j = ale(-.10, .10) * py; g.fillRect(x * px + px * .07 + i, y * py + py * .07 + j, px * ale(.78, .92), py * ale(.78, .92)); }
  return tex(c, { aniso: 12 });
}
export function passeio(N) { const [c, g] = folha(N), n = 8, p = N / n; semente(4); g.fillStyle = '#8c8880'; g.fillRect(0, 0, N, N); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = ale(-9, 9); g.fillStyle = `rgb(${186 + k},${181 + k},${172 + k})`; g.fillRect(x * p + 1, y * p + 1, p - 2, p - 2); } const d = g.getImageData(0, 0, N, N); for (let i = 0; i < d.data.length; i += 4) { const k = (Math.random() - .5) * 16; d.data[i] += k; d.data[i + 1] += k; d.data[i + 2] += k; } g.putImageData(d, 0, 0); return tex(c); }

// Fachadas: 8 x 8 janelas por textura. Devolve cor e "orm" (verde = aspereza, azul = metal).
// 0 vidro azul, 1 varandas brancas, 2 bege com janelas, 3 dourado, 4 cinza com varandas verdes
export function fachada(tipo, N) {
  semente(20 + tipo); const [c, g] = folha(N), [r, q] = folha(N), b = N / 8; const V = (x, y, w, h, cor, asp = .85, met = 0) => { g.fillStyle = cor; g.fillRect(x, y, w, h); q.fillStyle = `rgb(0,${asp * 255 | 0},${met * 255 | 0})`; q.fillRect(x, y, w, h); };
  const PAR = ['#5f7f92', '#efeeea', '#d9c7a6', '#9a855f', '#aeb4b4'][tipo]; V(0, 0, N, N, PAR);
  const vidro = (x, y, w, h, tom) => { const k = ale(-10, 10), [R, G, B] = tom; V(x, y, w, h, `rgb(${R + k},${G + k},${B + k})`, .17, .38); { const s = g.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(0,0,0,.55)'); s.addColorStop(.16, 'rgba(0,0,0,.18)'); s.addColorStop(.5, 'rgba(160,190,210,.10)'); s.addColorStop(1, 'rgba(190,215,230,.26)'); if (tipo) { g.fillStyle = s; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.30)'; g.fillRect(x, y, w * .05, h); } } if (tipo && ale() < .4) { const f = ale(.25, .8); V(x, y, w, h * f, `rgba(222,214,198,${ale(.35, .75)})`, .5, 0); } };
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const x = i * b, y = j * b;
    if (tipo === 0) { vidro(x, y, b, b, [62, 98, 124]); V(x, y + b * .8, b, b * .2, 'rgba(44,72,94,.7)', .16, .5); V(x, y, b * .035, b, '#a9bcc6', .35, .8); V(x + b * .5, y, b * .02, b, '#7f97a4', .35, .8); V(x, y, b, b * .035, '#a9bcc6', .35, .8); }
    else if (tipo === 1) { V(x, y, b, b * .16, '#fbfaf6'); V(x, y + b * .16, b, b * .1, '#b9bab8'); vidro(x + b * .06, y + b * .2, b * .88, b * .56, [52, 72, 82]); V(x + b * .48, y + b * .2, b * .03, b * .56, '#e9ecec', .4, .3); V(x, y + b * .72, b, b * .28, 'rgba(150,185,190,.9)', .14, .35); V(x, y + b * .7, b, b * .025, '#f4f6f6', .3, .6); if (i % 4 === 0) V(x, y, b * .1, b, '#f7f5f0'); }
    else if (tipo === 2) { V(x, y + b * .93, b, b * .07, '#c4b08d'); V(x + b * .2, y + b * .2, b * .6, b * .52, '#f1ebdd'); vidro(x + b * .24, y + b * .24, b * .52, b * .44, [48, 60, 66]); V(x + b * .49, y + b * .24, b * .025, b * .44, '#e8e4da'); if (i % 4 === 2) { V(x + b * .3, y + b * .78, b * .34, b * .14, '#e2e2de'); V(x + b * .33, y + b * .8, b * .2, b * .1, '#8e9294'); } }
    else if (tipo === 3) { V(x, y, b * .24, b, '#ab946c', .45, .25); V(x + b * .24, y, b * .04, b, '#574832'); V(x + b * .28, y + b * .78, b * .72, b * .22, '#c2ab85', .4, .3); vidro(x + b * .28, y, b * .72, b * .78, [58, 44, 30]); V(x + b * .62, y, b * .03, b * .78, '#7a684a', .4, .5); }
    else { V(x, y, b, b * .1, '#d5d9d8'); vidro(x + b * .05, y + b * .14, b * .9, b * .56, [44, 62, 66]); V(x, y + b * .68, b, b * .32, i % 4 < 2 ? 'rgba(104,160,148,.95)' : '#c9cdcc', i % 4 < 2 ? .16 : .8, i % 4 < 2 ? .3 : 0); if (i % 4 === 0) V(x, y, b * .14, b, '#8b9294'); }
  }
  if (tipo) { const d = g.getImageData(0, 0, N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (fbm(x / N * 8, y / N * 3, 3, 8) - .5) * 16, i = (y * N + x) * 4; d.data[i] += k; d.data[i + 1] += k; d.data[i + 2] += k; } g.putImageData(d, 0, 0); }
  return { cor: tex(c), orm: tex(r, { cor: false }) };
}
export function iate(N) {          // fachada das torres gêmeas: 8 andares de vidro com parapeito claro
  semente(61); const [c, g] = folha(N), b = N / 8; g.fillStyle = '#58716b'; g.fillRect(0, 0, N, N); for (let j = 0; j < 8; j++) { for (let i = 0; i < 8; i++) { const k = ale(-16, 16), v = ale() < .25; g.fillStyle = v ? `rgb(${150 + k},${158 + k},${140 + k})` : `rgb(${70 + k},${98 + k},${93 + k})`; g.fillRect(i * b, j * b, b * .94, b * .62); } g.fillStyle = '#dfe3d3'; g.fillRect(0, j * b + b * .62, N, b * .30); g.fillStyle = '#39463f'; g.fillRect(0, j * b + b * .92, N, b * .08); }
  return tex(c);
}
export function mata(N) {          // copa da mata vista de longe
  semente(8); const [c, g] = folha(N); g.fillStyle = '#1d3516'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 1500; i++) { const x = ale(N), y = ale(N), r = N * ale(.012, .04), h = ale(72, 112), l = ale(17, 33); for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (x + ox < -r || x + ox > N + r || y + oy < -r || y + oy > N + r) continue; const q = g.createRadialGradient(x + ox - r * .3, y + oy - r * .35, 0, x + ox, y + oy, r); q.addColorStop(0, `hsl(${h},42%,${l + 10}%)`); q.addColorStop(.6, `hsl(${h},45%,${l}%)`); q.addColorStop(1, `hsla(${h},50%,${l * .35}%,0)`); g.fillStyle = q; g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.fill(); } }
  return tex(c);
}
export function sombreiro(N) {     // rosetas de folhas grandes e ovais, com nervura; uma ou outra amarela ou avermelhada
  semente(12); const [c, g] = folha(N); for (let k = 0; k < 21; k++) { const a = ale(6.283), r = k > 16 ? N * .1 * ale() : N * .27 * Math.sqrt(ale(.3, 1)), X = N / 2 + Math.cos(a) * r, Y = N / 2 + Math.sin(a) * r, t = k / 21; for (let i = 0, n = 9; i < n; i++) { const L = N * ale(.15, .21), v = ale(), [h, sa, l] = v < .007 ? [20, 45, 34] : v < .03 ? [60, 45, 40] : [ale(82, 108), ale(38, 54), mis(17, 37, t) + ale(-4, 5)]; g.save(); g.translate(X, Y); g.rotate(i * 6.283 / n + a + ale(-.2, .2)); g.fillStyle = `hsl(${h},${sa}%,${l}%)`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .35, -L * .12, L * .62, -L * .42, L, 0); g.bezierCurveTo(L * .62, L * .42, L * .35, L * .12, 0, 0); g.fill(); g.strokeStyle = `hsl(${h},${sa}%,${l + 13}%)`; g.lineWidth = N * .004; g.beginPath(); g.moveTo(L * .1, 0); g.lineTo(L * .92, 0); g.stroke(); g.restore(); } } return tex(c, { rep: false, aniso: 4 });
}
export function ramo(N) {          // tufo de folhas largas (amendoeira da orla)
  semente(14); const [c, g] = folha(N); for (let i = 0; i < 120; i++) { const a = ale(6.283), r = N * .38 * Math.sqrt(ale()), x = N / 2 + Math.cos(a) * r, y = N / 2 + Math.sin(a) * r, t = ale(.05, .1) * N; g.save(); g.translate(x, y); g.rotate(ale(6.28)); g.fillStyle = `hsl(${ale(80, 112)},${ale(36, 52) | 0}%,${mis(15, 40, i / 120) + ale(-4, 4) | 0}%)`; g.beginPath(); g.ellipse(0, 0, t, t * .48, 0, 0, 7); g.fill(); g.restore(); } return tex(c, { rep: false, aniso: 4 });
}
export function copaMata(N) {      // copa de árvore da mata: muitas folhinhas em cachos
  semente(17); const [c, g] = folha(N); for (let i = 0; i < 1500; i++) { const k = i / 1500, a = ale(6.283), r = N * .45 * Math.sqrt(ale()) * (.82 + .18 * Math.sin(a * 5 + 1)), x = N / 2 + Math.cos(a) * r, y = N / 2 + Math.sin(a) * r, t = ale(.012, .026) * N; g.fillStyle = `hsl(${ale(78, 118)},${ale(30, 48) | 0}%,${mis(11, 35, k) + ale(-5, 6) - (y / N - .5) * 14 | 0}%)`; g.beginPath(); g.ellipse(x, y, t, t * .6, ale(6.28), 0, 7); g.fill(); } return tex(c, { rep: false, aniso: 4 });
}
export function rede(N) { const [c, g] = folha(N, N / 4), p = N / 64; g.strokeStyle = '#fff'; g.lineWidth = p * .16; for (let i = 0; i <= 64; i++) { g.beginPath(); g.moveTo(i * p, 0); g.lineTo(i * p, N / 4); g.stroke(); if (i <= 16) { g.beginPath(); g.moveTo(0, i * p); g.lineTo(N, i * p); g.stroke(); } } g.fillStyle = '#ffd21f'; g.fillRect(0, 0, N, p * 1.1); g.fillRect(0, N / 4 - p * .8, N, p); return tex(c, { rep: false }); }
export function placa(txt, { fundo = '#123', cor = '#fff', w = 512, h = 128, fonte = '700 78px "Segoe UI",Arial,sans-serif' } = {}) { const [c, g] = folha(w, h); g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.font = fonte; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4, w * .92); return tex(c, { rep: false }); }
export function bandeira() { const [c, g] = folha(400, 280); g.fillStyle = '#0a8f3c'; g.fillRect(0, 0, 400, 280); g.fillStyle = '#ffd500'; g.beginPath(); g.moveTo(34, 140); g.lineTo(200, 34); g.lineTo(366, 140); g.lineTo(200, 246); g.fill(); g.fillStyle = '#152a80'; g.beginPath(); g.arc(200, 140, 70, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 11; g.beginPath(); g.arc(178, 262, 122, -1.98, -.72); g.stroke(); return tex(c, { rep: false }); }
export function lata(N) {          // rótulo inventado
  const [c, g] = folha(N * 2, N), W = N * 2; const q = g.createLinearGradient(0, 0, 0, N); q.addColorStop(0, '#f5c93c'); q.addColorStop(1, '#e39a16'); g.fillStyle = q; g.fillRect(0, 0, W, N);
  g.fillStyle = '#0d5a66'; g.fillRect(0, N * .84, W, N * .16); g.fillStyle = '#fff'; g.fillRect(0, N * .81, W, N * .025); g.fillRect(0, N * .06, W, N * .02);
  for (const x of [W * .25, W * .75]) { g.fillStyle = '#0d5a66'; g.beginPath(); g.ellipse(x, N * .43, N * .37, N * .28, 0, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = N * .016; g.beginPath(); g.ellipse(x, N * .43, N * .34, N * .25, 0, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `italic 800 ${N * .15}px Georgia,serif`; g.fillText('Onda Boa', x, N * .46, N * .6); g.font = `600 ${N * .055}px Arial,sans-serif`; g.fillText('CERVEJA PILSEN', x, N * .56); g.fillText('350 ml', x, N * .94); }
  const t = tex(c), M = 256; semente(6); const H = new Float32Array(M * M); for (let i = 0; i < 420; i++) { const x = ale(M), y = ale(M), r = ale(1.4, 5); for (let b = -6; b < 7; b++) for (let a = -6; a < 7; a++) { const d = Math.hypot(a, b * .8) / r; if (d < 1) { const k = ((y + b | 0) + M) % M * M + ((x + a | 0) + M) % M; H[k] = Math.max(H[k], Math.sqrt(1 - d * d)); } } }
  return { cor: t, normal: normal(H, M, 1.3) };
}
