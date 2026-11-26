import { useId } from 'react';
import type { ArrayRow, ArrayVisual } from '../../content/types';
import { useSize } from '../useSize';
import { useFontEpoch } from './motion';
import { fitScene, unionBounds, type Bounds } from './fit';
import { boxFaces, poly, textWidth, type Pt } from './iso';
import { cubeFaceFont, HatchDefs, IsoCube } from './IsoCube';

const W = 32; // meia-largura do cubo
const HH = 36; // altura do cubo
const STEP = W * 1.36;
const VAL_FONT = 24;
const BADGE_FONT = Math.max(11, VAL_FONT * 0.62); // igual ao IsoCube
const BADGE_H = BADGE_FONT + 8;
const LIFT = 12; // .st-active sobe 12px (iso.css)
const PAD = 12; // borda da bandeja
const TRAY = 12; // espessura da bandeja

type RowGeo = {
  row: ArrayRow;
  c0: Pt;
  cells: Pt[];
  step: number;
  tray: { top: Pt[]; left: Pt[]; right: Pt[] };
  smin: number;
  smax: number;
  tmin: number;
  bounds: Bounds;
};

const at = (c0: Pt, s: number, t: number, dy = 0): Pt => [c0[0] + s + t, c0[1] + (s - t) / 2 + dy];

