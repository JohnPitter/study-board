/**
 * Carregamento sob demanda: o conteúdo pesado de cada trilha (um chunk por trilha)
 * e o "player" (telas de lição e desafio: palco, visuais, questões).
 *
 * - O cache é lido de forma SÍNCRONA no render: o que já foi carregado (ou
 *   prefetchado) aparece no primeiro quadro, sem piscar o estado de carregamento.
 * - Falha de rede descarta a promise rejeitada: "Tentar de novo" chama o `import()`
 *   outra vez.
 * - Em dev, cada trilha carregada é conferida contra o manifesto e o validador.
 */
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { contentLoaders } from './chunks';
import { getDisciplineMeta } from './index';
import { diffMeta, toMeta } from './meta';
import { localize } from '../lib/langs';
import { useLang } from '../lib/progress';
import type { Discipline, Lesson, Phase } from './types';

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'ready'; value: T }
  | { status: 'error'; error: unknown; attempts: number };

/** Estado exibido pelas telas (o "player" e a trilha juntos). */
export type ContentState = { status: 'loading' } | { status: 'error'; attempts: number };

const LOADING = { status: 'loading' } as const;
const states = new Map<string, LoadState<unknown>>();
const inflight = new Map<string, Promise<unknown>>();
const failures = new Map<string, number>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function load<T>(key: string, loader: () => Promise<T>, onReady?: (v: T) => void): Promise<T> {
  const st = states.get(key) as LoadState<T> | undefined;
  if (st?.status === 'ready') return Promise.resolve(st.value);
  const running = inflight.get(key) as Promise<T> | undefined;
  if (running) return running;
  if (st?.status === 'error') {
    states.set(key, LOADING);
    emit();
  }
  const p = loader().then(
    (value) => {
      inflight.delete(key);
      failures.delete(key);
      states.set(key, { status: 'ready', value });
      emit();
      onReady?.(value);
      return value;
    },
    (error: unknown) => {
      inflight.delete(key);
      const attempts = (failures.get(key) ?? 0) + 1;
      failures.set(key, attempts);
      states.set(key, { status: 'error', error, attempts });
      emit();
      throw error;
    },
  );
  inflight.set(key, p);
  return p;
}

function idle(run: () => void) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 2000 });
  else setTimeout(run, 200);
}

/* ---- Trilhas ---- */

const trackLoaders: Record<string, () => Promise<Discipline>> = { ...contentLoaders };
if (import.meta.env?.DEV) trackLoaders.dev = () => import('../dev/fixture').then((m) => m.devDiscipline);

async function devCheck(id: string, d: Discipline) {
  const { validateContent } = await import('./validate');
  const diff = diffMeta(toMeta(d), getDisciplineMeta(id));
  if (diff) console.error(`[study-board] manifesto divergente em "${id}" (rode npm run manifest): ${diff}`);
  if (id === 'dev') return;
  const errors = validateContent([d]).filter((i) => i.level === 'error');
  if (errors.length) console.error(`[study-board] ${errors.length} erro(s) de conteúdo:\n` + errors.map((e) => `- ${e.where}: ${e.message}`).join('\n'));
}

/** Carrega (ou devolve do cache) o conteúdo completo da trilha. */
export function loadDiscipline(id: string): Promise<Discipline> {
  const loader = trackLoaders[id];
  if (!loader) return Promise.reject(new Error(`Trilha desconhecida: ${id}`));
  return load(`trilha:${id}`, loader, import.meta.env?.DEV ? (d) => void devCheck(id, d) : undefined);
}

/* ---- Player (telas de lição/desafio) ---- */

type PlayerModule = typeof import('../pages/player');
const loadPlayerModule = () => load<PlayerModule>('player', () => import('../pages/player'));

/** Começa a baixar, em segundo plano, a trilha (e o player). Erros são ignorados aqui. */
export function prefetchDiscipline(id: string | undefined) {
  idle(() => {
    void loadPlayerModule().catch(() => {});
    if (id && trackLoaders[id]) void loadDiscipline(id).catch(() => {});
  });
}

function useLoadState<T>(key: string | undefined): LoadState<T> {
  return useSyncExternalStore(
    subscribe,
    () => (key ? ((states.get(key) as LoadState<T> | undefined) ?? LOADING) : LOADING),
    () => LOADING,
  );
}

export type Loaded = { status: 'ready'; discipline: Discipline; player: PlayerModule } | ContentState;

/**
 * Trilha `id` (já na linguagem de estudo: ver `localize`) + player, prontos para renderizar. Dispara o carregamento do que
 * faltar; `retry` tenta de novo o que falhou.
 */
export function useTrackPlayer(id: string | undefined): { state: Loaded; retry: () => void } {
  const track = useLoadState<Discipline>(id ? `trilha:${id}` : undefined);
  const lang = useLang();
  const player = useLoadState<PlayerModule>(id ? 'player' : undefined);
  const start = useCallback(() => {
    if (!id) return;
    void loadPlayerModule().catch(() => {});
    void loadDiscipline(id).catch(() => {});
  }, [id]);
  useEffect(() => {
    if (id && (!states.has(`trilha:${id}`) || !states.has('player'))) start();
  }, [id, start]);

  let state: Loaded;
  if (track.status === 'ready' && player.status === 'ready') state = { status: 'ready', discipline: localize(track.value, lang), player: player.value };
  else if (track.status === 'error' || player.status === 'error') {
    const attempts = Math.max(track.status === 'error' ? track.attempts : 0, player.status === 'error' ? player.attempts : 0);
    state = { status: 'error', attempts };
  } else state = LOADING;
  return { state, retry: start };
}

export function findPhase(d: Discipline, phaseId: string): Phase | undefined {
  return d.phases.find((p) => p.id === phaseId);
}

export function findLesson(d: Discipline, phaseId: string, lessonId: string): Lesson | undefined {
  return findPhase(d, phaseId)?.lessons.find((l) => l.id === lessonId);
}
