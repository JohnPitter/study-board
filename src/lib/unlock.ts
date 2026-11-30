/**
 * Regras de destrave (funções puras sobre o conteúdo + progresso).
 *
 * - A primeira fase PRONTA de cada disciplina começa aberta.
 * - Uma fase pronta seguinte abre quando o desafio da fase pronta anterior foi
 *   aprovado. Fases "em breve" são puladas na cadeia e nunca bloqueiam.
 * - Lições de uma fase aberta ficam todas abertas.
 * - O desafio abre quando todas as lições da fase foram concluídas.
 * - Modo livre destrava tudo.
 */
import { getLesson, getPhase, isReady, type DisciplineMeta as Discipline, type PhaseMeta as Phase } from '../content';
import type { Progress } from './progress';

export type PhaseState = 'soon' | 'locked' | 'available' | 'in-progress' | 'done';

export function isChallengePassed(p: Progress, phase: Phase): boolean {
  if (!phase.challenge) return phase.lessons.every((l) => p.lessons[l.id]?.done);
  return p.challenges[phase.id]?.passed === true;
}

/** Fase pronta anterior na mesma disciplina (a que bloqueia esta). */
export function previousReadyPhase(discipline: Discipline, phase: Phase): Phase | undefined {
  const idx = discipline.phases.findIndex((f) => f.id === phase.id);
  for (let i = idx - 1; i >= 0; i--) if (isReady(discipline.phases[i])) return discipline.phases[i];
  return undefined;
}

/** A fase está aberta pela cadeia (ignora modo livre)? */
function chainUnlocked(p: Progress, discipline: Discipline, phase: Phase): boolean {
  const prev = previousReadyPhase(discipline, phase);
  return !prev || isChallengePassed(p, prev);
}

export function isPhaseUnlocked(p: Progress, phaseId: string): boolean {
  const ref = getPhase(phaseId);
  if (!ref || !isReady(ref.phase)) return false;
  return p.freeMode || chainUnlocked(p, ref.discipline, ref.phase);
}

export function phaseLessonsDone(p: Progress, phase: Phase): number {
  return phase.lessons.filter((l) => p.lessons[l.id]?.done).length;
}

export function phaseState(p: Progress, phaseId: string): PhaseState {
  const ref = getPhase(phaseId);
  if (!ref || !isReady(ref.phase)) return 'soon';
  const { phase } = ref;
  if (isChallengePassed(p, phase)) return 'done';
  if (!isPhaseUnlocked(p, phaseId)) return 'locked';
  const touched =
    phase.lessons.some((l) => p.lessons[l.id]?.done || (p.lessons[l.id]?.lastStep ?? 0) > 0) ||
    (p.challenges[phase.id]?.attempts ?? 0) > 0 ||
    phase.lessons.some((l) => p.last?.lessonId === l.id);
  return touched ? 'in-progress' : 'available';
}

export function isLessonUnlocked(p: Progress, lessonId: string): boolean {
  const ref = getLesson(lessonId);
  return !!ref && isPhaseUnlocked(p, ref.phase.id);
}

export function isChallengeUnlocked(p: Progress, phaseId: string): boolean {
  const ref = getPhase(phaseId);
  if (!ref || !ref.phase.challenge || !isReady(ref.phase)) return false;
  if (p.freeMode) return true;
  return isPhaseUnlocked(p, phaseId) && phaseLessonsDone(p, ref.phase) === ref.phase.lessons.length;
}

/** O que falta para abrir a fase (texto para a tela "Fase travada"). */
export function lockReason(p: Progress, phaseId: string): { blocker?: Phase; missingLessons: string[] } {
  const ref = getPhase(phaseId);
  if (!ref) return { missingLessons: [] };
  const blocker = chainUnlocked(p, ref.discipline, ref.phase) ? undefined : previousReadyPhase(ref.discipline, ref.phase);
  const missingLessons = ref.phase.lessons.filter((l) => !p.lessons[l.id]?.done).map((l) => l.title);
  return { blocker, missingLessons };
}

/** Destino de "Continuar de onde parei". */
export function continueTarget(p: Progress, disciplines: Discipline[]): string | undefined {
  if (p.last && getLesson(p.last.lessonId) && isLessonUnlocked(p, p.last.lessonId)) {
    const ref = getLesson(p.last.lessonId)!;
    if (!p.lessons[ref.lesson.id]?.done) return `#/l/${ref.lesson.id}/${p.last.step + 1}`;
    // Lição concluída: segue para a próxima coisa da mesma fase.
    const next = ref.phase.lessons.find((l) => !p.lessons[l.id]?.done);
    if (next) return `#/l/${next.id}/1`;
    if (ref.phase.challenge && !isChallengePassed(p, ref.phase)) return `#/c/${ref.phase.id}`;
  }
  for (const d of disciplines) {
    for (const ph of d.phases) {
      const st = phaseState(p, ph.id);
      if (st !== 'available' && st !== 'in-progress') continue;
      const next = ph.lessons.find((l) => !p.lessons[l.id]?.done);
      if (next) return `#/l/${next.id}/${(p.lessons[next.id]?.lastStep ?? 0) + 1}`;
      if (ph.challenge) return `#/c/${ph.id}`;
    }
  }
  return undefined;
}

