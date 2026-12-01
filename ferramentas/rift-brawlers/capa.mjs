// Gera capas/rift-brawlers.webp (720x900) com os heróis desenhados pelo próprio jogo.   node capa.mjs
import { abrir, dorme } from '../nascente/nav.mjs';
import { writeFileSync } from 'node:fs';
const p = await abrir({ w: 960, h: 540, url: '/jogos/rift-brawlers/index.html#manifest' }); await dorme(1000);
await p.av('(window.requestAnimationFrame=()=>0,1)'); await dorme(200);
const b64 = await p.av(`(()=>{const {ctx,drawFig,mkHero,POSES,BASEP}=RB,cv=document.getElementById('cv');cv.width=720;cv.height=900;ctx.setTransform(1,0,0,1,0,0);
 const g=ctx.createLinearGradient(0,0,0,900);g.addColorStop(0,'#160a2a');g.addColorStop(.55,'#5a1a4a');g.addColorStop(1,'#ff6a3a');ctx.fillStyle=g;ctx.fillRect(0,0,720,900);
 ctx.save();ctx.translate(360,560);for(let i=0;i<18;i++){ctx.fillStyle=i%2?'rgba(255,225,74,.13)':'rgba(255,90,58,.10)';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,900,i/18*Math.PI*2,(i+1)/18*Math.PI*2);ctx.fill()}ctx.restore();
 ctx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){ctx.strokeStyle='rgba('+(i%2?'125,249,255':'200,120,255')+','+(.5-i*.1)+')';ctx.lineWidth=8-i;ctx.beginPath();ctx.ellipse(360,560,170+i*40,60+i*14,-.15,0,7);ctx.stroke()}ctx.globalCompositeOperation='source-over';
 const poses=[['upper',.8],['kick',1],['heavy',.7],['cross',1]],xs=[150,300,450,590],ys=[800,760,790,770];
 [0,1,2,3].forEach(i=>{const h=mkHero(i);h.lv=3;h.face=i<2?1:-1;h.state='attack';h.t=10;h.atk={p:poses[i][0]};if(i===1)h.big='P';h.pose=Object.assign({...BASEP},POSES[poses[i][0]](poses[i][1],10));ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(xs[i],ys[i],46,10,0,0,7);ctx.fill();drawFig(h,xs[i],ys[i],1.85)});
 const T=(s,x,y,sz,c)=>{ctx.font=sz+'px Impact,"Arial Black",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';for(let k=10;k>0;k--){ctx.fillStyle='#140b18';ctx.fillText(s,x+k,y+k)}ctx.lineWidth=12;ctx.strokeStyle='#140b18';ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)};
 ctx.save();ctx.translate(360,150);ctx.rotate(-.06);T('RIFT',0,-50,150,'#ffe14a');T('BRAWLERS',0,75,112,'#7df9ff');ctx.restore();
 ctx.save();ctx.translate(360,300);ctx.rotate(-.04);ctx.fillStyle='#ffe14a';ctx.strokeStyle='#140b18';ctx.lineWidth=5;ctx.fillRect(-250,-26,500,52);ctx.strokeRect(-250,-26,500,52);ctx.font='30px Impact,sans-serif';ctx.fillStyle='#e3261b';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('BRIGA DE RUA ATRAVÉS DAS ERAS',0,2);ctx.restore();
 return cv.toDataURL('image/webp',.88).split(',')[1]})()`);
writeFileSync('C:/Users/Minhoca/Projetos/JogosOffline/capas/rift-brawlers.webp', Buffer.from(b64, 'base64'));
console.log('capa gravada', Math.round(b64.length * .75 / 1024) + ' KB'); console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
