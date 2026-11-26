/**
 * Um chunk por trilha: cada entrada é um `import()` dinâmico, que o Vite separa
 * em `trilha-<id>-<hash>.js` (ver `manualChunks` em `vite.config.ts`).
 * As chaves precisam bater com os ids do manifesto (`npm run validate` confere).
 */
import type { Discipline } from './types';

export const contentLoaders: Record<string, () => Promise<Discipline>> = {
  pensamento: () => import('./pensamento').then((m) => m.discipline),
  algoritmos: () => import('./algoritmos').then((m) => m.discipline),
  'system-design': () => import('./system-design').then((m) => m.discipline),
  'solucao-problemas': () => import('./solucao-problemas').then((m) => m.discipline),
  arquitetura: () => import('./arquitetura').then((m) => m.discipline),
  lideranca: () => import('./lideranca').then((m) => m.discipline),
  'jogo-de-cintura': () => import('./jogo-de-cintura').then((m) => m.discipline),
};
