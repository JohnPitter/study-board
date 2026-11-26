import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CircleCheck, CircleX, Clock, Map as MapIcon, Play, RotateCcw, Trophy } from 'lucide-react';
import { getPhase, isReady, nextPhase, passPercentOf } from '../content';
import { answerKey, recordChallenge, saveAnswer, useProgress } from '../lib/progress';
import type { AnswerValue } from '../lib/text';
import { AnswerReview, isAnswerCompatible } from '../ui/ExerciseViews';
import { isChallengeUnlocked } from '../lib/unlock';
import { QuestionView } from '../ui/QuestionView';
import { renderInline } from '../ui/RichText';
import { Crumbs, LockedScreen, NotFound } from './common';

type Stage = 'intro' | 'running' | 'result';

function ScoreRing({ percent, passed }: { percent: number; passed: boolean }) {
  const r = 62;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(percent));
    return () => cancelAnimationFrame(t);
  }, [percent]);
  return (
    <div className="score-ring" role="img" aria-label={`Nota ${percent}%`}>
      <svg viewBox="0 0 150 150">
        <circle cx="75" cy="75" r={r} className="track" fill="none" strokeWidth="14" />
        <circle
          cx="75"
          cy="75"
          r={r}
          className="val"
          fill="none"
          strokeWidth="14"
          strokeLinecap="round"
          stroke={passed ? 'var(--success)' : 'var(--danger)'}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
        />
      </svg>
      <span className="num">{percent}%</span>
    </div>
  );
}

