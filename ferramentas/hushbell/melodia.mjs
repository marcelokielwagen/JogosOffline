// Escolhe e prova as notas das fases de melodia: para cada fase-base, acha onde pôr 3 sinos-nota e confere (em largura) que dá para
// tocar as 3 notas NA ORDEM e chegar ao sino-meta.   node melodia.mjs [fase-base ...]   (sem argumentos: todas)
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 1280, h: 760, url: '/jogos/hushbell/index.html#manifest' }); await dorme(2500);
const bases = process.argv.slice(2).map(Number), n = await p.av('__hushbell.NIVEIS.length');
const codigo = `((i, notasFixas) => {
  const H = __hushbell, M = H.NIVEIS[i].montar(), Q = Math.PI / 2, membros = p => [p, ...(p.move || [])];
  const motores = M.pecas.filter(p => !p.travada), ini = M.pecas.map(p => p.rot);
  const fixa = r => { M.pecas.forEach((p, k) => { p.rot = r[k]; p.ang = r[k] * Q; p.grupo.quaternion.setFromAxisAngle(p.ev, p.ang); }); M.montar(); };
  const alcance = no => { const s = new Set([no]), f = [no]; while (f.length) { const a = f.shift(); for (const e of a.viz) if (!s.has(e.para)) { s.add(e.para); f.push(e.para); } } return s; };
  // procura em largura; notas = ids que têm de ser pisados em ordem. Devolve {passos, hist, estados}
  function resolver(notas) {
    const visto = new Set(), fila = [[ini, M.inicio, 0, [], 0]];
    while (fila.length) {
      let [rots, hid, prof, hist, idx] = fila.shift(); const ch = rots + '|' + hid + '|' + idx; if (visto.has(ch)) continue; visto.add(ch);
      fixa(rots); const h = M.no(hid); if (!h) continue; const R = alcance(h), ids = new Set([...R].map(x => x.id));
      while (idx < notas.length && ids.has(notas[idx])) idx++;
      if (idx === notas.length && ids.has(M.meta)) return { passos: prof, hist, estados: visto.size };
      for (const mot of motores) { const mem = membros(mot); for (const x of R) { const monta = x.peca && mem.includes(x.peca) ? x.peca : null; if (monta && monta.eixo !== 'y') continue;
        for (const dq of [1, 2, 3]) { fixa(rots); const livres = monta ? [] : [x.rampa ? [x.x, x.y, x.z] : [x.x, x.y + 1, x.z]]; if (!mem.every(m => M.cabe(m, (m.rot + dq) % 4, livres))) continue;
          const nr = rots.slice(); mem.forEach(m => { const k = M.pecas.indexOf(m); nr[k] = (rots[k] + dq) % 4; }); let nid = x.id;
          if (monta) { const p2 = x.centro.clone().sub(monta.centro).applyAxisAngle(monta.ev, dq * Q).add(monta.centro); fixa(nr); const m2 = M.noPerto(p2); if (!m2) continue; nid = m2.id; }
          fila.push([nr, nid, prof + 1, [...hist, { r: nr, h: nid }], idx]); } } }
    }
    return { passos: -1, estados: visto.size };
  }
  const base = resolver([]); if (base.passos < 0) return { erro: 'sem solução' };
  if (notasFixas) { const r = resolver(notasFixas); return { passos: r.passos, estados: r.estados, base: base.passos }; }
  // estados ao longo da solução-base: alcance de cada um (só casas fixas, que não saem do lugar)
  const estados = [{ r: ini, h: M.inicio }, ...base.hist], K = estados.length - 1, idxs = [0, Math.max(1, Math.floor(K / 2)), K].map(v => Math.min(v, K));
  const alc = estados.map(e => { fixa(e.r); const h = M.no(e.h); return h ? new Set([...alcance(h)].filter(x => !x.peca).map(x => x.id)) : new Set(); });
  const usadas = new Set([M.meta, M.inicio]), escolha = [], visto = new Set();
  for (let t = 0; t < 3; t++) {
    const e = idxs[t]; let cand = [...alc[e]].filter(id => !usadas.has(id) && !(t > 0 && alc.slice(0, idxs[t - 1] + 1).some(s => s.has(id))) && (t === 0 || true));
    // a nota t>0 só aparece depois: não pode estar no alcance de nenhum estado anterior ao seu
    if (t > 0) cand = cand.filter(id => !alc.slice(0, e).some(s => s.has(id)));
    cand.sort(); const id = cand[Math.floor(cand.length / 2)]; if (!id) return { erro: 'sem casa para a nota ' + (t + 1), K, idxs, tam: alc.map(s => s.size) }; escolha.push(id); usadas.add(id);
  }
  const r = resolver(escolha);
  return { notas: escolha, giros: r.passos, giros_base: base.passos, estados: r.estados, K, idxs, tam: alc.map(s => s.size) };
})`;
for (let i = 0; i < n; i++) {
  if (bases.length && !bases.includes(i + 1)) continue;
  const r = await p.av(`(${codigo})(${i}, null)`);
  console.log(`fase ${i + 1}: ${JSON.stringify(r)}`);
}
if (!bases.length || bases.includes(0)) {   // prova final: as notas que estão em fonte/niveis.js, em ordem, com os giros mínimos
  for (const [i, notas] of [[5, ['c-4,0,-1', 'c0,0,-4', 'c5,0,-5']], [7, ['c-5,0,0', 'c2,0,-1', 'c11,3,8']], [8, ['c-7,0,0', 'c-1,0,1', 'c13,3,3']]])
    console.log(`PROVA fase-base ${i + 1} com notas em ordem: ${JSON.stringify(await p.av(`(${codigo})(${i}, ${JSON.stringify(notas)})`))}`);
}
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
