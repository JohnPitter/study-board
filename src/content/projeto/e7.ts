import type { MissionParams, MissionTestCase } from '../types';
import type { ProjectStage } from './types';
import { MAIN_CONSULTAS } from './mains';
import { consultas, consultasValidas, logLinks, responder } from './links';
import { clique, criar, ignorada, invalida, LOG_SHOWN, novaUrl, novoCodigo, world } from './world';

/*
 * ETAPA 7 — Jogo de Cintura: a bola curva. Na véspera do lançamento, links passam a EXPIRAR
 * {expiraMin} minutos depois de criados. O aluno ajusta a função da etapa 2 (mesma entrada e
 * saída) e escreve a mensagem ao time explicando o que muda e o que fica para depois.
 */

const num = (p: MissionParams, k: string) => p[k] as number;

export const e7: ProjectStage = {
  id: 'projeto-e7',
  n: 7,
  track: 'jogo-de-cintura',
  title: 'Bola curva: links que expiram',
  summary: 'O requisito mudou na véspera: ajustar o índice para links que expiram e explicar ao time o que muda.',
  minutes: 45,
  builds: 'A adaptação sob pressão: o índice agora entende validade (410 para link expirado) e o time sabe o que entra hoje e o que fica para depois.',

  params: {
    generate: (_rng, seed) => world(seed),
    shown: [
      { key: 'expiraMin', label: 'Validade de um link', format: '{expiraMin} minutos a partir da criação' },
      ...LOG_SHOWN,
      { key: 'duplicadoTexto', label: 'Código criado de novo', format: '{duplicadoTexto}' },
    ],
  },

  twist: {
    title: 'Links agora expiram',
    text: 'Véspera do lançamento. O marketing descobriu que campanhas encerradas continuam redirecionando para promoções que não existem mais, e o jurídico pediu uma regra para amanhã: **todo link vale por {expiraMin} minutos a partir da criação** (no ambiente de teste o relógio é acelerado). Ninguém vai adiar o lançamento — o time precisa de você ajustando o índice **e** explicando o impacto.',
  },

  task: [
    'Ajuste `{{js=responderConsultas(linhas, consultas) | py=responder_consultas(linhas, consultas) | java=responderConsultas(linhas, consultas) | cs=ResponderConsultas(linhas, consultas)}}` da etapa 2 (mesma entrada, mesma saída) para a nova regra. Converta a hora para segundos (`HH × 3600 + MM × 60 + SS`) e guarde no índice **quando** cada link foi criado.',
    'Um link criado no segundo `c` está **válido** no segundo `t` se `t − c < {expiraMin} × 60`. Um clique só conta se o link existe, está válido na hora do clique e o clique conta pela sua regra ({cliqueTexto}). Recriação: {duplicadoTexto}; quando a recriação vale, ela também **renova** a validade (a hora de criação passa a ser a nova).',
    '“**Agora**” é a hora da última linha **válida** do log (linhas ignoradas ou inválidas não contam, mesmo com hora mais tarde). Nas consultas: `URL c` → a URL se o link está válido agora, `410` se expirou, `404` se nunca existiu; `CONTA c` → os cliques que contaram (mesmo expirado) ou `404`; `TOP k` → só links válidos agora (nenhum: `-`).',
    'Depois, escreva a mensagem ao time: o que muda para quem usa, o que entra hoje, o que fica para depois e qual é o risco.',
  ],
  deliverables: [
    'A função ajustada e a saída do programa para o arquivo da sua semente.',
    'A mensagem ao time (curta, para gente técnica e não técnica) sobre a mudança.',
  ],
  acceptance: [
    'Link que passou da validade responde `410` (não `404`): ele existiu.',
    'Clique exatamente em `c + {expiraMin} × 60` já não conta; um segundo antes, conta.',
    'O TOP ignora links expirados; o “agora” vem da última linha válida.',
    'A mensagem passa nas checagens e você marca pelo menos 3 dos 5 critérios.',
  ],
  expected: [
    'Saída igual à do oráculo em **100% dos casos** do arquivo da sua semente; as 2 questões e a mensagem conferidas como nas etapas anteriores.',
  ],

  questions: {
    intro: 'Antes de mexer no código: o que a mudança exige do índice?',
    passPercent: 50,
    questions: () => [
      {
        type: 'mcq',
        prompt: 'O que o índice da etapa 2 precisa guardar **a mais** para a nova regra?',
        options: [
          'A hora (em segundos) em que cada link foi criado — renovada quando a recriação vale',
          'A lista de todos os cliques de cada link, com a hora de cada um',
          'Nada: dá para responder olhando só a última linha do log',
          'A hora do primeiro clique de cada link',
        ],
        answer: 0,
        explanation: 'Validade é relativa à criação: com a hora de criação no índice, cada clique e cada consulta decidem em O(1). Guardar todos os cliques funciona, mas gasta memória à toa.',
      },
      {
        type: 'mcq',
        prompt: 'Por que responder `410` (e não `404`) para um link expirado?',
        options: [
          '410 (Gone) diz que o recurso existiu e foi removido de propósito; 404 diz que nunca existiu — suporte e marketing tratam os dois de jeitos diferentes',
          'Porque 404 é reservado para erros do servidor',
          'Tanto faz: os dois significam a mesma coisa',
          'Porque 410 é mais rápido de responder',
        ],
        answer: 0,
        explanation: '410 Gone comunica “acabou de propósito”: buscadores removem o link e o suporte sabe que não é bug. Mudança de requisito também é decidir como comunicar o novo comportamento.',
      },
    ],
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
        '// Comece pela sua função da etapa 2. Nova regra: o link vale {expiraMin} minutos ({expiraMin} × 60 s) após a criação.',
        'function responderConsultas(linhas, consultas) {',
        '  const links = new Map(); // código -> { url, criado (s), cliques }',
        '  let agora = 0; // hora (s) da última linha VÁLIDA',
        "  return consultas.map(() => '404');",
        '}',
      ].join('\n'),
      python: [
        '# Comece pela sua função da etapa 2. Nova regra: o link vale {expiraMin} minutos ({expiraMin} × 60 s) após a criação.',
        'def responder_consultas(linhas, consultas):',
        '    links = dict()  # código -> [url, criado (s), cliques]',
        '    agora = 0  # hora (s) da última linha VÁLIDA',
        '    return ["404" for _ in consultas]',
      ].join('\n'),
      java: [
        '// Comece pela sua função da etapa 2. Nova regra: o link vale {expiraMin} minutos ({expiraMin} × 60 s) após a criação.',
        'static List<String> responderConsultas(List<String> linhas, List<String> consultas) {',
        '    Map<String, Integer> criado = new HashMap<>(); // código -> hora da criação (s)',
        '    int agora = 0; // hora (s) da última linha VÁLIDA',
        '    List<String> respostas = new ArrayList<>();',
        '    for (String consulta : consultas) respostas.add("404");',
        '    return respostas;',
        '}',
      ].join('\n'),
      csharp: [
        '// Comece pela sua função da etapa 2. Nova regra: o link vale {expiraMin} minutos ({expiraMin} × 60 s) após a criação.',
        'static List<string> ResponderConsultas(List<string> linhas, List<string> consultas)',
        '{',
        '    var criado = new Dictionary<string, int>(); // código -> hora da criação (s)',
        '    int agora = 0; // hora (s) da última linha VÁLIDA',
        '    return consultas.Select(_ => "404").ToList();',
        '}',
      ].join('\n'),
    },
    local: {
      input: [
        'uma linha `k q` (linhas do log e número de consultas);',
        '`k` linhas do log, como vieram (em ordem de hora);',
        '`q` consultas, uma por linha (`URL c`, `CONTA c` ou `TOP k`).',
      ],
      output: ['as respostas das consultas, na ordem, separadas por espaço (ex.: `410 7 k9x01 404`).'],
      encodeCase: (_p, args) => {
        const [linhas, qs] = args as [string[], string[]];
        return [`${linhas.length} ${qs.length}`, ...linhas, ...qs];
      },
      encodeResult: (_p, result) => (result as string[]).join(' '),
      main: MAIN_CONSULTAS,
    },
    tags: [
      { id: 'basico', hint: 'Nada expirou ainda: tudo como na etapa 2.' },
      { id: 'expirado-url', hint: 'Link que já expirou “agora”: URL responde 410, CONTA continua respondendo.' },
      { id: 'clique-expirado', hint: 'Cliques depois da validade não contam.' },
      { id: 'limite-exato', hint: 'Exatamente {expiraMin} × 60 s depois da criação: já expirou.' },
      { id: 'recriado', hint: 'Link recriado depois de expirar: vale a regra de recriação da sua semente.' },
      { id: 'top-validos', hint: 'O mais clicado expirou: ele sai do TOP.' },
      { id: 'inexistente', hint: 'Código que nunca existiu: 404, não 410.' },
      { id: 'ultima-invalida', hint: 'Linhas inválidas com hora mais tarde no fim do log: o “agora” vem da última linha válida.' },
      { id: 'vazio', hint: 'Log sem nenhum link válido.' },
    ],
    tests: (p, rng) => {
      const E = num(p, 'expiraMin') * 60;
      const cases: MissionTestCase[] = [];
      const add = (tag: string, linhas: string[], qs: string[]) => cases.push({ tag, args: [linhas, qs] });
      const passo = Math.max(2, Math.floor(E / 60));
      {
        const g = logLinks(rng, p, { links: rng.int(3, 5), cliques: rng.int(8, 15), passoMax: passo });
        add('basico', g.linhas, consultas(rng, p, g.criados, rng.int(6, 10), { inexistentes: 0 }));
      }
      {
        // Links antigos, depois um intervalo maior que a validade e um link novo.
        const g = logLinks(rng, p, { links: rng.int(2, 4), cliques: rng.int(5, 10), passoMax: passo });
        let t = g.t + E + rng.int(10, 300);
        const novo = novoCodigo(rng, p, new Set(g.criados));
        g.linhas.push(criar(rng, t, novo, novaUrl(rng)), clique(rng, (t += 5), novo, 200, 30));
        add('expirado-url', g.linhas, [...g.criados.flatMap((c) => [`URL ${c}`, `CONTA ${c}`]), `URL ${novo}`, 'TOP 3']);
      }
      {
        const cod = novoCodigo(rng, p);
        const t0 = rng.int(8 * 3600, 12 * 3600);
        const linhas = [criar(rng, t0, cod, novaUrl(rng))];
        const antes = rng.int(2, 4);
        for (let i = 0; i < antes; i++) linhas.push(clique(rng, t0 + Math.floor(((i + 1) * E) / (antes + 2)), cod, 200, 40));
        for (let i = 0; i < rng.int(2, 4); i++) linhas.push(clique(rng, t0 + E + 30 * (i + 1), cod, 200, 40));
        add('clique-expirado', linhas, [`CONTA ${cod}`, `URL ${cod}`]);
      }
      {
        const cod = novoCodigo(rng, p);
        const t0 = rng.int(8 * 3600, 12 * 3600);
        const linhas = [criar(rng, t0, cod, novaUrl(rng)), clique(rng, t0 + E - 1, cod, 200, 25), clique(rng, t0 + E, cod, 200, 25)];
        add('limite-exato', linhas, [`CONTA ${cod}`, `URL ${cod}`, 'TOP 1']);
      }
      {
        const usados = new Set<string>();
        const cod = novoCodigo(rng, p, usados);
        const outro = novoCodigo(rng, p, usados);
        const t0 = rng.int(8 * 3600, 12 * 3600);
        const t1 = t0 + E + rng.int(20, 200);
        const linhas = [
          criar(rng, t0, cod, novaUrl(rng)),
          clique(rng, t0 + 10, cod, 200, 20),
          criar(rng, t0 + 20, outro, novaUrl(rng)),
          criar(rng, t1, cod, 'https://exemplo.com/nova-campanha'),
          clique(rng, t1 + 10, cod, 200, 20),
          clique(rng, t1 + 11, cod, 301, 20),
        ];
        add('recriado', linhas, [`URL ${cod}`, `CONTA ${cod}`, 'TOP 2', `URL ${outro}`]);
      }
      {
        // O campeão de cliques é antigo (expira); os novos têm menos cliques.
        const usados = new Set<string>();
        const velho = novoCodigo(rng, p, usados);
        const t0 = rng.int(8 * 3600, 11 * 3600);
        const linhas = [criar(rng, t0, velho, novaUrl(rng))];
        for (let i = 0; i < 8; i++) linhas.push(clique(rng, t0 + 5 + i, velho, 200, 30));
        let t = t0 + E + rng.int(5, 100);
        const novos = [novoCodigo(rng, p, usados), novoCodigo(rng, p, usados)];
        for (const c of novos) linhas.push(criar(rng, (t += 3), c, novaUrl(rng)));
        for (let i = 0; i < 3; i++) linhas.push(clique(rng, (t += 2), novos[i % 2], 200, 30));
        add('top-validos', linhas, ['TOP 1', 'TOP 3', `CONTA ${velho}`]);
      }
      {
        const g = logLinks(rng, p, { links: rng.int(2, 4), cliques: rng.int(4, 8), passoMax: passo });
        add('inexistente', g.linhas, consultas(rng, p, g.criados, rng.int(5, 9), { inexistentes: 0.6 }));
      }
      {
        const g = logLinks(rng, p, { links: rng.int(3, 5), cliques: rng.int(6, 12), passoMax: passo });
        const recente = novoCodigo(rng, p, new Set(g.criados));
        const t = g.t + 5;
        g.linhas.push(criar(rng, t, recente, novaUrl(rng)));
        const tarde = t + E + rng.int(60, 600);
        g.linhas.push(invalida(rng, p, tarde, 'url'), invalida(rng, p, tarde + 1, 'codigo'), invalida(rng, p, tarde + 2, 'status'), ignorada(rng, p));
        add('ultima-invalida', g.linhas, [`URL ${recente}`, `TOP 2`, `CONTA ${recente}`]);
      }
      {
        const t = rng.int(9 * 3600, 15 * 3600);
        add('vazio', [invalida(rng, p, t, 'url'), ignorada(rng, p), clique(rng, t + 4, novoCodigo(rng, p), 200, 30)], ['TOP 2', `URL ${novoCodigo(rng, p)}`]);
      }
      for (let i = 0; i < 4; i++) {
        const g = logLinks(rng, p, { links: rng.int(4, 10), cliques: rng.int(15, 50), duplicados: rng.int(0, 3), antes: rng.int(0, 2), invalidas: rng.int(0, 4), ignoradas: rng.int(0, 3), passoMax: Math.floor(E / 8) });
        add(rng.pick(['basico', 'expirado-url', 'clique-expirado', 'recriado']), g.linhas, consultas(rng, p, g.criados, rng.int(8, 16), { kMax: 5 }));
      }
      return cases;
    },
    validArgs: (p, args) => consultasValidas(p, args),
    solve: (p, args) => responder(p, args[0] as string[], args[1] as string[], num(p, 'expiraMin') * 60),
    reference: {
      javascript: String.raw`function responderConsultas(linhas, consultas) {
  const COMENTARIO = '{comentario}';
  const COD_MIN = {codMin};
  const COD_MAX = {codMax};
  const SO_SUCESSO = {soSucesso} === 1;
  const MANTER_PRIMEIRO = {manterPrimeiro} === 1;
  const VALIDADE = {expiraMin} * 60; // segundos
  const codOk = (c) => c.length >= COD_MIN && c.length <= COD_MAX && /^[a-z0-9]+$/.test(c);
  const ler = (bruta) => {
    const linha = bruta.trim();
    if (linha === '' || linha.startsWith(COMENTARIO)) return null;
    const f = linha.split(/ +/);
    if (f.length < 4 || !/^\d\d:\d\d:\d\d$/.test(f[0]) || !codOk(f[2])) return null;
    const hh = Number(f[0].slice(0, 2));
    const mm = Number(f[0].slice(3, 5));
    const ss = Number(f[0].slice(6));
    if (hh > 23 || mm > 59 || ss > 59) return null;
    const t = hh * 3600 + mm * 60 + ss;
    if (f[1] === 'CRIAR' && f.length === 4 && /^https?:\/\/./.test(f[3])) return { tipo: 'CRIAR', t, cod: f[2], url: f[3] };
    const status = Number(f[3]);
    if (f[1] === 'CLIQUE' && f.length === 5 && /^\d{3}$/.test(f[3]) && status >= 100 && status <= 599 && /^\d{1,6}$/.test(f[4])) {
      return { tipo: 'CLIQUE', t, cod: f[2], status };
    }
    return null;
  };
  const links = new Map(); // código -> { url, criado, cliques }
  let agora = 0;
  for (const bruta of linhas) {
    const ev = ler(bruta);
    if (!ev) continue;
    agora = ev.t;
    const link = links.get(ev.cod);
    if (ev.tipo === 'CRIAR') {
      if (!link) links.set(ev.cod, { url: ev.url, criado: ev.t, cliques: 0 });
      else if (!MANTER_PRIMEIRO) Object.assign(link, { url: ev.url, criado: ev.t });
    } else if (link && ev.t - link.criado < VALIDADE && (!SO_SUCESSO || (ev.status >= 200 && ev.status <= 399))) {
      link.cliques++;
    }
  }
  const valido = (link) => agora - link.criado < VALIDADE;
  let ranking = null;
  return consultas.map((consulta) => {
    const [tipo, arg] = consulta.split(' ');
    if (tipo === 'TOP') {
      if (!ranking) {
        ranking = [...links].filter(([, link]) => valido(link))
          .sort((a, b) => b[1].cliques - a[1].cliques || (a[0] < b[0] ? -1 : 1)).map(([cod]) => cod);
      }
      return ranking.slice(0, Number(arg)).join(',') || '-';
    }
    const link = links.get(arg);
    if (!link) return '404';
    if (tipo === 'CONTA') return String(link.cliques);
    return valido(link) ? link.url : '410';
  });
}`,
      python: String.raw`import re


def responder_consultas(linhas, consultas):
    so_sucesso = {soSucesso} == 1
    manter_primeiro = {manterPrimeiro} == 1
    validade = {expiraMin} * 60  # segundos
    links = dict()  # código -> [url, criado, cliques]
    agora = 0
    for bruta in linhas:
        ev = ler_evento(bruta)
        if ev is None:
            continue
        tipo, t, cod, valor = ev
        agora = t
        link = links.get(cod)
        if tipo == "CRIAR":
            if link is None:
                links[cod] = [valor, t, 0]
            elif not manter_primeiro:
                link[0], link[1] = valor, t
        elif link is not None and t - link[1] < validade and (not so_sucesso or 200 <= valor <= 399):
            link[2] += 1
    ranking = None
    respostas = []
    for consulta in consultas:
        tipo, arg = consulta.split()
        if tipo == "TOP":
            if ranking is None:
                vivos = [c for c, link in links.items() if agora - link[1] < validade]
                ranking = sorted(vivos, key=lambda c: (-links[c][2], c))
            respostas.append(",".join(ranking[:int(arg)]) or "-")
        elif arg not in links:
            respostas.append("404")
        elif tipo == "CONTA":
            respostas.append(str(links[arg][2]))
        else:
            respostas.append(links[arg][0] if agora - links[arg][1] < validade else "410")
    return respostas


def ler_evento(bruta):
    """Devolve (tipo, segundos, código, url ou status) de uma linha VÁLIDA, ou None."""
    linha = bruta.strip()
    if not linha or linha.startswith("{comentario}"):
        return None
    f = linha.split()
    if len(f) < 4 or not re.fullmatch(r"[0-9]{2}:[0-9]{2}:[0-9]{2}", f[0]):
        return None
    hh, mm, ss = int(f[0][0:2]), int(f[0][3:5]), int(f[0][6:8])
    if hh > 23 or mm > 59 or ss > 59:
        return None
    if not ({codMin} <= len(f[2]) <= {codMax} and re.fullmatch(r"[a-z0-9]+", f[2])):
        return None
    t = hh * 3600 + mm * 60 + ss
    if f[1] == "CRIAR" and len(f) == 4 and re.fullmatch(r"https?://.+", f[3]):
        return ("CRIAR", t, f[2], f[3])
    if (f[1] == "CLIQUE" and len(f) == 5 and re.fullmatch(r"[0-9]{3}", f[3]) and 100 <= int(f[3]) <= 599
            and re.fullmatch(r"[0-9]{1,6}", f[4])):
        return ("CLIQUE", t, f[2], int(f[3]))
    return None`,
      java: String.raw`static List<String> responderConsultas(List<String> linhas, List<String> consultas) {
    final boolean soSucesso = {soSucesso} == 1;
    final boolean manterPrimeiro = {manterPrimeiro} == 1;
    final int validade = {expiraMin} * 60; // segundos
    Map<String, String> url = new HashMap<>();
    Map<String, Integer> criado = new HashMap<>();
    Map<String, Integer> cliques = new HashMap<>();
    int agora = 0;
    for (String bruta : linhas) {
        String[] f = lerEvento(bruta);
        if (f == null) continue;
        int t = segundos(f[0]);
        agora = t;
        String cod = f[2];
        if (f[1].equals("CRIAR")) {
            if (!url.containsKey(cod)) {
                url.put(cod, f[3]);
                criado.put(cod, t);
                cliques.put(cod, 0);
            } else if (!manterPrimeiro) {
                url.put(cod, f[3]);
                criado.put(cod, t);
            }
        } else {
            int status = Integer.parseInt(f[3]);
            if (url.containsKey(cod) && t - criado.get(cod) < validade && (!soSucesso || (status >= 200 && status <= 399))) {
                cliques.merge(cod, 1, Integer::sum);
            }
        }
    }
    final int fim = agora;
    List<String> ranking = null;
    List<String> respostas = new ArrayList<>();
    for (String consulta : consultas) {
        String[] c = consulta.split(" ");
        if (c[0].equals("TOP")) {
            if (ranking == null) {
                ranking = new ArrayList<>();
                for (String cod : url.keySet()) if (fim - criado.get(cod) < validade) ranking.add(cod);
                ranking.sort((a, b) -> {
                    int d = Integer.compare(cliques.get(b), cliques.get(a));
                    return d != 0 ? d : a.compareTo(b);
                });
            }
            List<String> topo = ranking.subList(0, Math.min(Integer.parseInt(c[1]), ranking.size()));
            respostas.add(topo.isEmpty() ? "-" : String.join(",", topo));
        } else if (!url.containsKey(c[1])) {
            respostas.add("404");
        } else if (c[0].equals("CONTA")) {
            respostas.add(String.valueOf(cliques.get(c[1])));
        } else {
            respostas.add(fim - criado.get(c[1]) < validade ? url.get(c[1]) : "410");
        }
    }
    return respostas;
}

static int segundos(String h) {
    return Integer.parseInt(h.substring(0, 2)) * 3600 + Integer.parseInt(h.substring(3, 5)) * 60 + Integer.parseInt(h.substring(6, 8));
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
    const int Validade = {expiraMin} * 60; // segundos
    var url = new Dictionary<string, string>();
    var criado = new Dictionary<string, int>();
    var cliques = new Dictionary<string, int>();
    int agora = 0;
    foreach (var bruta in linhas)
    {
        var f = LerEvento(bruta);
        if (f is null) continue;
        int t = int.Parse(f[0][..2]) * 3600 + int.Parse(f[0][3..5]) * 60 + int.Parse(f[0][6..]);
        agora = t;
        string cod = f[2];
        if (f[1] == "CRIAR")
        {
            if (!url.ContainsKey(cod))
            {
                url[cod] = f[3];
                criado[cod] = t;
                cliques[cod] = 0;
            }
            else if (!manterPrimeiro)
            {
                url[cod] = f[3];
                criado[cod] = t;
            }
        }
        else
        {
            int status = int.Parse(f[3]);
            if (url.ContainsKey(cod) && t - criado[cod] < Validade && (!soSucesso || status is >= 200 and <= 399))
                cliques[cod]++;
        }
    }
    List<string>? ranking = null;
    var respostas = new List<string>();
    foreach (var consulta in consultas)
    {
        var c = consulta.Split(' ');
        if (c[0] == "TOP")
        {
            ranking ??= url.Keys.Where(cod => agora - criado[cod] < Validade)
                .OrderByDescending(cod => cliques[cod]).ThenBy(cod => cod, StringComparer.Ordinal).ToList();
            var topo = ranking.Take(int.Parse(c[1])).ToList();
            respostas.Add(topo.Count == 0 ? "-" : string.Join(",", topo));
        }
        else if (!url.ContainsKey(c[1]))
            respostas.Add("404");
        else if (c[0] == "CONTA")
            respostas.Add(cliques[c[1]].ToString());
        else
            respostas.Add(agora - criado[c[1]] < Validade ? url[c[1]] : "410");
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
    timeoutMs: 2000,
  },

  text: {
    title: 'Mensagem ao time',
    intro: 'Escreva a mensagem que você mandaria no canal do time (com o PM e o marketing lendo). Curta, direta, com o que muda e o que fica para depois.',
    placeholder: 'Pessoal, sobre a regra de expiração dos links: …',
    minChars: 300,
    checks: [
      { label: 'Cita a validade da sua semente ({expiraMin} minutos)', anyOf: ['{expiraMin} minutos', '{expiraMin} min'] },
      { label: 'Diz o que quem clica num link expirado recebe (410)', anyOf: ['410'] },
      { label: 'Diz o que fica para depois', anyOf: ['depois', 'próxima versão', 'fora do escopo', 'adiar', 'adiado', 'não entra'] },
      { label: 'Aponta um risco ou como vai testar', anyOf: ['risco', 'teste', 'testar'] },
      { label: 'Fecha com próximo passo ou prazo', anyOf: ['amanhã', 'hoje', 'prazo', 'próximo passo', 'até as'] },
    ],
    rubric: [
      { criterion: 'Explica a mudança numa frase que alguém não técnico entende' },
      { criterion: 'Diz o impacto no que já existe (links antigos, ranking, contagem de cliques)' },
      { criterion: 'Separa o que entra agora do que fica para depois, com o motivo' },
      { criterion: 'Aponta um risco e como vai conferir (teste ou métrica)' },
      { criterion: 'Termina com próximo passo, dono e prazo' },
    ],
    passCriteria: 3,
    modelAnswer: [
      'Pessoal, sobre a regra nova: a partir de amanhã, todo link do Curtinho vale por {expiraMin} minutos depois de criado. Passou disso, quem clicar recebe 410 (o link existiu e expirou) em vez de ir para a promoção encerrada.',
      'Impacto: links antigos expiram pela hora de criação; o ranking passa a mostrar só links válidos e a contagem guarda apenas os cliques feitos dentro da validade. Recriar um código segue a regra que já usamos ({duplicadoTexto}).',
      'Entra hoje: a validade no índice e o 410. Fica para depois (próxima versão): validade configurável por campanha e uma página amigável de “link expirado” — não dá para fazer com qualidade até amanhã.',
      'Risco: campanhas ainda ativas expirarem antes da hora. Vou testar com o log de ontem e acompanhar a taxa de 410 na primeira hora. Próximo passo: eu subo a mudança até as 18h e o marketing confirma a lista de campanhas ativas.',
    ],
  },
};
