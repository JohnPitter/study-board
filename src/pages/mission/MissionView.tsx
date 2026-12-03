/* Wizard da Missão com IA (chunk "player"): etapas numeradas, card "Sua missão" e nota final. */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft, ArrowRight, Bot, Check, ClipboardList, Dices, FileCode, Flag, GraduationCap, Lock, Map as MapIcon, NotebookPen,
  Play, RotateCcw, ScanSearch, Shuffle, Swords, Target,
} from 'lucide-react';
import type { DisciplineMeta } from '../../content';
import type { AiMission, MissionCodeResult, MissionStageId } from '../../content/types';
import { cleanMet, passCriteriaOf } from '../../lib/exercises';
import {
  buildContext, DEFAULT_DESIGN_RESULT_PASS, fill, hiddenSuite, runsInBrowser, type CodeMode, missionPassOf, newSeed, paramsFor, pickTwist, reviewScore,
  seedLabel, shownValue, STAGE_LABEL, STAGE_ORDER, weightedScore, weightsOf,
} from '../../lib/missions';
import { resolve } from '../../lib/langs';
import { clearMissionDrafts, recordMission, startMission, useLang, useProgress } from '../../lib/progress';
import { renderInline } from '../../ui/RichText';
import { ScoreRing } from '../ChallengeView';
import { Crumbs } from '../common';
import { loadDraft, saveDraft, type Draft, type QA } from './draft';
import { CodeStage, CopyButton, CurveStage, PromptStage, QuestionSeq, ReviewStage, RulesBody, TeachStage } from './stages';
import '../../styles/mission.css';

const STEPS: { label: string; title: string; icon: typeof Bot }[] = [
  { label: 'Regras', title: 'Como usar a IA aqui', icon: Bot },
  { label: 'Planejar', title: 'Pense antes da IA', icon: NotebookPen },
  { label: 'Prompt', title: 'Seu prompt é um entregável', icon: ClipboardList },
  { label: 'Resultado', title: 'Resultado verificado', icon: Target },
  { label: 'Revisar a IA', title: 'Revise a resposta da IA', icon: ScanSearch },
  { label: 'Curva', title: 'O requisito mudou', icon: Shuffle },
  { label: 'Teach-back', title: 'Explique com suas palavras', icon: GraduationCap },
  { label: 'Nota', title: 'Resultado da missão', icon: Flag },
];

function useWide(query = '(min-width: 1100px)') {
  const [wide] = useState(() => (typeof window !== 'undefined' ? !!window.matchMedia?.(query).matches : true));
  return wide;
}

/** Entrada da missão: sem semente mostra as regras e "Começar"; com semente, o wizard. */
export function MissionView({ discipline: d, mission: m }: { discipline: DisciplineMeta; mission: AiMission }) {
  const prog = useProgress();
  const rec = prog.missions[m.id];
  if (!rec?.seed) {
    return (
      <div className={`ms-page tone-${d.color}`}>
        <section className="card ms-intro">
          <Crumbs discipline={d} extra="Missão com IA" />
          <span className="label"><Bot aria-hidden="true" /> Missão com IA · {d.title}</span>
          <h1>{m.title}</h1>
          <p className="ms-lead">{renderInline(m.summary)}</p>
          <div className="stat-row">
            <div className="stat"><span className="label">Duração</span><div className="v">~{m.minutes} min</div></div>
            <div className="stat"><span className="label">Etapas</span><div className="v">{STEPS.length}</div></div>
            <div className="stat"><span className="label">Para passar</span><div className="v">{missionPassOf(m)}%</div></div>
            <div className="stat"><span className="label">Tipo</span><div className="v">{m.result.kind === 'code' ? 'código' : 'design'}</div></div>
          </div>
          <h2 className="ms-h2">{STEPS[0].title}</h2>
          <RulesBody kind={m.result.kind} />
          <Weights m={m} />
          <div className="chip-row">
            <button type="button" className="btn btn-primary" onClick={() => startMission(m.id, newSeed())}>
              <Play aria-hidden="true" /> Entendi: sortear minha missão
            </button>
            <a className="btn btn-ghost" href={`#/d/${d.id}`}><MapIcon aria-hidden="true" /> Voltar à trilha</a>
          </div>
        </section>
      </div>
    );
  }
  return <MissionRun key={rec.seed} d={d} m={m} seed={rec.seed} />;
}

