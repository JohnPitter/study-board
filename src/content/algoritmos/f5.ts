import type { ArrayVisual, CellState, Phase, TimelineVisual } from '../types';

/** Junta linhas de código numa string. */
const L = (...linhas: string[]) => linhas.join('\n');

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

const serie = [2, 1, 5, 1, 3, 2, 9, 4];

/** Janela [esq, dir] sobre a série; `match` pinta a janela de verde. */
const janela = (esq: number, dir: number, caption: string, estado: CellState = 'active'): ArrayVisual => ({
  type: 'array',
  cells: serie.map((value, i) => ({ value, state: (i >= esq && i <= dir ? estado : 'default') as CellState })),
  pointers: [
    { index: esq, label: 'esq' },
    ...(dir !== esq ? [{ index: dir, label: 'dir' }] : []),
  ],
  caption,
});

const base = [3, 1, 4, 1, 5, 9, 2, 6];
const prefixo = [0, 3, 4, 8, 9, 14, 23, 25, 31];

/** Fileira do array original e fileira dos prefixos, com destaques. */
const prefixos = (ate: number, caption: string, realce?: [number, number]): ArrayVisual => ({
  type: 'array',
  cells: base.map((value, i) => ({
    value,
    state: (realce ? (i >= realce[0] && i <= realce[1] ? 'match' : 'dim') : i < ate ? 'done' : 'default') as CellState,
  })),
  rows: [
    {
      label: 'p',
      cells: prefixo.map((value, i) => ({
        value,
        state: (realce ? (i === realce[0] || i === realce[1] + 1 ? 'match' : 'dim') : i <= ate ? 'done' : 'dim') as CellState,
      })),
    },
  ],
  caption,
});

const letras = (texto: string, i: number, j: number, caption: string, estado: CellState = 'active'): ArrayVisual => ({
  type: 'array',
  cells: [...texto].map((value, k) => ({ value, state: (k === i || k === j ? estado : k > i && k < j ? 'default' : 'done') as CellState })),
  pointers: i === j ? [{ index: i, label: 'i=j' }] : [{ index: i, label: 'i' }, { index: j, label: 'j' }],
  caption,
});

const bruto: [number, number][] = [
  [1, 3],
  [2, 6],
  [8, 10],
  [15, 18],
  [17, 20],
];

/** Linha do tempo com os intervalos; `verde` marca os já processados. */
const intervalos = (lista: [number, number][], verdes: number[] = [], rotulos?: string[]): TimelineVisual => ({
  type: 'timeline',
  unit: '',
  total: 21,
  lanes: lista.map(([start, end], i) => ({
    label: rotulos?.[i] ?? `I${i + 1}`,
    segments: [{ start, end, label: `${start}-${end}`, tone: verdes.includes(i) ? ('green' as const) : ('ink' as const) }],
  })),
});

