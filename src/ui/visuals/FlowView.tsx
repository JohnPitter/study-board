import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Box, Braces, ChevronDown, Database, Inbox, Layers, Monitor, Server, Tag, User, Zap, type LucideIcon,
} from 'lucide-react';
import type { FlowNode, FlowNodeKind, FlowPanel, FlowVisual, IsoColor, PacketKind, Tone } from '../../content/types';
import { resolve } from '../../lib/langs';
import { getIcon } from '../icons';
import { useSize } from '../useSize';
import {
  boxFaces, easeOut, fromIso, ISO_ANGLE, pointAt, poly, polyPath, rayToPolygon, roundedPath, segHitsRect,
  textWidth, toIso, trimPolyline, wrapLabel, type Pt,
} from './iso';
import { useFontEpoch, useMotion, useSmilPause } from './motion';

/* ------------------------------------------------------------------ */
/* Catálogo                                                            */
/* ------------------------------------------------------------------ */

const KIND_ICON: Record<FlowNodeKind, LucideIcon> = {
  client: Monitor, server: Server, db: Database, queue: Inbox, cache: Zap, service: Layers, user: User, box: Box,
};
const KIND_COLOR: Record<FlowNodeKind, IsoColor> = {
  service: 'green', server: 'blue', db: 'purple', cache: 'yellow', queue: 'orange', client: 'purple', user: 'blue', box: 'neutral',
};
type Shape = 'prism' | 'cyl' | 'cube' | 'stack' | 'laptop' | 'person';
const KIND_SHAPE: Record<FlowNodeKind, Shape> = {
  service: 'prism', server: 'prism', box: 'prism', db: 'cyl', cache: 'cube', queue: 'stack', client: 'laptop', user: 'person',
};

export function packetKind(p: { kind?: PacketKind; color?: Tone }): PacketKind {
  if (p.kind) return p.kind;
  if (p.color === 'green') return 'res';
  if (p.color === 'violet') return 'event';
  return 'req';
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

type Rect = { x: number; y: number; w: number; h: number };

type NodeGeo = {
  n: FlowNode;
  kind: FlowNodeKind;
  shape: Shape;
  color: IsoColor;
  cx: number;
  cy: number;
  /** Deslocamento vertical do piso do sólido em relação ao centro (cx, cy). */
  dy: number;
  /** Silhueta em coordenadas locais do sólido (origem = centro do piso). */
  sil: Pt[];
  /** Silhueta relativa ao centro (para recorte de arestas). */
  hull: Pt[];
  /** Caixa (relativa ao centro) incluindo rótulo. */
  box: Rect;
  dims: { w: number; h: number; H: number };
  lines: string[];
  font: number;
  labelInside: boolean;
  /** Topo do corpo relativo ao centro. */
  top: number;
  bottom: number;
  halfW: number;
};

const LABEL_INSIDE: Record<Shape, boolean> = { prism: true, cyl: false, cube: false, stack: false, laptop: false, person: false };

export const smallFontFor = (k: number) => Math.max(10, 11 * k);

function badgeWidths(texts: string[], sf: number) {
  const widths = texts.map((t) => textWidth(t, sf, 600) + 16 + sf * 0.75 + 7);
  return { widths, total: widths.reduce((s, x) => s + x, 0) + Math.max(0, texts.length - 1) * 6 };
}

/** Fecho convexo (cadeia monótona), sentido horário na tela. */
function convexHull(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [];
  for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
  const upper: Pt[] = [];
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function nodeGeo(n: FlowNode, k: number, badges: string[] = []): Omit<NodeGeo, 'cx' | 'cy'> {
  const kind = n.kind ?? 'box';
  const shape = KIND_SHAPE[kind];
  const color = n.color ?? KIND_COLOR[kind];
  let font = Math.max(10.5, Math.round(13 * k * 10) / 10);
  const inside = LABEL_INSIDE[shape];
  let w = 0, h = 0, H = 0;
  let lines: string[];
  if (shape === 'prism') {
    w = 64 * k;
    h = w / 2;
    const avail = w * 1.72;
    const maxChars = Math.max(7, Math.floor(avail / (font * 0.62)));
    lines = wrapLabel(n.label, maxChars, 3);
    // Palavra comprida demais: reduz a fonte só deste nó.
    const widest = Math.max(...lines.map((l) => textWidth(l, font, 750)), n.sublabel ? textWidth(n.sublabel, font * 0.82, 500) : 0);
    if (widest > avail) {
      const f2 = Math.max(9, (font * avail) / widest);
      // Mesmo na fonte mínima não coube: alarga o prisma em vez de vazar o texto.
      if ((widest * f2) / font > avail) w = (widest * f2) / font / 1.72 + 2;
      font = f2;
      h = w / 2;
    }
    H = Math.max(30 * k, 18 * k + lines.length * font * 1.2 + (n.sublabel ? font * 0.95 : 0));
  } else {
    lines = [n.label];
    if (shape === 'cyl') { w = 34 * k; h = 17 * k; H = 38 * k; }
    else if (shape === 'cube') { w = 30 * k; h = 15 * k; H = 32 * k; }
    else if (shape === 'stack') { w = 40 * k; h = 20 * k; H = 36 * k; }
    else if (shape === 'laptop') { w = 44 * k; h = 22 * k; H = 44 * k; }
    else { w = 30 * k; h = 15 * k; H = 52 * k; }
  }
  // Silhueta local (origem no centro do piso).
  let sil: Pt[];
  if (shape === 'cyl') {
    const pts: Pt[] = [];
    for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; pts.push([Math.cos(a) * w, -H + Math.sin(a) * h]); }
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; pts.push([Math.cos(a) * w, Math.sin(a) * h]); }
    sil = pts;
  } else if (shape === 'person') {
    sil = [[-w, -H], [w, -H], [w, h], [-w, h]];
  } else {
    sil = boxFaces(w, h, H).outline;
  }
  const silTop = Math.min(...sil.map((p) => p[1]));
  const silBot = Math.max(...sil.map((p) => p[1]));
  // Centro do corpo -> deslocamento do piso.
  const dy = -(silTop + silBot) / 2;
  let hull = sil.map((p) => [p[0], p[1] + dy] as Pt);
  const top = silTop + dy;
  const bottom = silBot + dy;
  let box: Rect;
  const subW = n.sublabel ? textWidth(n.sublabel, font * 0.82, 500) : 0;
  if (inside) {
    box = { x: -w, y: top, w: 2 * w, h: bottom - top };
  } else {
    const lw = Math.max(textWidth(n.label, font, 700), subW) + 22;
    const lh = font * 1.9 + (n.sublabel ? font * 1.1 + 4 : 0);
    const hw = Math.max(w, lw / 2);
    box = { x: -hw, y: top, w: hw * 2, h: bottom - top + 8 + lh };
    // Arestas não atravessam o rótulo de baixo: o recorte usa sólido + rótulo.
    const lx = lw / 2 - 3;
    hull = convexHull([...hull, [-lx, bottom + 6], [lx, bottom + 6], [lx, bottom + 6 + lh], [-lx, bottom + 6 + lh]]);
  }
  if (badges.length > 0) {
    const sf = smallFontFor(k);
    const room = sf + 16;
    const bw = badgeWidths(badges, sf).total;
    const x0 = Math.min(box.x, -bw / 2);
    const x1 = Math.max(box.x + box.w, bw / 2);
    box = { x: x0, y: box.y - room, w: x1 - x0, h: box.h + room };
  }
  return { n, kind, shape, color, dy, sil, hull, box, dims: { w, h, H }, lines, font, labelInside: inside, top, bottom, halfW: w };
}

