import type { LogsVisual, Phase, TimelineVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados                                              */
/* ------------------------------------------------------------------ */

const logsMisturados = (destacar: boolean): LogsVisual => ({
  type: 'logs',
  lines: [
    { ts: '14:02:11.020', level: 'INFO', msg: 'recebido', fields: { svc: 'api', req: 'a91f', rota: '/checkout' }, highlight: destacar },
    { ts: '14:02:11.034', level: 'INFO', msg: 'recebido', fields: { svc: 'api', req: 'c3d2', rota: '/checkout' } },
    { ts: '14:02:11.090', level: 'INFO', msg: 'estoque reservado', fields: { svc: 'estoque', req: 'a91f', ms: '40' }, highlight: destacar },
    { ts: '14:02:11.101', level: 'INFO', msg: 'estoque reservado', fields: { svc: 'estoque', req: 'c3d2', ms: '52' } },
    { ts: '14:02:12.340', level: 'ERROR', msg: 'timeout no antifraude', fields: { svc: 'pagamento', req: 'a91f', ms: '1250' }, highlight: destacar },
    { ts: '14:02:12.355', level: 'INFO', msg: 'pagamento aprovado', fields: { svc: 'pagamento', req: 'c3d2', ms: '1220' } },
  ],
});

const waterfall = (paralelo: boolean): TimelineVisual => ({
  type: 'timeline',
  unit: 'ms',
  total: 2400,
  lanes: [
    { label: 'Gateway', segments: [{ start: 0, end: paralelo ? 2290 : 2400, label: 'GET /checkout', tone: 'ink' }] },
    { label: 'Checkout', segments: [{ start: 20, end: paralelo ? 2270 : 2380, label: 'handler', tone: 'violet' }] },
    {
      label: 'Estoque',
      segments: [{ start: 40, end: 140, label: 'reserva 100', tone: 'green' }],
    },
    {
      label: 'Frete',
      segments: paralelo
        ? [{ start: 40, end: 180, label: 'cotação 140', tone: 'green' }]
        : [{ start: 150, end: 290, label: 'cotação 140', tone: 'green' }],
    },
    {
      label: 'Pagamento',
      segments: paralelo
        ? [{ start: 190, end: 2240, label: 'autorizar', tone: 'orange' }]
        : [{ start: 300, end: 2350, label: 'autorizar', tone: 'orange' }],
    },
    {
      label: 'Antifraude',
      segments: paralelo
        ? [{ start: 220, end: 2170, label: 'análise 1950', tone: 'coral' }]
        : [{ start: 330, end: 2280, label: 'análise 1950', tone: 'coral' }],
    },
  ],
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'solucao-problemas-f2',
  title: 'Logs, métricas e observabilidade',
  summary: 'Logs estruturados, métricas, traces e alertas para enxergar o que o sistema está fazendo.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sp-logs-que-ajudam',
      title: 'Logs que ajudam de verdade',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Níveis, logs estruturados e correlation id para achar um pedido no meio de milhões de linhas.',
      objectives: [
        'Escolher o nível certo para cada mensagem',
        'Trocar texto livre por campos estruturados',
        'Usar um correlation id para seguir uma requisição entre serviços',
        'Evitar registrar dados sensíveis',
      ],
      steps: [
        {
          title: 'O pedido que sumiu',
          kind: 'problema',
          body: [
            'Uma cliente jura que pagou o pedido às 14h02, mas ele não aparece no painel. Você abre os logs da aplicação para investigar.',
            'O que encontra é um mar de mensagens como as abaixo. Nenhuma diz qual pedido, qual cliente ou qual etapa falhou. O log existe, mas **não responde nenhuma pergunta**.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '14:02:11', level: 'INFO', msg: 'iniciando' },
              { ts: '14:02:12', level: 'INFO', msg: 'processando' },
              { ts: '14:02:12', level: 'ERROR', msg: 'erro ao processar', highlight: true },
              { ts: '14:02:12', level: 'INFO', msg: 'finalizado' },
              { ts: '14:02:13', level: 'INFO', msg: 'iniciando' },
            ],
          },
        },
        {
          title: 'Níveis: quanto grita cada mensagem',
          kind: 'conceito',
          body: [
            'Níveis de log servem para filtrar. Em produção você normalmente liga `INFO` ou acima e deixa `DEBUG` desligado, para não pagar armazenamento por ruído.',
            'Se tudo é `ERROR`, ninguém mais olha. Se tudo é `INFO`, o erro real se esconde. Reserve `ERROR` para falhas que **uma pessoa precisa investigar**.',
          ],
          visual: {
            type: 'table',
            columns: ['Nível', 'Quando usar', 'Exemplo'],
            rows: [
              ['DEBUG', 'detalhe para desenvolver', 'valor do cupom lido'],
              ['INFO', 'fato normal do negócio', 'pedido criado'],
              ['WARN', 'estranho, mas tratado', 'retry 2 de 3 no gateway'],
              ['ERROR', 'falha que exige atenção', 'pedido não gravado'],
            ],
            highlightCols: [0],
          },
        },
        {
          title: 'De texto livre a campos',
          kind: 'exemplo',
          body: [
            'Troque a frase solta por uma **mensagem curta fixa** mais **campos** (`chave=valor`, ou JSON). A mensagem fica igual em todas as ocorrências, e os campos variam.',
            'Agora dá para filtrar por `pedido=8814`, contar erros por `etapa` e somar `ms`. Texto livre exigiria expressões regulares e sorte.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Escreva logs pensando na pergunta que você fará às 3h da manhã: qual pedido, qual cliente, qual etapa, quanto tempo?',
          },
          visual: {
            type: 'logs',
            lines: [
              { ts: '14:02:11', level: 'INFO', msg: 'pedido recebido', fields: { pedido: '8814', cliente: '311', itens: '2' } },
              { ts: '14:02:12', level: 'INFO', msg: 'pagamento iniciado', fields: { pedido: '8814', metodo: 'cartao' } },
              {
                ts: '14:02:12',
                level: 'ERROR',
                msg: 'falha ao gravar pedido',
                fields: { pedido: '8814', etapa: 'gravacao', erro: 'timeout', ms: '3000' },
                highlight: true,
              },
            ],
          },
        },
        {
          title: 'Correlation id: o fio da meada',
          kind: 'conceito',
          body: [
            'Num sistema com vários serviços, as linhas de dezenas de requisições se misturam no mesmo log. Para seguir **uma** compra, gere um **correlation id** (ou `request_id`) na entrada e passe ele adiante, em cada chamada e em cada linha de log.',
            'Depois, uma busca por `req=a91f` reúne tudo o que aconteceu com aquela requisição, em todos os serviços, em ordem.',
          ],
          visual: logsMisturados(false),
        },
        {
          title: 'Seguindo a requisição',
          kind: 'exemplo',
          body: [
            'Filtrando por `req=a91f`, a história aparece: a API recebeu, o estoque reservou em 40 ms, e o pagamento deu **timeout no antifraude após 1250 ms**. A outra requisição (`c3d2`) passou, mas também demorou 1220 ms no pagamento.',
            'Sem o id, as seis linhas seriam só ruído. Com ele, você chega à etapa que falhou em segundos.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Os dois pagamentos levaram mais de 1 s. A lentidão do antifraude é o padrão; só uma requisição estourou o limite de tempo.',
          },
          visual: logsMisturados(true),
        },
        {
          title: 'O que nunca entra no log',
          kind: 'conceito',
          body: [
            'Log é copiado para ferramentas, backups e chamados. **Senha, número completo de cartão, CPF e tokens não devem entrar nele**. Registre o que identifica sem expor: os 4 últimos dígitos, o id do usuário, o id do pagamento.',
            'Cuidado também com objetos inteiros jogados no log (`logger.info(req.body)`): eles carregam campos que você nem lembrava que existiam.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Evite',
              tone: 'coral',
              points: ['senha e tokens', 'número completo do cartão', 'CPF e dados pessoais completos', 'corpo inteiro da requisição'],
            },
            right: {
              title: 'Prefira',
              tone: 'green',
              points: ['id do usuário e do pedido', 'cartão: final 4421', 'status e código de erro', 'duração e nome da etapa'],
            },
          },
          check: {
            type: 'mcq',
            prompt: 'Qual destas linhas de log é a **melhor** para investigar um pagamento recusado?',
            options: [
              'pagamento deu erro',
              'ERRO: não foi possível cobrar o cartão 4111111111114421 da Maria',
              'pagamento recusado (pedido=8814, gateway=422, cartao=final-4421, req=a91f)',
              'DEBUG corpo=<dump da requisição inteira>',
            ],
            answer: 2,
            explanation:
              'A terceira tem mensagem fixa, campos filtráveis, correlation id e não expõe o cartão. A primeira não diz nada, a segunda vaza dados pessoais e a quarta mistura tudo e tem nível errado.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Bons logs são **estruturados**, têm o **nível certo**, carregam um **correlation id** e **não expõem dados sensíveis**.',
            'Na próxima lição você sai das linhas individuais e passa a olhar os números agregados do sistema: as métricas.',
          ],
          visual: logsMisturados(true),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sp-metricas-percentis',
      title: 'Métricas: contadores, taxas e percentis',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Por que a média esconde os usuários que sofrem, e como p50, p95 e p99 contam a história inteira.',
      objectives: [
        'Distinguir contador, gauge e histograma',
        'Transformar um contador em taxa por segundo',
        'Explicar por que a média engana',
        'Calcular p50, p95 e p99 de uma amostra',
      ],
      steps: [
        {
          title: '"Está tudo verde, mas reclamam"',
          kind: 'problema',
          body: [
            'O painel mostra latência média de **290 ms**, abaixo da meta de 300 ms. O suporte, porém, recebe reclamações de que o app "trava às vezes".',
            'Os dois lados estão certos. A média resume mil experiências diferentes num único número e acaba escondendo exatamente as piores.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'latência média', value: 290, unit: 'ms', tone: 'ok' },
              { label: 'meta', value: 300, unit: 'ms' },
              { label: 'reclamações/dia', value: 47, tone: 'bad', delta: '+30' },
            ],
          },
        },
        {
          title: 'Os três tipos de métrica',
          kind: 'conceito',
          body: [
            'Um **contador** só cresce (requisições atendidas, erros). Um **gauge** sobe e desce (usuários online, uso de memória). Um **histograma** guarda a distribuição de valores em faixas (quantas requisições levaram até 100 ms, até 500 ms...).',
            'Contador e gauge mostram **quanto**. Só o histograma permite descobrir **quão ruim é o pior caso**.',
          ],
          visual: {
            type: 'table',
            columns: ['Tipo', 'Faz', 'Exemplo'],
            rows: [
              ['Contador', 'só aumenta', 'pedidos_total'],
              ['Gauge', 'sobe e desce', 'conexoes_abertas'],
              ['Histograma', 'distribuição em faixas', 'duracao_requisicao'],
            ],
            highlightCols: [0],
          },
        },
        {
          title: 'Do contador à taxa',
          kind: 'exemplo',
          body: [
            'Um contador sozinho é pouco útil: "1.284.311 erros" desde o último deploy não diz se é agora. O que importa é a **taxa**: a variação do contador por unidade de tempo, como erros por segundo.',
            'E a taxa fica mais útil ainda quando comparada ao total: **erros ÷ requisições** é a taxa de erro, que mostra a proporção de usuários afetados.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'requisições/s', value: 820, tone: 'ok' },
              { label: 'erros/s', value: 41, tone: 'bad', delta: '+38' },
              { label: 'taxa de erro', value: '5,0', unit: '%', tone: 'bad' },
            ],
            chart: {
              kind: 'line',
              xLabel: 'minutos',
              yLabel: 'erros/s',
              series: [
                {
                  name: 'erros/s',
                  tone: 'coral',
                  points: [
                    [0, 3],
                    [1, 3],
                    [2, 4],
                    [3, 3],
                    [4, 35],
                    [5, 41],
                    [6, 40],
                  ],
                },
              ],
              markers: [{ x: 4, label: 'deploy' }],
            },
          },
        },
        {
          title: 'Por que a média engana',
          kind: 'conceito',
          body: [
            'Imagine 100 requisições. **90 levaram 100 ms** e **10 levaram 2000 ms**. A média é (90 × 100 + 10 × 2000) ÷ 100 = **290 ms**. Nenhuma requisição levou 290 ms: a média descreve um usuário que não existe.',
            'Dez por cento dos usuários esperaram 2 segundos, e o painel mostra verde. A média é puxada por poucos valores extremos, e esconde quem sofre.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Latência não segue uma curva simpática: tem uma cauda longa. Olhe sempre a distribuição, não só a média.',
          },
          visual: {
            type: 'chart',
            kind: 'bar',
            xLabel: 'tempo da requisição',
            yLabel: 'requisições',
            categories: ['0–100 ms', '100–500 ms', '500–1000 ms', '1000–2000 ms'],
            series: [{ name: 'requisições', values: [90, 0, 0, 10], tone: 'violet' }],
          },
        },
        {
          title: 'Percentis: p50, p95, p99',
          kind: 'conceito',
          body: [
            'O **percentil p** é o valor até o qual ficam p% das requisições (elas levaram esse tempo ou menos). **p50** (mediana) é o usuário típico. **p95** diz "95% levaram no máximo isto", e **p99** descreve a cauda.',
            'Ordenando as 100 requisições do exemplo: a de posição 50 vale 100 ms, a de posição 95 vale 2000 ms e a de posição 99 também 2000 ms. Logo p50 = 100 ms, p95 = 2000 ms, p99 = 2000 ms.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'média', value: 290, unit: 'ms', tone: 'warn' },
              { label: 'p50', value: 100, unit: 'ms', tone: 'ok' },
              { label: 'p95', value: 2000, unit: 'ms', tone: 'bad' },
              { label: 'p99', value: 2000, unit: 'ms', tone: 'bad' },
            ],
            chart: {
              kind: 'line',
              xLabel: 'hora',
              yLabel: 'ms',
              series: [
                {
                  name: 'média',
                  tone: 'ink',
                  points: [
                    [0, 280],
                    [1, 285],
                    [2, 290],
                    [3, 290],
                  ],
                },
                {
                  name: 'p99',
                  tone: 'coral',
                  points: [
                    [0, 1800],
                    [1, 1900],
                    [2, 2000],
                    [3, 2100],
                  ],
                },
              ],
            },
          },
        },
        {
          title: 'Por que o p99 importa mais do que parece',
          kind: 'exemplo',
          body: [
            'Uma tela do app chama **10 serviços**. Se cada chamada tem 1% de chance de cair na cauda lenta, a chance de a tela pegar pelo menos uma chamada lenta é 1 − 0,99^10 ≈ **9,6%**, quase 1 em cada 10 aberturas de tela.',
            'Em sistemas com várias chamadas por requisição, o p99 individual vira a experiência comum do usuário.',
          ],
          check: {
            type: 'numeric',
            prompt:
              'Em 100 requisições, 95 levaram 100 ms e 5 levaram 1900 ms. Qual é a latência **média**, em ms?',
            answer: 190,
            unit: 'ms',
            explanation:
              '(95 × 100 + 5 × 1900) ÷ 100 = (9500 + 9500) ÷ 100 = 190 ms. Note que o p95 e o p99 aqui seriam 100 ms e 1900 ms respectivamente, e a média de 190 ms não representa nenhum dos dois grupos.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Use **contadores** para taxas, **gauges** para estado atual e **histogramas** para latência. Acompanhe **p50, p95 e p99**, e trate a média como complemento, nunca como veredito.',
            'Metas boas são escritas em percentil: "p95 abaixo de 800 ms".',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Média',
              tone: 'orange',
              points: ['Um número só', 'Puxada por extremos', 'Esconde a cauda lenta', '"290 ms" não descreve ninguém'],
            },
            right: {
              title: 'Percentis',
              tone: 'violet',
              points: ['p50: usuário típico', 'p95: 1 em 20 espera mais', 'p99: a cauda', 'Meta por percentil'],
            },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sp-traces-distribuidos',
      title: 'Traces distribuídos: onde o tempo foi gasto',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Ler um waterfall de spans para achar o serviço (e a chamada) que domina a latência.',
      objectives: [
        'Explicar o que são trace e span',
        'Ler um waterfall e achar o caminho crítico',
        'Distinguir chamadas sequenciais de paralelas',
        'Entender como o trace id viaja entre serviços',
      ],
      steps: [
        {
          title: 'O checkout levou 2,4 segundos',
          kind: 'problema',
          body: [
            'A métrica de p95 do `GET /checkout` subiu para 2,4 s. Mas o checkout chama estoque, frete, pagamento e antifraude. Qual deles é o culpado?',
            'Métricas dizem **que** está lento. Logs dizem o que cada serviço fez. Para saber **onde o tempo foi gasto numa requisição específica**, você precisa de um trace.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'p95 /checkout', value: 2400, unit: 'ms', tone: 'bad', delta: '+1800 ms' },
              { label: 'p50 /checkout', value: 620, unit: 'ms', tone: 'warn' },
              { label: 'erros', value: '0,4', unit: '%', tone: 'ok' },
            ],
          },
        },
        {
          title: 'Trace e span',
          kind: 'conceito',
          body: [
            'Um **trace** é o registro de uma requisição de ponta a ponta. Ele é formado por **spans**: cada span é um trecho de trabalho com início, fim, nome e, se vier de outra chamada, um "pai".',
            'Cada serviço cria seus próprios spans e os envia a uma ferramenta (Jaeger, Tempo, Zipkin, X-Ray...). O resultado é montado como uma árvore ou uma linha do tempo.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'gw', label: 'Gateway', kind: 'server', x: 12, y: 50 },
              { id: 'co', label: 'Checkout', kind: 'service', x: 38, y: 50 },
              { id: 'es', label: 'Estoque', kind: 'service', x: 70, y: 22 },
              { id: 'pg', label: 'Pagamento', kind: 'service', x: 70, y: 78 },
              { id: 'af', label: 'Antifraude', kind: 'service', x: 92, y: 50 },
            ],
            edges: [
              { from: 'gw', to: 'co' },
              { from: 'co', to: 'es' },
              { from: 'co', to: 'pg' },
              { from: 'pg', to: 'af' },
            ],
            activeEdges: ['gw>co', 'co>es', 'co>pg', 'pg>af'],
            packets: [{ edge: 'gw>co', label: 'trace 7f3a', color: 'violet' }],
          },
        },
        {
          title: 'Lendo o waterfall',
          kind: 'exemplo',
          body: [
            'Cada linha é um serviço; a barra mostra quando o span começou e terminou. Repare no trecho do **antifraude**: 1950 ms dentro de um total de 2400 ms.',
            'Estoque (100 ms) e frete (140 ms) são rápidos. Essa é a informação que nenhum log isolado dá de forma tão direta: a **proporção** de cada parte na latência final.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Quem está dentro de quem: o span do antifraude fica contido no de pagamento. O tempo do pai inclui o dos filhos.',
          },
          visual: waterfall(false),
        },
        {
          title: 'Caminho crítico',
          kind: 'conceito',
          body: [
            'O **caminho crítico** é a cadeia de spans que determina a duração total. Reduzir um span fora dele não muda nada; reduzir um dentro dele, sim.',
            'Aqui as chamadas de estoque e de frete rodam **em sequência**, sem dependência entre si. Paralelizá-las é uma boa melhoria: o pagamento começa antes. Mas repare no ganho.',
          ],
          visual: waterfall(true),
        },
        {
          title: 'Quanto vale cada otimização',
          kind: 'exemplo',
          body: [
            'Paralelizar estoque e frete economiza cerca de 110 ms de 2400 (menos de 5%). Já o antifraude ocupa 1950 ms: 1950 ÷ 2400 ≈ **81% do tempo**. Baixá-lo para 500 ms levaria o checkout a cerca de 950 ms.',
            'Sem o trace, muita equipe gasta a semana otimizando as consultas de estoque porque "é o que conhecemos".',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Comece pelo span mais largo no caminho crítico. O trace diz onde está o tempo; a intuição costuma errar.',
          },
          check: {
            type: 'numeric',
            prompt:
              'No trace, o antifraude dura 1950 ms de um total de 2400 ms. Qual porcentagem do tempo total ele ocupa? (arredonde para inteiro)',
            answer: 81,
            tolerancePercent: 1,
            unit: '%',
            explanation: '1950 ÷ 2400 = 0,8125, ou cerca de 81%. É esse span que domina o caminho crítico.',
          },
        },
        {
          title: 'Como o trace atravessa serviços',
          kind: 'conceito',
          body: [
            'Para o trace ficar inteiro, cada chamada precisa carregar o **trace id** e o **id do span pai**. Isso viaja em um cabeçalho HTTP (o padrão se chama `traceparent`) ou em metadados de mensagens de fila.',
            'Se um serviço não repassa o cabeçalho, o trace quebra ali. É o mesmo princípio do correlation id da lição anterior, agora com tempos e hierarquia. Muitas ferramentas permitem guardar o `trace_id` nos logs, ligando as duas visões.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '14:02:11.020', level: 'INFO', msg: 'GET /checkout', fields: { svc: 'gateway', trace_id: '7f3a', span: 'a1' } },
              { ts: '14:02:11.045', level: 'INFO', msg: 'chamando pagamento', fields: { svc: 'checkout', trace_id: '7f3a', span: 'b2', pai: 'a1' } },
              {
                ts: '14:02:13.390',
                level: 'WARN',
                msg: 'antifraude lento',
                fields: { svc: 'antifraude', trace_id: '7f3a', span: 'd4', ms: '1950' },
                highlight: true,
              },
            ],
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Métricas dizem **que** algo está lento, traces dizem **onde**, e logs dizem **por quê**. Use os três em conjunto, ligados por `trace_id`.',
            'No trace, procure o span mais largo do caminho crítico, as chamadas sequenciais que poderiam ser paralelas e as chamadas repetidas em laço.',
          ],
          visual: {
            type: 'table',
            columns: ['Sinal', 'Pergunta que responde'],
            rows: [
              ['Métrica', 'Está lento? Quanto? Desde quando?'],
              ['Trace', 'Em qual serviço/chamada o tempo foi?'],
              ['Log', 'O que aconteceu lá dentro e por quê?'],
            ],
            highlightRows: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sp-alertas-slo',
      title: 'Alertas, SLI/SLO e orçamento de erro',
      minutes: 11,
      level: 'Avançado',
      summary: 'Alertar pelo que o usuário sente, definir metas realistas e gastar o orçamento de erro com consciência.',
      objectives: [
        'Distinguir alerta de causa e alerta de sintoma',
        'Definir SLI e SLO para um serviço',
        'Calcular o orçamento de erro de uma meta',
        'Entender burn rate como gatilho de alerta',
      ],
      steps: [
        {
          title: 'O alerta das 3h da manhã',
          kind: 'problema',
          body: [
            'O plantão é acordado: "CPU do servidor web acima de 85%". A pessoa levanta, abre os painéis e descobre que o site está normal, sem erro e rápido. Era só um job noturno ocupando o processador.',
            'Depois de algumas noites assim, as pessoas passam a ignorar alertas, e um dia o alerta de verdade é ignorado também. Isso se chama **fadiga de alerta**.',
          ],
          visual: {
            type: 'table',
            columns: ['Alerta', 'Alguém foi afetado?', 'Ação?'],
            rows: [
              ['CPU > 85%', 'não', 'nenhuma'],
              ['Memória > 80%', 'não', 'nenhuma'],
              ['Fila com 300 itens', 'não', 'esperar'],
              ['Checkout com 6% de erros', 'sim', 'agir já'],
            ],
            highlightRows: [3],
            caption: 'Três de quatro alertas acordaram alguém sem motivo.',
          },
        },
        {
          title: 'Sintoma, não causa',
          kind: 'conceito',
          body: [
            'Alerta bom responde "**o usuário está sendo afetado agora?**". Isso é sintoma: erros, latência alta, pedidos que não completam. CPU, memória e fila são causas possíveis, úteis para **investigar**, mas só viram alerta se afetarem o usuário.',
            'Regra prática: todo alerta que acorda alguém precisa ser urgente, real e acionável. Se não passa nos três, vira painel ou relatório, não notificação.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Alerta de causa',
              tone: 'orange',
              points: ['CPU > 85%', 'Disco > 70%', 'Muitas vezes sem impacto', 'Gera ruído'],
            },
            right: {
              title: 'Alerta de sintoma',
              tone: 'green',
              points: ['Taxa de erro do checkout > 2%', 'p95 acima do SLO', 'Impacto no usuário', 'Pede ação imediata'],
            },
          },
        },
        {
          title: 'SLI: o que medir',
          kind: 'conceito',
          body: [
            'Um **SLI** (indicador de nível de serviço) é uma medida da experiência do usuário, quase sempre uma proporção de eventos bons: "requisições bem-sucedidas ÷ total" ou "requisições mais rápidas que 800 ms ÷ total".',
            'Escolha SLIs que o usuário perceba: disponibilidade, latência, correção. Não escolha "CPU" como SLI: o usuário não vê CPU.',
          ],
          visual: {
            type: 'io',
            inputs: [
              { label: 'requisições boas', value: '999.000' },
              { label: 'requisições totais', value: '1.000.000' },
            ],
            process: 'boas ÷ totais',
            outputs: [{ label: 'SLI de disponibilidade', value: '99,9%' }],
            active: 'process',
          },
        },
        {
          title: 'SLO: a meta',
          kind: 'conceito',
          body: [
            'O **SLO** (objetivo de nível de serviço) é a meta para o SLI num período: "99,9% das requisições do checkout com sucesso nos últimos 30 dias". Não é 100%: perfeição custa cada vez mais e quase nenhum usuário nota a diferença entre 99,99% e 100%.',
            'Cada "nove" a mais é dez vezes mais rigoroso, e bem mais caro de entregar.',
          ],
          visual: {
            type: 'table',
            columns: ['SLO (30 dias)', 'Indisponibilidade permitida'],
            rows: [
              ['99%', '7 h 12 min'],
              ['99,9%', '43,2 min'],
              ['99,95%', '21,6 min'],
              ['99,99%', '4,3 min'],
            ],
            highlightRows: [1],
            caption: '30 dias = 43.200 minutos.',
          },
        },
        {
          title: 'Orçamento de erro',
          kind: 'exemplo',
          body: [
            'O que sobra além do SLO é o **orçamento de erro**: o quanto você pode falhar sem descumprir a meta. Com 99,9% em 30 dias, são 0,1% de 43.200 minutos = **43,2 minutos**. Em requisições: de 1.000.000 por mês, 1.000 podem falhar.',
            'Orçamento sobrando permite lançar mudanças e correr riscos. Orçamento gasto pede mudar o foco para estabilidade: congela features, corrige causas, reforça testes.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'O orçamento de erro transforma uma discussão de opinião ("podemos arriscar?") em uma decisão com número.',
          },
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'SLO', value: '99,9', unit: '%' },
              { label: 'orçamento (30 d)', value: '43,2', unit: 'min' },
              { label: 'gasto até agora', value: '31', unit: 'min', tone: 'warn' },
              { label: 'restante', value: '12,2', unit: 'min', tone: 'bad' },
            ],
            chart: {
              kind: 'line',
              xLabel: 'dia do mês',
              yLabel: 'min gastos',
              series: [
                {
                  name: 'gasto',
                  tone: 'coral',
                  points: [
                    [0, 0],
                    [5, 3],
                    [10, 5],
                    [15, 7],
                    [18, 26],
                    [20, 31],
                  ],
                },
                {
                  name: 'limite',
                  tone: 'ink',
                  points: [
                    [0, 43.2],
                    [30, 43.2],
                  ],
                },
              ],
              markers: [{ x: 18, label: 'incidente' }],
            },
          },
        },
        {
          title: 'Alerta por velocidade de queima',
          kind: 'conceito',
          body: [
            'O **burn rate** é a velocidade de consumo do orçamento. Burn rate 1 gasta o orçamento exatamente em 30 dias. Com SLO de 99,9% (orçamento de 0,1%), uma taxa de erro de **1%** é um burn rate de 1% ÷ 0,1% = **10**: o orçamento do mês acaba em 3 dias.',
            'Em vez de alertar por "erros > X", alerte por burn rate: um burn rate alto por poucos minutos acorda alguém; um burn rate baixo e contínuo abre um chamado para a manhã seguinte.',
          ],
          visual: {
            type: 'table',
            columns: ['Taxa de erro', 'Burn rate (SLO 99,9%)', 'Orçamento acaba em'],
            rows: [
              ['0,1%', '1', '30 dias'],
              ['0,5%', '5', '6 dias'],
              ['1%', '10', '3 dias'],
              ['10%', '100', '7,2 horas'],
            ],
            highlightRows: [2],
          },
          check: {
            type: 'numeric',
            prompt: 'Qual é o orçamento de erro, em minutos, de um SLO de 99,95% em 30 dias (43.200 minutos)?',
            answer: 21.6,
            unit: 'min',
            explanation: 'O orçamento é 0,05% de 43.200 minutos: 43.200 × 0,0005 = 21,6 minutos.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Alerte pelo **sintoma que o usuário sente**, meça com **SLI**, prometa com **SLO** e use o **orçamento de erro** para decidir entre lançar e estabilizar.',
            'Alertas por burn rate acordam só quando o orçamento está realmente em risco.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'sli', label: 'SLI', kind: 'box', icon: 'gauge', x: 12, y: 28 },
              { id: 'slo', label: 'SLO', kind: 'box', icon: 'target', x: 38, y: 72 },
              { id: 'orc', label: 'Orçamento', kind: 'box', icon: 'wallet', x: 62, y: 28 },
              { id: 'alerta', label: 'Alerta (burn)', kind: 'box', icon: 'bell', x: 88, y: 72 },
            ],
            edges: [
              { from: 'sli', to: 'slo', label: 'meta' },
              { from: 'slo', to: 'orc', label: '1 − SLO' },
              { from: 'orc', to: 'alerta', label: 'velocidade' },
            ],
            activeNodes: ['sli', 'slo', 'orc', 'alerta'],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: enxergar o sistema',
    intro:
      'Dez questões sobre logs, métricas, traces e alertas. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt:
          'Você precisa reunir todas as linhas de log de **uma** requisição que passou por quatro serviços. Qual campo torna isso possível?',
        options: ['O nível do log', 'Um correlation id propagado entre os serviços', 'O horário em segundos', 'O nome da máquina'],
        answer: 1,
        explanation:
          'O correlation id é repassado em cada chamada e registrado em cada linha, permitindo filtrar a história de uma requisição. Nível, horário e máquina se repetem em milhares de requisições.',
      },
      {
        type: 'multi',
        prompt: 'Marque o que **não** deve ser escrito no log de um pagamento.',
        options: ['Número completo do cartão', 'Id do pedido', 'CPF completo do cliente', 'Duração da chamada em ms'],
        answers: [0, 2],
        explanation:
          'Número completo de cartão e CPF são dados sensíveis, e logs são copiados para várias ferramentas. Id do pedido e duração ajudam a investigar sem expor ninguém.',
      },
      {
        type: 'bugline',
        prompt: 'Uma auditoria achou dado sensível nos logs. Em qual linha o código registra o dado que **não deveria**?',
        code: {
          javascript: `async function pagar(pedido, cartao) {
  logger.info("pagamento iniciado", { pedido: pedido.id });
  const r = await gateway.cobrar(cartao, pedido.total);
  logger.info("pagamento aprovado", { numero: cartao.numero, pedido: pedido.id });
  return r;
}`,
          python: `async def pagar(pedido, cartao):
    logger.info("pagamento iniciado", extra={"pedido": pedido.id})
    r = await gateway.cobrar(cartao, pedido.total)
    logger.info("pagamento aprovado", extra={"numero": cartao.numero, "pedido": pedido.id})
    return r`,
          java: `Resposta pagar(Pedido pedido, Cartao cartao) {
    log.info("pagamento iniciado pedido={}", pedido.id());
    Resposta r = gateway.cobrar(cartao, pedido.total());
    log.info("pagamento aprovado numero={} pedido={}", cartao.numero(), pedido.id());
    return r;
}`,
          csharp: `async Task<Resposta> PagarAsync(Pedido pedido, Cartao cartao)
{
    logger.LogInformation("pagamento iniciado {Pedido}", pedido.Id);
    var r = await gateway.CobrarAsync(cartao, pedido.Total);
    logger.LogInformation("pagamento aprovado {Numero} {Pedido}", cartao.Numero, pedido.Id);
    return r;
}`,
        },
        answer: 4,
        explanation:
          'A linha 4 grava o número do cartão. O log deve conter só o id do pedido e, no máximo, os 4 últimos dígitos. As demais linhas registram identificadores seguros.',
      },
      {
        type: 'numeric',
        prompt: 'De 100 requisições, 95 levaram 100 ms e 5 levaram 1900 ms. Qual é a latência média?',
        answer: 190,
        unit: 'ms',
        explanation: '(95 × 100 + 5 × 1900) ÷ 100 = 19.000 ÷ 100 = 190 ms. A média não descreve nem os rápidos (100) nem os lentos (1900).',
      },
      {
        type: 'output',
        prompt: 'Que valor este código escreve? (p90 pelo método do posto mais próximo)',
        code: {
          javascript: `const t = [120, 90, 4000, 110, 95, 105, 100, 115, 98, 102];
t.sort((a, b) => a - b);
console.log(t[Math.ceil(0.9 * t.length) - 1]);`,
          python: `import math

t = [120, 90, 4000, 110, 95, 105, 100, 115, 98, 102]
t.sort()
print(t[math.ceil(0.9 * len(t)) - 1])`,
          java: `int[] t = {120, 90, 4000, 110, 95, 105, 100, 115, 98, 102};
Arrays.sort(t);
System.out.println(t[(int) Math.ceil(0.9 * t.length) - 1]);`,
          csharp: `int[] t = { 120, 90, 4000, 110, 95, 105, 100, 115, 98, 102 };
Array.Sort(t);
Console.WriteLine(t[(int)Math.Ceiling(0.9 * t.Length) - 1]);`,
        },
        answer: '120',
        explanation:
          'Ordenado: 90, 95, 98, 100, 102, 105, 110, 115, 120, 4000. `{{js=Math.ceil | py=math.ceil | java=Math.ceil | cs=Math.Ceiling}}(0.9 × 10) − 1` = 8, e o índice 8 vale 120. O valor 4000 é o único acima do p90: a média seria 493,5 ms, mas o percentil ignora o extremo.',
      },
      {
        type: 'mcq',
        prompt:
          'Uma tela chama 10 serviços, cada um com p99 de 2 s. Por que olhar só o p50 da tela esconde um problema?',
        options: [
          'O p50 é sempre igual à média',
          'Quase 1 em cada 10 aberturas da tela encontrará pelo menos uma chamada na cauda lenta',
          'O p99 só vale para bancos de dados',
          'Percentis não podem ser medidos em tela',
        ],
        answer: 1,
        explanation:
          'Com 10 chamadas independentes e 1% de cauda cada, a chance de pegar ao menos uma lenta é 1 − 0,99^10 ≈ 9,6%. O p99 individual vira a experiência comum do usuário.',
      },
      {
        type: 'mcq',
        prompt:
          'No waterfall do trace, os spans em sequência são: autenticação 50 ms, produtos 80 ms, recomendações 900 ms e renderização 70 ms. Qual otimizar primeiro?',
        options: ['Recomendações', 'Autenticação', 'Produtos', 'Renderização'],
        answer: 0,
        explanation:
          'Recomendações ocupa 900 de 1100 ms (cerca de 82%) do caminho crítico. Otimizar qualquer outro span teria impacto de, no máximo, uns 7%.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem uma investigação de lentidão usando os três sinais.',
        items: [
          'O alerta de p95 acima do SLO dispara',
          'Abrir o painel de métricas e achar a rota afetada',
          'Abrir um trace lento dessa rota',
          'Localizar o span mais largo no caminho crítico',
          'Filtrar os logs daquele serviço pelo trace_id',
        ],
        explanation:
          'O alerta aponta o sintoma, a métrica localiza a rota, o trace mostra o serviço e o span, e os logs com o mesmo trace_id explicam o porquê. Cada sinal restringe o próximo.',
      },
      {
        type: 'numeric',
        prompt: 'Qual o orçamento de erro, em minutos, de um SLO de 99,95% numa janela de 30 dias (43.200 minutos)?',
        answer: 21.6,
        unit: 'min',
        explanation: '(1 − 0,9995) × 43.200 = 0,0005 × 43.200 = 21,6 minutos.',
      },
      {
        type: 'mcq',
        prompt:
          'Com SLO de 99,9% (orçamento de 0,1%), a taxa de erro atual está em 1%. Qual é o burn rate?',
        options: ['1', '5', '10', '100'],
        answer: 2,
        explanation:
          'Burn rate = taxa de erro atual ÷ orçamento = 1% ÷ 0,1% = 10. Nesse ritmo o orçamento de 30 dias acaba em 3 dias, justificando acordar alguém.',
      },
    ],
  },
};
