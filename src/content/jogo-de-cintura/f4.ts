import type { Phase, ScenarioChoice, TableVisual, TimelineVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Atalho para decisões de cenário. */
const ch = (label: string, next: string, points: number, feedback: string): ScenarioChoice => ({ label, next, points, feedback });

/** Matriz de prioridade com os três pedidos (lição 2). */
const matriz = (highlightRows?: number[]): TableVisual => ({
  type: 'table',
  columns: ['Pedido', 'Quem', 'Impacto', 'Prazo real', 'Custo de atrasar'],
  rows: [
    ['Bug de cobrança duplicada', 'Gerente de suporte', 'alto: dinheiro de clientes', 'hoje', 'estorno e reclamações'],
    ['Relatório para a diretoria', 'Diretor', 'médio', 'quinta', 'reunião sem dados'],
    ['Ajuste de cor do botão', 'PO', 'baixo', 'sem data', 'quase nenhum'],
  ],
  highlightRows,
  caption: 'Mesma urgência dita, prioridades bem diferentes.',
});

/** Sexta-feira caótica (lição 3). */
const sexta = (lanes: TimelineVisual['lanes']): TimelineVisual => ({
  type: 'timeline',
  unit: 'h',
  lanes,
  total: 4,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'jogo-de-cintura-f4',
  title: 'Ambiguidade, pressão e prioridades em conflito',
  summary: 'Agir com informação incompleta, priorizar quando tudo é urgente e manter a cabeça fria sob pressão.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'jc-requisito-vago',
      title: 'Requisito vago: perguntas que destravam',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Perguntas curtas e bem escolhidas transformam "faz mais inteligente" em algo que dá para construir e testar.',
      objectives: [
        'Reconhecer o custo de assumir em vez de perguntar',
        'Usar perguntas que revelam objetivo, usuário e critério de sucesso',
        'Transformar um pedido vago em critérios testáveis',
        'Perguntar sem parecer que está travando o trabalho',
      ],
      steps: [
        {
          title: '"Deixa o relatório mais inteligente"',
          kind: 'problema',
          body: [
            'Segunda, 9h. O PO deixa uma mensagem: "Deixa o relatório de vendas **mais inteligente**. Quero ver isso até sexta." Só isso. Ele vai entrar em reunião o dia inteiro.',
            'Você tem duas opções: **adivinhar** e construir algo, ou **perguntar** e correr o risco de parecer que está atrapalhando. A maioria escolhe adivinhar, e depois descobre na sexta que o PO queria outra coisa.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'PO (seg 9h): deixa o relatório de vendas mais inteligente.\nPO (seg 9h): quero ver isso até sexta.\n\nVocê: ...?',
            highlight: [1],
            note: 'Que "inteligente" é esse? Filtros, previsão, alertas, resumo?',
          },
        },
        {
          title: 'O custo de assumir',
          kind: 'conceito',
          body: [
            'Pedido vago não é culpa de ninguém: quem pede muitas vezes ainda está formando a ideia. Mas **assumir em silêncio** é caro: você constrói a versão errada, e o retrabalho chega na sexta, quando falta tempo.',
            'Uma pergunta de 2 minutos na segunda custa muito menos que uma refação de 2 dias na sexta.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Perguntar cedo é barato; descobrir tarde que assumiu errado é caro. Dúvida antes de começar é produtividade.' },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'assumir', label: 'Assumir', kind: 'box', icon: 'puzzle', x: 12, y: 30 },
              { id: 'construir', label: 'Construir 4 dias', kind: 'service', x: 45, y: 30 },
              { id: 'errado', label: 'Não era isso', kind: 'server', icon: 'triangle-alert', x: 82, y: 30 },
              { id: 'perguntar', label: 'Perguntar 10 min', kind: 'box', icon: 'message-circle', x: 12, y: 74 },
              { id: 'certo', label: 'Construir o certo', kind: 'service', x: 82, y: 74 },
            ],
            edges: [
              { from: 'assumir', to: 'construir' },
              { from: 'construir', to: 'errado' },
              { from: 'perguntar', to: 'certo' },
            ],
            activeNodes: ['assumir', 'construir', 'errado'],
            activeEdges: ['assumir>construir', 'construir>errado'],
          },
        },
        {
          title: 'As perguntas que destravam',
          kind: 'conceito',
          body: [
            'Não precisa perguntar tudo. Poucas perguntas boas fazem o trabalho: **para quem** é isso? **Que decisão** essa pessoa vai tomar? **Como saberemos que deu certo**? Um **exemplo** do que seria "inteligente"? E **o que fica de fora**?',
            'Evite perguntas que soam como cobrança ("por que não explicou melhor?"). Prefira as que mostram interesse em acertar: "para eu acertar, me ajuda a entender...".',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'O que revela'],
            rows: [
              ['Para quem é e quando será usado?', 'o usuário e o contexto'],
              ['Que decisão ele vai tomar com isso?', 'o objetivo real'],
              ['Como saberemos que deu certo?', 'o critério de sucesso'],
              ['Tem um exemplo do que seria "inteligente"?', 'a expectativa concreta'],
              ['O que fica de fora por agora?', 'os limites do escopo'],
            ],
            highlightRows: [1, 2],
          },
        },
        {
          title: 'A conversa na prática',
          kind: 'exemplo',
          body: [
            'Veja como a conversa pode correr em 5 minutos. A pergunta sobre a decisão e o eco do entendimento transformaram "inteligente" em algo concreto: **destacar quedas de vendas acima de 10%**.',
            'Repare que você devolveu uma versão do entendimento ("então... é isso?") para o PO confirmar. Isso evita surpresa na sexta.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Você: pra eu acertar, quem vai usar o relatório?\nPO: a gerente regional, toda segunda.\nVocê: e que decisão ela toma com ele?\nPO: onde mandar a equipe de vendas reforçar.\nVocê: então "inteligente" é destacar as regiões\nVocê: com queda acima de 10%. É isso?\nPO: isso! E que mostre o nome da região em vermelho.',
            highlight: [3, 5, 6],
          },
        },
        {
          title: 'De vago a testável',
          kind: 'conceito',
          body: [
            'O objetivo é sair da conversa com um **critério testável**, algo que dê para verificar sim/não. "Mais inteligente" não é testável; "regiões com queda maior que 10% aparecem em vermelho no topo" é.',
            'Escreva o critério e mande de volta por escrito. Se o PO mudar de ideia depois, a mudança passa a ser um pedido novo, e não "você entendeu errado".',
          ],
          visual: {
            type: 'io',
            inputs: [{ label: 'Pedido vago', value: '"mais inteligente"' }],
            process: '3 perguntas +\neco do entendimento',
            outputs: [{ label: 'Critério testável', value: 'regiões com queda > 10% em vermelho no topo' }],
            active: 'output',
          },
        },
        {
          title: 'Suas perguntas',
          kind: 'pratica',
          body: ['Agora você: o PO mandou "a tela de pedidos está lenta, dá pra melhorar?". Não adivinhe; pergunte.'],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'O que revela'],
            rows: [
              ['Lenta quando e para quem?', 'contexto do problema'],
              ['Quanto é aceitável?', 'critério de sucesso'],
              ['Qual a pior parte?', 'prioridade'],
            ],
          },
          check: {
            type: 'aberta',
            context: ['O PO manda: "a tela de pedidos está lenta, dá pra melhorar?" e vai entrar em reunião.'],
            prompt: 'Escreva as 5 perguntas que você faria antes de começar, e o que cada uma revelaria.',
            placeholder: '1. Lenta em que momento? (revela...)',
            minChars: 200,
            rubric: [
              { criterion: 'Escreve pelo menos 5 perguntas distintas' },
              { criterion: 'Pergunta sobre o contexto da lentidão (quando, quem, onde)', hint: 'Ex.: "só no horário de pico?", "para todos os clientes?".' },
              { criterion: 'Pergunta qual resultado seria aceitável (um número, uma meta)' },
              { criterion: 'Diz o que cada pergunta revelaria ou por que ela importa' },
            ],
            modelAnswer: [
              '1) Lenta em que momento: horário de pico, ao filtrar, ou sempre? (revela se é carga ou consulta). 2) Para quem: todos os clientes ou só os maiores? (revela volume). 3) Quanto tempo seria aceitável: 2 segundos? (define o critério de sucesso). 4) Qual é a parte que mais incomoda: abrir a tela, filtrar, exportar? (define prioridade). 5) Quando começou: depois de algum deploy ou foi piorando aos poucos? (aponta a causa).',
              'Com essas respostas eu devolvo ao PO: "então, o objetivo é abrir a lista em menos de 2 segundos nos horários de pico. Confere?".',
            ],
            explanation: 'Boas perguntas cobrem contexto, meta e prioridade, e terminam devolvendo ao PO o entendimento por escrito.',
          },
        },
        {
          title: 'Perguntar sem travar',
          kind: 'conceito',
          body: [
            'Há quem evite perguntar por medo de parecer incapaz. O truque é **perguntar com proposta**: "entendi que é X; se for isso, faço assim; se for outra coisa, me avisa". Assim o PO só precisa confirmar ou corrigir.',
            'E, se ele sumiu, **siga com a melhor hipótese, registrando-a**: "assumi X, se estiver errado me avisa até quarta". Assumir de forma visível é bem diferente de assumir em silêncio.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Pergunta aberta demais', tone: 'coral', points: ['"O que você quer?"', 'Devolve o trabalho ao PO', 'Parece travar'] },
            right: { title: 'Pergunta com proposta', tone: 'green', points: ['"Entendi X, vou fazer Y. Confere?"', 'PO só confirma ou corrige', 'Mostra que você já pensou'] },
          },
          check: {
            type: 'mcq',
            prompt: 'O PO está em reunião o dia todo e o pedido é vago. Qual atitude é mais adequada?',
            options: [
              'Seguir com a hipótese por escrito ("assumi X"), com prazo para o PO corrigir',
              'Esperar a reunião do PO acabar para só então começar alguma coisa',
              'Construir a versão que você achar melhor e mostrar na sexta',
              'Pedir ao gerente que decida o escopo no lugar do PO',
            ],
            answer: 0,
            explanation: 'Seguir com uma hipótese registrada preserva o tempo e dá chance de correção antes do custo crescer. Esperar parado desperdiça dias; assumir em silêncio gera surpresa.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Perguntar cedo é barato. Poucas perguntas boas (para quem, qual decisão, como saber que deu certo, exemplo, o que fica de fora) tiram o vago do caminho.',
            'Termine devolvendo o entendimento por escrito. Se o PO sumiu, assuma de forma visível, com prazo para correção.',
          ],
          callout: { label: 'LEVE', text: 'Entre "calar e adivinhar" e "perguntar com proposta", fique com a segunda. Ela protege a sua sexta-feira.' },
          visual: {
            type: 'io',
            inputs: [{ label: 'Pedido', value: 'vago' }],
            process: 'perguntas +\neco do entendimento',
            outputs: [{ label: 'Resultado', value: 'critério testável' }],
            active: 'output',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'jc-tres-chefes',
      title: 'Três chefes e um prazo: priorizar e tornar a troca visível',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Quando todo mundo diz "urgente", use critérios simples e mostre a troca: fazer A significa que B vai escorregar.',
      objectives: [
        'Aplicar critérios de prioridade além do "quem gritou mais"',
        'Montar uma matriz simples de impacto, prazo e custo de atraso',
        'Tornar a troca visível a todos os envolvidos',
        'Devolver a decisão de prioridade a quem pode decidir',
      ],
      steps: [
        {
          title: 'Três pedidos, todos urgentes',
          kind: 'problema',
          body: [
            'Terça de manhã, três mensagens: a **gerente de suporte** pede a correção de um bug de cobrança duplicada "para hoje"; o **diretor** quer um relatório "para quinta"; e o **PO** pede o ajuste da cor do botão "com urgência".',
            'Você é uma pessoa só. Se tentar fazer os três, vai fazer os três mal. Se escolher sozinho em silêncio, alguém vai descobrir tarde que ficou para trás.',
          ],
          visual: matriz(),
        },
        {
          title: 'Urgente não é importante',
          kind: 'conceito',
          body: [
            'Quase tudo chega com cara de urgente. **Urgência** é o prazo; **importância** é o impacto. Uma boa priorização olha os dois, e também **quanto custa atrasar**.',
            'Perguntas úteis: quem é afetado? Há dinheiro ou dados em risco? Existe uma data real ou desejada? O que acontece se esperar um dia?',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Urgente é o relógio, importante é o impacto. Priorize pelos dois, mais o custo de esperar.' },
          visual: {
            type: 'table',
            columns: ['Critério', 'Pergunta'],
            rows: [
              ['Impacto', 'quem e quanto é afetado?'],
              ['Prazo real', 'a data é fixa ou desejada?'],
              ['Custo de atrasar', 'o que se perde se esperar?'],
              ['Dependência', 'alguém fica bloqueado sem isso?'],
              ['Esforço', 'quanto custa fazer?'],
            ],
          },
        },
        {
          title: 'A matriz dos três pedidos',
          kind: 'exemplo',
          body: [
            'Aplicando os critérios: o bug de cobrança duplicada afeta **dinheiro de clientes** e tem prazo real de hoje. O relatório do diretor tem impacto médio e data para quinta. O botão tem impacto baixo e nenhuma data.',
            'A ordem fica: **bug, relatório, botão**. Não por quem pediu, mas pelo impacto e pelo custo de esperar.',
          ],
          visual: matriz([0]),
        },
        {
          title: 'Torne a troca visível',
          kind: 'conceito',
          body: [
            'Priorizar em silêncio é arriscado: quem foi preterido só descobre quando o prazo passa. A solução é **mostrar a troca**: "Se eu fizer o bug hoje, o relatório sai quinta no fim do dia e o botão vai para a semana que vem."',
            'Escreva isso num lugar visível (canal do time, ticket) e marque os três. Assim ninguém é pego de surpresa, e quem discorda pode argumentar **com base nos mesmos critérios**.',
          ],
          visual: {
            type: 'timeline',
            unit: 'dias',
            lanes: [
              { label: 'Você', segments: [{ start: 0, end: 1, label: 'bug de cobrança', tone: 'coral' }, { start: 1, end: 3, label: 'relatório', tone: 'orange' }, { start: 3, end: 4, label: 'botão', tone: 'green' }] },
            ],
            total: 4,
          },
        },
        {
          title: 'Escalar sem fofoca',
          kind: 'conceito',
          body: [
            'Quando dois pedidos de peso igual competem, a decisão **não é sua**: é de quem coordena as prioridades (PO, gerente). Escalar não é reclamar, é **devolver a decisão a quem pode tomá-la**, com as informações organizadas.',
            'Leve a matriz, uma recomendação e a pergunta direta: "Você concorda com essa ordem ou prefere outra?". Evite "fulano me pediu isso": mostre o impacto, não o nome.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Escalar mal', tone: 'coral', points: ['"Todo mundo quer tudo, não aguento."', 'Sem dados nem recomendação', 'Parece reclamação'] },
            right: { title: 'Escalar bem', tone: 'green', points: ['"Três pedidos, aqui o impacto de cada."', 'Recomendação clara', 'Pergunta direta para decidir'] },
          },
        },
        {
          title: 'Escreva para os três',
          kind: 'pratica',
          body: ['Hora de escrever a mensagem que torna a troca visível, no canal onde os três enxergam.'],
          visual: matriz([0, 1, 2]),
          check: {
            type: 'aberta',
            context: ['A gerente quer o bug de cobrança hoje, o diretor quer o relatório até quinta e o PO quer o ajuste do botão. Você montou a matriz acima.'],
            prompt: 'Escreva a mensagem para o canal marcando os três, mostrando a ordem, a troca e pedindo confirmação.',
            placeholder: 'Pessoal, recebi três pedidos...',
            minChars: 200,
            rubric: [
              { criterion: 'Apresenta a ordem proposta com o critério (impacto/prazo)' },
              { criterion: 'Diz o que cada pessoa vai receber e quando' },
              { criterion: 'Torna explícito o que fica para depois (a troca)' },
              { criterion: 'Pede confirmação ou ajuste a quem decide' },
            ],
            modelAnswer: [
              'Pessoal, recebi três pedidos para esta semana e proponho esta ordem pelo impacto e prazo. 1) Bug de cobrança duplicada: hoje, porque afeta dinheiro de clientes. 2) Relatório do diretor: quinta, no fim do dia. 3) Ajuste do botão: segunda, por ter impacto baixo e sem data.',
              'A troca é: ao priorizar o bug, o relatório sai quinta à tarde (e não quarta) e o botão fica para a semana que vem. Se alguém discordar da ordem, me avisem hoje até as 11h para eu ajustar. Podem confirmar?',
            ],
            explanation: 'A mensagem não esconde a troca nem escolhe por simpatia: mostra critério, prazo, o que escorrega e dá uma janela para discordância.',
          },
        },
        {
          title: 'Quando o chefe insiste',
          kind: 'conceito',
          body: [
            'Às vezes quem tem mais poder responde: "faz o meu primeiro, é urgente". Em vez de brigar, **mostre o custo**: "posso, mas então o bug de cobrança fica para amanhã e clientes continuam sendo cobrados em duplicidade. Você aprova esse custo?"',
            'Assim a decisão fica com o dono da prioridade, com o preço claro. Se ele mantiver, **execute e registre**: a responsabilidade da escolha é dele. A exceção é quando a escolha fere segurança, lei ou ética; aí você não executa e leva o caso a quem pode decidir acima.',
          ],
          visual: {
            type: 'table',
            columns: ['Quando ele insiste', 'Você diz', 'Resultado'],
            rows: [
              ['"Faz o meu primeiro"', '"Posso, e isso atrasa X. Confirma?"', 'decisão informada'],
              ['"Faz tudo"', '"Posso fazer tudo, com prazo maior. Qual priorizo?"', 'sai do impasse'],
              ['silêncio', '"Vou seguir esta ordem; me avisem até 11h"', 'prazo para objeção'],
            ],
            highlightRows: [0],
          },
          check: {
            type: 'order',
            prompt: 'Ordene os passos para priorizar com três pedidos urgentes.',
            items: [
              'Listar os pedidos e quem pediu',
              'Avaliar impacto, prazo real e custo de atrasar',
              'Propor a ordem a todos, mostrando o que escorrega',
              'Pedir confirmação de quem decide',
            ],
            explanation: 'Lista, critério, proposta com a troca visível e confirmação. Pular a transparência é onde os conflitos nascem.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Urgente não é importante: priorize por impacto, prazo real e custo de atrasar. Mostre a troca (o que escorrega) a todos e devolva a decisão a quem pode tomá-la.',
            'Se o chefe insistir, mostre o custo, deixe-o decidir e registre.',
          ],
          callout: { label: 'LEVE', text: 'Prioridade em silêncio vira surpresa. Prioridade visível vira acordo.' },
          visual: matriz([0]),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'jc-sexta-18h',
      title: 'Sexta-feira às 18h: decidir sob pressão sem pânico',
      minutes: 11,
      level: 'Avançado',
      summary: 'Sob pressão, três perguntas rápidas e um combinado claro evitam o pânico, inclusive a coragem de dizer "hoje não sobe".',
      objectives: [
        'Reconhecer como a pressão distorce decisões',
        'Usar três perguntas para decidir com cabeça fria',
        'Saber quando dizer "hoje não sobe" e como dizer',
        'Comunicar a decisão e o plano da segunda-feira',
      ],
      steps: [
        {
          title: 'A sexta caótica',
          kind: 'problema',
          body: [
            'Sexta, 17h40. O gerente pede: "precisamos subir a correção hoje, o cliente está esperando". O deploy tem uma migração de banco e o time de plantão já está de saída. O relógio corre.',
            'O corpo pede pressa e o cérebro quer fechar logo. É nesse estado que decisões ruins acontecem: pular testes, esconder risco, subir "no escuro".',
          ],
          visual: sexta([
            { label: 'Gerente', segments: [{ start: 0, end: 0.5, label: 'pede deploy', tone: 'orange' }] },
            { label: 'Você', segments: [{ start: 0.2, end: 1.5, label: 'pressão', tone: 'coral' }] },
          ]),
        },
        {
          title: 'O que a pressão faz',
          kind: 'conceito',
          body: [
            'Sob pressão, as pessoas **estreitam o foco**: veem só a saída mais rápida e ignoram riscos. Também **cedem mais fácil** a pedidos de autoridade e pulam etapas que normalmente seguiriam.',
            'Saber disso é a primeira defesa. Quando sentir o aperto no peito, lembre: **urgência sentida não é urgência real**. Cheque antes de agir.',
          ],
          callout: { label: 'REPARE', text: 'A pressa faz o risco parecer pequeno. Se está difícil de pensar, é sinal para desacelerar, não acelerar.' },
          visual: {
            type: 'compare',
            left: { title: 'Pânico', tone: 'coral', points: ['Foco estreito', 'Pula etapas e testes', 'Esconde o risco para "não atrapalhar"'] },
            right: { title: 'Cabeça fria', tone: 'green', points: ['Respira e levanta fatos', 'Mantém o essencial do processo', 'Diz o risco em voz alta'] },
          },
        },
        {
          title: 'Três perguntas rápidas',
          kind: 'conceito',
          body: [
            'Em 3 minutos, responda: **(1)** o que acontece se **não** subir hoje? **(2)** o que pode dar errado se subir **agora**? **(3)** temos **plano de volta** e gente de plantão?',
            'Se a resposta de (1) é "nada grave, só desconforto" e a de (3) é "não", **hoje não sobe**. Deixar para segunda raramente mata ninguém. Um deploy sem plantão numa migração pode matar o fim de semana de todo mundo.',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'Resposta neste caso'],
            rows: [
              ['O que acontece se não subir hoje?', 'o cliente espera até segunda'],
              ['O que pode dar errado se subir agora?', 'migração com falha, sem plantão'],
              ['Temos plano de volta e plantão?', 'não: time saindo, rollback do banco não testado'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'Quando dizer "hoje não sobe"',
          kind: 'exemplo',
          body: [
            'Dizer "hoje não" funciona melhor quando você **mostra o risco, oferece alternativa e define o próximo passo**: "subir agora sem plantão pode derrubar o checkout no fim de semana; podemos subir segunda às 9h com o time completo, e hoje deixo um workaround".',
            'Não é preguiça: é proteger o cliente, o time e o gerente de um problema maior.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Gerente: precisamos subir isso hoje.\nVocê: entendo a pressão do cliente.\nVocê: subir agora, com migração e sem plantão,\nVocê: pode derrubar o checkout no fim de semana.\nVocê: proponho: workaround hoje e deploy segunda 9h\nVocê: com o time completo. Pode ser?',
            highlight: [3, 4, 5, 6],
          },
        },
        {
          title: 'Se tiver de subir',
          kind: 'conceito',
          body: [
            'Às vezes o deploy **precisa** ir hoje (incidente em andamento, prazo legal). Então suba **com o menor risco possível**: mudança mínima, feature flag, plantão confirmado, plano de volta testado, e comunicação a todos antes e depois.',
            'Pressão não autoriza **esconder** o risco nem **pular a revisão**. Se for assumir um risco, que seja às claras e com aprovação de quem pode aprovar.',
          ],
          visual: sexta([
            { label: 'Preparo', segments: [{ start: 0, end: 1, label: 'revisão + flag', tone: 'green' }] },
            { label: 'Deploy', segments: [{ start: 1, end: 1.5, label: 'sobe com plantão', tone: 'orange' }] },
            { label: 'Observação', segments: [{ start: 1.5, end: 3, label: 'monitorar', tone: 'violet' }] },
          ]),
        },
        {
          title: 'Escreva o "hoje não"',
          kind: 'pratica',
          body: ['Escreva a mensagem ao gerente dizendo que o deploy não sobe hoje, mas com alternativa e um plano claro.'],
          visual: sexta([
            { label: 'Hoje', segments: [{ start: 0, end: 1, label: 'workaround', tone: 'green' }] },
            { label: 'Segunda', segments: [{ start: 3, end: 4, label: 'deploy com time', tone: 'violet' }] },
          ]),
          check: {
            type: 'aberta',
            context: ['Sexta, 17h40. O gerente pede para subir hoje uma correção com migração de banco. O plantão está saindo e o rollback do banco não foi testado.'],
            prompt: 'Escreva a mensagem para o gerente dizendo "hoje não sobe", com o risco, uma alternativa e o próximo passo.',
            placeholder: 'Entendo a pressão do cliente. Se subirmos agora...',
            minChars: 180,
            rubric: [
              { criterion: 'Reconhece a pressão ou o objetivo do gerente' },
              { criterion: 'Nomeia o risco concreto de subir agora (migração, sem plantão, rollback não testado)' },
              { criterion: 'Oferece uma alternativa para hoje (workaround, comunicação ao cliente)' },
              { criterion: 'Define o próximo passo com data e hora' },
            ],
            modelAnswer: [
              'Entendo a pressão do cliente e quero resolver isso logo. O risco de subir agora é a migração de banco: o rollback dela não foi testado e o plantão está saindo, então, se falhar, o checkout pode ficar fora no fim de semana.',
              'Proponho: hoje aplico um workaround e aviso o cliente; segunda às 9h subimos com o time completo e o rollback testado. Se você preferir assumir o risco hoje, me confirme por escrito: eu chamo o plantão de volta e só subimos depois de testar o rollback.',
            ],
            explanation: 'Reconhece a pressão, nomeia o risco, oferece alternativa e fecha com a data. A última frase deixa claro que a decisão de assumir risco é do gerente, e que mesmo assim o deploy só sai com plantão e rollback testado.',
          },
        },
        {
          title: 'Depois da pressão',
          kind: 'conceito',
          body: [
            'Passou a sexta? **Feche o ciclo**: comunique o que foi decidido, deixe um plano para segunda e, se o evento mostrou um problema de processo, leve para a retrospectiva sem apontar culpados.',
            'Pergunte: o que tornaria essa pressão menos provável? Deploy às sextas sem plantão virou combinado? A janela de entrega está realista?',
          ],
          visual: {
            type: 'table',
            columns: ['Depois', 'Ação'],
            rows: [
              ['Decisão tomada', 'comunicar no canal'],
              ['Risco assumido', 'registrar quem aprovou'],
              ['Aprendizado', 'levar para a retrospectiva'],
              ['Processo frágil', 'propor combinado (ex.: sem deploy às sextas)'],
            ],
            highlightRows: [3],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual destas é a melhor primeira reação sob pressão para subir algo arriscado numa sexta às 18h?',
            options: [
              'Subir logo para acabar com o assunto antes que piore',
              'Subir sem avisar ninguém, para não gerar discussão',
              'Respirar e perguntar: e se esperar? e se der errado? há volta e plantão?',
              'Recusar na hora, sem dar nenhuma explicação ao gerente',
            ],
            answer: 2,
            explanation: 'Três perguntas rápidas devolvem a clareza e embasam a decisão. Subir às pressas ou recusar sem explicar não resolvem o risco nem a relação.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Pressão estreita o foco e esconde riscos. Respire, faça as três perguntas e, se não houver plano de volta nem plantão, diga "hoje não sobe" com alternativa e data.',
            'Se precisar subir, suba com o menor risco possível, às claras. Depois, feche o ciclo e aprenda.',
          ],
          callout: { label: 'LEVE', text: 'Coragem na sexta é, muitas vezes, dizer "segunda às 9h". O fim de semana de todo mundo agradece.' },
          visual: {
            type: 'io',
            inputs: [{ label: 'Pressão', value: 'subir às 18h' }],
            process: '3 perguntas\n+ plano de volta',
            outputs: [{ label: 'Decisão', value: 'hoje workaround, segunda deploy' }],
            active: 'output',
          },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: ambiguidade e pressão',
    intro: 'Pedido vago, três chefes, sexta às 18h. Mostre cabeça fria e boas perguntas.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'O PO manda "faz mais bonito". Qual pergunta ajuda mais a destravar?',
        options: [
          '"Por que você nunca explica direito o que quer de verdade?"',
          '"Ok." (e construir o que achar mais bonito)',
          '"Isso é subjetivo demais, assim não dá para fazer."',
          '"Tem uma tela de exemplo? E que problema ela resolve para o usuário?"',
        ],
        answer: 3,
        explanation: 'Pedir um exemplo e o problema por trás troca o subjetivo por algo observável, sem acusar. As demais acusam, assumem em silêncio ou recusam.',
      },
      {
        type: 'multi',
        prompt: 'Quais critérios ajudam a priorizar três pedidos "urgentes"?',
        options: [
          'Quem fala mais alto',
          'Impacto em clientes, dinheiro ou dados',
          'Prazo real (e não apenas desejado)',
          'Custo de atrasar',
        ],
        answers: [1, 2, 3],
        explanation: 'Impacto, prazo real e custo de atrasar são critérios observáveis. Quem fala mais alto não é critério, é ruído.',
      },
      {
        type: 'order',
        prompt: 'Ordene as ações ao receber um pedido de deploy numa sexta às 17h40.',
        items: [
          'Respirar e confirmar o objetivo do pedido',
          'Fazer as três perguntas: custo de esperar, risco de subir agora, plano de volta e plantão',
          'Decidir e comunicar com alternativa e data',
          'Fechar o ciclo: registrar a decisão e levar o aprendizado à retrospectiva',
        ],
        explanation: 'Primeiro desacelere e entenda o objetivo; depois avalie custo de esperar, risco e proteção; decida e comunique com alternativa; e, passada a pressão, registre e aprenda.',
      },
      {
        type: 'mcq',
        prompt: 'Quando "hoje não sobe" é a decisão mais responsável?',
        options: [
          'Risco alto, sem rollback testado nem plantão, e esperar não causa dano grave',
          'Sempre que for sexta-feira, independentemente do risco da mudança',
          'Quando o gerente pede com educação e aceita esperar',
          'Quando o desenvolvedor está cansado depois de uma semana longa',
        ],
        answer: 0,
        explanation: 'A decisão se baseia em risco, proteção e custo de esperar, não na data nem em humor. Se esperar causa dano grave, a conversa muda.',
      },
      {
        type: 'mcq',
        prompt: 'Por que "assumir em silêncio" um requisito vago é arriscado?',
        options: [
          'Porque ninguém gosta de decidir sozinho no trabalho',
          'Porque o PO sempre fica bravo quando alguém decide por ele',
          'Porque o erro só aparece tarde, quando o retrabalho custa mais',
          'Porque acaba gerando menos código do que o necessário',
        ],
        answer: 2,
        explanation: 'Quanto mais tarde a diferença entre o que foi pedido e o que foi entendido aparece, mais caro o retrabalho. Assumir às claras (com registro) dá chance de corrigir cedo.',
      },
      {
        type: 'aberta',
        context: ['O PO escreve: "Preciso de um dashboard de vendas melhor para a reunião de sexta" e vai entrar em reunião o dia todo.'],
        prompt: 'Escreva as 6 perguntas que você faria (e a hipótese que registraria se ele não responder a tempo).',
        placeholder: '1. Para quem é o dashboard? ...',
        minChars: 220,
        rubric: [
          { criterion: 'Escreve pelo menos 6 perguntas distintas' },
          { criterion: 'Pergunta sobre o usuário e a decisão que ele vai tomar' },
          { criterion: 'Pergunta como saber que ficou "melhor" (critério de sucesso)' },
          { criterion: 'Registra uma hipótese com prazo para correção' },
        ],
        modelAnswer: [
          'Perguntas: 1) Quem vai usar o dashboard na reunião? 2) Que decisão ele precisa tomar com os números? 3) "Melhor" em que sentido: mais rápido, mais completo, mais legível? 4) Quais 3 números não podem faltar? 5) Tem um exemplo de dashboard que você gosta? 6) O que pode ficar de fora desta versão?',
          'Se o PO não responder até as 14h, registro: "Assumi que o público é a diretoria, que a decisão é onde reforçar vendas e que os 3 números são faturamento, ticket médio e queda por região. Se estiver errado, me avisa até quarta."',
        ],
        explanation: 'Boas perguntas cobrem público, decisão, sucesso e escopo, e a hipótese registrada permite avançar sem esconder a premissa.',
      },
      {
        type: 'aberta',
        context: ['Sexta, 17h45. O gerente pede para subir hoje um deploy com migração de banco. O plantão está saindo e o rollback da migração não foi testado. Esperar até segunda atrasa o cliente, sem dano grave.'],
        prompt: 'Escreva a mensagem ao gerente dizendo "hoje não sobe", mas com alternativa e o próximo passo.',
        placeholder: 'Entendo a pressão do cliente...',
        minChars: 180,
        rubric: [
          { criterion: 'Reconhece a pressão ou o objetivo do gerente' },
          { criterion: 'Nomeia o risco concreto de subir agora' },
          { criterion: 'Oferece uma alternativa para hoje' },
          { criterion: 'Propõe data e hora do deploy seguro' },
        ],
        modelAnswer: [
          'Entendo a pressão do cliente e quero resolver logo. Subir agora tem um risco real: a migração tem rollback não testado e o plantão está saindo; se falhar, o checkout pode ficar fora no fim de semana.',
          'Proponho workaround hoje, com aviso ao cliente, e deploy segunda às 9h, com o time completo e o rollback testado. Se preferir assumir o risco hoje, me confirma por escrito: chamo o plantão de volta e só subimos depois de testar o rollback.',
        ],
        explanation: 'Risco nomeado, alternativa e data tornam a decisão clara. A última frase devolve ao gerente o poder de assumir o risco por escrito, sem abrir mão do plantão e do rollback testado.',
      },
      {
        type: 'cenario',
        prompt: 'Três chefes, um prazo',
        start: 'pedidos',
        passPoints: 9,
        nodes: {
          pedidos: {
            text: ['Terça, 9h. Chegam três mensagens: a gerente de suporte pede o bug de cobrança duplicada "para hoje"; o diretor pede um relatório "para quinta"; e o PO pede o ajuste de cor do botão "urgente".'],
            visual: {
              type: 'table',
              columns: ['Pedido', 'Quem', 'Prazo dito'],
              rows: [['Bug de cobrança', 'suporte', 'hoje'], ['Relatório', 'diretor', 'quinta'], ['Botão', 'PO', 'urgente']],
            },
            choices: [
              ch('Começar pelo pedido do diretor, o mais alto na hierarquia', 'fim-ruim', 0, 'Hierarquia não é critério. O bug mexe com dinheiro de clientes e o custo de esperar é maior.'),
              ch('Levantar impacto, prazo real e custo de atrasar de cada pedido', 'ordem', 3, 'Critérios antes de escolher evitam priorizar por quem gritou mais.'),
              ch('Tocar os três ao mesmo tempo para não deixar ninguém de fora', 'fim-ruim', 0, 'Dividir atenção entre três coisas urgentes costuma entregar três coisas atrasadas e mal feitas.'),
            ],
          },
          ordem: {
            text: ['A matriz mostra: bug de cobrança (alto impacto, hoje), relatório (médio, quinta), botão (baixo, sem data).'],
            choices: [
              ch('Publicar no canal a ordem bug, relatório, botão, com o critério', 'comunicar', 3, 'Você tem uma ordem defensável e a leva a todos com critério, não opinião.'),
              ch('Decidir sozinho, em silêncio, e começar pelo bug', 'comunicar', 1, 'A ordem está certa, mas decidir em silêncio deixa o diretor e o PO descobrirem sozinhos que escorregaram.'),
            ],
          },
          comunicar: {
            speaker: 'Diretor',
            text: ['O diretor descobre que o relatório ficou para quinta e reage: "O meu relatório precisa sair na quarta, não na quinta. Faz primeiro."'],
            choices: [
              ch('Ceder na hora e mudar a ordem sem comentar com ninguém', 'fim-ruim', 1, 'Evita o atrito, mas esconde o custo: o bug de cobrança escorrega e clientes seguem cobrados em dobro. Se explodir, a culpa cai em você.'),
              ch('Recusar: "a ordem já está definida, não muda"', 'fim-ruim', 0, 'Inflexibilidade sem argumento queima a relação com o diretor e ignora que ele pode ter informação nova.'),
              ch('"Posso, mas o bug de cobrança vai para quinta. Você aprova esse custo?"', 'decisao', 3, 'Você devolve a decisão ao dono da prioridade, com o custo à vista, em vez de discutir ou ceder em silêncio.'),
            ],
          },
          decisao: {
            speaker: 'Diretor',
            text: ['O diretor pensa e diz: "Cobrança duplicada? Isso é grave. Faz o bug primeiro, e o relatório sai quarta à tarde, só com os números essenciais."'],
            choices: [
              ch('Prometer o relatório completo na quarta, mesmo sem tempo', 'fim-medio', 1, 'Aceitou além do combinado sem nova estimativa, e o risco de atraso ou erro cresce.'),
              ch('Registrar o escopo reduzido e avisar o PO da nova data do botão', 'fim-bom', 3, 'Fecha o ciclo: todos sabem o que vão receber e quando, e a troca fica visível.'),
            ],
          },
          'fim-bom': { text: ['O bug sai hoje, o relatório essencial sai na quarta e o botão fica para a semana seguinte. Ninguém foi pego de surpresa.'], ending: { title: 'Prioridade visível, três clientes satisfeitos', tone: 'ok', text: 'Critério, transparência e devolução da decisão a quem decide resolveram o conflito.' } },
          'fim-medio': { text: ['Tudo foi entregue, mas com atraso no botão e erros no relatório. A semana foi tensa.'], ending: { title: 'Entregou, mas no limite', tone: 'warn', text: 'Faltou alinhar o escopo reduzido e comunicar a troca por escrito.' } },
          'fim-ruim': { text: ['Os três pedidos atrasam ou um cliente sofre as consequências. O chefe que ficou por último reclama no corredor.'], ending: { title: 'Prioridade pelo critério errado', tone: 'bad', text: 'Sem critério e sem transparência, a prioridade vira briga de poder.' } },
        },
        explanation: 'Use critérios (impacto, prazo real, custo de esperar), mostre a troca a todos e devolva a decisão ao dono da prioridade quando houver conflito.',
      },
      {
        type: 'cenario',
        prompt: 'Sexta, 17h40: o deploy com migração',
        start: 'pedido',
        passPoints: 9,
        nodes: {
          pedido: {
            speaker: 'Gerente',
            text: ['Sexta, 17h40. O gerente: "Preciso que essa correção suba hoje. O cliente está esperando." A mudança inclui uma migração de banco. O plantão está saindo.'],
            visual: { type: 'metrics', tiles: [{ label: 'Hora', value: '17h40', tone: 'warn' }, { label: 'Plantão', value: 'saindo', tone: 'bad' }, { label: 'Rollback', value: 'não testado', tone: 'bad' }] },
            choices: [
              ch('Respirar e fazer as três perguntas antes de responder', 'perguntas', 3, 'Três perguntas devolvem a clareza e embasam a decisão em vez de reagir à pressão.'),
              ch('Subir logo, para tirar o assunto da frente', 'fim-ruim', 0, 'Migração, sem plantão e sem rollback testado é a receita de um fim de semana de incidente.'),
              ch('Recusar sem explicar nada: "hoje não dá"', 'fim-medio', 1, 'Evita o risco, mas sem explicação o gerente fica sem alternativa e ainda pode forçar outra pessoa a subir.'),
            ],
          },
          perguntas: {
            text: ['As respostas: se não subir, o cliente espera até segunda (desconforto, sem dano). Se subir agora, a migração pode falhar sem rollback testado. Plantão: saindo.'],
            choices: [
              ch('Subir só a parte sem migração, sem contar que falta o resto', 'fim-ruim', 0, 'Subir parcialmente sem contar cria um estado inconsistente que ninguém conhece. Esconder o risco o agrava.'),
              ch('Dizer "hoje não sobe" com o risco, um workaround e deploy segunda 9h', 'gerente', 3, 'Risco nomeado, alternativa e data: decisão firme e cooperativa.'),
              ch('Devolver a decisão ao gerente, sem explicar o risco', 'gerente', 1, 'Devolver sem dados deixa o gerente decidir no escuro. A decisão dele precisa de risco e alternativa.'),
            ],
          },
          gerente: {
            speaker: 'Gerente',
            text: ['O gerente responde: "O cliente vai reclamar. Eu assumo o risco, sobe."'],
            choices: [
              ch('Manter a recusa e encerrar a conversa por ali mesmo', 'fim-medio', 1, 'Firme, mas sem espaço para um acordo seguro. Oferecer o caminho com aval escrito, plantão e rollback testado resolve melhor.'),
              ch('Subir sem o plantão, "já que ele assumiu o risco"', 'fim-ruim', 0, 'A responsabilidade formal é dele, mas o checkout e o seu fim de semana ainda estão em jogo.'),
              ch('Pedir o aval por escrito, chamar o plantão e testar o rollback antes', 'subida', 3, 'Se o risco é assumido, que seja às claras: por escrito, com plantão e um plano de volta testado, não só esperado.'),
            ],
          },
          subida: {
            text: ['Com o plantão de volta e o rollback testado em staging, o deploy sobe às 20h, atrás de flag. A migração roda sem problemas e a flag é ligada gradualmente.'],
            choices: [
              ch('Dar o assunto por encerrado, sem avisar mais ninguém', 'fim-medio', 1, 'Funcionou, mas o resto do time não sabe que houve um deploy de risco com migração. Se algo aparecer no fim de semana, quem atender começa no escuro.'),
              ch('Avisar o time, monitorar e registrar a decisão e o aprendizado', 'fim-bom', 3, 'Comunicar e registrar fecha o ciclo e transforma a pressão em aprendizado do time.'),
            ],
          },
          'fim-bom': { text: ['O fim de semana corre sem incidentes e, na segunda, o time propõe combinar "sem deploy de risco às sextas sem plantão".'], ending: { title: 'Pressão sem pânico', tone: 'ok', text: 'Você usou três perguntas, ofereceu alternativa e, quando o risco foi assumido, o fez às claras.' } },
          'fim-medio': { text: ['Nada grave aconteceu, mas a decisão ficou frágil e sem registro.'], ending: { title: 'Passou, mas na sorte', tone: 'warn', text: 'Faltou comunicar, registrar ou oferecer um caminho seguro.' } },
          'fim-ruim': { text: ['A migração falha às 21h e o checkout cai no sábado. O time passa o fim de semana apagando incêndio.'], ending: { title: 'Fim de semana perdido', tone: 'bad', text: 'Ceder à pressão e esconder o risco custou caro ao cliente e ao time.' } },
        },
        explanation: 'Sob pressão: respire, faça as três perguntas, diga "hoje não" com alternativa e, se o risco for assumido, suba com plantão, flag e registro.',
      },
    ],
  },
};
