import type { MissionTestCase } from '../types';
import type { ProjectStage } from './types';
import { MAIN_CONSULTAS } from './mains';
import { consultas, consultasValidas, logLinks, responder } from './links';
import { clique, criar, ignorada, invalida, LOG_SHOWN, novaUrl, novoCodigo, world } from './world';

/*
 * ETAPA 2 — Algoritmos: índice e consultas. `responderConsultas(linhas, consultas)` monta o
 * índice dos links (código → URL e cliques) a partir do log e responde URL/CONTA/TOP.
 * Um caso grande (25 mil linhas × 25 mil consultas) cobra a complexidade.
 */

export const REFERENCE_CONSULTAS_JS = String.raw`function responderConsultas(linhas, consultas) {
  const COMENTARIO = '{comentario}';
  const COD_MIN = {codMin};
  const COD_MAX = {codMax};
  const SO_SUCESSO = {soSucesso} === 1;
  const MANTER_PRIMEIRO = {manterPrimeiro} === 1;
  const horaOk = (h) => /^\d\d:\d\d:\d\d$/.test(h) && Number(h.slice(0, 2)) <= 23 && Number(h.slice(3, 5)) <= 59 && Number(h.slice(6)) <= 59;
  const codOk = (c) => c.length >= COD_MIN && c.length <= COD_MAX && /^[a-z0-9]+$/.test(c);
  // Devolve o evento de uma linha VÁLIDA, ou null (ignorada ou inválida).
  const ler = (bruta) => {
    const linha = bruta.trim();
    if (linha === '' || linha.startsWith(COMENTARIO)) return null;
    const f = linha.split(/ +/);
    if (f.length < 4 || !horaOk(f[0]) || !codOk(f[2])) return null;
    if (f[1] === 'CRIAR' && f.length === 4 && /^https?:\/\/./.test(f[3])) return { tipo: 'CRIAR', cod: f[2], url: f[3] };
    const status = Number(f[3]);
    if (f[1] === 'CLIQUE' && f.length === 5 && /^\d{3}$/.test(f[3]) && status >= 100 && status <= 599 && /^\d{1,6}$/.test(f[4])) {
      return { tipo: 'CLIQUE', cod: f[2], status };
    }
    return null;
  };
  const links = new Map(); // código -> { url, cliques }
  for (const bruta of linhas) {
    const ev = ler(bruta);
    if (!ev) continue;
    const link = links.get(ev.cod);
    if (ev.tipo === 'CRIAR') {
      if (!link) links.set(ev.cod, { url: ev.url, cliques: 0 });
      else if (!MANTER_PRIMEIRO) link.url = ev.url;
    } else if (link && (!SO_SUCESSO || (ev.status >= 200 && ev.status <= 399))) {
      link.cliques++;
    }
  }
  let ranking = null; // calculado uma vez, na primeira consulta TOP
  return consultas.map((consulta) => {
    const [tipo, arg] = consulta.split(' ');
    if (tipo === 'TOP') {
      if (!ranking) ranking = [...links].sort((a, b) => b[1].cliques - a[1].cliques || (a[0] < b[0] ? -1 : 1)).map(([cod]) => cod);
      return ranking.slice(0, Number(arg)).join(',') || '-';
    }
    const link = links.get(arg);
    if (!link) return '404';
    return tipo === 'URL' ? link.url : String(link.cliques);
  });
}`;

