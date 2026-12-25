// Céu de verão: calculado uma vez e guardado numa imagem panorâmica (barato no celular). O mar usa a mesma imagem para refletir.
import { SOL, NEVOA } from './mundo.js';
export const DIR_UV = 'vec2 dirUv(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);}';
export function criarCeu(R, cena, Q) {
  const alvo = new THREE.WebGLRenderTarget(Q.movel ? 1536 : 3072, Q.movel ? 768 : 1536, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, depthBuffer: false });
  const m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { sol: { value: SOL }, nev: { value: NEVOA.cor } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform vec3 sol,nev;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float F(vec2 p){float s=0.,a=.5;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
    void main(){float a=(v.x-.5)*6.2831853,e=(v.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));float y=max(d.y,0.),c=max(dot(d,sol),0.);
      vec3 k=mix(vec3(.30,.55,.90),vec3(.055,.20,.58),pow(y,.55));k=mix(k,nev,exp(-y*9.));
      k+=vec3(1.,.86,.62)*(pow(c,8.)*.05+pow(c,90.)*.13+pow(c,900.)*.5);
      if(d.y>.004){vec2 p=d.xz/(d.y+.16);
        float al=smoothstep(.50,.82,F(p*vec2(.55,1.5)+3.7))*.42;k=mix(k,vec3(.93,.96,1.),al*smoothstep(.03,.3,y));     // véus altos
        float q=F(p*1.05+9.3),b=smoothstep(.545,.70,q),l=F(p*1.05+9.3+sol.xz*.09);vec3 nu=mix(vec3(.60,.68,.79),vec3(1.13,1.10,1.05),clamp(.62+(q-l)*5.,0.,1.));nu+=vec3(.5,.4,.25)*pow(c,12.)*(1.-b);
        k=mix(k,nu,b*.92*smoothstep(.0,.09,y));k=mix(k,nev*1.02,exp(-y*16.)*.7);}
      gl_FragColor=vec4(k,1.);}` });
  const c2 = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; c2.add(q); const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(alvo); R.render(c2, new THREE.Camera()); R.setRenderTarget(null); R.toneMapping = tm; m.dispose();
  const domo = new THREE.Mesh(new THREE.SphereGeometry(9000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: alvo.texture } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `uniform sampler2D t;varying vec3 d;${DIR_UV}void main(){gl_FragColor=vec4(texture2D(t,dirUv(normalize(d))).rgb,1.);}` }));
  domo.renderOrder = 5; domo.frustumCulled = false; cena.add(domo);
  // disco do sol (brilha com o bloom)
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.16, '#fff'); r.addColorStop(.24, 'rgba(255,240,205,.32)'); r.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(2.5, 2.35, 2.05), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sol.scale.setScalar(820); sol.renderOrder = 6; cena.add(sol);
  cena.fog = new THREE.FogExp2(NEVOA.cor, NEVOA.dens);
  return { textura: alvo.texture, sol, segue(p) { domo.position.copy(p); sol.position.copy(SOL).multiplyScalar(7000).add(p); } };
}
// panorama resumido (céu + mar de um lado, prédios do outro, areia embaixo) para iluminar e refletir
export function luzAmbiente(R, textura) {
  const a = new THREE.WebGLRenderTarget(512, 256, { type: THREE.HalfFloatType, depthBuffer: false }), m = new THREE.ShaderMaterial({ depthTest: false, uniforms: { t: { value: textura } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D t;float h(float n){return fract(sin(n*91.7)*4375.5);}
    void main(){float a=(v.x-.5)*6.2831853,e=(v.y-.5)*3.14159265;vec3 k=texture2D(t,v).rgb;float c=sin(a);
      if(c>.12){float i=floor(a*9.),H=(.35+.55*h(i))*smoothstep(.1,.6,c);if(e<H)k=mix(vec3(.72,.70,.64),vec3(.30,.38,.44),step(.5,fract(e*26.))*.75)*(.7+.5*h(i+3.));}
      if(e<0.){vec3 mar=vec3(.10,.30,.33),ar=vec3(.62,.54,.42);k=mix(mar,ar,smoothstep(-.25,.05,c+smoothstep(-.1,-.9,e)));}
      gl_FragColor=vec4(k,1.);}` }), c = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; c.add(q);
  const tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(a); R.render(c, new THREE.Camera()); R.setRenderTarget(null); a.texture.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(R), r = pm.fromEquirectangular(a.texture).texture; R.toneMapping = tm; m.dispose(); a.dispose(); return r;
}
