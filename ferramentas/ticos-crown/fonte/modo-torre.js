'use strict';
// Modo 8: Torre Esmagadora. Uma torre redonda de anéis coloridos e uma bola real quicando por cima. Arraste o dedo para girar a
// torre; segure (ou dê toques rápidos) para a bola esmagar para baixo e quebrar o anel inteiro. Buracos deixam a bola passar,
// peças pretas com espinhos machucam quem esmaga em cima (perde 1 coração). Passou 3 anéis seguidos sem quicar: a bola pega
// fogo e quebra até as peças pretas. No fim da torre fica o altar de ouro. Tudo gerado na hora; anéis em InstancedMesh.
const Torre = (() => {
  const cena = new THREE.Scene(); cena.environment = ENV;
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 400);
  cena.add(new THREE.HemisphereLight(0xfff4e0, 0x6a7ab0, 1.2));
  { const s = new THREE.DirectionalLight(0xffffff, 2.3); s.position.set(4, 10, 8); cena.add(s); const c = new THREE.DirectionalLight(0xffc0f0, .8); c.position.set(-6, -2, 6); cena.add(c); }
  const fx = new Particulas(cena, 1600, TEX_PONTO), fxC = new Particulas(cena, 1400, TEX_CACO, false), fxB = new Particulas(cena, 300, TEX_BRILHO);
  const N = 12, S = Math.PI * 2 / N, RO = 1.6, RI = .55, ESP = .5, SP = .95, RB = .32, RBOLA = (RO + RI) / 2, TB = -Math.PI / 2; // segmentos por anel, raios, espessura, espaço entre anéis, raio da bola, ângulo da bola (de frente para a câmera)
  const G_ = 28, BOUNCE = 9.2, VSMASH = 8.5, VMAX = 12;
  const TEMAS = { // cada torre tem seu céu, suas cores e seus enfeites flutuando
    ceu: { pal: [0xff4f7a, 0x33b4ff, 0xffd34d, 0x4fe08a, 0xb06bff, 0xff9a3a], top: 0x4aa0ff, hor: 0xffd6e8, nuvem: 0xffffff, enf: [0xffffff, 0xffd34d] },
    poente: { pal: [0xff6a3a, 0xff3a7a, 0xffc04a, 0xc04aff, 0x4a7aff], top: 0x6a3aa8, hor: 0xffa860, nuvem: 0xffd0b0, enf: [0xffe08a, 0xff7ab0] },
    noite: { pal: [0x5a7aff, 0xb06bff, 0x33d4ff, 0xff6ad0, 0x7affc8], top: 0x0a0a30, hor: 0x3a3a8a, nuvem: 0x7a8ad0, enf: [0xfff0a0, 0x9ad0ff] },
    gelo: { pal: [0x7ad8ff, 0xffffff, 0x4a9aff, 0xb0e8ff, 0xa08aff], top: 0x6ab0e8, hor: 0xe8f8ff, nuvem: 0xffffff, enf: [0xd0f0ff, 0xffffff] },
    doce: { pal: [0xff7ac0, 0xffd34d, 0x7affd0, 0xb08aff, 0xff9a6a], top: 0xff9ad0, hor: 0xfff0b0, nuvem: 0xfff0f8, enf: [0xff7ac0, 0x7affd0] },
    vulcao: { pal: [0xff5a1a, 0xffa01a, 0xff2a4a, 0xffd04a, 0x8a3aff], top: 0x2a0a0a, hor: 0xff6a2a, nuvem: 0x6a4a4a, enf: [0xff7a2a, 0xffd04a] },
    espaco: { pal: [0x4aff9a, 0x4a9aff, 0xff4aa8, 0xffe04a, 0xb04aff], top: 0x02021a, hor: 0x2a1a5a, nuvem: 0x5a4a9a, enf: [0xffffff, 0x9affff] },
  };
  const PALETAS = [TEMAS.ceu.pal];
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const torre = new THREE.Group(); cena.add(torre); // gira
  const mundo = new THREE.Group(); cena.add(mundo);

  // céu que acompanha a câmera + nuvens
  const pintaCeu = (g, top, hor) => { const a = g.attributes.position, c = new THREE.Color(), cTop = new THREE.Color(top), cHor = new THREE.Color(hor), cor = []; for (let i = 0; i < a.count; i++) { const k = clamp((a.getY(i) + 150) / 300, 0, 1); c.copy(cHor).lerp(cTop, k); cor.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); };
  const ceu = (() => { const g = new THREE.SphereGeometry(150, 24, 12); pintaCeu(g, 0x4aa0ff, 0xffd6e8); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false })); cena.add(m); return m; })();
  const nuvens = new THREE.Group(); cena.add(nuvens);
  const matNuvem = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, toneMapped: false });
  { const mat = matNuvem; for (let i = 0; i < 24; i++) { const n = new THREE.Group(); for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(rnd(.8, 1.6), 10, 8), mat); b.position.set(j * 1.1 - 1.6, rnd(-.2, .3), rnd(-.3, .3)); b.scale.y = .6; n.add(b); } const a = rnd(0, 6.28), r = rnd(9, 20); n.position.set(Math.cos(a) * r, -i * 3.2 + rnd(0, 3), Math.sin(a) * r - 6); nuvens.add(n); } }

  // geometria do setor de anel (topo em y = 0)
  const geoSetor = (() => {
    const a1 = S * .955, sh = new THREE.Shape(); sh.moveTo(RI * Math.cos(0), RI * Math.sin(0)); sh.lineTo(RO, 0); sh.absarc(0, 0, RO, 0, a1, false); sh.lineTo(RI * Math.cos(a1), RI * Math.sin(a1)); sh.absarc(0, 0, RI, a1, 0, true);
    const g = new THREE.ExtrudeGeometry(sh, { depth: ESP, bevelEnabled: false, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, -ESP, 0); return g;
  })();
  const MAT_COR = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .35, metalness: .15, envMapIntensity: 1 });
  const MAT_TRAP = new THREE.MeshStandardMaterial({ color: 0x14121c, roughness: .4, metalness: .5, emissive: 0xff1a2a, emissiveIntensity: .45, envMapIntensity: 1 });
  const MAT_POSTE = new THREE.MeshStandardMaterial({ color: 0xc8b8e8, roughness: .5, metalness: .3 });

  // bola real
  const bola = new THREE.Group(); cena.add(bola);
  const corpoBola = new THREE.Mesh(new THREE.SphereGeometry(RB, 24, 18), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: 1, roughness: .2, envMapIntensity: 1.6, emissive: 0x7a4a00, emissiveIntensity: .4 })); bola.add(corpoBola);
  const coroa = new THREE.Mesh(new THREE.CylinderGeometry(.17, .13, .14, 6), MAT.ouro); coroa.position.y = RB + .06; bola.add(coroa);
  for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(.035, .1, 5), MAT.ouro); const a = i / 5 * 6.283; p.position.set(Math.cos(a) * .15, RB + .17, Math.sin(a) * .15); bola.add(p); }
  const fogo = new THREE.Mesh(new THREE.SphereGeometry(RB * 1.45, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: .5, toneMapped: false, depthWrite: false })); fogo.visible = false; bola.add(fogo);
  const marcador = new THREE.Mesh(new THREE.RingGeometry(.2, .3, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, toneMapped: false, depthTest: false, side: THREE.DoubleSide })); marcador.renderOrder = 30; cena.add(marcador);

  const st = { ativo: false, nv: null, L: 0, aneis: [], imCor: null, imTrap: null, psi: 0, y: 1.6, vy: 0, kc: 0, aperta: false, dedo: false, ultX: 0, serie: 0, fogo: false, t: 0, fim: false, vidasPerdidas: 0, fala: 0, camY: 3, tremor: 0, somT: 0, plat: null, venceu: false, quicou: false, enf: null, enfD: [], tm: TEMAS.ceu };
  const dummy = new THREE.Object3D(), col = new THREE.Color();
  const topoY = k => -k * SP;
  const rotA = A => A && A.vel ? A.rot0 + A.vel * st.t : 0;
  function semente(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function limpar() { for (const o of [...torre.children]) torre.remove(o); for (const o of [...mundo.children]) mundo.remove(o); st.aneis = []; st.imCor = st.imTrap = null; st.enf = null; }

  function carregar(nv) {
    limpar(); st.ativo = true; st.nv = nv; st.L = nv.aneis; st.psi = 0; st.y = 1.9; st.vy = 0; st.kc = 0; st.aperta = st.dedo = false; st.serie = 0; st.fogo = false; st.t = 0; st.fim = false; st.vidasPerdidas = 0; st.camY = 3; st.tremor = 0; st.venceu = false; st.quicou = false; st.pausa = 0;
    const r = semente(nv.semente || 3), tm = st.tm = TEMAS[nv.tema] || TEMAS.ceu, pal = tm.pal, L = st.L, mx = L * N;
    pintaCeu(ceu.geometry, tm.top, tm.hor); matNuvem.color.setHex(tm.nuvem);
    st.imCor = new THREE.InstancedMesh(geoSetor, MAT_COR, mx); st.imTrap = new THREE.InstancedMesh(geoSetor, MAT_TRAP, mx); st.imCor.frustumCulled = st.imTrap.frustumCulled = false; torre.add(st.imCor, st.imTrap);
    let nc = 0, nt = 0;
    for (let k = 0; k < L; k++) {
      const seg = Array(N).fill(1), gl = nv.buracos[0] + Math.floor(r() * (nv.buracos[1] - nv.buracos[0] + 1)), g0 = Math.floor(r() * N);
      for (let j = 0; j < gl; j++) seg[(g0 + j) % N] = 0;
      if (r() < nv.armadilhas && k > 0) { const tl = 1 + Math.floor(r() * (nv.armTam || 3)), t0 = Math.floor(r() * N); for (let j = 0; j < tl; j++) { const q = (t0 + j) % N; if (seg[q] === 1) seg[q] = 2; } }
      const cor = new THREE.Color(pal[Math.floor(r() * pal.length)]), A = { k, seg, im: Array(N).fill(-1), quebrado: false, cor, vel: 0, rot0: 0, tipo: seg.slice() };
      if (nv.gira && k > 1 && r() < nv.gira[0]) { A.vel = nv.gira[1] * (r() < .5 ? -1 : 1) * (.7 + r() * .6); A.rot0 = r() * 6.28; }
      for (let i = 0; i < N; i++) {
        if (!seg[i]) continue; dummy.position.set(0, topoY(k), 0); dummy.rotation.set(0, i * S, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        if (seg[i] === 1) { st.imCor.setMatrixAt(nc, dummy.matrix); st.imCor.setColorAt(nc, cor); A.im[i] = nc++; } else { st.imTrap.setMatrixAt(nt, dummy.matrix); A.im[i] = nt++; }
      }
      st.aneis.push(A);
    }
    st.imCor.count = nc; st.imTrap.count = nt; st.imCor.instanceMatrix.needsUpdate = st.imTrap.instanceMatrix.needsUpdate = true; if (st.imCor.instanceColor) st.imCor.instanceColor.needsUpdate = true;
    // enfeites flutuando em volta da torre (cristais que giram devagar)
    { const n = 60 + Math.min(L, 30) * 2; st.enf = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.35, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3, metalness: .4, emissive: 0x333333 }), n); st.enf.frustumCulled = false; st.enfD = [];
      for (let i = 0; i < n; i++) { const a = r() * 6.283, rr = 4.5 + r() * 6; st.enfD.push({ x: Math.cos(a) * rr, y: 3 - r() * (L * SP + 6), z: Math.sin(a) * rr - 2, s: .5 + r() * 1.1, v: .5 + r() * 1.5, f: r() * 6 }); st.enf.setColorAt(i, col.setHex(tm.enf[i % tm.enf.length])); }
      st.enf.instanceColor.needsUpdate = true; mundo.add(st.enf); }
    // poste, altar de ouro no fim
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(RI - .02, RI - .02, L * SP + 3, 18), MAT_POSTE); poste.position.y = -(L * SP) / 2 + 1.5; mundo.add(poste);
    const altar = new THREE.Group(); const base = new THREE.Mesh(new THREE.CylinderGeometry(RO + .3, RO + .5, .7, 28), MAT.ouro); base.position.y = -.35; altar.add(base);
    const bau = new THREE.Mesh(new THREE.BoxGeometry(.9, .5, .6), new THREE.MeshStandardMaterial({ color: 0xb8642a, roughness: .6 })); bau.position.set(.9, .25, .3); altar.add(bau);
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.18, 0), MAT.gema[i % MAT.gema.length]); m.position.set(Math.cos(i * 1.3) * 1.2, .2, Math.sin(i * 1.3) * 1.2 - .2); altar.add(m); }
    altar.position.y = topoY(L); mundo.add(altar); st.plat = altar;
    T.jogadas = T.jogadasIni = nv.vidas; T.pontos = 0; T.modo = 'tor'; T.ocupado = false; T.metas = [{ t: 'torre', n: L, falta: L }];
  }
  function sair() { st.ativo = false; limpar(); }

  const falar = (txt, t = 1.8, reacao) => { if (st.fala > 0) return; st.fala = 2.2; if (reacao) Rei.reagir(reacao); Jogo.balao(Array.isArray(txt) ? pega(txt) : txt, t); };
  const norm = a => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const idxSob = A => Math.floor(norm(TB - st.psi - rotA(A)) / S) % N;
  const tipoSob = k => k >= st.L ? 9 : (st.aneis[k].quebrado ? 0 : st.aneis[k].seg[idxSob(st.aneis[k])]);

  function quebrarAnel(A, inclui) {
    A.quebrado = true; const y = topoY(A.k) - ESP / 2;
    for (let i = 0; i < N; i++) {
      const t = A.seg[i]; if (!t || (t === 2 && !inclui)) continue; const im = t === 1 ? st.imCor : st.imTrap, n = A.im[i];
      dummy.position.set(0, -9999, 0); dummy.scale.set(0, 0, 0); dummy.updateMatrix(); im.setMatrixAt(n, dummy.matrix); A.seg[i] = 0;
      const ang = norm(i * S + S / 2 + st.psi + rotA(A)), px = Math.cos(ang) * RBOLA, pz = -Math.sin(ang) * RBOLA, c = t === 1 ? [A.cor.r, A.cor.g, A.cor.b] : [.15, .15, .2];
      for (let q = 0; q < 5; q++) fxC.emitir(px + rnd(-.3, .3), y, pz + rnd(-.3, .3), { cor: c, tam: .22, tamF: .04, vx: Math.cos(ang) * rnd(2, 5), vy: rnd(1, 5), vz: -Math.sin(ang) * rnd(2, 5), grav: 12, vida: rnd(.5, .9) });
    }
    st.imCor.instanceMatrix.needsUpdate = st.imTrap.instanceMatrix.needsUpdate = true; fxB.emitir(0, y, 0, { tam: 5, vida: .3, cor: [1, 1, 1] }); Som.pancada(5);
  }
  function passou() { // a bola atravessou o anel kc
    st.kc++; st.serie++; T.pontos += 20 * st.serie; HUD.pontos(); const m = T.metas[0]; m.falta = st.L - st.kc; HUD.meta(m);
    if (st.serie === 3 && !st.fogo) { st.fogo = true; fogo.visible = true; Som.especial(); falar(['Bola de fogo!', 'Nada me para!', 'Esmaga tudo!'], 1.6, 'combo'); }
    else if (st.serie === 2) Rei.reagir('feliz');
  }
  function acertouEspinho() {
    st.vidasPerdidas++; T.jogadas--; HUD.jogadas(); st.serie = 0; st.fogo = false; fogo.visible = false; st.tremor = .4; Som.susto(); Rei.reagir('susto'); falar(['Ai, espinhos!', 'Essa doeu!', 'Cuidado com o preto!'], 1.8);
    fx.explosao(0, st.y, RBOLA, 24, { cor: [1, .2, .2], tam: .3, tamF: .05, v0: 2, v1: 5, grav: 6, vida0: .4, vida1: .8 });
    st.vy = BOUNCE; st.y += .05; if (T.jogadas <= 0) { st.fim = true; Rei.base('panico'); espera(.7).then(() => Jogo.perder()); }
  }
  function vitoria() {
    st.fim = true; st.venceu = true; const e = st.vidasPerdidas; T.jogadas = e === 0 ? T.jogadasIni : e === 1 ? Math.max(1, Math.ceil(T.jogadasIni * .2)) : 0; T.metas[0].falta = 0; HUD.meta(T.metas[0]);
    st.y = topoY(st.L) + RB; st.vy = 0; Rei.reagir('combo'); Som.uau(); fx.explosao(0, st.y + .5, 0, 80, { cor: [1, .9, .4], tam: .6, tamF: .05, v0: 3, v1: 9, grav: 3, vida0: .8, vida1: 1.5 }); Jogo.vencer();
  }

  function fisica(dt) {
    if (st.pausa > 0) { st.pausa -= dt; return; } // "toc" depois de quebrar um anel: dá tempo de girar para o próximo
    const quicar = k => { st.vy = BOUNCE; st.serie = 0; if (st.fogo) { st.fogo = false; fogo.visible = false; } st.quicou = true; if (st.somT <= 0) { Som.pop(); st.somT = .08; } fxB.emitir(0, topoY(k), RBOLA, { tam: 1, vida: .15, cor: [1, 1, 1] }); };
    st.vy = st.aperta ? -VSMASH : Math.max(-VMAX, st.vy - G_ * dt);
    const yAnt = st.y; st.y += st.vy * dt; const base0 = yAnt - RB, base1 = st.y - RB;
    // atravessou o plano de cima do anel kc?
    while (st.kc <= st.L) {
      const k = st.kc, yt = topoY(k); if (!(base0 > yt && base1 <= yt)) break;
      if (k >= st.L) { vitoria(); return; }
      const A = st.aneis[k], t = A.quebrado ? 0 : A.seg[idxSob(A)];
      if (t === 0) { passou(); continue; }
      if (st.aperta || st.fogo && st.vy < -9) {
        if (t === 2 && !st.fogo) { acertouEspinho(); st.y = yt + RB + .02; return; }
        const eraFogo = st.fogo; quebrarAnel(A, st.fogo); passou(); if (eraFogo) { st.fogo = false; fogo.visible = false; st.serie = 0; } /* o fogo vale para um anel só */ st.pausa = eraFogo ? .05 : .11; return;
      }
      st.y = yt + RB + .001; quicar(k); break; // quicou em cima
    }
    if (st.vy > 0 && st.y > topoY(st.kc) + 2.4) st.vy = Math.min(st.vy, 3); // não sobe demais
  }

  return {
    cena, cam, fx: [fx, fxC, fxB], get ativo() { return st.ativo; }, carregar, sair,
    enquadrar() { const a = L.tab.w / L.tab.h; cam.aspect = a; cam.fov = clamp(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(24)) / Math.min(a, 1.1)) * 180 / Math.PI, 44, 78); cam.updateProjectionMatrix(); },
    async entrada() { st.camY = st.y + 2.6; },
    toque(tipo, e) {
      if (!st.ativo || !T.ativo || st.fim) { st.aperta = st.dedo = false; return; }
      if (tipo === 'down') { Som.init(); st.dedo = st.aperta = true; st.ultX = e.clientX; }
      else if (tipo === 'move') { if (st.dedo) { st.psi += (e.clientX - st.ultX) * .014; st.ultX = e.clientX; } }
      else st.dedo = st.aperta = false;
    },
    recarregar() { st.fim = false; st.vy = BOUNCE; st.y = topoY(st.kc) + RB + 1; Rei.parar(); },
    girar(d) { st.psi += d; }, pressionar(b) { st.aperta = !!b; },
    estado() { const k = st.kc; return { y: st.y, kc: k, L: st.L, fogo: st.fogo, aperta: st.aperta, sob: tipoSob(k), ab: [-2, -1, 0, 1, 2].map(o => 0), fim: st.fim, venceu: st.venceu, perdidas: st.vidasPerdidas, segs: st.aneis[k] ? [...st.aneis[k].seg] : [], idx: k < st.L ? idxSob(st.aneis[k]) : 0, psi: st.psi + (k < st.L ? rotA(st.aneis[k]) : 0), S, N }; },
    async festa() {
      await espera(.5); let n = 0;
      while (T.jogadas > 0) { const q = 1; T.jogadas -= q; HUD.jogadas(); T.pontos += 200; HUD.pontos(); n++; const x = rnd(-3, 3), y = st.y + rnd(1, 4), c = corRGB(pega(COR_HEX)); Som.estrela(n % 3); fx.explosao(x, y, rnd(-1, 2), 50, { cor: c, tam: .6, tamF: .1, v0: 2, v1: 6, grav: 2, vida0: .8, vida1: 1.4 }); await espera(.3); }
      await espera(.5);
    },
    update(dt) {
      if (!st.ativo) return; st.t += dt; st.fala -= dt; st.somT -= dt;
      if (T.ativo && !st.fim && !pausado()) { const sub = Math.ceil(dt / .012); for (let i = 0; i < sub && !st.fim; i++) fisica(dt / sub); }
      torre.rotation.y = st.psi;
      { const k0 = Math.max(0, st.kc - 1), k1 = Math.min(st.L - 1, st.kc + 9); let sujo = false;
        for (let k = k0; k <= k1; k++) { const A = st.aneis[k]; if (!A.vel || A.quebrado) continue; const rr = rotA(A); for (let i = 0; i < N; i++) { const t = A.seg[i]; if (!t) continue; dummy.position.set(0, topoY(k), 0); dummy.rotation.set(0, i * S + rr, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); (t === 1 ? st.imCor : st.imTrap).setMatrixAt(A.im[i], dummy.matrix); sujo = true; } }
        if (sujo) st.imCor.instanceMatrix.needsUpdate = st.imTrap.instanceMatrix.needsUpdate = true; }
      if (st.enf) { for (let i = 0; i < st.enfD.length; i++) { const d = st.enfD[i]; dummy.position.set(d.x, d.y + Math.sin(st.t * d.v + d.f) * .4, d.z); dummy.rotation.set(st.t * d.v, st.t * d.v * .7 + d.f, 0); dummy.scale.setScalar(d.s); dummy.updateMatrix(); st.enf.setMatrixAt(i, dummy.matrix); } st.enf.instanceMatrix.needsUpdate = true; }
      if (st.aperta && !st.fim && T.ativo) fxB.emitir(Math.cos(TB) * RBOLA + rnd(-.1, .1), st.y + .25, -Math.sin(TB) * RBOLA, { tam: .5, vida: .25, cor: st.fogo ? [1, .5, .1] : [1, .85, .4], vy: 2 });
      bola.position.set(Math.cos(TB) * RBOLA, st.y, -Math.sin(TB) * RBOLA); bola.rotation.y += dt * 4; const sq = clamp(1 + Math.abs(st.vy) * .012 * (st.aperta ? 1.5 : 1), 1, 1.3); bola.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      if (st.fogo) { fogo.scale.setScalar(1 + Math.sin(st.t * 30) * .08); fx.emitir(bola.position.x + rnd(-.1, .1), st.y - .1, bola.position.z + rnd(-.1, .1), { cor: [1, rnd(.3, .6), .1], tam: .35, tamF: .02, vy: rnd(1, 3), vida: .35 }); }
      // marcador: o que está embaixo da bola
      const k = st.kc; if (k <= st.L && !st.fim) { const t = tipoSob(k); marcador.visible = true; marcador.position.set(bola.position.x, topoY(k) + .02, bola.position.z); marcador.material.color.setHex(t === 0 ? 0x66ff99 : t === 2 ? 0xff3344 : t === 9 ? 0xffd34d : 0xffffff); marcador.scale.setScalar(1 + Math.sin(st.t * 8) * .12); } else marcador.visible = false;
      // câmera acompanha a descida
      st.camY = lerp(st.camY, st.y + 2.7, Math.min(1, dt * 7)); const tz = 8.6, tr = st.tremor > 0 ? (st.tremor -= dt, rnd(-1, 1) * st.tremor * .15) : 0;
      cam.position.set(tr, st.camY + 1.2, tz); cam.lookAt(0, st.camY - 2.8, 0); ceu.position.copy(cam.position);
      fx.tick(dt); fxC.tick(dt); fxB.tick(dt);
    },
  };
})();