const codigoMesclar = L(
  'function mesclar(iv) {',
  '  iv.sort((a, b) => a[0] - b[0]);',
  '  const r = [iv[0]];',
  '  for (let k = 1; k < iv.length; k++) {',
  '    const ult = r[r.length - 1];',
  '    if (iv[k][0] <= ult[1]) ult[1] = Math.max(ult[1], iv[k][1]);',
  '    else r.push(iv[k]);',
  '  }',
  '  return r;',
  '}',
);

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'algoritmos-f5',
  title: 'Padrões em arrays e strings',
  summary: 'Janela deslizante, somas de prefixo, contagem de frequência em strings e intervalos: padrões que transformam O(n²) em O(n).',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'algoritmos-janela-deslizante',
      title: 'Janela deslizante',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Reaproveitar a soma da janela anterior em vez de recalcular tudo: de O(n·k) para O(n).',
      objectives: [
        'Reconhecer problemas sobre trechos consecutivos de tamanho fixo',
        'Atualizar a janela somando quem entra e subtraindo quem sai',
        'Adaptar a ideia para janelas de tamanho variável (expandir e encolher)',
        'Explicar por que o custo cai para O(n)',
      ],
      steps: [
        {
          title: 'Vendas de três em três dias',
          kind: 'problema',
          body: [
            'Uma loja registrou as vendas de 8 dias e quer saber qual foi o **melhor trecho de 3 dias seguidos**. A solução direta soma cada trecho do zero: são `n - k + 1` trechos e cada um custa `k` somas, ou seja, **O(n · k)**.',
            'Mas trechos vizinhos quase se repetem: o trecho de amanhã é o de hoje, menos o dia que saiu, mais o dia que entrou.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Se duas janelas vizinhas compartilham quase tudo, não recalcule: ajuste o resultado anterior com quem saiu e quem entrou.' },
          visual: {
            type: 'compare',
            left: { title: 'Somar tudo de novo', points: ['k somas por janela', 'n - k + 1 janelas', 'Custo O(n · k)'], tone: 'coral' },
            right: { title: 'Deslizar a janela', points: ['1 soma e 1 subtração', 'n - k deslizamentos', 'Custo O(n)'], tone: 'green' },
          },
        },
        {
          title: 'A primeira janela',
          kind: 'exemplo',
          body: [
            'Vendas: `[2, 1, 5, 1, 3, 2, 9, 4]` e `k = 3`. A primeira janela (índices 0 a 2) é somada por inteiro, uma única vez: 2 + 1 + 5 = **8**.',
            'Guardamos `soma = 8` e `melhor = 8`. Os marcadores `esq` e `dir` delimitam a janela.',
          ],
          visual: janela(0, 2, 'Janela [0..2]: soma = 8.'),
        },
        {
          title: 'Deslizar uma casa',
          kind: 'exemplo',
          body: [
            'Para a janela [1..3], sai o `a[0] = 2` e entra o `a[3] = 1`: `soma = 8 - 2 + 1 = 7`. Uma subtração e uma soma, sem olhar o miolo.',
            'Mesmo resultado de somar 1 + 5 + 1, mas com custo **constante**. O `melhor` continua 8.',
          ],
          visual: janela(1, 3, 'Janela [1..3]: 8 - 2 + 1 = 7.'),
        },
        {
          title: 'Continuando até o fim',
          kind: 'exemplo',
          body: [
            'Janela [2..4]: `7 - 1 + 3 = 9` (novo melhor). Janela [3..5]: `9 - 5 + 2 = 6`. Janela [4..6]: `6 - 1 + 9 = 14`. Janela [5..7]: `14 - 3 + 4 = 15`.',
            'A maior soma é **15**, na última janela. A janela passou uma vez só pelo array: **O(n)**.',
          ],
          visual: janela(5, 7, 'Janela [5..7]: 14 - 3 + 4 = 15. Melhor de todas.', 'match'),
        },
        {
          title: 'O código',
          kind: 'conceito',
          body: [
            'A primeira soma é calculada fora do laço. Depois, para cada `i` a partir de `k`, entra `a[i]` e sai `a[i - k]`.',
            'Repare que não existe laço dentro de laço: cada elemento entra uma vez e sai uma vez.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function maiorSoma(a, k) {',
              '  let soma = 0;',
              '  for (let i = 0; i < k; i++) soma += a[i];',
              '  let melhor = soma;',
              '  for (let i = k; i < a.length; i++) {',
              '    soma += a[i] - a[i - k];',
              '    melhor = Math.max(melhor, soma);',
              '  }',
              '  return melhor;',
              '}',
            ),
            highlight: [6, 7],
            vars: [
              { name: 'i', value: '4' },
              { name: 'soma', value: '9', changed: true },
              { name: 'melhor', value: '9', changed: true },
            ],
            note: 'Quadro com i = 4: soma = 7 + a[4] - a[1] = 7 + 3 - 1 = 9.',
          },
          check: {
            type: 'numeric',
            prompt: 'Com `a = [2, 1, 5, 1, 3, 2, 9, 4]` e `k = 3`, qual é a soma da janela [3..5]?',
            answer: 6,
            explanation: 'Vinha da janela [2..4] com soma 9. Sai a[2] = 5 e entra a[5] = 2: 9 - 5 + 2 = 6. Conferindo direto: 1 + 3 + 2 = 6.',
          },
        },
        {
          title: 'Janela de tamanho variável',
          kind: 'conceito',
          body: [
            'Às vezes o tamanho não é fixo: "qual o **menor trecho** cuja soma é pelo menos 7?" (só com números positivos). A janela agora **expande** a direita e **encolhe** a esquerda enquanto a condição valer.',
            'Em `[2, 3, 1, 2, 4, 3]`: expandimos até 2+3+1+2 = 8 (≥ 7, tamanho 4), encolhemos tirando o 2 (soma 6). Seguimos expandindo e encolhendo, e o melhor trecho é `[4, 3]`, tamanho 2.',
          ],
          callout: { label: 'REPARE', text: 'Cada índice é visitado no máximo duas vezes (uma por `dir`, outra por `esq`). O laço interno não torna o total O(n²).' },
          visual: {
            type: 'array',
            cells: [2, 3, 1, 2, 4, 3].map((value, i) => ({ value, state: (i >= 4 ? 'match' : 'dim') as CellState })),
            pointers: [
              { index: 4, label: 'esq' },
              { index: 5, label: 'dir' },
            ],
            caption: 'Soma 4 + 3 = 7 ≥ 7 com apenas 2 elementos: menor trecho.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Use **janela deslizante** quando a pergunta é sobre trechos **contíguos** e dá para atualizar a resposta com o que entra e o que sai.',
            'Janela fixa: some o novo, subtraia o antigo. Janela variável: expanda até a condição valer, encolha enquanto ela continuar valendo. Custo típico: **O(n)**.',
          ],
          visual: {
            type: 'table',
            columns: ['Janela', 'Movimento', 'Custo'],
            rows: [
              ['Fixa (tamanho k)', 'entra a[i], sai a[i - k]', 'O(n)'],
              ['Variável', 'dir expande, esq encolhe', 'O(n)'],
              ['Força bruta', 'recalcula cada trecho', 'O(n · k) ou O(n²)'],
            ],
            highlightRows: [0, 1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'algoritmos-somas-prefixo',
      title: 'Somas de prefixo',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Pré-calcular somas acumuladas para responder "quanto vale o trecho i..j?" em O(1).',
      objectives: [
        'Construir o array de prefixos em uma passada',
        'Responder somas de intervalo com uma subtração',
        'Evitar erros de índice usando um zero na frente',
        'Contar subarrays com soma k usando prefixos e um mapa',
      ],
      steps: [
        {
          title: 'Mil consultas, um extrato',
          kind: 'problema',
          body: [
            'Pense no extrato do banco: o **saldo acumulado** de cada dia. Para saber quanto você gastou entre o dia 5 e o dia 12, basta subtrair dois saldos, sem somar compra por compra.',
            'Se um programa recebe milhares de perguntas do tipo "soma de `a[l]` até `a[r]`", somar cada trecho custa O(n) por pergunta. Com um extrato pronto, cada pergunta custa **O(1)**.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Pague O(n) uma vez para construir os prefixos e responda cada consulta em O(1).' },
          visual: prefixos(-1, 'Array de 8 números e, embaixo, a linha p que vamos construir.'),
        },
        {
          title: 'Construindo os prefixos',
          kind: 'exemplo',
          body: [
            'Definimos `p[0] = 0` e `p[i + 1] = p[i] + a[i]`. Assim, `p[i]` é a soma dos **i primeiros** elementos. O zero na frente evita casos especiais.',
            'Para `a = [3, 1, 4, 1, 5, 9, 2, 6]`: p = `[0, 3, 4, 8, 9, 14, 23, 25, 31]`. Note que `p` tem um elemento a mais que `a`.',
          ],
          visual: prefixos(8, 'p[i + 1] = p[i] + a[i]. Total do array: p[8] = 31.'),
        },
        {
          title: 'Uma consulta',
          kind: 'exemplo',
          body: [
            'Soma dos índices 2 a 5 (`4 + 1 + 5 + 9`)? A fórmula é `soma(l, r) = p[r + 1] - p[l]`. Aqui: `p[6] - p[2] = 23 - 4 = 19`.',
            'Por que funciona: `p[6]` soma tudo até o índice 5; `p[2]` soma o que veio antes do índice 2. A diferença é exatamente o trecho.',
          ],
          visual: prefixos(8, 'soma(2, 5) = p[6] - p[2] = 23 - 4 = 19.', [2, 5]),
        },
        {
          title: 'O código',
          kind: 'conceito',
          body: [
            'Construção em um laço, consulta em uma linha. Guarde o `p` e reaproveite para todas as perguntas.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'const a = [3, 1, 4, 1, 5, 9, 2, 6];',
              'const p = [0];',
              'for (const x of a) p.push(p[p.length - 1] + x);',
              '',
              'function soma(l, r) {',
              '  return p[r + 1] - p[l];',
              '}',
              '',
              'console.log(soma(2, 5));',
            ),
            highlight: [6],
            vars: [
              { name: 'l', value: '2' },
              { name: 'r', value: '5' },
              { name: 'p[6]', value: '23' },
              { name: 'p[2]', value: '4' },
            ],
            output: ['19'],
          },
          check: {
            type: 'numeric',
            prompt: 'Usando `p = [0, 3, 4, 8, 9, 14, 23, 25, 31]`, quanto vale `soma(1, 3)`, ou seja, `a[1] + a[2] + a[3]`?',
            answer: 6,
            explanation: 'p[4] - p[1] = 9 - 3 = 6. Conferindo: 1 + 4 + 1 = 6.',
          },
        },
        {
          title: 'Quantos trechos somam k?',
          kind: 'conceito',
          body: [
            'Prefixos resolvem também: "quantos subarrays somam exatamente `k`?". Um trecho termina na posição atual e soma `k` se algum prefixo anterior vale `prefixoAtual - k`.',
            'Guardamos num mapa quantas vezes cada prefixo já apareceu (começando com `0` uma vez, o prefixo vazio).',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function contar(a, k) {',
              '  const vistos = new Map([[0, 1]]);',
              '  let soma = 0, total = 0;',
              '  for (const x of a) {',
              '    soma += x;',
              '    total += vistos.get(soma - k) ?? 0;',
              '    vistos.set(soma, (vistos.get(soma) ?? 0) + 1);',
              '  }',
              '  return total;',
              '}',
            ),
            highlight: [6],
            vars: [
              { name: 'soma', value: '3', changed: true },
              { name: 'procura', value: '0' },
              { name: 'total', value: '1', changed: true },
            ],
            note: 'a = [1, 2, 3], k = 3. Ao ler o 2, soma = 3 e o prefixo 0 já existe: achamos [1, 2].',
          },
        },
        {
          title: 'Acompanhando o mapa',
          kind: 'pratica',
          body: [
            'Com `a = [1, 2, 3]` e `k = 3`, os prefixos são 1, 3, 6. Em cada passo olhamos `soma - 3` no mapa.',
            'Total = 2 subarrays: `[1, 2]` e `[3]`. Tudo em uma passada: **O(n)** em vez de O(n²).',
          ],
          visual: {
            type: 'table',
            columns: ['x', 'soma', 'procura soma - 3', 'achou?', 'total'],
            rows: [
              ['1', '1', '-2', 'não', '0'],
              ['2', '3', '0', 'sim (1x)', '1'],
              ['3', '6', '3', 'sim (1x)', '2'],
            ],
            highlightRows: [1, 2],
          },
          check: {
            type: 'mcq',
            prompt: 'Por que o mapa começa com `{0: 1}`?',
            options: [
              'Para evitar divisão por zero',
              'Para contar trechos que começam no índice 0 (o prefixo vazio vale 0)',
              'Para ordenar as chaves',
              'Porque o primeiro elemento é sempre 0',
            ],
            answer: 1,
            explanation: 'Um trecho que começa no índice 0 tem soma igual ao prefixo atual. Para encontrá-lo, "soma - k" precisa ser 0, então o prefixo vazio (0) deve estar no mapa desde o início.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Somas de prefixo: construir `p` em O(n), responder `soma(l, r) = p[r + 1] - p[l]` em O(1). Funciona para qualquer operação "reversível", como soma e contagem; não serve para máximo ou mínimo.',
            'Com um mapa de prefixos já vistos, também contamos trechos com soma `k` em O(n), inclusive com números negativos (onde a janela deslizante falha).',
          ],
          visual: {
            type: 'table',
            columns: ['Problema', 'Técnica', 'Custo'],
            rows: [
              ['Muitas somas de trecho', 'prefixos', 'O(n) + O(1) por consulta'],
              ['Trecho de tamanho fixo', 'janela deslizante', 'O(n)'],
              ['Trechos com soma k (com negativos)', 'prefixos + mapa', 'O(n)'],
            ],
            highlightRows: [0, 2],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'algoritmos-strings-frequencia',
      title: 'Strings: frequência, anagramas e palíndromos',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Contar letras com um mapa e usar dois ponteiros para resolver problemas clássicos de texto.',
      objectives: [
        'Contar a frequência de caracteres com um objeto ou mapa',
        'Decidir se duas palavras são anagramas em O(n)',
        'Verificar palíndromos com dois ponteiros',
        'Escolher entre ordenar e contar',
      ],
      steps: [
        {
          title: 'Contar é quase sempre o começo',
          kind: 'problema',
          body: [
            'Muitos problemas de texto começam com a pergunta "quantas vezes cada letra aparece?". A resposta é uma **tabela de frequência**: um mapa de caractere para contagem.',
            'Em `"banana"`, o `a` aparece 3 vezes, o `n` 2 vezes e o `b` 1 vez. Uma passada pela string, uma atualização por letra.',
          ],
          visual: {
            type: 'array',
            cells: [...'banana'].map((value) => ({ value })),
            caption: 'A string "banana" como uma fila de caracteres.',
          },
        },
        {
          title: 'A tabela de frequência',
          kind: 'exemplo',
          body: [
            'O laço lê cada caractere `c` e faz `f[c] = (f[c] ?? 0) + 1`. A primeira vez que uma letra aparece, o `?? 0` cria a contagem em zero.',
            'Custo **O(n)** de tempo e O(k) de memória, onde k é o número de letras diferentes.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function frequencia(s) {',
              '  const f = {};',
              '  for (const c of s) {',
              '    f[c] = (f[c] ?? 0) + 1;',
              '  }',
              '  return f;',
              '}',
            ),
            highlight: [4],
            vars: [
              { name: 'c', value: '"a"' },
              { name: 'f.b', value: '1' },
              { name: 'f.a', value: '3', changed: true },
              { name: 'f.n', value: '2' },
            ],
            note: 'Quadro após ler "banana" até o último a.',
          },
        },
        {
          title: 'Anagramas: mesmas letras',
          kind: 'conceito',
          body: [
            'Duas palavras são **anagramas** se têm as mesmas letras nas mesmas quantidades: `amor` e `roma`. Uma ideia é ordenar as letras das duas e comparar, o que custa O(n log n).',
            'Outra é comparar as **tabelas de frequência**: se são iguais, são anagramas. Custo **O(n)**.',
          ],
          visual: {
            type: 'table',
            columns: ['Letra', 'amor', 'roma'],
            rows: [
              ['a', '1', '1'],
              ['m', '1', '1'],
              ['o', '1', '1'],
              ['r', '1', '1'],
            ],
            highlightCols: [1, 2],
            caption: 'Frequências idênticas: são anagramas.',
          },
          check: {
            type: 'mcq',
            prompt: 'Qual par é de anagramas?',
            options: ['casa / caso', 'pata / tapa', 'sala / sol', 'mala / mapa'],
            answer: 1,
            explanation: '"pata" e "tapa" têm p1, a2, t1 nos dois lados. "casa" e "caso" diferem (s e a contra s e o), "sala" e "sol" têm tamanhos diferentes e "mala" tem l onde "mapa" tem p.',
          },
        },
        {
          title: 'O código do anagrama',
          kind: 'exemplo',
          body: [
            'Contamos as letras da primeira palavra e, ao percorrer a segunda, **descontamos**. Se faltar letra para descontar, não são anagramas. Tamanhos diferentes já descartam de cara.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function anagrama(a, b) {',
              '  if (a.length !== b.length) return false;',
              '  const f = {};',
              '  for (const c of a) f[c] = (f[c] ?? 0) + 1;',
              '  for (const c of b) {',
              '    if (!f[c]) return false;',
              '    f[c]--;',
              '  }',
              '  return true;',
              '}',
            ),
            highlight: [7],
            vars: [
              { name: 'a', value: '"amor"' },
              { name: 'b', value: '"roma"' },
              { name: 'c', value: '"r"' },
              { name: 'f.r', value: '0', changed: true },
            ],
            note: 'Ao ler o "r" de "roma", o contador de r cai de 1 para 0.',
          },
        },
        {
          title: 'Palíndromos: dois ponteiros',
          kind: 'conceito',
          body: [
            'Um **palíndromo** lê igual de trás para frente, como `radar`. Em vez de criar uma cópia invertida, usamos dois ponteiros: `i` no começo e `j` no fim, comparando e caminhando para o centro.',
            'Se em algum momento `s[i] !== s[j]`, não é palíndromo. Se os ponteiros se encontram, é. Memória extra O(1).',
          ],
          visual: letras('radar', 0, 4, 'Compara r com r: iguais, avança os dois ponteiros.'),
        },
        {
          title: 'Chegando ao centro',
          kind: 'pratica',
          body: [
            'Segunda comparação: `a` com `a`, iguais. Terceira: `i` e `j` ficam no `d`, no centro; o laço `while (i < j)` termina e a resposta é **sim**.',
            'Cada letra é olhada uma vez: **O(n)**. Para frases, normalize antes (minúsculas, sem espaços e pontuação).',
          ],
          visual: letras('radar', 2, 2, 'i = j = 2: todas as comparações passaram. É palíndromo.', 'match'),
          check: {
            type: 'bugline',
            prompt: 'Este verificador de palíndromo diz que `"radar"` NÃO é palíndromo. Em qual linha está o bug?',
            code: L(
              'function palindromo(s) {',
              '  let i = 0, j = s.length - 1;',
              '  while (i < j) {',
              '    if (s[i] === s[j]) return false;',
              '    i++; j--;',
              '  }',
              '  return true;',
              '}',
            ),
            answer: 4,
            explanation: 'A condição está invertida: deveria retornar false quando as letras são DIFERENTES (`!==`). Do jeito escrito, qualquer par de letras iguais já reprova a palavra e pares diferentes passam.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Contar** (mapa de frequência) resolve anagramas, "primeira letra que não repete", "letra mais comum". **Dois ponteiros** resolvem palíndromos sem memória extra.',
            'Regra prática: se a ordem não importa, conte; se a simetria importa, use ponteiros nas pontas. Ordenar também funciona, mas custa O(n log n).',
          ],
          visual: {
            type: 'table',
            columns: ['Problema', 'Ferramenta', 'Custo'],
            rows: [
              ['Frequência de letras', 'mapa/objeto', 'O(n)'],
              ['Anagrama', 'duas frequências', 'O(n)'],
              ['Palíndromo', 'dois ponteiros', 'O(n), memória O(1)'],
            ],
            highlightRows: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'algoritmos-intervalos',
      title: 'Intervalos: ordenar e mesclar',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Ordenar pelo início transforma uma bagunça de sobreposições em uma varredura simples.',
      objectives: [
        'Identificar quando dois intervalos se sobrepõem',
        'Ordenar pelo início para simplificar o problema',
        'Mesclar intervalos sobrepostos numa única passada',
        'Estimar o custo total, dominado pela ordenação',
      ],
      steps: [
        {
          title: 'Agenda embolada',
          kind: 'problema',
          body: [
            'Você tem reservas de uma sala: `[1,3]`, `[2,6]`, `[8,10]`, `[15,18]`, `[17,20]`. Algumas se sobrepõem. Queremos a lista de **períodos ocupados**, sem repetição: mesclar os que se tocam.',
            'Comparar todos com todos é O(n²) e cheio de casos. Existe um jeito simples: primeiro **ordenar**.',
          ],
          visual: intervalos(bruto),
        },
        {
          title: 'Quando se sobrepõem?',
          kind: 'conceito',
          body: [
            'Com os intervalos **ordenados pelo início**, um intervalo só pode se sobrepor ao anterior (ou ao bloco mesclado anterior). Se o início dele é menor ou igual ao fim do último, há sobreposição.',
            'Aqui, `[2,6]` começa em 2 e o último termina em 3: 2 ≤ 3, então se juntam. Combinar significa manter o início e usar o **maior fim**.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Depois de ordenar pelo início, basta olhar o último intervalo do resultado. A ordenação reduz um problema 2D a uma varredura 1D.' },
          visual: intervalos(bruto, [0, 1]),
          check: {
            type: 'mcq',
            prompt: 'Qual é o resultado de mesclar `[1, 3]` e `[2, 6]`?',
            options: ['[1, 3]', '[2, 3]', '[1, 6]', '[3, 6]'],
            answer: 2,
            explanation: 'Eles se sobrepõem (2 ≤ 3). O bloco começa no menor início (1) e termina no maior fim (max(3, 6) = 6): [1, 6].',
          },
        },
        {
          title: 'Varredura',
          kind: 'exemplo',
          body: [
            'Resultado começa com `[1,3]`. Lemos `[2,6]`: 2 ≤ 3, estende o fim para 6. Lemos `[8,10]`: 8 > 6, **não toca**, vira um novo bloco.',
            'Lemos `[15,18]`: 15 > 10, novo bloco. Lemos `[17,20]`: 17 ≤ 18, estende o fim para 20.',
          ],
          visual: intervalos([[1, 6], [8, 10], [15, 20]], [0, 1, 2], ['B1', 'B2', 'B3']),
        },
        {
          title: 'O código',
          kind: 'conceito',
          body: [
            'A ordenação usa o início como chave. O resultado começa com o primeiro intervalo e, para cada novo, ou estendemos o último ou acrescentamos um novo.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: codigoMesclar,
            highlight: [6],
            vars: [
              { name: 'k', value: '4' },
              { name: 'iv[k]', value: '[17, 20]' },
              { name: 'ult', value: '[15, 20]', changed: true },
            ],
            note: 'Último passo: 17 <= 18, então o fim vira max(18, 20) = 20.',
          },
        },
        {
          title: 'Intervalos que apenas se tocam',
          kind: 'exemplo',
          body: [
            'E `[1,4]` com `[4,5]`? Depende do problema. Com `<=` no código, eles se juntam em `[1,5]`, o que faz sentido para tempo contínuo. Se `[1,4)` for aberto à direita, o certo seria `<`.',
            'Sempre defina no enunciado se encostar conta como sobrepor. Esse detalhe é a causa de metade dos bugs em problemas de intervalo.',
          ],
          visual: intervalos([[1, 4], [4, 5]], [0, 1], ['A', 'B']),
        },
        {
          title: 'Custo e variações',
          kind: 'pratica',
          body: [
            'A varredura é O(n), mas a ordenação é **O(n log n)** e domina. Memória extra: O(n) para o resultado.',
            'A mesma ordenação resolve outras perguntas: "alguma reunião conflita com outra?" (olhe vizinhos após ordenar) e "quantas salas preciso?" (conte quantas estão abertas ao mesmo tempo).',
          ],
          visual: {
            type: 'table',
            columns: ['Etapa', 'Custo'],
            rows: [
              ['Ordenar pelo início', 'O(n log n)'],
              ['Varrer e mesclar', 'O(n)'],
              ['Total', 'O(n log n)'],
            ],
            highlightRows: [2],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual é o custo total do algoritmo de mesclar intervalos?',
            options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
            answer: 1,
            explanation: 'A varredura é O(n), mas ordenar custa O(n log n). O custo total é a soma, e o maior termo domina: O(n log n).',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Problemas de intervalos: **ordene pelo início** e varra uma vez, comparando o início atual com o fim do último bloco.',
            'Estender: `fim = max(fim, novoFim)`. Novo bloco: quando o início passa do fim. Custo O(n log n).',
          ],
          visual: {
            type: 'table',
            columns: ['Passo', 'Regra'],
            rows: [
              ['1', 'Ordenar por início'],
              ['2', 'Começar com o primeiro intervalo'],
              ['3', 'início ≤ fim do último? Estender com max'],
              ['4', 'Senão, abrir um novo bloco'],
            ],
            highlightRows: [2],
          },
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: padrões em arrays e strings',
    intro: 'Janelas, prefixos, frequência de letras e intervalos. Dez questões, da leitura rápida ao rastreamento mais fino.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual o custo de achar a maior soma de `k` elementos consecutivos num array de tamanho `n` com janela deslizante?',
        options: ['O(n · k)', 'O(n)', 'O(n²)', 'O(k)'],
        answer: 1,
        explanation: 'Cada elemento entra na janela uma vez e sai uma vez; a soma é atualizada com uma adição e uma subtração. O custo total é O(n), independente de k.',
      },
      {
        type: 'numeric',
        prompt: 'Qual é a maior soma de **2 elementos consecutivos** em `[4, -1, 2, 7, -3, 5]`?',
        answer: 9,
        explanation: 'As somas das janelas são 3, 1, 9, 4 e 2. A maior é 2 + 7 = 9. Com janela deslizante: 3, depois 3 - 4 + 2 = 1, depois 1 - (-1) + 7 = 9, e assim por diante.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: L(
          'const a = [2, 4, 1, 3];',
          'const p = [0];',
          'for (const x of a) p.push(p[p.length - 1] + x);',
          'console.log(p[4] - p[1]);',
        ),
        answer: '8',
        explanation: 'p = [0, 2, 6, 7, 10]. p[4] - p[1] = 10 - 2 = 8, que é a soma de a[1..3] = 4 + 1 + 3.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve? (três números separados por espaço)',
        code: L(
          'const s = "abracadabra";',
          'const f = {};',
          'for (const c of s) f[c] = (f[c] || 0) + 1;',
          'console.log(f.a, f.b, f.r);',
        ),
        answer: '5 2 2',
        accept: ['5, 2, 2', '5,2,2', '5  2  2'],
        explanation: 'Em "abracadabra" há 5 letras a, 2 letras b e 2 letras r (as outras são c e d). O objeto f guarda esse placar.',
      },
      {
        type: 'mcq',
        prompt: 'Para decidir se duas strings de tamanho `n` são anagramas, qual abordagem tem o menor custo de tempo?',
        options: ['Ordenar as duas e comparar: O(n log n)', 'Testar todas as permutações: O(n!)', 'Comparar tabelas de frequência: O(n)', 'Comparar cada letra com todas da outra: O(n²)'],
        answer: 2,
        explanation: 'Contar letras exige uma passada em cada string, O(n). Ordenar também funciona, mas custa O(n log n). Permutações e comparação cruzada são muito piores.',
      },
      {
        type: 'multi',
        prompt: 'Quais perguntas podem ser respondidas em O(1) por consulta depois de montar um array de **somas de prefixo** em O(n)?',
        options: [
          'Soma dos elementos de a[l] até a[r]',
          'Maior elemento de a[l] até a[r]',
          'Média dos elementos de a[l] até a[r]',
          'Quantas vogais há em s[l..r], com prefixos de contagem de vogais',
        ],
        answers: [0, 2, 3],
        explanation: 'Soma, média (soma dividida pelo tamanho) e contagens são "reversíveis": subtrair prefixos recupera o trecho. O máximo não é: não dá para "subtrair" um máximo de outro.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem os passos de mesclar intervalos sobrepostos.',
        items: [
          'Ordenar os intervalos pelo início',
          'Iniciar o resultado com o primeiro intervalo',
          'Para cada intervalo seguinte, comparar seu início com o fim do último do resultado',
          'Estender o último (com max dos fins) ou acrescentar um novo bloco',
          'Devolver o resultado',
        ],
        explanation: 'Sem ordenar primeiro, a comparação só com o último bloco não seria suficiente. A ordenação garante que um intervalo só pode tocar o bloco mais recente.',
      },
      {
        type: 'bugline',
        prompt: 'Esta janela deslizante dá o resultado errado. Em qual linha está o bug?',
        code: L(
          'function maiorSoma(a, k) {',
          '  let soma = 0;',
          '  for (let i = 0; i < k; i++) soma += a[i];',
          '  let melhor = soma;',
          '  for (let i = k; i < a.length; i++) {',
          '    soma += a[i] - a[i - 1];',
          '    melhor = Math.max(melhor, soma);',
          '  }',
          '  return melhor;',
          '}',
        ),
        answer: 6,
        explanation: 'Quem sai da janela é o elemento k posições atrás, a[i - k], não a[i - 1]. Com a[i - 1], a soma deixa de representar uma janela de tamanho k.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve? (use o formato do JSON, como `[[1,2],[5,6]]`)',
        code: L(
          'function mesclar(iv) {',
          '  iv.sort((a, b) => a[0] - b[0]);',
          '  const r = [iv[0]];',
          '  for (let k = 1; k < iv.length; k++) {',
          '    const ult = r[r.length - 1];',
          '    if (iv[k][0] <= ult[1]) ult[1] = Math.max(ult[1], iv[k][1]);',
          '    else r.push(iv[k]);',
          '  }',
          '  return r;',
          '}',
          'console.log(JSON.stringify(mesclar([[8, 10], [1, 3], [2, 6]])));',
        ),
        answer: '[[1,6],[8,10]]',
        accept: ['[[1, 6], [8, 10]]', '[[1,6], [8,10]]'],
        explanation: 'Depois de ordenar: [1,3], [2,6], [8,10]. O [2,6] toca o [1,3] (2 ≤ 3) e vira [1,6]. O [8,10] começa depois de 6 e fica separado.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve? (Atenção: há número negativo e zero.)',
        code: L(
          'function contar(a, k) {',
          '  const vistos = new Map([[0, 1]]);',
          '  let soma = 0, total = 0;',
          '  for (const x of a) {',
          '    soma += x;',
          '    total += vistos.get(soma - k) ?? 0;',
          '    vistos.set(soma, (vistos.get(soma) ?? 0) + 1);',
          '  }',
          '  return total;',
          '}',
          'console.log(contar([1, -1, 0], 0));',
        ),
        answer: '3',
        explanation: 'Prefixos: 0 (vazio), 1, 0, 0. Ao ler o -1 (soma 0), o prefixo 0 já apareceu 1 vez: o trecho [1, -1]. Ao ler o 0 (soma 0 de novo), o prefixo 0 já apareceu 2 vezes: os trechos [0] e [1, -1, 0]. Total: 3.',
      },
    ],
  },
};
