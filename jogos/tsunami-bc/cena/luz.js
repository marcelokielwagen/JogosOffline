// Luz: sombra de longe (calculada uma vez, o sol não anda), sombra mais fria e reflexo da avenida de verdade nos carros e vidros.
import { SOL } from './mundo.js';
// sombra da onda: [distância da frente, altura, força]. Um vetor só, dividido por todos os materiais (três.js não copia este tipo).
export const SOMBRA = new Float32Array(4);
export function preparaLuz() {
  const C = THREE.ShaderChunk, a = C.lights_fragment_begin, i = a.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), f = a.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )'); if (i < 0 || f < i) throw new Error('luz: motor 3D mudou');
  // só o primeiro sol ilumina; o segundo empresta a sombra de longe, que entra onde a de perto acaba
  THREE.ShaderLib.physical.uniforms.ondaS = { value: SOMBRA }; C.lights_pars_begin = 'uniform vec4 ondaS;\n' + C.lights_pars_begin;
  C.lights_fragment_begin = 'float sombraSol=1.,sombraO=0.;if(ondaS.z>.002){vec3 pO=(vec4(-vViewPosition-viewMatrix[3].xyz,0.)*viewMatrix).xyz;sombraO=smoothstep(-15.,15.,ondaS.y-pO.y-(pO.z+ondaS.x)*.5+3.*sin(pO.x*.05)+1.5*sin(pO.x*.13+2.))*ondaS.z;}\n' + a.slice(0, i) + `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  getDirectionalLightInfo(directionalLights[0],directLight);
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if(receiveShadow){DirectionalLightShadow sP=directionalLightShadows[0];sombraSol=getShadow(directionalShadowMap[0],sP.shadowMapSize,sP.shadowIntensity,sP.shadowBias,sP.shadowRadius,vDirectionalShadowCoord[0]);
   #if NUM_DIR_LIGHT_SHADOWS > 1
   {vec2 sB=abs(vDirectionalShadowCoord[0].xy-.5)*2.;float sF=smoothstep(.80,.97,max(sB.x,sB.y));if(sF>0.){DirectionalLightShadow sL=directionalLightShadows[1];vec2 sE=abs(vDirectionalShadowCoord[1].xy-.5)*2.;float sG=getShadow(directionalShadowMap[1],sL.shadowMapSize,sL.shadowIntensity,sL.shadowBias,sL.shadowRadius,vDirectionalShadowCoord[1]);sombraSol=mix(sombraSol,mix(sG,1.,smoothstep(.93,1.,max(sE.x,sE.y))),sF);}}
   #endif
   directLight.color*=sombraSol;}
  #endif
  directLight.color*=1.-.94*sombraO;
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#endif
` + a.slice(f);
  // o ar entre você e o que está longe: azulado, e dourado para o lado do sol
  const g = 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );'; if (C.fog_fragment.includes(g)) C.fog_fragment = C.fog_fragment.replace(g, `
#if defined( STANDARD ) && NUM_DIR_LIGHTS > 0
float arS=max(dot(normalize(-vViewPosition),directionalLights[0].direction),0.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+vec3(.42,.27,.08)*arS*arS*arS*min(fogColor.r*1.6,1.),fogFactor);
#else
${g}
#endif`);
  C.lights_fragment_end += '\nreflectedLight.directSpecular*=.38;reflectedLight.indirectDiffuse*=mix(vec3(.80,.88,1.02),vec3(1.),sombraSol)*mix(vec3(1.),vec3(.60,.73,.92),sombraO);';          // o sol espelha bem menos em vidro, lata e areia molhada; na sombra a luz do céu é mais fraca e azulada
}
export function criarLuz(cena, Q) {
  const L = new THREE.DirectionalLight(0xffffff, 0), k = L.shadow, c = k.camera; L.castShadow = true; k.mapSize.set(Q.movel ? 3072 : 4096, Q.movel ? 1024 : 2048); k.bias = -.0006; k.normalBias = .12; k.radius = 1.4; k.autoUpdate = false;
  // a janela da sombra fica alinhada com a orla: x de -214 a 214, da areia até a frente dos prédios
  const m = new THREE.Vector3(0, 2, 55), d = SOL.clone(), ex = new THREE.Vector3(1, 0, 0).addScaledVector(d, -d.x).normalize(), ey = new THREE.Vector3().crossVectors(d, ex), p = new THREE.Vector3(), B = [1e9, -1e9, 1e9, -1e9];
  for (const x of [-214, 214]) for (const y of [1, 34]) for (const z of [-2, 112]) { p.set(x, y, z).sub(m); const u = p.dot(ex), v = p.dot(ey); B[0] = Math.min(B[0], u); B[1] = Math.max(B[1], u); B[2] = Math.min(B[2], v); B[3] = Math.max(B[3], v); }
  c.up.copy(ey); Object.assign(c, { left: B[0], right: B[1], bottom: B[2], top: B[3], near: 10, far: 900 }); L.target.position.copy(m); L.position.copy(d).multiplyScalar(450).add(m); cena.add(L, L.target);
  const REF = []; const K = {
    longe: L,
    // reflexo: materiais que espelham a avenida. O tempo fechando apaga o reflexo junto com o céu
    reflete(m) { m.userData.rf = m.userData.rf ?? m.envMapIntensity * 2.3; if (K.env) m.envMap = K.env; REF.push(m); return m; },
    clima(f) { for (const m of REF) m.envMapIntensity = m.userData.rf * f; },
    // uma vez só, na abertura: desenha a sombra de longe (sem nada que se mexe) e fotografa a avenida para os reflexos
    grava(R, fixos, ceu) {
      const tira = []; for (const o of cena.children) o.traverse(q => { if (q.castShadow && !q.isLight && (!fixos.has(o) || q.isInstancedMesh && !q.frustumCulled)) { tira.push(q); q.castShadow = false; } });
      const nada = new THREE.PerspectiveCamera(1, 1, .001, .002), a = new THREE.WebGLRenderTarget(4, 4); nada.position.set(0, 5000, 0); k.needsUpdate = true; R.setRenderTarget(a); R.render(cena, nada); R.setRenderTarget(null); a.dispose(); for (const q of tira) q.castShadow = true;
      const fora = cena.children.filter(o => !fixos.has(o) && !o.isLight && o.visible && !o.isSprite); for (const o of fora) o.visible = false;
      const t = new THREE.WebGLCubeRenderTarget(Q.movel ? 128 : 256, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.6, 9500, t); cc.position.set(-22, 4.2, 90.8); ceu.segue(cc.position); cc.update(R, cena); for (const o of fora) o.visible = true;
      const pm = new THREE.PMREMGenerator(R); K.env = pm.fromCubemap(t.texture).texture; t.dispose(); for (const m of REF) { m.envMap = K.env; m.needsUpdate = true; } } };
  return K;
}
