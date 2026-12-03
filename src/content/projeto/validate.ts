/**
 * Validação do Projeto final (função pura; roda em `npm run validate`, na thread principal).
 *
 * - metadados leves (`meta.ts`) batem com o conteúdo completo; trilhas existem;
 * - etapas de código: as 4 linguagens em `functionName`/`signature`/`starter`/`reference`/`local.main`
 *   (com `@@FUNCAO@@`), testes determinísticos com todos os tipos de caso, argumentos válidos e JSON
 *   puro, saída esperada REPRODUZÍVEL pela semente (arquivo de entrada e linhas esperadas idênticos
 *   ao recalcular) e a referência em JavaScript passando em 100% (mesmo harness do navegador);
 *   `slowReference`, se houver, acerta os casos pequenos e estoura o tempo na suíte completa;
 * - questões: estrutura conferida pelo validador de conteúdo (nas 4 linguagens), numéricas finitas;
 * - textos: o texto de referência passa em TODAS as checagens automáticas;
 * - todo modelo `{chave}` usa só parâmetros que o gerador produz.
 */
import type { CodeLang, Discipline, MissionParams, Question } from '../types';
import type { Project, ProjectStage } from './types';
import { PROJECT_STAGES, type ProjectPart } from './meta';
import { isPerLang, LANGS, LANG_INFO, localize, resolve } from '../../lib/langs';
import { buildLocalInput, expectedLocalLines, FUNCTION_SLOT } from '../../lib/localMode';
import { canon, checkText, fill, gradeMessages, hiddenSuite, missionRng, paramsFor, templateKeys, validatorSeeds } from '../../lib/missions';
import { validateContent, type CodeRunner, type Issue } from '../validate';

export type ProjectStats = { id: string; seeds: number; cases: number; referencePassed?: number; slowTimedOut?: number; questions: number; textChecks: number };

export type ProjectValidateOptions = {
  /** Trilhas existentes (ids). */
  trackIds: readonly string[];
  /** Executor do harness JS (o mesmo do validador das missões). Sem ele, a referência não roda. */
  runCode?: CodeRunner;
  /** Sementes por etapa. Padrão: 12. */
  seeds?: number;
  onStats?: (s: ProjectStats) => void;
};

const SLUG_STAGE = /^projeto-e[1-9]$/;
const SMALL_CASE_CHARS = 50_000;

function partsOf(s: ProjectStage): ProjectPart[] {
  return [...(s.result ? ['codigo' as const] : []), ...(s.questions ? ['numeros' as const] : []), ...(s.text ? ['texto' as const] : [])];
}

