import type { Phase } from '../types';

export const phase: Phase = {
  id: 'lideranca-f1',
  title: 'Escrita técnica (design docs e RFCs)',
  summary: 'Escrever para pensar e para decidir: estrutura de um design doc, RFCs que recebem boas críticas e como conduzir a revisão.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'lid-design-doc-lido',
      title: 'Design doc que é lido',
      minutes: 12,
      level: 'Avançado',
      summary: 'Problema, objetivos e não-objetivos, alternativas e riscos: a estrutura que faz um design doc ser lido, criticado e usado.',
      objectives: [
        'Abrir o doc pelo problema, não pela solução',
        'Separar objetivos de não-objetivos',
        'Apresentar alternativas reais com prós e contras',
        'Listar riscos com probabilidade, impacto e mitigação',
      ],
      steps: [
        {
          title: 'O doc de 14 páginas',
          kind: 'problema',
          body: [
            'Marina é Staff numa empresa de pagamentos. Ela passou duas semanas escrevendo o design doc da migração do serviço de notificações: 14 páginas, diagramas lindos, três tabelas de latência. Publicou na segunda e pediu revisão.',
            'Na sexta, havia dois comentários: um “LGTM” e um “ficou bonito”. Dois meses depois, a migração quebrou o envio de comprovantes de Pix, e alguém perguntou: “isso não estava no doc?”. Estava, na página 11, escondido num parágrafo.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Páginas', value: 14, tone: 'warn' },
              { label: 'Leitura', value: 40, unit: 'min', tone: 'warn' },
              { label: 'Comentários', value: 2, tone: 'bad' },
              { label: 'Decisões mudadas pela revisão', value: 0, tone: 'bad' },
            ],
          },
        },
        {
          title: 'Escreva para quem decide e para quem critica',
          kind: 'conceito',
          body: [
            'Um design doc existe para **gerar boas decisões e boas críticas**, não para provar que você trabalhou. Quem lê tem pouco tempo e pouco contexto. Se o doc não diz logo qual é o problema, a pessoa só consegue elogiar o formato.',
            'A regra prática: quem ler **só a primeira página** deve saber qual problema existe, o que você propõe, o que custa e que decisão você pede.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Um doc é lido pela abertura. O que você quer que as pessoas critiquem precisa estar nela.' },
          visual: {
            type: 'compare',
            left: {
              title: 'Abertura que afasta',
              tone: 'coral',
              points: ['“Este documento descreve a arquitetura…”', 'Começa pela solução e pelos diagramas', 'Contexto histórico de 3 parágrafos', 'Ninguém sabe o que revisar'],
            },
            right: {
              title: 'Abertura que convida',
              tone: 'green',
              points: ['O problema com um número', 'A proposta em duas frases', 'O que muda e o que custa', 'A decisão e o prazo que você pede'],
            },
          },
        },
        {
          title: 'Problema e contexto em cinco linhas',
          kind: 'exemplo',
          body: [
            'Veja como a Marina poderia ter aberto o doc. Repare que cada linha responde a uma pergunta do leitor: o que dói, quanto dói, por que agora, o que você propõe e o que quer de mim.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'DESIGN DOC: notificações v2\nDono: Marina  |  Decide: Paulo (Eng.)\nPrazo para comentários: 12/03\n\nPROBLEMA\n3% das notificações de Pix falham\nsem retentativa; o suporte recebe 400\nchamados/mês por isso.\n\nPROPOSTA\nTrocar o envio síncrono por uma fila\ncom retentativa e idempotência.\n\nPEDIDO\nAprovar a proposta e o custo de\n6 semanas de 2 pessoas.',
            highlight: [5, 6, 7, 14, 15],
            note: 'Problema, proposta e pedido cabem em uma tela.',
          },
        },
        {
          title: 'Objetivos e não-objetivos',
          kind: 'conceito',
          body: [
            'Os **objetivos** dizem o que o projeto precisa entregar. Os **não-objetivos** dizem o que você escolheu **não** fazer, mesmo sendo tentador. Eles evitam que a revisão vire uma lista de “e se também…?” e protegem o prazo.',
            'Um bom não-objetivo é algo que alguém razoável poderia esperar. “Não vamos curar o câncer” não conta. “Não vamos migrar as notificações por SMS nesta fase” conta.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'OBJETIVOS\n- Reduzir falhas de entrega de 3% p/ 0,3%\n- Nenhuma notificação duplicada (Pix)\n- Latência p95 de envio abaixo de 2 s\n\nNÃO-OBJETIVOS\n- Migrar SMS e WhatsApp (fase 2)\n- Trocar o provedor de e-mail (não é a causa)\n- Mudar o formato dos templates\n  (a modelagem não impede isso depois)',
            highlight: [6, 7, 8, 9, 10],
            note: 'Cada não-objetivo explica o porquê entre parênteses.',
          },
        },
        {
          title: 'Alternativas de verdade',
          kind: 'conceito',
          body: [
            'A seção de alternativas não é enfeite. Ela mostra que você **considerou outras saídas** e permite que o revisor discorde com argumento. Inclua sempre a opção **“não fazer nada”** e a opção **mais simples** que ainda poderia funcionar.',
            'Uma alternativa de palha (“usar disquete”) só serve para fazer a escolhida parecer boa. Revisores experientes percebem e deixam de confiar no resto.',
          ],
          visual: {
            type: 'table',
            columns: ['Opção', 'Ganha', 'Custa'],
            rows: [
              ['Não fazer nada', 'zero esforço', '400 chamados/mês continuam'],
              ['Retentativa dentro do código atual', '1 semana de trabalho', 'não resolve duplicidade'],
              ['Fila com idempotência (proposta)', 'resolve falha e duplicidade', '6 semanas, nova peça operada'],
              ['Serviço gerenciado de terceiros', 'menos operação própria', 'custo mensal e dependência'],
            ],
            highlightRows: [2],
            caption: 'A opção simples e a de “não fazer” aparecem com custo real.',
          },
        },
        {
          title: 'Riscos que alguém vai ler',
          kind: 'conceito',
          body: [
            'Riscos escondidos viram surpresa em produção. Liste os que importam, com **probabilidade**, **impacto** e **o que você fará** a respeito. Três bons riscos valem mais que quinze genéricos.',
            'Um risco sem mitigação é só uma reclamação. Se você não tem mitigação, diga: “aceitamos este risco” e peça que alguém concorde por escrito.',
          ],
          visual: {
            type: 'table',
            columns: ['Risco', 'Prob.', 'Impacto', 'Mitigação'],
            rows: [
              ['Mensagem duplicada de Pix', 'média', 'alto', 'chave de idempotência + teste'],
              ['Fila acumula e atrasa envios', 'baixa', 'médio', 'alerta de idade da fila'],
              ['Time sem experiência operando fila', 'alta', 'médio', 'runbook e plantão pareado'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Reescreva a abertura',
          kind: 'pratica',
          body: [
            'Agora é com você. Pegue uma abertura que fala da solução e transforme em uma que convida à crítica.',
          ],
          check: {
            type: 'aberta',
            context: [
              'Abertura atual de um doc: “Este documento apresenta a arquitetura proposta para o novo serviço de relatórios, baseada em eventos e em um data lake, utilizando as melhores práticas do mercado.”',
              'Fatos: os relatórios financeiros demoram 9 minutos e derrubam o banco principal duas vezes por mês; a proposta é gerar relatórios de uma réplica de leitura, o que custa 3 semanas de 2 pessoas.',
            ],
            prompt: 'Reescreva a abertura em 4 a 6 linhas, no formato problema, proposta e pedido.',
            minChars: 200,
            placeholder: 'PROBLEMA: …\nPROPOSTA: …\nPEDIDO: …',
            rubric: [
              { criterion: 'Começa pelo problema, com pelo menos um número', hint: 'Ex.: 9 minutos, duas quedas por mês.' },
              { criterion: 'Resume a proposta em até duas frases, sem jargão decorativo', hint: 'Sem “melhores práticas do mercado”.' },
              { criterion: 'Informa o custo ou esforço da proposta' },
              { criterion: 'Termina com um pedido claro (decisão ou revisão específica)' },
            ],
            modelAnswer: [
              'PROBLEMA: os relatórios financeiros levam 9 minutos e, duas vezes por mês, derrubam o banco principal durante o fechamento.',
              'PROPOSTA: gerar os relatórios a partir de uma réplica de leitura, sem tocar no banco principal. Custo: 3 semanas de 2 pessoas.',
              'PEDIDO: aprovar a proposta até sexta e indicar quem do time financeiro valida os números dos relatórios.',
            ],
            explanation: 'A abertura boa deixa o leitor saber o que dói, o que muda, quanto custa e o que você quer dele. Tudo isso em segundos.',
          },
        },
        {
          title: 'Resumo: o esqueleto que é lido',
          kind: 'resumo',
          body: [
            'Doc que é lido tem **uma primeira página que se sustenta sozinha**, objetivos e não-objetivos explícitos, alternativas honestas e riscos com dono. O resto é anexo para quem quer detalhe.',
          ],
          callout: { label: 'REPARE', text: 'Se o revisor só responde “LGTM”, o problema pode estar no doc: ele não disse onde queria crítica.' },
          visual: {
            type: 'table',
            columns: ['Seção', 'Pergunta que responde', 'Tamanho'],
            rows: [
              ['Problema e contexto', 'Por que isso importa agora?', '5 linhas'],
              ['Objetivos e não-objetivos', 'O que entra e o que fica de fora?', '10 linhas'],
              ['Proposta', 'O que vamos fazer?', '1 a 2 telas'],
              ['Alternativas', 'O que mais consideramos?', 'tabela'],
              ['Riscos', 'O que pode dar errado?', 'tabela'],
              ['Pedido e prazo', 'O que preciso de você?', '2 linhas'],
            ],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'lid-rfc-comentarios',
      title: 'RFCs e como colher comentários sem travar',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como conduzir um RFC com decisor, prazo e perguntas dirigidas, triando comentários para decidir sem virar bate-papo infinito.',
      objectives: [
        'Definir dono, decisor e prazo no cabeçalho do RFC',
        'Pedir comentários dirigidos em vez de “alguém tem opinião?”',
        'Triar comentários em bloqueantes, sugestões e preferências',
        'Fechar o RFC com uma decisão registrada',
      ],
      steps: [
        {
          title: 'Três semanas, 40 comentários',
          kind: 'problema',
          body: [
            'Diego abriu um RFC para trocar a fila de mensagens da empresa. Em três semanas vieram 40 comentários. Metade discutia o nome de uma tabela; a outra metade repetia a mesma objeção de custo. Ninguém sabia quem decidia nem quando.',
            'Moral: **um RFC sem decisor e sem prazo vira fórum**. Comentar é fácil. Decidir exige alguém com nome e uma data.',
          ],
          visual: {
            type: 'timeline',
            unit: 'dias',
            total: 21,
            lanes: [
              { label: 'Rascunho', segments: [{ start: 0, end: 3, label: 'escrita', tone: 'ink' }] },
              { label: 'Comentários', segments: [{ start: 3, end: 21, label: '40 comentários, sem fim', tone: 'coral' }] },
              { label: 'Decisão', segments: [{ start: 20, end: 21, label: 'ninguém', tone: 'orange' }] },
            ],
          },
        },
        {
          title: 'O cabeçalho que destrava',
          kind: 'conceito',
          body: [
            'Todo RFC precisa de quatro campos no topo: **dono** (quem escreve e conduz), **decisor** (quem decide se houver discordância), **prazo** de comentários e **status**. Sem eles, cada pessoa assume que outra vai concluir.',
            'O decisor não precisa ser seu chefe. Pode ser o tech lead da área mais afetada. O que importa é que seja **uma pessoa**, não “o time”.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'RFC-042: trocar a fila de mensagens\nDono:     Diego\nDecisor:  Ana (tech lead de Plataforma)\nRevisores: Pagamentos, Antifraude, SRE\nComentários até: 14/04 às 18h\nDecisão marcada: 16/04\nStatus:   Em revisão\n\nSilêncio após o prazo = sem objeções.',
            highlight: [3, 5, 6, 9],
          },
        },
        {
          title: 'Peça crítica onde você precisa dela',
          kind: 'conceito',
          body: [
            '“Alguém tem comentários?” gera elogios e detalhes pequenos. “Estou em dúvida sobre X; quem opera filas, esse risco de reordenação procede?” gera **crítica útil**.',
            'Direcione pelo nome e pela seção. Cada revisor deve saber **qual parte é dele**. Isso também mostra respeito pelo tempo das pessoas.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Convite genérico',
              tone: 'coral',
              points: ['“Pessoal, RFC no ar, comentem!”', 'Cada um lê o que quer', 'Comentários dispersos e repetidos'],
            },
            right: {
              title: 'Convite dirigido',
              tone: 'green',
              points: ['“SRE: a seção 5 de operação está realista?”', '“Pagamentos: a ordem das mensagens importa?”', 'Prazo e decisor na mesma mensagem'],
            },
          },
        },
        {
          title: 'Triagem de comentários',
          kind: 'conceito',
          body: [
            'Nem todo comentário pesa igual. Classifique cada um e responda de acordo. Isso evita que uma preferência de estilo consuma a mesma energia que um risco de perda de dados.',
            'Declare a classificação **em voz alta**: “vou tratar isso como sugestão, ok?”. Quem discorda diz na hora.',
          ],
          visual: {
            type: 'table',
            columns: ['Tipo', 'Exemplo', 'O que fazer'],
            rows: [
              ['Bloqueante', '“Isso perde mensagens em falha de rede”', 'resolver antes de decidir'],
              ['Dúvida', '“Como fica a ordem das mensagens?”', 'responder e ajustar o texto'],
              ['Sugestão', '“Considere particionar por cliente”', 'aceitar, adiar ou recusar com motivo'],
              ['Preferência', '“Eu chamaria a tabela de eventos”', 'decidir rápido e seguir'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Respondendo sem entrar em guerra',
          kind: 'exemplo',
          body: [
            'A resposta ideal reconhece o ponto, diz o que muda no doc e **encerra a thread**. Evite escrever o décimo parágrafo defendendo o design: se a conversa passou de três idas e vindas, leve para uma chamada curta e volte com o resumo por escrito.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Rogério: acho que o custo vai explodir.\n\nDiego: Boa objeção. Calculei para o\ntráfego atual (R$ 1,8 mil/mês), mas não\npara 3x. Vou incluir a estimativa na\nseção 6 até amanhã. Se passar de\nR$ 6 mil/mês, reabro a alternativa B.\nPode ser assim?',
            highlight: [3, 5, 6],
            note: 'Reconhece, compromete uma ação com data e pergunta se resolve.',
          },
        },
        {
          title: 'Fechar com decisão registrada',
          kind: 'conceito',
          body: [
            'No dia marcado, o decisor decide e o dono **registra**: a opção escolhida, o motivo, as objeções vencidas e o que fará mudar de ideia. Esse registro (muita gente chama de ADR) evita que o debate volte em seis meses sem memória.',
            'Depois, avise quem comentou. Quem foi ouvido e informado costuma apoiar a execução, mesmo tendo perdido a discussão.',
          ],
          visual: {
            type: 'timeline',
            unit: 'dias',
            total: 14,
            lanes: [
              { label: 'Escrita', segments: [{ start: 0, end: 3, label: 'rascunho', tone: 'ink' }] },
              { label: 'Revisão', segments: [{ start: 3, end: 10, label: 'comentários dirigidos', tone: 'green' }] },
              { label: 'Triagem', segments: [{ start: 8, end: 11, label: 'bloqueantes', tone: 'violet' }] },
              { label: 'Decisão', segments: [{ start: 11, end: 12, label: 'Ana decide', tone: 'orange' }, { start: 12, end: 14, label: 'registro e aviso', tone: 'ink' }] },
            ],
          },
        },
        {
          title: 'Monte o ciclo de um RFC',
          kind: 'pratica',
          body: ['Coloque as etapas do RFC na ordem em que acontecem.'],
          check: {
            type: 'order',
            prompt: 'Ordene o ciclo de vida de um RFC saudável.',
            items: [
              'Escrever com dono, decisor e prazo no cabeçalho',
              'Convidar revisores com perguntas dirigidas',
              'Triar os comentários em bloqueantes, dúvidas e preferências',
              'Decisor decide na data marcada',
              'Registrar a decisão e avisar quem comentou',
            ],
            explanation: 'O decisor e o prazo nascem com o RFC, a revisão acontece com perguntas dirigidas, e a triagem precede a decisão. O registro fecha o ciclo para ninguém reabrir a discussão sem contexto.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'RFC bom é um **processo curto com final marcado**: nome de quem decide, data, perguntas dirigidas, triagem honesta e registro. Comentário é insumo; a decisão é produto.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Se você não consegue dizer quem decide e quando, ainda não está pronto para publicar o RFC.' },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'lid-escrever-executivos',
      title: 'Escrever para executivos',
      minutes: 11,
      level: 'Avançado',
      summary: 'Conclusão primeiro, uma página, números e um pedido claro: como transformar uma explicação técnica em uma decisão de diretoria.',
      objectives: [
        'Abrir com a conclusão e o pedido, não com o histórico',
        'Traduzir mérito técnico em dinheiro, risco e prazo',
        'Caber em uma página',
        'Reescrever um parágrafo técnico para um VP',
      ],
      steps: [
        {
          title: 'O e-mail dos cinco parágrafos',
          kind: 'problema',
          body: [
            'A VP de Produto perguntou no corredor: “por que a migração leva três trimestres?”. Sofia, Principal da área, respondeu por e-mail. Cinco parágrafos explicando a arquitetura atual, o acoplamento com o legado e as fases técnicas.',
            'A VP respondeu com uma linha: “Entendi que é complicado. Qual é a decisão que você quer?”. Ela leu tudo, mas **a conclusão estava no fim**, e o pedido, em lugar nenhum.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Assunto: Migração do núcleo de pedidos\n\nOi, VP! Para explicar, preciso dar um\ncontexto. Nosso monólito nasceu em 2016\ne com o tempo foi acumulando módulos\nacoplados ao banco. Por isso, a\nmigração exige primeiro desacoplar o\nmódulo de estoque, depois...\n\n(4 parágrafos depois)\n\nPor isso estimamos 3 trimestres.',
            highlight: [3, 12],
            note: 'A resposta está na última linha; o pedido não existe.',
          },
        },
        {
          title: 'Conclusão primeiro',
          kind: 'conceito',
          body: [
            'Executivos decidem sobre muitos assuntos por dia. Eles não leem para descobrir o que você pensa; leem para **decidir o que fazer**. Por isso a primeira frase carrega a conclusão e o pedido.',
            'O detalhe técnico não some: vai abaixo, para quem quiser conferir. O leitor ocupado lê só o topo e confia que o resto sustenta.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Ordem do e-mail executivo: conclusão, pedido, motivo em números, detalhe para quem quiser.' },
          visual: {
            type: 'compare',
            left: {
              title: 'Em ordem cronológica',
              tone: 'coral',
              points: ['Contexto, depois causa, depois opções', 'Conclusão na última linha', 'O leitor reconstrói o que você quer'],
            },
            right: {
              title: 'Em ordem de decisão',
              tone: 'green',
              points: ['Recomendação e pedido na primeira frase', 'Motivos em três números', 'Detalhes ao final, opcionais'],
            },
          },
        },
        {
          title: 'O mesmo e-mail, reescrito',
          kind: 'exemplo',
          body: [
            'Veja a versão da Sofia depois de refazer. Mesmo conteúdo, ordem diferente. A VP lê a primeira linha e já pode responder “aprovado” ou “me explica a opção B”.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Assunto: Decisão até sexta: migração de\npedidos em 3 trimestres\n\nRecomendo manter 3 trimestres e 5\npessoas. Preciso da sua aprovação até\nsexta para fechar o plano de contratação.\n\nPor quê:\n- Em 2 trimestres, o risco de parar o\n  checkout na Black Friday sobe de 5% p/ 20%\n- Custo da opção mais curta: +R$ 900 mil\n- Cada trimestre de atraso custa ~R$ 300\n  mil em manutenção do legado\n\nDetalhes técnicos abaixo, se quiser.',
            highlight: [4, 5, 9, 10],
          },
        },
        {
          title: 'Números, não adjetivos',
          kind: 'conceito',
          body: [
            '“Arriscado”, “complexo” e “grande” não ajudam um executivo a comparar. Traduza para as três moedas que ele usa: **dinheiro**, **risco para o cliente** e **prazo**. Quando você não tem o número exato, entregue uma faixa e diga o que faria o valor mudar.',
            'Cuidado: número inventado destrói credibilidade. “Entre 15% e 25%, baseado nos dois últimos incidentes” é melhor que “20%” sem fonte.',
          ],
          visual: {
            type: 'table',
            columns: ['Como engenharia fala', 'Como a diretoria precisa ouvir'],
            rows: [
              ['O legado está muito acoplado', 'cada mudança leva 3x mais tempo; 4 dos 6 atrasos do semestre vieram daí'],
              ['Vamos ter dívida técnica', 'adiar custa ~R$ 300 mil por trimestre em manutenção'],
              ['É arriscado fazer em 2 trimestres', '20% de chance de parar o checkout na Black Friday'],
              ['Precisamos de mais gente', '+2 pessoas por 6 meses, R$ 480 mil, encerra em dezembro'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Uma página e um pedido',
          kind: 'conceito',
          body: [
            'Se o documento é para diretoria, ele cabe em **uma página**. O resto vira anexo. Uma página força você a escolher o que importa, e é a única que será lida com atenção.',
            'Feche a página repetindo o **pedido explícito** que já está no topo: aprovar, escolher entre A e B, reservar orçamento, ou apenas “estar ciente”. Quando o pedido é “só informar”, escreva isso também. Pelo menos o leitor sabe que não precisa agir.',
          ],
          visual: {
            type: 'table',
            columns: ['Bloco da página', 'Conteúdo', 'Linhas'],
            rows: [
              ['Título', 'decisão e prazo', '1'],
              ['Recomendação', 'o que fazer, em uma frase', '2'],
              ['Por quê', '3 números (dinheiro, risco, prazo)', '3 a 5'],
              ['Alternativas', 'o que mais consideramos e por que não', '3'],
              ['Riscos aceitos', 'o que pode dar errado e o plano', '3'],
              ['Pedido', 'o que preciso, de quem, até quando', '1'],
            ],
            caption: 'Detalhe técnico vai em anexo, com link.',
          },
        },
        {
          title: 'Reescreva para um VP',
          kind: 'pratica',
          body: ['Pegue um parágrafo técnico e transforme em mensagem de decisão.'],
          check: {
            type: 'aberta',
            context: [
              'Parágrafo original, enviado a uma VP: “Identificamos que o serviço de cobrança possui acoplamento temporal com o provedor de antifraude, o que provoca timeouts em cascata quando a latência do provedor ultrapassa 3 segundos. Propomos introduzir um circuito de proteção com fallback assíncrono.”',
              'Fatos: nos últimos 90 dias houve 3 quedas de cobrança de ~20 min cada; cada hora parada custa cerca de R$ 80 mil em vendas; a correção custa 2 semanas de 2 pessoas.',
            ],
            prompt: 'Reescreva em até 5 linhas para a VP, com conclusão primeiro, números e um pedido.',
            minChars: 220,
            placeholder: 'Recomendo… Preciso de…',
            rubric: [
              { criterion: 'A primeira frase traz a recomendação ou a decisão pedida' },
              { criterion: 'Traduz o problema em dinheiro, clientes ou tempo', hint: 'Ex.: 3 quedas, ~R$ 80 mil por hora.' },
              { criterion: 'Informa o custo da correção' },
              { criterion: 'Evita jargão (acoplamento temporal, circuito de proteção)' },
              { criterion: 'Traz um pedido explícito com prazo', hint: 'Ex.: “preciso da sua aprovação até quinta”.' },
            ],
            modelAnswer: [
              'Recomendo investir 2 semanas de 2 pessoas para impedir que a lentidão do antifraude derrube a cobrança. Preciso da sua aprovação até quinta.',
              'Nos últimos 90 dias, a cobrança caiu 3 vezes (cerca de 20 minutos cada), a ~R$ 80 mil por hora parada. A correção faz a cobrança seguir funcionando mesmo quando o antifraude está lento, e a análise de fraude é concluída logo depois.',
            ],
            explanation: 'A versão para a diretoria troca o mecanismo (timeouts em cascata) pelo efeito no negócio (quedas e dinheiro) e fecha com uma decisão que cabe a quem lê.',
          },
        },
        {
          title: 'O teste dos 30 segundos',
          kind: 'exemplo',
          body: [
            'Antes de enviar, leia só a primeira tela como se fosse a VP, com 30 segundos e uma reunião esperando. Ela sabe o que decidir? Sabe até quando? Sabe o que acontece se disser “não”? Se alguma resposta for “não”, reescreva o topo.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Tamanho', value: 1, unit: 'página', tone: 'ok' },
              { label: 'Leitura do topo', value: 30, unit: 's', tone: 'ok' },
              { label: 'Números', value: 3, tone: 'ok' },
              { label: 'Pedidos', value: 1, tone: 'ok' },
            ],
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Para executivos: **conclusão e pedido primeiro**, motivos em números de negócio, uma página, detalhe em anexo. Quem escreve assim ganha a reputação de pessoa que **facilita a decisão**, e essa reputação rende confiança nas próximas conversas.',
          ],
          callout: { label: 'REPARE', text: 'Escrever curto dá mais trabalho: é preciso saber o que cortar.' },
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: escrever para decidir',
    intro: 'Dez questões entre conceito, escrita e decisão: abertura de doc, RFC travado e mensagem para executivos.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'O que deve vir logo na abertura de um design doc?',
        options: [
          'O problema, com um número, e o que você propõe',
          'O diagrama de arquitetura completo, para dar contexto',
          'A lista de tecnologias que serão usadas',
          'O histórico de como o sistema chegou ao estado atual',
        ],
        answer: 0,
        explanation: 'Quem lê só a abertura precisa saber o que dói e o que você quer fazer. Diagrama, tecnologias e histórico são detalhes que sustentam a proposta, não a abertura.',
      },
      {
        type: 'mcq',
        prompt: 'Qual destes é um não-objetivo bem escrito?',
        options: [
          'Não queremos nenhum bug em produção durante a migração.',
          'Entregar o mais rápido possível, sem atrasar outros times.',
          'Manter a qualidade e a estabilidade do serviço atual.',
          'Não vamos migrar SMS e WhatsApp agora; ficam para a fase 2.',
        ],
        answer: 3,
        explanation: 'Um não-objetivo é algo que alguém razoável poderia esperar e que você deixa de fora de propósito, com o motivo. As outras opções são desejos genéricos que ninguém contestaria, e não escolhas de escopo.',
      },
      {
        type: 'mcq',
        prompt: 'Um RFC está há três semanas com 40 comentários, sem conclusão. Qual é a correção de maior efeito?',
        options: [
          'Pedir que todos releiam e comentem de novo, com mais atenção aos detalhes',
          'Definir um decisor e uma data, e pedir objeções sobre pontos específicos',
          'Reescrever o RFC com mais detalhes técnicos',
          'Fechar o RFC sem avisar para evitar conflito',
        ],
        answer: 1,
        explanation: 'O que trava é a ausência de decisor e de prazo. Mais comentários e mais detalhes não resolvem isso, e fechar sem avisar destrói a confiança no processo.',
      },
      {
        type: 'multi',
        prompt: 'Quais itens devem estar na primeira tela de uma mensagem para a diretoria?',
        options: [
          'O esquema detalhado das tabelas do banco',
          'A decisão ou recomendação',
          'Custo e risco em números',
          'A história completa da investigação',
          'O prazo para a decisão',
        ],
        answers: [1, 2, 4],
        explanation: 'O executivo precisa decidir: recomendação, números de negócio e prazo. Esquema do banco e história da investigação ficam em anexo para quem quiser conferir.',
      },
      {
        type: 'order',
        prompt: 'Ordene o ciclo de um RFC saudável.',
        items: [
          'Escrever com dono, decisor e prazo no cabeçalho',
          'Convidar revisores com perguntas dirigidas',
          'Triar os comentários por tipo',
          'Decisor decide na data marcada',
          'Registrar a decisão e avisar quem comentou',
        ],
        explanation: 'Quem decide e quando nasce com o RFC. Depois vêm revisão dirigida, triagem, decisão e registro. Inverter a triagem e a decisão produz decisões sobre comentários não entendidos.',
      },
      {
        type: 'mcq',
        prompt: 'Um revisor comenta: “eu daria outro nome a essa tabela”. Como tratar?',
        options: [
          'Abrir debate até haver consenso entre todos',
          'Ignorar em silêncio para não perder tempo',
          'Marcar como preferência, decidir rápido e seguir',
          'Levar para uma reunião de uma hora com o time todo',
        ],
        answer: 2,
        explanation: 'Preferência não bloqueia nada. Responda rápido, decida e siga. Ignorar em silêncio irrita o revisor; transformar em reunião gasta energia que o risco real merece.',
      },
      {
        type: 'mcq',
        prompt: 'Qual abertura de e-mail para um VP está melhor?',
        options: [
          'Recomendo adiar o lançamento em 2 semanas: sem isso, o risco de queda no pico sobe de 5% para 20%. Decisão até sexta?',
          'Oi! Para contextualizar: o sistema nasceu em 2016 e foi acumulando acoplamento com o legado de pedidos…',
          'Desculpe incomodar, mas surgiu uma questão técnica que talvez afete o lançamento; queria sua opinião…',
          'Atualizamos o serviço de pedidos para a versão 4 do framework, com suporte a filas e melhor desempenho…',
        ],
        answer: 0,
        explanation: 'É a única com recomendação, números de risco e prazo de decisão. As outras começam por história, por desculpas ou por detalhe técnico.',
      },
      {
        type: 'aberta',
        context: [
          'Você vai propor trocar o provedor de envio de e-mail transacional (confirmação de compra, recuperação de senha). O problema é que 6% dos e-mails caem no spam e isso gera 900 chamados por mês.',
          'Sua equipe teve a ideia, durante a conversa, de também reescrever os templates, migrar para um sistema de campanhas de marketing e criar um painel de métricas. Você acha que isso atrasaria tudo.',
        ],
        prompt: 'Escreva a seção de objetivos e não-objetivos do design doc.',
        minChars: 250,
        placeholder: 'OBJETIVOS\n- …\n\nNÃO-OBJETIVOS\n- …',
        rubric: [
          { criterion: 'Traz pelo menos 2 objetivos mensuráveis', hint: 'Ex.: reduzir spam de 6% para abaixo de 1%.' },
          { criterion: 'Traz pelo menos 2 não-objetivos que alguém razoável esperaria' },
          { criterion: 'Explica o motivo de pelo menos um não-objetivo', hint: 'Ex.: “fica para a fase 2”.' },
          { criterion: 'Os não-objetivos reaproveitam o contexto (templates, campanhas, painel)' },
        ],
        modelAnswer: [
          'OBJETIVOS: reduzir de 6% para menos de 1% os e-mails transacionais que caem em spam; manter a entrega de recuperação de senha abaixo de 10 segundos; reduzir os chamados de “não recebi o e-mail” de 900 para menos de 200 por mês.',
          'NÃO-OBJETIVOS: não vamos reescrever os templates (o conteúdo atual passa a ser enviado pelo novo provedor sem alteração); não vamos migrar e-mail de marketing e campanhas (outro público, outro provedor, fase 2); não vamos construir painel próprio de métricas, e usaremos o do provedor por enquanto, para entregar em 3 semanas.',
        ],
        explanation: 'Objetivos mensuráveis dão um critério de sucesso. Os não-objetivos protegem o prazo, tiram da mesa as ideias que apareceram na conversa e dizem quando elas voltam.',
      },
      {
        type: 'aberta',
        context: [
          'Parágrafo original, para a diretora financeira: “A arquitetura atual apresenta baixa coesão e alto acoplamento entre os módulos de fatura e de cobrança, dificultando a evolução. Propomos um refactoring incremental em quatro etapas, o que mitigaria riscos de regressão.”',
          'Fatos: 5 dos últimos 8 atrasos de entrega vieram desse acoplamento; cada atraso custou em média 3 dias de 4 pessoas; o refactoring leva 8 semanas de 2 pessoas; ela precisa aprovar a alocação até dia 20.',
        ],
        prompt: 'Reescreva o parágrafo para ela em até 5 linhas.',
        minChars: 220,
        placeholder: 'Recomendo…',
        rubric: [
          { criterion: 'Abre com a recomendação e o pedido' },
          { criterion: 'Usa pelo menos dois números dos fatos (atrasos, dias, semanas)' },
          { criterion: 'Troca “acoplamento” e “refactoring” por efeito no negócio', hint: 'Ex.: “cada mudança em fatura quebra a cobrança”.' },
          { criterion: 'Inclui o prazo de decisão (dia 20)' },
        ],
        modelAnswer: [
          'Recomendo alocar 2 pessoas por 8 semanas para separar a fatura da cobrança. Preciso da sua aprovação até o dia 20.',
          'Hoje, mexer em fatura costuma quebrar a cobrança: 5 dos últimos 8 atrasos de entrega vieram daí, a cerca de 3 dias de 4 pessoas cada. Separar os dois reduz esse tipo de atraso e deixa as próximas entregas mais previsíveis.',
        ],
        explanation: 'A diretora decide dinheiro e prazo. O jargão sai, entra o efeito (atrasos) com números, e a mensagem termina com o pedido e a data.',
      },
      {
        type: 'cenario',
        prompt: 'O RFC da fila nova está travado',
        start: 'abertura',
        passPoints: 9,
        nodes: {
          abertura: {
            speaker: 'Rogério, engenheiro sênior cético',
            text: [
              'Seu RFC está no ar há 10 dias. Rogério, muito respeitado no time, comentou: “Não li tudo, mas fila gerenciada é furada. Vai custar uma fortuna e vamos ficar presos ao fornecedor.”',
              'Outras pessoas estão esperando para ver o que ele diz antes de comentar.',
            ],
            visual: {
              type: 'metrics',
              tiles: [
                { label: 'Dias de RFC', value: 10, tone: 'warn' },
                { label: 'Comentários', value: 18, tone: 'warn' },
                { label: 'Prazo da decisão', value: 4, unit: 'dias' },
              ],
            },
            choices: [
              { label: 'Responder na própria thread, ponto a ponto, com os números que já estão no RFC', next: 'thread', points: 1, feedback: 'Defender em público quase sempre alonga a discussão e põe o Rogério na defensiva, com uma plateia assistindo. Dá algum retorno, mas gasta capital e tempo.' },
              { label: 'Chamar o Rogério para uma conversa curta e entender a objeção antes de responder', next: 'objecao', points: 3, feedback: 'Ótimo. Objeção de quem diz “não li tudo” costuma ser uma preocupação específica (custo, fornecedor). Entendê-la numa conversa curta mostra respeito e vira conteúdo melhor para o RFC.' },
              { label: 'Seguir com a aprovação no prazo, já que ele mesmo admite que não leu tudo', next: 'fim-ruim', points: 0, feedback: 'Passar por cima do respeitado do time gera oposição silenciosa, e os outros estão esperando a reação dele. A decisão pode até sair, mas a execução vai enfrentar resistência.' },
            ],
          },
          thread: {
            speaker: 'Paula, gerente',
            text: [
              'A thread chegou a 40 comentários. Paula, que é a decisora do RFC, escreve: “Faltam 2 dias para o prazo, e eu preciso saber quando decidimos. Qual é o plano?”',
            ],
            choices: [
              { label: 'Adiar o prazo em uma semana para que todos tenham tempo de comentar com calma', next: 'fim-ruim', points: 0, feedback: 'Mais tempo sem mudar o processo só produz mais comentários repetidos. O prazo estourado sem decisão desgasta o RFC e a sua credibilidade.' },
              { label: 'Marcar 30 minutos com a Paula, com pauta nas duas objeções principais', next: 'decisao', points: 3, feedback: 'Isso converte a discussão dispersa em uma decisão com pauta e tempo marcado. As objeções são ouvidas e o RFC avança.' },
              { label: 'Pedir que a Paula decida sozinha, lendo a thread, para não gastar mais reuniões', next: 'decisao', points: 1, feedback: 'Funciona, mas a decisão chega sem as objeções organizadas, e quem discordava sente que não foi ouvido.' },
            ],
          },
          objecao: {
            speaker: 'Rogério',
            text: [
              'Na conversa, Rogério explica: o medo real é o custo se o tráfego triplicar e a dificuldade de sair do fornecedor. Ele topa rever o texto se ver números.',
            ],
            choices: [
              { label: 'Pôr no RFC o custo com 3x de tráfego e um plano de saída, e pedir que ele valide', next: 'decisao', points: 3, feedback: 'A objeção virou conteúdo do doc e ele passou a ser coautor da resposta. Isso reduz a resistência e melhora o RFC.' },
              { label: 'Agradecer, dizer que vai considerar e manter o texto, que já cobre o caso médio', next: 'decisao', points: 1, feedback: 'Ouvir sem refletir no documento é pouco. Ele vai perceber que não mudou nada e a objeção voltará na reunião de decisão.' },
              { label: 'Pedir que ele registre a objeção no RFC, com os números que o preocupam', next: 'decisao', points: 2, feedback: 'É razoável, mas passa o trabalho para ele e atrasa. Melhor que você leve a estimativa que ele pediu.' },
            ],
          },
          decisao: {
            speaker: 'Paula, gerente',
            text: [
              'Chegou o dia. Paula pergunta: “Preciso fechar hoje. Qual é a sua recomendação em poucas linhas?”',
            ],
            choices: [
              { label: 'Mandar 3 linhas: a opção recomendada, o motivo, o risco aceito e quando rever', next: 'registro', points: 3, feedback: 'Perfeito: é o formato que ajuda uma gerente a decidir e deixa claro o gatilho para rever a decisão.' },
              { label: 'Reenviar o RFC completo, para ela decidir com todos os detalhes à mão', next: 'registro', points: 1, feedback: 'Ela não tem tempo e vai decidir pelo que lembrar. Você deveria ter feito a síntese.' },
              { label: 'Dizer que as duas opções servem e deixar a escolha com o time, para evitar atrito', next: 'fim-ruim', points: 0, feedback: 'Depois de semanas de trabalho, abdicar da recomendação joga a decisão no colo de quem não tem contexto e invalida o RFC.' },
            ],
          },
          registro: {
            text: ['Decidido: a fila gerenciada foi aprovada, com revisão de custo em 3 meses. O que você faz com o RFC?'],
            choices: [
              { label: 'Marcar como aprovado, registrar motivo e objeções, e avisar quem comentou', next: 'fim-bom', points: 3, feedback: 'O registro evita reabrir a discussão sem contexto, e avisar quem comentou mantém o respeito do time.' },
              { label: 'Anunciar a decisão no canal do time e arquivar o RFC como está', next: 'fim-aviso', points: 1, feedback: 'Avisar é bom, mas a mensagem some no canal e o RFC fica sem o motivo. Em seis meses ninguém lembra por que se decidiu assim, e a discussão volta. A decisão precisa de um registro durável.' },
            ],
          },
          'fim-bom': {
            text: ['O time executa a migração com a decisão registrada e a revisão de custo marcada para daqui a 3 meses.'],
            ending: { title: 'Decisão tomada e registrada', text: 'A decisão saiu no prazo, com recomendação clara, registro e gatilho de revisão.', tone: 'ok' },
          },
          'fim-aviso': {
            text: ['A migração anda, mas meses depois alguém reabre a discussão sem saber por que a opção foi escolhida.'],
            ending: { title: 'Decidiu, mas sem memória', text: 'A decisão saiu, mas sem registro. O debate volta a ocorrer.', tone: 'warn' },
          },
          'fim-ruim': {
            text: ['A decisão não se sustenta: a oposição se organiza fora do RFC, a discussão recomeça e o projeto perde seis semanas.'],
            ending: { title: 'RFC sem decisão', text: 'Sem conversa com quem objeta, sem prazo ou sem recomendação, o RFC vira fórum e a decisão não sai.', tone: 'bad' },
          },
        },
        explanation: 'O caminho forte: entender a objeção real em conversa curta, levar números para o RFC, chegar à decisão com uma recomendação objetiva e registrar. O que trava é discutir em público sem decisor, sem prazo e sem síntese.',
      },
    ],
  },
};
