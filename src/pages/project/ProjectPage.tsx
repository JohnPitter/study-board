/**
 * Rota `#/projeto` (visão geral) e `#/projeto/N` (etapa N). Chunk próprio (lazy): conteúdo do
 * Projeto final + as peças do motor das missões (CodeStage, QuestionSeq, checkText, rascunho).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft, ArrowRight, Check, ChevronRight, CircleCheck, CircleX, ClipboardList, Code2, Dices, FileText, Flag, Hammer, ListChecks, Lock, LockOpen,
  Map as MapIcon, PartyPopper, Play, RotateCcw, Rocket, Shuffle, Sigma, Square, SquareCheck, Target, TriangleAlert,
} from 'lucide-react';
import { getDiscipline, type DisciplineMeta } from '../../content';
import { project, type ProjectStage } from '../../content/projeto';
import { PROJECT_PART_LABEL, PROJECT_STAGES, PROJECT_TAGLINE, PROJECT_TITLE, type ProjectPart, type ProjectStageMeta } from '../../content/projeto/meta';
import type { MissionCodeResult, MissionParams } from '../../content/types';
import { localize } from '../../lib/langs';
import { checkText, fill, hiddenSuite, newSeed, paramsFor, seedLabel } from '../../lib/missions';
import {
  isStageUnlocked, projectSeed, projectSummary, recordProjectStage, restartProject, STAGE_STATE_LABEL, stageGate, stageLockText, stageState,
  startProject, type ProjectStageState,
} from '../../lib/project';
import { useLang, useProgress } from '../../lib/progress';
import { href } from '../../lib/router';
import { getIcon } from '../../ui/icons';
import { renderInline } from '../../ui/RichText';
import { ScoreRing } from '../ChallengeView';
import { NotFound, StateCard } from '../common';
import { HeroScene } from '../home/HeroScene';
import { loadDraft, saveDraft, type Draft } from '../mission/draft';
import { CodeStage, CopyButton, QuestionSeq } from '../mission/stages';
import '../../styles/exercises.css';
import '../../styles/mission.css';
import '../../styles/project.css';

const PART_ICON: Record<ProjectPart, typeof Code2> = { codigo: Code2, numeros: Sigma, texto: FileText };
const DEFAULT_Q_PASS = 60;

const trackOf = (s: { track: string }) => getDiscipline(s.track);

export function ProjectPage({ stage }: { stage?: number }) {
  const prog = useProgress();
  const lang = useLang();
  const proj = useMemo(() => localize(project, lang), [lang]);
  const seed = projectSeed(prog);

  if (stage === undefined) return <Overview proj={proj.stages} seed={seed} />;
  const meta = PROJECT_STAGES[stage - 1];
  const full = proj.stages[stage - 1];
  if (!meta || !full) return <NotFound what="Etapa do projeto" />;
  const d = trackOf(meta);
  if (!isStageUnlocked(prog, meta)) {
    const gate = stageGate(meta);
    return (
      <StateCard icon={<Lock />} title={`Etapa ${meta.n} travada`}>
        <p>
          <strong>{meta.title}</strong> é a etapa de {d?.title ?? meta.track} do Projeto final. {stageLockText(meta)}.
        </p>
        <div className="chip-row">
          {gate ? <a className="btn btn-primary" href={href.challenge(gate.id)}>Ir para o desafio</a> : null}
          <a className="btn" href={href.project()}><Rocket aria-hidden="true" /> Ver o projeto</a>
          <a className="btn btn-ghost" href={href.progress()}><LockOpen aria-hidden="true" /> Modo livre</a>
        </div>
      </StateCard>
    );
  }
  if (!seed) {
    return (
      <StateCard icon={<Dices />} title="Sorteie o seu projeto primeiro">
        <p>
          O projeto inteiro usa <strong>uma semente</strong>: os mesmos números (tráfego, regras do log, limites) aparecem em todas as 7 etapas.
        </p>
        <div className="chip-row">
          <button type="button" className="btn btn-primary" onClick={() => startProject(newSeed())}>
            <Play aria-hidden="true" /> Sortear e começar a etapa {meta.n}
          </button>
          <a className="btn btn-ghost" href={href.project()}>Ver o projeto</a>
        </div>
      </StateCard>
    );
  }
  return <StageRun key={`${seed}-${meta.id}`} s={full} meta={meta} d={d} seed={seed} />;
}

/* ------------------------------------------------------------------ */
/* Visão geral                                                         */
/* ------------------------------------------------------------------ */

