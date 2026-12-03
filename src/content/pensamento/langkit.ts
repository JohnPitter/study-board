import type { CodeByLang, CodeVisual } from '../types';

/*
 * Ajudantes das fases de Pensamento (f2–f4 e missão) para escrever em 4 linguagens sem repetir
 * o marcador `{{js=… | py=… | java=… | cs=…}}` na mão.
 */

/** Marcador inline por linguagem (o espaço antes de `}}` evita `}}}` quando o texto termina em chave). */
export const m = (js: string, py: string = js, java: string = js, cs: string = java): string =>
  `{{js=${js} | py=${py} | java=${java} | cs=${cs} }}`;

/** Código por linguagem, na ordem JavaScript, Python, Java, C#. */
export const L = (javascript: string, python: string, java: string, csharp: string): CodeByLang => ({ javascript, python, java, csharp });

/** Visual de código (por linguagem, sem `lang`). */
export const cv = (code: CodeByLang, o: Partial<Omit<CodeVisual, 'type' | 'code'>> = {}): CodeVisual => ({ type: 'code', code, ...o });

/** Atalhos usados em texto: escreva `@LOG@` e `expand` troca pelo marcador. */
export const TOK: Record<string, string> = {
  LANG: m('JavaScript', 'Python', 'Java', 'C#'),
  LOG: m('console.log', 'print', 'System.out.println', 'Console.WriteLine'),
  T: m('true', 'True', 'true', 'true'),
  F: m('false', 'False', 'false', 'false'),
  AND: m('&&', 'and', '&&', '&&'),
  OR: m('||', 'or', '||', '||'),
  ELIF: m('else if', 'elif', 'else if', 'else if'),
  EQ: m('===', '==', '==', '=='),
  NEQ: m('!==', '!=', '!=', '!='),
  NIL: m('undefined', 'None', 'null', 'null'),
  LEN: m('length', 'len', 'size()', 'Count'),
};

/** Troca `@CHAVE@` pelos marcadores de `TOK` (e de `extra`), em toda string da árvore. */
export function expand<T>(v: T, extra: Record<string, string> = {}): T {
  const map = { ...TOK, ...extra };
  const go = (x: unknown): unknown => {
    if (typeof x === 'string') return x.replace(/@([A-Z_0-9]+)@/g, (all, k: string) => map[k] ?? all);
    if (Array.isArray(x)) return x.map(go);
    if (x && typeof x === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, y] of Object.entries(x as Record<string, unknown>)) out[k] = go(y);
      return out;
    }
    return x;
  };
  return go(v) as T;
}
