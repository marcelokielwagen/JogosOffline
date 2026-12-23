/* Jogo: câmera isométrica, gestos (tocar para andar, arrastar peças, espiar), tela inicial e níveis. */
const $ = id => document.getElementById(id), tela = $('tela');
let R; try { R = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('semgl').hidden = false; throw e; }
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
const cena = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 220);
const salvo = Object.assign({ hora: 0, volume: 1, feitos: 0 }, (() => { try { return JSON.parse(localStorage.getItem('hushbell.v1')) || {}; } catch { return {}; } })());
const guardar = () => { try { localStorage.setItem('hushbell.v1', JSON.stringify(salvo)); } catch {} };
salvo.hora = HORAS[salvo.hora] ? salvo.hora : 0; let hora = HORAS[salvo.hora]; aplicarHora(hora, 1); Som.mudarHora(hora.id);
// clima do nível (null = dia, na hora que a pessoa escolheu); "ambiente" é a paleta que está valendo agora
let clima = null, ambiente = hora, chuvaVal = 0, proxRaio = 99, clarao = null;

const sol = new THREE.DirectionalLight('#fff', 1); sol.position.set(-.42, 1, .62).multiplyScalar(30); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 3.5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
Object.assign(sol.shadow.camera, { left: -15, right: 15, top: 16, bottom: -14, near: 1, far: 70 }); cena.add(sol, new THREE.HemisphereLight('#fff', '#fff', .5));
const monumento = criarMonumento(), heroi = criarPersonagem(), longe = criarLonge(), andar = criarAndar(heroi);
const fundo = new THREE.Group(); fundo.add(longe); cena.add(criarCeu(), fundo, monumento.grupo, heroi.grupo, criarChuva());
for (const n of [[-6, -9, 22, 40, 11, .85, 1], [9, -11, 20, 38, 12, .9, 4], [-9, -11.5, -24, 26, 8, .8, 7], [8, -12.5, -24, 30, 9, .9, 2], [0, -16, -26, 60, 13, 1, 9], [13, 4, 24, 22, 5, .42, 5], [-14, 9, 25, 24, 5, .36, 3]]) { const m = criarNevoa(...n); m.userData.base = m.position.clone(); m.userData.s = n[6]; fundo.add(m); }

// nuvens grandes que atravessam o céu bem devagar (e voltam pelo outro lado)
for (const [x, y, fundo2, l, a, f, sem, v] of [[-30, -4, 18, 30, 7, .5, 11, .32], [10, 7, 22, 26, 6, .38, 21, .22], [24, -7, -18, 34, 8, .55, 31, .4], [-12, 12, 26, 22, 5, .3, 41, .18]]) { const m = criarNevoa(x, y, fundo2, l, a, f, sem); m.userData.vento = { x, y, fundo: fundo2, v }; fundo.add(m); }
const vulto = criarVulto(); cena.add(vulto.grupo); let proxVulto = 14;
const poeira = criarPoeira(), brilhos = criarBrilhos(); cena.add(poeira, brilhos);

/* ---------- mundos: a tela inicial (o monumento) e os níveis ---------- */
const casa = new Mundo({ grupo: monumento.grupo, estaticas: monumento.obras, inicio: 'c4,0,1', sinos: monumento.sinos, vista: { centro: naTela(.35, 2.25), alt: 13.2, larg: 7.9 } });
let mundo = casa, nivelAtual = -1, trocando = false, venceu = false;
andar.colocar(casa, casa.no(casa.inicio));

/* ---------- câmera: sempre no ângulo exato da ilusão; arrastar só deixa espiar ---------- */
const AZ = Math.PI / 4, EL = Math.atan(Math.SQRT1_2), Cam = { az: 0, el: 0, vaz: 0, vel: 0, alvoAz: 0, alvoEl: 0, zoom: 1, alvoZoom: 1, intro: 0 };
const girado = new THREE.Quaternion(), inclina = new THREE.Quaternion(), isoInv = new THREE.Quaternion(), CIMA = new THREE.Vector3(0, 1, 0);
// girar o mapa: arrastar o céu roda tudo, e fica onde soltar. Os caminhos impossíveis só valem de frente.
const volta = a => a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI, deFrente = () => Math.abs(Cam.az) < .02 && !Cam.alvoAz;
function paraFrente() { Cam.az = volta(Cam.az); Cam.alvoAz = 0; }
cam.position.copy(EIXO.olho).multiplyScalar(80); cam.lookAt(0, 0, 0); isoInv.copy(cam.quaternion).invert();
function medir() { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); U.uAspecto.value = w / h; U.uPxTela.value = R.getPixelRatio(); }
function mirar() {
  const v = vistaAgora, a = AZ + Cam.az, e = EL + Cam.el, asp = innerWidth / innerHeight;
  // girar é rodar em volta do meio do mapa; de lado ele pode ficar mais largo, então a câmera afasta o quanto precisar
  girado.setFromAxisAngle(CIMA, Cam.az); const centro = v.centro.clone().sub(mundo.eixo).applyQuaternion(girado).add(mundo.eixo);
  const larg = v.larg + Math.max(0, mundo.raioGiro + .4 - v.larg) * Math.min(1, Math.abs(Math.sin(Cam.az)) * 1.6);
  const meia = Math.max(v.alt, larg / asp) / Cam.zoom;
  cam.left = -meia * asp; cam.right = meia * asp; cam.top = meia; cam.bottom = -meia; cam.updateProjectionMatrix();
  cam.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(80).add(centro); cam.lookAt(centro); cam.updateMatrixWorld();
  // ao espiar, o que está longe acompanha quase todo o giro (senão voaria para fora da tela)
  inclina.copy(girado).invert().multiply(cam.quaternion).multiply(isoInv); fundo.quaternion.identity().slerp(inclina, .9).premultiply(girado); fundo.position.copy(v.centro).applyQuaternion(fundo.quaternion).negate().add(centro);
}

