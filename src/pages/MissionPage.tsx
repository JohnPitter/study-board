import { Bot, Lock, LockOpen } from 'lucide-react';
import { getDiscipline, getPhase } from '../content';
import { useTrackPlayer } from '../content/loader';
import { useProgress } from '../lib/progress';
import { isChallengeUnlocked, isMissionUnlocked, missionGatePhase } from '../lib/unlock';
import { ContentStatus } from '../ui/ContentStatus';
import { NotFound, StateCard } from './common';

/**
 * Rota `#/m/:trilha` (Missão com IA). Leve no chunk principal: resolve trava e título
 * pelo manifesto e carrega a trilha + o player (onde mora o wizard da missão).
 */
export function MissionPage({ id }: { id: string }) {
  const p = useProgress();
  const d = getDiscipline(id);
  const open = !!d?.mission && isMissionUnlocked(p, d);
  const { state, retry } = useTrackPlayer(open ? d!.id : undefined);

  if (!d || !d.mission) return <NotFound what="Missão" />;
  if (!open) {
    const gate = missionGatePhase(d);
    const ref = gate ? getPhase(gate.id) : undefined;
    return (
      <StateCard icon={<Lock />} title="Missão com IA travada">
        <p>
          A <strong>{d.mission.title}</strong> abre quando você for aprovado(a) no desafio da{' '}
          <strong>Fase {ref?.number ?? 1} · {gate?.title}</strong> de {d.title}.
        </p>
        <div className="chip-row">
          {gate && isChallengeUnlocked(p, gate.id) ? (
            <a className="btn btn-primary" href={`#/c/${gate.id}`}>Ir para o desafio da Fase {ref?.number ?? 1}</a>
          ) : (
            <a className="btn btn-primary" href={`#/d/${d.id}`}>Ver a trilha</a>
          )}
          <a className="btn btn-ghost" href="#/progresso"><LockOpen aria-hidden="true" /> Modo livre</a>
        </div>
      </StateCard>
    );
  }
  if (state.status === 'ready') {
    const mission = state.discipline.mission;
    if (!mission) return <NotFound what="Missão" />;
    const { MissionView } = state.player;
    return <MissionView discipline={d} mission={mission} />;
  }
  return (
    <div className={`narrow tone-${d.color}`}>
      <section className="card challenge-card" aria-busy={state.status === 'loading'}>
        <div className="challenge-intro">
          <span className="label"><Bot aria-hidden="true" style={{ width: 13, height: 13, verticalAlign: '-2px' }} /> Missão com IA · {d.title}</span>
          <h1>{d.mission.title}</h1>
          <ContentStatus state={state} retry={retry} what="a missão" />
        </div>
      </section>
    </div>
  );
}
