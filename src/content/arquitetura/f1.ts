import type { CodeVisual, FlowVisual, Phase, TableVisual } from '../types';

/** Um ADR curto, reaproveitado entre passos (muda só o destaque). */
const adr = (highlight: number[], note?: string): CodeVisual => ({
  type: 'code',
  lang: 'text',
  code: [
    '# ADR-014: Fila gerenciada para pedidos',
    'Status: aceito (12/03) · Dono: time Pedidos',
    '## Contexto',
    'Pico de 4x na Black Friday. O ERP leva 3 a',
    '8 s e derruba o checkout. Time de 6 pessoas.',
    '## Opções',
    'A) chamada síncrona + retry',
    'B) fila gerenciada do provedor',
    'C) Kafka operado por nós',
    '## Decisão',
    'Opção B. Menor custo operacional que C.',
    '## Consequências',
    '+ Absorve pico; ERP lento não trava a venda',
    '- Entrega "ao menos uma vez": idempotência',
    '- Ordem não garantida entre pedidos',
    '- ~R$ 1,2 mil/mês e lock-in no provedor',
    'Revisar se passar de 5 mil msg/s.',
  ].join('\n'),
  highlight,
  note,
});

/** Matriz de decisão com pesos (lição 1). */
const matriz = (over: Partial<TableVisual>): TableVisual => ({
  type: 'table',
  columns: ['Critério (peso)', 'Monolito modular', '30 serviços', '3 serviços'],
  rows: [
    ['Velocidade de entrega (4)', '4', '3', '4'],
    ['Custo operacional (3)', '5', '1', '3'],
    ['Escala independente (2)', '2', '5', '4'],
    ['Consistência dos dados (3)', '5', '2', '3'],
  ],
  ...over,
});

/** Troca de provedor com e sem camada de isolamento (lição 3). */
const isolamento = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'app', label: 'Aplicação', kind: 'service', x: 14, y: 50 },
    { id: 'port', label: 'Porta de envio', sublabel: 'interface nossa', kind: 'box', icon: 'puzzle', x: 46, y: 50 },
    { id: 'a', label: 'Provedor A', kind: 'box', x: 82, y: 26 },
    { id: 'b', label: 'Provedor B', kind: 'server', x: 82, y: 74 },
  ],
  edges: [
    { from: 'app', to: 'port' },
    { from: 'port', to: 'a', label: 'hoje' },
    { from: 'port', to: 'b', label: 'se precisar', dashed: true },
  ],
  ...over,
});

