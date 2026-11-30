import type { Discipline } from '../types';
import { phase as f1 } from './f1';
import { phase as f2 } from './f2';
import { phase as f3 } from './f3';
import { phase as f4 } from './f4';
import { mission } from './missao';

export const discipline: Discipline = {
  id: 'pensamento',
  title: 'Pensamento de Programação',
  tagline: 'Aprenda a transformar problemas do dia a dia em passos que um computador entende.',
  color: 'green',
  icon: 'brain',
  level: 'base',
  phases: [f1, f2, f3, f4],
  mission,
};
