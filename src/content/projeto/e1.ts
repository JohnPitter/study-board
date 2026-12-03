import type { MissionParams, MissionRng, MissionTestCase } from '../types';
import type { ProjectStage } from './types';
import { MAIN_RESUMO } from './mains';
import {
  asciiLinha, clique, criar, ERRO_CLIENTE, ERRO_SERVIDOR, ignorada, invalida, INVALIDAS, lerLinha, LOG_SHOWN, novaUrl, novoCodigo,
  ranking, SUCESSO, cliqueConta, world, type Invalida,
} from './world';

/*
 * ETAPA 1 — Pensamento: ler o log (parser). O aluno escreve `resumirLog(linhas)`, que separa
 * linhas válidas, ignoradas e inválidas e devolve [criados, cliques, invalidas, top].
 */

const num = (p: MissionParams, k: string) => p[k] as number;

/** Oráculo: o resumo do log. */
export function resumir(p: MissionParams, linhas: string[]): [number, number, number, string] {
  let criados = 0;
  let cliques = 0;
  let invalidas = 0;
  const conta = new Map<string, number>();
  for (const b of linhas) {
    const l = lerLinha(p, b);
    if (l === 'ignorada') continue;
    if (l === 'invalida') {
      invalidas++;
      continue;
    }
    if (l.tipo === 'CRIAR') criados++;
    else {
      cliques++;
      if (cliqueConta(p, l.status)) conta.set(l.cod, (conta.get(l.cod) ?? 0) + 1);
    }
  }
  return [criados, cliques, invalidas, ranking([...conta].map(([cod, n]) => ({ cod, n })))[0] ?? '-'];
}

type Opts = { validas: number; invalidas?: Invalida[]; ignoradas?: number; bagunca?: boolean; codigos?: string[]; erros?: number };

/** Um log com `validas` eventos (cliques em poucos códigos), linhas inválidas e ignoradas embaralhadas. */
function logMisto(rng: MissionRng, p: MissionParams, o: Opts): string[] {
  const usados = new Set<string>();
  const cods = o.codigos ?? Array.from({ length: rng.int(2, 5) }, () => novoCodigo(rng, p, usados));
  let t = rng.int(6 * 3600, 20 * 3600);
  const out: string[] = [];
  for (let i = 0; i < o.validas; i++) {
    t += rng.int(0, 40);
    const cod = rng.pick(cods);
    if (rng.next() < 0.25) out.push(criar(rng, t, cod, novaUrl(rng), o.bagunca));
    else {
      const erro = rng.next() < (o.erros ?? 0.2);
      const st = erro ? rng.pick([...ERRO_CLIENTE, ...ERRO_SERVIDOR]) : rng.pick(SUCESSO);
      out.push(clique(rng, t, cod, st, rng.int(3, 900), o.bagunca));
    }
  }
  const extra: string[] = [];
  for (const k of o.invalidas ?? []) extra.push(invalida(rng, p, rng.int(0, 86399), k));
  for (let i = 0; i < (o.ignoradas ?? 0); i++) extra.push(ignorada(rng, p));
  for (const e of extra) out.splice(rng.int(0, out.length), 0, e);
  return out;
}

/** Exemplos do planejamento: 6 linhas (2 válidas, 1 ignorada, 3 inválidas), em ordem sorteada. */
function exemplos(rng: MissionRng, p: MissionParams): { linhas: string[]; invalidas: number[] } {
  const cod = novoCodigo(rng, p);
  const t = rng.int(8 * 3600, 18 * 3600);
  const kinds = rng.shuffle(INVALIDAS).slice(0, 3);
  const itens: { s: string; inv: boolean }[] = [
    { s: criar(rng, t, cod, novaUrl(rng)), inv: false },
    { s: clique(rng, t + 5, cod, rng.pick([200, 301, 404, 503]), rng.int(10, 600)), inv: false },
    { s: `${p.comentario} conferir campanha`, inv: false },
    ...kinds.map((k) => ({ s: invalida(rng, p, t + 9, k), inv: true })),
  ];
  const ord = rng.shuffle(itens);
  return { linhas: ord.map((x) => x.s), invalidas: ord.flatMap((x, i) => (x.inv ? [i] : [])) };
}

