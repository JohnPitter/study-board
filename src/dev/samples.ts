/**
 * Amostras mínimas de cada visual e de cada tipo de questão.
 * Renderizadas em `#/dev/galeria` e conferidas por `npm run validate`.
 * Servem de referência rápida para quem escreve conteúdo (ver CONTENT_GUIDE.md).
 */
import type { MetricsVisual, OpenQuestion, Question, ScenarioQuestion, Visual } from '../content/types';

export const visualSamples: { title: string; visual: Visual }[] = [
  {
    title: 'flow',
    visual: {
      type: 'flow',
      nodes: [
        { id: 'app', label: 'App no celular', kind: 'client', x: 12, y: 50 },
        { id: 'api', label: 'API', kind: 'server', x: 45, y: 50 },
        { id: 'cache', label: 'Cache', kind: 'cache', x: 82, y: 20 },
        { id: 'db', label: 'Banco', kind: 'db', x: 82, y: 80 },
      ],
      edges: [
        { from: 'app', to: 'api', label: 'GET /pedidos' },
        { from: 'api', to: 'cache' },
        { from: 'api', to: 'db', dashed: true, label: 'se faltar' },
      ],
      activeNodes: ['app', 'api'],
      activeEdges: ['app>api'],
      packets: [{ edge: 'app>api', label: 'req' }],
      badges: [{ node: 'api', text: '120 ms', tone: 'warn' }],
    },
  },
  {
    title: 'code',
    visual: {
      type: 'code',
      lang: 'pseudo',
      code: 'total ← 0\npara cada preço em carrinho faça\n  total ← total + preço\nfim\nescreva total',
      highlight: [3],
      vars: [{ name: 'total', value: '12,50', changed: true }, { name: 'preço', value: '4,50' }],
      output: [],
      note: 'A linha 3 roda uma vez para cada item.',
    },
  },
  {
    title: 'array',
    visual: {
      type: 'array',
      cells: [{ value: 3, state: 'done' }, { value: 8, state: 'active' }, { value: 12 }, { value: 21, state: 'dim' }],
      pointers: [{ index: 1, label: 'i' }],
      caption: 'Procurando o 12 da esquerda para a direita.',
      rows: [{ label: 'depois', cells: [{ value: 3 }, { value: 8 }, { value: 12, state: 'match' }, { value: 21 }], pointers: [{ index: 2, label: 'achou' }] }],
    },
  },
  {
    title: 'chart (line)',
    visual: {
      type: 'chart',
      kind: 'line',
      xLabel: 'entradas (n)',
      yLabel: 'passos',
      series: [
        { name: 'O(n)', points: [[0, 0], [2, 2], [4, 4], [6, 6], [8, 8]] },
        { name: 'O(n²)', points: [[0, 0], [2, 4], [4, 16], [6, 36], [8, 64]], tone: 'coral' },
      ],
      markers: [{ x: 4, label: 'n = 4' }],
    },
  },
  {
    title: 'chart (bar)',
    visual: {
      type: 'chart',
      kind: 'bar',
      categories: ['seg', 'ter', 'qua', 'qui', 'sex'],
      series: [{ name: 'pedidos', values: [120, 180, 90, 210, 300] }],
    },
  },
  {
    title: 'logs',
    visual: {
      type: 'logs',
      lines: [
        { ts: '12:00:01.204', level: 'INFO', msg: 'pedido criado', fields: { id: '981', valor: '59.90' } },
        { ts: '12:00:01.380', level: 'WARN', msg: 'pagamento lento', fields: { ms: '2300' } },
        { ts: '12:00:03.902', level: 'ERROR', msg: 'timeout no gateway', fields: { tentativa: '3' }, highlight: true },
      ],
    },
  },
  {
    title: 'metrics',
    visual: {
      type: 'metrics',
      tiles: [
        { label: 'Latência p95', value: 840, unit: 'ms', tone: 'bad', delta: '+300 ms' },
        { label: 'Erros', value: '2,1', unit: '%', tone: 'warn' },
        { label: 'Requisições', value: '1.200', unit: 'req/s', tone: 'ok', delta: '+8%' },
      ],
      chart: { kind: 'line', series: [{ name: 'p95', points: [[0, 500], [1, 520], [2, 840], [3, 830]], tone: 'coral' }], markers: [{ x: 2, label: 'deploy' }] },
    },
  },
  {
    title: 'timeline',
    visual: {
      type: 'timeline',
      unit: 'ms',
      lanes: [
        { label: 'DNS', segments: [{ start: 0, end: 20, label: 'dns', tone: 'violet' }] },
        { label: 'API', segments: [{ start: 20, end: 70, label: 'handler' }, { start: 70, end: 260, label: 'banco', tone: 'coral' }] },
        { label: 'Render', segments: [{ start: 260, end: 300, label: 'html', tone: 'orange' }] },
      ],
    },
  },
  {
    title: 'table',
    visual: {
      type: 'table',
      columns: ['Estrutura', 'Busca', 'Inserção'],
      rows: [['Array', 'O(n)', 'O(1)*'], ['Hash', 'O(1)', 'O(1)'], ['Árvore balanceada', 'O(log n)', 'O(log n)']],
      highlightRows: [1],
      highlightCols: [1],
      caption: '* no fim do array',
    },
  },
  {
    title: 'tree',
    visual: {
      type: 'tree',
      nodes: [
        { id: 'r', label: '8' },
        { id: 'a', label: '3', parent: 'r', state: 'active' },
        { id: 'b', label: '10', parent: 'r' },
        { id: 'c', label: '1', parent: 'a' },
        { id: 'd', label: '6', parent: 'a', state: 'match' },
        { id: 'e', label: '14', parent: 'b', state: 'dim' },
      ],
      caption: 'Árvore binária de busca',
    },
  },
  {
    title: 'compare',
    visual: {
      type: 'compare',
      left: { title: 'Síncrono', points: ['Quem chama **espera** a resposta', 'Simples de entender'], tone: 'violet' },
      right: { title: 'Assíncrono', points: ['Quem chama segue a vida', 'Precisa de `fila` ou evento'], tone: 'green' },
    },
  },
  {
    title: 'io',
    visual: {
      type: 'io',
      inputs: [{ label: 'valor da compra', value: 'R$ 37,00' }, { label: 'valor pago', value: 'R$ 50,00' }],
      process: 'troco = pago − compra',
      outputs: [{ label: 'troco', value: 'R$ 13,00' }],
      active: 'process',
    },
  },
];

