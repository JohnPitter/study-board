import type { CodeLang, Question } from '../content/types';
import { DEFAULT_LANG, resolve } from './langs';
import { cleanMet, minCharsOf, passCriteriaOf, walkScenario } from './exercises';

/** trim + espaços colapsados + minúsculas. */
export function normalizeAnswer(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

/** Para busca: também remove acentos. */
export function foldText(s: string): string {
  return normalizeAnswer(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** Aceita "1,5", "1.5", "1.000,50", "1.200" (milhar) e "R$ 10". Devolve NaN se não der. */
export function parseNumber(s: string): number {
  let t = s.trim().replace(/[^\d,.\-]/g, '');
  if (!t) return Number.NaN;
  if (t.includes(',') && t.includes('.')) {
    // O último separador é o decimal.
    if (t.lastIndexOf(',') > t.lastIndexOf('.')) t = t.replace(/\./g, '').replace(',', '.');
    else t = t.replace(/,/g, '');
  } else if (t.includes(',')) {
    t = t.replace(',', '.');
  } else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)) {
    // Só pontos em grupos de 3 dígitos ("1.200", "2.500.000"): separador de milhar no pt-BR.
    t = t.replace(/\./g, '');
  }
  return Number(t);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Permutação determinística dos índices 0..n-1 a partir de uma semente.
 * Pode devolver a identidade (cada posição é igualmente provável): é a que embaralha
 * opções de múltipla escolha, em que "nunca na ordem original" viciaria a posição certa.
 */
export function seededPermutation(n: number, seed: string): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  let h = hash(`perm|${seed}`) || 1;
  const rand = () => {
    h ^= h << 13; h >>>= 0;
    h ^= h >>> 17;
    h ^= h << 5; h >>>= 0;
    return h / 4294967296;
  };
  for (let k = 0; k < 4; k++) rand(); // aquece: sementes parecidas não começam parecidas
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

/**
 * Permutação determinística dos índices 0..n-1 a partir de uma semente.
 * Nunca devolve a identidade (para n ≥ 2).
 */
export function shuffledIndices(n: number, seed: string): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  let h = hash(seed) || 1;
  const rand = () => {
    h ^= h << 13; h >>>= 0;
    h ^= h >>> 17;
    h ^= h << 5; h >>>= 0;
    return h / 4294967296;
  };
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  if (n >= 2 && idx.every((v, i) => v === i)) idx.push(idx.shift()!);
  return idx;
}

export type AnswerValue =
  | { type: 'mcq'; choice: number }
  | { type: 'multi'; choices: number[] }
  | { type: 'output'; text: string }
  | { type: 'order'; order: number[] }
  | { type: 'numeric'; text: string }
  | { type: 'bugline'; line: number }
  /** `met` = índices dos critérios da rubrica que o aluno marcou como atendidos. */
  | { type: 'aberta'; text: string; met: number[] }
  /**
   * `path` = ids dos nós visitados (start → desfecho); `picks` = índice da opção
   * escolhida em cada nó de decisão (desambigua opções que levam ao mesmo nó);
   * `points` = soma dos pontos.
   */
  | { type: 'cenario'; path: string[]; picks: number[]; points: number };

export type OpenAnswer = Extract<AnswerValue, { type: 'aberta' }>;
export type ScenarioAnswer = Extract<AnswerValue, { type: 'cenario' }>;

const PLAIN_NUM = /^-?\d+(?:[.,]\d+)?$/;

/** Remove UM par de aspas (simples, duplas ou crases) que envolve a resposta inteira. */
function stripQuotes(s: string): string {
  if (s.length >= 2 && "'\"`".includes(s[0]) && s[s.length - 1] === s[0]) return s.slice(1, -1).trim();
  return s;
}

/**
 * A resposta está certa? `lang` = linguagem do aluno (`answer`/`accept` de `output` e a linha de
 * `bugline` podem variar por linguagem; conteúdo já resolvido por `localize` ignora o parâmetro).
 */
export function isCorrect(q: Question, a: AnswerValue, lang: CodeLang = DEFAULT_LANG): boolean {
  switch (q.type) {
    case 'mcq':
      return a.type === 'mcq' && a.choice === q.answer;
    case 'multi': {
      if (a.type !== 'multi') return false;
      const want = new Set(q.answers);
      return a.choices.length === want.size && a.choices.every((c) => want.has(c));
    }
    case 'output': {
      if (a.type !== 'output') return false;
      const raw = normalizeAnswer(a.text);
      const gots = [raw, stripQuotes(raw)];
      return [resolve(q.answer, lang), ...(q.accept === undefined ? [] : resolve(q.accept, lang))].some((x) => {
        const want = normalizeAnswer(x);
        // Vírgula ≡ ponto decimal apenas se AMBOS forem número puro.
        return gots.some(
          (got) => want === got || (PLAIN_NUM.test(want) && PLAIN_NUM.test(got) && want.replace(',', '.') === got.replace(',', '.')),
        );
      });
    }
    case 'order':
      return a.type === 'order' && a.order.every((v, i) => v === i);
    case 'numeric': {
      if (a.type !== 'numeric') return false;
      const tol = Math.max(Math.abs(q.answer) * ((q.tolerancePercent ?? 0) / 100), 1e-9);
      const cands = [parseNumber(a.text)];
      // Ambíguo ("2.475"): aceita também a leitura decimal.
      const raw = a.text.trim().replace(/[^\d,.\-]/g, '');
      if (/^-?\d{1,3}(\.\d{3})+$/.test(raw) && raw.split('.').length === 2) cands.push(Number(raw));
      return cands.some((v) => Number.isFinite(v) && Math.abs(v - q.answer) <= tol);
    }
    case 'bugline':
      return a.type === 'bugline' && a.line === resolve(q.answer, lang);
    case 'aberta':
      return (
        a.type === 'aberta' &&
        a.text.trim().length >= minCharsOf(q) &&
        cleanMet(q, a.met).length >= passCriteriaOf(q)
      );
    case 'cenario': {
      if (a.type !== 'cenario') return false;
      // Recalcula a partir das escolhas: não confia em `points` salvo.
      const w = walkScenario(q, a.picks);
      return !!w && w.ended && w.points >= q.passPoints;
    }
  }
}
