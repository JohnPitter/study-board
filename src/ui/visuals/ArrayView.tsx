import type { ArrayRow, ArrayVisual } from '../../content/types';

function Row({ row }: { row: ArrayRow }) {
  return (
    <div className="v-array-row">
      {row.label && <span className="v-array-label label">{row.label}</span>}
      <div className="v-array-cells" role="list">
        {row.cells.map((c, i) => {
          const ptrs = (row.pointers ?? []).filter((p) => p.index === i);
          return (
            <div className="v-array-col" key={i} role="listitem">
              <span className="v-array-idx">{i}</span>
              <span className={`v-cell st-${c.state ?? 'default'}`}>{c.value}</span>
              <span className="v-array-ptrs">
                {ptrs.map((p) => (
                  <span className="v-ptr" key={p.label}>
                    <span aria-hidden="true">▲</span>
                    {p.label}
                  </span>
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ArrayView({ v }: { v: ArrayVisual }) {
  return (
    <div className="v-array">
      <Row row={{ cells: v.cells, pointers: v.pointers }} />
      {(v.rows ?? []).map((r, i) => (
        <Row key={i} row={r} />
      ))}
      {v.caption && <p className="v-caption">{v.caption}</p>}
    </div>
  );
}
