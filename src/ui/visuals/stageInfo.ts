import type { Lesson, StepMetric, Visual } from '../../content/types';
import { resolve } from '../../lib/langs';

// O conteúdo chega já resolvido na linguagem do aluno (`localize`): `resolve` aqui só satisfaz os tipos.

export const VISUAL_NAME: Record<Visual['type'], string> = {
  flow: 'fluxo',
  code: 'código',
  array: 'vetor',
  chart: 'gráfico',
  logs: 'logs',
  metrics: 'métricas',
  timeline: 'linha do tempo',
  table: 'tabela',
  tree: 'árvore',
  compare: 'comparação',
  io: 'entrada e saída',
};

/** Visual efetivo de um passo (repete o último visual anterior quando omitido). */
export function visualAt(lesson: Lesson, idx: number): Visual | undefined {
  for (let i = idx; i >= 0; i--) if (lesson.steps[i]?.visual) return lesson.steps[i].visual;
  return undefined;
}

const short = (s: string, n = 26) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const list = (xs: string[], n = 2) => (xs.length ? short(xs.slice(0, n).join(' · ') + (xs.length > n ? ` +${xs.length - n}` : '')) : '—');

/** Chips de métrica do palco: os do conteúdo ou derivados do visual. */
export function stageMetrics(lesson: Lesson, idx: number): StepMetric[] {
  const own = lesson.steps[idx]?.metrics;
  if (own && own.length) return own.slice(0, 4);
  const v = visualAt(lesson, idx);
  if (!v) return [{ label: 'Passo', value: `${idx + 1} de ${lesson.steps.length}` }];
  switch (v.type) {
    case 'flow': {
      const label = new Map(v.nodes.map((n) => [n.id, n.label]));
      return [
        { label: 'Peças', value: `${v.nodes.length} nós · ${v.edges.length} ligações` },
        { label: 'Em foco', value: list((v.activeNodes ?? []).map((id) => label.get(id) ?? id)) },
        { label: 'Em trânsito', value: list((v.packets ?? []).map((p) => p.label ?? p.edge.replace('>', ' → '))) },
      ];
    }
    case 'array': {
      const ptrs = (v.pointers ?? []).map((p) => `${p.label}=${p.index}`);
      const act = v.cells.filter((c) => c.state === 'active' || c.state === 'match').map((c) => String(c.value));
      return [
        { label: 'Itens', value: String(v.cells.length + (v.rows ?? []).reduce((s, r) => s + r.cells.length, 0)) },
        { label: 'Ponteiros', value: list(ptrs, 3) },
        { label: 'Em foco', value: list(act, 3) },
      ];
    }
    case 'tree': {
      const depth = (() => {
        const by = new Map(v.nodes.map((n) => [n.id, n]));
        let max = 0;
        for (const n of v.nodes) {
          let d = 1;
          let p = n.parent;
          const seen = new Set<string>();
          while (p && by.has(p) && !seen.has(p)) { seen.add(p); d++; p = by.get(p)!.parent; }
          max = Math.max(max, d);
        }
        return max;
      })();
      return [
        { label: 'Nós', value: String(v.nodes.length) },
        { label: 'Níveis', value: String(depth) },
        { label: 'Em foco', value: list(v.nodes.filter((n) => n.state === 'active' || n.state === 'match').map((n) => n.label), 3) },
      ];
    }
    case 'code': {
      const hl = resolve(v.highlight ?? []);
      const vars = resolve(v.vars ?? []);
      const out = resolve(v.output ?? []);
      return [
        { label: 'Linha', value: hl.length ? hl.join(', ') : '—' },
        { label: 'Variáveis', value: vars.length ? list(vars.map((x) => `${x.name}=${x.value}`), 2) : '—' },
        { label: 'Saída', value: out.length ? short(out[out.length - 1]) : '—' },
      ];
    }
    case 'metrics':
      return v.tiles.slice(0, 3).map((t) => ({ label: t.label, value: `${t.value}${t.unit ? ` ${t.unit}` : ''}` }));
    case 'timeline': {
      const end = v.total ?? Math.max(0, ...v.lanes.flatMap((l) => l.segments.map((s) => s.end)));
      return [
        { label: 'Etapas', value: String(v.lanes.reduce((s, l) => s + l.segments.length, 0)) },
        { label: 'Total', value: `${end} ${v.unit ?? 'ms'}` },
      ];
    }
    case 'logs': {
      const err = v.lines.filter((l) => l.level === 'ERROR').length;
      const warn = v.lines.filter((l) => l.level === 'WARN').length;
      return [
        { label: 'Linhas', value: String(v.lines.length) },
        { label: 'Erros', value: String(err) },
        { label: 'Avisos', value: String(warn) },
      ];
    }
    case 'table':
      return [
        { label: 'Tabela', value: `${v.rows.length} linhas · ${v.columns.length} colunas` },
        { label: 'Em foco', value: v.highlightRows?.length ? list(v.highlightRows.map((r) => v.rows[r]?.[0] ?? String(r + 1)), 2) : v.highlightCols?.length ? list(v.highlightCols.map((c) => v.columns[c] ?? ''), 2) : '—' },
      ];
    case 'compare':
      return [{ label: 'Comparando', value: short(`${v.left.title} × ${v.right.title}`, 34) }];
    case 'io':
      return [
        { label: 'Entradas', value: String(v.inputs.length) },
        { label: 'Saídas', value: String(v.outputs.length) },
        { label: 'Em foco', value: v.active === 'input' ? 'entrada' : v.active === 'process' ? 'processamento' : v.active === 'output' ? 'saída' : '—' },
      ];
    case 'chart':
      return [
        { label: 'Gráfico', value: v.kind === 'line' ? 'linhas' : 'barras' },
        { label: 'Séries', value: list(v.series.map((s) => s.name), 2) },
      ];
  }
}

