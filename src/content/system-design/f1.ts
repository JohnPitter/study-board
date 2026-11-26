import type { FlowVisual, Phase, TimelineVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Caminho de uma requisição: o mesmo diagrama, com destaques diferentes a cada passo. */
const reqFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'nav', label: 'Navegador', kind: 'client', x: 12, y: 28 },
    { id: 'dns', label: 'DNS', kind: 'service', icon: 'globe', x: 38, y: 72 },
    { id: 'srv', label: 'Servidor da loja', kind: 'server', x: 63, y: 28 },
    { id: 'db', label: 'Banco', kind: 'db', x: 88, y: 72 },
  ],
  edges: [
    { from: 'nav', to: 'dns', label: 'nome → IP' },
    { from: 'nav', to: 'srv', label: 'GET /produtos' },
    { from: 'srv', to: 'db', label: 'SELECT' },
  ],
  ...over,
});

/** Waterfall da primeira visita (240 ms). */
const waterfallPrimeira: TimelineVisual = {
  type: 'timeline',
  unit: 'ms',
  lanes: [
    { label: 'DNS', segments: [{ start: 0, end: 30, label: 'DNS', tone: 'violet' }] },
    { label: 'Conexão', segments: [{ start: 30, end: 70, label: 'TCP', tone: 'orange' }, { start: 70, end: 110, label: 'TLS', tone: 'coral' }] },
    { label: 'Servidor', segments: [{ start: 110, end: 135, label: 'app', tone: 'green' }] },
    { label: 'Banco', segments: [{ start: 135, end: 180, label: 'consulta', tone: 'green' }] },
    { label: 'Resposta', segments: [{ start: 180, end: 240, label: 'download', tone: 'ink' }] },
  ],
};

/** Waterfall da segunda visita: DNS em cache e conexão reaproveitada (130 ms). */
const waterfallSegunda: TimelineVisual = {
  type: 'timeline',
  unit: 'ms',
  total: 240,
  lanes: [
    { label: 'DNS', segments: [] },
    { label: 'Conexão', segments: [] },
    { label: 'Servidor', segments: [{ start: 0, end: 25, label: 'app', tone: 'green' }] },
    { label: 'Banco', segments: [{ start: 25, end: 70, label: 'consulta', tone: 'green' }] },
    { label: 'Resposta', segments: [{ start: 70, end: 130, label: 'download', tone: 'ink' }] },
  ],
};

