/**
 * Amostras mínimas de cada visual e de cada tipo de questão.
 * Renderizadas em `#/dev/galeria` e conferidas por `npm run validate`.
 * Servem de referência rápida para quem escreve conteúdo (ver CONTENT_GUIDE.md).
 */
import type { Question, Visual } from '../content/types';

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
];
