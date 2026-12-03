import type { ArrayVisual, CellState, CodeByLang, FlowVisual, Phase } from '../types';

/** Junta linhas de código numa string. */
const L = (...linhas: string[]) => linhas.join('\n');

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Array de números com estados por índice e ponteiros. */
const arr = (
  valores: (number | string)[],
  estados: Record<number, CellState>,
  pointers: { index: number; label: string }[],
  caption?: string,
): ArrayVisual => ({
  type: 'array',
  cells: valores.map((value, i) => ({ value, state: estados[i] ?? 'default' })),
  pointers,
  caption,
});

const somaAlvo = [1, 3, 4, 6, 8, 11];

/** Rótulo do "nada" nos diagramas: `null` (JS/Java/C#) ou `None` (Python). */
const NULO = '{{js=null | py=None | java=null | cs=null}}';

/** Definição do nó da lista (e como criar nós) em cada linguagem: os visuais de código rodam de verdade. */
const NO_JS = 'const no = (valor, next = null) => ({ valor, next });';
const NO_PY = L('class No:', '    def __init__(self, valor, next=None):', '        self.valor = valor', '        self.next = next');
const NO_JAVA = L('class No {', '  int valor; No next;', '  No(int valor, No next) { this.valor = valor; this.next = next; }', '}');
const NO_CS = L('class No {', '  public int valor;', '  public No? next;', '  public No(int valor, No? next = null) { this.valor = valor; this.next = next; }', '}');

/** Percorrer a lista 4 → 8 → 15 (nó + construção + laço). */
const codigoPercorrer: CodeByLang = {
  javascript: L(NO_JS, 'const head = no(4, no(8, no(15)));', 'let atual = head;', 'while (atual !== null) {', '  console.log(atual.valor);', '  atual = atual.next;', '}'),
  python: L(NO_PY, 'head = No(4, No(8, No(15)))', 'atual = head', 'while atual is not None:', '    print(atual.valor)', '    atual = atual.next'),
  java: L(NO_JAVA, 'No head = new No(4, new No(8, new No(15, null)));', 'No atual = head;', 'while (atual != null) {', '  System.out.println(atual.valor);', '  atual = atual.next;', '}'),
  csharp: L(NO_CS, 'No head = new No(4, new No(8, new No(15)));', 'No? atual = head;', 'while (atual != null) {', '  Console.WriteLine(atual.valor);', '  atual = atual.next;', '}'),
};

/** Inserir "novo" depois de a: a ordem das duas atribuições é o ensino. */
const codigoInserir: CodeByLang = {
  javascript: L('// inserir "novo" depois de a (valor 8)', 'novo.next = a.next;  // 1º: novo aponta para o 15', 'a.next = novo;       // 2º: a aponta para novo'),
  python: L('# inserir "novo" depois de a (valor 8)', 'novo.next = a.next  # 1º: novo aponta para o 15', 'a.next = novo       # 2º: a aponta para novo'),
  java: L('// inserir "novo" depois de a (valor 8)', 'novo.next = a.next;  // 1º: novo aponta para o 15', 'a.next = novo;       // 2º: a aponta para novo'),
  csharp: L('// inserir "novo" depois de a (valor 8)', 'novo.next = a.next;  // 1º: novo aponta para o 15', 'a.next = novo;       // 2º: a aponta para novo'),
};

/** Lista encadeada 4 → 8 → 15 → null (posições fixas para animar). */
const lista = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'head', label: 'head', kind: 'box', x: 10, y: 28 },
    { id: 'n4', label: '4', kind: 'box', x: 30, y: 72 },
    { id: 'n8', label: '8', kind: 'box', x: 50, y: 28 },
    { id: 'n15', label: '15', kind: 'box', x: 70, y: 72 },
    { id: 'nulo', label: NULO, kind: 'box', x: 90, y: 28 },
  ],
  edges: [
    { from: 'head', to: 'n4' },
    { from: 'n4', to: 'n8', label: 'next' },
    { from: 'n8', to: 'n15' },
    { from: 'n15', to: 'nulo' },
  ],
  ...over,
});

const indices7 = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ index: i, label: String(i) }));

const tabela = (valores: string[], estados: Record<number, CellState>, caption: string): ArrayVisual => ({
  type: 'array',
  cells: valores.map((value, i) => ({ value, state: estados[i] ?? 'default' })),
  pointers: indices7,
  caption,
});

