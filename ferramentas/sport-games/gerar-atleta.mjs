// Sport Games: esculpe o atleta 3D (corpo, roupas, cabelos) por fórmulas de volume e grava a malha pronta com esqueleto.
//   node ferramentas/sport-games/gerar-atleta.mjs      -> jogos/sport-games/modelos/atleta.js
// Metros, olhando para +Z, esquerda do atleta = +X. Postura de repouso: braços 32° abaixo da horizontal.
import { writeFileSync } from 'node:fs';
const { sqrt, min, max, abs, hypot, cos, sin, PI } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const eli = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const k0 = hypot(x / rx, y / ry, z / rz), k1 = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
const cone = (x, y, z, a, b, r1, r2) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; const t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1); return hypot(px - bx * t, py - by * t, pz - bz * t) - (r1 + (r2 - r1) * t); };
const caixa = (x, y, z, c, h, r) => { const qx = abs(x - c[0]) - h[0] + r, qy = abs(y - c[1]) - h[1] + r, qz = abs(z - c[2]) - h[2] + r; return hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - r; };

const AA = 32 * PI / 180, AD = [cos(AA), -sin(AA), 0];
const S = {
  ele: { om: .180, peito: .97, cint: 1, quad: 1, braco: .90, perna: 1, busto: 0, pesc: 1, queixo: 1 },
  ela: { om: .152, peito: .84, cint: .84, quad: 1.03, braco: .72, perna: .95, busto: 1, pesc: .80, queixo: .86 },
};
const OY = 1.43, OZ = -.012, LB = .28, LA = .25;
const pontos = s => { const o = [s.om, OY, OZ], e = [o[0] + AD[0] * LB, o[1] + AD[1] * LB, OZ], p = [e[0] + AD[0] * LA, e[1] + AD[1] * LA, OZ]; return { o, e, p, q: [.095, .95, 0], j: [.112, .52, .012], t: [.122, .085, -.018] }; };

