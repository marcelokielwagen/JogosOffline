// Fabrica os sons numa tarefa paralela, enquanto a cena é montada.
import { gerar } from './receitas.js';
gerar(async () => {}).then(B => postMessage(B, Object.values(B).flat().map(c => c.buffer)));
