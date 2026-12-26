// Os três carros do funk: iguais, só muda a cor. Dois parados de porta-malas aberto e um passeando pela avenida. A placa trepida com o grave.
import { VAGA, orla } from './mundo.js';
import { TREME } from './carroes.js';
import { VINHO } from './comuns.js';
export const FUNK = [{ s: -89, cor: VINHO }, { s: 43, cor: 0xf2b400 }], RODANDO = 0x1450b4;          // vinho, amarelo e azul (o que circula)
export const naVaga = s => FUNK.some(f => s > f.s - 5 && s < f.s + 9.5);          // a vaga dele e a de trás, livre para ver os alto-falantes
export const ONIBUS = { s: -28 }, noPonto = s => Math.abs(s - ONIBUS.s) < 8.6;          // vaga do ônibus (cena/onibus.js)
const BATIDA = 22500 / 48000 / 4, GRAVE = [0, 8, 10, 16, 23, 24, 26];          // mesmos passos de ferramentas/tsunami-bc/vozes/funk.py
export function criarFunk(M) {
  const F = M.funk = { L: FUNK.map(f => { const [x, z] = orla(f.s, VAGA); return { x, z, parado: 1 }; }), forca: 0, relogio: null, perto: null, d: 1e3 };
  // força do grave agora: sobe na pancada e cai até a próxima
  const bate = t => { const p = (t / BATIDA) % 32; let g = 40; for (const k of GRAVE) { const q = (p - k + 32) % 32; if (q < g) g = q; } return Math.exp(-g * BATIDA * 6.5); };
  F.atualiza = (t, W) => { const J = M.jogador; F.perto = null; F.d = 1e3; for (const c of F.L) { if (!c.parado) { c.x = c.k.x ?? 1e4; c.z = c.k.zz ?? 1e4; } c.mudo = !!(W && W.frente() > c.z - 1) || !!c.k?.lev || c.z > 300; if (c.mudo) continue; const d = Math.hypot(c.x - J.x, c.z - J.z); if (d < F.d) { F.d = d; F.perto = c; } }
    F.forca = F.perto ? bate(F.relogio?.() ?? t) : 0; const r = () => (Math.random() * 2 - 1) * F.forca; TREME.value.set(r(), r(), r(), F.forca); };
  return F;
}