/** Pilha de pratos: último elemento é o topo. */
const pilha = (itens: string[], caption: string, ativo?: number): ArrayVisual => ({
  type: 'array',
  cells: itens.map((value, i) => ({ value, state: i === (ativo ?? itens.length - 1) ? ('active' as const) : ('default' as const) })),
  pointers: [{ index: ativo ?? itens.length - 1, label: 'topo' }],
  caption,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'algoritmos-f2',
  title: 'Estruturas lineares',
  summary: 'Arrays, listas encadeadas, pilhas, filas e tabelas hash: como cada uma guarda os dados e quanto custa usá-la.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'algoritmos-arrays-dois-ponteiros',
      title: 'Arrays e a técnica dos dois ponteiros',
      minutes: 12,
      level: 'Iniciante',
      summary: 'Como o array vive na memória, o custo de inserir no meio e como dois índices resolvem problemas em uma só passada.',
      objectives: [
        'Explicar por que o acesso por índice é O(1)',
        'Justificar por que inserir no meio de um array é O(n)',
        'Aplicar dois ponteiros vindos das pontas para inverter um array',
        'Resolver soma-alvo em array ordenado em O(n)',
      ],
      steps: [
        {
          title: 'Gavetas coladas',
          kind: 'conceito',
          body: [
            'Um **array** guarda seus itens em posições **contíguas** da memória, uma colada na outra. Como todo item ocupa o mesmo espaço, o endereço de `a[i]` sai de uma conta: endereço inicial + i × tamanho.',
            'Por isso ler ou escrever em qualquer posição custa **O(1)**: o computador pula direto, sem percorrer nada.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Array = acesso por índice instantâneo, porque os itens estão lado a lado e a posição é calculada.' },
          visual: arr([10, 20, 30, 40, 50, 60], { 3: 'match' }, [{ index: 3, label: 'a[3]' }], 'a[3] vai direto ao 40: um passo.'),
        },
        {
          title: 'O preço de inserir no meio',
          kind: 'problema',
          body: [
            'Como os itens estão colados, não há espaço livre entre eles. Para inserir o 30 na posição 2, é preciso **empurrar** todos os itens seguintes uma casa para a direita.',
            'No pior caso (inserir no início) são n deslocamentos: **O(n)**. O mesmo vale para remover do meio, que puxa tudo de volta.',
          ],
          visual: {
            type: 'array',
            cells: [10, 20, 40, 50, 60].map((v) => ({ value: v })),
            rows: [
              {
                label: 'depois',
                cells: [
                  { value: 10 },
                  { value: 20 },
                  { value: 30, state: 'match' },
                  { value: 40, state: 'active' },
                  { value: 50, state: 'active' },
                  { value: 60, state: 'active' },
                ],
              },
            ],
            caption: 'Inserir o 30 na posição 2 desloca 3 itens (em destaque).',
          },
        },
        {
          title: 'Problema: inverter o array',
          kind: 'problema',
          body: [
            'Queremos transformar `[1, 2, 3, 4, 5, 6]` em `[6, 5, 4, 3, 2, 1]`, **sem criar outro array**.',
            'Ideia: o primeiro item deve trocar de lugar com o último, o segundo com o penúltimo, e assim por diante. Dois ponteiros: **i** começa no início e **j** no fim.',
          ],
          visual: arr([1, 2, 3, 4, 5, 6], { 0: 'active', 5: 'active' }, [{ index: 0, label: 'i' }, { index: 5, label: 'j' }]),
        },
        {
          title: 'Troca e aproxima',
          kind: 'exemplo',
          body: [
            'Troque `a[i]` com `a[j]`. Depois avance `i` e recue `j`: os dois caminham um para o outro, e o par das pontas já está certo.',
            'Repita até os ponteiros se encontrarem ou se cruzarem (`i >= j`). Cada elemento é visitado uma vez só.',
          ],
          visual: arr([6, 2, 3, 4, 5, 1], { 0: 'done', 5: 'done', 1: 'active', 4: 'active' }, [{ index: 1, label: 'i' }, { index: 4, label: 'j' }], 'Primeira troca feita; i e j se aproximaram.'),
        },
        {
          title: 'No código',
          kind: 'exemplo',
          body: [
            'A condição `i < j` garante que paramos no meio. Com 6 itens são 3 trocas; com 7 itens, o do meio fica onde está.',
            'Custo: no máximo n/2 trocas, ou seja, **O(n)** de tempo e **O(1)** de memória extra, já que só usamos duas variáveis.',
          ],
          callout: { label: 'REPARE', text: 'Sem a técnica, a saída natural seria um laço dentro de outro (O(n²)) ou um array extra. Dois ponteiros resolvem em uma passada.' },
          visual: {
            type: 'code',
            code: {
              javascript: L('function inverter(a) {', '  let i = 0, j = a.length - 1;', '  while (i < j) {', '    [a[i], a[j]] = [a[j], a[i]];', '    i++;', '    j--;', '  }', '}'),
              python: L('def inverter(a):', '    i, j = 0, len(a) - 1', '    while i < j:', '        a[i], a[j] = a[j], a[i]', '        i += 1', '        j -= 1'),
              java: L('static void inverter(int[] a) {', '  int i = 0, j = a.length - 1;', '  while (i < j) {', '    int t = a[i]; a[i] = a[j]; a[j] = t;', '    i++;', '    j--;', '  }', '}'),
              csharp: L('void inverter(int[] a) {', '  int i = 0, j = a.Length - 1;', '  while (i < j) {', '    (a[i], a[j]) = (a[j], a[i]);', '    i++;', '    j--;', '  }', '}'),
            },
            highlight: [4, 5, 6],
            vars: [
              { name: 'i', value: '1', changed: true },
              { name: 'j', value: '4', changed: true },
              { name: 'a', value: '[6, 2, 3, 4, 5, 1]' },
            ],
          },
        },
        {
          title: 'Soma-alvo em array ordenado',
          kind: 'problema',
          body: [
            'Outro problema: no array **ordenado** `[1, 3, 4, 6, 8, 11]`, existem dois itens que somam **10**?',
            'A força bruta testaria todos os pares: O(n²). Mas a ordenação ajuda: com i no menor e j no maior, olhe a soma. Se for maior que o alvo, só **diminuir j** pode ajudar; se for menor, só **aumentar i**.',
          ],
          visual: arr(somaAlvo, { 0: 'active', 5: 'active' }, [{ index: 0, label: 'i' }, { index: 5, label: 'j' }], 'a[i] + a[j] = 1 + 11 = 12, maior que 10.'),
          check: {
            type: 'mcq',
            prompt: 'Com i = 1 (valor 3) e j = 4 (valor 8) e alvo 10, a soma é 11. Qual ponteiro deve se mover?',
            options: ['i avança (aumenta a soma)', 'j recua (diminui a soma)', 'os dois avançam', 'nenhum: já achamos'],
            answer: 1,
            explanation: '11 > 10, então precisamos de uma soma menor. Recuar j troca o 8 por um valor menor (o 6). Avançar i só aumentaria a soma (4 + 8 = 12), porque o array é ordenado.',
          },
        },
        {
          title: 'Sua vez: acompanhe até achar',
          kind: 'pratica',
          body: [
            'Siga a regra: (0,5) soma 12 → j recua. (0,4) soma 9 → i avança. (1,4) soma 11 → j recua. (1,3) soma 9 → i avança. (2,3) soma 10: **achou**.',
            'Cada passo descarta um candidato inteiro, então o laço dá no máximo n−1 voltas: **O(n)**.',
          ],
          visual: arr(somaAlvo, { 2: 'match', 3: 'match', 0: 'dim', 1: 'dim', 4: 'dim', 5: 'dim' }, [{ index: 2, label: 'i' }, { index: 3, label: 'j' }], 'a[2] + a[3] = 4 + 6 = 10.'),
          check: {
            type: 'numeric',
            prompt: 'Quantas somas foram calculadas até encontrar o par (contando a que deu 10)?',
            answer: 5,
            explanation: 'Os pares testados foram (0,5), (0,4), (1,4), (1,3) e (2,3): 5 somas. Sem a técnica, seriam até 15 pares.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'No array, acesso por índice é O(1), mas inserir ou remover no meio é O(n). A técnica dos **dois ponteiros** (pontas indo ao centro, ou um seguindo o outro) transforma problemas O(n²) em O(n).',
            'Na próxima lição, uma estrutura que inverte essa troca: inserir é barato, mas acessar por posição não é.',
          ],
          visual: {
            type: 'table',
            columns: ['Operação no array', 'Custo'],
            rows: [
              ['Ler / escrever a[i]', 'O(1)'],
              ['Buscar um valor (sem ordem)', 'O(n)'],
              ['Inserir / remover no meio', 'O(n)'],
              ['Dois ponteiros (inverter, soma-alvo)', 'O(n)'],
            ],
            highlightRows: [3],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'algoritmos-listas-encadeadas',
      title: 'Listas encadeadas',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Nós ligados por referências: inserir e remover viram trocas de ponteiro, mas acessar por posição exige caminhar.',
      objectives: [
        'Descrever um nó (valor + referência para o próximo)',
        'Percorrer uma lista a partir do head',
        'Inserir no início e depois de um nó na ordem certa',
        'Comparar os custos com os de um array',
      ],
      steps: [
        {
          title: 'Fugindo do deslocamento',
          kind: 'problema',
          body: [
            'Na lição anterior, inserir no começo de um array obrigava a empurrar todos os itens. E se cada item soubesse **onde está o próximo**, em vez de ficar colado nele?',
            'É a **lista encadeada**: itens espalhados pela memória, ligados por referências (as setas da lição de memória).',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Array', points: ['Itens lado a lado', 'a[i] em O(1)', 'Inserir no início: O(n)'], tone: 'coral' },
            right: { title: 'Lista encadeada', points: ['Cada nó aponta para o próximo', 'Acessar o i-ésimo: O(n)', 'Inserir no início: O(1)'], tone: 'green' },
          },
        },
        {
          title: 'O nó e o next',
          kind: 'conceito',
          body: [
            'Cada **nó** guarda dois campos: o **valor** e o **next**, a referência para o nó seguinte. O último nó aponta para {{js=`null` | py=`None` | java=`null` | cs=`null`}}, que significa "acabou".',
            'A lista inteira é conhecida por um único ponteiro, o **head**, que aponta para o primeiro nó. Perder o head é perder a lista.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Não existe a[3]. Para chegar ao quarto nó você precisa passar pelos três primeiros, seguindo as setas.' },
          visual: lista({ activeNodes: ['head', 'n4'], activeEdges: ['head>n4'], badges: [{ node: 'head', text: 'só ele é guardado', tone: 'info' }] }),
        },
        {
          title: 'Percorrendo',
          kind: 'exemplo',
          body: [
            'Para visitar todos os nós, comece em `atual = head` e vá seguindo `atual.next` até chegar em {{js=`null` | py=`None` | java=`null` | cs=`null`}}.',
            'Aqui `atual` já passou pelo 4 e está no 8. Visitar tudo custa **O(n)**, uma visita por nó.',
          ],
          visual: lista({
            activeNodes: ['n8'],
            activeEdges: ['n4>n8'],
            packets: [{ edge: 'n4>n8', label: 'atual' }],
            badges: [{ node: 'n8', text: 'atual', tone: 'info' }, { node: 'n4', text: 'visitado', tone: 'ok' }],
          }),
        },
        {
          title: 'Percorrer em código',
          kind: 'pratica',
          body: [
            'O laço é curto: enquanto `atual` não for {{js=`null` | py=`None` | java=`null` | cs=`null`}}, use o valor e avance. Cada volta troca `atual` pelo próximo nó.',
            'Para chegar ao nó 15 partindo do head, o laço visita o 4, depois o 8, depois o 15.',
          ],
          visual: {
            type: 'code',
            code: codigoPercorrer,
            highlight: { javascript: [5, 6], python: [8], java: [8, 9], csharp: [9, 10] },
            vars: [
              { name: 'atual', value: '→ nó 8', changed: true },
              { name: 'visitados', value: '4, 8' },
            ],
            output: ['4', '8'],
          },
          check: {
            type: 'numeric',
            prompt: 'Quantos nós o laço visita ao percorrer a lista 4 → 8 → 15 do início ao fim?',
            answer: 3,
            explanation: 'Uma visita por nó: 4, 8 e 15. Em geral n visitas, ou seja, O(n).',
          },
        },
        {
          title: 'Inserir no início: O(1)',
          kind: 'exemplo',
          body: [
            'Para colocar o 2 na frente: crie o nó, faça `novo.next = head` e depois `head = novo`. Duas atribuições, não importa o tamanho da lista.',
            'Nenhum item foi deslocado. Compare com o array, onde o mesmo trabalho seria O(n).',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'head', label: 'head', kind: 'box', x: 10, y: 28 },
              { id: 'novo', label: '2', kind: 'box', x: 10, y: 72 },
              { id: 'n4', label: '4', kind: 'box', x: 30, y: 72 },
              { id: 'n8', label: '8', kind: 'box', x: 50, y: 28 },
              { id: 'n15', label: '15', kind: 'box', x: 70, y: 72 },
              { id: 'nulo', label: NULO, kind: 'box', x: 90, y: 28 },
            ],
            edges: [
              { from: 'head', to: 'novo', label: '2º' },
              { from: 'novo', to: 'n4', label: '1º' },
              { from: 'n4', to: 'n8' },
              { from: 'n8', to: 'n15' },
              { from: 'n15', to: 'nulo' },
            ],
            activeNodes: ['head', 'novo', 'n4'],
            activeEdges: ['head>novo', 'novo>n4'],
            badges: [{ node: 'novo', text: 'novo nó', tone: 'ok' }],
          },
        },
        {
          title: 'No meio, a ordem importa',
          kind: 'problema',
          body: [
            'Para inserir depois do nó `a` (o 8): primeiro faça o novo apontar para o resto (`novo.next = a.next`), e só **depois** aponte `a` para o novo.',
            'Se inverter, `a.next` passa a ser o novo antes de você guardar quem vinha depois: o resto da lista (o 15) fica sem nenhuma referência e se perde.',
          ],
          callout: { label: 'REPARE', text: 'Com ponteiros, a ordem das atribuições é tudo. Antes de sobrescrever uma referência, guarde para onde ela apontava.' },
          visual: {
            type: 'code',
            code: codigoInserir,
            highlight: [2],
            vars: [
              { name: 'novo.next', value: '→ nó 15', changed: true },
              { name: 'a.next', value: '→ nó 15 (ainda)' },
            ],
            note: 'A inserção em si é O(1), mas achar o nó a custa O(n).',
          },
          check: {
            type: 'mcq',
            prompt: 'Se executarmos `a.next = novo` **antes** de `novo.next = a.next`, o que acontece?',
            options: [
              'Funciona do mesmo jeito',
              'O resto da lista fica perdido e novo aponta para si mesmo',
              'O novo vai para o início da lista',
            ],
            answer: 1,
            explanation: 'Depois de `a.next = novo`, ler `a.next` devolve o próprio novo. Então `novo.next = novo` e ninguém mais aponta para o 15 e o que vem depois.',
          },
        },
        {
          title: 'Remover: pular o nó',
          kind: 'exemplo',
          body: [
            'Para remover o 8, faça o nó anterior (o 4) apontar direto para o seguinte: `anterior.next = anterior.next.next`. O 8 fica sem ninguém apontando para ele e a memória é recuperada.',
            'Se você já tem o nó anterior, remover é **O(1)**. Achar esse anterior é que custa O(n).',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'head', label: 'head', kind: 'box', x: 10, y: 28 },
              { id: 'n4', label: '4', kind: 'box', x: 30, y: 72 },
              { id: 'n8', label: '8', kind: 'box', x: 50, y: 28 },
              { id: 'n15', label: '15', kind: 'box', x: 70, y: 72 },
              { id: 'nulo', label: NULO, kind: 'box', x: 90, y: 28 },
            ],
            edges: [
              { from: 'head', to: 'n4' },
              { from: 'n4', to: 'n15', label: 'pula' },
              { from: 'n8', to: 'n15', dashed: true },
              { from: 'n15', to: 'nulo' },
            ],
            activeNodes: ['head', 'n4', 'n15', 'nulo'],
            activeEdges: ['n4>n15'],
            badges: [{ node: 'n8', text: 'removido', tone: 'bad' }],
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Lista encadeada: nós com valor e `next`, acessada pelo `head`. Inserir ou remover perto de um nó que você já tem é O(1); chegar até ele, ou acessar a i-ésima posição, é O(n).',
            'Nem array nem lista são "melhores": a escolha depende de quais operações o seu programa mais faz.',
          ],
          visual: {
            type: 'table',
            columns: ['Operação', 'Array', 'Lista encadeada'],
            rows: [
              ['Acessar a i-ésima posição', 'O(1)', 'O(n)'],
              ['Inserir no início', 'O(n)', 'O(1)'],
              ['Inserir depois de um nó que já temos', 'O(n)', 'O(1)'],
              ['Buscar um valor', 'O(n)', 'O(n)'],
            ],
            highlightCols: [1, 2],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'algoritmos-pilhas-filas',
      title: 'Pilhas e filas',
      minutes: 11,
      level: 'Iniciante',
      summary: 'Duas estruturas simples que só mexem nas pontas: a pilha (último a entrar, primeiro a sair) e a fila (primeiro a entrar, primeiro a sair).',
      objectives: [
        'Aplicar push e pop numa pilha e enqueue e dequeue numa fila',
        'Distinguir LIFO de FIFO',
        'Usar uma pilha para conferir parênteses balanceados',
        'Escolher entre pilha e fila para um problema',
      ],
      steps: [
        {
          title: 'Pilha de pratos',
          kind: 'conceito',
          body: [
            'Numa pilha de pratos você só coloca e tira pelo **topo**. O último prato colocado é o primeiro a sair: regra **LIFO** (last in, first out).',
            'A **pilha** (stack) tem duas operações: `push` (empilha) e `pop` (desempilha o topo). As duas custam **O(1)**, porque só mexem em uma ponta.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Restringir o acesso é a vantagem: só o topo é visível, então as operações são sempre rápidas e a ordem é previsível.' },
          visual: pilha(['A', 'B', 'C'], 'Pilha com A, B e C. O topo é o C.'),
        },
        {
          title: 'push: empilhando',
          kind: 'exemplo',
          body: [
            '`push("D")` coloca o D no topo. Os que estavam lá continuam onde estão, agora "embaixo".',
            'Num array, o topo é simplesmente o fim: `push` acrescenta ao final, sem deslocar ninguém.',
          ],
          visual: pilha(['A', 'B', 'C', 'D'], 'Depois de push("D"): o topo agora é o D.'),
        },
        {
          title: 'pop: desempilhando',
          kind: 'pratica',
          body: [
            '`pop()` remove e devolve o topo. Aqui sai o D, e o C volta a ser o topo.',
            'Tentar `pop` numa pilha vazia é um erro clássico: confira antes se há algo para tirar.',
          ],
          visual: pilha(['A', 'B', 'C'], 'pop() devolveu o D. O topo é o C de novo.'),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: {
              javascript: L('const p = [];', 'p.push(1);', 'p.push(2);', 'p.pop();', 'p.push(5);', 'console.log(p.pop());'),
              python: L('p = []', 'p.append(1)', 'p.append(2)', 'p.pop()', 'p.append(5)', 'print(p.pop())'),
              java: L('Stack<Integer> p = new Stack<>();', 'p.push(1);', 'p.push(2);', 'p.pop();', 'p.push(5);', 'System.out.println(p.pop());'),
              csharp: L('Stack<int> p = new Stack<int>();', 'p.Push(1);', 'p.Push(2);', 'p.Pop();', 'p.Push(5);', 'Console.WriteLine(p.Pop());'),
            },
            answer: '5',
            explanation: 'Pilha: [1] → [1,2] → pop tira o 2 → [1] → push 5 → [1,5] → pop devolve o 5, o último a entrar.',
          },
        },
        {
          title: 'Uso real: parênteses balanceados',
          kind: 'exemplo',
          body: [
            'Como checar se `([])` está bem fechado? Empilhe cada abertura. Ao ler um fechamento, o topo precisa ser a abertura **correspondente**; se for, desempilhe.',
            'Aqui já lemos `(` e `[` e o próximo caractere é `]`: o topo é `[`, combina, sai. No fim, a pilha precisa estar vazia. Isso é O(n).',
          ],
          visual: pilha(['(', '['], 'Lido "([": pilha com ( e [. Chega "]": combina com o topo [.'),
          check: {
            type: 'mcq',
            prompt: 'Para a string `([)]`, o que o algoritmo conclui ao ler o `)`?',
            options: ['Está balanceada, todos os tipos aparecem', 'Não está: o topo é `[`, que não combina com `)`', 'Não está: sobrou um parêntese no final'],
            answer: 1,
            explanation: 'Depois de ler `(` e `[`, o topo é `[`. O `)` exige que o topo seja `(`, então os pares estão cruzados e a string é inválida, mesmo tendo a mesma quantidade de aberturas e fechamentos.',
          },
        },
        {
          title: 'Fila do banco',
          kind: 'conceito',
          body: [
            'Na **fila** o primeiro a chegar é o primeiro a sair: regra **FIFO** (first in, first out). Entra por um lado (o **fim**), sai pelo outro (a **frente**).',
            'As operações são `enqueue` (entra no fim) e `dequeue` (sai da frente). Ambas devem ser O(1).',
          ],
          visual: arr(['Ana', 'Bia', 'Caio'], { 0: 'active', 2: 'active' }, [{ index: 0, label: 'frente' }, { index: 2, label: 'fim' }], 'Ana chegou primeiro e será a primeira a sair.'),
        },
        {
          title: 'enqueue e dequeue',
          kind: 'exemplo',
          body: [
            '`dequeue()` atende a Ana, que sai da frente. Depois `enqueue("Duda")` põe a Duda no fim. A fila andou: agora Bia é a frente.',
            'Atenção: num array puro, tirar do começo desloca todo mundo (O(n)). Implementações de fila usam dois índices que avançam, ou uma lista encadeada com ponteiros para as duas pontas.',
          ],
          callout: { label: 'REPARE', text: 'Ligação com as lições anteriores: a lista encadeada é a forma natural de fazer uma fila em O(1).' },
          visual: arr(
            ['Ana', 'Bia', 'Caio', 'Duda'],
            { 0: 'done', 1: 'active', 3: 'active' },
            [{ index: 1, label: 'frente' }, { index: 3, label: 'fim' }],
            'Ana (verde) já foi atendida. A fila agora é Bia, Caio, Duda.',
          ),
        },
        {
          title: 'Pilha ou fila?',
          kind: 'conceito',
          body: [
            'Pergunte qual elemento deve sair primeiro. Se for o **mais recente** (desfazer, botão voltar, chamadas de função), use **pilha**. Se for o **mais antigo** (fila de impressão, pedidos do delivery), use **fila**.',
            'A pilha de chamadas da recursão é uma pilha de verdade. E na próxima fase, a busca em largura em grafos vai usar uma fila.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Pilha (LIFO)', points: ['push / pop no topo', 'Desfazer (Ctrl+Z)', 'Botão voltar do navegador', 'Chamadas de função'], tone: 'violet' },
            right: { title: 'Fila (FIFO)', points: ['enqueue no fim, dequeue na frente', 'Fila de impressão', 'Pedidos do delivery', 'Atendimento por ordem de chegada'], tone: 'green' },
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Pilha: **LIFO**, `push` e `pop` no topo. Fila: **FIFO**, `enqueue` no fim e `dequeue` na frente. Todas as operações são O(1) quando bem implementadas.',
            'Elas parecem limitadas, e é justamente isso que as torna tão úteis: ordem previsível, custo mínimo.',
          ],
          visual: {
            type: 'table',
            columns: ['Estrutura', 'Entra', 'Sai', 'Custo'],
            rows: [
              ['Pilha', 'topo (push)', 'topo (pop)', 'O(1)'],
              ['Fila', 'fim (enqueue)', 'frente (dequeue)', 'O(1)'],
            ],
            highlightCols: [3],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'algoritmos-tabelas-hash',
      title: 'Tabelas hash',
      minutes: 13,
      level: 'Intermediário',
      summary: 'Uma função transforma a chave num índice de array, e a busca por nome vira, em média, um único passo.',
      objectives: [
        'Explicar o papel da função hash',
        'Guardar e buscar uma chave em O(1) médio',
        'Entender o que é colisão e como o encadeamento resolve',
        'Usar Map para contar ocorrências',
      ],
      steps: [
        {
          title: 'Achar pelo nome, sem procurar',
          kind: 'problema',
          body: [
            'Você tem uma agenda com milhares de nomes e quer o telefone do "Luiz". Numa lista, é O(n); ordenada, O(log n) com busca binária. Dá para fazer melhor?',
            'E se o próprio nome dissesse **em qual gaveta** do array o telefone está? Era o que o acesso por índice (O(1)) faria, se o nome fosse um número.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Lista de contatos', points: ['Buscar por nome: O(n)', 'Cada busca olha vários itens'], tone: 'coral' },
            right: { title: 'Tabela hash', points: ['Buscar por chave: O(1) em média', 'O nome vira o índice'], tone: 'green' },
          },
        },
        {
          title: 'A função hash',
          kind: 'conceito',
          body: [
            'A **função hash** transforma uma chave num número. Para o exemplo, uma função simples: some a posição de cada letra no alfabeto (A=1, B=2, ...) e tire o resto da divisão pelo tamanho da tabela, que é 7.',
            '"ANA": 1 + 14 + 1 = 16, e 16 mod 7 = 2. Ana vai para a gaveta 2. A mesma chave sempre cai na mesma gaveta.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'hash(chave) → índice. Calcular o índice custa o tamanho da chave, não o tamanho da tabela.' },
          visual: {
            type: 'table',
            columns: ['Chave', 'Soma das letras', 'mod 7 (índice)'],
            rows: [
              ['ANA', '16', '2'],
              ['CAIO', '28', '0'],
              ['LUIZ', '68', '5'],
            ],
            highlightRows: [0],
            caption: 'Função de exemplo, para fins didáticos. Funções reais espalham muito melhor.',
          },
        },
        {
          title: 'Guardar e buscar',
          kind: 'exemplo',
          body: [
            'Guardar: calcule o índice e coloque o valor lá. Ana na 2, Caio na 0, Luiz na 5.',
            'Buscar "ANA": calcule o hash de novo (2) e vá direto à gaveta 2. Nenhuma comparação com os outros nomes: **O(1)**.',
          ],
          visual: tabela(['CAIO', '—', 'ANA', '—', '—', 'LUIZ', '—'], { 2: 'match' }, 'Busca por ANA: hash = 2, vai direto ao índice 2.'),
        },
        {
          title: 'Colisão',
          kind: 'problema',
          body: [
            'Agora entra a **BIA**: 2 + 9 + 1 = 12, e 12 mod 7 = 5. Mas a gaveta 5 já tem o LUIZ. Duas chaves diferentes com o mesmo índice: uma **colisão**.',
            'Colisões são inevitáveis: há infinitas chaves possíveis e poucas gavetas. O que importa é como lidar com elas.',
          ],
          visual: tabela(['CAIO', '—', 'ANA', '—', '—', 'LUIZ', '—'], { 5: 'active' }, 'BIA também cai no índice 5, que já está ocupado.'),
        },
        {
          title: 'Encadeamento',
          kind: 'exemplo',
          body: [
            'Uma solução comum: cada gaveta guarda uma **lista encadeada** de itens. Luiz e Bia ficam na lista da gaveta 5.',
            'Para buscar BIA: hash → gaveta 5 → percorre a pequena lista comparando as chaves. Se as listas forem curtas, o custo continua praticamente O(1).',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'b5', label: 'gaveta 5', kind: 'box', x: 14, y: 50 },
              { id: 'luiz', label: 'LUIZ', kind: 'box', x: 48, y: 50 },
              { id: 'bia', label: 'BIA', kind: 'box', x: 80, y: 50 },
            ],
            edges: [
              { from: 'b5', to: 'luiz' },
              { from: 'luiz', to: 'bia', label: 'next' },
            ],
            activeNodes: ['b5', 'luiz', 'bia'],
            activeEdges: ['b5>luiz', 'luiz>bia'],
            badges: [{ node: 'bia', text: 'colidiu', tone: 'warn' }],
          },
        },
        {
          title: 'O custo de verdade',
          kind: 'conceito',
          body: [
            'Com uma boa função hash, que espalha as chaves, e uma tabela que **cresce** quando enche, as listas ficam curtas: buscar, inserir e remover custam **O(1) em média**.',
            'No pior caso, se todas as chaves caírem na mesma gaveta, a tabela vira uma lista só: **O(n)**. Por isso a qualidade da função hash importa.',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'Buscar / inserir'],
            rows: [
              ['Chaves bem espalhadas, tabela com folga', 'O(1) em média'],
              ['Todas as chaves na mesma gaveta', 'O(n) no pior caso'],
            ],
            highlightRows: [0],
          },
          check: {
            type: 'mcq',
            prompt: 'Por que uma boa função hash precisa **espalhar** bem as chaves?',
            options: ['Para ordenar as chaves em ordem alfabética', 'Para manter as listas de cada gaveta curtas, preservando o O(1)', 'Para evitar que o array precise de índices'],
            answer: 1,
            explanation: 'Se as chaves se concentram, as listas de colisão crescem e a busca vira percorrer uma lista longa. Tabelas hash não mantêm ordem alguma entre as chaves.',
          },
        },
        {
          title: 'Na prática: Map',
          kind: 'pratica',
          body: [
            'As linguagens já trazem tabelas hash prontas: {{js=`Map` e `Set` em JavaScript | py=`dict` e `set` em Python | java=`HashMap` e `HashSet` em Java | cs=`Dictionary` e `HashSet` em C#}}. O exemplo clássico é **contar ocorrências** em uma passada, O(n).',
            '{{js=`get` de uma chave que nunca foi guardada devolve `undefined`. | py=`get` de uma chave que nunca foi guardada devolve `None`. | java=`get` de uma chave que nunca foi guardada devolve `null`. | cs=`TryGetValue` de uma chave que nunca foi guardada devolve `false`.}}',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: L(
                'const contagem = new Map();',
                'for (const p of ["a", "b", "a", "c", "a"]) {',
                '  contagem.set(p, (contagem.get(p) || 0) + 1);',
                '}',
                'console.log(contagem.get("a"), contagem.get("z"));',
              ),
              python: L(
                'contagem = {}',
                'for p in ["a", "b", "a", "c", "a"]:',
                '    contagem[p] = contagem.get(p, 0) + 1',
                'print(contagem.get("a"), contagem.get("z"))',
              ),
              java: L(
                'Map<String, Integer> contagem = new HashMap<>();',
                'for (String p : List.of("a", "b", "a", "c", "a")) {',
                '  contagem.put(p, contagem.getOrDefault(p, 0) + 1);',
                '}',
                'System.out.println(contagem.get("a") + " " + contagem.get("z"));',
              ),
              csharp: L(
                'Dictionary<string, int> contagem = new Dictionary<string, int>();',
                'foreach (string p in new[] { "a", "b", "a", "c", "a" }) {',
                '  contagem[p] = contagem.GetValueOrDefault(p, 0) + 1;',
                '}',
                'bool achou = contagem.TryGetValue("z", out int _);',
                'Console.WriteLine($"{contagem["a"]} {achou}");',
              ),
            },
            highlight: [3],
            vars: {
              javascript: [{ name: 'contagem', value: '{ a: 3, b: 1, c: 1 }', changed: true }],
              python: [{ name: 'contagem', value: "{'a': 3, 'b': 1, 'c': 1}", changed: true }],
              java: [{ name: 'contagem', value: '{a=3, b=1, c=1}', changed: true }],
              csharp: [{ name: 'contagem', value: '{a: 3, b: 1, c: 1}', changed: true }],
            },
            output: { javascript: ['3 undefined'], python: ['3 None'], java: ['3 null'], csharp: ['3 False'] },
          },
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: {
              javascript: L(
                'const m = new Map();',
                'for (const x of ["pão", "leite", "pão"]) {',
                '  m.set(x, (m.get(x) || 0) + 1);',
                '}',
                'console.log(m.get("pão"), m.get("café"));',
              ),
              python: L(
                'm = {}',
                'for x in ["pão", "leite", "pão"]:',
                '    m[x] = m.get(x, 0) + 1',
                'print(m.get("pão"), m.get("café"))',
              ),
              java: L(
                'Map<String, Integer> m = new HashMap<>();',
                'for (String x : List.of("pão", "leite", "pão")) {',
                '  m.put(x, m.getOrDefault(x, 0) + 1);',
                '}',
                'System.out.println(m.get("pão") + " " + m.get("café"));',
              ),
              csharp: L(
                'Dictionary<string, int> m = new Dictionary<string, int>();',
                'foreach (string x in new[] { "pão", "leite", "pão" }) {',
                '  m[x] = m.GetValueOrDefault(x, 0) + 1;',
                '}',
                'bool achou = m.TryGetValue("café", out int _);',
                'Console.WriteLine($"{m["pão"]} {achou}");',
              ),
            },
            answer: { javascript: '2 undefined', python: '2 None', java: '2 null', csharp: '2 False' },
            explanation:
              '"pão" aparece duas vezes, então o contador chega a 2. "café" nunca foi guardado, então {{js=`get` devolve `undefined` | py=`get` devolve `None` | java=`get` devolve `null` | cs=`TryGetValue` devolve `false`}}.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Tabela hash: função hash → índice → gaveta. Busca, inserção e remoção em **O(1) em média**; colisões são tratadas, por exemplo, com listas por gaveta.',
            'É a estrutura por trás de dicionários e conjuntos. Contrapartida: não mantém ordem e, no pior caso, degrada para O(n).',
          ],
          visual: {
            type: 'table',
            columns: ['Estrutura', 'Buscar por valor/chave', 'Inserir'],
            rows: [
              ['Array / lista sem ordem', 'O(n)', 'fim: O(1) amortizado'],
              ['Lista ordenada + busca binária', 'O(log n)', 'O(n)'],
              ['Tabela hash', 'O(1) em média', 'O(1) em média'],
            ],
            highlightRows: [2],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: estruturas lineares',
    intro: 'Dez questões sobre arrays, listas encadeadas, pilhas, filas e tabelas hash. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual o custo de inserir um item na **primeira posição** de um array com n itens (todos precisam ficar no array)?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 2,
        explanation: 'Todos os n itens precisam ser empurrados uma casa para a direita para abrir espaço no início. É um deslocamento por item: O(n).',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: {
          javascript: L(
            'const a = [1, 3, 4, 6, 8, 11];',
            'let i = 0, j = a.length - 1, passos = 0;',
            'while (i < j) {',
            '  const s = a[i] + a[j];',
            '  passos++;',
            '  if (s === 10) break;',
            '  if (s < 10) i++; else j--;',
            '}',
            'console.log(i + "," + j + "," + passos);',
          ),
          python: L(
            'a = [1, 3, 4, 6, 8, 11]',
            'i, j, passos = 0, len(a) - 1, 0',
            'while i < j:',
            '    s = a[i] + a[j]',
            '    passos += 1',
            '    if s == 10:',
            '        break',
            '    if s < 10:',
            '        i += 1',
            '    else:',
            '        j -= 1',
            'print(f"{i},{j},{passos}")',
          ),
          java: L(
            'int[] a = {1, 3, 4, 6, 8, 11};',
            'int i = 0, j = a.length - 1, passos = 0;',
            'while (i < j) {',
            '  int s = a[i] + a[j];',
            '  passos++;',
            '  if (s == 10) break;',
            '  if (s < 10) i++; else j--;',
            '}',
            'System.out.println(i + "," + j + "," + passos);',
          ),
          csharp: L(
            'int[] a = { 1, 3, 4, 6, 8, 11 };',
            'int i = 0, j = a.Length - 1, passos = 0;',
            'while (i < j) {',
            '  int s = a[i] + a[j];',
            '  passos++;',
            '  if (s == 10) break;',
            '  if (s < 10) i++; else j--;',
            '}',
            'Console.WriteLine($"{i},{j},{passos}");',
          ),
        },
        answer: '2,3,5',
        accept: ['2, 3, 5', '[2, 3, 5]', '[2,3,5]', '2 3 5'],
        explanation: 'Somas: (0,5)=12 → j--; (0,4)=9 → i++; (1,4)=11 → j--; (1,3)=9 → i++; (2,3)=10 → break. Cinco somas, parando com i=2 e j=3.',
      },
      {
        type: 'bugline',
        prompt: 'Esta função deveria inverter o array no lugar. Em qual linha está o bug?',
        code: {
          javascript: L(
            'function inverter(a) {',
            '  let i = 0, j = a.length - 1;',
            '  while (i < j) {',
            '    const t = a[i];',
            '    a[i] = a[j];',
            '    a[j] = t;',
            '    i++;',
            '    j++;',
            '  }',
            '  return a;',
            '}',
          ),
          python: L(
            'def inverter(a):',
            '    i, j = 0, len(a) - 1',
            '    while i < j:',
            '        t = a[i]',
            '        a[i] = a[j]',
            '        a[j] = t',
            '        i += 1',
            '        j += 1',
            '    return a',
          ),
          java: L(
            'static int[] inverter(int[] a) {',
            '  int i = 0, j = a.length - 1;',
            '  while (i < j) {',
            '    int t = a[i];',
            '    a[i] = a[j];',
            '    a[j] = t;',
            '    i++;',
            '    j++;',
            '  }',
            '  return a;',
            '}',
          ),
          csharp: L(
            'int[] inverter(int[] a) {',
            '  int i = 0, j = a.Length - 1;',
            '  while (i < j) {',
            '    int t = a[i];',
            '    a[i] = a[j];',
            '    a[j] = t;',
            '    i++;',
            '    j++;',
            '  }',
            '  return a;',
            '}',
          ),
        },
        answer: 8,
        explanation: 'O ponteiro j deveria recuar ({{js=`j--` | py=`j -= 1` | java=`j--` | cs=`j--`}}) para se aproximar de i. Com {{js=`j++` | py=`j += 1` | java=`j++` | cs=`j++`}} ele se afasta, a condição `i < j` nunca fica falsa e o código acessa posições fora do array.',
      },
      {
        type: 'mcq',
        prompt: 'Para inserir `novo` depois do nó `a`, um programador escreveu as duas linhas abaixo nesta ordem. O que acontece?',
        code: {
          javascript: L('a.next = novo;', 'novo.next = a.next;'),
          python: L('a.next = novo', 'novo.next = a.next'),
          java: L('a.next = novo;', 'novo.next = a.next;'),
          csharp: L('a.next = novo;', 'novo.next = a.next;'),
        },
        options: [
          'Funciona normalmente',
          'novo aponta para si mesmo e o resto da lista se perde',
          'novo vira o primeiro nó da lista',
          'O código dá erro de sintaxe',
        ],
        answer: 1,
        explanation: 'Depois da primeira linha, `a.next` já é `novo`. A segunda linha então faz `novo.next = novo`, e nenhum nó aponta mais para o que vinha depois de a.',
      },
      {
        type: 'order',
        prompt: 'O nó `novo` já foi criado. Coloque na ordem certa os passos para inseri-lo **depois** do nó `a` numa lista encadeada.',
        items: [
          'Começar no head',
          'Seguir os next até chegar ao nó a',
          'Fazer novo.next apontar para o nó que vem depois de a',
          'Fazer a.next apontar para novo',
        ],
        explanation: 'Primeiro é preciso achar onde inserir: partir do head e caminhar até o a. Depois liga-se o novo ao resto e só por último o a ao novo; inverter essas duas últimas faria perder o resto da lista.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: {
          javascript: L('const p = [];', 'p.push(1);', 'p.push(2);', 'p.pop();', 'p.push(3);', 'p.push(4);', 'p.pop();', 'console.log(p.join(","));'),
          python: L('p = []', 'p.append(1)', 'p.append(2)', 'p.pop()', 'p.append(3)', 'p.append(4)', 'p.pop()', 'print(",".join(str(x) for x in p))'),
          java: L('Stack<Integer> p = new Stack<>();', 'p.push(1);', 'p.push(2);', 'p.pop();', 'p.push(3);', 'p.push(4);', 'p.pop();', 'System.out.println(p);'),
          csharp: L('Stack<int> p = new Stack<int>();', 'p.Push(1);', 'p.Push(2);', 'p.Pop();', 'p.Push(3);', 'p.Push(4);', 'p.Pop();', 'Console.WriteLine(string.Join(",", p.Reverse()));'),
        },
        answer: { javascript: '1,3', python: '1,3', java: '[1, 3]', csharp: '1,3' },
        accept: ['1, 3', '[1, 3]', '[1,3]', '1 3', '1,3'],
        explanation: 'Pilha: [1] → [1,2] → pop remove o 2 → [1] → push 3 e 4 → [1,3,4] → pop remove o 4 → [1,3].',
      },
      {
        type: 'multi',
        prompt: 'Marque as situações em que a estrutura natural é uma **pilha** (LIFO).',
        options: [
          'Fila de documentos esperando para imprimir',
          'Desfazer a última ação (Ctrl+Z) num editor',
          'Botão voltar do navegador',
          'Clientes na fila do banco',
        ],
        answers: [1, 2],
        explanation: 'Desfazer e voltar sempre retomam o evento **mais recente**: último a entrar, primeiro a sair. Impressão e fila de banco atendem por ordem de chegada, o que é uma fila (FIFO).',
      },
      {
        type: 'numeric',
        prompt: 'Uma tabela hash de tamanho 7 usa como função: somar a posição das letras no alfabeto (A=1 ... Z=26) e tirar o resto da divisão por 7. Em qual índice cai a chave **SOL**?',
        answer: 4,
        explanation: 'S = 19, O = 15, L = 12. Soma = 46. 46 dividido por 7 dá 6 e sobra 4, então o índice é 4.',
      },
      {
        type: 'mcq',
        prompt: 'Numa tabela hash com encadeamento, qual o custo de buscar uma chave quando **todas** as n chaves caíram na mesma gaveta?',
        options: ['O(1)', 'O(log n)', 'O(n²)', 'O(n)'],
        answer: 3,
        explanation: 'Todas as chaves ficam numa única lista encadeada de tamanho n, e a busca precisa percorrê-la: O(n). É o pior caso de uma função hash ruim.',
      },
      {
        type: 'numeric',
        prompt: 'Ao conferir os parênteses de `{[()]}` com uma pilha, qual é o **maior número de itens** que a pilha chega a ter ao mesmo tempo?',
        answer: 3,
        explanation: 'Empilha-se `{`, depois `[`, depois `(`: três itens. A partir daí cada fechamento desempilha um, até esvaziar.',
      },
    ],
  },
};
