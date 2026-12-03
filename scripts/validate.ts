/**
 * `npm run validate` — confere o conteúdo de todas as disciplinas e as
 * amostras da galeria. Sai com código 1 se houver erro.
 *
 * As missões de código (gerador + execuções em 24 sementes, com casos de desempenho de megabytes)
 * rodam cada uma numa worker thread; o resto, na thread principal. Cada missão é percorrida em
 * exatamente uma thread, então as invariantes são as mesmas da execução em série.
 */
import os from 'node:os';
import vm from 'node:vm';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { disciplines } from '../src/content/full';
import { HARNESS_SOURCE, type HarnessMessage } from '../src/lib/missions';
import { contentLoaders } from '../src/content/chunks';
import { manifest } from '../src/content/manifest.generated';
import { diffMeta, toMeta } from '../src/content/meta';
import type { Discipline } from '../src/content/types';
import { validateContent, type CodeRunner, type Issue, type MissionStats } from '../src/content/validate';
import { langGaps, projectAsTrack, summarizeGaps, type LangGap } from '../src/content/langCheck';
import { LANG_ALLOW, STRICT_LANGS_DEFAULT } from '../src/content/langs-config';
import { questionSamples, visualSamples } from '../src/dev/samples';
import { iconNames } from '../src/ui/icons';
import { project } from '../src/content/projeto';
import { validateProject, type ProjectStats } from '../src/content/projeto/validate';

const samples: Discipline = {
  id: 'amostras',
  title: 'Amostras',
  tagline: 'galeria',
  color: 'green',
  icon: 'box',
  phases: [
    {
      id: 'amostras-f1',
      title: 'Galeria',
      summary: 'amostras',
      lessons: visualSamples.map((s, i) => ({
        id: `amostras-galeria-${i}`,
        title: s.title,
        minutes: 1,
        level: 'Iniciante' as const,
        summary: 'amostra',
        objectives: ['conferir'],
        steps: [{ title: s.title, kind: 'exemplo' as const, body: ['x'], visual: s.visual }],
      })),
      challenge: { title: 'Amostras', intro: 'x', questions: [...questionSamples, ...questionSamples].slice(0, Math.max(8, questionSamples.length)) },
    },
  ],
};

/**
 * Executor das missões no Node: o MESMO harness do Web Worker, dentro de um contexto
 * `vm` isolado (sem require/process/rede) e com tempo limite.
 * As entradas entram sem cópia: o harness já copia cada caso (JSON) antes de chamar a função.
 */
const runCode: CodeRunner = (code, fnName, cases, timeoutMs) => {
  const msgs: HarnessMessage[] = [];
  const ctx = vm.createContext({ __code: code, __fn: fnName, __cases: cases, __send: (m: HarnessMessage) => msgs.push(JSON.parse(JSON.stringify(m))) });
  try {
    vm.runInContext(`${HARNESS_SOURCE}
__run(__code, __fn, __cases, __send);`, ctx, { timeout: timeoutMs });
    return { msgs, timedOut: false };
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_SCRIPT_EXECUTION_TIMEOUT') return { msgs, timedOut: true };
    throw e;
  }
};

type ShardResult = { issues: Issue[]; stats: MissionStats[] };

/** Valida tudo, percorrendo as sementes só das missões de `seedMissions` (todas, se omitido). */
function shard(seedMissions?: ReadonlySet<string>): ShardResult {
  const stats: MissionStats[] = [];
  const issues = validateContent(disciplines, { iconNames, runCode, missionSeeds: 24, seedMissions, onMissionStats: (s) => stats.push(s) });
  return { issues, stats };
}

if (!isMainThread) {
  parentPort!.postMessage(shard(new Set<string>(workerData.ids as string[])));
} else {
  await main();
}

