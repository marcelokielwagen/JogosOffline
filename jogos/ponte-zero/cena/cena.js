// Monta tudo o que aparece na tela e acompanha a simulação a cada quadro.
import * as THREE from 'three';
import { EffectComposer } from '../../../lib/three-novo/modulos/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../../../lib/three-novo/modulos/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../../lib/three-novo/modulos/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from '../../../lib/three-novo/modulos/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from '../../../lib/three-novo/modulos/jsm/postprocessing/OutputPass.js';
import { carregarModelos, texturaRuido, Multidao, FARDAS } from './personagens.js';
import { MODELOS, ACESSORIOS_Z } from './armas.js';
import { Chefe } from './chefes.js';
import { criarCenario, CLIMAS } from './ponte.js';
import { criarEfeitos } from './efeitos.js';
import { criarPortoes } from './portoes.js';
import { criarHeli } from './helicoptero.js';
import { criarSurpresas, entortar, porCurva, desvio } from './surpresas.js';
import { ARMAS } from '../dados/balanco.js';
import { MAX_TIROS, MAX_ZUMBIS } from '../nucleo/simulacao.js';

export async function carregarRecursos(base, progresso) {
  const modelos = await carregarModelos(new URL('personagens.bin', base)); progresso?.(1);
  return { modelos, ruido: texturaRuido(), dispose() { this.ruido.dispose(); for (const m in modelos) for (const g of modelos[m].lods) g.dispose(); } };
}
const CHAVE = new THREE.Vector3(-.72, .86, .34).normalize(); // sol de lado: dá volume e sombra comprida

// roupa e corpo de cada tipo de zumbi
const VAR = { corredor: 1, atirador: 2, escudeiro: 3, inchado: 4, rastejador: 5, saltador: 6, gritadora: 7, elite: 8, cacador: 9, escavador: 10, ninhada: 11, filhote: 12, gigante: 13 };

