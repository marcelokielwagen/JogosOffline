// A onda: uma superfície só (costas, lábio, parede interna, água da frente) que muda de forma conforme a distância do ponto de quebra.
// A mesma conta existe aqui (física do surfista) e no sombreador (desenho), então o pé nunca descola da água.
// Eixos: x = ao longo da onda (sentido do surfista), z = para a praia, y = altura. "a" = metros à frente do ponto de quebra.
// ang = posição na parede, em radianos: 0 = base, PI/2 = parede em pé, PI = teto do tubo, além disso = cortina caindo.
const { sin, cos, exp, min, max, sqrt, PI } = Math, G = PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const QUEBRA = 5.5;
// P = { H: altura, abre: 0..1 (tubo se abrindo), vida: 0..1 (a onda acaba no fim), cria: 0..1 (0 = ondulação lisa vindo do fundo, 1 = parede armada), red: 1 = ombro com a crista arredondada }
export function forma(a, P) {
  const cr = P.cria ?? 1, A = a - 3.5 * P.abre, L = 3 + 6 * P.abre, fim = -(QUEBRA + L), cai = ss(fim, fim - 4, A);
  const ang = (24 + ((A > 0 ? 34 + 51 * exp(-A / 13) : 85 + 235 * ss(0, QUEBRA, -A)) - 24) * cr) * G;
  const ombro = max(A, 0) / 34, H = max(.12, P.H * (1 + .04 * sin(a * .42) + .028 * sin(a * .93 + 1)) * (1 - .58 * cr * (1 - exp(-ombro * ombro))) * (1 - .52 * cai * cr) * (1 - .35 * ss(fim - 4, fim - 40, A)) * P.vida);
  const ry = H / (1 - cos(min(ang, PI))), rz = ry * (1 + .12 * ss(90 * G, 200 * G, ang)), zc = rz * sin(min(ang, PI / 2));
  const arr = (P.red || 0) * (1 - ss(62 * G, 84 * G, ang)), mr = .14 * ang * ry * sin(ang) * arr;   // mr = quanto a crista arredonda
  return { A, ang, H, arr, mr, ry, rz, zc, r: (ry + rz) / 2, cai, fim: fim + 3.5 * P.abre, L };
}
export function ponto(f, t) { // t = ângulo na parede (negativo: água plana à frente)
  if (t <= 0) return { y: 0, z: f.zc - t * f.r };
  const z = t > PI * 1.5 ? f.zc + f.rz : f.zc - f.rz * sin(t), y = t > PI * 1.5 ? f.ry * (1 - clamp((t - PI * 1.5) / (50 * G), 0, 1)) : f.ry * (1 - cos(t)) - f.mr * max(0, (t / f.ang - .72) / .28) ** 2; return { y, z };
}
// direção "para cima da parede" e normal, em x,y,z
export function base(a, t, P) {
  const f = forma(a, P), p = ponto(f, t), g = forma(a + .25, P), q = ponto(g, t * f.r / g.r), tx = .25, ty = q.y - p.y, tz = q.z - p.z, tl = Math.hypot(tx, ty, tz); const c = max(t, 0), uy = sin(c) * f.ry - 2 * f.mr * max(0, (c / f.ang - .72) / .28) / (.28 * f.ang), uz = -cos(c) * f.rz, ul = Math.hypot(uy, uz) || 1;
  const T = [tx / tl, ty / tl, tz / tl], U = [0, uy / ul, uz / ul], N = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]], nl = Math.hypot(...N); return { f, p, T, U, N: N.map(v => v / nl) };
}

// rugas do vento na parede: [altura, inclinação em x, inclinação parede acima]; x = posição no mundo, c = arco já descontada a água que sobe
const RUG = [[.052, .90, .55, 0], [.034, -1.70, 1.10, 1], [.020, 3.10, 1.90, 2], [.011, -5.2, 2.6, 4]];
export function rugas(x, c) { let h = 0, dx = 0, dc = 0; for (const [a, p, q, f] of RUG) { const k = x * p + c * q + f, s = a * cos(k); h += a * sin(k); dx += s * p; dc += s * q; } return [h, dx, dc]; }
export const pesoRugas = (f, t) => ss(.10, .55, t) * ss(0, .55, f.ang - t);