export function validateProject(project: Project, opts: ProjectValidateOptions): Issue[] {
  const issues: Issue[] = [];
  const err = (where: string, message: string) => issues.push({ level: 'error', where, message });
  const warn = (where: string, message: string) => issues.push({ level: 'warning', where, message });

  // Metadados leves × conteúdo.
  if (PROJECT_STAGES.length !== project.stages.length) err('projeto meta', `meta.ts tem ${PROJECT_STAGES.length} etapas; o conteúdo tem ${project.stages.length}`);
  project.stages.forEach((s, i) => {
    const m = PROJECT_STAGES[i];
    const w = `projeto ${s.id}`;
    if (!m) return;
    for (const k of ['id', 'n', 'track', 'title', 'summary', 'minutes'] as const) {
      if (m[k] !== s[k]) err(w, `meta.ts diverge do conteúdo em "${k}" (${JSON.stringify(m[k])} ≠ ${JSON.stringify(s[k])})`);
    }
    if (m.parts.join(',') !== partsOf(s).join(',')) err(w, `meta.ts parts [${m.parts}] ≠ partes do conteúdo [${partsOf(s)}]`);
    if (s.n !== i + 1) err(w, `n deve ser ${i + 1}`);
    if (!SLUG_STAGE.test(s.id) || s.id !== `projeto-e${s.n}`) err(w, `id deve ser "projeto-e${s.n}"`);
    if (!opts.trackIds.includes(s.track)) err(w, `trilha "${s.track}" não existe`);
    if (!s.result && !s.questions && !s.text) err(w, 'etapa sem nenhuma parte verificável');
    for (const k of ['task', 'deliverables', 'acceptance', 'expected'] as const) if (s[k].length === 0 || s[k].some((x) => !x.trim())) err(w, `${k} vazio`);
    if (!s.builds.trim()) err(w, 'builds vazio');
  });
  const tracks = project.stages.map((s) => s.track);
  if (new Set(tracks).size !== tracks.length) err('projeto', 'duas etapas na mesma trilha');

  const seeds = validatorSeeds(opts.seeds ?? 12);
  for (const s of project.stages) {
    const w = `projeto ${s.id}`;
    const reported = new Set<string>();
    const once = (key: string, f: () => void) => { if (!reported.has(key)) { reported.add(key); f(); } };
    const stats: ProjectStats = { id: s.id, seeds: seeds.length, cases: 0, questions: 0, textChecks: 0 };
    const r = s.result;

    // Código: as 4 linguagens em todos os campos por linguagem.
    if (r) {
      const fields = { functionName: r.functionName, signature: r.signature, starter: r.starter, reference: r.reference, 'local.main': r.local.main } as const;
      for (const [name, v] of Object.entries(fields)) {
        if (!isPerLang(v)) { err(w, `${name} precisa ser por linguagem (JavaScript, Python, Java e C#)`); continue; }
        for (const l of LANGS) if (typeof v[l] !== 'string' || !v[l]!.trim()) err(w, `${name} sem ${LANG_INFO[l].label}`);
      }
      if (isPerLang(r.local.main)) for (const l of LANGS) if (!r.local.main[l]?.split('\n').some((x) => x.trim() === FUNCTION_SLOT)) err(w, `local.main (${LANG_INFO[l].label}) sem a linha ${FUNCTION_SLOT}`);
      if (isPerLang(r.functionName)) for (const l of LANGS) if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(r.functionName[l] ?? '')) err(w, `functionName inválido em ${LANG_INFO[l].label}`);
      const tagIds = r.tags.map((t) => t.id);
      if (tagIds.length < 3 || new Set(tagIds).size !== tagIds.length) err(w, 'result.tags precisa de ≥ 3 tipos, sem repetição');
      r.tags.forEach((t) => { if (!t.hint.trim()) err(w, `tag "${t.id}" sem dica`); });
      if (opts.runCode) { stats.referencePassed = 0; if (r.slowReference) stats.slowTimedOut = 0; }
    }
    if (s.text) {
      const t = s.text;
      if (t.rubric.length < 3 || t.rubric.length > 6) err(w, `text.rubric precisa de 3 a 6 critérios (tem ${t.rubric.length})`);
      if (t.checks.length < 2) err(w, 'text.checks precisa de ≥ 2 checagens');
      t.checks.forEach((c, i) => { if (!c.anyOf.length || c.anyOf.some((a) => !a.trim())) err(w, `text.checks[${i}] sem alternativas`); });
      if (t.passCriteria !== undefined && (t.passCriteria < 1 || t.passCriteria > t.rubric.length)) err(w, 'text.passCriteria fora de 1..rubric');
      if (!(t.minChars > 0)) err(w, 'text.minChars deve ser > 0');
      if (t.modelAnswer.length === 0) err(w, 'text.modelAnswer vazio');
    }
    if (s.questions && s.questions.passPercent !== undefined && (s.questions.passPercent <= 0 || s.questions.passPercent > 100)) err(w, 'questions.passPercent fora de 1..100');

    for (const seed of seeds) {
      const sw = `${w} semente ${seed}`;
      let p: MissionParams;
      try {
        p = paramsFor(s, seed);
      } catch (e) {
        err(sw, `params.generate lançou erro: ${String(e)}`);
        continue;
      }
      if (canon(p) !== canon(paramsFor(s, seed))) once('det', () => err(w, 'params.generate não é determinístico'));
      for (const [k, v] of Object.entries(p)) if (!(typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v)))) once(`pv${k}`, () => err(w, `parâmetro "${k}" não é texto nem número finito`));
      for (const sh of s.params.shown) if (!(sh.key in p)) once(`sk${sh.key}`, () => err(w, `params.shown usa "${sh.key}", que o gerador não produz`));

      // Todo modelo {chave} precisa existir nos parâmetros.
      const perLang = (v: unknown) => (isPerLang(v as never) ? Object.values(v as Record<string, string>) : [v as string]);
      const tpls: string[] = [
        ...s.task, ...s.deliverables, ...s.acceptance, ...s.expected, ...s.params.shown.map((x) => x.format ?? ''),
        ...(s.twist ? [s.twist.text] : []),
        ...(s.text ? [s.text.intro, ...s.text.modelAnswer, ...s.text.checks.flatMap((c) => [c.label, ...c.anyOf])] : []),
        ...(r ? [...perLang(r.starter), ...perLang(r.reference), ...perLang(r.local.main), ...r.local.input, ...r.local.output, ...(r.slowReference ? [r.slowReference] : [])] : []),
      ];
      for (const t of tpls) for (const k of templateKeys(t)) if (!(k in p)) once(`tk${k}`, () => err(w, `modelo usa "{${k}}", que o gerador não produz`));

      // Questões: em cada linguagem, estrutura válida (validador de conteúdo), numéricas finitas.
      if (s.questions) {
        const qs = s.questions.questions(p);
        stats.questions += qs.length;
        if (qs.length < 1 || qs.length > 10) once('qN', () => err(w, `questions precisa de 1 a 10 questões (tem ${qs.length})`));
        qs.forEach((q, i) => {
          if (q.type === 'aberta' || q.type === 'cenario') once(`qT${i}`, () => err(w, `questão ${i + 1}: use só objetivas (o texto da etapa é a parte escrita)`));
          if (q.type === 'numeric' && !(Number.isFinite(q.answer) && q.answer > 0)) once(`qA${i}${seed}`, () => err(sw, `questão ${i + 1}: resposta numérica inválida (${q.answer})`));
        });
        if (seeds.indexOf(seed) < 3) for (const i of checkQuestions(s, qs)) issues.push({ ...i, where: `${sw} ${i.where}` });
      }

      // Texto: a referência passa em todas as checagens automáticas.
      if (s.text) {
        const t = s.text;
        for (const lang of LANGS) {
          const lt = localize(t, lang);
          const model = lt.modelAnswer.map((x) => fill(x, p)).join('\n');
          const res = checkText(lt, p, model, localize(s.task, lang));
          stats.textChecks = res.length;
          const bad = res.filter((c) => !c.ok);
          if (bad.length) once(`txt${lang}`, () => err(sw, `[${LANG_INFO[lang].label}] o texto de referência falha em: ${bad.map((c) => c.label).join('; ')}`));
          const left = [model, ...lt.checks.map((c) => fill(c.label, p))].find((x) => x.includes('{{'));
          if (left) once(`mk${lang}`, () => err(w, `marcador de linguagem não resolvido: ${left.slice(0, 80)}`));
        }
      }

      if (!r) continue;
      // Testes: determinísticos, todos os tipos, argumentos válidos e JSON puro.
      const cases = r.tests(p, missionRng(s, seed, 'testes'));
      const again = r.tests(p, missionRng(s, seed, 'testes'));
      if (JSON.stringify(cases) !== JSON.stringify(again)) once('tdet', () => err(w, 'result.tests não é determinístico'));
      if (cases.length < 8 || cases.length > 60) once('tN', () => err(w, `result.tests gerou ${cases.length} casos (use 8 a 60)`));
      const tagIds = new Set(r.tags.map((t) => t.id));
      const present = new Set(cases.map((c) => c.tag));
      for (const t of tagIds) if (!present.has(t)) once(`tag${t}`, () => err(sw, `tipo de caso "${t}" ausente`));
      cases.forEach((c, i) => {
        if (!tagIds.has(c.tag)) once(`ut${c.tag}`, () => err(w, `caso com tag desconhecida "${c.tag}"`));
        const bad = r.validArgs(p, c.args);
        if (bad) once(`va${seed}${i}`, () => err(sw, `caso ${i + 1} (${c.tag}) inválido: ${bad}`));
        if (canon(JSON.parse(JSON.stringify(c.args))) !== canon(c.args)) once(`js${i}`, () => err(sw, `caso ${i + 1}: args não são JSON puro`));
      });
      stats.cases += cases.length;
      let suite;
      try {
        suite = hiddenSuite(s as ProjectStage & { result: NonNullable<ProjectStage['result']> }, seed, p, cases);
      } catch (e) {
        once(`solve${seed}`, () => err(sw, `result.solve lançou erro: ${String(e)}`));
        continue;
      }
      // Saída esperada reproduzível: o arquivo de entrada e as linhas esperadas são idênticos ao recalcular do zero.
      const input = buildLocalInput(r.local, p, cases);
      const expected = expectedLocalLines(r, p, cases);
      const p2 = paramsFor(s, seed);
      const cases2 = r.tests(p2, missionRng(s, seed, 'testes'));
      if (buildLocalInput(r.local, p2, cases2) !== input) once(`in${seed}`, () => err(sw, 'arquivo de entrada não é reproduzível pela semente'));
      if (expectedLocalLines(r, p2, cases2).join('\n') !== expected.join('\n')) once(`out${seed}`, () => err(sw, 'saída esperada não é reproduzível pela semente'));
      if (expected.some((l) => l.includes('\n') || l.trim() === '')) once(`el${seed}`, () => err(sw, 'linha de saída esperada vazia ou com quebra de linha'));
      if (input.split('\n').some((l) => l.includes('\r'))) once(`cr${seed}`, () => err(sw, 'entrada com \\r'));

      if (opts.runCode) {
        const timeout = r.timeoutMs ?? 2000;
        const fnName = resolve(r.functionName);
        const ref = opts.runCode(fill(resolve(r.reference), p), fnName, suite.args, timeout);
        const g = gradeMessages(ref.msgs, suite, ref.timedOut);
        stats.referencePassed! += g.passed;
        if (g.passed !== g.total) once(`ref${seed}`, () => err(sw, `a referência JS passou em ${g.passed}/${g.total} (falhou: ${g.failedTags.join(', ')}${g.message ? `; ${g.message}` : ''})`));
        if (r.slowReference && seeds.indexOf(seed) === 0) {
          const small = suite.args.map((_, i) => i).filter((i) => JSON.stringify(suite.args[i]).length <= SMALL_CASE_CHARS);
          const sub = { args: small.map((i) => suite.args[i]), tags: small.map((i) => suite.tags[i]), expected: small.map((i) => suite.expected[i]) };
          const slow = fill(r.slowReference, p);
          const rs = opts.runCode(slow, fnName, sub.args, timeout);
          const gs = gradeMessages(rs.msgs, sub, rs.timedOut);
          if (gs.status !== 'ok' || gs.passed !== gs.total) err(sw, `slowReference errou casos pequenos (${gs.passed}/${gs.total}; ${gs.failedTags.join(', ')})`);
          const rf = opts.runCode(slow, fnName, suite.args, timeout);
          if (rf.timedOut) stats.slowTimedOut! += 1;
          else err(sw, `slowReference terminou dentro de ${timeout} ms: o caso grande não cobra a complexidade`);
        }
      }
    }
    opts.onStats?.(stats);
  }
  if (issues.length === 0 && project.stages.length < 7) warn('projeto', `só ${project.stages.length} etapas`);
  return issues;
}

/** Estrutura das questões pelo validador de conteúdo (contrato de linguagens + as 4 linguagens). */
function checkQuestions(s: ProjectStage, qs: Question[]): Issue[] {
  const d = {
    id: 'projeto',
    title: 'Projeto final',
    tagline: 'projeto',
    color: 'violet',
    icon: 'rocket',
    phases: [{ id: 'projeto-f1', title: s.title, summary: s.summary, status: 'em-breve', lessons: [], challenge: { title: s.title, intro: 'x', questions: qs } }],
  } as Discipline;
  return validateContent([d]).filter((i) => i.level === 'error');
}

/** Linguagens em que o código de uma etapa existe (para relatórios). */
export function stageLangs(s: ProjectStage): CodeLang[] {
  return s.result && isPerLang(s.result.reference) ? LANGS.filter((l) => (s.result!.reference as Record<string, string>)[l]) : [];
}
