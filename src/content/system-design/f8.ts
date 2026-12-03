import type { FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Encurtador de URLs: o desenho cresce a cada passo (mesmos ids de nó). */
const urlFlow = (stage: 1 | 2 | 3, over: Partial<FlowVisual> = {}): FlowVisual => {
  const nodes: FlowVisual['nodes'] = [
    { id: 'cli', label: 'Navegador', kind: 'client', x: 8, y: 50 },
    { id: 'api', label: 'API', kind: 'server', x: 38, y: 50 },
    { id: 'db', label: 'Banco', kind: 'db', x: 90, y: 50 },
  ];
  const edges: FlowVisual['edges'] = [
    { from: 'cli', to: 'api', label: 'GET /aB3xK9z' },
    { from: 'api', to: 'db', label: 'busca código' },
  ];
  if (stage >= 2) {
    nodes.push({ id: 'cache', label: 'Cache', kind: 'cache', x: 64, y: 18 });
    edges.push({ from: 'api', to: 'cache', label: 'primeiro' });
  }
  if (stage >= 3) {
    nodes.push({ id: 'ids', label: 'Gerador de ids', kind: 'service', icon: 'hash', x: 38, y: 84 });
    edges.push({ from: 'api', to: 'ids', label: 'faixa de ids', dashed: true });
  }
  return { type: 'flow', nodes, edges, ...over };
};

/** Feed de notícias: fan-out na escrita (mesmos ids entre passos). */
const feedFlow = (stage: 1 | 2 | 3, over: Partial<FlowVisual> = {}): FlowVisual => {
  const nodes: FlowVisual['nodes'] = [
    { id: 'autor', label: 'Autor', kind: 'user', x: 8, y: 50 },
    { id: 'api', label: 'API de posts', kind: 'server', x: 32, y: 50 },
    { id: 'posts', label: 'Posts', kind: 'db', x: 60, y: 18 },
  ];
  const edges: FlowVisual['edges'] = [
    { from: 'autor', to: 'api', label: 'publica' },
    { from: 'api', to: 'posts', label: 'grava' },
  ];
  if (stage >= 2) {
    nodes.push(
      { id: 'fila', label: 'Fila', kind: 'queue', x: 60, y: 50 },
      { id: 'workers', label: 'Workers de fan-out', kind: 'service', icon: 'split', x: 82, y: 50 },
      { id: 'feeds', label: 'Feeds (Redis)', kind: 'cache', x: 82, y: 84 },
    );
    edges.push(
      { from: 'api', to: 'fila', label: 'evento' },
      { from: 'fila', to: 'workers' },
      { from: 'workers', to: 'feeds', label: 'insere em cada feed' },
    );
  }
  if (stage >= 3) {
    nodes.push({ id: 'leitor', label: 'Leitor', kind: 'user', x: 36, y: 84 });
    edges.push({ from: 'leitor', to: 'feeds', label: 'lê o feed' });
  }
  return { type: 'flow', nodes, edges, ...over };
};

/** Chat: dois usuários em gateways diferentes. */
const chatFlow = (stage: 1 | 2 | 3, over: Partial<FlowVisual> = {}): FlowVisual => {
  const nodes: FlowVisual['nodes'] = [
    { id: 'ana', label: 'Ana', kind: 'client', icon: 'smartphone', x: 8, y: 22 },
    { id: 'gw1', label: 'Gateway 1', kind: 'server', x: 34, y: 22 },
    { id: 'msg', label: 'Serviço de mensagens', kind: 'service', icon: 'message-square', x: 60, y: 50 },
    { id: 'db', label: 'Mensagens', kind: 'db', x: 88, y: 50 },
  ];
  const edges: FlowVisual['edges'] = [
    { from: 'ana', to: 'gw1', label: 'WebSocket' },
    { from: 'gw1', to: 'msg', label: 'envia' },
    { from: 'msg', to: 'db', label: 'grava' },
  ];
  if (stage >= 2) {
    nodes.push(
      { id: 'bruno', label: 'Bruno', kind: 'client', icon: 'smartphone', x: 8, y: 78 },
      { id: 'gw2', label: 'Gateway 2', kind: 'server', x: 34, y: 78 },
    );
    edges.push({ from: 'bruno', to: 'gw2', label: 'WebSocket' }, { from: 'msg', to: 'gw2', label: 'entrega' });
  }
  if (stage >= 3) {
    nodes.push({ id: 'reg', label: 'Registro: quem está onde', kind: 'cache', x: 88, y: 18 });
    edges.push({ from: 'msg', to: 'reg', label: 'onde está Bruno?' });
  }
  return { type: 'flow', nodes, edges, ...over };
};

/** Fila de pagamentos: do síncrono ao confiável. */
const payFlow = (stage: 1 | 2 | 3, over: Partial<FlowVisual> = {}): FlowVisual => {
  const nodes: FlowVisual['nodes'] = [
    { id: 'loja', label: 'Loja', kind: 'client', x: 8, y: 50 },
    { id: 'api', label: 'API de pagamentos', kind: 'server', x: 36, y: 50 },
    { id: 'prov', label: 'Provedor externo', kind: 'service', icon: 'credit-card', x: 90, y: 20 },
  ];
  const edges: FlowVisual['edges'] = [
    { from: 'loja', to: 'api', label: 'POST /pagamentos' },
    { from: 'api', to: 'prov', label: 'cobra' },
  ];
  if (stage >= 2) {
    nodes.push(
      { id: 'db', label: 'Banco de pagamentos', kind: 'db', x: 36, y: 84 },
      { id: 'fila', label: 'Fila', kind: 'queue', x: 62, y: 50 },
    );
    edges.push({ from: 'api', to: 'db', label: 'grava intenção' }, { from: 'api', to: 'fila', label: 'enfileira' });
    edges.splice(1, 1, { from: 'fila', to: 'prov', label: 'worker cobra' });
  }
  if (stage >= 3) {
    nodes.push({ id: 'conc', label: 'Conciliação diária', kind: 'service', icon: 'scale', x: 90, y: 80 });
    edges.push({ from: 'db', to: 'conc', label: 'nossos registros' }, { from: 'prov', to: 'conc', label: 'extrato' });
  }
  return { type: 'flow', nodes, edges, ...over };
};

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'system-design-f8',
  title: 'Sistemas completos',
  summary:
    'Reúna tudo numa entrevista de design: requisitos, números, desenho inicial, gargalo e evolução, aplicados a um encurtador de URLs, um feed, um chat e uma fila de pagamentos.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sd-do-requisito-ao-desenho',
      title: 'Do requisito ao desenho: HLD e LLD',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Um roteiro para atacar qualquer problema de design: perguntar, estimar, desenhar o macro, achar o gargalo e detalhar.',
      objectives: [
        'Diferenciar design de alto nível (HLD) e de baixo nível (LLD)',
        'Separar requisitos funcionais de não funcionais',
        'Fazer uma estimativa de guardanapo de requisições e armazenamento',
        'Seguir o roteiro requisitos, números, desenho, gargalo e evolução',
      ],
      steps: [
        {
          title: '"Projete o Instagram em 45 minutos"',
          kind: 'problema',
          body: [
            'Numa entrevista de design (ou na primeira reunião de um projeto real), alguém diz: "projete um sistema de fotos". O erro mais comum é sair desenhando caixas de imediato. Sem saber **o que** precisa ser feito e **para quantas pessoas**, qualquer desenho é um chute.',
            'Um bom design começa com **perguntas**. O desenho em si é o penúltimo passo, não o primeiro.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'pedido', label: 'Projete um sistema de fotos', kind: 'box', icon: 'lightbulb', x: 14, y: 50 },
              { id: 'caixas', label: 'Sair desenhando caixas', kind: 'box', icon: 'layout-grid', x: 86, y: 28 },
              { id: 'perg', label: 'Perguntar primeiro', kind: 'box', icon: 'search', x: 86, y: 74 },
            ],
            edges: [
              { from: 'pedido', to: 'caixas', label: 'chute', dashed: true },
              { from: 'pedido', to: 'perg', label: 'caminho certo' },
            ],
            activeNodes: ['pedido', 'perg'],
            activeEdges: ['pedido>perg'],
            badges: [{ node: 'caixas', text: 'sem base', tone: 'bad' }],
          },
        },
        {
          title: 'HLD e LLD',
          kind: 'conceito',
          body: [
            'O **design de alto nível** (HLD) mostra os grandes blocos e como conversam: clientes, balanceador, serviços, bancos, filas, cache. Responde "que peças existem e por quê?".',
            'O **design de baixo nível** (LLD) desce dentro de uma peça: tabelas e índices, contratos da API, classes, algoritmos, formato das mensagens. Na prática, você faz o HLD inteiro primeiro e detalha (LLD) só as partes mais críticas.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'HLD: alto nível',
              points: ['Componentes e setas', 'Escolha de bancos, filas e cache', 'Onde estão os gargalos'],
              tone: 'violet',
            },
            right: {
              title: 'LLD: baixo nível',
              points: ['Esquema de tabelas e índices', 'Endpoints, payloads, erros', 'Algoritmos e estruturas de dados'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'Requisitos: o que e quão bem',
          kind: 'conceito',
          body: [
            '**Requisitos funcionais** dizem o que o sistema faz: "o usuário publica uma foto", "o usuário vê o feed". **Requisitos não funcionais** dizem **quão bem**: latência, disponibilidade, consistência, durabilidade, escala. São eles que mais moldam a arquitetura.',
            'Defina também o que fica **fora do escopo** ("sem busca, sem anúncios, por enquanto"). Isso protege o tempo e mostra maturidade.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Funcionais dizem o que construir; não funcionais decidem como. Dois sistemas com as mesmas telas podem ter arquiteturas opostas.',
          },
          visual: {
            type: 'table',
            columns: ['Tipo', 'Exemplo (sistema de fotos)'],
            rows: [
              ['Funcional', 'publicar foto, seguir pessoas, ver feed'],
              ['Não funcional: escala', '10 milhões de usuários ativos por dia'],
              ['Não funcional: latência', 'feed abre em menos de 300 ms'],
              ['Não funcional: disponibilidade', '99,95% (leitura pode ser levemente atrasada)'],
              ['Fora do escopo', 'stories, anúncios, busca'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Contas de guardanapo',
          kind: 'exemplo',
          body: [
            'Com a escala em mãos, estime. Usuários ativos por dia (DAU) × ações por usuário ÷ **86.400 s** dá a taxa média. Para o pico, multiplique por 2 a 10. E armazenamento = itens × tamanho × tempo de retenção.',
            'Exemplo: 10 milhões de DAU, 5 requisições por usuário por dia: 50 milhões ÷ 86.400 ≈ **579 req/s** na média. Não precisa ser exato: o objetivo é saber se são 5, 500 ou 50.000 por segundo.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: `DAU            = 10.000.000\nreq por usuário = 5 / dia\ntotal/dia      = 50.000.000\nmédia          = 50.000.000 / 86.400\n               ≈ 579 req/s\npico (×5)      ≈ 2.900 req/s`,
            highlight: [4, 5, 6],
            note: 'A ordem de grandeza decide: um servidor? dez? mil?',
          },
          check: {
            type: 'numeric',
            prompt: 'Um app tem 20 milhões de DAU, cada um faz 3 requisições por dia. Qual é a taxa média, em req/s? (Use 86.400 s por dia e arredonde para o inteiro.)',
            answer: 694,
            tolerancePercent: 1,
            unit: 'req/s',
            explanation: '20.000.000 × 3 = 60.000.000 por dia. 60.000.000 ÷ 86.400 ≈ 694,4 req/s na média.',
          },
        },
        {
          title: 'API e modelo de dados',
          kind: 'conceito',
          body: [
            'Com o escopo e os números, defina a **API** (poucos endpoints, bem escolhidos) e o **modelo de dados**: quais entidades, quais campos, qual é a chave de acesso principal. A pergunta-guia é: **como esses dados serão lidos e escritos?**',
            'Aqui nasce a escolha de banco (lição de Dados) e a chave de particionamento. Se 90% do tráfego é "ler o feed", a estrutura precisa deixar essa leitura barata.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: `POST /fotos            -> publica (autenticado)\nGET  /feed?cursor=...  -> 20 itens + próximo cursor\nPOST /seguir/{id}      -> segue alguém\n\nfoto(id, autor_id, url, criada_em)\nseguidor(seguidor_id, seguido_id)\n\nleitura principal: feed por usuário`,
            highlight: [1, 2, 5],
          },
        },
        {
          title: 'Desenho inicial e o gargalo',
          kind: 'conceito',
          body: [
            'Comece **simples**: cliente, servidor de aplicação, banco. Depois, com os números, pergunte: **o que quebra primeiro?** Leitura? Escrita? Armazenamento? Latência de uma dependência? É o **gargalo**, e ele determina o próximo componente a acrescentar (cache, réplicas, fila, sharding).',
            'Esse ciclo, desenho simples → gargalo → evolução, é o coração do design de sistemas. Cada peça nova existe por causa de um número que não fechava.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'cli', label: 'Cliente', kind: 'client', x: 10, y: 50 },
              { id: 'app', label: 'Servidor de aplicação', kind: 'server', x: 46, y: 50 },
              { id: 'db', label: 'Banco', kind: 'db', x: 86, y: 50 },
            ],
            edges: [
              { from: 'cli', to: 'app', label: '2.900 req/s no pico' },
              { from: 'app', to: 'db', label: 'leituras do feed' },
            ],
            activeNodes: ['cli', 'app', 'db'],
            packets: [{ edge: 'app>db', label: 'feed', color: 'coral' }],
            badges: [{ node: 'db', text: 'gargalo: leitura', tone: 'bad' }],
          },
        },
        {
          title: 'O roteiro completo',
          kind: 'exemplo',
          body: [
            'Seis passos servem para quase qualquer problema: **1)** requisitos e escopo; **2)** números; **3)** API e dados; **4)** desenho inicial; **5)** gargalo e evolução; **6)** trade-offs assumidos em voz alta ("escolhi consistência eventual porque...").',
            'Falar os **trade-offs** é o que separa um desenho decorado de um desenho pensado: não existe arquitetura sem custo, e quem projeta deve dizer qual custo aceitou e por quê.',
          ],
          visual: {
            type: 'table',
            columns: ['#', 'Passo', 'Pergunta-guia'],
            rows: [
              ['1', 'Requisitos', 'O que faz? Quão bem? O que fica de fora?'],
              ['2', 'Números', 'Quantas req/s? Quantos GB?'],
              ['3', 'API e dados', 'Como lê e como escreve?'],
              ['4', 'Desenho inicial', 'Qual é a versão mais simples que funciona?'],
              ['5', 'Gargalo e evolução', 'O que quebra primeiro? Qual peça resolve?'],
              ['6', 'Trade-offs', 'O que sacrifiquei e por quê?'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Sua vez: por onde começar',
          kind: 'pratica',
          body: ['Alguém pede "projete um sistema de chat" e você tem 45 minutos. Qual é o melhor primeiro passo?'],
          visual: {
            type: 'table',
            columns: ['Primeiro passo', 'Resultado'],
            rows: [
              ['Escolher o banco de dados', 'cedo demais: faltam requisitos'],
              ['Desenhar 20 microsserviços', 'sem números, é chute'],
              ['Perguntar: 1:1 ou grupos? quantos usuários? histórico?', 'reduz a incerteza'],
            ],
            highlightRows: [2],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual é o melhor primeiro passo ao receber o pedido "projete um sistema de chat"?',
            options: [
              'Escolher entre MySQL e MongoDB',
              'Esclarecer requisitos e escala: conversas 1:1 ou em grupo, quantos usuários, histórico',
              'Desenhar os 20 microsserviços',
              'Começar a codificar o servidor WebSocket',
            ],
            answer: 1,
            explanation:
              'Sem requisitos e números, qualquer escolha é arbitrária. Perguntar define o escopo, a escala e as garantias, e só então as decisões de arquitetura têm base.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**HLD** mostra as peças e a conversa entre elas; **LLD** detalha tabelas, APIs e algoritmos das partes críticas. Comece por **requisitos** (funcionais e não funcionais), faça **contas de guardanapo** com 86.400 s por dia, desenhe o simples, ache o **gargalo** e evolua.',
            'Nas próximas quatro lições você aplica esse roteiro a sistemas conhecidos: encurtador de URLs, feed de notícias, chat e fila de pagamentos.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'req', label: 'Requisitos', kind: 'box', icon: 'clipboard-list', x: 10, y: 28 },
              { id: 'num', label: 'Números', kind: 'box', icon: 'calculator', x: 36, y: 72 },
              { id: 'des', label: 'Desenho', kind: 'box', icon: 'layout-grid', x: 62, y: 28 },
              { id: 'gar', label: 'Gargalo e evolução', kind: 'box', icon: 'trending-up', x: 88, y: 72 },
            ],
            edges: [
              { from: 'req', to: 'num' },
              { from: 'num', to: 'des' },
              { from: 'des', to: 'gar' },
              { from: 'gar', to: 'des', label: 'repete', dashed: true },
            ],
            activeNodes: ['req', 'num', 'des', 'gar'],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sd-projete-encurtador-url',
      title: 'Projete um encurtador de URLs',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Estudo de caso completo: transformar links longos em curtos e redirecionar milhões de vezes por dia.',
      objectives: [
        'Levantar requisitos e estimar tráfego e armazenamento do encurtador',
        'Gerar códigos curtos únicos com base62 sem colisões',
        'Escalar a leitura com cache e escolher entre redirect 301 e 302',
        'Justificar os trade-offs do desenho final',
      ],
      steps: [
        {
          title: 'Requisitos',
          kind: 'problema',
          body: [
            'A entrevistadora pede: "projete um encurtador de URLs, como o bit.ly". Primeiro, perguntas. **Funcional:** criar um link curto a partir de um longo; ao acessar o curto, redirecionar. Opcionais: alias personalizado e expiração. **Não funcional:** redirecionamento muito rápido, alta disponibilidade, códigos que não se repetem.',
            'Combinados: 100 milhões de links novos por mês, leitura 100 vezes maior que escrita, dados guardados por 5 anos.',
          ],
          visual: {
            type: 'table',
            columns: ['Requisito', 'Decisão'],
            rows: [
              ['Criar link curto', 'POST /links { url }'],
              ['Redirecionar', 'GET /{codigo} -> 301 ou 302'],
              ['Escala', '100 milhões de links novos/mês'],
              ['Proporção', 'leitura : escrita = 100 : 1'],
              ['Disponibilidade', 'redirecionar quase nunca pode falhar'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Números de guardanapo',
          kind: 'exemplo',
          body: [
            'Escritas: 100 milhões ÷ (30 × 86.400 s) ≈ **38,6 por segundo**. Leituras: 100× isso, **≈ 3.860 por segundo** na média. Armazenamento: 100 milhões × 12 meses × 5 anos = **6 bilhões** de links; a ~500 bytes cada, dá **3 TB**.',
            'Conclusão: tráfego baixo para um banco decente, **leitura domina**, e 3 TB cabem tranquilos num cluster. O difícil não é o volume, é a **latência de leitura** e a geração de códigos únicos.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'escritas', value: '≈ 39', unit: '/s', tone: 'ok' },
              { label: 'leituras', value: '≈ 3.860', unit: '/s', tone: 'warn', delta: '100× as escritas' },
              { label: 'links em 5 anos', value: '6 bi', unit: '', tone: 'ok' },
              { label: 'armazenamento', value: '≈ 3', unit: 'TB', tone: 'ok', delta: '500 B por link' },
            ],
          },
        },
        {
          title: 'O código curto',
          kind: 'conceito',
          body: [
            'Usaremos **base62**: os 62 símbolos `0-9`, `A-Z`, `a-z`. Com 7 caracteres há 62^7 ≈ **3,5 trilhões** de combinações, muito mais que os 6 bilhões necessários. Com 6 caracteres seriam 56,8 bilhões: ainda sobra, mas com folga menor.',
            'Como gerar? **Hash da URL cortado** é simples, mas dá colisões e a mesma URL gera o mesmo código. Um **contador** global é único e sem colisão, mas é um ponto de coordenação. Uma **faixa de ids** entregue a cada servidor resolve: cada um consome seu bloco sozinho.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Código = id numérico único convertido para base62. A unicidade vem do id, não de um hash que pode colidir.',
          },
          visual: {
            type: 'table',
            columns: ['Estratégia', 'Prós', 'Contras'],
            rows: [
              ['Hash da URL cortado', 'simples, sem estado', 'colisões; precisa checar e tentar de novo'],
              ['Contador global + base62', 'sem colisão, curto', 'ponto de coordenação'],
              ['Faixas de ids por servidor', 'sem colisão, sem gargalo', 'ids saltam; precisa de um alocador'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'Desenho inicial',
          kind: 'exemplo',
          body: [
            'A versão mais simples: o navegador chama a API, que consulta um banco com a tabela `links(codigo, url, criado_em, expira_em)`, chave primária em `codigo`. O redirecionamento é uma busca por chave.',
            'Isso já funciona e aguenta as 39 escritas por segundo com folga. Mas toda leitura vai ao banco, e 3.860 por segundo (mais os picos) é um bom motivo para olhar o próximo passo.',
          ],
          visual: urlFlow(1, {
            activeNodes: ['cli', 'api', 'db'],
            packets: [{ edge: 'api>db', label: 'codigo', color: 'coral' }],
            badges: [{ node: 'db', text: '3.860 leituras/s', tone: 'warn' }],
          }),
        },
        {
          title: 'Gargalo: a leitura',
          kind: 'problema',
          body: [
            'Os links populares são acessados milhares de vezes e **raramente mudam**: perfeitos para **cache**. Um Redis na frente do banco guarda `codigo → url`; a maioria dos acessos (digamos 90%) nunca chega ao banco, e a resposta cai para poucos milissegundos.',
            'Com 90% de acertos no cache, o banco cai de 3.860 para ≈ 386 leituras por segundo. Para links expirados ou apagados, invalide a chave ou use uma validade (TTL) menor que a expiração.',
          ],
          visual: urlFlow(2, {
            activeNodes: ['cli', 'api', 'cache'],
            activeEdges: ['cli>api', 'api>cache'],
            packets: [{ edge: 'api>cache', label: 'acerto', color: 'green' }],
            badges: [
              { node: 'cache', text: '90% acertos', tone: 'ok' },
              { node: 'db', text: '≈ 386 leituras/s', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'Evolução: ids sem gargalo',
          kind: 'exemplo',
          body: [
            'Para criar links sem coordenação a cada requisição, um pequeno **serviço de ids** entrega faixas (por exemplo, 1.000 ids por vez) a cada servidor da API. Cada servidor gera códigos localmente a partir da sua faixa e só volta a pedir quando acabar.',
            'Se um servidor cair, perde-se o resto da faixa (ids "queimados"). Não é problema: com 3,5 trilhões de códigos possíveis, desperdiçar alguns milhares é irrelevante.',
          ],
          visual: urlFlow(3, {
            activeNodes: ['api', 'ids'],
            activeEdges: ['api>ids'],
            packets: [{ edge: 'api>ids', label: 'ids 5.000–5.999', color: 'violet' }],
            badges: [{ node: 'ids', text: 'só entrega faixas', tone: 'info' }],
          }),
          check: {
            type: 'output',
            prompt: 'A função converte um id em base62 (alfabeto `0-9A-Za-z`, nessa ordem). Qual é o código do id 125?',
            code: 'alfabeto ← "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"\n// 125 = 2 × 62 + 1\nescreva base62(125)',
            answer: '21',
            explanation: '125 ÷ 62 dá 2 e resto 1. O dígito mais alto é o símbolo na posição 2 ("2") e o mais baixo, o da posição 1 ("1"): o código é "21".',
          },
        },
        {
          title: 'Trade-off: 301 ou 302?',
          kind: 'conceito',
          body: [
            'O **301** (permanente) permite que o navegador **guarde** o destino e nem volte ao seu servidor: menos carga, mas você **perde as estatísticas** de cliques. O **302** (temporário) faz toda visita passar por você: custa mais, mas permite contar acessos, trocar o destino e expirar o link.',
            'Como o negócio de um encurtador costuma ser medir cliques, a escolha comum é o **302**, aceitando mais tráfego em troca de dados. Os cliques entram numa **fila** e são contados fora do caminho do redirecionamento.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: '301 permanente',
              points: ['Navegador guarda o destino', 'Menos carga no servidor', 'Sem contagem confiável de cliques'],
              tone: 'violet',
            },
            right: {
              title: '302 temporário',
              points: ['Toda visita passa por você', 'Estatísticas e troca de destino', 'Mais tráfego nos servidores'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'Sua vez: o que muda',
          kind: 'pratica',
          body: ['O produto agora exige que links possam ser **desativados na hora** por denúncia de golpe. Que decisão fica mais importante?'],
          visual: urlFlow(3, {
            activeNodes: ['cli', 'api', 'cache', 'db'],
            badges: [{ node: 'cache', text: 'pode servir link desativado?', tone: 'warn' }],
          }),
          check: {
            type: 'mcq',
            prompt: 'Para desativar links imediatamente, o que o desenho precisa garantir?',
            options: [
              'Usar 301, pois o navegador esquece o link',
              'Invalidar a entrada no cache ao desativar e usar 302',
              'Aumentar o tamanho do código para 10 caracteres',
              'Trocar a base62 por base64',
            ],
            answer: 1,
            explanation:
              'Com 301, o navegador pode continuar redirecionando sem consultar você. Com 302 e invalidação do cache na desativação, a próxima visita já encontra o link desativado.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Números: ≈ 39 escritas/s, ≈ 3.860 leituras/s, ≈ 3 TB em 5 anos. **Leitura domina**, então: cache na frente do banco, código **base62 de 7 caracteres** (3,5 trilhões) vindo de ids únicos, entregues em faixas.',
            'Trade-offs assumidos: **302** (estatísticas e controle) em vez de 301 (menos carga); cache com invalidação (menos leituras no banco, um pouco mais de complexidade); ids "queimados" aceitos.',
          ],
          visual: urlFlow(3, {
            activeNodes: ['cli', 'api', 'cache', 'db', 'ids'],
            badges: [
              { node: 'cache', text: '90% acertos', tone: 'ok' },
              { node: 'ids', text: 'faixas de ids', tone: 'info' },
            ],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sd-projete-feed-noticias',
      title: 'Projete um feed de notícias',
      minutes: 12,
      level: 'Avançado',
      summary: 'Estudo de caso: montar a linha do tempo de quem você segue, comparando fan-out na leitura e na escrita e o problema da celebridade.',
      objectives: [
        'Estimar escritas e leituras de um feed e ver qual domina',
        'Comparar fan-out na leitura e fan-out na escrita',
        'Identificar o problema da celebridade e a solução híbrida',
        'Explicar paginação por cursor e o trade-off de consistência do feed',
      ],
      steps: [
        {
          title: 'Requisitos',
          kind: 'problema',
          body: [
            'Pedido: "projete o feed de uma rede social". **Funcionais:** publicar um post; seguir pessoas; ver o feed com os posts de quem sigo, do mais recente para o mais antigo. **Não funcionais:** o feed abre em menos de 200 ms; pode estar alguns segundos atrasado (consistência eventual); alta disponibilidade.',
            'Escala combinada: 100 milhões de DAU, cada um abre o feed 10 vezes por dia; 10 milhões de posts por dia; cada usuário tem em média 200 seguidores.',
          ],
          visual: {
            type: 'table',
            columns: ['Requisito', 'Decisão'],
            rows: [
              ['Publicar', 'POST /posts'],
              ['Ver o feed', 'GET /feed?cursor=... (20 itens por página)'],
              ['Latência', 'feed abre em < 200 ms'],
              ['Consistência', 'eventual: atraso de segundos é aceitável'],
              ['Escala', '100 mi DAU, 10 mi posts/dia, 200 seguidores em média'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Números de guardanapo',
          kind: 'exemplo',
          body: [
            'Posts: 10 milhões ÷ 86.400 ≈ **116 por segundo**. Leituras do feed: 100 milhões × 10 = 1 bilhão por dia ÷ 86.400 ≈ **11.574 por segundo**. Leitura é **100 vezes** maior que escrita: o desenho precisa fazer a leitura ser barata.',
            'Guarde também este número: se cada post for copiado para o feed de cada seguidor, são 10 milhões × 200 = 2 bilhões de inserções por dia, ≈ **23.148 por segundo**. Mais que as leituras, mas **assíncrono**, fora do caminho do usuário.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'posts', value: '≈ 116', unit: '/s', tone: 'ok' },
              { label: 'leituras do feed', value: '≈ 11.574', unit: '/s', tone: 'warn' },
              { label: 'inserções se copiar o post', value: '≈ 23.148', unit: '/s', tone: 'warn', delta: '10 mi × 200 ÷ 86.400' },
            ],
          },
        },
        {
          title: 'Fan-out na leitura',
          kind: 'conceito',
          body: [
            'A ideia mais simples: guardar só os posts. Quando alguém abre o feed, o servidor busca a lista de **quem ele segue**, pega os posts recentes de **cada um** e **junta e ordena**. Chama-se **fan-out na leitura** (ou "pull").',
            'Escrever é baratíssimo (1 inserção por post). Mas **ler fica caro**: um usuário que segue 500 pessoas dispara centenas de consultas a cada abertura do feed, a 11.574 aberturas por segundo.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'leitor', label: 'Leitor', kind: 'user', x: 8, y: 50 },
              { id: 'api', label: 'API do feed', kind: 'server', x: 36, y: 50 },
              { id: 'seg', label: 'Quem eu sigo', kind: 'db', x: 80, y: 20 },
              { id: 'posts', label: 'Posts', kind: 'db', x: 80, y: 80 },
            ],
            edges: [
              { from: 'leitor', to: 'api', label: 'abre o feed' },
              { from: 'api', to: 'seg', label: '1. lista de 500' },
              { from: 'api', to: 'posts', label: '2. posts de cada um' },
            ],
            activeNodes: ['leitor', 'api', 'seg', 'posts'],
            packets: [{ edge: 'api>posts', label: '500 consultas', color: 'coral' }],
            badges: [{ node: 'posts', text: 'leitura cara', tone: 'bad' }],
          },
        },
        {
          title: 'Fan-out na escrita',
          kind: 'conceito',
          body: [
            'Inverta o custo: quando alguém **publica**, um worker copia o id do post para o **feed pré-montado** de cada seguidor (uma lista por usuário, num Redis). Ler o feed vira buscar **uma lista pronta**: uma consulta só. É o **fan-out na escrita** (ou "push").',
            'O trabalho pesado é feito assíncrono, por **fila e workers**, então a publicação responde rápido e o feed se atualiza em segundos (consistência eventual, que aceitamos nos requisitos).',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Se a leitura é muito mais frequente que a escrita, pague na escrita: pré-calcule o feed uma vez e leia barato milhares de vezes.',
          },
          visual: feedFlow(3, {
            activeNodes: ['autor', 'api', 'fila', 'workers', 'feeds', 'leitor'],
            packets: [
              { edge: 'workers>feeds', label: 'post 9, 200×', color: 'violet' },
              { edge: 'leitor>feeds', label: '1 leitura', color: 'green' },
            ],
            badges: [{ node: 'feeds', text: 'lista pronta por usuário', tone: 'ok' }],
          }),
        },
        {
          title: 'O problema da celebridade',
          kind: 'problema',
          body: [
            'A conta média tem 200 seguidores, mas uma celebridade tem **50 milhões**. Um único post dela geraria 50 milhões de inserções, que levam minutos e atrasam todo o resto da fila. É o **problema da celebridade** (ou do "hot user").',
            'E a maior parte desse trabalho é desperdiçada: muitos desses seguidores nem vão abrir o app hoje. Fan-out na escrita puro não escala para quem tem audiência gigante.',
          ],
          visual: feedFlow(2, {
            activeNodes: ['autor', 'fila', 'workers', 'feeds'],
            badges: [
              { node: 'autor', text: '50 mi de seguidores', tone: 'warn' },
              { node: 'workers', text: '50 mi de inserções por post', tone: 'bad' },
            ],
          }),
          check: {
            type: 'mcq',
            prompt: 'Por que fan-out na escrita puro é um problema para uma conta com 50 milhões de seguidores?',
            options: [
              'Um post gera 50 milhões de inserções, atrasando a fila e desperdiçando trabalho',
              'O banco de posts não aceita textos longos',
              'O leitor passa a precisar de 50 milhões de consultas',
              'O Redis não suporta listas',
            ],
            answer: 0,
            explanation:
              'O custo da publicação cresce com o número de seguidores. Um post de celebridade vira uma avalanche de escritas, muitas para quem nem vai abrir o app. O leitor continua com uma consulta só.',
          },
        },
        {
          title: 'A solução híbrida',
          kind: 'exemplo',
          body: [
            'Faça o **híbrido**: para contas comuns, fan-out na **escrita**; para celebridades (acima de, digamos, 100 mil seguidores), **não** copie. Na leitura, o servidor pega o feed pré-montado e **junta** os posts recentes das poucas celebridades que a pessoa segue, ordenando por data.',
            'O leitor típico segue só algumas celebridades, então a junção é pequena. É assim que sistemas reais equilibram custo de escrita e de leitura.',
          ],
          visual: {
            type: 'table',
            columns: ['Tipo de conta', 'Estratégia', 'Quando o custo é pago'],
            rows: [
              ['Comum (≤ 100 mil seguidores)', 'fan-out na escrita', 'na publicação, assíncrono'],
              ['Celebridade (> 100 mil)', 'fan-out na leitura', 'ao abrir o feed, poucas contas'],
              ['Feed final', 'lista pronta + junção das celebridades', 'na leitura, barato'],
            ],
            highlightRows: [0, 1],
          },
        },
        {
          title: 'Paginação e trade-offs',
          kind: 'exemplo',
          body: [
            'Paginar com `OFFSET 40` pula linhas lendo-as e duplica posts quando chegam novos. Use **cursor**: "me dê 20 itens com id menor que X". É estável e rápido, pois cada página parte de um ponto exato.',
            'Trade-offs assumidos: feed **eventualmente consistente** (segundos de atraso aceitos), mais **armazenamento** (cópias de ids nos feeds, guardando só os ~800 mais recentes), mais **complexidade** (o híbrido e a fila) em troca de leitura barata.',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: `-- ruim: pula linhas e duplica itens\nSELECT * FROM feed_item\n WHERE usuario_id = 7\n ORDER BY post_id DESC OFFSET 40 LIMIT 20;\n\n-- bom: cursor\nSELECT * FROM feed_item\n WHERE usuario_id = 7 AND post_id < 9120\n ORDER BY post_id DESC LIMIT 20;`,
            highlight: [4, 9],
          },
        },
        {
          title: 'Sua vez: conta de fan-out',
          kind: 'pratica',
          body: ['Recalcule o custo do fan-out na escrita para outro cenário e veja se ainda compensa.'],
          visual: {
            type: 'code',
            lang: 'text',
            code: `posts/dia      = 10.000.000\nseguidores     = 200\ninserções/dia  = 2.000.000.000\npor segundo    = 2.000.000.000 / 86.400\n               ≈ 23.148`,
            highlight: [3, 4, 5],
          },
          check: {
            type: 'numeric',
            prompt: 'Com 10 milhões de posts por dia e 200 seguidores em média, quantas inserções por segundo o fan-out na escrita gera? (Use 86.400 s por dia; arredonde para o inteiro.)',
            answer: 23148,
            tolerancePercent: 1,
            unit: 'inserções/s',
            explanation: '10.000.000 × 200 = 2.000.000.000 inserções por dia; ÷ 86.400 ≈ 23.148 por segundo. Alto, mas assíncrono e distribuível entre muitos workers.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'A leitura (≈ 11,6 mil/s) é bem maior que a escrita (≈ 116 posts/s), então **pré-calcule o feed**: fan-out na escrita com fila e workers. Para **celebridades**, não copie: junte os posts delas na leitura (**híbrido**).',
            'Use paginação por **cursor**, aceite **consistência eventual** e guarde só os itens recentes de cada feed. O custo assumido: mais armazenamento e uma arquitetura com mais peças.',
          ],
          visual: feedFlow(3, {
            activeNodes: ['autor', 'api', 'posts', 'fila', 'workers', 'feeds', 'leitor'],
            badges: [
              { node: 'feeds', text: 'feed pronto: 1 leitura', tone: 'ok' },
              { node: 'workers', text: 'celebridades ficam de fora', tone: 'info' },
            ],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sd-projete-chat',
      title: 'Projete um sistema de chat',
      minutes: 12,
      level: 'Avançado',
      summary: 'Estudo de caso: mensagens em tempo real com conexões persistentes, entrega confiável, ordem e histórico.',
      objectives: [
        'Estimar mensagens por segundo e conexões simultâneas',
        'Justificar WebSocket em vez de polling',
        'Resolver a entrega entre usuários conectados a servidores diferentes',
        'Definir confirmações de entrega, ordem das mensagens e armazenamento',
      ],
      steps: [
        {
          title: 'Requisitos',
          kind: 'problema',
          body: [
            'Pedido: "projete um app de mensagens". **Funcionais:** conversas 1:1 e em grupos pequenos; ver se a mensagem foi enviada, entregue e lida; receber mensagens que chegaram enquanto estava offline; histórico. **Não funcionais:** entrega em tempo real (menos de 1 s), **nunca perder** uma mensagem, ordem correta dentro da conversa.',
            'Escala combinada: 50 milhões de DAU, 40 mensagens por usuário por dia, 10 milhões de pessoas conectadas ao mesmo tempo.',
          ],
          visual: {
            type: 'table',
            columns: ['Requisito', 'Decisão'],
            rows: [
              ['Tempo real', 'entrega em menos de 1 s para quem está online'],
              ['Durabilidade', 'mensagem confirmada nunca se perde'],
              ['Ordem', 'correta dentro de cada conversa'],
              ['Offline', 'mensagens ficam guardadas até a pessoa voltar'],
              ['Escala', '50 mi DAU, 40 msgs/dia, 10 mi conexões simultâneas'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Números de guardanapo',
          kind: 'exemplo',
          body: [
            'Mensagens: 50 milhões × 40 = 2 bilhões por dia ÷ 86.400 ≈ **23.148 mensagens por segundo** na média. Armazenamento: 2 bilhões × 100 bytes ≈ **200 GB por dia**, ou ≈ 73 TB por ano.',
            'O número que mais pesa é outro: **10 milhões de conexões abertas** ao mesmo tempo. Se cada servidor aguenta 100 mil conexões, são **100 servidores** só para segurar conexões. O desafio é menos CPU e mais **manter conexões vivas**.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'mensagens', value: '≈ 23.148', unit: '/s', tone: 'warn' },
              { label: 'volume novo', value: '≈ 200', unit: 'GB/dia', tone: 'ok' },
              { label: 'conexões simultâneas', value: '10 mi', unit: '', tone: 'bad' },
              { label: 'servidores de conexão', value: '≈ 100', unit: '', tone: 'warn', delta: '100 mil conexões cada' },
            ],
          },
        },
        {
          title: 'Polling ou WebSocket?',
          kind: 'conceito',
          body: [
            'Com **polling**, o app pergunta "tem mensagem nova?" a cada poucos segundos: a maioria das respostas é "não", gasta bateria e rede, e a entrega nunca é instantânea. Com **WebSocket**, abre-se **uma conexão bidirecional persistente**: o servidor **empurra** a mensagem no instante em que chega.',
            'WebSocket exige servidores que segurem muitas conexões abertas e saibam **quem está em qual servidor** (ver adiante). Em troca, a latência é mínima e o tráfego, muito menor.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Polling',
              points: ['Pergunta a cada poucos segundos', 'Maioria das respostas é "nada novo"', 'Latência = intervalo de consulta'],
              tone: 'coral',
            },
            right: {
              title: 'WebSocket',
              points: ['Uma conexão persistente', 'Servidor empurra ao chegar', 'Latência de milissegundos'],
              tone: 'green',
            },
          },
        },
        {
          title: 'Desenho inicial',
          kind: 'exemplo',
          body: [
            'Ana conecta por WebSocket a um **gateway** que segura a conexão. Ao enviar, o gateway repassa ao **serviço de mensagens**, que **grava primeiro** (durabilidade) e só então confirma. Num único gateway, entregar a Bruno é trivial: ele está na mesma máquina.',
            'Gravar antes de confirmar é a regra de ouro do chat: se o servidor cair depois do "enviado ✓", a mensagem já está a salvo.',
          ],
          visual: chatFlow(1, {
            activeNodes: ['ana', 'gw1', 'msg', 'db'],
            packets: [{ edge: 'ana>gw1', label: 'oi!', color: 'green' }],
            badges: [{ node: 'db', text: 'grava antes de confirmar', tone: 'ok' }],
          }),
        },
        {
          title: 'Gargalo: servidores diferentes',
          kind: 'problema',
          body: [
            'Com 100 gateways, Ana e Bruno quase nunca estão no mesmo. O serviço de mensagens precisa descobrir **em qual gateway Bruno está** para empurrar a mensagem. A solução: um **registro de presença** (um Redis) que mapeia `usuário → gateway`, atualizado na conexão e na desconexão.',
            'Fluxo: Ana envia, o serviço grava, consulta "onde está Bruno?" e manda ao Gateway 2, que entrega pela conexão dele. Se Bruno estiver **offline**, a mensagem já está guardada e será entregue quando ele se conectar.',
          ],
          visual: chatFlow(3, {
            activeNodes: ['ana', 'gw1', 'msg', 'reg', 'gw2', 'bruno'],
            activeEdges: ['ana>gw1', 'gw1>msg', 'msg>reg', 'msg>gw2', 'bruno>gw2'],
            packets: [
              { edge: 'msg>reg', label: 'onde? gw2', color: 'violet' },
              { edge: 'msg>gw2', label: 'oi!', color: 'green' },
            ],
            badges: [{ node: 'reg', text: 'usuário → gateway', tone: 'info' }],
          }),
        },
        {
          title: 'Entrega e confirmações',
          kind: 'conceito',
          body: [
            'Rede móvel falha. Por isso a entrega é **pelo menos uma vez**: o cliente reenvia se não receber o "ack" e o servidor **descarta duplicatas** pelo id da mensagem (gerado no cliente). Os "tiques" que você conhece são estados: enviada (servidor gravou), entregue (chegou ao aparelho), lida.',
            'Cada transição é uma pequena mensagem de volta. Para grupos pequenos, o mesmo mecanismo funciona com um destinatário por membro; grupos gigantes pedem outro desenho, e podemos deixar fora do escopo.',
          ],
          callout: {
            label: 'REPARE',
            text: 'O id da mensagem nasce no cliente. Assim, um reenvio por timeout é reconhecido como a mesma mensagem e não duplica.',
          },
          visual: {
            type: 'table',
            columns: ['Estado', 'Quando', 'Quem confirma'],
            rows: [
              ['Enviada ✓', 'servidor gravou a mensagem', 'serviço de mensagens'],
              ['Entregue ✓✓', 'chegou ao aparelho do destinatário', 'app do destinatário'],
              ['Lida ✓✓ azul', 'destinatário abriu a conversa', 'app do destinatário'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Sua vez: a ordem das mensagens',
          kind: 'pratica',
          body: [
            'Ana manda "chego em 5 min" e logo depois "mudou: 15 min". Se as duas passarem por servidores diferentes, relógios diferentes podem inverter a ordem. A solução comum: o serviço atribui um **número sequencial por conversa**, e o app ordena por ele, não pelo horário.',
          ],
          visual: {
            type: 'table',
            columns: ['seq', 'texto', 'horário do servidor'],
            rows: [
              ['41', 'chego em 5 min', '12:00:00.120'],
              ['42', 'mudou: 15 min', '12:00:00.118'],
            ],
            highlightCols: [0],
            caption: 'Os relógios discordam por 2 ms: pelo horário, as mensagens aparecem trocadas. O seq mantém a ordem certa.',
          },
          check: {
            type: 'mcq',
            prompt: 'Qual é a forma mais confiável de manter a ordem das mensagens numa conversa?',
            options: [
              'Ordenar pelo horário do relógio do servidor que recebeu cada uma',
              'Ordenar pelo horário do celular de quem enviou',
              'Atribuir um número sequencial por conversa e ordenar por ele',
              'Ordenar alfabeticamente pelo texto',
            ],
            answer: 2,
            explanation:
              'Relógios de máquinas diferentes divergem. Um contador por conversa (gerado no serviço responsável por aquela conversa) dá uma ordem total e estável para quem lê.',
          },
        },
        {
          title: 'Armazenamento e trade-offs',
          kind: 'exemplo',
          body: [
            'O acesso é quase sempre "as últimas N mensagens da conversa X". Isso pede uma chave de partição `conversa_id` e ordenação por `seq`: um banco de **colunas largas** (como Cassandra) ou um relacional particionado. Todas as mensagens de uma conversa moram juntas, e a leitura é uma varredura curta.',
            'Trade-offs assumidos: **conexões persistentes** (custo de manter 10 milhões abertas) por latência mínima; **escrita antes do ack** (um pouco mais lenta) por durabilidade; **sem busca global** por texto nesta versão.',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: `CREATE TABLE mensagem (\n  conversa_id  bigint,\n  seq          bigint,\n  remetente_id bigint,\n  texto        text,\n  PRIMARY KEY ((conversa_id), seq)\n) WITH CLUSTERING ORDER BY (seq DESC);\n\n-- últimas 50 mensagens\nSELECT * FROM mensagem\n WHERE conversa_id = 123 LIMIT 50;`,
            highlight: [6, 10],
            note: 'Partição por conversa, ordenada por seq decrescente.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Números: ≈ 23 mil mensagens/s, ≈ 200 GB/dia e **10 milhões de conexões** (≈ 100 gateways). Solução: **WebSocket** em gateways, **registro de presença** para achar o destinatário, **gravar antes de confirmar**, reenvio com id do cliente e **seq por conversa**.',
            'Armazenamento particionado por conversa. O custo assumido: infraestrutura de conexões persistentes e a complexidade de presença e ack em troca de tempo real e confiabilidade.',
          ],
          visual: chatFlow(3, {
            activeNodes: ['ana', 'gw1', 'msg', 'db', 'reg', 'gw2', 'bruno'],
            badges: [
              { node: 'msg', text: 'grava, depois entrega', tone: 'ok' },
              { node: 'reg', text: 'presença', tone: 'info' },
            ],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 5 ============================ */
    {
      id: 'sd-projete-fila-pagamentos',
      title: 'Projete uma fila de pagamentos confiável',
      minutes: 13,
      level: 'Avançado',
      summary: 'Estudo de caso: cobrar sem duplicar nem perder, com idempotência, fila, estados e conciliação.',
      objectives: [
        'Explicar por que timeouts geram cobranças duplicadas ou perdidas',
        'Aplicar chave de idempotência com restrição de unicidade',
        'Entender "exatamente uma vez" como entrega pelo menos uma vez mais idempotência',
        'Descrever estados do pagamento, fila morta e conciliação',
      ],
      steps: [
        {
          title: 'A cobrança em dobro',
          kind: 'problema',
          body: [
            'Marina paga uma compra de R$ 99,90. A API chama o provedor de cartões, que cobra e responde... mas a resposta **demora** e o cliente dá **timeout**. Sem saber se deu certo, o app tenta de novo. Resultado: **cobrança em dobro**. Se não tentasse de novo, poderia ter perdido uma venda que de fato foi paga.',
            'Em pagamentos, os erros são caros e não cabem em "tentar de novo e torcer". O desenho precisa tornar o **reenvio seguro**.',
          ],
          visual: payFlow(1, {
            activeNodes: ['loja', 'api', 'prov'],
            packets: [
              { edge: 'loja>api', label: 'R$ 99,90', color: 'green' },
              { edge: 'api>prov', label: 'cobra', color: 'coral' },
            ],
            badges: [
              { node: 'api', text: 'timeout: cobrou ou não?', tone: 'bad' },
              { node: 'prov', text: 'cobrou 1×', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'Requisitos e números',
          kind: 'exemplo',
          body: [
            '**Funcionais:** criar um pagamento, consultar seu estado, estornar. **Não funcionais:** **nunca** cobrar duas vezes, **nunca** perder um pagamento confirmado, aguentar o provedor lento ou fora do ar, e ter rastro auditável de tudo.',
            'Escala: 5 milhões de pagamentos por dia ÷ 86.400 ≈ **58 por segundo** na média; num dia de promoção, picos de 10× ≈ **580 por segundo**. É pouco volume: aqui o desafio é **correção**, não velocidade.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Em pagamentos, corretude vem antes de desempenho. Prefira o desenho mais lento que nunca erra o dinheiro.',
          },
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'média', value: '≈ 58', unit: 'pagamentos/s', tone: 'ok' },
              { label: 'pico (10×)', value: '≈ 580', unit: '/s', tone: 'warn' },
              { label: 'cobrança duplicada tolerada', value: 0, tone: 'bad', delta: 'nunca' },
            ],
          },
        },
        {
          title: 'Chave de idempotência',
          kind: 'conceito',
          body: [
            'Uma operação é **idempotente** quando repeti-la tem o mesmo efeito que fazê-la uma vez. A solução: o cliente gera uma **chave de idempotência** única por intenção de compra (`k-123`) e a envia em toda repetição. O servidor **grava a chave com restrição de unicidade**: a segunda requisição com a mesma chave não cria nada novo e devolve o resultado da primeira.',
            'A unicidade no banco é o que torna isso confiável mesmo com duas requisições simultâneas: só uma consegue inserir.',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: `CREATE TABLE pagamento (\n  id          bigserial PRIMARY KEY,\n  idem_key    text UNIQUE NOT NULL,\n  valor_cent  bigint NOT NULL,\n  estado      text NOT NULL\n);\n\nINSERT INTO pagamento (idem_key, valor_cent, estado)\nVALUES ('k-123', 9990, 'PENDENTE')\nON CONFLICT (idem_key) DO NOTHING;`,
            highlight: [3, 9],
            note: 'Segunda tentativa com k-123: nada é inserido, devolve-se o pagamento existente.',
          },
          check: {
            type: 'mcq',
            prompt: 'O app reenvia a mesma requisição de pagamento por causa de um timeout. O que garante que o cliente não seja cobrado duas vezes?',
            options: [
              'Aumentar o tempo de timeout para 5 minutos',
              'Uma chave de idempotência com restrição de unicidade no banco',
              'Pedir ao cliente que não clique duas vezes',
              'Usar um servidor mais rápido',
            ],
            answer: 1,
            explanation:
              'A chave identifica a intenção de pagamento; a restrição UNIQUE faz a repetição ser reconhecida e ignorada. Timeout maior ou servidor mais rápido apenas reduzem a frequência do problema, sem eliminá-lo.',
          },
        },
        {
          title: 'Fila e estados',
          kind: 'conceito',
          body: [
            'Chamar o provedor dentro da requisição prende o usuário num serviço lento e instável. Em vez disso: a API **grava a intenção** (estado `PENDENTE`) no banco e **enfileira** o trabalho; um **worker** cobra no provedor, **usando a mesma chave de idempotência**, e atualiza o estado. A API responde rápido com "recebido".',
            'O pagamento vira uma **máquina de estados**: `PENDENTE → AUTORIZADO → CAPTURADO`, ou `PENDENTE → FALHOU`. Transições inválidas (capturar algo que falhou) são recusadas.',
          ],
          visual: payFlow(2, {
            activeNodes: ['loja', 'api', 'db', 'fila', 'prov'],
            activeEdges: ['loja>api', 'api>db', 'api>fila', 'fila>prov'],
            packets: [
              { edge: 'api>db', label: 'k-123 PENDENTE', color: 'violet' },
              { edge: 'fila>prov', label: 'k-123', color: 'green' },
            ],
            badges: [{ node: 'db', text: 'estado = PENDENTE', tone: 'info' }],
          }),
        },
        {
          title: 'Exatamente uma vez, na prática',
          kind: 'conceito',
          body: [
            'Entregar uma mensagem **exatamente uma vez** de ponta a ponta é praticamente impossível em redes que falham. O que se faz é **entrega pelo menos uma vez** (a fila reentrega se o worker não confirmar) **mais idempotência** no consumidor: o efeito acontece uma vez, mesmo que a mensagem chegue duas.',
            'Regra do consumidor: **confirme (ack) só depois de processar e gravar**. Se confirmar antes e cair, a mensagem se perde; se cair depois de processar e antes de confirmar, ela volta, e a idempotência absorve a repetição. Mensagens que falham muitas vezes vão para uma **fila morta** (DLQ), para análise humana.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Exatamente uma vez = pelo menos uma vez + consumidor idempotente. O "ack" vem depois do trabalho, nunca antes.',
          },
          visual: {
            type: 'timeline',
            unit: 's',
            lanes: [
              { label: 'Fila', segments: [{ start: 0, end: 5, label: 'entrega k-123', tone: 'violet' }, { start: 8, end: 11, label: 'reentrega k-123', tone: 'orange' }] },
              { label: 'Worker', segments: [{ start: 1, end: 5, label: 'cobra + grava', tone: 'green' }, { start: 9, end: 11, label: 'vê k-123: ignora', tone: 'green' }] },
              { label: 'Ack', segments: [{ start: 5, end: 8, label: 'ack se perdeu', tone: 'coral' }, { start: 11, end: 12, label: 'ack ok', tone: 'green' }] },
            ],
          },
        },
        {
          title: 'Conciliação',
          kind: 'exemplo',
          body: [
            'Mesmo com tudo isso, os sistemas podem divergir: um pagamento nosso como `PENDENTE` que o provedor cobrou, ou o contrário. Por isso há a **conciliação**: um processo periódico (diário) que compara **nossos registros** com o **extrato do provedor** e aponta as diferenças.',
            'Cada divergência vira uma correção automática (por exemplo, marcar como `CAPTURADO`) ou um caso para a equipe financeira. A conciliação é a **rede de segurança final**: ela assume que algo vai dar errado e detecta quando deu.',
          ],
          visual: payFlow(3, {
            activeNodes: ['db', 'prov', 'conc'],
            activeEdges: ['db>conc', 'prov>conc'],
            packets: [
              { edge: 'db>conc', label: 'nosso', color: 'violet' },
              { edge: 'prov>conc', label: 'extrato', color: 'orange' },
            ],
            badges: [{ node: 'conc', text: '3 divergências hoje', tone: 'warn' }],
          }),
        },
        {
          title: 'Sua vez: o consumidor correto',
          kind: 'pratica',
          body: ['Observe o consumidor da fila e pense no que acontece se o processo cair no meio.'],
          visual: {
            type: 'code',
            lang: 'js',
            code: {
              javascript: `async function consumir(msg) {\n  await fila.ack(msg);\n  await provedor.cobrar(msg.idemKey, msg.valor);\n  await db.marcar(msg.idemKey, "CAPTURADO");\n}`,
              python: 'def consumir(msg):\n    fila.ack(msg)\n    provedor.cobrar(msg.idem_key, msg.valor)\n    db.marcar(msg.idem_key, "CAPTURADO")',
              java: 'void consumir(Mensagem msg) {\n  fila.ack(msg);\n  provedor.cobrar(msg.idemKey(), msg.valor());\n  db.marcar(msg.idemKey(), "CAPTURADO");\n}',
              csharp: 'async Task Consumir(Mensagem msg) {\n  await fila.AckAsync(msg);\n  await provedor.CobrarAsync(msg.IdemKey, msg.Valor);\n  await db.MarcarAsync(msg.IdemKey, "CAPTURADO");\n}',
            },
            highlight: [2],
            note: 'Se o processo cair na linha 3, a mensagem já foi confirmada e não volta.',
          },
          check: {
            type: 'bugline',
            prompt: 'Em qual linha está o bug que pode perder pagamentos?',
            code: {
              javascript: 'async function consumir(msg) {\n  await fila.ack(msg);\n  await provedor.cobrar(msg.idemKey, msg.valor);\n  await db.marcar(msg.idemKey, "CAPTURADO");\n}',
              python: 'def consumir(msg):\n    fila.ack(msg)\n    provedor.cobrar(msg.idem_key, msg.valor)\n    db.marcar(msg.idem_key, "CAPTURADO")',
              java: 'void consumir(Mensagem msg) {\n  fila.ack(msg);\n  provedor.cobrar(msg.idemKey(), msg.valor());\n  db.marcar(msg.idemKey(), "CAPTURADO");\n}',
              csharp: 'async Task Consumir(Mensagem msg) {\n  await fila.AckAsync(msg);\n  await provedor.CobrarAsync(msg.IdemKey, msg.Valor);\n  await db.MarcarAsync(msg.IdemKey, "CAPTURADO");\n}',
            },
            answer: 2,
            explanation:
              'O ack vem antes do trabalho. Se o processo cair depois dele, a fila considera a mensagem processada e ela nunca volta: o pagamento se perde. O ack deve ser a última ação, depois de cobrar e gravar.',
          },
        },
        {
          title: 'Trade-offs',
          kind: 'exemplo',
          body: [
            'O que assumimos: pagamentos **assíncronos** (o usuário recebe "recebido" e depois a confirmação, em troca de resiliência); **mais passos e mais estados** (a complexidade paga o "nunca duplicar"); armazenamento das chaves de idempotência por um período (24 a 72 h) e das mensagens que falharam na fila morta.',
            'O que não abrimos mão: chave de idempotência, ack depois do trabalho, estados com transições válidas e conciliação periódica. Cada uma cobre uma falha que as outras não cobrem.',
          ],
          visual: {
            type: 'table',
            columns: ['Falha possível', 'Defesa'],
            rows: [
              ['Cliente reenvia por timeout', 'chave de idempotência (UNIQUE)'],
              ['Worker cai no meio', 'ack depois do trabalho + reentrega'],
              ['Mensagem que nunca dá certo', 'fila morta (DLQ) e alerta'],
              ['Divergência com o provedor', 'conciliação periódica'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Idempotência** (chave única por intenção) torna o reenvio seguro; **fila + estados** isolam o provedor lento; **pelo menos uma vez + consumidor idempotente** é o "exatamente uma vez" na prática, com ack só depois do trabalho; **conciliação** pega o que escapou.',
            'Fim da fase: você tem o roteiro (requisitos, números, desenho, gargalo, trade-offs) e quatro casos completos. Hora do desafio final.',
          ],
          visual: payFlow(3, {
            activeNodes: ['loja', 'api', 'db', 'fila', 'prov', 'conc'],
            badges: [
              { node: 'api', text: 'idempotente', tone: 'ok' },
              { node: 'conc', text: 'rede de segurança', tone: 'info' },
            ],
          }),
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: sistemas completos',
    intro:
      'Dez questões sobre o roteiro de design e os quatro estudos de caso: encurtador, feed, chat e pagamentos. Acerte 70% ou mais para concluir a disciplina.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Ao receber o pedido "projete um serviço de streaming de vídeo", qual é o melhor primeiro passo?',
        options: [
          'Escolher o banco de dados e a linguagem',
          'Desenhar a arquitetura completa com 15 microsserviços',
          'Esclarecer requisitos funcionais e não funcionais e a escala esperada',
          'Calcular o custo da nuvem em reais',
        ],
        answer: 2,
        explanation:
          'Sem saber o que o sistema faz, para quantas pessoas e com quais garantias (latência, disponibilidade), qualquer desenho é um chute. As escolhas de arquitetura vêm depois dos requisitos e dos números.',
      },
      {
        type: 'numeric',
        prompt:
          'Um encurtador de URLs recebe 100 milhões de links novos por mês. Qual é a taxa média de escritas por segundo? (Use 30 dias por mês e 86.400 s por dia.)',
        answer: 38.6,
        tolerancePercent: 2,
        unit: 'escritas/s',
        explanation: '100.000.000 ÷ (30 × 86.400) = 100.000.000 ÷ 2.592.000 ≈ 38,6 escritas por segundo. Baixo para qualquer banco; a leitura (100× maior) é que exige cache.',
      },
      {
        type: 'numeric',
        prompt:
          'O encurtador precisa guardar 6 bilhões de links em códigos base62 (62 símbolos). Qual é o **menor** número de caracteres que oferece combinações suficientes? (62^4 ≈ 14,8 milhões; 62^5 ≈ 916 milhões; 62^6 ≈ 56,8 bilhões.)',
        answer: 6,
        unit: 'caracteres',
        explanation:
          '62^5 ≈ 916 milhões não cobre 6 bilhões; 62^6 ≈ 56,8 bilhões cobre. Na prática usa-se 7 caracteres (≈ 3,5 trilhões) para ter folga e permitir ids queimados.',
      },
      {
        type: 'mcq',
        prompt:
          'No feed de notícias, uma conta tem 50 milhões de seguidores. Qual estratégia evita que cada post dela gere 50 milhões de escritas?',
        options: [
          'Fan-out na escrita para todos, sem exceção',
          'Não copiar o post para os feeds; juntar os posts dessa conta no momento da leitura (híbrido)',
          'Proibir contas com mais de 1 milhão de seguidores',
          'Apagar os feeds dos seguidores a cada post',
        ],
        answer: 1,
        explanation:
          'Para contas gigantes, o fan-out na leitura paga o custo apenas para quem de fato abre o feed, e a junção envolve só as poucas celebridades seguidas. As demais contas seguem no fan-out na escrita.',
      },
      {
        type: 'numeric',
        prompt:
          'No feed, 10 milhões de posts por dia são copiados para 200 seguidores cada (fan-out na escrita). Quantas inserções por segundo isso gera na média? (Use 86.400 s por dia; arredonde para o inteiro.)',
        answer: 23148,
        tolerancePercent: 1,
        unit: 'inserções/s',
        explanation: '10.000.000 × 200 = 2.000.000.000 por dia; ÷ 86.400 ≈ 23.148 por segundo. Por ser assíncrono, é distribuído entre workers sem afetar a latência do usuário.',
      },
      {
        type: 'multi',
        prompt: 'Quais decisões fazem sentido no desenho de um chat em tempo real?',
        options: [
          'Conexões persistentes (WebSocket) para empurrar mensagens ao destinatário',
          'Gravar a mensagem antes de confirmar o envio ao remetente',
          'Ordenar mensagens pelo relógio do celular de quem enviou',
          'Um registro de presença para saber em qual gateway cada usuário está conectado',
          'Descartar mensagens para usuários offline',
        ],
        answers: [0, 1, 3],
        explanation:
          'WebSocket dá tempo real, gravar antes do ack garante durabilidade e o registro de presença resolve o roteamento entre gateways. Relógios de aparelhos divergem (use seq por conversa) e mensagens para quem está offline precisam ficar guardadas.',
      },
      {
        type: 'order',
        prompt: 'Ordene o processamento de um pagamento com idempotência e fila.',
        items: [
          'A API recebe a requisição com a chave de idempotência',
          'Grava o pagamento PENDENTE com a chave (UNIQUE) e enfileira o trabalho',
          'O worker cobra no provedor usando a mesma chave',
          'O worker atualiza o estado do pagamento para CAPTURADO',
          'O worker confirma (ack) a mensagem na fila',
        ],
        explanation:
          'A intenção é gravada antes de qualquer cobrança; o worker usa a mesma chave para o provedor reconhecer repetições; o estado é gravado e só então se faz o ack, para que uma falha anterior reentregue a mensagem.',
      },
      {
        type: 'output',
        prompt:
          'O consumidor abaixo recebe as mensagens da fila (que reentrega duplicatas) e é idempotente pela chave. Qual valor ele escreve ao final?',
        code: 'vistas ← {}\ntotal ← 0\npara cada (chave, valor) em [("a",10), ("b",5), ("a",10), ("c",7), ("b",5)]\n  se chave não está em vistas\n    vistas ← vistas + chave\n    total ← total + valor\nescreva total',
        answer: '22',
        explanation:
          'Só a primeira ocorrência de cada chave é processada: a (10), b (5) e c (7) somam 22. As repetições de "a" e "b" são ignoradas. É isso que transforma "pelo menos uma vez" em efeito "exatamente uma vez".',
      },
      {
        type: 'bugline',
        prompt: 'O consumidor de pagamentos pode perder cobranças se o processo cair. Em qual linha está o bug?',
        code: {
          javascript: 'async function consumir(msg) {\n  const ja = await db.jaCapturado(msg.idemKey);\n  if (ja) return fila.ack(msg);\n  await fila.ack(msg);\n  await provedor.cobrar(msg.idemKey, msg.valor);\n  await db.marcar(msg.idemKey, "CAPTURADO");\n}',
          python: 'def consumir(msg):\n    ja = db.ja_capturado(msg.idem_key)\n    if ja: return fila.ack(msg)\n    fila.ack(msg)\n    provedor.cobrar(msg.idem_key, msg.valor)\n    db.marcar(msg.idem_key, "CAPTURADO")',
          java: 'void consumir(Mensagem msg) {\n  boolean ja = db.jaCapturado(msg.idemKey());\n  if (ja) { fila.ack(msg); return; }\n  fila.ack(msg);\n  provedor.cobrar(msg.idemKey(), msg.valor());\n  db.marcar(msg.idemKey(), "CAPTURADO");\n}',
          csharp: 'async Task Consumir(Mensagem msg) {\n  var ja = await db.JaCapturadoAsync(msg.IdemKey);\n  if (ja) { await fila.AckAsync(msg); return; }\n  await fila.AckAsync(msg);\n  await provedor.CobrarAsync(msg.IdemKey, msg.Valor);\n  await db.MarcarAsync(msg.IdemKey, "CAPTURADO");\n}',
        },
        answer: 4,
        explanation:
          'O ack na linha 4 acontece antes da cobrança. Se o processo cair depois dele, a fila não reentrega e o pagamento se perde. O ack tem de vir por último, depois de cobrar e gravar; a checagem de idempotência das linhas 2 e 3 está correta.',
      },
      {
        type: 'mcq',
        prompt:
          'Mesmo com idempotência, fila e estados, um pagamento ficou PENDENTE no seu banco, mas o provedor o cobrou. Que mecanismo foi projetado para detectar e corrigir isso?',
        options: [
          'Aumentar o timeout da API',
          'Conciliação periódica entre seus registros e o extrato do provedor',
          'Usar 302 em vez de 301',
          'Trocar o banco por um NoSQL',
        ],
        answer: 1,
        explanation:
          'A conciliação compara os dois lados e aponta divergências, que viram correção automática ou caso para revisão humana. É a rede de segurança para falhas que as outras defesas não pegaram.',
      },
    ],
  },
};
