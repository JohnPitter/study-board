/**
 * Rascunho local de uma missão (texto, código, respostas), numa chave própria do
 * localStorage (`study-board:v1:missao:<id>`), gravado com debounce. O resumo
 * (semente, tentativas, nota) fica no progresso principal.
 */
import type { CodeLang, MissionStageId } from '../../content/types';
import { isCodeLang } from '../../lib/langs';
import type { CodeMode } from '../../lib/missions';
import { MISSION_DRAFT_PREFIX } from '../../lib/progress';
import type { RunGrade } from '../../lib/missions';
import type { AnswerValue } from '../../lib/text';

/** Resposta registrada de uma questão (objetiva ou aberta). */
export type QA = { correct: boolean; value: AnswerValue };

/** `codeHash` identifica o que foi rodado: modo + linguagem + código (ou a saída colada, no modo local). */
export type DraftRun = RunGrade & { ms: number; codeHash: string; at: number; lang?: CodeLang; mode?: CodeMode };

export type Draft = {
  v: 1;
  seed: string;
  /** Etapa aberta na tela (0..7). */
  step: number;
  /** Maior etapa já alcançada. */
  reached: number;
  plan: (QA | null)[];
  prompt: { text: string; met: number[]; confirmed: boolean };
  /** Campo antigo: código em JavaScript de rascunhos anteriores (lido por `draftCode`). */
  code: string;
  /** Código por linguagem. */
  codes: Partial<Record<CodeLang, string>>;
  /** Modo escolhido para entregar o código (padrão: navegador quando a linguagem roda nele). */
  mode?: CodeMode;
  /** Modo local: resposta da pergunta de complexidade (quando a missão tem uma). */
  localQ?: QA;
  /** Última execução dos testes ocultos. */
  run?: DraftRun;
  /** Respostas do resultado (missões sem código). */
  design: (QA | null)[];
  /** Resultado entregue: nota da etapa (0..1) e se ela passou. */
  result?: { score: number; passed: boolean };
  review: { marked: number[]; notes: Record<string, string>; submitted: boolean; fixes: (QA | null)[] };
  curve: (QA | null)[];
  teach?: QA;
  final?: { score: number; passed: boolean; stages: Record<MissionStageId, number>; resultOk: boolean; at: number };
};

export function freshDraft(seed: string): Draft {
  return {
    v: 1,
    seed,
    step: 1,
    reached: 1,
    plan: [],
    prompt: { text: '', met: [], confirmed: false },
    code: '',
    codes: {},
    design: [],
    review: { marked: [], notes: {}, submitted: false, fixes: [] },
    curve: [],
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isQA = (v: unknown): v is QA => isObj(v) && typeof v.correct === 'boolean' && isObj(v.value) && typeof v.value.type === 'string';
const qaList = (v: unknown): (QA | null)[] => (Array.isArray(v) ? v.slice(0, 50).map((x) => (isQA(x) ? x : null)) : []);
const ints = (v: unknown): number[] => (Array.isArray(v) ? v.filter((x): x is number => Number.isInteger(x) && x >= 0 && x < 1000).slice(0, 100) : []);
const str = (v: unknown, max = 20000) => (typeof v === 'string' ? v.slice(0, max) : '');
const codesOf = (v: unknown): Partial<Record<CodeLang, string>> => {
  const out: Partial<Record<CodeLang, string>> = {};
  if (isObj(v)) for (const [k, c] of Object.entries(v)) if (isCodeLang(k) && typeof c === 'string') out[k] = c.slice(0, 20000);
  return out;
};

/** Código do rascunho na linguagem (rascunho antigo: o JavaScript estava em `code`). */
export function draftCode(d: Draft, lang: CodeLang, starter: string): string {
  return d.codes[lang] ?? (lang === 'javascript' && d.code ? d.code : starter);
}

/** Grava o código da linguagem no rascunho. */
export function withCode(d: Draft, lang: CodeLang, code: string): Draft {
  return { ...d, codes: { ...d.codes, [lang]: code } };
}

/** Lê o rascunho; se não existir, estiver corrompido ou for de outra semente, começa do zero. */
export function loadDraft(id: string, seed: string): Draft {
  const fresh = freshDraft(seed);
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(MISSION_DRAFT_PREFIX + id) ?? 'null');
    if (!isObj(raw) || raw.v !== 1 || raw.seed !== seed) return fresh;
    const pr = isObj(raw.prompt) ? raw.prompt : {};
    const rv = isObj(raw.review) ? raw.review : {};
    const notes: Record<string, string> = {};
    if (isObj(rv.notes)) for (const [k, v] of Object.entries(rv.notes)) if (/^\d+$/.test(k)) notes[k] = str(v, 2000);
    const d: Draft = {
      ...fresh,
      step: Math.min(7, Math.max(0, Math.floor(Number(raw.step) || 1))),
      reached: Math.min(7, Math.max(1, Math.floor(Number(raw.reached) || 1))),
      plan: qaList(raw.plan),
      prompt: { text: str(pr.text), met: ints(pr.met), confirmed: pr.confirmed === true },
      code: typeof raw.code === 'string' ? str(raw.code) : '',
      codes: codesOf(raw.codes),
      mode: raw.mode === 'local' || raw.mode === 'browser' ? raw.mode : undefined,
      design: qaList(raw.design),
      review: { marked: ints(rv.marked), notes, submitted: rv.submitted === true, fixes: qaList(rv.fixes) },
      curve: qaList(raw.curve),
    };
    if (isObj(raw.run) && typeof raw.run.passed === 'number' && typeof raw.run.total === 'number' && typeof raw.run.codeHash === 'string') {
      d.run = raw.run as DraftRun;
    }
    if (isObj(raw.result) && typeof raw.result.score === 'number') d.result = { score: raw.result.score, passed: raw.result.passed === true };
    if (isQA(raw.teach)) d.teach = raw.teach;
    if (isQA(raw.localQ)) d.localQ = raw.localQ;
    if (isObj(raw.final) && typeof raw.final.score === 'number' && isObj(raw.final.stages)) d.final = raw.final as Draft['final'];
    if (d.step > d.reached) d.step = d.reached;
    return d;
  } catch {
    return fresh;
  }
}

export function saveDraft(id: string, d: Draft) {
  try {
    localStorage.setItem(MISSION_DRAFT_PREFIX + id, JSON.stringify(d));
  } catch {
    /* armazenamento cheio/indisponível: segue em memória */
  }
}

/** Hash curto do código (para saber se a última execução é do código atual). */
export function codeHash(code: string): string {
  let h = 5381;
  for (let i = 0; i < code.length; i++) h = (Math.imul(h, 33) ^ code.charCodeAt(i)) >>> 0;
  return `${code.length}:${h.toString(36)}`;
}