export const abertaSample: OpenQuestion = {
  type: 'aberta',
  context: [
    'O tech lead do seu time propõe trocar o banco relacional (PostgreSQL) do serviço de pedidos por um banco NoSQL "porque escala melhor". O serviço tem 40 mil pedidos por dia e o p95 de leitura subiu de 80 ms para 400 ms no último mês.',
  ],
  prompt: 'Escreva a mensagem que você mandaria ao tech lead antes de qualquer decisão.',
  placeholder: 'Ex.: Antes de trocar, eu queria entender…',
  minChars: 120,
  rubric: [
    { criterion: 'Pergunta qual problema concreto, com número, motiva a troca', hint: 'Ex.: cita o p95 de 400 ms ou pede a métrica que piorou.' },
    { criterion: 'Cita pelo menos um custo real da migração', hint: 'Migrar dados, perder transações/joins, reescrever consultas, curva de aprendizado.' },
    { criterion: 'Propõe uma alternativa mais barata para testar antes', hint: 'Índice, análise do plano de consulta, réplica de leitura, cache.' },
    { criterion: 'Sugere um critério objetivo de decisão ou registrar a decisão', hint: 'Meta de p95, experimento com prazo, ADR.' },
  ],
  modelAnswer: [
    'Antes de trocar o banco, queria entender o que exatamente piorou: o p95 de leitura foi de 80 ms para 400 ms em um mês, com só 40 mil pedidos por dia. Esse volume cabe folgado num PostgreSQL, então desconfio de consulta sem índice ou de algo que mudou no código.',
    'Migrar para NoSQL tem custo alto: mover os dados, perder transações e joins que o fluxo de pedidos usa e reescrever as consultas. Proponho primeiro rodar `EXPLAIN ANALYZE` nas consultas mais lentas e testar um índice ou uma réplica de leitura por uma semana, com meta de p95 abaixo de 120 ms. Se não bastar, a gente compara as opções num ADR.',
  ],
  explanation:
    'Uma boa resposta separa **sintoma** (p95 alto) de **solução proposta** (trocar o banco), mede antes de decidir e compara o custo da mudança com alternativas baratas. Isso é o núcleo de qualquer decisão de arquitetura: trade-off explícito e critério objetivo.',
};

