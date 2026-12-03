/**
 * Motor PURO da "Missão com IA" (sem DOM): semente → parâmetros, modelos `{chave}`,
 * checagens do prompt, contexto copiável, harness de testes (o MESMO código roda no
 * Web Worker do navegador e no `vm` do validador) e notas das etapas.
 */
import type {
  AiMission, MissionCodeResult, MissionParams, MissionRng, MissionStageId, MissionTemplate, MissionTwist, PromptCheck,
} from '../content/types';
import type { CodeLang } from '../content/types';
import { DEFAULT_MISSION_WEIGHTS } from '../content/meta';
import { DEFAULT_LANG, LANG_INFO, resolve } from './langs';

/* ------------------------------------------------------------------ */
/* Semente e RNG                                                       */
/* ------------------------------------------------------------------ */

function hash32(s: string): number {
  // xmur3
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

/** RNG determinístico (mulberry32) a partir de um texto. */
export function makeRng(seedText: string): MissionRng {
  let a = hash32(seedText) || 0x9e3779b9;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  return {
    next,
    int,
    pick: <T,>(list: readonly T[]) => list[int(0, list.length - 1)],
    shuffle: <T,>(list: readonly T[]) => {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i--) {
        const j = int(0, i);
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

const SEED_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Semente nova (8 caracteres legíveis, sem 0/O/1/I). */
export function newSeed(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
  return [...bytes].map((b) => SEED_ALPHABET[b % SEED_ALPHABET.length]).join('');
}

/** Semente formatada para exibição: `K3F9-A2BC`. */
export function seedLabel(seed: string): string {
  return seed.length === 8 ? `${seed.slice(0, 4)}-${seed.slice(4)}` : seed;
}

/** RNG de um "propósito" da missão (parâmetros, testes, curva…): fluxos independentes. */
export function missionRng(m: { id: string }, seed: string, purpose: string): MissionRng {
  return makeRng(`${m.id}|${seed}|${purpose}`);
}

/**
 * O que o motor precisa para sortear parâmetros: um id e o gerador. Missões usam só o RNG;
 * o Projeto final também recebe a semente (para derivar números comuns a todas as etapas).
 */
export type ParamSource = { id: string; params: { generate: (rng: MissionRng, seed: string) => MissionParams } };

export function paramsFor(m: ParamSource, seed: string): MissionParams {
  return m.params.generate(missionRng(m, seed, 'params'), seed);
}

export function pickTwist(m: AiMission, seed: string): MissionTwist {
  const rng = missionRng(m, seed, 'curva');
  return m.twists[rng.int(0, m.twists.length - 1)];
}

/* ------------------------------------------------------------------ */
/* Modelos {chave}                                                     */
/* ------------------------------------------------------------------ */

const PLACEHOLDER = /\{([a-zA-Z][a-zA-Z0-9_]*)(\|n)?\}/g;

/** Chaves usadas num modelo. */
export function templateKeys(tpl: MissionTemplate): string[] {
  return [...tpl.matchAll(PLACEHOLDER)].map((m) => m[1]);
}

export function formatNumber(v: number): string {
  return v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

/** Preenche `{chave}` (cru) e `{chave|n}` (número pt-BR). Chave desconhecida fica como está. */
export function fill(tpl: MissionTemplate, p: MissionParams): string {
  return tpl.replace(PLACEHOLDER, (all, key: string, n?: string) => {
    if (!(key in p)) return all;
    const v = p[key];
    return n && typeof v === 'number' ? formatNumber(v) : String(v);
  });
}

/** Valor exibido de um parâmetro mostrado. */
export function shownValue(m: AiMission, key: string, p: MissionParams): string {
  const label = m.params.shown.find((s) => s.key === key);
  return fill(label?.format ?? `{${key}|n}`, p);
}

/* ------------------------------------------------------------------ */
/* Prompt: checagens automáticas leves                                  */
/* ------------------------------------------------------------------ */

/** Minúsculas, sem acento, sem separador de milhar, espaços colapsados, `25 %` → `25%`. */
export function normalizeForMatch(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/(\d)[.\s ](?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d)[.\s ](?=\d{3}(?!\d))/g, '$1')
    .replace(/\s+/g, ' ')
    .replace(/(\d) %/g, '$1%')
    .trim();
}

function words(s: string): string[] {
  return normalizeForMatch(s).replace(/[^a-z0-9%]+/g, ' ').trim().split(' ').filter(Boolean);
}

/** Fração (0..1) dos trechos de 4 palavras do enunciado que aparecem no prompt. */
export function briefOverlap(prompt: string, brief: string): number {
  const b = words(brief);
  const grams = new Set<string>();
  for (let i = 0; i + 4 <= b.length; i++) grams.add(b.slice(i, i + 4).join(' '));
  if (grams.size === 0) return 0;
  const pw = words(prompt);
  const have = new Set<string>();
  for (let i = 0; i + 4 <= pw.length; i++) have.add(pw.slice(i, i + 4).join(' '));
  let hit = 0;
  for (const g of grams) if (have.has(g)) hit++;
  return hit / grams.size;
}

/** Acima disto o prompt é considerado "cópia do enunciado". */
export const MAX_BRIEF_OVERLAP = 0.5;
export const DEFAULT_PROMPT_MIN = 200;

export type PromptCheckResult = { label: string; ok: boolean };

export function checkPrompt(m: AiMission, p: MissionParams, text: string): PromptCheckResult[] {
  return checkText(m.prompt, p, text, m.brief);
}

/**
 * Checagens automáticas de um texto escrito (prompt da missão, ADR/RFC do Projeto final):
 * tamanho mínimo, cada `check` (alguma alternativa citada) e, se houver `brief`, que o texto
 * não seja cópia do enunciado.
 */
export function checkText(spec: { minChars?: number; checks: PromptCheck[] }, p: MissionParams, text: string, brief: MissionTemplate[] = []): PromptCheckResult[] {
  const norm = normalizeForMatch(text);
  const min = spec.minChars ?? DEFAULT_PROMPT_MIN;
  const out: PromptCheckResult[] = [
    { label: `Tem pelo menos ${min} caracteres`, ok: text.trim().length >= min },
  ];
  for (const c of spec.checks) {
    out.push({
      label: fill(c.label, p),
      ok: c.anyOf.some((alt) => {
        const want = normalizeForMatch(fill(alt, p));
        return want.length > 0 && norm.includes(want);
      }),
    });
  }
  if (brief.length === 0) return out;
  const joined = brief.map((b) => fill(b, p)).join(' ');
  out.push({ label: 'Está com suas palavras (não é cópia do enunciado)', ok: briefOverlap(text, joined) < MAX_BRIEF_OVERLAP });
  return out;
}

/* ------------------------------------------------------------------ */
/* Contexto copiável (SEM testes e SEM gabaritos)                       */
/* ------------------------------------------------------------------ */

function plain(s: string): string {
  return s.replace(/\*\*/g, '').replace(/`/g, '');
}

/**
 * Texto de "Copiar contexto da missão": título, enunciado, parâmetros mostrados,
 * assinatura e entregável. Monta só a partir da lista explícita (`brief`,
 * `params.shown`, `deliverable`, `signature`): nada de testes, oráculos ou gabaritos.
 */
/** Como o código da missão é entregue: rodando no navegador (JS/Python) ou no computador do aluno. */
export type CodeMode = 'browser' | 'local';

/** O que dizer à IA sobre a linguagem (só biblioteca padrão, para o código rodar igual em qualquer máquina). */
export const LANG_CONTEXT: Record<CodeLang, string> = {
  javascript: 'JavaScript puro (sem TypeScript, sem bibliotecas)',
  python: 'Python 3.11+ (só a biblioteca padrão)',
  java: 'Java 17 (só a biblioteca padrão)',
  csharp: 'C# 12 / .NET 8+ (só a biblioteca padrão)',
};

/** Linguagens que rodam no navegador (Web Worker; Python via Pyodide). */
export function runsInBrowser(lang: CodeLang): boolean {
  return lang === 'javascript' || lang === 'python';
}

export function buildContext(m: AiMission, p: MissionParams, seed: string, lang: CodeLang = DEFAULT_LANG, mode: CodeMode = 'browser'): string {
  const lines: string[] = [];
  lines.push(`# ${plain(m.title)}`);
  lines.push('');
  for (const b of m.brief) {
    lines.push(plain(fill(b, p)));
    lines.push('');
  }
  lines.push('## Parâmetros');
  for (const s of m.params.shown) lines.push(`- ${s.label}: ${plain(shownValue(m, s.key, p))}`);
  lines.push('');
  if (m.result.kind === 'code') {
    const r = m.result;
    // A linguagem do contexto é a do código exibido (sem tradução da missão, vale o JavaScript).
    const shown = r.shownLang ?? lang;
    lines.push('## Formato');
    lines.push(`- Linguagem: ${LANG_CONTEXT[shown]}.`);
    lines.push(`- Função: ${plain(resolve(r.signature, shown))}`);
    if (mode === 'local' && r.local) {
      lines.push(`- O programa roda no meu computador (${LANG_INFO[shown].label}): ele lê os casos da entrada padrão e imprime uma linha por caso. O programa principal já está pronto; preciso só da função.`);
      lines.push('- Entrada (cada caso):');
      for (const s of r.local.input) lines.push(`  ${plain(fill(s, p))}`);
      lines.push('- Saída (uma linha por caso):');
      for (const s of r.local.output) lines.push(`  ${plain(fill(s, p))}`);
    }
    lines.push('');
  }
  lines.push(`## Entregável`);
  lines.push(plain(fill(m.deliverable, p)));
  lines.push('');
  lines.push(`(Semente ${seedLabel(seed)} · contexto gerado pelo Study Board. Quero entender e decidir junto; não me dê só a resposta pronta.)`);
  return lines.join('\n');
}

/* ------------------------------------------------------------------ */
/* Harness de testes                                                    */
/* ------------------------------------------------------------------ */

/**
 * Código-fonte (JS puro, autocontido) do harness. É avaliado DENTRO do Web Worker
 * (navegador) e dentro de um `vm` (validador), para os dois lados compararem saídas
 * com a MESMA canonização. Define `__canon(valor)` e `__run(codigo, nomeFn, casos, enviar)`.
 */
export const HARNESS_SOURCE = String.raw`
function __canon(v) {
  var seen = [];
  function c(x) {
    if (x === null) return 'null';
    var t = typeof x;
    if (t === 'number') {
      if (x !== x) return 'NaN';
      if (!isFinite(x)) return x > 0 ? 'Infinity' : '-Infinity';
      return Object.is(x, -0) ? '0' : String(x);
    }
    if (t === 'string') return JSON.stringify(x);
    if (t === 'boolean') return String(x);
    if (t === 'undefined') return 'undefined';
    if (t === 'bigint') return String(x) + 'n';
    if (t === 'function') return '[funcao]';
    if (t === 'symbol') return '[symbol]';
    if (seen.indexOf(x) >= 0) return '[circular]';
    seen.push(x);
    var r;
    if (Array.isArray(x)) r = '[' + x.map(c).join(',') + ']';
    else r = '{' + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ':' + c(x[k]); }).join(',') + '}';
    seen.pop();
    return r;
  }
  return c(v);
}
function __clean(code) {
  var s = String(code).replace(/\r\n/g, '\n');
  var fence = s.match(/\x60\x60\x60[a-zA-Z]*\n([\s\S]*?)\x60\x60\x60/);
  if (fence) s = fence[1];
  s = s.replace(/^\s*export\s+default\s+/gm, '').replace(/^\s*export\s+/gm, '');
  return s;
}
function __looksTs(code) {
  return /\)\s*:\s*[A-Za-z{[]|\b(let|const|var)\s+\w+\s*:\s*[A-Za-z]|\binterface\s+\w+|\btype\s+\w+\s*=|\w+\s*:\s*(number|string|boolean|any|unknown)\b/.test(code);
}
function __run(code, fnName, cases, send) {
  var src = __clean(code);
  var fn;
  try {
    fn = (new Function(src + '\n;return typeof ' + fnName + " === 'function' ? " + fnName + ' : undefined;'))();
  } catch (e) {
    var msg = (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e));
    if (e && e.name === 'SyntaxError' && __looksTs(src)) msg = 'Parece TypeScript (anotações de tipo). Cole JavaScript puro, sem tipos. (' + msg + ')';
    send({ type: 'compile', error: msg });
    return;
  }
  if (typeof fn !== 'function') {
    send({ type: 'compile', error: 'Não encontrei a função ' + fnName + '. Declare-a com esse nome exato (function ' + fnName + '(...) { ... }).' });
    return;
  }
  for (var i = 0; i < cases.length; i++) {
    var args = JSON.parse(JSON.stringify(cases[i]));
    try {
      var out = fn.apply(null, args);
      if (out && typeof out.then === 'function') {
        send({ type: 'case', i: i, ok: false, error: 'A função devolveu uma Promise: ela precisa ser síncrona (sem async/await).' });
        continue;
      }
      send({ type: 'case', i: i, ok: true, out: __canon(out) });
    } catch (e) {
      send({ type: 'case', i: i, ok: false, error: (e && e.name ? e.name + ': ' : '') + (e && e.message ? e.message : String(e)) });
    }
  }
  send({ type: 'done' });
}
`;

/** Mensagens do harness (worker → página, ou vm → validador). */
export type HarnessMessage =
  | { type: 'compile'; error: string }
  | { type: 'case'; i: number; ok: true; out: string }
  | { type: 'case'; i: number; ok: false; error: string }
  | { type: 'done' };

/** `__canon` do harness, no contexto atual (mesma canonização dos dois lados). */
export const canon: (v: unknown) => string = new Function(`${HARNESS_SOURCE}\nreturn __canon;`)() as (v: unknown) => string;

/** Casos de teste + saídas esperadas (canonizadas) de uma semente. Fica na página: o worker só recebe as entradas. */
export type HiddenSuite = { args: unknown[][]; tags: string[]; expected: string[] };

/** `cases`: os casos já gerados para esta semente e estes parâmetros (o validador reaproveita os que conferiu). */
export function hiddenSuite(
  m: ParamSource & { result: MissionCodeResult },
  seed: string,
  p = paramsFor(m, seed),
  cases = m.result.tests(p, missionRng(m, seed, 'testes')),
): HiddenSuite {
  const r = m.result;
  return {
    args: cases.map((c) => c.args),
    tags: cases.map((c) => c.tag),
    expected: cases.map((c) => canon(r.solve(p, JSON.parse(JSON.stringify(c.args)) as unknown[]))),
  };
}

export type RunGrade = {
  /** `compile` = não compilou / função ausente; `timeout` = estourou o tempo. */
  status: 'ok' | 'compile' | 'timeout';
  passed: number;
  total: number;
  /** Tipos de caso que falharam (sem repetição, na ordem dos testes). */
  failedTags: string[];
  /** Mensagem de compilação ou primeiro erro de execução (sem revelar entradas). */
  message?: string;
};

/** Junta as mensagens do harness numa nota. `timedOut` = a execução foi interrompida. */
export function gradeMessages(msgs: HarnessMessage[], suite: HiddenSuite, timedOut = false): RunGrade {
  const total = suite.expected.length;
  const compile = msgs.find((m) => m.type === 'compile');
  if (compile && compile.type === 'compile') return { status: 'compile', passed: 0, total, failedTags: [], message: compile.error };
  const got = new Map<number, HarnessMessage>();
  for (const m of msgs) if (m.type === 'case') got.set(m.i, m);
  let passed = 0;
  const failed: string[] = [];
  let message: string | undefined;
  for (let i = 0; i < total; i++) {
    const m = got.get(i);
    const ok = !!m && m.type === 'case' && m.ok && m.out === suite.expected[i];
    if (ok) passed++;
    else {
      if (!failed.includes(suite.tags[i])) failed.push(suite.tags[i]);
      if (!message && m && m.type === 'case' && !m.ok) message = m.error;
    }
  }
  if (timedOut) {
    const at = got.size;
    return {
      status: 'timeout',
      passed,
      total,
      failedTags: at < total && !failed.includes(suite.tags[at]) ? [suite.tags[at], ...failed] : failed,
      message: 'Tempo esgotado: a execução foi interrompida (provável laço infinito ou algo muito lento).',
    };
  }
  return { status: 'ok', passed, total, failedTags: failed, message };
}

/* ------------------------------------------------------------------ */
/* Notas                                                               */
/* ------------------------------------------------------------------ */

export const DEFAULT_MISSION_PASS = 70;
export const DEFAULT_DESIGN_RESULT_PASS = 70;
export const DEFAULT_WEIGHTS: Record<MissionStageId, number> = DEFAULT_MISSION_WEIGHTS;
export const STAGE_ORDER: MissionStageId[] = ['plan', 'result', 'review', 'curve', 'teach'];
export const STAGE_LABEL: Record<MissionStageId, string> = {
  plan: 'Planejamento',
  result: 'Resultado verificado',
  review: 'Revisão da IA',
  curve: 'Curva',
  teach: 'Teach-back',
};

export function weightsOf(m: AiMission): Record<MissionStageId, number> {
  return { ...DEFAULT_WEIGHTS, ...(m.weights ?? {}) };
}

export function missionPassOf(m: { passPercent?: number }): number {
  return m.passPercent ?? DEFAULT_MISSION_PASS;
}

/**
 * Nota da revisão: metade pela marcação (acertos − marcações erradas, sobre o nº de
 * erros plantados; nunca negativa), metade pelas correções certas.
 * Marcar todas as linhas NÃO passa: cada marcação errada desconta um acerto.
 */
export function reviewScore(errorLines: number[], marked: number[], fixesCorrect: number): { mark: number; fix: number; score: number; hits: number; falsePositives: number } {
  const want = new Set(errorLines);
  const uniq = [...new Set(marked)];
  const hits = uniq.filter((l) => want.has(l)).length;
  const falsePositives = uniq.length - hits;
  const n = want.size || 1;
  const mark = Math.max(0, hits - falsePositives) / n;
  const fix = Math.min(1, fixesCorrect / n);
  return { mark, fix, score: (mark + fix) / 2, hits, falsePositives };
}

/** Nota final ponderada (0..100). Etapas sem nota contam 0. */
export function weightedScore(m: AiMission, stage: Partial<Record<MissionStageId, number>>): number {
  const w = weightsOf(m);
  let sum = 0;
  let total = 0;
  for (const id of STAGE_ORDER) {
    total += w[id];
    sum += w[id] * Math.min(1, Math.max(0, stage[id] ?? 0));
  }
  return total ? Math.round((sum / total) * 100) : 0;
}

/** Sementes fixas (e com cara de sementes reais) para o validador percorrer. */
export function validatorSeeds(n: number): string[] {
  const rng = makeRng('study-board|validador');
  return Array.from({ length: n }, () => Array.from({ length: 8 }, () => rng.pick([...SEED_ALPHABET])).join(''));
}