// ---------- volumes ----------
function torso(x, y, z, s, f = 0) {
  let d = eli(x, y, z, 0, 1.31, -.005, .158 * s.peito + f, .185 + f, .112 * s.peito + f);
  d = smin(d, eli(x, y, z, 0, 1.11, .002, .130 * s.cint + f, .17, .098 * s.cint + f), .09);
  d = smin(d, eli(x, y, z, 0, .975, -.004, .150 * s.quad + f, .105, .112 + f), .08);
  d = smin(d, eli(x, y, z, .072, .925, -.052, .082 * s.quad + f, .088, .082 + f), .05);
  d = smin(d, cone(x, y, z, [0, 1.49, -.028], [s.om - .02, OY + .012, OZ], .05 * s.pesc + f, .046 * s.braco + f), .06);       // trapézio
  d = smin(d, eli(x, y, z, .112 * s.peito, 1.30, -.045, .062 + f, .115, .065 + f), .05);                                         // dorsais
  if (s.busto) d = smin(d, eli(x, y, z, .066, 1.305, .085, .062 + f, .060, .050 + f), .045);
  else { d = smin(d, eli(x, y, z, .074, 1.352, .072, .080 + f, .055, .042 + f), .035); if (!f) { d += .0035 * ss(.02, 0, x) * ss(.0, .05, z) * ss(1.02, 1.08, y) * ss(1.42, 1.36, y); d += .0025 * ss(0, .05, z) * ss(.09, .07, x) * max(0, cos((y - 1.045) * 2 * PI / .068)) ** 6 * ss(1.03, 1.05, y) * ss(1.25, 1.22, y); } }
  return d;
}
function pescoco(x, y, z, s) { return cone(x, y, z, [0, 1.45, -.028], [0, 1.62, .0], .060 * s.pesc, .054 * s.pesc); }
function braco(x, y, z, s, f = 0) {
  const { o, e, p } = pontos(s), b = s.braco;
  let d = eli(x, y, z, o[0] + .012, o[1] - .006, o[2], .064 * b + f, .064 * b + f, .064 * b + f);
  d = smin(d, cone(x, y, z, o, e, .050 * b + f, .039 * b + f), .04);
  const m = [o[0] + AD[0] * .15, o[1] + AD[1] * .15]; d = smin(d, eli(x, y, z, m[0], m[1], OZ + .014, .07, .052 * b, .042 * b + f), .04); d = smin(d, eli(x, y, z, m[0] - .01, m[1], OZ - .018, .075, .05 * b, .036 * b + f), .04);
  let a = cone(x, y, z, e, p, .040 * b + f, .0265 * b + f); a = smin(a, cone(x, y, z, [e[0] + AD[0] * .05, e[1] + AD[1] * .05, OZ], [e[0] + AD[0] * .11, e[1] + AD[1] * .11, OZ], .0445 * b + f, .037 * b + f), .03);
  return smin(d, a, .025);
}
// mão: base local (u ao longo do braço, v = dorso (para cima), w = para a frente, lado do polegar)
function mao(x, y, z, s) {
  const { p } = pontos(s), k = s.braco < 1 ? .9 : 1.02, dx = x - p[0], dy = y - p[1]; const u = (dx * AD[0] + dy * AD[1]) / k, v = (dx * sin(AA) + dy * cos(AA)) / k, w = (z - OZ) / k;
  let d = caixa(u, v, w, [.055, .0, .0], [.043, .0145, .040], .014); d = smin(d, cone(u, v, w, [-.02, 0, 0], [.03, 0, 0], .0245, .023), .03);
  const ded = [[.030, .062, .0088], [.0105, .070, .0092], [-.0095, .066, .0088], [-.0285, .052, .0078]];
  for (const [w0, L, r] of ded) { const a = [.088, .001, w0], b = [.088 + L * .52, -.006, w0 * 1.12], c = [.088 + L * .97, -.024, w0 * 1.16]; d = smin(d, min(cone(u, v, w, a, b, r * 1.06, r), cone(u, v, w, b, c, r, r * .86)), .008); }
  const a = [.022, -.004, .030], b = [.054, -.011, .060], c = [.084, -.016, .070]; d = smin(d, min(cone(u, v, w, a, b, .0145, .0115), cone(u, v, w, b, c, .0115, .0092)), .014);
  return d * k;
}
function perna(x, y, z, s, f = 0) {
  const { q, j, t } = pontos(s), b = s.perna; let d = cone(x, y, z, q, j, .086 * b + f, .054 * b + f);
  d = smin(d, eli(x, y, z, .103, .76, .022, .066 * b + f, .17, .064 * b + f), .04); d = smin(d, eli(x, y, z, .098, .74, -.026, .058 * b + f, .15, .058 * b + f), .04);
  d = smin(d, eli(x, y, z, j[0], j[1] + .004, j[2] + .012, .047 * b + f, .055, .046 * b + f), .03);
  let c = cone(x, y, z, j, t, .049 * b + f, .034 * b + f); c = smin(c, eli(x, y, z, .120, .375, -.030, .050 * b + f, .115, .048 * b + f), .035);
  return smin(d, c, .03);
}
function pe(x, y, z, s) {
  const k = s.busto ? .93 : 1; let d = eli(x, y, z, .122, .040, -.038, .034 * k, .042, .042);
  d = smin(d, cone(x, y, z, [.122, .075, -.01], [.130, .030, .095], .036 * k, .024), .035); d = smin(d, eli(x, y, z, .132, .022, .098, .043 * k, .022, .05), .025); d = smin(d, cone(x, y, z, [.122, .1, -.018], [.122, .05, -.02], .035 * k, .034), .03);
  for (let i = 0; i < 5; i++) { const px = .107 + i * .0135, pz = .150 - (i === 0 ? -.006 : i * .0085), r = i === 0 ? .0135 : .0098; d = smin(d, cone(x, y, z, [px, .017, pz - .03], [px, .0135, pz], r, r), .008); }
  return smax(d, -y + .002, .01);
}
const CK = 1.10, CB = [0, 1.585, .0];   // cabeça um pouco maior que o real: leitura melhor de longe
function cabeca(x, y, z, s, cru) {
  const X = x / CK, Y = (y - CB[1]) / CK + CB[1], Z = (z - CB[2]) / CK; const q = s.queixo;
  let d = eli(X, Y, Z, 0, 1.722, -.010, .0745, .090, .094); d = smin(d, eli(X, Y, Z, 0, 1.668, .030, .0605 * (q * .4 + .6), .075, .060), .04);
  d = smin(d, eli(X, Y, Z, 0, 1.622, .060, .027 * q, .0185, .024), .035);                         // queixo
  d = smin(d, cone(X, Y, Z, [.050 * q, 1.655, -.002], [.020 * q, 1.622, .050], .019 * q, .017), .035); // mandíbula
  if (cru) return d * CK;
  d = smin(d, eli(X, Y, Z, .040, 1.676, .058, .024, .018, .022), .025);                             // maçãs
  d = smin(d, cone(X, Y, Z, [.012, 1.716, .083], [.044, 1.718, .066], .0075 * q, .006), .018);          // sobrancelha
  d = smax(d, -eli(X, Y, Z, .0305, 1.696, .100, .0185, .0125, .0165), .016);                       // órbita
  d = smin(d, eli(X, Y, Z, .0305, 1.6945, .0735, .0172, .0150, .0152), .004);                       // globo do olho
  d = smin(d, cone(X, Y, Z, [0, 1.704, .088], [0, 1.6735, .1035], .0065, .0098 * (q * .5 + .5)), .012); d = smin(d, eli(X, Y, Z, .0088, 1.6695, .0935, .0072, .006, .008), .007); // nariz
  d = smin(d, eli(X, Y, Z, 0, 1.6475, .0855, .0205, .0048, .0075), .006); d = smin(d, eli(X, Y, Z, 0, 1.6395, .0845, .0175, .0055, .0075), .006); // lábios
  d = smax(d, -eli(X, Y, Z, 0, 1.6437, .0945, .020, .0016, .006), .003);
  let o = eli(X, Y, Z, .0775, 1.688, -.012, .0095, .0285, .0185); o = smax(o, -eli(X, Y, Z, .0875, 1.691, -.006, .0085, .018, .0105), .006); d = smin(d, o, .007);
  return d * CK;
}
const D2 = fn => (x, y, z, s) => fn(abs(x), y, z, s);
const corpo = D2((x, y, z, s) => {
  let d = torso(x, y, z, s); d = smin(d, pescoco(x, y, z, s), .045); d = smin(d, perna(x, y, z, s), y < .9 ? .03 : .05);
  // as coxas não se fundem uma na outra abaixo da virilha
  d = smin(d, braco(x, y, z, s), .035); const { p } = pontos(s); if (x > .4) d = smin(d, mao(x, y, z, s), .012); if (y < .2) d = smin(d, pe(x, y, z, s), .02);
  if (y > 1.5) d = smin(d, cabeca(x, y, z, s), .018); return d;
});
const tb = (x, y, s) => (x - s.om) * AD[0] + (y - OY) * AD[1];
const onda = (x, z, n, a) => a * sin(Math.atan2(z, x) * n);
const camisaBase = (x, y, z, s, fol) => {
  let d = torso(x, y, z, s, .010 + fol * .3); d = smin(d, eli(x, y, z, 0, 1.06, .0, (.146 + fol) * (s.cint * .6 + .4), .20, (.102 + fol) * (s.cint * .7 + .3)), .07); d = smin(d, eli(x, y, z, 0, .96, -.022, .152 * s.quad + .030 + fol * .3, .13, .112 + .014 + fol * .3), .06); d = smin(d, eli(x, y, z, .072, .925, -.052, .082 * s.quad + .026, .10, .082 + .026), .05); d = smin(d, cone(x, y, z, [.092, .93, 0], [.112, .80, .004], .116 * s.quad, .118), .03);
  return d - onda(x, z, 9, .0022) * ss(1.2, .98, y);
};
const oco = (d, e) => smax(d, -(d + e), .003);
const gola = (x, y, z, s, dy = 0) => eli(x, y, z, 0, 1.535 + dy, .012, .078 * (s.pesc * .6 + .4), .075, .088);
const PECAS = {
  camisa: D2((x, y, z, s) => { const c = camisaBase(x, y, z, s, .010), t = tb(x, y, s); let m = braco(x, y, z, s, .013); m = min(m, cone(x, y, z, [s.om + .02, OY - .013, OZ], [s.om + .16, OY - .10, OZ], .060 * s.braco + .012, .064 * s.braco + .014)); m = smax(m, t - .175, .006); let d = smin(c, m, .035); d = smax(d, .875 - y, .006); return smax(d, -gola(x, y, z, s, .006), .006); }),
  regata: D2((x, y, z, s) => { const c = camisaBase(x, y, z, s, .008); let m = braco(x, y, z, s, .013); let d = smin(c, m, .03); d = smax(d, (x - s.om + .0 - .16 * ss(1.33, 1.16, y)) * .9, .006); d = smax(d, .875 - y, .006); return smax(d, -gola(x, y, z, s, -.012), .006); }),
  moletom: D2((x, y, z, s) => { const c = camisaBase(x, y, z, s, .014); let m = braco(x, y, z, s, .016); m = smax(m, tb(x, y, s) - .515, .008); m += .003 * sin(tb(x, y, s) * 110) * ss(.2, .3, tb(x, y, s)); let d = smin(c, m, .05); d = smax(d, .875 - y, .006); d = smax(d, -gola(x, y, z, s, .006), .006); return smin(d, eli(x, y, z, 0, 1.475, -.075, .105, .055, .05), .03); }),
  short: D2((x, y, z, s) => { const f = .016; let d = eli(x, y, z, 0, .975, -.004, .150 * s.quad + f, .12, .112 + f); d = smin(d, eli(x, y, z, .072, .925, -.052, .082 * s.quad + f, .09, .082 + f), .05); let l = cone(x, y, z, [.092, .93, 0], [.118, .60, .004], .098, s.busto ? .094 : .100); l -= onda(x - .11, z, 6, .0035) * ss(.85, .62, y); d = smin(d, l, .03); d = smax(d, (s.busto ? .70 : .625) - .018 - y, .005); return smax(d, y - 1.03, .008); }),
  calca: D2((x, y, z, s) => { const f = .016; let d = eli(x, y, z, 0, .975, -.004, .150 * s.quad + f, .12, .112 + f); d = smin(d, eli(x, y, z, .072, .925, -.052, .082 * s.quad + f, .09, .082 + f), .05); let l = perna(x, y, z, s, .020); l = smin(l, cone(x, y, z, [.118, .45, 0], [.122, .10, -.006], .062, .068), .04); l += .0035 * sin(y * 95 + x * 30) * ss(.32, .18, y) + .003 * sin(y * 80 + z * 40) * ss(.1, .02, abs(y - .52)); d = smin(d, l, .03); d = smax(d, .065 - y, .006); return smax(d, y - 1.03, .008); }),
  joelheira: D2((x, y, z, s) => { let d = perna(x, y, z, s, .010); d = smin(d, eli(x, y, z, .112, .52, .048, .050, .062, .030), .02); return smax(d, abs(y - .515) - .088, .006); }),
  tenis: D2((x, y, z, s) => {
    const k = s.busto ? .93 : 1; let sola = caixa(x, y, z, [.127, .016, .050], [.046 * k + .004 * ss(0, .1, z), .0165, .142], .0155); sola = smax(sola, eli(x, y, z, .127, .016, .05, .058 * k, .5, .155), .01); sola = smax(sola, -(y - .012 * ss(.11, .2, z)), .006);
    let c = eli(x, y, z, .123, .052, -.035, .041 * k, .052, .053); c = smin(c, cone(x, y, z, [.123, .085, -.012], [.129, .045, .10], .043 * k, .031), .03); c = smin(c, eli(x, y, z, .130, .034, .118, .045 * k, .031, .062), .025); c = smin(c, cone(x, y, z, [.122, .125, -.02], [.122, .08, -.018], .044 * k, .043 * k), .02);
    c = smin(c, cone(x, y, z, [.122, .13, .022], [.125, .085, .055], .017, .020), .012); c = smax(c, y - .132 - z * .25, .006); c = smax(c, -eli(x, y, z, .122, .145, -.018, .036 * k, .035, .040), .006);
    return min(sola, smax(c, .012 - y, .004)); }),
  // cabelos e chapéus (só na cabeça)
  curto: (x, y, z, s) => { const a = abs(x); let d = cabeca(a, y, z, s, true) - .011; d -= .003 * sin(x * 120 + z * 60) * ss(1.72, 1.8, y); d = smin(d, eli(x, y, z, .012, 1.822, .060, .070, .030, .050), .03); const linha = 1.772 - .02 * ss(.0, .06, a); let m = smax(linha - y, z - .048 - (y - 1.72) * .0, .02); m = min(m, 1e9); let c = smax(smax(1.655 - y, z + .0 - ss(1.70, 1.76, y) * .07 - .012, .01), -1, .01); return smax(d, min(m, c) > 0 ? min(m, c) : max(m, c) > 0 ? min(m, c) : min(m, c), .008); },
  espetado: (x, y, z, s) => { const a = abs(x); let d = cabeca(a, y, z, s, true) - .010; const P = [[0, 1.80, .05, 0, 1.905, .095], [.035, 1.80, .045, .050, 1.895, .085], [0, 1.83, 0, 0, 1.935, .025], [.04, 1.82, 0, .068, 1.915, .015], [.0, 1.81, -.05, 0, 1.91, -.065], [.045, 1.79, -.04, .080, 1.875, -.065], [.07, 1.76, .01, .105, 1.83, .01], [.03, 1.75, -.085, .042, 1.80, -.135], [.068, 1.72, -.05, .098, 1.755, -.095], [.0, 1.70, -.09, .0, 1.715, -.138]]; for (const p of P) d = smin(d, cone(a, y, z, p.slice(0, 3), p.slice(3), .034, .004), .018); const corte = min(smax(1.775 - y, z - .2, .01), smax(1.665 - y, z - .006 - ss(1.70, 1.76, y) * .05, .01)); return smax(d, corte, .008); },
  longo: (x, y, z, s) => { const a = abs(x); let d = cabeca(a, y, z, s, true) - .015; d = smin(d, eli(x, y, z, -.02, 1.815, .052, .078, .032, .052), .03); const corte = min(smax(1.765 + .018 * ss(0, .03, abs(x - .02)) * 0 - y, z - .2, .01), smax(1.64 - y, z - .030 - ss(1.70, 1.78, y) * .05, .012)); d = smax(d, corte, .01); return d; },
  rabo: (x, y, z) => { const t = clamp((1.80 - y) / .36, 0, 1); let d = cone(x, y, z, [0, 1.775, -.115], [0, 1.755, -.150], .020, .030); d = smin(d, cone(x, y, z, [0, 1.755, -.155], [0, 1.62, -.185], .034, .040), .03); d = smin(d, cone(x, y, z, [0, 1.62, -.185], [0, 1.46, -.175], .040, .010), .04); return d - .0022 * sin(Math.atan2(x, z + .17) * 7 + t * 5); },
  bone: (x, y, z, s) => { const a = abs(x); let d = cabeca(a, y, z, s, true) - .013; d = smax(d, 1.742 - y + ss(-.02, .09, z) * .022, .006); let aba = eli(x, y, z, 0, 1.765, .108, .088, .075, .108); aba = smax(aba, abs(y - 1.778 + (z - .09) * .24 + x * x * 5) - .0078, .004); aba = smax(aba, .05 - z, .004); return smin(d, aba, .010); },
  capacete: (x, y, z, s) => { const a = abs(x); let d = eli(a, y, z, 0, 1.770, -.012, .113, .118, .132); d = smax(d, (1.745 - .05 * ss(.03, -.03, z)) - y, .012); let v = 1e9; for (const [cx, cz, w] of [[0, .02, .012], [.045, .01, .010]]) v = min(v, eli(a, y, z, cx, 1.90, cz, w, .05, .052)); d = smax(d, -v, .006); let f = abs(hypot((z + .004) * 1.0, (y - 1.70) * .9) - .102) - .0045; f = max(abs(a - .096 + max(0, 1.74 - y) * .55) - .0035, abs(z + .004 + (1.74 - y) * -.18) - .009, y - 1.75, 1.585 - y); return min(d, f); },
};

