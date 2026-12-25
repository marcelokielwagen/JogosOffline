// Menu estilo loja e botão Sair padrão (voltar para os jogos só para quem entra pela suíte). As partes não dependem umas das outras: podem rodar juntas.
//   node testes.mjs menu <pasta das fotos>    node testes.mjs offline    node testes.mjs jogos 1/4   (até 4/4) ou nomes: jogos paciencia,freecell
import { abrir, dorme } from '../nascente/nav.mjs';
const [, , parte, arg] = process.argv, F = parte === 'menu' ? arg : '';
const p = await abrir({ w: 390, h: 844, movel: true, url: '/manifest.webmanifest' }), base = p.base + '/'; let ruins = 0;
const ok = (n, b, x = '') => { if (!b) ruins++; console.log(b ? 'ok   ' : 'FALHA', n, x); };
const fim = () => { ok('erros', !p.erros.length, [...new Set(p.erros)].slice(0, 3).join(' | ')); console.log(parte, arg || '', ruins ? ruins + ' FALHAS' : 'TUDO CERTO'); p.fim(); };
setTimeout(() => { console.log('TEMPO ESGOTADO', parte, arg); process.exitCode = 1; p.fim(); }, 240000).unref();
const espera = async (x, n = 60, t = 200) => { for (let i = 0; i < n; i++) { if (await p.av(x).catch(() => 0)) return true; await dorme(t); } return false; };
const chegou = async u => { await dorme(250); const r = await espera(`location.pathname==='/${u.split('?')[0]}'&&document.readyState==='complete'`); await dorme(250); return r; };
const ir = async u => { await p.cmd('Page.navigate', { url: base + u }); await chegou(u); };
const cabe = () => p.av('document.documentElement.scrollWidth<=innerWidth');
const foto = async n => { if (F) await p.foto(`${F}/${n}.png`); };
// botões que levam para a suíte e não estão escondidos
const voltas = () => p.av(`[...document.querySelectorAll('a')].filter(a=>a.id!=='voltar'&&a.href.split('?')[0]===new URL('../../index.html',location.href).href&&getComputedStyle(a).display!=='none').length`);
const links = `[...document.querySelectorAll('#todos a.cartao')].map(a=>a.getAttribute('href'))`;
// aperta e solta de verdade no meio do elemento: o .click() não percebe algo passando na frente do link
const toque = async sel => { const [x, y] = await p.av(`(()=>{const e=document.querySelector('${sel}');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); for (const type of ['mousePressed', 'mouseReleased']) await p.cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); await dorme(350); };

if (parte === 'menu') {
  await ir('index.html'); await dorme(400); await foto('jogos'); ok('cabe na largura', await cabe());
  const l = await p.av(links); ok('17 jogos em 5 categorias', new Set(l).size === 17 && await p.av(`document.querySelectorAll('#todos .bloco').length`) === 5);
  ok('todo jogo tem página e ícone', await p.av(`Promise.all(JOGOS.flatMap(j=>['jogos/'+j.u,'icones/jogos/'+j.c+'.webp']).map(u=>fetch(u).then(r=>r.ok))).then(a=>a.every(Boolean))`));
  ok('versão e data em todo jogo', await p.av(`[...document.querySelectorAll('#todos .ver')].filter(e=>/^v\\d+\\.\\d · \\d\\d\\/\\d\\d\\/\\d{4} às \\d\\d:\\d\\d$/.test(e.textContent)).length`) === 17 && /\d\d:\d\d$/.test(await p.av(`document.querySelector('#atualizado').textContent.trim()`)));
  ok('todo jogo tem resumo', await p.av(`Object.values(VERSOES).every(v=>v[1].length&&v[1].every(e=>e[0]&&e[1]))&&!!ATUALIZADO[1]`));
  const dif = await p.av(`Promise.all(JOGOS.map(j=>fetch('jogos/'+j.u).then(r=>r.text()).then(t=>{const n=+t.match(/data-v="(\\d+)"/)[1];return VERSOES[j.u.split('/')[0]][1][0][0]===('v'+(Math.floor(n/10)+1)+'.'+n%10)?'':j.n}))).then(a=>a.filter(Boolean).join(', '))`);
  ok('versão do menu igual à do jogo', !dif, dif && `${dif}: normal só se ainda não foi publicado`);
  for (const [g, n] of [['nascente', 12], ['morro-abaixo', 3]]) {
    await toque(`.ver[data-jogo=${g}]`); const r = await p.av(`(()=>{const d=document.querySelector('#novidades'),b=d.querySelector('.btn').getBoundingClientRect();return {a:d.open,n:d.querySelectorAll('dt').length,t:d.querySelector('.feito').textContent.length,b:b.bottom<=innerHeight,p:location.pathname}})()`);
    await foto('novidades-' + g); ok('novidades de ' + g, r.a && r.n >= n && r.t > 10 && r.b && r.p === '/index.html', JSON.stringify(r)); await toque('#novidades [data-fecha]'); ok('fecha', !(await p.av(`document.querySelector('#novidades').open`)));
  }
  await toque('#atualizado'); ok('última atualização abre', await p.av(`document.querySelector('#novidades').open&&!document.querySelector('.historico').innerHTML`)); await toque('#novidades [data-fecha]'); await p.av('scrollTo(0,0)');
  ok('alvos de toque de 44 ou mais', await p.av(`[...document.querySelectorAll('main a,main button')].every(e=>e.getBoundingClientRect().height>=44)`));
  await p.av('scrollTo(0,99999)'); await dorme(300); await foto('fim');
  const y = await p.av('scrollY'); await p.av(`document.querySelector('#todos a[href*=caca-palavras]').click()`); await chegou('jogos/caca-palavras/index.html'); await ir('index.html');
  ok('volta na mesma altura', y > 100 && Math.abs(await p.av('scrollY') - y) < 60, `${y} -> ${await p.av('scrollY')}`); await p.av('scrollTo(0,0)');
  await p.av(`document.querySelector('[data-abre=ajustes]').click();document.querySelector('#tema').click()`); await dorme(300);
  ok('tema claro', await p.av(`document.documentElement.dataset.tema`) === 'claro' && await p.av(`document.querySelector('meta[name=theme-color]').content`) === '#ffffff');
  await p.av(`document.querySelector('[data-ajuste=letraGrande]').click();document.querySelector('#ajustes [data-fecha]').click()`); await dorme(300); ok('letra grande cabe', await cabe()); ok('letra grande sem sobrepor', await p.av(`[...document.querySelectorAll('.ver span')].every(e=>e.getBoundingClientRect().top>=e.closest('.txt').querySelector('small').getBoundingClientRect().bottom)`)); await foto('claro');
  await p.av(`document.querySelector('[data-abre=stats]').click()`); ok('estatísticas', await p.av(`document.querySelectorAll('.stat').length`) > 8); await p.av(`document.querySelector('#stats [data-fecha]').click();document.querySelector('[data-ajuste=letraGrande]').click()`);
  await p.vp(320, 640, true); await dorme(200); ok('cabe em celular pequeno', await cabe());
  await p.vp(1280, 900); await dorme(300); await foto('pc'); fim();
}
if (parte === 'jogos') {
  await p.cmd('Network.enable'); await p.cmd('Network.setBlockedURLs', { urls: ['*/sw.js'] }); // guardar tudo no aparelho é da parte offline; aqui só atrasaria
  await ir('index.html'); const [i, n] = arg.split('/').map(Number), l = (await p.av(links)).filter((h, x) => n ? x % n === i - 1 : arg.split(',').some(a => h.includes(a)));
  // Botão Sair padrão (js/suite.js): um só, no canto, com toque de verdade; a janela para o jogo e oferece as saídas certas.
  const S = `document.querySelector('jo-saida')`, D = `${S}.shadowRoot.querySelector('dialog')`;
  const temSair = async () => { await espera(`!!${S}`, 40, 100); if (l.some(h => /nascente/.test(h))) { await dorme(1500); await p.av(`document.querySelector('#d-dif[open] [data-d="0"]')?.click()`).catch(() => 0); } }, // a pergunta da primeira visita do Nascente fica na frente de tudo
     opcoes = () => p.av(`[...${S}.shadowRoot.querySelectorAll('[data-f]')].map(b=>b.dataset.f).join()`), aberta = () => p.av(D + '.open');
  const tocar = async q => { const [x, y] = await p.av(`(()=>{const r=${S}.shadowRoot.querySelector('${q}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); await p.toque(x, y); await dorme(350); };
  for (const h of l) {
    await ir('manifest.webmanifest'); await ir(h); await temSair(); const d = await voltas(), arrumado = await cabe(), o1 = await opcoes();
    await p.cmd('Page.reload'); await chegou(h); await temSair(); const d2 = await voltas(), o2 = await opcoes();
    ok(h + ' pelo link', !d && !d2 && arrumado && o1 === 'fechar,seguir' && o2 === o1, `links ${d} e ${d2}, opções ${o1}`);
    await ir('index.html'); await toque(`#todos a[href="${h}"] ~ .jogar`); const abriu = await chegou(h); await temSair(); const o3 = await opcoes(); await p.cmd('Page.reload'); await chegou(h); await temSair(); await dorme(1200); const o4 = await opcoes();
    const r = await p.av(`(()=>{const r=${S}.shadowRoot.querySelector('.sair').getBoundingClientRect();return [document.querySelectorAll('jo-saida').length,r.x,r.y,r.width,r.height].map(Math.round)})()`);
    ok(h + ' pela suíte', abriu && o3 === 'jogos,fechar,seguir' && o4 === o3 && r[0] === 1 && r[1] <= 14 && r[2] <= 16 && r[4] >= 44, `botão ${r}`);
    await tocar('.sair'); const a = await aberta(), t = await p.av('performance.now()'), q = await p.av('new Promise(r=>{let v=0;requestAnimationFrame(()=>v=1);setTimeout(()=>r(v),300)})'), t2 = await p.av('performance.now()');
    await tocar('[data-f=seguir]'); const segue = await p.av('new Promise(r=>{requestAnimationFrame(()=>r(1));setTimeout(()=>r(0),2000)})');
    ok(h + ' para e continua', a && t === t2 && !q && segue && !(await aberta()));
    await tocar('.sair'); await tocar('[data-f=jogos]'); ok(h + ' volta para os jogos', await chegou('index.html'));
    await toque(`#todos a[href="${h}"] ~ .jogar`); await chegou(h); await temSair(); await dorme(800); await p.av('window.close=()=>{}'); // aqui o navegador de teste se fecharia de verdade
    await tocar('.sair'); await tocar('[data-f=fechar]'); const fechou = await chegou('fechado.html'), txt = await p.av(`document.body.innerText`); await p.av(`document.querySelector('#abrir').click()`);
    ok(h + ' fecha tudo', fechou && /Voltar para os jogos/.test(txt) && await chegou('index.html'));
  }
  if (i === 1 || /paciencia/.test(arg)) { // fechar quem entrou direto pelo link: só dá para abrir o mesmo jogo
    await ir('manifest.webmanifest'); await ir('jogos/paciencia/index.html'); await temSair(); await p.av('window.close=()=>{}'); await tocar('.sair'); await tocar('[data-f=fechar]'); await chegou('fechado.html');
    const txt = await p.av('document.body.innerText'); await p.av(`document.querySelector('#abrir').click()`); ok('direto: abre o jogo de novo', /Abrir o jogo de novo/.test(txt) && await chegou('jogos/paciencia/index.html')); await temSair(); ok('e continua direto', await opcoes() === 'fechar,seguir');
  }
  fim();
}
if (parte === 'offline') {
  await p.cmd('Network.enable'); await ir('index.html');
  ok('guardou tudo', await espera(`/^✓/.test(document.getElementById('status-offline').textContent)`, 400, 500), await p.av(`document.getElementById('status-offline').textContent`));
  await p.cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await ir('index.html'); await dorme(500);
  ok('menu sem internet: imagens', await p.av(`document.images.length===17&&Promise.all([...document.images].map(i=>{const n=new Image();n.src=i.src;return n.decode().then(()=>1,()=>0)})).then(a=>a.every(Boolean))`));
  await p.av(`document.querySelector('#todos a[href*=freecell]').click()`); await chegou('jogos/freecell/index.html'); ok('jogo abre sem internet', /FreeCell/i.test(await p.av('document.title')) && await espera(`!!document.querySelector('jo-saida')`)); await ir('fechado.html'); ok('página de fechado sem internet', /Jogo fechado/.test(await p.av('document.title'))); fim();
}