/* ---------- gestos ---------- */
const dedos = new Map(); let inicio = null, arrastou = false, pinca = 0, onda = 0, espiou = false, pegou = null;
const raio = new THREE.Raycaster(), v2 = new THREE.Vector2();
const mirarRaio = (x, y) => { v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); raio.setFromCamera(v2, cam); };
const alvoEm = (x, y, comHeroi = true) => { mirarRaio(x, y); return raio.intersectObjects(comHeroi ? [mundo.grupo, heroi.grupo] : [mundo.grupo], true)[0]; };
// peça sob o dedo; se errou por pouco, a peça girável mais perto (no toque o dedo cobre bastante coisa)
function pecaEm(x, y, folga) {
  const a = alvoEm(x, y, false); if (a && a.object.userData.peca) return a.object.userData.peca;
  let m = null, md = folga; for (const p of mundo.pecas) { if (p.travada) continue; const q = p.centro.clone().add(mundo.grupo.position).project(cam), d = Math.hypot((q.x + 1) / 2 * innerWidth - x, (1 - q.y) / 2 * innerHeight - y); if (d < md) { md = d; m = p; } }
  return m;
}
let pairar = null, ultPairar = 0, azInicial = 0;
const distDedos = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
tela.addEventListener('pointerdown', e => {
  dedos.set(e.pointerId, [e.clientX, e.clientY]); try { tela.setPointerCapture(e.pointerId); } catch {}
  if (dedos.size === 1) { inicio = [e.clientX, e.clientY]; arrastou = false; azInicial = Cam.az; const pc = !trocando && !venceu && (noRastro(e.clientX, e.clientY) || pecaEm(e.clientX, e.clientY, e.pointerType === 'touch' ? 58 : 34)); pegou = pc ? { peca: pc } : null; }
  else { arrastou = true; pinca = distDedos(); Cam.alvoEl = 0; if (pegou && pegou.ativo) soltarPeca(pegou); pegou = null; }
});
tela.addEventListener('pointermove', e => {
  if (!dedos.size && e.pointerType === 'mouse' && performance.now() - ultPairar > 70) {   // mouse parado em cima: mostra o que dá para pegar
    ultPairar = performance.now(); const pc = trocando ? null : pecaEm(e.clientX, e.clientY, 0); pairar = pc && !pc.travada ? pc : null;
    mirarRaio(e.clientX, e.clientY); const a = !pairar && !trocando && alvoEm(e.clientX, e.clientY, false), n = a && mundo.escolher(raio, a);
    tela.classList.toggle('sobrePeca', !!pairar); tela.classList.toggle('sobreChao', !!n);
  }
  if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (dedos.size >= 2) { const d = distDedos(); if (pinca) zoom(d / pinca); pinca = d; return; }
  const dx = e.clientX - inicio[0], dy = e.clientY - inicio[1];
  if (!arrastou && Math.hypot(dx, dy) > (e.pointerType === 'touch' && !pegou ? 16 : 8)) { arrastou = true; tela.classList.add('arrastando'); if (pegou) pegarPeca(pegou, inicio[0], inicio[1]); }
  if (!arrastou) return;
  if (pegou) { if (pegou.ativo) moverPeca(pegou, e.clientX, e.clientY); return; }
  const f = Math.min(innerWidth, 700); Cam.alvoAz = azInicial - dx / f * 4.2; Cam.alvoEl = Math.tanh(dy / f * 1.6) * .26; if (Math.abs(Cam.alvoAz) > .12) espiou = true;
});
function solta(e) {
  if (!dedos.delete(e.pointerId)) return;
  if (dedos.size) { inicio = [...dedos.values()][0].slice(); return; }
  tela.classList.remove('arrastando'); Cam.alvoEl = 0; if (Math.abs(volta(Cam.alvoAz)) < .28) paraFrente();   // quase de frente: encaixa sozinho
  if (pegou) { if (pegou.ativo) soltarPeca(pegou); pegou = null; }
  if (espiou) { espiou = false; if (!Cam.alvoAz) setTimeout(Som.ilusao, 420); }
  if (!arrastou && e.type === 'pointerup') tocar(e.clientX, e.clientY, e.pointerType === 'touch');
}
tela.addEventListener('pointerleave', () => { pairar = null; }); tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
function zoom(k) { Cam.alvoZoom = Math.max(.75, Math.min(2.2, Cam.alvoZoom * k)); }
tela.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .001)); }, { passive: false });
tela.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- peças que giram ---------- */
// uma roda move junto as peças ligadas a ela; peça "travada" só se move pela roda
const plano = new THREE.Plane(), ponto = new THREE.Vector3(), BASE_GIRO = { x: new THREE.Vector3(0, 1, 0), y: new THREE.Vector3(1, 0, 0), z: new THREE.Vector3(1, 0, 0) };
const membrosDe = p => [p, ...(p.move || [])];
// ângulo do dedo em volta do eixo da peça (no plano do giro)
function anguloDedo(p, x, y) {
  mirarRaio(x, y); plano.setFromNormalAndCoplanarPoint(p.ev, p.centro); if (!raio.ray.intersectPlane(plano, ponto)) return null;
  const a = BASE_GIRO[p.eixo], b = a.clone().applyAxisAngle(p.ev, QUARTO), d = ponto.sub(p.centro); if (d.length() < .25) return null;
  return Math.atan2(d.dot(b), d.dot(a));
}
function pegarPeca(g, x, y) {
  const p = g.peca, M = membrosDe(p), ocupada = n => n && M.includes(n.peca);
  const sobre = !andar.andando() && ocupada(andar.no) ? andar.no.peca : null;
  // não gira: peça presa à roda, peça ainda assentando, sino passando por ela, ou sino em cima de uma peça que deita de lado
  if (p.travada || M.some(q => q.soltando) || (andar.andando() && (ocupada(andar.no) || ocupada(andar.proximo()))) || (sobre && sobre.eixo !== 'y')) { Som.nao(); tremer(p); return; }
  const a0 = x === null ? 0 : anguloDedo(p, x, y); if (a0 === null) return;
  Object.assign(g, { ativo: true, a0, ult: a0, membros: M, ang0: new Map(M.map(q => [q, q.ang])), quarto: 0, antes: new Set(M.flatMap(q => [...mundo.ligacoes(q)])), monta: sobre, faltam: 0 });
  if (sobre) { andar.montado = sobre; g.rel = andar.pos.clone().sub(sobre.centro); g.rumo = heroi.grupo.rotation.y; }
  for (const q of M) { q.girando = true; q.giro = g; } mundo.montar(); andar.remapear();
}
function tremer(p) { p.treme = .35; }
// teclado: Q/E (ou , .) giram a peça escolhida; Tab troca de peça
function girarPorTecla(p, dq) { if (!p || trocando || venceu) return; const g = { peca: p }; pegarPeca(g, null, null); if (!g.ativo) return; Som.girar(4 + quarto(dq), 0); soltarPeca(g, dq); }
// toque numa peça vermelha aonde não dá para ir andando: ela gira um quarto (para o lado que couber)
function girarPorToque(p) { const g = { peca: p }; pegarPeca(g, null, null); if (!g.ativo) return; Som.girar(5, 0); soltarPeca(g, [1, 3, 2]); }
let escolhida = -1;
const giraveis = () => mundo.pecas.filter(p => !p.travada);
function moverPeca(g, x, y) {
  const a = anguloDedo(g.peca, x, y); if (a === null) return; let d = a - g.ult; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; g.ult = a;
  for (const q of g.membros) q.ang += d;
  const q = Math.round((g.peca.ang - g.ang0.get(g.peca)) / QUARTO);
  if (q !== g.quarto) { g.quarto = q; Som.girar(4 + quarto(q), (x / innerWidth - .5) * 1.2); }
}
function soltarPeca(g, forcado = null) {
  g.ativo = false; const p = g.peca, puxou = (p.ang - g.ang0.get(p)) / QUARTO, q0 = Math.sign(puxou) * Math.floor(Math.abs(puxou) + .68), livres = [];
  if (!g.monta) { const n = andar.no; livres.push(n.rampa ? [n.x, n.y, n.z] : [n.x, n.y + 1, n.z]); }
  const cabe = dq => g.membros.every(m => { const s = mundo.ocupadas(m); for (const b of livres) s.add(K3(...b)); const c = celulasPeca(m, quarto(m.rot + dq)); return [...c.blocos, ...c.rampas.map(r => [r.x, r.y, r.z])].every(b => !s.has(K3(...b))); });
  const dq = (forcado !== null ? [].concat(forcado, 0) : [q0, q0 + 1, q0 - 1, q0 + 2, q0 - 2]).find(cabe) ?? 0; g.faltam = g.membros.length; g.mudou = dq !== 0;
  if (forcado !== null && !dq) { Som.nao(); tremer(p); }
  for (const m of g.membros) Object.assign(m, { alvo: g.ang0.get(m) + dq * QUARTO, soltando: true, vel: 0, rotNova: quarto(m.rot + dq) });
}
// as peças assentam; quando todas param, o mapa é refeito e, se abriu caminho novo, toca o acorde de encaixe
function assentar(p) {
  const g = p.giro; p.ang = p.alvo; p.rot = p.rotNova; p.soltando = false; p.girando = false; p.grupo.quaternion.setFromAxisAngle(p.ev, p.ang);
  if (--g.faltam > 0) return;
  mundo.montar();
  if (g.monta) {
    const q = g.monta, pos = g.rel.clone().applyAxisAngle(q.ev, q.ang - g.ang0.get(q)).add(q.centro), n = mundo.noPerto(pos);
    andar.montado = null; if (n) { andar.no = n; andar.pos.copy(n.centro); andar.lift = n.lift; } heroi.rumo = null;
  }
  andar.remapear(); andar.desenhar();
  if (g.mudou) girosNoNivel++;
  const depois = new Set(g.membros.flatMap(q => [...mundo.ligacoes(q)])); if ([...depois].some(l => !g.antes.has(l))) Som.encaixe(); else Som.passo(1);
  for (const q of g.membros) q.giro = null; R.shadowMap.needsUpdate = true;
}
function quadroPecas(dt) {
  for (const p of mundo.pecas) {
    if (p.treme > 0) { p.treme -= dt; p.grupo.quaternion.setFromAxisAngle(p.ev, p.ang + Math.sin(p.treme * 40) * .03 * p.treme); }
    if (p.soltando) { p.vel += ((p.alvo - p.ang) * 120 - p.vel * 17) * dt; p.ang += p.vel * dt; if (Math.abs(p.alvo - p.ang) < .002 && Math.abs(p.vel) < .02) { assentar(p); continue; } }
    if (!p.girando) continue;
    p.grupo.quaternion.setFromAxisAngle(p.ev, p.ang); R.shadowMap.needsUpdate = true;
    const g = p.giro;
    if (g && g.monta === p) { heroi.grupo.position.copy(g.rel).applyAxisAngle(p.ev, p.ang - g.ang0.get(p)).add(p.centro).add(mundo.grupo.position); if (p.eixo === 'y') heroi.rumo = g.rumo + p.ang - g.ang0.get(p); }
  }
}

