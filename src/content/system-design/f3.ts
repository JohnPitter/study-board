import type { ArrayVisual, FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Aplicação com banco primário e duas réplicas. */
const replFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'app', label: 'Aplicação', kind: 'server', x: 10, y: 50 },
    { id: 'p', label: 'Primário', kind: 'db', x: 46, y: 50 },
    { id: 'r1', label: 'Réplica 1', kind: 'db', x: 84, y: 24 },
    { id: 'r2', label: 'Réplica 2', kind: 'db', x: 84, y: 76 },
  ],
  edges: [
    { from: 'app', to: 'p', label: 'escritas' },
    { from: 'p', to: 'r1', label: 'replica' },
    { from: 'p', to: 'r2', label: 'replica' },
  ],
  ...over,
});

/** Anel de hashing consistente com 12 posições: cada célula mostra o dono da posição. */
const ring = (owners: string[], nodeSlots: Record<string, number>, moved: number[], caption: string): ArrayVisual => ({
  type: 'array',
  cells: owners.map((o, i) => ({
    value: o,
    state: moved.includes(i) ? 'match' : Object.values(nodeSlots).includes(i) ? 'active' : 'default',
  })),
  pointers: Object.entries(nodeSlots).map(([label, index]) => ({ index, label: `nó ${label}` })),
  caption,
});

