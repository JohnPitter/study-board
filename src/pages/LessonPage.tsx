import { useEffect } from 'react';
import { CheckCheck, Clock, Gauge, ListOrdered } from 'lucide-react';
import { getLesson, nextLessonInJourney } from '../content';
import { findLesson, prefetchDiscipline, useTrackPlayer, type ContentState } from '../content/loader';
import { useProgress } from '../lib/progress';
import { isLessonUnlocked } from '../lib/unlock';
import { ContentStatus, SkeletonLines } from '../ui/ContentStatus';
import { CourseTree, useSidebarCollapsed } from '../ui/shell';
import { LockedScreen, NotFound } from './common';
/**
 * Rota `#/l/:id/:passo`. Resolve a lição pelo manifesto (título, trava) e carrega o
 * chunk da trilha; enquanto ele chega, mostra o mesmo layout com o palco em
 * "carregando" (ou o erro com "Tentar de novo").
 */
export function LessonPage({ id, step }: { id: string; step: number }) {
  const p = useProgress();
  const ref = getLesson(id);
  const unlocked = !!ref && isLessonUnlocked(p, id);
  const { state, retry } = useTrackPlayer(ref && unlocked ? ref.discipline.id : undefined);

  // Prefetch: trilha da próxima lição da jornada (pode ser a próxima trilha).
  useEffect(() => {
    if (state.status === 'ready') prefetchDiscipline(nextLessonInJourney(id)?.discipline.id);
  }, [id, state.status]);

  if (!ref) return <NotFound what="Lição" />;
  if (!unlocked) return <LockedScreen phaseId={ref.phase.id} target="phase" />;
  if (state.status === 'ready') {
    const lesson = findLesson(state.discipline, ref.phase.id, id);
    if (!lesson) return <NotFound what="Lição" />;
    const { LessonView } = state.player;
    return <LessonView id={id} step={step} lesson={lesson} />;
  }
  return <LessonLoading id={id} state={state} retry={retry} />;
}

export function LessonHead({ id }: { id: string }) {
  const p = useProgress();
  const { discipline, phase, lesson, index } = getLesson(id)!;
  const phaseNum = String(discipline.phases.indexOf(phase) + 1).padStart(2, '0');
  const total = lesson.stepCount;
  return (
    <header className="lesson-head">
      <div className="lesson-head-text">
        <nav className="crumbs" aria-label="Você está em">
          <a href={`#/d/${discipline.id}`}>{discipline.title}</a>
          <span aria-hidden="true">/</span>
          <span>{phaseNum}. {phase.title}</span>
          <span aria-hidden="true">/</span>
          <span>Lição {index + 1} de {phase.lessons.length}</span>
        </nav>
        <h1>{lesson.title}</h1>
        <p className="lesson-sub">{lesson.summary}</p>
      </div>
      <div className="pills">
        <span className="pill tone-orange tone"><Clock aria-hidden="true" />{lesson.minutes} min</span>
        <span className="pill tone-green tone"><Gauge aria-hidden="true" />{lesson.level}</span>
        <span className="pill tone-violet tone"><ListOrdered aria-hidden="true" />{total} {total === 1 ? 'passo' : 'passos'}</span>
        {p.lessons[id]?.done && <span className="pill tone tone-ok"><CheckCheck aria-hidden="true" />Concluída</span>}
      </div>
    </header>
  );
}

/** Mesmo layout da lição, com o palco e a coluna em estado de carregamento/erro. */
function LessonLoading({ id, state, retry }: { id: string; state: ContentState; retry: () => void }) {
  const collapsed = useSidebarCollapsed();
  const { discipline } = getLesson(id)!;
  return (
    <div className={`lesson-shell tone-${discipline.color}${collapsed ? ' is-collapsed' : ''}`} aria-busy={state.status === 'loading'}>
      <div className="lesson-tree">
        <CourseTree currentLesson={id} />
      </div>
      <div className="lesson-center">
        <div className="lesson-main">
          <LessonHead id={id} />
          <section className="stage" aria-label="Palco da lição">
            <div className="stage-canvas is-flat">
              <ContentStatus state={state} retry={retry} what="a lição" />
            </div>
          </section>
        </div>
      </div>
      <div className="lesson-side">
        <section className="card step-card">
          <SkeletonLines lines={7} />
        </section>
      </div>
    </div>
  );
}