/* ---------- o que dá para girar: brilho nas peças e mãozinha de dica ---------- */
let girosNoNivel = 0, tempoNivel = 0;
function quadroRealce(dt) {
  tempoNivel += dt; const G = giraveis(), esc = G[escolhida] || null, dicaAtiva = mundo !== casa && !girosNoNivel && tempoNivel > 1.5 && !trocando;
  for (const p of mundo.pecas) {
    const ativa = p.giro || (pegou && pegou.peca === p), dono = mundo.pecas.find(q => q.move && q.move.includes(p));
    const alvo = ativa || (dono && dono.giro) ? 1 : p === pairar || p === esc ? .7 : dicaAtiva && (!p.travada) ? .55 + .45 * Math.sin(T * 2.6) : p.travada ? 0 : .16;   // o que dá para girar nunca apaga de todo
    p.realce += (alvo - p.realce) * Math.min(1, dt * 6); p.mat.userData.uRealce.value = Math.max(0, p.realce);
  }
  // mãozinha: no nível 1 depois de 3 s, nos outros depois de 12 s sem nenhum giro
  const d = $('dica'), mostra = dicaAtiva && !dicaPedida && !pegou && !andar.andando() && tempoNivel > (nivelAtual === 0 ? 3 : 12) && G.length;
  d.classList.toggle('ver', !!mostra);
  if (mostra) { const q = G[0].centro.clone().add(new THREE.Vector3(0, .9, 0)).add(mundo.grupo.position).project(cam); d.style.transform = `translate(${(q.x + 1) / 2 * innerWidth}px, ${(1 - q.y) / 2 * innerHeight}px)`; }
}

