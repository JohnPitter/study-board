import type { ReactNode } from 'react';

export type Lang = 'pseudo' | 'js' | 'ts' | 'python' | 'sql' | 'text';

const KW: Record<Lang, string[]> = {
  pseudo: [
    'se', 'senão', 'senao', 'então', 'entao', 'enquanto', 'para', 'cada', 'faça', 'faca', 'fim', 'retorne', 'leia',
    'escreva', 'mostre', 'função', 'funcao', 'e', 'ou', 'não', 'nao', 'até', 'ate', 'de', 'em', 'início', 'inicio',
    'repita', 'pare', 'verdadeiro', 'falso', 'algoritmo', 'variável', 'variavel', 'caso', 'contrário', 'contrario',
  ],
  js: [
    'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'of', 'in', 'new', 'class', 'async',
    'await', 'try', 'catch', 'throw', 'import', 'export', 'from', 'true', 'false', 'null', 'undefined', 'break',
    'continue', 'typeof', 'switch', 'case', 'default',
  ],
  ts: [],
  python: [
    'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'import', 'from', 'class',
    'True', 'False', 'None', 'try', 'except', 'raise', 'with', 'as', 'pass', 'break', 'continue', 'lambda', 'print',
  ],
  sql: [
    'select', 'from', 'where', 'and', 'or', 'not', 'order', 'by', 'limit', 'offset', 'insert', 'into', 'values',
    'update', 'set', 'delete', 'join', 'left', 'inner', 'on', 'group', 'having', 'as', 'create', 'table', 'index',
    'desc', 'asc', 'count', 'null', 'is',
  ],
  text: [],
};
KW.ts = [...KW.js, 'type', 'interface', 'number', 'string', 'boolean', 'enum', 'implements', 'extends'];

const sets: Partial<Record<Lang, Set<string>>> = {};
function kwSet(lang: Lang) {
  if (!sets[lang]) sets[lang] = new Set(lang === 'sql' ? KW.sql.map((k) => k.toLowerCase()) : KW[lang]);
  return sets[lang]!;
}

const TOKEN = /(\/\/.*$|#.*$|--.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d+(?:[.,]\d+)?\b)|([A-Za-zÀ-ÿ_][\wÀ-ÿ]*)/g;

/** Colore uma linha de código (sem dependências). */
export function highlightLine(line: string, lang: Lang = 'pseudo'): ReactNode[] {
  if (lang === 'text') return [line];
  const kws = kwSet(lang);
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    const [tok, comment, str, num, word] = m;
    // Comentários: `#` só em python/pseudo, `--` só em sql, `//` em todas menos sql/python.
    if (comment) {
      const ok =
        (comment.startsWith('//') && lang !== 'python' && lang !== 'sql') ||
        (comment.startsWith('#') && (lang === 'python' || lang === 'pseudo')) ||
        (comment.startsWith('--') && lang === 'sql');
      if (!ok) continue;
    }
    if (m.index > last) out.push(line.slice(last, m.index));
    if (comment) out.push(<span key={k++} className="tk-c">{tok}</span>);
    else if (str) out.push(<span key={k++} className="tk-s">{tok}</span>);
    else if (num) out.push(<span key={k++} className="tk-n">{tok}</span>);
    else if (word && kws.has(lang === 'sql' ? word.toLowerCase() : word)) out.push(<span key={k++} className="tk-k">{tok}</span>);
    else if (word && /^[A-Z]/.test(word) && lang !== 'pseudo') out.push(<span key={k++} className="tk-t">{tok}</span>);
    else if (word && line[m.index + tok.length] === '(') out.push(<span key={k++} className="tk-f">{tok}</span>);
    else out.push(tok);
    last = m.index + tok.length;
    if (comment) break;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export function splitLines(code: string): string[] {
  return code.replace(/\n+$/, '').split('\n');
}

/** Bloco de código estático com números de linha. */
export function CodeBlock({ code, lang = 'pseudo', highlight = [] }: { code: string; lang?: Lang; highlight?: number[] }) {
  const lines = splitLines(code);
  const hl = new Set(highlight);
  return (
    <pre className="code-block" tabIndex={0} aria-label="Código">
      <code>
        {lines.map((l, i) => (
          <span key={i} className={`code-line${hl.has(i + 1) ? ' is-hl' : ''}`}>
            <span className="ln" aria-hidden="true">{i + 1}</span>
            <span className="src">{highlightLine(l, lang)}{l === '' ? ' ' : null}</span>
          </span>
        ))}
      </code>
    </pre>
  );
}
