import type { FlowVisual, Phase } from '../types';

/** Junta linhas de código numa string. */
const L = (...linhas: string[]) => linhas.join('\n');

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Pos. dos nós do DAG de tarefas: A B C D E F. */
const posTopo: Record<string, [number, number]> = {
  A: [10, 25],
  B: [10, 75],
  C: [36, 50],
  D: [62, 25],
  E: [62, 75],
  F: [88, 50],
};

/** DAG de tarefas. `grau` = arestas de entrada ainda pendentes; `feitos` = já na ordem. */
const topo = (grau: Record<string, number>, feitos: string[], prontos: string[]): FlowVisual => ({
  type: 'flow',
  nodes: Object.entries(posTopo).map(([id, [x, y]]) => ({ id, label: id, x, y, kind: 'box' as const })),
  edges: [
    { from: 'A', to: 'C' },
    { from: 'B', to: 'C' },
    { from: 'C', to: 'D' },
    { from: 'B', to: 'E' },
    { from: 'D', to: 'F' },
    { from: 'E', to: 'F' },
  ],
  activeNodes: prontos.length ? prontos : undefined,
  badges: Object.keys(posTopo).map((id) =>
    feitos.includes(id)
      ? { node: id, text: 'na ordem', tone: 'ok' as const }
      : { node: id, text: `entram ${grau[id]}`, tone: grau[id] === 0 ? ('ok' as const) : ('info' as const) },
  ),
});

const posDj: Record<string, [number, number]> = {
  A: [10, 50],
  B: [38, 20],
  C: [38, 80],
  D: [66, 50],
  E: [90, 50],
};

/** Grafo de Dijkstra. `dist` = distâncias provisórias; `finais` = nós já finalizados. */
const dijk = (dist: Record<string, number | null>, finais: string[], atual?: string, arestasAtivas: string[] = []): FlowVisual => ({
  type: 'flow',
  nodes: Object.entries(posDj).map(([id, [x, y]]) => ({ id, label: id, x, y, kind: 'box' as const })),
  edges: [
    { from: 'A', to: 'B', label: '4' },
    { from: 'A', to: 'C', label: '2' },
    { from: 'C', to: 'B', label: '1' },
    { from: 'B', to: 'D', label: '5' },
    { from: 'C', to: 'D', label: '8' },
    { from: 'D', to: 'E', label: '3' },
  ],
  activeNodes: atual ? [atual] : undefined,
  activeEdges: arestasAtivas.length ? arestasAtivas : undefined,
  badges: Object.keys(posDj).map((id) => {
    const d = dist[id];
    return {
      node: id,
      text: d === null ? '∞' : String(d),
      tone: d === null ? ('warn' as const) : finais.includes(id) ? ('ok' as const) : ('info' as const),
    };
  }),
});

const posKr: Record<string, [number, number]> = {
  A: [10, 50],
  B: [35, 20],
  C: [35, 80],
  D: [65, 20],
  E: [90, 50],
};

/** Grafo sem direção para Kruskal. */
const kruskalG = (escolhidas: string[], rejeitadas: string[]): FlowVisual => {
  const todas: [string, string, number][] = [
    ['A', 'B', 1],
    ['B', 'C', 4],
    ['A', 'C', 3],
    ['C', 'D', 2],
    ['B', 'D', 6],
    ['D', 'E', 5],
    ['C', 'E', 7],
  ];
  return {
    type: 'flow',
    undirected: true,
    nodes: Object.entries(posKr).map(([id, [x, y]]) => ({ id, label: id, x, y, kind: 'box' as const })),
    edges: todas.map(([from, to, w]) => ({ from, to, label: String(w), dashed: rejeitadas.includes(`${from}>${to}`) })),
    activeEdges: escolhidas.length ? escolhidas : undefined,
  };
};

const posCo: Record<string, [number, number]> = {
  '0': [14, 25],
  '1': [14, 75],
  '2': [40, 50],
  '3': [66, 25],
  '4': [90, 25],
  '5': [78, 75],
};

