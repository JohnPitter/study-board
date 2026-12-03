import type { ArrayVisual, CellState, CodeByLang, Phase, TreeVisual } from '../types';

/** Junta linhas de código numa string. */
const L = (...linhas: string[]) => linhas.join('\n');

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

const ordenado = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91];

/** Um quadro da busca binária: lo, hi e meio sobre o array ordenado. */
const bb = (lo: number, hi: number, meio: number, achou: boolean, caption: string): ArrayVisual => {
  const nomes = new Map<number, string[]>();
  const marca = (i: number, nome: string) => nomes.set(i, [...(nomes.get(i) ?? []), nome]);
  marca(lo, 'lo');
  marca(meio, 'meio');
  marca(hi, 'hi');
  return {
    type: 'array',
    cells: ordenado.map((value, i) => ({
      value,
      state: (i < lo || i > hi ? 'dim' : i === meio ? (achou ? 'match' : 'active') : 'default') as CellState,
    })),
    pointers: [...nomes.entries()].map(([index, rotulos]) => ({ index, label: rotulos.join('/') })),
    caption,
  };
};

const stairTree = (destacar: boolean): TreeVisual => {
  const s = destacar ? 'active' : undefined;
  return {
    type: 'tree',
    nodes: [
      { id: 'f4', label: 'f(4)' },
      { id: 'f3', label: 'f(3)', parent: 'f4' },
      { id: 'f2a', label: 'f(2)', parent: 'f3', state: s },
      { id: 'f1a', label: 'f(1)', parent: 'f2a' },
      { id: 'f0a', label: 'f(0)', parent: 'f2a' },
      { id: 'f1b', label: 'f(1)', parent: 'f3' },
      { id: 'f2b', label: 'f(2)', parent: 'f4', state: s },
      { id: 'f1c', label: 'f(1)', parent: 'f2b' },
      { id: 'f0b', label: 'f(0)', parent: 'f2b' },
    ],
    caption: 'Sem memória: 9 chamadas. O f(2) é calculado duas vezes.',
  };
};

const reunioes = (escolhidas: string[]) => {
  const tom = (id: string, destaque: 'green' | 'coral' | 'ink') => (escolhidas.includes(id) ? ('green' as const) : destaque);
  return {
    type: 'timeline' as const,
    unit: 'h',
    total: 14,
    lanes: [
      { label: 'A', segments: [{ start: 8, end: 10, label: 'A', tone: tom('A', 'ink') }] },
      { label: 'B', segments: [{ start: 9, end: 11, label: 'B', tone: tom('B', 'ink') }] },
      { label: 'C', segments: [{ start: 10, end: 12, label: 'C', tone: tom('C', 'ink') }] },
      { label: 'D', segments: [{ start: 11, end: 13, label: 'D', tone: tom('D', 'ink') }] },
      { label: 'E', segments: [{ start: 12, end: 14, label: 'E', tone: tom('E', 'ink') }] },
      { label: 'F', segments: [{ start: 8, end: 14, label: 'F (longa)', tone: tom('F', 'coral') }] },
    ],
  };
};

