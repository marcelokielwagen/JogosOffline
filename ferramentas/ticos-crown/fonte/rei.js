'use strict';
// Rei Minhoca, o Amaldiçoado: alto, magro e curvado, máscara de osso rachada com olhos de brasa, coroa de ferro negro
// quebrada, armadura gasta e manto de penas. O corvo mora no ombro dele. Nos combos flutua e o manto se abre; no perigo as
// rachaduras acendem; na derrota se desfaz em corvos e só sobra a coroa.
const Rei = (() => {
  const cena = new THREE.Scene(); cena.environment = ENV_SOMBRIO; cena.environmentIntensity = .55;
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 60);
  cena.add(new THREE.HemisphereLight(0xcbb8b0, 0x2a1410, .7));
  const luzF = new THREE.DirectionalLight(0xffc48a, 2.6); luzF.position.set(-3, 3.5, 4.5); cena.add(luzF);
  const contra = new THREE.DirectionalLight(0xff6a2a, 3.4); contra.position.set(3.5, 2.2, -3); cena.add(contra);
  const contra2 = new THREE.DirectionalLight(0xb8c0d0, 2.4); contra2.position.set(-3.5, 4, -3.5); cena.add(contra2);
  const mPano = new THREE.MeshPhysicalMaterial({ color: 0x2a0d14, roughness: .85, sheen: .6, sheenRoughness: .5, sheenColor: new THREE.Color(0x8a2a34), side: THREE.DoubleSide });
  const mCapuz = new THREE.MeshPhysicalMaterial({ color: 0x120c10, roughness: .9, sheen: .5, sheenColor: new THREE.Color(0x5a3a3a), side: THREE.DoubleSide });
  const mFerro = Foto.mat('metal', { color: 0x6a5f5c, metalness: .85, roughness: 1, rep: [2, 1] });
  const mFerroN = new THREE.MeshStandardMaterial({ color: 0x2a2628, metalness: .95, roughness: .38 });
  const mOuroV = new THREE.MeshStandardMaterial({ color: 0xa87a34, metalness: 1, roughness: .38 });
  const mPena = new THREE.MeshPhysicalMaterial({ color: 0x121016, roughness: .42, sheen: 1, sheenRoughness: .3, sheenColor: new THREE.Color(0x4a4358), side: THREE.DoubleSide });
  const mDente = new THREE.MeshStandardMaterial({ color: 0xc9b388, roughness: .5 });
  const mRubi = new THREE.MeshPhysicalMaterial({ color: 0xb00018, roughness: .06, clearcoat: 1, flatShading: true, emissive: 0xff1020, emissiveIntensity: .6 });
  const mMalha = new THREE.MeshStandardMaterial({ color: 0x1c181a, metalness: .5, roughness: .7 });
  const malha = (g, m, pai, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); pai.add(o); return o; };

  const raiz = new THREE.Group(); cena.add(raiz);
  // estrado de pedra com velas
  const palco = new THREE.Group(); cena.add(palco);
  malha(tuboUV(1.02, 1.1, .2, 40, 1.4), Foto.mat('pedra', { color: 0x9a8f8a }), palco, 0, -.1); malha(tuboUV(1.25, 1.34, .2, 40, 1.4), Foto.mat('pedra', { color: 0x7d7470 }), palco, 0, -.3);
  const fogoM = matFogo(), velas = [];
  for (const [x, z, h] of [[-.92, .35, .2], [-.8, .5, .12], [.95, .3, .16], [.84, .48, .24], [-1.02, .1, .1]]) { malha(new THREE.CylinderGeometry(.045, .055, h, 10), mDente, palco, x, h / 2, z); const f = malha(GEO_FOGO, fogoM, palco, x, h + .01, z); f.scale.set(.11, .11, .11); velas.push(f); }

  const corpo = new THREE.Group(); raiz.add(corpo); const tronco = new THREE.Group(); corpo.add(tronco);
  // saia comprida, pregueada e esfarrapada
  const saiaG = new THREE.CylinderGeometry(.24, .56, 1.25, 72, 10, true); { const p = saiaG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), f = (.625 - y) / 1.25, k = 1 + f * .14 * Math.sin(a * 11) + f * .05 * Math.sin(a * 23 + 1); p.setXYZ(i, x * k, y + (f > .95 ? .1 * Math.abs(Math.sin(a * 7.3) * Math.sin(a * 17 + 2)) : 0), z * k * .85); } saiaG.computeVertexNormals(); }
  malha(saiaG, mPano, tronco, 0, .635);
  for (const [a, l] of [[-.5, .5], [0, .62], [.5, .5]]) { const g = new THREE.Group(); g.position.set(Math.sin(a) * .29, 1.2, Math.cos(a) * .25); g.rotation.set(-.2, a, 0); const s = new THREE.Shape(); s.moveTo(-.12, 0); s.lineTo(.12, 0); s.lineTo(.13, -l * .7); s.lineTo(0, -l); s.lineTo(-.13, -l * .7); s.closePath(); malha(extrudar(s, .015, .012, 1), mFerro, g, 0, -l / 2); tronco.add(g); }
  // couraça
  const V2 = THREE.Vector2, peito = malha(new THREE.LatheGeometry([[.22, 0], [.235, .1], [.225, .2], [.3, .38], [.345, .55], [.32, .68], [.2, .78], [.1, .82]].map(q => new V2(...q)), 36), mFerro, tronco, 0, 1.12, .02); peito.scale.z = .74;
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.TorusGeometry(.25 + i * .018, .013, 6, 20, 1.1), mOuroV); c.position.set(0, 1.35 + i * .075, .02); c.rotation.set(Math.PI / 2, 0, s > 0 ? .12 : Math.PI - 1.22); c.scale.set(1, .78, 1); tronco.add(c); }
  const cor = malha(GEO.gema[0], mRubi, tronco, 0, 1.62, .27); cor.scale.setScalar(.22); malha(new THREE.TorusGeometry(.1, .02, 8, 24), mOuroV, tronco, 0, 1.62, .26);
  const cinto = malha(new THREE.TorusGeometry(.245, .035, 8, 36), mOuroV, tronco, 0, 1.17); cinto.rotation.x = Math.PI / 2; cinto.scale.y = .82;
  // ombreiras com espinhos
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(.4 * s, 1.8, 0); g.rotation.z = -s * .5; for (let i = 0; i < 3; i++) { const o = malha(new THREE.SphereGeometry(.2 - i * .02, 20, 10, 0, 6.283, 0, 1.25), mFerro, g, s * i * .04, -.07 * i); o.scale.set(1, .75, 1); } for (let i = 0; i < 3; i++) { const e = malha(new THREE.ConeGeometry(.035, .2 - i * .03, 8), mFerroN, g, s * (-.05 + i * .08), .18 - i * .035, .02); e.rotation.z = -s * i * .35; } tronco.add(g); }
  // braços compridos, com cotovelo e garras
  function braco(s) {
    const g = new THREE.Group(); g.position.set(.42 * s, 1.74, 0); malha(new THREE.CapsuleGeometry(.062, .34, 6, 12), mMalha, g, 0, -.2);
    const c = new THREE.Group(); c.position.y = -.42; g.add(c); malha(new THREE.SphereGeometry(.082, 14, 10), mFerro, c); const esp = malha(new THREE.ConeGeometry(.04, .16, 8), mFerroN, c, 0, .02, -.1); esp.rotation.x = -1.9;
    malha(new THREE.CylinderGeometry(.1, .058, .34, 14, 1), mFerro, c, 0, -.2); const m = new THREE.Group(); m.position.y = -.4; c.add(m); malha(new THREE.SphereGeometry(.065, 12, 10), mMalha, m).scale.set(1, 1.1, .6);
    for (let i = 0; i < 5; i++) { const d = new THREE.Group(), pol = i === 4; d.position.set(pol ? -s * .06 : (i - 1.5) * .034, pol ? .01 : -.05, .01); d.rotation.set(-.35, 0, pol ? -s * .9 : (i - 1.5) * .14); malha(new THREE.CapsuleGeometry(.014, .07, 4, 8), mMalha, d, 0, -.045); const k = new THREE.Group(); k.position.y = -.095; k.rotation.x = -.45; d.add(k); const u = malha(new THREE.ConeGeometry(.016, .13, 8), mFerroN, k, 0, -.06); u.rotation.x = Math.PI; m.add(d); }
    tronco.add(g); return { g, c };
  }
  const bE = braco(-1), bD = braco(1);
  // capa esfarrapada
  const capaGeo = new THREE.PlaneGeometry(1.1, 1.75, 14, 14); capaGeo.translate(0, -.875, 0); { const p = capaGeo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -1.7) p.setY(i, -1.72 + .22 * Math.abs(Math.sin(p.getX(i) * 17) * Math.cos(p.getX(i) * 7))); }
  const capa = malha(capaGeo, mPano, tronco, 0, 1.86, -.2), capaOrig = capaGeo.attributes.position.array.slice();
  // manto de penas: fileiras em volta dos ombros; "abre" levanta tudo
  const GEO_PENA = (() => { const p = [], N = 6, L = .36, W = .062, q = []; for (let i = 0; i <= N; i++) { const t = i / N, w = W * Math.sin(Math.PI * Math.min(1, .16 + t * .84)) ** .6 * (1 - t * .25), y = -L * t, z = .05 * t * t; q.push([[-w, y, z - .012], [0, y, z + .008], [w, y, z - .012]]); } q[N] = [[0, -L * 1.04, .05], [0, -L * 1.04, .05], [0, -L * 1.04, .05]]; for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) p.push(...q[i][k], ...q[i + 1][k], ...q[i + 1][k + 1], ...q[i][k], ...q[i + 1][k + 1], ...q[i][k + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; })();
  const PENAS = []; for (let f = 0; f < 5; f++) { const n = 20 + f * 5; for (let i = 0; i < n; i++) { const a = (i + (f % 2) * .5) / n * 6.283, fr = Math.sin(a) > .72 ? 1 : 0; if (fr && f > 1) continue; PENAS.push({ a: a + rnd(-.05, .05), f, inc: .95 - f * .13 + rnd(-.1, .1), g: rnd(-.15, .15), s: rnd(.85, 1.15) * (.85 + f * .09) }); } }
  const manto = new THREE.InstancedMesh(GEO_PENA, mPena, PENAS.length); manto.frustumCulled = false; tronco.add(manto); const dm = new THREE.Object3D(); dm.rotation.order = 'YXZ'; let abreV = -1;
  function porManto(ab) { if (Math.abs(ab - abreV) < .004) return; abreV = ab; PENAS.forEach((q, i) => { const rx = .15 + q.f * .078, rz = .13 + q.f * .05, c = Math.cos(q.a), s = Math.sin(q.a); dm.position.set(c * rx, 2.0 - q.f * .062 - (rx - .15) * .12, s * rz - .02); dm.rotation.set(-(q.inc + ab * (1.15 + (q.f % 2) * .25)), Math.atan2(c, s), q.g); dm.scale.setScalar(q.s * (1 + ab * .3)); dm.updateMatrix(); manto.setMatrixAt(i, dm.matrix); }); manto.instanceMatrix.needsUpdate = true; }

  // ---------- cabeça: caveira-máscara ----------
  const cabeca = new THREE.Group(); cabeca.position.set(0, 2.2, .12); tronco.add(cabeca);
  const texRacha = (cor, fundo, sombra) => texCanvas(1024, 512, (g, w, h) => {
    g.fillStyle = fundo; g.fillRect(0, 0, w, h); if (sombra) for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .6 ? '70,45,25' : '255,245,220'},${rnd(.02, .09)})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, rnd(2, 26), rnd(1, 9), rnd(0, 3), 0, 7); g.fill(); }
    let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.strokeStyle = cor; g.lineCap = 'round';
    const risco = (x, y, a, n, l) => { g.lineWidth = l; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 13; y += Math.sin(a) * 13; g.lineTo(x, y); if (l > 1.6 && r() < .3) { g.stroke(); risco(x, y, a + (r() < .5 ? 1 : -1), 4, l * .55); g.lineWidth = l; g.beginPath(); g.moveTo(x, y); } } g.stroke(); };
    risco(292, 92, 1.75, 9, 5); risco(236, 100, .7, 5, 3); risco(196, 268, 2.2, 6, 3.4); risco(318, 262, .9, 6, 4); risco(268, 86, -.4, 6, 2.6);
  });
  const mOsso = new THREE.MeshStandardMaterial({ map: texRacha('#1c0f0a', '#d8c7a2', true), vertexColors: true, roughness: .62, emissive: 0xff5a14, emissiveMap: texRacha('#ffffff', '#000000'), emissiveIntensity: .1 });
  const caveira = new THREE.SphereGeometry(1, 72, 56); { const p = caveira.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const ax = Math.abs(x), sg = Math.sign(x) || 1, f = suave(.05, .5, z), orb = sino((ax - .37) / .2, (y + .06) / .19) * f, nar = sino(x / (.09 + Math.max(0, -.2 - y) * .3), (y + .4) / .13) * f, bai = suave(-.15, -.85, y);
    let X = ax * (1 + .07 * suave(0, .6, y)) * lerp(1, .66, bai), Z = z; Z -= .34 * orb + .16 * nar; Z += .07 * sino((ax - .33) / .3, (y - .22) / .1) * f + .06 * sino(x / .1, (y + .13) / .13) * f + .09 * sino((ax - .58) / .17, (y + .32) / .12) * f + .1 * suave(-.5, -.7, y) * f * (1 - ax);
    X *= 1 + .1 * sino((ax - .62) / .2, (y + .3) / .12); X *= 1 - .2 * sino((ax - .55) / .25, (y + .6) / .15); Z -= .1 * sino((ax - .55) / .2, (y + .62) / .15) * f; const Y = Math.max(y, -.74 + (z < 0 ? .25 : 0));
    p.setXYZ(i, X * sg * .3, Y * .37, Z * .33); const e = clamp(1 - 1.02 * orb ** .8 - .95 * nar - .45 * sino((ax - .55) / .2, (y + .62) / .16) * f, .012, 1) * (.72 + .28 * suave(-.7, .4, y)); c.set([e, e * lerp(.86, 1, e), e * lerp(.72, 1, e)], i * 3); }
    caveira.setAttribute('color', new THREE.BufferAttribute(c, 3)); caveira.computeVertexNormals(); }
  const cranio = malha(caveira, mOsso, cabeca);
  const mOsso2 = new THREE.MeshStandardMaterial({ color: 0xb39f78, roughness: .65 }), queixo = new THREE.Group(); queixo.position.set(0, -.14, 0); cabeca.add(queixo);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), GJ = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.2, .02, -.02), V(-.195, -.12, .05), V(-.12, -.2, .2), V(0, -.215, .265), V(.12, -.2, .2), V(.195, -.12, .05), V(.2, .02, -.02)]), 40, .042, 10); malha(GJ, mOsso2, queixo).scale.y = 1.05;
  const dente = extrudar(retRedondo(.03, .06, .01), .018, .005, 1), dentes = (pai, y, n, cima) => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .235; if (cima && i === 7) continue; const d = malha(dente, mDente, pai, Math.sin(a) * .15, y, Math.cos(a) * .16 + .105); d.rotation.y = a; d.scale.y = 1 - Math.abs(a) * .3 + (i % 3) * .06; } };
  dentes(cabeca, -.292, 10, true); dentes(queixo, -.165, 9);
  // brasas dos olhos
  const olhos = [], mBrasa = new THREE.MeshBasicMaterial({ color: 0xffb060, toneMapped: false }), texHalo = texCanvas(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,190,110,1)'); r.addColorStop(.16, 'rgba(255,110,30,.75)'); r.addColorStop(.5, 'rgba(255,50,10,.18)'); r.addColorStop(1, 'rgba(255,40,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const mHalo = new THREE.SpriteMaterial({ map: texHalo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(.108 * s, -.018, .2); cabeca.add(g); const b = malha(new THREE.SphereGeometry(.03, 14, 10), mBrasa, g), h = new THREE.Sprite(mHalo); h.position.z = .1; g.add(h); olhos.push({ g, b, h, x: .108 * s, s }); }
  // capuz
  const capG = new THREE.SphereGeometry(1, 48, 36); { const p = capG.attributes.position, idx = capG.index.array, novo = []; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + .05 * Math.sin(Math.atan2(x, y) * 9) * (1 - Math.abs(z)); p.setXYZ(i, x * .395 * k * (y < -.3 ? 1.12 : 1), y * .47 * k, z * .42 - .05 - (y > .4 && z < 0 ? (y - .4) * .25 : 0)); } for (let i = 0; i < idx.length; i += 3) { let zz = 0, yy = 0; for (let k = 0; k < 3; k++) { zz += p.getZ(idx[i + k]) / 3; yy += p.getY(idx[i + k]) / 3; } if (zz < .1 + Math.max(0, yy - .28) * 1.6) novo.push(idx[i], idx[i + 1], idx[i + 2]); } capG.setIndex(novo); capG.computeVertexNormals(); }
  malha(capG, mCapuz, cabeca, 0, .02, -.02);
  // coroa de ferro negro, quebrada
  function fazCoroa() {
    const g = new THREE.Group(), al = [.34, .22, .28, .08, .3, .2, .36, .24, .27]; const b = malha(new THREE.CylinderGeometry(.325, .3, .1, 40, 1, true), mFerroN, g); b.material = mFerroN.clone(); b.material.side = THREE.DoubleSide;
    for (const y of [-.05, .05]) { const t = malha(new THREE.TorusGeometry(y > 0 ? .326 : .301, .013, 6, 44), mOuroV, g, 0, y); t.rotation.x = Math.PI / 2; }
    al.forEach((h, i) => { const a = Math.PI / 2 + i / al.length * 6.283, e = malha(new THREE.ConeGeometry(.055, h, 4), mFerroN, g, Math.cos(a) * .33, .05 + h / 2, Math.sin(a) * .33); e.scale.z = .5; e.rotation.set(Math.sin(a) * .16, -a + Math.PI / 2, -Math.cos(a) * .16, 'ZXY'); });
    const j = malha(GEO.gema[0], mRubi, g, 0, 0, .335); j.scale.setScalar(.17); for (const s of [-1, 1]) { const k = malha(GEO.gema[4], mRubi, g, s * .2, 0, .262); k.scale.setScalar(.085); } return g;
  }
  const coroa = fazCoroa(); coroa.position.set(0, .3, -.01); cabeca.add(coroa); const coroaChao = fazCoroa(); coroaChao.visible = false; raiz.add(coroaChao);

  // ---------- o corvo ----------
  const corvo = new THREE.Group(); raiz.add(corvo); const cCorpo = new THREE.Group(); corvo.add(cCorpo); const mCor = new THREE.MeshPhysicalMaterial({ color: 0x141118, roughness: .4, sheen: 1, sheenColor: new THREE.Color(0x4a4a70), sheenRoughness: .3 });
  { const b = malha(new THREE.SphereGeometry(.13, 20, 14), mCor, cCorpo, 0, .14, 0); b.scale.set(.82, .85, 1.35); b.rotation.x = -.5; const r = malha(new THREE.ConeGeometry(.07, .3, 6), mCor, cCorpo, 0, .06, -.24); r.scale.z = .35; r.rotation.x = -1.95; for (const s of [-1, 1]) malha(new THREE.CylinderGeometry(.008, .008, .09, 5), mFerroN, cCorpo, s * .04, .02, .02); }
  const cCab = new THREE.Group(); cCab.position.set(0, .27, .1); cCorpo.add(cCab); malha(new THREE.SphereGeometry(.082, 18, 14), mCor, cCab); { const k = malha(new THREE.ConeGeometry(.034, .16, 10), mFerroN, cCab, 0, -.012, .13); k.rotation.x = Math.PI / 2 + .12; for (const s of [-1, 1]) malha(new THREE.SphereGeometry(.014, 8, 6), mBrasa, cCab, s * .062, .02, .045); }
  const asas = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .09, .19, .04); cCorpo.add(g); for (let i = 0; i < 6; i++) { const p = malha(GEO_PENA, mCor, g, s * i * .015, 0, -.03 * i); p.rotation.set(1.05 - i * .04, 0, s * i * .09); p.scale.set(1.2, .72 + i * .06, 1); } return g; });

  const fx = new Particulas(cena, 300, TEX_BRILHO), fxF = new Particulas(cena, 260, TEX_PONTO), bando = new Bando(cena, 30);

  // ---------- comportamento ----------
  // olho: brilho, altura (achatado = bravo), tamanho; rac = rachaduras acesas; boca = queixo aberto; ab = manto aberto
  const EXP = {
    normal: { luz: .8, alt: .8, tam: 1, rac: .12, boca: 0, ab: 0 }, esforco: { luz: 1.2, alt: .55, tam: 1, rac: .5, boca: .1, ab: .08 }, aceno: { luz: 1.1, alt: .8, tam: 1.05, rac: .15, boca: .12, ab: .08 },
    feliz: { luz: 1.5, alt: .6, tam: 1.15, rac: .35, boca: .2, ab: .28 }, combo: { luz: 2.6, alt: .95, tam: 1.6, rac: 1.7, boca: .42, ab: 1 }, susto: { luz: 1.7, alt: 1.35, tam: .72, rac: .8, boca: .35, ab: .3 },
    panico: { luz: 1.9, alt: 1.2, tam: .8, rac: 2.6, boca: .22, ab: .15 }, vitoria: { luz: 2.4, alt: .9, tam: 1.5, rac: 1.2, boca: .3, ab: 1 }, triste: { luz: .25, alt: .4, tam: .6, rac: 3, boca: .4, ab: .5 },
  };
  const extra = { y: 0, sx: 1, sy: 1, rz: 0, ry: 0 }; // o resgate usa: boiar, esmagar, tombar
  let base = 'normal', reacao = null, tR = 0, durR = 0, t = 0, piscaT = 2, piscaV = 0, lookX = 0, lookY = 0, alvoLX = 0, alvoLY = 0, lookTempo = 0, coroaA = 0, coroaV = 0, yAnt = 0, vAnt = 0, brasaT = 0, calor = 0, desf = 0, desfeito = false, vooC = 0, pulaC = 0, falaC = 0;
  const pose = { y: 0, sy: 1, rotY: 0, rotX: .1, bE: .2, bD: .2, bEx: 0, bDx: 0, cE: .5, cD: .5, cabX: 0, cabY: 0, cabZ: 0, x: 0 }, face = { ...EXP.normal };
  const DUR = { feliz: 1.6, combo: 2.4, susto: 1.2, aceno: 2.2, vitoria: 1e9, triste: 1e9 }, vTmp = new THREE.Vector3(), S = Math.sin;
  function reagir(tipo) {
    reacao = tipo; tR = 0; durR = DUR[tipo] || 1.5; if (/combo|vitoria/.test(tipo)) { coroaV += 3; vooC = Math.max(vooC, .01); for (let i = 0; i < 34; i++) fxF.emitir(rnd(-.7, .7), rnd(.1, 2.3), rnd(-.3, .5), { vx: rnd(-.5, .5), vy: rnd(.8, 2.4), vida: rnd(.6, 1.4), tam: rnd(.03, .08), cor: pega([[1, .45, .1], [1, .7, .25], [1, .25, .05]]), arr: .8 }); }
    if (tipo === 'aceno') falaC = 1.4; if (tipo === 'feliz') pulaC = 1; if (tipo === 'susto') { coroaV -= 5; pulaC = 1; }
    if (tipo === 'triste' && !desfeito) { desfeito = true; Som.corvos?.(); for (let i = 0; i < 26; i++) { const a = rnd(0, 6.28), y0 = rnd(.3, 2.3), r = rnd(2.5, 4), g = rnd(1.5, 3); bando.voar(rnd(1.4, 2.4), (k, v) => { const e = k * k; v.set(Math.cos(a + k * g) * (.15 + r * e), y0 + e * rnd(2.6, 2.6) + S(k * 9 + i) * .06, S(a + k * g) * (.15 + r * .6 * e)); return Math.min(1, k * 6); }, rnd(.34, .55), i * .035); } }
  }
  function update(dt) {
    t += dt; tR += dt; if (reacao && tR > durR) reacao = null; const ex = reacao || base, E = EXP[ex] || EXP.normal;
    if (ex !== 'triste') desfeito = false; desf = clamp(desf + (desfeito ? dt / 1.1 : -dt / .55), 0, 1);
    piscaT -= dt; if (piscaT < 0) { piscaV += dt * 9; if (piscaV >= 2) { piscaV = 0; piscaT = rnd(2.4, 6); } } const pisca = piscaV > 0 ? 1 - Math.abs(piscaV - 1) : 0;
    lookTempo -= dt; if (lookTempo < 0) { const k = Math.exp(-dt * 1.2); alvoLX *= k; alvoLY *= k; if (Math.random() < dt * .35) { alvoLX = rnd(-.7, .7); alvoLY = rnd(-.2, .5); lookTempo = rnd(.8, 2); } }
    const kl = 1 - Math.exp(-dt * 6); lookX = lerp(lookX, alvoLX, kl); lookY = lerp(lookY, alvoLY, kl);
    const P = { y: 0, sy: 1 + S(t * 1.5) * .006, rotY: S(t * .5) * .05, rotX: .1, bE: .2 + S(t * 1.5) * .03, bD: .2 + S(t * 1.5 + 1) * .03, bEx: -.08, bDx: -.08, cE: .55, cD: .55, cabX: .04 + lookY * .25, cabY: lookX * .5, cabZ: S(t * .7) * .05, x: 0 };
    switch (ex) {
      case 'aceno': P.bD = 1.05; P.bDx = -.75; P.cD = 1.35 + S(t * 5) * .25; P.cabZ = -.14; P.rotX = .16; break;                             // chama com a garra
      case 'feliz': { const b = Math.abs(S(tR * 5)); P.bE = .45; P.bD = .45; P.bEx = P.bDx = -.7; P.cE = P.cD = 1.5 + b * .3; P.cabX = -.12 + b * .16; P.rotX = .02; break; } // esfrega as garras, rindo
      case 'combo': case 'vitoria': { const k = suave(0, .5, tR), q = ex === 'combo' ? suave(2.4, 1.9, tR) : 1; P.y = (.26 + S(t * 2.6) * .05) * k * q; P.rotX = -.12; P.bE = P.bD = 1.75 + S(t * 2) * .1; P.bEx = P.bDx = -.25; P.cE = P.cD = .75; P.cabX = -.26; P.cabZ = S(t * 3) * .06; break; } // flutua de braços abertos
      case 'susto': { const k = Math.max(0, 1 - tR * 1.6); P.rotX = -.16; P.bE = P.bD = .9; P.bEx = P.bDx = -.7; P.cE = P.cD = 1.5; P.x = S(t * 46) * .02 * k; P.cabX = -.1; break; }
      case 'panico': P.x = S(t * 38) * .012; P.rotX = .2; P.bE = P.bD = 1.95; P.bEx = P.bDx = -.35; P.cE = P.cD = 2.25; P.cabY = S(t * 5) * .22; P.cabX = .12; break;          // garras na cabeça
      case 'esforco': P.rotX = .24; P.bE = P.bD = .35; P.bEx = P.bDx = -1.4; P.cE = P.cD = .25; P.x = S(t * 30) * .01; P.cabX = .1; P.cabY = .2; break;
      case 'triste': P.rotX = .45; P.cabX = .4; P.bE = P.bD = .5; break;
    }
    const k = 1 - Math.exp(-dt * 9); for (const n in P) pose[n] = lerp(pose[n], P[n], k); for (const n in face) face[n] = lerp(face[n], E[n], 1 - Math.exp(-dt * 8));
    calor = Math.max(0, calor - dt * .5); const luz = face.luz * (1 - pisca * .85) * (1 + S(t * 17) * .06 + S(t * 7.3) * .08) + calor * 1.2, ab = clamp(face.ab + calor * .3 + (ex === 'combo' || ex === 'vitoria' ? S(t * 3) * .06 : S(t * 1.5) * .015), 0, 1.15);
    corpo.position.set(pose.x, pose.y + extra.y, 0); const q = 1 / Math.sqrt(pose.sy), d = suave(0, 1, desf); tronco.scale.set(q * extra.sx * (1 + d * .25), Math.max(.02, pose.sy * extra.sy * (1 - d)), q * extra.sx * (1 + d * .25)); tronco.rotation.set(pose.rotX, 0, extra.rz); tronco.visible = desf < .97;
    raiz.rotation.y = pose.rotY + extra.ry; bE.g.rotation.set(pose.bEx, 0, -pose.bE); bD.g.rotation.set(pose.bDx, 0, pose.bD); bE.c.rotation.x = -pose.cE; bD.c.rotation.x = -pose.cD; cabeca.rotation.set(pose.cabX, pose.cabY, pose.cabZ); queixo.rotation.x = face.boca + (ex === 'feliz' ? Math.abs(S(tR * 14)) * .12 : 0); porManto(ab);
    for (const o of olhos) { o.g.position.set(o.x + lookX * .022, -.018 - lookY * .014, .2); o.b.scale.set(face.tam * (1 + (1 - face.alt) * .3), Math.max(.08, face.alt * face.tam * (1 - pisca)), .6); o.b.rotation.z = -o.s * (face.alt < .7 ? .4 : 0); o.h.scale.setScalar(.2 + luz * .16); } mHalo.opacity = clamp(.3 + luz * .33, 0, 1); mBrasa.color.setRGB(1 + luz * .3, .4 + luz * .16, .1 + luz * .08);
    mOsso.emissiveIntensity = face.rac * (.75 + S(t * 9) * .25) + calor * 1.5; mRubi.emissiveIntensity = .55 + .45 * Math.max(0, S(t * 3.1)) ** 6 + face.rac * .3 + calor;
    const sdt = Math.max(dt, 1e-3), vy = (pose.y - yAnt) / sdt, ay = (vy - vAnt) / sdt; yAnt = pose.y; vAnt = vy; coroaV += (-70 * coroaA - 7 * coroaV + clamp(-ay * .03, -6, 6)) * dt; coroaA = clamp(coroaA + coroaV * dt, -.3, .3); coroa.rotation.set(-.08, 0, -.09 + coroaA * .6); coroa.position.y = .3 + Math.abs(coroaA) * .05;
    coroaChao.visible = desf > .9; if (coroaChao.visible) { const c = suave(.9, 1, desf); coroaChao.position.set(.1, .13 + (1 - c) * .6, .15); coroaChao.rotation.set(-.5, .4, .35 * c); }
    const pa = capaGeo.attributes.position, vento = .1 + ab * .5; for (let i = 0; i < pa.count; i++) { const ox = capaOrig[i * 3], oy = capaOrig[i * 3 + 1], f = -oy / 1.75; pa.setXYZ(i, ox * (.6 + f * .75 + ab * f * .9), oy + f * vento * .25, -f * f * (.2 + vento * .55) - f * .06 * S(t * 2.2 + ox * 5 - f * 3) - Math.abs(ox) * .2 * (1 - f) * -.4); } pa.needsUpdate = true; capaGeo.computeVertexNormals();
    // corvo: pousado no ombro (ou na coroa caída); nos combos dá uma volta em torno do rei
    if (vooC > 0) { vooC += dt / 2.3; if (vooC >= 1) vooC = 0; } pulaC = Math.max(0, pulaC - dt * 2.2); falaC = Math.max(0, falaC - dt); const cd = suave(.55, 1, desf);
    vTmp.set(.44, 2.06, .02).applyEuler(tronco.rotation); const px = lerp(vTmp.x * tronco.scale.x + pose.x, .1, cd), py = lerp(vTmp.y * (desf > .5 ? 1 : tronco.scale.y) + corpo.position.y, .28, cd), pz = lerp(vTmp.z, .2, cd), av = S(vooC * Math.PI), an = vooC * 6.283 * 1.5;
    corvo.position.set(px + av * (Math.cos(an) - .4) * .75, py + S(pulaC * Math.PI) * .12 + av * .45, pz + av * S(an) * .7); corvo.rotation.y = -.35 + S(t * .4) * .2 + (vooC ? -an + 1.2 : 0); const bate = vooC || desf > .4 && desf < .97 || pulaC > .15; cCorpo.rotation.x = vooC ? .5 : S(t * 1.9) * .03;
    asas.forEach((a, i) => { const s = i ? 1 : -1, al = bate ? 1.15 + S(t * 24) * .75 : falaC > 0 ? .25 + Math.abs(S(t * 11)) * .25 : .02 + Math.max(0, S(t * .9) - .96) * 6; a.rotation.z = lerp(a.rotation.z, s * al, 1 - Math.exp(-dt * 24)); }); cCab.rotation.set(falaC > 0 ? S(t * 12) * .25 : 0, Math.round(S(t * .8) * 2) * .4, Math.round(S(t * 1.3 + 2) * 1.4) * .22);
    brasaT -= dt * (1 + face.rac * 3 + calor * 5); if (brasaT < 0 && desf < .5) { brasaT = .35; const o = pega(olhos); o.g.getWorldPosition(vTmp); if (raiz.parent === cena) fxF.emitir(vTmp.x, vTmp.y + .02, vTmp.z + .05, { vx: rnd(-.1, .1), vy: rnd(.25, .6), vida: rnd(.5, 1.1), tam: rnd(.025, .05), cor: [1, .5, .15], arr: .5 }); }
    fogoM.uniforms.uT.value = t; fx.tick(dt); fxF.tick(dt); bando.tick(dt);
  }
  porManto(0);
  return {
    cena, cam, fx, fxs: [fx, fxF], update, reagir, dbg: { corpo, raiz, tronco, pose, cabeca }, extra, calor(v) { calor = Math.max(calor, v); },
    palcoVisivel(v) { palco.visible = v; },
    moverPara(pai, x = 0, y = 0, s = 1) { (pai || cena).add(raiz); raiz.position.set(x, y, 0); raiz.scale.setScalar(s); },
    cabecaMundo() { cabeca.getWorldPosition(vTmp); return vTmp.clone(); },
    base: b => { base = b; }, get estado() { return reacao || base; }, parar() { reacao = null; },
    olhar(nx, ny) { alvoLX = clamp(nx, -1, 1); alvoLY = clamp(ny, -1, 1); lookTempo = 1.8; },
    // jeito: 'busto' = da cintura para cima (o tabuleiro cobre o resto)
    enquadrar(r, jeito) {
      const a = r.w / r.h, f = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), busto = jeito === 'busto', alto = busto ? .98 : 1.86, cy = busto ? 2.12 : 1.42, d = Math.max(alto / f, busto ? 0 : 1.15 / (f * a));
      const x = busto ? Math.max(0, Math.min(.62, d * f * a - 1)) : 0; cam.aspect = a; cam.position.set(x, cy + (busto ? -.05 : .25), d); cam.lookAt(x, cy, 0); cam.updateProjectionMatrix();
    },
    pontoBalao() { corvo.getWorldPosition(vTmp); if (desf < .5 && !vooC) vTmp.y += .3; vTmp.x += .12; return vTmp.clone(); },
  };
})();
