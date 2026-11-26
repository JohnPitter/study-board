import type { FlowVisual, Phase } from '../types';

/** Esqueleto da estratégia: diagnóstico, política, ações (lição 1). */
const esqueletoFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'diag', label: 'Diagnóstico', sublabel: 'o que de fato trava', kind: 'box', icon: 'search', x: 16, y: 50 },
    { id: 'pol', label: 'Política', sublabel: 'a escolha e o “não”', kind: 'box', icon: 'scale', x: 50, y: 50 },
    { id: 'acoes', label: 'Ações', sublabel: 'passos coerentes', kind: 'box', icon: 'list-checks', x: 84, y: 50 },
  ],
  edges: [
    { from: 'diag', to: 'pol' },
    { from: 'pol', to: 'acoes' },
  ],
  ...over,
});

/** Cadeia da tecnologia ao resultado de negócio (lição 2). */
const cadeiaFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'tec', label: 'Tecnologia', sublabel: 'ex.: novo banco', kind: 'server', x: 12, y: 28 },
    { id: 'cap', label: 'Capacidade', sublabel: 'ex.: deploy diário', kind: 'service', x: 38, y: 72 },
    { id: 'prod', label: 'Produto', sublabel: 'ex.: checkout mais rápido', kind: 'client', x: 64, y: 28 },
    { id: 'neg', label: 'Negócio', sublabel: 'ex.: +2% de conversão', kind: 'user', icon: 'circle-dollar-sign', x: 88, y: 72 },
  ],
  edges: [
    { from: 'tec', to: 'cap' },
    { from: 'cap', to: 'prod' },
    { from: 'prod', to: 'neg' },
  ],
  ...over,
});

