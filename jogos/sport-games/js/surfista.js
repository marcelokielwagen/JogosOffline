// CORPO DA SURFISTA: uma postura só, calculada a cada quadro a partir do que a prancha está fazendo.
// Antes o corpo trocava entre poses prontas e o movimento saía aos pulos; agora curva, descida, tubo e batida são pesos que crescem e somem devagar.
// Espaço do corpo: +X = bico da prancha, +Z = lado dos dedos do pé. Giro y positivo abre o tronco para o bico. Braços ficam no espaço do peito.
import { ciclos } from '../motor/atleta.js';
const { sin, cos, abs, max, min, exp, PI } = Math, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

const POSES = {
  // correndo na parede: joelhos dobrados, tronco sobre os dedos, mão da frente apontando o caminho, a de trás solta
  neutra: { y: .70, x: -.03, z: -.06, qd: [.26, .42, 0], lo: [.20, .24, 0], pe: [.08, .28, 0], bE: [.42, -.52, .62], aE: [.30, -.12, .92], bD: [-.72, -.62, -.18], aD: [-.74, -.22, .48] },
  // curva para o lado dos dedos (subindo a parede): joelhos à frente, peito alto, braço da frente puxa a curva
  dedos: { y: .62, x: -.04, z: .02, qd: [.34, .30, 0], lo: [.18, .30, -.05], pe: [.02, .40, 0], bE: [.22, -.24, .90], aE: [.02, .10, .98], bD: [-.86, -.42, -.20], aD: [-.88, .02, .16] },
  // curva para o calcanhar (virada no alto): senta para trás, ombros abrem, braço de trás passa pela frente
  calcanhar: { y: .67, x: -.05, z: -.14, qd: [.50, .56, 0], lo: [.30, .34, .04], pe: [.12, .42, 0], bE: [.80, -.22, .50], aE: [.66, .06, .72], bD: [-.62, -.44, .58], aD: [-.30, -.12, .94] },
  // despencando: bem baixa, peso à frente, braços abertos para equilibrar
  desce: { y: .60, x: .03, z: -.10, qd: [.46, .46, 0], lo: [.30, .24, 0], pe: [.10, .26, 0], bE: [.62, -.30, .66], aE: [.52, .02, .84], bD: [-.86, -.28, -.10], aD: [-.86, .10, .34] },
  // subindo solta: corpo cresce e fica leve
  sobe: { y: .75, x: -.05, z: -.03, qd: [.18, .40, 0], lo: [.14, .24, 0], pe: [.04, .30, 0], bE: [.44, -.30, .80], aE: [.30, .12, .92], bD: [-.76, -.52, -.20], aD: [-.80, -.10, .40] },
  // tubo: encolhida, mão da frente mostra a saída, a de trás risca a parede
  tubo: { y: .50, x: -.02, z: -.10, qd: [.56, .38, 0], lo: [.38, .24, 0], pe: [.14, .28, 0], bE: [.38, -.30, .82], aE: [.26, .04, .96], bD: [-.62, .02, .72], aD: [-.70, .16, .66] },
  segura: { y: .47, x: -.02, z: -.12, qd: [.64, .34, 0], lo: [.42, .22, 0], pe: [.14, .28, 0], bE: [.48, -.74, .48], aE: [.22, -.90, .38], bD: [-.62, .10, .74], aD: [-.62, .28, .72] },
  // rabetada e layback: tronco deitado para trás na água, perna de trás empurra a rabeta
  deitada: { y: .55, x: -.06, z: -.24, qd: [-.12, .40, .16], lo: [-.18, .24, .10], pe: [-.12, .30, 0], bE: [.70, .40, .56], aE: [.52, .60, .58], bD: [-.62, -.62, -.46], aD: [-.46, -.80, -.34] },
  // deslizando por cima do lábio: em pé, braços abertos
  labio: { y: .66, x: 0, z: -.06, qd: [.22, .34, 0], lo: [.18, .20, 0], pe: [.06, .26, 0], bE: [.80, .10, .56], aE: [.78, .28, .50], bD: [-.90, .12, -.10], aD: [-.88, .30, .16] },
};
const NUM = ['y', 'x', 'z'], VET = ['qd', 'lo', 'pe', 'bE', 'aE', 'bD', 'aD'];
const cru = () => ({ solo: 0, y: 0, x: 0, z: 0, qd: [0, 0, 0], lo: [0, 0, 0], pe: [0, 0, 0], ca: [0, 0, 0], bE: [0, 0, 0], aE: [0, 0, 0], bD: [0, 0, 0], aD: [0, 0, 0], cE: [.5, -.5, .6], nE: [.1, -.85, -.5], cD: [-.4, -.5, .6], nD: [-.1, -.85, -.5], t: [0, .3] });
export const misturaSurf = (pesos, s = cru()) => { let T = 0; for (const n in pesos) T += pesos[n]; T = T || 1; for (const k of NUM) s[k] = 0; for (const k of VET) s[k][0] = s[k][1] = s[k][2] = 0; for (const n in pesos) { const w = pesos[n] / T, P = POSES[n]; if (w < .001) continue; for (const k of NUM) s[k] += P[k] * w; for (const k of VET) for (let i = 0; i < 3; i++) s[k][i] += P[k][i] * w; } return s; };

