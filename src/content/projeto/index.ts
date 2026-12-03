/**
 * Projeto final integrador (conteúdo completo). Carregado só na rota `#/projeto` (chunk próprio)
 * e pelos scripts (`npm run validate`, `npm run verify-langs`). O mapa usa `./meta.ts`.
 */
import type { Project, ProjectStage } from './types';
import type { MissionLocalSpec } from '../types';
import { PROJECT_TITLE } from './meta';
import { e1 } from './e1';
import { e2 } from './e2';
import { e3 } from './e3';
import { e4 } from './e4';
import { e5 } from './e5';
import { e6 } from './e6';
import { e7 } from './e7';

export const project: Project = {
  id: 'projeto',
  title: PROJECT_TITLE,
  stages: [e1, e2, e3, e4, e5, e6, e7],
};

/** Etapas com código (formato de missão: id + params + result com modo local). */
export function codeStages(p: Project = project): (ProjectStage & { result: NonNullable<ProjectStage['result']> & { local: MissionLocalSpec } })[] {
  return p.stages.filter((s): s is ProjectStage & { result: NonNullable<ProjectStage['result']> } => !!s.result);
}

export type { Project, ProjectStage } from './types';
