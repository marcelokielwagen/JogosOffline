// VÔLEI 6x6 em 3D: tudo o que se vê e se ouve. As regras, o rodízio e a inteligência ficam em volei.js.
import { suave } from '../motor/motor.js';
import { Atleta, POSTURAS } from '../motor/atleta.js';
import { Ginasio, Rede, BolaVolei } from '../motor/cenarios.js';
import { Particulas, Rastro, Choques, Marcador } from '../motor/efeitos.js';
import { Audio3 as S } from '../motor/audio.js';
import { SOLO } from './volei.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, PI = Math.PI, hyp = Math.hypot;
const PELES = ['#f0bd98', '#d99a72', '#a86b45', '#6b4128', '#e8ad86', '#c48358'], CAB = ['#3a2114', '#1a120c', '#c98a3a', '#1a120c', '#7a3a1c', '#2a1a12'], TIPO = ['curto', 'espetado', 'curto', 'curto', 'longo', 'espetado'], NUM = [7, 10, 4, 12, 1, 9];
const NOSSO = { camisa: '#ffd21f', detalhe: '#0f9d4f', short: '#1c56c8', cor: '#0f9d4f' };
// braço todo esticado no instante do contato
POSTURAS.cortadaAlto = { ...POSTURAS.cortada, qd: [.02, 0, 0], lo: [.02, 0, 0], pe: [0, .10, 0], ca: [-.08, .25, 0], bE: [.62, -.10, .50], aE: [.20, .10, .70], bD: [-.16, .96, .14], aD: [-.02, .98, .16], mD: [0, .75, .65] };
const giro = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };

