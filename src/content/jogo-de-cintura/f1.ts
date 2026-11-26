import type { FlowVisual, Phase, ScenarioChoice, TableVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Atalho para decisões de cenário. */
const ch = (label: string, next: string, points: number, feedback: string): ScenarioChoice => ({ label, next, points, feedback });

/** Árvore de ideias para o build lento (lição 1). */
const buildFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  title: 'Build de 14 minutos: ideias',
  nodes: [
    { id: 'raiz', label: 'Build lento', kind: 'box', icon: 'timer', x: 12, y: 50 },
    { id: 'cache', label: 'Cache de dependências', kind: 'cache', x: 50, y: 18 },
    { id: 'paralelo', label: 'Testes em paralelo', kind: 'service', x: 50, y: 40 },
    { id: 'cortar', label: 'Rodar só o que mudou', kind: 'service', x: 50, y: 62 },
    { id: 'maquina', label: 'Máquina maior', kind: 'server', x: 50, y: 84 },
    { id: 'imagem', label: 'Imagem Docker enxuta', kind: 'box', x: 88, y: 18 },
    { id: 'shard', label: 'Dividir a suíte', kind: 'box', x: 88, y: 40 },
    { id: 'grafo', label: 'Build incremental', kind: 'box', x: 88, y: 62 },
  ],
  edges: [
    { from: 'raiz', to: 'cache' },
    { from: 'raiz', to: 'paralelo' },
    { from: 'raiz', to: 'cortar' },
    { from: 'raiz', to: 'maquina' },
    { from: 'cache', to: 'imagem' },
    { from: 'paralelo', to: 'shard' },
    { from: 'cortar', to: 'grafo' },
  ],
  ...over,
});

/** Matriz de priorização de ideias (lição 1). */
const matrizIdeias = (highlightRows?: number[]): TableVisual => ({
  type: 'table',
  columns: ['Ideia', 'Impacto', 'Custo', 'Risco'],
  rows: [
    ['Cache de dependências', 'alto (-4 min)', 'baixo', 'baixo'],
    ['Testes em paralelo', 'alto (-5 min)', 'médio', 'médio'],
    ['Rodar só o que mudou', 'alto (-6 min)', 'alto', 'médio'],
    ['Máquina maior', 'médio (-3 min)', 'R$ mensal', 'baixo'],
  ],
  highlightRows,
  caption: 'Ideias avaliadas só depois de geradas.',
});

