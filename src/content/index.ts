/**
 * Registro central do conteúdo. NÃO edite para adicionar lições: cada fase vive
 * no seu próprio arquivo `src/content/<disciplina>/fN.ts`.
 */
import type { Challenge, Discipline, DisciplineLevel, Lesson, Phase } from './types';
import { discipline as pensamento } from './pensamento';
import { discipline as algoritmos } from './algoritmos';
import { discipline as systemDesign } from './system-design';
import { discipline as solucaoProblemas } from './solucao-problemas';
import { discipline as arquitetura } from './arquitetura';
import { discipline as lideranca } from './lideranca';
import { discipline as jogoDeCintura } from './jogo-de-cintura';
import { devDiscipline } from '../dev/fixture';
import { validateContent } from './validate';

/** Disciplinas na ordem recomendada da jornada. */
export const disciplines: Discipline[] = [
  pensamento,
  algoritmos,
  systemDesign,
  solucaoProblemas,
  arquitetura,
  lideranca,
  jogoDeCintura,
];

/** Nível da trilha (padrão `'base'` quando o `index.ts` da disciplina não define). */
export function levelOf(d: Discipline): DisciplineLevel {
  return d.level ?? 'base';
}

/** Nota mínima padrão de um desafio (%). */
export const DEFAULT_PASS_PERCENT = 70;

export type LessonRef = {
  discipline: Discipline;
  phase: Phase;
  lesson: Lesson;
  /** Índice da lição dentro da fase. */
  index: number;
};

export type PhaseRef = {
  discipline: Discipline;
  phase: Phase;
  /** Índice da fase dentro da disciplina. */
  index: number;
  /** Número exibido ("Fase 2"). */
  number: number;
};

const lessonIndex = new Map<string, LessonRef>();
const phaseIndex = new Map<string, PhaseRef>();

function indexDiscipline(discipline: Discipline) {
  discipline.phases.forEach((phase, pi) => {
    phaseIndex.set(phase.id, { discipline, phase, index: pi, number: pi + 1 });
    if (!isReady(phase)) return;
    phase.lessons.forEach((lesson, li) => {
      lessonIndex.set(lesson.id, { discipline, phase, lesson, index: li });
    });
  });
}

for (const discipline of disciplines) indexDiscipline(discipline);

// Só em `npm run dev`: disciplina de teste FORA de `disciplines` (não aparece no mapa,
// nos totais nem no validador), acessível por `#/c/dev-f1` e `#/l/dev-exercicios/1`.
if (import.meta.env?.DEV) indexDiscipline(devDiscipline);

/** A fase está liberada editorialmente (não é "em breve")? */
export function isReady(phase: Phase): boolean {
  return (phase.status ?? 'pronto') === 'pronto';
}

export function getDiscipline(id: string): Discipline | undefined {
  return disciplines.find((d) => d.id === id);
}

export function getPhase(id: string): PhaseRef | undefined {
  return phaseIndex.get(id);
}

export function getLesson(id: string): LessonRef | undefined {
  return lessonIndex.get(id);
}

/** Todas as lições jogáveis, na ordem da jornada. */
export function allLessons(): LessonRef[] {
  return [...lessonIndex.values()];
}

/** Todas as fases (inclusive "em breve"), na ordem da jornada. */
export function allPhases(): PhaseRef[] {
  return [...phaseIndex.values()];
}

/** Próxima lição na mesma fase, se existir. */
export function nextLessonInPhase(lessonId: string): Lesson | undefined {
  const ref = getLesson(lessonId);
  if (!ref) return undefined;
  return ref.phase.lessons[ref.index + 1];
}

/** Próxima fase PRONTA da mesma disciplina (pula "em breve"). */
export function nextReadyPhase(phaseId: string): Phase | undefined {
  const ref = getPhase(phaseId);
  if (!ref) return undefined;
  return ref.discipline.phases.slice(ref.index + 1).find(isReady);
}

/** Fase imediatamente seguinte (pronta ou não). */
export function nextPhase(phaseId: string): Phase | undefined {
  const ref = getPhase(phaseId);
  if (!ref) return undefined;
  return ref.discipline.phases[ref.index + 1];
}

export function passPercentOf(challenge: Challenge | undefined): number {
  return challenge?.passPercent ?? DEFAULT_PASS_PERCENT;
}

// Validação em desenvolvimento (no Node/tsx `import.meta.env` não existe).
if (import.meta.env?.DEV) {
  const issues = validateContent(disciplines);
  const errors = issues.filter((i) => i.level === 'error');
  if (errors.length) {
    console.error(`[study-board] ${errors.length} erro(s) de conteúdo:\n` + errors.map((e) => `- ${e.where}: ${e.message}`).join('\n'));
  }
}
