/* Etapas da Missão com IA (vão no chunk "player"). */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowRight, Bot, Check, CircleCheck, CircleX, ClipboardCopy, Code2, Cpu, Download, FlaskConical, Globe, Laptop, LoaderCircle, Lock,
  MessageSquareWarning, Play, RotateCw, Shuffle, Square, SquareCheck, Timer, TriangleAlert, Upload,
} from 'lucide-react';
import type { AiMission, CodeLang, MissionCodeResult, MissionLocalSpec, MissionParams, OpenQuestion, Question } from '../../content/types';
import { highlightLang, LANG_INFO, resolve } from '../../lib/langs';
import { buildLocalInput, decodeOutputFile, expectedLocalLines, fillProgram, gradeLocalOutput, localFileName } from '../../lib/localMode';
import { checkPrompt, fill, runsInBrowser, type CodeMode, type HiddenSuite } from '../../lib/missions';
import { useLang } from '../../lib/progress';
import { loadPython, pythonReady, runPythonTests } from '../../lib/pyrunner';
import { runHiddenTests, type RunHandle } from '../../lib/sandbox';
import { AnswerReview } from '../../ui/ExerciseViews';
import { CodeBlock, FallbackTag, highlightLine } from '../../ui/highlight';
import { QuestionView } from '../../ui/QuestionView';
import { renderInline } from '../../ui/RichText';
import { codeHash, draftCode, withCode, type Draft, type DraftRun, type QA } from './draft';

/** Python (Pyodide) é mais lento que o V8: o limite padrão é este múltiplo do de JavaScript. */
export const PY_TIMEOUT_FACTOR = 5;

export type Update = (f: (d: Draft) => Draft) => void;

