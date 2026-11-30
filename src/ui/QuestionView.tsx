import { useMemo, useState, type KeyboardEvent } from 'react';
import { ArrowDown, ArrowUp, Check, CircleCheck, CircleX, X } from 'lucide-react';
import type { OpenQuestion, Question, ScenarioQuestion } from '../content/types';
import { isCorrect, seededPermutation, shuffledIndices, type AnswerValue } from '../lib/text';
import { CodeBlock, highlightLine, splitLines } from './highlight';
import { renderInline } from './RichText';
import { OpenView, ScenarioView } from './ExerciseViews';

/** Questões de reconhecimento (resposta fechada, corrigida na hora). */
type ClosedQuestion = Exclude<Question, OpenQuestion | ScenarioQuestion>;

const TYPE_LABEL: Record<ClosedQuestion['type'], string> = {
  mcq: 'Escolha uma',
  multi: 'Marque todas as corretas',
  output: 'Qual é a saída?',
  order: 'Coloque em ordem',
  numeric: 'Resposta numérica',
  bugline: 'Clique na linha com o bug',
};

const LETTERS = 'ABCDEFGH';

type Props = {
  question: Question;
  /** Semente para embaralhar (ex.: id da fase + índice). */
  seed: string;
  /**
   * Chamado uma vez, quando a resposta fica definitiva (em `aberta`: ao confirmar a
   * autoavaliação; em `cenario`: ao chegar no desfecho). `value` é a resposta dada.
   */
  onAnswered?: (correct: boolean, value: AnswerValue) => void;
  /** Versão compacta (mini-pergunta dentro do passo). */
  compact?: boolean;
  /** Só `aberta`/`cenario`: resposta salva para reabrir já respondida. */
  initial?: AnswerValue;
  /** Só `aberta`/`cenario`: mostra "Refazer" depois de responder. */
  retryable?: boolean;
  /**
   * Só `mcq`/`multi`: mostra as opções numa ordem embaralhada pela `seed` (determinística).
   * A resposta continua nos índices originais (`choice`/`choices`), então nota, rascunho e
   * gabarito não mudam. Usado nas missões, cujo conteúdo põe a certa sempre na mesma posição.
   */
  shuffleOptions?: boolean;
};

export function QuestionView(props: Props) {
  const q = props.question;
  if (q.type === 'aberta') return <OpenView {...props} question={q} />;
  if (q.type === 'cenario') return <ScenarioView {...props} question={q} />;
  return <ClosedQuestionView {...props} question={q} />;
}

