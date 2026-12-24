// Regras da Mesa dos Dragões. Três rodadas, cada uma em três partes:
//   1 Acordar: bata no gongo        2 Ninhos: prenda 3 bolas        3 Duelo: 3 bolas soltas, acerte a boca do dragão
// Brasa (x1 a x4) multiplica tudo: letras F-O-G-O e as 4 escamas aumentam. Uma rampa antes da boca faz a mordida valer 2.
// Arena (rampas de metal): 4 golpes derrubam o dragão alado; as 3 armas dão ao guerreiro um golpe que vale 2. Derrubar o
// alado dá bola extra (uma vez a cada 3) e faz o próximo golpe na boca valer 2 (até 40 segundos); ele volta mais resistente.
// Mesma forma de regras/conexoes.js (o controle do jogo serve às duas mesas). Aqui não há física nem desenho.
import { TECLAS, LETRAS, ALVOS, PORTAS, NINHOS, COMETA } from './layout.js';

export const FASES = [{ nome: 'ACORDE O DRAGÃO' }, { nome: 'NINHOS' }, { nome: 'DUELO' }];
export const MUSICA = f => [1, 3, 5][f];                   // que parte da trilha toca em cada etapa
export const RODADAS = [                                    // aberta/fechada: segundos da boca do dragão no duelo (0 = sempre aberta)
  { gongo: 3, vida: 3, aberta: 0, fechada: 0 }, { gongo: 4, vida: 5, aberta: 6, fechada: 4 }, { gongo: 5, vida: 7, aberta: 4.5, fechada: 6 },
];
const CAMINHOS = { costas: ['SUBIU PARA A ARENA', 8000], cauda: ['SUBIU PARA A ARENA', 8000], volta: ['VOLTA DO CASTELO', 6000] };
const T_COMBO = 6, T_BRASA = 25, T_FORTE = 15, T_ALADO = 40, ARMAS = ALVOS.filter(a => a.grupo === 'armas'), fmt = n => Math.round(n).toLocaleString('pt-BR');

