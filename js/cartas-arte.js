// Desenho das cartas (papel, números grandes, figuras J/Q/K e verso), feito em canvas na medida exata da tela.
// Tudo em unidades de carta: largura = 100. Naipes: 0 ♠, 1 ♥, 2 ♣, 3 ♦.
const CartasArte = (() => {
  const NAIPE = ['M12 2s8 6.5 8 11.5a4 4 0 0 1-7 2.6c.2 2 .8 3.6 2 4.9H9c1.2-1.3 1.8-2.9 2-4.9a4 4 0 0 1-7-2.6C4 8.5 12 2 12 2z', 'M12 21s-8-5.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 11-8 11z', 'M12 2a4.2 4.2 0 0 1 3.6 6.4A4.2 4.2 0 1 1 13 15.6c.2 2.2.8 3.8 2 5.4H9c1.2-1.6 1.8-3.2 2-5.4a4.2 4.2 0 1 1-2.6-7.2A4.2 4.2 0 0 1 12 2z', 'M12 2l7.5 10L12 22 4.5 12z'].map(d => new Path2D(d));
  const ROT = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const FONTE = 'Cambria, "Noto Serif", "Droid Serif", "Times New Roman", serif';
  const TINTA = [['#2b3040', '#0d0f16'], ['#d63440', '#93101f']];
  const ouro = (x, y0, y1) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f6dc92'); g.addColorStop(.45, '#c9962f'); g.addColorStop(1, '#8a5a12'); return g; };
  const redondo = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };

  function naipe(x, n, cx, cy, t, relevo) {
    const [c1, c2] = TINTA[n % 2], k = t / 24;
    x.save(); x.translate(cx - t / 2, cy - t / 2); x.scale(k, k);
    const g = x.createLinearGradient(4, 2, 20, 22); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fill(NAIPE[n]);
    if (relevo) { x.save(); x.clip(NAIPE[n]); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.3)'; x.translate(.45, .55); x.stroke(NAIPE[n]); x.translate(-.9, -1.1); x.strokeStyle = 'rgba(0,0,0,.3)'; x.stroke(NAIPE[n]); x.restore(); }
    x.restore();
  }
  // Número do canto: encaixa pela altura real da letra, para ficar grande e igual em qualquer aparelho.
  function indice(x, n, v, alt) {
    x.save(); x.font = `700 60px ${FONTE}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    const h = x.measureText('8').actualBoundingBoxAscent || 40, m = x.measureText(ROT[v]), larg = m.actualBoundingBoxRight + m.actualBoundingBoxLeft || 30, ky = alt / h, kx = Math.min(ky * 1.08, 52 / larg);
    x.translate(6 + m.actualBoundingBoxLeft * kx, 7 + alt); x.scale(kx, ky);
    x.fillStyle = TINTA[n % 2][1]; x.lineWidth = 1.6; x.strokeStyle = TINTA[n % 2][1]; x.lineJoin = 'round'; x.fillText(ROT[v], 0, 0); x.strokeText(ROT[v], 0, 0); x.restore();
  }

  // ---------- Figuras: busto de baralho antigo, num quadro de 100 x 112 ----------
  function figura(x, n, v) {
    const verm = n % 2, R = verm ? ['#b3202e', '#6f0f1c'] : ['#27407a', '#121f45'], S = verm ? '#27407a' : '#a81f2c', PELE = '#f3cfa6', TR = '#2a1a12';
    const cab = v === 12 ? (verm ? '#8a5a2a' : '#5a5550') : v === 11 ? (verm ? '#c98f35' : '#3d2417') : (verm ? '#a5682a' : '#4a2c18');
    const L = (w, c = TR) => { x.lineWidth = w; x.strokeStyle = c; x.stroke(); }, P = f => { x.beginPath(); f(); };
    x.save(); x.lineJoin = x.lineCap = 'round';
    redondo(x, 0, 0, 100, 112, 5); x.save(); x.clip();
    const f = x.createRadialGradient(50, 40, 6, 50, 50, 80); f.addColorStop(0, '#fff7df'); f.addColorStop(1, '#e3cb95'); x.fillStyle = f; x.fillRect(0, 0, 100, 112);
    x.strokeStyle = 'rgba(150,105,35,.28)'; x.lineWidth = .9; for (let a = 0; a < 36; a++) { const t = a / 36 * 6.283; P(() => { x.moveTo(50 + Math.cos(t) * 30, 40 + Math.sin(t) * 30); x.lineTo(50 + Math.cos(t) * 110, 40 + Math.sin(t) * 110); }); x.stroke(); }
    // cabelo de trás
    P(() => { const b = v === 11 ? 84 : v === 12 ? 62 : 58; x.moveTo(30, 34); x.bezierCurveTo(20, 48, 24, b - 8, 27, b); x.quadraticCurveTo(50, b + 8, 73, b); x.bezierCurveTo(76, b - 8, 80, 48, 70, 34); x.closePath(); }); x.fillStyle = cab; x.fill(); L(1.3);
    x.strokeStyle = 'rgba(255,235,190,.35)'; x.lineWidth = 1; for (const d of [-20, -16.5, 16.5, 20]) { P(() => { x.moveTo(50 + d * .95, 40); x.quadraticCurveTo(50 + d * 1.25, 50, 50 + d * 1.1, 60); }); x.stroke(); }
    // manto
    P(() => { x.moveTo(3, 113); x.bezierCurveTo(5, 84, 22, 75, 40, 70); x.lineTo(60, 70); x.bezierCurveTo(78, 75, 95, 84, 97, 113); x.closePath(); });
    const m = x.createLinearGradient(0, 70, 0, 112); m.addColorStop(0, R[0]); m.addColorStop(1, R[1]); x.fillStyle = m; x.fill(); L(1.6);
    x.save(); x.clip(); x.strokeStyle = 'rgba(246,214,130,.75)'; x.lineWidth = 1; for (let i = -6; i < 16; i++) { P(() => { x.moveTo(i * 9, 66); x.lineTo(i * 9 + 46, 114); x.moveTo(100 - i * 9, 66); x.lineTo(54 - i * 9, 114); }); x.stroke(); } x.restore();
    // faixa do meio, com pedras
    P(() => { x.moveTo(42, 70); x.lineTo(58, 70); x.lineTo(61, 113); x.lineTo(39, 113); x.closePath(); }); x.fillStyle = ouro(x, 70, 112); x.fill(); L(1.2);
    for (const y of [84, 97, 109]) { P(() => { x.moveTo(50, y - 5); x.lineTo(54, y); x.lineTo(50, y + 5); x.lineTo(46, y); x.closePath(); }); x.fillStyle = S; x.fill(); L(.8); }
    // pescoço e gola
    x.fillStyle = '#e3b88c'; x.fillRect(43, 54, 14, 17);
    if (v === 12) { P(() => { x.moveTo(24, 78); x.quadraticCurveTo(50, 60, 76, 78); x.lineTo(70, 90); x.quadraticCurveTo(50, 73, 30, 90); x.closePath(); }); x.fillStyle = '#fbf6ea'; x.fill(); L(1.2); x.fillStyle = TR; for (const [a, b] of [[32, 81], [40, 76.5], [50, 74], [60, 76.5], [68, 81]]) { P(() => { x.moveTo(a - 1.2, b - 2); x.lineTo(a + 1.2, b - 2); x.lineTo(a, b + 3); }); x.fill(); } }
    else if (v === 11) { P(() => { x.moveTo(38, 68); x.quadraticCurveTo(50, 82, 62, 68); }); L(3, '#c9962f'); L(1, '#fff0bd'); P(() => { x.arc(50, 76, 3, 0, 7); }); x.fillStyle = S; x.fill(); L(.9); }
    else { P(() => { x.moveTo(33, 74); x.lineTo(43, 65); x.lineTo(50, 73); x.lineTo(57, 65); x.lineTo(67, 74); x.lineTo(50, 84); x.closePath(); }); x.fillStyle = '#fbf6ea'; x.fill(); L(1.2); }
    // rosto
    P(() => { x.moveTo(35, 36); x.bezierCurveTo(34, 54, 41, 64, 50, 64); x.bezierCurveTo(59, 64, 66, 54, 65, 36); x.bezierCurveTo(63, 22, 37, 22, 35, 36); }); const pg = x.createLinearGradient(35, 0, 66, 0); pg.addColorStop(0, '#fbdfbb'); pg.addColorStop(1, '#e2b488'); x.fillStyle = v === 12 ? PELE : pg; x.fill(); L(1.3);
    if (v < 12) { x.fillStyle = 'rgba(214,80,70,.25)'; P(() => { x.arc(40, 50, 3.4, 0, 7); x.arc(60, 50, 3.4, 0, 7); }); x.fill(); }
    if (v === 12) { // barba e bigode
      P(() => { x.moveTo(35, 42); x.bezierCurveTo(33, 62, 42, 78, 50, 80); x.bezierCurveTo(58, 78, 67, 62, 65, 42); x.bezierCurveTo(63, 52, 58, 51, 50, 51); x.bezierCurveTo(42, 51, 37, 52, 35, 42); }); x.fillStyle = cab; x.fill(); L(1.2);
      x.strokeStyle = 'rgba(255,240,205,.45)'; x.lineWidth = .9; for (const d of [-9, -5, 0, 5, 9]) { P(() => { x.moveTo(50 + d, 60); x.quadraticCurveTo(50 + d * .8, 68, 50 + d * .45, 75); }); x.stroke(); }
    }
    P(() => { x.moveTo(45, 56.5); x.quadraticCurveTo(50, 59.5, 55, 56.5); x.quadraticCurveTo(50, 54.6, 45, 56.5); }); x.fillStyle = '#b8323a'; x.fill(); L(.6);
    for (const d of [-1, 1]) {
      P(() => { x.moveTo(50 + d * 4, 41.5); x.quadraticCurveTo(50 + d * 7.5, 38, 50 + d * 11.5, 41.5); x.quadraticCurveTo(50 + d * 7.5, 44.5, 50 + d * 4, 41.5); }); x.fillStyle = '#fff'; x.fill(); L(.9);
      P(() => { x.arc(50 + d * 7.3, 41.3, 1.8, 0, 7); }); x.fillStyle = '#1d2a3a'; x.fill();
      P(() => { x.moveTo(50 + d * 3.5, 36.5); x.quadraticCurveTo(50 + d * 8, 33.5, 50 + d * 12.5, 37); }); L(v === 12 ? 2 : 1.3, v === 11 ? '#6b4520' : cab);
    }
    P(() => { x.moveTo(50, 42); x.quadraticCurveTo(47, 49, 48, 50.5); x.quadraticCurveTo(50, 51.8, 52, 50.5); }); L(1);
    if (v === 12) { P(() => { x.moveTo(50, 52); x.quadraticCurveTo(43, 51, 38, 56.5); x.quadraticCurveTo(45, 57, 50, 54.5); x.quadraticCurveTo(55, 57, 62, 56.5); x.quadraticCurveTo(57, 51, 50, 52); }); x.fillStyle = cab; x.fill(); L(.8); }
    // chapéu ou coroa
    if (v === 10) {
      P(() => { x.moveTo(29, 33); x.bezierCurveTo(20, 14, 44, 5, 62, 9); x.bezierCurveTo(80, 12, 80, 28, 70, 32); x.quadraticCurveTo(50, 22, 29, 33); }); const b = x.createLinearGradient(0, 6, 0, 34); b.addColorStop(0, R[0]); b.addColorStop(1, R[1]); x.fillStyle = b; x.fill(); L(1.4);
      P(() => { x.moveTo(28, 34); x.quadraticCurveTo(50, 22, 71, 33); x.lineTo(71, 28); x.quadraticCurveTo(50, 17, 28, 29); x.closePath(); }); x.fillStyle = ouro(x, 18, 34); x.fill(); L(1);
      P(() => { x.moveTo(66, 27); x.bezierCurveTo(74, 6, 90, 6, 95, 16); x.bezierCurveTo(88, 14, 82, 22, 72, 30); x.closePath(); }); x.fillStyle = '#fbf6ea'; x.fill(); L(1.1); P(() => { x.moveTo(68, 28); x.quadraticCurveTo(78, 12, 92, 14); }); L(.8);
    } else {
      const alto = v === 12 ? 2 : 9, pts = v === 12 ? [29, 39.5, 50, 60.5, 71] : [32, 41, 50, 59, 68];
      P(() => { x.moveTo(31, 31); pts.forEach((p, i) => { x.lineTo(p, i % 2 ? alto + 7 : alto + (i === 2 ? 0 : 4)); if (i < 4) x.lineTo((p + pts[i + 1]) / 2, 20); }); x.lineTo(69, 31); x.quadraticCurveTo(50, 24, 31, 31); }); x.fillStyle = ouro(x, alto, 31); x.fill(); L(1.4);
      P(() => { x.moveTo(30.5, 33); x.quadraticCurveTo(50, 26, 69.5, 33); x.lineTo(69.5, 27.5); x.quadraticCurveTo(50, 20.5, 30.5, 27.5); x.closePath(); }); x.fillStyle = R[0]; x.fill(); L(1);
      pts.forEach((p, i) => { P(() => x.arc(p, i % 2 ? alto + 6 : alto + (i === 2 ? 0 : 4), 2.3, 0, 7)); x.fillStyle = i % 2 ? '#fff3d0' : S; x.fill(); L(.8); });
      for (const p of [39, 50, 61]) { P(() => x.arc(p, p === 50 ? 26.4 : 27.6, 1.7, 0, 7)); x.fillStyle = '#fff3d0'; x.fill(); L(.6); }
    }
    x.restore(); x.restore();
  }

  function preparar(cv, cw, ch, pr) { const w = Math.round(cw * pr), h = Math.round(ch * pr); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; const x = cv.getContext('2d'); x.setTransform(w / 100, 0, 0, w / 100, 0, 0); x.clearRect(0, 0, 100, 200); return [x, 100 * ch / cw]; }
  function papel(x, H) {
    const g = x.createLinearGradient(0, 0, 60, H); g.addColorStop(0, '#fffdf7'); g.addColorStop(.6, '#fbf6ea'); g.addColorStop(1, '#efe6d2'); redondo(x, 0, 0, 100, H, 11); x.fillStyle = g; x.fill();
    x.save(); x.clip(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = .55; const t = Materiais.canvas('papel'); x.drawImage(t, 0, 0, 100, 100); x.drawImage(t, 0, 100, 100, 100); x.restore();
  }
  // indiceAlt: altura do número (36 em pé; menor com o celular deitado).
  function frente(cv, id, cw, ch, pr, indiceAlt = 36) {
    const n = Math.floor(id / 13), v = id % 13, [x, H] = preparar(cv, cw, ch, pr); papel(x, H);
    indice(x, n, v, indiceAlt); naipe(x, n, 78, 9 + indiceAlt * .47, Math.min(38, indiceAlt * 1.06));
    const topo = 7 + indiceAlt + 8, sobra = H - topo - 6;
    if (v >= 10) { const k = Math.min(88 / 100, sobra / 112), w = 100 * k; x.save(); x.translate(50 - w / 2, H - 6 - 112 * k); x.scale(k, k); figura(x, n, v); redondo(x, 0, 0, 100, 112, 5); x.lineWidth = 2.6; x.strokeStyle = '#9c6d1c'; x.stroke(); x.restore(); }
    else if (v === 0) { const cy = topo + sobra / 2, r = Math.min(44, sobra / 2 - 1); x.save(); x.translate(50, cy); x.strokeStyle = 'rgba(168,118,32,.75)'; x.lineWidth = 1.1; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, r - 3, 0, 7); x.stroke(); for (let i = 0; i < 24; i++) { x.rotate(6.2832 / 24); x.beginPath(); x.ellipse(0, -r + 7.5, 1.5, 3.4, .5, 0, 7); x.stroke(); } x.restore(); naipe(x, n, 50, cy, r * 1.38, true); }
    else naipe(x, n, 50, topo + sobra / 2 + 1, Math.min(70, sobra * .86), true);
    redondo(x, .6, .6, 98.8, H - 1.2, 10.5); x.lineWidth = 1.2; x.strokeStyle = 'rgba(70,45,20,.35)'; x.stroke();
  }
  function verso(cv, cw, ch, pr, cor = ['#8c1f2e', '#4d0d18']) {
    const [x, H] = preparar(cv, cw, ch, pr); papel(x, H);
    redondo(x, 6, 6, 88, H - 12, 6); const g = x.createLinearGradient(0, 0, 100, H); g.addColorStop(0, cor[0]); g.addColorStop(1, cor[1]); x.fillStyle = g; x.fill(); x.save(); x.clip();
    x.strokeStyle = 'rgba(240,205,130,.55)'; x.lineWidth = .9; const p = 11; for (let i = -20; i < 24; i++) { x.beginPath(); x.moveTo(i * p, 0); x.lineTo(i * p + H, H); x.moveTo(i * p, 0); x.lineTo(i * p - H, H); x.stroke(); }
    x.fillStyle = 'rgba(245,215,145,.85)'; for (let j = 0; j * p / 2 < H + p; j++) for (let i = 0; i < 11; i++) { x.beginPath(); x.arc(i * p + (j % 2 ? p / 2 : 0), j * p / 2, 1.15, 0, 7); x.fill(); }
    x.translate(50, H / 2); x.beginPath(); x.arc(0, 0, 25, 0, 7); x.fillStyle = cor[1]; x.fill(); x.lineWidth = 1.6; x.strokeStyle = '#e8c679'; x.stroke(); x.beginPath(); x.arc(0, 0, 21.5, 0, 7); x.lineWidth = .8; x.stroke();
    for (let i = 0; i < 12; i++) { x.rotate(6.2832 / 12); x.beginPath(); x.ellipse(0, -11.5, 3.1, 8, 0, 0, 7); x.stroke(); } x.beginPath(); x.arc(0, 0, 3.4, 0, 7); x.fillStyle = '#e8c679'; x.fill(); x.restore();
    redondo(x, 8.5, 8.5, 83, H - 17, 4.5); x.lineWidth = .9; x.strokeStyle = 'rgba(240,205,130,.85)'; x.stroke(); redondo(x, .6, .6, 98.8, H - 1.2, 10.5); x.lineWidth = 1.2; x.strokeStyle = 'rgba(70,45,20,.35)'; x.stroke();
  }
  return { frente, verso };
})();
