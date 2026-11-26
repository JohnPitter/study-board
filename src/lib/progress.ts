/**
 * Progresso do aluno em localStorage (chave versionada). Leitura tolerante:
 * JSON corrompido ou com formato errado vira estado vazio, campo a campo.
 */
import { useSyncExternalStore } from 'react';

export const STORAGE_KEY = 'study-board:v1';

export type Theme = 'light' | 'dark';

export type LessonProgress = { done: boolean; lastStep: number };
export type ChallengeProgress = { best: number; passed: boolean; attempts: number };

export type Progress = {
  lessons: Record<string, LessonProgress>;
  challenges: Record<string, ChallengeProgress>;
  freeMode: boolean;
  /** `undefined` = segue `prefers-color-scheme` (ninguém escolheu ainda). */
  theme?: Theme;
  last?: { lessonId: string; step: number };
};

const empty = (): Progress => ({ lessons: {}, challenges: {}, freeMode: false });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

/** Converte qualquer coisa num `Progress` válido. */
export function sanitize(raw: unknown): Progress {
  const p = empty();
  if (!isObj(raw)) return p;
  if (isObj(raw.lessons)) {
    for (const [id, v] of Object.entries(raw.lessons)) {
      if (isObj(v)) p.lessons[id] = { done: v.done === true, lastStep: Math.max(0, Math.floor(num(v.lastStep))) };
    }
  }
  if (isObj(raw.challenges)) {
    for (const [id, v] of Object.entries(raw.challenges)) {
      if (isObj(v)) {
        p.challenges[id] = {
          best: Math.min(100, Math.max(0, num(v.best))),
          passed: v.passed === true,
          attempts: Math.max(0, Math.floor(num(v.attempts))),
        };
      }
    }
  }
  p.freeMode = raw.freeMode === true;
  if (raw.theme === 'light' || raw.theme === 'dark') p.theme = raw.theme;
  if (isObj(raw.last) && typeof raw.last.lessonId === 'string') {
    p.last = { lessonId: raw.last.lessonId, step: Math.max(0, Math.floor(num(raw.last.step))) };
  }
  return p;
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : empty();
  } catch {
    return empty();
  }
}

let state: Progress = load();
const listeners = new Set<() => void>();

function commit(next: Progress) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* armazenamento indisponível: segue só em memória */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

// Sincroniza entre abas.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = load();
      listeners.forEach((l) => l());
    }
  });
}

export function getProgress(): Progress {
  return state;
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress, getProgress);
}

/** Registra que o aluno está no passo `step` (0-based) da lição. */
export function visitStep(lessonId: string, step: number) {
  const cur = state.lessons[lessonId] ?? { done: false, lastStep: 0 };
  if (cur.lastStep === step && state.last?.lessonId === lessonId && state.last.step === step) return;
  commit({
    ...state,
    lessons: { ...state.lessons, [lessonId]: { ...cur, lastStep: step } },
    last: { lessonId, step },
  });
}

export function completeLesson(lessonId: string) {
  const cur = state.lessons[lessonId] ?? { done: false, lastStep: 0 };
  if (cur.done) return;
  commit({ ...state, lessons: { ...state.lessons, [lessonId]: { ...cur, done: true } } });
}

/** Registra uma tentativa de desafio. `ratio` = acertos / total (0..1). */
export function recordChallenge(phaseId: string, ratio: number, passPercent: number) {
  const cur = state.challenges[phaseId] ?? { best: 0, passed: false, attempts: 0 };
  const percent = Math.round(ratio * 100);
  const passed = ratio * 100 >= passPercent;
  commit({
    ...state,
    challenges: {
      ...state.challenges,
      [phaseId]: { best: Math.max(cur.best, percent), passed: cur.passed || passed, attempts: cur.attempts + 1 },
    },
  });
}

export function setFreeMode(on: boolean) {
  commit({ ...state, freeMode: on });
}

export function setTheme(theme: Theme) {
  commit({ ...state, theme });
}

/** Apaga lições, desafios e "último lugar". Mantém o tema escolhido. */
export function resetProgress() {
  commit({ ...empty(), theme: state.theme });
}
