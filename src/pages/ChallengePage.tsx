import { getPhase, isReady } from '../content';
import { findPhase, useTrackPlayer } from '../content/loader';
import { useProgress } from '../lib/progress';
import { isChallengeUnlocked } from '../lib/unlock';
import { ContentStatus } from '../ui/ContentStatus';
import { Crumbs, LockedScreen, NotFound } from './common';

/**
 * Rota `#/c/:faseId`. Resolve a fase pelo manifesto (trava, título) e carrega o
 * chunk da trilha com as questões; enquanto chega, mostra o card em "carregando".
 */
export function ChallengePage({ id }: { id: string }) {
  const p = useProgress();
  const ref = getPhase(id);
  const open = !!ref?.phase.challenge && isChallengeUnlocked(p, id);
  const { state, retry } = useTrackPlayer(open ? ref!.discipline.id : undefined);

  if (!ref || !ref.phase.challenge) {
    if (ref && !isReady(ref.phase)) return <LockedScreen phaseId={id} target="challenge" />;
    return <NotFound what="Desafio" />;
  }
  if (!open) return <LockedScreen phaseId={id} target="challenge" />;
  if (state.status === 'ready') {
    const challenge = findPhase(state.discipline, id)?.challenge;
    if (!challenge) return <NotFound what="Desafio" />;
    const { ChallengeView } = state.player;
    return <ChallengeView id={id} challenge={challenge} />;
  }
  return (
    <div className={`narrow tone-${ref.discipline.color}`}>
      <section className="card challenge-card" aria-busy={state.status === 'loading'}>
        <div className="challenge-top">
          <Crumbs discipline={ref.discipline} phase={ref.phase} extra="Desafio" />
        </div>
        <div className="challenge-intro">
          <span className="label">Desafio da fase {ref.number}</span>
          <h1>{ref.phase.challenge.title}</h1>
          <ContentStatus state={state} retry={retry} what="o desafio" />
        </div>
      </section>
    </div>
  );
}
