// Aparelho com fotos antigas guardadas: ao abrir o jogo novo, as velhas saem e a cena nova abre certa.   node troca.mjs
import { aba, dorme } from './aba.mjs'; const p = await aba('/jogos/ache-me-2d/index.html#manifest', { w: 390, h: 844, movel: true, dpr: 2 }), A = '__acheme'; await dorme(500);
await p.av(`(async()=>{const c=await caches.open('acheme-cenas-1');for(const n of ['sapo-casa.webp','sapo-casa-c.webp','mundo-coliseu.webp'])await c.put(new URL('cenas/'+n,location.href).href,new Response(new Blob(['velha'],{type:'image/webp'})));await c.put(new URL('cenas/biblio.webp',location.href).href,await fetch('cenas/biblio.webp'))})()`);
await p.cmd('Page.reload'); await dorme(2500); await p.av(`${A}.novoJogo('sapo-casa')`); await dorme(2500);
console.log(await p.av(`(async()=>JSON.stringify({aberta:${A}.cena.id,larg:${A}.foto.width,guardadas:(await(await caches.open('acheme-cenas-1')).keys()).map(r=>r.url.split('/').pop())}))()`), 'erros:', p.erros.join() || 'nenhum'); p.fim();
