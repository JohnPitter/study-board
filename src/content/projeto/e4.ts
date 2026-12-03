import type { MissionParams, MissionRng, MissionTestCase } from '../types';
import type { ProjectStage } from './types';
import { MAIN_DIAGNOSTICO } from './mains';
import {
  asciiLinha, clique, criar, ERRO_CLIENTE, ERRO_SERVIDOR, hora, ignorada, invalida, lerLinha, LOG_SHOWN, novaUrl, novoCodigo, SUCESSO, world,
} from './world';

/*
 * ETAPA 4 — Solução de Problemas: diagnosticar o incidente. `diagnosticar(linhas)` agrupa os
 * cliques válidos por minuto e acha o PRIMEIRO minuto (com volume mínimo) em que a taxa de
 * falha (status ≥ 500 ou ms > timeout) passou do limite; devolve "HH:MM falhas/total p95" ou "OK".
 */

const num = (p: MissionParams, k: string) => p[k] as number;

/** p95 pelo método do posto mais próximo: posição ⌈0,95·n⌉ (1-based) da lista ordenada. */
export function p95(tempos: number[]): number {
  const s = [...tempos].sort((a, b) => a - b);
  return s[Math.floor((95 * s.length + 99) / 100) - 1];
}

/** Oráculo. */
export function diagnostico(p: MissionParams, linhas: string[]): string {
  const minutos = new Map<string, { tempos: number[]; falhas: number }>();
  for (const b of linhas) {
    const l = lerLinha(p, b);
    if (typeof l === 'string' || l.tipo !== 'CLIQUE') continue;
    const m = minutos.get(l.hhmm) ?? { tempos: [], falhas: 0 };
    minutos.set(l.hhmm, m);
    m.tempos.push(l.ms);
    if (l.status >= 500 || l.ms > num(p, 'timeoutMs')) m.falhas++;
  }
  for (const chave of [...minutos.keys()].sort()) {
    const { tempos, falhas } = minutos.get(chave)!;
    const total = tempos.length;
    if (total >= num(p, 'minReq') && falhas * 100 > num(p, 'limiteErro') * total) return `${chave} ${falhas}/${total} ${p95(tempos)}`;
  }
  return 'OK';
}

/* ---- Gerador ---- */

type Min = {
  total: number;
  f5xx?: number;
  fTimeout?: number;
  /** Cliques com ms EXATAMENTE igual ao timeout (não são falha). */
  msIgual?: number;
  /** Linhas inválidas que "parecem" falhas (código ruim com 503, campo a mais…). */
  lixo?: number;
  /** Linhas CRIAR no meio do minuto (não são requisições do redirecionamento). */
  criar?: number;
};

/** Linhas de um minuto do dia (`m` = minuto 0..1439), em ordem de hora. */
function linhasDoMinuto(rng: MissionRng, p: MissionParams, m: number, o: Min, cods: string[]): string[] {
  const T = num(p, 'timeoutMs');
  const itens: ((t: number) => string)[] = [];
  const f5 = o.f5xx ?? 0;
  const ft = o.fTimeout ?? 0;
  const mi = o.msIgual ?? 0;
  for (let i = 0; i < f5; i++) itens.push((t) => clique(rng, t, rng.pick(cods), rng.pick(ERRO_SERVIDOR), rng.int(5, T)));
  for (let i = 0; i < ft; i++) itens.push((t) => clique(rng, t, rng.pick(cods), rng.pick(SUCESSO), rng.int(T + 1, T * 3)));
  for (let i = 0; i < mi; i++) itens.push((t) => clique(rng, t, rng.pick(cods), 200, T));
  for (let i = f5 + ft + mi; i < o.total; i++) itens.push((t) => clique(rng, t, rng.pick(cods), rng.pick([...SUCESSO, ...SUCESSO, ...ERRO_CLIENTE]), rng.int(5, T)));
  for (let i = 0; i < (o.lixo ?? 0); i++) {
    itens.push((t) => rng.pick([
      `${hora(t)} CLIQUE ${novoCodigo(rng, p, undefined, num(p, 'codMax') + 1)} 503 ${rng.int(5, 90)}`,
      `${hora(t)} CLIQUE ${rng.pick(cods)} 5O3 ${rng.int(5, 90)}`,
      `${hora(t)} CLIQUE ${rng.pick(cods)} 503 ${rng.int(5, 90)} retry`,
      `${hora(t)} CLIQUE ${rng.pick(cods)} 200 ${T + rng.int(1, 999)}.5`,
    ]));
  }
  for (let i = 0; i < (o.criar ?? 0); i++) itens.push((t) => criar(rng, t, novoCodigo(rng, p), novaUrl(rng)));
  const secs = itens.map(() => rng.int(0, 59)).sort((a, b) => a - b);
  return rng.shuffle(itens).map((f, i) => f(m * 60 + secs[i]));
}

