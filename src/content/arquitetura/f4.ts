import type { FlowVisual, Phase, TableVisual } from '../types';

/** TCO de 3 anos: construir × comprar (lição 1). Valores em R$ mil. */
const tco = (over: Partial<TableVisual>): TableVisual => ({
  type: 'table',
  columns: ['Item (3 anos)', 'Construir', 'Comprar'],
  rows: [
    ['Construção / integração', '150', '50'],
    ['Licença', '0', '360'],
    ['Manutenção e operação', '300', '75'],
    ['Infraestrutura', '72', '0'],
    ['Total', '522', '485'],
  ],
  ...over,
});

/** Plataforma interna entre times e infraestrutura (lição 2). */
const plataforma = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'a', label: 'Time Pedidos', kind: 'user', x: 12, y: 20 },
    { id: 'b', label: 'Time Catálogo', kind: 'user', x: 12, y: 50 },
    { id: 'c', label: 'Time Pagamentos', kind: 'user', x: 12, y: 80 },
    { id: 'plat', label: 'Plataforma', sublabel: 'caminho pavimentado', kind: 'service', icon: 'layers', x: 50, y: 50 },
    { id: 'infra', label: 'Nuvem', kind: 'box', x: 86, y: 50 },
  ],
  edges: [
    { from: 'a', to: 'plat' },
    { from: 'b', to: 'plat' },
    { from: 'c', to: 'plat' },
    { from: 'plat', to: 'infra' },
  ],
  ...over,
});