/** Grafo com 3 componentes. `visitados` ficam em destaque. */
const componentesG = (visitados: string[], extras: Record<string, string> = {}): FlowVisual => ({
  type: 'flow',
  undirected: true,
  nodes: Object.entries(posCo).map(([id, [x, y]]) => ({ id, label: id, x, y, kind: 'box' as const })),
  edges: [
    { from: '0', to: '1' },
    { from: '1', to: '2' },
    { from: '2', to: '0' },
    { from: '3', to: '4' },
  ],
  activeNodes: visitados.length ? visitados : undefined,
  badges: Object.entries(extras).map(([node, text]) => ({ node, text, tone: 'info' as const })),
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'algoritmos-f7',
  title: 'Grafos avançados',
  summary: 'Ordenação topológica, caminho mínimo com Dijkstra, árvore geradora mínima com Kruskal, componentes conexos e detecção de ciclos.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'algoritmos-ordenacao-topologica',
      title: 'Ordenação topológica',
      minutes: 13,
      level: 'Avançado',
      summary: 'Ordenar tarefas que dependem umas das outras, sempre fazendo antes o que é pré-requisito.',
      objectives: [
        'Reconhecer um grafo direcionado acíclico (DAG) de dependências',
        'Aplicar o algoritmo de Kahn com graus de entrada',
        'Definir uma regra de desempate para obter uma ordem única',
        'Detectar ciclos quando a ordem sai incompleta',
      ],
      steps: [
        {
          title: 'Quem vem primeiro?',
          kind: 'problema',
          body: [
            'Montar um projeto tem dependências: não dá para pintar a parede antes de rebocá-la, nem fazer o deploy antes dos testes. Cada seta "X → Y" significa "X precisa vir antes de Y".',
            'Uma **ordenação topológica** é uma fila de todas as tarefas em que **toda seta aponta para frente**. Ela só existe se não houver ciclos (a depende de b, que depende de a).',
          ],
          visual: topo({ A: 0, B: 0, C: 2, D: 1, E: 1, F: 2 }, [], []),
        },
        {
          title: 'Grau de entrada',
          kind: 'conceito',
          body: [
            'O **grau de entrada** de um nó é o número de setas que chegam nele, isto é, de pré-requisitos ainda pendentes. Na figura: A e B têm 0, C tem 2, D tem 1, E tem 1 e F tem 2.',
            'Quem tem grau **zero** pode ser feito agora. A ideia de Kahn: fazer um nó disponível, "riscar" as setas que saem dele (diminuindo o grau dos vizinhos) e repetir.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Nó com grau de entrada 0 = sem pendências. Ao fazê-lo, os vizinhos perdem uma pendência.' },
          visual: topo({ A: 0, B: 0, C: 2, D: 1, E: 1, F: 2 }, [], ['A', 'B']),
          check: {
            type: 'numeric',
            prompt: 'Neste DAG, quantos nós têm grau de entrada 0 no começo?',
            answer: 2,
            explanation: 'Só A e B não recebem nenhuma seta. Todo DAG tem pelo menos um nó assim, e é por eles que o algoritmo começa.',
          },
        },
        {
          title: 'Regra de desempate',
          kind: 'conceito',
          body: [
            'Quando há vários nós disponíveis, qualquer um serve, e por isso a ordem topológica **não é única**. Para termos uma única resposta, adotamos a regra: **entre os disponíveis, escolher a menor letra**.',
            'Com essa regra, o resultado do nosso exemplo é sempre o mesmo. Em provas e entrevistas, sempre confira se o enunciado define o desempate.',
          ],
          visual: topo({ A: 0, B: 0, C: 2, D: 1, E: 1, F: 2 }, [], ['A', 'B']),
        },
        {
          title: 'Primeiras escolhas',
          kind: 'exemplo',
          body: [
            'Disponíveis: A e B. Escolhemos **A**. Isso derruba o grau de C de 2 para 1. Ainda disponível só o B. Escolhemos **B**: C cai para 0 e E cai para 0.',
            'Agora C e E estão liberados. Ordem até aqui: **A, B**.',
          ],
          visual: topo({ A: 0, B: 0, C: 0, D: 1, E: 0, F: 2 }, ['A', 'B'], ['C', 'E']),
        },
        {
          title: 'Terminando a ordem',
          kind: 'exemplo',
          body: [
            'Entre C e E escolhemos **C** (menor letra), o que libera D (grau 0). Disponíveis: D e E. Escolhemos **D**, e o grau de F cai para 1.',
            'Resta o **E**, que derruba F a 0, e por fim o **F**. Ordem final: **A B C D E F**.',
          ],
          visual: topo({ A: 0, B: 0, C: 0, D: 0, E: 0, F: 1 }, ['A', 'B', 'C', 'D'], ['E']),
          check: {
            type: 'mcq',
            prompt: 'Depois de A, B e C terem sido escolhidos, quais nós estão disponíveis (grau 0)?',
            options: ['Só o D', 'D e E', 'E e F', 'D, E e F'],
            answer: 1,
            explanation: 'C liberou o D. O E já tinha ficado livre quando o B saiu. O F ainda espera por D e E (grau 2).',
          },
        },
        {
          title: 'O código',
          kind: 'conceito',
          body: [
            'Construímos o grau de cada nó e a lista de vizinhos. Os nós de grau 0 entram na lista de prontos; a cada rodada tiramos o menor, anotamos na ordem e abatemos o grau dos vizinhos.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function topologica(n, arestas) {',
              '  const grau = new Array(n).fill(0);',
              '  const viz = Array.from({ length: n }, () => []);',
              '  for (const [u, v] of arestas) { viz[u].push(v); grau[v]++; }',
              '  const prontos = [];',
              '  for (let i = 0; i < n; i++)',
              '    if (grau[i] === 0) prontos.push(i);',
              '  const ordem = [];',
              '  while (prontos.length) {',
              '    prontos.sort((a, b) => a - b);',
              '    const u = prontos.shift();',
              '    ordem.push(u);',
              '    for (const v of viz[u])',
              '      if (--grau[v] === 0) prontos.push(v);',
              '  }',
              '  return ordem.length === n ? ordem : null;',
              '}',
            ),
            highlight: [14],
          },
        },
        {
          title: 'E se houver ciclo?',
          kind: 'pratica',
          body: [
            'Se existe ciclo, os nós dele **nunca** chegam a grau 0: cada um espera pelo outro. O laço termina com `ordem.length < n`, e o código devolve `null`.',
            'Esse é o teste padrão para "o grafo de dependências é válido?". O custo é **O(V + E)**: cada nó e cada aresta são processados uma vez (com uma fila comum em vez do `sort`).',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'x', label: 'X', x: 15, y: 50, kind: 'box' },
              { id: 'y', label: 'Y', x: 50, y: 25, kind: 'box' },
              { id: 'z', label: 'Z', x: 85, y: 50, kind: 'box' },
              { id: 'w', label: 'W', x: 50, y: 78, kind: 'box' },
            ],
            edges: [
              { from: 'x', to: 'y' },
              { from: 'y', to: 'z' },
              { from: 'z', to: 'w' },
              { from: 'w', to: 'y' },
            ],
            activeNodes: ['y', 'z', 'w'],
            badges: [
              { node: 'y', text: 'entram 2', tone: 'bad' },
              { node: 'z', text: 'entram 1', tone: 'bad' },
              { node: 'w', text: 'entram 1', tone: 'bad' },
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'No grafo da figura (Y → Z → W → Y é um ciclo), o que acontece com o algoritmo?',
            options: [
              'Só X entra na ordem; o laço para com ordem.length = 1 < 4',
              'Devolve a ordem X, Y, Z, W normalmente',
              'Entra em laço infinito',
              'Devolve W, Z, Y, X',
            ],
            answer: 0,
            explanation: 'X tem grau 0 e sai. Mas Y ainda tem grau 1 (vem de W), Z espera por Y e W espera por Z: ninguém chega a 0. Como a ordem fica incompleta (1 de 4), o grafo tem ciclo.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Ordenação topológica** (Kahn): repetir "pegar um nó de grau 0, riscar as setas dele". Se não restou ninguém e a ordem está completa, é um DAG; se faltaram nós, há ciclo.',
            'Custo **O(V + E)**. Aparece em ordem de compilação, grade curricular, planejamento de tarefas e resolução de dependências de pacotes.',
          ],
          visual: topo({ A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }, ['A', 'B', 'C', 'D', 'E', 'F'], []),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'algoritmos-dijkstra',
      title: 'Caminho mínimo com Dijkstra',
      minutes: 14,
      level: 'Avançado',
      summary: 'Achar o caminho mais barato quando as arestas têm pesos não negativos: sempre expandir o nó mais próximo.',
      objectives: [
        'Explicar por que a BFS não basta quando as arestas têm pesos',
        'Executar Dijkstra com distâncias provisórias e relaxamento',
        'Reconstruir o caminho a partir dos anteriores',
        'Citar o custo com heap e a restrição de pesos não negativos',
      ],
      steps: [
        {
          title: 'O caminho mais curto não é o de menos paradas',
          kind: 'problema',
          body: [
            'Num app de rotas, cada trecho tem um tempo ou um custo. A BFS conta **quantas arestas**, mas aqui queremos a **menor soma de pesos**. Ir direto por um trecho de 8 pode perder para três trechos de 1, 1 e 3.',
            'O algoritmo de **Dijkstra** resolve isso para pesos **não negativos**, partindo de uma origem e achando a menor distância até todos os outros nós.',
          ],
          visual: dijk({ A: 0, B: null, C: null, D: null, E: null }, []),
        },
        {
          title: 'Distâncias provisórias',
          kind: 'conceito',
          body: [
            'Começamos com `dist[A] = 0` e **infinito** nos demais (ainda não sabemos chegar). A cada rodada, **finalizamos o nó não finalizado de menor distância**: ele já não pode melhorar, pois qualquer outro caminho passaria por nós ainda mais distantes.',
            'Depois **relaxamos** suas arestas: se `dist[u] + peso < dist[v]`, achamos um caminho melhor para `v` e atualizamos.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Relaxar = "passar por u melhora a distância até v?". Finalizar = escolher o menor provisório (com pesos ≥ 0, ele é definitivo).' },
          visual: dijk({ A: 0, B: null, C: null, D: null, E: null }, [], 'A'),
        },
        {
          title: 'Rodada 1: finalizar A',
          kind: 'exemplo',
          body: [
            'A (distância 0) é o menor. Relaxamos `A→B`: 0 + 4 = 4, e `A→C`: 0 + 2 = 2. Agora B = 4 e C = 2 (provisórios).',
            'O próximo menor é o **C**, com 2, e não o B. É isso que torna o algoritmo guloso.',
          ],
          visual: dijk({ A: 0, B: 4, C: 2, D: null, E: null }, ['A'], 'C', ['A>B', 'A>C']),
        },
        {
          title: 'Rodada 2: um caminho melhor aparece',
          kind: 'exemplo',
          body: [
            'Finalizamos C (2). Relaxamos `C→B`: 2 + 1 = **3**, que é menor que 4, então B melhora para 3 (ir por C compensa). E `C→D`: 2 + 8 = 10.',
            'O 4 antigo de B foi descartado. É por isso que as distâncias eram só **provisórias**.',
          ],
          visual: dijk({ A: 0, B: 3, C: 2, D: 10, E: null }, ['A', 'C'], 'B', ['C>B', 'C>D']),
          check: {
            type: 'numeric',
            prompt: 'Depois de finalizar C, qual é a distância provisória de B?',
            answer: 3,
            explanation: 'Antes B valia 4 (direto de A). Via C: dist[C] + peso(C→B) = 2 + 1 = 3 < 4. O relaxamento atualiza B para 3.',
          },
        },
        {
          title: 'Rodadas 3 a 5',
          kind: 'exemplo',
          body: [
            'Finalizamos B (3): `B→D` dá 3 + 5 = 8 < 10, então D = 8. Finalizamos D (8): `D→E` dá 8 + 3 = 11. Finalizamos E (11).',
            'Resultado final: **A 0, C 2, B 3, D 8, E 11**.',
          ],
          visual: dijk({ A: 0, B: 3, C: 2, D: 8, E: 11 }, ['A', 'B', 'C', 'D', 'E'], 'E', ['B>D', 'D>E']),
        },
        {
          title: 'Reconstruindo o caminho',
          kind: 'pratica',
          body: [
            'Guardando, para cada nó, o **anterior** que gerou a melhor distância (`prev`), recuperamos a rota andando de trás para frente: E ← D ← B ← C ← A.',
            'Caminho: **A → C → B → D → E**, custo 2 + 1 + 5 + 3 = 11.',
          ],
          visual: {
            type: 'table',
            columns: ['Nó', 'Distância', 'Anterior'],
            rows: [
              ['A', '0', '-'],
              ['C', '2', 'A'],
              ['B', '3', 'C'],
              ['D', '8', 'B'],
              ['E', '11', 'D'],
            ],
            highlightCols: [2],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual é o último nó antes de E no caminho mínimo a partir de A?',
            options: ['B', 'C', 'A', 'D'],
            answer: 3,
            explanation: 'E só tem a aresta D→E chegando. O D, por sua vez, vem do B (3 + 5 = 8, melhor que C→D = 10).',
          },
        },
        {
          title: 'O código e o custo',
          kind: 'conceito',
          body: [
            'Para achar sempre o menor provisório rapidamente usamos uma **fila de prioridade (heap)**. Entradas antigas são ignoradas (`if (d > dist[u]) continue`). Com heap binário: **O((V + E) log V)**.',
            'A versão ingênua, que varre o array a cada rodada para achar o menor, custa O(V²): serve para grafos pequenos ou muito densos.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function dijkstra(viz, origem) {',
              '  const dist = new Array(viz.length).fill(Infinity);',
              '  dist[origem] = 0;',
              '  const fila = new FilaMin(); // [dist, nó]',
              '  fila.push([0, origem]);',
              '  while (fila.tamanho > 0) {',
              '    const [d, u] = fila.pop();',
              '    if (d > dist[u]) continue;',
              '    for (const [v, peso] of viz[u]) {',
              '      if (d + peso < dist[v]) {',
              '        dist[v] = d + peso;',
              '        fila.push([dist[v], v]);',
              '      }',
              '    }',
              '  }',
              '  return dist;',
              '}',
            ),
            highlight: [10],
            vars: [
              { name: 'u', value: 'C' },
              { name: 'v', value: 'B' },
              { name: 'dist[B]', value: '3', changed: true },
            ],
            note: 'Relaxamento de C→B: 2 + 1 = 3 < 4.',
          },
        },
        {
          title: 'Resumo e armadilha',
          kind: 'resumo',
          body: [
            '**Dijkstra**: finalizar o nó de menor distância provisória, relaxar suas arestas, repetir. Custo **O((V + E) log V)** com heap.',
            'Só vale com pesos **não negativos**: um peso negativo pode melhorar um nó já finalizado, quebrando a garantia. Para esse caso existe Bellman-Ford.',
          ],
          visual: {
            type: 'table',
            columns: ['Algoritmo', 'Pesos', 'Custo'],
            rows: [
              ['BFS', 'todos iguais (1)', 'O(V + E)'],
              ['Dijkstra (heap)', 'não negativos', 'O((V + E) log V)'],
              ['Bellman-Ford', 'aceita negativos', 'O(V · E)'],
            ],
            highlightRows: [1],
          },
          check: {
            type: 'mcq',
            prompt: 'Por que Dijkstra não funciona com arestas de peso negativo?',
            options: [
              'Porque o heap não aceita números negativos',
              'Porque um nó já finalizado poderia ter a distância melhorada depois por um caminho com aresta negativa',
              'Porque a distância inicial seria infinita',
              'Porque o grafo viraria não direcionado',
            ],
            answer: 1,
            explanation: 'Dijkstra assume que, ao finalizar o nó de menor distância, nenhum caminho futuro o melhora (os caminhos só crescem). Com peso negativo, um caminho mais longo pode acabar mais barato.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'algoritmos-kruskal',
      title: 'Árvore geradora mínima (Kruskal)',
      minutes: 13,
      level: 'Avançado',
      summary: 'Conectar todos os nós com o menor custo total, escolhendo arestas baratas que não formem ciclo.',
      objectives: [
        'Definir árvore geradora mínima (AGM)',
        'Aplicar Kruskal: ordenar arestas e usar union-find para evitar ciclos',
        'Executar o algoritmo e calcular o peso total',
        'Dar o custo O(E log E)',
      ],
      steps: [
        {
          title: 'Ligar tudo gastando pouco',
          kind: 'problema',
          body: [
            'Uma operadora vai ligar 5 bairros por cabos. Cada trecho possível tem um custo. Ela quer que **todos fiquem conectados** gastando o mínimo.',
            'A solução nunca precisa de ciclos (seria cabo de sobra). Com 5 nós, bastam **4 arestas**: uma **árvore geradora**. A de menor peso total é a **árvore geradora mínima (AGM)**.',
          ],
          visual: kruskalG([], []),
        },
        {
          title: 'A ideia gulosa',
          kind: 'conceito',
          body: [
            'Kruskal ordena as arestas da **mais barata para a mais cara** e vai pegando cada uma, **se ela não formar ciclo** com o que já foi escolhido. Para saber se forma ciclo, usamos o **union-find**: se as duas pontas já têm a mesma raiz, estão conectadas e a aresta é descartada.',
            'Para quando já houver V − 1 arestas.',
          ],
          visual: {
            type: 'table',
            columns: ['Ordem', 'Aresta', 'Peso'],
            rows: [
              ['1ª', 'A-B', '1'],
              ['2ª', 'C-D', '2'],
              ['3ª', 'A-C', '3'],
              ['4ª', 'B-C', '4'],
              ['5ª', 'D-E', '5'],
              ['6ª', 'B-D', '6'],
              ['7ª', 'C-E', '7'],
            ],
          },
        },
        {
          title: 'As duas primeiras',
          kind: 'exemplo',
          body: [
            '`A-B` (1): A e B estão em grupos diferentes, **pega**. `C-D` (2): C e D também, **pega**. Já temos os grupos {A,B}, {C,D} e {E}.',
          ],
          visual: kruskalG(['A>B', 'C>D'], []),
        },
        {
          title: 'Unindo e rejeitando',
          kind: 'exemplo',
          body: [
            '`A-C` (3): A está em {A,B} e C em {C,D}, grupos diferentes: **pega**, e os dois grupos viram {A,B,C,D}.',
            '`B-C` (4): B e C **já estão no mesmo grupo**. Pegar essa aresta fecharia um ciclo (A-B-C-A), então é **rejeitada** (tracejada).',
          ],
          visual: kruskalG(['A>B', 'C>D', 'A>C'], ['B>C']),
          check: {
            type: 'mcq',
            prompt: 'Por que Kruskal rejeita a aresta B-C (peso 4) neste ponto?',
            options: [
              'Porque o peso 4 é maior que todos os anteriores',
              'Porque B e C já pertencem ao mesmo grupo e a aresta fecharia um ciclo',
              'Porque B não tem mais arestas livres',
              'Porque ela é a última da lista',
            ],
            answer: 1,
            explanation: 'Depois de A-B, C-D e A-C, o find de B e de C dá a mesma raiz. Ligar dois nós já conectados só adicionaria custo, sem conectar nada novo.',
          },
        },
        {
          title: 'Fechando a árvore',
          kind: 'exemplo',
          body: [
            '`D-E` (5): E está sozinho, **pega**. Agora temos 4 arestas = V − 1, e todos os nós estão conectados. O algoritmo para.',
            'Arestas escolhidas: A-B (1), C-D (2), A-C (3), D-E (5). As restantes (B-D, C-E) nem são avaliadas.',
          ],
          visual: kruskalG(['A>B', 'C>D', 'A>C', 'D>E'], ['B>C']),
        },
        {
          title: 'O peso total',
          kind: 'pratica',
          body: [
            'A soma dos pesos escolhidos é o custo mínimo possível para conectar tudo. Nenhuma outra árvore geradora deste grafo custa menos.',
          ],
          visual: {
            type: 'table',
            columns: ['Aresta', 'Peso', 'Decisão'],
            rows: [
              ['A-B', '1', 'pega'],
              ['C-D', '2', 'pega'],
              ['A-C', '3', 'pega'],
              ['B-C', '4', 'rejeita (ciclo)'],
              ['D-E', '5', 'pega'],
            ],
            highlightRows: [0, 1, 2, 4],
          },
          check: {
            type: 'numeric',
            prompt: 'Qual é o peso total da árvore geradora mínima deste grafo?',
            answer: 11,
            explanation: '1 + 2 + 3 + 5 = 11, as quatro arestas escolhidas.',
          },
        },
        {
          title: 'O código e o custo',
          kind: 'conceito',
          body: [
            'Ordenar custa **O(E log E)** e domina; cada aresta faz dois `find` (quase O(1) com compressão). Custo total: **O(E log E)**.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function kruskal(n, arestas) {',
              '  arestas.sort((a, b) => a[2] - b[2]);',
              '  const pai = Array.from({ length: n }, (_, i) => i);',
              '  const find = (x) =>',
              '    pai[x] === x ? x : (pai[x] = find(pai[x]));',
              '  let total = 0;',
              '  for (const [u, v, w] of arestas) {',
              '    const ru = find(u), rv = find(v);',
              '    if (ru !== rv) {',
              '      pai[rv] = ru;',
              '      total += w;',
              '    }',
              '  }',
              '  return total;',
              '}',
            ),
            highlight: [9],
            vars: [
              { name: 'aresta', value: 'B-C (4)' },
              { name: 'ru', value: 'A' },
              { name: 'rv', value: 'A' },
            ],
            note: 'ru === rv: mesma raiz, a aresta é pulada.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**AGM**: conecta todos os nós com peso total mínimo e sem ciclos (V − 1 arestas). **Kruskal**: ordenar arestas por peso e pegar cada uma que ligue grupos diferentes (union-find).',
            'Custo **O(E log E)**. O algoritmo de Prim chega ao mesmo resultado crescendo uma árvore a partir de um nó, parecido com Dijkstra.',
          ],
          visual: kruskalG(['A>B', 'C>D', 'A>C', 'D>E'], ['B>C']),
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'algoritmos-ciclos-componentes',
      title: 'Ciclos e componentes conexos',
      minutes: 13,
      level: 'Avançado',
      summary: 'Contar blocos desconexos e descobrir se um grafo tem ciclo, em grafos com e sem direção.',
      objectives: [
        'Contar componentes conexos com uma DFS repetida',
        'Detectar ciclo em grafo não direcionado usando o nó pai',
        'Detectar ciclo em grafo direcionado com três estados',
        'Relacionar o tema com union-find',
      ],
      steps: [
        {
          title: 'Quantos pedaços?',
          kind: 'problema',
          body: [
            'Numa rede de computadores, quantos **blocos isolados** existem? Num grupo de mensagens, quem alcança quem? Cada bloco de nós ligados entre si é um **componente conexo**.',
            'O grafo da figura (sem direção) tem 6 nós: {0, 1, 2} formam um triângulo, {3, 4} estão ligados e o 5 está sozinho.',
          ],
          visual: componentesG([]),
        },
        {
          title: 'DFS a partir de cada nó novo',
          kind: 'conceito',
          body: [
            'Uma DFS a partir de um nó visita **todo o seu componente**. Para contar componentes: percorra os nós em ordem; ao achar um **ainda não visitado**, some 1 e faça uma DFS a partir dele.',
            'Cada nó e cada aresta são vistos uma vez: **O(V + E)**.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Uma DFS "esgota" um componente. O número de DFS iniciadas é o número de componentes.' },
          visual: componentesG(['0', '1', '2'], { '0': 'comp 1' }),
        },
        {
          title: 'Rodando no exemplo',
          kind: 'exemplo',
          body: [
            'Nó 0 não visitado: componente 1, a DFS visita 0, 1 e 2. Nós 1 e 2 já visitados, pulamos.',
            'Nó 3 não visitado: componente 2, a DFS visita 3 e 4. Nó 5 não visitado: componente 3, a DFS visita só o 5. Total: **3 componentes**.',
          ],
          visual: componentesG(['3', '4'], { '3': 'comp 2', '5': 'comp 3' }),
          check: {
            type: 'numeric',
            prompt: 'Se adicionarmos a aresta 4-5 ao grafo, quantos componentes passam a existir?',
            answer: 2,
            explanation: 'O 5 deixa de estar sozinho e se junta a {3, 4}. Sobram {0, 1, 2} e {3, 4, 5}: 2 componentes.',
          },
        },
        {
          title: 'O código',
          kind: 'exemplo',
          body: [
            'A recursão marca os visitados; o laço externo conta quantas vezes precisou começar de novo.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function componentes(n, viz) {',
              '  const visto = new Array(n).fill(false);',
              '  let cont = 0;',
              '  const dfs = (u) => {',
              '    visto[u] = true;',
              '    for (const v of viz[u])',
              '      if (!visto[v]) dfs(v);',
              '  };',
              '  for (let i = 0; i < n; i++) {',
              '    if (!visto[i]) {',
              '      cont++;',
              '      dfs(i);',
              '    }',
              '  }',
              '  return cont;',
              '}',
            ),
            highlight: [11],
            vars: [
              { name: 'i', value: '3' },
              { name: 'cont', value: '2', changed: true },
            ],
            note: 'Ao chegar no nó 3 (não visitado), abre-se o 2º componente.',
          },
        },
        {
          title: 'Ciclo em grafo não direcionado',
          kind: 'conceito',
          body: [
            'Na DFS, se um vizinho já foi visitado **e não é o nó de onde viemos (o pai)**, achamos um caminho de volta: há um **ciclo**.',
            'Por que excluir o pai? Em grafo sem direção, a aresta que usamos para chegar também aparece na volta, e isso não é ciclo. No triângulo: 0 → 1 → 2, e o 2 enxerga o 0 já visitado (e o 0 não é o pai do 2, que é o 1): ciclo.',
          ],
          visual: componentesG(['0', '1', '2'], { '2': 'vê o 0' }),
          check: {
            type: 'mcq',
            prompt: 'Numa DFS em grafo não direcionado, chegamos a `v` vindo de `u`. Quando um vizinho já visitado de `v` indica ciclo?',
            options: [
              'Sempre que já foi visitado',
              'Quando já foi visitado e não é `u` (o pai de `v`)',
              'Quando o vizinho tem grau 1',
              'Nunca: grafos não direcionados não têm ciclo',
            ],
            answer: 1,
            explanation: 'Voltar para o pai é só usar a mesma aresta ao contrário. Já um vizinho visitado diferente do pai significa que existe outro caminho entre eles, ou seja, um ciclo.',
          },
        },
        {
          title: 'Ciclo em grafo direcionado',
          kind: 'conceito',
          body: [
            'Com direção, não basta "já visitado": um nó visitado em outro ramo não forma ciclo. Usamos **três estados**: 0 = novo, 1 = **em andamento** (está na pilha da recursão) e 2 = concluído.',
            'Se de `u` vemos uma aresta para um nó em estado **1**, voltamos a um ancestral: **ciclo**. Esse é o mesmo critério que faz a ordenação topológica falhar.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function temCicloDir(n, viz) {',
              '  const estado = new Array(n).fill(0);',
              '  const dfs = (u) => {',
              '    estado[u] = 1;',
              '    for (const v of viz[u]) {',
              '      if (estado[v] === 1) return true;',
              '      if (estado[v] === 0 && dfs(v)) return true;',
              '    }',
              '    estado[u] = 2;',
              '    return false;',
              '  };',
              '  for (let i = 0; i < n; i++)',
              '    if (estado[i] === 0 && dfs(i)) return true;',
              '  return false;',
              '}',
            ),
            highlight: [6],
            note: 'Estado 1 = ainda na pilha da recursão: voltar a ele fecha um ciclo.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Componentes**: DFS repetida a partir de cada nó não visitado (O(V + E)). **Ciclo sem direção**: vizinho visitado que não é o pai. **Ciclo com direção**: aresta para nó "em andamento".',
            'O **union-find** resolve componentes e ciclo **sem direção** sem DFS, se as arestas chegam uma a uma: duas pontas com a mesma raiz = ciclo; cada união bem-sucedida reduz o número de componentes em 1.',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'Técnica', 'Custo'],
            rows: [
              ['Quantos componentes?', 'DFS/BFS repetida ou union-find', 'O(V + E)'],
              ['Ciclo (sem direção)?', 'DFS com pai, ou union-find', 'O(V + E)'],
              ['Ciclo (com direção)?', 'DFS com 3 estados, ou Kahn', 'O(V + E)'],
            ],
            highlightRows: [0],
          },
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: grafos avançados',
    intro: 'Topológica, Dijkstra, Kruskal, componentes e ciclos. Execute os códigos à mão: ordem de vizinhos e desempates estão sempre definidos.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Uma ordenação topológica de um grafo direcionado existe se, e somente se...',
        options: ['o grafo é conexo', 'o grafo não tem ciclos (é um DAG)', 'todas as arestas têm o mesmo peso', 'o grafo é uma árvore'],
        answer: 1,
        explanation: 'Se houvesse ciclo, cada nó dele precisaria vir antes do próximo, e o último antes do primeiro: impossível. Sem ciclos, sempre há um nó sem pré-requisitos para começar.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve? (números separados por espaço; entre prontos, sai o menor)',
        code: L(
          'const n = 5;',
          'const arestas = [[3, 1], [3, 2], [1, 4], [2, 4], [0, 2]];',
          'const grau = new Array(n).fill(0);',
          'const viz = Array.from({ length: n }, () => []);',
          'for (const [u, v] of arestas) { viz[u].push(v); grau[v]++; }',
          'const prontos = [];',
          'for (let i = 0; i < n; i++) if (grau[i] === 0) prontos.push(i);',
          'const ordem = [];',
          'while (prontos.length) {',
          '  prontos.sort((a, b) => a - b);',
          '  const u = prontos.shift();',
          '  ordem.push(u);',
          '  for (const v of viz[u]) if (--grau[v] === 0) prontos.push(v);',
          '}',
          'console.log(ordem.join(" "));',
        ),
        answer: '0 3 1 2 4',
        accept: ['0,3,1,2,4', '0, 3, 1, 2, 4', '[0, 3, 1, 2, 4]'],
        explanation: 'Graus iniciais: 0 e 3 em 0. Sai o 0 (o 2 cai a 1). Sai o 3 (libera o 1 e o 2). Prontos {1, 2}: sai o 1, depois o 2 (libera o 4) e por fim o 4.',
      },
      {
        type: 'numeric',
        prompt: 'Grafo direcionado com pesos: S→A (7), S→B (2), B→A (3), A→C (1), B→C (8), C→T (4). Qual é a menor distância de S até T?',
        answer: 10,
        explanation: 'S→B (2), B→A (3), A→C (1), C→T (4) soma 10. O caminho S→B→C→T custaria 2 + 8 + 4 = 14 e S→A→C→T, 7 + 1 + 4 = 12.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem os passos de Dijkstra.',
        items: [
          'Definir dist = infinito para todos e 0 na origem',
          'Escolher o nó ainda não finalizado de menor dist e marcá-lo como finalizado',
          'Relaxar as arestas que saem dele: dist[v] = min(dist[v], dist[u] + peso)',
          'Repetir até não restarem nós alcançáveis',
        ],
        explanation: 'O relaxamento só pode ser feito sobre o nó escolhido (e finalizado) como o mais próximo, e a repetição fecha o laço. Fazer o relaxamento antes de escolher o menor perderia a garantia do método.',
      },
      {
        type: 'multi',
        prompt: 'Quais afirmações sobre Dijkstra estão corretas?',
        options: [
          'Funciona corretamente com arestas de peso negativo',
          'Com heap binário, o custo é O((V + E) log V)',
          'Com pesos não negativos, o nó de menor distância provisória já tem a distância definitiva',
          'Em grafo sem pesos (todos 1), chega ao mesmo resultado de uma BFS',
        ],
        answers: [1, 2, 3],
        explanation: 'Com pesos negativos o método falha. Nas demais, vale o custo com heap, a garantia do menor provisório e o fato de que pesos iguais a 1 reduzem o problema a uma BFS.',
      },
      {
        type: 'numeric',
        prompt: 'Arestas não direcionadas: A-B 5, A-C 1, B-C 2, B-D 7, C-D 6, C-E 9, D-E 4. Qual é o peso total da árvore geradora mínima (Kruskal)?',
        answer: 13,
        explanation: 'Ordenadas: A-C 1 (pega), B-C 2 (pega), D-E 4 (pega), A-B 5 (ciclo, rejeita), C-D 6 (liga {A,B,C} a {D,E}, pega). São 4 arestas para 5 nós: 1 + 2 + 4 + 6 = 13.',
      },
      {
        type: 'bugline',
        prompt: 'Este Kruskal produz resultado errado: só pega arestas que fecham ciclo. Em qual linha está o bug?',
        code: L(
          'function kruskal(n, arestas) {',
          '  arestas.sort((a, b) => a[2] - b[2]);',
          '  const pai = Array.from({ length: n }, (_, i) => i);',
          '  const find = (x) => (pai[x] === x ? x : (pai[x] = find(pai[x])));',
          '  let total = 0;',
          '  for (const [u, v, w] of arestas) {',
          '    const ru = find(u), rv = find(v);',
          '    if (ru === rv) {',
          '      pai[rv] = ru;',
          '      total += w;',
          '    }',
          '  }',
          '  return total;',
          '}',
        ),
        answer: 8,
        explanation: 'A condição está invertida: só devemos pegar a aresta quando as raízes são DIFERENTES (ru !== rv). Com ===, pegamos justamente as que fecham ciclo.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: L(
          'const n = 8;',
          'const pai = [...Array(n).keys()];',
          'const find = (x) => (pai[x] === x ? x : (pai[x] = find(pai[x])));',
          'let comp = n;',
          'for (const [a, b] of [[0, 1], [1, 2], [3, 4], [5, 6], [6, 3]]) {',
          '  if (find(a) !== find(b)) { pai[find(b)] = find(a); comp--; }',
          '}',
          'console.log(comp);',
        ),
        answer: '3',
        explanation: 'Cada união bem-sucedida reduz o número de grupos em 1: são 5 arestas e todas unem grupos distintos? 0-1 (7), 1-2 (6), 3-4 (5), 5-6 (4), 6-3 (3). Sim: 8 - 5 = 3. Os grupos finais: {0,1,2}, {3,4,5,6} e {7}.',
      },
      {
        type: 'mcq',
        prompt: 'Numa DFS em grafo **não direcionado**, estamos em `v` (que veio de `u`) e encontramos um vizinho `w` já visitado. O que isso significa?',
        options: [
          'Sempre há um ciclo',
          'Nunca há ciclo',
          'Há um ciclo se `w` for diferente de `u`',
          'Há um ciclo se `w` tiver sido visitado há mais de uma rodada',
        ],
        answer: 2,
        explanation: 'Se w é o pai u, é só a mesma aresta usada ao contrário. Se é outro nó já visitado, existe um segundo caminho entre v e w, formando ciclo.',
      },
      {
        type: 'output',
        prompt: 'Desafio final: o que o código escreve? (distâncias de 0 até cada nó, separadas por espaço)',
        code: L(
          'const n = 5;',
          'const arestas = [[0, 1, 6], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5], [3, 4, 2]];',
          'const dist = new Array(n).fill(Infinity);',
          'dist[0] = 0;',
          'const pronto = new Array(n).fill(false);',
          'for (let k = 0; k < n; k++) {',
          '  let u = -1;',
          '  for (let i = 0; i < n; i++)',
          '    if (!pronto[i] && (u === -1 || dist[i] < dist[u])) u = i;',
          '  pronto[u] = true;',
          '  for (const [a, b, w] of arestas)',
          '    if (a === u && dist[u] + w < dist[b]) dist[b] = dist[u] + w;',
          '}',
          'console.log(dist.join(" "));',
        ),
        answer: '0 3 1 4 6',
        accept: ['0,3,1,4,6', '0, 3, 1, 4, 6', '[0, 3, 1, 4, 6]'],
        explanation: 'Finaliza o 0 (dist 1 = 6, 2 = 1). Finaliza o 2 (1): 1 melhora para 3 e 3 vira 6. Finaliza o 1 (3): 3 melhora para 4. Finaliza o 3 (4): 4 vira 6. Resultado: 0 3 1 4 6.',
      },
    ],
  },
};
