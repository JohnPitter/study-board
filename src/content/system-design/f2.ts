import type { FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Cluster com balanceador e até três servidores (mesmos ids entre passos para animar). */
const cluster = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'users', label: 'Usuários', kind: 'user', x: 10, y: 50 },
    { id: 'lb', label: 'Balanceador', kind: 'service', icon: 'split', x: 36, y: 50 },
    { id: 's1', label: 'Servidor 1', kind: 'server', x: 78, y: 22 },
    { id: 's2', label: 'Servidor 2', kind: 'server', x: 78, y: 50 },
    { id: 's3', label: 'Servidor 3', kind: 'server', x: 78, y: 78 },
  ],
  edges: [
    { from: 'users', to: 'lb' },
    { from: 'lb', to: 's1' },
    { from: 'lb', to: 's2' },
    { from: 'lb', to: 's3' },
  ],
  ...over,
});

/** Aplicação, cache e banco (cache-aside). */
const cacheFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'user', label: 'Usuário', kind: 'user', x: 10, y: 50 },
    { id: 'app', label: 'Aplicação', kind: 'server', x: 38, y: 50 },
    { id: 'cache', label: 'Cache (Redis)', kind: 'cache', x: 78, y: 22 },
    { id: 'db', label: 'Banco', kind: 'db', x: 78, y: 78 },
  ],
  edges: [
    { from: 'user', to: 'app' },
    { from: 'app', to: 'cache', label: '1. ler' },
    { from: 'app', to: 'db', label: '2. se faltar' },
  ],
  ...over,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'system-design-f2',
  title: 'Escala',
  summary: 'Escala vertical e horizontal, balanceadores de carga, cache e CDN.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sd-escala-vertical-horizontal',
      title: 'Escala vertical vs horizontal',
      minutes: 9,
      level: 'Iniciante',
      summary: 'Duas formas de crescer: uma máquina maior ou mais máquinas. Quando cada uma faz sentido.',
      objectives: [
        'Diferenciar escalar para cima (vertical) e para os lados (horizontal)',
        'Reconhecer o teto, o custo e o ponto único de falha da escala vertical',
        'Explicar por que a escala horizontal exige um balanceador',
        'Escolher a estratégia certa para um cenário concreto',
      ],
      steps: [
        {
          title: 'A loja caiu na Black Friday',
          kind: 'problema',
          body: [
            'A loja roda num único servidor. Na Black Friday o tráfego triplica, a CPU chega a **98%** e as páginas começam a dar timeout. Os pedidos formam fila e muita gente desiste.',
            'Há duas respostas clássicas para "não aguenta mais": **comprar uma máquina maior** ou **comprar mais máquinas**. Parecem a mesma coisa, mas levam a arquiteturas bem diferentes.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'users', label: 'Usuários', kind: 'user', x: 12, y: 50 },
              { id: 's2', label: 'Servidor único', kind: 'server', x: 78, y: 50 },
            ],
            edges: [{ from: 'users', to: 's2', label: '3× o tráfego' }],
            activeNodes: ['users', 's2'],
            packets: [{ edge: 'users>s2', label: 'req', color: 'coral' }],
            badges: [{ node: 's2', text: 'CPU 98%', tone: 'bad' }],
          },
        },
        {
          title: 'Escala vertical: uma máquina maior',
          kind: 'conceito',
          body: [
            '**Escalar verticalmente** (scale up) é trocar o servidor por um mais potente: de 8 para 32 núcleos, de 32 para 256 GB de memória. A aplicação nem percebe: o código e a arquitetura continuam iguais.',
            'É a solução mais simples e, no começo, muitas vezes a **melhor**: nada de balanceador, nada de coordenar máquinas.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Vertical = mais potência em uma máquina. Simples de fazer, mas tem um limite e continua sendo uma máquina só.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'users', label: 'Usuários', kind: 'user', x: 12, y: 50 },
              { id: 's2', label: 'Servidor 32 núcleos', kind: 'server', x: 78, y: 50 },
            ],
            edges: [{ from: 'users', to: 's2' }],
            activeNodes: ['users', 's2'],
            packets: [{ edge: 'users>s2', label: 'req', color: 'green' }],
            badges: [{ node: 's2', text: 'CPU 30%', tone: 'ok' }],
          },
        },
        {
          title: 'Escala horizontal: mais máquinas',
          kind: 'conceito',
          body: [
            '**Escalar horizontalmente** (scale out) é colocar várias máquinas iguais para dividir o trabalho. Cada uma recebe uma fatia dos pedidos.',
            'Para isso existe uma peça nova: o **balanceador de carga**, que decide para qual servidor cada requisição vai. Sem ele, os usuários não saberiam qual máquina procurar.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Escala horizontal tem custo de complexidade: agora há uma peça extra na frente e a aplicação precisa funcionar bem em várias cópias ao mesmo tempo.',
          },
          visual: cluster({
            activeNodes: ['users', 'lb', 's1', 's2', 's3'],
            activeEdges: ['users>lb', 'lb>s1', 'lb>s2', 'lb>s3'],
            packets: [
              { edge: 'lb>s1', label: 'req', color: 'green' },
              { edge: 'lb>s2', label: 'req', color: 'green' },
              { edge: 'lb>s3', label: 'req', color: 'green' },
            ],
            badges: [
              { node: 's1', text: 'CPU 33%', tone: 'ok' },
              { node: 's2', text: 'CPU 33%', tone: 'ok' },
              { node: 's3', text: 'CPU 33%', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'A conta: custo e teto',
          kind: 'exemplo',
          body: [
            'Máquinas grandes cobram caro: dobrar os núcleos costuma **mais que dobrar** o preço, e existe um teto, porque a maior máquina disponível é a que você tem. Quando acaba, acabou.',
            'Na escala horizontal o custo cresce quase em linha reta: 4 máquinas de 4 núcleos custam R$ 400, contra R$ 480 de uma única máquina de 16. Você troca preço por complexidade.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'núcleos totais',
            yLabel: 'custo mensal (R$)',
            series: [
              {
                name: 'vertical (1 máquina)',
                tone: 'coral',
                points: [
                  [4, 100],
                  [8, 220],
                  [16, 480],
                  [32, 1100],
                ],
              },
              {
                name: 'horizontal (N × 4 núcleos)',
                tone: 'green',
                points: [
                  [4, 100],
                  [8, 200],
                  [16, 400],
                  [32, 800],
                ],
              },
            ],
          },
        },
        {
          title: 'E se uma máquina cair?',
          kind: 'exemplo',
          body: [
            'Com um servidor só, qualquer falha derruba **100%** do sistema: é um **ponto único de falha**. Até para trocar para uma máquina maior você precisa de uma janela de manutenção.',
            'Com três servidores atrás de um balanceador, se um cai, os outros dois seguem atendendo. Você perde um terço da capacidade, não o site inteiro.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Horizontal dá, de brinde, tolerância a falhas. Vertical, sozinha, não dá.',
          },
          visual: cluster({
            activeNodes: ['users', 'lb', 's1', 's3'],
            activeEdges: ['users>lb', 'lb>s1', 'lb>s3'],
            packets: [
              { edge: 'lb>s1', label: 'req', color: 'green' },
              { edge: 'lb>s3', label: 'req', color: 'green' },
            ],
            badges: [
              { node: 's2', text: 'caiu', tone: 'bad' },
              { node: 's1', text: 'assumiu a carga', tone: 'warn' },
              { node: 's3', text: 'assumiu a carga', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'Sua vez: qual escolher?',
          kind: 'pratica',
          body: [
            'Seu serviço roda numa instância pequena com 90% de CPU. O tráfego deve dobrar em um mês e o negócio exige que o site continue no ar mesmo se uma máquina falhar.',
            'Compare as duas opções e escolha. Lembre: a regra não é "horizontal é sempre melhor", é casar a solução com os requisitos.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Vertical',
              points: ['Simples: sem balanceador', 'Teto de hardware', 'Preço sobe mais que o ganho', 'Máquina única = ponto único de falha'],
              tone: 'coral',
            },
            right: {
              title: 'Horizontal',
              points: ['Cresce adicionando máquinas', 'Tolera falha de uma instância', 'Custo quase linear', 'Exige balanceador e app sem estado'],
              tone: 'green',
            },
          },
          check: {
            type: 'mcq',
            prompt: 'Qual abordagem atende melhor ao cenário (dobrar o tráfego e tolerar a queda de uma máquina)?',
            options: [
              'Trocar por uma única máquina com o dobro de núcleos',
              'Manter a instância e aumentar o timeout das requisições',
              'Colocar duas ou mais instâncias atrás de um balanceador',
              'Reiniciar o servidor todo dia à noite',
            ],
            answer: 2,
            explanation:
              'Só várias instâncias atrás de um balanceador resolvem os dois requisitos: capacidade extra e continuidade se uma cair. Uma máquina maior continua sendo ponto único de falha.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Vertical** (scale up): máquina maior, simples, mas com teto, custo crescente e ponto único de falha. **Horizontal** (scale out): mais máquinas, custo quase linear e tolerância a falhas, ao preço de balanceador e de uma aplicação que roda bem em várias cópias.',
            'Na prática: comece simples (vertical) e planeje o caminho para o horizontal antes de precisar. Nas próximas lições você monta as peças desse caminho: balanceador, serviços sem estado e cache.',
          ],
          visual: {
            type: 'table',
            columns: ['Critério', 'Vertical', 'Horizontal'],
            rows: [
              ['Complexidade', 'baixa', 'maior (balanceador, estado)'],
              ['Teto', 'maior máquina existente', 'praticamente nenhum'],
              ['Custo', 'cresce mais que o ganho', 'quase linear'],
              ['Falha de uma máquina', 'derruba tudo', 'perde só uma fatia'],
            ],
            highlightCols: [2],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sd-balanceamento-de-carga',
      title: 'Balanceamento de carga',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Como o balanceador reparte requisições, escolhe o servidor e tira do ar quem está doente.',
      objectives: [
        'Explicar o papel do balanceador de carga e a diferença entre L4 e L7',
        'Comparar round robin, menos conexões e hash',
        'Entender por que pedidos de custos diferentes desequilibram o round robin',
        'Descrever health checks e o risco de o próprio balanceador ser ponto único de falha',
      ],
      steps: [
        {
          title: 'Três servidores, um sofrendo',
          kind: 'problema',
          body: [
            'A loja agora tem três servidores, mas o DNS aponta só para o primeiro. Ele está a 100% de CPU enquanto os outros dois ficam parados, comendo orçamento sem trabalhar.',
            'Ter mais máquinas não adianta se o tráfego não é **distribuído**. Alguém precisa ficar na porta, olhar cada pedido e escolher um servidor.',
          ],
          visual: cluster({
            nodes: [
              { id: 'users', label: 'Usuários', kind: 'user', x: 10, y: 50 },
              { id: 'lb', label: 'DNS fixo', kind: 'service', icon: 'globe', x: 36, y: 50 },
              { id: 's1', label: 'Servidor 1', kind: 'server', x: 78, y: 22 },
              { id: 's2', label: 'Servidor 2', kind: 'server', x: 78, y: 50 },
              { id: 's3', label: 'Servidor 3', kind: 'server', x: 78, y: 78 },
            ],
            activeNodes: ['users', 'lb', 's1'],
            activeEdges: ['users>lb', 'lb>s1'],
            packets: [{ edge: 'lb>s1', label: 'tudo aqui', color: 'coral' }],
            badges: [
              { node: 's1', text: 'CPU 100%', tone: 'bad' },
              { node: 's2', text: 'ocioso', tone: 'info' },
              { node: 's3', text: 'ocioso', tone: 'info' },
            ],
          }),
        },
        {
          title: 'O balanceador de carga',
          kind: 'conceito',
          body: [
            'O **balanceador de carga** (load balancer) é a porta de entrada: recebe todas as requisições e as encaminha para um servidor saudável. Para o usuário, existe um único endereço.',
            'Há dois níveis. O **L4** olha só IP e porta (rápido, não entende HTTP). O **L7** lê a requisição HTTP e pode decidir pela URL, cabeçalho ou cookie: `/api` vai para um grupo de servidores, `/imagens` para outro.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'L4 é mais rápido; L7 é mais esperto. A maioria dos sistemas web usa L7 na borda por causa do roteamento por caminho.',
          },
          visual: cluster({
            activeNodes: ['users', 'lb', 's1', 's2', 's3'],
            activeEdges: ['users>lb', 'lb>s1', 'lb>s2', 'lb>s3'],
            packets: [
              { edge: 'lb>s1', label: 'req 1', color: 'green' },
              { edge: 'lb>s2', label: 'req 2', color: 'green' },
              { edge: 'lb>s3', label: 'req 3', color: 'green' },
            ],
            badges: [{ node: 'lb', text: 'um endereço só', tone: 'info' }],
          }),
        },
        {
          title: 'Algoritmos de distribuição',
          kind: 'conceito',
          body: [
            'Como escolher o servidor? Há algoritmos clássicos, cada um com seu ponto forte. O mais simples é o **round robin**: um para cada, em rodízio.',
            'Quando os servidores ou os pedidos são desiguais, entram o **peso** (máquina maior recebe mais) e **menos conexões ativas**. Já o **hash** do IP ou do usuário manda o mesmo cliente sempre ao mesmo servidor.',
          ],
          visual: {
            type: 'table',
            columns: ['Algoritmo', 'Como escolhe', 'Bom para'],
            rows: [
              ['Round robin', 'um de cada vez, em rodízio', 'pedidos parecidos'],
              ['Round robin com peso', 'rodízio proporcional à capacidade', 'máquinas diferentes'],
              ['Menos conexões', 'quem tem menos pedidos em andamento', 'pedidos de custo variável'],
              ['Hash de IP/usuário', 'mesma entrada, mesmo servidor', 'afinidade e cache local'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Quando o rodízio falha',
          kind: 'exemplo',
          body: [
            'Imagine dois servidores e pedidos alternando entre **pesados** (800 ms, como gerar um relatório) e **leves** (100 ms). No rodízio, o servidor 1 recebe todos os pesados e o 2 todos os leves.',
            'Em 3 rodadas o servidor 1 trabalha por 2.400 ms, enquanto o 2 termina em 300 ms. A carga está "igual" em número de pedidos, mas **muito desigual em trabalho**.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Com menos conexões ativas, o servidor 1 (ocupado com um pedido pesado) deixaria de receber novos, e o 2 pegaria os seguintes. Contar pedidos não é o mesmo que contar trabalho.',
          },
          visual: {
            type: 'timeline',
            unit: 'ms',
            lanes: [
              {
                label: 'Servidor 1',
                segments: [
                  { start: 0, end: 800, label: 'pesado', tone: 'coral' },
                  { start: 800, end: 1600, label: 'pesado', tone: 'coral' },
                  { start: 1600, end: 2400, label: 'pesado', tone: 'coral' },
                ],
              },
              {
                label: 'Servidor 2',
                segments: [
                  { start: 0, end: 100, label: 'leve', tone: 'green' },
                  { start: 100, end: 200, label: 'leve', tone: 'green' },
                  { start: 200, end: 300, label: 'leve', tone: 'green' },
                ],
              },
            ],
          },
        },
        {
          title: 'Health checks',
          kind: 'conceito',
          body: [
            'Servidores quebram. O balanceador faz **health checks**: a cada poucos segundos chama uma rota como `/health`. Se o servidor falha algumas vezes seguidas, é **retirado do rodízio** até voltar a responder.',
            'Sem isso, o balanceador continuaria mandando um terço dos usuários para uma máquina morta, e um terço das requisições daria erro.',
          ],
          visual: cluster({
            activeNodes: ['users', 'lb', 's1', 's3'],
            activeEdges: ['users>lb', 'lb>s1', 'lb>s3'],
            packets: [
              { edge: 'lb>s1', label: 'req', color: 'green' },
              { edge: 'lb>s3', label: 'req', color: 'green' },
            ],
            badges: [
              { node: 's2', text: 'falhou /health', tone: 'bad' },
              { node: 'lb', text: 'tirou s2 do rodízio', tone: 'warn' },
            ],
          }),
          check: {
            type: 'mcq',
            prompt: 'O que o balanceador faz quando um servidor falha no health check?',
            options: [
              'Desliga todos os outros servidores por segurança',
              'Para de enviar pedidos a ele até voltar a passar no teste',
              'Manda o dobro de pedidos para ele, para testá-lo',
              'Pede ao usuário que tente de novo mais tarde',
            ],
            answer: 1,
            explanation:
              'O servidor doente sai do rodízio e os demais absorvem a carga. Quando voltar a responder `/health`, ele é recolocado.',
          },
        },
        {
          title: 'E o balanceador também cai?',
          kind: 'problema',
          body: [
            'Colocamos uma peça única na frente de tudo. Se ela cair, o site inteiro cai, mesmo com 20 servidores saudáveis. O balanceador virou o novo **ponto único de falha**.',
            'A solução é a mesma de sempre: **redundância**. Dois balanceadores (um ativo e outro de espera, ou ambos ativos) compartilham um endereço virtual; se um falha, o outro assume em segundos. Provedores de nuvem já entregam isso como serviço.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Toda peça única na frente do sistema merece a pergunta: e se ela cair? A resposta costuma ser duplicar.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'users', label: 'Usuários', kind: 'user', x: 10, y: 50 },
              { id: 'lb1', label: 'Balanceador A', kind: 'service', icon: 'split', x: 40, y: 28 },
              { id: 'lb2', label: 'Balanceador B', kind: 'service', icon: 'split', x: 40, y: 72 },
              { id: 'apps', label: 'Servidores', kind: 'server', x: 82, y: 50 },
            ],
            edges: [
              { from: 'users', to: 'lb1', label: 'IP virtual' },
              { from: 'users', to: 'lb2', dashed: true },
              { from: 'lb1', to: 'apps' },
              { from: 'lb2', to: 'apps', dashed: true },
            ],
            activeNodes: ['users', 'lb1', 'apps'],
            activeEdges: ['users>lb1', 'lb1>apps'],
            badges: [
              { node: 'lb1', text: 'ativo', tone: 'ok' },
              { node: 'lb2', text: 'em espera', tone: 'info' },
            ],
          },
        },
        {
          title: 'Sua vez: a conta depois da falha',
          kind: 'pratica',
          body: [
            'Três servidores atendem até 400 req/s cada (1.200 no total). O pico é de 700 req/s, bem folgado. Um servidor quebra e o balanceador o retira do rodízio.',
            'Os dois restantes precisam absorver os 700 req/s. Capacidade restante: `2 × 400 = 800 req/s`.',
          ],
          visual: cluster({
            activeNodes: ['users', 'lb', 's1', 's3'],
            activeEdges: ['users>lb', 'lb>s1', 'lb>s3'],
            badges: [
              { node: 's2', text: 'fora', tone: 'bad' },
              { node: 's1', text: '350 req/s', tone: 'warn' },
              { node: 's3', text: '350 req/s', tone: 'warn' },
            ],
          }),
          check: {
            type: 'numeric',
            prompt: 'Depois da falha, que **porcentagem** da capacidade restante (800 req/s) está sendo usada com o pico de 700 req/s?',
            answer: 87.5,
            tolerancePercent: 2,
            unit: '%',
            explanation:
              '700 ÷ 800 = 0,875, ou 87,5%. Funciona, mas sem folga: por isso se planeja N+1 e se usa autoscaling para repor a máquina perdida.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'O **balanceador** reparte as requisições entre servidores. L4 olha IP e porta; L7 entende HTTP. **Round robin** é simples, **menos conexões** lida melhor com pedidos desiguais e **hash** dá afinidade.',
            '**Health checks** retiram servidores doentes do rodízio, e o próprio balanceador precisa ser redundante. Falta um detalhe importante: o que acontece com o carrinho do usuário se o próximo pedido cair em outro servidor? É a próxima lição.',
          ],
          visual: cluster({
            activeNodes: ['users', 'lb', 's1', 's2', 's3'],
            activeEdges: ['users>lb', 'lb>s1', 'lb>s2', 'lb>s3'],
            badges: [
              { node: 'lb', text: 'distribui + verifica', tone: 'ok' },
              { node: 's1', text: 'saudável', tone: 'ok' },
              { node: 's2', text: 'saudável', tone: 'ok' },
              { node: 's3', text: 'saudável', tone: 'ok' },
            ],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sd-servicos-sem-estado',
      title: 'Serviços sem estado',
      minutes: 9,
      level: 'Intermediário',
      summary: 'Por que servidores que não guardam sessão local são fáceis de multiplicar e substituir.',
      objectives: [
        'Definir estado e distinguir serviço com e sem estado',
        'Reconhecer o bug do "login que some" ao escalar horizontalmente',
        'Comparar sticky sessions, armazenamento compartilhado e tokens',
        'Relacionar serviços sem estado com autoscaling',
      ],
      steps: [
        {
          title: 'O carrinho sumiu',
          kind: 'problema',
          body: [
            'Depois de colocar três servidores atrás do balanceador, os clientes começaram a reclamar: "adicionei um item, atualizei a página e o carrinho esvaziou" e "o site me pede login toda hora".',
            'O código não mudou. O que mudou foi que o próximo pedido do usuário agora pode cair em **outro servidor**, que nunca ouviu falar dele.',
          ],
          visual: cluster({
            nodes: [
              { id: 'users', label: 'Maria', kind: 'user', x: 10, y: 50 },
              { id: 'lb', label: 'Balanceador', kind: 'service', icon: 'split', x: 36, y: 50 },
              { id: 's1', label: 'Servidor 1', kind: 'server', x: 78, y: 28 },
              { id: 's2', label: 'Servidor 2', kind: 'server', x: 78, y: 72 },
            ],
            edges: [
              { from: 'users', to: 'lb' },
              { from: 'lb', to: 's1', label: '1º pedido' },
              { from: 'lb', to: 's2', label: '2º pedido' },
            ],
            activeNodes: ['users', 'lb', 's1', 's2'],
            packets: [{ edge: 'lb>s2', label: 'cadê o carrinho?', color: 'coral' }],
            badges: [
              { node: 's1', text: 'sabe: carrinho com 2 itens', tone: 'ok' },
              { node: 's2', text: 'não sabe de nada', tone: 'bad' },
            ],
          }),
        },
        {
          title: 'O que é estado',
          kind: 'conceito',
          body: [
            '**Estado** é qualquer informação que o servidor guarda **entre** uma requisição e outra: sessão de login, carrinho, arquivo enviado e salvo em disco local, contador em memória.',
            'Um serviço **com estado** depende disso para responder certo. Um serviço **sem estado** (stateless) trata cada requisição só com o que veio nela mais o que consulta em um armazenamento externo. Qualquer cópia consegue atender qualquer pedido.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Servidor sem estado é intercambiável: dá para criar, matar e multiplicar cópias sem se preocupar com o que cada uma "lembra".',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Com estado (local)',
              points: ['Sessão na memória do servidor', 'Pedido precisa voltar ao mesmo servidor', 'Se a máquina cai, perde a sessão', 'Difícil de multiplicar'],
              tone: 'coral',
            },
            right: {
              title: 'Sem estado',
              points: ['Estado fora do servidor', 'Qualquer cópia atende qualquer pedido', 'Máquina que cai é só substituída', 'Fácil de multiplicar'],
              tone: 'green',
            },
          },
        },
        {
          title: 'Saída 1: sticky sessions',
          kind: 'exemplo',
          body: [
            'O remendo rápido: configurar o balanceador para **sempre mandar o mesmo usuário ao mesmo servidor** (afinidade, ou "sticky session"), por cookie ou hash do IP.',
            'Funciona, mas tem custo: a carga fica desigual (usuários pesados ficam grudados num servidor), e se aquele servidor cair, as sessões dele **se perdem** do mesmo jeito.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Sticky session esconde o problema, não o resolve: o estado continua preso a uma máquina.',
          },
          visual: cluster({
            nodes: [
              { id: 'users', label: 'Maria', kind: 'user', x: 10, y: 50 },
              { id: 'lb', label: 'Balanceador', kind: 'service', icon: 'split', x: 36, y: 50 },
              { id: 's1', label: 'Servidor 1', kind: 'server', x: 78, y: 28 },
              { id: 's2', label: 'Servidor 2', kind: 'server', x: 78, y: 72 },
            ],
            edges: [
              { from: 'users', to: 'lb' },
              { from: 'lb', to: 's1', label: 'sempre aqui' },
              { from: 'lb', to: 's2', dashed: true },
            ],
            activeNodes: ['users', 'lb', 's1'],
            activeEdges: ['users>lb', 'lb>s1'],
            badges: [
              { node: 's1', text: 'sessões presas aqui', tone: 'warn' },
              { node: 's2', text: 'pouco uso', tone: 'info' },
            ],
          }),
        },
        {
          title: 'Saída 2: estado compartilhado',
          kind: 'exemplo',
          body: [
            'A solução de verdade é tirar o estado de dentro do servidor e colocá-lo num armazenamento **compartilhado**, rápido e externo, como um Redis ou um banco de dados.',
            'Agora qualquer servidor, a cada pedido, busca a sessão pelo identificador. Os servidores viram "burros" e descartáveis; o estado vive num lugar só (que, por sua vez, deve ser replicado).',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'users', label: 'Maria', kind: 'user', x: 10, y: 50 },
              { id: 'lb', label: 'Balanceador', kind: 'service', icon: 'split', x: 34, y: 50 },
              { id: 's1', label: 'Servidor 1', kind: 'server', x: 62, y: 22 },
              { id: 's2', label: 'Servidor 2', kind: 'server', x: 62, y: 78 },
              { id: 'sessoes', label: 'Redis (sessões)', kind: 'cache', x: 90, y: 50 },
            ],
            edges: [
              { from: 'users', to: 'lb' },
              { from: 'lb', to: 's1' },
              { from: 'lb', to: 's2' },
              { from: 's1', to: 'sessoes', label: 'ler/gravar' },
              { from: 's2', to: 'sessoes', label: 'ler/gravar' },
            ],
            activeNodes: ['lb', 's2', 'sessoes'],
            activeEdges: ['lb>s2', 's2>sessoes'],
            packets: [{ edge: 's2>sessoes', label: 'sessão da Maria', color: 'green' }],
            badges: [{ node: 'sessoes', text: 'fonte única', tone: 'ok' }],
          },
        },
        {
          title: 'Saída 3: o cliente carrega o estado',
          kind: 'conceito',
          body: [
            'Outra opção é devolver ao cliente um **token assinado** (como um JWT) com os dados da sessão. A cada requisição ele o reenvia, e o servidor só confere a assinatura, sem consultar ninguém.',
            'É ótimo para escalar, mas tem trade-offs: o token **não pode ser revogado** facilmente antes de expirar e não deve carregar muita coisa. Para o carrinho de compras, o estado compartilhado costuma ser a escolha mais simples.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Token não é mágica: o estado só mudou de lugar, do servidor para o cliente, e agora você precisa confiar na assinatura.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Armazenamento compartilhado',
              points: ['Fácil revogar e alterar', 'Uma consulta extra por pedido', 'O Redis vira peça crítica'],
              tone: 'violet',
            },
            right: {
              title: 'Token assinado (JWT)',
              points: ['Nenhuma consulta no servidor', 'Difícil revogar antes de expirar', 'Limite de tamanho e exposição ao cliente'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'O prêmio: autoscaling',
          kind: 'exemplo',
          body: [
            'Se qualquer cópia serve qualquer pedido, dá para **criar e destruir** servidores automaticamente conforme a demanda. É o **autoscaling**: de manhã 2 instâncias, no horário nobre 8, de madrugada de volta a 2.',
            'Você paga só pelo que usa e o sistema absorve picos sem ninguém acordar de madrugada. Isso só é possível porque nenhuma instância guarda algo insubstituível.',
          ],
          visual: {
            type: 'chart',
            kind: 'bar',
            yLabel: 'instâncias ligadas',
            categories: ['3h', '8h', '12h', '18h', '22h'],
            series: [{ name: 'instâncias', values: [2, 3, 4, 8, 5], tone: 'green' }],
          },
        },
        {
          title: 'Sua vez: onde está o estado?',
          kind: 'pratica',
          body: [
            'Antes de escalar, cace o estado escondido. Ele costuma estar em lugares discretos: a memória do processo, o disco local, até um cache em variável global.',
            'Marque o que impede um servidor de ser descartável.',
          ],
          visual: {
            type: 'table',
            columns: ['Onde está', 'Escalável?', 'Alternativa'],
            rows: [
              ['Sessão na memória do processo', 'não', 'Redis ou token'],
              ['Uploads salvos no disco local', 'não', 'armazenamento de objetos (S3)'],
              ['Logs enviados a um serviço central', 'sim', '-'],
              ['Configuração lida de variável de ambiente', 'sim', '-'],
            ],
            highlightRows: [0, 1],
          },
          check: {
            type: 'multi',
            prompt: 'Marque o que **prende** o servidor a um estado local (impede de escalar horizontalmente sem cuidado).',
            options: [
              'Sessões de login guardadas na memória do processo',
              'Fotos enviadas gravadas no disco local da máquina',
              'Logs enviados a um serviço central de logs',
              'Configuração lida das variáveis de ambiente na inicialização',
            ],
            answers: [0, 1],
            explanation:
              'Sessão em memória e arquivos em disco local existem só naquela máquina; outra cópia não os vê. Logs centralizados e configuração externa são imutáveis ou ficam fora do servidor, então não prendem.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Estado** é o que o servidor lembra entre pedidos. Serviços **sem estado** guardam isso fora (Redis, banco, token) e por isso qualquer cópia atende qualquer pedido.',
            'Sticky session é um remendo; estado compartilhado ou tokens são a solução. O benefício é enorme: escala horizontal simples, falhas toleráveis e autoscaling. Agora vamos reduzir o trabalho de cada servidor com **cache e CDN**.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'users', label: 'Usuários', kind: 'user', x: 10, y: 50 },
              { id: 'lb', label: 'Balanceador', kind: 'service', icon: 'split', x: 34, y: 50 },
              { id: 's1', label: 'App (sem estado)', kind: 'server', x: 62, y: 22 },
              { id: 's2', label: 'App (sem estado)', kind: 'server', x: 62, y: 78 },
              { id: 'sessoes', label: 'Estado externo', kind: 'cache', x: 90, y: 50 },
            ],
            edges: [
              { from: 'users', to: 'lb' },
              { from: 'lb', to: 's1' },
              { from: 'lb', to: 's2' },
              { from: 's1', to: 'sessoes' },
              { from: 's2', to: 'sessoes' },
            ],
            activeNodes: ['users', 'lb', 's1', 's2', 'sessoes'],
            badges: [
              { node: 's1', text: 'descartável', tone: 'ok' },
              { node: 's2', text: 'descartável', tone: 'ok' },
            ],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sd-cache-e-cdn',
      title: 'Cache e CDN',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Guardar respostas prontas perto de quem pede: cache-aside, hit ratio, invalidação, stampede e CDN.',
      objectives: [
        'Descrever o padrão cache-aside e o caminho de um hit e de um miss',
        'Calcular a latência média a partir do hit ratio',
        'Reconhecer os riscos de dados velhos (stale) e de cache stampede',
        'Explicar o que uma CDN faz e quando ela ajuda',
      ],
      steps: [
        {
          title: 'A mesma pergunta 5.000 vezes',
          kind: 'problema',
          body: [
            'A página inicial mostra os 20 produtos mais vendidos. Para cada visitante, a aplicação roda **a mesma consulta pesada**. Com 5.000 acessos por minuto, o banco chega a 90% de CPU repetindo a mesma resposta.',
            'O resultado só muda a cada poucos minutos. Por que recalcular a cada pedido? É o terreno perfeito para um **cache**: guardar a resposta pronta em um lugar rápido e reaproveitá-la.',
          ],
          visual: cacheFlow({
            activeNodes: ['app', 'db'],
            activeEdges: ['app>db'],
            packets: [{ edge: 'app>db', label: 'mesma query', color: 'coral' }],
            badges: [{ node: 'db', text: 'CPU 90%', tone: 'bad' }],
          }),
        },
        {
          title: 'Cache-aside',
          kind: 'conceito',
          body: [
            'O padrão mais comum é o **cache-aside**. A aplicação primeiro **pergunta ao cache**. Se a resposta está lá (**hit**), devolve na hora. Se não está (**miss**), vai ao banco, **grava o resultado no cache** e responde.',
            'O cache costuma ser um armazenamento em memória (Redis, Memcached): responde em cerca de 1 ms, contra dezenas de ms de uma consulta ao banco.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Cache troca memória (cara e pequena) por tempo (caro e escasso). Quanto mais pedidos repetidos, maior o ganho.',
          },
          visual: cacheFlow({
            activeNodes: ['app', 'cache'],
            activeEdges: ['user>app', 'app>cache'],
            packets: [{ edge: 'app>cache', label: 'hit: 1 ms', color: 'green' }],
            badges: [
              { node: 'cache', text: 'hit', tone: 'ok' },
              { node: 'db', text: 'descansado', tone: 'info' },
            ],
          }),
        },
        {
          title: 'O miss: a primeira vez',
          kind: 'exemplo',
          body: [
            'Na primeira requisição o cache está vazio (**cold start**). A aplicação vai ao banco, que leva 50 ms, grava a resposta no cache com um tempo de vida (**TTL**) de 5 minutos e responde.',
            'Os próximos pedidos dentro desses 5 minutos serão hits. Quando o TTL vence, a entrada some e o próximo pedido refaz o caminho.',
          ],
          visual: cacheFlow({
            activeNodes: ['app', 'cache', 'db'],
            activeEdges: ['app>cache', 'app>db'],
            packets: [{ edge: 'app>db', label: 'miss: 50 ms', color: 'orange' }],
            badges: [
              { node: 'cache', text: 'vazio → grava (TTL 5 min)', tone: 'warn' },
              { node: 'db', text: '50 ms', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'Hit ratio: a conta que importa',
          kind: 'exemplo',
          body: [
            'A **taxa de acertos** (hit ratio) é a fração de pedidos atendida pelo cache. A latência média é `acerto × tempo do cache + (1 − acerto) × tempo do banco`.',
            'Com cache a 1 ms e banco a 50 ms: com 90% de acerto, `0,9 × 1 + 0,1 × 50 = 5,9 ms`. Com 99%, `0,99 + 0,5 = 1,49 ms`. Cada ponto percentual acima de 90% rende muito, porque os poucos misses são os caros.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Os misses dominam o custo: subir de 90% para 99% reduz a latência média em quase 4 vezes.',
          },
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'hit ratio (%)',
            yLabel: 'latência média (ms)',
            series: [
              {
                name: 'cache 1 ms / banco 50 ms',
                tone: 'green',
                points: [
                  [0, 50],
                  [50, 25.5],
                  [80, 10.8],
                  [90, 5.9],
                  [95, 3.45],
                  [99, 1.49],
                ],
              },
            ],
          },
        },
        {
          title: 'O problema difícil: dados velhos',
          kind: 'conceito',
          body: [
            'Se o preço mudou no banco, mas o cache ainda guarda o valor antigo, o cliente vê o **preço velho** (dado _stale_). Há três respostas: esperar o TTL expirar, **invalidar** a chave quando o dado mudar, ou atualizar o cache junto com o banco na escrita (write-through).',
            'Não existe resposta universal. Quanto mais curto o TTL, mais fresco o dado e menos o cache ajuda. Dados como saldo bancário ou estoque da última unidade pedem cuidado; vitrine de produtos tolera minutos de atraso.',
          ],
          visual: {
            type: 'table',
            columns: ['Estratégia', 'Como funciona', 'Risco'],
            rows: [
              ['TTL', 'expira sozinho após N segundos', 'dado velho até o fim do TTL'],
              ['Invalidação', 'apaga a chave quando o dado muda', 'esquecer um ponto de escrita'],
              ['Write-through', 'grava no cache e no banco juntos', 'escrita um pouco mais lenta'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Cache stampede',
          kind: 'problema',
          body: [
            'Uma chave muito popular (a página inicial) expira exatamente num horário de pico. Nesse instante, **1.000 pedidos** dão miss ao mesmo tempo e **todos** vão ao banco recalcular a mesma coisa. O banco, que o cache deveria proteger, cai.',
            'É o **cache stampede**. Defesas comuns: deixar **só um pedido** recalcular enquanto os outros esperam; variar o TTL com um pouco de aleatoriedade (jitter) para que as chaves não expirem juntas; e renovar o valor antes de vencer.',
          ],
          visual: cacheFlow({
            activeNodes: ['app', 'cache', 'db'],
            activeEdges: ['app>cache', 'app>db'],
            packets: [
              { edge: 'app>db', label: '1.000 queries', color: 'coral' },
              { edge: 'app>cache', label: 'miss', color: 'coral' },
            ],
            badges: [
              { node: 'cache', text: 'chave expirou', tone: 'warn' },
              { node: 'db', text: 'sobrecarga', tone: 'bad' },
            ],
          }),
        },
        {
          title: 'CDN: o cache perto do usuário',
          kind: 'conceito',
          body: [
            'Imagens, CSS, JavaScript e vídeos mudam pouco e pesam muito. Uma **CDN** (rede de distribuição de conteúdo) mantém cópias desses arquivos em servidores de borda espalhados pelo mundo, a poucos quilômetros do usuário.',
            'Quem acessa de Recife recebe a imagem de uma borda próxima em cerca de 15 ms, em vez de buscá-la no servidor de origem do outro lado do continente (150 ms ou mais). A origem recebe só os misses.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'CDN é cache geográfico: reduz latência (menos distância) e alivia a origem (menos pedidos).',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'user', label: 'Usuário (Recife)', kind: 'user', x: 10, y: 50 },
              { id: 'edge', label: 'Borda da CDN', kind: 'cache', icon: 'globe', x: 46, y: 50 },
              { id: 'origin', label: 'Origem', kind: 'server', x: 86, y: 50 },
            ],
            edges: [
              { from: 'user', to: 'edge', label: 'hit ≈ 15 ms' },
              { from: 'edge', to: 'origin', label: 'miss ≈ 150 ms', dashed: true },
            ],
            activeNodes: ['user', 'edge'],
            activeEdges: ['user>edge'],
            packets: [{ edge: 'user>edge', label: 'logo.png', color: 'green' }],
            badges: [{ node: 'origin', text: 'quase sem carga', tone: 'ok' }],
          },
        },
        {
          title: 'Sua vez: calcule o ganho',
          kind: 'pratica',
          body: [
            'Uma loja tem cache de 2 ms e banco de 40 ms. Com 95% de acerto, qual é a latência média de uma leitura?',
            'Use a fórmula e confirme que o resultado fica bem mais perto do tempo do cache do que do banco.',
          ],
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: 'acerto ← 0,95\ntCache ← 2\ntBanco ← 40\nmedia ← acerto * tCache + (1 - acerto) * tBanco\nescreva media',
            vars: [
              { name: 'acerto', value: '0,95' },
              { name: 'tCache', value: '2 ms' },
              { name: 'tBanco', value: '40 ms' },
              { name: 'media', value: '?' },
            ],
          },
          check: {
            type: 'numeric',
            prompt: 'Qual é a latência média, em milissegundos?',
            answer: 3.9,
            tolerancePercent: 2,
            unit: 'ms',
            explanation:
              '0,95 × 2 + 0,05 × 40 = 1,9 + 2,0 = 3,9 ms. Os 5% de misses respondem por mais da metade do tempo médio, por isso melhorar o hit ratio compensa tanto.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Cache-aside**: pergunte ao cache; se faltar, vá ao banco e guarde. A latência média depende do **hit ratio**, e os poucos misses dominam o custo.',
            'O preço do cache é **dado velho** (resolva com TTL, invalidação ou write-through) e o risco de **stampede**. A **CDN** é um cache geográfico para arquivos estáticos. Fase concluída: agora o **desafio** de escala.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'sem cache', value: 50, unit: 'ms', tone: 'bad' },
              { label: 'hit ratio 90%', value: 5.9, unit: 'ms', tone: 'warn' },
              { label: 'hit ratio 99%', value: 1.49, unit: 'ms', tone: 'ok' },
            ],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: escalar sem quebrar',
    intro:
      'Dez questões sobre escala vertical e horizontal, balanceamento, serviços sem estado e cache. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual é uma limitação inerente à escala **vertical**?',
        options: [
          'Não pode ser usada em bancos de dados',
          'Exige reescrever a aplicação em outra linguagem',
          'Há um teto (a maior máquina disponível) e ela segue sendo um ponto único de falha',
          'Reduz a memória disponível para a aplicação',
        ],
        answer: 2,
        explanation:
          'Máquinas maiores ajudam até certo ponto, e o preço sobe mais que o ganho. Além disso, uma única máquina que cai derruba tudo.',
      },
      {
        type: 'multi',
        prompt: 'Marque as vantagens da escala **horizontal**.',
        options: [
          'Tolerar a queda de uma máquina sem ficar fora do ar',
          'Adicionar capacidade sem depender da maior máquina que existe',
          'Dispensar tornar a aplicação sem estado',
          'Eliminar a necessidade de um balanceador',
        ],
        answers: [0, 1],
        explanation:
          'Várias máquinas dão redundância e crescimento quase ilimitado. Mas exigem balanceador e aplicação sem estado: são o preço da escala horizontal, não vantagens.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem o caminho de uma leitura que dá **miss** no padrão cache-aside.',
        items: [
          'A aplicação consulta o cache',
          'O cache não tem a chave (miss)',
          'A aplicação consulta o banco de dados',
          'A aplicação grava o resultado no cache com TTL',
          'A aplicação responde ao cliente',
        ],
        explanation:
          'Cache primeiro; no miss vai ao banco; grava o resultado para os próximos pedidos serem hits; responde. Gravar antes de consultar o banco não faria sentido, pois ainda não haveria valor.',
      },
      {
        type: 'numeric',
        prompt:
          'O pico é de 1.800 req/s e cada servidor aguenta 500 req/s. Quantos servidores são necessários com folga **N+1** (arredonde o necessário para cima e some 1 de reserva)?',
        answer: 5,
        unit: 'servidores',
        explanation:
          '1.800 ÷ 500 = 3,6, que arredondado para cima dá 4 servidores. Somando 1 de reserva para tolerar uma falha: 5. Com apenas 4, a queda de um deixaria 1.500 req/s de capacidade para 1.800 de pico.',
      },
      {
        type: 'mcq',
        prompt:
          'Os pedidos têm custos muito diferentes (uns levam 50 ms, outros 2 s). Qual algoritmo do balanceador evita acumular pedidos pesados num servidor só?',
        options: [
          'Round robin simples',
          'Hash do IP do cliente',
          'Sempre o primeiro servidor da lista',
          'Menos conexões ativas (least connections)',
        ],
        answer: 3,
        explanation:
          'Quem está ocupado com um pedido pesado tem mais conexões ativas e deixa de ser escolhido. O rodízio simples conta pedidos, não trabalho, e pode mandar todos os pesados ao mesmo servidor.',
      },
      {
        type: 'numeric',
        prompt:
          'Cache com 2 ms, banco com 30 ms e 90% de acerto. Qual é a latência média de leitura?',
        answer: 4.8,
        tolerancePercent: 2,
        unit: 'ms',
        explanation: '0,9 × 2 + 0,1 × 30 = 1,8 + 3,0 = 4,8 ms.',
      },
      {
        type: 'output',
        prompt:
          'Um balanceador round robin reparte as requisições numeradas de 0 em diante entre 3 servidores (índices 0, 1 e 2). Qual servidor recebe a requisição 7?',
        code: 'servidores ← 3\nrequisicao ← 7\nindice ← requisicao mod servidores\nescreva indice',
        answer: '1',
        explanation:
          'Rodízio é o resto da divisão: 7 mod 3 = 1 (7 = 2 × 3 + 1). A sequência é 0, 1, 2, 0, 1, 2, 0, 1: a requisição 7 cai no servidor 1.',
      },
      {
        type: 'bugline',
        prompt: 'Este trecho implementa cache-aside, mas o cache nunca ajuda. Em qual linha está o bug?',
        code: 'funcao buscarProduto(id)\n  valor ← cache.ler(id)\n  se valor existe\n    valor ← banco.consultar(id)\n    cache.gravar(id, valor, 300)\n  retorne valor',
        answer: 3,
        explanation:
          'A condição está invertida: quando o valor **existe** no cache (hit), o código vai ao banco. Deveria ser `se valor não existe`. Do jeito que está, os hits viram consultas ao banco e os misses retornam vazio.',
      },
      {
        type: 'mcq',
        prompt:
          'Depois de escalar de 1 para 3 servidores, usuários são deslogados de forma aleatória. Qual é a causa mais provável?',
        options: [
          'Os servidores estão com pouca CPU',
          'A sessão fica na memória de cada servidor e o balanceador manda o usuário para outro',
          'O DNS está sem cache',
          'O banco de dados ficou lento',
        ],
        answer: 1,
        explanation:
          'A sessão em memória local existe só no servidor que a criou. Quando o próximo pedido cai em outro, ele não a encontra. A cura é externalizar o estado (Redis, banco ou token).',
      },
      {
        type: 'multi',
        prompt: 'Várias chaves muito acessadas do cache expiram juntas no pico e 1.000 pedidos vão ao banco ao mesmo tempo (stampede). Marque as defesas **eficazes**.',
        options: [
          'Deixar só um pedido recalcular a chave, enquanto os demais esperam',
          'Adicionar um pequeno valor aleatório (jitter) ao TTL das chaves',
          'Reduzir o TTL para 1 segundo',
          'Desligar o cache nos horários de pico',
        ],
        answers: [0, 1],
        explanation:
          'Serializar o recálculo evita a avalanche, e o jitter impede que muitas chaves expirem ao mesmo tempo. TTL de 1 s faria o problema acontecer o tempo todo, e desligar o cache manda todo o tráfego ao banco.',
      },
    ],
  },
};
