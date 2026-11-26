import type { TableVisual } from '../../content/types';

export function TableView({ v }: { v: TableVisual }) {
  const hr = new Set(v.highlightRows ?? []);
  const hc = new Set(v.highlightCols ?? []);
  return (
    <div className="v-table-wrap">
      <div className="v-table-scroll" tabIndex={0}>
        <table className="v-table">
          <thead>
            <tr>
              {v.columns.map((c, i) => (
                <th key={i} className={hc.has(i) ? 'is-hl-col' : undefined}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {v.rows.map((r, ri) => (
              <tr key={ri} className={hr.has(ri) ? 'is-hl' : undefined}>
                {r.map((cell, ci) => (
                  <td key={ci} className={hc.has(ci) ? 'is-hl-col' : undefined}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {v.caption && <p className="v-caption">{v.caption}</p>}
    </div>
  );
}
