import type { Discipline } from '../types';
import { phase as f1 } from './f1';
import { phase as f2 } from './f2';
import { phase as f3 } from './f3';
import { phase as f4 } from './f4';
import { phase as f5 } from './f5';
import { mission } from './missao';

export const discipline: Discipline = {
  id: 'jogo-de-cintura',
  title: 'Criatividade e Jogo de Cintura',
  tagline: 'Resolva o que não está no manual: criatividade aplicada, improviso responsável e conversas difíceis no dia a dia.',
  color: 'teal',
  icon: 'sparkles',
  level: 'transversal',
  phases: [f1, f2, f3, f4, f5],
  mission,
};