// anel que fecha em volta da bola: encostou, é a hora do botão
class Anel {
  constructor(cena) { this.u = { k: { value: 1 }, c: { value: new THREE.Color('#fff') }, a: { value: 1 } }; this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: this.u, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k,a;uniform vec3 c;float b(float e,float w,float r){float f=fwidth(r);return 1.-smoothstep(w-f,w+f,abs(r-e));}void main(){float r=length(u),e=mix(.24,.94,k);float x=b(e,.030,r),s=b(e,.055,r);float q=b(.24,.018,r);gl_FragColor=vec4(mix(vec3(.04,.08,.2),mix(vec3(1.),c,x),max(x,q)),max(max(x,q),s*.55)*a);}' })); this.m.renderOrder = 9; this.m.userData.semAO = true; this.m.visible = false; cena.add(this.m); }
  mostra(p, cam, k, cor, a = 1) { this.m.visible = true; this.m.position.copy(p); this.m.quaternion.copy(cam.quaternion); this.m.scale.setScalar(this.tam); this.u.k.value = k; this.u.c.value.set(cor); this.u.a.value = a; }
}

export class VoleiCena {
  constructor(M, J, hud) {
    this.M = M; this.J = J; this.H = hud; const leve = M.movel, G = this.G = Ginasio(M, { piso: J.tema.piso, torceA: '#ffd21f', torceB: J.tema.cor }), c = this.cena = G.cena; this.leve = leve;
    this.po = new Particulas(c, leve ? 500 : 1100); this.luz = new Particulas(c, leve ? 400 : 800, true); this.rastro = new Rastro(c, { larg: .22 }); this.fita = new Rastro(c, { larg: .085, cor: '#ffffff', nucleo: '#ffffff', ganho: .9, n: 16 }); this.choque = new Choques(c); this.rede = new Rede(); this.bola = BolaVolei(.125, ['#ffffff', '#ffd21f', '#1f6fe0']); c.add(this.rede.g, this.bola); this.alvo = new Marcador(c); this.mira = new Marcador(c, '#35f0ff'); this.mira.esconde(); this.anel = new Anel(c); this.anel.tam = leve ? 1.3 : .95; if (leve) this.bola.scale.setScalar(1.18);
    this.seta = new THREE.Mesh(new THREE.ConeGeometry(.13, .24, 4).rotateX(PI), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe14a').multiplyScalar(1.5) })); this.seta.userData.semAO = true; this.pe = new THREE.Mesh(new THREE.RingGeometry(.40, .48, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe14a', transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); this.pe.userData.semAO = true; this.pe.renderOrder = 2; c.add(this.seta, this.pe);
    this.A = J.pl.map(p => { const t = p.t, i = p.i, u = t ? J.tema : NOSSO, a = new Atleta({ sexo: 'ele', roupa: ['regata', 'short', 'tenis', 'joelheira'], cabelo: TIPO[(i + t * 2) % 6], numero: NUM[i] + t, meia: .30, altura: 1.04 + ((i * 7) % 5) * .012, leve, cores: { pele: PELES[(i * 5 + t * 3) % 6], cabelo: CAB[(i * 5 + t * 3) % 6], camisa: u.camisa, detalhe: u.detalhe, short: u.short, numero: t ? u.detalhe : '#0f7a3c', tenis: '#f4f8ff' } }); a.p = p; a.frente = t ? -PI / 2 : PI / 2; a.dir = a.frente; a.olhar = this.bola.position; a.gesto = p.gesto; a.seq_ = 0; a.estado = ''; a.k = 0; a.ir('pronto', 0); c.add(a.raiz); return a; });
    this.tema = J.tema; this.foco = V(0, 1.6, 0); this.modo = 'jogo'; this.mt = 0; this.b = V(0, 1.2, 0); this.lentoV = 1; this.arq = 0; J.ouve = this.ouvidos(); M.abrir({ cena: c, atualiza: (dt, t, real) => this.atualiza(dt, t, real), antes: G.antes, fechar: G.fechar, grade: G.grade, reflexo: G.reflexo }); this.camera(0, true);
  }
  // cada partida do torneio tem um rival com outro uniforme
  inicio() { const J = this.J; this.cena.fog.near = 40; this.cena.fog.far = 110; this.A.forEach((a, i) => { a.p = J.pl[i]; a.gesto = 0; a.seq_ = 0; a.estado = ''; a.k = 0; a.dir = a.frente; a.brilho('#000000', 0); }); if (J.tema !== this.tema) { this.tema = J.tema; for (const a of this.A) if (a.p.t) { a.cor('camisa', J.tema.camisa); a.cor('detalhe', J.tema.detalhe); a.cor('short', J.tema.short); a.cor('numero', J.tema.detalhe); } this.G.pinta(J.tema.piso); } S.local('ginasio'); S.abafar(0); this.H.placar('BRASIL', J.tema.nome, NOSSO.cor, J.tema.cor); this.placar(); this.modo = 'abre'; this.mt = 0; }
  placar() { const J = this.J; this.H.pontos(J.sc[0], J.sc[1], 'SET ' + J.setN + '  ·  ' + J.sets[0] + ' x ' + J.sets[1]); this.G.escreve(J.sc[0], J.sc[1], 'BRASIL x ' + J.tema.nome); }
  de(p) { return this.A[p.t * 6 + p.i]; }
  pan(x) { return clamp(x / 10, -1, 1); }
  poeira(x, z, n, f = 1, v) { this.po.solta({ p: V(x, .04, z), v: v || V(0, .5 * f, 0), abre: 1.6 * f, n, vida: .55, tam: .13, cor: '#f6e8cf', alfa: .36, grav: .8, freio: 3.5 }); }
  confete() { for (let k = 0; k < 5; k++) this.po.solta({ p: V(-8 + k * 4, 7.5, -3), abre: 2.5, n: this.leve ? 22 : 40, vida: 4.5, tam: .07, cor: ['#ffd21f', '#0f9d4f', '#ffffff', '#1f9fe0', '#ff6a3c'], grav: .9, freio: 1.2, forma: 1, caixa: 1.8 }); }