export const phase: Phase = {
  id: 'arquitetura-f1',
  title: 'Trade-offs e decisões registradas (ADR)',
  summary: 'Toda decisão de arquitetura troca uma coisa por outra: aprenda a explicitar o trade-off e a registrá-lo num ADR que o time entende anos depois.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'arq-toda-decisao-e-troca',
      title: 'Toda decisão é uma troca',
      minutes: 12,
      level: 'Avançado',
      summary: 'Arquitetura é escolher quais qualidades você compra e de quais abre mão; uma matriz com pesos expõe a troca em vez de escondê-la.',
      objectives: [
        'Nomear os requisitos de qualidade que competem numa decisão',
        'Enxergar o que cada opção sacrifica, não só o que entrega',
        'Montar e ler uma matriz de decisão com pesos',
        'Usar a matriz para conversar, não para terceirizar a escolha',
      ],
      steps: [
        {
          title: 'Trinta serviços até dezembro',
          kind: 'problema',
          body: [
            'A equipe de uma rede de farmácias quer quebrar o monolito de e-commerce em **30 microsserviços**. O slide promete deploys independentes, escala por módulo e times autônomos. O CTO pergunta: "alguma objeção?"',
            'Todas as promessas são verdadeiras. O que o slide não mostra é o **lado direito da troca**: o que a empresa vai pagar para receber isso.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'O que o slide mostra', tone: 'green', points: ['Deploy independente', 'Escala por módulo', 'Times autônomos'] },
            right: { title: 'O que o slide omite', tone: 'coral', points: ['Rede entre módulos (latência, falha parcial)', 'Transações em vários serviços', 'Observabilidade e plantão ×30', 'Custo de infraestrutura'] },
          },
          callout: { label: 'IDEIA-CHAVE', text: 'Uma proposta que só lista benefícios ainda não é uma decisão. É um anúncio.' },
        },
        {
          title: 'Qualidades competem',
          kind: 'conceito',
          body: [
            'Além das funcionalidades, todo sistema tem **requisitos de qualidade**: latência, disponibilidade, consistência, custo, velocidade de entrega, segurança, facilidade de operar. Eles raramente cabem todos no máximo ao mesmo tempo.',
            'Sua primeira tarefa numa decisão é perguntar: **quais dessas qualidades importam para este negócio, neste ano?** Sem isso, qualquer opção parece boa.',
          ],
          visual: {
            type: 'table',
            columns: ['Qualidade', 'Pergunta que a revela'],
            rows: [
              ['Disponibilidade', 'Quanto custa uma hora fora do ar?'],
              ['Consistência', 'Qual erro de dado o negócio não tolera?'],
              ['Velocidade de entrega', 'Quantas semanas leva uma mudança simples?'],
              ['Custo', 'Qual é o orçamento mensal e quem paga?'],
              ['Operabilidade', 'Quem atende o plantão às 3h?'],
            ],
            caption: 'Antes de comparar soluções, ordene as qualidades.',
          },
        },
        {
          title: 'O que cada opção sacrifica',
          kind: 'conceito',
          body: [
            'Para cada opção, escreva duas colunas: o que ela **entrega** e o que ela **custa**. O custo nunca é zero: pode ser dinheiro, complexidade, prazo ou risco empurrado para outro time.',
            'Uma opção que parece vencer em tudo quase sempre esconde um critério que ninguém mediu.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Monolito modular', tone: 'violet', points: ['Entrega: transação única, operar é simples', 'Custo: deploy é do todo, escala é do todo'] },
            right: { title: '30 serviços', tone: 'orange', points: ['Entrega: deploy e escala independentes', 'Custo: consistência eventual, 30 pipelines, 30 alarmes'] },
          },
          check: {
            type: 'mcq',
            prompt: 'Qual frase descreve melhor um trade-off explícito?',
            options: [
              'Escolhemos microsserviços porque é a tendência do mercado.',
              'A fila gerenciada é melhor que Kafka em todos os aspectos.',
              'Escolhemos a fila gerenciada: ganhamos operação simples e aceitamos lock-in e ordem não garantida.',
              'Ainda não decidimos; vamos pesquisar mais.',
            ],
            answer: 2,
            explanation: 'Um trade-off explícito nomeia o que se ganha e o que se aceita perder. A tendência de mercado não é critério, "melhor em tudo" esconde custos e "pesquisar mais" adia sem critério.',
          },
        },
        {
          title: 'A matriz de decisão',
          kind: 'exemplo',
          body: [
            'Uma **matriz com pesos** ajuda a tirar a discussão do campo das opiniões. Liste os critérios, dê um **peso** a cada um (quanto importa) e uma **nota de 1 a 5** a cada opção.',
            'Aqui o time pesou: entrega (4), custo operacional (3), escala independente (2), consistência (3). As notas já estão na tabela.',
          ],
          visual: matriz({ highlightCols: [1, 2, 3], caption: 'Nota de 1 (ruim) a 5 (ótimo).' }),
        },
        {
          title: 'Fazendo a conta',
          kind: 'exemplo',
          body: [
            'Pontuação = soma de (peso × nota). Monolito modular: 4×4 + 3×5 + 2×2 + 3×5 = **50**. Trinta serviços: 4×3 + 3×1 + 2×5 + 3×2 = **31**. Três serviços: 4×4 + 3×3 + 2×4 + 3×3 = **42**.',
            'O resultado não "prova" nada: ele mostra que, **com esses pesos**, a opção mais radical perde. Se o negócio realmente precisa de escala independente, o peso é outro e a conversa também.',
          ],
          visual: matriz({ highlightRows: [0, 1, 2, 3], highlightCols: [1], caption: 'Totais: monolito 50 · 30 serviços 31 · 3 serviços 42.' }),
          metrics: [
            { label: 'Monolito', value: '50' },
            { label: '3 serviços', value: '42' },
            { label: '30 serviços', value: '31' },
          ],
        },
        {
          title: 'A matriz expõe, não decide',
          kind: 'conceito',
          body: [
            'Teste a **sensibilidade**: o que acontece se o peso de escala subir de 2 para 5? Se o vencedor mudar, a decisão depende de uma premissa que precisa ser validada com dados, não de uma nota.',
            'Cuidado com o abuso: ajustar pesos até dar o resultado que alguém já queria é teatro. Pesos se combinam **antes** de pontuar as opções.',
          ],
          callout: { label: 'REPARE', text: 'O valor da matriz está na conversa sobre os pesos. Quem discorda do resultado agora discorda de um número específico, e isso dá para resolver.' },
          check: {
            type: 'aberta',
            prompt: 'A matriz deu 50 ao monolito modular e 31 a 30 serviços, mas o diretor de produto insiste em microsserviços. Escreva como você usaria a matriz na conversa.',
            minChars: 120,
            placeholder: 'Ex.: Eu perguntaria qual premissa justifica o peso...',
            rubric: [
              { criterion: 'Pergunta ou questiona uma premissa/peso específico', hint: 'Ex.: "qual a escala que esperamos?"' },
              { criterion: 'Propõe testar a sensibilidade (mudar um peso e reavaliar)' },
              { criterion: 'Diz explicitamente que não ajustaria pesos só para chegar ao resultado desejado' },
            ],
            modelAnswer: [
              'Eu levaria a matriz como base de conversa: "qual dos pesos você acha que está errado?". Se o peso de escala independente estiver baixo, pergunto que volume de tráfego justifica subi-lo e quando isso acontece.',
              'Depois refaço a conta com o peso novo, para ver se o vencedor muda. Se mudar, a decisão depende dessa premissa e vale medir antes. Se não mudar, ficamos com a opção mais barata e não ajustamos pesos só para chegar a um resultado combinado.',
            ],
            explanation: 'A matriz organiza a discordância: ela a desloca de "gosto" para "premissa e peso". A análise de sensibilidade mostra se a decisão é robusta.',
          },
        },
        {
          title: 'Quando a troca é óbvia demais',
          kind: 'pratica',
          body: [
            'Se todos concordam em cinco minutos, ou a decisão é pequena ou ninguém enxergou o custo. Em decisões caras, **procure ativamente a opção que perderia** e peça a alguém para defendê-la.',
            'O hábito de Staff é perguntar: "o que estamos aceitando perder?" antes de aprovar qualquer proposta.',
          ],
          check: {
            type: 'mcq',
            prompt: 'Numa revisão, a proposta lista só vantagens. Qual é a melhor primeira pergunta?',
            options: [
              'O que estamos aceitando perder, e quem vai pagar esse custo?',
              'Quem vai implementar isso?',
              'Por que não usamos a tecnologia que a concorrência usa?',
              'Quando isso entra em produção?',
            ],
            answer: 0,
            explanation: 'A pergunta sobre o que se perde força a troca a aparecer. As outras são válidas, mas vêm depois: sem enxergar o custo não dá para avaliar prazo ou quem implementa.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Decidir é escolher quais qualidades comprar e de quais abrir mão. Nomeie as qualidades, liste o que cada opção entrega **e** custa, pontue com pesos acordados antes e teste a sensibilidade.',
            'O resultado é um argumento que o time consegue contestar com precisão, e que ainda faz sentido quando alguém perguntar "por que fizemos assim?" daqui a um ano.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Se você não consegue dizer do que a escolha abre mão, ainda não entendeu a escolha.' },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'arq-escrevendo-um-adr',
      title: 'Escrevendo um ADR',
      minutes: 12,
      level: 'Avançado',
      summary: 'Um registro de decisão de arquitetura curto, com contexto, opções, decisão e consequências, evita que o time repita a mesma discussão a cada seis meses.',
      objectives: [
        'Estruturar um ADR com contexto, opções, decisão e consequências',
        'Escrever consequências que incluem custos, não só benefícios',
        'Usar status e gatilhos de revisão para manter o registro vivo',
        'Reconhecer um ADR que é só propaganda',
      ],
      steps: [
        {
          title: 'Ninguém sabe por quê',
          kind: 'problema',
          body: [
            'Uma engenheira entra na empresa e pergunta por que os pedidos passam por uma fila e não por chamada direta ao ERP. Quem decidiu saiu há um ano. A resposta no chat: "sempre foi assim, melhor não mexer".',
            'Sem o **porquê**, o time tem dois maus caminhos: manter por medo ou desfazer sem entender o problema que a decisão resolvia.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Sem registro', tone: 'coral', points: ['Decisão vive na cabeça de quem saiu', 'Discussão repetida a cada reorganização', 'Mudar dá medo; manter dá preguiça'] },
            right: { title: 'Com ADR', tone: 'green', points: ['Contexto e alternativas ficam por escrito', 'Quem discorda sabe o que contestar', 'A revisão acontece por gatilho, não por humor'] },
          },
        },
        {
          title: 'A anatomia',
          kind: 'conceito',
          body: [
            'Um **ADR** (registro de decisão de arquitetura) cabe em uma página e tem quatro partes: **contexto**, **opções**, **decisão** e **consequências**. Mais um cabeçalho com título, dono, data e **status**.',
            'Cada parte responde a uma pergunta diferente, e cada uma tem um jeito clássico de ser mal escrita.',
          ],
          visual: {
            type: 'table',
            columns: ['Seção', 'Responde', 'Erro comum'],
            rows: [
              ['Contexto', 'Que problema e que restrições existem?', 'Descrever a solução em vez do problema'],
              ['Opções', 'O que mais consideramos?', 'Só a opção vencedora e um espantalho'],
              ['Decisão', 'O que escolhemos, em uma frase?', 'Texto vago, sem verbo'],
              ['Consequências', 'O que muda, para o bem e para o mal?', 'Listar só benefícios'],
            ],
          },
        },
        {
          title: 'Contexto: o problema, não a solução',
          kind: 'exemplo',
          body: [
            'Bom contexto diz **o que forçou a decisão**: números, prazos, tamanho do time. Aqui: pico de 4x na Black Friday, ERP lento (3 a 8 s) e um time de 6 pessoas, sem SRE.',
            'Repare que ele não menciona fila. Quem lê o contexto deveria ser capaz de propor opções por conta própria.',
          ],
          visual: adr([3, 4, 5], 'O contexto justifica as restrições da escolha.'),
        },
        {
          title: 'Opções e decisão',
          kind: 'exemplo',
          body: [
            'Liste pelo menos **duas ou três alternativas reais**, incluindo "não fazer nada" quando for plausível. A decisão vem em uma frase, com o critério decisivo: "Opção B: menor custo operacional que C".',
            'Quem contesta daqui a um ano sabe exatamente onde discordar: nas opções ou no critério.',
          ],
          visual: adr([6, 7, 8, 9, 10, 11], 'Opções reais, decisão curta, critério explícito.'),
        },
        {
          title: 'Consequências com os dois lados',
          kind: 'conceito',
          body: [
            'A seção mais valiosa e mais negligenciada. Anote o que **melhora**, o que **piora**, o que **vira dívida** e o que **muda para os outros times**. Uma consequência negativa honesta torna o ADR crível.',
            'Aqui o time aceitou entrega "ao menos uma vez" (consumidor precisa ser idempotente), ordem não garantida, custo mensal e dependência do provedor.',
          ],
          visual: adr([12, 13, 14, 15, 16], 'Os custos aceitos entram por escrito.'),
          callout: { label: 'REPARE', text: 'Um ADR sem nenhuma consequência negativa quase sempre é propaganda da opção que já tinha vencido.' },
          check: {
            type: 'mcq',
            prompt: 'Qual consequência torna um ADR mais útil daqui a dois anos?',
            options: [
              '"A solução é moderna e escalável."',
              '"Todos os times ficam satisfeitos."',
              '"Não há riscos conhecidos."',
              '"Consumidores precisam ser idempotentes; ordem entre pedidos não é garantida."',
            ],
            answer: 3,
            explanation: 'Consequências úteis são específicas e verificáveis, e dizem o que os outros precisam fazer ou aceitar. As demais são adjetivos ou ausência de análise.',
          },
        },
        {
          title: 'Status e gatilho de revisão',
          kind: 'conceito',
          body: [
            'ADRs não são imutáveis: têm **status** (proposto, aceito, rejeitado, substituído). Quando a realidade muda, você **não apaga o antigo**: escreve um novo que o substitui e liga os dois.',
            'Fecha com um **gatilho de revisão mensurável**: "revisar se passar de 5 mil mensagens por segundo". Assim a revisão acontece por um fato, não por saudade.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'prop', label: 'Proposto', kind: 'box', x: 14, y: 50 },
              { id: 'ok', label: 'Aceito', kind: 'service', x: 42, y: 50 },
              { id: 'sub', label: 'Substituído', kind: 'box', x: 72, y: 28 },
              { id: 'rej', label: 'Rejeitado', kind: 'box', x: 72, y: 74 },
            ],
            edges: [
              { from: 'prop', to: 'ok', label: 'revisão' },
              { from: 'ok', to: 'sub', label: 'gatilho' },
              { from: 'prop', to: 'rej', dashed: true },
            ],
            activeNodes: ['ok', 'sub'],
            activeEdges: ['ok>sub'],
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Escreva o ADR **na hora da decisão**, em uma página: contexto com números, duas ou três opções reais, decisão em uma frase e consequências dos dois lados com um gatilho de revisão.',
            'Guarde o ADR junto do código. Ele é um artefato do time, não um documento de comitê.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O ADR preserva o raciocínio. O código mostra o que foi feito; só o ADR mostra o que foi descartado e por quê.' },
          check: {
            type: 'aberta',
            context: ['O time decidiu adotar um provedor externo de pagamentos em vez de integrar direto com cada adquirente.'],
            prompt: 'Escreva duas consequências para o ADR: uma positiva e uma negativa, ambas específicas.',
            minChars: 100,
            placeholder: 'Positiva: ... Negativa: ...',
            rubric: [
              { criterion: 'Traz uma consequência positiva específica (não só "melhor")' },
              { criterion: 'Traz uma consequência negativa concreta', hint: 'Ex.: taxa por transação, dependência, menos controle.' },
              { criterion: 'Liga pelo menos uma consequência ao contexto ou a outro time' },
            ],
            modelAnswer: [
              'Positiva: uma integração só em vez de três, o que reduz o prazo de entrada em novos adquirentes e tira do nosso time a manutenção de cada protocolo.',
              'Negativa: pagamos taxa por transação, dependemos da disponibilidade do provedor e o time de conciliação precisa mapear os novos relatórios.',
            ],
            explanation: 'Consequências boas são específicas, incluem custos e dizem quem é afetado.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'arq-reversivel-ou-irreversivel',
      title: 'Portas de mão única e de mão dupla',
      minutes: 11,
      level: 'Avançado',
      summary: 'Gaste tempo proporcional ao custo de desfazer: decida rápido o que é reversível e devagar o que é irreversível, sem esquecer que esperar também custa.',
      objectives: [
        'Classificar uma decisão como reversível ou difícil de reverter',
        'Calcular o custo do atraso e compará-lo ao custo de errar',
        'Tornar decisões caras em decisões mais reversíveis',
        'Aplicar o "último momento responsável"',
      ],
      steps: [
        {
          title: 'Três meses de comitê',
          kind: 'problema',
          body: [
            'Uma fintech criou um comitê para escolher a biblioteca de logs. Levou **três meses**. No mesmo trimestre, um engenheiro definiu sozinho o formato do identificador público de contas, que hoje está impresso em boletos de clientes.',
            'O esforço foi totalmente invertido: tempo enorme onde desfazer é barato e nenhum onde desfazer é praticamente impossível.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Biblioteca de logs', tone: 'green', points: ['Troca em um dia', 'Ninguém de fora depende', 'Comitê de 3 meses'] },
            right: { title: 'ID público em boletos', tone: 'coral', points: ['Impresso, em contratos, em integrações', 'Mudar exige falar com milhares de clientes', 'Decidido em uma tarde'] },
          },
        },
        {
          title: 'Mão dupla e mão única',
          kind: 'conceito',
          body: [
            'Uma decisão de **mão dupla** pode ser desfeita por um custo baixo: você entra, olha e volta. Uma de **mão única** fecha a porta atrás de você, ou cobra muito para reabri-la.',
            'A pergunta que separa as duas: **quanto custa voltar atrás, em tempo, dinheiro e coordenação com outros?** O tamanho do código afetado importa menos do que quem depende dele.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Mão dupla', tone: 'green', points: ['Custo de reverter: dias', 'Decida rápido, com dados parciais', 'Registre e siga em frente'] },
            right: { title: 'Mão única', tone: 'coral', points: ['Custo de reverter: meses ou inviável', 'Gaste tempo, escute quem será afetado', 'Escreva um ADR completo'] },
          },
        },
        {
          title: 'Classificando exemplos',
          kind: 'exemplo',
          body: [
            'Interfaces **públicas** são as portas mais pesadas, porque a decisão passa a pertencer também a quem consome. Dados persistidos e identificadores expostos vêm logo depois.',
            'Já a linguagem de um serviço interno pequeno, o nome de um método ou a biblioteca de testes são quase sempre baratos de trocar.',
          ],
          visual: {
            type: 'table',
            columns: ['Decisão', 'Custo de reverter', 'Tipo'],
            rows: [
              ['Formato do ID público', 'Alto: clientes e documentos', 'Mão única'],
              ['Contrato da API pública', 'Alto: integradores externos', 'Mão única'],
              ['Esquema do banco principal', 'Médio a alto: migração de dados', 'Quase mão única'],
              ['Provedor de nuvem', 'Alto: reescrita e retreino', 'Quase mão única'],
              ['Biblioteca de logs', 'Baixo: um PR', 'Mão dupla'],
              ['Nome de método interno', 'Baixo: renomear', 'Mão dupla'],
            ],
            highlightRows: [0, 1],
          },
          check: {
            type: 'multi',
            prompt: 'Quais destas decisões são de mão única (caras de reverter)?',
            options: [
              'Formato do identificador público de contas',
              'Biblioteca de formatação de datas',
              'Contrato de um webhook usado por 200 parceiros',
              'Nome de uma variável local',
            ],
            answers: [0, 2],
            explanation: 'O identificador público e o contrato do webhook pertencem também a terceiros, então mudá-los exige coordenação externa. Biblioteca de datas e variável local são trocas internas e baratas.',
          },
        },
        {
          title: 'Esperar também custa',
          kind: 'conceito',
          body: [
            'Adiar uma decisão parece seguro, mas tem custo: equipe parada, oportunidade perdida, trabalho de contorno. Compare duas linhas: o **custo acumulado do atraso** e o **custo estimado de errar e reverter**.',
            'Aqui, cada semana de atraso custa R$ 40 mil; reverter uma escolha errada custaria R$ 120 mil. Depois de **3 semanas** de espera, o atraso já custa tanto quanto o erro.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'semanas de espera',
            yLabel: 'custo (R$ mil)',
            series: [
              { name: 'Custo do atraso', tone: 'coral', points: [[0, 0], [1, 40], [2, 80], [3, 120], [4, 160], [5, 200]] },
              { name: 'Custo de reverter um erro', tone: 'violet', points: [[0, 120], [5, 120]] },
            ],
            markers: [{ x: 3, label: 'ponto de equilíbrio' }],
          },
          metrics: [{ label: 'Atraso/semana', value: 'R$ 40 mil' }, { label: 'Reverter', value: 'R$ 120 mil' }],
        },
        {
          title: 'Tornar a porta reversível',
          kind: 'conceito',
          body: [
            'Muitas decisões caras podem virar baratas com um pouco de projeto: isolar o provedor atrás de uma **interface nossa**, usar **feature flags**, escrever nos dois lugares durante a migração, versionar o contrato.',
            'Isso tem preço: uma camada a mais. Só vale onde o custo de reverter é alto e a incerteza também; abstrair tudo "para o caso de trocar" é outra forma de desperdício.',
          ],
          visual: isolamento({ activeNodes: ['port', 'a'], activeEdges: ['app>port', 'port>a'] }),
        },
        {
          title: 'O último momento responsável',
          kind: 'pratica',
          body: [
            'Regra prática: decida no **último momento responsável**, quando o custo de esperar mais passa a ser maior que o de errar. Antes disso, aprenda barato, com protótipos e testes de carga.',
            'E acelere o que é de mão dupla: uma decisão reversível tomada com 70% das informações e revisada depois quase sempre vence a decisão perfeita tomada tarde.',
          ],
          visual: isolamento({ activeNodes: ['port', 'b'], activeEdges: ['port>b'] }),
          check: {
            type: 'mcq',
            prompt: 'O time vai escolher o formato do contrato de eventos que 12 outros times consumirão. Qual postura é a mais adequada?',
            options: [
              'Decidir hoje em uma reunião de 15 minutos para não atrasar.',
              'Dedicar tempo, ouvir os consumidores, versionar o contrato e registrar um ADR.',
              'Deixar cada time interpretar do seu jeito.',
              'Esperar indefinidamente por uma solução perfeita.',
            ],
            answer: 1,
            explanation: 'O contrato é de mão única porque 12 times dependem dele. O investimento extra se paga, e versionar reduz o custo de mudar depois. Decidir às pressas ou esperar para sempre são os dois extremos errados.',
          },
        },
        {
          title: 'Quando a decisão já foi tomada',
          kind: 'exemplo',
          body: [
            'Nem toda porta de mão única é descoberta antes. Quando você percebe que cruzou uma, o foco muda: **reduzir o raio de dano**, planejar a saída (a próxima fase trata disso) e registrar o que se aprendeu.',
            'Sempre é possível reclassificar: uma decisão que parecia barata cresceu porque outros times passaram a depender dela. Reavalie quando o número de dependentes mudar.',
          ],
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Investimento de análise proporcional ao custo de reverter. Mão dupla: decida rápido. Mão única: escute, registre e valide com dados baratos antes.',
            'E nunca esqueça a conta do atraso: esperar é uma decisão, com preço.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Pergunte primeiro "quanto custa desfazer?". A resposta diz quanto tempo você deve gastar decidindo.' },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: decidir com trade-offs explícitos',
    intro: 'Matriz de decisão, ADR e reversibilidade: calcule, escreva e conduza uma decisão de arquitetura sob pressão.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Uma proposta lista cinco benefícios de uma nova tecnologia e nenhum custo. Qual é o problema central?',
        options: [
          'A tecnologia provavelmente é ruim.',
          'Propostas devem ser curtas, então é aceitável.',
          'Sem o que se abre mão, ainda não há uma decisão avaliável: só um anúncio.',
          'O time precisa de mais benefícios para convencer.',
        ],
        answer: 2,
        explanation: 'Decidir é comparar o que se ganha com o que se perde. Uma proposta sem custos esconde exatamente o que o comitê precisa pesar.',
      },
      {
        type: 'mcq',
        prompt: 'Qual seção do ADR é mais frequentemente escrita só com o lado positivo e que, por isso, perde valor?',
        options: ['Título', 'Contexto', 'Consequências', 'Status'],
        answer: 2,
        explanation: 'Consequências são onde o custo aceito deve aparecer. Sem os pontos negativos, o ADR vira propaganda e ninguém sabe o que revisar depois.',
      },
      {
        type: 'multi',
        prompt: 'Quais itens pertencem a um bom ADR?',
        options: [
          'Alternativas realmente consideradas',
          'Consequências negativas aceitas',
          'Um gatilho mensurável de revisão',
          'O nome de quem votou contra',
        ],
        answers: [0, 1, 2],
        explanation: 'Alternativas, custos aceitos e um gatilho de revisão tornam a decisão contestável com precisão. Quem votou contra não ajuda a entender o raciocínio e transforma o registro em ata política.',
      },
      {
        type: 'order',
        prompt: 'Ordene os passos de uma decisão bem conduzida.',
        items: [
          'Ordenar as qualidades que importam para o negócio',
          'Listar opções reais, incluindo não fazer nada',
          'Pontuar as opções contra critérios com pesos acordados antes',
          'Decidir e escrever as consequências, inclusive as negativas',
          'Definir um gatilho de revisão',
        ],
        explanation: 'Os critérios precisam existir antes das notas, e as consequências só podem ser escritas depois da escolha. O gatilho fecha o ciclo e evita que a decisão envelheça em silêncio.',
      },
      {
        type: 'numeric',
        prompt: 'Matriz com pesos: preço (peso 3, nota 4), operação (peso 4, nota 2) e escala (peso 2, nota 5). Qual é a pontuação total da opção?',
        answer: 30,
        tolerancePercent: 0,
        explanation: '3×4 + 4×2 + 2×5 = 12 + 8 + 10 = 30. Cada nota é multiplicada pelo peso antes de somar.',
      },
      {
        type: 'numeric',
        prompt: 'Uma decisão atrasa 4 pessoas por 6 semanas. Cada pessoa custa R$ 20.000 por mês, e considere o mês com 4 semanas. Qual é o custo do atraso, em reais?',
        answer: 120000,
        tolerancePercent: 0,
        unit: 'R$',
        explanation: 'Por pessoa e semana: 20.000 ÷ 4 = 5.000. Então 5.000 × 4 pessoas × 6 semanas = 120.000. Esse número entra na comparação com o custo de errar e reverter.',
      },
      {
        type: 'mcq',
        prompt: 'Qual destas decisões merece MAIS análise antes de ser tomada?',
        options: [
          'O formato do campo de ID retornado numa API pública consumida por parceiros',
          'A biblioteca de logs de um serviço interno',
          'O nome de uma classe privada',
          'A cor do botão de uma tela interna',
        ],
        answer: 0,
        explanation: 'A API pública é de mão única: parceiros dependem dela, e mudar exige coordenação fora da empresa. As demais se revertem com um PR.',
      },
      {
        type: 'aberta',
        context: [
          'Seu time decidiu adotar um provedor externo de identidade (login único, MFA, recuperação de senha) em vez de manter o módulo de autenticação próprio. Hoje o módulo atende 300 mil usuários e consome um terço da capacidade do time de plataforma.',
        ],
        prompt: 'Escreva a seção "Consequências" do ADR dessa decisão.',
        minChars: 250,
        placeholder: 'Positivas: ... Negativas: ... Revisar quando...',
        rubric: [
          { criterion: 'Cita ao menos uma consequência positiva ligada ao contexto', hint: 'Ex.: libera um terço do time de plataforma.' },
          { criterion: 'Cita ao menos uma consequência negativa concreta', hint: 'Ex.: menor controle da experiência de login, reset de senha na migração.' },
          { criterion: 'Menciona custo financeiro ou dependência do provedor' },
          { criterion: 'Indica o que muda para o time (migração, plantão, integração)' },
          { criterion: 'Define um gatilho de revisão mensurável', hint: 'Ex.: revisar se o custo passar de R$ X/mês.' },
        ],
        modelAnswer: [
          'Positivas: o time de plataforma deixa de manter login, MFA e recuperação de senha, liberando cerca de um terço da capacidade, e passamos a herdar as correções de segurança do provedor.',
          'Negativas: pagamos por usuário ativo (estimativa de R$ 18 mil/mês para 300 mil usuários), ficamos dependentes da disponibilidade do provedor (queda deles derruba o login) e perdemos controle fino da experiência de login. A migração das contas exige reset de senha para parte dos usuários e um mês de operação paralela.',
          'Revisar a decisão se o custo mensal ultrapassar R$ 40 mil ou se o provedor tiver mais de duas quedas de login em um trimestre.',
        ],
        explanation: 'Uma boa seção de consequências nomeia ganho e custo, diz quem é afetado e define quando revisitar a decisão com um número.',
      },
      {
        type: 'cenario',
        prompt: 'A escolha do banco do novo serviço de assinaturas',
        start: 'pressao',
        passPoints: 11,
        nodes: {
          pressao: {
            speaker: 'CTO',
            text: ['Precisamos escolher a base do novo serviço de assinaturas até sexta. O time está dividido entre Postgres e um banco de documentos. O que você faz?'],
            choices: [
              { label: 'Fazer uma votação rápida no time e seguir com o mais votado', next: 'requisitos', points: 1, feedback: 'Votar mede preferência, não adequação. Funciona para decisões de mão dupla; aqui o banco será difícil de trocar.' },
              { label: 'Abrir um ADR e começar levantando com o produto quais qualidades importam', next: 'requisitos', points: 3, feedback: 'Boa ordem: critérios antes de soluções. A discussão deixa de ser sobre preferências e passa a ser sobre o que o negócio precisa.' },
              { label: 'Escolher o banco que a empresa famosa do artigo usa', next: 'fim-moda', points: 0, feedback: 'Os requisitos dela não são os seus. Copiar uma escolha sem o contexto leva o custo sem o benefício.' },
            ],
          },
          requisitos: {
            speaker: 'PM',
            text: ['Levantamos: débitos precisam de consistência forte, relatórios por cliente são críticos, o pico é de 200 req/s e o time conhece SQL, não banco de documentos.'],
            choices: [
              { label: 'Transformar isso em critérios com pesos e pontuar as opções', next: 'matriz', points: 3, feedback: 'Critérios pesados tornam o debate verificável: quem discorda terá de apontar um peso ou nota.' },
              { label: 'Escolher só pelo critério de desempenho bruto, o mais fácil de medir', next: 'matriz', points: 1, feedback: 'Medir só o que é fácil distorce a decisão. Consistência e familiaridade do time pesam mais do que 200 req/s aqui. O tech lead acaba completando a matriz com os outros critérios.' },
            ],
          },
          matriz: {
            speaker: 'Tech lead',
            text: ['A matriz deu Postgres 50 contra 29 para documentos. Mas parte do time ainda prefere documentos e pede para "ajustar os pesos" para ficar mais equilibrado.'],
            visual: {
              type: 'table',
              columns: ['Critério (peso)', 'Postgres', 'Documentos'],
              rows: [
                ['Consistência (4)', '5', '3'],
                ['Relatórios (3)', '5', '2'],
                ['Familiaridade do time (3)', '4', '2'],
                ['Flexibilidade de esquema (1)', '3', '5'],
              ],
              caption: 'Totais: Postgres 20+15+12+3 = 50 · Documentos 12+6+6+5 = 29.',
            },
            choices: [
              { label: 'Testar a sensibilidade: mudar o peso discutido, ver se o vencedor muda e registrar', next: 'reversibilidade', points: 3, feedback: 'Sensibilidade mostra se o resultado é robusto sem manipular os pesos. Se o vencedor se mantém, a decisão se sustenta.' },
              { label: 'Ajustar os pesos até a opção preferida do tech lead vencer', next: 'fim-manipulou', points: 0, feedback: 'Pesos ajustados depois de ver o resultado são justificativa, não análise. O time perde a confiança no processo.' },
            ],
          },
          reversibilidade: {
            speaker: 'CTO',
            text: ['A decisão é boa, mas o banco é difícil de trocar. Como tratamos isso no projeto?'],
            choices: [
              { label: 'Ignorar: "banco não se troca"', next: 'consequencias', points: 1, feedback: 'Pode ser verdade, mas sem plano você descobre o custo na pior hora. Pelo menos documente os pontos de acoplamento.' },
              { label: 'Isolar o acesso a dados em uma camada própria, registrar plano de migração e um gatilho de revisão', next: 'consequencias', points: 3, feedback: 'Isolar o acesso reduz o custo de uma troca futura; o gatilho torna a revisão objetiva.' },
              { label: 'Exigir uma camada de abstração genérica para suportar qualquer banco', next: 'consequencias', points: 1, feedback: 'Abstrair tudo custa complexidade e esconde recursos do banco. Isole o necessário, não o universo.' },
            ],
          },
          consequencias: {
            speaker: 'Tech lead',
            text: ['Hora de fechar o ADR. O comitê gosta de documentos curtos e positivos. Como você escreve Consequências?'],
            choices: [
              { label: 'Listar também os custos: carga operacional, limites de escala de escrita e o plano para revisar', next: 'fim-bom', points: 3, feedback: 'Custos explícitos dão credibilidade e dizem à próxima pessoa o que monitorar.' },
              { label: 'Só os benefícios, para facilitar a aprovação', next: 'fim-aprovado', points: 0, feedback: 'Aprovação fácil hoje vira surpresa amanhã: ninguém sabe o que monitorar nem quando revisar.' },
            ],
          },
          'fim-bom': { text: ['O ADR é aprovado com custos nomeados e um gatilho de revisão. Seis meses depois, o limite de escrita se aproxima e o gatilho dispara a revisão no momento certo.'], ending: { title: 'Decisão registrada e revisável', text: 'Critérios claros, sensibilidade testada, camada de isolamento e consequências honestas.', tone: 'ok' } },
          'fim-aprovado': { text: ['O ADR passa em minutos. Um ano depois, o limite de escrita estoura e ninguém sabe se o banco era a causa ou se havia um plano. A discussão recomeça do zero.'], ending: { title: 'Aprovado, mas frágil', text: 'Escolha sensata, registro pobre: sem os custos nomeados, não há o que revisar.', tone: 'warn' } },
          'fim-moda': { text: ['Oito meses depois, os relatórios exigem junções que o banco escolhido não faz bem. A migração custa um trimestre.'], ending: { title: 'Decisão por moda', text: 'Sem requisitos explícitos, a escolha seguiu o contexto de outra empresa.', tone: 'bad' } },
          'fim-manipulou': { text: ['O resultado é aceito, mas ninguém acredita na matriz. Quando o produto cresce, a escolha é culpada e o processo, desacreditado.'], ending: { title: 'Teatro de decisão', text: 'Pesos ajustados no fim tiram o valor da análise e a confiança do time.', tone: 'bad' } },
        },
        explanation: 'A boa sequência: critérios antes de soluções, pesos antes das notas, sensibilidade em vez de manipulação, isolamento onde a porta é de mão única e consequências honestas.',
      },
    ],
  },
};