type EdgeGeo = {
  key: string;
  pts: Pt[];
  d: string;
  arrow: string | null;
  mid: Pt;
  dashed: boolean;
  label?: string;
};

function routeEdge(a: NodeGeo, b: NodeGeo, others: NodeGeo[], offset: number, k: number, directed: boolean): Omit<EdgeGeo, 'key' | 'dashed' | 'label'> {
  const A: Pt = [a.cx, a.cy];
  const B: Pt = [b.cx, b.cy];
  const dx = B[0] - A[0];
  const dy = B[1] - A[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * offset;
  const ny = (dx / len) * offset;
  const A2: Pt = [A[0] + nx, A[1] + ny];
  const B2: Pt = [B[0] + nx, B[1] + ny];
  const rects = others.map((o) => ({ x: o.cx + o.box.x - 4, y: o.cy + o.box.y - 4, w: o.box.w + 8, h: o.box.h + 8 }));
  const hits = (pts: Pt[]) => {
    let c = 0;
    for (let i = 1; i < pts.length; i++) for (const r of rects) if (segHitsRect(pts[i - 1], pts[i], r)) c++;
    return c;
  };
  let route: Pt[] = [A2, B2];
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const nearlyStraight = ay < ax * 0.16 || ax < ay * 0.3 || Math.abs(ay / ax - 0.5) < 0.08;
  if (!nearlyStraight) {
    const ia = (dx + 2 * dy) / 2;
    const ib = (dx - 2 * dy) / 2;
    const c1: Pt = [A2[0] + ia, A2[1] + ia / 2];
    const c2: Pt = [A2[0] + ib, A2[1] - ib / 2];
    const x0 = Math.min(A2[0], B2[0]), x1 = Math.max(A2[0], B2[0]);
    const y0 = Math.min(A2[1], B2[1]), y1 = Math.max(A2[1], B2[1]);
    const over = (c: Pt) => Math.max(0, x0 - c[0], c[0] - x1) + Math.max(0, y0 - c[1], c[1] - y1);
    const cands: Pt[][] = [[A2, c1, B2], [A2, c2, B2], [A2, B2]];
    let best = cands[0];
    let bestScore = Infinity;
    cands.forEach((c, i) => {
      const s = hits(c) * 1000 + (c.length === 3 ? over(c[1]) * 1.2 : 70 * k) + i * 0.5;
      if (s < bestScore) { bestScore = s; best = c; }
    });
    route = best;
  }
  const first = route[1];
  const last = route[route.length - 2];
  const ta = rayToPolygon(a.hull, first[0] - A2[0] + nx, first[1] - A2[1] + ny) + 3 * k;
  const tb = rayToPolygon(b.hull, last[0] - B2[0] + nx, last[1] - B2[1] + ny) + (directed ? 4 * k : 3 * k);
  const pts = trimPolyline(route, Math.max(ta, 6), Math.max(tb, 6));
  const end = pts[pts.length - 1];
  const prev = pts[pts.length - 2];
  const el = Math.hypot(end[0] - prev[0], end[1] - prev[1]) || 1;
  const ux = (end[0] - prev[0]) / el;
  const uy = (end[1] - prev[1]) / el;
  const s = 10 * Math.max(k, 0.75);
  const arrow = directed
    ? `M${end[0] + ux * 2},${end[1] + uy * 2} L${end[0] - ux * s - uy * s * 0.5},${end[1] - uy * s + ux * s * 0.5} L${end[0] - ux * s * 0.72},${end[1] - uy * s * 0.72} L${end[0] - ux * s + uy * s * 0.5},${end[1] - uy * s - ux * s * 0.5} Z`
    : null;
  const lineEnd: Pt = directed ? [end[0] - ux * s * 0.7, end[1] - uy * s * 0.7] : end;
  const drawn = [...pts.slice(0, -1), lineEnd];
  return { pts: drawn, d: polyPath(drawn, 12 * k), arrow, mid: pointAt(drawn, 0.5).p };
}

type Scene = {
  k: number;
  W: number;
  H: number;
  nodes: NodeGeo[];
  byId: Map<string, NodeGeo>;
};

const badgeTexts = (v: FlowVisual, id: string) => (v.badges ?? []).filter((b) => b.node === id).map((b) => b.text);

function chooseScale(v: FlowVisual, W: number, H: number): number {
  // (W, H) aqui já são a área útil, descontado o card de anotação
  const base = Math.min(Math.max(Math.min(W / 1000, H / 560), 0.62), 1.15);
  const unit = v.nodes.map((n) => nodeGeo(n, 1, badgeTexts(v, n.id)));
  let k = base;
  for (let i = 0; i < v.nodes.length; i++) {
    for (let j = i + 1; j < v.nodes.length; j++) {
      const a = unit[i].box;
      const b = unit[j].box;
      const dx = Math.abs(v.nodes[i].x - v.nodes[j].x) * W / 100;
      const dy = Math.abs(v.nodes[i].y - v.nodes[j].y) * H / 100;
      const needX = (a.w + b.w) / 2 + 14;
      const needY = (a.h + b.h) / 2 + 10;
      const kk = Math.max(dx / needX, dy / needY);
      k = Math.min(k, kk);
    }
  }
  return Math.max(k, 0.5);
}

/** Área útil para posicionar os nós (o resto do palco fica livre para o card de anotação). */
type Inset = { x0: number; y0: number; x1: number; y1: number };

function buildScene(v: FlowVisual, W: number, H: number, centers?: Map<string, Pt>, k0?: number, inset?: Inset): Scene {
  const ins = inset ?? { x0: 0, y0: 0, x1: W, y1: H };
  const iw = ins.x1 - ins.x0;
  const ih = ins.y1 - ins.y0;
  const k = k0 ?? chooseScale(v, iw, ih);
  const nodes: NodeGeo[] = v.nodes.map((n) => {
    const g = nodeGeo(n, k, badgeTexts(v, n.id));
    const c = centers?.get(n.id);
    let cx = c ? c[0] : ins.x0 + (n.x / 100) * iw;
    let cy = c ? c[1] : ins.y0 + (n.y / 100) * ih;
    if (!c) {
      // Mantém o nó inteiro dentro da área útil.
      cx = Math.min(Math.max(cx, ins.x0 - g.box.x + 6), ins.x1 - (g.box.x + g.box.w) - 6);
      cy = Math.min(Math.max(cy, ins.y0 - g.box.y + 6), ins.y1 - (g.box.y + g.box.h) - 6);
    }
    return { ...g, cx, cy };
  });
  return { k, W, H, nodes, byId: new Map(nodes.map((n) => [n.n.id, n])) };
}

function buildEdges(v: FlowVisual, sc: Scene): EdgeGeo[] {
  const keys = new Set(v.edges.map((e) => `${e.from}>${e.to}`));
  const out: EdgeGeo[] = [];
  for (const e of v.edges) {
    const a = sc.byId.get(e.from);
    const b = sc.byId.get(e.to);
    if (!a || !b || a === b) continue;
    const key = `${e.from}>${e.to}`;
    const twin = keys.has(`${e.to}>${e.from}`);
    const others = sc.nodes.filter((n) => n !== a && n !== b);
    const directed = !(v.undirected || e.undirected);
    const r = routeEdge(a, b, others, twin ? 6 * sc.k : 0, sc.k, directed);
    out.push({ key, dashed: !!e.dashed, label: e.label, ...r });
  }
  return out;
}

/* ---- Posicionamento de etiquetas e rótulos (evita sobreposição) ---- */

type R = { x0: number; y0: number; x1: number; y1: number };
const ov = (a: R, b: R) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const rectAt = (cx: number, cy: number, w: number, h: number): R => ({ x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 });
const pillW = (text: string, font: number, extra = 0) => textWidth(text, font, 600) + 16 + extra;

type TagPos = { tx: number; ty: number; lx1: number; ly1: number; lx2: number; ly2: number };
type Decor = {
  tags: Map<string, TagPos[]>;
  labels: Map<string, { edge?: Pt; packet?: Pt; pk?: PacketKind; pkText?: string }>;
  /** Sobreposição residual (px²) que não deu para evitar; 0 = tudo legível. */
  penalty: number;
};

function placeDecor(v: FlowVisual, sc: Scene, edges: EdgeGeo[]): Decor {
  const k = sc.k;
  const sf = smallFontFor(k);
  const ph = sf + 10;
  const nodeRects = sc.nodes.map((n) => ({ id: n.n.id, r: { x0: n.cx + n.box.x - 3, y0: n.cy + n.box.y - 3, x1: n.cx + n.box.x + n.box.w + 3, y1: n.cy + n.box.y + n.box.h + 3 } }));
  const placed: R[] = [];
  let penalty = 0;
  const outside = (r: R) => {
    const inner = ov(r, { x0: 2, y0: 2, x1: sc.W - 2, y1: sc.H - 2 });
    return (r.x1 - r.x0) * (r.y1 - r.y0) - inner;
  };
  const cost = (r: R, skip?: string) => {
    let c = outside(r) * 4;
    for (const n of nodeRects) if (n.id !== skip) c += ov(r, n.r) * 3;
    for (const p of placed) c += ov(r, p) * 3;
    return c;
  };

  const tags = new Map<string, TagPos[]>();
  for (const g of sc.nodes) {
    const list = (v.tags ?? []).filter((t) => t.node === g.n.id);
    if (!list.length) continue;
    const out: TagPos[] = [];
    const localTop = g.top - g.dy;
    const localBottom = g.bottom - g.dy;
    const bodyMid = (localTop + localBottom) / 2;
    list.forEach((t, ti) => {
      const tw = pillW(t.text, sf, sf + 5);
      const gap = 16 * Math.max(k, 0.7);
      const sides = [...new Set([t.side ?? 'right', 'right', 'left', 'top', 'bottom'])];
      let best: TagPos | null = null;
      let bestC = Infinity;
      let bestR: R | null = null;
      let bestRaw = 0;
      sides.forEach((side, si) => {
        let tx = 0, ty = 0, lx1 = 0, ly1 = 0;
        const stack = ti * (ph + 4);
        if (side === 'right') { tx = g.halfW + gap + tw / 2; ty = bodyMid - stack; lx1 = g.halfW - 2; ly1 = ty; }
        else if (side === 'left') { tx = -g.halfW - gap - tw / 2; ty = bodyMid - stack; lx1 = -g.halfW + 2; ly1 = ty; }
        else if (side === 'top') { tx = 0; ty = g.box.y - g.dy - gap - ph / 2 - stack; lx1 = 0; ly1 = localTop + 2; }
        else { tx = 0; ty = (g.box.y + g.box.h) - g.dy + gap + ph / 2 + stack; lx1 = 0; ly1 = localBottom - 2; }
        const lx2 = side === 'right' ? tx - tw / 2 : side === 'left' ? tx + tw / 2 : tx;
        const ly2 = side === 'top' ? ty + ph / 2 : side === 'bottom' ? ty - ph / 2 : ty;
        const r = rectAt(g.cx + tx, g.cy + g.dy + ty, tw, ph);
        const raw = cost(r, g.n.id);
        const c = raw + si * 40;
        if (c < bestC) { bestC = c; best = { tx, ty, lx1, ly1, lx2, ly2 }; bestR = r; bestRaw = raw; }
      });
      penalty += bestRaw;
      const br = bestR as R | null;
      if (best && br) { out.push(best); placed.push({ x0: br.x0 - 3, y0: br.y0 - 2, x1: br.x1 + 3, y1: br.y1 + 2 }); }
    });
    tags.set(g.n.id, out);
  }

  const labels = new Map<string, { edge?: Pt; packet?: Pt; pk?: PacketKind; pkText?: string }>();
  const ts = [0.5, 0.4, 0.6, 0.32, 0.68, 0.25, 0.75, 0.18, 0.82];
  const place = (e: EdgeGeo, w: number, near?: Pt): Pt => {
    let best: Pt = pointAt(e.pts, 0.5).p;
    let bestC = Infinity;
    let bestRaw = 0;
    for (const t of ts) {
      const at = pointAt(e.pts, t);
      const nx = -at.dir[1], ny = at.dir[0];
      // meia-extensão do retângulo na direção normal: em aresta vertical, desviar meia largura
      const ext = Math.abs(nx) * (w / 2) + Math.abs(ny) * (ph / 2) + 4;
      for (const off of [0, ext, -ext, ext + ph + 2, -(ext + ph + 2)]) {
        const p: Pt = [at.p[0] + nx * off, at.p[1] + ny * off];
        const r = rectAt(p[0], p[1], w + 6, ph + 4);
        const raw = cost(r);
        let c = raw + Math.abs(t - 0.5) * 30 + Math.abs(off) * 0.35;
        if (near) c += Math.hypot(p[0] - near[0], p[1] - near[1]) * 0.15;
        if (c < bestC) { bestC = c; best = p; bestRaw = raw; }
      }
    }
    placed.push(rectAt(best[0], best[1], w + 6, ph + 4));
    penalty += bestRaw;
    return best;
  };
  for (const e of edges) {
    const pk = (v.packets ?? []).find((p) => p.edge === e.key && p.label);
    if (!e.label && !pk) continue;
    const font = sf;
    const entry: { edge?: Pt; packet?: Pt; pk?: PacketKind; pkText?: string } = {};
    if (e.label) entry.edge = place(e, pillW(e.label, font));
    if (pk) {
      entry.pk = packetKind(pk);
      entry.pkText = pk.label;
      entry.packet = place(e, pillW(pk.label!, font, font * 0.75 + 7), entry.edge);
    }
    labels.set(e.key, entry);
  }
  // nós que se encostam também contam
  for (let i = 0; i < nodeRects.length; i++) for (let j = i + 1; j < nodeRects.length; j++) penalty += ov(nodeRects[i].r, nodeRects[j].r) * 3;
  return { tags, labels, penalty };
}

type GroupGeo = { pts: Pt[]; label: string; lx: number; ly: number; tone: Tone };

function buildGroups(v: FlowVisual, sc: Scene): GroupGeo[] {
  return (v.groups ?? []).flatMap((g) => {
    const members = g.nodes.map((id) => sc.byId.get(id)).filter(Boolean) as NodeGeo[];
    if (!members.length) return [];
    let amin = Infinity, amax = -Infinity, bmin = Infinity, bmax = -Infinity;
    for (const m of members) {
      // Zona no PISO: a pegada do sólido (losango) + o rótulo de baixo, não a caixa inteira
      // (a caixa vira um losango enorme na projeção isométrica).
      const fx = m.cx, fy = m.cy + m.dy;
      const corners: Pt[] = [
        [fx - m.dims.w, fy], [fx + m.dims.w, fy], [fx, fy - m.dims.h], [fx, fy + m.dims.h],
      ];
      if (!m.labelInside) {
        const by = m.cy + m.box.y + m.box.h;
        const lw = Math.min(m.box.w / 2, m.dims.w * 2.2);
        corners.push([m.cx - lw, by], [m.cx + lw, by]);
      }
      for (const [x, y] of corners) {
        const [a, b] = toIso(x, y);
        amin = Math.min(amin, a); amax = Math.max(amax, a); bmin = Math.min(bmin, b); bmax = Math.max(bmax, b);
      }
    }
    const pad = 30 * sc.k;
    amin -= pad; amax += pad; bmin -= pad; bmax += pad;
    const pts: Pt[] = [fromIso(amin, bmin), fromIso(amin, bmax), fromIso(amax, bmax), fromIso(amax, bmin)];
    // Rótulo ao longo da borda inferior esquerda (amin,bmin) -> (amax,bmin).
    const p1 = fromIso(amin, bmin);
    const p2 = fromIso(amax, bmin);
    const off = 14 * Math.max(sc.k, 0.8);
    const gfs = Math.max(10, 11.5 * sc.k); // mesmo tamanho do <text> do grupo
    const lw = textWidth(g.label.toUpperCase(), gfs, 700, true) + g.label.length * gfs * 0.14 + 6;
    // Primeiro ponto ao longo da borda em que o rótulo inteiro cabe no palco.
    let t = 0.1;
    for (const c of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]) {
      const x = p1[0] + (p2[0] - p1[0]) * c;
      const y = p1[1] + (p2[1] - p1[1]) * c + off;
      const ex = lw * Math.cos((ISO_ANGLE * Math.PI) / 180);
      const ey = lw * Math.sin((ISO_ANGLE * Math.PI) / 180);
      if (x >= 4 && x + ex <= sc.W - 4 && y - 10 >= 4 && y + ey + 4 <= sc.H - 4) { t = c; break; }
    }
    return [{ pts, label: g.label, tone: g.tone ?? 'ink', lx: p1[0] + (p2[0] - p1[0]) * t, ly: p1[1] + (p2[1] - p1[1]) * t + off }];
  });
}

