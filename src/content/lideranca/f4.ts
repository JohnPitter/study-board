import type { FlowVisual, Phase } from '../types';

/** Quem fala com quem: mentoria e patrocínio (lição 1). */
const patrocinioFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'ana', label: 'Ana (pleno)', kind: 'user', x: 14, y: 50 },
    { id: 'davi', label: 'Davi (Staff)', kind: 'user', x: 50, y: 50 },
    { id: 'comite', label: 'Comitê de promoção', kind: 'box', icon: 'users', sublabel: 'Ana não está na sala', x: 86, y: 50 },
  ],
  edges: [
    { from: 'davi', to: 'ana', label: 'mentoria' },
    { from: 'davi', to: 'comite', label: 'patrocínio' },
  ],
  ...over,
});

/** Fila de aprovações em torno de uma pessoa (lição 3). */
const gargaloFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 't1', label: 'Time A', kind: 'user', x: 12, y: 20 },
    { id: 't2', label: 'Time B', kind: 'user', x: 12, y: 50 },
    { id: 't3', label: 'Time C', kind: 'user', x: 12, y: 80 },
    { id: 'heitor', label: 'Heitor', sublabel: 'aprova tudo', kind: 'box', icon: 'user', x: 56, y: 50 },
    { id: 'prod', label: 'Produção', kind: 'server', x: 88, y: 50 },
  ],
  edges: [
    { from: 't1', to: 'heitor' },
    { from: 't2', to: 'heitor' },
    { from: 't3', to: 'heitor' },
    { from: 'heitor', to: 'prod' },
  ],
  ...over,
});

