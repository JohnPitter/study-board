/**
 * Validação do contrato de linguagens (pura: roda no navegador em dev e no `npm run validate`).
 *
 * - `langContractIssues`: erros de forma (marcador malformado, objeto por linguagem sem `javascript`,
 *   resposta/destaques por linguagem que não batem com o código, marcador em título do manifesto).
 * - `langGaps`: o que AINDA falta traduzir, por trilha/fase: blocos de código em JavaScript sem as
 *   4 linguagens (`code`), textos com cara de JavaScript fora de marcador (`text`) e pseudocódigo
 *   (`pseudo`, opcional: é neutro). No modo estrito, `code` e `text` viram erro.
 */
import type { AiMission, CodeLang, Discipline, MissionCodeResult, MissionParams } from './types';
import { detectSourceLang, findMarkers, isJsFamily, isPerLang, LANGS, langsOf, MARKER_RE } from '../lib/langs';
import { paramsFor, validatorSeeds } from '../lib/missions';
import type { Issue } from './validate';
import type { Project } from './projeto/types';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Campos que acompanham o `code` de um item e podem variar por linguagem. */
const CODE_ADJ = ['answer', 'accept', 'highlight', 'vars', 'output', 'note'] as const;
const QUESTION_WITH_CODE = new Set(['mcq', 'multi', 'output', 'bugline', 'aberta']);

/** Item de código (visual `code` ou questão com `code`)? */
function isCodeItem(o: Obj): boolean {
  return 'code' in o && (o.type === 'code' || (typeof o.type === 'string' && QUESTION_WITH_CODE.has(o.type)));
}

