/**
 * Geometria isométrica do palco (código próprio).
 *
 * Convenções: coordenadas de TELA em px (y para baixo). O "piso" isométrico usa
 * os eixos u = (1, 0.5) e v = (1, -0.5), ou seja, linhas a ±26,57°.
 */

export type Pt = [number, number];

const f = (n: number) => (Math.round(n * 10) / 10).toString();

/** Polígono com cantos arredondados (raio por canto ou único). */
export function roundedPath(pts: Pt[], r: number | number[], close = true): string {
  const n = pts.length;
  const radius = (i: number) => (Array.isArray(r) ? r[i] ?? 0 : r);
  let d = '';
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const ri = !close && (i === 0 || i === n - 1) ? 0 : radius(i);
    if (ri <= 0) {
      d += `${i === 0 ? 'M' : 'L'}${f(p[0])},${f(p[1])} `;
      continue;
    }
    const l1 = Math.hypot(prev[0] - p[0], prev[1] - p[1]);
    const l2 = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const r1 = Math.min(ri, l1 / 2, l2 / 2);
    const a: Pt = [p[0] + ((prev[0] - p[0]) / l1) * r1, p[1] + ((prev[1] - p[1]) / l1) * r1];
    const b: Pt = [p[0] + ((next[0] - p[0]) / l2) * r1, p[1] + ((next[1] - p[1]) / l2) * r1];
    d += `${i === 0 ? 'M' : 'L'}${f(a[0])},${f(a[1])} Q${f(p[0])},${f(p[1])} ${f(b[0])},${f(b[1])} `;
  }
  return close ? d + 'Z' : d.trim();
}

export const poly = (pts: Pt[]) => pts.map((p) => `${f(p[0])},${f(p[1])}`).join(' ');

/** Caixa isométrica: meia-largura `w`, meia-altura do losango `h`, altura `H`. Origem = centro do piso. */
export function boxFaces(w: number, h: number, H: number, cy = 0) {
  const T: Pt = [0, cy - H - h];
  const R: Pt = [w, cy - H];
  const B: Pt = [0, cy - H + h];
  const L: Pt = [-w, cy - H];
  const R0: Pt = [w, cy];
  const B0: Pt = [0, cy + h];
  const L0: Pt = [-w, cy];
  return {
    top: [T, R, B, L] as Pt[],
    left: [L, B, B0, L0] as Pt[],
    right: [B, R, R0, B0] as Pt[],
    outline: [T, R, R0, B0, L0, L] as Pt[],
    T, R, B, L, R0, B0, L0,
  };
}

/* ------------------------------------------------------------------ */
/* Medição de texto (canvas, com cache)                                */
/* ------------------------------------------------------------------ */

let ctx: CanvasRenderingContext2D | null | undefined;
const cache = new Map<string, number>();
let famCache: { theme: string | null; ui: string; mono: string } | null = null;

const FALLBACK_MONO = "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace";

/** Famílias reais do tema atual (`--font-ui` muda entre claro = mono e escuro = Inter). */
function families(): { ui: string; mono: string } {
  if (typeof document === 'undefined') return { ui: FALLBACK_MONO, mono: FALLBACK_MONO };
  const theme = document.documentElement.getAttribute('data-theme');
  if (famCache && famCache.theme === theme) return famCache;
  const cs = getComputedStyle(document.documentElement);
  const mono = cs.getPropertyValue('--font-mono').trim() || FALLBACK_MONO;
  const ui = cs.getPropertyValue('--font-ui').trim() || mono;
  famCache = { theme, ui, mono };
  return famCache;
}

/**
 * Largura do texto em px, medida no canvas com a fonte REAL do palco
 * (`--font-ui`, ou `--font-mono` quando `mono`). Enquanto a webfont não carregou,
 * a medida não entra no cache (o componente re-mede via `useFontEpoch`).
 */
