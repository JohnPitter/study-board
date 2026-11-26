import type { ArrayVisual, FlowVisual, Phase, TimelineVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Seis chamadas em série, 80 ms cada (480 ms), e opcionalmente uma única chamada GraphQL de 90 ms. */
const waterfallApi = (comGraphql: boolean): TimelineVisual => ({
  type: 'timeline',
  unit: 'ms',
  total: 480,
  lanes: comGraphql
    ? [
        {
          label: 'GraphQL',
          segments: [{ start: 0, end: 90, label: 'uma consulta', tone: 'green' }],
        },
      ]
    : ['perfil', 'pedidos', 'itens', 'fotos', 'avaliações', 'frete'].map((nome, i) => ({
        label: `GET /${nome}`,
        segments: [{ start: i * 80, end: (i + 1) * 80, label: `${i + 1}`, tone: 'coral' as const }],
      })),
});

/** Checkout assíncrono: API, fila e consumidores. */
const filaFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'api', label: 'API de checkout', kind: 'server', x: 12, y: 50 },
    { id: 'fila', label: 'Fila de pedidos', kind: 'queue', x: 42, y: 50 },
    { id: 'w1', label: 'Consumidor 1', kind: 'service', x: 82, y: 24 },
    { id: 'w2', label: 'Consumidor 2', kind: 'service', x: 82, y: 76 },
  ],
  edges: [
    { from: 'api', to: 'fila', label: 'publica' },
    { from: 'fila', to: 'w1' },
    { from: 'fila', to: 'w2' },
  ],
  ...over,
});

