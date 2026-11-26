/**
 * Catálogo LEVE do conteúdo para o app: ids, títulos, fases, lições e contagens,
 * vindos do manifesto gerado (`manifest.generated.ts`). O conteúdo pesado de cada
 * trilha é carregado sob demanda por `./loader.ts`.
 *
 * NÃO edite para adicionar lições: cada fase vive em `src/content/<disciplina>/fN.ts`
 * e o manifesto é regenerado por `npm run manifest` (roda sozinho em dev/build/check).
 * Scripts que precisam do conteúdo completo e síncrono usam `./full.ts`.
 */
import type { DisciplineLevel } from './types';
import { manifest } from './manifest.generated';
import { DEFAULT_PASS_PERCENT, toMeta, type ChallengeMeta, type DisciplineMeta, type LessonMeta, type PhaseMeta } from './meta';
import { devDiscipline } from '../dev/fixture';

export { DEFAULT_PASS_PERCENT };
export type { ChallengeMeta, DisciplineMeta, LessonMeta, PhaseMeta };

/** Disciplinas na ordem recomendada da jornada. */
export const disciplines: DisciplineMeta[] = manifest;

/** Seções do mapa (e da página de desafios), na ordem da jornada. Nível sem trilhas não aparece. */
export const LEVELS: { level: DisciplineLevel; title: string; description: string }[] = [
  { level: 'base', title: 'Base', description: 'Os fundamentos técnicos: pensar como programador, algoritmos, desenho de sistemas e solução de problemas em produção.' },
  { level: 'senior', title: 'Sênior', description: 'Autonomia técnica de ponta a ponta.' },
  { level: 'staff', title: 'Staff e Principal', description: 'Decisões que atravessam times e anos: arquitetura, estratégia, escrita técnica e liderança sem cargo.' },
  { level: 'transversal', title: 'Transversal — para todos os níveis', description: 'Criatividade, improviso responsável e conversas difíceis: o que faz diferença em qualquer fase da carreira.' },
];

/** Nível da trilha. */
export function levelOf(d: DisciplineMeta): DisciplineLevel {
  return d.level;
}

export type LessonRef = {
  discipline: DisciplineMeta;
  phase: PhaseMeta;
  lesson: LessonMeta;
  /** Índice da lição dentro da fase. */
  index: number;
};

export type PhaseRef = {
  discipline: DisciplineMeta;
  phase: PhaseMeta;
  /** Índice da fase dentro da disciplina. */
  index: number;
  /** Número exibido ("Fase 2"). */
  number: number;
};

const lessonIndex = new Map<string, LessonRef>();
const phaseIndex = new Map<string, PhaseRef>();
const disciplineIndex = new Map<string, DisciplineMeta>();

function indexDiscipline(discipline: DisciplineMeta) {
  disciplineIndex.set(discipline.id, discipline);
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
// Em produção o bloco some (e o import do fixture com ele).
if (import.meta.env?.DEV) indexDiscipline(toMeta(devDiscipline));

/** A fase está liberada editorialmente (não é "em breve")? */
export function isReady(phase: { status?: string }): boolean {
  return (phase.status ?? 'pronto') === 'pronto';
}

/** Disciplina do mapa (não inclui o fixture de dev). */
export function getDiscipline(id: string): DisciplineMeta | undefined {
  return disciplines.find((d) => d.id === id);
}

/** Qualquer disciplina indexada (inclui o fixture de dev em `npm run dev`). */
export function getDisciplineMeta(id: string): DisciplineMeta | undefined {
  return disciplineIndex.get(id);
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
export function nextLessonInPhase(lessonId: string): LessonMeta | undefined {
  const ref = getLesson(lessonId);
  if (!ref) return undefined;
  return ref.phase.lessons[ref.index + 1];
}

/** Lição seguinte na jornada inteira (atravessa fases e trilhas). */
export function nextLessonInJourney(lessonId: string): LessonRef | undefined {
  const all = allLessons();
  const i = all.findIndex((r) => r.lesson.id === lessonId);
  return i >= 0 ? all[i + 1] : undefined;
}

/** Próxima fase PRONTA da mesma disciplina (pula "em breve"). */
export function nextReadyPhase(phaseId: string): PhaseMeta | undefined {
  const ref = getPhase(phaseId);
  if (!ref) return undefined;
  return ref.discipline.phases.slice(ref.index + 1).find(isReady);
}

/** Fase imediatamente seguinte (pronta ou não). */
export function nextPhase(phaseId: string): PhaseMeta | undefined {
  const ref = getPhase(phaseId);
  if (!ref) return undefined;
  return ref.discipline.phases[ref.index + 1];
}

export function passPercentOf(challenge: { passPercent?: number } | undefined): number {
  return challenge?.passPercent ?? DEFAULT_PASS_PERCENT;
}

/** Desafios de fase (fases prontas com desafio), na ordem da jornada. Não inclui o fixture. */
export function allChallenges(): (PhaseRef & { challenge: ChallengeMeta })[] {
  return allPhases().flatMap((r) =>
    r.phase.challenge && isReady(r.phase) && disciplines.includes(r.discipline) ? [{ ...r, challenge: r.phase.challenge }] : [],
  );
}
