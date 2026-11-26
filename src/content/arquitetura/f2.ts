import type { FlowVisual, Phase } from '../types';

/** Contextos de uma loja online (lição 2). */
const contextos = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'vendas', label: 'Vendas', sublabel: '"cliente" = lead', kind: 'service', x: 16, y: 28 },
    { id: 'cobranca', label: 'Cobrança', sublabel: '"cliente" = pagador', kind: 'service', x: 16, y: 74 },
    { id: 'suporte', label: 'Suporte', sublabel: '"cliente" = solicitante', kind: 'service', x: 80, y: 74 },
    { id: 'catalogo', label: 'Catálogo', sublabel: '"produto"', kind: 'service', x: 80, y: 28 },
  ],
  edges: [
    { from: 'vendas', to: 'cobranca', label: 'VendaFechada' },
    { from: 'cobranca', to: 'suporte', label: 'PagamentoFalhou', dashed: true },
    { from: 'catalogo', to: 'vendas', label: 'preço' },
  ],
  ...over,
});

/** Efeito de mudar o cálculo de frete (lição 1). */
const fretePropaga = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'frete', label: 'Frete', kind: 'service', x: 50, y: 18 },
    { id: 'pedido', label: 'Pedido', kind: 'service', x: 14, y: 52 },
    { id: 'fiscal', label: 'Fiscal', kind: 'service', x: 38, y: 82 },
    { id: 'promo', label: 'Promoções', kind: 'service', x: 62, y: 82 },
    { id: 'estoque', label: 'Estoque', kind: 'service', x: 86, y: 52 },
  ],
  edges: [
    { from: 'frete', to: 'pedido' },
    { from: 'frete', to: 'fiscal' },
    { from: 'frete', to: 'promo' },
    { from: 'frete', to: 'estoque' },
  ],
  ...over,
});

