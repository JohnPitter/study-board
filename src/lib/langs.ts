/**
 * Código em 4 linguagens (JavaScript, Python, Java, C#) — motor PURO (sem React/DOM):
 * usado pelo app, pelo validador e pelo `npm run verify-langs`.
 *
 * Dois mecanismos no conteúdo:
 * 1. `PerLang<T>`: campo com o valor puro OU `{ javascript, python, java, csharp }`.
 * 2. Marcador inline em QUALQUER texto: `{{js=… | py=… | java=… | cs=…}}`.
 *
 * O app resolve tudo num único ponto (`localize`, chamado ao carregar a trilha): as telas
 * recebem o conteúdo já na linguagem escolhida. Faltou a linguagem? Vale o JavaScript
 * (rede de segurança transitória), e os blocos de código mostram o selo "exemplo em JavaScript".
 */
import type { CodeByLang, CodeLang, PerLang, SourceLang } from '../content/types';

export const LANGS: readonly CodeLang[] = ['javascript', 'python', 'java', 'csharp'];
export const DEFAULT_LANG: CodeLang = 'javascript';

export const LANG_INFO: Record<CodeLang, { label: string; short: string; ext: string; marker: string; blurb: string }> = {
  javascript: { label: 'JavaScript', short: 'JS', ext: 'js', marker: 'js', blurb: 'A linguagem da web: roda no navegador e no servidor (Node).' },
  python: { label: 'Python', short: 'PY', ext: 'py', marker: 'py', blurb: 'Leitura limpa, forte em dados, automação e IA.' },
  java: { label: 'Java', short: 'JV', ext: 'java', marker: 'java', blurb: 'Tipada e robusta: bancos, Android e sistemas grandes.' },
  csharp: { label: 'C#', short: 'C#', ext: 'cs', marker: 'cs', blurb: 'Tipada e moderna: .NET, jogos (Unity) e back-end.' },
};

export function isCodeLang(v: unknown): v is CodeLang {
  return typeof v === 'string' && (LANGS as readonly string[]).includes(v);
}

/** É um objeto por linguagem? (objeto simples, ≥ 1 chave, TODAS as chaves são linguagens). */
export function isPerLang<T>(v: PerLang<T> | undefined): v is Partial<Record<CodeLang, T>> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const keys = Object.keys(v);
  return keys.length > 0 && keys.every(isCodeLang);
}

/** Linguagem efetivamente usada de um objeto por linguagem: a pedida, senão JavaScript, senão a primeira. */
export function pickLang(rec: Partial<Record<CodeLang, unknown>>, lang: CodeLang): CodeLang {
  if (rec[lang] !== undefined) return lang;
  if (rec.javascript !== undefined) return 'javascript';
  return (Object.keys(rec) as CodeLang[])[0];
}

/** Valor de um `PerLang` na linguagem (com fallback para JavaScript). Valor puro passa direto. */
export function resolve<T>(v: PerLang<T>, lang: CodeLang = DEFAULT_LANG): T {
  if (!isPerLang(v)) return v as T;
  return v[pickLang(v, lang)] as T;
}

/** Linguagens presentes num `PerLang` (valor puro = todas). */
export function langsOf<T>(v: PerLang<T> | undefined): CodeLang[] {
  if (v === undefined) return [];
  return isPerLang(v) ? LANGS.filter((l) => v[l] !== undefined) : [...LANGS];
}

/* ------------------------------------------------------------------ */
/* Código legado (texto puro): qual é a linguagem?                      */
/* ------------------------------------------------------------------ */

