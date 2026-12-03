import type { ArrayVisual, CellState, CodeByLang, FlowVisual, Phase, TreeVisual } from '../types';

/** Junta linhas de código numa string. */
const L = (...linhas: string[]) => linhas.join('\n');

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Árvore de busca com 8 na raiz. `comCinco` acrescenta o 5 (filho esquerdo do 6). */
const bst = (estados: Record<string, CellState>, caption: string, comCinco = false): TreeVisual => ({
  type: 'tree',
  nodes: [
    { id: 'n8', label: '8', state: estados.n8 },
    { id: 'n3', label: '3', parent: 'n8', state: estados.n3 },
    { id: 'n10', label: '10', parent: 'n8', state: estados.n10 },
    { id: 'n1', label: '1', parent: 'n3', state: estados.n1 },
    { id: 'n6', label: '6', parent: 'n3', state: estados.n6 },
    { id: 'n14', label: '14', parent: 'n10', side: 'right' as const, state: estados.n14 },
    ...(comCinco ? [{ id: 'n5', label: '5', parent: 'n6', side: 'left' as const, state: estados.n5 }] : []),
  ],
  caption,
});

/** Min-heap como árvore completa; o id do nó é a posição no array (h0, h1, ...). */
const heapTree = (valores: number[], estados: Record<number, CellState>, caption: string): TreeVisual => ({
  type: 'tree',
  nodes: valores.map((v, i) => ({
    id: `h${i}`,
    label: String(v),
    parent: i === 0 ? undefined : `h${Math.floor((i - 1) / 2)}`,
    side: i % 2 === 1 ? ('left' as const) : ('right' as const),
    state: estados[i],
  })),
  caption,
});

const heapArray = (valores: number[], estados: Record<number, CellState>, pointers: { index: number; label: string }[], caption: string): ArrayVisual => ({
  type: 'array',
  cells: valores.map((value, i) => ({ value, state: estados[i] })),
  pointers,
  caption,
});

/** Grafo dirigido A..F (posições fixas). */
const grafo = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'A', label: 'A', kind: 'box', x: 10, y: 50 },
    { id: 'B', label: 'B', kind: 'box', x: 36, y: 22 },
    { id: 'C', label: 'C', kind: 'box', x: 36, y: 78 },
    { id: 'D', label: 'D', kind: 'box', x: 64, y: 22 },
    { id: 'E', label: 'E', kind: 'box', x: 64, y: 78 },
    { id: 'F', label: 'F', kind: 'box', x: 90, y: 50 },
  ],
  edges: [
    { from: 'A', to: 'B' },
    { from: 'A', to: 'C' },
    { from: 'B', to: 'D' },
    { from: 'C', to: 'D' },
    { from: 'C', to: 'E' },
    { from: 'D', to: 'F' },
    { from: 'E', to: 'F' },
  ],
  ...over,
});

/** Busca em largura (o grafo entra por parâmetro fora do JavaScript, onde `grafo` é global). */
const codigoBfs: CodeByLang = {
  javascript: L(
    'function bfs(inicio) {',
    '  const visitado = new Set([inicio]);',
    '  const fila = [inicio];',
    '  const ordem = [];',
    '  while (fila.length > 0) {',
    '    const u = fila.shift();',
    '    ordem.push(u);',
    '    for (const v of grafo[u]) {',
    '      if (!visitado.has(v)) {',
    '        visitado.add(v);',
    '        fila.push(v);',
    '      }',
    '    }',
    '  }',
    '  return ordem;',
    '}',
  ),
  python: L(
    'from collections import deque',
    'def bfs(grafo, inicio):',
    '    visitado = {inicio}',
    '    fila = deque([inicio])',
    '    ordem = []',
    '    while fila:',
    '        u = fila.popleft()',
    '        ordem.append(u)',
    '        for v in grafo[u]:',
    '            if v not in visitado:',
    '                visitado.add(v)',
    '                fila.append(v)',
    '    return ordem',
  ),
  java: L(
    'static List<String> bfs(Map<String, List<String>> grafo, String inicio) {',
    '  Set<String> visitado = new HashSet<>(List.of(inicio));',
    '  Deque<String> fila = new ArrayDeque<>(List.of(inicio));',
    '  List<String> ordem = new ArrayList<>();',
    '  while (!fila.isEmpty()) {',
    '    String u = fila.poll();',
    '    ordem.add(u);',
    '    for (String v : grafo.get(u)) {',
    '      if (!visitado.contains(v)) {',
    '        visitado.add(v);',
    '        fila.add(v);',
    '      }',
    '    }',
    '  }',
    '  return ordem;',
    '}',
  ),
  csharp: L(
    'List<string> bfs(Dictionary<string, string[]> grafo, string inicio) {',
    '  HashSet<string> visitado = new HashSet<string> { inicio };',
    '  Queue<string> fila = new Queue<string>(new[] { inicio });',
    '  List<string> ordem = new List<string>();',
    '  while (fila.Count > 0) {',
    '    string u = fila.Dequeue();',
    '    ordem.Add(u);',
    '    foreach (string v in grafo[u]) {',
    '      if (!visitado.Contains(v)) {',
    '        visitado.Add(v);',
    '        fila.Enqueue(v);',
    '      }',
    '    }',
    '  }',
    '  return ordem;',
    '}',
  ),
};