/** Analogia padaria → fila de mensagens (lição 2). */
const padariaFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'clientes', label: 'Clientes', kind: 'user', x: 12, y: 50 },
    { id: 'senha', label: 'Senhinha', kind: 'queue', x: 42, y: 50 },
    { id: 'balcao1', label: 'Balcão 1', kind: 'service', x: 82, y: 26 },
    { id: 'balcao2', label: 'Balcão 2', kind: 'service', x: 82, y: 74 },
  ],
  edges: [
    { from: 'clientes', to: 'senha' },
    { from: 'senha', to: 'balcao1' },
    { from: 'senha', to: 'balcao2' },
  ],
  ...over,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'jogo-de-cintura-f1',
  title: 'Pensamento criativo para engenharia',
  summary: 'Técnicas para sair da primeira ideia: inverter o problema, mudar restrições, combinar soluções de outras áreas.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'jc-divergir-convergir',
      title: 'Divergir e convergir: muitas ideias antes de escolher',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Separar a hora de gerar ideias da hora de escolher evita ficar preso na primeira solução que apareceu.',
      objectives: [
        'Distinguir divergir (gerar) de convergir (escolher)',
        'Gerar ideias sem julgar na hora',
        'Montar uma matriz simples para escolher entre ideias',
        'Evitar que a primeira ideia vire a única ideia',
      ],
      steps: [
        {
          title: 'O build de 14 minutos',
          kind: 'problema',
          body: [
            'Segunda de manhã, retrospectiva. Alguém diz: "o build demora **14 minutos** e todo mundo perde o foco esperando". Antes do segundo gole de café, a primeira voz sugere: "a gente compra uma máquina maior".',
            'Todos assentem, a discussão acaba e o problema vira um pedido de compra. Ninguém perguntou se existia outro caminho. Isso é a **primeira ideia virando a única ideia**.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Build', value: 14, unit: 'min', tone: 'bad' },
              { label: 'Builds por dia', value: 60, tone: 'warn' },
              { label: 'Espera total', value: 14, unit: 'h/dia', tone: 'bad' },
            ],
          },
        },
        {
          title: 'Duas fases, dois humores',
          kind: 'conceito',
          body: [
            'Pensar criativamente não é esperar a inspiração. É separar duas tarefas que o cérebro mistura: **divergir** (abrir: gerar o máximo de opções) e **convergir** (fechar: escolher com critério).',
            'O erro comum é fazer as duas ao mesmo tempo: cada ideia nasce e já leva um "mas isso é caro". Ideias tímidas morrem antes de crescer.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Primeiro abra, depois feche. Julgar enquanto gera mata justamente as ideias estranhas que viram boas.' },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'problema', label: 'Problema', kind: 'box', icon: 'target', x: 10, y: 50 },
              { id: 'divergir', label: 'Divergir', sublabel: 'muitas ideias', kind: 'service', icon: 'sparkles', x: 38, y: 50 },
              { id: 'convergir', label: 'Convergir', sublabel: 'critérios', kind: 'service', icon: 'filter', x: 66, y: 50 },
              { id: 'escolha', label: 'Escolha', kind: 'box', icon: 'badge-check', x: 90, y: 50 },
            ],
            edges: [
              { from: 'problema', to: 'divergir' },
              { from: 'divergir', to: 'convergir' },
              { from: 'convergir', to: 'escolha' },
            ],
            activeNodes: ['divergir'],
            activeEdges: ['problema>divergir'],
          },
        },
        {
          title: 'Regras para divergir',
          kind: 'conceito',
          body: [
            'Na fase de abrir, vale: **quantidade antes de qualidade**; **adiar o julgamento** (nada de "isso não dá"); **pegar carona** na ideia do outro ("e se a gente combinasse com...?"); e **aceitar ideias esquisitas**, porque uma ideia absurda costuma esconder uma boa.',
            'Dica de ouro: peça que **cada pessoa escreva sozinha por 3 minutos** antes de falar em voz alta. Assim a ideia do mais sênior não contamina as outras.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Julgando na hora', tone: 'coral', points: ['"Isso é caro."', '"Já tentamos, não funcionou."', 'Três ideias, todas seguras'] },
            right: { title: 'Adiando o julgamento', tone: 'green', points: ['Anota tudo, sem comentar', 'Pega carona na ideia do colega', 'Dez ideias, uma delas inesperada'] },
          },
        },
        {
          title: 'A árvore de ideias',
          kind: 'exemplo',
          body: [
            'Voltando ao build. Em 5 minutos, a equipe escreve ideias sem filtro: cache de dependências, rodar testes em paralelo, rodar só o que mudou, máquina maior. Cada uma ainda puxa uma ideia vizinha (imagem Docker mais enxuta, dividir a suíte, build incremental).',
            'Repare: a "máquina maior" continua na lista. Divergir não proíbe a ideia óbvia, só impede que ela **seja a única**.',
          ],
          visual: buildFlow({ activeNodes: ['raiz', 'cache', 'imagem'], activeEdges: ['raiz>cache', 'cache>imagem'] }),
        },
        {
          title: 'Convergir com critério',
          kind: 'conceito',
          body: [
            'Agora sim, hora de fechar. Escolha **2 ou 3 critérios** que importam de verdade (impacto, custo, risco, tempo para fazer) e compare as ideias lado a lado. Uma tabelinha desenhada no quadro já resolve.',
            'Combine ideias quando possível: **cache + testes em paralelo** custa pouco e juntos cortam quase metade do tempo. A máquina maior fica para depois, se ainda for preciso.',
          ],
          callout: { label: 'REPARE', text: 'A escolha final ficou melhor porque havia onde escolher. Sem divergir, a decisão seria "sim ou não" para uma ideia só.' },
          visual: matrizIdeias([0, 1]),
        },
        {
          title: 'Sua vez: ideias para o build',
          kind: 'pratica',
          body: ['Treine o músculo de divergir. Escreva sem se censurar, mesmo as ideias que parecem exageradas. Depois, na hora de convergir, você risca.'],
          visual: matrizIdeias(),
          check: {
            type: 'aberta',
            context: ['O build do seu time leva 14 minutos e a verba para novas máquinas está congelada.'],
            prompt: 'Liste pelo menos 8 ideias para reduzir o tempo do build sem comprar máquina. Misture ideias óbvias e malucas.',
            placeholder: '1. Cache das dependências\n2. ...',
            minChars: 150,
            rubric: [
              { criterion: 'Lista pelo menos 8 ideias distintas', hint: 'Conte: variações da mesma ideia valem como uma só.' },
              { criterion: 'Inclui ideias de naturezas diferentes', hint: 'Ex.: técnica (cache), de processo (build só do que mudou), de produto (reduzir o escopo do teste).' },
              { criterion: 'Não descarta nem justifica nenhuma ideia na lista', hint: 'Sem "mas isso é caro" ao lado.' },
              { criterion: 'Inclui pelo menos uma ideia ousada ou pouco convencional' },
            ],
            modelAnswer: [
              '1. Cache de dependências entre builds. 2. Testes em paralelo. 3. Rodar só os testes do que mudou. 4. Imagem Docker menor. 5. Separar testes lentos para rodar só no merge. 6. Build incremental. 7. Remover dependências que ninguém usa. 8. Rodar o build localmente antes e só validar no servidor. 9. Meta: nenhum PR espera mais que 5 minutos, e quem estourar investiga por um dia. 10. Usar as máquinas ociosas dos colegas à noite.',
              'Repare que há ideias técnicas, de processo e até de cultura. Nenhuma foi julgada ainda: a filtragem vem depois.',
            ],
            explanation: 'O objetivo do exercício é volume e variedade. As ideias boas costumam aparecer da sexta em diante, depois de esgotar as óbvias.',
          },
        },
        {
          title: 'Quando fechar',
          kind: 'conceito',
          body: [
            'Divergir sem fim vira reunião eterna. Combine um limite: "10 minutos para abrir, 10 para fechar". E feche **em voz alta**: quem decide, com que critério, e qual é o próximo passo.',
            'Se nenhuma ideia convence, volte a divergir com uma pergunta melhor ("e se o build nem precisasse rodar tudo?"). Reformular o problema também é criatividade.',
          ],
          visual: matrizIdeias([0, 1]),
          check: {
            type: 'mcq',
            prompt: 'Qual é o principal ganho de gerar várias ideias antes de escolher?',
            options: [
              'Garantir que a ideia do mais sênior vença a discussão',
              'Fazer a reunião demorar mais para parecer produtiva',
              'Dispensar critérios, já que todas as ideias valem',
              'Ter entre o que escolher, em vez de só aprovar ou vetar uma ideia',
            ],
            answer: 3,
            explanation: 'Com várias opções, a decisão deixa de ser "sim/não" para a primeira ideia e vira comparação. Você ganha chance de combinar ideias e achar algo melhor.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Divergir = gerar muito, sem julgar. Convergir = escolher com 2 ou 3 critérios claros. Combine as duas com horário marcado.',
            'Escrever sozinho antes de falar, pegar carona e manter a ideia óbvia na lista deixam o processo mais justo e mais criativo.',
          ],
          callout: { label: 'LEVE', text: 'Na próxima vez que ouvir "então a gente compra X", pergunte: "o que mais poderíamos fazer?" Cinco minutos de ideias podem poupar meses de custo.' },
          visual: {
            type: 'io',
            inputs: [{ label: 'Problema', value: 'build de 14 min' }],
            process: 'divergir (10 ideias)\n+ convergir (3 critérios)',
            outputs: [{ label: 'Decisão', value: 'cache + paralelo' }],
            active: 'output',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'jc-restricoes-analogias',
      title: 'Restrições como trampolim e analogias',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Uma restrição bem usada força ideias novas, e uma analogia de outro mundo (como a fila da padaria) dá pistas para o seu problema.',
      objectives: [
        'Transformar uma restrição em fonte de ideias',
        'Usar restrições extremas para forçar soluções novas',
        'Construir uma analogia entre um problema de software e algo do cotidiano',
        'Traduzir a analogia em ideias concretas',
      ],
      steps: [
        {
          title: 'Sem verba, sem prazo',
          kind: 'problema',
          body: [
            'A empresa de delivery cresceu e os pedidos agora demoram a chegar à cozinha nos picos de sexta à noite. O gerente avisa: "não tem verba para mais servidores e a solução tem de estar no ar em duas semanas".',
            'A reação comum é reclamar: "sem recurso não dá". Mas **restrição é informação**: ela diz o que não vale tentar e empurra você para ideias que nunca consideraria com folga.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Restrição como muro', tone: 'coral', points: ['"Sem verba, não dá."', 'Espera a situação mudar', 'Entrega o mesmo, atrasado'] },
            right: { title: 'Restrição como trampolim', tone: 'green', points: ['"Como fazer com o que temos?"', 'Testa ideias baratas e rápidas', 'Entrega algo mais simples e certeiro'] },
          },
        },
        {
          title: 'Restrições extremas',
          kind: 'conceito',
          body: [
            'Uma técnica poderosa é **exagerar a restrição de propósito**: "e se tivéssemos só 1 dia?", "e se não pudéssemos usar banco de dados novo?", "e se cada pedido tivesse de caber em 1 KB?". O exagero tira você do piloto automático.',
            'Não é para executar o absurdo, e sim para ver **o que sobra** quando o óbvio some. Muitas vezes sobra uma versão mais simples e melhor.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Restringir de propósito é um atalho para pensar diferente. A ideia extrema raramente é a final, mas quase sempre aponta um caminho.' },
          visual: {
            type: 'table',
            columns: ['E se...', 'O que isso força a pensar'],
            rows: [
              ['só tivéssemos 1 dia', 'qual é o menor pedaço que já ajuda?'],
              ['não pudéssemos criar infra nova', 'dá para usar melhor o que já existe?'],
              ['cada pedido fosse enviado 1 vez só', 'como evitar reenvio e duplicidade?'],
              ['o cliente nem percebesse a espera', 'podemos mostrar o status em vez de acelerar?'],
            ],
            highlightRows: [3],
          },
        },
        {
          title: 'Analogia: a fila da padaria',
          kind: 'conceito',
          body: [
            'Outra fonte de ideias é olhar **como outro mundo já resolveu um problema parecido**. Pense na padaria no sábado de manhã: tem fila, tem gente com pressa, tem gente que só quer um pão.',
            'Na padaria, a solução clássica é a **senha**: cada cliente pega um número e os atendentes chamam em ordem. Isso é uma fila de mensagens: produtores colocam pedidos, consumidores retiram um por vez.',
          ],
          visual: padariaFlow({ activeNodes: ['clientes', 'senha'], activeEdges: ['clientes>senha'] }),
        },
        {
          title: 'Do balcão ao sistema',
          kind: 'exemplo',
          body: [
            'A analogia ganha valor quando você **pergunta o que a padaria faz que o seu sistema não faz**. Padaria tem balcão rápido para quem leva só pão, senha prioritária para idosos, e avisa quando o forno vai demorar.',
            'Cada resposta vira uma ideia: fila separada para pedidos pequenos, prioridade para pedidos antigos, e mostrar ao cliente "seu pedido está na fila: posição 12".',
          ],
          visual: padariaFlow({
            nodes: [
              { id: 'clientes', label: 'Pedidos', kind: 'user', x: 12, y: 50 },
              { id: 'senha', label: 'Fila de pedidos', kind: 'queue', x: 42, y: 50 },
              { id: 'balcao1', label: 'Cozinha A', kind: 'service', x: 82, y: 26 },
              { id: 'balcao2', label: 'Cozinha B', kind: 'service', x: 82, y: 74 },
            ],
            activeNodes: ['senha', 'balcao1', 'balcao2'],
            activeEdges: ['senha>balcao1', 'senha>balcao2'],
            badges: [{ node: 'senha', text: 'posição 12', tone: 'info' }],
          }),
        },
        {
          title: 'Tradutor de analogias',
          kind: 'conceito',
          body: [
            'Para usar uma analogia sem se perder, siga três passos: **(1)** descreva o problema nas palavras do outro mundo; **(2)** liste como esse mundo o resolve; **(3)** traduza cada solução de volta e **cheque onde a analogia quebra**.',
            'Toda analogia tem limite: a padaria não tem retry nem mensagens duplicadas. Reconhecer onde ela falha também é pensar bem.',
          ],
          visual: {
            type: 'table',
            columns: ['Na padaria', 'No sistema', 'Ideia que sugere'],
            rows: [
              ['senha numerada', 'fila de mensagens', 'processar em ordem de chegada'],
              ['balcão rápido', 'fila separada para itens pequenos', 'evitar que pedido grande trave os pequenos'],
              ['senha prioritária', 'prioridade na fila', 'pedidos antigos passam na frente'],
              ['avisar "forno atrasado"', 'status ao usuário', 'reduzir ansiedade sem acelerar nada'],
              ['cliente desiste da fila', 'timeout do pedido', 'descartar o que já perdeu a validade'],
            ],
            highlightRows: [1],
            caption: 'A analogia gerou cinco ideias sem custo.',
          },
          check: {
            type: 'mcq',
            prompt: 'No quadro, qual traduz melhor o "balcão rápido para quem leva só um pão" para o sistema de pedidos?',
            options: [
              'Uma fila separada para pedidos pequenos, que não esperam os grandes',
              'Comprar mais servidores para a cozinha dar conta do pico',
              'Apagar os pedidos mais antigos da fila, sem avisar o cliente',
              'Pedir aos clientes que façam menos pedidos na sexta à noite',
            ],
            answer: 0,
            explanation: 'O balcão rápido separa os atendimentos curtos dos longos. Em software, filas separadas por tamanho ou prioridade evitam que itens pequenos esperem atrás de itens pesados.',
          },
        },
        {
          title: 'Escolha a restrição certa',
          kind: 'pratica',
          body: ['Você tem uma tela de relatório que demora 20 segundos, sem verba para mudar de banco. Qual pergunta com restrição extrema gera ideias mais úteis?'],
          visual: {
            type: 'table',
            columns: ['E se...', 'Ideia possível'],
            rows: [
              ['o relatório tivesse de abrir em 1 s', 'pré-calcular à noite'],
              ['o usuário só visse o resumo', 'mostrar o total e detalhar sob demanda'],
              ['ninguém pudesse mexer no banco', 'cache na aplicação'],
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual atitude trata a restrição como trampolim?',
            options: [
              '"Sem trocar o banco não tem o que fazer, a tela vai ser lenta."',
              '"Vamos esperar a verba do próximo trimestre e aí trocamos."',
              '"E se o relatório fosse pré-calculado à noite e abrisse na hora?"',
              '"Isso é problema do time de dados, não é nosso."',
            ],
            answer: 2,
            explanation: 'A pergunta do pré-cálculo aceita a restrição (sem trocar o banco) e a converte numa ideia concreta. As outras usam a restrição como desculpa para não agir.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Restrições dão forma à criatividade. Exagere-as ("e se fosse só 1 dia?") para ver o que sobra, e use analogias para pedir emprestadas soluções que outros mundos já testaram.',
            'Sempre cheque onde a analogia quebra, e traduza cada pista em uma ideia que você consiga testar.',
          ],
          callout: { label: 'LEVE', text: 'Quando a verba some, a criatividade entra. Pergunte: "como outro setor, que não é software, resolveria isso?"' },
          visual: {
            type: 'io',
            inputs: [{ label: 'Problema', value: 'fila de pedidos lenta' }, { label: 'Restrição', value: 'sem verba, 2 semanas' }],
            process: 'analogia da padaria\n+ restrição extrema',
            outputs: [{ label: 'Ideias', value: 'fila por tamanho, prioridade, status ao cliente' }],
            active: 'output',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'jc-tecnicas-praticas',
      title: 'Técnicas na prática: "e se...?", inverter, SCAMPER e pato',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Um kit de técnicas simples para destravar quando a cabeça empaca: perguntar "e se", inverter, SCAMPER, falar com o pato e dormir.',
      objectives: [
        'Aplicar "e se...?" e a inversão do problema',
        'Usar as sete perguntas do SCAMPER',
        'Explicar o problema em voz alta (pato de borracha) para achar a causa',
        'Reconhecer quando descansar é a técnica mais produtiva',
      ],
      steps: [
        {
          title: 'Empacou às 17h',
          kind: 'problema',
          body: [
            'Faz duas horas que você olha o mesmo problema: uma tela que carrega lenta e uma solução que não aparece. Você já tentou tudo o que pensou, e o que sobra é **repetir as mesmas ideias com a cara cada vez mais fechada**.',
            'Quando a cabeça empaca, não adianta forçar mais do mesmo. Mudar **como** você olha para o problema costuma render mais que mudar a quantidade de esforço.',
          ],
          visual: {
            type: 'io',
            inputs: [{ label: 'Problema', value: 'tela lenta' }],
            process: 'mesmas 3 ideias\nem loop',
            outputs: [{ label: 'Resultado', value: 'nada novo' }],
            active: 'process',
          },
        },
        {
          title: '"E se...?" e inversão',
          kind: 'conceito',
          body: [
            'A pergunta **"e se...?"** troca o que você assume. "E se a tela não precisasse carregar tudo?", "e se o usuário nem esperasse?". Cada "e se" abre uma porta que a pergunta "como acelerar?" mantinha fechada.',
            'A **inversão** pergunta o oposto: "como eu **garantiria** que a tela fosse lenta?". A lista (consultas sem índice, imagens enormes, tudo carregando de uma vez) vira um checklist do que consertar.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Inverter o problema transforma "o que fazer?" em "o que evitar?", e o segundo costuma ser mais fácil de listar.' },
          visual: {
            type: 'io',
            inputs: [{ label: 'Problema', value: 'como deixar a tela rápida?' }],
            process: 'inverter:\ncomo deixá-la LENTA de propósito?',
            outputs: [
              { label: 'Causas', value: 'sem índice, imagens grandes, tudo de uma vez' },
              { label: 'Ações', value: 'índice, comprimir, carregar sob demanda' },
            ],
            active: 'process',
          },
        },
        {
          title: 'SCAMPER',
          kind: 'conceito',
          body: [
            '**SCAMPER** é um roteiro de sete perguntas para mexer numa solução existente: **S**ubstituir, **C**ombinar, **A**daptar, **M**odificar, **P**ôr outro uso, **E**liminar e **R**earranjar.',
            'Aplique cada letra ao que você já tem. Não precisa render ideia em todas: basta uma ou duas servirem.',
          ],
          visual: {
            type: 'table',
            columns: ['Letra', 'Pergunta', 'Na tela lenta'],
            rows: [
              ['S', 'O que posso substituir?', 'consulta atual por uma tabela resumo'],
              ['C', 'O que posso combinar?', 'juntar 3 chamadas em 1'],
              ['A', 'O que posso adaptar de fora?', 'paginação, como nas redes sociais'],
              ['M', 'O que posso modificar?', 'carregar o essencial primeiro'],
              ['P', 'Que outro uso existe?', 'reaproveitar o cache do relatório'],
              ['E', 'O que posso eliminar?', 'colunas que ninguém olha'],
              ['R', 'O que posso rearranjar?', 'trocar a ordem do carregamento'],
            ],
            highlightRows: [5],
          },
        },
        {
          title: 'O pato de borracha',
          kind: 'exemplo',
          body: [
            'Explicar o problema em voz alta, passo a passo, **para um pato de borracha** (ou colega, ou parede) obriga a organizar o raciocínio. É comum a causa aparecer no meio da frase: "...e aí esse laço roda de novo, e... espera, por que roda de novo?".',
            'O truque funciona porque falar força você a **não pular etapas**. Escrever a pergunta num chat, antes de enviar, tem o mesmo efeito: muita gente apaga a mensagem porque achou a resposta.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Eu: a tela chama a API de pedidos.\nEu: ela devolve 2000 itens...\nEu: e mostramos só 20 na tela.\nEu: ...\nEu: por que baixamos 2000 se mostramos 20?',
            highlight: [5],
            note: 'A causa apareceu quando a explicação ficou em voz alta.',
          },
        },
        {
          title: 'Dormir sobre o problema',
          kind: 'conceito',
          body: [
            'Quando você para de pensar ativamente, o cérebro continua trabalhando em segundo plano. Muita gente acha a solução no banho, na caminhada ou na manhã seguinte. Não é preguiça: é uma técnica, e funciona melhor se você **já mergulhou no problema antes**.',
            'Combine: dedique um bloco focado, anote onde parou e vá descansar. Ao voltar, comece relendo suas anotações. Cuidado só com o prazo: descansar é técnica, não desculpa para empurrar o que é urgente.',
          ],
          visual: {
            type: 'timeline',
            unit: 'h',
            lanes: [
              { label: 'Foco', segments: [{ start: 0, end: 2, label: 'mergulho', tone: 'green' }, { start: 20, end: 21, label: 'revisão', tone: 'green' }] },
              { label: 'Descanso', segments: [{ start: 2, end: 20, label: 'cérebro em segundo plano', tone: 'violet' }] },
              { label: 'Ideias', segments: [{ start: 19, end: 20, label: 'insight', tone: 'orange' }] },
            ],
            total: 21,
          },
        },
        {
          title: 'Inverta você',
          kind: 'pratica',
          body: ['Pegue um problema real do seu dia: deploys que quebram, PRs que ficam dias parados. Aplique a inversão e transforme a lista de "como piorar" em ações.'],
          visual: {
            type: 'io',
            inputs: [{ label: 'Problema', value: 'PRs ficam dias esperando revisão' }],
            process: 'inverter: como garantir\nque ninguém reveja?',
            outputs: [{ label: 'Ações', value: 'a definir por você' }],
            active: 'input',
          },
          check: {
            type: 'aberta',
            context: ['Os PRs do seu time demoram em média 3 dias para serem revisados.'],
            prompt: 'Use a inversão: liste 5 formas de garantir que os PRs demorem muito para ser revisados e, para cada uma, escreva a ação oposta.',
            placeholder: '1. PRs gigantes -> limitar tamanho\n2. ...',
            minChars: 180,
            rubric: [
              { criterion: 'Lista pelo menos 5 formas de piorar o problema', hint: 'Ex.: PR enorme, sem descrição, sem avisar ninguém.' },
              { criterion: 'Escreve uma ação oposta concreta para cada uma', hint: '"Limitar PR a 300 linhas" conta; "melhorar a comunicação" não.' },
              { criterion: 'Pelo menos uma ação é de processo e não só de código', hint: 'Ex.: horário fixo de revisão.' },
            ],
            modelAnswer: [
              'Para piorar: 1) abrir PRs gigantes; 2) não escrever descrição; 3) não avisar ninguém que o PR existe; 4) abrir PR na sexta às 17h; 5) não ter um revisor responsável.',
              'Ações opostas: 1) limitar PR a cerca de 300 linhas; 2) template de PR com contexto e como testar; 3) avisar no canal do time; 4) reservar um horário fixo de revisão por dia; 5) revezar um "revisor da vez" na semana.',
            ],
            explanation: 'Inverter tira o bloqueio de "não sei o que fazer". É mais fácil listar o que pioraria a situação, e o oposto de cada item já é uma ação testável.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Quando empacar: pergunte "e se...?", inverta o problema, passe a solução pelo SCAMPER, explique em voz alta ao pato e, se der, durma sobre ela.',
            'Nenhuma técnica é mágica. Elas só mudam o ângulo, e é o ângulo novo que costuma trazer a ideia nova.',
          ],
          callout: { label: 'LEVE', text: 'Tenha um pato (ou um colega) à mão. Explicar o problema é grátis e resolve muito mais do que parece.' },
          visual: {
            type: 'table',
            columns: ['Técnica', 'Use quando'],
            rows: [
              ['"E se...?"', 'as ideias estão presas a uma premissa'],
              ['Inverter', 'não sabe por onde começar'],
              ['SCAMPER', 'há uma solução e quer melhorá-la'],
              ['Pato de borracha', 'um bug ou erro lógico teima em ficar'],
              ['Dormir', 'já mergulhou e a cabeça travou'],
            ],
          },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: pensamento criativo',
    intro: 'Hora de gerar, escolher e decidir. Nesta fase você escreve ideias e enfrenta uma reunião com gente de verdade.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Numa reunião de ideias, alguém diz "isso é caro demais" logo depois de uma sugestão. Qual é o problema nessa situação?',
        options: [
          'Nenhum: cortar cedo as ideias caras economiza tempo da reunião',
          'Julgar enquanto se gera inibe sugestões e mata ideias adaptáveis',
          'Falar de custo nunca deveria acontecer numa reunião de ideias',
          'A reunião deveria ter só pessoas seniores para decidir',
        ],
        answer: 1,
        explanation: 'Na fase de divergir, o julgamento fica para depois. Uma ideia "cara" pode ser adaptada, combinada ou inspirar outra mais barata. O custo entra no critério da fase de convergir.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem um processo criativo saudável para escolher a solução de um problema.',
        items: [
          'Definir o problema com clareza',
          'Gerar muitas ideias sem julgar',
          'Encerrar a geração e escolher 2 ou 3 critérios',
          'Comparar as ideias pelos critérios',
          'Decidir em voz alta e definir o próximo passo',
        ],
        explanation: 'Primeiro entender o problema; depois abrir (divergir); só então fechar (convergir) com critérios; por fim, decidir e transformar a decisão em ação.',
      },
      {
        type: 'multi',
        prompt: 'Quais práticas ajudam a divergir de verdade numa reunião de ideias?',
        options: [
          'Deixar o mais sênior falar primeiro para ganhar tempo',
          'Cada pessoa escreve sozinha antes de falar',
          'Anotar toda ideia, inclusive as esquisitas',
          'Pegar carona e combinar a ideia do colega',
        ],
        answers: [1, 2, 3],
        explanation: 'Escrever antes evita contaminação pela ideia do sênior, anotar tudo preserva ideias estranhas e pegar carona multiplica as opções. Deixar o sênior abrir faz as outras ideias girarem em torno da dele.',
      },
      {
        type: 'mcq',
        prompt: 'Na analogia da fila da padaria, o "balcão rápido para quem leva só um pão" sugere qual ideia para uma fila de processamento?',
        options: [
          'Apagar as tarefas mais antigas quando a fila passar de um limite',
          'Uma fila separada para tarefas curtas, que não esperam as longas',
          'Atender sempre a última tarefa recebida, para dar vazão rápida',
          'Remover a fila e processar tudo direto, para evitar espera',
        ],
        answer: 1,
        explanation: 'O balcão rápido separa atendimentos curtos dos longos. Em software, isso vira filas ou pools distintos por tamanho/prioridade, evitando que itens leves esperem atrás de pesados.',
      },
      {
        type: 'mcq',
        prompt: 'Qual letra do SCAMPER corresponde a "tirar do produto uma etapa que ninguém usa"?',
        options: ['E (Eliminar)', 'S (Substituir)', 'C (Combinar)', 'R (Rearranjar)'],
        answer: 0,
        explanation: 'E é Eliminar: remover o que não agrega valor. Substituir troca uma peça por outra; Combinar junta; Rearranjar muda a ordem.',
      },
      {
        type: 'aberta',
        context: ['O build do seu time leva 14 minutos. Não há verba para comprar máquinas e o time perde foco esperando.'],
        prompt: 'Liste 8 ideias para reduzir o tempo do build sem comprar máquina, e escolha as duas que você testaria primeiro, dizendo o critério que usou.',
        placeholder: '1. ... 8. ...\nEu testaria primeiro: ... porque ...',
        minChars: 200,
        rubric: [
          { criterion: 'Lista pelo menos 8 ideias distintas', hint: 'Variações da mesma ideia contam como uma só.' },
          { criterion: 'Há ideias de naturezas diferentes (técnica, processo, escopo)' },
          { criterion: 'Escolhe duas ideias para testar primeiro' },
          { criterion: 'Diz o critério da escolha (impacto, custo, risco ou rapidez)' },
        ],
        modelAnswer: [
          '1) Cache de dependências. 2) Testes em paralelo. 3) Rodar só os testes afetados. 4) Imagem Docker mais enxuta. 5) Mover testes lentos para uma etapa noturna. 6) Build incremental. 7) Remover dependências sem uso. 8) Rodar lint e testes locais antes de subir o PR.',
          'Eu testaria primeiro o cache e os testes em paralelo, porque têm bom impacto estimado, custo baixo e risco pequeno (dá para voltar atrás num PR). As demais ficam no backlog para revisar depois de medir o ganho.',
        ],
        explanation: 'O foco é volume e variedade na primeira parte e critério explícito na segunda: abrir e depois fechar, em voz alta.',
      },
      {
        type: 'aberta',
        context: ['Os deploys do seu time quebram uma vez a cada duas semanas, quase sempre por configuração de ambiente.'],
        prompt: 'Aplique a inversão: liste 4 formas de garantir que o deploy quebre toda vez e, para cada uma, a ação oposta.',
        placeholder: 'Garantir que quebre: ... -> Ação oposta: ...',
        minChars: 160,
        rubric: [
          { criterion: 'Lista pelo menos 4 maneiras de piorar o problema' },
          { criterion: 'Escreve uma ação oposta concreta para cada uma', hint: '"Validar variáveis de ambiente no pipeline" conta; "ter mais cuidado" não.' },
          { criterion: 'Pelo menos uma ação é automatizável' },
        ],
        modelAnswer: [
          'Para quebrar sempre: 1) configurar o ambiente na mão em cada servidor; 2) nunca comparar as variáveis entre homologação e produção; 3) subir tudo de uma vez, sem rollout gradual; 4) não ter plano de volta.',
          'Ações opostas: 1) configuração versionada como código; 2) check automático no pipeline que compara variáveis; 3) rollout gradual (canário); 4) rollback documentado e testado.',
        ],
        explanation: 'A inversão converte uma pergunta vaga ("como melhorar?") numa lista de causas; cada oposto vira uma ação testável, e várias podem ser automatizadas.',
      },
      {
        type: 'cenario',
        prompt: 'A reunião de ideias que virou monólogo',
        start: 'abertura',
        passPoints: 7,
        nodes: {
          abertura: {
            speaker: 'Diretor',
            text: ['Você facilita uma reunião para reduzir as reclamações de lentidão do app. O diretor abre: "Eu já sei: reescrevemos o backend em outra linguagem."', 'A sala fica em silêncio. Ninguém quer contrariar.'],
            choices: [
              ch('Abrir já o debate de prós e contras da reescrita com a sala', 'reescrita', 1, 'A sala passa a discutir só a ideia do diretor. Você perdeu a chance de gerar alternativas, e quem discorda tende a ficar calado.'),
              ch('Anotar a ideia dele e pedir que cada um escreva 3 ideias sozinho', 'escritas', 3, 'Boa. A ideia do diretor fica registrada, sem ser descartada nem dominar. A escrita individual dá voz a quem não se sentiria à vontade para falar.'),
              ch('Responder que reescrever é caro demais e pedir outra sugestão', 'fim-ruim', 0, 'Descartar a ideia do diretor na lata fecha a conversa e cria atrito. É julgar na fase de gerar, e a sala aprende a se calar.'),
            ],
          },
          reescrita: {
            speaker: 'Colega quieta',
            text: ['A discussão ficou presa na reescrita. Uma colega pergunta baixinho: "Dá para a gente pensar em coisas menores também?"'],
            choices: [
              ch('Seguir no debate da reescrita, que parece a aposta mais promissora', 'fim-ruim', 0, 'A primeira ideia virou a única. Você perde meses numa reescrita sem comparar com alternativas baratas.'),
              ch('Agradecer e abrir 3 minutos de ideias escritas, inclusive as pequenas', 'escritas', 1, 'Você reabre a divergência sem humilhar a ideia inicial e valoriza quem estava quieta. Recuperou o rumo, mas a sala já gastou tempo e energia ancorada numa ideia só.'),
            ],
          },
          escritas: {
            text: ['Surgem 14 ideias no quadro: cache, paginação, compressão de imagens, índices, reescrever o backend, mostrar esqueleto de carregamento, otimizar só as 3 telas mais lentas...'],
            choices: [
              ch('Pedir que o diretor escolha a melhor entre as 14 ideias', 'fim-medio', 0, 'O processo vira teatro: você abriu as ideias e depois devolveu a decisão a quem já tinha opinião antes. Ele escolhe a reescrita.'),
              ch('Votar de mão levantada, sem critério, para fechar rápido', 'criterios', 1, 'Votar rápido é melhor que nada, mas sem critério tende a favorecer a ideia mais barulhenta ou de quem tem mais cargo.'),
              ch('Pontuar as ideias juntos por impacto, esforço e risco', 'criterios', 3, 'Convergir com critérios explícitos transforma o monte de ideias em decisão defensável e inclusiva.'),
            ],
          },
          criterios: {
            speaker: 'Diretor',
            text: ['A comparação indica que três ideias baratas (cache, índices e otimizar as 3 telas mais lentas) valem mais que a reescrita. O diretor franze a testa: "Mas a reescrita é a solução de verdade."'],
            choices: [
              ch('Propor medir as 3 ideias baratas em 2 semanas, com a reescrita de plano B', 'fim-bom', 3, 'Você respeita a visão do diretor e oferece um experimento barato, com prazo e critério. A decisão fica reversível e baseada em dados.'),
              ch('Ceder e aprovar a reescrita para não criar conflito com o diretor', 'fim-medio', 0, 'Evita o atrito, mas joga fora o trabalho da equipe e aposta meses numa ideia sem evidência, quando havia um experimento barato à mão.'),
              ch('Insistir que a comparação prova que o diretor está errado', 'fim-ruim', 0, 'Tratar a comparação como arma transforma o debate em disputa. Você pode ter razão e perder a decisão.'),
            ],
          },
          'fim-bom': { text: ['Você sai com um plano de 2 semanas, medições combinadas e o diretor ciente de que a reescrita ainda é opção.'], ending: { title: 'Ideias abertas, decisão no dado', tone: 'ok', text: 'A equipe divergiu, comparou as opções e deu ao diretor uma forma de testar sem perder a face.' } },
          'fim-medio': { text: ['A reescrita é aprovada. A equipe cumpre, mas ninguém lembra das 14 ideias.'], ending: { title: 'Criatividade desperdiçada', tone: 'warn', text: 'Houve divergência, mas a decisão voltou ao ponto de partida. Falta coragem para propor o experimento barato.' } },
          'fim-ruim': { text: ['A reunião termina sem decisão e com a sensação de que "não adianta sugerir nada".'], ending: { title: 'A reunião que silenciou o time', tone: 'bad', text: 'Sem abrir espaço para ideias, ou sem tratar bem as ideias dos outros, a equipe aprende a se calar.' } },
        },
        explanation: 'Boa facilitação separa gerar de escolher, registra a ideia do poderoso sem deixá-la dominar e transforma o desacordo em experimento com prazo e critério.',
      },
      {
        type: 'cenario',
        prompt: 'Notificações atrasadas, sem verba',
        start: 'inicio',
        passPoints: 10,
        nodes: {
          inicio: {
            speaker: 'Gerente',
            text: ['As notificações de pedido chegam até 5 minutos atrasadas na sexta à noite. A gerente avisa: "sem orçamento para infra nova, e a solução precisa sair em duas semanas."'],
            visual: { type: 'metrics', tiles: [{ label: 'Atraso', value: 5, unit: 'min', tone: 'bad' }, { label: 'Verba', value: 0, unit: 'R$', tone: 'warn' }, { label: 'Prazo', value: 14, unit: 'dias' }] },
            choices: [
              ch('Pedir mais prazo e verba antes de tentar qualquer coisa', 'analogia', 1, 'Não é errado negociar, mas parar tudo à espera de recurso desperdiça tempo. Dá para testar ideias gratuitas em paralelo.'),
              ch('Pegar a primeira solução que veio à cabeça e começar a codar', 'fim-ruim', 0, 'A primeira ideia vira a única. Sem comparar alternativas, é fácil gastar as duas semanas num caminho errado.'),
              ch('Perguntar "e se tivesse de chegar em 5 segundos?" e listar o que muda', 'analogia', 3, 'Exagerar a restrição revela o que é essencial e quebra o piloto automático. Você começa a pensar em prioridade e filas.'),
            ],
          },
          analogia: {
            text: ['Surge a pergunta: como outros mundos lidam com fila? Alguém lembra da fila da padaria e do balcão rápido.'],
            choices: [
              ch('Ignorar a analogia e simplesmente subir mais workers', 'fim-ruim', 0, 'Mais workers custam dinheiro (que não existe) e não atacam a causa: itens leves presos atrás dos pesados.'),
              ch('Separar em filas distintas o status do pedido e o marketing', 'teste', 3, 'A analogia gera uma ideia barata e poderosa: prioridade por tipo. Notificações de marketing não deveriam atrasar o status do pedido.'),
            ],
          },
          teste: {
            speaker: 'Colega estressado',
            text: ['Um colega protesta: "Isso mexe na arquitetura da fila, não vai dar em duas semanas!"'],
            choices: [
              ch('Prometer que vai dar certo e tocar sem medir nada', 'fim-ruim', 0, 'Sem medição você não sabe se melhorou, e sem flag o risco de produção sobe.'),
              ch('Concordar com o colega e abandonar a ideia por segurança', 'fim-recuo', 1, 'Evita risco, mas joga fora a melhor ideia. Um experimento menor teria respondido à objeção.'),
              ch('Testar só o tipo status, atrás de flag e medindo o atraso', 'resultado', 3, 'Você reduz o risco com uma versão pequena, reversível e mensurável. É criatividade com responsabilidade.'),
            ],
          },
          resultado: {
            text: ['Depois de uma semana, o atraso das notificações de status cai de 5 minutos para 20 segundos. As de marketing continuam lentas, o que ninguém reclama.'],
            choices: [
              ch('Mostrar só o sucesso e omitir que o marketing não melhorou', 'fim-medio', 0, 'Esconder o limite da solução cria surpresa depois e mina a confiança nos seus números. Transparência sobre o que ainda falta é parte do resultado.'),
              ch('Levar os números à gerente, com o que falta, e propor ampliar', 'fim-bom', 3, 'Decisão baseada em dados, com a gerente participando. Você deixa claro o que mudou e o que ainda falta.'),
            ],
          },
          'fim-bom': { text: ['A gerente aprova ampliar para outros tipos e agradece pelas duas semanas.'], ending: { title: 'Restrição virou trampolim', tone: 'ok', text: 'Você usou restrição, analogia e experimento pequeno para resolver sem verba, com dados na mão.' } },
          'fim-medio': { text: ['O status do pedido melhora, mas a gerente descobre depois que o marketing ficou para trás e passa a desconfiar dos seus relatos.'], ending: { title: 'Resolveu, mas escondeu o limite', tone: 'warn', text: 'O experimento funcionou, mas omitir o que não melhorou custou confiança.' } },
          'fim-recuo': { text: ['A ideia volta para a gaveta. Na sexta seguinte, as notificações continuam atrasando.'], ending: { title: 'Ideia boa na gaveta', tone: 'warn', text: 'A criatividade apareceu, mas faltou propor um experimento pequeno e reversível que respondesse à objeção.' } },
          'fim-ruim': { text: ['Duas semanas passam, o atraso continua e a gerente perde a confiança.'], ending: { title: 'Duas semanas perdidas', tone: 'bad', text: 'Sem divergir nem testar de forma barata, o time apostou tudo em uma ideia sem evidência.' } },
        },
        explanation: 'A trilha boa é: usar a restrição, pegar uma analogia, testar um experimento pequeno e reversível e comunicar o que mudou com números.',
      },
    ],
  },
};
