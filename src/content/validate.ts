/**
 * Validação estrutural do conteúdo. Função pura (sem DOM, sem CSS) para rodar
 * tanto no navegador (modo dev) quanto em `npm run validate` (Node/tsx).
 */
import type { AiMission, CodeLang, Discipline, MissionCodeResult, MissionParams, Question, Visual } from './types';
import { LANG_INFO, localize, resolve } from '../lib/langs';
import { langContractIssues } from './langCheck';
import { passCriteriaOf, scenarioRange } from '../lib/exercises';
import { isCorrect, type AnswerValue } from '../lib/text';
import {
  buildContext, canon, fill, gradeMessages, hiddenSuite, missionRng, paramsFor, templateKeys, validatorSeeds,
  type HarnessMessage, type HiddenSuite,
} from '../lib/missions';

export type Issue = { level: 'error' | 'warning'; where: string; message: string };

/** Executa o harness (`HARNESS_SOURCE`) num ambiente isolado com tempo limite. */
export type CodeRunner = (code: string, fnName: string, cases: unknown[][], timeoutMs: number) => { msgs: HarnessMessage[]; timedOut: boolean };

/** Resumo das invariantes de uma missão (impresso por `npm run validate`). */
export type MissionStats = {
  id: string;
  kind: 'code' | 'design';
  seeds: number;
  distinctParams: number;
  /** Testes ocultos somados em todas as sementes (código) ou questões de resultado (design). */
  cases: number;
  /** Casos em que a referência passou (código; `undefined` sem runner). */
  referencePassed?: number;
  /** Sementes em que a resposta plantada da IA FALHOU no resultado verificado. */
  aiFailedSeeds?: number;
  plantedErrors: number;
  twists: number;
  /** Sementes em que `slowReference` estourou o tempo (código com solução lenta declarada). */
  slowTimedOut?: number;
  /** Sementes em que `slowReference` foi rodada. */
  slowSeeds?: number;
};

/** Caso "pequeno" (rodado antes, sem o custo do caso gigante de desempenho): JSON até este tamanho. */
const SMALL_CASE_CHARS = 50_000;
/** Em quantas sementes a solução lenta (`slowReference`) é conferida (cada uma paga o timeout). */
const SLOW_SEEDS = 2;

/**
 * Mesmo veredito que comparar `canon(JSON.parse(JSON.stringify(v)))` com `canon(v)`, sem serializar duas vezes
 * (os casos de desempenho têm megabytes): só texto, booleano, null, número finito, arrays sem buracos e
 * objetos sem `toJSON`, sem ciclos.
 */
function isPureJson(v: unknown, stack: object[] = []): boolean {
  if (v === null) return true;
  switch (typeof v) {
    case 'string':
    case 'boolean':
      return true;
    case 'number':
      return Number.isFinite(v);
    case 'object':
      break;
    default:
      return false;
  }
  const o = v as Record<string, unknown>;
  if (stack.includes(o) || typeof o.toJSON === 'function') return false;
  stack.push(o);
  let ok = true;
  if (Array.isArray(o)) {
    for (let i = 0; ok && i < o.length; i++) ok = i in o && isPureJson(o[i], stack);
  } else {
    for (const k of Object.keys(o)) if (!(ok = isPureJson(o[k], stack))) break;
  }
  stack.pop();
  return ok;
}

function subSuite(s: HiddenSuite, keep: (i: number) => boolean): HiddenSuite {
  const idx = s.args.map((_, i) => i).filter(keep);
  return { args: idx.map((i) => s.args[i]), tags: idx.map((i) => s.tags[i]), expected: idx.map((i) => s.expected[i]) };
}