export const e1: ProjectStage = {
  id: 'projeto-e1',
  n: 1,
  track: 'pensamento',
  title: 'Ler o log',
  summary: 'Parser do arquivo de eventos: separar linhas válidas, ignoradas e inválidas e resumir o dia.',
  minutes: 45,
  builds: 'O leitor do log: a peça que transforma texto cru em eventos confiáveis (e conta o lixo em vez de quebrar).',

  params: {
    generate: (rng, seed) => {
      const p: MissionParams = { ...world(seed) };
      const ex = exemplos(rng, p);
      ex.linhas.forEach((l, i) => { p[`ex${i}`] = l; });
      p.exInvalidas = ex.invalidas.join(',');
      return p;
    },
    shown: LOG_SHOWN,
  },

  task: [
    'O **Curtinho** é um encurtador de links: alguém cria `curt.inho/{{js=abc12 | py=abc12 | java=abc12 | cs=abc12}}` apontando para uma URL longa e, a cada acesso, o serviço redireciona e registra um clique. Tudo vira uma linha de texto no **log de eventos**. Antes de qualquer índice, cache ou dashboard, alguém precisa **ler esse arquivo sem se enganar** — é por aqui que o projeto começa.',
    'Cada linha tem a hora e um evento, com campos separados por **um ou mais espaços** (pode haver espaços nas pontas):',
    '`HH:MM:SS CRIAR <codigo> <url>` e `HH:MM:SS CLIQUE <codigo> <status> <ms>`.',
    '**Regras da sua semente.** Linha em branco (ou só espaços) e linha que começa com `{comentario}` (depois de tirar os espaços das pontas) são **ignoradas**. Uma linha é **válida** quando: a hora tem o formato `HH:MM:SS` com dois dígitos em cada parte (HH até 23, MM e SS até 59); o tipo é exatamente `CRIAR` (4 campos) ou `CLIQUE` (5 campos); o código tem de {codMin} a {codMax} caracteres, só letras minúsculas `a-z` e dígitos; a URL começa com `http://` ou `https://` (minúsculas) e tem algo depois; o status tem 3 dígitos entre 100 e 599; os `ms` têm de 1 a 6 dígitos. Qualquer outra linha é **inválida** (conta, mas não quebra o programa).',
    'Escreva `{{js=resumirLog(linhas) | py=resumir_log(linhas) | java=resumirLog(linhas) | cs=ResumirLog(linhas)}}`, que recebe as linhas de um log e devolve **quatro valores**: quantos `CRIAR` válidos, quantos `CLIQUE` válidos, quantas linhas inválidas e o **código mais clicado** — contando {cliqueTexto}. Empate: o menor código em ordem alfabética. Nenhum clique contado: `-`.',
  ],
  deliverables: [
    'A função {{js=`resumirLog` em JavaScript | py=`resumir_log` em Python | java=`resumirLog` em Java (devolve o record `Resumo`) | cs=`ResumirLog` em C# (devolve o record `Resumo`)}}, rodando contra o arquivo de entrada da sua semente.',
    'A saída do seu programa (uma linha por caso: `criados cliques invalidas top`).',
    'As respostas do planejamento: quais linhas são inválidas e em que ordem o parser decide.',
  ],
  acceptance: [
    'Linha em branco e comentário **não** contam como inválidos; um comentário com o prefixo errado conta.',
    'Nenhuma linha derruba o programa: hora `24:00:00`, campo faltando, status `2OO` ou `ms` negativo viram “inválida”.',
    'Vários espaços entre os campos e espaços nas pontas não mudam o resultado.',
    'O top usa a regra de clique da sua semente e desempata pela ordem alfabética.',
  ],
  expected: [
    'O app gera pela sua semente um arquivo com dezenas de logs (com casos de borda e um log grande) e calcula a saída esperada com um oráculo. A etapa passa com **100% das linhas iguais**.',
    'Exemplo de linha de saída: `3 12 4 abc12` (3 criações, 12 cliques válidos, 4 inválidas, `abc12` foi o mais clicado).',
  ],

  questions: {
    intro: 'Antes de codar: decida, à mão, o que é inválido e em que ordem o parser pensa. Este é o seu critério de aceite.',
    passPercent: 60,
    questions: (p) => [
      {
        type: 'multi',
        prompt: 'Pelas regras da **sua** semente, quais destas linhas são **inválidas** (contam em `invalidas`)?',
        options: [0, 1, 2, 3, 4, 5].map((i) => `\`${String(p[`ex${i}`]).trim() || '(linha em branco)'}\``),
        answers: String(p.exInvalidas).split(',').map(Number),
        explanation: `Ignorada não é inválida: linha em branco e comentário com \`${p.comentario}\` só são pulados. Inválida é a linha que tenta ser um evento e quebra uma regra (hora, tipo, nº de campos, código de ${p.codMin} a ${p.codMax} caracteres a-z/0-9, URL http(s), status 100–599 com 3 dígitos, ms com 1–6 dígitos). Um comentário com \`${p.comentarioOutro}\` não é comentário na sua semente.`,
      },
      {
        type: 'order',
        prompt: 'Coloque os passos do parser na ordem em que ele precisa decidir cada linha.',
        items: [
          'Tirar os espaços das pontas',
          'Pular linha vazia ou comentário (ignorada)',
          'Separar os campos por um ou mais espaços',
          'Conferir a hora HH:MM:SS',
          'Conferir o tipo e o número de campos',
          'Conferir código, URL, status e ms; senão, inválida',
        ],
        explanation: 'Primeiro normalize (pontas), depois descarte o que não é evento (ignorada), e só então valide campo a campo. Validar antes de separar os campos, ou contar comentário como inválido, é o erro mais comum.',
      },
      {
        type: 'mcq',
        prompt: 'Os cliques contados ficaram: `zz9` 4, `aa1` 4 e `m22` 3. Qual é o top?',
        options: ['`aa1`', '`zz9`', '`m22`', '`-` (empate não tem top)'],
        answer: 0,
        explanation: 'Empate no número de cliques: vence o menor código em ordem alfabética (ASCII), então `aa1`. Regras de desempate explícitas deixam o resultado igual em qualquer linguagem.',
      },
    ],
  },

  result: {
    kind: 'code',
    functionName: { javascript: 'resumirLog', python: 'resumir_log', java: 'resumirLog', csharp: 'ResumirLog' },
    signature: {
      javascript: 'resumirLog(linhas) → [criados, cliques, invalidas, top]',
      python: 'resumir_log(linhas: list[str]) -> list  # [criados, cliques, invalidas, top]',
      java: 'static Resumo resumirLog(List<String> linhas)  // record Resumo(int criados, int cliques, int invalidas, String top)',
      csharp: 'static Resumo ResumirLog(List<string> linhas)  // record Resumo(int Criados, int Cliques, int Invalidas, string Top)',
    },
    starter: {
      javascript: [
        '// Regras da sua semente: comentário "{comentario}", código com {codMin} a {codMax} caracteres,',
        '// clique que conta para o top: {cliqueTexto}.',
        'function resumirLog(linhas) {',
        '  let criados = 0;',
        '  let cliques = 0;',
        '  let invalidas = 0;',
        "  let top = '-';",
        '  // Para cada linha: ignorada? inválida? CRIAR? CLIQUE?',
        '  return [criados, cliques, invalidas, top];',
        '}',
      ].join('\n'),
      python: [
        '# Regras da sua semente: comentário "{comentario}", código com {codMin} a {codMax} caracteres,',
        '# clique que conta para o top: {cliqueTexto}.',
        'def resumir_log(linhas):',
        '    criados = cliques = invalidas = 0',
        '    top = "-"',
        '    # Para cada linha: ignorada? inválida? CRIAR? CLIQUE?',
        '    return [criados, cliques, invalidas, top]',
      ].join('\n'),
      java: [
        '// Regras da sua semente: comentário "{comentario}", código com {codMin} a {codMax} caracteres,',
        '// clique que conta para o top: {cliqueTexto}. (java.util.* já está importado)',
        'static Resumo resumirLog(List<String> linhas) {',
        '    int criados = 0, cliques = 0, invalidas = 0;',
        '    String top = "-";',
        '    // Para cada linha: ignorada? inválida? CRIAR? CLIQUE?',
        '    return new Resumo(criados, cliques, invalidas, top);',
        '}',
      ].join('\n'),
      csharp: [
        '// Regras da sua semente: comentário "{comentario}", código com {codMin} a {codMax} caracteres,',
        '// clique que conta para o top: {cliqueTexto}. (System.Linq já está importado)',
        'static Resumo ResumirLog(List<string> linhas)',
        '{',
        '    int criados = 0, cliques = 0, invalidas = 0;',
        '    string top = "-";',
        '    // Para cada linha: ignorada? inválida? CRIAR? CLIQUE?',
        '    return new Resumo(criados, cliques, invalidas, top);',
        '}',
      ].join('\n'),
    },
    local: {
      input: ['uma linha com `k` (quantas linhas tem o log);', '`k` linhas do log, exatamente como vieram (podem estar em branco ou ter espaços nas pontas).'],
      output: ['`criados cliques invalidas top`, separados por espaço (ex.: `3 12 4 abc12`).'],
      encodeCase: (_p, args) => {
        const linhas = args[0] as string[];
        return [String(linhas.length), ...linhas];
      },
      encodeResult: (_p, result) => (result as unknown[]).join(' '),
      main: MAIN_RESUMO,
    },
    tags: [
      { id: 'limpo', hint: 'Log só com linhas válidas.' },
      { id: 'ignoradas', hint: 'Linhas em branco e comentários: são puladas, não são inválidas.' },
      { id: 'hora', hint: 'Hora fora do formato ou fora do intervalo (ex.: 24:00:00, 7:05:00).' },
      { id: 'campos', hint: 'Tipo desconhecido ou número errado de campos.' },
      { id: 'codigo', hint: 'Código com tamanho fora do intervalo ou caractere proibido.' },
      { id: 'url', hint: 'URL que não começa com http:// ou https:// (ou sem nada depois).' },
      { id: 'numeros', hint: 'Status ou ms que não são números inteiros válidos.' },
      { id: 'comentario-outro', hint: 'Comentário com o prefixo errado para a sua semente.' },
      { id: 'espacos', hint: 'Vários espaços entre os campos e espaços nas pontas.' },
      { id: 'empate', hint: 'Dois códigos com o mesmo número de cliques no topo.' },
      { id: 'status', hint: 'Cliques com status de erro: entram no top pela regra da sua semente?' },
      { id: 'sem-top', hint: 'Nenhum clique contado: o top é "-".' },
      { id: 'vazio', hint: 'Log sem nenhuma linha.' },
      { id: 'grande', hint: 'Log grande (milhares de linhas).' },
    ],
    tests: (p, rng) => {
      const cases: MissionTestCase[] = [];
      const add = (tag: string, linhas: string[]) => cases.push({ tag, args: [linhas] });
      add('limpo', logMisto(rng, p, { validas: rng.int(6, 14) }));
      add('ignoradas', logMisto(rng, p, { validas: rng.int(5, 10), ignoradas: rng.int(3, 6) }));
      add('hora', logMisto(rng, p, { validas: rng.int(5, 10), invalidas: ['hora', 'hora', 'hora'] }));
      add('campos', logMisto(rng, p, { validas: rng.int(5, 10), invalidas: ['campos', 'campos', 'tipo', 'tipo'] }));
      add('codigo', logMisto(rng, p, { validas: rng.int(5, 10), invalidas: ['codigo', 'codigo', 'codigo'] }));
      add('url', logMisto(rng, p, { validas: rng.int(5, 10), invalidas: ['url', 'url', 'url'] }));
      add('numeros', logMisto(rng, p, { validas: rng.int(5, 10), invalidas: ['status', 'status', 'ms', 'ms'] }));
      add('comentario-outro', logMisto(rng, p, { validas: rng.int(4, 8), invalidas: ['comentario-outro', 'comentario-outro'], ignoradas: 2 }));
      add('espacos', logMisto(rng, p, { validas: rng.int(8, 14), bagunca: true, invalidas: [rng.pick(INVALIDAS)] }));
      {
        // Empate no topo: dois códigos com o mesmo nº de cliques de sucesso, inseridos em ordem "contrária".
        const usados = new Set<string>();
        const [a, b] = [novoCodigo(rng, p, usados), novoCodigo(rng, p, usados)].sort().reverse();
        const n = rng.int(2, 4);
        let t = rng.int(9 * 3600, 15 * 3600);
        const linhas: string[] = [criar(rng, t, a, novaUrl(rng)), criar(rng, t + 1, b, novaUrl(rng))];
        for (let i = 0; i < n; i++) {
          linhas.push(clique(rng, (t += 7), a, 200, rng.int(5, 300)));
          linhas.push(clique(rng, (t += 7), b, 301, rng.int(5, 300)));
        }
        const c = novoCodigo(rng, p, usados);
        linhas.push(clique(rng, (t += 3), c, 200, 50));
        linhas.push(invalida(rng, p, t + 1));
        add('empate', linhas);
      }
      {
        // Um código só com erros (seria o top contando tudo) e outro com sucessos.
        const usados = new Set<string>();
        const ruim = novoCodigo(rng, p, usados);
        const bom = novoCodigo(rng, p, usados);
        let t = rng.int(9 * 3600, 15 * 3600);
        const linhas: string[] = [];
        const nr = rng.int(4, 6);
        for (let i = 0; i < nr; i++) linhas.push(clique(rng, (t += 4), ruim, rng.pick(ERRO_SERVIDOR), rng.int(100, 900)));
        for (let i = 0; i < nr - 2; i++) linhas.push(clique(rng, (t += 4), bom, 200, rng.int(5, 90)));
        add('status', rng.shuffle(linhas));
      }
      {
        // Sem top: só criações, inválidas e (na regra "só sucesso") cliques de erro.
        const usados = new Set<string>();
        let t = rng.int(9 * 3600, 15 * 3600);
        const linhas: string[] = [];
        for (let i = 0; i < rng.int(2, 4); i++) linhas.push(criar(rng, (t += 5), novoCodigo(rng, p, usados), novaUrl(rng)));
        if (num(p, 'soSucesso') === 1) linhas.push(clique(rng, (t += 5), novoCodigo(rng, p, usados), 503, 1200));
        linhas.push(invalida(rng, p, t + 3, 'status'), ignorada(rng, p));
        add('sem-top', linhas);
      }
      add('vazio', []);
      add('grande', logMisto(rng, p, { validas: 3000, invalidas: Array.from({ length: 120 }, () => rng.pick(INVALIDAS)), ignoradas: 80, bagunca: true }));
      // Mais alguns logs mistos.
      for (let i = 0; i < 4; i++) {
        add(rng.pick(['limpo', 'espacos', 'campos', 'numeros']), logMisto(rng, p, { validas: rng.int(10, 30), invalidas: Array.from({ length: rng.int(1, 5) }, () => rng.pick(INVALIDAS)), ignoradas: rng.int(0, 3), bagunca: rng.next() < 0.5 }));
      }
      return cases;
    },
    validArgs: (_p, args) => {
      const linhas = args[0];
      if (!Array.isArray(linhas) || args.length !== 1) return 'esperado [linhas]';
      if (linhas.length > 10000) return 'log grande demais';
      if (!linhas.every((l) => typeof l === 'string' && asciiLinha(l) && l.length <= 200)) return 'linha com caractere fora de ASCII imprimível';
      return null;
    },
    solve: (p, args) => resumir(p, args[0] as string[]),
    reference: {
      javascript: String.raw`function resumirLog(linhas) {
  const COMENTARIO = '{comentario}';
  const COD_MIN = {codMin};
  const COD_MAX = {codMax};
  const SO_SUCESSO = {soSucesso} === 1;
  const horaOk = (h) => /^\d\d:\d\d:\d\d$/.test(h) && Number(h.slice(0, 2)) <= 23 && Number(h.slice(3, 5)) <= 59 && Number(h.slice(6)) <= 59;
  const codOk = (c) => c.length >= COD_MIN && c.length <= COD_MAX && /^[a-z0-9]+$/.test(c);
  let criados = 0;
  let cliques = 0;
  let invalidas = 0;
  const conta = new Map();
  for (const bruta of linhas) {
    const linha = bruta.trim();
    if (linha === '' || linha.startsWith(COMENTARIO)) continue;
    const f = linha.split(/ +/);
    if (!horaOk(f[0])) {
      invalidas++;
    } else if (f[1] === 'CRIAR' && f.length === 4 && codOk(f[2]) && /^https?:\/\/./.test(f[3])) {
      criados++;
    } else if (f[1] === 'CLIQUE' && f.length === 5 && codOk(f[2]) && /^\d{3}$/.test(f[3]) && Number(f[3]) >= 100 && Number(f[3]) <= 599 && /^\d{1,6}$/.test(f[4])) {
      cliques++;
      const status = Number(f[3]);
      if (!SO_SUCESSO || (status >= 200 && status <= 399)) conta.set(f[2], (conta.get(f[2]) ?? 0) + 1);
    } else {
      invalidas++;
    }
  }
  let top = '-';
  let melhor = 0;
  for (const [cod, n] of conta) {
    if (n > melhor || (n === melhor && cod < top)) {
      top = cod;
      melhor = n;
    }
  }
  return [criados, cliques, invalidas, top];
}`,
      python: String.raw`import re


def resumir_log(linhas):
    comentario = "{comentario}"
    so_sucesso = {soSucesso} == 1
    criados = cliques = invalidas = 0
    conta = dict()
    for bruta in linhas:
        linha = bruta.strip()
        if not linha or linha.startswith(comentario):
            continue
        f = linha.split()
        if not hora_valida(f[0]):
            invalidas += 1
        elif len(f) == 4 and f[1] == "CRIAR" and codigo_valido(f[2]) and re.fullmatch(r"https?://.+", f[3]):
            criados += 1
        elif (len(f) == 5 and f[1] == "CLIQUE" and codigo_valido(f[2]) and re.fullmatch(r"[0-9]{3}", f[3])
              and 100 <= int(f[3]) <= 599 and re.fullmatch(r"[0-9]{1,6}", f[4])):
            cliques += 1
            status = int(f[3])
            if not so_sucesso or 200 <= status <= 399:
                conta[f[2]] = conta.get(f[2], 0) + 1
        else:
            invalidas += 1
    top = min(conta, key=lambda c: (-conta[c], c)) if conta else "-"
    return [criados, cliques, invalidas, top]


def hora_valida(h):
    if not re.fullmatch(r"[0-9]{2}:[0-9]{2}:[0-9]{2}", h):
        return False
    return int(h[0:2]) <= 23 and int(h[3:5]) <= 59 and int(h[6:8]) <= 59


def codigo_valido(c):
    return {codMin} <= len(c) <= {codMax} and re.fullmatch(r"[a-z0-9]+", c) is not None`,
      java: String.raw`static Resumo resumirLog(List<String> linhas) {
    final String comentario = "{comentario}";
    final boolean soSucesso = {soSucesso} == 1;
    int criados = 0, cliques = 0, invalidas = 0;
    Map<String, Integer> conta = new HashMap<>();
    for (String bruta : linhas) {
        String linha = bruta.strip();
        if (linha.isEmpty() || linha.startsWith(comentario)) continue;
        String[] f = linha.split(" +");
        if (!horaValida(f[0])) {
            invalidas++;
        } else if (f.length == 4 && f[1].equals("CRIAR") && codigoValido(f[2]) && f[3].matches("https?://.+")) {
            criados++;
        } else if (f.length == 5 && f[1].equals("CLIQUE") && codigoValido(f[2]) && f[3].matches("[0-9]{3}")
                && Integer.parseInt(f[3]) >= 100 && Integer.parseInt(f[3]) <= 599 && f[4].matches("[0-9]{1,6}")) {
            cliques++;
            int status = Integer.parseInt(f[3]);
            if (!soSucesso || (status >= 200 && status <= 399)) conta.merge(f[2], 1, Integer::sum);
        } else {
            invalidas++;
        }
    }
    String top = "-";
    int melhor = 0;
    for (Map.Entry<String, Integer> e : conta.entrySet()) {
        int n = e.getValue();
        if (n > melhor || (n == melhor && e.getKey().compareTo(top) < 0)) {
            top = e.getKey();
            melhor = n;
        }
    }
    return new Resumo(criados, cliques, invalidas, top);
}

static boolean horaValida(String h) {
    if (!h.matches("[0-9]{2}:[0-9]{2}:[0-9]{2}")) return false;
    return Integer.parseInt(h.substring(0, 2)) <= 23 && Integer.parseInt(h.substring(3, 5)) <= 59
            && Integer.parseInt(h.substring(6, 8)) <= 59;
}

static boolean codigoValido(String c) {
    return c.length() >= {codMin} && c.length() <= {codMax} && c.matches("[a-z0-9]+");
}`,
      csharp: String.raw`static Resumo ResumirLog(List<string> linhas)
{
    const string Comentario = "{comentario}";
    bool soSucesso = {soSucesso} == 1;
    int criados = 0, cliques = 0, invalidas = 0;
    var conta = new Dictionary<string, int>();
    foreach (var bruta in linhas)
    {
        var linha = bruta.Trim();
        if (linha.Length == 0 || linha.StartsWith(Comentario, StringComparison.Ordinal)) continue;
        var f = linha.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (!HoraValida(f[0]))
            invalidas++;
        else if (f.Length == 4 && f[1] == "CRIAR" && CodigoValido(f[2]) && UrlValida(f[3]))
            criados++;
        else if (f.Length == 5 && f[1] == "CLIQUE" && CodigoValido(f[2]) && SoDigitos(f[3], 3, 3)
                 && int.Parse(f[3]) is >= 100 and <= 599 && SoDigitos(f[4], 1, 6))
        {
            cliques++;
            int status = int.Parse(f[3]);
            if (!soSucesso || status is >= 200 and <= 399)
                conta[f[2]] = conta.GetValueOrDefault(f[2]) + 1;
        }
        else
            invalidas++;
    }
    string top = "-";
    int melhor = 0;
    foreach (var (cod, n) in conta)
    {
        if (n > melhor || (n == melhor && string.CompareOrdinal(cod, top) < 0))
        {
            top = cod;
            melhor = n;
        }
    }
    return new Resumo(criados, cliques, invalidas, top);
}

static bool SoDigitos(string s, int min, int max) =>
    s.Length >= min && s.Length <= max && s.All(ch => ch >= '0' && ch <= '9');

static bool HoraValida(string h) =>
    h.Length == 8 && h[2] == ':' && h[5] == ':' && SoDigitos(h[..2], 2, 2) && SoDigitos(h[3..5], 2, 2) && SoDigitos(h[6..], 2, 2)
    && int.Parse(h[..2]) <= 23 && int.Parse(h[3..5]) <= 59 && int.Parse(h[6..]) <= 59;

static bool CodigoValido(string c) =>
    c.Length >= {codMin} && c.Length <= {codMax} && c.All(ch => ch is >= 'a' and <= 'z' or >= '0' and <= '9');

static bool UrlValida(string u) =>
    (u.StartsWith("http://", StringComparison.Ordinal) && u.Length > 7) || (u.StartsWith("https://", StringComparison.Ordinal) && u.Length > 8);`,
    },
    timeoutMs: 2000,
  },
};