/* ---------- botão de dica ---------- */
// procura (em largura) o menor número de giros até a próxima nota / o sino da chegada, a partir de como tudo está agora
function resolver() {
  const M = mundo, membros = membrosDe, motores = M.pecas.filter(p => !p.travada), ini = M.pecas.map(p => p.rot), angs = M.pecas.map(p => p.ang), originais = M.nos, mapas = M.mapas || (M.mapas = new Map([['' + ini, M.nos]]));
  const fixa = r => {
    M.pecas.forEach((p, k) => { p.rot = r[k]; });
    const ch = '' + r; if (mapas.has(ch)) { M.nos = mapas.get(ch); return; }
    M.pecas.forEach((p, k) => p.grupo.quaternion.setFromAxisAngle(p.ev, r[k] * QUARTO)); M.montar(); mapas.set(ch, M.nos);
  };
  const alcance = no => { const s = new Set([no]), f = [no]; while (f.length) { const a = f.shift(); for (const e of a.viz) if (!s.has(e.para)) { s.add(e.para); f.push(e.para); } } return s; };
  const notas = M.notas ? M.notas.map(n => n.id) : [], fila = [[ini, andar.no.id, M.vez || 0, null]], visto = new Set([ini + '|' + andar.no.id + '|' + (M.vez || 0)]);
  const por = e => { const ch = e[0] + '|' + e[1] + '|' + e[2]; if (!visto.has(ch)) { visto.add(ch); fila.push(e); } };
  let achou = null;
  // onde cada peça fica em cada posição, calculado uma vez só (sem isso a dica demora no celular)
  const cheias = new Set(M.fixos); for (const r of M.fixasRampas) cheias.add(K3(r.x, r.y, r.z));
  const casas = M.pecas.map(p => [0, 1, 2, 3].map(r => { const c = celulasPeca(p, r); return new Set([...c.blocos, ...c.rampas.map(x => [x.x, x.y, x.z])].map(b => K3(...b))); }));
  const cabe = (m, r, rots, livre) => { const k = M.pecas.indexOf(m); for (const c of casas[k][r]) if (cheias.has(c) || c === livre || casas.some((q, j) => j !== k && q[rots[j]].has(c))) return false; return true; };
  for (let i = 0; i < fila.length && i < 20000; i++) {
    let [rots, hid, idx, primeiro] = fila[i];
    fixa(rots); const h = M.no(hid); if (!h) continue; const R = alcance(h), ids = new Set([...R].map(x => x.id));
    const antes = idx; while (idx < notas.length && ids.has(notas[idx])) idx++;
    if (idx > antes && !primeiro) { achou = { andar: notas[antes] }; break; }
    if (idx === notas.length && ids.has(M.meta)) { achou = primeiro || { andar: M.meta }; break; }
    for (const mot of motores) { const mem = membros(mot); for (const x of R) { const monta = x.peca && mem.includes(x.peca) ? x.peca : null; if (monta && monta.eixo !== 'y') continue;
      for (const dq of [1, 3, 2]) { fixa(rots); const livre = monta ? '' : K3(x.x, x.rampa ? x.y : x.y + 1, x.z); if (!mem.every(m => cabe(m, (m.rot + dq) % 4, rots, livre))) continue;
        const nr = rots.slice(); for (const m of mem) { const k = M.pecas.indexOf(m); nr[k] = (rots[k] + dq) % 4; } let nid = x.id;
        if (monta) { const p2 = x.centro.clone().sub(monta.centro).applyAxisAngle(monta.ev, dq * QUARTO).add(monta.centro); fixa(nr); const m2 = M.noPerto(p2); if (!m2) continue; nid = m2.id; }
        por([nr, nid, idx, primeiro || { peca: M.pecas.indexOf(mot), dq, onde: x.id }]); } } }
  }
  M.pecas.forEach((p, k) => { p.rot = ini[k]; p.ang = angs[k]; p.grupo.quaternion.setFromAxisAngle(p.ev, p.ang); }); M.nos = originais; M.grupo.updateMatrixWorld(true);
  return achou;
}
let dicaPedida = null;
const noRastro = (x, y) => dicaPedida && dicaPedida.pontos && dicaPedida.pontos.some(([a, b]) => Math.hypot(a - x, b - y) < 40) ? dicaPedida.peca : null;
function esconderDica() { dicaPedida = null; $('marca').classList.remove('ver'); $('rastro').classList.remove('ver'); }
function pedirDica() {
  if (trocando || venceu || mundo === casa || andar.andando() || andar.montado || pegou || mundo.pecas.some(p => p.girando || p.soltando)) return;
  Som.botao(); paraFrente(); esconderDica();
  const r = resolver(); if (!r) { letreiro('volte ao início e tente de novo', 3200); return; }
  if (mundo.esc) mundo.esc.ghost = Math.max(mundo.esc.ghost, .75);
  if (r.andar || r.onde !== andar.no.id) { dicaPedida = { tipo: 'andar', no: r.andar || r.onde, t: 0 }; letreiro('toque no círculo', 3200); }
  else { dicaPedida = { tipo: 'girar', dq: r.dq, peca: mundo.pecas[r.peca], graus: r.dq === 1 ? 90 : r.dq === 3 ? -90 : 180, giros: girosNoNivel, t: 0 }; letreiro(mundo.pecas[r.peca].move ? 'toque na roda' : 'gire assim', 3200); }
}
// círculo onde tocar, ou o caminho que o dedo faz em volta da peça
function quadroDica(dt) {
  const d = dicaPedida; if (!d) return;
  d.t += dt;
  if (d.t > 12 || (d.tipo === 'andar' && andar.no.id === d.no && !andar.andando()) || (d.tipo === 'girar' && girosNoNivel !== d.giros)) return esconderDica();
  const m = $('marca'); let px;
  if (d.tipo === 'andar') { const n = mundo.no(d.no); if (!n) return esconderDica(); px = naTelaPx(n.centro.clone().addScalar(n.lift * andar.frente)); m.classList.remove('dedo'); }
  else if (d.peca.move) { d.peca.realce = Math.max(d.peca.realce, .9); px = naTelaPx(d.peca.centro.clone().add(RODA_TOPO)); m.classList.remove('dedo'); }
  else {
    const p = d.peca; p.realce = Math.max(p.realce, .9);
    // ponto de partida: longe do eixo, num bloco da peça (a roda usa a própria borda)
    const cel = celulasPeca(p, p.rot).blocos.map(([x, y, z]) => new THREE.Vector3(x, y + 1, z)); let ini = cel[0];
    for (const c of cel) if (!ini || c.distanceTo(p.centro) > ini.distanceTo(p.centro)) ini = c;
    const v = ini ? ini.clone().sub(p.centro) : new THREE.Vector3(.7, .2, 0);
    v.addScaledVector(p.ev, -v.dot(p.ev)); if (v.length() < .5) v.copy(BASE_GIRO[p.eixo]).multiplyScalar(.8);
    const c0 = naTelaPx(p.centro), c1 = naTelaPx(v.clone().add(p.centro)), tam = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]);
    if (tam < 44) v.multiplyScalar(44 / Math.max(8, tam));   // em fase larga no celular o arco ficaria minúsculo
    const ponto = k => naTelaPx(v.clone().applyAxisAngle(p.ev, d.graus * Math.PI / 180 * k).add(p.centro));
    const r = $('rastro'); r.classList.add('ver'); r.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
    d.pontos = Array.from({ length: 25 }, (_, i) => ponto(i / 24));
    r.firstElementChild.setAttribute('d', 'M' + d.pontos.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L'));
    px = ponto(suave(Math.min(1, (d.t % 2) / 1.5))); m.classList.add('dedo');
  }
  m.style.transform = `translate(${px[0]}px, ${px[1]}px)`; m.classList.add('ver');
}