function Weights({ m }: { m: AiMission }) {
  const w = weightsOf(m);
  return (
    <div className="ms-weights">
      <span className="label">Como a nota é calculada</span>
      <ul>
        {STAGE_ORDER.map((id) => <li key={id}><span>{STAGE_LABEL[id]}</span><b>{w[id]}%</b></li>)}
      </ul>
      <p className="muted">
        Passa com {missionPassOf(m)}% <strong>e</strong> com a etapa “Resultado verificado” aprovada. Não passou? Refaça com uma nova semente.
      </p>
    </div>
  );
}

function MissionRun({ d, m, seed }: { d: DisciplineMeta; m: AiMission; seed: string }) {
  const prog = useProgress();
  const rec = prog.missions[m.id];
  const p = useMemo(() => paramsFor(m, seed), [m, seed]);
  const lang = useLang();
  const [draft, setDraft] = useState<Draft>(() => loadDraft(m.id, seed));
  const update = useCallback((f: (d: Draft) => Draft) => setDraft((cur) => f(cur)), []);
  const wide = useWide();
  const topRef = useRef<HTMLDivElement>(null);

  // Rascunho: grava com debounce e ao sair da página/tela.
  const latest = useRef(draft);
  latest.current = draft;
  useEffect(() => {
    const t = window.setTimeout(() => saveDraft(m.id, draft), 300);
    return () => window.clearTimeout(t);
  }, [m.id, draft]);
  useEffect(() => {
    const flush = () => saveDraft(m.id, latest.current);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [m.id]);

  const planQs = useMemo(() => m.plan.questions(p), [m, p]);
  const codeMode: CodeMode | undefined = m.result.kind !== 'code'
    ? undefined
    : draft.mode === 'local' && m.result.local ? 'local' : runsInBrowser(m.result.shownLang ?? 'javascript') ? 'browser' : 'local';
  const context = useMemo(() => buildContext(m, p, seed, lang, codeMode), [m, p, seed, lang, codeMode]);
  const code = m.result.kind === 'code' ? (m.result as MissionCodeResult) : undefined;
  const suite = useMemo(() => (code ? hiddenSuite(m as AiMission & { result: MissionCodeResult }, seed, p) : undefined), [m, code, seed, p]);
  const designQs = useMemo(() => (m.result.kind === 'design' ? m.result.questions(p) : []), [m, p]);
  const twist = useMemo(() => pickTwist(m, seed), [m, seed]);
  const twistQs = useMemo(() => twist.questions(p), [twist, p]);
  const errors = m.aiAnswer.errors;

  // Missão sem código: o resultado fecha sozinho quando todas as questões foram respondidas.
  useEffect(() => {
    if (m.result.kind !== 'design' || draft.result) return;
    if (!designQs.every((_, i) => draft.design[i])) return;
    const right = designQs.filter((_, i) => draft.design[i]?.correct).length;
    const score = designQs.length ? right / designQs.length : 0;
    const need = (m.result.passPercent ?? DEFAULT_DESIGN_RESULT_PASS) / 100;
    update((cur) => (cur.result ? cur : { ...cur, result: { score, passed: score >= need } }));
  }, [m, designQs, draft.design, draft.result, update]);

  const complete = [
    true,
    planQs.every((_, i) => draft.plan[i]),
    draft.prompt.confirmed,
    !!draft.result,
    draft.review.submitted && errors.every((_, i) => draft.review.fixes[i]),
    twistQs.every((_, i) => draft.curve[i]),
    !!draft.teach,
    !!draft.final,
  ];
  const aiOpen = complete[1];

  const frac = (qs: unknown[], as: (QA | null)[]) => (qs.length ? qs.filter((_, i) => as[i]?.correct).length / qs.length : 0);
  const computeFinal = (dr: Draft): NonNullable<Draft['final']> => {
    const fixesRight = errors.filter((_, i) => dr.review.fixes[i]?.correct).length;
    const rs = reviewScore(errors.map((e) => resolve(e.line)), dr.review.marked, fixesRight);
    let teach = 0;
    if (dr.teach && dr.teach.value.type === 'aberta') {
      teach = Math.min(1, cleanMet(m.teachBack, dr.teach.value.met).length / passCriteriaOf(m.teachBack));
    }
    const stages: Record<MissionStageId, number> = {
      plan: frac(planQs, dr.plan),
      result: dr.result?.score ?? 0,
      review: rs.score,
      curve: frac(twistQs, dr.curve),
      teach,
    };
    const score = weightedScore(m, stages);
    const resultOk = !!dr.result?.passed;
    return { score, passed: resultOk && score >= missionPassOf(m), stages, resultOk, at: Date.now() };
  };

  const go = (i: number) => {
    if (i < 0 || i > 7 || i > draft.reached) return;
    update((cur) => ({ ...cur, step: i }));
  };
  const next = () => {
    const s = draft.step;
    if (!complete[s]) return;
    if (s === 6) {
      if (!draft.final) {
        const f = computeFinal(draft);
        recordMission(m.id, f.score, f.passed);
        update((cur) => ({ ...cur, final: f, step: 7, reached: 7 }));
      } else update((cur) => ({ ...cur, step: 7 }));
      return;
    }
    update((cur) => ({ ...cur, step: s + 1, reached: Math.max(cur.reached, s + 1) }));
  };
  const redo = () => {
    clearMissionDrafts(m.id);
    startMission(m.id, newSeed());
  };

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [draft.step]);

  const step = draft.step;
  const S = STEPS[step];
  const pass = missionPassOf(m);

  let body: ReactNode = null;
  switch (step) {
    case 0:
      body = (
        <>
          <RulesBody kind={m.result.kind} />
          <Weights m={m} />
        </>
      );
      break;
    case 1:
      body = (
        <div className="ms-stage">
          <p className="ms-ai-locked"><Lock aria-hidden="true" /> A IA ainda não. Pense primeiro: estas respostas viram o seu critério de aceite.</p>
          <p className="ms-lead">{renderInline(m.plan.intro)}</p>
          <QuestionSeq
            questions={planQs}
            answers={planQs.map((_, i) => draft.plan[i] ?? null)}
            onAnswer={(i, qa) => update((cur) => {
              const a = [...cur.plan];
              a[i] = qa;
              return { ...cur, plan: a };
            })}
            seedKey={`${seed}-plan`}
            label="Planejamento"
          />
        </div>
      );
      break;
    case 2:
      body = <PromptStage m={m} p={p} draft={draft} update={update} context={context} />;
      break;
    case 3:
      body = code && suite ? (
        <CodeStage m={m} r={code} p={p} seed={seed} draft={draft} update={update} suite={suite} />
      ) : (
        <div className="ms-stage">
          <p className="ms-lead">{m.result.kind === 'design' ? renderInline(m.result.intro) : null}</p>
          <p className="muted" style={{ fontSize: 13.5 }}>
            Uma tentativa por questão. A etapa passa com {m.result.kind === 'design' ? m.result.passPercent ?? DEFAULT_DESIGN_RESULT_PASS : 100}% de acertos.
          </p>
          <QuestionSeq
            questions={designQs}
            answers={designQs.map((_, i) => draft.design[i] ?? null)}
            onAnswer={(i, qa) => update((cur) => {
              const a = [...cur.design];
              a[i] = qa;
              return { ...cur, design: a };
            })}
            seedKey={`${seed}-resultado`}
            label="Resultado"
          />
          {draft.result && (
            <div className={`q-feedback ${draft.result.passed ? 'tone-ok' : 'tone-bad'}`} role="status">
              <div className="q-feedback-title">
                {draft.result.passed ? 'Resultado verificado: passou' : 'Resultado verificado: não passou'} ({Math.round(draft.result.score * 100)}%).
              </div>
            </div>
          )}
        </div>
      );
      break;
    case 4:
      body = <ReviewStage m={m} p={p} draft={draft} update={update} seedKey={seed} />;
      break;
    case 5:
      body = <CurveStage title={twist.title} text={fill(twist.text, p)} questions={twistQs} draft={draft} update={update} seedKey={seed} />;
      break;
    case 6:
      body = <TeachStage q={m.teachBack} draft={draft} update={update} />;
      break;
    case 7: {
      const f = draft.final;
      if (!f) break;
      const w = weightsOf(m);
      body = (
        <div className="result ms-final">
          <ScoreRing percent={f.score} passed={f.passed} />
          <h2>{f.passed ? 'Missão aprovada!' : 'Ainda não foi desta vez'}</h2>
          <p className="muted">
            {f.passed
              ? `Nota ${f.score}% (mínimo ${pass}%) e resultado verificado aprovado.`
              : !f.resultOk
                ? `A etapa “Resultado verificado” precisa passar — sem ela a missão não fecha (nota ${f.score}%).`
                : `Nota ${f.score}%: o mínimo é ${pass}%.`}{' '}
            {!f.passed && 'Refaça com uma nova semente: os números e o requisito sorteado mudam.'}
          </p>
          <ul className="ms-breakdown" aria-label="Nota por etapa">
            {STAGE_ORDER.map((id) => (
              <li key={id} className={id === 'result' ? (f.resultOk ? 'is-ok' : 'is-bad') : undefined}>
                <span className="ms-bd-name">{STAGE_LABEL[id]}<small>peso {w[id]}</small></span>
                <span className="bar"><span className="bar-fill" style={{ width: `${Math.round(f.stages[id] * 100)}%` }} /></span>
                <b>{Math.round(f.stages[id] * 100)}%</b>
              </li>
            ))}
          </ul>
          <div className="done-actions">
            <button type="button" className={`btn${f.passed ? '' : ' btn-primary'}`} onClick={redo}>
              <RotateCcw aria-hidden="true" /> Refazer com nova semente
            </button>
            <a className={`btn${f.passed ? ' btn-primary' : ''}`} href={`#/d/${d.id}`}><MapIcon aria-hidden="true" /> Voltar à trilha</a>
            <a className="btn btn-ghost" href="#/desafios"><Swords aria-hidden="true" /> Desafios</a>
          </div>
          {rec && <p className="muted" style={{ fontSize: 13 }}>Melhor nota: {rec.best}% · {rec.attempts} tentativa{rec.attempts === 1 ? '' : 's'} entregue{rec.attempts === 1 ? '' : 's'}</p>}
        </div>
      );
      break;
    }
  }

  return (
    <div className={`ms-page tone-${d.color}`}>
      <div className="ms-shell">
        <aside className="card ms-aside" aria-label="Sua missão">
          <Crumbs discipline={d} extra="Missão com IA" />
          <span className="label"><Bot aria-hidden="true" /> Missão com IA · {d.title}</span>
          <h1 className="ms-title">{m.title}</h1>
          <div className="ms-seed">
            <span className="pill"><Dices aria-hidden="true" /> Semente {seedLabel(seed)}</span>
            <span className="muted">~{m.minutes} min · passa com {pass}%</span>
          </div>
          <dl className="ms-params">
            {m.params.shown.map((s) => (
              <div key={s.key}>
                <dt>{s.label}</dt>
                <dd>{renderInline(shownValue(m, s.key, p))}</dd>
              </div>
            ))}
          </dl>
          <details className="ms-brief" open={wide}>
            <summary>Enunciado</summary>
            {m.brief.map((b, i) => <p key={i}>{renderInline(fill(b, p))}</p>)}
            <p><strong>Entregável:</strong> {renderInline(fill(m.deliverable, p))}</p>
          </details>
          <div className="ms-copy">
            {aiOpen ? (
              <CopyButton text={context} label="Copiar contexto da missão" primary />
            ) : (
              <button type="button" className="btn btn-sm" disabled>
                <Lock aria-hidden="true" /> Copiar contexto (libera após planejar)
              </button>
            )}
            <details className="ms-preview">
              <summary>Ver o que vai ser copiado</summary>
              <pre data-testid="ms-context">{context}</pre>
              <p className="muted">Só enunciado e parâmetros: os testes ocultos e os gabaritos nunca são copiados.</p>
            </details>
          </div>
        </aside>

        <section className="card ms-main" ref={topRef} style={{ scrollMarginTop: 80 }}>
          <ol className="ms-steps" aria-label="Etapas da missão">
            {STEPS.map((s, i) => {
              const st = i === step ? 'is-current' : complete[i] && i <= draft.reached ? 'is-done' : i <= draft.reached ? 'is-open' : 'is-locked';
              return (
                <li key={s.label} className={st}>
                  <button type="button" onClick={() => go(i)} disabled={i > draft.reached} aria-current={i === step ? 'step' : undefined}>
                    <span className="ms-step-n">{complete[i] && i !== step && i <= draft.reached ? <Check aria-hidden="true" /> : i + 1}</span>
                    <span className="ms-step-t">{s.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="bar ms-bar" role="progressbar" aria-label="Progresso na missão" aria-valuemin={0} aria-valuemax={7} aria-valuenow={draft.reached}>
            <div className="bar-fill" style={{ width: `${(Math.min(draft.reached, 7) / 7) * 100}%` }} />
          </div>

          <header className="ms-stage-head">
            <span className="ms-stage-icon" aria-hidden="true"><S.icon /></span>
            <div>
              <span className="label">Etapa {step + 1} de {STEPS.length} · {S.label}</span>
              <h2>{S.title}</h2>
            </div>
          </header>

          {body}

          {step < 7 && (
            <nav className="ms-nav" aria-label="Navegar entre etapas">
              {step > 0 ? (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(step - 1)}>
                  <ArrowLeft aria-hidden="true" /> {STEPS[step - 1].label}
                </button>
              ) : <span />}
              <button type="button" className="btn btn-primary" onClick={next} disabled={!complete[step]}>
                {step === 6 ? <><FileCode aria-hidden="true" /> Ver minha nota</> : <>Continuar: {STEPS[step + 1].label} <ArrowRight aria-hidden="true" /></>}
              </button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
