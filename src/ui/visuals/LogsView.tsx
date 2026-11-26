import type { LogsVisual } from '../../content/types';

export function LogsView({ v }: { v: LogsVisual }) {
  return (
    <div className="v-logs" role="log" tabIndex={0}>
      {v.lines.map((l, i) => (
        <div key={i} className={`v-log lvl-${l.level.toLowerCase()}${l.highlight ? ' is-hl' : ''}`}>
          {l.ts && <span className="v-log-ts">{l.ts}</span>}
          <span className="v-log-lvl">{l.level}</span>
          <span className="v-log-msg">
            {l.msg}
            {l.fields &&
              Object.entries(l.fields).map(([k, val]) => (
                <span key={k} className="v-log-field">
                  <span className="k">{k}</span>=<span className="val">{val}</span>
                </span>
              ))}
          </span>
        </div>
      ))}
    </div>
  );
}
