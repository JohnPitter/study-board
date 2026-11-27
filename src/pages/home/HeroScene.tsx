/**
 * Cena isométrica do hero da página inicial: uma escada de cubos, um por trilha,
 * em ordem de jornada (sobem de nível da esquerda para a direita). Um pacote
 * pula de cubo em cubo; o cubo onde ele pousa sobe e os chips do palco mostram
 * a trilha. Reaproveita IsoCube/HatchDefs, a geometria de `iso.ts` e as classes
 * do palco (`.stage`, `.chips`, `.ctrl-btn`, `.iso-*`).
 *
 * Movimento: um rAF só move o pacote (via ref); o React só re-renderiza quando o
 * cubo ativo muda. Com `prefers-reduced-motion` não há animação: o pacote fica
 * parado na trilha atual. "Pausar" congela tudo; fora da tela o laço para.
 */
import { Pause, Play } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { DisciplineMeta } from '../../content';
import type { DisciplineLevel } from '../../content/types';
import { getIcon } from '../../ui/icons';
import { HatchDefs, IsoCube } from '../../ui/visuals/IsoCube';
import { easeOut, fromIso, ISO_ANGLE, poly, textWidth, type Pt } from '../../ui/visuals/iso';
import { useFontEpoch, useReducedMotion } from '../../ui/visuals/motion';

/** Rótulo curto de cada nível no piso da cena. */
const LEVEL_SHORT: Record<DisciplineLevel, string> = {
  base: 'Base',
  senior: 'Sênior',
  staff: 'Staff · Principal',
  transversal: 'Transversal',
};
export const LEVEL_NAME: Record<DisciplineLevel, string> = {
  base: 'Base',
  senior: 'Sênior',
  staff: 'Staff e Principal',
  transversal: 'Transversal',
};

const W = 26; // meia-largura do cubo (px)
const STEP = 62; // distância entre cubos no piso (ao longo de v)
const PAD = 12; // folga entre cubo e borda da faixa do nível
const GAP = 14; // folga entre faixas de níveis
const A = W / 2 + 26; // meia-largura da laje (ao longo de u)
const SLAB = 10; // espessura da laje
const LIFT = 12; // quanto o cubo ativo sobe (igual ao CSS de `.iso-cube.st-active`)
const BALL = 7;
const LABEL_FONT = 9.5;

const HOP_MS = 820;
const DWELL_MS = 620;
const END_MS = 1500;

type Cube = { d: DisciplineMeta; i: number; x: number; y: number; H: number; b: number };
type Band = { level: DisciplineLevel; label: string; b0: number; b1: number };

const P = (a: number, b: number): Pt => fromIso(a, b);

