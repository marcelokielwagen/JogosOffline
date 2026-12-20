// Motor 3D do Sport Games: desenho, luz, céu, câmera viva, tempo (câmera lenta e congelada no impacto) e qualidade automática.
// Usa THREE, EXTRA (lib/three-novo) e Visual (lib/visual), carregados antes na página.
//   const M = new Motor(canvas); M.abrir(palco) ; M.iniciar()
//   palco = { cena, camera?, atualiza(dt, t), antes?(M), grade?, fechar? }
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const suave = (a, b, vel, dt) => a + (b - a) * (1 - Math.exp(-vel * dt));   // aproximação que não depende dos quadros por segundo

// ---------- câmera ----------
// alvo = para onde olha; pos = onde quer ficar; gira = inclinação nas curvas; fov = abertura (cresce com a velocidade)
export class Camera {
  constructor() { this.cam = new THREE.PerspectiveCamera(42, 16 / 9, .1, 900); this.pos = V(0, 4, 12); this.alvo = V(0, 1, 0); this.p = this.pos.clone(); this.a = this.alvo.clone(); this.fov = 42; this.f = 42; this.rola = 0; this.r = 0; this.macia = 4; this.trauma = 0; this.soco = 0; this.t = 0; }
  corta() { this.p.copy(this.pos); this.a.copy(this.alvo); this.f = this.fov; this.r = this.rola; }
  treme(f) { this.trauma = Math.min(1, this.trauma + f); }
  aproxima(f) { this.soco = Math.max(this.soco, f); }           // "soco" de zoom no impacto
  atualiza(dt, real, aspecto) {
    const m = this.macia; for (const k of ['x', 'y', 'z']) { this.p[k] = suave(this.p[k], this.pos[k], m, dt); this.a[k] = suave(this.a[k], this.alvo[k], m * 1.6, dt); }
    this.f = suave(this.f, this.fov, 3.5, dt); this.r = suave(this.r, this.rola, 4, dt); this.trauma = Math.max(0, this.trauma - real * 1.7); this.soco = suave(this.soco, 0, 7, real); this.t += real;
    const c = this.cam, s = this.trauma ** 2, q = this.t * 34; c.position.copy(this.p); c.position.x += Math.sin(q * 1.1) * s * .28; c.position.y += Math.sin(q * 1.37 + 2) * s * .24; c.lookAt(this.a); c.rotateZ(this.r + Math.sin(q * .93 + 4) * s * .035);
    // em tela mais estreita abre a lente para não cortar os lados
    const base = 16 / 9, fv = aspecto >= base ? this.f : 2 * Math.atan(Math.tan(this.f * Math.PI / 360) * Math.min(1.5, base / aspecto)) * 180 / Math.PI; c.fov = clamp(fv - this.soco * 9, 10, 110); c.aspect = aspecto; c.updateProjectionMatrix();
  }
}

