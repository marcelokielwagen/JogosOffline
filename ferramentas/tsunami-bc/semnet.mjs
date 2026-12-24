// Sem internet de verdade: guarda tudo na 1ª visita, corta a rede e abre o jogo de novo.  RAIZ=<cópia> node semnet.mjs
import { abrir, dorme } from './nav.mjs'; const p = await abrir({ w: 390, h: 844, movel: true, dpr: 1 });
const c = await p.av("(async()=>{const r=navigator.serviceWorker.controller?0:await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;return (await caches.keys()).join()})()"); console.log('guardado em', c); await dorme(1500);
await p.cmd('Network.enable'); await p.cmd('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 }); await p.recarregar(); await dorme(1500);
let ok; for (let i = 0; i < 120 && !ok; i++) { await dorme(400); ok = await p.av('!!(window.jogo&&!document.getElementById("bComecar").hidden)').catch(() => 0); }
console.log('abriu sem internet:', ok, await p.av("(()=>{jogo.pular();document.getElementById('bComecar').click();return {gente:jogo.povo.G.length,versao:document.body.innerText.match(/v\\d\\.\\d/)?.[0]}})()"), p.erros.slice(0, 3)); p.fim();
