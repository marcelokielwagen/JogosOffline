// Mede o volume (pico e média) de cada efeito e de cada música, sem alto-falante: nada pode estourar nem sumir.   node sons.mjs
import { abrir, dorme } from '../nascente/nav.mjs';
const p = await abrir({ w: 390, h: 844, movel: true, url: '/jogos/ticos-crown/index.html#manifest' }), av = p.av; for (let k = 0; k < 60 && !await av('!!window.__pronto').catch(() => 0); k++) await dorme(200);
await p.toque(200, 400); await dorme(500);
console.log(await av(`(async()=>{const S=__tico.Som,a=S.ouvido(),d=new Float32Array(8192),out=[];const med=async ms=>{let pk=0,q=0,n=0;const f=performance.now()+ms;while(performance.now()<f){await new Promise(r=>setTimeout(r,60));a.getFloatTimeDomainData(d);for(const v of d){pk=Math.max(pk,Math.abs(v));q+=v*v;n++}}return pk.toFixed(2)+'/'+Math.sqrt(q/n).toFixed(3)};
S.musica(null);await new Promise(r=>setTimeout(r,900));out.push('vento '+await med(400));
for(const [k,...x] of [['clique'],['encaixe',1],['encaixe',5],['especial'],['explosao',true],['foguete'],['madeira'],['metal'],['gelo'],['moeda'],['pop'],['portao',true],['portao',false],['pino'],['buzina',2],['nao'],['uau'],['susto'],['estrela',1],['vitoria'],['derrota'],['corvo'],['trovao'],['combo',4],['pancada',8]]){S[k](...x);out.push(k+' '+await med(k==='vitoria'?1900:650));await new Promise(r=>setTimeout(r,k==='vitoria'?1500:250))}
for(const m of ['mapa','joias','resgate','saida','torre','pino','buraco','portoes']){S.musica(m);await new Promise(r=>setTimeout(r,1200));out.push('MÚSICA '+m+' '+await med(1700))}return out.join('\\n')})()`));
console.log('erros:', [...new Set(p.erros)].join('\n') || 'nenhum'); p.fim();
