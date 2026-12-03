/**
 * Progresso do aluno em localStorage (chave versionada). Leitura tolerante:
 * JSON corrompido ou com formato errado vira estado vazio, campo a campo.
 */
import { useSyncExternalStore } from 'react';
import type { CodeLang } from '../content/types';
import { DEFAULT_LANG, isCodeLang } from './langs';
import type { OpenAnswer, ScenarioAnswer } from './text';

export const STORAGE_KEY = 'study-board:v1';

export type Theme = 'light' | 'dark';

export type LessonProgress = { done: boolean; lastStep: number };
/** `last` = nota da última tentativa (campo novo; progresso antigo usa `best`). */
export type ChallengeProgress = { best: number; passed: boolean; attempts: number; last: number };

/**
 * "Missão com IA": `seed` da tentativa atual (vazia = ainda não começou), nº de tentativas
 * ENTREGUES, melhor/última nota e se já foi aprovada alguma vez. O rascunho (texto, código,
 * respostas) fica em outra chave (`MISSION_DRAFT_PREFIX + id`) para não regravar o progresso a cada tecla.
 * O Projeto final usa o mesmo registro (sem campo novo no JSON): `projeto` guarda a semente e
 * `projeto-e1`…`projeto-e7` cada etapa (ver `lib/project.ts`).
 */
export type MissionProgress = { seed: string; attempts: number; best: number; last: number; passed: boolean };

/** Prefixo das chaves de rascunho das missões no localStorage. */
export const MISSION_DRAFT_PREFIX = `${STORAGE_KEY}:missao:`;

/** Resposta salva de uma questão `aberta`/`cenario` (texto, critérios marcados, decisões). */
export type SavedAnswer = { value: OpenAnswer | ScenarioAnswer; correct: boolean; at: number };

export type Progress = {
  lessons: Record<string, LessonProgress>;
  challenges: Record<string, ChallengeProgress>;
  /**
   * Respostas de `aberta`/`cenario`, por chave de `answerKey()`
   * (`desafio:<faseId>:<índice>` ou `licao:<liçãoId>:<passo>`). Campo novo e opcional
   * no JSON: progresso antigo sem ele continua válido.
   */
  answers: Record<string, SavedAnswer>;
  /** Missões com IA por id (campo novo e opcional no JSON). */
  missions: Record<string, MissionProgress>;
  freeMode: boolean;
  /** `undefined` = segue `prefers-color-scheme` (ninguém escolheu ainda). */
  theme?: Theme;
  /**
   * Linguagem de estudo (campo novo e opcional no JSON). `undefined` = ainda não escolheu:
   * o app usa JavaScript e pede a escolha antes da primeira lição (progresso antigo migra assim).
   */
  lang?: CodeLang;
  /** A pessoa pulou a escolha (fica em JavaScript, com um lembrete discreto no seletor). */
  langSkipped?: boolean;
  last?: { lessonId: string; step: number };
};

const empty = (): Progress => ({ lessons: {}, challenges: {}, answers: {}, missions: {}, freeMode: false });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const intArr = (v: unknown): number[] | null =>
  Array.isArray(v) && v.every((x) => Number.isInteger(x) && x >= 0 && x < 1000) ? (v as number[]).slice(0, 100) : null;
const MAX_TEXT = 20000;

function sanitizeAnswer(v: unknown): SavedAnswer | null {
  if (!isObj(v) || !isObj(v.value)) return null;
  const a = v.value;
  const meta = { correct: v.correct === true, at: num(v.at) };
  if (a.type === 'aberta' && typeof a.text === 'string') {
    const met = intArr(a.met);
    if (!met) return null;
    return { value: { type: 'aberta', text: a.text.slice(0, MAX_TEXT), met }, ...meta };
  }
  if (a.type === 'cenario' && Array.isArray(a.path) && a.path.every((x) => typeof x === 'string')) {
    const picks = intArr(a.picks);
    if (!picks) return null;
    return { value: { type: 'cenario', path: (a.path as string[]).slice(0, 101), picks, points: num(a.points) }, ...meta };
  }
  return null;
}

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
        const best = Math.min(100, Math.max(0, num(v.best)));
        p.challenges[id] = {
          best,
          passed: v.passed === true,
          attempts: Math.max(0, Math.floor(num(v.attempts))),
          last: Math.min(100, Math.max(0, num(v.last, best))),
        };
      }
    }
  }
  if (isObj(raw.answers)) {
    for (const [k, v] of Object.entries(raw.answers)) {
      const a = sanitizeAnswer(v);
      if (a) p.answers[k] = a;
    }
  }
  if (isObj(raw.missions)) {
    for (const [id, v] of Object.entries(raw.missions)) {
      if (!isObj(v)) continue;
      const best = Math.min(100, Math.max(0, num(v.best)));
      p.missions[id] = {
        seed: typeof v.seed === 'string' && /^[A-Z0-9]{1,16}$/.test(v.seed) ? v.seed : '',
        attempts: Math.max(0, Math.floor(num(v.attempts))),
        best,
        last: Math.min(100, Math.max(0, num(v.last, best))),
        passed: v.passed === true,
      };
    }
  }
  p.freeMode = raw.freeMode === true;
  if (raw.theme === 'light' || raw.theme === 'dark') p.theme = raw.theme;
  if (isCodeLang(raw.lang)) p.lang = raw.lang;
  if (raw.langSkipped === true && !p.lang) p.langSkipped = true;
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
  const cur = state.challenges[phaseId] ?? { best: 0, passed: false, attempts: 0, last: 0 };
  const percent = Math.round(ratio * 100);
  const passed = ratio * 100 >= passPercent;
  commit({
    ...state,
    challenges: {
      ...state.challenges,
      [phaseId]: { best: Math.max(cur.best, percent), passed: cur.passed || passed, attempts: cur.attempts + 1, last: percent },
    },
  });
}

