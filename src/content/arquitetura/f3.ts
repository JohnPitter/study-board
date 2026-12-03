import type { FlowVisual, Phase } from '../types';

/** Fachada roteando entre o legado e o sistema novo (lição 1). */
const estrangula = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'cli', label: 'Clientes', kind: 'client', x: 10, y: 50 },
    { id: 'fachada', label: 'Fachada', sublabel: 'roteador', kind: 'box', icon: 'split', x: 38, y: 50 },
    { id: 'legado', label: 'Legado', kind: 'server', x: 80, y: 24 },
    { id: 'novo', label: 'Sistema novo', kind: 'service', x: 80, y: 76 },
  ],
  edges: [
    { from: 'cli', to: 'fachada' },
    { from: 'fachada', to: 'legado' },
    { from: 'fachada', to: 'novo', dashed: true },
  ],
  ...over,
});

/** Código da leitura em sombra (lição 1). */
const sombra = (highlight: number[]) => ({
  type: 'code' as const,
  lang: 'ts' as const,
  code: {
    javascript: [
      'async function calcularFatura(req) {',
      '  const antigo = await legado.calcular(req);',
      '  // sombra: o novo roda, ninguém vê',
      '  novo.calcular(req).then((r) => {',
      '    if (r.total !== antigo.total) {',
      '      metricas.divergencia(req.id, antigo, r);',
      '    }',
      '  });',
      '  return antigo; // cliente ainda vê o legado',
      '}',
    ].join('\n'),
    python: [
      'async def calcular_fatura(req):',
      '    antigo = await legado.calcular(req)',
      '    # sombra: o novo roda, ninguém vê',
      '    async def sombra():',
      '        r = await novo.calcular(req)',
      '        if r.total != antigo.total:',
      '            metricas.divergencia(req.id, antigo, r)',
      '    asyncio.create_task(sombra())',
      '    return antigo  # cliente ainda vê o legado',
    ].join('\n'),
    java: [
      'Fatura calcularFatura(Requisicao req) {',
      '  Fatura antigo = legado.calcular(req);',
      '  // sombra: o novo roda, ninguém vê',
      '  novo.calcularAsync(req).thenAccept(r -> {',
      '    if (!r.total().equals(antigo.total())) {',
      '      metricas.divergencia(req.id(), antigo, r);',
      '    }',
      '  });',
      '  return antigo; // cliente ainda vê o legado',
      '}',
    ].join('\n'),
    csharp: [
      'async Task<Fatura> CalcularFatura(Requisicao req) {',
      '  var antigo = await legado.CalcularAsync(req);',
      '  // sombra: o novo roda, ninguém vê',
      '  _ = novo.CalcularAsync(req).ContinueWith(t => {',
      '    if (t.Result.Total != antigo.Total) {',
      '      metricas.Divergencia(req.Id, antigo, t.Result);',
      '    }',
      '  });',
      '  return antigo; // cliente ainda vê o legado',
      '}',
    ].join('\n'),
  },
  // no Python o `async def sombra()` ocupa uma linha a mais: o destaque (comentário, chamada do novo, comparação) vira 3, 5 e 6.
  highlight: { javascript: highlight, python: [3, 5, 6], java: highlight, csharp: highlight },
});

