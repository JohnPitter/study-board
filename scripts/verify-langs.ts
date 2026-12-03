/**
 * `npm run verify-langs` — roda DE VERDADE o código das questões em cada linguagem, com as
 * ferramentas instaladas na máquina (Node, Python 3.11+, JDK 17+, .NET SDK 9+). Fica fora do CI.
 *
 *  - questões `output`: compila/roda o código de cada linguagem e compara a saída (sensível a
 *    maiúsculas: `True` ≠ `true`) com o `answer` daquela linguagem (ou um dos `accept`);
 *  - questões `bugline`: confere que a linha do bug existe e não está em branco em cada linguagem;
 *  - visuais de código: rodam e o console (`output`) da linguagem é comparado. Visual SEM `output` é
 *    um FRAGMENTO ilustrativo (usa `db`, `cliente`, `flags`... que não existem): não roda nem reprova;
 *    `--fragments-syntax` faz só uma checagem de sintaxe em JS/Python (aviso, não falha);
 *  - visual que mostra um ERRO de propósito (ex.: estouro de pilha): passa se o processo cai e cada
 *    linha do `output` (uma mensagem de erro, com nome de erro/exceção) aparece no stderr;
 *  - `--missions`: roda a referência de cada linguagem das missões de código pelo MODO LOCAL
 *    (arquivo de entrada → programa completo → uma linha por caso) em algumas sementes. Inclui as
 *    etapas de código do Projeto final; `--project` roda só elas. No projeto, o esqueleto (starter)
 *    de cada linguagem também precisa compilar e rodar (sai 0, uma linha por caso).
 *
 * Convenção dos trechos (o que o tradutor escreve): veja "Código em 4 linguagens" no CONTENT_GUIDE.
 *  - Java: comandos soltos viram o corpo do `main`; métodos/classes/records (e campos `static` de uma
 *    linha) na coluna 0 viram membros da classe; `import` sobe para o topo (java.util.* já vem importado). Programa completo (com
 *    `static void main`) roda como está.
 *  - C#: comandos soltos + funções locais (`static int F(...) { }`) viram o corpo de um método;
 *    tipos (class/record/struct/enum) na coluna 0 viram tipos aninhados; `using` sobe. Programa
 *    completo (com `static void Main`) roda como está.
 *
 * Uso:
 *   npm run verify-langs                         (tudo)
 *   npm run verify-langs -- --phase pensamento-f1
 *   npm run verify-langs -- --track algoritmos --lang java
 *   npm run verify-langs -- --missions [--seeds 3] [--track pensamento]
 *   npm run verify-langs -- --fragments-syntax     (também confere a sintaxe dos fragmentos JS/Python)
 *   npm run verify-langs -- --project [--seeds 3]
 *   npm run verify-langs -- --emit-local pensamento-missao <SEMENTE> <pasta>
 *
 * Tempo: cada item tem tempo limite (--item-timeout, padrão 20 s); a execução inteira para em 9 min.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { disciplines } from '../src/content/full';
import type { CodeLang, Discipline, MissionCodeResult, MissionLocalSpec, PerLang } from '../src/content/types';
import { detectSourceLang, isPerLang, LANG_INFO, LANGS, langsOf, resolve } from '../src/lib/langs';
import { buildLocalInput, expectedLocalLines, fillProgram, gradeLocalOutput, localFileName } from '../src/lib/localMode';
import { fill, gradeMessages, hiddenSuite, paramsFor, validatorSeeds, type HarnessMessage, type ParamSource } from '../src/lib/missions';
import { codeStages } from '../src/content/projeto';
import { PY_HARNESS } from '../src/lib/pyrunner';
import { questionSamples } from '../src/dev/samples';

/* ------------------------------------------------------------------ */
/* Argumentos                                                          */
/* ------------------------------------------------------------------ */

const argv = process.argv.slice(2);
const opt = (name: string) => {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] : undefined;
};
const has = (name: string) => argv.includes(name);
const ONLY_PHASE = opt('--phase');
const ONLY_TRACK = opt('--track');
const ONLY_LANG = opt('--lang') as CodeLang | undefined;
const ITEM_TIMEOUT = Number(opt('--item-timeout') ?? 20) * 1000;
const SEEDS = Number(opt('--seeds') ?? 3);
const DEADLINE = Date.now() + 9 * 60 * 1000;
const ONLY_PROJECT = has('--project');
const WITH_MISSIONS = has('--missions') || ONLY_PROJECT;
const ONLY_MISSIONS = WITH_MISSIONS && !ONLY_PHASE && !has('--questions');
const FRAGMENTS_SYNTAX = has('--fragments-syntax');

if (ONLY_LANG && !LANGS.includes(ONLY_LANG)) {
  console.error(`--lang precisa ser um de: ${LANGS.join(', ')}`);
  process.exit(2);
}

