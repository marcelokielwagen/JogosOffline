// Menu estilo loja e botão de voltar só para quem entra pela suíte. As partes não dependem umas das outras: podem rodar juntas.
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
const aba = async a => { await p.av(`document.querySelector('[data-aba=${a}]').click()`); await dorme(500); };
const cabe = () => p.av('document.documentElement.scrollWidth<=innerWidth');
const foto = async n => { if (F) await p.foto(`${F}/${n}.png`); };
// botões que levam para a suíte e não estão escondidos
const voltas = () => p.av(`[...document.querySelectorAll('a')].filter(a=>a.id!=='voltar'&&a.href.split('?')[0]===new URL('../../index.html',location.href).href&&getComputedStyle(a).display!=='none').length`);
const links = `[...document.querySelectorAll('#todos a.cartao')].map(a=>a.getAttribute('href'))`;

if (parte === 'menu') {
  await ir('index.html'); await dorme(600); await foto('hoje'); ok('Hoje cabe na largura', await cabe());
  await p.av('scrollTo(0,620)'); await dorme(400); await foto('hoje2');
  await aba('jogos'); await foto('jogos'); ok('Jogos cabe na largura', await cabe());
  const l = await p.av(links); ok('16 jogos em 5 categorias', new Set(l).size === 16 && await p.av(`document.querySelectorAll('#todos .bloco').length`) === 5);
  ok('carrossel ligado', await p.av(`!!document.querySelector('#vitrine').swiper`));
  ok('todo jogo tem página e imagens', await p.av(`Promise.all(JOGOS.flatMap(j=>['jogos/'+j.u,'capas/'+j.c+'.webp','icones/jogos/'+j.c+'.webp']).map(u=>fetch(u).then(r=>r.ok))).then(a=>a.every(Boolean))`));
  ok('alvos de toque de 44 ou mais', await p.av(`[...document.querySelectorAll('.tela:not([hidden]) a,.tela:not([hidden]) button,.abas button')].every(e=>e.getBoundingClientRect().height>=44)`));
  await p.av('scrollTo(0,700)'); await dorme(400); await foto('jogos2'); await p.av('scrollTo(0,99999)'); await dorme(400); await foto('jogos3');
  const y = await p.av('scrollY'); await p.av(`document.querySelector('#todos a[href*=caca-palavras]').click()`); await chegou('jogos/caca-palavras/index.html'); await ir('index.html');
  ok('volta na mesma aba e altura', await p.av(`!document.querySelector('#tela-jogos').hidden`) && Math.abs(await p.av('scrollY') - y) < 60, `${y} -> ${await p.av('scrollY')}`);
  await aba('hoje'); await dorme(300); ok('Continuar jogando', /Caça-Palavras/.test(await p.av(`document.querySelector('#hoje .bloco').textContent`))); await foto('continuar');
  await aba('buscar'); const busca = async q => p.av(`(()=>{const c=document.querySelector('#campo');c.value=${JSON.stringify(q)};c.dispatchEvent(new Event('input'));return [...document.querySelectorAll('#achados .linha b')].map(b=>b.textContent).join()})()`);
  ok('busca sem acento', await busca('paciencia') === 'Paciência,FreeCell', await busca('paciencia')); ok('busca vazia avisa', await busca('xyz') === '' && await p.av(`!!document.querySelector('.vazio')`)); await busca('zumbi'); await foto('buscar');
  await aba('hoje'); await p.av(`document.querySelector('[data-abre=ajustes]').click()`); await dorme(400);
  await p.av(`document.querySelector('#tema').click()`); await dorme(400); ok('tema claro', await p.av(`document.documentElement.dataset.tema`) === 'claro' && await p.av(`document.querySelector('meta[name=theme-color]').content`) === '#ffffff'); await foto('ajustes');
  await p.av(`document.querySelector('[data-ajuste=letraGrande]').click();document.querySelector('#ajustes [data-fecha]').click()`); await dorme(300); await foto('claro'); await aba('jogos'); await p.av('scrollTo(0,420)'); await dorme(400); ok('letra grande cabe', await cabe()); await foto('claro-jogos');
  await p.av(`document.querySelector('[data-abre=stats]').click()`); ok('estatísticas', await p.av(`document.querySelectorAll('.stat').length`) > 8); await p.av(`document.querySelector('#stats [data-fecha]').click();document.querySelector('[data-ajuste=letraGrande]').click()`);
  await p.vp(320, 640, true); await dorme(300); ok('cabe em celular pequeno', await cabe()); await foto('pequeno');
  await p.vp(1280, 900); await ir('index.html'); await aba('hoje'); await dorme(300); await foto('pc'); fim();
}
if (parte === 'jogos') {
  await p.cmd('Network.enable'); await p.cmd('Network.setBlockedURLs', { urls: ['*/sw.js'] }); // guardar tudo no aparelho é da parte offline; aqui só atrasaria
  await ir('index.html'); const [i, n] = arg.split('/').map(Number), l = (await p.av(links)).filter((h, x) => n ? x % n === i - 1 : arg.split(',').some(a => h.includes(a)));
  for (const h of l) {
    await ir('manifest.webmanifest'); await ir(h); const d = await voltas(), arrumado = await cabe();
    await p.cmd('Page.reload'); await chegou(h); const d2 = await voltas();
    await ir('index.html'); await p.av(`document.querySelector('#todos a[href="${h}"]').click()`); const abriu = await chegou(h), s = await voltas(); await p.cmd('Page.reload'); await chegou(h); const s2 = await voltas();
    ok(h, abriu && d === 0 && d2 === 0 && s > 0 && s2 > 0 && arrumado, `direto ${d}, recarregado ${d2} | pela suíte ${s}, recarregado ${s2}`);
  }
  if (i === 1 || /paciencia/.test(arg)) { await ir('index.html'); await p.av(`document.querySelector('#todos a[href*=paciencia]').click()`); await chegou('jogos/paciencia/index.html'); await p.av(`document.querySelector('.jo-sair').click()`); await chegou('index.html'); ok('Sair volta à suíte', await p.av('document.title') === 'Jogos Offline'); }
  fim();
}
if (parte === 'offline') {
  await p.cmd('Network.enable'); await ir('index.html');
  ok('guardou tudo', await espera(`/^✓/.test(document.getElementById('status-offline').textContent)`, 400, 500), await p.av(`document.getElementById('status-offline').textContent`));
  await p.cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await ir('index.html'); await aba('jogos'); await dorme(500);
  ok('menu sem internet: imagens e carrossel', await p.av(`!!document.querySelector('#vitrine').swiper&&Promise.all([...document.images].map(i=>{const n=new Image();n.src=i.src;return n.decode().then(()=>1,()=>0)})).then(a=>a.every(Boolean))`));
  await p.av(`document.querySelector('#todos a[href*=freecell]').click()`); await chegou('jogos/freecell/index.html'); ok('jogo abre sem internet', /FreeCell/i.test(await p.av('document.title')) && await voltas() > 0); fim();
}
