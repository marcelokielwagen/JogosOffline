// A cidade alagada depois da onda: um espelho de água barrenta com espuma e destroços boiando.
import { SOL, NEVOA, ale } from '../cena/mundo.js';
import { DIR_UV } from '../cena/ceu.js';
export function criarCheia(cena, ceu, mar, Q, M) {
  const u = { t: { value: 0 }, fr: { value: -1e6 }, ceu: { value: ceu.textura }, nrm: mar.u.nrm, esp: mar.u.esp, sol: { value: SOL }, nev: { value: NEVOA.cor }, dens: { value: NEVOA.dens } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(14000, 9000, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `uniform float t,fr,dens;uniform sampler2D ceu,nrm,esp;uniform vec3 sol,nev;varying vec3 P;${DIR_UV}
    void main(){if(P.z>fr)discard;vec3 v=cameraPosition-P;float d=length(v);v/=d;vec2 w=P.xz-vec2(0.,t*2.6);float pe=exp(-d*.006);
    vec3 a=texture2D(nrm,w*.045+vec2(t*.02,0.)).xyz*2.-1.,b=texture2D(nrm,w*.011-vec2(t*.008,0.)).xyz*2.-1.;vec3 n=normalize(vec3(a.x*.30*pe+b.x*.16,1.,a.y*.30*pe+b.y*.16));
    float mar=smoothstep(-20.,-900.,P.z);vec3 c=mix(vec3(.270,.235,.155),vec3(.050,.205,.215),mar);c*=.7+.6*max(dot(n,sol),0.);vec3 R=reflect(-v,n);R.y=abs(R.y)+.015;float f=.03+.85*pow(1.-max(dot(n,v),0.),4.);c=mix(c,texture2D(ceu,dirUv(normalize(R))).rgb,f*.62);
    c+=vec3(1.,.9,.7)*pow(max(dot(R,sol),0.),180.)*.9;
    float e1=texture2D(esp,w*vec2(.012,.02)).r,e2=texture2D(esp,w*vec2(.06,.075)).r,e3=texture2D(esp,w*.21).r;float te=mix(e1*.55+e2*.4+e3*.25*pe,.55,smoothstep(500.,2600.,d));float es=smoothstep(.56,.90,te)*(1.-.5*mar);c=mix(c,vec3(.80,.79,.73),es*.85);
    float k=d*dens;c=mix(nev,c,exp(-k*k));gl_FragColor=vec4(c,1.);}` })); m.frustumCulled = false; m.visible = false; cena.add(m);
  const O = new Map(), ob = [], p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), um = new THREE.Vector3(1, 1, 1), mt = new THREE.Matrix4();
  return { m, u, some() { m.visible = false; ob.length = 0; },
    // espalha destroços em volta de um ponto
    solta(x0) { O.clear(); for (const s of M.onda.soltos) { const k = s.x.toFixed(1) + '/' + s.z.toFixed(1); O.has(k) || O.set(k, []); O.get(k).push(s); } const L = [...O.values()]; ob.length = 0; const N = Q.movel ? 45 : 90; for (let i = 0; i < N; i++) { const g = L[ale(L.length) | 0], carro = g[0].z > 72; ob.push({ g, x: x0 + ale(-75, 75), z: ale(-10, 99), f: ale(6.28), v: ale(.5, 1.5), carro }); } },
    atualiza(dt, t, nivel, frente) { u.t.value = t; u.fr.value = frente; m.visible = nivel > 0; m.position.set(0, nivel, -1500); if (!m.visible) return;
      for (const o of ob) { o.z += o.v * dt; if (o.z > 101) o.z = -14; const y = nivel + Math.sin(t * 1.1 + o.f) * .18 - (o.carro ? .85 : .1); e.set(o.carro ? .22 + Math.sin(t * .7 + o.f) * .06 : 1.35 + Math.sin(t + o.f) * .12, o.f + t * .06 * o.v, o.carro ? -.15 : Math.sin(t * .8 + o.f) * .15, 'YXZ'); q.setFromEuler(e); p.set(o.x, o.z < frente - 4 ? y : -50, o.z); if (!o.carro) p.y -= 0; mt.compose(p, q, um); for (const s of o.g) { s.m.setMatrixAt(s.i, mt); s.m.instanceMatrix.needsUpdate = true; s.m.frustumCulled = false; } } } };
}