/* ---------- tocar ---------- */
function ehPlanta(a) { const c = a.object.geometry.attributes.color, i = a.face.a; return c && c.getY(i) > c.getX(i) + .02; }
const RODA_TOPO = new THREE.Vector3(0, .15, 0);
function tocarRoda(r) { const d = dicaPedida; girarPorTecla(r, d && d.peca === r ? d.dq : 1); }
const naTelaPx = v => { const q = v.clone().add(mundo.grupo.position).project(cam); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; };
// casa alcançável mais perto do dedo (na tela), dentro de um raio em pixels
function casaPerto(x, y, max) {
  let m = null, md = max;
  for (const n of mundo.nos.values()) { const [sx, sy] = naTelaPx(n.centro.clone().addScalar(deFrente() ? n.lift : 0)), d = Math.hypot(sx - x, sy - y); if (d < md && mundo.caminho(andar.proximo(), n)) { md = d; m = n; } }
  return m;
}
// com o mapa girado vale a casa que se vê; se o caminho até lá precisa da ilusão, a vista volta para a frente sozinha
function irPara3D(n) {
  const c = mundo.caminho(andar.proximo(), n); if (c && c.some(e => e.k)) paraFrente();
  return andar.ir(n);
}
function tocar(x, y, dedo) {
  $('titulo').classList.add('some'); if (trocando) return;
  const folga = dedo ? 46 : 26, chao = !venceu && mundo !== casa;
  const a = alvoEm(x, y);
  if (!a) { const n = chao && casaPerto(x, y, folga); if (n) { onde(n.centro); irPara3D(n); } return; }
  const p = a.point, pan = (x / innerWidth - .5) * 1.2, tipo = a.object.userData.tipo;
  if (tipo === 'personagem') { heroi.pular(); return depois(Som.personagem); }
  // tocar no sino da chegada (ou no arco dele) leva até lá
  if (chao && tipo && /^sino(Meta|Grande)$/.test(tipo)) { const m = mundo.no(mundo.meta); if (m && m !== andar.no && mundo.caminho(andar.proximo(), m)) { onde(m.centro); irPara3D(m); return; } }
  // a roda não tem chão: um toque nela já gira (um quarto de volta; com a dica na tela, o tanto certo)
  const rodaTocada = a.object.userData.peca; if (chao && rodaTocada && rodaTocada.move && !rodaTocada.travada) return tocarRoda(rodaTocada);
  if (tipo === 'sinoNota') { const b = a.object; mundo.sinos[b.userData.sino].userData.vel += 3; return depois(() => Som.nota(mundo.graus[b.userData.nota], pan)); }
  if (tipo && tipo.startsWith('sino')) { mundo.sinos[a.object.userData.sino].userData.vel += tipo === 'sinoGrande' ? 1.1 : 3; return depois(() => tipo === 'sinoGrande' ? Som.sinoGrande() : Som.sininho(a.object.userData.sino, pan)); }
  if (tipo === 'agua') { onde(p); return depois(() => Som.agua(pan)); }
  let n = !venceu && (deFrente() ? mundo.escolher(raio, a) : mundo.noPerto3D(p));
  if (chao && rodaTocada && !rodaTocada.travada && !rodaTocada.move && (!n || !mundo.caminho(andar.proximo(), n))) return girarPorToque(rodaTocada);
  if (chao && (!n || !mundo.caminho(andar.proximo(), n))) n = casaPerto(x, y, folga) || n;
  if (chao && (!n || !mundo.caminho(andar.proximo(), n))) { const r = giraveis().find(q => q.move && Math.hypot(...naTelaPx(q.centro.clone().add(RODA_TOPO)).map((v, i) => v - [x, y][i])) < folga); if (r) return tocarRoda(r); }
  if (n) { onde(n.centro); if (n === andar.no && !andar.andando()) return depois(() => Som.passo(3, pan)); if (!irPara3D(n)) return depois(Som.nao); return; }
  onde(p); depois(() => ehPlanta(a) ? Som.folha(pan) : Som.pedra(Math.max(-1, Math.min(13, Math.round(p.y * .8 + 1))), pan));
}
const onde = p => U.uOndas.value[onda = (onda + 1) % 4].set(p.x, p.y, p.z, 0);
const depois = f => Som.estado === 'running' ? f() : setTimeout(f, 180);   // no primeiro toque o som ainda está ligando
// a nota de cada degrau é fixa: sobe com a altura e varia um pouco com a posição (assim o caminho vira uma melodia que se repete)
const notaDoDegrau = n => Math.round(n.h * .7) + ((n.x * 2 + n.z * 3) % 3 + 3) % 3;
andar.aoPasso = n => { const s = n.centro.clone().project(cam); if (mundo.esc && mundo.esc.ids.has(n.id)) mundo.esc.ghost = Math.max(mundo.esc.ghost, .9);
  if (mundo.notas && mundo.notas[mundo.vez] && mundo.notas[mundo.vez].id === n.id) return pisouNota(n); Som.degrau(notaDoDegrau(n), s.x * .6); };
// fases de melodia: os sinos-nota têm de ser pisados em ordem; sem a melodia completa, o sino-meta ainda não vale
const melodiaCompleta = () => !mundo.notas || mundo.vez >= mundo.notas.length;
function marcarNotas() { const el = $('notas'); el.hidden = !mundo.notas; if (mundo.notas) el.innerHTML = mundo.notas.map((_, i) => '<i' + (i < mundo.vez ? ' class="on"' : '') + '></i>').join(''); }
function pisouNota(n) {
  const M = mundo, alvo = M.notas && M.notas[M.vez]; if (!alvo || n.id !== alvo.id) return;
  Som.nota(M.graus[M.vez], 0); alvo.sino.userData.vel += 3; onde(n.centro); M.vez++; marcarNotas();
  if (M.vez >= M.notas.length) { setTimeout(() => { Som.melodia(M.graus); for (const x of M.notas) x.sino.userData.vel += 2; letreiro('a melodia está completa', 2800); }, 450); }
}
andar.aoChegar = n => { if (mundo.meta && n.id === mundo.meta && !venceu) { if (melodiaCompleta()) vitoria(); else { letreiro('falta tocar a melodia', 2400); Som.nao(); } } };