/** Programa completo da DFS (grafo + função + chamada). `viz` = vizinhos de A, na ordem escrita. */
const dfsProg = (viz: string): CodeByLang => ({
  javascript: L(
    'const grafo = {',
    `  A: [${viz}], B: ["D"], C: ["D", "E"],`,
    '  D: ["F"], E: ["F"], F: [],',
    '};',
    'const visitado = new Set();',
    'function dfs(u, ordem) {',
    '  visitado.add(u);',
    '  ordem.push(u);',
    '  for (const v of grafo[u]) {',
    '    if (!visitado.has(v)) dfs(v, ordem);',
    '  }',
    '  return ordem;',
    '}',
    'console.log(dfs("A", []).join(""));',
  ),
  python: L(
    'grafo = {',
    `    "A": [${viz}], "B": ["D"], "C": ["D", "E"],`,
    '    "D": ["F"], "E": ["F"], "F": [],',
    '}',
    'visitado = set()',
    'def dfs(u, ordem):',
    '    visitado.add(u)',
    '    ordem.append(u)',
    '    for v in grafo[u]:',
    '        if v not in visitado:',
    '            dfs(v, ordem)',
    '    return ordem',
    'print("".join(dfs("A", [])))',
  ),
  java: L(
    'class Busca {',
    '  Map<String, List<String>> grafo = Map.of(',
    `    "A", List.of(${viz}), "B", List.of("D"), "C", List.of("D", "E"),`,
    '    "D", List.of("F"), "E", List.of("F"), "F", List.of());',
    '  Set<String> visitado = new HashSet<>();',
    '  List<String> dfs(String u, List<String> ordem) {',
    '    visitado.add(u);',
    '    ordem.add(u);',
    '    for (String v : grafo.get(u)) {',
    '      if (!visitado.contains(v)) dfs(v, ordem);',
    '    }',
    '    return ordem;',
    '  }',
    '}',
    'System.out.println(String.join("", new Busca().dfs("A", new ArrayList<>())));',
  ),
  csharp: L(
    'Dictionary<string, string[]> grafo = new() {',
    `  ["A"] = [${viz}], ["B"] = ["D"], ["C"] = ["D", "E"],`,
    '  ["D"] = ["F"], ["E"] = ["F"], ["F"] = [],',
    '};',
    'HashSet<string> visitado = new();',
    'List<string> dfs(string u, List<string> ordem) {',
    '  visitado.Add(u);',
    '  ordem.Add(u);',
    '  foreach (string v in grafo[u]) {',
    '    if (!visitado.Contains(v)) dfs(v, ordem);',
    '  }',
    '  return ordem;',
    '}',
    'Console.WriteLine(string.Join("", dfs("A", new List<string>())));',
  ),
});