/** Minuto normal: falhas no máximo no limite (nunca acima). */
function normal(rng: MissionRng, p: MissionParams, extra: Partial<Min> = {}): Min {
  const total = rng.int(num(p, 'minReq'), num(p, 'minReq') + 20);
  const max = Math.floor((num(p, 'limiteErro') * total) / 100);
  const f = rng.int(0, max);
  const f5xx = rng.int(0, f);
  return { total, f5xx, fTimeout: f - f5xx, ...extra };
}

/** Minuto de incidente: falhas acima do limite. */
function incidente(rng: MissionRng, p: MissionParams, como: '5xx' | 'timeout' | 'misto', total = rng.int(num(p, 'minReq'), num(p, 'minReq') + 30)): Min {
  const f = Math.min(total, Math.floor((num(p, 'limiteErro') * total) / 100) + 1 + rng.int(0, 3));
  if (como === '5xx') return { total, f5xx: f };
  if (como === 'timeout') return { total, fTimeout: f };
  const a = rng.int(0, f);
  return { total, f5xx: a, fTimeout: f - a };
}

function caso(rng: MissionRng, p: MissionParams, mins: Min[], o: { invalidas?: number; ignoradas?: number } = {}): string[] {
  const usados = new Set<string>();
  const cods = Array.from({ length: 6 }, () => novoCodigo(rng, p, usados));
  const m0 = rng.int(8 * 60, 21 * 60);
  const out = mins.flatMap((m, i) => linhasDoMinuto(rng, p, m0 + i, m, cods));
  for (let i = 0; i < (o.invalidas ?? 0); i++) out.splice(rng.int(0, out.length), 0, invalida(rng, p, (m0 + rng.int(0, mins.length)) * 60));
  for (let i = 0; i < (o.ignoradas ?? 0); i++) out.splice(rng.int(0, out.length), 0, ignorada(rng, p));
  return out;
}