const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-langs-'));
const ENV = { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1' };

function sh(cmd: string, args: string[], cwd: string, timeout = ITEM_TIMEOUT): { out: string; err: string; code: number | null; timedOut: boolean } {
  const left = DEADLINE - Date.now();
  if (left <= 0) return { out: '', err: 'tempo total da verificação esgotado (9 min)', code: null, timedOut: true };
  const r = spawnSync(cmd, args, { cwd, env: ENV, encoding: 'utf8', timeout: Math.min(timeout, left), windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  const timedOut = (r.error as NodeJS.ErrnoException | undefined)?.code === 'ETIMEDOUT' || (r.signal != null && r.status === null);
  return { out: r.stdout ?? '', err: (r.stderr ?? '') + (r.error && !timedOut ? String(r.error) : ''), code: r.status, timedOut };
}

const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text.replace(/\r\n/g, '\n'), 'utf8');
};

/* ------------------------------------------------------------------ */
/* Programas: trecho → programa completo, por linguagem                 */
/* ------------------------------------------------------------------ */

/** Um programa para rodar: código + argumentos de linha de comando. */
type Job = { id: string; lang: CodeLang; code: string; args: string[] };
type JobResult = { ok: boolean; out: string; err: string; timedOut: boolean };

const isFullJava = (c: string) => /\bclass\s+\w+/.test(c) && /static\s+void\s+main\s*\(/.test(c);
const isFullCs = (c: string) => /\bclass\s+\w+/.test(c) && /static\s+(async\s+)?(void|int|Task)\s+Main\s*\(/.test(c);

/** Separa um trecho em: linhas de import/using, blocos de membros (coluna 0) e o resto (comandos). */
function splitSnippet(code: string, importRe: RegExp, memberRe: RegExp): { imports: string[]; members: string[]; body: string[] } {
  const imports: string[] = [];
  const members: string[] = [];
  const body: string[] = [];
  const lines = code.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (importRe.test(l)) { imports.push(l); continue; }
    if (memberRe.test(l)) {
      // Bloco até a linha "}" na coluna 0 (ou a própria linha, se terminar em ";").
      const block = [l];
      if (!/;\s*$/.test(l) && !/\}\s*$/.test(l)) {
        while (++i < lines.length) {
          block.push(lines[i]);
          if (/^\}/.test(lines[i])) break;
        }
      }
      members.push(block.join('\n'));
      continue;
    }
    body.push(l);
  }
  return { imports, members, body };
}

