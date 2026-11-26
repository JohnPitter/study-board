import type { FlowVisual, Phase } from '../types';

/** Escrita replicada num anel, no estilo Dynamo (lição 1). */
const anel = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'cli', label: 'Cliente', kind: 'client', x: 10, y: 50 },
    { id: 'n1', label: 'Nó A', sublabel: 'coordenador', kind: 'db', x: 42, y: 20 },
    { id: 'n2', label: 'Nó B', kind: 'db', x: 78, y: 36 },
    { id: 'n3', label: 'Nó C', kind: 'db', x: 78, y: 70 },
    { id: 'n4', label: 'Nó D', kind: 'db', x: 42, y: 84 },
  ],
  edges: [
    { from: 'cli', to: 'n1', label: 'grava' },
    { from: 'n1', to: 'n2', label: 'réplica' },
    { from: 'n2', to: 'n3', label: 'réplica' },
    { from: 'n3', to: 'n4', dashed: true },
    { from: 'n4', to: 'n1', dashed: true },
  ],
  ...over,
});

/** Log particionado, no estilo Kafka (lição 1). */
const logParticionado = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'prod', label: 'Produtores', kind: 'service', x: 10, y: 50 },
    { id: 'p0', label: 'Partição 0', kind: 'queue', x: 46, y: 20 },
    { id: 'p1', label: 'Partição 1', kind: 'queue', x: 46, y: 50 },
    { id: 'p2', label: 'Partição 2', kind: 'queue', x: 46, y: 80 },
    { id: 'ca', label: 'Consumidor A', kind: 'service', x: 86, y: 30 },
    { id: 'cb', label: 'Consumidor B', kind: 'service', x: 86, y: 74 },
  ],
  edges: [
    { from: 'prod', to: 'p0' },
    { from: 'prod', to: 'p1' },
    { from: 'prod', to: 'p2' },
    { from: 'p0', to: 'ca' },
    { from: 'p1', to: 'ca' },
    { from: 'p2', to: 'cb' },
  ],
  ...over,
});

/** Lote em massa, no estilo MapReduce (lição 1). */
const lote = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'in', label: 'Entrada', sublabel: 'arquivos grandes', kind: 'db', x: 8, y: 50 },
    { id: 'm1', label: 'Map 1', kind: 'service', x: 34, y: 24 },
    { id: 'm2', label: 'Map 2', kind: 'service', x: 34, y: 76 },
    { id: 'r1', label: 'Reduce 1', kind: 'service', x: 66, y: 24 },
    { id: 'r2', label: 'Reduce 2', kind: 'service', x: 66, y: 76 },
    { id: 'out', label: 'Saída', kind: 'db', x: 92, y: 50 },
  ],
  edges: [
    { from: 'in', to: 'm1' },
    { from: 'in', to: 'm2' },
    { from: 'm1', to: 'r1', label: 'shuffle' },
    { from: 'm1', to: 'r2' },
    { from: 'm2', to: 'r1' },
    { from: 'm2', to: 'r2' },
    { from: 'r1', to: 'out' },
    { from: 'r2', to: 'out' },
  ],
  ...over,
});