  ouvidos() {
    const J = this.J, H = this.H, M = this.M, G = this.G, nosso = t => t === 0;
    return {
      inicio: () => this.inicio(),
      saque: s => { this.modo = this.modo === 'abre' ? 'abre' : 'saque'; this.rastro.desliga(); this.alvo.esconde(); this.placar(); S.apito(1); G.animo = .2; const de = t => J.sc[t] >= 4 && J.sc[t] > J.sc[1 - t], w = de(0) ? 0 : de(1) ? 1 : -1; G.tensao = w < 0 ? 0 : 1; this.decide = w < 0 ? '' : J.sets[w] >= 1 ? 'MATCH POINT!' : 'SET POINT!'; if (w >= 0) { S.vibra(.45); G.animo = .55; } if (J.d2 && this.modo === 'abre') this.modo = 'saque0'; if (this.modo === 'abre' || this.modo === 'saque0') H.aviso('PARTIDA ' + (J.nivel + 1) + ' DE 3', 'Brasil x ' + J.tema.nome, 2, '#ffe14a'); else H.aviso(this.decide || (s ? 'SAQUE ' + J.tema.nome : 'SEU SAQUE'), s ? (J.d2 ? '← → para chegar na bola' : 'prepare a recepção') : 'pare a barra no verde', 1.5, s ? '#ffffff' : '#ffe14a'); },
      rodizio: t => H.nota('RODÍZIO', t ? J.tema.nome : 'BRASIL', t ? '#9fc4ff' : '#7dffb0'), set: (w, s) => { S.apito(3); H.aviso(w ? 'SET PERDIDO' : 'SET GANHO!', s[0] + ' x ' + s[1] + ' em sets', 2, w ? '#ffb0a0' : '#ffe14a'); if (!w) this.confete(); },
      lancou: () => {}, bateuSaque: (p, q) => { this.modo = 'jogo'; S.cortada(this.pan(p.x), .35 + q * .35); if (nosso(p.t) && J.qSaque) H.nota(J.qSaque, '', J.qSaque[0] === 'F' ? '#ff8a6a' : '#7dffb0'); if (q > .85 && nosso(p.t)) S.perfeito(2); this.choque.solta(V(p.x + .3, 2.55, p.z), { raio: .6, cor: '#ffffff', dur: .25 }); },
      voo: v => { if (v.hyper) return; const f = v.tipo === 'ataque' && v.forca > .5 || v.tipo === 'saque'; if (f) { this.fita.liga(v.tipo === 'saque' ? .35 : .6); } else this.fita.desliga(); if (v.tipo !== 'ataque') this.rastro.desliga(); },
      pulo: p => { const a = this.de(p); S.rangido(this.pan(p.x)); this.poeira(p.x, p.z, 7, .8); if (J.voo && J.voo.tipo === 'leva' && J.voo.para === p && J.hyper[p.t] >= 1) { S.carrega(.45); a.k = 1; } },
      pousou: p => { S.baque(this.pan(p.x), .22); this.poeira(p.x, p.z, 8, .9); }, mergulho: p => { S.rangido(this.pan(p.x)); S.baque(this.pan(p.x), .6); this.poeira(p.x, p.z, 22, 1.5); if (nosso(p.t)) H.nota('MERGULHO!', '', '#ffe14a'); },
      manchete: (p, q) => { const b = J.bola; S.manchete(this.pan(b.x), .6 + q * .3); this.bate_(b, q); if (nosso(p.t) && q > .75) S.perfeito(1); G.animo = Math.max(G.animo, .25 + J.ralis * .06); },
      levantou: (p, q) => { const b = J.bola; S.toque(this.pan(b.x), .9); this.bate_(b, q); if (nosso(p.t) && q >= .8) S.perfeito(3); }, toque: p => { S.toque(this.pan(p.x), .7); },
      cortou: (p, v) => this.cortada(p, v), cheio: t => { if (nosso(t)) { S.perfeito(7); H.nota('HYPER PRONTO!', 'capriche na cortada', '#ffd21f'); } },
      furou: (b, v) => { S.bloqueio(0); this.choque.solta(V(0, v.yn, v.zn), { raio: 1.6, cor: '#ffd27a' }); }, bloqueou: (p, n, matou) => { const b = J.bola; S.bloqueio(0); if (matou) { M.impacto(.45, { lento: .35, dur: .28 }); S.vibra(.5); } else M.impacto(.2); this.rastro.desliga(); this.choque.solta(V(b.x, b.y, b.z), { raio: 1.3, cor: '#dff2ff', normal: V(1, 0, 0) }); this.rede.bate(V(0, 2.3, b.z), matou ? .30 : .18); this.luz.solta({ p: V(b.x, b.y, b.z), abre: 4, n: 18, vida: .3, tam: .05, cor: ['#ffffff', '#bfe6ff'], forma: 2, grav: 4, ganho: 1.6 }); },
      rede: (b, f) => { S.rede(0); this.rede.bate(V(0, b.y, b.z), .30 + f * .35); M.impacto(.18); }, espirrou: (p, v) => { S.manchete(this.pan(p.x), 1); S.baque(this.pan(p.x), .5); M.impacto(v.hyper ? .7 : .3); if (v.hyper) this.explode(V(v.cont.x, .8, v.cont.z)); this.rastro.desliga(); },
      chao: (b, v, dentro) => { const h = v.hyper || v.hyper0, f = v.forca; S.quica(this.pan(b.x), .5 + f * .5); if (f > .4) S.baque(this.pan(b.x), f); this.poeira(b.x, b.z, 10 + f * 24 | 0, 1 + f, V(Math.sign(v.vx) * f, 1.1 + f, 0)); this.choque.solta(V(b.x, .03, b.z), { raio: .8 + f * 1.4, normal: V(0, 1, 0), cor: dentro ? '#ffe9b0' : '#ff9a8a' }); if (h) this.explode(V(b.x, .1, b.z)); else M.impacto(.12 + f * .30); this.rastro.desliga(); this.fita.desliga(); }, quicou: (b, v) => S.quica(this.pan(b.x), clamp(v / 7, .05, .5)),
      ponto: (g, txt) => { S.apito(2); this.placar(); this.modo = 'ponto'; this.mt = 0; this.quem = g; H.n.innerHTML = ''; G.animo = g ? .6 : 1; G.festa = g ? .35 : 1; G.flashes(g ? 6 : 22); S.vibra(g ? .55 : 1); const rival = g === 1; H.aviso(txt === 'BOLA FORA' ? 'FORA!' : txt, J.ralis > 7 ? 'rali de ' + J.ralis + ' toques!' : rival ? 'ponto: ' + J.tema.nome : 'ponto nosso!', 1.7, rival ? '#ffb0a0' : '#ffe14a'); if (!rival && J.ralis > 5) H.nota('RALI DE ' + J.ralis, '', '#7dffb0'); },
      acabou: w => { S.apito(3); S.vibra(1); G.animo = 1; G.festa = 2.4; H.aviso(w ? 'FIM DE JOGO' : 'VITÓRIA!', J.sets[0] + ' x ' + J.sets[1], 2.4, w ? '#ffb0a0' : '#ffe14a'); if (!w) this.confete(); this.modo = 'ponto'; this.quem = w; this.mt = 0; },
    };
  }
  bate_(b, q) { this.choque.solta(V(b.x, b.y, b.z), { raio: .35 + q * .4, cor: q >= .8 ? '#ffe14a' : '#ffffff', dur: .25 }); if (q >= .8) this.luz.solta({ p: V(b.x, b.y, b.z), abre: 2.4, n: 10, vida: .3, tam: .04, cor: ['#fff3c0', '#ffd21f'], forma: 2, grav: 3, ganho: 1.5 }); }
  explode(p) { this.M.impacto(.9, { lento: .3, dur: .35 }); S.baque(this.pan(p.x), 1); this.choque.solta(p.clone().setY(.03), { raio: 3, normal: V(0, 1, 0), cor: '#ffb040', dur: .55 }); this.luz.solta({ p, v: V(0, 3, 0), abre: 6, n: this.leve ? 30 : 60, vida: .6, tam: .07, cor: ['#ffd27a', '#ff7a1e', '#fff3c0'], forma: 2, grav: 7, freio: 1.5, ganho: 2 }); }
  cortada(p, v) {
    const b = V(this.J.bola.x, this.J.bola.y, this.J.bola.z), a = this.de(p), H = this.H, M = this.M, s = p.t ? -1 : 1; if (v.hyper) {
      const cor = p.t ? '#35b8ff' : '#ff8a1e', L = p.t ? ['#bfe9ff', '#35b8ff', '#ffffff'] : ['#ffd27a', '#ff7a1e', '#fff3c0']; this.rastro.u.uC.value.set(cor); this.rastro.u.uN.value.set(L[p.t ? 2 : 2]); this.rastro.liga(1); this.fita.desliga(); S.hyper(this.pan(b.x)); M.impacto(1, { lento: .2, dur: .5 }); H.clarao(.5); H.n.innerHTML = ''; H.aviso('HYPER SHOT!', p.t ? 'defenda no tempo certo!' : v.combo ? 'combo perfeito' : '', 1.1, p.t ? '#8fdcff' : '#ffd21f'); this.choque.solta(b, { raio: 2.4, cor, dur: .5 }); this.luz.solta({ p: b, v: V(5 * s, -1.5, 0), abre: 7, n: this.leve ? 34 : 64, vida: .55, tam: .07, cor: L, forma: 2, grav: 5, freio: 2, ganho: 2.2 }); a.k = 1.4; this.rede.bate(V(0, 2.4, b.z), .22); this.G.animo = 1; this.G.festa = .8; this.G.flashes(26);
    } else { if (v.largada) { S.toque(this.pan(b.x), .6); return; } S.cortada(this.pan(b.x), v.forca); this.G.flashes(2 + v.forca * 9 | 0); this.poeira(p.x, p.z, 0); M.impacto(.14 + v.forca * .34, v.forca > .7 ? { lento: .4, dur: .16 } : undefined); this.choque.solta(b, { raio: .6 + v.forca * .9, cor: '#ffffff', dur: .28 }); if (p.t === 0 && v.forca > .78) S.perfeito(5); this.luz.solta({ p: b, v: V(3 * s, -1, 0), abre: 3, n: 14 * v.forca | 0, vida: .25, tam: .045, cor: '#ffffff', forma: 2, grav: 4, ganho: 1.4 }); }
  }