async function main() {
const allMissions = disciplines.flatMap((d) => (d.mission ? [d.mission.id] : []));
const codeMissions = disciplines.flatMap((d) => (d.mission?.result.kind === 'code' ? [d.mission.id] : []));
const parallel = codeMissions.length > 0 && os.availableParallelism() > 1;
const inWorkers = parallel ? codeMissions : [];
const workers = inWorkers.map(
  (id) =>
    new Promise<ShardResult>((resolve) => {
      const w = new Worker(new URL(import.meta.url), { workerData: { ids: [id] } });
      let got: ShardResult | null = null;
      w.on('message', (r: ShardResult) => { got = r; });
      w.on('error', (e) => { got = { issues: [{ level: 'error', where: `missão ${id}`, message: `a thread do validador falhou: ${String(e)}` }], stats: [] }; });
      w.on('exit', (code) => resolve(got ?? { issues: [{ level: 'error', where: `missão ${id}`, message: `a thread do validador saiu com código ${code} sem resultado` }], stats: [] }));
    }),
);
const local = shard(new Set(allMissions.filter((id) => !inWorkers.includes(id))));
const results = await Promise.all(workers);

// As threads repetem as checagens estáticas da principal: fica só o que cada uma achou a mais.
const key = (i: Issue) => JSON.stringify([i.level, i.where, i.message]);
const extra: Issue[] = [];
for (const r of results) {
  const base = new Map<string, number>();
  for (const i of local.issues) base.set(key(i), (base.get(key(i)) ?? 0) + 1);
  for (const i of r.issues) {
    const n = base.get(key(i)) ?? 0;
    if (n > 0) base.set(key(i), n - 1);
    else extra.push(i);
  }
}
const missionStats = [...local.stats, ...results.flatMap((r) => r.stats)].sort((a, b) => allMissions.indexOf(a.id) - allMissions.indexOf(b.id));

const issues = [
  ...local.issues,
  ...extra,
  ...validateContent([samples], { iconNames }).map((i) => ({ ...i, where: `[galeria] ${i.where}` })),
];

// Projeto final: metadados, saídas esperadas reproduzíveis pela semente, referência JS, textos de referência.
const projectStats: ProjectStats[] = [];
issues.push(...validateProject(project, { trackIds: disciplines.map((d) => d.id), runCode, seeds: 12, onStats: (s) => projectStats.push(s) }));

// O manifesto leve (usado pelo app) não pode divergir do conteúdo completo.
// Compara por estrutura (não por bytes: CRLF/indentação não importam).
const manifestDiff = diffMeta(disciplines.map(toMeta), manifest);
if (manifestDiff) {
  issues.push({ level: 'error', where: 'manifest.generated.ts', message: `diverge do conteúdo (rode \`npm run manifest\`): ${manifestDiff}` });
}
const loaderIds = Object.keys(contentLoaders).sort().join(', ');
const manifestIds = manifest.map((d) => d.id).sort().join(', ');
if (loaderIds !== manifestIds) {
  issues.push({ level: 'error', where: 'chunks.ts', message: `loaders (${loaderIds}) ≠ trilhas do manifesto (${manifestIds})` });
}

// Cobertura de linguagens: aviso por trilha/fase; `--strict-langs` (ou STRICT_LANGS_DEFAULT) vira erro.
const argv = process.argv.slice(2);
const strictLangs = argv.includes('--strict-langs') || (STRICT_LANGS_DEFAULT && !argv.includes('--no-strict-langs'));
// O Projeto final entra na cobertura como mais uma "trilha" (o modo estrito também cobra ele).
const projectTrack = projectAsTrack(project);
const gaps = langGaps([...disciplines, projectTrack], LANG_ALLOW);
const pending = gaps.filter((g) => g.kind !== 'pseudo');
reportLangs(gaps, strictLangs, argv.includes('--langs-list'), [...disciplines, projectTrack]);
if (strictLangs) {
  for (const g of pending) issues.push({ level: 'error', where: g.where, message: `sem tradução (${g.kind === 'code' ? 'código' : 'texto'}; falta ${g.missing.join(', ')}): ${g.sample}` });
} else if (pending.length) {
  issues.push({
    level: 'warning',
    where: 'linguagens',
    message: `${pending.length} itens sem tradução por linguagem (contagem acima; lista com --langs-list; --strict-langs falha)`,
  });
}

const errors = issues.filter((i) => i.level === 'error');
const warnings = issues.filter((i) => i.level === 'warning');

let lessons = 0;
let ready = 0;
let questions = 0;
for (const d of disciplines) for (const p of d.phases) {
  if ((p.status ?? 'pronto') === 'pronto') {
    ready++;
    lessons += p.lessons.length;
    questions += p.challenge?.questions.length ?? 0;
  }
}

for (const s of missionStats) {
  const parts = [
    `${s.seeds} sementes (${s.distinctParams} conjuntos de parâmetros distintos)`,
    s.kind === 'code' ? `${s.cases} testes ocultos` : `${s.cases} questões de resultado`,
  ];
  if (s.referencePassed !== undefined) parts.push(`referência passou ${s.referencePassed}/${s.cases}`);
  if (s.aiFailedSeeds !== undefined) parts.push(`IA plantada falhou em ${s.aiFailedSeeds}/${s.seeds} sementes`);
  if (s.slowSeeds !== undefined) parts.push(`solução lenta estourou o tempo em ${s.slowTimedOut}/${s.slowSeeds} sementes`);
  parts.push(`${s.plantedErrors} erros plantados em linhas existentes`, `${s.twists} curvas`);
  console.log(`missão ${s.id} [${s.kind}]: ${parts.join(' · ')}`);
}

for (const s of projectStats) {
  const parts = [`${s.seeds} sementes`];
  if (s.cases) parts.push(`${s.cases} casos (saída esperada reproduzível)`);
  if (s.referencePassed !== undefined) parts.push(`referência JS passou ${s.referencePassed}/${s.cases}`);
  if (s.slowTimedOut !== undefined) parts.push(`solução lenta estourou o tempo ${s.slowTimedOut}×`);
  if (s.questions) parts.push(`${s.questions} questões`);
  if (s.textChecks) parts.push(`texto de referência passa nas ${s.textChecks} checagens`);
  console.log(`projeto ${s.id}: ${parts.join(' · ')}`);
}

for (const w of warnings) console.warn(`aviso  ${w.where}: ${w.message}`);
for (const e of errors) console.error(`ERRO   ${e.where}: ${e.message}`);
console.log(
  `\n${disciplines.length} disciplinas · ${disciplines.reduce((n, d) => n + d.phases.length, 0)} fases (${ready} prontas) · ` +
    `${lessons} lições · ${questions} questões de desafio`,
);
console.log(errors.length ? `✗ ${errors.length} erro(s), ${warnings.length} aviso(s)` : `✓ conteúdo válido (${warnings.length} aviso(s))`);
process.exit(errors.length ? 1 : 0);
}

