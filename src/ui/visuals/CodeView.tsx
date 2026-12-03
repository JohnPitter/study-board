import { Cpu, SquareTerminal } from 'lucide-react';
import type { CodeVisual } from '../../content/types';
import { codeFor, highlightLang, isCodeLang, resolve, shownLangLabel } from '../../lib/langs';
import { useLang } from '../../lib/progress';
import { FallbackTag, highlightLine, splitLines } from '../highlight';

export function CodeView({ v }: { v: CodeVisual }) {
  const want = useLang();
  const shown = codeFor(v, want, 'pseudo') ?? { code: '', lang: 'pseudo' as const, fallback: false };
  // Destaques, memória e console seguem a MESMA linguagem do código exibido (inclusive no fallback).
  const lang = isCodeLang(shown.lang) ? shown.lang : want;
  const lines = splitLines(shown.code);
  const hl = new Set(v.highlight === undefined ? [] : resolve(v.highlight, lang));
  const vars = v.vars === undefined ? undefined : resolve(v.vars, lang);
  const output = v.output === undefined ? undefined : resolve(v.output, lang);
  const note = v.note === undefined ? undefined : resolve(v.note, lang);
  const hasSide = (vars && vars.length > 0) || output !== undefined;
  return (
    <div className={`v-code${hasSide ? ' has-side' : ''}`}>
      <div className="v-code-main">
        <div className="v-code-bar">
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="label">{shownLangLabel(shown.lang)}</span>
          {shown.fallback && <FallbackTag want={want} from={shown.lang} />}
        </div>
        <pre className="code-block" tabIndex={0} aria-label={`Código em ${shownLangLabel(shown.lang)}`}>
          <code>
            {lines.map((l, i) => (
              <span key={i} className={`code-line${hl.has(i + 1) ? ' is-hl' : ''}`}>
                <span className="ln" aria-hidden="true">{i + 1}</span>
                <span className="src">{highlightLine(l, highlightLang(shown.lang))}{l === '' ? ' ' : null}</span>
              </span>
            ))}
          </code>
        </pre>
        {note && <p className="v-code-note">{note}</p>}
      </div>
      {hasSide && (
        <div className="v-code-side">
          {vars && vars.length > 0 && (
            <div className="v-panel">
              <div className="v-panel-head"><Cpu aria-hidden="true" /><span className="label">Memória</span></div>
              <table className="v-vars">
                <tbody>
                  {vars.map((x) => (
                    <tr key={x.name} className={x.changed ? 'is-changed' : undefined}>
                      <th scope="row">{x.name}</th>
                      <td><span key={x.value} className="v-var-val">{x.value}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {output !== undefined && (
            <div className="v-panel v-console">
              <div className="v-panel-head"><SquareTerminal aria-hidden="true" /><span className="label">Console</span></div>
              <div className="v-console-body" aria-live="polite">
                {output.length === 0 ? (
                  <span className="v-console-empty">(nada ainda)</span>
                ) : (
                  output.map((o, i) => <div key={i}>{o}</div>)
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
