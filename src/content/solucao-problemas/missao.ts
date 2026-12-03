import type { AiMission, MissionParams, MissionRng, MissionTestCase } from '../types';

/*
 * MISSÃO COM IA — Solução de Problemas: "Plantão: achar a causa nos logs".
 * Missão de CÓDIGO: o aluno entrega `analisarLogs(linhas)` em JS. O app roda contra logs gerados pela
 * semente: fora de ordem, com linhas malformadas, empates, percentil em posição exata e uma
 * "tempestade de retry" (o mesmo request id repetido dezenas de vezes). O teste "grande" é um dia inteiro de
 * tráfego (dezenas de milhares de linhas, milhares de rotas): agrupar numa passada passa com folga, e refazer
 * o filtro da lista para cada rota estoura o tempo. `slowReference` prova isso no validador.
 */

const num = (p: MissionParams, k: string) => p[k] as number;

const ROTAS = ['/login', '/checkout', '/busca', '/perfil', '/pagamento', '/catalogo', '/frete', '/pedidos'];
const BASE_EPOCH = 1_767_225_600_000; // 2026-01-01T00:00:00Z

type Reg = { ts: number; rota: string; status: number; lat: number; id: string };

/* ------------------------------------------------------------------ */
/* Oráculo (TS): independente da referência em JS                       */
/* ------------------------------------------------------------------ */

type Saida = {
  rota: string | null;
  p: number | null;
  amostras: number;
  picoInicio: number | null;
  picoErros: number;
  idsErro: string[];
  malformadas: number;
};

function parse(p: MissionParams, bruta: string): Reg | 'vazia' | null {
  const s = bruta.trim();
  if (s === '') return 'vazia';
  const c = s.split(String(p.sep));
  if (c.length !== 5) return null;
  const [ts, rota, status, lat, id] = c;
  const inteiro = /^[0-9]+$/;
  if (!inteiro.test(ts) || !inteiro.test(status) || !inteiro.test(lat) || rota === '' || id === '') return null;
  const st = Number(status);
  if (st < 100 || st > 599) return null;
  return { ts: Number(ts), rota, status: st, lat: Number(lat), id };
}

function analisar(p: MissionParams, linhas: string[]): Saida {
  const W = num(p, 'janelaMs');
  const pct = num(p, 'pct');
  const min = num(p, 'minAmostras');
  const rotas = new Map<string, number[]>();
  const janelas = new Map<number, { n: number; ids: Set<string> }>();
  let malformadas = 0;
  for (const bruta of linhas) {
    const r = parse(p, bruta);
    if (r === 'vazia') continue;
    if (r === null) { malformadas++; continue; }
    if (!rotas.has(r.rota)) rotas.set(r.rota, []);
    rotas.get(r.rota)!.push(r.lat);
    if (r.status >= 500) {
      const ini = Math.floor(r.ts / W) * W;
      const j = janelas.get(ini) ?? { n: 0, ids: new Set<string>() };
      j.n++;
      j.ids.add(r.id);
      janelas.set(ini, j);
    }
  }
  let pior: { rota: string; p: number; n: number } | null = null;
  for (const [rota, v] of rotas) {
    if (v.length < min) continue;
    const ord = [...v].sort((a, b) => a - b);
    const pos = Math.floor((pct * ord.length + 99) / 100); // ceil(pct × n ÷ 100) em inteiros
    const val = ord[pos - 1];
    if (pior === null || val > pior.p || (val === pior.p && rota < pior.rota)) pior = { rota, p: val, n: ord.length };
  }
  let pico: { ini: number; n: number; ids: Set<string> } | null = null;
  for (const [ini, j] of janelas) {
    if (pico === null || j.n > pico.n || (j.n === pico.n && ini < pico.ini)) pico = { ini, n: j.n, ids: j.ids };
  }
  return {
    rota: pior ? pior.rota : null,
    p: pior ? pior.p : null,
    amostras: pior ? pior.n : 0,
    picoInicio: pico ? pico.ini : null,
    picoErros: pico ? pico.n : 0,
    idsErro: pico ? [...pico.ids].sort() : [],
    malformadas,
  };
}

/* ------------------------------------------------------------------ */
/* Geradores de logs                                                    */
/* ------------------------------------------------------------------ */

const fmt = (p: MissionParams, r: Reg) => [r.ts, r.rota, r.status, r.lat, r.id].join(String(p.sep));

function idGen(rng: MissionRng) {
  let k = rng.int(4000, 9000);
  return () => `req-${(k++).toString(36)}`;
}

type Base = { n: number; rotas: string[]; spanMs: number; erroPct: number; origem: number };

/** Logs válidos: latências com cauda, 5xx concentrados numa "explosão" e 2xx/4xx no resto. */
function logsValidos(rng: MissionRng, id: () => string, b: Base): Reg[] {
  const out: Reg[] = [];
  const centro = b.origem + rng.int(0, b.spanMs - 1);
  for (let i = 0; i < b.n; i++) {
    const rota = rng.pick(b.rotas);
    const perto = rng.next() < 0.5;
    const ts = perto ? Math.min(b.origem + b.spanMs - 1, Math.max(b.origem, centro + rng.int(-20_000, 20_000))) : b.origem + rng.int(0, b.spanMs - 1);
    const erro = rng.next() * 100 < (perto ? b.erroPct * 3 : b.erroPct);
    const lat = rng.int(15, 220) + (rng.next() < 0.06 ? rng.int(400, 4000) : 0);
    out.push({ ts, rota, status: erro ? rng.pick([500, 502, 503, 504]) : rng.pick([200, 200, 200, 201, 204, 304, 404]), lat, id: id() });
  }
  return out;
}

const embaralhar = (rng: MissionRng, p: MissionParams, regs: Reg[]) => rng.shuffle(regs.map((r) => fmt(p, r)));

/** Quebra uma linha válida de 10 jeitos diferentes. */
function quebrar(p: MissionParams, r: Reg, tipo: number): string {
  const sep = String(p.sep);
  switch (tipo % 10) {
    case 0: return fmt(p, { ...r, lat: `${r.lat}ms` as unknown as number });
    case 1: return fmt(p, { ...r, lat: -(r.lat + 1) });
    case 2: return fmt(p, { ...r, lat: `${r.lat}.5` as unknown as number });
    case 3: return `${fmt(p, r)}${sep}extra`;
    case 4: return [r.ts, r.rota, r.status, r.lat].join(sep);
    case 5: return fmt(p, { ...r, status: ` ${r.status}` as unknown as number });
    case 6: return fmt(p, { ...r, ts: 'ontem' as unknown as number });
    case 7: return fmt(p, { ...r, rota: '' });
    case 8: return fmt(p, { ...r, status: 999 });
    default: return fmt(p, { ...r, lat: '' as unknown as number });
  }
}

const PREFIXOS = ['/produto', '/pedido', '/cliente', '/carrinho', '/loja', '/cupom', '/avaliacao', '/entrega'];
const DIA_MS = 86_400_000;

/**
 * Um dia inteiro de tráfego: dezenas de milhares de linhas, milhares de rotas (o caminho leva um id),
 * erros de fundo espalhados pelo dia, um incidente com tempestade de retries e um pouco de lixo.
 * Agrupar numa passada leva centenas de ms; refazer `filter`/`sort` para cada rota (rotas × linhas,
 * centenas de milhões de checagens) estoura o tempo.
 */
function diaInteiro(rng: MissionRng, p: MissionParams, id: () => string): string[] {
  const sep = String(p.sep);
  const W = num(p, 'janelaMs');
  const n = rng.int(90_000, 99_000);
  const nRotas = rng.int(8000, 9000);
  const rotas: string[] = [];
  const vistas = new Set<string>();
  while (rotas.length < nRotas) {
    const r = `${rng.pick(PREFIXOS)}/${rng.int(1, 99_999)}`;
    if (!vistas.has(r)) { vistas.add(r); rotas.push(r); }
  }
  const origem = BASE_EPOCH + rng.int(1, 30) * DIA_MS; // meia-noite (UTC) de um dia de janeiro
  const incidente = origem + rng.int(8 * 60, 20 * 60) * 60_000; // começa num minuto cheio (múltiplo da janela)
  const presos = Array.from({ length: rng.int(150, 250) }, () => id());
  const linhas: string[] = [];
  for (let i = 0; i < n; i++) {
    const rota = rotas[rng.int(0, nRotas - 1)];
    const lat = rng.int(15, 220) + (rng.next() < 0.06 ? rng.int(400, 4000) : 0);
    if (rng.next() < 0.04) {
      // Tempestade: pedidos presos tentando de novo ao longo de 3 janelas.
      linhas.push([incidente + rng.int(0, 3 * W - 1), rota, rng.pick([502, 503, 504]), lat, rng.pick(presos)].join(sep));
    } else {
      const status = rng.next() < 0.02 ? rng.pick([500, 502, 503, 504]) : rng.pick([200, 200, 200, 201, 204, 304, 404]);
      linhas.push([origem + rng.int(0, DIA_MS - 1), rota, status, lat, id()].join(sep));
    }
  }
  for (let i = 0; i < 200; i++) {
    linhas.push(quebrar(p, { ts: origem + rng.int(0, DIA_MS - 1), rota: rng.pick(rotas), status: 500, lat: rng.int(15, 220), id: id() }, i));
  }
  linhas.push('', '   ');
  return rng.shuffle(linhas);
}

