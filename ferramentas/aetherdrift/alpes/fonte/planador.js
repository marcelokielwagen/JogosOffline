/* =====================================================================
   PARAPENTE — vela em arco com gomos, linhas em cascata, selete e um
   piloto de verdade (corpo de gente.js) sentado, com as mãos nos freios.
   No cume a vela está estendida no chão; ao decolar ela infla, sobe e o
   piloto corre até o chão acabar. No campo de pouso ele chega correndo e
   a vela murcha atrás. O corpo pendula debaixo da vela, como de verdade.
   Voo calmo e sem queda: perto do chão o vento segura o parapente.
   ===================================================================== */
const VELA = { u: { uInfla: { value: 1 }, uFreio: { value: new THREE.Vector2() }, uMexe: { value: 0.3 }, uIncl: { value: new THREE.Vector3() } } };
const QUADRIL = 0.93;   // altura do quadril: a posição do voo é o quadril do piloto
// a mesma conta para pano e linhas: no chão (aSolo) → girando para cima → voando
const GLSL_VELA = `attribute vec3 aSolo; attribute vec2 aCorda; uniform float uInfla, uMexe, uTempo; uniform vec3 uIncl; uniform vec2 uFreio;
vec3 moverVela(vec3 p){
  float fr = aCorda.y < 0. ? uFreio.x : uFreio.y, k = smoothstep(.6, 1., aCorda.x); p.y -= k * k * fr * .42; p.z -= k * k * fr * .12;
  p.y += sin(uTempo * 9. + p.x * 2.6 + aCorda.x * 5.) * .018 * uMexe * aCorda.x + sin(uTempo * 2.3 + p.x * .7) * .05 * uMexe * abs(aCorda.y);
  float a = (1. - uInfla) * 1.5, c = cos(a), s = sin(a); vec3 g = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
  vec3 so = aSolo; so.y += uIncl.x * so.z + uIncl.y * so.x + uIncl.z * so.x * so.x + .06; so.y += sin(so.x * 5. + so.z * 4.) * .05 * step(.01, aCorda.x) + .04 * sin(uTempo * 5. + so.x * 3.) * step(.5, aCorda.x);
  return mix(so, g, smoothstep(0., .5, uInfla));
}`;
function materialVela(mat, tecido, u = VELA.u) {
  comNeblina(mat); const antes = mat.onBeforeCompile; mat.customProgramCacheKey = () => 'vela' + tecido;
  mat.onBeforeCompile = sh => {
    if (tecido) antes(sh); Object.assign(sh.uniforms, U, u);
    sh.vertexShader = (sh.vertexShader.includes('uniform float uTempo;') ? sh.vertexShader.replace('uniform float uTempo;', '') : sh.vertexShader).replace('#include <common>', '#include <common>\n' + GLSL_VELA).replace('#include <begin_vertex>', 'vec3 transformed = moverVela(position);');
    if (tecido) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        float atr = max(dot(-normal, directionalLights[0].direction), 0.); reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * atr * .24;   // o sol atravessa o náilon
      #endif`);
  };
  return mat;
}
// ---------- forma da vela: u = -1..1 de ponta a ponta, s = 0..1 em volta do perfil ----------
const ABRE = 1.12, arcoX = u => 4.7 * Math.sin(u * ABRE) / Math.sin(ABRE), arcoY = u => 7.35 - 2.25 * (1 - Math.cos(u * ABRE)) / (1 - Math.cos(ABRE));
const corda = u => 2.85 * Math.pow(Math.max(1 - Math.pow(Math.abs(u) * 0.965, 2.6), 0), 0.55), ataqueZ = u => -0.95 + 0.55 * u * u;
const espessura = x => 0.62 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x ** 4) * 1.7;
function pontoVela(u, x, cima, gomo) {   // x = 0 frente, 1 atrás; gomo = 0 na costura, 1 no meio do gomo
  const c = corda(u), incha = 1 + gomo * (cima ? 0.2 : 0.1), e = espessura(x) * c * incha * (cima ? 0.72 : -0.24) + (cima ? 0.028 : -0.012) * gomo * Math.sqrt(Math.max(x * (1 - x), 0));
  const a = -u * ABRE * 0.92, nx = -Math.sin(a), ny = Math.cos(a);   // normal do arco: a vela curva para baixo nas pontas
  return [arcoX(u) + nx * e, arcoY(u) + ny * e, ataqueZ(u) + x * c];
}
const soloVela = (u, x) => [arcoX(u) * 1.12, -QUADRIL + 0.1, 5.6 - Math.abs(u) * 0.7 + (1 - x) * corda(u)];
function geoVela(paleta) {
  const NG = 42, SUB = 4, NU = NG * SUB, S = 22, P = [], SO = [], CO = [], C = [], I = [], cores = paleta.map(k => new THREE.Color(k)), escuro = new THREE.Color('#1b1d22');
  for (let i = 0; i <= NU; i++) {
    const u = -1 + 2 * i / NU, g = Math.abs(Math.sin(i / SUB * Math.PI)), gomo = Math.floor(Math.min(i, NU - 1) / SUB);
    for (let j = 0; j <= S; j++) {   // de trás por cima até a frente e volta por baixo
      const w = j / S * 2 - 1, cima = w < 0, x = Math.pow(Math.abs(w), 1.6);
      P.push(...pontoVela(u, x, cima, g)); SO.push(...soloVela(u, x)); CO.push(x, u);
      const au = Math.abs(u), d = au + x * 0.34; let c = d < 0.3 ? cores[0] : d < 0.36 ? cores[1] : d < 0.78 ? cores[2] : cores[3];
      if (cima && x < 0.05) c = cores[1]; if (!cima && x > 0.005 && x < 0.06 && g > 0.5) c = escuro;   // bocas por onde o ar entra
      const cost = g < 0.05 ? 0.82 : 1; C.push(c.r * cost, c.g * cost, c.b * cost); void gomo;
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('aSolo', new THREE.Float32BufferAttribute(SO, 3)); G.setAttribute('aCorda', new THREE.Float32BufferAttribute(CO, 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals();
  return G;
}
const TIRANTE = l => [l * 0.24, 0.62, -0.02];
function geoLinhas() {
  const P = [], SO = [], CO = [], C = [], cA = new THREE.Color('#7a3a32'), cB = new THREE.Color('#6b6136'), cC = new THREE.Color('#33485f'), cF = new THREE.Color('#9a978e');
  const no = (a, b, t) => a.map((v, k) => mix(v, b[k], t));
  const seg = (a, sa, ca, b, sb, cb, c) => { P.push(...a, ...b); SO.push(...sa, ...sb); CO.push(...ca, ...cb); C.push(c.r, c.g, c.b, c.r, c.g, c.b); };
  for (const l of [-1, 1]) {
    const R = TIRANTE(l), RS = [l * 0.26, 0.5, 0.15];
    for (const [x, c] of [[0.09, cA], [0.32, cB], [0.58, cC]]) for (let g = 0; g < 4; g++) {
      const us = [0.05 + g * 0.24, 0.13 + g * 0.24, 0.21 + g * 0.24].map(v => l * Math.min(v, 0.95)), at = us.map(u => pontoVela(u, x, false, 0)), so = us.map(u => soloVela(u, x));
      const n = no(R, at[1], 0.62), ns = no(RS, so[1], 0.62); seg(R, RS, [0, l], n, ns, [0, l], c);
      at.forEach((p, k) => seg(n, ns, [0, l], p, so[k], [0, us[k]], c));
    }
    const M = [l * 0.36, 0.72, -0.2];   // freio: da mão até o bordo de trás
    for (let g = 0; g < 3; g++) { const us = [0.18, 0.3].map(v => l * (v + g * 0.25)), at = us.map(u => pontoVela(u, 1, true, 0)), so = us.map(u => soloVela(u, 1)), n = no(M, at[0], 0.6), ns = no(RS, so[0], 0.6); seg(M, RS, [0, l], n, ns, [0, l], cF); at.forEach((p, k) => seg(n, ns, [0, l], p, so[k], [1, us[k]], cF)); }
  }
  const G = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['aSolo', SO, 3], ['aCorda', CO, 2], ['color', C, 3]]) G.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); return G;
}
// ---------- selete, tirantes e painel com altímetro ----------
function montarSelete(cor) {
  const g = new THREE.Group(), tecido = comNeblina(new THREE.MeshLambertMaterial({ color: '#2a2e35' })), viva = comNeblina(new THREE.MeshLambertMaterial({ color: cor })), metal = new THREE.MeshStandardMaterial({ color: '#c3c8cd', roughness: 0.3, metalness: 0.7 });
  const bloco = (w, h, d, x, y, z, rx, m, r = 0.45) => {   // caixa bem arredondada
    const G = new THREE.BoxGeometry(1, 1, 1, 6, 6, 6), p = G.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = v.clone().normalize().multiplyScalar(0.62); v.lerp(q, r); p.setXYZ(i, v.x, v.y, v.z); }
    G.computeVertexNormals(); const o = new THREE.Mesh(G, m); o.scale.set(w, h, d); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = true; g.add(o); return o;
  };
  bloco(0.5, 0.2, 0.56, 0, -0.17, -0.12, 0.1, tecido); bloco(0.47, 0.74, 0.27, 0, 0.17, 0.27, -0.32, tecido); bloco(0.36, 0.44, 0.17, 0, 0.23, 0.4, -0.32, viva); bloco(0.48, 0.13, 0.42, 0, -0.27, -0.06, 0.1, viva);
  const fita = (a, b, l, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), o = new THREE.Mesh(new THREE.BoxGeometry(l, d.length(), 0.012), m); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(o); };
  for (const l of [-1, 1]) { fita([l * 0.2, -0.12, -0.02], [l * 0.22, 0.2, -0.04], 0.05, tecido); fita([l * 0.22, 0.2, -0.04], TIRANTE(l), 0.035, viva); fita([l * 0.13, 0.52, 0.14], [l * 0.15, 0.02, -0.12], 0.045, tecido); const m = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 6, 14), metal); m.position.set(l * 0.22, 0.2, -0.04); g.add(m); }
  // painel no colo: aparece na visão do piloto
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const painel = new THREE.Group(); painel.position.set(0, 0.06, -0.42); painel.rotation.x = -0.72; g.add(painel);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.2), tecido); base.rotation.x = Math.PI / 2; painel.add(base);
  const vis = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.12), new THREE.MeshBasicMaterial({ map: tx })); vis.position.z = 0.012; painel.add(vis);
  return { g, painel, cv, tx };
}
const PALETAS = [['#f4f1ea', '#e8552f', '#f6f3ec', '#1f6f9f'], ['#ffd447', '#22384f', '#ffcf3a', '#e8552f'], ['#2f8f6b', '#f4f1ea', '#e9f0ea', '#2f8f6b'], ['#c23b57', '#f4f1ea', '#c23b57', '#33304f'], ['#3f7fc4', '#f4f1ea', '#5a98d8', '#f0a02f']];
let _geoLinhas = null;
function montarParapente(paleta, corSelete, u = VELA.u) {
  const g = new THREE.Group(), asa = new THREE.Group(), corpo = new THREE.Group(); g.add(asa, corpo);
  const vela = new THREE.Mesh(geoVela(paleta), materialVela(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 1, u)); vela.castShadow = true; vela.frustumCulled = false;
  vela.customDepthMaterial = materialVela(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), 0, u);
  const linhas = new THREE.LineSegments(_geoLinhas = _geoLinhas || geoLinhas(), materialVela(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.38 }), 0, u)); linhas.frustumCulled = false;
  asa.add(vela, linhas); const selete = montarSelete(corSelete); corpo.add(selete.g); return { g, asa, corpo, vela, linhas, selete };
}