export const phase: Phase = {
  id: 'lideranca-f4',
  title: 'Mentoria e elevação do time',
  summary: 'Feedback que ajuda, delegação que desenvolve e como medir se o time está ficando mais forte sem você no meio.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'lid-mentoria-coaching-patrocinio',
      title: 'Mentoria, coaching e patrocínio',
      minutes: 11,
      level: 'Avançado',
      summary: 'Três formas diferentes de ajudar alguém a crescer: compartilhar experiência, fazer perguntas e usar o seu capital em favor da pessoa.',
      objectives: [
        'Diferenciar mentoria, coaching e patrocínio',
        'Escolher o modo certo para cada situação',
        'Usar perguntas de coaching em vez de dar respostas prontas',
        'Praticar patrocínio com critério, sem favoritismo',
      ],
      steps: [
        {
          title: 'Dois anos de conselhos, nenhuma promoção',
          kind: 'problema',
          body: [
            'Davi, Staff, é mentor da Ana há dois anos. Eles conversam toda quinzena. Ana evoluiu muito tecnicamente, mas foi preterida pela terceira vez na promoção a sênior. Ela perguntou ao Davi: “O que estou fazendo errado?”.',
            'Davi percebeu algo incômodo: ele **nunca falou da Ana** nas reuniões em que se discutem promoções. Ele a ajudou a ser melhor, mas ninguém na sala conhecia o trabalho dela.',
          ],
          visual: patrocinioFlow({ activeNodes: ['davi', 'ana'], activeEdges: ['davi>ana'] }),
        },
        {
          title: 'Três papéis diferentes',
          kind: 'conceito',
          body: [
            '**Mentoria**: você compartilha experiência e dá conselhos (“eu já passei por isso, o que funcionou foi…”). **Coaching**: você faz perguntas para a pessoa chegar às próprias respostas. **Patrocínio**: você usa **o seu capital** para abrir portas, indicando, defendendo e dando visibilidade em lugares onde a pessoa não está.',
            'Mentoria e coaching ajudam a pessoa a **ficar melhor**. Patrocínio ajuda o **mundo a enxergar** que ela é melhor.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O mentor fala com você. O patrocinador fala sobre você, nas salas em que você não está.' },
          visual: {
            type: 'table',
            columns: ['Papel', 'O que faz', 'Fala com quem', 'Recurso usado'],
            rows: [
              ['Mentor', 'compartilha experiência e conselhos', 'com a pessoa', 'seu conhecimento'],
              ['Coach', 'faz perguntas que destravam', 'com a pessoa', 'sua escuta'],
              ['Patrocinador', 'indica, defende, dá visibilidade', 'sobre a pessoa', 'seu capital político'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'Qual papel agora?',
          kind: 'conceito',
          body: [
            'Escolha o papel conforme a necessidade. Quem está **sem experiência** num tema precisa de mentoria. Quem **sabe, mas está travado**, precisa de perguntas. Quem **já entrega bem e não é visto**, precisa de patrocínio. Dar o papel errado é a razão de muitas mentorias “não funcionarem”.',
            'Um erro frequente: dar conselhos (mentoria) quando a pessoa precisa de uma indicação (patrocínio).',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'O que ela precisa', 'Papel'],
            rows: [
              ['Primeira vez desenhando um sistema distribuído', 'ver como alguém experiente pensa', 'mentoria'],
              ['Sabe o que fazer, mas hesita em decidir', 'clareza sobre o próprio critério', 'coaching'],
              ['Entrega acima do nível, ninguém de fora sabe', 'visibilidade e indicação', 'patrocínio'],
            ],
          },
        },
        {
          title: 'Coaching: perguntar em vez de responder',
          kind: 'exemplo',
          body: [
            'Quando alguém traz um problema, a tentação é responder logo. Coaching pede o contrário: **perguntas abertas** que fazem a pessoa pensar. Isso constrói autonomia e evita que você vire uma fonte de respostas.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Ana: Não sei se proponho trocar a fila.\n\nDavi: O que você quer que aconteça se\n      a proposta for aprovada?\nAna: Que o pagamento pare de atrasar.\nDavi: Que outras formas existem de\n      chegar nisso?\nAna: Ajustar o consumidor... talvez\n      dê para testar antes.\nDavi: O que você precisa para decidir\n      isso esta semana?',
            highlight: [3, 6, 10],
            note: 'Três perguntas, nenhuma resposta dada.',
          },
        },
        {
          title: 'Patrocínio na prática',
          kind: 'conceito',
          body: [
            'Patrocinar é **gastar capital** em alguém. Na prática: recomendar a pessoa para um projeto visível, citar o trabalho dela em reuniões de que ela não participa, indicá-la para apresentar algo, escrever evidências para um pedido de promoção e dar crédito em público.',
            'O risco é o favoritismo. Para evitar, patrocine com **critérios claros** (impacto e evidência) e **amplie** quem você ajuda: não apenas as pessoas que se parecem com você ou que são mais simpáticas.',
          ],
          visual: patrocinioFlow({ activeNodes: ['davi', 'comite'], activeEdges: ['davi>comite'], tags: [{ node: 'comite', text: '“a Ana lidou com o incidente”', side: 'top', tone: 'green' }] }),
        },
        {
          title: 'O que o Davi mudou',
          kind: 'exemplo',
          body: [
            'Davi manteve a mentoria e acrescentou o patrocínio. Ele combinou com a Ana um projeto entre times, deu a ela a apresentação para a diretoria e escreveu um parágrafo de evidências para o comitê. Seis meses depois, ela foi promovida.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Mentoria', value: 24, unit: 'conversas', tone: 'ok' },
              { label: 'Projetos visíveis', value: 1, delta: 'novo', tone: 'ok' },
              { label: 'Apresentações à diretoria', value: 2, delta: 'novo', tone: 'ok' },
              { label: 'Promoção', value: 'sênior', tone: 'ok' },
            ],
          },
        },
        {
          title: 'Que papel é esse?',
          kind: 'pratica',
          body: ['Escolha o papel certo para a situação.'],
          check: {
            type: 'mcq',
            prompt: 'Marcos é pleno, entrega muito bem e tem excelente trabalho de confiabilidade, mas ninguém fora do time sabe. Qual é a ajuda de maior efeito agora?',
            options: [
              'Patrocínio: indicá-lo para um projeto visível e citar o trabalho dele',
              'Mentoria: mais sessões sobre boas práticas de confiabilidade',
              'Coaching: perguntas para ele descobrir como quer crescer',
              'Mentoria: um plano de estudos para ele chegar ao nível sênior',
            ],
            answer: 0,
            explanation: 'O gargalo de Marcos não é conhecimento nem clareza, é visibilidade. Isso pede patrocínio. Conselho e perguntas ajudam quem está travado, não quem entrega bem e não é visto.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Mentoria **compartilha**, coaching **pergunta** e patrocínio **abre portas**. Identifique o que a pessoa precisa e use o papel certo. Quem já entrega bem e não é visto precisa de patrocínio, não de mais conselho.',
          ],
          visual: patrocinioFlow({ activeEdges: ['davi>ana', 'davi>comite'] }),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'lid-review-ensina',
      title: 'Code review e design review como ensino',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como transformar revisões em ensino: comentários que explicam o porquê, níveis de severidade e perguntas no lugar de ordens.',
      objectives: [
        'Classificar comentários por severidade',
        'Escrever um comentário que ensina (o quê, por quê, como)',
        'Usar perguntas em design reviews',
        'Limitar o número de comentários ao que importa',
      ],
      steps: [
        {
          title: 'Quarenta e sete comentários',
          kind: 'problema',
          body: [
            'Davi revisou o primeiro pull request grande da Bia, recém-contratada. Deixou 47 comentários: nomes de variáveis, espaçamento, ordem de imports e “por que não usar X?”. Em três deles havia riscos reais. Ela os perdeu no meio dos outros.',
            'Bia respondeu a todos, corrigiu tudo e passou a evitar mandar código grande para ele. A revisão foi **completa e inútil**: ensinou medo, não critério.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Linha 12: renomear para `valor`\nLinha 18: espaço aqui\nLinha 23: por que não usar um Map?\nLinha 41: isso está errado\nLinha 57: ordem dos imports\n...\n(47 comentários, 3 sobre riscos reais)',
            highlight: [4],
            note: '“Isso está errado” não diz o que, nem por quê.',
          },
        },
        {
          title: 'Para que serve a revisão',
          kind: 'conceito',
          body: [
            'Revisão tem três funções: **proteger** o sistema, **espalhar conhecimento** e **calibrar critério**. Quando vira exibição de quem sabe mais, as duas últimas morrem. Um bom revisor sai da conversa com o autor **mais forte**, e não com a sensação de que perdeu.',
            'Para quem revisa, o objetivo é que a próxima revisão encontre menos coisas, porque a pessoa aprendeu o princípio.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O melhor resultado de uma revisão não é o código corrigido. É a pessoa que não comete mais aquele erro.' },
          visual: {
            type: 'compare',
            left: {
              title: 'Revisão como exame',
              tone: 'coral',
              points: ['Muitos comentários sem prioridade', '“Isso está errado”', 'Autor aprende a evitar o revisor'],
            },
            right: {
              title: 'Revisão como ensino',
              tone: 'green',
              points: ['Poucos comentários, bem escolhidos', 'Explica o porquê e mostra um caminho', 'Autor volta com mais perguntas'],
            },
          },
        },
        {
          title: 'Níveis de comentário',
          kind: 'conceito',
          body: [
            'Nem todo comentário vale igual. Marque cada um com um **prefixo** que diga o peso. Isso poupa a pessoa de adivinhar o que bloqueia o merge e o que é gosto.',
            'Se você tem mais de 5 comentários “bloqueantes” num PR, talvez o problema seja o desenho: converse em vez de escrever.',
          ],
          visual: {
            type: 'table',
            columns: ['Prefixo', 'Significa', 'Bloqueia?'],
            rows: [
              ['[bloqueante]', 'bug, risco de segurança ou perda de dados', 'sim'],
              ['[sugestão]', 'melhoria que você recomenda, mas pode recusar', 'não'],
              ['[dúvida]', 'não entendi; explique ou ajuste o código', 'depende da resposta'],
              ['[nit]', 'detalhe de estilo ou gosto', 'não'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Um comentário que ensina',
          kind: 'exemplo',
          body: [
            'Um comentário que ensina tem quatro partes: **o que** você viu, **por que** importa, **como** corrigir e, se for útil, um **link** ou exemplo. Compare com o “isso está errado” anterior.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: '[bloqueante] Linha 41\n\nO que: o valor é lido do banco e usado\nsem verificar se a lista está vazia.\n\nPor quê: em produção, clientes novos\ntêm lista vazia e isso derruba o\nendpoint com erro 500.\n\nComo: retornar lista vazia, ou usar\n`first_or_none()`. Veja o PR #212.',
            highlight: [3, 6, 10],
          },
        },
        {
          title: 'Design review: perguntas valem mais que ordens',
          kind: 'conceito',
          body: [
            'Num design review, “faça assim” ensina pouco. Uma pergunta bem escolhida faz o autor **enxergar o problema sozinho**: “O que acontece se a fila encher?”, “Como o cliente sabe que a operação falhou?”, “Qual é o plano se essa dependência ficar fora do ar por uma hora?”.',
            'Se a pessoa não conseguir responder, vocês descobriram um buraco do desenho **antes de produção**. Se conseguir, você aprendeu algo.',
          ],
          visual: {
            type: 'table',
            columns: ['Em vez de…', 'Pergunte…'],
            rows: [
              ['“Use uma fila aqui”', '“O que acontece se o provedor ficar 10 minutos fora?”'],
              ['“Isso não escala”', '“Qual é o volume previsto para daqui a um ano e onde isso quebra primeiro?”'],
              ['“Falta teste”', '“Como saberemos que isso continua funcionando depois da próxima mudança?”'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Menos comentários, mais efeito',
          kind: 'conceito',
          body: [
            'Escolha **os 3 a 5 comentários que mais importam** e deixe o resto para uma ferramenta (linter, formatador). Elogie o que está bom, de forma específica: “gostei de como isolou a chamada externa; isso facilita os testes”. Elogio específico ensina o que repetir.',
            'Um bom indicador de que o ensino funciona: a quantidade de comentários bloqueantes **cai** ao longo dos PRs da mesma pessoa.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Comentários por PR', value: 6, delta: 'antes: 47', tone: 'ok' },
              { label: 'Bloqueantes', value: 2, delta: 'antes: 3', tone: 'ok' },
              { label: 'Perguntas da autora', value: 4, delta: 'antes: 0', tone: 'ok' },
            ],
            chart: {
              kind: 'line',
              xLabel: 'PRs da Bia',
              yLabel: 'bloqueantes',
              series: [{ name: 'Bloqueantes por PR', tone: 'green', points: [[1, 3], [2, 3], [3, 2], [4, 1], [5, 1], [6, 0]] }],
            },
          },
        },
        {
          title: 'Reescreva o comentário',
          kind: 'pratica',
          body: ['Transforme um comentário seco em um comentário que ensina.'],
          check: {
            type: 'aberta',
            context: [
              'Comentário original, numa revisão do PR de um júnior: “Isso aqui vai dar problema. Refaz.”',
              'Contexto: a função faz uma consulta ao banco dentro de um laço, uma vez por item; com 5 mil itens, são 5 mil consultas e o endpoint passa de 30 segundos. Uma solução é buscar tudo de uma vez com `WHERE id IN (...)` antes do laço.',
            ],
            prompt: 'Reescreva o comentário com prefixo de severidade, o quê, por quê e como.',
            minChars: 220,
            placeholder: '[bloqueante] …',
            rubric: [
              { criterion: 'Começa com um prefixo de severidade (ex.: bloqueante, sugestão)' },
              { criterion: 'Diz o que viu, apontando a linha ou o padrão (consulta dentro do laço)' },
              { criterion: 'Explica o porquê com um efeito concreto (5 mil consultas, 30 segundos)' },
              { criterion: 'Mostra como corrigir ou aponta um exemplo' },
              { criterion: 'Tom respeitoso, sem julgar a pessoa' },
            ],
            modelAnswer: [
              '[bloqueante] Linha 28. A função faz uma consulta ao banco dentro do laço, uma por item. Com 5 mil itens, são 5 mil consultas e o endpoint passa de 30 segundos em produção.',
              'Sugestão de caminho: buscar todos os registros antes do laço com `WHERE id IN (...)` e guardar num dicionário; dentro do laço, só consultar o dicionário. Se quiser, a gente pareia 15 minutos para ver juntos. Esse padrão aparece muito, vale a pena dominar.',
            ],
            explanation: 'O comentário bom diz o peso, o fato, o efeito e o caminho, e convida a pessoa a aprender, e não só a obedecer.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Revise para **ensinar o critério**: poucos comentários, severidade explícita, o porquê sempre, perguntas no design review e elogio específico. A revisão funciona quando a pessoa precisa menos de você na próxima vez.',
          ],
          callout: { label: 'REPARE', text: 'Se a revisão virou fila de espera pelo seu “ok”, você é gargalo, e não mentor.' },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'lid-delegar-multiplicar',
      title: 'Delegar e multiplicar',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como um Principal deixa de ser gargalo: níveis de delegação, papéis claros e o hábito de tornar-se dispensável de propósito.',
      objectives: [
        'Reconhecer quando você virou gargalo',
        'Escolher o nível de delegação certo',
        'Usar uma matriz de papéis (RACI) para deixar claro quem decide',
        'Delegar um problema com critério de sucesso e checkpoints',
      ],
      steps: [
        {
          title: 'A fila do Heitor',
          kind: 'problema',
          body: [
            'Heitor, Principal, revisa e aprova todo design de três times. É bom nisso e todo mundo gosta. Mas a fila chegou a **9 dias** de espera, designs importantes esperam por ele e os times passaram a decidir sozinhos “para não esperar”, sem passar pela revisão.',
            'O sucesso do Heitor virou o problema: ele é o ponto único por onde tudo passa.',
          ],
          visual: gargaloFlow({ activeNodes: ['heitor'], badges: [{ node: 'heitor', text: '9 dias de fila', tone: 'bad' }] }),
          metrics: [
            { label: 'Fila', value: '9 dias' },
            { label: 'Designs/mês', value: '20' },
            { label: 'Tempo cada', value: '45 min' },
          ],
        },
        {
          title: 'Do herói ao multiplicador',
          kind: 'conceito',
          body: [
            'No começo da carreira, você vale pelo que **faz**. Em Staff e Principal, você vale pelo que **o time consegue fazer por sua causa**. Se tudo precisa passar por você, o time está limitado ao seu tempo e vai parar quando você tirar férias.',
            'Multiplicar é ensinar o critério, dividir a decisão e criar mecanismos que **funcionam sem você**.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Se o time só funciona quando você está, você não é indispensável: você é um ponto único de falha.' },
          visual: gargaloFlow({
            nodes: [
              { id: 't1', label: 'Time A', kind: 'user', x: 12, y: 20 },
              { id: 't2', label: 'Time B', kind: 'user', x: 12, y: 50 },
              { id: 't3', label: 'Time C', kind: 'user', x: 12, y: 80 },
              { id: 'heitor', label: 'Heitor', sublabel: 'critério e casos difíceis', kind: 'box', icon: 'user', x: 56, y: 22 },
              { id: 'leads', label: 'Leads revisam', sublabel: 'checklist comum', kind: 'service', x: 56, y: 70 },
              { id: 'prod', label: 'Produção', kind: 'server', x: 88, y: 50 },
            ],
            edges: [
              { from: 't1', to: 'leads' },
              { from: 't2', to: 'leads' },
              { from: 't3', to: 'leads' },
              { from: 'leads', to: 'prod' },
              { from: 'leads', to: 'heitor', label: 'só o difícil', dashed: true },
            ],
            activeNodes: ['leads'],
          }),
        },
        {
          title: 'Níveis de delegação',
          kind: 'conceito',
          body: [
            'Delegar não é “jogar a tarefa”. Existem níveis, e o certo depende da experiência da pessoa e do risco. Acorde o nível **explicitamente**: “neste caso, quero que você decida e depois me conte”.',
            'Subir o nível com o tempo é a forma natural de desenvolver alguém.',
          ],
          visual: {
            type: 'table',
            columns: ['Nível', 'Quem decide', 'Exemplo de frase'],
            rows: [
              ['1', 'você', '“Faça exatamente assim.”'],
              ['2', 'você, depois de ouvir', '“Traga opções e eu escolho.”'],
              ['3', 'a pessoa, com sua aprovação', '“Decida e me confirme antes de executar.”'],
              ['4', 'a pessoa, avisando depois', '“Decida e me conte o que fez.”'],
              ['5', 'a pessoa, sem precisar avisar', '“É seu. Só me chame se precisar.”'],
            ],
            highlightRows: [2, 3],
          },
        },
        {
          title: 'Papéis claros: matriz RACI',
          kind: 'conceito',
          body: [
            'Delegar sem dizer quem decide gera confusão. Uma matriz **RACI** resolve: **R** (responsável, faz), **A** (aprova, uma pessoa só), **C** (consultado) e **I** (informado). Defina antes de começar, não depois do conflito.',
            'A regra mais importante: cada decisão tem **um único A**. Dois aprovadores significam nenhum.',
          ],
          visual: {
            type: 'table',
            columns: ['Decisão', 'Heitor', 'Lead do time', 'Dev', 'Segurança'],
            rows: [
              ['Design do dia a dia', 'I', 'A', 'R', 'I'],
              ['Mudança de contrato público', 'A', 'R', 'C', 'C'],
              ['Escolha de biblioteca interna', 'I', 'A', 'R', '-'],
              ['Armazenar dados sensíveis', 'C', 'R', 'C', 'A'],
            ],
            highlightCols: [2],
            caption: 'R = faz, A = aprova (um só), C = consultado, I = informado.',
          },
        },
        {
          title: 'Delegue o problema, não só a tarefa',
          kind: 'exemplo',
          body: [
            'Quando você delega, diga **o resultado esperado e o porquê**, não os passos. Deixe claras as restrições, o nível de decisão e **quando** vai olhar. Isso dá espaço para a pessoa pensar e deixa você sem surpresas.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Mariana, o design review dos times\nA e B passa a ser seu a partir de abril.\n\nObjetivo: nenhum design com risco de\nperda de dados chega em produção.\nRestrições: segurança aprova o que\ntoca em dados sensíveis.\n\nNível: decida e me conte (nível 4).\nPara casos de contrato público, me\nconsulte antes (nível 3).\n\nCheckpoint: quinzenal, 20 minutos.',
            highlight: [4, 9, 10, 13],
          },
        },
        {
          title: 'Tornar-se dispensável de propósito',
          kind: 'conceito',
          body: [
            'O bom indicador do seu trabalho não é “quantas coisas passaram por mim”, e sim **quantas decisões boas aconteceram sem mim**. Meça: tempo de espera de aprovação, número de pessoas capazes de revisar um design e quantas decisões foram tomadas sem você e estavam certas.',
            'Delegar traz risco: a pessoa vai errar, e isso é parte do desenvolvimento. Reduza o dano com checkpoints e com decisões reversíveis, e use o erro como aprendizado, não como motivo para retomar o controle.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Fila de revisão', value: 2, unit: 'dias', tone: 'ok', delta: 'antes: 9' },
              { label: 'Revisores capazes', value: 6, tone: 'ok', delta: 'antes: 1' },
              { label: 'Decisões sem o Heitor', value: 85, unit: '%', tone: 'ok' },
            ],
          },
        },
        {
          title: 'Primeira falha da Mariana',
          kind: 'pratica',
          body: ['Mariana aprovou um design que depois causou um incidente. O que você faz?'],
          check: {
            type: 'cenario',
            prompt: 'A delegação deu errado, e agora?',
            start: 'falha',
            passPoints: 8,
            nodes: {
              falha: {
                speaker: 'Mariana, tech lead',
                text: ['Três semanas depois de assumir os reviews, Mariana aprovou um design que causou um incidente de 30 minutos no checkout. Ela chega abalada: “Desculpa, eu errei.”'],
                choices: [
                  { label: 'Reassumir os reviews por enquanto, para protegê-la de outro incidente', next: 'recuo', points: 0, feedback: 'Retomar o controle ao primeiro erro ensina que delegar é uma armadilha. Ela vai deixar de decidir, e você volta a ser gargalo.' },
                  { label: 'Analisar o incidente com ela, sem culpa, para ver o que o review deixou passar', next: 'aprende', points: 3, feedback: 'O erro é caro; o aprendizado não pode ser perdido. Olhar o incidente sem culpa transforma o erro em critério.' },
                  { label: 'Tranquilizá-la, dizer que acontece com todo mundo e seguir em frente', next: 'aprende', points: 1, feedback: 'Acolher é bom, mas minimizar tira o aprendizado e passa a mensagem de que ninguém precisa entender o que aconteceu.' },
                ],
              },
              recuo: {
                text: ['Mariana deixa de aprovar qualquer coisa sem consultar você e a fila volta a crescer.'],
                choices: [
                  { label: 'Admitir que errou ao retomar e devolver os reviews, com um checkpoint a mais', next: 'fim-aviso', points: 2, feedback: 'Reconhecer o recuo e consertar rápido ajuda a recuperar a confiança dela, ainda que com atraso.' },
                  { label: 'Manter o controle “por um tempo”, até ela recuperar a confiança com calma', next: 'fim-ruim', points: 0, feedback: 'O “por um tempo” costuma virar permanente, e você volta a ser o gargalo que queria evitar.' },
                ],
              },
              aprende: {
                speaker: 'Mariana, tech lead',
                text: ['No post-mortem do incidente, vocês descobrem que o checklist de review não tinha um item sobre limites de taxa de uma dependência. Ela pergunta: “E agora, o que muda?”.'],
                choices: [
                  { label: 'Atualizar o checklist com ela e mantê-la como aprovadora, com um checkpoint extra por um mês', next: 'publico', points: 3, feedback: 'Você corrige o sistema (checklist) em vez de culpar a pessoa e mantém a autonomia, com uma rede de segurança temporária.' },
                  { label: 'Revisar junto com ela todos os designs dos próximos três meses, até o checklist amadurecer', next: 'fim-aviso', points: 1, feedback: 'Três meses de aprovação dupla recria a fila e tira a autoridade que você deu a ela.' },
                ],
              },
              publico: {
                speaker: 'Renato, gerente do checkout',
                text: ['Na revisão semanal de incidentes, com vários times na sala, Renato pergunta: “Quem aprovou esse design?”. A Mariana está presente.'],
                choices: [
                  { label: 'Responder que o review falhou como processo, já corrigido, e que você responde por ele', next: 'multiplica', points: 3, feedback: 'Post-mortem sem culpa olha o processo, não a pessoa. Delegar a decisão não delega a sua responsabilidade pelo sistema, e a Mariana vê que pode errar sem ser exposta.' },
                  { label: 'Dizer que quem aprovou foi a Mariana, responsável agora, e que ela vai explicar o caso', next: 'fim-aviso', points: 0, feedback: 'Expor quem aprovou, em público, ensina o time a esconder erros e a fugir de decisões. A Mariana vai pensar duas vezes antes de aprovar qualquer coisa.' },
                  { label: 'Dizer que o design seguiu o checklist da época e que o caso já está sendo tratado', next: 'multiplica', points: 1, feedback: 'É verdade e não expõe ninguém, mas desvia: você não assume a responsabilidade pelo processo nem mostra a correção, e a pergunta “quem?” fica no ar, com a Mariana na sala.' },
                ],
              },
              multiplica: {
                speaker: 'Mariana, tech lead',
                text: ['Dois meses depois, a fila voltou a crescer porque só a Mariana revisa. Ela sugere: “E se o Otávio, que é pleno, revisasse os designs de baixo risco?”.'],
                choices: [
                  { label: 'Topar: Otávio revisa os de baixo risco com o checklist, e ela acompanha as primeiras', next: 'fim-bom', points: 3, feedback: 'Ela está multiplicando o que aprendeu. Delegar o baixo risco, com checklist e acompanhamento, amplia a capacidade do time.' },
                  { label: 'Pedir que ela segure sozinha mais um trimestre, já que o incidente ainda é recente', next: 'fim-aviso', points: 1, feedback: 'A cautela é compreensível, mas mantém o gargalo, agora na Mariana.' },
                ],
              },
              'fim-bom': {
                text: ['Mariana segue como aprovadora, o checklist melhora e o time ganha um segundo revisor confiável.'],
                ending: { title: 'Delegação que aprende', text: 'O erro virou critério e a autonomia continuou.', tone: 'ok' },
              },
              'fim-aviso': {
                text: ['A delegação continua, mas com atrito: as revisões andam mais devagar do que precisariam e a confiança demora a ser reconstruída.'],
                ending: { title: 'Funciona, com custo', text: 'A delegação sobreviveu, mas com menos autonomia ou capacidade do que poderia ter.', tone: 'warn' },
              },
              'fim-ruim': {
                text: ['Você volta a ser o ponto único. Dois meses depois, a fila dos designs passa de 10 dias de novo.'],
                ending: { title: 'De volta ao gargalo', text: 'Reassumir ao primeiro erro desfez a delegação.', tone: 'bad' },
              },
            },
            explanation: 'Quando a delegação dá errado, conserte o sistema (checklist, checkpoint), mantenha a pessoa no papel e, em público, responda pelo processo em vez de apontar quem errou. Retomar o controle ensina que delegar é um risco para quem aceita.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Principal que multiplica **ensina o critério, delega o problema, acorda o nível, define quem decide** e mede quanto o time faz sem ele. Errar faz parte; o que se corrige é o sistema.',
          ],
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: elevar o time',
    intro: 'Dez questões sobre mentoria, revisão e delegação, com duas respostas escritas e uma simulação de patrocínio.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual é a diferença central entre mentoria e patrocínio?',
        options: [
          'O mentor fala com a pessoa; o patrocinador fala sobre ela onde ela não está',
          'Mentoria é para juniores e plenos; patrocínio é só para quem já é sênior',
          'Mentoria é um programa formal da empresa; patrocínio é informal e pontual',
          'O mentor dá conselhos; o patrocinador faz perguntas para a pessoa decidir',
        ],
        answer: 0,
        explanation: 'O mentor fala com a pessoa; o patrocinador usa o próprio capital e fala sobre ela nas salas em que ela não está. Um melhora a pessoa, o outro melhora como ela é vista. Fazer perguntas para a pessoa decidir é coaching, não patrocínio.',
      },
      {
        type: 'mcq',
        prompt: 'Num design review, o autor propõe chamar três serviços em sequência, de forma síncrona. Qual é a abordagem mais eficaz para ensinar?',
        options: [
          'Dizer “use uma fila aqui” e explicar no comentário como configurar',
          'Reescrever o trecho do desenho você mesmo e mandar como sugestão',
          'Aprovar para não atrasar e abrir uma tarefa para corrigir depois',
          'Perguntar o que acontece com o checkout se o terceiro serviço cair',
        ],
        answer: 3,
        explanation: 'Uma pergunta bem escolhida faz o autor enxergar o risco sozinho, e a resposta (ou a falta dela) revela se há um buraco. Ordens ensinam menos e podem estar erradas por falta de contexto.',
      },
      {
        type: 'mcq',
        prompt: 'Qual comentário de review ensina melhor?',
        options: [
          '“[bloqueante] Linha 41: lista vazia dá erro 500 para cliente novo. Use first_or_none().”',
          '“[bloqueante] Linha 41: isso está errado e não pode ir para produção. Refaz, por favor.”',
          '“[sugestão] Linha 41: aqui eu usaria um Map, fica mais elegante e mais fácil de ler.”',
          '“[dúvida] Linha 41: por que você fez assim? Não é como fazemos no resto do código.”',
        ],
        answer: 0,
        explanation: 'Ele traz severidade, o que, o porquê (efeito em produção) e como corrigir. Os outros têm prefixo, mas não dizem o impacto nem o caminho: “está errado” e “não é como fazemos” não ensinam o critério.',
      },
      {
        type: 'multi',
        prompt: 'Quais sinais indicam que você virou gargalo?',
        options: [
          'Times passam a decidir sem passar por você, para não esperar',
          'Mais pessoas passam a conseguir revisar designs de forma independente',
          'O time para quando você sai de férias',
          'A fila de aprovações passa de uma semana',
        ],
        answers: [0, 2, 3],
        explanation: 'Fila longa, atalhos ao seu redor e dependência para trabalhar são sinais de gargalo. Mais gente capaz de revisar é o resultado desejado.',
      },
      {
        type: 'order',
        prompt: 'Ordene os níveis de delegação, do mais controlado ao mais autônomo.',
        items: [
          'Faça exatamente assim',
          'Traga opções e eu escolho',
          'Decida e confirme comigo antes de executar',
          'Decida e me conte o que fez',
          'É seu; me chame se precisar',
        ],
        explanation: 'A autonomia cresce conforme a pessoa decide mais: você instrui, depois escolhe entre opções, depois aprova, depois só é avisado e, por fim, deixa tudo com ela.',
      },
      {
        type: 'mcq',
        prompt: 'Numa matriz RACI para a decisão “escolha de biblioteca interna”, qual regra deve ser respeitada?',
        options: [
          'Ter dois aprovadores (A), para reduzir o risco da escolha',
          'Não ter aprovador (A), para o time ganhar velocidade',
          'Ter apenas um aprovador (A) para essa decisão',
          'Marcar todos os times como consultados (C)',
        ],
        answer: 2,
        explanation: 'Cada decisão precisa de um único A. Dois aprovadores dispersam a responsabilidade e travam; nenhum deixa o time sem saber quem decide.',
      },
      {
        type: 'numeric',
        prompt: 'Heitor revisa 20 designs por mês, 45 minutos cada. Quantas horas por mês ele gasta só nas revisões?',
        answer: 15,
        unit: 'horas',
        explanation: '20 designs x 45 minutos = 900 minutos, ou 15 horas. Saber esse número ajuda a decidir o que pode ser delegado e o que precisa de um critério compartilhado.',
      },
      {
        type: 'aberta',
        context: [
          'Seu mentorado Caio, pleno, relata: “Tenho medo de propor mudanças no design do time. Sinto que vão achar que estou querendo aparecer.” Ele é tecnicamente forte e já viu três problemas reais no sistema.',
        ],
        prompt: 'Escreva 4 perguntas de coaching que você faria ao Caio, sem dar a resposta, e diga qual é a intenção de cada uma.',
        minChars: 250,
        placeholder: '1) … (intenção: …)',
        rubric: [
          { criterion: 'As perguntas são abertas (não induzem “sim” ou “não” nem trazem a solução embutida)' },
          { criterion: 'Pelo menos uma explora o que ele teme que aconteça' },
          { criterion: 'Pelo menos uma conecta a mudança a um resultado para o time' },
          { criterion: 'Pelo menos uma leva a um próximo passo pequeno e concreto' },
        ],
        modelAnswer: [
          '1) O que exatamente você teme que aconteça se propuser a mudança? (Intenção: tornar o medo concreto, para avaliar se é provável.)',
          '2) Quem seria mais beneficiado se esse problema fosse resolvido, e como isso aparece no dia a dia deles? (Intenção: ligar a proposta ao benefício do time, e não à exposição pessoal.)',
          '3) Que forma de apresentar o problema deixaria claro que você quer ajudar o time? (Intenção: ele mesmo desenhar a abordagem.)',
          '4) Qual seria o menor passo que você poderia dar esta semana? (Intenção: converter intenção em ação pequena e segura.)',
        ],
        explanation: 'Coaching usa perguntas abertas para o Caio chegar às próprias conclusões, sobre medo, benefício e próximo passo. Dar a resposta pronta o deixaria dependente de você.',
      },
      {
        type: 'aberta',
        context: [
          'Você vai delegar a revisão dos designs de integração com parceiros para a Larissa, tech lead. Restrições: qualquer mudança em contrato público passa por você; dados sensíveis passam por Segurança. Você quer um checkpoint a cada duas semanas.',
        ],
        prompt: 'Escreva a mensagem de delegação para a Larissa.',
        minChars: 250,
        placeholder: 'Larissa, a partir de… ',
        rubric: [
          { criterion: 'Diz o objetivo ou o resultado esperado, não só a tarefa' },
          { criterion: 'Deixa claro o nível de decisão dela (quando decide sozinha, quando consulta)' },
          { criterion: 'Cita as restrições (contrato público, segurança)' },
          { criterion: 'Combina um checkpoint com frequência e duração' },
        ],
        modelAnswer: [
          'Larissa, a partir do mês que vem, a revisão dos designs de integração com parceiros passa a ser sua. O objetivo é que nenhuma integração chegue a produção com risco de quebrar o contrato com o parceiro ou de expor dados.',
          'Você decide sozinha e me conta depois, na maioria dos casos. Duas exceções: mudanças em contrato público, que você me consulta antes de aprovar, e tudo que toque dados sensíveis, que passa por Segurança. Vamos nos falar a cada duas semanas por 20 minutos, para ver o que apareceu e ajustar o critério. Se achar que o nível está errado, me diga.',
        ],
        explanation: 'Boa delegação diz o resultado, o nível de decisão, os limites e quando vocês vão se falar. A pessoa recebe autonomia com uma rede de segurança.',
      },
      {
        type: 'cenario',
        prompt: 'Patrocinar sem favoritismo',
        start: 'inicio',
        passPoints: 9,
        nodes: {
          inicio: {
            speaker: 'Ana, mentorada',
            text: [
              'Ana, pleno, foi preterida na promoção a sênior pela segunda vez. Ela diz: “Você é meu mentor. O que eu estou fazendo errado?”.',
            ],
            choices: [
              { label: 'Fazer perguntas e pedir à gerente o feedback do comitê antes de aconselhar', next: 'dados', points: 3, feedback: 'Antes de aconselhar, entenda o diagnóstico real. O feedback do comitê mostra se o problema é técnico, de visibilidade ou de critério.' },
              { label: 'Passar logo os conselhos que funcionaram na sua própria promoção a sênior', next: 'dados', points: 1, feedback: 'Conselhos sem diagnóstico podem atacar o problema errado, e o que funcionou para você pode não ser o que falta a ela.' },
              { label: 'Ser franco: dizer que promoção também é política e que isso foge do controle dela', next: 'fim-ruim', points: 0, feedback: 'Cinismo desmotiva e ignora o seu poder de ajudar. Você é parte do sistema, não apenas observador.' },
            ],
          },
          dados: {
            speaker: 'Paulo, gerente',
            text: [
              'Paulo conta: o comitê considerou o trabalho da Ana sólido, mas “não viu impacto além do time”. Ninguém de fora do time sabe o que ela faz.',
            ],
            choices: [
              { label: 'Propor à Ana um projeto entre times e indicá-la para liderar a parte mais visível', next: 'cetico', points: 3, feedback: 'O problema é visibilidade, e a resposta é patrocínio: um projeto com alcance e o seu capital para dar espaço a ela.' },
              { label: 'Pedir ao Paulo que leve o caso de volta ao comitê, com os elogios que ela recebeu', next: 'cetico', points: 1, feedback: 'Pode ajudar, mas não resolve a causa (falta de evidência fora do time) e gasta capital sem construir nada.' },
              { label: 'Sugerir que a Ana busque uma vaga sênior em outra empresa, onde será mais vista', next: 'fim-ruim', points: 0, feedback: 'Desistir de ajudar é o oposto do patrocínio, e abandona uma pessoa que tem solução ao alcance.' },
            ],
          },
          cetico: {
            speaker: 'Rubens, colega sênior cético',
            text: [
              'Rubens comenta: “Você está puxando a Ana porque se dão bem. Tem gente com mais tempo de casa que nunca teve essa chance.”',
            ],
            choices: [
              { label: 'Explicar o critério (impacto e evidência) e oferecer o mesmo apoio a quem tiver caso parecido', next: 'ana-lidera', points: 3, feedback: 'Critérios claros e abertura a outras pessoas respondem ao risco de favoritismo sem recuar do apoio, e sem prometer promoção a ninguém.' },
              { label: 'Responder que patrocinar é uma escolha sua e que não precisa justificar a ninguém', next: 'fim-aviso', points: 0, feedback: 'A crítica tem um fundo legítimo. Ignorá-la mina a credibilidade do seu patrocínio e o clima do time.' },
              { label: 'Dar razão a ele e diminuir o apoio à Ana, para não parecer favoritismo', next: 'ana-lidera', points: 1, feedback: 'Ceder à crítica sem avaliar o mérito prejudica quem tem direito ao apoio. O certo é aplicar critérios, não recuar.' },
            ],
          },
          'ana-lidera': {
            speaker: 'Ana, mentorada',
            text: [
              'Três meses depois, a Ana está liderando uma parte importante de um projeto entre times. Na primeira apresentação para a diretoria, a estimativa dela falha e o cronograma atrasa duas semanas. Ela pergunta: “Estraguei tudo?”.',
            ],
            choices: [
              { label: 'Revisar o erro com ela e dizer na diretoria que vocês dois assumem a estimativa', next: 'fim-bom', points: 3, feedback: 'Patrocínio inclui estar ao lado quando algo dá errado. Assumir com ela a decisão protege a reputação dela e ensina a lidar com erro.' },
              { label: 'Assumir você mesmo a liderança do projeto até o fim, para não haver novo atraso', next: 'fim-aviso', points: 0, feedback: 'Tirar a pessoa ao primeiro erro apaga o patrocínio e a mensagem para a diretoria é que ela não deu conta.' },
            ],
          },
          'fim-bom': {
            text: ['A diretoria entende o ajuste. No ciclo seguinte, Ana tem evidências de impacto entre times e é promovida.'],
            ending: { title: 'Patrocínio com critério', text: 'Visibilidade com alcance e apoio na hora da falha levaram à promoção.', tone: 'ok' },
          },
          'fim-aviso': {
            text: ['A Ana segue no time, mas o caminho para a promoção fica mais lento: ela perde confiança, e parte do time passa a ver o seu apoio como favoritismo ou como algo que some na hora difícil.'],
            ending: { title: 'Patrocínio frágil', text: 'Faltou critério claro ou apoio na hora difícil.', tone: 'warn' },
          },
          'fim-ruim': {
            text: ['Ana fica sem apoio, sem diagnóstico e sem plano. Meses depois, pede para sair do time.'],
            ending: { title: 'Mentorado abandonado', text: 'Sem diagnóstico e sem patrocínio, a mentoria não destravou nada.', tone: 'bad' },
          },
        },
        explanation: 'O caminho forte: diagnosticar antes de aconselhar, trocar conselho por patrocínio quando o problema é visibilidade, responder ao risco de favoritismo com critérios e permanecer ao lado quando a pessoa tropeça.',
      },
    ],
  },
};