export type ValidateOptions = {
  /** Nomes de ícone válidos. Se omitido, ícones não são conferidos. */
  iconNames?: readonly string[];
  /** Executor de código das missões. Sem ele, as invariantes que RODAM código são puladas. */
  runCode?: CodeRunner;
  /** Nº de sementes percorridas por missão. Padrão: 24. */
  missionSeeds?: number;
  /** Recebe o resumo de cada missão validada. */
  onMissionStats?: (s: MissionStats) => void;
  /**
   * Se dado, só estas missões percorrem as sementes (as outras ficam nas checagens estáticas e não emitem
   * resumo). Serve para dividir o trabalho entre threads: cada missão é percorrida em exatamente uma delas.
   */
  seedMissions?: ReadonlySet<string>;
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function countLines(code: string): number {
  return code.replace(/\n+$/, '').split('\n').length;
}

/**
 * Valida o conteúdo: o contrato de linguagens (no conteúdo cru) e as checagens estruturais em CADA
 * linguagem (o conteúdo resolvido por `localize`). As missões percorrem as sementes e rodam código só em
 * JavaScript; nas outras linguagens ficam as checagens estáticas. Problemas que só aparecem numa
 * linguagem vêm prefixados com ela (ex.: `[Python] pensamento-f1 …`).
 */
export function validateContent(disciplines: Discipline[], opts: ValidateOptions = {}): Issue[] {
  const issues: Issue[] = [...langContractIssues(disciplines)];
  const key = (i: Issue) => `${i.level}|${i.where}|${i.message}`;
  const base = validateResolved(disciplines.map((d) => localize(d, 'javascript')), opts);
  issues.push(...base);
  const seen = new Set(base.map(key));
  for (const lang of ['python', 'java', 'csharp'] as CodeLang[]) {
    const more = validateResolved(disciplines.map((d) => localize(d, lang)), { iconNames: opts.iconNames, seedMissions: new Set() });
    for (const i of more) {
      if (seen.has(key(i))) continue;
      seen.add(key(i));
      issues.push({ ...i, where: `[${LANG_INFO[lang].label}] ${i.where}` });
    }
  }
  return issues;
}

/** Checagens estruturais de um conteúdo JÁ resolvido numa linguagem (`localize`). */
function validateResolved(disciplines: Discipline[], opts: ValidateOptions = {}): Issue[] {
  const issues: Issue[] = [];
  const err = (where: string, message: string) => issues.push({ level: 'error', where, message });
  const warn = (where: string, message: string) => issues.push({ level: 'warning', where, message });
  const icons = opts.iconNames ? new Set(opts.iconNames) : null;
  const checkIcon = (where: string, name: string | undefined) => {
    if (name && icons && !icons.has(name)) {
      warn(where, `ícone "${name}" não está em src/ui/icons.ts (vai usar o ícone genérico)`);
    }
  };

  const seenDisc = new Set<string>();
  const seenPhase = new Set<string>();
  const seenLesson = new Map<string, string>();

  const checkQuestion = (where: string, q: Question) => {
    if (!q.prompt?.trim()) err(where, 'prompt vazio');
    if (!q.explanation?.trim()) err(where, 'explanation vazia');
    switch (q.type) {
      case 'mcq':
        if (q.options.length < 2) err(where, 'mcq precisa de ≥ 2 opções');
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) {
          err(where, `answer ${q.answer} fora do intervalo 0..${q.options.length - 1}`);
        }
        if (new Set(q.options).size !== q.options.length) err(where, 'opções repetidas');
        break;
      case 'multi':
        if (q.options.length < 3) err(where, 'multi precisa de ≥ 3 opções');
        if (q.answers.length === 0) err(where, 'multi precisa de ≥ 1 resposta');
        if (new Set(q.answers).size !== q.answers.length) err(where, 'answers repetidas');
        for (const a of q.answers) {
          if (!Number.isInteger(a) || a < 0 || a >= q.options.length) {
            err(where, `answer ${a} fora do intervalo 0..${q.options.length - 1}`);
          }
        }
        if (new Set(q.options).size !== q.options.length) err(where, 'opções repetidas');
        break;
      case 'output':
        if (!resolve(q.code)?.trim()) err(where, 'output precisa de code');
        if (!resolve(q.answer)?.trim()) err(where, 'output precisa de answer');
        break;
      case 'order':
        if (q.items.length < 2) err(where, 'order precisa de ≥ 2 itens');
        if (q.items.length > 7) warn(where, 'order com mais de 7 itens fica cansativo');
        if (new Set(q.items).size !== q.items.length) err(where, 'order com itens repetidos');
        break;
      case 'numeric':
        if (!Number.isFinite(q.answer)) err(where, 'numeric answer não é número finito');
        if (q.tolerancePercent !== undefined && (q.tolerancePercent < 0 || q.tolerancePercent > 100)) {
          err(where, 'tolerancePercent deve estar entre 0 e 100');
        }
        break;
      case 'bugline': {
        const n = countLines(resolve(q.code));
        const ans = resolve(q.answer);
        if (!Number.isInteger(ans) || ans < 1 || ans > n) {
          err(where, `bugline answer ${ans} fora de 1..${n}`);
        } else if (!resolve(q.code).replace(/\n+$/, '').split('\n')[ans - 1].trim()) {
          err(where, `bugline answer ${ans} aponta para uma linha vazia`);
        }
        break;
      }
      case 'aberta': {
        const n = q.rubric?.length ?? 0;
        if (n < 3 || n > 6) err(where, `aberta precisa de 3 a 6 critérios na rubric (tem ${n})`);
        q.rubric?.forEach((r, i) => {
          if (!r.criterion?.trim()) err(where, `aberta: critério ${i + 1} vazio`);
        });
        if (new Set(q.rubric?.map((r) => r.criterion)).size !== n) err(where, 'aberta: critérios repetidos');
        if (!q.modelAnswer?.length || q.modelAnswer.every((p) => !p.trim())) err(where, 'aberta precisa de modelAnswer');
        if (q.minChars !== undefined && (!Number.isInteger(q.minChars) || q.minChars < 1)) err(where, 'minChars deve ser inteiro ≥ 1');
        if (q.passCriteria !== undefined && (!Number.isInteger(q.passCriteria) || q.passCriteria < 1 || q.passCriteria > n)) {
          err(where, `passCriteria ${q.passCriteria} fora de 1..${n}`);
        }
        if (q.passCriteria === undefined && n > 0 && passCriteriaOf(q) > n) err(where, 'passCriteria padrão maior que nº de critérios');
        break;
      }
      case 'cenario': {
        const ids = Object.keys(q.nodes ?? {});
        if (!q.nodes?.[q.start]) {
          err(where, `cenario: start "${q.start}" não existe em nodes`);
          break;
        }
        let structural = false;
        for (const id of ids) {
          const nd = q.nodes[id];
          const nw = `${where} nó ${id}`;
          if (!nd.text?.length || nd.text.every((t) => !t.trim())) err(nw, 'cenario: nó sem text');
          if (nd.visual) checkVisual(nw, nd.visual);
          const hasChoices = !!nd.choices && nd.choices.length > 0;
          if (hasChoices && nd.ending) {
            err(nw, 'cenario: nó tem choices E ending (use só um)');
            structural = true;
          }
          if (!hasChoices && !nd.ending) {
            err(nw, 'cenario: nó sem saída (sem choices nem ending)');
            structural = true;
          }
          if (nd.ending) {
            if (!nd.ending.title?.trim() || !nd.ending.text?.trim()) err(nw, 'cenario: ending sem title/text');
            if (!['ok', 'warn', 'bad'].includes(nd.ending.tone)) err(nw, `cenario: ending.tone inválido "${nd.ending.tone}"`);
          }
          if (hasChoices) {
            if (nd.choices!.length === 1) warn(nw, 'cenario: nó de decisão com 1 opção só');
            if (nd.choices!.length > 4) warn(nw, 'cenario: mais de 4 opções num nó fica cansativo');
            if (new Set(nd.choices!.map((c) => c.label)).size !== nd.choices!.length) err(nw, 'cenario: opções repetidas');
            nd.choices!.forEach((c, ci) => {
              if (!q.nodes[c.next]) {
                err(nw, `cenario: opção ${ci + 1} aponta para nó inexistente "${c.next}"`);
                structural = true;
              }
              if (!Number.isInteger(c.points) || c.points < 0 || c.points > 3) err(nw, `cenario: opção ${ci + 1} com points ${c.points} (use inteiro 0..3)`);
              if (!c.feedback?.trim()) err(nw, `cenario: opção ${ci + 1} sem feedback`);
              if (!c.label?.trim()) err(nw, `cenario: opção ${ci + 1} sem label`);
            });
          }
        }
        if (structural) break;
        // Ciclos (DFS a partir de start) e alcançabilidade.
        const color = new Map<string, 1 | 2>();
        let cycle = null as string | null;
        const dfs = (id: string) => {
          if (cycle) return;
          color.set(id, 1);
          for (const c of q.nodes[id].choices ?? []) {
            const st = color.get(c.next);
            if (st === 1) { cycle = `${id} → ${c.next}`; return; }
            if (!st) dfs(c.next);
          }
          color.set(id, 2);
        };
        dfs(q.start);
        if (cycle) {
          err(where, `cenario: ciclo (${cycle}); todo caminho precisa terminar num ending`);
          break;
        }
        const unreachable = ids.filter((id) => !color.has(id));
        if (unreachable.length) warn(where, `cenario: nós inalcançáveis: ${unreachable.join(', ')}`);
        if (q.nodes[q.start].ending) err(where, 'cenario: start já é um desfecho (sem decisões)');
        const endings = [...color.keys()].filter((id) => q.nodes[id].ending);
        if (endings.length < 2) warn(where, `cenario com ${endings.length} desfecho(s) alcançável(is); recomendado ≥ 2`);
        const r = scenarioRange(q);
        if (!Number.isFinite(q.passPoints)) err(where, 'cenario: passPoints não é número');
        else {
          if (q.passPoints > r.best) err(where, `cenario: passPoints ${q.passPoints} > melhor pontuação alcançável (${r.best})`);
          if (q.passPoints <= r.worst) err(where, `cenario: passPoints ${q.passPoints} ≤ pior pontuação alcançável (${r.worst}); errar tudo passaria`);
        }
        if (r.maxDecisions < 4 || r.maxDecisions > 7) warn(where, `cenario: caminho mais longo tem ${r.maxDecisions} decisões; recomendado 4–7`);
        break;
      }
      default: {
        const t: never = q;
        err(where, `tipo de questão desconhecido: ${(t as { type: string }).type}`);
      }
    }
  };

  const checkVisual = (where: string, v: Visual) => {
    switch (v.type) {
      case 'flow': {
        const ids = new Set<string>();
        for (const n of v.nodes) {
          if (ids.has(n.id)) err(where, `flow: nó duplicado "${n.id}"`);
          ids.add(n.id);
          if (n.x < 0 || n.x > 100 || n.y < 0 || n.y > 100) err(where, `flow: nó "${n.id}" fora da grade 0–100`);
          checkIcon(`${where} nó ${n.id}`, n.icon);
        }
        const edgeKeys = new Set<string>();
        for (const e of v.edges) {
          if (!ids.has(e.from)) err(where, `flow: aresta de nó inexistente "${e.from}"`);
          if (!ids.has(e.to)) err(where, `flow: aresta para nó inexistente "${e.to}"`);
          edgeKeys.add(`${e.from}>${e.to}`);
        }
        for (const id of v.activeNodes ?? []) if (!ids.has(id)) err(where, `flow: activeNodes com nó inexistente "${id}"`);
        for (const k of v.activeEdges ?? []) if (!edgeKeys.has(k)) err(where, `flow: activeEdges com aresta inexistente "${k}"`);
        for (const p of v.packets ?? []) if (!edgeKeys.has(p.edge)) err(where, `flow: packet em aresta inexistente "${p.edge}"`);
        for (const b of v.badges ?? []) if (!ids.has(b.node)) err(where, `flow: badge em nó inexistente "${b.node}"`);
        break;
      }
      case 'code': {
        const n = countLines(resolve(v.code));
        for (const h of resolve(v.highlight ?? [])) {
          if (!Number.isInteger(h) || h < 1 || h > n) err(where, `code: highlight ${h} fora de 1..${n}`);
        }
        if (n > 22) warn(where, `code com ${n} linhas pode não caber no palco`);
        break;
      }
      case 'array': {
        const rows = [{ cells: v.cells, pointers: v.pointers }, ...(v.rows ?? [])];
        rows.forEach((r, ri) => {
          for (const p of r.pointers ?? []) {
            if (p.index < 0 || p.index >= r.cells.length) err(where, `array: ponteiro "${p.label}" fora da fileira ${ri}`);
          }
          if (r.cells.length > 14) warn(where, 'array com mais de 14 células pode não caber');
        });
        break;
      }
      case 'chart':
      case 'metrics': {
        const c = v.type === 'chart' ? v : v.chart;
        if (!c) break;
        if (c.series.length === 0) err(where, 'chart sem séries');
        for (const s of c.series) {
          if (!s.points && !s.values) err(where, `chart: série "${s.name}" sem points nem values`);
          if (s.values && !c.categories) err(where, `chart: série "${s.name}" usa values mas não há categories`);
          if (s.values && c.categories && s.values.length !== c.categories.length) {
            err(where, `chart: série "${s.name}" tem ${s.values.length} valores para ${c.categories.length} categorias`);
          }
        }
        break;
      }
      case 'timeline':
        for (const l of v.lanes) for (const s of l.segments) {
          if (!(s.start < s.end)) err(where, `timeline: segmento "${s.label}" com start ≥ end`);
        }
        break;
      case 'table':
        v.rows.forEach((r, i) => {
          if (r.length !== v.columns.length) err(where, `table: linha ${i} tem ${r.length} células para ${v.columns.length} colunas`);
        });
        for (const i of v.highlightRows ?? []) if (i < 0 || i >= v.rows.length) err(where, `table: highlightRows ${i} inválido`);
        for (const i of v.highlightCols ?? []) if (i < 0 || i >= v.columns.length) err(where, `table: highlightCols ${i} inválido`);
        break;
      case 'tree': {
        const ids = new Set(v.nodes.map((n) => n.id));
        if (ids.size !== v.nodes.length) err(where, 'tree: ids repetidos');
        const roots = v.nodes.filter((n) => !n.parent);
        if (roots.length !== 1) err(where, `tree: precisa de exatamente 1 raiz (tem ${roots.length})`);
        for (const n of v.nodes) if (n.parent && !ids.has(n.parent)) err(where, `tree: pai inexistente "${n.parent}"`);
        break;
      }
      case 'compare':
      case 'logs':
      case 'io':
        break;
      default: {
        const t: never = v;
        err(where, `tipo de visual desconhecido: ${(t as { type: string }).type}`);
      }
    }
  };

  const checkRubric = (where: string, rubric: { criterion: string }[] | undefined) => {
    const n = rubric?.length ?? 0;
    if (n < 3 || n > 6) err(where, `rubrica precisa de 3 a 6 critérios (tem ${n})`);
    if (rubric && new Set(rubric.map((r) => r.criterion)).size !== n) err(where, 'rubrica com critérios repetidos');
    rubric?.forEach((r, i) => { if (!r.criterion?.trim()) err(where, `critério ${i + 1} vazio`); });
  };

  /** Invariantes da "Missão com IA" (rodam o gerador para várias sementes). */
  const checkMission = (d: Discipline, m: AiMission) => {
    const mw = `missão ${m.id}`;
    if (m.id !== `${d.id}-missao`) err(mw, `id deve ser "${d.id}-missao"`);
    if (!m.title?.trim() || !m.summary?.trim()) err(mw, 'title/summary vazios');
    if (!(m.minutes > 0)) err(mw, 'minutes deve ser > 0');
    if (m.passPercent !== undefined && (m.passPercent <= 0 || m.passPercent > 100)) err(mw, 'passPercent deve estar em 1..100');
    if (m.weights) {
      const ws = Object.values(m.weights);
      if (ws.some((w) => !(Number.isFinite(w) && w! >= 0))) err(mw, 'weights precisam ser números ≥ 0');
    }
    if (m.brief.length === 0) err(mw, 'brief vazio');
    checkRubric(`${mw} prompt`, m.prompt.rubric);
    if (m.prompt.checks.length < 2) err(mw, 'prompt.checks precisa de ≥ 2 checagens');
    m.prompt.checks.forEach((c, i) => { if (!c.anyOf.length || c.anyOf.some((a) => !a.trim())) err(mw, `prompt.checks[${i}] sem alternativas`); });
    if (m.prompt.minChars !== undefined && !(Number.isInteger(m.prompt.minChars) && m.prompt.minChars > 0)) err(mw, 'prompt.minChars deve ser inteiro > 0');

    const shownKeys = new Set(m.params.shown.map((s) => s.key));
    if (shownKeys.size !== m.params.shown.length) err(mw, 'params.shown com chaves repetidas');
    // Contexto copiável: só chaves mostradas (as da lista `shown` e as que os formatos delas exibem);
    // as internas podem ser gabarito.
    const publicKeys = new Set([...shownKeys, ...m.params.shown.flatMap((s) => templateKeys(s.format ?? ''))]);
    for (const t of [...m.brief, m.deliverable]) {
      for (const k of templateKeys(t)) if (!publicKeys.has(k)) err(mw, `brief/deliverable usa a chave interna "{${k}}" (vazaria no "Copiar contexto")`);
    }

    const ai = m.aiAnswer;
    const aiLines = resolve(ai.lines);
    const nLines = aiLines.length;
    if (nLines < 4 || nLines > 30) err(mw, `aiAnswer com ${nLines} linhas (use 4 a 30)`);
    if (ai.errors.length < 2 || ai.errors.length > 6) err(mw, `aiAnswer precisa de 2 a 6 erros plantados (tem ${ai.errors.length})`);
    const errLines = ai.errors.map((e) => resolve(e.line));
    if (new Set(errLines).size !== errLines.length) err(mw, 'aiAnswer: dois erros na mesma linha');
    ai.errors.forEach((e) => {
      const line = resolve(e.line);
      if (!Number.isInteger(line) || line < 1 || line > nLines) err(mw, `aiAnswer: erro plantado na linha ${line}, que não existe (1..${nLines})`);
      else if (!aiLines[line - 1].trim()) err(mw, `aiAnswer: erro plantado na linha ${line}, que está vazia`);
      if (!e.why?.trim()) err(mw, `aiAnswer: erro da linha ${line} sem "why"`);
    });

    if (m.twists.length < 2 || m.twists.length > 4) err(mw, `twists precisa de 2 a 4 curvas (tem ${m.twists.length})`);
    if (new Set(m.twists.map((t) => t.id)).size !== m.twists.length) err(mw, 'twists com ids repetidos');
    m.twists.forEach((t) => { if (!SLUG.test(t.id)) err(mw, `twist "${t.id}" com id inválido`); });

    if (m.teachBack.type !== 'aberta') err(mw, 'teachBack precisa ser uma questão aberta');
    else checkQuestion(`${mw} teach-back`, m.teachBack);

    const code = m.result.kind === 'code' ? (m.result as MissionCodeResult) : undefined;
    if (code) {
      if (ai.lang !== 'js') warn(mw, 'missão de código com aiAnswer em texto: a resposta plantada não será rodada');
      const tagIds = code.tags.map((t) => t.id);
      if (code.tags.length < 3) err(mw, 'result.tags precisa de ≥ 3 tipos de caso');
      if (new Set(tagIds).size !== tagIds.length) err(mw, 'result.tags com ids repetidos');
      code.tags.forEach((t) => { if (!t.hint?.trim()) err(mw, `tag "${t.id}" sem dica`); });
      const fnName = resolve(code.functionName);
      if (!/^[A-Za-z_$][\w$]*$/.test(fnName)) err(mw, `functionName inválido "${fnName}"`);
    }

    if (opts.seedMissions && !opts.seedMissions.has(m.id)) return;
    const seeds = validatorSeeds(opts.missionSeeds ?? 24);
    const distinct = new Set<string>();
    const stats: MissionStats = {
      id: m.id, kind: m.result.kind, seeds: seeds.length, distinctParams: 0, cases: 0,
      plantedErrors: ai.errors.length, twists: m.twists.length,
    };
    if (code && opts.runCode) { stats.referencePassed = 0; stats.aiFailedSeeds = 0; }
    if (code?.slowReference && opts.runCode) { stats.slowTimedOut = 0; stats.slowSeeds = Math.min(SLOW_SEEDS, seeds.length); }
    if (!code) stats.aiFailedSeeds = 0;
    const reported = new Set<string>();
    const once = (key: string, f: () => void) => { if (!reported.has(key)) { reported.add(key); f(); } };

    for (const seed of seeds) {
      const sw = `${mw} semente ${seed}`;
      let p: MissionParams;
      try {
        p = paramsFor(m, seed);
      } catch (e) {
        err(sw, `params.generate lançou erro: ${String(e)}`);
        continue;
      }
      // Semente determinística: gerar de novo dá o mesmo.
      if (canon(p) !== canon(paramsFor(m, seed))) once('det', () => err(mw, 'params.generate não é determinístico para a mesma semente'));
      distinct.add(canon(p));
      for (const [k, v] of Object.entries(p)) {
        if (!(typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v)))) once(`pv${k}`, () => err(mw, `parâmetro "${k}" não é texto nem número finito`));
      }
      for (const k of shownKeys) if (!(k in p)) once(`sk${k}`, () => err(mw, `params.shown usa "${k}", que o gerador não produz`));
      const tpls = [
        ...m.brief, m.deliverable, ai.intro, ...aiLines, ...ai.errors.map((e) => e.why), ...m.twists.map((t) => t.text),
        ...m.prompt.checks.flatMap((c) => [c.label, ...c.anyOf]),
        ...(code ? [resolve(code.starter), resolve(code.reference), ...(code.slowReference ? [code.slowReference] : [])] : []),
      ];
      for (const t of tpls) for (const k of templateKeys(t)) if (!(k in p)) once(`tk${k}`, () => err(mw, `modelo usa "{${k}}", que o gerador não produz`));

      // Planejamento: objetivas válidas.
      const plan = m.plan.questions(p);
      if (plan.length < 3 || plan.length > 6) once('planN', () => err(mw, `plan precisa de 3 a 6 questões (tem ${plan.length})`));
      plan.forEach((q, i) => {
        if (q.type === 'aberta' || q.type === 'cenario') once(`planT${i}`, () => err(mw, `plan q${i + 1}: use só questões objetivas`));
        checkQuestion(`${sw} plan q${i + 1}`, q);
      });

      // Revisão: correções válidas.
      ai.errors.forEach((e) => {
        const q = e.fix(p);
        if (q.type !== 'mcq') once(`fix${e.line}`, () => err(mw, `fix da linha ${e.line} precisa ser mcq`));
        checkQuestion(`${sw} correção da linha ${e.line}`, q);
      });

      // Curvas: objetivas + exatamente uma aberta curta.
      for (const t of m.twists) {
        const qs = t.questions(p);
        const open = qs.filter((q) => q.type === 'aberta').length;
        if (open !== 1) once(`tw1${t.id}`, () => err(mw, `curva "${t.id}" precisa de exatamente 1 aberta (tem ${open})`));
        if (qs.length - open < 1) once(`tw2${t.id}`, () => err(mw, `curva "${t.id}" precisa de ≥ 1 questão objetiva`));
        qs.forEach((q, i) => checkQuestion(`${sw} curva ${t.id} q${i + 1}`, q));
      }

      // Contexto copiável: não contém linhas da referência nem da resposta plantada.
      const ctx = buildContext(m, p, seed);
      const leak = [
        ...(code ? fill(resolve(code.reference), p).split('\n') : []),
        ...(code?.slowReference ? fill(code.slowReference, p).split('\n') : []),
        ...aiLines.map((l) => fill(l, p)),
      ]
        .map((l) => l.trim())
        .filter((l) => l.length >= 16)
        .find((l) => ctx.includes(l));
      if (leak) once('leak', () => err(mw, `"Copiar contexto" contém uma linha da referência/resposta plantada: "${leak}"`));

      if (code) {
        const cases = code.tests(p, missionRng(m, seed, 'testes'));
        const again = code.tests(p, missionRng(m, seed, 'testes'));
        // Com tudo em JSON puro, comparar o JSON (nativo, rápido) é tão estrito quanto `canon`.
        const pure = cases.map((c) => isPureJson(c.args));
        const same = pure.every(Boolean) && again.every((c) => isPureJson(c.args)) ? JSON.stringify(cases) === JSON.stringify(again) : canon(cases) === canon(again);
        if (!same) once('tdet', () => err(mw, 'result.tests não é determinístico para a mesma semente'));
        if (cases.length < 8 || cases.length > 60) once('tN', () => err(mw, `result.tests gerou ${cases.length} casos (use 8 a 60)`));
        const tagIds = new Set(code.tags.map((t) => t.id));
        const present = new Set(cases.map((c) => c.tag));
        for (const t of tagIds) if (!present.has(t)) once(`tag${t}`, () => err(mw, `tipo de caso "${t}" ausente nos testes da semente ${seed}`));
        cases.forEach((c, i) => {
          if (!tagIds.has(c.tag)) once(`ut${c.tag}`, () => err(mw, `caso com tag desconhecida "${c.tag}"`));
          const bad = code.validArgs(p, c.args);
          if (bad) once(`va${i}`, () => err(sw, `caso ${i + 1} (${c.tag}) inválido: ${bad}`));
          if (!pure[i]) once(`js${i}`, () => err(sw, `caso ${i + 1}: args não são JSON puro`));
        });
        stats.cases += cases.length;
        let suite;
        try {
          suite = hiddenSuite(m as AiMission & { result: MissionCodeResult }, seed, p, cases);
        } catch (e) {
          once('solve', () => err(sw, `result.solve lançou erro: ${String(e)}`));
          continue;
        }
        if (opts.runCode) {
          const timeout = code.timeoutMs ?? 2000;
          const fnName = resolve(code.functionName);
          const ref = opts.runCode(fill(resolve(code.reference), p), fnName, suite.args, timeout);
          const g = gradeMessages(ref.msgs, suite, ref.timedOut);
          stats.referencePassed! += g.passed;
          if (g.passed !== g.total) {
            once(`ref${seed}`, () => err(sw, `a solução de referência passou em ${g.passed}/${g.total} (falhou: ${g.failedTags.join(', ')}${g.message ? `; ${g.message}` : ''})`));
          }
          // Casos pequenos (sem os gigantes de desempenho): rodam rápido mesmo com código O(n²).
          const small = subSuite(suite, (i) => JSON.stringify(suite.args[i]).length <= SMALL_CASE_CHARS);
          if (ai.lang === 'js') {
            const aiCode = aiLines.map((l) => fill(l, p)).join('\n');
            // 1º os casos pequenos: se a IA já erra (saída errada ou exceção, sem estourar o tempo), a
            // invariante "compila e falha" está provada sem pagar o timeout do caso grande. Senão,
            // a suíte completa com o tempo cheio decide, como antes.
            const runS = opts.runCode(aiCode, fnName, small.args, timeout);
            let ga = gradeMessages(runS.msgs, small, runS.timedOut);
            if (ga.status !== 'compile' && (ga.status === 'timeout' || ga.passed === ga.total)) {
              const run = opts.runCode(aiCode, fnName, suite.args, timeout);
              ga = gradeMessages(run.msgs, suite, run.timedOut);
            }
            if (ga.status === 'compile') once('aiCompile', () => err(mw, `a resposta plantada da IA nem compila (${ga.message}); ela deve rodar e falhar nos testes`));
            if (ga.passed < ga.total) stats.aiFailedSeeds! += 1;
            else once(`ai${seed}`, () => err(sw, 'a resposta plantada da IA passou em todos os testes ocultos (ela precisa FALHAR)'));
          }
          // Solução correta mas lenta: acerta os casos pequenos e estoura o tempo na suíte completa.
          if (code.slowReference && seeds.indexOf(seed) < SLOW_SEEDS) {
            const slowCode = fill(code.slowReference, p);
            const rs = opts.runCode(slowCode, fnName, small.args, timeout);
            const gs = gradeMessages(rs.msgs, small, rs.timedOut);
            if (gs.status !== 'ok' || gs.passed !== gs.total) {
              once(`slowS${seed}`, () => err(sw, `slowReference errou casos pequenos (${gs.passed}/${gs.total}; ${gs.failedTags.join(', ')}${gs.message ? `; ${gs.message}` : ''}): ela precisa ser correta`));
            }
            const rf = opts.runCode(slowCode, fnName, suite.args, timeout);
            const gf = gradeMessages(rf.msgs, suite, rf.timedOut);
            if (gf.status === 'timeout') stats.slowTimedOut = (stats.slowTimedOut ?? 0) + 1;
            else once(`slowF${seed}`, () => err(sw, `slowReference terminou dentro de ${timeout} ms (${gf.passed}/${gf.total}): o teste grande não cobra a complexidade`));
          }
        }
      } else if (m.result.kind === 'design') {
        const r = m.result;
        if (r.passPercent !== undefined && (r.passPercent <= 0 || r.passPercent > 100)) once('rpp', () => err(mw, 'result.passPercent deve estar em 1..100'));
        const qs = r.questions(p);
        if (qs.length < 3 || qs.length > 10) once('rqN', () => err(mw, `result.questions precisa de 3 a 10 questões (tem ${qs.length})`));
        qs.forEach((q, i) => {
          if (q.type === 'aberta' || q.type === 'cenario') once(`rq${i}`, () => err(mw, `result q${i + 1}: use só questões objetivas`));
          checkQuestion(`${sw} resultado q${i + 1}`, q);
        });
        stats.cases += qs.length;
        const att = r.aiAttempt(p);
        if (att.length !== qs.length) once('attN', () => err(mw, `aiAttempt tem ${att.length} respostas para ${qs.length} questões`));
        else if (qs.some((q, i) => !isCorrect(q, att[i] as AnswerValue))) stats.aiFailedSeeds! += 1;
        else once(`ai${seed}`, () => err(sw, 'a resposta plantada da IA acerta todo o resultado verificado (ela precisa FALHAR)'));
      }
    }
    stats.distinctParams = distinct.size;
    if (distinct.size < Math.min(4, seeds.length)) warn(mw, `só ${distinct.size} conjuntos de parâmetros diferentes em ${seeds.length} sementes`);
    opts.onMissionStats?.(stats);
  };

  for (const d of disciplines) {
    const dw = `disciplina ${d.id}`;
    if (d.mission) checkMission(d, d.mission);
    if (!SLUG.test(d.id)) err(dw, 'id inválido (use slug a-z0-9-)');
    if (seenDisc.has(d.id)) err(dw, 'id de disciplina duplicado');
    seenDisc.add(d.id);
    checkIcon(dw, d.icon);
    if (d.level !== undefined && !['base', 'senior', 'staff', 'transversal'].includes(d.level)) err(dw, `level inválido "${d.level}"`);
    if (d.phases.length === 0) warn(dw, 'disciplina sem fases');

    for (const p of d.phases) {
      const pw = `fase ${p.id}`;
      if (!SLUG.test(p.id)) err(pw, 'id inválido');
      if (seenPhase.has(p.id)) err(pw, 'id de fase duplicado');
      seenPhase.add(p.id);
      if (!p.id.startsWith(`${d.id}-`)) warn(pw, `id deveria começar com "${d.id}-"`);
      const ready = (p.status ?? 'pronto') === 'pronto';

      if (ready) {
        if (p.lessons.length === 0) err(pw, 'fase pronta precisa de ≥ 1 lição');
        if (!p.challenge) err(pw, 'fase pronta precisa de desafio');
      } else if (p.lessons.length > 0) {
        warn(pw, 'fase em-breve tem lições (elas ficam invisíveis até status "pronto")');
      }

      if (p.challenge) {
        const c = p.challenge;
        const n = c.questions.length;
        if (ready && (n < 8 || n > 12)) err(pw, `desafio precisa de 8 a 12 questões (tem ${n})`);
        if (c.passPercent !== undefined && (c.passPercent <= 0 || c.passPercent > 100)) err(pw, 'passPercent deve estar em 1..100');
        const types = new Set(c.questions.map((q) => q.type));
        if (ready && types.size < 4) warn(pw, `desafio usa só ${types.size} tipo(s) de questão; recomendado ≥ 4`);
        c.questions.forEach((q, i) => checkQuestion(`${pw} desafio q${i + 1}`, q));
      }

      for (const l of p.lessons) {
        const lw = `lição ${l.id}`;
        if (!SLUG.test(l.id)) err(lw, 'id inválido');
        const prev = seenLesson.get(l.id);
        if (prev) err(lw, `id de lição duplicado (também em ${prev})`);
        seenLesson.set(l.id, p.id);
        if (!l.id.startsWith(`${d.id}-`) && !/^(sd|sp|arq|lid|jc)-/.test(l.id)) {
          warn(lw, `id deveria ter o prefixo da disciplina ("${d.id}-...")`);
        }
        if (l.steps.length === 0) err(lw, 'lição sem passos');
        if (l.steps.length > 10) warn(lw, 'lição com mais de 10 passos');
        if (!(l.minutes > 0)) err(lw, 'minutes deve ser > 0');
        if (l.objectives.length === 0) warn(lw, 'sem objectives');
        l.steps.forEach((s, i) => {
          const sw = `${lw} passo ${i + 1}`;
          if (s.body.length === 0) err(sw, 'body vazio');
          if (s.visual) checkVisual(sw, s.visual);
          if (s.check) checkQuestion(`${sw} check`, s.check);
        });
        if (!l.steps.some((s) => s.visual)) warn(lw, 'nenhum passo tem visual');
      }
    }
  }
  return issues;
}