/** Chave de uma resposta salva: questão `index` do desafio da fase, ou `check` do passo da lição. */
export function answerKey(scope: 'desafio' | 'licao', id: string, index: number): string {
  return `${scope}:${id}:${index}`;
}

/** Salva (substitui) a resposta de uma `aberta`/`cenario`. */
export function saveAnswer(key: string, value: OpenAnswer | ScenarioAnswer, correct: boolean) {
  commit({ ...state, answers: { ...state.answers, [key]: { value, correct, at: Date.now() } } });
}

const NO_MISSION: MissionProgress = { seed: '', attempts: 0, best: 0, last: 0, passed: false };

/** Começa (ou recomeça) uma missão com a semente dada. */
export function startMission(id: string, seed: string) {
  const cur = state.missions[id] ?? NO_MISSION;
  commit({ ...state, missions: { ...state.missions, [id]: { ...cur, seed } } });
}

/** Registra uma tentativa ENTREGUE de missão (nota 0..100). */
export function recordMission(id: string, score: number, passed: boolean) {
  const cur = state.missions[id] ?? NO_MISSION;
  const s = Math.min(100, Math.max(0, Math.round(score)));
  commit({
    ...state,
    missions: { ...state.missions, [id]: { ...cur, attempts: cur.attempts + 1, best: Math.max(cur.best, s), last: s, passed: cur.passed || passed } },
  });
}

/** Esquece o registro (e o rascunho) destas missões/etapas; `seed` recomeça a primeira com essa semente. */
export function forgetMissions(ids: string[], restart?: { id: string; seed: string }) {
  const missions = { ...state.missions };
  for (const id of ids) {
    delete missions[id];
    clearMissionDrafts(id);
  }
  if (restart) missions[restart.id] = { ...NO_MISSION, seed: restart.seed };
  commit({ ...state, missions });
}

/** Apaga os rascunhos de todas as missões (ou de uma). */
export function clearMissionDrafts(id?: string) {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(MISSION_DRAFT_PREFIX) && (!id || k === MISSION_DRAFT_PREFIX + id)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* armazenamento indisponível */
  }
}

export function setFreeMode(on: boolean) {
  commit({ ...state, freeMode: on });
}

export function setTheme(theme: Theme) {
  commit({ ...state, theme });
}

/** Escolhe a linguagem de estudo (re-renderiza tudo na hora, sem reload). */
export function setLang(lang: CodeLang) {
  if (state.lang === lang && !state.langSkipped) return;
  const next: Progress = { ...state, lang };
  delete next.langSkipped;
  commit(next);
}

/** Pula a escolha da linguagem: segue em JavaScript, com um lembrete discreto no seletor. */
export function skipLang() {
  commit({ ...state, langSkipped: true });
}

/** Linguagem efetiva (a escolhida, ou JavaScript). */
export function langOf(p: Progress): CodeLang {
  return p.lang ?? DEFAULT_LANG;
}

/** Linguagem efetiva, reativa (só re-renderiza quando ela muda). */
export function useLang(): CodeLang {
  return useSyncExternalStore(subscribe, () => state.lang ?? DEFAULT_LANG, () => DEFAULT_LANG);
}

/** Precisa mostrar a escolha da linguagem (nunca escolheu nem pulou)? */
export function needsLangChoice(p: Progress): boolean {
  return !p.lang && !p.langSkipped;
}

/** Apaga lições, desafios e "último lugar". Mantém o tema e a linguagem escolhidos. */
export function resetProgress() {
  clearMissionDrafts();
  const next: Progress = { ...empty(), theme: state.theme };
  if (state.lang) next.lang = state.lang;
  if (state.langSkipped) next.langSkipped = true;
  commit(next);
}
