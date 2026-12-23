// Capa do Estilingue Zen: o próprio jardim 3D do jogo visto de perto.   node capa-3d.mjs <saida.png> <fase> <dif> <altura> <recuo> <campo de visão> [lado]
import { abrir, dorme } from '../nascente/nav.mjs';
const [saida, fase = 41, dif = 'medio', alt = 9, rec = 9, fov = 30, lado = 0] = process.argv.slice(2); setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 70000).unref();
const p = await abrir({ w: 720, h: 900, movel: false, dpr: 2, url: '/jogos/zen/index.html?jogo=okay&manifest' });
for (let i = 0; i < 400 && !(await p.av('!!(window.Zen&&Zen.Jardim3D&&Zen.Jardim3D.pronto)')); i++) await dorme(60);
await p.av(`(()=>{const J=Zen.Jardim3D,R=(x,y,l,h,a)=>{const c=Math.cos(a),s=Math.sin(a);return [[-l,-h],[l,-h],[l,h],[-l,h]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c])},G=(x,y,r,n,a)=>Array.from({length:n},(_,i)=>[x+Math.cos(a+i*6.28318/n)*r,y+Math.sin(a+i*6.28318/n)*r]);
 const f=(alvo,x,y,v,rr,br)=>({alvo,x,y,v,rr,br,tipo:'x'}),formas=[f(true,300,560,G(300,560,48,6,.3),16,64),f(true,700,470,R(700,470,42,42,.5),16,70),f(true,470,330,[[470,330]],56,56),f(true,745,790,G(745,790,46,3,.4),16,62),f(false,290,830,R(290,830,16,74,.35),8,80)];
 const F={fase:${fase},dif:'${dif}',x:520,y:980,formas,alvos:4,mira:[0,-1]},q=document.getElementById('quadro');document.getElementById('partida').hidden=false;document.getElementById('partida').classList.remove('fora');document.getElementById('inicio').style.display='none';
 for(const e of document.querySelectorAll('#partida>*:not(canvas),.versao-jogo,#versao'))e.style.display='none';const st=document.createElement('style');st.textContent='body>*:not(#partida){display:none!important}#partida>header,#partida>footer,#partida>p,#partida>div{display:none!important}';document.head.append(st);
 const T=J.montar(F,q,['alvo','alvo','alvo','alvo','madeira'],()=>{});T.medir(720,900,2,{topo:250,base:250,esq:200,dir:200},false);T.cores({areia:[236,229,214]});
 const V=J.V,cam=V.composer.passes.find(x=>x.camera&&x.scene).camera;cam.clearViewOffset();cam.fov=${fov};cam.up.set(0,1,0);cam.position.set(${lado},${alt},${rec});cam.lookAt(${lado}*.25,0,-1.1);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const A=formas.map(()=>({some:0,entra:1,treme:0})),d=[.5,-1],m=Math.hypot(...d),mira={dx:.42,dy:-.907,forca:1};const passo=(estado,x,y,dt,mm,cam2)=>T.desenhar({dt,estado,mira:mm,caminho:cam2||null,marca:null,bola:{x,y,alfa:1},A},true);
 for(let i=0;i<30;i++)passo('mira',520,980,.05,mira);const c=[[520,980],[665,520],[520,372]];
 for(let i=0;i<12;i++)passo('mira',520-mira.dx*60,980-mira.dy*60,.04,mira,c);window.__fim=()=>passo('mira',520-mira.dx*60,980-mira.dy*60,.016,mira,c);__fim();})()`);
await dorme(300); await p.av('__fim()'); await dorme(200); await p.foto(saida); console.log('erros', p.erros.slice(0, 2).join('\n').slice(0, 600)); p.fim();
