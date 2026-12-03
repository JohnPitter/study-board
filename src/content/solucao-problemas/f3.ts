import type { FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados                                              */
/* ------------------------------------------------------------------ */

const apiBanco = (consultas: string, tone: 'bad' | 'ok', packets?: FlowVisual['packets']): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'tela', label: 'Painel', kind: 'client', x: 12, y: 50 },
    { id: 'api', label: 'API', kind: 'server', x: 50, y: 50 },
    { id: 'db', label: 'Banco', kind: 'db', x: 88, y: 50 },
  ],
  edges: [
    { from: 'tela', to: 'api', label: 'GET /pedidos' },
    { from: 'api', to: 'db', label: 'SQL' },
  ],
  activeNodes: ['api', 'db'],
  activeEdges: ['api>db'],
  packets,
  badges: [{ node: 'db', text: consultas, tone }],
});

const cacheFlow = (hit: boolean): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'app', label: 'API', kind: 'server', x: 14, y: 50 },
    { id: 'cache', label: 'Cache', kind: 'cache', x: 50, y: 24 },
    { id: 'db', label: 'Banco', kind: 'db', x: 86, y: 76 },
  ],
  edges: [
    { from: 'app', to: 'cache', label: '1. busca' },
    { from: 'app', to: 'db', label: '2. se faltou' },
    { from: 'db', to: 'cache', label: '3. guarda', dashed: true },
  ],
  activeNodes: hit ? ['app', 'cache'] : ['app', 'cache', 'db'],
  activeEdges: hit ? ['app>cache'] : ['app>cache', 'app>db', 'db>cache'],
  badges: hit
    ? [{ node: 'cache', text: 'hit: 2 ms', tone: 'ok' }]
    : [
        { node: 'cache', text: 'miss', tone: 'warn' },
        { node: 'db', text: '200 ms', tone: 'bad' },
      ],
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'solucao-problemas-f3',
  title: 'Performance e paginação',
  summary: 'Medir antes de otimizar, achar gargalos e paginar dados grandes sem derrubar o banco.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sp-medir-antes',
      title: 'Meça antes de otimizar',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Profiling e trace para achar o gargalo de verdade antes de mexer no código.',
      objectives: [
        'Explicar por que otimizar sem medir costuma falhar',
        'Ler um detalhamento de tempo para achar o gargalo',
        'Estimar o ganho máximo de acelerar cada parte',
        'Medir antes e depois, mudando uma coisa por vez',
      ],
      steps: [
        {
          title: 'A listagem leva 8 segundos',
          kind: 'problema',
          body: [
            'A tela de pedidos do painel interno demora 8 segundos para abrir. O time de atendimento reclama toda manhã. Alguém no time diz com certeza: "é aquele laço que monta a lista, vamos reescrever em outra estrutura de dados".',
            'Antes de gastar uma semana nisso, vale uma pergunta simples: **onde estão os 8 segundos?**',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'p95 /pedidos', value: 8000, unit: 'ms', tone: 'bad' },
              { label: 'p50 /pedidos', value: 5200, unit: 'ms', tone: 'bad' },
              { label: 'meta', value: 1000, unit: 'ms' },
            ],
          },
        },
        {
          title: 'Intuição versus medição',
          kind: 'conceito',
          body: [
            'A intuição de quem conhece o código quase sempre aponta para o trecho **mais visível**, não para o mais **lento**. Já a medição responde com números: quanto tempo cada etapa consumiu.',
            'Otimizar sem medir tem dois riscos: gastar esforço onde não há ganho e deixar o gargalo real intacto. Pior: o código fica mais complicado sem o usuário perceber diferença.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Chute',
              tone: 'orange',
              points: ['"Deve ser o laço"', 'Reescreve por dias', 'Ganho desconhecido', 'Risco de novos bugs'],
            },
            right: {
              title: 'Medição',
              tone: 'green',
              points: ['Profiler ou trace da requisição', 'Mostra onde o tempo está', 'Ganho máximo estimável', 'Foco no que importa'],
            },
          },
        },
        {
          title: 'O detalhamento de uma requisição',
          kind: 'exemplo',
          body: [
            'Uma requisição real, medida com um trace: 250 ms montando o filtro e o laço, **7400 ms na consulta ao banco** e 350 ms serializando a resposta em JSON. Somam os 8000 ms.',
            'O laço que o time queria reescrever é só 250 ms: 3% do total. A consulta ocupa 92,5%.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Gargalo é a parte que domina o tempo total. Só vale otimizar o que é grande na medição, nunca o que parece feio.',
          },
          visual: {
            type: 'timeline',
            unit: 'ms',
            total: 8000,
            lanes: [
              { label: 'Aplicação', segments: [{ start: 0, end: 250, label: 'laço 250', tone: 'green' }] },
              { label: 'Banco', segments: [{ start: 250, end: 7650, label: 'consulta 7400', tone: 'coral' }] },
              { label: 'Resposta', segments: [{ start: 7650, end: 8000, label: 'JSON 350', tone: 'violet' }] },
            ],
          },
        },
        {
          title: 'Quanto cada melhoria vale',
          kind: 'exemplo',
          body: [
            'Faça a conta do teto: se você **dobrar a velocidade** de uma parte, ela passa a gastar metade e você economiza a outra metade. Dobrar o laço economiza 125 ms (1,6% do total). Dobrar a serialização, 175 ms (2,2%). Dobrar a consulta, **3700 ms (46%)**.',
            'Mesmo uma otimização brilhante no laço jamais tirará mais de 250 ms. Esse teto é o que decide onde investir.',
          ],
          visual: {
            type: 'table',
            columns: ['Parte', 'Tempo', 'Economia se ficar 2× mais rápida', '% do total'],
            rows: [
              ['Laço na aplicação', '250 ms', '125 ms', '1,6%'],
              ['Serialização JSON', '350 ms', '175 ms', '2,2%'],
              ['Consulta ao banco', '7400 ms', '3700 ms', '46%'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'O ciclo: baseline, uma mudança, medir',
          kind: 'conceito',
          body: [
            'Ao otimizar: (1) meça o **baseline** (o ponto de partida), (2) mude **uma coisa só**, (3) meça de novo nas mesmas condições, (4) mantenha só o que melhorou de verdade.',
            'Mudar várias coisas de uma vez impede de saber o que ajudou. E sem baseline, "parece mais rápido" é só sensação.',
          ],
          visual: {
            type: 'table',
            columns: ['Medição', 'p95 /pedidos', 'O que mudou'],
            rows: [
              ['Baseline', '8000 ms', 'nada'],
              ['Após reescrever o laço', '7880 ms', 'otimização no código'],
              ['Após criar o índice', '690 ms', 'banco'],
            ],
            highlightRows: [2],
            caption: 'Dados do caso. A segunda linha mostra um ganho que ninguém sentiria.',
          },
        },
        {
          title: 'Cuidado: meça do jeito certo',
          kind: 'conceito',
          body: [
            'Uma medição ruim leva à decisão errada. Teste com **volume de dados parecido com produção**: uma tabela de 500 linhas no seu computador esconde problemas que milhões de linhas revelam.',
            'Repita a medição várias vezes e olhe **percentis**, não uma execução só. A primeira execução costuma ser mais lenta (cache frio), e uma execução isolada pode ser sorte ou azar.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Medição enganosa',
              tone: 'coral',
              points: ['500 linhas na máquina local', 'Uma execução só', 'Outros programas abertos', 'Compara antes e depois em horários diferentes'],
            },
            right: {
              title: 'Medição confiável',
              tone: 'green',
              points: ['Dados do tamanho de produção', 'Dezenas de execuções', 'Mesmas condições antes e depois', 'Olhar p50 e p95'],
            },
          },
        },
        {
          title: 'Sua vez: o teto do ganho',
          kind: 'pratica',
          body: [
            'Aplique a conta do teto a um caso novo. Uma etapa que consome 5% do tempo total é otimizada para ficar duas vezes mais rápida.',
            'Quanto isso reduz o tempo da requisição inteira?',
          ],
          check: {
            type: 'numeric',
            prompt: 'Uma etapa ocupa 5% do tempo total. Ao dobrar sua velocidade, o tempo total cai quantos por cento?',
            answer: 2.5,
            unit: '%',
            explanation:
              'A etapa passa de 5% para 2,5% do tempo original, economizando 2,5 pontos percentuais. O ganho nunca passa de 5%, mesmo que a etapa vire instantânea.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Meça, ache o gargalo, mude uma coisa, meça de novo.** Calcule o teto de ganho antes de investir: dobrar uma parte pequena quase não muda nada.',
            'Nas próximas lições você ataca os gargalos mais comuns em aplicações com banco: consultas lentas, páginas profundas e cache.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'm1', label: 'Medir', kind: 'box', icon: 'gauge', x: 10, y: 28 },
              { id: 'm2', label: 'Achar gargalo', kind: 'box', icon: 'search', x: 32, y: 72 },
              { id: 'm3', label: 'Mudar 1 coisa', kind: 'box', icon: 'wrench', x: 56, y: 28 },
              { id: 'm4', label: 'Medir de novo', kind: 'box', icon: 'chart-line', x: 80, y: 72 },
            ],
            edges: [
              { from: 'm1', to: 'm2' },
              { from: 'm2', to: 'm3' },
              { from: 'm3', to: 'm4' },
              { from: 'm4', to: 'm2', label: 'ainda lento?', dashed: true },
            ],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sp-consultas-lentas',
      title: 'Consultas lentas: N+1 e índices',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Descobrir por que uma tela dispara 101 consultas e como um índice troca varredura por busca direta.',
      objectives: [
        'Reconhecer o padrão N+1 e contar as consultas',
        'Corrigir com consulta em lote ou JOIN',
        'Ler um plano de consulta (Seq Scan versus Index Scan)',
        'Saber o custo de cada índice',
      ],
      steps: [
        {
          title: '101 consultas para uma tela',
          kind: 'problema',
          body: [
            'O gargalo da lição anterior estava no banco, mas o log mostra um detalhe curioso: cada chamada de `GET /pedidos` dispara **mais de cem consultas pequenas**. Individualmente cada uma parece inofensiva; juntas somam segundos.',
            'Esse é o padrão mais comum de lentidão em aplicações com ORM. Ele tem nome: **N+1**.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '10:15:02.001', level: 'INFO', msg: 'SELECT * FROM pedidos LIMIT 100', fields: { ms: '12' } },
              { ts: '10:15:02.086', level: 'INFO', msg: 'SELECT * FROM clientes WHERE id = 311', fields: { ms: '73' } },
              { ts: '10:15:02.160', level: 'INFO', msg: 'SELECT * FROM clientes WHERE id = 87', fields: { ms: '74' } },
              { ts: '10:15:02.233', level: 'INFO', msg: 'SELECT * FROM clientes WHERE id = 311', fields: { ms: '73' } },
              { ts: '10:15:09.340', level: 'WARN', msg: 'requisição lenta', fields: { queries: '101', ms: '7400' }, highlight: true },
            ],
          },
        },
        {
          title: 'O que é o N+1',
          kind: 'conceito',
          body: [
            'Você faz **1 consulta** para listar N pedidos e depois, dentro de um laço, **N consultas** para buscar os dados relacionados de cada um (o cliente, por exemplo). Total: 1 + N.',
            'O custo não está só no tempo de cada consulta, mas nos N idas e voltas pela rede e na carga de conexões e planejamento. Com 100 pedidos, são 101 viagens ao banco.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `async function listarPedidos(db) {
  const pedidos = await db.query(
    'SELECT * FROM pedidos LIMIT 100'
  );

  for (const p of pedidos) {
    p.cliente = await db.query(
      'SELECT * FROM clientes WHERE id = ?',
      [p.cliente_id]
    );
  }
  return pedidos;
}`,
              python: `def listar_pedidos(db):
    pedidos = db.query("SELECT * FROM pedidos LIMIT 100")

    for p in pedidos:
        p["cliente"] = db.query(
            "SELECT * FROM clientes WHERE id = ?",
            [p["cliente_id"]],
        )
    return pedidos`,
              java: `interface Db { List<Map<String, Object>> query(String sql, Object... params); }

List<Map<String, Object>> listarPedidos(Db db) {
    List<Map<String, Object>> pedidos = db.query("SELECT * FROM pedidos LIMIT 100");

    for (Map<String, Object> p : pedidos) {
        p.put("cliente", db.query(
            "SELECT * FROM clientes WHERE id = ?",
            p.get("cliente_id")));
    }
    return pedidos;
}`,
              csharp: `interface IDb { Task<List<Dictionary<string, object>>> QueryAsync(string sql, params object[] args); }

async Task<List<Dictionary<string, object>>> ListarPedidosAsync(IDb db)
{
    var pedidos = await db.QueryAsync("SELECT * FROM pedidos LIMIT 100");

    foreach (var p in pedidos)
    {
        p["cliente"] = await db.QueryAsync(
            "SELECT * FROM clientes WHERE id = ?",
            p["cliente_id"]);
    }
    return pedidos;
}`,
            },
            highlight: { javascript: [6, 7, 8, 9, 10, 11], python: [4, 5, 6, 7, 8], java: [6, 7, 8, 9, 10, 11], csharp: [7, 8, 9, 10, 11, 12, 13] },
            vars: [
              { name: 'pedidos.length', value: '100' },
              { name: 'consultas', value: '1 + 100 = 101', changed: true },
            ],
            note: 'A chamada ao banco {{js=com `await` | py=feita | java=feita | cs=com `await`}} dentro do laço executa uma consulta de cada vez.',
          },
        },
        {
          title: 'Visualizando as viagens',
          kind: 'exemplo',
          body: [
            'Cada seta de ida e volta entre API e banco tem custo fixo de rede e de processamento, mesmo quando a consulta retorna uma linha. Como no log, cada ida e volta custa cerca de 73 ms (rede até o banco mais o planejamento da consulta), e 101 viagens somam cerca de 7,4 segundos, quase tudo espera.',
            'E a coisa piora se cada pedido ainda buscar seus itens: o total passa a ser 1 + N + N.',
          ],
          visual: apiBanco('101 consultas', 'bad', [
            { edge: 'api>db', label: 'cliente 1', color: 'coral' },
            { edge: 'api>db', label: 'cliente 2', color: 'coral' },
          ]),
        },
        {
          title: 'A correção: buscar em lote',
          kind: 'exemplo',
          body: [
            'Em vez de perguntar um cliente por vez, pergunte todos de uma vez: um `JOIN` na consulta principal ou uma segunda consulta com `IN (...)` e montar o resultado na memória. O número de consultas deixa de depender de N: **2 consultas**, sempre.',
            'A maioria dos ORMs oferece isso com nomes como `include`, `eager loading` ou `select_related`. O mais importante é **perceber** que o problema existe, e olhar a contagem de consultas por requisição.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Sinal de alerta: uma consulta dentro de um laço. Se a chamada ao banco ({{js=`await db.query` | py=`db.query` | java=`db.query` | cs=`await db.QueryAsync`}}) está dentro de um laço, confira se dá para tirar de lá.',
          },
          visual: {
            type: 'code',
            lang: 'sql',
            code: `-- 1 consulta com JOIN
SELECT p.id, p.total, c.nome
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
ORDER BY p.id
LIMIT 100;

-- ou 2 consultas em lote
SELECT * FROM clientes
WHERE id IN (311, 87, 12, ...);`,
            highlight: [2, 3, 4, 5],
            note: 'Antes: 101 viagens. Depois: 1 ou 2.',
          },
        },
        {
          title: 'Quando a consulta em si é lenta',
          kind: 'conceito',
          body: [
            'Mesmo uma única consulta pode ser lenta, quando o banco precisa **ler a tabela inteira** para achar poucas linhas. Isso é uma varredura sequencial (*Seq Scan*). O comando `EXPLAIN ANALYZE` mostra qual caminho o banco escolheu e quanto custou.',
            'Aqui: buscar os pedidos de um cliente numa tabela com 2 milhões de linhas, sem índice. O banco lê todas e descarta 1.999.963.',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: `EXPLAIN ANALYZE
SELECT * FROM pedidos
WHERE cliente_id = 42;`,
            highlight: [3],
            output: [
              'Seq Scan on pedidos',
              '  Filter: (cliente_id = 42)',
              '  Rows Removed by Filter: 1999963',
              'Execution Time: 1812.4 ms',
            ],
          },
        },
        {
          title: 'O índice',
          kind: 'exemplo',
          body: [
            'Um **índice** é uma estrutura ordenada (como o índice remissivo de um livro) que leva direto às linhas procuradas. Depois de `CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id)`, o banco passa a usar a busca por índice.',
            'O mesmo pedido que lia 2 milhões de linhas lê só as 37 do cliente.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Crie índices para as colunas usadas em `WHERE`, `JOIN` e `ORDER BY` das consultas que realmente rodam muito. Confirme no `EXPLAIN` que o índice foi usado.',
          },
          visual: {
            type: 'table',
            columns: ['Plano', 'Linhas lidas', 'Tempo'],
            rows: [
              ['Seq Scan em pedidos (sem índice)', '2.000.000', '1812 ms'],
              ['Index Scan em idx_pedidos_cliente', '37', '0,9 ms'],
            ],
            highlightRows: [1],
            caption: 'Mesma consulta, dois caminhos.',
          },
        },
        {
          title: 'Índice tem preço',
          kind: 'conceito',
          body: [
            'Todo índice ocupa espaço em disco e precisa ser **atualizado a cada INSERT, UPDATE e DELETE**. Uma tabela com 15 índices fica lenta para gravar. Índice em coluna que quase nunca é filtrada é custo sem retorno.',
            'Regra prática: índice para o que as consultas frequentes filtram ou ordenam; revise de tempos em tempos os que nunca são usados.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Ganha', tone: 'green', points: ['Leituras com WHERE', 'JOINs em chaves', 'ORDER BY sem ordenar tudo'] },
            right: { title: 'Paga', tone: 'coral', points: ['Gravações mais lentas', 'Espaço em disco', 'Mais coisas para manter'] },
          },
        },
        {
          title: 'Sua vez: contando consultas',
          kind: 'pratica',
          body: [
            'Conte o impacto de cada nova relação carregada num laço. Uma listagem de 25 pedidos busca o **cliente** e a **transportadora** de cada pedido, cada um com sua própria consulta, dentro do laço.',
            'Quantas consultas ela dispara no total?',
          ],
          visual: apiBanco('1 + 25 × 2', 'bad'),
          check: {
            type: 'numeric',
            prompt: 'Qual o total de consultas: 1 da lista mais, por pedido, 1 de cliente e 1 de transportadora (25 pedidos)?',
            answer: 51,
            explanation: '1 + 25 × 2 = 51. Cada relação carregada dentro do laço soma N consultas; com `JOIN` ou `IN` seriam 2 ou 3 no total.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Tela lenta com muitas consultas pequenas = **N+1**: busque em lote. Consulta única lenta com varredura de tabela = **falta de índice**: confirme com `EXPLAIN` e crie o índice certo.',
            'Mas lembre: prove com medição antes e depois.',
          ],
          visual: apiBanco('2 consultas', 'ok'),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sp-paginacao',
      title: 'Paginação: offset versus cursor',
      minutes: 12,
      level: 'Avançado',
      summary: 'Por que "página 500" é lenta com OFFSET e como a paginação por cursor mantém o custo constante.',
      objectives: [
        'Calcular quantas linhas um OFFSET precisa ler',
        'Explicar por que o custo cresce com a página',
        'Escrever uma paginação por cursor (keyset)',
        'Conhecer as limitações e armadilhas de cada abordagem',
      ],
      steps: [
        {
          title: 'A página 500 leva 8 segundos',
          kind: 'problema',
          body: [
            'A listagem de pedidos já foi corrigida do N+1, e a página 1 abre em 16 ms. Mas o time financeiro, que navega até as páginas antigas, reclama: a **página 500** leva 8 segundos, e a 1000, quase 16.',
            'A consulta é a mesma, o índice existe, e só mudou o número da página. O que acontece?',
          ],
          visual: {
            type: 'table',
            columns: ['Página', 'Tempo'],
            rows: [
              ['1', '16 ms'],
              ['100', '1.600 ms'],
              ['300', '4.800 ms'],
              ['500', '8.000 ms'],
            ],
            highlightRows: [3],
            caption: '20 itens por página; tempo cresce com o número da página.',
          },
        },
        {
          title: 'O que o OFFSET faz de verdade',
          kind: 'conceito',
          body: [
            '`OFFSET 9980` não "pula" para a linha 9981. O banco **lê e descarta** as 9.980 primeiras linhas (aplicando ordenação e JOINs) e só então devolve as 20 seguintes.',
            'Resultado: para devolver 20 linhas na página 500, ele lê 10.000. A página 1 lê 20. O trabalho cresce **linearmente** com a profundidade.',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: `SELECT p.*, c.nome
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
ORDER BY p.criado_em DESC, p.id DESC
LIMIT 20 OFFSET 9980;`,
            highlight: [5],
            output: ['linhas lidas: 10.000', 'linhas descartadas: 9.980', 'linhas devolvidas: 20'],
            note: 'página 500 × 20 por página = 10.000 linhas lidas.',
          },
        },
        {
          title: 'O gráfico do custo',
          kind: 'exemplo',
          body: [
            'Neste caso, cada linha descartada custa cerca de 0,8 ms (a consulta faz JOIN e ordenação). Logo, o tempo é aproximadamente `linhas lidas × 0,8 ms`: página 100 lê 2.000 linhas (1.600 ms) e página 500 lê 10.000 (8.000 ms).',
            'Em bancos grandes, páginas profundas não só ficam lentas: elas competem com todo o resto do sistema por CPU e disco.',
          ],
          callout: {
            label: 'REPARE',
            text: 'O custo depende de **quantas linhas são lidas**, não de quantas são devolvidas. Devolver 20 não significa trabalhar com 20.',
          },
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'página',
            yLabel: 'ms',
            series: [
              {
                name: 'OFFSET',
                tone: 'coral',
                points: [
                  [1, 16],
                  [100, 1600],
                  [200, 3200],
                  [300, 4800],
                  [400, 6400],
                  [500, 8000],
                ],
              },
            ],
          },
        },
        {
          title: 'Paginação por cursor (keyset)',
          kind: 'conceito',
          body: [
            'Em vez de dizer "pule N linhas", você diz "me dê as 20 depois **deste item**": o cliente devolve o último `(criado_em, id)` visto e a consulta usa isso como filtro. O banco usa o índice para **ir direto** àquele ponto.',
            'O custo passa a ser o de ler só as 20 linhas devolvidas, seja na página 1 ou na 5.000.',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: `SELECT p.*, c.nome
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
WHERE (p.criado_em, p.id) < ('2026-11-02 09:14:00', 8812)
ORDER BY p.criado_em DESC, p.id DESC
LIMIT 20;`,
            highlight: [4],
            output: ['linhas lidas: 20', 'linhas descartadas: 0'],
            note: 'Índice em (criado_em, id) deixa o filtro e a ordenação baratos.',
          },
        },
        {
          title: 'Comparando os dois',
          kind: 'exemplo',
          body: [
            'No cursor, o tempo fica constante. No offset, cresce a cada página. A contrapartida: com cursor você **não consegue "ir para a página 37"** diretamente, só avançar e voltar.',
            'Por isso o cursor é ideal para feeds, timelines, exportações e "carregar mais". O offset continua razoável quando as tabelas são pequenas ou o usuário raramente passa das primeiras páginas.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'página',
            yLabel: 'ms',
            series: [
              {
                name: 'OFFSET',
                tone: 'coral',
                points: [
                  [1, 16],
                  [100, 1600],
                  [200, 3200],
                  [300, 4800],
                  [400, 6400],
                  [500, 8000],
                ],
              },
              {
                name: 'Cursor',
                tone: 'green',
                points: [
                  [1, 16],
                  [100, 16],
                  [200, 16],
                  [300, 16],
                  [400, 16],
                  [500, 16],
                ],
              },
            ],
          },
        },
        {
          title: 'Armadilhas do cursor e do offset',
          kind: 'conceito',
          body: [
            'Ordenar só por `criado_em` quebra o cursor: se três pedidos têm o mesmo horário, o filtro `criado_em < X` **pula** os outros dois. Por isso a ordenação precisa de um **desempate único**, como o `id`, e o cursor guarda os dois valores.',
            'O offset tem uma armadilha própria: se 5 pedidos novos entram enquanto o usuário lê, tudo desloca 5 posições e **os 5 últimos itens da página 1 reaparecem na página 2**. O cursor não sofre disso, porque ancora no item.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Cursor precisa de ordenação total e estável: uma lista ordenada por colunas cujo conjunto é único.',
          },
          visual: {
            type: 'table',
            columns: ['id', 'criado_em', 'Em ordem total?'],
            rows: [
              ['8814', '09:14:00', 'sim, (criado_em, id)'],
              ['8813', '09:14:00', 'empata em criado_em'],
              ['8812', '09:14:00', 'empata em criado_em'],
              ['8811', '09:13:58', 'sim'],
            ],
            highlightRows: [1, 2],
            caption: 'Sem o id como desempate, o cursor pularia linhas.',
          },
        },
        {
          title: 'Sua vez: quantas linhas?',
          kind: 'pratica',
          body: [
            'Considere uma tela com 50 itens por página. Um robô de exportação acessa a **página 1200** usando OFFSET.',
            'Calcule quantas linhas o banco precisa ler (as descartadas mais as devolvidas).',
          ],
          check: {
            type: 'numeric',
            prompt: 'Com 50 itens por página, quantas linhas o banco lê para devolver a página 1200 com OFFSET?',
            answer: 60000,
            explanation:
              'OFFSET = (1200 − 1) × 50 = 59.950 descartadas, mais 50 devolvidas: 60.000 linhas. É 1200 vezes mais trabalho que a página 1.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**OFFSET lê e descarta**; seu custo cresce com a página. **Cursor (keyset)** vai direto ao ponto pelo índice e custa o mesmo em qualquer profundidade.',
            'Use cursor em listas grandes e feeds; garanta ordenação com desempate único. Evite também `COUNT(*)` do total em toda página: é outra varredura cara.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'OFFSET / LIMIT',
              tone: 'orange',
              points: ['Simples e permite ir à página N', 'Lê e descarta as anteriores', 'Lento em páginas profundas', 'Repete itens se houver inserções'],
            },
            right: {
              title: 'Cursor (keyset)',
              tone: 'green',
              points: ['Custo constante', 'Usa índice para saltar ao ponto', 'Só avança e volta', 'Exige ordenação com desempate'],
            },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sp-cache',
      title: 'Cache: quando ajuda e quando atrapalha',
      minutes: 11,
      level: 'Avançado',
      summary: 'Guardar respostas para ganhar velocidade sem servir preço velho nem derrubar o banco.',
      objectives: [
        'Explicar o padrão cache-aside (hit e miss)',
        'Calcular o efeito da taxa de acerto na latência',
        'Escolher TTL e estratégia de invalidação',
        'Reconhecer cache stampede e dados que não devem ser cacheados',
      ],
      steps: [
        {
          title: 'O catálogo derrubando o banco',
          kind: 'problema',
          body: [
            'Na semana da Black Friday, a vitrine de produtos recebe 5.000 acessos por minuto. Toda vez ela roda a mesma consulta pesada de catálogo no banco, que leva 200 ms. A CPU do banco passa de 90% e todo o resto (checkout, login) fica lento junto.',
            'O catálogo muda poucas vezes por dia. Rodar a consulta 5.000 vezes por minuto para dar sempre a mesma resposta é desperdício.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'consultas/min', value: 5000, tone: 'bad' },
              { label: 'CPU do banco', value: 92, unit: '%', tone: 'bad' },
              { label: 'tempo por consulta', value: 200, unit: 'ms', tone: 'warn' },
            ],
          },
        },
        {
          title: 'Cache-aside',
          kind: 'conceito',
          body: [
            'A ideia: guarde o resultado numa memória rápida (Redis, Memcached ou até memória local). No padrão **cache-aside**, a aplicação primeiro **pergunta ao cache**; se tem (**hit**), responde em poucos ms.',
            'Se não tem (**miss**), consulta o banco, **guarda no cache** com um prazo e responde. Só os misses chegam ao banco.',
          ],
          visual: cacheFlow(true),
        },
        {
          title: 'O miss',
          kind: 'exemplo',
          body: [
            'No miss, a requisição paga o preço completo: cache vazio, consulta de 200 ms e escrita no cache. É a primeira de cada janela de validade que sente a lentidão; as seguintes pegam o hit.',
            'O cache é um **atalho**: se ele sumir, o sistema continua correto, só mais lento. Se o sistema só funciona com o cache, ele deixou de ser cache.',
          ],
          visual: cacheFlow(false),
        },
        {
          title: 'A conta da taxa de acerto',
          kind: 'exemplo',
          body: [
            'A latência média depende de **quantas vezes** o cache responde. Com hit de 2 ms e miss de 200 ms: com 90% de acerto, a média é 0,9 × 2 + 0,1 × 200 = **21,8 ms**; com 99%, cai para 3,98 ms.',
            'Por isso o que importa não é só "ter cache", mas manter a **taxa de acerto alta**, e monitorá-la como qualquer métrica.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Cache ajuda quando o mesmo dado é lido muitas vezes e muda pouco. Taxa de acerto baixa significa que você só adicionou uma viagem extra.',
          },
          visual: {
            type: 'chart',
            kind: 'bar',
            xLabel: 'taxa de acerto',
            yLabel: 'latência média (ms)',
            categories: ['0%', '50%', '90%', '99%'],
            series: [{ name: 'média', values: [200, 101, 21.8, 3.98], tone: 'green' }],
          },
        },
        {
          title: 'TTL: por quanto tempo guardar',
          kind: 'conceito',
          body: [
            'O **TTL** (time to live) é o prazo de validade da entrada. Depois dele, ela some e o próximo acesso gera um miss. É a forma mais simples de limitar o quanto o dado pode estar desatualizado.',
            'TTL curto = dados frescos, mais misses e mais carga no banco. TTL longo = poucas consultas, mas risco de mostrar preço ou estoque velho.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'TTL curto (10 s)',
              tone: 'violet',
              points: ['Dado quase sempre fresco', 'Muitos misses', 'Banco ainda trabalha bastante', 'Bom para dados voláteis'],
            },
            right: {
              title: 'TTL longo (1 h)',
              tone: 'orange',
              points: ['Poucos misses', 'Banco aliviado', 'Preço pode ficar velho por até 1 h', 'Bom para dados estáveis'],
            },
          },
        },
        {
          title: 'Invalidação: o preço mudou',
          kind: 'exemplo',
          body: [
            'Imagine que o preço de um produto caiu de R$ 199 para R$ 149, mas o cache ainda guarda R$ 199 por mais 50 minutos. Clientes veem o preço velho. Só o TTL não resolve: é preciso **invalidar**.',
            'A abordagem comum: ao gravar no banco, **apague a chave** do cache (ou grave o novo valor). Assim o próximo acesso gera um miss e carrega o dado novo. Mantenha também o TTL como rede de segurança, caso algum caminho de escrita esqueça de invalidar.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'adm', label: 'Painel admin', kind: 'client', x: 12, y: 28 },
              { id: 'api', label: 'API', kind: 'server', x: 44, y: 50 },
              { id: 'db', label: 'Banco', kind: 'db', x: 82, y: 78 },
              { id: 'cache', label: 'Cache', kind: 'cache', x: 82, y: 22 },
            ],
            edges: [
              { from: 'adm', to: 'api', label: 'novo preço' },
              { from: 'api', to: 'db', label: '1. grava' },
              { from: 'api', to: 'cache', label: '2. apaga a chave' },
            ],
            activeNodes: ['api', 'db', 'cache'],
            activeEdges: ['api>db', 'api>cache'],
            badges: [
              { node: 'db', text: 'R$ 149', tone: 'ok' },
              { node: 'cache', text: 'chave removida', tone: 'info' },
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'O preço mudou no banco, mas o site mostra o valor antigo por 10 minutos e depois corrige sozinho. Qual a causa mais provável?',
            options: [
              'O banco perdeu a atualização',
              'O cache guardou o valor com TTL de 10 min e ninguém invalidou a chave ao gravar',
              'A rede está lenta',
              'O navegador não suporta preços',
            ],
            answer: 1,
            explanation:
              'O valor só se corrige quando o TTL expira, ou seja, o cache serviu dado velho até lá. A correção é invalidar (ou atualizar) a chave no momento da gravação.',
          },
        },
        {
          title: 'Quando o cache atrapalha',
          kind: 'conceito',
          body: [
            '**Cache stampede**: quando uma chave popular expira, centenas de requisições simultâneas dão miss e correm todas ao banco ao mesmo tempo, justamente o que o cache devia evitar. Mitigações: TTLs com variação aleatória, trava para que só uma requisição recarregue, ou renovar antes de expirar.',
            'Também atrapalha cachear **dados de uso único** (taxa de acerto perto de 0), **dados que precisam ser exatos** (saldo bancário, estoque final no checkout) ou **dados por usuário** com muitas variações.',
          ],
          visual: {
            type: 'chart',
            kind: 'bar',
            xLabel: 'segundo',
            yLabel: 'consultas ao banco',
            categories: ['1', '2', '3', '4', '5', '6', '7', '8'],
            series: [{ name: 'consultas', values: [2, 2, 2, 2, 180, 40, 2, 2], tone: 'coral' }],
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Cache é ótimo para **dados lidos muitas vezes e que mudam pouco**, com TTL pensado e invalidação ao gravar. Monitore a taxa de acerto e proteja chaves populares contra stampede.',
            'Não é o primeiro remédio: antes de cachear, conserte as consultas (N+1, índices, paginação). Cache sobre consulta ruim só esconde o problema até o primeiro miss.',
          ],
          visual: {
            type: 'table',
            columns: ['Bom candidato', 'Mau candidato'],
            rows: [
              ['catálogo de produtos', 'saldo da conta'],
              ['resultado de relatório pesado', 'dado lido uma única vez'],
              ['configurações do sistema', 'estoque no momento do pagamento'],
            ],
            highlightCols: [0],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: acelerar sem quebrar',
    intro:
      'Dez questões sobre profiling, N+1, índices, paginação e cache. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Uma tela leva 6 segundos para carregar e a equipe quer reescrever o código. Qual é o **primeiro** passo correto?',
        options: [
          'Reescrever as funções mais longas',
          'Adicionar cache em todas as consultas',
          'Medir onde o tempo da requisição é gasto (profiler ou trace)',
          'Aumentar o tamanho do servidor',
        ],
        answer: 2,
        explanation:
          'Sem medição, qualquer mudança é palpite. O profiler ou trace mostra qual parte domina o tempo; só então dá para escolher a otimização com maior ganho.',
      },
      {
        type: 'mcq',
        prompt: 'A listagem faz 1 consulta de pedidos e depois 1 consulta de cliente para cada pedido. Qual é a correção mais direta?',
        options: [
          'Buscar os clientes em lote (JOIN ou IN) em vez de um por pedido',
          'Aumentar o timeout das consultas',
          'Aumentar o número de itens por página',
          'Trocar para consulta mais lenta com subquery dentro do laço',
        ],
        answer: 0,
        explanation:
          'O problema é o número de viagens ao banco (N+1). Buscar em lote reduz para 1 ou 2 consultas, independente de N. As outras opções não mudam a quantidade de consultas, ou pioram.',
      },
      {
        type: 'multi',
        prompt: 'Em quais cenários um cache costuma **ajudar**?',
        options: [
          'Catálogo de produtos lido milhares de vezes e alterado poucas vezes por dia',
          'Saldo da conta corrente que precisa estar sempre exato',
          'Resultado de um relatório pesado consultado repetidamente pelo time',
          'Dado único por pedido, lido uma única vez',
        ],
        answers: [0, 2],
        explanation:
          'Cache rende quando o mesmo dado é lido muitas vezes e muda pouco. Saldo exige exatidão, e dado lido uma única vez nunca dá hit: só soma uma viagem extra.',
      },
      {
        type: 'numeric',
        prompt:
          'Uma requisição leva 2000 ms: 1500 ms no banco e 500 ms no resto. Uma melhoria deixa a parte do banco **3 vezes mais rápida**. Qual o novo tempo total, em ms?',
        answer: 1000,
        unit: 'ms',
        explanation: 'O banco cai para 1500 ÷ 3 = 500 ms; somado aos 500 ms do resto, o total é 1000 ms. Mesmo uma melhoria grande só atua sobre a parte que ela toca.',
      },
      {
        type: 'numeric',
        prompt:
          'Uma lista com 40 pedidos busca, dentro de um laço, o cliente (1 consulta) e os itens (1 consulta) de cada pedido. Quantas consultas ao todo, contando a da lista?',
        answer: 81,
        explanation: '1 consulta da lista + 40 de cliente + 40 de itens = 81. Cada relação carregada no laço soma N consultas.',
      },
      {
        type: 'bugline',
        prompt: 'Este código carrega 50 pedidos com o cliente de cada um. Em qual linha está a consulta que se repete a cada pedido (o padrão **N+1**)?',
        code: {
          javascript: `const pedidos = await db.query("SELECT * FROM pedidos LIMIT 50");
const out = [];
for (const p of pedidos) {
  const c = await db.query("SELECT * FROM clientes WHERE id = ?", [p.cliente_id]);
  out.push({ ...p, cliente: c[0] });
}`,
          python: `pedidos = db.query("SELECT * FROM pedidos LIMIT 50")
out = []
for p in pedidos:
    c = db.query("SELECT * FROM clientes WHERE id = ?", [p["cliente_id"]])
    out.append({**p, "cliente": c[0]})`,
          java: `List<Map<String, Object>> pedidos = db.query("SELECT * FROM pedidos LIMIT 50");
List<Map<String, Object>> out = new ArrayList<>();
for (Map<String, Object> p : pedidos) {
    List<Map<String, Object>> c = db.query("SELECT * FROM clientes WHERE id = ?", p.get("cliente_id"));
    out.add(Map.of("pedido", p, "cliente", c.get(0)));
}`,
          csharp: `var pedidos = await db.QueryAsync("SELECT * FROM pedidos LIMIT 50");
var saida = new List<object>();
foreach (var p in pedidos)
{
    var c = await db.QueryAsync("SELECT * FROM clientes WHERE id = ?", p["cliente_id"]);
    saida.Add(new { Pedido = p, Cliente = c[0] });
}`,
        },
        answer: { javascript: 4, python: 4, java: 4, csharp: 5 },
        explanation:
          'A linha {{js=4 | py=4 | java=4 | cs=5}} executa uma consulta ao banco a cada volta do laço: 50 consultas além da primeira. A solução é buscar todos os clientes de uma vez com IN ou usar JOIN na consulta principal.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem o fluxo de leitura com cache-aside quando a chave **não** está no cache.',
        items: [
          'A API consulta o cache pela chave',
          'O cache responde miss',
          'A API consulta o banco',
          'A API grava o resultado no cache com um TTL',
          'A API responde ao cliente',
        ],
        explanation:
          'Cache primeiro, banco só se faltou, e o resultado volta ao cache para as próximas requisições darem hit. Sem o passo de gravar com TTL o cache nunca se enche nem expira.',
      },
      {
        type: 'output',
        prompt: 'Simulando uma paginação por cursor em memória, o que este código escreve?',
        code: {
          javascript: `const itens = [10, 20, 30, 40, 50, 60, 70];
const ultimoId = 30;
const pagina = itens.filter(x => x > ultimoId).slice(0, 3);
console.log(pagina.join(","));`,
          python: `itens = [10, 20, 30, 40, 50, 60, 70]
ultimo_id = 30
pagina = [x for x in itens if x > ultimo_id][:3]
print(",".join(str(x) for x in pagina))`,
          java: `import java.util.stream.Collectors;

List<Integer> itens = List.of(10, 20, 30, 40, 50, 60, 70);
int ultimoId = 30;
String pagina = itens.stream().filter(x -> x > ultimoId).limit(3).map(String::valueOf).collect(Collectors.joining(","));
System.out.println(pagina);`,
          csharp: `int[] itens = { 10, 20, 30, 40, 50, 60, 70 };
int ultimoId = 30;
var pagina = itens.Where(x => x > ultimoId).Take(3);
Console.WriteLine(string.Join(",", pagina));`,
        },
        answer: '40,50,60',
        accept: ['40, 50, 60'],
        explanation:
          'O filtro faz o papel do `WHERE id > ultimoId`: sobram 40, 50, 60 e 70. O {{js=`slice(0, 3)` | py=`[:3]` | java=`limit(3)` | cs=`Take(3)`}} é o `LIMIT 3`. O cursor é o último item visto (30), sem precisar saber em qual página estamos.',
      },
      {
        type: 'numeric',
        prompt:
          'Com 25 itens por página e OFFSET, quantas linhas o banco precisa ler (descartadas + devolvidas) para entregar a página 300?',
        answer: 7500,
        explanation: 'OFFSET = (300 − 1) × 25 = 7.475 linhas descartadas, mais 25 devolvidas = 7.500. Na página 1 seriam apenas 25.',
      },
      {
        type: 'mcq',
        prompt:
          'Uma lista de pedidos, ordenada do mais novo para o mais antigo e paginada com `LIMIT 20 OFFSET`, está na página 1. Entram 5 pedidos novos e o usuário abre a página 2. O que ele vê?',
        options: [
          'Nada muda: o OFFSET guarda a posição do último item visto',
          'A página 2 vem vazia',
          'Os 5 pedidos novos aparecem no fim da página 2',
          'Os 5 últimos itens da página 1 reaparecem no começo da página 2',
        ],
        answer: 3,
        explanation:
          'O OFFSET conta posições, não itens. Com 5 novos na frente, tudo desloca 5 posições e os últimos 5 da página 1 caem na posição 21 a 25. Um cursor ancorado no último item visto evita essa repetição.',
      },
    ],
  },
};