export const phase: Phase = {
  id: 'arquitetura-f4',
  title: 'Plataforma, comprar ou construir, e custo',
  summary: 'Quando construir, comprar ou adotar open source; plataformas internas que o time usa de verdade; custo total como critério de arquitetura.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'arq-comprar-construir-adotar',
      title: 'Comprar, construir ou adotar open source',
      minutes: 13,
      level: 'Avançado',
      summary: 'Construa o que diferencia o negócio, compre o que é commodity e compare as opções pelo custo total de três anos, incluindo o custo de sair.',
      objectives: [
        'Separar o que diferencia o negócio do que é commodity',
        'Estimar o custo total (TCO) de construir, comprar e adotar open source',
        'Reconhecer os custos escondidos do "grátis"',
        'Avaliar o risco de lock-in e planejar a saída',
      ],
      steps: [
        {
          title: 'Um motor de notificações nosso',
          kind: 'problema',
          body: [
            'O time de uma fintech quer construir o próprio motor de notificações (e-mail, push e WhatsApp). Um fornecedor oferece o mesmo por **R$ 10 mil por mês**. O argumento do time: "é só uma fila e uns templates, uma semana de trabalho".',
            'Seis meses depois, o time trata de limites de envio, descadastro, reputação de domínio, relatórios e novos canais. A "semana" virou um produto que precisa de dono.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'O que o time estimou', tone: 'green', points: ['Uma fila e templates', 'Uma semana de trabalho', 'Sem custo recorrente'] },
            right: { title: 'O que apareceu depois', tone: 'coral', points: ['Reputação de remetente e descadastro', 'Novos canais a cada trimestre', 'Plantão e manutenção contínua'] },
          },
        },
        {
          title: 'Diferencial ou commodity',
          kind: 'conceito',
          body: [
            'A primeira pergunta é **estratégica**: isto é o que faz os clientes escolherem a gente (diferencial) ou algo que todo mundo precisa e ninguém compra por causa disso (commodity)?',
            'Regra prática: **construa o diferencial, compre a commodity**. Para uma fintech, o motor de risco de crédito pode ser diferencial; notificações dificilmente são.',
          ],
          visual: {
            type: 'table',
            columns: ['Capacidade', 'Diferencia o negócio?', 'Tendência'],
            rows: [
              ['Modelo de risco de crédito', 'Sim', 'Construir'],
              ['Motor de notificações', 'Não', 'Comprar'],
              ['Autenticação e login', 'Não', 'Comprar ou adotar'],
              ['Jornada de abertura de conta', 'Sim', 'Construir'],
              ['Monitoramento e logs', 'Não', 'Comprar ou adotar'],
            ],
            highlightRows: [1],
          },
          callout: { label: 'IDEIA-CHAVE', text: 'Cada hora gasta reconstruindo uma commodity é uma hora que o concorrente usa no diferencial.' },
        },
        {
          title: 'Custo total em três anos',
          kind: 'exemplo',
          body: [
            'Compare pelo **TCO** (custo total de propriedade): construção, licença, manutenção, operação e infraestrutura. Aqui, uma pessoa-mês custa R$ 25 mil.',
            'Construir: 150 (6 pessoas-mês) + 300 (manutenção) + 72 (infra) = **R$ 522 mil**. Comprar: 50 (integração) + 360 (licença de 10 mil/mês) + 75 (operação) = **R$ 485 mil**.',
          ],
          visual: tco({ highlightRows: [4], caption: 'Valores em R$ mil, horizonte de 3 anos.' }),
          metrics: [{ label: 'Construir', value: 'R$ 522 mil' }, { label: 'Comprar', value: 'R$ 485 mil' }],
        },
        {
          title: 'A conta não é só dinheiro',
          kind: 'conceito',
          body: [
            'A diferença de R$ 37 mil é pequena diante do que não entra na planilha: **custo de oportunidade** (as pessoas que não fizeram outra coisa), **tempo até valer** (comprar entrega em semanas) e **risco** (quem acorda às 3h quando o envio falha).',
            'Se a conta for parecida, o que decide é o tempo e o foco. Se construir for muito mais barato, desconfie: provavelmente faltam custos de manutenção.',
          ],
          visual: tco({ highlightCols: [1, 2] }),
          check: {
            type: 'mcq',
            prompt: 'Construir e comprar têm TCO parecido em 3 anos. Qual fator deve pesar mais para uma capacidade que NÃO é diferencial?',
            options: [
              'O orgulho de ter uma solução própria.',
              'A quantidade de linhas de código que o time escreve.',
              'O custo de oportunidade do time e o tempo até a capacidade valer.',
              'A opinião do fornecedor.',
            ],
            answer: 2,
            explanation: 'Quando o custo é parecido, o recurso escasso é a atenção do time. Gastá-la em commodity atrasa o que diferencia o negócio.',
          },
        },
        {
          title: 'Open source não é grátis',
          kind: 'conceito',
          body: [
            'Adotar open source elimina a licença, mas **você vira o fornecedor**: atualizações, correções de segurança, tuning, plantão e treinamento. O código é livre; o tempo das pessoas não é.',
            'Pergunte: o projeto tem comunidade viva e versões estáveis? Quem aqui entende o código se algo quebrar? Existe uma versão gerenciada por um provedor, e quanto custa?',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Open source auto-hospedado', tone: 'violet', points: ['Sem licença, sem fornecedor único', 'Você opera, atualiza e corrige', 'Exige especialista no time'] },
            right: { title: 'Serviço gerenciado (comprar)', tone: 'orange', points: ['Fatura mensal previsível', 'O provedor opera e atualiza', 'Dependência do contrato e do preço'] },
          },
        },
        {
          title: 'O custo de sair',
          kind: 'conceito',
          body: [
            'Todo fornecedor externo cria **lock-in**: o custo de trocá-lo. Ele vem do formato dos dados, de recursos proprietários e do volume de código que chama o SDK dele. Avalie o custo de sair **antes** de entrar.',
            'Mitigação barata: um **adaptador** próprio na frente do fornecedor, dados exportáveis em formato aberto e uma cláusula de saída no contrato. Tudo isso transforma uma porta de mão única em uma de mão dupla (veja a fase 1).',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'serv', label: '14 serviços', kind: 'service', x: 14, y: 50 },
              { id: 'adap', label: 'Notificador', sublabel: 'adaptador nosso', kind: 'box', icon: 'puzzle', x: 46, y: 50 },
              { id: 'v1', label: 'Fornecedor A', kind: 'server', x: 84, y: 26 },
              { id: 'v2', label: 'Fornecedor B', kind: 'server', x: 84, y: 74 },
            ],
            edges: [
              { from: 'serv', to: 'adap' },
              { from: 'adap', to: 'v1', label: 'hoje' },
              { from: 'adap', to: 'v2', label: 'se precisar', dashed: true },
            ],
            activeNodes: ['adap', 'v1'],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual é a medida mais barata para reduzir o lock-in de um fornecedor de notificações usado por 14 serviços?',
            options: [
              'Concentrar a integração em um adaptador interno, de modo que trocar o fornecedor mexa em um lugar só.',
              'Proibir o uso do fornecedor.',
              'Duplicar os dados em três fornecedores ao mesmo tempo.',
              'Usar o SDK do fornecedor em todos os serviços para ganhar velocidade.',
            ],
            answer: 0,
            explanation: 'Um ponto único de integração limita o raio de dano de uma troca. SDK espalhado em 14 serviços é o caminho oposto.',
          },
        },
        {
          title: 'Defenda a decisão',
          kind: 'pratica',
          body: [
            'Decisões de comprar ou construir precisam de **argumento escrito**, porque quem foi contra vai reabrir o assunto em seis meses. Escreva o ADR com TCO, risco de saída e o gatilho de revisão (ex.: "reavaliar se a conta passar de R$ 25 mil/mês").',
          ],
          check: {
            type: 'aberta',
            prompt: 'Escreva em poucas linhas por que a empresa deve comprar o motor de notificações em vez de construir.',
            minChars: 150,
            placeholder: 'Notificações não são nosso diferencial porque...',
            rubric: [
              { criterion: 'Afirma que a capacidade não é diferencial/commodity' },
              { criterion: 'Compara custo total (TCO) e não só a licença' },
              { criterion: 'Cita o custo de oportunidade ou o tempo até valer' },
              { criterion: 'Reconhece um risco da compra e uma mitigação (lock-in, adaptador, cláusula de saída)' },
            ],
            modelAnswer: [
              'Notificações são commodity para nós: nenhum cliente nos escolhe por causa delas, então não devem consumir nosso melhor time. Em três anos, o TCO de comprar (cerca de R$ 485 mil) é menor que o de construir (R$ 522 mil), já com manutenção e infraestrutura.',
              'Mais importante, comprar entrega em semanas e libera cerca de seis pessoas-mês para o diferencial. O risco é o lock-in: mitigamos com um adaptador interno, dados exportáveis e cláusula de saída.',
            ],
            explanation: 'O argumento forte combina estratégia, números de três anos, custo de oportunidade e um plano para o risco principal.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Pergunte primeiro se é diferencial. Compare pelo TCO de três anos, incluindo manutenção e operação. Lembre que open source cobra em tempo, e que todo fornecedor tem custo de saída.',
            'Registre a decisão e o gatilho de revisão, porque o melhor caminho de hoje pode mudar com o volume e o preço.',
          ],
          callout: { label: 'REPARE', text: 'Construir parece barato porque o custo de manter vem depois. Comprar parece caro porque a fatura chega todo mês.' },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'arq-plataformas-internas',
      title: 'Plataformas internas e caminho pavimentado',
      minutes: 12,
      level: 'Avançado',
      summary: 'Uma plataforma interna é um produto cujos clientes são os times de engenharia: o caminho pavimentado torna o jeito certo o jeito mais fácil.',
      objectives: [
        'Explicar por que uma plataforma interna deve ser tratada como produto',
        'Definir o caminho pavimentado e seus limites',
        'Escolher o que entra na plataforma e como medir adoção',
        'Evitar armadilhas: torre de marfim, obrigatoriedade e fila de tickets',
      ],
      steps: [
        {
          title: 'Quatro jeitos de fazer deploy',
          kind: 'problema',
          body: [
            'Numa empresa com 12 times, existem **quatro formas diferentes** de colocar código em produção, cada uma com seus scripts. A segurança não consegue auditar nenhuma de forma consistente, e novas pessoas levam três semanas para fazer o primeiro deploy.',
            'Cada time resolveu o problema sozinho, de forma razoável. Juntos, geraram um custo enorme de duplicação e de risco.',
          ],
          visual: {
            type: 'metrics',
            tiles: [{ label: 'Formas de fazer deploy', value: 4, tone: 'bad' }, { label: 'Primeiro deploy de quem entra', value: 15, unit: 'dias', tone: 'bad' }, { label: 'Times', value: 12 }],
          },
        },
        {
          title: 'A plataforma como produto',
          kind: 'conceito',
          body: [
            'Uma **plataforma interna** oferece capacidades prontas (deploy, observabilidade, banco, segredos) por autoatendimento. O ponto central: ela é um **produto**, e os clientes são os times de engenharia. Se ninguém usa, o produto falhou.',
            'Isso muda a postura do time de plataforma: pesquisar com os usuários, ter um roteiro, medir adoção e tratar reclamações como feedback, e não como incompreensão.',
          ],
          visual: plataforma({ activeNodes: ['plat', 'a', 'b', 'c'], tags: [{ node: 'plat', text: 'produto interno', icon: 'package', tone: 'violet', side: 'bottom' }] }),
        },
        {
          title: 'O caminho pavimentado',
          kind: 'conceito',
          body: [
            'O **caminho pavimentado** (golden path) é o jeito recomendado de fazer algo: o mais fácil, já seguro, monitorado e suportado. A pergunta que o define: "se eu seguir o caminho, quanto trabalho me poupo?".',
            'O pavimento é **opcional, mas convidativo**. Quem tem uma necessidade diferente pode sair dele, assumindo o custo do suporte. Isso preserva a autonomia sem reabrir quatro jeitos para todo mundo.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Caminho pavimentado', tone: 'green', points: ['Deploy em um comando', 'Logs, métricas e segredos prontos', 'Suportado pelo time de plataforma'] },
            right: { title: 'Fora do caminho', tone: 'orange', points: ['Permitido, com justificativa', 'O time assume operação e segurança', 'Não ganha suporte da plataforma'] },
          },
          callout: { label: 'IDEIA-CHAVE', text: 'Uma boa plataforma vence pela facilidade, não pela proibição.' },
        },
        {
          title: 'O que entra na plataforma',
          kind: 'exemplo',
          body: [
            'Comece pelo que **todos os times repetem** e que dói. Cada capacidade deve ter dono, interface de autoatendimento e uma métrica de sucesso.',
            'Evite começar por uma plataforma "completa". Escolha a dor maior (deploy), entregue em semanas e só então avance.',
          ],
          visual: {
            type: 'table',
            columns: ['Capacidade', 'Autoatendimento', 'Métrica de sucesso'],
            rows: [
              ['Pipeline de deploy', 'Modelo de repositório', 'Tempo até o primeiro deploy'],
              ['Observabilidade', 'Painéis e alarmes automáticos', 'Serviços com alarme ativo'],
              ['Banco de dados', 'Pedido por formulário', 'Tempo para provisionar'],
              ['Segredos e acesso', 'Cofre integrado ao pipeline', 'Segredos fora do código'],
            ],
            highlightRows: [0],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual critério é o melhor para decidir a PRIMEIRA capacidade da plataforma?',
            options: [
              'A que for tecnicamente mais interessante.',
              'A que o fornecedor oferece de graça.',
              'A mais complicada, para provar a plataforma.',
              'A dor que todos os times repetem e que mais custa tempo.',
            ],
            answer: 3,
            explanation: 'Uma dor compartilhada garante adoção rápida e prova o valor da plataforma. Começar pelo difícil ou pelo interessante atrasa o retorno.',
          },
        },
        {
          title: 'Como saber se funciona',
          kind: 'conceito',
          body: [
            'Meça **adoção voluntária** (quantos times usam sem ser obrigados), **tempo até o primeiro deploy** e satisfação dos usuários. Se a adoção só acontece por decreto, a plataforma não resolveu o problema deles.',
            'Aqui, com o pipeline pavimentado, o tempo para o primeiro deploy de quem entra caiu de 15 dias para 1,5 dia.',
          ],
          visual: {
            type: 'chart',
            kind: 'bar',
            yLabel: 'dias até o primeiro deploy',
            categories: ['Antes', 'Com a plataforma'],
            series: [{ name: 'dias', tone: 'green', values: [15, 1.5] }],
          },
        },
        {
          title: 'Armadilhas',
          kind: 'conceito',
          body: [
            'Três falhas comuns: a **torre de marfim** (a plataforma é desenhada sem ouvir os times), a **obrigatoriedade sem valor** (mandam usar algo pior que o que já existe) e a **fila de tickets** (para tudo é preciso pedir ao time de plataforma, que vira gargalo).',
            'O remédio é o mesmo: tratar a plataforma como produto, com autoatendimento real e usuários que a escolhem.',
          ],
          visual: plataforma({ activeNodes: ['plat'], badges: [{ node: 'plat', text: 'fila de tickets', tone: 'bad' }] }),
          check: {
            type: 'aberta',
            context: ['A diretoria mandou todos os times usarem a nova plataforma até o fim do trimestre. Metade dos times reclama que ela é mais lenta que o pipeline próprio.'],
            prompt: 'Escreva como você reagiria, como pessoa Staff, para transformar a obrigação em adoção.',
            minChars: 150,
            placeholder: 'Eu começaria ouvindo...',
            rubric: [
              { criterion: 'Propõe ouvir os times e identificar o que torna a plataforma pior que o pipeline próprio' },
              { criterion: 'Propõe um indicador de adoção ou de experiência (tempo de deploy, satisfação)' },
              { criterion: 'Sugere melhorar a plataforma ou reduzir atrito antes de cobrar adoção' },
            ],
            modelAnswer: [
              'Eu pediria aos times que reclamam para mostrarem onde a plataforma é mais lenta e mediria o tempo de deploy nos dois caminhos. Se for a plataforma que perde, o problema é do produto, e a obrigação só esconde isso.',
              'Proporia corrigir os três maiores atritos em um mês, acompanhar a satisfação dos times e só então manter o prazo. Adotar por convicção custa menos que adotar por decreto.',
            ],
            explanation: 'Uma plataforma que precisa de obrigação para ser usada ainda não é um bom produto: o caminho é ouvir, medir e reduzir atrito.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Trate a plataforma como produto, com os times como clientes. Pavimente o que todos repetem, deixe a saída possível e meça adoção e tempo até o primeiro deploy.',
            'Evite a torre de marfim, o decreto sem valor e a fila de tickets.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O sucesso da plataforma é medido pelo tempo que os outros times economizam.' },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'arq-custo-como-requisito',
      title: 'Custo como requisito de arquitetura',
      minutes: 12,
      level: 'Avançado',
      summary: 'Trate o custo como um atributo de qualidade, medido por unidade de negócio (por requisição, por pedido), e inclua-o nas decisões desde o desenho.',
      objectives: [
        'Calcular custo unitário (por requisição, por pedido)',
        'Distinguir crescimento saudável de crescimento desperdiçado',
        'Atribuir custo a times e serviços com etiquetas',
        'Incluir uma meta de custo nos ADRs e pesar contra disponibilidade',
      ],
      steps: [
        {
          title: 'A fatura que dobrou',
          kind: 'problema',
          body: [
            'Em seis meses, a fatura de nuvem de uma empresa de delivery subiu **2,4 vezes**, enquanto a receita subiu 1,3 vez. O diretor financeiro pergunta o que mudou, e ninguém sabe responder: a conta é uma única linha.',
            'Sem custo atribuído a produtos e times, a pergunta "por que subiu?" vira um debate de opiniões.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'mês',
            yLabel: 'índice (mês 1 = 100)',
            series: [
              { name: 'Fatura de nuvem', tone: 'coral', points: [[1, 100], [2, 112], [3, 140], [4, 170], [5, 205], [6, 240]] },
              { name: 'Receita', tone: 'green', points: [[1, 100], [2, 104], [3, 110], [4, 118], [5, 125], [6, 130]] },
            ],
          },
          metrics: [{ label: 'Fatura', value: '×2,4' }, { label: 'Receita', value: '×1,3' }],
        },
        {
          title: 'Custo por unidade',
          kind: 'conceito',
          body: [
            'O valor total engana. A métrica útil é o **custo unitário**: quanto custa atender uma requisição, um pedido, um usuário ativo. Se o total sobe mas o custo por pedido cai, o crescimento é saudável.',
            'Exemplo: fatura de R$ 180 mil, 90 milhões de requisições no mês. Custo por mil requisições = 180.000 ÷ 90.000 = **R$ 2,00**.',
          ],
          visual: {
            type: 'io',
            inputs: [{ label: 'Fatura do mês', value: 'R$ 180.000' }, { label: 'Requisições', value: '90 milhões' }],
            process: 'fatura ÷ requisições\n× 1.000',
            outputs: [{ label: 'Custo por mil requisições', value: 'R$ 2,00' }],
            active: 'output',
          },
          check: {
            type: 'numeric',
            prompt: 'A fatura do mês é R$ 180.000 para 90 milhões de requisições. Qual é o custo por mil requisições?',
            answer: 2,
            tolerancePercent: 0,
            unit: 'R$',
            explanation: '180.000 ÷ 90.000.000 = 0,002 por requisição. Vezes 1.000 = R$ 2,00 por mil requisições. Escolher "por mil" evita números minúsculos.',
          },
        },
        {
          title: 'Quem gastou o quê',
          kind: 'conceito',
          body: [
            'Para agir, o custo precisa ter **dono**. Use **etiquetas** (tags) obrigatórias em todo recurso: time, serviço e ambiente. O relatório mostra quem gasta quanto e permite o **showback** (mostrar o custo ao time) antes de qualquer cobrança interna.',
            'Quando o time vê o próprio custo ao lado das próprias métricas, ele passa a decidir com isso em mente, sem precisar de um comitê.',
          ],
          visual: {
            type: 'table',
            columns: ['Serviço', 'Time', 'Custo/mês', 'Custo por pedido'],
            rows: [
              ['busca', 'Catálogo', 'R$ 62 mil', 'R$ 0,12'],
              ['checkout', 'Pedidos', 'R$ 41 mil', 'R$ 0,08'],
              ['rastreio', 'Entrega', 'R$ 53 mil', 'R$ 0,10'],
              ['logs de debug', 'sem etiqueta', 'R$ 24 mil', '—'],
            ],
            highlightRows: [3],
            caption: 'Gasto sem dono é o primeiro candidato a corte.',
          },
        },
        {
          title: 'Custo no ADR',
          kind: 'conceito',
          body: [
            'Custo é um **requisito de qualidade** como latência e disponibilidade, e disputa com eles. Ganhar um "nove" de disponibilidade com várias regiões pode dobrar a fatura. Isso é um trade-off legítimo, desde que seja explícito.',
            'Ponha no ADR uma **meta de custo unitário** ("até R$ 0,10 por pedido") e o impacto de cada opção. Quem decide vê o preço de cada nove de disponibilidade.',
          ],
          visual: {
            type: 'table',
            columns: ['Opção', 'Disponibilidade', 'Custo/mês', 'Custo por pedido'],
            rows: [
              ['Uma região, 2 zonas', '99,9%', 'R$ 40 mil', 'R$ 0,08'],
              ['Duas regiões, ativo-passivo', '99,95%', 'R$ 62 mil', 'R$ 0,12'],
              ['Duas regiões, ativo-ativo', '99,99%', 'R$ 95 mil', 'R$ 0,19'],
            ],
            highlightRows: [0],
            caption: 'Meta do ADR: até R$ 0,10 por pedido.',
          },
          callout: { label: 'REPARE', text: 'Cada "nove" a mais de disponibilidade tem preço. O negócio precisa saber quanto paga por ele.' },
        },
        {
          title: 'Calculando uma meta',
          kind: 'pratica',
          body: [
            'Com 500 mil pedidos por mês e meta de R$ 0,10 por pedido, o orçamento de infraestrutura do fluxo é de R$ 50 mil. A opção ativo-passivo (R$ 62 mil) estoura a meta em 24%.',
            'Isso não decide sozinho (talvez o negócio pague pela disponibilidade), mas torna a conversa objetiva.',
          ],
          check: {
            type: 'numeric',
            prompt: 'A fatura do fluxo é R$ 150.000 por mês e há 500.000 pedidos. Qual é o custo por pedido?',
            answer: 0.3,
            tolerancePercent: 0,
            unit: 'R$',
            explanation: '150.000 ÷ 500.000 = 0,30. Compare com a meta do ADR para ver se o fluxo está dentro do orçamento.',
          },
        },
        {
          title: 'Otimizar com critério',
          kind: 'conceito',
          body: [
            'As otimizações de maior retorno costumam ser **simples**: dimensionar recursos pelo uso real, desligar ambientes ociosos à noite, reduzir a retenção de logs e comprar capacidade comprometida para a carga estável.',
            'Mas **o tempo de engenharia também custa**. Economizar R$ 800 por mês com duas semanas de trabalho de uma pessoa não se paga. Priorize pelo mesmo critério da dívida: retorno do investimento.',
          ],
          visual: {
            type: 'table',
            columns: ['Ação', 'Economia/mês', 'Esforço', 'Vale?'],
            rows: [
              ['Dimensionar instâncias pelo uso real', 'R$ 9 mil', '3 dias', 'Sim'],
              ['Desligar ambientes de teste à noite', 'R$ 4 mil', '1 dia', 'Sim'],
              ['Reduzir retenção de logs de 90 para 30 dias', 'R$ 6 mil', '1 dia', 'Sim'],
              ['Reescrever o módulo para economizar CPU', 'R$ 800', '2 semanas', 'Não'],
            ],
            highlightRows: [3],
          },
          check: {
            type: 'mcq',
            prompt: 'Uma otimização economiza R$ 800 por mês mas custa duas semanas de uma pessoa (cerca de R$ 12 mil). O que fazer?',
            options: [
              'Fazer, porque toda economia vale.',
              'Não priorizar agora: o retorno é de 15 meses, e há ações com retorno muito mais curto.',
              'Fazer só se o time estiver ocioso.',
              'Cancelar o projeto sem analisar.',
            ],
            answer: 1,
            explanation: '12.000 ÷ 800 = 15 meses de retorno, contra poucos dias das outras ações. Ordenar por retorno é o critério correto.',
          },
        },
        {
          title: 'Custo como hábito',
          kind: 'exemplo',
          body: [
            'FinOps, na prática, é um hábito: etiquetar tudo, revisar o custo unitário todo mês junto com as métricas de produto, alertar quando o custo por pedido sobe e rever o orçamento de cada ADR.',
            'O objetivo não é gastar menos, é gastar **com intenção**: cada real tem um motivo e um dono.',
          ],
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Meça o custo por unidade de negócio, atribua com etiquetas, inclua uma meta de custo no ADR e pese-a contra disponibilidade e velocidade. Otimize por retorno, lembrando que o tempo das pessoas também é custo.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Custo é um requisito de arquitetura, não uma surpresa no fim do mês.' },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: construir, comprar e pagar a conta',
    intro: 'Aplique TCO, plataforma interna e custo unitário em decisões com números reais.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual regra de decisão faz mais sentido para uma capacidade que NÃO diferencia o negócio?',
        options: [
          'Construir, para ter controle total.',
          'Esperar o mercado oferecer algo melhor.',
          'Comprar ou adotar uma solução madura e liberar o time para o diferencial.',
          'Construir apenas a primeira versão.',
        ],
        answer: 2,
        explanation: 'Commodity não é motivo de escolha dos clientes, então não deve consumir o melhor time. Comprar ou adotar libera atenção para o diferencial.',
      },
      {
        type: 'multi',
        prompt: 'Quais custos costumam ficar de fora quando se diz que "open source é grátis"?',
        options: [
          'Atualizações e correções de segurança',
          'Taxa de licença anual',
          'Operação e plantão',
          'Treinamento e especialistas no time',
        ],
        answers: [0, 2, 3],
        explanation: 'O open source remove a licença, mas deixa para você a operação, a manutenção e o conhecimento. A licença é justamente o item que sai da conta.',
      },
      {
        type: 'numeric',
        prompt: 'Construir custa R$ 450 mil iniciais mais R$ 10 mil por mês. Comprar custa R$ 25 mil por mês. Em quantos meses o custo acumulado de construir se iguala ao de comprar?',
        answer: 30,
        tolerancePercent: 0,
        unit: 'meses',
        explanation: '450 + 10m = 25m → 450 = 15m → m = 30 meses. Antes disso, comprar custa menos; depois, construir.',
      },
      {
        type: 'numeric',
        prompt: 'A fatura de um fluxo é R$ 150.000 por mês e há 500.000 pedidos. A meta do ADR é R$ 0,25 por pedido. Qual é o custo atual por pedido?',
        answer: 0.3,
        tolerancePercent: 0,
        unit: 'R$',
        explanation: '150.000 ÷ 500.000 = 0,30. Está 20% acima da meta de 0,25, e é este número que orienta a priorização das otimizações.',
      },
      {
        type: 'mcq',
        prompt: 'A diretoria obriga todos os times a usar a nova plataforma, mas muitos preferem o pipeline próprio. Qual é a leitura mais útil?',
        options: [
          'Se a adoção precisa de obrigação, o produto ainda tem atrito a corrigir.',
          'Os times não entendem o valor e precisam de treinamento.',
          'A plataforma está perfeita; o problema é cultural.',
          'Deve-se proibir os pipelines próprios imediatamente.',
        ],
        answer: 0,
        explanation: 'Plataforma é produto: a adoção voluntária é o termômetro. Obrigar sem valor esconde o defeito e gera resistência.',
      },
      {
        type: 'mcq',
        prompt: 'A fatura de nuvem subiu 40%, a receita 40% e o número de pedidos 45%. O que isso indica sobre o custo por pedido?',
        options: [
          'Ele subiu, pois a fatura cresceu.',
          'Não dá para saber.',
          'Ficou igual à receita.',
          'Ele caiu levemente: o custo cresceu menos que o volume de pedidos.',
        ],
        answer: 3,
        explanation: 'Custo por pedido = fatura ÷ pedidos. Com a fatura subindo 40% e os pedidos 45%, a razão cai (1,40 ÷ 1,45 ≈ 0,97). Crescimento do total, sozinho, não diz nada.',
      },
      {
        type: 'aberta',
        context: [
          'O time de dados quer construir uma plataforma própria de experimentos A/B (R$ 480 mil e 8 meses). Existe um produto pronto por R$ 9 mil/mês. O time argumenta que "o nosso será mais flexível". Experimentos não são o diferencial da empresa, que é logística.',
        ],
        prompt: 'Argumente a favor de comprar em vez de construir, em um texto para a diretoria.',
        minChars: 250,
        placeholder: 'Minha recomendação é comprar porque...',
        rubric: [
          { criterion: 'Afirma que a capacidade não é diferencial do negócio' },
          { criterion: 'Compara custos em um horizonte (ex.: 36 meses) com números', hint: 'Ex.: 9 mil × 36 = R$ 324 mil.' },
          { criterion: 'Cita o custo de oportunidade ou o tempo até valer (8 meses de espera)' },
          { criterion: 'Reconhece o risco de lock-in ou de flexibilidade e propõe uma mitigação' },
          { criterion: 'Define um gatilho para rever a decisão' },
        ],
        modelAnswer: [
          'Recomendo comprar. Experimentos não são o que faz um cliente escolher a nossa logística, então não devem absorver oito meses do time de dados. Em 36 meses, o produto custa R$ 324 mil, contra R$ 480 mil só de construção, sem contar manutenção e plantão.',
          'Além do custo, comprar nos dá experimentos rodando em semanas, e não em oito meses, e libera o time para trabalhar em roteirização, que é onde competimos. O risco é a flexibilidade e o lock-in: mitigamos isolando as chamadas atrás de uma biblioteca interna e exportando os resultados em formato aberto. Revisitamos a decisão se a conta passar de R$ 25 mil por mês ou se um requisito crítico não for atendido.',
        ],
        explanation: 'Um bom argumento junta estratégia (diferencial), números de longo prazo, custo de oportunidade e um plano para o risco da compra.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é a melhor maneira de saber quem está gastando mais na nuvem?',
        options: [
          'Perguntar em reunião quem acha que gasta mais.',
          'Etiquetas obrigatórias (time, serviço, ambiente) em todo recurso e relatório por etiqueta.',
          'Cortar o orçamento de todos igualmente.',
          'Esperar a fatura do mês seguinte.',
        ],
        answer: 1,
        explanation: 'Sem atribuição, o custo não tem dono. Etiquetas obrigatórias dão dados e permitem o showback aos times.',
      },
      {
        type: 'cenario',
        prompt: 'Construir ou comprar o motor de notificações',
        start: 'proposta',
        passPoints: 13,
        nodes: {
          proposta: {
            speaker: 'CTO',
            text: ['O time quer construir o motor de notificações (e-mail, push, WhatsApp). Um fornecedor cobra R$ 12 mil/mês. Qual é a sua posição?'],
            visual: { type: 'metrics', tiles: [{ label: 'Fornecedor', value: '12 mil', unit: 'R$/mês' }, { label: 'Estimativa do time', value: 3, unit: 'meses' }, { label: 'Mensagens/mês', value: '4 mi' }] },
            choices: [
              { label: 'Indicar o fornecedor que um colega usou, sem comparar', next: 'tco', points: 1, feedback: 'Pode acabar certo, mas sem conta você não sabe se é a melhor opção nem o que negociar.' },
              { label: 'Construir: é divertido e vai ser "nosso"', next: 'fim-construiu', points: 0, feedback: 'Motivação não é critério. Sem diferencial nem conta, o time assume uma manutenção que não escolheu.' },
              { label: 'Perguntar se é diferencial e pedir o TCO de três anos das duas opções', next: 'tco', points: 3, feedback: 'Começa pela pergunta estratégica e pelos números certos: o custo recorrente é o que o time costuma esquecer.' },
            ],
          },
          tco: {
            speaker: 'Financeiro',
            text: ['O financeiro fez a conta de três anos: comprar R$ 520 mil, construir R$ 610 mil, com duas pessoas ficando em manutenção. Notificações não aparecem no mapa de diferenciais da empresa.'],
            choices: [
              { label: 'Comprar, mas exigir exportação de dados e cláusula de saída', next: 'saida', points: 3, feedback: 'Comprar o que é commodity libera o time, e a cláusula transforma o lock-in em risco gerenciado.' },
              { label: 'Construir, porque a diferença de R$ 90 mil é pequena e dá controle', next: 'fim-construiu-ok', points: 1, feedback: 'Defensável se o controle valer, mas o custo de oportunidade de duas pessoas fixas é maior que os R$ 90 mil.' },
              { label: 'Escolher o fornecedor mais barato sem olhar integração nem contrato', next: 'fim-lockin', points: 0, feedback: 'Preço baixo sem avaliar saída e integração costuma sair caro quando for preciso trocar.' },
            ],
          },
          saida: {
            speaker: 'Tech lead',
            text: ['O contrato foi fechado por 3 anos. Os templates e o histórico de envios ficam no fornecedor. Como protegemos a empresa?'],
            choices: [
              { label: 'Confiar na reputação do fornecedor', next: 'integra', points: 1, feedback: 'Reputação não protege contra aumento de preço ou mudança de produto.' },
              { label: 'Exportação periódica dos dados em formato aberto e revisão do contrato no mês 24', next: 'integra', points: 3, feedback: 'Dados portáteis e uma data de revisão mantêm o poder de negociação e a saída viável.' },
            ],
          },
          integra: {
            speaker: 'Tech lead',
            text: ['Catorze serviços precisam enviar notificações. Como integramos?'],
            choices: [
              { label: 'Um serviço/biblioteca "Notificador" nosso, que fala com o fornecedor', next: 'conta', points: 3, feedback: 'A troca de fornecedor passa a mexer num único lugar, e as regras da empresa (limites, descadastro) ficam sob seu controle.' },
              { label: 'Cada serviço usa direto o SDK do fornecedor', next: 'fim-lockin', points: 0, feedback: 'O SDK espalhado em 14 serviços torna a saída uma reescrita geral: o lock-in máximo.' },
            ],
          },
          conta: {
            speaker: 'CFO',
            text: ['Seis meses depois, a conta chegou a R$ 15 mil/mês, acima do previsto. O CFO quer uma resposta.'],
            visual: { type: 'metrics', tiles: [{ label: 'Previsto', value: 12, unit: 'mil/mês' }, { label: 'Atual', value: 15, unit: 'mil/mês', tone: 'warn' }, { label: 'Mensagens duplicadas', value: 18, unit: '%', tone: 'bad' }] },
            choices: [
              { label: 'Olhar o custo por mensagem, achar os envios duplicados e renegociar a faixa de volume', next: 'fim-bom', points: 3, feedback: 'Custo unitário mostra a causa (duplicidade) e a ação de maior retorno é a mais barata.' },
              { label: 'Voltar a construir "porque ficou caro", sem refazer a conta', next: 'fim-reativo', points: 0, feedback: 'Decidir pelo susto repete o erro original: sem TCO, a nova decisão é tão frágil quanto a anterior.' },
            ],
          },
          'fim-bom': { text: ['Com a correção das duplicidades, a conta cai para R$ 11 mil e o time continua focado no diferencial.'], ending: { title: 'Decisão sustentada', text: 'Comprar com TCO, adaptador, dados portáteis e acompanhamento de custo unitário.', tone: 'ok' } },
          'fim-construiu-ok': { text: ['O motor próprio funciona, mas duas pessoas ficam presas à manutenção, e o time de crédito perde um trimestre de capacidade.'], ending: { title: 'Funciona, mas custa foco', text: 'A escolha é defensável, porém o custo de oportunidade não foi pesado.', tone: 'warn' } },
          'fim-construiu': { text: ['Quatro meses depois, o time ainda lida com reputação de remetente e descadastro, e o roadmap de crédito atrasou.'], ending: { title: 'Construiu a commodity', text: 'Sem diferencial nem conta, o time assumiu uma manutenção desnecessária.', tone: 'bad' } },
          'fim-lockin': { text: ['No segundo ano, o fornecedor reajusta o preço em 60%. O SDK dele está espalhado por 14 serviços, e trocar levaria meses.'], ending: { title: 'Preso ao fornecedor', text: 'Sem um ponto único de integração (ou sem um contrato que preveja a saída), a empresa virou refém do preço.', tone: 'bad' } },
          'fim-reativo': { text: ['A migração para um sistema próprio começa sem TCO e estoura o prazo, e a conta final é maior que a do fornecedor.'], ending: { title: 'Decisão por susto', text: 'Mudar de rumo sem refazer a conta repetiu o problema original.', tone: 'bad' } },
        },
        explanation: 'Boa condução: diferencial e TCO primeiro, comprar a commodity, proteger a saída com adaptador e dados portáteis e acompanhar o custo unitário.',
      },
    ],
  },
};
