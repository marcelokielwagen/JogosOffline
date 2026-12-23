'use strict';
// Modo 9: Saída Real. Pátio do castelo lotado de carroças, dragões e cavaleiros, todos virados para algum lado. Toque num veículo
// para ele sair: se o caminho estiver livre ele vai embora, se não, buzina e o que está na frente fica vermelho. Libere a carruagem
// real (com o Rei Minhoca dentro) antes de acabarem os toques. Regras no nucleo-saida.js; pátios criados por gera-saida.mjs.
const Saida = (() => {
  const U = NucleoSaida;
  const cena = new THREE.Scene(); cena.environment = ENV;
  const cam = new THREE.PerspectiveCamera(40, 1, .1, 300);
  const luz = criarLuz(cena, 11, 50), ceu = criarCeu(cena, 220), clima = criarClima(cena, [20, 11, 20], 120);
  const fx = new Particulas(cena, 900, TEX_PONTO), fxC = new Particulas(cena, 900, TEX_CACO, false), fxB = new Particulas(cena, 300, TEX_BRILHO);
  const MV = (c, o = {}, f = 'madeira') => MF(c, f, { esc: .8, forca: .75, relevo: .03, ...o });
  const G = new THREE.Group(); cena.add(G);
  const CORES = [0xb03038, 0x3a6c98, 0x3c7c50, 0xc07c2c, 0x6c4494, 0x9c4460, 0x2c8088, 0xb89c48];
  const MAT_ROD = MV(0x33241c);

  // cenário: chão do lugar, céu, clima
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), matChao()); chao.position.y = -.35; chao.receiveShadow = true; cena.add(chao);
  function temaCenario(nome, hora) { const tm = cenario(nome, hora); ceu.userData.pintar(tm); luz.pintar(tm); clima.pintar(tm); texChao(tm); TEX_CHAO.repeat.set(75, 75); cena.fog = new THREE.Fog(tm.ceuH, 40, 120); return tm; }
  // enfeites em volta do pátio: árvores/cactos/pinheiros/rochas (instanciados) e 4 torres nos cantos
  function enfeites(tm, N, M) {
    let s = N * 97 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, l = [], fl = [[], [], []];
    for (let i = 0; i < 90; i++) { const a = r() * 6.283, rr = 1.6 + r() * 13; l.push([Math.cos(a) * (N / 2 * 1.42 + rr), -.35, Math.sin(a) * (M / 2 * 1.42 + rr), .75 + r() * .6, r() * 6]); } espalhar(G, geoArvore(tm), matArv(tm), l);
    for (let i = 0; i < 210; i++) { const x = (r() * 2 - 1) * (N / 2 + 7), z = (r() * 2 - 1) * (M / 2 + 7); if (Math.abs(x) < N / 2 + .7 && Math.abs(z) < M / 2 + .7) continue; fl[i % 3].push([x, -.35, z, 1.1 + r() * .7, r() * 6]); } fl.forEach((q, i) => espalhar(G, geoMiudo(tm, i), MAT_VERT, q, false));
    // mureta baixa em volta do pátio (a frente fica aberta para os veículos passarem por cima da linha dourada)
    const m = []; for (let k = -N / 2 - .3; k <= N / 2 + .31; k += .6) for (const q of [-1, 1]) m.push([k, -.25, q * (M / 2 + .42), 1, 0]); for (let k = -M / 2 - .3; k <= M / 2 + .31; k += .6) for (const q of [-1, 1]) m.push([q * (N / 2 + .42), -.25, k, 1, 0]); espalhar(G, new THREE.BoxGeometry(.5, .3, .4), matPedra(tm.muro), m);
    const torres = []; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = new THREE.Group(), x = sx * (N / 2 + 1.1), z = sz * (M / 2 + 1.1); const corpo = new THREE.Mesh(cil(.55, .65, 2.6, 12), matPedra(tm.muro)); corpo.position.y = .95; const am = new THREE.Mesh(cil(.72, .56, .3, 14), matPedra(tm.muro)); am.position.y = 2.2; g.add(am); const jn = new THREE.Mesh(geoJanelas([[0, 1.3, .64, 1]]), JANELA); g.add(jn); const teto = new THREE.Mesh(new THREE.ConeGeometry(.74, 1.5, 14), MV(tm.telha)); teto.position.y = 3.05; const ban = new THREE.Mesh(new THREE.PlaneGeometry(.55, .32), Criaturas.PANO); ban.position.set(.3, 3.95, 0); g.add(corpo, teto, ban); g.position.set(x, -.35, z); sombrear(g); G.add(g); torres.push({ x, z, ban }); }
    return torres;
  }

  // ---------- veículos ----------
  const cil = (r1, r2, h, seg = 12) => new THREE.CylinderGeometry(r1, r2, h, seg);
  function rodas(g, xs, zs, r) { for (const x of xs) for (const z of zs) { const w = new THREE.Mesh(new THREE.TorusGeometry(r * .88, r * .13, 7, 20), MAT_ROD); w.position.set(x, r, z); g.add(w); for (let k = 0; k < 4; k++) { const e = new THREE.Mesh(cil(.018, .018, r * 1.8, 5), MAT_ROD); e.position.set(x, r, z); e.rotation.z = k * .785; g.add(e); } const h = new THREE.Mesh(cil(r * .45, r * .45, .12, 8).rotateX(Math.PI / 2), MAT.ouro); h.position.set(x, r, z); g.add(h); } }
  function seta(g, x, y) { const s = new THREE.Mesh(new THREE.ConeGeometry(.15, .4, 3).rotateZ(-Math.PI / 2), MAT.ouro); s.position.set(x, y, 0); g.add(s); }
  function modelo(t, l, cor) {
    let g = new THREE.Group(); const raiz = g, main = MV(cor), mats = [main];
    const pg = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], e = 1) => { const o = Criaturas.malha(geo, mat, p, r, e); g.add(o); return o; };
    const lanterna = (x, z) => { pg(new THREE.BoxGeometry(.11, .17, .11), MAT_FERRO2, [x, .56, z]); pg(new THREE.SphereGeometry(.062, 8, 6), MAT_BRASA, [x, .56, z], [0, 0, 0], [1.05, 1.1, 1.05]); };
    if (t === 'carroca') {
      for (const s of [-1, 0, 1]) pg(new THREE.BoxGeometry(l * .86, .09, .205), MAT_MADEIRA, [0, .32, s * .22]); for (const s of [-1, 1]) for (const y of [.42, .54]) pg(new THREE.BoxGeometry(l * .86, .09, .05), MAT_MADEIRA, [0, y, s * .335]); for (const x of [-1, 1]) pg(new THREE.BoxGeometry(.06, .3, .68), MAT_MADEIRA, [x * l * .42, .46, 0]);
      const n = Math.round(l * 3), tl = new THREE.CylinderGeometry(.37, .37, l * .7, 18, n * 3, true, 0, Math.PI).rotateZ(Math.PI / 2), a = tl.attributes.position; for (let i = 0; i < a.count; i++) { const k = 1 - .1 * Math.abs(Math.sin((a.getX(i) / (l * .7) + .5) * n * Math.PI)); a.setY(i, a.getY(i) * k * 1.12); a.setZ(i, a.getZ(i) * (1 - (1 - k) * .5)); } tl.computeVertexNormals(); main.side = THREE.DoubleSide; pg(tl, main, [-.04, .56, 0]); for (let i = 0; i <= n; i += 1) pg(new THREE.TorusGeometry(.385, .018, 6, 18, Math.PI).rotateY(Math.PI / 2), MAT_FERRO2, [-.04 - l * .35 + i * l * .7 / n, .56, 0], [0, 0, 0], [1, 1.12, 1]);
      rodas(g, [-l * .28, l * .28], [-.38, .38], .24); lanterna(l * .45, .2); seta(g, l * .18, 1.08);
    } else if (t === 'dragao') {
      main.vertexColors = true; main.roughness = .5; pg(Criaturas.serpente(l), main); const hx = l / 2 - .62; for (const s of [-1, 1]) { pg(new THREE.SphereGeometry(.035, 8, 6), MAT_BRASA, [hx + .34, .56, s * .12]); const ag = new THREE.Group(); ag.add(Criaturas.asaMorcego(s)); ag.rotation.y = 1.57; ag.position.set(-.1, .5, 0); ag.scale.setScalar(.105); g.add(ag); } for (let i = 0; i < l * 4; i++) { const k = i / (l * 4 - 1); pg(new THREE.ConeGeometry(.04, .15, 4), Criaturas.OSSO, [-l / 2 + .3 + k * (l - 1), .5 + Math.sin(k * 3.1) * .1, Math.sin(k * 7) * .09 * (1 - k)], [0, 0, .5]); } seta(g, l / 2 - .85, .92);
    } else if (t === 'cavalo') {
      const mc = Criaturas.pele(); mats.push(mc); pg(Criaturas.cavalo(l), mc, [-.02, 0, 0]); main.side = THREE.DoubleSide; pg(new THREE.CylinderGeometry(.25, .25, .6, 16, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), main, [-.12, .7, 0]); for (const s of [-1, 1]) pg(new THREE.PlaneGeometry(.6, .34), main, [-.12, .54, s * .252]);
      pg(new THREE.ConeGeometry(.1, .34, 8), MAT_FERRO2, [.72, 1.07, 0], [0, 0, -2.1]); pg(cil(.11, .16, .34, 10), MAT_FERRO2, [-.1, 1.06, 0]); for (const s of [-1, 1]) { pg(new THREE.SphereGeometry(.085, 10, 8), MAT_FERRO2, [-.1, 1.2, s * .16]); pg(cil(.05, .06, .34, 8), MAT_FERRO2, [-.02, .8, s * .24], [0, 0, .3]); } pg(new THREE.SphereGeometry(.12, 14, 10), MAT_FERRO2, [-.1, 1.36, 0], [0, 0, 0], [1, 1.15, 1]); pg(new THREE.BoxGeometry(.05, .03, .16), MAT_BRASA, [.0, 1.37, 0]); pg(new THREE.ConeGeometry(.05, .3, 7), main, [-.16, 1.56, 0], [0, 0, .5]); pg(cil(.015, .02, 1.3, 6), MAT_MADEIRA, [.15, 1, .28], [0, 0, -1.2]); pg(new THREE.ConeGeometry(.04, .18, 6), MAT_ACO, [.8, 1.25, .28], [0, 0, -1.2]); pg(cil(.16, .16, .04, 14).rotateX(Math.PI / 2), main, [-.08, 1, -.25]); seta(g, -.1, 1.86);
    } else { // carruagem real: negra e dourada, com o Rei dentro
      const ng = MF(0x221a1c, 'madeira', { esc: .8, roughness: .35 }); pg(new THREE.BoxGeometry(l * .8, .16, .6), ng, [0, .38, 0]); pg(new THREE.BoxGeometry(l * .8 + .05, .05, .66), MAT.ouro, [0, .48, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) { pg(cil(.03, .03, .62, 7), MAT.ouro, [-.08 + x * l * .27, .78, z * .27]); pg(new THREE.ConeGeometry(.045, .2, 6), MAT_FERRO2, [-.08 + x * l * .27, 1.24, z * .3]); }
      const tt = new THREE.CylinderGeometry(.38, .38, l * .62, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2); pg(tt, MV(0x6c1420), [-.08, 1.08, 0], [0, 0, 0], [1, .45, 1]); const co = Criaturas.coroa(.17); co.position.set(-.08, 1.3, 0); g.add(co); const rei = Criaturas.reizinho(); rei.scale.setScalar(.4); rei.position.set(-.02, .42, 0); rei.rotation.y = 1.57; g.add(rei);
      rodas(g, [-l * .28, l * .28], [-.38, .38], .29); for (const s of [-1, 1]) lanterna(l * .43, s * .24); seta(g, l * .3, 1.2);
    }
    raiz.userData.mats = mats; return raiz;
  }

  const TEX_ZZZ = texCanvas(160, 100, g => { g.font = '900 64px Georgia, serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#1a0e10'; g.fillStyle = '#e8d8b0'; for (const [t, x, y, s] of [['Z', 42, 84, 1], ['z', 88, 62, .85], ['z', 124, 40, .65]]) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeText(t, 0, 0); g.fillText(t, 0, 0); g.restore(); } });
  const st = { ativo: false, N: 5, M: 5, vs: [], e: null, real: -1, nv: null, t: 0, ocioso: 0, dica: null, fim: false, fala: 0, vez: 0, tm: null, torres: [] };
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const mundoX = cx => cx - st.N / 2 + .5, mundoZ = cy => cy - st.M / 2 + .5;
  function limpar() { soltar(G); st.vs = []; st.e = null; }
  function carregar(nv) {
    limpar(); st.ativo = true; st.fim = false; st.t = 0; st.ocioso = 0; st.dica = null; st.nv = nv; st.N = nv.n; st.M = nv.m || nv.n; const N = st.N, M = st.M; st.tm = temaCenario(nv.tema, nv.hora); st.torres = enfeites(st.tm, N, M);
    const e = U.criar(N, nv.veic.map(([t, x, y, l, eixo, d, dorme]) => ({ t, x, y, l, h: eixo === 'h', d, dorme: !!dorme })), M); st.e = e; st.real = e.v.findIndex(q => q.t === 'real');
    // pátio
    const PX = 96, tp = texCanvas(N * PX, M * PX, (x, w, h) => { const b = new THREE.Color(st.tm.rua), q = new THREE.Color(); Foto.pintar(x, 'calcada', 0, 0, w, h, PX * 3, hexMix(st.tm.rua, 0xffffff, .04));
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { x.fillStyle = (i + j) % 2 ? 'rgba(8,4,4,.24)' : 'rgba(255,235,205,.05)'; x.fillRect(i * PX, j * PX, PX, PX); x.strokeStyle = 'rgba(6,3,3,.62)'; x.lineWidth = 3; x.strokeRect(i * PX + 1, j * PX + 1, PX - 2, PX - 2); } });
    const patio = new THREE.Mesh(new THREE.BoxGeometry(N, .3, M), new THREE.MeshStandardMaterial({ map: tp, bumpMap: tp, bumpScale: 2.5, roughness: .8 })); patio.position.y = -.17; patio.receiveShadow = true; patio.userData.proprio = true; G.add(patio);
    const moldura = new THREE.Mesh(new THREE.BoxGeometry(N + .4, .22, M + .4), MAT.ouro); moldura.position.y = -.32; G.add(moldura);
    for (const q of e.v) {
      const cor = q.t === 'real' ? 0xffc83a : CORES[(q.x * 3 + q.y * 5 + q.l) % CORES.length], m = modelo(q.t, q.l, cor), cs = U.celulas(q), cx = cs.reduce((a, c) => a + c[0], 0) / q.l, cy = cs.reduce((a, c) => a + c[1], 0) / q.l;
      m.position.set(mundoX(cx), 0, mundoZ(cy)); m.rotation.y = q.h ? (q.d > 0 ? 0 : Math.PI) : (q.d > 0 ? -Math.PI / 2 : Math.PI / 2); m.scale.setScalar(.98);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(q.h ? q.l * .96 : .9, .7, q.h ? .9 : q.l * .96), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(mundoX(cx), .35, mundoZ(cy)); hit.userData.id = q.id; G.add(hit);
      sombrear(m); G.add(m); let zz = null; if (q.dorme) { zz = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_ZZZ, depthTest: false, toneMapped: false })); zz.scale.set(1.25, .8, 1); zz.renderOrder = 26; zz.position.set(mundoX(cx) + .25, 1.5, mundoZ(cy)); G.add(zz); m.scale.y = .72; }
      st.vs.push({ zz, id: q.id, m, hit, mats: m.userData.mats, cx, cy, hl: 0, move: false, x0: m.position.x, z0: m.position.z });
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
    if (q.dorme) { // dragão dormindo: o primeiro toque só acorda (gasta 1 toque)
      q.dorme = false; T.jogadas--; HUD.jogadas(); Som.susto(); if (v.zz) { G.remove(v.zz); v.zz = null; } fxB.emitir(v.m.position.x, 1.2, v.m.position.z, { tam: 1.8, vida: .4, cor: [.6, .9, 1] });
      Anim.add(.45, k => { v.m.scale.y = lerp(.72, .98, k); v.m.position.y = Math.sin(k * Math.PI) * .4; }, Ease.out); falar(['Acordou! Toque de novo!', 'Bom dia, dragão!'], 1.6, 'feliz');
      if (T.jogadas <= 0) { st.fim = true; await espera(.8); Jogo.perder(); } return true;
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
    cena, cam, fx: [fx, fxC, fxB, clima], get ativo() { return st.ativo; }, carregar, sair,
    enquadrar() {
      if (!st.e) return; const a = L.tab.w / L.tab.h, tg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); cam.aspect = a; const deitado = L.paisagem && st.M > st.N, N = deitado ? st.M : st.N, M = deitado ? st.N : st.M; // tela deitada: a câmera olha o pátio de lado, e ele fica largo
      const dV = (M * 1.15 / .74) / (2 * tg) * .86, dH = (N * (L.paisagem ? 1.62 : 1.2)) / (2 * tg * a), d = Math.max(dV, dH) + 1.2; // deitada: sobra lugar à esquerda para o painel e o Rei
      cam.position.set(deitado ? d * .5 : 0, d * .86, deitado ? 0 : d * .5); cam.lookAt(0, 0, 0); cam.clearViewOffset(); cam.setViewOffset(L.tab.w, L.tab.h, L.paisagem ? -L.tab.w * .1 : 0, L.tab.h * (L.paisagem ? .02 : .09), L.tab.w, L.tab.h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
    async entrada() {
      for (const v of st.vs) { v.m.scale.setScalar(.01); v.sy = st.e.v[v.id].dorme ? .72 : 1; }
      await Promise.all(st.vs.map((v, i) => espera(i * .06).then(() => Anim.add(.35, k => { const s = Math.max(.01, .98 * k); v.m.scale.set(s, s * v.sy, s); }, Ease.back))));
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
      ceu.userData.tick(dt); clima.tick(dt, 0, 4, 0); for (const v of st.vs) if (v.zz) { v.zz.position.y = 1.5 + Math.sin(st.t * 2 + v.id) * .12; v.zz.material.opacity = .75 + Math.sin(st.t * 2 + v.id) * .25; }
      if (T.ativo && !st.fim && !pausado()) { st.ocioso += dt; if (st.ocioso > 8 && !st.dica) { st.dica = U.proximo(st.e, st.real); if (st.dica !== null) falar('Que tal este veículo?', 2.2, 'aceno'); } }
      if (st.dica !== null) { const v = st.vs[st.dica]; if (v && st.e.v[st.dica].vivo && !v.move) { const k = .5 + .5 * Math.sin(st.t * 8); v.m.scale.setScalar(.98 + k * .06); if (st.e.v[st.dica].dorme) v.m.scale.y *= .74; for (const m of v.mats) m.emissive.setRGB(.5 * k, .4 * k, 0); } }
      fx.tick(dt); fxC.tick(dt); fxB.tick(dt);
    },
  };
})();
