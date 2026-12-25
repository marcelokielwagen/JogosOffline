/* =====================================================================
   VILA — igreja, estação, viaduto, pontes, túneis, trilhos, cercas,
   miudezas e o trem amarelo. Cada trecho do vale vira duas malhas: o
   "grosso" (O, sempre visível) e o "fino" (F, só de perto).
   ===================================================================== */
function fazerIgreja(Z, c) {   // torre branca com agulha e nave de telhado íngreme, como a de Lauterbrunnen
  const { O, F } = Z, bc = '#f2eee4', cinza = '#5d5a5a', orla = '#cfc6b4', ouro = '#b08a35', t = 5.8, T = t / 2, ht = 18.5, zt = c.d / 2 - T, nw = 9.4, nd = 17.5, nh = 7.2, zn = zt - T - nd / 2 + 0.3;
  O.em(c.x, c.y, c.z, c.rot); F.em(c.x, c.y, c.z, c.rot); const chao = (x, z) => alturaMalha(c.x + x * O.k + z * O.s, c.z - x * O.s + z * O.k) - c.y;
  O.caixa('#a39a8c', MT.pedra, t + 0.5, 4, t + 0.5, 0, -1.3, zt); O.caixa(bc, MT.reboco, t, ht, t, 0, ht / 2, zt, { tom: [0.9, 0.9, 1, 1] }); for (const [y, e] of [[6.4, 0.22], [12.4, 0.22], [ht, 0.5]]) O.caixa(orla, MT.reboco, t + e, 0.28, t + e, 0, y, zt);
  // empenas no alto da torre, relógio, janelas do sino e a agulha de oito lados
  const R = 3.15, yb = ht + 1.2, yp = ht + 20.5, oct = (r, y, k) => [Math.sin((k + 0.5) * TAU / 8) * r, y, zt + Math.cos((k + 0.5) * TAU / 8) * r];
  for (let k = 0; k < 4; k++) {
    const a = k * TAU / 4, g = (x, y, z) => [x * Math.cos(a) + z * Math.sin(a), y, zt - x * Math.sin(a) + z * Math.cos(a)], disco = (r, z, cor) => { const p = []; for (let i = 0; i < 20; i++) p.push(g(Math.cos(i / 20 * TAU) * r, 15.9 + Math.sin(i / 20 * TAU) * r, z)); O.face(p, cor); };
    O.face([g(-T, ht, T), g(T, ht, T), g(0, ht + 4.4, T)], bc, MT.reboco); O.face([g(T + 0.15, ht - 0.1, T + 0.3), g(T + 0.1, ht, 0), g(0, ht + 4.7, 0.2), g(0, ht + 4.7, T + 0.3)], cinza, MT.ardosia); O.face([g(0, ht + 4.7, T + 0.3), g(0, ht + 4.7, 0.2), g(-T - 0.1, ht, 0), g(-T - 0.15, ht - 0.1, T + 0.3)], cinza, MT.ardosia);
    disco(1.38, T + 0.05, ouro); disco(1.25, T + 0.09, '#1d2733'); disco(0.95, T + 0.13, '#f3efe3'); O.face([g(-0.06, 15.8, T + 0.2), g(0.06, 15.8, T + 0.2), g(0.05, 16.95, T + 0.2), g(-0.05, 16.95, T + 0.2)], ouro); O.face([g(-0.1, 15.85, T + 0.18), g(0, 15.95, T + 0.18), g(-0.7, 16.35, T + 0.18), g(-0.75, 16.25, T + 0.18)], ouro);
    for (const x of [-0.95, 0.95]) { O.face(arcoPts(1.05, 2.5).map(([p, q]) => g(x + p, 10.25 + q, T + 0.04)), orla, MT.pedra); O.face(arcoPts(0.8, 2.25).map(([p, q]) => g(x + p, 10.35 + q, T + 0.09)), '#2b2119', MT.madeira, { giro: true }); } O.face(arcoPts(0.55, 1.7).map(([p, q]) => g(p, 7.2 + q, T + 0.06)), '#2a333a', MT.vidro);
  }
  for (let k = 0; k < 8; k++) { O.face([oct(R * 1.04, yb, k), oct(R * 1.04, yb, k + 1), oct(1.75, yb + 5, k + 1), oct(1.75, yb + 5, k)], '#575456', MT.ardosia); O.face([oct(1.75, yb + 5, k), oct(1.75, yb + 5, k + 1), [0, yp, zt]], '#575456', MT.ardosia); }
  O.tubo('#c79a3a', -1, [0, yp - 0.5, zt], [0, yp + 2.2, zt], 0.06, 5); O.bola('#d8ab45', 0, yp + 0.4, zt, 0.32); O.caixa('#c79a3a', -1, 0.95, 0.1, 0.1, 0, yp + 1.5, zt);
  // nave, coro e telhado
  const inc = 1.18, H = nw / 2 * inc; O.caixa('#a39a8c', MT.pedra, nw + 0.4, 4, nd + 0.4, 0, -1.3, zn); O.caixa(bc, MT.reboco, nw, nh, nd, 0, nh / 2, zn, { tom: [0.9, 0.9, 0.8, 0.8] });
  O.face([[nw / 2, nh, zn - nd / 2], [-nw / 2, nh, zn - nd / 2], [0, nh + H, zn - nd / 2]], bc, MT.reboco); O.face([[-nw / 2, nh, zn + nd / 2], [nw / 2, nh, zn + nd / 2], [0, nh + H, zn + nd / 2]], bc, MT.reboco); telhado(O, nw, nd, nh, inc, 0.5, 0.35, cinza, '#4b3a2c', MT.ardosia, 0.2, zn);
  const za = zn - nd / 2, ab = (r, y, k) => { const a = k / 5 * Math.PI; return [Math.cos(a) * r, y, za - Math.sin(a) * r]; };
  for (let k = 0; k < 5; k++) { const p = ab(3.4, 0, k), q = ab(3.4, 0, k + 1); O.face([[p[0], -3, p[2]], [q[0], -3, q[2]], [q[0], 6, q[2]], [p[0], 6, p[2]]], bc, MT.reboco); O.face([ab(3.8, 5.8, k), ab(3.8, 5.8, k + 1), [0, 9.6, za - 0.05]], cinza, MT.ardosia); }
  for (const l of [-1, 1]) for (let k = 0; k < 5; k++) { const z = zn + (k - 2) * 3.3, x = l * (nw / 2), f = (w, h, y, e, cor, mt) => O.face(arcoPts(w, h).map(([a, b]) => [x + l * e, y + b, z - l * a]), cor, mt); f(1.35, 3.7, 2.1, 0.04, orla, MT.pedra); f(1.02, 3.35, 2.25, 0.09, '#2a3a48', MT.vidro); O.caixa(bc, MT.reboco, 0.6, 5.2, 0.6, x + l * 0.3, 2.6, z + 1.65); }
  O.face(arcoPts(2.3, 3.6).map(([a, b]) => [a, b, zt + T + 0.05]), orla, MT.pedra); O.face(arcoPts(1.8, 3.25).map(([a, b]) => [a, b, zt + T + 0.1]), '#5a3820', MT.madeira); O.caixa('#9a9184', MT.pedra, 3.4, 0.5, 1.5, 0, -0.12, zt + T + 0.7);
  // muro baixo do cemitério, com lápides, cruzes e flores
  const q = [[-2.2, 17], [-9, 17], [-9, -17], [9, -17], [9, 17], [2.2, 17]];
  for (let j = 0; j < 5; j++) { const a = q[j], b = q[j + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let k = 0; k < n; k++) { const m = (k + 0.5) / n, x = mix(a[0], b[0], m), z = mix(a[1], b[1], m); O.caixa('#aaa294', MT.pedra, Math.hypot(b[0] - a[0], b[1] - a[1]) / n + 0.1, 2, 0.45, x, chao(x, z) - 0.05, z, { ry }); } }
  for (let k = 0; k < 26; k++) {
    const l = k % 2 ? 1 : -1, x = l * (6.3 + (k % 4 > 1 ? 1.5 : 0)), z = -12 + Math.floor(k / 4) * 3.6, y = chao(x, z), md = '#5b4029';
    if (k % 3) F.caixa(k % 5 ? '#8d8a86' : '#d9d5cb', MT.reboco, 0.55, 0.95, 0.14, x, y + 0.4, z); else F.caixa(md, MT.madeira, 0.1, 1.2, 0.1, x, y + 0.6, z).caixa(md, MT.madeira, 0.6, 0.1, 0.1, x, y + 0.85, z);
    for (let j = 0; j < 4; j++) F.bola(['#d3202a', '#f2efe6', '#e6b52c', '#a65bb0'][(j + k) % 4], x - 0.3 + j * 0.2, y + 0.12, z + 0.35, 0.13, 0.12);
  }
}
function fazerEstacao(Z, c) {
  const { O, F } = Z, w = c.w, d = c.d, md = '#8a5a34', vd = '#3e6b45'; O.em(c.x, c.y, c.z, c.rot); F.em(c.x, c.y, c.z, c.rot);
  O.caixa('#a59a89', MT.pedra, w + 0.2, 3.6, d + 0.2, 0, -1.3, 0); O.caixa('#e9e3d6', MT.reboco, w, 2.9, d, 0, 1.45, 0); O.caixa(md, MT.madeira, w + 0.2, 1.7, d + 0.2, 0, 3.75, 0, { giro: true });
  for (const l of [1, -1]) O.face([[-l * (w / 2 + 0.1), 4.6, l * (d / 2 + 0.1)], [l * (w / 2 + 0.1), 4.6, l * (d / 2 + 0.1)], [0, 4.6 + w * 0.22, l * (d / 2 + 0.1)]], md, MT.madeira); telhado(O, w, d, 4.6, 0.44, 1, 1.6, '#7a5140', '#4b3322');
  for (const [z, r] of [[d / 2, 0], [-d / 2, Math.PI]]) for (const x of [-4.6, -2.2, 2.2, 4.6]) janela(O, F, x, 1.0, z, r, 1.0, 1.3, vd, true); for (const l of [1, -1]) O.face([[-0.7 * l, 0, l * (d / 2 + 0.05)], [0.7 * l, 0, l * (d / 2 + 0.05)], [0.7 * l, 2.3, l * (d / 2 + 0.05)], [-0.7 * l, 2.3, l * (d / 2 + 0.05)]], '#3e5a45', MT.madeira);
  O.em(0, 0, 0); F.em(0, 0, 0);   // plataforma ao longo do trilho, com luminárias e bancos
  for (let z = -222; z > -284; z -= 4) { const ry = Math.atan(TRILHO.inc(z - 2)), x = TRILHO.x(z - 2) - 3.05, y = TRILHO.y(z - 2); O.caixa('#b9b2a4', { lado: MT.pedra, topo: MT.reboco }, 2.7, 2.2, 4.1, x, y - 0.62, z - 2, { ry }); O.caixa('#f0ead8', -1, 0.12, 0.03, 4.1, x + 1.2, y + 0.49, z - 2, { ry }); }
  for (const z of [-232, -274]) { const x = TRILHO.x(z) - 3.9, y = TRILHO.y(z) + 0.48; F.tubo('#2e3a34', -1, [x, y, z], [x, y + 3.4, z], 0.05, 5).bola('#f5edd2', x, y + 3.5, z, 0.22).caixa('#6b4a2e', MT.madeira, 0.5, 0.08, 2, x, y + 0.45, z + 3); for (const k of [2.2, 3.8]) F.caixa('#2e3a34', -1, 0.4, 0.45, 0.1, x, y + 0.2, z + k); }
}
function fazerViaduto(Z) {   // arcos de pedra clara sobre o rio turquesa
  const { O } = Z, { x0, z0, x1, z1 } = PONTE_T, L = Math.hypot(x1 - x0, z1 - z0), y = TRILHO.y((z0 + z1) / 2) - 0.62, n = Math.round(L / 13), v = L / n, pil = 1.9, r = (v - pil) / 2, B = 2.35, cor = '#b9ad99', claro = '#cbbfa9', yc = y - 1.15 - r; O.em(x0, 0, z0, Math.atan2(-(z1 - z0), x1 - x0));
  const chao = x => { const a = mix(x0, x1, x / L), b = mix(z0, z1, x / L); return Math.min(altura(a, b), alturaMalha(a, b)) - 2.5; };
  for (let i = 0; i < n; i++) {
    const xc = (i + 0.5) * v, K = 12, pt = (k, e = 0) => { const a = Math.PI * (1 - k / K); return [xc + Math.cos(a) * (r + e), yc + Math.sin(a) * (r + e)]; };
    for (let k = 0; k < K; k++) {
      const [ax, ay] = pt(k), [bx, by] = pt(k + 1), [cx, cy] = pt(k + 1, 0.55), [dx, dy] = pt(k, 0.55); O.face([[ax, ay, -B], [bx, by, -B], [bx, by, B], [ax, ay, B]], '#8f8574', MT.pedra);
      for (const l of [1, -1]) { const q = [[ax, ay, l * B], [bx, by, l * B], [bx, y, l * B], [ax, y, l * B]], s = [[ax, ay, l * (B + 0.06)], [bx, by, l * (B + 0.06)], [cx, cy, l * (B + 0.06)], [dx, dy, l * (B + 0.06)]]; O.face(l > 0 ? q : q.reverse(), cor, MT.pedra); O.face(l > 0 ? s : s.reverse(), k % 2 ? claro : '#a89c88', MT.reboco); }
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = i * v, ponta = i === 0 || i === n, base = chao(x), h = yc - base, pw = ponta ? pil + 3 : pil, dx = i === 0 ? -1.5 : i === n ? 1.5 : 0; O.caixa(cor, MT.pedra, pw, y - base, 2 * B, x + dx, (y + base) / 2, 0);
    if (!ponta) O.caixa(cor, MT.pedra, pw + 0.7, h - 2, 2 * B + 0.7, x, base + (h - 2) / 2, 0).caixa(claro, MT.reboco, pw + 0.4, 0.3, 2 * B + 0.5, x, yc, 0);
  }
  O.caixa(claro, MT.reboco, L + 6, 0.32, 2 * B + 0.7, L / 2, y + 0.1, 0); for (const l of [-1, 1]) O.caixa(cor, MT.pedra, L + 6, 0.95, 0.42, L / 2, y + 0.7, l * (B + 0.05)).caixa(claro, MT.reboco, L + 6, 0.12, 0.6, L / 2, y + 1.22, l * (B + 0.05));
  for (let k = 0; k <= 6; k++) { const x = mix(x0, x1, k / 6), z = mix(z0, z1, k / 6), h = altura(x, z); ALTOS.push({ x, z, y: h, h: y + 5 - h, r: 9, m: 24 }); }
}
function fazerTunel(Z, z, l) {   // boca de túnel de pedra encaixada na encosta; frente = +z local, de onde o trem sai
  const { O } = Z, W = 2.5, h = 5.6, T = 9, H = 9.4, cor = '#a89d8b', esc = '#4a443b', p = arcoPts(W * 2, h, 12).slice(2); O.em(TRILHO.x(z), TRILHO.y(z) - 0.62, z, Math.atan(TRILHO.inc(z)) + (l > 0 ? Math.PI : 0));
  for (let k = 0; k < 12; k++) {
    const [ax, ay] = p[k], [bx, by] = p[k + 1], g = i => { const t = i / 12 * Math.PI; return [Math.cos(t) * (W + 0.6), h - W + Math.sin(t) * (W + 0.6), 0.12]; };
    O.face([[bx, by, 0], [ax, ay, 0], [ax, H, 0], [bx, H, 0]], cor, MT.pedra); O.face([[ax, ay, -9], [bx, by, -9], [bx, by, 0], [ax, ay, 0]].reverse(), esc, MT.pedra, { tom: [1, 1, 0.1, 0.1] }); O.face([[ax, ay, 0.12], g(k), g(k + 1), [bx, by, 0.12]], k % 2 ? '#c4b8a3' : '#978c7a', MT.reboco);
  }
  for (const s of [-1, 1]) {
    O.face(s > 0 ? [[W, -1, 0], [T, -1, 0], [T, H, 0], [W, H, 0]] : [[-T, -1, 0], [-W, -1, 0], [-W, H, 0], [-T, H, 0]], cor, MT.pedra); const q = [[s * W, -1, 0], [s * W, h - W, 0], [s * W, h - W, -9], [s * W, -1, -9]]; O.face(s > 0 ? q : q.reverse(), esc, MT.pedra, { tom: s > 0 ? [1, 1, 0.1, 0.1] : [0.1, 0.1, 1, 1] });
    O.caixa(cor, MT.pedra, 0.9, 6.4, 11, s * (T + 1.2), 1.3, 4.9, { ry: s * 0.24, rx: 0.16 });
  }
  O.face([[-W, -1, -1.3], [W, -1, -1.3], [W, h, -1.3], [-W, h, -1.3]], '#060606'); O.caixa('#c4b8a3', MT.reboco, 2 * T + 1.2, 0.5, 1.3, 0, H + 0.2, -0.3); O.caixa('#56702c', -1, 2 * T, 0.6, 20, 0, H + 0.05, -10);
}
function fazerPonteGente(Z, p) {
  const { O } = Z, L = p.comp, n = Math.max(6, Math.round(L / 2.4)), W = p.w / 2 + 0.35, md = '#7d5836', vig = '#4b3322', Y = k => p.y(k / n), bs = NIVEL(p.a.z) - 4; O.em(p.a.x, 0, p.a.z, Math.atan2(-(p.b.z - p.a.z), p.b.x - p.a.x));
  for (let k = 0; k < n; k++) {
    const a = k * L / n, b = (k + 1) * L / n, y0 = Y(k), y1 = Y(k + 1), alt = p.coberta ? 1.15 : 0.95; O.face([[a, y0, W], [b, y1, W], [b, y1, -W], [a, y0, -W]], '#9a7a56', MT.madeira);
    for (const l of [-1, 1]) {
      const q = [[a, y0 - 0.55, l * W], [b, y1 - 0.55, l * W], [b, y1 + 0.06, l * W], [a, y0 + 0.06, l * W]]; O.face(l > 0 ? q : q.reverse(), md, MT.madeira, { giro: true }); for (const h of p.coberta ? [alt] : [alt * 0.5, alt]) O.tubo(md, MT.madeira, [a, y0 + h, l * W], [b, y1 + h, l * W], 0.06, 4); O.tubo(md, MT.madeira, [a, y0 - 0.3, l * W], [a, y0 + (p.coberta ? 3.1 : alt + 0.1), l * W], 0.09, 4);
      if (p.coberta) { for (let j = 0; j < 7; j++) O.caixa(md, MT.madeira, 0.13, 1.05, 0.05, mix(a, b, (j + 0.5) / 7), mix(y0, y1, (j + 0.5) / 7) + 0.6, l * W); O.tubo(md, MT.madeira, [a, y0 + (k % 2 ? 1.2 : 3), l * W], [b, y1 + (k % 2 ? 3 : 1.2), l * W], 0.07, 4); }
    }
  }
  if (p.coberta) {
    const W2 = W + 1, m = Y(Math.round(n / 2)) + 3.05;
    for (const l of [-1, 1]) { const q = [[-1.2, m - 0.35, l * W2], [L + 1.2, m - 0.35, l * W2], [L + 1.2, m + 2.1, 0], [-1.2, m + 2.1, 0]], b = q.map(v => [v[0], v[1] - 0.12, v[2]]); O.face(l > 0 ? q : q.reverse(), '#66605a', MT.telha); O.face(l > 0 ? b.reverse() : b, '#3f2d1e', MT.madeira); O.caixa(vig, MT.madeira, L + 2.4, 0.2, 0.1, L / 2, m - 0.35, l * W2); }
    for (const x of [-0.6, L + 0.6]) for (const l of [1, -1]) { const q = [[x + l * 0.05, m, W + 0.4], [x + l * 0.05, m, -W - 0.4], [x + l * 0.05, m + 1.75, 0]]; O.face(l > 0 ? q : q.reverse(), md, MT.madeira); }
    ALTOS.push({ x: (p.a.x + p.b.x) / 2, z: (p.a.z + p.b.z) / 2, y: m - 8, h: 11, r: 14, m: 24 });
  }
  for (const x of p.coberta ? [-0.5, L * 0.5, L + 0.5] : [-0.3, L + 0.3]) { const y = Y(lim(Math.round(x / L * n), 0, n)) - 0.4; O.caixa('#a59a89', MT.pedra, x > 0 && x < L ? 1.4 : 2, y - bs, 2 * W + 0.5, x, (y + bs) / 2, 0); }
}
function fazerFerrovia(zona) {
  const passo = 6, br = '#8c8479', ps = '#7d8a80';
  for (let z = TUNEL[0] + 7, nq = 0; z > TUNEL[1] - 7; z -= passo, nq++) {
    const q = z - passo, { O, F } = zona(z), pa = [z, q].map(t => { const i = TRILHO.inc(t), l = Math.sqrt(1 + i * i); return { x: TRILHO.x(t), y: TRILHO.y(t), z: t, nx: 1 / l, nz: -i / l }; }), P = (k, a, h) => [pa[k].x + pa[k].nx * a, pa[k].y + h, pa[k].z + pa[k].nz * a]; O.em(0, 0, 0); F.em(0, 0, 0);
    const fx = (a0, h0, a1, h1, cor, mt, K = O) => K.face([P(0, a0, h0), P(0, a1, h1), P(1, a1, h1), P(1, a0, h0)], cor, mt); fx(-1.75, -0.22, 1.75, -0.22, br, MT.cascalho);
    if (!(emPonte(z) > 0.5 && emPonte(q) > 0.5)) { fx(-3.6, -1.3, -1.75, -0.22, br, MT.cascalho); fx(1.75, -0.22, 3.6, -1.3, br, MT.cascalho); }
    for (const a of [-0.72, 0.72]) { fx(a - 0.045, 0, a + 0.045, 0, '#c9ccd0'); fx(a - 0.045, -0.2, a - 0.045, 0, '#5a4336', -1, F); fx(a + 0.045, 0, a + 0.045, -0.2, '#5a4336', -1, F); }
    const A = P(0, 0, 0), B = P(1, 0, 0), ry = Math.atan(TRILHO.inc(z)); for (let t = 0; t < 1; t += 0.125) F.caixa('#5d4a3a', MT.madeira, 2.3, 0.14, 0.26, mix(A[0], B[0], t), mix(A[1], B[1], t) - 0.17, mix(A[2], B[2], t), { ry, sem: 'b' });
    if (nq % 7 === 3) { O.tubo(ps, -1, P(0, 2.6, -1), P(0, 2.6, 6.6), 0.09, 5).tubo(ps, -1, P(0, 2.6, 6.2), P(0, -0.3, 6.2), 0.045, 4); F.tubo(ps, -1, P(0, 2.6, 5.2), P(0, 0.6, 6.2), 0.03, 4); }   // postes e fios
    F.tubo('#3a3a3a', -1, P(0, 0, 5.45), P(1, 0, 5.45), 0.016, 3).tubo('#3a3a3a', -1, P(0, 0, 6.2), P(1, 0, 6.2), 0.018, 3);
  }
  const { O } = zona(ZR), a = '#7a8580'; O.em(TRILHO.x(ZR), TRILHO.y(ZR), ZR, Math.atan(TRILHO.inc(ZR))); O.caixa(a, -1, 4, 0.7, 21, 0, -0.62, 0); for (const l of [-1, 1]) O.caixa(a, -1, 0.2, 1.1, 21, l * 2, -0.1, 0).caixa('#a89d8b', MT.pedra, 5, 6, 2.4, 0, -3.7, l * 9.6);   // pontezinha de aço sobre o riacho
}
function fazerCercas(zona) {
  for (const c of CERCAS) { const q = c.map(noVale); for (let i = 0; i < q.length - 1; i++) {
    const a = q[i], b = q[i + 1], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 2.7)); let ant = null;
    for (let k = 0; k <= n; k++) {
      const x = mix(a.x, b.x, k / n), z = mix(a.z, b.z, k / n), y = alturaMalha(x, z), { F } = zona(z), j = perlin(x * 1.7, z * 1.7) * 0.12; if (lePint(x, z, 0) > 0.3 || Math.abs(x - RX(z)) < LARG_RIO(z) + 3 || z < TUNEL[0] && Math.abs(x - TRILHO.x(z)) < 5.5) { ant = null; continue; }
      F.em(0, 0, 0); F.tubo('#8b7a64', MT.madeira, [x, y - 0.4, z], [x + j, y + 1.22 + j, z], 0.075, 5); if (ant) for (const h of [0.5, 0.98]) F.tubo('#9a8870', MT.madeira, [ant[0], ant[1] + h + j * 0.5, ant[2]], [x, y + h - j * 0.5, z], 0.05, 4); ant = [x, y, z];
    }
  } }
}
const BANDEIRAS = [], MESAS = [[-222, 62], [-232, 61], [-388, 218], [30, -34], [-338, 47], [736, 42], [-478, 52]];
function miudezas(zona) {   // fonte da praça, mesas, bandeiras, fardos e placas de trilha
  const p = (z, u) => { const q = noVale([z, u]); return [q.x, alturaMalha(q.x, q.z), q.z]; }, com = (z, u, r = 0) => { const Z = zona(z), q = p(z, u); Z.O.em(...q, r); Z.F.em(...q, r); return Z; }, pd = '#a59a89', md = '#9a7044';
  { const { O } = com(-224, 57, 0.1); O.caixa(pd, MT.pedra, 3.4, 0.9, 1.3, 0, 0.3, 0).caixa('#4f8f96', MT.vidro, 3, 0.04, 0.9, 0, 0.76, 0).caixa(pd, MT.pedra, 0.5, 2, 0.5, -1.9, 0.9, 0).tubo('#5a4a30', -1, [-1.7, 1.3, 0], [-1.1, 1.2, 0], 0.05, 5); for (let k = 0; k < 7; k++) O.bola(GERANIO[k % 5], -1.9 + Math.cos(k) * 0.25, 1.98, Math.sin(k) * 0.25, 0.16, 0.13); }
  for (const [z, u, h] of [[-238, 75, 9], [-166, 56, 8]]) { const { O } = com(z, u); O.tubo('#e6e3da', -1, [0, 0, 0], [0, h, 0], 0.07, 6).bola('#d8ab45', 0, h, 0, 0.14); BANDEIRAS.push([...p(z, u), h]); }
  for (const [z, u] of MESAS) { const { F } = com(z, u, 0.4); F.caixa(md, MT.madeira, 2, 0.08, 0.85, 0, 0.76, 0); for (const l of [-1, 1]) F.caixa(md, MT.madeira, 2, 0.07, 0.3, 0, 0.45, l * 0.75).caixa('#6b4a2e', MT.madeira, 0.1, 0.75, 1.5, l * 0.7, 0.38, 0); }
  for (const [z, u] of [[260, 4], [250, -8], [236, 0], [214, -8], [204, 8], [-30, -40], [-50, -30], [-70, -44], [0, -44], [-490, 70], [-510, 62], [-528, 68], [-836, 6], [-848, -6], [806, -16], [830, -26], [-190, -50], [-214, -64], [-236, -60]]) {
    const { O } = com(z, u, u * 0.7); O.tubo('#c2a24e', -1, [-0.65, 0.68, 0], [0.65, 0.68, 0], 0.75, 12); for (const l of [-1, 1]) { const f = []; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; f.push([l * 0.65, 0.68 + Math.sin(a) * 0.75, -l * Math.cos(a) * 0.75]); } O.face(f, '#d3b765'); }
  }
  for (const [z, u] of [[-348, 72], [-166, 50], [64, 20], [-104, -26], [-394, 38], [452, 26]]) { const { F } = com(z, u, z); F.tubo('#7a6a58', MT.madeira, [0, -0.3, 0], [0, 2.5, 0], 0.06, 5); for (let k = 0; k < 3; k++) F.caixa('#e9bd1c', -1, 0.95, 0.17, 0.04, k % 2 ? -0.42 : 0.42, 2.3 - k * 0.22, 0.05, { ry: k * 0.5 - 0.4 }); }
}
function criarBandeiras(raiz) {   // vermelha com a cruz branca, ondulando
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const k = cv.getContext('2d'); k.fillStyle = '#d8232a'; k.fillRect(0, 0, 64, 64); k.fillStyle = '#fff'; k.fillRect(26, 12, 12, 40); k.fillRect(12, 26, 40, 12); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = comNeblina(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })), antes = m.onBeforeCompile; m.customProgramCacheKey = () => 'bandeira';
  m.onBeforeCompile = sh => { antes(sh); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTempo;').replace('#include <begin_vertex>', 'vec3 transformed = position; { float q = position.x; transformed.z += sin(uTempo * 4.2 - q * 3.2) * .22 * q; transformed.y -= q * q * .10; }'); };
  for (const [x, y, z, h] of BANDEIRAS) { const g = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9, 10, 2).translate(0.95, 0, 0), m); g.position.set(x, y + h - 1.1, z); g.rotation.y = -0.7; g.castShadow = true; raiz.add(g); }
}
function fumacas(raiz) {   // fumacinha das chaminés
  const base = [], sem = []; CASAS.forEach((c, i) => { if (!c.fumaca || i % 3 === 1) return; const [a, y, b] = c.fumaca, s = Math.sin(c.rot), k = Math.cos(c.rot); for (let q = 0; q < 14; q++) { base.push(c.x + a * k + b * s, c.y + y, c.z - a * s + b * k); sem.push(q / 14 + i * 0.13, rnd(), rnd()); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(base, 3)); g.setAttribute('aSem', new THREE.Float32BufferAttribute(sem, 3));
  const P = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, mapa: { value: texturaNuvem() } },
    vertexShader: `attribute vec3 aSem; uniform float uTempo; varying float vA, vQ; varying vec3 vMundo; void main(){ float f = fract(aSem.x + uTempo * .055); vec3 p = position + vec3(f * f * 9. + sin(uTempo * .5 + aSem.z * 6.) * f * 1.4, f * 13., f * f * 7. + cos(uTempo * .4 + aSem.y * 6.) * f); vMundo = p;
      vec4 mv = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = min((.9 + f * 5.) * projectionMatrix[1][1] * 420. / -mv.z, 220.); vA = smoothstep(0., .08, f) * (1. - f) * (1. - f); vQ = floor(aSem.y * 4.); }`,
    fragmentShader: `uniform sampler2D mapa; varying float vA, vQ; varying vec3 vMundo; ${GLSL_RUIDO}${GLSL_AR} void main(){ float a = texture2D(mapa, gl_PointCoord * .5 + vec2(mod(vQ, 2.), floor(vQ / 2.)) * .5).a * vA * .5; if (a < .01) discard; gl_FragColor = vec4(comAr(vec3(.80, .84, .90), vMundo), a);
      #include <colorspace_fragment>
    }` })); P.frustumCulled = false; P.renderOrder = 11.5; raiz.add(P);
}