const antes = ['A', 'A', 'A', 'B', 'B', 'B', 'B', 'C', 'C', 'C', 'C', 'A'];
const depois = ['A', 'A', 'A', 'B', 'B', 'B', 'B', 'D', 'D', 'C', 'C', 'A'];

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'system-design-f3',
  title: 'Dados',
  summary: 'Bancos relacionais e NoSQL, índices, replicação, particionamento e consistência.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sd-sql-vs-nosql',
      title: 'SQL vs NoSQL',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Dois grandes jeitos de guardar dados, o que cada um garante e como escolher pelo padrão de acesso.',
      objectives: [
        'Descrever o modelo relacional, joins e transações ACID',
        'Citar as quatro famílias de bancos NoSQL e um uso típico de cada',
        'Comparar flexibilidade, consistência e escala dos dois mundos',
        'Escolher o banco a partir de como os dados serão lidos e escritos',
      ],
      steps: [
        {
          title: 'A reunião do "vamos de Mongo?"',
          kind: 'problema',
          body: [
            'Sua loja guarda clientes, produtos e pedidos. Cada pedido tem vários itens, endereço e pagamento. Na reunião alguém diz: "bancos relacionais não escalam, vamos de NoSQL!". Outro responde: "mas e as transações?".',
            'As duas pessoas têm um pedaço da razão. A pergunta certa não é "qual é o melhor banco?", e sim **"como meus dados serão lidos e escritos?"**.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Relacional (SQL)',
              points: ['Tabelas com colunas fixas', 'Relações e joins', 'Transações ACID', 'Ex.: PostgreSQL, MySQL'],
              tone: 'violet',
            },
            right: {
              title: 'NoSQL',
              points: ['Chave-valor, documento, coluna, grafo', 'Esquema flexível', 'Costuma priorizar escala', 'Ex.: Redis, MongoDB, Cassandra'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'O modelo relacional',
          kind: 'conceito',
          body: [
            'No modelo **relacional** os dados vivem em tabelas ligadas por chaves. O cliente é guardado uma vez; o pedido guarda só o `cliente_id`. Se o cliente muda de endereço, você atualiza **um lugar**.',
            'O **join** monta a visão completa na hora da consulta. Essa normalização evita duplicação e inconsistência, ao custo de juntar tabelas quando você lê.',
          ],
          visual: {
            type: 'table',
            columns: ['pedido_id', 'cliente_id', 'total (R$)'],
            rows: [
              ['1001', '42', '189,90'],
              ['1002', '42', '54,00'],
              ['1003', '77', '320,50'],
            ],
            highlightCols: [1],
            caption: 'A tabela pedidos aponta para clientes por cliente_id: o nome nunca é repetido.',
          },
        },
        {
          title: 'Transações ACID',
          kind: 'exemplo',
          body: [
            'Comprar o último par de tênis envolve duas mudanças: baixar o estoque e registrar o pedido. Se o servidor cair no meio, não pode sobrar **estoque baixado sem pedido**.',
            'Uma **transação** garante o "tudo ou nada". O ACID resume: **A**tomicidade (tudo ou nada), **C**onsistência (regras sempre válidas), **I**solamento (transações simultâneas não se atrapalham) e **D**urabilidade (o que foi confirmado não se perde).',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Quando duas mudanças precisam acontecer juntas ou não acontecer, transações ACID são o que você quer.',
          },
          visual: {
            type: 'code',
            lang: 'sql',
            code: 'BEGIN;\nUPDATE estoque\n   SET qtd = qtd - 1\n WHERE produto_id = 7;\nINSERT INTO pedidos (cliente_id, produto_id)\nVALUES (42, 7);\nCOMMIT;',
            highlight: [1, 7],
            note: 'Se algo falhar antes do COMMIT, as duas mudanças são desfeitas.',
          },
        },
        {
          title: 'As famílias NoSQL',
          kind: 'conceito',
          body: [
            '"NoSQL" não é um bloco só, são **quatro modelos** bem diferentes. Cada um otimiza um padrão de acesso: buscar por chave, por documento inteiro, gravar muito em sequência ou percorrer relações.',
            'Muitos relaxam algumas garantias (joins, transações entre vários itens) em troca de **distribuir dados por várias máquinas** com facilidade.',
          ],
          visual: {
            type: 'table',
            columns: ['Família', 'Ideia', 'Uso típico', 'Exemplo'],
            rows: [
              ['Chave-valor', 'busca por chave, muito rápida', 'sessões, cache', 'Redis'],
              ['Documento', 'um JSON por entidade', 'catálogos, perfis', 'MongoDB'],
              ['Coluna larga', 'escrita massiva distribuída', 'séries de eventos, logs', 'Cassandra'],
              ['Grafo', 'nós e relações', 'recomendação, redes sociais', 'Neo4j'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Os trade-offs',
          kind: 'conceito',
          body: [
            'O banco relacional costuma ser a escolha segura: modelo familiar, SQL poderoso, consultas variadas que você nem previu e integridade garantida. Aguenta muito mais do que se imagina em **uma** máquina, e com réplicas e índices vai longe.',
            'O NoSQL brilha quando o volume é enorme, o formato dos dados muda toda hora ou o acesso é simples e previsível (buscar pelo id, gravar um evento). O custo: consultas ad hoc ficam difíceis e o **seu código** assume garantias que o banco deixou de dar.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Escala horizontal não é exclusividade de NoSQL: bancos relacionais também replicam e particionam, só que com mais trabalho.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Relacional',
              points: ['Consultas flexíveis e joins', 'Integridade e transações fortes', 'Escrita escala com mais esforço'],
              tone: 'violet',
            },
            right: {
              title: 'NoSQL',
              points: ['Escala horizontal embutida', 'Esquema flexível', 'Consultas e joins limitados'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'Poliglota: cada dado no seu lugar',
          kind: 'exemplo',
          body: [
            'Sistemas reais misturam bancos. Pedidos e pagamentos ficam no relacional (transações). Sessões e cache vão para um chave-valor. A busca de produtos usa um índice de texto.',
            'Isso se chama **persistência poliglota**: usar a ferramenta certa para cada padrão de acesso, aceitando o custo de operar mais de uma.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'Aplicação', kind: 'server', x: 14, y: 50 },
              { id: 'pg', label: 'PostgreSQL (pedidos)', kind: 'db', x: 80, y: 20 },
              { id: 'redis', label: 'Redis (sessões)', kind: 'cache', x: 80, y: 50 },
              { id: 'busca', label: 'Busca (produtos)', kind: 'db', icon: 'search', x: 80, y: 80 },
            ],
            edges: [
              { from: 'app', to: 'pg', label: 'transações' },
              { from: 'app', to: 'redis', label: 'chave → valor' },
              { from: 'app', to: 'busca', label: 'texto livre' },
            ],
            activeNodes: ['app', 'pg', 'redis', 'busca'],
          },
        },
        {
          title: 'Sua vez: escolha o banco',
          kind: 'pratica',
          body: [
            'Um banco digital precisa registrar transferências: debitar uma conta e creditar outra, sem jamais perder dinheiro nem duplicá-lo, mesmo se o servidor cair no meio.',
            'Que propriedade pesa mais nessa escolha?',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: 'BEGIN;\nUPDATE contas SET saldo = saldo - 100\n WHERE id = 1;\nUPDATE contas SET saldo = saldo + 100\n WHERE id = 2;\nCOMMIT;',
            highlight: [1, 6],
            note: 'Débito e crédito: ou os dois acontecem, ou nenhum.',
          },
          check: {
            type: 'mcq',
            prompt: 'Qual característica mais favorece um banco relacional na transferência bancária?',
            options: [
              'Esquema flexível por documento',
              'Facilidade de adicionar novos nós',
              'Transações ACID (tudo ou nada)',
              'Armazenamento barato de arquivos grandes',
            ],
            answer: 2,
            explanation:
              'Débito e crédito precisam ser atômicos: se o servidor cair entre os dois, o banco desfaz tudo. Flexibilidade e escala ajudam em outros cenários, mas não garantem dinheiro correto.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Relacional**: tabelas, joins, ACID, consultas flexíveis. **NoSQL**: quatro famílias (chave-valor, documento, coluna larga, grafo), esquema flexível e escala distribuída com garantias mais fracas.',
            'Escolha pelo **padrão de acesso**, não pela moda, e na dúvida comece relacional. Nas próximas lições você vê como acelerar leituras (índices), como copiar dados (replicação), como dividi-los (sharding) e o que se perde em troca (consistência).',
          ],
          visual: {
            type: 'table',
            columns: ['Preciso de...', 'Tende a servir'],
            rows: [
              ['Transações e integridade', 'relacional'],
              ['Busca por chave, latência mínima', 'chave-valor'],
              ['Entidades com formato variável', 'documento'],
              ['Escrita massiva de eventos', 'coluna larga'],
              ['Relações em profundidade', 'grafo'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sd-indices',
      title: 'Índices',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Como um índice transforma uma busca de segundos em milissegundos e quanto isso custa.',
      objectives: [
        'Explicar a diferença entre varredura completa e busca por índice',
        'Entender por que uma árvore B encontra uma linha em poucos acessos',
        'Reconhecer o custo dos índices em escrita e espaço',
        'Aplicar a regra do prefixo mais à esquerda em índices compostos',
      ],
      steps: [
        {
          title: 'A consulta de 8 segundos',
          kind: 'problema',
          body: [
            'A tela "Meus pedidos" ficou lenta. A tabela `pedidos` tem **50 milhões** de linhas e a consulta `WHERE cliente_id = 42` leva 8 segundos. Em desenvolvimento, com 1.000 linhas, ninguém percebeu.',
            'Sem ajuda, o banco só tem um jeito: **ler a tabela inteira**, linha por linha, conferindo cada `cliente_id`. É a varredura completa (full scan).',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: 'SELECT *\n  FROM pedidos\n WHERE cliente_id = 42;\n\n-- plano: Seq Scan em pedidos\n-- linhas lidas: 50.000.000',
            highlight: [3],
            note: 'Cada linha da tabela é lida para achar as poucas do cliente 42.',
          },
        },
        {
          title: 'O índice do livro',
          kind: 'conceito',
          body: [
            'Pense no índice remissivo de um livro: em vez de folhear tudo atrás de "TCP", você olha o índice, vê "página 212" e vai direto. Um **índice de banco** é igual: uma estrutura ordenada que aponta de cada valor para onde estão suas linhas.',
            'Criar é uma linha: `CREATE INDEX idx_pedidos_cliente ON pedidos (cliente_id);`. O banco passa a manter essa estrutura sempre atualizada.',
          ],
          visual: {
            type: 'tree',
            nodes: [
              { id: 'raiz', label: 'raiz', state: 'active' },
              { id: 'a', label: 'cl. 1–40', parent: 'raiz' },
              { id: 'b', label: 'cl. 41–60', parent: 'raiz', state: 'active' },
              { id: 'c', label: 'cl. 61–90', parent: 'raiz' },
              { id: 'b1', label: 'cl. 41–50', parent: 'b', state: 'active' },
              { id: 'b2', label: 'cl. 51–60', parent: 'b' },
              { id: 'alvo', label: 'cliente 42', parent: 'b1', state: 'match' },
            ],
            caption: 'Em vez de ler tudo, o banco desce a árvore: raiz → faixa → página → linha.',
          },
        },
        {
          title: 'Por que é tão rápido',
          kind: 'exemplo',
          body: [
            'A estrutura padrão é a **árvore B**: cada nó guarda centenas de chaves, então a árvore é larga e **rasa**. Com 500 filhos por nó, `500³ = 125 milhões`: bastam **3 níveis** para cobrir 50 milhões de linhas.',
            'Em vez de ler 50 milhões de linhas, o banco lê **3 ou 4 páginas** do índice. A consulta cai de 8 segundos para alguns milissegundos.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'O índice troca "ler tudo" por "descer poucos níveis". O custo cresce com o logaritmo dos dados, não com o tamanho.',
          },
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'sem índice', value: 8000, unit: 'ms', tone: 'bad', delta: '50 mi de linhas lidas' },
              { label: 'com índice', value: 4, unit: 'ms', tone: 'ok', delta: '≈ 4 páginas lidas' },
            ],
          },
        },
        {
          title: 'O custo dos índices',
          kind: 'conceito',
          body: [
            'Nada é de graça. Todo índice ocupa **espaço** e precisa ser atualizado a cada `INSERT`, `UPDATE` e `DELETE`. Uma tabela com 6 índices faz 7 gravações por inserção (a tabela e cada índice).',
            'Por isso a regra é: indexe o que **as consultas realmente usam** para filtrar, ordenar ou juntar. Índice demais deixa a escrita lenta e gasta disco sem ajudar ninguém.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Leitura ganha, escrita paga. Tabelas com muita gravação e pouca leitura pedem poucos índices.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Ganha',
              points: ['Filtros por coluna (WHERE)', 'Ordenação (ORDER BY)', 'Junções (JOIN) por chave'],
              tone: 'green',
            },
            right: {
              title: 'Paga',
              points: ['Cada INSERT/UPDATE atualiza o índice', 'Mais espaço em disco e memória', 'Planos de consulta mais complexos'],
              tone: 'coral',
            },
          },
        },
        {
          title: 'Índice composto: a ordem importa',
          kind: 'conceito',
          body: [
            'Consultas comuns filtram por uma coluna e ordenam por outra: "os 10 pedidos mais recentes do cliente 42". Um **índice composto** `(cliente_id, criado_em)` resolve isso: ordena por cliente e, dentro dele, por data.',
            'Vale a regra do **prefixo mais à esquerda**: o índice `(cliente_id, criado_em)` ajuda consultas por `cliente_id` sozinho e por `cliente_id + criado_em`, mas **não** por `criado_em` sozinho.',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: 'CREATE INDEX idx_cliente_data\n  ON pedidos (cliente_id, criado_em);\n\nSELECT * FROM pedidos\n WHERE cliente_id = 42\n ORDER BY criado_em DESC\n LIMIT 10;',
            highlight: [1, 2, 5, 6],
            note: 'Filtra pelo prefixo e já devolve ordenado, sem ordenar depois.',
          },
        },
        {
          title: 'Quando o índice não ajuda',
          kind: 'exemplo',
          body: [
            'Há três armadilhas clássicas. **Baixa seletividade**: um índice em `ativo = true`, quando 99% das linhas são ativas, quase não filtra nada. **Função na coluna**: `WHERE LOWER(email) = ...` não usa um índice comum de `email`. **Curinga no início**: `LIKE \'%silva\'` não consegue usar a ordem do índice.',
            'Nesses casos o banco volta à varredura completa. O comando `EXPLAIN` mostra o plano escolhido, e é a ferramenta para confirmar se o índice está sendo usado.',
          ],
          visual: {
            type: 'table',
            columns: ['Consulta', 'Usa o índice?', 'Por quê'],
            rows: [
              ['WHERE cliente_id = 42', 'sim', 'prefixo do índice'],
              ['WHERE cliente_id = 42 AND criado_em > ...', 'sim', 'prefixo + segunda coluna'],
              ['WHERE criado_em > ...', 'não', 'pula a primeira coluna'],
              ['WHERE LOWER(email) = ...', 'não', 'função sobre a coluna'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Sua vez: o índice certo',
          kind: 'pratica',
          body: [
            'Existe o índice `(cliente_id, criado_em)` na tabela de pedidos. O time vai rodar quatro consultas diferentes durante o dia.',
            'Qual delas **não** consegue aproveitar o índice de forma eficiente?',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: '-- índice: (cliente_id, criado_em)\n\n-- A\nWHERE cliente_id = 42\n-- B\nWHERE cliente_id = 42 AND criado_em > \'2026-01-01\'\n-- C\nWHERE criado_em > \'2026-01-01\'\n-- D\nWHERE cliente_id = 42 ORDER BY criado_em',
            highlight: [8],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual consulta **não** aproveita o índice `(cliente_id, criado_em)`?',
            options: [
              'WHERE cliente_id = 42',
              'WHERE cliente_id = 42 AND criado_em > \'2026-01-01\'',
              'WHERE criado_em > \'2026-01-01\'',
              'WHERE cliente_id = 42 ORDER BY criado_em',
            ],
            answer: 2,
            explanation:
              'Sem filtrar por `cliente_id` (a primeira coluna), o banco não consegue usar a ordenação do índice: ele está ordenado por cliente primeiro. As outras três usam o prefixo à esquerda.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Índice** = estrutura ordenada (árvore B) que evita ler a tabela inteira: poucos níveis, poucos milissegundos. O preço é **escrita mais lenta e mais espaço**.',
            'Em índices **compostos**, a ordem das colunas importa (prefixo mais à esquerda). Sempre confira com `EXPLAIN`. Mesmo com bons índices, um banco único tem limites, e a próxima lição trata de **copiar** dados para outras máquinas.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'consulta sem índice', value: 8000, unit: 'ms', tone: 'bad' },
              { label: 'consulta com índice', value: 4, unit: 'ms', tone: 'ok' },
              { label: 'escrita com 6 índices', value: 7, unit: 'gravações', tone: 'warn', delta: '1 tabela + 6 índices' },
            ],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sd-replicacao',
      title: 'Replicação',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Manter cópias do banco para aguentar mais leituras e sobreviver a falhas, e o preço do atraso entre cópias.',
      objectives: [
        'Explicar o modelo primário e réplicas',
        'Diferenciar replicação síncrona e assíncrona',
        'Identificar o atraso de replicação (lag) e seus efeitos visíveis ao usuário',
        'Descrever os passos do failover e dimensionar réplicas de leitura',
      ],
      steps: [
        {
          title: 'Um banco só, dois problemas',
          kind: 'problema',
          body: [
            'A loja tem um único banco. Dois problemas aparecem juntos: **90% do tráfego são leituras** (catálogo, histórico) e estão sobrecarregando a máquina; e se o disco falhar, a loja inteira fica fora e os dados podem se perder.',
            'Ambos têm a mesma resposta: **manter cópias** do banco em outras máquinas. Isso é replicação.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'Aplicação', kind: 'server', x: 14, y: 50 },
              { id: 'p', label: 'Banco único', kind: 'db', x: 80, y: 50 },
            ],
            edges: [{ from: 'app', to: 'p', label: 'leituras + escritas' }],
            activeNodes: ['app', 'p'],
            packets: [{ edge: 'app>p', label: '90% leituras', color: 'coral' }],
            badges: [{ node: 'p', text: 'CPU 95% · ponto único', tone: 'bad' }],
          },
        },
        {
          title: 'Primário e réplicas',
          kind: 'conceito',
          body: [
            'No modelo mais comum, um servidor é o **primário**: só ele aceita **escritas**. Cada escrita é copiada para as **réplicas**, que atendem **leituras**.',
            'Como a maior parte do tráfego é leitura, adicionar réplicas multiplica a capacidade. E se o primário morrer, existem cópias prontas para assumir.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Réplicas escalam leituras, não escritas: todas as escritas ainda passam por um único primário.',
          },
          visual: replFlow({
            activeNodes: ['app', 'p', 'r1', 'r2'],
            activeEdges: ['app>p', 'p>r1', 'p>r2'],
            packets: [
              { edge: 'app>p', label: 'INSERT', color: 'coral' },
              { edge: 'p>r1', label: 'cópia', color: 'violet' },
              { edge: 'p>r2', label: 'cópia', color: 'violet' },
            ],
            badges: [
              { node: 'p', text: 'só escritas', tone: 'info' },
              { node: 'r1', text: 'leituras', tone: 'ok' },
              { node: 'r2', text: 'leituras', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'O atraso de replicação',
          kind: 'problema',
          body: [
            'Maria publica uma avaliação. O primário confirma em 5 ms e envia a cópia às réplicas, que a aplicam depois: a Réplica 1 em 40 ms, a Réplica 2, sobrecarregada, em **300 ms**. Esse intervalo é o **lag**.',
            'Maria recarrega a página 100 ms depois, a leitura cai na Réplica 2... e a avaliação **não está lá**. Para ela, o sistema perdeu o que acabou de enviar.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Com replicação assíncrona, uma réplica mostra o passado. O dado existe, só ainda não chegou.',
          },
          visual: {
            type: 'timeline',
            unit: 'ms',
            lanes: [
              { label: 'Primário', segments: [{ start: 0, end: 5, label: 'commit', tone: 'green' }] },
              { label: 'Réplica 1', segments: [{ start: 5, end: 40, label: 'aplica', tone: 'violet' }] },
              { label: 'Réplica 2', segments: [{ start: 5, end: 300, label: 'aplica (atrasada)', tone: 'orange' }] },
              { label: 'Maria', segments: [{ start: 100, end: 115, label: 'lê: não vê', tone: 'coral' }] },
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Por que Maria não viu a avaliação que acabou de publicar?',
            options: [
              'O primário perdeu a escrita',
              'A leitura foi atendida por uma réplica que ainda não aplicou a cópia',
              'O banco não suporta mais de um usuário',
              'A avaliação foi apagada pela réplica 1',
            ],
            answer: 1,
            explanation:
              'O primário confirmou a escrita, mas a Réplica 2 só a aplicou aos 300 ms; a leitura aos 100 ms encontrou a cópia desatualizada. O dado não foi perdido: está em trânsito.',
          },
        },
        {
          title: 'Síncrona ou assíncrona',
          kind: 'conceito',
          body: [
            'Na replicação **assíncrona**, o primário confirma a escrita assim que grava localmente (5 ms) e copia depois. É rápida, mas se o primário morrer antes de copiar, as últimas escritas se **perdem**.',
            'Na **síncrona**, ele só confirma depois que ao menos uma réplica também gravou. Com uma réplica a 40 ms de distância, a escrita passa a levar cerca de 45 ms, mas nada confirmado é perdido.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Assíncrona',
              points: ['Confirma em ≈ 5 ms', 'Réplicas atrasadas (lag)', 'Pode perder as últimas escritas se o primário cair'],
              tone: 'orange',
            },
            right: {
              title: 'Síncrona',
              points: ['Confirma em ≈ 45 ms', 'Réplica sempre em dia', 'Nenhuma escrita confirmada se perde'],
              tone: 'violet',
            },
          },
        },
        {
          title: 'Failover: quando o primário cai',
          kind: 'exemplo',
          body: [
            'Se o primário falha, o sistema faz o **failover**: confirma que ele realmente caiu, escolhe a réplica **mais atualizada**, a **promove** a primário e redireciona as aplicações e as outras réplicas para ela.',
            'Com replicação assíncrona há risco de **perder** as últimas escritas que não tinham chegado. E é preciso evitar o "split brain": o primário antigo voltar e achar que ainda manda, deixando dois primários gravando.',
          ],
          visual: replFlow({
            nodes: [
              { id: 'app', label: 'Aplicação', kind: 'server', x: 10, y: 50 },
              { id: 'p', label: 'Primário (caiu)', kind: 'db', x: 46, y: 50 },
              { id: 'r1', label: 'Réplica 1 (nova primária)', kind: 'db', x: 84, y: 24 },
              { id: 'r2', label: 'Réplica 2', kind: 'db', x: 84, y: 76 },
            ],
            edges: [
              { from: 'app', to: 'p', dashed: true },
              { from: 'app', to: 'r1', label: 'novas escritas' },
              { from: 'r1', to: 'r2', label: 'replica' },
            ],
            activeNodes: ['app', 'r1', 'r2'],
            activeEdges: ['app>r1', 'r1>r2'],
            badges: [
              { node: 'p', text: 'fora do ar', tone: 'bad' },
              { node: 'r1', text: 'promovida', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'Ler o que acabei de escrever',
          kind: 'exemplo',
          body: [
            'O problema da Maria tem solução prática: a garantia **read-your-writes** ("ler o que escrevi"). A aplicação lê do **primário** por alguns segundos depois de uma escrita daquele usuário, ou acompanha a posição da replicação e só lê de réplicas que já a alcançaram.',
            'O resto do tráfego continua indo para as réplicas. Você ganha o melhor dos dois mundos, a um custo pequeno de lógica na aplicação.',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'De onde ler', 'Por quê'],
            rows: [
              ['Logo após uma escrita do próprio usuário', 'primário', 'garante ver o que gravou'],
              ['Catálogo de produtos, páginas públicas', 'réplicas', 'pequeno atraso é aceitável'],
              ['Relatórios pesados', 'réplica dedicada', 'não competir com o tráfego normal'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Sua vez: quantas réplicas',
          kind: 'pratica',
          body: [
            'O catálogo recebe 5.000 leituras por segundo. Cada réplica aguenta 2.000 leituras por segundo. Quantas réplicas, no mínimo, são necessárias para absorver essa carga?',
            'Lembre de arredondar **para cima**: meia réplica não existe.',
          ],
          visual: replFlow({
            activeNodes: ['r1', 'r2'],
            badges: [
              { node: 'r1', text: '2.000/s', tone: 'warn' },
              { node: 'r2', text: '2.000/s', tone: 'warn' },
              { node: 'app', text: '5.000 leituras/s', tone: 'info' },
            ],
          }),
          check: {
            type: 'numeric',
            prompt: 'Quantas réplicas (no mínimo) para 5.000 leituras/s, com 2.000/s por réplica?',
            answer: 3,
            unit: 'réplicas',
            explanation:
              '5.000 ÷ 2.000 = 2,5, que arredondado para cima dá 3. Com 2 réplicas a capacidade seria 4.000/s, abaixo da demanda. Na prática, some mais 1 para tolerar a queda de uma.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Primário + réplicas**: escritas no primário, leituras nas réplicas. Escala leitura e dá redundância. A replicação **assíncrona** é rápida mas tem lag e pode perder as últimas escritas; a **síncrona** é mais lenta e mais segura.',
            'No **failover**, promove-se a réplica mais atualizada. Para o usuário não estranhar o atraso, use read-your-writes. Mas o primário continua sendo gargalo de escrita: quando ele não aguenta, é hora de **dividir os dados** (sharding).',
          ],
          visual: replFlow({
            activeNodes: ['app', 'p', 'r1', 'r2'],
            activeEdges: ['app>p', 'p>r1', 'p>r2'],
            badges: [
              { node: 'p', text: 'gargalo de escrita', tone: 'warn' },
              { node: 'r1', text: 'escala leitura', tone: 'ok' },
              { node: 'r2', text: 'escala leitura', tone: 'ok' },
            ],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sd-sharding-hashing-consistente',
      title: 'Sharding e hashing consistente',
      minutes: 12,
      level: 'Avançado',
      summary: 'Dividir os dados entre máquinas para escalar escrita e como crescer o cluster sem embaralhar tudo.',
      objectives: [
        'Explicar por que replicar não escala escrita e o que o sharding resolve',
        'Comparar particionamento por faixa, por hash e por diretório',
        'Calcular o estrago de `hash mod N` ao adicionar um servidor',
        'Descrever o anel de hashing consistente e o papel dos nós virtuais',
      ],
      steps: [
        {
          title: 'O primário não aguenta mais',
          kind: 'problema',
          body: [
            'A tabela de eventos cresceu para **4 TB** e recebe **20 mil escritas por segundo**. Réplicas não ajudam: elas escalam leituras, e toda escrita ainda passa por um primário que já está no limite de disco e de CPU.',
            'Falta capacidade de escrita e de armazenamento. A saída é **dividir os dados** entre várias máquinas independentes, cada uma dona de uma fatia: o **sharding**.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'Aplicação', kind: 'server', x: 14, y: 50 },
              { id: 'db', label: 'Primário único (4 TB)', kind: 'db', x: 80, y: 50 },
            ],
            edges: [{ from: 'app', to: 'db', label: '20 mil escritas/s' }],
            activeNodes: ['app', 'db'],
            packets: [{ edge: 'app>db', label: 'escritas', color: 'coral' }],
            badges: [{ node: 'db', text: 'sem fôlego', tone: 'bad' }],
          },
        },
        {
          title: 'Sharding: uma fatia por máquina',
          kind: 'conceito',
          body: [
            'No **sharding**, cada máquina (um **shard**) guarda uma parte dos dados. Uma **chave de partição**, como o `user_id`, decide em qual shard cada linha mora.',
            'Se são 3 shards, cada um recebe cerca de um terço das escritas e guarda um terço dos dados. A capacidade de escrita **soma**. Cada shard pode, por sua vez, ter suas próprias réplicas.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Réplicas copiam os mesmos dados para ler mais. Shards dividem dados diferentes para escrever mais. Sistemas grandes usam os dois.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'Aplicação', kind: 'server', x: 10, y: 50 },
              { id: 'router', label: 'Roteador', kind: 'service', icon: 'split', x: 36, y: 50 },
              { id: 'sh0', label: 'Shard 0', kind: 'db', x: 80, y: 22 },
              { id: 'sh1', label: 'Shard 1', kind: 'db', x: 80, y: 50 },
              { id: 'sh2', label: 'Shard 2', kind: 'db', x: 80, y: 78 },
            ],
            edges: [
              { from: 'app', to: 'router' },
              { from: 'router', to: 'sh0' },
              { from: 'router', to: 'sh1' },
              { from: 'router', to: 'sh2' },
            ],
            activeNodes: ['app', 'router', 'sh0', 'sh1', 'sh2'],
            packets: [
              { edge: 'router>sh0', label: 'user 3', color: 'green' },
              { edge: 'router>sh1', label: 'user 7', color: 'violet' },
              { edge: 'router>sh2', label: 'user 5', color: 'orange' },
            ],
            badges: [
              { node: 'sh0', text: '≈ 6.700 escritas/s', tone: 'ok' },
              { node: 'sh1', text: '≈ 6.700 escritas/s', tone: 'ok' },
              { node: 'sh2', text: '≈ 6.700 escritas/s', tone: 'ok' },
            ],
          },
        },
        {
          title: 'Escolhendo a chave',
          kind: 'conceito',
          body: [
            'A chave de partição é a decisão mais importante e a mais difícil de desfazer. Por **faixa** (A–H, I–P, ...) é simples e permite buscas por intervalo, mas cria **hotspots**: se todo mundo acessa os dados de hoje, um shard só sofre.',
            'Por **hash** (`hash(user_id) mod N`) a distribuição é uniforme, mas perde-se a busca por intervalo. Há ainda o **diretório**, uma tabela que diz onde cada chave mora: flexível, porém é mais uma peça para manter.',
          ],
          visual: {
            type: 'table',
            columns: ['Estratégia', 'Vantagem', 'Risco'],
            rows: [
              ['Faixa', 'consultas por intervalo', 'hotspots (um shard sobrecarregado)'],
              ['Hash', 'distribuição uniforme', 'sem consulta por intervalo'],
              ['Diretório', 'flexibilidade total', 'peça extra, gargalo e ponto de falha'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'O problema do hash mod N',
          kind: 'problema',
          body: [
            'Com `shard = hash(id) mod 3`, tudo vai bem... até adicionar o 4º servidor. Agora é `mod 4`, e a maior parte das chaves muda de endereço. Por exemplo, as chaves 0 a 11: só 0, 1 e 2 continuam no mesmo shard; as outras 9 se mudam.',
            'Em geral, ao passar de N para N+1 servidores, a fração de chaves que **muda de lugar** é `N ÷ (N+1)`: 75% de 3 para 4 e 90% de 9 para 10. Mover tudo isso é uma migração enorme, e durante ela os caches ficam todos frios.',
          ],
          callout: {
            label: 'REPARE',
            text: 'O ideal seria mover só a parcela que o novo servidor vai assumir: 1 ÷ (N+1), ou seja, 25% e 10%.',
          },
          visual: {
            type: 'chart',
            kind: 'bar',
            yLabel: '% das chaves que mudam de servidor',
            categories: ['3 → 4 servidores', '9 → 10 servidores'],
            series: [
              { name: 'hash mod N', values: [75, 90], tone: 'coral' },
              { name: 'ideal (hashing consistente)', values: [25, 10], tone: 'green' },
            ],
          },
        },
        {
          title: 'O anel do hashing consistente',
          kind: 'conceito',
          body: [
            'No **hashing consistente**, tanto os servidores quanto as chaves são colocados num **anel** (aqui, 12 posições). Cada chave pertence ao **primeiro servidor encontrado andando no sentido horário** a partir da sua posição.',
            'Com os nós A (posição 2), B (6) e C (10): as posições 3 a 6 são do B, 7 a 10 do C, e 11, 0, 1 e 2 do A. Cada célula abaixo mostra o dono daquela posição.',
          ],
          visual: ring(antes, { A: 2, B: 6, C: 10 }, [], 'Anel de 12 posições: cada chave vai para o próximo nó no sentido horário.'),
        },
        {
          title: 'Adicionando um nó ao anel',
          kind: 'exemplo',
          body: [
            'Entra o nó **D**, na posição 8. Só as chaves das posições **7 e 8** passavam a C e agora vão para D. Todas as demais ficam onde estavam: apenas 2 de 12 posições se mexem, ou **1/6 das chaves**.',
            'Remover um nó é simétrico: só as chaves dele passam ao vizinho. Na prática, cada servidor aparece em vários pontos do anel (**nós virtuais**), o que distribui melhor a carga e espalha o impacto de uma entrada ou saída.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'No hashing consistente, mudar o número de servidores move só uma fração pequena das chaves, não quase todas.',
          },
          visual: ring(depois, { A: 2, B: 6, D: 8, C: 10 }, [7, 8], 'Em destaque, as posições que mudaram de dono (C → D). O resto não se mexeu.'),
        },
        {
          title: 'Sua vez: qual shard?',
          kind: 'pratica',
          body: [
            'Com shards, perguntas simples ficam mais caras. Consultas que **não** trazem a chave de partição precisam perguntar a todos os shards. Joins e transações entre shards diferentes são difíceis ou impossíveis.',
            'Por enquanto, treine o básico: com 4 shards e a regra `id mod 4`, onde cai o usuário 27?',
          ],
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: 'shards ← 4\nid ← 27\nshard ← id mod shards\nescreva shard',
            vars: [
              { name: 'shards', value: '4' },
              { name: 'id', value: '27' },
              { name: 'shard', value: '?' },
            ],
          },
          check: {
            type: 'output',
            prompt: 'O que o algoritmo escreve?',
            code: 'shards ← 4\nid ← 27\nshard ← id mod shards\nescreva shard',
            answer: '3',
            explanation: '27 = 6 × 4 + 3, então 27 mod 4 = 3: o usuário 27 mora no shard 3.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Sharding** divide os dados entre máquinas para escalar escrita e armazenamento. A **chave de partição** (faixa, hash ou diretório) é a decisão mais importante. `hash mod N` move quase tudo ao mudar N; o **hashing consistente** move só ~1/(N+1).',
            'O custo: consultas sem a chave viram "perguntar a todos", e joins e transações entre shards são difíceis. Só faça sharding quando índices, cache e réplicas já não bastarem. Agora a última peça da fase: o que acontece com a **consistência** quando os dados estão em muitas máquinas.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Ganha',
              points: ['Escrita escala somando shards', 'Armazenamento dividido', 'Falhas afetam só uma fatia'],
              tone: 'green',
            },
            right: {
              title: 'Paga',
              points: ['Consultas sem a chave ficam caras', 'Joins e transações entre shards', 'Reequilibrar dá trabalho'],
              tone: 'coral',
            },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 5 ============================ */
    {
      id: 'sd-cap-consistencia',
      title: 'CAP e consistência',
      minutes: 11,
      level: 'Avançado',
      summary: 'O que acontece quando a rede entre cópias falha: escolher entre consistência e disponibilidade.',
      objectives: [
        'Definir consistência, disponibilidade e tolerância a partição',
        'Explicar a escolha CP ou AP durante uma partição de rede',
        'Diferenciar consistência forte de consistência eventual',
        'Usar a regra de quórum W + R > N',
      ],
      steps: [
        {
          title: 'O cabo entre os datacenters',
          kind: 'problema',
          body: [
            'O banco tem uma cópia em São Paulo e outra em Recife. De repente, a ligação entre os dois datacenters cai, mas ambos continuam funcionando e recebendo usuários.',
            'João, em São Paulo, deposita R$ 100 na conta. Logo depois, Ana, em Recife, consulta o saldo. A cópia de Recife **não sabe** do depósito. O que o sistema deve fazer?',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'joao', label: 'João', kind: 'user', x: 10, y: 28 },
              { id: 'sp', label: 'Datacenter SP', kind: 'db', x: 38, y: 28 },
              { id: 're', label: 'Datacenter Recife', kind: 'db', x: 62, y: 72 },
              { id: 'ana', label: 'Ana', kind: 'user', x: 90, y: 72 },
            ],
            edges: [
              { from: 'joao', to: 'sp', label: 'deposita R$ 100' },
              { from: 'sp', to: 're', label: 'link caiu', dashed: true },
              { from: 're', to: 'ana', label: 'consulta saldo' },
            ],
            activeNodes: ['joao', 'sp', 're', 'ana'],
            badges: [
              { node: 'sp', text: 'saldo: 100', tone: 'ok' },
              { node: 're', text: 'saldo: 0 (velho)', tone: 'bad' },
            ],
          },
        },
        {
          title: 'Os três ingredientes',
          kind: 'conceito',
          body: [
            '**Consistência** (C): toda leitura vê a escrita mais recente, como se existisse uma cópia só. **Disponibilidade** (A): todo pedido a um nó saudável recebe uma resposta (não um erro). **Tolerância a partição** (P): o sistema continua funcionando mesmo quando a rede entre os nós falha.',
            'Em sistemas distribuídos a rede **vai** falhar de vez em quando. Então a partição não é uma opção: P você precisa ter.',
          ],
          visual: {
            type: 'table',
            columns: ['Propriedade', 'Pergunta que responde'],
            rows: [
              ['C: consistência', 'A leitura mostra a escrita mais recente?'],
              ['A: disponibilidade', 'Todo pedido recebe uma resposta?'],
              ['P: tolerância a partição', 'Funciona com a rede entre os nós cortada?'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'O teorema CAP',
          kind: 'conceito',
          body: [
            'O teorema CAP diz: durante uma **partição**, você só pode garantir **uma** entre consistência e disponibilidade. Ana precisa de uma resposta, e a única cópia que ela alcança está desatualizada.',
            'Há duas saídas. Responder com o saldo velho (**disponível**, mas inconsistente) ou **recusar** a consulta até o link voltar (**consistente**, mas indisponível para ela).',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'CAP não é "escolha 2 de 3". É: quando a rede falha, escolha entre responder (A) e responder certo (C). Sem partição, dá para ter os dois.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'CP: consistência',
              points: ['Recusa ou espera a rede voltar', 'Nunca devolve dado velho', 'Mais erros durante a falha'],
              tone: 'violet',
            },
            right: {
              title: 'AP: disponibilidade',
              points: ['Sempre responde', 'Pode devolver dado velho', 'Reconcilia as cópias depois'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'Qual escolher, na prática',
          kind: 'exemplo',
          body: [
            'A escolha depende do **custo do erro**. Num saldo bancário ou na reserva do último assento de um voo, um dado velho causa prejuízo real: melhor recusar do que errar (**CP**).',
            'Num contador de curtidas, no carrinho de compras ou numa timeline, ver o valor antigo por alguns segundos não machuca ninguém, mas ficar fora do ar sim (**AP**).',
          ],
          visual: {
            type: 'table',
            columns: ['Caso', 'Dado velho custa...', 'Escolha'],
            rows: [
              ['Saldo / transferência', 'dinheiro', 'CP'],
              ['Reserva de assento', 'venda duplicada', 'CP'],
              ['Contador de curtidas', 'quase nada', 'AP'],
              ['Carrinho de compras', 'pouco (reconcilia)', 'AP'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Consistência forte e eventual',
          kind: 'conceito',
          body: [
            'Na **consistência forte**, depois que uma escrita é confirmada, toda leitura a enxerga. Na **eventual**, se ninguém escrever mais, as cópias **convergem** para o mesmo valor depois de um tempo, mas leituras no intervalo podem ver o passado.',
            'No exemplo ao lado, uma escrita em t=0 chega às cópias em momentos diferentes. Quem lê antes do fim da propagação vê o valor antigo; depois de ~300 ms, todos concordam.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            lanes: [
              { label: 'Nó A (escrita)', segments: [{ start: 0, end: 5, label: 'v2', tone: 'green' }] },
              { label: 'Nó B', segments: [{ start: 5, end: 60, label: 'propaga', tone: 'violet' }] },
              { label: 'Nó C', segments: [{ start: 5, end: 300, label: 'propaga', tone: 'orange' }] },
              { label: 'Leitor', segments: [{ start: 150, end: 160, label: 'lê C: v1 (velho)', tone: 'coral' }] },
            ],
          },
        },
        {
          title: 'Quóruns: ajustando o botão',
          kind: 'exemplo',
          body: [
            'Bancos como Cassandra deixam você ajustar o equilíbrio. Com **N** cópias, uma escrita só é confirmada quando **W** delas gravaram, e uma leitura consulta **R** cópias. Se **W + R > N**, os conjuntos sempre se cruzam: a leitura enxerga ao menos uma cópia com a escrita mais recente.',
            'Com N=3: W=2 e R=2 dá 4 > 3, consistente. W=1 e R=1 dá 2 ≤ 3, rápido, mas pode ler velho. Mais W deixa a escrita mais lenta; mais R deixa a leitura mais lenta.',
          ],
          visual: {
            type: 'table',
            columns: ['N', 'W', 'R', 'W + R', 'Leitura vê a última escrita?'],
            rows: [
              ['3', '1', '1', '2', 'não garantido'],
              ['3', '2', '2', '4', 'sim'],
              ['3', '3', '1', '4', 'sim'],
              ['5', '2', '2', '4', 'não garantido'],
              ['5', '3', '3', '6', 'sim'],
            ],
            highlightCols: [3],
            highlightRows: [1, 2, 4],
          },
        },
        {
          title: 'Sua vez: o dado velho dói?',
          kind: 'pratica',
          body: [
            'Para cada sistema, pergunte: se uma leitura devolver o valor de alguns segundos atrás, quanto isso custa? Se o custo for baixo, uma escolha **AP** (sempre responder) é aceitável.',
            'Marque os sistemas em que a consistência eventual é aceitável.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Dado velho machuca', points: ['Saldo da conta', 'Estoque da última unidade', 'Assento de voo'], tone: 'coral' },
            right: { title: 'Dado velho tolerável', points: ['Curtidas', 'Carrinho', 'Visualizações de vídeo'], tone: 'green' },
          },
          check: {
            type: 'multi',
            prompt: 'Em quais sistemas a consistência eventual é aceitável?',
            options: [
              'Contador de curtidas de uma publicação',
              'Saldo de conta durante uma transferência',
              'Carrinho de compras (com reconciliação depois)',
              'Reserva do último assento de um voo',
            ],
            answers: [0, 2],
            explanation:
              'Curtidas e carrinho toleram segundos de atraso e conseguem reconciliar. Saldo e assento único exigem o valor correto sempre, para não perder dinheiro nem vender duas vezes.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Quando a rede entre cópias falha (**partição**), é preciso escolher entre **consistência** (recusar ou esperar) e **disponibilidade** (responder, talvez com dado velho). A escolha depende do **custo do erro**.',
            'Consistência **forte** vê sempre o mais recente; **eventual** converge com o tempo. Quóruns (`W + R > N`) ajustam o botão. Fase concluída: hora do **desafio** sobre dados.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'CP (consistente)', points: ['Bancos, reservas, estoque', 'Erro ou espera na partição'], tone: 'violet' },
            right: { title: 'AP (disponível)', points: ['Curtidas, carrinho, feed', 'Dado velho na partição, converge depois'], tone: 'orange' },
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: dados em escala',
    intro:
      'Dez questões sobre bancos relacionais e NoSQL, índices, replicação, sharding e CAP. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt:
          'Um sistema transfere dinheiro entre contas: o débito e o crédito precisam acontecer juntos ou nenhum. Qual característica pesa mais a favor de um banco relacional?',
        options: [
          'Esquema flexível por documento',
          'Facilidade de adicionar nós ao cluster',
          'Armazenamento barato de arquivos grandes',
          'Transações ACID (tudo ou nada)',
        ],
        answer: 3,
        explanation:
          'A atomicidade garante que, se algo falhar entre o débito e o crédito, ambos são desfeitos. Flexibilidade de esquema e escala ajudam em outros problemas, não neste.',
      },
      {
        type: 'multi',
        prompt: 'Em quais situações um índice (árvore B) tende a **ajudar**?',
        options: [
          '`WHERE cliente_id = 42` numa tabela de 50 milhões de linhas, com índice em `cliente_id`',
          '`WHERE ativo = true`, quando 99% das linhas são ativas',
          '`ORDER BY criado_em DESC LIMIT 10` com índice em `criado_em`',
          '`WHERE LOWER(email) = \'ana@x.com\'` com índice comum em `email`',
        ],
        answers: [0, 2],
        explanation:
          'O índice brilha em filtros seletivos e em ordenações que ele já entrega prontas. Com 99% de linhas iguais, ele quase não filtra; e aplicar uma função (LOWER) na coluna impede o uso do índice comum.',
      },
      {
        type: 'numeric',
        prompt:
          'Com `hash(id) mod N`, quantos por cento das chaves mudam de servidor ao passar de **4 para 5** servidores?',
        answer: 80,
        tolerancePercent: 2,
        unit: '%',
        explanation:
          'Uma chave só fica no lugar se `k mod 4 = k mod 5`. A cada ciclo de 20 chaves, apenas 4 (as de 0 a 3) ficam: 20%. Logo, 80% mudam de lugar. Em geral é N ÷ (N+1) = 4 ÷ 5.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem os passos de um failover de banco depois da queda do primário.',
        items: [
          'O primário para de responder aos health checks',
          'O orquestrador confirma a falha com várias verificações',
          'Escolhe-se a réplica mais atualizada',
          'A réplica é promovida a novo primário',
          'Aplicações e demais réplicas passam a apontar para o novo primário',
        ],
        explanation:
          'Primeiro se detecta e confirma a falha (para não promover à toa), depois se escolhe a réplica com mais dados, promove-se e só então se redireciona o tráfego. Promover sem confirmar pode criar dois primários (split brain).',
      },
      {
        type: 'mcq',
        prompt:
          'Um usuário publica um comentário e, ao recarregar, ele não aparece. A aplicação lê de uma réplica assíncrona. Qual é a correção de menor custo?',
        options: [
          'Ler do primário por alguns segundos após uma escrita do próprio usuário',
          'Desligar a replicação',
          'Adicionar mais réplicas',
          'Trocar o banco por um NoSQL',
        ],
        answer: 0,
        explanation:
          'É o read-your-writes: logo depois de gravar, o usuário lê do primário, que já tem o dado. O restante do tráfego continua nas réplicas. Mais réplicas ou outro banco não eliminam o atraso de replicação.',
      },
      {
        type: 'numeric',
        prompt:
          'O catálogo recebe 12.000 leituras por segundo e cada réplica aguenta 2.500 por segundo. Quantas réplicas são necessárias, no mínimo?',
        answer: 5,
        unit: 'réplicas',
        explanation: '12.000 ÷ 2.500 = 4,8, arredondando para cima dá 5. Quatro réplicas só dariam 10.000 leituras/s.',
      },
      {
        type: 'output',
        prompt:
          'Um anel de hashing consistente tem 12 posições (0 a 11). Os nós estão em A=2, B=6 e C=10. Cada chave pertence ao primeiro nó encontrado andando no sentido horário (posição igual ou maior, dando a volta). Qual nó guarda a chave na posição 7?',
        code: 'nos ← A:2, B:6, C:10\nchave ← 7\ndono ← primeiro nó com posição ≥ chave\nescreva dono',
        answer: 'C',
        explanation:
          'A partir da posição 7, o primeiro nó à frente é o C, na posição 10 (o B, em 6, já ficou para trás). Se a chave fosse 11, daria a volta e pertenceria ao A.',
      },
      {
        type: 'bugline',
        prompt:
          'A consulta abaixo filtra por cliente e ordena por data, mas continua lenta mesmo com índice. Em qual linha está o bug?',
        code: 'CREATE INDEX idx_pedidos ON pedidos (criado_em, cliente_id);\nSELECT * FROM pedidos\n WHERE cliente_id = 42\n ORDER BY criado_em DESC\n LIMIT 10;',
        answer: 1,
        explanation:
          'A ordem das colunas no índice composto está invertida. O filtro é por `cliente_id`, que precisa ser a **primeira** coluna (prefixo à esquerda). O correto é `(cliente_id, criado_em)`, que filtra pelo cliente e já entrega ordenado por data.',
      },
      {
        type: 'mcq',
        prompt:
          'Um sistema de reservas de assentos nunca pode vender o mesmo assento duas vezes. Se a rede entre dois datacenters falhar, qual escolha do teorema CAP ele deve fazer?',
        options: [
          'AP: aceitar reservas nos dois lados e reconciliar depois',
          'Desligar um dos datacenters para sempre',
          'CP: recusar ou adiar reservas no lado sem quórum até a rede voltar',
          'Ignorar a partição e continuar normalmente',
        ],
        answer: 2,
        explanation:
          'Aceitar reservas nos dois lados poderia vender o mesmo assento duas vezes. Recusar temporariamente (CP) sacrifica disponibilidade para proteger a consistência, que aqui custa mais caro do que um erro temporário.',
      },
      {
        type: 'numeric',
        prompt:
          'Um banco tem N = 5 cópias e escritas confirmadas por W = 3 cópias. Qual é o **menor** R que garante que a leitura enxergue a última escrita (W + R > N)?',
        answer: 3,
        unit: 'cópias lidas',
        explanation: 'Precisamos de 3 + R > 5, ou seja, R > 2. O menor inteiro é R = 3. Com R = 2, 3 + 2 = 5 não é maior que 5, e a leitura poderia cair só em cópias sem a escrita.',
      },
    ],
  },
};
