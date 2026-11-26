/**
 * Validação estrutural do conteúdo. Função pura (sem DOM, sem CSS) para rodar
 * tanto no navegador (modo dev) quanto em `npm run validate` (Node/tsx).
 */
import type { Discipline, Question, Visual } from './types';

export type Issue = { level: 'error' | 'warning'; where: string; message: string };

export type ValidateOptions = {
  /** Nomes de ícone válidos. Se omitido, ícones não são conferidos. */
  iconNames?: readonly string[];
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function countLines(code: string): number {
  return code.replace(/\n+$/, '').split('\n').length;
}

export function validateContent(disciplines: Discipline[], opts: ValidateOptions = {}): Issue[] {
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
        if (!q.code?.trim()) err(where, 'output precisa de code');
        if (!q.answer?.trim()) err(where, 'output precisa de answer');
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
        const n = countLines(q.code);
        if (!Number.isInteger(q.answer) || q.answer < 1 || q.answer > n) {
          err(where, `bugline answer ${q.answer} fora de 1..${n}`);
        }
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
        const n = countLines(v.code);
        for (const h of v.highlight ?? []) {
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

  for (const d of disciplines) {
    const dw = `disciplina ${d.id}`;
    if (!SLUG.test(d.id)) err(dw, 'id inválido (use slug a-z0-9-)');
    if (seenDisc.has(d.id)) err(dw, 'id de disciplina duplicado');
    seenDisc.add(d.id);
    checkIcon(dw, d.icon);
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
        if (!l.id.startsWith(`${d.id}-`) && !/^(sd|sp)-/.test(l.id)) {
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
