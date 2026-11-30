import type { Discipline } from '../types';
import { phase as f1 } from './f1';
import { phase as f2 } from './f2';
import { phase as f3 } from './f3';
import { phase as f4 } from './f4';
import { phase as f5 } from './f5';
import { mission } from './missao';

export const discipline: Discipline = {
  id: 'arquitetura',
  title: 'Arquitetura e Decisão',
  tagline: 'Decida com trade-offs explícitos, desenhe limites que aguentam mudança e evolua sistemas reais sem parar o negócio.',
  color: 'blue',
  icon: 'drafting-compass',
  level: 'staff',
  phases: [f1, f2, f3, f4, f5],
  mission,
};
