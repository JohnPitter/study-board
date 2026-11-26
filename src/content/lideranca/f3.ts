import type { FlowVisual, Phase } from '../types';

/** Mapa de quem influencia quem (lição 2). */
const influenciaFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'voce', label: 'Você (Staff)', kind: 'user', x: 14, y: 50 },
    { id: 'pag', label: 'Lead de Pagamentos', kind: 'user', x: 50, y: 22 },
    { id: 'dados', label: 'Lead de Dados', kind: 'user', x: 50, y: 78 },
    { id: 'dir', label: 'Diretora', kind: 'user', icon: 'landmark', x: 86, y: 50 },
  ],
  edges: [
    { from: 'voce', to: 'pag' },
    { from: 'voce', to: 'dados' },
    { from: 'pag', to: 'dir' },
    { from: 'dados', to: 'dir' },
  ],
  ...over,
});

/** Caminho de escalada (lição 3). */
const escaladaFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'voce', label: 'Você', kind: 'user', x: 10, y: 50 },
    { id: 'par', label: 'A outra pessoa', kind: 'user', x: 36, y: 50 },
    { id: 'ger', label: 'Gerentes', kind: 'user', x: 62, y: 50 },
    { id: 'dir', label: 'Diretoria', kind: 'user', icon: 'landmark', x: 88, y: 50 },
  ],
  edges: [
    { from: 'voce', to: 'par', label: '1º' },
    { from: 'par', to: 'ger', label: '2º' },
    { from: 'ger', to: 'dir', label: '3º' },
  ],
  ...over,
});

