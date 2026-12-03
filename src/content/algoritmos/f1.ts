import type { ArrayVisual, CodeByLang, FlowVisual, Phase, TreeVisual } from '../types';

/** Junta linhas de código numa string. */
const L = (...linhas: string[]) => linhas.join('\n');

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

const listaBusca = (ativo: number | null, descartadas: number): ArrayVisual => {
  const valores = [7, 3, 9, 1, 5, 8];
  return {
    type: 'array',
    cells: valores.map((v, i) => ({
      value: v,
      state: ativo === i ? 'match' : i < descartadas ? 'dim' : 'default',
    })),
    pointers: ativo === null ? [] : [{ index: ativo, label: 'i' }],
  };
};

/** Variáveis apontando para listas na memória (referências). */
const refs = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'x', label: 'x', kind: 'box', x: 14, y: 26 },
    { id: 'y', label: 'y', kind: 'box', x: 14, y: 74 },
    { id: 'lista', label: 'lista [1, 2]', kind: 'db', x: 72, y: 26 },
  ],
  edges: [],
  ...over,
});

const pilhaFlow = (badges: FlowVisual['badges'], ativos: string[], edgesAtivas: string[]): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'c3', label: 'fat(3)', kind: 'box', x: 20, y: 20 },
    { id: 'c2', label: 'fat(2)', kind: 'box', x: 50, y: 50 },
    { id: 'c1', label: 'fat(1)', kind: 'box', x: 80, y: 80 },
  ],
  edges: [
    { from: 'c3', to: 'c2', label: 'chama' },
    { from: 'c2', to: 'c1', label: 'chama' },
  ],
  activeNodes: ativos,
  activeEdges: edgesAtivas,
  badges,
});

const fibTree = (destacar: boolean): TreeVisual => {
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
    caption: destacar ? 'f(2) aparece duas vezes: o mesmo trabalho refeito.' : 'Cada chamada de f(n) gera duas chamadas menores.',
  };
};

const codigoFat: CodeByLang = {
  javascript: L('function fat(n) {', '  if (n <= 1) return 1;', '  return n * fat(n - 1);', '}'),
  python: L('def fat(n):', '    if n <= 1:', '        return 1', '    return n * fat(n - 1)'),
  java: L('static int fat(int n) {', '  if (n <= 1) return 1;', '  return n * fat(n - 1);', '}'),
  csharp: L('int fat(int n) {', '  if (n <= 1) return 1;', '  return n * fat(n - 1);', '}'),
};

