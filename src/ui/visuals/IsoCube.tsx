import type { CellState } from '../../content/types';
import { boxFaces, roundedPath, textWidth } from './iso';

/** Padrão de hachura (face direita listrada) — um por <svg>. */
export function HatchDefs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}-hatch`} patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(-35)">
        <rect className="hatch-bg" width="7" height="7" />
        <rect className="hatch-line" width="3.2" height="7" />
      </pattern>
      <pattern id={`${id}-hatch-on`} patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(-35)">
        <rect className="hatch-bg-on" width="7" height="7" />
        <rect className="hatch-line-on" width="3.2" height="7" />
      </pattern>
      <filter id={`${id}-sh`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
    </defs>
  );
}

/**
 * Cubo isométrico com valor escrito na face esquerda (ou num selo por cima,
 * quando o texto é comprido). Origem = centro do piso.
 */
/**
 * Fonte do valor na face esquerda do cubo: reduz até 72% para caber; abaixo disso
 * retorna 0 e o valor vira badge acima do cubo. Mesma regra para medir (Array/Tree).
 */
export function cubeFaceFont(label: string, font: number, w: number): number {
  const tw = textWidth(label, font, 700);
  const room = w * 0.9;
  if (tw <= room) return font;
  const f = (font * room) / tw;
  return f >= font * 0.72 ? f : 0;
}

export function IsoCube({
  w, H, label, state = 'default', hatchId, font, lift = true,
}: { w: number; H: number; label: string; state?: CellState; hatchId: string; font: number; lift?: boolean }) {
  const h = w / 2;
  const f = boxFaces(w, h, H);
  const r = 3.5;
  const on = state === 'active' || state === 'match';
  const faceFont = cubeFaceFont(label, font, w);
  const short = faceFont > 0;
  const badgeFont = Math.max(11, font * 0.62);
  const bw = textWidth(label, badgeFont, 700) + 14;
  return (
    <g className={`iso-cube st-${state}`}>
      <ellipse className="iso-shadow" cx={4} cy={h * 0.4} rx={w * 1.05} ry={h * 1.1} filter={`url(#${hatchId}-sh)`} />
      <g className={`iso-cube-body${lift ? ' can-lift' : ''}`}>
        <path className="c-left" d={roundedPath(f.left, [0, 0, r, r])} />
        <path className="c-right" d={roundedPath(f.right, [0, r, r, 0])} style={{ fill: `url(#${hatchId}-hatch${on ? '-on' : ''})` }} />
        <path className="c-tint" d={roundedPath(f.right, [0, r, r, 0])} />
        <path className="c-top" d={roundedPath(f.top, r)} />
        <path className="s-line" d={roundedPath(f.outline, r)} />
        <path className="s-edge" d={`M${f.L[0]},${f.L[1]} L${f.B[0]},${f.B[1]} L${f.R[0]},${f.R[1]} M${f.B[0]},${f.B[1]} L${f.B0[0]},${f.B0[1]}`} />
        {short ? (
          <text
            key={label}
            className="iso-cube-val iso-label iso-pop"
            transform={`matrix(1 0.5 0 1 ${-w / 2} ${-H / 2 + h / 2})`}
            textAnchor="middle"
            dominantBaseline="central"
            style={{ fontSize: faceFont }}
          >
            {label}
          </text>
        ) : (
          <g key={label} className="iso-cube-badge iso-label iso-pop" transform={`translate(0 ${-H - h - badgeFont})`}>
            <rect x={-bw / 2} y={-(badgeFont + 8) / 2} width={bw} height={badgeFont + 8} rx={(badgeFont + 8) / 2} />
            <text textAnchor="middle" dominantBaseline="central" style={{ fontSize: badgeFont }}>{label}</text>
          </g>
        )}
      </g>
    </g>
  );
}
