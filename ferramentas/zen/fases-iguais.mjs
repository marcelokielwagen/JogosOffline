import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import vm from 'node:vm';
const R='C:/Users/Minhoca/Projetos/JogosOffline/jogos/zen/';const html=readFileSync(R+'index.html','utf8');
const n=html.match(/window\.Zen = \{[\s\S]*?\n\};/)[0];const c=vm.createContext({console,Math});c.window=c;vm.runInContext(n,c);vm.runInContext(readFileSync(R+'okay_game.js','utf8'),c);
const o=c.Zen.jogos.okay,h=createHash('sha256');let ok=0;for(const d of c.Zen.DIFS)for(let f=1;f<=50;f++){const F=o.gerar(d,f),s=o.simular(F,...F.mira);ok+=s.fim==='limpou';h.update(JSON.stringify([F,s.eventos,s.x,s.y]));}
console.log('ok',ok,'hash',h.digest('hex').slice(0,16));