function rowGeo(row: ArrayRow, c0: Pt): RowGeo {
  const n = Math.max(row.cells.length, 1);
  const hasBadge = row.cells.some((c) => cubeFaceFont(String(c.value), VAL_FONT, W) === 0);
  // badges vizinhos não podem se tocar: basta separar na horizontal (largura) OU na vertical (altura + subida do ativo)
  const maxBw = hasBadge ? Math.max(...row.cells.filter((c) => cubeFaceFont(String(c.value), VAL_FONT, W) === 0).map((c) => textWidth(String(c.value), BADGE_FONT, 700) + 14)) : 0;
  const STEP_ = hasBadge ? Math.max(STEP, Math.min(maxBw + 6, 2 * (BADGE_H + LIFT + 4))) : STEP;
  const half = W / 2 + PAD;
  const smin = -half;
  const smax = (n - 1) * STEP_ + half;
  const tmin = -half;
  const tmax = half;
  const top = [at(c0, smin, tmin), at(c0, smax, tmin), at(c0, smax, tmax), at(c0, smin, tmax)];
  const left = [at(c0, smin, tmin), at(c0, smax, tmin), at(c0, smax, tmin, TRAY), at(c0, smin, tmin, TRAY)];
  const right = [at(c0, smax, tmin), at(c0, smax, tmax), at(c0, smax, tmax, TRAY), at(c0, smax, tmin, TRAY)];
  const cells = row.cells.map((_, i) => at(c0, i * STEP_, 0));
  const xs = [...top, ...left, ...right].map((p) => p[0]);
  const ys = [...top, ...left, ...right].map((p) => p[1]);
  const badgeRoom = hasBadge ? 34 : 6;
  const maxPtr = Math.max(0, ...row.cells.map((_, i) => (row.pointers ?? []).filter((p) => p.index === i).length));
  const ptrRoom = maxPtr ? 44 + (maxPtr - 1) * 24 : 0;
  const x0 = Math.min(...xs) - (row.label ? textWidth(row.label, 11, 700) + 40 : 0) - (maxPtr ? 40 : 0);
  const y0 = Math.min(...cells.map((c) => c[1] - HH - W / 2)) - badgeRoom - 16;
  const x1 = Math.max(...xs) + 6;
  const y1 = Math.max(...ys) + ptrRoom + 8;
  return { row, c0, cells, step: STEP_, tray: { top, left, right }, smin, smax, tmin, bounds: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
}

export function ArrayView({ v }: { v: ArrayVisual }) {
  const [ref, size] = useSize<HTMLDivElement>();
  useFontEpoch(); // re-mede textos quando a fonte carrega / o tema troca
  const uid = useId().replace(/:/g, '');
  const rows: ArrayRow[] = [{ cells: v.cells, pointers: v.pointers }, ...(v.rows ?? [])];
  const geos: RowGeo[] = [];
  let yOff = 0;
  for (const r of rows) {
    const g = rowGeo(r, [0, yOff]);
    geos.push(g);
    yOff = g.bounds.y + g.bounds.h + 30 + (HH + W);
  }
  const bounds = unionBounds(geos.map((g) => g.bounds));
  const fit = size.width > 0 ? fitScene(bounds, size.width, size.height, { maxScale: 1.45, minScale: 0.5 }) : null;

  return (
    <div className="iso-array iso-fit" ref={ref}>
      {fit && (
        <svg className="iso-svg" width={fit.vw} height={fit.vh} viewBox={`0 0 ${fit.vw} ${fit.vh}`} role="img" aria-label={`Vetor: ${v.cells.map((c) => c.value).join(', ')}`}>
          <HatchDefs id={uid} />
          <g className="iso-camera" style={{ transform: `translate(${fit.tx}px, ${fit.ty}px) scale(${fit.s})` }}>
            {geos.map((g, ri) => (
              <g key={ri} className="iso-row iso-enter" style={{ ['--d' as string]: `${ri * 90}ms` }}>
                <polygon className="tray-left" points={poly(g.tray.left)} />
                <polygon className="tray-right" points={poly(g.tray.right)} />
                <polygon className="tray-top" points={poly(g.tray.top)} />
                {g.row.label && (
                  <g className="iso-label iso-row-label" transform={`translate(${g.tray.left[0][0] - 12} ${g.tray.left[0][1] + TRAY / 2})`}>
                    <text textAnchor="end" dominantBaseline="central">{g.row.label}</text>
                  </g>
                )}
                {g.cells.map((_, i) => {
                  const p = at(g.c0, i * g.step, g.tmin, TRAY / 2);
                  return (
                    <text key={`i${i}`} className="iso-index" transform={`matrix(1 0.5 0 1 ${p[0]} ${p[1]})`} textAnchor="middle" dominantBaseline="central">
                      {i}
                    </text>
                  );
                })}
                {/* do fundo para a frente: a última célula fica por cima */}
                {g.row.cells.map((cell, i) => (
                  <g key={i} transform={`translate(${g.cells[i][0]} ${g.cells[i][1]})`} className="iso-cell" style={{ ['--d' as string]: `${120 + i * 45 + ri * 90}ms` }}>
                    <g className="iso-enter">
                      <IsoCube w={W} H={HH} label={String(cell.value)} state={cell.state} hatchId={uid} font={VAL_FONT} />
                    </g>
                  </g>
                ))}
                {g.row.cells.map((_, i) => {
                  const ptrs = (g.row.pointers ?? []).filter((p) => p.index === i);
                  if (!ptrs.length) return null;
                  const base = at(g.c0, i * g.step, g.tmin, TRAY);
                  return ptrs.map((p, pi) => {
                    const tx = base[0] - 30;
                    const ty = base[1] + 30 + pi * 24;
                    const tw = textWidth(p.label, 12, 700) + 20;
                    return (
                      <g key={`p-${i}-${p.label}`} className="iso-ptr iso-pop">
                        <path className="iso-leader" d={`M${base[0] - 2},${base[1] + 2} L${tx + tw / 2 - 6},${ty - 9}`} />
                        <g className="iso-pill iso-label is-ptr" transform={`translate(${tx} ${ty})`}>
                          <rect className="iso-pill-shadow" x={-tw / 2 + 1.5} y={-9} width={tw} height={20} rx={10} />
                          <rect className="iso-pill-bg" x={-tw / 2} y={-10} width={tw} height={20} rx={10} />
                          <text textAnchor="middle" dominantBaseline="central" style={{ fontSize: 12 }}>{p.label}</text>
                        </g>
                      </g>
                    );
                  });
                })}
              </g>
            ))}
          </g>
        </svg>
      )}
      {v.caption && <p className="iso-caption">{v.caption}</p>}
    </div>
  );
}

// Reexporta para quem precisar das dimensões do cubo.
export const ARRAY_CUBE = { w: W, H: HH, faces: boxFaces };
