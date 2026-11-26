import type { ArrayRow, CellState, FlowVisual, Phase, TreeVisual } from '../types';

/** Junta linhas de código numa string. */
const L = (...linhas: string[]) => linhas.join('\n');

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Árvore de subconjuntos de {1,2,3}, na ordem em que o backtracking os gera. */
const arvoreSub = (feitos: string[], atual: string | undefined, caption: string): TreeVisual => {
  const nos: [string, string, string | undefined][] = [
    ['v', '{ }', undefined],
    ['1', '1', 'v'],
    ['12', '1,2', '1'],
    ['123', '1,2,3', '12'],
    ['13', '1,3', '1'],
    ['2', '2', 'v'],
    ['23', '2,3', '2'],
    ['3', '3', 'v'],
  ];
  return {
    type: 'tree',
    nodes: nos.map(([id, label, parent]) => ({
      id,
      label,
      parent,
      state: (id === atual ? 'active' : feitos.includes(id) ? 'done' : undefined) as CellState | undefined,
    })),
    caption,
  };
};

/** Tabuleiro 4x4 como tabela. `col[l]` = coluna da rainha na linha l; `marcas` = casas atacadas. */
const tabuleiro = (col: number[], marcas: [number, number][], destaque: number[], caption: string) => ({
  type: 'table' as const,
  columns: ['c0', 'c1', 'c2', 'c3'],
  rows: [0, 1, 2, 3].map((l) =>
    [0, 1, 2, 3].map((c) => (col[l] === c ? 'R' : marcas.some(([ml, mc]) => ml === l && mc === c) ? 'x' : '·')),
  ),
  highlightRows: destaque,
  caption,
});

const itens = [
  ['1', '2', '3'],
  ['2', '3', '4'],
  ['3', '4', '5'],
  ['4', '5', '6'],
];
const dpMochila = [
  ['0', '0', '0', '0', '0', '0'],
  ['0', '0', '3', '3', '3', '3'],
  ['0', '0', '3', '4', '4', '7'],
  ['0', '0', '3', '4', '5', '7'],
  ['0', '0', '3', '4', '5', '7'],
];

/** Tabela da mochila com `linhas` preenchidas (as demais mostram "?"). */
const mochila = (linhas: number, caption: string, destaque: number[] = []) => ({
  type: 'table' as const,
  columns: ['i \\ w', '0', '1', '2', '3', '4', '5'],
  rows: dpMochila.map((r, i) => [`i=${i}`, ...(i < linhas ? r : r.map(() => '?'))]),
  highlightRows: destaque,
  caption,
});

const dpLcs = [
  ['0', '0', '0', '0', '0'],
  ['0', '1', '1', '1', '1'],
  ['0', '1', '2', '2', '2'],
  ['0', '1', '2', '2', '2'],
  ['0', '1', '2', '2', '3'],
];

/** Cada bit da string como célula (MSB primeiro). */
const bits = (valor: number, largura: number, destaque: number[] = []): ArrayRow['cells'] =>
  valor
    .toString(2)
    .padStart(largura, '0')
    .split('')
    .map((b, i) => ({ value: b, state: (destaque.includes(i) ? 'active' : b === '1' ? 'done' : 'default') as CellState }));

