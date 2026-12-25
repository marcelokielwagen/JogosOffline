/* =====================================================================
   FOTOS — texturas de verdade (Poly Haven, uso livre), embutidas:
   árvores fotografadas de 5 alturas, com a direção da superfície para o
   sol iluminar certo, e o chão (capim, rocha, seixos, terra, neve, mata,
   reboco, madeira, pedra de obra). Feitas em ferramentas/aetherdrift/estudio.
   ===================================================================== */
const CAMADA = { capim: 0, rocha: 1, seixo: 2, terra: 3, neve: 4, mata: 5, reboco: 6, madeira: 7, pedra: 8 }, N_CAM = 9;
const TX = { uChao: { value: null }, uMedia: { value: [] }, uRochaN: { value: null }, uArvC: { value: null }, uArvN: { value: null } };
async function carregarFotos() {
  const im = async n => { const i = new Image(); i.src = FOTOS[n]; await i.decode(); return i; };
  const [ac, an, ch, rn] = await Promise.all(['arv-cor', 'arv-nor', 'chao', 'rocha-nor'].map(im)), T = 512;
  const cv = document.createElement('canvas'); cv.width = T; cv.height = T * N_CAM; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(ch, 0, 0); const d = cx.getImageData(0, 0, T, T * N_CAM).data;
  const lin = v => Math.pow(v / 255, 2.2);
  for (let k = 0; k < N_CAM; k++) { const s = [0, 0, 0]; let n = 0; for (let i = k * T * T * 4; i < (k + 1) * T * T * 4; i += 4 * 37) { s[0] += lin(d[i]); s[1] += lin(d[i + 1]); s[2] += lin(d[i + 2]); n++; } TX.uMedia.value.push(new THREE.Vector3(...s.map(v => v / n))); }
  const t = new THREE.DataArrayTexture(new Uint8Array(d.buffer), T, T, N_CAM); t.format = THREE.RGBAFormat; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = matchMedia('(pointer: coarse)').matches ? 2 : 8; t.needsUpdate = true; TX.uChao.value = t;
  const de = (i, cor) => { const x = new THREE.Texture(i); x.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 2; x.userData.fixa = true; x.needsUpdate = true; return x; };
  TX.uRochaN.value = de(rn); TX.uRochaN.value.wrapS = TX.uRochaN.value.wrapT = THREE.RepeatWrapping; TX.uArvC.value = de(ac, true); TX.uArvN.value = de(an);
}
const GLSL_FOTO = `precision highp sampler2DArray; uniform sampler2DArray uChao; uniform vec3 uMedia[${N_CAM}];
vec3 foto(int k, vec2 uv){ return min(texture(uChao, vec3(uv, float(k))).rgb / uMedia[k], vec3(3.)); }   // em volta de 1: dá o desenho, a cor de base é do vale
vec3 fotoTri(int k, vec3 p, vec3 n, float e){ vec3 w = pow(abs(n) + .001, vec3(4.)); w /= w.x + w.y + w.z; return foto(k, vec2(p.z, -p.y) * e) * w.x + foto(k, p.xz * e) * w.y + foto(k, vec2(p.x, -p.y) * e) * w.z; }
`;