function ClosedQuestionView({ question: q, seed, onAnswered, compact, shuffleOptions }: Props & { question: ClosedQuestion }) {
  const [submitted, setSubmitted] = useState<null | boolean>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [choices, setChoices] = useState<number[]>([]);
  const [text, setText] = useState('');
  const initialOrder = useMemo(() => (q.type === 'order' ? shuffledIndices(q.items.length, seed + q.prompt) : []), [q, seed]);
  const [order, setOrder] = useState<number[]>(initialOrder);
  // Ordem de exibição das opções (posição na tela → índice original).
  const nOpts = q.type === 'mcq' || q.type === 'multi' ? q.options.length : 0;
  const shown = useMemo(
    () => (shuffleOptions && nOpts > 1 ? seededPermutation(nOpts, `${seed}|${q.prompt}`) : Array.from({ length: nOpts }, (_, i) => i)),
    [shuffleOptions, nOpts, seed, q.prompt],
  );
  const [line, setLine] = useState<number | null>(null);

  const done = submitted !== null;

  const value: AnswerValue | null = (() => {
    switch (q.type) {
      case 'mcq': return choice === null ? null : { type: 'mcq', choice };
      case 'multi': return choices.length === 0 ? null : { type: 'multi', choices };
      case 'output': return text.trim() ? { type: 'output', text } : null;
      case 'numeric': return text.trim() ? { type: 'numeric', text } : null;
      case 'order': return { type: 'order', order };
      case 'bugline': return line === null ? null : { type: 'bugline', line };
    }
  })();

  const submit = () => {
    if (done || !value) return;
    const ok = isCorrect(q, value);
    setSubmitted(ok);
    onAnswered?.(ok, value);
  };

  const move = (pos: number, dir: -1 | 1) => {
    const next = [...order];
    const j = pos + dir;
    if (j < 0 || j >= next.length) return;
    [next[pos], next[j]] = [next[j], next[pos]];
    setOrder(next);
  };

  const onEnter = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className={`question${compact ? ' is-compact' : ''}`}>
      <span className="label">{TYPE_LABEL[q.type]}</span>
      <div className="q-prompt">{renderInline(q.prompt)}</div>

      {'code' in q && q.code && q.type !== 'bugline' && (
        <div className="q-code">
          <CodeBlock code={q.code} />
        </div>
      )}

      {q.type === 'mcq' && (
        <div className="q-options" role="radiogroup">
          {shown.map((i, pos) => {
            const o = q.options[i];
            const st = done ? (i === q.answer ? ' is-correct' : i === choice ? ' is-wrong' : '') : choice === i ? ' is-selected' : '';
            return (
              <button
                type="button"
                key={i}
                role="radio"
                aria-checked={choice === i}
                className={`q-option${st}`}
                onClick={() => !done && setChoice(i)}
                disabled={done}
              >
                <span className="q-marker round">
                  {done && i === q.answer ? <Check /> : done && i === choice ? <X /> : LETTERS[pos]}
                </span>
                <span>{renderInline(o)}</span>
              </button>
            );
          })}
        </div>
      )}

      {q.type === 'multi' && (
        <div className="q-options" role="group">
          {shown.map((i) => {
            const o = q.options[i];
            const picked = choices.includes(i);
            const right = q.answers.includes(i);
            const st = done
              ? right && picked ? ' is-correct' : !right && picked ? ' is-wrong' : right ? ' is-missed' : ''
              : picked ? ' is-selected' : '';
            return (
              <button
                type="button"
                key={i}
                role="checkbox"
                aria-checked={picked}
                className={`q-option${st}`}
                disabled={done}
                onClick={() => setChoices((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))}
              >
                <span className="q-marker">{picked ? <Check /> : null}</span>
                <span>{renderInline(o)}</span>
              </button>
            );
          })}
        </div>
      )}

      {(q.type === 'output' || q.type === 'numeric') && (
        <div className="q-input-row">
          <input
            className={`q-input${done ? (submitted ? ' is-correct' : ' is-wrong') : ''}`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onEnter}
            disabled={done}
            inputMode={q.type === 'numeric' ? 'decimal' : 'text'}
            placeholder={q.type === 'numeric' ? 'Digite um número' : 'Digite a saída exatamente'}
            aria-label="Sua resposta"
            autoComplete="off"
            spellCheck={false}
          />
          {q.type === 'numeric' && q.unit && <span className="q-unit">{q.unit}</span>}
        </div>
      )}

      {q.type === 'order' && (
        <ol className="q-order-list">
          {order.map((itemIdx, pos) => {
            const st = done ? (itemIdx === pos ? ' is-correct' : ' is-wrong') : '';
            return (
              <li key={itemIdx} className={`q-order-item${st}`}>
                <span className="q-marker">{pos + 1}</span>
                <span className="grow">{renderInline(q.items[itemIdx])}</span>
                {!done && (
                  <span className="q-order-btns">
                    <button type="button" onClick={() => move(pos, -1)} disabled={pos === 0} aria-label={`Mover "${q.items[itemIdx]}" para cima`}>
                      <ArrowUp />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(pos, 1)}
                      disabled={pos === order.length - 1}
                      aria-label={`Mover "${q.items[itemIdx]}" para baixo`}
                    >
                      <ArrowDown />
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {q.type === 'bugline' && (
        <div className="q-bug-code">
          <div className="q-bug-scroll" role="radiogroup" aria-label="Linhas do código">
            {splitLines(q.code).map((l, i) => {
              const n = i + 1;
              const st = done ? (n === q.answer ? ' is-correct' : n === line ? ' is-wrong' : '') : n === line ? ' is-selected' : '';
              return (
                <button
                  type="button"
                  key={i}
                  role="radio"
                  aria-checked={line === n}
                  aria-label={`Linha ${n}: ${l.trim() || '(vazia)'}`}
                  className={`q-bug-line${st}`}
                  onClick={() => setLine(n)}
                  disabled={done}
                >
                  <span className="ln">{n}</span>
                  <span className="src">{highlightLine(l, 'pseudo')}{l === '' ? ' ' : null}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!done && (
        <div className="q-actions">
          <button type="button" className={`btn ${compact ? 'btn-sm' : ''} btn-primary`} onClick={submit} disabled={!value}>
            <Check aria-hidden="true" /> Responder
          </button>
          {!value && <span className="muted" style={{ fontSize: 13 }}>{q.type === 'bugline' ? 'Clique numa linha.' : 'Escolha sua resposta.'}</span>}
        </div>
      )}

      {done && (
        <div className={`q-feedback ${submitted ? 'tone-ok' : 'tone-bad'}`} role="status">
          <div className="q-feedback-title">
            {submitted ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
            {submitted ? 'Correto!' : 'Não foi dessa vez.'}
          </div>
          {!submitted && <CorrectAnswer q={q} />}
          <div>{renderInline(q.explanation)}</div>
        </div>
      )}
    </div>
  );
}

function CorrectAnswer({ q }: { q: ClosedQuestion }) {
  switch (q.type) {
    case 'output':
      return <p className="q-correct-answer">Resposta esperada: <code>{q.answer}</code></p>;
    case 'numeric':
      return <p className="q-correct-answer">Resposta: <code>{q.answer.toLocaleString('pt-BR')}{q.unit ? ` ${q.unit}` : ''}</code>{q.tolerancePercent ? ` (±${q.tolerancePercent}%)` : ''}</p>;
    case 'order':
      return (
        <ol className="q-correct-answer" style={{ margin: '0 0 6px', paddingLeft: 20 }}>
          {q.items.map((it, i) => <li key={i}>{renderInline(it)}</li>)}
        </ol>
      );
    case 'bugline':
      return <p className="q-correct-answer">O bug está na linha <strong>{q.answer}</strong>.</p>;
    case 'multi':
      return <p className="q-correct-answer">As corretas estão marcadas em verde (tracejado = faltou marcar).</p>;
    default:
      return null;
  }
}