/** Pipeline da lição de latência e vazão. */
const pipeFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'users', label: 'Usuários', kind: 'user', x: 12, y: 50 },
    { id: 'fila', label: 'Fila de entrada', kind: 'queue', x: 38, y: 50 },
    { id: 'api', label: 'API (workers)', kind: 'server', x: 64, y: 50 },
    { id: 'out', label: 'Respostas', kind: 'box', icon: 'send', x: 89, y: 50 },
  ],
  edges: [
    { from: 'users', to: 'fila' },
    { from: 'fila', to: 'api' },
    { from: 'api', to: 'out' },
  ],
  ...over,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'system-design-f1',
  title: 'Fundamentos',
  summary: 'Cliente e servidor, requisições, latência, throughput e como desenhar o primeiro sistema.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sd-caminho-da-requisicao',
      title: 'Como uma requisição viaja',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Do clique até a página na tela: DNS, conexão, servidor, banco e resposta, cada etapa com seu custo.',
      objectives: [
        'Descrever as etapas de uma requisição web, do navegador ao banco e de volta',
        'Explicar o papel do DNS e do handshake de conexão',
        'Ler um waterfall de latência e achar onde o tempo foi gasto',
        'Entender por que a segunda visita costuma ser mais rápida que a primeira',
      ],
      steps: [
        {
          title: 'A loja demorou 2 segundos',
          kind: 'problema',
          body: [
            'Você abre a loja online no celular e a lista de produtos leva **2 segundos** para aparecer. Parece pouco, mas muita gente desiste antes disso.',
            'Para consertar, primeiro é preciso saber **onde** o tempo foi. Uma requisição passa por vários lugares antes de virar página, e cada um cobra seu pedágio.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Não se otimiza o que não se enxerga. System Design começa por mapear o caminho que a requisição percorre.',
          },
          visual: reqFlow({
            activeNodes: ['nav'],
            badges: [{ node: 'nav', text: '2 s para carregar', tone: 'bad' }],
          }),
        },
        {
          title: 'DNS: o nome vira endereço',
          kind: 'conceito',
          body: [
            'Computadores se falam por **endereço IP** (algo como `187.0.2.10`), mas você digitou `loja.com.br`. Quem traduz é o **DNS**, uma espécie de lista telefônica da internet.',
            'O navegador pergunta "qual o IP de loja.com.br?" e recebe a resposta. Esse resultado fica guardado em **cache** por um tempo (o TTL), então nas próximas vezes a pergunta nem sai do aparelho.',
          ],
          callout: {
            label: 'REPARE',
            text: 'O DNS acontece antes de qualquer dado da loja trafegar. Se ele demora, nada mais começa.',
          },
          visual: reqFlow({
            activeNodes: ['nav', 'dns'],
            activeEdges: ['nav>dns'],
            packets: [{ edge: 'nav>dns', label: 'loja.com.br?', color: 'violet' }],
            badges: [{ node: 'dns', text: '187.0.2.10', tone: 'info' }],
          }),
          check: {
            type: 'mcq',
            prompt: 'Qual é o trabalho do DNS?',
            options: [
              'Criptografar a conexão entre navegador e servidor',
              'Guardar os pedidos dos clientes',
              'Traduzir o nome do site no endereço IP do servidor',
              'Distribuir as requisições entre vários servidores',
            ],
            answer: 2,
            explanation:
              'O DNS responde "qual IP corresponde a este nome?". Criptografar é papel do TLS; guardar pedidos é do banco; distribuir requisições é do balanceador.',
          },
        },
        {
          title: 'Conexão: TCP e TLS',
          kind: 'conceito',
          body: [
            'Com o IP em mãos, o navegador precisa **abrir uma conexão** com o servidor. O TCP faz um "alô, está me ouvindo?" que custa uma viagem de ida e volta (RTT). Se o RTT é de 40 ms, só isso já custa 40 ms.',
            'Depois vem o **TLS**, que negocia a criptografia (o cadeado do HTTPS) e custa mais uma ou duas idas e voltas. Só então o `GET /produtos` pode ser enviado.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Abrir conexão é caro e acontece antes de qualquer dado útil. Por isso existe o keep-alive: reaproveitar a conexão para as próximas requisições.',
          },
          visual: reqFlow({
            activeNodes: ['nav', 'srv'],
            activeEdges: ['nav>srv'],
            packets: [{ edge: 'nav>srv', label: 'TCP + TLS', color: 'orange' }],
            badges: [
              { node: 'dns', text: 'cache', tone: 'ok' },
              { node: 'srv', text: '80 ms de aperto de mão', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'O servidor e o banco',
          kind: 'exemplo',
          body: [
            'A requisição chega ao servidor da loja. Ele valida o pedido, monta a consulta e pergunta ao **banco de dados**: "me dê os produtos da categoria tênis".',
            'O banco devolve as linhas, o servidor as transforma em JSON ou HTML e **responde** ao navegador. Quase sempre o banco é a etapa de maior variação: uma consulta mal feita pode levar 5 ms ou 5 segundos.',
          ],
          visual: reqFlow({
            activeNodes: ['srv', 'db'],
            activeEdges: ['srv>db'],
            packets: [{ edge: 'srv>db', label: 'SELECT produtos', color: 'green' }],
            badges: [
              { node: 'srv', text: '25 ms', tone: 'ok' },
              { node: 'db', text: '45 ms', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'O waterfall da primeira visita',
          kind: 'exemplo',
          body: [
            'Juntando tudo numa linha do tempo, vemos para onde foram os milissegundos: DNS 30, TCP 40, TLS 40, servidor 25, banco 45 e download da resposta 60. Total: **240 ms**.',
            'Repare que **110 ms** (quase metade!) foram gastos antes de o servidor receber qualquer pedido. A parte "inteligente" do sistema, app e banco, custou só 70 ms.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Em muitos sistemas o custo dominante não é o código, é a distância e as viagens de ida e volta.',
          },
          visual: waterfallPrimeira,
        },
        {
          title: 'Sua vez: a segunda visita',
          kind: 'pratica',
          body: [
            'Você clica de novo na mesma loja, logo em seguida. O navegador já conhece o IP (cache de DNS) e ainda tem a conexão aberta (keep-alive).',
            'No waterfall ao lado, DNS e conexão sumiram: a requisição cai de 240 ms para **130 ms**. Uma economia de 110 ms sem mudar uma linha do servidor.',
          ],
          visual: waterfallSegunda,
          check: {
            type: 'mcq',
            prompt: 'Por que a segunda requisição seguida é mais rápida?',
            options: [
              'O banco de dados ficou mais rápido sozinho',
              'O DNS está em cache e a conexão foi reaproveitada, então essas etapas somem',
              'O navegador comprime a resposta pela metade',
              'O servidor deixou de validar a requisição',
            ],
            answer: 1,
            explanation:
              'Com o IP já conhecido e a conexão aberta, ficam só app, banco e download. As etapas de DNS, TCP e TLS (110 ms) desaparecem.',
          },
        },
        {
          title: 'Quem pode otimizar o quê',
          kind: 'conceito',
          body: [
            'Cada etapa tem alavancas diferentes. DNS e conexão melhoram com cache, keep-alive e servidores **mais perto** do usuário. Servidor e banco melhoram com código, índices e cache de dados. O download melhora com compressão e CDN.',
            'Nas próximas lições você vai aprender essas alavancas uma a uma. Por enquanto, guarde o mapa: **nome → conexão → servidor → banco → resposta**.',
          ],
          visual: {
            type: 'table',
            columns: ['Etapa', 'Custo típico', 'Alavanca'],
            rows: [
              ['DNS', '20–50 ms', 'cache, TTL maior'],
              ['TCP + TLS', '2 viagens de ida e volta', 'keep-alive, servidor mais perto'],
              ['Servidor', 'ms de CPU', 'código eficiente, mais servidores'],
              ['Banco', '5 ms a segundos', 'índices, cache, réplicas'],
              ['Resposta', 'tamanho ÷ banda', 'compressão, CDN'],
            ],
            highlightCols: [2],
            caption: 'Cada pedágio tem a sua forma de reduzir.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Uma requisição passa por **DNS → conexão (TCP/TLS) → servidor → banco → resposta**. Cada etapa soma tempo.',
            'O waterfall mostra onde o tempo foi gasto; muitas vezes o maior pedaço é rede, não código. Cache de DNS e keep-alive evitam pagar o mesmo pedágio duas vezes.',
            'Na próxima lição você vai dar nome a essas medidas: **latência** e **vazão**.',
          ],
          visual: reqFlow({
            activeNodes: ['nav', 'dns', 'srv', 'db'],
            activeEdges: ['nav>dns', 'nav>srv', 'srv>db'],
            badges: [
              { node: 'nav', text: '240 ms no total', tone: 'info' },
              { node: 'dns', text: '30', tone: 'info' },
              { node: 'srv', text: '25 + 80', tone: 'info' },
              { node: 'db', text: '45', tone: 'info' },
            ],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sd-latencia-e-vazao',
      title: 'Latência e vazão',
      minutes: 10,
      level: 'Iniciante',
      summary: 'As duas métricas centrais de desempenho, por que a média engana e o que a Lei de Little diz sobre filas.',
      objectives: [
        'Diferenciar latência (tempo de uma requisição) de vazão (requisições por segundo)',
        'Usar a Lei de Little para estimar quantas requisições estão em andamento',
        'Ler percentis (p50, p95, p99) e explicar por que a média engana',
        'Classificar uma otimização como ganho de latência, de vazão ou de ambos',
      ],
      steps: [
        {
          title: 'A média diz que está tudo bem',
          kind: 'problema',
          body: [
            'Na Black Friday o painel da loja mostra **média de 130 ms** e 800 requisições por segundo. Tudo verde. Mesmo assim, o suporte está recebendo reclamações de "a página trava".',
            'Quem está certo: o painel ou os clientes? Os dois, e a diferença está em **qual número** você olha.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'latência média', value: 130, unit: 'ms', tone: 'ok' },
              { label: 'vazão', value: 800, unit: 'req/s', tone: 'ok' },
              { label: 'p99', value: 2900, unit: 'ms', tone: 'bad', delta: 'escondido' },
            ],
          },
        },
        {
          title: 'Latência e vazão',
          kind: 'conceito',
          body: [
            '**Latência** é o tempo que **uma** requisição leva, do envio até a resposta. É o que o usuário sente. Mede-se em milissegundos.',
            '**Vazão** (throughput) é **quantas** requisições o sistema completa por segundo. É a capacidade do conjunto. Mede-se em req/s.',
            'Pense na padaria: latência é quanto tempo **você** espera na fila; vazão é quantos clientes o caixa atende por hora.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Latência é a experiência de um. Vazão é a capacidade de todos. Melhorar uma não melhora a outra automaticamente.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Latência',
              points: ['Tempo de UMA requisição', 'Unidade: ms', 'Experiência do usuário', 'Ex.: o seu pão demorou 3 min'],
              tone: 'coral',
            },
            right: {
              title: 'Vazão',
              points: ['Requisições por segundo', 'Unidade: req/s', 'Capacidade do sistema', 'Ex.: o caixa atende 20 clientes/h'],
              tone: 'green',
            },
          },
        },
        {
          title: 'Uma fila no meio do caminho',
          kind: 'exemplo',
          body: [
            'Num servidor real, as requisições entram numa fila, são atendidas por **workers** e saem como respostas. Se chegam menos pedidos do que os workers conseguem tratar, a fila fica vazia e a latência é só o tempo de trabalho.',
            'Quando chegam **mais** do que o sistema escoa, a fila cresce, e cada novo pedido espera atrás de todos os anteriores. A latência explode mesmo sem nenhum código ter mudado.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Perto do limite da vazão, a latência sobe muito rápido. Por isso ninguém planeja operar a 100% de capacidade.',
          },
          visual: pipeFlow({
            activeNodes: ['fila', 'api'],
            activeEdges: ['users>fila', 'fila>api'],
            packets: [
              { edge: 'users>fila', label: 'req', color: 'coral' },
              { edge: 'fila>api', label: 'req', color: 'coral' },
            ],
            badges: [
              { node: 'fila', text: 'crescendo', tone: 'bad' },
              { node: 'api', text: '100% ocupado', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'A Lei de Little',
          kind: 'conceito',
          body: [
            'Existe uma relação simples entre as duas métricas: `em andamento = vazão × latência`. É a **Lei de Little**.',
            'Com 200 req/s e latência de 0,05 s (50 ms), há `200 × 0,05 = 10` requisições em andamento ao mesmo tempo. Se a latência pula para 0,5 s, são `200 × 0,5 = 100`.',
            'Se o servidor só tem 50 conexões ou threads, o segundo cenário **não cabe**: a fila cresce e a latência piora ainda mais.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Quando a latência sobe, o número de requisições simultâneas sobe junto, e o sistema pode se afogar nas próprias esperas.',
          },
          visual: pipeFlow({
            activeNodes: ['api'],
            activeEdges: ['fila>api'],
            badges: [
              { node: 'users', text: '200 req/s', tone: 'info' },
              { node: 'api', text: '10 em voo (50 ms)', tone: 'ok' },
              { node: 'out', text: '100 em voo (500 ms)', tone: 'bad' },
            ],
          }),
        },
        {
          title: 'Por que a média engana',
          kind: 'conceito',
          body: [
            'Imagine 1.000 requisições. 900 terminam em menos de 100 ms, 60 levam até 300 ms, 20 chegam a 1 s e **20 passam de 2 s**. A média dá uns 130 ms, bonita, mas 2% dos usuários esperam uma eternidade.',
            'Por isso usamos **percentis**. O **p50** é a mediana (metade é mais rápida). O **p99** é o tempo que 99% das requisições respeitam: aqui, mais de 2 s, porque o 990º pedido já está na faixa lenta.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Quem faz muitas requisições por sessão sente a cauda lenta quase sempre. Por isso p95 e p99 importam mais que a média.',
          },
          visual: {
            type: 'chart',
            kind: 'bar',
            yLabel: 'requisições (de 1.000)',
            categories: ['< 100 ms', '100–300 ms', '300 ms–1 s', '> 2 s'],
            series: [{ name: 'requisições', values: [900, 60, 20, 20], tone: 'coral' }],
          },
        },
        {
          title: 'Sua vez: latência ou vazão?',
          kind: 'pratica',
          body: [
            'Algumas melhorias diminuem o tempo de **cada** requisição (latência). Outras aumentam a quantidade que o sistema aguenta (vazão), sem tornar nenhuma requisição individual mais rápida.',
            'Colocar 10 servidores iguais, por exemplo, deixa o sistema aguentar mais gente, mas o tempo de uma requisição continua o mesmo.',
          ],
          visual: {
            type: 'table',
            columns: ['Melhoria', 'Latência', 'Vazão'],
            rows: [
              ['Cache em memória', 'cai muito', 'sobe'],
              ['Servidor perto do usuário', 'cai', 'quase igual'],
              ['Mais servidores iguais', 'igual', 'sobe'],
              ['Fila maior', 'pode piorar', 'igual'],
            ],
            highlightCols: [1, 2],
          },
          check: {
            type: 'multi',
            prompt: 'Marque as mudanças que reduzem a **latência** de uma requisição individual.',
            options: [
              'Responder a partir de um cache em memória',
              'Colocar mais 10 servidores iguais atrás do balanceador',
              'Hospedar o servidor mais perto do usuário',
              'Aumentar o tamanho da fila de entrada',
            ],
            answers: [0, 2],
            explanation:
              'Cache evita trabalho e aproximar o servidor reduz o tempo de rede: ambos encurtam cada requisição. Mais servidores aumentam a vazão, e fila maior só deixa mais gente esperando.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Latência** é o tempo de uma requisição; **vazão** é quantas por segundo. São métricas diferentes e precisam ser medidas juntas.',
            'A Lei de Little liga as duas: `em andamento = vazão × latência`. A média esconde a cauda lenta; olhe os **percentis** (p95, p99).',
            'Agora você consegue medir. A próxima lição ensina a **estimar** antes de construir: as contas de guardanapo.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'p50', value: 60, unit: 'ms', tone: 'ok' },
              { label: 'p95', value: 250, unit: 'ms', tone: 'warn' },
              { label: 'p99', value: 2900, unit: 'ms', tone: 'bad' },
              { label: 'vazão', value: 800, unit: 'req/s', tone: 'ok' },
            ],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sd-contas-de-guardanapo',
      title: 'Contas de guardanapo',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Estimar QPS, armazenamento e banda com aritmética simples antes de desenhar a arquitetura.',
      objectives: [
        'Converter requisições por dia em requisições por segundo (QPS)',
        'Estimar armazenamento diário e anual a partir de tamanho e volume',
        'Calcular banda de rede sem confundir bytes com bits',
        'Dimensionar o número de servidores com folga para pico e falhas',
      ],
      steps: [
        {
          title: 'Quantos servidores a rede social precisa?',
          kind: 'problema',
          body: [
            'Seu time vai lançar uma rede social para o Brasil. A primeira pergunta do chefe: "quantos servidores, quanto disco, quanta banda?". Ninguém sabe a resposta exata, e não precisa.',
            'Engenheiros fazem **contas de guardanapo**: estimativas rápidas, com números redondos, que dizem se o sistema cabe em **1 servidor, 10 ou 1.000**. A ordem de grandeza decide a arquitetura.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Estimar não é acertar o número, é errar pouco na ordem de grandeza. 300 QPS e 700 QPS pedem o mesmo desenho; 300 e 300.000 não.',
          },
          visual: {
            type: 'io',
            inputs: [
              { label: 'usuários ativos por dia', value: '2 milhões' },
              { label: 'requisições por usuário', value: '10 por dia' },
            ],
            process: 'conta de\nguardanapo',
            outputs: [{ label: 'servidores? disco? banda?', value: '?' }],
            active: 'input',
          },
        },
        {
          title: 'Números para decorar',
          kind: 'conceito',
          body: [
            'Um dia tem 86.400 segundos. Para a conta de cabeça, **arredonde para 100 mil** (10⁵): o erro é pequeno e a divisão vira só cortar zeros.',
            'Daí sai uma tabela útil: 1 milhão de requisições por dia dá cerca de **12 QPS**; 10 milhões, cerca de 120; 100 milhões, cerca de 1.200.',
          ],
          visual: {
            type: 'table',
            columns: ['Requisições por dia', 'QPS médio (÷ 86.400)', 'Atalho (÷ 100.000)'],
            rows: [
              ['1 milhão', '≈ 12', '10'],
              ['10 milhões', '≈ 116', '100'],
              ['100 milhões', '≈ 1.157', '1.000'],
              ['1 bilhão', '≈ 11.574', '10.000'],
            ],
            highlightCols: [1],
            caption: 'O atalho erra por menos de 20%, o suficiente para decidir arquitetura.',
          },
        },
        {
          title: 'Passo 1: QPS médio e de pico',
          kind: 'exemplo',
          body: [
            'São 2 milhões de usuários por dia, 10 requisições cada: `2.000.000 × 10 = 20 milhões` de requisições por dia. Dividindo por 86.400, dá cerca de **231 QPS** em média.',
            'Mas o tráfego não é uniforme: à noite todo mundo abre o app. Uma regra comum é multiplicar por 3 para obter o **pico**: `231 × 3 ≈ 700 QPS`. É o pico que você precisa aguentar.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Dimensione pelo pico, não pela média. Um sistema que aguenta a média cai todo dia no horário nobre.',
          },
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'requisições/dia', value: '20 mi' },
              { label: 'QPS médio', value: 231, unit: 'req/s', tone: 'ok' },
              { label: 'QPS de pico (×3)', value: 700, unit: 'req/s', tone: 'warn' },
            ],
          },
        },
        {
          title: 'Passo 2: armazenamento',
          kind: 'exemplo',
          body: [
            'Suponha que 500 mil fotos novas sejam enviadas por dia, com 2 MB cada: `500.000 × 2 MB = 1.000.000 MB`, ou **1 TB por dia**.',
            'Em um ano são cerca de **365 TB**. E dados importantes costumam ser guardados em 3 cópias, o que leva a mais de **1 PB** no fim do ano. Isso já descarta "um disco grande no servidor".',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Armazenamento = itens por dia × tamanho de cada item × dias de retenção × cópias.',
          },
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'dias',
            yLabel: 'TB acumulados',
            series: [
              {
                name: 'fotos (1 cópia)',
                tone: 'green',
                points: [
                  [0, 0],
                  [90, 90],
                  [180, 180],
                  [270, 270],
                  [365, 365],
                ],
              },
              {
                name: 'com 3 cópias',
                tone: 'coral',
                points: [
                  [0, 0],
                  [90, 270],
                  [180, 540],
                  [270, 810],
                  [365, 1095],
                ],
              },
            ],
          },
        },
        {
          title: 'Passo 3: banda de rede',
          kind: 'exemplo',
          body: [
            'No pico de 700 QPS, cada resposta com 200 KB: `700 × 200 KB = 140.000 KB/s = 140 MB/s`.',
            'Redes se medem em **bits**, e 1 byte tem 8 bits: `140 MB/s × 8 = 1.120 Mbps`, mais de **1 Gbps**. Esquecer o ×8 é o erro clássico: o link de 1 Gbps que "sobrava" mal dá conta do pico.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Armazenamento e tamanhos usam bytes (MB, TB); rede usa bits (Mbps, Gbps). Converta com ×8.',
          },
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'QPS de pico', value: 700, unit: 'req/s' },
              { label: 'resposta', value: 200, unit: 'KB' },
              { label: 'em bytes', value: 140, unit: 'MB/s', tone: 'warn' },
              { label: 'em bits', value: 1120, unit: 'Mbps', tone: 'bad', delta: '×8' },
            ],
          },
        },
        {
          title: 'Passo 4: quantos servidores',
          kind: 'exemplo',
          body: [
            'Suponha que cada requisição gaste 20 ms de CPU e o servidor tenha 8 núcleos. Capacidade: `8 ÷ 0,02 s = 400 req/s` por servidor.',
            'Para 700 QPS de pico: `700 ÷ 400 = 1,75`, ou seja, **2 servidores**. Mas se um deles cair, o outro sozinho não aguenta. Adicione 1 de folga (N+1) e o resultado é **3 servidores**.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Servidores = arredondar para cima (pico ÷ capacidade de um) + pelo menos 1 de reserva para falhas.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'users', label: 'Usuários', kind: 'user', x: 10, y: 50 },
              { id: 'lb', label: 'Balanceador', kind: 'service', icon: 'split', x: 36, y: 50 },
              { id: 's1', label: 'Servidor 1', kind: 'server', x: 78, y: 22 },
              { id: 's2', label: 'Servidor 2', kind: 'server', x: 78, y: 50 },
              { id: 's3', label: 'Servidor 3', kind: 'server', x: 78, y: 78 },
            ],
            edges: [
              { from: 'users', to: 'lb', label: '700 QPS' },
              { from: 'lb', to: 's1' },
              { from: 'lb', to: 's2' },
              { from: 'lb', to: 's3', dashed: true },
            ],
            activeNodes: ['users', 'lb', 's1', 's2', 's3'],
            badges: [
              { node: 's1', text: '400 req/s', tone: 'ok' },
              { node: 's2', text: '400 req/s', tone: 'ok' },
              { node: 's3', text: 'reserva', tone: 'info' },
            ],
          },
        },
        {
          title: 'Sua vez: um serviço de mensagens',
          kind: 'pratica',
          body: [
            'Um app de recados tem 10 milhões de requisições por dia. Use o atalho: divida por 100 mil e compare com a divisão exata por 86.400.',
            'Treine o hábito: sempre mostre a conta, arredonde, e confira a ordem de grandeza.',
          ],
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: 'reqPorDia ← 10000000\nsegundosNoDia ← 86400\nqps ← reqPorDia / segundosNoDia\npico ← qps * 3\nescreva qps',
            vars: [
              { name: 'reqPorDia', value: '10.000.000' },
              { name: 'segundosNoDia', value: '86.400' },
              { name: 'qps', value: '≈ 116', changed: true },
              { name: 'pico', value: '≈ 347' },
            ],
            note: 'Média ≈ 116 QPS; pico (×3) ≈ 350 QPS.',
          },
          check: {
            type: 'numeric',
            prompt: 'Com 10 milhões de requisições por dia, qual é o QPS **médio** (aproximado)?',
            answer: 116,
            tolerancePercent: 15,
            unit: 'req/s',
            explanation:
              '10.000.000 ÷ 86.400 ≈ 115,7. Pelo atalho (÷ 100.000) dá 100. Os dois estão na mesma ordem de grandeza, o que basta para decidir o desenho.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'A receita: **QPS** = requisições por dia ÷ 86.400 (ou ÷ 10⁵); **pico** ≈ 3× a média; **armazenamento** = itens × tamanho × retenção × cópias; **banda** = QPS × tamanho × 8 bits; **servidores** = pico ÷ capacidade, mais reserva.',
            'Mostre sempre a conta e as premissas: quem lê pode discordar do número e refazer. Com a Fase 1 pronta, você já enxerga o caminho de uma requisição, mede o desempenho e dimensiona o sistema. Agora é hora do **desafio**.',
          ],
          visual: {
            type: 'table',
            columns: ['O que estimar', 'Fórmula', 'Exemplo'],
            rows: [
              ['QPS médio', 'req/dia ÷ 86.400', '20 mi → 231'],
              ['QPS de pico', 'média × 3', '231 → 700'],
              ['Armazenamento', 'itens × tamanho × dias × cópias', '1 TB/dia'],
              ['Banda', 'QPS × tamanho × 8', '1.120 Mbps'],
              ['Servidores', 'pico ÷ capacidade + 1', '3'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: fundamentos de System Design',
    intro:
      'Dez questões sobre o caminho da requisição, latência, vazão e contas de guardanapo. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'order',
        prompt: 'Coloque em ordem o caminho de uma requisição ao abrir `loja.com.br` pela primeira vez.',
        items: [
          'O navegador consulta o DNS e descobre o IP',
          'O navegador abre a conexão TCP e negocia o TLS',
          'O navegador envia o GET /produtos',
          'O servidor consulta o banco de dados',
          'O servidor devolve a resposta e o navegador desenha a página',
        ],
        explanation:
          'Sem o IP não há para onde conectar; sem conexão segura não se envia o pedido; o servidor só consulta o banco depois de receber o pedido; a resposta fecha o ciclo.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é o papel do DNS no caminho de uma requisição?',
        options: [
          'Criptografar os dados trafegados',
          'Traduzir o nome do site no IP do servidor',
          'Escolher qual servidor vai atender o pedido',
          'Guardar em cache as páginas do site',
        ],
        answer: 1,
        explanation:
          'O DNS é a lista telefônica da internet: devolve o IP que corresponde ao nome. Criptografia é do TLS e a escolha do servidor é do balanceador.',
      },
      {
        type: 'mcq',
        prompt:
          'O painel mostra latência média de 90 ms, mas há reclamações de lentidão. Qual métrica ajuda a encontrar o problema?',
        options: [
          'O número de servidores ligados',
          'A vazão média diária',
          'Os percentis altos de latência (p95 e p99)',
          'O tamanho do banco de dados',
        ],
        answer: 2,
        explanation:
          'A média esconde a cauda lenta. Se 2% das requisições levam segundos, a média quase não muda, mas o p99 mostra o problema.',
      },
      {
        type: 'multi',
        prompt:
          'Marque o que aumenta a **vazão** máxima do sistema sem necessariamente deixar cada requisição individual mais rápida.',
        options: [
          'Adicionar mais servidores iguais atrás de um balanceador',
          'Aumentar o número de workers que processam requisições em paralelo',
          'Aproximar o servidor geograficamente do usuário',
          'Reaproveitar a conexão com keep-alive',
        ],
        answers: [0, 1],
        explanation:
          'Mais servidores e mais workers aumentam quantas requisições por segundo o conjunto escoa, mas cada uma leva o mesmo tempo. Aproximar o servidor e reaproveitar conexão cortam tempo de rede de cada requisição: ganho de latência.',
      },
      {
        type: 'numeric',
        prompt:
          'Pela Lei de Little, quantas requisições estão em andamento ao mesmo tempo num serviço com 400 req/s e latência média de 250 ms?',
        answer: 100,
        unit: 'requisições',
        explanation: 'em andamento = vazão × latência = 400 × 0,25 s = 100. Se o servidor só suporta 80 conexões simultâneas, já está saturado.',
      },
      {
        type: 'numeric',
        prompt: 'Um serviço recebe 50 milhões de requisições por dia. Qual é o QPS **médio** aproximado, dividindo pelos **86.400** segundos do dia?',
        answer: 579,
        tolerancePercent: 5,
        unit: 'req/s',
        explanation: '50.000.000 ÷ 86.400 ≈ 578,7 QPS. Pelo atalho (÷ 100.000) daria 500, ainda na mesma ordem de grandeza.',
      },
      {
        type: 'bugline',
        prompt: 'Esta estimativa deveria calcular o QPS médio. Em qual linha está o bug?',
        code: 'usuarios ← 2000000\nacessosPorUsuario ← 5\nporDia ← usuarios * acessosPorUsuario\nqps ← porDia / 3600\nescreva qps',
        answer: 4,
        explanation:
          '3600 é o número de segundos em uma **hora**. Para converter requisições por dia em por segundo, divide-se por 86.400 (ou ≈ 100.000). O resultado ficaria 24 vezes maior que o real.',
      },
      {
        type: 'output',
        prompt: 'Usando o atalho de 1 dia ≈ 100.000 segundos, o que este algoritmo escreve?',
        code: 'usuarios ← 3000000\nacessos ← 4\nporDia ← usuarios * acessos\nqps ← porDia / 100000\nescreva qps',
        answer: '120',
        explanation: 'porDia = 3.000.000 × 4 = 12.000.000; qps = 12.000.000 ÷ 100.000 = 120.',
      },
      {
        type: 'numeric',
        prompt:
          'Um app de mensagens grava 4 milhões de mensagens por dia, com 2 KB cada. Quantos GB são gravados em 30 dias (use 1 GB = 1.000.000 KB)?',
        answer: 240,
        tolerancePercent: 2,
        unit: 'GB',
        explanation: 'Por dia: 4.000.000 × 2 KB = 8.000.000 KB = 8 GB. Em 30 dias: 8 × 30 = 240 GB (sem contar cópias).',
      },
      {
        type: 'mcq',
        prompt:
          'No pico, um serviço atende 1.000 req/s com respostas de 100 KB. Qual a banda de saída necessária?',
        options: ['8 Mbps', '100 Mbps', '80 Gbps', '800 Mbps'],
        answer: 3,
        explanation:
          '1.000 × 100 KB = 100.000 KB/s = 100 MB/s. Em bits: 100 MB/s × 8 = 800 Mbps. Quem esquece o ×8 responde 100 Mbps e subdimensiona o link.',
      },
    ],
  },
};
