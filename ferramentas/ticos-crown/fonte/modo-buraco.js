'use strict';
// Modo: Buraco do Mago (jogo de engolir), versão 2 — mapa GRANDE com câmera que segue o portal.
// O portal acompanha o dedo na hora (velocidade alta, sem arrasto). Cada nível abre um cenário novo (vila, feira, fazenda,
// floresta, deserto, neve, vulcão, pântano, cristais, covil do dragão) com centenas de coisas para engolir: moedas, gemas,
// espadas, barris, caixotes, baús, árvores, estátuas, torres, casas, moinhos e castelos. Cada coisa engolida faz o portal
// crescer (só engole o que cabe). Quando o tempo acaba (ou o poder já basta), tudo vira bola mágica e bombardeia o Dragão
// Guloso. As coisas são desenhadas com InstancedMesh (um desenho por tipo), então centenas delas rodam leve no celular.
const Buraco = (() => {
  const cena = new THREE.Scene(); cena.environment = ENV;
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 400);
  cena.add(new THREE.HemisphereLight(0xfff4e0, 0x6a8a5a, 1.25));
  { const s = new THREE.DirectionalLight(0xfff0d8, 2.3); s.position.set(5, 18, 8); cena.add(s); const c = new THREE.DirectionalLight(0xb0c8ff, .6); c.position.set(-6, 5, -8); cena.add(c); }
  const fx = new Particulas(cena, 1600, TEX_PONTO), fxC = new Particulas(cena, 900, TEX_CACO, false), fxB = new Particulas(cena, 400, TEX_BRILHO);
  // meia-largura do mapa, limites em z, raio inicial do portal, folga para caber, posição do dragão
  const AX = 14, ZA = -26, ZB = 14, R0 = .72, CABE = .85, Z_CHEFE = -36, X0 = 0, Z0 = 7;
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const MV = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const G = new THREE.Group(); cena.add(G); // tudo o que muda de nível mora aqui
  const css = h => '#' + new THREE.Color(h).getHexString();

  // ---------- temas (um cenário por nível) ----------
  const TEMAS = {
    vila:     { nome: 'Vila Real',        chao: 0x6cc24a, rua: 0xe4d3ad, ceuT: 0x58b0ff, ceuH: 0xffe2b8, copa: 0x3f9e3a, telha: 0xe03050, parede: 0xeadfc4, muro: 0xb4a9c8, monte: 0x5aa83c },
    feira:    { nome: 'Feira do Reino',   chao: 0x86c85a, rua: 0xd8c49a, ceuT: 0x4aa0ff, ceuH: 0xfff0c8, copa: 0x4fae4a, telha: 0x3a7bd8, parede: 0xf4e4c0, muro: 0xc0a8c8, monte: 0x6ab84a },
    fazenda:  { nome: 'Fazenda do Moinho', chao: 0xa2d65a, rua: 0xcda96a, ceuT: 0x5ab4ff, ceuH: 0xfff2c0, copa: 0x5cae3a, telha: 0xc8402e, parede: 0xf6ecd4, muro: 0xa08a68, monte: 0x8ac04a },
    floresta: { nome: 'Floresta Encantada', chao: 0x2f8a52, rua: 0x7a6a44, ceuT: 0x6a5ad8, ceuH: 0xffc8e8, copa: 0x8a5ae0, telha: 0x6a3ab8, parede: 0xd8d0e8, muro: 0x7a6a98, monte: 0x2a7a4a },
    deserto:  { nome: 'Oásis do Deserto', chao: 0xebc77c, rua: 0xc99a52, ceuT: 0xff9a4a, ceuH: 0xffecb8, copa: 0x7aa83a, telha: 0xd8803a, parede: 0xf4d8a0, muro: 0xd8b070, monte: 0xe0b868 },
    neve:     { nome: 'Vale Nevado',      chao: 0xeaf4ff, rua: 0xb8d0ea, ceuT: 0x7ab8f0, ceuH: 0xf4faff, copa: 0x2f7a5a, telha: 0x4a7ac8, parede: 0xe8eef8, muro: 0xa8b8d0, monte: 0xdbe8f6 },
    vulcao:   { nome: 'Vulcão em Chamas', chao: 0x3a2f35, rua: 0x6a4a3a, ceuT: 0x5a2038, ceuH: 0xff9050, copa: 0x6a3a2a, telha: 0x9a2a1a, parede: 0x7a6a72, muro: 0x5a4a52, monte: 0x4a3a40, lava: true },
    pantano:  { nome: 'Pântano Sombrio',  chao: 0x4a6a3a, rua: 0x7a6a42, ceuT: 0x3a5a4a, ceuH: 0xc8e0a0, copa: 0x5a7a2a, telha: 0x6a4a2a, parede: 0xb8b090, muro: 0x6a7a5a, monte: 0x3a5a2e },
    cristal:  { nome: 'Cidade de Cristal', chao: 0x4a3a8a, rua: 0x8a7ad8, ceuT: 0x2a1a6a, ceuH: 0xe08aff, copa: 0x40e0d0, telha: 0xff5ab0, parede: 0xd8c8ff, muro: 0x9a8ad8, monte: 0x3a2a7a },
    dragao:   { nome: 'Covil do Dragão',  chao: 0x6a5a7a, rua: 0x4a3a5a, ceuT: 0x2a0a3a, ceuH: 0xff7a5a, copa: 0x4a2a5a, telha: 0xb8202a, parede: 0xa8a0b8, muro: 0x5a4a6a, monte: 0x3a2a4a, lava: true },
  };

  // ---------- cenário fixo: céu, chão do mundo, arena, muralha ----------
  const ceuGeo = new THREE.SphereGeometry(250, 32, 16), ceuCor = new Float32Array(ceuGeo.attributes.position.count * 3);
  ceuGeo.setAttribute('color', new THREE.BufferAttribute(ceuCor, 3));
  cena.add(new THREE.Mesh(ceuGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false, fog: false })));
  const mundoTex = texCanvas(128, 128, () => { }); mundoTex.wrapS = mundoTex.wrapT = THREE.RepeatWrapping; mundoTex.repeat.set(60, 60);
  const mundo = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: mundoTex, roughness: .95 })); mundo.position.y = -.05; cena.add(mundo);
  const LARG = AX * 2 + 1.6, PROF = ZB - ZA + 2.4, ZC = (ZA + ZB) / 2;
  const arenaCv = document.createElement('canvas'); arenaCv.width = 640; arenaCv.height = Math.round(640 * PROF / LARG);
  const arenaTex = new THREE.CanvasTexture(arenaCv); arenaTex.colorSpace = THREE.SRGBColorSpace; arenaTex.anisotropy = 4;
  const arena = new THREE.Mesh(new THREE.PlaneGeometry(LARG, PROF).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: arenaTex, roughness: .9 })); arena.position.set(0, 0, ZC); cena.add(arena);
  const lavaM = new THREE.MeshBasicMaterial({ color: 0xff6a1a, toneMapped: false });
  function pintarCenario(T) {
    const a = ceuGeo.attributes.position, c = new THREE.Color(), t = new THREE.Color(T.ceuT), h = new THREE.Color(T.ceuH);
    for (let i = 0; i < a.count; i++) { const k = clamp(a.getY(i) / 250, 0, 1); c.copy(h).lerp(t, Math.pow(k, .55)); ceuCor[i * 3] = c.r; ceuCor[i * 3 + 1] = c.g; ceuCor[i * 3 + 2] = c.b; }
    ceuGeo.attributes.color.needsUpdate = true;
    cena.fog = new THREE.Fog(T.ceuH, 70, 190);
    const mc = mundoTex.image.getContext('2d'), base = new THREE.Color(T.chao), esc = css(base.clone().multiplyScalar(.7)), cla = css(base.clone().lerp(new THREE.Color(0xffffff), .35));
    mc.fillStyle = css(base); mc.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) { mc.fillStyle = Math.random() < .5 ? esc : cla; mc.globalAlpha = .28; mc.fillRect(Math.random() * 128, Math.random() * 128, 2, 4); } mc.globalAlpha = 1; mundoTex.needsUpdate = true;
    const g = arenaCv.getContext('2d'), W = arenaCv.width, H = arenaCv.height, px = x => (x + LARG / 2) / LARG * W, pz = z => (z - (ZC - PROF / 2)) / PROF * H, ux = W / LARG;
    g.fillStyle = css(base.clone().lerp(new THREE.Color(0xffffff), .06)); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? esc : cla; g.globalAlpha = .2; g.fillRect(Math.random() * W, Math.random() * H, 2, 5); } g.globalAlpha = 1;
    const rua = css(T.rua), ruaE = css(new THREE.Color(T.rua).multiplyScalar(.78));
    const faixa = (x0, z0, x1, z1) => { g.fillStyle = rua; g.fillRect(px(x0), pz(z0), (x1 - x0) * ux, (z1 - z0) * ux); g.strokeStyle = ruaE; g.lineWidth = 3; g.strokeRect(px(x0) + 1.5, pz(z0) + 1.5, (x1 - x0) * ux - 3, (z1 - z0) * ux - 3); };
    faixa(-2.6, ZA - .6, 2.6, ZB + .6); faixa(-AX - .6, -7.4, AX + .6, -2.6); faixa(-AX - .6, 5.2, AX + .6, 8.6);
    g.beginPath(); g.arc(px(0), pz(-5), 5.8 * ux, 0, 7); g.fillStyle = rua; g.fill(); g.lineWidth = 4; g.strokeStyle = ruaE; g.stroke();
    g.beginPath(); g.arc(px(0), pz(-5), 3.2 * ux, 0, 7); g.strokeStyle = ruaE; g.lineWidth = 3; g.stroke();
    g.save(); g.beginPath(); g.rect(px(-2.6), 0, 5.2 * ux, H); g.rect(0, pz(-7.4), W, 4.8 * ux); g.rect(0, pz(5.2), W, 3.4 * ux); g.moveTo(px(5.8), pz(-5)); g.arc(px(0), pz(-5), 5.8 * ux, 0, 7); g.clip();
    g.strokeStyle = ruaE; g.lineWidth = 1.2; g.globalAlpha = .55;
    for (let x = -AX; x <= AX; x += 1.2) { g.beginPath(); g.moveTo(px(x), 0); g.lineTo(px(x), H); g.stroke(); }
    for (let z = ZA - .6; z <= ZB + .6; z += 1.2) { g.beginPath(); g.moveTo(0, pz(z)); g.lineTo(W, pz(z)); g.stroke(); } g.restore();
    // as marcas de ladrilho só aparecem nas ruas: cobre o resto de novo com o chão
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-over'; g.fillStyle = css(base); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    if (T.lava) for (const [x, z, r] of [[-9, -17, 2.4], [10, -20, 2.8], [-11, 1, 2], [11, 10, 2.2], [-8, -23, 2]]) { g.beginPath(); g.arc(px(x), pz(z), r * ux, 0, 7); g.fillStyle = '#ff6a1a'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#ffd04a'; g.stroke(); g.beginPath(); g.arc(px(x), pz(z), r * ux * .55, 0, 7); g.fillStyle = '#ffd04a'; g.globalAlpha = .6; g.fill(); g.globalAlpha = 1; }
    arenaTex.needsUpdate = true;
  }

  // ---------- peças desenhadas por tipo: geometrias unidas com cor por vértice ----------
  const _d = new THREE.Object3D();
  function junta(partes) {
    const pos = [], nor = [], col = [], c = new THREE.Color();
    for (const [g0, cor, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]] of partes) {
      const g = g0.index ? g0.toNonIndexed() : g0.clone(); _d.position.set(...p); _d.rotation.set(...r); _d.scale.set(...s); _d.updateMatrix(); g.applyMatrix4(_d.matrix);
      c.set(cor); const a = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < a.count; i++) { pos.push(a.getX(i), a.getY(i), a.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); } g.dispose();
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return o;
  }
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), cil = (...a) => new THREE.CylinderGeometry(...(a.length < 4 ? [...a, 10] : a)), cone = (r, h, n = 10) => new THREE.ConeGeometry(r, h, n), esf = (r, a = 9, b = 7) => new THREE.SphereGeometry(r, a, b);
  const OURO = 0xffc83a, OURO2 = 0xd8941a, PRATA = 0xdfe6ef, MADEIRA = 0xa4642a, MADEIRA2 = 0x7a4418, PEDRA = 0xb4a9c8, PEDRA2 = 0xcfc6e0;
  // r = raio de colisão, val = valor (pontos e tamanho do crescimento), gira = gira sozinho, metal = brilho de metal, cores = cor sorteada por peça
  const TIPOS = {
    moeda: { r: .3, val: 1, cor: 0xffd34d, gira: 1, metal: 1, parte: () => [[cil(.3, .3, .09, 16), OURO, [0, .36, 0], [Math.PI / 2, 0, 0]], [cil(.2, .2, .1, 12), 0xffe58a, [0, .36, 0], [Math.PI / 2, 0, 0]]] },
    gema: { r: .3, val: 2, cor: 0x7fe0ff, gira: 1, metal: 1, cores: [0xff3b6a, 0x3a8bff, 0x2fe08a, 0xffd23a, 0xb45aff, 0xff8a3a], parte: () => [[new THREE.OctahedronGeometry(.32, 0), 0xffffff, [0, .42, 0], [0, 0, 0], [1, 1.35, 1]]] },
    espada: { r: .36, val: 2, cor: 0xdfe6ef, parte: () => [[bx(.12, 1.1, .04), PRATA, [0, .85, 0]], [bx(.46, .08, .08), OURO, [0, .3, 0]], [cil(.04, .04, .26, 6), OURO2, [0, .15, 0]], [esf(.07, 6, 5), OURO, [0, .0, 0]]] },
    barril: { r: .5, val: 3, cor: 0xc87a38, parte: () => [[cil(.4, .4, .8, 12), MADEIRA, [0, .4, 0]], [cil(.43, .43, .07, 12), OURO2, [0, .18, 0]], [cil(.43, .43, .07, 12), OURO2, [0, .62, 0]]] },
    caixote: { r: .55, val: 3, cor: 0xd8a458, parte: () => [[bx(.9, .9, .9), 0xd8a458, [0, .45, 0]], [bx(.96, .12, .96), MADEIRA2, [0, .12, 0]], [bx(.96, .12, .96), MADEIRA2, [0, .78, 0]], [bx(.12, .96, .96), MADEIRA2, [-.4, .45, 0]], [bx(.12, .96, .96), MADEIRA2, [.4, .45, 0]]] },
    bau: { r: .7, val: 5, cor: 0xffb03a, parte: () => [[bx(1.1, .6, .72), 0xb8642a, [0, .3, 0]], [cil(.36, .36, 1.1, 12, 1, false, 0, Math.PI), 0xd07a34, [0, .6, 0], [0, 0, Math.PI / 2]], [bx(.16, .26, .76), OURO, [0, .5, 0]], [bx(1.14, .1, .76), OURO2, [0, .56, 0]]] },
    arvore: { r: .9, val: 6, cor: 0x3f9e3a, parte: T => [[cil(.2, .3, 1.1, 7), MADEIRA2, [0, .55, 0]], [cone(1.1, 1.4, 8), T.copa, [0, 1.5, 0]], [cone(.85, 1.2, 8), T.copa, [0, 2.2, 0]], [cone(.55, .9, 8), T.copa, [0, 2.8, 0]]] },
    estatua: { r: .9, val: 7, cor: 0xb4a9c8, parte: () => [[bx(1, .5, 1), PEDRA, [0, .25, 0]], [cil(.24, .33, 1, 9), PEDRA2, [0, 1, 0]], [esf(.25, 9, 7), PEDRA2, [0, 1.7, 0]], [cil(.22, .17, .16, 6), OURO, [0, 1.95, 0]]] },
    torre: { r: 1.1, val: 10, cor: 0xe03050, parte: T => [[cil(.78, .9, 1.7, 14), T.muro, [0, .85, 0]], [cone(1.05, 1.3, 14), T.telha, [0, 2.35, 0]], [bx(.28, .46, .1), 0x2a1a52, [0, 1, .85]]] },
    casa: { r: 1.5, val: 16, cor: 0xe8dcc0, parte: T => [[bx(2.3, 1.5, 1.9), T.parede, [0, .75, 0]], [cone(1.9, 1.2, 4), T.telha, [0, 2.05, 0], [0, Math.PI / 4, 0], [1.1, 1, .9]], [bx(.42, .8, .1), MADEIRA2, [0, .4, .96]], [bx(.4, .4, .1), 0x7fc8ff, [-.75, .9, .96]], [bx(.4, .4, .1), 0x7fc8ff, [.75, .9, .96]], [bx(.3, .7, .3), PEDRA, [.7, 2.3, -.3]]] },
    moinho: { r: 1.9, val: 28, cor: 0xf6ecd4, parte: T => [[cil(.9, 1.3, 3.2, 12), T.parede, [0, 1.6, 0]], [cone(1.25, 1.2, 12), T.telha, [0, 3.8, 0]], [bx(.5, .9, .1), MADEIRA2, [0, .45, 1.28]], ...[0, 1, 2, 3].map(i => [bx(.28, 3.2, .06), 0xf4f0e0, [0, 3, 1.45], [0, 0, i * Math.PI / 2 + .4]])] },
    castelo: { r: 2.9, val: 70, cor: 0xb4a9c8, parte: T => [[bx(4.2, 2.4, 3.4), T.muro, [0, 1.2, 0]], ...[[-1.9, -1.4], [1.9, -1.4], [-1.9, 1.4], [1.9, 1.4]].flatMap(([x, z]) => [[cil(.62, .7, 3.6, 12), T.muro, [x, 1.8, z]], [cone(.85, 1.2, 12), T.telha, [x, 4.2, z]]]), [cil(.9, 1, 4.4, 12), PEDRA2, [0, 2.2, 0]], [cone(1.25, 1.6, 12), T.telha, [0, 5.2, 0]], [bx(.8, 1.2, .12), MADEIRA2, [0, .6, 1.72]], [bx(.12, .8, .06), 0xffe066, [0, 6.2, 0]]] },
  };
  // o relógio (ampulheta de +4 s) é peça única, desenhada à parte
  function relogioMesh() { const g = new THREE.Group(), v = new THREE.Mesh(new THREE.OctahedronGeometry(.45, 0), new THREE.MeshPhysicalMaterial({ color: 0x7fe0ff, emissive: 0x2a9cd0, emissiveIntensity: .9, roughness: .1, transparent: true, opacity: .92 })); v.scale.y = 1.5; v.position.y = .8; g.add(v); g.userData.gira = v; return g; }
  const MAT_I = MV(0xffffff, { vertexColors: true, roughness: .72 }), MAT_M = MV(0xffffff, { vertexColors: true, metalness: .8, roughness: .28, envMapIntensity: 1.2 });

  // ---------- etiquetas ----------
  function etiqueta(w, h, escala) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false, fog: false })); s.scale.set(escala * w / h, escala, 1); s.renderOrder = 25;
    s.userData.mudar = (txt, cor = '#fff', fundo = 'rgba(20,16,50,.78)') => {
      const u = s.userData; if (u.txt === txt && u.cor === cor) return; u.txt = txt; u.cor = cor;
      g.clearRect(0, 0, w, h);
      if (fundo) { g.fillStyle = fundo; g.beginPath(); g.roundRect ? g.roundRect(4, 4, w - 8, h - 8, h * .3) : g.rect(4, 4, w - 8, h - 8); g.fill(); g.lineWidth = 5; g.strokeStyle = cor; g.stroke(); }
      g.font = `900 ${Math.round(h * (fundo ? .62 : .78))}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (!fundo) { g.lineWidth = h * .14; g.strokeStyle = 'rgba(30,10,60,.9)'; g.lineJoin = 'round'; g.strokeText(txt, w / 2, h / 2 + h * .04); }
      g.fillStyle = cor; g.fillText(txt, w / 2, h / 2 + h * .04); t.needsUpdate = true;
    };
    return s;
  }
  // números que sobem quando se engole algo grande
  const pops = []; for (let i = 0; i < 14; i++) { const s = etiqueta(160, 80, 1); s.visible = false; cena.add(s); pops.push({ s, t: 9, x: 0, y: 0, z: 0 }); }
  function pop(txt, x, y, z, cor = '#ffe066') { const p = pops.find(q => q.t >= 1) || pops[0]; p.s.userData.txt = null; p.s.userData.mudar(txt, cor, null); p.t = 0; p.x = x; p.y = y; p.z = z; p.s.visible = true; }

  // ---------- portal e bolas de bombardeio ----------
  const portal = new THREE.Group(); cena.add(portal);
  const espiral = texCanvas(256, 256, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); r.addColorStop(0, '#000'); r.addColorStop(.55, '#12062e'); r.addColorStop(1, '#2a0e5a'); g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2); for (let a = 0; a < 4; a++) { g.beginPath(); for (let i = 0; i < 90; i++) { const k = i / 90, an = k * 5.5 + a * 1.571, rr = k * w * .48; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.strokeStyle = 'rgba(190,120,255,.55)'; g.lineWidth = 7; g.stroke(); }
  });
  const discoGeo = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
  const disco = new THREE.Mesh(discoGeo, new THREE.MeshBasicMaterial({ map: espiral, toneMapped: false, fog: false })); disco.position.y = .05; portal.add(disco);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 10, 56).rotateX(Math.PI / 2), MAT.ouro); aro.position.y = .08; portal.add(aro);
  const brilho = new THREE.Mesh(new THREE.RingGeometry(.6, 1.12, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xa94dff, transparent: true, opacity: .5, side: THREE.DoubleSide, toneMapped: false, depthWrite: false, fog: false })); brilho.position.y = .06; portal.add(brilho);
  const estrelas = new THREE.Group(); portal.add(estrelas);
  for (let i = 0; i < 6; i++) { const e = new THREE.Mesh(new THREE.OctahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: 0xffe9a0, toneMapped: false, fog: false })); e.userData.a = i / 6 * 6.283; estrelas.add(e); }
  const rotPortal = etiqueta(150, 80, .8); rotPortal.visible = false; cena.add(rotPortal);
  const bolas = []; const geoBola = new THREE.SphereGeometry(.22, 12, 10);

  // ---------- chefe: Dragão Guloso ----------
  function criarChefe(hp, T) {
    const B = { hp, hp0: hp, mesh: new THREE.Group(), flash: 0, mats: [], rot: etiqueta(220, 100, 1.6) };
    const pele = MV(0xd8423a), pele2 = MV(0xffd9a0), asa = MV(0xa02a6a, { side: THREE.DoubleSide }); B.mats = [pele];
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 16), pele); corpo.scale.set(1.05, 1, 1.25); corpo.position.y = 1.9;
    const barriga = new THREE.Mesh(new THREE.SphereGeometry(1.3, 20, 14), pele2); barriga.scale.set(.9, 1, .6); barriga.position.set(0, 1.7, 1.3);
    const cabeca = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), pele); cabeca.position.set(0, 3.8, 1);
    const foc = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 12), pele); foc.scale.set(1.1, .8, 1.2); foc.position.set(0, 3.55, 2.0);
    const narina = x => { const n = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), MV(0x300808)); n.position.set(x, 3.7, 2.55); return n; };
    const olho = x => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(.27, 12, 10), MV(0xffffff)), p = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), MV(0x1a1a1a)); p.position.z = .22; g.add(b, p); g.position.set(x, 4.2, 1.75); return g; };
    const chifre = x => { const c = new THREE.Mesh(new THREE.ConeGeometry(.2, .75, 8), MV(0xf0e6c8)); c.position.set(x, 4.9, .8); c.rotation.z = -x * .6; return c; };
    const coroa = new THREE.Mesh(new THREE.CylinderGeometry(.42, .34, .3, 6), MAT.ouro); coroa.position.set(0, 5, 1); coroa.rotation.x = .25;
    const bocaG = new THREE.Mesh(new THREE.BoxGeometry(1.1, .2, .3), MV(0x300808)); bocaG.position.set(0, 3.25, 2.4);
    B.mesh.add(corpo, barriga, cabeca, foc, narina(-.2), narina(.2), olho(-.45), olho(.45), chifre(-.6), chifre(.6), coroa, bocaG);
    for (const s of [-1, 1]) {
      const a = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.2, 3), asa); a.position.set(s * 2.4, 3.2, -.3); a.rotation.set(0, 0, -s * 1.1); B.mesh.add(a);
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 1.2, 10), pele); p.position.set(s * 1, .6, .3); B.mesh.add(p); const pe = new THREE.Mesh(new THREE.SphereGeometry(.65, 12, 8), pele2); pe.scale.set(1, .5, 1.3); pe.position.set(s * 1, .2, .7); B.mesh.add(pe);
    }
    const cauda = new THREE.Mesh(new THREE.ConeGeometry(.7, 3.2, 10), pele); cauda.position.set(0, 1.1, -2.6); cauda.rotation.x = -1.3; B.mesh.add(cauda);
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(5, 5.6, .5, 24), MV(T.muro)); dais.position.set(0, -.2, Z_CHEFE); G.add(dais);
    B.mesh.scale.setScalar(1.6); B.mesh.position.set(0, .05, Z_CHEFE); B.rot.position.set(0, 10.4, Z_CHEFE + 2);
    B.rotular = () => B.rot.userData.mudar('👑 ' + Math.max(0, Math.ceil(B.hp)), '#fff', 'rgba(110,20,30,.9)'); B.rotular(); G.add(B.mesh, B.rot); return B;
  }

  // ---------- estado ----------
  const st = { ativo: false, itens: [], tipos: {}, comendo: [], comido: [], poder: 0, total: 0, fase: 'cava', tleft: 0, t: 0, hx: X0, hz: Z0, hr: R0, rd: R0, ax: X0, az: Z0, dedo: false, px: 0, py: 0, off: 0, B: null, fala: 0, somT: 0, falta: -1, fimT: 0, combo: 0, comboT: 0, cx: X0, cz: Z0 - 3, camMix: 1, noChefe: false, shake: 0, cresceu: 0, pronto: false, vel: 0, T: TEMAS.vila, cresce: .032 };
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(), plano = new THREE.Plane(V(0, 1, 0), 0), tmp = V();
  function semente(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  const radio = () => Math.sqrt(R0 * R0 + st.cresce * st.total), VMAX = () => 16 + st.hr * 2.4, GANHO = 11;
  function limpar() {
    for (const o of [...G.children]) { G.remove(o); if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }
    st.itens = []; st.tipos = {}; st.comendo = []; st.comido = []; st.B = null; for (const b of bolas) { b.mesh.visible = false; b.livre = true; } rotPortal.visible = false; for (const p of pops) { p.t = 9; p.s.visible = false; }
  }
  const _m = new THREE.Object3D();
  function colocar(it, x, y, z, s = 1, ry = it.rot) { // posiciona uma peça (instância ou peça única)
    if (it.tp) { _m.position.set(x, y, z); _m.rotation.set(0, ry, 0); _m.scale.setScalar(it.sc * s); _m.updateMatrix(); it.tp.mesh.setMatrixAt(it.idx, _m.matrix); it.tp.sujo = true; }
    else { it.mesh.position.set(x, y, z); it.mesh.rotation.y = ry; it.mesh.scale.setScalar(s); }
  }
  function carregar(nv) {
    limpar(); st.ativo = true; st.fase = 'cava'; st.t = 0; st.total = 0; st.poder = 0; st.hx = st.ax = X0; st.hz = st.az = Z0; st.hr = st.rd = R0; st.dedo = false; st.tleft = nv.tempo; st.fimT = 0; st.falta = -1; st.combo = 0; st.somT = 0; st.cx = X0; st.cz = Z0 - 3; st.camMix = 0; st.noChefe = false; st.shake = 0; st.cresceu = 0; st.pronto = false; st.cresce = nv.cresce || .032; st.vel = 0;
    const Tm = st.T = TEMAS[nv.tema] || TEMAS.vila; pintarCenario(Tm);
    // muralha em volta do pátio, árvores e montes lá fora
    const mer = new THREE.InstancedMesh(new THREE.BoxGeometry(.8, .7, .6), MV(Tm.muro), 220); let k = 0; const d = new THREE.Object3D();
    for (let x = -AX - .5; x <= AX + .55; x += 1) for (const z of [ZB + .7, ZA - .7]) { d.position.set(x, .35, z); d.updateMatrix(); mer.setMatrixAt(k++, d.matrix); }
    for (let z = ZA - .7; z <= ZB + .75; z += 1) for (const s of [-1, 1]) { d.position.set(s * (AX + .7), .35, z); d.updateMatrix(); mer.setMatrixAt(k++, d.matrix); }
    mer.count = k; mer.frustumCulled = false; G.add(mer);
    const r = semente(nv.semente || 7);
    const arv = new THREE.InstancedMesh(junta(TIPOS.arvore.parte(Tm)), MAT_I, 120); k = 0;
    for (let i = 0; i < 120; i++) { const lado = r() < .5 ? -1 : 1, x = lado * (AX + 3 + r() * 20), z = ZA - 14 + r() * (ZB - ZA + 30); d.position.set(x, 0, z); d.rotation.y = r() * 6; d.scale.setScalar(.9 + r() * 1.5); d.updateMatrix(); arv.setMatrixAt(k++, d.matrix); }
    arv.frustumCulled = false; G.add(arv);
    for (const [x, z, s] of [[-40, -30, 18], [38, -34, 16], [-14, -60, 22], [48, -62, 24], [-60, -10, 16], [60, 0, 18]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 20, 10), MV(Tm.monte, { roughness: 1 })); m.scale.y = .5; m.position.set(x, -.4, z); G.add(m); }
    for (const [x, z, h, rr] of [[-18, -52, 14, 2.6], [-6, -58, 19, 3], [8, -56, 16, 2.8], [20, -50, 12, 2.4], [0, -64, 22, 3.4]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr * 1.08, h, 14), MV(Tm.muro)); t.position.set(x, h / 2, z); G.add(t); const c3 = new THREE.Mesh(new THREE.ConeGeometry(rr * 1.25, rr * 2, 14), MV(Tm.telha)); c3.position.set(x, h + rr, z); G.add(c3); }
    // as coisas engolíveis: grandes primeiro, depois as pequenas
    const ordem = [...nv.itens].sort((a, b) => (TIPOS[b[0]]?.r ?? 0) - (TIPOS[a[0]]?.r ?? 0)), pos = [];
    for (const [t, n] of ordem) {
      if (t === 'relogio') continue;
      const tp = { mesh: new THREE.InstancedMesh(junta(TIPOS[t].parte(Tm)), TIPOS[t].metal ? MAT_M : MAT_I, n), n: 0, sujo: true, def: TIPOS[t] }; tp.mesh.frustumCulled = false; G.add(tp.mesh); st.tipos[t] = tp;
    }
    const livre = (x, z, rr) => Math.abs(x) <= AX - rr - .2 && z >= ZA + rr + .2 && z <= ZB - rr - .2 && Math.hypot(x - X0, z - Z0) > 1.7 + rr && pos.every(p => Math.hypot(p.x - x, p.z - z) > p.r + rr + .12);
    const cor = new THREE.Color();
    const novo = (t, x, z) => {
      const T0 = TIPOS[t], tp = st.tipos[t], it = { t, r: T0.r, val: T0.val, x, z, tp, idx: tp.n++, rot: r() * 6.28, sc: .92 + r() * .16, fase: r() * 6, bonus: false };
      if (T0.cores) cor.setHex(T0.cores[Math.floor(r() * T0.cores.length)]); else cor.setScalar(.86 + r() * .22);
      tp.mesh.setColorAt(it.idx, cor); st.itens.push(it); pos.push(it); colocar(it, x, 0, z);
    };
    for (const [t, n] of ordem) {
      if (t === 'relogio') {
        for (let i = 0; i < n; i++) { let x, z, tent = 0; do { x = (r() * 2 - 1) * (AX - 2); z = ZA + 3 + r() * (ZB - ZA - 6); tent++; } while (!livre(x, z, .5) && tent < 80); const m = relogioMesh(); m.position.set(x, 0, z); G.add(m); const it = { t, r: .35, val: 0, x, z, mesh: m, tp: null, fase: r() * 6, bonus: true, sc: 1, rot: 0 }; st.itens.push(it); pos.push(it); }
        continue;
      }
      const T0 = TIPOS[t]; let feitos = 0, tent = 0;
      while (feitos < n && tent < n * 40) {
        tent++;
        if (t === 'moeda') { // as moedas vêm em fileirinhas, que mostram o caminho
          const cx = (r() * 2 - 1) * (AX - 1.5), cz = ZA + 1.5 + r() * (ZB - ZA - 3), an = r() * 3.14, m = 5 + Math.floor(r() * 5);
          for (let j = 0; j < m && feitos < n; j++) { const x = cx + Math.cos(an) * (j - m / 2) * .85, z = cz + Math.sin(an) * (j - m / 2) * .85; if (livre(x, z, T0.r)) { novo(t, x, z); feitos++; } }
        } else { const x = (r() * 2 - 1) * (AX - T0.r), z = ZA + T0.r + r() * (ZB - ZA - 2 * T0.r); if (livre(x, z, T0.r)) { novo(t, x, z); feitos++; } }
      }
    }
    for (const t in st.tipos) { const tp = st.tipos[t]; tp.mesh.count = tp.n; tp.mesh.instanceMatrix.needsUpdate = true; if (tp.mesh.instanceColor) tp.mesh.instanceColor.needsUpdate = true; }
    const soma = st.itens.reduce((a, i) => a + i.val, 0), hp = nv.chefe.hp || Math.round(soma * nv.chefe.frac);
    st.B = criarChefe(hp, Tm); st.soma = soma;
    T.jogadas = T.jogadasIni = nv.tempo; T.pontos = 0; T.modo = 'bur'; T.ocupado = false;
    T.metas = [{ t: 'chefe', n: hp, falta: hp }];
  }
  function sair() { st.ativo = false; st.dedo = false; limpar(); }

  const falar = (txt, t = 1.8, reacao) => { if (st.fala > 0) return; st.fala = 2.4; if (reacao) Rei.reagir(reacao); Jogo.balao(Array.isArray(txt) ? pega(txt) : txt, t); };
  function mirar(x, z) { st.ax = clamp(x, -AX + .3, AX - .3); st.az = clamp(z, ZA + .3, ZB - .3); }
  function pontoChao(cx, cy) {
    ndc.set((cx - L.tab.x) / L.tab.w * 2 - 1, -((cy - L.tab.y) / L.tab.h * 2 - 1)); rc.setFromCamera(ndc, cam);
    return rc.ray.intersectPlane(plano, tmp) ? [tmp.x, tmp.z] : [st.ax, st.az];
  }
  function atualizarMeta(forca) {
    const f = Math.max(0, Math.ceil(st.B.hp - st.poder)); if (f === st.falta && !forca) return; st.falta = f; const m = T.metas[0]; m.falta = f; HUD.meta(m); st.B.rotular();
  }
  function engolir(it) {
    st.itens.splice(st.itens.indexOf(it), 1); st.comendo.push({ it, t: 0, x0: it.x, z0: it.z });
    if (it.bonus) { st.tleft += 4; T.jogadas = Math.ceil(st.tleft); HUD.jogadas(); Som.especial(); fxB.emitir(st.hx, .8, st.hz, { tam: 3 * st.hr, vida: .5, cor: [.5, .9, 1] }); pop('+4s', st.hx, 2 + st.hr, st.hz, '#7fe0ff'); falar('+4 segundos!', 1.4, 'feliz'); return; }
    st.total += it.val; st.poder += it.val; st.comido.push({ val: it.val, cor: it.tp.def.cor }); T.pontos += 10 * it.val; HUD.pontos(); atualizarMeta();
    st.comboT = 1.3; st.combo++; const c = corRGB(it.tp.def.cor);
    if (it.val >= 5) {
      Som.pancada(6); if (it.val >= 10) { Som.uau(); st.shake = Math.min(.6, .18 + it.val * .006); } Rei.reagir(it.val >= 10 ? 'combo' : 'feliz');
      pop('+' + it.val, it.x, 1.6 + st.hr * .6, it.z, it.val >= 16 ? '#ff8aff' : '#ffe066');
      if (it.val >= 10) falar(it.val >= 28 ? ['Engoliu um castelo!', 'Que boca! Que portal!'] : ['Hmm, que delícia!', 'Mais um tesouro!'], 1.4);
      fx.explosao(st.hx, .6, st.hz, 18 + Math.min(30, it.val), { cor: c, tam: .35 * Math.max(1, st.hr * .5), tamF: .05, v0: 2, v1: 5 + st.hr, grav: 4, vida0: .4, vida1: .8 });
    } else if (st.somT <= 0) { it.t === 'moeda' || it.t === 'gema' ? Som.moeda() : Som.pop(); st.somT = .05; }
    fxB.emitir(it.x, .5, it.z, { tam: 1.1 * Math.max(1, st.hr * .55), vida: .2, cor: c });
    // portal "cresceu": anel de luz e som quando passa de um tamanho para o próximo
    const faixaN = Math.floor(Math.log(radio() / R0) / Math.log(1.28)); if (faixaN > st.cresceu) { st.cresceu = faixaN; Som.especial(); st.pulso = .5; fxB.emitir(st.hx, .3, st.hz, { tam: 5 * st.rd, vida: .45, cor: [1, .9, .5] }); pop('MAIOR!', st.hx, 2.4 + st.rd, st.hz, '#a0ffb0'); }
  }

  // bombardeio: tudo o que foi engolido sai do portal e voa até o dragão (agrupado em até 40 bolas)
  function bola() { let b = bolas.find(q => q.livre); if (!b) { const m = new THREE.Mesh(geoBola, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); cena.add(m); b = { mesh: m, livre: true }; bolas.push(b); } b.livre = false; b.mesh.visible = true; return b; }
  async function bombardear() {
    st.fase = 'bomba'; st.dedo = false; const B = st.B; st.poder = 0; Rei.reagir('aceno');
    let bruto = st.comido.splice(0); const tot = bruto.reduce((a, o) => a + o.val, 0), lote = Math.max(1, Math.ceil(tot / 40)), lista = []; let acc = 0, cc = 0xffffff;
    for (const o of bruto) { acc += o.val; cc = o.cor; if (acc >= lote) { lista.push({ val: acc, cor: cc }); acc = 0; } } if (acc > 0) lista.push({ val: acc, cor: cc });
    falar(lista.length ? 'Fogo nele!' : 'Não engoliu nada...', 2, lista.length ? 'combo' : 'susto');
    await Anim.add(.9, k => { st.camMix = 1 - k; }, Ease.inOut); st.noChefe = true; st.pulso = .5; fxB.emitir(0, .6, Z_CHEFE + 13, { tam: 9, vida: .6, cor: [.7, .4, 1] });
    const gap = Math.min(.14, 3.2 / Math.max(1, lista.length)), x0 = 0, z0 = Z_CHEFE + 13; let fim = 0;
    for (const o of lista) {
      const b = bola(); b.mesh.material.color.setHex(o.cor); const s = .8 + Math.min(2.2, Math.sqrt(o.val) * .16); b.mesh.scale.setScalar(s); const tx = rnd(-1.4, 1.4);
      Anim.add(.6, k => { b.mesh.position.set(lerp(x0, tx, k), .3 + Math.sin(k * Math.PI) * 6 + k * 3.6, lerp(z0, Z_CHEFE + .8, k)); }, Ease.lin).then(() => {
        b.livre = true; b.mesh.visible = false; B.hp -= o.val; B.flash = .14; B.rotular(); Som.pancada(4); fx.explosao(tx, 4, Z_CHEFE + .8, 12, { cor: corRGB(o.cor), tam: .5, tamF: .05, v0: 1.5, v1: 4.5, grav: 5, vida0: .3, vida1: .6 }); st.shake = .25; T.metas[0].falta = Math.max(0, Math.ceil(B.hp)); HUD.meta(T.metas[0]); fim++;
      });
      await espera(gap);
    }
    while (fim < lista.length) await espera(.1);
    await espera(.5);
    if (B.hp <= 0) { derrubar(); T.metas[0].falta = 0; HUD.meta(T.metas[0]); Jogo.vencer(); }
    else { st.fase = 'fim'; falar(['O dragão aguentou...', 'Quase! Mais um pouco!'], 2, 'susto'); Jogo.perder(); }
  }
  function derrubar() {
    const B = st.B; Rei.base('normal'); B.rot.visible = false; B.hp = 0; for (const m of B.mats) m.emissive.setHex(0); Som.pancada(10); st.shake = .8;
    fx.explosao(0, 4, Z_CHEFE, 70, { cor: [1, .9, .5], tam: 1, tamF: .05, v0: 3, v1: 10, grav: 2, vida0: .6, vida1: 1.2 }); fxC.explosao(0, 4, Z_CHEFE, 80, { cor: corRGB(0xd8423a), tam: .35, tamF: .05, v0: 3, v1: 9, grav: 8, vida0: .6, vida1: 1.1 });
    Anim.add(.9, k => { B.mesh.rotation.x = -k * 1.4; B.mesh.position.y = .05 - k * 1.6; }, Ease.inn);
  }
  function fimTempo() { st.fase = 'espera'; Som.susto(); bombardear(); }

  const camSeg = V(), camChefe = V(0, 15, Z_CHEFE + 24), olhaSeg = V(), olhaChefe = V(0, 2.4, Z_CHEFE + 1);
  function poseCamera(dt) {
    const sx = clamp(st.hx, -(AX - 5), AX - 5), sz = clamp(st.hz - 3, ZA + 2, ZB - 5), q = Math.min(1, dt * 8);
    st.cx += (sx - st.cx) * q; st.cz += (sz - st.cz) * q;
    const H = 11 + st.hr * 3.3; camSeg.set(st.cx, H, st.cz + H * .6); olhaSeg.set(st.cx, 0, st.cz);
    const m = st.camMix; cam.position.lerpVectors(camChefe, camSeg, m); tmp.lerpVectors(olhaChefe, olhaSeg, m);
    if (st.shake > 0) { cam.position.x += rnd(-1, 1) * st.shake; cam.position.y += rnd(-1, 1) * st.shake * .6; st.shake = Math.max(0, st.shake - dt * 1.6); }
    cam.lookAt(tmp); cam.updateMatrixWorld();
  }

  return {
    cena, cam, fx: [fx, fxC, fxB], get ativo() { return st.ativo; }, carregar, sair, mirar,
    enquadrar() {
      const a = L.tab.w / L.tab.h; cam.aspect = a; cam.fov = clamp(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(21)) / Math.min(a, 1.3)) * 180 / Math.PI, 42, 80);
      cam.updateProjectionMatrix(); poseCamera(0);
    },
    async entrada() { st.camMix = 0; st.pulso = 0; poseCamera(0); await Anim.add(1.5, k => { st.camMix = k; }, Ease.inOut); st.camMix = 1; this.enquadrar(); },
    toque(tipo, e) {
      if (!st.ativo || !T.ativo || st.fase !== 'cava') { st.dedo = false; return; }
      if (tipo === 'up') { st.dedo = false; return; }
      Som.init(); st.off = e.pointerType === 'touch' ? 52 : 0; st.dedo = true; st.px = e.clientX; st.py = e.clientY - st.off; const [x, z] = pontoChao(st.px, st.py); mirar(x, z);
    },
    recarregar() { st.tleft = T.jogadas; st.fase = 'cava'; st.noChefe = false; st.pronto = false; st.fimT = 0; Rei.parar(); atualizarMeta(true); Anim.add(.7, k => { st.camMix = k; }, Ease.inOut); },
    estado() { return { fase: st.fase, tleft: st.tleft, poder: st.poder, off: st.off, hole: { x: st.hx, z: st.hz, r: st.hr }, itens: st.itens.map(i => ({ x: i.x, z: i.z, r: i.r, val: i.val, t: i.t })), soma: st.soma, boss: st.B && { hp: st.B.hp, hp0: st.B.hp0 } }; },
    async festa() {
      await espera(.9); let n = 0;
      while (T.jogadas > 0) {
        const q = Math.min(T.jogadas, Math.max(1, Math.ceil(T.jogadasIni / 8))); T.jogadas -= q; HUD.jogadas(); T.pontos += 100 * q; HUD.pontos(); n++;
        const x = rnd(-8, 8), y = rnd(6, 12), z = Z_CHEFE + rnd(-2, 9), c = corRGB(pega(COR_HEX)); Som.estrela(n % 3);
        fx.explosao(x, y, z, 50, { cor: c, tam: .8, tamF: .1, v0: 2, v1: 6, grav: 2, vida0: .8, vida1: 1.4 }); fxB.emitir(x, y, z, { tam: 4, vida: .4, cor: c }); await espera(.25);
      }
      await espera(.5);
    },
    update(dt) {
      if (!st.ativo) return; st.t += dt; st.somT -= dt; st.fala -= dt; const B = st.B;
      const cava = T.ativo && st.fase === 'cava' && !pausado();
      if (cava) {
        // o portal corre até o ponto debaixo do dedo (rápido e sem arrasto): perto freia suave, longe voa
        if (st.dedo) { const [x, z] = pontoChao(st.px, st.py); mirar(x, z); }
        const dx = st.ax - st.hx, dz = st.az - st.hz, d = Math.hypot(dx, dz), p = Math.min(d, Math.min(VMAX(), d * GANHO) * dt); if (d > .001) { st.hx += dx / d * p; st.hz += dz / d * p; } st.vel = p / Math.max(dt, .001);
        st.rd = radio(); st.hr = lerp(st.hr, st.rd, Math.min(1, dt * 9));
        const lim = st.hr * CABE, alc = st.hr * .8;
        for (let i = st.itens.length - 1; i >= 0; i--) { const it = st.itens[i]; if (it.r <= lim && Math.hypot(it.x - st.hx, it.z - st.hz) < alc) engolir(it); }
        st.tleft -= dt; const s = Math.max(0, Math.ceil(st.tleft)); if (s !== T.jogadas) { T.jogadas = s; HUD.jogadas(); if (s === 5) { Rei.reagir('susto'); Som.susto(); falar('Só 5 segundos!', 1.8); Rei.base('panico'); } }
        if (st.comboT > 0) { st.comboT -= dt; if (st.comboT <= 0) st.combo = 0; }
        if (st.poder >= B.hp && !st.pronto) { st.pronto = true; falar('Já chega! Fogo!', 1.6, 'combo'); st.fase = 'espera'; setTimeout(bombardear, 500); }
        else if (st.tleft <= 0) { st.pronto = false; st.tleft = 0; fimTempo(); }
        if (st.poder < B.hp) st.pronto = false;
      }
      // engolindo: a peça encolhe, gira e afunda no portal
      for (let i = st.comendo.length - 1; i >= 0; i--) {
        const c = st.comendo[i], it = c.it; c.t += dt / .3; const k = Math.min(1, c.t), e = k * k;
        colocar(it, lerp(c.x0, st.hx, e), -k * .9, lerp(c.z0, st.hz, e), Math.max(.01, 1 - k * .92), it.rot + k * 9);
        if (k >= 1) { if (it.tp) colocar(it, 0, -50, 0, .001); else G.remove(it.mesh); st.comendo.splice(i, 1); }
      }
      for (const it of st.itens) { if (it.bonus) { it.mesh.userData.gira.rotation.y += dt * 2.5; it.mesh.position.y = Math.sin(st.t * 3 + it.fase) * .12; } else if (it.tp.def.gira) { it.rot += dt * 2.2; colocar(it, it.x, Math.sin(st.t * 3 + it.fase) * .06, it.z); } }
      for (const t in st.tipos) { const tp = st.tipos[t]; if (tp.sujo) { tp.mesh.instanceMatrix.needsUpdate = true; tp.sujo = false; } }
      if (B) { B.mesh.position.x = Math.sin(st.t * .7) * .1; B.mesh.scale.y = 1.6 + Math.sin(st.t * 2) * .03; if (B.flash > 0) { B.flash -= dt; for (const m of B.mats) m.emissive.setHex(B.flash > 0 ? 0x992200 : 0); } }
      // portal: na hora do bombardeio ele se abre diante do dragão
      const nb = st.noChefe, px = nb ? 0 : st.hx, pz = nb ? Z_CHEFE + 13 : st.hz, pr = nb ? 2.4 : st.hr, pu = st.pulso > 0 ? 1 + Math.sin(st.pulso * 6.28) * .12 : 1; if (st.pulso > 0) st.pulso -= dt;
      portal.position.set(px, 0, pz); portal.scale.set(pr * pu, 1, pr * pu); disco.rotation.y += dt * 2.6; estrelas.rotation.y += dt * 2; for (const e of estrelas.children) e.position.set(Math.cos(e.userData.a) * .84, .1, Math.sin(e.userData.a) * .84);
      brilho.material.opacity = .4 + Math.sin(st.t * 5) * .15;
      if (st.fase === 'cava' && T.ativo && st.combo >= 3) { rotPortal.visible = true; rotPortal.position.set(st.hx, 2 + st.hr * .9, st.hz); rotPortal.scale.setScalar(1); rotPortal.userData.mudar('×' + st.combo, '#ffe066'); } else rotPortal.visible = false;
      for (const p of pops) if (p.t < 1) { p.t += dt / .9; p.s.position.set(p.x, p.y + p.t * (1.8 + st.hr * .5), p.z); const e = Ease.out(Math.min(1, p.t * 2)), z = (.8 + e * .5) * (.55 + st.hr * .28); p.s.scale.set(z * 2, z, 1); p.s.material.opacity = 1 - Math.max(0, p.t - .6) / .4; if (p.t >= 1) p.s.visible = false; }
      poseCamera(dt);
      fx.tick(dt); fxC.tick(dt); fxB.tick(dt);
    },
  };
})();