export const phase: Phase = {
  id: 'arquitetura-f2',
  title: 'Limites e modularidade (DDD, acoplamento)',
  summary: 'Onde cortar um sistema: contextos delimitados, coesão, acoplamento e como medir se um módulo está no lugar certo.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'arq-acoplamento-e-coesao',
      title: 'Acoplamento e coesão na prática',
      minutes: 12,
      level: 'Avançado',
      summary: 'Bons limites juntam o que muda junto e separam o que muda por razões diferentes; dá para medir isso olhando o histórico de mudanças.',
      objectives: [
        'Distinguir coesão de acoplamento com exemplos reais',
        'Reconhecer tipos de acoplamento: dados, tempo e contrato',
        'Medir acoplamento pelo histórico de mudanças em conjunto',
        'Julgar um limite pela pergunta "o que muda junto?"',
      ],
      steps: [
        {
          title: 'Um ajuste, nove pull requests',
          kind: 'problema',
          body: [
            'Num marketplace, mudar a regra de frete grátis acima de R$ 150 exigiu **nove PRs em cinco serviços**. Cada time revisou, esperou o outro e fez o deploy numa ordem combinada por mensagem.',
            'O sistema estava "dividido", mas o ajuste continuava sendo uma mudança só: os limites estavam no lugar errado.',
          ],
          visual: fretePropaga({ activeNodes: ['frete', 'pedido', 'fiscal', 'promo', 'estoque'], badges: [{ node: 'frete', text: '1 regra', tone: 'info' }, { node: 'estoque', text: 'mudou', tone: 'warn' }, { node: 'fiscal', text: 'mudou', tone: 'warn' }] }),
        },
        {
          title: 'Coesão: o que muda junto fica junto',
          kind: 'conceito',
          body: [
            '**Coesão** é o quanto as partes dentro de um módulo existem pelo mesmo motivo. Alta coesão: quando a regra de negócio muda, você mexe num lugar só. Baixa coesão: a mesma regra está espalhada.',
            'Um teste útil: liste os motivos pelos quais o módulo precisa mudar. Se são cinco motivos não relacionados, ele tem responsabilidades demais.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Baixa coesão', tone: 'coral', points: ['Regra de frete em 5 serviços', 'Cada mudança vira operação conjunta', 'Ninguém é dono do todo'] },
            right: { title: 'Alta coesão', tone: 'green', points: ['Frete em um módulo', 'Mudança em um PR', 'Um time responde pela regra'] },
          },
        },
        {
          title: 'Acoplamento: o preço de depender',
          kind: 'conceito',
          body: [
            '**Acoplamento** é o quanto um módulo precisa saber ou esperar de outro. Nem todo acoplamento é um defeito (módulos precisam conversar), mas ele tem formas bem diferentes em gravidade.',
            'Quanto mais implícito e mais forte, pior: compartilhar a **tabela do banco** é pior do que combinar um **contrato de API** versionado.',
          ],
          visual: {
            type: 'table',
            columns: ['Acoplamento', 'Exemplo', 'Gravidade'],
            rows: [
              ['Por dados compartilhados', 'Dois serviços leem e escrevem a mesma tabela', 'Alta'],
              ['Temporal (síncrono)', 'A espera a resposta de B para continuar', 'Média'],
              ['Por contrato', 'A usa a API versionada de B', 'Baixa'],
              ['Por eventos', 'A publica fato; B reage sem A saber', 'Baixa'],
            ],
            highlightRows: [0],
          },
          check: {
            type: 'mcq',
            prompt: 'Dois serviços escrevem na mesma tabela `cliente`. Qual é o maior problema?',
            options: [
              'A tabela fica grande demais.',
              'O banco consome mais memória.',
              'Os serviços precisam usar a mesma linguagem.',
              'Mudar uma coluna exige coordenar os dois times, e as regras se contradizem sem ninguém notar.',
            ],
            answer: 3,
            explanation: 'Dados compartilhados fazem do esquema um contrato implícito. Qualquer mudança vira operação conjunta e as invariantes do dado ficam sem dono.',
          },
        },
        {
          title: 'Banco compartilhado, na prática',
          kind: 'exemplo',
          body: [
            'Pedidos e Cobrança consultam a mesma tabela `cliente`. Um dia, Cobrança renomeia `cnpj` para `documento` para aceitar CPF. Pedidos quebra em produção, porque ninguém disse a eles.',
            'A saída: cada serviço é **dono dos seus dados**; outros pedem pela API ou recebem eventos. O custo é duplicar um pouco de informação.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'ped', label: 'Pedidos', kind: 'service', x: 16, y: 26 },
              { id: 'cob', label: 'Cobrança', kind: 'service', x: 16, y: 74 },
              { id: 'tab', label: 'tabela cliente', kind: 'db', x: 70, y: 50 },
            ],
            edges: [
              { from: 'ped', to: 'tab', label: 'lê/escreve' },
              { from: 'cob', to: 'tab', label: 'lê/escreve' },
            ],
            badges: [{ node: 'tab', text: 'renomeou cnpj', tone: 'bad' }, { node: 'ped', text: 'quebrou', tone: 'bad' }],
            tags: [{ node: 'tab', text: 'contrato implícito', tone: 'coral', side: 'bottom' }],
          },
        },
        {
          title: 'Medir pelo histórico',
          kind: 'conceito',
          body: [
            'Opinião sobre limites rende discussão eterna. O repositório já guarda um dado melhor: **quais módulos mudam juntos** nos mesmos PRs. Se dois módulos mudam juntos em 60% das vezes, o limite entre eles provavelmente está errado.',
            'Aqui, a coluna de barras mostra o percentual de PRs de 6 meses em que o par mudou junto. Os dois primeiros pares são candidatos a virar um módulo só, ou a ganhar um contrato mais estável.',
          ],
          visual: {
            type: 'chart',
            kind: 'bar',
            yLabel: '% dos PRs com mudança conjunta',
            categories: ['Frete × Pedido', 'Frete × Fiscal', 'Pedido × Estoque', 'Catálogo × Suporte'],
            series: [{ name: 'mudam juntos', tone: 'coral', values: [62, 48, 21, 4] }],
          },
          callout: { label: 'IDEIA-CHAVE', text: 'Um bom limite é aquele que raramente precisa ser atravessado por uma mudança comum.' },
        },
        {
          title: 'Decidindo o que fazer',
          kind: 'pratica',
          body: [
            'Com a medição, as ações são claras. Pares que mudam juntos quase sempre: **juntar** (ou levar uma regra para um dono único). Pares independentes: **manter separados**. Pares no meio: investigar o contrato entre eles.',
            'Evite o reflexo de criar "um serviço de utilidades" para a regra compartilhada: ele vira o novo ponto de acoplamento de todo mundo.',
          ],
          check: {
            type: 'mcq',
            prompt: 'Frete e Fiscal mudam juntos em 48% dos PRs, e as duas equipes se bloqueiam. Qual é a ação mais promissora?',
            options: [
              'Adicionar mais um serviço intermediário entre os dois.',
              'Levar a regra de cálculo de frete para um dono único e deixar Fiscal só consumi-la por contrato.',
              'Trocar a linguagem de um dos dois.',
              'Aumentar o tempo de revisão dos PRs.',
            ],
            answer: 1,
            explanation: 'O sintoma indica uma regra espalhada. Dar a ela um dono e uma interface estável ataca a causa; um intermediário apenas adiciona uma terceira peça para coordenar.',
          },
        },
        {
          title: 'Quando o acoplamento é aceitável',
          kind: 'exemplo',
          body: [
            'Acoplamento é o preço de módulos que cooperam. Dentro de um módulo coeso, ele é **bem-vindo**. Entre módulos, aceite quando o contrato é **pequeno, estável e versionado**.',
            'O defeito é acoplar sem perceber: por tabela, por pressupostos de ordem de chegada ou por uma biblioteca compartilhada que muda a cada semana.',
          ],
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Coesão é o que muda junto morar junto. Acoplamento é quanto um módulo depende dos detalhes de outro. Compare opções pelo tipo e pela gravidade, e valide com o histórico real de mudanças.',
            'Antes de criar fronteiras novas, meça onde as atuais incomodam.',
          ],
          callout: { label: 'REPARE', text: 'Microsserviços não consertam um limite errado: eles o tornam mais caro de cruzar, porque agora há rede no meio.' },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'arq-dominios-e-contextos',
      title: 'Domínios e contextos delimitados',
      minutes: 13,
      level: 'Avançado',
      summary: 'Uma mesma palavra significa coisas diferentes em áreas diferentes do negócio; cada contexto delimitado tem sua linguagem e seu modelo, ligados por contratos.',
      objectives: [
        'Explicar o que é linguagem ubíqua e por que ela importa',
        'Identificar contextos delimitados a partir do vocabulário e das regras',
        'Desenhar relações simples entre contextos (eventos e camada anticorrupção)',
        'Diferenciar contexto delimitado de microsserviço',
      ],
      steps: [
        {
          title: 'A tabela Cliente com 80 colunas',
          kind: 'problema',
          body: [
            'Numa operadora de internet, a tabela `cliente` tem **80 colunas**: umas de vendas (origem do lead), outras de cobrança (dia de vencimento), outras de suporte (último chamado). Todo time mexe nela e ninguém a entende inteira.',
            'O problema não é técnico: a palavra "cliente" nunca foi definida. Cada área usa o mesmo nome para uma coisa diferente.',
          ],
          visual: {
            type: 'table',
            columns: ['Área', '"Cliente" significa', 'Dado que importa'],
            rows: [
              ['Vendas', 'Quem demonstrou interesse', 'Origem do lead, proposta'],
              ['Cobrança', 'Quem paga a fatura', 'Documento, vencimento, inadimplência'],
              ['Suporte', 'Quem abre chamado', 'Contato, histórico, plano'],
            ],
          },
        },
        {
          title: 'Linguagem ubíqua',
          kind: 'conceito',
          body: [
            'Uma **linguagem ubíqua** é o vocabulário que times de negócio e de engenharia usam, igual, na conversa, no código e nos testes. Em vez de "o objeto da tabela X", o código fala "fatura", "proposta" e "contrato".',
            'Quando o código usa palavras diferentes das do negócio, cada mudança passa por uma tradução, e cada tradução é um lugar para o erro nascer.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Sem linguagem comum', tone: 'coral', points: ['Código: `UserAccount`, `status = 3`', 'Negócio: "assinante inadimplente"', 'Cada reunião precisa de tradutor'] },
            right: { title: 'Com linguagem ubíqua', tone: 'green', points: ['Código: `Assinante`, `inadimplente()`', 'Negócio e código usam o mesmo termo', 'Regra nova nasce com o nome certo'] },
          },
        },
        {
          title: 'Contexto delimitado',
          kind: 'conceito',
          body: [
            'Um **contexto delimitado** é a fronteira dentro da qual um termo tem **um significado só**. Vendas, Cobrança e Suporte são três contextos, cada um com o seu "cliente", com os seus dados e as suas regras.',
            'Em vez de um modelo universal gigante, você mantém **vários modelos pequenos**, coesos, e liga os contextos por contratos explícitos.',
          ],
          visual: contextos({ groups: [{ label: 'Vendas', nodes: ['vendas'], tone: 'green' }, { label: 'Cobrança', nodes: ['cobranca'], tone: 'violet' }, { label: 'Suporte', nodes: ['suporte'], tone: 'orange' }] }),
          callout: { label: 'IDEIA-CHAVE', text: 'Não existe "o cliente" no sistema inteiro. Existe o cliente de cada contexto.' },
        },
        {
          title: 'Como achar os limites',
          kind: 'conceito',
          body: [
            'Três pistas, em ordem de confiabilidade: onde o **vocabulário muda** (a mesma palavra com outro sentido), onde as **regras mudam em ritmos diferentes** e onde **times diferentes tomam decisões** sobre os dados.',
            'Uma oficina com negócio e engenharia, mapeando os eventos do domínio numa parede ("pedido feito", "pagamento recusado") revela os agrupamentos com mais rapidez que qualquer diagrama de classes.',
          ],
          visual: {
            type: 'table',
            columns: ['Pista', 'Pergunta', 'Sinal de limite'],
            rows: [
              ['Vocabulário', 'A palavra tem o mesmo sentido para todos?', 'Definições diferentes'],
              ['Ritmo de mudança', 'As regras mudam juntas?', 'Mudanças em épocas e donos distintos'],
              ['Decisão', 'Quem decide sobre este dado?', 'Donos de negócio diferentes'],
              ['Eventos', 'Quais fatos agrupam naturalmente?', 'Clusters de eventos coesos'],
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual dos sinais abaixo mais indica a existência de dois contextos delimitados?',
            options: [
              'Dois times usam linguagens de programação diferentes.',
              'A tabela tem mais de 50 colunas.',
              'A palavra "pedido" tem definições diferentes para Vendas e para Logística.',
              'Dois serviços ficam em repositórios distintos.',
            ],
            answer: 2,
            explanation: 'Contexto é um limite de significado. Linguagem de programação, tamanho de tabela e repositório são decisões técnicas que não dizem nada sobre o vocabulário do negócio.',
          },
        },
        {
          title: 'Ligando contextos',
          kind: 'exemplo',
          body: [
            'Contextos conversam por **eventos** ("VendaFechada") e por **contratos** estáveis. O receptor traduz para o próprio modelo, numa **camada anticorrupção**: ela impede que o vocabulário de fora invada o seu modelo.',
            'No mapa: Vendas publica `VendaFechada`; Cobrança traduz o evento para uma `Assinatura` própria. Se Vendas mudar o formato interno, só a tradução muda.',
          ],
          visual: contextos({
            activeNodes: ['vendas', 'cobranca'],
            activeEdges: ['vendas>cobranca'],
            packets: [{ edge: 'vendas>cobranca', label: 'VendaFechada', kind: 'event' }],
            tags: [{ node: 'cobranca', text: 'camada anticorrupção', icon: 'shield', tone: 'violet', side: 'bottom' }],
          }),
        },
        {
          title: 'Contexto não é microsserviço',
          kind: 'conceito',
          body: [
            'Um contexto delimitado é uma fronteira **lógica**; um microsserviço é uma decisão de **implantação**. Um contexto pode viver como módulo dentro de um monolito, e um contexto grande pode ter vários serviços.',
            'Comece pelos contextos dentro de um monolito modular. Se a fronteira estiver certa, extrair um serviço depois é mecânico; se estiver errada, você descobre barato.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Monolito modular', tone: 'green', points: ['Contextos como pacotes com contrato', 'Uma transação, um deploy', 'Descobre limites errados a baixo custo'] },
            right: { title: 'Serviços separados', tone: 'orange', points: ['Rede entre contextos', 'Consistência eventual, deploys independentes', 'Limite errado custa muito para corrigir'] },
          },
          check: {
            type: 'aberta',
            prompt: 'Explique, em suas palavras, a diferença entre contexto delimitado e microsserviço, com um exemplo.',
            minChars: 120,
            placeholder: 'Um contexto delimitado é...',
            rubric: [
              { criterion: 'Diz que contexto é uma fronteira de significado/modelo' },
              { criterion: 'Diz que microsserviço é uma unidade de implantação' },
              { criterion: 'Dá um exemplo (ex.: contexto de Cobrança como módulo de um monolito)' },
            ],
            modelAnswer: [
              'Contexto delimitado é uma fronteira de significado: dentro dela os termos e as regras têm um sentido só. Microsserviço é uma unidade de implantação e execução independente.',
              'Por exemplo, o contexto de Cobrança pode ser um módulo dentro do monolito, com seu modelo e seu contrato, sem nenhum serviço separado. Se algum dia precisar escalar sozinho, aí vira serviço.',
            ],
            explanation: 'Misturar os dois leva a cortar por tecnologia em vez de por significado do negócio.',
          },
        },
        {
          title: 'Limite certo, custo menor',
          kind: 'exemplo',
          body: [
            'A operadora separou três contextos. A tabela de 80 colunas virou três modelos pequenos. O tempo médio para entregar uma mudança em Cobrança caiu de 11 para 4 dias, porque o time deixou de negociar cada coluna com os outros.',
            'Um bom limite não elimina a comunicação: ele a reduz ao necessário e a torna explícita, em contratos que podem ser versionados e testados.',
          ],
          visual: {
            type: 'chart',
            kind: 'bar',
            yLabel: 'dias para entregar uma mudança em Cobrança',
            categories: ['Tabela única', 'Três contextos'],
            series: [{ name: 'dias', tone: 'green', values: [11, 4] }],
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Procure limites onde o vocabulário e as regras mudam. Dê a cada contexto um modelo próprio e uma linguagem ubíqua. Ligue-os por eventos e contratos, com uma camada anticorrupção quando o vocabulário vizinho for estranho.',
            'Contexto é uma ideia de negócio; serviço é uma escolha de implantação. Decida a primeira antes da segunda.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Desenhe os limites pelo negócio e implante pela necessidade.' },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'arq-lei-de-conway',
      title: 'Lei de Conway: times e serviços',
      minutes: 11,
      level: 'Avançado',
      summary: 'A estrutura do software acaba espelhando a estrutura de comunicação da organização; desenhe times e arquitetura juntos.',
      objectives: [
        'Explicar a Lei de Conway com um exemplo',
        'Comparar times por camada e times por fluxo de valor',
        'Aplicar a manobra inversa: desenhar times para obter a arquitetura desejada',
        'Considerar a carga cognitiva ao dividir responsabilidades',
      ],
      steps: [
        {
          title: 'Três times por feature',
          kind: 'problema',
          body: [
            'Uma seguradora organizou os times por camada: **front-end**, **back-end** e **dados**. Cada feature nova precisa dos três, em sequência, com fila de prioridades diferente em cada um.',
            'Uma mudança simples no formulário de sinistro leva 19 dias, dos quais só 6 são trabalho de verdade. O resto é espera.',
          ],
          visual: {
            type: 'timeline',
            unit: 'dias',
            lanes: [
              { label: 'Front', segments: [{ start: 0, end: 2, label: 'trabalho', tone: 'green' }] },
              { label: 'Back', segments: [{ start: 5, end: 8, label: 'trabalho', tone: 'green' }] },
              { label: 'Dados', segments: [{ start: 13, end: 14, label: 'trabalho', tone: 'green' }, { start: 14, end: 19, label: 'fila + revisão', tone: 'coral' }] },
            ],
            total: 19,
          },
          metrics: [{ label: 'Prazo', value: '19 dias' }, { label: 'Trabalho real', value: '6 dias' }],
        },
        {
          title: 'O enunciado da lei',
          kind: 'conceito',
          body: [
            'A **Lei de Conway**, observada por um programador nos anos 1960, diz que organizações projetam sistemas que **copiam sua estrutura de comunicação**. Quatro times produzem, com boa chance, um sistema com quatro grandes partes.',
            'Não é uma maldição: é uma força. Se você a ignora, ela molda a arquitetura por você, e raramente do jeito que você queria.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 't1', label: 'Time A', kind: 'user', x: 14, y: 26 },
              { id: 't2', label: 'Time B', kind: 'user', x: 14, y: 74 },
              { id: 'm1', label: 'Módulo A', kind: 'service', x: 74, y: 26 },
              { id: 'm2', label: 'Módulo B', kind: 'service', x: 74, y: 74 },
            ],
            edges: [
              { from: 't1', to: 'm1', label: 'constrói' },
              { from: 't2', to: 'm2', label: 'constrói' },
              { from: 't1', to: 't2', label: 'reunião mensal', dashed: true },
              { from: 'm1', to: 'm2', label: 'API rígida', dashed: true },
            ],
          },
          callout: { label: 'REPARE', text: 'Onde a comunicação entre times é cara, a interface entre módulos tende a ser rígida e burocrática.' },
        },
        {
          title: 'Camadas × fluxo de valor',
          kind: 'exemplo',
          body: [
            'Times por **camada** otimizam especialistas, mas transformam cada entrega numa fila entre times. Times por **fluxo de valor** (ex.: "sinistros", "apólices") têm tudo de que precisam para entregar sozinhos.',
            'O mesmo formulário, entregue por um time de sinistros com front, back e dados, levaria cerca de 9 dias, porque a espera entre equipes some.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Times por camada', tone: 'coral', points: ['Especialistas aprofundam a técnica', 'Toda feature atravessa 3 filas', 'Ninguém é dono do resultado'] },
            right: { title: 'Times por fluxo', tone: 'green', points: ['Entrega fim a fim sem fila externa', 'Dono claro do contexto de negócio', 'Exige ensinar habilidades entre pessoas'] },
          },
          check: {
            type: 'mcq',
            prompt: 'Uma empresa tem cinco times e quer que o sistema tenha contextos independentes. O que a Lei de Conway sugere?',
            options: [
              'Alinhar os times aos contextos desejados, para a estrutura de comunicação favorecer o desenho.',
              'Desenhar a arquitetura alvo e manter os times como estão.',
              'Manter os times por camada para evitar duplicação.',
              'Contratar um arquiteto para revisar todo PR.',
            ],
            answer: 0,
            explanation: 'Se a arquitetura copia a estrutura de comunicação, a forma de obter a arquitetura desejada é moldar os times de acordo. Revisão central não altera a estrutura de comunicação.',
          },
        },
        {
          title: 'A manobra inversa',
          kind: 'conceito',
          body: [
            'A **manobra inversa de Conway** usa a lei a seu favor: desenhe primeiro a arquitetura alvo (contextos), depois **reorganize os times** para espelhá-la. A estrutura de comunicação passa a empurrar o sistema na direção certa.',
            'O contrário também vale: se você precisa de um limite entre dois módulos, ponha-os em times diferentes, e se quer que mudem juntos, ponha-os no mesmo time.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'arq', label: 'Arquitetura alvo', kind: 'box', icon: 'drafting-compass', x: 16, y: 50 },
              { id: 'times', label: 'Times alinhados', kind: 'user', x: 50, y: 50 },
              { id: 'sis', label: 'Sistema resultante', kind: 'service', x: 84, y: 50 },
            ],
            edges: [
              { from: 'arq', to: 'times', label: 'desenha' },
              { from: 'times', to: 'sis', label: 'produz' },
            ],
            activeNodes: ['arq', 'times'],
            activeEdges: ['arq>times'],
          },
        },
        {
          title: 'Carga cognitiva e tamanho',
          kind: 'conceito',
          body: [
            'Um time só entrega bem o que **cabe na cabeça** dele. Um contexto de negócio com vinte serviços, três bancos e regras históricas excede a carga cognitiva de um time de sete pessoas, e a qualidade cai.',
            'Dimensione os times por carga: cada um dono de um contexto que entende por inteiro, com as dependências restantes por interfaces claras, de preferência por autoatendimento.',
          ],
          visual: {
            type: 'table',
            columns: ['Sinal', 'O que indica'],
            rows: [
              ['Ninguém entende o módulo inteiro', 'Carga acima do que o time suporta'],
              ['Todo PR espera revisão de outro time', 'Limite de propriedade confuso'],
              ['Plantão acorda por serviços que o time não conhece', 'Responsabilidade maior que o conhecimento'],
              ['Features entregues sem pedir nada a outros times', 'Time bem dimensionado'],
            ],
            highlightRows: [3],
          },
        },
        {
          title: 'Alinhando uma reorganização',
          kind: 'pratica',
          body: [
            'Reorganizar times é uma decisão **cara e de mão única** (as pessoas criam laços e conhecimento). Faça de forma incremental: um fluxo de cada vez, medindo o prazo de entrega antes e depois.',
            'Registre num ADR a hipótese ("o time de sinistros entrega fim a fim") e o critério de sucesso ("reduzir o prazo de 19 para menos de 10 dias").',
          ],
          check: {
            type: 'mcq',
            prompt: 'Qual métrica melhor mostra que a reorganização por fluxo de valor funcionou?',
            options: [
              'Número de reuniões por semana.',
              'Quantidade de linhas de código escritas.',
              'Número de pessoas por time.',
              'Prazo entre começar e entregar uma mudança em produção.',
            ],
            answer: 3,
            explanation: 'O objetivo da reorganização é reduzir a espera entre times. O prazo de entrega fim a fim mede exatamente isso; as demais métricas não se relacionam ao problema.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Sistemas copiam a comunicação das organizações. Quem desenha arquitetura sem olhar para os times vai ser surpreendido; quem desenha os dois juntos usa a lei a favor.',
            'Alinhe times a contextos de negócio, limite a carga cognitiva e meça o resultado pelo prazo de entrega.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Arquitetura e organização são o mesmo desenho visto de dois ângulos.' },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: limites, contextos e times',
    intro: 'Aplique acoplamento, coesão, contextos delimitados e Conway em decisões que misturam código e organização.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual descreve melhor um módulo com alta coesão?',
        options: [
          'Tem muitos métodos úteis para todo o sistema.',
          'Reúne o que muda pelo mesmo motivo, de modo que uma regra nova toca um lugar só.',
          'Não depende de nenhum outro módulo.',
          'Foi escrito por uma só pessoa.',
        ],
        answer: 1,
        explanation: 'Coesão é sobre propósito comum: as partes mudam juntas e pelas mesmas razões. Não depender de ninguém é outra coisa (e raramente possível).',
      },
      {
        type: 'multi',
        prompt: 'Quais situações indicam acoplamento perigoso entre dois serviços?',
        options: [
          'Os dois escrevem na mesma tabela do banco',
          'Um chama a API versionada do outro',
          'Os dois precisam ser implantados na mesma ordem e janela',
          'Um publica eventos que o outro pode ignorar',
        ],
        answers: [0, 2],
        explanation: 'Dados compartilhados e implantação obrigatoriamente coordenada tornam o acoplamento implícito e forte. API versionada e eventos opcionais são contratos explícitos.',
      },
      {
        type: 'order',
        prompt: 'Ordene um caminho razoável para decidir limites num sistema existente.',
        items: [
          'Levantar dados: quais módulos mudam juntos no histórico e o vocabulário e os eventos de cada área',
          'Propor contextos delimitados e seus contratos',
          'Isolar os contextos como módulos dentro do monolito',
          'Extrair serviços só onde a necessidade de escala ou de time exigir',
        ],
        explanation: 'Os dados e o vocabulário informam os limites; módulos dentro do monolito validam barato; extração para serviço vem por último e só com motivo.',
      },
      {
        type: 'numeric',
        prompt: 'Nos últimos 6 meses houve 80 PRs que tocaram o módulo Frete. Em 36 deles, o módulo Fiscal também mudou. Que percentual dos PRs de Frete mudou junto com Fiscal?',
        answer: 45,
        tolerancePercent: 0,
        unit: '%',
        explanation: '36 ÷ 80 = 0,45, ou 45%. É um acoplamento alto: sugere regra espalhada ou um limite no lugar errado.',
      },
      {
        type: 'mcq',
        prompt: 'Qual afirmação sobre contexto delimitado e microsserviço está correta?',
        options: [
          'São sinônimos.',
          'Todo contexto precisa de seu próprio banco e cluster.',
          'Contexto é fronteira de significado; microsserviço é uma escolha de implantação.',
          'Microsserviços eliminam a necessidade de definir contextos.',
        ],
        answer: 2,
        explanation: 'Contexto responde "onde o termo tem um sentido só"; microsserviço responde "como implantamos". Um contexto pode ser módulo de um monolito.',
      },
      {
        type: 'mcq',
        prompt: 'Cada feature de uma empresa atravessa três times por camada e leva semanas. O que a Lei de Conway sugere tentar primeiro?',
        options: [
          'Formar times por fluxo de valor, com as habilidades necessárias para entregar fim a fim.',
          'Mais um serviço de integração entre as camadas.',
          'Aumentar o número de reuniões de alinhamento.',
          'Criar um comitê para aprovar cada feature.',
        ],
        answer: 0,
        explanation: 'A espera vem da estrutura de comunicação. Mudar a estrutura (times por fluxo) ataca a causa; reuniões e comitês acrescentam mais coordenação.',
      },
      {
        type: 'aberta',
        context: [
          'Uma empresa de logística tem um monolito e 40 engenheiros. A liderança quer dividir em 30 microsserviços "para escalar o time". Hoje o maior problema é que mudanças de Roteirização e de Entregas se bloqueiam mutuamente nos mesmos arquivos.',
        ],
        prompt: 'Argumente por que dividir já em 30 serviços não é a melhor primeira medida e proponha um passo mais barato.',
        minChars: 250,
        placeholder: 'Eu começaria identificando...',
        rubric: [
          { criterion: 'Cita um custo concreto de dividir em 30 serviços', hint: 'Ex.: transações distribuídas, plantão, pipelines, rede.' },
          { criterion: 'Liga o problema aos limites (Roteirização × Entregas), não ao tamanho do monolito' },
          { criterion: 'Propõe um passo incremental, como módulos com contrato dentro do monolito' },
          { criterion: 'Propõe medir algo antes (ex.: PRs que mudam juntos)' },
          { criterion: 'Menciona times alinhados a contextos (Conway) ou critério para extrair depois' },
        ],
        modelAnswer: [
          'O bloqueio vem de limites mal desenhados entre Roteirização e Entregas, e não do fato de ser um monolito. Dividir em 30 serviços cobraria rede entre peças que ainda mudam juntas, transações distribuídas, 30 pipelines e um plantão difícil, e o bloqueio entre os times continuaria, agora com latência no meio.',
          'Eu mediria quais módulos mudam juntos nos PRs dos últimos seis meses, definiria Roteirização e Entregas como contextos com contrato explícito dentro do monolito e alinharia um time a cada contexto. Só extrairia serviços quando houvesse motivo concreto, como escala ou ritmo de deploy muito distinto.',
        ],
        explanation: 'A resposta forte nomeia o custo da divisão, diagnostica o problema real (limites) e propõe um passo barato e reversível, com uma métrica para provar o ganho.',
      },
      {
        type: 'mcq',
        prompt: 'Duas áreas definem "pedido" de formas diferentes e cada uma tem regras próprias. Qual é a melhor modelagem?',
        options: [
          'Uma classe `Pedido` universal com todos os campos de todas as áreas.',
          'Um banco compartilhado, para evitar duplicação.',
          'Esperar as áreas concordarem numa definição única.',
          'Um modelo de pedido por contexto, ligados por eventos e contratos explícitos.',
        ],
        answer: 3,
        explanation: 'Um modelo único cresce com todas as exceções e vira um ponto de coordenação. Modelos por contexto, ligados por eventos, preservam autonomia ao custo de alguma duplicação.',
      },
      {
        type: 'cenario',
        prompt: 'Cobrança e Vendas brigam pela tabela Cliente',
        start: 'sintoma',
        passPoints: 10,
        nodes: {
          sintoma: {
            speaker: 'Tech lead',
            text: ['O deploy semanal falha porque mexer na tabela `cliente` quebra três times. Todo mundo quer mexer nela. Qual é o primeiro passo?'],
            visual: {
              type: 'metrics',
              tiles: [{ label: 'Deploys com falha', value: 38, unit: '%', tone: 'bad' }, { label: 'Colunas em cliente', value: 80, tone: 'warn' }, { label: 'Times mexendo', value: 3 }],
            },
            choices: [
              { label: 'Mapear o histórico de mudanças e o vocabulário de cada área antes de cortar', next: 'mapa', points: 3, feedback: 'Dados e linguagem mostram onde estão os limites reais, em vez de adivinhar.' },
              { label: 'Criar um time central de banco de dados dono da tabela', next: 'mapa', points: 1, feedback: 'Reduz conflitos de esquema, mas cria um gargalo: todas as mudanças passam por um terceiro time. Conway cobra a conta.' },
              { label: 'Quebrar em um microsserviço por tabela, já nesta sprint', next: 'fim-tabelas', points: 0, feedback: 'Cortar por tabela é cortar por tecnologia, não por significado de negócio. Os limites errados agora têm rede no meio.' },
            ],
          },
          mapa: {
            speaker: 'Tech lead',
            text: ['O histórico mostra que 70% dos PRs de Cobrança tocam só colunas de pagamento, e Vendas e Cobrança usam "cliente" com sentidos diferentes. Como seguir?'],
            choices: [
              { label: 'Extrair o modelo único numa biblioteca compartilhada', next: 'integracao', points: 1, feedback: 'Tira a tabela do centro, mas o acoplamento continua: toda mudança na biblioteca exige coordenar versões dos dois times.' },
              { label: 'Separar dois contextos, cada um com seu modelo de cliente', next: 'integracao', points: 3, feedback: 'O vocabulário diferente e os ritmos de mudança distintos são o sinal clássico de contextos separados.' },
              { label: 'Criar um cliente universal, mais completo, que atenda a todos', next: 'fim-gigante', points: 0, feedback: 'O modelo universal acumula as exceções de todos e vira o novo ponto de bloqueio.' },
            ],
          },
          integracao: {
            speaker: 'SRE',
            text: ['Cobrança precisa saber quando uma venda é fechada para emitir a primeira fatura. Qual é a integração?'],
            choices: [
              { label: 'Chamar a API de Vendas a cada cobrança', next: 'times', points: 1, feedback: 'Funciona e é explícito, mas Cobrança passa a depender da disponibilidade de Vendas em cada operação.' },
              { label: 'Vendas publica o evento VendaFechada com o mínimo; Cobrança constrói sua própria cópia', next: 'times', points: 3, feedback: 'Evento com contrato pequeno mantém cada contexto dono dos seus dados, com mínima dependência temporal.' },
              { label: 'Cobrança lê o banco de Vendas direto, é mais rápido', next: 'fim-acoplado', points: 0, feedback: 'Volta ao banco compartilhado: o esquema de Vendas vira contrato implícito e a próxima mudança quebra Cobrança.' },
            ],
          },
          times: {
            speaker: 'PM',
            text: ['Os times hoje são por camada: front, back e dados. Cada feature de Cobrança ainda precisa dos três. Como lidar com isso?'],
            choices: [
              { label: 'Mudar o organograma no papel, sem mudar quem decide', next: 'migracao', points: 1, feedback: 'Sem mudar a autoridade e o conhecimento, a comunicação real continua igual e o sistema volta a refletir os times antigos.' },
              { label: 'Manter os times por camada e só mudar o código', next: 'fim-conway', points: 0, feedback: 'Com a comunicação intacta, a arquitetura tende a voltar ao desenho antigo. A estrutura vence.' },
              { label: 'Alinhar times aos contextos: um time de Vendas e um de Cobrança, cada um fim a fim', next: 'migracao', points: 3, feedback: 'Conway a favor: a comunicação passa a espelhar os contextos que você quer manter.' },
            ],
          },
          migracao: {
            speaker: 'Tech lead',
            text: ['Como conduzimos a mudança sem parar a entrega?'],
            choices: [
              { label: 'Mover um fluxo de cada vez, medindo o prazo de entrega antes e depois', next: 'fim-bom', points: 3, feedback: 'Incremental e medido: cada passo é reversível e a métrica diz se vale continuar.' },
              { label: 'Congelar as features por três meses para reorganizar tudo', next: 'fim-lento', points: 1, feedback: 'Resolve, mas o custo de parar o negócio é alto e o risco de erro se acumula num salto grande.' },
            ],
          },
          'fim-bom': { text: ['Em dois meses, o prazo de entrega de Cobrança cai de 19 para 8 dias, e as falhas de deploy somem.'], ending: { title: 'Limites e times alinhados', text: 'Dois contextos com eventos, times fim a fim e mudança incremental medida.', tone: 'ok' } },
          'fim-lento': { text: ['A estrutura final é boa, mas o congelamento custou uma campanha e a confiança da área de negócio.'], ending: { title: 'Certo, mas caro', text: 'O desenho está correto; o ritmo da mudança ficou arriscado e custoso.', tone: 'warn' } },
          'fim-tabelas': { text: ['Os serviços por tabela precisam de chamadas em todo fluxo. A latência dobra e os deploys continuam coordenados.'], ending: { title: 'Microsserviços por tabela', text: 'Limites sem significado de negócio viraram rede entre peças que mudam juntas.', tone: 'bad' } },
          'fim-gigante': { text: ['O "cliente universal" ganha 120 colunas. Todos os times dependem dele e ninguém pode mudá-lo sozinho.'], ending: { title: 'O modelo que tudo atende', text: 'Um modelo único centraliza o acoplamento em vez de resolvê-lo.', tone: 'bad' } },
          'fim-acoplado': { text: ['Três semanas depois, Vendas renomeia uma coluna e a emissão de faturas para por um dia.'], ending: { title: 'Banco compartilhado de novo', text: 'O esquema voltou a ser contrato implícito entre os times.', tone: 'bad' } },
          'fim-conway': { text: ['Seis meses depois, os módulos novos refletem de novo as camadas, e o sistema volta ao desenho anterior.'], ending: { title: 'A organização venceu', text: 'Sem mudar a comunicação entre as pessoas, a arquitetura retorna à forma dos times.', tone: 'bad' } },
        },
        explanation: 'Medir antes de cortar, separar contextos pelo significado, integrar por eventos e alinhar times aos contextos, de forma incremental, é a sequência que une código e organização.',
      },
    ],
  },
};
