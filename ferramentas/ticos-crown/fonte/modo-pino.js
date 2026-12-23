'use strict';
// Modo 7: Puxe o Pino. O castelo visto em corte: pinos dourados seguram ouro, lava, água e monstros. Toque num pino para
// puxar: o que estava preso cai (regras no nucleo-pino.js). Leve o ouro até o Rei Minhoca, sem deixar lava ou monstro chegar
// nele. Lava + água vira obsidiana. Parado por 10 s, um pino começa a brilhar (dica calculada pelo próprio motor).
const Pino = (() => {
  const P = PinoNucleo, { VAZIO, PAREDE, OURO, LAVA, AGUA, MONSTRO, OBS, BARRIL } = P;
  const cena = new THREE.Scene(); cena.environment = ENV;
  const cam = new THREE.PerspectiveCamera(38, 1, .1, 300);
  const luz = criarLuz(cena, 11, 40), clima = criarClima(cena, [26, 24, 5], 110);
  const fx = new Particulas(cena, 1200, TEX_PONTO), fxC = new Particulas(cena, 600, TEX_CACO, false), fxB = new Particulas(cena, 300, TEX_BRILHO);
  const STEP = .075; // segundos por passo da simulação
  const MV = (c, o = {}) => MF(c, 'pedra', { esc: .5, ...o });
  const G = new THREE.Group(); cena.add(G);

  // fundo: a paisagem do lugar atrás e o castelo em corte na frente (parede de tijolos, torres, ameias e bandeiras)
  const cvPais = document.createElement('canvas'); cvPais.width = 768; cvPais.height = 1024; const texPais = new THREE.CanvasTexture(cvPais); texPais.colorSpace = THREE.SRGBColorSpace;
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texPais, toneMapped: false })); fundo.position.z = -5; cena.add(fundo);
  const texTij = texCanvas(512, 512, () => {}); texTij.wrapS = texTij.wrapT = THREE.RepeatWrapping;
  const MAT_PAREDE = MF(0x83786c, 'pedra', { esc: .3, forca: .95, relevo: .12 }), norTij = Foto.tex('pedra-nor'), MAT_TIJ = new THREE.MeshStandardMaterial({ map: texTij, normalMap: norTij, roughness: .95 }), fogoT = matFogo();
  function aplicarTema(nv, sem) {
    const T = cenario(nv.tema, nv.hora); luz.pintar(T); luz.sol.intensity = T.sol * .9; clima.pintar(T); pintarPaisagem(cvPais, T, { hz: .56, sem, castelo: false }, () => { texPais.needsUpdate = true; });
    calcar(texTij.image.getContext('2d'), 0, 0, 512, 512, 128, hexMix(T.muro, 0x0e0a0a, .55), 'pedra'); texTij.needsUpdate = true; MAT_PAREDE.color.setHex(hexMix(T.muro, 0xffffff, .16)); fogoT.uniforms.uK.value = T.fogo ? 1 : 0; fogoT.uniforms.uC.value.setHex(T.tocha); return T;
  }
  function castelo(T, W, H) {
    const dentro = new THREE.Mesh(new THREE.PlaneGeometry(W, H), MAT_TIJ); dentro.position.set(0, H / 2, -.6); texTij.repeat.set(W / 5, H / 5); norTij.repeat.copy(texTij.repeat); dentro.receiveShadow = true; G.add(dentro);
    const m = [], mt = matPedra(T.muro), te = MF(T.telha, 'madeira', { esc: .4 }); for (let x = -W / 2 + .5; x < W / 2; x += 1.6) m.push([x, H + .3, 0, 1, 0]); espalhar(G, new THREE.BoxGeometry(.8, .6, .9), mt, m);
    for (const s of [-1, 1]) { const t = new THREE.Group(), c = new THREE.Mesh(Gx.cil(.95, 1.05, H + 2.2, 18), mt); c.position.y = (H + 2.2) / 2 - .4; const a = new THREE.Mesh(Gx.cil(1.2, 1.05, .5, 18), mt); a.position.y = H + 1.8; const k = new THREE.Mesh(Gx.cone(1.35, 2.3, 18), te); k.position.y = H + 3.2; const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .7), Criaturas.PANO); b.position.set(.5, H + 4.7, 0); const h = new THREE.Mesh(Gx.cil(.04, .04, 1, 5), MAT.ouro); h.position.y = H + 4.6; t.add(c, a, k, b, h); for (const y of [.35, .7]) { const j = new THREE.Mesh(new THREE.BoxGeometry(.32, .75, .1), JANELA); j.position.set(0, H * y, 1.02); t.add(j); } t.position.set(s * (W / 2 + .75), 0, -1); sombrear(t); G.add(t); st.band.push(b); }
    // chão em corte: grama em cima, terra em camadas com pedras, ossinhos e joias enterradas
    const tt = texCanvas(1024, 512, (g, w, h) => { const te = hexMix(T.chao, 0x5a4432, .65); Foto.pintar(g, 'chao', 0, 0, w, h, 512, te); Foto.pintar(g, 'pedra', 0, 210, w, h, 512, hexMix(T.muro, 0x0c0808, .3)); const jt = g.createLinearGradient(0, 150, 0, 260); jt.addColorStop(0, cssH(hexMix(te, 0, .25))); jt.addColorStop(1, cssH(hexMix(te, 0, .25)) + '00'); g.fillStyle = jt; g.fillRect(0, 150, w, 110);
      for (let i = 0; i < 9; i++) { const x = 60 + i * 110 + Math.random() * 40, y = 95 + Math.random() * 90; g.save(); g.translate(x, y); g.rotate(Math.random() * 6); g.fillStyle = 'rgba(168,154,128,.8)'; if (i % 3) { g.fillRect(-20, -3, 40, 6); for (const a of [-20, 20]) for (const b of [-4, 4]) { g.beginPath(); g.arc(a, b, 5, 0, 7); g.fill(); } } else { g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); g.fillRect(-9, 8, 18, 13); g.fillStyle = '#140c0a'; for (const a of [-6, 6]) { g.beginPath(); g.arc(a, 1, 4.4, 0, 7); g.fill(); } } g.restore(); }
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(6,3,4,.2)'); gr.addColorStop(1, 'rgba(6,3,4,.95)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = cssH(hexMix(T.chao, 0xffffff, .06)); g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 5) g.lineTo(x, 13 + Math.abs(Math.sin(x * 1.7)) * 12 + Math.sin(x * .05) * 4); g.lineTo(w, 0); g.fill(); });
    tt.wrapS = THREE.RepeatWrapping; tt.repeat.x = 3; const ch = new THREE.Mesh(new THREE.PlaneGeometry(72, 12), new THREE.MeshBasicMaterial({ map: tt, toneMapped: false })); ch.position.set(0, -6, .55); ch.userData.proprio = true; const fd = new THREE.Mesh(new THREE.PlaneGeometry(72, 30), new THREE.MeshBasicMaterial({ color: 0x060304 })); fd.position.set(0, -26.9, .54); G.add(ch, fd);
    const cc = new THREE.Mesh(new THREE.BoxGeometry(72, .3, 6), MF(T.chao, 'chao', { esc: .25 })); cc.position.set(0, -.16, -2.5); cc.receiveShadow = true; G.add(cc);
    const l = [], fl = [[], []]; for (let i = 0; i < 9; i++) l.push([(i % 2 ? 1 : -1) * (W / 2 + 2.4 + (i >> 1) * 1.5), 0, -2 - (i % 3) * .5, 1 + (i % 3) * .3, i]); espalhar(G, geoArvore(T), matArv(T), l); for (let i = 0; i < 40; i++) fl[i % 2].push([(i / 39 - .5) * (W + 14), 0, .2 + (i % 3) * .15, 1.3, i]); fl.forEach((q, i) => espalhar(G, geoMiudo(T, i + 1), MAT_VERT, q, false));
  }
  const MAT_OBS = MF(0x1c181c, 'pedra', { esc: .5, metalness: .4, roughness: .2, envMap: ENV_SOMBRIO, envMapIntensity: 1.8 });
  const MAT_OURO = MAT.ouro.clone(), MAT_BAR = fotografar(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .7 }), 'madeira', .8, .8, .03);
  // lava e água: a textura corre pelo mundo, então as bolas juntas viram um líquido só
  const uLiq = { value: 0 }, liquido = (m, glsl) => { m.onBeforeCompile = s => { s.uniforms.uL = uLiq; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(instanceMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uL;' + RUIDO_GLSL).replace('#include <emissivemap_fragment>', 'vec2 q=vW.xy*1.5;float n=fb(q+vec2(0.,uL*.35)+fb(q*1.6-uL*.12)*1.5);' + glsl); }; m.customProgramCacheKey = () => glsl; return m; };
  const MAT_LAVA = liquido(new THREE.MeshStandardMaterial({ color: 0x1c0a06, roughness: .5 }), 'float cr=smoothstep(.36,.62,n);totalEmissiveRadiance=mix(vec3(1.05,.2,.015),vec3(.07,.008,.002),cr)+vec3(.9,.5,.08)*smoothstep(.34,.2,n);');
  const MAT_AGUA = liquido(new THREE.MeshPhysicalMaterial({ color: 0x1c6070, roughness: .06, transparent: true, opacity: .84, clearcoat: 1, envMap: ENV_SOMBRIO, envMapIntensity: 1.4 }), 'totalEmissiveRadiance=mix(vec3(.02,.12,.17),vec3(.3,.62,.7),smoothstep(.55,.75,n));');
  const MAT_MON = Criaturas.pele(), MAT_OLHO = MAT_BRASA, MAT_PUPILA = new THREE.MeshBasicMaterial({ color: 0x140404 });

  const st = { ativo: false, e: null, W: 0, H: 0, im: {}, pinos: [], rei: null, cx: 0, tAcc: 0, t: 0, ocioso: 0, dicaId: null, dicaVista: false, fim: false, fala: 0, quieto: 0, alerta: 0, perdeuT: 0, pulo: 0, nv: null, tochas: [], pilha: null, nPilha: 0, tremor: 0, camD: 10, tm: null, comboT: 0, comboN: 0, band: [] };
  const dummy = new THREE.Object3D(), rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const celXY = (i) => { const x = i % st.W, y = (i / st.W) | 0; return [x + .5 - st.W / 2, st.H - y - .5]; };

  function malha(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; G.add(m); return m; }
  function limpar() { soltar(G); st.band = []; st.pinos = []; st.im = {}; st.rei = null; st.e = null; st.tochas = []; st.pilha = null; }

  function criarRei() {
    return Criaturas.reizinho();
  }

  function criarPino(p) {
    const g = new THREE.Group(), n = p.horiz ? p.x1 - p.x0 + 1 : p.y1 - p.y0 + 1, mat = MAT_OURO.clone();
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, n - .1, 14), mat); const aneis = new THREE.Group();
    const cabeca = new THREE.Mesh(new THREE.TorusGeometry(.34, .09, 10, 20), mat); const ponta = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), mat);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false }));
    let cxm, cym, dir;
    if (p.horiz) {
      const [xa, y] = celXY(p.y0 * st.W + p.x0), [xb] = celXY(p.y0 * st.W + p.x1); cxm = (xa + xb) / 2; cym = y; dir = p.x0 < st.W - 1 - p.x1 ? -1 : 1;
      haste.rotation.z = Math.PI / 2; cabeca.position.set(dir * (n / 2 + .35), 0, 0); ponta.position.set(-dir * (n / 2 - .05), 0, 0); hit.scale.set(n + 1.4, 1.5, 1.5);
    } else {
      const [x, ya] = celXY(p.y0 * st.W + p.x0), [, yb] = celXY(p.y1 * st.W + p.x0); cxm = x; cym = (ya + yb) / 2; dir = p.y0 < st.H - 1 - p.y1 ? 1 : -1;
      cabeca.rotation.y = Math.PI / 2; cabeca.position.set(0, dir * (n / 2 + .35), 0); ponta.position.set(0, -dir * (n / 2 - .05), 0); hit.scale.set(1.5, n + 1.4, 1.5);
    }
    g.add(haste, cabeca, ponta, hit); g.position.set(cxm, cym, .62); G.add(g); hit.userData.pino = p.id;
    return { id: p.id, g, mat, hit, n, dir, horiz: p.horiz, vivo: true, x: cxm, y: cym };
  }

  function carregar(nv) {
    limpar(); st.ativo = true; st.fim = false; st.t = 0; st.tAcc = 0; st.ocioso = 0; st.dicaId = null; st.dicaVista = false; st.quieto = 0; st.alerta = 0; st.perdeuT = 0; st.pulo = 0; st.nv = nv;
    const e = P.criar(nv.mapa, nv.meta); e.ev = []; st.e = e; st.W = e.W; st.H = e.H; st.tm = aplicarTema(nv, e.W * 7 + T.nivel); castelo(st.tm, e.W, e.H); st.tremor = 0; st.nPilha = 0; st.comboT = 0; st.comboN = 0;
    const n = e.W * e.H, cel = new THREE.BoxGeometry(1, 1, .9);
    st.im.parede = malha(cel, MAT_PAREDE, n); st.im.obs = malha(cel, MAT_OBS, n);
    st.im.ouro = malha(new THREE.CylinderGeometry(.44, .44, .2, 18).rotateX(Math.PI / 2 - .35), MAT_OURO, n); st.im.barril = malha(juntaGeo([[Gx.cil(.36, .36, .86, 12), 0x7c4a2c, [0, 0, 0]], [Gx.cil(.42, .42, .4, 12), 0x8a5432, [0, 0, 0]], [Gx.cil(.41, .41, .08, 12), 0x3a3433, [0, .3, 0]], [Gx.cil(.41, .41, .08, 12), 0x3a3433, [0, -.3, 0]], [Gx.cil(.13, .13, .02, 12), 0xd8641c, [0, 0, .42], [1.57, 0, 0]], [Gx.cil(.03, .03, .2, 5), 0xffb060, [0, .5, 0]]], false), MAT_BAR, n); st.im.lava = malha(new THREE.SphereGeometry(.62, 10, 8), MAT_LAVA, n); st.im.agua = malha(new THREE.SphereGeometry(.62, 10, 8), MAT_AGUA, n);
    st.im.mon = malha(Criaturas.geoDiabrete(), MAT_MON, n); st.im.olho = malha(new THREE.SphereGeometry(.085, 8, 6).scale(1.2, .75, .6), MAT_OLHO, n * 2); st.im.pup = malha(new THREE.SphereGeometry(.035, 6, 5).scale(.6, 1.5, 1), MAT_PUPILA, n * 2);
    for (const id in e.pinos) st.pinos.push(criarPino(e.pinos[id]));
    st.rei = criarRei(); const [rx] = celXY(e.rei[0]), ry = celXY(Math.max(...e.rei))[1]; st.rei.position.set(rx, ry - .5, .1); st.rei.scale.setScalar(1.15); G.add(st.rei); st.reiY = ry - .5;
    // tochas nas paredes e pilha de ouro do Rei (cresce a cada moeda juntada)
    for (const [fx0, fy0] of [[2.5, st.H - .5], [st.W - 2.5, st.H - .5], [.5, st.H * .55], [st.W - .5, st.H * .55]]) {
      const tx = fx0 - st.W / 2, h = new THREE.Mesh(new THREE.CylinderGeometry(.07, .12, .5, 8), MV(0x4a3020)); h.position.set(tx, fy0 - .2, .55);
      const ch = new THREE.Mesh(GEO_FOGO, fogoT); ch.position.set(tx, fy0, .62); ch.renderOrder = 8; G.add(h, ch); st.tochas.push({ x: tx, y: fy0 + .15, m: ch });
    }
    st.pilha = malha(new THREE.CylinderGeometry(.3, .3, .14, 14).rotateX(.5), MAT_OURO, 60); for (const k in st.im) if (k !== 'agua' && k !== 'lava') st.im[k].castShadow = st.im[k].receiveShadow = true; sombrear(st.rei); for (const q of st.pinos) sombrear(q.g);
    T.jogadas = T.jogadasIni = st.pinos.length; T.pontos = 0; T.modo = 'pno'; T.ocupado = false; T.metas = [{ t: 'ouro', n: e.meta, falta: e.meta }];
    pintar();
  }
  function sair() { st.ativo = false; limpar(); }

  function pintar() {
    const { e, W, H, im } = st, cont = { parede: 0, obs: 0, ouro: 0, lava: 0, agua: 0, mon: 0, olho: 0, pup: 0, barril: 0 };
    const poe = (m, k, x, y, z, esc = 1, rot = 0) => { dummy.position.set(x, y, z); dummy.rotation.set(0, 0, rot); dummy.scale.setScalar(esc); dummy.updateMatrix(); m.setMatrixAt(cont[k]++, dummy.matrix); };
    for (let i = 0; i < W * H; i++) {
      const t = e.g[i]; if (!t || t === P.PINO || t === P.REI) continue; const [x, y] = celXY(i), z = 0;
      if (t === PAREDE) poe(im.parede, 'parede', x, y, z); else if (t === OBS) poe(im.obs, 'obs', x, y, z);
      else if (t === OURO) poe(im.ouro, 'ouro', x, y, .1, 1, i * .7); else if (t === BARRIL) poe(im.barril, 'barril', x, y, .05);
      else if (t === LAVA) poe(im.lava, 'lava', x, y, -.05, 1 + Math.sin(st.t * 4 + i) * .04); else if (t === AGUA) poe(im.agua, 'agua', x, y, -.05, 1 + Math.sin(st.t * 3 + i) * .03);
      else if (t === MONSTRO) { poe(im.mon, 'mon', x, y, 0, 1 + Math.sin(st.t * 5 + i) * .05); for (const s of [-1, 1]) { poe(im.olho, 'olho', x + s * .13, y + .09, .29); poe(im.pup, 'pup', x + s * .13, y + .09, .34); } }
    }
    for (const k in cont) im[k].count = cont[k]; for (const k in cont) im[k].instanceMatrix.needsUpdate = true;
  }

  function perto() { // lava ou monstro a até 4 casas do Rei? (o Rei se assusta)
    const { e, W, H } = st; const [rx, ry] = [e.rei[0] % W, (e.rei[0] / W) | 0];
    for (let y = Math.max(0, ry - 4); y <= Math.min(H - 1, ry + 4); y++) for (let x = Math.max(0, rx - 4); x <= Math.min(W - 1, rx + 4); x++) { const t = e.g[y * W + x]; if (t === LAVA || t === MONSTRO) return true; }
    return false;
  }
  const falar = (txt, t = 1.8, reacao) => { if (st.fala > 0) return; st.fala = 2.4; if (reacao) Rei.reagir(reacao); Jogo.balao(Array.isArray(txt) ? pega(txt) : txt, t); };

  function puxar(id) {
    const e = st.e, pn = st.pinos.find(q => q.id === id && q.vivo); if (!pn || !T.ativo || st.fim) return;
    P.puxar(e, id); pn.vivo = false; T.jogadas = Object.keys(e.pinos).length; HUD.jogadas(); st.ocioso = 0; st.dicaId = null; st.quieto = 0; Som.pino(); fxB.emitir(pn.x, pn.y, 1, { tam: 1.5, vida: .25, cor: [1, .9, .5] }); st.tremor = Math.max(st.tremor, .12); fx.explosao(pn.x, pn.y, 1, 14, { cor: [1, .85, .3], tam: .3, tamF: .04, v0: 1.5, v1: 4, grav: 4, vida0: .3, vida1: .6 });
    const a = pn.dir * (pn.n + 3), x0 = pn.g.position.x, y0 = pn.g.position.y; pn.mat.emissive.setHex(0x8a5a00);
    Anim.add(.4, k => { if (pn.horiz) pn.g.position.x = x0 + a * k; else pn.g.position.y = y0 + a * k; }, Ease.inn).then(() => G.remove(pn.g));
  }
  function aviso() { for (const q of st.pinos) if (q.vivo) { q.g.scale.setScalar(1); q.mat.emissive.setHex(0x8a5a00); } }
  async function acabar(venceu) {
    if (st.fim) return; st.fim = true; const e = st.e;
    if (venceu) {
      const ex = e.puxados - st.nv.otimo; T.jogadas = ex <= 0 ? T.jogadasIni : ex === 1 ? Math.ceil(T.jogadasIni * .2) : 0; // estrelas pelo número de pinos puxados
      st.pulo = 1; Rei.reagir('combo'); Som.uau(); T.metas[0].falta = 0; HUD.meta(T.metas[0]); Jogo.vencer();
    } else {
      st.perdeuT = .01; Som.susto(); Rei.base('panico');
      if (e.causa === 'lava') { fx.explosao(st.rei.position.x, st.rei.position.y + 1, 1, 50, { cor: [1, .5, .1], tam: .6, tamF: .05, v0: 2, v1: 6, grav: -2, vida0: .6, vida1: 1.1 }); falar('Ai, ai, quente!', 2); }
      else if (e.causa === 'bum') falar('O barril explodiu do meu lado!', 2); else if (e.causa === 'monstro') falar('Socorro, um monstro!', 2); else falar(st.e.ouro0 - st.e.queimado < st.e.meta ? 'O ouro queimou!' : 'Acabaram os pinos...', 2);
      await espera(1.1); Jogo.perder();
    }
  }

  return {
    cena, cam, fx: [fx, fxC, fxB, clima], get ativo() { return st.ativo; }, carregar, sair,
    enquadrar() {
      if (!st.W) return; const a = L.tab.w / L.tab.h, tg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); cam.aspect = a;
      const dV = (st.H * 1.1 / (a < 1 ? .66 : .74)) / (2 * tg), dH = (st.W * (L.paisagem ? 1.7 : 1.2)) / (2 * tg * a), d = Math.max(dV, dH);
      { const df = d + 5, hF = 2 * df * tg * 1.7; fundo.scale.set(Math.max(hF * a, hF * .75), hF, 1); fundo.position.y = st.H / 2 + hF * .02; }
      st.camD = d; cam.position.set(0, st.H / 2, d); cam.lookAt(0, st.H / 2, 0); cam.clearViewOffset(); cam.setViewOffset(L.tab.w, L.tab.h, L.paisagem ? -L.tab.w * .09 : 0, L.tab.h * (a < 1 ? .15 : .1), L.tab.w, L.tab.h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
    async entrada() { const f = cam.fov; await Anim.add(.9, k => { cam.fov = lerp(f * 1.5, f, k); cam.updateProjectionMatrix(); }, Ease.out); cam.fov = f; this.enquadrar(); },
    toque(tipo, e) {
      if (!st.ativo || !T.ativo || st.fim || tipo !== 'down') return; Som.init(); aviso();
      ndc.set((e.clientX - L.tab.x) / L.tab.w * 2 - 1, -((e.clientY - L.tab.y) / L.tab.h * 2 - 1)); rc.setFromCamera(ndc, cam);
      const hits = rc.intersectObjects(st.pinos.filter(q => q.vivo).map(q => q.hit), false); if (hits.length) puxar(hits[0].object.userData.pino); else st.ocioso = Math.max(0, st.ocioso - 3);
    },
    tela(id) { const q = st.pinos.find(z => z.id === id); if (!q) return null; const v = new THREE.Vector3(q.x, q.y, .62).project(cam); return [L.tab.x + (v.x + 1) / 2 * L.tab.w, L.tab.y + (1 - v.y) / 2 * L.tab.h]; },
    puxar, recarregar() {},
    estado() { const e = st.e; return { pinos: Object.keys(e.pinos).map(Number), ouro: e.ouro, meta: e.meta, perdeu: e.perdeu, puxados: e.puxados, fim: st.fim, quieto: st.quieto }; },
    melhor() { return P.proximo(st.e); },
    async festa() {
      await espera(.8); let n = 0;
      while (T.jogadas > 0) {
        const q = Math.min(T.jogadas, Math.max(1, Math.ceil(T.jogadasIni / 6))); T.jogadas -= q; HUD.jogadas(); T.pontos += 100 * q; HUD.pontos(); n++;
        const x = rnd(-st.W / 2, st.W / 2), y = rnd(st.H * .4, st.H), c = corRGB(pega(COR_HEX)); Som.estrela(n % 3);
        fx.explosao(x, y, 1.5, 50, { cor: c, tam: .6, tamF: .1, v0: 2, v1: 6, grav: 2, vida0: .8, vida1: 1.4 }); fxB.emitir(x, y, 1.5, { tam: 3, vida: .4, cor: c }); await espera(.25);
      }
      await espera(.4);
    },
    update(dt) {
      if (!st.ativo || !st.e) return; st.t += dt; st.fala -= dt; const e = st.e;
      if (T.ativo && !st.fim && !pausado()) {
        st.tAcc += dt; let n = 0;
        while (st.tAcc >= STEP && n++ < 4) {
          st.tAcc -= STEP; const antes = e.ouro, mexeu = P.passo(e); st.quieto = mexeu ? 0 : st.quieto + 1;
          if (e.ouro > antes) { const f = e.ouro - antes; T.pontos += 50 * f; HUD.pontos(); const m = T.metas[0]; m.falta = Math.max(0, e.meta - e.ouro); HUD.meta(m); Som.moeda(); st.pulo = .5; const [rx, ry] = [st.rei.position.x, st.rei.position.y + 1]; fxB.emitir(rx, ry, 1, { tam: 1.4, vida: .3, cor: [1, .9, .4] }); fx.explosao(rx, ry, 1, 8, { cor: [1, .85, .3], tam: .3, tamF: .05, v0: 1, v1: 3, grav: 3, vida0: .3, vida1: .5 }); if (f >= 3) falar(['Chuva de ouro!', 'Que riqueza!'], 1.6, 'feliz'); st.ocioso = 0; }
          if (e.ev.length) for (const [k, i] of e.ev.splice(0)) {
            const [ex, ey] = celXY(i);
            if (k === 'obs') { Som.pino(); st.tremor = Math.max(st.tremor, .2); fxC.explosao(ex, ey, 1, 14, { cor: [.5, .45, .6], tam: .5, tamF: .1, v0: 1, v1: 3, grav: -.5, vida0: .5, vida1: 1, sobe: 1.5 }); fx.explosao(ex, ey, 1, 10, { cor: [1, .6, .2], tam: .4, tamF: .05, v0: 1, v1: 4, grav: 3, vida0: .3, vida1: .6 }); falar(['Pedra nova!', 'Lava esfriou!'], 1.4); }
            else if (k === 'mata') { Som.susto(); st.tremor = Math.max(st.tremor, .25); fx.explosao(ex, ey, 1, 22, { cor: [.5, 1, .3], tam: .5, tamF: .05, v0: 1.5, v1: 5, grav: 3, vida0: .4, vida1: .8 }); falar(['Tchau, monstro!', 'Foi-se o monstro!'], 1.4, 'feliz'); }
            else if (k === 'bum') { Som.explosao(true); st.tremor = .6; fx.explosao(ex, ey, 1, 46, { cor: [1, .6, .15], tam: 1, tamF: .05, v0: 3, v1: 9, grav: 2, vida0: .3, vida1: .8 }); fxB.emitir(ex, ey, 1.2, { tam: 6, vida: .35, cor: [1, .9, .6] }); fxC.explosao(ex, ey, 1, 26, { cor: [.55, .45, .5], tam: .35, tamF: .05, v0: 3, v1: 8, grav: 9, vida0: .5, vida1: 1 }); falar(['KABUM!', 'Que estouro!'], 1.4, 'susto'); }
            else if (k === 'queima') { fxC.explosao(ex, ey, 1, 8, { cor: [.3, .25, .25], tam: .4, tamF: .1, v0: .5, v1: 2, grav: -1, vida0: .5, vida1: 1, sobe: 1 }); }
          }
          if (P.ganhou(e)) { acabar(true); break; } if (e.perdeu) { acabar(false); break; } if (P.impossivel(e)) { acabar(false); break; }
        }
        if (!st.fim && st.quieto > 8 && !Object.keys(e.pinos).length) acabar(false);
        if (!st.fim) { st.ocioso += dt; if (st.ocioso > 10 && st.quieto > 4 && !st.dicaId) { st.dicaId = P.proximo(e); if (st.dicaId) falar('Que tal este pino brilhante?', 2.4, 'aceno'); } }
      }
      if (st.dicaId) { const q = st.pinos.find(z => z.id === st.dicaId && z.vivo); if (q) { const k = .5 + .5 * Math.sin(st.t * 8); q.mat.emissive.setRGB(.9 * k + .3, .6 * k + .2, .05); q.g.scale.setScalar(1 + k * .12); } }
      pintar();
      for (const tc of st.tochas) { const k = 1 + Math.sin(st.t * 14 + tc.x * 3) * .18 + Math.sin(st.t * 23 + tc.y) * .1; tc.m.scale.set(.62, .6 + k * .25, 1); if (Math.random() < .5) fx.emitir(tc.x + rnd(-.06, .06), tc.y + .1, .6, { cor: [1, .6, .2], tam: .3, tamF: .02, vy: rnd(.6, 1.6), vida: rnd(.3, .6), arr: .5 }); }
      if (st.pilha && st.nPilha !== e.ouro) { st.nPilha = Math.min(e.ouro, 60); let q = 0; const bx = st.rei.position.x + 1.4; for (let k = 0; k < st.nPilha; k++) { const row = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2), col = k - row * (row + 1) / 2; dummy.position.set(bx + (col - row / 2) * .5, st.reiY + .15 + row * .38, .2); dummy.rotation.set(0, k * .9, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); st.pilha.setMatrixAt(q++, dummy.matrix); } st.pilha.count = q; st.pilha.instanceMatrix.needsUpdate = true; }
      { const L0 = e.lava || 0; if (Math.random() < .35) { const i = (Math.random() * e.W * e.H) | 0; const t = e.g[i]; if (t === OURO) { const [gx, gy] = celXY(i); fxB.emitir(gx + rnd(-.3, .3), gy + rnd(-.3, .3), .5, { tam: .7, vida: .35, cor: [1, .9, .5] }); } else if (t === LAVA) { const [lx, ly] = celXY(i); fx.emitir(lx + rnd(-.3, .3), ly + .3, .3, { cor: [1, .4, .1], tam: .25, tamF: .02, vy: rnd(.8, 1.8), vida: rnd(.4, .8), arr: .4 }); } } }
      st.tremor = Math.max(0, st.tremor - dt * .6); if (st.W) { const a = st.tremor * .9; cam.position.x = Math.sin(st.t * 60) * a * .3; cam.position.y = st.H / 2 + Math.cos(st.t * 53) * a * .3; cam.lookAt(0, st.H / 2, 0); cam.updateMatrixWorld(); }
      fogoT.uniforms.uT.value = uLiq.value = st.t; clima.tick(dt, 0, st.H / 2, -2.6); luz.seguir(0, st.H / 2, 0); for (const b of st.band) b.rotation.y = Math.sin(st.t * 3 + b.position.y) * .5;
      const R = st.rei; if (R) {
        const aler = !st.fim && perto(); R.position.y = st.reiY + (st.pulo > 0 ? Math.abs(Math.sin(st.t * 14)) * .5 : 0); st.pulo = Math.max(0, st.pulo - dt);
        if (aler) { R.position.x += Math.sin(st.t * 40) * .01; R.rotation.z = Math.sin(st.t * 30) * .06; if (!st.alertou) { st.alertou = true; Rei.reagir('susto'); } } else { R.rotation.z = 0; st.alertou = false; }
        if (st.perdeuT > 0) { st.perdeuT += dt; R.scale.y = Math.max(.35, 1.15 - st.perdeuT * .8); R.rotation.z = st.perdeuT * .8; }
        if (st.fim && st.pulo > 0) R.rotation.y = Math.sin(st.t * 6) * .3; if (st.fim && !st.perdeuT) { R.position.y = st.reiY + Math.abs(Math.sin(st.t * 9)) * .45; }
      }
      fx.tick(dt); fxC.tick(dt); fxB.tick(dt);
    },
  };
})();