export const GLSL_ONDA = `
uniform float uH,uAbre,uVida,uFar,uCria,uRed;
float S(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
const float PI_=3.14159265;const float G_=.01745329;
struct Fo{float A,ang,H,ry,rz,zc,r,cai,fim,arr,mr;};
Fo forma(float a){Fo f;f.A=a-3.5*uAbre;float L=3.+6.*uAbre;f.fim=-(5.5+L);f.cai=S(0.,4.,f.fim-f.A);
  f.ang=(24.+((f.A>0.?34.+51.*exp(-f.A/13.):85.+235.*S(0.,5.5,-f.A))-24.)*uCria)*G_;float o=max(f.A,0.)/34.;
  f.H=max(.12,uH*(1.+.04*sin(a*.42)+.028*sin(a*.93+1.))*(1.-.58*uCria*(1.-exp(-o*o)))*(1.-.52*f.cai*uCria)*(1.-.35*S(0.,36.,f.fim-4.-f.A))*uVida);
  f.ry=f.H/(1.-cos(min(f.ang,PI_)));f.rz=f.ry*(1.+.12*S(90.*G_,200.*G_,f.ang));f.zc=f.rz*sin(min(f.ang,PI_*.5));f.r=(f.ry+f.rz)*.5;f.arr=uRed*(1.-S(62.*G_,84.*G_,f.ang));f.mr=.14*f.ang*f.ry*sin(f.ang)*f.arr;return f;}
float bei(Fo f,float t){return max(0.,(t/f.ang-.72)/.28);}
vec2 pt(Fo f,float t,float e){float Y=f.ry+e,Z=f.rz+e;return t>PI_*1.5?vec2(f.zc+Z,f.ry-f.ry*clamp((t-PI_*1.5)/(50.*G_),0.,1.)):vec2(f.zc-Z*sin(t),f.ry-Y*cos(t)-f.mr*bei(f,t)*bei(f,t));}
vec2 tg(Fo f,float t){return t>PI_*1.5?vec2(0.,-1.):normalize(vec2(-f.rz*cos(t)-1e-4,f.ry*sin(t)-2.*f.mr*bei(f,t)/(.28*f.ang)));}
vec3 rugas(float x,float c){vec3 r=vec3(0.);float k;${RUG.map(([a, p, q, f]) => `k=x*${p.toFixed(3)}+c*${q.toFixed(3)}+${f.toFixed(1)};r+=vec3(sin(k),cos(k)*${p.toFixed(3)},cos(k)*${q.toFixed(3)})*${a.toFixed(3)};`).join('')}return r;}
// devolve (z,y), tangente no sentido costas -> praia, arco (para a textura correr parede acima) e fração até a ponta do lábio
vec2 onda(float a,float seg,float t,out vec2 T,out float arco,out float fr,out float an,out Fo f){
  f=forma(a);float b=min(f.ang,150.*G_),gr=.11*f.H;vec2 p;
  if(seg<.5){float e=gr*sqrt(max(1.-pow(b/f.ang,3.),0.));vec2 J=pt(f,b,e),d=tg(f,b);if(f.ang<PI_*.5)d=normalize(mix(d,vec2(-1.,0.),max(f.arr,.35+.65*S(62.*G_,90.*G_,f.ang))));else d=mix(vec2(-1.,.0),vec2(cos(150.*G_),-.5),S(90.*G_,150.*G_,b));
    vec2 B=J+d*f.H*.45,C=vec2(J.x-f.H*2.6,f.H*.16),D=vec2(J.x-f.H*5.5,0.);fr=1.;an=b;
    if(t<.35){float k=1.-t/.35;p=D-vec2(uFar*k*k*k+k*3.,0.);T=vec2(1.,0.);}else{float k=1.-(t-.35)/.65,q=1.-k;p=q*q*q*J+3.*q*q*k*B+3.*q*k*k*C+k*k*k*D;T=-(3.*q*q*(B-J)+6.*q*k*(C-B)+3.*k*k*(D-C));T=normalize(T+vec2(1e-4,0.));}
    arco=f.ang*f.r+length(p-J);}
  else if(seg<1.5){float w=mix(b,f.ang,t),e=gr*sqrt(max(1.-pow(w/f.ang,3.),0.));p=pt(f,w,e);T=tg(f,w);fr=w/f.ang;an=w;arco=f.ang*f.r+(f.ang-w)*f.r*.3;}
  else if(seg<2.5){float w=f.ang*(1.-t);p=pt(f,w,0.);T=-tg(f,w);fr=1.-t;an=w;arco=w*f.r;}
  else{float k=t*t*(.25+.75*t);p=vec2(f.zc+k*210.,0.);T=vec2(1.,0.);fr=0.;an=0.;arco=-k*210.;}
  return p;}
`;
