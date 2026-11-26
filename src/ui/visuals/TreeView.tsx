import { useId } from 'react';
import type { TreeVisual } from '../../content/types';
import { useSize } from '../useSize';
import { useFontEpoch } from './motion';
import { fitScene } from './fit';
import { textWidth } from './iso';
import { cubeFaceFont, HatchDefs, IsoCube } from './IsoCube';

type Placed = { id: string; label: string; state?: TreeVisual['nodes'][number]['state']; x: number; depth: number; parent?: string };

function layout(v: TreeVisual) {
  const children = new Map<string, string[]>();
  const byId = new Map(v.nodes.map((n) => [n.id, n]));
  for (const n of v.nodes) {
    if (n.parent && byId.has(n.parent)) {
      const arr = children.get(n.parent) ?? [];
      arr.push(n.id);
      children.set(n.parent, arr);
    }
  }
  const root = v.nodes.find((n) => !n.parent || !byId.has(n.parent));
  const placed = new Map<string, Placed>();
  const seen = new Set<string>();
  let leaf = 0;
  let maxDepth = 0;
  const walk = (id: string, depth: number): number => {
    if (seen.has(id)) return 0;
    seen.add(id);
    const n = byId.get(id)!;
    maxDepth = Math.max(maxDepth, depth);
    const kids = children.get(id) ?? [];
    let x: number;
    if (kids.length === 0) x = leaf++;
    else if (kids.length === 1 && byId.get(kids[0])!.side) {
      const side = byId.get(kids[0])!.side;
      // Filho único com lado: reserva um espaço vazio (irmão invisível) do outro lado.
      if (side === 'right') leaf++;
      const cx0 = walk(kids[0], depth + 1);
      const ph = side === 'right' ? cx0 - 1 : leaf++;
      x = (cx0 + ph) / 2;
    } else {
      const xs = kids.map((k) => walk(k, depth + 1));
      x = (xs[0] + xs[xs.length - 1]) / 2;
    }
    placed.set(id, { id, label: n.label, state: n.state, x, depth, parent: n.parent });
    return x;
  };
  if (root) walk(root.id, 0);
  return { placed: [...placed.values()], leaves: Math.max(1, leaf), depth: maxDepth + 1 };
}

const CW0 = 92;
const RH = 104;
const W = 25;
const HH = 28;
const FONT = 19;
const BADGE = Math.max(11, FONT * 0.62);

export function TreeView({ v }: { v: TreeVisual }) {
  const [ref, size] = useSize<HTMLDivElement>();
  useFontEpoch(); // re-mede textos quando a fonte carrega / o tema troca
  const uid = useId().replace(/:/g, '');
  const { placed, leaves, depth } = layout(v);
  const widest = Math.max(0, ...placed.map((p) => (cubeFaceFont(p.label, FONT, W) === 0 ? textWidth(p.label, BADGE, 700) + 14 : 0)));
  const CW = Math.max(CW0, widest + 16);
  const hasBadges = widest > 0;
  const at = new Map(placed.map((p) => [p.id, p]));
  const cx = (p: Placed) => p.x * CW + CW / 2;
  const cy = (p: Placed) => p.depth * RH + RH / 2;
  const bounds = { x: 0, y: RH / 2 - HH - W / 2 - (hasBadges ? 36 : 12), w: leaves * CW, h: (depth - 1) * RH + HH + W + (hasBadges ? 36 : 12) + 18 };
  const fit = size.width > 0 ? fitScene(bounds, size.width, size.height, { maxScale: 1.5, minScale: 0.5 }) : null;

  return (
    <div className="iso-tree iso-fit" ref={ref}>
      {fit && (
        <svg className="iso-svg" width={fit.vw} height={fit.vh} viewBox={`0 0 ${fit.vw} ${fit.vh}`} role="img" aria-label="Árvore">
          <HatchDefs id={uid} />
          <g className="iso-camera" style={{ transform: `translate(${fit.tx}px, ${fit.ty}px) scale(${fit.s})` }}>
            {placed.map((p) => {
              const par = p.parent ? at.get(p.parent) : undefined;
              if (!par) return null;
              const x1 = cx(par), y1 = cy(par) + W / 2 - 2;
              const x2 = cx(p), y2 = cy(p) - HH - W / 2 + 2;
              return (
                <path
                  key={`e-${p.id}-${x1}-${y1}-${x2}-${y2}`}
                  className={`iso-tree-edge is-new st-${p.state ?? 'default'}`}
                  d={`M${x1},${y1} L${x2},${y2}`}
                  pathLength={1}
                  style={{ ['--d' as string]: `${220 + p.depth * 90}ms` }}
                />
              );
            })}
            {[...placed].sort((a, b) => a.depth - b.depth).map((p) => (
              <g key={p.id} className="iso-tree-node" style={{ transform: `translate(${cx(p)}px, ${cy(p)}px)` }}>
                <g className="iso-enter" style={{ ['--d' as string]: `${p.depth * 90}ms` }}>
                  <IsoCube w={W} H={HH} label={p.label} state={p.state} hatchId={uid} font={FONT} />
                </g>
              </g>
            ))}
          </g>
        </svg>
      )}
      {v.caption && <p className="iso-caption">{v.caption}</p>}
    </div>
  );
}
