import type { TimelineVisual } from '../../content/types';

export function TimelineView({ v }: { v: TimelineVisual }) {
  const unit = v.unit ?? 'ms';
  const max = v.total ?? Math.max(1, ...v.lanes.flatMap((l) => l.segments.map((s) => s.end)));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f * 100) / 100);
  return (
    <div className="v-timeline">
      {v.lanes.map((lane, li) => (
        <div key={`${lane.label}-${li}`} className="v-lane">
          <span className="v-lane-label">{lane.label}</span>
          <div className="v-lane-track">
            {lane.segments.map((s, si) => (
              <span
                key={si}
                className={`v-seg tone-${s.tone ?? 'green'}`}
                style={{ left: `${(s.start / max) * 100}%`, width: `${((s.end - s.start) / max) * 100}%` }}
                title={`${s.label}: ${s.start}–${s.end} ${unit}`}
              >
                <span className="v-seg-text">{s.label}</span>
              </span>
            ))}
          </div>
        </div>
      ))}
      <div className="v-lane v-lane-axis" aria-hidden="true">
        <span className="v-lane-label" />
        <div className="v-axis-ticks">
          {ticks.map((t, i) => (
            <span key={i} style={{ left: `${(t / max) * 100}%` }}>
              {t.toLocaleString('pt-BR')}
              {i === ticks.length - 1 ? ` ${unit}` : ''}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