const PSEUDO = /←|^\s*(?:leia|escreva|senão|enquanto|para cada|função|funcao|retorne|fim)\b/m;
const SQL = /^\s*(?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|BEGIN|WITH|DROP)\b/m;
const JS = /console\.log|\b(?:const|let|var)\s+[\w$[{]|=>|\bfunction\b|===|!==|\bawait\b|;\s*$/m;

/** Deduz a linguagem de um código legado (sem `lang`): pseudo, sql, js ou text. */
export function detectSourceLang(code: string): SourceLang {
  if (PSEUDO.test(code)) return 'pseudo';
  if (SQL.test(code)) return 'sql';
  if (JS.test(code)) return 'js';
  return 'text';
}

/** JavaScript/TypeScript legado = precisa de tradução. Pseudo, SQL e texto são neutros. */
export function isJsFamily(l: SourceLang | CodeLang): boolean {
  return l === 'js' || l === 'ts' || l === 'javascript';
}

/** Linguagem exibida num bloco de código: uma das 4 ou uma fonte legada neutra. */
export type ShownLang = CodeLang | SourceLang;

export type ShownCode = {
  code: string;
  lang: ShownLang;
  /** Mostrando JavaScript porque falta a linguagem escolhida (selo "exemplo em JavaScript"). */
  fallback: boolean;
};

type CodeItem = { code?: CodeByLang; lang?: SourceLang; shownLang?: CodeLang; langFallback?: boolean };

/**
 * O código de um item (visual `code` ou questão) na linguagem `lang`, com a linguagem
 * exibida e se é fallback. `defaultLang` = linguagem de um texto puro sem `lang`
 * (visuais: `'pseudo'`; questões: deduzida pelo conteúdo).
 */
export function codeFor(item: CodeItem, lang: CodeLang, defaultLang?: SourceLang): ShownCode | null {
  const c = item.code;
  if (c === undefined) return null;
  if (isPerLang(c)) {
    const used = pickLang(c, lang);
    return { code: c[used] ?? '', lang: used, fallback: used !== lang };
  }
  if (item.shownLang) return { code: c, lang: item.shownLang, fallback: !!item.langFallback };
  const src = item.lang ?? defaultLang ?? detectSourceLang(c);
  return { code: c, lang: src, fallback: isJsFamily(src) && lang !== 'javascript' };
}

/** Nome exibido no cabeçalho do bloco de código. */
export function shownLangLabel(l: ShownLang): string {
  if (isCodeLang(l)) return LANG_INFO[l].label;
  return ({ pseudo: 'pseudocódigo', js: 'JavaScript', ts: 'TypeScript', python: 'Python', sql: 'SQL', text: 'texto' } as const)[l];
}

/** Linguagem do colorizador (`src/ui/highlight.tsx`). */
export function highlightLang(l: ShownLang): 'pseudo' | 'js' | 'ts' | 'python' | 'sql' | 'text' | 'java' | 'csharp' {
  if (l === 'javascript') return 'js';
  return l;
}

/* ------------------------------------------------------------------ */
/* Marcador inline {{js=… | py=… | java=… | cs=…}}                      */
/* ------------------------------------------------------------------ */

const KEY = '(?:javascript|python|csharp|java|js|py|cs)';
/** Um marcador inteiro (o corpo começa com `chave=`). */
export const MARKER_RE = new RegExp(`\\{\\{(${KEY}=[\\s\\S]*?)\\}\\}`, 'g');
const SPLIT_RE = new RegExp(`\\s+\\|\\s+(?=${KEY}=)`);
const ALIAS: Record<string, CodeLang> = {
  js: 'javascript', javascript: 'javascript', py: 'python', python: 'python', java: 'java', cs: 'csharp', csharp: 'csharp',
};

/** Corpo de um marcador → valores por linguagem. `null` = malformado (chave repetida ou parte sem `=`). */
export function parseMarker(body: string): Partial<Record<CodeLang, string>> | null {
  const out: Partial<Record<CodeLang, string>> = {};
  for (const part of body.split(SPLIT_RE)) {
    const eq = part.indexOf('=');
    const lang = ALIAS[part.slice(0, eq).trim()];
    if (eq < 0 || !lang || out[lang] !== undefined) return null;
    out[lang] = part.slice(eq + 1).trim();
  }
  return out;
}

/** Troca cada marcador pela versão da linguagem (fallback: JavaScript). */
export function resolveMarkers(s: string, lang: CodeLang): string {
  if (!s.includes('{{')) return s;
  return s.replace(MARKER_RE, (all, body: string) => {
    const rec = parseMarker(body);
    if (!rec) return all;
    return rec[pickLang(rec, lang)] ?? '';
  });
}

/** Marcadores de um texto (para o validador). */
export function findMarkers(s: string): { raw: string; langs: CodeLang[] | null }[] {
  if (!s.includes('{{')) return [];
  return [...s.matchAll(MARKER_RE)].map((m) => {
    const rec = parseMarker(m[1]);
    return { raw: m[0], langs: rec ? (Object.keys(rec) as CodeLang[]) : null };
  });
}

/* ------------------------------------------------------------------ */
/* localize: resolve a árvore de conteúdo inteira numa linguagem        */
/* ------------------------------------------------------------------ */

/** Funções de DADOS (entradas/oráculos): não passam pela tradução (são quentes e grandes). */
const DATA_FNS = new Set(['generate', 'tests', 'validArgs', 'solve', 'aiAttempt', 'encodeCase', 'encodeResult']);
/** Campos cuja linguagem resolvida vira `shownLang`/`langFallback` no mesmo objeto. */
const ANNOTATE = ['code', 'functionName', 'lines'];

function walk(v: unknown, lang: CodeLang, key: string | undefined): unknown {
  if (typeof v === 'string') return resolveMarkers(v, lang);
  if (Array.isArray(v)) return v.map((x) => walk(x, lang, undefined));
  if (typeof v === 'function') {
    if (key && DATA_FNS.has(key)) return v;
    const f = v as (...a: unknown[]) => unknown;
    return (...a: unknown[]) => walk(f(...a), lang, undefined);
  }
  if (typeof v !== 'object' || v === null) return v;
  if (isPerLang(v)) return walk(v[pickLang(v, lang)], lang, key);
  const src = v as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(src)) out[k] = walk(src[k], lang, k);
  const ann = ANNOTATE.find((k) => isPerLang(src[k] as PerLang<unknown>));
  if (ann) {
    const used = pickLang(src[ann] as Partial<Record<CodeLang, unknown>>, lang);
    out.shownLang = used;
    out.langFallback = used !== lang;
  }
  return out;
}

const cache = new WeakMap<object, Map<CodeLang, unknown>>();

/**
 * Cópia do conteúdo na linguagem `lang`: marcadores trocados, `PerLang` resolvidos,
 * `shownLang`/`langFallback` anotados nos itens de código e funções de missão embrulhadas
 * (o que elas devolvem também é resolvido). Memorizado por objeto e linguagem.
 */
export function localize<T extends object>(tree: T, lang: CodeLang): T {
  let byLang = cache.get(tree);
  if (!byLang) cache.set(tree, (byLang = new Map()));
  let out = byLang.get(lang) as T | undefined;
  if (!out) byLang.set(lang, (out = walk(tree, lang, undefined) as T));
  return out;
}
