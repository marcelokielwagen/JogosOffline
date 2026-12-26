// Areia, guarda-sóis, cadeiras, coolers, quadras e posto salva-vidas.
import { Z, LIM, CADEIRA, orla, cortes, altAreia, perfilAreia, ale, semente } from './mundo.js';
import { Lote, espalha, matriz } from './lote.js';
import * as T from './texturas.js';
import { detalhe } from './fotos.js';
import { ocupado } from './posto.js';
export const TUBO = 0xdfe3e6, VOLEI = [-84, 50];

export function geoCadeira() {      // cadeira de praia baixa: alumínio e tecido listrado (branco recebe a cor da cópia)
  const f = new Lote(), a = new Lote(), W = .27, r = .011;
  for (const s of [-W, W]) { a.tubo([s, .31, -.30], [s, .25, .18], r, TUBO, 5).tubo([s, .25, .18], [s, .86, .46], r, TUBO, 5).tubo([s, .5, -.24], [s, .5, .30], .014, 0xffffff).tubo([s, .5, -.22], [s, 0, -.34], r, TUBO, 5).tubo([s, .5, -.05], [s, 0, .34], r, TUBO, 5).tubo([s, 0, -.34], [s, 0, .34], r, TUBO, 5); }
  for (const [y, z] of [[.31, -.30], [.86, .46], [0, .34], [0, -.34]]) a.tubo([-W, y, z], [W, y, z], r, TUBO, 5);
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(t < .45 ? [.305 - .06 * (t / .45) - .035 * Math.sin(t / .45 * 3.14), -.29 + .46 * (t / .45)] : [.245 + .60 * ((t - .45) / .55), .17 + .28 * ((t - .45) / .55) + .03 * Math.sin((t - .45) / .55 * 3.14)]); }
  const N = 9; for (let k = 0; k < N; k++) for (let i = 0; i < 14; i++) { const x0 = -W + 2 * W * k / N, x1 = -W + 2 * W * (k + 1) / N, [y0, z0] = pts[i], [y1, z1] = pts[i + 1], g = new THREE.BufferGeometry(), nl = Math.hypot(y1 - y0, z1 - z0), ny = (z1 - z0) / nl, nz = -(y1 - y0) / nl; g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z0, x0, y1, z1, x1, y1, z1, x1, y0, z0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, ny, nz, 0, ny, nz, 0, ny, nz, 0, ny, nz], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); f.geo(g, null, k % 2 ? 0xffffff : 0x9a9a9a); }
  return { tecido: f.geometria(), armacao: a.geometria() };
}
function geoGuardaSol() {           // pano com 8 gomos alternados, babado e varetas
  const f = new Lote(), b = new Lote(), a = new Lote(), n = 8, H = 2.12, Rr = 1.12;
  const perfil = [[0, .42], [.35, .375], [.72, .24], [1, 0], [1.005, -.12]];
  for (let k = 0; k < n; k++) for (let i = 0; i < 4; i++) for (let h = 0; h < 2; h++) { const a0 = (k + h / 2) / n * 6.2832, a1 = (k + (h + 1) / 2) / n * 6.2832, [r0, y0] = perfil[i], [r1, y1] = perfil[i + 1], c = (an, r, y, meio) => [Math.cos(an) * r * Rr * (meio ? .965 : 1), H + y * .95 - (meio ? .02 * r : 0), Math.sin(an) * r * Rr * (meio ? .965 : 1)]; const A = c(a0, r0, y0, h), B = c(a0, r1, y1, h), C = c(a1, r1, y1, !h), D = c(a1, r0, y0, !h), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...C, ...D], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); (k % 2 ? b : f).geo(g, null); }
  a.tubo([0, -.3, 0], [0, H + .46, 0], .019, 0xeeeeee); for (let k = 0; k < n; k++) { const q = k / n * 6.2832; a.tubo([0, H + .1, 0], [Math.cos(q) * .6 * Rr, H + .25, Math.sin(q) * .6 * Rr], .005, 0xcccccc, 4); }
  return { pano: f.geometria(), branco: b.geometria(), haste: a.geometria() };
}
export function criarPraia(cena, Q, M) {
  const N = Q.movel ? 512 : 1024, ta = T.areia(N), aniso = Q.movel ? 4 : 12; ta.cor.anisotropy = ta.normal.anisotropy = aniso;
  const mat = new THREE.MeshStandardMaterial({ map: ta.cor, normalMap: ta.normal, normalScale: new THREE.Vector2(2.1, 2.1), roughness: .96, envMapIntensity: .8 }), ut = { t: { value: 0 } };
  mat.onBeforeCompile = s => { s.uniforms.t = ut.t;           // areia molhada: escura, lisa e espelhada perto da água
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 sz;varying vec2 vSz;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvSz=sz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSz;uniform float t;float molha;float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <map_fragment>', `vec4 a1=texture2D(map,vMapUv),a2=texture2D(map,vMapUv*.137+.31);float man=rs(vSz*.05)*.6+rs(vSz*.21)*.4;diffuseColor.rgb*=mix(a1.rgb,a2.rgb,.4)*(.90+.20*man);
        float bm=vSz.y+(rs(vSz*vec2(.07,.0)+3.)-.5)*4.+(rs(vSz*vec2(.4,.6))-.5)*1.2;molha=smoothstep(10.5,5.5,bm);diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.47,.45),molha);float seco=smoothstep(10.2,10.6,bm)*smoothstep(11.6,10.9,bm);diffuseColor.rgb*=1.-seco*.13*rs(vSz*9.);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.13,smoothstep(.5,1.,molha));')
      .replace('#include <normal_fragment_maps>', 'vec3 nLisa=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nLisa,max(molha*.965,smoothstep(40.,220.,vViewPosition.z)*.7)));'); };
  detalhe(mat, 'areia', { metros: 1.7, relevo: .75, cor: .30, asp: 0, longe: 70, quebra: true });
  const malha = (Ls, Lz, alt) => { const p = [], uv = [], sz = [], I = [], n = Lz.length; for (const s of Ls) for (const z of Lz) { const [x, w] = orla(s, z); p.push(x, alt(s, z), w); uv.push(s / 5, -z / 5); sz.push(s, z); } for (let i = 0; i < Ls.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; I.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('sz', new THREE.Float32BufferAttribute(sz, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; cena.add(m); return m; };
  const passo = Q.movel ? 2 : 1.25, Ls = []; for (let s = -212; s < 212; s += passo) Ls.push(s); Ls.push(212); const Lz = [-134, -110, -90, -74, -60, -48, -38, -30, -22, -14, -8]; for (let z = -3; z < 70; z += passo) Lz.push(z); Lz.push(70);
  malha(Ls, Lz, altAreia); malha(cortes(212, 2320, 200, 6, 60), [-134, -90, -50, -20, -5, 0, 4, 9, 16, 28, 44, 58, 70], (s, z) => perfilAreia(z));

  // guarda-sóis, cadeiras e coolers em grupos de família, mais cheios no meio da areia
  semente(41); const GS = geoGuardaSol(), CD = geoCadeira(), gs = [], gsC = [], cd = [], cdC = [], cl = [], clC = [], tw = new Lote(), CORES = [0xd8342c, 0x1f6fc0, 0xf2b01e, 0x16896b, 0xe8622a, 0x5a3c96, 0x18a4b8, 0xffffff];
  M.assentos = []; M.toalhas = []; const poe = (x, z, cor, n) => {
    const y = altAreia(x, z), a0 = ale(-.4, .4); gs.push(matriz(x, y, z, ale(6.28), 1, ale(-.09, .03), ale(-.06, .06))); gsC.push(cor); M.colisores.push({ x, z, r: .12 });
    for (let i = 0; i < n; i++) { const cx = x + (i - (n - 1) / 2) * .82 + ale(-.1, .1), cz = z + ale(-.5, .6); const ya = a0 + ale(-.3, .3); M.assentos.push({ x: cx, z: cz, yaw: ya }); cd.push(matriz(cx, altAreia(cx, cz) - .02, cz, ya)); cdC.push(CORES[ale(7) | 0]); M.colisores.push({ x: cx, z: cz, r: .36 }); }
    if (ale() < .7) { const cx = x + ale(-1.3, 1.3), cz = z + ale(.8, 1.4); cl.push(matriz(cx, altAreia(cx, cz) - .01, cz, ale(6.28))); clC.push([0xc92a2a, 0x1c62b0, 0xf2f2ee, 0x1b8a5a][ale(4) | 0]); M.colisores.push({ x: cx, z: cz, r: .3 }); }
    if (ale() < .5) { const cx = x + ale(-2, 2), cz = z - ale(1.4, 2); const a = ale(-.3, .3), k = CORES[ale(7) | 0], y = altAreia(cx, cz) + .014; if (n) M.toalhas.push({ x: cx, z: cz, yaw: a }); for (let i = 0; i < 9; i++) { const o = (i - 4) * .19; tw.caixa(cx + Math.sin(a) * o, y, cz + Math.cos(a) * o, .82, .018, .191, i % 2 ? 0xf6f2e6 : k, a); } }
  };
  const ca = Math.cos(CADEIRA.a), sa = Math.sin(CADEIRA.a), rel = (d, t) => [CADEIRA.x + ca * d + sa * t, CADEIRA.z - sa * d + ca * t]; poe(...rel(1.25, .45), 0xd8342c, 0); // o do jogador
  const [ix, iz] = rel(.74, -.3); cl.push(matriz(ix, altAreia(ix, iz), iz, CADEIRA.a + .2)); clC.push(0x1c62b0); M.colisores.push({ x: ix, z: iz, r: .3 });
  const livre = (x, z) => !ocupado(x, z) && Math.hypot(x - CADEIRA.x, z - CADEIRA.z) > 4.2 && !(Math.abs((x - CADEIRA.x) * ca - (z - CADEIRA.z) * sa) < 3.2 && (x - CADEIRA.x) * sa + (z - CADEIRA.z) * ca < 0 && Math.hypot(x - CADEIRA.x, z - CADEIRA.z) < 40) && !QUADRAS.some(q => Math.abs(x - q[0]) < 11 && Math.abs(z - q[1]) < 7.5) && !(Math.abs(x - 34) < 4 && Math.abs(z - 30) < 4);
  const QUADRAS = [[-24, 47], [30, 52], [92, 47], [-84, 50]]; let q = 0; for (let i = 0; i < 900 && q < (Q.movel ? 78 : 110); i++) { const x = i % 2 ? ale(-196, 20) : (ale() + ale() - 1) * 178, z = 11.5 + 40 * Math.pow(ale(), 1.35); if (!livre(x, z) || gs.some(m => Math.hypot(m.elements[12] - x, m.elements[14] - z) < 3.4)) continue; poe(x, z, CORES[ale(8) | 0], 1 + ale(3.4) | 0); q++; }
  const pano = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .85 }), liso = M.mat.metal;
  M.quadras = QUADRAS; const solta = (...a) => { const g = espalha(...a); M.soltos.push(g); cena.add(g); }; solta(GS.pano, pano, gs, gsC); solta(GS.branco, pano, gs); solta(GS.haste, liso, gs); solta(CD.tecido, pano, cd, cdC); solta(CD.armacao, liso, cd);
  const co = new Lote(); co.caixa(0, .15, 0, .5, .3, .32, 0xffffff).caixa(0, .325, 0, .53, .055, .35, 0xf4f4f0).caixa(0, .27, .165, .2, .03, .02, 0x333333); for (const s of [-1, 1]) co.caixa(s * .265, .24, 0, .02, .03, .2, 0xdddddd); solta(co.geometria(), M.mat.pintado, cl, clC); cena.add(tw.malha(M.mat.pintado, { sombra: false }));

  // quadras de futevôlei: fitas, postes e rede
  const L = new Lote(), tr = new THREE.MeshStandardMaterial({ map: T.rede(1024), alphaTest: .2, side: THREE.DoubleSide, roughness: .9 });
  for (const [x, z] of QUADRAS) { const y = perfilAreia(z) + .03, vol = x === VOLEI[0]; for (const s of [-1, 1]) { L.caixa(x + s * 9, y, z, .06, .03, 9, 0x1f5fb8).caixa(x, y, z + s * 4.5, 18, .03, .06, 0x1f5fb8).tubo([x, y - .3, z + s * 5], [x, y + (vol ? 2.6 : 2.3), z + s * 5], vol ? .085 : .05, vol ? 0x1b1c1e : 0xf0c22a, 10); if (vol) L.caixa(x, y + 2.42 - (s > 0 ? 0 : .98), z, .025, .08, 9.8, 0xd8262a).caixa(x, y + 1.93, z + s * 4.55, .03, .96, .55, 0xd8262a).caixa(x, y + 1.93, z + s * 4.55, .034, .5, .36, 0xf4f1ea); M.colisores.push({ x, z: z + s * 5, r: .15 }); } const r = new THREE.Mesh(new THREE.PlaneGeometry(10, 1), tr); r.position.set(x, y + (vol ? 1.93 : 1.7), z); r.rotation.y = Math.PI / 2; r.castShadow = true; cena.add(r); }
  // posto salva-vidas
  const px = 34, pz = 30, py = perfilAreia(pz); for (const a of [-1.3, 1.3]) for (const b of [-1.3, 1.3]) L.tubo([px + a * 1.15, py - .2, pz + b * 1.15], [px + a, py + 2.4, pz + b], .075, 0xe9e4d8);
  L.caixa(px, py + 2.45, pz, 3.4, .14, 3.4, 0xe9e4d8).caixa(px, py + 3.45, pz + .5, 2.4, 1.9, 1.9, 0xd8342c).caixa(px, py + 3.6, pz - .47, 1.6, .9, .06, 0x22343c).caixa(px, py + 4.5, pz + .2, 3.3, .1, 3.2, 0xf7f3e8); for (const a of [-1.65, 1.65]) L.tubo([px + a, py + 3.4, pz - 1.65], [px + a, py + 3.4, pz + 1.65], .035, 0xe9e4d8).tubo([px + a, py + 2.5, pz - 1.65], [px + a, py + 3.4, pz - 1.65], .035, 0xe9e4d8);
  L.tubo([px - 1.65, py + 3.4, pz - 1.65], [px + 1.65, py + 3.4, pz - 1.65], .035, 0xe9e4d8); for (let i = 0; i < 8; i++) L.caixa(px, py + .3 + i * .29, pz + 3.6 - i * .26, .9, .05, .16, 0xe9e4d8); L.tubo([px + 1.5, py + 2.5, pz - 1.5], [px + 1.5, py + 6.3, pz - 1.5], .03, 0xffffff).caixa(px + 1.9, py + 5.95, pz - 1.5, .8, .55, .02, 0x1b9a50); M.colisores.push({ x: px, z: pz, r: 2 });
  // lixeiras e chuveiros junto do calçadão
  for (let s = -170; s < 185; s += 27) { const y = perfilAreia(66); L.tubo([s, y, 67], [s, y + 2.2, 67], .05, 0xc8ccd0).tubo([s, y + 2.15, 67], [s, y + 2.15, 66.6], .03, 0xc8ccd0).caixa(s, y + .02, 66.6, 1.3, .08, 1.3, 0xb9b2a4).tubo([s + 9, y, 68], [s + 9, y + .95, 68], .28, 0x2d7d46, 12); M.colisores.push({ x: s, z: 67, r: .15 }, { x: s + 9, z: 68, r: .35 }); }
  cena.add(L.malha(M.mat.pintado)); M.cadeiraGeo = CD; M.pano = pano;
  return { atualiza(t) { ut.t.value = t; } };
}
