/**
 * Manifesto leve do conteúdo: só o que mapa, busca, progresso, árvore lateral e
 * página de desafios precisam (ids, títulos, contagens). O conteúdo pesado
 * (passos, visuais, questões) fica no chunk de cada trilha, carregado sob demanda.
 *
 * `toMeta()` é a ÚNICA fonte do manifesto: `scripts/gen-manifest.ts` grava o
 * resultado em `manifest.generated.ts` e `npm run validate` falha se o arquivo
 * divergir do conteúdo.
 */
import type { Discipline, DisciplineColor, DisciplineLevel, Level, PhaseStatus, Question } from './types';

export type QuestionType = Question['type'];

export type LessonMeta = {
  id: string;
  title: string;
  minutes: number;
  level: Level;
  summary: string;
  /** Número de passos da lição. */
  stepCount: number;
};

export type ChallengeMeta = {
  title: string;
  /** Nota mínima já resolvida (padrão 70). */
  passPercent: number;
  questionCount: number;
  /** Tipos de questão presentes, sem repetição, na ordem de `QUESTION_TYPES`. */
  types: QuestionType[];
};

export type PhaseMeta = {
  id: string;
  title: string;
  summary: string;
  status: PhaseStatus;
  lessons: LessonMeta[];
  challenge?: ChallengeMeta;
};

export type DisciplineMeta = {
  id: string;
  title: string;
  tagline: string;
  color: DisciplineColor;
  icon: string;
  level: DisciplineLevel;
  phases: PhaseMeta[];
};

/** Nota mínima padrão de um desafio (%). */
export const DEFAULT_PASS_PERCENT = 70;

/** Ordem canônica dos tipos de questão (também a ordem de exibição). */
export const QUESTION_TYPES: QuestionType[] = ['mcq', 'multi', 'output', 'order', 'numeric', 'bugline', 'aberta', 'cenario'];

/** Rótulo curto de cada tipo de questão (página de desafios). */
export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  mcq: 'escolha única',
  multi: 'várias corretas',
  output: 'saída do código',
  order: 'ordenar',
  numeric: 'numérica',
  bugline: 'achar o bug',
  aberta: 'aberta',
  cenario: 'cenário',
};

export function toMeta(d: Discipline): DisciplineMeta {
  return {
    id: d.id,
    title: d.title,
    tagline: d.tagline,
    color: d.color,
    icon: d.icon,
    level: d.level ?? 'base',
    phases: d.phases.map((p) => {
      const meta: PhaseMeta = {
        id: p.id,
        title: p.title,
        summary: p.summary,
        status: p.status ?? 'pronto',
        lessons: p.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          minutes: l.minutes,
          level: l.level,
          summary: l.summary,
          stepCount: l.steps.length,
        })),
      };
      if (p.challenge) {
        const present = new Set(p.challenge.questions.map((q) => q.type));
        meta.challenge = {
          title: p.challenge.title,
          passPercent: p.challenge.passPercent ?? DEFAULT_PASS_PERCENT,
          questionCount: p.challenge.questions.length,
          types: QUESTION_TYPES.filter((t) => present.has(t)),
        };
      }
      return meta;
    }),
  };
}

/** Compara dois manifestos por estrutura; devolve a primeira divergência (ou `undefined`). */
export function diffMeta(a: unknown, b: unknown, path = 'manifesto'): string | undefined {
  if (Object.is(a, b)) return undefined;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') {
    return `${path}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`;
  }
  if (Array.isArray(a) !== Array.isArray(b)) return `${path}: tipos diferentes`;
  const ka = Object.keys(a as object).filter((k) => (a as Record<string, unknown>)[k] !== undefined);
  const kb = Object.keys(b as object).filter((k) => (b as Record<string, unknown>)[k] !== undefined);
  const keys = new Set([...ka, ...kb]);
  for (const k of keys) {
    const d = diffMeta((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], Array.isArray(a) ? `${path}[${k}]` : `${path}.${k}`);
    if (d) return d;
  }
  return undefined;
}