export class Cena {
  constructor(caixa, rec, qual) {
    this.caixa = caixa; this.qual = qual; this.rec = rec;
    const R = this.R = new THREE.WebGLRenderer({ antialias: qual === 0, powerPreference: 'high-performance' });
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.3; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false; entortar(R.getContext());
    R.domElement.className = 'pz-tela'; caixa.prepend(R.domElement);
    this.cena = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(48, 1, .5, 480);
    const sol = this.sol = new THREE.DirectionalLight('#ffe2b0', 3.2); sol.castShadow = true; sol.shadow.mapSize.setScalar(qual > 1 ? 2048 : 1024);
    Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 26, bottom: -14, near: 1, far: 90 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .03; sol.shadow.radius = 2; sol.shadow.intensity = .86; this.cena.add(sol, sol.target);
    this.hemi = new THREE.HemisphereLight('#b9d4ff', '#b06a58', 1.5); this.cena.add(this.hemi);
    this.cenario = criarCenario(this.cena, R, null, rec.ruido, qual);
    const M = rec.modelos, r = rec.ruido, lods = qual > 1 ? [0, 1, 2] : [1, 2, 3], reflexo = qual > 1;
    this.sold = new Multidao(this.cena, M.soldado, 'soldado', { max: 130, tipo: 0, ruido: r, lods, limites: [22, 40], reflexo });
    const lz = qual > 1 ? [20, 36] : qual === 1 ? [14, 23] : [15, 30];
    this.zum = new Multidao(this.cena, M.zumbi, 'zumbi', { max: MAX_ZUMBIS + 80, tipo: 1, ruido: r, lods, limites: lz, reflexo, pal: { brilho: '#9dff3a' } });
    this.gor = new Multidao(this.cena, M.gordo, 'gordo', { max: 60, tipo: 1, ruido: r, lods, limites: lz.map(x => x + 8), reflexo });
    MODELOS.forEach(f => this.sold.acessorio(f())); ACESSORIOS_Z.forEach(f => this.zum.acessorio(f()));
    this.fx = criarEfeitos(this.cena, r, MAX_TIROS); this.heli = criarHeli(this.cena, r); this.sur = criarSurpresas(this.cena, r); this.curva = 0; this.curvaRota = 0; this.cort = 0; this.luzAlvo = null;
    this.portoes = null; this.chefe = null; this.meios = []; this.nomes = []; this.t = 0; this.camX = 0; this.camD = 0; this.zoom = 1; this.tremor = 0; this.luta = 0; this.V = new THREE.Vector3(); this.comPos = qual > 0; this.espera = [];
    this.#posproc(); this.medir();
  }
  #posproc() {
    if (!this.comPos) return;
    const alvo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: this.qual > 1 ? 4 : 2 });
    this.comp = new EffectComposer(this.R, alvo); this.comp.addPass(new RenderPass(this.cena, this.cam));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .24, .6, 1.05); this.comp.addPass(this.bloom); this.out = new OutputPass(); this.comp.addPass(this.out);
    // acabamento (pacote visual): cor, contraste, vinheta suave e grão fino que tira as faixas dos degradês
    this.comp.addPass(this.acab = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D tDiffuse;uniform float uT;varying vec2 vUv;void main(){vec2 d=vUv-.5;vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.1);c*=mix(vec3(.985,1.,1.025),vec3(1.03,1.,.965),smoothstep(.05,.7,l));c=mix(c,c*c*(3.-2.*c),.22);c*=1.-.28*smoothstep(.12,.62,dot(d,d)*1.9);c+=(fract(sin(dot(vUv*vec2(1920.,1080.),vec2(12.9898,78.233))+uT)*43758.5453)-.5)*.016;gl_FragColor=vec4(max(c,0.),1.);}' }));
  }
  medir() {
    const w = this.caixa.clientWidth || 1, h = this.caixa.clientHeight || 1; if (w === this.w && h === this.h) return; this.w = w; this.h = h;
    const pr = Math.min(devicePixelRatio || 1, [1, 1.5, 2][this.qual]); this.R.setPixelRatio(pr); this.R.setSize(w, h); if (this.comp) { this.comp.setPixelRatio(pr); this.comp.setSize(w, h); this.bloom.setSize(w * pr / 2, h * pr / 2); }
    const as = w / h; this.cam.aspect = as; this.emPe = as < 1; this.cam.fov = this.emPe ? 50 : 42; this.cam.updateProjectionMatrix(); this.fx.altura(h * pr);
    // distância para caber a largura da pista
    const larg = this.emPe ? 8.3 : 15; this.dist = THREE.MathUtils.clamp(larg / 2 / (Math.tan(this.cam.fov * Math.PI / 360) * as), 14, 24);
  }
  novaPartida(S) {
    this.portoes?.dispose(); this.portoes = criarPortoes(this.cena, S, this.rec.ruido); this.camX = S.x; this.camD = S.d; this.zoom = 1; this.luta = 0; this.S = S; this.noMenu = true; this.menu = this.menu ?? 1; this.fx.limpar(); this.espera.length = 0; this.sur.limpar(); this.curva = this.curvaRota = this.cort = 0; this.escolheu = false;
    this.chefe?.dispose(); this.meios.forEach(m => m.dispose()); const novo = id => new Chefe(this.cena, this.rec.modelos, id, this.rec.ruido, this.qual); this.chefe = novo(S.trecho.chefe); this.meios = (S.trecho.meios || (S.trecho.meio ? [S.trecho.meio] : [])).map(m => novo(m.id)); this.#veteranos(S);
    this.#lugar(S, false);
  }
  // céu, luz e chão do lugar; correndo, a luz muda aos poucos
  #lugar(S, corre) {
    const c = this.cenario.clima(S.trecho.cenario, S.trecho.lugar, S.trecho.tempo, corre); this.sold.mat.userData.u.uCamo.value.forEach((v, i) => v.set(FARDAS[c.farda][i])); this.portoes.corAgua(c); this.R.toneMappingExposure = 1.3 * (c.expo || 1); this.sol.color.set(c.chave); this.sol.intensity = c.forca; this.hemi.color.set(c.ceu); this.hemi.groundColor.set(c.chao); this.hemi.intensity = c.hemi * 1.25;
  }
  // monta os lugares das bifurcações antes de a partida começar
  // e desenha cada um uma vez, para a placa de vídeo já ter tudo e a troca não travar
  prepararRotas() {
    const S = this.S, T = S.trecho, L = S.lugares; this.cenario.guardar(L.slice()); if (L.length < 2) return; this.sur.aquecer(S, L);
    const pinta = () => { if (this.comp) this.comp.render(0); else this.R.render(this.cena, this.cam); };
    for (const k of L.slice(1)) { this.#lugar({ trecho: { cenario: k, lugar: k } }, false); this.camera(0, S); pinta(); }
    this.sur.limpar(); this.#lugar(S, false);
  }
  // plaquinha com o nome em cima de cada veterano
  #veteranos(S) {
    for (const n of this.nomes) { n.s.removeFromParent(); n.s.material.map.dispose(); n.s.material.dispose(); } this.nomes = [];
    for (const v of S.soldados) if (v.vet) { const c = document.createElement('canvas'); c.width = 256; c.height = 56; const x = c.getContext('2d'); x.font = '900 34px "Arial Black", system-ui, sans-serif'; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = 'rgba(12,12,12,.85)'; x.fillStyle = '#f2d58a'; x.strokeText(v.vet, 128, 40, 246); x.fillText(v.vet, 128, 40, 246); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); s.scale.set(1.75, .383, 1); s.renderOrder = 8; this.cena.add(s); this.nomes.push({ s, v }); }
  }
  atualizarChefes(dt, S) { this.chefe.atualizar(dt, S); for (const m of this.meios) m.atualizar(dt, S); }
  async preparar() { // compila tudo antes, para não travar no começo
    for (const [m, z] of [[this.zum, -20], [this.gor, -22]]) { m.limpar(); m.por(0, 0, -this.S.d + z, 0, 1, 1, 0, .5, 0, 10); m.fechar(); }
    this.sold.limpar(); MODELOS.forEach((f, i) => this.sold.por(i, 0, -this.S.d - 18, 0, 1, 1, 0, .5, 0, 10, 0, true, i)); this.sold.fechar();
    try { await this.R.compileAsync(this.cena, this.cam); } catch (e) { /* alguns aparelhos não aceitam */ }
    if (this.R) this.quadro(.016, this.S);
  }
  evento(nome, d) {
    const fx = this.fx, V = this.V, ch = this.S?.chefe, corpo = ch?.meio ? this.meios.find(m => m.id === ch.id) : this.chefe;
    switch (nome) {
      case 'acerto': fx.impacto(d.x, 1.2 * d.z.esc, -d.d + .25, d.arma, .85); fx.sangue(d.x, 1.2 * d.z.esc, -d.d, 2, .7); break;
      case 'acertoChefe': fx.impacto(d.x, d.y, -d.d + .4, d.arma, 1.5); break;
      case 'morte': fx.sangue(d.x, 1, -d.d, 6, 1); if (Math.random() < .4) fx.mancha(d.x + (Math.random() - .5) * .4, -d.d - .7, .8 + Math.random() * .7); break;
      case 'soldado': fx.sangue(d.x, 1, -d.d, 5, .8); this.tremor = Math.min(.2, this.tremor + .05); break;
      case 'faisca': fx.impacto(d.x, .8 + (d.alt || 0), -d.d, d.arma, .9); break;
      case 'faiscaPortao': fx.impacto(d.x, 1.2 + Math.random() * .6, -d.d + .15, d.arma, .7); break;
      case 'explosao': fx.explosao(d.x, -d.d, d.raio, .8); this.tremor = Math.min(.22, this.tremor + .08); break;
      case 'estouro': fx.estouro(d.x, -d.d, d.raio); this.tremor = Math.min(.18, this.tremor + .05); break;
      case 'mina': this.tremor = Math.min(.3, this.tremor + .14); break;
      case 'grita': fx.grito(d.x, -d.d); break;
      case 'forkAbre': this.sur.abrir(d); break;
      case 'rota': this.#lugar(this.S, true); this.escolheu = true; this.curvaRota = d.lado ? 1 : -1; for (let i = 0; i < 9; i++) fx.nuvem(this.S.x + (i % 3 - 1) * 2.4, .4, -(this.S.d + this.S.frente + 1 + i), 3, [.62, .6, .57], 1.1, 3.4, .8); break;
      case 'bombardeio': this.sur.aviao(this.S.d); break;
      case 'pousou': if (d.T.custo > 5) { fx.pouso(d.x, -d.d, 1.5); this.tremor = .5; } else { fx.nuvem(d.x, .2, -d.d, 5, [.42, .36, .29], .8, 1.8, .8); this.tremor = Math.max(this.tremor, .1); } break;
      case 'brota': for (let i = 0; i < 7; i++) fx.nuvem((Math.random() - .5) * 8, .2, -(d.d + Math.random() * 5), 3, [.36, .28, .2], 1, 1.6, 1); this.tremor = Math.max(this.tremor, .2); break;
      case 'salta': fx.nuvem(d.x, .1, -d.d, 2, [.42, .36, .29], .5, .8, .5); break;
      case 'barril': fx.explosao(d.x, -d.d, 3.6); this.tremor = .32; break;
      case 'reforco': case 'resgate': fx.confete(d.b.x, .8, -d.b.d, 26); fx.anel(d.b.x, -d.b.d, 2.4, [.3, .9, .3], .6); if (nome === 'resgate') fx.faisca(d.b.x, 1, -d.b.d, 14, [.8, .85, .95]); break;
      case 'caixa': fx.confete(d.b.x, .8, -d.b.d, 26); fx.anel(d.b.x, -d.b.d, 2.4, [1, .72, .12], .6); fx.nuvem(d.b.x, .5, -d.b.d, 5, [.6, .42, .2], .8, 1.4); break;
      case 'carroExplode': if (d.alt > 1) { fx.explosao(d.x, -d.d, 3.4, d.alt); fx.faisca(d.x, d.alt, -d.d, 20); } this.tremor = Math.max(this.tremor, .22); break;
      case 'escombro': fx.nuvem(d.x, .5, -d.d, 6, [.5, .42, .36], .9, 1.8); fx.faisca(d.x, .8, -d.d, 10, [.6, .5, .55]); break;
      case 'batida': fx.faisca(d.x, .8, -d.d, 8); this.tremor = Math.min(.25, this.tremor + .06); break;
      case 'escudo': fx.faisca(d.x, 1, -d.d, 12, [.5, .8, 1]); break;
      case 'caiu': fx.nuvem(d.x, .1, -d.d, 2, [.5, .42, .36], .5, .8, .5); break;
      case 'hidrante': fx.agua(d.x, -d.d, 1.6, 60); fx.anel(d.x, -d.d, 3.4, [.3, .7, 1], .7); break;
      case 'mergulhou': fx.agua(d.x * .95, -d.d, 2.2, 70); break;
      case 'emergiu': fx.agua(d.x * .95, -d.d, 2.6, 90); this.tremor = .3; break;
      case 'lateral': for (const l of [-1, 1]) for (let k = 0; k < 4; k++) fx.agua(l * 7.6, -(d.d - 4 + k * 5), .5, 7); break;
      case 'adrenalina': fx.anel(this.S.x, -(this.S.d + this.S.frente), 3.4, [1, .72, .12], .7); break;
      case 'premioMeio': fx.confete(this.S.x, 3, -(this.S.d + 4), 50); break;
      case 'etapa': fx.explosao(d.x, -d.d + 1.5, 4.6, 3); fx.anel(d.x, -d.d, 7, [1, .3, .6], .9); this.tremor = .45; break;
      case 'portao': fx.portal(d.x, -d.p.d, d.larg * .46, d.l.tipo === 'arma' || d.l.tipo === 'especial' || d.l.tipo === 'cadencia' ? 2 : d.bom); break;
      case 'chefePousa': fx.pouso(d.x, -d.d, d.T.raio); this.tremor = .55; break;
      case 'passoChefe': fx.nuvem(d.x + (Math.floor(d.passo * 2) % 2 ? .9 : -.9), .2, -d.d + .6, 4, [.5, .42, .36], .7, 1.4); this.tremor = Math.max(this.tremor, .1); break;
      case 'fase': fx.anel(d.x, -d.d, 6, [1, .3, .1], .8); fx.anel(d.x, -d.d, 4, [1, .72, .12], .7, .12); this.tremor = .3; break;
      case 'golpe': { const c = this.S.chefe; fx.golpe(d.m); if (d.m.som === 'grito') this.tremor = .2; else if (d.m.som === 'gosma') this.tremor = Math.max(this.tremor, .06); else if (d.m.som === 'fogo' || d.m.som === 'raio' || d.m.som === 'gelo') this.tremor = Math.max(this.tremor, .14); else { this.tremor = Math.min(.5, (c?.meio ? .2 : .28) + (d.dentro ? .12 : 0)); if (c && d.m.som === 'pancada' && d.m.forma === 'faixa') fx.nuvem(c.x, .4, -(c.d - c.T.raio - 1.5), 8, [.5, .42, .36], 1.2, 3); } break; }
      case 'placaCaiu': { corpo.soltar(d.i); V.copy(corpo.ponto(2, 0, .95, .45)); fx.explosao(V.x, V.z + 1, 2.2, V.y); this.tremor = .25; break; }
      case 'chefeMorre': { const c = d, nE = c.meio ? 5 : 9, dt = c.meio ? .16 : .26; this.tremor = .5; for (let i = 0; i < nE; i++) this.espera.push([i * dt, () => { fx.explosao(c.x + (Math.random() - .5) * c.T.raio * 1.6, -c.d + 1 + Math.random() * 1.5, (c.meio ? 1.6 : 2.6) + Math.random() * 1.2, .8 + Math.random() * c.T.altura * .6); this.tremor = Math.min(.4, this.tremor + .14); }]); if (c.meio) { this.espera.push([.9, () => { fx.explosao(c.x, -c.d, 4, 1); fx.anel(c.x, -c.d, 5, [1, .72, .12], .8); this.tremor = .35; }]); break; }
        this.espera.push([2.5, () => { fx.explosao(c.x, -c.d, 6.5, 1.4); fx.pouso(c.x, -c.d, 2); this.tremor = .6; }], [2.9, () => fx.confete(this.S.x, 4, -(this.S.d + 3), 90)], [4.2, () => fx.confete(this.S.x, 4, -(this.S.d + 2), 90)]); break; }
      case 'sinal': fx.anel(d.x, -d.d, 3, [1, .35, .1], .7); fx.faisca(d.x, 1.2, -d.d, 16, [1, .5, .2]); break;
      case 'heliSolta': fx.nuvem(d.x, d.alt, -d.d, 3, [.85, .85, .8], .6, 1); break;
      case 'alcancou': this.tremor = .6; fx.pouso(d.x, -d.d + 2, 2.4); break;
    }
  }
  camera(dt, S) {
    const cam = this.cam, pe = this.emPe;
    const n = Math.min(100, S.n), alvoZoom = 1 + Math.sqrt(n) * (pe ? .012 : .016); this.zoom += (alvoZoom - this.zoom) * Math.min(1, dt * 1.5);
    this.camX += (S.x * (pe ? .62 : .4) - this.camX) * Math.min(1, dt * 5); this.camD += (S.d + S.frente * (S.luta ? .2 : .35) - this.camD) * Math.min(1, dt * 8); this.tremor = Math.max(0, this.tremor - dt * .9);
    this.menu += (+this.noMenu - this.menu) * Math.min(1, dt * 3); this.luta += ((S.luta ? S.chefe?.meio ? .5 : 1 : 0) - this.luta) * Math.min(1, dt * 1.6);
    const mn = this.menu, L = this.luta * (1 - mn), D = this.dist * this.zoom * (1 - mn * (pe ? .64 : .5)) * (1 + L * (pe ? .06 : .1)), ang = (pe ? .56 : .37) - mn * .3 - L * (pe ? .14 : .08), tr = this.tremor;
    cam.position.set(this.camX + Math.sin(this.t * 41) * tr * .25, Math.sin(ang) * D + 1 + Math.sin(this.t * 37) * tr * .25, -this.camD + Math.cos(ang) * D);
    this.V.set(this.camX * .92, (pe ? .9 : 1.2) - mn * (pe ? 1.4 : .25) + L * (pe ? 1.6 : 2.5), -this.camD - (pe ? 6.5 : 5) + mn * (pe ? 4 : 2) - L * 2.5); const fp = this.fimP = (this.fimP || 0) + ((this.noMenu && this.noMenu !== true ? 1 : 0) - (this.fimP || 0)) * Math.min(1, dt * 3); const fov = pe ? 50 : 42 - L * 4; if (Math.abs(cam.fov - fov) > .05) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const lado = !pe && this.h < 480 ? Math.max(mn, fp) : 0; this.V.x -= lado * D * .3; cam.position.x -= lado * D * .3; if (pe) { this.V.y -= fp * (3.4 + D * .27); } cam.lookAt(this.V);
    const foco = -this.camD - 9; this.sol.target.position.set(this.camX * .5, 0, foco); this.sol.position.copy(this.sol.target.position).addScaledVector(CHAVE, 42);
    this.cenario.atualizar(this.camD, this.t, cam);
    // curvas: suaves o tempo todo e uma forte para o lado escolhido na bifurcação
    this.curvaRota *= Math.exp(-dt * .55); const anda = S.trecho.defesa || S.luta ? 0 : 1, alvoC = anda * (1 - mn) * (.0011 * Math.sin(S.d / 34 + 1) + .0008 * Math.sin(S.d / 19) + .0085 * this.curvaRota * Math.min(1, S.fork ? 0 : 1)); this.curva += (alvoC - this.curva) * Math.min(1, dt * 1.7); porCurva(cam, this.curva);
    // neblina que fecha na chegada da bifurcação e abre no lugar novo
    const fk = S.fork, c0 = S.d + S.frente, alvoN = fk ? THREE.MathUtils.clamp(1 - (fk.d - c0) / 13, 0, 1) : 0; if (alvoN > this.cort) this.cort = alvoN; else this.cort = Math.max(alvoN, this.cort - dt / 1.7); this.cenario.cortina(this.cort, D, dt);
  }
  quadro(dt, S) {
    this.t += dt; this.camera(dt, S); const cam = this.cam, q2 = this.qual > 1, n = S.soldados.length;
    for (let i = this.espera.length - 1; i >= 0; i--) if ((this.espera[i][0] -= dt) <= 0) this.espera.splice(i, 1)[0][1]();
    const so = this.sold, zu = this.zum, go = this.gor, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z, distancia = (x, z) => Math.hypot(x - cx, cy, z - cz);
    // pelotão grande: modelos mais leves (na tela eles ficam menores mesmo)
    so.limites[0] = n <= 14 ? 26 : n <= 40 && q2 ? 14 : 0; so.limites[1] = q2 ? n <= 40 ? 34 : 18 : n <= 30 ? 34 : n <= 46 ? 13 : 10.5; if (this.leve) so.limites[0] = n <= 8 ? 20 : 0;
    so.mat.userData.u.uGiro.value = this.t * 14; so.limpar(); zu.limpar(); go.limpar();
    const vira = Math.min(1, this.menu * 1.15) * (S.estado === 'jogando' && !S.luta ? 1 : 0), festa = S.estado === 'vitoria' || S.luta === 'morre' && S.tLuta > 2.6;
    for (const s of S.soldados) {
      const idade = s.nasceu ? Math.min(1, (S.tempo - s.nasceu) * 3.5) : 1, arma = s.arma || S.arma, pg = ARMAS[arma].pegada, e = (.97 + s.semente * .07) * (.4 + .6 * idade + Math.sin(idade * Math.PI) * .22) * (s.arma ? 1.09 : 1);
      const move = S.ritmo > .3 && !this.noMenu || Math.abs(s.vx) > .9 || Math.abs(s.vd - 5.2 * S.ritmo) > 1.1 && S.luta, clipe = festa ? 'comemora' : move ? 'corre_' + pg : 'mira_' + pg, ang = festa ? (s.semente - .5) * .9 : Math.PI * (1 - vira) - s.inclina + vira * (s.semente - .5) * .5 - (S.luta && !move ? Math.atan2((S.chefe?.x ?? 0) - s.x, 25) : 0);
      so.por(s.x, 0, -s.d, ang, e, e, so.quadro(clipe, festa ? s.fase * .7 + s.semente : move ? s.fase : this.t * .5 + s.semente), s.semente, S.atordoado > 0 ? .35 : 0, distancia(s.x, -s.d), s.vet ? 4 : s.arma ? s.arma - 2 : 0, true, arma);
    }
    for (const n of this.nomes) { const k = S.soldados.includes(n.v) && !festa; n.s.visible = k && !this.noMenu; if (k) n.s.position.set(n.v.x, 2.2, -n.v.d); }
    for (const z of S.zumbis) {
      const e = z.esc, m = z.tipo === 'blindado' || z.T.gordo ? go : zu, clipe = z.cai > 0 ? (m === go ? 'anda0' : 'salta') : z.tipo === 'cacador' ? 'rasteja' : z.tipo === 'filhote' || z.tipo === 'escavador' ? 'corre' : z.pulo > 0 ? 'salta' : z.grita > 0 ? 'grita' : z.tipo === 'rastejador' ? 'rasteja' : z.tipo === 'corredor' || z.tipo === 'saltador' ? 'corre' : z.jeito ? 'anda1' : 'anda0';
      // o inchado é o mesmo corpo, bem mais largo
      m.por(z.x, z.y || 0, -z.d, z.ang, z.tipo === 'inchado' ? e * 1.5 : z.tipo === 'ninhada' ? e * 1.25 : e, e, z.cai > 0 ? m.quadro(clipe, .55, false) : z.pulo > 0 ? m.quadro(clipe, 1 - z.pulo / .8, false) : m.quadro(clipe, z.fase), z.semente, z.dano, distancia(z.x, -z.d), (VAR[z.tipo] || 0) + (z.fogo > 0 ? .5 : 0), z.d - S.d < (q2 ? 34 : 22), m !== zu ? -1 : z.escudo > 0 ? 0 : z.tipo === 'atirador' ? 1 : -1);
    }
    const leve = !q2 || S.caidos.length > 50; // muitos corpos no chão: modelo leve
    for (const c of S.caidos) {
      if (c.tipo === 'inchado' && c.t > .12) continue; if (c.buraco && c.t > 1.4) continue; const afunda = c.buraco ? c.t * c.t * 5 : Math.max(0, c.t - 4.5) * .5, m = c.quem === 'soldado' ? so : c.tipo === 'blindado' || c.tipo === 'gigante' ? go : zu, dz = leve ? Math.max(distancia(c.x, -c.d), m.limites[1] + .1) : distancia(c.x, -c.d);
      if (m === so) so.por(c.x, -afunda, -c.d, Math.PI, 1, 1, so.quadro('morre_' + ARMAS[c.arma || S.arma].pegada, Math.min(1, c.t / .8), false), c.semente, 0, dz, c.vet ? 4 : c.arma ? c.arma - 2 : 0, c.t < 1.2);
      else m.por(c.x, -afunda, -c.d, c.ang || 0, c.esc, c.esc, c.tipo === 'rastejador' ? m.quadro('rasteja', c.semente) : m.quadro(c.jeito ? 'morre1' : 'morre0', Math.min(1, c.t / .75), false), c.semente, 0, dz, (VAR[c.tipo] || 0) + (c.fogo ? .5 : 0), c.t < 1.2);
    }
    so.fechar(); zu.fechar(); go.fechar();
    this.atualizarChefes(dt, S); this.heli.atualizar(dt, S); this.sur.atualizar(dt, S); this.#ambienteChefe(dt, S); this.fx.atualizar(dt, S); this.portoes.atualizar(dt, this.t, S.d);
    this.R.info.reset();
    if (this.comp) { this.acab.uniforms.uT.value = (performance.now() * .001) % 10; this.comp.render(dt); } else this.R.render(this.cena, cam);
  }
  // brasas da Fornalha, vapor quando molhada e cabelo pingando da Afogada
  #ambienteChefe(dt, S) {
    const c = S.chefe; if (!dt || !c || c.alt > 3 || c.fora || S.luta === 'morre') return; const fx = this.fx, V = this.V;
    if (c.T.quente && Math.random() < dt * 26) { const l = Math.random() < .5; V.copy(this.chefe.ponto(2, l ? .24 : -.22, l ? 1.72 : 1.56, -.34)); if (c.frio > 0) fx.nuvem(V.x, V.y, V.z, 1, [.85, .9, .95], 1, .8, .9); else { fx.brasa(V.x, V.y, V.z); } }
    else if (c.id === 'afogada' && Math.random() < dt * 16) { V.copy(this.chefe.ponto(2, (Math.random() - .5) * .5, 1, .15)); fx.pingo(V.x, V.y, V.z); }
  }
  // muda a qualidade sem recomeçar (resolução, sombras do cenário, brilho e detalhe à distância)
  ajustar(q) { this.lz ??= this.zum.limites.slice(); this.lg ??= this.gor.limites.slice(); this.qual0 ??= this.qual; const k = q < this.qual0 ? .7 : 1; this.qual = q; this.w = 0; this.leve = k < 1; this.zum.limites = this.lz.map(x => x * k); this.gor.limites = this.lg.map(x => x * k); this.cenario.sombras(q > 0); if (this.bloom) this.bloom.enabled = q > 0; this.medir(); }
  // posição na tela de um ponto da pista
  naTela(x, y, d) { this.V.set(x, y, -d).project(this.cam); return [(this.V.x * .5 + .5) * this.w, (-this.V.y * .5 + .5) * this.h]; }
  dispose() {
    this.portoes?.dispose(); this.chefe?.dispose(); this.meios.forEach(m => m.dispose()); this.heli.dispose(); this.sur.dispose(); this.#veteranos({ soldados: [] }); this.fx.dispose(); this.sold.dispose(); this.zum.dispose(); this.gor.dispose(); this.cenario.dispose(); this.sol.shadow.map?.dispose(); this.sol.dispose();
    if (this.comp) { this.bloom.dispose(); this.out.dispose(); this.comp.dispose(); }
    const R = this.R; R.renderLists.dispose(); R.dispose(); this.restou = { ...R.info.memory }; R.forceContextLoss(); R.domElement.remove(); this.R = null;
  }
}
export { CLIMAS };