/* ------------------------------------------------------------------ */
/* Sólidos                                                             */
/* ------------------------------------------------------------------ */

function Solid({ g }: { g: NodeGeo }) {
  const { w, h, H } = g.dims;
  const r = 6 * Math.min(g.dims.w / 64, 1.1);
  switch (g.shape) {
    case 'prism': {
      const f = boxFaces(w, h, H);
      return (
        <>
          <path className="s-side" d={roundedPath(f.outline, r)} />
          <path className="s-right" d={roundedPath(f.right, [0, r, r, r])} />
          <path className="s-top" d={roundedPath(f.top, r)} />
          <path className="s-shine" d={`M${f.L[0] + 4},${f.L[1] + 2.5} L${f.B[0]},${f.B[1] + 2.5} L${f.R[0] - 4},${f.R[1] + 2.5}`} />
          <path className="s-crease" d={`M${f.B[0]},${f.B[1]} L${f.B0[0]},${f.B0[1] - 3}`} />
          <path className="s-line" d={roundedPath(f.outline, r)} />
          <path className="s-edge" d={roundedPath(f.top, r)} />
        </>
      );
    }
    case 'cube': {
      const f = boxFaces(w, h, H);
      const rr = r * 0.8;
      return (
        <>
          <path className="s-side" d={roundedPath(f.outline, rr)} />
          <path className="s-right" d={roundedPath(f.right, [0, rr, rr, rr])} />
          <path className="s-top" d={roundedPath(f.top, rr)} />
          <path className="s-crease" d={`M${f.B[0]},${f.B[1]} L${f.B0[0]},${f.B0[1] - 2}`} />
          <path className="s-line" d={roundedPath(f.outline, rr)} />
          <path className="s-edge" d={roundedPath(f.top, rr)} />
        </>
      );
    }
    case 'stack': {
      const plates = 3;
      const th = 8 * (w / 40);
      const gap = (H - plates * th) / (plates - 1);
      return (
        <>
          {Array.from({ length: plates }, (_, i) => {
            const base = -i * (th + gap);
            const f = boxFaces(w, h, th, base);
            return (
              <g key={i}>
                <path className="s-side" d={roundedPath(f.outline, r * 0.6)} />
                <path className="s-right" d={roundedPath(f.right, [0, r * 0.6, r * 0.6, r * 0.6])} />
                <path className="s-top" d={roundedPath(f.top, r * 0.6)} />
                <path className="s-line" d={roundedPath(f.outline, r * 0.6)} />
                <path className="s-edge" d={roundedPath(f.top, r * 0.6)} />
              </g>
            );
          })}
        </>
      );
    }
    case 'cyl': {
      const body = `M${-w},${-H} L${-w},0 A${w},${h} 0 0 0 ${w},0 L${w},${-H} Z`;
      return (
        <>
          <path className="s-side" d={body} />
          <path className="s-sheen" d={`M${-w * 0.55},${-H + h * 0.84} L${-w * 0.55},${h * 0.84}`} />
          <ellipse className="s-top" cx={0} cy={-H} rx={w} ry={h} />
          <path className="s-line" d={`M${-w},${-H} L${-w},0 A${w},${h} 0 0 0 ${w},0 L${w},${-H}`} />
          <ellipse className="s-line" cx={0} cy={-H} rx={w} ry={h} />
        </>
      );
    }
    case 'laptop': {
      const bh = 6 * (w / 44);
      const f = boxFaces(w, h, bh);
      // Tela erguida na borda de trás (T -> L ao longo do eixo v).
      const sx = 0.86;
      const back1: Pt = [f.T[0] + w * 0.08, f.T[1] + h * 0.16];
      const back2: Pt = [f.L[0] * sx + w * 0.08, f.L[1] + h * 0.16];
      const up = H - bh;
      const scr: Pt[] = [back2, back1, [back1[0], back1[1] - up], [back2[0], back2[1] - up]];
      const inner: Pt[] = [
        [back2[0] + 4, back2[1] - 4], [back1[0] - 3, back1[1] - 6], [back1[0] - 3, back1[1] - up + 4], [back2[0] + 4, back2[1] - up + 6],
      ];
      return (
        <>
          <path className="s-side" d={roundedPath(f.outline, r * 0.6)} />
          <path className="s-right" d={roundedPath(f.right, [0, r * 0.6, r * 0.6, r * 0.6])} />
          <path className="s-top" d={roundedPath(f.top, r * 0.6)} />
          <path className="s-line" d={roundedPath(f.outline, r * 0.6)} />
          <path className="s-edge" d={roundedPath(f.top, r * 0.6)} />
          <path className="s-screen-back" d={roundedPath(scr, 3)} />
          <path className="s-screen" d={roundedPath(inner, 2)} />
          <path className="s-line" d={roundedPath(scr, 3)} />
        </>
      );
    }
    case 'person': {
      const disc = `M${-w},0 A${w},${h} 0 0 0 ${w},0 L${w},-${4} A${w},${h} 0 0 0 ${-w},-${4} Z`;
      const bw = w * 0.55;
      const headR = w * 0.36;
      const bodyTop = -H + headR * 2 + 3;
      return (
        <>
          <path className="s-side" d={disc} />
          <ellipse className="s-top" cx={0} cy={-4} rx={w} ry={h} />
          <ellipse className="s-line" cx={0} cy={-4} rx={w} ry={h} />
          <path className="s-line" d={`M${-w},-4 L${-w},0 A${w},${h} 0 0 0 ${w},0 L${w},-4`} />
          <path className="s-body" d={roundedPath([[-bw, -2], [-bw, bodyTop], [bw, bodyTop], [bw, -2]], bw * 0.9)} />
          <circle className="s-body" cx={0} cy={-H + headR} r={headR} />
        </>
      );
    }
  }
}

