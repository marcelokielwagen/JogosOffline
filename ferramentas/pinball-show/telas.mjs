// Tamanhos de tela: node telas.mjs pasta — celular pequeno, deitado e tablet; confere se nada passa da tela
import { abrir, dorme } from '../nascente/nav.mjs';
const pasta = process.argv[2], p = await abrir({ w: 340, h: 600, dpr: 2, movel: true, url: '/jogos/pinball-show/index.html?manifest&qualidade=3' });
for (let i = 0; i < 200 && !(await p.av('!!window.__pinball').catch(() => 0)); i++) await dorme(150);
await p.av('document.getElementById("jogar").click()');
for (const [n, w, h] of [['pequeno', 340, 600], ['deitado', 800, 380], ['tablet', 800, 1100]]) {
  await p.vp(w, h, true, 2); await dorme(1500); await p.foto(`${pasta}/tela-${n}.png`);
  console.log(n, JSON.stringify(await p.av(`(()=>{const q=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)};const o={painel:q('.painel'),mesa:q('.mesa'),cartao:q('.cartao-mesa')};{const c=__pinball.cena,v=c.camera.position.clone().set(-15,0,410).project(c.camera),r=document.querySelector('.tela3d').getBoundingClientRect();o.palhetaAte=Math.round(r.y+(1-v.y)/2*r.height);const k=o.cartao;o.livre=k[1]>=o.palhetaAte||k[2]<innerWidth/2-60}o.cabe=[o.painel,o.mesa,o.cartao].every(r=>r[0]>=0&&r[2]<=innerWidth&&r[3]<=innerHeight);return o})()`)));
}
console.log('erros:', p.erros.length ? [...new Set(p.erros)].slice(0, 3).join('|') : 'nenhum'); p.fim();