// ---------- esqueleto ----------
const OSSOS = ['quadril', 'lombar', 'peito', 'pescoco', 'cabeca', 'clavE', 'bracoE', 'antE', 'maoE', 'clavD', 'bracoD', 'antD', 'maoD', 'coxaE', 'canelaE', 'peE', 'coxaD', 'canelaD', 'peD', 'rabo1', 'rabo2'];
const PAI = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17, 4, 19];
function esqueleto(s) { const { o, e, p, q, j, t } = pontos(s), m = v => [-v[0], v[1], v[2]], c = [.03, 1.44, OZ]; return [[0, .97, 0], [0, 1.09, 0], [0, 1.26, -.01], [0, 1.49, -.028], [0, 1.59, -.008], c, o, e, p, m(c), m(o), m(e), m(p), q, j, t, m(q), m(j), m(t), [0, 1.775, -.12], [0, 1.64, -.18]]; }
function pesos(x, y, z, s, nome) {
  const w = new Float64Array(21), ax = abs(x), esq = x > 0;
  if (nome === 'rabo') { const a = ss(1.60, 1.70, y), r = ss(-.115, -.14, z); w[4] = 1 - r; w[19] = a * r; w[20] = (1 - a) * r; return w; }
  if (['curto', 'espetado', 'longo', 'bone', 'capacete'].includes(nome)) { w[4] = 1; return w; }
  const t = tb(ax, y, s); const dB = braco(ax, y, z, s), dT = min(torso(ax, y, z, s), perna(ax, y, z, s)); const pert = (nome === 'tenis' || nome === 'joelheira' || nome === 'short' || nome === 'calca' || y < .95) && ax < .4 ? 0 : ss(-.045, .035, dT - dB);
  const kB = t > .12 ? ss(-.03, .01, dT - dB) : pert; const wb = kB * ss(-.065, .055, t), wc = (1 - wb) * ss(.03, .13, ax) * ss(1.30, 1.42, y) * .75 * ss(1.56, 1.48, y);
  const I = esq ? 5 : 9, e1 = ss(LB - .04, LB + .04, t), e2 = ss(LB + LA - .028, LB + LA + .022, t);
  w[I + 1] = wb * (1 - e1); w[I + 2] = wb * e1 * (1 - e2); w[I + 3] = wb * e1 * e2; w[I] = wc; let r = 1 - wb - wc;
  const lado = ss(-.018, .018, x), coxa = r * (1 - ss(.86 + ax * .25, .99 + ax * .25, y)), j1 = 1 - ss(.465, .575, y), j2 = 1 - ss(.07, .125, y);
  for (const [k, b] of [[lado, 13], [1 - lado, 16]]) { w[b] += coxa * k * (1 - j1); w[b + 1] += coxa * k * j1 * (1 - j2); w[b + 2] += coxa * k * j1 * j2; } if (['camisa', 'regata', 'moletom'].includes(nome)) { for (let i = 13; i < 19; i++) { r += w[i] * .45; w[i] *= .55; } } r -= coxa;
  const a = ss(1.00, 1.12, y), b = ss(1.14, 1.30, y), c = ss(1.46, 1.54, y), d = ss(1.555, 1.625, y);
  const cam = nome === 'camisa' || nome === 'regata' || nome === 'moletom' ? Math.min(c, .25) : c;
  w[0] += r * (1 - a); w[1] += r * a * (1 - b); w[2] += r * a * b * (1 - cam); w[3] += r * a * b * cam * (1 - d); w[4] += r * a * b * cam * d; return w;
}

