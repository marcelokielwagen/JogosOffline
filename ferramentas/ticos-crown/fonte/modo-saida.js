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
  const MV = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, ...o });
  const G = new THREE.Group(); cena.add(G);
  const CORES = [0xe8453c, 0x3a7bff, 0x2fbf6a, 0xff9a2a, 0xa95cf0, 0xff6fb0, 0x20c4d0, 0xf0d040];
  const MAT_ROD = MV(0x3a2a24), MAT_CREME = MV(0xfff0d0), MAT_PELE = MV(0xffd2b0);

  // cenário: chão do lugar, céu, clima
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: TEX_CHAO, roughness: .95 })); chao.position.y = -.35; chao.receiveShadow = true; cena.add(chao);
  function temaCenario(nome, hora) { const tm = cenario(nome, hora); ceu.userData.pintar(tm); luz.pintar(tm); clima.pintar(tm); texChao(tm); TEX_CHAO.repeat.set(75, 75); cena.fog = new THREE.Fog(tm.ceuH, 40, 120); return tm; }
  // enfeites em volta do pátio: árvores/cactos/pinheiros/rochas (instanciados) e 4 torres nos cantos
  function enfeites(tm, N) {
    let s = N * 97 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, l = [], fl = [[], [], []];
    for (let i = 0; i < 90; i++) { const a = r() * 6.283, rr = N / 2 * 1.42 + 1.6 + r() * 13; l.push([Math.cos(a) * rr, -.35, Math.sin(a) * rr, .75 + r() * .6, r() * 6]); } espalhar(G, geoArvore(tm), matArv(tm), l);
    for (let i = 0; i < 210; i++) { const x = (r() * 2 - 1) * (N / 2 + 7), z = (r() * 2 - 1) * (N / 2 + 7); if (Math.max(Math.abs(x), Math.abs(z)) < N / 2 + .7) continue; fl[i % 3].push([x, -.35, z, 1.1 + r() * .7, r() * 6]); } fl.forEach((q, i) => espalhar(G, geoMiudo(tm, i), MAT_VERT, q, false));
    // mureta baixa em volta do pátio (a frente fica aberta para os veículos passarem por cima da linha dourada)
    const m = []; for (let k = -N / 2 - .3; k <= N / 2 + .31; k += .6) for (const q of [-1, 1]) { m.push([k, -.25, q * (N / 2 + .42), 1, 0]); m.push([q * (N / 2 + .42), -.25, k, 1, 0]); } espalhar(G, new THREE.BoxGeometry(.5, .3, .4), MV(tm.muro), m);
    const torres = []; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const g = new THREE.Group(), x = sx * (N / 2 + 1.1), z = sz * (N / 2 + 1.1); const corpo = new THREE.Mesh(cil(.55, .65, 2.6, 12), MV(tm.muro)); corpo.position.y = .95; const teto = new THREE.Mesh(new THREE.ConeGeometry(.78, 1, 12), MV(tm.telha)); teto.position.y = 2.75; const ban = new THREE.Mesh(new THREE.PlaneGeometry(.45, .3), MV(0xffd34d, { side: THREE.DoubleSide })); ban.position.set(.3, 3.45, 0); g.add(corpo, teto, ban); g.position.set(x, -.35, z); sombrear(g); G.add(g); torres.push({ x, z, ban }); }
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

  const TEX_ZZZ = texCanvas(160, 100, g => { g.font = '900 64px system-ui, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#2a1366'; g.fillStyle = '#9fe4ff'; for (const [t, x, y, s] of [['Z', 42, 84, 1], ['z', 88, 62, .85], ['z', 124, 40, .65]]) { g.save(); g.translate(x, y); g.scale(s, s); g.strokeText(t, 0, 0); g.fillText(t, 0, 0); g.restore(); } });
  const st = { ativo: false, N: 5, vs: [], e: null, real: -1, nv: null, t: 0, ocioso: 0, dica: null, fim: false, fala: 0, vez: 0, tm: null, torres: [] };
  const rc = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const mundoX = cx => cx - st.N / 2 + .5, mundoZ = cy => cy - st.N / 2 + .5;
  function limpar() { soltar(G); st.vs = []; st.e = null; }
  function carregar(nv) {
    limpar(); st.ativo = true; st.fim = false; st.t = 0; st.ocioso = 0; st.dica = null; st.nv = nv; st.N = nv.n; const N = st.N; st.tm = temaCenario(nv.tema, nv.hora); st.torres = enfeites(st.tm, N);
    const e = U.criar(N, nv.veic.map(([t, x, y, l, eixo, d, dorme]) => ({ t, x, y, l, h: eixo === 'h', d, dorme: !!dorme }))); st.e = e; st.real = e.v.findIndex(q => q.t === 'real');
    // pátio
    const PX = 72, tp = texCanvas(N * PX, N * PX, (x, w, h) => { const b = new THREE.Color(st.tm.rua), q = new THREE.Color(); x.fillStyle = cssH(b.clone().multiplyScalar(.6)); x.fillRect(0, 0, w, h);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { q.copy(b).multiplyScalar((i + j) % 2 ? .93 : 1.06).multiplyScalar(.97 + Math.random() * .06); x.fillStyle = cssH(q); x.beginPath(); x.roundRect(i * PX + 2, j * PX + 2, PX - 4, PX - 4, 9); x.fill(); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(i * PX + 9, j * PX + 5, PX - 18, 3); x.fillStyle = 'rgba(40,20,60,.12)'; x.fillRect(i * PX + 9, j * PX + PX - 8, PX - 18, 3); } });
    const patio = new THREE.Mesh(new THREE.BoxGeometry(N, .3, N), new THREE.MeshStandardMaterial({ map: tp, roughness: .85 })); patio.position.y = -.17; patio.receiveShadow = true; G.add(patio);
    const moldura = new THREE.Mesh(new THREE.BoxGeometry(N + .4, .22, N + .4), MAT.ouro); moldura.position.y = -.32; G.add(moldura);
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
      if (!st.e) return; const a = L.tab.w / L.tab.h, tg = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); cam.aspect = a; const N = st.N;
      const dV = (N * 1.15 / .74) / (2 * tg) * .86, dH = (N * 1.2) / (2 * tg * a), d = Math.max(dV, dH) + 1.2;
      cam.position.set(0, d * .86, d * .5); cam.lookAt(0, 0, 0); cam.clearViewOffset(); cam.setViewOffset(L.tab.w, L.tab.h, 0, L.tab.h * .09, L.tab.w, L.tab.h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