const fluxo = (ativos: string[]): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'entender', label: '1. Entender', x: 15, y: 28, kind: 'box' },
    { id: 'bruta', label: '2. Força bruta', x: 50, y: 28, kind: 'box' },
    { id: 'gargalo', label: '3. Achar o gargalo', x: 85, y: 28, kind: 'box' },
    { id: 'padrao', label: '4. Reconhecer padrão', x: 85, y: 72, kind: 'box' },
    { id: 'otimizar', label: '5. Otimizar', x: 50, y: 72, kind: 'box' },
    { id: 'testar', label: '6. Testar', x: 15, y: 72, kind: 'box' },
  ],
  edges: [
    { from: 'entender', to: 'bruta' },
    { from: 'bruta', to: 'gargalo' },
    { from: 'gargalo', to: 'padrao' },
    { from: 'padrao', to: 'otimizar' },
    { from: 'otimizar', to: 'testar' },
  ],
  activeNodes: ativos,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'algoritmos-f8',
  title: 'Técnicas avançadas',
  summary: 'Backtracking, programação dinâmica em duas dimensões, manipulação de bits e um método para atacar problemas difíceis.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'algoritmos-backtracking',
      title: 'Backtracking',
      minutes: 14,
      level: 'Avançado',
      summary: 'Explorar todas as possibilidades por tentativa e desfazer, podando os caminhos sem saída.',
      objectives: [
        'Aplicar o molde escolher, explorar, desfazer',
        'Gerar subconjuntos e permutações',
        'Usar poda para descartar ramos inúteis (N-rainhas)',
        'Estimar o custo exponencial e fatorial',
      ],
      steps: [
        {
          title: 'Todas as possibilidades',
          kind: 'problema',
          body: [
            'Como listar **todos os subconjuntos** de `{1, 2, 3}`? Ou todas as formas de pôr 4 rainhas num tabuleiro sem que se ataquem? Quando não existe uma fórmula esperta, tentamos todas as escolhas de forma organizada.',
            'O **backtracking** (retrocesso) constrói a resposta peça por peça. Se um caminho dá errado ou termina, ele **volta atrás** e tenta outra opção.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Backtracking é uma busca em profundidade numa árvore de decisões: escolher, explorar, desfazer.' },
          visual: arvoreSub([], undefined, 'Árvore de decisões: cada nó é um subconjunto; filhos acrescentam um elemento maior.'),
        },
        {
          title: 'Escolher, explorar, desfazer',
          kind: 'conceito',
          body: [
            'Mantemos um `atual` que cresce e encolhe. A cada passo: **escolhe** um elemento (`push`), **explora** o que vem depois (recursão) e **desfaz** a escolha (`pop`) para testar o próximo.',
            'Registramos o `atual` em cada nó visitado. A ordem em que os subconjuntos saem é a da busca em profundidade da árvore.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function subconjuntos(a) {',
              '  const res = [];',
              '  const atual = [];',
              '  function ir(inicio) {',
              '    res.push([...atual]);',
              '    for (let i = inicio; i < a.length; i++) {',
              '      atual.push(a[i]);',
              '      ir(i + 1);',
              '      atual.pop();',
              '    }',
              '  }',
              '  ir(0);',
              '  return res;',
              '}',
            ),
            highlight: [7],
            vars: [
              { name: 'atual', value: '[1, 2]', changed: true },
              { name: 'i', value: '1' },
              { name: 'res', value: '[], [1]' },
            ],
            note: 'Escolheu o 2 depois do 1; a chamada ir(2) vai registrar [1, 2].',
          },
        },
        {
          title: 'Percorrendo a árvore',
          kind: 'exemplo',
          body: [
            'A busca registra `{ }`, depois `1`, depois `1,2`, depois `1,2,3`. Sem mais elementos, **desfaz** o 3, volta ao `1,2`, desfaz o 2 e tenta o 3: `1,3`.',
            'Resultado completo: `[]`, `[1]`, `[1,2]`, `[1,2,3]`, `[1,3]`, `[2]`, `[2,3]`, `[3]`. São 2³ = **8** subconjuntos.',
          ],
          visual: arvoreSub(['v', '1', '12', '123'], '13', 'Voltou ao nó 1 e escolheu o 3: registra { 1, 3 }.'),
          check: {
            type: 'numeric',
            prompt: 'Quantos subconjuntos (incluindo o vazio) tem um conjunto com 4 elementos?',
            answer: 16,
            explanation: 'Cada elemento está dentro ou fora do subconjunto: 2 escolhas para cada um. 2 × 2 × 2 × 2 = 2⁴ = 16.',
          },
        },
        {
          title: 'Permutações',
          kind: 'exemplo',
          body: [
            'Para permutações (todas as ordens), a escolha é "qual elemento ainda não usado vem agora". Um vetor `usado` impede repetir. Só registramos quando `atual` tem o tamanho completo.',
            'Para `[1, 2, 3]` saem 3! = **6** permutações: 123, 132, 213, 231, 312, 321.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function permutacoes(a) {',
              '  const res = [], atual = [];',
              '  const usado = new Array(a.length).fill(false);',
              '  function ir() {',
              '    if (atual.length === a.length) {',
              '      res.push([...atual]);',
              '      return;',
              '    }',
              '    for (let i = 0; i < a.length; i++) {',
              '      if (usado[i]) continue;',
              '      usado[i] = true; atual.push(a[i]);',
              '      ir();',
              '      atual.pop(); usado[i] = false;',
              '    }',
              '  }',
              '  ir();',
              '  return res;',
              '}',
            ),
            highlight: [11, 13],
            note: 'Escolher marca usado e empilha; desfazer desmarca e desempilha.',
          },
        },
        {
          title: 'N-rainhas: o problema',
          kind: 'problema',
          body: [
            'Posicione 4 rainhas num tabuleiro 4×4 sem que duas estejam na mesma **linha, coluna ou diagonal**. Colocamos **uma rainha por linha** e escolhemos a coluna.',
            'A grande vantagem do backtracking: **poda**. Se uma casa já é atacada, nem exploramos o que viria depois dela. Colocamos uma rainha em (linha 0, coluna 0) e uma em (linha 1, coluna 2).',
          ],
          visual: tabuleiro([0, 2], [], [1], 'R = rainha. Duas colocadas; a linha 2 ainda está vazia.'),
        },
        {
          title: 'Beco sem saída: desfazer',
          kind: 'exemplo',
          body: [
            'Na linha 2, a coluna 0 é atacada pela rainha da coluna 0; a coluna 1 pela diagonal de (1,2); a coluna 2 pela coluna; a coluna 3 pela diagonal de (1,2). **Nenhuma casa serve.**',
            'O algoritmo **volta**: tira a rainha da linha 1 e tenta a próxima coluna. Depois de esgotar tudo com a primeira rainha em c0, a primeira rainha passa para c1.',
          ],
          visual: tabuleiro([0, 2], [[2, 0], [2, 1], [2, 2], [2, 3]], [2], 'x = casas atacadas na linha 2. Beco sem saída: desfaz a rainha da linha 1.'),
          check: {
            type: 'mcq',
            prompt: 'O que o backtracking faz ao encontrar uma linha em que nenhuma coluna é segura?',
            options: [
              'Termina o programa sem resposta',
              'Coloca a rainha numa casa atacada mesmo assim',
              'Desfaz a última escolha e tenta outra opção na linha anterior',
              'Recomeça tudo do zero com o tabuleiro vazio',
            ],
            answer: 2,
            explanation: 'Retroceder é o coração do método: a última decisão é desfeita e testamos a próxima alternativa. Só quando todas as alternativas de um nível se esgotam voltamos mais um nível.',
          },
        },
        {
          title: 'A solução e o código',
          kind: 'exemplo',
          body: [
            'Com a rainha da linha 0 na coluna 1, a busca acha a primeira solução: colunas **[1, 3, 0, 2]** (uma rainha por linha). A outra, espelhada, é [2, 0, 3, 1]: o 4×4 tem exatamente **2 soluções**.',
            'A função `seguro` confere colunas e diagonais só das linhas anteriores. O `continue` é a poda: casa atacada, nem entra na recursão.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function rainhas(n) {',
              '  const col = []; let total = 0;',
              '  const seguro = (l, c) => {',
              '    for (let k = 0; k < l; k++)',
              '      if (col[k] === c || Math.abs(col[k] - c) === l - k)',
              '        return false;',
              '    return true;',
              '  };',
              '  function ir(l) {',
              '    if (l === n) { total++; return; }',
              '    for (let c = 0; c < n; c++) {',
              '      if (!seguro(l, c)) continue;',
              '      col[l] = c;',
              '      ir(l + 1);',
              '    }',
              '  }',
              '  ir(0); return total;',
              '}',
            ),
            highlight: [12],
            vars: [
              { name: 'n', value: '4' },
              { name: 'resultado', value: '2 soluções' },
            ],
            note: 'seguro(l, c) olha só as linhas anteriores. O continue é a poda.',
          },
        },
        {
          title: 'O custo e quando usar',
          kind: 'pratica',
          body: [
            'Backtracking é **exponencial** (ou fatorial) no pior caso: subconjuntos custam O(2ⁿ), permutações O(n!). Funciona para n pequeno (até uns 20 em subconjuntos, uns 10 em permutações) e a poda decide o tempo real.',
            'Use quando precisar de **todas** as soluções ou da primeira que satisfaz restrições. Se subproblemas se repetem, a programação dinâmica (próxima lição) costuma ser melhor.',
          ],
          visual: {
            type: 'table',
            columns: ['n', '2ⁿ (subconjuntos)', 'n! (permutações)'],
            rows: [
              ['5', '32', '120'],
              ['10', '1.024', '3.628.800'],
              ['20', '1.048.576', '≈ 2,4 × 10¹⁸'],
            ],
            highlightCols: [2],
          },
          check: {
            type: 'mcq',
            prompt: 'Quantas permutações têm 5 elementos distintos?',
            options: ['25', '32', '60', '120'],
            answer: 3,
            explanation: '5! = 5 × 4 × 3 × 2 × 1 = 120. A primeira posição tem 5 escolhas, a segunda 4, e assim por diante.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'algoritmos-pd-2d',
      title: 'Programação dinâmica em duas dimensões',
      minutes: 15,
      level: 'Avançado',
      summary: 'Tabelas com duas variáveis de estado: a mochila 0/1 e a maior subsequência comum.',
      objectives: [
        'Definir o estado e a recorrência de uma tabela 2D',
        'Preencher a tabela da mochila 0/1 à mão',
        'Resolver a maior subsequência comum (LCS) de duas strings',
        'Calcular o custo O(n · W) e O(n · m)',
      ],
      steps: [
        {
          title: 'A mochila',
          kind: 'problema',
          body: [
            'Você tem uma mochila que aguenta **peso 5** e quatro itens, cada um com peso e valor, que podem ser levados **inteiros ou deixados** (0/1). Qual o maior valor total?',
            'Testar todos os subconjuntos custa 2ⁿ. Mas as decisões se repetem: "com os 2 primeiros itens e capacidade 3" aparece em muitos caminhos. Guardamos as respostas numa tabela.',
          ],
          visual: {
            type: 'table',
            columns: ['Item', 'Peso', 'Valor'],
            rows: itens,
            caption: 'Capacidade da mochila: 5.',
          },
        },
        {
          title: 'O estado e a recorrência',
          kind: 'conceito',
          body: [
            'Definimos `dp[i][w]` = **maior valor** usando só os `i` primeiros itens com capacidade `w`. Para o item `i`, há duas opções: **não levar** (`dp[i-1][w]`) ou **levar** (`dp[i-1][w - peso] + valor`, se couber). Tomamos o maior.',
            'A linha `i = 0` (nenhum item) vale 0 em toda capacidade. As demais dependem só da linha de cima.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'dp[i][w] = max(não levar o item i, levar o item i). Cada célula usa células já calculadas.' },
          visual: mochila(1, 'Linha 0 pronta: sem itens, valor 0.', [0]),
        },
        {
          title: 'Preenchendo as linhas 1 e 2',
          kind: 'exemplo',
          body: [
            'Item 1 (peso 2, valor 3): só cabe a partir de w = 2, então a linha fica `0 0 3 3 3 3`.',
            'Item 2 (peso 3, valor 4): em w = 5 temos `max(dp[1][5] = 3, dp[1][2] + 4 = 3 + 4 = 7) = 7`: levar os itens 1 e 2. Linha 2: `0 0 3 4 4 7`.',
          ],
          visual: mochila(3, 'Linhas 0 a 2 prontas. Repare no 7 em dp[2][5].', [2]),
          check: {
            type: 'numeric',
            prompt: 'Qual é o valor de `dp[2][3]` (itens 1 e 2, capacidade 3)?',
            answer: 4,
            explanation: 'Capacidade 3 comporta só um dos dois itens (2 + 3 = 5 > 3). O melhor é o item 2 sozinho (valor 4) contra o item 1 (valor 3): max(dp[1][3] = 3, dp[1][0] + 4 = 4) = 4.',
          },
        },
        {
          title: 'Completando a tabela',
          kind: 'exemplo',
          body: [
            'Item 3 (peso 4, valor 5): em w = 4, `max(4, dp[2][0] + 5 = 5) = 5`; em w = 5, `max(7, dp[2][1] + 5 = 5) = 7`. Item 4 (peso 5, valor 6): em w = 5, `max(7, dp[3][0] + 6 = 6) = 7`.',
            'A resposta está no canto: `dp[4][5] = 7`, levando os itens 1 e 2 (peso 2 + 3 = 5; valor 3 + 4 = 7).',
          ],
          visual: mochila(5, 'Tabela completa. Resposta: dp[4][5] = 7.', [4]),
        },
        {
          title: 'O código da mochila',
          kind: 'conceito',
          body: [
            'Duas voltas: itens e capacidades. Cada célula é O(1), então o custo é **O(n · W)** de tempo e memória (n itens, capacidade W). Repare: depende do **valor** de W, não só do tamanho da entrada.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function mochila(itens, W) {',
              '  const n = itens.length;',
              '  const dp = Array.from({ length: n + 1 },',
              '    () => new Array(W + 1).fill(0));',
              '  for (let i = 1; i <= n; i++) {',
              '    const [peso, valor] = itens[i - 1];',
              '    for (let w = 0; w <= W; w++) {',
              '      dp[i][w] = dp[i - 1][w];',
              '      if (w >= peso)',
              '        dp[i][w] = Math.max(dp[i][w],',
              '          dp[i - 1][w - peso] + valor);',
              '    }',
              '  }',
              '  return dp[n][W];',
              '}',
            ),
            highlight: [10, 11],
            vars: [
              { name: 'i', value: '2' },
              { name: 'w', value: '5' },
              { name: 'dp[2][5]', value: '7', changed: true },
            ],
          },
        },
        {
          title: 'Maior subsequência comum',
          kind: 'conceito',
          body: [
            'Uma **subsequência** mantém a ordem, mas pode pular letras. A maior subsequência comum de `CASA` e `CAMA` é `CAA` (tamanho 3). Defina `dp[i][j]` como a resposta para os `i` primeiros caracteres de `s` e os `j` primeiros de `t`.',
            'Se `s[i-1] === t[j-1]`, a letra faz parte: `dp[i-1][j-1] + 1`. Senão, descartamos uma das duas: `max(dp[i-1][j], dp[i][j-1])`.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function lcs(s, t) {',
              '  const dp = Array.from({ length: s.length + 1 },',
              '    () => new Array(t.length + 1).fill(0));',
              '  for (let i = 1; i <= s.length; i++)',
              '    for (let j = 1; j <= t.length; j++)',
              '      dp[i][j] = s[i - 1] === t[j - 1]',
              '        ? dp[i - 1][j - 1] + 1',
              '        : Math.max(dp[i - 1][j], dp[i][j - 1]);',
              '  return dp[s.length][t.length];',
              '}',
            ),
            highlight: [6, 7, 8],
          },
        },
        {
          title: 'A tabela da LCS',
          kind: 'pratica',
          body: [
            'Para `CASA` (linhas) e `CAMA` (colunas), cada célula olha o vizinho de cima, o da esquerda e a diagonal. O canto inferior direito, `dp[4][4] = 3`, é a resposta.',
            'O custo é **O(n · m)** (tamanho de cada string). Compare com testar todas as subsequências de uma string: 2ⁿ.',
          ],
          visual: {
            type: 'table',
            columns: ['', '∅', 'C', 'A', 'M', 'A'],
            rows: dpLcs.map((r, i) => [['∅', 'C', 'A', 'S', 'A'][i], ...r]),
            highlightRows: [4],
            caption: 'dp[4][4] = 3. A última A casa com a última A: diagonal + 1.',
          },
          check: {
            type: 'mcq',
            prompt: 'Na tabela da LCS, quando `s[i-1] === t[j-1]`, qual é o valor de `dp[i][j]`?',
            options: ['max(dp[i-1][j], dp[i][j-1])', 'dp[i-1][j-1] + 1', 'dp[i][j-1] + 1', 'dp[i-1][j] + dp[i][j-1]'],
            answer: 1,
            explanation: 'Se as letras são iguais, ela entra na subsequência comum, que ganha +1 em cima da melhor resposta sem essas duas letras (a diagonal).',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'PD em duas dimensões: defina o **estado** (duas variáveis), a **recorrência** (em termos de células já calculadas) e a **ordem de preenchimento**. A resposta fica na célula final.',
            'Mochila 0/1: O(n · W). LCS: O(n · m). Ambas trocam o tempo exponencial de testar tudo por memória de tabela.',
          ],
          visual: {
            type: 'table',
            columns: ['Problema', 'Estado', 'Custo'],
            rows: [
              ['Mochila 0/1', 'dp[i][w]: i itens, capacidade w', 'O(n · W)'],
              ['LCS', 'dp[i][j]: i letras de s, j de t', 'O(n · m)'],
              ['Força bruta', 'testar todos os subconjuntos', 'O(2ⁿ)'],
            ],
            highlightRows: [0, 1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'algoritmos-bits',
      title: 'Manipulação de bits',
      minutes: 12,
      level: 'Avançado',
      summary: 'Operar direto nos bits de um número: máscaras, deslocamentos e truques do XOR.',
      objectives: [
        'Ler um número como uma fileira de bits',
        'Usar AND, OR, XOR e deslocamentos',
        'Testar, ligar, desligar e inverter um bit com máscara',
        'Aplicar n & (n - 1), XOR e máscaras de subconjuntos',
      ],
      steps: [
        {
          title: 'Números como fileiras de bits',
          kind: 'problema',
          body: [
            'Todo inteiro é guardado como uma sequência de bits. O número **12** é `00001100`: bits ligados nas posições de valor 8 e 4 (8 + 4 = 12).',
            'Mexer direto nesses bits é muito rápido (uma instrução da CPU) e permite truques: guardar um conjunto de opções num único número ou achar o item único numa lista.',
          ],
          visual: {
            type: 'array',
            cells: bits(12, 8),
            pointers: [
              { index: 4, label: '8' },
              { index: 5, label: '4' },
            ],
            caption: '12 = 00001100 (os bits ligados valem 8 e 4).',
          },
        },
        {
          title: 'AND, OR e XOR',
          kind: 'conceito',
          body: [
            '`&` (AND) liga o bit só se **os dois** estão ligados. `|` (OR) liga se **pelo menos um** está. `^` (XOR) liga se **só um** deles está.',
            'Com 12 (`1100`) e 10 (`1010`): `12 & 10 = 1000 = 8`, `12 | 10 = 1110 = 14`, `12 ^ 10 = 0110 = 6`.',
          ],
          visual: {
            type: 'array',
            cells: bits(12, 4),
            rows: [
              { label: '10', cells: bits(10, 4) },
              { label: 'AND', cells: bits(8, 4) },
              { label: 'OR', cells: bits(14, 4) },
              { label: 'XOR', cells: bits(6, 4) },
            ],
            caption: 'Linha de cima: 12. Depois, 10 e o resultado de cada operação.',
          },
          check: {
            type: 'numeric',
            prompt: 'Quanto vale `12 ^ 10` (XOR)?',
            answer: 6,
            explanation: '12 = 1100 e 10 = 1010. O XOR liga o bit quando eles diferem: 0110, que é 6.',
          },
        },
        {
          title: 'Deslocamentos',
          kind: 'conceito',
          body: [
            '`x << k` desloca os bits para a esquerda k casas: equivale a multiplicar por 2ᵏ. `x >> k` desloca para a direita: divisão inteira por 2ᵏ.',
            '`1 << i` cria uma **máscara** com só o bit `i` ligado: `1 << 3 = 8`. Ela é a ferramenta de quase todos os truques seguintes.',
          ],
          visual: {
            type: 'array',
            cells: bits(5, 8),
            rows: [
              { label: '5 << 1', cells: bits(10, 8) },
              { label: '5 << 2', cells: bits(20, 8) },
              { label: '1 << 3', cells: bits(8, 8) },
            ],
            caption: '5 = 00000101. Cada << dobra o valor.',
          },
        },
        {
          title: 'Testar, ligar, desligar, inverter',
          kind: 'exemplo',
          body: [
            'Com a máscara `m = 1 << i`: **testar** o bit i é `(x >> i) & 1` (ou `x & m`). **Ligar**: `x | m`. **Desligar**: `x & ~m`. **Inverter**: `x ^ m`.',
            'Exemplos com x = 12 (`1100`): testar o bit 2 dá 1; ligar o bit 0 dá 13; desligar o bit 2 dá 8; inverter o bit 3 dá 4.',
          ],
          visual: {
            type: 'table',
            columns: ['Operação', 'Expressão', 'Resultado'],
            rows: [
              ['Testar bit 2', '(12 >> 2) & 1', '1'],
              ['Ligar bit 0', '12 | (1 << 0)', '13'],
              ['Desligar bit 2', '12 & ~(1 << 2)', '8'],
              ['Inverter bit 3', '12 ^ (1 << 3)', '4'],
            ],
          },
          check: {
            type: 'numeric',
            prompt: 'Quanto vale `12 | (1 << 0)`, isto é, ligar o bit 0 de 12?',
            answer: 13,
            explanation: '12 = 1100. A máscara 1 << 0 = 0001. O OR liga o bit mais baixo: 1101 = 13.',
          },
        },
        {
          title: 'n & (n − 1): apagar o último bit',
          kind: 'conceito',
          body: [
            '`n & (n - 1)` **desliga o bit 1 mais baixo** de n. Com 12 (`1100`) e 11 (`1011`): resultado `1000` = 8.',
            'Dois usos: **contar bits ligados** (repetir até zerar, uma volta por bit) e testar **potência de 2** (só um bit ligado: `n > 0 && (n & (n - 1)) === 0`).',
          ],
          callout: { label: 'REPARE', text: 'A contagem custa uma volta por bit ligado, não por bit do número.' },
          visual: {
            type: 'array',
            cells: bits(12, 4),
            rows: [
              { label: '11', cells: bits(11, 4) },
              { label: 'AND', cells: bits(8, 4) },
            ],
            caption: '12 & 11 = 8: o bit mais baixo ligado (valor 4) foi apagado.',
          },
          check: {
            type: 'mcq',
            prompt: 'Qual destes números NÃO é potência de 2? (Teste: `n > 0 && (n & (n - 1)) === 0`.)',
            options: ['64', '1', '12', '1024'],
            answer: 2,
            explanation: '12 = 1100 tem dois bits ligados: 12 & 11 = 8, diferente de 0. Os outros têm um único bit ligado.',
          },
        },
        {
          title: 'XOR: o número que sobra',
          kind: 'exemplo',
          body: [
            'XOR tem duas propriedades: `a ^ a = 0` e `a ^ 0 = a`, além de ser comutativo. Em `[4, 1, 2, 1, 2]`, onde todos aparecem duas vezes menos um, o XOR de tudo faz os pares se anularem.',
            'Acumulando: 0 ^ 4 = 4, 4 ^ 1 = 5, 5 ^ 2 = 7, 7 ^ 1 = 6, 6 ^ 2 = **4**. Tempo O(n), memória O(1), sem mapa.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function unico(a) {',
              '  let x = 0;',
              '  for (const v of a) x ^= v;',
              '  return x;',
              '}',
              'console.log(unico([4, 1, 2, 1, 2]));',
            ),
            highlight: [3],
            vars: [
              { name: 'v', value: '2' },
              { name: 'x', value: '4', changed: true },
            ],
            output: ['4'],
            note: 'Último passo: 6 ^ 2 = 4. Os pares 1-1 e 2-2 se cancelaram.',
          },
        },
        {
          title: 'Máscaras como subconjuntos',
          kind: 'exemplo',
          body: [
            'Um número de n bits representa um **subconjunto** de n elementos: o bit i ligado significa "o elemento i está dentro". Percorrer `0 ... 2ⁿ - 1` gera todos os subconjuntos sem recursão.',
            'Com {1, 2, 3}: máscara 5 = `101` = {1, 3}; máscara 7 = `111` = {1, 2, 3}. É a versão iterativa da lição de backtracking.',
          ],
          visual: {
            type: 'table',
            columns: ['Máscara', 'Binário', 'Subconjunto'],
            rows: [
              ['0', '000', '{ }'],
              ['1', '001', '{1}'],
              ['2', '010', '{2}'],
              ['3', '011', '{1, 2}'],
              ['4', '100', '{3}'],
              ['5', '101', '{1, 3}'],
              ['6', '110', '{2, 3}'],
              ['7', '111', '{1, 2, 3}'],
            ],
            highlightRows: [5],
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Máscara `1 << i`: testar com `&`, ligar com `|`, desligar com `& ~`, inverter com `^`. `n & (n - 1)` apaga o bit mais baixo; XOR cancela pares; máscaras de 0 a 2ⁿ - 1 enumeram subconjuntos.',
            'Cuidado: em JavaScript os operadores de bits trabalham com **32 bits com sinal**; para números enormes use `BigInt`.',
          ],
          visual: {
            type: 'table',
            columns: ['Truque', 'Expressão'],
            rows: [
              ['Testar bit i', '(x >> i) & 1'],
              ['Apagar bit mais baixo', 'x & (x - 1)'],
              ['Potência de 2', 'x > 0 && (x & (x - 1)) === 0'],
              ['Elemento único', 'XOR de todos'],
            ],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'algoritmos-atacar-problemas',
      title: 'Como atacar um problema difícil',
      minutes: 13,
      level: 'Avançado',
      summary: 'Um método em seis passos: entender, força bruta, gargalo, padrão, otimizar e testar.',
      objectives: [
        'Seguir um roteiro em vez de travar diante de um problema novo',
        'Começar pela força bruta e medir seu custo',
        'Usar as restrições do enunciado para escolher a complexidade alvo',
        'Mapear sinais do problema a técnicas conhecidas',
      ],
      steps: [
        {
          title: 'Um problema novo',
          kind: 'problema',
          body: [
            'Enunciado: dado um array de números e um alvo, devolva os **índices de dois números** que somam o alvo. Entrada `[3, 8, 5, 2]` e alvo `7`: resposta `[2, 3]` (5 + 2).',
            'Antes de qualquer código: leia de novo, escreva **exemplos próprios** e liste casos de borda (array vazio, números repetidos, nenhuma resposta). Perguntar "o que é `n`?" também importa.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Entender o problema vale mais que o primeiro código: exemplos e restrições dizem quão rápido o algoritmo precisa ser.' },
          visual: fluxo(['entender']),
        },
        {
          title: 'Força bruta primeiro',
          kind: 'exemplo',
          body: [
            'A solução óbvia testa **todos os pares**. É simples, quase impossível de errar e já serve como **referência** para conferir versões mais espertas.',
            'Duas voltas aninhadas: custo **O(n²)**. Se n for pequeno, pode ser suficiente.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function duasSomas(a, alvo) {',
              '  for (let i = 0; i < a.length; i++)',
              '    for (let j = i + 1; j < a.length; j++)',
              '      if (a[i] + a[j] === alvo) return [i, j];',
              '  return null;',
              '}',
            ),
            highlight: [4],
            note: 'Testa todos os pares (i, j) com i < j. O(n²).',
          },
        },
        {
          title: 'Onde está o gargalo?',
          kind: 'conceito',
          body: [
            'Use o tamanho de `n` do enunciado. Como regra aproximada, um computador faz uns 10⁸ passos simples por segundo. Se `n` chega a 100.000, o O(n²) são 10¹⁰ passos: cerca de 100 segundos.',
            'Onde dói? Para cada `a[i]`, a segunda volta **procura** o valor `alvo - a[i]` varrendo o array: uma busca linear repetida.',
          ],
          visual: {
            type: 'table',
            columns: ['Tamanho de n', 'Complexidade que costuma caber'],
            rows: [
              ['até ~20', 'O(2ⁿ) ou O(n!), backtracking'],
              ['até ~5.000', 'O(n²)'],
              ['até ~100.000', 'O(n log n)'],
              ['1.000.000 ou mais', 'O(n) ou O(log n)'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'Reconhecer o padrão',
          kind: 'conceito',
          body: [
            'A pergunta "esse valor já apareceu?" pede uma **busca rápida por valor**: um mapa (hash) responde em O(1) em média. Reconhecer esse tipo de sinal é meia solução.',
            'A tabela lista sinais comuns e a técnica que normalmente resolve, todas vistas neste curso.',
          ],
          visual: {
            type: 'table',
            columns: ['Sinal no problema', 'Técnica'],
            rows: [
              ['Procurar valor/complemento rápido', 'mapa (hash)'],
              ['Trecho contíguo de tamanho k', 'janela deslizante'],
              ['Muitas somas de intervalo', 'somas de prefixo'],
              ['Próximo maior/menor', 'pilha monotônica'],
              ['Dados ordenados, achar algo', 'busca binária'],
              ['Menor custo com pesos', 'Dijkstra'],
              ['Todas as combinações', 'backtracking'],
              ['Subproblemas repetidos', 'programação dinâmica'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Otimizar com o padrão',
          kind: 'exemplo',
          body: [
            'Percorremos o array uma vez. Para cada `a[i]`, calculamos o que **falta** (`alvo - a[i]`) e olhamos no mapa dos valores **já vistos**. Se está lá, achamos o par; senão, guardamos `a[i]`.',
            'Custo **O(n)** de tempo e O(n) de memória: trocamos espaço por tempo.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function duasSomas(a, alvo) {',
              '  const visto = new Map();',
              '  for (let i = 0; i < a.length; i++) {',
              '    const falta = alvo - a[i];',
              '    if (visto.has(falta))',
              '      return [visto.get(falta), i];',
              '    visto.set(a[i], i);',
              '  }',
              '  return null;',
              '}',
            ),
            highlight: [5, 6],
            note: 'Cada elemento é lido uma vez; o mapa responde em O(1) em média.',
          },
        },
        {
          title: 'Rastrear no exemplo',
          kind: 'pratica',
          body: [
            'Com `[3, 8, 5, 2]` e alvo 7: em `i = 0` (3) falta 4, não está; guarda 3. `i = 1` (8) falta -1; guarda 8. `i = 2` (5) falta 2; guarda 5.',
            'Em `i = 3` (2) falta **5**, que o mapa guardou no índice 2: resposta `[2, 3]`.',
          ],
          visual: {
            type: 'array',
            cells: [3, 8, 5, 2].map((value, i) => ({ value, state: (i === 3 ? 'active' : i === 2 ? 'match' : 'done') as CellState })),
            pointers: [{ index: 3, label: 'i' }],
            rows: [{ label: 'visto', cells: [3, 8, 5].map((value) => ({ value, state: 'done' as CellState })) }],
            caption: 'Em i = 3: falta 5, e o 5 está no mapa (índice 2).',
          },
          check: {
            type: 'mcq',
            prompt: 'Com `[1, 4, 6, 9]` e alvo 10, qual par (índices) a versão com mapa devolve?',
            options: ['[0, 3]', '[1, 2]', '[0, 1]', '[2, 3]'],
            answer: 1,
            explanation: 'i = 0: guarda 1 (falta 9). i = 1: falta 6, não há; guarda 4. i = 2 (valor 6): falta 4, que o mapa guardou no índice 1. Resposta [1, 2]. O par (1, 9) também soma 10, mas o algoritmo para no primeiro complemento encontrado.',
          },
        },
        {
          title: 'Testar antes de confiar',
          kind: 'conceito',
          body: [
            'Compare a versão otimizada com a **força bruta** nos exemplos (e em testes aleatórios, se possível). Teste os casos de borda: vazio, um elemento, repetidos (`[3, 3]` com alvo 6 funciona porque só guardamos depois de checar), negativos e sem resposta.',
            'Por fim, diga a complexidade final em voz alta: **O(n) tempo, O(n) memória**. Se o enunciado pede O(1) de memória, volte ao passo 3.',
          ],
          visual: fluxo(['testar']),
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Roteiro: **entender** (exemplos e bordas), **força bruta** (correta primeiro), **gargalo** (o que repete trabalho), **padrão** (qual técnica ataca o gargalo), **otimizar** e **testar** comparando com a força bruta.',
            'Travou? Volte um passo: desenhe um exemplo maior, simplifique o problema e pergunte "que informação eu estou recalculando?".',
          ],
          visual: fluxo(['entender', 'bruta', 'gargalo', 'padrao', 'otimizar', 'testar']),
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: técnicas avançadas',
    intro: 'Backtracking, PD em duas dimensões, bits e método de resolução. Acompanhe cada código com calma: todos os gabaritos foram executados.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual é a sequência de ações em cada nível de um backtracking?',
        options: ['Explorar, escolher, desfazer', 'Desfazer, escolher, explorar', 'Escolher, explorar, desfazer', 'Escolher, desfazer, explorar'],
        answer: 2,
        explanation: 'Primeiro fazemos a escolha, depois exploramos tudo que ela permite (recursão) e só então desfazemos para testar a próxima opção.',
      },
      {
        type: 'numeric',
        prompt: 'Quantos subconjuntos (incluindo o vazio) tem um conjunto com 6 elementos?',
        answer: 64,
        explanation: 'Cada elemento está dentro ou fora: 2⁶ = 64.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve? (permutações separadas por espaço)',
        code: L(
          'function permutacoes(a) {',
          '  const res = [], atual = [];',
          '  const usado = new Array(a.length).fill(false);',
          '  function ir() {',
          '    if (atual.length === a.length) { res.push([...atual]); return; }',
          '    for (let i = 0; i < a.length; i++) {',
          '      if (usado[i]) continue;',
          '      usado[i] = true; atual.push(a[i]);',
          '      ir();',
          '      atual.pop(); usado[i] = false;',
          '    }',
          '  }',
          '  ir();',
          '  return res;',
          '}',
          'console.log(permutacoes([1, 2, 3]).map((p) => p.join("")).join(" "));',
        ),
        answer: '123 132 213 231 312 321',
        accept: ['123,132,213,231,312,321', '123, 132, 213, 231, 312, 321'],
        explanation: 'Fixa o 1 na frente (123, 132), depois o 2 (213, 231) e por fim o 3 (312, 321): a busca em profundidade sempre tenta os elementos em ordem de índice.',
      },
      {
        type: 'multi',
        prompt: 'Quais expressões valem `true` para `x = 12` (binário `1100`)?',
        options: [
          '(x & 4) !== 0',
          '(x ^ x) === x',
          '(x | 3) === 15',
          '(x & (x - 1)) === 0',
          '(x >> 2) === 3',
        ],
        answers: [0, 2, 4],
        explanation: '12 & 4 = 4 (≠ 0): verdadeiro. 12 ^ 12 = 0 (≠ 12): falso. 12 | 3 = 1111 = 15: verdadeiro. 12 & 11 = 8 (≠ 0): falso, pois 12 não é potência de 2. 12 >> 2 = 3: verdadeiro.',
      },
      {
        type: 'bugline',
        prompt: 'Esta função deveria contar os bits ligados de `n`, mas entra em laço infinito para n = 12. Em qual linha está o bug?',
        code: L(
          'function contar(n) {',
          '  let c = 0;',
          '  while (n > 0) {',
          '    n = n & (n + 1);',
          '    c++;',
          '  }',
          '  return c;',
          '}',
        ),
        answer: 4,
        explanation: 'O truque correto é n & (n - 1), que apaga o bit ligado mais baixo. Com n + 1, 12 & 13 = 12: o valor nunca diminui.',
      },
      {
        type: 'mcq',
        prompt: 'Seu backtracking funciona, mas calcula milhões de vezes os mesmos subproblemas e fica lento. Qual é o melhor próximo passo?',
        options: [
          'Trocar a recursão por um laço while',
          'Guardar os resultados dos subproblemas (memoização ou tabela de programação dinâmica)',
          'Aumentar a memória da máquina',
          'Ordenar a entrada e esperar que ajude',
        ],
        answer: 1,
        explanation: 'Subproblemas repetidos são o sinal clássico da programação dinâmica: calcular cada estado uma só vez e reaproveitar a resposta transforma tempo exponencial em polinomial.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem o roteiro para atacar um problema difícil.',
        items: [
          'Reler o enunciado e escrever exemplos e casos de borda',
          'Escrever a solução de força bruta e conferir os exemplos',
          'Estimar a complexidade e identificar o gargalo',
          'Escolher a técnica ou estrutura que ataca o gargalo',
          'Implementar a versão otimizada e compará-la com a força bruta',
        ],
        explanation: 'Entender vem antes de codar. A força bruta dá uma referência correta; só depois sabemos onde otimizar, e comparar as duas versões protege contra erros.',
      },
      {
        type: 'numeric',
        prompt: 'Qual é o comprimento da maior subsequência comum entre `PRATO` e `PORTA`?',
        answer: 3,
        explanation: '"PRA" aparece nas duas (P-R-A em PRATO; P, R e A em PORTA, na ordem) e "PRT" também. Não existe subsequência comum de tamanho 4. Preenchendo a tabela de LCS, dp[5][5] = 3.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve? (mochila com uma única linha de memória)',
        code: L(
          'const itens = [[2, 3], [3, 4], [4, 5]];',
          'const W = 5;',
          'const dp = new Array(W + 1).fill(0);',
          'for (const [peso, valor] of itens)',
          '  for (let w = W; w >= peso; w--)',
          '    dp[w] = Math.max(dp[w], dp[w - peso] + valor);',
          'console.log(dp[W]);',
        ),
        answer: '7',
        explanation: 'Item (2,3): dp = 0 0 3 3 3 3. Item (3,4): dp[5] = max(3, dp[2] + 4 = 7) = 7. Item (4,5): dp[5] = max(7, dp[1] + 5 = 5) = 7. O melhor é levar os dois primeiros itens (peso 5, valor 7). Percorrer w de trás para frente garante que cada item seja usado no máximo uma vez.',
      },
      {
        type: 'output',
        prompt: 'Desafio final: o que o código escreve?',
        code: L(
          'const a = [1, 2, 3, 4, 5];',
          'let achados = 0;',
          'function ir(i, soma) {',
          '  if (i === a.length) {',
          '    if (soma === 6) achados++;',
          '    return;',
          '  }',
          '  ir(i + 1, soma + a[i]);',
          '  ir(i + 1, soma);',
          '}',
          'ir(0, 0);',
          'console.log(achados);',
        ),
        answer: '3',
        explanation: 'O código percorre os 2⁵ = 32 subconjuntos (cada elemento entra ou não) e conta os que somam 6: {1, 5}, {2, 4} e {1, 2, 3}. Total: 3.',
      },
    ],
  },
};
