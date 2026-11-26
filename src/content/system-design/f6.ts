import type { FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Loja em microsserviços atrás de um gateway. */
const lojaNodes: FlowVisual['nodes'] = [
  { id: 'app', label: 'App', kind: 'client', x: 8, y: 50 },
  { id: 'gw', label: 'API gateway', kind: 'server', x: 34, y: 50 },
  { id: 'cat', label: 'Catálogo', kind: 'service', x: 66, y: 18 },
  { id: 'ped', label: 'Pedidos', kind: 'service', x: 66, y: 50 },
  { id: 'pag', label: 'Pagamento', kind: 'service', x: 66, y: 82 },
];
const lojaEdges: FlowVisual['edges'] = [
  { from: 'app', to: 'gw' },
  { from: 'gw', to: 'cat' },
  { from: 'gw', to: 'ped' },
  { from: 'gw', to: 'pag' },
];

/** Cliente e servidor para as quatro técnicas de atualização em tempo real. */
const rtNodes: FlowVisual['nodes'] = [
  { id: 'cli', label: 'Navegador', kind: 'client', x: 14, y: 50 },
  { id: 'srv', label: 'Servidor', kind: 'server', x: 78, y: 50 },
];

export const phase: Phase = {
  id: 'system-design-f6',
  title: 'Arquitetura de serviços',
  summary: 'Monolito ou microsserviços, descoberta e gateway, lote e fluxo, tempo real e observabilidade.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sd-monolito-microsservicos',
      title: 'Monolito vs microsserviços',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Quando um único aplicativo basta, quando dividir em serviços e o meio-termo do monolito modular.',
      objectives: [
        'Descrever vantagens e limites do monolito',
        'Listar os custos escondidos dos microsserviços',
        'Escolher a arquitetura a partir do tamanho do time e do produto',
        'Explicar o que é um monolito modular',
      ],
      steps: [
        {
          title: 'Dois times, dois problemas',
          kind: 'problema',
          body: [
            'A **Padoca Digital** tem 40 devs mexendo no mesmo repositório. Todo deploy de sexta é uma loteria: uma mudança no carrinho quebra o catálogo. Já a **Boleto Já**, com 3 devs, dividiu o sistema em 12 serviços "para escalar" e agora passa o dia depurando rede em vez de entregar funcionalidades.',
            'Os dois escolheram a arquitetura errada para o seu tamanho. Não existe a "melhor": existe a que casa com o **time**, o **produto** e o **momento**.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Padoca Digital',
              points: ['40 devs, um repositório', 'Deploys travam uns aos outros', 'Mudança pequena exige todos'],
              tone: 'coral',
            },
            right: {
              title: 'Boleto Já',
              points: ['3 devs, 12 serviços', 'Mais tempo em infraestrutura', 'Bugs de rede, não de produto'],
              tone: 'violet',
            },
          },
        },
        {
          title: 'Monolito: um deploy, um processo',
          kind: 'conceito',
          body: [
            'No **monolito**, todo o sistema (catálogo, pedidos, pagamento) é um único aplicativo, implantado em conjunto e geralmente com um único banco. Chamadas entre partes são chamadas de função: rápidas e **dentro de uma transação**.',
            'É simples de desenvolver, testar e operar. Os problemas surgem com o tamanho: builds longos, deploy tudo-ou-nada e um defeito que pode derrubar tudo.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'App', kind: 'client', x: 10, y: 50 },
              { id: 'mono', label: 'Monolito (catálogo + pedidos + pagamento)', kind: 'server', x: 50, y: 50 },
              { id: 'db', label: 'Banco único', kind: 'db', x: 88, y: 50 },
            ],
            edges: [
              { from: 'app', to: 'mono' },
              { from: 'mono', to: 'db' },
            ],
            badges: [{ node: 'mono', text: '1 deploy', tone: 'info' }],
          },
        },
        {
          title: 'Microsserviços: pedaços independentes',
          kind: 'conceito',
          body: [
            'Nos **microsserviços**, cada capacidade de negócio vira um serviço pequeno, com **seu próprio banco** e **deploy independente**. Times diferentes publicam sem pedir licença, e cada serviço escala conforme a sua carga.',
            'Em troca, o que era chamada de função vira **chamada de rede**: pode falhar, demorar ou duplicar. E o banco deixa de ser compartilhado, então desaparece a transação única.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'App', kind: 'client', x: 8, y: 50 },
              { id: 'cat', label: 'Catálogo', kind: 'service', x: 46, y: 18 },
              { id: 'ped', label: 'Pedidos', kind: 'service', x: 46, y: 50 },
              { id: 'pag', label: 'Pagamento', kind: 'service', x: 46, y: 82 },
              { id: 'dbc', label: 'BD catálogo', kind: 'db', x: 88, y: 18 },
              { id: 'dbp', label: 'BD pedidos', kind: 'db', x: 88, y: 50 },
              { id: 'dbg', label: 'BD pagamento', kind: 'db', x: 88, y: 82 },
            ],
            edges: [
              { from: 'app', to: 'cat' },
              { from: 'app', to: 'ped' },
              { from: 'ped', to: 'pag', label: 'rede' },
              { from: 'cat', to: 'dbc' },
              { from: 'ped', to: 'dbp' },
              { from: 'pag', to: 'dbg' },
            ],
            badges: [{ node: 'pag', text: 'deploy próprio', tone: 'info' }],
          },
        },
        {
          title: 'A conta escondida',
          kind: 'conceito',
          body: [
            'Microsserviços trocam complexidade de código por **complexidade de sistema distribuído**. Tudo o que você viu nas fases anteriores passa a ser obrigatório: retries com idempotência, sagas no lugar de transações, descoberta de serviços, tracing.',
            'Por isso a regra do bom senso: **não pague esse custo antes de ter o problema que ele resolve**.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Microsserviços resolvem problema de organização e de escala. Se você não tem nenhum dos dois, só herda a complexidade.',
          },
          visual: {
            type: 'table',
            columns: ['Aspecto', 'Monolito', 'Microsserviços'],
            rows: [
              ['Chamada entre partes', 'função local', 'rede (falha e atraso)'],
              ['Consistência', 'transação única', 'saga e consistência eventual'],
              ['Deploy', 'tudo junto', 'independente'],
              ['Depuração', 'um processo', 'tracing distribuído'],
              ['Escala', 'o app inteiro', 'por serviço'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Quando usar cada um',
          kind: 'exemplo',
          body: [
            'Comece pelo **monolito** quando o produto é novo, o time é pequeno e as fronteiras do negócio ainda mudam: errar uma fronteira dentro de um monolito é refatorar; errar entre serviços é migrar bancos.',
            'Considere **dividir** quando times se atrapalham, quando uma parte tem necessidade de escala ou de ciclo de deploy muito diferente do resto, ou quando um módulo precisa de outra tecnologia.',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'Tendência'],
            rows: [
              ['MVP, 3 devs, produto mudando toda semana', 'monolito'],
              ['40 devs, 6 times, deploys se bloqueiam', 'dividir em serviços'],
              ['Só o motor de busca precisa de 50× mais máquinas', 'extrair esse serviço'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'O meio-termo: monolito modular',
          kind: 'conceito',
          body: [
            'O **monolito modular** é um único deploy, mas por dentro dividido em **módulos com fronteiras rígidas**: cada módulo expõe uma interface e **esconde seus dados**; ninguém consulta a tabela de outro módulo direto.',
            'Você ganha a simplicidade operacional do monolito e prepara o terreno: se um módulo precisar virar serviço, a fronteira já existe e é só trocar a chamada de função por chamada de rede.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'App', kind: 'client', x: 8, y: 50 },
              { id: 'cat', label: 'Módulo catálogo', kind: 'box', x: 46, y: 20 },
              { id: 'ped', label: 'Módulo pedidos', kind: 'box', x: 46, y: 50 },
              { id: 'pag', label: 'Módulo pagamento', kind: 'box', x: 46, y: 80 },
              { id: 'db', label: 'Banco (esquemas separados)', kind: 'db', x: 86, y: 50 },
            ],
            edges: [
              { from: 'app', to: 'cat' },
              { from: 'app', to: 'ped' },
              { from: 'ped', to: 'pag', label: 'interface' },
              { from: 'cat', to: 'db' },
              { from: 'ped', to: 'db' },
              { from: 'pag', to: 'db' },
            ],
            badges: [{ node: 'ped', text: 'não lê tabelas alheias', tone: 'ok' }],
          },
          check: {
            type: 'mcq',
            prompt:
              'Uma startup com 4 devs lança o primeiro produto e as regras de negócio mudam toda semana. Qual ponto de partida costuma ser mais sensato?',
            options: [
              'Um serviço por funcionalidade desde o primeiro dia',
              'Monolito (de preferência modular), dividindo só quando houver dor real',
              'Um serviço por desenvolvedor',
              'Funções serverless para cada tela',
            ],
            answer: 1,
            explanation:
              'Com time pequeno e fronteiras incertas, o monolito modular entrega mais rápido e permite corrigir fronteiras com refatoração barata. Dividir cedo exige pagar o custo distribuído sem ter o problema que ele resolve.',
          },
        },
        {
          title: 'Resumo: a arquitetura segue o time',
          kind: 'resumo',
          body: [
            'Monolito: simples, transacional, deploy único. Microsserviços: autonomia e escala por parte, com custo distribuído. Monolito modular: o caminho do meio, que adia a divisão e a facilita.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Muitas empresas fizeram o caminho inverso (de dezenas de serviços de volta a poucos) ao perceber que o custo superava o benefício.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Monolito (modular)',
              points: ['Deploy e operação simples', 'Transações locais', 'Bom para começar'],
              tone: 'green',
            },
            right: {
              title: 'Microsserviços',
              points: ['Times e deploys autônomos', 'Escala por serviço', 'Exige maturidade operacional'],
              tone: 'violet',
            },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sd-descoberta-gateway',
      title: 'Descoberta de serviços e API gateway',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Como serviços se acham quando as máquinas mudam toda hora e como expor tudo por uma porta de entrada.',
      objectives: [
        'Explicar por que endereços fixos não funcionam em ambientes elásticos',
        'Descrever o registro de serviços e os health checks',
        'Comparar descoberta no cliente e no servidor',
        'Listar o que um API gateway faz e seus cuidados',
      ],
      steps: [
        {
          title: 'O IP que mudou',
          kind: 'problema',
          body: [
            'O serviço de pedidos chama o de pagamento no IP `10.0.3.17`. De madrugada o pagamento escala de 2 para 6 instâncias; à tarde reinicia uma delas e ganha **outro IP**. O IP fixo no arquivo de configuração aponta para uma máquina que não existe mais.',
            'Em ambientes elásticos (contêineres, autoscaling) as instâncias nascem e morrem o tempo todo. Alguém precisa responder: "**onde está o pagamento agora?**"',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'ped', label: 'Pedidos', kind: 'service', x: 14, y: 50 },
              { id: 'p1', label: 'Pagamento 10.0.3.17', kind: 'service', x: 74, y: 22 },
              { id: 'p2', label: 'Pagamento nova', kind: 'service', x: 74, y: 78 },
            ],
            edges: [
              { from: 'ped', to: 'p1', label: 'IP fixo' },
              { from: 'ped', to: 'p2', dashed: true },
            ],
            badges: [{ node: 'p1', text: 'não existe mais', tone: 'bad' }],
          },
        },
        {
          title: 'Registro de serviços',
          kind: 'conceito',
          body: [
            'O **registro de serviços** (service registry) é um catálogo vivo: quando uma instância sobe, **se registra** com nome, IP e porta. Quando alguém quer falar com "pagamento", **consulta** o registro e recebe as instâncias disponíveis.',
            'Esse registro precisa ser altamente disponível (muitas vezes usa consenso por baixo, como visto na fase anterior), porque tudo depende dele para se encontrar.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'p1', label: 'Pagamento A', kind: 'service', x: 12, y: 24 },
              { id: 'p2', label: 'Pagamento B', kind: 'service', x: 12, y: 76 },
              { id: 'reg', label: 'Registro', kind: 'db', x: 50, y: 50 },
              { id: 'ped', label: 'Pedidos', kind: 'service', x: 88, y: 50 },
            ],
            edges: [
              { from: 'p1', to: 'reg', label: 'registra' },
              { from: 'p2', to: 'reg', label: 'registra' },
              { from: 'ped', to: 'reg', label: 'consulta' },
            ],
            packets: [
              { edge: 'p1>reg', label: '10.0.3.17', color: 'green' },
              { edge: 'p2>reg', label: '10.0.5.9', color: 'green' },
            ],
          },
        },
        {
          title: 'Health check: tirar quem morreu',
          kind: 'conceito',
          body: [
            'Instância que cai não avisa. Por isso o registro exige **batimentos** (heartbeats) ou faz **health checks**: ele pergunta periodicamente "você está bem?". Quem não responde por um tempo (um **TTL**) é **removido** da lista.',
            'Assim, o tráfego deixa de ir para instâncias mortas depois de poucos segundos. Ajuste o tempo com cuidado: curto demais remove instâncias sadias por um soluço de rede; longo demais mantém mortas na lista.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'p1', label: 'Pagamento A', kind: 'service', x: 12, y: 24 },
              { id: 'p2', label: 'Pagamento B', kind: 'service', x: 12, y: 76 },
              { id: 'reg', label: 'Registro', kind: 'db', x: 50, y: 50 },
              { id: 'ped', label: 'Pedidos', kind: 'service', x: 88, y: 50 },
            ],
            edges: [
              { from: 'p1', to: 'reg', label: 'batimento' },
              { from: 'p2', to: 'reg', label: 'batimento', dashed: true },
              { from: 'ped', to: 'reg', label: 'consulta' },
            ],
            activeNodes: ['p1', 'reg', 'ped'],
            badges: [
              { node: 'p2', text: 'sem batimento: removido', tone: 'bad' },
              { node: 'reg', text: '1 instância saudável', tone: 'ok' },
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Por que o registro remove uma instância que parou de enviar batimentos?',
            options: [
              'Para economizar memória no registro',
              'Para que os clientes não mandem tráfego a uma instância provavelmente morta',
              'Porque instâncias só podem viver 30 segundos',
              'Para forçar a instância a reiniciar',
            ],
            answer: 1,
            explanation:
              'O objetivo é rotear apenas para instâncias vivas. A ausência de batimentos indica falha provável; remover da lista evita erros e timeouts nas chamadas dos clientes.',
          },
        },
        {
          title: 'Quem escolhe a instância?',
          kind: 'conceito',
          body: [
            'Na **descoberta no cliente**, quem chama consulta o registro e **ele mesmo** escolhe uma instância (com balanceamento embutido). É direto e rápido, mas toda linguagem e todo serviço precisam de código para isso.',
            'Na **descoberta no servidor**, o cliente chama um nome estável (um balanceador, o DNS interno do Kubernetes) e **a infraestrutura** escolhe a instância. Os clientes ficam simples; em troca há um componente a mais no caminho.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'No cliente',
              points: ['Cliente consulta o registro', 'Menos um salto de rede', 'Lógica repetida em cada serviço'],
              tone: 'violet',
            },
            right: {
              title: 'No servidor',
              points: ['Cliente chama um nome estável', 'Balanceador/infra escolhe', 'Cliente simples, um salto extra'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'API gateway: uma porta de entrada',
          kind: 'conceito',
          body: [
            'O app do cliente não deveria conhecer 30 serviços internos. O **API gateway** é a **porta de entrada única**: recebe todas as requisições externas e as encaminha ao serviço certo, usando o registro para achá-lo.',
            'Esconde a topologia interna: você pode quebrar, juntar ou trocar serviços sem mudar o que o app enxerga.',
          ],
          visual: {
            type: 'flow',
            nodes: lojaNodes,
            edges: lojaEdges,
            activeNodes: ['app', 'gw', 'ped'],
            activeEdges: ['app>gw', 'gw>ped'],
            packets: [
              { edge: 'app>gw', label: 'POST /pedidos', color: 'violet' },
              { edge: 'gw>ped', label: 'rota', color: 'green' },
            ],
          },
        },
        {
          title: 'O que vai (e o que não vai) no gateway',
          kind: 'conceito',
          body: [
            'O gateway concentra preocupações **transversais**, que todo serviço teria de repetir: autenticação, **limite de taxa**, terminação TLS, roteamento e, às vezes, **agregação** de respostas de vários serviços numa só para o app.',
            'Cuidados: ele é uma peça crítica, então rode **várias instâncias** atrás de um balanceador para não virar ponto único de falha, e **não ponha regra de negócio** nele, ou vira um monolito disfarçado.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Se uma regra de negócio mudou e você precisa mexer no gateway, algo que devia estar num serviço foi parar no lugar errado.',
          },
          visual: {
            type: 'table',
            columns: ['Responsabilidade', 'No gateway?'],
            rows: [
              ['Autenticação do token', 'sim'],
              ['Limite de requisições por cliente', 'sim'],
              ['Roteamento para o serviço certo', 'sim'],
              ['Calcular o frete do pedido', 'não (regra de negócio)'],
            ],
            highlightRows: [3],
          },
          check: {
            type: 'multi',
            prompt: 'Quais destas tarefas combinam com um API gateway?',
            options: [
              'Limitar requisições por cliente (rate limit)',
              'Calcular o desconto de um cupom',
              'Validar o token de autenticação antes de repassar',
              'Rotear `/pedidos` para o serviço de pedidos',
            ],
            answers: [0, 2, 3],
            explanation:
              'Limite de taxa, validação de token e roteamento são preocupações transversais. Calcular desconto é regra de negócio e pertence ao serviço dono daquele domínio.',
          },
        },
        {
          title: 'Resumo: achar e proteger a entrada',
          kind: 'resumo',
          body: [
            'Endereços fixos não sobrevivem à elasticidade: use **registro** com **health checks** e escolha entre descoberta no cliente ou no servidor. Na borda, o **gateway** dá uma porta única, centraliza autenticação, limites e roteamento, e precisa ser redundante.',
          ],
          visual: {
            type: 'flow',
            nodes: lojaNodes,
            edges: lojaEdges,
            badges: [
              { node: 'gw', text: '3 réplicas', tone: 'ok' },
              { node: 'pag', text: '2 instâncias', tone: 'info' },
            ],
          },
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'O nome do serviço é estável; os endereços por trás dele são descartáveis.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sd-lote-e-fluxo',
      title: 'Processamento em lote e em fluxo',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Processar dados parados em grandes blocos ou eventos assim que chegam, e o que muda no desenho.',
      objectives: [
        'Distinguir processamento em lote (batch) de em fluxo (stream)',
        'Escolher entre eles a partir da latência exigida',
        'Explicar janelas de tempo e eventos atrasados',
        'Converter volume de eventos em taxa por segundo',
      ],
      steps: [
        {
          title: 'Fraude em segundos, relatório em horas',
          kind: 'problema',
          body: [
            'Uma fintech precisa de duas coisas: o **relatório de vendas do dia**, entregue pela manhã, e um **alerta de fraude** em cartão, que só vale se sair em segundos, antes de a compra ser concluída.',
            'O primeiro processa **muito dado de uma vez**; o segundo reage a **cada evento**. São dois modelos de processamento diferentes.',
          ],
          visual: {
            type: 'table',
            columns: ['Necessidade', 'Quando o resultado serve?'],
            rows: [
              ['Relatório de vendas do dia', 'até as 8h da manhã seguinte'],
              ['Alerta de fraude no cartão', 'em até alguns segundos'],
              ['Fechamento mensal de comissões', 'em poucos dias'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Lote: acumular e processar de uma vez',
          kind: 'conceito',
          body: [
            'No **processamento em lote** (batch), os dados se acumulam e um job roda **periodicamente** sobre um bloco inteiro, com início e fim: por exemplo, todo dia às 2h sobre as vendas das 24 horas anteriores.',
            'É simples, **eficiente** (processa em volume, otimiza disco e CPU) e fácil de reexecutar se algo der errado. O custo é a **latência**: o resultado só existe depois que o job termina.',
          ],
          visual: {
            type: 'timeline',
            unit: 'h',
            total: 24,
            lanes: [
              {
                label: 'Vendas do dia',
                segments: [{ start: 0, end: 24, label: 'acumulando dados', tone: 'violet' }],
              },
              {
                label: 'Job noturno',
                segments: [{ start: 2, end: 4, label: 'processa lote', tone: 'green' }],
              },
              {
                label: 'Relatório',
                segments: [{ start: 4, end: 24, label: 'disponível', tone: 'orange' }],
              },
            ],
          },
        },
        {
          title: 'Fluxo: reagir a cada evento',
          kind: 'conceito',
          body: [
            'No **processamento em fluxo** (stream), cada evento é tratado **assim que chega**, num pipeline que nunca termina: os eventos entram num broker (como uma fila ou log distribuído), um processador os consome e produz resultado contínuo.',
            'A latência cai para segundos ou milissegundos, mas o sistema precisa ficar **sempre no ar**, lidar com ordem, duplicatas e eventos atrasados, e é mais difícil de testar e de reprocessar.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'pdv', label: 'Compras no cartão', kind: 'client', x: 8, y: 50 },
              { id: 'log', label: 'Log de eventos', kind: 'queue', x: 36, y: 50 },
              { id: 'proc', label: 'Processador de fluxo', kind: 'server', x: 64, y: 50 },
              { id: 'alerta', label: 'Alerta de fraude', kind: 'service', x: 90, y: 50 },
            ],
            edges: [
              { from: 'pdv', to: 'log' },
              { from: 'log', to: 'proc' },
              { from: 'proc', to: 'alerta' },
            ],
            packets: [
              { edge: 'pdv>log', label: 'compra', color: 'violet' },
              { edge: 'log>proc', label: 'compra', color: 'violet' },
            ],
            badges: [{ node: 'proc', text: 'sempre ligado', tone: 'info' }],
          },
        },
        {
          title: 'Lote × fluxo, lado a lado',
          kind: 'conceito',
          body: [
            'Escolha pelo **requisito de latência**, não pela moda. Se "amanhã de manhã" serve, lote é mais barato e simples. Se a decisão perde valor em segundos, é fluxo.',
            'Muitos sistemas usam os **dois**: fluxo para a resposta rápida e aproximada, e lote noturno para recalcular tudo com exatidão e corrigir o que o fluxo errou.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Lote (batch)',
              points: ['Latência de horas ou dias', 'Simples e eficiente em volume', 'Fácil de reprocessar'],
              tone: 'green',
            },
            right: {
              title: 'Fluxo (stream)',
              points: ['Latência de segundos', 'Opera sempre, com estado', 'Lida com ordem, duplicata e atraso'],
              tone: 'violet',
            },
          },
          check: {
            type: 'mcq',
            prompt: 'Qual caso pede, de fato, processamento em fluxo?',
            options: [
              'Gerar o extrato mensal de cada cliente',
              'Bloquear um cartão em até 2 segundos após uma sequência suspeita de compras',
              'Recalcular a comissão dos vendedores no fim do trimestre',
              'Arquivar logs antigos toda madrugada',
            ],
            answer: 1,
            explanation:
              'Só o bloqueio de cartão perde valor se demorar horas: exige reação em segundos, logo fluxo. Os outros três toleram esperar um ciclo (mês, trimestre, madrugada), o que é território do lote.',
          },
        },
        {
          title: 'Janelas de tempo',
          kind: 'conceito',
          body: [
            'Num fluxo infinito, "quantas compras?" não faz sentido sem recorte. Usa-se **janelas**: por exemplo, a cada **60 segundos** (janela fixa ou tumbling) conta-se quantos eventos ocorreram, e a contagem recomeça.',
            'Cada evento tem um **tempo do evento** (quando aconteceu) e um **tempo de processamento** (quando chegou). Um evento de 10:00:58 pode chegar às 10:01:05 por causa da rede: o sistema decide até quando espera eventos atrasados antes de fechar a janela.',
          ],
          visual: {
            type: 'array',
            cells: [
              { value: '5s', state: 'active' },
              { value: '20s', state: 'active' },
              { value: '61s', state: 'match' },
              { value: '75s', state: 'match' },
              { value: '130s', state: 'done' },
            ],
            caption: 'Instantes dos eventos. Janelas de 60 s: [0,60) = 2 eventos; [60,120) = 2; [120,180) = 1.',
            rows: [
              {
                label: 'janela',
                cells: [
                  { value: '0–60', state: 'active' },
                  { value: '0–60', state: 'active' },
                  { value: '60–120', state: 'match' },
                  { value: '60–120', state: 'match' },
                  { value: '120–180', state: 'done' },
                ],
              },
            ],
          },
        },
        {
          title: 'Sua vez: dimensionar a taxa',
          kind: 'pratica',
          body: [
            'Antes de escolher a ferramenta, converta volume em **taxa**. Um sistema que recebe milhões de eventos por hora parece enorme, mas por segundo pode ser bem administrável.',
            'A conta é direta: eventos por hora ÷ 3600 = eventos por segundo (média).',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Volume', value: '7.200.000', unit: 'eventos/h' },
              { label: 'Segundos em 1 h', value: 3600, unit: 's' },
              { label: 'Taxa média', value: '?', unit: 'eventos/s', tone: 'warn' },
            ],
          },
          check: {
            type: 'numeric',
            prompt:
              'Um sistema recebe **7.200.000 eventos por hora**, distribuídos uniformemente. Qual é a taxa média, em **eventos por segundo**? (1 hora = 3600 s.)',
            answer: 2000,
            unit: 'eventos/s',
            explanation: '7.200.000 ÷ 3600 = 2000 eventos por segundo. Na prática o pico costuma ser várias vezes a média, e o dimensionamento deve considerar o pico.',
          },
        },
        {
          title: 'Resumo: latência manda',
          kind: 'resumo',
          body: [
            'Lote: grandes blocos, periódico, barato e fácil de reprocessar. Fluxo: evento a evento, baixa latência, mais complexo. A pergunta que decide é: "**quanto tempo o resultado pode demorar** sem perder valor?".',
            'Combine os dois quando precisar de rapidez agora e exatidão depois.',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'Lote', 'Fluxo'],
            rows: [
              ['Latência típica', 'horas', 'segundos'],
              ['Roda', 'em janelas agendadas', 'continuamente'],
              ['Reprocessar', 'rodar de novo', 'reler o log'],
              ['Complexidade', 'menor', 'maior'],
            ],
          },
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Fluxo não é "lote mais rápido": é outro modelo, com estado, ordem e atraso para tratar.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sd-tempo-real',
      title: 'Atualizações em tempo real',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Polling, long polling, SSE e WebSocket: como o servidor avisa o navegador e quanto cada um custa.',
      objectives: [
        'Comparar polling, long polling, SSE e WebSocket',
        'Calcular a carga que o polling gera no servidor',
        'Escolher a técnica pelo sentido da comunicação',
        'Entender o desafio de escalar conexões abertas',
      ],
      steps: [
        {
          title: 'O placar que precisa mudar sozinho',
          kind: 'problema',
          body: [
            'Num app de futebol, o gol precisa aparecer **sem o torcedor apertar F5**. Só que o HTTP tradicional funciona assim: o cliente pergunta, o servidor responde. O servidor, sozinho, não tem como iniciar a conversa.',
            'Existem quatro estratégias para contornar isso, com custos muito diferentes. Vamos ver cada uma.',
          ],
          visual: {
            type: 'flow',
            nodes: rtNodes,
            edges: [{ from: 'cli', to: 'srv', label: 'pergunta' }],
            badges: [{ node: 'srv', text: 'GOL!', tone: 'ok' }],
          },
        },
        {
          title: 'Polling: perguntar de tempos em tempos',
          kind: 'conceito',
          body: [
            'No **polling**, o cliente faz uma requisição a cada N segundos: "tem novidade?". É o mais simples e funciona em qualquer lugar. Mas a maioria das respostas é "não" e há **atraso** de até N segundos para ver um gol.',
            'O custo cresce com o número de clientes: 600.000 pessoas perguntando a cada 5 s geram **120.000 requisições por segundo**, quase todas inúteis.',
          ],
          visual: {
            type: 'flow',
            nodes: rtNodes,
            edges: [{ from: 'cli', to: 'srv', label: 'a cada 5 s' }],
            packets: [{ edge: 'cli>srv', label: 'tem algo?', color: 'violet' }],
            badges: [{ node: 'srv', text: '"não" na maioria', tone: 'warn' }],
          },
        },
        {
          title: 'Long polling: segurar a pergunta',
          kind: 'conceito',
          body: [
            'No **long polling**, o servidor **não responde logo**: segura a requisição aberta até haver novidade (ou um tempo limite de, digamos, 30 s). Ao responder, o cliente refaz a pergunta imediatamente.',
            'O atraso cai para quase zero e o número de requisições vazias diminui. Ainda é uma requisição por evento, com cabeçalhos HTTP a cada ciclo, mas funciona sobre HTTP puro.',
          ],
          visual: {
            type: 'flow',
            nodes: rtNodes,
            edges: [{ from: 'cli', to: 'srv', label: 'pergunta pendente' }],
            packets: [{ edge: 'cli>srv', label: 'espera…', color: 'orange' }],
            badges: [{ node: 'srv', text: 'segura até o gol', tone: 'info' }],
          },
        },
        {
          title: 'SSE: o servidor empurra',
          kind: 'conceito',
          body: [
            'O **Server-Sent Events** (SSE) abre **uma conexão HTTP longa** em que o servidor vai **enviando eventos** em texto, conforme acontecem. É **unidirecional**: servidor → cliente. O navegador reconecta sozinho se cair.',
            'Para placar, notificações e acompanhamento de pedido, é a opção mais simples. Se o cliente precisa enviar dados, usa requisições normais em paralelo.',
          ],
          visual: {
            type: 'flow',
            nodes: rtNodes,
            edges: [{ from: 'srv', to: 'cli', label: 'eventos' }],
            packets: [
              { edge: 'srv>cli', label: 'gol 1×0', color: 'green' },
              { edge: 'srv>cli', label: 'cartão', color: 'green' },
            ],
            badges: [{ node: 'srv', text: 'conexão aberta', tone: 'ok' }],
          },
        },
        {
          title: 'WebSocket: conversa nos dois sentidos',
          kind: 'conceito',
          body: [
            'O **WebSocket** começa como HTTP e vira uma conexão **bidirecional e persistente**: cliente e servidor enviam mensagens a qualquer momento, com pouquíssimo cabeçalho. É a escolha de chats, jogos online e edição colaborativa.',
            'O preço é a complexidade: protocolo próprio, mais difícil de passar por alguns proxies, e você assume o gerenciamento de reconexão, de heartbeats e de estado.',
          ],
          visual: {
            type: 'flow',
            nodes: rtNodes,
            edges: [
              { from: 'cli', to: 'srv', label: 'mensagens' },
              { from: 'srv', to: 'cli', label: 'mensagens' },
            ],
            packets: [
              { edge: 'cli>srv', label: 'digitando…', color: 'violet' },
              { edge: 'srv>cli', label: 'nova msg', color: 'green' },
            ],
            badges: [{ node: 'srv', text: 'bidirecional', tone: 'ok' }],
          },
          check: {
            type: 'mcq',
            prompt:
              'Um painel de pedidos só precisa receber atualizações do servidor, e o navegador deve reconectar sozinho se a rede cair. Qual técnica é a mais simples que atende?',
            options: [
              'WebSocket, com protocolo próprio de reconexão',
              'Polling a cada 100 ms',
              'SSE (Server-Sent Events)',
              'Um novo `POST` a cada clique do usuário',
            ],
            answer: 2,
            explanation:
              'O fluxo é só servidor → cliente, e o SSE já traz reconexão automática pelo navegador. WebSocket seria exagero (bidirecional) e polling a 100 ms geraria carga enorme sem necessidade.',
          },
        },
        {
          title: 'Comparando as quatro',
          kind: 'exemplo',
          body: [
            'A escolha vem do **sentido** da comunicação, da **frequência** das mudanças e do que a infraestrutura suporta. Polling basta para dados que mudam a cada minuto; SSE para empurrar do servidor; WebSocket quando os dois lados falam o tempo todo.',
          ],
          visual: {
            type: 'table',
            columns: ['Técnica', 'Sentido', 'Atraso', 'Custo no servidor'],
            rows: [
              ['Polling', 'cliente pergunta', 'até N s', 'muitas requisições vazias'],
              ['Long polling', 'cliente pergunta', 'baixo', 'conexão presa + refazer'],
              ['SSE', 'servidor → cliente', 'baixo', 'uma conexão longa'],
              ['WebSocket', 'dois sentidos', 'baixo', 'uma conexão longa, estado'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'Escalar conexões abertas',
          kind: 'conceito',
          body: [
            'Conexões longas mudam o jogo: cada usuário ocupa memória e um descritor no servidor **o tempo todo**. Um milhão de usuários conectados exige muitos servidores, e um evento (o gol) precisa chegar **ao servidor certo**, aquele que segura a conexão de cada torcedor.',
            'A solução típica é um barramento **pub/sub**: o serviço de partidas publica "gol" num tópico, todos os servidores de conexão assinam e cada um repassa às conexões que mantém. É o **fan-out**.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Com conexões persistentes, o gargalo deixa de ser requisições por segundo e passa a ser conexões abertas e fan-out.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'jogo', label: 'Serviço de partidas', kind: 'service', x: 10, y: 50 },
              { id: 'bus', label: 'Pub/sub', kind: 'queue', x: 38, y: 50 },
              { id: 'w1', label: 'Servidor de conexões 1', kind: 'server', x: 70, y: 22 },
              { id: 'w2', label: 'Servidor de conexões 2', kind: 'server', x: 70, y: 78 },
              { id: 'u', label: 'Torcedores', kind: 'user', x: 94, y: 50 },
            ],
            edges: [
              { from: 'jogo', to: 'bus', label: 'gol' },
              { from: 'bus', to: 'w1' },
              { from: 'bus', to: 'w2' },
              { from: 'w1', to: 'u' },
              { from: 'w2', to: 'u' },
            ],
            packets: [
              { edge: 'jogo>bus', label: 'gol', color: 'green' },
              { edge: 'bus>w1', label: 'gol', color: 'green' },
              { edge: 'bus>w2', label: 'gol', color: 'green' },
            ],
            badges: [{ node: 'w1', text: '~500 mil conexões', tone: 'info' }],
          },
        },
        {
          title: 'Resumo: escolha pelo sentido',
          kind: 'resumo',
          body: [
            'Polling: simples, com atraso e carga inútil. Long polling: menos atraso sobre HTTP puro. SSE: servidor empurra, unidirecional, simples. WebSocket: dois sentidos, mais complexo.',
            'Em escala, o desenho passa a girar em torno de **conexões persistentes** e de um barramento para espalhar eventos.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Só servidor → cliente',
              points: ['Polling (mudanças lentas)', 'Long polling (quando só HTTP puro é possível)', 'SSE (empurrar eventos)'],
              tone: 'green',
            },
            right: {
              title: 'Conversa nos dois sentidos',
              points: ['WebSocket (chat, jogo, colaboração)'],
              tone: 'violet',
            },
          },
          check: {
            type: 'numeric',
            prompt:
              '**200.000 clientes** fazem polling, cada um a cada **4 segundos**. Quantas requisições por segundo, em média, chegam ao servidor?',
            answer: 50000,
            unit: 'req/s',
            explanation: '200.000 ÷ 4 = 50.000 requisições por segundo. Cada cliente faz 1/4 de requisição por segundo, e 200.000 × 0,25 = 50.000.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 5 ============================ */
    {
      id: 'sd-observabilidade',
      title: 'Observabilidade em arquitetura distribuída',
      minutes: 10,
      level: 'Avançado',
      summary: 'O que instrumentar ao desenhar o sistema para conseguir responder "por que está lento?" depois.',
      objectives: [
        'Distinguir logs, métricas e traces',
        'Usar um identificador de correlação para seguir um pedido entre serviços',
        'Escolher o que medir em cada componente (taxa, erros, duração)',
        'Planejar a instrumentação junto com a arquitetura',
      ],
      steps: [
        {
          title: 'Está lento, mas onde?',
          kind: 'problema',
          body: [
            'Um cliente reclama: "o checkout demorou 6 segundos". O pedido passou por **seis serviços**, cada um com seus logs em máquinas diferentes. Quem foi o culpado? Em um monolito você leria um log só. Aqui, sem preparo, é caça ao tesouro.',
            'Observabilidade é a capacidade de **entender o que acontece por dentro** olhando apenas o que o sistema emite. E precisa ser pensada **no desenho**, não depois do incidente.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'gw', label: 'Gateway', kind: 'server', x: 10, y: 50 },
              { id: 'ped', label: 'Pedidos', kind: 'service', x: 34, y: 22 },
              { id: 'est', label: 'Estoque', kind: 'service', x: 34, y: 78 },
              { id: 'pag', label: 'Pagamento', kind: 'service', x: 62, y: 22 },
              { id: 'ant', label: 'Antifraude', kind: 'service', x: 90, y: 22 },
              { id: 'ent', label: 'Entrega', kind: 'service', x: 62, y: 78 },
            ],
            edges: [
              { from: 'gw', to: 'ped' },
              { from: 'gw', to: 'est' },
              { from: 'ped', to: 'pag' },
              { from: 'pag', to: 'ant' },
              { from: 'est', to: 'ent' },
            ],
            badges: [{ node: 'gw', text: '6 s no total', tone: 'bad' }],
          },
        },
        {
          title: 'Os três pilares',
          kind: 'conceito',
          body: [
            '**Logs** são registros de eventos individuais ("pagamento recusado para o pedido 42"): detalhe, mas caro de pesquisar em volume. **Métricas** são números agregados no tempo (requisições por segundo, p95): baratas e ótimas para alertas. **Traces** seguem **um pedido** por todos os serviços, mostrando o tempo gasto em cada trecho.',
            'Um complementa o outro: a métrica avisa que **algo** está errado, o trace mostra **onde**, o log explica **por quê**.',
          ],
          visual: {
            type: 'table',
            columns: ['Pilar', 'Responde', 'Exemplo'],
            rows: [
              ['Métricas', 'Está ruim? Quanto?', 'p95 do checkout = 3,2 s'],
              ['Traces', 'Onde está o tempo?', '2,8 s no antifraude'],
              ['Logs', 'Por que aconteceu?', '"timeout ao chamar bureau"'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Logs estruturados e correlation id',
          kind: 'conceito',
          body: [
            'Logs úteis são **estruturados** (campos `chave=valor`, geralmente em JSON), não frases soltas. E todos carregam um **identificador de correlação** (`request_id`) criado na entrada, no gateway, e **repassado em toda chamada** seguinte.',
            'Com ele, uma única busca reúne tudo o que aquele pedido fez, em qualquer serviço. Se um serviço esquecer de repassar o identificador, a corrente se quebra ali.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '10:02:01.012', level: 'INFO', msg: 'pedido recebido', fields: { svc: 'gateway', request_id: 'a91f' } },
              { ts: '10:02:01.140', level: 'INFO', msg: 'pedido criado', fields: { svc: 'pedidos', request_id: 'a91f' } },
              { ts: '10:02:01.150', level: 'INFO', msg: 'cobrança iniciada', fields: { svc: 'pagamento', request_id: 'a91f' } },
              { ts: '10:02:04.900', level: 'ERROR', msg: 'timeout no bureau', fields: { svc: 'antifraude', request_id: 'a91f' }, highlight: true },
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Para que serve um `request_id` repassado entre os serviços?',
            options: [
              'Para criptografar as mensagens entre serviços',
              'Para reunir todos os logs e spans de um mesmo pedido, mesmo em serviços diferentes',
              'Para limitar quantas requisições cada cliente pode fazer',
              'Para escolher qual instância vai atender',
            ],
            answer: 1,
            explanation:
              'O identificador de correlação é a "linha" que costura os registros de vários serviços num só pedido. Não tem função de segurança, de limite de taxa nem de balanceamento.',
          },
        },
        {
          title: 'Métricas: o que acompanhar',
          kind: 'conceito',
          body: [
            'Para cada serviço, comece pelos **sinais essenciais**: **taxa** de requisições, taxa de **erros** e **duração** (latência) em percentis como p95 e p99, não só a média. Some a isso a **saturação** (CPU, memória, tamanho de fila).',
            'Cuidado com a **cardinalidade**: rótulos com valores quase infinitos (como o `user_id`) explodem o custo das métricas. Detalhe por usuário é papel de logs e traces.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Taxa', value: 820, unit: 'req/s' },
              { label: 'Erros', value: '2,1', unit: '%', tone: 'warn', delta: '+1,6 pp' },
              { label: 'p95', value: 3200, unit: 'ms', tone: 'bad', delta: '+2.400 ms' },
              { label: 'Fila', value: 4800, unit: 'msgs', tone: 'warn' },
            ],
            chart: {
              kind: 'line',
              xLabel: 'min',
              yLabel: 'p95 (ms)',
              series: [{ name: 'p95 checkout', points: [[0, 700], [5, 760], [10, 820], [15, 3200]], tone: 'coral' }],
              markers: [{ x: 14, label: 'deploy' }],
            },
          },
        },
        {
          title: 'Traces: o tempo em cada trecho',
          kind: 'exemplo',
          body: [
            'Um **trace** é a árvore de uma requisição, e cada trecho é um **span** com início e fim. Visto como cascata, mostra de imediato quem consome o tempo: no checkout lento, **antifraude** gasta 2,8 s dos 3,2 s.',
            'Para funcionar, o contexto do trace (o identificador) precisa viajar nos cabeçalhos de cada chamada. Em tráfego alto, não se guarda 100% dos traces: usa-se **amostragem**, ficando, por exemplo, com 1% mais todos os que deram erro ou ficaram lentos.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            total: 3200,
            lanes: [
              { label: 'Gateway', segments: [{ start: 0, end: 3200, label: 'POST /checkout', tone: 'violet' }] },
              { label: 'Pedidos', segments: [{ start: 20, end: 220, label: 'cria pedido', tone: 'green' }] },
              { label: 'Pagamento', segments: [{ start: 230, end: 3150, label: 'cobra', tone: 'orange' }] },
              { label: 'Antifraude', segments: [{ start: 300, end: 3100, label: 'consulta bureau', tone: 'coral' }] },
            ],
          },
        },
        {
          title: 'O que instrumentar ao desenhar',
          kind: 'conceito',
          body: [
            'Faça da instrumentação parte do desenho de cada componente. Na **borda**: taxa, erros e latência por rota. Nos **serviços**: as mesmas três, mais tempo de cada chamada que ele faz a outros. Nas **filas**: tamanho, idade da mensagem mais antiga e mensagens na fila de erros. Nos **bancos e caches**: tempo de consulta, conexões usadas e taxa de acerto do cache.',
            'Defina também os **objetivos de nível de serviço** (SLOs) e **alerte sobre sintomas** que o usuário sente (checkout lento, erros) em vez de causas isoladas (CPU a 80%).',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Ao desenhar uma caixa no diagrama, pergunte: que três números e que identificador esta caixa emite para eu saber se está saudável?',
          },
          visual: {
            type: 'table',
            columns: ['Componente', 'O que medir'],
            rows: [
              ['Gateway', 'req/s, erros e p95 por rota'],
              ['Serviço', 'taxa, erros, duração; tempo de cada dependência'],
              ['Fila', 'tamanho, idade da mais antiga, fila de erros'],
              ['Banco e cache', 'tempo de consulta, conexões, taxa de acerto'],
            ],
            highlightRows: [2],
          },
          check: {
            type: 'multi',
            prompt: 'Quais destes são bons sinais para monitorar numa **fila de mensagens**?',
            options: [
              'Idade da mensagem mais antiga',
              'Tamanho da fila',
              'Cor do tema do painel',
              'Quantidade de mensagens na fila de erros (dead-letter)',
            ],
            answers: [0, 1, 3],
            explanation:
              'Tamanho e idade da mais antiga mostram se os consumidores acompanham o ritmo, e a fila de erros revela mensagens que não conseguiram ser processadas. A cor do painel não diz nada sobre a saúde da fila.',
          },
        },
        {
          title: 'Resumo: preparar para perguntar',
          kind: 'resumo',
          body: [
            'Métricas dizem **que** algo está errado, traces mostram **onde** e logs explicam **por quê**, desde que estruturados e ligados por um identificador de correlação. Instrumente cada componente ao desenhá-lo e alerte sobre o que o usuário sente.',
          ],
          visual: {
            type: 'table',
            columns: ['Pilar', 'Papel', 'Cuidado'],
            rows: [
              ['Métricas', 'alertar e ver tendência', 'cardinalidade baixa'],
              ['Traces', 'achar o trecho lento', 'amostragem e propagação'],
              ['Logs', 'explicar o motivo', 'estruturados, com request_id'],
            ],
          },
          callout: {
            label: 'REPARE',
            text: 'Instrumentar depois do incidente é tarde: o dado do incidente já passou.',
          },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: arquitetura de serviços',
    intro:
      'Dez questões sobre monolito e microsserviços, descoberta e gateway, lote e fluxo, tempo real e observabilidade. Leia as convenções dos cálculos.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt:
          'Uma startup tem 4 devs, um produto novo e regras de negócio que mudam toda semana. Qual é o ponto de partida mais sensato?',
        options: [
          'Um microsserviço por funcionalidade',
          'Um monolito modular, dividindo só quando houver dor real',
          'Um serviço por desenvolvedor',
          'Funções independentes para cada endpoint',
        ],
        answer: 1,
        explanation:
          'Com time pequeno e fronteiras ainda incertas, um monolito modular entrega rápido e corrige fronteiras com refatoração barata. Microsserviços cobram o custo distribuído antes de existir o problema que resolvem.',
      },
      {
        type: 'multi',
        prompt: 'Quais destes são custos que a divisão em microsserviços traz?',
        options: [
          'Chamadas entre partes passam a ser chamadas de rede, que podem falhar ou demorar',
          'Perde-se a transação única entre os dados, exigindo sagas e consistência eventual',
          'O deploy deixa de poder ser independente por serviço',
          'Depurar um pedido exige rastreamento distribuído',
        ],
        answers: [0, 1, 3],
        explanation:
          'Rede, perda da transação única e depuração distribuída são custos reais. O deploy independente é justamente um dos benefícios, não um custo.',
      },
      {
        type: 'mcq',
        prompt:
          'O que o API gateway **não** deve concentrar, sob pena de virar um monolito disfarçado?',
        options: [
          'Validação do token de autenticação',
          'Roteamento de rotas para os serviços',
          'Limite de requisições por cliente',
          'Regras de negócio, como calcular o desconto de um cupom',
        ],
        answer: 3,
        explanation:
          'O gateway cuida de preocupações transversais (autenticação, limite de taxa, roteamento). Regra de negócio pertence ao serviço dono do domínio; no gateway, ela acopla todos os serviços a ele.',
      },
      {
        type: 'output',
        prompt:
          'Um processador de fluxo usa janelas fixas de 60 segundos. Quantos eventos caem na janela [60, 120), ou seja, de 60 (inclusive) a 120 (exclusive)? Qual é o valor impresso?',
        code: 'eventos ← [5, 20, 61, 75, 130]\ncontador ← 0\npara cada t em eventos:\n  se t >= 60 e t < 120:\n    contador ← contador + 1\nescreva contador',
        answer: '2',
        explanation:
          'Só 61 e 75 estão em [60, 120). Os eventos 5 e 20 caem na janela anterior e 130 cai na seguinte. O contador termina em 2.',
      },
      {
        type: 'mcq',
        prompt:
          'Qual cenário pede **fluxo** (stream) em vez de lote?',
        options: [
          'Fechar a folha de pagamento do mês',
          'Gerar o relatório de vendas do dia seguinte às 8h',
          'Detectar e bloquear uma sequência suspeita de compras em até 2 segundos',
          'Recalcular a comissão trimestral dos vendedores',
        ],
        answer: 2,
        explanation:
          'Só a detecção de fraude perde valor se demorar horas. Os demais cenários toleram esperar um ciclo, o que favorece o lote por ser mais simples e barato.',
      },
      {
        type: 'numeric',
        prompt:
          '**600.000 clientes** fazem polling, cada um a cada **5 segundos**. Quantas requisições por segundo, em média, chegam ao servidor? (Distribuição uniforme, sem pico.)',
        answer: 120000,
        unit: 'req/s',
        explanation:
          'Cada cliente faz 1 requisição a cada 5 s, ou seja, 0,2 req/s. Então 600.000 × 0,2 = 120.000 req/s (equivalente a 600.000 ÷ 5). A maioria das respostas é "sem novidade": é o custo do polling.',
      },
      {
        type: 'order',
        prompt: 'Ordene o ciclo de um **long polling**.',
        items: [
          'O cliente envia uma requisição perguntando por novidades',
          'O servidor mantém a requisição aberta, sem responder',
          'Acontece um evento relevante',
          'O servidor responde com o evento',
          'O cliente faz imediatamente uma nova requisição',
        ],
        explanation:
          'A marca do long polling é o servidor segurar a pergunta até haver algo a dizer. Ao receber a resposta, o cliente reabre a espera logo em seguida para não perder o próximo evento.',
      },
      {
        type: 'mcq',
        prompt:
          'Um sistema de notificações mantém 1 milhão de conexões abertas distribuídas em 20 servidores. Um evento precisa chegar a um usuário cuja conexão está em **um deles**. Qual desenho resolve de forma escalável?',
        options: [
          'Cada serviço consulta periodicamente todos os 20 servidores para descobrir onde o usuário está',
          'Um barramento pub/sub em que os servidores de conexão assinam os eventos e repassam aos usuários que mantêm',
          'Forçar todos os usuários a se conectarem ao mesmo servidor',
          'Trocar as conexões por polling a cada milissegundo',
        ],
        answer: 1,
        explanation:
          'Com pub/sub, quem produz o evento não precisa saber onde está cada usuário: os servidores de conexão recebem e entregam às conexões que seguram (fan-out). Concentrar todos em um servidor não escala, e polling a cada ms multiplicaria a carga.',
      },
      {
        type: 'bugline',
        prompt:
          'Em qual linha está o bug que **quebra o rastreamento** do pedido entre os serviços?',
        code: 'função tratar(req):\n  id ← req.cabecalho["x-request-id"]\n  log.info("recebido", id)\n  resp ← http.get(servicoPagamentos, "/cobrar")\n  log.info("cobrança feita", id)\n  retorne resp',
        answer: 4,
        explanation:
          'Na linha 4 a chamada ao serviço de pagamento não repassa o `x-request-id`. O próximo serviço cria outro identificador ou nenhum, e os logs e traces daquele pedido deixam de se ligar.',
      },
      {
        type: 'multi',
        prompt: 'Quais afirmações sobre observabilidade estão corretas?',
        options: [
          'Métricas são boas para alertar que algo está errado e ver tendências',
          'Traces mostram em qual serviço um pedido gastou mais tempo',
          'Colocar `user_id` como rótulo de métrica é uma boa prática porque dá detalhe por usuário',
          'Logs estruturados com request_id permitem reunir tudo o que um pedido fez',
        ],
        answers: [0, 1, 3],
        explanation:
          'Métricas alertam, traces localizam e logs estruturados com identificador explicam. Rótulos de cardinalidade altíssima, como `user_id`, explodem o custo das métricas: detalhe por usuário é papel de logs e traces.',
      },
    ],
  },
};
