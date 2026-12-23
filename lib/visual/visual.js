/* Pacote visual dos jogos 3D (usa THREE e EXTRA do lib/three-novo).
   Monta a cadeia de imagem:  cena -> (sombreamento de cantos) -> brilho -> tons/cores -> acabamento (vinheta, cor, grão).
   Mede o FPS sozinho e baixa/sobe a qualidade para não travar em celular fraco.

   const V = Visual.montar({ R, cena, cam, movel, brilho:{forca,raio,limiar}, cantos:true|false, grade:{...}, antes:[passes extras antes do brilho] });
   V.render()                    // no lugar de composer.render()
   V.ajustar(w, h, pr)           // no resize
   V.efeito({ aberracao: 0..1 }) // por quadro, se quiser (ex.: velocidade)
   V.nivel                       // 0 baixo, 1 médio, 2 alto (automático)                                           */
const Visual = (() => {
  const ACABAMENTO = {
    uniforms: { tDiffuse: { value: null }, uVig: { value: .32 }, uSat: { value: 1.08 }, uCon: { value: 1.05 }, uTinta: { value: new THREE.Vector3(1, 1, 1) }, uAber: { value: 0 }, uGrao: { value: .012 }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse;uniform float uVig,uSat,uCon,uAber,uGrao,uT;uniform vec3 uTinta;varying vec2 vUv;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+uT)*43758.5453);}
      void main(){
        vec2 d=vUv-.5;float r2=dot(d,d);
        vec2 o=d*uAber*(.004+r2*.03);                       // aberração cromática: só nas bordas, mais forte na velocidade
        vec4 s0=texture2D(tDiffuse,vUv);vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,s0.g,texture2D(tDiffuse,vUv-o).b);
        c*=uTinta;
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);          // cor
        c=(c-.5)*uCon+.5;                                                     // contraste
        c*=1.-uVig*smoothstep(.12,.62,r2*1.9);                                  // vinheta
        c+=(h(vUv*vec2(1920.,1080.))-.5)*uGrao*s0.a;                                // grão fino: tira as faixas dos degradês escuros
        gl_FragColor=vec4(max(c,0.),s0.a);}`   /* mantém a transparência (jogos com fundo transparente) */
  };

  function montar({ R, cena, cam, movel = false, brilho = {}, cantos = true, grade = {}, antes = [], pr = 1, suaviza = 0 } = {}) {
    const gl = R.getContext(), amostras = suaviza ? Math.min(suaviza, R.capabilities.maxSamples || 0) : movel ? 0 : Math.min(4, R.capabilities.maxSamples || 0);
    const alvo = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: amostras });
    const composer = new EXTRA.EffectComposer(R, alvo); if (suaviza) composer.renderTarget1.samples = 0;   // só o alvo que recebe a cena precisa suavizar
    composer.addPass(new EXTRA.RenderPass(cena, cam));
    let ao = null;
    if (cantos && !movel) { ao = new EXTRA.GTAOPass(cena, cam, 8, 8); ao.blendIntensity = .9; ao.updateGtaoMaterial({ radius: .6, distanceExponent: 1.4, thickness: 1.2, scale: 1, samples: 12 }); composer.addPass(ao); }
    for (const p of antes) composer.addPass(p);
    const b = new EXTRA.UnrealBloomPass(new THREE.Vector2(256, 256), brilho.forca ?? .6, brilho.raio ?? .5, brilho.limiar ?? 1.0); composer.addPass(b);
    composer.addPass(new EXTRA.OutputPass());
    const fim = new EXTRA.ShaderPass(ACABAMENTO); composer.addPass(fim);
    const u = fim.uniforms; if (grade.vinheta != null) u.uVig.value = grade.vinheta; if (grade.cor != null) u.uSat.value = grade.cor; if (grade.contraste != null) u.uCon.value = grade.contraste; if (grade.tinta) u.uTinta.value.set(...grade.tinta); if (grade.grao != null) u.uGrao.value = grade.grao;

    const V = { composer, bloom: b, ao, acabamento: fim, nivel: 2, pr, amostras };
    let w = 1, h = 1, prBase = pr;
    V.ajustar = (nw, nh, npr) => { w = nw; h = nh; if (npr) prBase = npr; aplicar(); };
    function aplicar() {
      const k = V.nivel === 0 ? Math.min(prBase, 1) : prBase;                  // nível baixo: menos pontos na tela
      R.setPixelRatio(k); composer.setPixelRatio(k); composer.setSize(w, h);
      b.resolution.set(w / (V.nivel === 0 ? 4 : 2), h / (V.nivel === 0 ? 4 : 2));
      if (ao) ao.enabled = V.nivel >= 2;
    }
    V.efeito = ({ aberracao = 0 } = {}) => { u.uAber.value += (aberracao - u.uAber.value) * .12; };
    // qualidade automática: média móvel do tempo por quadro (ignora a primeira parte e abas escondidas)
    let ult = 0, soma = 0, n = 0, calma = 0, boa = 0;
    V.render = () => {
      const t = performance.now(); u.uT.value = (t * .001) % 10;
      if (ult && document.visibilityState === 'visible') {
        const dt = Math.min(t - ult, 250); soma += dt; n++;
        if (n >= 45) {
          const ms = soma / n; soma = 0; n = 0;
          if (calma > 0) calma--;
          else if (ms > 24 && V.nivel > 0) { V.nivel--; aplicar(); calma = 3; boa = 0; }                 // abaixo de ~40 FPS: baixa
          else if (ms < 13 && V.nivel < 2 && ++boa >= 4) { V.nivel++; aplicar(); calma = 6; boa = 0; }   // folga por muito tempo: sobe
          if (ms >= 13) boa = 0;
        }
      } else { soma = 0; n = 0; }
      ult = t; composer.render();
    };
    V.fixar = nv => { V.nivel = nv; calma = 1e9; aplicar(); };
    return V;
  }
  return { montar };
})();