// ---------- céu com sol, nuvens e névoa ----------
export function criaCeu({ alto = '#1c74e0', meio = '#6ab8f5', baixo = '#d6efff', sol = V(.4, .55, -.6), corSol = '#fff1cf', nuvens = .5 } = {}) {
  const u = { cA: { value: new THREE.Color(alto) }, cM: { value: new THREE.Color(meio) }, cB: { value: new THREE.Color(baixo) }, cS: { value: new THREE.Color(corSol) }, uSol: { value: sol.clone().normalize() }, uT: { value: 0 }, uN: { value: nuvens }, uHdr: { value: 1 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 vD;uniform vec3 cA,cM,cB,cS,uSol;uniform float uT,uN,uHdr;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(cB,cM,smoothstep(0.,.22,y));c=mix(c,cA,smoothstep(.14,.75,y));
        float s=max(dot(d,uSol),0.);c+=cS*(pow(s,9.)*.16+pow(s,90.)*.30);
        if(uN>0.&&d.y>.015){vec2 p=d.xz/(d.y+.16)*1.15+vec2(uT*.006,uT*.002);float f=fb(p*1.5),k=smoothstep(1.-uN,1.-uN+.30,f+.18)*smoothstep(.015,.14,d.y);float l=clamp((f-fb(p*1.5+uSol.xz*.14))*3.2+.72,0.,1.);c=mix(c,mix(mix(cM,vec3(.80,.86,.95),.72),vec3(1.06,1.04,1.0),l)+cS*pow(s,7.)*.2,k*.94);}
        c+=cS*smoothstep(.9992,.9996,s)*7.*uHdr;gl_FragColor=vec4(c,1.);}` }));
  m.renderOrder = -10; m.frustumCulled = false; m.userData.u = u; m.userData.semAO = true; return m;
}

// ---------- reflexo no piso (quadra envernizada, água parada) ----------
// Desenha a cena espelhada em meia resolução; o material do piso mistura o reflexo conforme o ângulo, desfocando com a aspereza.
export class Espelho {
  constructor(piso, { forca = .35, desfoque = 1, altura = 0 } = {}) {
    this.piso = piso; this.y = altura; this.alvo = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.cam = new THREE.PerspectiveCamera(); this.mat = new THREE.Matrix4(); this.ligado = true;
    const u = this.u = { tEsp: { value: this.alvo.texture }, mEsp: { value: this.mat }, uEsp: { value: forca }, uDes: { value: desfoque } };
    piso.material.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mEsp;varying vec4 vEsp;').replace('#include <project_vertex>', '#include <project_vertex>\nvEsp=mEsp*modelMatrix*vec4(transformed,1.);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tEsp;uniform float uEsp,uDes;varying vec4 vEsp;').replace('#include <opaque_fragment>', `
        {vec2 e=vEsp.xy/vEsp.w+normal.xz*0.;float d=clamp(vEsp.w*.02,0.,1.);vec3 r=vec3(0.);float lod=1.2+uDes*2.;vec2 p=vec2(.0022,.0040)*uDes;
        r+=textureLod(tEsp,e,lod).rgb*.4+textureLod(tEsp,e+vec2(p.x,p.y),lod).rgb*.15+textureLod(tEsp,e+vec2(-p.x,p.y),lod).rgb*.15+textureLod(tEsp,e+vec2(0.,-p.y*1.6),lod).rgb*.15+textureLod(tEsp,e+vec2(0.,p.y*2.2),lod).rgb*.15;
        float f=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);float k=uEsp*(.32+.9*f)*(1.-roughnessFactor*.55);outgoingLight=mix(outgoingLight,outgoingLight*.55+r*.75,clamp(k,0.,1.));}
        #include <opaque_fragment>`); }; piso.material.customProgramCacheKey = () => 'espelho1';
  }
  desenha(R, cena, cam, w, h, esconde = []) {
    this.u.uEsp.value = this.ligado ? (this.f0 ??= this.u.uEsp.value) : (this.f0 ??= this.u.uEsp.value, 0); if (!this.ligado) return;
    const W = Math.max(64, w >> 1), H = Math.max(64, h >> 1); if (this.alvo.width !== W || this.alvo.height !== H) this.alvo.setSize(W, H);
    // câmera espelhada em relação ao plano y = altura
    const c = this.cam, e = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * this.y, 0, 0, 1, 0, 0, 0, 0, 1); c.matrixAutoUpdate = false; cam.updateMatrixWorld(); const p = V().setFromMatrixPosition(cam.matrixWorld), dir = V(0, 0, -1).transformDirection(cam.matrixWorld), up = V(0, 1, 0).transformDirection(cam.matrixWorld);
    p.applyMatrix4(e); dir.y *= -1; up.y *= -1; const z = dir.clone().negate(), x = V().crossVectors(up, z).normalize(), y = V().crossVectors(z, x); c.matrix.makeBasis(x, y, z).setPosition(p); c.matrixWorld.copy(c.matrix); c.matrixWorldInverse.copy(c.matrix).invert(); c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    this.mat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const v = [this.piso, ...esconde].filter(o => o.visible); for (const o of v) o.visible = false; const s = R.shadowMap.autoUpdate, tm = R.toneMapping, ant = R.getRenderTarget(); R.shadowMap.autoUpdate = false; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(this.alvo); R.clear(); R.render(cena, c); R.setRenderTarget(ant); R.shadowMap.autoUpdate = s; R.toneMapping = tm; for (const o of v) o.visible = true;
  }
}

