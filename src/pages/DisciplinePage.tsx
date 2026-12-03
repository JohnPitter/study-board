import { useEffect } from 'react';
import { ArrowRight, Check, ChevronRight, Circle, CircleDot, Clock, Lock, Trophy } from 'lucide-react';
import { getDiscipline, getPhase, isReady, passPercentOf } from '../content';
import { prefetchDiscipline } from '../content/loader';
import { useProgress } from '../lib/progress';
import { disciplineTotals, isChallengeUnlocked, lockReason, phaseLessonsDone, phaseState } from '../lib/unlock';
import { getIcon } from '../ui/icons';
import { MissionLink } from '../ui/MissionLink';
import { PHASE_STATE_LABEL, PhaseDotContent } from '../ui/shell';
import { NotFound } from './common';

export function DisciplinePage({ id }: { id: string }) {
  const p = useProgress();
  const d = getDiscipline(id);
  useEffect(() => prefetchDiscipline(d?.id), [d?.id]);
  if (!d) return <NotFound what="Disciplina" />;
  const Icon = getIcon(d.icon);
  const t = disciplineTotals(p, d);

  return (
    <div className={`tone-${d.color}`}>
      <section className="card disc-hero">
        <span className="trail-icon" aria-hidden="true"><Icon /></span>
        <div className="grow">
          <nav className="crumbs" aria-label="Você está em"><a href="#/">Jornada</a><ChevronRight aria-hidden="true" /><span>Disciplina</span></nav>
          <h1>{d.title}</h1>
          <p className="muted">{d.tagline}</p>
        </div>
        <div style={{ minWidth: 200, display: 'grid', gap: 6 }}>
          <span className="count">{t.lessonsDone}/{t.lessons} lições · {t.challengesPassed}/{t.challenges} desafios</span>
          <div className="bar tone"><div className="bar-fill" style={{ width: `${t.percent}%` }} /></div>
        </div>
      </section>

      <div className="phase-list">
        {d.phases.flatMap((ph, i) => {
          const st = phaseState(p, ph.id);
          const ready = isReady(ph);
          const done = phaseLessonsDone(p, ph);
          const ch = p.challenges[ph.id];
          const challengeOpen = isChallengeUnlocked(p, ph.id);
          const reason = st === 'locked' ? lockReason(p, ph.id) : undefined;
          const blocker = reason?.blocker ? getPhase(reason.blocker.id) : undefined;
          const block = (
            <section key={ph.id} id={ph.id} className={`card phase-block st-${st}`}>
              <div className="phase-block-head">
                <span className="trail-dot"><PhaseDotContent state={st} number={i + 1} /></span>
                <div className="grow">
                  <span className="trail-state">Fase {i + 1} · {PHASE_STATE_LABEL[st]}</span>
                  <h3>{ph.title}</h3>
                  <p>{ph.summary}</p>
                </div>
                {ready && <span className="count">{done}/{ph.lessons.length}</span>}
              </div>

              {ready && (
                <div className="phase-body">
                  {st === 'locked' && blocker && (
                    <div className="locked-note">
                      <Lock aria-hidden="true" />
                      <span>Passe no desafio da <strong>Fase {blocker.number} · {blocker.phase.title}</strong> para abrir.</span>
                    </div>
                  )}
                  {ph.lessons.map((l) => {
                    const ld = p.lessons[l.id]?.done;
                    const started = (p.lessons[l.id]?.lastStep ?? 0) > 0;
                    const content = (
                      <>
                        {ld ? <Check aria-hidden="true" /> : st === 'locked' ? <Lock aria-hidden="true" /> : started ? <CircleDot aria-hidden="true" /> : <Circle aria-hidden="true" />}
                        <span className="grow">
                          <div className="t">{l.title}</div>
                          <div className="s">{l.summary}</div>
                        </span>
                        <span className="pill"><Clock aria-hidden="true" />{l.minutes} min</span>
                      </>
                    );
                    return st === 'locked' ? (
                      <div key={l.id} className="lesson-row is-disabled">{content}</div>
                    ) : (
                      <a key={l.id} className={`lesson-row${ld ? ' is-done' : ''}`} href={`#/l/${l.id}/${ld ? 1 : (p.lessons[l.id]?.lastStep ?? 0) + 1}`}>
                        {content}
                      </a>
                    );
                  })}
                  {ph.challenge && (
                    challengeOpen ? (
                      <a className="lesson-row is-challenge" href={`#/c/${ph.id}`}>
                        {ch?.passed ? <Check aria-hidden="true" /> : <Trophy aria-hidden="true" />}
                        <span className="grow">
                          <div className="t">{ph.challenge.title}</div>
                          <div className="s">
                            {ph.challenge.questionCount} {ph.challenge.questionCount === 1 ? 'questão' : 'questões'} · passa com {passPercentOf(ph.challenge)}%
                            {ch ? ` · melhor nota ${ch.best}% em ${ch.attempts} tentativa${ch.attempts === 1 ? '' : 's'}` : ''}
                          </div>
                        </span>
                        <ArrowRight aria-hidden="true" />
                      </a>
                    ) : (
                      <div className="lesson-row is-challenge is-disabled">
                        <Lock aria-hidden="true" />
                        <span className="grow">
                          <div className="t">{ph.challenge.title}</div>
                          <div className="s">Conclua as {ph.lessons.length} lições para liberar.</div>
                        </span>
                      </div>
                    )
                  )}
                </div>
              )}
            </section>
          );
          // A Missão com IA entra logo depois da fase que a destrava (a primeira pronta).
          if (d.mission && ready && d.phases.findIndex(isReady) === i) {
            return [
              block,
              <section key="missao" id="missao" className="card phase-block is-mission" aria-label="Missão com IA">
                <MissionLink d={d} p={p} variant="row" />
                <p>{d.mission.summary}</p>
              </section>,
            ];
          }
          return [block];
        })}
      </div>
    </div>
  );
}