/* ---------- níveis, progresso e viagem entre eles ---------- */
const ROMANO = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII'];
const DICAS = ['gire o que é vermelho e leve o sininho até a luz', 'a ponte só vira sem o sininho em cima', 'a roda dourada gira a ponte de longe', 'suba na escada e gire com ele em cima', 'a roda gira a viga lá no alto', 'a ponte pode levar o sininho', 'uma roda, duas pontes', 'uma ponte de cada vez', 'a ponte cai para os dois lados', 'roda, pontes e a luz no fim'];
let viagem = null, vistaAgora = casa.vista, relNivel = 0;
// ficha: se a pessoa sair durante a comemoração, os temporizadores dela não fazem mais nada
let fichaVitoria = 0; const seAinda = (n, f) => () => { if (n === fichaVitoria) f(); };
function vitoria() {
  venceu = true; paraFrente(); esconderDica(); const ficha = ++fichaVitoria; const i = nivelAtual, ultimo = i === NIVEIS.length - 1;
  salvo.feitos = Math.max(salvo.feitos, i + 1); guardar(); pontos();
  for (const s of mundo.sinos) s.userData.vel += ultimo ? 1.6 : 2.4; onde(andar.no.centro); setTimeout(() => onde(andar.no.centro.clone().add(new THREE.Vector3(0, 1.4, 0))), 450);
  heroi.pular(); setTimeout(() => heroi.pular(), 900); const lugar = andar.no.centro.clone().add(new THREE.Vector3(.3, 1.4, .3)); brilhos.userData.soltar(lugar, 40); setTimeout(() => brilhos.userData.soltar(lugar, 40), 700);
  if (ultimo) { Som.sinoGrande(); setTimeout(seAinda(ficha, Som.chegada), 700); setTimeout(seAinda(ficha, () => { Som.sinoGrande(); for (const s of mundo.sinos) s.userData.vel += 1.2; }), 3200); setTimeout(seAinda(ficha, () => letreiro('o sino voltou a cantar', 5200)), 1200); setTimeout(seAinda(ficha, () => irPara(-1)), 8800); }
  else { Som.chegada(); setTimeout(seAinda(ficha, () => irPara(i + 1)), 4800); }
}
function letreiro(txt, ms = 2800) { const n = $('nomeNivel'); n.textContent = txt; n.classList.add('ver'); clearTimeout(relNivel); relNivel = setTimeout(() => n.classList.remove('ver'), ms); }
// viagem: o nível atual desce para dentro da névoa e o próximo sobe dela
function irPara(i) {
  if (trocando) return; trocando = true; fichaVitoria++; pegou = null; venceu = false; Som.viagem(); paraFrente(); esconderDica(); $('bDica').hidden = true;
  const novo = i < 0 ? casa : NIVEIS[i].montar(); novo.grupo.position.y = -18;
  viagem = { fase: 0, t: 0, i, velho: mundo, novo, de: vistaAgora };
  $('bJogar').classList.add('some'); $('pontos').classList.add('some'); $('bCasa').hidden = true; $('titulo').classList.add('some');
}
const suave = k => k * k * (3 - 2 * k);
function quadroViagem(dt) {
  const v = viagem; if (!v) return; v.t += dt; R.shadowMap.needsUpdate = true;
  const D1 = 1.5, D2 = 1.9, total = Math.min(1, (v.fase ? D1 + v.t : v.t) / (D1 + D2)), e = suave(total);
  vistaAgora = { centro: v.de.centro.clone().lerp(v.novo.vista.centro, e), alt: v.de.alt + (v.novo.vista.alt - v.de.alt) * e, larg: v.de.larg + (v.novo.vista.larg - v.de.larg) * e };
  if (v.fase === 0) {
    const k = Math.min(1, v.t / D1); v.velho.grupo.position.y = -18 * k * k; if (k > .35) heroi.grupo.visible = false;
    if (k >= 1) {
      cena.remove(v.velho.grupo); v.velho.grupo.position.y = 0; if (v.velho !== casa) v.velho.grupo.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      mundo = v.novo; nivelAtual = v.i; definirClima(v.i < 0 ? null : NIVEIS[v.i].clima || null); cena.add(mundo.grupo); andar.colocar(mundo, mundo.no(mundo.inicio)); marcarNotas(); heroi.rumo = null; v.fase = 1; v.t = 0;
    }
  } else {
    const k = Math.min(1, v.t / D2); mundo.grupo.position.y = -18 * Math.pow(1 - k, 3); if (k > .7 && !heroi.grupo.visible) { heroi.grupo.visible = true; heroi.pular(); }
    if (k >= 1) {
      mundo.grupo.position.y = 0; viagem = null; trocando = false; vistaAgora = mundo.vista; andar.desenhar(); girosNoNivel = 0; tempoNivel = 0; escolhida = -1;
      const casaAgora = mundo === casa; $('bJogar').classList.toggle('some', !casaAgora); $('pontos').classList.toggle('some', !casaAgora); $('bCasa').hidden = casaAgora; $('bDica').hidden = casaAgora;
      if (!casaAgora) letreiro(ROMANO[nivelAtual] + '  ·  ' + NIVEIS[nivelAtual].nome + (clima ? '\n' + clima.nome : '') + '\n' + (NIVEIS[nivelAtual].dica || (mundo.notas ? 'pise nas notas em ordem, depois vá até a luz' : DICAS[nivelAtual] || 'leve o sininho até a luz')), 6000);
    }
  }
}
// bolinhas da tela inicial: uma por nível; as já liberadas podem ser escolhidas
function pontos() {
  const el = $('pontos'); el.innerHTML = '';
  NIVEIS.forEach((n, i) => { const b = document.createElement('button'); b.className = i < salvo.feitos ? 'feito' : i === Math.min(salvo.feitos, NIVEIS.length - 1) ? 'proximo' : ''; b.disabled = i > salvo.feitos; b.setAttribute('aria-label', 'Nível ' + (i + 1) + ': ' + n.nome); b.title = ROMANO[i] + ' · ' + n.nome; b.onclick = () => { Som.botao(); irPara(i); }; el.append(b); });
}
salvo.feitos = Math.max(0, Math.min(NIVEIS.length, salvo.feitos | 0)); pontos();
$('bJogar').onclick = () => irPara(salvo.feitos >= NIVEIS.length ? 0 : salvo.feitos); $('bCasa').onclick = () => irPara(-1);