class Planador {
  constructor(cena) {
    Object.assign(this, montarParapente(PALETAS[0], '#e8552f')); cena.add(this.g);
    const gente = new THREE.Group(); gente.position.y = -QUADRIL; this.corpo.add(gente); this.gente = gente;
    this.turma = new Multidao(gente, 1, true); this.eu = this.turma.por({ x: 0, y: 0, z: 0, pose: POSE.parado, fase: 0.3, esc: 1, chapeu: 2, camisa: '#1f6f9f', calca: '#39404b', pele: '#d9a273', cabelo: '#2a1c14', acena: false });
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.v = 12; this.yaw = 0; this.pitch = 0; this.roll = 0; this.taxaYaw = 0; this.pendX = 0; this.pendZ = 0; this.vPX = 0; this.vPZ = 0; this.freio = [0, 0]; this.tremor = 0; this.sobeR = 0;
    this.estado = 'pousado';      // 'pousado' (no chão) · 'decolando' · 'voando' · 'pousando'
    this.infla = 0; this.tEstado = 0; this.termica = null; this.sopro = 0; this.ajuda = 0; this.vy = 0; this.rasante = 0; this.lev = 1; this.decolou = false; this.senta = 1; this.forca = 0; this.fase = 0; this.peso = 1; this.ate = 0; this.tParado = 0; this.passou = false; this.incl = new THREE.Vector3();
    this.aoSaltar = null; this.aoPousar = null; this.primeira = false; this.tPainel = 0;
  }
  get frente() { return new THREE.Vector3(-Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), -Math.cos(this.yaw) * Math.cos(this.pitch)); }
  pousar(x, y, z, yaw) {
    this.pos.set(x, y, z); this.vel.set(0, 0, 0); this.yaw = yaw; this.pitch = this.roll = this.v = this.vy = this.sobeR = this.pendX = this.pendZ = this.vPX = this.vPZ = 0; this.estado = 'pousado'; this.infla = 0; this.termica = null; this.lev = 1; this.decolou = false; this.senta = 1; this.atualizarModelo(0, 0);
  }
  tocarChao(alvo) { if (this.estado !== 'voando') return; this.estado = 'pousando'; this.tEstado = 0; this.alvoChao = alvo; this.passou = false; this.decolou = false; }

  // ---------- na rampa: o comando de correr acelera; a velocidade enche a vela; a vela tira o peso ----------
  subirNaRampa(mundo) {
    this.pousar(RAMPA.x0, mundo.piso(RAMPA.x0, RAMPA.z0) + QUADRIL, RAMPA.z0, RAMPA.yaw); this.estado = 'rampa'; this.tEstado = 0; this.lev = 0; this.senta = 0; this.forca = 0; this.fase = 0; this.peso = 1; this.ate = RAMPA.comp; this.tParado = 0; this.passou = false; this.freio = [0, 0]; this.atualizarModelo(0, 0, mundo);
  }
  correr(dt, e, t, mundo) {
    const R = naRampa(this.pos.x, this.pos.z), quer = e.sopro || e.y > 0.4 || !!e.piloto, puxao = Math.sin(Math.PI * lim(this.infla, 0, 1)); this.ate = R.a;
    if (quer) this.v += 2.5 * (1 - this.v / 9.8) * (1 - 0.5 * puxao) * dt; else this.v -= this.v * 1.1 * dt;
    if (!quer && R.a < 30) this.v = Math.min(this.v, Math.sqrt(Math.max(0, 5 * (R.a - 7))));   // soltou perto da borda: para antes dela
    this.infla += lim((quer || this.v > 4 ? suave(1.2, 5.6, this.v) : 0) - this.infla, -0.5, 1) * dt * 0.8;
    const L = this.infla * (this.v / 8.3) ** 2; this.peso = 1 - suave(0.35, 1, L); this.tParado = !quer && this.v < 0.3 && R.a < RAMPA.comp - 4 ? this.tParado + dt : 0;
    const alvo = RAMPA.yaw - lim(e.x, -1, 1) * 0.3 + lim(R.b * 0.05, -0.35, 0.35); this.yaw += angDif(this.yaw, alvo) * Math.min(1, dt * 1.4);
    this.pos.x -= Math.sin(this.yaw) * this.v * dt; this.pos.z -= Math.cos(this.yaw) * this.v * dt; const y0 = this.pos.y; this.pos.y = mundo.piso(this.pos.x, this.pos.z) + QUADRIL;
    this.forca = lim(this.v / 7, 0, 1) * (0.55 + 0.45 * this.peso); this.fase += dt * (2.2 + this.v * 1.05) * suave(0, 0.8, this.v); this.vel.set(-Math.sin(this.yaw) * this.v, dt ? (this.pos.y - y0) / dt : 0, -Math.cos(this.yaw) * this.v);
    if (L >= 0.97 || R.a < 4) {   // os pés soltam a grama
      this.estado = 'voando'; this.tEstado = 0; this.decolou = true; this.lev = 0; this.infla = Math.max(this.infla, 0.9); this.pitch = -0.05; this.vy = this.vel.y + 0.2; if (this.aoSaltar) this.aoSaltar();
    }
    this.atualizarModelo(dt, t, mundo);
  }

  // e: { x: curva (-1 esq · 1 dir), y: arfagem (1 = acelera · -1 = freia e sobe), sopro: bool, piloto: {yaw, pitch} ou null }
  atualizar(dt, e, t, mundo) {
    this.tEstado += dt;
    if (this.estado === 'pousado') { this.infla = Math.max(0, this.infla - dt * 0.42); this.senta = 0; this.forca = 0; this.atualizarModelo(dt, t, mundo); return; }
    if (this.estado === 'rampa') { this.correr(dt, e, t, mundo); return; }
    if (this.estado === 'pousando') {   // plana até o ponto escolhido, freia a um palmo do chão e dá uns passos
      const ch = mundo.piso(this.pos.x, this.pos.z) + QUADRIL, h = this.pos.y - ch, A = this.alvoChao, dx = A.x - this.pos.x, dz = A.z - this.pos.z, d = Math.hypot(dx, dz), f0 = this.yaw; this.folgaChao = h;
      this.v += ((h > 14 ? 9.4 : h > 2.5 ? 7.4 : h > 0.06 ? 5 : 0) - this.v) * dt * (h > 0.06 ? 0.9 : 1.5);
      if (h > 1.2 && d > 8 && !this.passou) { this.yaw += lim(angDif(this.yaw, Math.atan2(-dx, -dz)) * 1.1, -0.55, 0.55) * dt; if (dx * -Math.sin(this.yaw) + dz * -Math.cos(this.yaw) < 0) this.passou = true; }
      this.roll += (lim(dt ? (this.yaw - f0) / dt : 0, -0.6, 0.6) - this.roll) * Math.min(1, dt * 2); this.pitch += (-0.04 - this.pitch) * Math.min(1, dt * 2); this.pendX *= Math.exp(-dt * 1.5); this.pendZ *= Math.exp(-dt * 1.5);
      const desce = h > 3 ? this.passou ? lim(h * 0.5, 1.6, 5) : lim(h / Math.max((d - 18) / this.v, 1), 0.6, 5) : 0.3 + h * 0.42; const fx = -Math.sin(this.yaw) * 3, fz = -Math.cos(this.yaw) * 3, cai = Math.min(0, (mundo.piso(this.pos.x + fx, this.pos.z + fz) + QUADRIL - ch) / 3 * this.v) * (1 - suave(4, 12, h)); const sobe = !this.passou && d > 34 && h < 7 ? Math.max(0, (mundo.piso(this.pos.x + fx * 3, this.pos.z + fz * 3) + QUADRIL - ch) / 9 * this.v) + (7 - h) * 0.8 : 0;   // morrinho no caminho: acompanha por cima, sem encostar
      this.vy += ((sobe || cai - desce) - this.vy) * Math.min(1, dt * 1.8);
      this.vel.set(-Math.sin(this.yaw) * this.v, this.vy, -Math.cos(this.yaw) * this.v); this.pos.addScaledVector(this.vel, dt); const c2 = mundo.piso(this.pos.x, this.pos.z) + QUADRIL; if (this.pos.y < c2 + 0.02 || h < 0.06) this.pos.y = c2; this.sobeR = this.vy;
      if (h < 1) this.senta = Math.max(0, this.senta - dt * 1.6); else if (h < 5) this.senta = Math.max(0.15, this.senta - dt * 0.6); this.forca = h < 0.15 ? lim(this.v / 7, 0, 1) : 0.1; this.fase += this.v * dt * 1.55;
      if (h < 0.1) this.infla = Math.max(0.55, this.infla - dt * 0.12);
      if (h < 0.06 && this.v < 0.5) { this.estado = 'pousado'; this.v = 0; this.sobeR = this.roll = this.pitch = 0; this.vel.set(0, 0, 0); if (this.aoPousar) this.aoPousar(); }
      this.atualizarModelo(dt, t, mundo); return;
    }
    const lev = this.decolou ? suave(1.5, 9, this.tEstado) : 1; this.lev = lev; if (lev === 1) this.decolou = false;   // acabou de sair do chão: tudo entra aos poucos
    if (this.senta < 1) { this.senta = suave(1.6, 4.2, this.tEstado); this.forca *= Math.exp(-dt * 0.9); this.fase += dt * 9 * this.forca; }
    this.infla += (1 - this.infla) * Math.min(1, dt * 1.5);
    // --- comando: curva e arfagem (ou o piloto do vento, ou a espiral da térmica) ---
    let rollAlvo = -e.x * 0.74, pitchAlvo = -0.05 - e.y * 0.42;
    const T = this.termica, emTermica = T && !e.x && !e.y && !e.piloto;
    if (e.piloto) {
      const dy = angDif(this.yaw, e.piloto.yaw); rollAlvo = lim(dy * 1.5, -0.8, 0.8);
      pitchAlvo = lim(e.piloto.pitch, -0.7, 0.35);
    } else if (emTermica) {
      // circula em volta do centro da coluna, num raio confortável (giro para a direita)
      const dx = this.pos.x - T.x, dz = this.pos.z - T.z, d = Math.hypot(dx, dz) || 1, R0 = T.r * 0.5, rx = dx / d, rz = dz / d;
      const corr = lim((d - R0) / R0, -1, 1) * 0.7, Dx = -rz - corr * rx, Dz = rx - corr * rz;
      rollAlvo = lim(angDif(this.yaw, Math.atan2(-Dx, -Dz)) * 1.5 - (this.v / R0) / 0.95, -0.85, 0.85);
      pitchAlvo = 0.02;
    }
    if (e.sopro) pitchAlvo += 0.1;
    if (this.v < 10) pitchAlvo = Math.min(pitchAlvo, -0.12);          // devagar demais: a vela avança e pega ar de novo
    rollAlvo *= mix(0.25, 1, lev); pitchAlvo = mix(-0.06, pitchAlvo, lev);
    const roll0 = this.roll, v0 = this.v;
    this.roll += (rollAlvo - this.roll) * Math.min(1, dt * 2.1);
    this.pitch += (pitchAlvo - this.pitch) * Math.min(1, dt * 1.6);
    this.taxaYaw = this.roll * 0.95;
    this.yaw += this.taxaYaw * dt;
    // --- energia: acelerar desce, frear segura ---
    this.v += (-7.5 * Math.sin(this.pitch) - 0.2 * (this.v - 13)) * dt;
    if (e.sopro) this.v -= 0.4 * dt;
    if (T) this.v += (12.5 - this.v) * dt * 0.6;
    this.v = lim(this.v, mix(Math.min(this.v, 8.5), 8.5, lev), 27); if (this.v < 8.6) this.v += dt * 0.5;
    // --- sustentação: térmicas, encostas, sopro; afunda devagar ---
    let sobe = -1.1 + 1.5 * (1 - lev);
    if (T) sobe += T.forca * 0.8;
    sobe += mundo.encosta(this.pos);
    if (e.sopro) { sobe += 4.6 * lev; this.sopro = Math.min(1, this.sopro + dt * 3); } else this.sopro = Math.max(0, this.sopro - dt * 2);
    if (this.pos.y > 1050) sobe -= (this.pos.y - 1050) * 0.1;
    // --- chão macio: o vento de baixo nunca deixa encostar (menos em cima do campo de pouso) ---
    const f = this.frente, chaoAqui = mundo.piso(this.pos.x, this.pos.z, this.pos.y), livre = mundo.pouso ? mundo.pouso(this.pos) : 0;
    const adiante = Math.max(mundo.piso(this.pos.x + f.x * this.v * 1.4, this.pos.z + f.z * this.v * 1.4, this.pos.y + Math.min(this.vel.y, 0) * 1.4), mundo.piso(this.pos.x + f.x * this.v * 2.9, this.pos.z + f.z * this.v * 2.9, this.pos.y + Math.min(this.vel.y, 0) * 2.9));
    const folga = this.pos.y - chaoAqui, folgaAdiante = this.pos.y - adiante;
    this.ajuda = 0;
    if (folgaAdiante < 14) { const k = (14 - folgaAdiante) / 14 * (1 - livre) * lev; sobe += k * k * 16; this.pitch += (0.25 - this.pitch) * Math.min(1, dt * 2.5 * k); this.ajuda = k; }
    if (folga < 8) { sobe += (8 - folga) * 2.2 * (1 - livre) * lev; this.ajuda = Math.max(this.ajuda, (8 - folga) / 8); }
    this.rasante = 1 - suave(4, 30, folga); this.folga = folga;
    // --- ar vivo: pequenas pancadas, mais fortes na térmica e no morro ---
    const vivo = 0.35 + (T ? 1 : 0) + 0.7 * this.rasante; this.tremor += (vivo - this.tremor) * dt; const pan = perlin(t * 0.9, this.pos.x * 0.01) * this.tremor;
    sobe = Math.min(sobe, 22); this.vy += (sobe + pan * 0.9 - this.vy) * Math.min(1, dt * 2.6);
    this.vel.set(f.x * this.v, f.y * this.v + this.vy, f.z * this.v);
    this.pos.addScaledVector(this.vel, dt); this.sobeR += (this.vel.y - this.sobeR) * Math.min(1, dt * 2);
    const minimo = mundo.piso(this.pos.x, this.pos.z, this.pos.y) + mix(QUADRIL, 2.6, lev);
    if (this.pos.y < minimo) { this.pos.y = minimo; if (this.vel.y < 0) this.vy = Math.max(this.vy, 0); }
    // --- borda do mundo: o vento traz de volta, sem parede ---
    const B = mundo.borda(this.pos); this.voltando = B.f > 0;
    if (this.voltando) this.yaw += angDif(this.yaw, Math.atan2(-(B.x - this.pos.x), -(B.z - this.pos.z))) * dt * 0.9 * B.f;
    // --- paredão: o ar batido na pedra desvia o voo ao longo dela, sem choque ---
    const T1 = this.v * 2.2, F = mundo.folga(this.pos.x, this.pos.y, this.pos.z), F2 = mundo.folga(this.pos.x + f.x * T1, this.pos.y + this.vel.y * 2.2, this.pos.z + f.z * T1), quao = 1 - suave(6, 34, Math.min(F.d, F2.d));
    if (quao > 0 && lev > 0.3) { const s = F2.d < F.d ? F2.s : F.s, norte = B.f > 0.15 && Math.abs(B.z - this.pos.z) > 1 ? B.z < this.pos.z : f.z <= 0, reto = norte ? 0 : Math.PI, alvo = reto + (norte ? 1 : -1) * s * 0.35 * quao; if (Math.sign(f.x) === s || F.d < 14) this.yaw += angDif(this.yaw, alvo) * Math.min(1, dt * 2.4 * quao); if (F.d < 16) this.pos.x -= s * (16 - F.d) * Math.min(1, dt * 4.5); if (F.d < 5) this.pos.x -= s * (5 - F.d); }
    // --- pêndulo: o corpo atrasa quando a vela gira ou muda de velocidade, e balança até parar ---
    if (dt > 0) {
      const aR = (this.roll - roll0) / dt, aV = (this.v - v0) / dt;
      this.vPZ += (-aR * 1.1 + pan * 0.5 - this.pendZ * 7 - this.vPZ * 1.5) * dt; this.vPX += (-aV * 0.16 + pan * 0.5 + (e.sopro ? 0.5 : 0) - this.pendX * 6.5 - this.vPX * 1.4) * dt;
      this.pendZ = lim(this.pendZ + this.vPZ * dt, -0.4, 0.4); this.pendX = lim(this.pendX + this.vPX * dt, -0.4, 0.4);
    }
    const br = Math.max(0, -e.y) * 0.6 + (e.sopro ? 0.35 : 0), puxa = lim(rollAlvo - this.roll * 0.4, -0.7, 0.7); this.freio[0] += (br + Math.max(0, puxa) - this.freio[0]) * Math.min(1, dt * 4); this.freio[1] += (br + Math.max(0, -puxa) - this.freio[1]) * Math.min(1, dt * 4);
    this.atualizarModelo(dt, t);
  }

  atualizarModelo(dt, t, mundo) {
    const g = this.g, voando = this.estado === 'voando', pousando = this.estado === 'pousando', ar = voando ? this.lev : pousando ? suave(0.3, 4, this.folgaChao) : 0; g.position.copy(this.pos);
    g.rotation.order = 'YXZ'; g.rotation.set(this.pitch * 0.38 * ar, this.yaw, this.roll * 0.92 * ar);
    this.asa.rotation.set(-this.pendX * 0.55 * ar, 0, -this.pendZ * 0.5 * ar); this.corpo.rotation.set((this.pendX - this.pitch * 0.15) * ar, 0, this.pendZ * ar);
    if (pousando) { const q = this.folgaChao < 3.5 ? 1 : 0.15; this.freio[0] += (q - this.freio[0]) * dt * 1.8; this.freio[1] = this.freio[0]; } else if (this.estado === 'pousado') { this.freio[0] *= Math.exp(-dt * 2); this.freio[1] = this.freio[0]; }
    if (mundo && this.infla < 1) { const cx = this.pos.x + Math.sin(this.yaw) * 7.5, cz = this.pos.z + Math.cos(this.yaw) * 7.5; const c = Math.cos(this.yaw), s = Math.sin(this.yaw), h0 = mundo.piso(this.pos.x, this.pos.z), hm = mundo.piso(cx, cz), hd = mundo.piso(cx + c * 4.6, cz - s * 4.6), he = mundo.piso(cx - c * 4.6, cz + s * 4.6), l = v => lim(v, -0.5, 0.5);
      this.incl.set(l((hm - h0) / 7.5), l((hd - he) / 9.2), l(((hd + he) / 2 - hm) / 21)); }   // o pano deitado acompanha o chão, para trás e para os lados
    VELA.u.uInfla.value = this.infla; VELA.u.uIncl.value.copy(this.incl); VELA.u.uFreio.value.set(this.freio[0], this.freio[1]); VELA.u.uMexe.value = 0.35 + this.tremor * 0.5 + (this.estado === 'rampa' ? 2.4 * Math.sin(Math.PI * this.infla) + 0.4 : 0);
    const E = this.eu, sentado = this.senta >= 1; E.pose = sentado ? POSE.piloto : this.estado === 'pousado' && this.infla < 0.15 ? POSE.parado : POSE.decolar; E.fase = E.pose === POSE.decolar ? this.senta : 0.3;
    E.oi = sentado ? lim(this.freio[1] - this.freio[0], -1, 1) : E.pose === POSE.decolar ? Math.floor(lim(this.forca, 0, 1) * 20) * 10 + this.fase % TAU + 0.001 : 0; E.chapeu = this.primeira ? 9 : 2; this.turma.atualizar(dt, g.position, null, 1e9);
    this.selete.g.rotation.x = 0.5 * (1 - this.senta); this.selete.painel.visible = this.senta > 0.9;
    if ((this.tPainel -= dt) < 0 && this.primeira) { this.tPainel = 0.25; this.desenharPainel(); }
    g.updateMatrixWorld();
  }
  desenharPainel() {
    const { cv, tx } = this.selete, c = cv.getContext('2d'); c.fillStyle = '#c9d3c0'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#1c241c'; c.textBaseline = 'top';
    c.font = 'bold 20px sans-serif'; c.fillText('ALT', 12, 10); c.fillText('SUBIDA', 12, 84); c.fillText('KM/H', 164, 84); c.font = 'bold 48px sans-serif'; c.fillText(altitude(this.pos.y) + ' m', 12, 32); c.font = 'bold 44px sans-serif'; c.fillText((this.sobeR >= 0 ? '+' : '−') + Math.abs(this.sobeR).toFixed(1).replace('.', ','), 12, 106); c.fillText(Math.round(this.v * 3.6), 164, 106); tx.needsUpdate = true;
  }
}
const altitude = y => Math.round(y + 780);