// estado do corpo. curva: -1 calcanhar a +1 dedos, com mola (passa um pouco do ponto e volta, como gente)
export const VIVO = { curva: 0, vc: 0, desce: 0, sobe: 0, tubo: 0, segura: 0, deitada: 0, labio: 0, encolhe: 0, v: 8, trepida: 0 };
export function estilo(C, dt) {
  const J = C.J, E = VIVO, s = sin(J.dir), ap = (k, q, r) => E[k] += (q - E[k]) * (1 - exp(-r * dt)), em = J.mode === 'ride' || J.mode === 'demo' || J.mode === 'fim' || J.mode === 'tras', no = J.air ? 0 : 1;
  const quer = clamp(J.om * (.22 + J.v * .012), -1, 1) * no, n = Math.ceil(dt * 125), h = dt / n; for (let i = 0; i < n; i++) { E.vc += ((quer - E.curva) * 70 - E.vc * 13) * h; E.curva += E.vc * h; }
  const seg = J.inp.hold && J.mode === 'ride' && !J.lay; ap('desce', em ? clamp(-s * 1.25, 0, 1) : 0, 6); ap('sobe', em ? clamp(s * 1.1, 0, 1) : 0, 6); ap('tubo', J.emTubo && !seg ? 1 : 0, 6); ap('segura', seg ? 1 : 0, 8); ap('deitada', J.lay ? 1 : 0, 10); ap('labio', J.flo ? 1 : 0, 7);
  ap('encolhe', J.subindo > 0 ? 1 : J.pump ? .8 : (J.agacha || 0) * .45, J.subindo > 0 ? 20 : 5); ap('v', J.v, 4); E.trepida = clamp((E.v - 6) / 12, 0, 1);
}
const saida = cru();
ciclos.surfVivo = (t, vel, f) => {
  const E = VIVO, c = clamp(E.curva, -1.15, 1.15), forte = max(E.tubo, E.segura, E.deitada, E.labio), livre = 1 - forte, d = max(0, c), k = max(0, -c), r = max(0, 1 - max(d, k));
  const p = misturaSurf({ neutra: (.25 + .75 * (1 - max(E.desce, E.sobe))) * r * livre, dedos: d * livre, calcanhar: k * livre, desce: E.desce * (.25 + .75 * r) * livre, sobe: E.sobe * (.15 + .7 * r) * livre, tubo: E.tubo * (1 - E.segura), segura: E.segura, deitada: E.deitada, labio: E.labio }, saida);
  // encolhe para ganhar embalo; braços e joelhos respiram e trepidam com a água, nunca param
  const q = E.encolhe * livre, a = sin(f * 1.7), b = sin(f * 2.3 + 1.1), g = E.trepida, tr = sin(f * 13) * .010 * g + sin(f * 21 + 1) * .005 * g; p.y = max(.44, p.y - .13 * q + a * .010 + tr); p.qd[0] += .16 * q; p.lo[0] += .10 * q; p.z += b * .010; p.pe[1] += a * .04; p.lo[2] += b * .025;
  p.bE[1] += a * .06 + tr * 3; p.aE[1] += b * .08; p.bE[0] += b * .04; p.bD[1] += b * .07 - tr * 3; p.aD[2] += a * .10; p.aD[1] += a * .05; return p;
};