/** Link "principal" de uma fase no mapa (ou `undefined` se não clicável). */
export function phaseLink(p: Progress, discipline: Discipline, phase: Phase): string | undefined {
  const st = phaseState(p, phase.id);
  if (st === 'soon') return undefined;
  if (st === 'locked' || st === 'done') return `#/d/${discipline.id}`;
  const next = phase.lessons.find((l) => !p.lessons[l.id]?.done);
  if (next) return `#/l/${next.id}/${(p.lessons[next.id]?.lastStep ?? 0) + 1}`;
  return `#/c/${phase.id}`;
}

/** Totais para barras de progresso. */
export function totals(p: Progress, disciplines: Discipline[]) {
  let lessons = 0, lessonsDone = 0, challenges = 0, challengesPassed = 0;
  for (const d of disciplines) for (const ph of d.phases) {
    if (!isReady(ph)) continue;
    lessons += ph.lessons.length;
    lessonsDone += phaseLessonsDone(p, ph);
    if (ph.challenge) {
      challenges++;
      if (p.challenges[ph.id]?.passed) challengesPassed++;
    }
  }
  const all = lessons + challenges;
  return { lessons, lessonsDone, challenges, challengesPassed, percent: all ? Math.round(((lessonsDone + challengesPassed) / all) * 100) : 0 };
}

export function disciplineTotals(p: Progress, d: Discipline) {
  return totals(p, [d]);
}

/** Próximo passo depois de concluir uma lição (um único CTA no painel "Lição concluída"). */
export type LessonDoneCta =
  | { kind: 'lesson'; href: string; label: 'Próxima lição' | 'Lição pendente'; sub: string }
  | { kind: 'challenge'; href: string; label: string }
  | { kind: 'next-phase'; href: string; label: 'Próxima fase'; sub: string }
  | { kind: 'retake'; href: string; label: string };

export function lessonDoneCta(p: Progress, lessonId: string): LessonDoneCta | undefined {
  const ref = getLesson(lessonId);
  if (!ref) return undefined;
  const { phase, index } = ref;
  const pending = (l: { id: string }) => l.id !== lessonId && !p.lessons[l.id]?.done;

  // 1) Lição não feita da fase: primeiro as seguintes, depois as anteriores.
  const after = phase.lessons.slice(index + 1).find(pending);
  const before = after ? undefined : phase.lessons.slice(0, index).find(pending);
  const lesson = after ?? before;
  if (lesson) {
    return { kind: 'lesson', href: `#/l/${lesson.id}/1`, label: after ? 'Próxima lição' : 'Lição pendente', sub: lesson.title };
  }

  // 2) Desafio da fase ainda não aprovado.
  if (phase.challenge && isReady(phase) && !isChallengePassed(p, phase)) {
    if (!isChallengeUnlocked(p, phase.id)) return undefined;
    const tried = (p.challenges[phase.id]?.attempts ?? 0) > 0;
    return { kind: 'challenge', href: `#/c/${phase.id}`, label: tried ? 'Tentar o desafio de novo' : 'Fazer o desafio da fase' };
  }

  // 3) Fase vencida: próxima fase pronta da trilha (se aberta).
  const discipline = ref.discipline;
  const next = discipline.phases.slice(discipline.phases.indexOf(phase) + 1).find(isReady);
  if (next && isPhaseUnlocked(p, next.id)) {
    const first = next.lessons.find((l) => !p.lessons[l.id]?.done) ?? next.lessons[0];
    const href = first ? `#/l/${first.id}/1` : `#/d/${discipline.id}`;
    return { kind: 'next-phase', href, label: 'Próxima fase', sub: next.title };
  }

  // 4) Última fase da trilha: refazer o desafio.
  if (phase.challenge && isReady(phase)) return { kind: 'retake', href: `#/c/${phase.id}`, label: 'Refazer o desafio' };
  return undefined;
}

/* ---- Missão com IA ---- */

export type MissionState = 'locked' | 'available' | 'in-progress' | 'passed' | 'failed';

/** Fase cujo desafio abre a missão da trilha: a primeira fase pronta. */
export function missionGatePhase(d: Discipline): Phase | undefined {
  return d.phases.find(isReady);
}

/** A missão abre quando o desafio da primeira fase pronta foi aprovado (ou no modo livre). */
export function isMissionUnlocked(p: Progress, d: Discipline): boolean {
  if (!d.mission) return false;
  if (p.freeMode) return true;
  const gate = missionGatePhase(d);
  return !gate || isChallengePassed(p, gate);
}

export function missionState(p: Progress, d: Discipline): MissionState {
  if (!d.mission) return 'locked';
  const rec = p.missions[d.mission.id];
  if (rec?.passed) return 'passed';
  if (!isMissionUnlocked(p, d)) return 'locked';
  if (rec && rec.attempts > 0) return 'failed';
  if (rec?.seed) return 'in-progress';
  return 'available';
}
