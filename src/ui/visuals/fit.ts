export type Bounds = { x: number; y: number; w: number; h: number };

export function unionBounds(list: Bounds[]): Bounds {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const b of list) {
    x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
    x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h);
  }
  if (!Number.isFinite(x0)) return { x: 0, y: 0, w: 1, h: 1 };
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/**
 * Enquadra a cena no palco ("câmera"): escala + translação. Abaixo de `minScale`
 * a cena fica maior que o palco e o palco rola por dentro (nunca a página).
 */
export function fitScene(b: Bounds, W: number, H: number, opt: { pad?: number; maxScale?: number; minScale?: number } = {}) {
  const pad = opt.pad ?? 24;
  const maxScale = opt.maxScale ?? 1.5;
  const minScale = opt.minScale ?? 0.55;
  let s = Math.min((W - 2 * pad) / b.w, (H - 2 * pad) / b.h, maxScale);
  if (!Number.isFinite(s) || s <= 0) s = 1;
  s = Math.max(s, minScale);
  const vw = Math.max(W, b.w * s + 2 * pad);
  const vh = Math.max(H, b.h * s + 2 * pad);
  const tx = (vw - b.w * s) / 2 - b.x * s;
  const ty = (vh - b.h * s) / 2 - b.y * s;
  return { s, tx, ty, vw, vh };
}
