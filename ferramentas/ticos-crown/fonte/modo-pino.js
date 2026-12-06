'use strict';
// Modo 7: Puxe o Pino. O castelo visto em corte: pinos dourados seguram ouro, lava, água e monstros. Toque num pino para
// puxar: o que estava preso cai (regras no nucleo-pino.js). Leve o ouro até o Rei Minhoca, sem deixar lava ou monstro chegar
// nele. Lava + água vira obsidiana. Parado por 10 s, um pino começa a brilhar (dica calculada pelo próprio motor).
const Pino = (() => {
  const P = PinoNucleo, { VAZIO, PAREDE, OURO, LAVA, AGUA, MONSTRO, OBS } = P;
  const cena = new THREE.Scene(); cena.environment = ENV;
  const cam = new THREE.PerspectiveCamera(38, 1, .1, 300);
  cena.add(new THREE.HemisphereLight(0xfff0e0, 0x4a3a7a, 1.15));
  { const s = new THREE.DirectionalLight(0xfff0d8, 2.2); s.position.set(-3, 8, 12); cena.add(s); const c = new THREE.DirectionalLight(0xffb070, .8); c.position.set(6, -2, 8); cena.add(c); }
  const fx = new Particulas(cena, 1200, TEX_PONTO), fxC = new Particulas(cena, 600, TEX_CACO, false), fxB = new Particulas(cena, 300, TEX_BRILHO);
  const STEP = .075; // segundos por passo da simulação
  const MV = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const G = new THREE.Group(); cena.add(G);

  // fundo: parede de pedra escura do castelo
  // temas: cada fase tem o seu cenário (castelo, masmorra, gelo, deserto, vulcao, ceu)
  const TEMAS = {
    castelo: { fundo: '#2f2058', linha: '#3d2c70', hemi: [0xfff0e0, 0x4a3a7a], pedra: '#9b93b4', borda: '#6b6388', tocha: 0xffa030 },
    masmorra: { fundo: '#16301f', linha: '#224a30', hemi: [0xe8ffe8, 0x1a3a2a], pedra: '#7f9a86', borda: '#4a6a56', tocha: 0x70ff90 },
    gelo: { fundo: '#1d3a66', linha: '#2d5a96', hemi: [0xe8f4ff, 0x3a5a9a], pedra: '#bfdcf0', borda: '#7fa8c8', tocha: 0x90d8ff },
    deserto: { fundo: '#6a4a22', linha: '#8a6a34', hemi: [0xfff0c8, 0x8a6a3a], pedra: '#d8b878', borda: '#a88848', tocha: 0xffb030 },
    vulcao: { fundo: '#3a1410', linha: '#5a2018', hemi: [0xffe0c8, 0x6a2a1a], pedra: '#8a6a64', borda: '#5a3a34', tocha: 0xff4a20 },
    ceu: { fundo: '#3a5a9a', linha: '#5a7ab8', hemi: [0xffffff, 0x8aa8d8], pedra: '#ece4f4', borda: '#b8a8d0', tocha: 0xffd070 },
  };
  const cacheTex = {};
  function texTema(nome) {
    return cacheTex[nome] || (cacheTex[nome] = (() => {
      const tm = TEMAS[nome];
      const f = texCanvas(128, 128, (x, w, h) => { x.fillStyle = tm.fundo; x.fillRect(0, 0, w, h); x.strokeStyle = tm.linha; x.lineWidth = 3; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) x.strokeRect(c * 32 + (r % 2) * 16 - 16, r * 32, 32, 32); });
      f.wrapS = f.wrapT = THREE.RepeatWrapping; f.repeat.set(15, 15);
      const p = texCanvas(64, 64, (x, w, h) => { x.fillStyle = tm.pedra; x.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '40,30,70'},.14)`; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); } x.strokeStyle = tm.borda; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, h - 3); });
      return { f, p };
    })());
  }
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: texTema('castelo').f, roughness: 1 })); fundo.position.z = -1.2; cena.add(fundo);
  const MAT_PAREDE = new THREE.MeshStandardMaterial({ map: texTema('castelo').p, roughness: .9 });
  const hemi = cena.children.find(o => o.isHemisphereLight);
  function aplicarTema(nome) { const tm = TEMAS[nome] || TEMAS.castelo, t = texTema(TEMAS[nome] ? nome : 'castelo'); fundo.material.map = t.f; fundo.material.needsUpdate = true; MAT_PAREDE.map = t.p; MAT_PAREDE.needsUpdate = true; hemi.color.setHex(tm.hemi[0]); hemi.groundColor.setHex(tm.hemi[1]); return tm; }
  const MAT_OBS = new THREE.MeshStandardMaterial({ color: 0x1a1426, metalness: .6, roughness: .25, envMapIntensity: 1.4 });
  const MAT_OURO = new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: .2, envMapIntensity: 1.6, emissive: 0x8a5a00, emissiveIntensity: .5 });
  const MAT_LAVA = new THREE.MeshStandardMaterial({ color: 0xff5a10, emissive: 0xff3a00, emissiveIntensity: 1.4, roughness: .5 });
  const MAT_AGUA = new THREE.MeshPhysicalMaterial({ color: 0x3aa8ff, emissive: 0x1060c0, emissiveIntensity: .35, roughness: .1, transparent: true, opacity: .82, clearcoat: 1 });
  const MAT_MON = MV(0x6bd04a), MAT_OLHO = MV(0xffffff), MAT_PUPILA = MV(0x111111);

  const st = { ativo: false, e: null, W: 0, H: 0, im: {}, pinos: [], rei: null, cx: 0, tAcc: 0, t: 0, ocioso: 0, dicaId: null, dicaVista: false, fim: false, fala: 0, quieto: 0, alerta: 0, perdeuT: 0, pulo: 0, nv: null, tochas: [], pilha: null, nPilha: 0, tremor: 0, camD: 10, tm: null, comboT: 0, comboN: 0 };
  const dummy = new THREE.Object3D(), rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const celXY = (i) => { const x = i % st.W, y = (i / st.W) | 0; return [x + .5 - st.W / 2, st.H - y - .5]; };

  function malha(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; G.add(m); return m; }
  function limpar() { for (const o of [...G.children]) G.remove(o); st.pinos = []; st.im = {}; st.rei = null; st.e = null; st.tochas = []; st.pilha = null; }

  function criarRei() {
    const g = new THREE.Group(), azul = MV(0x2a5bd8), pele = MV(0xffd2b0), vermelho = MV(0xd8203c, { side: THREE.DoubleSide });
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(.38, .46, .8, 14), azul); corpo.position.y = .8;
    const cinto = new THREE.Mesh(new THREE.TorusGeometry(.43, .06, 8, 20).rotateX(Math.PI / 2), MAT_OURO); cinto.position.y = .85;
    const capa = new THREE.Mesh(new THREE.BoxGeometry(.9, 1, .08), vermelho); capa.position.set(0, .85, -.42);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 12), pele); cab.position.y = 1.5;
    const cabelo = new THREE.Mesh(new THREE.SphereGeometry(.44, 16, 8, 0, 6.283, 0, 1.2), MV(0xff9a30)); cabelo.position.y = 1.55;
    const coroa = new THREE.Mesh(new THREE.CylinderGeometry(.3, .24, .22, 6), MAT_OURO); coroa.position.set(.05, 2, 0); coroa.rotation.z = .2;
    const olho = x => { const o = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), MAT_PUPILA); o.position.set(x, 1.52, .38); return o; };
    const boca = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), MV(0xc03030)); boca.position.set(0, 1.36, .39); boca.scale.set(1.4, .8, .6);
    const pe = x => { const o = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), MV(0x6a3a1a)); o.position.set(x, .22, .08); o.scale.set(1, .6, 1.3); return o; };
    const braco = x => { const o = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .6, 8), azul); o.position.set(x, .85, 0); o.rotation.z = x * -.6; return o; };
    g.add(corpo, cinto, capa, cab, cabelo, coroa, olho(-.15), olho(.15), boca, pe(-.2), pe(.2), braco(-.5), braco(.5)); g.userData.cab = cab; g.userData.boca = boca; return g;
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
    const e = P.criar(nv.mapa, nv.meta); e.ev = []; st.e = e; st.W = e.W; st.H = e.H; st.tm = aplicarTema(nv.tema); st.tremor = 0; st.nPilha = 0; st.comboT = 0; st.comboN = 0;
    const n = e.W * e.H, cel = new THREE.BoxGeometry(1, 1, .9);
    st.im.parede = malha(cel, MAT_PAREDE, n); st.im.obs = malha(cel, MAT_OBS, n);
    st.im.ouro = malha(new THREE.OctahedronGeometry(.46, 0), MAT_OURO, n); st.im.lava = malha(new THREE.SphereGeometry(.62, 10, 8), MAT_LAVA, n); st.im.agua = malha(new THREE.SphereGeometry(.62, 10, 8), MAT_AGUA, n);
    st.im.mon = malha(new THREE.SphereGeometry(.52, 12, 10), MAT_MON, n); st.im.olho = malha(new THREE.SphereGeometry(.14, 8, 6), MAT_OLHO, n * 2); st.im.pup = malha(new THREE.SphereGeometry(.07, 6, 5), MAT_PUPILA, n * 2);
    for (const id in e.pinos) st.pinos.push(criarPino(e.pinos[id]));
    st.rei = criarRei(); const [rx] = celXY(e.rei[0]), ry = celXY(Math.max(...e.rei))[1]; st.rei.position.set(rx, ry - .5, .1); st.rei.scale.setScalar(1.15); G.add(st.rei); st.reiY = ry - .5;
    // tochas nas paredes e pilha de ouro do Rei (cresce a cada moeda juntada)
    for (const [fx0, fy0] of [[2.5, st.H - .5], [st.W - 2.5, st.H - .5], [.5, st.H * .55], [st.W - .5, st.H * .55]]) {
      const tx = fx0 - st.W / 2, h = new THREE.Mesh(new THREE.CylinderGeometry(.07, .12, .5, 8), MV(0x4a3020)); h.position.set(tx, fy0 - .2, .55);
      const ch = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshBasicMaterial({ color: st.tm.tocha })); ch.position.set(tx, fy0 + .15, .55); G.add(h, ch); st.tochas.push({ x: tx, y: fy0 + .15, m: ch });
    }
    st.pilha = malha(new THREE.OctahedronGeometry(.3, 0), MAT_OURO, 60);
    T.jogadas = T.jogadasIni = st.pinos.length; T.pontos = 0; T.modo = 'pno'; T.ocupado = false; T.metas = [{ t: 'ouro', n: e.meta, falta: e.meta }];
    pintar();
  }
  function sair() { st.ativo = false; limpar(); }

  function pintar() {
    const { e, W, H, im } = st, cont = { parede: 0, obs: 0, ouro: 0, lava: 0, agua: 0, mon: 0, olho: 0, pup: 0 };
    const poe = (m, k, x, y, z, esc = 1, rot = 0) => { dummy.position.set(x, y, z); dummy.rotation.set(0, 0, rot); dummy.scale.setScalar(esc); dummy.updateMatrix(); m.setMatrixAt(cont[k]++, dummy.matrix); };
    for (let i = 0; i < W * H; i++) {
      const t = e.g[i]; if (!t || t === P.PINO || t === P.REI) continue; const [x, y] = celXY(i), z = 0;
      if (t === PAREDE) poe(im.parede, 'parede', x, y, z); else if (t === OBS) poe(im.obs, 'obs', x, y, z);
      else if (t === OURO) poe(im.ouro, 'ouro', x, y, .1, 1, i * .7);
      else if (t === LAVA) poe(im.lava, 'lava', x, y, -.05, 1 + Math.sin(st.t * 4 + i) * .04); else if (t === AGUA) poe(im.agua, 'agua', x, y, -.05, 1 + Math.sin(st.t * 3 + i) * .03);
      else if (t === MONSTRO) { poe(im.mon, 'mon', x, y, 0, 1 + Math.sin(st.t * 5 + i) * .05); for (const s of [-1, 1]) { poe(im.olho, 'olho', x + s * .2, y + .12, .42); poe(im.pup, 'pup', x + s * .2, y + .12, .53); } }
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
      else if (e.causa === 'monstro') falar('Socorro, um monstro!', 2); else falar(st.e.ouro0 - st.e.queimado < st.e.meta ? 'O ouro queimou!' : 'Acabaram os pinos...', 2);
      await espera(1.1); Jogo.perder();
    }
  }

  return {
    cena, cam, fx: [fx, fxC, fxB], get ativo() { return st.ativo; }, carregar, sair,
    enquadrar() {
      if (!st.W) return; const a = L.tab.w / L.tab.h, tg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); cam.aspect = a;
      const dV = (st.H * 1.1 / .74) / (2 * tg), dH = (st.W * 1.12) / (2 * tg * a), d = Math.max(dV, dH);
      st.camD = d; cam.position.set(0, st.H / 2, d); cam.lookAt(0, st.H / 2, 0); cam.clearViewOffset(); cam.setViewOffset(L.tab.w, L.tab.h, 0, L.tab.h * .1, L.tab.w, L.tab.h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
            else if (k === 'queima') { fxC.explosao(ex, ey, 1, 8, { cor: [.3, .25, .25], tam: .4, tamF: .1, v0: .5, v1: 2, grav: -1, vida0: .5, vida1: 1, sobe: 1 }); }
          }
          if (P.ganhou(e)) { acabar(true); break; } if (e.perdeu) { acabar(false); break; } if (P.impossivel(e)) { acabar(false); break; }
        }
        if (!st.fim && st.quieto > 8 && !Object.keys(e.pinos).length) acabar(false);
        if (!st.fim) { st.ocioso += dt; if (st.ocioso > 10 && st.quieto > 4 && !st.dicaId) { st.dicaId = P.proximo(e); if (st.dicaId) falar('Que tal este pino brilhante?', 2.4, 'aceno'); } }
      }
      if (st.dicaId) { const q = st.pinos.find(z => z.id === st.dicaId && z.vivo); if (q) { const k = .5 + .5 * Math.sin(st.t * 8); q.mat.emissive.setRGB(.9 * k + .3, .6 * k + .2, .05); q.g.scale.setScalar(1 + k * .12); } }
      pintar();
      for (const tc of st.tochas) { const k = 1 + Math.sin(st.t * 14 + tc.x * 3) * .18 + Math.sin(st.t * 23 + tc.y) * .1; tc.m.scale.set(k * .9, k * 1.25, k); if (Math.random() < .5) fx.emitir(tc.x + rnd(-.06, .06), tc.y + .1, .6, { cor: [1, .6, .2], tam: .3, tamF: .02, vy: rnd(.6, 1.6), vida: rnd(.3, .6), arr: .5 }); }
      if (st.pilha && st.nPilha !== e.ouro) { st.nPilha = Math.min(e.ouro, 60); let q = 0; const bx = st.rei.position.x + 1.4; for (let k = 0; k < st.nPilha; k++) { const row = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2), col = k - row * (row + 1) / 2; dummy.position.set(bx + (col - row / 2) * .5, st.reiY + .15 + row * .38, .2); dummy.rotation.set(0, k * .9, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); st.pilha.setMatrixAt(q++, dummy.matrix); } st.pilha.count = q; st.pilha.instanceMatrix.needsUpdate = true; }
      { const L0 = e.lava || 0; if (Math.random() < .35) { const i = (Math.random() * e.W * e.H) | 0; const t = e.g[i]; if (t === OURO) { const [gx, gy] = celXY(i); fxB.emitir(gx + rnd(-.3, .3), gy + rnd(-.3, .3), .5, { tam: .7, vida: .35, cor: [1, .9, .5] }); } else if (t === LAVA) { const [lx, ly] = celXY(i); fx.emitir(lx + rnd(-.3, .3), ly + .3, .3, { cor: [1, .4, .1], tam: .25, tamF: .02, vy: rnd(.8, 1.8), vida: rnd(.4, .8), arr: .4 }); } } }
      st.tremor = Math.max(0, st.tremor - dt * .6); if (st.W) { const a = st.tremor * .9; cam.position.x = Math.sin(st.t * 60) * a * .3; cam.position.y = st.H / 2 + Math.cos(st.t * 53) * a * .3; cam.lookAt(0, st.H / 2, 0); cam.updateMatrixWorld(); }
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
