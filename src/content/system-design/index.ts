import type { Discipline } from '../types';
import { phase as f1 } from './f1';
import { phase as f2 } from './f2';
import { phase as f3 } from './f3';
import { phase as f4 } from './f4';
import { phase as f5 } from './f5';
import { phase as f6 } from './f6';
import { phase as f7 } from './f7';
import { phase as f8 } from './f8';
import { mission } from './missao';

export const discipline: Discipline = {
  id: 'system-design',
  title: 'System Design',
  tagline: 'Desenhe sistemas que aguentam milhões de pessoas sem cair.',
  color: 'orange',
  icon: 'network',
  phases: [f1, f2, f3, f4, f5, f6, f7, f8],
  mission,
};