/** Balde de fichas: 10 posições; `fichas` ficam cheias. */
const balde = (fichas: number, caption: string): ArrayVisual => ({
  type: 'array',
  cells: Array.from({ length: 10 }, (_, i) => ({ value: i < fichas ? '●' : '○', state: i < fichas ? ('done' as const) : ('dim' as const) })),
  pointers: [{ index: Math.max(0, fichas - 1), label: `${fichas} fichas` }],
  caption,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'system-design-f4',
  title: 'Comunicação e confiabilidade',
  summary: 'APIs, filas, mensageria, retries, idempotência e tolerância a falhas.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sd-rest-rpc-graphql',
      title: 'REST, RPC e GraphQL',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Três jeitos de dois sistemas conversarem, o que cada um facilita e quando escolher qual.',
      objectives: [
        'Descrever recursos, verbos HTTP e idempotência em APIs REST',
        'Explicar o que o RPC (como o gRPC) oferece em serviços internos',
        'Entender como o GraphQL resolve over-fetching e excesso de chamadas',
        'Escolher entre os três a partir do cenário',
      ],
      steps: [
        {
          title: 'Seis chamadas para uma tela',
          kind: 'problema',
          body: [
            'O app da loja monta a tela inicial chamando uma API REST: perfil, pedidos, itens, fotos, avaliações e frete. São **seis** chamadas em sequência, cada uma levando 80 ms.',
            'Somando: **480 ms** só de espera antes de a tela aparecer. E cada resposta traz campos que o app nem usa. O problema não é o servidor lento, é o **desenho da conversa**.',
          ],
          visual: waterfallApi(false),
        },
        {
          title: 'REST: recursos e verbos',
          kind: 'conceito',
          body: [
            'No **REST**, tudo é um **recurso** identificado por uma URL (`/pedidos/42`) e manipulado por verbos HTTP: `GET` lê, `POST` cria, `PUT` substitui e `DELETE` remove. O resultado vem com um **código de status**: 200 (ok), 201 (criado), 404 (não achei), 429 (muitas requisições), 500 (erro do servidor).',
            'É simples, usa o que a web já tem (cache, proxies, ferramentas) e é fácil de entender. Por isso é o padrão para APIs públicas.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'GET    /pedidos/42      → 200 {"id":42,...}\nPOST   /pedidos         → 201 criado\nPUT    /pedidos/42      → 200 substituído\nDELETE /pedidos/42      → 204 removido\nGET    /pedidos/999     → 404 não existe',
            note: 'Uma URL por recurso, um verbo por ação.',
          },
        },
        {
          title: 'Idempotência: repetir é seguro?',
          kind: 'conceito',
          body: [
            'Uma operação é **idempotente** quando repeti-la produz o mesmo efeito de fazê-la uma vez. É vital em redes: se a resposta se perde, o cliente **vai tentar de novo** sem saber se o pedido chegou.',
            '`GET`, `PUT` e `DELETE` são idempotentes: ler, substituir ou apagar duas vezes deixa o mesmo estado. `POST` **não** é: duas tentativas podem criar **dois pedidos**. Para isso se usa uma **chave de idempotência** enviada pelo cliente.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Se o cliente pode repetir (e vai!), a operação precisa ser segura de repetir. Cobrar um cartão duas vezes é o exemplo clássico do que dá errado.',
          },
          visual: {
            type: 'table',
            columns: ['Verbo', 'Para quê', 'Idempotente?'],
            rows: [
              ['GET', 'ler', 'sim'],
              ['PUT', 'substituir inteiro', 'sim'],
              ['DELETE', 'remover', 'sim'],
              ['POST', 'criar / acionar', 'não'],
            ],
            highlightCols: [2],
            highlightRows: [3],
          },
        },
        {
          title: 'RPC e gRPC: chamar uma função remota',
          kind: 'conceito',
          body: [
            'No **RPC** (chamada de procedimento remoto) você chama uma **função** em outro serviço como se fosse local: `calcularFrete(cep, peso)`. O **gRPC** descreve o contrato num arquivo `.proto` e troca mensagens binárias compactas pelo HTTP/2.',
            'Menos bytes, tipagem forte e suporte a streaming o tornam ótimo para a conversa **entre serviços internos**, onde a latência importa e você controla os dois lados. Navegadores e parceiros externos preferem REST.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'REST (JSON/HTTP)',
              points: ['Legível, fácil de depurar', 'Funciona em qualquer cliente', 'Mais bytes por mensagem'],
              tone: 'violet',
            },
            right: {
              title: 'gRPC (binário)',
              points: ['Compacto e rápido', 'Contrato tipado (.proto)', 'Mais difícil de usar direto do navegador'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'GraphQL: o cliente escolhe os campos',
          kind: 'conceito',
          body: [
            'No **GraphQL**, existe um único endpoint, e o **cliente descreve exatamente o que quer** numa consulta. O servidor devolve só aqueles campos, juntando dados de várias fontes por baixo.',
            'A tela da loja passa de 6 chamadas para **uma**, de uns 90 ms: o app pede perfil, três pedidos e fotos de uma vez, e nada além disso. Resolve tanto o **over-fetching** (campos demais) quanto o **under-fetching** (chamadas demais).',
          ],
          callout: {
            label: 'REPARE',
            text: 'O custo foi para o servidor: uma consulta aninhada pode ser cara e precisa de limites de profundidade e de cache bem pensado.',
          },
          visual: waterfallApi(true),
        },
        {
          title: 'A consulta GraphQL',
          kind: 'exemplo',
          body: [
            'Veja como é a consulta da tela inicial: o app descreve a **forma** dos dados que quer, e a resposta vem com exatamente essa forma.',
            'Uma tela de tablet com mais detalhes pede mais campos na mesma API, sem o servidor criar um novo endpoint para cada tela.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'query Home {\n  usuario(id: 42) {\n    nome\n    pedidos(ultimos: 3) {\n      id\n      total\n    }\n    foto { url }\n  }\n}',
            highlight: [4, 5, 6],
            note: 'Só os campos pedidos voltam na resposta.',
          },
        },
        {
          title: 'Sua vez: qual escolher?',
          kind: 'pratica',
          body: [
            'Escolher é casar o estilo com o cenário. API pública para parceiros: REST. Conversa de microserviços com alta frequência: gRPC. Muitos tipos de cliente (celular, tablet, web) com necessidades de dados diferentes: GraphQL.',
            'Aplique ao caso abaixo.',
          ],
          visual: {
            type: 'table',
            columns: ['Cenário', 'Boa escolha'],
            rows: [
              ['API pública para parceiros e integrações', 'REST'],
              ['Serviços internos, milhares de chamadas por segundo', 'gRPC'],
              ['Vários apps com telas e campos diferentes', 'GraphQL'],
            ],
            highlightCols: [1],
          },
          check: {
            type: 'mcq',
            prompt:
              'Dois serviços internos trocam milhares de mensagens por segundo e você controla os dois lados. Qual estilo costuma servir melhor?',
            options: [
              'GraphQL, para o cliente escolher os campos',
              'gRPC, pelo formato binário compacto e contrato tipado',
              'REST com JSON, para ser legível no navegador',
              'Nenhum: serviços não devem se comunicar',
            ],
            answer: 1,
            explanation:
              'Entre serviços internos o que importa é latência e custo de serialização, e o gRPC entrega as duas. REST e GraphQL pesam mais bytes e não trazem vantagem quando você controla os dois lados.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**REST**: recursos e verbos, simples e universal; repare em quais métodos são **idempotentes**. **gRPC**: chamadas de função com contrato tipado e binário, ideal entre serviços. **GraphQL**: o cliente pede os campos exatos numa só consulta.',
            'Não há "o melhor": um sistema real costuma misturar os três. A seguir, o que fazer quando a resposta não precisa ser imediata: **filas e mensageria**.',
          ],
          visual: {
            type: 'table',
            columns: ['Estilo', 'Ponto forte', 'Cuidado'],
            rows: [
              ['REST', 'simples, cacheável, universal', 'over/under-fetching'],
              ['gRPC', 'rápido e tipado', 'pouco amigável a navegadores'],
              ['GraphQL', 'cliente escolhe os campos', 'consultas caras, cache mais difícil'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sd-filas-pubsub',
      title: 'Filas de mensagens e pub/sub',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Desacoplar quem pede de quem faz: filas absorvem picos e pub/sub avisa vários interessados.',
      objectives: [
        'Explicar por que processamento assíncrono deixa o sistema mais rápido e resistente',
        'Calcular o acúmulo e o tempo de esvaziamento de uma fila',
        'Entender entrega "ao menos uma vez" e por que consumidores devem ser idempotentes',
        'Diferenciar fila (um consumidor) de tópico pub/sub (vários assinantes)',
      ],
      steps: [
        {
          title: 'O checkout que demora 2,6 segundos',
          kind: 'problema',
          body: [
            'Ao finalizar um pedido, a API faz tudo **em sequência**: cobra o pagamento (400 ms), baixa o estoque (300 ms), emite a nota fiscal (1.200 ms) e envia o e-mail de confirmação (700 ms). Total: **2.600 ms**.',
            'Pior: se o serviço de e-mail estiver fora do ar, o **pedido inteiro falha**, mesmo com o pagamento já cobrado. Tarefas que o cliente não precisa esperar estão atrapalhando as que ele precisa.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            lanes: [
              { label: 'Pagamento', segments: [{ start: 0, end: 400, label: '400', tone: 'green' }] },
              { label: 'Estoque', segments: [{ start: 400, end: 700, label: '300', tone: 'green' }] },
              { label: 'Nota fiscal', segments: [{ start: 700, end: 1900, label: '1.200', tone: 'orange' }] },
              { label: 'E-mail', segments: [{ start: 1900, end: 2600, label: '700', tone: 'coral' }] },
            ],
          },
        },
        {
          title: 'A fila de mensagens',
          kind: 'conceito',
          body: [
            'Uma **fila** é um intermediário durável: quem pede (o **produtor**) deixa uma mensagem ali e segue a vida; quem trabalha (o **consumidor**) pega as mensagens no seu ritmo.',
            'A API só cobra o pagamento, grava o pedido e **publica** "pedido 42 criado". Responde em cerca de 500 ms. Estoque, nota e e-mail acontecem depois, em consumidores separados.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Fila = quem pede não espera quem faz. É a troca de uma resposta imediata completa por uma resposta rápida mais trabalho feito "em segundo plano".',
          },
          visual: filaFlow({
            activeNodes: ['api', 'fila'],
            activeEdges: ['api>fila'],
            packets: [{ edge: 'api>fila', label: 'pedido 42', color: 'green' }],
            badges: [{ node: 'api', text: 'responde em 500 ms', tone: 'ok' }],
          }),
        },
        {
          title: 'Absorvendo picos',
          kind: 'exemplo',
          body: [
            'A fila é um **amortecedor**. Num pico de 1.000 mensagens/s durante 60 s, os consumidores só dão conta de 200/s. A fila acumula `(1.000 − 200) × 60 = 48.000` mensagens.',
            'Quando o pico acaba, os consumidores esvaziam o acúmulo em `48.000 ÷ 200 = 240 s`. Ninguém recebeu erro: só esperou um pouco. Sem a fila, 80% das requisições do pico teriam falhado.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'segundos',
            yLabel: 'mensagens na fila',
            series: [
              {
                name: 'fila',
                tone: 'orange',
                points: [
                  [0, 0],
                  [60, 48000],
                  [300, 0],
                ],
              },
            ],
            markers: [{ x: 60, label: 'fim do pico' }],
          },
        },
        {
          title: 'Garantias de entrega',
          kind: 'conceito',
          body: [
            'O consumidor, depois de processar, envia uma confirmação (**ack**). Sem ack, a fila **reentrega** a mensagem, porque o consumidor pode ter morrido no meio do trabalho. Isso dá a garantia **"ao menos uma vez"** (at-least-once): nada se perde, mas **pode chegar repetida**.',
            'Por isso o consumidor precisa ser **idempotente**: processar a mesma mensagem duas vezes não pode cobrar o cartão duas vezes. Guarde o id da mensagem e ignore repetições. Mensagens que falham sempre vão para uma **fila de mensagens mortas** (DLQ), para análise.',
          ],
          callout: {
            label: 'REPARE',
            text: '"Exatamente uma vez" de ponta a ponta é raro e caro. O caminho prático é entrega ao menos uma vez + consumidor idempotente.',
          },
          visual: filaFlow({
            nodes: [
              { id: 'api', label: 'API', kind: 'server', x: 12, y: 50 },
              { id: 'fila', label: 'Fila', kind: 'queue', x: 40, y: 50 },
              { id: 'w1', label: 'Consumidor', kind: 'service', x: 82, y: 24 },
              { id: 'dlq', label: 'Fila morta (DLQ)', kind: 'queue', x: 82, y: 76 },
            ],
            edges: [
              { from: 'api', to: 'fila' },
              { from: 'fila', to: 'w1', label: 'entrega + ack' },
              { from: 'fila', to: 'dlq', label: 'falhou 5×', dashed: true },
            ],
            activeNodes: ['fila', 'w1'],
            activeEdges: ['fila>w1'],
            packets: [{ edge: 'fila>w1', label: 'msg #42', color: 'violet' }],
            badges: [
              { node: 'w1', text: 'ack só depois de concluir', tone: 'info' },
              { node: 'dlq', text: 'para investigar', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'Pub/sub: um aviso, vários interessados',
          kind: 'conceito',
          body: [
            'Na fila clássica, cada mensagem vai para **um** consumidor. No **pub/sub** (publicar/assinar), o produtor publica um evento num **tópico** e **cada assinante recebe uma cópia**.',
            '"Pedido criado" interessa ao estoque, à nota fiscal, ao e-mail e à analytics ao mesmo tempo. A API não conhece nenhum deles, só publica o evento. Novos interessados entram sem mudar o produtor.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'api', label: 'API', kind: 'server', x: 10, y: 50 },
              { id: 'topico', label: 'Tópico pedido.criado', kind: 'queue', x: 40, y: 50 },
              { id: 'estoque', label: 'Estoque', kind: 'service', x: 82, y: 14 },
              { id: 'nota', label: 'Nota fiscal', kind: 'service', x: 82, y: 38 },
              { id: 'email', label: 'E-mail', kind: 'service', x: 82, y: 62 },
              { id: 'analytics', label: 'Analytics', kind: 'service', x: 82, y: 86 },
            ],
            edges: [
              { from: 'api', to: 'topico', label: 'publica 1×' },
              { from: 'topico', to: 'estoque' },
              { from: 'topico', to: 'nota' },
              { from: 'topico', to: 'email' },
              { from: 'topico', to: 'analytics' },
            ],
            activeNodes: ['api', 'topico', 'estoque', 'nota', 'email', 'analytics'],
            packets: [
              { edge: 'topico>estoque', label: 'cópia', color: 'green' },
              { edge: 'topico>nota', label: 'cópia', color: 'green' },
              { edge: 'topico>email', label: 'cópia', color: 'green' },
              { edge: 'topico>analytics', label: 'cópia', color: 'green' },
            ],
          },
        },
        {
          title: 'Fila ou tópico?',
          kind: 'conceito',
          body: [
            'Use **fila** quando é **trabalho a dividir**: vários consumidores iguais disputam as mensagens e cada tarefa é feita uma vez (processar imagens, enviar e-mails em massa).',
            'Use **pub/sub** quando é **evento a anunciar**: vários sistemas diferentes reagem ao mesmo fato. Na prática combinam-se: cada assinante do tópico tem sua própria fila, com consumidores concorrentes dentro dela.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Fila (competing consumers)',
              points: ['Cada mensagem vai a UM consumidor', 'Divide trabalho entre cópias', 'Ex.: redimensionar fotos'],
              tone: 'green',
            },
            right: {
              title: 'Tópico (pub/sub)',
              points: ['Cada assinante recebe uma cópia', 'Anuncia que algo aconteceu', 'Ex.: "pedido criado"'],
              tone: 'violet',
            },
          },
        },
        {
          title: 'Sua vez: mensagem repetida',
          kind: 'pratica',
          body: [
            'O consumidor de pagamento processou a mensagem #42, cobrou o cartão, mas caiu antes de enviar o ack. A fila reentrega a mensagem #42.',
            'Sem proteção, o cartão é cobrado **duas vezes**. A defesa é checar, antes de agir, se aquele id já foi processado.',
          ],
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: 'função processar(msg)\n  se processados.contém(msg.id)\n    ack(msg)\n    retorne\n  cobrar(msg.cartao, msg.valor)\n  processados.adicionar(msg.id)\n  ack(msg)',
            highlight: [2, 3, 4, 6],
            note: 'Repetições são reconhecidas pelo id e ignoradas.',
          },
          check: {
            type: 'mcq',
            prompt: 'A fila entrega "ao menos uma vez". Qual é a forma correta de evitar cobrar duas vezes?',
            options: [
              'Desligar as reentregas para nunca haver repetição',
              'Aceitar a duplicidade e estornar depois, manualmente',
              'Tornar o consumidor idempotente, guardando os ids já processados',
              'Aumentar o número de consumidores',
            ],
            answer: 2,
            explanation:
              'Desligar a reentrega faria mensagens se perderem quando um consumidor morre. A solução robusta é aceitar repetição e tornar o processamento idempotente: reconhecer o id e não repetir o efeito.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Filas** desacoplam e absorvem picos (acúmulo = (chegada − consumo) × tempo). A entrega é **ao menos uma vez**, então consumidores precisam ser **idempotentes**; mensagens problemáticas vão para a **DLQ**.',
            '**Pub/sub** distribui um evento a vários assinantes. Agora, o que fazer quando alguém abusa e manda pedidos demais? É a **limitação de taxa**.',
          ],
          visual: filaFlow({
            activeNodes: ['api', 'fila', 'w1', 'w2'],
            activeEdges: ['api>fila', 'fila>w1', 'fila>w2'],
            badges: [
              { node: 'fila', text: 'amortece picos', tone: 'ok' },
              { node: 'w1', text: 'idempotente', tone: 'info' },
              { node: 'w2', text: 'idempotente', tone: 'info' },
            ],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sd-limitacao-de-taxa',
      title: 'Limitação de taxa',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Proteger a API de abuso e de rajadas com token bucket, janelas e um contador compartilhado.',
      objectives: [
        'Explicar por que e onde limitar a taxa de requisições',
        'Simular um token bucket (rajada permitida, ritmo sustentado)',
        'Reconhecer o problema da janela fixa nas bordas',
        'Implementar um contador compartilhado em um cache como o Redis',
      ],
      steps: [
        {
          title: 'Um cliente derruba todos',
          kind: 'problema',
          body: [
            'Um robô mal configurado de um parceiro começa a mandar **5.000 requisições por segundo** para a sua API. A capacidade é de 1.000. Resultado: a fila de entrada explode e **todos os clientes**, inclusive os bem-comportados, passam a receber erros.',
            'Um usuário (ou um bug) não pode ter o poder de derrubar o serviço dos outros. É preciso **limitar a taxa** de cada cliente.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'robo', label: 'Robô do parceiro', kind: 'client', x: 12, y: 24 },
              { id: 'normal', label: 'Clientes normais', kind: 'user', x: 12, y: 76 },
              { id: 'api', label: 'API', kind: 'server', x: 78, y: 50 },
            ],
            edges: [
              { from: 'robo', to: 'api', label: '5.000 req/s' },
              { from: 'normal', to: 'api', label: '300 req/s' },
            ],
            activeNodes: ['robo', 'normal', 'api'],
            packets: [
              { edge: 'robo>api', label: 'spam', color: 'coral' },
              { edge: 'normal>api', label: 'erro 503', color: 'orange' },
            ],
            badges: [{ node: 'api', text: 'saturada', tone: 'bad' }],
          },
        },
        {
          title: 'O contrato: 429',
          kind: 'conceito',
          body: [
            'O **rate limiter** conta as requisições de cada cliente (por chave de API, usuário ou IP) e, passando do limite, responde **429 Too Many Requests** em vez de processar. Barato para o servidor, claro para o cliente.',
            'A boa prática é dizer **quando tentar de novo**, com o cabeçalho `Retry-After`. Assim o cliente educado espera, em vez de insistir e piorar tudo.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 30\nX-RateLimit-Limit: 100\nX-RateLimit-Remaining: 0\n\n{"erro":"limite de 100 req/min atingido"}',
            highlight: [1, 2],
            note: 'O cliente sabe o limite, o que restou e quando voltar.',
          },
        },
        {
          title: 'Token bucket: o balde de fichas',
          kind: 'conceito',
          body: [
            'O algoritmo mais usado é o **token bucket**. Imagine um balde que comporta 10 fichas e **ganha 2 fichas por segundo** (até encher). Cada requisição **gasta uma ficha**. Sem ficha, é recusada.',
            'Balde cheio permite uma **rajada** de até 10 requisições imediatas. Depois disso, o ritmo é limitado ao da reposição: 2 por segundo. Rajadas curtas são aceitas, abuso sustentado não.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Capacidade do balde = tamanho da rajada permitida. Taxa de reposição = ritmo sustentado permitido.',
          },
          visual: balde(10, 'Balde cheio: 10 fichas disponíveis.'),
        },
        {
          title: 'Rajada e recuperação',
          kind: 'exemplo',
          body: [
            'O cliente dispara 8 requisições de uma vez: o balde passa de 10 para **2 fichas**. Todas foram atendidas.',
            'Se ele esperar 3 segundos, o balde repõe `3 × 2 = 6` fichas e volta a **8**. Se tentar mandar 12 requisições seguidas agora, as 8 primeiras passam e as outras 4 levam 429.',
          ],
          visual: balde(2, 'Depois da rajada de 8 requisições: sobram 2 fichas.'),
        },
        {
          title: 'O problema da janela fixa',
          kind: 'problema',
          body: [
            'Uma alternativa simples é a **janela fixa**: conta de 0 a 60 s, zera, conta de novo. O limite é de 100 por janela. Mas veja a borda: o cliente manda 100 requisições aos 55 s (permitido) e outras 100 aos 60 s (nova janela, também permitido).',
            'Foram **200 requisições em 10 segundos**, o dobro do limite desejado. A **janela deslizante** ou o token bucket evitam isso, porque olham para "os últimos 60 segundos", e não para blocos fixos do relógio.',
          ],
          visual: {
            type: 'timeline',
            unit: 's',
            total: 120,
            lanes: [
              {
                label: 'Janela 1 (0–60 s)',
                segments: [
                  { start: 0, end: 55, label: 'quieto', tone: 'ink' },
                  { start: 55, end: 60, label: '100 req', tone: 'coral' },
                ],
              },
              {
                label: 'Janela 2 (60–120 s)',
                segments: [
                  { start: 60, end: 65, label: '100 req', tone: 'coral' },
                  { start: 65, end: 120, label: 'quieto', tone: 'ink' },
                ],
              },
            ],
          },
        },
        {
          title: 'Com vários servidores: contador compartilhado',
          kind: 'exemplo',
          body: [
            'Se a API tem 10 servidores e cada um conta por conta própria, o cliente consegue 10× o limite. A contagem precisa ser **compartilhada**, em geral num Redis, e **atômica**: `INCR` incrementa e devolve o novo valor numa única operação, sem condição de corrida.',
            'O limitador costuma ficar no **gateway**, na borda do sistema, para barrar o abuso antes de gastar CPU da aplicação.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'cli', label: 'Cliente', kind: 'client', x: 10, y: 50 },
              { id: 'gw', label: 'Gateway (limitador)', kind: 'service', icon: 'shield', x: 40, y: 50 },
              { id: 'redis', label: 'Redis (contadores)', kind: 'cache', x: 78, y: 22 },
              { id: 'api', label: 'API', kind: 'server', x: 78, y: 78 },
            ],
            edges: [
              { from: 'cli', to: 'gw' },
              { from: 'gw', to: 'redis', label: 'INCR' },
              { from: 'gw', to: 'api', label: 'se dentro do limite' },
            ],
            activeNodes: ['cli', 'gw', 'redis'],
            activeEdges: ['cli>gw', 'gw>redis'],
            packets: [{ edge: 'gw>redis', label: 'INCR limite:ana', color: 'violet' }],
            badges: [{ node: 'gw', text: 'devolve 429 se passar', tone: 'warn' }],
          },
        },
        {
          title: 'Sua vez: o balde na prática',
          kind: 'pratica',
          body: [
            'Um cliente tem um balde de 20 fichas, cheio, com reposição de 5 fichas por segundo. Ele dispara requisições **sem parar** por 10 segundos.',
            'Conte quantas passam: as 20 fichas iniciais mais o que o balde repõe durante os 10 segundos.',
          ],
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: 'capacidade ← 20\nreposicaoPorSegundo ← 5\nsegundos ← 10\npassam ← capacidade + reposicaoPorSegundo * segundos',
            vars: [
              { name: 'capacidade', value: '20' },
              { name: 'reposição', value: '5/s' },
              { name: 'segundos', value: '10' },
              { name: 'passam', value: '?' },
            ],
          },
          check: {
            type: 'numeric',
            prompt: 'Quantas requisições passam em 10 segundos, disparando sem parar?',
            answer: 70,
            unit: 'requisições',
            explanation: '20 (balde cheio) + 5 × 10 (reposição durante 10 s) = 70. Depois da rajada inicial, o ritmo cai para 5 por segundo.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Limitar a taxa** protege a API de abuso e de bugs e mantém a justiça entre clientes. Responda **429** com `Retry-After`. O **token bucket** permite rajadas curtas e limita o ritmo sustentado; a **janela fixa** tem o problema da borda.',
            'Em sistemas distribuídos, o contador fica **compartilhado e atômico** (Redis `INCR`), de preferência no gateway. Última lição da fase: e se o próprio servidor cair? **Redundância e failover**.',
          ],
          visual: {
            type: 'table',
            columns: ['Algoritmo', 'Rajada', 'Observação'],
            rows: [
              ['Token bucket', 'permite até a capacidade', 'o mais usado, simples e flexível'],
              ['Janela fixa', 'até 2× o limite na borda', 'fácil, mas imprecisa'],
              ['Janela deslizante', 'não passa do limite', 'mais precisa, mais memória'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sd-redundancia-failover',
      title: 'Redundância e failover',
      minutes: 11,
      level: 'Avançado',
      summary: 'Medir disponibilidade em "noves", eliminar pontos únicos de falha e entender o tempo real de um failover.',
      objectives: [
        'Converter uma meta de disponibilidade em minutos de indisponibilidade por ano',
        'Calcular a disponibilidade de componentes em série e em paralelo',
        'Diferenciar ativo-ativo de ativo-passivo',
        'Entender por que falhas correlacionadas exigem zonas e regiões diferentes',
      ],
      steps: [
        {
          title: 'Seis horas fora do ar',
          kind: 'problema',
          body: [
            'O contrato com um cliente corporativo promete **99,95%** de disponibilidade. Neste ano a loja ficou fora **6 horas**. Violou o contrato?',
            'Para responder, é preciso transformar porcentagem em tempo. Um ano tem `365 × 24 × 60 = 525.600` minutos. Os 0,05% permitidos são `525.600 × 0,0005 ≈ 263` minutos, ou cerca de 4,4 horas. Seis horas passam disso.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'meta (SLA)', value: '99,95', unit: '%', tone: 'ok' },
              { label: 'permitido por ano', value: 263, unit: 'min', tone: 'ok' },
              { label: 'ocorreu', value: 360, unit: 'min', tone: 'bad', delta: '+97 min' },
            ],
          },
        },
        {
          title: 'A escala dos noves',
          kind: 'conceito',
          body: [
            'Cada "nove" a mais divide o tempo permitido de queda por 10. Parece pouco, mas o custo e a engenharia crescem muito: sair de 99,9% para 99,99% exige eliminar quase todo ponto único de falha.',
            'Saiba de cabeça a ordem de grandeza: **três noves** são quase 9 horas por ano; **quatro noves**, menos de uma hora; **cinco noves**, pouco mais de 5 minutos.',
          ],
          visual: {
            type: 'table',
            columns: ['Disponibilidade', 'Queda permitida por ano', 'Por mês (≈)'],
            rows: [
              ['99% (dois noves)', '≈ 87,6 horas', '≈ 7,3 horas'],
              ['99,9% (três noves)', '≈ 8,8 horas', '≈ 44 min'],
              ['99,99% (quatro noves)', '≈ 52,6 min', '≈ 4,4 min'],
              ['99,999% (cinco noves)', '≈ 5,3 min', '≈ 26 s'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Série multiplica, paralelo protege',
          kind: 'conceito',
          body: [
            'Quando uma requisição precisa passar por **três componentes em sequência** (balanceador, app e banco), cada um com 99,9%, a disponibilidade total é o **produto**: `0,999 × 0,999 × 0,999 ≈ 99,70%`. Mais peças em série = menos disponível.',
            'Com **dois** componentes iguais em **paralelo**, o sistema só cai se **os dois** falharem juntos: `1 − (0,001 × 0,001) = 99,9999%`. É assim que se sobe de nove em nove: **duplicando** o que é crítico.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Redundância transforma "se este falhar, tudo cai" em "só cai se os dois falharem ao mesmo tempo". Isso vale se as falhas forem independentes.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'users', label: 'Usuários', kind: 'user', x: 8, y: 50 },
              { id: 'lb', label: 'Balanceador ×2', kind: 'service', icon: 'split', x: 30, y: 50 },
              { id: 'a1', label: 'App 1', kind: 'server', x: 56, y: 24 },
              { id: 'a2', label: 'App 2', kind: 'server', x: 56, y: 76 },
              { id: 'db', label: 'Banco primário + réplica', kind: 'db', x: 86, y: 50 },
            ],
            edges: [
              { from: 'users', to: 'lb' },
              { from: 'lb', to: 'a1' },
              { from: 'lb', to: 'a2' },
              { from: 'a1', to: 'db' },
              { from: 'a2', to: 'db' },
            ],
            activeNodes: ['users', 'lb', 'a1', 'a2', 'db'],
            badges: [
              { node: 'lb', text: '99,9999%', tone: 'ok' },
              { node: 'a1', text: 'em paralelo', tone: 'info' },
              { node: 'a2', text: 'em paralelo', tone: 'info' },
              { node: 'db', text: 'sem ponto único', tone: 'ok' },
            ],
          },
        },
        {
          title: 'Ativo-ativo e ativo-passivo',
          kind: 'conceito',
          body: [
            'Há dois jeitos de usar a reserva. No **ativo-ativo**, todas as cópias atendem tráfego o tempo todo; se uma cai, as outras absorvem. No **ativo-passivo**, uma cópia fica de **espera**, pronta para assumir quando a principal falhar.',
            'O ativo-ativo aproveita todos os recursos e o failover é quase instantâneo, mas exige dimensionar com folga e cuidar da consistência dos dados. O ativo-passivo é mais simples, mas a reserva fica ociosa e a troca leva tempo.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Ativo-ativo',
              points: ['Todas as cópias atendem', 'Queda quase imperceptível', 'Capacidade com folga e dados coordenados'],
              tone: 'green',
            },
            right: {
              title: 'Ativo-passivo',
              points: ['Uma cópia espera pronta', 'Troca leva segundos ou minutos', 'Mais simples, mas reserva ociosa'],
              tone: 'orange',
            },
          },
        },
        {
          title: 'Quanto dura um failover',
          kind: 'exemplo',
          body: [
            'Failover não é instantâneo. Primeiro é preciso **detectar** a falha: se os heartbeats vêm a cada 5 s e o sistema espera 3 perdidos para ter certeza, são 15 s. Depois, **eleger** quem assume (5 s), **promover** a cópia (10 s) e fazer os clientes **reconectarem** (10 s).',
            'Total: cerca de **40 segundos** de indisponibilidade. Detectar rápido demais gera falsos alarmes (e trocas desnecessárias); devagar demais prolonga a queda. Ajustar esse equilíbrio é parte do projeto.',
          ],
          visual: {
            type: 'timeline',
            unit: 's',
            lanes: [
              { label: 'Detecção', segments: [{ start: 0, end: 15, label: '3 heartbeats perdidos', tone: 'coral' }] },
              { label: 'Eleição', segments: [{ start: 15, end: 20, label: 'confirma e escolhe', tone: 'orange' }] },
              { label: 'Promoção', segments: [{ start: 20, end: 30, label: 'réplica vira primário', tone: 'violet' }] },
              { label: 'Clientes', segments: [{ start: 30, end: 40, label: 'reconectam', tone: 'green' }] },
            ],
          },
        },
        {
          title: 'Falhas correlacionadas',
          kind: 'problema',
          body: [
            'A conta do paralelo supõe que as falhas são **independentes**. Se as duas instâncias estão no mesmo rack, no mesmo datacenter, ligadas à mesma energia e ao mesmo switch, uma única falha as derruba juntas. A redundância era uma ilusão.',
            'Por isso se espalha a redundância por **zonas de disponibilidade** (datacenters isolados na mesma cidade) e, para as metas mais exigentes, por **regiões** inteiras. Quanto mais isolado o domínio de falha, mais real é a redundância.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Duas cópias no mesmo domínio de falha contam como uma só na hora da queda.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'lb', label: 'Balanceador global', kind: 'service', icon: 'globe', x: 10, y: 50 },
              { id: 'za', label: 'Zona A', kind: 'box', icon: 'server', x: 55, y: 24 },
              { id: 'zb', label: 'Zona B', kind: 'box', icon: 'server', x: 55, y: 76 },
              { id: 'db', label: 'Banco replicado', kind: 'db', x: 88, y: 50 },
            ],
            edges: [
              { from: 'lb', to: 'za' },
              { from: 'lb', to: 'zb' },
              { from: 'za', to: 'db' },
              { from: 'zb', to: 'db' },
            ],
            activeNodes: ['lb', 'zb', 'db'],
            activeEdges: ['lb>zb', 'zb>db'],
            badges: [
              { node: 'za', text: 'sem energia', tone: 'bad' },
              { node: 'zb', text: 'assumiu tudo', tone: 'ok' },
            ],
          },
        },
        {
          title: 'Sua vez: noves em minutos',
          kind: 'pratica',
          body: [
            'Seu time decide subir a meta de 99,9% para **99,99%**. Quanto o tempo permitido de queda por ano diminui?',
            'Use `525.600 minutos por ano × (1 − disponibilidade)`.',
          ],
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: 'minutosNoAno ← 525600\ndisponibilidade ← 0,9999\nqueda ← minutosNoAno * (1 - disponibilidade)\nescreva queda',
            vars: [
              { name: 'minutosNoAno', value: '525.600' },
              { name: 'disponibilidade', value: '0,9999' },
              { name: 'queda', value: '?' },
            ],
          },
          check: {
            type: 'numeric',
            prompt: 'Quantos minutos de queda por ano são permitidos com **99,99%** (aproximadamente)?',
            answer: 52.6,
            tolerancePercent: 2,
            unit: 'min',
            explanation:
              '525.600 × 0,0001 = 52,56 minutos por ano. Com 99,9% seriam 525,6 minutos: dez vezes mais. Cada nove a mais exige mais redundância e mais disciplina operacional.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Disponibilidade** se mede em noves: converta em minutos para entender a meta. Componentes em **série** multiplicam e pioram; em **paralelo** protegem. **Ativo-ativo** aproveita tudo; **ativo-passivo** é mais simples, com troca mais lenta.',
            'O **failover** leva dezenas de segundos (detecção + eleição + promoção + reconexão), e a redundância só vale em **domínios de falha independentes**. Você concluiu a fase: faça o **desafio** final.',
          ],
          visual: {
            type: 'table',
            columns: ['Conceito', 'Regra de bolso'],
            rows: [
              ['Série', 'multiplica as disponibilidades (piora)'],
              ['Paralelo', '1 − produto das falhas (melhora muito)'],
              ['Failover', 'detecção + eleição + promoção + reconexão'],
              ['Domínio de falha', 'cada cópia em zona/região diferente'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: comunicação e confiabilidade',
    intro:
      'Dez questões sobre APIs, filas, limitação de taxa e redundância. Acerte 70% ou mais para concluir a disciplina.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt:
          'Uma tentativa de pagamento tem a resposta perdida na rede e o cliente a repete. Qual método HTTP **não** é idempotente por padrão e exige uma chave de idempotência?',
        options: ['GET', 'POST', 'PUT', 'DELETE'],
        answer: 1,
        explanation:
          'Repetir um POST normalmente cria outro recurso (outra cobrança). GET, PUT e DELETE produzem o mesmo estado final quando repetidos. Para o POST, o cliente envia uma chave de idempotência e o servidor reconhece a repetição.',
      },
      {
        type: 'mcq',
        prompt:
          'A tela de um app precisa do nome do usuário, dos 3 últimos pedidos e da foto, hoje buscados em três endpoints REST que devolvem campos demais. Qual abordagem permite pedir exatamente esses campos numa só chamada?',
        options: [
          'GraphQL: o cliente descreve os campos desejados numa única consulta',
          'Aumentar o timeout do cliente',
          'Trocar GET por POST em todas as chamadas',
          'Usar mensagens maiores no gRPC',
        ],
        answer: 0,
        explanation:
          'No GraphQL o cliente declara a forma dos dados e o servidor devolve só isso, resolvendo over-fetching e múltiplas chamadas. Os outros itens não mudam a quantidade de chamadas nem de campos.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem o ciclo de vida normal de uma mensagem numa fila com confirmação (ack).',
        items: [
          'O produtor publica a mensagem na fila',
          'O consumidor recebe a mensagem',
          'O consumidor processa a mensagem',
          'O consumidor envia o ack',
          'A fila remove a mensagem',
        ],
        explanation:
          'A fila só remove a mensagem depois do ack. Se o consumidor morrer antes de confirmar, a fila a reentrega: é o que garante que nada se perde (e o motivo de exigir consumidores idempotentes).',
      },
      {
        type: 'numeric',
        prompt:
          'Num pico, 500 mensagens/s chegam à fila durante 30 s, e os consumidores processam 200 mensagens/s. Quantas mensagens estão na fila no fim do pico?',
        answer: 9000,
        unit: 'mensagens',
        explanation: 'O acúmulo cresce à taxa de (500 − 200) = 300 mensagens/s. Em 30 s: 300 × 30 = 9.000 mensagens. Para esvaziar, 9.000 ÷ 200 = 45 s depois do pico.',
      },
      {
        type: 'multi',
        prompt:
          'A fila entrega "ao menos uma vez", então a mesma mensagem pode chegar duas vezes. Marque as práticas **corretas** no consumidor.',
        options: [
          'Guardar o id das mensagens já processadas e ignorar repetições',
          'Projetar a operação para ser idempotente (aplicar duas vezes = aplicar uma)',
          'Desligar as reentregas para evitar duplicidade',
          'Assumir que cada mensagem chega exatamente uma vez',
        ],
        answers: [0, 1],
        explanation:
          'Aceitar a repetição e tornar o processamento idempotente é o caminho robusto. Desligar reentregas perde mensagens quando um consumidor falha, e assumir "exatamente uma vez" é a origem de cobranças duplicadas.',
      },
      {
        type: 'numeric',
        prompt:
          'Um token bucket tem capacidade de 30 fichas (cheio) e repõe 10 fichas por segundo. Quantas requisições passam em 6 segundos de disparo contínuo?',
        answer: 90,
        unit: 'requisições',
        explanation: '30 fichas iniciais + 10 × 6 = 60 repostas = 90. Depois da rajada inicial, o ritmo sustentado é de 10 por segundo.',
      },
      {
        type: 'bugline',
        prompt: 'Este limitador deveria bloquear quando o cliente passa de 100 requisições por minuto. Em qual linha está o bug?',
        code: 'chave ← "limite:" + usuario\ncontagem ← redis.incr(chave)\nse contagem = 1 então redis.expire(chave, 60)\nse contagem < 100 então responda 429\nsenão processe a requisição',
        answer: 4,
        explanation:
          'A condição está invertida: com `contagem < 100` o código recusa justamente as **primeiras** 99 requisições e deixa passar o abuso. O correto é `contagem > 100` para responder 429.',
      },
      {
        type: 'output',
        prompt:
          'Duas instâncias independentes são usadas em paralelo, e cada uma fica fora do ar 10% do tempo (0,1). Qual é a chance de as duas estarem fora ao mesmo tempo?',
        code: 'falhaA ← 0,1\nfalhaB ← 0,1\nambasFalham ← falhaA * falhaB\nescreva ambasFalham',
        answer: '0,01',
        accept: ['0.01', '1%', '0,01 (1%)'],
        explanation:
          'Para falhas independentes, a chance de as duas ocorrerem juntas é o produto: 0,1 × 0,1 = 0,01 (1%). A disponibilidade do par vai de 90% para 99%. É o ganho do paralelo.',
      },
      {
        type: 'numeric',
        prompt:
          'Quantos minutos de indisponibilidade por ano a meta de **99,95%** permite? (1 ano = 525.600 minutos)',
        answer: 262.8,
        tolerancePercent: 2,
        unit: 'min',
        explanation: '525.600 × (1 − 0,9995) = 525.600 × 0,0005 = 262,8 minutos, ou cerca de 4,4 horas por ano.',
      },
      {
        type: 'mcq',
        prompt:
          'Uma empresa usa duas instâncias "redundantes", mas as duas ficam no mesmo rack, com a mesma fonte de energia. Por que essa redundância pode ser ilusória?',
        options: [
          'Porque duas instâncias sempre consomem o dobro de energia',
          'Porque o balanceador não consegue distribuir entre duas instâncias',
          'Porque o failover é sempre instantâneo e não precisa de redundância',
          'Porque as falhas são correlacionadas: uma única queda de energia derruba as duas ao mesmo tempo',
        ],
        answer: 3,
        explanation:
          'A conta do paralelo pressupõe falhas independentes. Dentro do mesmo domínio de falha (rack, energia, rede), um único evento derruba as duas. Por isso se distribui a redundância entre zonas e regiões.',
      },
    ],
  },
};