const plainText = (s: string) => s.replace(/\*\*|`/g, '');

/* ------------------------------------------------------------------ */
/* Copiar                                                              */
/* ------------------------------------------------------------------ */

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export function CopyButton({ text, label, disabled, primary }: { text: string; label: string; disabled?: boolean; primary?: boolean }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  useEffect(() => {
    if (state === 'idle') return;
    const t = window.setTimeout(() => setState('idle'), 2200);
    return () => window.clearTimeout(t);
  }, [state]);
  return (
    <button
      type="button"
      className={`btn btn-sm${primary ? ' btn-primary' : ''}`}
      disabled={disabled}
      onClick={() => void copyText(text).then((ok) => setState(ok ? 'ok' : 'fail'))}
    >
      {state === 'ok' ? <Check aria-hidden="true" /> : <ClipboardCopy aria-hidden="true" />}
      {state === 'ok' ? 'Copiado!' : state === 'fail' ? 'Não deu: copie do quadro abaixo' : label}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Sequência de questões (planejar, resultado sem código, curva, correções) */
/* ------------------------------------------------------------------ */

export function QuestionSeq({
  questions, answers, onAnswer, seedKey, label,
}: {
  questions: Question[];
  answers: (QA | null)[];
  onAnswer: (i: number, qa: QA) => void;
  seedKey: string;
  label?: string;
}) {
  const [focus, setFocus] = useState<number | null>(null);
  const n = questions.length;
  const firstOpen = questions.findIndex((_, i) => !answers[i]);
  const done = questions.filter((_, i) => answers[i]).length;
  const right = questions.filter((_, i) => answers[i]?.correct).length;
  const current = focus ?? firstOpen;

  return (
    <div className="ms-qseq">
      <div className="stepper-label ms-qseq-head">
        <span className="label">{label ?? 'Questões'} · {done} de {n}</span>
        <span className="count">{right} acerto{right === 1 ? '' : 's'}</span>
      </div>
      <ol className="ms-qlist">
        {questions.map((q, i) => {
          const a = answers[i];
          if (i === current) {
            return (
              <li key={i} className="ms-qcurrent">
                <QuestionView
                  key={`${seedKey}-${i}`}
                  question={q}
                  seed={`${seedKey}-${i}`}
                  shuffleOptions
                  initial={a?.value}
                  onAnswered={(ok, value) => {
                    onAnswer(i, { correct: ok, value });
                    setFocus(i);
                  }}
                />
                {a && firstOpen >= 0 && (
                  <div className="q-actions" style={{ marginTop: 12 }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setFocus(null)} autoFocus>
                      Próxima questão <ArrowRight aria-hidden="true" />
                    </button>
                  </div>
                )}
              </li>
            );
          }
          if (!a) return null;
          return (
            <li key={i} className={`ms-qdone ${a.correct ? 'is-ok' : 'is-bad'}`}>
              {a.correct ? <CircleCheck aria-label="acertou" /> : <CircleX aria-label="errou" />}
              <details>
                <summary>{i + 1}. {plainText(q.prompt)}</summary>
                {q.type === 'aberta' || q.type === 'cenario' ? (
                  <AnswerReview question={q} value={a.value} />
                ) : (
                  <p className="ms-expl">{renderInline(q.explanation)}</p>
                )}
              </details>
            </li>
          );
        })}
      </ol>
      {firstOpen >= 0 && current !== firstOpen && <p className="muted ms-left">Faltam {n - done} de {n}.</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Prompt                                                              */
/* ------------------------------------------------------------------ */

export function PromptStage({ m, p, draft, update, context }: { m: AiMission; p: MissionParams; draft: Draft; update: Update; context: string }) {
  const pr = draft.prompt;
  const checks = useMemo(() => checkPrompt(m, p, pr.text), [m, p, pr.text]);
  const allOk = checks.every((c) => c.ok);
  const [assessing, setAssessing] = useState(false);
  const locked = pr.confirmed;
  const setText = (text: string) => update((d) => ({ ...d, prompt: { ...d.prompt, text } }));
  const toggle = (i: number) =>
    update((d) => ({ ...d, prompt: { ...d.prompt, met: d.prompt.met.includes(i) ? d.prompt.met.filter((x) => x !== i) : [...d.prompt.met, i].sort((a, b) => a - b) } }));
  const len = pr.text.trim().length;

  return (
    <div className="ms-stage">
      <p className="ms-lead">{renderInline(m.prompt.intro)}</p>
      <div className="ms-copy-row">
        <CopyButton text={context} label="Copiar contexto da missão" primary />
        <CopyButton text={pr.text} label="Copiar meu prompt" disabled={len === 0} />
      </div>
      <label className="label" htmlFor="ms-prompt">Seu prompt (o que você vai mandar para a IA)</label>
      <textarea
        id="ms-prompt"
        className="ex-textarea ms-prompt"
        value={pr.text}
        onChange={(e) => setText(e.target.value)}
        placeholder={m.prompt.placeholder}
        rows={10}
        readOnly={locked || assessing}
        spellCheck
      />
      <span className="ex-count">{len} caractere{len === 1 ? '' : 's'}</span>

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
            <Check aria-hidden="true" /> Prompt pronto: autoavaliar
          </button>
          {!allOk && <span className="muted" style={{ fontSize: 13 }}>Ajuste o texto até todas as checagens passarem.</span>}
        </div>
      )}

      {(assessing || locked) && (
        <fieldset className="ex-rubric" disabled={locked}>
          <legend className="label">Checklist · autoavaliação (não vale nota: é o seu roteiro)</legend>
          <ul className="ex-crit-list">
            {m.prompt.rubric.map((r, i) => {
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
                <Check aria-hidden="true" /> Confirmar prompt
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAssessing(false)}>Voltar a editar</button>
            </div>
          )}
        </fieldset>
      )}

      {locked && (
        <div className="q-feedback tone-ok ms-go-ai" role="status">
          <div className="q-feedback-title"><Bot aria-hidden="true" /> Agora sim: use a sua IA.</div>
          <p>
            Cole o <strong>contexto da missão</strong> e o <strong>seu prompt</strong> na IA que você usa. Converse: peça perguntas,
            testes e explicações. Quando tiver o resultado, siga para a próxima etapa e entregue — o app confere.
          </p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Resultado com código                                                */
/* ------------------------------------------------------------------ */

export function CodeStage({ m, r, p, seed, draft, update, suite }: {
  /** Só o `id` é usado (nome do arquivo de entrada no modo local): serve para missões e etapas do Projeto final. */
  m: { id: string }; r: MissionCodeResult; p: MissionParams; seed: string; draft: Draft; update: Update; suite: HiddenSuite;
}) {
  const want = useLang();
  // Linguagem do código da missão: a escolhida, ou JavaScript se a missão ainda não foi traduzida.
  const lang: CodeLang = r.shownLang ?? 'javascript';
  const browserOk = runsInBrowser(lang);
  const localOk = !!r.local;
  const mode: CodeMode = draft.mode === 'local' && localOk ? 'local' : browserOk ? 'browser' : 'local';
  const delivered = !!draft.result;
  const setMode = (md: CodeMode) => update((d) => ({ ...d, mode: md }));

  return (
    <div className="ms-stage">
      <div className="ms-lang-row">
        <span className="pill"><Code2 aria-hidden="true" /> {LANG_INFO[lang].label}</span>
        {r.langFallback && <FallbackTag want={want} from={lang} />}
        {browserOk && localOk && !delivered && (
          <div className="ms-mode" role="radiogroup" aria-label="Como entregar o código">
            <button type="button" role="radio" aria-checked={mode === 'browser'} className={mode === 'browser' ? 'is-on' : ''} onClick={() => setMode('browser')}>
              <Globe aria-hidden="true" /> No navegador
            </button>
            <button type="button" role="radio" aria-checked={mode === 'local'} className={mode === 'local' ? 'is-on' : ''} onClick={() => setMode('local')}>
              <Laptop aria-hidden="true" /> Modo local
            </button>
          </div>
        )}
      </div>
      {mode === 'browser' ? (
        <BrowserRun r={r} p={p} lang={lang} draft={draft} update={update} suite={suite} onLocal={localOk ? () => setMode('local') : undefined} />
      ) : r.local ? (
        <LocalRun m={m} r={r as MissionCodeResult & { local: MissionLocalSpec }} p={p} seed={seed} lang={lang} draft={draft} update={update} suite={suite} />
      ) : (
        <p className="ms-run-msg"><TriangleAlert aria-hidden="true" /> Esta missão ainda não tem modo local.</p>
      )}
      {delivered && draft.result && (
        <div className={`q-feedback ${draft.result.passed ? 'tone-ok' : 'tone-bad'}`} role="status">
          <div className="q-feedback-title">
            {draft.result.passed ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
            {draft.result.passed ? 'Resultado entregue: passou em todos os testes ocultos.' : `Resultado entregue com ${Math.round(draft.result.score * 100)}%: esta etapa não passou.`}
          </div>
        </div>
      )}
    </div>
  );
}

/** Painel com o resultado de uma execução (navegador ou modo local). */
function RunReport({ run, fresh, r, staleText }: { run: DraftRun; fresh: boolean; r: MissionCodeResult; staleText: string }) {
  const tagHint = (id: string) => r.tags.find((t) => t.id === id)?.hint ?? id;
  return (
    <section className={`ms-run ${run.passed === run.total && run.status === 'ok' ? 'is-ok' : 'is-bad'}`} aria-live="polite">
      <div className="ms-run-head">
        <FlaskConical aria-hidden="true" />
        <strong className="ms-run-count">{run.passed} de {run.total} {run.mode === 'local' ? 'casos' : 'testes'} passaram</strong>
        <span className="muted">{run.mode === 'local' ? 'conferido agora' : `em ${run.ms} ms`}{fresh ? '' : ` · ${staleText}`}</span>
      </div>
      <div className="bar"><div className="bar-fill" style={{ width: `${run.total ? (run.passed / run.total) * 100 : 0}%` }} /></div>
      {(run.status === 'compile' || run.status === 'timeout' || (run.mode === 'local' && run.message)) && (
        <p className="ms-run-msg"><TriangleAlert aria-hidden="true" /> {run.message}</p>
      )}
      {run.failedTags.length > 0 && (
        <p className="ms-run-hint">
          <MessageSquareWarning aria-hidden="true" />
          <span>
            <strong>Dica:</strong> falhou em “{tagHint(run.failedTags[0])}”
            {run.failedTags.length > 1 && <> e em mais {run.failedTags.length - 1} tipo(s) de caso</>}.
            {run.status === 'ok' && run.mode !== 'local' && run.message && <> Erro: <code>{run.message.slice(0, 140)}</code></>}
          </span>
        </p>
      )}
    </section>
  );
}

/** Código colado e rodado no navegador: JavaScript num Web Worker; Python no Pyodide. */
function BrowserRun({ r, p, lang, draft, update, suite, onLocal }: {
  r: MissionCodeResult; p: MissionParams; lang: CodeLang; draft: Draft; update: Update; suite: HiddenSuite; onLocal?: () => void;
}) {
  const [running, setRunning] = useState(false);
  const [py, setPy] = useState<'idle' | 'loading' | 'ready' | 'error'>(() => (lang === 'python' && pythonReady() ? 'ready' : 'idle'));
  const [pyErr, setPyErr] = useState('');
  const handle = useRef<RunHandle | null>(null);
  const alive = useRef(true);
  const starter = fill(resolve(r.starter, lang), p);
  const code = draftCode(draft, lang, starter);
  const fnName = resolve(r.functionName, lang);
  const isPy = lang === 'python';
  const timeout = isPy ? r.pythonTimeoutMs ?? (r.timeoutMs ?? 2000) * PY_TIMEOUT_FACTOR : r.timeoutMs ?? 2000;
  const key = codeHash(`browser|${lang}|${code}`);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      handle.current?.cancel();
    };
  }, []);

  // Python: baixa e inicia o Pyodide só agora (o aluno escolheu Python e abriu esta etapa).
  const startPy = () => {
    setPy('loading');
    setPyErr('');
    loadPython().then(
      () => alive.current && setPy('ready'),
      (e: unknown) => {
        if (!alive.current) return;
        setPy('error');
        setPyErr(String((e as Error)?.message ?? e));
      },
    );
  };
  useEffect(() => {
    if (isPy && py === 'idle') startPy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPy]);

  const delivered = !!draft.result;
  const run = draft.run && draft.run.mode !== 'local' ? draft.run : undefined;
  const fresh = !!run && run.codeHash === key;

  const start = () => {
    if (running || delivered || (isPy && py !== 'ready')) return;
    setRunning(true);
    const h = isPy ? runPythonTests(code, fnName, suite, timeout) : runHiddenTests(code, fnName, suite, timeout);
    handle.current = h;
    void h.done.then((g) => {
      if (!alive.current) return;
      handle.current = null;
      setRunning(false);
      if (isPy && g.status === 'timeout') setPy(pythonReady() ? 'ready' : 'idle');
      update((d) => ({ ...d, run: { ...g, codeHash: key, at: Date.now(), lang, mode: 'browser' } }));
    });
  };
  // Depois de um timeout o worker do Python é descartado: recarrega sozinho (já em cache).
  useEffect(() => {
    if (isPy && py === 'idle' && !running) startPy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [py, running]);

  const deliver = () => {
    if (!run || !fresh) return;
    update((d) => ({ ...d, result: { score: run.total ? run.passed / run.total : 0, passed: run.passed === run.total && run.total > 0 } }));
  };
  const setCode = (c: string) => update((d) => withCode(d, lang, c));
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const el = e.currentTarget;
      const { selectionStart: a, selectionEnd: b, value } = el;
      setCode(`${value.slice(0, a)}${isPy ? '    ' : '  '}${value.slice(b)}`);
      const w = isPy ? 4 : 2;
      requestAnimationFrame(() => el.setSelectionRange(a + w, a + w));
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      start();
    }
  };

  return (
    <>
      <p className="ms-lead">
        Cole o código final da função <code>{resolve(r.signature, lang)}</code>, em{' '}
        <strong>{isPy ? 'Python 3 (só a biblioteca padrão)' : 'JavaScript puro (sem tipos TypeScript)'}</strong>. O app roda o seu código num{' '}
        <strong>Web Worker isolado</strong>{isPy ? ' com o Python do Pyodide' : ''} — sem acesso à página nem à rede, com limite de {timeout / 1000} s — contra{' '}
        <strong>{suite.args.length} testes ocultos</strong> gerados pela sua semente, inclusive casos de borda que o enunciado não mostra.
        Você vê só quantos passaram e o tipo de caso que falhou.
      </p>
      {isPy && py !== 'ready' && (
        <div className={`ms-py ${py === 'error' ? 'is-bad' : ''}`} role="status" aria-live="polite">
          {py === 'error' ? (
            <>
              <TriangleAlert aria-hidden="true" />
              <span>
                Não deu para baixar o Python ({pyErr || 'falha de rede'}).{' '}
                <button type="button" className="btn btn-sm" onClick={startPy}><RotateCw aria-hidden="true" /> Tentar de novo</button>{' '}
                {onLocal && <button type="button" className="btn btn-sm btn-primary" onClick={onLocal}><Laptop aria-hidden="true" /> Usar o modo local</button>}
              </span>
            </>
          ) : (
            <>
              <LoaderCircle className="spin" aria-hidden="true" />
              <span>Baixando o Python (Pyodide, ~10 MB, só na primeira vez; depois fica no cache do navegador)…</span>
            </>
          )}
        </div>
      )}
      <label className="label" htmlFor="ms-code">Seu código ({LANG_INFO[lang].label})</label>
      <textarea
        id="ms-code"
        className="ms-code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={onKey}
        rows={16}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        readOnly={delivered}
        aria-describedby="ms-code-hint"
      />
      <span id="ms-code-hint" className="ex-kbd-hint"><span className="kbd">Tab</span> indenta · <span className="kbd">Ctrl</span>+<span className="kbd">Enter</span> roda os testes</span>

      {!delivered && (
        <div className="q-actions">
          <button type="button" className="btn btn-primary" onClick={start} disabled={running || (isPy && py !== 'ready')}>
            {running ? <LoaderCircle className="spin" aria-hidden="true" /> : <Play aria-hidden="true" />}
            {running ? 'Rodando…' : 'Rodar testes ocultos'}
          </button>
          {running && (
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => handle.current?.cancel()}>Interromper</button>
          )}
        </div>
      )}

      {run && <RunReport run={run} fresh={fresh} r={r} staleText={run.lang && run.lang !== lang ? `rodado em ${LANG_INFO[run.lang].label}` : 'código mudou desde esta execução'} />}

      {!delivered && run && (
        <div className="q-actions">
          <button type="button" className={`btn${run.passed === run.total && fresh ? ' btn-primary' : ''}`} onClick={deliver} disabled={!fresh || running}>
            <Check aria-hidden="true" /> Entregar este resultado
          </button>
          <span className="muted" style={{ fontSize: 13 }}>
            {!fresh ? 'Rode os testes de novo: o código mudou.' : run.passed === run.total ? 'Tudo passou. Pode entregar.' : 'A etapa só passa com 100% dos testes. Dá para ajustar com a IA e rodar de novo.'}
          </span>
        </div>
      )}
    </>
  );
}

const RUN_HOW: Record<CodeLang, { file: string; steps: string[] }> = {
  javascript: { file: 'solucao.js', steps: ['node solucao.js {entrada} > saida.txt'] },
  python: { file: 'solucao.py', steps: ['python solucao.py {entrada} > saida.txt'] },
  java: { file: 'Main.java', steps: ['java Main.java {entrada} > saida.txt', '(Java 11+ roda o arquivo direto, sem javac)'] },
  csharp: { file: 'Program.cs', steps: ['dotnet new console -o missao   (só na primeira vez; troque o missao/Program.cs pelo baixado)', 'dotnet run --project missao -- {entrada} > saida.txt'] },
};

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Modo local: baixa a entrada da semente, roda no computador e cola a saída. */
function LocalRun({ m, r, p, seed, lang, draft, update, suite }: {
  m: { id: string }; r: MissionCodeResult & { local: MissionLocalSpec }; p: MissionParams; seed: string; lang: CodeLang; draft: Draft; update: Update; suite: HiddenSuite;
}) {
  const [out, setOut] = useState('');
  const delivered = !!draft.result;
  const cases = useMemo(() => suite.args.map((args, i) => ({ tag: suite.tags[i], args })), [suite]);
  const input = useMemo(() => buildLocalInput(r.local, p, cases), [r, p, cases]);
  const expected = useMemo(() => expectedLocalLines(r, p, cases), [r, p, cases]);
  const fileName = localFileName(m.id, seed);
  const how = RUN_HOW[lang];
  const program = useMemo(() => fillProgram(fill(resolve(r.local.main, lang), p), fill(resolve(r.starter, lang), p)), [r, lang, p]);
  const complexity = useMemo(() => r.local.complexity?.(p), [r, p]);
  const key = codeHash(`local|${lang}|${out}`);
  const run = draft.run && draft.run.mode === 'local' ? draft.run : undefined;
  const fresh = !!run && run.codeHash === key && out.trim() !== '';
  const kb = Math.max(1, Math.round(new Blob([input]).size / 1024));

  const check = () => {
    const g = gradeLocalOutput(out, expected, suite.tags);
    update((d) => ({ ...d, run: { ...g, ms: 0, codeHash: key, at: Date.now(), lang, mode: 'local' } }));
  };
  const onFile = (f: File | undefined) => {
    if (!f) return;
    void f.arrayBuffer().then((b) => setOut(decodeOutputFile(b)));
  };
  const deliver = () => {
    if (!run || !fresh || (complexity && !draft.localQ)) return;
    const extra = complexity ? 1 : 0;
    const qOk = complexity ? !!draft.localQ?.correct : true;
    const score = (run.passed + (complexity && qOk ? 1 : 0)) / (run.total + extra || 1);
    update((d) => ({ ...d, result: { score, passed: run.passed === run.total && run.total > 0 && qOk } }));
  };

  return (
    <>
      <p className="ms-lead">
        No <strong>modo local</strong> o seu programa roda no <strong>seu computador</strong>: o app gera, pela sua semente, um arquivo com os{' '}
        <strong>{suite.args.length} casos ocultos</strong> (os de borda incluídos, sem as respostas). Você roda o programa com esse arquivo na entrada,
        cola a saída aqui e o app confere cada linha. Você vê só quantos casos passaram e o tipo de caso que falhou.
      </p>
      <ol className="ms-local">
        <li>
          <span className="label">1. Baixe a entrada</span>
          <div className="chip-row">
            <button type="button" className="btn btn-sm btn-primary" onClick={() => download(fileName, input)}>
              <Download aria-hidden="true" /> {fileName} <small>({kb} KB)</small>
            </button>
            <CopyButton text={input} label="Copiar a entrada" />
          </div>
          <details className="ms-format">
            <summary>Formato do arquivo</summary>
            <p>Linha 1: o número de casos. Depois, cada caso:</p>
            <ul>{r.local.input.map((s, i) => <li key={i}>{renderInline(fill(s, p))}</li>)}</ul>
            <p>Saída: <strong>uma linha por caso</strong>, na mesma ordem:</p>
            <ul>{r.local.output.map((s, i) => <li key={i}>{renderInline(fill(s, p))}</li>)}</ul>
          </details>
        </li>
        <li>
          <span className="label">2. Monte o programa ({LANG_INFO[lang].label})</span>
          <p className="muted">
            O esqueleto já lê a entrada e imprime a saída: troque só a função <code>{resolve(r.signature, lang)}</code> pela sua.
          </p>
          <div className="chip-row">
            <button type="button" className="btn btn-sm" onClick={() => download(how.file, program)}><Download aria-hidden="true" /> {how.file}</button>
            <CopyButton text={program} label="Copiar o esqueleto" />
          </div>
          <details className="ms-format">
            <summary>Ver o esqueleto</summary>
            <CodeBlock code={program} lang={highlightLang(lang)} />
          </details>
        </li>
        <li>
          <span className="label">3. Rode no terminal</span>
          <pre className="ms-cmd">{how.steps.map((s) => s.replace(/\{entrada\}/g, fileName)).join('\n')}</pre>
        </li>
        <li>
          <span className="label">4. Cole a saída (ou carregue o saida.txt)</span>
          <textarea
            className="ms-code ms-out"
            value={out}
            onChange={(e) => setOut(e.target.value)}
            rows={8}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            readOnly={delivered}
            placeholder={`${suite.args.length} linhas, uma por caso`}
            aria-label="Saída do seu programa"
          />
          {!delivered && (
            <div className="q-actions">
              <button type="button" className="btn btn-primary" onClick={check} disabled={!out.trim()}>
                <FlaskConical aria-hidden="true" /> Conferir saída
              </button>
              <label className="btn btn-sm btn-ghost ms-file">
                <Upload aria-hidden="true" /> Carregar arquivo
                <input type="file" accept=".txt,text/plain" onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
            </div>
          )}
        </li>
      </ol>

      {run && <RunReport run={run} fresh={fresh} r={r} staleText="cole a saída de novo para entregar" />}

      {complexity && (
        <div className="ms-complexity">
          <p className="ms-run-msg">
            <Timer aria-hidden="true" />
            <span>
              <strong>No modo local o tempo não é medido</strong> (cada computador é de um jeito). No navegador, o caso grande cobra a
              complexidade com um limite de tempo; aqui, ela vale como esta pergunta.
            </span>
          </p>
          <QuestionView
            question={complexity}
            seed={`${seed}-complexidade`}
            shuffleOptions
            initial={draft.localQ?.value}
            onAnswered={(ok, value) => update((d) => ({ ...d, localQ: { correct: ok, value } }))}
          />
        </div>
      )}

      {!delivered && run && (
        <div className="q-actions">
          <button
            type="button"
            className={`btn${run.passed === run.total && fresh && (!complexity || draft.localQ) ? ' btn-primary' : ''}`}
            onClick={deliver}
            disabled={!fresh || (!!complexity && !draft.localQ)}
          >
            <Check aria-hidden="true" /> Entregar este resultado
          </button>
          <span className="muted" style={{ fontSize: 13 }}>
            {!fresh
              ? 'Confira a saída de novo antes de entregar.'
              : complexity && !draft.localQ
                ? 'Responda a pergunta de complexidade.'
                : run.passed === run.total
                  ? 'Todos os casos passaram. Pode entregar.'
                  : 'A etapa só passa com 100% dos casos. Ajuste o programa e confira de novo.'}
          </span>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Revisar a IA                                                        */
/* ------------------------------------------------------------------ */

const KIND_LABEL: Record<string, string> = {
  alucinacao: 'alucinação',
  complexidade: 'complexidade',
  borda: 'caso de borda',
  tradeoff: 'trade-off',
  estimativa: 'estimativa',
  consistencia: 'consistência',
  logica: 'lógica',
};

export const MIN_NOTE = 12;

export function ReviewStage({ m, p, draft, update, seedKey }: { m: AiMission; p: MissionParams; draft: Draft; update: Update; seedKey: string }) {
  const ai = m.aiAnswer;
  const want = useLang();
  // Conteúdo já resolvido na linguagem do aluno (`localize`); `resolve` só satisfaz os tipos.
  const lines = useMemo(() => resolve(ai.lines).map((l) => fill(l, p)), [ai, p]);
  const errLine = (e: (typeof ai.errors)[number]) => resolve(e.line);
  const fixes = useMemo(() => ai.errors.map((e) => e.fix(p)), [ai, p]);
  const rv = draft.review;
  const errorLines = new Set(ai.errors.map(errLine));
  const marked = new Set(rv.marked);
  const canSubmit = rv.marked.length > 0 && rv.marked.every((l) => (rv.notes[String(l)] ?? '').trim().length >= MIN_NOTE);

  const toggle = (n: number) => {
    if (rv.submitted) return;
    update((d) => {
      const has = d.review.marked.includes(n);
      return { ...d, review: { ...d.review, marked: has ? d.review.marked.filter((x) => x !== n) : [...d.review.marked, n].sort((a, b) => a - b) } };
    });
  };
  const setNote = (n: number, text: string) => update((d) => ({ ...d, review: { ...d.review, notes: { ...d.review.notes, [String(n)]: text } } }));

  return (
    <div className="ms-stage">
      <p className="ms-lead">
        Esta é uma resposta de IA <strong>plausível</strong> para a sua missão — com erros plantados: alucinação, conta ou complexidade
        errada, caso de borda esquecido, trade-off ignorado. Clique nas linhas que estão <strong>erradas</strong> e diga, em poucas
        palavras, o que está errado e como corrigir. Marcar linha certa desconta ponto.
      </p>
      <div className="ms-ai">
        <div className="ms-ai-who">
          <span className="ms-ai-avatar" aria-hidden="true"><Bot /></span><span className="label">Resposta da IA</span>
          {ai.lang === 'js' && ai.shownLang && <span className="pill">{LANG_INFO[ai.shownLang].label}</span>}
          {ai.lang === 'js' && ai.langFallback && ai.shownLang && <FallbackTag want={want} from={ai.shownLang} />}
        </div>
        <p className="ms-ai-intro">{renderInline(fill(ai.intro, p))}</p>
        <div className={`ms-ai-lines${ai.lang === 'js' ? ' is-code' : ''}`} role="group" aria-label="Linhas da resposta da IA">
          {lines.map((l, i) => {
            const n = i + 1;
            const on = marked.has(n);
            let st = on ? ' is-marked' : '';
            if (rv.submitted) st = errorLines.has(n) ? (on ? ' is-hit' : ' is-missed') : on ? ' is-false' : '';
            return (
              <button
                type="button"
                key={i}
                className={`ms-ai-line${st}`}
                aria-pressed={on}
                aria-label={`Linha ${n}: ${l.trim() || '(vazia)'}`}
                onClick={() => toggle(n)}
                disabled={rv.submitted}
              >
                <span className="ln">{n}</span>
                <span className="src">{ai.lang === 'js' ? highlightLine(l, highlightLang(ai.shownLang ?? 'javascript')) : renderInline(l)}{l === '' ? ' ' : null}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!rv.submitted && (
        <>
          {rv.marked.length > 0 ? (
            <ul className="ms-notes">
              {rv.marked.map((n) => (
                <li key={n}>
                  <label className="label" htmlFor={`ms-note-${n}`}>Linha {n}: o que está errado e como corrigir</label>
                  <input
                    id={`ms-note-${n}`}
                    className="q-input"
                    value={rv.notes[String(n)] ?? ''}
                    onChange={(e) => setNote(n, e.target.value)}
                    placeholder="Ex.: está errado porque…; o certo é…"
                    autoComplete="off"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted" style={{ fontSize: 14 }}>Nenhuma linha marcada ainda.</p>
          )}
          <div className="q-actions">
            <button type="button" className="btn btn-primary" disabled={!canSubmit} onClick={() => update((d) => ({ ...d, review: { ...d.review, submitted: true } }))}>
              <Check aria-hidden="true" /> Entregar revisão
            </button>
            {!canSubmit && <span className="muted" style={{ fontSize: 13 }}>Marque pelo menos uma linha e justifique cada marcação ({MIN_NOTE}+ caracteres).</span>}
          </div>
        </>
      )}

      {rv.submitted && (
        <>
          <p className="ms-review-sum">
            Você achou <strong>{rv.marked.filter((l) => errorLines.has(l)).length} de {ai.errors.length}</strong> erros plantados
            {rv.marked.filter((l) => !errorLines.has(l)).length > 0 && <> e marcou <strong>{rv.marked.filter((l) => !errorLines.has(l)).length}</strong> linha(s) certa(s) como erradas</>}.
            Agora, para cada erro, escolha a correção.
          </p>
          <ol className="ms-errors">
            {ai.errors.map((e) => (
              <li key={errLine(e)} className={marked.has(errLine(e)) ? 'is-hit' : 'is-missed'}>
                <div className="ms-err-head">
                  <span className="pill">Linha {errLine(e)}</span>
                  <span className="pill tone tone-coral">{KIND_LABEL[e.kind] ?? e.kind}</span>
                  {marked.has(errLine(e)) ? <span className="ms-err-found"><CircleCheck aria-hidden="true" /> você marcou</span> : <span className="ms-err-found is-missed"><CircleX aria-hidden="true" /> passou batido</span>}
                </div>
                <p>{renderInline(fill(e.why, p))}</p>
                {rv.notes[String(errLine(e))] && <p className="ms-your-note"><strong>Sua nota:</strong> {rv.notes[String(errLine(e))]}</p>}
              </li>
            ))}
          </ol>
          <QuestionSeq
            questions={fixes}
            answers={ai.errors.map((_, i) => rv.fixes[i] ?? null)}
            onAnswer={(i, qa) => update((d) => {
              const f = [...d.review.fixes];
              f[i] = qa;
              return { ...d, review: { ...d.review, fixes: f } };
            })}
            seedKey={`${seedKey}-fix`}
            label="Correções"
          />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Curva e teach-back                                                  */
/* ------------------------------------------------------------------ */

export function CurveStage({ title, text, questions, draft, update, seedKey }: {
  title: string; text: string; questions: Question[]; draft: Draft; update: Update; seedKey: string;
}) {
  return (
    <div className="ms-stage">
      <div className="ms-twist">
        <span className="label"><Shuffle aria-hidden="true" /> Mudança de requisito (sorteada pela sua semente)</span>
        <h3>{title}</h3>
        <p>{renderInline(text)}</p>
      </div>
      <p className="ms-lead">Sem refazer tudo: o que quebra na sua solução e o que você mudaria?</p>
      <QuestionSeq
        questions={questions}
        answers={questions.map((_, i) => draft.curve[i] ?? null)}
        onAnswer={(i, qa) => update((d) => {
          const c = [...d.curve];
          c[i] = qa;
          return { ...d, curve: c };
        })}
        seedKey={`${seedKey}-curva`}
        label="Curva"
      />
    </div>
  );
}

export function TeachStage({ q, draft, update }: { q: OpenQuestion; draft: Draft; update: Update }) {
  return (
    <div className="ms-stage">
      <p className="ms-lead">
        Última etapa: explique com as <strong>suas</strong> palavras. Aqui não adianta colar da IA — o objetivo é você perceber o que
        entendeu de verdade. Depois compare com a referência e marque, com honestidade, o que a sua explicação atende.
      </p>
      <QuestionView
        question={q}
        seed="teach"
        initial={draft.teach?.value}
        onAnswered={(ok, value) => update((d) => ({ ...d, teach: { correct: ok, value } }))}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Regras                                                              */
/* ------------------------------------------------------------------ */

export function RulesBody({ kind }: { kind: 'code' | 'design' }) {
  return (
    <div className="ms-rules">
      <ul className="ms-rule-list">
        <li><Bot aria-hidden="true" /><span><strong>Pode (e deve) usar IA</strong> — a partir da etapa do prompt. O que vale nota é o seu julgamento: planejar, especificar, conferir e explicar.</span></li>
        <li><Shuffle aria-hidden="true" /><span><strong>Sua missão é só sua.</strong> Uma semente sorteia números e regras: resposta de colega ou da internet não serve.</span></li>
        <li><Lock aria-hidden="true" /><span><strong>Pense antes.</strong> A IA só entra depois do planejamento: entrada, saída, regras e critério de aceite primeiro.</span></li>
        <li>
          {kind === 'code' ? <Cpu aria-hidden="true" /> : <FlaskConical aria-hidden="true" />}
          <span>
            {kind === 'code'
              ? <><strong>O app confere de verdade.</strong> Seu código roda contra testes ocultos (com casos de borda). Você vê quantos passaram e o tipo de caso que falhou — não as entradas.</>
              : <><strong>O app confere de verdade.</strong> Capacidade e escolhas estruturais são corrigidas automaticamente, com tolerância de estimativa.</>}
          </span>
        </li>
        <li><MessageSquareWarning aria-hidden="true" /><span><strong>A IA erra com confiança.</strong> Você vai revisar uma resposta de IA com erros plantados — e depois o requisito muda.</span></li>
        <li><ClipboardCopy aria-hidden="true" /><span><strong>Nada sai do seu navegador.</strong> Sem servidor e sem chave de API: você usa a IA que já tem e copia o contexto da missão com um botão.</span></li>
      </ul>
      <div className="ms-tips">
        <span className="label">Como dialogar com a IA (em vez de pedir pronto)</span>
        <ul>
          <li>“Antes de responder, me faça as perguntas que faltam para não assumir nada.”</li>
          <li>“Proponha casos de teste — inclusive de borda — antes do código.”</li>
          <li>“Explique cada linha / cada número. Onde você pode estar errado?”</li>
          <li>Refaça uma conta à mão e compare. Se discordar, mostre o porquê.</li>
          <li>Ao ver um erro, cole a mensagem e peça <em>hipóteses</em>, não a correção pronta.</li>
        </ul>
      </div>
    </div>
  );
}