  // postura e direção de cada atleta
  anima(a, dt) {
    const J = this.J, p = a.p, v = J.voo, s = p.t ? -1 : 1, b = J.bola, vel = hyp(p.vx, p.vz); if (a.gesto !== p.gesto) { a.gesto = p.gesto; if (p.fila && p.fila.length) { a.sequencia(p.fila); a.seq_ = p.fila.reduce((q, f) => q + f[2], 0) - .05; a.estado = 'gesto'; } }
    let alvo = a.frente, rap = 9; const meu = J.fase === 'rali' && v && J.dono === p, falta = v ? v.T - v.t : 9, mv = Math.atan2(p.vx, p.vz);
    if (p.mergulho) { alvo = Math.atan2(p.mergulho.x - p.mergulho.x0, p.mergulho.z - p.mergulho.z0); if (hyp(p.mergulho.x - p.mergulho.x0, p.mergulho.z - p.mergulho.z0) < .25) alvo = a.dir; rap = 16; } else if (meu && v.tipo === 'passe' && falta < .75) alvo = Math.atan2(s * .75, -s * .66); else if (meu && v.tipo === 'leva') { alvo = a.frente; rap = 12; } else if (meu) alvo = falta < .5 ? giro(a.frente, Math.atan2(b.x - p.x, b.z - p.z), .45) : vel > 2.6 ? mv : a.frente; else if (J.fase === 'saque' && p === J.sacador) alvo = vel > 1 ? mv : a.frente; else if (vel > 3.0 && !a.seq_) alvo = mv; else if (J.fase === 'ponto' && vel > 1.2) alvo = mv; else if (J.fase === 'ponto' && p.t === J.ganhou) alvo = giro(a.frente, 0, .75);
    a.dir = giro(a.dir, alvo, 1 - Math.exp(-rap * dt)); a.raiz.rotation.y = a.dir; a.raiz.position.set(p.x, p.y, p.z);
    if (a.seq_ > 0) { a.seq_ -= dt; } if (a.seq_ <= 0 && J.fase !== 'acabou') {
      a.seq_ = 0; let e, t = .16, k = 1; const fora = Math.abs(((mv - a.dir + 5 * PI) % (2 * PI)) - PI) > 1.0; if (meu && v.tipo === 'passe' && falta < .42) { e = 'toque'; t = .2; } else if (meu && v.tipo !== 'leva' && v.tipo !== 'passe' && falta < .40 && !p.mergulho) { e = 'manchete'; t = .18; } else if (p.salto) e = a.estado; else if (vel > 1.1 || (a.estado === 'correr' || a.estado === 'lateral') && vel > .55) { e = fora ? 'lateral' : vel > 2.2 ? 'correr' : 'lateral'; k = clamp(vel / (e === 'correr' ? 4.6 : 2.6), .6, 1.5); } else e = J.fase === 'saque' && p === J.sacador ? 'parado' : J.fase === 'parado' ? (p.i % 3 ? 'parado' : 'pronto') : 'pronto';
      if (e === 'gesto') e = 'pronto'; if (e !== a.estado) { a.estado = e; a.ir(e, t, k); }
    }
    const meu2 = J.d2 && p === J.ativo && !p.t && J.fase === 'rali'; if (meu2 && !a.k) { a.brilho('#ffe14a', .12); a.meu2 = true; } else if (a.meu2 && !meu2) { a.meu2 = false; a.brilho('#000000', 0); }
    if (a.k) { a.k = Math.max(0, a.k - dt * 1.3); a.brilho(p.t ? '#35b8ff' : '#ff8a1e', a.k * .55); } a.atualiza(dt);
  }