export const phase: Phase = {
  id: 'arquitetura-f5',
  title: 'Lendo sistemas reais (papers e postmortems clássicos)',
  summary: 'Como ler um paper de sistemas ou um postmortem público e extrair as decisões, as premissas e o que deu errado.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'arq-licoes-de-sistemas-classicos',
      title: 'Lições de sistemas clássicos',
      minutes: 14,
      level: 'Avançado',
      summary: 'Três sistemas famosos (chave-valor altamente disponível, log distribuído e lote em massa) ensinam a ler premissas, decisões e o que cada um sacrifica.',
      objectives: [
        'Ler um sistema pela cadeia premissa, decisão e trade-off',
        'Explicar replicação com quórum e o que R + W > N garante',
        'Descrever o log particionado e a garantia de ordem',
        'Explicar o modelo map, shuffle e reduce e seu custo',
      ],
      steps: [
        {
          title: 'Vamos copiar o Dynamo',
          kind: 'problema',
          body: [
            'Num comitê, alguém propõe: "vamos usar a mesma arquitetura daquele banco famoso de chave-valor, ela escala muito". Outra pessoa quer "um log como o do Kafka para tudo", e uma terceira, "processar em lote como no MapReduce".',
            'Antes de copiar, a pergunta de quem lê sistemas reais é: **qual problema esse sistema tinha, e o que aceitou perder para resolvê-lo?** Quem copia a solução sem as premissas herda os custos sem os benefícios.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Copiar a solução', tone: 'coral', points: ['"Eles escalam, então nós também"', 'Herda os custos de outro contexto', 'Descobre as premissas em produção'] },
            right: { title: 'Ler a cadeia', tone: 'green', points: ['Qual era o problema?', 'Quais premissas permitiram a solução?', 'O que foi sacrificado?'] },
          },
        },
        {
          title: 'Premissa, decisão, trade-off',
          kind: 'conceito',
          body: [
            'Ao ler um paper ou um design de sistema, preencha sempre três colunas: a **premissa** (o que era verdade no contexto deles), a **decisão** (o que construíram por causa disso) e o **trade-off** (o que ficou pior).',
            'Se a sua premissa for diferente, a decisão deles pode não servir para você. Isso é o resultado mais útil de uma leitura, e não um defeito dela.',
          ],
          visual: {
            type: 'table',
            columns: ['Sistema (estilo)', 'Premissa', 'Decisão', 'Sacrifício'],
            rows: [
              ['Chave-valor tipo Dynamo', 'Escrita nunca pode ser recusada', 'Replicação em anel e quórum ajustável', 'Consistência forte'],
              ['Log tipo Kafka', 'Muitos leitores querem o mesmo fluxo', 'Log append-only particionado', 'Ordem global'],
              ['Lote tipo MapReduce', 'Dados enormes, máquinas que falham', 'Map, shuffle, reduce com reexecução', 'Latência'],
            ],
          },
        },
        {
          title: 'Chave-valor sempre disponível',
          kind: 'exemplo',
          body: [
            'Premissa do carrinho de compras: **recusar uma escrita custa dinheiro**; aceitar duas versões diferentes do carrinho se resolve depois. A decisão: cada chave é copiada em **N nós consecutivos num anel**, escolhidos por hash, e qualquer réplica pode aceitar a escrita.',
            'Se um nó cai, outro assume. Ninguém precisa de um líder único, e o sistema continua aceitando escritas em partições de rede.',
          ],
          visual: anel({ activeNodes: ['cli', 'n1', 'n2', 'n3'], activeEdges: ['cli>n1', 'n1>n2', 'n2>n3'], packets: [{ edge: 'cli>n1', label: 'grava', kind: 'req' }] }),
          callout: { label: 'IDEIA-CHAVE', text: 'Priorizar disponibilidade significa aceitar que duas réplicas fiquem diferentes por um tempo.' },
        },
        {
          title: 'O preço: quóruns e conflitos',
          kind: 'conceito',
          body: [
            'Com **N** réplicas, uma escrita espera **W** confirmações e uma leitura consulta **R** réplicas. Se **R + W > N**, toda leitura se sobrepõe a pelo menos uma réplica da última escrita bem-sucedida. Valores menores ganham velocidade e disponibilidade, mas podem devolver um valor velho. Essa garantia vale para quórum **estrito**; o Dynamo usa um quórum "frouxo" (se uma réplica está fora, outro nó guarda a escrita e a devolve depois), que mantém a escrita disponível mas enfraquece a garantia.',
            'Quando duas escritas concorrentes divergem, o sistema guarda **as duas versões** e deixa a aplicação reconciliar (por exemplo, unindo os itens de dois carrinhos). Isso empurra complexidade para quem usa.',
          ],
          visual: {
            type: 'table',
            columns: ['N', 'W', 'R', 'R + W > N?', 'Efeito'],
            rows: [
              ['3', '2', '2', 'Sim (4 > 3)', 'Leitura vê a última escrita'],
              ['3', '1', '1', 'Não (2)', 'Rápido, pode ler valor velho'],
              ['3', '3', '1', 'Sim (4 > 3)', 'Escrita lenta, leitura rápida'],
              ['3', '1', '3', 'Sim (4 > 3)', 'Escrita rápida, leitura lenta'],
            ],
            highlightRows: [0],
          },
          check: {
            type: 'mcq',
            prompt: 'Num sistema com N = 3 e quórum estrito, qual configuração garante que uma leitura sempre veja a última escrita bem-sucedida?',
            options: ['W = 1 e R = 1', 'W = 1 e R = 2', 'W = 2 e R = 1', 'W = 2 e R = 2'],
            answer: 3,
            explanation: 'Precisa-se de R + W > 3. Só 2 + 2 = 4 satisfaz. As outras somam 2 ou 3, e a leitura pode consultar réplicas que não receberam a última escrita.',
          },
        },
        {
          title: 'O log como espinha dorsal',
          kind: 'exemplo',
          body: [
            'Premissa do estilo Kafka: muitos sistemas querem **ler o mesmo fluxo de eventos**, cada um no seu ritmo. A decisão: um **log append-only, particionado e replicado**. Produtores só acrescentam ao fim; consumidores guardam seu próprio **offset** (onde pararam).',
            'Como a leitura é sequencial e o log fica retido por um período, é barato atender muitos consumidores e **reprocessar** o passado: basta voltar o offset.',
          ],
          visual: logParticionado({ activeNodes: ['prod', 'p0', 'p1', 'p2'], packets: [{ edge: 'prod>p1', label: 'evento', kind: 'event' }] }),
        },
        {
          title: 'O que o log sacrifica',
          kind: 'conceito',
          body: [
            'A **ordem é garantida só dentro de uma partição**, não entre partições. Para manter a ordem de um pedido, todos os eventos dele precisam ir para a mesma partição (pela chave). O número de partições limita o paralelismo dentro de um grupo de consumidores (cada partição é lida por um só consumidor do grupo).',
            'Também há custo operacional: operar o cluster, dimensionar partições e lidar com consumidores lentos que acumulam atraso.',
          ],
          visual: logParticionado({ activeNodes: ['p1', 'ca'], activeEdges: ['p1>ca'], badges: [{ node: 'p1', text: 'ordem garantida aqui', tone: 'ok' }, { node: 'p2', text: 'sem ordem global', tone: 'warn' }] }),
          check: {
            type: 'mcq',
            prompt: 'Eventos do pedido 42 (criado, pago, enviado) precisam ser consumidos nessa ordem num log particionado. O que fazer?',
            options: [
              'Usar uma partição por evento.',
              'Aumentar o número de consumidores.',
              'Usar o id do pedido como chave, para todos os eventos dele caírem na mesma partição.',
              'Confiar na ordem global do log.',
            ],
            answer: 2,
            explanation: 'A ordem só existe dentro da partição. Usar o id do pedido como chave leva todos os eventos dele à mesma partição. Não há ordem global entre partições.',
          },
        },
        {
          title: 'Lote em massa',
          kind: 'exemplo',
          body: [
            'Premissa do estilo MapReduce: **dados enormes, milhares de máquinas baratas, e algumas vão falhar**. A decisão: o programador escreve só duas funções, **map** (processa cada pedaço) e **reduce** (combina resultados por chave). O sistema cuida da distribuição, do embaralhamento (**shuffle**) e da **reexecução** de tarefas que falharam.',
            'Como as tarefas são determinísticas, reexecutar uma tarefa perdida é seguro: a falha deixa de ser um evento especial.',
          ],
          visual: lote({ activeNodes: ['in', 'm1', 'm2'], activeEdges: ['in>m1', 'in>m2'] }),
        },
        {
          title: 'Resumo: o preço de cada ideia',
          kind: 'resumo',
          body: [
            'O custo do lote é a **latência**: o resultado só existe quando tudo termina, e os dados intermediários passam pelo disco. O custo do log é a ordem parcial. O custo do chave-valor sempre disponível é a reconciliação de versões.',
            'Em todos, a lição é a mesma: uma escolha clara sobre o que priorizar, com custos conhecidos. Leia assim e você aproveita as ideias sem copiar o contexto.',
          ],
          visual: {
            type: 'table',
            columns: ['Estilo', 'Ganha', 'Paga'],
            rows: [
              ['Chave-valor com quórum', 'Disponibilidade e baixa latência', 'Consistência e reconciliação'],
              ['Log particionado', 'Muitos leitores, reprocessamento', 'Ordem só por partição'],
              ['Lote map/reduce', 'Escala e tolerância a falhas', 'Latência alta'],
            ],
          },
          callout: { label: 'REPARE', text: 'Quem diz "vamos usar o mesmo que eles" ainda não respondeu: qual é a nossa premissa?' },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'arq-lendo-postmortems',
      title: 'Como ler um postmortem público',
      minutes: 12,
      level: 'Avançado',
      summary: 'Postmortems públicos são aulas gratuitas de arquitetura: leia a cadeia de fatores, as premissas quebradas e transforme-os em perguntas sobre o seu sistema.',
      objectives: [
        'Reconhecer a estrutura de um postmortem',
        'Separar causa imediata de fatores contribuintes',
        'Identificar premissas quebradas e acoplamentos ocultos',
        'Transformar o aprendizado em perguntas sobre o seu sistema',
      ],
      steps: [
        {
          title: 'O resumo não basta',
          kind: 'problema',
          body: [
            'Um provedor de nuvem publica o postmortem de uma queda de quatro horas. O canal do time compartilha o resumo: "foi uma mudança de configuração". Todos concordam que "isso não acontece com a gente" e seguem em frente.',
            'Quem lê só a manchete aprende pouco. O valor está nos **detalhes da cadeia**: por que a mudança chegou a todo lugar, por que demorou a ser detectada e por que a recuperação foi lenta.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Leitura rasa', tone: 'coral', points: ['"Foi um erro de configuração"', '"Com a gente não acontece"', 'Nenhuma ação sobre o nosso sistema'] },
            right: { title: 'Leitura útil', tone: 'green', points: ['Que premissa se quebrou?', 'O que impediu a contenção?', 'Onde temos o mesmo desenho?'] },
          },
        },
        {
          title: 'Anatomia de um postmortem',
          kind: 'conceito',
          body: [
            'Postmortems bem escritos seguem uma estrutura: **impacto**, **linha do tempo**, **causa(s)**, **detecção**, **mitigação** e **ações**. Leia cada parte com uma pergunta diferente em mente.',
            'A linha do tempo é a mais valiosa: ela mostra quanto tempo se perdeu em cada fase (detectar, entender, agir) e onde a equipe estava no escuro.',
          ],
          visual: {
            type: 'table',
            columns: ['Seção', 'Pergunta ao ler'],
            rows: [
              ['Impacto', 'Quem foi afetado, por quanto tempo, de que forma?'],
              ['Linha do tempo', 'Onde se perdeu mais tempo: detectar, entender ou agir?'],
              ['Causas', 'Houve uma causa única ou vários fatores combinados?'],
              ['Detecção', 'Quem percebeu primeiro: o alarme ou o cliente?'],
              ['Mitigação', 'Havia caminho de volta rápido (rollback)?'],
              ['Ações', 'Elas tratam a causa ou só o sintoma?'],
            ],
          },
        },
        {
          title: 'Uma linha do tempo (fictícia)',
          kind: 'exemplo',
          body: [
            'Exemplo **fictício**, para estudar: uma mudança de configuração é aplicada a todas as regiões ao mesmo tempo, às 10h02. O alarme dispara às 10h09, mas a equipe só entende a causa às 10h31. O rollback leva até 10h58, porque a ferramenta de rollback também depende do sistema afetado.',
            'O tempo se divide assim: 7 minutos para detectar, 22 para entender e 27 para agir, num total de 56 minutos de impacto.',
          ],
          visual: {
            type: 'timeline',
            unit: 'min',
            lanes: [
              { label: 'Incidente', segments: [
                { start: 0, end: 7, label: 'detectar', tone: 'orange' },
                { start: 7, end: 29, label: 'entender', tone: 'coral' },
                { start: 29, end: 56, label: 'agir (rollback lento)', tone: 'violet' },
              ] },
              { label: 'Cliente', segments: [{ start: 0, end: 56, label: 'erro 503', tone: 'coral' }] },
            ],
            total: 60,
          },
          metrics: [{ label: 'Detectar', value: '7 min' }, { label: 'Entender', value: '22 min' }, { label: 'Agir', value: '27 min' }],
          check: {
            type: 'numeric',
            prompt: 'No incidente fictício, a mudança foi aplicada às 10h02 e o rollback terminou às 10h58. Quantos minutos durou o impacto?',
            answer: 56,
            tolerancePercent: 0,
            unit: 'min',
            explanation: 'De 10h02 a 10h58 são 56 minutos. Dividir o tempo em detectar, entender e agir (7 + 22 + 27) mostra onde investir primeiro.',
          },
        },
        {
          title: 'Causa raiz ou fatores',
          kind: 'conceito',
          body: [
            'Incidentes grandes raramente têm uma única causa. Costumam surgir de **vários fatores que se alinham**: uma mudança sem rollout gradual, um alarme insensível e uma ferramenta de recuperação com a mesma dependência do sistema que caiu.',
            'Desconfie de textos que terminam em "um engenheiro errou". O que importa é por que o sistema permitiu que um erro comum virasse uma queda.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'mud', label: 'Mudança de config', kind: 'box', x: 12, y: 24 },
              { id: 'glob', label: 'Aplicada a tudo', sublabel: 'sem rollout gradual', kind: 'box', x: 12, y: 74 },
              { id: 'falha', label: 'Queda global', kind: 'server', x: 50, y: 50 },
              { id: 'tool', label: 'Rollback depende', sublabel: 'do sistema caído', kind: 'box', x: 86, y: 24 },
              { id: 'alarme', label: 'Alarme tardio', kind: 'box', x: 86, y: 74 },
            ],
            edges: [
              { from: 'mud', to: 'falha' },
              { from: 'glob', to: 'falha' },
              { from: 'falha', to: 'tool', label: 'agrava' },
              { from: 'falha', to: 'alarme', label: 'agrava' },
            ],
            activeNodes: ['falha'],
          },
        },
        {
          title: 'Premissas quebradas',
          kind: 'conceito',
          body: [
            'Cada postmortem revela uma **premissa que o sistema assumia e deixou de ser verdadeira**: "este arquivo sempre estará válido", "a rede interna nunca cai", "o painel de operação funciona mesmo se a região cair".',
            'Anote as premissas. Elas são o que você leva para casa: não os detalhes do sistema de outra empresa, mas o padrão que também pode existir no seu.',
          ],
          visual: {
            type: 'table',
            columns: ['Premissa do sistema', 'Como se quebrou', 'Pergunta para o nosso'],
            rows: [
              ['Configuração sempre válida', 'Valor inesperado derrubou o processo', 'Validamos e fazemos rollout gradual?'],
              ['Rollback sempre disponível', 'Ferramenta dependia do sistema caído', 'Nossa recuperação depende do que pode cair?'],
              ['Alarme avisa a tempo', 'Limite alto demais, atraso de 7 min', 'Qual nosso tempo médio para detectar?'],
            ],
          },
        },
        {
          title: 'Do deles para o seu',
          kind: 'pratica',
          body: [
            'A etapa final é a mais negligenciada: transformar a leitura em **perguntas e ações no seu sistema**. Escolha três premissas, procure se elas existem e abra ações com dono e prazo.',
          ],
          check: {
            type: 'aberta',
            context: ['Do postmortem fictício: a ferramenta de rollback dependia do mesmo sistema que caiu, o que deixou a recuperação lenta: foram 27 minutos só na fase de agir.'],
            prompt: 'Escreva três perguntas que você levaria ao seu time para verificar se o seu sistema tem o mesmo risco.',
            minChars: 150,
            placeholder: '1. Nossa ferramenta de deploy depende de...',
            rubric: [
              { criterion: 'Pergunta se a ferramenta de recuperação/rollback depende do que pode falhar' },
              { criterion: 'Pergunta se alguém já testou o rollback (ou o acesso de emergência)' },
              { criterion: 'Traz uma pergunta mensurável (ex.: quanto tempo leva?)' },
              { criterion: 'As perguntas se referem ao nosso sistema, não ao do provedor' },
            ],
            modelAnswer: [
              '1. O nosso pipeline de deploy e de rollback roda na mesma conta, região ou serviço que a produção? Se ele cair junto, como voltamos a versão anterior? 2. Quando foi a última vez que testamos o rollback e o acesso de emergência, e quanto tempo levou?',
              '3. Quantos minutos levamos, em média, para detectar um problema de configuração e quantos para voltar atrás? Se passar de 15 minutos, abrimos uma ação com dono e prazo.',
            ],
            explanation: 'A resposta forte transforma a leitura em verificações concretas e mensuráveis sobre o próprio sistema.',
          },
        },
        {
          title: 'Vieses de leitura',
          kind: 'conceito',
          body: [
            'Três vieses distorcem a leitura. O **viés retrospectivo**: "era óbvio" (depois de saber o resultado, tudo parece óbvio). A **narrativa linear**: um incidente real é confuso, e o texto o organiza demais. E a **culpa individual**: procurar quem errou em vez de por que o sistema deixou.',
            'Imagine estar na pele de quem decidiu, com as informações da hora. A pergunta útil é "o que tornava aquela decisão razoável naquele momento?".',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Perguntas que distorcem', tone: 'coral', points: ['Quem foi o culpado?', 'Como ninguém viu o óbvio?'] },
            right: { title: 'Perguntas que ensinam', tone: 'green', points: ['O que a pessoa sabia naquele momento?', 'Que defesa faltou ao sistema?'] },
          },
          check: {
            type: 'mcq',
            prompt: 'Qual é a leitura mais útil de um postmortem que conclui "um operador aplicou a configuração errada"?',
            options: [
              'Perguntar por que o sistema permitiu que uma única configuração errada derrubasse tudo, sem rollout gradual nem validação.',
              'Treinar melhor os operadores e seguir em frente.',
              'Substituir o operador.',
              'Considerar o assunto encerrado.',
            ],
            answer: 0,
            explanation: 'Erros humanos são previsíveis. A pergunta de arquitetura é que defesas faltavam (validação, rollout gradual, rollback) para limitar o dano.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Leia a estrutura, divida o tempo em detectar, entender e agir, procure fatores combinados e anote as premissas quebradas. Cuidado com os vieses de leitura.',
            'Termine sempre com perguntas e ações sobre o seu sistema: sem isso, foi só entretenimento.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Postmortems alheios são o jeito mais barato de aprender com incidentes: o prejuízo foi dos outros.' },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'arq-revisao-de-arquitetura',
      title: 'Revisão de arquitetura: como conduzir',
      minutes: 12,
      level: 'Avançado',
      summary: 'Uma boa revisão reduz risco e aumenta clareza: prepare-se, faça as perguntas certas por categoria e termine com decisões, riscos aceitos e donos.',
      objectives: [
        'Definir o objetivo e o momento certo de uma revisão',
        'Preparar o documento e os papéis da reunião',
        'Fazer perguntas por categoria (falha, dados, custo, operação)',
        'Encerrar com decisões, riscos aceitos, ações e donos',
      ],
      steps: [
        {
          title: 'A revisão que virou tribunal',
          kind: 'problema',
          body: [
            'Num banco, as revisões de arquitetura viraram **provas orais**: o autor apresenta, os revisores procuram falhas e a reunião termina com "reprovado, volte em 30 dias". Os times passaram a esconder as ideias até estarem "prontas" e a evitar a revisão.',
            'Do outro lado, uma empresa fazia revisões de 15 minutos em que todos diziam "parece bom". Nenhum problema era encontrado, até a produção encontrar.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Tribunal', tone: 'coral', points: ['Foco em reprovar', 'Times escondem o trabalho', 'Revisão tardia, quando já é caro mudar'] },
            right: { title: 'Carimbo', tone: 'orange', points: ['"Parece bom" em 15 minutos', 'Ninguém leu o documento', 'Os problemas aparecem em produção'] },
          },
        },
        {
          title: 'O objetivo da revisão',
          kind: 'conceito',
          body: [
            'O objetivo é **reduzir o risco e aumentar a clareza**, e não aprovar ou vetar. Uma boa revisão deixa o autor com um desenho melhor, riscos nomeados e decisões registradas.',
            'O momento importa: revise **antes do ponto de mão única** (veja a fase 1), quando mudar o desenho ainda é barato, e não no dia anterior ao lançamento.',
          ],
          visual: {
            type: 'timeline',
            unit: 'semanas',
            lanes: [
              { label: 'Projeto', segments: [
                { start: 0, end: 2, label: 'ideia e rascunho', tone: 'violet' },
                { start: 2, end: 3, label: 'revisão', tone: 'green' },
                { start: 3, end: 9, label: 'construção', tone: 'orange' },
                { start: 9, end: 10, label: 'lançamento', tone: 'ink' },
              ] },
              { label: 'Custo de mudar', segments: [{ start: 0, end: 3, label: 'baixo', tone: 'green' }, { start: 3, end: 9, label: 'cresce', tone: 'orange' }, { start: 9, end: 10, label: 'alto', tone: 'coral' }] },
            ],
          },
          callout: { label: 'IDEIA-CHAVE', text: 'A melhor hora para uma revisão é quando ainda dá para mudar o desenho sem dor.' },
        },
        {
          title: 'Preparação e papéis',
          kind: 'conceito',
          body: [
            'A reunião só rende se o documento for lido **antes**. Peça um texto curto com contexto, requisitos, opções, riscos conhecidos e perguntas abertas. Cada pessoa tem um papel: autor, facilitador, escriba e revisores com focos diferentes.',
            'Tempo de leitura silenciosa no início da reunião é uma opção honesta quando o texto chegou tarde.',
          ],
          visual: {
            type: 'table',
            columns: ['Papel', 'Responsabilidade'],
            rows: [
              ['Autor', 'Apresentar o problema e as opções (não só a solução)'],
              ['Facilitador', 'Manter o foco nos riscos e no tempo'],
              ['Revisores', 'Cada um com um ângulo: segurança, operação, dados, custo'],
              ['Escriba', 'Registrar decisões, riscos aceitos e ações com donos'],
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'O documento de design chega uma hora antes da reunião de revisão. Qual é a melhor conduta?',
            options: [
              'Aprovar para não atrasar o projeto.',
              'Cancelar a reunião e exigir um novo prazo de 30 dias.',
              'Discutir só o estilo dos diagramas.',
              'Reservar os primeiros minutos para leitura silenciosa e focar nos pontos de mão única e nos riscos.',
            ],
            answer: 3,
            explanation: 'A leitura silenciosa garante que todos tenham o contexto, e focar nos pontos de mão única usa bem o tempo curto. Aprovar ou cancelar por reflexo deixa de cumprir o objetivo da revisão.',
          },
        },
        {
          title: 'Perguntas por categoria',
          kind: 'conceito',
          body: [
            'Uma lista de perguntas por categoria evita revisões que só cobrem o que o revisor entende. Para cada decisão, pergunte o que acontece **quando algo dá errado**, e não só quando funciona.',
            'As melhores perguntas começam com "o que acontece se...", "como saberemos que...", "quanto custa...".',
          ],
          visual: {
            type: 'table',
            columns: ['Categoria', 'Pergunta'],
            rows: [
              ['Falha', 'O que acontece se a dependência X ficar 30 minutos fora?'],
              ['Dados', 'Como evitamos cobrança duplicada num retry? E qual a política de retenção?'],
              ['Escala', 'Qual é o primeiro gargalo se o volume for 10 vezes maior?'],
              ['Operação', 'Como saberemos que está quebrado, e quem recebe o alerta?'],
              ['Segurança', 'Que dado sensível circula e quem pode acessá-lo?'],
              ['Custo e evolução', 'Quanto custa por pedido, e como trocamos esta peça no futuro?'],
            ],
          },
        },
        {
          title: 'Pré-mortem',
          kind: 'exemplo',
          body: [
            'Uma técnica poderosa é o **pré-mortem**: "daqui a um ano, este projeto falhou. Qual foi o motivo mais provável?". Cada pessoa escreve causas em silêncio e depois o grupo agrupa e prioriza.',
            'Imaginar a falha já ocorrida desbloqueia críticas que as pessoas hesitariam em fazer sobre uma proposta que "ainda pode dar certo".',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Pergunta direta', tone: 'violet', points: ['"Vocês veem algum problema?"', 'Silêncio educado', 'O otimismo domina'] },
            right: { title: 'Pré-mortem', tone: 'green', points: ['"Falhou. Por quê?"', 'Cada pessoa escreve causas', 'Riscos reais aparecem e são priorizados'] },
          },
          check: {
            type: 'multi',
            prompt: 'Quais destas são boas perguntas numa revisão de arquitetura?',
            options: [
              'Como evitamos cobrança duplicada se a requisição for repetida?',
              'Por que vocês não usaram a tecnologia que eu prefiro?',
              'Como saberemos que o sistema está degradado antes dos clientes?',
              'Qual é o plano se o provedor ficar fora por 30 minutos?',
            ],
            answers: [0, 2, 3],
            explanation: 'As boas perguntas exploram falhas, observabilidade e dados com o contexto do projeto. Preferência pessoal por tecnologia não é um risco do projeto.',
          },
        },
        {
          title: 'Bloqueio ou sugestão',
          kind: 'conceito',
          body: [
            'Classifique cada comentário: **bloqueio** (não lançamos sem resolver), **risco aceito** (sabemos, aceitamos, com dono e gatilho) ou **sugestão** (opcional). Misturar tudo faz o autor tratar uma preferência como veto.',
            'Registre a decisão. Aqui, a falta de idempotência é bloqueio; a dependência de um provedor único vira risco aceito com revisão em seis meses; o formato do log é sugestão.',
          ],
          visual: {
            type: 'table',
            columns: ['Comentário', 'Classe', 'Dono / gatilho'],
            rows: [
              ['Sem idempotência: risco de cobrança duplicada', 'Bloqueio', 'Autor, antes do lançamento'],
              ['Provedor de cartão único', 'Risco aceito', 'Tech lead, revisar em 6 meses'],
              ['Formato de log poderia ser estruturado', 'Sugestão', 'Autor decide'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Prática: monte as perguntas',
          kind: 'pratica',
          body: [
            'Um time apresenta o design de um serviço de **pagamentos recorrentes**. Escreva as perguntas que você faria e o que faria com as respostas.',
          ],
          check: {
            type: 'aberta',
            prompt: 'Escreva cinco perguntas que você faria na revisão do serviço de pagamentos recorrentes e como classificaria uma resposta fraca.',
            minChars: 200,
            placeholder: '1. O que acontece se o retry repetir a cobrança...',
            rubric: [
              { criterion: 'Pergunta sobre cobrança duplicada ou idempotência' },
              { criterion: 'Pergunta sobre falha de dependência (ex.: provedor de cartão fora)' },
              { criterion: 'Pergunta sobre observabilidade ou detecção' },
              { criterion: 'Diz como classificaria a resposta (bloqueio, risco aceito ou sugestão)' },
            ],
            modelAnswer: [
              '1. Se uma requisição for repetida, como evitamos cobrar duas vezes? 2. O que acontece se o provedor de cartão ficar 30 minutos fora: fila, nova tentativa, aviso ao cliente? 3. Como saberemos que as cobranças estão falhando antes de o cliente reclamar? 4. Qual é o primeiro gargalo em 10 vezes o volume? 5. Quanto custa por cobrança e como trocamos o provedor?',
              'Se a resposta à pergunta 1 for "acho que o retry cuida disso", eu trataria como bloqueio até haver idempotência. A dependência de um provedor único eu aceitaria como risco, com dono e revisão marcada.',
            ],
            explanation: 'Uma boa lista cobre falha, dados e observabilidade e já prevê como classificar o que não for respondido.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Revise cedo, prepare o documento, use perguntas por categoria e o pré-mortem. Separe bloqueios, riscos aceitos e sugestões, e termine com um registro de decisões com donos.',
            'Uma revisão boa deixa o time mais forte e com menos medo de mostrar o trabalho.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Revisar é ajudar a decisão a acontecer bem, não derrubar a proposta.' },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: ler e revisar sistemas reais',
    intro: 'Quóruns, logs, postmortems e revisões: use o que aprendeu para ler sistemas de outros e conduzir a revisão do seu.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual é a principal pergunta ao estudar um sistema famoso antes de copiar sua arquitetura?',
        options: [
          'Quantos servidores eles têm?',
          'Que premissas permitiram a solução e o que ela sacrificou, e se elas valem para o nosso contexto?',
          'Qual a linguagem de programação usada?',
          'Quando o paper foi publicado?',
        ],
        answer: 1,
        explanation: 'A decisão deles nasceu de premissas do contexto deles. Sem confrontá-las com as suas, você herda os custos sem os benefícios.',
      },
      {
        type: 'numeric',
        prompt: 'Num sistema com N = 5 réplicas, quórum estrito e W = 3, qual é o MENOR valor de R que garante que a leitura veja a última escrita bem-sucedida?',
        answer: 3,
        tolerancePercent: 0,
        explanation: 'Precisa-se de R + W > N, ou seja, R + 3 > 5, logo R > 2. O menor inteiro é 3.',
      },
      {
        type: 'mcq',
        prompt: 'Um log particionado garante ordem entre os eventos de dois pedidos diferentes, em partições diferentes?',
        options: [
          'Sim, a ordem é global.',
          'Sim, se houver mais consumidores.',
          'Não, a ordem só existe dentro de cada partição.',
          'Só se houver menos de 10 partições.',
        ],
        answer: 2,
        explanation: 'Para manter a ordem de um conjunto de eventos, todos devem ir para a mesma partição (mesma chave). Entre partições não há garantia.',
      },
      {
        type: 'order',
        prompt: 'Ordene as etapas de um job no estilo map/reduce.',
        items: [
          'Entrada dividida em pedaços',
          'Fase map: cada pedaço é processado',
          'Shuffle: resultados agrupados por chave',
          'Fase reduce: combina cada grupo',
          'Saída gravada',
        ],
        explanation: 'Os dados são divididos, processados em paralelo (map), reagrupados por chave (shuffle), combinados (reduce) e gravados. Tarefas que falham são reexecutadas; como são determinísticas, reexecutar é seguro.',
      },
      {
        type: 'mcq',
        prompt: 'Um postmortem termina com "o engenheiro aplicou a configuração errada". Qual a melhor leitura de arquitetura?',
        options: [
          'Perguntar que defesas faltavam (validação, rollout gradual, rollback rápido) para que um erro comum não virasse queda global.',
          'Treinar o engenheiro e seguir.',
          'Proibir mudanças de configuração.',
          'Aguardar o próximo incidente para decidir.',
        ],
        answer: 0,
        explanation: 'Erros humanos são previsíveis. O aprendizado está em limitar o raio de dano com validação, rollout gradual e rollback acessível.',
      },
      {
        type: 'multi',
        prompt: 'Quais itens indicam uma boa revisão de arquitetura?',
        options: [
          'Documento lido antes da reunião',
          'Aprovação garantida para não atrasar o projeto',
          'Perguntas sobre falhas e operação, e não só sobre o caminho feliz',
          'Comentários classificados como bloqueio, risco aceito ou sugestão',
        ],
        answers: [0, 2, 3],
        explanation: 'Leitura prévia, perguntas sobre falha e classificação dos comentários tornam a revisão útil. Aprovar por reflexo anula o objetivo de reduzir o risco.',
      },
      {
        type: 'aberta',
        context: [
          'Trecho de um postmortem público (fictício): "O arquivo de regras de roteamento foi atualizado e propagado a todas as regiões em 90 segundos. Um valor inválido derrubou o processo de roteamento em cada região. A ferramenta de reversão usava o mesmo roteamento para chegar aos servidores, então a equipe precisou de acesso físico para restaurar."',
        ],
        prompt: 'Extraia três aprendizados de arquitetura aplicáveis ao seu próprio sistema, com uma ação concreta para cada um.',
        minChars: 250,
        placeholder: '1. Premissa: ... Ação: ...',
        rubric: [
          { criterion: 'Identifica a falta de rollout gradual/validação da configuração' },
          { criterion: 'Identifica a dependência circular da ferramenta de recuperação' },
          { criterion: 'Propõe uma ação concreta para cada aprendizado (validação, canário, acesso de emergência)' },
          { criterion: 'Escreve em termos do próprio sistema, e não apenas descreve o caso' },
        ],
        modelAnswer: [
          '1. Configuração propagada a tudo em 90 segundos: no nosso sistema, mudanças de configuração devem ser validadas antes e liberadas por canário, região por região. Ação: criar validação de esquema e rollout gradual em duas etapas.',
          '2. Uma ferramenta de rollback que depende do sistema que caiu: precisamos de um caminho de recuperação independente. Ação: testar o acesso de emergência sem passar pelo roteamento de produção. 3. O erro era comum e previsível; o problema foi o raio de dano. Ação: medir o tempo para detectar e voltar atrás, com meta de menos de 15 minutos.',
        ],
        explanation: 'A leitura boa vai além da manchete: acha os fatores (rollout global, dependência circular) e converte cada um em uma ação verificável.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é o melhor momento para uma revisão de arquitetura?',
        options: [
          'Na véspera do lançamento.',
          'Só depois do primeiro incidente.',
          'Nunca, se o time for experiente.',
          'Antes dos pontos de mão única, quando mudar o desenho ainda é barato.',
        ],
        answer: 3,
        explanation: 'O custo de mudar cresce ao longo do projeto. Revisar antes das decisões caras de reverter é onde a revisão mais rende.',
      },
      {
        type: 'cenario',
        prompt: 'Revisão do serviço de pagamentos recorrentes',
        start: 'preparo',
        passPoints: 10,
        nodes: {
          preparo: {
            speaker: 'Autor do design',
            text: ['O documento de 40 páginas chegou ontem e a reunião é daqui a uma hora. Você é a revisora sênior. Como se prepara?'],
            choices: [
              { label: 'Exigir adiar a reunião até o documento ficar mais curto', next: 'abertura', points: 1, feedback: 'Pode ser razoável, mas atrasa o time e transmite que o tamanho importa mais que o conteúdo.' },
              { label: 'Ler contexto, opções e riscos e combinar com o facilitador o foco nos pontos de mão única', next: 'abertura', points: 3, feedback: 'Foco no que é caro de reverter aproveita bem o pouco tempo e dá direção à reunião.' },
              { label: 'Aprovar sem ler, para não atrasar o projeto', next: 'fim-carimbo', points: 0, feedback: 'Carimbar a revisão cria falsa segurança. Os problemas aparecem em produção, quando custam mais.' },
            ],
          },
          abertura: {
            speaker: 'Autor do design',
            text: ['A reunião começa. O autor apresenta a solução e diz: "estamos muito confiantes". Qual é a sua primeira intervenção?'],
            choices: [
              { label: 'Sugerir a tecnologia que você usaria no lugar', next: 'fim-gosto', points: 0, feedback: 'Preferência pessoal desvia o foco dos riscos do projeto e leva a uma discussão de gosto.' },
              { label: 'Perguntar pelos requisitos de qualidade e pelas opções descartadas', next: 'falha', points: 3, feedback: 'Entender o que foi priorizado e o que se aceitou perder permite avaliar a decisão e não apenas o desenho.' },
            ],
          },
          falha: {
            speaker: 'SRE',
            text: ['Você pergunta: "o que acontece se o gateway de cartão ficar 30 minutos fora?". O autor hesita: "acho que o retry resolve".'],
            choices: [
              { label: 'Exigir testes de caos antes de qualquer lançamento, sem priorizar', next: 'decisao', points: 1, feedback: 'Boa intenção, mas sem prioridade vira exigência genérica. O primeiro passo é saber quais falhas importam mais.' },
              { label: 'Aceitar "acho que o retry resolve" e seguir', next: 'fim-carimbo', points: 0, feedback: 'Um retry sem idempotência pode cobrar duas vezes. Aceitar a dúvida sem investigar é a falha da revisão carimbo.' },
              { label: 'Propor um pré-mortem rápido: listar modos de falha e o comportamento esperado de cada um', next: 'decisao', points: 3, feedback: 'O pré-mortem tira o assunto do otimismo e produz uma lista concreta de riscos e respostas.' },
            ],
          },
          decisao: {
            speaker: 'PM',
            text: ['Surgem dois riscos: cobrança duplicada em retries e dependência de um único provedor de cartão. O PM lembra do prazo.'],
            choices: [
              { label: 'Classificar: idempotência é bloqueio; provedor único é risco aceito, com dono e revisão em 6 meses', next: 'saida', points: 3, feedback: 'Separar bloqueio de risco aceito destrava o time sem esconder o risco: um é inaceitável (dinheiro do cliente), o outro tem gatilho.' },
              { label: 'Bloquear o lançamento até resolver os dois', next: 'saida', points: 1, feedback: 'Seguro, mas trata tudo com o mesmo peso. O custo do atraso entra na conta, e um risco com gatilho pode esperar.' },
              { label: 'Liberar sem ações: "anotamos e vemos depois"', next: 'fim-carimbo', points: 0, feedback: 'Sem dono, prazo e classificação, o risco vira esquecimento. A cobrança duplicada afeta clientes de verdade.' },
            ],
          },
          saida: {
            speaker: 'Tech lead',
            text: ['A reunião está terminando. Como fechamos?'],
            choices: [
              { label: 'Mandar um resumo informal no chat', next: 'fim-lento', points: 1, feedback: 'Melhor que nada, mas o chat se perde. Sem um registro estável, as decisões voltam a ser discutidas.' },
              { label: 'Registrar um ADR com decisões, riscos aceitos, donos e prazo de revisão', next: 'fim-bom', points: 3, feedback: 'O registro transforma a conversa em memória do time: quem decidiu o quê, por quê e quando rever.' },
            ],
          },
          'fim-bom': { text: ['O serviço lança com idempotência, o risco do provedor único está registrado e a revisão de seis meses é marcada. Dois meses depois, uma queda de 20 minutos do provedor não gera cobranças duplicadas.'], ending: { title: 'Revisão que reduziu risco', text: 'Preparo, perguntas de falha, pré-mortem, classificação e registro com donos.', tone: 'ok' } },
          'fim-lento': { text: ['As decisões ficam no chat e, no semestre seguinte, a revisão do provedor único é esquecida.'], ending: { title: 'Boa conversa, memória fraca', text: 'Sem registro estável, o aprendizado da revisão não sobreviveu ao semestre.', tone: 'warn' } },
          'fim-carimbo': { text: ['O serviço lança sem tratar os riscos de falha. Num retry após uma lentidão do gateway, 400 clientes são cobrados duas vezes.'], ending: { title: 'Revisão carimbo', text: 'A revisão não olhou o que acontece quando as coisas falham, e o cliente descobriu primeiro.', tone: 'bad' } },
          'fim-gosto': { text: ['A reunião vira uma discussão de preferências sobre a tecnologia. Ninguém fala de falhas e o time sai desanimado.'], ending: { title: 'A discussão de gosto', text: 'A revisão se perdeu em preferências e deixou os riscos reais sem exame.', tone: 'bad' } },
        },
        explanation: 'Boa revisão: preparo focado, perguntas sobre requisitos e falhas, pré-mortem, classificação de bloqueio, risco aceito e sugestão, e um registro final com donos.',
      },
    ],
  },
};