/* ---------- botões ---------- */
let relNome = 0;
function pintarUI() {
  document.documentElement.style.setProperty('--tinta', ambiente.tinta); document.querySelector('meta[name=theme-color]').content = ambiente.nevoa; document.body.style.background = $('veu').style.background = ambiente.nevoa; $('bHora').hidden = !!clima;
}
/* clima do nível: null (dia, na hora escolhida), 'chuva' (noite chuvosa) ou 'tempestade' (com raios e trovões). Muda céu, cores, chuva, música e o traje do sino. */
function definirClima(nome) {
  clima = nome ? CLIMAS[nome] : null; ambiente = clima || hora; Som.mudarHora(ambiente.id); Som.chuva(clima ? clima.chuva : 0);
  heroi.traje(nome === 'chuva' ? 'guarda' : nome === 'tempestade' ? 'capuz' : ''); proxRaio = clima ? (clima.raios ? 4 + Math.random() * 5 : 14 + Math.random() * 14) : 99; pintarUI();
}
// raio: dois clarões seguidos; o trovão chega depois (quanto mais longe, mais tarde e mais grave) e faz os sinos tremerem
const CLARAO = [[0, 0], [.04, 1], [.1, .22], [.17, .85], [.3, .12], [.45, .3], [.62, 0]];
function dispararRaio(forte) {
  const perto = forte ? .35 + Math.random() * .6 : .08 + Math.random() * .2;
  U.uRaioX.value = .12 + Math.random() * .76; U.uRaioSem.value = Math.random(); if (!trocando && !venceu && Math.random() < .5 && !vulto.ativo) aparecer(1.1);
  clarao = { t: 0, f: forte ? .7 + perto * .3 : .35, bolt: forte };
  setTimeout(() => { Som.trovao(perto); const m = mundo; for (const s of m.sinos) s.userData.vel += .5 + perto * 1.2; if (perto > .75 && !trocando) heroi.pular(); }, 180 + (1 - perto) * 2400);
}
function quadroClima(dt) {
  chuvaVal += ((clima ? clima.chuva : 0) - chuvaVal) * (1 - Math.exp(-dt * .8)); U.uChuva.value = chuvaVal;
  if (clima && !trocando && (proxRaio -= dt) < 0) { dispararRaio(clima.raios); proxRaio = clima.raios ? 8 + Math.random() * 12 : 26 + Math.random() * 22; }
  if (clarao) { clarao.t += dt; let v = 0; for (let i = 1; i < CLARAO.length; i++) if (clarao.t <= CLARAO[i][0]) { const [a, b] = CLARAO[i - 1], [c, d] = CLARAO[i]; v = b + (d - b) * (clarao.t - a) / (c - a); break; } U.uRaio.value = v * clarao.f * (clarao.bolt ? 1 : .7); if (clarao.t > CLARAO.at(-1)[0]) { clarao = null; U.uRaio.value = 0; } }
}
function mudarHora(i, quieto) {
  salvo.hora = i; hora = HORAS[i]; if (!clima) { ambiente = hora; Som.mudarHora(hora.id); } guardar(); pintarUI();
  if (quieto) return; Som.botao(); $('titulo').classList.add('some');
  const n = $('nomeHora'); n.textContent = hora.nome; n.classList.add('ver'); clearTimeout(relNome); relNome = setTimeout(() => n.classList.remove('ver'), 2200);
}
const VOL = [0, .5, 1]; let nivel = VOL.includes(salvo.volume) ? VOL.indexOf(salvo.volume) : 2;
function mudarVolume(n) { nivel = n; salvo.volume = VOL[n]; $('bSom').dataset.v = n; $('bSom').setAttribute('aria-label', ['Som desligado', 'Som baixo', 'Som normal'][n]); Som.ajustar(VOL[n]); guardar(); }
$('bFrente').onclick = () => { Som.botao(); paraFrente(); }; $('bDica').onclick = () => pedirDica();
$('bHora').onclick = () => mudarHora((salvo.hora + 1) % HORAS.length); $('bSom').onclick = () => { mudarVolume((nivel + 2) % 3); Som.botao(); };
mudarHora(salvo.hora, true); mudarVolume(nivel);
// teclado: setas (ou WASD) andam uma casa na direção da tela; Q/E giram; Tab escolhe a peça; Espaço pula; Enter joga
const SETAS = { ArrowUp: [0, -1], w: [0, -1], ArrowRight: [1, 0], d: [1, 0], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0] };
addEventListener('keydown', e => {
  if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (SETAS[k]) { e.preventDefault(); paraFrente(); if (trocando || venceu || andar.andando() || andar.montado) return; const [dx, dz] = SETAS[k], n = andar.no;
    const ed = n.viz.find(v => Math.round((v.P.x - n.x) * 2) === dx && Math.round((v.P.z - n.z) * 2) === dz); if (ed) { $('titulo').classList.add('some'); andar.ir(ed.para); } else Som.nao(); return; }
  if (e.repeat) return;
  if (k === 'Tab' && mundo !== casa) { e.preventDefault(); const G = giraveis(); if (G.length) { escolhida = (escolhida + 1) % G.length; Som.botao(); } return; }
  if ((k === 'q' || k === ',' || k === 'e' || k === '.') && mundo !== casa) { const G = giraveis(); if (escolhida < 0) escolhida = 0; girarPorTecla(G[escolhida], k === 'q' || k === ',' ? 1 : 3); return; }
  if (k === ' ') { e.preventDefault(); heroi.pular(); Som.personagem(); return; }
  if (k === 'Enter' && mundo === casa && !trocando) { $('bJogar').click(); return; }
  if (k === 'h' && !clima) $('bHora').click(); if (k === 'm') $('bSom').click(); if (k === 'Escape' && mundo !== casa) irPara(-1);
});
addEventListener('resize', medir); addEventListener('orientationchange', () => setTimeout(medir, 200));