  atualiza(dt, t, real) {
    const J = this.J, M = this.M, H = this.H, G = this.G; if (dt > 0) J.passo(dt); this.lentoV = suave(this.lentoV, J.fase === 'rali' ? J.lento : 1, 10, dt); const d = dt * this.lentoV, b = J.bola, v = J.voo, rali = J.fase === 'rali';
    if (J.fase === 'saque' && !J.saqueEm) { this.b.lerp(V(b.x, b.y, b.z), dt ? 1 - Math.exp(-12 * dt) : 1); } else this.b.set(b.x, b.y, b.z); this.bola.position.copy(this.b); if (v || J.fase === 'ponto') { const w = v ? Math.min(14, 4 + hyp(v.vx, v.vz)) : 5; this.bola.rotation.x += d * w * .7; this.bola.rotation.z -= d * w * Math.sign(v ? v.vx : 1); }
    for (const a of this.A) this.anima(a, d);
    // onde a bola vai cair e a hora do botão
    const meu = rali && v && v.lado === 0, ac = J.acao, cam = M.camera.cam; if (rali && v && v.lado != null && v.tipo !== 'leva' && v.tipo !== 'passe') { this.alvo.u.c.value.set(J.bolaFora ? '#ff5a4a' : v.lado ? '#9fd0ff' : '#ffe14a'); const q = J.bolaFora ? v.alvo : v.cont; this.alvo.mostra(q.x, q.z, 1 - v.t / v.T, v.lado ? .7 : 1.05); } else if (meu && v.tipo === 'passe') { this.alvo.u.c.value.set('#ffe14a'); this.alvo.mostra(v.alvo.x, v.alvo.z, 1 - v.t / v.T, .7); } else this.alvo.esconde();
    if (meu && v.tipo === 'leva') { const m = J.mira(); this.mx = suave(this.mx ?? m.x, m.x, 14, real); this.mz = suave(this.mz ?? m.z, m.z, 14, real); this.mira.mostra(this.mx, this.mz, .35 + .3 * Math.sin(t * 7), .95); } else this.mira.esconde();
    if (ac && ac !== 'SACAR' && ac !== 'DEIXA!' && rali) { const h = J.hud(); this.anel.tam = (this.leve ? 1.3 : .95) * (J.d2 ? .82 : 1); this.anel.mostra(this.b, cam, J.falta, h.agora ? '#4dff8a' : '#ffe14a', clamp((1 - J.falta) * 3, 0, 1)); } else this.anel.m.visible = false;
    const q = J.ativo; this.seta.visible = this.pe.visible = !!q && q.t === 0 && J.fase !== 'parado'; if (this.seta.visible) { this.seta.position.set(q.x, q.y + 2.28 + Math.sin(t * 6) * .05, q.z); this.seta.rotation.y = t * 2.5; const g2 = J.d2 ? 1.15 : 1; this.seta.scale.setScalar(g2); this.seta.position.y += (g2 - 1) * .2; this.pe.scale.setScalar(J.d2 ? 1.35 : 1); this.pe.position.set(q.x, .014, q.z); }
    this.rede.atualiza(d); this.po.atualiza(d); this.luz.atualiza(d); this.rastro.atualiza(d, this.b, cam); this.fita.atualiza(d, this.b, cam); this.choque.atualiza(d, cam); this.alvo.atualiza(dt); this.mira.atualiza(dt); if (this.rastro.forca > .5 && d > 0) this.luz.solta({ p: this.b, abre: .8, n: 3, vida: .35, tam: .10, cor: ['#' + this.rastro.u.uC.value.getHexString(), '#fff3c0'], grav: 0, ganho: 1.5 });
    if (J.fase !== 'parado') { if (J.fase !== 'acabou') H.energia(J.hyper[0]); if (J.fase !== 'ponto' && J.fase !== 'acabou') G.animo = suave(G.animo, .16 + Math.min(.5, J.ralis * .05), .8, dt); S.ambiente('torcida', .10 + G.animo * .16); } else G.animo = .2; G.atualiza(dt, t); this.camera(real); G.sol.segue(0, 0);
  }

