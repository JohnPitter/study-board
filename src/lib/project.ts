/**
 * Estado do Projeto final (leve: só metadados + progresso; vai no chunk principal).
 *
 * Progresso no MESMO registro das missões (`Progress.missions`), sem campo novo no JSON:
 *  - `projeto`: a semente do projeto (uma só para as 7 etapas: o mundo é o mesmo);
 *  - `projeto-eN`: tentativas concluídas, melhor/última nota e se a etapa já passou.
 * Rascunho de cada etapa: `MISSION_DRAFT_PREFIX + 'projeto-eN'` (apagado no "Zerar progresso").
 *
 * Trava: a etapa N abre quando o desafio da Fase 1 (primeira fase pronta) da trilha da etapa
 * foi aprovado — a mesma regra da Missão com IA — ou no modo livre.
 */
import { getDiscipline, getPhase, type DisciplineMeta } from '../content';
import { PROJECT_STAGES, type ProjectStageMeta } from '../content/projeto/meta';
import { forgetMissions, recordMission, startMission, type Progress } from './progress';
import { isChallengePassed, missionGatePhase } from './unlock';

export const PROJECT_ID = 'projeto';

export type ProjectStageState = 'locked' | 'available' | 'passed' | 'failed';

export function projectSeed(p: Progress): string | undefined {
  return p.missions[PROJECT_ID]?.seed || undefined;
}

export function startProject(seed: string) {
  startMission(PROJECT_ID, seed);
}

/** Recomeça do zero com outra semente: apaga notas e rascunhos das 7 etapas. */
export function restartProject(seed: string) {
  forgetMissions([PROJECT_ID, ...PROJECT_STAGES.map((s) => s.id)], { id: PROJECT_ID, seed });
}

/** Registra a conclusão de uma etapa (nota 0..100). */
export function recordProjectStage(id: string, score: number, passed: boolean) {
  recordMission(id, score, passed);
}

export function stageTrack(s: ProjectStageMeta): DisciplineMeta | undefined {
  return getDiscipline(s.track);
}

/** Fase cujo desafio abre a etapa (a primeira fase pronta da trilha). */
export function stageGate(s: ProjectStageMeta) {
  const d = stageTrack(s);
  return d ? missionGatePhase(d) : undefined;
}

export function isStageUnlocked(p: Progress, s: ProjectStageMeta): boolean {
  if (p.freeMode) return true;
  const gate = stageGate(s);
  return !gate || isChallengePassed(p, gate);
}

export function stageState(p: Progress, s: ProjectStageMeta): ProjectStageState {
  const rec = p.missions[s.id];
  if (rec?.passed) return 'passed';
  if (!isStageUnlocked(p, s)) return 'locked';
  if (rec && rec.attempts > 0) return 'failed';
  return 'available';
}

export const STAGE_STATE_LABEL: Record<ProjectStageState, string> = {
  locked: 'Travada',
  available: 'Disponível',
  passed: 'Concluída',
  failed: 'Refazer',
};

/** O que falta para abrir a etapa (texto curto). */
export function stageLockText(s: ProjectStageMeta): string {
  const gate = stageGate(s);
  const ref = gate ? getPhase(gate.id) : undefined;
  const d = stageTrack(s);
  return `Abre ao passar no desafio da Fase ${ref?.number ?? 1} de ${d?.title ?? s.track}`;
}

export function projectSummary(p: Progress) {
  const states = PROJECT_STAGES.map((s) => stageState(p, s));
  const passed = states.filter((s) => s === 'passed').length;
  const open = states.filter((s) => s !== 'locked').length;
  const next = PROJECT_STAGES.find((_, i) => states[i] === 'available' || states[i] === 'failed');
  return { states, passed, open, total: PROJECT_STAGES.length, next, done: passed === PROJECT_STAGES.length, started: !!projectSeed(p) };
}