// ---------- superfície (surface nets) ----------
function malha(fn, s, cx, passo, dono, lim) {
  const [x0, y0, z0, x1, y1, z1] = cx, nx = Math.ceil((x1 - x0) / passo) + 1, ny = Math.ceil((y1 - y0) / passo) + 1, nz = Math.ceil((z1 - z0) / passo) + 1; const V = new Float32Array(nx * ny * nz).fill(1), I = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[I(i, j, k)] = fn(x0 + i * passo, y0 + j * passo, z0 + k * passo, s);
  const mapa = new Int32Array(nx * ny * nz).fill(-1), P = [], g = (x, y, z) => { const h = .0012, a = fn(x + h, y, z, s) - fn(x - h, y, z, s), b = fn(x, y + h, z, s) - fn(x, y - h, z, s), c = fn(x, y, z + h, s) - fn(x, y, z - h, s), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * h)]; };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, n = 0, sx = 0, sy = 0, sz = 0; const v = []; for (let c = 0; c < 8; c++) { const q = V[I(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; v.push(q); if (q < 0) m |= 1 << c; } if (!m || m === 255) continue;
    for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) { if (a & b) continue; const c = a | b; if ((v[a] < 0) === (v[c] < 0)) continue; const t = v[a] / (v[a] - v[c]); sx += (a & 1) + (b === 1 ? t : 0); sy += (a >> 1 & 1) + (b === 2 ? t : 0); sz += (a >> 2) + (b === 4 ? t : 0); n++; }
    let X = x0 + (i + sx / n) * passo, Y = y0 + (j + sy / n) * passo, Z = z0 + (k + sz / n) * passo; for (let r = 0; r < 3; r++) { const G = g(X, Y, Z), d = clamp(fn(X, Y, Z, s) / max(G[3], .5), -passo * .4, passo * .4); X -= G[0] * d; Y -= G[1] * d; Z -= G[2] * d; }
    const N = g(X, Y, Z); mapa[I(i, j, k)] = P.length; P.push([X, Y, Z, N[0], N[1], N[2]]);
  }
  const T = []; const quad = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (dono && ![a, b, c, d].some(q => dono(P[q][0], P[q][1], P[q][2]))) return; const l = (p, q) => hypot(P[p][0] - P[q][0], P[p][1] - P[q][1], P[p][2] - P[q][2]); const t = l(a, c) < l(b, d) ? [a, b, c, a, c, d] : [b, c, d, b, d, a]; if (inv) t.reverse(); T.push(...t); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = V[I(i, j, k)] < 0;
    if (a !== V[I(i + 1, j, k)] < 0) quad(mapa[I(i, j - 1, k - 1)], mapa[I(i, j, k - 1)], mapa[I(i, j, k)], mapa[I(i, j - 1, k)], !a);
    if (a !== V[I(i, j + 1, k)] < 0) quad(mapa[I(i - 1, j, k - 1)], mapa[I(i - 1, j, k)], mapa[I(i, j, k)], mapa[I(i, j, k - 1)], !a);
    if (a !== V[I(i, j, k + 1)] < 0) quad(mapa[I(i - 1, j - 1, k)], mapa[I(i, j - 1, k)], mapa[I(i, j, k)], mapa[I(i - 1, j, k)], !a); }
  const novo = new Map(), Q = [], ind = []; for (const t of T) { if (!novo.has(t)) { novo.set(t, Q.length); Q.push(P[t]); } ind.push(novo.get(t)); } return { P: Q, ind };
}
const junta = ms => { const P = [], ind = []; for (const m of ms) { const b = P.length; P.push(...m.P); for (const i of m.ind) ind.push(i + b); } return { P, ind }; };
function corpoTodo(s, k) {
  const { p } = pontos(s), px = p[0] - .01; const eMao = (x, y) => abs(x) > px && y > .8, eCab = (x, y) => y > 1.575 && abs(x) < .2, ePe = (x, y) => y < .10;
  const m1 = malha(corpo, s, [px - .06, p[1] - .22, -.10, px + .22, p[1] + .06, .12], .0062 * k, eMao), m2 = { P: m1.P.map(q => [-q[0], q[1], q[2], -q[3], q[4], q[5]]), ind: m1.ind.slice().reverse() };
  return junta([malha(corpo, s, [-.75, .04, -.22, .75, 1.66, .22], .0165 * k, (x, y, z) => !eMao(x, y) && !eCab(x, y) && !ePe(x, y)), malha(corpo, s, [-.14, 1.52, -.16, .14, 1.86, .16], .0066 * k, eCab), m1, m2, malha(corpo, s, [-.22, -.02, -.12, .22, .15, .20], .0082 * k, ePe)]);
}
const CAIXA = { camisa: [-.5, .86, -.24, .5, 1.60, .24], regata: [-.4, .86, -.24, .4, 1.60, .24], moletom: [-.75, .86, -.26, .75, 1.60, .24], short: [-.30, .56, -.24, .30, 1.06, .24], calca: [-.30, .04, -.24, .30, 1.06, .24], joelheira: [-.22, .40, -.12, .22, .64, .14], tenis: [-.20, -.02, -.12, .20, .19, .22], curto: [-.14, 1.60, -.17, .14, 1.92, .17], espetado: [-.17, 1.60, -.18, .17, 1.98, .17], longo: [-.15, 1.58, -.18, .15, 1.92, .17], rabo: [-.09, 1.42, -.27, .09, 1.84, -.07], bone: [-.15, 1.70, -.18, .15, 1.93, .26], capacete: [-.15, 1.55, -.17, .15, 1.93, .16] };
const PASSO = { camisa: .0155, regata: .0155, moletom: .0165, short: .0155, calca: .0165, joelheira: .012, tenis: .0078, curto: .0085, espetado: .0085, longo: .0085, rabo: .0095, bone: .0075, capacete: .0075 };

