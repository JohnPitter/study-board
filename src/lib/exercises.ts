/**
 * Regras puras das questões `aberta` e `cenario`, compartilhadas pelo validador,
 * por `isCorrect` e pela interface (para os números nunca divergirem).
 */
import type { OpenQuestion, ScenarioNode, ScenarioQuestion } from '../content/types';

/** Mínimo padrão de caracteres de uma `aberta`. */
export const DEFAULT_MIN_CHARS = 80;

export function minCharsOf(q: OpenQuestion): number {
  return q.minChars ?? DEFAULT_MIN_CHARS;
}

/** Nº de critérios para contar como acerto (padrão: 60% arredondado para cima). */
export function passCriteriaOf(q: OpenQuestion): number {
  return q.passCriteria ?? Math.ceil(q.rubric.length * 0.6);
}

/** Índices válidos e sem repetição dos critérios marcados. */
export function cleanMet(q: OpenQuestion, met: readonly number[]): number[] {
  return [...new Set(met)].filter((i) => Number.isInteger(i) && i >= 0 && i < q.rubric.length).sort((a, b) => a - b);
}

export type ScenarioWalk = {
  /** Ids dos nós visitados, de `start` até o nó atual. */
  path: string[];
  /** Pontos somados até aqui. */
  points: number;
  /** Nó atual (o último de `path`). */
  node: ScenarioNode;
  /** `true` se o nó atual é um desfecho. */
  ended: boolean;
};

/**
 * Percorre o cenário a partir de `start` aplicando as escolhas `picks` (índice
 * da opção em cada nó de decisão). Devolve `undefined` se algum índice ou nó for inválido.
 */
export function walkScenario(q: ScenarioQuestion, picks: readonly number[]): ScenarioWalk | undefined {
  let id = q.start;
  let node = q.nodes[id];
  if (!node) return undefined;
  const path = [id];
  let points = 0;
  for (const pick of picks) {
    const choice = node.choices?.[pick];
    if (!choice || node.ending) return undefined;
    id = choice.next;
    node = q.nodes[id];
    if (!node) return undefined;
    path.push(id);
    points += choice.points;
  }
  return { path, points, node, ended: !!node.ending };
}

export type ScenarioRange = { best: number; worst: number; maxDecisions: number; minDecisions: number };

/**
 * Melhor e pior pontuação alcançáveis (e nº de decisões) de `start` até um desfecho.
 * Pressupõe grafo sem ciclos e sem nó sem saída (o validador confere antes);
 * ciclos/nós ruins são ignorados aqui para nunca recursar para sempre.
 */
export function scenarioRange(q: ScenarioQuestion): ScenarioRange {
  const memo = new Map<string, ScenarioRange>();
  const visiting = new Set<string>();
  const NONE: ScenarioRange = { best: -Infinity, worst: Infinity, maxDecisions: 0, minDecisions: 0 };
  const go = (id: string): ScenarioRange => {
    const cached = memo.get(id);
    if (cached) return cached;
    const node = q.nodes[id];
    if (!node || visiting.has(id)) return NONE;
    if (node.ending) {
      const r = { best: 0, worst: 0, maxDecisions: 0, minDecisions: 0 };
      memo.set(id, r);
      return r;
    }
    visiting.add(id);
    let best = -Infinity, worst = Infinity, maxD = 0, minD = Infinity;
    for (const c of node.choices ?? []) {
      const sub = go(c.next);
      if (!Number.isFinite(sub.best)) continue;
      best = Math.max(best, c.points + sub.best);
      worst = Math.min(worst, c.points + sub.worst);
      maxD = Math.max(maxD, sub.maxDecisions + 1);
      minD = Math.min(minD, sub.minDecisions + 1);
    }
    visiting.delete(id);
    const r = Number.isFinite(best) ? { best, worst, maxDecisions: maxD, minDecisions: minD } : NONE;
    memo.set(id, r);
    return r;
  };
  return go(q.start);
}