export const mission: AiMission = {
  id: 'solucao-problemas-missao',
  title: 'Missão com IA: plantão nos logs',
  summary: 'Analise logs reais de um incidente (fora de ordem, com lixo e retries em tempestade), ache a rota mais lenta e o minuto do pico, e confira o código da IA.',
  minutes: 45,
  passPercent: 70,

  params: {
    generate: (rng) => {
      const pct = rng.pick([95, 99]);
      const minAmostras = rng.pick([5, 8, 10]);
      const janelaS = rng.pick([30, 60]);
      const sep = rng.pick(['|', ';']);
      const p: MissionParams = {
        pct,
        minAmostras,
        janelaS,
        janelaMs: janelaS * 1000,
        sep,
        sepNome: sep === '|' ? 'barra vertical' : 'ponto e vírgula',
      };
      // Plano: posição do percentil, janela de um instante e o exemplo de linhas.
      p.exN = pct === 95 ? rng.pick([130, 250, 330, 470]) : rng.pick([150, 230, 340, 560]);
      p.exPos = Math.floor((pct * (p.exN as number) + 99) / 100);
      p.exTs = rng.int(100_000, 900_000);
      p.exIni = Math.floor((p.exTs as number) / (janelaS * 1000)) * janelaS * 1000;
      // Curva "429 + Retry-After".
      p.cl = rng.pick([200, 500, 800]);
      p.rtMs = rng.pick([100, 200, 250]);
      p.ra = rng.pick([2, 5, 10]);
      // Curva "regiões com skew".
      p.skew = rng.pick([3, 5, 8]);
      p.skewTs = rng.int(200_000, 800_000);
      // Curva "backoff + orçamento".
      p.rtBase = rng.pick([100, 200, 250, 500]);
      p.rtT = rng.pick([4, 5, 6]);
      p.orcPct = rng.pick([10, 20]);
      p.orcRps = rng.pick([500, 1000, 2000]);
      return p;
    },
    shown: [
      { key: 'sepNome', label: 'Separador dos campos', format: '{sepNome} ({sep})' },
      { key: 'pct', label: 'Percentil de latência', format: 'p{pct}' },
      { key: 'minAmostras', label: 'Mínimo de requisições válidas por rota', format: '{minAmostras}' },
      { key: 'janelaS', label: 'Janela do pico de erros', format: '{janelaS} s ({janelaMs|n} ms)' },
    ],
  },

  brief: [
    'Quinta, 14h: o checkout ficou lento e o plantão recebeu um arquivo de logs de vários servidores. Escreva `{{js=analisarLogs(linhas) | py=analisar_logs(linhas) | java=analisarLogs(linhas) | cs=AnalisarLogs(linhas)}}`, que aponta a **rota mais lenta**, a **janela com mais erros** e os **ids** para rastrear esses erros.',
    '**Volume:** o arquivo real cobre **um dia inteiro** de tráfego: dezenas de milhares de linhas e **milhares de rotas** diferentes (o caminho leva um id, como `/produto/48213`). O app dá **2 segundos** para todos os testes juntos: pense no custo de cada passo antes de aceitar o código.',
    '**Formato:** cada linha tem 5 campos separados por {sepNome} ({sep}): `epochMs{sep}rota{sep}status{sep}latenciaMs{sep}requestId`. As linhas **não vêm em ordem** (vários servidores gravam em paralelo), e o `requestId` se repete quando o cliente tenta de novo.',
    '**Linha válida:** exatamente 5 campos; `epochMs` e `latenciaMs` são inteiros ≥ 0 e `status` é um inteiro de 100 a 599, todos só com dígitos (sem espaços, sinal, ponto ou unidade); `rota` e `requestId` não são vazios. As pontas da linha podem ter espaços ou quebra de linha: ignore-os. Linha em branco é ignorada e **não** conta. Qualquer outra linha é **malformada**: não entra nas contas e é contada.',
    '**Rota mais lenta:** para cada rota com **pelo menos {minAmostras}** linhas válidas, calcule o p{pct} da latência pelo método da posição (ranking): ordene em ordem crescente e pegue o item na posição ⌈{pct} × n ÷ 100⌉ (a primeira posição é a 1). Vence a rota com o maior valor; se empatar, a que vier primeiro em ordem alfabética simples dos códigos de caractere (`{{js=a < b | py=a < b | java=a.compareTo(b) < 0 | cs=string.CompareOrdinal(a, b) < 0}}`).',
    '**Pico de erros:** erro é `status >= 500`. As janelas são fixas, alinhadas ao zero: a janela de um instante começa em `floor(epochMs ÷ janela) × janela`, com janela de {janelaMs|n} ms. O pico é a janela com **mais linhas de erro**; empate vai para a janela mais antiga.',
    '**Saída:** {{js=um objeto `{ rota, p, amostras, picoInicio, picoErros, idsErro, malformadas }` | py=um dicionário com as chaves `rota`, `p`, `amostras`, `picoInicio`, `picoErros`, `idsErro` e `malformadas` | java=um `Relatorio` (record) com `rota`, `p`, `amostras`, `picoInicio`, `picoErros`, `idsErro` e `malformadas` | cs=um `Relatorio` (record) com `Rota`, `P`, `Amostras`, `PicoInicio`, `PicoErros`, `IdsErro` e `Malformadas`}}. `idsErro` lista os requestIds **distintos** com erro na janela do pico, em ordem alfabética simples. Sem rota elegível: `rota` e `p` são `{{js=null | py=None | java=null | cs=null}}` e `amostras` é 0. Sem nenhum erro: `picoInicio` é `{{js=null | py=None | java=null | cs=null}}`, `picoErros` é 0 e `idsErro` é {{js=`[]` | py=uma lista vazia | java=uma lista vazia | cs=uma lista vazia}}. A função não pode alterar a lista recebida.',
  ],
  deliverable: 'O código {{js=JavaScript da função `analisarLogs` | py=Python da função `analisar_logs` | java=Java do método `analisarLogs` | cs=C# do método `AnalisarLogs`}}, que o app roda contra logs ocultos (desordenados, com lixo, empates, uma tempestade de retries e um dia inteiro de tráfego).',

  plan: {
    intro: 'Antes de abrir a IA, decida como vai investigar: que contas fazer à mão, que linhas descartar e que armadilhas cobrar dela. Estas respostas viram o seu critério de aceite.',
    questions: (p) => {
      const s = String(p.sep);
      const ex = (campos: (string | number)[]) => campos.join(s);
      const ts = 1_767_225_600_000;
      const opts = [
        ex([ts, '/pagamento', 500, 412, 'req-9']),
        ex([ts, '/pagamento', 200, '412ms', 'req-1']),
        ex([ts, '/pagamento', 200, -5, 'req-2']),
        ex([ts, '/pagamento', 200, '12.5', 'req-3']),
        `${ex([ts, '/pagamento', 200, 87, 'req-4'])}${s}extra`,
        ex([ts, '/pagamento', 404, 87, 'req-5']),
      ];
      return [
        {
          type: 'numeric',
          prompt: `Uma rota tem **${num(p, 'exN')}** linhas válidas, ordenadas da menor para a maior latência. Em que posição (a primeira é a 1) está o **p${num(p, 'pct')}** pelo método da posição, ⌈${num(p, 'pct')} × n ÷ 100⌉?`,
          answer: num(p, 'exPos'),
          explanation: `${num(p, 'pct')} × ${num(p, 'exN')} ÷ 100 = ${(num(p, 'pct') * num(p, 'exN')) / 100}, arredondado para cima = ${num(p, 'exPos')}. No código, o índice do array é essa posição menos 1. Com n < 100 e p99 (ou n < 20 e p95), a posição é a do último item: o percentil é o próprio máximo.`,
        },
        {
          type: 'numeric',
          prompt: `Uma linha de erro tem epochMs = ${num(p, 'exTs').toLocaleString('pt-BR')}. Com janelas de ${num(p, 'janelaS')} s, em que epochMs a janela dela **começa**?`,
          answer: num(p, 'exIni'),
          unit: 'ms',
          explanation: `floor(${num(p, 'exTs')} ÷ ${num(p, 'janelaMs')}) × ${num(p, 'janelaMs')} = ${num(p, 'exIni')}. A janela é fechada no começo e aberta no fim: o instante que cai exatamente em um múltiplo de ${num(p, 'janelaMs')} abre a janela seguinte.`,
        },
        {
          type: 'multi',
          prompt: 'Quais destas linhas são **malformadas** pelas regras? (Marque todas.)',
          options: opts,
          answers: [1, 2, 3, 4],
          explanation: 'Unidade colada (`412ms`), latência negativa, latência decimal e um 6º campo violam a regra de "5 campos só com dígitos". As linhas com status 500 e 404 (latência 412 e 87, 5 campos só com dígitos) são válidas; a de 404 só não conta como erro do servidor. Cobre isso no prompt: {{js=`parseInt` e `Number` aceitam "412ms"/" 200" de jeitos diferentes e escondem o lixo. | py=`int()` aceita " 200", "+5" e "1_000" e só reclama do resto: sozinho, deixa passar sinal, espaços e campos a mais. | java=`Integer.parseInt` aceita "+5" e "-5" e só reclama do resto: sozinho, deixa passar sinal e campos a mais. | cs=`int.Parse` e `int.TryParse` aceitam " 200", "+5" e "-5": sozinhos, deixam passar sinal, espaços e campos a mais.}}',
        },
        {
          type: 'mcq',
          prompt: 'As linhas chegam **fora de ordem** (servidores diferentes gravam em paralelo). Qual abordagem é segura?',
          options: [
            'Agrupar por rota e por janela (`floor(ts ÷ janela)`) e contar: a ordem das linhas não importa',
            'Percorrer em ordem de chegada e fechar a janela quando o timestamp "passar" do fim',
            'Ordenar tudo pelo texto da linha e confiar na ordem alfabética',
            'Descartar as linhas cujo timestamp for menor que o da linha anterior',
          ],
          answer: 0,
          explanation: 'Agrupar por chave não depende da ordem. Varredura com "janela atual" quebra quando o timestamp volta; ordenar pelo texto ou descartar linhas atrasadas perde dados (e o atraso é justamente o que acontece em incidentes).',
        },
        {
          type: 'mcq',
          prompt: 'Num cliente com retry agressivo, o mesmo `requestId` aparece 8 vezes com 503 na mesma janela. O que `picoErros` e `idsErro` devem mostrar?',
          options: [
            'picoErros conta as 8 linhas; idsErro lista o id uma vez só',
            'picoErros conta 1; idsErro lista o id 8 vezes',
            'As duas contam 8',
            'As duas contam 1',
          ],
          answer: 0,
          explanation: 'O volume de linhas mostra o tamanho da tempestade; os ids distintos mostram quantos pedidos de verdade estão sofrendo. Uma lista de ids repetidos não ajuda a rastrear nada.',
        },
        {
          type: 'mcq',
          prompt: 'O arquivo real tem um dia inteiro de tráfego: cerca de **95 mil** linhas e **8,5 mil** rotas. Qual plano faz menos trabalho com esse volume?',
          options: [
            'Uma passada só: juntar as latências num {{js=`Map` | py=`dict` | java=`HashMap` | cs=`Dictionary`}} por rota e os erros num {{js=`Map` | py=`dict` | java=`HashMap` | cs=`Dictionary`}} por janela; depois ordenar cada rota uma vez',
            'Para cada rota distinta, filtrar a lista inteira de linhas e ordenar o que sobrou',
            'Para cada janela que teve erro, filtrar a lista inteira de linhas e contar os erros dela',
            'Guardar os ids numa {{js=lista e conferir com `includes` | py=lista e conferir com `in` | java=lista e conferir com `contains` | cs=lista e conferir com `Contains`}} antes de cada inserção',
          ],
          answer: 0,
          explanation: 'Filtrar a lista inteira para cada rota são 8,5 mil × 95 mil ≈ 800 milhões de checagens (segundos em {{js=JavaScript | py=Python | java=Java | cs=C#}}). Filtrar para cada janela também multiplica: um dia tem milhares de janelas. {{js=`includes` | py=`in` | java=`contains` | cs=`Contains`}} percorre a lista a cada inserção, então o custo cresce com o quadrado do número de ids. Agrupar numa passada custa O(n), e ordenar cada rota uma vez soma O(n log n) no total.',
        },
      ];
    },
  },

  prompt: {
    intro: 'Agora a IA entra. Escreva o pedido com as regras da sua semente. Em vez de só pedir o código, peça que ela **liste as armadilhas** (linhas lixo, empates, posição do percentil, retries repetidos, o volume de um dia inteiro) e proponha testes para cada uma antes de escrever a função.',
    placeholder: 'Ex.: Quero em {{js=JavaScript a função analisarLogs(linhas) | py=Python a função analisar_logs(linhas) | java=Java o método analisarLogs(linhas) | cs=C# o método AnalisarLogs(linhas)}}. Formato da linha: … Linhas malformadas são… Percentil: … Janela de … Antes do código, liste as armadilhas e proponha testes de borda…',
    minChars: 260,
    checks: [
      { label: 'Cita o nome da função ({{js=analisarLogs | py=analisar_logs | java=analisarLogs | cs=AnalisarLogs}})', anyOf: ['{{js=analisarLogs | py=analisar_logs | java=analisarLogs | cs=AnalisarLogs}}'] },
      { label: 'Cita o percentil (p{pct})', anyOf: ['p{pct}', 'percentil {pct}', '{pct}%', 'p {pct}', '{pct} por cento'] },
      { label: 'Diz como calcular a posição do percentil', anyOf: ['posição', 'posicao', 'ranking', 'nearest', 'ceil', 'arredonda para cima', 'arredondado para cima'] },
      { label: 'Cita o mínimo de linhas por rota ({minAmostras})', anyOf: ['{minAmostras} linhas', '{minAmostras} requisi', '{minAmostras} amostras', 'pelo menos {minAmostras}', 'mínimo de {minAmostras}', 'minimo de {minAmostras}', 'menos de {minAmostras}', '{minAmostras} registros'] },
      { label: 'Cita a janela do pico ({janelaS} s)', anyOf: ['{janelaS} s', '{janelaS}s', '{janelaS} segundos', '{janelaMs}'] },
      { label: 'Descreve o formato com o separador ({sepNome})', anyOf: ['{sep}', '{sepNome}'] },
      { label: 'Trata linhas malformadas', anyOf: ['malformad', 'inválid', 'invalid', 'corromp', 'lixo'] },
      { label: 'Pede testes ou casos de borda', anyOf: ['teste', 'caso de borda', 'casos de borda', 'casos limite'] },
      { label: 'Avisa do volume (um dia inteiro, milhares de rotas)', anyOf: ['dia inteiro', 'milhares', 'mil linhas', 'volume', 'desempenho', 'performance', 'complexidade', 'O(n)', 'uma passada', 'uma só passada'] },
    ],
    rubric: [
      { criterion: 'Define o formato da linha, o que é "malformada" e como contar' },
      { criterion: 'Escreve a conta do percentil sem ambiguidade', hint: 'Ex.: "ordena, pega a posição ceil(p × n ÷ 100), começando em 1".' },
      { criterion: 'Diz como desempatar rotas e janelas' },
      { criterion: 'Cobra o caso de retries repetidos e de logs fora de ordem' },
      { criterion: 'Pede para a IA listar as armadilhas e propor testes antes de codar' },
      { criterion: 'Avisa do volume e cobra uma passada só', hint: 'Ex.: "são dezenas de milhares de linhas e milhares de rotas: agrupe com {{js=Map | py=dict | java=HashMap | cs=Dictionary}}, sem filtrar a lista para cada rota".' },
    ],
  },

  result: {
    kind: 'code',
    functionName: { javascript: 'analisarLogs', python: 'analisar_logs', java: 'analisarLogs', csharp: 'AnalisarLogs' },
    signature: {
      javascript: 'analisarLogs(linhas)',
      python: 'analisar_logs(linhas: list[str]) -> dict',
      java: 'static Relatorio analisarLogs(List<String> linhas)',
      csharp: 'static Relatorio AnalisarLogs(List<string> linhas)',
    },
    starter: {
      javascript: [
        '// Cole aqui o código final, em JavaScript puro.',
        'function analisarLogs(linhas) {',
        '  // ...',
        '  return { rota: null, p: null, amostras: 0, picoInicio: null, picoErros: 0, idsErro: [], malformadas: 0 };',
        '}',
      ].join('\n'),
      python: [
        '# Cole aqui o código final, em Python. As chaves do dicionário são as do enunciado.',
        'def analisar_logs(linhas):',
        '    # ...',
        '    return {"rota": None, "p": None, "amostras": 0, "picoInicio": None, "picoErros": 0, "idsErro": [], "malformadas": 0}',
      ].join('\n'),
      java: [
        '// Cole aqui o método final, em Java. O esqueleto já define:',
        '//   record Relatorio(String rota, Integer p, int amostras, Long picoInicio, int picoErros, List<String> idsErro, int malformadas)',
        '// (null em rota, p e picoInicio quando não houver; java.util.* e java.util.regex.Pattern já importados)',
        'static Relatorio analisarLogs(List<String> linhas) {',
        '    // ...',
        '    return new Relatorio(null, null, 0, null, 0, new ArrayList<>(), 0);',
        '}',
      ].join('\n'),
      csharp: [
        '// Cole aqui o método final, em C#. O esqueleto já define:',
        '//   record Relatorio(string? Rota, int? P, int Amostras, long? PicoInicio, int PicoErros, List<string> IdsErro, int Malformadas)',
        'static Relatorio AnalisarLogs(List<string> linhas)',
        '{',
        '    // ...',
        '    return new Relatorio(null, null, 0, null, 0, new List<string>(), 0);',
        '}',
      ].join('\n'),
    },
    local: {
      input: ['uma linha com `n`, o número de linhas de log;', '`n` linhas de log, **cruas**, como vieram (podem estar em branco, ter espaços nas pontas ou ser malformadas).'],
      output: ['`rota p amostras picoInicio picoErros malformadas ids`, separados por espaço, com os ids do pico separados por vírgula (ex.: `/busca 912 40 1767225660000 7 3 req-a1,req-a2`); `-` no lugar de rota, p e picoInicio nulos e de lista de ids vazia.'],
      encodeCase: (_p, args) => {
        const ls = args[0] as string[];
        return [String(ls.length), ...ls];
      },
      encodeResult: (_p, result) => {
        const r = (result ?? {}) as Partial<Saida>;
        const ou = (v: unknown) => (v === null || v === undefined ? '-' : String(v));
        const ids = Array.isArray(r.idsErro) ? r.idsErro : [];
        return [ou(r.rota), ou(r.p), ou(r.amostras), ou(r.picoInicio), ou(r.picoErros), ou(r.malformadas), ids.length ? ids.join(',') : '-'].join(' ');
      },
      main: {
        javascript: String.raw`const fs = require('fs');

@@FUNCAO@@

// Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
const linhas = fs.readFileSync(process.argv[2] ?? 0, 'utf8').replace(/^﻿/, '').split(/\r?\n/);
const ou = (v) => (v === null || v === undefined ? '-' : String(v));
let pos = 0;
const casos = Number(linhas[pos++]);
const saida = [];
for (let c = 0; c < casos; c++) {
  const n = Number(linhas[pos++]);
  const r = analisarLogs(linhas.slice(pos, pos + n));
  pos += n;
  saida.push([ou(r.rota), ou(r.p), r.amostras, ou(r.picoInicio), r.picoErros, r.malformadas, r.idsErro.length ? r.idsErro.join(',') : '-'].join(' '));
}
console.log(saida.join('\n'));
`,
        python: String.raw`import sys

@@FUNCAO@@


def main():
    # Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
    if len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8-sig", newline="") as f:
            texto = f.read()
    else:
        sys.stdin.reconfigure(encoding="utf-8-sig")
        texto = sys.stdin.read()
    linhas = texto.replace("\r\n", "\n").split("\n")
    ou = lambda v: "-" if v is None else str(v)
    pos = 0
    casos = int(linhas[pos])
    pos += 1
    for _ in range(casos):
        n = int(linhas[pos])
        r = analisar_logs(linhas[pos + 1:pos + 1 + n])
        pos += 1 + n
        ids = ",".join(r["idsErro"]) if r["idsErro"] else "-"
        print(ou(r["rota"]), ou(r["p"]), r["amostras"], ou(r["picoInicio"]), r["picoErros"], r["malformadas"], ids)


main()
`,
        java: String.raw`import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Pattern;

public class Main {

    record Relatorio(String rota, Integer p, int amostras, Long picoInicio, int picoErros, List<String> idsErro, int malformadas) {}

    @@FUNCAO@@

    static String ou(Object v) { return v == null ? "-" : v.toString(); }

    // Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
    public static void main(String[] args) throws IOException {
        InputStream fonte = args.length > 0 ? new FileInputStream(args[0]) : System.in;
        BufferedReader in = new BufferedReader(new InputStreamReader(fonte, StandardCharsets.UTF_8));
        StringBuilder saida = new StringBuilder();
        int casos = Integer.parseInt(in.readLine().replace("﻿", "").trim());
        for (int c = 0; c < casos; c++) {
            int n = Integer.parseInt(in.readLine().trim());
            List<String> linhas = new ArrayList<>(n);
            for (int i = 0; i < n; i++) linhas.add(in.readLine());
            Relatorio r = analisarLogs(linhas);
            String ids = r.idsErro().isEmpty() ? "-" : String.join(",", r.idsErro());
            saida.append(String.join(" ", ou(r.rota()), ou(r.p()), ou(r.amostras()), ou(r.picoInicio()), ou(r.picoErros()), ou(r.malformadas()), ids)).append('\n');
        }
        System.out.print(saida);
    }
}
`,
        csharp: String.raw`using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;

public record Relatorio(string? Rota, int? P, int Amostras, long? PicoInicio, int PicoErros, List<string> IdsErro, int Malformadas);

public static class Program
{
    @@FUNCAO@@

    static string Ou(object? v) => v == null ? "-" : v.ToString()!;

    // Lê o arquivo passado como argumento (ou a entrada padrão) e imprime uma linha por caso.
    public static void Main(string[] args)
    {
        string texto = args.Length > 0 ? File.ReadAllText(args[0], Encoding.UTF8) : Console.In.ReadToEnd();
        string[] linhas = texto.TrimStart('﻿').Replace("\r\n", "\n").Split('\n');
        int pos = 0;
        int casos = int.Parse(linhas[pos++].Trim());
        var saida = new StringBuilder();
        for (int c = 0; c < casos; c++)
        {
            int n = int.Parse(linhas[pos++].Trim());
            var r = AnalisarLogs(linhas.Skip(pos).Take(n).ToList());
            pos += n;
            string ids = r.IdsErro.Count == 0 ? "-" : string.Join(",", r.IdsErro);
            saida.Append(string.Join(" ", Ou(r.Rota), Ou(r.P), Ou(r.Amostras), Ou(r.PicoInicio), Ou(r.PicoErros), Ou(r.Malformadas), ids)).Append('\n');
        }
        Console.Write(saida);
    }
}
`,
      },
      complexity: () => ({
        type: 'mcq',
        prompt: 'O caso "grande" é um dia inteiro de logs: dezenas de milhares de linhas e milhares de rotas. No modo local o app não mede o tempo do seu computador: qual estratégia mantém esse caso rápido?',
        options: [
          'Agrupar numa passada só (um mapa rota → latências e outro janela → erros) e ordenar cada grupo: cerca de O(n log n) no total',
          'Para cada rota, filtrar a lista inteira de linhas de novo: rotas × linhas comparações',
          'Ordenar todas as linhas por horário e comparar cada linha com todas as outras',
          'Reprocessar o arquivo inteiro a cada janela de tempo encontrada',
        ],
        answer: 0,
        explanation: 'Com milhares de rotas e dezenas de milhares de linhas, refazer o filtro por rota multiplica rotas × linhas (dezenas de milhões de passos, ou mais). Agrupar com mapas numa passada custa O(n), e ordenar cada grupo soma O(n log n).',
      }),
    },
    tags: [
      { id: 'basico', hint: 'Logs comuns de poucas rotas, fora de ordem.' },
      { id: 'fora-de-ordem', hint: 'Logs em ordem inversa do tempo.' },
      { id: 'malformadas', hint: 'Mistura de linhas inválidas, em branco e com espaços nas pontas.' },
      { id: 'percentil-exato', hint: 'Número de linhas em que a conta do percentil cai exatamente numa posição.' },
      { id: 'poucas-amostras', hint: 'Rota com poucas linhas e latência enorme; rota com exatamente o mínimo.' },
      { id: 'empate-rota', hint: 'Duas rotas com o mesmo percentil.' },
      { id: 'empate-janela', hint: 'Duas janelas com o mesmo número de erros.' },
      { id: 'limite-janela', hint: 'Erros exatamente no fim e no começo de janelas vizinhas.' },
      { id: 'tempestade', hint: 'O mesmo requestId repetido dezenas de vezes (retry em tempestade).' },
      { id: 'sem-erros', hint: 'Nenhuma linha com status ≥ 500.' },
      { id: 'vazia', hint: 'Nenhuma linha.' },
      { id: 'so-lixo', hint: 'Só linhas malformadas e em branco.' },
      { id: 'grande', hint: 'Um dia inteiro de logs: dezenas de milhares de linhas, milhares de rotas, um pouco de lixo e um incidente. Se estourou o tempo, procure trabalho repetido: filtrar a lista inteira para cada rota multiplica rotas × linhas; agrupe numa passada só.' },
    ],
    tests: (p, rng) => {
      const sep = String(p.sep);
      const W = num(p, 'janelaMs');
      const min = num(p, 'minAmostras');
      const cases: MissionTestCase[] = [];
      const add = (tag: string, linhas: string[]) => cases.push({ tag, args: [linhas] });
      const janela0 = () => BASE_EPOCH + rng.int(1, 40) * W; // início alinhado de uma janela
      const rotasN = (n: number) => rng.shuffle(ROTAS).slice(0, n);

      for (let k = 0; k < 3; k++) {
        const id = idGen(rng);
        const regs = logsValidos(rng, id, { n: rng.int(60, 140), rotas: rotasN(rng.int(3, 4)), spanMs: rng.int(4, 9) * W, erroPct: 6, origem: janela0() });
        add('basico', embaralhar(rng, p, regs));
      }
      {
        const id = idGen(rng);
        const regs = logsValidos(rng, id, { n: 90, rotas: rotasN(3), spanMs: 6 * W, erroPct: 8, origem: janela0() });
        regs.sort((a, b) => b.ts - a.ts);
        add('fora-de-ordem', regs.map((r) => fmt(p, r)));
      }
      {
        // Lixo variado + linhas em branco + válidas com espaços/CRLF + "sequestro" do pico por linhas de 6 campos.
        const id = idGen(rng);
        const origem = janela0();
        const regs = logsValidos(rng, id, { n: 70, rotas: rotasN(3), spanMs: 4 * W, erroPct: 8, origem });
        const reais = regs.filter((r) => r.status >= 500).length;
        const linhas = regs.map((r, i) => (i % 9 === 0 ? `  ${fmt(p, r)}  ` : i % 11 === 0 ? `${fmt(p, r)}\r` : fmt(p, r)));
        const dono = regs[0];
        for (let i = 0; i < 12; i++) linhas.push(quebrar(p, { ...dono, status: i % 2 === 0 ? 500 : 200, id: id() }, i));
        // 6 campos com status 500, longe da janela real: um parser frouxo contaria como pico.
        const longe = origem + 30 * W;
        for (let i = 0; i < reais + 4; i++) linhas.push(`${fmt(p, { ts: longe + i, rota: '/checkout', status: 503, lat: 9000, id: id() })}${sep}extra`);
        // Latência absurda, mas malformada (unidade colada): não pode virar "pior rota".
        linhas.push(fmt(p, { ts: origem, rota: '/lixo', status: 200, lat: '9999999ms' as unknown as number, id: id() }));
        linhas.push('', '   ', '\r');
        add('malformadas', rng.shuffle(linhas));
      }
      {
        // n = 100 por rota: p95 e p99 caem exatamente na posição pct (e o índice é pct - 1).
        const id = idGen(rng);
        const origem = janela0();
        const lats = rng.shuffle(Array.from({ length: 100 }, (_, i) => (i + 1) * 10));
        const regs: Reg[] = lats.map((lat) => ({ ts: origem + rng.int(0, 3 * W - 1), rota: '/pagamento', status: 200, lat, id: id() }));
        const outras = rng.shuffle(Array.from({ length: 100 }, (_, i) => (i + 1) * 7));
        outras.forEach((lat) => regs.push({ ts: origem + rng.int(0, 3 * W - 1), rota: '/busca', status: 200, lat, id: id() }));
        add('percentil-exato', embaralhar(rng, p, regs));
      }
      {
        // Uma rota com (min - 1) linhas e latência gigante; outra com exatamente `min` linhas e latência média.
        const id = idGen(rng);
        const origem = janela0();
        const regs: Reg[] = [];
        for (let i = 0; i < min - 1; i++) regs.push({ ts: origem + i, rota: '/raro', status: 200, lat: 50_000 + i, id: id() });
        for (let i = 0; i < min; i++) regs.push({ ts: origem + 100 + i, rota: '/justo', status: 200, lat: 900 + i * 3, id: id() });
        for (let i = 0; i < 40; i++) regs.push({ ts: origem + 200 + i, rota: '/comum', status: 200, lat: rng.int(20, 400), id: id() });
        add('poucas-amostras', embaralhar(rng, p, regs));
      }
      {
        // Mesmas latências nas duas rotas: vence a menor em ordem de código ('/Zeta' < '/alfa').
        const id = idGen(rng);
        const origem = janela0();
        const lats = Array.from({ length: min + 4 }, () => rng.int(30, 500));
        const nomes = rng.shuffle(['/Zeta', '/alfa']);
        const regs: Reg[] = [];
        for (const rota of nomes) lats.forEach((lat, i) => regs.push({ ts: origem + i * 10, rota, status: 200, lat, id: id() }));
        for (let i = 0; i < min + 2; i++) regs.push({ ts: origem + 5 + i, rota: '/outra', status: 200, lat: 10 + i, id: id() });
        add('empate-rota', embaralhar(rng, p, regs));
      }
      {
        // Duas janelas com 4 erros cada (a mais antiga vence) e uma com 3.
        const id = idGen(rng);
        const j = janela0();
        const regs: Reg[] = [];
        const erros = (ini: number, n: number) => { for (let i = 0; i < n; i++) regs.push({ ts: ini + rng.int(0, W - 1), rota: '/frete', status: 500, lat: 100 + i, id: id() }); };
        erros(j + 3 * W, 4); erros(j, 4); erros(j + 6 * W, 3);
        for (let i = 0; i < 30; i++) regs.push({ ts: j + rng.int(0, 7 * W - 1), rota: '/frete', status: 200, lat: rng.int(20, 300), id: id() });
        add('empate-janela', embaralhar(rng, p, regs));
      }
      {
        // Fim e começo de janelas vizinhas: a janela j+1 tem 3 erros (1 no 1º ms), j tem 2 (um no último ms).
        const id = idGen(rng);
        const j = janela0();
        const mk = (ts: number): Reg => ({ ts, rota: '/pedidos', status: 502, lat: 120, id: id() });
        const regs: Reg[] = [mk(j + W - 1), mk(j + W - 1), mk(j + W), mk(j + W + 1), mk(j + 2 * W - 1)];
        for (let i = 0; i < 12; i++) regs.push({ ts: j + rng.int(0, 2 * W - 1), rota: '/pedidos', status: 200, lat: rng.int(20, 300), id: id() });
        add('limite-janela', embaralhar(rng, p, regs));
      }
      {
        // Tempestade: 5 pedidos repetidos ~8 vezes cada, na janela com MAIS linhas; outra janela tem mais ids distintos.
        const id = idGen(rng);
        const j = janela0();
        const regs: Reg[] = [];
        const presos = Array.from({ length: 5 }, () => id());
        for (const pid of presos) for (let r = 0; r < 8; r++) regs.push({ ts: j + 2 * W + rng.int(0, W - 1), rota: '/pagamento', status: 503, lat: 30_000, id: pid });
        for (let i = 0; i < 12; i++) regs.push({ ts: j + 5 * W + rng.int(0, W - 1), rota: '/pagamento', status: 500, lat: 200, id: id() });
        for (let i = 0; i < 50; i++) regs.push({ ts: j + rng.int(0, 7 * W - 1), rota: rng.pick(['/pagamento', '/busca', '/login']), status: 200, lat: rng.int(20, 300), id: id() });
        add('tempestade', embaralhar(rng, p, regs));
      }
      {
        const id = idGen(rng);
        const regs = logsValidos(rng, id, { n: 60, rotas: rotasN(3), spanMs: 3 * W, erroPct: 0, origem: janela0() }).map((r) => ({ ...r, status: r.status >= 500 ? 200 : r.status }));
        add('sem-erros', embaralhar(rng, p, regs));
      }
      add('vazia', []);
      {
        const id = idGen(rng);
        const base = { ts: BASE_EPOCH, rota: '/x', status: 500, lat: 10, id: id() };
        add('so-lixo', [quebrar(p, base, 0), '', quebrar(p, base, 3), quebrar(p, base, 4), '   ', quebrar(p, base, 6), quebrar(p, base, 9)]);
      }
      add('grande', diaInteiro(rng, p, idGen(rng)));
      return cases;
    },
    validArgs: (p, args) => {
      if (args.length !== 1) return 'precisa de 1 argumento';
      const ls = args[0];
      if (!Array.isArray(ls) || ls.some((l) => typeof l !== 'string')) return 'linhas precisa ser lista de textos';
      if (!['|', ';'].includes(String(p.sep))) return 'separador inesperado';
      return null;
    },
    solve: (p, args) => analisar(p, args[0] as string[]),
    reference: {
      javascript: [
      'function analisarLogs(linhas) {',
      '  const inteiro = /^[0-9]+$/;',
      '  const porRota = new Map();',
      '  const janelas = new Map();',
      '  let malformadas = 0;',
      '  for (const bruta of linhas) {',
      '    const linha = bruta.trim();',
      '    if (linha === "") continue;',
      "    const c = linha.split('{sep}');",
      '    const valida = c.length === 5 && inteiro.test(c[0]) && inteiro.test(c[2]) && inteiro.test(c[3]) && c[1] !== "" && c[4] !== "";',
      '    if (!valida || Number(c[2]) < 100 || Number(c[2]) > 599) { malformadas++; continue; }',
      '    const rota = c[1];',
      '    if (!porRota.has(rota)) porRota.set(rota, []);',
      '    porRota.get(rota).push(Number(c[3]));',
      '    if (Number(c[2]) >= 500) {',
      '      const inicio = Math.floor(Number(c[0]) / {janelaMs}) * {janelaMs};',
      '      if (!janelas.has(inicio)) janelas.set(inicio, { n: 0, ids: new Set() });',
      '      const j = janelas.get(inicio);',
      '      j.n++;',
      '      j.ids.add(c[4]);',
      '    }',
      '  }',
      '  let pior = null;',
      '  for (const [rota, v] of porRota) {',
      '    if (v.length < {minAmostras}) continue;',
      '    v.sort((a, b) => a - b);',
      '    const posicao = Math.ceil({pct} * v.length / 100);',
      '    const valor = v[posicao - 1];',
      '    if (pior === null || valor > pior.p || (valor === pior.p && rota < pior.rota)) pior = { rota, p: valor, amostras: v.length };',
      '  }',
      '  let pico = null;',
      '  for (const [inicio, j] of janelas) {',
      '    if (pico === null || j.n > pico.n || (j.n === pico.n && inicio < pico.inicio)) pico = { inicio, n: j.n, ids: j.ids };',
      '  }',
      '  return {',
      '    rota: pior ? pior.rota : null,',
      '    p: pior ? pior.p : null,',
      '    amostras: pior ? pior.amostras : 0,',
      '    picoInicio: pico ? pico.inicio : null,',
      '    picoErros: pico ? pico.n : 0,',
      '    idsErro: pico ? Array.from(pico.ids).sort() : [],',
      '    malformadas,',
      '  };',
      '}',
    ].join('\n'),
      python: [
        'import re',
        '',
        'INTEIRO = re.compile(r"[0-9]+")',
        '',
        '',
        'def analisar_logs(linhas):',
        '    por_rota = {}  # rota -> latências',
        '    janelas = {}  # início da janela -> [erros, ids]',
        '    malformadas = 0',
        '    for bruta in linhas:',
        '        linha = bruta.strip()',
        '        if linha == "":',
        '            continue',
        '        c = linha.split("{sep}")',
        '        valida = len(c) == 5 and all(INTEIRO.fullmatch(c[k]) for k in (0, 2, 3)) and c[1] != "" and c[4] != ""',
        '        if not valida or not 100 <= int(c[2]) <= 599:',
        '            malformadas += 1',
        '            continue',
        '        por_rota.setdefault(c[1], []).append(int(c[3]))',
        '        if int(c[2]) >= 500:',
        '            inicio = int(c[0]) // {janelaMs} * {janelaMs}',
        '            janela = janelas.setdefault(inicio, [0, set()])',
        '            janela[0] += 1',
        '            janela[1].add(c[4])',
        '    pior = None  # (rota, p, amostras)',
        '    for rota, v in por_rota.items():',
        '        if len(v) < {minAmostras}:',
        '            continue',
        '        v.sort()',
        '        valor = v[({pct} * len(v) + 99) // 100 - 1]  # posição ceil(pct × n ÷ 100), contando de 1',
        '        if pior is None or valor > pior[1] or (valor == pior[1] and rota < pior[0]):',
        '            pior = (rota, valor, len(v))',
        '    pico = None  # (inicio, erros, ids)',
        '    for inicio, (erros, ids) in janelas.items():',
        '        if pico is None or erros > pico[1] or (erros == pico[1] and inicio < pico[0]):',
        '            pico = (inicio, erros, ids)',
        '    return {',
        '        "rota": pior[0] if pior else None,',
        '        "p": pior[1] if pior else None,',
        '        "amostras": pior[2] if pior else 0,',
        '        "picoInicio": pico[0] if pico else None,',
        '        "picoErros": pico[1] if pico else 0,',
        '        "idsErro": sorted(pico[2]) if pico else [],',
        '        "malformadas": malformadas,',
        '    }',
      ].join('\n'),
      java: [
        'static Relatorio analisarLogs(List<String> linhas) {',
        '    Map<String, List<Integer>> porRota = new HashMap<>();',
        '    Map<Long, Integer> errosPorJanela = new HashMap<>();',
        '    Map<Long, Set<String>> idsPorJanela = new HashMap<>();',
        '    int malformadas = 0;',
        '    for (String bruta : linhas) {',
        '        String linha = bruta.strip();',
        '        if (linha.isEmpty()) continue;',
        '        String[] c = linha.split(Pattern.quote("{sep}"), -1); // -1: mantém campos vazios no fim',
        '        boolean valida = c.length == 5 && c[0].matches("[0-9]+") && c[2].matches("[0-9]+") && c[3].matches("[0-9]+") && !c[1].isEmpty() && !c[4].isEmpty();',
        '        if (!valida || Long.parseLong(c[2]) < 100 || Long.parseLong(c[2]) > 599) { malformadas++; continue; }',
        '        porRota.computeIfAbsent(c[1], k -> new ArrayList<>()).add(Integer.parseInt(c[3]));',
        '        if (Long.parseLong(c[2]) >= 500) {',
        '            long inicio = Long.parseLong(c[0]) / {janelaMs} * {janelaMs};',
        '            errosPorJanela.merge(inicio, 1, Integer::sum);',
        '            idsPorJanela.computeIfAbsent(inicio, k -> new HashSet<>()).add(c[4]);',
        '        }',
        '    }',
        '    String piorRota = null;',
        '    Integer piorP = null;',
        '    int amostras = 0;',
        '    for (Map.Entry<String, List<Integer>> e : porRota.entrySet()) {',
        '        List<Integer> v = e.getValue();',
        '        if (v.size() < {minAmostras}) continue;',
        '        Collections.sort(v);',
        '        int valor = v.get(({pct} * v.size() + 99) / 100 - 1); // posição ceil(pct × n ÷ 100), contando de 1',
        '        if (piorP == null || valor > piorP || (valor == piorP && e.getKey().compareTo(piorRota) < 0)) {',
        '            piorRota = e.getKey();',
        '            piorP = valor;',
        '            amostras = v.size();',
        '        }',
        '    }',
        '    Long picoInicio = null;',
        '    int picoErros = 0;',
        '    for (Map.Entry<Long, Integer> e : errosPorJanela.entrySet()) {',
        '        if (picoInicio == null || e.getValue() > picoErros || (e.getValue() == picoErros && e.getKey() < picoInicio)) {',
        '            picoInicio = e.getKey();',
        '            picoErros = e.getValue();',
        '        }',
        '    }',
        '    List<String> ids = picoInicio == null ? new ArrayList<>() : new ArrayList<>(idsPorJanela.get(picoInicio));',
        '    Collections.sort(ids);',
        '    return new Relatorio(piorRota, piorP, amostras, picoInicio, picoErros, ids, malformadas);',
        '}',
      ].join('\n'),
      csharp: [
        'static Relatorio AnalisarLogs(List<string> linhas)',
        '{',
        '    var porRota = new Dictionary<string, List<int>>();',
        '    var errosPorJanela = new Dictionary<long, int>();',
        '    var idsPorJanela = new Dictionary<long, HashSet<string>>();',
        '    int malformadas = 0;',
        "    static bool Inteiro(string s) => s.Length > 0 && s.All(ch => ch >= '0' && ch <= '9');",
        '    foreach (var bruta in linhas)',
        '    {',
        '        string linha = bruta.Trim();',
        '        if (linha == "") continue;',
        '        string[] c = linha.Split("{sep}");',
        '        bool valida = c.Length == 5 && Inteiro(c[0]) && Inteiro(c[2]) && Inteiro(c[3]) && c[1] != "" && c[4] != "";',
        '        if (!valida || long.Parse(c[2]) < 100 || long.Parse(c[2]) > 599) { malformadas++; continue; }',
        '        if (!porRota.TryGetValue(c[1], out var lats)) porRota[c[1]] = lats = new List<int>();',
        '        lats.Add(int.Parse(c[3]));',
        '        if (long.Parse(c[2]) >= 500)',
        '        {',
        '            long inicio = long.Parse(c[0]) / {janelaMs} * {janelaMs};',
        '            errosPorJanela[inicio] = errosPorJanela.GetValueOrDefault(inicio) + 1;',
        '            if (!idsPorJanela.TryGetValue(inicio, out var ids)) idsPorJanela[inicio] = ids = new HashSet<string>();',
        '            ids.Add(c[4]);',
        '        }',
        '    }',
        '    string? piorRota = null;',
        '    int? piorP = null;',
        '    int amostras = 0;',
        '    foreach (var (rota, v) in porRota)',
        '    {',
        '        if (v.Count < {minAmostras}) continue;',
        '        v.Sort();',
        '        int valor = v[({pct} * v.Count + 99) / 100 - 1]; // posição ceil(pct × n ÷ 100), contando de 1',
        '        if (piorP == null || valor > piorP || (valor == piorP && string.CompareOrdinal(rota, piorRota) < 0))',
        '        {',
        '            piorRota = rota;',
        '            piorP = valor;',
        '            amostras = v.Count;',
        '        }',
        '    }',
        '    long? picoInicio = null;',
        '    int picoErros = 0;',
        '    foreach (var (inicio, erros) in errosPorJanela)',
        '    {',
        '        if (picoInicio == null || erros > picoErros || (erros == picoErros && inicio < picoInicio))',
        '        {',
        '            picoInicio = inicio;',
        '            picoErros = erros;',
        '        }',
        '    }',
        '    var idsErro = picoInicio == null ? new List<string>() : idsPorJanela[picoInicio.Value].OrderBy(x => x, StringComparer.Ordinal).ToList();',
        '    return new Relatorio(piorRota, piorP, amostras, picoInicio, picoErros, idsErro, malformadas);',
        '}',
      ].join('\n'),
    },
    // Correta, mas refaz o filtro da lista inteira para cada rota (rotas × linhas): estoura no dia inteiro.
    slowReference: [
      'function analisarLogs(linhas) {',
      '  const inteiro = /^[0-9]+$/;',
      '  const validas = [];',
      '  let malformadas = 0;',
      '  for (const bruta of linhas) {',
      '    const linha = bruta.trim();',
      '    if (linha === "") continue;',
      "    const c = linha.split('{sep}');",
      '    const ok = c.length === 5 && inteiro.test(c[0]) && inteiro.test(c[2]) && inteiro.test(c[3]) && c[1] !== "" && c[4] !== "";',
      '    if (!ok || Number(c[2]) < 100 || Number(c[2]) > 599) { malformadas++; continue; }',
      '    validas.push({ ts: Number(c[0]), rota: c[1], status: Number(c[2]), lat: Number(c[3]), id: c[4] });',
      '  }',
      '  const rotas = [...new Set(validas.map((r) => r.rota))];',
      '  let pior = null;',
      '  for (const rota of rotas) {',
      '    const v = validas.filter((r) => r.rota === rota).map((r) => r.lat).sort((a, b) => a - b);',
      '    if (v.length < {minAmostras}) continue;',
      '    const valor = v[Math.ceil({pct} * v.length / 100) - 1];',
      '    if (pior === null || valor > pior.p || (valor === pior.p && rota < pior.rota)) pior = { rota, p: valor, amostras: v.length };',
      '  }',
      '  const erros = validas.filter((r) => r.status >= 500);',
      '  const janela = (r) => Math.floor(r.ts / {janelaMs}) * {janelaMs};',
      '  const cont = new Map();',
      '  for (const r of erros) cont.set(janela(r), (cont.get(janela(r)) || 0) + 1);',
      '  let pico = null;',
      '  for (const [ini, n] of cont) if (pico === null || n > pico.n || (n === pico.n && ini < pico.ini)) pico = { ini, n };',
      '  const ids = pico ? [...new Set(erros.filter((r) => janela(r) === pico.ini).map((r) => r.id))].sort() : [];',
      '  return {',
      '    rota: pior ? pior.rota : null,',
      '    p: pior ? pior.p : null,',
      '    amostras: pior ? pior.amostras : 0,',
      '    picoInicio: pico ? pico.ini : null,',
      '    picoErros: pico ? pico.n : 0,',
      '    idsErro: ids,',
      '    malformadas,',
      '  };',
      '}',
    ].join('\n'),
    timeoutMs: 2000,
    // Python (Pyodide, medido no navegador em 2026-12-03, 3 sementes, ~95 mil linhas e ~8 mil rotas no
    // caso "grande"): referência 0,38–0,43 s; versão lenta (filtro por rota) 22–26 s. Com 5 s a
    // rápida usa < 10% do limite e a lenta estoura com folga de 4×. (O padrão seria 5 × 2 s = 10 s.)
    pythonTimeoutMs: 5000,
  },

  aiAnswer: {
    intro: 'Claro! Aqui está a função. Ela descarta linhas malformadas, calcula o p{pct} por rota e acha a janela de pico:',
    lang: 'js',
    lines: {
      javascript: [
      'function analisarLogs(linhas) {',
      '  const porRota = {}, janelas = {};',
      '  let malformadas = 0;',
      '  for (const bruta of linhas) {',
      '    const linha = bruta.trim(); if (linha === "") continue;',
      "    const [ts, rota, status, lat, id] = linha.split('{sep}');",
      '    if (!ts || !rota || !id || isNaN(parseInt(lat))) { malformadas++; continue; }',
      '    const t = Number(ts), s = Number(status), l = parseInt(lat);',
      '    (porRota[rota] = porRota[rota] || []).push(l);',
      '    if (s >= 500) {',
      '      const inicio = Math.floor(t / {janelaMs}) * {janelaMs};',
      '      (janelas[inicio] = janelas[inicio] || []).push(id);',
      '    }',
      '  }',
      '  let pior = null;',
      '  for (const rota in porRota) {',
      '    const v = porRota[rota].sort();',
      '    const valor = v[Math.floor(v.length * {pct} / 100)];',
      '    if (!pior || valor > pior.p) pior = { rota, p: valor, amostras: v.length };',
      '  }',
      '  let pico = null;',
      '  for (const inicio in janelas) {',
      '    const n = janelas[inicio].length, ini = Number(inicio); if (!pico || n > pico.erros || (n === pico.erros && ini < pico.inicio)) pico = { inicio: ini, erros: n, ids: janelas[inicio] };',
      '  }',
      '  return {',
      '    rota: pior ? pior.rota : null, p: pior ? pior.p : null, amostras: pior ? pior.amostras : 0,',
      '    picoInicio: pico ? pico.inicio : null, picoErros: pico ? pico.erros : 0,',
      '    idsErro: pico ? pico.ids.sort() : [], malformadas,',
      '  };',
      '}',
      ],
      python: [
        'def analisar_logs(linhas):',
        '    por_rota, janelas = {}, {}',
        '    malformadas = 0',
        '    for bruta in linhas:',
        '        linha = bruta.strip()',
        '        if linha == "":',
        '            continue',
        '        c = linha.split("{sep}")',
        '        if len(c) < 5 or not c[1] or not c[4] or not all(x.lstrip("+-").isdigit() for x in (c[0], c[2], c[3])):',
        '            malformadas += 1',
        '            continue',
        '        por_rota.setdefault(c[1], []).append(c[3])',
        '        if int(c[2]) >= 500:',
        '            inicio = int(c[0]) // {janelaMs} * {janelaMs}',
        '            janelas.setdefault(inicio, []).append(c[4])',
        '    pior = None',
        '    for rota, v in por_rota.items():',
        '        v.sort()',
        '        valor = int(v[len(v) * {pct} // 100])',
        '        if pior is None or valor > pior[1]:',
        '            pior = (rota, valor, len(v))',
        '    pico = None',
        '    for inicio, ids in janelas.items():',
        '        if pico is None or len(ids) > pico[1] or (len(ids) == pico[1] and inicio < pico[0]):',
        '            pico = (inicio, len(ids), ids)',
        '    return {',
        '        "rota": pior[0] if pior else None, "p": pior[1] if pior else None, "amostras": pior[2] if pior else 0,',
        '        "picoInicio": pico[0] if pico else None, "picoErros": pico[1] if pico else 0,',
        '        "idsErro": sorted(pico[2]) if pico else [], "malformadas": malformadas,',
        '    }',
      ],
      java: [
        'static Relatorio analisarLogs(List<String> linhas) {',
        '    Map<String, List<String>> porRota = new LinkedHashMap<>();',
        '    Map<Long, List<String>> janelas = new LinkedHashMap<>();',
        '    int malformadas = 0;',
        '    for (String bruta : linhas) {',
        '        String linha = bruta.strip();',
        '        if (linha.isEmpty()) continue;',
        '        String[] c = linha.split(Pattern.quote("{sep}"));',
        '        if (c.length < 5 || c[1].isEmpty() || c[4].isEmpty() || !c[0].matches("[+-]?[0-9]+") || !c[2].matches("[+-]?[0-9]+") || !c[3].matches("[+-]?[0-9]+")) { malformadas++; continue; }',
        '        porRota.computeIfAbsent(c[1], k -> new ArrayList<>()).add(c[3]);',
        '        if (Long.parseLong(c[2]) >= 500) {',
        '            long inicio = Long.parseLong(c[0]) / {janelaMs} * {janelaMs};',
        '            janelas.computeIfAbsent(inicio, k -> new ArrayList<>()).add(c[4]);',
        '        }',
        '    }',
        '    String piorRota = null; Integer piorP = null; int amostras = 0;',
        '    for (Map.Entry<String, List<String>> e : porRota.entrySet()) {',
        '        List<String> v = e.getValue();',
        '        Collections.sort(v);',
        '        int valor = Integer.parseInt(v.get(v.size() * {pct} / 100));',
        '        if (piorP == null || valor > piorP) { piorRota = e.getKey(); piorP = valor; amostras = v.size(); }',
        '    }',
        '    Long picoInicio = null; int picoErros = 0; List<String> picoIds = new ArrayList<>();',
        '    for (Map.Entry<Long, List<String>> e : janelas.entrySet()) {',
        '        int n = e.getValue().size();',
        '        if (picoInicio == null || n > picoErros || (n == picoErros && e.getKey() < picoInicio)) { picoInicio = e.getKey(); picoErros = n; picoIds = e.getValue(); }',
        '    }',
        '    Collections.sort(picoIds);',
        '    return new Relatorio(piorRota, piorP, amostras, picoInicio, picoErros, picoIds, malformadas);',
        '}',
      ],
      csharp: [
        'static Relatorio AnalisarLogs(List<string> linhas)',
        '{',
        '    var porRota = new Dictionary<string, List<string>>();',
        '    var janelas = new Dictionary<long, List<string>>();',
        '    int malformadas = 0;',
        '    foreach (var bruta in linhas)',
        '    {',
        '        var linha = bruta.Trim(); if (linha == "") continue;',
        '        var c = linha.Split("{sep}");',
        '        if (c.Length < 5 || c[1] == "" || c[4] == "" || !long.TryParse(c[0], out var t) || !int.TryParse(c[2], out var s) || !int.TryParse(c[3], out _)) { malformadas++; continue; }',
        '        if (!porRota.TryGetValue(c[1], out var v)) porRota[c[1]] = v = new List<string>();',
        '        v.Add(c[3]);',
        '        if (s >= 500)',
        '        {',
        '            long inicio = t / {janelaMs} * {janelaMs};',
        '            if (!janelas.TryGetValue(inicio, out var ids)) janelas[inicio] = ids = new List<string>(); ids.Add(c[4]);',
        '        }',
        '    }',
        '    string? piorRota = null; int? piorP = null; int amostras = 0;',
        '    foreach (var (rota, lats) in porRota)',
        '    {',
        '        lats.Sort();',
        '        int valor = int.Parse(lats[lats.Count * {pct} / 100]);',
        '        if (piorP == null || valor > piorP) { piorRota = rota; piorP = valor; amostras = lats.Count; }',
        '    }',
        '    long? picoInicio = null; int picoErros = 0; var picoIds = new List<string>();',
        '    foreach (var (inicio, ids) in janelas) if (picoInicio == null || ids.Count > picoErros || (ids.Count == picoErros && inicio < picoInicio)) { picoInicio = inicio; picoErros = ids.Count; picoIds = ids; }',
        '    picoIds.Sort(StringComparer.Ordinal);',
        '    return new Relatorio(piorRota, piorP, amostras, picoInicio, picoErros, picoIds, malformadas);',
        '}',
      ],
    },
    errors: [
      {
        line: { javascript: 7, python: 9, java: 9, csharp: 10 },
        kind: 'borda',
        why: '{{js=A validação é frouxa: `parseInt("412ms")` vira 412 e `parseInt("12.5")` vira 12, então a linha lixo entra nas contas sem aviso; o `split` com desestruturação também **aceita linhas com campos a mais** (o 6º é descartado) e nada confere o `status`, a `epochMs` nem se os campos têm só dígitos. O certo é exigir exatamente 5 campos de dígitos (ex.: `/^[0-9]+$/`) e contar o resto como malformada. | py=A validação é frouxa: `len(c) < 5` **aceita linhas com campos a mais** (o 6º é ignorado), `lstrip("+-")` deixa passar **sinal** (uma latência `-5` entra nas contas) e nada confere se o `status` está entre 100 e 599 (`999` vira "erro"). O certo é exigir exatamente 5 campos (`len(c) == 5`), campos só com dígitos (ex.: `re.fullmatch(r"[0-9]+", campo)`) e o intervalo do status, e contar o resto como malformada. | java=A validação é frouxa: `split` sem o limite `-1` descarta campos vazios no fim, `c.length < 5` **aceita linhas com campos a mais**, a expressão `[+-]?` deixa passar **sinal** (uma latência `-5` entra nas contas) e nada confere se o `status` está entre 100 e 599 (`999` vira "erro"). O certo é exigir exatamente 5 campos (`c.length == 5`, com `split(..., -1)`), campos só com dígitos (`matches("[0-9]+")`) e o intervalo do status, e contar o resto como malformada. | cs=A validação é frouxa: `c.Length < 5` **aceita linhas com campos a mais**, `long.TryParse`/`int.TryParse` aceitam **espaços e sinal** (`" 200"`, `-5`) e nada confere se o `status` está entre 100 e 599 (`999` vira "erro"). O certo é exigir exatamente 5 campos (`c.Length == 5`), campos só com dígitos (não vazios, todos `char.IsAsciiDigit`) e o intervalo do status, e contar o resto como malformada.}}',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha {{js=7 | py=9 | java=9 | cs=10}}: qual validação cumpre a regra "5 campos, só dígitos, status de 100 a 599"?',
          options: [
            '{{js=Conferir `campos.length === 5`, testar cada número com `/^[0-9]+$/`, o intervalo do status e se `rota` e `id` não estão vazios | py=Conferir `len(c) == 5`, testar cada número com `re.fullmatch(r"[0-9]+", campo)`, o intervalo do status e se `rota` e `id` não estão vazios | java=Conferir `c.length == 5`, testar cada número com `matches("[0-9]+")`, o intervalo do status e se `rota` e `id` não estão vazios | cs=Conferir `c.Length == 5`, testar que cada número é uma sequência não vazia de dígitos, o intervalo do status e se `rota` e `id` não estão vazios}}',
            '{{js=Trocar `parseInt` por `Number` e checar `isNaN` | py=Usar `int(campo)` dentro de `try/except ValueError` e descartar quem lançar erro | java=Usar `Integer.parseInt` dentro de `try/catch (NumberFormatException)` e descartar quem lançar erro | cs=Usar `int.TryParse` e descartar quem devolver `false`}}',
            '{{js=Envolver tudo em `try/catch` e ignorar quem lançar erro | py=Envolver tudo em `try/except` e ignorar quem lançar exceção | java=Envolver tudo em `try/catch` e ignorar quem lançar exceção | cs=Envolver tudo em `try/catch` e ignorar quem lançar exceção}}',
            'Confiar em que o sistema de logs nunca emite linha ruim',
          ],
          answer: 0,
          explanation: '{{js=`Number("412ms")` dá NaN (melhor que `parseInt`), mas `Number("")` dá 0, `Number(" 200")` dá 200 e `Number("-5")` passa. Só a expressão regular + contagem de campos define "só dígitos". `try/catch` nem lança nada aqui. | py=`int("412ms")` lança erro, mas `int(" 200")` dá 200, `int("-5")` e `int("+5")` passam e `int("1_000")` vale 1000. Só a conferência de dígitos + contagem de campos define "só dígitos"; o `try/except` sozinho não olha o número de campos nem o intervalo do status. | java=`Integer.parseInt("412ms")` lança erro, mas `"+5"` e `"-5"` passam, e o `try/catch` não olha o número de campos nem o intervalo do status. Só a expressão regular + contagem de campos define "só dígitos". | cs=`int.TryParse(" 200")` dá 200 (ignora espaços), `"+5"` e `"-5"` passam, e `TryParse` não olha o número de campos nem o intervalo do status. Só a conferência de dígitos + contagem de campos define "só dígitos".}}',
        }),
      },
      {
        line: { javascript: 16, python: 17, java: 17, csharp: 20 },
        kind: 'borda',
        why: 'O laço considera **todas** as rotas, inclusive as com poucas linhas: uma rota com 2 requisições lentas passa na frente e vira "a pior", apesar da regra exigir pelo menos {minAmostras} linhas válidas.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha {{js=16 | py=17 | java=17 | cs=20}}: o que falta dentro desse laço?',
          options: [
            `Pular a rota quando \`{{js=v.length | py=len(v) | java=v.size() | cs=lats.Count}} < ${num(p, 'minAmostras')}\``,
            `Pular a rota quando \`{{js=v.length | py=len(v) | java=v.size() | cs=lats.Count}} > ${num(p, 'minAmostras')}\``,
            'Somar as rotas pequenas numa rota "outras"',
            'Nada: poucas linhas não mudam o percentil',
          ],
          answer: 0,
          explanation: `Com poucas linhas, qualquer pico vira "percentil" (o p${num(p, 'pct')} de 3 linhas é o máximo). A regra deste incidente descarta rotas com menos de ${num(p, 'minAmostras')} linhas: a que tem exatamente ${num(p, 'minAmostras')} entra.`,
        }),
      },
      {
        line: { javascript: 17, python: 18, java: 19, csharp: 22 },
        kind: 'logica',
        why: '{{js=`sort()` sem função compara **como texto**: [100, 20, 9] vira [100, 20, 9] em vez de [9, 20, 100]. O percentil sai de uma lista fora de ordem. O certo é `sort((a, b) => a - b)`. | py=As latências foram guardadas como **texto** (`c[3]`) e `v.sort()` ordena texto: ["9", "20", "100"] vira ["100", "20", "9"] em vez de ficar em ordem numérica. O percentil sai de uma lista fora de ordem. O certo é converter para número ao ordenar (`v.sort(key=int)`) ou guardar inteiros desde o início. | java=As latências foram guardadas como **texto** (`List<String>`) e `Collections.sort(v)` ordena texto: [\"9\", \"20\", \"100\"] vira [\"100\", \"20\", \"9\"] em vez de ficar em ordem numérica. O percentil sai de uma lista fora de ordem. O certo é ordenar pelo valor numérico (`v.sort(Comparator.comparingInt(Integer::parseInt))`) ou guardar inteiros desde o início. | cs=As latências foram guardadas como **texto** (`List<string>`) e `lats.Sort()` ordena texto (e ainda com as regras de cultura do sistema): [\"9\", \"20\", \"100\"] vira [\"100\", \"20\", \"9\"] em vez de ficar em ordem numérica. O percentil sai de uma lista fora de ordem. O certo é ordenar pelo valor numérico (`lats.Sort((a, b) => int.Parse(a).CompareTo(int.Parse(b)))`) ou guardar inteiros desde o início.}}',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha {{js=17 | py=18 | java=19 | cs=22}}: como ordenar latências numéricas em ordem crescente?',
          options: [
            '`{{js=v.sort((a, b) => a - b) | py=v.sort(key=int) | java=v.sort(Comparator.comparingInt(Integer::parseInt)) | cs=lats.Sort((a, b) => int.Parse(a).CompareTo(int.Parse(b)))}}`',
            '`{{js=v.sort() | py=v.sort() | java=Collections.sort(v) | cs=lats.Sort()}}`',
            '`{{js=v.sort((a, b) => b - a) | py=v.sort(key=int, reverse=True) | java=v.sort(Comparator.comparingInt(Integer::parseInt).reversed()) | cs=lats.Sort((a, b) => int.Parse(b).CompareTo(int.Parse(a)))}}`',
            '`{{js=v.sort().reverse() | py=v.sort(reverse=True) | java=v.sort(Comparator.reverseOrder()) | cs=lats.Sort(StringComparer.Ordinal)}}`',
          ],
          answer: 0,
          explanation: '{{js=O comparador padrão converte para texto ("100" < "20" < "9"). Para números, passe sempre a função de comparação; `b - a` e `reverse()` dão a ordem decrescente. | py=O comparador padrão de texto põe "100" antes de "20" e de "9". Para ordenar números, converta com `key=int` (ou guarde inteiros); `reverse=True` dá a ordem decrescente. | java=O comparador padrão de texto põe "100" antes de "20" e de "9". Para ordenar números, compare o valor numérico (ou guarde inteiros); `reversed()` e `reverseOrder()` dão a ordem decrescente ou a de texto ao contrário. | cs=O comparador padrão de texto põe "100" antes de "20" e de "9". Para ordenar números, compare o valor numérico (ou guarde inteiros); inverter os argumentos dá a ordem decrescente e `StringComparer.Ordinal` continua sendo ordem de texto.}}',
        }),
      },
      {
        line: { javascript: 18, python: 19, java: 20, csharp: 23 },
        kind: 'estimativa',
        why: 'O índice usa `floor(n × {pct} ÷ 100)`. Quando `{pct} × n ÷ 100` é inteiro (n = 100, por exemplo), esse índice cai um item **acima** do certo: devolve o item seguinte ao p{pct} (com p99 e n = 100, o próprio máximo). O certo é a posição `ceil({pct} × n ÷ 100)` e o índice dela menos 1.',
        fix: (p) => ({
          type: 'mcq',
          prompt: `Linha {{js=18 | py=19 | java=20 | cs=23}}: para n = 100 linhas, qual é o índice (a partir de 0) do p${num(p, 'pct')}?`,
          options: [`${num(p, 'pct') - 1}`, `${num(p, 'pct')}`, `${num(p, 'pct') + 1}`, '99'].filter((x, i, a) => a.indexOf(x) === i),
          answer: 0,
          explanation: `Posição ⌈${num(p, 'pct')} × 100 ÷ 100⌉ = ${num(p, 'pct')}, que é o índice ${num(p, 'pct') - 1}. Usar \`floor(n × p ÷ 100)\` como índice dá ${num(p, 'pct')}: um item a mais.`,
        }),
      },
      {
        line: { javascript: 19, python: 20, java: 21, csharp: 24 },
        kind: 'borda',
        why: '{{js=Com `>` estrito e `for...in` (ordem de inserção), o empate fica com a **primeira** rota vista, e isso depende da ordem das linhas. A regra manda a menor em ordem alfabética simples (`rota < pior.rota`), para o resultado não mudar com a ordem do arquivo. | py=Com `>` estrito e o laço sobre o `dict` (ordem de inserção), o empate fica com a **primeira** rota vista, e isso depende da ordem das linhas. A regra manda a menor em ordem alfabética simples (`rota < pior[0]`), para o resultado não mudar com a ordem do arquivo. | java=Com `>` estrito e o `LinkedHashMap` (ordem de inserção), o empate fica com a **primeira** rota vista, e isso depende da ordem das linhas (num `HashMap` comum, nem a ordem é definida). A regra manda a menor em ordem alfabética simples (`e.getKey().compareTo(piorRota) < 0`), para o resultado não mudar com a ordem do arquivo. | cs=Com `>` estrito e o `Dictionary` (na prática, ordem de inserção), o empate fica com a **primeira** rota vista, e isso depende da ordem das linhas. A regra manda a menor em ordem alfabética simples (`string.CompareOrdinal(rota, piorRota) < 0`), para o resultado não mudar com a ordem do arquivo.}}',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha {{js=19 | py=20 | java=21 | cs=24}}: como tornar o desempate independente da ordem do arquivo?',
          options: [
            'Se o valor for igual, ficar com a rota de menor texto (`{{js=rota < pior.rota | py=rota < pior[0] | java=rota.compareTo(piorRota) < 0 | cs=string.CompareOrdinal(rota, piorRota) < 0}}`)',
            'Se o valor for igual, ficar com a última rota vista',
            'Se o valor for igual, sortear uma das rotas',
            'Se o valor for igual, devolver as duas rotas',
          ],
          answer: 0,
          explanation: 'Resultado reproduzível é requisito de diagnóstico: duas pessoas rodando o mesmo arquivo precisam chegar à mesma rota. Um critério determinístico (e independente da ordem) garante isso.',
        }),
      },
      {
        line: { javascript: 28, python: 29, java: 28, csharp: 28 },
        kind: 'logica',
        why: '{{js=`pico.ids` guarda **uma entrada por linha de erro**. Numa tempestade de retries o mesmo id aparece dezenas de vezes: a lista sai repetida. A regra pede ids **distintos**: use um `Set` e converta com `Array.from(...)` antes de ordenar. | py=A lista `pico[2]` guarda **uma entrada por linha de erro**. Numa tempestade de retries o mesmo id aparece dezenas de vezes: a lista sai repetida. A regra pede ids **distintos**: use um `set` antes de ordenar (`sorted(set(ids))`). | java=A lista `picoIds` guarda **uma entrada por linha de erro**. Numa tempestade de retries o mesmo id aparece dezenas de vezes: a lista sai repetida. A regra pede ids **distintos**: use um `TreeSet` (ou `HashSet`) antes de ordenar. | cs=A lista `picoIds` guarda **uma entrada por linha de erro**. Numa tempestade de retries o mesmo id aparece dezenas de vezes: a lista sai repetida. A regra pede ids **distintos**: aplique `Distinct()` antes de ordenar.}}',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha {{js=28 | py=29 | java=28 | cs=28}}: como devolver os ids distintos em ordem alfabética?',
          options: [
            '`{{js=Array.from(new Set(ids)).sort() | py=sorted(set(ids)) | java=new ArrayList<>(new TreeSet<>(ids)) | cs=ids.Distinct().OrderBy(x => x, StringComparer.Ordinal).ToList()}}`',
            '`{{js=ids.sort() | py=sorted(ids) | java=Collections.sort(ids) | cs=ids.Sort()}}` e confiar que os repetidos ficam juntos',
            '`{{js=ids.slice(0, 10).sort() | py=sorted(ids)[:10] | java=ids.subList(0, 10) | cs=ids.Take(10).ToList()}}`',
            '`{{js=ids.join(",") | py=",".join(ids) | java=String.join(",", ids) | cs=string.Join(",", ids)}}`, que já remove os repetidos',
          ],
          answer: 0,
          explanation: '{{js=O `Set` remove repetidos em O(n); `sort()` sem argumento, para texto, ordena por código de caractere, como a regra pede. Ordenar sem deduplicar só deixa os repetidos lado a lado. | py=O `set` remove repetidos em O(n); `sorted` em texto ordena por código de caractere, como a regra pede. Ordenar sem deduplicar só deixa os repetidos lado a lado. | java=O `TreeSet` remove repetidos e já devolve em ordem de texto (por código de caractere), como a regra pede. Ordenar sem deduplicar só deixa os repetidos lado a lado. | cs=`Distinct()` remove repetidos em O(n) e `StringComparer.Ordinal` ordena por código de caractere, como a regra pede (o `Sort()` padrão respeita a cultura do sistema). Ordenar sem deduplicar só deixa os repetidos lado a lado.}}',
        }),
      },
    ],
  },

  twists: [
    {
      id: 'retry-after',
      title: '429 com Retry-After',
      text: 'O serviço de pagamento agora responde **429 (Too Many Requests)** com o cabeçalho `Retry-After: {ra}` (segundos) quando está saturado. Hoje cada cliente re-tenta a cada {rtMs} ms, sem limite de tentativas.',
      questions: (p) => {
        const cl = num(p, 'cl');
        const rt = num(p, 'rtMs');
        const ra = num(p, 'ra');
        const antes = (cl * 1000) / rt;
        const depois = cl / ra;
        return [
          {
            type: 'numeric',
            prompt: `São ${cl.toLocaleString('pt-BR')} clientes batendo no serviço, cada um re-tentando a cada ${rt} ms. Quantas requisições por segundo isso gera só de retries?`,
            answer: antes,
            unit: 'req/s',
            explanation: `${cl} × (1000 ÷ ${rt}) = ${antes.toLocaleString('pt-BR')} req/s, sobre um serviço que já está saturado: a tempestade de retries é o que o impede de se recuperar.`,
          },
          {
            type: 'numeric',
            prompt: `Se todos respeitarem o \`Retry-After: ${ra}\` (uma re-tentativa a cada ${ra} s), quantas vezes **menos** requisições por segundo o serviço recebe?`,
            answer: antes / depois,
            tolerancePercent: 1,
            unit: '×',
            explanation: `${cl} ÷ ${ra} = ${depois.toLocaleString('pt-BR')} req/s, contra ${antes.toLocaleString('pt-BR')}: ${(antes / depois).toLocaleString('pt-BR')} vezes menos.`,
          },
          {
            type: 'mcq',
            prompt: 'Mesmo respeitando o `Retry-After`, por que ainda é preciso **jitter** (um atraso aleatório somado)?',
            options: [
              'Para que os clientes não voltem todos no mesmo instante e criem um novo pico sincronizado',
              'Para o servidor responder mais rápido',
              'Para evitar que o cabeçalho expire',
              'Porque o `Retry-After` é sempre impreciso em ± 1 s',
            ],
            answer: 0,
            explanation: 'Sem jitter, quem recebeu o 429 no mesmo instante volta no mesmo instante, e a onda se repete a cada ciclo. O atraso aleatório espalha as voltas no tempo.',
          },
          {
            type: 'aberta',
            prompt: 'Que política de retry você levaria ao time (limites e sinais)? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Respeita o `Retry-After` e usa backoff exponencial com jitter' },
              { criterion: 'Limita as tentativas (número ou "orçamento" de retries)' },
              { criterion: 'Diz o que registrar ou medir', hint: 'Ex.: taxa de 429, quantidade de retries por requisição.' },
            ],
            modelAnswer: [
              'Cliente re-tenta no máximo 3 vezes, esperando o `Retry-After` quando existir (ou um backoff exponencial com jitter, caso contrário) e somando um atraso aleatório. Há um orçamento global (por exemplo, retries limitados a 10% das requisições). Eu registraria a taxa de 429 e o número de tentativas por requisição para ver a tempestade começar.',
            ],
            explanation: 'Retry sem limite e sem atraso transforma uma falha parcial em indisponibilidade total.',
          },
        ];
      },
    },
    {
      id: 'tres-regioes-skew',
      title: 'Três regiões e relógios com skew',
      text: 'Agora os logs vêm de **3 regiões**, e o relógio da região B está **adiantado em {skew} s** em relação às outras. Cada linha ganha um 6º campo, `regiao`.',
      questions: (p) => {
        const sk = num(p, 'skew');
        const ts = num(p, 'skewTs');
        const W = num(p, 'janelaMs');
        const real = ts - sk * 1000;
        const jReal = Math.floor(real / W) * W;
        const jErr = Math.floor(ts / W) * W;
        return [
          {
            type: 'numeric',
            prompt: `Uma linha da região B tem epochMs = ${ts.toLocaleString('pt-BR')} (relógio adiantado em ${sk} s). Qual é o epochMs **corrigido**?`,
            answer: real,
            unit: 'ms',
            explanation: `${ts} − ${sk} × 1000 = ${real}. ${jReal === jErr ? 'Aqui a correção não troca a janela, mas em outras linhas troca: quem está perto do fim de uma janela cai na janela vizinha.' : `Repare: a janela vai de ${jErr} para ${jReal}, e o erro é atribuído a outro minuto.`}`,
          },
          {
            type: 'mcq',
            prompt: 'A região B tem p99 de 800 ms e as outras duas, 200 ms cada. O p99 **global** da rota é…',
            options: [
              'Algo que só se sabe juntando todas as amostras e recalculando; a média dos p99 (400 ms) não vale',
              'A média dos três p99, 400 ms',
              'O maior dos três p99, 800 ms, sempre',
              'O menor dos três, 200 ms',
            ],
            answer: 0,
            explanation: 'Percentis não se combinam por média: dependem do tamanho de cada amostra. O correto é juntar as amostras (ou histogramas com os mesmos buckets) e recalcular.',
          },
          {
            type: 'mcq',
            prompt: 'Qual cuidado muda **primeiro** no código com o skew?',
            options: [
              'Corrigir o `epochMs` de cada região antes de calcular a janela do pico',
              'Trocar o percentil por média',
              'Ordenar as linhas por rota',
              'Remover o campo `requestId`',
            ],
            answer: 0,
            explanation: 'A janela depende do relógio. Sem a correção, erros reais de duas regiões caem em janelas diferentes e o pico "some". O skew se mede (ou se usa NTP) e se corrige antes de agrupar.',
          },
          {
            type: 'aberta',
            prompt: 'Como você explicaria ao time que o "pico" encontrado pode estar errado por causa do relógio? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Liga o skew à troca de janela dos erros' },
              { criterion: 'Propõe corrigir ou checar a sincronização dos relógios' },
              { criterion: 'Sugere validar com outra fonte', hint: 'Ex.: o requestId atravessando as regiões, ou métricas do balanceador.' },
            ],
            modelAnswer: [
              'Erros de uma região com relógio adiantado caem numa janela diferente da real e dividem o pico. Eu corrigiria o skew (ou garantiria NTP) antes de agrupar e confirmaria o pico por outra fonte, como as métricas do balanceador ou o mesmo requestId passando pelas regiões.',
            ],
            explanation: 'Todo dado de tempo carrega a incerteza do relógio de quem o gerou; diagnóstico bom diz qual é.',
          },
        ];
      },
    },
    {
      id: 'orcamento-de-retries',
      title: 'Backoff, jitter e orçamento',
      text: 'O time quer um retry **com backoff exponencial** (começa em {rtBase} ms e dobra a cada falha), **até {rtT} tentativas** no total, e um **orçamento**: retries limitados a {orcPct}% do tráfego.',
      questions: (p) => {
        const b = num(p, 'rtBase');
        const T = num(p, 'rtT');
        const pct = num(p, 'orcPct');
        const rps = num(p, 'orcRps');
        return [
          {
            type: 'numeric',
            prompt: `Backoff começa em ${b} ms e dobra a cada falha. Com ${T} tentativas no total (a primeira sem espera), qual é a **soma das esperas** no pior caso?`,
            answer: b * (2 ** (T - 1) - 1),
            unit: 'ms',
            explanation: `Há ${T - 1} esperas: ${Array.from({ length: T - 1 }, (_, i) => b * 2 ** i).join(' + ')} = ${b * (2 ** (T - 1) - 1)} ms. Conta de cabeça antes de definir o timeout do cliente: a soma precisa caber no prazo do usuário.`,
          },
          {
            type: 'numeric',
            prompt: `O serviço recebe ${rps.toLocaleString('pt-BR')} requisições novas por segundo. Com orçamento de ${pct}%, qual é o **máximo** de retries por segundo permitido?`,
            answer: (rps * pct) / 100,
            unit: 'req/s',
            explanation: `${rps} × ${pct}% = ${(rps * pct) / 100}. Sem esse teto, uma falha total faria cada requisição virar ${T} (${T}× a carga) justamente quando o serviço está mais frágil.`,
          },
          {
            type: 'mcq',
            prompt: 'Por que o jitter completo (esperar um valor aleatório entre 0 e o backoff) costuma ser melhor do que somar uma pequena folga fixa?',
            options: [
              'Espalha as voltas dos clientes ao longo de todo o intervalo, em vez de concentrá-las num ponto',
              'Reduz o número de tentativas',
              'Faz o servidor responder em menos tempo',
              'Garante que o retry nunca falhe',
            ],
            answer: 0,
            explanation: 'Uma folga fixa mantém a sincronia (todos voltam no mesmo instante mais a folga). Aleatorizar no intervalo inteiro dilui o pico.',
          },
          {
            type: 'aberta',
            prompt: 'O que você mediria para saber se o retry está **ajudando** ou **piorando** o incidente? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Cita a proporção de retries sobre o tráfego total' },
              { criterion: 'Cita taxa de sucesso por tentativa ou latência' },
              { criterion: 'Diz que ação tomar se piorar', hint: 'Ex.: abrir o circuit breaker, reduzir o orçamento.' },
            ],
            modelAnswer: [
              'Mediria a proporção de retries sobre o tráfego (se passa do orçamento) e a taxa de sucesso da 2ª e 3ª tentativas: se quase nenhuma funciona, o retry só soma carga. Se a proporção disparar, eu reduziria o orçamento ou abriria o circuit breaker até o serviço se recuperar.',
            ],
            explanation: 'Retry é um remédio com efeito colateral: sem métrica, não dá para saber se está tratando ou intoxicando.',
          },
        ];
      },
    },
  ],

  teachBack: {
    type: 'aberta',
    prompt: 'Explique, para um colega do plantão que vai reaproveitar o seu `{{js=analisarLogs | py=analisar_logs | java=analisarLogs | cs=AnalisarLogs}}`, como ele chega à rota mais lenta e ao pico de erros. Use suas palavras (não cole o código).',
    minChars: 250,
    rubric: [
      { criterion: 'Explica como valida as linhas e por que {{js=`parseInt`/`Number` sozinhos não bastam | py=`int()` sozinho não basta | java=`Integer.parseInt` sozinho não basta | cs=`int.Parse`/`int.TryParse` sozinhos não bastam}}' },
      { criterion: 'Descreve a conta do percentil (ordenar, posição ⌈p × n ÷ 100⌉) e o mínimo de amostras' },
      { criterion: 'Explica por que a ordem das linhas não importa (agrupar por rota e por janela)' },
      { criterion: 'Diz por que `idsErro` são distintos e o que uma tempestade de retries revela' },
      { criterion: 'Aponta um erro da IA que você achou e como percebeu' },
    ],
    modelAnswer: [
      'Primeiro, cada linha é cortada pelo separador e validada: exatamente 5 campos, números só com dígitos, status entre 100 e 599 e rota/id não vazios; o resto conta como malformada (linha em branco é ignorada). Agrupo as latências por rota e os erros (status ≥ 500) por janela fixa, então a ordem do arquivo não importa.',
      'Para cada rota com o mínimo de linhas, ordeno as latências em ordem numérica e pego a posição ⌈p × n ÷ 100⌉, que é o índice menos 1; empate vai para a rota menor em ordem alfabética. O pico é a janela com mais linhas de erro (empate: a mais antiga), e os ids saem sem repetição, porque num retry em tempestade o mesmo pedido gera dezenas de linhas. A IA tinha {{js=usado `sort()` sem comparador e o índice `floor` | py=ordenado as latências como texto e usado o índice `n × p // 100` | java=ordenado as latências como texto e usado o índice `n × p / 100` (divisão inteira) | cs=ordenado as latências como texto e usado o índice `n × p / 100` (divisão inteira)}}; percebi comparando com uma lista pequena feita à mão.',
    ],
    explanation: 'Quem explica a conta e as armadilhas sabe diagnosticar sem depender da ferramenta que gerou o código.',
  },
};