// ---------- árvores fotografadas: uma placa que sempre olha para a câmera e troca de foto conforme a altura do olhar ----------
const ESPECIE = { abeto: 0, pinheiro: 1, cipreste: 2, folhosa: 3, oliveira: 4 }, FINURA = [0.224, 0.247, 0.116, 0.451, 0.555];   // raio dividido pela altura
const geoArvore = () => { const g = new THREE.PlaneGeometry(2, 2); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 1.3); return g; };
// instância: posição, sx = raio, sy = altura · instanceColor = tinta · aTipo: espécie, espelho
const GLSL_ARVORE = `attribute vec2 aTipo; uniform float uTempo; varying vec4 vUvA; varying float vMis; varying vec3 vBx, vBy, vBz;
vec3 placaArvore(vec3 olho, bool sol){
  vec3 b = instanceMatrix[3].xyz; float r = length(instanceMatrix[0].xyz), h = length(instanceMatrix[1].xyz); vec3 c = b + vec3(0., h * .5, 0.);
  vec3 z = sol ? normalize(olho) : normalize(olho - c); z.y = max(z.y, 0.); z = normalize(z + vec3(1e-4, 0., 0.)); vec3 x = normalize(vec3(z.z, 0., -z.x)), y = cross(z, x);
  float el = asin(clamp(z.y, 0., 1.)) * 57.2958, q = clamp(el / 22.2, 0., 3.999), k = floor(q); vMis = smoothstep(.3, .7, q - k);
  vec2 uv = vec2(position.x * aTipo.y, position.y) * .5 + .5; uv = clamp(uv, .004, .996); uv.y = (4. - aTipo.x + uv.y) / 5.; vUvA = vec4((k + uv.x) / 5., uv.y, (k + 1. + uv.x) / 5., uv.y);
  float meia = (h * z.y * 0. + h * sqrt(1. - z.y * z.y) + 2. * r * z.y) * .5; vBx = x * aTipo.y; vBy = y; vBz = z;
  float bal = (position.y * .5 + .5); bal *= bal; vec3 v = vec3(sin(uTempo * 1.1 + b.x * .045 + b.z * .06) + .4 * sin(uTempo * 2.6 + b.x * .13), 0., cos(uTempo * .9 + b.x * .06)) * bal * h * .006;
  return c + x * position.x * r + y * position.y * meia + z * r * (sol ? 0. : .55) + v;
}`;
function materialArvore(mistura) {
  const m = new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide }); comNeblina(m, { variar: 1 }); const antes = m.onBeforeCompile; m.customProgramCacheKey = () => 'arvore';
  m.onBeforeCompile = sh => {
    antes(sh); Object.assign(sh.uniforms, { uArvC: TX.uArvC, uArvN: TX.uArvN, uMistura: { value: mistura } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_ARVORE).replace('#include <begin_vertex>', 'vec3 transformed = placaArvore(cameraPosition, false);').replace('#include <project_vertex>', '#include <project_vertex>')
      .replace('pmw = instanceMatrix * pmw;', '');
    // a placa já está no lugar certo do mundo: não aplica a matriz da instância de novo
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.); gl_Position = projectionMatrix * mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition = modelMatrix * vec4(transformed, 1.);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uArvC, uArvN; uniform float uMistura; varying vec4 vUvA; varying float vMis; varying vec3 vBx, vBy, vBz;')
      .replace('#include <map_fragment>', `vec4 fa = mix(texture2D(uArvC, vUvA.xy), texture2D(uArvC, vUvA.zw), vMis); vec2 pxA = fwidth(vUvA.xy) * vec2(1280., 1920.); float lodA = max(0., .5 * log2(max(dot(pxA, pxA), 1.)));
        if (fa.a * (1. + lodA * .28) < .42) discard; float lumA = dot(fa.rgb, vec3(.3, .55, .15)); float tronco = smoothstep(1.05, .95, fa.g / max(fa.r, .001)) * smoothstep(.55, .1, fract(vUvA.y * 5.));`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = mix(fa.rgb * 2.6, vColor.rgb * vec3(.8, .84, .62) * lumA * 5., uMistura * (1. - tronco));')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n vec3 na = mix(texture2D(uArvN, vUvA.xy).xyz, texture2D(uArvN, vUvA.zw).xyz, vMis) * 2. - 1.; normal = normalize(mat3(viewMatrix) * (vBx * na.x + vBy * na.y + vBz * max(na.z, 0.) + vec3(0., .22, 0.)));')
      .replace('reflectedLight.directDiffuse *= mix(.34, 1., lv.g);', `reflectedLight.directDiffuse *= mix(.34, 1., lv.g);
        #if NUM_DIR_LIGHTS > 0
          float tras = pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.), 3.); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.05, 1., .6) * directionalLights[0].color * (tras * .22 + .03) * lv.g;
        #endif`);
  };
  return m;
}
function sombraArvore() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'arvoreS';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uTempo: U.uTempo, uSolD: U.uSolD, uArvC: TX.uArvC });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uSolD;\n' + GLSL_ARVORE).replace('#include <begin_vertex>', 'vec3 transformed = placaArvore(uSolD, true);').replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.); gl_Position = projectionMatrix * mvPosition;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uArvC; varying vec4 vUvA; varying float vMis;').replace('#include <map_fragment>', 'if (mix(texture2D(uArvC, vUvA.xy).a, texture2D(uArvC, vUvA.zw).a, vMis) < .4) discard;');
  };
  return m;
}
// lista: [x, y, z, altura, espécie, cor, (raio)] → um desenho só
let _matArv = {}, _sombraArv = null;
function plantar(raiz, lista, mistura, sombra = true) {
  const g = geoArvore(), t = new Float32Array(lista.length * 2), im = new THREE.InstancedMesh(g, _matArv[mistura] = _matArv[mistura] || materialArvore(mistura), lista.length), m4 = new THREE.Matrix4(), c = new THREE.Color();
  lista.forEach(([x, y, z, h, e, cor, r], i) => { r = r || h * FINURA[e]; im.setMatrixAt(i, m4.makeScale(r, h, r).setPosition(x, y, z)); im.setColorAt(i, c.set(cor)); t[i * 2] = e; t[i * 2 + 1] = i % 2 ? 1 : -1; });
  g.setAttribute('aTipo', new THREE.InstancedBufferAttribute(t, 2)); im.computeBoundingSphere(); im.castShadow = sombra; im.receiveShadow = false; im.customDepthMaterial = _sombraArv = _sombraArv || sombraArvore(); raiz.add(im); return im;
}
