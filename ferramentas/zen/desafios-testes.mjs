// Testa as telas de desafios do Estilingue Zen, tocando como uma pessoa.   node desafios-testes.mjs <fluxo|premios|telas> <pasta das fotos>
import { abrir, dorme } from '../nascente/nav.mjs';
const modo = process.argv[2], S = (process.argv[3] || '.') + '/'; setTimeout(() => { console.log('TEMPO', modo); process.exit(1); }, 80000).unref();
let falhas = 0; const ok = (n, b, x = '') => { if (!b) falhas++; console.log(b ? 'ok   ' : 'FALHA', n, x); };
const p = await abrir({ w: 390, h: 844, movel: true, dpr: 2, url: '/jogos/zen/index.html?jogo=okay&manifest' });
const espera = async (c, ms = 12000) => { for (let t = 0; t < ms; t += 80) { if (await p.av(c).catch(() => 0)) return true; await dorme(80); } return false; };
const toca = async sel => { const r = await p.av(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`); await dorme(60); await p.toque(...r); await dorme(350); };
const lanca = certo => p.av(`(()=>{const J=__zen.J,T=J.teste,F=T.F,[a,b]=T.tela(F.x,F.y),[c,e]=T.tela(F.x+F.mira[0],F.y+F.mira[1]),m=Math.hypot(c-a,e-b),x=(c-a)/m*150*${certo ? 1 : -1},y=(e-b)/m*150*${certo ? 1 : -1};J.toqueInicio(200,400,1);J.toqueMove(200-x,400-y,1);J.toqueFim(200-x,400-y,1)})()`);
const vence = async () => { await espera(`__zen.J.info.estado==='mira'`); await dorme(450); await lanca(true); return espera(`!document.getElementById('fim').hidden`); };
const txt = id => p.av(`document.getElementById('${id}').textContent`), des = () => p.av(`JSON.parse(localStorage.getItem('zen.desafios.v1'))`), zen = () => p.av(`JSON.parse(localStorage.getItem('zen.v1'))`);
await espera(`window.__zen&&Zen.Jardim3D&&(Zen.Jardim3D.pronto||Zen.Jardim3D.falhou)`, 25000);
if (modo === 'fluxo') {
  await p.foto(S + 'd-menu0.png'); const dia = await p.av('Zen.Desafios.doDia()');
  await toca('#continuar'); ok('fase 1 vencida', await vence()); await dorme(900); await p.foto(S + 'd-fim.png');
  ok('3 pedras e aviso de desafio', await p.av(`document.querySelectorAll('#fim-pedras .cheia').length===3`) && /Desafio concluído/.test(await txt('fim-novo')), await txt('fim-novo'));
  await toca('#fim [data-acao=proxima]'); await dorme(400); await lanca(false); await espera(`__zen.J.info.estado==='mira'&&__zen.J.info.lancamentos===1`); let d = await des(); ok('errar zera a sequência', d.seq.length === 0 && d.sequencia === 1);
  if (await p.av('__zen.J.info.restam>0')) { ok('vence na segunda', await vence()); ok('2 pedras', await p.av(`document.querySelectorAll('#fim-pedras .cheia').length===2`)); }
  await toca('#partida [data-acao=inicio]'); await dorme(900); ok('menu mostra as pedras', await p.av(`document.querySelector('[data-fase="1"]').dataset.pedras==='3'`));
  const antes = await zen(); await toca('#dia'); ok('abre a fase do dia', await p.av(`__zen.fase===${dia.fase}&&__zen.S.dif==='${dia.dif}'`) && /Desafio do dia/.test(await txt('t-fase')), await txt('t-fase'));
  ok('sem trocar de fase durante o desafio do dia', await p.av(`[...document.querySelectorAll('.rodape [data-acao=proxima],.rodape [data-acao=anterior]')].every(b=>b.disabled)`));
  await p.av('__zen.gravar()'); ok('fechar no meio não troca a dificuldade salva', (await zen()).dif === antes.dif);
  ok('dia vencido', await vence()); await dorme(700); await p.foto(S + 'd-dia.png'); await toca('#fim [data-acao=proxima]'); await dorme(900);
  const z = await zen(); d = await des(); ok('volta ao menu no ponto em que estava', z.dif === antes.dif && z.fase['okay/' + dia.dif] === antes.fase['okay/' + dia.dif] && d.dias === 1 && await p.av('!__zen.naPartida'));
  ok('cartão do dia marca feito', await p.av(`document.getElementById('dia').classList.contains('feito')&&document.querySelectorAll('#dia-estado .cheia').length===3`)); await p.foto(S + 'd-menu1.png');
  const conta = await txt('des-conta'); await p.av('window.__v=1'); await p.recarregar(); await espera('!window.__v&&!!window.__zen'); ok('tudo volta ao reabrir', await txt('des-conta') === conta, conta);
}
const enche = n => p.av(`(()=>{const D=Zen.Desafios.D;D.feitos=Zen.Desafios.LISTA.slice(0,${n}).map(x=>x.id);D.sequencia=6;D.batidas=6;const S=__zen.S;for(const d of Zen.DIFS){S.feitas['okay/'+d]='1'.repeat(37)+'0'.repeat(13);for(let f=1;f<38;f++)S.melhor['okay/'+d+'/'+f]=[1,2,1,5,1,3][f%6]}document.querySelector('input[name=dif][value=medio]').click()})()`);
if (modo === 'premios') {
  await enche(30); for (const [s, e, dif, f, tema] of [['jade', 'torre', 'facil', 3], ['marmore', 'bacia', 'facil', 12], ['ambar', 'tsuru', 'medio', 33], ['marmore', 'tsuru', 'facil', 2, 'noite']]) {
    if (tema) await p.av(`document.querySelector('input[name=tema][value=${tema}]').click()`);
    await toca('#abre-desafios'); await toca('input[value=premios]+span'); await toca(`#premios-seixo .${s}`); await toca(`#premios-enfeite .${e}`); if (s === 'jade') await p.foto(S + 'd-premios.png'); await toca('#desafios [type=submit]');
    const d = await des(); ok(`escolheu ${s} e ${e}`, d.seixo === s && d.enfeite === e); await p.av(`document.querySelector('input[name=dif][value=${dif}]').click();__zen.entrar(${f})`); await dorme(1700); await p.foto(S + `d-${s}-${e}.png`); await toca('#partida [data-acao=inicio]'); await dorme(800);
  }
}
if (modo === 'telas') {
  await enche(9); await dorme(300); await p.av('scrollTo(0,0)'); await p.foto(S + 'd-menu.png'); await toca('#abre-desafios'); await p.foto(S + 'd-lista.png');
  await toca('input[value=premios]+span'); ok('prêmio travado não se escolhe', await p.av(`document.querySelector('#premios-seixo .ambar').closest('button').disabled&&!document.querySelector('#premios-seixo .jade').closest('button').disabled`));
  const larg = `(()=>{const f=document.getElementById('desafios'),r=f.getBoundingClientRect(),b=f.querySelector('[type=submit]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&b.bottom<=innerHeight&&b.top>0&&f.querySelector('.rola').clientHeight>90&&f.querySelector('.rola').scrollWidth<=f.querySelector('.rola').clientWidth+1})()`;
  for (const [w, h] of [[390, 844], [320, 568], [844, 390], [1280, 760]]) { await p.vp(w, h); await dorme(500); ok(`janela cabe em ${w}x${h}`, await p.av(larg)); if (w === 1280 || w === 844) await p.foto(S + `d-janela-${w}.png`); }
  ok('letras legíveis (14 ou mais)', await p.av(`[...document.querySelectorAll('#desafios *,.extras *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&!e.closest('.so-leitor')&&!e.classList.contains('so-leitor')).every(e=>parseFloat(getComputedStyle(e).fontSize)>=14)`));
  await toca('#desafios [type=submit]'); await dorme(300); await p.foto(S + 'd-pc.png'); await p.vp(320, 568); await dorme(400); ok('menu sem rolagem lateral em 320', await p.av('document.documentElement.scrollWidth<=320&&document.getElementById("inicio").scrollWidth<=320'));
}
console.log(modo, falhas ? falhas + ' FALHAS' : 'CERTO', 'erros:', p.erros.slice(0, 3).join('\n').slice(0, 900) || 'nenhum'); p.fim();