// ---------- o trem amarelo ----------
const TREM = { s: 0, v: 0, sentido: 1, espera: 3, parou: false, carros: [], comp: 17.4 };
function criarTrem(raiz, mat) {
  const faz = cab => {   // comprimento ao longo de z; cab: +1 cabine em +z, -1 em -z, 0 vagão do meio
    const O = new Obra(), am = '#f0b90f', vd = '#1f6b45', esc = '#3b3f43', L = 16.6, W = 1.32, y0 = 0.75, sec = [[-W, y0], [W, y0], [W + 0.04, 1.9], [W - 0.04, 2.95], [W - 0.32, 3.42], [0.45, 3.62], [-0.45, 3.62], [-W + 0.32, 3.42], [-W + 0.04, 2.95], [-W - 0.04, 1.9]], ns = sec.length, zs = [-L / 2, -L / 2 + 0.9, L / 2 - 0.9, L / 2];
    const S = (k, i) => { const z = zs[k], f = k === 0 && cab < 0 || k === 3 && cab > 0, [x, y] = sec[i % ns]; return [x * (f ? 0.86 : 1), y > 2.9 && f ? y - 0.35 : y, z - (f && y > 1.9 ? Math.sign(z) * (y - 1.9) * 0.42 : 0)]; };
    for (let k = 0; k < 3; k++) for (let i = 0; i < ns; i++) O.face([S(k, i), S(k, i + 1), S(k + 1, i + 1), S(k + 1, i)].reverse(), i === 0 ? '#2a2c2e' : i >= 3 && i <= 7 ? '#c9ccca' : am);
    O.face(sec.map((_, i) => S(3, i)), am); O.face(sec.map((_, i) => S(0, i)).reverse(), am);
    for (const l of [-1, 1]) {
      const X = y => l * (y > 1.9 ? mix(W + 0.04, W - 0.04, (y - 1.9) / 1.05) : mix(W, W + 0.04, (y - y0) / 1.15)), Fx = (z0, z1, a, b, cor, mt, e) => { const q = [[X(a) + l * e, a, z1], [X(a) + l * e, a, z0], [X(b) + l * e, b, z0], [X(b) + l * e, b, z1]]; O.face(l > 0 ? q : q.reverse(), cor, mt); };
      Fx(-L / 2 + 1, L / 2 - 1, 0.8, 1.12, vd, -1, 0.03); Fx(-L / 2 + 1, L / 2 - 1, 1.62, 1.68, vd, -1, 0.03); for (let k = 0; k < 6; k++) { const z = -L / 2 + 3.1 + k * 2.08; Fx(z - 0.86, z + 0.86, 1.85, 2.85, '#1b242a', MT.vidro, 0.05); } for (const z of [-L / 2 + 1.45, L / 2 - 1.45]) { Fx(z - 0.5, z + 0.5, 0.85, 2.9, vd, -1, 0.06); Fx(z - 0.32, z + 0.32, 1.85, 2.75, '#1b242a', MT.vidro, 0.1); }
    }
    if (cab) { const l = cab, z = l * L / 2, e = 0.06, q = [[-0.98, 1.95, z + l * e], [0.98, 1.95, z + l * e], [0.86, 2.6, z - l * 0.23], [-0.86, 2.6, z - l * 0.23]]; O.face(l > 0 ? q : q.reverse(), '#141b20', MT.vidro); for (const x of [-0.8, 0.8]) O.caixa('#fff6d8', -1, 0.26, 0.2, 0.1, x, 1.35, z + l * 0.04); O.caixa(vd, -1, 1.1, 0.32, 0.06, 0, 1.32, z + l * 0.03); }
    O.caixa('#24272a', -1, 2, 0.5, L * 0.5, 0, 0.55, 0); for (const z of [-L * 0.32, L * 0.32]) { O.caixa('#2c2f32', -1, 1.9, 0.42, 2.8, 0, 0.5, z); for (const w of [-0.85, 0.85]) for (const l of [-1, 1]) O.tubo(esc, -1, [l * 0.66, 0.42, z + w], [l * 0.82, 0.42, z + w], 0.42, 10); }
    O.caixa('#8f9492', -1, 1.5, 0.3, 4.5, 0, 3.72, 2.2); if (!cab) { for (const l of [-1, 1]) O.tubo(esc, -1, [l * 0.5, 3.7, -3], [l * 0.42, 4.5, -4], 0.035, 4).tubo(esc, -1, [l * 0.42, 4.5, -4], [l * 0.6, 5.4, -3], 0.035, 4); O.caixa(esc, -1, 1.6, 0.05, 0.12, 0, 5.42, -3); }
    return O.malha(raiz, mat);
  };
  TREM.carros = [faz(1), faz(0), faz(-1)];
  const s0 = TRILHO.s(TUNEL[0]) - 40, s1 = TRILHO.s(TUNEL[1]) + 40, est = TRILHO.s(-253); TREM.s = est; TREM.espera = 9; TREM.parou = true;
  TREM.passar = dt => {   // s = meio do trem; sai de um túnel, para na vila, entra no outro e volta
    if (TREM.espera > 0) { TREM.espera -= dt; TREM.v = 0; } else {
      const falta = TREM.parou ? 1e9 : (est - TREM.s) * TREM.sentido, alvo = falta > -1 && falta < 130 ? Math.max(0.5, Math.sqrt(1.24 * Math.max(falta, 0))) : 12.5; TREM.v += lim(Math.min(alvo, 12.5) - TREM.v, -1.2 * dt, 0.6 * dt); TREM.s += TREM.v * TREM.sentido * dt;
      if (!TREM.parou && falta < 0.4 && falta > -4) { TREM.parou = true; TREM.espera = 14; } if (TREM.s < s0 || TREM.s > s1) { TREM.s = lim(TREM.s, s0, s1); TREM.sentido *= -1; TREM.espera = 16; TREM.parou = false; }
    }
    TREM.carros.forEach((m, i) => { const s = TREM.s + (i - 1) * TREM.comp, a = TRILHO.em(lim(s - 5.3, 0, TRILHO.total)), b = TRILHO.em(lim(s + 5.3, 0, TRILHO.total)), dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, z = (a.z + b.z) / 2; m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, z); m.rotation.set(-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0, 'YXZ'); m.visible = z < TUNEL[0] + 8 && z > TUNEL[1] - 8; });
  };
}
function criarVila(raiz) {
  semear(606); const mat = materialObra(), zonas = {}, zona = z => { const k = Math.floor(z / 240); return zonas[k] ||= { O: new Obra(), F: new Obra() }; };
  CASAS.forEach((c, i) => { const Z = zona(c.z); c.tipo === 'igreja' ? fazerIgreja(Z, c) : c.tipo === 'gare' ? fazerEstacao(Z, c) : fazerChale(Z, c, i); ALTOS.push({ x: c.x, z: c.z, y: c.y, h: c.tipo === 'igreja' ? 32 : 5 + c.n * 3.2, r: Math.max(c.w, c.d) / 2 + 3, m: c.tipo === 'igreja' ? 42 : 24 }); });
  fazerViaduto(zona(80)); fazerTunel(zona(TUNEL[0]), TUNEL[0], 1); fazerTunel(zona(TUNEL[1]), TUNEL[1], -1); for (const p of PONTES) fazerPonteGente(zona((p.a.z + p.b.z) / 2), p);
  fazerFerrovia(zona); fazerCercas(zona); miudezas(zona); criarBandeiras(raiz); fumacas(raiz); criarTrem(raiz, mat);
  const finos = []; let tri = 0; for (const k in zonas) { const Z = zonas[k]; tri += (Z.O.P.length + Z.F.P.length) / 9; Z.O.malha(raiz, mat); const f = Z.F.malha(raiz, mat, false); if (f) finos.push(f); }
  return { tri, passar(dt, cam) { TREM.passar(dt); for (const f of finos) { const c = f.geometry.boundingSphere.center; f.visible = Math.hypot(Math.max(Math.abs(cam.x - c.x) - 150, 0), cam.y - c.y, Math.max(Math.abs(cam.z - c.z) - 130, 0)) < (ehToque ? 200 : 340); } } };
}
