/** Roteador mínimo por hash (`#/...`). */
import { useSyncExternalStore } from 'react';

export type Route =
  | { name: 'map' }
  | { name: 'discipline'; id: string }
  | { name: 'lesson'; id: string; step: number }
  | { name: 'challenge'; id: string }
  /** Missão com IA da trilha `id`. */
  | { name: 'mission'; id: string }
  | { name: 'progress' }
  | { name: 'challenges' }
  /** Projeto final: visão geral (`stage` ausente) ou a etapa `stage` (1..7). */
  | { name: 'project'; stage?: number }
  | { name: 'gallery' }
  | { name: 'not-found'; path: string };

function readHash(): string {
  return typeof window === 'undefined' ? '' : window.location.hash;
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/';
  const parts = path.split('/').filter(Boolean).map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
  if (parts.length === 0) return { name: 'map' };
  const [head, a, b] = parts;
  if (head === 'd' && a && parts.length === 2) return { name: 'discipline', id: a };
  if (head === 'l' && a && parts.length <= 3) {
    const n = Number.parseInt(b ?? '1', 10);
    return { name: 'lesson', id: a, step: Number.isFinite(n) && n > 0 ? n : 1 };
  }
  if (head === 'c' && a && parts.length === 2) return { name: 'challenge', id: a };
  if (head === 'm' && a && parts.length === 2) return { name: 'mission', id: a };
  if (head === 'progresso' && parts.length === 1) return { name: 'progress' };
  if (head === 'desafios' && parts.length === 1) return { name: 'challenges' };
  if (head === 'projeto' && parts.length === 1) return { name: 'project' };
  if (head === 'projeto' && a && parts.length === 2 && /^[1-9]$/.test(a)) return { name: 'project', stage: Number(a) };
  if (head === 'dev' && a === 'galeria') return { name: 'gallery' };
  return { name: 'not-found', path };
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, readHash, () => '');
  return parseRoute(hash);
}

export function navigate(to: string, replace = false) {
  const target = to.startsWith('#') ? to : `#${to}`;
  if (replace) {
    history.replaceState(null, '', target);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = target;
  }
}

export const href = {
  map: () => '#/',
  discipline: (id: string) => `#/d/${id}`,
  lesson: (id: string, step = 1) => `#/l/${id}/${step}`,
  challenge: (phaseId: string) => `#/c/${phaseId}`,
  mission: (disciplineId: string) => `#/m/${disciplineId}`,
  progress: () => '#/progresso',
  challenges: () => '#/desafios',
  project: (stage?: number) => (stage ? `#/projeto/${stage}` : '#/projeto'),
};