/** Linha da chamada recursiva em cada versão do `dfsProg`. */
const dfsLinha = { javascript: [10], python: [11], java: [10], csharp: [10] };

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'algoritmos-f3',
  title: 'Árvores e grafos',
  summary: 'Estruturas hierárquicas e em rede: árvores de busca, heaps para prioridades e a exploração de grafos em largura e profundidade.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'algoritmos-arvores-busca-binaria',
      title: 'Árvores binárias de busca',
      minutes: 13,
      level: 'Intermediário',
      summary: 'Uma árvore em que tudo à esquerda é menor e tudo à direita é maior, permitindo buscar e inserir cortando metade dos caminhos.',
      objectives: [
        'Enunciar a regra de uma árvore binária de busca',
        'Buscar e inserir seguindo um único caminho da raiz até uma folha',
        'Obter os valores em ordem crescente com o percurso em ordem',
        'Explicar por que a árvore pode degenerar e custar O(n)',
      ],
      steps: [
        {
          title: 'O melhor dos dois mundos?',
          kind: 'problema',
          body: [
            'Um array **ordenado** permite busca binária em O(log n), mas inserir um item novo desloca todo mundo (O(n)). Uma lista encadeada insere em O(1), mas buscar custa O(n).',
            'Queremos uma estrutura em que buscar **e** inserir cortem o problema pela metade. A **árvore binária de busca** (BST) faz isso, quando está equilibrada.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Array ordenado', points: ['Buscar: O(log n)', 'Inserir: O(n), desloca itens'], tone: 'coral' },
            right: { title: 'BST equilibrada', points: ['Buscar: O(log n)', 'Inserir: O(log n)', 'Sem deslocar nada'], tone: 'green' },
          },
        },
        {
          title: 'A regra da árvore',
          kind: 'conceito',
          body: [
            'Cada **nó** tem no máximo dois filhos. A regra: tudo na subárvore **esquerda** é **menor** que o nó, e tudo na **direita** é **maior**. Isso vale em todos os nós.',
            'Veja a raiz 8: à esquerda estão 3, 1 e 6 (todos menores); à direita, 10 e 14 (todos maiores). E o 3, por sua vez, tem 1 à esquerda e 6 à direita.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'A cada nó, a regra elimina uma subárvore inteira. É a busca binária espalhada em forma de árvore.' },
          visual: bst({ n8: 'active' }, 'Raiz 8: menores à esquerda, maiores à direita.'),
        },
        {
          title: 'Buscando o 6',
          kind: 'exemplo',
          body: [
            'Comece na raiz. 6 < 8, então só pode estar à esquerda: ignore tudo à direita. No 3: 6 > 3, vá para a direita. No 6: achou.',
            'Foram 3 comparações em vez de olhar os 6 nós. Se o valor não existir, o caminho termina num espaço vazio ({{js=`null` | py=`None` | java=`null` | cs=`null`}}).',
          ],
          visual: bst({ n8: 'done', n3: 'done', n6: 'match', n10: 'dim', n14: 'dim', n1: 'dim' }, 'Caminho: 8 → 3 → 6. A subárvore do 10 nunca foi visitada.'),
        },
        {
          title: 'Inserindo o 5',
          kind: 'exemplo',
          body: [
            'Inserir é buscar até cair num espaço vazio e **pendurar o nó novo ali**. Para o 5: menor que 8 (esquerda), maior que 3 (direita), menor que 6 (esquerda), e o espaço está livre.',
            'O 5 vira filho esquerdo do 6. Nenhum outro nó se moveu: só uma referência {{js=`null` | py=`None` | java=`null` | cs=`null`}} foi trocada pelo nó novo.',
          ],
          visual: bst({ n8: 'done', n3: 'done', n6: 'done', n5: 'match' }, 'O 5 entra como filho esquerdo do 6.', true),
          check: {
            type: 'mcq',
            prompt: 'Na árvore ao lado (sem o 5), onde o valor **12** seria inserido?',
            options: ['Filho direito do 10', 'Filho esquerdo do 14', 'Filho direito do 14', 'Filho esquerdo do 6'],
            answer: 1,
            explanation: '12 > 8 (direita), 12 > 10 (direita), 12 < 14 (esquerda). O 14 não tem filho esquerdo, então o 12 vira filho esquerdo do 14. (O filho direito do 10 já é o 14.)',
          },
        },
        {
          title: 'Buscar em código',
          kind: 'exemplo',
          body: [
            'Cada chamada compara e **descarta um lado**. Como a árvore tem altura h, o custo é O(h): em árvore equilibrada, h ≈ log n.',
            'Repare na ligação com a recursão: o caso base é {{js=`null` | py=`None` | java=`null` | cs=`null`}} (não achou) ou o valor igual (achou). Cada chamada desce um nível.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: L(
                'function buscar(no, x) {',
                '  if (no === null) return false;',
                '  if (x === no.valor) return true;',
                '  if (x < no.valor) return buscar(no.esq, x);',
                '  return buscar(no.dir, x);',
                '}',
              ),
              python: L(
                'def buscar(no, x):',
                '    if no is None:',
                '        return False',
                '    if x == no.valor:',
                '        return True',
                '    if x < no.valor:',
                '        return buscar(no.esq, x)',
                '    return buscar(no.dir, x)',
              ),
              java: L(
                'static boolean buscar(No no, int x) {',
                '  if (no == null) return false;',
                '  if (x == no.valor) return true;',
                '  if (x < no.valor) return buscar(no.esq, x);',
                '  return buscar(no.dir, x);',
                '}',
              ),
              csharp: L(
                'bool buscar(No? no, int x) {',
                '  if (no == null) return false;',
                '  if (x == no.valor) return true;',
                '  if (x < no.valor) return buscar(no.esq, x);',
                '  return buscar(no.dir, x);',
                '}',
              ),
            },
            highlight: { javascript: [5], python: [8], java: [5], csharp: [5] },
            vars: [
              { name: 'no.valor', value: '3', changed: true },
              { name: 'x', value: '6' },
              { name: 'decisão', value: '6 > 3 → vai à direita' },
            ],
          },
        },
        {
          title: 'Percurso em ordem',
          kind: 'exemplo',
          body: [
            'Para listar os valores: visite a subárvore esquerda, depois o nó, depois a direita (percurso **em ordem**). Pela regra da BST, sai **tudo em ordem crescente**: 1, 3, 5, 6, 8, 10, 14.',
            'Já visitamos 1, 3, 5 e 6 (verdes); a raiz 8 é a próxima. Percorrer toda a árvore custa O(n): cada nó uma vez.',
          ],
          visual: bst({ n1: 'done', n3: 'done', n5: 'done', n6: 'done', n8: 'active' }, 'Em ordem até agora: 1, 3, 5, 6. Próximo: 8.', true),
          check: {
            type: 'mcq',
            prompt: 'No percurso em ordem desta árvore, qual valor é visitado **logo depois** do 6?',
            options: ['10', '8', '14', '5'],
            answer: 1,
            explanation: 'A sequência em ordem é crescente: 1, 3, 5, 6, 8, 10, 14. Depois do 6 vem o 8, a raiz, porque o 6 era o último da subárvore esquerda.',
          },
        },
        {
          title: 'Quando a árvore entorta',
          kind: 'problema',
          body: [
            'A garantia de O(log n) depende de a árvore ser **equilibrada**. Se você inserir 1, 2, 3, 4, 5 nessa ordem, cada valor é maior que todos os anteriores e vai sempre para a direita.',
            'A árvore vira uma "lista inclinada" de altura n, e buscar custa **O(n)**. Por isso existem árvores que se reequilibram sozinhas (AVL, rubro-negra), usadas em bibliotecas reais.',
          ],
          callout: { label: 'REPARE', text: 'O custo de uma BST é O(altura). Equilibrada: O(log n). Degenerada: O(n).' },
          visual: {
            type: 'tree',
            nodes: [
              { id: 'c1', label: '1' },
              { id: 'c2', label: '2', parent: 'c1', side: 'right' },
              { id: 'c3', label: '3', parent: 'c2', side: 'right' },
              { id: 'c4', label: '4', parent: 'c3', side: 'right' },
              { id: 'c5', label: '5', parent: 'c4', side: 'right', state: 'active' },
            ],
            caption: 'Inserir em ordem crescente: altura 5 para 5 nós.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'BST: esquerda menor, direita maior, em todo nó. Buscar e inserir seguem **um** caminho da raiz a uma folha: custo **O(altura)**.',
            'O percurso em ordem devolve os valores ordenados. Para manter a altura em log n, é preciso uma árvore auto-equilibrada.',
          ],
          visual: {
            type: 'table',
            columns: ['Operação', 'Equilibrada', 'Degenerada'],
            rows: [
              ['Buscar', 'O(log n)', 'O(n)'],
              ['Inserir', 'O(log n)', 'O(n)'],
              ['Percurso em ordem', 'O(n)', 'O(n)'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'algoritmos-heaps-prioridade',
      title: 'Heaps e fila de prioridade',
      minutes: 13,
      level: 'Intermediário',
      summary: 'Uma árvore guardada num array que entrega sempre o menor (ou maior) elemento e se reorganiza em O(log n).',
      objectives: [
        'Descrever uma fila de prioridade e quando usá-la',
        'Enunciar a regra da min-heap e a relação pai e filhos no array',
        'Inserir subindo (sift up) e remover o mínimo descendo (sift down)',
        'Justificar o custo O(log n) pela altura da árvore',
      ],
      steps: [
        {
          title: 'Quem atende primeiro?',
          kind: 'problema',
          body: [
            'Um pronto-socorro atende por **urgência**, não por ordem de chegada. Uma **fila de prioridade** devolve sempre o item mais importante, seja qual for a ordem em que entrou.',
            'Com uma lista desordenada, achar o mais urgente custa O(n). Com uma lista ordenada, inserir custa O(n). A **heap** deixa as duas operações em O(log n).',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Lista simples', points: ['Inserir: O(1) ou O(n)', 'Achar o menor: O(n) ou O(1)', 'Sempre uma das duas é cara'], tone: 'coral' },
            right: { title: 'Heap', points: ['Ver o menor: O(1)', 'Inserir: O(log n)', 'Remover o menor: O(log n)'], tone: 'green' },
          },
        },
        {
          title: 'A regra da heap',
          kind: 'conceito',
          body: [
            'Uma **min-heap** é uma árvore binária **completa** (todos os níveis cheios, exceto talvez o último, preenchido da esquerda para a direita) em que **cada pai é menor ou igual aos filhos**.',
            'Consequência: o menor valor de todos está sempre na **raiz**. Diferente da BST, não há relação entre irmãos: 5 e 3 podem estar em qualquer ordem.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Heap não ordena tudo; ela só garante o mínimo no topo. Esse "meio-termo" é o que a torna barata de manter.' },
          visual: heapTree([2, 5, 3, 9, 6, 8, 4], { 0: 'match' }, 'Raiz = 2, o menor. Cada pai ≤ seus filhos.'),
        },
        {
          title: 'Uma árvore dentro de um array',
          kind: 'conceito',
          body: [
            'Como a árvore é completa, cabe num array sem ponteiros: a raiz é o índice 0, e os filhos do índice **i** ficam em **2i+1** e **2i+2**. O pai de i fica em ⌊(i−1)/2⌋.',
            'No array [2, 5, 3, 9, 6, 8, 4], o índice 1 (valor 5) tem filhos nos índices 3 e 4 (9 e 6). Ler a árvore é só fazer contas.',
          ],
          visual: heapArray([2, 5, 3, 9, 6, 8, 4], { 1: 'active', 3: 'match', 4: 'match' }, [{ index: 1, label: 'i' }, { index: 3, label: '2i+1' }, { index: 4, label: '2i+2' }], 'Filhos do índice 1: índices 3 e 4.'),
          check: {
            type: 'numeric',
            prompt: 'Num heap em array, qual o índice do pai do elemento que está no índice 6?',
            answer: 2,
            explanation: 'Pai de i = ⌊(i−1)/2⌋ = ⌊5/2⌋ = 2. Confira: os filhos do índice 2 são 2·2+1 = 5 e 2·2+2 = 6.',
          },
        },
        {
          title: 'Inserindo o 1: vai para o fim',
          kind: 'exemplo',
          body: [
            'Para inserir, coloque o valor na **primeira posição livre** (o fim do array), mantendo a árvore completa. O 1 entra como filho do 9.',
            'Mas 1 < 9 quebra a regra pai ≤ filho. É preciso consertar subindo.',
          ],
          visual: heapTree([2, 5, 3, 9, 6, 8, 4, 1], { 7: 'active', 3: 'dim' }, 'O 1 entrou abaixo do 9: regra quebrada.'),
        },
        {
          title: 'Subindo (sift up)',
          kind: 'exemplo',
          body: [
            'Enquanto o novo valor for **menor que o pai**, troque os dois. O 1 troca com o 9, depois com o 5, depois com o 2 e chega à raiz: 3 trocas.',
            'No máximo o valor sobe da última folha até a raiz, e a altura de uma árvore completa é ≈ log₂ n. Inserir custa **O(log n)**.',
          ],
          visual: heapTree([1, 2, 3, 5, 6, 8, 4, 9], { 0: 'match', 1: 'done', 3: 'done', 7: 'done' }, 'Depois de 3 trocas: 9↔1, 5↔1, 2↔1. O 1 é a nova raiz.'),
          check: {
            type: 'numeric',
            prompt: 'Na heap [2, 5, 3, 9, 6, 8, 4], quantas trocas são feitas ao inserir o valor **7**?',
            answer: 1,
            explanation: 'O 7 entra como filho do 9 (índice 3). 7 < 9: troca. Agora o pai é o 5, e 7 > 5: para. Uma troca só.',
          },
        },
        {
          title: 'Removendo o mínimo',
          kind: 'exemplo',
          body: [
            'O mínimo está na raiz, então ele é entregue em O(1). Para fechar o buraco, pegue o **último elemento** do array (o 9) e coloque na raiz.',
            'Agora a raiz é grande demais e a regra pai ≤ filho está quebrada no topo. É preciso descer.',
          ],
          visual: heapTree([9, 2, 3, 5, 6, 8, 4], { 0: 'active' }, 'O 1 saiu. O 9, antes na última posição, foi para a raiz.'),
        },
        {
          title: 'Descendo (sift down)',
          kind: 'pratica',
          body: [
            'Troque o valor com o **menor dos dois filhos**, e repita. O 9 troca com o 2 (menor entre 2 e 3), depois com o 5 (menor entre 5 e 6). Aí ele é folha e para.',
            'Cada troca desce um nível, então remover o mínimo custa **O(log n)**. Para n = 1 milhão, são no máximo cerca de 20 trocas.',
          ],
          visual: heapTree([2, 5, 3, 9, 6, 8, 4], { 0: 'match', 1: 'done', 3: 'done' }, 'Depois de descer: 9↔2, 9↔5. Nova raiz: 2.'),
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Heap = árvore completa em array, com a regra pai ≤ filhos (min-heap). Ver o mínimo: O(1). Inserir (subir) e remover o mínimo (descer): O(log n).',
            'É a estrutura por trás de filas de prioridade: agendadores de tarefas, caminhos mais curtos em mapas e ordenação por heap.',
          ],
          visual: {
            type: 'table',
            columns: ['Operação na min-heap', 'Como', 'Custo'],
            rows: [
              ['Ver o mínimo', 'ler a raiz', 'O(1)'],
              ['Inserir', 'colocar no fim e subir', 'O(log n)'],
              ['Remover o mínimo', 'último vai à raiz e desce', 'O(log n)'],
            ],
            highlightCols: [2],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'algoritmos-grafos-bfs-dfs',
      title: 'Grafos: busca em largura e em profundidade',
      minutes: 14,
      level: 'Intermediário',
      summary: 'Redes de nós e conexões, e duas formas de percorrê-las: por camadas (BFS, com fila) ou mergulhando (DFS, com pilha ou recursão).',
      objectives: [
        'Representar um grafo com lista de adjacência',
        'Executar uma busca em largura com fila e interpretar as distâncias',
        'Executar uma busca em profundidade recursiva',
        'Escolher entre BFS e DFS e citar o custo O(V + E)',
      ],
      steps: [
        {
          title: 'Redes por toda parte',
          kind: 'problema',
          body: [
            'Quem segue quem numa rede social, quais estações do metrô se ligam, quais páginas apontam para quais: tudo isso é um **grafo**, um conjunto de **vértices** (nós) ligados por **arestas**.',
            'Aqui as setas têm sentido (A segue B, mas B pode não seguir A). Diferente de uma árvore, um grafo pode ter vários caminhos até o mesmo nó: repare que D pode ser alcançado por B ou por C.',
          ],
          visual: grafo({}),
        },
        {
          title: 'Lista de adjacência',
          kind: 'conceito',
          body: [
            'A forma mais comum de guardar um grafo: para cada vértice, a **lista dos vizinhos** a quem ele aponta. {{js=Em JavaScript, um objeto de arrays. | py=Em Python, um dicionário de listas. | java=Em Java, um `Map` de listas. | cs=Em C#, um `Dictionary` de arrays.}}',
            'Ocupa espaço proporcional a **V + E** (vértices mais arestas) e dá os vizinhos de um nó de imediato.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: L('const grafo = {', '  A: ["B", "C"],', '  B: ["D"],', '  C: ["D", "E"],', '  D: ["F"],', '  E: ["F"],', '  F: [],', '};'),
              python: L('grafo = {', '    "A": ["B", "C"],', '    "B": ["D"],', '    "C": ["D", "E"],', '    "D": ["F"],', '    "E": ["F"],', '    "F": [],', '}'),
              java: L('Map<String, List<String>> grafo = Map.of(', '  "A", List.of("B", "C"),', '  "B", List.of("D"),', '  "C", List.of("D", "E"),', '  "D", List.of("F"),', '  "E", List.of("F"),', '  "F", List.of()', ');'),
              csharp: L('Dictionary<string, string[]> grafo = new() {', '  ["A"] = ["B", "C"],', '  ["B"] = ["D"],', '  ["C"] = ["D", "E"],', '  ["D"] = ["F"],', '  ["E"] = ["F"],', '  ["F"] = [],', '};'),
            },
            highlight: [4],
            note: 'Linha 4: C aponta para D e E.',
          },
        },
        {
          title: 'BFS: por camadas',
          kind: 'conceito',
          body: [
            'A **busca em largura** (BFS) visita primeiro todos os vizinhos diretos, depois os vizinhos dos vizinhos, e assim por diante: camada por camada, como uma onda numa poça.',
            'O truque é uma **fila**: quem entra primeiro é visitado primeiro. A partir de A, as camadas são {A}, {B, C}, {D, E} e {F}.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Fila (FIFO) é o que faz a busca andar em camadas: os nós mais próximos da origem são sempre processados antes dos mais distantes.' },
          visual: grafo({
            activeNodes: ['A', 'B', 'C'],
            activeEdges: ['A>B', 'A>C'],
            badges: [
              { node: 'A', text: 'camada 0', tone: 'info' },
              { node: 'B', text: 'camada 1', tone: 'ok' },
              { node: 'C', text: 'camada 1', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'BFS passo a passo',
          kind: 'exemplo',
          body: [
            'Marque cada vértice como visitado **ao colocá-lo na fila**, para que ele nunca entre duas vezes. Processe o da frente, enfileire os vizinhos ainda não vistos.',
            'Na foto: A e B já foram processados. B enfileirou o D; o C (enfileirado por A) ainda espera. Por isso a fila é [C, D].',
          ],
          visual: {
            type: 'code',
            code: codigoBfs,
            highlight: { javascript: [11], python: [12], java: [11], csharp: [11] },
            vars: [
              { name: 'u', value: 'B' },
              { name: 'fila', value: '[C, D]', changed: true },
              { name: 'ordem', value: '[A, B]' },
              { name: 'visitado', value: '{A, B, C, D}' },
            ],
            note: 'Ordem final da BFS a partir de A: A B C D E F.',
          },
        },
        {
          title: 'BFS acha o caminho mais curto',
          kind: 'pratica',
          body: [
            'Como a BFS visita por camadas, o número da camada em que um vértice aparece é a **menor quantidade de arestas** da origem até ele (em grafo sem pesos).',
            'F aparece só na camada 3: o menor caminho de A até F tem 3 arestas (A → B → D → F). Esse é o uso nobre da BFS: menor número de saltos.',
          ],
          visual: grafo({
            activeNodes: ['A', 'B', 'C', 'D', 'E', 'F'],
            badges: [
              { node: 'A', text: '0', tone: 'info' },
              { node: 'B', text: '1', tone: 'ok' },
              { node: 'C', text: '1', tone: 'ok' },
              { node: 'D', text: '2', tone: 'ok' },
              { node: 'E', text: '2', tone: 'ok' },
              { node: 'F', text: '3', tone: 'warn' },
            ],
          }),
          check: {
            type: 'numeric',
            prompt: 'Quantas arestas tem o caminho mais curto de A até E neste grafo?',
            answer: 2,
            explanation: 'A → C → E. E está na camada 2: nenhuma aresta liga A direto a E, e o único caminho de duas arestas passa pelo C.',
          },
        },
        {
          title: 'DFS: mergulhar fundo',
          kind: 'conceito',
          body: [
            'A **busca em profundidade** (DFS) vai o mais longe possível por um caminho; só quando chega a um beco sem saída, **volta** e tenta o próximo vizinho.',
            'De A: vai a B, depois D, depois F. F não tem para onde ir, então volta até o A, que ainda tem o vizinho C. Ordem de visita: A B D F C E (números nos nós, na ordem em que foram chegando).',
          ],
          visual: grafo({
            activeNodes: ['A', 'B', 'D', 'F'],
            activeEdges: ['A>B', 'B>D', 'D>F'],
            badges: [
              { node: 'A', text: '1', tone: 'info' },
              { node: 'B', text: '2', tone: 'ok' },
              { node: 'D', text: '3', tone: 'ok' },
              { node: 'F', text: '4', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'DFS com recursão',
          kind: 'pratica',
          body: [
            'A DFS é natural com recursão, e a **pilha de chamadas** faz o papel de "voltar": cada chamada espera enquanto a mais funda explora. Repare que é uma pilha, assim como a BFS usa uma fila.',
            'Execute à mão. Para o grafo da lição, a saída é `ABDFCE`. E se A listasse C antes de B?',
          ],
          visual: { type: 'code', code: dfsProg('"B", "C"'), highlight: dfsLinha, output: ['ABDFCE'], note: 'Com a ordem dos vizinhos A: [B, C].' },
          check: {
            type: 'output',
            prompt: 'Suponha a lista de A trocada para {{js=`A: ["C", "B"]` | py=`"A": ["C", "B"]` | java=`"A", List.of("C", "B")` | cs=`["A"] = ["C", "B"]`}} (o resto igual). O que o código escreve?',
            code: dfsProg('"C", "B"'),
            answer: 'ACDFEB',
            accept: ['A C D F E B', 'A,C,D,F,E,B', 'A, C, D, F, E, B'],
            explanation: 'A visita C primeiro. De C vai a D, depois F (beco sem saída), volta e vai a E (F já visitado). Só então, de volta ao A, visita B, cujo vizinho D já foi visitado. Ordem: A C D F E B.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'As duas buscas visitam cada vértice e cada aresta uma vez: custo **O(V + E)**. A diferença é a ordem, que vem da estrutura auxiliar: BFS usa **fila**, DFS usa **pilha** (ou recursão).',
            'Menor número de saltos: BFS. Explorar todos os caminhos, detectar ciclos, ordenar tarefas: DFS.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'BFS (fila)', points: ['Visita por camadas', 'Menor caminho em saltos', 'Custo O(V + E)'], tone: 'green' },
            right: { title: 'DFS (pilha / recursão)', points: ['Mergulha e volta', 'Explora caminhos, ciclos', 'Custo O(V + E)'], tone: 'violet' },
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: árvores e grafos',
    intro: 'Dez questões sobre árvores de busca, heaps e grafos. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'numeric',
        prompt: 'Uma BST foi criada inserindo, nesta ordem: 50, 30, 70, 20, 40, 60, 80. Ao buscar o 60, quantos **nós** são visitados (contando a raiz e o próprio 60)?',
        answer: 3,
        explanation: 'Caminho: 50 (60 > 50, direita) → 70 (60 < 70, esquerda) → 60, achou. São 3 nós visitados.',
      },
      {
        type: 'mcq',
        prompt: 'Qual percurso de uma árvore binária de busca visita os valores em ordem crescente?',
        options: ['Raiz, esquerda, direita', 'Direita, raiz, esquerda', 'Do nível mais fundo para a raiz', 'Esquerda, raiz, direita (em ordem)'],
        answer: 3,
        explanation: 'Tudo à esquerda é menor que o nó e tudo à direita é maior. Visitar esquerda, depois o nó, depois a direita produz os valores já ordenados.',
      },
      {
        type: 'bugline',
        prompt: 'Esta busca em BST deveria ir para a esquerda quando x é menor que o nó. Em qual linha está o bug?',
        code: {
          javascript: L(
            'function buscar(no, x) {',
            '  if (no === null) return false;',
            '  if (no.valor === x) return true;',
            '  if (x < no.valor) return buscar(no.dir, x);',
            '  return buscar(no.dir, x);',
            '}',
          ),
          python: L(
            'def buscar(no, x):',
            '    if no is None:',
            '        return False',
            '    if no.valor == x:',
            '        return True',
            '    if x < no.valor:',
            '        return buscar(no.dir, x)',
            '    return buscar(no.dir, x)',
          ),
          java: L(
            'static boolean buscar(No no, int x) {',
            '  if (no == null) return false;',
            '  if (no.valor == x) return true;',
            '  if (x < no.valor) return buscar(no.dir, x);',
            '  return buscar(no.dir, x);',
            '}',
          ),
          csharp: L(
            'bool buscar(No? no, int x) {',
            '  if (no == null) return false;',
            '  if (no.valor == x) return true;',
            '  if (x < no.valor) return buscar(no.dir, x);',
            '  return buscar(no.dir, x);',
            '}',
          ),
        },
        answer: { javascript: 4, python: 7, java: 4, csharp: 4 },
        explanation: 'Quando x é menor que o valor do nó, ele só pode estar na subárvore esquerda. A linha {{js=4 | py=7 | java=4 | cs=4}} chama `no.dir`, então a busca nunca vai para a esquerda e deixa de achar valores menores.',
      },
      {
        type: 'mcq',
        prompt: 'Inserindo os valores 1, 2, 3, ..., n **nessa ordem** numa BST simples (sem balanceamento), qual o custo de buscar o n?',
        options: [
          'O(log n), a árvore se equilibra sozinha',
          'O(n), a árvore vira uma cadeia',
          'O(1), o último inserido fica na raiz',
          'O(n²), cada busca refaz a árvore',
        ],
        answer: 1,
        explanation: 'Cada valor é maior que todos os anteriores e vai sempre para a direita: a árvore fica com altura n, parecida com uma lista. Buscar o último exige percorrer os n nós.',
      },
      {
        type: 'output',
        prompt: 'Uma min-heap guardada em array começa vazia. Cada `inserir` coloca o valor no fim e o faz subir enquanto for menor que o pai. Qual é o array ao final, com valores separados por vírgula e sem espaços?',
        code: L('inserir(5)', 'inserir(3)', 'inserir(8)', 'inserir(1)', 'escreva array'),
        answer: '1,3,8,5',
        accept: ['1, 3, 8, 5', '[1, 3, 8, 5]', '[1,3,8,5]', '1 3 8 5'],
        explanation: '[5] → insere 3, sobe: [3,5] → insere 8: [3,5,8] → insere 1 no índice 3 (filho do 5): troca com o 5 → [3,1,8,5], depois com o 3 → [1,3,8,5].',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem os passos para **remover o mínimo** de uma min-heap em array.',
        items: [
          'Guardar o valor da raiz para devolver',
          'Tirar o último elemento do array (que encolhe) e colocá-lo na raiz',
          'Descer a nova raiz, trocando com o menor filho, até a regra valer',
          'Devolver o valor guardado',
        ],
        explanation: 'O mínimo precisa ser salvo antes de ser sobrescrito. Depois o último elemento sai do fim e ocupa a raiz, a heap é consertada descendo esse valor e, por fim, o mínimo guardado é devolvido.',
      },
      {
        type: 'numeric',
        prompt: 'Uma min-heap tem 7 elementos (árvore completa de 3 níveis). Ao inserir o 8º elemento, que é menor que todos os outros, quantas trocas são feitas **no máximo**?',
        answer: 3,
        explanation: 'O novo elemento entra no índice 7, no quarto nível (profundidade 3). Sendo o menor de todos, sobe até a raiz: 3 trocas, uma por nível. É por isso que inserir custa O(log n).',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: {
          javascript: L(
            'const g = { 1: [2, 3], 2: [4], 3: [4, 5], 4: [6], 5: [6], 6: [] };',
            'const visitado = new Set();',
            'const ordem = [];',
            'function dfs(u) {',
            '  visitado.add(u);',
            '  ordem.push(u);',
            '  for (const v of g[u]) {',
            '    if (!visitado.has(v)) dfs(v);',
            '  }',
            '}',
            'dfs(1);',
            'console.log(ordem.join(" "));',
          ),
          python: L(
            'g = {1: [2, 3], 2: [4], 3: [4, 5], 4: [6], 5: [6], 6: []}',
            'visitado = set()',
            'ordem = []',
            'def dfs(u):',
            '    visitado.add(u)',
            '    ordem.append(u)',
            '    for v in g[u]:',
            '        if v not in visitado:',
            '            dfs(v)',
            'dfs(1)',
            'print(" ".join(map(str, ordem)))',
          ),
          java: L(
            'class Busca {',
            '  Map<Integer, List<Integer>> g = Map.of(',
            '    1, List.of(2, 3), 2, List.of(4), 3, List.of(4, 5),',
            '    4, List.of(6), 5, List.of(6), 6, List.of());',
            '  Set<Integer> visitado = new HashSet<>();',
            '  List<Integer> ordem = new ArrayList<>();',
            '  void dfs(int u) {',
            '    visitado.add(u);',
            '    ordem.add(u);',
            '    for (int v : g.get(u)) {',
            '      if (!visitado.contains(v)) dfs(v);',
            '    }',
            '  }',
            '}',
            'Busca b = new Busca();',
            'b.dfs(1);',
            'System.out.println(b.ordem);',
          ),
          csharp: L(
            'Dictionary<int, int[]> g = new() {',
            '  [1] = [2, 3], [2] = [4], [3] = [4, 5],',
            '  [4] = [6], [5] = [6], [6] = [],',
            '};',
            'HashSet<int> visitado = new();',
            'List<int> ordem = new();',
            'void dfs(int u) {',
            '  visitado.Add(u);',
            '  ordem.Add(u);',
            '  foreach (int v in g[u]) {',
            '    if (!visitado.Contains(v)) dfs(v);',
            '  }',
            '}',
            'dfs(1);',
            'Console.WriteLine(string.Join(" ", ordem));',
          ),
        },
        answer: { javascript: '1 2 4 6 3 5', python: '1 2 4 6 3 5', java: '[1, 2, 4, 6, 3, 5]', csharp: '1 2 4 6 3 5' },
        accept: ['1,2,4,6,3,5', '1, 2, 4, 6, 3, 5', '124635'],
        explanation: 'De 1 vai a 2, depois 4, depois 6 (sem saída). Volta e do 1 segue para o 3; 3 tenta o 4 (já visitado) e vai ao 5; 5 aponta para o 6, já visitado. Ordem: 1 2 4 6 3 5.',
      },
      {
        type: 'multi',
        prompt: 'Marque as afirmações **verdadeiras** sobre BFS e DFS.',
        options: [
          'A BFS usa uma fila para processar os vértices por camadas',
          'A DFS pode ser escrita com recursão, usando a pilha de chamadas',
          'Em grafo sem pesos, a BFS encontra o caminho com menos arestas',
          'A DFS sempre encontra o caminho mais curto até um vértice',
        ],
        answers: [0, 1, 2],
        explanation: 'BFS = fila e camadas, o que garante o menor número de arestas. DFS = pilha (explícita ou de chamadas). A última é falsa: a DFS pode seguir por um caminho longo antes de encontrar o destino.',
      },
      {
        type: 'numeric',
        prompt: 'Uma BFS percorre um grafo com 1.000 vértices e 4.000 arestas. Com custo O(V + E), aproximadamente quantas operações (V + E) ela faz?',
        answer: 5000,
        explanation: 'Cada vértice é enfileirado e processado uma vez (V = 1.000) e cada aresta é examinada uma vez (E = 4.000): V + E = 5.000.',
      },
    ],
  },
};