const bytes = [], indice = {}; let tam = 0, totV = 0;
const grava = b => { while (tam % 4) { bytes.push(Buffer.from([0])); tam++; } const o = tam; bytes.push(b); tam += b.length; return o; };
function exporta(chave, m, s, nome) {
  const n = m.P.length, pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); if (n > 65535) throw new Error(chave);
  m.P.forEach((p, i) => { for (let c = 0; c < 3; c++) { pos[i * 4 + c] = Math.round(p[c] * 15000); nor[i * 4 + c] = Math.round(clamp(p[3 + c], -1, 1) * 127); } const w = pesos(p[0], p[1], p[2], s, nome), o = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), t = o.reduce((a, b) => a + w[b], 0) || 1; let r = 255; for (let c = 3; c >= 0; c--) { const q = c ? Math.round(w[o[c]] / t * 255) : r; si[i * 4 + c] = o[c]; sw[i * 4 + c] = q; r -= q; } });
  const B = a => Buffer.from(a.buffer); indice[chave] = { n, t: m.ind.length, p: grava(B(pos)), o: grava(B(nor)), si: grava(B(si)), sw: grava(B(sw)), i: grava(B(new Uint16Array(m.ind))) }; totV += n; console.log(chave.padEnd(22), n, 'pontos', m.ind.length / 3, 'faces');
}
const soCab = ['curto', 'espetado', 'longo', 'rabo', 'bone', 'capacete'];
for (const [lod, k] of [['a', 1.28], ['b', 2.05]]) for (const sx of ['ele', 'ela']) { const s = S[sx];
  exporta(`${lod}.${sx}.corpo`, corpoTodo(s, k), s, 'corpo');
  for (const n of Object.keys(PECAS)) { if (soCab.includes(n) && sx === 'ela') continue; exporta(`${lod}.${sx}.${n}`, malha(PECAS[n], s, CAIXA[n], PASSO[n] * (soCab.includes(n) ? (k > 1 ? 1.5 : 1) : k)), s, n); } }
const bin = Buffer.concat(bytes);
writeFileSync('jogos/sport-games/modelos/atleta.js', `// Gerado por ferramentas/sport-games/gerar-atleta.mjs (não editar à mão)\nexport const OSSOS=${JSON.stringify(OSSOS)},PAI=${JSON.stringify(PAI)},BASE=${JSON.stringify({ ele: esqueleto(S.ele), ela: esqueleto(S.ela) }, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v)},ESCALA=1/15000,INDICE=${JSON.stringify(indice)},DADOS="${bin.toString('base64')}";\n`);
console.log('total', totV, 'pontos', (bin.length / 1024).toFixed(0) + ' KB');
