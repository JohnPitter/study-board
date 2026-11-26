import type { FlowVisual, Phase, TableVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Tabela dos níveis de isolamento do padrão SQL e das anomalias que cada um permite. */
const tabelaIsolamento = (destaque: number[], colunas: number[]): TableVisual => ({
  type: 'table',
  columns: ['Nível (padrão SQL)', 'Leitura suja', 'Não repetível', 'Fantasma'],
  rows: [
    ['READ UNCOMMITTED', 'possível', 'possível', 'possível'],
    ['READ COMMITTED', 'bloqueada', 'possível', 'possível'],
    ['REPEATABLE READ', 'bloqueada', 'bloqueada', 'possível'],
    ['SERIALIZABLE', 'bloqueada', 'bloqueada', 'bloqueada'],
  ],
  highlightRows: destaque,
  highlightCols: colunas,
});

/** Cluster de cinco nós; as variações mudam líder, partição e selos. */
const clusterNodes: FlowVisual['nodes'] = [
  { id: 'n1', label: 'Nó 1', kind: 'server', x: 14, y: 28 },
  { id: 'n2', label: 'Nó 2', kind: 'server', x: 50, y: 20 },
  { id: 'n3', label: 'Nó 3', kind: 'server', x: 86, y: 28 },
  { id: 'n4', label: 'Nó 4', kind: 'server', x: 30, y: 74 },
  { id: 'n5', label: 'Nó 5', kind: 'server', x: 70, y: 74 },
];
const clusterEdges: FlowVisual['edges'] = [
  { from: 'n1', to: 'n2' },
  { from: 'n2', to: 'n3' },
  { from: 'n1', to: 'n4' },
  { from: 'n2', to: 'n5' },
  { from: 'n3', to: 'n5' },
  { from: 'n4', to: 'n5' },
];

/** Checkout com três serviços, cada um com seu banco. */
const checkoutNodes: FlowVisual['nodes'] = [
  { id: 'cli', label: 'Checkout', kind: 'client', x: 10, y: 50 },
  { id: 'est', label: 'Estoque', kind: 'service', x: 40, y: 18 },
  { id: 'pag', label: 'Pagamento', kind: 'service', x: 40, y: 50 },
  { id: 'ent', label: 'Entrega', kind: 'service', x: 40, y: 82 },
  { id: 'dbe', label: 'BD estoque', kind: 'db', x: 80, y: 18 },
  { id: 'dbp', label: 'BD pagamento', kind: 'db', x: 80, y: 50 },
  { id: 'dbt', label: 'BD entrega', kind: 'db', x: 80, y: 82 },
];
const checkoutEdges: FlowVisual['edges'] = [
  { from: 'cli', to: 'est' },
  { from: 'cli', to: 'pag' },
  { from: 'cli', to: 'ent' },
  { from: 'est', to: 'dbe' },
  { from: 'pag', to: 'dbp' },
  { from: 'ent', to: 'dbt' },
];

export const phase: Phase = {
  id: 'system-design-f5',
  title: 'Consistência e transações',
  summary: 'Isolamento de transações, consenso, IDs únicos em escala e sagas para operações que cruzam serviços.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sd-transacoes-isolamento',
      title: 'Transações e níveis de isolamento',
      minutes: 11,
      level: 'Intermediário',
      summary: 'O que acontece quando duas transações rodam ao mesmo tempo e como o banco te protege (ou não).',
      objectives: [
        'Explicar o "I" de ACID e por que o isolamento tem custo',
        'Reconhecer leitura suja, leitura não repetível e leitura fantasma',
        'Dizer quais anomalias cada nível do padrão SQL ainda permite',
        'Escolher o nível mínimo que resolve um problema concreto',
      ],
      steps: [
        {
          title: 'O relatório que não fecha',
          kind: 'problema',
          body: [
            'Uma transferência de R$ 100 da conta A para a conta B faz duas escritas: debita A, credita B. Enquanto isso, o relatório financeiro soma os saldos das duas contas para conferir o total do banco.',
            'Se o relatório lê **no meio** da transferência, ele enxerga A já debitada e B ainda não creditada: o dinheiro "sumiu" por alguns milissegundos. Cada transação, sozinha, está correta. O erro nasce da **mistura**.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            total: 100,
            lanes: [
              {
                label: 'T1 transferência',
                segments: [
                  { start: 0, end: 30, label: 'debita A', tone: 'green' },
                  { start: 50, end: 80, label: 'credita B', tone: 'green' },
                ],
              },
              {
                label: 'T2 relatório',
                segments: [{ start: 35, end: 45, label: 'A + B', tone: 'coral' }],
              },
            ],
          },
        },
        {
          title: 'ACID e o papel do isolamento',
          kind: 'conceito',
          body: [
            'Uma **transação** agrupa operações que devem valer como uma só. O acrônimo **ACID** resume a promessa: **A**tomicidade (tudo ou nada), **C**onsistência (as regras do banco continuam valendo), **I**solamento (transações concorrentes não se atrapalham) e **D**urabilidade (o que foi confirmado não se perde).',
            'O isolamento perfeito faria cada transação parecer rodar **sozinha**. Só que isso exige travas e esperas, e derruba a vazão. Por isso os bancos oferecem **níveis**: você escolhe quanta mistura aceita em troca de velocidade.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Isolamento não é liga/desliga. É um botão entre "correto e lento" e "rápido e com anomalias".',
          },
          visual: {
            type: 'table',
            columns: ['Letra', 'Promessa', 'Quebra quando…'],
            rows: [
              ['A', 'tudo ou nada', 'cai no meio e fica pela metade'],
              ['C', 'regras sempre válidas', 'saldo fica negativo contra a regra'],
              ['I', 'transações não se enxergam pela metade', 'leituras no meio do caminho'],
              ['D', 'confirmado não se perde', 'queda sem gravar em disco'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'Leitura suja',
          kind: 'conceito',
          body: [
            'Na **leitura suja** (dirty read), T2 lê um valor que T1 escreveu mas **ainda não confirmou**. Se T1 desistir (rollback), T2 agiu com base em um dado que nunca existiu.',
            'Exemplo: T1 zera o saldo para testar uma regra e depois dá rollback. Nesse intervalo, T2 lê saldo 0 e recusa um pagamento perfeitamente legítimo.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            total: 100,
            lanes: [
              {
                label: 'T1',
                segments: [
                  { start: 0, end: 25, label: 'saldo←0', tone: 'green' },
                  { start: 60, end: 80, label: 'rollback', tone: 'coral' },
                ],
              },
              {
                label: 'T2',
                segments: [{ start: 35, end: 50, label: 'lê 0 (sujo)', tone: 'violet' }],
              },
            ],
          },
        },
        {
          title: 'Leitura não repetível',
          kind: 'conceito',
          body: [
            'Aqui ninguém leu dado sujo: T2 só lê o que foi **confirmado**. O problema é que, dentro de **uma mesma transação**, a mesma linha lida duas vezes devolve valores diferentes, porque outra transação a alterou e confirmou entre as leituras.',
            'T1 lê o saldo (100), calcula algo e relê para decidir. Entre as duas leituras, T2 sacou 40 e confirmou: agora T1 vê 60 e toma decisões com um retrato inconsistente.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            total: 100,
            lanes: [
              {
                label: 'T1',
                segments: [
                  { start: 0, end: 15, label: 'lê 100', tone: 'green' },
                  { start: 60, end: 80, label: 'relê 60', tone: 'coral' },
                ],
              },
              {
                label: 'T2',
                segments: [
                  { start: 20, end: 40, label: 'saca 40', tone: 'violet' },
                  { start: 40, end: 50, label: 'commit', tone: 'violet' },
                ],
              },
            ],
          },
          check: {
            type: 'mcq',
            prompt:
              'T1 lê o preço de um produto (R$ 50) duas vezes na mesma transação e obtém R$ 50 e depois R$ 45. Entre as leituras, T2 alterou o preço e **confirmou**. Que anomalia é essa?',
            options: [
              'Leitura suja',
              'Leitura não repetível',
              'Leitura fantasma',
              'Perda de durabilidade',
            ],
            answer: 1,
            explanation:
              'O dado lido era confirmado (logo não é sujo) e a mesma linha mudou de valor dentro de T1: leitura não repetível. Fantasma seria o conjunto de linhas mudar (aparecer ou sumir uma linha).',
          },
        },
        {
          title: 'Leitura fantasma',
          kind: 'conceito',
          body: [
            'Na **leitura fantasma**, quem muda é o **conjunto** de linhas. T1 conta os pedidos acima de R$ 100 e acha 3. Entre a contagem e uma segunda consulta, T2 insere um novo pedido de R$ 150 e confirma. T1 repete a consulta e agora encontra 4: uma linha "fantasma" apareceu.',
            'A diferença para a anterior é sutil: na não repetível uma linha que você **já leu** muda; no fantasma, **surgem ou somem** linhas que satisfazem o seu filtro.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Travar as linhas já lidas não impede que alguém insira uma nova. Por isso fantasma é a anomalia mais difícil de eliminar.',
          },
          visual: {
            type: 'timeline',
            unit: 'ms',
            total: 100,
            lanes: [
              {
                label: 'T1',
                segments: [
                  { start: 0, end: 15, label: 'conta = 3', tone: 'green' },
                  { start: 60, end: 80, label: 'conta = 4', tone: 'coral' },
                ],
              },
              {
                label: 'T2',
                segments: [
                  { start: 20, end: 40, label: 'INSERT', tone: 'violet' },
                  { start: 40, end: 50, label: 'commit', tone: 'violet' },
                ],
              },
            ],
          },
        },
        {
          title: 'Os quatro níveis do padrão SQL',
          kind: 'conceito',
          body: [
            'O padrão SQL define quatro níveis, do mais frouxo ao mais estrito. Cada nível **fecha uma porta** a mais: `READ UNCOMMITTED` não impede nada; `READ COMMITTED` barra a leitura suja; `REPEATABLE READ` barra também a não repetível; `SERIALIZABLE` barra os fantasmas e faz tudo parecer sequencial.',
            'Atenção: a tabela é a regra do **padrão**. Cada banco implementa do seu jeito (o `REPEATABLE READ` do PostgreSQL, por exemplo, usa instantâneos e também evita fantasmas), e o nível padrão varia. Consulte a documentação do seu banco.',
          ],
          visual: tabelaIsolamento([1], [1]),
        },
        {
          title: 'Sua vez: o nível mínimo',
          kind: 'pratica',
          body: [
            'Níveis mais altos custam mais: mais travas, mais esperas e mais transações abortadas para tentar de novo. A boa prática é escolher o **mínimo** que elimina a anomalia que importa para aquela operação.',
            'Relatórios que precisam de um retrato estável usam um nível alto; contadores de visitas toleram um nível baixo.',
          ],
          visual: tabelaIsolamento([2], [1, 2]),
          check: {
            type: 'mcq',
            prompt:
              'Uma rotina lê o mesmo saldo duas vezes e não pode ver valores diferentes, mas tolera que apareçam novas linhas no filtro. Pelo padrão SQL, qual é o nível **mais fraco** que serve?',
            options: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE'],
            answer: 2,
            explanation:
              'Impedir leitura não repetível exige, no mínimo, REPEATABLE READ. READ COMMITTED ainda permite que a linha mude entre as leituras. SERIALIZABLE também serviria, mas é mais caro do que o necessário.',
          },
        },
        {
          title: 'Resumo: escolha o preço certo',
          kind: 'resumo',
          body: [
            'Isolamento é uma escada: quanto mais alto, menos anomalias e menos concorrência. Leitura **suja** lê o que não foi confirmado; **não repetível** vê a mesma linha mudar; **fantasma** vê o conjunto de linhas mudar.',
            'Ao desenhar um sistema, pergunte qual anomalia seria **grave** em cada operação e use o nível mais baixo que a evita.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Não existe nível "certo" em geral. Existe o menor nível que impede o erro que você não pode ter.',
          },
          visual: tabelaIsolamento([], []),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sd-consenso-lider',
      title: 'Consenso e eleição de líder',
      minutes: 11,
      level: 'Avançado',
      summary: 'Como um grupo de máquinas concorda em quem manda e no que foi gravado, mesmo com falhas.',
      objectives: [
        'Explicar por que sistemas distribuídos precisam de um líder único',
        'Calcular o quórum (maioria) e quantas falhas um cluster tolera',
        'Descrever em alto nível a eleição e a replicação do Raft',
        'Entender como o quórum evita o split-brain',
      ],
      steps: [
        {
          title: 'O líder caiu: quem manda agora?',
          kind: 'problema',
          body: [
            'Um banco replicado tem um **líder** que aceita escritas e **seguidores** que copiam. Se o líder morre, alguém precisa assumir. Mas como os seguidores sabem que ele morreu e não apenas que a rede está lenta?',
            'Se dois nós se declaram líderes ao mesmo tempo e aceitam escritas diferentes, os dados **divergem** e ninguém sabe qual versão vale. Precisamos de um jeito de concordar, mesmo com falhas.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'l', label: 'Líder', kind: 'server', x: 20, y: 50 },
              { id: 'a', label: 'Seguidor A', kind: 'server', x: 70, y: 24 },
              { id: 'b', label: 'Seguidor B', kind: 'server', x: 70, y: 76 },
            ],
            edges: [
              { from: 'l', to: 'a', label: 'cópia' },
              { from: 'l', to: 'b', label: 'cópia' },
            ],
            badges: [{ node: 'l', text: 'caiu?', tone: 'bad' }],
          },
        },
        {
          title: 'Consenso e quórum',
          kind: 'conceito',
          body: [
            '**Consenso** é o problema de fazer várias máquinas concordarem em **um valor** (quem é o líder, qual a próxima entrada do log). A ferramenta central é o **quórum**: uma decisão só vale se uma **maioria** a aprovar.',
            'Maioria de N nós é `floor(N/2) + 1`. Duas maiorias sempre se **sobrepõem** em pelo menos um nó, e é essa interseção que impede duas decisões contraditórias.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Quórum = maioria = floor(N/2) + 1. Dois grupos disjuntos não conseguem ambos ser maioria.',
          },
          visual: {
            type: 'table',
            columns: ['Nós (N)', 'Quórum', 'Falhas toleradas'],
            rows: [
              ['3', '2', '1'],
              ['4', '3', '1'],
              ['5', '3', '2'],
              ['7', '4', '3'],
            ],
            highlightCols: [1],
            caption: 'Falhas toleradas = N − quórum.',
          },
        },
        {
          title: 'Split-brain: dois cérebros',
          kind: 'conceito',
          body: [
            'Uma **partição de rede** corta o cluster em dois grupos que não se enxergam. Sem regra de quórum, cada grupo acha que o outro morreu e **elege seu próprio líder**: é o **split-brain**. Os dois aceitam escritas e os dados divergem.',
            'Consertar depois é doloroso: qual das duas histórias vence? Muitas vezes alguém perde dados confirmados.',
          ],
          visual: {
            type: 'flow',
            nodes: clusterNodes,
            edges: clusterEdges,
            activeNodes: ['n1', 'n4', 'n3', 'n5'],
            badges: [
              { node: 'n1', text: 'líder?', tone: 'bad' },
              { node: 'n3', text: 'líder?', tone: 'bad' },
              { node: 'n2', text: 'rede cortada', tone: 'warn' },
            ],
          },
        },
        {
          title: 'Quórum corta o split-brain',
          kind: 'conceito',
          body: [
            'A regra do quórum é simples: **só quem alcança a maioria pode ter líder**. Num cluster de 5 particionado em 3 × 2, o lado com 3 nós alcança o quórum (3) e segue funcionando; o lado com 2 **não consegue** eleger nem confirmar escritas.',
            'O lado minoritário fica indisponível para escrita, e isso é proposital: preferimos **parar** a aceitar dados que contradigam o outro lado.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Lado com 3 nós',
              points: ['3 ≥ quórum (3)', 'Elege líder', 'Confirma escritas'],
              tone: 'green',
            },
            right: {
              title: 'Lado com 2 nós',
              points: ['2 < quórum (3)', 'Não elege líder', 'Recusa escritas até a rede voltar'],
              tone: 'coral',
            },
          },
          check: {
            type: 'mcq',
            prompt: 'Um cluster de 6 nós. Quantos nós podem falhar sem perder o quórum?',
            options: ['1', '2', '3', '4'],
            answer: 1,
            explanation:
              'Quórum de 6 é floor(6/2)+1 = 4. Podem falhar 6 − 4 = 2 nós. Repare que 5 nós também toleram 2: o sexto nó não ajudou em nada na tolerância.',
          },
        },
        {
          title: 'Raft: a eleição',
          kind: 'conceito',
          body: [
            'O **Raft** é um algoritmo de consenso desenhado para ser compreensível. O tempo é dividido em **mandatos** (terms) numerados. O líder manda **batimentos** (heartbeats) aos seguidores. Se um seguidor fica sem ouvir o líder por um tempo aleatório, ele vira **candidato**, soma 1 ao mandato e pede votos.',
            'Cada nó vota **uma vez por mandato**. Quem receber votos da **maioria** vira líder. O tempo de espera é **aleatório** para que, na maioria das vezes, só um candidato apareça por vez e a eleição não empate.',
          ],
          visual: {
            type: 'flow',
            nodes: clusterNodes,
            edges: clusterEdges,
            activeNodes: ['n2', 'n1', 'n3', 'n5'],
            activeEdges: ['n1>n2', 'n2>n3', 'n2>n5'],
            packets: [
              { edge: 'n1>n2', label: 'voto', color: 'green' },
              { edge: 'n2>n3', label: 'voto', color: 'green' },
              { edge: 'n2>n5', label: 'voto', color: 'green' },
            ],
            badges: [
              { node: 'n2', text: 'candidato · mandato 4', tone: 'info' },
            ],
          },
        },
        {
          title: 'Raft: replicar o log',
          kind: 'conceito',
          body: [
            'Com um líder eleito, cada escrita vira uma entrada no **log**. O líder a envia aos seguidores e só considera a entrada **confirmada** (committed) quando a **maioria** a gravou. Só então responde "ok" ao cliente.',
            'Assim, mesmo que o líder caia logo depois, a entrada está em pelo menos uma maioria, e qualquer novo líder eleito terá aquele nó em comum. O dado confirmado não se perde.',
          ],
          visual: {
            type: 'flow',
            nodes: clusterNodes,
            edges: clusterEdges,
            activeNodes: ['n2', 'n1', 'n3', 'n5'],
            activeEdges: ['n1>n2', 'n2>n3', 'n2>n5'],
            packets: [
              { edge: 'n1>n2', label: 'ack', color: 'green' },
              { edge: 'n2>n3', label: 'entrada', color: 'violet' },
              { edge: 'n2>n5', label: 'entrada', color: 'violet' },
            ],
            badges: [
              { node: 'n2', text: 'líder · 3/5 gravaram', tone: 'ok' },
              { node: 'n4', text: 'atrasado', tone: 'warn' },
            ],
          },
          callout: {
            label: 'REPARE',
            text: 'O nó 4 está atrasado e tudo bem: a escrita foi confirmada porque 3 de 5 (a maioria) a gravaram.',
          },
        },
        {
          title: 'Sua vez: onde isso aparece',
          kind: 'pratica',
          body: [
            'Você raramente implementa Raft, mas usa sistemas que dependem dele: etcd, Consul, e coordenadores de bancos e de filas guardam configuração e eleições assim. Por isso clusters de coordenação costumam ter **3 ou 5 nós**: números ímpares dão a mesma tolerância que o par seguinte, por menos máquinas.',
          ],
          visual: {
            type: 'table',
            columns: ['Nós', 'Quórum', 'Falhas toleradas'],
            rows: [
              ['3', '2', '1'],
              ['4', '3', '1'],
              ['5', '3', '2'],
              ['6', '4', '2'],
            ],
            highlightRows: [0, 2],
            highlightCols: [2],
          },
          check: {
            type: 'mcq',
            prompt:
              'Por que, ao particionar um cluster de 5 nós em 3 e 2, o Raft não deixa os dois lados terem líder?',
            options: [
              'Porque o lado com 2 nós não alcança a maioria (3) e não consegue eleger nem confirmar escritas',
              'Porque o líder antigo sempre continua valendo no lado menor',
              'Porque os dois lados trocam votos pela rede cortada',
              'Porque o Raft desliga o lado menor automaticamente',
            ],
            answer: 0,
            explanation:
              'Eleger e confirmar exigem a maioria (3 de 5). Só um lado pode ter 3 nós, então só um lado progride. O lado menor não é desligado: ele apenas não consegue quórum até a rede voltar.',
          },
        },
        {
          title: 'Resumo: concordar custa maioria',
          kind: 'resumo',
          body: [
            'Consenso permite que um grupo de máquinas funcione como se fosse uma só, tolerando falhas. O preço é **latência** (esperar a maioria) e **indisponibilidade do lado minoritário** durante partições.',
            'Guarde a regra: quórum = floor(N/2)+1; falhas toleradas = N − quórum; o Raft elege com votos da maioria e confirma escritas quando a maioria as grava.',
          ],
          visual: {
            type: 'flow',
            nodes: clusterNodes,
            edges: clusterEdges,
            activeNodes: ['n1', 'n2', 'n3'],
            badges: [
              { node: 'n2', text: 'líder', tone: 'ok' },
              { node: 'n4', text: 'fora', tone: 'bad' },
              { node: 'n5', text: 'fora', tone: 'bad' },
            ],
          },
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Com 5 nós, 2 falham e o cluster segue: 3 ainda é maioria.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sd-ids-unicos',
      title: 'IDs únicos em escala',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Como gerar identificadores que não colidem quando muitas máquinas criam registros ao mesmo tempo.',
      objectives: [
        'Explicar por que o auto-incremento quebra ao distribuir o banco',
        'Comparar UUID e auto-incremento em coordenação, tamanho e ordenação',
        'Decompor um ID estilo snowflake em seus campos de bits',
        'Apontar os riscos de relógio e de identidade da máquina',
      ],
      steps: [
        {
          title: 'Três bancos, um mesmo ID 1',
          kind: 'problema',
          body: [
            'A loja cresceu e a tabela de pedidos foi dividida em três **shards** (bancos separados). Cada um gera o próprio `AUTO_INCREMENT`: os três criam o pedido de ID **1**, depois o **2**, e assim por diante.',
            'Ao juntar relatórios ou migrar dados, o pedido `1` existe três vezes. Precisamos de IDs **únicos no sistema inteiro**, sem uma fila para pedir número a um único lugar.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'Aplicação', kind: 'server', x: 12, y: 50 },
              { id: 's1', label: 'Shard 1', kind: 'db', x: 70, y: 20 },
              { id: 's2', label: 'Shard 2', kind: 'db', x: 70, y: 50 },
              { id: 's3', label: 'Shard 3', kind: 'db', x: 70, y: 80 },
            ],
            edges: [
              { from: 'app', to: 's1' },
              { from: 'app', to: 's2' },
              { from: 'app', to: 's3' },
            ],
            badges: [
              { node: 's1', text: 'id = 1', tone: 'bad' },
              { node: 's2', text: 'id = 1', tone: 'bad' },
              { node: 's3', text: 'id = 1', tone: 'bad' },
            ],
          },
        },
        {
          title: 'Auto-incremento: simples até crescer',
          kind: 'conceito',
          body: [
            'Num banco único, o auto-incremento é excelente: curto, ordenado e ótimo para índices. Os limites aparecem ao escalar: o contador é um **ponto único** de coordenação, não funciona entre shards sem truques e **revela volume** (o pedido 48201 diz quantos pedidos existem) e permite adivinhar IDs vizinhos.',
            'Há remendos, como dar a cada shard uma faixa ou um passo diferente (shard 1 gera 1, 4, 7…; shard 2 gera 2, 5, 8…), mas eles complicam a operação e travam o número de shards.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Vantagens',
              points: ['Curto (8 bytes)', 'Ordem de criação', 'Índice compacto e rápido'],
              tone: 'green',
            },
            right: {
              title: 'Limites',
              points: ['Coordenação central', 'Colide entre shards', 'Expõe volume e é adivinhável'],
              tone: 'coral',
            },
          },
        },
        {
          title: 'UUID: ninguém precisa perguntar',
          kind: 'conceito',
          body: [
            'Um **UUID** (v4) tem 128 bits quase todos aleatórios. A chance de colisão é desprezível, e qualquer máquina o gera **sozinha, sem coordenar** com ninguém. É ótimo para IDs que nascem no cliente ou em muitos serviços.',
            'O preço: ocupa 16 bytes (36 caracteres em texto) e, por ser **aleatório**, os novos registros caem em posições espalhadas do índice, o que causa mais fragmentação e cache menos eficiente que um ID crescente. Também **não ordena por tempo**.',
          ],
          visual: {
            type: 'table',
            columns: ['Critério', 'Auto-incremento', 'UUID v4'],
            rows: [
              ['Tamanho', '8 bytes', '16 bytes'],
              ['Coordenação', 'central', 'nenhuma'],
              ['Ordenável por tempo', 'sim', 'não'],
              ['Localidade no índice', 'ótima', 'ruim (aleatório)'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Snowflake: tempo + máquina + contador',
          kind: 'conceito',
          body: [
            'O estilo **snowflake** (popularizado pelo Twitter) monta um ID de **64 bits** juntando três ingredientes: **quando** (milissegundos desde uma época), **quem** (identificador da máquina) e **qual** (contador dentro do mesmo milissegundo).',
            'Como o tempo vem nos bits mais altos, os IDs são **aproximadamente ordenados por tempo** e cada máquina os gera sozinha. Sem colisão: máquinas diferentes têm "quem" diferente; na mesma máquina e mesmo ms, o contador diferencia.',
          ],
          visual: {
            type: 'table',
            columns: ['Campo', 'Bits', 'Função'],
            rows: [
              ['sinal (sempre 0)', '1', 'mantém o número positivo'],
              ['timestamp', '41', 'ms desde uma época escolhida'],
              ['máquina', '10', 'identifica o gerador'],
              ['sequência', '12', 'contador dentro do ms'],
            ],
            caption: '1 + 41 + 10 + 12 = 64 bits.',
          },
        },
        {
          title: 'A conta: quanto cabe em cada campo',
          kind: 'exemplo',
          body: [
            'Cada campo tem um teto de 2^bits. Com **12 bits** de sequência, cada máquina gera até 2^12 = **4096 IDs por milissegundo**. Com **10 bits** de máquina, há 2^10 = **1024** geradores. Com **41 bits** de tempo, o relógio dura 2^41 ms ≈ **69,7 anos** a partir da época escolhida.',
            'Nenhum desses limites é mágico: se precisar de mais máquinas, você troca bits de sequência por bits de máquina, e vice-versa.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Duração (41 bits)', value: '69,7', unit: 'anos' },
              { label: 'Máquinas (10 bits)', value: 1024 },
              { label: 'IDs/ms por máquina (12 bits)', value: 4096 },
              { label: 'Tamanho total', value: 64, unit: 'bits' },
            ],
          },
          check: {
            type: 'numeric',
            prompt:
              'Num snowflake com **12 bits** de sequência, quantos IDs **distintos** uma única máquina consegue gerar dentro de **1 milissegundo**?',
            answer: 4096,
            explanation: 'A sequência tem 12 bits, então vai de 0 a 2^12 − 1: 2^12 = 4096 valores por milissegundo.',
          },
        },
        {
          title: 'Riscos: o relógio e a identidade',
          kind: 'conceito',
          body: [
            'O snowflake depende de **dois cuidados**. Primeiro, o **relógio**: se a máquina volta no tempo (ajuste de NTP, por exemplo), ela pode repetir um par (ms, sequência) já usado e gerar IDs **duplicados**. O gerador deve detectar o recuo e recusar ou esperar. Segundo, o **identificador da máquina** precisa ser único: duas instâncias com o mesmo número colidem.',
            'Outra alternativa moderna são IDs **ordenáveis por tempo** sem coordenação, como UUID v7 e ULID: trazem a ordenação do snowflake com formato padronizado.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Se a sequência de 4096 se esgota no mesmo milissegundo, o gerador deve esperar o próximo ms, nunca voltar a 0 no mesmo ms.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Riscos do snowflake',
              points: ['Relógio que volta no tempo', 'Mesmo ID de máquina em duas instâncias', 'Sequência estoura no mesmo ms'],
              tone: 'coral',
            },
            right: {
              title: 'Defesas',
              points: ['Recusar gerar se o relógio recuou', 'Atribuir IDs de máquina por registro central ou lease', 'Esperar o próximo milissegundo'],
              tone: 'green',
            },
          },
        },
        {
          title: 'Sua vez: qual ID usar?',
          kind: 'pratica',
          body: [
            'Regra prática: banco único e simples, auto-incremento; muitos geradores independentes e o ID não precisa ser ordenado, UUID; muitos geradores e você quer ordem por tempo e IDs compactos, snowflake ou UUID v7.',
          ],
          visual: {
            type: 'table',
            columns: ['Cenário', 'Boa escolha'],
            rows: [
              ['App pequeno, um banco só', 'auto-incremento'],
              ['Celulares criam registros offline', 'UUID'],
              ['Feed ordenado, milhões de posts/s', 'snowflake ou UUID v7'],
            ],
            highlightCols: [1],
          },
          check: {
            type: 'mcq',
            prompt:
              'Uma rede social gera milhões de posts por minuto em centenas de servidores e precisa listá-los por ordem de criação usando só o ID. Qual escolha se encaixa melhor?',
            options: [
              'Auto-incremento em um único banco central',
              'UUID v4 aleatório',
              'ID estilo snowflake, com tempo nos bits mais altos',
              'Número aleatório de 32 bits',
            ],
            answer: 2,
            explanation:
              'O snowflake é gerado sem coordenação e carrega o tempo nos bits altos, então ordenar por ID ≈ ordenar por criação. O auto-incremento central vira gargalo; o UUID v4 e o número aleatório não ordenam (e 32 bits colidiriam).',
          },
        },
        {
          title: 'Resumo: coordenação versus ordem',
          kind: 'resumo',
          body: [
            'Gerar IDs em escala é uma troca entre **coordenação**, **tamanho** e **ordem**. Auto-incremento é curto e ordenado, mas centralizado. UUID v4 dispensa coordenação, mas é grande e aleatório. Snowflake e UUID v7 equilibram: sem coordenação por ID e ordenados por tempo.',
          ],
          visual: {
            type: 'table',
            columns: ['', 'Auto-inc.', 'UUID v4', 'Snowflake'],
            rows: [
              ['Coordenação por ID', 'central', 'nenhuma', 'nenhuma*'],
              ['Tamanho', '8 B', '16 B', '8 B'],
              ['Ordem por tempo', 'sim', 'não', 'aproximada'],
            ],
            caption: '* exige IDs de máquina únicos e relógio confiável.',
          },
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'IDs gerados por quem cria o registro eliminam o gargalo central. O preço é cuidar de relógio e de identidade.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sd-sagas-transacoes-distribuidas',
      title: 'Sagas e transações distribuídas',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como manter coerente uma operação que passa por vários serviços, cada um com seu banco.',
      objectives: [
        'Explicar por que uma transação de banco não cobre vários serviços',
        'Comparar commit em duas fases (2PC) e saga',
        'Desenhar compensações para as etapas de uma saga',
        'Usar o padrão outbox para publicar eventos sem perder consistência',
      ],
      steps: [
        {
          title: 'Cobrou, mas não entregou',
          kind: 'problema',
          body: [
            'Num checkout de microsserviços, a compra passa por **estoque**, **pagamento** e **entrega**, cada um com seu próprio banco. O estoque reserva, o pagamento cobra o cartão e então a entrega **falha**: não há transportadora disponível.',
            'Resultado: o cliente foi cobrado por uma compra que não vai acontecer. Uma `BEGIN … COMMIT` só enxerga **um** banco, então não há "desfazer tudo" automático.',
          ],
          visual: {
            type: 'flow',
            nodes: checkoutNodes,
            edges: checkoutEdges,
            activeNodes: ['est', 'pag', 'ent', 'dbe', 'dbp'],
            badges: [
              { node: 'est', text: 'reservou', tone: 'ok' },
              { node: 'pag', text: 'cobrou', tone: 'ok' },
              { node: 'ent', text: 'falhou', tone: 'bad' },
            ],
          },
        },
        {
          title: '2PC: confirmar todos juntos',
          kind: 'conceito',
          body: [
            'O **commit em duas fases** (2PC) usa um **coordenador**. Na fase 1 (prepare), pergunta a cada participante "você consegue confirmar?"; eles gravam a promessa e **seguram as travas**. Na fase 2, se todos disseram sim, manda **commit**; se algum disse não, manda **abort**.',
            'Garante atomicidade entre bancos, mas tem um custo sério: se o coordenador cai depois do prepare, os participantes ficam **bloqueados**, com travas presas, esperando uma ordem que não vem. Além disso, todos esperam o mais lento, e muitos serviços e filas modernas nem suportam o protocolo.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'co', label: 'Coordenador', kind: 'server', x: 12, y: 50 },
              { id: 'p1', label: 'Estoque', kind: 'service', x: 62, y: 20 },
              { id: 'p2', label: 'Pagamento', kind: 'service', x: 62, y: 50 },
              { id: 'p3', label: 'Entrega', kind: 'service', x: 62, y: 80 },
            ],
            edges: [
              { from: 'co', to: 'p1', label: 'prepare' },
              { from: 'co', to: 'p2', label: 'prepare' },
              { from: 'co', to: 'p3', label: 'prepare' },
            ],
            packets: [
              { edge: 'co>p1', label: 'pode?', color: 'violet' },
              { edge: 'co>p2', label: 'pode?', color: 'violet' },
              { edge: 'co>p3', label: 'pode?', color: 'violet' },
            ],
            badges: [
              { node: 'p1', text: 'travas presas', tone: 'warn' },
              { node: 'p2', text: 'travas presas', tone: 'warn' },
              { node: 'p3', text: 'travas presas', tone: 'warn' },
            ],
          },
        },
        {
          title: 'Saga: passos locais e compensações',
          kind: 'conceito',
          body: [
            'Uma **saga** troca a transação global por uma **sequência de transações locais**. Cada passo confirma no seu banco imediatamente. Se um passo posterior falhar, executam-se **compensações**, ações que desfazem o efeito de negócio dos passos já concluídos, em ordem inversa.',
            'Compensar **não é** rollback: o dado já foi confirmado e outras pessoas podem tê-lo visto. A compensação é uma nova ação: estornar o pagamento, devolver o item ao estoque.',
          ],
          visual: {
            type: 'table',
            columns: ['Passo', 'Ação local', 'Compensação'],
            rows: [
              ['1', 'reservar estoque', 'liberar reserva'],
              ['2', 'cobrar cartão', 'estornar cobrança'],
              ['3', 'criar entrega', '(último passo)'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Quando o passo 3 falha',
          kind: 'exemplo',
          body: [
            'Replay do checkout: estoque reserva e pagamento cobra, ambos confirmados. A entrega falha. A saga dispara, **em ordem inversa**, o estorno do pagamento e depois a liberação da reserva.',
            'Durante o intervalo (os poucos instantes entre cobrar e estornar) o sistema esteve **temporariamente inconsistente**. Sagas aceitam consistência **eventual**: a coerência volta ao final, não a cada instante.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            total: 100,
            lanes: [
              { label: 'Estoque', segments: [
                { start: 0, end: 15, label: 'reserva', tone: 'green' },
                { start: 70, end: 90, label: 'libera', tone: 'coral' },
              ] },
              { label: 'Pagamento', segments: [
                { start: 15, end: 35, label: 'cobra', tone: 'green' },
                { start: 50, end: 70, label: 'estorna', tone: 'coral' },
              ] },
              { label: 'Entrega', segments: [{ start: 35, end: 50, label: 'falha', tone: 'violet' }] },
            ],
          },
          check: {
            type: 'order',
            prompt: 'Ordene o que a saga faz quando a entrega falha, do primeiro ao último evento.',
            items: [
              'Estoque reserva o item',
              'Pagamento cobra o cartão',
              'Entrega falha',
              'Pagamento estorna a cobrança',
              'Estoque libera a reserva',
            ],
            explanation:
              'Os passos locais acontecem na ordem do fluxo. Após a falha, as compensações rodam em ordem inversa: primeiro desfaz o último passo concluído (estorno) e então o anterior (liberação).',
          },
        },
        {
          title: 'Orquestração ou coreografia',
          kind: 'conceito',
          body: [
            'Quem decide o próximo passo? Na **orquestração**, um serviço orquestrador conhece o fluxo, chama cada serviço e manda as compensações: fácil de enxergar e depurar, mas concentra a lógica. Na **coreografia**, cada serviço publica **eventos** e os outros reagem: baixo acoplamento, porém o fluxo fica espalhado e difícil de acompanhar.',
            'Para poucos passos a coreografia basta. Quando o fluxo cresce e tem ramificações, a orquestração costuma ganhar.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Orquestração',
              points: ['Um orquestrador comanda o fluxo', 'Fácil de ver e depurar', 'Concentra lógica num ponto'],
              tone: 'violet',
            },
            right: {
              title: 'Coreografia',
              points: ['Serviços reagem a eventos', 'Baixo acoplamento', 'Fluxo difuso, difícil de rastrear'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'Escrever no banco e publicar: dois destinos',
          kind: 'problema',
          body: [
            'Cada passo da saga precisa **gravar no banco e avisar os outros** (publicar um evento na fila). São dois sistemas diferentes: se o serviço grava o pedido e cai **antes** de publicar, o evento se perde e a saga trava. Se publica e o banco falha, o evento anuncia algo que não aconteceu.',
            'É o problema da **escrita dupla** (dual write): não existe transação que cubra banco e fila ao mesmo tempo.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'svc', label: 'Serviço de pedidos', kind: 'service', x: 14, y: 50 },
              { id: 'db', label: 'Banco', kind: 'db', x: 60, y: 24 },
              { id: 'fila', label: 'Fila', kind: 'queue', x: 60, y: 76 },
            ],
            edges: [
              { from: 'svc', to: 'db', label: '1. grava' },
              { from: 'svc', to: 'fila', label: '2. publica' },
            ],
            activeEdges: ['svc>fila'],
            badges: [{ node: 'svc', text: 'cai entre 1 e 2', tone: 'bad' }],
          },
        },
        {
          title: 'Outbox: gravar o evento junto',
          kind: 'pratica',
          body: [
            'No padrão **outbox**, o serviço grava o dado **e** o evento numa tabela `outbox`, na **mesma transação local**. Ou os dois entram, ou nenhum. Um processo separado (o **relay**) lê a outbox e publica na fila, marcando como enviado.',
            'O relay pode publicar o mesmo evento mais de uma vez (cair depois de publicar e antes de marcar). A entrega é **ao menos uma vez**, então os consumidores precisam ser **idempotentes**, como visto na fase anterior.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Outbox troca o problema impossível (atomicidade entre banco e fila) por um possível: transação local e consumidor idempotente.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'svc', label: 'Serviço de pedidos', kind: 'service', x: 12, y: 50 },
              { id: 'db', label: 'Banco: pedidos + outbox', kind: 'db', x: 42, y: 50 },
              { id: 'rel', label: 'Relay', kind: 'server', x: 68, y: 50 },
              { id: 'fila', label: 'Fila', kind: 'queue', x: 90, y: 50 },
            ],
            edges: [
              { from: 'svc', to: 'db', label: 'mesma transação' },
              { from: 'db', to: 'rel', label: 'lê' },
              { from: 'rel', to: 'fila', label: 'publica' },
            ],
            activeNodes: ['svc', 'db'],
            packets: [{ edge: 'svc>db', label: 'pedido + evento', color: 'green' }],
            badges: [{ node: 'fila', text: 'pode repetir', tone: 'warn' }],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual problema o padrão outbox resolve?',
            options: [
              'Garante que a fila entregue cada evento exatamente uma vez, sem nada no consumidor',
              'Evita perder o evento quando o serviço grava no banco e cai antes de publicar',
              'Substitui a necessidade de compensações numa saga',
              'Permite um commit atômico entre dois bancos de serviços diferentes',
            ],
            answer: 1,
            explanation:
              'Com a outbox, dado e evento são gravados na mesma transação local, então o evento não se perde se o serviço cair antes de publicar. Ela não dá entrega exatamente uma vez (exige consumidor idempotente), não elimina compensações e não faz commit entre bancos.',
          },
        },
        {
          title: 'Resumo: 2PC versus saga',
          kind: 'resumo',
          body: [
            'Para atomicidade entre serviços há dois caminhos: **2PC**, que dá tudo-ou-nada com travas e risco de bloqueio, e **saga**, que dá passos locais com compensações e consistência eventual. Em microsserviços, a saga é a escolha comum; a **outbox** garante que os eventos que a movem não se percam.',
          ],
          visual: {
            type: 'table',
            columns: ['', '2PC', 'Saga'],
            rows: [
              ['Consistência', 'forte, no commit', 'eventual'],
              ['Travas entre serviços', 'seguradas durante a espera', 'nenhuma (passos locais)'],
              ['Se algo falha', 'abort global', 'compensações em ordem inversa'],
              ['Risco principal', 'coordenador cai e bloqueia', 'estado intermediário visível'],
            ],
            highlightCols: [2],
          },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: consistência e transações',
    intro:
      'Dez questões sobre isolamento, consenso, IDs únicos e sagas. Os números usam as convenções de cada enunciado: leia com atenção.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt:
          'Dentro da mesma transação, T1 executa `SELECT saldo` e obtém 100. T2 faz um saque e **confirma**. T1 repete o `SELECT saldo` e obtém 60. Qual anomalia aconteceu?',
        options: [
          'Leitura suja',
          'Leitura fantasma',
          'Leitura não repetível',
          'Atualização perdida por falta de durabilidade',
        ],
        answer: 2,
        explanation:
          'O dado lido era confirmado, então não é suja. A mesma linha mudou de valor dentro de T1: leitura não repetível. Fantasma seria o conjunto de linhas do filtro mudar.',
      },
      {
        type: 'multi',
        prompt:
          'Pelo padrão SQL, quais anomalias o nível **READ COMMITTED** ainda permite?',
        options: ['Leitura suja', 'Leitura não repetível', 'Leitura fantasma', 'Nenhuma: ele equivale a SERIALIZABLE'],
        answers: [1, 2],
        explanation:
          'READ COMMITTED só barra a leitura suja. Como lê o que está confirmado no momento de cada consulta, a mesma linha pode mudar entre duas leituras (não repetível) e linhas novas podem aparecer (fantasma).',
      },
      {
        type: 'mcq',
        prompt:
          'Celulares precisam criar pedidos **offline** e gerar o ID localmente, sem falar com o servidor, sem colidir. Qual abordagem encaixa?',
        options: [
          'Auto-incremento do banco central',
          'Um UUID gerado no próprio aparelho',
          'O número de milissegundos do relógio do celular, sem mais nada',
          'Pedir um bloco de IDs ao servidor a cada pedido',
        ],
        answer: 1,
        explanation:
          'UUID dispensa coordenação: cada aparelho gera o seu e a colisão é desprezível. Auto-incremento e pedir blocos exigem falar com o servidor; só o relógio em ms colide quando dois aparelhos criam no mesmo instante.',
      },
      {
        type: 'numeric',
        prompt:
          'Um cluster de consenso tem **9 nós** e usa quórum de maioria. Qual é o **número mínimo de nós** que precisa aprovar uma decisão? (Convenção: quórum = floor(N/2) + 1.)',
        answer: 5,
        unit: 'nós',
        explanation:
          'floor(9/2) + 1 = 4 + 1 = 5. Com 5 aprovações, qualquer outro grupo de 5 compartilha ao menos 1 nó com ele, então duas decisões contraditórias são impossíveis. O cluster tolera 9 − 5 = 4 falhas.',
      },
      {
        type: 'order',
        prompt: 'Ordene os eventos de uma eleição de líder no Raft depois que o líder atual cai.',
        items: [
          'O líder para de enviar batimentos',
          'Um seguidor estoura seu tempo de espera aleatório',
          'Ele vira candidato, aumenta o mandato e pede votos',
          'A maioria dos nós vota nele',
          'O novo líder volta a enviar batimentos',
        ],
        explanation:
          'Sem batimentos, o primeiro seguidor cujo tempo aleatório expira se candidata, subindo o mandato. Com os votos da maioria ele vira líder e reafirma a liderança com novos batimentos.',
      },
      {
        type: 'numeric',
        prompt:
          'Num ID snowflake, a sequência tem **12 bits** e a máquina tem **10 bits**. Quantos IDs **distintos** uma única máquina pode gerar em **1 milissegundo**?',
        answer: 4096,
        unit: 'IDs',
        explanation:
          'Só a sequência varia dentro do mesmo milissegundo e da mesma máquina: 2^12 = 4096 (de 0 a 4095). Os 10 bits de máquina contam máquinas diferentes (2^10 = 1024), não IDs de uma só.',
      },
      {
        type: 'output',
        prompt:
          'Um snowflake simplificado usa **12 bits** de sequência e **10 bits** de máquina, então o tempo é deslocado 22 bits e a máquina 12 bits. Qual é o valor impresso?',
        code: 'ts ← 1\nmaquina ← 2\nseq ← 3\nid ← (ts << 22) + (maquina << 12) + seq\nescreva id',
        answer: '4202499',
        accept: ['4.202.499'],
        explanation:
          'ts << 22 = 1 × 4.194.304 = 4194304. maquina << 12 = 2 × 4096 = 8192. Somando a seq (3): 4194304 + 8192 + 3 = 4202499. Como o tempo ocupa os bits altos, IDs de ms maiores sempre geram números maiores.',
      },
      {
        type: 'bugline',
        prompt:
          'Este gerador de IDs com sequência de 12 bits (0 a 4095) pode produzir IDs **repetidos** quando muitos pedidos chegam no mesmo milissegundo. Em qual linha está o bug? (Suponha que o relógio nunca volta.)',
        code: 'ultimo ← 0\nseq ← 0\nfunção novoId(agora, maquina):\n  se agora == ultimo: seq ← (seq + 1) mod 4096\n  senão: seq ← 0\n  ultimo ← agora\n  retorne (agora << 22) | (maquina << 12) | seq',
        answer: 4,
        explanation:
          'Na linha 4, ao chegar em 4095 o `mod 4096` volta a 0 no mesmo milissegundo e o par (agora, seq) se repete. Quando a sequência estoura, o gerador deve esperar o próximo milissegundo em vez de reiniciar.',
      },
      {
        type: 'mcq',
        prompt:
          'Numa saga de checkout, o estoque reservou e o pagamento cobrou, mas a entrega falhou. O que a saga deve fazer?',
        options: [
          'Executar rollback do banco de pagamento, como se a cobrança nunca tivesse sido confirmada',
          'Deixar tudo como está e torcer para o cliente tentar de novo',
          'Executar compensações em ordem inversa: estornar o pagamento e liberar a reserva',
          'Repetir a cobrança até a entrega funcionar',
        ],
        answer: 2,
        explanation:
          'Cada passo já foi confirmado no seu banco, então não há rollback: desfaz-se o efeito de negócio com ações de compensação (estorno, liberação), na ordem inversa dos passos concluídos.',
      },
      {
        type: 'multi',
        prompt: 'Quais afirmações sobre o padrão **outbox** estão corretas?',
        options: [
          'O evento é gravado na mesma transação local que altera o dado',
          'Garante entrega exatamente uma vez, dispensando idempotência no consumidor',
          'O relay pode publicar o mesmo evento mais de uma vez, então o consumidor deve ser idempotente',
          'Elimina a necessidade de uma fila ou de um broker',
        ],
        answers: [0, 2],
        explanation:
          'A outbox torna dado e evento atômicos no banco local, e um relay publica depois. Se o relay cair após publicar e antes de marcar como enviado, o evento sai de novo: a garantia é "ao menos uma vez" e o consumidor precisa ser idempotente. Ela continua precisando de um broker.',
      },
    ],
  },
};