export function textWidth(text: string, size: number, weight = 600, mono = false): number {
  const fam = families();
  const family = mono ? fam.mono : fam.ui;
  const key = `${size}|${weight}|${family}|${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  if (ctx === undefined) {
    try {
      ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
    } catch {
      ctx = null;
    }
  }
  let w: number;
  let stable = true;
  if (ctx) {
    ctx.font = `${weight} ${size}px ${family}`;
    w = ctx.measureText(text).width;
    try {
      stable = typeof document === 'undefined' || !document.fonts || document.fonts.status === 'loaded';
    } catch {
      stable = true;
    }
  } else {
    w = text.length * size * 0.6;
  }
  if (cache.size > 4000) cache.clear();
  if (stable) cache.set(key, w);
  return w;
}
/** Quebra um rótulo em linhas de até `max` caracteres (por palavras). */
export function wrapLabel(text: string, max = 13, maxLines = 3): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    const head = lines.slice(0, maxLines - 1);
    head.push(lines.slice(maxLines - 1).join(' '));
    return head;
  }
  return lines;
}

/* ------------------------------------------------------------------ */
/* Raio de um polígono convexo numa direção (para recortar arestas)     */
/* ------------------------------------------------------------------ */

export function rayToPolygon(polyPts: Pt[], dx: number, dy: number): number {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  let best = Infinity;
  for (let i = 0; i < polyPts.length; i++) {
    const a = polyPts[i];
    const b = polyPts[(i + 1) % polyPts.length];
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const den = ux * ey - uy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = (a[0] * ey - a[1] * ex) / den;
    const s = (a[0] * uy - a[1] * ux) / den;
    if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.min(best, t);
  }
  return Number.isFinite(best) ? best : 0;
}

/* ------------------------------------------------------------------ */
/* Polilinhas                                                          */
/* ------------------------------------------------------------------ */

export function polyLength(pts: Pt[]): number {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
}

/** Ponto e direção a uma fração `t` (0–1) do comprimento. */
export function pointAt(pts: Pt[], t: number): { p: Pt; dir: Pt } {
  const total = polyLength(pts);
  let target = total * Math.min(Math.max(t, 0), 1);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (target <= seg || i === pts.length - 1) {
      const k = seg ? Math.min(target / seg, 1) : 0;
      return { p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], dir: seg ? [(b[0] - a[0]) / seg, (b[1] - a[1]) / seg] : [1, 0] };
    }
    target -= seg;
  }
  return { p: pts[0], dir: [1, 0] };
}

/** Corta `a` px do início e `b` px do fim da polilinha. */
export function trimPolyline(pts: Pt[], a: number, b: number): Pt[] {
  const total = polyLength(pts);
  if (total <= a + b + 4) {
    const mid = pointAt(pts, 0.5).p;
    const d = pointAt(pts, 0.5).dir;
    return [[mid[0] - d[0] * 2, mid[1] - d[1] * 2], [mid[0] + d[0] * 2, mid[1] + d[1] * 2]];
  }
  const out: Pt[] = [];
  const s = a / total;
  const e = 1 - b / total;
  out.push(pointAt(pts, s).p);
  let acc = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const frac = acc / total;
    if (frac > s && frac < e) out.push(pts[i]);
  }
  out.push(pointAt(pts, e).p);
  return out;
}

/** Caminho SVG de uma polilinha com cantos levemente arredondados. */
export function polyPath(pts: Pt[], r = 10): string {
  if (pts.length <= 2) return `M${f(pts[0][0])},${f(pts[0][1])} L${f(pts[pts.length - 1][0])},${f(pts[pts.length - 1][1])}`;
  return roundedPath(pts, r, false);
}

/** Interseção de segmento com retângulo (para evitar que arestas cruzem nós). */
export function segHitsRect(a: Pt, b: Pt, r: { x: number; y: number; w: number; h: number }): boolean {
  const steps = 24;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x = a[0] + (b[0] - a[0]) * t;
    const y = a[1] + (b[1] - a[1]) * t;
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
  }
  return false;
}

/** Converte tela -> coordenadas do piso (a ao longo de u, b ao longo de v). */
export const toIso = (x: number, y: number): Pt => [(x + 2 * y) / 2, (x - 2 * y) / 2];
/** Converte piso -> tela. */
export const fromIso = (a: number, b: number): Pt => [a + b, (a - b) / 2];

export const ISO_ANGLE = (Math.atan(0.5) * 180) / Math.PI;

export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