export function criarConexoes(saida) {
  const limpo = () => ({ vinil: 1, tVinil: 0, combo: 0, tCombo: 0, ultimo: '', show: 0, batidas: 0, forte: 0 });
  const C = Object.assign(limpo(), { fase: 0, nivel: 1, feitos: 0, ninhos: [false, false, false], tBoca: 0, venceu: 0, feito: {}, alados: 0, golpe: false });
  const rodada = () => { const q = RODADAS[Math.min(2, C.nivel - 1)], a = Math.max(0, C.nivel - 3); return a ? { ...q, vida: Math.min(12, q.vida + a), aberta: Math.max(3, q.aberta - a * .4) } : q; }, alvoDaFase = () => C.fase === 0 ? rodada().gongo : C.fase === 1 ? 3 : rodada().vida;
  const apagar = (lista, campo) => lista.forEach(x => { x[campo] = false; });
  const pontuar = n => { const v = n * C.vinil; saida.pontuar(v); return v; };
  function aplicar() { PORTAS.boca.aberta = C.fase === 2 && C.tBoca >= 0; NINHOS.forEach((n, i) => { PORTAS[n.nome].aberta = C.fase === 1 && !C.ninhos[i]; }); }
  function zerar() { Object.assign(C, limpo(), { fase: 0, nivel: 1, feitos: 0, ninhos: [false, false, false], tBoca: 0, venceu: 0, alados: 0, golpe: false }); Object.assign(COMETA, { vivo: true, batidas: 0, precisa: 4 }); apagar(TECLAS, 'acesa'); apagar(LETRAS, 'acesa'); apagar(ALVOS, 'aceso'); aplicar(); saida.fase(0, 1); }
  // bola perdida: missão, ninhos e mordidas ficam guardados; a brasa e o combo esfriam
  function perdeuBola() { Object.assign(C, limpo()); if (C.fase === 2) C.tBoca = 0; aplicar(); }
  function irPara(f) { C.fase = f; C.feitos = 0; C.tBoca = 0; if (f === 1) C.ninhos = [false, false, false]; aplicar(); saida.fase(f, C.nivel); }
  function brasa() { const antes = C.vinil; C.vinil = Math.min(4, C.vinil + 1); C.tVinil = T_BRASA; return C.vinil > antes ? `BRASA x${C.vinil}` : 'BRASA NO MÁXIMO'; }

  function alvo(a) {
    if (a.grupo === 'armas') {
      pontuar(3000); if (a.aceso || C.golpe) return; a.aceso = true;
      if (ARMAS.every(x => x.aceso)) { C.golpe = true; saida.efeito('missao'); saida.msg('GUERREIRO ARMADO!\nPRÓXIMO GOLPE x2', 1.6); } else saida.msg(['ESPADA', 'ESCUDO', 'LANÇA'][a.i], .8);
      return;
    }
    const v = pontuar(2500);
    if (C.fase === 0) {
      C.feitos++; saida.efeito('missao');
      if (C.feitos >= alvoDaFase()) { const p = v + pontuar(20000 * C.nivel); irPara(1); saida.msg(`O DRAGÃO ACORDOU!\n${fmt(p)}\nPRENDA 3 BOLAS`, 2.6); }
      else saida.msg(`ESCUDO ${C.feitos}/${alvoDaFase()}`, .9);
    } else if (C.fase === 2) { C.tBoca = 0; aplicar(); saida.msg('A BOCA ABRIU!', 1); }      // no duelo, o gongo reabre a boca na hora
  }
  function ninho(n) {
    if (C.fase !== 1 || C.ninhos[n.i]) return;
    C.ninhos[n.i] = true; C.feitos++; const v = pontuar(15000 * C.feitos); aplicar(); saida.efeito('missao');
    if (C.feitos < 3) { saida.bolaExtra(1); saida.salvar(8); saida.msg(`BOLA PRESA ${C.feitos}/3\n${fmt(v)}`, 1.6); return; }
    irPara(2); saida.salvar(14); saida.soltarNinhos(); saida.msg(`DUELO!\n3 BOLAS\nACERTE A BOCA`, 2.6);
  }
  function boca() {
    if (C.fase !== 2) return;
    const n = C.forte > 0 ? 2 : 1; C.forte = 0; C.feitos = Math.min(alvoDaFase(), C.feitos + n);
    const v = pontuar(25000 * Math.min(3, C.nivel) * n); saida.efeito('missao');
    if (C.feitos < alvoDaFase()) { saida.msg(`${n > 1 ? 'GOLPE EM DOBRO!' : 'NA BOCA!'}\n${fmt(v)}\nVIDA ${alvoDaFase() - C.feitos}`, 1.6); return; }
    const r = C.nivel, p = v + pontuar(r >= 3 ? 1000000 : 150000 * r); C.venceu++; C.nivel++; saida.explodir(); irPara(0);
    saida.msg(r >= 3 ? `DRAGÃO VENCIDO!\n${fmt(p)}\nELE VOLTA MAIS FORTE` : `RODADA ${r} VENCIDA!\n${fmt(p)}\nRODADA ${r + 1}`, 3);
  }
  // bola no dragão alado, lá na arena
  function cometa() {
    if (!COMETA.vivo) return;
    const n = C.golpe ? 2 : 1; if (C.golpe) { C.golpe = false; apagar(ARMAS, 'aceso'); }
    COMETA.batidas += n; const v = pontuar(10000 * n);
    if (COMETA.batidas < COMETA.precisa) { saida.msg(`${n > 1 ? 'GOLPE DO GUERREIRO!' : 'ACERTOU O DRAGÃO!'}\n${fmt(v)}\nFALTAM ${COMETA.precisa - COMETA.batidas}`, 1.2); return; }
    C.alados++; COMETA.vivo = false; COMETA.precisa = Math.min(8, 4 + C.alados); C.forte = T_ALADO; saida.alado(22); const extra = C.alados % 3 === 1; if (extra) { saida.bolaExtra(1); saida.salvar(12); }
    saida.msg(`DRAGÃO ABATIDO!\n${fmt(v + pontuar(60000 * Math.min(4, C.alados)))}\n${extra ? 'BOLA EXTRA' : 'PRÓXIMO GOLPE x2'}`, 2.6);
  }
  function caminho(nome) {
    const info = CAMINHOS[nome]; if (!info) return;
    if (C.tCombo <= 0) C.combo = 1; else if (nome !== C.ultimo) C.combo = Math.min(6, C.combo + 1);
    C.tCombo = T_COMBO; C.ultimo = nome; const v = pontuar(info[1] * C.combo); let aviso = '';
    if (nome !== 'volta' && C.fase === 2) { C.forte = Math.max(C.forte, T_FORTE); aviso = '\nPRÓXIMO GOLPE x2'; }
    saida.efeito('caminho', nome, C.combo); saida.msg(`${C.combo > 1 ? `COMBO x${C.combo}!` : info[0]}\n${fmt(v)}${aviso}`, 1.4);
  }
  function tecla(t) { pontuar(1500); if (t.acesa) return; t.acesa = true; if (!TECLAS.every(x => x.acesa)) return; apagar(TECLAS, 'acesa'); saida.salvar(10); saida.msg(`ESCAMAS!\n${fmt(pontuar(12000))}\n${brasa()}`, 1.8); }
  function letra(l) { pontuar(500); if (l.acesa) return; l.acesa = true; if (!LETRAS.every(x => x.acesa)) return; apagar(LETRAS, 'acesa'); saida.salvar(8); saida.msg(`F-O-G-O!\n${fmt(pontuar(8000))}\n${brasa()}`, 1.8); }
  const bumper = () => { pontuar(250); C.batidas++; }, catraca = () => pontuar(150);
  function girarLetras(lado) { const n = LETRAS.length, a = LETRAS.map(l => l.acesa), k = lado === 'E' ? 1 : n - 1; LETRAS.forEach((l, i) => { l.acesa = a[(i + k) % n]; }); }
  function passar(dt) {
    if (C.tCombo > 0 && (C.tCombo -= dt) <= 0) C.combo = C.tCombo = 0;
    if (C.vinil > 1 && (C.tVinil -= dt) <= 0) { C.vinil--; C.tVinil = T_BRASA; }
    if (C.forte > 0) C.forte = Math.max(0, C.forte - dt);
    // tBoca >= 0: aberta há tantos segundos; negativo: falta isso para reabrir
    if (C.fase === 2 && rodada().aberta) { C.tBoca += dt; if (C.tBoca > rodada().aberta) C.tBoca = -rodada().fechada; }
    aplicar();
  }
  // luz das setas e peças: 0 apagada, 1 acesa, 2 é a que vale agora
  function luz(nome) { if (nome === 'gongo') return C.fase === 0 || (C.fase === 2 && !PORTAS.boca.aberta) ? 2 : 1; if (nome.startsWith('arma')) return C.golpe || ARMAS[+nome[4]].aceso ? 2 : 1; if (nome === 'boca') return PORTAS.boca.aberta ? 2 : 0; if (nome.startsWith('ninho')) return C.ninhos[+nome[5]] && C.fase === 1 ? 1 : PORTAS[nome].aberta ? 2 : 0; return C.fase === 2 && nome !== 'volta' && !C.forte ? 2 : 1; }
  const dica = () => C.fase === 0 ? `Bata no escudo (${C.feitos}/${alvoDaFase()})` : C.fase === 1 ? `Prenda bolas nos ninhos (${C.feitos}/3)` : PORTAS.boca.aberta ? `Acerte a boca (${C.feitos}/${alvoDaFase()})` : 'Bata no escudo para abrir a boca';
  Object.assign(C, { T_COMBO, T_SHOW: 1, zerar, perdeuBola, caminho, tecla, bumper, cometa, alvo, alta() {}, letra, catraca, girouNoVinil() {}, girarLetras, passar, luz, dica, ninho, boca, progresso: () => Math.min(1, C.feitos / alvoDaFase()) });
  aplicar(); return C;
}
