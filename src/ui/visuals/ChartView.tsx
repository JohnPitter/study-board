import type { ChartVisual, Tone } from '../../content/types';

const W = 640;
const H = 300;
const PAD = { l: 56, r: 18, t: 18, b: 48 };
const DEFAULT_TONES: Tone[] = ['green', 'coral', 'violet', 'orange'];

function niceStep(range: number, ticks = 5) {
  if (range <= 0) return 1;
  const raw = range / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const s = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return s * mag;
}

function fmt(n: number) {
  const r = Math.round(n * 1000) / 1000;
  return r.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

export function ChartView({ v }: { v: Omit<ChartVisual, 'type'> }) {
  const tones = v.series.map((s, i) => s.tone ?? DEFAULT_TONES[i % DEFAULT_TONES.length]);
  const cats = v.categories ?? [];
  const categorical = v.categories !== undefined && v.series.some((s) => s.values);
  const pts: [number, number][][] = v.series.map((s) => s.points ?? (s.values ?? []).map((y, i) => [i, y] as [number, number]));
  const flat = pts.flat();
  const ys = flat.map((p) => p[1]);
  const xs = flat.map((p) => p[0]);
  const yMin = Math.min(0, ...ys);
  const yMaxRaw = Math.max(1, ...ys);
  const step = niceStep(yMaxRaw - yMin);
  const yMax = Math.ceil(yMaxRaw / step) * step;
  const iw = W - PAD.l - PAD.r;
  const ih = H - PAD.t - PAD.b;
  const sy = (y: number) => PAD.t + ih - ((y - yMin) / (yMax - yMin || 1)) * ih;

  const n = categorical ? cats.length : 0;
  const xMin = categorical || xs.length === 0 ? 0 : Math.min(...xs);
  const xMax = categorical ? Math.max(0, n - 1) : xs.length === 0 ? 1 : Math.max(...xs);
  const band = categorical ? iw / Math.max(1, n) : 0;
  const sx = (x: number) => (categorical ? PAD.l + band * (x + 0.5) : PAD.l + ((x - xMin) / (xMax - xMin || 1)) * iw);

  const yTicks: number[] = [];
  for (let y = yMin; y <= yMax + 1e-9; y += step) yTicks.push(y);
  const xTicks: number[] = [];
  if (categorical) cats.forEach((_, i) => xTicks.push(i));
  else {
    const allInt = xs.every((x) => Number.isInteger(x));
    const st = allInt ? Math.max(1, Math.ceil(niceStep(xMax - xMin, 6))) : niceStep(xMax - xMin, 6);
    for (let x = Math.ceil(xMin / st) * st; x <= xMax + 1e-9; x += st) xTicks.push(x);
  }

  const bars = v.kind === 'bar';
  const groupW = band * 0.72;
  const barW = bars ? groupW / Math.max(1, v.series.length) : 0;

  return (
    <div className="v-chart">
      {v.series.length > 1 && (
        <div className="v-legend">
          {v.series.map((s, i) => (
            <span key={s.name} className="v-legend-item">
              <i style={{ background: `var(--${tones[i]}-fg)` }} />
              {s.name}
            </span>
          ))}
        </div>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Gráfico: ${v.series.map((s) => s.name).join(', ')}`}>
        {yTicks.map((y) => (
          <g key={`y${y}`}>
            <line x1={PAD.l} x2={W - PAD.r} y1={sy(y)} y2={sy(y)} className="v-grid" />
            <text x={PAD.l - 8} y={sy(y)} className="v-tick" textAnchor="end" dominantBaseline="middle">
              {fmt(y)}
            </text>
          </g>
        ))}
        {xTicks.map((x) => (
          <text key={`x${x}`} x={sx(x)} y={H - PAD.b + 18} className="v-tick" textAnchor="middle">
            {categorical ? cats[x] : fmt(x)}
          </text>
        ))}
        <line x1={PAD.l} x2={W - PAD.r} y1={sy(Math.max(yMin, 0))} y2={sy(Math.max(yMin, 0))} className="v-axis" />
        {(v.markers ?? []).map((m) => (
          <g key={`m${m.x}${m.label}`} className="v-marker">
            <line x1={sx(m.x)} x2={sx(m.x)} y1={PAD.t} y2={PAD.t + ih} />
            <text x={sx(m.x) + 5} y={PAD.t + 10}>{m.label}</text>
          </g>
        ))}
        {bars
          ? pts.map((ps, si) =>
              ps.map(([x, y]) => {
                const bx = (categorical ? sx(x) : sx(x)) - groupW / 2 + si * barW;
                const top = sy(Math.max(0, y));
                const h = Math.abs(sy(y) - sy(0));
                return (
                  <rect
                    key={`${si}-${x}`}
                    x={bx + 1}
                    y={top}
                    width={Math.max(2, barW - 2)}
                    height={Math.max(0, h)}
                    rx={4}
                    className="v-bar"
                    style={{ fill: `var(--${tones[si]}-fg)` }}
                  />
                );
              }),
            )
          : pts.map((ps, si) => {
              const d = ps.map(([x, y], i) => `${i ? 'L' : 'M'} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join(' ');
              return (
                <g key={si}>
                  <path d={d} className="v-line" style={{ stroke: `var(--${tones[si]}-fg)` }} />
                  {ps.length <= 24 &&
                    ps.map(([x, y]) => (
                      <circle key={x} cx={sx(x)} cy={sy(y)} r={3.5} className="v-dot" style={{ stroke: `var(--${tones[si]}-fg)` }} />
                    ))}
                </g>
              );
            })}
        {v.xLabel && (
          <text x={PAD.l + iw / 2} y={H - 6} className="v-axis-label" textAnchor="middle">
            {v.xLabel}
          </text>
        )}
        {v.yLabel && (
          <text x={14} y={PAD.t + ih / 2} className="v-axis-label" textAnchor="middle" transform={`rotate(-90 14 ${PAD.t + ih / 2})`}>
            {v.yLabel}
          </text>
        )}
      </svg>
    </div>
  );
}
