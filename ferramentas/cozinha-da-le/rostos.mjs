// Cozinha da Le: fotografa os rostos de perto (balcão, fome, final e visita da Lelaine).   node rostos.mjs pasta
import { abrir, dorme } from './nav.mjs';
const d = process.argv[2] || '.', p = await abrir({ w: 540, h: 960, dpr: 2 }); await dorme(900);
const corta = async (nome, x, y, w, h, s = 1) => { const r = await p.cmd('Page.captureScreenshot', { format: 'png', clip: { x, y, width: w, height: h, scale: s } }); (await import('node:fs')).writeFileSync(`${d}/${nome}.png`, Buffer.from(r.data, 'base64')); };
await p.av(`(()=>{const P=__le.pers;const m=TODOS[3];pers[2]=m;m.s=2;m.x=445;m.pedido=novoPedido(m);setFase(m,'balcao');for(const q of TODOS){q.roupa=0;q.humor='calmo';q.pisca=0;q.piscaT=99;q.espera=0;}})()`);
await dorme(700); await corta('balcao', 0, 0, 540, 960, .8); await corta('rostos', 180, 130, 360, 300, 1.4);
await p.av(`(()=>{for(const q of pers){q.humor='fome';q.humorT=0;q.birraT=1.6;}})()`); await dorme(500); await corta('fome', 0, 100, 540, 420, 1);
if (await p.av(`typeof visita!=='undefined'`)) { await p.av(`(()=>{for(const q of pers){q.humor='calmo';q.espera=0;}chamaLelaine();})()`); await dorme(1700); await corta('visita', 0, 0, 540, 960, .8); await corta('visitaPerto', 0, 100, 540, 420, 1.2); }
await p.av(`comecaFim()`); await dorme(2500); await corta('final', 0, 0, 540, 960, .8); await corta('finalPerto', 0, 400, 540, 420, 1.3);
console.log('erros:', p.erros.length ? p.erros.join('|') : 'nenhum'); p.fim();
