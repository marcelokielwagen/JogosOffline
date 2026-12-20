// Abre o jogo com o celular em pé, vira para deitado e confere se o surfista está na prancha: node surf-empe.mjs foto.png
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 390, h: 844, dpr: 2, movel: true, url: '/jogos/sport-games/index.html?q=1#manifest' });
for (let i = 0; i < 80 && !(await p.av('!!window.__surf').catch(() => 0)); i++) await dorme(300);
await dorme(1500); await p.vp(844, 390, true, 2); await dorme(800);
await p.av(`document.querySelectorAll('.esp')[0].click()`); await dorme(400); await p.av(`document.querySelector('#jogar').click()`); await dorme(3600);
const r = await p.av(`(()=>{const a=__surf.cena.a,o=a.ossos[0];return {y:String(o.position.y),q:String(o.quaternion.x),mist:String(a.mist),visivel:a.raiz.visible}})()`);
console.log(JSON.stringify(r), r.y === 'NaN' || r.q === 'NaN' ? 'FALHOU: surfista sumiu' : 'OK: surfista na prancha');
if (process.argv[2]) await p.foto(process.argv[2]); console.log(p.erros.slice(0, 3).join('\n')); p.fim();