/** Passagem de lista por referência (visual do passo 7 e a questão do mesmo passo). */
const codigoAdicionar: CodeByLang = {
  javascript: L('function adicionar(lista) {', '  lista.push(9);', '  lista = [0];', '}', 'const nums = [1];', 'adicionar(nums);', 'console.log(nums.join(","));'),
  python: L('def adicionar(lista):', '    lista.append(9)', '    lista = [0]', 'nums = [1]', 'adicionar(nums)', 'print(",".join(str(n) for n in nums))'),
  java: L(
    'static void adicionar(List<Integer> lista) {',
    '  lista.add(9);',
    '  lista = new ArrayList<>(List.of(0));',
    '}',
    'List<Integer> nums = new ArrayList<>(List.of(1));',
    'adicionar(nums);',
    'System.out.println(nums);',
  ),
  csharp: L(
    'void adicionar(List<int> lista) {',
    '  lista.Add(9);',
    '  lista = new List<int> { 0 };',
    '}',
    'List<int> nums = new List<int> { 1 };',
    'adicionar(nums);',
    'Console.WriteLine(string.Join(",", nums));',
  ),
};

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'algoritmos-f1',
  title: 'Fundamentos (Big-O, memória, recursão)',
  summary: 'Como medir o custo de um algoritmo, como a memória funciona e como pensar de forma recursiva.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'algoritmos-big-o',
      title: 'Notação Big-O: contando passos',
      minutes: 12,
      level: 'Iniciante',
      summary: 'Medir um algoritmo contando passos em função do tamanho da entrada, não segundos.',
      objectives: [
        'Explicar por que contamos passos em vez de medir segundos',
        'Reconhecer O(1), O(log n), O(n) e O(n²) em trechos de código',
        'Ignorar constantes e termos menores ao descrever o crescimento',
        'Comparar como cada curva reage quando a entrada cresce',
      ],
      steps: [
        {
          title: 'Rápido, mas em quê?',
          kind: 'problema',
          body: [
            'Seu app de contatos funcionava bem com 50 nomes. Com 2 milhões, a busca travou. O código não mudou: o que mudou foi o **tamanho da entrada**.',
            'Medir em segundos engana: depende do celular, do que mais está aberto, da hora do dia. Precisamos de uma régua que valha para qualquer máquina.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Big-O descreve como o número de passos cresce quando a entrada (n) cresce. Não é o tempo exato: é a forma da curva.',
          },
          visual: {
            type: 'compare',
            left: { title: 'Medir segundos', points: ['Muda de celular para celular', 'Muda com o que está rodando', 'Não diz o que acontece com n maior'], tone: 'coral' },
            right: { title: 'Contar passos', points: ['Igual em qualquer máquina', 'Cresce com o tamanho n', 'Permite prever o futuro'], tone: 'green' },
          },
        },
        {
          title: 'Contando passos no código',
          kind: 'conceito',
          body: [
            'Chame de **n** o tamanho da entrada. Aqui, {{js=`lista.length` | py=`len(lista)` | java=`lista.size()` | cs=`lista.Count`}}. Um passo é qualquer operação simples: somar, comparar, ler uma posição.',
            'O laço executa a linha do meio **n vezes**. Para uma lista de 3 itens, são 3 somas; para 3 mil itens, 3 mil somas. O custo cresce junto com n.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Big-O ignora constantes: 2n + 5 passos e n passos são ambos "proporcionais a n", ou seja, O(n). O que importa é a forma do crescimento.',
          },
          visual: {
            type: 'code',
            code: {
              javascript: L('function soma(lista) {', '  let total = 0;', '  for (const x of lista) {', '    total = total + x;', '  }', '  return total;', '}'),
              python: L('def soma(lista):', '    total = 0', '    for x in lista:', '        total = total + x', '    return total'),
              java: L('static int soma(List<Integer> lista) {', '  int total = 0;', '  for (int x : lista) {', '    total = total + x;', '  }', '  return total;', '}'),
              csharp: L('int soma(List<int> lista) {', '  int total = 0;', '  foreach (int x in lista) {', '    total = total + x;', '  }', '  return total;', '}'),
            },
            highlight: [4],
            vars: [
              { name: 'lista', value: '[4, 7, 1]' },
              { name: 'n', value: '3' },
              { name: 'somas', value: '3 (n vezes)', changed: true },
              { name: 'total', value: '12' },
            ],
            note: 'Um laço sobre n itens faz n passos: O(n).',
          },
        },
        {
          title: 'O(1): sempre um passo',
          kind: 'conceito',
          body: [
            'Ler `lista[3]` custa o mesmo numa lista de 6 itens ou de 6 milhões: o computador vai direto ao endereço. Isso é **tempo constante**, O(1).',
            'O(1) não significa "instantâneo", significa que o custo **não depende de n**.',
          ],
          visual: {
            type: 'array',
            cells: [7, 3, 9, 1, 5, 8].map((v, i) => ({ value: v, state: i === 3 ? ('match' as const) : ('default' as const) })),
            pointers: [{ index: 3, label: 'lista[3]' }],
            caption: 'Acesso por índice: 1 passo, qualquer que seja o tamanho da lista.',
          },
        },
        {
          title: 'O(n): olhar um por um',
          kind: 'conceito',
          body: [
            'Para achar o valor 5 numa lista **desordenada**, a única saída é olhar item por item. Aqui foram 5 comparações até achar.',
            'No pior caso (o valor está no fim ou não existe), são **n comparações**. Dobrar a lista dobra o trabalho: **tempo linear**, O(n).',
          ],
          visual: listaBusca(4, 4),
          check: {
            type: 'mcq',
            prompt: 'Numa lista desordenada de 1.000 itens, quantas comparações a busca item por item faz **no pior caso**?',
            options: ['1', '10', '1.000', '1.000.000'],
            answer: 2,
            explanation: 'No pior caso o item procurado é o último (ou não existe) e é preciso olhar todos os n = 1.000. É O(n).',
          },
        },
        {
          title: 'O(log n): cortar pela metade',
          kind: 'conceito',
          body: [
            'Se a lista está **ordenada**, dá para olhar o item do meio e descartar metade de uma vez. Depois metade da metade, e assim por diante.',
            'Com 8 itens: 8 → 4 → 2 → 1, são **3 cortes**, porque 2³ = 8. Com 1 milhão, só cerca de 20. Isso é **tempo logarítmico**, O(log n): o custo cresce muito devagar.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'log₂ n responde: "quantas vezes posso dividir n ao meio até sobrar 1?". Dobrar n adiciona apenas um passo.',
          },
          visual: {
            type: 'array',
            cells: [1, 3, 5, 7, 9, 11, 13, 15].map((v, i) => ({ value: v, state: i < 4 ? ('dim' as const) : ('active' as const) })),
            caption: 'Sobraram 4 de 8 candidatos após o primeiro corte; faltam 2 cortes.',
          },
        },
        {
          title: 'O(n²): laço dentro de laço',
          kind: 'pratica',
          body: [
            'Quando para **cada** item você percorre **todos** os itens de novo, os passos se multiplicam: n × n = n². É **tempo quadrático**, O(n²).',
            'Conte no código ao lado: i vai de 0 a 2 (3 voltas) e, a cada volta, j faz outras 3. Veja `passos` no fim.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: L('let passos = 0;', 'for (let i = 0; i < 3; i++) {', '  for (let j = 0; j < 3; j++) {', '    passos++;', '  }', '}', 'console.log(passos);'),
              python: L('passos = 0', 'for i in range(3):', '    for j in range(3):', '        passos += 1', 'print(passos)'),
              java: L('int passos = 0;', 'for (int i = 0; i < 3; i++) {', '  for (int j = 0; j < 3; j++) {', '    passos++;', '  }', '}', 'System.out.println(passos);'),
              csharp: L('int passos = 0;', 'for (int i = 0; i < 3; i++) {', '  for (int j = 0; j < 3; j++) {', '    passos++;', '  }', '}', 'Console.WriteLine(passos);'),
            },
            highlight: [4],
            vars: [
              { name: 'i', value: '2' },
              { name: 'j', value: '2' },
              { name: 'passos', value: '9', changed: true },
            ],
            output: ['9'],
          },
          check: {
            type: 'numeric',
            prompt: 'Se o laço duplo percorresse listas de **10** itens (i < 10 e j < 10), quantas vezes {{js=`passos++` | py=`passos += 1` | java=`passos++` | cs=`passos++`}} rodaria?',
            answer: 100,
            explanation: 'Cada uma das 10 voltas de i dispara 10 voltas de j: 10 × 10 = 100. Em geral, n².',
          },
        },
        {
          title: 'Comparando as curvas',
          kind: 'exemplo',
          body: [
            'No gráfico, repare como o O(n²) dispara enquanto O(log n) quase não sobe. Com n = 8 já são 64 passos contra 3.',
            'Por isso Big-O importa: com poucos dados qualquer algoritmo parece bom; com muitos, a forma da curva decide se o app funciona ou trava.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'n (tamanho da entrada)',
            yLabel: 'passos',
            series: [
              { name: 'O(1)', tone: 'ink', points: [[1, 1], [8, 1]] },
              { name: 'O(log n)', tone: 'green', points: [[1, 0], [2, 1], [4, 2], [8, 3]] },
              { name: 'O(n)', tone: 'violet', points: [[1, 1], [8, 8]] },
              { name: 'O(n²)', tone: 'coral', points: [[1, 1], [8, 64]] },
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Um algoritmo é O(n²). Se a entrada **dobrar**, o número de passos...',
            options: ['dobra', 'quadruplica', 'continua igual', 'cresce só um passo'],
            answer: 1,
            explanation: '(2n)² = 4n². Dobrar a entrada multiplica o trabalho por 4. Em O(n) dobraria; em O(log n) cresceria um passo.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Big-O descreve **como os passos crescem com n**, ignorando constantes e olhando o pior caso. A ordem, do melhor ao pior: O(1), O(log n), O(n), O(n²).',
            'Daqui em diante, toda estrutura de dados e algoritmo será avaliado assim: qual o custo de buscar, inserir, ordenar?',
          ],
          visual: {
            type: 'table',
            columns: ['Notação', 'Nome', 'Exemplo', 'Passos se n = 1.000'],
            rows: [
              ['O(1)', 'constante', 'ler lista[i]', '1'],
              ['O(log n)', 'logarítmico', 'cortar ao meio', 'cerca de 10'],
              ['O(n)', 'linear', 'olhar um por um', '1.000'],
              ['O(n²)', 'quadrático', 'laço dentro de laço', '1.000.000'],
            ],
            highlightCols: [0],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'algoritmos-memoria-referencias',
      title: 'Memória e referências',
      minutes: 11,
      level: 'Iniciante',
      summary: 'Variáveis simples guardam valores; arrays e objetos guardam referências para um lugar na memória.',
      objectives: [
        'Descrever a memória como posições numeradas com valores',
        'Distinguir copiar um valor de copiar uma referência',
        'Prever o efeito de alterar um array por dois nomes diferentes',
        'Criar uma cópia independente de um array',
      ],
      steps: [
        {
          title: 'A memória é uma fileira de gavetas',
          kind: 'conceito',
          body: [
            'A memória do computador é uma enorme fileira de **posições numeradas**. O número é o **endereço**; o que está lá dentro é o **valor**.',
            'Quando você escreve {{js=`let idade = 30` | py=`idade = 30` | java=`int idade = 30` | cs=`int idade = 30`}}, a linguagem reserva uma gaveta, guarda o 30 nela e associa o nome `idade` ao endereço.',
          ],
          visual: {
            type: 'table',
            columns: ['Endereço', 'Nome', 'Valor'],
            rows: [
              ['1000', 'idade', '30'],
              ['1001', 'preco', '12.5'],
              ['1002', 'ativo', '{{js=true | py=True | java=true | cs=true}}'],
              ['1003', '—', '(livre)'],
            ],
            highlightRows: [0],
            caption: 'Nomes são apelidos para endereços.',
          },
        },
        {
          title: 'Valores simples são copiados',
          kind: 'exemplo',
          body: [
            'Números, textos e booleanos são **valores simples**. Em {{js=`let b = a` | py=`b = a` | java=`int b = a` | cs=`int b = a`}}, o valor é **copiado** para uma gaveta nova.',
            'Por isso mudar `b` depois não mexe em `a`: são duas gavetas independentes.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: L('let a = 5;', 'let b = a;', 'b = 7;', 'console.log(a, b);'),
              python: L('a = 5', 'b = a', 'b = 7', 'print(a, b)'),
              java: L('int a = 5;', 'int b = a;', 'b = 7;', 'System.out.println(a + " " + b);'),
              csharp: L('int a = 5;', 'int b = a;', 'b = 7;', 'Console.WriteLine($"{a} {b}");'),
            },
            highlight: [3, 4],
            vars: [
              { name: 'a', value: '5' },
              { name: 'b', value: '7', changed: true },
            ],
            output: ['5 7'],
          },
        },
        {
          title: 'Arrays guardam um endereço',
          kind: 'conceito',
          body: [
            'Um array pode ter milhares de itens, não cabe numa gaveta só. Então a variável guarda **onde** o array está: uma **referência**.',
            'Veja ao lado: `x` não contém a lista; contém uma seta para ela. A lista de verdade mora em outro lugar da memória.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Variável simples guarda o valor. Variável de array ou objeto guarda uma referência (um endereço) para ele.',
          },
          visual: refs({
            edges: [{ from: 'x', to: 'lista', label: 'aponta' }],
            activeNodes: ['x', 'lista'],
            activeEdges: ['x>lista'],
            badges: [{ node: 'x', text: '{{js=let x = [1, 2] | py=x = [1, 2] | java=List<Integer> x | cs=List<int> x}}', tone: 'info' }],
          }),
        },
        {
          title: 'Copiar a referência',
          kind: 'exemplo',
          body: [
            'Agora {{js=`let y = x` | py=`y = x` | java=`List<Integer> y = x` | cs=`List<int> y = x`}}. O que é copiado? O conteúdo de `x`, que é **o endereço**. Resultado: dois nomes apontando para a **mesma** lista.',
            'Não nasceu nenhum array novo. Só um segundo apelido para o mesmo lugar.',
          ],
          visual: refs({
            edges: [
              { from: 'x', to: 'lista', label: 'aponta' },
              { from: 'y', to: 'lista', label: 'aponta' },
            ],
            activeNodes: ['y', 'lista'],
            activeEdges: ['y>lista'],
            badges: [{ node: 'lista', text: 'um só objeto', tone: 'warn' }],
          }),
        },
        {
          title: 'Mudou por um nome, mudou por todos',
          kind: 'problema',
          body: [
            'Se {{js=`y.push(3)` | py=`y.append(3)` | java=`y.add(3)` | cs=`y.Add(3)`}} altera a lista, e `x` aponta para a mesma lista, então `x` também enxerga o 3.',
            'Esse é um dos erros mais comuns de quem está começando: achar que copiou os dados quando só copiou a seta.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: L('let x = [1, 2];', 'let y = x;', 'y.push(3);', 'console.log(x);'),
              python: L('x = [1, 2]', 'y = x', 'y.append(3)', 'print(x)'),
              java: L('List<Integer> x = new ArrayList<>(List.of(1, 2));', 'List<Integer> y = x;', 'y.add(3);', 'System.out.println(x);'),
              csharp: L('List<int> x = new List<int> { 1, 2 };', 'List<int> y = x;', 'y.Add(3);', 'Console.WriteLine($"[{string.Join(", ", x)}]");'),
            },
            highlight: [3, 4],
            vars: [
              { name: 'x', value: '→ [1, 2, 3]', changed: true },
              { name: 'y', value: '→ (mesma lista)' },
            ],
            output: { javascript: ['[ 1, 2, 3 ]'], python: ['[1, 2, 3]'], java: ['[1, 2, 3]'], csharp: ['[1, 2, 3]'] },
          },
          check: {
            type: 'mcq',
            prompt: 'Por que `x` mostra {{js=`[ 1, 2, 3 ]` | py=`[1, 2, 3]` | java=`[1, 2, 3]` | cs=`[1, 2, 3]`}} se só mexemos em `y`?',
            options: [
              'O {{js=JavaScript | py=Python | java=Java | cs=C#}} copia a lista para x automaticamente',
              'x e y guardam o mesmo endereço, ou seja, apontam para a mesma lista',
              '{{js=push | py=append | java=add | cs=Add}} altera todas as variáveis do programa',
            ],
            answer: 1,
            explanation: 'Em {{js=`let y = x` | py=`y = x` | java=`y = x` | cs=`y = x`}} copiou-se só a referência. Há uma única lista na memória, e {{js=push | py=append | java=add | cs=Add}} a modifica no lugar; qualquer nome que aponte para ela vê a mudança.',
          },
        },
        {
          title: 'Cópia de verdade',
          kind: 'exemplo',
          body: [
            'Para ter uma lista independente, é preciso **criar outra**: {{js=`let y = [...x]` | py=`y = list(x)` | java=`new ArrayList<>(x)` | cs=`new List<int>(x)`}} constrói uma lista nova com os mesmos itens.',
            'Agora há duas listas, cada uma com seu endereço. Mexer em uma não afeta a outra. A cópia custa **O(n)**, porque cada item é copiado.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'x', label: 'x', kind: 'box', x: 14, y: 26 },
              { id: 'y', label: 'y', kind: 'box', x: 14, y: 74 },
              { id: 'lista', label: 'lista [1, 2]', kind: 'db', x: 72, y: 26 },
              { id: 'copia', label: 'cópia [1, 2]', kind: 'db', x: 72, y: 74 },
            ],
            edges: [
              { from: 'x', to: 'lista' },
              { from: 'y', to: 'copia', label: '{{js=[...x] | py=list(x) | java=new ArrayList<>(x) | cs=new List<int>(x)}}' },
            ],
            activeNodes: ['y', 'copia'],
            activeEdges: ['y>copia'],
            badges: [{ node: 'copia', text: 'novo objeto', tone: 'ok' }],
          },
        },
        {
          title: 'Sua vez: funções e referências',
          kind: 'pratica',
          body: [
            'Quando você passa um array para uma função, ela recebe a **referência**. Então pode alterar a lista original com {{js=`push` | py=`append` | java=`add` | cs=`Add`}}.',
            'Mas trocar a variável local por outra lista ({{js=`lista = [0]` | py=`lista = [0]` | java=`lista = new ArrayList<>(List.of(0))` | cs=`lista = new List<int> { 0 }`}}) só muda o apelido dentro da função; o array de fora fica como estava.',
          ],
          visual: {
            type: 'code',
            code: codigoAdicionar,
            vars: [
              { name: 'nums', value: '→ [1]' },
              { name: 'lista', value: '(só dentro da função)' },
            ],
            note: 'Acompanhe: o que {{js=push | py=append | java=add | cs=Add}} faz? E a atribuição na linha 3?',
          },
          check: {
            type: 'output',
            prompt: 'O que o programa escreve?',
            code: codigoAdicionar,
            answer: { javascript: '1,9', python: '1,9', java: '[1, 9]', csharp: '1,9' },
            accept: ['1, 9', '[1, 9]', '[1,9]', '1 9', '1,9'],
            explanation:
              '{{js=push | py=append | java=add | cs=Add}}(9) altera o array original (que `nums` e `lista` compartilham), então nums vira [1, 9]. Já `lista = [0]` faz o apelido local apontar para outra lista; nums não é afetado.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Valores simples são **copiados**; arrays e objetos são acessados por **referência**. Dois nomes podem apontar para o mesmo objeto.',
            'Para uma cópia independente, crie um objeto novo ({{js=`[...x]` | py=`list(x)` | java=`new ArrayList<>(x)` | cs=`new List<int>(x)`}}). Ao desenhar estruturas como listas encadeadas e árvores, você usará exatamente essas setas.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Valor simples', points: ['número, texto, booleano', '{{js=let b = a | py=b = a | java=int b = a | cs=int b = a}} copia o valor', 'a e b são independentes'], tone: 'green' },
            right: { title: 'Array / objeto', points: ['variável guarda um endereço', '{{js=let y = x | py=y = x | java=y = x | cs=y = x}} copia a seta', 'x e y enxergam a mesma coisa'], tone: 'violet' },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'algoritmos-recursao-pilha',
      title: 'Recursão e a pilha de chamadas',
      minutes: 13,
      level: 'Intermediário',
      summary: 'Uma função que se chama com um problema menor, até chegar a um caso que ela resolve direto.',
      objectives: [
        'Identificar caso base e passo recursivo',
        'Acompanhar a execução de uma função recursiva pela pilha de chamadas',
        'Explicar por que falta de caso base causa estouro de pilha',
        'Reconhecer quando a recursão repete trabalho (Fibonacci)',
      ],
      steps: [
        {
          title: 'Um problema dentro do problema',
          kind: 'problema',
          body: [
            'O **fatorial** de 4 é 4 × 3 × 2 × 1 = 24. Mas repare: 4 × (3 × 2 × 1) é o mesmo que **4 × fatorial(3)**.',
            'Calcular o fatorial de n pede o fatorial de n−1: o mesmo problema, só que menor. Essa é a cara da recursão.',
          ],
          visual: {
            type: 'table',
            columns: ['n', 'fat(n)', 'em função do anterior'],
            rows: [
              ['1', '1', '1'],
              ['2', '2', '2 × fat(1)'],
              ['3', '6', '3 × fat(2)'],
              ['4', '24', '4 × fat(3)'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Caso base e passo recursivo',
          kind: 'conceito',
          body: [
            'Uma função **recursiva** chama a si mesma. Ela precisa de duas partes: o **caso base**, que responde direto e para a cadeia, e o **passo recursivo**, que reduz o problema e chama de novo.',
            'Em `fat`, o caso base é `n <= 1` (devolve 1). O passo recursivo é `n * fat(n - 1)`, e cada chamada fica mais perto do caso base.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Toda recursão correta tem um caso base alcançável: o argumento precisa se aproximar dele a cada chamada.',
          },
          visual: {
            type: 'code',
            code: codigoFat,
            highlight: { javascript: [2], python: [2, 3], java: [2], csharp: [2] },
            note: {
              javascript: 'Linha 2 = caso base. Linha 3 = passo recursivo.',
              python: 'Linhas 2 e 3 = caso base. Linha 4 = passo recursivo.',
              java: 'Linha 2 = caso base. Linha 3 = passo recursivo.',
              csharp: 'Linha 2 = caso base. Linha 3 = passo recursivo.',
            },
          },
        },
        {
          title: 'Descendo: as chamadas se empilham',
          kind: 'exemplo',
          body: [
            'Execute `fat(3)`. Ele precisa de `fat(2)`, que precisa de `fat(1)`. Nenhuma das duas pode terminar ainda: ficam **esperando** o resultado da próxima.',
            'Só `fat(1)` bate no caso base e responde sem chamar ninguém.',
          ],
          visual: pilhaFlow(
            [
              { node: 'c3', text: 'n = 3, espera', tone: 'warn' },
              { node: 'c2', text: 'n = 2, espera', tone: 'warn' },
              { node: 'c1', text: 'n = 1, caso base', tone: 'ok' },
            ],
            ['c3', 'c2', 'c1'],
            ['c3>c2', 'c2>c1'],
          ),
        },
        {
          title: 'Subindo: cada uma devolve',
          kind: 'exemplo',
          body: [
            '`fat(1)` devolve 1. Agora `fat(2)` pode concluir: 2 × 1 = 2. Depois `fat(3)` conclui: 3 × 2 = 6.',
            'As chamadas terminam em ordem **inversa** à que começaram: a última a entrar é a primeira a sair.',
          ],
          visual: pilhaFlow(
            [
              { node: 'c3', text: 'devolve 6', tone: 'ok' },
              { node: 'c2', text: 'devolve 2', tone: 'ok' },
              { node: 'c1', text: 'devolve 1', tone: 'ok' },
            ],
            ['c1', 'c2', 'c3'],
            [],
          ),
          check: {
            type: 'mcq',
            prompt: 'Qual valor `fat(2)` devolve quando recebe de volta o resultado de `fat(1)`?',
            options: ['1', '2', '3', '6'],
            answer: 1,
            explanation: '`fat(2)` calcula n * fat(n - 1) = 2 * 1 = 2. O 6 é o resultado de fat(3), que vem depois.',
          },
        },
        {
          title: 'A pilha de chamadas',
          kind: 'conceito',
          body: [
            'O computador controla essas chamadas pendentes com uma **pilha de chamadas** (call stack): cada chamada nova vai para o **topo**, e só a do topo executa.',
            'Quando a do topo termina, ela sai e a de baixo continua de onde parou. Uma pilha funciona como uma pilha de pratos: o último a entrar é o primeiro a sair.',
          ],
          visual: {
            type: 'array',
            cells: [
              { value: 'fat(3)', state: 'dim' },
              { value: 'fat(2)', state: 'dim' },
              { value: 'fat(1)', state: 'active' },
            ],
            pointers: [{ index: 2, label: 'topo' }],
            caption: 'Pilha no momento do caso base: fat(1) no topo, as outras esperando.',
          },
        },
        {
          title: 'Sem caso base: estouro de pilha',
          kind: 'problema',
          body: [
            'A pilha tem tamanho limitado. Se a função se chama para sempre, as chamadas se empilham até o espaço acabar: **stack overflow**.',
            'Esse é o erro clássico: esquecer o caso base, ou fazer o argumento **se afastar** dele em vez de se aproximar.',
          ],
          callout: { label: 'REPARE', text: 'Cada chamada pendente ocupa memória. Recursão de profundidade n usa espaço O(n) na pilha.' },
          visual: {
            type: 'code',
            code: {
              javascript: L('function contar(n) {', '  return contar(n + 1);', '}', 'contar(1);'),
              python: L('def contar(n):', '    return contar(n + 1)', 'contar(1)'),
              java: L('static int contar(int n) {', '  return contar(n + 1);', '}', 'contar(1);'),
              csharp: L('int contar(int n) {', '  return contar(n + 1);', '}', 'contar(1);'),
            },
            highlight: [2],
            output: {
              javascript: ['RangeError: Maximum call stack size exceeded'],
              python: ['RecursionError: maximum recursion depth exceeded'],
              java: ['Exception in thread "main" java.lang.StackOverflowError'],
              csharp: ['Stack overflow.'],
            },
            note: 'Nenhuma condição para parar.',
          },
        },
        {
          title: 'Recursão que repete trabalho',
          kind: 'pratica',
          body: [
            'Fibonacci: cada número é a soma dos dois anteriores, `f(n) = f(n-1) + f(n-2)`, com `f(0) = f(1) = 1`. Cada chamada gera **duas**, e a árvore cresce rápido.',
            'Repare em `f(2)`: ele é calculado **duas vezes**, cada uma com sua subárvore. Para n grande, esse retrabalho explode. Guarde essa ideia: ela volta na programação dinâmica.',
          ],
          visual: fibTree(true),
          check: {
            type: 'numeric',
            prompt: 'Na árvore de `f(4)`, quantas vezes o valor `f(2)` é calculado?',
            answer: 2,
            explanation: 'Uma vez dentro de f(3) e outra diretamente em f(4). Cada uma recalcula f(1) e f(0).',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Recursão = **caso base** + **passo recursivo** que reduz o problema. As chamadas pendentes vivem na **pilha de chamadas**, e terminam de trás para frente.',
            'Sem caso base alcançável, a pilha estoura. E recursão ingênua pode repetir o mesmo cálculo muitas vezes, como no Fibonacci.',
          ],
          visual: fibTree(false),
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: fundamentos de algoritmos',
    intro: 'Dez questões sobre Big-O, memória e referências e recursão. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Você precisa achar o **maior** valor numa lista **desordenada** de n números, olhando um por um. Qual é a complexidade?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        explanation: 'Sem ordem alguma, é preciso olhar todos os n itens ao menos uma vez para ter certeza de qual é o maior: O(n).',
      },
      {
        type: 'numeric',
        prompt: 'Quantas vezes é preciso dividir 1.024 ao meio até sobrar 1 elemento?',
        answer: 10,
        explanation: '1024 → 512 → 256 → 128 → 64 → 32 → 16 → 8 → 4 → 2 → 1 são 10 divisões, porque 2¹⁰ = 1.024. É o que o O(log n) mede.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: {
          javascript: L('let a = [1, 2];', 'let b = a;', 'b.push(3);', 'console.log(a.length);'),
          python: L('a = [1, 2]', 'b = a', 'b.append(3)', 'print(len(a))'),
          java: L('List<Integer> a = new ArrayList<>(List.of(1, 2));', 'List<Integer> b = a;', 'b.add(3);', 'System.out.println(a.size());'),
          csharp: L('List<int> a = new List<int> { 1, 2 };', 'List<int> b = a;', 'b.Add(3);', 'Console.WriteLine(a.Count);'),
        },
        answer: '3',
        explanation: '`b = a` copia a referência: há uma única lista. O {{js=push | py=append | java=add | cs=Add}} por b a altera, e a enxerga o novo item. Tamanho 3.',
      },
      {
        type: 'mcq',
        prompt: 'Qual a complexidade deste trecho (dois laços **em sequência**, não aninhados)?',
        code: {
          javascript: L('for (let i = 0; i < n; i++) { /* ... */ }', 'for (let j = 0; j < n; j++) { /* ... */ }'),
          python: L('for i in range(n):', '    ...', 'for j in range(n):', '    ...'),
          java: L('for (int i = 0; i < n; i++) { /* ... */ }', 'for (int j = 0; j < n; j++) { /* ... */ }'),
          csharp: L('for (int i = 0; i < n; i++) { /* ... */ }', 'for (int j = 0; j < n; j++) { /* ... */ }'),
        },
        options: ['O(1)', 'O(n)', 'O(n²)', 'O(log n)'],
        answer: 1,
        explanation: 'Um laço faz n passos e o outro mais n: 2n passos. Big-O ignora a constante 2, então é O(n). Só laços **aninhados** multiplicam.',
      },
      {
        type: 'bugline',
        prompt: 'Esta função deveria somar 1 + 2 + ... + n. Em qual linha está o bug?',
        code: {
          javascript: L('function soma(n) {', '  if (n === 0) return 0;', '  return n + soma(n + 1);', '}'),
          python: L('def soma(n):', '    if n == 0:', '        return 0', '    return n + soma(n + 1)'),
          java: L('static int soma(int n) {', '  if (n == 0) return 0;', '  return n + soma(n + 1);', '}'),
          csharp: L('int soma(int n) {', '  if (n == 0) return 0;', '  return n + soma(n + 1);', '}'),
        },
        answer: { javascript: 3, python: 4, java: 3, csharp: 3 },
        explanation: 'O argumento deveria diminuir (n − 1) para chegar ao caso base {{js=n === 0 | py=n == 0 | java=n == 0 | cs=n == 0}}. Com n + 1 ele se afasta do caso base e a pilha estoura.',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem em que acontecem as ações ao executar `fat(3)`.',
        items: [
          'fat(3) chama fat(2)',
          'fat(2) chama fat(1)',
          'fat(1) devolve 1 (caso base)',
          'fat(2) devolve 2',
          'fat(3) devolve 6',
        ],
        explanation: 'As chamadas descem empilhando até o caso base; depois cada uma devolve para a que a chamou, em ordem inversa: a última a entrar é a primeira a sair.',
      },
      {
        type: 'multi',
        prompt: 'Marque todas as afirmações **verdadeiras** sobre referências em {{js=JavaScript | py=Python | java=Java | cs=C#}}.',
        options: [
          'Em {{js=`let b = a` | py=`b = a` | java=`List<Integer> b = a` | cs=`List<int> b = a`}}, com `a` sendo uma lista, `b` aponta para a mesma lista',
          'Em {{js=`let y = x` | py=`y = x` | java=`int y = x` | cs=`int y = x`}}, com `x` sendo número, mudar `y` também muda `x`',
          'Uma função que recebe uma lista pode alterá-la com {{js=`push` | py=`append` | java=`add` | cs=`Add`}}',
          '{{js=`[...x]` | py=`list(x)` | java=`new ArrayList<>(x)` | cs=`new List<int>(x)`}} cria uma lista nova e independente com os mesmos itens',
        ],
        answers: [0, 2, 3],
        explanation: 'Listas são passadas e copiadas por referência, então a e b compartilham o objeto e uma função pode alterá-lo. {{js=`[...x]` | py=`list(x)` | java=`new ArrayList<>(x)` | cs=`new List<int>(x)`}} faz uma cópia. Números são copiados por valor: a segunda afirmação é falsa.',
      },
      {
        type: 'mcq',
        prompt: 'Um algoritmo O(n²) leva 1 segundo para n = 100. Aproximadamente quanto leva para n = 200?',
        options: ['2 segundos', '3 segundos', '8 segundos', '4 segundos'],
        answer: 3,
        explanation: 'Dobrar n em O(n²) multiplica os passos por 2² = 4. Então cerca de 4 segundos. Em O(n) seriam 2 segundos.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: {
          javascript: L('function f(n) {', '  if (n === 0) return 0;', '  return (n % 2) + f(n - 1);', '}', 'console.log(f(5));'),
          python: L('def f(n):', '    if n == 0:', '        return 0', '    return (n % 2) + f(n - 1)', 'print(f(5))'),
          java: L('static int f(int n) {', '  if (n == 0) return 0;', '  return (n % 2) + f(n - 1);', '}', 'System.out.println(f(5));'),
          csharp: L('int f(int n) {', '  if (n == 0) return 0;', '  return (n % 2) + f(n - 1);', '}', 'Console.WriteLine(f(5));'),
        },
        answer: '3',
        explanation: 'f(5) = 1 + f(4); f(4) = 0 + f(3); f(3) = 1 + f(2); f(2) = 0 + f(1); f(1) = 1 + f(0); f(0) = 0. Soma: 1+0+1+0+1 = 3 (conta os números ímpares de 1 a 5).',
      },
      {
        type: 'numeric',
        prompt: 'Usando `f(n) = f(n-1) + f(n-2)` com casos base f(0) e f(1), quantas **chamadas** (contando a primeira) são feitas ao executar `f(4)`?',
        answer: 9,
        explanation: 'Chamadas c(0) = c(1) = 1 e c(n) = 1 + c(n−1) + c(n−2): c(2) = 3, c(3) = 5, c(4) = 9. É a árvore completa de f(4), com 9 nós.',
      },
    ],
  },
};
