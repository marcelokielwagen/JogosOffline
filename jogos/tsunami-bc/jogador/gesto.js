// "Fazer o L": a mão esquerda sobe na frente dos olhos, de costas para o jogador e virada para a onda (assim ele vê um L de verdade).
import { corpo } from '../cena/organico.js';
const PELE = [.60, .345, .215], DUR = 2.7, sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export function criarGesto(cam) {
  const p = [], dedo = (...v) => { for (let i = 0; i < v.length - 1; i++) { const a = v[i], b = v[i + 1]; p.push([a[0], a[1], a[2], b[0], b[1], b[2], a[3], b[3]]); } };
  for (const [x, y] of [[.030, .045], [.010, .049], [-.010, .046], [-.028, .038]]) p.push([x * .55, -.048, 0, x, y, 0, .0145, .0108]);          // palma
  dedo([.030, .045, 0, .0112], [.0335, .090, .001, .0094], [.0345, .117, 0, .0086], [.0345, .137, -.002, .0072]);                             // indicador para cima
  for (const [x, y, r, k] of [[.010, .049, .0112, 1], [-.010, .046, .0106, .95], [-.028, .038, .0094, .82]]) dedo([x, y, 0, r], [x + .001, y + .010, -.036 * k, r * .93], [x + .002, y - .022 * k, -.046 * k, r * .87], [x + .002, y - .036 * k, -.026 * k, r * .8]);
  dedo([.012, -.040, -.006, .0165], [.043, -.012, -.010, .0140], [.074, -.004, -.008, .0106], [.099, .000, -.005, .0088], [.108, .002, -.004, .0074]);   // polegar para o lado
  p.push([-.012, -.045, 0, -.011, -.090, .006, .0190, .0185], [.012, -.045, 0, .011, -.090, .006, .0190, .0185], [-.009, -.090, .006, -.022, -.30, .10, .0205, .035], [.010, -.090, .006, -.002, -.30, .10, .0205, .036]);
  const unhas = [[.0345, .134, .0055, 1, 0], [.106, .0015, .0040, 0, 1]], nos = [[.030, .046], [.010, .051], [-.010, .048], [-.028, .040], [.0335, .091], [.0345, .117]], c2 = new THREE.Color(.70, .36, .25);
  const g = corpo(p, { k: .010, passo: .0030, cor: (q, x, y, z) => { const n = (Math.sin(x * 900) * Math.sin(y * 840) * Math.sin(z * 870)) * .012; q.setRGB(PELE[0] + n, PELE[1] + n, PELE[2] + n); for (const [a, b] of nos) { const d = Math.hypot(x - a, (y - b) * 1.3); if (z > 0 && d < .009) q.lerp(c2, .45 * (1 - d / .009)); if (z > 0 && d < .008 && Math.abs(Math.sin((y - b) * 1500)) > .93) q.multiplyScalar(.90); } for (const [a, b, c, u] of unhas) { const d = Math.hypot((x - a) * (u ? 1.35 : .95), (y - b) * (u ? .95 : 1.35), (z - c) * .8); if (d < .0066) q.setRGB(.80, .56, .46); else if (d < .0092) q.lerp(c2, .5); } } });
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, envMapIntensity: .75 })); m.receiveShadow = true; m.frustumCulled = false; m.visible = false; m.rotation.order = 'YXZ'; cam.add(m);
  let k = -1; const calmo = matchMedia('(prefers-reduced-motion:reduce)');
  return { DUR, m, get on() { return k >= 0; }, faz() { if (k < 0 || k > DUR - .45) k = 0; }, para() { k = -1; m.visible = false; },
    atualiza(dt, t, j) { if (k < 0) return; k += dt; if (k >= DUR) { this.para(); return; } m.visible = true; const ret = cam.aspect < 1, e = sm(k / .38) * (1 - sm((k - DUR + .4) / .4)), bal = calmo.matches ? 0 : Math.sin((k - .4) * 9.5) * sm((k - .4) / .2) * (1 - sm((k - 2) / .3));
      m.position.set((ret ? -.052 : -.150) + Math.sin(j.passo) * .008 * j.anda, (ret ? .015 : -.028) - (1 - e) * .42 + bal * .016 - Math.abs(Math.cos(j.passo)) * .010 * j.anda, (ret ? -.43 : -.40) - bal * .012); m.rotation.set(-.06 - bal * .09 + (1 - e) * .7, ret ? .04 : -.12, -.03 + (1 - e) * .5); } };
}