  camera(real, corta) {
    const J = this.J, C = this.M.camera, b = this.b, v = J.voo; this.mt += real || 0; C.rola = 0; C.macia = 3.4; const larga = clamp((this.M.w / this.M.h - 1.2) / .9, 0, 1); let fov = 43, x = b.x * .46, y = 4.3 + Math.max(0, b.y - 3) * .28, z = 14.2, ax = b.x * .52, ay = 1.55 + b.y * .16, az = -.5;
    if (J.fase === 'parado') { const a = this.mt * .12; x = Math.sin(a) * 10; y = 4.2; z = 12.5; ax = 0; ay = 1.4; fov = 44; C.macia = 1.5; }
    else if (this.modo === 'abre') { const k = clamp(this.mt / 1.5, 0, 1); x = lerp(-13, -4.6, k); y = lerp(2.2, 4.0, k); z = lerp(8, 14, k); ax = lerp(-2, -4, k); C.macia = 3; if (this.mt > 1.6) this.modo = 'saque'; }
    else if (J.fase === 'saque') { const s = J.saca ? 1 : -1; x = s * 3.0; ax = s * 3.2; y = 4.4; fov = 46; ay = 1.5; }
    else if (J.fase === 'ponto' || J.fase === 'acabou') { const s = this.quem ? 1 : -1, k = clamp((this.mt - .5) / .6, 0, 1); x = lerp(b.x * .4, s * 3.0, k); z = lerp(13.5, 10.2, k); y = lerp(4.2, 2.5, k); ax = lerp(b.x * .5, s * 4.6, k); ay = 1.35; fov = 42; C.macia = 2.6; }
    else if (v && v.tipo === 'leva') { const f = v.T - v.t, k = clamp(1 - (f - .15) / .75, 0, 1), q = k * k * (3 - 2 * k); x = lerp(x, v.alvo.x + (v.lado ? -1 : 1) * .6, q); z = lerp(z, 12.2, q); y = lerp(y, 3.2, q); ax = lerp(ax, v.alvo.x * .6 + (v.lado ? -1 : 1) * 1.3, q); ay = lerp(ay, 2.0, q); fov = lerp(fov, 39, q); if (J.hyper[v.lado] >= 1) { C.rola = (v.lado ? .035 : -.035) * q; fov -= 3 * q; } C.macia = 4; }
    else if (v && v.tipo === 'ataque') { x = v.alvo.x * .40; ax = v.alvo.x * .5; y = 3.8; z = 13.2; ay = 1.5; C.macia = v.hyper ? 5 : 4.5; }
    if (J.d2 && J.fase !== 'parado') { // 2D: câmera de lado na altura do jogador, com lente longa (quase sem perspectiva); acompanha a bola e fecha nos lances
      const D = 30, asp = Math.max(this.M.w / this.M.h, 1.2), meu = J.meu, so = v && v.lado != null, f = v ? v.T - v.t : 9; let altV = 6.3, px = b.x * .85, cy = 2.75, vm = 3.2;   // altV = metros que cabem na altura da tela
      if (J.fase === 'saque') { px = (J.saca ? 1 : -1) * 5; altV = 6.2; if (J.saca && meu) px = 1.5; if (J.saca) altV = 7.4; }
      else if (J.fase === 'ponto' || J.fase === 'acabou') { const k = clamp((this.mt - .55) / .6, 0, 1), q = k * k * (3 - 2 * k); px = lerp(b.x * .8, (this.quem ? 1 : -1) * 4.4, q); altV = lerp(6.6, 4.2, q); cy = lerp(2.6, 1.75, q); vm = 4; }
      else if (v && v.tipo === 'leva') { const q = clamp(1 - (f - .12) / .8, 0, 1); px = lerp(b.x * .8, v.alvo.x * .8 + (v.lado ? -.8 : .8), q); altV = lerp(6.2, J.hyper[v.lado] >= 1 ? 4.6 : 5.0, q * q); cy = lerp(2.75, 2.55, q); C.rola = J.hyper[v.lado] >= 1 ? (v.lado ? .03 : -.03) * q : 0; vm = 4.5; }
      else if (v && v.lado === 0 && meu && v.tipo !== 'passe') { px = lerp(b.x, v.cont.x, .55); altV = v.tipo === 'ataque' ? 6.0 : 6.8; vm = 4.2; }   // a bola vem: mostra onde ela cai e quem defende
      else if (so && v.tipo === 'ataque') { px = lerp(b.x, v.alvo.x, .5); altV = 5.8; vm = 4.5; }
      const base = altV; altV = Math.max(altV, 12.2 / asp); if (base < 6) altV = Math.max(base, 8.6 / asp); const topo = Math.max(0, b.y + .7 - (cy + altV / 2)); if (J.fase === 'rali') { altV += topo * .9; cy += topo * .55; } if (altV > base) cy += (altV - base) * .12;
      const folga = Math.max(0, 11.2 - altV * asp / 2); px = clamp(px, -folga, folga); const r = real || 0; if (corta || this.px2 == null) { this.px2 = px; this.av = altV; this.cy = cy; } else { this.px2 = suave(this.px2, px, vm, r); this.av = suave(this.av, altV, base < 6 ? 4.2 : 2.6, r); this.cy = suave(this.cy, cy, 3.4, r); }
      C.pos.set(this.px2, this.cy + 2.0, D); C.alvo.set(this.px2, this.cy, 0); C.fov = C.f = 2 * Math.atan(this.av / 2 / D) * 180 / PI; const bs = 16 / 9; if (asp < bs) C.fov = C.f = 2 * Math.atan(Math.tan(C.f * PI / 360) / Math.min(1.5, bs / asp)) * 180 / PI; C.macia = corta ? 99 : 14; if (corta) C.corta(); return;
    }
    C.pos.set(x, y, z + (1 - larga) * 0); C.alvo.set(ax, ay, az); C.fov = fov - (this.leve ? 4 * larga : 0); if (corta) C.corta();
  }
}
export { SOLO };
