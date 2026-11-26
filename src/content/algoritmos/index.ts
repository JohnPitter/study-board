import type { Discipline } from '../types';
import { phase as f1 } from './f1';
import { phase as f2 } from './f2';
import { phase as f3 } from './f3';
import { phase as f4 } from './f4';

export const discipline: Discipline = {
  id: 'algoritmos',
  title: 'Algoritmos e Estruturas de Dados',
  tagline: 'Escolha a estrutura certa e meça o custo de cada solução.',
  color: 'violet',
  icon: 'binary',
  phases: [f1, f2, f3, f4],
};
