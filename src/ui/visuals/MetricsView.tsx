import type { MetricsVisual } from '../../content/types';
import { ChartView } from './ChartView';

export function MetricsView({ v }: { v: MetricsVisual }) {
  return (
    <div className="v-metrics">
      <div className="v-tiles">
        {v.tiles.map((t) => (
          <div key={t.label} className={`v-tile${t.tone ? ` tone-${t.tone} has-tone` : ''}`}>
            <span className="label">{t.label}</span>
            <span className="v-tile-val">
              <span key={String(t.value)} className="v-tile-num">{t.value}</span>
              {t.unit && <span className="v-tile-unit">{t.unit}</span>}
            </span>
            {t.delta && <span className="v-tile-delta">{t.delta}</span>}
          </div>
        ))}
      </div>
      {v.chart && (
        <div className="v-metrics-chart">
          <ChartView v={v.chart} />
        </div>
      )}
    </div>
  );
}
