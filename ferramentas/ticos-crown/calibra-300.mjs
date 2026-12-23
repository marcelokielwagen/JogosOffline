// Robôs rápidos dentro da página (sem desenhar): jogam qualquer faixa dos 300 desafios.
//   node calibra-300.mjs medir 65 300       mede e grava calibra.json (jogadas das joias/resgate, força dos chefes)
//   node calibra-300.mjs conferir 1 300     joga cada um com os valores do jogo e diz se dá para vencer
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { abrir, dorme } from '../nascente/nav.mjs';
const [modo = 'conferir', a = 1, b = 300, filtro = '', nav = 4] = process.argv.slice(2), medir = modo === 'medir', contar = modo === 'contar'; // contar: só mostra quantas jogadas o robô usa, sem gravar
const ROBO = `window.__semFoto = true; window.__robo = async (n, medir, rod) => {
  const t = __tico, T = t.T, nv = t.NIVEIS[n - 1], MA = t.MODOS[Object.keys(t.MODOS).find(k => t.MODOS[k].nivel === nv.modo)], m = MA && MA.mod, resp = v => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  t.VEL.v = 0; t.Jogo.vencer = t.Jogo.perder = async () => {}; T.ativo = false; for (let k = 0; k < 300; k++) { t.Anim.tick(.5); await null; await null; await null; if (k % 20 === 0) await resp(); } t.S.vidas = 5; /* escoa o que sobrou do nível anterior */ t.S.nivel = 300; t.Anim.l.length = 0; let fim = null; t.Jogo.vencer = async () => { T.ativo = false; fim = true; }; t.Jogo.perder = async () => { T.ativo = false; fim = false; };
  const vezes = medir && nv.modo === 'portoes' ? 5 : 1, danos = []; if (medir && nv.chefe) nv.chefe.hp = 99999;
  for (let vz = 0; vz < vezes; vz++) {
  fim = null; t.Anim.l.length = 0; t.abrirNivel(n); document.querySelectorAll('.tela').forEach(e => e.hidden = true); if (m && nv.modo !== 'pino' && nv.modo !== 'saida') m.enquadrar();
  T.ocupado = false; T.ativo = true; const dt = 1 / 30, anda = d => { t.Anim.tick(d); if (m) m.update(d); };
  if (nv.modo === 'portoes') {
    const B = () => m.estado();
    const ini = T.metas[0].falta; m.toque('down', { clientX: innerWidth / 2, clientY: innerHeight * .8 }); let k = 0;
    while (fim === null && k < 5400) { if (k % 4 === 0) { const e = B(), zs = e.zs.slice().sort((x, y) => x - y), fz = zs[0] ?? 1, zm = zs.length ? zs[zs.length >> 1] : 1; let x = 0; const bl = e.lam.filter(l => l.z < fz + .5 && l.z > fz - 8).sort((p, q) => q.z - p.z)[0];
        const g = e.portoes.filter(p => !p.aberto && !(p.tipo === '+' && p.usado) && p.z < zm - .5); if (bl) x = bl.x < 0 ? 2.6 : -2.6; else if (g.length) { const par = g.filter(p => p.z === g[0].z), val = p => p.tipo === 'x' ? p.v * 3 : p.tipo === '+' ? p.v : -p.hp * 2, q = par.sort((p, r) => val(r) - val(p))[0]; x = (q.x0 + q.x1) / 2; if (val(q) < 0 && par.length === 1) x = x > 0 ? -2.6 : 2.6; } m.mirar(x); }
      anda(dt); if (++k % 30 === 0) await resp(); }
    const f = Math.max(0, m.estado().chefe.hp); danos.push(Math.round(ini - f)); if (vz < vezes - 1) continue; return { n, modo: 'portoes', danos: medir ? danos : undefined, ok: fim, dano: Math.round(ini - f), sobra: T.jogadas + Math.floor(m.estado().vivos * .25), ini: T.jogadasIni, s: k / 30 };
  }
  if (nv.modo === 'buraco') {
    let k = 0, pw = 0; const E = () => m.estado(), hp = E().boss.hp0; while (T.ativo && k < 4200) { if (k % 4 === 0) { const e = E(), h = e.hole; pw = Math.max(pw, e.poder); if (e.fase !== 'cava') break; let best = null, bs = -1; for (const i of e.itens) { if (i.t === 'bomba' || i.r > h.r * .85) continue; const v = i.t === 'relogio' ? 4 : i.val, s = v / (Math.hypot(i.x - h.x, i.z - h.z) + 1.5); if (s > bs) { bs = s; best = i; } } if (best) m.mirar(best.x, best.z); } anda(dt); if (++k % 30 === 0) await resp(); }
    const e = E(); pw = Math.max(pw, e.poder); danos.push(pw); if (vz < vezes - 1) continue; return { n, modo: 'buraco', danos: medir ? danos : undefined, ok: pw >= hp, dano: pw, soma: e.soma, sobra: Math.ceil(e.tleft), ini: T.jogadasIni, hp };
  }
  if (nv.modo === 'torre') {
    let k = 0; while (fim === null && k < 9000) { const e = m.estado(); if (e.fim || e.kc >= e.L) { m.pressionar(true); } else { const N = e.N, Sg = e.S, TB = -Math.PI / 2, at = ((TB - e.psi) / Sg % N + N) % N; let best = 0, bd = 1e9; for (let j = 0; j < N; j++) { const q = e.segs[j]; if (q === 2 && !e.fogo) continue; const D = Math.min(Math.abs(j + .5 - at), N - Math.abs(j + .5 - at)), s = D + (q === 0 ? 0 : 1.5); if (s < bd) { bd = s; best = j; } } const al = TB - (best + .5) * Sg, dl = ((al - e.psi) % 6.28319 + 9.42478) % 6.28319 - 3.14159; m.girar(Math.max(-.3, Math.min(.3, dl))); m.pressionar(e.sob === 1 || e.fogo && e.sob !== 9 && Math.abs(dl) < .2); } anda(dt); if (++k % 30 === 0) await resp(); }
    return { n, modo: 'torre', ok: fim, sobra: T.jogadas, ini: T.jogadasIni, s: k / 30 };
  }
  if (nv.modo === 'pino') {
    const P = t.PinoNucleo, e = P.criar(nv.mapa, nv.meta), sol = P.solucao(e, nv.otimo); if (!sol) return { n, modo: 'pino', ok: false, ordem: null };
    for (const id of sol) { const pr = m.puxar(id); for (let k = 0; k < 900 && fim === null; k++) { anda(dt); if (k % 10 === 0) await resp(); if (k > 60 && !T.ocupado && !m.estado?.().mexendo && k > 240) break; } if (fim !== null) break; }
    return { n, modo: 'pino', ok: fim, ordem: sol.join(), sobra: T.jogadas };
  }
  if (nv.modo === 'saida') {
    const Q = t.NucleoSaida, ini = T.jogadas; let tq = 0; const vs = nv.veic.map(([t, x, y, l, e, d, z]) => ({ t, x, y, l, h: e === 'h', d, dorme: !!z })), e = Q.criar(nv.n, vs, nv.m || nv.n); while (fim === null && tq < 60) { const i = Q.proximo(e, 0); if (i === null || i === undefined) break; let r = false; m.tocar(i).then(() => { r = true; }); for (let k = 0; k < 300 && !r && fim === null; k++) { anda(dt); if (k % 3 === 0) await resp(); } tq++; if (e.v[i].dorme) e.v[i].dorme = false; else Q.sair(e, i); }
    return { n, modo: 'saida', ok: fim, usou: tq, otimo: nv.otimo, ini };
  }
  }
  // joias e resgate
  const us = [], f = []; let nf = 0, nj = 0; for (let v = 0; v < rod; v++) { if (v) { fim = null; t.abrirNivel(n); document.querySelectorAll('.tela').forEach(e => e.hidden = true); T.ocupado = false; T.ativo = true; } if (medir) T.jogadas = T.jogadasIni = 90; let j = 0;
    while (fim === null && j < 95) { const fu = T.furia >= 1, q = fu ? {} : t.melhorJogada(); if (!q) { f.push('sem jogada'); break; } let r = false; const ja = T.jogadas, oa = [T.ocupado, T.ativo, T.furia.toFixed(2)].join(); (fu ? t.usarFuria() : q.esp ? t.tocarEspecial(q.esp) : t.tentarTroca(q.a, q.b)).then(() => { r = true; }); for (let k = 0; k < 4000 && !r && fim === null; k++) { t.Anim.tick(.3); t.bandoTab.tick(.3); await null; await null; if (k % 6 === 0) await resp(); } if (!r && fim === null) { f.push('travou'); break; } if (fim === null && !fu && T.jogadas === ja) { f.push('jogada sem efeito ' + j + ' [' + oa + '] ' + JSON.stringify(q.esp ? { esp: q.esp.r + ',' + q.esp.c } : { a: [q.a.r, q.a.c, q.a.gema?.tipo, q.a.gema?.cor], b: [q.b.r, q.b.c, q.b.gema?.tipo, q.b.gema?.cor] }) + ' ' + [T.ocupado, T.ativo, T.jogadas].join()); break; } if (fu) nf++; else { j++; nj++; } } us.push(fim ? j : 999); }
  return { n, modo: nv.modo || (nv.resgate ? 'resgate' : 'joias'), ok: us.filter(x => x < 999).length, rod, us, ini: nv.jogadas, f, porFuria: +(nj / Math.max(1, nf)).toFixed(1) };
}`;
function anotar(n, q) { // guarda cada medida na hora: dá para parar e continuar
  const w = (n - 1) / 20 | 0, d = Math.min(1, .16 + w / 14 * .5 + (n - 1) % 20 / 19 * .3);
  const t = CAL[n]?.t || 0, outro = () => { CAL[n] = { t: t + 1 }; }; // outro(): nível ruim, sorteia de novo (mais fácil)
  if (q.us) { const l = [...q.us].sort((x, y) => x - y), med = l.reduce((x, y) => x + y, 0) / l.length; const p90 = l[Math.ceil(l.length * .9) - 1], v = Math.max(15, Math.ceil(Math.max(med * (1.55 - d * .25), p90 * 1.05) + 2)); if (n > 64 && v > 46) outro(); else CAL[n] = { t, v, us: q.us }; }
  else if (q.danos) { const mn = Math.min(...q.danos), mx = Math.max(...q.danos); if (n > 64 && q.modo === 'portoes' && (mn < q.ini * 1.6 || mx > 9000 || mx > mn * 5)) outro(); else CAL[n] = { t, v: Math.max(15, Math.round(mn * (q.modo === 'portoes' ? .42 + d * .25 : .5 + d * .2))), danos: q.danos, soma: q.soma }; } else return;
  writeFileSync(arq, '{\n' + Object.entries(CAL).map(([k, v]) => `"${k}":${JSON.stringify(v)}`).join(',\n') + '\n}\n');
}
const navs = [], fila = []; for (let n = +a; n <= +b; n++) fila.push(n); const res = {}, erros = new Set(), t0 = Date.now(); const arq = new URL('./calibra.json', import.meta.url), CAL = existsSync(arq) ? JSON.parse(readFileSync(arq)) : {};
await Promise.all(Array.from({ length: +nav }, async (_, i) => {
  await dorme(i * 700); const p = await abrir({ w: 390, h: 844, movel: true, dpr: 1, url: '/jogos/ticos-crown/index.html#manifest' }), av = p.av; for (let k = 0; k < 300 && !await av('!!window.__pronto').catch(() => 0); k++) await dorme(200); await dorme(300); if (await av('window.__dono ? 1 : (window.__dono = 1, 0)')) { console.log('Duas janelas caíram na mesma página (porta sorteada igual): rode de novo.'); process.exit(1); } await av(ROBO + ';1');
  navs.push(p); while (fila.length && Date.now() - t0 < (+process.env.LIM || 60000)) { const n = fila.shift(), k = await av(`(nv=>nv.modo||(nv.resgate?'resgate':'joias'))(__tico.NIVEIS[${n}-1])`); if (filtro && !filtro.split(',').includes(k)) continue; if (medir && (CAL[n]?.v || [1, 2, 3, 4, 5, 6, 8, 10, 16].includes(n))) continue; /* os primeiros foram acertados à mão */ if (medir && !/joias|resgate|portoes|buraco/.test(k)) continue;
    try { const t1 = Date.now(); res[n] = await Promise.race([av(`__robo(${n},${medir || contar},${contar || medir ? 10 : 5})`), dorme(55000).then(() => ({ n, modo: k, ok: false, f: ["tempo"] }))]); for (let z = 0; !medir && !contar && k === 'portoes' && res[n].ok === false && z < 2; z++) res[n] = { ...await av(`__robo(${n},false,1)`), tentativa: z + 2 }; if (medir) anotar(n, res[n]); if (process.env.TUDO || contar) console.log(Date.now() - t1 + "ms", JSON.stringify(res[n])); } catch (e) { res[n] = { n, modo: k, ok: false, erro: String(e).slice(0, 300) }; } }
  p.erros.forEach(e => erros.add(e.slice(0, 400)));
}));
for (const n in res) { const q = res[n]; if (!medir && !(q.ok === true || q.ok >= 3) || q.f?.length || q.erro) console.log(JSON.stringify(q)); }
const pm = {}; for (const q of Object.values(res)) { const x = pm[q.modo] ??= { n: 0, ok: 0 }; x.n++; if (q.ok === true || q.ok >= 3) x.ok++; } console.log(JSON.stringify(pm), Math.round((Date.now() - t0) / 1000) + 's', 'erros:', [...erros].join('\n') || 'nenhum');
if (fila.length) console.log('faltaram', fila.length, 'a partir do', fila[0]); navs.forEach(p => p.fim()); // fim() encerra o programa: só depois de tudo