// ---------- motor ----------
export class Motor {
  constructor(canvas, { fixar = null } = {}) {
    this.cv = canvas; this.movel = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 600; const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.info.autoReset = false;
    this.camera = new Camera(); this.t = 0; this.lento = 1; this.lentoAlvo = 1; this.lentoT = 0; this.gelo = 0; this.vazia = new THREE.Scene(); this.palco = null; this.pausado = false; this.rodando = false; this.fixar = fixar; this.aber = 0; this.pmrem = new THREE.PMREMGenerator(R);
    this.ajusta = this.ajusta.bind(this); this.quadro = this.quadro.bind(this); addEventListener('resize', this.ajusta); if (window.ResizeObserver) new ResizeObserver(this.ajusta).observe(canvas.parentElement || canvas);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.perdido = true; }); canvas.addEventListener('webglcontextrestored', () => { this.perdido = false; this.ajusta(); });
  }
  // luz do ambiente a partir de uma cena (céu ou ginásio): dá cor às sombras e reflexo aos materiais
  ambiente(cena, fonte, forca = 1, borra = .03) { const c = fonte.isScene ? fonte : (() => { const s = new THREE.Scene(); s.add(fonte); return s; })(); const rt = this.pmrem.fromScene(c, borra, .1, 1000), t = rt.texture; cena.userData.rtAmb = rt; if (fonte.isScene) c.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); cena.environment = t; cena.environmentIntensity = forca; return t; }
  // sol ou refletor com sombra nítida, que acompanha a ação: sol.segue(x, z)
  sol(cena, dir, cor = '#fff2dc', forca = 3, raio = 12) {
    const l = new THREE.DirectionalLight(cor, forca), n = this.movel ? 1024 : 2048, d = dir.clone().normalize().multiplyScalar(40); l.castShadow = true; l.shadow.mapSize.set(n, n); Object.assign(l.shadow.camera, { left: -raio, right: raio, top: raio, bottom: -raio, near: 1, far: 90 }); l.shadow.bias = -.0004; l.shadow.normalBias = .025; l.shadow.radius = 2.5; cena.add(l, l.target);
    const passo = raio * 2 / n; l.segue = (x, z, y = 0) => { x = Math.round(x / passo) * passo; z = Math.round(z / passo) * passo; l.target.position.set(x, y, z); l.position.set(x + d.x, y + d.y, z + d.z); }; l.segue(0, 0); return l;
  }
  abrir(palco) {
    if (this.palco && this.palco !== palco) this.solta(this.palco); this.palco = palco; const g = palco.grade || {}; this.R.toneMappingExposure = g.exposicao ?? 1;
    if (this.V) { this.V.composer.renderTarget1.dispose(); this.V.composer.renderTarget2.dispose(); for (const p of this.V.composer.passes) p.dispose && p.dispose(); }
    this.V = Visual.montar({ R: this.R, cena: palco.cena, cam: this.camera.cam, movel: false, cantos: !this.movel && palco.cantos !== false, brilho: { forca: g.brilho ?? .28, raio: .55, limiar: g.limiar ?? 1 }, grade: { vinheta: g.vinheta ?? .16, cor: g.cor ?? 1.1, contraste: g.contraste ?? 1.04, grao: .006, tinta: g.tinta } });
    const ao = this.V.ao; if (ao && ao._overrideVisibility) { const f = ao._overrideVisibility.bind(ao); ao._overrideVisibility = () => { f(); palco.cena.traverse(o => { if (o.userData.semAO && o.visible) { o.visible = false; ao._visibilityCache.push(o); } }); }; }   // água, céu e efeitos não entram no sombreamento de cantos
    if (this.fixar != null) this.V.fixar(this.fixar); this.camera.corta(); this.ajusta(); this.R.compile(palco.cena, this.camera.cam);
  }
  // devolve a memória do cenário anterior
  solta(P) { if (P.fechar) P.fechar(); P.cena.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.skeleton) o.skeleton.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } for (const m of o.material ? [].concat(o.material) : []) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v && v.isTexture) v.dispose(); } m.dispose(); } }); if (P.reflexo) P.reflexo.alvo.dispose(); if (P.cena.userData.rtAmb) P.cena.userData.rtAmb.dispose(); }
  ajusta() { const c = this.cv, p = c.parentElement || c, w = Math.max(1, p.clientWidth), h = Math.max(1, p.clientHeight); this.w = w; this.h = h; this.R.setSize(w, h, false); if (this.V) this.V.ajustar(w, h, Math.min(devicePixelRatio || 1, this.movel ? 1.6 : 2)); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  get nivel() { return this.V ? this.V.nivel : 2; }
  // impacto: congela um instante, treme, dá um soco de zoom e, se pedido, entra em câmera lenta
  impacto(f = 1, { lento = 0, dur = 0 } = {}) { this.gelo = Math.max(this.gelo, .035 + .075 * f); this.camera.treme(.28 + .5 * f); this.camera.aproxima(.5 * f); this.aber = Math.max(this.aber, f); if (lento) this.cameraLenta(lento, dur || .6); }
  cameraLenta(v, dur) { this.lento = v; this.lentoT = dur; }
  iniciar() { if (this.rodando) return; this.rodando = true; this.ult = performance.now(); requestAnimationFrame(this.quadro); }
  parar() { this.rodando = false; }
  quadro(agora) { if (!this.rodando) return; requestAnimationFrame(this.quadro); const real = clamp((agora - this.ult) / 1000, 0, .05); this.ult = agora; if (this.perdido || !this.palco) return; this.passo(real); }
  passo(real) {
    let dt = this.pausado ? 0 : real; if (this.gelo > 0) { this.gelo -= real; dt = 0; } else if (this.lentoT > 0) { this.lentoT -= real; dt *= this.lento; } else { this.lento = suave(this.lento, 1, 6, real); dt *= this.lento; }
    this.t += dt; this.real = real; const P = this.palco; P.atualiza(dt, this.t, real); this.camera.atualiza(this.pausado ? 0 : Math.max(dt, this.gelo > 0 ? 0 : real * .25), real, this.w / this.h);
    this.R.info.reset(); if (P.antes) P.antes(this); this.aber = suave(this.aber, 0, 5, real); this.V.efeito({ aberracao: this.aber * 2.2 }); this.V.render();
  }
}