export const e4: ProjectStage = {
  id: 'projeto-e4',
  n: 4,
  track: 'solucao-problemas',
  title: 'Diagnosticar o incidente',
  summary: 'Achar nos logs o minuto em que o incidente começou (taxa de falha e p95) e decidir retry e timeout.',
  minutes: 50,
  builds: 'O detector de incidentes: lê o log, mede taxa de falha e p95 por minuto e aponta onde tudo começou.',

  params: {
    generate: (rng, seed) => {
      const p: MissionParams = { ...world(seed) };
      p.pFalha = rng.pick([10, 20, 30]);
      p.retries = rng.pick([1, 2, 3]);
      p.orcamento = rng.pick([3000, 5000, 8000]);
      p.backoff = rng.pick([100, 200, 400]);
      return p;
    },
    shown: [
      ...LOG_SHOWN,
      { key: 'limiteErro', label: 'Limite de falha', format: '{limiteErro}% das requisições do minuto' },
      { key: 'timeoutMs', label: 'Timeout', format: '{timeoutMs|n} ms' },
      { key: 'minReq', label: 'Volume mínimo', format: '{minReq} cliques no minuto' },
    ],
  },

  task: [
    'Sexta, fim de tarde: usuários reclamam que os links “demoram e às vezes não abrem”. Os dashboards estão confusos — mas o log de cliques tem tudo. Sua tarefa é transformar o log em **evidência**: quando o incidente começou, quão grave foi e quão lento ficou.',
    'Escreva `{{js=diagnosticar(linhas) | py=diagnosticar(linhas) | java=diagnosticar(linhas) | cs=Diagnosticar(linhas)}}`. Use só os `CLIQUE` **válidos** (regras da etapa 1; `CRIAR`, comentários e linhas inválidas ficam de fora) e agrupe-os por minuto (`HH:MM`).',
    'Num minuto, uma requisição é **falha** se o status é **≥ 500** ou se levou **mais de {timeoutMs} ms** (o cliente desistiu). 4xx não é falha do serviço, e exatamente {timeoutMs} ms ainda está no prazo.',
    'O incidente começa no **primeiro minuto, em ordem cronológica,** que tem pelo menos **{minReq} cliques** e em que `falhas × 100 > {limiteErro} × total` (mais de {limiteErro}%). Devolva `HH:MM falhas/total p95`, em que **p95** é o tempo na posição ⌈0,95 × total⌉ (contando de 1) da lista de ms daquele minuto, em ordem crescente. Se nenhum minuto passar do limite, devolva `OK`.',
  ],
  deliverables: [
    'A função {{js=`diagnosticar` (JavaScript) | py=`diagnosticar` (Python) | java=`diagnosticar` (Java, devolve `String`) | cs=`Diagnosticar` (C#, devolve `string`)}} e a saída do seu programa para o arquivo da semente.',
    'As decisões de resiliência: quanto um retry ajuda, quantas tentativas cabem no orçamento de tempo, e quando NÃO re-tentar.',
  ],
  acceptance: [
    'Minuto com poucos cliques (abaixo de {minReq}) não dispara o alerta, mesmo com 100% de falha.',
    'Exatamente no limite ({limiteErro}%) ainda não é incidente; 4xx e ms igual ao timeout não são falha.',
    'Linhas inválidas que “parecem” erro (código ruim com 503, status `5O3`) não contam.',
    'O p95 segue a regra do posto ⌈0,95 × n⌉.',
  ],
  expected: [
    'Uma linha por log, igual à do oráculo em **100% dos casos** (ex.: `14:07 9/31 2780` ou `OK`). E pelo menos 3 das 4 questões de resiliência certas.',
  ],

  questions: {
    intro: 'Achou o minuto? Agora decida a correção. Retry e timeout salvam — ou derrubam de vez — um serviço.',
    passPercent: 70,
    questions: (p) => {
      const pf = num(p, 'pFalha');
      const r = num(p, 'retries');
      const fica = Number((100 * (pf / 100) ** (r + 1)).toFixed(4));
      const T = num(p, 'timeoutMs');
      const b = num(p, 'backoff');
      const orc = num(p, 'orcamento');
      const custo = (n: number) => n * T + b * (2 ** (n - 1) - 1);
      let n = 1;
      while (custo(n + 1) <= orc) n++;
      return [
        {
          type: 'numeric',
          prompt: `Uma chamada ao banco falha **${pf}%** das vezes, de forma independente. Com até **${r}** nova(s) tentativa(s) (retry), que porcentagem das requisições ainda falha?`,
          answer: fica,
          tolerancePercent: 5,
          unit: '%',
          explanation: `Falha só se TODAS as ${r + 1} tentativas falharem: ${pf / 100}^${r + 1} = ${fica.toLocaleString('pt-BR')}%. Retry ajuda muito em falha transitória e independente — e nada quando o banco está fora do ar.`,
        },
        {
          type: 'numeric',
          prompt: `O cliente espera no máximo **${orc.toLocaleString('pt-BR')} ms**. Cada tentativa pode levar até o timeout (${T.toLocaleString('pt-BR')} ms) e, entre tentativas, há backoff de ${b} ms que **dobra** (${b}, ${2 * b}, ${4 * b}…). Quantas tentativas **no total** cabem no orçamento (pior caso)?`,
          answer: n,
          unit: 'tentativas',
          explanation: `n tentativas custam n × ${T} + ${b} × (2^(n−1) − 1) ms. ${n} tentativa(s): ${custo(n).toLocaleString('pt-BR')} ms ≤ ${orc.toLocaleString('pt-BR')}; ${n + 1}: ${custo(n + 1).toLocaleString('pt-BR')} ms estoura. Retry sem orçamento só esconde o problema.`,
        },
        {
          type: 'mcq',
          prompt: 'Por que somar **jitter** (um atraso aleatório) ao backoff dos retries?',
          options: [
            'Para os clientes não re-tentarem todos no mesmo instante e martelarem o serviço que está se recuperando',
            'Para deixar os logs mais fáceis de ler',
            'Porque o backoff exponencial sozinho nunca termina',
            'Para o retry ficar mais rápido no caso comum',
          ],
          answer: 0,
          explanation: 'Sem jitter, milhares de clientes que falharam juntos re-tentam juntos (tempestade de retries). O aleatório espalha a carga e dá fôlego para o serviço voltar.',
        },
        {
          type: 'mcq',
          prompt: 'Qual destas chamadas **não** deve ganhar retry automático?',
          options: [
            '`POST /cobrancas` sem chave de idempotência, que voltou com timeout',
            '`GET /links/abc12` que voltou 503',
            'Leitura do cache que deu timeout',
            '`GET /saude` do balanceador',
          ],
          answer: 0,
          explanation: 'Timeout não diz se a cobrança aconteceu: re-tentar um POST não idempotente pode cobrar duas vezes. Leituras (GET) são seguras de repetir; escritas precisam de chave de idempotência antes de ganhar retry.',
        },
      ];
    },
  },

  result: {
    kind: 'code',
    functionName: { javascript: 'diagnosticar', python: 'diagnosticar', java: 'diagnosticar', csharp: 'Diagnosticar' },
    signature: {
      javascript: "diagnosticar(linhas) → 'HH:MM falhas/total p95' | 'OK'",
      python: 'diagnosticar(linhas: list[str]) -> str',
      java: 'static String diagnosticar(List<String> linhas)',
      csharp: 'static string Diagnosticar(List<string> linhas)',
    },
    starter: {
      javascript: [
        '// Limite: {limiteErro}% · timeout: {timeoutMs} ms · volume mínimo: {minReq} cliques no minuto.',
        'function diagnosticar(linhas) {',
        '  const minutos = new Map(); // "HH:MM" -> { tempos: [], falhas: 0 }',
        '  // 1) Leia só os CLIQUE válidos e agrupe por minuto.',
        '  // 2) Percorra os minutos em ordem e ache o primeiro acima do limite.',
        "  return 'OK';",
        '}',
      ].join('\n'),
      python: [
        '# Limite: {limiteErro}% · timeout: {timeoutMs} ms · volume mínimo: {minReq} cliques no minuto.',
        'def diagnosticar(linhas):',
        '    minutos = dict()  # "HH:MM" -> [tempos, falhas]',
        '    # 1) Leia só os CLIQUE válidos e agrupe por minuto.',
        '    # 2) Percorra os minutos em ordem e ache o primeiro acima do limite.',
        '    return "OK"',
      ].join('\n'),
      java: [
        '// Limite: {limiteErro}% · timeout: {timeoutMs} ms · volume mínimo: {minReq} cliques no minuto.',
        'static String diagnosticar(List<String> linhas) {',
        '    Map<String, List<Integer>> tempos = new TreeMap<>(); // "HH:MM" em ordem',
        '    // 1) Leia só os CLIQUE válidos e agrupe por minuto.',
        '    // 2) Percorra os minutos em ordem e ache o primeiro acima do limite.',
        '    return "OK";',
        '}',
      ].join('\n'),
      csharp: [
        '// Limite: {limiteErro}% · timeout: {timeoutMs} ms · volume mínimo: {minReq} cliques no minuto.',
        'static string Diagnosticar(List<string> linhas)',
        '{',
        '    var tempos = new SortedDictionary<string, List<int>>(StringComparer.Ordinal); // "HH:MM" em ordem',
        '    // 1) Leia só os CLIQUE válidos e agrupe por minuto.',
        '    // 2) Percorra os minutos em ordem e ache o primeiro acima do limite.',
        '    return "OK";',
        '}',
      ].join('\n'),
    },
    local: {
      input: ['uma linha com `k` (quantas linhas tem o log);', '`k` linhas do log, como vieram.'],
      output: ['`HH:MM falhas/total p95` do minuto em que o incidente começou (ex.: `14:07 9/31 2780`), ou `OK`.'],
      encodeCase: (_p, args) => {
        const linhas = args[0] as string[];
        return [String(linhas.length), ...linhas];
      },
      encodeResult: (_p, result) => String(result),
      main: MAIN_DIAGNOSTICO,
    },
    tags: [
      { id: 'ok', hint: 'Nenhum minuto passa do limite: a resposta é OK.' },
      { id: 'erro-5xx', hint: 'Incidente por respostas 5xx.' },
      { id: 'timeout', hint: 'Incidente só por lentidão (ms acima do timeout, com status 200).' },
      { id: 'limite-exato', hint: 'Minuto com a taxa EXATAMENTE no limite: ainda não é incidente.' },
      { id: 'poucas-req', hint: 'Minuto com 100% de falha, mas abaixo do volume mínimo.' },
      { id: 'ms-igual', hint: 'Cliques com ms exatamente igual ao timeout: estão no prazo.' },
      { id: 'lixo', hint: 'Linhas inválidas que parecem erro (código ruim com 503, status 5O3…).' },
      { id: 'criar', hint: 'Linhas CRIAR no meio dos cliques: não são requisições de redirecionamento.' },
      { id: 'p95', hint: 'Confira a posição do p95: ⌈0,95 × total⌉, contando de 1.' },
      { id: 'vazio', hint: 'Log vazio.' },
    ],
    tests: (p, rng) => {
      const cases: MissionTestCase[] = [];
      const add = (tag: string, linhas: string[]) => cases.push({ tag, args: [linhas] });
      const lim = num(p, 'limiteErro');
      const minReq = num(p, 'minReq');
      const ns = (n: number) => Array.from({ length: n }, () => normal(rng, p));
      add('ok', caso(rng, p, ns(rng.int(4, 7)), { ignoradas: 2 }));
      add('erro-5xx', caso(rng, p, [...ns(rng.int(2, 5)), incidente(rng, p, '5xx'), incidente(rng, p, 'misto'), normal(rng, p)]));
      add('timeout', caso(rng, p, [...ns(rng.int(2, 4)), incidente(rng, p, 'timeout'), normal(rng, p)]));
      {
        // Exatamente no limite: 20 cliques (≥ volume mínimo), falhas = limite% de 20 (1, 2 ou 4).
        const exato: Min = { total: 20, f5xx: (lim * 20) / 100 };
        add('limite-exato', caso(rng, p, [normal(rng, p), exato, ...(rng.next() < 0.5 ? [incidente(rng, p, 'misto')] : ns(2))]));
      }
      {
        const poucas: Min = { total: minReq - rng.int(1, 4), f5xx: 0 };
        poucas.f5xx = poucas.total;
        add('poucas-req', caso(rng, p, [normal(rng, p), poucas, normal(rng, p), ...(rng.next() < 0.5 ? [incidente(rng, p, '5xx')] : [])]));
      }
      {
        // No limite + cliques com ms = timeout: contá-los como falha passaria do limite.
        const total = 20;
        const max = Math.floor((lim * total) / 100);
        add('ms-igual', caso(rng, p, [normal(rng, p), { total, f5xx: max, msIgual: 3 }, normal(rng, p)]));
      }
      {
        const n = normal(rng, p);
        n.lixo = Math.floor((lim * n.total) / 100) + 3;
        add('lixo', caso(rng, p, [normal(rng, p), n, normal(rng, p), incidente(rng, p, 'misto')], { invalidas: 4, ignoradas: 3 }));
      }
      {
        // Incidente que "some" se os CRIAR forem contados como requisições.
        const inc = incidente(rng, p, '5xx', minReq + rng.int(0, 10));
        inc.criar = inc.total * 2;
        add('criar', caso(rng, p, [normal(rng, p, { criar: 3 }), inc, normal(rng, p)]));
      }
      add('p95', caso(rng, p, [normal(rng, p), incidente(rng, p, 'timeout', rng.pick([minReq + 1, 21, 37, 41]))]));
      add('vazio', []);
      for (let i = 0; i < 4; i++) {
        const mins = ns(rng.int(3, 8));
        if (rng.next() < 0.7) mins.splice(rng.int(1, mins.length), 0, incidente(rng, p, rng.pick(['5xx', 'timeout', 'misto'] as const)));
        add(rng.pick(['ok', 'erro-5xx', 'timeout', 'lixo']), caso(rng, p, mins, { invalidas: rng.int(0, 5), ignoradas: rng.int(0, 3) }));
      }
      return cases;
    },
    validArgs: (_p, args) => {
      const linhas = args[0];
      if (!Array.isArray(linhas) || args.length !== 1) return 'esperado [linhas]';
      if (!linhas.every((l) => typeof l === 'string' && asciiLinha(l) && l.length <= 200)) return 'linha fora de ASCII imprimível';
      return null;
    },
    solve: (p, args) => diagnostico(p, args[0] as string[]),
    reference: {
      javascript: String.raw`function diagnosticar(linhas) {
  const COMENTARIO = '{comentario}';
  const COD_MIN = {codMin};
  const COD_MAX = {codMax};
  const LIMITE_ERRO = {limiteErro}; // %
  const TIMEOUT_MS = {timeoutMs};
  const MIN_REQ = {minReq};
  const minutos = new Map(); // "HH:MM" -> { tempos, falhas }
  for (const bruta of linhas) {
    const linha = bruta.trim();
    if (linha === '' || linha.startsWith(COMENTARIO)) continue;
    const f = linha.split(/ +/);
    if (f.length !== 5 || f[1] !== 'CLIQUE') continue;
    const [h, , cod, st, ms] = f;
    if (!/^\d\d:\d\d:\d\d$/.test(h) || Number(h.slice(0, 2)) > 23 || Number(h.slice(3, 5)) > 59 || Number(h.slice(6)) > 59) continue;
    if (cod.length < COD_MIN || cod.length > COD_MAX || !/^[a-z0-9]+$/.test(cod)) continue;
    if (!/^\d{3}$/.test(st) || Number(st) < 100 || Number(st) > 599 || !/^\d{1,6}$/.test(ms)) continue;
    const chave = h.slice(0, 5);
    if (!minutos.has(chave)) minutos.set(chave, { tempos: [], falhas: 0 });
    const m = minutos.get(chave);
    m.tempos.push(Number(ms));
    if (Number(st) >= 500 || Number(ms) > TIMEOUT_MS) m.falhas++;
  }
  for (const chave of [...minutos.keys()].sort()) {
    const { tempos, falhas } = minutos.get(chave);
    const total = tempos.length;
    if (total >= MIN_REQ && falhas * 100 > LIMITE_ERRO * total) {
      tempos.sort((a, b) => a - b);
      const p95 = tempos[Math.floor((95 * total + 99) / 100) - 1];
      return chave + ' ' + falhas + '/' + total + ' ' + p95;
    }
  }
  return 'OK';
}`,
      python: String.raw`import re


def diagnosticar(linhas):
    limite_erro, timeout_ms, min_req = {limiteErro}, {timeoutMs}, {minReq}
    minutos = dict()  # "HH:MM" -> [tempos, falhas]
    for bruta in linhas:
        linha = bruta.strip()
        if not linha or linha.startswith("{comentario}"):
            continue
        f = linha.split()
        if len(f) != 5 or f[1] != "CLIQUE":
            continue
        hora, _, cod, status, ms = f
        if not re.fullmatch(r"[0-9]{2}:[0-9]{2}:[0-9]{2}", hora):
            continue
        if int(hora[0:2]) > 23 or int(hora[3:5]) > 59 or int(hora[6:8]) > 59:
            continue
        if not ({codMin} <= len(cod) <= {codMax} and re.fullmatch(r"[a-z0-9]+", cod)):
            continue
        if not (re.fullmatch(r"[0-9]{3}", status) and 100 <= int(status) <= 599 and re.fullmatch(r"[0-9]{1,6}", ms)):
            continue
        m = minutos.setdefault(hora[0:5], [[], 0])
        m[0].append(int(ms))
        if int(status) >= 500 or int(ms) > timeout_ms:
            m[1] += 1
    for chave in sorted(minutos):
        tempos, falhas = minutos[chave]
        total = len(tempos)
        if total >= min_req and falhas * 100 > limite_erro * total:
            tempos.sort()
            p95 = tempos[(95 * total + 99) // 100 - 1]
            return chave + " " + str(falhas) + "/" + str(total) + " " + str(p95)
    return "OK"`,
      java: String.raw`static String diagnosticar(List<String> linhas) {
    final int limiteErro = {limiteErro}, timeoutMs = {timeoutMs}, minReq = {minReq};
    Map<String, List<Integer>> tempos = new TreeMap<>(); // "HH:MM" em ordem
    Map<String, Integer> falhas = new HashMap<>();
    for (String bruta : linhas) {
        String linha = bruta.strip();
        if (linha.isEmpty() || linha.startsWith("{comentario}")) continue;
        String[] f = linha.split(" +");
        if (f.length != 5 || !f[1].equals("CLIQUE")) continue;
        String h = f[0], cod = f[2];
        if (!h.matches("[0-9]{2}:[0-9]{2}:[0-9]{2}") || Integer.parseInt(h.substring(0, 2)) > 23
                || Integer.parseInt(h.substring(3, 5)) > 59 || Integer.parseInt(h.substring(6, 8)) > 59) continue;
        if (cod.length() < {codMin} || cod.length() > {codMax} || !cod.matches("[a-z0-9]+")) continue;
        if (!f[3].matches("[0-9]{3}") || !f[4].matches("[0-9]{1,6}")) continue;
        int status = Integer.parseInt(f[3]);
        int ms = Integer.parseInt(f[4]);
        if (status < 100 || status > 599) continue;
        String chave = h.substring(0, 5);
        tempos.computeIfAbsent(chave, k -> new ArrayList<>()).add(ms);
        if (status >= 500 || ms > timeoutMs) falhas.merge(chave, 1, Integer::sum);
    }
    for (Map.Entry<String, List<Integer>> e : tempos.entrySet()) {
        List<Integer> lista = e.getValue();
        int total = lista.size();
        int f = falhas.getOrDefault(e.getKey(), 0);
        if (total >= minReq && f * 100 > limiteErro * total) {
            Collections.sort(lista);
            int p95 = lista.get((95 * total + 99) / 100 - 1);
            return e.getKey() + " " + f + "/" + total + " " + p95;
        }
    }
    return "OK";
}`,
      csharp: String.raw`static string Diagnosticar(List<string> linhas)
{
    const int LimiteErro = {limiteErro}, TimeoutMs = {timeoutMs}, MinReq = {minReq};
    var tempos = new SortedDictionary<string, List<int>>(StringComparer.Ordinal); // "HH:MM" em ordem
    var falhas = new Dictionary<string, int>();
    foreach (var bruta in linhas)
    {
        var linha = bruta.Trim();
        if (linha.Length == 0 || linha.StartsWith("{comentario}", StringComparison.Ordinal)) continue;
        var f = linha.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (f.Length != 5 || f[1] != "CLIQUE") continue;
        string h = f[0], cod = f[2];
        if (!(h.Length == 8 && h[2] == ':' && h[5] == ':' && SoDigitos(h[..2], 2, 2) && SoDigitos(h[3..5], 2, 2) && SoDigitos(h[6..], 2, 2))) continue;
        if (int.Parse(h[..2]) > 23 || int.Parse(h[3..5]) > 59 || int.Parse(h[6..]) > 59) continue;
        if (cod.Length < {codMin} || cod.Length > {codMax} || !cod.All(ch => ch is >= 'a' and <= 'z' or >= '0' and <= '9')) continue;
        if (!SoDigitos(f[3], 3, 3) || !SoDigitos(f[4], 1, 6)) continue;
        int status = int.Parse(f[3]);
        int ms = int.Parse(f[4]);
        if (status is < 100 or > 599) continue;
        string chave = h[..5];
        if (!tempos.TryGetValue(chave, out var lista)) tempos[chave] = lista = new List<int>();
        lista.Add(ms);
        if (status >= 500 || ms > TimeoutMs) falhas[chave] = falhas.GetValueOrDefault(chave) + 1;
    }
    foreach (var (chave, lista) in tempos)
    {
        int total = lista.Count;
        int f = falhas.GetValueOrDefault(chave);
        if (total >= MinReq && f * 100 > LimiteErro * total)
        {
            lista.Sort();
            int p95 = lista[(95 * total + 99) / 100 - 1];
            return chave + " " + f + "/" + total + " " + p95;
        }
    }
    return "OK";
}

static bool SoDigitos(string s, int min, int max) =>
    s.Length >= min && s.Length <= max && s.All(ch => ch >= '0' && ch <= '9');`,
    },
    timeoutMs: 2000,
  },
};