function Overview({ proj, seed }: { proj: ProjectStage[]; seed?: string }) {
  const prog = useProgress();
  const sum = projectSummary(prog);
  const tracks = useMemo(() => PROJECT_STAGES.map(trackOf).filter((d): d is DisciplineMeta => !!d), []);
  const nextIdx = sum.next ? PROJECT_STAGES.indexOf(sum.next) : -1;
  const minutes = PROJECT_STAGES.reduce((n, s) => n + s.minutes, 0);
  const [confirmRestart, setConfirmRestart] = useState(false);

  return (
    <div className="pj-page">
      <section className="card pj-hero">
        <div className="pj-hero-text">
          <nav className="crumbs" aria-label="Você está em">
            <a href={href.challenges()}>Desafios</a> <ChevronRight aria-hidden="true" /> <span>Projeto final</span>
          </nav>
          <span className="label"><Rocket aria-hidden="true" /> Projeto final integrador</span>
          <h1>{PROJECT_TITLE}</h1>
          <p className="pj-lead">{PROJECT_TAGLINE}</p>
          <div className="stat-row">
            <div className="stat"><span className="label">Etapas</span><div className="v">{sum.passed}/{sum.total}</div></div>
            <div className="stat"><span className="label">Duração</span><div className="v">~{Math.round(minutes / 60)} h</div></div>
            <div className="stat"><span className="label">Abertas</span><div className="v">{sum.open}</div></div>
            <div className="stat"><span className="label">Semente</span><div className="v">{seed ? seedLabel(seed) : '—'}</div></div>
          </div>
          <div className="chip-row">
            {!seed ? (
              <button type="button" className="btn btn-primary" onClick={() => startProject(newSeed())}>
                <Dices aria-hidden="true" /> Sortear meu projeto
              </button>
            ) : sum.next ? (
              <a className="btn btn-primary" href={href.project(sum.next.n)}>
                <Play aria-hidden="true" /> {prog.missions[sum.next.id]?.attempts ? 'Refazer' : 'Continuar'}: etapa {sum.next.n}
              </a>
            ) : sum.done ? (
              <button type="button" className="btn btn-primary" onClick={() => document.getElementById('pj-built')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <PartyPopper aria-hidden="true" /> Ver o que você construiu
              </button>
            ) : null}
            {seed && !confirmRestart && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmRestart(true)}>
                <Shuffle aria-hidden="true" /> Recomeçar com outra semente
              </button>
            )}
            {seed && confirmRestart && (
              <span className="pj-confirm" role="group" aria-label="Confirmar recomeço">
                <span>Apaga as notas e rascunhos das 7 etapas.</span>
                <button type="button" className="btn btn-sm" onClick={() => { restartProject(newSeed()); setConfirmRestart(false); }}>
                  <RotateCcw aria-hidden="true" /> Recomeçar
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmRestart(false)}>Cancelar</button>
              </span>
            )}
          </div>
        </div>
        <div className="pj-hero-scene" aria-label="As 7 trilhas do projeto, em ordem de etapa">
          <HeroScene tracks={tracks} current={nextIdx >= 0 ? nextIdx : undefined} />
        </div>
      </section>

      <section className="pj-how" aria-labelledby="pj-how-title">
        <h2 id="pj-how-title" className="pj-h2">Como funciona</h2>
        <ul className="pj-how-list">
          <li><Dices aria-hidden="true" /><span><strong>Uma semente, um produto.</strong> Os números do seu Curtinho (tráfego, regras do log, limites do incidente) valem para todas as etapas — cada uma usa o que a anterior construiu.</span></li>
          <li><Code2 aria-hidden="true" /><span><strong>Código de verdade, em 4 linguagens.</strong> Baixe o arquivo de entrada, rode o esqueleto em JavaScript, Python, Java ou C# e cole a saída: o app compara com o resultado esperado da sua semente. JavaScript e Python também rodam no navegador.</span></li>
          <li><ClipboardList aria-hidden="true" /><span><strong>Documentos com rubrica.</strong> ADR, RFC e a mensagem ao time passam por checagens objetivas e por uma autoavaliação ao lado de um texto de referência.</span></li>
          <li><Lock aria-hidden="true" /><span><strong>Cada etapa abre com a Fase 1 da trilha</strong> (o desafio aprovado) — ou já, no modo livre.</span></li>
        </ul>
      </section>

      <ol className="pj-stages" aria-label="Etapas do projeto">
        {PROJECT_STAGES.map((s, i) => (
          <StageCard key={s.id} s={s} state={sum.states[i]} i={i} />
        ))}
      </ol>

      <Built proj={proj} />
    </div>
  );
}

