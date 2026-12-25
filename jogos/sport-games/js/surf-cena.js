// SURF 3D: tudo o que se vê e se ouve. As regras ficam em surf.js; a forma da onda em motor/onda.js.
import { Motor, criaCeu, suave } from '../motor/motor.js';
import { Atleta, POSTURAS, ciclos } from '../motor/atleta.js';
import { VIVO, estilo, misturaSurf } from './surfista.js';
import { prancha } from '../motor/cenarios.js';
import { Particulas } from '../motor/efeitos.js';
import { Audio3 as S } from '../motor/audio.js';
import { forma, ponto, base, rugas, pesoRugas } from '../motor/onda.js';
import { criaOnda, morroFarol, costaLonge, motoAquatica, texEspuma, SUBIDA, LUZ } from '../motor/nazare.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, G = Math.PI / 180, Y = V(0, 1, 0);

// posturas de prancha: "y" é a altura do quadril, os pés ficam presos na prancha
Object.assign(POSTURAS, {
  surf: { ...POSTURAS.base, y: .80 }, surfBaixo: { ...POSTURAS.agachaBase, y: .60 },
  surfCurva: { ...POSTURAS.agachaBase, y: .62, qd: [.50, -.45, -.10], lo: [.34, .30, 0], pe: [.14, .55, 0], bE: [.70, -.50, .50], aE: [.62, -.50, .60], bD: [-.80, .35, .25], aD: [-.70, .55, .45] },
  surfTubo: { ...POSTURAS.agachaBase, y: .54, qd: [.62, -.35, 0], lo: [.40, .20, 0], pe: [.12, .45, 0], ca: [-.55, .80, 0], bE: [.88, -.10, .30], aE: [.95, .05, .20], bD: [-.45, -.10, .88], aD: [-.35, .05, .93] },
  surfFlo: { ...POSTURAS.base, y: .74, bE: [.85, .35, .25], aE: [.85, .45, .20], bD: [-.85, .35, .05], aD: [-.85, .45, .10] },
  surfAr: { ...POSTURAS.aereo, solo: 1, y: .58, qd: [.44, .38, 0], lo: [.30, .24, 0], pe: [.10, .28, 0], bE: [.60, .02, .74], aE: [.48, .24, .84], bD: [-.86, .02, -.05], aD: [-.82, .28, .32] }, surfGrab: { ...POSTURAS.aereo, solo: 1, y: .46 },
  // virada no alto: braço de trás joga a água, tronco abre para a praia
  surfTopo: { ...POSTURAS.agachaBase, y: .66, qd: [.34, -.10, .06], lo: [.26, .34, 0], pe: [.08, .62, 0], ca: [-.40, .62, 0], bE: [.66, .42, .50], aE: [.45, .55, .60], bD: [-.92, .30, -.10], aD: [-.80, .55, .10] },
  // segurando a prancha: bem baixo, mão da frente na borda e a de trás riscando a parede
  surfSegura: { ...POSTURAS.agachaBase, y: .50, qd: [.70, -.40, .06], lo: [.44, .18, 0], pe: [.14, .40, 0], ca: [-.62, .80, 0], bE: [.52, -.72, .50], aE: [.20, -.90, .40], bD: [-.62, .02, .80], aD: [-.45, .22, .88] },
  // layback: corpo deitado para trás na parede, braço de apoio na água
  surfLay: { ...POSTURAS.agachaBase, y: .58, qd: [-.30, -.20, .22], lo: [-.34, .10, .10], pe: [-.20, .30, 0], ca: [.05, .70, 0], bE: [.70, .55, .40], aE: [.55, .70, .40], bD: [-.62, -.55, -.62], aD: [-.40, -.80, -.45] },
  // no ar, uma pegada para cada direção
  surfIndy: { ...POSTURAS.aereo, solo: 1, y: .42, qd: [.78, .10, 0], lo: [.46, .10, 0], pe: [.16, .20, 0], bE: [.85, .52, .05], aE: [.80, .58, .10] },
  surfMethod: { ...POSTURAS.aereo, solo: 1, y: .56, qd: [.02, -.25, .18], lo: [-.26, .1, 0], pe: [-.22, .25, 0], ca: [-.12, .6, 0], bD: [-.60, .78, .10], aD: [-.45, .85, .25] },
  surfTail: { ...POSTURAS.aereo, solo: 1, y: .54, qd: [.42, .15, -.20], lo: [.32, .20, -.10], bE: [.80, .58, .15], aE: [.62, .76, .20] },
  surfShove: { ...POSTURAS.aereo, solo: 1, y: .74, qd: [.30, -.2, .05], lo: [.22, .1, 0], bE: [.90, .34, .15], aE: [.80, .55, .20], bD: [-.90, .34, .05], aD: [-.80, .55, .20] },
  surfRodeo: { ...POSTURAS.aereo, solo: 1, y: .46, qd: [.80, -.40, .10], lo: [.55, -.10, 0], pe: [.22, -.30, 0], ca: [-.10, -.60, 0], bE: [.50, -.20, .75], aE: [.10, -.10, .95] },
  surfSuper: { solo: 0, y: .92, z: -.30, qd: [1.24, 0, 0], lo: [.06, 0, 0], pe: [-.06, 0, 0], ca: [-.95, 0, 0], b: [.24, .02, .97], a: [.02, .02, 1], c: [.12, -.10, -.98], n: [.10, .04, -.99], t: [1.2, .05] },
  surfPousa: { ...POSTURAS.base, y: .72, qd: [.30, .42, 0], lo: [.22, .24, 0], pe: [.08, .28, 0], bE: [.62, -.10, .72], aE: [.52, .14, .84], bD: [-.86, -.08, -.08], aD: [-.84, .20, .30] },
  surfApoio: { solo: 0, y: .42, qd: [1.05, 0, 0], lo: [-.10, 0, 0], pe: [-.20, 0, 0], ca: [-.60, 0, 0], b: [.22, -.30, .92], a: [.02, -.20, .98], c: [.30, -.42, .86], n: [.06, -.38, -.92], t: [.6, .1] },
});
// rebocada: braços no cabo, corpo jogado para trás; piloto da moto: sentado com as mãos no guidão
Object.assign(POSTURAS, {
  surfCabo: { ...POSTURAS.agachaBase, y: .70, qd: [.05, -.30, 0], lo: [.10, .20, 0], pe: [.05, .40, 0], ca: [-.25, .70, 0], bE: [.80, .02, .45], aE: [.90, .10, .20], bD: [.30, -.05, .95], aD: [.80, .08, .45] },
  piloto: { solo: 0, y: .92, qd: [.18, 0, 0], lo: [.16, 0, 0], pe: [.08, 0, 0], ca: [-.34, 0, 0], b: [.26, -.52, .80], a: [-.02, -.30, .95], c: [.44, -.30, .84], n: [.16, -.90, -.40], t: [0, .1] },
});
// caldo: braços e pernas soltos na água; boiando: cabeça de fora, braço abanando
ciclos.caldo = t => { const s = (k, f) => Math.sin(t * f + k), c = Math.cos; return { solo: 0, y: .95, qd: [.3 + .5 * s(0, 5), .3 * s(1, 6), 0], lo: [.35 * s(2, 5.5), 0, .2 * s(3, 6)], pe: [.2 * s(4, 7), .3 * s(5, 5), 0], ca: [.3 * s(6, 6), .4 * s(7, 5), 0], bE: [.7, .7 * s(0, 8), .6 * s(1.6, 7)], aE: [.5, .8 * s(.8, 9), .6 * c(t * 7)], bD: [-.7, .7 * s(2.4, 7.4), .6 * s(4, 8)], aD: [-.5, .8 * s(3.2, 8.6), .6 * s(1, 7)], cE: [.3, -.8, .7 * s(0, 6)], nE: [.1, -.7, -.5 + .5 * s(1, 7)], cD: [-.3, -.8, .7 * s(3, 6.6)], nD: [-.1, -.7, -.5 + .5 * s(4, 7.4)] }; };
ciclos.boiar = t => { const s = Math.sin(t * 3.4), w = Math.sin(t * 7); return { solo: 0, y: .97, qd: [.10, 0, s * .05], ca: [-.15, s * .2, 0], bE: [.80, -.25 + .25 * s, .45], aE: [.70, .05 + .2 * s, .55], bD: [-.35, .92, .10], aD: [-.10 + .35 * w, .95, .12], cE: [.15, -.95, .3 * s], cD: [-.15, -.95, -.3 * s] }; };

