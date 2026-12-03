/**
 * Questões de produção (não só reconhecimento):
 * - `aberta`: resposta escrita + resposta de referência + rubrica com autoavaliação.
 * - `cenario`: simulação com decisões encadeadas, feedback por decisão e desfecho.
 * Também exporta `AnswerReview`, usado na revisão do resultado do desafio.
 */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowRight, Check, CircleCheck, CircleX, Flag, MessageCircle, PenLine, RotateCcw, Route, Square, SquareCheck,
} from 'lucide-react';
import type { OpenQuestion, ScenarioQuestion, Visual } from '../content/types';
import { cleanMet, minCharsOf, passCriteriaOf, scenarioRange, walkScenario } from '../lib/exercises';
import type { AnswerValue, OpenAnswer, ScenarioAnswer } from '../lib/text';
import { QuestionCode } from './highlight';
import { useLang } from '../lib/progress';
import { renderInline } from './RichText';
import { MiniStage } from './visuals/Stage';
import '../styles/exercises.css';

const LETTERS = 'ABCDEFGH';

type CommonProps = {
  onAnswered?: (correct: boolean, value: AnswerValue) => void;
  compact?: boolean;
  /** Resposta salva para reabrir já respondida. */
  initial?: AnswerValue;
  /** Mostra "Refazer" depois de responder (lições e galeria; desafio não). */
  retryable?: boolean;
};

/**
 * Move o foco para `el` só se o foco se perdeu (o botão clicado sumiu) ou está dentro
 * da própria questão. Assim não rouba o foco do "Próxima questão" do desafio.
 */
function focusIfLost(el: HTMLElement | null, root: HTMLElement | null) {
  if (!el) return;
  const a = document.activeElement;
  if (!a || a === document.body || (root && root.contains(a))) el.focus();
}

const plural = (n: number, s: string, p = `${s}s`) => `${n} ${n === 1 ? s : p}`;

/* ------------------------------------------------------------------ */
/* aberta                                                              */
/* ------------------------------------------------------------------ */

type OpenStage = 'writing' | 'assessing' | 'done';

