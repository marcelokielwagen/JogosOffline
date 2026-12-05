'use strict';
// Modo 6: Buraco do Mago (jogo de engolir). Pátio do castelo visto de cima: arraste o portal mágico pelo chão para engolir
// moedas, espadas, barris, baús, estátuas e torres antes que o tempo acabe. Cada coisa engolida faz o portal crescer
// (só engole o que cabe nele). Quando o tempo acaba (ou o poder já basta), tudo o que foi engolido vira bola mágica e
// bombardeia o Dragão Guloso lá no fundo. Gerado na hora, sem arquivos.
const Buraco = (() => {
  const cena = new THREE.Scene(); cena.environment = ENV;
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 300);
  cena.add(new THREE.HemisphereLight(0xfff4e0, 0x6a8a5a, 1.25));
  { const s = new THREE.DirectionalLight(0xfff0d8, 2.3); s.position.set(3, 14, 6); cena.add(s); const c = new THREE.DirectionalLight(0xb0c8ff, .6); c.position.set(-6, 5, -8); cena.add(c); }
  const fx = new Particulas(cena, 1400, TEX_PONTO), fxC = new Particulas(cena, 800, TEX_CACO, false), fxB = new Particulas(cena, 300, TEX_BRILHO);
  const AX = 5.6, ZA = -6.6, ZB = 6.4, VMAX = 6.6, R0 = .72, CRESCE = .032, CABE = .85, Z_CHEFE = -10.6; // meia-largura, limites do pátio, velocidade do portal, raio inicial, crescimento, folga, posição do chefe
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const MV = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const G = new THREE.Group(); cena.add(G);

  // ---------- cenário: céu, gramado, pátio de pedra, muretas, castelo ao fundo ----------
  {
    const g = new THREE.SphereGeometry(200, 32, 16), cor = [], a = g.attributes.position, c = new THREE.Color(), cTop = new THREE.Color(0x58b0ff), cHor = new THREE.Color(0xffe2b8);
    for (let i = 0; i < a.count; i++) { const k = clamp(a.getY(i) / 200, 0, 1); c.copy(cHor).lerp(cTop, Math.pow(k, .6)); cor.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    cena.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false })));
    const tg = texCanvas(128, 128, (x, w, h) => { x.fillStyle = '#6cc24a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '40,110,30' : '160,220,110'},.25)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 4); } });
    tg.wrapS = tg.wrapT = THREE.RepeatWrapping; tg.repeat.set(50, 50);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tg, roughness: .95 })); chao.position.y = -.4; cena.add(chao);
    const tp = texCanvas(128, 128, (x, w, h) => {
      x.fillStyle = '#e4d3ad'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b4a074'; x.lineWidth = 3;
      for (let r = 0; r < 4; r++) for (let c2 = 0; c2 < 4; c2++) { x.strokeRect(c2 * 32 + 1.5, r * 32 + 1.5, 29, 29); }
      for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '90,70,40'},.09)`; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    });
    tp.wrapS = tp.wrapT = THREE.RepeatWrapping; tp.repeat.set(7, 8);
    const patio = new THREE.Mesh(new THREE.BoxGeometry(AX * 2 + 1.2, .5, ZB - ZA + 1.6), new THREE.MeshStandardMaterial({ map: tp, roughness: .85 })); patio.position.set(0, -.25, (ZA + ZB) / 2); cena.add(patio);
    const mP = MV(0xb4a9c8);
    const mer = new THREE.InstancedMesh(new THREE.BoxGeometry(.7, .55, .5), mP, 80); let k = 0; const d = new THREE.Object3D();
    for (let x = -AX - .3; x <= AX + .35; x += .95) for (const z of [ZB + .6]) { d.position.set(x, .27, z); d.updateMatrix(); mer.setMatrixAt(k++, d.matrix); }
    for (let z = ZA; z <= ZB; z += .95) for (const s of [-1, 1]) { d.position.set(s * (AX + .6), .27, z); d.updateMatrix(); mer.setMatrixAt(k++, d.matrix); }
    mer.count = k; cena.add(mer);
    const mTe = MV(0xe03050);
    for (const [x, z, h, r] of [[-11, -16, 11, 2.4], [-4, -20, 15, 2.8], [5, -19, 13, 2.6], [12, -15, 10, 2.2], [0, -24, 18, 3.2]]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 16), mP); t.position.set(x, h / 2 - .4, z); cena.add(t);
      const c3 = new THREE.Mesh(new THREE.ConeGeometry(r * 1.25, r * 2, 16), mTe); c3.position.set(x, h + r - .4, z); cena.add(c3);
    }
    const muro = new THREE.Mesh(new THREE.BoxGeometry(46, 6, 2), mP); muro.position.set(0, 2.6, -17); cena.add(muro);
    const mM = MV(0x5aa83c, { roughness: 1 });
    for (const [x, z, s] of [[-30, -30, 14], [28, -32, 12], [-8, -44, 16], [42, -46, 18]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 24, 12), mM); m.scale.y = .45; m.position.set(x, -.4, z); cena.add(m); }
  }

  // ---------- etiqueta (número) ----------
  function etiqueta(w, h, escala) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); s.scale.set(escala * w / h, escala, 1); s.renderOrder = 25;
    s.userData.mudar = (txt, cor = '#fff', fundo = 'rgba(20,16,50,.78)') => {
      const u = s.userData; if (u.txt === txt && u.cor === cor) return; u.txt = txt; u.cor = cor;
      g.clearRect(0, 0, w, h); g.fillStyle = fundo; g.beginPath(); g.roundRect ? g.roundRect(4, 4, w - 8, h - 8, h * .3) : g.rect(4, 4, w - 8, h - 8); g.fill();
      g.lineWidth = 5; g.strokeStyle = cor; g.stroke(); g.font = `900 ${Math.round(h * .62)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = cor; g.fillText(txt, w / 2, h / 2 + h * .04); t.needsUpdate = true;
    };
    return s;
  }

  // ---------- objetos engolíveis ----------
  const TIPOS = {
    moeda: { r: .3, val: 1, cor: 0xffd34d, mk: () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .09, 18).rotateX(Math.PI / 2), MAT.ouro); m.position.y = .34; const g = new THREE.Group(); g.add(m); g.userData.gira = m; return g; } },
    espada: { r: .36, val: 2, cor: 0xdfe6ef, mk: () => { const g = new THREE.Group(), l = new THREE.Mesh(new THREE.BoxGeometry(.09, .8, .03), MAT.prata); l.position.y = .65; const c = new THREE.Mesh(new THREE.BoxGeometry(.34, .06, .06), MAT.ouro); c.position.y = .24; const p = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .2, 6), MAT.ouroEsc); p.position.y = .12; g.add(l, c, p); g.rotation.z = .12; g.scale.setScalar(1.35); return g; } },
    barril: { r: .5, val: 3, cor: 0xc87a38, mk: () => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .8, 16), MV(0xa4642a)); b.position.y = .4; g.add(b); for (const y of [.18, .62]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.4, .03, 6, 20).rotateX(Math.PI / 2), MAT.ouroEsc); a.position.y = y; g.add(a); } return g; } },
    bau: { r: .7, val: 5, cor: 0xffb03a, mk: () => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(1, .55, .66), MV(0xb8642a)), t = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, 1, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), MV(0xd07a34)), f = new THREE.Mesh(new THREE.BoxGeometry(.14, .22, .7), MAT.ouro); b.position.y = .28; t.position.y = .55; f.position.y = .5; g.add(b, t, f); return g; } },
    estatua: { r: .9, val: 7, cor: 0xb4a9c8, mk: () => { const g = new THREE.Group(), pe = new THREE.Mesh(new THREE.BoxGeometry(.9, .45, .9), MV(0xb4a9c8)), c = new THREE.Mesh(new THREE.CylinderGeometry(.22, .3, .9, 10), MV(0xcfc6e0)), h = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 10), MV(0xcfc6e0)), co = new THREE.Mesh(new THREE.CylinderGeometry(.2, .15, .14, 6), MAT.ouro); pe.position.y = .22; c.position.y = .9; h.position.y = 1.55; co.position.y = 1.78; g.add(pe, c, h, co); return g; } },
    torre: { r: 1.1, val: 10, cor: 0xe03050, mk: () => { const g = new THREE.Group(), t = new THREE.Mesh(new THREE.CylinderGeometry(.75, .85, 1.5, 16), MV(0xb4a9c8)), c = new THREE.Mesh(new THREE.ConeGeometry(.95, 1.1, 16), MV(0xe03050)), j = new THREE.Mesh(new THREE.BoxGeometry(.25, .4, .08), MV(0x2a1a52)); t.position.y = .75; c.position.y = 2.05; j.position.set(0, .9, .84); g.add(t, c, j); return g; } },
    relogio: { r: .35, val: 0, cor: 0x7fe0ff, mk: () => { const g = new THREE.Group(), v = new THREE.Mesh(new THREE.OctahedronGeometry(.35, 0), new THREE.MeshPhysicalMaterial({ color: 0x7fe0ff, emissive: 0x2a9cd0, emissiveIntensity: .8, roughness: .1, transparent: true, opacity: .9 })); v.scale.y = 1.4; v.position.y = .6; g.add(v); g.userData.gira = v; return g; } },
  };

  // ---------- portal, bolas de bombardeio ----------
  const portal = new THREE.Group(); cena.add(portal);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0a0418, toneMapped: false })); disco.position.y = .03; portal.add(disco);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 10, 56).rotateX(Math.PI / 2), MAT.ouro); aro.position.y = .06; portal.add(aro);
  const brilho = new THREE.Mesh(new THREE.RingGeometry(.55, .98, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xa94dff, transparent: true, opacity: .55, side: THREE.DoubleSide, toneMapped: false, depthWrite: false })); brilho.position.y = .045; portal.add(brilho);
  const estrelas = new THREE.Group(); portal.add(estrelas);
  for (let i = 0; i < 6; i++) { const e = new THREE.Mesh(new THREE.OctahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: 0xffe9a0, toneMapped: false })); e.userData.a = i / 6 * 6.283; estrelas.add(e); }
  const rotPortal = etiqueta(150, 80, .55); rotPortal.visible = false; cena.add(rotPortal);
  const bolas = []; // reserva de bolas mágicas
  const geoBola = new THREE.SphereGeometry(.22, 12, 10);

  // ---------- chefe: Dragão Guloso ----------
  function criarChefe(hp) {
    const B = { hp, hp0: hp, mesh: new THREE.Group(), flash: 0, mats: [], rot: etiqueta(220, 100, 1.2) };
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
    B.mesh.scale.setScalar(1.35); B.mesh.position.set(0, -.3, Z_CHEFE); B.rot.position.set(0, 7.4, Z_CHEFE + 1.5);
    B.rotular = () => B.rot.userData.mudar('👑 ' + Math.max(0, Math.ceil(B.hp)), '#fff', 'rgba(110,20,30,.9)'); B.rotular(); G.add(B.mesh, B.rot); return B;
  }

  // ---------- estado ----------
  const st = { ativo: false, itens: [], comendo: [], comido: [], poder: 0, fase: 'cava', tleft: 0, t: 0, hx: 0, hz: 4, hr: R0, rd: R0, ax: 0, az: 4, dedo: false, B: null, fala: 0, somT: 0, falta: -1, fimT: 0, combo: 0, comboT: 0 };
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(), plano = new THREE.Plane(V(0, 1, 0), 0), tmp = V();
  function semente(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  const radio = () => Math.sqrt(R0 * R0 + CRESCE * st.total);
  function limpar() { for (const o of [...G.children]) G.remove(o); st.itens = []; st.comendo = []; st.comido = []; st.B = null; for (const b of bolas) { b.mesh.visible = false; b.livre = true; } rotPortal.visible = false; }
  function carregar(nv) {
    limpar(); st.ativo = true; st.fase = 'cava'; st.t = 0; st.total = 0; st.poder = 0; st.hx = st.ax = 0; st.hz = st.az = 4; st.hr = st.rd = R0; st.dedo = false; st.tleft = nv.tempo; st.fimT = 0; st.falta = -1; st.combo = 0; st.somT = 0;
    const r = semente(nv.semente || 7), pos = [];
    for (const [t, n] of nv.itens) for (let i = 0; i < n; i++) {
      const T0 = TIPOS[t]; let x, z, ok, tent = 0;
      do { x = (r() * 2 - 1) * (AX - T0.r - .2); z = ZA + T0.r + .2 + r() * (ZB - ZA - 2 * T0.r - .4); ok = Math.hypot(x - 0, z - 4) > 1.8 + T0.r && pos.every(p => Math.hypot(p.x - x, p.z - z) > p.r + T0.r + .15); tent++; } while (!ok && tent < 60);
      const m = T0.mk(); m.position.set(x, 0, z); m.rotation.y = r() * 6.28; G.add(m); const it = { t, r: T0.r, val: T0.val, x, z, mesh: m, fase: r() * 6, bonus: t === 'relogio' };
      st.itens.push(it); pos.push(it);
    }
    st.B = criarChefe(nv.chefe.hp); st.total0 = 0;
    T.jogadas = T.jogadasIni = nv.tempo; T.pontos = 0; T.modo = 'bur'; T.ocupado = false;
    T.metas = [{ t: 'chefe', n: nv.chefe.hp, falta: nv.chefe.hp }];
  }
  function sair() { st.ativo = false; st.dedo = false; limpar(); }

  const falar = (txt, t = 1.8, reacao) => { if (st.fala > 0) return; st.fala = 2.4; if (reacao) Rei.reagir(reacao); Jogo.balao(Array.isArray(txt) ? pega(txt) : txt, t); };
  function mirar(x, z) { st.ax = clamp(x, -AX + .3, AX - .3); st.az = clamp(z, ZA, ZB); }
  function pontoChao(cx, cy) {
    ndc.set((cx - L.tab.x) / L.tab.w * 2 - 1, -((cy - L.tab.y) / L.tab.h * 2 - 1)); rc.setFromCamera(ndc, cam);
    return rc.ray.intersectPlane(plano, tmp) ? [tmp.x, tmp.z] : [st.ax, st.az];
  }
  function atualizarMeta(forca) {
    const f = Math.max(0, Math.ceil(st.B.hp - st.poder)); if (f === st.falta && !forca) return; st.falta = f; const m = T.metas[0]; m.falta = f; HUD.meta(m); st.B.rotular();
  }
  function engolir(it) {
    st.itens.splice(st.itens.indexOf(it), 1); st.comendo.push({ it, t: 0, x0: it.x, z0: it.z });
    if (it.bonus) { st.tleft += 4; T.jogadas = Math.ceil(st.tleft); HUD.jogadas(); Som.especial(); fxB.emitir(st.hx, .8, st.hz, { tam: 2.2, vida: .5, cor: [.5, .9, 1] }); falar('+4 segundos!', 1.4, 'feliz'); return; }
    st.total += it.val; st.poder += it.val; st.comido.push({ val: it.val, cor: TIPOS[it.t].cor }); T.pontos += 10 * it.val; HUD.pontos(); atualizarMeta();
    st.comboT = 1.2; st.combo++;
    if (it.val >= 5) { Som.pancada(6); Som.uau(); Rei.reagir(it.val >= 10 ? 'combo' : 'feliz'); falar(it.val >= 10 ? ['Engoliu uma torre!', 'Que boca! Que portal!'] : ['Hmm, que delícia!', 'Mais um tesouro!'], 1.6); fx.explosao(st.hx, .5, st.hz, 24, { cor: corRGB(TIPOS[it.t].cor), tam: .35, tamF: .05, v0: 2, v1: 5, grav: 4, vida0: .4, vida1: .8 }); }
    else if (st.somT <= 0) { it.t === 'moeda' ? Som.moeda() : Som.pop(); st.somT = .06; }
    fxB.emitir(it.x, .5, it.z, { tam: .9, vida: .2, cor: corRGB(TIPOS[it.t].cor) });
  }

  // bombardeio: tudo o que foi engolido sai do portal e voa até o dragão
  function bola() { let b = bolas.find(q => q.livre); if (!b) { const m = new THREE.Mesh(geoBola, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); cena.add(m); b = { mesh: m, livre: true }; bolas.push(b); } b.livre = false; b.mesh.visible = true; return b; }
  async function bombardear() {
    st.fase = 'bomba'; st.dedo = false; const lista = st.comido.splice(0), B = st.B; st.poder = 0; Rei.reagir('aceno'); falar(lista.length ? 'Fogo nele!' : 'Não engoliu nada...', 2, lista.length ? 'combo' : 'susto');
    const gap = Math.min(.14, 3.2 / Math.max(1, lista.length)), x0 = st.hx, z0 = st.hz; let fim = 0;
    for (const o of lista) {
      const b = bola(); b.mesh.material.color.setHex(o.cor); const s = .7 + Math.min(1.6, o.val * .12); b.mesh.scale.setScalar(s); const tx = rnd(-1.2, 1.2);
      Anim.add(.55, k => { b.mesh.position.set(lerp(x0, tx, k), .2 + Math.sin(k * Math.PI) * 5 + k * 3.2, lerp(z0, Z_CHEFE + .6, k)); }, Ease.lin).then(() => {
        b.livre = true; b.mesh.visible = false; B.hp -= o.val; B.flash = .14; B.rotular(); Som.pancada(4); fx.explosao(tx, 3.6, Z_CHEFE + .6, 10, { cor: corRGB(o.cor), tam: .4, tamF: .05, v0: 1.5, v1: 4, grav: 5, vida0: .3, vida1: .6 }); T.metas[0].falta = Math.max(0, Math.ceil(B.hp)); HUD.meta(T.metas[0]); fim++;
      });
      await espera(gap);
    }
    while (fim < lista.length) await espera(.1);
    await espera(.5);
    if (B.hp <= 0) { derrubar(); T.metas[0].falta = 0; HUD.meta(T.metas[0]); Jogo.vencer(); }
    else { st.fase = 'fim'; falar(['O dragão aguentou...', 'Quase! Mais um pouco!'], 2, 'susto'); Jogo.perder(); }
  }
  function derrubar() {
    const B = st.B; Rei.base('normal'); B.rot.visible = false; B.hp = 0; for (const m of B.mats) m.emissive.setHex(0); Som.pancada(10);
    fx.explosao(0, 3, Z_CHEFE, 60, { cor: [1, .9, .5], tam: .9, tamF: .05, v0: 3, v1: 9, grav: 2, vida0: .6, vida1: 1.2 }); fxC.explosao(0, 3, Z_CHEFE, 70, { cor: corRGB(0xd8423a), tam: .3, tamF: .05, v0: 3, v1: 8, grav: 8, vida0: .6, vida1: 1.1 });
    Anim.add(.9, k => { B.mesh.rotation.x = -k * 1.4; B.mesh.position.y = -.3 - k * 1.2; }, Ease.inn);
  }
  function fimTempo() { st.fase = 'espera'; Som.susto(); bombardear(); }

  return {
    cena, cam, fx: [fx, fxC, fxB], get ativo() { return st.ativo; }, carregar, sair, mirar,
    enquadrar() {
      const a = L.tab.w / L.tab.h; cam.aspect = a; cam.fov = clamp(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(21)) / Math.min(a, 1.3)) * 180 / Math.PI, 42, 80);
      cam.position.set(0, 15.5, 10.5); cam.lookAt(0, 0, -1.6); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
    async entrada() { await Anim.add(1.4, k => { cam.position.set(0, lerp(9, 15.5, k), lerp(-4, 10.5, k)); cam.lookAt(0, 0, lerp(Z_CHEFE, -1.6, k)); }, Ease.inOut); this.enquadrar(); },
    toque(tipo, e) {
      if (!st.ativo || !T.ativo || st.fase !== 'cava') { st.dedo = false; return; }
      if (tipo === 'up') { st.dedo = false; return; }
      Som.init(); st.dedo = true; const [x, z] = pontoChao(e.clientX, e.clientY); mirar(x, z);
    },
    recarregar() { st.tleft = T.jogadas; st.fase = 'cava'; st.total = Math.max(st.total, 0); st.fimT = 0; Rei.parar(); atualizarMeta(true); },
    estado() { return { fase: st.fase, tleft: st.tleft, poder: st.poder, hole: { x: st.hx, z: st.hz, r: st.hr }, itens: st.itens.map(i => ({ x: i.x, z: i.z, r: i.r, val: i.val, t: i.t })), boss: st.B && { hp: st.B.hp, hp0: st.B.hp0 } }; },
    async festa() {
      await espera(.9); let n = 0;
      while (T.jogadas > 0) {
        const q = Math.min(T.jogadas, Math.max(1, Math.ceil(T.jogadasIni / 8))); T.jogadas -= q; HUD.jogadas(); T.pontos += 100 * q; HUD.pontos(); n++;
        const x = rnd(-5, 5), y = rnd(5, 9), z = rnd(-9, -1), c = corRGB(pega(COR_HEX)); Som.estrela(n % 3);
        fx.explosao(x, y, z, 50, { cor: c, tam: .6, tamF: .1, v0: 2, v1: 6, grav: 2, vida0: .8, vida1: 1.4 }); fxB.emitir(x, y, z, { tam: 3, vida: .4, cor: c }); await espera(.25);
      }
      await espera(.5);
    },
    update(dt) {
      if (!st.ativo) return; st.t += dt; st.somT -= dt; st.fala -= dt; const B = st.B;
      const cava = T.ativo && st.fase === 'cava' && !pausado();
      if (cava) {
        // o portal desliza até onde o dedo mandou (velocidade limitada)
        const dx = st.ax - st.hx, dz = st.az - st.hz, d = Math.hypot(dx, dz), p = Math.min(d, VMAX * dt); if (d > .001) { st.hx += dx / d * p; st.hz += dz / d * p; }
        st.rd = radio(); st.hr = lerp(st.hr, st.rd, Math.min(1, dt * 8));
        for (const it of [...st.itens]) if (it.r <= st.hr * CABE && Math.hypot(it.x - st.hx, it.z - st.hz) < st.hr * .78) engolir(it);
        st.tleft -= dt; const s = Math.max(0, Math.ceil(st.tleft)); if (s !== T.jogadas) { T.jogadas = s; HUD.jogadas(); if (s === 5) { Rei.reagir('susto'); Som.susto(); falar('Só 5 segundos!', 1.8); Rei.base('panico'); } }
        if (st.comboT > 0) { st.comboT -= dt; if (st.comboT <= 0) st.combo = 0; }
        if (st.poder >= B.hp && !st.pronto) { st.pronto = true; falar('Já chega! Fogo!', 1.6, 'combo'); st.fase = 'espera'; setTimeout(bombardear, 500); }
        else if (st.tleft <= 0) { st.pronto = false; st.tleft = 0; fimTempo(); }
        if (st.poder < B.hp) st.pronto = false;
      }
      // engolindo: o objeto encolhe e afunda no portal
      for (const c of [...st.comendo]) { c.t += dt / .32; const k = Math.min(1, c.t), m = c.it.mesh; m.position.set(lerp(c.x0, st.hx, k), -k * .7, lerp(c.z0, st.hz, k)); m.scale.setScalar(Math.max(.01, 1 - k * .9)); m.rotation.y += dt * 8; if (k >= 1) { G.remove(m); st.comendo.splice(st.comendo.indexOf(c), 1); } }
      for (const it of st.itens) { const g = it.mesh.userData.gira; if (g) g.rotation.y += dt * 2.5; if (it.bonus) it.mesh.position.y = Math.sin(st.t * 3 + it.fase) * .1; }
      if (B) { B.mesh.position.x = Math.sin(st.t * .7) * .06; B.mesh.scale.y = 1.35 + Math.sin(st.t * 2) * .025; if (B.flash > 0) { B.flash -= dt; for (const m of B.mats) m.emissive.setHex(B.flash > 0 ? 0x992200 : 0); } }
      portal.position.set(st.hx, 0, st.hz); portal.scale.set(st.hr, 1, st.hr); aro.scale.y = disco.scale.y = 1 / 1; estrelas.rotation.y += dt * 2; for (const e of estrelas.children) e.position.set(Math.cos(e.userData.a) * .78, .1, Math.sin(e.userData.a) * .78);
      brilho.material.opacity = .4 + Math.sin(st.t * 5) * .15; aro.position.y = .06;
      if (st.fase === 'cava' && T.ativo) { rotPortal.visible = st.combo >= 3; rotPortal.position.set(st.hx, 1.7 + st.hr * .5, st.hz); rotPortal.userData.mudar('×' + st.combo, '#ffe066'); } else rotPortal.visible = false;
      fx.tick(dt); fxC.tick(dt); fxB.tick(dt);
    },
  };
})();