export const e2: ProjectStage = {
  id: 'projeto-e2',
  n: 2,
  track: 'algoritmos',
  title: 'Índice e consultas',
  summary: 'Montar o índice dos links e responder milhares de consultas sem varrer o log a cada pergunta.',
  minutes: 50,
  builds: 'O índice em memória (código → destino e cliques) que responde redirecionamentos e rankings em tempo constante.',

  params: {
    generate: (rng, seed) => ({
      ...world(seed),
      nLogQ: rng.pick([20_000, 50_000, 100_000]),
      nConsQ: rng.pick([10_000, 30_000, 80_000]),
    }),
    shown: [
      ...LOG_SHOWN,
      { key: 'duplicadoTexto', label: 'Código criado de novo', format: '{duplicadoTexto}' },
    ],
  },

  task: [
    'Com o log lido, o Curtinho precisa **responder rápido**: cada redirecionamento pergunta “para onde vai `abc12`?”, e o painel quer o ranking dos mais clicados. Varrer o arquivo inteiro a cada pergunta não escala.',
    'Escreva `{{js=responderConsultas(linhas, consultas) | py=responder_consultas(linhas, consultas) | java=responderConsultas(linhas, consultas) | cs=ResponderConsultas(linhas, consultas)}}`. Leia o log **na ordem** com as mesmas regras da etapa 1 (linhas ignoradas e inválidas são puladas) e monte um **índice** dos links:',
    '`CRIAR c url` cria o link `c` com 0 cliques. Se `c` já existe, {duplicadoTexto} (os cliques continuam). `CLIQUE c ...` soma 1 clique em `c` **só se** `c` **já foi criado antes dessa linha** e se o clique conta pela sua regra ({cliqueTexto}).',
    'Depois do log inteiro, responda cada consulta, na ordem: `URL c` → a URL de `c` ou `404`; `CONTA c` → os cliques de `c` ou `404`; `TOP k` → os `k` códigos mais clicados separados por vírgula (empate: ordem alfabética; menos de `k` links: todos; nenhum link: `-`). Devolva a lista de respostas.',
  ],
  deliverables: [
    'A função {{js=`responderConsultas` (JavaScript) | py=`responder_consultas` (Python) | java=`responderConsultas` (Java, devolve `List<String>`) | cs=`ResponderConsultas` (C#, devolve `List<string>`)}}, reaproveitando o leitor de linhas da etapa 1.',
    'A saída do programa para o arquivo da sua semente (uma linha por caso: as respostas separadas por espaço).',
    'A estimativa de custo da busca linear (planejamento) e a escolha da estrutura de dados.',
  ],
  acceptance: [
    'Clique antes da criação não conta; código inexistente responde `404`.',
    'Recriação segue a regra da sua semente sem zerar os cliques.',
    'O ranking desempata por ordem alfabética e aceita `k` maior que o número de links.',
    'O caso grande (25 mil linhas × 25 mil consultas) roda em menos de 2 s no navegador: índice montado UMA vez.',
  ],
  expected: [
    'Saída idêntica à do oráculo em **100% dos casos** do arquivo da sua semente (inclusive o caso grande).',
    'Exemplo: as consultas `URL abc12`, `CONTA abc12`, `TOP 2`, `URL zzz99` respondem `https://exemplo.com/p/1042 7 abc12,k9x01 404`.',
  ],

  questions: {
    intro: 'Antes de codar, faça a conta: quanto custa responder sem índice?',
    passPercent: 50,
    questions: (p) => {
      const n = p.nLogQ as number;
      const q = p.nConsQ as number;
      return [
        {
          type: 'numeric',
          prompt: `Sem índice, cada consulta varre o log inteiro. Com **${n.toLocaleString('pt-BR')} linhas** e **${q.toLocaleString('pt-BR')} consultas**, quantas linhas são lidas no total (pior caso)?`,
          answer: n * q,
          tolerancePercent: 1,
          unit: 'linhas',
          explanation: `${n.toLocaleString('pt-BR')} × ${q.toLocaleString('pt-BR')} = ${(n * q).toLocaleString('pt-BR')} leituras: O(N·Q). Com um mapa montado uma vez, são ${n.toLocaleString('pt-BR')} + ${q.toLocaleString('pt-BR')} operações: O(N + Q).`,
        },
        {
          type: 'mcq',
          prompt: 'Qual estrutura responde `URL c` e `CONTA c` em tempo constante (em média), depois de ler o log uma vez?',
          options: [
            '{{js=Um `Map` (ou objeto) | py=Um `dict` | java=Um `HashMap` | cs=Um `Dictionary`}} de código → { url, cliques }',
            'Uma lista de linhas, percorrida a cada consulta',
            'Uma lista ordenada por hora, com busca binária pela hora',
            'Uma fila (FIFO) com os eventos',
          ],
          answer: 0,
          explanation: 'Tabela hash: a chave é o código, o valor guarda URL e cliques. Montar custa O(N); cada consulta, O(1) em média. O TOP ordena os links uma vez (O(L log L)) e reaproveita.',
        },
      ];
    },
  },

  result: {
    kind: 'code',
    functionName: { javascript: 'responderConsultas', python: 'responder_consultas', java: 'responderConsultas', csharp: 'ResponderConsultas' },
    signature: {
      javascript: 'responderConsultas(linhas, consultas) → string[]',
      python: 'responder_consultas(linhas: list[str], consultas: list[str]) -> list[str]',
      java: 'static List<String> responderConsultas(List<String> linhas, List<String> consultas)',
      csharp: 'static List<string> ResponderConsultas(List<string> linhas, List<string> consultas)',
    },
    starter: {
      javascript: [
        '// Recriação: {duplicadoTexto}. Clique que conta: {cliqueTexto}.',
        'function responderConsultas(linhas, consultas) {',
        '  const links = new Map(); // código -> { url, cliques }',
        '  // 1) Leia o log na ordem (regras da etapa 1) e monte o índice.',
        "  // 2) Responda cada consulta: 'URL c', 'CONTA c' ou 'TOP k'.",
        "  return consultas.map(() => '404');",
        '}',
      ].join('\n'),
      python: [
        '# Recriação: {duplicadoTexto}. Clique que conta: {cliqueTexto}.',
        'def responder_consultas(linhas, consultas):',
        '    links = dict()  # código -> [url, cliques]',
        '    # 1) Leia o log na ordem (regras da etapa 1) e monte o índice.',
        "    # 2) Responda cada consulta: 'URL c', 'CONTA c' ou 'TOP k'.",
        '    return ["404" for _ in consultas]',
      ].join('\n'),
      java: [
        '// Recriação: {duplicadoTexto}. Clique que conta: {cliqueTexto}.',
        'static List<String> responderConsultas(List<String> linhas, List<String> consultas) {',
        '    Map<String, String> url = new HashMap<>();',
        '    Map<String, Integer> cliques = new HashMap<>();',
        '    // 1) Leia o log na ordem (regras da etapa 1) e monte o índice.',
        '    // 2) Responda cada consulta: "URL c", "CONTA c" ou "TOP k".',
        '    List<String> respostas = new ArrayList<>();',
        '    for (String consulta : consultas) respostas.add("404");',
        '    return respostas;',
        '}',
      ].join('\n'),
      csharp: [
        '// Recriação: {duplicadoTexto}. Clique que conta: {cliqueTexto}.',
        'static List<string> ResponderConsultas(List<string> linhas, List<string> consultas)',
        '{',
        '    var url = new Dictionary<string, string>();',
        '    var cliques = new Dictionary<string, int>();',
        '    // 1) Leia o log na ordem (regras da etapa 1) e monte o índice.',
        '    // 2) Responda cada consulta: "URL c", "CONTA c" ou "TOP k".',
        '    return consultas.Select(_ => "404").ToList();',
        '}',
      ].join('\n'),
    },
    local: {
      input: [
        'uma linha `k q` (linhas do log e número de consultas);',
        '`k` linhas do log, como vieram;',
        '`q` consultas, uma por linha (`URL c`, `CONTA c` ou `TOP k`).',
      ],
      output: ['as respostas das consultas, na ordem, separadas por espaço (ex.: `https://exemplo.com/p/1042 7 abc12,k9x01 404`).'],
      encodeCase: (_p, args) => {
        const [linhas, qs] = args as [string[], string[]];
        return [`${linhas.length} ${qs.length}`, ...linhas, ...qs];
      },
      encodeResult: (_p, result) => (result as string[]).join(' '),
      main: MAIN_CONSULTAS,
      complexity: () => ({
        type: 'mcq',
        prompt: 'O caso grande tem 25 mil linhas e 25 mil consultas. Qual é o custo da sua solução, com N linhas e Q consultas?',
        options: [
          'O(N + Q): o índice é montado uma vez e cada consulta é O(1) em média (o TOP ordena uma vez)',
          'O(N · Q): cada consulta percorre o log',
          'O(Q · log N): busca binária no log para cada consulta',
          'O(N²): compara cada linha com todas as outras',
        ],
        answer: 0,
        explanation: 'Com um mapa código → dados, ler o log é O(N) e cada consulta URL/CONTA é O(1) em média; o ranking é ordenado uma vez. Varrer o log por consulta daria 625 milhões de leituras no caso grande.',
      }),
    },
    tags: [
      { id: 'basico', hint: 'Log simples com criações, cliques e as três consultas.' },
      { id: 'inexistente', hint: 'Código que nunca foi criado (ou só aparece em linha inválida): 404.' },
      { id: 'duplicado', hint: 'Código criado mais de uma vez: qual URL vale pela sua semente?' },
      { id: 'clique-antes', hint: 'Clique em código antes de ele ser criado: não conta.' },
      { id: 'status', hint: 'Muitos cliques com status de erro: contam pela sua regra?' },
      { id: 'top-empate', hint: 'Empate no ranking: ordem alfabética.' },
      { id: 'top-maior', hint: 'TOP k com k maior que o número de links.' },
      { id: 'vazio', hint: 'Log sem nenhum link válido.' },
      { id: 'lixo', hint: 'Linhas inválidas, comentários e espaços extras no meio do log.' },
      { id: 'grande', hint: 'Caso grande: 25 mil linhas e 25 mil consultas (índice montado uma vez?).' },
    ],
    tests: (p, rng) => {
      const cases: MissionTestCase[] = [];
      const add = (tag: string, linhas: string[], qs: string[]) => cases.push({ tag, args: [linhas, qs] });
      {
        const g = logLinks(rng, p, { links: rng.int(3, 6), cliques: rng.int(8, 20) });
        add('basico', g.linhas, consultas(rng, p, g.criados, rng.int(6, 10), { inexistentes: 0 }));
      }
      {
        const g = logLinks(rng, p, { links: rng.int(3, 5), cliques: rng.int(5, 12) });
        const fantasma = novoCodigo(rng, p, new Set(g.criados));
        const t = g.t + 5;
        // Código que só aparece numa linha inválida (URL sem http) e num clique.
        g.linhas.push(criar(rng, t, fantasma, 'www.exemplo.com/x'), clique(rng, t + 1, fantasma, 200, 40));
        add('inexistente', g.linhas, [`URL ${fantasma}`, `CONTA ${fantasma}`, ...consultas(rng, p, g.criados, rng.int(4, 8), { inexistentes: 0.5 })]);
      }
      {
        const g = logLinks(rng, p, { links: rng.int(2, 4), cliques: rng.int(6, 12), duplicados: rng.int(2, 3) });
        add('duplicado', g.linhas, g.criados.flatMap((c) => [`URL ${c}`, `CONTA ${c}`]));
      }
      {
        const g = logLinks(rng, p, { links: rng.int(3, 5), cliques: rng.int(4, 10), antes: rng.int(3, 5) });
        add('clique-antes', g.linhas, [...g.criados.map((c) => `CONTA ${c}`), 'TOP 3']);
      }
      {
        const g = logLinks(rng, p, { links: rng.int(3, 4), cliques: rng.int(15, 25), erros: 0.6 });
        add('status', g.linhas, [...g.criados.map((c) => `CONTA ${c}`), `TOP ${g.criados.length}`]);
      }
      {
        // Empate explícito: três códigos com o mesmo nº de cliques de sucesso, criados em ordem "contrária".
        const usados = new Set<string>();
        const cods = [novoCodigo(rng, p, usados), novoCodigo(rng, p, usados), novoCodigo(rng, p, usados)].sort().reverse();
        let t = rng.int(9 * 3600, 15 * 3600);
        const linhas = cods.map((c) => criar(rng, (t += 3), c, novaUrl(rng)));
        const n = rng.int(2, 4);
        for (let i = 0; i < n; i++) for (const c of cods) linhas.push(clique(rng, (t += 2), c, 200, rng.int(5, 300)));
        const extra = novoCodigo(rng, p, usados);
        linhas.push(criar(rng, (t += 2), extra, novaUrl(rng)), clique(rng, (t += 2), extra, 302, 20));
        add('top-empate', linhas, ['TOP 1', 'TOP 2', 'TOP 4', `CONTA ${cods[0]}`]);
      }
      {
        const g = logLinks(rng, p, { links: rng.int(2, 3), cliques: rng.int(3, 6) });
        add('top-maior', g.linhas, [`TOP ${rng.int(5, 10)}`, `TOP ${g.criados.length + 1}`]);
      }
      {
        const t = rng.int(9 * 3600, 15 * 3600);
        const linhas = [invalida(rng, p, t, 'url'), ignorada(rng, p), invalida(rng, p, t + 3), clique(rng, t + 4, novoCodigo(rng, p), 200, 30)];
        add('vazio', linhas, ['TOP 3', `URL ${novoCodigo(rng, p)}`]);
      }
      {
        const g = logLinks(rng, p, { links: rng.int(4, 7), cliques: rng.int(15, 30), invalidas: rng.int(6, 12), ignoradas: rng.int(3, 6), bagunca: true });
        add('lixo', g.linhas, consultas(rng, p, g.criados, rng.int(8, 14)));
      }
      for (let i = 0; i < 4; i++) {
        const g = logLinks(rng, p, { links: rng.int(4, 12), cliques: rng.int(10, 60), duplicados: rng.int(0, 3), antes: rng.int(0, 3), invalidas: rng.int(0, 5), ignoradas: rng.int(0, 3) });
        add(rng.pick(['basico', 'lixo', 'duplicado', 'clique-antes']), g.linhas, consultas(rng, p, g.criados, rng.int(8, 20), { kMax: 5 }));
      }
      {
        const g = logLinks(rng, p, { links: 4000, cliques: 20_300, duplicados: 300, antes: 200, invalidas: 120, ignoradas: 80, passoMax: 2, t0: 3600 });
        add('grande', g.linhas, consultas(rng, p, g.criados, 25_000, { tops: 0.02, kMax: 5, inexistentes: 0.05 }));
      }
      return cases;
    },
    validArgs: (p, args) => consultasValidas(p, args),
    solve: (p, args) => responder(p, args[0] as string[], args[1] as string[], null),
    reference: {
      javascript: REFERENCE_CONSULTAS_JS,
      python: String.raw`import re


def responder_consultas(linhas, consultas):
    so_sucesso = {soSucesso} == 1
    manter_primeiro = {manterPrimeiro} == 1
    links = dict()  # código -> [url, cliques]
    for bruta in linhas:
        ev = ler_evento(bruta)
        if ev is None:
            continue
        tipo, cod, valor = ev
        link = links.get(cod)
        if tipo == "CRIAR":
            if link is None:
                links[cod] = [valor, 0]
            elif not manter_primeiro:
                link[0] = valor
        elif link is not None and (not so_sucesso or 200 <= valor <= 399):
            link[1] += 1
    ranking = None  # calculado uma vez, na primeira consulta TOP
    respostas = []
    for consulta in consultas:
        tipo, arg = consulta.split()
        if tipo == "TOP":
            if ranking is None:
                ranking = sorted(links, key=lambda c: (-links[c][1], c))
            respostas.append(",".join(ranking[:int(arg)]) or "-")
        elif arg not in links:
            respostas.append("404")
        elif tipo == "URL":
            respostas.append(links[arg][0])
        else:
            respostas.append(str(links[arg][1]))
    return respostas


def ler_evento(bruta):
    """Devolve (tipo, código, url ou status) de uma linha VÁLIDA, ou None."""
    linha = bruta.strip()
    if not linha or linha.startswith("{comentario}"):
        return None
    f = linha.split()
    if len(f) < 4 or not re.fullmatch(r"[0-9]{2}:[0-9]{2}:[0-9]{2}", f[0]):
        return None
    if int(f[0][0:2]) > 23 or int(f[0][3:5]) > 59 or int(f[0][6:8]) > 59:
        return None
    if not ({codMin} <= len(f[2]) <= {codMax} and re.fullmatch(r"[a-z0-9]+", f[2])):
        return None
    if f[1] == "CRIAR" and len(f) == 4 and re.fullmatch(r"https?://.+", f[3]):
        return ("CRIAR", f[2], f[3])
    if (f[1] == "CLIQUE" and len(f) == 5 and re.fullmatch(r"[0-9]{3}", f[3]) and 100 <= int(f[3]) <= 599
            and re.fullmatch(r"[0-9]{1,6}", f[4])):
        return ("CLIQUE", f[2], int(f[3]))
    return None`,
      java: String.raw`static List<String> responderConsultas(List<String> linhas, List<String> consultas) {
    final boolean soSucesso = {soSucesso} == 1;
    final boolean manterPrimeiro = {manterPrimeiro} == 1;
    Map<String, String> url = new HashMap<>();
    Map<String, Integer> cliques = new HashMap<>();
    for (String bruta : linhas) {
        String[] f = lerEvento(bruta);
        if (f == null) continue;
        if (f[1].equals("CRIAR")) {
            if (!url.containsKey(f[2])) {
                url.put(f[2], f[3]);
                cliques.put(f[2], 0);
            } else if (!manterPrimeiro) {
                url.put(f[2], f[3]);
            }
        } else {
            int status = Integer.parseInt(f[3]);
            if (url.containsKey(f[2]) && (!soSucesso || (status >= 200 && status <= 399))) cliques.merge(f[2], 1, Integer::sum);
        }
    }
    List<String> ranking = null; // calculado uma vez, na primeira consulta TOP
    List<String> respostas = new ArrayList<>();
    for (String consulta : consultas) {
        String[] c = consulta.split(" ");
        if (c[0].equals("TOP")) {
            if (ranking == null) {
                ranking = new ArrayList<>(url.keySet());
                ranking.sort((a, b) -> {
                    int d = Integer.compare(cliques.get(b), cliques.get(a));
                    return d != 0 ? d : a.compareTo(b);
                });
            }
            List<String> topo = ranking.subList(0, Math.min(Integer.parseInt(c[1]), ranking.size()));
            respostas.add(topo.isEmpty() ? "-" : String.join(",", topo));
        } else if (!url.containsKey(c[1])) {
            respostas.add("404");
        } else {
            respostas.add(c[0].equals("URL") ? url.get(c[1]) : String.valueOf(cliques.get(c[1])));
        }
    }
    return respostas;
}

/** Os campos de uma linha VÁLIDA, ou null se ela for ignorada ou inválida. */
static String[] lerEvento(String bruta) {
    String linha = bruta.strip();
    if (linha.isEmpty() || linha.startsWith("{comentario}")) return null;
    String[] f = linha.split(" +");
    if (f.length < 4 || !f[0].matches("[0-9]{2}:[0-9]{2}:[0-9]{2}")) return null;
    if (Integer.parseInt(f[0].substring(0, 2)) > 23 || Integer.parseInt(f[0].substring(3, 5)) > 59
            || Integer.parseInt(f[0].substring(6, 8)) > 59) return null;
    if (f[2].length() < {codMin} || f[2].length() > {codMax} || !f[2].matches("[a-z0-9]+")) return null;
    if (f[1].equals("CRIAR") && f.length == 4 && f[3].matches("https?://.+")) return f;
    if (f[1].equals("CLIQUE") && f.length == 5 && f[3].matches("[0-9]{3}") && f[4].matches("[0-9]{1,6}")) {
        int status = Integer.parseInt(f[3]);
        if (status >= 100 && status <= 599) return f;
    }
    return null;
}`,
      csharp: String.raw`static List<string> ResponderConsultas(List<string> linhas, List<string> consultas)
{
    bool soSucesso = {soSucesso} == 1;
    bool manterPrimeiro = {manterPrimeiro} == 1;
    var url = new Dictionary<string, string>();
    var cliques = new Dictionary<string, int>();
    foreach (var bruta in linhas)
    {
        var f = LerEvento(bruta);
        if (f is null) continue;
        if (f[1] == "CRIAR")
        {
            if (!url.ContainsKey(f[2]))
            {
                url[f[2]] = f[3];
                cliques[f[2]] = 0;
            }
            else if (!manterPrimeiro)
                url[f[2]] = f[3];
        }
        else
        {
            int status = int.Parse(f[3]);
            if (url.ContainsKey(f[2]) && (!soSucesso || status is >= 200 and <= 399))
                cliques[f[2]]++;
        }
    }
    List<string>? ranking = null; // calculado uma vez, na primeira consulta TOP
    var respostas = new List<string>();
    foreach (var consulta in consultas)
    {
        var c = consulta.Split(' ');
        if (c[0] == "TOP")
        {
            ranking ??= url.Keys.OrderByDescending(cod => cliques[cod]).ThenBy(cod => cod, StringComparer.Ordinal).ToList();
            var topo = ranking.Take(int.Parse(c[1])).ToList();
            respostas.Add(topo.Count == 0 ? "-" : string.Join(",", topo));
        }
        else if (!url.ContainsKey(c[1]))
            respostas.Add("404");
        else
            respostas.Add(c[0] == "URL" ? url[c[1]] : cliques[c[1]].ToString());
    }
    return respostas;
}

// Os campos de uma linha VÁLIDA, ou null se ela for ignorada ou inválida.
static string[]? LerEvento(string bruta)
{
    var linha = bruta.Trim();
    if (linha.Length == 0 || linha.StartsWith("{comentario}", StringComparison.Ordinal)) return null;
    var f = linha.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    if (f.Length < 4 || !HoraValida(f[0])) return null;
    if (f[2].Length < {codMin} || f[2].Length > {codMax} || !f[2].All(ch => ch is >= 'a' and <= 'z' or >= '0' and <= '9')) return null;
    if (f[1] == "CRIAR" && f.Length == 4 && UrlValida(f[3])) return f;
    if (f[1] == "CLIQUE" && f.Length == 5 && SoDigitos(f[3], 3, 3) && int.Parse(f[3]) is >= 100 and <= 599 && SoDigitos(f[4], 1, 6)) return f;
    return null;
}

static bool SoDigitos(string s, int min, int max) =>
    s.Length >= min && s.Length <= max && s.All(ch => ch >= '0' && ch <= '9');

static bool HoraValida(string h) =>
    h.Length == 8 && h[2] == ':' && h[5] == ':' && SoDigitos(h[..2], 2, 2) && SoDigitos(h[3..5], 2, 2) && SoDigitos(h[6..], 2, 2)
    && int.Parse(h[..2]) <= 23 && int.Parse(h[3..5]) <= 59 && int.Parse(h[6..]) <= 59;

static bool UrlValida(string u) =>
    (u.StartsWith("http://", StringComparison.Ordinal) && u.Length > 7) || (u.StartsWith("https://", StringComparison.Ordinal) && u.Length > 8);`,
    },
    slowReference: String.raw`function responderConsultas(linhas, consultas) {
  const SO_SUCESSO = {soSucesso} === 1;
  const MANTER_PRIMEIRO = {manterPrimeiro} === 1;
  const horaOk = (h) => /^\d\d:\d\d:\d\d$/.test(h) && Number(h.slice(0, 2)) <= 23 && Number(h.slice(3, 5)) <= 59 && Number(h.slice(6)) <= 59;
  const codOk = (c) => c.length >= {codMin} && c.length <= {codMax} && /^[a-z0-9]+$/.test(c);
  const eventos = [];
  for (const bruta of linhas) {
    const linha = bruta.trim();
    if (linha === '' || linha.startsWith('{comentario}')) continue;
    const f = linha.split(/ +/);
    if (f.length < 4 || !horaOk(f[0]) || !codOk(f[2])) continue;
    if (f[1] === 'CRIAR' && f.length === 4 && /^https?:\/\/./.test(f[3])) eventos.push({ tipo: 'CRIAR', cod: f[2], url: f[3] });
    else if (f[1] === 'CLIQUE' && f.length === 5 && /^\d{3}$/.test(f[3]) && +f[3] >= 100 && +f[3] <= 599 && /^\d{1,6}$/.test(f[4])) eventos.push({ tipo: 'CLIQUE', cod: f[2], status: +f[3] });
  }
  // Varre os eventos a cada consulta: correto, mas O(N·Q).
  const dados = (cod) => {
    let url = null;
    let n = 0;
    for (const e of eventos) {
      if (e.cod !== cod) continue;
      if (e.tipo === 'CRIAR') { if (url === null || !MANTER_PRIMEIRO) url = e.url; }
      else if (url !== null && (!SO_SUCESSO || (e.status >= 200 && e.status <= 399))) n++;
    }
    return { url, n };
  };
  return consultas.map((consulta) => {
    const [tipo, arg] = consulta.split(' ');
    if (tipo === 'TOP') {
      const cods = [];
      for (const e of eventos) if (e.tipo === 'CRIAR' && !cods.includes(e.cod)) cods.push(e.cod);
      const r = cods.map((c) => [c, dados(c).n]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
      return r.slice(0, Number(arg)).map((x) => x[0]).join(',') || '-';
    }
    const d = dados(arg);
    if (d.url === null) return '404';
    return tipo === 'URL' ? d.url : String(d.n);
  });
}`,
    timeoutMs: 2000,
  },
};