function layout(tracks: DisciplineMeta[], font: number) {
  const cubes: Cube[] = [];
  const bands: Band[] = [];
  let cursor = 0;
  let i = 0;
  const levels: DisciplineLevel[] = [];
  for (const d of tracks) if (!levels.includes(d.level)) levels.push(d.level);
  for (const level of levels) {
    const group = tracks.filter((d) => d.level === level);
    const label = LEVEL_SHORT[level].toUpperCase();
    const labelLen = (textWidth(label, font, 700, true) + label.length * font * 0.14) / Math.hypot(1, 0.5);
    const natural = PAD * 2 + W + (group.length - 1) * STEP;
    const len = Math.max(natural, labelLen + 22);
    const off = (len - natural) / 2;
    group.forEach((d, k) => {
      const b = cursor + off + PAD + W / 2 + k * STEP;
      const [x, y] = P(0, b);
      cubes.push({ d, i, x, y, H: 20 + i * 11, b });
      i++;
    });
    bands.push({ level, label, b0: cursor, b1: cursor + len });
    cursor += len + GAP;
  }
  const bEnd = cursor - GAP;
  const slab = {
    top: [P(-A, 0), P(-A, bEnd), P(A, bEnd), P(A, 0)] as Pt[],
    // Faces visíveis: b = 0 (frente-esquerda) e a = +A (frente-direita).
    left: [P(-A, 0), P(A, 0), [P(A, 0)[0], P(A, 0)[1] + SLAB], [P(-A, 0)[0], P(-A, 0)[1] + SLAB]] as Pt[],
    right: [P(A, 0), P(A, bEnd), [P(A, bEnd)[0], P(A, bEnd)[1] + SLAB], [P(A, 0)[0], P(A, 0)[1] + SLAB]] as Pt[],
  };
  // Caixa da cena: laje + topo dos cubos (com elevação e selo "você está aqui").
  const xs = [...slab.top.map((p) => p[0]), ...cubes.flatMap((c) => [c.x - W - 8, c.x + W + 8])];
  const ys = [...slab.left.map((p) => p[1]), ...slab.right.map((p) => p[1]), ...cubes.map((c) => c.y - c.H - W / 2 - LIFT - 44)];
  const x0 = Math.min(...xs) - 10;
  const x1 = Math.max(...xs) + 10;
  const y0 = Math.min(...ys) - 6;
  const y1 = Math.max(...ys) + 14;
  return { cubes, bands, slab, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
}

/** Ponto de repouso do pacote no topo do cubo (cubo ativo = elevado). */
const restPoint = (c: Cube): Pt => [c.x, c.y - c.H - LIFT - BALL + 1];

export function HeroScene({ tracks, current }: { tracks: DisciplineMeta[]; current?: number }) {
  const uid = useId().replace(/:/g, '');
  const reduced = useReducedMotion();
  const fontEpoch = useFontEpoch();
  const [paused, setPaused] = useState(false);
  const start = current ?? 0;
  const [active, setActive] = useState(start);
  const [visited, setVisited] = useState(0); // cubos [0, visited) já percorridos no ciclo
  const ballRef = useRef<SVGGElement>(null);
  const wrapRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const scene = useMemo(() => layout(tracks, LABEL_FONT), [tracks, fontEpoch]);
  const { cubes, bands, slab, box } = scene;
  const n = cubes.length;

  // Fora da tela: para o laço.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Linha do tempo do ciclo: [pousa no 0] dwell, hop, dwell, hop ... último: END_MS, reinicia.
  const clock = useRef(0);
  useEffect(() => {
    const ball = ballRef.current;
    if (!ball || n === 0) return;
    if (reduced) {
      const [x, y] = restPoint(cubes[start]);
      ball.setAttribute('transform', `translate(${x} ${y})`);
      ball.style.opacity = '1';
      setActive(start);
      setVisited(0);
      return;
    }
    if (paused || !visible) return;
    const seg = DWELL_MS + HOP_MS;
    const cycle = (n - 1) * seg + END_MS;
    let raf = 0;
    let last = performance.now();
    let lastIdx = -1;
    let lastVis = -1;
    const frame = (now: number) => {
      clock.current = (clock.current + Math.min(Math.max(now - last, 0), 64)) % cycle;
      last = now;
      const t = clock.current;
      const k = Math.max(0, Math.min(Math.floor(t / seg), n - 1));
      const local = t - k * seg;
      let x: number, y: number, opacity = 1, idx = k, vis = k;
      if (k < n - 1 && local > DWELL_MS) {
        // Pulo de k para k+1 (arco).
        const u = easeOut(Math.min((local - DWELL_MS) / HOP_MS, 1));
        const a = restPoint(cubes[k]);
        const b = restPoint(cubes[k + 1]);
        x = a[0] + (b[0] - a[0]) * u;
        y = a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * 46;
        idx = u > 0.9 ? k + 1 : -1;
        vis = k + 1;
      } else {
        [x, y] = restPoint(cubes[k]);
        if (k === n - 1) {
          const left = cycle - t;
          vis = n;
          if (left < 360) opacity = Math.max(0, left / 360);
        }
        if (k === 0 && local < 260) opacity = local / 260;
      }
      ball.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      ball.style.opacity = opacity.toFixed(2);
      if (idx !== lastIdx) { lastIdx = idx; setActive(idx); }
      if (vis !== lastVis) { lastVis = vis; setVisited(vis); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduced, paused, visible, n, cubes, start]);

  const shown = active >= 0 ? cubes[active] : null;
  const info = shown ?? cubes[Math.min(visited, n - 1)] ?? cubes[0];
  const Icon = info ? getIcon(info.d.icon) : null;
  const lessons = info ? info.d.phases.reduce((s, ph) => s + ph.lessons.length, 0) : 0;
  const here = current !== undefined ? cubes[current] : undefined;
  const hereText = 'você está aqui';
  const hereW = textWidth(hereText, 11, 700) + 18;

  // Do fundo (b maior) para a frente.
  const order = [...cubes].sort((p, q) => q.b - p.b);

  return (
    <section className={`stage home-stage${paused ? ' is-paused' : ''}${reduced ? ' is-reduced' : ''}`} aria-label="Cena: a escada da jornada, uma trilha por degrau" ref={wrapRef}>
      <div className="stage-bar">
        {info && (
          <ul className="chips" aria-hidden="true">
            <li className="chip is-lead">
              <span className="chip-label">Trilha</span>
              <span className="chip-value" key={`t-${info.i}`}>{info.i + 1} de {n}</span>
            </li>
            <li className="chip">
              <span className="chip-label">Nível</span>
              <span className="chip-value" key={`n-${info.i}`}>{LEVEL_NAME[info.d.level]}</span>
            </li>
            <li className="chip">
              <span className="chip-label">Fases</span>
              <span className="chip-value" key={`f-${info.i}`}>{info.d.phases.length} · {lessons} lições</span>
            </li>
          </ul>
        )}
        {!reduced && (
          <div className="stage-ctrls">
            <button
              type="button"
              className="ctrl-btn is-icon"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? 'Continuar a animação' : 'Pausar a animação'}
              title={paused ? 'Continuar' : 'Pausar'}
            >
              {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>
      <div className="stage-canvas home-canvas">
        <svg
          className="home-svg"
          viewBox={`${box.x.toFixed(1)} ${box.y.toFixed(1)} ${box.w.toFixed(1)} ${box.h.toFixed(1)}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Escada com ${n} trilhas: ${tracks.map((d) => d.title).join(', ')}.`}
        >
          <HatchDefs id={uid} />
          <g className="iso-enter">
            <polygon className="tray-left" points={poly(slab.left)} />
            <polygon className="tray-right" points={poly(slab.right)} />
            <polygon className="tray-top" points={poly(slab.top)} />
            {bands.map((bd) => {
              const pts = [P(-A + 6, bd.b0 + 5), P(-A + 6, bd.b1 - 5), P(A - 6, bd.b1 - 5), P(A - 6, bd.b0 + 5)];
              const [lx, ly] = P(A - 14, bd.b0 + 14);
              return (
                <g key={bd.level} className="iso-group tone-ink home-band">
                  <polygon points={poly(pts)} />
                  <text
                    className="iso-group-label"
                    transform={`translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${-ISO_ANGLE})`}
                    dominantBaseline="central"
                    style={{ fontSize: LABEL_FONT }}
                  >
                    {bd.label}
                  </text>
                </g>
              );
            })}
          </g>
          {order.map((c) => {
            const state = c.i === active ? 'active' : c.i < visited ? 'done' : 'default';
            return (
              <g key={c.d.id} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`} className={`home-cube tone-${c.d.color}`}>
                <g className="iso-enter" style={{ ['--d' as string]: `${120 + c.i * 70}ms` }}>
                  <IsoCube w={W} H={c.H} label={String(c.i + 1)} state={state} hatchId={uid} font={15} />
                </g>
              </g>
            );
          })}
          {here && (
            <g transform={`translate(${here.x.toFixed(1)} ${(here.y - here.H - W / 2 - LIFT - 30).toFixed(1)})`}>
              <g className="home-here iso-pill">
              <rect className="iso-pill-shadow" x={-hereW / 2 + 2} y={-9} width={hereW} height={20} rx={10} />
              <rect className="iso-pill-bg" x={-hereW / 2} y={-11} width={hereW} height={20} rx={10} />
              <text textAnchor="middle" dominantBaseline="central" y={-1} style={{ fontSize: 11 }}>{hereText}</text>
              </g>
            </g>
          )}
          <g ref={ballRef} className="home-ball" style={{ opacity: 0 }}>
            <circle className="iso-packet k-req" r={BALL} />
            <circle className="home-ball-hi" r={2.2} cx={-2.4} cy={-2.4} />
          </g>
        </svg>
      </div>
      {info && Icon && (
        <p className={`home-caption tone-${info.d.color}`} aria-hidden="true" key={info.d.id}>
          <span className="home-caption-icon"><Icon /></span>
          <span className="home-caption-text">
            <b>{info.d.title}</b>
            <span>{info.d.tagline}</span>
          </span>
        </p>
      )}
    </section>
  );
}