export function OpenView({ question: q, onAnswered, compact, initial, retryable }: CommonProps & { question: OpenQuestion }) {
  const lang = useLang();
  const init = initial?.type === 'aberta' ? initial : undefined;
  const [text, setText] = useState(init?.text ?? '');
  const [met, setMet] = useState<number[]>(init ? cleanMet(q, init.met) : []);
  const [stage, setStage] = useState<OpenStage>(init ? 'done' : 'writing');
  const reviewRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  const uid = useMemo(() => `ab-${Math.random().toString(36).slice(2, 8)}`, []);

  const min = minCharsOf(q);
  const need = passCriteriaOf(q);
  const total = q.rubric.length;
  const len = text.trim().length;
  const canSubmit = len >= min;
  const correct = met.length >= need;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (stage === 'assessing') focusIfLost(reviewRef.current, rootRef.current);
    if (stage === 'done') focusIfLost(resultRef.current, rootRef.current);
  }, [stage]);

  const submit = () => {
    if (stage === 'writing' && canSubmit) setStage('assessing');
  };
  const confirm = () => {
    if (stage !== 'assessing') return;
    const value: OpenAnswer = { type: 'aberta', text, met: cleanMet(q, met) };
    setStage('done');
    onAnswered?.(correct, value);
  };
  const retry = () => {
    setMet([]);
    setStage('writing');
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter = nova linha; Ctrl/Cmd+Enter = responder.
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      submit();
    }
  };
  const toggle = (i: number) => setMet((m) => (m.includes(i) ? m.filter((x) => x !== i) : [...m, i].sort((a, b) => a - b)));

  return (
    <div className={`question ex-open${compact ? ' is-compact' : ''}`} ref={rootRef}>
      <span className="label">Resposta escrita · rubrica</span>
      {q.context && q.context.length > 0 && (
        <div className="ex-context">
          {q.context.map((p, i) => <p key={i}>{renderInline(p)}</p>)}
        </div>
      )}
      <div className="q-prompt" id={`${uid}-prompt`}>{renderInline(q.prompt)}</div>
      {q.code && (
        <div className="q-code">
          <QuestionCode item={q} lang={lang} />
        </div>
      )}

      {stage === 'writing' ? (
        <div className="ex-write">
          <textarea
            className="ex-textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKey}
            placeholder={q.placeholder ?? 'Escreva sua resposta com suas palavras…'}
            aria-labelledby={`${uid}-prompt`}
            aria-describedby={`${uid}-count`}
            rows={compact ? 6 : 8}
          />
          <div className="ex-write-foot">
            <span id={`${uid}-count`} className={`ex-count${canSubmit ? ' is-ok' : ''}`}>
              {len} caractere{len === 1 ? '' : 's'}
              {canSubmit ? ' · pronto para responder' : ` · mínimo ${min} (faltam ${min - len})`}
            </span>
            <span className="ex-kbd-hint"><span className="kbd">Ctrl</span>+<span className="kbd">Enter</span> responde</span>
          </div>
          <div className="q-actions">
            <button type="button" className={`btn ${compact ? 'btn-sm ' : ''}btn-primary`} onClick={submit} disabled={!canSubmit}>
              <Check aria-hidden="true" /> Responder
            </button>
            {!canSubmit && <span className="muted" style={{ fontSize: 13 }}>Escreva pelo menos {min} caracteres.</span>}
          </div>
        </div>
      ) : (
        <>
          <div className="ex-compare" ref={reviewRef} tabIndex={-1} aria-label="Sua resposta e a resposta de referência">
            <section className="ex-panel">
              <span className="label"><PenLine aria-hidden="true" /> Sua resposta</span>
              <div className="ex-answer-text">{text}</div>
            </section>
            <section className="ex-panel is-ref">
              <span className="label"><Flag aria-hidden="true" /> Resposta de referência</span>
              <div className="ex-ref-text">
                {q.modelAnswer.map((p, i) => <p key={i}>{renderInline(p)}</p>)}
              </div>
            </section>
          </div>

          <fieldset className="ex-rubric" disabled={stage === 'done'}>
            <legend className="label">Rubrica · autoavaliação</legend>
            {stage === 'assessing' && (
              <p className="ex-honest">
                <strong>Seja honesto(a):</strong> marque só os critérios que a <strong>sua</strong> resposta, como está escrita
                acima, realmente atende — não o que você quis dizer. Ninguém mais vê esta marcação; ela serve para você enxergar o
                que ainda falta.
              </p>
            )}
            <ul className="ex-crit-list">
              {q.rubric.map((r, i) => {
                const on = met.includes(i);
                return (
                  <li key={i}>
                    <label className={`ex-crit${on ? ' is-on' : ''}${stage === 'done' ? (on ? ' is-met' : ' is-unmet') : ''}`}>
                      <input type="checkbox" checked={on} onChange={() => toggle(i)} />
                      <span className="ex-crit-box" aria-hidden="true">{on ? <SquareCheck /> : <Square />}</span>
                      <span className="ex-crit-text">
                        {renderInline(r.criterion)}
                        {r.hint && <small>{renderInline(r.hint)}</small>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {stage === 'assessing' && (
              <div className="q-actions">
                <button type="button" className={`btn ${compact ? 'btn-sm ' : ''}btn-primary`} onClick={confirm}>
                  <Check aria-hidden="true" /> Confirmar autoavaliação
                </button>
                <span className="muted" style={{ fontSize: 13 }}>
                  {met.length} de {total} marcado{met.length === 1 ? '' : 's'} · conta como acerto com {need} ou mais
                </span>
              </div>
            )}
          </fieldset>

          {stage === 'done' && (
            <div className={`q-feedback ${correct ? 'tone-ok' : 'tone-bad'}`} role="status" ref={resultRef} tabIndex={-1}>
              <div className="q-feedback-title">
                {correct ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
                {correct
                  ? `Boa! Sua resposta atendeu ${met.length} de ${total} critérios.`
                  : `Ainda não: ${met.length} de ${total} critérios (precisava de ${need}).`}
              </div>
              <div>{renderInline(q.explanation)}</div>
              {retryable && (
                <div className="q-actions" style={{ marginTop: 10 }}>
                  <button type="button" className="btn btn-sm" onClick={retry}>
                    <RotateCcw aria-hidden="true" /> Refazer (mantém seu texto)
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* cenario                                                             */
/* ------------------------------------------------------------------ */

function pointsTone(points: number): 'ok' | 'warn' | 'bad' {
  return points >= 3 ? 'ok' : points >= 1 ? 'warn' : 'bad';
}

function lastVisual(q: ScenarioQuestion, path: string[]): Visual | undefined {
  for (let i = path.length - 1; i >= 0; i--) {
    const v = q.nodes[path[i]]?.visual;
    if (v) return v;
  }
  return undefined;
}

function DecisionTrail({ q, path, picks }: { q: ScenarioQuestion; path: string[]; picks: number[] }) {
  if (picks.length === 0) return null;
  return (
    <ol className="sc-trail" aria-label="Decisões tomadas">
      {picks.map((pick, i) => {
        const node = q.nodes[path[i]];
        const c = node?.choices?.[pick];
        if (!c) return null;
        return (
          <li key={i} className={`tone-${pointsTone(c.points)}`}>
            <span className="sc-trail-n">{i + 1}</span>
            <span className="sc-trail-text">
              {node.speaker && <span className="sc-trail-who">{node.speaker}</span>}
              {renderInline(c.label)}
            </span>
            <span className="pill tone sc-pts">+{c.points}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function ScenarioView({ question: q, onAnswered, compact, initial, retryable }: CommonProps & { question: ScenarioQuestion }) {
  const initPicks = useMemo(() => {
    if (initial?.type !== 'cenario') return [];
    const w = walkScenario(q, initial.picks);
    return w?.ended ? initial.picks : [];
  }, [q, initial]);
  const [picks, setPicks] = useState<number[]>(initPicks);
  const [selected, setSelected] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState<number | null>(null);
  const range = useMemo(() => scenarioRange(q), [q]);
  const headRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const walk = walkScenario(q, picks);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    focusIfLost(headRef.current, rootRef.current);
  }, [picks.length]);

  if (!walk) return <p className="muted">Cenário inválido (rode `npm run validate`).</p>;

  const { node, path, points, ended } = walk;
  const visual = lastVisual(q, path);
  const choice = confirmed !== null ? node.choices?.[confirmed] : undefined;
  const correct = points >= q.passPoints;

  const confirm = () => {
    if (selected === null || confirmed !== null || ended) return;
    setConfirmed(selected);
  };
  const advance = () => {
    if (confirmed === null) return;
    const next = [...picks, confirmed];
    setPicks(next);
    setSelected(null);
    setConfirmed(null);
    const w = walkScenario(q, next);
    if (w?.ended) {
      const value: ScenarioAnswer = { type: 'cenario', path: w.path, picks: next, points: w.points };
      onAnswered?.(w.points >= q.passPoints, value);
    }
  };
  const retry = () => {
    setPicks([]);
    setSelected(null);
    setConfirmed(null);
  };

  return (
    <div className={`question ex-scenario${compact ? ' is-compact' : ''}`} ref={rootRef}>
      <span className="label"><Route aria-hidden="true" /> Simulação · decisões encadeadas</span>
      <div className="q-prompt">{renderInline(q.prompt)}</div>
      <DecisionTrail q={q} path={path} picks={picks} />

      <div className={`sc-node${ended ? ` is-ending tone-${node.ending!.tone}` : ''}`} ref={headRef} tabIndex={-1} aria-live="polite">
        <div className="sc-node-head">
          {ended ? (
            <span className="label"><Flag aria-hidden="true" /> Desfecho</span>
          ) : (
            <span className="label">Decisão {picks.length + 1}</span>
          )}
          {!ended && node.speaker && (
            <span className="pill sc-speaker"><MessageCircle aria-hidden="true" /> {node.speaker}</span>
          )}
        </div>
        {ended && <h3 className="sc-ending-title">{node.ending!.title}</h3>}
        <div className="sc-text">
          {node.text.map((t, i) => <p key={i}>{renderInline(t)}</p>)}
          {ended && <p>{renderInline(node.ending!.text)}</p>}
        </div>
        {visual && (
          <div className="sc-stage">
            <div className="visual" key={visual.type}>
              <MiniStage visual={visual} />
            </div>
          </div>
        )}
      </div>

      {!ended && node.choices && (
        <>
          <div className="q-options" role="radiogroup" aria-label="Opções de decisão">
            {node.choices.map((c, i) => {
              const st =
                confirmed !== null
                  ? i === confirmed ? ` is-chosen tone-${pointsTone(c.points)}` : ' is-dim'
                  : selected === i ? ' is-selected' : '';
              return (
                <button
                  type="button"
                  key={i}
                  role="radio"
                  aria-checked={(confirmed ?? selected) === i}
                  className={`q-option${st}`}
                  onClick={() => confirmed === null && setSelected(i)}
                  disabled={confirmed !== null}
                >
                  <span className="q-marker round">{LETTERS[i]}</span>
                  <span>{renderInline(c.label)}</span>
                </button>
              );
            })}
          </div>
          {confirmed === null ? (
            <div className="q-actions">
              <button type="button" className={`btn ${compact ? 'btn-sm ' : ''}btn-primary`} onClick={confirm} disabled={selected === null}>
                <Check aria-hidden="true" /> Confirmar decisão
              </button>
              <span className="muted" style={{ fontSize: 13 }}>Sem volta: pense antes de confirmar.</span>
            </div>
          ) : (
            choice && (
              <div className={`q-feedback tone-${pointsTone(choice.points)}`} role="status">
                <div className="q-feedback-title">
                  <span className="pill tone sc-pts">+{plural(choice.points, 'ponto')}</span>
                  {choice.points >= 3 ? 'Ótima decisão.' : choice.points >= 1 ? 'Funciona, mas tinha caminho melhor.' : 'Essa custou caro.'}
                </div>
                <div>{renderInline(choice.feedback)}</div>
                <div className="q-actions" style={{ marginTop: 10 }}>
                  <button type="button" className={`btn ${compact ? 'btn-sm ' : ''}btn-primary`} onClick={advance} autoFocus>
                    Continuar <ArrowRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            )
          )}
        </>
      )}

      {ended && (
        <div className={`q-feedback ${correct ? 'tone-ok' : 'tone-bad'}`} role="status">
          <div className="q-feedback-title">
            {correct ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
            {correct ? 'Passou!' : 'Não foi dessa vez.'} Você fez {points} de {range.best} pontos possíveis (mínimo {q.passPoints}).
          </div>
          <div>{renderInline(q.explanation)}</div>
          {retryable && (
            <div className="q-actions" style={{ marginTop: 10 }}>
              <button type="button" className="btn btn-sm" onClick={retry}>
                <RotateCcw aria-hidden="true" /> Jogar de novo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Revisão (resultado do desafio)                                       */
/* ------------------------------------------------------------------ */

/** Mostra, somente leitura, o que o aluno escreveu/decidiu numa `aberta` ou `cenario`. */
export function AnswerReview({ question: q, value }: { question: OpenQuestion | ScenarioQuestion; value: AnswerValue }) {
  if (q.type === 'aberta') {
    if (value.type !== 'aberta') return null;
    const met = cleanMet(q, value.met);
    return (
      <div className="ex-review">
        <span className="label"><PenLine aria-hidden="true" /> Sua resposta</span>
        <div className="ex-answer-text">{value.text}</div>
        <span className="label">Critérios · {met.length} de {q.rubric.length} (mínimo {passCriteriaOf(q)})</span>
        <ul className="ex-review-crit">
          {q.rubric.map((r, i) => (
            <li key={i} className={met.includes(i) ? 'is-met' : 'is-unmet'}>
              {met.includes(i) ? <CircleCheck aria-label="atendeu" /> : <CircleX aria-label="não atendeu" />}
              <span>{renderInline(r.criterion)}</span>
            </li>
          ))}
        </ul>
        <details className="ex-review-ref">
          <summary>Ver resposta de referência</summary>
          {q.modelAnswer.map((p, i) => <p key={i}>{renderInline(p)}</p>)}
        </details>
      </div>
    );
  }
  if (value.type !== 'cenario') return null;
  const w = walkScenario(q, value.picks);
  if (!w) return <p className="muted">As decisões salvas não batem mais com este cenário.</p>;
  const best = scenarioRange(q).best;
  return (
    <div className="ex-review">
      <span className="label"><Route aria-hidden="true" /> Suas decisões</span>
      <DecisionTrail q={q} path={w.path} picks={value.picks} />
      {w.node.ending && (
        <p className={`ex-review-ending tone-${w.node.ending.tone}`}>
          <Flag aria-hidden="true" /> <strong>{w.node.ending.title}</strong> · {w.points} de {best} pontos (mínimo {q.passPoints})
        </p>
      )}
    </div>
  );
}

/** A resposta salva ainda corresponde à questão (conteúdo pode ter mudado)? */
export function isAnswerCompatible(q: OpenQuestion | ScenarioQuestion, value: AnswerValue): boolean {
  if (q.type === 'aberta') return value.type === 'aberta' && value.met.every((i) => i >= 0 && i < q.rubric.length);
  return value.type === 'cenario' && !!walkScenario(q, value.picks)?.ended;
}