function javaSource(cls: string, code: string): string {
  const { imports, members, body } = splitSnippet(
    code,
    /^import\s/,
    // Só na coluna 0 (`(?=\S)`): linha indentada é corpo de laço/bloco, nunca membro. Sem isso,
    // `    for (int[] e : x) {` dentro de um laço do corpo solto virava "método" e engolia o resto.
    // ...ou um campo `static` de uma linha (`static final List<Integer> VAZIA = new ArrayList<>();`).
    /^(?=\S)(?!(return|else|new|throw|case|if|for|while|switch|do|try|catch|finally|synchronized|var)\b)(public\s+|private\s+|protected\s+)?(static\s+|final\s+|abstract\s+)*(record|class|interface|enum|[\w<>[\],.? ]+\s+\w+\s*\([^;]*\)\s*(throws [\w, .]+)?\{?\s*$)|^(public\s+|private\s+|protected\s+)?static\s+(final\s+)?[\w<>[\],.? ]+\s+\w+\s*(=.*)?;\s*$/,
  );
  // Membros soltos rodam a partir do `main` estático: classe aninhada e método sem `static` ganham `static`.
  const mem = members.map((m) => {
    if (/^class\s/.test(m)) return `static ${m}`;
    const head = m.split('\n')[0];
    if (/\bstatic\b/.test(head) || /^(public\s+|private\s+|protected\s+)?(final\s+|abstract\s+)*(record|class|interface|enum)\b/.test(head)) return m;
    return m.replace(/^((?:public|private|protected)\s+)?/, '$1static ');
  });
  return [
    'import java.util.*;',
    ...imports,
    `public class ${cls} {`,
    ...mem.map((m) => m.replace(/^/gm, '    ')),
    '    public static void main(String[] args) throws Exception {',
    '        System.setOut(new java.io.PrintStream(new java.io.FileOutputStream(java.io.FileDescriptor.out), true, "UTF-8"));',
    '        Locale.setDefault(Locale.ROOT);',
    ...body.map((l) => `        ${l}`),
    '    }',
    '}',
    '',
  ].join('\n');
}

function csSource(ns: string, code: string): { src: string; entry: string } {
  if (isFullCs(code)) {
    const usings = code.split('\n').filter((l) => /^using\s[\w.]+;/.test(l));
    const rest = code.split('\n').filter((l) => !/^using\s[\w.]+;/.test(l));
    const idx = code.search(/static\s+(async\s+)?(void|int|Task)\s+Main\s*\(/);
    const classes = [...code.slice(0, idx).matchAll(/\bclass\s+(\w+)/g)];
    const cls = classes.length ? classes[classes.length - 1][1] : 'Program';
    return { src: [...usings, `namespace ${ns} {`, ...rest, '}', ''].join('\n'), entry: `${ns}.${cls}` };
  }
  const { imports, members, body } = splitSnippet(code, /^using\s[\w.]+;/, /^(public\s+|internal\s+)?(static\s+|sealed\s+|abstract\s+)*(record|class|struct|enum|interface)\s/);
  return {
    src: [
      ...imports,
      `namespace ${ns} {`,
      'static class Snippet {',
      ...members,
      '    public static void Run() {',
      ...body.map((l) => `        ${l}`),
      '    }',
      '}',
      '}',
      '',
    ].join('\n'),
    entry: `${ns}.Snippet`,
  };
}

function runJs(jobs: Job[]): Map<string, JobResult> {
  const res = new Map<string, JobResult>();
  for (const j of jobs) {
    const dir = path.join(WORK, 'js', j.id);
    write(path.join(dir, 'main.cjs'), j.code);
    const r = sh('node', ['main.cjs', ...j.args], dir);
    res.set(j.id, { ok: r.code === 0, out: r.out, err: r.err, timedOut: r.timedOut });
  }
  return res;
}

function runPy(jobs: Job[]): Map<string, JobResult> {
  const res = new Map<string, JobResult>();
  for (const j of jobs) {
    const dir = path.join(WORK, 'py', j.id);
    write(path.join(dir, 'main.py'), j.code);
    const r = sh('python', ['-X', 'utf8', 'main.py', ...j.args], dir);
    res.set(j.id, { ok: r.code === 0, out: r.out, err: r.err, timedOut: r.timedOut });
  }
  return res;
}

function runJava(jobs: Job[]): Map<string, JobResult> {
  const res = new Map<string, JobResult>();
  const snippets: { job: Job; cls: string }[] = [];
  for (const j of jobs) {
    if (isFullJava(j.code)) {
      // Programa completo: o "source launcher" do JDK 11+ compila e roda o arquivo direto.
      const cls = /public\s+class\s+(\w+)/.exec(j.code)?.[1] ?? 'Main';
      const dir = path.join(WORK, 'java-full', j.id);
      write(path.join(dir, `${cls}.java`), j.code);
      const r = sh('java', ['-Dfile.encoding=UTF-8', '-Duser.language=en', `${cls}.java`, ...j.args], dir);
      res.set(j.id, { ok: r.code === 0, out: r.out, err: r.err, timedOut: r.timedOut });
    } else snippets.push({ job: j, cls: `Item_${j.id.replace(/\W/g, '_')}` });
  }
  if (snippets.length === 0) return res;
  const dir = path.join(WORK, 'java');
  const out = path.join(dir, 'out');
  let pending = snippets;
  for (const s of pending) write(path.join(dir, `${s.cls}.java`), javaSource(s.cls, s.job.code));
  // Compila tudo de uma vez; o que não compila sai do lote (erro anotado) e o resto recompila.
  for (let round = 0; round < 3 && pending.length > 0; round++) {
    fs.rmSync(out, { recursive: true, force: true });
    const r = sh('javac', ['-encoding', 'UTF-8', '-nowarn', '-d', 'out', ...pending.map((s) => `${s.cls}.java`)], dir, 180_000);
    if (r.code === 0) break;
    const bad = new Set([...(r.err + r.out).matchAll(/(Item_\w+)\.java:\d+: error/g)].map((m) => m[1]));
    if (bad.size === 0 || r.timedOut) {
      for (const s of pending) res.set(s.job.id, { ok: false, out: '', err: `javac falhou: ${(r.err + r.out).slice(0, 800)}`, timedOut: r.timedOut });
      return res;
    }
    for (const s of pending) {
      if (!bad.has(s.cls)) continue;
      const msg = (r.err + r.out).split('\n').filter((l) => l.includes(`${s.cls}.java`)).slice(0, 3).join('\n');
      res.set(s.job.id, { ok: false, out: '', err: `não compila:\n${msg}`, timedOut: false });
    }
    pending = pending.filter((s) => !bad.has(s.cls));
  }
  for (const s of pending) {
    const r = sh('java', ['-Dfile.encoding=UTF-8', '-cp', 'out', s.cls, ...s.job.args], dir);
    res.set(s.job.id, { ok: r.code === 0, out: r.out, err: r.err, timedOut: r.timedOut });
  }
  return res;
}

function dotnetTfm(): string {
  const r = sh('dotnet', ['--list-sdks'], WORK, 30_000);
  const majors = [...r.out.matchAll(/^(\d+)\./gm)].map((m) => Number(m[1])).filter((n) => n >= 6);
  return `net${majors.length ? Math.max(...majors) : 8}.0`;
}

function runCs(jobs: Job[]): Map<string, JobResult> {
  const res = new Map<string, JobResult>();
  if (jobs.length === 0) return res;
  const dir = path.join(WORK, 'cs');
  const tfm = dotnetTfm();
  write(path.join(dir, 'verify.csproj'), `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>${tfm}</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <InvariantGlobalization>true</InvariantGlobalization>
    <StartupObject>VerifyDispatch</StartupObject>
    <TreatWarningsAsErrors>false</TreatWarningsAsErrors>
    <NoWarn>$(NoWarn);CS8321;CS0219;CS0168;CS8600;CS8602;CS8603;CS8604;CS8618;CS8625;CS7022;CS1998</NoWarn>
    <EnableDefaultCompileItems>true</EnableDefaultCompileItems>
  </PropertyGroup>
</Project>
`);
  write(path.join(dir, 'Dispatch.cs'), `using System.Globalization;
using System.Reflection;
public static class VerifyDispatch {
    public static int Main(string[] args) {
        CultureInfo.DefaultThreadCurrentCulture = CultureInfo.InvariantCulture;
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        Console.OutputEncoding = new System.Text.UTF8Encoding(false);
        var t = Type.GetType(args[0]) ?? throw new Exception("tipo não encontrado: " + args[0]);
        var m = t.GetMethod(args[1], BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic) ?? throw new Exception("sem " + args[1]);
        var rest = args.Skip(2).ToArray();
        try {
            var r = m.Invoke(null, m.GetParameters().Length == 0 ? null : new object[] { rest });
            Console.Out.Flush();
            return r is int code ? code : 0;
        } catch (TargetInvocationException e) {
            Console.Out.Flush();
            Console.Error.WriteLine(e.InnerException);
            return 1;
        }
    }
}
`);
  const entries = new Map<string, { file: string; entry: string; method: string }>();
  jobs.forEach((j, i) => {
    const ns = `Item_${i}`;
    const { src, entry } = csSource(ns, j.code);
    write(path.join(dir, `${ns}.cs`), src);
    entries.set(j.id, { file: `${ns}.cs`, entry, method: isFullCs(j.code) ? 'Main' : 'Run' });
  });
  const build = () => sh('dotnet', ['build', '-c', 'Release', '-nologo', '-v', 'q', '-clp:NoSummary', '-nodeReuse:false', '-p:UseSharedCompilation=false'], dir, 300_000);
  let alive = [...jobs];
  for (let round = 0; round < 3; round++) {
    const r = build();
    if (r.code === 0) break;
    const text = r.out + r.err;
    const badFiles = new Set([...text.matchAll(/(Item_\d+)\.cs\(\d+,\d+\): error/g)].map((m) => `${m[1]}.cs`));
    if (badFiles.size === 0 || r.timedOut) {
      for (const j of alive) res.set(j.id, { ok: false, out: '', err: `dotnet build falhou: ${text.slice(0, 1200)}`, timedOut: r.timedOut });
      return res;
    }
    for (const j of alive) {
      const e = entries.get(j.id)!;
      if (!badFiles.has(e.file)) continue;
      const msg = text.split('\n').filter((l) => l.includes(e.file) && l.includes('error')).slice(0, 3).join('\n');
      res.set(j.id, { ok: false, out: '', err: `não compila:\n${msg}`, timedOut: false });
      fs.rmSync(path.join(dir, e.file));
    }
    alive = alive.filter((j) => !badFiles.has(entries.get(j.id)!.file));
    if (alive.length === 0) return res;
  }
  const dll = path.join(dir, 'bin', 'Release', tfm, 'verify.dll');
  for (const j of alive) {
    const e = entries.get(j.id)!;
    const r = sh('dotnet', [dll, e.entry, e.method, ...j.args], dir);
    res.set(j.id, { ok: r.code === 0, out: r.out, err: r.err, timedOut: r.timedOut });
  }
  return res;
}

function runAll(jobs: Job[]): Map<string, JobResult> {
  const by = (l: CodeLang) => jobs.filter((j) => j.lang === l);
  return new Map([...runJs(by('javascript')), ...runPy(by('python')), ...runJava(by('java')), ...runCs(by('csharp'))]);
}

/* ------------------------------------------------------------------ */
/* Coleta das questões                                                 */
/* ------------------------------------------------------------------ */

type QItem = {
  where: string;
  type: 'output' | 'bugline' | 'visual';
  code: PerLang<string>;
  answer?: PerLang<string> | PerLang<number>;
  accept?: PerLang<string[]>;
  /** Visual de código: o console mostrado e as linhas destacadas (o console só é comparado se o destaque chegar à última linha). */
  output?: PerLang<string[]>;
  highlight?: PerLang<number[]>;
};

function collect(ds: Discipline[]): QItem[] {
  const items: QItem[] = [];
  const seen = new Set<unknown>();
  const visit = (v: unknown, where: string) => {
    if (Array.isArray(v)) { v.forEach((x, i) => visit(x, `${where}[${i}]`)); return; }
    if (typeof v !== 'object' || v === null || seen.has(v)) return;
    seen.add(v);
    const o = v as Record<string, unknown>;
    if ((o.type === 'output' || o.type === 'bugline') && 'code' in o && 'prompt' in o) {
      items.push({ where, type: o.type, code: o.code as PerLang<string>, answer: o.answer as PerLang<string>, accept: o.accept as PerLang<string[]> | undefined });
      return;
    }
    // Visual de código traduzido (só os que têm versão por linguagem: pseudocódigo não roda).
    if (o.type === 'code' && isPerLang(o.code as PerLang<string>)) {
      items.push({ where: `${where} (visual)`, type: 'visual', code: o.code as PerLang<string>, output: o.output as PerLang<string[]> | undefined, highlight: o.highlight as PerLang<number[]> | undefined });
    }
    for (const [k, x] of Object.entries(o)) if (k !== 'mission') visit(x, `${where}.${k}`);
  };
  for (const d of ds) {
    if (ONLY_TRACK && d.id !== ONLY_TRACK) continue;
    for (const ph of d.phases) {
      if (ONLY_PHASE && ph.id !== ONLY_PHASE) continue;
      ph.lessons.forEach((l) => l.steps.forEach((s, i) => visit(s, `${ph.id} › ${l.id} › passo ${i + 1}`)));
      if (ph.challenge) ph.challenge.questions.forEach((q, i) => visit(q, `${ph.id} › desafio › questão ${i + 1}`));
    }
  }
  return items;
}

/** Linguagens em que o item tem código (texto puro só conta se for JS). */
function codeLangs(code: PerLang<string>): CodeLang[] {
  if (isPerLang(code)) return langsOf(code);
  const src = detectSourceLang(code);
  return src === 'js' ? ['javascript'] : [];
}

const norm = (s: string) => s.replace(/\r\n?/g, '\n').trim().replace(/\s+/g, ' ');
const stripQ = (s: string) => s.replace(/^(["'])(.*)\1$/, '$2');
const PLAIN_NUM = /^-?\d+([.,]\d+)?$/;
function matches(out: string, want: string): boolean {
  const g = norm(out);
  const w = norm(want);
  return g === w || stripQ(g) === stripQ(w) || (PLAIN_NUM.test(g) && PLAIN_NUM.test(w) && g.replace(',', '.') === w.replace(',', '.'));
}

/** Visual sem console na linguagem = fragmento ilustrativo (não é um programa completo). */
function isFragment(it: QItem, lang: CodeLang): boolean {
  const shown = it.output === undefined ? undefined : resolve(it.output, lang);
  return !shown || shown.every((l) => l.trim() === '');
}

/**
 * O visual mostra um ERRO de propósito e o processo caiu com ele? Exige: toda linha mostrada é
 * uma mensagem de erro (nome de erro/exceção/estouro) e aparece no stderr. Um console comum
 * ("3", "ok") nunca conta: senão "Item.java:3" no stderr mascararia uma falha de compilação.
 */
const ERROR_LINE = /(Error|Exception|Traceback|overflow|exceeded)/i;
function crashMatches(it: QItem, lang: CodeLang, stderr: string): boolean {
  if (it.output === undefined) return false;
  const shown = resolve(it.output, lang).filter((l) => l.trim() !== '');
  if (shown.length === 0 || !shown.every((l) => ERROR_LINE.test(l))) return false;
  if (/não compila|error CS\d+|\.java:\d+: error/.test(stderr)) return false;
  const err = norm(stderr);
  return shown.every((l) => err.includes(norm(l)));
}

/** Sintaxe dos fragmentos (só JS e Python; Java/C# precisariam dos tipos que o trecho cita). Devolve avisos. */
function checkFragmentSyntax(frags: { where: string; lang: CodeLang; code: string }[]): string[] {
  const warn: string[] = [];
  const AsyncFn = Object.getPrototypeOf(async () => {}).constructor as new (body: string) => unknown;
  for (const f of frags.filter((x) => x.lang === 'javascript')) {
    try { new AsyncFn(f.code); } catch (e) { warn.push(`${f.where} [JavaScript]: sintaxe: ${(e as Error).message}`); }
  }
  const py = frags.filter((x) => x.lang === 'python');
  if (py.length) {
    const dir = path.join(WORK, 'py-frag');
    write(path.join(dir, 'frags.json'), JSON.stringify(py.map((f) => f.code)));
    write(path.join(dir, 'check.py'), [
      'import ast, json, sys',
      "for i, c in enumerate(json.load(open(sys.argv[1], encoding='utf-8'))):",
      "    src = 'async def __fragmento():\\n' + '\\n'.join('    ' + l for l in c.split('\\n')) + '\\n    pass\\n'",
      '    try: ast.parse(src)',
      "    except SyntaxError as e: print(f'{i}\\t{e.msg} (linha {(e.lineno or 1) - 1})')",
      '',
    ].join('\n'));
    const r = sh('python', ['-X', 'utf8', 'check.py', 'frags.json'], dir);
    for (const l of r.out.split('\n').filter(Boolean)) {
      const [i, msg] = l.split('\t');
      warn.push(`${py[Number(i)].where} [Python]: sintaxe: ${msg}`);
    }
    if (r.code !== 0) warn.push(`checagem de sintaxe Python não rodou: ${r.err.trim().slice(0, 200)}`);
  }
  return warn;
}

/* ------------------------------------------------------------------ */
/* Missões (modo local)                                                */
/* ------------------------------------------------------------------ */

/** Missão de código com modo local (ou etapa de código do Projeto final: mesmo formato). */
type CodeMission = ParamSource & { result: MissionCodeResult & { local: MissionLocalSpec }; project?: boolean };

function codeMissions(): CodeMission[] {
  const missions = ONLY_PROJECT
    ? []
    : disciplines
        .filter((d) => !ONLY_TRACK || d.id === ONLY_TRACK)
        .map((d) => d.mission)
        .filter((m): m is CodeMission & NonNullable<Discipline['mission']> => !!m && m.result.kind === 'code' && !!(m.result as MissionCodeResult).local);
  const stages = codeStages()
    .filter((s) => ONLY_PROJECT || !ONLY_TRACK || s.track === ONLY_TRACK)
    .map((s): CodeMission => ({ id: s.id, params: s.params, result: s.result, project: true }));
  return [...missions, ...stages];
}

function missionProgram(m: CodeMission, seed: string, lang: CodeLang, code: 'reference' | 'starter' = 'reference') {
  const r = m.result;
  const p = paramsFor(m, seed);
  const suite = hiddenSuite(m, seed, p);
  const cases = suite.args.map((args, i) => ({ tag: suite.tags[i], args }));
  const src = r[code];
  const ref = isPerLang(src) ? src[lang] : lang === 'javascript' ? src : undefined;
  const main = isPerLang(r.local.main) ? r.local.main[lang] : lang === 'javascript' ? r.local.main : undefined;
  return {
    p,
    suite,
    input: buildLocalInput(r.local, p, cases),
    expected: expectedLocalLines(r, p, cases),
    program: ref !== undefined && main !== undefined ? fillProgram(fill(main, p), fill(ref, p)) : undefined,
  };
}

const NL = String.fromCharCode(10);
const PROGRAM_FILE: Record<CodeLang, string> = { javascript: 'solucao.js', python: 'solucao.py', java: 'Main.java', csharp: 'Program.cs' };

/* ------------------------------------------------------------------ */
/* Principal                                                           */
/* ------------------------------------------------------------------ */

function emitLocal(): void {
  const i = argv.indexOf('--emit-local');
  const [id, seed, dirArg] = argv.slice(i + 1, i + 4);
  const m = codeMissions().find((x) => x.id === id);
  if (!m || !seed || !dirArg) {
    console.error('uso: --emit-local <id-da-missão> <SEMENTE> <pasta>  (missões com modo local: ' + codeMissions().map((x) => x.id).join(', ') + ')');
    process.exit(2);
  }
  const dir = path.resolve(dirArg);
  for (const lang of LANGS) {
    const { input, expected, program } = missionProgram(m, seed, lang);
    if (lang === 'javascript') {
      write(path.join(dir, localFileName(m.id, seed)), input);
      write(path.join(dir, 'esperado.txt'), `${expected.join('\n')}\n`);
    }
    if (program) write(path.join(dir, lang, PROGRAM_FILE[lang]), program);
  }
  console.log(`entrada, esperado.txt e as referências (por linguagem) gravadas em ${dir}`);
}

function main(): void {
  if (has('--emit-local')) return emitLocal();
  const langs = ONLY_LANG ? [ONLY_LANG] : [...LANGS];
  let failures = 0;
  const t0 = Date.now();

  if (!ONLY_MISSIONS) {
    const sampleTrack: Discipline = {
      id: 'amostras', title: 'Amostras', tagline: '', color: 'green', icon: 'box',
      phases: [{ id: 'amostras-f1', title: 'Galeria', summary: '', lessons: [], challenge: { title: '', intro: '', questions: questionSamples } }],
    } as unknown as Discipline;
    const items = collect([...disciplines, sampleTrack]);
    const jobs: Job[] = [];
    const meta = new Map<string, { item: QItem; lang: CodeLang }>();
    const lineIssues: string[] = [];
    let buglineChecks = 0;
    const fragments: { where: string; lang: CodeLang; code: string }[] = [];
    items.forEach((it, n) => {
      for (const lang of codeLangs(it.code).filter((l) => langs.includes(l))) {
        const code = resolve(it.code, lang);
        if (it.type === 'visual' && isFragment(it, lang)) {
          fragments.push({ where: it.where, lang, code });
          continue;
        }
        if (it.type === 'bugline') {
          buglineChecks++;
          const line = resolve(it.answer as PerLang<number>, lang);
          const lines = code.split('\n');
          if (!(line >= 1 && line <= lines.length)) lineIssues.push(`${it.where} [${LANG_INFO[lang].label}]: linha do bug ${line} não existe (o código tem ${lines.length})`);
          else if (lines[line - 1].trim() === '') lineIssues.push(`${it.where} [${LANG_INFO[lang].label}]: linha do bug ${line} está em branco`);
          continue;
        }
        const id = `q${n}_${lang}`;
        jobs.push({ id, lang, code, args: [] });
        meta.set(id, { item: it, lang });
      }
    });
    console.log(`Questões e visuais: ${jobs.length} execuções (output/visual) + ${buglineChecks} conferências de linha (bugline) + ${fragments.length} fragmentos sem output (não executados) · ${langs.map((l) => LANG_INFO[l].label).join(', ')}`);
    const results = runAll(jobs);
    const perLang = new Map<CodeLang, { ok: number; total: number }>();
    for (const j of jobs) {
      const { item, lang } = meta.get(j.id)!;
      const r = results.get(j.id);
      let want: string | undefined;
      let accept: string[] = [];
      if (item.type === 'visual') {
        // O console do visual é o final só quando o destaque chega à última linha (ou não há destaque).
        const shown = item.output === undefined ? undefined : resolve(item.output, lang);
        const hl = item.highlight === undefined ? undefined : resolve(item.highlight, lang);
        const last = resolve(item.code, lang).split(NL).length;
        if (shown && shown.length > 0 && (!hl || hl.includes(last))) want = shown.join(NL);
      } else {
        want = resolve(item.answer as PerLang<string>, lang);
        accept = item.accept === undefined ? [] : resolve(item.accept, lang);
      }
      // Visual que mostra um erro de propósito (ex.: estouro de pilha): o processo cai, e o erro mostrado tem de estar no stderr.
      const expectedCrash = item.type === 'visual' && !!r && !r.ok && !r.timedOut && crashMatches(item, lang, r.err);
      const okOut = expectedCrash || (!!r && r.ok && (want === undefined || matches(r.out, want) || accept.some((a) => matches(r.out, a))));
      const s = perLang.get(lang) ?? { ok: 0, total: 0 };
      s.total++;
      if (okOut) s.ok++;
      perLang.set(lang, s);
      const label = `${item.where} [${LANG_INFO[lang].label}]`;
      if (expectedCrash) console.log(`  ok    ${label}: erro esperado no stderr ${JSON.stringify(resolve(item.output!, lang).join(' | '))}`);
      else if (okOut) console.log(`  ok    ${label}: ${JSON.stringify(norm(r!.out))}${want === undefined ? ' (só roda: console parcial)' : ''}`);
      else {
        failures++;
        const why = !r ? 'não rodou' : r.timedOut ? 'tempo esgotado' : !r.ok ? `erro: ${r.err.trim().split('\n').slice(-3).join(' | ')}` : `saiu ${JSON.stringify(norm(r.out))}, esperado ${JSON.stringify(want)}`;
        console.log(`  FALHA ${label}: ${why}`);
      }
    }
    for (const msg of lineIssues) { failures++; console.log(`  FALHA ${msg}`); }
    const fragWarn = FRAGMENTS_SYNTAX ? checkFragmentSyntax(fragments) : [];
    for (const msg of fragWarn) console.log(`  AVISO ${msg}`);
    const fragByLang = langs.map((l) => `${LANG_INFO[l].label} ${fragments.filter((f) => f.lang === l).length}`).join(' · ');
    console.log(`Resumo questões: ${[...perLang].map(([l, s]) => `${LANG_INFO[l].label} ${s.ok}/${s.total}`).join(' · ') || 'nenhuma'} · bugline ${buglineChecks - lineIssues.length}/${buglineChecks}`);
    console.log(`Fragmentos sem output (não executados): ${fragByLang}${FRAGMENTS_SYNTAX ? ` · sintaxe JS/Python: ${fragWarn.length} aviso(s)` : ' (sintaxe JS/Python: --fragments-syntax)'}`);
  }

  if (WITH_MISSIONS) {
    const seeds = validatorSeeds(SEEDS);
    const jobs: Job[] = [];
    const meta = new Map<string, { m: CodeMission; seed: string; lang: CodeLang; expected: string[]; tags: string[] }>();
    const missing: string[] = [];
    const starters = new Map<string, { m: CodeMission; lang: CodeLang; lines: number }>();
    for (const m of codeMissions()) {
      for (const lang of langs) {
        for (const seed of seeds) {
          const { input, expected, program, suite } = missionProgram(m, seed, lang);
          if (!program) { missing.push(`${m.id} [${LANG_INFO[lang].label}]`); break; }
          const id = `${m.id}_${seed}_${lang}`.replace(/\W/g, '_');
          const inFile = path.join(WORK, 'entradas', `${id}.txt`);
          write(inFile, input);
          jobs.push({ id, lang, code: program, args: [inFile] });
          meta.set(id, { m, seed, lang, expected, tags: suite.tags });
          // Projeto: o esqueleto também compila e roda (na primeira semente), com uma linha por caso.
          if (m.project && seed === seeds[0]) {
            const st = missionProgram(m, seed, lang, 'starter').program;
            if (!st) { missing.push(`${m.id} esqueleto [${LANG_INFO[lang].label}]`); continue; }
            const sid = `${id}_esqueleto`;
            jobs.push({ id: sid, lang, code: st, args: [inFile] });
            starters.set(sid, { m, lang, lines: expected.length });
          }
        }
      }
    }
    console.log(`Missões (modo local): ${jobs.length} execuções · sementes ${seeds.join(', ')}`);
    const results = runAll(jobs);
    for (const j of jobs) {
      const st = starters.get(j.id);
      if (st) {
        const r = results.get(j.id);
        const n = r ? r.out.replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim() !== '').length : 0;
        const label = `${st.m.id} esqueleto [${LANG_INFO[st.lang].label}]`;
        if (r && r.ok && n === st.lines) console.log(`  ok    ${label}: compila, roda e imprime ${n} linhas`);
        else {
          failures++;
          console.log(`  FALHA ${label}: ${!r ? 'não rodou' : r.timedOut ? 'tempo esgotado' : !r.ok ? `erro: ${r.err.trim().split('\n').slice(-4).join(' | ')}` : `imprimiu ${n} linhas (esperado ${st.lines})`}`);
        }
        continue;
      }
      const { m, seed, lang, expected, tags } = meta.get(j.id)!;
      const r = results.get(j.id);
      const g = r && r.ok ? gradeLocalOutput(r.out, expected, tags) : undefined;
      const label = `${m.id} · ${seed} [${LANG_INFO[lang].label}]`;
      if (g && g.passed === g.total && !g.message) console.log(`  ok    ${label}: ${g.passed}/${g.total} casos`);
      else {
        failures++;
        const why = !r ? 'não rodou' : r.timedOut ? 'tempo esgotado' : !r.ok ? `erro: ${r.err.trim().split('\n').slice(-4).join(' | ')}` : `${g!.passed}/${g!.total} casos (falhou: ${g!.failedTags.join(', ')}) ${g!.message ?? ''}`;
        console.log(`  FALHA ${label}: ${why}`);
      }
    }
    if (missing.length) console.log(`  (sem referência/esqueleto, não verificado: ${missing.join(', ')})`);

    // O MESMO harness Python do navegador (Pyodide), rodado no CPython local, com a referência
    // em Python: confere a canonização (dict/list/None/bool) contra o oráculo em JS.
    if (langs.includes('python')) {
      const dir = path.join(WORK, 'py-harness');
      write(path.join(dir, 'harness.py'), `${PY_HARNESS}\nimport sys\n__run(open(sys.argv[1], encoding='utf-8').read(), sys.argv[2], open(sys.argv[3], encoding='utf-8').read(), print)\n`);
      for (const m of codeMissions()) {
        const r = m.result;
        if (!isPerLang(r.reference) || r.reference.python === undefined || !isPerLang(r.functionName) || !r.functionName.python) continue;
        for (const seed of seeds) {
          const p = paramsFor(m, seed);
          const suite = hiddenSuite(m, seed, p);
          const id = `${m.id}_${seed}`.replace(/\W/g, '_');
          write(path.join(dir, `${id}.py`), fill(r.reference.python, p));
          write(path.join(dir, `${id}.json`), JSON.stringify(suite.args));
          const t = Math.max(ITEM_TIMEOUT, (r.pythonTimeoutMs ?? r.timeoutMs ?? 2000) * 5);
          const out = sh('python', ['-X', 'utf8', 'harness.py', `${id}.py`, r.functionName.python, `${id}.json`], dir, t);
          const msgs = out.out.split('\n').filter((l) => l.trim().startsWith('{')).map((l) => JSON.parse(l) as HarnessMessage);
          const g = gradeMessages(msgs, suite, out.timedOut);
          const label = `${m.id} · ${seed} [harness Python do navegador]`;
          if (g.status === 'ok' && g.passed === g.total) console.log(`  ok    ${label}: ${g.passed}/${g.total} testes ocultos`);
          else {
            failures++;
            console.log(`  FALHA ${label}: ${g.status} ${g.passed}/${g.total} ${g.message ?? ''} ${out.err.trim().split('\n').slice(-2).join(' | ')}`);
          }
        }
      }
    }
  }

  console.log(`\n${failures === 0 ? '✓ tudo confere' : `✗ ${failures} falha(s)`} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  fs.rmSync(WORK, { recursive: true, force: true });
  process.exit(failures === 0 ? 0 : 1);
}

main();
