/**
 * Registro COMPLETO e síncrono do conteúdo (passos, visuais, questões).
 *
 * Só para scripts em Node (`npm run validate`, `scripts/gen-manifest.ts`).
 * O app NÃO importa este arquivo: ele usa o manifesto leve (`./index.ts`) e
 * carrega cada trilha sob demanda (`./chunks.ts`). Importar isto no app
 * re-empacota todo o conteúdo no chunk principal.
 *
 * Para adicionar uma trilha: importe aqui, registre em `./chunks.ts` e rode
 * `npm run manifest`.
 */
import type { Discipline } from './types';
import { discipline as pensamento } from './pensamento';
import { discipline as algoritmos } from './algoritmos';
import { discipline as systemDesign } from './system-design';
import { discipline as solucaoProblemas } from './solucao-problemas';
import { discipline as arquitetura } from './arquitetura';
import { discipline as lideranca } from './lideranca';
import { discipline as jogoDeCintura } from './jogo-de-cintura';

/** Disciplinas na ordem recomendada da jornada (a ordem do manifesto). */
export const disciplines: Discipline[] = [
  pensamento,
  algoritmos,
  systemDesign,
  solucaoProblemas,
  arquitetura,
  lideranca,
  jogoDeCintura,
];
