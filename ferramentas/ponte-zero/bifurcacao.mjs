// Fotos da bifurcação e das surpresas. Uso: node bifurcacao.mjs <pasta> <nível> <cel|pc> <qualidade> [lado e|d] [dificuldade]
import { abrir, dorme } from './nav.mjs'; import { mkdirSync } from 'node:fs';
const [pasta, niv = '1', tela = 'cel', q = '2', lado = 'e', dif = '0'] = process.argv.slice(2); mkdirSync(pasta, { recursive: true });
const cel = tela === 'cel', n = await abrir(cel ? { w: 412, h: 860, movel: true, dpr: 1.5 } : { w: 1280, h: 720 }), nome = `${pasta}/b${niv}${tela}${q}${lado}`;
try {
  await n.av(`JO.salvar('ponteZeroQualidade',${q});JO.salvar('ponteZero',{aberto:49,dif:${dif},sangue:true,medalhas:{},estrelas:{},veteranos:[]})`); await n.cmd('Page.reload'); await dorme(700); for (let i = 0; i < 60 && !(await n.av('!!(window.jogo&&jogo.info)').catch(() => 0)); i++) await dorme(200); await n.av('window.pronto');
  console.log('começar ms', await n.av(`(()=>{jogo.escolher(${niv - 1});const t=performance.now();jogo.comecar();jogo.pause();return (performance.now()-t).toFixed(0)})()`));
  await n.av(`window.p=S=>{if(S.n<26)S.somar(26-S.n);const c=S.d+S.frente;if(S.fork&&S.fork.d-c<30)S.alvoX=${lado === 'e' ? -2.6 : 2.6};else{const g=S.portoes.find(p=>p.usado<0);S.alvoX=g&&g.d-c<14?(S.bom(g.lados[0])?-2.5:2.5):0}};window.ate=f=>{let k=0;while(!f(jogo.sim)&&jogo.sim.estado==='jogando'&&k++<900)jogo.avancar(.1,p);return JSON.stringify([jogo.sim.d|0,jogo.sim.n,jogo.sim.rota,jogo.sim.zumbis.length])};0`);
  const passos = [['antes', 'S=>S.fork&&S.fork.d-S.d<27'], ['perto', 'S=>S.fork&&S.fork.d-S.d<5'], ['troca', 'S=>S.rota'], ['dentro', 'S=>S.d>S.rota.ate*0+101'], ['novo', 'S=>S.d>118'], ['gigante', 'S=>S.zumbis.some(z=>z.cai>0&&z.cai<.35&&z.T.custo>2)'], ['caiu', 'S=>S.zumbis.some(z=>z.T.custo>2&&!z.cai&&z.d-S.d<15)'], ['bomba', "S=>S.marcas.some(m=>m.bomba&&m.dur-m.t<.3)"]];
  for (const [f, c] of passos) { console.log(f, await n.av(`ate(${c})`)); await n.foto(`${nome}-${f}.png`); }
  console.log('ms/quadro', await n.av('jogo.medir(20).toFixed(1)'), await n.av('JSON.stringify(jogo.info.memoria)'));
} catch (e) { console.log('ERRO', e.message); } console.log(n.erros.slice(0, 6).join('\n') || 'sem erros'); n.fim();
