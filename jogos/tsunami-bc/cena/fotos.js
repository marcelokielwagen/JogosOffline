// Relevo e grão de materiais de verdade (fotos livres do Poly Haven, CC0; ver ferramentas/tsunami-bc/materiais/junta.py).
// Cada foto guarda o relevo (vermelho e verde) e o claro/escuro (azul). A cor continua sendo a do jogo.
const F = {}; for (const n of ['areia', 'asfalto', 'reboco', 'casca']) F[n] = { value: null };
export async function carregaFotos(R, Q) {
  await Promise.all(Object.keys(F).map(async n => { const t = await new THREE.TextureLoader().loadAsync(new URL(`../fotos/${n}.webp`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Q.movel ? 4 : 12; t.colorSpace = THREE.NoColorSpace; R.initTexture(t); F[n].value = t; }));
}
const n = x => { const s = String(x); return /[.e]/.test(s) ? s : s + '.'; };
// m = material; nome = foto; metros = tamanho dela no mundo; relevo, cor e asp = força no relevo, no tom e no brilho
// plano: 'chao' (visto de cima), 'parede' (escolhe o lado pela direção da face) ou 'uv' (medida da própria peça); longe = distância em que o detalhe some
export function detalhe(m, nome, { metros = 1, relevo = .6, cor = .3, asp = .2, plano = 'chao', longe = 60, quebra = false } = {}) {
  const antes = m.onBeforeCompile, chave = m.customProgramCacheKey.bind(m)(), uv = plano === 'uv';
  m.onBeforeCompile = (s, r) => { antes?.call(m, s, r); s.uniforms.fot = F[nome];
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vFp;${plano === 'parede' ? 'varying vec3 vFn;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${uv ? 'vFp=vec3(uv,0.);' : 'vFp=(modelMatrix*vec4(position,1.)).xyz;'}${plano === 'parede' ? 'vFn=mat3(modelMatrix)*normal;' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vFp;uniform sampler2D fot;${plano === 'parede' ? 'varying vec3 vFn;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 fU=vec3(1.,0.,0.),fV=vec3(0.,0.,-1.);${plano === 'chao' ? 'vec2 fP=vec2(vFp.x,-vFp.z);' : uv ? 'vec2 fP=vFp.xy;' : 'vec3 fA=abs(vFn);vec2 fP=vec2(vFp.x,-vFp.z);if(fA.y<.6){fV=vec3(0.,1.,0.);if(fA.x>fA.z){fU=vec3(0.,0.,1.);fP=vFp.zy;}else fP=vFp.xy;}'}
      float fK=1.-smoothstep(${n(longe * .3)},${n(longe)},length(vViewPosition));vec3 fT=texture2D(fot,fP*${n(+(1 / metros).toFixed(4))}).rgb;${quebra ? `vec3 fG=texture2D(fot,vec2(fP.y,-fP.x)*${n(+(.27 / metros).toFixed(4))}+.37).rgb;fT.b=mix(fT.b,fG.b,.45);` : ''}
      diffuseColor.rgb*=1.+(fT.b-.5)*${n(cor * 2)}*max(fK,.25);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(.5-fT.b)*' + n(asp) + '*fK,.05,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec2 fN=(fT.xy-.5)*${n(2 * relevo)}*fK;${uv ? 'vec3 p1=dFdx(-vViewPosition),p2=dFdy(-vViewPosition);vec2 u1=dFdx(fP),u2=dFdy(fP);vec3 q1=cross(p2,normal),q0=cross(normal,p1),fTa=q1*u1.x+q0*u2.x,fBi=q1*u1.y+q0*u2.y;float fD=max(dot(fTa,fTa),dot(fBi,fBi));if(fD>0.)normal=normalize(normal+(fTa*fN.x+fBi*fN.y)*inversesqrt(fD)*faceDirection);' : 'normal=normalize(normal+mat3(viewMatrix)*(fU*fN.x+fV*fN.y));'}}`); };
  m.customProgramCacheKey = () => chave + [nome, metros, relevo, cor, asp, plano, longe, quebra].join('|'); return m;
}
