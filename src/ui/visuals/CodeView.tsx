import { Cpu, SquareTerminal } from 'lucide-react';
import type { CodeVisual } from '../../content/types';
import { highlightLine, splitLines } from '../highlight';

export function CodeView({ v }: { v: CodeVisual }) {
  const lines = splitLines(v.code);
  const hl = new Set(v.highlight ?? []);
  const hasSide = (v.vars && v.vars.length > 0) || v.output !== undefined;
  return (
    <div className={`v-code${hasSide ? ' has-side' : ''}`}>
      <div className="v-code-main">
        <div className="v-code-bar">
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="label">{v.lang === 'pseudo' || !v.lang ? 'pseudocódigo' : v.lang}</span>
        </div>
        <pre className="code-block" tabIndex={0} aria-label="Código">
          <code>
            {lines.map((l, i) => (
              <span key={i} className={`code-line${hl.has(i + 1) ? ' is-hl' : ''}`}>
                <span className="ln" aria-hidden="true">{i + 1}</span>
                <span className="src">{highlightLine(l, v.lang ?? 'pseudo')}{l === '' ? ' ' : null}</span>
              </span>
            ))}
          </code>
        </pre>
        {v.note && <p className="v-code-note">{v.note}</p>}
      </div>
      {hasSide && (
        <div className="v-code-side">
          {v.vars && v.vars.length > 0 && (
            <div className="v-panel">
              <div className="v-panel-head"><Cpu aria-hidden="true" /><span className="label">Memória</span></div>
              <table className="v-vars">
                <tbody>
                  {v.vars.map((x) => (
                    <tr key={x.name} className={x.changed ? 'is-changed' : undefined}>
                      <th scope="row">{x.name}</th>
                      <td><span key={x.value} className="v-var-val">{x.value}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {v.output !== undefined && (
            <div className="v-panel v-console">
              <div className="v-panel-head"><SquareTerminal aria-hidden="true" /><span className="label">Console</span></div>
              <div className="v-console-body" aria-live="polite">
                {v.output.length === 0 ? (
                  <span className="v-console-empty">(nada ainda)</span>
                ) : (
                  v.output.map((o, i) => <div key={i}>{o}</div>)
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
