import { Database, Inbox, Layers, Monitor, Server, Box, User, Zap, type LucideIcon } from 'lucide-react';
import type { FlowNodeKind, FlowVisual } from '../../content/types';
import { getIcon } from '../icons';
import { prefersReducedMotion, useSize } from '../useSize';

const kindIcon: Record<FlowNodeKind, LucideIcon> = {
  client: Monitor,
  server: Server,
  db: Database,
  queue: Inbox,
  cache: Zap,
  service: Layers,
  user: User,
  box: Box,
};

const kindTone: Record<FlowNodeKind, string> = {
  client: 'tone-violet',
  user: 'tone-violet',
  server: 'tone-green',
  service: 'tone-green',
  db: 'tone-orange',
  queue: 'tone-coral',
  cache: 'tone-coral',
  box: 'tone-ink',
};

/** Recorta o segmento (x1,y1)->(x2,y2) para começar/terminar na borda de caixas hw×hh. */
function clip(x1: number, y1: number, x2: number, y2: number, hw: number, hh: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const tx = Math.abs(dx) > 0 ? hw / Math.abs(dx) : Infinity;
  const ty = Math.abs(dy) > 0 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(tx, ty, 0.45);
  return { ax: x1 + dx * t, ay: y1 + dy * t, bx: x2 - dx * t, by: y2 - dy * t };
}

export function FlowView({ v }: { v: FlowVisual }) {
  const [ref, { width, height }] = useSize<HTMLDivElement>();
  const narrow = width > 0 && width < 520;
  const hw = narrow ? 46 : 62;
  const hh = narrow ? 30 : 34;
  const active = new Set(v.activeNodes ?? []);
  const activeEdges = new Set(v.activeEdges ?? []);
  const anyActive = active.size > 0 || activeEdges.size > 0;
  const pos = new Map(v.nodes.map((n) => [n.id, { x: (n.x / 100) * width, y: (n.y / 100) * height }]));
  const reduced = prefersReducedMotion();

  const geom = v.edges.map((e) => {
    const a = pos.get(e.from);
    const b = pos.get(e.to);
    if (!a || !b) return null;
    const c = clip(a.x, a.y, b.x, b.y, hw, hh);
    return { e, key: `${e.from}>${e.to}`, ...c };
  });
  const byKey = new Map(geom.filter(Boolean).map((g) => [g!.key, g!]));

  return (
    <div className={`v-flow${narrow ? ' is-narrow' : ''}${anyActive ? ' has-active' : ''}`} ref={ref}>
      {width > 0 && (
        <svg className="v-flow-svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="v-arrow" />
            </marker>
            <marker id="arrow-active" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" className="v-arrow is-active" />
            </marker>
          </defs>
          {geom.map((g) => {
            if (!g) return null;
            const on = activeEdges.has(g.key);
            return (
              <line
                key={g.key}
                x1={g.ax}
                y1={g.ay}
                x2={g.bx}
                y2={g.by}
                className={`v-edge${on ? ' is-active' : ''}${g.e.dashed ? ' is-dashed' : ''}${anyActive && !on ? ' is-dim' : ''}`}
                markerEnd={`url(#${on ? 'arrow-active' : 'arrow'})`}
              />
            );
          })}
          {(v.packets ?? []).map((p, i) => {
            const g = byKey.get(p.edge);
            if (!g) return null;
            const path = `M ${g.ax} ${g.ay} L ${g.bx} ${g.by}`;
            const color = `var(--${p.color ?? 'coral'}-fg)`;
            return (
              <g key={`${p.edge}-${i}-${width}`} className="v-packet">
                {reduced ? (
                  <g transform={`translate(${(g.ax + g.bx) / 2} ${(g.ay + g.by) / 2})`}>
                    <circle r="6.5" fill={color} />
                    {p.label && <text y="-11" textAnchor="middle">{p.label}</text>}
                  </g>
                ) : (
                  <g>
                    <circle r="6.5" fill={color} />
                    {p.label && <text y="-11" textAnchor="middle">{p.label}</text>}
                    <animateMotion dur="1.8s" repeatCount="indefinite" path={path} begin={`${i * 0.35}s`} />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {geom.map((g) =>
        g && g.e.label ? (
          <span
            key={`l-${g.key}`}
            className={`v-edge-label${activeEdges.has(g.key) ? ' is-active' : ''}`}
            style={{ left: (g.ax + g.bx) / 2, top: (g.ay + g.by) / 2 }}
          >
            {g.e.label}
          </span>
        ) : null,
      )}
      {v.nodes.map((n) => {
        const kind = n.kind ?? 'box';
        const Icon = n.icon ? getIcon(n.icon, kindIcon[kind]) : kindIcon[kind];
        const on = active.has(n.id);
        const badges = (v.badges ?? []).filter((b) => b.node === n.id);
        return (
          <div
            key={n.id}
            className={`v-node ${kindTone[kind]}${on ? ' is-active' : ''}${anyActive && !on ? ' is-dim' : ''}`}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            <span className="v-node-icon"><Icon aria-hidden="true" /></span>
            <span className="v-node-label">{n.label}</span>
            {badges.length > 0 && (
              <span className="v-badges">
                {badges.map((b, i) => (
                  <span key={i} className={`v-badge tone-${b.tone ?? 'info'}`}>{b.text}</span>
                ))}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
