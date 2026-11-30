import type { Discipline } from '../types';
import { phase as f1 } from './f1';
import { phase as f2 } from './f2';
import { phase as f3 } from './f3';
import { phase as f4 } from './f4';
import { phase as f5 } from './f5';
import { phase as f6 } from './f6';
import { mission } from './missao';

export const discipline: Discipline = {
  id: 'solucao-problemas',
  title: 'Solução de Problemas',
  tagline: 'Investigue, meça e resolva problemas reais de produção com método.',
  color: 'coral',
  icon: 'wrench',
  level: 'base',
  phases: [f1, f2, f3, f4, f5, f6],
  mission,
};
