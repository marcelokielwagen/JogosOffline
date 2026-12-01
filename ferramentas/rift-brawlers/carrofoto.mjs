// Fotos da Era 3.   node carrofoto.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const [d] = process.argv.slice(2), p = await abrir({ w: 1280, h: 720, url: '/jogos/rift-brawlers/index.html#manifest' });
const av = p.av, F = async n => { await av('(RB.G.banner=null,RB.render(),1)'); await dorme(60); await p.foto(`${d}/${n}.png`); };
await dorme(1000);
await av(`(()=>{const {G,prs,inp}=RB;window.S=n=>{for(let i=0;i<n;i++){RB.step();for(const k in prs)delete prs[k]}};G.scene='select';G.sel=0;prs.ok=1;S(100);G.trans=null;RB.startFase(2);G.trans=null;RB.hero.hp=RB.hero.maxhp=9999;S(200);return 1})()`);
await av(`(()=>{const C=CAR;C.ped.length=0;const e=RB.mkEnemy('tribal',RB.G.camX+C.sx+300,C.z);e.face=-1;e.state='walk';C.ped.push(e);for(let i=0;i<40&&e.state==='walk';i++)S(1);S(5);return 1})()`); await F('4c-atropela');
await av(`(()=>{const C=CAR;C.rap.forEach(r=>r.x=RB.G.camX+C.sx-200);RB.inp.a=1;S(10);return 1})()`); await F('4g-tiro');
await av(`(()=>{CAR.dist=RB.FASES[2].len;for(let i=0;i<400;i++){S(1);if(CAR.trex&&CAR.trex.st==='mira'&&CAR.trex.stt>40)break}return CAR.trex.st})()`).then(console.log); await F('4d-trex-mira');
await av(`(()=>{for(let i=0;i<60;i++){S(1);if(CAR.trex.st==='bote'&&CAR.trex.stt>14)break}return 1})()`); await F('4e-trex-bote');
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