// fita de espuma que a prancha deixa na parede
const VIDA_E = 3.0;
class Esteira {
  constructor(cena, n) { this.n = n; this.L = []; this.t = 0; const g = new THREE.BufferGeometry(), I = []; this.p = new THREE.BufferAttribute(new Float32Array(n * 9), 3).setUsage(THREE.DynamicDrawUsage); this.u = new THREE.BufferAttribute(new Float32Array(n * 9), 3).setUsage(THREE.DynamicDrawUsage); for (let i = 1; i < n; i++) for (let k = 0; k < 2; k++) { const a = (i - 1) * 3 + k, b = i * 3 + k; I.push(a, a + 1, b, a + 1, b + 1, b); } g.setAttribute('position', this.p); g.setAttribute('aU', this.u); g.setIndex(I); this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { tF: { value: texEspuma() } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec3 aU;varying vec3 vU;void main(){vU=aU;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tF;varying vec3 vU;void main(){float k=clamp(vU.z,0.,1.),b=max(1.-abs(vU.x),0.);float r=texture2D(tF,vec2(vU.x*.07,vU.y*.62)).r*.5+texture2D(tF,vec2(vU.x*.18+.4,vU.y*1.5)).r*.5;float fim=pow(1.-k,1.5),novo=smoothstep(.16,0.,k),beira=smoothstep(.35,.85,abs(vU.x))*.22;float n=texture2D(tF,vec2(vU.x*.05+.3,vU.y*.21)).g,fina=texture2D(tF,vec2(vU.x*.42,vU.y*3.4)).r;r=r*.68+fina*.32;float q=.26+fim*.30+novo*.50+beira+(n-.5)*.40;float a=(smoothstep(1.-q,1.46-q,r)*.86+(.10+.34*novo)*n*fim)*smoothstep(.05,.80,b+(r-.5)*.8+(n-.5)*.5)*fim*.86;if(a<.01)discard;gl_FragColor=vec4(vec3(.97,1.04,1.04),a);}' })); this.m.frustumCulled = false; this.m.userData.semAO = true; this.m.renderOrder = 2; cena.add(this.m); }
  limpa() { this.L.length = 0; this.m.visible = false; } corta() { if (this.L.length) this.L[0].corte = 1; }
  atualiza(dt, J, liga) {
    const lk = this.k || 1, sobe = J.d.c || SUBIDA; for (const q of this.L) { q.t += dt; q.w += sobe * .50 * dt; } if (liga) { const q = { x: J.x - .14 * lk * Math.cos(J.dir), w: J.w - .14 * lk * Math.sin(J.dir), t: 0, d: (this.L[0] ? this.L[0].d : 0) + J.v * dt, l: (.045 + Math.min(.12, Math.abs(J.om) * .032)) * lk }; if ((this.t -= dt) <= 0 || !this.L.length) { this.t = .055; this.L.unshift(q); } else Object.assign(this.L[0], { x: q.x, w: q.w, d: q.d, t: 0 }); } while (this.L.length > this.n || (this.L.length && this.L[this.L.length - 1].t > VIDA_E)) this.L.pop();
    const L = this.L; this.m.visible = L.length > 2; if (!this.m.visible) return; const xb = J.w_.xb, c = V(), l = V(); let ant = null;
    for (let i = 0; i < this.n; i++) { const q = L[Math.min(i, L.length - 1)], a = q.x - xb, f = forma(a, J.P), t = Math.min(q.w / f.r, f.ang * .97), b = base(a, t, J.P), N = V(...b.N); c.set(q.x, b.p.y, b.p.z).addScaledVector(N, .014 + rugas(q.x, q.w - J.agua * sobe)[0] * pesoRugas(f, t)); const viz = L[Math.min(i + 1, L.length - 1)] === q ? L[L.length - 2] : L[Math.min(i + 1, L.length - 1)]; const dx = q.x - viz.x, dw = q.w - viz.w, s = viz === L[L.length - 2] && i >= L.length - 1 ? -1 : 1; l.set(...b.U).multiplyScalar(dx * s).addScaledVector(V(...b.T), -dw * s); if (l.lengthSq() < 1e-6) l.copy(ant || V(0, 1, 0)); l.normalize(); ant = l.clone(); const lg = q.l * (1.25 + q.t * 2.3), k = q.corte ? 1 : q.t / VIDA_E; for (let j = 0; j < 3; j++) { const z = j - 1; this.p.setXYZ(i * 3 + j, c.x + l.x * z * lg, c.y + l.y * z * lg, c.z + l.z * z * lg); this.u.setXYZ(i * 3 + j, z, q.d, k); } } this.p.needsUpdate = this.u.needsUpdate = true;
  }
}

// ---------- palco ----------
export { V, clamp, lerp, G };
export class SurfCena {
  constructor(tela, J, hud, { fixar = null, movel = null } = {}) {   // tela = um Motor já aberto ou um canvas
    this.J = J; this.H = hud; const M = this.M = tela.abrir ? tela : new Motor(tela, { fixar }); if (movel != null) M.movel = movel; const c = this.cena = new THREE.Scene(), dir = LUZ.dir.clone(), leve = M.movel;
    this.cenario(c, M, dir, leve); this.nev = new Particulas(c, leve ? 420 : 1100); this.agua = new Particulas(c, leve ? 1700 : 4600); this.est = new Esteira(c, leve ? 40 : 60); this.sDir = dir.clone().normalize();
    const a = this.a = new Atleta({ sexo: 'ela', roupa: [], macacao: 'surf', cabelo: 'rabo', altura: 1.04, leve, cores: { pele: '#c98a62', cabelo: '#3a2012', macacao: '#18202b', detalhe: '#f4f1e6', camisa: '#ff4a1c' } }); c.add(a.raiz); a.ir('surfVivo', 0); a.ossos[3].position.y -= .010; a.ossos[4].position.y -= .016; this.pr = prancha('#fff8ea', '#ff4a1c', '#12222e', 1.9); c.add(this.pr);
    this.moto = motoAquatica(); const pi = this.pi = new Atleta({ sexo: 'ele', roupa: ['regata'], macacao: 'longo', chapeu: 'capacete', cabelo: 'curto', leve: true, cores: { pele: '#d99a72', cabelo: '#2a1a12', macacao: '#1b222c', camisa: '#f0bd2a', detalhe: '#1b222c', chapeu: '#f4f1e6' } }); pi.raiz.position.set(0, -.10, -.32); pi.ir('piloto', 0); this.moto.add(pi.raiz); c.add(this.moto); this.mt = { a: 8, w: 1, res: 0 };
    this.cabo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 5), new THREE.MeshStandardMaterial({ color: '#f0bd2a', roughness: .7 })); this.cabo.userData.semAO = true; c.add(this.cabo);
    this.baixo = 0; this.vb = 0; this.giroR = 0; this.sup = 0; this.maoE = 0; this.maoD = 0; this.tw = 0; this.vtw = 0; this.ro = 0; this.ac = 0; this.vAnt = 0; this.ikP = { E: V(), D: V() }; this.ikP.E.q = new THREE.Quaternion(); this.ikP.D.q = new THREE.Quaternion(); const eX = V(1, 0, 0), eZ = V(0, 0, 1), qq = new THREE.Quaternion();
    // o corpo comanda a prancha: ombros viram antes, quadril vai para dentro da curva, olhos procuram o caminho
    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qI = new THREE.Quaternion(), mo = new THREE.Matrix4(), ex = V(), ey = V(); this.gz = V(.8, 0, .4); this.mira = 0;
    a.extra = o => { const s = a.atual, w = this.tw, i = this.ro; { const pe = J.air ? 0 : clamp((s.y - .42) / .08, 0, 1); s.y = Math.max(Math.min(s.y, .47), s.y - this.baixo); if (s.y < .56) s.y += (.56 - s.y) * .45 * pe; } s.z += i * .05; s.x -= clamp(this.ac * .008, -.06, .06); o[1].quaternion.premultiply(qq.setFromAxisAngle(Y, w * .16)); o[2].quaternion.premultiply(qq.setFromAxisAngle(Y, w * .22)); for (const j of [6, 10]) o[j].quaternion.premultiply(qq.setFromAxisAngle(eZ, -i * .12)); if (this.mira < .01) return;
      // a cabeça fica nivelada e olha para onde a prancha vai, sem torcer além do que um pescoço aguenta
      qa.copy(o[0].quaternion).multiply(o[1].quaternion).multiply(o[2].quaternion); ex.crossVectors(Y, this.gz).normalize(); ey.crossVectors(this.gz, ex); qb.setFromRotationMatrix(mo.makeBasis(ex, ey, this.gz)).premultiply(qa.invert()); const an = 2 * Math.acos(clamp(Math.abs(qb.w), 0, 1)); if (an > 1.25) qb.slerp(qI, 1 - 1.25 / an); qa.slerpQuaternions(qI, qb, .42); o[3].quaternion.slerp(qa, this.mira); o[4].quaternion.slerp(qa.invert().multiply(qb), this.mira); };
    this.h = V(1, 0, 0); this.n = V(0, 1, 0); this.up = V(0, 1, 0); this.p = V(); this.erro = V(); this.incl = 0; this.lado = 1; this.tc = 0; this.m4 = new THREE.Matrix4(); this.intro = 0; this.queda = null; this.solto = 0;
    J.ouve = this.ouvidos(); M.abrir({ cena: c, atualiza: (dt, t, real) => this.atualiza(dt, t, real), cantos: false, grade: { brilho: .30, limiar: 1.05, cor: 1.06, contraste: 1.06, vinheta: .20, exposicao: 1.0, ...this.gr } }); this.inicio(true);
  }
  // céu, luzes, água e terra: cada mar monta o seu
  cenario(c, M, dir, leve) {
    const ceu = this.ceu = criaCeu({ alto: LUZ.alto, meio: LUZ.meio, baixo: LUZ.baixo, sol: dir, corSol: LUZ.sol, nuvens: .50 }), u = ceu.userData.u; c.add(ceu); c.fog = new THREE.FogExp2(LUZ.nevoa, .0052); u.uHdr.value = .25; M.ambiente(c, new THREE.Mesh(ceu.geometry, ceu.material), .70, .02); u.uHdr.value = 1; c.add(new THREE.HemisphereLight('#cfe0ee', '#1f5a66', .75)); this.sol = M.sol(c, dir, LUZ.sol, 3.7, 2.2); const fr = new THREE.DirectionalLight('#a9d4e6', .8); fr.position.set(-6, 3, 7); c.add(fr, fr.target);
    this.onda = criaOnda(dir, leve); c.add(this.onda); this.morro = morroFarol(leve); c.add(this.morro); this.pais = costaLonge(); c.add(this.pais);
  }
  // onde a prancha está: posição na água, direções (T = ao longo da onda, U = parede acima, N = para fora) e rugas
  piso() { const J = this.J, f = forma(J.a, J.P), t = J.w / f.r, b = base(J.a, t, J.P); return { y: b.p.y, z: b.p.z, T: V(...b.T), U: V(...b.U), N: V(...b.N), pr: pesoRugas(f, t), rug: rugas(J.x, J.w - J.agua * this.sub), st: Math.sin(clamp(t, 0, Math.PI / 2)) }; }
  get sub() { return this.J.d.c || SUBIDA; } get gr() { return {}; }
  iniciar() { this.M.iniciar(); } parar() { this.M.parar(); S.calar(); S.abafar(0); }
  // k = tamanho de 1 metro no mundo da onda
  inicio(corte) { const J = this.J, k = this.k = 1 / J.d.esc; this.a.raiz.scale.set(-k, k, k); this.pr.scale.setScalar(k); this.moto.scale.setScalar(k); this.est.limpa(); this.queda = null; this.ant = null; this.erro.set(0, 0, 0); this.intro = J.mode === 'pronto' ? 1 : 0; this.corte = corte !== false; this.giroR = this.sup = this.maoE = this.maoD = 0; this.a.raiz.visible = this.pr.visible = true; this.baixo = this.vb = this.tw = this.vtw = this.ro = this.ac = 0; this.vAnt = J.v; this.a.ir(J.mode === 'pronto' ? 'surfCabo' : 'surf', 0); this.h.set(1, 0, 0); this.n.set(0, 1, 0); this.up.set(0, 1, 0); this.tc = 0; this.solto = 0; Object.assign(this.mt, { a: J.a + 2.6, w: J.w * .92, res: 0 }); S.abafar(0); S.local('praia'); }
  ouvidos() {
    const J = this.J, M = this.M, demo = () => J.mode === 'demo', som = (f, ...a) => { if (!demo()) S[f](...a); };
    return {
      inicio: () => this.inicio(), solta: () => { som('apito', 1); }, abrindo: () => { this.H && this.H.nota('O TUBO ESTÁ ABRINDO', '', '#7dffe0'); som('assobio', 0, .8); },
      falha: () => som('toque', 0, .3), impulso: q => { this.vb += 2.6; som('perfeito', Math.round(q * 6)); som('espirro', 0, .5); M.camera.aproxima(.2 + q * .2); this.jato(20, 1.7); }, curva: f => { som('espirro', -.1, .7 * f + .2); this.jato(46 * f, 3.0); if (!demo() && f > .9) M.camera.treme(.22); },
      batida: f => { this.vb += 1.6 * f; som('espirro', .1, f); som('baque', 0, .4 * f); if (!demo()) { M.camera.treme(.24 * f); M.camera.aproxima(.16 * f); } this.jato(90 * f, 4.2, true); }, floater: () => som('espirro', 0, .5), salto: f => { this.vb -= 2.2; som('assobio', 0, 1); som('espirro', 0, .8); this.jato(60, 3.4, true); this.est.corta(); if (!demo()) M.cameraLenta(.80, .30); }, truque: () => som('assobio', 0, .7), cuspida: () => { som('espirro', 0, 1); som('assobio', 0, 1); this.jato(110, 5, true); this.H && this.H.nota('CUSPIDA DO TUBO!', '', '#7dffe0'); },
      pouso: f => { this.vb += 3.4 + 1.2 * f; som('baque', 0, .9 * f); som('espirro', 0, .9); if (f > .9) som('perfeito', 5); if (!demo()) { M.camera.treme(.42 * f); M.camera.aproxima(.28 * f); } this.giroR = J.resto * G; J.resto = 0; this.est.corta(); this.jato(120, 4.2); },
      entrou: () => { S.local('tubo'); if (!demo()) { S.abafar(.82); this.H && this.H.clarao(.22); } }, saiu: t => { S.abafar(0); S.local('praia'); if (!demo() && J.mode !== 'wipe') { this.H && this.H.clarao(.3); if (t > .8) { som('perfeito', 7); som('vibra', .5); this.jato(70, 4); } } },
      completa: () => { som('vibra', 1); som('apito', 2); }, caiu: mot => { S.abafar(mot === 'ombro' ? 0 : .7); setTimeout(() => S.abafar(0), 900); som('baque', 0, 1); som('espirro', 0, 1); this.cai(); },
    };
  }
  // leque de água da borda da prancha, para fora da curva
  jato(n, f, alto) {
    const J = this.J, l = V().crossVectors(this.n, this.h), s = -Math.sign(J.om || 1), m = this.M.movel ? .55 : 1, p = this.p.clone().addScaledVector(this.h, -.18);
    this.agua.solta({ p, v: this.h.clone().multiplyScalar(J.v * .42).addScaledVector(l, s * f * .55).addScaledVector(this.n, f * (alto ? .62 : .42)).add(V(0, f * .30, 0)), abre: f * .34, n: n * 3 * m | 0, vida: 1.0, tam: .035, cor: ['#ffffff', '#eef8f6', '#d8ebe9'], alfa: .55, grav: 4.6, freio: 1.0, caixa: .05 });
    this.agua.solta({ p, v: this.h.clone().multiplyScalar(J.v * .36).addScaledVector(l, s * f * .8).add(V(0, f * .55, 0)), abre: f * .42, n: n * 2 * m | 0, vida: 1.0, tam: .009, cor: '#ffffff', alfa: 1, grav: 5, freio: .3, forma: 2 });
    this.nev.solta({ p, v: this.h.clone().multiplyScalar(J.v * .5).addScaledVector(l, s * f * .3).add(V(0, f * .2, 0)), abre: f * .2, n: n * .3 * m | 0, vida: 1.2, tam: .16, cor: '#f6f4ee', alfa: .22, grav: .8, freio: 1.4 });
  }
  cai() { const J = this.J; this.queda = { p: this.p.clone(), v: V(J.v * .72, .9, 1.9), g: V(), gv: V(3.5 + Math.random() * 2, 2, 4 * (Math.random() < .5 ? -1 : 1)), q0: this.a.raiz.quaternion.clone(), b: this.pr.position.clone(), bv: V(J.v * .62, 2.0, 1.7), bg: 0, t: 0, agua: false }; this.a.ik.E = this.a.ik.D = null; this.M.impacto(.7, { lento: .4, dur: .6 }); this.jato(80, 3.4, true); this.a.ir('caldo', .2); }

  // posição e direção da prancha para o estado atual
  pose(dt) {
    const J = this.J, A = J.air, xb = J.w_.xb, P = J.P, k0 = this.k, p = V(), h = V(), n = V(), up = V(); let duro = 14;
    if (A) {
      const b0 = base(J.a, Math.min(A.t < A.T ? A.alvoW / forma(J.a, P).r : .5, 1.6), P), k = clamp(A.t / A.T, 0, 1), k2 = k * k * (3 - 2 * k), d = lerp(A.dir0, -.45, k2), hb = V(...b0.T).multiplyScalar(Math.cos(d)).addScaledVector(V(...b0.U), Math.sin(d)); p.set(J.x, A.y, A.z); n.set(...b0.N).lerp(V(0, 1, .1), .75 * Math.sin(k * Math.PI)).normalize(); hb.addScaledVector(n, -hb.dot(n)).normalize(); h.copy(hb).applyAxisAngle(n, A.spin * G); up.copy(n).lerp(Y, .35).normalize(); const lt = V().crossVectors(n, h).normalize(), gira = (e, g) => { h.applyAxisAngle(e, g); n.applyAxisAngle(e, g); up.applyAxisAngle(e, g); };
      this.tk = suave(this.tk || 0, A.pega === 'METHOD' ? 1 : 0, 9, dt); this.tq = suave(this.tq || 0, A.pega === 'TAIL GRAB' ? 1 : 0, 9, dt); gira(h.clone(), .55 * this.tk); gira(lt, -.45 * this.tq - .16 * Math.sin(k * Math.PI)); gira(h.clone(), clamp(A.spinV / 470, -1, 1) * .38 * Math.sin(k * Math.PI)); if (A.tr === 'RODEO FLIP') { const e = clamp(A.trT / A.trD, 0, 1), s = e * e * (3 - 2 * e); gira(h.clone().multiplyScalar(.72).addScaledVector(lt, -.69).normalize(), s * Math.PI * 2); } duro = 60;
    } else if (J.flo) { const f = forma(J.a, P), q = ponto(f, Math.min(f.ang, 100 * G)); p.set(J.x, q.y + .10 * f.H + .01, q.z - .15); h.set(1, -.06, 0).normalize(); n.set(0, 1, .12).normalize(); up.copy(n); }
    else {
      const b = this.piso(), { T, U, N, pr, st } = b, c = Math.cos(J.dir), s = Math.sin(J.dir), [rh, rx, rc] = b.rug; N.addScaledVector(T, -rx * pr * .8).addScaledVector(U, -rc * pr * .8).normalize();
      h.copy(T).multiplyScalar(c).addScaledVector(U, s); h.addScaledVector(N, -h.dot(N)).normalize(); const l = T.clone().multiplyScalar(-s).addScaledVector(U, c); this.incl = suave(this.incl, clamp(J.om * J.v * .035, -.85, .85), 9, dt); const tr = Math.min(1, J.v / 14), T9 = this.M.t;
      p.set(J.x, b.y, b.z).addScaledVector(N, rh * pr + (.050 + tr * .016 * Math.sin(T9 * 11 + J.x * .9)) * k0); h.addScaledVector(N, tr * (.030 * Math.sin(T9 * 7.3 + J.x * .6) + .012 * Math.sin(T9 * 17)) + .03 * tr).normalize(); n.copy(N).addScaledVector(Y, .30 * st).addScaledVector(l, this.incl * .55).normalize(); up.copy(N).addScaledVector(Y, (J.emTubo ? 1.1 : .62) * st).addScaledVector(l, this.incl * .95).normalize(); if (Math.abs(this.giroR) > .002) { this.giroR *= Math.exp(-4.2 * dt); h.applyAxisAngle(N, this.giroR); } else this.giroR = 0; }
    const loc = V(J.x - xb, p.y, p.z); if (this.ant && dt > 0) { const salto = loc.distanceTo(this.ant), mudou = this.zAnt !== J.zona; this.zAnt = J.zona; if (mudou || salto > .25 + 22 * dt) this.erro.add(this.ant.clone().sub(loc)); } this.ant = loc; this.erro.multiplyScalar(Math.exp(-9 * dt)); p.add(this.erro);
    const k = dt > 0 ? 1 - Math.exp(-duro * dt) : 1; this.h.lerp(h, k); if (this.h.lengthSq() < .05) this.h.copy(h); this.h.normalize(); this.n.lerp(n, k).normalize(); this.up.lerp(up, k).normalize(); this.p.copy(p);
  }
  monta() { // prancha e surfista no lugar, pés presos
    const a = this.a, h = this.h, n = this.n.clone().addScaledVector(h, -this.n.dot(h)).normalize(), x = V().crossVectors(n, h), m = this.m4, k = this.k; m.makeBasis(x, n, h); this.pr.quaternion.setFromRotationMatrix(m); this.pr.position.copy(this.p); const A = this.J.air, tr = A ? A.tr : '', e = tr ? clamp(A.trT / A.trD, 0, 1) : 0, es = e * e * (3 - 2 * e), solta = tr === 'SHOVE-IT' ? Math.sin(e * Math.PI) : 0; this.sup = tr === 'SUPERMAN' ? Math.sin(Math.min(1, e * 1.02) * Math.PI) ** .6 : 0;
    if (solta) { this.pr.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(Y, es * Math.PI * 2)); this.pr.position.addScaledVector(n, -.10 * solta * k); } if (this.sup) this.pr.position.addScaledVector(h, .62 * this.sup * k).addScaledVector(n, .62 * this.sup * k);
    const u = this.up.clone().addScaledVector(h, -this.up.dot(h)).normalize(), xr = h.clone().negate(), z = V().crossVectors(xr, u), q = this.qa ??= new THREE.Quaternion(); m.makeBasis(xr, u, z); a.raiz.quaternion.setFromRotationMatrix(m); const dt9 = Math.max(this.sup, this.deita || 0); if (dt9) a.raiz.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(u, -Math.PI / 2 * dt9)); a.raiz.position.copy(this.p).addScaledVector(n, .16 * solta * k); this.zr = (this.zr ??= V()).copy(z); this.hr = h;
    a.ik.E = this.ikP.E; a.ik.D = this.ikP.D; (a.ik.jE ??= V()).set(.30, 0, 1); (a.ik.jD ??= V()).set(.42, 0, 1);   // joelho de trás fechado para dentro
    a.corpo.rotation.set(0, 0, 0); a.raiz.updateMatrixWorld(true); const inv = a.corpo.matrixWorld.clone().invert(), nl = n.clone().transformDirection(inv); q.setFromUnitVectors(Y, nl);
    for (const [L, d, g] of [['E', .34, -.55], ['D', -.40, .12]]) { a.ik[L].copy(this.p).addScaledVector(h, d * k).addScaledVector(n, (.125 + .20 * solta) * k).applyMatrix4(inv); a.ik[L].q.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(Y, -g)); } { const q = clamp(1 - dt9 * 1.25, 0, 1); a.ik.k = q * q * (3 - 2 * q); if (a.ik.k < .01) a.ik.E = a.ik.D = null; }
  }
  // para onde ela olha: à frente da prancha, adiantando a curva; suave e sempre perto do horizonte
  olha(dt) {
    const J = this.J, l = V().crossVectors(this.n, this.h), d = this.h.clone().addScaledVector(l, clamp(J.om * .20, -.75, .75)); d.y = clamp(d.y * .55, -.42, .42) - .06; d.normalize().transformDirection(this.a.raiz.matrixWorld.clone().invert()); d.y = clamp(d.y, -.6, .6); this.gz.lerp(d.normalize(), dt > 0 ? 1 - Math.exp(-7 * dt) : 1); if (this.gz.lengthSq() < .05) this.gz.copy(d); this.gz.normalize(); this.mira = suave(this.mira, this.queda || this.sup > .1 || (J.air && J.air.tr) ? 0 : 1 - (this.deita || 0), 8, dt);
  }
  // mãos de verdade na prancha: borda de dentro (indy), borda de fora (method), rabo (tail grab) e a borda quando segura no tubo
  maos(dt) {
    const J = this.J, A = J.air, a = this.a, g = A ? A.pega : '', seg = !A && J.inp.hold && J.mode === 'ride' && !J.lay && this.J.freia > .1, sp = this.sup > .3, k = this.k, n = V(0, 1, 0).applyQuaternion(this.pr.quaternion), h = V(0, 0, 1).applyQuaternion(this.pr.quaternion), z = this.zr; this.maoE = suave(this.maoE, g === 'METHOD' || seg || sp ? 1 : 0, 11, dt); this.maoD = suave(this.maoD, g === 'INDY' || g === 'TAIL GRAB' || sp ? 1 : 0, 11, dt); if (g) this.ug = g;
    const inv = a.corpo.matrixWorld.clone().invert(), poe = (l, x, y, f) => { const q = this.pr.position.clone().addScaledVector(h, x * k).addScaledVector(z, y * k).addScaledVector(n, .07 * k).applyMatrix4(inv); a.pegaL(l, q, V(l === 'E' ? .6 : -.6, .2, -.5), f); };
    if (this.maoE > .02) sp ? poe('E', -.50, .0, this.maoE) : poe('E', A ? .22 : .12, A ? -.22 : .23, this.maoE); if (this.maoD > .02) sp ? poe('D', -.52, .1, this.maoD) : this.ug === 'TAIL GRAB' ? poe('D', -.84, .06, this.maoD) : poe('D', -.08, .23, this.maoD);
  }
  // levantando: as duas mãos empurram a prancha ao lado do peito e soltam quando os pés chegam
  apoia(f) {
    const a = this.a, k = this.k, n = V(0, 1, 0).applyQuaternion(this.pr.quaternion), h = V(0, 0, 1).applyQuaternion(this.pr.quaternion), z = this.zr, inv = a.corpo.matrixWorld.clone().invert(); for (const [l, y] of [['E', -.20], ['D', .20]]) a.pegaL(l, this.pr.position.clone().addScaledVector(h, .40 * k).addScaledVector(z, y * k).addScaledVector(n, .08 * k).applyMatrix4(inv), V(l === 'E' ? .7 : -.7, .3, -.6), f);
  }
  // reboque: a moto leva a surfista até a parede, solta o cabo e segue pelo ombro da onda; volta para o resgate na queda
  reboca(dt) {
    const J = this.J, m = this.mt, g = this.moto, xb = J.w_.xb, P = J.P, k = this.k, pronto = J.mode === 'pronto', q = this.queda; if (!pronto) this.solto += dt; this.cabo.visible = pronto;
    if (q && q.t > 1.3 && q.agua) { const r = m.res = Math.min(1, m.res + dt * .55), e = r * r * (3 - 2 * r); g.visible = true; g.position.set(q.p.x + lerp(9, 1.5 * k, e), .05 + Math.sin(J.agua * 3) * .03, q.p.z + lerp(5, 1.7 * k, e)); g.rotation.set(0, Math.atan2(-8, -4.4) + e * .5, Math.sin(J.agua * 2.4) * .06); if (e < .96) this.rabeta(dt, g.position, V(-4, 0, -2)); this.pi.atualiza(dt); return; }
    g.visible = pronto || this.solto < 11; if (!g.visible) return;
    const alvoA = pronto ? J.a + 2.5 : 26; m.a = pronto ? alvoA : m.a + (alvoA - m.a) * (1 - Math.exp(-.55 * dt)); const f = forma(m.a, P), alt = Math.min(f.ang, 1.4) * f.r; m.w = suave(m.w, alt * (pronto ? .60 : .30), 1.6, dt);
    const b = base(m.a, m.w / f.r, P), h = V(...b.T).addScaledVector(V(...b.U), pronto ? -.05 : -.18).normalize(), n = V(...b.N).lerp(Y, .35); n.addScaledVector(h, -n.dot(h)).normalize(); const x = V().crossVectors(n, h); g.quaternion.setFromRotationMatrix(this.m4.makeBasis(x, n, h)); g.position.set(m.a + xb, b.p.y, b.p.z).addScaledVector(n, (.02 + .05 * Math.sin(J.agua * 7)) * k); g.updateMatrixWorld(true); this.pi.atualiza(dt); this.rabeta(dt, g.position, h);
    if (pronto && this.punho) { const A = V(0, 1.0, -1.0).applyMatrix4(g.matrixWorld), B = this.punho, d = B.clone().sub(A), L = d.length(); this.cabo.position.copy(A).add(B).multiplyScalar(.5); this.cabo.scale.set(.012 * k, L, .012 * k); this.cabo.quaternion.setFromUnitVectors(Y, d.divideScalar(L)); }
  }
  rabeta(dt, p, h) { if (dt <= 0) return; const tr = h.clone().normalize(); this.agua.solta({ p: p.clone().addScaledVector(tr, -1.5 * this.k), v: tr.multiplyScalar(this.J.w_.wp * .6).add(V(0, 1.1, 0)), abre: .5, n: this.M.movel ? 3 : 7, vida: .7, tam: .034, cor: ['#ffffff', '#e4f1ef'], alfa: .6, grav: 4, freio: .8, caixa: .05 }); }
  rola(dt) { // caldo: o corpo capota solto, afunda e volta à tona ao lado da prancha
    const q = this.queda, a = this.a, k = this.k; q.t += dt; q.v.y -= 7 * dt; q.p.addScaledVector(q.v, dt);
    if (q.p.y < .10 && !q.agua) { q.agua = true; q.ta = 0; S.espirro(0, 1); this.agua.solta({ p: q.p, v: V(2, 2.4, .8), abre: 1.7, n: this.M.movel ? 80 : 200, vida: 1.1, tam: .05, cor: ['#ffffff', '#dfeeec'], alfa: .7, grav: 5, freio: 1 }); this.nev.solta({ p: q.p, v: V(1.5, 1.2, .5), abre: .8, n: 14, vida: 1.6, tam: .4, cor: '#f6f4ee', alfa: .3, grav: 1, freio: 1.2 }); }
    if (q.agua) { q.ta += dt; const sobe = q.ta > .55; q.p.z = suave(q.p.z, Math.max(q.p.z, 5.2), 2.0, dt); q.v.y = 0; q.v.multiplyScalar(Math.exp(-1.9 * dt)); q.gv.multiplyScalar(Math.exp(-2.2 * dt)); q.p.y = lerp(q.p.y, (sobe ? -1.12 + Math.sin(q.t * 2.6) * .10 : -2.2) * k, 1 - Math.exp(-(sobe ? 4.5 : 3.2) * dt)); if (sobe && !q.fora) { q.fora = true; a.ir('boiar', .45); S.espirro(0, .4); this.agua.solta({ p: q.p.clone().setY(.03), v: V(0, 1.0, 0), abre: .6, n: 40, vida: .7, tam: .03, cor: '#ffffff', alfa: .6, grav: 4 }); } }
    q.g.addScaledVector(q.gv, dt); const gira = (this.qc ??= new THREE.Quaternion()).copy(q.q0).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(q.g.x, q.g.y, q.g.z))); if (q.fora) { q.em = Math.min(1, (q.em || 0) + dt * 2.2); gira.slerp(new THREE.Quaternion().setFromAxisAngle(Y, .25), q.em); } a.raiz.position.copy(q.p); a.raiz.quaternion.copy(gira);
    q.bv.y -= 7 * dt; q.b.addScaledVector(q.bv, dt); if (q.b.y < .04 || q.bn) { q.bn = true; q.b.y = .03 + Math.sin(q.t * 4) * .015; q.bv.y = 0; q.bv.x *= Math.exp(-2 * dt); q.bv.z *= Math.exp(-2 * dt); const e = 1 - Math.exp(-1.6 * dt); q.b.x += (q.p.x - 1.4 * k - q.b.x) * e; q.b.z += (q.p.z + .8 * k - q.b.z) * e; q.bg = suave(q.bg, Math.round(q.bg / (2 * Math.PI)) * 2 * Math.PI, 4, dt); } else q.bg += dt * 7; this.pr.position.copy(q.b); this.pr.rotation.set(q.bg, .8 + q.bg * .1, Math.sin(q.t * 3) * .08); this.p.copy(q.p);
  }

  atualiza(dt0, t, real) {
    const J = this.J, M = this.M, a = this.a, u = this.onda.userData.u, dt = dt0 * J.ritmo; if (dt > 0) J.passo(dt0); const xb = J.w_.xb, P = J.P; u.uH.value = P.H; u.uAbre.value = P.abre; u.uVida.value = P.vida; u.uCria.value = P.cria ?? 1; u.uRed.value = P.red || 0; u.uXb.value = xb; u.uT.value = J.agua; this.ceu.userData.u.uT.value = t;
    // o morro do farol vai chegando perto conforme a onda anda
    const mo = u.uMorro.value = lerp(74, 40, clamp(J.w_.t / J.d.dur, 0, 1)); this.morro.position.x = xb + mo; this.pais.position.x = xb; this.pais.userData.atualiza(t);
    const anda = J.mode === 'ride' || J.mode === 'demo' || J.mode === 'fim' || J.mode === 'pronto', ar = J.air, f = forma(J.a, P);
    if (this.queda) this.rola(dt); else {
      this.pose(dt); const ft = ar ? ar.t / ar.T : 0;
      const post = J.mode === 'pronto' ? 'surfCabo' : ar ? (ar.tr ? { 'SHOVE-IT': 'surfShove', SUPERMAN: 'surfSuper', 'RODEO FLIP': 'surfRodeo' }[ar.tr] : ar.pega && ft < .84 ? { INDY: 'surfIndy', METHOD: 'surfMethod', 'TAIL GRAB': 'surfTail' }[ar.pega] : ft > .74 ? 'surfPousa' : 'surfAr') : 'surfVivo'; if (dt > 0) estilo(this, dt); a.ir(this.postura ? this.postura(post) : post, ar ? .22 : .30);
      if (dt > 0) { const ac = clamp((J.v - this.vAnt) / dt, -14, 14); this.vAnt = J.v; this.ac = suave(this.ac, ac, 6, dt); this.ro = suave(this.ro, ar ? 0 : this.incl, 7, dt); const carga = ar ? -.02 : clamp((J.v - 9) * .006 + Math.abs(J.om) * J.v * .0050, 0, .11) + Math.sin(M.t * 9.1) * .006 * J.v / 10, tz = ar ? clamp(ar.spinV / 470, -1, 1) * .5 : clamp(-J.om * .30, -.66, .66), n = Math.ceil(dt * 125), q = dt / n; for (let i = 0; i < n; i++) { this.vb += ((carga - this.baixo) * 130 - this.vb * 11) * q; this.baixo = clamp(this.baixo + this.vb * q, -.10, .26); this.vtw += ((tz - this.tw) * 90 - this.vtw * 12) * q; this.tw += this.vtw * q; } }
      this.monta(); this.olha(dt); }
    a.atualiza(dt0); if (!this.queda && this.zr && !(this.deita > .15) && !a.ik.E === (this.sup > .15)) this.maos(dt); this.ap = suave(this.ap || 0, !this.queda && J.subindo > .26 ? 1 : 0, J.subindo > .26 ? 24 : 13, dt); if (this.ap > .02 && !this.queda) this.apoia(this.ap); if (J.mode === 'pronto' && !this.queda) { a.raiz.updateMatrixWorld(true); this.punho = a.mao('E').lerp(a.mao('D'), .5); }
    this.reboca(dt); this.sol.segue(this.p.x, this.p.z, this.p.y); u.uD.value.copy(this.h); u.uSr.value = .68 * this.k; const alt = ar ? 1 - clamp(ar.y - ar.y0, 0, 2) * .35 : 1; u.uS.value.copy(this.p).addScaledVector(this.sDir, ar ? -.4 : -.04); u.uSf.value = this.queda ? 0 : .5 * alt;
    this.est.atualiza(dt, J, anda && !ar && !J.flo && J.w > (J.zona ? -2.6 : -.3)); this.respinga(dt, f, anda); this.agua.atualiza(dt); this.nev.atualiza(dt); this.filma(dt0, real, f); this.sons(f);
  }
  respinga(dt, f, anda) {
    if (dt <= 0) return; const J = this.J, A = this.agua, B = this.nev, m = this.M.movel ? .42 : 1, xb = J.w_.xb, r = Math.random, vez = n => { n *= dt * m; return (n | 0) + (r() < n % 1 ? 1 : 0); }, claro = ['#ffffff', '#fbf6ea', '#e9f0ef'];
    let n = vez(190); while (n-- > 0) { // o vento de terra arranca água da crista e joga para trás
      const a = -4 + r() * r() * 26, g = forma(a, J.P); if (g.ang < 50 * G) continue; const q = ponto(g, Math.min(g.ang, 110 * G)); A.solta({ p: V(a + xb, q.y + .11 * g.H, q.z - .1), v: V(3.2, 1.5, -2.6), abre: .7, n: 2, vida: 1.5, tam: .085, cor: claro, alfa: .30, grav: 1.5, freio: .5, caixa: .12 }); }
    n = vez(42); while (n-- > 0) { const a = -4 + r() * r() * 24, g = forma(a, J.P); if (g.ang < 55 * G) continue; const q = ponto(g, Math.min(g.ang, 110 * G)); B.solta({ p: V(a + xb, q.y + .10 * g.H, q.z - .3), v: V(3.6, 1.0, -2.4), abre: .4, n: 1, vida: 2.0, tam: .55, cor: claro, alfa: .13, grav: .5, freio: .3 }); }
    n = vez(170); while (n-- > 0) { // pancada do lábio na base
      const a = f.fim + 2.6 - r() * 6, g = forma(a, J.P); A.solta({ p: V(a + xb, .2 + r() * .5, g.zc + g.rz + r() * .7), v: V(3.0, 2.9 + r() * 2.6, 1.3), abre: 1.3, n: 2, vida: 1.2, tam: .075, cor: claro, alfa: .55, grav: 4.2, freio: .5 }); }
    n = vez(56); while (n-- > 0) { // nuvem da explosão, mais alta que a própria onda
      const a = f.fim + 1 - r() * r() * 26, g = forma(a, J.P); B.solta({ p: V(a + xb, g.H * (.15 + r() * .9), g.zc + g.rz * (.2 + r() * .9)), v: V(4.6, 1.3 + r() * 2.0, .9), abre: .9, n: 1, vida: 2.0, tam: .60 + r() * .6, cor: claro, alfa: .26, grav: 1.4, freio: .45 }); }
    n = vez(120); while (n-- > 0) { const a = f.fim - r() * 20, g = forma(a, J.P); A.solta({ p: V(a + xb, g.H * (.5 + r() * .7), g.zc + g.rz * r()), v: V(4, 2.0, 1.2), abre: 1.3, n: 2, vida: 1.1, tam: .07, cor: claro, alfa: .5, grav: 4, freio: .4 }); }
    if (J.emTubo) { n = vez(80); while (n-- > 0) { const a = J.a - 1 + r() * 6, g = forma(a, J.P), w = (150 + r() * 70) * G; if (g.ang < w) continue; const q = ponto(g, w); A.solta({ p: V(a + xb, q.y - .05, q.z), v: V(2, -.6, .2), abre: .4, n: 1, vida: .8, tam: .010, cor: '#e8fffa', alfa: .9, grav: 5, forma: 2 }); } }
    if (anda && !J.air && !J.flo) { // água cortada pela borda
      const força = clamp(J.v / 11, 0, 1.5) * (.35 + Math.abs(J.om) * .95 + J.freia * .8), l = V().crossVectors(this.n, this.h), s = -Math.sign(J.om || .01) * (Math.abs(J.om) > .4 ? 1 : 0), k = this.k, q = vez(520 * força);
      if (q > 0) A.solta({ p: this.p.clone().addScaledVector(this.h, -.55 * k).addScaledVector(l, s * .14 * k), v: this.h.clone().multiplyScalar(J.v * .55).addScaledVector(l, s * (.8 + Math.abs(J.om) * .75)).addScaledVector(this.n, .45 + Math.abs(J.om) * .42).add(V(0, .35, 0)), abre: .42 + Math.abs(J.om) * .16, n: q, vida: .85, tam: .020 + Math.min(.022, Math.abs(J.om) * .008), cor: ['#ffffff', '#e6f3f0'], alfa: .60, grav: 4.2, freio: .8, caixa: .02 });
      const z = vez(240 * força); if (z > 0) A.solta({ p: this.p.clone().addScaledVector(this.h, .25 * k).addScaledVector(l, (r() < .5 ? -1 : 1) * .2 * k), v: this.h.clone().multiplyScalar(J.v * .62).addScaledVector(l, s * 1.5).addScaledVector(this.n, .7), abre: .5, n: z, vida: .6, tam: .006, cor: '#ffffff', grav: 5, forma: 2 }); }
  }
  filma(dt, real, f) {
    const J = this.J, C = this.M.camera, p = this.p, a = J.a, P = J.P, demo = J.mode === 'demo'; const saindo = !J.emTubo && this.tc > .5 && J.saiu < 2.5 && a < 2.4 + 3.2 * P.abre; { const quer = (J.emTubo && J.tubo > .15) || saindo ? 1 : 0; this.tv = suave(this.tv || 0, this.queda ? -2.4 : quer ? 1.15 : -1.5, 5, dt); this.tc = clamp(this.tc + this.tv * dt, 0, 1); if (this.tc <= 0 || this.tc >= 1) this.tv = 0; } this.lado = suave(this.lado, J.air ? this.lado : clamp(Math.cos(J.dir) * 1.2, .1, 1), 1.2, dt);
    // longe o bastante para a parede tomar a tela, perto o bastante para ver o corpo trabalhar
    const e = this.k / .24, rap = clamp((J.v - 7) / 9, 0, 1), tras = clamp(Math.min(2.9 * e, a + 3.0 - 2.4 * P.abre), -.8, 2.9 * e) * (.40 + .60 * this.lado), gc = forma(a - tras, P), zf = Math.max(p.z, f.zc + .15, gc.ang > 1.75 ? gc.zc + gc.rz * .9 : -9), alto = p.y / P.H, fora = V(p.x - tras, clamp(.62 + p.y * .80 + .35 * alto, .62, 9), zf + (2.30 + .40 * rap) * e), alvoF = V(p.x + (.95 * this.lado + .2) * e, p.y + lerp(.62, .05, alto) * e, p.z - .5);
    if (J.air) { fora.y = Math.max(p.y + .15, P.H * 1.12); fora.z = p.z + 1.9 * e; alvoF.y = p.y - .35 * e; }
    if (this.queda) { fora.set(p.x - 2.0, Math.max(1.5, p.y * .75 + .9), Math.max(zf, 2) + 3.0); alvoF.set(p.x + .3, Math.max(.45, p.y * .9), p.z); }
    const ac = Math.max(a - 1.7, J.f ? f.fim + .9 : -4), g = forma(ac, P), dentro = V(ac + J.w_.xb, lerp(p.y + .35, g.ry, .55), g.zc + g.rz * .05), alvoD = V(p.x + 2.0, lerp(p.y + .35, g.ry, .35), lerp(p.z, g.zc, .45)), k = this.tc * this.tc * (3 - 2 * this.tc);
    C.pos.lerpVectors(fora, dentro, k); C.alvo.lerpVectors(alvoF, alvoD, k); const volta = J.emTubo ? Math.sin(Math.PI * k) : 0; C.pos.x += volta * (3.4 + 1.6 * P.abre); C.alvo.x -= volta * 1.4; C.alvo.y = lerp(C.alvo.y, p.y + .4, volta);   // entra contornando o lábio, pela boca do tubo
    C.fov = lerp(47 + rap * 9 + (J.air ? 4 : 0), 76, k); C.rola = lerp(clamp(-this.incl * .14, -.13, .13), Math.sin(this.M.t * .9) * .03 - this.incl * .06, k); C.macia = 0;
    if (demo) { const s = Math.sin(this.M.t * .11); C.pos.set(p.x - 3.2 + s * 2.4, 1.0 + p.y * .35, zf + 6.4); C.alvo.set(p.x + 2.2 + s, f.H * .50, p.z - 1); C.fov = 50; C.rola = 0; if (a < 0) { C.pos.x = p.x + 4; C.pos.y = 1.3; } }
    // abertura: do alto e de longe, para ver o tamanho da onda; depois desce até a surfista
    if (this.intro > 0) { if (J.mode !== 'pronto') this.intro = Math.max(0, this.intro - real * .85); const q = this.intro * this.intro * (3 - 2 * this.intro), z = Math.min(1, (J.tPronto || 0) / 1.9), y = z * z * (3 - 2 * z); C.pos.lerp(V(p.x + lerp(13, 4.2, y), lerp(4.6, 2.3, y), zf + lerp(13, 4.6, y)), q); C.alvo.lerp(V(p.x + lerp(-4, .4, y), lerp(f.H * .45, p.y + .2, y), p.z - .5), q); C.fov = lerp(C.fov, 46, q); C.rola *= 1 - q; } if (J.mode !== 'pronto') J.tPronto = 0;
    // a câmera viaja junto com a onda: suaviza a posição em relação à onda, não em relação ao mundo
    const xb = J.w_.xb, L = this.loc ??= { p: V(), a: V() }; const pl = C.pos.clone().setX(C.pos.x - xb), al = C.alvo.clone().setX(C.alvo.x - xb), v = demo ? 2.2 : J.mode === 'pronto' ? 12 : lerp(5.5, 8, k) + volta * 3; if (this.corte) { L.p.copy(pl); L.a.copy(al); this.corte = false; C.f = C.fov; C.r = C.rola; } else { L.p.lerp(pl, 1 - Math.exp(-v * Math.max(dt, 0))); L.a.lerp(al, 1 - Math.exp(-v * 1.6 * Math.max(dt, 0))); }
    C.pos.copy(L.p).setX(L.p.x + xb); C.alvo.copy(L.a).setX(L.a.x + xb); C.pos.y = Math.max(C.pos.y, .42); C.p.copy(C.pos); C.a.copy(C.alvo);
  }
  sons() { const J = this.J; if (!S.pronto) return; if (J.mode === 'demo' || J.mode === 'parado') { S.ambiente('mar', .18, 420); S.ambiente('agua', 0); S.ambiente('vento', .03); return; } const t = J.emTubo ? 1 : 0, v = clamp(J.v / 16, 0, 1), ar = J.air ? 0 : 1; S.ambiente('mar', .58 + .36 * J.perigo + .30 * t, 340 + 420 * J.perigo); S.ambiente('agua', (.05 + .16 * v + .05 * Math.min(3, Math.abs(J.om))) * ar, 1100 + 1900 * v); S.ambiente('vento', .08 + .14 * v + (J.air ? .12 : 0), 380 + 700 * v); }
}