/* ---------- sombras: luz do sininho, luz da chegada e o vulto ---------- */
const altoLuz = new THREE.Vector3(0, .7, 0), alvoLuz = new THREE.Vector3();
function quadroSombra(dt) {
  U.uLamp.value.copy(heroi.grupo.position).add(altoLuz); if (!heroi.grupo.visible) U.uLamp.value.y -= 60; cam.getWorldDirection(U.uOlho.value).negate();
  const nota = mundo.notas && mundo.notas[mundo.vez], n = mundo !== casa && mundo.meta && mundo.no(nota ? nota.id : mundo.meta), a = U.uAlvo.value; if (n) { alvoLuz.copy(n.centro).add(mundo.grupo.position); a.set(alvoLuz.x, alvoLuz.y, alvoLuz.z, a.w + ((venceu ? 1.7 : .8 + .2 * Math.sin(T * 2)) - a.w) * Math.min(1, dt * 3)); } else a.w *= 1 - Math.min(1, dt * 4);
  // o vulto só assusta: escolhe uma casa longe do sininho, fica parado olhando e some se ele chega perto
  vulto.quadro(dt); if (trocando || venceu) { vulto.sumir(); return; }
  if (vulto.ativo && vulto.grupo.position.distanceTo(heroi.grupo.position) < 2.6) vulto.sumir();
  if ((proxVulto -= dt) < 0 && !vulto.ativo) { proxVulto = 22 + Math.random() * 26; aparecer(3.5); }
}
function aparecer(seg) { const ph = naTelaPx(andar.no.centro), L = [...mundo.nos.values()].filter(n => !n.rampa && !n.peca && n.id !== mundo.meta && n.h > -1 && Math.hypot(...naTelaPx(n.centro).map((v, i) => v - ph[i])) > Math.min(innerWidth, innerHeight) * .28); if (!L.length) return; const n = L[Math.random() * L.length | 0]; vulto.surgir(n.centro.clone().addScalar(n.lift).add(mundo.grupo.position), seg); Som.assombro(); }

/* ---------- quadro a quadro ---------- */
let t0 = 0, T = 0, primeiro = 3;
function passo(dt) {
  T += dt; U.uTempo.value = T; aplicarHora(ambiente, 1 - Math.exp(-dt * 1.7)); quadroClima(dt);
  for (const o of U.uOndas.value) o.w += dt;
  // mola: a câmera volta sozinha ao ângulo exato
  const mola = dedos.size ? 60 : 26, atrito = dedos.size ? 14 : 9.4;
  Cam.vaz += ((Cam.alvoAz - Cam.az) * mola - Cam.vaz * atrito) * dt; Cam.vel += ((Cam.alvoEl - Cam.el) * mola - Cam.vel * atrito) * dt; Cam.az += Cam.vaz * dt; Cam.el += Cam.vel * dt;
  if (!Cam.alvoAz && !Cam.alvoEl && Math.abs(Cam.az) + Math.abs(Cam.el) + Math.abs(Cam.vaz) + Math.abs(Cam.vel) < .0008) Cam.az = Cam.el = Cam.vaz = Cam.vel = 0;
  Cam.intro = Math.min(1, Cam.intro + dt / 3.2); const s = 1 - Math.pow(1 - Cam.intro, 3); Cam.zoom += (Cam.alvoZoom * (.9 + .1 * s) - Cam.zoom) * Math.min(1, dt * 7);
  quadroSombra(dt);
  if (mundo.esc) { const e = mundo.esc, f = Math.min(1, U.uRaio.value * 2.4); if (f > .5) e.ghost = Math.max(e.ghost, .32); e.mat.userData.uLonge.value = 1 - (e.ghost + (1 - e.ghost) * f); }   // pedras do relâmpago: quase invisíveis, o raio as acende
  if (mundo.notas) mundo.notas.forEach((n, i) => { n.anel.visible = i >= mundo.vez; n.anel.scale.setScalar(i === mundo.vez ? 1 + .14 * Math.sin(T * 4) : .8); });
  for (const b of mundo.sinos) { const u = b.userData, g = 9 / u.len; u.vel += (-g * u.ang - .35 * u.vel + Math.sin(T * .9 + u.fase) * .05) * dt; u.ang += u.vel * dt; b.rotation.set(u.ang * .4, 0, u.ang); }
  for (const m of longe.children) { const [y, k] = m.userData.deriva; m.position.y = y + Math.sin(T * .22 + k * 1.7) * .12; const alt = m.position.clone().applyQuaternion(fundo.quaternion).add(fundo.position).y; m.material.userData.uNev.value.set(alt - 7 * m.scale.x, alt + .5); }
  for (const m of fundo.children) if (m.userData.vento) { const v = m.userData.vento; v.x += v.v * dt; if (v.x > 42) v.x = -42; m.position.copy(naTela(v.x, v.y, v.fundo)); }
  { const u = poeira.material.uniforms, va = vistaAgora, asp = innerWidth / innerHeight, h = Math.max(va.alt, va.larg / asp) / Cam.zoom; u.uCentro.value.copy(va.centro); u.uTam.value.set(h * asp * 2.3, h * 2.3, 34); u.uPx.value = brilhos.material.uniforms.uPx.value = R.getPixelRatio() * Math.min(1.6, Math.max(.8, innerHeight / 700)); }
  brilhos.userData.quadro(dt); quadroRealce(dt); quadroDica(dt);
  // girado, o sino aparece onde está de verdade (o "puxar para a frente" só faz sentido de frente)
  andar.frente = Math.max(0, 1 - Math.abs(Cam.az) / .16); if (!andar.montado && !viagem) andar.desenhar();
  $('bFrente').hidden = Math.abs(volta(Cam.alvoAz)) < .02;
  for (const m of fundo.children) if (m.userData.base) m.position.copy(m.userData.base).addScaledVector(EIXO.dir, Math.sin(T * .035 + m.userData.s) * 1.6);
  quadroViagem(dt); andar.quadro(dt); quadroPecas(dt); heroi.quadro(T, dt); mirar();
}
function quadro(t) {
  requestAnimationFrame(quadro); const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; passo(dt);
  if (primeiro > 0) { R.shadowMap.needsUpdate = true; if (!--primeiro) tela.classList.add('pronta'); }
  R.render(cena, cam);
}
Cam.zoom = .9; medir(); mirar(); requestAnimationFrame(quadro);
tela.addEventListener('webglcontextlost', e => e.preventDefault()); tela.addEventListener('webglcontextrestored', () => { primeiro = 3; });
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__hushbell = { aparecer, vulto, resolver, pedirDica, paraFrente, get dica() { return dicaPedida; }, THREE, R, cena, cam, Cam, Som, U, monumento, heroi, andar, passo, mudarHora, alvoEm, HORAS, CLIMAS, definirClima, dispararRaio, get clima() { return clima; }, irPara, celulasPeca, NIVEIS, get viagem() { return viagem; }, get nivel() { return nivelAtual; }, get girosNoNivel() { return girosNoNivel; }, poeira, get mundo() { return mundo; }, get venceu() { return venceu; }, casa };
