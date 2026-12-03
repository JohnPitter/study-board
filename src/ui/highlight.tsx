import type { ReactNode } from 'react';
import type { CodeLang } from '../content/types';
import type { CodeByLang, SourceLang } from '../content/types';
import { codeFor, highlightLang, LANG_INFO, shownLangLabel, type ShownCode, type ShownLang } from '../lib/langs';

export type Lang = 'pseudo' | 'js' | 'ts' | 'python' | 'sql' | 'text' | 'java' | 'csharp';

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
    'is', 'finally', 'yield', 'self',
  ],
  sql: [
    'select', 'from', 'where', 'and', 'or', 'not', 'order', 'by', 'limit', 'offset', 'insert', 'into', 'values',
    'update', 'set', 'delete', 'join', 'left', 'inner', 'on', 'group', 'having', 'as', 'create', 'table', 'index',
    'desc', 'asc', 'count', 'null', 'is',
  ],
  text: [],
  java: [
    'public', 'private', 'protected', 'static', 'final', 'void', 'class', 'interface', 'new', 'return', 'if', 'else', 'for',
    'while', 'do', 'switch', 'case', 'default', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'throws', 'import',
    'extends', 'implements', 'this', 'super', 'null', 'true', 'false', 'int', 'long', 'double', 'float', 'boolean', 'char',
    'var', 'record', 'enum', 'instanceof',
  ],
  csharp: [
    'public', 'private', 'protected', 'internal', 'static', 'readonly', 'const', 'void', 'class', 'interface', 'struct',
    'record', 'new', 'return', 'if', 'else', 'for', 'foreach', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
    'try', 'catch', 'finally', 'throw', 'using', 'namespace', 'this', 'null', 'true', 'false', 'int', 'long', 'double',
    'decimal', 'bool', 'char', 'string', 'var', 'in', 'is', 'out', 'ref', 'async', 'await', 'enum',
  ],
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

/** Selo discreto: falta a versão na linguagem escolhida, então o exemplo está em JavaScript. */
export function FallbackTag({ want, from }: { want: CodeLang; from: ShownLang }) {
  const src = shownLangLabel(from);
  return (
    <span className="lang-fallback" title={`Ainda não há versão em ${LANG_INFO[want].label}: este exemplo está em ${src}.`}>
      exemplo em {src}
    </span>
  );
}

/** Cabeçalho de um bloco de código: nome da linguagem (+ selo de fallback). Texto puro não tem cabeçalho. */
export function CodeHead({ shown, want }: { shown: ShownCode; want: CodeLang }) {
  if (shown.lang === 'text' && !shown.fallback) return null;
  return (
    <div className="code-head">
      <span className="code-head-lang">{shownLangLabel(shown.lang)}</span>
      {shown.fallback && <FallbackTag want={want} from={shown.lang} />}
    </div>
  );
}

/** Bloco de código estático com números de linha (e cabeçalho opcional com a linguagem). */
export function CodeBlock({ code, lang = 'pseudo', highlight = [], head }: { code: string; lang?: Lang; highlight?: number[]; head?: ReactNode }) {
  const lines = splitLines(code);
  const hl = new Set(highlight);
  return (
    <>
    {head}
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
    </>
  );
}

/** Código de uma questão (`mcq`/`multi`/`output`/`aberta`) na linguagem do aluno, com cabeçalho. */
export function QuestionCode({ item, lang }: { item: { code?: CodeByLang; lang?: SourceLang; shownLang?: CodeLang; langFallback?: boolean }; lang: CodeLang }) {
  const shown = codeFor(item, lang);
  if (!shown || !shown.code) return null;
  return <CodeBlock code={shown.code} lang={highlightLang(shown.lang)} head={<CodeHead shown={shown} want={lang} />} />;
}