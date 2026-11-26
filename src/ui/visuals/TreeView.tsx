import type { TreeVisual } from '../../content/types';

type Placed = { id: string; label: string; state?: string; x: number; depth: number; parent?: string };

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

const CW = 92;
const RH = 84;
const NW = 76;
const NH = 36;

export function TreeView({ v }: { v: TreeVisual }) {
  const { placed, leaves, depth } = layout(v);
  const W = leaves * CW;
  const H = depth * RH;
  const at = new Map(placed.map((p) => [p.id, p]));
  const cx = (p: Placed) => p.x * CW + CW / 2;
  const cy = (p: Placed) => p.depth * RH + RH / 2;
  return (
    <div className="v-tree">
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: W * 1.25, maxHeight: 360 }} role="img" aria-label="Árvore">
        {placed.map((p) => {
          const par = p.parent ? at.get(p.parent) : undefined;
          if (!par) return null;
          const d = `M ${cx(par)} ${cy(par) + NH / 2} C ${cx(par)} ${cy(par) + RH / 2}, ${cx(p)} ${cy(p) - RH / 2}, ${cx(p)} ${cy(p) - NH / 2}`;
          return <path key={`e-${p.id}`} className={`v-tree-edge st-${p.state ?? 'default'}`} d={d} />;
        })}
        {placed.map((p) => (
          <g key={p.id} className={`v-tree-node st-${p.state ?? 'default'}`} transform={`translate(${cx(p)} ${cy(p)})`}>
            <rect x={-NW / 2} y={-NH / 2} width={NW} height={NH} rx={10} />
            <text textAnchor="middle" dominantBaseline="central">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
      {v.caption && <p className="v-caption">{v.caption}</p>}
    </div>
  );
}