const codigoBubble: CodeByLang = {
  javascript: L(
    'function bubble(a) {',
    '  const n = a.length;',
    '  for (let p = 0; p < n - 1; p++) {',
    '    for (let i = 0; i < n - 1 - p; i++) {',
    '      if (a[i] > a[i + 1]) {',
    '        troca(a, i, i + 1);',
    '      }',
    '    }',
    '  }',
    '}',
  ),
  python: L(
    'def bubble(a):',
    '    n = len(a)',
    '    for p in range(n - 1):',
    '        for i in range(n - 1 - p):',
    '            if a[i] > a[i + 1]:',
    '                a[i], a[i + 1] = a[i + 1], a[i]',
  ),
  java: L(
    'static void bubble(int[] a) {',
    '  int n = a.length;',
    '  for (int p = 0; p < n - 1; p++) {',
    '    for (int i = 0; i < n - 1 - p; i++) {',
    '      if (a[i] > a[i + 1]) {',
    '        int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;',
    '      }',
    '    }',
    '  }',
    '}',
  ),
  csharp: L(
    'void bubble(int[] a) {',
    '  int n = a.Length;',
    '  for (int p = 0; p < n - 1; p++) {',
    '    for (int i = 0; i < n - 1 - p; i++) {',
    '      if (a[i] > a[i + 1]) {',
    '        (a[i], a[i + 1]) = (a[i + 1], a[i]);',
    '      }',
    '    }',
    '  }',
    '}',
  ),
};

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'algoritmos-f4',
  title: 'Técnicas (busca, ordenação, gulosos, PD)',
  summary: 'As grandes técnicas para resolver problemas: busca binária, ordenação, estratégias gulosas e programação dinâmica.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'algoritmos-busca-binaria',
      title: 'Busca binária',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Em dados ordenados, descartar metade das possibilidades a cada comparação.',
      objectives: [
        'Explicar por que a busca binária exige dados ordenados',
        'Acompanhar lo, hi e meio até achar (ou não achar) o alvo',
        'Contar o número máximo de comparações com log₂ n',
        'Escrever o laço sem cair nos erros clássicos',
      ],
      steps: [
        {
          title: 'Adivinhe o número',
          kind: 'problema',
          body: [
            'Pensei num número de 1 a 100 e você só ouve "maior" ou "menor". Chutar 1, 2, 3... pode levar 100 tentativas. Chutar sempre **o meio** resolve em no máximo 7.',
            'A cada resposta, metade dos números some. É exatamente isso que a busca binária faz num array ordenado.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Cada comparação descarta metade do que resta. Por isso o custo é O(log n), contra O(n) da busca linear.' },
          visual: {
            type: 'compare',
            left: { title: 'Chutar em ordem', points: ['1, 2, 3, 4...', 'Até 100 tentativas', 'Custo O(n)'], tone: 'coral' },
            right: { title: 'Chutar o meio', points: ['50, depois 25 ou 75...', 'No máximo 7 tentativas', 'Custo O(log n)'], tone: 'green' },
          },
        },
        {
          title: 'Primeira rodada',
          kind: 'exemplo',
          body: [
            'Procuramos o **45** neste array **ordenado** (a ordem é obrigatória: é ela que permite descartar). Três marcadores: `lo` (início do trecho), `hi` (fim) e `meio`.',
            'meio = ⌊(0 + 10) / 2⌋ = 5, valor 23. Como 23 < 45, o 45 só pode estar à direita: descarte o 23 e tudo antes, `lo` passa a ser meio + 1.',
          ],
          visual: bb(0, 10, 5, false, 'Comparação 1: a[5] = 23 < 45, então lo = 6.'),
          check: {
            type: 'mcq',
            prompt: 'Depois de comparar com a[5] = 23 e concluir que o 45 está à direita, qual é o novo valor de `lo`?',
            options: ['5', '6', '4', '10'],
            answer: 1,
            explanation: 'O 23 (índice 5) já foi comparado e não é o alvo, então some junto com tudo à esquerda: o trecho passa a começar em meio + 1 = 6.',
          },
        },
        {
          title: 'Segunda rodada',
          kind: 'exemplo',
          body: [
            'Agora o trecho vai do índice 6 ao 10. meio = ⌊(6 + 10) / 2⌋ = 8, valor 56. Como 56 > 45, o alvo está à esquerda: `hi` passa a ser meio − 1 = 7.',
            'Os índices 8 a 10 saíram do jogo. Restam só dois candidatos: 38 e 45.',
          ],
          visual: bb(6, 10, 8, false, 'Comparação 2: a[8] = 56 > 45, então hi = 7.'),
        },
        {
          title: 'Terceira rodada',
          kind: 'exemplo',
          body: [
            'Trecho de 6 a 7. meio = ⌊(6 + 7) / 2⌋ = 6, valor 38. Como 38 < 45, `lo` vira 7.',
            'Repare que o meio arredonda para baixo, então com dois candidatos olhamos o primeiro.',
          ],
          visual: bb(6, 7, 6, false, 'Comparação 3: a[6] = 38 < 45, então lo = 7.'),
        },
        {
          title: 'Achou (e o caso de não achar)',
          kind: 'exemplo',
          body: [
            'Trecho de 7 a 7: meio = 7, valor 45. **Achou**, na 4ª comparação. Entre 11 elementos, o máximo seriam 4 mesmo.',
            'Se o alvo não existisse (por exemplo, o 50), `lo` ultrapassaria `hi` e o laço terminaria: é o sinal de **não encontrado**.',
          ],
          visual: bb(7, 7, 7, true, 'Comparação 4: a[7] = 45. Achou no índice 7.'),
        },
        {
          title: 'O código',
          kind: 'conceito',
          body: [
            'O laço {{js=`while (lo <= hi)` | py=`while lo <= hi` | java=`while (lo <= hi)` | cs=`while (lo <= hi)`}} roda enquanto ainda houver candidatos. Cada volta compara com o meio e **sempre** move `lo` ou `hi` para além do meio.',
            'Esse `+ 1` e `- 1` são essenciais: se você escrevesse `lo = meio`, o trecho poderia nunca encolher e o programa travaria num laço infinito.',
          ],
          callout: { label: 'REPARE', text: 'Bugs clássicos: esquecer o + 1 / − 1 (laço infinito) e usar `<` em vez de `<=` (perde o último candidato).' },
          visual: {
            type: 'code',
            code: {
              javascript: L(
                'function buscaBinaria(a, alvo) {',
                '  let lo = 0, hi = a.length - 1;',
                '  while (lo <= hi) {',
                '    const meio = Math.floor((lo + hi) / 2);',
                '    if (a[meio] === alvo) return meio;',
                '    if (a[meio] < alvo) lo = meio + 1;',
                '    else hi = meio - 1;',
                '  }',
                '  return -1;',
                '}',
              ),
              python: L(
                'def busca_binaria(a, alvo):',
                '    lo, hi = 0, len(a) - 1',
                '    while lo <= hi:',
                '        meio = (lo + hi) // 2',
                '        if a[meio] == alvo:',
                '            return meio',
                '        if a[meio] < alvo:',
                '            lo = meio + 1',
                '        else:',
                '            hi = meio - 1',
                '    return -1',
              ),
              java: L(
                'static int buscaBinaria(int[] a, int alvo) {',
                '  int lo = 0, hi = a.length - 1;',
                '  while (lo <= hi) {',
                '    int meio = (lo + hi) / 2;',
                '    if (a[meio] == alvo) return meio;',
                '    if (a[meio] < alvo) lo = meio + 1;',
                '    else hi = meio - 1;',
                '  }',
                '  return -1;',
                '}',
              ),
              csharp: L(
                'int buscaBinaria(int[] a, int alvo) {',
                '  int lo = 0, hi = a.Length - 1;',
                '  while (lo <= hi) {',
                '    int meio = (lo + hi) / 2;',
                '    if (a[meio] == alvo) return meio;',
                '    if (a[meio] < alvo) lo = meio + 1;',
                '    else hi = meio - 1;',
                '  }',
                '  return -1;',
                '}',
              ),
            },
            highlight: { javascript: [7], python: [10], java: [7], csharp: [7] },
            vars: [
              { name: 'alvo', value: '45' },
              { name: 'meio', value: '8' },
              { name: 'lo', value: '6' },
              { name: 'hi', value: '7', changed: true },
            ],
            note: 'Quadro da segunda rodada: 56 > 45, então hi = meio - 1.',
          },
        },
        {
          title: 'O custo: log₂ n',
          kind: 'pratica',
          body: [
            'O máximo de comparações é quantas vezes dá para dividir n ao meio: ⌊log₂ n⌋ + 1. Dobrar a lista custa **uma** comparação a mais.',
            'Mil itens: no máximo 10 comparações. Um bilhão: 30. A busca linear precisaria de um bilhão.',
          ],
          visual: {
            type: 'table',
            columns: ['Tamanho n', 'Busca linear (pior caso)', 'Busca binária (pior caso)'],
            rows: [
              ['11', '11', '4'],
              ['1.000', '1.000', '10'],
              ['1.000.000', '1.000.000', '20'],
              ['1.000.000.000', '1.000.000.000', '30'],
            ],
            highlightCols: [2],
          },
          check: {
            type: 'numeric',
            prompt: 'Qual o número máximo de comparações da busca binária num array ordenado de **1.000** elementos? (Uma comparação por rodada, ou seja, por `meio` examinado.)',
            answer: 10,
            explanation: '2⁹ = 512 < 1.000 ≤ 1.024 = 2¹⁰, então ⌊log₂ 1000⌋ + 1 = 9 + 1 = 10. Cada comparação reduz 1.000 para 500, 250, 125, ... até sobrar um.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'A busca binária exige **ordem** e responde em **O(log n)** comparando sempre com o meio e descartando metade.',
            'Se os dados mudam muito, manter a ordem custa caro; aí vale pensar em árvores de busca ou tabelas hash. Para ordenar os dados em primeiro lugar, vem a próxima lição.',
          ],
          visual: {
            type: 'table',
            columns: ['Busca', 'Exige ordem?', 'Custo'],
            rows: [
              ['Linear', 'não', 'O(n)'],
              ['Binária', 'sim', 'O(log n)'],
              ['Tabela hash', 'não', 'O(1) em média'],
            ],
            highlightRows: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'algoritmos-ordenacao',
      title: 'Ordenação: do bubble ao merge sort',
      minutes: 14,
      level: 'Intermediário',
      summary: 'Um algoritmo simples e lento (bubble sort, O(n²)) contra um que divide e conquista (merge sort, O(n log n)).',
      objectives: [
        'Explicar por que ordenar abre portas (busca binária, agrupar, remover duplicatas)',
        'Executar o bubble sort e contar suas comparações',
        'Descrever o merge sort: dividir e intercalar',
        'Comparar O(n²) com O(n log n) em dados grandes',
      ],
      steps: [
        {
          title: 'Por que ordenar?',
          kind: 'problema',
          body: [
            'Dados ordenados destravam algoritmos rápidos: busca binária, achar duplicatas, juntar duas listas. Ordenar uma vez e buscar muitas costuma compensar.',
            'Neste array, o 6 deveria ficar no fim e o 1 no começo. Veremos duas formas de resolver, uma simples e uma esperta.',
          ],
          visual: { type: 'array', cells: [6, 3, 5, 1, 4, 2].map((v) => ({ value: v })), caption: 'Array desordenado: [6, 3, 5, 1, 4, 2].' },
        },
        {
          title: 'Bubble sort: vizinhos',
          kind: 'conceito',
          body: [
            'A ideia mais simples: percorra o array comparando **vizinhos**. Se estiverem fora de ordem, troque. Aqui: 6 > 3, troca.',
            'Depois o 6 (agora na posição 1) é comparado com o 5, troca; com o 1, troca... O maior valor vai "borbulhando" até o fim.',
          ],
          visual: {
            type: 'array',
            cells: [6, 3, 5, 1, 4, 2].map((v, i) => ({ value: v, state: i < 2 ? ('active' as const) : ('default' as const) })),
            pointers: [{ index: 0, label: 'i' }, { index: 1, label: 'i+1' }],
            caption: '6 > 3: troca. O 6 começa a subir.',
          },
        },
        {
          title: 'Passadas',
          kind: 'exemplo',
          body: [
            'Ao fim da **primeira passada**, o maior (6) está no lugar certo, na última posição. A segunda passada coloca o 5 no penúltimo lugar, e assim por diante.',
            'Cada passada fixa mais um elemento no fim, então a parte que precisa ser comparada encolhe.',
          ],
          visual: {
            type: 'array',
            cells: [3, 5, 1, 4, 2, 6].map((v, i) => ({ value: v, state: i === 5 ? ('done' as const) : ('default' as const) })),
            rows: [
              { label: 'passada 2', cells: [3, 1, 4, 2, 5, 6].map((v, i) => ({ value: v, state: i >= 4 ? ('done' as const) : ('default' as const) })) },
              { label: 'passada 3', cells: [1, 3, 2, 4, 5, 6].map((v, i) => ({ value: v, state: i >= 3 ? ('done' as const) : ('default' as const) })) },
              { label: 'passada 4', cells: [1, 2, 3, 4, 5, 6].map((v) => ({ value: v, state: 'done' as const })) },
            ],
            caption: 'Estado do array ao fim de cada passada (verde = no lugar certo).',
          },
        },
        {
          title: 'Código e custo: O(n²)',
          kind: 'pratica',
          body: [
            'Dois laços aninhados: o de fora faz as passadas, o de dentro compara vizinhos. Na passada p são `n − 1 − p` comparações.',
            'Somando tudo: (n−1) + (n−2) + ... + 1 = **n(n−1)/2** comparações. Para n = 6, são 15. Isso cresce como n²: dobrar o array quadruplica o trabalho.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Bubble sort é fácil de entender, mas laço dentro de laço o torna lento para dados grandes: O(n²).' },
          visual: {
            type: 'code',
            code: codigoBubble,
            highlight: [5],
            vars: [
              { name: 'n', value: '6' },
              { name: 'comparações totais', value: '15 = 6·5/2', changed: true },
            ],
          },
          check: {
            type: 'numeric',
            prompt: 'Quantas comparações o bubble sort (sem otimizações) faz num array de **10** elementos?',
            answer: 45,
            explanation: 'n(n−1)/2 = 10 · 9 / 2 = 45. Equivale a 9 + 8 + 7 + ... + 1.',
          },
        },
        {
          title: 'Merge sort: dividir',
          kind: 'conceito',
          body: [
            'Outra estratégia: **dividir e conquistar**. Divida o array ao meio, ordene cada metade (do mesmo jeito, recursivamente) e junte os dois pedaços ordenados.',
            'A divisão continua até sobrar um elemento só, e um elemento sozinho já está ordenado. É a recursão da primeira fase em ação.',
          ],
          visual: {
            type: 'tree',
            nodes: [
              { id: 'r', label: '5 2 4 1' },
              { id: 'l', label: '5 2', parent: 'r' },
              { id: 'd', label: '4 1', parent: 'r' },
              { id: 'l1', label: '5', parent: 'l', state: 'done' },
              { id: 'l2', label: '2', parent: 'l', state: 'done' },
              { id: 'd1', label: '4', parent: 'd', state: 'done' },
              { id: 'd2', label: '1', parent: 'd', state: 'done' },
            ],
            caption: 'Dividir [5, 2, 4, 1] até pedaços de 1 elemento.',
          },
        },
        {
          title: 'Merge sort: intercalar',
          kind: 'exemplo',
          body: [
            'A parte esperta é **intercalar** duas listas já ordenadas: compare os primeiros de cada uma e leve o menor para o resultado. Aqui, de [2, 5] e [1, 4]: o 1 saiu, depois o 2.',
            'Cada elemento é movido uma só vez, então intercalar n itens custa **O(n)**. O próximo é 5 contra 4, e assim sai o 4, depois o 5: [1, 2, 4, 5].',
          ],
          visual: {
            type: 'array',
            cells: [{ value: 2, state: 'done' }, { value: 5, state: 'active' }],
            pointers: [{ index: 1, label: 'i' }],
            rows: [
              { label: 'direita', cells: [{ value: 1, state: 'done' }, { value: 4, state: 'active' }], pointers: [{ index: 1, label: 'j' }] },
              { label: 'resultado', cells: [{ value: 1, state: 'done' }, { value: 2, state: 'done' }, { value: '·' }, { value: '·' }] },
            ],
            caption: 'Primeira linha: lista esquerda [2, 5]. Já saíram o 1 e o 2.',
          },
        },
        {
          title: 'O custo: O(n log n)',
          kind: 'exemplo',
          body: [
            'Dividir ao meio dá cerca de log₂ n níveis, e em cada nível o intercalar total custa n. Resultado: **n × log₂ n** passos.',
            'Compare no gráfico: para n = 16, a curva n² dá 256 passos e a n · log₂ n dá 64. Para n = 1 milhão, é 10¹² contra uns 20 milhões. O preço do merge sort é a **memória extra** O(n) para o resultado.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'n',
            yLabel: 'passos',
            series: [
              { name: 'O(n²) bubble', tone: 'coral', points: [[1, 1], [2, 4], [4, 16], [8, 64], [16, 256]] },
              { name: 'O(n log n) merge', tone: 'green', points: [[1, 0], [2, 2], [4, 8], [8, 24], [16, 64]] },
            ],
          },
          check: {
            type: 'numeric',
            prompt: 'Para n = 8, quantos passos o merge sort faz de acordo com n · log₂ n?',
            answer: 24,
            explanation: 'log₂ 8 = 3 níveis de divisão, e cada nível custa n = 8: 8 × 3 = 24.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Bubble sort: simples, O(n²), ótimo para entender. Merge sort: divide e conquista, O(n log n), mas usa memória extra. As funções `sort` das linguagens usam algoritmos O(n log n).',
            'Na prática, não escreva sua própria ordenação: use a da biblioteca. Mas entender por que ela é rápida é o que importa.',
          ],
          visual: {
            type: 'table',
            columns: ['Algoritmo', 'Tempo', 'Memória extra', 'Ideia'],
            rows: [
              ['Bubble sort', 'O(n²)', 'O(1)', 'trocar vizinhos'],
              ['Merge sort', 'O(n log n)', 'O(n)', 'dividir e intercalar'],
            ],
            highlightRows: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'algoritmos-gulosos',
      title: 'Algoritmos gulosos',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Escolher sempre a melhor opção do momento: rápido e simples, mas só correto quando dá para provar.',
      objectives: [
        'Descrever a estratégia gulosa (escolha local, sem voltar atrás)',
        'Resolver o troco com moedas do real de forma gulosa',
        'Encontrar um contraexemplo em que o guloso falha',
        'Aplicar o guloso a um problema de agenda de reuniões',
      ],
      steps: [
        {
          title: 'O troco do caixa',
          kind: 'problema',
          body: [
            'O caixa precisa devolver **87 centavos** usando o menor número de moedas. Moedas disponíveis: 50, 25, 10, 5 e 1 centavo.',
            'Você provavelmente resolveria sem pensar: começa pela maior moeda que cabe, e vai até fechar o valor. Isso é uma estratégia **gulosa**.',
          ],
          visual: {
            type: 'array',
            cells: [50, 25, 10, 5, 1].map((v) => ({ value: v })),
            caption: 'Moedas disponíveis (centavos). Troco: 87.',
          },
        },
        {
          title: 'Sempre a maior que cabe',
          kind: 'exemplo',
          body: [
            '87: cabe a de 50, resta 37. Cabe a de 25, resta 12. Cabe a de 10, resta 2. A de 5 não cabe. Duas de 1 fecham a conta.',
            'Resultado: 50 + 25 + 10 + 1 + 1, **5 moedas**. Em nenhum momento voltamos atrás para desfazer uma escolha.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Guloso = em cada passo, escolher a opção que parece melhor agora, e nunca revisar a escolha.' },
          visual: {
            type: 'array',
            cells: [50, 25, 10, 1, 1].map((v) => ({ value: v, state: 'done' as const })),
            caption: 'Moedas escolhidas, na ordem: 50 → resta 37, 25 → 12, 10 → 2, 1 → 1, 1 → 0.',
          },
        },
        {
          title: 'No código',
          kind: 'exemplo',
          body: [
            'As moedas vêm ordenadas da maior para a menor. Para cada uma, enquanto ela couber no valor que falta, use-a. Poucas linhas e muito rápido: o custo depende só de quantas moedas existem e quantas são usadas.',
            'Na foto, a moeda de 10 acabou de ser usada: faltam 2 centavos.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: L(
                'function troco(moedas, valor) {',
                '  const usadas = [];',
                '  for (const m of moedas) {',
                '    while (valor >= m) {',
                '      usadas.push(m);',
                '      valor = valor - m;',
                '    }',
                '  }',
                '  return usadas;',
                '}',
              ),
              python: L(
                'def troco(moedas, valor):',
                '    usadas = []',
                '    for m in moedas:',
                '        while valor >= m:',
                '            usadas.append(m)',
                '            valor = valor - m',
                '    return usadas',
              ),
              java: L(
                'static List<Integer> troco(int[] moedas, int valor) {',
                '  List<Integer> usadas = new ArrayList<>();',
                '  for (int m : moedas) {',
                '    while (valor >= m) {',
                '      usadas.add(m);',
                '      valor = valor - m;',
                '    }',
                '  }',
                '  return usadas;',
                '}',
              ),
              csharp: L(
                'List<int> troco(int[] moedas, int valor) {',
                '  List<int> usadas = new List<int>();',
                '  foreach (int m in moedas) {',
                '    while (valor >= m) {',
                '      usadas.Add(m);',
                '      valor = valor - m;',
                '    }',
                '  }',
                '  return usadas;',
                '}',
              ),
            },
            highlight: [6],
            vars: [
              { name: 'm', value: '10' },
              { name: 'usadas', value: '[50, 25, 10]', changed: true },
              { name: 'valor', value: '2', changed: true },
            ],
          },
        },
        {
          title: 'Quando o guloso falha',
          kind: 'problema',
          body: [
            'Nem sempre a melhor escolha de agora leva ao melhor resultado final. Imagine um país com moedas de **1, 3 e 4** e um troco de **6**.',
            'O guloso pega 4 (resta 2), depois 1 e 1: **3 moedas**. Mas 3 + 3 são só **2 moedas**. A escolha "maior moeda" estragou o resultado.',
          ],
          callout: { label: 'REPARE', text: 'O guloso é correto só quando o problema tem uma propriedade que permite provar que a escolha local nunca atrapalha. Moedas do real têm; {1, 3, 4} não.' },
          visual: {
            type: 'compare',
            left: { title: 'Guloso: 4 + 1 + 1', points: ['Pega a maior que cabe', '3 moedas', 'Não é o mínimo'], tone: 'coral' },
            right: { title: 'Ótimo: 3 + 3', points: ['Exige olhar o conjunto', '2 moedas', 'Precisaria testar combinações'], tone: 'green' },
          },
          check: {
            type: 'numeric',
            prompt: 'Com moedas {1, 3, 4} e troco 6, quantas moedas o algoritmo **guloso** devolve?',
            answer: 3,
            explanation: 'Pega 4 (resta 2); a de 3 não cabe; pega 1 (resta 1) e outra 1. Total: 4 + 1 + 1 = 3 moedas, enquanto 3 + 3 resolve com 2.',
          },
        },
        {
          title: 'Guloso que funciona: reuniões',
          kind: 'exemplo',
          body: [
            'Uma sala só e vários pedidos de reunião, cada um com início e fim. Queremos **o maior número** de reuniões sem sobreposição.',
            'Critério guloso que funciona: sempre pegar a reunião que **termina primeiro** entre as que ainda cabem. Escolhemos A (até 10h), depois C (10h–12h), depois E (12h–14h): 3 reuniões.',
          ],
          visual: reunioes(['A', 'C', 'E']),
        },
        {
          title: 'O critério importa',
          kind: 'pratica',
          body: [
            'Se o critério fosse "pegar a reunião mais **longa**", escolheríamos a F (8h–14h) e sobraria só ela: 1 reunião. Terminar cedo deixa o máximo de tempo livre para as próximas.',
            'Por isso o difícil num guloso não é escrever o código, mas **escolher o critério certo** e se convencer de que ele funciona.',
          ],
          visual: reunioes(['F']),
          check: {
            type: 'mcq',
            prompt: 'Para encaixar o **maior número** de reuniões sem sobreposição, qual critério guloso é correto?',
            options: ['A que começa mais cedo', 'A mais curta', 'A que termina primeiro', 'A mais longa'],
            answer: 2,
            explanation: 'Terminar primeiro libera a sala o quanto antes. Começar cedo pode prender a sala por muito tempo; a mais longa é o pior caso do exemplo; a mais curta também falha se ela atravessar o intervalo de duas reuniões que caberiam juntas.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Guloso: escolha local ótima, sem voltar atrás. Costuma ser **muito rápido** (ordenar + um laço), mas só é garantido para problemas em que se prova que funciona.',
            'Quando o guloso falha, a saída é considerar várias possibilidades guardando resultados parciais: a programação dinâmica, na próxima lição.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Funciona', points: ['Troco com moedas do real', 'Reuniões: termina primeiro', 'Escolha local nunca atrapalha'], tone: 'green' },
            right: { title: 'Falha', points: ['Troco com {1, 3, 4}', 'Reuniões: pegar a mais longa', 'Escolha local fecha portas'], tone: 'coral' },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'algoritmos-programacao-dinamica',
      title: 'Programação dinâmica',
      minutes: 14,
      level: 'Avançado',
      summary: 'Guardar os resultados de subproblemas repetidos para nunca calcular o mesmo trabalho duas vezes.',
      objectives: [
        'Montar a recorrência de um problema de contagem (escada)',
        'Perceber subproblemas repetidos numa árvore de chamadas',
        'Aplicar memoização (de cima para baixo) e tabela (de baixo para cima)',
        'Reconhecer quando a programação dinâmica é a ferramenta certa',
      ],
      steps: [
        {
          title: 'Quantas maneiras de subir?',
          kind: 'problema',
          body: [
            'Uma escada tem 4 degraus e você sobe de **1 em 1 ou de 2 em 2**. De quantas maneiras diferentes você chega ao topo?',
            'Listando: 1+1+1+1, 1+1+2, 1+2+1, 2+1+1 e 2+2. São **5 maneiras**. Com 40 degraus, listar à mão é impossível; precisamos de uma regra.',
          ],
          visual: {
            type: 'table',
            columns: ['Maneira', 'Passos'],
            rows: [
              ['1+1+1+1', '4'],
              ['1+1+2', '3'],
              ['1+2+1', '3'],
              ['2+1+1', '3'],
              ['2+2', '2'],
            ],
            caption: '5 maneiras de subir 4 degraus.',
          },
        },
        {
          title: 'A recorrência',
          kind: 'conceito',
          body: [
            'Pense no **último passo**: ou veio de 1 degrau abaixo, ou de 2 abaixo. Logo, `f(n) = f(n−1) + f(n−2)`. Para 0 ou 1 degrau há uma maneira só.',
            'Dividimos o problema em subproblemas menores do mesmo tipo, como na recursão. É a mesma fórmula do Fibonacci.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: L('function f(n) {', '  if (n <= 1) return 1;', '  return f(n - 1) + f(n - 2);', '}'),
              python: L('def f(n):', '    if n <= 1:', '        return 1', '    return f(n - 1) + f(n - 2)'),
              java: L('static int f(int n) {', '  if (n <= 1) return 1;', '  return f(n - 1) + f(n - 2);', '}'),
              csharp: L('int f(int n) {', '  if (n <= 1) return 1;', '  return f(n - 1) + f(n - 2);', '}'),
            },
            highlight: { javascript: [3], python: [4], java: [3], csharp: [3] },
            note: 'f(0) = f(1) = 1, f(2) = 2, f(3) = 3, f(4) = 5.',
          },
          check: {
            type: 'numeric',
            prompt: 'Usando `f(n) = f(n−1) + f(n−2)` com f(0) = f(1) = 1, quanto vale f(5)?',
            answer: 8,
            explanation: 'f(2) = 2, f(3) = 3, f(4) = 5 e f(5) = f(4) + f(3) = 5 + 3 = 8 maneiras de subir 5 degraus.',
          },
        },
        {
          title: 'Trabalho repetido',
          kind: 'problema',
          body: [
            'Veja a árvore de chamadas de `f(4)`: são **9 chamadas**, e o `f(2)` aparece duas vezes, cada uma recalculando f(1) e f(0).',
            'Para n = 30, a versão ingênua faz **mais de 2,6 milhões de chamadas**, quase tudo repetido. O tempo cresce de forma exponencial.',
          ],
          visual: stairTree(true),
        },
        {
          title: 'Memoização',
          kind: 'exemplo',
          body: [
            '**Memoizar** é anotar numa tabela cada resultado ao calculá-lo. Antes de calcular `f(n)`, consulte a tabela: se já estiver lá, devolva na hora.',
            'Na foto, o f(4) pede o f(2) pela segunda vez. A tabela já tem {{js=`memo[2] = 2` | py=`memo[2] = 2` | java=`memo.get(2) = 2` | cs=`memo[2] = 2`}}, então a resposta vem sem nenhuma recursão nova.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Cada subproblema é resolvido uma única vez. Os demais pedidos só consultam a tabela.' },
          visual: {
            type: 'code',
            code: {
              javascript: L(
                'function f(n, memo = {}) {',
                '  if (n <= 1) return 1;',
                '  if (memo[n] !== undefined) return memo[n];',
                '  memo[n] = f(n - 1, memo) + f(n - 2, memo);',
                '  return memo[n];',
                '}',
              ),
              python: L(
                'def f(n, memo):',
                '    if n <= 1:',
                '        return 1',
                '    if n in memo:',
                '        return memo[n]',
                '    memo[n] = f(n - 1, memo) + f(n - 2, memo)',
                '    return memo[n]',
              ),
              java: L(
                'static int f(int n, Map<Integer, Integer> memo) {',
                '  if (n <= 1) return 1;',
                '  if (memo.containsKey(n)) return memo.get(n);',
                '  memo.put(n, f(n - 1, memo) + f(n - 2, memo));',
                '  return memo.get(n);',
                '}',
              ),
              csharp: L(
                'int f(int n, Dictionary<int, int> memo) {',
                '  if (n <= 1) return 1;',
                '  if (memo.ContainsKey(n)) return memo[n];',
                '  memo[n] = f(n - 1, memo) + f(n - 2, memo);',
                '  return memo[n];',
                '}',
              ),
            },
            highlight: { javascript: [3], python: [4, 5], java: [3], csharp: [3] },
            vars: {
              javascript: [
                { name: 'n', value: '2', changed: true },
                { name: 'memo', value: '{ 2: 2, 3: 3 }' },
                { name: 'resposta', value: '2 (já estava na tabela)' },
              ],
              python: [
                { name: 'n', value: '2', changed: true },
                { name: 'memo', value: '{2: 2, 3: 3}' },
                { name: 'resposta', value: '2 (já estava na tabela)' },
              ],
              java: [
                { name: 'n', value: '2', changed: true },
                { name: 'memo', value: '{2=2, 3=3}' },
                { name: 'resposta', value: '2 (já estava na tabela)' },
              ],
              csharp: [
                { name: 'n', value: '2', changed: true },
                { name: 'memo', value: '{2: 2, 3: 3}' },
                { name: 'resposta', value: '2 (já estava na tabela)' },
              ],
            },
          },
        },
        {
          title: 'Menos chamadas',
          kind: 'exemplo',
          body: [
            'Com memoização, a mesma árvore de `f(4)` fica com **7 chamadas**: o segundo `f(2)` (verde) é só uma consulta e não gera filhos.',
            'Em geral, a versão com memória faz cerca de 2n − 1 chamadas: o tempo cai de exponencial para **O(n)**, ao custo de guardar até n resultados.',
          ],
          visual: {
            type: 'tree',
            nodes: [
              { id: 'f4', label: 'f(4)' },
              { id: 'f3', label: 'f(3)', parent: 'f4' },
              { id: 'f2a', label: 'f(2)', parent: 'f3' },
              { id: 'f1a', label: 'f(1)', parent: 'f2a' },
              { id: 'f0a', label: 'f(0)', parent: 'f2a' },
              { id: 'f1b', label: 'f(1)', parent: 'f3' },
              { id: 'f2b', label: 'f(2)', parent: 'f4', state: 'match' },
            ],
            caption: 'Com memória: 7 chamadas. O f(2) da direita só consulta a tabela.',
          },
        },
        {
          title: 'De baixo para cima: tabela',
          kind: 'exemplo',
          body: [
            'Outro jeito é preencher a tabela **do menor para o maior**, sem recursão: `dp[0] = dp[1] = 1` e `dp[i] = dp[i−1] + dp[i−2]`.',
            'Um laço de n passos, O(n), sem risco de estouro de pilha. E como só os dois últimos valores importam, dá para guardar apenas duas variáveis (memória O(1)).',
          ],
          visual: {
            type: 'array',
            cells: [1, 1, 2, 3, 5].map((v, i) => ({ value: v, state: i === 4 ? ('active' as const) : ('done' as const) })),
            pointers: [{ index: 4, label: 'i' }],
            caption: 'dp[4] = dp[3] + dp[2] = 3 + 2 = 5.',
          },
        },
        {
          title: 'O ganho na prática',
          kind: 'pratica',
          body: [
            'Compare o número de chamadas. Para n = 30, o ingênuo faz mais de 2,6 milhões; o memoizado, 59. Mesma resposta, trabalho incomparável.',
            'Isso só funciona porque os subproblemas **se repetem** e o resultado de cada um depende só dos seus argumentos.',
          ],
          visual: {
            type: 'table',
            columns: ['n', 'Sem memória (chamadas)', 'Com memória (chamadas)'],
            rows: [
              ['4', '9', '7'],
              ['10', '177', '19'],
              ['30', '2.692.537', '59'],
            ],
            highlightCols: [2],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual a principal razão de a memoização acelerar tanto o cálculo de `f(n)`?',
            options: [
              'Troca a recursão por um laço, que é sempre mais rápido',
              'Evita refazer subproblemas iguais, resolvendo cada um uma só vez',
              'Reduz o tamanho de n',
            ],
            answer: 1,
            explanation: 'O que explode a versão ingênua é recalcular os mesmos f(k) milhares de vezes. Guardar cada resultado resolve cada subproblema uma vez, o que dá O(n) no lugar de exponencial.',
          },
        },
        {
          title: 'Quando usar',
          kind: 'resumo',
          body: [
            'Pense em **programação dinâmica** quando o problema pode ser resolvido combinando respostas de subproblemas menores **e** esses subproblemas se repetem. Se não se repetem, é divisão e conquista (como o merge sort).',
            'Receita: (1) defina o subproblema, (2) escreva a recorrência, (3) escolha os casos base, (4) guarde os resultados (memoização ou tabela).',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Divisão e conquista', points: ['Subproblemas independentes', 'Não se repetem', 'Ex.: merge sort'], tone: 'violet' },
            right: { title: 'Programação dinâmica', points: ['Subproblemas se repetem', 'Guarda resultados', 'Ex.: escada, troco mínimo'], tone: 'green' },
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: técnicas de algoritmos',
    intro: 'Dez questões sobre busca binária, ordenação, algoritmos gulosos e programação dinâmica. Acerte 70% ou mais para concluir a trilha de Algoritmos.',
    passPercent: 70,
    questions: [
      {
        type: 'numeric',
        prompt: 'Qual o número **máximo** de comparações da busca binária num array ordenado de 1.000 elementos? (Conte uma comparação por rodada, ou seja, por `meio` examinado.)',
        answer: 10,
        explanation: 'É ⌊log₂ 1000⌋ + 1 = 9 + 1 = 10. Cada comparação reduz o trecho pela metade: 1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1.',
      },
      {
        type: 'bugline',
        prompt: 'Esta busca binária pode ficar presa num laço infinito. Em qual linha está o bug?',
        code: {
          javascript: L(
            'function buscar(a, x) {',
            '  let lo = 0, hi = a.length - 1;',
            '  while (lo <= hi) {',
            '    const mid = Math.floor((lo + hi) / 2);',
            '    if (a[mid] === x) return mid;',
            '    if (a[mid] < x) lo = mid;',
            '    else hi = mid - 1;',
            '  }',
            '  return -1;',
            '}',
          ),
          python: L(
            'def buscar(a, x):',
            '    lo, hi = 0, len(a) - 1',
            '    while lo <= hi:',
            '        mid = (lo + hi) // 2',
            '        if a[mid] == x:',
            '            return mid',
            '        if a[mid] < x:',
            '            lo = mid',
            '        else:',
            '            hi = mid - 1',
            '    return -1',
          ),
          java: L(
            'static int buscar(int[] a, int x) {',
            '  int lo = 0, hi = a.length - 1;',
            '  while (lo <= hi) {',
            '    int mid = (lo + hi) / 2;',
            '    if (a[mid] == x) return mid;',
            '    if (a[mid] < x) lo = mid;',
            '    else hi = mid - 1;',
            '  }',
            '  return -1;',
            '}',
          ),
          csharp: L(
            'int buscar(int[] a, int x) {',
            '  int lo = 0, hi = a.Length - 1;',
            '  while (lo <= hi) {',
            '    int mid = (lo + hi) / 2;',
            '    if (a[mid] == x) return mid;',
            '    if (a[mid] < x) lo = mid;',
            '    else hi = mid - 1;',
            '  }',
            '  return -1;',
            '}',
          ),
        },
        answer: { javascript: 6, python: 8, java: 6, csharp: 6 },
        explanation: 'Como a[mid] já foi descartado, `lo` deve virar `mid + 1`. Com `lo = mid`, num array [1, 2] buscando o 2, lo e mid ficam em 0 para sempre e o laço nunca termina.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: {
          javascript: L(
            'const a = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91];',
            'let lo = 0, hi = a.length - 1;',
            'const meios = [];',
            'while (lo <= hi) {',
            '  const meio = Math.floor((lo + hi) / 2);',
            '  meios.push(meio);',
            '  if (a[meio] === 12) break;',
            '  if (a[meio] < 12) lo = meio + 1;',
            '  else hi = meio - 1;',
            '}',
            'console.log(meios.join(" "));',
          ),
          python: L(
            'a = [2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91]',
            'lo, hi = 0, len(a) - 1',
            'meios = []',
            'while lo <= hi:',
            '    meio = (lo + hi) // 2',
            '    meios.append(meio)',
            '    if a[meio] == 12:',
            '        break',
            '    if a[meio] < 12:',
            '        lo = meio + 1',
            '    else:',
            '        hi = meio - 1',
            'print(" ".join(map(str, meios)))',
          ),
          java: L(
            'int[] a = {2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91};',
            'int lo = 0, hi = a.length - 1;',
            'List<Integer> meios = new ArrayList<>();',
            'while (lo <= hi) {',
            '  int meio = (lo + hi) / 2;',
            '  meios.add(meio);',
            '  if (a[meio] == 12) break;',
            '  if (a[meio] < 12) lo = meio + 1;',
            '  else hi = meio - 1;',
            '}',
            'System.out.println(meios);',
          ),
          csharp: L(
            'int[] a = { 2, 5, 8, 12, 16, 23, 38, 45, 56, 72, 91 };',
            'int lo = 0, hi = a.Length - 1;',
            'List<int> meios = new List<int>();',
            'while (lo <= hi) {',
            '  int meio = (lo + hi) / 2;',
            '  meios.Add(meio);',
            '  if (a[meio] == 12) break;',
            '  if (a[meio] < 12) lo = meio + 1;',
            '  else hi = meio - 1;',
            '}',
            'Console.WriteLine(string.Join(" ", meios));',
          ),
        },
        answer: { javascript: '5 2 3', python: '5 2 3', java: '[5, 2, 3]', csharp: '5 2 3' },
        accept: ['5,2,3', '5, 2, 3', '[5, 2, 3]'],
        explanation: 'lo=0, hi=10: meio=5 (23 > 12) → hi=4. meio=2 (8 < 12) → lo=3. meio=3 (12): achou. Os meios visitados foram 5, 2 e 3.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é a complexidade de tempo do merge sort?',
        options: ['O(n²), como o bubble sort', 'O(n log n)', 'O(n)', 'O(log n)'],
        answer: 1,
        explanation: 'A divisão ao meio gera cerca de log₂ n níveis, e em cada nível intercalar todos os pedaços custa O(n): total O(n log n).',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve (uma única passada de bubble sort)?',
        code: {
          javascript: L(
            'const a = [4, 3, 2, 1];',
            'for (let i = 0; i < a.length - 1; i++) {',
            '  if (a[i] > a[i + 1]) {',
            '    [a[i], a[i + 1]] = [a[i + 1], a[i]];',
            '  }',
            '}',
            'console.log(a.join(","));',
          ),
          python: L(
            'a = [4, 3, 2, 1]',
            'for i in range(len(a) - 1):',
            '    if a[i] > a[i + 1]:',
            '        a[i], a[i + 1] = a[i + 1], a[i]',
            'print(",".join(map(str, a)))',
          ),
          java: L(
            'int[] a = {4, 3, 2, 1};',
            'for (int i = 0; i < a.length - 1; i++) {',
            '  if (a[i] > a[i + 1]) { int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; }',
            '}',
            'System.out.println(Arrays.toString(a));',
          ),
          csharp: L(
            'int[] a = { 4, 3, 2, 1 };',
            'for (int i = 0; i < a.Length - 1; i++) {',
            '  if (a[i] > a[i + 1]) {',
            '    (a[i], a[i + 1]) = (a[i + 1], a[i]);',
            '  }',
            '}',
            'Console.WriteLine(string.Join(",", a));',
          ),
        },
        answer: { javascript: '3,2,1,4', python: '3,2,1,4', java: '[3, 2, 1, 4]', csharp: '3,2,1,4' },
        accept: ['3, 2, 1, 4', '[3, 2, 1, 4]', '[3,2,1,4]', '3 2 1 4'],
        explanation: 'O 4 borbulha até o fim: [4,3,2,1] → [3,4,2,1] → [3,2,4,1] → [3,2,1,4]. Uma passada só fixa o maior no lugar; o resto ainda precisa de mais passadas.',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem as etapas do merge sort aplicado a um array.',
        items: [
          'Dividir o array ao meio',
          'Repetir a divisão até sobrarem pedaços de 1 elemento',
          'Intercalar pares de pedaços, mantendo cada resultado ordenado',
          'Repetir a intercalação até restar um único array ordenado',
        ],
        explanation: 'Primeiro tudo é dividido até o caso base (um elemento já está ordenado). Depois, de baixo para cima, cada par de pedaços ordenados é intercalado, até reconstruir o array inteiro.',
      },
      {
        type: 'mcq',
        prompt: 'Para encaixar o **maior número** de reuniões sem sobreposição numa sala, qual critério guloso é correto?',
        options: [
          'Pegar a reunião que começa mais cedo',
          'Pegar a reunião mais longa',
          'Pegar a reunião que termina primeiro entre as compatíveis',
          'Pegar a reunião mais curta',
        ],
        answer: 2,
        explanation: 'Terminar primeiro libera a sala o quanto antes e deixa o máximo de tempo para as próximas. Começar cedo ou pegar a mais longa pode prender a sala por horas e bloquear várias reuniões curtas; a mais curta falha se ela atravessar o intervalo de duas reuniões que caberiam juntas.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: {
          javascript: L(
            'const moedas = [4, 3, 1];',
            'let valor = 6;',
            'const usadas = [];',
            'for (const m of moedas) {',
            '  while (valor >= m) { usadas.push(m); valor -= m; }',
            '}',
            'console.log(usadas.join(","));',
          ),
          python: L(
            'moedas = [4, 3, 1]',
            'valor = 6',
            'usadas = []',
            'for m in moedas:',
            '    while valor >= m:',
            '        usadas.append(m)',
            '        valor -= m',
            'print(",".join(map(str, usadas)))',
          ),
          java: L(
            'int[] moedas = {4, 3, 1};',
            'int valor = 6;',
            'List<Integer> usadas = new ArrayList<>();',
            'for (int m : moedas) {',
            '  while (valor >= m) { usadas.add(m); valor -= m; }',
            '}',
            'System.out.println(usadas);',
          ),
          csharp: L(
            'int[] moedas = { 4, 3, 1 };',
            'int valor = 6;',
            'List<int> usadas = new List<int>();',
            'foreach (int m in moedas) {',
            '  while (valor >= m) { usadas.Add(m); valor -= m; }',
            '}',
            'Console.WriteLine(string.Join(",", usadas));',
          ),
        },
        answer: { javascript: '4,1,1', python: '4,1,1', java: '[4, 1, 1]', csharp: '4,1,1' },
        accept: ['4, 1, 1', '[4, 1, 1]', '[4,1,1]', '4 1 1'],
        explanation: 'Guloso: pega 4 (resta 2); o 3 não cabe; pega 1 e 1. Resultado: 4,1,1, ou seja, 3 moedas. A solução ótima (3 + 3) usa apenas 2: o guloso falhou neste conjunto de moedas.',
      },
      {
        type: 'numeric',
        prompt: 'De quantas maneiras é possível subir uma escada de **6 degraus**, dando passos de 1 ou de 2 degraus?',
        answer: 13,
        explanation: 'f(n) = f(n−1) + f(n−2) com f(0) = f(1) = 1: f(2) = 2, f(3) = 3, f(4) = 5, f(5) = 8, f(6) = 13.',
      },
      {
        type: 'multi',
        prompt: 'Marque o que **justifica** usar memoização (programação dinâmica) em uma função recursiva.',
        options: [
          'Os mesmos subproblemas são calculados várias vezes',
          'O resultado de cada subproblema depende apenas dos seus argumentos',
          'Cada subproblema aparece uma única vez na árvore de chamadas',
          'A entrada já vem ordenada',
        ],
        answers: [0, 1],
        explanation: 'Guardar resultados só vale se os subproblemas se repetem, e só é seguro se o resultado depende apenas dos argumentos. Se cada subproblema aparece uma vez (como no merge sort), não há o que reaproveitar; e ordenação da entrada não tem relação.',
      },
    ],
  },
};
