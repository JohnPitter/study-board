import type { ArrayVisual, CellState, Phase, TreeVisual } from '../types';

/** Junta linhas de código numa string. */
const L = (...linhas: string[]) => linhas.join('\n');

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Árvore de letras: A (B (D, E), C (-, F)). `feitos` = já visitados, `atual` = nó em foco. */
const arvore = (feitos: string[], atual: string | undefined, caption: string): TreeVisual => {
  const estado = (id: string): CellState | undefined => (id === atual ? 'active' : feitos.includes(id) ? 'done' : undefined);
  return {
    type: 'tree',
    nodes: [
      { id: 'A', label: 'A', state: estado('A') },
      { id: 'B', label: 'B', parent: 'A', state: estado('B') },
      { id: 'C', label: 'C', parent: 'A', state: estado('C') },
      { id: 'D', label: 'D', parent: 'B', state: estado('D') },
      { id: 'E', label: 'E', parent: 'B', state: estado('E') },
      { id: 'F', label: 'F', parent: 'C', side: 'right', state: estado('F') },
    ],
    caption,
  };
};

/** Trie com as palavras inseridas; `caminho` pinta os nós de um caminho. */
const trie = (palavras: string[], caminho: string[] = [], caption?: string): TreeVisual => {
  const fins = new Set(palavras);
  const prefixos: string[] = [];
  for (const p of palavras) {
    for (let k = 1; k <= p.length; k++) {
      const pre = p.slice(0, k);
      if (!prefixos.includes(pre)) prefixos.push(pre);
    }
  }
  return {
    type: 'tree',
    nodes: [
      { id: 'raiz', label: 'raiz' },
      ...prefixos.map((pre) => ({
        id: pre,
        label: pre[pre.length - 1] + (fins.has(pre) ? '•' : ''),
        parent: pre.length === 1 ? 'raiz' : pre.slice(0, -1),
        state: (caminho.includes(pre) ? 'match' : undefined) as CellState | undefined,
      })),
    ],
    caption,
  };
};

/** Floresta de união-busca como arrays (índice e pai). */
const uf = (pai: number[], destaque: number[], caption: string): ArrayVisual => ({
  type: 'array',
  cells: pai.map((_, i) => ({ value: i, state: (destaque.includes(i) ? 'active' : 'default') as CellState })),
  rows: [
    {
      label: 'pai',
      cells: pai.map((p, i) => ({ value: p, state: (p === i ? 'done' : destaque.includes(i) ? 'active' : 'default') as CellState })),
    },
  ],
  caption,
});

const precos = [5, 3, 8, 4, 2, 6, 9];

