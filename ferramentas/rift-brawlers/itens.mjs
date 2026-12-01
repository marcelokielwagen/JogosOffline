// Testa barris, comida, armas, montarias, orbes e magias da Fase 2.   node itens.mjs pasta
import { abrir, dorme } from '../nascente/nav.mjs';
const [d] = process.argv.slice(2), p = await abrir({ w: 1280, h: 720, url: '/jogos/rift-brawlers/index.html#manifest' });
const av = p.av, F = async n => { await av('(RB.render(),1)'); await dorme(60); await p.foto(`${d}/${n}.png`); };
await dorme(1000);
await av(`(()=>{const {G,prs,inp}=RB;window.S=n=>{for(let i=0;i<n;i++){RB.step();for(const k in prs)delete prs[k]}};window.Pr=k=>{prs[k]=1};
 window.ini=i=>{G.trans=null;G.scene='select';G.sel=i;prs.ok=1;S(100);G.banner=null;RB.hero.hp=RB.hero.maxhp=999;};
 window.inim=(t,dx,n=1)=>{for(let k=0;k<n;k++){const h=RB.hero,e=RB.mkEnemy(t,h.x+dx+k*40,h.z+(k%2?14:-14)*(k?1:0));e.onscreen=1;e.cd=999;RB.EN.push(e)}};
 window.dar=t=>{const h=RB.hero;RB.drop(t,h.x+4,h.z);S(30)};return 1})()`);
const log = async (n, x) => console.log(n.padEnd(12), await av(x));
// barril
await av(`(ini(0),RB.hero.x=520,RB.hero.z=350,RB.hero.face=1,S(1),1)`);
await log('barris', `RB.BAR.length+' barris'`);
await av(`(()=>{for(let i=0;i<6;i++){Pr('a');S(16)}S(40);return 1})()`);
await log('barril', `JSON.stringify({ok:RB.BAR[0].ok,itens:RB.IT.map(i=>i.tipo)})`);
await av(`(RB.hero.hp=400,RB.inp.r=1,S(10),RB.inp.r=0,S(5),1)`); await log('comida', `RB.hero.hp+' (era 400)'`);
// cano
await av(`(ini(0),dar('cano'),inim('rato',70),1)`); await log('pegou', `RB.hero.arma&&RB.hero.arma.tipo`);
await av(`(Pr('a'),S(9),1)`); await F('2a-cano');
await av(`(()=>{for(let i=0;i<5;i++){Pr('a');S(14)}return 1})()`); await log('cano usos', `RB.hero.arma?RB.hero.arma.usos:'quebrou'`);
// escopeta
await av(`(ini(1),dar('escopeta'),inim('rato',150,3),Pr('a'),S(7),1)`); await F('2b-escopeta');
await log('escopeta', `RB.EN.map(e=>e.state+':'+e.hp).join(' ')`);
// metralhadora
await av(`(ini(3),dar('metralhadora'),inim('tanque',220),RB.inp.a=1,Pr('a'),S(40),1)`); await F('2c-metralhadora'); await av(`(RB.inp.a=0,S(10),1)`);
await log('metralha', `RB.EN.map(e=>e.state+':'+e.hp).join(' ')+' balas '+(RB.hero.arma&&RB.hero.arma.usos)`);
// faca e espada
await av(`(ini(2),dar('faca'),inim('lamina',200),Pr('a'),S(10),1)`); await F('2d-faca');
await av(`(ini(1),dar('espada'),inim('rato',70),Pr('a'),S(9),1)`); await F('2e-espada');
// montarias
for (const [t, i] of [['raptor', 0], ['dragao', 1]]) {
  await av(`(()=>{ini(${i});const h=RB.hero,m=RB.MONT.find(m=>m.tipo==='${t}');RB.G.ai=${i+2};RB.G.camX=m.x-500;h.x=m.x-60;h.z=m.z;RB.inp.r=1;S(20);RB.inp.r=0;S(5);return 1})()`);
  await log(t, `RB.hero.mount?'montado, y='+RB.hero.y.toFixed(0):'NÃO montou'`);
  await F(`2f-${t}`);
  await av(`(inim('rato',150,2),Pr('a'),S(${t === 'raptor' ? 10 : 18}),1)`); await F(`2g-${t}-ataque`);
  await av(`(S(40),1)`); await log(t + ' golpe', `RB.EN.map(e=>e.state+':'+e.hp).join(' ')`);
  await av(`(Pr('j'),S(40),1)`); await log('desceu', `RB.hero.mount?'ainda montado':'desceu, y='+RB.hero.y`);
}
// orbes -> fera
await av(`(ini(0),dar('orbe'),dar('orbe'),dar('orbe'),S(20),1)`); await log('fera', `RB.hero.fera+' '+RB.hero.sty.kind`);
await F('2h-fera');
await av(`(inim('rato',80),Pr('a'),S(6),1)`); await F('2i-fera-golpe');
await av(`(S(20),inim('rato',250,2),Pr('s'),S(16),1)`); await F('2j-fera-onda');
await av(`(RB.hero.feraT=1,S(3),1)`); await log('fim fera', `RB.hero.fera+' '+RB.hero.sty.kind`);
// magias
await av(`(ini(2),RB.hero.pocoes=2,inim('rato',200,3),S(2),Pr('m'),S(45),1)`); await F('2k-raios'); await av(`(S(100),1)`);
await log('raios', `RB.EN.map(e=>e.state+':'+e.hp).join(' ')`);
await av(`(ini(3),RB.hero.pocoes=4,inim('rato',200,3),inim('tanque',-150),S(2),Pr('m'),S(70),1)`); await F('2l-meteoros'); await av(`(S(90),1)`);
await log('meteoros', `RB.EN.map(e=>e.state+':'+e.hp).join(' ')+' | herói '+RB.hero.state`);
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
