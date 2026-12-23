// Fotos do jogo em andamento. Uso: node ferramentas/ponte-zero/fotos.mjs <pasta> [níveis: 1,5,8] [pc|cel] [segundos ou chefe] [qualidade 0..2] [dificuldade]
import { abrir, dorme } from './nav.mjs'; import { mkdirSync } from 'node:fs';
const [pasta, niv = '1,5,8', tela = 'cel', quando = '14', q = '2', dif = '0'] = process.argv.slice(2); mkdirSync(pasta, { recursive: true });
const cel = tela === 'cel', n = await abrir(cel ? { w: 412, h: 860, movel: true, dpr: 2 } : { w: 1280, h: 720 });
try {
  await n.av(`navigator.serviceWorker?.getRegistrations().then(l=>Promise.all(l.map(r=>r.unregister())))`);
  await n.av(`JO.salvar('ponteZeroQualidade',${q});JO.salvar('ponteZero',{aberto:49,dif:${dif},sangue:true,medalhas:{},estrelas:{},veteranos:[]})`); await n.cmd('Page.reload'); await dorme(700); for (let i = 0; i < 60 && !(await n.av('!!(window.jogo&&jogo.info)').catch(() => 0)); i++) await dorme(200); await n.av('window.pronto');
  for (const k of niv.split(',')) {
    await n.av(`jogo.escolher(${k - 1});jogo.comecar();jogo.pause();0`);
    // piloto simples: fica vivo e procura o portão melhor
    const r = await n.av(`(()=>{const S=jogo.sim,mais=()=>{if(S.n<40)S.somar(40-S.n)};const p=S=>{mais();const g=S.portoes.find(p=>p.usado<0);if(g&&g.d-S.d<14){const v=g.lados.map(l=>S.bom(l)?1:0),k=v.indexOf(1);S.alvoX=(S.borda(g,k)+S.borda(g,k+1))/2}else S.alvoX=Math.sin(S.tempo*.7)*2};
      ${quando === 'chefe' ? `S.especialistas(3,3);S.especialistas(4,3);S.especialistas(5,2);S.evoluir('x');S.evoluir('x');S.pularParaChefe();jogo.avancar(7,p)` : `S.especialistas(3,2);S.especialistas(4,2);S.especialistas(5,1);jogo.avancar(${+quando || 14},p)`};return JSON.stringify(jogo.info)+' ms '+jogo.medir(20).toFixed(1)})()`);
    await dorme(120); await n.foto(`${pasta}/n${k}-${tela}-${quando}.png`); console.log('nível', k, r); await n.av('jogo.resume();0');
  }
} catch (e) { console.log('ERRO', e.message); } console.log(n.erros.slice(0, 6).join('\n') || 'sem erros'); n.fim();
