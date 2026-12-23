// Joga as fases só com o que a dica mostra, com toques e arrastos de verdade.   node campanha.mjs <de-ate> [celular] [pasta]
import { abrir, dorme } from '../nascente/nav.mjs';
const [faixa, ...r] = process.argv.slice(2), [de, ate] = faixa.split('-').map(Number), movel = r.includes('celular'), pasta = r.find(x => x !== 'celular'); let ruins = 0;
const p = await abrir({ w: movel ? 390 : 1280, h: movel ? 844 : 760, movel, url: '/jogos/hushbell/index.html#manifest' }); setTimeout(() => { console.log('FALHA tempo esgotado'); p.fim(); }, 108000).unref();
const H = x => p.av(`(()=>{const H=__hushbell;return ${x}})()`), espera = async (c, s) => { for (let i = 0; i < s * 20; i++) { if (await H(c)) return true; await dorme(50); } return false; };
const toque = (x, y) => movel ? p.toque(x, y) : p.clique(x, y), M = (type, [x, y], b = 1) => movel ? p.cmd('Input.dispatchTouchEvent', { type: { mousePressed: 'touchStart', mouseMoved: 'touchMove', mouseReleased: 'touchEnd' }[type], touchPoints: type === 'mouseReleased' ? [] : [{ x, y }] }) : p.cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: b, clickCount: 1 });
const px = v => H(`(()=>{const v=${v}.clone().add(H.mundo.grupo.position).project(H.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]})()`);
await dorme(2500);
for (let n = de; n <= ate; n++) {
  await p.av(`__hushbell.irPara(${n - 1})`); await dorme(300); await espera('!H.viagem', 10); await dorme(150); let acoes = 0, erro = '';
  while (acoes < 30 && !(await H('H.venceu'))) {
    acoes++; await p.av(`document.getElementById('bDica').click()`); await dorme(220); const d = await H(`H.dica&&{t:H.dica.tipo,no:H.dica.no,i:H.mundo.pecas.indexOf(H.dica.peca),roda:!!(H.dica.peca&&H.dica.peca.move),pts:H.dica.pontos}`); if (!d) { erro = 'sem dica'; break; }
    if (d.t === 'andar') { await toque(...await px(`(()=>{const n=H.mundo.no('${d.no}');return n.centro.clone().addScalar(n.lift)})()`)); await dorme(120); await espera('!H.andar.andando()||H.venceu', 14); if (!(await H(`H.andar.no.id==='${d.no}'||H.venceu`))) { erro = 'não chegou a ' + d.no; break; } }
    else { const g0 = await H('H.girosNoNivel'); if (d.roda) await toque(...await px(`H.mundo.pecas[${d.i}].centro.clone().add(new H.THREE.Vector3(0,.15,0))`)); else { await M('mousePressed', d.pts[0]); for (const q of d.pts.slice(1)) { await M('mouseMoved', q); await dorme(12); } await M('mouseReleased', d.pts.at(-1)); } await dorme(100); await espera('!H.mundo.pecas.some(q=>q.soltando||q.girando)', 5); if (await H('H.girosNoNivel') === g0) { erro = 'peça ' + d.i + ' não girou'; break; } }
  }
  const ok = !erro && await H('H.venceu'); if (!ok) ruins++; if (pasta) { await p.foto(`${pasta}/${movel ? 'c' : ''}fim${n}.png`); } console.log(ok ? 'ok   ' : 'FALHA', movel ? 'celular' : 'pc', 'fase', n, acoes + ' ações', erro);
}
console.log('erros:', [...new Set(p.erros)].join('\n').slice(0, 900) || 'nenhum', ruins ? ruins + ' FALHAS' : ''); p.fim();