/** Tabela "itens sem tradução por linguagem", por trilha e fase. */
function reportLangs(gaps: LangGap[], strict: boolean, list: boolean, tracks: Discipline[]) {
  const sum = summarizeGaps(gaps);
  const order = tracks.map((d) => d.id);
  console.log(`\nTradução por linguagem (JS → Python/Java/C#)${strict ? ' [estrito]' : ''}: código pendente · texto candidato · pseudocódigo (neutro, opcional)`);
  let tc = 0;
  let tt = 0;
  let tp = 0;
  for (const id of order) {
    const phases = sum.get(id);
    const d = tracks.find((x) => x.id === id)!;
    const ids = [...d.phases.map((p) => p.id), 'missão'];
    const rows = ids.map((pid) => ({ pid, c: phases?.get(pid) ?? { code: 0, text: 0, pseudo: 0 } }));
    const c = rows.reduce((n, r) => n + r.c.code, 0);
    const t = rows.reduce((n, r) => n + r.c.text, 0);
    const p = rows.reduce((n, r) => n + r.c.pseudo, 0);
    tc += c; tt += t; tp += p;
    console.log(`  ${id.padEnd(18)} código ${String(c).padStart(3)} · texto ${String(t).padStart(3)} · pseudo ${String(p).padStart(3)}   ${rows.filter((r) => r.c.code + r.c.text + r.c.pseudo > 0).map((r) => `${r.pid.replace(`${id}-`, '')}: ${r.c.code}/${r.c.text}/${r.c.pseudo}`).join('  ')}`);
  }
  console.log(`  ${'TOTAL'.padEnd(18)} código ${String(tc).padStart(3)} · texto ${String(tt).padStart(3)} · pseudo ${String(tp).padStart(3)}`);
  if (list) for (const g of gaps) console.log(`    [${g.kind}] ${g.where}${g.missing.length ? ` (falta ${g.missing.join(', ')})` : ''}: ${g.sample}`);
}