function plain(s: string) {
  return s.replace(/\*\*|`/g, '');
}

export function ChallengePage({ id }: { id: string }) {
  const p = useProgress();
  const ref = getPhase(id);
  const [stage, setStage] = useState<Stage>('intro');
  const [attempt, setAttempt] = useState(0);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [values, setValues] = useState<(AnswerValue | undefined)[]>([]);
  const [answered, setAnswered] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setStage('intro');
    setIdx(0);
    setResults([]);
    setValues([]);
    setAnswered(false);
  }, [id]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [idx, stage]);

  if (!ref || !ref.phase.challenge) {
    if (ref && !isReady(ref.phase)) return <LockedScreen phaseId={id} target="challenge" />;
    return <NotFound what="Desafio" />;
  }
  if (!isChallengeUnlocked(p, id)) return <LockedScreen phaseId={id} target="challenge" />;

  const { discipline, phase, number } = ref;
  const ch = ref.phase.challenge;
  const n = ch.questions.length;
  const pass = passPercentOf(ch);
  const record = p.challenges[id];
  const correct = results.filter(Boolean).length;
  const ratio = n ? correct / n : 0;
  const percent = Math.round(ratio * 100);
  const passed = ratio * 100 >= pass;
  const next = nextPhase(id);

  const start = () => {
    setAttempt((a) => a + 1);
    setIdx(0);
    setResults([]);
    setValues([]);
    setAnswered(false);
    setStage('running');
  };

  const onAnswered = (ok: boolean, value: AnswerValue) => {
    setResults((r) => {
      const copy = [...r];
      copy[idx] = ok;
      return copy;
    });
    setValues((v) => {
      const copy = [...v];
      copy[idx] = value;
      return copy;
    });
    // Respostas escritas e decisões ficam no progresso (reaparecem na revisão).
    if (value.type === 'aberta' || value.type === 'cenario') saveAnswer(answerKey('desafio', id, idx), value, ok);
    setAnswered(true);
  };

  const advance = () => {
    if (idx < n - 1) {
      setIdx(idx + 1);
      setAnswered(false);
    } else {
      const finalCorrect = results.filter(Boolean).length;
      recordChallenge(id, finalCorrect / n, pass);
      setStage('result');
    }
  };

  return (
    <div className={`narrow tone-${discipline.color}`} ref={topRef} style={{ scrollMarginTop: 80 }}>
      <section className="card challenge-card">
        <div className="challenge-top">
          <Crumbs discipline={discipline} phase={phase} extra="Desafio" />
        </div>

        {stage === 'intro' && (
          <div className="challenge-intro">
            <span className="label">Desafio da fase {number}</span>
            <h1>{ch.title}</h1>
            <p>{renderInline(ch.intro)}</p>
            <div className="stat-row">
              <div className="stat"><span className="label">Questões</span><div className="v">{n}</div></div>
              <div className="stat"><span className="label">Para passar</span><div className="v">{pass}%</div></div>
              <div className="stat"><span className="label">Melhor nota</span><div className="v">{record ? `${record.best}%` : '—'}</div></div>
              <div className="stat"><span className="label">Tentativas</span><div className="v">{record?.attempts ?? 0}</div></div>
            </div>
            <p className="muted" style={{ fontSize: 14 }}>
              Uma questão por vez. Depois de responder você vê a explicação na hora. Pode tentar quantas vezes quiser; vale a melhor nota.
            </p>
            <div className="chip-row">
              <button type="button" className="btn btn-primary" onClick={start}>
                <Play aria-hidden="true" /> {record ? 'Tentar de novo' : 'Começar desafio'}
              </button>
              {record?.passed && <span className="pill tone tone-ok"><Trophy aria-hidden="true" /> Aprovado</span>}
            </div>
            {(() => {
              const saved = ch.questions.flatMap((q, i) => {
                if (q.type !== 'aberta' && q.type !== 'cenario') return [];
                const s = p.answers[answerKey('desafio', id, i)];
                return s && isAnswerCompatible(q, s.value) ? [{ q, i, s }] : [];
              });
              if (saved.length === 0) return null;
              return (
                <details className="ex-saved">
                  <summary>Suas últimas respostas escritas e decisões ({saved.length})</summary>
                  {saved.map(({ q, i, s }) => (
                    <div key={i} className="ex-saved-item">
                      <strong>{i + 1}. {plain(q.prompt)}</strong>
                      <span className="muted" style={{ fontSize: 12.5 }}>
                        {s.correct ? 'Contou como acerto' : 'Não contou como acerto'} · {new Date(s.at).toLocaleDateString('pt-BR')}
                      </span>
                      <AnswerReview question={q} value={s.value} />
                    </div>
                  ))}
                </details>
              );
            })()}
          </div>
        )}

        {stage === 'running' && (
          <div>
            <div className="challenge-progress">
              <div className="stepper-label">
                <span className="label">Questão {idx + 1} de {n}</span>
                <span className="count">{correct} acerto{correct === 1 ? '' : 's'}</span>
              </div>
              <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={n} aria-valuenow={idx + (answered ? 1 : 0)}>
                <div className="bar-fill" style={{ width: `${((idx + (answered ? 1 : 0)) / n) * 100}%` }} />
              </div>
            </div>
            <QuestionView key={`${attempt}-${idx}`} question={ch.questions[idx]} seed={`${id}-${idx}`} onAnswered={onAnswered} />
            {answered && (
              <div className="q-actions" style={{ marginTop: 16 }}>
                <button type="button" className="btn btn-primary" onClick={advance} autoFocus>
                  {idx < n - 1 ? 'Próxima questão' : 'Ver resultado'} <ArrowRight aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {stage === 'result' && (
          <div className="result">
            <span className="label">Resultado</span>
            <ScoreRing percent={percent} passed={passed} />
            <h1>{passed ? 'Aprovado(a)!' : 'Quase lá'}</h1>
            <p className="muted">
              Você acertou <strong>{correct} de {n}</strong>. {passed ? `A nota mínima era ${pass}%.` : `Para passar, precisa de ${pass}%. Revise as explicações e tente de novo.`}
            </p>
            {passed && next && (
              <p>
                {isReady(next) ? (
                  <>A <strong>Fase {number + 1} · {next.title}</strong> foi destravada.</>
                ) : (
                  <>A próxima fase, <strong>{next.title}</strong>, chega em breve.</>
                )}
              </p>
            )}
            <div className="done-actions">
              {passed && next && isReady(next) && next.lessons[0] && (
                <a className="btn btn-primary" href={`#/l/${next.lessons[0].id}/1`}>
                  Próxima fase <ArrowRight aria-hidden="true" />
                </a>
              )}
              {passed && next && !isReady(next) && (
                <button type="button" className="btn btn-primary" disabled>
                  <Clock aria-hidden="true" /> Próxima fase: em breve
                </button>
              )}
              <button type="button" className={`btn${passed ? '' : ' btn-primary'}`} onClick={start}>
                <RotateCcw aria-hidden="true" /> Tentar de novo
              </button>
              <a className="btn btn-ghost" href="#/"><MapIcon aria-hidden="true" /> Mapa</a>
            </div>
            <ul className="result-list" aria-label="Resumo das questões">
              {ch.questions.map((q, i) => {
                const v = values[i];
                const icon = results[i] ? <CircleCheck aria-label="acertou" /> : <CircleX aria-label="errou" />;
                if ((q.type === 'aberta' || q.type === 'cenario') && v) {
                  return (
                    <li key={i} className={results[i] ? 'ok' : 'bad'}>
                      {icon}
                      <details>
                        <summary>
                          {i + 1}. {plain(q.prompt)}
                          <span className="ex-review-tag">{q.type === 'aberta' ? 'ver sua resposta' : 'ver suas decisões'}</span>
                        </summary>
                        <AnswerReview question={q} value={v} />
                      </details>
                    </li>
                  );
                }
                return (
                  <li key={i} className={results[i] ? 'ok' : 'bad'}>
                    {icon}
                    <span>{i + 1}. {plain(q.prompt)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
