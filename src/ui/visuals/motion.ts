import { createContext, useContext, useEffect, useState, type RefObject } from 'react';

/** Estado de movimento do palco: uma chave única que CSS (classe no palco) e JS leem. */
export type Motion = {
  /** "Pausar": congela pacotes (SMIL) e animações CSS. */
  paused: boolean;
  /** `prefers-reduced-motion`: sem movimento, só o estado final. */
  reduced: boolean;
};

export const MotionContext = createContext<Motion | null>(null);
/** Fora de um palco (galeria, cenário), respeita `prefers-reduced-motion` sozinho. */
export function useMotion(): Motion {
  const ctx = useContext(MotionContext);
  const reduced = useReducedMotion();
  return ctx ?? { paused: false, reduced };
}

const QUERY = '(prefers-reduced-motion: reduce)';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(QUERY);
    if (!mq) return;
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/**
 * Contador que muda quando as webfonts terminam de carregar ou o tema troca
 * (as medidas de texto do palco dependem da fonte). Use como dependência de `useMemo`.
 */
export function useFontEpoch(): number {
  const [epoch, setEpoch] = useState(0);
  useEffect(() => {
    const bump = () => setEpoch((e) => e + 1);
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    let alive = true;
    if (fonts && fonts.status !== 'loaded') fonts.ready.then(() => alive && bump()).catch(() => undefined);
    fonts?.addEventListener?.('loadingdone', bump);
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      alive = false;
      fonts?.removeEventListener?.('loadingdone', bump);
      mo.disconnect();
    };
  }, []);
  return epoch;
}

/** Pausa/retoma as animações SMIL (`animateMotion`) de um `<svg>`. */
export function useSmilPause(ref: RefObject<SVGSVGElement>, deps: unknown[] = []) {
  const { paused } = useMotion();
  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof svg.pauseAnimations !== 'function') return;
    if (paused) svg.pauseAnimations();
    else svg.unpauseAnimations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, ...deps]);
}