function StageCard({ s, state, i }: { s: ProjectStageMeta; state: ProjectStageState; i: number }) {
  const prog = useProgress();
  const d = trackOf(s);
  const Icon = getIcon(d?.icon ?? 'box');
  const rec = prog.missions[s.id];
  return (
    <li className={`card pj-stage st-${state} tone-${d?.color ?? 'ink'}`} style={{ ['--i' as string]: i }}>
      <div className="pj-stage-top">
        <span className="pj-stage-n" aria-hidden="true">{state === 'passed' ? <Check /> : s.n}</span>
        <span className="trail-state"><Icon aria-hidden="true" /> {d?.title ?? s.track}</span>
        <span className={`pill pj-pill st-${state}`}>
          {state === 'passed' ? <CircleCheck aria-hidden="true" /> : state === 'locked' ? <Lock aria-hidden="true" /> : state === 'failed' ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
          {STAGE_STATE_LABEL[state]}{rec && rec.attempts > 0 ? ` · ${state === 'passed' ? rec.best : rec.last}%` : ''}
        </span>
      </div>
      <h3>Etapa {s.n} · {s.title}</h3>
      <p>{s.summary}</p>
      <ul className="pj-parts" aria-label="Partes da etapa">
        {s.parts.map((pt) => {
          const PI = PART_ICON[pt];
          return <li key={pt}><PI aria-hidden="true" /> {PROJECT_PART_LABEL[pt]}</li>;
        })}
        <li className="muted">~{s.minutes} min</li>
      </ul>
      {state === 'locked' ? (
        <p className="pj-lock muted"><Lock aria-hidden="true" /> {stageLockText(s)}</p>
      ) : (
        <a className={`btn btn-sm${state === 'available' ? ' btn-primary' : ''}`} href={href.project(s.n)}>
          {state === 'passed' ? 'Rever' : state === 'failed' ? 'Refazer' : 'Abrir'} a etapa {s.n} <ArrowRight aria-hidden="true" />
        </a>
      )}
    </li>
  );
}

/** "O que você construiu": cresce a cada etapa concluída; com as 7, vira a tela de conclusão. */
function Built({ proj }: { proj: ProjectStage[] }) {
  const prog = useProgress();
  const done = proj.filter((s) => prog.missions[s.id]?.passed);
  if (done.length === 0) return null;
  const all = done.length === proj.length;
  const avg = Math.round(done.reduce((n, s) => n + (prog.missions[s.id]?.best ?? 0), 0) / done.length);
  return (
    <section id="pj-built" className={`card pj-built${all ? ' is-done' : ''}`} aria-labelledby="pj-built-title" style={{ scrollMarginTop: 80 }}>
      <div className="pj-built-head">
        {all ? <ScoreRing percent={avg} passed /> : <span className="pj-built-icon" aria-hidden="true"><Hammer /></span>}
        <div>
          <span className="label">{all ? <><PartyPopper aria-hidden="true" /> Projeto concluído</> : `${done.length} de ${proj.length} etapas`}</span>
          <h2 id="pj-built-title">{all ? 'Você construiu o Curtinho de ponta a ponta' : 'O que você já construiu'}</h2>
          {all && (
            <p className="muted">
              Do log bruto ao produto que aguenta mudança: parser, índice, dimensionamento, diagnóstico de incidente, uma decisão registrada,
              uma proposta ao time e a adaptação a um requisito novo. Nota média {avg}%.
            </p>
          )}
        </div>
      </div>
      <ol className="pj-built-list">
        {proj.map((s) => {
          const ok = !!prog.missions[s.id]?.passed;
          const d = trackOf(s);
          return (
            <li key={s.id} className={`${ok ? 'is-ok' : 'is-todo'} tone-${d?.color ?? 'ink'}`}>
              <span className="pj-built-n" aria-hidden="true">{ok ? <Check /> : s.n}</span>
              <div>
                <strong>{s.title}</strong> <span className="muted">· {d?.title}</span>
                <p>{ok ? s.builds : 'Ainda não concluída.'}</p>
              </div>
            </li>
          );
        })}
      </ol>
      {all && (
        <div className="chip-row">
          <a className="btn btn-primary" href={href.progress()}><Flag aria-hidden="true" /> Ver meu progresso</a>
          <a className="btn" href={href.challenges()}>Voltar aos desafios</a>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Etapa                                                               */
/* ------------------------------------------------------------------ */

type PartStatus = { part: ProjectPart; done: boolean; passed: boolean; score: number };

function StageRun({ s, meta, d, seed }: { s: ProjectStage; meta: ProjectStageMeta; d?: DisciplineMeta; seed: string }) {
  const prog = useProgress();
  const rec = prog.missions[s.id];
  const p = useMemo(() => paramsFor(s, seed), [s, seed]);
  const [draft, setDraft] = useState<Draft>(() => loadDraft(s.id, seed));
  const update = useCallback((f: (d: Draft) => Draft) => setDraft((cur) => f(cur)), []);
  const [round, setRound] = useState(0);
  const [concluded, setConcluded] = useState(false);

  // Rascunho: grava com debounce e ao sair da página.
  const latest = useRef(draft);
  latest.current = draft;
  useEffect(() => {
    const t = window.setTimeout(() => saveDraft(s.id, draft), 300);
    return () => window.clearTimeout(t);
  }, [s.id, draft]);
  useEffect(() => {
    const flush = () => saveDraft(s.id, latest.current);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [s.id]);

  const code = s.result;
  const suite = useMemo(() => (code ? hiddenSuite({ id: s.id, params: s.params, result: code }, seed, p) : undefined), [s, code, seed, p]);
  const qs = useMemo(() => (s.questions ? s.questions.questions(p) : []), [s, p]);
  const qPass = s.questions?.passPercent ?? DEFAULT_Q_PASS;

  const parts: PartStatus[] = [];
  if (code) parts.push({ part: 'codigo', done: !!draft.result, passed: !!draft.result?.passed, score: draft.result?.score ?? 0 });
  if (s.questions) {
    const answered = qs.every((_, i) => draft.design[i]);
    const right = qs.filter((_, i) => draft.design[i]?.correct).length;
    const score = qs.length ? right / qs.length : 0;
    parts.push({ part: 'numeros', done: answered, passed: answered && score * 100 >= qPass, score });
  }
  if (s.text) {
    const need = passCriteriaOf(s.text.rubric.length, s.text.passCriteria);
    const met = draft.prompt.met.filter((i) => i < s.text!.rubric.length).length;
    parts.push({ part: 'texto', done: draft.prompt.confirmed, passed: draft.prompt.confirmed && met >= need, score: draft.prompt.confirmed ? met / s.text.rubric.length : 0 });
  }
  const allDone = parts.every((x) => x.done);
  const allPassed = parts.every((x) => x.passed);
  const score = Math.round((parts.reduce((n, x) => n + x.score, 0) / parts.length) * 100);
  // Já registrada com estas mesmas partes (ex.: voltou à página): não pede para concluir de novo.
  const recorded = concluded || (!!rec && rec.attempts > 0 && rec.last === score && (rec.passed || !allPassed));

  const conclude = () => {
    recordProjectStage(s.id, score, allPassed);
    setConcluded(true);
  };
  const redoFailed = () => {
    update((cur) => {
      let next = { ...cur };
      for (const x of parts) {
        if (x.passed) continue;
        if (x.part === 'codigo') next = { ...next, result: undefined, run: undefined, localQ: undefined };
        if (x.part === 'numeros') next = { ...next, design: [] };
        if (x.part === 'texto') next = { ...next, prompt: { ...next.prompt, met: [], confirmed: false } };
      }
      return next;
    });
    setRound((r) => r + 1);
    setConcluded(false);
  };

  const prev = PROJECT_STAGES[meta.n - 2];
  const nextMeta = PROJECT_STAGES[meta.n];
  const Icon = getIcon(d?.icon ?? 'box');
  const shown = (key: string, format?: string) => fill(format ?? `{${key}|n}`, p);

  return (
    <div className={`ms-page pj-run tone-${d?.color ?? 'ink'}`}>
      <div className="ms-shell">
        <aside className="card ms-aside pj-aside" aria-label="Sua etapa">
          <nav className="crumbs" aria-label="Você está em">
            <a href={href.challenges()}>Desafios</a> <ChevronRight aria-hidden="true" /> <a href={href.project()}>Projeto final</a>{' '}
            <ChevronRight aria-hidden="true" /> <span>Etapa {meta.n}</span>
          </nav>
          <span className="label"><Icon aria-hidden="true" /> Etapa {meta.n} de {PROJECT_STAGES.length} · {d?.title ?? meta.track}</span>
          <h1 className="ms-title">{s.title}</h1>
          <div className="ms-seed">
            <span className="pill"><Dices aria-hidden="true" /> Semente {seedLabel(seed)}</span>
            <span className="muted">~{s.minutes} min</span>
          </div>
          <span className="label">Seus números</span>
          <dl className="ms-params">
            {s.params.shown.map((x) => (
              <div key={x.key}>
                <dt>{x.label}</dt>
                <dd>{renderInline(shown(x.key, x.format))}</dd>
              </div>
            ))}
          </dl>
          <ol className="pj-mini" aria-label="Etapas do projeto">
            {PROJECT_STAGES.map((x) => {
              const st = stageState(prog, x);
              const cur = x.id === meta.id;
              return (
                <li key={x.id} className={`st-${st}${cur ? ' is-current' : ''} tone-${trackOf(x)?.color ?? 'ink'}`}>
                  {st === 'locked' && !cur ? (
                    <span title={`${x.n}. ${x.title} (travada)`}><Lock aria-hidden="true" /><span className="sr-only">Etapa {x.n} travada</span></span>
                  ) : (
                    <a href={href.project(x.n)} aria-current={cur ? 'page' : undefined} title={`${x.n}. ${x.title}`}>
                      {st === 'passed' ? <Check aria-hidden="true" /> : x.n}
                      {st === 'passed' && <span className="sr-only">Etapa {x.n} concluída</span>}
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="pj-aside-nav">
            {prev ? <a className="btn btn-ghost btn-sm" href={href.project(prev.n)}><ArrowLeft aria-hidden="true" /> Etapa {prev.n}</a> : <span />}
            <a className="btn btn-ghost btn-sm" href={href.project()}><MapIcon aria-hidden="true" /> Visão geral</a>
          </div>
        </aside>

        <section className="card ms-main pj-main">
          {s.twist && (
            <div className="pj-twist" role="note">
              <span className="pj-twist-icon" aria-hidden="true"><Shuffle /></span>
              <div>
                <span className="label">Bola curva · {s.twist.title}</span>
                <p>{renderInline(fill(s.twist.text, p))}</p>
              </div>
            </div>
          )}

          <Brief title="O que deve ser feito" icon={<Target />}>
            {s.task.map((t, i) => <p key={i}>{renderInline(fill(t, p))}</p>)}
          </Brief>
          <div className="pj-brief-grid">
            <Brief title="Entregáveis" icon={<ClipboardList />}>
              <ul>{s.deliverables.map((t, i) => <li key={i}>{renderInline(fill(t, p))}</li>)}</ul>
            </Brief>
            <Brief title="Critérios de aceite" icon={<ListChecks />}>
              <ul className="pj-accept">{s.acceptance.map((t, i) => <li key={i}><Check aria-hidden="true" /> <span>{renderInline(fill(t, p))}</span></li>)}</ul>
            </Brief>
          </div>
          <Brief title="Resultado esperado" icon={<Flag />}>
            {s.expected.map((t, i) => <p key={i}>{renderInline(fill(t, p))}</p>)}
          </Brief>

          {code && suite && (
            <Part n={parts.findIndex((x) => x.part === 'codigo') + 1} part="codigo" title="Código: rode e entregue" status={parts.find((x) => x.part === 'codigo')!}>
              <p className="muted pj-part-note">
                Implemente a função no esqueleto (na sua linguagem). No navegador, os testes ocultos rodam aqui; no <strong>modo local</strong>, baixe o
                arquivo de entrada da sua semente, rode o programa e cole a saída — o app compara linha a linha com o resultado esperado.
              </p>
              <CodeStage key={`code-${round}`} m={s} r={code as MissionCodeResult} p={p} seed={seed} draft={draft} update={update} suite={suite} />
            </Part>
          )}

          {s.questions && (
            <Part n={parts.findIndex((x) => x.part === 'numeros') + 1} part="numeros" title="Números e decisões" status={parts.find((x) => x.part === 'numeros')!}>
              <p className="ms-lead">{renderInline(s.questions.intro)}</p>
              <p className="muted pj-part-note">Uma tentativa por questão. Passa com {qPass}% de acertos.</p>
              <QuestionSeq
                key={`q-${round}`}
                questions={qs}
                answers={qs.map((_, i) => draft.design[i] ?? null)}
                onAnswer={(i, qa) => update((cur) => {
                  const a = [...cur.design];
                  a[i] = qa;
                  return { ...cur, design: a };
                })}
                seedKey={`${seed}-${s.id}-${round}`}
                label="Questões"
              />
            </Part>
          )}

          {s.text && (
            <Part n={parts.findIndex((x) => x.part === 'texto') + 1} part="texto" title={`Documento: ${s.text.title}`} status={parts.find((x) => x.part === 'texto')!}>
              <TextPart key={`t-${round}`} s={s} p={p} draft={draft} update={update} />
            </Part>
          )}

          <section className={`pj-conclude${allDone ? ' is-ready' : ''}`} aria-labelledby="pj-conclude-title">
            <h2 id="pj-conclude-title" className="pj-h2">Concluir a etapa</h2>
            <ul className="pj-status">
              {parts.map((x) => (
                <li key={x.part} className={!x.done ? 'is-todo' : x.passed ? 'is-ok' : 'is-bad'}>
                  {!x.done ? <Square aria-hidden="true" /> : x.passed ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
                  <span>{PART_LABEL[x.part]}</span>
                  <b>{x.done ? `${Math.round(x.score * 100)}%` : 'pendente'}</b>
                </li>
              ))}
            </ul>
            {!allDone && <p className="muted">Entregue todas as partes para concluir.</p>}
            {allDone && !recorded && (
              <div className="chip-row">
                <button type="button" className="btn btn-primary" onClick={conclude}>
                  <Check aria-hidden="true" /> Concluir etapa ({score}%)
                </button>
                {!allPassed && <span className="muted pj-part-note">Alguma parte não passou: dá para concluir mesmo assim (fica para refazer) ou refazer antes.</span>}
              </div>
            )}
            {allDone && !allPassed && (
              <button type="button" className="btn btn-sm" onClick={redoFailed}>
                <RotateCcw aria-hidden="true" /> Refazer as partes que não passaram
              </button>
            )}
            {allDone && recorded && (
              <div className={`q-feedback ${allPassed ? 'tone-ok' : 'tone-bad'}`} role="status">
                <div className="q-feedback-title">
                  {allPassed ? <CircleCheck aria-hidden="true" /> : <TriangleAlert aria-hidden="true" />}
                  {allPassed ? `Etapa ${meta.n} concluída com ${score}%.` : `Etapa registrada com ${score}%, mas ainda não passou.`}
                </div>
                <p>
                  {allPassed ? s.builds : 'Refaça as partes marcadas em vermelho: a etapa conta como concluída quando todas passam.'}
                  {rec && ` Melhor nota: ${rec.best}% · ${rec.attempts} conclus${rec.attempts === 1 ? 'ão' : 'ões'}.`}
                </p>
                {allPassed && (
                  <div className="chip-row">
                    {nextMeta ? (
                      <a className="btn btn-primary" href={href.project(nextMeta.n)}>Etapa {nextMeta.n}: {nextMeta.title} <ArrowRight aria-hidden="true" /></a>
                    ) : (
                      <a className="btn btn-primary" href={href.project()}><PartyPopper aria-hidden="true" /> Ver o que você construiu</a>
                    )}
                    <a className="btn btn-ghost" href={href.project()}>Visão geral</a>
                  </div>
                )}
              </div>
            )}
          </section>
        </section>
      </div>
    </div>
  );
}

const PART_LABEL: Record<ProjectPart, string> = { codigo: 'Código', numeros: 'Números e decisões', texto: 'Documento' };

function passCriteriaOf(n: number, explicit?: number) {
  return explicit ?? Math.ceil(n * 0.6);
}

function Brief({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="pj-brief">
      <h2 className="pj-h3"><span aria-hidden="true">{icon}</span> {title}</h2>
      {children}
    </section>
  );
}

function Part({ n, part, title, status, children }: { n: number; part: ProjectPart; title: string; status: PartStatus; children: ReactNode }) {
  const PI = PART_ICON[part];
  return (
    <section className={`pj-part ${!status.done ? 'is-todo' : status.passed ? 'is-ok' : 'is-bad'}`} aria-label={title}>
      <header className="ms-stage-head">
        <span className="ms-stage-icon" aria-hidden="true"><PI /></span>
        <div className="grow">
          <span className="label">Parte {n} · {PROJECT_PART_LABEL[part]}</span>
          <h2>{title}</h2>
        </div>
        <span className={`pill pj-pill ${!status.done ? '' : status.passed ? 'st-passed' : 'st-failed'}`}>
          {!status.done ? 'pendente' : status.passed ? <><CircleCheck aria-hidden="true" /> passou</> : <><CircleX aria-hidden="true" /> não passou</>}
        </span>
      </header>
      {children}
    </section>
  );
}

/** Documento escrito: checagens automáticas (`checkText`) → autoavaliação pela rubrica → texto de referência. */
function TextPart({ s, p, draft, update }: { s: ProjectStage; p: MissionParams; draft: Draft; update: (f: (d: Draft) => Draft) => void }) {
  const t = s.text!;
  const pr = draft.prompt;
  const checks = useMemo(() => checkText(t, p, pr.text, s.task), [t, p, pr.text, s.task]);
  const allOk = checks.every((c) => c.ok);
  const [assessing, setAssessing] = useState(false);
  const locked = pr.confirmed;
  const need = passCriteriaOf(t.rubric.length, t.passCriteria);
  const len = pr.text.trim().length;
  const model = useMemo(() => t.modelAnswer.map((x) => fill(x, p)), [t, p]);
  const setText = (text: string) => update((d) => ({ ...d, prompt: { ...d.prompt, text } }));
  const toggle = (i: number) =>
    update((d) => ({ ...d, prompt: { ...d.prompt, met: d.prompt.met.includes(i) ? d.prompt.met.filter((x) => x !== i) : [...d.prompt.met, i].sort((a, b) => a - b) } }));
  const id = `pj-text-${s.id}`;

  return (
    <div className="ms-stage">
      <p className="ms-lead">{renderInline(fill(t.intro, p))}</p>
      <label className="label" htmlFor={id}>Seu {t.title}</label>
      <textarea
        id={id}
        className="ex-textarea ms-prompt"
        value={pr.text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t.placeholder}
        rows={12}
        readOnly={locked || assessing}
        spellCheck
      />
      <span className="ex-count">{len} caractere{len === 1 ? '' : 's'} · mínimo {t.minChars}</span>

      <section className="ms-checks" aria-label="Checagens automáticas">
        <span className="label">Checagens automáticas</span>
        <ul>
          {checks.map((c, i) => (
            <li key={i} className={c.ok ? 'is-ok' : 'is-bad'}>
              {c.ok ? <CircleCheck aria-label="ok" /> : <CircleX aria-label="falta" />}
              <span>{renderInline(c.label)}</span>
            </li>
          ))}
        </ul>
      </section>

      {!locked && !assessing && (
        <div className="q-actions">
          <button type="button" className="btn btn-primary" disabled={!allOk} onClick={() => setAssessing(true)}>
            <Check aria-hidden="true" /> Texto pronto: autoavaliar
          </button>
          {!allOk && <span className="muted" style={{ fontSize: 13 }}>Ajuste o texto até todas as checagens passarem.</span>}
        </div>
      )}

      {(assessing || locked) && (
        <fieldset className="ex-rubric" disabled={locked}>
          <legend className="label">Rubrica · marque só o que o seu texto cumpre (passa com {need} de {t.rubric.length})</legend>
          <ul className="ex-crit-list">
            {t.rubric.map((r, i) => {
              const on = pr.met.includes(i);
              return (
                <li key={i}>
                  <label className={`ex-crit${on ? ' is-on' : ''}`}>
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
          {!locked && (
            <div className="q-actions">
              <button type="button" className="btn btn-primary" onClick={() => update((d) => ({ ...d, prompt: { ...d.prompt, confirmed: true } }))}>
                <Check aria-hidden="true" /> Entregar o {t.title}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAssessing(false)}>Voltar a editar</button>
            </div>
          )}
        </fieldset>
      )}

      {locked && (
        <details className="pj-model" open>
          <summary>{t.title} de referência (compare com o seu)</summary>
          <div className="pj-model-body">
            {model.map((x, i) => <p key={i}>{renderInline(x)}</p>)}
          </div>
          <CopyButton text={model.join('\n\n')} label="Copiar a referência" />
        </details>
      )}
    </div>
  );
}