export type Change = { sign: '+' | '−' | '~' | '•'; text: string };

/** "O que mudou" no palco em relação ao passo anterior. */
export function stageChanges(lesson: Lesson, idx: number): Change[] {
  const cur = visualAt(lesson, idx);
  const prev = idx > 0 ? visualAt(lesson, idx - 1) : undefined;
  if (!cur) return [];
  if (!prev || prev.type !== cur.type) return [{ sign: '+', text: `Palco: ${VISUAL_NAME[cur.type]}` }];
  if (prev === cur) return [{ sign: '•', text: 'O palco segue igual: foque no texto.' }];
  const out: Change[] = [];
  if (cur.type === 'flow' && prev.type === 'flow') {
    const pIds = new Map(prev.nodes.map((n) => [n.id, n]));
    const cIds = new Map(cur.nodes.map((n) => [n.id, n]));
    for (const n of cur.nodes) if (!pIds.has(n.id)) out.push({ sign: '+', text: n.label });
    for (const n of prev.nodes) if (!cIds.has(n.id)) out.push({ sign: '−', text: n.label });
    const pE = new Set(prev.edges.map((e) => `${e.from}>${e.to}`));
    for (const e of cur.edges) if (!pE.has(`${e.from}>${e.to}`)) out.push({ sign: '+', text: `${cIds.get(e.from)?.label ?? e.from} → ${cIds.get(e.to)?.label ?? e.to}` });
    const pA = new Set(prev.activeNodes ?? []);
    for (const id of cur.activeNodes ?? []) if (!pA.has(id)) out.push({ sign: '~', text: `${cIds.get(id)?.label ?? id} em foco` });
    const pP = new Set((prev.packets ?? []).map((p) => `${p.edge}|${p.label ?? ''}`));
    for (const p of cur.packets ?? []) if (!pP.has(`${p.edge}|${p.label ?? ''}`)) out.push({ sign: '+', text: p.label ? `Pacote “${p.label}”` : `Pacote em ${p.edge.replace('>', ' → ')}` });
    const pB = new Set((prev.badges ?? []).map((b) => `${b.node}|${b.text}`));
    for (const b of cur.badges ?? []) if (!pB.has(`${b.node}|${b.text}`)) out.push({ sign: '~', text: `${cIds.get(b.node)?.label ?? b.node}: ${b.text}` });
    for (const t of cur.tags ?? []) if (!(prev.tags ?? []).some((x) => x.node === t.node && x.text === t.text)) out.push({ sign: '+', text: t.text });
    for (const g of cur.groups ?? []) if (!(prev.groups ?? []).some((x) => x.label === g.label)) out.push({ sign: '+', text: g.label });
  } else if (cur.type === 'array' && prev.type === 'array') {
    cur.cells.forEach((c, i) => {
      const p = prev.cells[i];
      if (!p) out.push({ sign: '+', text: `[${i}] = ${c.value}` });
      else if (String(p.value) !== String(c.value)) out.push({ sign: '~', text: `[${i}]: ${p.value} → ${c.value}` });
      else if ((p.state ?? 'default') !== (c.state ?? 'default') && (c.state === 'active' || c.state === 'match' || c.state === 'done')) {
        out.push({ sign: '~', text: `[${i}] ${c.state === 'active' ? 'em foco' : c.state === 'match' ? 'encontrado' : 'concluído'}` });
      }
    });
    if (prev.cells.length > cur.cells.length) out.push({ sign: '−', text: `${prev.cells.length - cur.cells.length} item(ns)` });
    const pp = new Map((prev.pointers ?? []).map((p) => [p.label, p.index]));
    for (const p of cur.pointers ?? []) {
      const before = pp.get(p.label);
      if (before === undefined) out.push({ sign: '+', text: `ponteiro ${p.label} em ${p.index}` });
      else if (before !== p.index) out.push({ sign: '~', text: `${p.label}: ${before} → ${p.index}` });
    }
  } else if (cur.type === 'tree' && prev.type === 'tree') {
    const pm = new Map(prev.nodes.map((n) => [n.id, n]));
    const cm = new Set(cur.nodes.map((n) => n.id));
    for (const n of cur.nodes) {
      const p = pm.get(n.id);
      if (!p) out.push({ sign: '+', text: n.label });
      else if ((p.state ?? 'default') !== (n.state ?? 'default') && n.state && n.state !== 'default' && n.state !== 'dim') {
        out.push({ sign: '~', text: `${n.label} ${n.state === 'active' ? 'em foco' : n.state === 'match' ? 'encontrado' : 'visitado'}` });
      }
    }
    for (const n of prev.nodes) if (!cm.has(n.id)) out.push({ sign: '−', text: n.label });
  } else if (cur.type === 'code' && prev.type === 'code') {
    const ph = resolve(prev.highlight ?? []).join(',');
    const ch = resolve(cur.highlight ?? []).join(',');
    if (ph !== ch && ch) out.push({ sign: '~', text: `linha ${ph || '—'} → ${ch}` });
    for (const x of resolve(cur.vars ?? [])) if (x.changed) out.push({ sign: '~', text: `${x.name} = ${x.value}` });
    const po = resolve(prev.output ?? []).length;
    for (const o of resolve(cur.output ?? []).slice(po)) out.push({ sign: '+', text: `saída: ${short(o)}` });
  } else if (cur.type === 'metrics' && prev.type === 'metrics') {
    const pm = new Map(prev.tiles.map((t) => [t.label, String(t.value)]));
    for (const t of cur.tiles) if (pm.get(t.label) !== String(t.value)) out.push({ sign: '~', text: `${t.label}: ${pm.get(t.label) ?? '—'} → ${t.value}` });
  } else if (cur.type === 'table' && prev.type === 'table') {
    if (cur.rows.length !== prev.rows.length) out.push({ sign: cur.rows.length > prev.rows.length ? '+' : '−', text: `${Math.abs(cur.rows.length - prev.rows.length)} linha(s)` });
    for (const r of cur.highlightRows ?? []) if (!(prev.highlightRows ?? []).includes(r)) out.push({ sign: '~', text: `Destaque: ${cur.rows[r]?.[0] ?? r + 1}` });
  } else if (cur.type === 'logs' && prev.type === 'logs') {
    const n = cur.lines.length - prev.lines.length;
    if (n > 0) out.push({ sign: '+', text: `${n} linha(s) de log` });
    const hl = cur.lines.find((l) => l.highlight);
    if (hl) out.push({ sign: '~', text: `Destaque: ${short(hl.msg, 34)}` });
  }
  if (!out.length) out.push({ sign: '~', text: `Novo estado do ${VISUAL_NAME[cur.type]}` });
  return out.slice(0, 5);
}

export type LegendItem = { cls: string; text: string };

export function stageLegend(v: Visual | undefined): LegendItem[] {
  if (!v) return [];
  if (v.type === 'flow') {
    return [
      { cls: 'k-req', text: 'requisição' },
      { cls: 'k-res', text: 'resposta' },
      { cls: 'k-event', text: 'evento' },
    ];
  }
  if (v.type === 'array' || v.type === 'tree') {
    return [
      { cls: 'st-active', text: 'em foco' },
      { cls: 'st-match', text: 'encontrado' },
      { cls: 'st-done', text: 'concluído' },
    ];
  }
  return [];
}