export const phase: Phase = {
  id: 'lideranca-f3',
  title: 'Influência sem autoridade',
  summary: 'Construir confiança, alinhar interesses e conseguir apoio para uma mudança quando você não manda em ninguém.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'lid-confianca-capital',
      title: 'Construir confiança e capital político',
      minutes: 11,
      level: 'Avançado',
      summary: 'Confiança é construída em pequenos depósitos; capital político é o saldo que você gasta quando precisa mudar algo.',
      objectives: [
        'Nomear os componentes da confiança e como erodem',
        'Fazer “depósitos” antes de pedir algo',
        'Escolher em quais batalhas gastar capital',
        'Evitar atos que queimam credibilidade',
      ],
      steps: [
        {
          title: 'Os primeiros trinta dias do Bruno',
          kind: 'problema',
          body: [
            'Bruno acabou de entrar como Staff numa empresa de logística. No primeiro mês, apresentou um plano para trocar a linguagem do backend, reorganizar os repositórios e abandonar o sistema de filas. Ele estava certo em dois dos três pontos.',
            'Mesmo assim, ninguém apoiou. O time pensou: “Quem é essa pessoa que acabou de chegar e já quer mudar tudo?”. O problema não foi o conteúdo; foi a **conta de confiança vazia**.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'O que Bruno fez',
              tone: 'coral',
              points: ['Chegou propondo mudanças grandes', 'Não perguntou o histórico das decisões', 'Criticou a arquitetura em público'],
            },
            right: {
              title: 'O que o time ouviu',
              tone: 'violet',
              points: ['“Você acha que nós erramos”', '“Você não conhece nossas restrições”', '“Quer aparecer”'],
            },
          },
        },
        {
          title: 'Do que a confiança é feita',
          kind: 'conceito',
          body: [
            'Confiança tem três ingredientes: **competência** (você sabe do que fala), **confiabilidade** (faz o que diz, no prazo) e **boa intenção** (as pessoas acreditam que você busca o bem do time, não só o seu). Os três precisam estar presentes; um forte não compensa a falta de outro.',
            'Competência rende respeito; confiabilidade e intenção rendem **vontade de seguir você**.',
          ],
          visual: {
            type: 'table',
            columns: ['Componente', 'Como se constrói', 'Como se perde'],
            rows: [
              ['Competência', 'resolver problemas reais; admitir o que não sabe', 'opinar sobre o que não estudou'],
              ['Confiabilidade', 'cumprir pequenos compromissos, avisar atrasos', 'prometer e esquecer; sumir'],
              ['Boa intenção', 'dar crédito, ajudar sem cobrar, abrir mão de vitórias', 'levar mérito, criticar em público'],
            ],
          },
        },
        {
          title: 'Depósitos e saques',
          kind: 'conceito',
          body: [
            'Pense em **capital político** como um saldo. Cada ajuda, cada promessa cumprida e cada crédito dado é um depósito. Cada pedido, cada discordância e cada mudança imposta é um saque. Quem só saca fica no negativo, e o primeiro pedido grande já é recusado.',
            'O erro típico de quem chega é pedir **antes** de depositar. Na prática: faça vários depósitos pequenos antes do primeiro saque relevante.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Autoridade vem do cargo. Influência vem do saldo. Quem não manda em ninguém depende inteiramente do saldo.' },
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'semanas',
            yLabel: 'saldo de confiança',
            series: [
              { name: 'Bruno', tone: 'coral', points: [[0, 5], [1, 4], [2, 2], [3, 0], [4, -2]] },
              { name: 'Depositar antes de pedir', tone: 'green', points: [[0, 5], [1, 7], [2, 9], [3, 12], [4, 9]] },
            ],
            markers: [{ x: 4, label: 'pedido grande' }],
          },
        },
        {
          title: 'Como fazer depósitos',
          kind: 'exemplo',
          body: [
            'Depósito é ajuda concreta, barata para você e útil para o outro: revisar um doc de verdade, resolver um bug incômodo, explicar um sistema que só você conhece, ou apresentar alguém. Tudo o que reduz o trabalho do outro.',
            'Veja uma mensagem de quem entra num time vizinho antes de qualquer pedido.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Oi, Letícia! Li o RFC de vocês sobre o\nnovo cálculo de frete.\n\nAchei duas coisas que podem poupar uma\nsemana: o arredondamento da tabela de\nCEP diverge do sistema fiscal, e eu\njá vi esse bug acontecer em 2024.\n\nSe quiser, mando o script de teste que\nusamos. Sem pressa e sem compromisso.',
            highlight: [4, 5, 6, 9],
            note: 'Valor concreto, sem pedir nada em troca.',
          },
        },
        {
          title: 'Dê crédito, admita erros',
          kind: 'conceito',
          body: [
            'Dois hábitos baratos rendem muito. **Dar crédito em público** (“a ideia foi da Carla”) faz as pessoas quererem trabalhar com você. **Admitir erros cedo** (“errei na estimativa, aqui está a nova”) faz as pessoas acreditarem no resto do que você diz.',
            'O oposto é caro: levar mérito de ideia alheia ou esconder erro que depois aparece destrói em semanas o que levou anos.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Queima capital',
              tone: 'coral',
              points: ['“Eu desenhei isso” (foi um esforço coletivo)', 'Esconder um erro até alguém achar', 'Criticar um colega para o chefe dele'],
            },
            right: {
              title: 'Gera capital',
              tone: 'green',
              points: ['“A Carla viu o problema; eu só escrevi”', '“Errei, aqui está o plano de correção”', 'Dar o feedback direto à pessoa'],
            },
          },
        },
        {
          title: 'Quando gastar capital',
          kind: 'conceito',
          body: [
            'Capital é finito. Gastar com tudo é como brigar por cada comentário de review. Reserve para o que realmente importa: riscos graves, decisões difíceis de reverter e mudanças que o time precisa fazer, mas ninguém quer puxar.',
            'Para o resto, ceda com elegância. A pessoa que cede nas coisas pequenas é ouvida nas grandes.',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'Gastar capital?', 'Por quê'],
            rows: [
              ['Estilo de código', 'não', 'barato de mudar depois'],
              ['Ferramenta de lint', 'não', 'reversível'],
              ['Risco de perda de dados', 'sim', 'irreversível e grave'],
              ['Contrato de 3 anos com fornecedor', 'sim', 'caro de desfazer'],
            ],
            highlightRows: [2, 3],
          },
        },
        {
          title: 'Quais atos geram capital?',
          kind: 'pratica',
          body: ['Marque tudo que, no longo prazo, aumenta seu saldo de confiança.'],
          check: {
            type: 'multi',
            prompt: 'Quais destes atos tendem a aumentar sua confiança no time?',
            options: [
              'Criticar em reunião aberta a decisão de um colega',
              'Cumprir um pequeno compromisso no prazo combinado',
              'Avisar cedo que vai atrasar uma entrega',
              'Propor uma mudança grande no primeiro mês sem ouvir o histórico',
              'Atribuir em público a ideia a quem a teve',
            ],
            answers: [1, 2, 4],
            explanation: 'Cumprir o combinado, dar crédito e avisar atrasos são depósitos. Criticar em público e propor mudanças sem contexto são saques, ainda mais grandes de quem tem saldo baixo.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Confiança = competência + confiabilidade + boa intenção. Capital político é o **saldo** de depósitos menos saques. Deposite antes de pedir, dê crédito, admita erros e gaste o saldo apenas no que importa.',
          ],
          callout: { label: 'REPARE', text: 'Quem chega com razão e sem saldo perde. A ordem importa: confiança primeiro, proposta depois.' },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'lid-alinhar-times',
      title: 'Alinhar times com interesses diferentes',
      minutes: 12,
      level: 'Avançado',
      summary: 'Mapear quem quer o quê, separar posição de interesse e pré-alinhar para que a reunião só confirme o que já está combinado.',
      objectives: [
        'Montar um mapa de stakeholders com interesse, medo e poder',
        'Distinguir posição de interesse',
        'Pré-alinhar em conversas individuais',
        'Escrever uma mensagem de pedido para um time vizinho',
      ],
      steps: [
        {
          title: 'API ou eventos?',
          kind: 'problema',
          body: [
            'Duas equipes precisam integrar o novo sistema de pedidos. O time de Pagamentos quer uma **API síncrona**, simples de depurar. O time de Dados quer **eventos**, que alimentam o que eles já fazem. Cada lead pediu à Priscila, Staff da área, que “desse a decisão técnica”.',
            'Priscila poderia escolher um lado e ganhar um aliado e um inimigo. Em vez disso, resolveu entender o que estava por baixo dos pedidos.',
          ],
          visual: influenciaFlow({ activeNodes: ['voce', 'pag', 'dados'], badges: [{ node: 'pag', text: 'quer API', tone: 'info' }, { node: 'dados', text: 'quer eventos', tone: 'info' }] }),
        },
        {
          title: 'Mapa de stakeholders',
          kind: 'conceito',
          body: [
            'Antes de conversar, desenhe o mapa: **quem** é afetado, o que **quer**, o que **teme** e quanto **poder** tem sobre a decisão. Isso evita surpresas (a pessoa que ninguém convidou e que vetará depois) e ajuda a escolher a ordem das conversas.',
            'Coloque nomes, não times. Times não decidem; pessoas, sim.',
          ],
          visual: {
            type: 'table',
            columns: ['Quem', 'Quer', 'Teme', 'Poder'],
            rows: [
              ['Lead de Pagamentos', 'simplicidade e depuração fácil', 'dependência de fila instável', 'alto'],
              ['Lead de Dados', 'dados em tempo real', 'perder o feed de pedidos', 'médio'],
              ['Diretora', 'entrega no trimestre', 'dois times brigando', 'decisora final'],
              ['SRE', 'poucas peças novas', 'nova fila para operar', 'veto prático'],
            ],
            highlightRows: [3],
            caption: 'O SRE tem poder de veto e ninguém o tinha chamado.',
          },
        },
        {
          title: 'Posição não é interesse',
          kind: 'conceito',
          body: [
            'A **posição** é o que a pessoa pede (“quero API”). O **interesse** é o motivo (“preciso depurar rápido quando um pagamento falha”). Dois times com posições opostas podem ter interesses compatíveis. Discutir posições gera disputa; discutir interesses gera opções.',
            'A pergunta que abre isso é simples: **“o que você quer evitar que aconteça?”**',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Negocie interesses, não posições. “API” e “eventos” são soluções; depuração fácil e dados em tempo real são necessidades.' },
          visual: {
            type: 'compare',
            left: {
              title: 'Posições',
              tone: 'coral',
              points: ['Pagamentos: “quero API síncrona”', 'Dados: “quero eventos”', 'Parecem incompatíveis'],
            },
            right: {
              title: 'Interesses',
              tone: 'green',
              points: ['Pagamentos: depurar falhas rápido', 'Dados: receber pedidos em tempo real', 'Compatíveis: API para pagar, evento publicado após o pedido'],
            },
          },
        },
        {
          title: 'Quem influencia quem',
          kind: 'conceito',
          body: [
            'Decisões raramente acontecem na reunião; elas acontecem **antes**, nos caminhos de influência. Entender que a diretora ouve o lead de Pagamentos e que o SRE é consultado pelos dois muda a ordem em que você conversa.',
            'Comece por quem tem **mais a perder** e **mais poder prático**, não por quem é mais simpático.',
          ],
          visual: influenciaFlow({ activeNodes: ['voce', 'pag', 'dados', 'dir'], activeEdges: ['voce>pag', 'voce>dados', 'pag>dir', 'dados>dir'] }),
        },
        {
          title: 'Perguntar antes de propor',
          kind: 'exemplo',
          body: [
            'Priscila agenda conversas individuais de 20 minutos. Ela não leva solução: leva perguntas. O roteiro abaixo funciona para quase qualquer alinhamento.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: '1. O que você precisa que seja verdade\n   daqui a 6 meses?\n2. O que você quer evitar a todo custo?\n3. Qual parte disso é inegociável?\n4. Onde você aceitaria ceder?\n5. Quem mais deveria estar nesta\n   conversa e ainda não está?',
            highlight: [3, 4],
            note: 'As perguntas 2 e 3 revelam o interesse real.',
          },
        },
        {
          title: 'Pré-alinhar e propor um pacote',
          kind: 'conceito',
          body: [
            'Com as conversas feitas, Priscila monta uma proposta que **atende ao interesse de cada lado**: uma API síncrona para o fluxo de pagamento e um evento publicado depois que o pedido é confirmado. Ela volta a cada pessoa com a versão e ouve ajustes **antes** da reunião.',
            'Resultado: na reunião, ninguém é surpreendido. A reunião só **confirma**. Quem chega a uma reunião sem pré-alinhar usa o tempo para descobrir objeções, no pior momento.',
          ],
          visual: {
            type: 'table',
            columns: ['Interesse', 'Quem', 'Como o pacote atende'],
            rows: [
              ['Depuração rápida', 'Pagamentos', 'chamada síncrona, com rastreio'],
              ['Dados em tempo real', 'Dados', 'evento publicado após o pedido'],
              ['Poucas peças novas', 'SRE', 'reusar a fila que já existe'],
              ['Entrega no trimestre', 'Diretora', 'escopo mínimo de 6 semanas'],
            ],
          },
        },
        {
          title: 'Peça algo ao time vizinho',
          kind: 'pratica',
          body: ['Escreva uma mensagem que começa pelo interesse do outro lado.'],
          check: {
            type: 'aberta',
            context: [
              'Você precisa que o time de Antifraude exponha um campo novo na API deles (o motivo da recusa) até o fim do mês. Eles têm a fila cheia e já recusaram dois pedidos seus.',
              'O que está em jogo: sem o campo, o suporte não consegue explicar ao cliente por que o pagamento foi recusado. São 700 chamados por mês. Você pode oferecer: escrever o código da mudança e os testes, se eles revisarem.',
            ],
            prompt: 'Escreva a mensagem para o lead de Antifraude.',
            minChars: 250,
            placeholder: 'Oi, Rafael! …',
            rubric: [
              { criterion: 'Menciona um interesse do time deles (carga, risco, prioridade) antes de pedir' },
              { criterion: 'Descreve o pedido de forma específica e com prazo' },
              { criterion: 'Oferece algo concreto para reduzir o esforço deles', hint: 'Ex.: escrever o código, testes, documentação.' },
              { criterion: 'Explica o impacto do pedido com um número' },
              { criterion: 'Abre espaço para uma alternativa ou um “não” sem constrangimento' },
            ],
            modelAnswer: [
              'Oi, Rafael! Sei que a fila de vocês está cheia e que já pedimos coisas demais ultimamente. Queria propor algo que custa pouco para o seu time.',
              'Hoje o suporte recebe cerca de 700 chamados por mês de clientes que não sabem por que o pagamento foi recusado. Se a API de vocês devolvesse o motivo da recusa, a gente resolve isso no nosso lado. Eu posso escrever a mudança e os testes e só pedir 30 minutos de revisão de vocês até o fim do mês.',
              'Se não der agora, tudo bem. Podemos conversar sobre outra data ou outra forma, como um relatório diário. Qual é a melhor saída para vocês?',
            ],
            explanation: 'A mensagem reconhece a carga do outro time, traz um número que justifica, reduz o esforço pedido e deixa uma saída honrosa. Pedir sem oferecer nada, de novo, é mais um saque.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Mapeie pessoas, não times. Pergunte pelos **interesses**, desenhe um pacote que atenda a cada um e **pré-alinhe** antes da reunião. A reunião é para confirmar, não para descobrir.',
          ],
          visual: influenciaFlow({ activeEdges: ['voce>pag', 'voce>dados'] }),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'lid-discordar-escalar',
      title: 'Discordar e se comprometer; escalar do jeito certo',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como discordar com dados e em privado, apoiar a decisão final e escalar um problema sem trair ninguém.',
      objectives: [
        'Discordar com dados, em privado primeiro',
        'Explicar o que “discordar e se comprometer” significa e não significa',
        'Decidir quando escalar',
        'Escalar avisando antes, com fatos e opções',
      ],
      steps: [
        {
          title: 'Seis semanas, sem teste de carga',
          kind: 'problema',
          body: [
            'O diretor Sérgio anunciou: o novo checkout vai ao ar em seis semanas, sem teste de carga, por causa de um contrato com um grande varejista. Lucas, Staff do time, achou arriscado. Disse isso, de forma ríspida, na reunião geral.',
            'O resultado: Sérgio se sentiu desafiado em público, o time ficou desconfortável, e a discordância virou questão pessoal. O problema técnico (risco de lentidão) ficou em segundo plano.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Discordância mal conduzida',
              tone: 'coral',
              points: ['Em público, sem aviso', 'Opinião, sem dados', 'Tom de “você está errado”'],
            },
            right: {
              title: 'Discordância bem conduzida',
              tone: 'green',
              points: ['Em particular, antes da decisão final', 'Dados e risco concreto', 'Alternativa para o mesmo objetivo'],
            },
          },
        },
        {
          title: 'Como discordar',
          kind: 'conceito',
          body: [
            'Boa discordância tem quatro marcas: acontece **em privado primeiro**, traz **dados**, reconhece o **objetivo** da outra pessoa e oferece uma **alternativa**. A pergunta por trás é “como atingimos o seu objetivo com menos risco?”, e não “você está errado”.',
            'Discorde **uma vez, bem**. Repetir o mesmo argumento em todas as reuniões não é persistência; é desgaste.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Sérgio, entendo que o prazo do contrato\né firme e quero ajudar a cumprir.\n\nMeu receio: sem teste de carga, o risco\nde lentidão no pico sobe de 5% p/ 25%,\npelos dois últimos lançamentos.\n\nProposta: 3 dias de teste mínimo e uma\nflag para voltar à versão antiga.\nIsso mantém o prazo. Podemos ver?',
            highlight: [1, 4, 5, 8, 9],
            note: 'Objetivo dele, dado, alternativa que cabe no prazo.',
          },
        },
        {
          title: 'Discordar e se comprometer',
          kind: 'conceito',
          body: [
            'Depois que você foi ouvido e a decisão foi tomada, existe uma regra de maturidade: **discordar e se comprometer**. Significa executar a decisão de verdade, sem sabotar e sem dizer “eu avisei”, mesmo achando que há uma opção melhor.',
            'Não significa mentir sobre sua opinião, nem calar sobre um **risco novo**. Se aparecerem fatos que a decisão não considerava, você traz de volta com os fatos.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Você pode discordar com intensidade e, depois da decisão, executar com lealdade. As duas coisas são compatíveis.' },
          visual: {
            type: 'compare',
            left: {
              title: 'É comprometer-se',
              tone: 'green',
              points: ['Executar a decisão com empenho', 'Registrar o risco aceito', 'Avisar se surgir um fato novo'],
            },
            right: {
              title: 'Não é',
              tone: 'coral',
              points: ['Cumprir de má vontade', 'Fingir que concordava', 'Aguardar o erro para dizer “eu avisei”'],
            },
          },
        },
        {
          title: 'Quando escalar',
          kind: 'conceito',
          body: [
            'Escalar é levar a decisão a quem tem mais autoridade. Não é traição; é uma ferramenta legítima, que precisa de critério. Escale quando houver **risco grave e irreversível**, **impasse que trava o trabalho** depois de você tentar resolver diretamente, ou **ética e segurança** em jogo.',
            'Não escale para vencer uma discussão técnica, nem como primeiro passo.',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'Escalar?', 'Antes disso'],
            rows: [
              ['Discordância de estilo ou preferência', 'não', 'ceder ou decidir rápido'],
              ['Impasse de 2 semanas trava a entrega', 'sim', 'tentar direto, em privado, 2 vezes'],
              ['Risco de perda de dados de clientes', 'sim, imediatamente', 'avisar o dono antes'],
              ['Você perdeu a discussão técnica', 'não', 'comprometer-se'],
            ],
            highlightRows: [1, 2],
          },
        },
        {
          title: 'Como escalar sem trair',
          kind: 'conceito',
          body: [
            'Regra de ouro: **a outra pessoa nunca deve saber da escalada por terceiros**. Avise: “não chegamos a um acordo e acho que isso precisa de uma decisão do Sérgio. Queria levar juntos, com a sua opção e a minha. Quer revisar o texto antes?”.',
            'Leve **fatos e opções**, não acusações. A decisão será tomada por alguém com menos contexto que você, então o texto precisa se sustentar sozinho.',
          ],
          visual: escaladaFlow({ activeNodes: ['voce', 'par'], activeEdges: ['voce>par'] }),
        },
        {
          title: 'Mensagem de escalada',
          kind: 'exemplo',
          body: [
            'Imagine que, antes de qualquer anúncio, Lucas e a Júlia, lead do checkout, discordassem sobre o teste de carga e já tivessem tentado resolver duas vezes. Este seria o texto que os dois levariam juntos ao Sérgio, que é quem decide. Ele só vai ao canal depois de a Júlia revisar.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'DECISÃO PEDIDA: lançamento do checkout\n\nContexto: contrato exige 15/05.\nOpção A: lançar sem teste de carga.\n  Risco: lentidão no pico, estimada em 25%.\nOpção B: 3 dias de teste mínimo + flag.\n  Risco: lentidão estimada em 8%.\n\nA Júlia e eu conversamos duas vezes\ne não chegamos a um acordo. Pedimos\nque o Sérgio decida até quinta.\n\nNós dois executamos o que for decidido.',
            highlight: [4, 6, 9, 10, 11, 13],
          },
        },
        {
          title: 'A decisão foi tomada. E agora?',
          kind: 'pratica',
          body: ['Simule as quatro decisões do Lucas depois do anúncio do Sérgio.'],
          check: {
            type: 'cenario',
            prompt: 'Discordar com firmeza e executar com lealdade',
            start: 'decisao',
            passPoints: 8,
            nodes: {
              decisao: {
                speaker: 'Sérgio, diretor',
                text: ['Em reunião geral, Sérgio anuncia: o checkout vai ao ar em 6 semanas, sem teste de carga, por causa do contrato. Você acha que isso é arriscado.'],
                visual: {
                  type: 'metrics',
                  tiles: [
                    { label: 'Prazo', value: 6, unit: 'semanas' },
                    { label: 'Risco de lentidão no pico', value: 25, unit: '%', tone: 'bad' },
                    { label: 'Com 3 dias de teste', value: 8, unit: '%', tone: 'ok' },
                  ],
                },
                choices: [
                  { label: 'Levantar a mão na reunião e apontar o risco ali mesmo, na frente de todos', next: 'dados', points: 1, feedback: 'Discordar em público põe o Sérgio na defensiva e faz o debate virar teste de força. Seu ponto até chega, mas a um custo alto.' },
                  { label: 'Pedir 15 minutos a sós com o Sérgio, com os dados e uma alternativa no prazo', next: 'dados', points: 3, feedback: 'Privado, com dados e alternativa, preserva a relação e aumenta a chance de mudar a decisão.' },
                  { label: 'Não contrariar o diretor em público e desabafar depois com os colegas do time', next: 'fim-ruim', points: 0, feedback: 'Reclamar nos bastidores corrói a confiança do time na decisão e em você, e o Sérgio nem chega a ouvir o argumento.' },
                ],
              },
              dados: {
                speaker: 'Sérgio, diretor',
                text: ['Sérgio ouviu, reconhece o risco, mas mantém o prazo: “O contrato é inegociável. Eu aceito o risco.”'],
                choices: [
                  { label: 'Aceitar, propor teste mínimo de 3 dias mais uma flag e registrar o risco aceito', next: 'compromisso', points: 3, feedback: 'Você aceita a decisão e reduz o risco sem mexer no prazo. O registro protege todos: o risco foi dito e aceito.' },
                  { label: 'Levar o assunto à VP ainda hoje, já que o risco para o cliente é alto', next: 'fim-ruim', points: 0, feedback: 'Escalar logo depois de uma decisão informada, sem fato novo, é tratar a divergência como luta. Isso destrói a relação.' },
                  { label: 'Aceitar a decisão e seguir, sem insistir em mais nada para não desgastar', next: 'compromisso', points: 1, feedback: 'Se comprometer é bom, mas você deixou de oferecer a mitigação barata que reduziria o risco.' },
                ],
              },
              compromisso: {
                speaker: 'Time',
                text: ['No canal do time, alguém pergunta: “Vocês concordam com essa decisão? Parece arriscado.”'],
                choices: [
                  { label: 'Dizer que você apontou o risco, que ele foi aceito e que você apoia e ajuda a mitigar', next: 'incidente', points: 3, feedback: 'Você é honesto sobre o risco e sobre a sua opinião, e leal à decisão. Isso ensina o time como se faz.' },
                  { label: 'Dizer que só está cumprindo ordem: a decisão foi do Sérgio, não sua', next: 'fim-ruim', points: 0, feedback: 'Isolar-se da decisão enfraquece o time e o Sérgio, e mostra que você não se compromete de fato. Dá para ser honesto sobre ter discordado e, ainda assim, assumir a execução.' },
                  { label: 'Não responder no canal, para não alimentar a discussão sobre a decisão', next: 'incidente', points: 1, feedback: 'O silêncio deixa o time sem direção. Um alinhamento curto, com honestidade, era o que faltava.' },
                ],
              },
              incidente: {
                speaker: 'Time',
                text: ['No pico, o checkout fica lento por 20 minutos, como se temia, até o time voltar à versão anterior.'],
                choices: [
                  { label: 'Estabilizar e, depois, apresentar os fatos e as lições, sem cobrar quem decidiu', next: 'fim-bom', points: 3, feedback: 'Você resolve primeiro e aprende depois, sem cobrar o troco. Isso aumenta seu saldo para a próxima discordância.' },
                  { label: 'Lembrar a todos no canal, com o print da conversa, que você tinha avisado do risco', next: 'fim-aviso', points: 0, feedback: 'Mesmo com razão, o “eu avisei” queima capital e faz a pessoa pensar duas vezes antes de ouvir você. O risco já estava registrado; o post-mortem trata do sistema, não de quem acertou.' },
                ],
              },
              'fim-bom': {
                text: ['A lentidão é contida. O Sérgio agradece e, no lançamento seguinte, pede o teste de carga por conta própria.'],
                ending: { title: 'Discordou e se comprometeu', text: 'Você executou com lealdade, tratou o incidente sem cobrar o troco e ganhou capital político.', tone: 'ok' },
              },
              'fim-aviso': {
                text: ['O incidente passa, mas o clima fica pesado. O Sérgio evita consultar você nas próximas decisões.'],
                ending: { title: 'Razão sem confiança', text: 'Você tinha razão e perdeu influência.', tone: 'warn' },
              },
              'fim-ruim': {
                text: ['A relação com o Sérgio azeda, o time fica dividido sobre a decisão e o lançamento vai ao ar sob desconfiança.'],
                ending: { title: 'Discordância virou conflito', text: 'Fora do canal certo, a divergência vira disputa pessoal e enfraquece a execução.', tone: 'bad' },
              },
            },
            explanation: 'Discorde em privado, com dados e alternativa; depois da decisão, execute com lealdade, registre o risco e, se ele se confirmar, trate o fato sem “eu avisei”.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Discorde **em privado, com dados e uma alternativa**. Depois de decidido, **comprometa-se**. Escale com critério e **avisando antes**, com fatos e opções. Quem faz isso é lido como alguém seguro para discordar de.',
          ],
          visual: escaladaFlow({ activeEdges: ['voce>par', 'par>ger', 'ger>dir'] }),
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: influência sem cargo',
    intro: 'Dez questões sobre confiança, alinhamento e discordância. Inclui duas respostas escritas e uma simulação com um colega cético.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Você acabou de entrar na empresa e tem uma proposta grande de mudança. Qual é a melhor sequência?',
        options: [
          'Apresentar a proposta imediatamente, enquanto o olhar de quem chega ainda é novo',
          'Conseguir o apoio da diretoria primeiro e comunicar o time depois',
          'Esperar alguns meses sem opinar, até conhecer bem todos os sistemas',
          'Ouvir o histórico, ajudar em problemas concretos e só então propor',
        ],
        answer: 3,
        explanation: 'Sem saldo de confiança, a proposta é lida como ataque ao que existe. Ouvir e ajudar antes de pedir é o depósito que sustenta a proposta depois.',
      },
      {
        type: 'mcq',
        prompt: 'Qual par é um exemplo de posição e interesse, nessa ordem?',
        options: [
          '“Quero eventos” e “quero receber pedidos em tempo real”',
          '“Quero receber pedidos em tempo real” e “quero eventos”',
          '“Quero API síncrona” e “quero eventos”',
          '“Preciso depurar falhas rápido” e “não quero perder o feed”',
        ],
        answer: 0,
        explanation: 'Posição é o que a pessoa pede (eventos); interesse é a necessidade por baixo (tempo real). A segunda opção inverte a ordem, a terceira são duas posições e a quarta, dois interesses. Negociar o interesse abre mais opções do que defender a posição.',
      },
      {
        type: 'mcq',
        prompt: 'Qual destes comportamentos mais consome capital político?',
        options: [
          'Pedir ajuda a um colega de outro time num problema difícil',
          'Criticar a decisão de um colega diante do gestor dele, sem avisar',
          'Reconhecer em público que errou numa estimativa importante',
          'Recusar uma tarefa fora do seu escopo, explicando o motivo',
        ],
        answer: 1,
        explanation: 'Criticar pelas costas ou em público, sem dar chance de resposta, quebra a boa intenção percebida. As outras opções são neutras ou até geram confiança.',
      },
      {
        type: 'multi',
        prompt: 'Quais situações justificam escalar o assunto para os gerentes?',
        options: [
          'Você perdeu uma discussão sobre a escolha de uma biblioteca',
          'Risco de perda de dados de clientes que o dono se recusa a tratar',
          'Impasse de duas semanas que trava a entrega, após tentar resolver diretamente',
          'Uma falha de segurança que você já apontou ao dono e ele não quer tratar',
        ],
        answers: [1, 2, 3],
        explanation: 'Risco grave, impasse que trava o trabalho depois de tentativa direta e segurança são razões legítimas. Perder uma discussão técnica não é: o caminho é comprometer-se.',
      },
      {
        type: 'order',
        prompt: 'Ordene os passos de uma escalada bem feita.',
        items: [
          'Tentar resolver direto com a outra pessoa',
          'Escrever um texto com os fatos e as opções dos dois lados',
          'Avisar a pessoa que vai escalar e oferecer que ela revise o texto',
          'Pedir a decisão a quem tem autoridade',
          'Executar a decisão com lealdade',
        ],
        explanation: 'Primeiro tente resolver direto; sem acordo, escreva os fatos e as duas opções; avise a pessoa e deixe que ela revise o texto (para isso ele precisa existir), para não haver surpresa; peça a decisão; e execute o que foi decidido, mesmo se perder.',
      },
      {
        type: 'mcq',
        prompt: 'Qual frase descreve melhor “discordar e se comprometer”?',
        options: [
          'Dizer que concorda, mesmo sem concordar, para o time seguir unido',
          'Executar só o mínimo e esperar o erro aparecer para provar seu ponto',
          'Parar de falar de riscos depois da decisão, inclusive de riscos novos',
          'Manter a opinião, executar com empenho e registrar o risco aceito',
        ],
        answer: 3,
        explanation: 'Comprometer-se é executar de verdade, sem sabotar, sem fingir concordância e sem esconder fato novo. Fingir que concorda é desonesto, executar o mínimo esperando o erro é sabotagem passiva e calar sobre risco novo é omissão.',
      },
      {
        type: 'aberta',
        context: [
          'Você é Staff e vai criticar o design de um colega, Tiago, que está desenhando o novo serviço de estoque. Você acha que o desenho sincroniza demais os serviços e vai gerar lentidão em cascata (viu isso acontecer no último ano). Tiago é sensível a críticas e o design vai a revisão na quinta.',
        ],
        prompt: 'Escreva a mensagem privada que você manda ao Tiago antes da revisão.',
        minChars: 250,
        placeholder: 'Oi, Tiago! …',
        rubric: [
          { criterion: 'Reconhece algo que está bom no design, de forma específica' },
          { criterion: 'Apresenta a preocupação com um fato ou exemplo concreto' },
          { criterion: 'Propõe uma alternativa ou pergunta que mantém o objetivo dele' },
          { criterion: 'Oferece conversar antes da revisão e deixa claro que a decisão final é dele ou do grupo' },
        ],
        modelAnswer: [
          'Oi, Tiago! Li o design do serviço de estoque e gostei muito de como você separou o cálculo de reserva do cálculo de saldo. Isso vai facilitar os testes.',
          'Tenho uma preocupação e queria falar antes da revisão de quinta: a chamada síncrona do serviço de pedidos ao de estoque, em cada item, me lembrou o problema do ano passado, quando a lentidão do estoque derrubou o checkout por 40 minutos. Será que uma reserva assíncrona, com confirmação depois, mantém seu objetivo sem esse risco?',
          'Posso passar aí amanhã e a gente olha junto? Você conhece o domínio melhor do que eu: a decisão do desenho é sua, e se eu estiver exagerando, me diga.',
        ],
        explanation: 'Um feedback eficaz parte do que está bom, traz um fato concreto, oferece alternativa para o mesmo objetivo e abre conversa. Em privado, antes da revisão, o Tiago tem tempo para pensar sem estar na defensiva.',
      },
      {
        type: 'aberta',
        context: [
          'Seu time quer mudar o formato do evento “pedido criado”, o que obriga o time de Dados a ajustar três pipelines. O lead de Dados, Marcos, tem a agenda cheia e acha que o seu time “só joga trabalho para os outros”.',
        ],
        prompt: 'Escreva as perguntas (3 a 5) que você faria ao Marcos numa conversa de alinhamento, com uma frase explicando por que cada uma importa.',
        minChars: 250,
        placeholder: '1) … (porque …)',
        rubric: [
          { criterion: 'Pergunta o que o time dele precisa que seja verdade (interesse)' },
          { criterion: 'Pergunta o que ele quer evitar ou teme' },
          { criterion: 'Pergunta o que é inegociável e onde há flexibilidade' },
          { criterion: 'As perguntas são abertas e não carregam uma solução embutida' },
        ],
        modelAnswer: [
          '1) O que o seu time precisa que continue funcionando nos próximos seis meses? Isso mostra o que é essencial para vocês.',
          '2) O que você quer evitar com uma mudança no evento? Isso revela o medo real: retrabalho, risco de quebrar relatório ou perda de dados.',
          '3) Qual parte da mudança é inegociável e onde vocês aceitariam ceder? Isso mostra o espaço de acordo.',
          '4) Que ajuda do meu time reduziria o custo da mudança para vocês? Isso mostra que não queremos só jogar trabalho para o seu time e abre espaço para ele propor o formato da ajuda.',
        ],
        explanation: 'Perguntas abertas sobre necessidade, medo e flexibilidade levam a interesses, não a posições. Oferecer ajuda desmonta a ideia de que você só joga trabalho para os outros.',
      },
      {
        type: 'cenario',
        prompt: 'Conseguir apoio para mudar o contrato do evento',
        start: 'inicio',
        passPoints: 9,
        nodes: {
          inicio: {
            speaker: 'Gerente (Camila)',
            text: [
              'Você precisa que o time de Dados mude um contrato de evento até o fim do trimestre, e eles não têm folga. Camila, sua gerente, sugere: “Quer que eu peça ao diretor dele para priorizar?”.',
            ],
            visual: {
              type: 'table',
              columns: ['Quem', 'Interesse', 'Posição hoje'],
              rows: [
                ['Você', 'evento novo no trimestre', 'pede mudança'],
                ['Marcos (Dados)', 'estabilidade dos pipelines', 'sem folga'],
                ['Camila (gerente)', 'entrega do trimestre', 'quer ajudar'],
              ],
            },
            choices: [
              { label: 'Aceitar a oferta da Camila: o trimestre é curto e o diretor decide rápido', next: 'fim-ruim', points: 0, feedback: 'Escalar de cara por cima do Marcos torna o time dele inimigo e queima o saldo para futuros pedidos. Pode até funcionar uma vez.' },
              { label: 'Agradecer e dizer que antes vai conversar com o Marcos sobre a restrição dele', next: 'conversa', points: 3, feedback: 'Tentar direto e entender o interesse vem antes de escalar, e você ainda ganha informação para uma proposta melhor.' },
              { label: 'Mandar ao Marcos um e-mail formal com o pedido, o prazo e a gerente em cópia', next: 'conversa', points: 1, feedback: 'E-mail formal, com a gerente em cópia e sem conversa, vira mais um pedido na fila e soa como pressão. O Marcos precisa ser ouvido, não notificado.' },
            ],
          },
          conversa: {
            speaker: 'Marcos (Dados)',
            text: [
              'Marcos explica: não é o prazo, é que mudar o campo obriga a reprocessar três pipelines de relatório que a diretoria usa toda segunda. Ele não quer quebrar isso.',
            ],
            choices: [
              { label: 'Propor publicar os dois formatos por 2 meses e ajudar a migrar os pipelines dele', next: 'ceticismo', points: 3, feedback: 'Atende ao interesse dele (não quebrar relatórios), reduz o risco e oferece ajuda concreta. É o pacote que desfaz o impasse.' },
              { label: 'Lembrar que a mudança é prioridade da empresa e que o time dele precisa se adaptar', next: 'fim-ruim', points: 0, feedback: 'Impor com base na prioridade transforma o interesse legítimo dele em resistência.' },
              { label: 'Pedir que ele proponha a solução que preferir e avise quando tiver uma data', next: 'ceticismo', points: 1, feedback: 'Devolver o problema sem proposta atrasa e soa como transferência de trabalho. Dias depois, ele volta com a ideia de manter os dois formatos, mas o tempo já se foi.' },
            ],
          },
          ceticismo: {
            speaker: 'Colega sênior cético (Valter)',
            text: [
              'Fica combinado publicar o evento nos dois formatos por 2 meses, para não quebrar os relatórios. Valter, do seu time, comenta: “Manter dois formatos é gambiarra. Vai virar legado e ninguém desliga. Melhor fazer a mudança de uma vez.”',
            ],
            choices: [
              { label: 'Concordar com o risco e propor data de desligamento do formato antigo, com dono', next: 'alinhado', points: 3, feedback: 'Você reconhece o custo real da proposta e o limita com data e dono. Isso converte o cético em aliado.' },
              { label: 'Responder que é a única forma de o time de Dados aceitar a mudança no prazo', next: 'alinhado', points: 1, feedback: 'Tecnicamente verdadeiro, mas deixa a preocupação dele sem resposta e a gambiarra sem fim.' },
              { label: 'Seguir sem responder, já que o acordo com o Marcos está fechado e o tempo é curto', next: 'fim-aviso', points: 0, feedback: 'Ignorar o cético faz a objeção reaparecer na reunião de decisão, no pior momento.' },
            ],
          },
          alinhado: {
            speaker: 'Camila',
            text: ['Você tem o pacote fechado com o Marcos e o Valter. Camila pergunta: “Posso levar isso ao diretor como está combinado?”.'],
            choices: [
              { label: 'Sim, depois de mandar o resumo final ao Marcos e ao Valter para confirmarem', next: 'fim-bom', points: 3, feedback: 'Pré-alinhar o resumo evita surpresa e dá ao diretor uma decisão que ninguém vai contestar.' },
              { label: 'Sim, pode levar hoje mesmo, já que os dois concordaram na conversa', next: 'fim-aviso', points: 1, feedback: 'Acordo falado guarda detalhes diferentes na cabeça de cada um. Se algum divergir do que o diretor ouvir, você perde a confiança construída até aqui.' },
            ],
          },
          'fim-bom': {
            text: ['O diretor aprova em cinco minutos e o formato novo entra em duas fases, sem quebrar os relatórios de segunda.'],
            ending: { title: 'Alinhamento completo', text: 'Interesse do outro time atendido e decisão levada ao diretor sem surpresa.', tone: 'ok' },
          },
          'fim-aviso': {
            text: ['A mudança sai, mas com ruído: alguém reabre um ponto e o desligamento do formato antigo atrasa.'],
            ending: { title: 'Funcionou, com atrito', text: 'Faltou fechar uma ponta: ouvir uma objeção ou reconfirmar o acordo.', tone: 'warn' },
          },
          'fim-ruim': {
            text: ['O time de Dados passa a evitar seus pedidos, e a mudança atrasa dois trimestres.'],
            ending: { title: 'Impor e queimar capital', text: 'Escalar ou impor sem ouvir o interesse do outro lado destrói o saldo de confiança.', tone: 'bad' },
          },
        },
        explanation: 'O caminho forte é entender o interesse do outro time, oferecer um pacote que o proteja, responder à objeção do cético com um limite claro e pré-alinhar o resumo antes de levar à decisão.',
      },
      {
        type: 'mcq',
        prompt: 'Você escalou um impasse para a diretoria. Qual atitude evita a quebra de confiança com a outra pessoa?',
        options: [
          'Enviar o pedido de decisão sem avisá-la, para ganhar tempo',
          'Escalar apenas numa conversa verbal, para não deixar rastro',
          'Avisar antes que vai escalar e oferecer que ela revise o texto',
          'Pedir ao seu gerente que escale em seu nome, sem expor você',
        ],
        answer: 2,
        explanation: 'Quem descobre a escalada por terceiros se sente traído. Avisar e abrir o texto à revisão mostra que você está atrás da decisão, não de uma vitória.',
      },
    ],
  },
};
