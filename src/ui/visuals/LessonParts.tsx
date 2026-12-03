import { Check, SquareCode, Minus, Plus, RefreshCw, Dot } from 'lucide-react';
import type { CodeVisual, Lesson } from '../../content/types';
import { codeFor, highlightLang, isCodeLang, resolve, shownLangLabel } from '../../lib/langs';
import { useLang } from '../../lib/progress';
import { FallbackTag, highlightLine, splitLines } from '../highlight';
import { renderInline } from '../RichText';
import { stageChanges, visualAt } from './stageInfo';

/** Stepper inferior: bolinhas numeradas ligadas por linha, com título curto. */
export function Stepper({ lesson, idx, done, onGo }: { lesson: Lesson; idx: number; done: boolean; onGo: (i: number) => void }) {
  const total = lesson.steps.length;
  return (
    <nav className="stepper-card" aria-label="Passos da lição">
      <div className="stepper-head">
        <span className="label">Nesta lição</span>
        <span className="stepper-count">Passo {idx + 1} de {total}</span>
      </div>
      <ol className="stepper" style={{ ['--n' as string]: total }}>
        {lesson.steps.map((st, i) => {
          const isDone = i < idx || done;
          const cls = `${i === idx ? 'is-active' : ''}${isDone && i !== idx ? ' is-done' : ''}${i < idx ? ' is-past' : ''}`;
          return (
            <li key={i} className={cls}>
              <button
                type="button"
                onClick={() => onGo(i)}
                aria-label={`Passo ${i + 1}: ${st.title}`}
                aria-current={i === idx ? 'step' : undefined}
                title={st.title}
              >
                <span className="stepper-dot">{isDone && i !== idx ? <Check aria-hidden="true" strokeWidth={3} /> : i + 1}</span>
                <span className="stepper-title">{st.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** "Você vai aprender": marca os objetivos conforme o avanço. */
export function LearnCard({ lesson, idx, done }: { lesson: Lesson; idx: number; done: boolean }) {
  const n = lesson.objectives.length;
  const progress = done ? 1 : idx / Math.max(lesson.steps.length - 1, 1);
  return (
    <section className="card aux-card">
      <span className="label">Você vai aprender</span>
      <ul className="checklist">
        {lesson.objectives.map((o, i) => {
          const ok = done || progress >= (i + 1) / n - 1e-6;
          return (
            <li key={i} className={ok ? 'is-done' : undefined}>
              <span className="check-box-ui" aria-hidden="true">{ok && <Check strokeWidth={3.2} />}</span>
              <span>{renderInline(o)}</span>
              <span className="sr-only">{ok ? '(visto)' : '(a seguir)'}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** "O que mudou" no palco neste passo. */
export function ChangesList({ lesson, idx }: { lesson: Lesson; idx: number }) {
  const changes = stageChanges(lesson, idx);
  if (!changes.length) return null;
  const Icon = { '+': Plus, '−': Minus, '~': RefreshCw, '•': Dot };
  return (
    <div className="changes">
      <span className="label">O que mudou</span>
      <ul>
        {changes.map((c, i) => {
          const I = Icon[c.sign];
          return (
            <li key={`${idx}-${i}`} className={`chg chg-${c.sign === '+' ? 'add' : c.sign === '−' ? 'del' : c.sign === '~' ? 'mod' : 'same'}`} style={{ ['--d' as string]: `${i * 60}ms` }}>
              <span className="chg-icon" aria-hidden="true"><I /></span>
              <span>{c.text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Pseudocódigo da lição (quando o palco atual não é o próprio código). */
export function PseudoCard({ lesson, idx }: { lesson: Lesson; idx: number }) {
  const cur = visualAt(lesson, idx);
  if (!cur || cur.type === 'code') return null;
  let code: CodeVisual | undefined;
  for (let i = idx; i >= 0 && !code; i--) {
    const v = lesson.steps[i].visual;
    if (v?.type === 'code') code = v;
  }
  if (!code) return null;
  return <LastCodeCard code={code} />;
}

function LastCodeCard({ code }: { code: CodeVisual }) {
  const want = useLang();
  const shown = codeFor(code, want, 'pseudo');
  if (!shown) return null;
  const lines = splitLines(shown.code);
  const hl = new Set(resolve(code.highlight ?? [], isCodeLang(shown.lang) ? shown.lang : want));
  const name = shownLangLabel(shown.lang);
  return (
    <section className="card aux-card pseudo-card">
      <span className="label"><SquareCode aria-hidden="true" /> {name === 'pseudocódigo' ? 'Pseudocódigo' : `Código · ${name}`}</span>
      {shown.fallback && <FallbackTag want={want} from={shown.lang} />}
      <pre className="code-block pseudo-code" tabIndex={0} aria-label={`Código em ${name}`}>
        <code>
          {lines.map((l, i) => (
            <span key={i} className={`code-line${hl.has(i + 1) ? ' is-hl' : ''}`}>
              <span className="ln" aria-hidden="true">{i + 1}</span>
              <span className="src">{highlightLine(l, highlightLang(shown.lang))}{l === '' ? ' ' : null}</span>
            </span>
          ))}
        </code>
      </pre>
    </section>
  );
}