/** Quadro do "próximo maior": i atual, pilha (valores) e respostas já conhecidas. */
const proximo = (i: number, pilha: number[], res: (number | string)[], caption: string): ArrayVisual => ({
  type: 'array',
  cells: precos.map((value, k) => ({
    value,
    state: (k === i ? 'active' : k > i ? 'dim' : res[k] !== '?' ? 'done' : 'default') as CellState,
  })),
  pointers: i >= 0 ? [{ index: i, label: 'i' }] : undefined,
  rows: [
    { label: 'pilha', cells: pilha.length ? pilha.map((k) => ({ value: precos[k], state: 'match' as CellState })) : [{ value: '(vazia)', state: 'dim' as CellState }] },
    { label: 'res', cells: res.map((value) => ({ value })) },
  ],
  caption,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'algoritmos-f6',
  title: 'Estruturas avançadas',
  summary: 'Quatro ferramentas que aparecem em problemas reais e entrevistas: travessias de árvore, tries, união-busca e pilha monotônica.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'algoritmos-travessias-arvore',
      title: 'Travessias de árvore',
      minutes: 13,
      level: 'Intermediário',
      summary: 'Pré-ordem, em-ordem, pós-ordem e por nível: quatro jeitos de visitar todos os nós.',
      objectives: [
        'Escrever as três travessias em profundidade com uma recursão curta',
        'Prever a sequência de visita de cada travessia numa árvore pequena',
        'Explicar por que a em-ordem de uma BST sai ordenada',
        'Fazer a travessia por nível com uma fila',
      ],
      steps: [
        {
          title: 'Visitar todos, em que ordem?',
          kind: 'problema',
          body: [
            'Uma árvore guarda dados em nós ligados por pais e filhos, como pastas dentro de pastas. Para somar o tamanho de todos os arquivos, ou listá-los, é preciso **visitar cada nó** exatamente uma vez.',
            'Mas existem várias ordens possíveis. A escolha muda o resultado e o que cada ordem consegue resolver.',
          ],
          visual: arvore([], undefined, 'Nossa árvore: A é a raiz; B e C são filhos de A; D e E são filhos de B; F é filho de C.'),
        },
        {
          title: 'Uma recursão, três momentos',
          kind: 'conceito',
          body: [
            'A recursão visita a subárvore esquerda, depois a direita. A diferença entre as três travessias é **quando o nó atual é processado**: antes dos filhos (pré), entre eles (em) ou depois (pós).',
            'O caso-base é nó vazio: nada a fazer. Cada nó é visitado uma vez, então o custo é **O(n)**.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Pré = antes dos filhos. Em = entre o filho esquerdo e o direito. Pós = depois dos dois filhos.' },
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function visitar(no) {',
              '  if (!no) return;',
              '  // pré-ordem: processa o nó aqui',
              '  visitar(no.esq);',
              '  // em-ordem: processa o nó aqui',
              '  visitar(no.dir);',
              '  // pós-ordem: processa o nó aqui',
              '}',
            ),
            highlight: [3],
            note: 'O mesmo esqueleto serve para as três. Só muda a linha onde o nó é processado.',
          },
        },
        {
          title: 'Pré-ordem: raiz primeiro',
          kind: 'exemplo',
          body: [
            'Processa o nó, depois a esquerda inteira, depois a direita inteira. Na nossa árvore: **A B D E C F**.',
            'Já visitamos A, B e D. Em seguida o `D` não tem filhos, a recursão volta ao `B` e desce no `E`. A pré-ordem é boa para **copiar** uma árvore, pois o pai nasce antes dos filhos.',
          ],
          visual: arvore(['A', 'B'], 'D', 'Pré-ordem até aqui: A B D.'),
        },
        {
          title: 'Em-ordem: o meio',
          kind: 'exemplo',
          body: [
            'Visita a esquerda, depois o nó, depois a direita. Na nossa árvore: **D B E A C F**. O `A` só é impresso depois de toda a subárvore de `B`.',
            'Numa **árvore binária de busca** (esquerda menores, direita maiores), a em-ordem entrega os valores **em ordem crescente**.',
          ],
          visual: arvore(['D', 'B'], 'E', 'Em-ordem até aqui: D B E.'),
          check: {
            type: 'mcq',
            prompt: 'Qual travessia lista os valores de uma árvore binária de busca em ordem crescente?',
            options: ['Pré-ordem', 'Em-ordem', 'Pós-ordem', 'Por nível'],
            answer: 1,
            explanation: 'Na BST, tudo à esquerda é menor que o nó e tudo à direita é maior. Visitar esquerda, nó, direita produz exatamente a sequência crescente.',
          },
        },
        {
          title: 'Pós-ordem: filhos primeiro',
          kind: 'exemplo',
          body: [
            'Processa esquerda, direita e só então o nó: **D E B F C A**. A raiz é a última.',
            'É a ordem certa para **apagar** uma árvore (libera os filhos antes do pai) ou calcular algo que depende dos filhos, como o tamanho de uma pasta (soma das subpastas primeiro).',
          ],
          visual: arvore(['D', 'E'], 'B', 'Pós-ordem até aqui: D E B.'),
        },
        {
          title: 'Por nível: com uma fila',
          kind: 'conceito',
          body: [
            'A travessia **por nível** (largura) visita a raiz, depois todos os filhos dela, depois os netos: **A B C D E F**. Em vez de recursão, usa uma **fila**: tira da frente, coloca os filhos no fim.',
            'É a escolha natural para "qual a menor distância da raiz até um nó?" ou para imprimir a árvore andar por andar.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function porNivel(raiz) {',
              '  const fila = [raiz];',
              '  const saida = [];',
              '  while (fila.length > 0) {',
              '    const no = fila.shift();',
              '    saida.push(no.v);',
              '    if (no.esq) fila.push(no.esq);',
              '    if (no.dir) fila.push(no.dir);',
              '  }',
              '  return saida;',
              '}',
            ),
            highlight: [8],
            vars: [
              { name: 'no', value: 'C', changed: true },
              { name: 'fila', value: '[D, E, F]' },
              { name: 'saida', value: '[A, B, C]' },
            ],
            note: 'Quadro após tirar o C: o filho F entra no fim da fila.',
          },
        },
        {
          title: 'Prática: as quatro ordens',
          kind: 'pratica',
          body: [
            'Tabela-resumo das quatro travessias na mesma árvore. Todas custam O(n) de tempo. As recursivas gastam memória proporcional à **altura** da árvore (a pilha de chamadas); a por nível gasta até a **largura** (a fila).',
          ],
          visual: {
            type: 'table',
            columns: ['Travessia', 'Sequência', 'Estrutura'],
            rows: [
              ['Pré-ordem', 'A B D E C F', 'recursão'],
              ['Em-ordem', 'D B E A C F', 'recursão'],
              ['Pós-ordem', 'D E B F C A', 'recursão'],
              ['Por nível', 'A B C D E F', 'fila'],
            ],
            highlightRows: [2],
          },
          check: {
            type: 'mcq',
            prompt: 'Na pós-ordem desta árvore (D E B F C A), qual nó aparece logo depois do `B`?',
            options: ['A', 'C', 'F', 'E'],
            answer: 2,
            explanation: 'Depois de terminar a subárvore esquerda de A (D, E, B), a recursão desce na direita: C tem só o filho F, então visita F, depois C e por fim A.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'As três travessias em profundidade diferem em **quando** o nó é processado. A por nível usa **fila** e anda andar por andar.',
            'Pré: copiar. Em: ordenar numa BST. Pós: apagar ou agregar filhos. Nível: distâncias a partir da raiz.',
          ],
          visual: arvore(['A', 'B', 'C', 'D', 'E', 'F'], undefined, 'Todos os nós visitados: O(n).'),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'algoritmos-trie',
      title: 'Tries (árvores de prefixo)',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Uma árvore em que cada caminho soletra uma palavra, ideal para autocompletar e busca por prefixo.',
      objectives: [
        'Desenhar como palavras com prefixo comum compartilham nós',
        'Inserir e buscar palavras percorrendo letra por letra',
        'Distinguir "é um prefixo" de "é uma palavra completa"',
        'Estimar o custo em função do tamanho da palavra',
      ],
      steps: [
        {
          title: 'Autocompletar',
          kind: 'problema',
          body: [
            'Quando você digita "ca" no teclado do celular e ele sugere "casa", "cama" e "caso", algo respondeu "quais palavras começam com ca?" em milissegundos.',
            'Uma tabela hash acha "casa" rápido, mas não sabe listar o que **começa com** "ca". Uma lista ordenada acha, mas inserir é caro. A **trie** foi feita para isso.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Conjunto de palavras', points: ['Busca exata rápida', 'Prefixo: varrer tudo', 'Custo O(n · L)'], tone: 'coral' },
            right: { title: 'Trie', points: ['Cada letra é um nó', 'Prefixos compartilham caminho', 'Prefixo em O(tamanho)'], tone: 'green' },
          },
        },
        {
          title: 'A estrutura',
          kind: 'conceito',
          body: [
            'Cada nó guarda um mapa `letra → filho` e um marcador `fim` que diz "uma palavra termina aqui". A raiz representa a palavra vazia.',
            'Palavras que começam igual **dividem o mesmo caminho** até onde divergem. Quanto mais prefixos em comum, menos nós.',
          ],
          visual: trie([], [], 'Trie vazia: só a raiz.'),
        },
        {
          title: 'Inserindo "casa"',
          kind: 'exemplo',
          body: [
            'Partimos da raiz. Para cada letra, se o filho não existe, criamos; depois descemos. Foram criados os nós `c`, `a`, `s`, `a`.',
            'No último nó marcamos `fim = true`. Na figura, o ponto `•` indica fim de palavra.',
          ],
          visual: trie(['casa'], ['c', 'ca', 'cas', 'casa'], 'Inseriu "casa": 4 nós novos.'),
        },
        {
          title: 'Compartilhando prefixos',
          kind: 'exemplo',
          body: [
            'Inserir "caso" reaproveita `c`, `a`, `s` e cria só o `o`. Inserir "cama" reaproveita `c`, `a` e cria `m` e `a`. "bola" não divide nada com elas e cria um ramo novo a partir da raiz.',
            'Quatro palavras de 4 letras (16 letras no total) ocupam apenas **11 nós** além da raiz, porque os prefixos foram reaproveitados.',
          ],
          visual: trie(['casa', 'caso', 'cama', 'bola'], ['c', 'ca'], 'Quatro palavras: o prefixo "ca" é compartilhado por três delas.'),
          check: {
            type: 'numeric',
            prompt: 'Com as palavras "casa", "caso", "cama" e "bola", quantos nós existem na trie, **sem contar a raiz**?',
            answer: 11,
            explanation: 'c, ca, cas, casa, caso, cam, cama, b, bo, bol, bola: são 11 prefixos diferentes. Cada prefixo diferente é um nó.',
          },
        },
        {
          title: 'Prefixo não é palavra',
          kind: 'conceito',
          body: [
            'Buscar "cas": descemos `c → a → s` sem problemas, mas o nó `s` **não** tem o marcador de fim. Então "cas" existe como **prefixo**, não como palavra.',
            'Por isso o marcador é essencial: a busca de palavra exige chegar ao fim e `fim === true`; a busca de prefixo só exige conseguir chegar.',
          ],
          callout: { label: 'REPARE', text: 'Sem o marcador `fim`, a trie não saberia diferenciar "cas" (não cadastrada) de "casa" (cadastrada).' },
          visual: trie(['casa', 'caso', 'cama', 'bola'], ['c', 'ca', 'cas'], 'Caminho de "cas": existe, mas o nó s não tem •.'),
        },
        {
          title: 'O código',
          kind: 'exemplo',
          body: [
            '`inserir` cria o que faltar e marca o fim. `achar` percorre as letras e devolve o nó (ou `null`). A partir de um nó de prefixo, listar todas as sugestões é uma travessia na subárvore.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'const criar = () => ({ filhos: {}, fim: false });',
              'function inserir(raiz, palavra) {',
              '  let no = raiz;',
              '  for (const c of palavra) {',
              '    if (!no.filhos[c]) no.filhos[c] = criar();',
              '    no = no.filhos[c];',
              '  }',
              '  no.fim = true;',
              '}',
              'function achar(raiz, texto) {',
              '  let no = raiz;',
              '  for (const c of texto) {',
              '    no = no.filhos[c];',
              '    if (!no) return null;',
              '  }',
              '  return no;',
              '}',
            ),
            highlight: [5],
            vars: [
              { name: 'palavra', value: '"cama"' },
              { name: 'c', value: '"m"', changed: true },
            ],
            note: 'Ao inserir "cama", o filho "m" ainda não existe no nó "ca": é criado aqui.',
          },
        },
        {
          title: 'O custo',
          kind: 'pratica',
          body: [
            'Inserir ou buscar uma palavra de tamanho L custa **O(L)**, não importa se a trie tem 10 ou 10 milhões de palavras. O custo de memória é o número de nós, no pior caso a soma dos tamanhos das palavras.',
            'Alternativa: um `Set` acha uma palavra exata em O(L) também (para calcular o hash), mas não responde "o que começa com…".',
          ],
          visual: {
            type: 'table',
            columns: ['Operação', 'Trie', 'Set de palavras'],
            rows: [
              ['Inserir palavra', 'O(L)', 'O(L)'],
              ['Palavra existe?', 'O(L)', 'O(L)'],
              ['Algum começa com p?', 'O(|p|)', 'O(n · L)'],
            ],
            highlightRows: [2],
          },
          check: {
            type: 'mcq',
            prompt: 'Após inserir só "casa" numa trie, o que `achar(raiz, "cas")` devolve?',
            options: ['null', 'O nó do "s", mas ele não tem fim', 'O nó do "a" final', 'Um erro'],
            answer: 1,
            explanation: 'O caminho c-a-s existe, então a busca devolve o nó do "s". Como esse nó não tem fim = true, "cas" é só prefixo; quem chama precisa checar o marcador.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Uma **trie** guarda palavras letra por letra numa árvore, compartilhando prefixos. Inserir e buscar custam **O(tamanho da palavra)**.',
            'Use quando a pergunta envolve **prefixos**: autocompletar, corretor, dicionário de palavras.',
          ],
          visual: trie(['casa', 'caso', 'cama', 'bola'], [], 'Trie com 4 palavras (• marca o fim de cada uma).'),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'algoritmos-union-find',
      title: 'Union-Find (conjuntos disjuntos)',
      minutes: 13,
      level: 'Avançado',
      summary: 'Agrupar elementos e perguntar "estão no mesmo grupo?" em tempo quase constante.',
      objectives: [
        'Representar grupos como uma floresta com um array de pais',
        'Executar find e union passo a passo',
        'Explicar a compressão de caminho',
        'Citar o custo amortizado quase O(1)',
      ],
      steps: [
        {
          title: 'Quem é amigo de quem?',
          kind: 'problema',
          body: [
            'Numa rede social, "Ana segue Bia" e "Bia segue Caio" ligam as três no mesmo círculo. Chegam milhares de ligações novas e, entre elas, perguntas do tipo "Ana e Caio estão no mesmo círculo?".',
            'Refazer uma busca em grafo a cada pergunta é caro. A estrutura **Union-Find** mantém os grupos e responde às duas operações quase de graça: `union` (juntar) e `find` (descobrir o representante).',
          ],
          visual: uf([0, 1, 2, 3, 4, 5], [], 'Cada pessoa começa sozinha: pai[i] = i.'),
        },
        {
          title: 'Cada um é seu próprio chefe',
          kind: 'conceito',
          body: [
            'Guardamos um array `pai`. No início, `pai[i] = i`: cada elemento é a **raiz** do seu grupo. O **representante** de um grupo é a raiz da sua árvore.',
            '`find(x)` sobe pelos pais até chegar numa raiz. Dois elementos estão no mesmo grupo se têm a **mesma raiz**.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Cada grupo é uma árvore; a raiz é o representante. Mesmo grupo = mesma raiz.' },
          visual: uf([0, 1, 2, 3, 4, 5], [], 'Seis grupos de um elemento cada. Verde = raiz.'),
        },
        {
          title: 'Primeiras uniões',
          kind: 'exemplo',
          body: [
            '`union(a, b)` acha as raízes de `a` e de `b` e pendura uma na outra. Aqui: `pai[find(b)] = find(a)`.',
            '`union(0, 1)`: raízes 0 e 1, então `pai[1] = 0`. `union(2, 3)`: `pai[3] = 2`. Agora temos os grupos {0,1}, {2,3}, {4} e {5}.',
          ],
          visual: uf([0, 0, 2, 2, 4, 5], [1, 3], 'Depois de union(0,1) e union(2,3): pai = [0, 0, 2, 2, 4, 5].'),
        },
        {
          title: 'Unindo grupos grandes',
          kind: 'exemplo',
          body: [
            '`union(1, 3)`: `find(1) = 0` e `find(3) = 2`. As raízes são diferentes, então pendura-se a raiz 2 na raiz 0: `pai[2] = 0`. Os grupos {0,1} e {2,3} viram um só.',
            'Repare que mexemos só nas raízes. O elemento 3 continua apontando para o 2, e o 2 agora aponta para o 0: o caminho de 3 até a raiz tem **dois passos**.',
          ],
          visual: {
            type: 'tree',
            nodes: [
              { id: 'n0', label: '0', state: 'done' },
              { id: 'n1', label: '1', parent: 'n0' },
              { id: 'n2', label: '2', parent: 'n0', state: 'active' },
              { id: 'n3', label: '3', parent: 'n2' },
            ],
            caption: 'Grupo {0,1,2,3}: pai = [0, 0, 0, 2, ...]. O 3 sobe duas vezes até a raiz 0.',
          },
        },
        {
          title: 'Compressão de caminho',
          kind: 'conceito',
          body: [
            'Quando `find(3)` sobe 3 → 2 → 0, ele aproveita para **ligar o 3 direto na raiz**: `pai[3] = 0`. O próximo `find(3)` já custa um passo.',
            'Árvores ficam cada vez mais achatadas. Combinada com a **união por tamanho** (pendurar a árvore menor na maior), o custo amortizado por operação é quase constante, **O(α(n))** (α é a inversa de Ackermann, que na prática nunca passa de 4).',
          ],
          visual: {
            type: 'tree',
            nodes: [
              { id: 'n0', label: '0', state: 'done' },
              { id: 'n1', label: '1', parent: 'n0' },
              { id: 'n2', label: '2', parent: 'n0' },
              { id: 'n3', label: '3', parent: 'n0', state: 'active' },
            ],
            caption: 'Depois de find(3) com compressão: o 3 aponta direto para o 0.',
          },
          check: {
            type: 'mcq',
            prompt: 'O que a compressão de caminho faz durante um `find(x)`?',
            options: [
              'Apaga os elementos que já foram unidos',
              'Faz todos os nós visitados no caminho passarem a apontar direto para a raiz',
              'Ordena o array pai',
              'Troca a raiz pelo menor elemento do grupo',
            ],
            answer: 1,
            explanation: 'Todos os nós do caminho de x até a raiz ganham pai = raiz. Isso encurta as consultas futuras e mantém as árvores rasas.',
          },
        },
        {
          title: 'O código',
          kind: 'exemplo',
          body: [
            'São só duas funções curtas. O `find` recursivo já faz a compressão ao voltar: `pai[x] = find(pai[x])`.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'const pai = [0, 1, 2, 3, 4, 5];',
              'function find(x) {',
              '  if (pai[x] !== x) pai[x] = find(pai[x]);',
              '  return pai[x];',
              '}',
              'function union(a, b) {',
              '  pai[find(b)] = find(a);',
              '}',
              'union(0, 1); union(2, 3); union(1, 3);',
              'console.log(find(3));',
            ),
            highlight: [10],
            vars: [
              { name: 'pai', value: '[0, 0, 0, 0, 4, 5]', changed: true },
              { name: 'find(3)', value: '0' },
            ],
            output: ['0'],
            note: 'find(3) sobe 3 → 2 → 0 e deixa pai[3] = 0.',
          },
        },
        {
          title: 'Prática: grupos formados',
          kind: 'pratica',
          body: [
            'Depois de `union(4, 5)`, o array fica `[0, 0, 0, 0, 4, 4]` (já com o 3 comprimido). Temos **dois** grupos: {0,1,2,3} e {4,5}. Para contar grupos, basta contar quantos `i` têm `pai[i] === i`.',
            'Uma ligação entre elementos que **já têm a mesma raiz** não une nada: é a chave para detectar ciclos, que usaremos no Kruskal.',
          ],
          visual: uf([0, 0, 0, 0, 4, 4], [4, 5], 'Duas raízes (0 e 4) = dois grupos.'),
          check: {
            type: 'numeric',
            prompt: 'Com `pai = [0, 0, 0, 0, 4, 4]`, quantos grupos existem?',
            answer: 2,
            explanation: 'Cada grupo tem exatamente uma raiz (pai[i] === i). Aqui as raízes são 0 e 4, então são 2 grupos.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Union-Find** mantém grupos disjuntos com `find` (raiz do grupo) e `union` (juntar duas raízes). Com compressão de caminho e união por tamanho juntas, cada operação custa **quase O(1) amortizado**.',
            'Usos: componentes conexos, detecção de ciclo, Kruskal, "quantos grupos?".',
          ],
          visual: {
            type: 'table',
            columns: ['Operação', 'Sem otimização', 'Com compressão + união por tamanho'],
            rows: [
              ['find', 'O(n) no pior caso', 'quase O(1) amortizado'],
              ['union', 'O(n) no pior caso', 'quase O(1) amortizado'],
              ['conectados?', 'find(a) === find(b)', 'idem'],
            ],
            highlightCols: [2],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'algoritmos-pilha-monotonica',
      title: 'Pilha monotônica',
      minutes: 13,
      level: 'Avançado',
      summary: 'Uma pilha que mantém valores em ordem para achar o próximo maior (ou menor) em O(n).',
      objectives: [
        'Reconhecer o problema "próximo elemento maior"',
        'Manter uma pilha de itens ainda sem resposta',
        'Acompanhar o empilhar e o desempilhar passo a passo',
        'Justificar o custo O(n) por análise amortizada',
      ],
      steps: [
        {
          title: 'Esperando um preço melhor',
          kind: 'problema',
          body: [
            'Para cada dia, queremos saber qual é o **próximo preço maior** que vem depois dele (ou -1 se nunca vier). Preços: `[5, 3, 8, 4, 2, 6, 9]`.',
            'A solução direta olha, para cada dia, todos os seguintes: **O(n²)**. Dá para fazer em O(n) com uma pilha.',
          ],
          visual: proximo(-1, [], ['?', '?', '?', '?', '?', '?', '?'], 'Para cada preço, qual é o próximo maior? Ainda não sabemos de ninguém.'),
        },
        {
          title: 'A ideia: guardar quem espera',
          kind: 'conceito',
          body: [
            'Percorremos da esquerda para a direita e guardamos numa pilha os dias que **ainda esperam** um preço maior. Quando chega um preço novo, ele é a resposta de todos os do topo que forem menores que ele: desempilhamos e anotamos.',
            'Os valores empilhados ficam sempre em ordem **não crescente** do fundo para o topo (por isso "monotônica"): se o topo fosse menor que o novo, já teria sido resolvido.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Quem está na pilha ainda não achou resposta. Um valor novo resolve de uma vez todos os menores que ele no topo.' },
          visual: proximo(0, [0], ['?', '?', '?', '?', '?', '?', '?'], 'i = 0: o 5 entra na pilha e fica esperando.'),
        },
        {
          title: 'Os dois primeiros dias',
          kind: 'exemplo',
          body: [
            '`i = 1`, valor 3: o topo (5) não é menor que 3, ninguém é resolvido. O 3 entra. Pilha: 5, 3.',
            '`i = 2`, valor 8: o topo (3) é menor, então a resposta do 3 é 8. O próximo topo (5) também é menor: resposta 8. A pilha esvazia e o 8 entra.',
          ],
          visual: proximo(2, [2], [8, 8, '?', '?', '?', '?', '?'], 'i = 2 (valor 8): resolveu o 3 e o 5. Pilha: 8.'),
        },
        {
          title: 'Mais uma rodada',
          kind: 'exemplo',
          body: [
            '`i = 3` (4) e `i = 4` (2) entram na pilha, que fica 8, 4, 2. Chega o `i = 5` (6): resolve o 2 e o 4 (ambos menores que 6), mas o 8 não é menor, então para. Pilha: 8, 6.',
            'Então `i = 6` (9) resolve o 6 e o 8. Pilha: 9. O 9 fica sem resposta: **-1**.',
          ],
          visual: proximo(6, [6], [8, 8, 9, 6, 6, 9, '?'], 'Fim: o 9 nunca vê um maior. Resposta final: [8, 8, 9, 6, 6, 9, -1].'),
          check: {
            type: 'mcq',
            prompt: 'No instante em que o 6 (índice 5) chega, quais valores saem da pilha `[8, 4, 2]`?',
            options: ['Só o 2', 'O 2 e o 4', 'O 8, o 4 e o 2', 'Nenhum'],
            answer: 1,
            explanation: 'Saem enquanto o topo for MENOR que 6: o 2 e o 4. O 8 não é menor que 6, então permanece (e a resposta dele ainda está por vir).',
          },
        },
        {
          title: 'O código',
          kind: 'exemplo',
          body: [
            'A pilha guarda **índices**, para sabermos onde escrever a resposta. O `while` desempilha enquanto o topo é menor que o valor atual; depois empilhamos o índice atual.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: L(
              'function proximoMaior(a) {',
              '  const res = new Array(a.length).fill(-1);',
              '  const pilha = [];',
              '  for (let i = 0; i < a.length; i++) {',
              '    while (pilha.length && a[pilha[pilha.length - 1]] < a[i]) {',
              '      res[pilha.pop()] = a[i];',
              '    }',
              '    pilha.push(i);',
              '  }',
              '  return res;',
              '}',
            ),
            highlight: [6],
            vars: [
              { name: 'i', value: '5' },
              { name: 'a[i]', value: '6' },
              { name: 'pilha', value: '[2]', changed: true },
              { name: 'res', value: '[8,8,?,6,6,?,?]' },
            ],
            note: 'Quadro em i = 5 depois de desempilhar os índices 4 e 3.',
          },
        },
        {
          title: 'Por que é O(n)?',
          kind: 'conceito',
          body: [
            'Há um laço dentro de laço, mas cada índice **entra na pilha uma vez e sai no máximo uma vez**. O total de desempilhadas é no máximo n, somando todas as voltas do laço externo.',
            'Isso é **análise amortizada**: algumas iterações desempilham muito, outras nada, mas a média por elemento é constante. Custo total: **O(n)** de tempo e O(n) de memória.',
          ],
          visual: {
            type: 'table',
            columns: ['i', 'valor', 'saem da pilha', 'pilha depois'],
            rows: [
              ['0', '5', '-', '5'],
              ['1', '3', '-', '5, 3'],
              ['2', '8', '3, 5', '8'],
              ['3', '4', '-', '8, 4'],
              ['4', '2', '-', '8, 4, 2'],
              ['5', '6', '2, 4', '8, 6'],
              ['6', '9', '6, 8', '9'],
            ],
            highlightRows: [2, 5, 6],
          },
          check: {
            type: 'mcq',
            prompt: 'Por que o algoritmo é O(n) apesar do `while` dentro do `for`?',
            options: [
              'Porque o while nunca executa',
              'Porque cada índice é empilhado uma vez e desempilhado no máximo uma vez',
              'Porque a pilha tem tamanho fixo',
              'Porque o array já está ordenado',
            ],
            answer: 1,
            explanation: 'O número total de desempilhadas não passa do número total de empilhadas (n). Somando todas as iterações, o trabalho do while é O(n), não O(n²).',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'A **pilha monotônica** guarda os itens que ainda esperam resposta, em ordem; cada novo valor resolve os do topo que ele supera.',
            'Variações: próximo **menor** (inverta a comparação), elemento anterior, maior retângulo num histograma, dias até uma temperatura mais alta. Sempre O(n) amortizado.',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'Comparação no while'],
            rows: [
              ['Próximo maior', 'topo < atual'],
              ['Próximo menor', 'topo > atual'],
              ['Custo', 'O(n) amortizado'],
            ],
            highlightRows: [0],
          },
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: estruturas avançadas',
    intro: 'Travessias, tries, union-find e pilha monotônica. Execute os códigos na cabeça com calma: cada resposta tem uma única saída.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual travessia de árvore usa uma **fila** em vez de recursão?',
        options: ['Pré-ordem', 'Em-ordem', 'Pós-ordem', 'Por nível'],
        answer: 3,
        explanation: 'A travessia por nível visita nó a nó andar por andar; a fila garante que os filhos só são visitados depois de todos os nós do andar atual.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve? (valores separados por espaço)',
        code: L(
          'const t = { v: 1, esq: { v: 2, esq: { v: 4 }, dir: { v: 5 } }, dir: { v: 3 } };',
          'const saida = [];',
          'function pos(no) {',
          '  if (!no) return;',
          '  pos(no.esq);',
          '  pos(no.dir);',
          '  saida.push(no.v);',
          '}',
          'pos(t);',
          'console.log(saida.join(" "));',
        ),
        answer: '4 5 2 3 1',
        accept: ['4,5,2,3,1', '4, 5, 2, 3, 1', '[4, 5, 2, 3, 1]'],
        explanation: 'Pós-ordem: esquerda, direita, nó. Na subárvore do 2: 4, 5, depois o 2. Depois a direita (3) e por fim a raiz 1.',
      },
      {
        type: 'multi',
        prompt: 'Quais afirmações sobre uma **trie** são verdadeiras?',
        options: [
          'Buscar uma palavra de tamanho L custa O(L), independente de quantas palavras existem',
          'Palavras com o mesmo prefixo compartilham os nós desse prefixo',
          'Ela usa sempre menos memória que uma tabela hash',
          'Um marcador de fim de palavra é necessário para diferenciar prefixo de palavra',
        ],
        answers: [0, 1, 3],
        explanation: 'A busca anda uma letra por nó, então depende só de L. Prefixos comuns são compartilhados. Mas a trie pode gastar MAIS memória que um hash quando as palavras têm pouco prefixo em comum (um nó com mapa por letra).',
      },
      {
        type: 'numeric',
        prompt: 'Insira "to", "tea", "ten", "i" e "in" numa trie vazia. Quantos nós existem, **sem contar a raiz**?',
        answer: 7,
        explanation: 'Prefixos distintos: t, to, te, tea, ten, i, in. São 7 nós. "to", "tea" e "ten" dividem o nó "t"; "tea" e "ten" dividem também o "te".',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: L(
          'const pai = [0, 1, 2, 3, 4];',
          'function find(x) {',
          '  if (pai[x] !== x) pai[x] = find(pai[x]);',
          '  return pai[x];',
          '}',
          'function union(a, b) {',
          '  pai[find(b)] = find(a);',
          '}',
          'union(0, 1); union(2, 3); union(1, 3);',
          'console.log(find(0) === find(2));',
        ),
        answer: 'true',
        explanation: 'union(0,1) liga 1 ao 0; union(2,3) liga 3 ao 2; union(1,3) acha as raízes 0 e 2 e liga a raiz 2 ao 0. Agora 0 e 2 estão no mesmo grupo, com raiz 0.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é o custo amortizado de `find`/`union` com compressão de caminho e união por tamanho?',
        options: ['O(n)', 'O(log n)', 'Quase O(1), proporcional à inversa de Ackermann', 'O(n log n)'],
        answer: 2,
        explanation: 'As duas otimizações mantêm as árvores quase planas. O custo amortizado é O(α(n)), com α crescendo tão devagar que se comporta como constante para qualquer entrada real.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem o algoritmo do **próximo maior elemento** com pilha monotônica.',
        items: [
          'Criar o vetor de respostas com -1 e uma pilha vazia',
          'Percorrer o array da esquerda para a direita',
          'Desempilhar os índices cujo valor é menor que o atual, anotando o atual como resposta deles',
          'Empilhar o índice atual',
          'Ao fim, quem sobrou na pilha mantém -1',
        ],
        explanation: 'Dentro de cada iteração, primeiro resolvemos quem espera (desempilhar), só depois o índice atual entra na pilha. Os que sobram nunca viram um valor maior.',
      },
      {
        type: 'bugline',
        prompt: 'Esta união deixa os grupos errados. Em qual linha está o bug?',
        code: L(
          'function union(a, b) {',
          '  const ra = find(a);',
          '  const rb = find(b);',
          '  pai[b] = ra;',
          '}',
        ),
        answer: 4,
        explanation: 'É preciso pendurar a RAIZ de b (rb) na raiz de a. Escrever pai[b] = ra tira b do seu grupo sem juntar os grupos inteiros, e a árvore de b perde a ligação com ele.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve? (valores separados por espaço)',
        code: L(
          'function proximoMaior(a) {',
          '  const res = new Array(a.length).fill(-1);',
          '  const pilha = [];',
          '  for (let i = 0; i < a.length; i++) {',
          '    while (pilha.length && a[pilha[pilha.length - 1]] < a[i]) {',
          '      res[pilha.pop()] = a[i];',
          '    }',
          '    pilha.push(i);',
          '  }',
          '  return res;',
          '}',
          'console.log(proximoMaior([2, 7, 3, 5, 4, 6, 8]).join(" "));',
        ),
        answer: '7 8 5 6 6 8 -1',
        accept: ['7,8,5,6,6,8,-1', '7, 8, 5, 6, 6, 8, -1', '[7, 8, 5, 6, 6, 8, -1]'],
        explanation: 'O 2 espera o 7; o 7 espera o 8 (o 3, 5, 4 e 6 são menores); o 3 espera o 5; o 5 e o 4 esperam o 6; o 6 espera o 8; o 8 não tem próximo maior: -1.',
      },
      {
        type: 'output',
        prompt: 'Desafio final: o que o código escreve? (dois valores separados por espaço)',
        code: L(
          'const pai = [0, 1, 2, 3, 4, 5, 6];',
          'function find(x) {',
          '  if (pai[x] !== x) pai[x] = find(pai[x]);',
          '  return pai[x];',
          '}',
          'function union(a, b) {',
          '  pai[find(b)] = find(a);',
          '}',
          'union(0, 1); union(2, 3); union(1, 3);',
          'union(4, 5); union(5, 6); union(6, 0);',
          'const raizes = new Set(pai.map((_, i) => find(i)));',
          'console.log(raizes.size, pai.join(""));',
        ),
        answer: '1 4444444',
        accept: ['1, 4444444'],
        explanation: 'As três primeiras uniões geram o grupo {0,1,2,3} com raiz 0. union(4,5) e union(5,6) geram {4,5,6} com raiz 4. Em union(6,0): find(0) = 0 é pendurado em find(6) = 4, então pai[0] = 4. Ao rodar find em todos, a compressão deixa todo pai[i] = 4: um único grupo (1) e o array 4444444.',
      },
    ],
  },
};