export const phase: Phase = {
  id: 'arquitetura-f3',
  title: 'Evoluindo sistemas legados (estrangulamento, migrações, dívida técnica)',
  summary: 'Trocar o motor com o avião voando: padrão estrangulador, migrações de dados seguras e dívida técnica tratada como investimento.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'arq-estrangulador-e-migracao',
      title: 'Padrão estrangulador e migrações incrementais',
      minutes: 13,
      level: 'Avançado',
      summary: 'Substitua um sistema legado por partes, atrás de uma fachada, com os dois rodando juntos até o antigo poder ser desligado.',
      objectives: [
        'Explicar o padrão estrangulador e o papel da fachada',
        'Planejar uma migração em fases com rollback em cada uma',
        'Usar leitura em sombra para validar o sistema novo',
        'Definir quando e como desligar o legado de verdade',
      ],
      steps: [
        {
          title: 'O faturamento de 15 anos',
          kind: 'problema',
          body: [
            'Uma operadora tem um sistema de faturamento com 15 anos, 1,2 milhão de linhas e regras que ninguém documentou. A diretoria quer "o sistema novo, em 18 meses, trocando tudo num fim de semana".',
            'O risco de uma troca única é óbvio: se der errado, **todas as faturas do mês** saem erradas. A alternativa é construir o novo ao lado e **mover o tráfego por partes**.',
          ],
          visual: {
            type: 'metrics',
            tiles: [{ label: 'Idade do sistema', value: 15, unit: 'anos' }, { label: 'Linhas de código', value: '1,2 mi' }, { label: 'Faturas/mês', value: '2 mi', tone: 'warn' }],
          },
        },
        {
          title: 'O padrão estrangulador',
          kind: 'conceito',
          body: [
            'O **padrão estrangulador** (strangler) põe uma **fachada** na frente do legado. No início ela só repassa tudo. Depois, fluxo a fluxo, a fachada passa a mandar o tráfego para o sistema novo, até o legado ficar sem uso e poder ser desligado.',
            'O nome vem de uma planta que cresce em volta da árvore até substituí-la. O ganho: cada passo é **pequeno, medido e reversível**.',
          ],
          visual: estrangula({ activeNodes: ['cli', 'fachada', 'legado'], activeEdges: ['cli>fachada', 'fachada>legado'], badges: [{ node: 'fachada', text: '100% legado', tone: 'info' }] }),
        },
        {
          title: 'O primeiro fluxo',
          kind: 'exemplo',
          body: [
            'Escolha um fluxo **de baixo risco e valor visível**: a segunda via de boleto, por exemplo. Se algo falhar, poucos clientes sentem, e a fachada volta o fluxo ao legado em segundos.',
            'Resista a começar pelo fluxo mais difícil "para provar que funciona": você aprende com o caminho mais barato e só depois ataca o crítico.',
          ],
          visual: estrangula({
            activeNodes: ['fachada', 'novo'],
            activeEdges: ['fachada>novo'],
            packets: [{ edge: 'fachada>novo', label: '2ª via', kind: 'req' }],
            badges: [{ node: 'fachada', text: '5% novo', tone: 'ok' }],
          }),
        },
        {
          title: 'O legado encolhe',
          kind: 'exemplo',
          body: [
            'A cada fluxo migrado, a fachada manda mais tráfego ao novo. O legado fica com os casos difíceis, cada vez menores e mais bem entendidos.',
            'Mantenha um **painel de progresso**: fluxos migrados e tráfego no legado. Ele mostra aos executivos que o projeto avança, e mostra ao time o que sobra.',
          ],
          visual: estrangula({
            activeNodes: ['fachada', 'novo', 'legado'],
            badges: [{ node: 'fachada', text: '70% novo', tone: 'ok' }, { node: 'legado', text: '30%', tone: 'warn' }],
          }),
          check: {
            type: 'mcq',
            prompt: 'Qual é a principal vantagem do estrangulador sobre a troca total num fim de semana?',
            options: [
              'O código novo fica mais bonito.',
              'Cada passo é pequeno, medido e pode ser revertido, e o negócio recebe valor antes do fim.',
              'Dispensa testes.',
              'Elimina a necessidade de migrar dados.',
            ],
            answer: 1,
            explanation: 'O estrangulador troca um risco enorme e único por muitos riscos pequenos e reversíveis, e entrega valor ao longo do caminho. Testes e dados continuam necessários.',
          },
        },
        {
          title: 'Leitura em sombra',
          kind: 'exemplo',
          body: [
            'Antes de o sistema novo responder de verdade, ele pode rodar **em sombra**: recebe a mesma requisição, calcula, e o resultado é só **comparado** com o do legado. As divergências viram métricas e bugs, sem afetar nenhum cliente.',
            'Isso resolve o pior problema do legado: regras que ninguém documentou. As diferenças revelam o que o sistema antigo fazia sem que você soubesse.',
          ],
          visual: sombra([3, 4, 5]),
          callout: { label: 'IDEIA-CHAVE', text: 'Legado é a especificação mais fiel que você tem: compare o novo com ele antes de confiar.' },
        },
        {
          title: 'Fases de uma migração',
          kind: 'conceito',
          body: [
            'Uma migração madura passa por fases com **rollback em cada uma**: sombra (compara), canário (poucos clientes de verdade), expansão (cresce o percentual), corte (100%) e, por fim, **desligamento do legado**.',
            'Dados são o ponto mais delicado. Escrever nos dois sistemas sem verificação cria divergências silenciosas; prefira replicar de um para o outro e verificar antes de trocar a fonte da verdade.',
          ],
          visual: {
            type: 'timeline',
            unit: 'semanas',
            lanes: [
              { label: 'Fase', segments: [
                { start: 0, end: 4, label: 'sombra', tone: 'violet' },
                { start: 4, end: 6, label: 'canário 5%', tone: 'orange' },
                { start: 6, end: 9, label: 'expansão', tone: 'orange' },
                { start: 9, end: 10, label: 'corte', tone: 'green' },
                { start: 10, end: 14, label: 'legado só leitura', tone: 'ink' },
              ] },
              { label: 'Rollback', segments: [{ start: 0, end: 10, label: 'um clique na fachada', tone: 'green' }, { start: 10, end: 14, label: 'restaurar do backup', tone: 'coral' }] },
            ],
          },
          check: {
            type: 'order',
            prompt: 'Ordene as fases de uma migração segura.',
            items: ['Sombra: novo roda e é comparado', 'Canário: poucos clientes reais', 'Expansão gradual do percentual', 'Corte para 100%', 'Desligar o legado'],
            explanation: 'Cada fase só avança se a anterior estiver verde e reversível. Desligar vem por último, depois de um período sem chamadas ao legado.',
          },
        },
        {
          title: 'Desligar de verdade',
          kind: 'pratica',
          body: [
            'O erro clássico é **nunca desligar o legado**. Ele fica "por segurança", consumindo licença e atenção, e agora você mantém dois sistemas. Defina uma data, monitore as chamadas restantes e faça backup final.',
            'Registre num ADR o critério de pronto: "zero chamadas por 30 dias e todas as divergências explicadas".',
          ],
          check: {
            type: 'aberta',
            prompt: 'O sistema novo já atende 100% do tráfego, mas o time quer manter o legado ligado "por precaução". Escreva o que você diria.',
            minChars: 120,
            placeholder: 'Eu proporia um critério para desligar...',
            rubric: [
              { criterion: 'Cita o custo de manter dois sistemas (licença, manutenção, atenção)' },
              { criterion: 'Propõe um critério mensurável para desligar', hint: 'Ex.: zero chamadas por 30 dias.' },
              { criterion: 'Prevê uma rede de segurança (backup, modo leitura, data marcada)' },
            ],
            modelAnswer: [
              'Manter o legado ligado tem custo real: licença, infraestrutura, plantão e a tentação de alguém voltar a usá-lo. Proponho um critério objetivo: zero chamadas durante 30 dias e todas as divergências conhecidas explicadas.',
              'Como rede de segurança, deixaríamos o legado em modo somente leitura por mais duas semanas, com backup completo, e marcaríamos a data de desligamento no calendário do time.',
            ],
            explanation: 'A precaução sem prazo vira custo permanente. Um critério mensurável e uma rede de segurança limitada tornam o desligamento seguro e decidido.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Fachada na frente, fluxo a fluxo, com sombra, canário e rollback em cada fase. Dados com verificação, nunca escrita dupla às cegas. E um desligamento do legado com data.',
            'O estrangulador não é mais rápido: é mais seguro, e entrega valor no meio do caminho.',
          ],
          callout: { label: 'REPARE', text: 'A migração só termina quando o legado é desligado. Antes disso, você pagou pelo sistema novo e continua pagando pelo antigo.' },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'arq-divida-como-portfolio',
      title: 'Dívida técnica como portfólio',
      minutes: 12,
      level: 'Avançado',
      summary: 'Trate a dívida como um portfólio com juros: priorize pelo custo de manter, não pela irritação, e fale com o negócio em prazo, risco e dinheiro.',
      objectives: [
        'Diferenciar dívida deliberada de acidental',
        'Estimar o juros de uma dívida e o prazo de retorno de pagá-la',
        'Priorizar um portfólio de dívidas por retorno',
        'Traduzir dívida técnica em linguagem de negócio',
      ],
      steps: [
        {
          title: 'Três sprints para refatorar',
          kind: 'problema',
          body: [
            'O time pede **três sprints** para "refatorar o módulo de preços". A PM responde: "e o que o cliente ganha?". O time diz "código mais limpo". A conversa acaba ali, e a dívida cresce.',
            'O problema não é a PM: é o argumento. "Limpo" não tem preço. O que tem preço é **quanto custa conviver com o módulo hoje**.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Como o time pede', tone: 'coral', points: ['"O código está feio"', '"Precisamos de três sprints"', 'Sem número, sem prazo de retorno'] },
            right: { title: 'Como o negócio decide', tone: 'green', points: ['Quanto custa conviver com isso por mês?', 'Quanto custa pagar, e quando se paga?', 'O que deixamos de entregar?'] },
          },
        },
        {
          title: 'Dívida deliberada e acidental',
          kind: 'conceito',
          body: [
            'Há dívida **deliberada**: "lançamos com um atalho para pegar a data; pagamos em dois meses". É uma decisão de engenharia, como um empréstimo. E há dívida **acidental**: "só descobrimos o melhor desenho depois de construir".',
            'A pior é a imprudente e sem registro: atalhos que ninguém assumiu, sem prazo para voltar. Registre as deliberadas com data e dono.',
          ],
          visual: {
            type: 'table',
            columns: ['Tipo', 'Origem', 'Como tratar'],
            rows: [
              ['Deliberada e prudente', 'Atalho consciente para um prazo', 'Registrar com data e dono'],
              ['Acidental', 'Aprendemos mais tarde o desenho certo', 'Pagar quando tocar o código'],
              ['Imprudente', 'Atalho sem custo declarado', 'Expor, medir e priorizar'],
              ['Por obsolescência', 'O ecossistema mudou ao redor', 'Planejar migração com prazo'],
            ],
          },
        },
        {
          title: 'Juros: o que a dívida cobra',
          kind: 'conceito',
          body: [
            'A dívida técnica tem **juros**: o custo extra, a cada mudança, de trabalhar em código difícil. Quanto mais **frequentemente** o módulo é tocado, mais cara fica a convivência.',
            'No gráfico, o tempo médio para entregar uma mudança no módulo de preços cresce a cada trimestre, enquanto num módulo saudável fica estável. A diferença entre as linhas é o juros pago.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'trimestre',
            yLabel: 'dias para entregar uma mudança',
            series: [
              { name: 'Módulo de preços (com dívida)', tone: 'coral', points: [[1, 4], [2, 5], [3, 7], [4, 10], [5, 14]] },
              { name: 'Módulo saudável', tone: 'green', points: [[1, 4], [2, 4], [3, 4], [4, 4], [5, 4]] },
            ],
          },
          callout: { label: 'IDEIA-CHAVE', text: 'Dívida em código que ninguém toca não cobra juros. Pague a que atrapalha o trabalho do dia a dia.' },
        },
        {
          title: 'Um portfólio com retorno',
          kind: 'exemplo',
          body: [
            'Liste as dívidas com **juros por mês** (horas perdidas × custo da hora) e **custo para pagar**. O prazo de retorno é custo ÷ juros: quanto menor, mais cedo a dívida se paga.',
            'Aqui, os testes lentos de CI se pagam em 3 meses. Renomear nomes antigos levaria 30 meses, então fica para quando o código for tocado por outro motivo.',
          ],
          visual: {
            type: 'table',
            columns: ['Dívida', 'Juros/mês', 'Custo para pagar', 'Retorno'],
            rows: [
              ['Testes lentos no CI', 'R$ 8 mil', 'R$ 24 mil', '3 meses'],
              ['Preços sem testes', 'R$ 5 mil', 'R$ 40 mil', '8 meses'],
              ['Nomes antigos no código', 'R$ 1 mil', 'R$ 30 mil', '30 meses'],
              ['Biblioteca com CVE crítica', 'risco alto', 'R$ 15 mil', 'imediato (risco)'],
            ],
            highlightRows: [0, 3],
            caption: 'Retorno = custo para pagar ÷ juros por mês.',
          },
          check: {
            type: 'numeric',
            prompt: 'Uma dívida cobra R$ 6 mil por mês em juros e custa R$ 36 mil para ser paga. Em quantos meses o pagamento se paga?',
            answer: 6,
            tolerancePercent: 0,
            unit: 'meses',
            explanation: '36.000 ÷ 6.000 = 6 meses. Depois disso, a economia é ganho líquido.',
          },
        },
        {
          title: 'Falar a língua do negócio',
          kind: 'conceito',
          body: [
            'Traduza dívida em **prazo**, **risco** e **dinheiro**. "O módulo está feio" vira "cada mudança de preço leva 14 dias em vez de 4, e já perdemos duas campanhas por isso". Ofereça uma **proposta com retorno**: "três semanas hoje para voltar a 4 dias".',
            'E mostre o custo de **não** pagar: o que acontece em seis meses se nada mudar.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Linguagem técnica', tone: 'violet', points: ['Acoplamento alto', 'Falta de cobertura de testes', 'Arquitetura frágil'] },
            right: { title: 'Linguagem do negócio', tone: 'green', points: ['Cada ajuste de preço leva 14 dias, não 4', 'Já perdemos 2 campanhas por atraso', 'Mudar o preço errado custaria R$ 80 mil'] },
          },
        },
        {
          title: 'Escreva o argumento',
          kind: 'pratica',
          body: [
            'Escolha uma dívida do portfólio e escreva o pedido à PM em três linhas: o custo de hoje, o que propõe e o retorno esperado. O objetivo é permitir que ela decida, não que ela se convença por cansaço.',
          ],
          check: {
            type: 'aberta',
            context: ['O módulo de preços leva 14 dias por mudança (eram 4). O time perdeu duas campanhas no semestre. Pagar a dívida custa três semanas de duas pessoas.'],
            prompt: 'Escreva o pedido à PM para priorizar o trabalho.',
            minChars: 150,
            placeholder: 'Hoje cada mudança de preço leva...',
            rubric: [
              { criterion: 'Cita o custo atual em termos de negócio (prazo, campanhas perdidas ou dinheiro)' },
              { criterion: 'Diz o que será feito e quanto custa (três semanas, duas pessoas)' },
              { criterion: 'Informa o ganho esperado com um número (ex.: voltar a 4 dias)' },
              { criterion: 'Menciona o que acontece se nada for feito' },
            ],
            modelAnswer: [
              'Hoje cada mudança de preço leva 14 dias, quando eram 4, e perdemos duas campanhas neste semestre por causa disso. Se continuar assim, esperamos que o prazo suba mais e a próxima campanha grande também fique em risco.',
              'Proponho investir três semanas de duas pessoas em testes e na separação das regras de preço. O ganho esperado é voltar a cerca de 4 dias por mudança, o que paga o investimento em aproximadamente dois trimestres.',
            ],
            explanation: 'O argumento forte usa número de negócio, custo da proposta, ganho mensurável e custo da inação.',
          },
        },
        {
          title: 'Capacidade reservada e dívida visível',
          kind: 'conceito',
          body: [
            'Negociar cada pagamento do zero cansa todo mundo. Combine uma **reserva fixa da capacidade** do time para dívida e manutenção (um percentual acordado), e use o portfólio para decidir o que entra.',
            'Mantenha as dívidas **visíveis**: num quadro com juros e retorno, revisado todo trimestre. Dívida invisível nunca é priorizada.',
          ],
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Dívida tem juros, e o juros depende de quanto o código é tocado. Liste, estime o retorno e priorize como investimentos. Fale com o negócio em prazo, risco e dinheiro.',
            'Registre as dívidas deliberadas com data e dono, e reserve capacidade para pagá-las.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O objetivo não é zerar a dívida: é pagar a que cobra juros caros e conviver bem com a barata.' },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'arq-reescrever-ou-refatorar',
      title: 'Reescrever ou refatorar',
      minutes: 12,
      level: 'Avançado',
      summary: 'A grande reescrita promete recomeçar limpo, mas esconde riscos sérios; quase sempre é melhor evoluir por partes, reescrevendo só onde há razão forte.',
      objectives: [
        'Listar os riscos da grande reescrita',
        'Comparar a curva de valor entre reescrita total e evolução incremental',
        'Reconhecer quando reescrever uma parte é justificável',
        'Definir critérios de abortar antes de começar',
      ],
      steps: [
        {
          title: 'Do zero, em 12 meses',
          kind: 'problema',
          body: [
            'O time de um sistema de reservas de hotel está cansado do legado e propõe: "congelamos o antigo, reescrevemos tudo em tecnologia moderna e trocamos em 12 meses". A proposta é empolgante e o código velho é mesmo ruim.',
            'Dezoito meses depois, o sistema novo ainda não cobre as regras de câmbio e de cancelamento, e o antigo ainda precisa receber correções.',
          ],
          visual: {
            type: 'metrics',
            tiles: [{ label: 'Prazo planejado', value: 12, unit: 'meses' }, { label: 'Prazo real até agora', value: 18, unit: 'meses', tone: 'bad' }, { label: 'Regras cobertas', value: 55, unit: '%', tone: 'warn' }],
          },
        },
        {
          title: 'Por que reescritas falham',
          kind: 'conceito',
          body: [
            'Quatro armadilhas se repetem. O **conhecimento embutido** no legado (regras de exceção descobertas ao longo dos anos) é maior do que parece. O **alvo se move**: o legado continua mudando. **Dois sistemas** consomem a equipe. E o **valor só chega no fim**, tarde demais para corrigir o rumo.',
            'Cada uma é razoável sozinha; juntas, empurram o projeto para um prazo duas vezes maior.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'A promessa', tone: 'green', points: ['Sem peso do passado', 'Tecnologia moderna', 'Arquitetura limpa'] },
            right: { title: 'Os riscos', tone: 'coral', points: ['Regras não documentadas sumindo', 'O legado continua mudando durante o projeto', 'Dois sistemas para manter', 'Zero valor entregue até o corte'] },
          },
        },
        {
          title: 'Valor ao longo do tempo',
          kind: 'conceito',
          body: [
            'A diferença mais forte está na **curva de valor**. Na grande reescrita, o valor entregue é zero até o corte, e o risco se concentra nesse dia. Na evolução incremental, o valor começa cedo e cresce, e você pode parar ou mudar de rumo a qualquer momento.',
            'Um projeto de 18 meses que entrega valor a cada trimestre aguenta mudanças de diretoria. Um que só entrega no fim, não.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'meses',
            yLabel: 'valor entregue acumulado',
            series: [
              { name: 'Grande reescrita', tone: 'coral', points: [[0, 0], [6, 0], [12, 0], [18, 0], [19, 60], [24, 100]] },
              { name: 'Evolução incremental', tone: 'green', points: [[0, 0], [6, 25], [12, 50], [18, 75], [24, 100]] },
            ],
            markers: [{ x: 18, label: 'corte planejado' }],
          },
        },
        {
          title: 'Quando reescrever é razoável',
          kind: 'conceito',
          body: [
            'Há casos legítimos, quase sempre **em escala pequena**. Um módulo pequeno, bem delimitado e com testes. Uma tecnologia sem suporte, com risco de segurança. Um requisito que mudou tão radicalmente que o desenho antigo não serve.',
            'O teste decisivo: dá para **verificar a equivalência** com o antigo por meio de comparação em sombra? Se sim, a reescrita pode ser estrangulada por partes.',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'Reescrever em parte', 'Evoluir/refatorar'],
            rows: [
              ['Módulo pequeno e delimitado?', 'Sim', 'Não'],
              ['Tecnologia sem suporte, risco de segurança?', 'Sim', 'Não'],
              ['Requisito mudou radicalmente?', 'Sim', 'Não'],
              ['Dá para comparar com o antigo em sombra?', 'Sim', 'Não'],
              ['Regras de negócio mal entendidas?', 'Não', 'Sim'],
            ],
          },
          check: {
            type: 'multi',
            prompt: 'Quais destes são motivos razoáveis para reescrever UM módulo?',
            options: [
              'A biblioteca que ele usa não recebe correções de segurança há anos e não há substituta compatível',
              'O código é feio e ninguém gosta de trabalhar nele',
              'O módulo é pequeno, tem testes e dá para comparar a saída com o antigo',
              'A diretoria quer ser vista como moderna',
            ],
            answers: [0, 2],
            explanation: 'Risco de segurança sem alternativa e viabilidade de comparar com o antigo são razões objetivas. Estética e imagem são motivos de conforto, não de retorno.',
          },
        },
        {
          title: 'Testes de caracterização',
          kind: 'exemplo',
          body: [
            'Antes de mexer num código sem testes, registre o que ele **faz hoje** (não o que deveria fazer): entradas reais e saídas atuais viram testes. Com isso, refatorar ou reescrever com segurança fica possível.',
            'Esses testes de **caracterização** cobrem as regras que ninguém lembra, e transformam o legado em especificação executável.',
          ],
          visual: {
            type: 'code',
            lang: 'ts',
            code: {
              javascript: [
                '// registra o comportamento atual (não o ideal)',
                'const casos = carregarCasosReais(1000);',
                'for (const c of casos) {',
                '  const esperado = legado.cancelar(c.entrada);',
                '  const obtido = novo.cancelar(c.entrada);',
                '  expect(obtido).toEqual(esperado);',
                '}',
              ].join('\n'),
              python: [
                '# registra o comportamento atual (não o ideal)',
                'casos = carregar_casos_reais(1000)',
                'for c in casos:',
                '    esperado = legado.cancelar(c.entrada)',
                '    obtido = novo.cancelar(c.entrada)',
                '    assert obtido == esperado',
              ].join('\n'),
              java: [
                '// registra o comportamento atual (não o ideal)',
                'List<Caso> casos = carregarCasosReais(1000);',
                'for (Caso c : casos) {',
                '  var esperado = legado.cancelar(c.entrada());',
                '  var obtido = novo.cancelar(c.entrada());',
                '  assertEquals(esperado, obtido);',
                '}',
              ].join('\n'),
              csharp: [
                '// registra o comportamento atual (não o ideal)',
                'var casos = CarregarCasosReais(1000);',
                'foreach (var c in casos) {',
                '  var esperado = legado.Cancelar(c.Entrada);',
                '  var obtido = novo.Cancelar(c.Entrada);',
                '  Assert.Equal(esperado, obtido);',
                '}',
              ].join('\n'),
            },
            highlight: [4, 5, 6],
            note: 'A saída do legado vira o gabarito.',
          },
        },
        {
          title: 'Critérios de abortar',
          kind: 'pratica',
          body: [
            'Se ainda assim for reescrever, defina de antemão **critérios de abortar**: "se em 3 meses não cobrirmos 40% dos fluxos, revemos". E reduza o escopo para algo que entregue valor em até um trimestre.',
            'Registre num ADR o motivo, os riscos e o plano B. Assim, mudar de rumo não parece fracasso: é cumprir o combinado.',
          ],
          check: {
            type: 'mcq',
            prompt: 'Qual prática reduz mais o risco de uma reescrita que decidimos fazer?',
            options: [
              'Congelar o legado para o time novo trabalhar sem interferência.',
              'Contratar mais pessoas para acelerar.',
              'Entregar por fatias com a fachada e critérios de abortar definidos desde o início.',
              'Reescrever primeiro as partes que ninguém entende.',
            ],
            answer: 2,
            explanation: 'Fatias com fachada entregam valor cedo e permitem parar. Congelar o legado aumenta o risco, mais gente não resolve alvo móvel e começar pelo que ninguém entende maximiza o risco inicial.',
          },
        },
        {
          title: 'Refatorar não é um projeto',
          kind: 'conceito',
          body: [
            'A alternativa à reescrita não é "aguentar para sempre". É **refatorar continuamente**, em pequenos passos protegidos por testes, sempre que se mexe numa área: deixar o código um pouco melhor do que estava.',
            'Combine com a migração estranguladora para as partes que realmente precisam trocar de tecnologia, e com o portfólio de dívida para decidir o que vale pagar agora.',
          ],
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'A grande reescrita falha por conhecimento escondido, alvo móvel, dois sistemas e valor tardio. Prefira evolução incremental, reescreva só partes com razão objetiva, proteja com testes de caracterização e defina critérios de abortar.',
            'Se alguém propõe reescrever tudo, pergunte: "qual é a primeira fatia que entrega valor em três meses?".',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O sistema legado é feio, mas é o que paga as contas. Troque-o sem pará-lo.' },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: evoluir sem parar o negócio',
    intro: 'Estrangulador, dívida como portfólio e os riscos da grande reescrita: aplique tudo numa migração realista.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual é o papel da fachada no padrão estrangulador?',
        options: [
          'Rotear o tráfego entre o legado e o sistema novo, permitindo migrar e reverter fluxo a fluxo.',
          'Guardar os dados do legado.',
          'Substituir o legado de uma vez.',
          'Servir de cache para as consultas.',
        ],
        answer: 0,
        explanation: 'A fachada é o ponto de controle: decide para onde cada fluxo vai e permite voltar atrás rapidamente.',
      },
      {
        type: 'order',
        prompt: 'Ordene as fases de uma migração incremental segura.',
        items: [
          'Fachada na frente do legado, repassando 100%',
          'Sistema novo em sombra, comparando resultados',
          'Canário com poucos clientes reais',
          'Expansão e corte para 100%',
          'Desligamento do legado com data e backup',
        ],
        explanation: 'Primeiro o ponto de controle, depois validar sem risco, depois expor aos poucos e, só por último, aposentar o legado.',
      },
      {
        type: 'numeric',
        prompt: 'Uma dívida técnica cobra R$ 5 mil por mês em juros e custa R$ 45 mil para ser paga. Em quantos meses o pagamento se paga?',
        answer: 9,
        tolerancePercent: 0,
        unit: 'meses',
        explanation: '45.000 ÷ 5.000 = 9 meses. Compare com as outras dívidas: o menor prazo de retorno entra primeiro no plano.',
      },
      {
        type: 'numeric',
        prompt: 'O sistema tem 40 fluxos e 14 já foram migrados. Que percentual dos fluxos ainda está no legado?',
        answer: 65,
        tolerancePercent: 0,
        unit: '%',
        explanation: '40 − 14 = 26 fluxos restantes. 26 ÷ 40 = 0,65, ou 65%. É o número que o painel de progresso deve mostrar.',
      },
      {
        type: 'multi',
        prompt: 'Quais são riscos típicos de uma grande reescrita?',
        options: [
          'O código novo sempre é mais lento',
          'Regras de negócio não documentadas ficam de fora',
          'O legado continua mudando e o novo precisa acompanhar',
          'O valor só chega no corte final',
        ],
        answers: [1, 2, 3],
        explanation: 'Conhecimento escondido, alvo móvel e valor tardio são os três riscos mais frequentes. Não há regra de que código novo seja mais lento.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é a melhor frase para convencer a diretoria a priorizar o pagamento de uma dívida?',
        options: [
          '"O código está muito ruim."',
          '"Todo mundo no time odeia esse módulo."',
          '"As boas práticas dizem para refatorar."',
          '"Cada mudança leva 14 dias em vez de 4. Com três semanas de investimento, esperamos voltar a 4 e perder menos campanhas."',
        ],
        answer: 3,
        explanation: 'A frase traduz a dívida em prazo e dinheiro, propõe um investimento e mostra o ganho esperado. As outras são opinião ou apelo a autoridade.',
      },
      {
        type: 'mcq',
        prompt: 'O que são testes de caracterização?',
        options: [
          'Testes que verificam se o código segue o desenho ideal.',
          'Testes que registram o comportamento atual do sistema, como base para refatorar ou reescrever com segurança.',
          'Testes de carga feitos antes do lançamento.',
          'Testes manuais feitos pela área de negócio.',
        ],
        answer: 1,
        explanation: 'Eles capturam o que o sistema faz hoje, inclusive o que ninguém documentou, e viram a rede de segurança da mudança.',
      },
      {
        type: 'aberta',
        context: [
          'A diretoria de uma varejista quer substituir o sistema de pedidos de 12 anos por um novo, em 14 meses, com o time congelando mudanças no antigo. Você é a pessoa Staff do time.',
        ],
        prompt: 'Argumente contra a grande reescrita e proponha uma alternativa incremental, em um texto que você levaria à reunião.',
        minChars: 250,
        placeholder: 'Eu entendo a motivação, mas...',
        rubric: [
          { criterion: 'Cita pelo menos dois riscos da grande reescrita', hint: 'Ex.: regras escondidas, alvo móvel, valor só no fim.' },
          { criterion: 'Contesta o congelamento do sistema antigo' },
          { criterion: 'Propõe fachada/estrangulador com migração por fluxos' },
          { criterion: 'Define uma primeira entrega de valor com prazo (por exemplo, em um trimestre)' },
          { criterion: 'Inclui um critério de abortar ou de revisão' },
        ],
        modelAnswer: [
          'Entendo a motivação, mas uma reescrita total em 14 meses concentra o risco no dia do corte e não entrega valor antes. Além disso, o legado de 12 anos carrega regras de exceção que ninguém documentou, e congelá-lo é irreal: o negócio continuará pedindo mudanças e o novo precisará correr atrás de um alvo móvel.',
          'Proponho uma fachada na frente do sistema atual e a migração por fluxos, começando por um de baixo risco, como a consulta de status de pedidos, com comparação em sombra. Em um trimestre teríamos o primeiro fluxo em produção. Definimos desde já um critério de revisão: se em seis meses não tivermos 30% dos fluxos migrados com divergência abaixo de 1%, reavaliamos o plano com a diretoria.',
        ],
        explanation: 'Uma boa resposta mostra os riscos específicos, rejeita o congelamento, propõe um primeiro passo concreto e dá à diretoria um jeito de acompanhar e mudar de ideia.',
      },
      {
        type: 'cenario',
        prompt: 'Trocar o motor do faturamento sem parar de faturar',
        start: 'proposta',
        passPoints: 10,
        nodes: {
          proposta: {
            speaker: 'CTO',
            text: ['A diretoria quer reescrever o faturamento em 12 meses, num corte único. Você tem uma reunião para responder. O que propõe?'],
            visual: { type: 'metrics', tiles: [{ label: 'Faturas/mês', value: '2 mi' }, { label: 'Regras documentadas', value: 40, unit: '%', tone: 'warn' }, { label: 'Prazo pedido', value: 12, unit: 'meses' }] },
            choices: [
              { label: 'Começar reescrevendo o módulo mais difícil para derrubar o risco cedo', next: 'fachada', points: 1, feedback: 'Aprender cedo é bom, mas sem fachada e sem comparação com o legado, você valida só uma peça e não o fluxo todo. O time acaba montando a fachada antes de seguir.' },
              { label: 'Estrangulamento: fachada na frente do legado e migração fluxo a fluxo', next: 'fachada', points: 3, feedback: 'Troca um risco único por muitos riscos pequenos e reversíveis, e entrega valor ao longo do caminho.' },
              { label: 'Aceitar a reescrita, congelando o legado enquanto o time novo trabalha', next: 'fim-bigbang', points: 0, feedback: 'Congelar o legado não é realista e adia todo o valor para o corte final, quando o risco é máximo.' },
            ],
          },
          fachada: {
            speaker: 'Tech lead',
            text: ['A fachada está no ar e repassa 100% ao legado. Qual fluxo migramos primeiro?'],
            choices: [
              { label: 'O fluxo crítico da fatura mensal, para provar valor logo', next: 'dados', points: 1, feedback: 'Prova valor, mas coloca o maior risco antes de a equipe dominar o processo de migração.' },
              { label: 'Todos os fluxos de cálculo de uma vez, para acabar logo', next: 'fim-bigbang', points: 0, feedback: 'Isso é o corte único com outro nome: perdeu-se o ganho do estrangulador.' },
              { label: 'Um fluxo de baixo risco e valor visível, como a segunda via de boleto', next: 'dados', points: 3, feedback: 'Se falhar, poucos clientes sentem e o rollback é imediato. Você aprende o processo antes do fluxo crítico.' },
            ],
          },
          dados: {
            speaker: 'DBA',
            text: ['Os dois sistemas precisam enxergar os mesmos dados durante a transição. Como validamos o cálculo novo?'],
            choices: [
              { label: 'Leitura em sombra: o novo calcula em paralelo e compara com o legado antes de assumir', next: 'corte', points: 3, feedback: 'O legado é a melhor especificação que você tem; as divergências revelam regras escondidas sem afetar clientes.' },
              { label: 'Congelar tudo num fim de semana, migrar os dados e conferir depois', next: 'corte', points: 1, feedback: 'Pode funcionar, mas concentra o risco em uma janela e deixa as divergências para serem descobertas pelos clientes. Na conferência, o time acaba comparando com o legado de qualquer jeito.' },
              { label: 'Escrever nos dois sistemas e conferir "depois, com calma"', next: 'fim-divergencia', points: 0, feedback: 'Escrita dupla sem verificação gera divergências silenciosas, que só aparecem na fatura errada.' },
            ],
          },
          corte: {
            speaker: 'SRE',
            text: ['A comparação com o legado mostra 0,4% de divergência, todas por arredondamento do sistema antigo. Como fazemos o corte?'],
            visual: { type: 'metrics', tiles: [{ label: 'Divergência', value: 0.4, unit: '%', tone: 'ok' }, { label: 'Fluxos migrados', value: 3, tone: 'ok' }] },
            choices: [
              { label: 'Manter a sombra por mais seis meses antes de qualquer corte', next: 'desligar', points: 1, feedback: 'Seguro, mas atrasa o valor e mantém o custo dos dois sistemas. Sombra não substitui o tráfego real.' },
              { label: 'Canário de 5%, depois 25% e 100%, com rollback pela fachada', next: 'desligar', points: 3, feedback: 'Exposição gradual com saída imediata limita o dano de qualquer problema que a sombra não pegou.' },
              { label: 'Cortar 100% de madrugada, sem rollback: já testamos o suficiente', next: 'fim-incidente', points: 0, feedback: 'Sem rollback, qualquer surpresa vira incidente com todos os clientes.' },
            ],
          },
          desligar: {
            speaker: 'CTO',
            text: ['Todos os fluxos estão no sistema novo. O legado ainda roda "por segurança". O que fazemos?'],
            choices: [
              { label: 'Deixar rodando por tempo indeterminado', next: 'fim-lento', points: 1, feedback: 'Parece seguro, mas mantém licença, plantão e a tentação de voltar a usar o legado.' },
              { label: 'Definir critério e data: zero chamadas por 30 dias, backup final e desligar', next: 'fim-bom', points: 3, feedback: 'Fecha o projeto: sem desligar, você paga pelos dois sistemas e a migração nunca termina.' },
            ],
          },
          'fim-bom': { text: ['Um ano depois, o legado está desligado, o faturamento roda no sistema novo e o time entregou valor em todo trimestre.'], ending: { title: 'Migração concluída', text: 'Fachada, sombra, canário e desligamento com data: risco pequeno e reversível a cada passo.', tone: 'ok' } },
          'fim-lento': { text: ['O sistema novo atende tudo, mas o legado segue ligado e consome licença e atenção por mais dois anos.'], ending: { title: 'Migrou, mas não terminou', text: 'Sem desligar o legado, o custo dos dois sistemas permanece.', tone: 'warn' } },
          'fim-bigbang': { text: ['O corte único acontece com 22% de divergência. A empresa volta ao legado depois de duas semanas de faturas erradas.'], ending: { title: 'Big bang', text: 'Corte único, sem sombra e sem entrega intermediária: o risco inteiro vai para um dia.', tone: 'bad' } },
          'fim-divergencia': { text: ['Três meses depois, 1.800 clientes recebem faturas com valores diferentes, e ninguém sabe qual sistema tem a razão.'], ending: { title: 'Divergência silenciosa', text: 'A escrita dupla sem verificação criou dados contraditórios descobertos pelos clientes.', tone: 'bad' } },
          'fim-incidente': { text: ['O corte falha às 3h. Sem rollback, as faturas ficam paradas por 9 horas até um conserto manual.'], ending: { title: 'Corte sem rede de segurança', text: 'Sem exposição gradual e sem rollback, um problema pequeno virou incidente total.', tone: 'bad' } },
        },
        explanation: 'A sequência: fachada, fluxo de baixo risco, leitura em sombra, canário com rollback e desligamento com data. Em cada passo, o risco é pequeno e reversível.',
      },
    ],
  },
};