export const phase: Phase = {
  id: 'lideranca-f2',
  title: 'Estratégia técnica e visão',
  summary: 'Do diagnóstico às apostas: como montar uma estratégia técnica com começo, meio e fim, e uma visão que o time consegue seguir.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'lid-estrategia-esqueleto',
      title: 'Diagnóstico, política, ações',
      minutes: 12,
      level: 'Avançado',
      summary: 'O esqueleto de uma estratégia técnica: entender o que de fato trava, escolher o que fazer e o que não fazer, e agir de forma coerente.',
      objectives: [
        'Distinguir uma estratégia de uma lista de desejos',
        'Escrever um diagnóstico que nomeia o desafio central',
        'Formular uma política que diz “não” a algo',
        'Ligar cada ação à política que a sustenta',
      ],
      steps: [
        {
          title: 'A lista de doze iniciativas',
          kind: 'problema',
          body: [
            'O CTO de um marketplace pediu ao Caio, Principal de plataforma, uma “estratégia técnica para o ano”. Em duas semanas, Caio entregou um slide com doze iniciativas: Kubernetes, observabilidade, migração de banco, nova API, testes de carga, design system…',
            'O CTO olhou e perguntou: “Se eu só puder fazer três, quais? E o que acontece se eu não fizer as outras?”. Caio não soube responder. Tinha uma **lista de desejos**, não uma estratégia.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'ESTRATÉGIA TÉCNICA 2027\n1. Adotar Kubernetes\n2. Observabilidade completa\n3. Migrar para banco distribuído\n4. Nova API pública\n5. Testes de carga contínuos\n6. Design system\n7. Event sourcing\n   ... (mais 5 itens)\n\nPrioridade: todas.',
            highlight: [11],
            note: 'Nenhuma escolha, nenhum motivo, nenhum “não”.',
          },
        },
        {
          title: 'As três partes',
          kind: 'conceito',
          body: [
            'Uma estratégia boa tem três partes. O **diagnóstico** descreve o que de fato está travando, em uma ou duas frases, sem enumerar tudo o que está ruim. A **política** é a abordagem geral: a escolha que você fará diante do desafio, incluindo o que **não** fará. As **ações** são passos coerentes que seguem a política.',
            'Sem diagnóstico, as ações atacam sintomas. Sem política, são iniciativas soltas. Sem ações, a estratégia é um texto.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Estratégia é a resposta a um desafio específico. Se você não consegue dizer qual é o desafio, ainda não tem uma.' },
          visual: esqueletoFlow({ activeNodes: ['diag', 'pol', 'acoes'] }),
        },
        {
          title: 'Diagnóstico: o desafio central',
          kind: 'exemplo',
          body: [
            'Caio voltou a conversar com times, olhou incidentes e prazos do ano. O diagnóstico novo cabe em quatro linhas e diz **onde está o gargalo**.',
          ],
          visual: esqueletoFlow({
            activeNodes: ['diag'],
            panel: {
              title: 'Diagnóstico',
              lines: [
                'O deploy leva 3 dias de fila manual.',
                '70% dos atrasos vêm de espera,',
                'não de código. Cada time reinventa',
                'seu pipeline, e nada é comparável.',
              ],
              highlight: [2],
              icon: 'search',
              x: 4,
              y: 4,
            },
          }),
        },
        {
          title: 'Política: a escolha e o “não”',
          kind: 'conceito',
          body: [
            'A política responde ao diagnóstico com **uma linha de ação** e deixa claro o que ela exclui. Um bom teste: alguém inteligente poderia escolher o contrário? Se não, é platitude (“vamos melhorar a qualidade”).',
            'Toda política custa algo. Dizer qual é o custo evita a sensação de traição quando o custo aparece.',
          ],
          visual: {
            type: 'table',
            columns: ['Política', 'O que deixa de fazer', 'Custo aceito'],
            rows: [
              ['Um único pipeline padrão, mantido pela plataforma', 'pipelines customizados por time', 'times perdem liberdade de ferramenta'],
              ['Melhorar o que existe antes de trocar a base', 'migração de banco neste ano', 'adiar ganho de escala'],
              ['Plataforma atende só 3 times prioritários', 'atender todos os pedidos', 'times menores esperam'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Ações coerentes',
          kind: 'conceito',
          body: [
            'As ações são as menores coisas que fazem a política acontecer. Cada uma precisa de um **dono**, um **prazo** e uma ligação clara com a política. Ação que não se liga a nenhuma política é desvio de foco, mesmo sendo uma boa ideia.',
            'Coerência quer dizer que as ações se reforçam: padronizar o pipeline, medir o tempo de deploy e desligar os pipelines antigos fazem parte da mesma jogada.',
          ],
          visual: {
            type: 'table',
            columns: ['Ação', 'Dono', 'Quando', 'Sustenta'],
            rows: [
              ['Pipeline padrão em 3 times piloto', 'Plataforma', 'T1', 'pipeline único'],
              ['Medir tempo de deploy por time', 'Plataforma', 'T1', 'diagnóstico'],
              ['Migrar demais times em ondas', 'Cada time', 'T2 a T4', 'pipeline único'],
              ['Desligar pipelines legados', 'Plataforma', 'T4', 'pipeline único'],
            ],
            caption: 'Observabilidade e banco novo ficam fora do ano: decisão consciente.',
          },
        },
        {
          title: 'Lista de desejos × estratégia',
          kind: 'conceito',
          body: [
            'Três sinais de que você tem uma lista de desejos: tudo é prioridade; nenhuma ação diz o que será **abandonado**; e dá para trocar o nome da empresa no documento sem que nada mude.',
            'Já a estratégia **escolhe**: aposta em um ponto, assume o custo e permite que o time diga “não” a pedidos que não ajudam.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Lista de desejos',
              tone: 'coral',
              points: ['12 iniciativas, todas prioridade', 'Nenhum “não”', 'Serve para qualquer empresa', 'Sem dono nem prazo'],
            },
            right: {
              title: 'Estratégia',
              tone: 'green',
              points: ['1 desafio, 1 política', '3 ações com dono e prazo', 'Diz o que não será feito', 'Específica deste contexto'],
            },
          },
        },
        {
          title: 'Teste: isso é política?',
          kind: 'pratica',
          body: ['Treine o olhar: qual destas frases é uma política de verdade?'],
          check: {
            type: 'mcq',
            prompt: 'Qual das frases abaixo é uma política (e não um desejo ou uma ação solta)?',
            options: [
              'Vamos melhorar a qualidade do código em todos os serviços.',
              'Vamos padronizar um único pipeline e não manter pipelines por time.',
              'Vamos adotar Kubernetes em todos os times até o fim do ano.',
              'Vamos ter 99,99% de disponibilidade no checkout.',
            ],
            answer: 1,
            explanation: 'Uma política escolhe um caminho e exclui outro (nada de pipelines customizados). “Melhorar a qualidade” é platitude, “adotar Kubernetes” é uma ferramenta ou ação e “99,99%” é uma meta, não a abordagem para alcançá-la.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Estratégia é **diagnóstico, política e ações coerentes**. Se não há um “não”, é lista de desejos. Se não há dono e prazo, é discurso. Escreva o diagnóstico antes de qualquer solução.',
          ],
          visual: esqueletoFlow({ activeEdges: ['diag>pol', 'pol>acoes'] }),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'lid-tecnologia-negocio',
      title: 'Ligando tecnologia a resultado de negócio',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como traduzir uma iniciativa técnica em capacidade, métrica de produto e dinheiro, e incluir o custo de não fazer.',
      objectives: [
        'Percorrer a cadeia tecnologia, capacidade, produto, negócio',
        'Escolher métricas que a diretoria entende',
        'Calcular o custo de não fazer',
        'Escrever uma justificativa de negócio sem jargão',
      ],
      steps: [
        {
          title: '“O que eu ganho com isso?”',
          kind: 'problema',
          body: [
            'O time de plataforma pediu R$ 700 mil e 4 pessoas por seis meses para migrar o banco principal. A CFO, Helena, ouviu a apresentação toda e fez uma pergunta: “Ótimo. Mas o que eu ganho com isso?”.',
            'O tech lead respondeu: “Escalabilidade horizontal”. Helena anotou e mudou de assunto. O pedido ficou para o semestre seguinte.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'O que o time disse',
              tone: 'coral',
              points: ['“Escalabilidade horizontal”', '“Dívida técnica”', '“Banco mais moderno”'],
            },
            right: {
              title: 'O que Helena precisava ouvir',
              tone: 'green',
              points: ['Quanto isso evita de perda', 'Quanto acelera de entrega', 'Em quanto tempo se paga'],
            },
          },
        },
        {
          title: 'A cadeia da tecnologia ao negócio',
          kind: 'conceito',
          body: [
            'Uma iniciativa técnica quase nunca gera dinheiro diretamente. Ela cria uma **capacidade** (deploy diário, recuperação rápida, escalar no pico), que melhora algo do **produto** (checkout mais rápido, menos fora do ar), que move uma **métrica de negócio** (conversão, churn, custo).',
            'Seu trabalho é **mostrar os elos**. Pule um elo e o executivo não acredita; mostre todos, com números, e a conversa muda.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Ninguém aprova “tecnologia”. Aprovam uma capacidade que melhora o produto e move um número do negócio.' },
          visual: cadeiaFlow({ activeNodes: ['tec', 'cap', 'prod', 'neg'], activeEdges: ['tec>cap', 'cap>prod', 'prod>neg'] }),
        },
        {
          title: 'Traduzindo a migração de banco',
          kind: 'exemplo',
          body: [
            'Refazendo a conta para a Helena: o banco atual satura nos picos de campanha. Nas 3 campanhas do último ano, o checkout ficou lento ou fora do ar por cerca de 40 minutos cada. Cada hora parada custa aproximadamente R$ 150 mil em vendas perdidas.',
          ],
          visual: cadeiaFlow({
            activeNodes: ['tec', 'cap', 'prod', 'neg'],
            tags: [
              { node: 'tec', text: 'banco com réplicas', side: 'top' },
              { node: 'cap', text: 'aguenta 3x o pico', side: 'bottom' },
              { node: 'prod', text: 'checkout no ar', side: 'top' },
              { node: 'neg', text: '~R$ 300 mil/ano', side: 'bottom', tone: 'green' },
            ],
          }),
        },
        {
          title: 'Métricas que a diretoria entende',
          kind: 'conceito',
          body: [
            'Troque métricas internas por métricas que se ligam a dinheiro ou a cliente: **disponibilidade do checkout**, **tempo do commit até o ar**, **custo por pedido**, **incidentes graves por trimestre**. Escolha duas ou três e **acompanhe sempre as mesmas**.',
            'Mostre também a linha de base. “Reduzimos o tempo de deploy” não diz nada; “de 3 dias para 4 horas” diz.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Tempo commit→produção', value: 3, unit: 'dias', tone: 'bad', delta: 'meta: 4 h' },
              { label: 'Disponibilidade checkout', value: 99.6, unit: '%', tone: 'warn', delta: 'meta: 99,95' },
              { label: 'Custo por pedido', value: 0.42, unit: 'R$', tone: 'warn' },
              { label: 'Incidentes graves', value: 5, unit: '/trim.', tone: 'bad' },
            ],
          },
        },
        {
          title: 'O custo de não fazer',
          kind: 'conceito',
          body: [
            'Todo pedido de investimento é comparado a “não fazer nada”, que parece grátis. Não é. Calcule o **custo de não fazer** e ponha ao lado do custo da proposta: manutenção que cresce, incidentes repetidos, contratações para apagar incêndio.',
            'Seja honesto sobre incerteza: use faixas e explique as premissas. O gráfico abaixo é de outro caso, em que não fazer nada custa R$ 300 mil por trimestre, e mostra o ponto em que o investimento se paga.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'trimestres',
            yLabel: 'custo acumulado (R$ mil)',
            series: [
              { name: 'Não fazer nada', tone: 'coral', points: [[0, 0], [1, 300], [2, 600], [3, 900], [4, 1200], [5, 1500]] },
              { name: 'Migrar agora', tone: 'green', points: [[0, 0], [1, 700], [2, 800], [3, 850], [4, 900], [5, 950]] },
            ],
            markers: [{ x: 2.8, label: 'cruzamento' }],
          },
        },
        {
          title: 'Quando a conta não fecha',
          kind: 'conceito',
          body: [
            'Às vezes, o cálculo mostra que a iniciativa **não** se paga neste momento. Dizer isso aumenta sua credibilidade. Quem aprova ouve mil pedidos de “tem que fazer”; uma pessoa que avisa “essa aqui eu adiaria” vira referência.',
            'Quando a iniciativa é obrigatória por segurança, regulação ou risco jurídico, diga isso de frente e trate como custo de operar, não como investimento a ser justificado em retorno.',
          ],
          visual: {
            type: 'table',
            columns: ['Tipo de iniciativa', 'Como justificar', 'Exemplo'],
            rows: [
              ['Gera receita ou evita perda', 'valor esperado em R$ e prazo de retorno', 'migrar banco antes da Black Friday'],
              ['Acelera entrega', 'tempo e custo por mudança', 'pipeline único'],
              ['Obrigatória', 'risco de não cumprir', 'LGPD, auditoria, certificado'],
              ['Aposta incerta', 'experimento barato e critério de parada', 'novo mecanismo de busca'],
            ],
          },
        },
        {
          title: 'Escreva a justificativa',
          kind: 'pratica',
          body: ['Agora você é o tech lead falando com a CFO.'],
          check: {
            type: 'aberta',
            context: [
              'Você quer aprovar a criação de testes automatizados de ponta a ponta para o fluxo de pagamento, o que custa 6 semanas de 2 pessoas (cerca de R$ 90 mil).',
              'Dados: nos últimos 6 meses, 4 releases quebraram o pagamento em produção; cada quebra durou em média 50 minutos e custou cerca de R$ 40 mil em vendas perdidas. O time gasta 2 dias por release com teste manual.',
            ],
            prompt: 'Escreva a justificativa de negócio em até 6 linhas, para a CFO.',
            minChars: 250,
            placeholder: 'Pedido: … Retorno: … Custo de não fazer: …',
            rubric: [
              { criterion: 'Abre com o pedido e o custo', hint: 'Ex.: “Peço R$ 90 mil para…”' },
              { criterion: 'Calcula o custo de não fazer', hint: 'Ex.: 4 quebras x R$ 40 mil = R$ 160 mil em 6 meses.' },
              { criterion: 'Liga a iniciativa a uma métrica de negócio (vendas, incidentes ou tempo de release)' },
              { criterion: 'Informa em quanto tempo o investimento se paga ou compara com o custo' },
              { criterion: 'Evita jargão técnico sem explicação' },
            ],
            modelAnswer: [
              'Peço R$ 90 mil (6 semanas de 2 pessoas) para automatizar os testes do fluxo de pagamento. Nos últimos 6 meses, 4 releases quebraram o pagamento por cerca de 50 minutos cada, o que custou aproximadamente R$ 160 mil em vendas.',
              'Com os testes, esperamos evitar a maior parte dessas quebras e liberar 2 dias de teste manual por release. Mantido o ritmo atual de quebras (cerca de R$ 27 mil por mês), o investimento se paga em 3 a 4 meses.',
            ],
            explanation: 'A resposta boa conecta a iniciativa a um número de dinheiro (R$ 160 mil de perda), compara com o custo e dá um prazo de retorno. Nada de “cobertura de testes” ou “qualidade”.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Mostre a cadeia **tecnologia, capacidade, produto, negócio**, use poucas métricas estáveis com linha de base, calcule o custo de não fazer e admita quando a conta não fecha.',
          ],
          callout: { label: 'REPARE', text: 'Credibilidade vem de números honestos e de recusar o que não se paga.' },
          visual: cadeiaFlow({ activeEdges: ['tec>cap', 'cap>prod', 'prod>neg'] }),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'lid-roadmap-apostas',
      title: 'Roadmap técnico e apostas de longo prazo',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como montar um roadmap por horizontes, declarar apostas com sinal de erro e mudar de rumo sem perder a confiança.',
      objectives: [
        'Organizar o roadmap em horizontes de certeza decrescente',
        'Declarar uma aposta com hipótese, custo de errar e sinal de alerta',
        'Diferenciar decisões reversíveis de irreversíveis',
        'Comunicar uma mudança de rota sem perder credibilidade',
      ],
      steps: [
        {
          title: 'O roadmap de 18 meses',
          kind: 'problema',
          body: [
            'Renata publicou um roadmap técnico de 18 meses, com datas por trimestre. No terceiro mês, uma aquisição mudou as prioridades. Metade do plano ficou obsoleta, mas o documento continuou circulando, e a diretoria cobrou as datas originais.',
            'O problema não foi a mudança, que é normal. Foi **prometer certeza que ninguém tinha**.',
          ],
          visual: {
            type: 'timeline',
            unit: 'meses',
            total: 18,
            lanes: [
              { label: 'Plano publicado', segments: [{ start: 0, end: 6, label: 'T1 e T2', tone: 'green' }, { start: 6, end: 12, label: 'T3 e T4', tone: 'green' }, { start: 12, end: 18, label: 'T5 e T6', tone: 'green' }] },
              { label: 'Realidade', segments: [{ start: 0, end: 3, label: 'seguiu', tone: 'green' }, { start: 3, end: 18, label: 'prioridades mudaram', tone: 'coral' }] },
            ],
          },
        },
        {
          title: 'Horizontes de certeza',
          kind: 'conceito',
          body: [
            'Roadmap honesto é **detalhado perto e vago longe**. Divida em três horizontes: o que está em andamento (**Agora**), o que será o próximo (**Próximo**) e as direções em que você acredita (**Depois**). A precisão diminui conforme a distância.',
            'Isso não é fraqueza. É dizer a verdade sobre o que se sabe, e dá espaço para aprender e ajustar.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Datas são promessas. Use datas só onde há compromisso; use direções onde há aposta.' },
          visual: {
            type: 'table',
            columns: ['Horizonte', 'Prazo', 'Nível de detalhe', 'Compromisso'],
            rows: [
              ['Agora', '0 a 3 meses', 'tarefas, donos e datas', 'alto: entregamos'],
              ['Próximo', '3 a 9 meses', 'problema e resultado esperado', 'médio: provável'],
              ['Depois', '9 a 18 meses', 'direção e apostas', 'baixo: pode mudar'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'O mesmo roadmap, em horizontes',
          kind: 'exemplo',
          body: [
            'A Renata refez o plano. Agora, cada barra mostra o nível de certeza. Quando a aquisição acontecer de novo, só o “Depois” será revisto, e todo mundo já sabia disso.',
          ],
          visual: {
            type: 'timeline',
            unit: 'meses',
            total: 18,
            lanes: [
              { label: 'Agora', segments: [{ start: 0, end: 3, label: 'pipeline único (entrega)', tone: 'green' }] },
              { label: 'Próximo', segments: [{ start: 3, end: 9, label: 'banco com réplicas', tone: 'violet' }] },
              { label: 'Depois', segments: [{ start: 9, end: 18, label: 'aposta: multirregião?', tone: 'orange' }] },
            ],
          },
        },
        {
          title: 'Apostas declaradas',
          kind: 'conceito',
          body: [
            'Tudo que está no “Depois” é uma **aposta**. Uma boa aposta tem três coisas: a **hipótese** (o que acreditamos), o **custo de errar** e o **sinal** que dirá cedo que erramos. Sem sinal, você só descobre o erro quando já gastou tudo.',
            'Declarar isso não enfraquece a proposta. Ela mostra que você pensou nos dois lados.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'APOSTA: operar em duas regiões\n\nHipótese:\n  clientes do Nordeste vão crescer 3x\n  e a latência vai limitar a conversão.\n\nCusto de errar:\n  ~R$ 1,2 mi e 2 trimestres de 4 pessoas.\n\nSinal de alerta (revisar em 6 meses):\n  conversão no Nordeste < 1,5x a atual.\n  Se sim, pausar e voltar ao básico.',
            highlight: [3, 7, 10, 11],
          },
        },
        {
          title: 'Reversível ou não?',
          kind: 'conceito',
          body: [
            'Nem toda decisão merece o mesmo cuidado. Se o erro é **barato de desfazer** (trocar uma biblioteca, testar uma ferramenta), decida rápido e aprenda. Se o erro é **caro ou impossível de desfazer** (contrato de cinco anos, modelo de dados público, linguagem do núcleo), invista tempo em evidência.',
            'A pergunta que ajuda é: **quanto custa voltar atrás?** Fazer do jeito reversível, quando existe, geralmente vence.',
          ],
          visual: {
            type: 'table',
            columns: ['Decisão', 'Custo de voltar', 'Como decidir'],
            rows: [
              ['Escolher biblioteca de datas', 'baixo (dias)', 'rápido, um responsável'],
              ['Nova API pública', 'alto (clientes dependem)', 'RFC, piloto e revisão'],
              ['Contrato de nuvem de 3 anos', 'muito alto (multa)', 'diretoria, com cenários'],
              ['Estrutura de pastas', 'baixo', 'decidir e seguir'],
            ],
            highlightRows: [1, 2],
          },
        },
        {
          title: 'Mudar de rumo sem perder a confiança',
          kind: 'conceito',
          body: [
            'Quando as prioridades mudam, comunique cedo e diga: **o que mudou, o que isso muda no plano, o que continua valendo e quando você revisitará**. O erro que corrói confiança é fingir que nada mudou e deixar a diferença aparecer sozinha.',
            'Reserve **capacidade para o imprevisto** (algo como 20% a 30% do tempo). Um plano com 100% da capacidade alocada já nasce quebrado.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Como perde confiança',
              tone: 'coral',
              points: ['Roadmap com data fixa em 18 meses', 'Mudança descoberta por terceiros', '100% da capacidade alocada'],
            },
            right: {
              title: 'Como ganha confiança',
              tone: 'green',
              points: ['Horizontes e apostas explícitas', 'Aviso cedo, com o que muda', '20% a 30% de reserva'],
            },
          },
        },
        {
          title: 'A prioridade mudou',
          kind: 'pratica',
          body: ['Simule a conversa com sua diretora depois que uma prioridade nova aparece.'],
          check: {
            type: 'cenario',
            prompt: 'A aquisição mudou o plano do ano',
            start: 'aviso',
            passPoints: 8,
            nodes: {
              aviso: {
                speaker: 'Márcia, diretora de engenharia',
                text: [
                  'A empresa vai integrar um parceiro adquirido e a integração consome 40% do time nos próximos 4 meses. Márcia diz: “Preciso saber o que cai do seu roadmap. Pode me trazer isso até amanhã?”.',
                ],
                visual: {
                  type: 'table',
                  columns: ['Item do roadmap', 'Horizonte', 'Compromisso externo'],
                  rows: [
                    ['Pipeline único', 'Agora', 'não'],
                    ['Banco com réplicas', 'Próximo', 'sim, antes da Black Friday'],
                    ['Multirregião', 'Depois', 'não'],
                  ],
                },
                choices: [
                  { label: 'Levar amanhã uma proposta: o que cai, o que adia e o que protege, com o motivo', next: 'negocia', points: 3, feedback: 'É o que ela pediu: uma decisão clara com opções. Chegar com recomendação, e não só com um problema, poupa o tempo dela.' },
                  { label: 'Explicar que tudo no roadmap é importante e pedir reforço de gente para a integração', next: 'negocia-fraca', points: 0, feedback: 'Responder “tudo é prioridade” devolve o problema à diretora e queima credibilidade. Quem tem estratégia sabe o que vem primeiro.' },
                  { label: 'Cortar hoje mesmo o que achar menos importante e avisar a Márcia depois', next: 'negocia-fraca', points: 1, feedback: 'Decidir rápido é bom, mas cortar sem alinhar surpreende a diretora e quem depende dos itens. Ela pediu uma proposta, não um fato consumado.' },
                ],
              },
              negocia: {
                speaker: 'Márcia, diretora de engenharia',
                text: ['Você propôs adiar a multirregião e reduzir o escopo do pipeline único, protegendo o banco com réplicas, que tem data externa. Márcia aprova e pergunta: “E o que acontece com o time? Eles já sabem?”.'],
                choices: [
                  { label: 'Contar ao time hoje o que mudou, o que continua e quando o plano será revisto', next: 'capacidade', points: 3, feedback: 'Comunicar cedo e com contexto evita que a notícia vire boato e mantém o time engajado.' },
                  { label: 'Esperar a diretoria fechar todos os detalhes, para não passar informação que muda', next: 'capacidade', points: 1, feedback: 'Esperar parece prudente, mas deixa o time sem informação por semanas e a notícia chega antes pelo corredor. Compartilhe o que já está decidido e diga o que ainda está em aberto.' },
                ],
              },
              capacidade: {
                speaker: 'Márcia, diretora de engenharia',
                text: ['Márcia continua: “Com os 60% do time que sobram, como fica a alocação do banco com réplicas e do pipeline reduzido? Quero ver o plano.”'],
                choices: [
                  { label: 'Alocar uns 75% do que sobra e deixar o resto de reserva para surpresas da integração', next: 'atraso', points: 3, feedback: 'Integração com empresa adquirida sempre traz surpresa. A reserva é o que absorve o imprevisto sem estourar o item com prazo externo.' },
                  { label: 'Alocar 100% do que sobra, para entregar o máximo e mostrar comprometimento', next: 'atraso', points: 0, feedback: 'Plano com 100% da capacidade alocada já nasce quebrado: qualquer imprevisto da integração vira atraso justamente no item com prazo externo.' },
                  { label: 'Alocar 100% e definir já o que cortar primeiro se a integração atrasar', next: 'atraso', points: 1, feedback: 'Ter um plano de corte ajuda, mas sem folga qualquer imprevisto obriga a cortar e renegociar de novo. Uma reserva absorve o imprevisto sem crise.' },
                ],
              },
              atraso: {
                speaker: 'Márcia, diretora de engenharia',
                text: ['Dois meses depois, o banco com réplicas está 2 semanas atrasado por causa da integração, mas ainda cabe antes da Black Friday, com folga menor.'],
                choices: [
                  { label: 'Avisar a Márcia já, com a nova data, a folga que sobrou e o plano se atrasar mais', next: 'fim-bom', points: 3, feedback: 'Notícia ruim cedo, com plano, é gerenciável. Ela mantém a confiança e ainda pode ajudar.' },
                  { label: 'Esperar a revisão mensal e tentar recuperar as 2 semanas antes de alarmar alguém', next: 'fim-aviso', points: 0, feedback: 'Esconder um atraso em item com prazo externo corrói a confiança e tira opções de quem poderia ajudar.' },
                ],
              },
              'negocia-fraca': {
                speaker: 'Márcia, diretora de engenharia',
                text: ['Márcia não gosta de como o pedido foi tratado e decide ela mesma, sem a sua análise: corta o banco com réplicas, que tinha prazo externo.'],
                choices: [
                  { label: 'Pedir 15 minutos para mostrar o custo de perder a Black Friday e propor outro corte', next: 'fim-aviso', points: 2, feedback: 'Recuperar o terreno com números é o melhor que dá a fazer agora, mas você já perdeu parte da confiança.' },
                  { label: 'Aceitar o corte sem discutir, já que a decisão agora é dela e o tempo é curto', next: 'fim-ruim', points: 0, feedback: 'Aceitar sem mostrar o risco deixa a empresa exposta no pico de vendas, e você sai como quem não defende sua área.' },
                ],
              },
              'fim-bom': {
                text: ['O plano foi revisado em 2 dias, a Black Friday ficou protegida e a multirregião foi marcada para revisão no semestre seguinte.'],
                ending: { title: 'Mudança conduzida', text: 'Você trouxe recomendação, protegeu o que tem compromisso e avisou cedo do atraso.', tone: 'ok' },
              },
              'fim-aviso': {
                text: ['O plano foi ajustado, mas com atrito: informação tardia, dúvidas no time e menos margem de negociação.'],
                ending: { title: 'Ajustou, com custo', text: 'O resultado é aceitável, mas a confiança perdeu um pouco.', tone: 'warn' },
              },
              'fim-ruim': {
                text: ['O banco não ficou pronto para a Black Friday e a queda no pico custou caro.'],
                ending: { title: 'Prazo externo perdido', text: 'Sem argumento, o item de maior risco foi cortado.', tone: 'bad' },
              },
            },
            explanation: 'Quando o plano muda, chegue com uma recomendação que protege o que tem compromisso externo, adie o que for aposta, comunique cedo ao time, deixe reserva de capacidade e avise do atraso assim que ele aparecer.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Roadmap bom é **detalhado perto, vago longe**, com apostas que dizem o custo de errar e o sinal de alerta. Decisões reversíveis andam rápido; as irreversíveis recebem evidência. Mudou? Avise cedo, diga o que muda e o que fica.',
          ],
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: estratégia e visão',
    intro: 'Dez questões sobre estratégia, tradução para negócio e roadmap. Inclui escrita e uma simulação de decisões.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual é a principal diferença entre uma estratégia e uma lista de iniciativas?',
        options: [
          'A estratégia cobre mais áreas e por isso tem mais iniciativas priorizadas',
          'A lista é escrita para os times e a estratégia, para a diretoria',
          'A estratégia traz metas numéricas e a lista, apenas temas gerais',
          'A estratégia responde a um desafio específico e diz o que não será feito',
        ],
        answer: 3,
        explanation: 'Estratégia é diagnóstico, política e ações coerentes, com escolhas e renúncias. Abrangência, público e metas numéricas não a definem: uma lista com metas continua sendo lista se não escolhe nem renuncia.',
      },
      {
        type: 'mcq',
        prompt: 'Qual destas frases é um diagnóstico bem formulado?',
        options: [
          'Entregamos 3 dias depois do código pronto, e 70% disso é fila manual de deploy.',
          'Precisamos modernizar a arquitetura para acompanhar o crescimento da empresa.',
          'Vamos adotar microsserviços para que cada time faça deploy de forma independente.',
          'O código está bagunçado e a dívida técnica atrasa todas as entregas do time.',
        ],
        answer: 0,
        explanation: 'Um bom diagnóstico nomeia o gargalo com um dado. As outras são desejos, soluções ou opiniões vagas.',
      },
      {
        type: 'mcq',
        prompt: 'Você precisa decidir a biblioteca de formatação de datas do projeto. Qual abordagem faz mais sentido?',
        options: [
          'Abrir um RFC de duas semanas com todos os times',
          'Levar para a diretoria decidir, já que afeta o projeto todo',
          'Decidir rápido com um responsável, pois voltar atrás custa pouco',
          'Pedir um estudo de viabilidade de três meses',
        ],
        answer: 2,
        explanation: 'Decisões reversíveis e baratas devem ser tomadas rápido. Gastar um processo pesado nelas é desperdício de capital de revisão que as decisões caras merecem.',
      },
      {
        type: 'multi',
        prompt: 'Quais itens fazem parte de uma aposta bem declarada no roadmap?',
        options: [
          'O custo de errar',
          'A data exata de conclusão em 18 meses',
          'A hipótese em que acreditamos',
          'Uma garantia de que não haverá mudança',
          'O sinal que indicará cedo que erramos',
        ],
        answers: [0, 2, 4],
        explanation: 'Aposta tem hipótese, custo de errar e sinal de alerta. Data exata de longo prazo e “sem mudança” são promessas de certeza que ninguém tem.',
      },
      {
        type: 'mcq',
        prompt: 'Uma aquisição mudou as prioridades e parte do roadmap publicado ficou obsoleta. Qual atitude preserva melhor a confiança?',
        options: [
          'Manter o documento como está e ajustar só a execução, para não parecer instável',
          'Esperar a nova prioridade se firmar antes de comunicar qualquer mudança',
          'Republicar o roadmap com novas datas fixas para os próximos 18 meses',
          'Avisar cedo o que mudou, o que muda no plano, o que fica e quando revisa',
        ],
        answer: 3,
        explanation: 'O que corrói a confiança é fingir que nada mudou e deixar a diferença aparecer sozinha. Avisar cedo, dizendo o que muda e o que continua, mantém a credibilidade. Novas datas fixas de longo prazo repetem o erro de prometer certeza.',
      },
      {
        type: 'order',
        prompt: 'Ordene a cadeia que liga uma iniciativa técnica a resultado de negócio.',
        items: [
          'Tecnologia ou mudança técnica',
          'Capacidade nova da engenharia',
          'Melhoria percebida no produto',
          'Métrica de negócio que se move',
        ],
        explanation: 'A mudança técnica cria uma capacidade, que melhora o produto, que move o número do negócio. Pular elos faz o executivo duvidar.',
      },
      {
        type: 'numeric',
        prompt: 'Manter o legado custa R$ 300 mil por trimestre. A migração custa R$ 900 mil e, depois dela, o custo de manutenção deixa de existir. Em quantos trimestres a migração se paga (considerando só esses custos)?',
        answer: 3,
        unit: 'trimestres',
        explanation: 'R$ 900 mil de investimento dividido por R$ 300 mil evitados por trimestre dá 3 trimestres. Mostrar o prazo de retorno é uma das formas mais claras de justificar o pedido.',
      },
      {
        type: 'aberta',
        context: [
          'O time quer adotar uma plataforma de observabilidade paga (R$ 25 mil por mês). Hoje, os incidentes graves levam em média 2 horas para serem diagnosticados; houve 6 no último semestre, e cada hora de incidente custa cerca de R$ 20 mil.',
          'Com a plataforma, a estimativa é cortar o diagnóstico para 40 minutos.',
        ],
        prompt: 'Escreva a justificativa de negócio para a diretoria em até 6 linhas.',
        minChars: 250,
        placeholder: 'Peço… Hoje… Com a mudança…',
        rubric: [
          { criterion: 'Abre com o pedido e o custo mensal ou anual' },
          { criterion: 'Calcula o custo atual do problema', hint: 'Ex.: 6 incidentes x 2 h x R$ 20 mil = R$ 240 mil.' },
          { criterion: 'Calcula ou estima o ganho (diagnóstico de 2 h para 40 min)' },
          { criterion: 'Compara ganho e custo, ou indica o prazo de retorno' },
          { criterion: 'Declara uma premissa ou incerteza' },
        ],
        modelAnswer: [
          'Peço R$ 25 mil por mês (R$ 300 mil por ano) para uma plataforma de observabilidade. No último semestre houve 6 incidentes graves, com 2 horas de diagnóstico cada, a cerca de R$ 20 mil por hora: R$ 240 mil só no tempo de diagnóstico.',
          'A estimativa é cortar o diagnóstico para 40 minutos, o que economiza cerca de R$ 160 mil por semestre (R$ 320 mil por ano), um pouco acima do custo de R$ 300 mil por ano. A margem é pequena e depende da premissa de 40 minutos, que vem de um teste com um serviço; revisaremos o número em 3 meses.',
        ],
        explanation: 'O pedido vem com o custo, o problema atual em reais, o ganho estimado na mesma unidade de tempo (R$ 160 mil contra R$ 150 mil por semestre) e a incerteza declarada. Com margem tão pequena, dizer de que premissa o retorno depende é o que dá credibilidade.',
      },
      {
        type: 'aberta',
        context: [
          'Seu diagnóstico real: “Os times levam 6 semanas para colocar um novo serviço em produção, e 60% do tempo é espera por aprovações manuais de segurança e infraestrutura.”',
        ],
        prompt: 'Escreva uma política (a abordagem geral) para esse diagnóstico, incluindo o que você não vai fazer e o custo aceito, e liste 3 ações coerentes.',
        minChars: 250,
        placeholder: 'POLÍTICA: …\nO que não vamos fazer: …\nAÇÕES: 1) … 2) … 3) …',
        rubric: [
          { criterion: 'A política é uma escolha que alguém poderia recusar (não uma platitude)' },
          { criterion: 'Diz explicitamente o que não será feito' },
          { criterion: 'Reconhece um custo ou renúncia aceita' },
          { criterion: 'Lista 3 ações que seguem a política, com dono ou prazo' },
        ],
        modelAnswer: [
          'POLÍTICA: transformar as aprovações manuais em verificações automáticas num caminho padrão (“estrada pavimentada”), de modo que serviços dentro do padrão sigam para produção sem aprovação humana. Não vamos mais aceitar caminhos customizados por time, nem manter a aprovação manual para o que está no padrão. O custo aceito é que times com necessidades fora do padrão terão de justificar a exceção e esperar mais.',
          'AÇÕES: 1) Segurança e Plataforma definem, no primeiro trimestre, as 8 verificações automáticas que substituem a aprovação manual (donos: Segurança e Plataforma). 2) Plataforma entrega o caminho padrão em 2 times piloto até o fim do segundo trimestre. 3) Cada time migra no terceiro e quarto trimestres, e o tempo de lançamento é medido mensalmente.',
        ],
        explanation: 'A política escolhe um caminho, recusa outros e aceita um custo. As ações seguem a política e têm dono e prazo.',
      },
      {
        type: 'cenario',
        prompt: 'Defendendo uma aposta de longo prazo',
        start: 'abertura',
        passPoints: 9,
        nodes: {
          abertura: {
            speaker: 'Helena, CFO',
            text: [
              'Você propôs uma aposta de operação em duas regiões, custo de R$ 1,2 milhão. Helena questiona: “Isso é para daqui a 12 meses, e ninguém sabe se a demanda existe. Por que gastar agora?”.',
            ],
            visual: {
              type: 'metrics',
              tiles: [
                { label: 'Custo da aposta', value: 1.2, unit: 'R$ mi' },
                { label: 'Latência Nordeste', value: 380, unit: 'ms', tone: 'warn' },
                { label: 'Crescimento previsto', value: 3, unit: 'x', tone: 'warn' },
              ],
            },
            choices: [
              { label: 'Defender a aposta: as empresas líderes do setor já operam em duas regiões', next: 'fim-ruim', points: 0, feedback: 'Argumento de autoridade e de moda não responde à pergunta dela, que é sobre retorno e risco da empresa.' },
              { label: 'Admitir a incerteza e propor um primeiro passo barato, com prazo para decidir', next: 'passo', points: 3, feedback: 'Honestidade sobre a incerteza e uma aposta em estágios mostram maturidade. Você transforma uma decisão cara em uma série de decisões baratas.' },
              { label: 'Concordar que é cedo e retirar a proposta até a demanda aparecer nos números', next: 'fim-aviso', points: 1, feedback: 'Recuar é razoável se for a conclusão, mas aqui você desistiu antes de olhar a opção de testar barato. Perdeu a chance de aprender.' },
            ],
          },
          passo: {
            speaker: 'Helena, CFO',
            text: ['Ela pergunta: “Qual seria o primeiro passo e o que me diria que errou?”.'],
            choices: [
              { label: 'Uma réplica de leitura no Nordeste (R$ 80 mil), com meta de conversão e limite para pausar', next: 'prazo', points: 3, feedback: 'Custo pequeno, hipótese testável e critério de parada claro. É assim que se declara uma aposta.' },
              { label: 'Começar logo a obra completa, porque cada mês de espera encarece a migração', next: 'fim-ruim', points: 0, feedback: 'Gastar o valor inteiro antes de qualquer evidência é exatamente o risco que a Helena apontou.' },
              { label: 'Contratar um estudo de mercado de seis meses sobre o Nordeste antes de mexer na infra', next: 'prazo', points: 1, feedback: 'Estudo longo sem experimento atrasa o aprendizado e não mede a hipótese de latência. A Helena aceita, mas pede que venha junto com um teste pequeno em produção, que é o que de fato mede.' },
            ],
          },
          prazo: {
            speaker: 'Helena, CFO',
            text: ['Ela aceita seguir com o primeiro passo que você descreveu. E acrescenta: “Quando volta aqui para me contar o que viu?”.'],
            choices: [
              { label: 'Marcar a revisão em 6 meses, com a métrica e o limite de pausa por escrito', next: 'colega', points: 3, feedback: 'O compromisso de voltar com dados, e a regra de parada escrita antes, protege a confiança nos dois lados.' },
              { label: 'Voltar assim que os números forem conclusivos, para não trazer dado pela metade', next: 'colega', points: 1, feedback: 'Parece cuidadoso, mas sem data a revisão depende de memória e boa vontade, e “conclusivo” pode nunca chegar. Combine a data e o critério antes.' },
            ],
          },
          colega: {
            speaker: 'Felipe, engenheiro sênior cético',
            text: ['Na saída, Felipe comenta: “Vamos gastar orçamento num teste que talvez não dê em nada. Eu preferiria investir no que já sabemos que dói.”'],
            choices: [
              { label: 'Mostrar o limite de pausa e convidar o Felipe a revisar a hipótese e a métrica', next: 'fim-bom', points: 3, feedback: 'Transformar o cético em revisor melhora o teste e reduz a oposição. A dúvida dele é exatamente o que o sinal de alerta deve cobrir.' },
              { label: 'Explicar que a CFO já aprovou o teste e que a discussão agora é de execução', next: 'fim-aviso', points: 1, feedback: 'Encerrar com autoridade tira a chance de melhorar o teste e deixa o Felipe como opositor silencioso.' },
            ],
          },
          'fim-bom': {
            text: ['O primeiro passo roda. Na revisão combinada, os dados mostram se a aposta se sustenta, e ela cresce ou é pausada, com todos de acordo.'],
            ending: { title: 'Aposta em estágios', text: 'Você trocou uma decisão cara por uma sequência de decisões baratas com sinal de erro.', tone: 'ok' },
          },
          'fim-aviso': {
            text: ['A aposta morre cedo ou segue capenga: sem um teste, sem uma revisão marcada ou sem o apoio de quem duvidava. Ninguém sabe ao certo se a hipótese era boa.'],
            ending: { title: 'Aprendizado perdido', text: 'Faltou um teste barato, uma data de revisão ou o apoio de quem duvidava.', tone: 'warn' },
          },
          'fim-ruim': {
            text: ['A Helena nega o orçamento e passa a olhar seus pedidos futuros com desconfiança.'],
            ending: { title: 'Credibilidade queimada', text: 'Convicção sem evidência ou gasto antes do sinal custam confiança.', tone: 'bad' },
          },
        },
        explanation: 'Apostas longas se defendem com honestidade sobre a incerteza, um primeiro passo barato, um sinal que prova o erro cedo e uma data de revisão.',
      },
    ],
  },
};