const incidentMetrics = (err: string, p95: number, tone: 'ok' | 'warn' | 'bad', pts: [number, number][]): MetricsVisual => ({
  type: 'metrics',
  tiles: [
    { label: 'Erros no checkout', value: err, unit: '%', tone },
    { label: 'p95', value: p95, unit: 'ms', tone },
    { label: 'Pedidos/min', value: tone === 'ok' ? 410 : 260, tone: tone === 'ok' ? 'ok' : 'warn' },
  ],
  chart: { kind: 'line', yLabel: 'erros %', series: [{ name: 'erros', points: pts, tone: 'coral' }], markers: [{ x: 1, label: 'deploy 17h52' }] },
});

export const cenarioSample: ScenarioQuestion = {
  type: 'cenario',
  prompt: 'Sexta, 18h: o checkout começou a falhar',
  start: 'alerta',
  passPoints: 8,
  nodes: {
    alerta: {
      speaker: 'Alerta do monitoramento',
      text: ['O alarme dispara: **12%** dos pagamentos estão falhando e a latência subiu. Metade do time já saiu para o fim de semana.'],
      visual: incidentMetrics('12', 2400, 'bad', [[0, 0.4], [1, 0.5], [2, 6], [3, 12]]),
      choices: [
        { label: 'Abrir o canal de incidente, assumir a coordenação e chamar o plantão', next: 'deploy', points: 3, feedback: 'Coordenação primeiro: alguém precisa ser o responsável e todo mundo precisa saber onde conversar. Isso evita três pessoas mexendo na mesma coisa.' },
        { label: 'Reiniciar todos os servidores na hora para ver se resolve', next: 'reinicio', points: 0, feedback: 'Reiniciar às cegas apaga pistas (memória, conexões, logs locais) e pode piorar. Mexer antes de entender e sem avisar ninguém é o erro clássico.' },
        { label: 'Esperar 15 minutos para ver se passa sozinho', next: 'deploy', points: 0, feedback: 'Com 12% de falha, 15 minutos são centenas de pedidos perdidos. Incidente com impacto em cliente pede ação imediata, nem que seja só abrir o canal.' },
      ],
    },
    reinicio: {
      speaker: 'Painel, 2 minutos depois',
      text: ['Os servidores voltaram e os erros sumiram por 90 segundos. Agora estão de volta, e os logs da hora do problema foram perdidos no reinício.'],
      visual: incidentMetrics('11', 2300, 'bad', [[0, 0.4], [1, 0.5], [2, 6], [3, 12], [4, 1], [5, 11]]),
      choices: [
        { label: 'Parar, abrir o canal de incidente e olhar o que mudou recentemente', next: 'deploy', points: 2, feedback: 'Boa correção de rota: "o que mudou?" é a pergunta mais produtiva num incidente. Ainda dá para salvar a noite.' },
        { label: 'Reiniciar de novo, agora o banco também', next: 'fimRuim', points: 0, feedback: 'Reiniciar o banco derruba todas as conexões e transações em andamento. Você trocou um problema parcial por uma queda total.' },
      ],
    },
    deploy: {
      speaker: 'Dev de plantão',
      text: ['"Teve um deploy do serviço de pagamento às **17h52**, uns minutos antes do alarme. Mudou a biblioteca do cliente HTTP do gateway."'],
      visual: {
        type: 'logs',
        lines: [
          { ts: '17:52:10', level: 'INFO', msg: 'deploy pagamento v2.41 concluído' },
          { ts: '17:58:03', level: 'WARN', msg: 'gateway lento', fields: { ms: '2900' } },
          { ts: '18:00:41', level: 'ERROR', msg: 'timeout no gateway', fields: { pool: 'esgotado' }, highlight: true },
        ],
      },
      choices: [
        { label: 'Fazer rollback para a versão anterior agora e investigar depois', next: 'comunica', points: 3, feedback: 'Mitigar antes de entender: o rollback é rápido, conhecido e reversível. A causa raiz pode esperar segunda-feira; o cliente não.' },
        { label: 'Escrever um hotfix no código e subir direto em produção', next: 'hotfix', points: 1, feedback: 'Pode funcionar, mas um código novo, escrito sob pressão e sem revisão, é uma aposta. Rollback costuma ser o caminho mais curto e seguro.' },
        { label: 'Investigar a fundo a causa raiz antes de mexer em qualquer coisa', next: 'comunica', points: 1, feedback: 'Entender é importante, mas durante o impacto a prioridade é estancar. Você achou a causa em 40 minutos; o rollback levaria 5.' },
      ],
    },
    hotfix: {
      speaker: 'Dev de plantão',
      text: ['O hotfix subiu em 25 minutos. Os timeouts diminuíram, mas agora alguns pedidos estão sendo **cobrados duas vezes**.'],
      visual: incidentMetrics('4', 1100, 'warn', [[0, 0.4], [1, 0.5], [2, 6], [3, 12], [4, 7], [5, 4]]),
      choices: [
        { label: 'Fazer o rollback completo para a versão de antes do deploy', next: 'comunica', points: 2, feedback: 'Certo: voltar para um estado conhecido é melhor do que empilhar remendos. Cobrança duplicada é pior que timeout.' },
        { label: 'Insistir: escrever outro hotfix para a cobrança duplicada', next: 'fimRuim', points: 0, feedback: 'Cada remendo sob pressão aumenta o risco. Com dinheiro envolvido, o custo do erro cresce rápido.' },
      ],
    },
    comunica: {
      speaker: 'Gerente de produto',
      text: ['Os erros voltaram ao normal. "Os clientes estão reclamando nas redes e o atendimento está lotado. O que eu falo?"'],
      visual: incidentMetrics('0,4', 180, 'ok', [[0, 0.4], [1, 0.5], [2, 6], [3, 12], [4, 3], [5, 0.4]]),
      choices: [
        { label: 'Publicar um status honesto: o que aconteceu, que já foi mitigado e quando sai a próxima atualização', next: 'posmortem', points: 3, feedback: 'Transparência com prazo concreto reduz a ansiedade e o volume no atendimento. "Mitigado" é diferente de "resolvido": dizer isso cria confiança.' },
        { label: 'Dizer que foi uma instabilidade do parceiro de pagamentos', next: 'posmortem', points: 0, feedback: 'Culpar terceiros sem certeza (e, aqui, sem verdade) costuma voltar contra você. Comunicação de incidente precisa ser factual.' },
        { label: 'Não falar nada para não chamar atenção', next: 'posmortem', points: 1, feedback: 'Silêncio deixa os clientes no escuro e o atendimento sem resposta. Uma mensagem curta e honesta é melhor do que nenhuma.' },
      ],
    },
    posmortem: {
      speaker: 'Diretora de engenharia',
      text: ['Segunda-feira de manhã. "E agora, o que fazemos com isso?"'],
      choices: [
        { label: 'Escrever um postmortem sem culpados, com linha do tempo, causas e ações com dono e prazo', next: 'fimBom', points: 3, feedback: 'O objetivo é aprender e mudar o sistema (ex.: canary no deploy, alarme de pool), não achar um culpado. Ações sem dono não acontecem.' },
        { label: 'Descobrir quem fez o deploy e exigir mais cuidado', next: 'fimMedio', points: 0, feedback: 'Culpar a pessoa ensina o time a esconder erros. O deploy passou por todas as checagens: quem falhou foi o processo.' },
      ],
    },
    fimBom: {
      text: ['O postmortem gerou três ações: deploy gradual (canary), alarme de pool de conexões e um runbook de rollback.'],
      ending: { title: 'Incidente bem conduzido', tone: 'ok', text: 'Impacto curto, clientes informados e o sistema saiu mais forte. É isso que se espera de quem lidera um incidente.' },
    },
    fimMedio: {
      text: ['O incidente foi resolvido, mas a conversa de segunda virou caça ao culpado. Ninguém propôs mudança no processo.'],
      ending: { title: 'Resolvido, mas sem aprendizado', tone: 'warn', text: 'O mesmo tipo de falha tende a voltar. E o time vai pensar duas vezes antes de admitir o próximo erro.' },
    },
    fimRuim: {
      text: ['O checkout ficou fora do ar por 1h40. A diretoria foi acionada no meio da noite.'],
      ending: { title: 'Queda total', tone: 'bad', text: 'Ações por impulso, sem coordenação e sem um estado conhecido para voltar, transformaram um problema parcial numa queda total.' },
    },
  },
  explanation:
    'Num incidente a ordem importa: **coordenar** (canal e responsável), **mitigar** com a ação mais segura e reversível (rollback), **comunicar** com honestidade e prazo, e só depois **aprender** com um postmortem sem culpados.',
};

