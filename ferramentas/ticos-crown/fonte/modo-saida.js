'use strict';
// Modo 9: Saída Real. Pátio do castelo lotado de carroças, dragões e cavaleiros, todos virados para algum lado. Toque num veículo
// para ele sair: se o caminho estiver livre ele vai embora, se não, buzina e o que está na frente fica vermelho. Libere a carruagem
// real (com o Rei Minhoca dentro) antes de acabarem os toques. Regras no nucleo-saida.js; pátios criados por gera-saida.mjs.
const Saida = (() => {
  const U = NucleoSaida;
  const cena = new THREE.Scene(); cena.environment = ENV;
  const cam = new THREE.PerspectiveCamera(40, 1, .1, 300);
  cena.add(new THREE.HemisphereLight(0xfff4e0, 0x6a8a5a, 1.2));
  { const s = new THREE.DirectionalLight(0xfff0d8, 2.3); s.position.set(-4, 12, 6); cena.add(s); const c = new THREE.DirectionalLight(0xb0c8ff, .6); c.position.set(6, 5, -8); cena.add(c); }
  const fx = new Particulas(cena, 900, TEX_PONTO), fxC = new Particulas(cena, 900, TEX_CACO, false), fxB = new Particulas(cena, 300, TEX_BRILHO);
  const MV = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...o });
  const G = new THREE.Group(); cena.add(G);
  const CORES = [0xe8453c, 0x3a7bff, 0x2fbf6a, 0xff9a2a, 0xa95cf0, 0xff6fb0, 0x20c4d0, 0xf0d040];
  const MAT_ROD = MV(0x3a2a24), MAT_CREME = MV(0xfff0d0), MAT_PELE = MV(0xffd2b0);

  // cenário: cada fase tem o seu tema (céu, chão, pátio e enfeites em volta)
  const TEMAS = {
    reino: { top: 0x58b0ff, hor: 0xffe2b8, chao: '#6cc24a', p1: '40,110,30', p2: '160,220,110', patio: '#e4d3ad', borda: '#b4a074', enf: 'arvore', c1: 0x3a9a3a, c2: 0x5a3a1a, part: [1, 1, .7], luz: 0xfff4e0, solo: 0x6a8a5a },
    outono: { top: 0x7aa8e0, hor: 0xffd0a0, chao: '#b0883a', p1: '120,70,20', p2: '230,180,80', patio: '#d8c090', borda: '#a88850', enf: 'arvore', c1: 0xe0701a, c2: 0x5a3a1a, part: [1, .6, .2], luz: 0xffe8c8, solo: 0x8a6a3a },
    deserto: { top: 0x58b8ff, hor: 0xfff0b0, chao: '#e8c878', p1: '190,150,70', p2: '255,230,150', patio: '#f0dca8', borda: '#c8a860', enf: 'cacto', c1: 0x3aa04a, c2: 0x3aa04a, part: [1, .9, .6], luz: 0xfff0d0, solo: 0xc8a060 },
    neve: { top: 0x8ac0f0, hor: 0xf0f8ff, chao: '#f4f8ff', p1: '180,200,230', p2: '255,255,255', patio: '#dce8f4', borda: '#98b0c8', enf: 'pinheiro', c1: 0x2a7a58, c2: 0x5a3a1a, part: [1, 1, 1], luz: 0xe8f4ff, solo: 0x9ab0d0 },
    vulcao: { top: 0x3a1a1a, hor: 0xff8a3a, chao: '#3a2622', p1: '20,10,10', p2: '120,50,30', patio: '#8a6a5a', borda: '#4a3228', enf: 'rocha', c1: 0x4a3a3a, c2: 0x4a3a3a, part: [1, .5, .1], luz: 0xffd0b0, solo: 0x5a2a1a },
    noite: { top: 0x0a1040, hor: 0x4a4a9a, chao: '#2a5a4a', p1: '10,40,30', p2: '70,130,110', patio: '#8a8aa8', borda: '#4a4a68', enf: 'pinheiro', c1: 0x1a4a4a, c2: 0x2a1a2a, part: [.8, 1, .5], luz: 0xb0b8ff, solo: 0x2a3a5a },
  };
  const skyGeo = new THREE.SphereGeometry(150, 24, 12), skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false }), sky = new THREE.Mesh(skyGeo, skyMat); cena.add(sky);
  const chaoMat = new THREE.MeshStandardMaterial({ roughness: .95 }); const chao = new THREE.Mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), chaoMat); chao.position.y = -.35; cena.add(chao);
  const luzHemi = cena.children.find(o => o.isHemisphereLight);
  const cacheC = {};
  function temaCenario(nome) {
    const tm = TEMAS[nome] || TEMAS.reino; luzHemi.color.setHex(tm.luz); luzHemi.groundColor.setHex(tm.solo);
    const a = skyGeo.attributes.position, c = new THREE.Color(), cTop = new THREE.Color(tm.top), cHor = new THREE.Color(tm.hor), cor = [];
    for (let i = 0; i < a.count; i++) { const k = clamp(a.getY(i) / 150, 0, 1); c.copy(cHor).lerp(cTop, Math.pow(k, .6)); cor.push(c.r, c.g, c.b); } skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    const key = nome in TEMAS ? nome : 'reino'; if (!cacheC[key]) { const tg = texCanvas(128, 128, (x, w, h) => { x.fillStyle = tm.chao; x.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? tm.p1 : tm.p2},.25)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 4); } }); tg.wrapS = tg.wrapT = THREE.RepeatWrapping; tg.repeat.set(40, 40); cacheC[key] = tg; }
    chaoMat.map = cacheC[key]; chaoMat.needsUpdate = true; return tm;
  }
  // enfeites em volta do pátio: árvores/cactos/pinheiros/rochas (instanciados) e 4 torres nos cantos
  function enfeites(tm, N) {
    const pts = []; let s = N * 97 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) { const a = r() * 6.283, rr = N / 2 * 1.42 + 2.2 + r() * 12; pts.push([Math.cos(a) * rr, Math.sin(a) * rr, 1.1 + r() * 1.1]); }
    const copa = tm.enf === 'cacto' ? new THREE.CapsuleGeometry(.22, .9, 4, 8) : tm.enf === 'pinheiro' ? new THREE.ConeGeometry(.7, 1.9, 8) : tm.enf === 'rocha' ? new THREE.DodecahedronGeometry(.8, 0) : new THREE.SphereGeometry(.8, 10, 8);
    const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .16, .9, 6), MV(tm.c2), pts.length), cp = new THREE.InstancedMesh(copa, MV(tm.c1, tm.enf === 'rocha' ? { emissive: 0xff3a00, emissiveIntensity: .25 } : {}), pts.length), d = new THREE.Object3D();
    pts.forEach(([x, z, k], i) => { const alt = tm.enf === 'cacto' ? .6 : tm.enf === 'rocha' ? .3 : .95; d.position.set(x, -.35 + (tm.enf === 'rocha' ? 0 : .45 * k), z); d.rotation.set(0, i, 0); d.scale.setScalar(tm.enf === 'rocha' ? 0.001 : k); d.updateMatrix(); tr.setMatrixAt(i, d.matrix); d.position.y = -.35 + (tm.enf === 'cacto' ? .85 * k : tm.enf === 'rocha' ? .3 * k : (.9 + .55) * k); d.scale.setScalar(k * (tm.enf === 'rocha' ? 1.1 : 1)); d.updateMatrix(); cp.setMatrixAt(i, d.matrix); });
    tr.frustumCulled = cp.frustumCulled = false; G.add(tr, cp);
    const torres = []; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = new THREE.Group(), x = sx * (N / 2 + 1.1), z = sz * (N / 2 + 1.1); const corpo = new THREE.Mesh(cil(.55, .65, 2.6, 12), MV(0xcfc6e0)); corpo.position.y = .95; const teto = new THREE.Mesh(new THREE.ConeGeometry(.78, 1, 12), MV(0xd8203c)); teto.position.y = 2.75; const ban = new THREE.Mesh(new THREE.PlaneGeometry(.45, .3), MV(0xffd34d, { side: THREE.DoubleSide })); ban.position.set(.3, 3.45, 0); g.add(corpo, teto, ban); g.position.set(x, -.35, z); G.add(g); torres.push({ x, z, ban }); }
    return torres;
  }

  // ---------- veículos ----------
  const cil = (r1, r2, h, seg = 12) => new THREE.CylinderGeometry(r1, r2, h, seg);
  function rodas(g, xs, zs, r) { for (const x of xs) for (const z of zs) { const w = new THREE.Mesh(cil(r, r, .1, 14).rotateX(Math.PI / 2), MAT_ROD); w.position.set(x, r, z); g.add(w); const h = new THREE.Mesh(cil(r * .45, r * .45, .12, 8).rotateX(Math.PI / 2), MAT.ouro); h.position.set(x, r, z); g.add(h); } }
  function seta(g, x, y) { const s = new THREE.Mesh(new THREE.ConeGeometry(.13, .34, 3).rotateZ(-Math.PI / 2), MAT.ouro); s.position.set(x, y, 0); g.add(s); }
  function modelo(t, l, cor) {
    let g = new THREE.Group(); const raiz = g, main = MV(cor), mats = [main];
    if (t === 'carroca') {
      const corpo = new THREE.Mesh(new THREE.BoxGeometry(l * .86, .3, .66), MV(0x9a5a2a)); corpo.position.y = .4; g.add(corpo);
      const toldo = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, l * .66, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), main); toldo.position.set(-.05, .55, 0); g.add(toldo);
      rodas(g, [-l * .28, l * .28], [-.36, .36], .22); const lan = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), MAT.ouro); lan.position.set(l * .45, .55, .2); g.add(lan); seta(g, l * .28, .98);
    } else if (t === 'dragao') {
      const g0 = g; g = new THREE.Group(); g0.add(g); g.position.x = -.22; // cabeça e focinho não passam da borda da casa
      const n = l * 2 - 1; for (let i = 0; i < n; i++) { const k = i / (n - 1), r = lerp(.19, .33, 1 - Math.abs(k - .35) * 1.2), b = new THREE.Mesh(new THREE.SphereGeometry(Math.max(.16, r), 12, 10), main); b.position.set(-l / 2 + .5 + k * (l - 1.2), .38, 0); g.add(b); if (i % 2 === 0) { const e = new THREE.Mesh(new THREE.ConeGeometry(.07, .18, 5), MAT_CREME); e.position.set(b.position.x, .38 + r + .05, 0); g.add(e); } }
      const cab = new THREE.Mesh(new THREE.SphereGeometry(.36, 14, 12), main); cab.position.set(l / 2 - .22, .5, 0); g.add(cab);
      const foc = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), main); foc.scale.set(1.2, .8, 1); foc.position.set(l / 2 + .1, .44, 0); g.add(foc);
      for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), MAT_CREME); o.position.set(l / 2 - .05, .62, s * .2); g.add(o); const p = new THREE.Mesh(new THREE.SphereGeometry(.035, 6, 5), MV(0x111111)); p.position.set(l / 2 + .0, .62, s * .24); g.add(p); const h = new THREE.Mesh(new THREE.ConeGeometry(.06, .22, 6), MAT_CREME); h.position.set(l / 2 - .3, .85, s * .15); g.add(h); const asa = new THREE.Mesh(new THREE.ConeGeometry(.28, .6, 3), MV(0xf5c0e0, { side: THREE.DoubleSide })); asa.position.set(-.05, .62, s * .34); asa.rotation.set(s * .9, 0, 0); g.add(asa); }
      seta(g, l / 2 - .62, .95);
    } else if (t === 'cavalo') {
      const corpo = new THREE.Mesh(new THREE.BoxGeometry(l * .62, .34, .42), MV(0xf4f0e8)); corpo.position.set(-.02, .6, 0); g.add(corpo);
      for (const x of [-.32, .3]) for (const z of [-.14, .14]) { const p = new THREE.Mesh(cil(.045, .04, .45, 6), MV(0xe8e0d0)); p.position.set(x, .24, z); g.add(p); }
      const pesc = new THREE.Mesh(new THREE.BoxGeometry(.2, .46, .22), MV(0xf4f0e8)); pesc.position.set(l * .33, .85, 0); pesc.rotation.z = -.5; g.add(pesc);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(.34, .2, .2), MV(0xf4f0e8)); cab.position.set(l * .33 + .22, 1.0, 0); cab.rotation.z = -.2; g.add(cab);
      const cauda = new THREE.Mesh(new THREE.ConeGeometry(.08, .4, 6), MV(0x6a4a2a)); cauda.position.set(-l * .33, .55, 0); cauda.rotation.z = 2.2; g.add(cauda);
      const tor = new THREE.Mesh(cil(.13, .17, .38, 10), main); tor.position.set(-.05, .99, 0); g.add(tor);
      const el = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), MAT.prata); el.position.set(-.05, 1.28, 0); g.add(el); const pl = new THREE.Mesh(new THREE.ConeGeometry(.06, .22, 6), main); pl.position.set(-.05, 1.46, 0); g.add(pl);
      const esc = new THREE.Mesh(new THREE.BoxGeometry(.06, .3, .22), main); esc.position.set(-.05, .95, .27); g.add(esc); seta(g, l * .1, 1.7);
    } else { // carruagem real
      const corpo = new THREE.Mesh(new THREE.BoxGeometry(l * .86, .4, .72), MAT.ouro); corpo.position.y = .45; g.add(corpo);
      const telhado = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, l * .62, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), MV(0xd8203c)); telhado.position.set(-.05, .68, 0); g.add(telhado);
      const rei = new THREE.Mesh(new THREE.SphereGeometry(.2, 12, 10), MAT_PELE); rei.position.set(-.05, .78, 0); g.add(rei); const co = new THREE.Mesh(cil(.14, .1, .1, 6), MAT.ouro); co.position.set(-.05, 1.0, 0); g.add(co);
      const cor2 = new THREE.Mesh(cil(.1, .06, .22, 6), MAT.ouro); cor2.position.set(-.05, 1.2, 0); g.add(cor2);
      rodas(g, [-l * .28, l * .28], [-.42, .42], .27); for (const s of [-1, 1]) { const lan = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0a0, toneMapped: false })); lan.position.set(l * .45, .55, s * .25); g.add(lan); }
      seta(g, l * .3, 1.1);
    }
    raiz.userData.mats = mats; return raiz;
  }

  const st = { ativo: false, N: 5, vs: [], e: null, real: -1, nv: null, t: 0, ocioso: 0, dica: null, fim: false, fala: 0, vez: 0, tm: TEMAS.reino, torres: [] };
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const mundoX = cx => cx - st.N / 2 + .5, mundoZ = cy => cy - st.N / 2 + .5;
  function limpar() { for (const o of [...G.children]) G.remove(o); st.vs = []; st.e = null; }
  function carregar(nv) {
    limpar(); st.ativo = true; st.fim = false; st.t = 0; st.ocioso = 0; st.dica = null; st.nv = nv; st.N = nv.n; const N = st.N; st.tm = temaCenario(nv.tema); st.torres = enfeites(st.tm, N);
    const e = U.criar(N, nv.veic.map(([t, x, y, l, eixo, d]) => ({ t, x, y, l, h: eixo === 'h', d }))); st.e = e; st.real = e.v.findIndex(q => q.t === 'real');
    // pátio
    const tp = texCanvas(128, 128, (x, w, h) => { x.fillStyle = st.tm.patio; x.fillRect(0, 0, w, h); x.strokeStyle = st.tm.borda; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '90,70,40'},.09)`; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
    tp.wrapS = tp.wrapT = THREE.RepeatWrapping; tp.repeat.set(N, N);
    const patio = new THREE.Mesh(new THREE.BoxGeometry(N, .3, N), new THREE.MeshStandardMaterial({ map: tp, roughness: .85 })); patio.position.y = -.17; G.add(patio);
    const moldura = new THREE.Mesh(new THREE.BoxGeometry(N + .4, .22, N + .4), MAT.ouro); moldura.position.y = -.32; G.add(moldura);
    for (const q of e.v) {
      const cor = q.t === 'real' ? 0xffc83a : CORES[(q.x * 3 + q.y * 5 + q.l) % CORES.length], m = modelo(q.t, q.l, cor), cs = U.celulas(q), cx = cs.reduce((a, c) => a + c[0], 0) / q.l, cy = cs.reduce((a, c) => a + c[1], 0) / q.l;
      m.position.set(mundoX(cx), 0, mundoZ(cy)); m.rotation.y = q.h ? (q.d > 0 ? 0 : Math.PI) : (q.d > 0 ? -Math.PI / 2 : Math.PI / 2); m.scale.setScalar(.98);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(q.h ? q.l * .96 : .9, .7, q.h ? .9 : q.l * .96), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(mundoX(cx), .35, mundoZ(cy)); hit.userData.id = q.id; G.add(hit);
      G.add(m); st.vs.push({ id: q.id, m, hit, mats: m.userData.mats, cx, cy, hl: 0, move: false, x0: m.position.x, z0: m.position.z });
    }
    T.jogadas = T.jogadasIni = nv.toques; T.pontos = 0; T.modo = 'sai'; T.ocupado = false; T.metas = [{ t: 'carruagem', n: 1, falta: 1 }];
  }
  function sair() { st.ativo = false; limpar(); }
  const falar = (txt, t = 1.8, reacao) => { if (st.fala > 0) return; st.fala = 2.4; if (reacao) Rei.reagir(reacao); Jogo.balao(Array.isArray(txt) ? pega(txt) : txt, t); };
  const NOME = { carroca: 'a carroça', dragao: 'o dragão', cavalo: 'o cavaleiro', real: 'a carruagem real' };

  async function tocar(id) {
    if (!st.ativo || !T.ativo || st.fim) return false; const e = st.e, q = e.v[id], v = st.vs[id]; if (!q.vivo || v.move) return false; Som.init(); st.ocioso = 0; st.dica = null;
    const bl = U.bloqueadores(e, q), livres0 = new Set(e.v.filter(z => z.vivo && !U.bloqueadores(e, z).length).map(z => z.id));
    if (bl.length) { // buzina e treme; quem bloqueia fica vermelho
      Som.nao(); Som.buzina(id % 4); const dx = q.h ? q.d : 0, dz = q.h ? 0 : q.d, bx = v.m.position.x, bz = v.m.position.z;
      Anim.add(.3, k => { const o = Math.sin(k * Math.PI) * .18; v.m.position.x = bx + dx * o; v.m.position.z = bz + dz * o; v.m.rotation.z = Math.sin(k * 30) * .04 * (1 - k); });
      for (const b of bl) { st.vs[b].hl = .6; const bq = e.v[b]; fxB.emitir(mundoX(st.vs[b].cx), 1.2, mundoZ(st.vs[b].cy), { tam: 1.2, vida: .4, cor: [1, .2, .2] }); }
      st.vez++; if (st.vez % 3 === 1) falar([`Bloqueado por ${NOME[e.v[bl[0]].t]}!`, 'Sem passagem! Tente outro.', 'Olhe o que está na frente!'], 1.8, 'susto'); return false;
    }
    // livre: sai do pátio
    U.sair(e, id); v.move = true; T.jogadas--; HUD.jogadas(); T.pontos += 50; HUD.pontos(); Som.buzina(id % 4 + 4); Som.pop();
    for (const z of e.v) if (z.vivo && !st.vs[z.id].move && !U.bloqueadores(e, z).length && !(livres0 && livres0.has(z.id))) { const vz = st.vs[z.id]; vz.vd = .7; fxB.emitir(mundoX(vz.cx), 1.1, mundoZ(vz.cy), { tam: 1.4, vida: .45, cor: [.3, 1, .4] }); }
    const rest = U.caminho(e, q).length + q.l + 2, dir = q.d, eixo = q.h ? 'x' : 'z', p0 = v.m.position[eixo], dur = .3 + rest * .07;
    if (q.t === 'real') { Rei.reagir('combo'); Som.uau(); }
    let pt = 0; await Anim.add(dur, k => { v.m.position[eixo] = p0 + dir * rest * k; v.m.position.y = Math.abs(Math.sin(k * rest * 2.2)) * .05; pt += 1; if (pt % 3 === 0) fxC.emitir(v.m.position.x - (q.h ? dir * q.l * .4 : 0), .1, v.m.position.z - (q.h ? 0 : dir * q.l * .4), { cor: [.9, .85, .7], tam: .25, tamF: .05, vy: .8, vx: rnd(-.4, .4), vz: rnd(-.4, .4), vida: .4 }); }, Ease.inn);
    G.remove(v.m);
    if (q.t === 'real') { st.fim = true; const ex = (T.jogadasIni - T.jogadas) - st.nv.otimo; T.jogadas = ex <= 0 ? T.jogadasIni : ex === 1 ? Math.ceil(T.jogadasIni * .2) : 0; /* estrelas: toques usados vs mínimo */ T.metas[0].falta = 0; HUD.meta(T.metas[0]); fx.explosao(0, 1.5, 0, 70, { cor: [1, .9, .4], tam: .6, tamF: .05, v0: 3, v1: 8, grav: 3, vida0: .8, vida1: 1.4 }); Jogo.vencer(); }
    else if (T.jogadas <= 0 && !st.fim) { st.fim = true; falar('Acabaram os toques!', 2, 'susto'); await espera(.8); Jogo.perder(); }
    else if (!st.fim) { const bl2 = U.bloqueadores(e, e.v[st.real]); if (bl2.length === 1 && e.v.filter(z => z.vivo).length > 1) falar('Falta pouco! Só mais um!', 1.6, 'feliz'); }
    return true;
  }

  return {
    cena, cam, fx: [fx, fxC, fxB], get ativo() { return st.ativo; }, carregar, sair,
    enquadrar() {
      if (!st.e) return; const a = L.tab.w / L.tab.h, tg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); cam.aspect = a; const N = st.N;
      const dV = (N * 1.15 / .74) / (2 * tg) * .86, dH = (N * 1.2) / (2 * tg * a), d = Math.max(dV, dH) + 1.2;
      cam.position.set(0, d * .86, d * .5); cam.lookAt(0, 0, 0); cam.clearViewOffset(); cam.setViewOffset(L.tab.w, L.tab.h, 0, L.tab.h * .09, L.tab.w, L.tab.h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
    async entrada() {
      for (const v of st.vs) v.m.scale.setScalar(.01);
      await Promise.all(st.vs.map((v, i) => espera(i * .06).then(() => Anim.add(.35, k => v.m.scale.setScalar(Math.max(.01, .98 * k)), Ease.back))));
    },
    toque(tipo, e) {
      if (tipo !== 'down' || !st.ativo || !T.ativo || st.fim) return; Som.init();
      ndc.set((e.clientX - L.tab.x) / L.tab.w * 2 - 1, -((e.clientY - L.tab.y) / L.tab.h * 2 - 1)); rc.setFromCamera(ndc, cam);
      const hits = rc.intersectObjects(st.vs.filter(v => st.e.v[v.id].vivo).map(v => v.hit), false); if (hits.length) tocar(hits[0].object.userData.id);
    },
    tocar, recarregar() { st.fim = false; Rei.parar(); },
    tela(id) { const v = st.vs[id]; if (!v) return null; const p = new THREE.Vector3(v.m.position.x, .35, v.m.position.z).project(cam); return [L.tab.x + (p.x + 1) / 2 * L.tab.w, L.tab.y + (1 - p.y) / 2 * L.tab.h]; },
    melhor() { return U.proximo(st.e, st.real); },
    estado() { const e = st.e; return { vivos: e.v.filter(q => q.vivo).map(q => q.id), real: st.real, fim: st.fim, toques: T.jogadas, otimo: st.nv.otimo }; },
    async festa() {
      await espera(.6); let n = 0;
      while (T.jogadas > 0) { const q = Math.min(T.jogadas, Math.max(1, Math.ceil(T.jogadasIni / 6))); T.jogadas -= q; HUD.jogadas(); T.pontos += 100 * q; HUD.pontos(); n++; const x = rnd(-4, 4), y = rnd(3, 7), z = rnd(-4, 2), c = corRGB(pega(COR_HEX)); Som.estrela(n % 3); fx.explosao(x, y, z, 50, { cor: c, tam: .6, tamF: .1, v0: 2, v1: 6, grav: 2, vida0: .8, vida1: 1.4 }); await espera(.25); }
      await espera(.4);
    },
    update(dt) {
      if (!st.ativo || !st.e) return; st.t += dt; st.fala -= dt;
      for (const v of st.vs) { if (v.hl > 0) { v.hl -= dt; const k = v.hl > 0 ? .7 : 0; for (const m of v.mats) m.emissive.setRGB(k, 0, 0); } else if (v.vd > 0) { v.vd -= dt; const k = v.vd > 0 ? v.vd : 0; for (const m of v.mats) m.emissive.setRGB(0, k * .8, k * .2); } }
      for (const tw of st.torres) tw.ban.rotation.y = Math.sin(st.t * 3 + tw.x) * .5;
      if (Math.random() < .5) { const a = Math.random() * 6.283, rr = st.N * .5 + Math.random() * 8, pc = st.tm.part; fxC.emitir(Math.cos(a) * rr, 4 + Math.random() * 3, Math.sin(a) * rr, { cor: pc, tam: .12, tamF: .08, vy: -.7 - Math.random() * .6, vx: Math.random() - .5, vz: Math.random() - .5, vida: 3.5, arr: .2 }); }
      if (T.ativo && !st.fim && !pausado()) { st.ocioso += dt; if (st.ocioso > 8 && !st.dica) { st.dica = U.proximo(st.e, st.real); if (st.dica !== null) falar('Que tal este veículo?', 2.2, 'aceno'); } }
      if (st.dica !== null) { const v = st.vs[st.dica]; if (v && st.e.v[st.dica].vivo && !v.move) { const k = .5 + .5 * Math.sin(st.t * 8); v.m.scale.setScalar(.98 + k * .06); for (const m of v.mats) m.emissive.setRGB(.5 * k, .4 * k, 0); } }
      fx.tick(dt); fxC.tick(dt); fxB.tick(dt);
    },
  };
})();