/** Textos das funções de uma missão (plano, curvas, correções, resultado, complexidade) numa semente fixa. */
function missionTexts(m: AiMission): { label: string; value: unknown }[] {
  let p: MissionParams;
  try {
    p = paramsFor(m, validatorSeeds(1)[0]);
  } catch {
    return [];
  }
  const out: { label: string; value: unknown }[] = [];
  const safe = (label: string, f: () => unknown) => {
    try {
      out.push({ label, value: f() });
    } catch {
      /* o validador estrutural já reporta */
    }
  };
  safe('plano', () => m.plan.questions(p));
  m.twists.forEach((t) => safe(`curva ${t.id}`, () => t.questions(p)));
  m.aiAnswer.errors.forEach((e, i) => safe(`correção ${i + 1}`, () => e.fix(p)));
  if (m.result.kind === 'design') {
    const r = m.result;
    safe('resultado', () => r.questions(p));
  } else {
    const loc = m.result.local;
    if (loc?.complexity) safe('modo local · complexidade', () => loc.complexity!(p));
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Erros de contrato                                                    */
/* ------------------------------------------------------------------ */

const MANIFEST_FIELDS = (d: Discipline): { where: string; text: string }[] => [
  { where: `${d.id}`, text: `${d.title} ${d.tagline}` },
  ...d.phases.flatMap((p) => [
    { where: p.id, text: `${p.title} ${p.summary} ${p.challenge?.title ?? ''}` },
    ...p.lessons.map((l) => ({ where: `${p.id} › ${l.id}`, text: `${l.title} ${l.summary}` })),
  ]),
  ...(d.mission ? [{ where: `${d.id} › missão`, text: `${d.mission.title} ${d.mission.summary}` }] : []),
];

export function langContractIssues(disciplines: Discipline[]): Issue[] {
  const issues: Issue[] = [];
  const err = (where: string, message: string) => issues.push({ level: 'error', where, message });

  const visit = (v: unknown, where: string) => {
    if (typeof v === 'string') {
      for (const mk of findMarkers(v)) {
        if (!mk.langs) err(where, `marcador malformado ${mk.raw.slice(0, 60)} (use {{js=… | py=… | java=… | cs=…}}, com " | " entre as linguagens)`);
        else if (!mk.langs.includes('javascript')) err(where, `marcador sem a versão em JavaScript (js=…), que é o fallback: ${mk.raw.slice(0, 60)}`);
      }
      return;
    }
    if (Array.isArray(v)) {
      v.forEach((x) => visit(x, where));
      return;
    }
    if (!isObj(v)) return;
    if (isPerLang(v)) {
      if (v.javascript === undefined) err(where, `objeto por linguagem sem "javascript" (é o fallback obrigatório): chaves ${Object.keys(v).join(', ')}`);
      for (const x of Object.values(v)) visit(x, where);
      return;
    }
    if (isCodeItem(v)) {
      const code = v.code as unknown;
      const codeLangs = isPerLang(code as never) ? langsOf(code as never) : null;
      for (const k of CODE_ADJ) {
        const adj = v[k] as unknown;
        if (adj === undefined || !isPerLang(adj as never)) continue;
        if (!codeLangs) err(where, `"${k}" por linguagem exige "code" por linguagem`);
        else {
          const extra = langsOf(adj as never).filter((l) => !codeLangs.includes(l));
          if (extra.length) err(where, `"${k}" tem versão em ${extra.join(', ')}, mas "code" não (o fallback ficaria inconsistente)`);
        }
      }
    }
    if (v.type === 'cenario' && isObj(v.nodes) && isPerLang(v.nodes as never)) {
      err(where, 'cenario: ids de nó não podem ser só nomes de linguagem (javascript/python/java/csharp)');
    }
    for (const [k, x] of Object.entries(v)) visit(x, `${where}${k === 'visual' || k === 'check' ? ` › ${k}` : ''}`);
  };

  for (const d of disciplines) {
    for (const f of MANIFEST_FIELDS(d)) {
      if (findMarkers(f.text).length) err(f.where, 'título/resumo não aceita marcador {{…}} (vai para o manifesto): reescreva sem código');
    }
    d.phases.forEach((p) => {
      p.lessons.forEach((l) => l.steps.forEach((s, i) => visit(s, `${p.id} › ${l.id} › passo ${i + 1}`)));
      p.challenge?.questions.forEach((q, i) => visit(q, `${p.id} › desafio q${i + 1}`));
    });
    const m = d.mission;
    if (!m) continue;
    const mw = `${d.id} › missão`;
    visit({ ...m, result: undefined, aiAnswer: undefined }, mw);
    for (const t of missionTexts(m)) visit(t.value, `${mw} › ${t.label}`);
    const ai = m.aiAnswer;
    visit(ai.intro, mw);
    ai.errors.forEach((e) => visit(e.why, mw));
    if (isPerLang(ai.lines)) {
      if (ai.lines.javascript === undefined) err(mw, 'aiAnswer.lines por linguagem sem "javascript"');
      const ls = langsOf(ai.lines);
      ai.errors.forEach((e, i) => {
        if (isPerLang(e.line)) {
          const extra = langsOf(e.line).filter((l) => !ls.includes(l));
          if (extra.length) err(mw, `aiAnswer.errors[${i}].line tem ${extra.join(', ')}, mas lines não`);
        }
      });
    } else if (ai.errors.some((e) => isPerLang(e.line))) err(mw, 'aiAnswer: linha do erro por linguagem exige lines por linguagem');
    if (m.result.kind === 'code') {
      const r = m.result as MissionCodeResult;
      const fl = langsOf(r.functionName);
      if (!isPerLang(r.functionName) && isPerLang(r.starter)) err(mw, 'result.starter por linguagem exige functionName por linguagem');
      for (const [k, v] of [['signature', r.signature], ['starter', r.starter]] as const) {
        if (isPerLang(v) && v.javascript === undefined) err(mw, `result.${k} sem "javascript"`);
        const missing = fl.filter((l) => !langsOf(v).includes(l));
        if (missing.length) err(mw, `result.${k} sem ${missing.join(', ')} (functionName tem): a missão mostraria a função numa linguagem e o esqueleto noutra`);
      }
      if (r.local) {
        const missing = fl.filter((l) => !langsOf(r.local!.main).includes(l));
        if (missing.length) err(mw, `result.local.main sem ${missing.join(', ')} (functionName tem)`);
        for (const l of langsOf(r.local.main)) {
          const main = isPerLang(r.local.main) ? r.local.main[l]! : r.local.main;
          if (!main.split('\n').some((x) => x.trim() === '@@FUNCAO@@')) err(mw, `result.local.main (${l}) sem a linha @@FUNCAO@@`);
        }
      }
    }
  }
  return issues;
}

/* ------------------------------------------------------------------ */
/* Cobertura: o que falta traduzir                                      */
/* ------------------------------------------------------------------ */

export type LangGapKind = 'code' | 'text' | 'pseudo';
export type LangGap = { track: string; phase: string; where: string; kind: LangGapKind; missing: CodeLang[]; sample: string };

/** JavaScript dentro de `código` inline. */
const SPAN_JS = /console\.log|===|!==|=>|\b(?:const|let|var)\s+\w|\bundefined\b|\bnull\b|\.(?:push|pop|shift|unshift|map|filter|reduce|forEach|length|includes|slice|splice|indexOf|toFixed|sort|join)\b|\bfunction\b|\bMath\.\w|\bJSON\.\w|\bnew (?:Map|Set|Array|Promise)\b|\basync\b|\bawait\b|\.then\(|\bNumber\(|\bString\(|\btypeof\b|\+\+|\bfor \(|\bif \(/;
/** Menções explícitas a JavaScript na prosa. */
const PROSE_JS = /\bJavaScript\b|\bJS\b|\bconsole\.log\b|\bNode\.js\b|\bundefined\b/;
/** Campos que NÃO são prosa. */
const SKIP_KEYS = new Set(['id', 'type', 'kind', 'icon', 'color', 'tone', 'lang', 'level', 'status', 'edge', 'from', 'to', 'node', 'parent', 'side', 'start', 'next', 'state', 'key']);

function textHit(s: string): string | null {
  const clean = s.replace(MARKER_RE, ' ');
  for (const m of clean.matchAll(/`([^`]+)`/g)) if (SPAN_JS.test(m[1])) return m[0];
  const p = PROSE_JS.exec(clean.replace(/`[^`]+`/g, ' '));
  return p ? p[0] : null;
}

const MISSING_ALL: CodeLang[] = ['python', 'java', 'csharp'];

/** Itens ainda não traduzidos, com local legível (`fase › lição › passo N`). */
export function langGaps(disciplines: Discipline[], allow: { where: string }[] = []): LangGap[] {
  const out: LangGap[] = [];
  const allowed = (where: string) => allow.some((a) => where.startsWith(a.where));

  for (const d of disciplines) {
    // O mesmo código reaproveitado em vários passos (uma constante) conta UMA vez por fase; texto, uma vez por local.
    const seen = new Set<string>();
    const add = (phase: string, where: string, kind: LangGapKind, missing: CodeLang[], sample: string) => {
      if (kind !== 'pseudo' && allowed(where)) return;
      const k = kind === 'text' ? `t|${where}|${sample}` : `c|${phase}|${sample}`;
      if (seen.has(k)) return;
      seen.add(k);
      out.push({ track: d.id, phase, where, kind, missing, sample: sample.replace(/\s+/g, ' ').slice(0, 70) });
    };

    const codeGap = (phase: string, where: string, code: unknown, srcLang: string | undefined, isVisual: boolean) => {
      if (code === undefined) return;
      if (isPerLang(code as never)) {
        const have = langsOf(code as never);
        const missing = LANGS.filter((l) => !have.includes(l));
        if (missing.length) add(phase, where, 'code', missing, String((code as Obj).javascript ?? ''));
        return;
      }
      if (typeof code !== 'string' || !code.trim()) return;
      const src = srcLang ?? (isVisual ? 'pseudo' : detectSourceLang(code));
      if (isJsFamily(src as never)) add(phase, where, 'code', MISSING_ALL, code);
      else if (src === 'pseudo') add(phase, where, 'pseudo', [], code);
    };

    const textGap = (phase: string, where: string, s: string) => {
      for (const mk of findMarkers(s)) {
        if (!mk.langs) continue;
        const missing = LANGS.filter((l) => !mk.langs!.includes(l));
        if (missing.length) add(phase, where, 'text', missing, mk.raw);
      }
      const hit = textHit(s);
      if (hit) add(phase, where, 'text', MISSING_ALL, hit);
    };

    const visit = (phase: string, where: string, v: unknown, key?: string) => {
      if (key && SKIP_KEYS.has(key)) return;
      if (typeof v === 'string') return textGap(phase, where, v);
      if (Array.isArray(v)) return v.forEach((x) => visit(phase, where, x));
      if (!isObj(v)) return;
      if (isPerLang(v)) {
        // Texto por linguagem fora de código: conta como traduzido se tiver as 4.
        const missing = LANGS.filter((l) => v[l] === undefined);
        if (missing.length) add(phase, where, 'text', missing, String(v.javascript ?? ''));
        return;
      }
      if (isCodeItem(v)) {
        codeGap(phase, `${where}${v.type === 'code' ? ' (visual)' : ''}`, v.code, v.lang as string | undefined, v.type === 'code');
        // Prosa da questão continua sendo conferida; os campos do código não.
        for (const k of ['prompt', 'explanation', 'options', 'context', 'rubric', 'modelAnswer', 'placeholder', 'items']) {
          if (k in v) visit(phase, where, v[k], k);
        }
        return;
      }
      if (v.type === 'flow' && isObj(v.panel)) {
        const lines = v.panel.lines as unknown;
        const joined = Array.isArray(lines) ? lines.join('\n') : lines;
        if (isPerLang(lines as never)) codeGap(phase, `${where} (painel)`, lines, undefined, false);
        else if (typeof joined === 'string' && detectSourceLang(joined) === 'js') add(phase, `${where} (painel)`, 'code', MISSING_ALL, joined);
        for (const [k, x] of Object.entries(v)) if (k !== 'panel') visit(phase, where, x, k);
        visit(phase, where, v.panel.title, 'title');
        return;
      }
      for (const [k, x] of Object.entries(v)) visit(phase, where, x, k);
    };

    for (const p of d.phases) {
      if ((p.status ?? 'pronto') !== 'pronto') continue;
      p.lessons.forEach((l) => {
        visit(p.id, `${p.id} › ${l.id}`, l.objectives);
        l.steps.forEach((s, i) => visit(p.id, `${p.id} › ${l.id} › passo ${i + 1}`, s));
      });
      p.challenge?.questions.forEach((q, i) => visit(p.id, `${p.id} › desafio q${i + 1}`, q));
      if (p.challenge) visit(p.id, `${p.id} › desafio`, p.challenge.intro);
    }

    const m = d.mission;
    if (!m) continue;
    const ph = 'missão';
    const mw = `${d.id} › missão`;
    for (const [k, x] of Object.entries(m)) {
      if (k === 'result' || k === 'aiAnswer' || k === 'plan' || k === 'twists' || k === 'params') continue;
      visit(ph, mw, x, k);
    }
    visit(ph, mw, m.plan.intro);
    visit(ph, mw, m.params.shown.map((s) => s.label));
    m.twists.forEach((t) => visit(ph, `${mw} › curva ${t.id}`, [t.title, t.text]));
    for (const t of missionTexts(m)) visit(ph, `${mw} › ${t.label}`, t.value);
    const ai = m.aiAnswer;
    visit(ph, `${mw} › resposta da IA`, [ai.intro, ...ai.errors.map((e) => e.why)]);
    if (ai.lang === 'js') codeGap(ph, `${mw} › resposta da IA (código)`, isPerLang(ai.lines) ? ai.lines : ai.lines.join('\n'), 'js', false);
    if (m.result.kind === 'code') {
      const r = m.result as MissionCodeResult;
      codeGap(ph, `${mw} › função e esqueleto`, r.starter, 'js', false);
      if (!r.local) add(ph, `${mw} › modo local`, 'code', ['java', 'csharp'], 'sem result.local (Java/C# não têm como entregar)');
      else {
        codeGap(ph, `${mw} › modo local (programa)`, r.local.main, 'js', false);
        visit(ph, `${mw} › modo local`, [...r.local.input, ...r.local.output]);
      }
    } else {
      visit(ph, `${mw} › resultado`, m.result.intro);
    }
  }
  return out;
}

/**
 * O Projeto final no formato de trilha, só para a cobertura (`langGaps`): cada etapa vira uma
 * "fase" com o enunciado como passo, as questões (numa semente) como desafio e o código da etapa
 * (assinatura, esqueleto e programa do modo local) como visuais por linguagem. Assim o modo
 * estrito também cobra o projeto.
 */
export function projectAsTrack(project: Project): Discipline {
  const seed = validatorSeeds(1)[0];
  return {
    id: project.id,
    phases: project.stages.map((s) => {
      const p = paramsFor(s, seed);
      const r = s.result;
      const step = {
        title: s.title, summary: s.summary, task: s.task, deliverables: s.deliverables, acceptance: s.acceptance,
        expected: s.expected, builds: s.builds, twist: s.twist, shown: s.params.shown.map((x) => x.label), text: s.text,
        questionsIntro: s.questions?.intro,
        // Como `output` (não visual): código em texto puro é deduzido (JS conta como pendente, não como pseudocódigo).
        code: r ? [r.signature, r.starter, r.local.main].map((code) => ({ type: 'output', code })) : [],
        local: r ? [...r.local.input, ...r.local.output, ...r.tags.map((t) => t.hint)] : [],
      };
      return { id: s.id, status: 'pronto', lessons: [{ id: 'etapa', objectives: [], steps: [step] }], challenge: { intro: '', questions: s.questions?.questions(p) ?? [] } };
    }),
  } as unknown as Discipline;
}

/** Contagem por trilha → fase → tipo. */
export function summarizeGaps(gaps: LangGap[]): Map<string, Map<string, Record<LangGapKind, number>>> {
  const out = new Map<string, Map<string, Record<LangGapKind, number>>>();
  for (const g of gaps) {
    if (!out.has(g.track)) out.set(g.track, new Map());
    const t = out.get(g.track)!;
    if (!t.has(g.phase)) t.set(g.phase, { code: 0, text: 0, pseudo: 0 });
    t.get(g.phase)![g.kind]++;
  }
  return out;
}