export const questionSamples: Question[] = [
  {
    type: 'mcq',
    prompt: 'Qual destas é uma **saída** de um app de mapas?',
    options: ['O endereço digitado', 'A rota desenhada na tela', 'O GPS do celular'],
    answer: 1,
    explanation: 'A rota é o resultado que o app entrega. Endereço e GPS são entradas.',
  },
  {
    type: 'multi',
    prompt: 'Marque todas as **entradas** de um caixa eletrônico.',
    options: ['Cartão', 'Senha', 'Dinheiro que sai', 'Valor do saque'],
    answers: [0, 1, 3],
    explanation: 'Cartão, senha e valor entram; o dinheiro é a saída.',
  },
  {
    type: 'output',
    prompt: 'O que este programa escreve?',
    code: 'x ← 2\nx ← x + 3\nescreva x',
    answer: '5',
    explanation: 'x começa em 2 e vira 2 + 3 = 5.',
  },
  {
    type: 'order',
    prompt: 'Coloque os passos de fazer café na ordem.',
    items: ['Ferver a água', 'Passar a água pelo pó', 'Servir na xícara'],
    explanation: 'Sem água quente não há café; sem café passado não há o que servir.',
  },
  {
    type: 'numeric',
    prompt: 'Uma compra de R$ 37,50 paga com R$ 50,00. Qual é o troco?',
    answer: 12.5,
    unit: 'R$',
    explanation: '50,00 − 37,50 = 12,50.',
  },
  {
    type: 'bugline',
    prompt: 'O programa deveria somar 1 a 3. Em qual linha está o bug?',
    code: 'soma ← 0\npara i de 1 até 3 faça\n  soma ← i\nfim\nescreva soma',
    answer: 3,
    explanation: 'A linha 3 substitui a soma em vez de acumular: deveria ser `soma ← soma + i`.',
  },
  {
    type: 'output',
    prompt: 'O que este programa escreve? (a resposta muda com a linguagem)',
    code: {
      javascript: 'const a = "oi";\nconst b = "o" + "i";\nconsole.log(a === b, 7 / 2);',
      python: 'a = "oi"\nb = "o" + "i"\nprint(a == b, 7 / 2)',
      java: 'String a = "oi";\nString b = new String("oi");\nSystem.out.println(a.equals(b) + " " + 7 / 2);',
      csharp: 'string a = "oi";\nstring b = "o" + "i";\nConsole.WriteLine($"{a == b} {7 / 2}");',
    },
    answer: { javascript: 'true 3.5', python: 'True 3.5', java: 'true 3', csharp: 'True 3' },
    explanation:
      'Em {{js=JavaScript, `===` compara o texto e `7 / 2` dá 3.5 | py=Python, `==` compara o texto, `True` tem maiúscula e `/` sempre dá decimal (3.5) | java=Java, texto se compara com `equals` (com `==` daria false aqui) e `7 / 2` entre inteiros dá 3 | cs=C#, `==` compara o texto das strings, `bool` imprime `True` e `7 / 2` entre inteiros dá 3}}.',
  },
  {
    type: 'bugline',
    prompt: 'A função deveria calcular a média de dois números. Em qual linha está o bug?',
    code: {
      javascript: 'function media(a, b) {\n  const soma = a + b;\n  return soma / 3;\n}',
      python: 'def media(a, b):\n    soma = a + b\n    return soma / 3',
      java: 'static double media(double a, double b) {\n    double soma = a + b;\n    return soma / 3;\n}',
      csharp: 'static double Media(double a, double b)\n{\n    double soma = a + b;\n    return soma / 3;\n}',
    },
    answer: { javascript: 3, python: 3, java: 3, csharp: 4 },
    explanation: 'A média de dois números divide a soma por 2, não por 3. (Em C# a chave `{` fica na própria linha, então o bug cai na linha 4.)',
  },
  abertaSample,
  cenarioSample,
];
