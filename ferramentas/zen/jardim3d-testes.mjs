// Testa o jardim 3D do Estilingue Zen.   node jardim3d-testes.mjs <dedo|zoom|deitado|loop> <pasta das fotos>
import { abrir, dorme } from '../nascente/nav.mjs';
const S=(process.argv[3]||'.')+'/', modo=process.argv[2]; setTimeout(()=>{console.log('TEMPO',modo);process.exit(1)},75000).unref();
const ok=(n,b,x='')=>console.log(b?'ok   ':'FALHA',n,x);
const p=await abrir({w:modo==='deitado'?844:390,h:modo==='deitado'?390:844,movel:true,dpr:2,url:`/jogos/zen/index.html?jogo=${modo==='loop'?'loop':'okay'}&manifest`});
const toc=(type,pts)=>p.cmd('Input.dispatchTouchEvent',{type,touchPoints:pts});
if(modo==='loop'){await dorme(1500);await p.av('__zen.entrar(12)');await dorme(1500);await p.foto(S+'loop.png');ok('Loop abre e não carrega o 3D',await p.av('__zen.naPartida&&!window.THREE&&!document.getElementById("quadro3d")'));}
else{
 await dorme(1200); for(let i=0;i<300&&!(await p.av('!!(window.Zen&&Zen.Jardim3D&&(Zen.Jardim3D.pronto||Zen.Jardim3D.falhou))'));i++)await dorme(50); ok('3D pronto',await p.av('Zen.Jardim3D.pronto'));
 const puxa=async()=>{const v=await p.av(`(()=>{const T=__zen.J.teste,F=T.F,[a,b]=T.tela(F.x,F.y),[c,d]=T.tela(F.x+F.mira[0],F.y+F.mira[1]);const m=Math.hypot(c-a,d-b);return [(c-a)/m,(d-b)/m,innerWidth,innerHeight]})()`),D=modo==='deitado'?130:220,x0=v[2]/2+v[0]*D/2,y0=v[3]/2+v[1]*D/2;await toc('touchStart',[{x:x0,y:y0}]);for(let i=1;i<=8;i++){await toc('touchMove',[{x:x0-v[0]*D*i/8,y:y0-v[1]*D*i/8}]);await dorme(16);}await dorme(60);
  const e=await p.av(`(()=>{const T=__zen.J.teste,m=T.mira;return m?Math.acos(Math.min(1,m.dx*T.F.mira[0]+m.dy*T.F.mira[1]))*57.3:99})()`);await toc('touchEnd',[]);return e;};
 const venceu=async()=>{for(let i=0;i<80;i++){if(await p.av('__zen.J.info.venceu'))return true;await dorme(100);}return false;};
 if(modo==='dedo'||modo==='deitado'){let certas=0,tot=0,pior=0;for(const [d,f] of modo==='dedo'?[['facil',8],['facil',50],['medio',15],['medio',36],['dificil',1],['dificil',50]]:[['facil',30],['medio',22],['dificil',33]]){await p.av(`document.querySelector('input[name=dif][value=${d}]').click();__zen.entrar(${f})`);await dorme(1300);if(modo==='deitado'&&d==='medio')await p.foto(S+'deitado.png');pior=Math.max(pior,await puxa());tot++;if(await venceu())certas++;else console.log('  não venceu',d,f);}ok(`fases vencidas com o dedo ${certas}/${tot}`,certas===tot,'erro de mira '+pior.toFixed(3)+' graus');}
 if(modo==='zoom'){await p.av(`document.querySelector('input[name=tema][value=noite]').click();__zen.entrar(1)`);await dorme(1800);await p.foto(S+'noite.png');
  const b=await p.av(`(()=>{const r=document.querySelector('.rodape [data-acao=proxima]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);for(let k=0;k<4;k++){await toc('touchStart',[{x:b[0],y:b[1]}]);await dorme(30);await toc('touchEnd',[]);await dorme(110);}await dorme(500);
  ok('4 toques rápidos em Próxima: 4 fases, sem zoom',await p.av('__zen.fase===5&&visualViewport.scale===1'),'fase '+await p.av('__zen.fase')+' zoom '+await p.av('visualViewport.scale'));
  ok('meta e touch-action',await p.av(`document.querySelector('meta[name=viewport]').content.includes('user-scalable=no')&&getComputedStyle(document.body).touchAction==='manipulation'&&getComputedStyle(document.body).overscrollBehaviorY==='none'`));
  // errar, contar, cancelar
  await p.av('__zen.entrar(20)');await dorme(1200);await toc('touchStart',[{x:200,y:400}]);await toc('touchMove',[{x:200,y:560}]);await toc('touchMove',[{x:203,y:404}]);await toc('touchEnd',[]);ok('voltar o dedo cancela',await p.av('__zen.J.info.lancamentos===0'));
  await p.av(`(()=>{const J=__zen.J;J.toqueInicio(200,400,9);J.toqueMove(200,250,9);J.toqueFim(200,250,9)})()`);let v=false;for(let i=0;i<60&&!v;i++){await dorme(100);v=await p.av(`__zen.J.info.estado==='mira'`)}ok('errou e voltou',v&&await p.av('__zen.J.info.lancamentos===1'));await dorme(500);await p.foto(S+'errou.png');
  await p.av('__zen.J.refazer()');ok('recomeçar zera',await p.av('__zen.J.info.lancamentos===0&&__zen.J.info.restam===__zen.J.info.total'));
  // perde o 3D no meio: segue no desenho plano
  await p.av(`Zen.Jardim3D.canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()`);await dorme(600);ok('sem 3D no meio da partida, segue no plano',await p.av('!Zen.Jardim3D.pronto&&!__zen.J.teste.T3&&Zen.Jardim3D.canvas.hidden'));await p.foto(S+'plano.png');await puxa();ok('e continua jogável',await venceu());
 }}
console.log(modo,'erros',p.erros.filter(e=>!/CONTEXT_LOST|Context Lost/i.test(e)).slice(0,3).join('\n').slice(0,900));p.fim();