const iconFor = (n: FlowNode): LucideIcon => {
  const kind = n.kind ?? 'box';
  return n.icon ? getIcon(n.icon, KIND_ICON[kind]) : KIND_ICON[kind];
};

/** Pill com texto (e ícone opcional), centrada em (0,0). */
function Pill({
  text, font, className, icon: Icon, dot,
}: { text: string; font: number; className: string; icon?: LucideIcon; dot?: string }) {
  const tw = textWidth(text, font, 600);
  const iconW = Icon ? font + 5 : dot ? font * 0.75 + 7 : 0;
  const pw = tw + iconW + 16;
  const ph = font + 10;
  return (
    <g className={`iso-pill iso-label ${className}`}>
      <rect className="iso-pill-shadow" x={-pw / 2 + 1.5} y={-ph / 2 + 2} width={pw} height={ph} rx={ph / 2} />
      <rect className="iso-pill-bg" x={-pw / 2} y={-ph / 2} width={pw} height={ph} rx={ph / 2} />
      {Icon && <Icon className="iso-pill-icon" x={-pw / 2 + 7} y={-font / 2} width={font} height={font} strokeWidth={2.4} />}
      {dot && <circle className={`iso-dot ${dot}`} cx={-pw / 2 + 8 + font * 0.37} cy={0} r={font * 0.37} />}
      <text x={-pw / 2 + 8 + iconW + tw / 2} y={0} textAnchor="middle" dominantBaseline="central" style={{ fontSize: font }}>
        {text}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* View                                                                */
/* ------------------------------------------------------------------ */

const MIN_W = 640;

/** Tamanho estimado do card de anotação (px do contêiner), espelhando iso.css. */
const PANEL_COMPACT_BELOW = 560;

function panelSize(p: FlowPanel, W: number, compact = false): { pw: number; ph: number } {
  if (compact) return { pw: textWidth(p.title.toUpperCase(), 10.5, 700, true) + p.title.length * 1.05 + 70, ph: 30 };
  const narrow = W <= 860;
  const fs = narrow ? 11 : 12;
  const maxW = narrow ? Math.min(W * 0.42, 340) : Math.min(W * 0.46, 420);
  const pLines = resolve(p.lines);
  const longest = Math.max(...pLines.map((l) => textWidth(l, fs, 400, true)), textWidth(p.title.toUpperCase(), 10.5, 700, true) + 40);
  const pw = Math.min(maxW, longest + 31);
  const inner = pw - 31;
  const rows = pLines.reduce((n, l) => n + Math.max(1, Math.ceil(textWidth(l, fs, 400, true) / Math.max(inner, 1))), 0);
  return { pw, ph: (narrow ? 26 : 30) + rows * fs * (narrow ? 1.45 : 1.55) + 2 * rows + 18 };
}

/** Posições candidatas do card: a pedida primeiro, depois os cantos. */
function panelCandidates(p: FlowPanel, W: number, H: number, pw: number, ph: number): Pt[] {
  const m = 10;
  return [[((p.x ?? 2) / 100) * W, ((p.y ?? 3) / 100) * H], [m, m], [W - pw - m, m], [m, H - ph - m], [W - pw - m, H - ph - m], [(W - pw) / 2, m], [(W - pw) / 2, H - ph - m]];
}

const nodeRectsPx = (sc: Scene, f: number): R[] => sc.nodes.map((n) => ({
  x0: (n.cx + n.box.x) / f - 6, y0: (n.cy + n.box.y) / f - 6,
  x1: (n.cx + n.box.x + n.box.w) / f + 6, y1: (n.cy + n.box.y + n.box.h) / f + 6,
}));

/** Menor sobreposição possível (px²) entre o card e os nós, nesta escala. */
function panelOverlap(p: FlowPanel, sc: Scene, W: number, H: number, compact = false, Wv = W): number {
  const { pw, ph } = panelSize(p, Wv, compact);
  const rects = nodeRectsPx(sc, sc.W / W);
  let best = Infinity;
  for (const [x, y] of panelCandidates(p, Wv, H, pw, ph)) {
    const r = { x0: x, y0: y, x1: x + pw, y1: y + ph };
    best = Math.min(best, rects.reduce((s, n) => s + ov(r, n), 0));
  }
  return best;
}

export function FlowView({ v }: { v: FlowVisual }) {
  const [ref, size] = useSize<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement>(null);
  const uid = useId().replace(/:/g, '');
  const { reduced } = useMotion();
  useSmilPause(svgRef, [v]);

  const H = size.height;

  const fontEpoch = useFontEpoch();
  // Palco estreito (celular): o card de anotação vira um botão que abre por cima.
  const compactPanel = size.width > 0 && size.width < PANEL_COMPACT_BELOW;
  const [panelOpen, setPanelOpen] = useState(false);
  const panelCollapsed = compactPanel && !panelOpen;
  // Palco apertado: se rótulos/etiquetas não cabem sem se sobrepor, monta a cena num espaço
  // lógico maior e reduz tudo por igual (viewBox), em vez de empilhar texto. Em palco
  // estreito (< MIN_W), primeiro tenta caber na largura real; só se colidir usa MIN_W com rolagem.
  const layout = useMemo(() => {
    const Wv = size.width;
    if (!(Wv > 0 && H > 0)) return null;
    let best: { scene: Scene; edges: EdgeGeo[]; decor: Decor; W: number } | null = null;
    const widths = Wv < MIN_W ? [Wv, MIN_W] : [Wv];
    outer: for (const W of widths) {
      const narrowTry = W < MIN_W;
      // Com card de anotação: tenta também reservar uma faixa (em cima, à esquerda, embaixo, à direita) para ele.
      const ps = v.panel ? panelSize(v.panel, Wv, compactPanel) : null;
      const bands: (null | ((f: number) => Inset))[] = [null];
      if (ps) {
        const g = 14;
        bands.push(
          (f) => ({ x0: 0, y0: (ps.ph + g) * f, x1: W * f, y1: H * f }),
          (f) => ({ x0: (ps.pw + g) * f, y0: 0, x1: W * f, y1: H * f }),
          (f) => ({ x0: 0, y0: 0, x1: W * f, y1: (H - ps.ph - g) * f }),
          (f) => ({ x0: 0, y0: 0, x1: (W - ps.pw - g) * f, y1: H * f }),
        );
      }
      for (const f of narrowTry ? [1] : [1, 1.12, 1.25, 1.4, 1.55]) {
        for (const band of bands) {
          const ins = band?.(f);
          if (ins && (ins.x1 - ins.x0 < W * f * 0.45 || ins.y1 - ins.y0 < H * f * 0.45)) continue;
          const sc = buildScene(v, W * f, H * f, undefined, undefined, ins);
          const eg = buildEdges(v, sc);
          const dc = placeDecor(v, sc, eg);
          if (v.panel) dc.penalty += panelOverlap(v.panel, sc, W, H, compactPanel, Math.min(W, Wv)) * 3;
          if (dc.penalty < 20) { best = { scene: sc, edges: eg, decor: dc, W }; break outer; }
          if (!narrowTry && (!best || dc.penalty < best.decor.penalty - 20)) best = { scene: sc, edges: eg, decor: dc, W };
        }
      }
    }
    return best;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, H, fontEpoch, compactPanel, size.width]);
  const W = layout?.W ?? Math.max(size.width, MIN_W);  const scene = layout?.scene ?? null;
  const edges = useMemo(() => layout?.edges ?? [], [layout]);
  const groups = useMemo(() => (scene ? buildGroups(v, scene) : []), [v, scene]);
  const decor = layout?.decor ?? null;

  const active = new Set(v.activeNodes ?? []);
  const activeEdges = new Set(v.activeEdges ?? []);
  const anyActive = active.size > 0 || activeEdges.size > 0;
  // Pontas das arestas em foco também ficam acesas (senão o nó some atrás da aresta destacada).
  const litNodes = new Set([...active, ...[...activeEdges].flatMap((k) => k.split('>'))]);

  // Nós/arestas novos em relação ao passo anterior (para escalonar a entrada).
  const prevIds = useRef<Set<string> | null>(null);
  const prevEdges = useRef<Set<string> | null>(null);
  const prevCenters = useRef<{ W: number; H: number; c: Map<string, Pt> } | null>(null);
  const firstPaint = prevIds.current === null;
  const newNodes = v.nodes.filter((n) => !prevIds.current?.has(n.id)).map((n) => n.id);
  const newEdges = new Set(edges.filter((e) => !prevEdges.current?.has(e.key)).map((e) => e.key));

  // Desliza nós que mudaram de lugar (rAF direto no DOM, sem re-render por quadro).
  useLayoutEffect(() => {
    if (!scene) return;
    const svg = svgRef.current;
    const prev = prevCenters.current;
    const now = new Map(scene.nodes.map((n) => [n.n.id, [n.cx, n.cy] as Pt]));
    prevIds.current = new Set(v.nodes.map((n) => n.id));
    prevEdges.current = new Set(edges.map((e) => e.key));
    prevCenters.current = { W: scene.W, H: scene.H, c: now };
    if (!svg || reduced || !prev || prev.W !== scene.W || prev.H !== scene.H) return;
    const moved = scene.nodes.filter((n) => {
      const p = prev.c.get(n.n.id);
      return p && Math.hypot(p[0] - n.cx, p[1] - n.cy) > 1;
    });
    if (!moved.length) return;
    const start = performance.now();
    const DUR = 560;
    let raf = 0;
    svg.classList.add('is-tweening');
    const frame = (t: number) => {
      const e = easeOut(Math.min((t - start) / DUR, 1));
      const centers = new Map(now);
      for (const m of moved) {
        const p = prev.c.get(m.n.id)!;
        centers.set(m.n.id, [p[0] + (m.cx - p[0]) * e, p[1] + (m.cy - p[1]) * e]);
      }
      const sc = buildScene(v, scene.W, scene.H, centers, scene.k);
      for (const m of moved) {
        const c = centers.get(m.n.id)!;
        const id = CSS.escape(m.n.id);
        svg.querySelectorAll(`[data-node="${id}"], [data-fx="${id}"]`).forEach((el) => el.setAttribute('transform', `translate(${c[0]} ${c[1] + m.dy})`));
      }
      const movedIds = new Set(moved.map((m) => m.n.id));
      const frameEdges = buildEdges(v, sc);
      const dec = placeDecor(v, sc, frameEdges);
      for (const eg of frameEdges) {
        const [f, to] = eg.key.split('>');
        const lab = dec.labels.get(eg.key);
        svg.querySelectorAll(`[data-edge="${CSS.escape(eg.key)}"]`).forEach((el) => {
          if (movedIds.has(f) || movedIds.has(to)) {
            el.querySelector('.iso-edge-line')?.setAttribute('d', eg.d);
            if (eg.arrow) el.querySelector('.iso-arrow')?.setAttribute('d', eg.arrow);
          }
          if (lab?.edge) el.querySelector('.iso-elabel')?.setAttribute('transform', `translate(${lab.edge[0]} ${lab.edge[1]})`);
          if (lab?.packet) el.querySelector('.iso-plabel')?.setAttribute('transform', `translate(${lab.packet[0]} ${lab.packet[1]})`);
        });
      }
      buildGroups(v, sc).forEach((g, i) => {
        const el = svg.querySelector(`[data-group="${i}"]`);
        el?.querySelector('polygon')?.setAttribute('points', poly(g.pts));
        el?.querySelector('.iso-group-label')?.setAttribute('transform', `translate(${g.lx} ${g.ly}) rotate(${ISO_ANGLE})`);
      });
      if (e < 1) raf = requestAnimationFrame(frame);
      else svg.classList.remove('is-tweening');
    };
    // Volta ao estado anterior antes do primeiro quadro pintado.
    frame(start);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      frame(start + DUR);
      svg.classList.remove('is-tweening');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, edges]);

  // Card de anotação: fica na posição pedida se não cobrir nós; senão vai para o canto mais livre.
  const panelRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el || !scene || !v.panel) return;
    const pw = el.offsetWidth;
    const ph = el.offsetHeight;
    const rects = nodeRectsPx(scene, scene.W / W);
    const Wv = Math.min(W, size.width);
    const cands = panelCandidates(v.panel, Wv, H, pw, ph);
    const pref = cands[0];
    let best = pref;
    let bestC = Infinity;
    for (const [x, y] of cands) {
      const r = { x0: x, y0: y, x1: x + pw, y1: y + ph };
      let c = rects.reduce((sum, n) => sum + ov(r, n), 0) + Math.hypot(x - pref[0], y - pref[1]) * 0.05;
      if (x < 0 || y < 0 || x + pw > Wv || y + ph > H) c += 1e6;
      if (c < bestC) { bestC = c; best = [x, y]; }
    }
    el.style.left = `${Math.max(0, best[0])}px`;
    el.style.top = `${Math.max(0, best[1])}px`;
  }, [scene, v.panel, W, H, panelCollapsed, size.width]);

  const packets = (v.packets ?? []).map((p, i) => ({ p, i, kind: packetKind(p), edge: edges.find((e) => e.key === p.edge) }));

  return (
    <div className={`iso-flow${anyActive ? ' has-active' : ''}`} ref={ref}>
      {scene && (
        <svg
          ref={svgRef}
          className="iso-svg"
          width={W}
          height={H}
          viewBox={`0 0 ${scene.W} ${scene.H}`}
          role="img"
          aria-label={`Diagrama: ${v.nodes.map((n) => n.label).join(', ')}`}
        >
          <defs>
            <filter id={`sh-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={5 * scene.k} />
            </filter>
            <filter id={`glow-${uid}`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation={10 * scene.k} />
            </filter>
          </defs>

          {groups.map((g, i) => (
            <g key={`g-${i}-${g.label}`} className={`iso-group tone-${g.tone}`} data-group={i}>
              <polygon points={poly(g.pts)} />
              <text
                className="iso-group-label iso-label"
                transform={`translate(${g.lx} ${g.ly}) rotate(${ISO_ANGLE})`}
                style={{ fontSize: Math.max(10, 11.5 * scene.k) }}
              >
                {g.label}
              </text>
            </g>
          ))}

          {/* Sombras e brilho no piso */}
          {scene.nodes.map((g) => (
            <g key={`sh-${g.n.id}`} className="iso-floor-fx" data-fx={g.n.id} transform={`translate(${g.cx} ${g.cy + g.dy})`}>
              <g className={`iso-enter${newNodes.includes(g.n.id) ? '' : ' is-static'}`}>
                <ellipse className="iso-shadow" cx={3} cy={g.dims.h * 0.35} rx={g.dims.w * 1.05} ry={g.dims.h * 1.05} filter={`url(#sh-${uid})`} />
                {active.has(g.n.id) && (
                  <>
                    <ellipse className="iso-glow" cx={0} cy={0} rx={g.dims.w * 1.35} ry={g.dims.h * 1.35} filter={`url(#glow-${uid})`} />
                    <ellipse className="iso-ring" cx={0} cy={0} rx={g.dims.w * 1.2} ry={g.dims.h * 1.2} />
                  </>
                )}
              </g>
            </g>
          ))}

          {edges.map((e, i) => {
            const on = activeEdges.has(e.key);
            const fresh = newEdges.has(e.key);
            const delay = fresh ? (firstPaint ? 260 + i * 70 : 180 + i * 40) : 0;
            return (
              <g
                key={e.key}
                data-edge={e.key}
                className={`iso-edge${on ? ' is-active' : ''}${e.dashed ? ' is-dashed' : ''}${anyActive && !on ? ' is-dim' : ''}${fresh ? ' is-new' : ''}`}
                style={{ ['--d' as string]: `${delay}ms` }}
              >
                <path className="iso-edge-line" d={e.d} pathLength={e.dashed ? undefined : 1} />
                {e.arrow && <path className="iso-arrow" d={e.arrow} />}
              </g>
            );
          })}

          {/* Pacotes */}
          <g className="iso-packets">
            {packets.map(({ p, i, kind, edge }) => {
              if (!edge) return null;
              const r = Math.max(4.5, 6 * scene.k);
              if (reduced) {
                const at = pointAt(edge.pts, 0.55).p;
                return <circle key={`${p.edge}-${i}`} className={`iso-packet k-${kind}`} cx={at[0]} cy={at[1]} r={r} />;
              }
              const dur = Math.max(1.4, Math.min(3.2, (edge.pts.length > 1 ? Math.hypot(edge.pts[edge.pts.length - 1][0] - edge.pts[0][0], edge.pts[edge.pts.length - 1][1] - edge.pts[0][1]) : 200) / 140));
              return [0, 1, 2].map((j) => (
                <circle key={`${p.edge}-${i}-${j}-${edge.d}`} className={`iso-packet k-${kind}${j ? ' is-trail' : ''}`} r={j ? r * 0.72 : r} cx={0} cy={0}>
                  <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={edge.d} begin={`${(i * 0.4 + (j * dur) / 3).toFixed(2)}s`} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
                </circle>
              ));
            })}
          </g>

          {/* Nós */}
          {scene.nodes.map((g) => {
            const on = active.has(g.n.id);
            const Icon = iconFor(g.n);
            const order = newNodes.indexOf(g.n.id);
            const delay = order < 0 ? 0 : firstPaint ? order * 80 : order * 60;
            const font = g.font;
            const { H, h } = g.dims;
            const lineH = font * 1.18;
            const nLines = g.lines.length + (g.n.sublabel ? 1 : 0);
            const iconS = Math.max(14, 19 * scene.k);
            const textTop = -H + h * 0.55 + (H - h * 0.55) / 2 - ((nLines - 1) * lineH) / 2 + 2;
            const badges = (v.badges ?? []).filter((b) => b.node === g.n.id);
            const tags = (v.tags ?? []).filter((t) => t.node === g.n.id);
            const smallFont = Math.max(10, 11 * scene.k);
            const localTop = g.top - g.dy;
            const localBottom = g.bottom - g.dy;
            return (
              <g
                key={g.n.id}
                data-node={g.n.id}
                className={`iso-node iso-c-${g.color}${on ? ' is-active' : ''}${anyActive && !litNodes.has(g.n.id) ? ' is-dim' : ''}`}
                transform={`translate(${g.cx} ${g.cy + g.dy})`}
              >
                <g className={`iso-enter${order < 0 ? ' is-static' : ''}`} style={{ ['--d' as string]: `${delay}ms` }}>
                  <g className="iso-solid">
                    <Solid g={g} />
                    {g.labelInside ? (
                      <>
                        <Icon className="iso-icon" x={-iconS / 2} y={-H - iconS / 2 - 1} width={iconS} height={iconS} strokeWidth={2} />
                        <g className="iso-label iso-node-text">
                          {g.lines.map((ln, li) => (
                            <text key={li} x={0} y={textTop + li * lineH} textAnchor="middle" dominantBaseline="central" style={{ fontSize: font }}>
                              {ln}
                            </text>
                          ))}
                          {g.n.sublabel && (
                            <text className="iso-sub" x={0} y={textTop + g.lines.length * lineH - 1} textAnchor="middle" dominantBaseline="central" style={{ fontSize: font * 0.82 }}>
                              {g.n.sublabel}
                            </text>
                          )}
                        </g>
                      </>
                    ) : (
                      <>
                        {(g.shape === 'cyl' || g.shape === 'cube') && (
                          <Icon className="iso-icon" x={-iconS / 2} y={g.shape === 'cyl' ? -g.dims.H / 2 - iconS / 2 + g.dims.h * 0.45 : -g.dims.H - iconS / 2} width={iconS} height={iconS} strokeWidth={2} />
                        )}
                        <g transform={`translate(0 ${localBottom + 8 + (font + 10) / 2})`}>
                          <Pill text={g.n.label} font={font} className="is-node" icon={g.shape === 'person' || g.shape === 'laptop' || g.shape === 'stack' ? Icon : undefined} />
                          {g.n.sublabel && (
                            <text className="iso-sub iso-label" x={0} y={font * 0.5 + 8 + font * 0.82 * 0.62} textAnchor="middle" dominantBaseline="central" style={{ fontSize: font * 0.82 }}>
                              {g.n.sublabel}
                            </text>
                          )}
                        </g>
                      </>
                    )}
                  </g>
                  {badges.length > 0 && (
                    <g className="iso-badges" transform={`translate(0 ${localTop - 6 - (smallFont + 10) / 2})`}>
                      {(() => {
                        const { widths, total } = badgeWidths(badges.map((b) => b.text), smallFont);
                        let x = -total / 2;
                        return badges.map((b, bi) => {
                          const cx = x + widths[bi] / 2;
                          x += widths[bi] + 6;
                          return (
                            <g key={bi} transform={`translate(${cx} 0)`} className="iso-pop">
                              <Pill text={b.text} font={smallFont} className={`is-badge tone-${b.tone ?? 'info'}`} dot={`tone-${b.tone ?? 'info'}`} />
                            </g>
                          );
                        });
                      })()}
                    </g>
                  )}
                  {tags.map((t, ti) => {
                    const TagIcon = t.icon ? getIcon(t.icon, Tag) : Tag;
                    const pos = decor?.tags.get(g.n.id)?.[ti];
                    if (!pos) return null;
                    const { tx, ty, lx1, ly1, lx2, ly2 } = pos;
                    return (
                      <g key={`t-${ti}`} className="iso-tag iso-pop">
                        <path className="iso-leader" d={`M${lx1},${ly1} L${lx2},${ly2}`} />
                        <g transform={`translate(${tx} ${ty})`}>
                          <Pill text={t.text} font={smallFont} className={`is-tag${t.tone ? ` tone-${t.tone} has-tone` : ''}`} icon={TagIcon} />
                        </g>
                      </g>
                    );
                  })}
                </g>
              </g>
            );
          })}

          {/* Rótulos das arestas e dos pacotes, por cima de tudo */}
          {edges.map((e) => {
            const lab = decor?.labels.get(e.key);
            if (!lab) return null;
            const font = smallFontFor(scene.k);
            return (
              <g key={`lbl-${e.key}`} data-edge={e.key} className={`iso-edge-labels${activeEdges.has(e.key) ? ' is-active' : ''}${anyActive && !activeEdges.has(e.key) ? ' is-dim' : ''}`}>
                {e.label && lab.edge && (
                  <g className="iso-elabel" transform={`translate(${lab.edge[0]} ${lab.edge[1]})`}>
                    <Pill text={e.label} font={font} className="is-edge" />
                  </g>
                )}
                {lab.packet && lab.pkText && (
                  <g className="iso-plabel" transform={`translate(${lab.packet[0]} ${lab.packet[1]})`}>
                    <g className="iso-pop">
                      <Pill text={lab.pkText} font={font} className={`is-packet k-${lab.pk}`} dot={`k-${lab.pk}`} />
                    </g>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {v.panel && (
        <div
          ref={panelRef}
          className={`iso-panel iso-pop-html${panelCollapsed ? ' is-collapsed' : ''}`}
          style={{ left: `${v.panel.x ?? 2}%`, top: `${v.panel.y ?? 3}%` }}
        >
          {compactPanel ? (
            <button type="button" className="iso-panel-head" aria-expanded={!panelCollapsed} onClick={() => setPanelOpen((o) => !o)}>
              {(() => { const I = v.panel.icon ? getIcon(v.panel.icon, Braces) : Braces; return <I aria-hidden="true" />; })()}
              <span>{v.panel.title}</span>
              <ChevronDown className="iso-panel-chev" aria-hidden="true" />
            </button>
          ) : (
            <div className="iso-panel-head">
              {(() => { const I = v.panel.icon ? getIcon(v.panel.icon, Braces) : Braces; return <I aria-hidden="true" />; })()}
              <span>{v.panel.title}</span>
            </div>
          )}
          <div className="iso-panel-body" hidden={panelCollapsed}>
            {resolve(v.panel.lines).map((ln, i) => (
              <div key={i} className={`iso-panel-line${v.panel!.highlight?.includes(i + 1) ? ' is-hl' : ''}`}>{ln || ' '}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
