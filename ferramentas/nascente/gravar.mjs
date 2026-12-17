// Junta fases/mundo*.json com nomes, dicas e os mapas antigos (Fácil) e grava dentro do jogo, entre // <fases> e // </fases>.
// Também copia regras.js para dentro do jogo, entre // <regras> e // </regras>.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const NOMES = [
  'Primeiro fio d’água|A volta do morro|Dois vizinhos|Degraus de pedra|Pedras antigas|Escada de cascatas|O jardim de dentro|Encosta das oliveiras|O lagar e o pomar|A colheita',
  'Águas que se cruzam|Curvas gêmeas|Dois rios|O vale inteiro|Araucárias|Manhã sem horizonte|O pinhão e a brasa|Geada fina|Campos de cima|Quando a névoa abre',
  'O primeiro espelho|Eixos cansados|A muda de arroz|Sete patamares|O búfalo e o açude|Chuva mansa|Os degraus do avô|Bambuzal|Lua na água rasa|A grande escadaria',
  'A ponte sobre a sombra|Paredão de ferro|Vento no desfiladeiro|O arco natural|Barro e milho|Três travessias|A trilha do condor|Calor de pedra|O eco|Catedral vermelha',
  'Sede antiga|O parafuso d’água|Tamareiras|A caravana para|Poço fundo|Pátio de azulejos|Dunas que andam|A cisterna alta|Noite de estrelas|O coração do oásis',
  'Duas mãos|A primeira folha|Pedras penteadas|O lago das carpas|Musgo|A lanterna acesa|Ponte de madeira|Chuva de bordos|Silêncio da tarde|O mestre do jardim',
  'Doce e salgada|As salinas|Maré baixa|Casas brancas|O barco que espera|Falésia|Rede de pescador|Farol ao longe|Vento sul|A luz do farol',
  'Portas d’água|Sob as raízes|O degrau coberto|Cipós|A praça esquecida|Chuva na mata|Colunas caídas|A árvore-mãe|O altar verde|Cidade das águas',
  'Primeiro degelo|A fonte quente|Neve e vapor|Refúgio|As duas correntes|O passo alto|Morno|Gelo azul|A capela da encosta|Primavera no cume',
  'Terraço da lua|Glicínias|O lago suspenso|Jardim sem chão|Sete cascatas|Fio de prata|A torre das águas|Constelação|Antes da aurora|O jardim inteiro',
  // A, Vale da Primavera (25)
  'Primeiro broto|Orvalho no trevo|A trilha das margaridas|Dois regatos|Pétalas ao vento|O campo de papoulas|Colina das abelhas|A ponte de pedra|Camomila|Água que atravessa|O pomar em flor|Manhã de lavanda|Três nascentes|A clareira|Borboletas|O moinho de vento|Sob o cerejal|Patamares floridos|O córrego escondido|Tulipas|Pasto alto|A fonte do vale|Cercas de pedra|Todas as cores|Primavera inteira',
  // B, Jardim de Bambu e Névoa (25)
  'Orvalho na folha|O primeiro colmo|Névoa baixa|Caminho de seixos|A lanterna de pedra|Bambuzal ao amanhecer|Dois canais de madeira|A ponte de bambu|O eixo cansado|Pedras claras|Chá na varanda|Garças|Fio de seda|O tanque de musgo|Sob a névoa|Sino de vento|O jardim seco|Cortina de colmos|Aquecendo o dia|Gotas na teia|A casa de chá|Raízes e pedras|Caminho do mestre|Sol entre os colmos|Manhã inteira',
  // C, Oásis Dourado (25)
  'Primeira tamareira|Sol baixo|A comporta de barro|Sombra comprida|Areia dourada|Poço de pedra|Tamareiras ao vento|O barqueiro|Caravana ao entardecer|Jarros de barro|A casa de adobe|Brasa e sombra|Cisterna dourada|O arco de pedra|Figueira velha|Mercado de tapetes|Ribeira de junco|O caminho das cabras|Paredão de sol|Cântaro|Luz de cobre|Duas margens|O oásis que respira|Hora dourada|O último poço',
  // D, Terraços Celestes e Lago de Cristal (25)
  'Pedra polida|Primeiro terraço|Reflexo|Musgo e mármore|A escada de água|Lótus fechada|Lago de cristal|Névoa de prata|Degraus de luz|Água sobre a água|Jardim suspenso|A fonte branca|Sete lótus|Escadaria de cristal|Brisa no lago|O espelho|Ilhas de musgo|Cascata silenciosa|Meio-dia sem sombra|O terraço mais alto|Pétalas na água|Lua de dia|Antes do fim|Todas as águas|O lago inteiro',
].map(l => l.split('|'));
// dica da fase (uma linha), por mundo e posição
const DICAS = {
  0: ['Toque nas peças para girar e levar a água até os destinos', null, 'Uma bifurcação reparte a água em dois caminhos', 'A água desce os degraus, mas não sobe', 'As peças de pedra escura são fixas: construa em volta delas'],
  10: ['No sifão, uma água passa por baixo da outra sem misturar', 'As curvas gêmeas levam duas águas separadas na mesma peça'],
  20: ['Peça com cinta de ferro: o eixo emperrou e só dá meia-volta'],
  30: ['O aqueduto alto passa por cima. Use o botão dos andares para ver um de cada vez', 'Do alto, a água também pode cair para o canal de baixo'],
  40: ['Na queda, a água desce ao andar de baixo; no parafuso, ela sobe um andar'],
  50: ['Peças irmãs, com o mesmo símbolo, giram juntas'],
  60: ['Há duas águas. Cada destino mostra, na cor do anel, a água que espera'],
  70: ['Comporta: um toque abre ou fecha. As do mesmo símbolo mudam juntas'],
  80: ['Anel de duas cores: este destino quer as duas águas misturadas'],
  125: ['Peça com cinta de bambu: o eixo emperrou e só dá meia-volta', null, null, null, null, null, 'Peças irmãs, com o mesmo símbolo, giram juntas'],
  150: ['Comporta: um toque abre ou fecha. As do mesmo símbolo mudam juntas', null, null, null, null, null, null, null, null, 'Aqueduto alto: use o botão dos andares para ver um de cada vez'],
  175: ['Na queda, a água desce ao andar de baixo; no parafuso, ela sobe um andar'],
  90: ['Tudo o que você aprendeu, sob a lua'],
  100: ['Capítulo novo: o Vale da Primavera. Mais nascentes, mais destinos', null, null, null, null, null, null, 'Na ponte de pedra, uma água passa por cima da outra sem se misturar'],
};
// as 12 fases antigas viram o mapa Fácil de 12 das novas (posição nova: índice antigo)
export const ANTIGAS = [0, 1, 2, 3, 4, 7, 8, 10, 5, 6, 9, 11], NOVAS = [0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13];
const velhas = JSON.parse(readFileSync(new URL('antigas.json', import.meta.url), 'utf8'));
const linhas = []; let k = 0;
// capítulos E a L (200 níveis do boeiro, da torneira e da contenção): nomes combinados, dicas nos níveis que apresentam a novidade
const COISA = ["Fonte","Calha","Cântaro","Açude","Moinho","Cisterna","Aqueduto","Poço","Represa","Comporta","Bica","Tanque","Vertente","Canal","Chafariz","Nascedouro","Regato","Ribeira","Lagoa","Veio","Talha","Tina","Pia","Levada","Córrego","Brejo","Mina","Sulco"], LUGARES = ["da Colina","do Pomar","da Aldeia","do Pastor","das Videiras","do Alecrim","da Serra","do Moleiro","das Cabras","da Lavadeira","do Cedro","das Andorinhas","da Horta","do Vau","da Capela","das Pedras","do Aldeão","da Lenha","dos Ventos","do Salgueiro","da Madrugada","do Ferreiro","das Oliveiras","da Boiada","do Mercado"];
const extras = [], usados = new Set(), nomeNovo = (k, f) => { let n, t = 0; do { n = COISA[(f * 5 + k * 3 + t) % COISA.length] + " " + LUGARES[(f * 7 + k * 11 + (t >> 1)) % LUGARES.length]; t++; } while (usados.has(n)); usados.add(n); return n; };
DICAS[200] = ["Cada destino mostra a parte da água que pede. A água se divide igual nas bifurcações: 100% vira 50% e 50%", null, null, null, null, null, null, null, null, null, "A contenção (pedra escura com tanque) é fixa e segura parte da água"]; DICAS[225] = ["Torneira: toque para mudar a abertura (100%, 50% ou 25%)"]; DICAS[250] = ["Boeiro: a água que entra num sai no outro, em outro lugar do mapa. Os pares têm a mesma cor"]; DICAS[275] = ["Combine boeiros e torneiras para entregar a parte certa a cada destino"];
// capítulos M a AB (fases 401 a 800): listas próprias, para não mudar os nomes já publicados
const COISA2 = ['Fonte','Calha','Açude','Cisterna','Aqueduto','Poço','Represa','Bica','Tanque','Vertente','Canal','Chafariz','Regato','Ribeira','Lagoa','Veio','Levada','Córrego','Mina','Sulco','Remanso','Enseada','Cascata','Olho-d’água','Riacho','Espelho'], LUGARES2 = ['do Carvalho','da Figueira','do Ipê','da Jabuticaba','do Monjolo','da Porteira','do Curral','da Ladeira','do Mirante','da Garça','do Sabiá','da Coruja','do Luar','da Alvorada','do Entardecer','da Neblina','do Orvalho','da Ventania','do Rochedo','da Clareira','do Bosque','da Campina','do Tropeiro','da Rendeira','do Oleiro','da Tecelã','do Barqueiro','da Romaria','do Sino','da Lamparina'];
for (let i = 0, k = 0; k < 400; i++) { const j = (i * 323) % 780, n = COISA2[j % 26] + ' ' + LUGARES2[j / 26 | 0]; if (!usados.has(n)) { usados.add(n); extras.push(n); k++; } if (i > 5000) throw new Error('faltam nomes'); }
let prox = 0;
for (let m = 0; m < 38; m++) {
  if (m >= 10 && !existsSync(new URL(`fases/mundo${m + 1}.json`, import.meta.url))) break;
  const fs = JSON.parse(readFileSync(new URL(`fases/mundo${m + 1}.json`, import.meta.url), 'utf8')); if (m < 14 && fs.length !== NOMES[m].length) throw new Error('mundo ' + (m + 1) + ' com ' + fs.length);
  linhas.push(`  // mundo ${m + 1}`);
  fs.forEach((x, f) => { const o = { n: m < 14 ? NOMES[m][f] : m < 22 ? nomeNovo(m, f) : extras[prox++], m: x.m }; if (x.a) o.a = x.a; if (x.h) o.h = x.h; const d = (DICAS[m < 10 ? m * 10 : 100 + (m - 10) * 25] || [])[f] || (m >= 14 && f === 0 ? null : null); if (d) o.d = d; const v = NOVAS.indexOf(k); if (v >= 0) o.f = velhas[ANTIGAS[v]]; linhas.push('  ' + JSON.stringify(o) + ','); k++; });
}
const arq = new URL('../../jogos/nascente/index.html', import.meta.url); let h = readFileSync(arq, 'utf8');
const troca = (nome, txt) => { const a = h.indexOf(`// <${nome}>`), b = h.indexOf(`// </${nome}>`); if (a < 0 || b < 0) throw new Error('falta ' + nome); h = h.slice(0, a) + txt + h.slice(b + `// </${nome}>`.length); };
troca('fases', '// <fases>  (gravado por ferramentas/nascente/gravar.mjs; pode editar à mão)\nconst FASES = [\n' + linhas.join('\n') + '\n];\n// </fases>');
troca('regras', readFileSync(new URL('regras.js', import.meta.url), 'utf8').trim());
writeFileSync(arq, h); console.log('gravado', k, 'fases');
