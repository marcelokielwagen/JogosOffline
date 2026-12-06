'use strict';
// Modo 5: Portões Reais (jogo de multidão). O Rei Minhoca manda súditos pela ponte: cada toque solta um soldadinho no ponto
// onde o dedo está e a tropa vai deslizando atrás do dedo. Portões multiplicam (x2, x3), dão reforço (+10) ou comem
// soldados (-5, o portão vai quebrando); muralhas seguram a ponte; no fim há um chefe gigante com vida. Segure o dedo
// para soltar vários por segundo. Tudo gerado na hora (sem arquivos), tropa desenhada em 3 InstancedMesh (leve no celular).
const Portoes = (() => {
  const cena = new THREE.Scene(); cena.environment = ENV;
  const cam = new THREE.PerspectiveCamera(60, 1, .1, 300);
  cena.add(new THREE.HemisphereLight(0xfff4e0, 0x4a7a3a, 1.2));
  { const s = new THREE.DirectionalLight(0xfff0d8, 2.2); s.position.set(4, 12, 8); cena.add(s); const c = new THREE.DirectionalLight(0xb0c8ff, .6); c.position.set(-6, 5, -8); cena.add(c); }
  const fx = new Particulas(cena, 1400, TEX_PONTO), fxC = new Particulas(cena, 900, TEX_CACO, false), fxB = new Particulas(cena, 300, TEX_BRILHO);
  const LARG = 3.6, CAP = 260, VZ = 7, LAT = 4, TAXA = 10, Z0 = 1.2, ETAPA = 20; // meia-largura da ponte, teto de soldados desenhados, velocidades, taxa de disparo, ponto de saída
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

  // ---------- temas e cenário: céu, chão, água ----------
  const TEMAS = {
    ponte:    { chao: 0x6cc24a, agua: 0x3a9ae8, ceuT: 0x58b0ff, ceuH: 0xffe2b8, copa: 0x3f9e3a, pedra: 0xb4a9c8, telha: 0xe03050, ponte: 0xd9c8a2 },
    floresta: { chao: 0x2f8a52, agua: 0x2a7a9a, ceuT: 0x6a5ad8, ceuH: 0xffc8e8, copa: 0x8a5ae0, pedra: 0x8a7aa8, telha: 0x6a3ab8, ponte: 0xb89a6a },
    deserto:  { chao: 0xebc77c, agua: 0x4ab8c8, ceuT: 0xff9a4a, ceuH: 0xffecb8, copa: 0x7aa83a, pedra: 0xd8b070, telha: 0xd8803a, ponte: 0xf0d49a },
    neve:     { chao: 0xeaf4ff, agua: 0x7ab0d8, ceuT: 0x7ab8f0, ceuH: 0xf4faff, copa: 0x2f7a5a, pedra: 0xa8b8d0, telha: 0x4a7ac8, ponte: 0xdfe8f2 },
    vulcao:   { chao: 0x3a2f35, agua: 0xff6a1a, ceuT: 0x5a2038, ceuH: 0xff9050, copa: 0x6a3a2a, pedra: 0x5a4a52, telha: 0x9a2a1a, ponte: 0x8a6a5a, lava: true },
    pantano:  { chao: 0x4a6a3a, agua: 0x6a8a3a, ceuT: 0x3a5a4a, ceuH: 0xc8e0a0, copa: 0x5a7a2a, pedra: 0x6a7a5a, telha: 0x6a4a2a, ponte: 0xa89a6a },
    cristal:  { chao: 0x4a3a8a, agua: 0x40e0d0, ceuT: 0x2a1a6a, ceuH: 0xe08aff, copa: 0x40e0d0, pedra: 0x9a8ad8, telha: 0xff5ab0, ponte: 0xc8b8ff },
    dragao:   { chao: 0x6a5a7a, agua: 0xff4a1a, ceuT: 0x2a0a3a, ceuH: 0xff7a5a, copa: 0x4a2a5a, pedra: 0x5a4a6a, telha: 0xb8202a, ponte: 0x7a6a8a, lava: true },
  };
  const css = h => '#' + new THREE.Color(h).getHexString();
  const ceuGeo = new THREE.SphereGeometry(250, 32, 16), ceuCor = new Float32Array(ceuGeo.attributes.position.count * 3); ceuGeo.setAttribute('color', new THREE.BufferAttribute(ceuCor, 3));
  cena.add(new THREE.Mesh(ceuGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false, fog: false })));
  const mundoTex = texCanvas(128, 128, () => { }); mundoTex.wrapS = mundoTex.wrapT = THREE.RepeatWrapping; mundoTex.repeat.set(60, 60);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: mundoTex, roughness: .95 })); chao.position.y = -.35; cena.add(chao);
  const aguaMat = new THREE.MeshStandardMaterial({ color: 0x3a9ae8, roughness: .25, metalness: .2 }), agua = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), aguaMat); agua.position.y = -.3; cena.add(agua);
  function pintarTema(T) {
    const a = ceuGeo.attributes.position, c = new THREE.Color(), t = new THREE.Color(T.ceuT), h = new THREE.Color(T.ceuH);
    for (let i = 0; i < a.count; i++) { const k = clamp(a.getY(i) / 250, 0, 1); c.copy(h).lerp(t, Math.pow(k, .55)); ceuCor[i * 3] = c.r; ceuCor[i * 3 + 1] = c.g; ceuCor[i * 3 + 2] = c.b; }
    ceuGeo.attributes.color.needsUpdate = true; cena.fog = new THREE.Fog(T.ceuH, 60, 200);
    const g = mundoTex.image.getContext('2d'), base = new THREE.Color(T.chao), esc = css(base.clone().multiplyScalar(.7)), cla = css(base.clone().lerp(new THREE.Color(0xffffff), .35));
    g.fillStyle = css(base); g.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) { g.fillStyle = Math.random() < .5 ? esc : cla; g.globalAlpha = .28; g.fillRect(Math.random() * 128, Math.random() * 128, 2, 4); } g.globalAlpha = 1; mundoTex.needsUpdate = true;
    aguaMat.color.setHex(T.agua); if (T.lava) { aguaMat.emissive.setHex(T.agua); aguaMat.emissiveIntensity = .8; } else aguaMat.emissive.setHex(0);
  }
  const G = new THREE.Group(); cena.add(G); // tudo que muda de fase
  const texPonte = texCanvas(128, 128, (x, w, h) => {
    x.fillStyle = '#d9c8a2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a89468'; x.lineWidth = 3;
    for (let r = 0; r < 4; r++) { x.beginPath(); x.moveTo(0, r * 32); x.lineTo(w, r * 32); x.stroke(); for (let c = 0; c < 3; c++) { const o = (r % 2) * 21; x.beginPath(); x.moveTo(o + c * 43, r * 32); x.lineTo(o + c * 43, r * 32 + 32); x.stroke(); } }
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '90,70,40'},.1)`; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  });
  texPonte.wrapS = texPonte.wrapT = THREE.RepeatWrapping;
  const MAT_PONTE = new THREE.MeshStandardMaterial({ map: texPonte, roughness: .85 });
  const MAT_PEDRA = new THREE.MeshStandardMaterial({ color: 0xb4a9c8, roughness: .85 });
  let TEMA = TEMAS.ponte;

  // ---------- etiquetas (números em cima de portões, muralhas, chefe e tropa) ----------
  function etiqueta(w, h, escala) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, toneMapped: false })); s.scale.set(escala * w / h, escala, 1); s.renderOrder = 25;
    s.userData.mudar = (txt, cor = '#fff', fundo = 'rgba(20,16,50,.78)') => {
      const u = s.userData; if (u.txt === txt && u.cor === cor) return; u.txt = txt; u.cor = cor;
      g.clearRect(0, 0, w, h); g.fillStyle = fundo; g.beginPath(); g.roundRect ? g.roundRect(4, 4, w - 8, h - 8, h * .3) : g.rect(4, 4, w - 8, h - 8); g.fill();
      g.lineWidth = 5; g.strokeStyle = cor; g.stroke(); g.font = `900 ${Math.round(h * .62)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = cor; g.fillText(txt, w / 2, h / 2 + h * .04); t.needsUpdate = true;
    };
    return s;
  }

  // ---------- tropa: 3 malhas instanciadas (corpo, capacete, lança) ----------
  const geoCorpo = new THREE.CylinderGeometry(.13, .17, .36, 8).translate(0, .18, 0), geoCap = new THREE.SphereGeometry(.125, 10, 8).translate(0, .46, 0), geoLanca = new THREE.CylinderGeometry(.015, .015, .62, 5).translate(.17, .4, 0);
  const iCorpo = new THREE.InstancedMesh(geoCorpo, new THREE.MeshStandardMaterial({ roughness: .5, metalness: .1 }), CAP), iCap = new THREE.InstancedMesh(geoCap, MAT.ouro, CAP), iLanca = new THREE.InstancedMesh(geoLanca, MAT.prata, CAP);
  for (const m of [iCorpo, iCap, iLanca]) { m.frustumCulled = false; m.count = 0; cena.add(m); }
  const CORES_TROPA = [0x2a6bff, 0xe8203c, 0x18b860, 0xa64dff].map(c => new THREE.Color(c));
  const dummy = new THREE.Object3D();

  // ---------- estado ----------
  const st = { ativo: false, sold: [], novos: [], portoes: [], muros: [], chefe: null, alvoX: 0, atira: false, fogoT: 0, t: 0, fala: 0, somT: 0, vazioT: 0, fim: false, tremor: 0, labT: 0, vivos: 0, pula: false, fimZ: -30, off: 0, offs: [0], etapa: 0, intro: false, inim: [], lam: [] };
  const zBase = () => Z0 - st.off;
  const contador = etiqueta(220, 90, 1.0); contador.visible = false; cena.add(contador);
  const guia = new THREE.Mesh(new THREE.PlaneGeometry(.55, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: .2, depthWrite: false, toneMapped: false })); guia.position.y = .03; cena.add(guia);
  const quartel = new THREE.Group(); cena.add(quartel);
  { const a = new THREE.Mesh(new THREE.TorusGeometry(.5, .07, 8, 28).rotateX(Math.PI / 2), MAT.ouro); a.position.y = .08; quartel.add(a); const b = new THREE.Mesh(new THREE.TorusGeometry(.3, .04, 8, 28).rotateX(Math.PI / 2), MAT.ouro); b.position.y = .08; quartel.add(b); }
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2(), plano = new THREE.Plane(V(0, 1, 0), 0), tmp = V();

  // inimigos: soldados vermelhos parados em bloco (1 de vida por soldado seu que bate neles); lâminas giratórias
  const CAPE = 90, iEC = new THREE.InstancedMesh(geoCorpo, new THREE.MeshStandardMaterial({ color: 0xe8203c, roughness: .5 }), CAPE), iEK = new THREE.InstancedMesh(geoCap, new THREE.MeshStandardMaterial({ color: 0x3a1018, roughness: .4, metalness: .5 }), CAPE), iEL = new THREE.InstancedMesh(geoLanca, MAT.prata, CAPE);
  for (const m of [iEC, iEK, iEL]) { m.frustumCulled = false; m.count = 0; cena.add(m); }
  const geoSerra = (() => { const g = new THREE.CylinderGeometry(1.05, 1.05, .12, 20).rotateX(Math.PI / 2); return g; })(), matSerra = new THREE.MeshStandardMaterial({ color: 0xc8d0dc, metalness: 1, roughness: .25 }), matDente = new THREE.MeshStandardMaterial({ color: 0xff3b4a, roughness: .4, emissive: 0x801020, emissiveIntensity: .5 });
  function criarLamina(z, x, mov) { const m = new THREE.Group(), d = new THREE.Mesh(geoSerra, matSerra); m.add(d); for (let i = 0; i < 10; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.16, .4, 4), matDente); const a = i / 10 * 6.283; t.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0); t.rotation.z = a - Math.PI / 2; m.add(t); } const b = { z, x, mov: mov || 0, mesh: m, ang: Math.random() * 6 }; m.position.set(x, 1.15, z); G.add(m); st.lam.push(b); return b; }
  function criarInimigos(z, n) { const q = { z, n, n0: n, ativo: true, rot: etiqueta(170, 90, 1.05), ox: 0 }; q.rot.position.set(0, 2.6, z); q.rotular = () => q.rot.userData.mudar('⚔ ' + Math.max(0, Math.ceil(q.n)), '#fff', 'rgba(150,10,30,.9)'); q.rotular(); G.add(q.rot); st.inim.push(q); return q; }
  function limpar() { for (const o of [...G.children]) G.remove(o); st.sold = []; st.novos = []; st.portoes = []; st.muros = []; st.chefe = null; st.inim = []; st.lam = []; iEC.count = iEK.count = iEL.count = 0; contador.visible = false; iCorpo.count = iCap.count = iLanca.count = 0; }

  // ---------- peças da fase ----------
  function criarPortao(z, x0, x1, op) {
    const m = /^x(\d)$/.exec(op), p = /^\+(\d+)$/.exec(op), d = /^-(\d+)$/.exec(op);
    const P = { z, x0, x1, tipo: m ? 'x' : p ? '+' : 'm', v: +(m || p || d)[1], hp: d ? +d[1] : 0, usado: false, aberto: false, pulso: 0, mesh: new THREE.Group() };
    const bom = P.tipo !== 'm', w = x1 - x0, cx = (x0 + x1) / 2, cor = bom ? (P.tipo === 'x' ? 0x2f8dff : 0x2ccf6a) : 0xff3b4a;
    const painel = new THREE.Mesh(new THREE.BoxGeometry(w - .12, 1.7, .08), new THREE.MeshPhysicalMaterial({ color: cor, transparent: true, opacity: .42, roughness: .15, emissive: cor, emissiveIntensity: .45, side: THREE.DoubleSide, depthWrite: false })); painel.position.set(cx, .95, z); P.painel = painel;
    const topo = new THREE.Mesh(new THREE.BoxGeometry(w, .14, .18), MAT.ouro); topo.position.set(cx, 1.85, z);
    P.mesh.add(painel, topo);
    for (const x of [x0, x1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.1, .12, 1.9, 10), MAT.ouro); c.position.set(x, .95, z); P.mesh.add(c); }
    P.rot = etiqueta(180, 100, .9); P.rot.position.set(cx, 2.5, z); P.mesh.add(P.rot); P.x = cx;
    P.rotular = () => P.rot.userData.mudar(P.tipo === 'x' ? '×' + P.v : P.tipo === '+' ? '+' + P.v : '−' + Math.max(0, Math.ceil(P.hp)), bom ? '#fff' : '#ffd0d0', bom ? 'rgba(20,70,160,.85)' : 'rgba(150,10,30,.88)');
    P.rotular(); G.add(P.mesh); st.portoes.push(P); return P;
  }
  function criarMuro(z, hp) {
    const M = { z, hp, hp0: hp, aberto: false, mesh: new THREE.Group() };
    const larg = (LARG + .3) * 2, n = 7, w = larg / n;
    for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(w - .04, 1.5, .7), MAT_PEDRA); b.position.set(-LARG - .3 + w * (i + .5), .75, z); M.mesh.add(b); const a = new THREE.Mesh(new THREE.BoxGeometry(w * .5, .3, .5), MAT_PEDRA); a.position.set(b.position.x, 1.65, z); if (i % 2 === 0) M.mesh.add(a); }
    M.rot = etiqueta(200, 100, .95); M.rot.position.set(0, 2.5, z); M.mesh.add(M.rot);
    M.rotular = () => M.rot.userData.mudar('🧱 ' + Math.ceil(M.hp), '#fff', 'rgba(90,60,30,.88)');
    M.rotular(); G.add(M.mesh); st.muros.push(M); return M;
  }
  const MV = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  function criarChefe(z, hp, golpe) {
    const B = { z, hp, hp0: hp, golpe, mesh: new THREE.Group(), golpeT: 2.5, braco: null, flash: 0, rot: etiqueta(220, 100, 1.1) };
    const pele = MV(0x5fae3c), pele2 = MV(0x86cf5c), mats = [pele, pele2];
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), pele); corpo.scale.set(1, 1.15, .9); corpo.position.y = 2.1;
    const barriga = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 14), pele2); barriga.scale.set(1, 1, .6); barriga.position.set(0, 1.9, .95);
    const cabeca = new THREE.Mesh(new THREE.SphereGeometry(.85, 20, 16), pele); cabeca.position.set(0, 3.7, .2);
    const olho = (x) => { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(.24, 12, 10), MV(0xffffff)), p = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), MV(0x1a1a1a)); p.position.z = .19; g.add(b, p); g.position.set(x, 3.85, .95); return g; };
    const sobr = (x, r) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.5, .12, .12), MV(0x2c4a1a)); b.position.set(x, 4.18, 1); b.rotation.z = r; return b; };
    const boca = new THREE.Mesh(new THREE.BoxGeometry(.7, .22, .12), MV(0x300808)); boca.position.set(0, 3.38, 1.02);
    const dentes = [-.22, .22].map(x => { const d = new THREE.Mesh(new THREE.ConeGeometry(.07, .2, 6), MV(0xfff6dd)); d.position.set(x, 3.52, 1.04); return d; });
    const chifre = (x) => { const c = new THREE.Mesh(new THREE.ConeGeometry(.17, .6, 8), MV(0xf0e6c8)); c.position.set(x, 4.45, .1); c.rotation.z = -x * .8; return c; };
    const coroa = new THREE.Mesh(new THREE.CylinderGeometry(.45, .35, .32, 6), MAT.ouro); coroa.position.set(.05, 4.62, .15); coroa.rotation.z = .25;
    B.mesh.add(corpo, barriga, cabeca, olho(-.36), olho(.36), sobr(-.36, .35), sobr(.36, -.35), boca, ...dentes, chifre(-.55), chifre(.55), coroa);
    for (const s of [-1, 1]) { const perna = new THREE.Mesh(new THREE.CylinderGeometry(.42, .5, 1.2, 12), pele); perna.position.set(s * .75, .6, 0); B.mesh.add(perna); const pe = new THREE.Mesh(new THREE.SphereGeometry(.55, 12, 8), pele2); pe.scale.set(1, .5, 1.3); pe.position.set(s * .75, .2, .3); B.mesh.add(pe); }
    const bracoE = new THREE.Group(); bracoE.position.set(-1.55, 2.9, 0); { const a = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, 1.5, 10), pele); a.position.y = -.7; bracoE.add(a); } B.mesh.add(bracoE);
    const braco = new THREE.Group(); braco.position.set(1.55, 2.9, 0); {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, 1.5, 10), pele); a.position.y = -.7; braco.add(a);
      const clava = new THREE.Mesh(new THREE.CylinderGeometry(.35, .12, 2.2, 10), MV(0x8a5a2a)); clava.position.set(.1, -1.5, .4); clava.rotation.x = -.7; braco.add(clava);
      for (let i = 0; i < 4; i++) { const e = new THREE.Mesh(new THREE.ConeGeometry(.07, .22, 6), MAT.prata); const a2 = i * 1.57; e.position.set(.1 + Math.cos(a2) * .3, -1.9 - (i % 2) * .3, .4 + Math.sin(a2) * .3 - .5); braco.add(e); }
    } braco.rotation.x = -.3; B.braco = braco; B.mesh.add(braco);
    B.mesh.scale.setScalar(1.5); B.mesh.position.set(0, -.3, z - 1.2); B.mats = mats;
    B.rot.position.set(0, 9.4, z - 1.2); B.rotular = () => B.rot.userData.mudar('👑 ' + Math.max(0, Math.ceil(B.hp)), '#fff', 'rgba(110,20,30,.9)');
    B.rotular(); G.add(B.mesh, B.rot); st.chefe = B; return B;
  }
  function castelo(zf) {
    const mT = MAT_PEDRA, mTe = MV(TEMA.telha);
    for (const [x, dz, h, r] of [[-12, 0, 11, 2.4], [-5, -5, 15, 2.8], [5, -4, 13, 2.6], [12, 1, 10, 2.2], [0, -8, 18, 3.2]]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 16), mT); t.position.set(x, h / 2 - .35, zf + dz - 6); G.add(t);
      const c = new THREE.Mesh(new THREE.ConeGeometry(r * 1.25, r * 2, 16), mTe); c.position.set(x, h + r - .35, zf + dz - 6); G.add(c);
    }
    const muro = new THREE.Mesh(new THREE.BoxGeometry(40, 6, 2), mT); muro.position.set(0, 2.65, zf - 4); G.add(muro);
    const mM = MV(TEMA.copa, { roughness: 1 });
    for (const [x, z, s] of [[-30, -20, 14], [28, -22, 12], [-8, -34, 16], [42, -36, 18]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 24, 12), mM); m.scale.y = .45; m.position.set(x, -.35, zf + z); G.add(m); }
  }
  function carregar(nv) {
    limpar(); TEMA = TEMAS[nv.tema] || TEMAS.ponte; pintarTema(TEMA); MAT_PEDRA.color.setHex(TEMA.pedra); texPonte.needsUpdate = true; st.ativo = true; st.fim = false; st.off = 0; st.etapa = 0; st.intro = false; st.t = 0; st.atira = false; st.alvoX = 0; st.vazioT = 0; st.pula = false; st.tremor = 0; st.vivos = 0;
    const fimZ = nv.chefe.z - 3; st.fimZ = fimZ; const comp = Z0 - fimZ + 3;
    const ponte = new THREE.Mesh(new THREE.BoxGeometry(LARG * 2 + .2, .3, comp), MAT_PONTE); ponte.position.set(0, -.2, (Z0 + 3 + fimZ) / 2); texPonte.repeat.set(2, comp / 3); G.add(ponte);
    const merl = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .5, .5), MAT_PEDRA, Math.ceil(comp / 1.1) * 2); let k = 0;
    for (let z = Z0 + 3; z > fimZ; z -= 1.1) for (const s of [-1, 1]) { dummy.position.set(s * (LARG + .2), .3, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); merl.setMatrixAt(k++, dummy.matrix); }
    merl.count = k; G.add(merl);
    for (const it of nv.trilha) { if (it.g) it.g.forEach((op, i) => { const n = it.g.length, w = LARG * 2 / n; criarPortao(it.z, -LARG + i * w, -LARG + (i + 1) * w, op); }); else if (it.muro) criarMuro(it.z, it.muro); else if (it.inim) criarInimigos(it.z, it.inim); else if (it.lam !== undefined) criarLamina(it.z, it.lam, it.mov); }
    criarChefe(nv.chefe.z, nv.chefe.hp, !!nv.chefe.golpe); castelo(fimZ);
    const shift = Math.max(0, -nv.chefe.z - 36); st.offs = [0]; if (shift >= 8) { for (let o = ETAPA; o < shift; o += ETAPA) st.offs.push(o); st.offs.push(shift); }
    agua.scale.set((LARG + 5) * 2, comp + 80, 1); agua.position.set(0, -.3, (Z0 + 3 + fimZ) / 2);
    { const mA = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 2.2, 7).translate(0, 1.1, 0), MV(TEMA.copa), 170), sr = (() => { let q = 7 + Math.floor(nv.reserva); return () => { q = (q * 16807) % 2147483647; return (q - 1) / 2147483646; }; })(); let n = 0;
      for (let i = 0; i < 170; i++) { const lado = i % 2 ? 1 : -1, x = lado * (LARG + 6 + sr() * 18), z = Z0 + 4 - sr() * (comp + 6); dummy.position.set(x, -.35, z); dummy.rotation.set(0, sr() * 6, 0); const sc = 1.2 + sr() * 2.2; dummy.scale.set(sc, sc * (1 + sr()), sc); dummy.updateMatrix(); mA.setMatrixAt(n++, dummy.matrix); }
      mA.frustumCulled = false; G.add(mA); }
    st.portoes.sort((a, b) => b.z - a.z);
    T.jogadas = T.jogadasIni = nv.reserva; T.pontos = 0; T.modo = 'por'; T.ocupado = false;
    T.metas = [{ t: 'chefe', n: nv.chefe.hp, falta: nv.chefe.hp }];
    guia.scale.z = comp; guia.position.z = (Z0 + fimZ) / 2; guia.position.x = 0; quartel.position.set(0, 0, Z0 + .3); poseCam(0);
  }
  function poseCam(dt) {
    if (st.intro) return; const o = st.off, tr = st.tremor > 0 ? st.tremor * .25 : 0;
    cam.position.set(rnd(-1, 1) * tr, 8.2 + rnd(-1, 1) * tr, 7.5 - o); cam.lookAt(0, 0, (st.look || -11) - o); cam.updateMatrixWorld();
  }
  function sair() { st.ativo = false; st.atira = false; limpar(); }

  // ---------- tropa ----------
  const cor = k => CORES_TROPA[k % CORES_TROPA.length];
  function novo(x, z, peso = 1) { return { x, z, z0: z, f: Math.random() * 6.28, peso, morto: false, c: Math.floor(Math.random() * 4), bob: rnd(0, 6) }; }
  function adicionar(s) { // respeita o teto: acima dele, quem passa fica mais pesado (e maior), em vez de nascer mais um
    if (st.sold.length + st.novos.length >= CAP) { const o = st.sold[Math.floor(Math.random() * st.sold.length)] || st.novos[0]; if (o) o.peso += s.peso; return; }
    st.novos.push(s);
  }
  function disparar(x) {
    if (!st.ativo || !T.ativo || T.jogadas <= 0) return false;
    st.alvoX = clamp(x, -LARG + .25, LARG - .25); T.jogadas--; HUD.jogadas();
    adicionar(novo(st.alvoX + rnd(-.12, .12), zBase())); if (st.somT <= 0) { Som.pop(); st.somT = .05; }
    fxB.emitir(st.alvoX, .4, zBase(), { tam: .8, vida: .18, cor: [1, .9, .5] });
    if (T.jogadas === 0) Rei.base('panico'); return true;
  }
  function laneDe(cx, cy) {
    ndc.set((cx - L.tab.x) / L.tab.w * 2 - 1, -((cy - L.tab.y) / L.tab.h * 2 - 1)); rc.setFromCamera(ndc, cam);
    if (rc.ray.intersectPlane(plano, tmp)) return clamp(tmp.x, -LARG + .25, LARG - .25);
    return clamp(ndc.x * LARG, -LARG + .25, LARG - .25);
  }
  const estilhaco = (x, y, z, n, c) => fxC.explosao(x, y, z, n, { cor: corRGB(c), tam: .22, tamF: .04, v0: 2, v1: 6, grav: 9, vida0: .5, vida1: .9 });
  const falar = (f, txt, t = 1.8, reacao) => { if (st.fala > 0) return; st.fala = 2.6; if (reacao) Rei.reagir(reacao); Jogo.balao(Array.isArray(txt) ? pega(txt) : txt, t); };

  function morrer(s, dano) { s.morto = true; if (Math.random() < .5) fxC.emitir(s.x, .3, s.z, { cor: corRGB(0xffe2b0), tam: .18, tamF: .02, vy: 2, vx: rnd(-1.5, 1.5), vz: rnd(-1, 1), grav: 8, vida: .45 }); }
  function quebrarPortao(P) { P.aberto = true; P.mesh.remove(P.painel); P.rot.visible = false; estilhaco(P.x, 1, P.z, 40, 0xff6a6a); Som.pancada(5); }

  function passos(dt) {
    const frente = []; // portões ainda de pé, em ordem
    for (const s of st.sold) {
      s.z0 = s.z; s.z -= VZ * dt; const dx = st.alvoX - s.x; s.x += clamp(dx, -LAT * dt, LAT * dt) + Math.sin(st.t * 4 + s.f) * .25 * dt; s.x = clamp(s.x, -LARG + .15, LARG - .15);
      for (const P of st.portoes) {
        if (P.aberto || s.morto || !(s.z0 > P.z && s.z <= P.z) || s.x < P.x0 || s.x > P.x1) continue;
        if (P.tipo === 'x') { P.pulso = .3; for (let i = 1; i < P.v; i++) adicionar(novo(clamp(s.x + rnd(-.35, .35), -LARG + .15, LARG - .15), P.z - .2 - Math.random() * .5, s.peso)); fxB.emitir(s.x, .7, P.z, { tam: .9, vida: .25, cor: [.5, .8, 1] }); if (st.somT <= 0) { Som.portao(true); st.somT = .12; } }
        else if (P.tipo === '+') { if (!P.usado) { P.usado = true; P.pulso = .5; for (let i = 0; i < P.v; i++) adicionar(novo(clamp(P.x + rnd(-1.2, 1.2), -LARG + .15, LARG - .15), P.z - .3 - Math.random() * .8)); P.painel.material.opacity = .12; P.rot.userData.mudar('✓', '#bfffd2', 'rgba(20,110,60,.85)'); Som.portao(true); Som.estrela(1); fx.explosao(P.x, 1, P.z, 30, { cor: [.5, 1, .6], tam: .3, tamF: .05, v0: 2, v1: 5, grav: 3, vida0: .5, vida1: .9 }); falar(0, ['Reforços!', 'Mais súditos!', 'Isso! Chegou gente!'], 1.6, 'feliz'); } }
        else { P.hp -= s.peso; P.pulso = .15; morrer(s); P.rotular(); if (st.somT <= 0) { Som.portao(false); st.somT = .1; } if (P.hp <= 0) quebrarPortao(P); falar(0, ['Ai! Portão comedor!', 'Desvia desse!', 'Cuidado, cuidado!'], 1.8, 'susto'); }
      }
      if (s.morto) continue;
      for (const Q of st.inim) if (Q.ativo && s.z <= Q.z + 1 && s.z0 > Q.z - 1.3) { Q.n -= s.peso; T.pontos += 3 * s.peso; morrer(s); Q.rotular(); fxC.emitir(s.x, .5, s.z, { cor: corRGB(0xe8203c), tam: .2, tamF: .03, vy: 2, vx: rnd(-2, 2), vz: rnd(-1, 1), grav: 8, vida: .5 }); if (st.somT <= 0) { Som.pancada(2); st.somT = .06; } if (Q.n <= 0) { Q.ativo = false; Q.rot.visible = false; estilhaco(0, 1, Q.z, 60, 0xe8203c); Som.pancada(7); st.tremor = .25; falar(0, ['Inimigos derrotados!', 'Varremos eles!'], 1.6, 'feliz'); } break; }
      if (s.morto) continue;
      for (const Lm of st.lam) if (Math.abs(s.z - Lm.z) < .5 && Math.abs(s.x - Lm.cx) < 1.25) { morrer(s); estilhaco(s.x, .6, s.z, 6, 0xe8203c); if (st.somT <= 0) { Som.portao(false); st.somT = .08; } break; }
      if (s.morto) continue;
      for (const M of st.muros) if (!M.aberto && s.z <= M.z + .55 && s.z0 > M.z - .6) {
        M.hp -= s.peso; T.pontos += 5 * s.peso; morrer(s); M.rotular(); M.mesh.position.z = Math.sin(st.t * 60) * .03;
        if (M.hp <= 0) { M.aberto = true; M.mesh.visible = false; M.rot.visible = false; estilhaco(0, .8, M.z, 70, 0xb4a9c8); estilhaco(0, 1.2, M.z, 30, 0xe8dcc0); Som.pancada(8); st.tremor = .35; Rei.reagir('feliz'); falar(0, ['Muralha no chão!', 'Tchau, muro!', 'Passamos!'], 1.8); }
        break;
      }
      const B = st.chefe;
      if (!s.morto && B && B.hp > 0 && s.z <= B.z + 1) { B.hp -= s.peso; B.flash = .12; T.pontos += 10 * s.peso; morrer(s); }
    }
    const B = st.chefe; if (B) {
      st.labT -= dt; const m = T.metas[0]; if (st.labT <= 0) { st.labT = .12; B.rotular(); const f = Math.max(0, Math.ceil(B.hp)); if (m.falta !== f) { m.falta = f; HUD.meta(m); HUD.pontos(); } }
      if (B.golpe && B.hp > 0 && st.sold.length) { B.golpeT -= dt; if (B.golpeT <= 0) golpear(B); }
    }
  }
  async function golpear(B) {
    B.golpeT = 3.2; Rei.reagir('susto'); Som.susto();
    await Anim.add(.35, k => { B.braco.rotation.x = lerp(-.3, -2.2, k); }, Ease.out || (t => t));
    await Anim.add(.12, k => { B.braco.rotation.x = lerp(-2.2, .8, k); });
    Som.pancada(10); st.tremor = .45; let n = 0, lim = 12;
    for (const s of st.sold) if (!s.morto && s.z < B.z + 5.5 && n < lim) { n += s.peso; morrer(s); }
    estilhaco(0, .4, B.z + 2.6, 50, 0xffe2b0); fx.explosao(0, .2, B.z + 2.6, 30, { cor: [1, .85, .5], tam: .5, tamF: .05, v0: 2, v1: 6, grav: 0, vida0: .3, vida1: .5 });
    await Anim.add(.5, k => { B.braco.rotation.x = lerp(.8, -.3, k); });
  }
  function ajustarContador() {
    const vivos = st.sold.reduce((a, s) => a + s.peso, 0) + st.novos.reduce((a, s) => a + s.peso, 0); st.vivos = vivos;
    if (!vivos || !st.sold.length) { contador.visible = false; return; }
    let sx = 0, zf = 1e9; for (const s of st.sold) { sx += s.x; if (s.z < zf) zf = s.z; }
    contador.visible = true; contador.position.set(sx / st.sold.length, 1.6, zf + .5); contador.userData.mudar('×' + vivos, '#fff');
  }
  function pintar() {
    const lista = st.sold; let i = 0;
    for (const s of lista) {
      if (i >= CAP) break; const e = Math.cbrt(s.peso) * 2, pulo = st.pula ? Math.abs(Math.sin(st.t * 9 + s.bob)) * .5 : Math.abs(Math.sin(st.t * 14 + s.bob)) * .07;
      dummy.position.set(s.x, pulo, s.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(e); dummy.updateMatrix();
      iCorpo.setMatrixAt(i, dummy.matrix); iCap.setMatrixAt(i, dummy.matrix); iLanca.setMatrixAt(i, dummy.matrix); iCorpo.setColorAt(i, cor(s.c)); i++;
    }
    iCorpo.count = iCap.count = iLanca.count = i;
    if (i) { iCorpo.instanceMatrix.needsUpdate = iCap.instanceMatrix.needsUpdate = iLanca.instanceMatrix.needsUpdate = true; if (iCorpo.instanceColor) iCorpo.instanceColor.needsUpdate = true; }
  }
  function derrubarChefe() {
    const B = st.chefe; st.fim = true; Rei.base('normal'); T.metas[0].falta = 0; HUD.meta(T.metas[0]); B.hp = 0; T.jogadas += Math.floor(st.vivos * .25); HUD.jogadas(); // quem sobrou da tropa também rende estrelas Som.pancada(10); st.tremor = .6;
    estilhaco(0, 2.5, B.z - 1, 80, 0x86cf5c); estilhaco(0, 3.5, B.z - 1, 40, 0xffd34d); fx.explosao(0, 3, B.z - 1, 50, { cor: [1, .9, .5], tam: .8, tamF: .05, v0: 3, v1: 9, grav: 2, vida0: .6, vida1: 1.2 });
    B.rot.visible = false; B.flash = 0; for (const m of B.mats) m.emissive.setHex(0);
    Anim.add(.9, k => { B.mesh.rotation.x = -k * 1.35; B.mesh.position.y = -.3 - k * 1.1; }, Ease.inn);
  }

  return {
    cena, cam, fx: [fx, fxC, fxB], get ativo() { return st.ativo; }, carregar, sair,
    enquadrar() {
      const a = L.tab.w / L.tab.h; cam.aspect = a; cam.fov = clamp(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(24)) / Math.min(a, 1.2)) * 180 / Math.PI, 48, 78);
      st.look = clamp((st.fimZ + 3 + st.offs[st.offs.length - 1]) * .42, -17, -9); cam.updateProjectionMatrix(); poseCam(0);
    },
    async entrada() { const f = st.fimZ; st.intro = true; await Anim.add(1.6 + st.offs.length * .3, kk => { cam.position.set(0, lerp(10, 8.2, kk), lerp(f + 14, 7.5, kk)); cam.lookAt(0, 0, lerp(f, st.look || -11, kk)); }, Ease.inOut); st.intro = false; this.enquadrar(); },
    toque(tipo, e) {
      if (!st.ativo || !T.ativo) { st.atira = st.dedo = false; return; }
      if (tipo === 'down') { Som.init(); st.atira = st.dedo = true; st.fogoT = 0; disparar(laneDe(e.clientX, e.clientY)); }
      else if (tipo === 'move') { if (st.dedo) st.alvoX = laneDe(e.clientX, e.clientY); }
      else st.atira = st.dedo = false;
    },
    recarregar() { st.vazioT = 0; Rei.parar(); },
    disparar, laneDe,
    // para os robôs de teste: onde há gente, portões, chefe
    estado() { return { sold: st.sold.length + st.novos.length, vivos: st.vivos, zs: st.sold.map(s => s.z), alvoX: st.alvoX, chefe: st.chefe && { hp: st.chefe.hp, z: st.chefe.z }, portoes: st.portoes.map(p => ({ z: p.z, x0: p.x0, x1: p.x1, tipo: p.tipo, v: p.v, hp: p.hp, aberto: p.aberto, usado: p.usado })), muros: st.muros.map(m => ({ z: m.z, hp: m.hp, aberto: m.aberto })), inim: st.inim.map(q => ({ z: q.z, n: q.n, ativo: q.ativo })), lam: st.lam.map(l => ({ z: l.z, x: l.cx ?? l.x })), off: st.off, etapa: st.etapa, base: zBase() }; },
    async festa() {
      await espera(1.1); st.pula = true;
      let n = 0;
      while (T.jogadas > 0) {
        const q = Math.min(T.jogadas, Math.max(1, Math.ceil(T.jogadasIni / 8))); T.jogadas -= q; HUD.jogadas(); T.pontos += 100 * q; HUD.pontos(); n++;
        const x = rnd(-5, 5), y = rnd(5, 9), z = st.fimZ + rnd(-2, 6), c = corRGB(pega(COR_HEX)); Som.estrela(n % 3);
        fx.explosao(x, y, z, 50, { cor: c, tam: .6, tamF: .1, v0: 2, v1: 6, grav: 2, vida0: .8, vida1: 1.4 }); fxB.emitir(x, y, z, { tam: 3, vida: .4, cor: c }); await espera(.25);
      }
      await espera(.5);
    },
    update(dt) {
      if (!st.ativo) return; st.t += dt; st.somT -= dt; st.fala -= dt;
      const B = st.chefe, ligado = T.ativo && !pausado() && !st.fim;
      if (ligado) {
        if (st.atira) { st.fogoT += dt; while (st.fogoT >= 1 / TAXA) { st.fogoT -= 1 / TAXA; if (!disparar(st.alvoX)) { st.atira = false; break; } } }
        passos(dt);
        st.sold = st.sold.filter(s => !s.morto); for (const s of st.novos) st.sold.push(s); st.novos = [];
        if (B && B.hp <= 0 && !st.fim) { derrubarChefe(); Jogo.vencer(); }
        else if (T.jogadas <= 0 && !st.sold.length) { st.vazioT += dt; if (st.vazioT > .7) { st.vazioT = -99; Jogo.perder(); } } else if (st.vazioT > -50) st.vazioT = 0;
        if (B && B.hp > 0 && B.hp < B.hp0 * .3 && !st.quase) { st.quase = true; falar(0, 'Quase lá! Mais um pouco!', 2, 'feliz'); }
        if (B && B.hp >= B.hp0 * .3) st.quase = false;
      }
      { const bz = zBase() + 2.5; for (const P of st.portoes) if (P.z > bz) P.rot.visible = false; for (const M of st.muros) if (M.z > bz) M.rot.visible = false; for (const Q of st.inim) if (Q.z > bz) Q.rot.visible = false; }
      for (const P of st.portoes) if (P.pulso > 0) { P.pulso -= dt; P.mesh.scale.y = 1 + Math.max(0, P.pulso) * .5; }
      if (B) { B.mesh.position.x = Math.sin(st.t * .8) * .05; if (!st.fim) B.mesh.scale.y = 1.5 + Math.sin(st.t * 2) * .03; if (B.flash > 0) { B.flash -= dt; for (const m of B.mats) m.emissive.setHex(B.flash > 0 ? 0x992200 : 0); } }
      const tx = st.alvoX; quartel.position.x = lerp(quartel.position.x, tx, Math.min(1, dt * 14)); guia.position.x = quartel.position.x; quartel.rotation.y += dt * 2; quartel.scale.setScalar(1 + Math.sin(st.t * 6) * .06);
      if (st.tremor > 0) st.tremor -= dt;
      // próxima etapa: quando a cabeça da tropa passa do fim da etapa, a câmera avança e o quartel anda junto
      if (ligado && st.etapa < st.offs.length - 1 && !st.pan && st.sold.length) { let fr = 1e9; for (const s of st.sold) if (s.z < fr) fr = s.z; if (fr < zBase() - ETAPA + 1.5) { st.pan = true; const o0 = st.off, o1 = st.offs[++st.etapa]; Som.especial(); Anim.add(1.1, k => { st.off = lerp(o0, o1, k); }, Ease.inOut).then(() => { st.pan = false; }); } }
      quartel.position.z = zBase() + .3; poseCam(dt);
      { const lst = st.inim; let n = 0; for (const Q of lst) if (Q.ativo) { const m = Math.min(40, Math.ceil(Q.n)), cols = 8; for (let i = 0; i < m; i++) { const c = i % cols, r = Math.floor(i / cols), x = (c - (cols - 1) / 2) * (LARG * 2 / cols) * .9 + Math.sin(st.t * 3 + i) * .04, z = Q.z - r * .55, y = Math.abs(Math.sin(st.t * 5 + i * 1.7)) * .08; dummy.position.set(x, y, z); dummy.rotation.set(0, Math.PI, 0); dummy.scale.setScalar(2); dummy.updateMatrix(); iEC.setMatrixAt(n, dummy.matrix); iEK.setMatrixAt(n, dummy.matrix); iEL.setMatrixAt(n, dummy.matrix); n++; } } iEC.count = iEK.count = iEL.count = n; iEC.instanceMatrix.needsUpdate = iEK.instanceMatrix.needsUpdate = iEL.instanceMatrix.needsUpdate = true; }
      for (const Lm of st.lam) { Lm.cx = Lm.x + Math.sin(st.t * 1.6 + Lm.ang) * Lm.mov; Lm.mesh.position.x = Lm.cx; Lm.mesh.rotation.z -= dt * 9; }
      pintar(); ajustarContador(); fx.tick(dt); fxC.tick(dt); fxB.tick(dt);
    },
  };
})();
