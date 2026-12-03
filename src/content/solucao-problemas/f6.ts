import type { ChartVisual, FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Taxa de erro do checkout no incidente (minutos desde o deploy das 17h30). */
const erroIncidente = (markers: ChartVisual['markers']): ChartVisual => ({
  type: 'chart',
  kind: 'line',
  xLabel: 'minutos desde o deploy (17h30)',
  yLabel: 'erros no checkout (%)',
  series: [
    { name: 'Taxa de erro', tone: 'coral', points: [[0, 0.5], [1, 38], [4, 40], [21, 40], [22, 10], [24, 0.5]] },
    { name: 'Limite do alerta: 5%', tone: 'green', points: [[0, 5], [24, 5]] },
  ],
  markers,
});

/** Papéis numa resposta a incidentes (lição 1). */
const papeisFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'ic', label: 'Comandante', kind: 'user', icon: 'siren', x: 50, y: 22 },
    { id: 'ops', label: 'Operação', kind: 'user', icon: 'wrench', x: 14, y: 76 },
    { id: 'comms', label: 'Comunicação', kind: 'user', icon: 'message-square', x: 50, y: 78 },
    { id: 'escriba', label: 'Escriba', kind: 'user', icon: 'clipboard-list', x: 86, y: 76 },
  ],
  edges: [
    { from: 'ic', to: 'ops', label: 'decide' },
    { from: 'ic', to: 'comms' },
    { from: 'ic', to: 'escriba' },
  ],
  ...over,
});

/** Balanceador e canário (lição 3). */
const canaryFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'lb', label: 'Balanceador', kind: 'box', icon: 'split', x: 14, y: 50 },
    { id: 'atual', label: 'v2.40 (atual)', kind: 'server', x: 74, y: 24 },
    { id: 'canario', label: 'v2.41 (canário)', kind: 'server', x: 74, y: 76 },
  ],
  edges: [
    { from: 'lb', to: 'atual', label: '95%' },
    { from: 'lb', to: 'canario', label: '5%' },
  ],
  ...over,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'solucao-problemas-f6',
  title: 'Incidentes',
  summary: 'Como agir quando tudo cai: triagem, comunicação, mitigação e post-mortem sem culpados.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sp-resposta-incidente',
      title: 'Resposta a incidentes: mitigar primeiro',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Quando o sistema cai, o primeiro objetivo é parar o prejuízo (rollback, flag, failover), não achar o culpado nem a causa.',
      objectives: [
        'Priorizar mitigação sobre diagnóstico durante um incidente',
        'Escolher entre rollback, flag, failover e reinício',
        'Classificar a severidade de um incidente',
        'Distribuir os papéis: comandante, operação, comunicação e escriba',
      ],
      steps: [
        {
          title: 'Sexta, 17h34',
          kind: 'problema',
          body: [
            'Às 17h30, a equipe publicou a versão 2.41 do checkout. Às 17h34, o alerta dispara: **40% dos pedidos estão falhando** com erro 500. É sexta-feira, véspera de feriado, e a loja está no horário de maior venda.',
            'Dez pessoas entram no canal de incidentes ao mesmo tempo. Cada uma tem uma teoria. O que a equipe faz nos próximos minutos decide se o prejuízo será de 10 minutos ou de duas horas.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '17:30:12', level: 'INFO', msg: 'deploy concluído', fields: { servico: 'checkout', versao: 'v2.41' } },
              { ts: '17:31:05', level: 'ERROR', msg: 'POST /checkout 500', fields: { erro: 'coluna frete_cod inexistente' } },
              { ts: '17:32:40', level: 'ERROR', msg: 'POST /checkout 500', fields: { taxa: '38%' } },
              { ts: '17:34:00', level: 'WARN', msg: 'ALERTA: erros do checkout acima de 5%', fields: { atual: '40%' }, highlight: true },
            ],
          },
        },
        {
          title: 'O instinto errado',
          kind: 'conceito',
          body: [
            'O instinto de quem desenvolve é **entender primeiro**: abrir o código, ler logs, discutir causas. Durante um incidente, isso é o oposto do que ajuda. Cada minuto de investigação com o checkout quebrado é prejuízo real.',
            'Prioridade número um: **mitigar**, ou seja, reduzir o impacto para o cliente, **mesmo sem saber a causa**. Entender vem depois, com o sistema estável e sem pressa.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Mitigar não é consertar. Reverter o deploy não resolve o bug, só tira o cliente da frente dele. O conserto de verdade acontece depois, com calma.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Diagnosticar primeiro',
              tone: 'coral',
              points: ['Ler código com o checkout fora', 'Dez teorias no canal', 'Clientes sem comprar enquanto isso'],
            },
            right: {
              title: 'Mitigar primeiro',
              tone: 'green',
              points: ['Mudou algo há pouco? Reverta', 'Impacto cai em minutos', 'Investiga com o sistema estável'],
            },
          },
        },
        {
          title: 'Caixa de ferramentas da mitigação',
          kind: 'conceito',
          body: [
            'Boas mitigações são **rápidas, reversíveis e já conhecidas**. A pergunta que mais ajuda é: **o que mudou?** Deploy, configuração, flag, tráfego, uma dependência. Se algo mudou pouco antes, desfazer a mudança é a primeira aposta.',
            'No nosso caso: o deploy foi às 17h30 e o erro começou às 17h30. A decisão é um **rollback** para a v2.40.',
          ],
          visual: {
            type: 'table',
            columns: ['Mitigação', 'Quando usar', 'Tempo típico'],
            rows: [
              ['Desligar uma feature flag', 'recurso novo isolado', 'segundos'],
              ['Rollback do deploy', 'problema começou com uma versão nova', 'minutos'],
              ['Failover para outra região ou instância', 'infraestrutura com defeito', 'minutos'],
              ['Reiniciar ou escalar', 'saturação ou vazamento de memória', 'minutos'],
              ['Desligar uma dependência não essencial', 'recurso opcional derrubando o resto', 'minutos'],
            ],
            highlightRows: [1],
          },
        },
        {
          title: 'Severidade',
          kind: 'conceito',
          body: [
            'Nem todo incidente pede uma sala cheia. A **severidade** define quanta gente acordar e com que frequência comunicar. Cada empresa tem sua escala; esta é uma comum.',
            'Na dúvida, **declare mais alto e rebaixe depois**. Subir tarde a severidade custa mais caro do que baixá-la cedo.',
          ],
          visual: {
            type: 'table',
            columns: ['Nível', 'Critério', 'Resposta'],
            rows: [
              ['SEV1', 'função crítica fora (checkout, pagamento) ou perda de dados', 'aciona todos, comandante, comunicação a cada 15 min'],
              ['SEV2', 'função importante degradada ou parte dos clientes afetada', 'plantão e dono do serviço, atualização a cada 30 min'],
              ['SEV3', 'impacto pequeno, existe contorno', 'horário comercial, ticket'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Papéis: quem faz o quê',
          kind: 'conceito',
          body: [
            'Incidente sem papéis vira dez pessoas mexendo no mesmo servidor e ninguém avisando o cliente. Quatro papéis resolvem: o **comandante** (coordena e decide, e não mexe no sistema), a **operação** (quem executa o rollback e investiga), a **comunicação** (atualiza clientes e diretoria) e o **escriba** (anota cada horário).',
            'Em time pequeno uma pessoa pode acumular papéis, mas o comandante nunca deve ser quem está com a mão no teclado.',
          ],
          visual: papeisFlow({
            activeNodes: ['ic', 'ops', 'comms', 'escriba'],
            activeEdges: ['ic>ops', 'ic>comms', 'ic>escriba'],
            badges: [
              { node: 'ic', text: 'decide e coordena', tone: 'info' },
              { node: 'ops', text: 'executa o rollback', tone: 'info' },
              { node: 'comms', text: 'status a cada 15 min', tone: 'info' },
              { node: 'escriba', text: 'registra horários', tone: 'info' },
            ],
          }),
        },
        {
          title: 'A linha do incidente',
          kind: 'exemplo',
          body: [
            'Veja como foi: o alerta veio **4 minutos** depois do deploy; às 17h38 a severidade foi declarada e o comandante nomeado; às 17h44 decidiu-se pelo rollback; às 17h51 ele terminou; às 17h54 os erros voltaram ao normal.',
            'O impacto total foi de **24 minutos** (17h30 a 17h54). Repare que foi a decisão de reverter, e não a descoberta do bug, que fez a curva cair.',
          ],
          visual: erroIncidente([
            { x: 0, label: 'deploy' },
            { x: 4, label: 'alerta' },
            { x: 14, label: 'decide rollback' },
            { x: 21, label: 'rollback pronto' },
          ]),
        },
        {
          title: 'Sua vez: decidir sob pressão',
          kind: 'pratica',
          body: [
            'Outro cenário: uma loja publica uma versão às 14h10. Às 14h14, o painel mostra 30% de erro no carrinho e o canal se enche de palpites. Ninguém sabe a causa ainda.',
          ],
          visual: papeisFlow({
            activeNodes: ['ic', 'ops'],
            activeEdges: ['ic>ops'],
            badges: [{ node: 'ic', text: 'qual a decisão?', tone: 'warn' }],
          }),
          check: {
            type: 'mcq',
            prompt: 'O deploy foi 4 minutos antes e o erro começou junto com ele. Qual é a melhor primeira decisão?',
            options: [
              'Esperar mais 30 minutos para ter certeza de que não é passageiro',
              'Pedir para quem fez o deploy explicar o que mudou, antes de qualquer ação',
              'Reverter o deploy e só depois investigar a causa',
              'Reescrever o trecho suspeito e fazer um novo deploy',
            ],
            answer: 2,
            explanation:
              'A correlação com o deploy e a rapidez de um rollback tornam essa a melhor aposta, mesmo sem saber a causa. Esperar prolonga o prejuízo; explicar ou reescrever é diagnóstico/correção, que vem depois, e um novo deploy sob pressão cria um segundo risco.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'No incidente, **mitigar vem antes de diagnosticar**: pergunte "o que mudou?" e prefira o que é rápido e reversível (flag, rollback, failover, reinício). Declare a **severidade** cedo e distribua os **papéis**, com um comandante que decide sem mexer no sistema.',
            'Quando o fogo apagar, o trabalho continua: entender o que houve, sem apontar o dedo. Isso é o **postmortem**.',
          ],
          visual: erroIncidente([{ x: 21, label: 'rollback pronto' }]),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sp-postmortem-sem-culpa',
      title: 'Postmortem sem culpa',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Transformar um incidente em aprendizado: linha do tempo, causa raiz, cinco porquês e ações com dono e prazo.',
      objectives: [
        'Explicar por que o postmortem foca no sistema e não nas pessoas',
        'Montar uma linha do tempo factual do incidente',
        'Usar os 5 porquês para chegar além do erro humano',
        'Escrever ações específicas, com dono e prazo',
      ],
      steps: [
        {
          title: 'A reunião da culpa',
          kind: 'problema',
          body: [
            'Dois dias depois do incidente do checkout, marcam uma reunião. A primeira pergunta é: "**quem** fez o deploy?". A pessoa fica em silêncio e passa o resto da reunião encolhida. No mês seguinte, ela hesita antes de publicar qualquer coisa.',
            'Pior: da próxima vez que algo der errado, as pessoas **vão esconder** o que sabem. E quem esconde impede o time de aprender.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Caça ao culpado',
              tone: 'coral',
              points: ['"Quem fez isso?"', 'Pessoas escondem erros', 'O problema acontece de novo, com outra pessoa'],
            },
            right: {
              title: 'Postmortem sem culpa',
              tone: 'green',
              points: ['"O que permitiu isso?"', 'Todo mundo conta o que viu', 'O sistema fica mais difícil de errar'],
            },
          },
        },
        {
          title: 'Sem culpa não é sem responsabilidade',
          kind: 'conceito',
          body: [
            'A premissa do **postmortem sem culpa** (blameless): as pessoas agiam com a informação e as ferramentas que tinham, de boa-fé. Se uma pessoa **conseguiu** causar um incidente, o sistema deixou: faltou teste, trava, revisão ou alerta.',
            'Isso não é passar a mão na cabeça: a responsabilidade vai das pessoas para **consertar o sistema**, com ações que alguém assume e entrega.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Uma boa frase de postmortem descreve o que o sistema permitiu, não o que a pessoa deixou de fazer.',
          },
          visual: {
            type: 'table',
            columns: ['Com culpa', 'Sem culpa'],
            rows: [
              ['"A Ana errou a migração"', '"A migração rodou depois do deploy porque o pipeline não impõe a ordem"'],
              ['"O dev não testou"', '"Nenhum teste automatizado cobre a consulta de frete com o esquema novo"'],
              ['"Faltou atenção no release"', '"O checklist de release não inclui conferir as migrações"'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'A linha do tempo',
          kind: 'exemplo',
          body: [
            'O primeiro item do documento é a **linha do tempo**: o que aconteceu, quando, só com fatos e horários (por isso o escriba!). Aqui, em minutos desde o deploy: erro desde o minuto 1; triagem do 4 ao 8; diagnóstico do 8 ao 14; rollback do 14 ao 21; verificação até o 24.',
            'A linha do tempo mostra os **intervalos**: quanto demorou para detectar (4 min), para decidir (10 min de alerta até a decisão) e para mitigar (7 min de rollback). É daí que saem as melhorias.',
          ],
          visual: {
            type: 'timeline',
            unit: 'min',
            total: 24,
            lanes: [
              {
                label: 'Sistema',
                segments: [
                  { start: 0, end: 1, label: 'deploy', tone: 'violet' },
                  { start: 1, end: 22, label: 'erros no checkout', tone: 'coral' },
                  { start: 22, end: 24, label: 'voltando ao normal', tone: 'green' },
                ],
              },
              {
                label: 'Equipe',
                segments: [
                  { start: 4, end: 8, label: 'triagem', tone: 'orange' },
                  { start: 8, end: 14, label: 'diagnóstico', tone: 'orange' },
                  { start: 14, end: 21, label: 'rollback', tone: 'green' },
                  { start: 21, end: 24, label: 'confere', tone: 'ink' },
                ],
              },
            ],
          },
        },
        {
          title: 'Os 5 porquês',
          kind: 'conceito',
          body: [
            'Para chegar à **causa raiz**, pergunte "por quê?" e use cada resposta como base da próxima. A primeira resposta quase sempre aponta uma pessoa ou um detalhe ("a coluna não existia"). Continue até chegar a algo que o **time possa mudar**.',
            'Cinco é um número de referência, não uma regra: às vezes bastam três, às vezes são sete.',
          ],
          visual: {
            type: 'table',
            columns: ['#', 'Por quê?', 'Resposta'],
            rows: [
              ['1', 'Por que o checkout falhou?', 'O código novo lia a coluna frete_cod, que ainda não existia'],
              ['2', 'Por que não existia?', 'A migração rodou depois do deploy da aplicação'],
              ['3', 'Por que depois?', 'O pipeline dispara deploy e migração sem ordem definida'],
              ['4', 'Por que ninguém viu antes?', 'Na homologação o banco tinha sido migrado à mão'],
              ['5', 'Por que a homologação era diferente?', 'Ela não é recriada a partir das migrações, e ninguém é dono disso'],
            ],
            highlightRows: [2, 4],
          },
        },
        {
          title: 'Ações que funcionam',
          kind: 'conceito',
          body: [
            'Cada porquê aponta para uma **ação**. As boas são específicas, têm **dono** e **prazo**, e mudam o sistema: automatizam, bloqueiam, detectam. Evite "ter mais cuidado", "treinar a equipe" e "avisar todo mundo": ninguém verifica isso, e a falha volta.',
            'Classifique pelo tipo: **prevenir** (não acontecer), **detectar** (perceber antes) e **mitigar** (reduzir o estrago).',
          ],
          visual: {
            type: 'table',
            columns: ['Ação', 'Tipo', 'Dono', 'Prazo'],
            rows: [
              ['Pipeline roda a migração antes do deploy e bloqueia se falhar', 'Prevenir', 'Plataforma', '14/12'],
              ['Recriar a homologação toda noite a partir das migrações', 'Prevenir', 'Dados', '20/12'],
              ['Alerta de erro acima de 5% em 2 min (hoje são 4)', 'Detectar', 'Observabilidade', '10/12'],
              ['Deploy gradual (canário) no checkout', 'Mitigar', 'Plataforma', '31/01'],
            ],
            highlightCols: [2, 3],
          },
        },
        {
          title: 'O que vai no documento',
          kind: 'conceito',
          body: [
            'O documento final costuma ter as mesmas seções. Duas delas são esquecidas e valem ouro: **o que deu certo** (o rollback foi rápido, os papéis estavam claros) e **onde tivemos sorte** (por exemplo: o incidente não aconteceu no meio de uma promoção).',
            'Publique o documento para a empresa toda. Incidente que fica escondido ensina para uma pessoa; incidente publicado ensina para a empresa.',
          ],
          visual: {
            type: 'table',
            columns: ['Seção', 'O que registra'],
            rows: [
              ['Resumo e impacto', '24 min de erros, cerca de 1.800 pedidos não concluídos'],
              ['Linha do tempo', 'fatos e horários, sem julgamento'],
              ['Causa raiz e fatores contribuintes', 'resultado dos porquês'],
              ['O que deu certo / onde tivemos sorte', 'o que repetir e o que não depende de nós'],
              ['Ações', 'dono, prazo e tipo'],
            ],
          },
        },
        {
          title: 'Sua vez: ações bem escritas',
          kind: 'pratica',
          body: [
            'Chegou a hora de escolher ações para o incidente da migração. Lembre: específicas, com dono e prazo, e que mudam o sistema.',
          ],
          visual: {
            type: 'table',
            columns: ['Ação', 'Tipo', 'Dono', 'Prazo'],
            rows: [
              ['?', '?', '?', '?'],
            ],
            caption: 'Uma boa ação responde: o quê, quem e até quando.',
          },
          check: {
            type: 'multi',
            prompt: 'Marque as ações **bem formuladas**.',
            options: [
              'Pipeline executa a migração antes do deploy e bloqueia o release se ela falhar (dono: Plataforma, até 14/12)',
              'Ter mais cuidado nos próximos deploys',
              'Recriar a homologação toda noite a partir das migrações (dono: Dados, até 20/12)',
              'Pedir para quem fez o deploy revisar tudo sozinho de agora em diante',
            ],
            answers: [0, 2],
            explanation:
              'As duas escolhidas mudam o sistema, são verificáveis e têm dono e prazo. "Ter mais cuidado" não é verificável e depende de memória; centralizar a revisão em uma pessoa é culpa disfarçada e cria um novo gargalo.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Postmortem sem culpa pergunta **o que o sistema permitiu**. Monte a **linha do tempo** com fatos, use os **5 porquês** para ir além do erro humano e termine com **ações** específicas, com dono e prazo, para prevenir, detectar e mitigar.',
            'Na última lição, o melhor incidente: aquele que nunca chega a ser grande. Deploy gradual, feature flags e runbooks.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'incidente', label: 'Incidente', icon: 'siren', x: 12, y: 28 },
              { id: 'tempo', label: 'Linha do tempo', icon: 'clock', x: 38, y: 72 },
              { id: 'causa', label: 'Causa raiz', icon: 'search', x: 63, y: 28 },
              { id: 'acoes', label: 'Ações', icon: 'list-checks', x: 88, y: 72 },
            ],
            edges: [
              { from: 'incidente', to: 'tempo', label: 'fatos' },
              { from: 'tempo', to: 'causa', label: '5 porquês' },
              { from: 'causa', to: 'acoes', label: 'dono e prazo' },
            ],
            activeNodes: ['incidente', 'tempo', 'causa', 'acoes'],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sp-prevencao-deploy',
      title: 'Prevenção: canary, flags e runbooks',
      minutes: 11,
      level: 'Avançado',
      summary: 'Diminuir o raio de impacto de uma mudança ruim e ter o roteiro pronto para quando ela acontecer.',
      objectives: [
        'Explicar o deploy gradual (canary) e o conceito de raio de impacto',
        'Calcular o impacto global de um defeito exposto a uma fração do tráfego',
        'Usar feature flags para separar deploy de release',
        'Escrever e usar um runbook para agir sem improvisar',
      ],
      steps: [
        {
          title: 'E se fossem só 5%?',
          kind: 'problema',
          body: [
            'No incidente da migração, a versão 2.41 foi para **100% do tráfego** de uma vez. O defeito atingiu todo mundo por 24 minutos. E se a mesma versão tivesse ido primeiro para só **5% dos usuários**?',
            'A pergunta importante não é "como nunca errar", e sim "**quando eu errar, quantos clientes pagam por isso?**". Esse número é o **raio de impacto**.',
          ],
          visual: canaryFlow({
            activeNodes: ['lb', 'atual', 'canario'],
            activeEdges: ['lb>atual', 'lb>canario'],
            badges: [
              { node: 'atual', text: '95% do tráfego', tone: 'ok' },
              { node: 'canario', text: '5% do tráfego', tone: 'info' },
            ],
          }),
        },
        {
          title: 'Deploy gradual (canary)',
          kind: 'conceito',
          body: [
            'No **canary** (o canário da mina, que avisa do perigo antes dos mineiros), a versão nova recebe primeiro uma **pequena fração** do tráfego. Se as métricas ficam saudáveis, a fração aumenta; se não, volta para a versão antiga.',
            'Cada etapa tem uma espera e um critério claro para avançar: sem critério, vira só um deploy mais lento.',
          ],
          visual: {
            type: 'table',
            columns: ['Etapa', 'Tráfego', 'Espera', 'Avança se'],
            rows: [
              ['1', '1%', '5 min', 'erro e latência iguais ao da versão atual'],
              ['2', '5%', '10 min', 'idem'],
              ['3', '25%', '15 min', 'idem'],
              ['4', '100%', '-', 'concluído; versão antiga fica de reserva'],
            ],
            highlightRows: [1],
          },
        },
        {
          title: 'Comparar canário e base',
          kind: 'exemplo',
          body: [
            'A decisão automática é simples: comparar a taxa de erro do canário com a da versão atual. No gráfico, o canário vai a 40% de erro e o sistema **reverte sozinho** no minuto 3.',
            'Impacto global: 5% do tráfego × 40% de erro = **2% dos pedidos** com erro, por 3 minutos. Contra 40% dos pedidos por 24 minutos no deploy total.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'O canário não evita o bug. Ele reduz o número de clientes que o encontram e o tempo até a reversão.',
          },
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Erro da versão atual', value: 0.5, unit: '%', tone: 'ok' },
              { label: 'Erro do canário', value: 40, unit: '%', tone: 'bad' },
              { label: 'Impacto global', value: 2, unit: '%', tone: 'warn', delta: '5% × 40%' },
            ],
            chart: {
              kind: 'line',
              xLabel: 'minutos de canário',
              yLabel: 'erro (%)',
              series: [
                { name: 'Versão atual', tone: 'green', points: [[0, 0.5], [3, 0.5]] },
                { name: 'Canário', tone: 'coral', points: [[0, 0.5], [1, 40], [3, 40]] },
              ],
              markers: [{ x: 3, label: 'rollback automático' }],
            },
          },
        },
        {
          title: 'Feature flags: deploy não é release',
          kind: 'conceito',
          body: [
            'Uma **feature flag** é uma chave que liga ou desliga um comportamento **sem novo deploy**. Ela separa duas coisas: **deploy** (o código chega à produção) e **release** (os usuários passam a usá-lo). O código pode ir desligado e ser ligado aos poucos.',
            'A flag também é um **interruptor de emergência** (kill switch): se o recurso der problema, você o desliga em segundos, sem esperar um rollback.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `function calcularFrete(pedido, usuario) {
  if (flags.ativo('novo-calculo-frete', usuario)) {
    return calcularFreteNovo(pedido);
  }
  return calcularFreteAtual(pedido);
}`,
              python: `def calcular_frete(pedido, usuario):
    if flags.ativo("novo-calculo-frete", usuario):
        return calcular_frete_novo(pedido)
    return calcular_frete_atual(pedido)`,
              java: `record Pedido(double total) {}
interface Flags { boolean ativo(String nome, String usuario); }
double calcularFreteNovo(Pedido pedido) {
    return pedido.total() * 0.04;
}
double calcularFreteAtual(Pedido pedido) {
    return pedido.total() * 0.05;
}

double calcularFrete(Pedido pedido, String usuario, Flags flags) {
    if (flags.ativo("novo-calculo-frete", usuario)) {
        return calcularFreteNovo(pedido);
    }
    return calcularFreteAtual(pedido);
}`,
              csharp: `record Pedido(double Total);
interface IFlags { bool Ativo(string nome, string usuario); }
double CalcularFreteNovo(Pedido pedido) => pedido.Total * 0.04;
double CalcularFreteAtual(Pedido pedido) => pedido.Total * 0.05;

double CalcularFrete(Pedido pedido, string usuario, IFlags flags)
{
    if (flags.Ativo("novo-calculo-frete", usuario))
    {
        return CalcularFreteNovo(pedido);
    }
    return CalcularFreteAtual(pedido);
}`,
            },
            highlight: { javascript: [2, 3], python: [2, 3], java: [11, 12], csharp: [8, 9, 10, 11] },
            note: 'Liga para 1%, 10%, 100%. Desliga em segundos.',
          },
        },
        {
          title: 'A flag precisa de um padrão seguro',
          kind: 'exemplo',
          body: [
            'E se o serviço que guarda as flags cair? O código precisa decidir sozinho. O **padrão seguro** é o comportamento antigo, aquele que já sabemos que funciona, nunca o recurso novo e não testado.',
            'Cuide também da higiene: flag que ninguém desliga vira dívida técnica. Remova as flags depois que o recurso estiver estável.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `function novoFreteAtivo() {
  try {
    return flagStore.get('novo-frete') === 'on';
  } catch (e) {
    return false;   // padrão seguro
  }
}`,
              python: `def novo_frete_ativo():
    try:
        return flag_store.get("novo-frete") == "on"
    except Exception:
        return False   # padrão seguro`,
              java: `interface FlagStore { String get(String nome) throws Exception; }

boolean novoFreteAtivo(FlagStore flagStore) {
    try {
        return "on".equals(flagStore.get("novo-frete"));
    } catch (Exception e) {
        return false;   // padrão seguro
    }
}`,
              csharp: `interface IFlagStore { string Get(string nome); }

bool NovoFreteAtivo(IFlagStore flagStore)
{
    try
    {
        return flagStore.Get("novo-frete") == "on";
    }
    catch (Exception)
    {
        return false;   // padrão seguro
    }
}`,
            },
            highlight: { javascript: [5], python: [5], java: [7], csharp: [11] },
            note: 'Falhou ao ler a flag? Fica com o comportamento atual.',
          },
        },
        {
          title: 'Runbooks',
          kind: 'conceito',
          body: [
            'Às 3h da manhã ninguém pensa com clareza. O **runbook** é um roteiro curto, escrito com antecedência, para um problema conhecido: como confirmar, como mitigar, quando escalar e quem chamar.',
            'Um bom runbook cabe numa tela, começa pelo **sintoma** (o que o plantonista vê no alerta) e é testado de vez em quando, em simulações. Runbook desatualizado é pior do que nenhum.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: `RUNBOOK: erro 5xx no checkout acima de 5%
1. Confirme: painel Checkout > erros
2. Houve deploy nos últimos 30 min?
   sim: ./deploy rollback checkout
3. Não houve deploy: desligue a flag
   novo-frete e aguarde 2 min
4. Sem melhora em 10 min: escale para
   o plantão de banco de dados
Contatos: #plantao-checkout`,
            highlight: [3, 4],
          },
        },
        {
          title: 'Defesa em camadas',
          kind: 'pratica',
          body: [
            'Nenhuma técnica sozinha basta. Quem trabalha com produção combina camadas: cada uma pega o que a anterior deixou passar.',
            'Veja onde cada ferramenta se encaixa e responda à pergunta ao lado.',
          ],
          visual: {
            type: 'table',
            columns: ['Camada', 'Pergunta', 'Ferramentas'],
            rows: [
              ['Prevenir', 'Como evitar o erro?', 'testes, revisão, homologação fiel'],
              ['Limitar', 'Quantos clientes pagam?', 'canary, feature flags'],
              ['Detectar', 'Quão rápido percebemos?', 'alertas, SLOs'],
              ['Mitigar', 'Quão rápido paramos o dano?', 'runbook, rollback, kill switch'],
              ['Aprender', 'Como não repetir?', 'postmortem sem culpa'],
            ],
            highlightRows: [1],
          },
          check: {
            type: 'mcq',
            prompt: 'Uma funcionalidade nova de frete foi publicada com uma flag **desligada**. Dias depois, ela é ligada para 5% dos usuários e causa erros. O que é mais rápido para reduzir o impacto?',
            options: [
              'Fazer um novo deploy com a correção',
              'Desligar a flag, o que não exige deploy',
              'Esperar o próximo ciclo de release',
              'Reiniciar todos os servidores',
            ],
            answer: 1,
            explanation:
              'A flag existe exatamente para isso: desligar leva segundos e não exige novo deploy. Corrigir e publicar leva minutos a horas; reiniciar servidores não desfaz uma mudança de comportamento.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Você não evita todo erro, mas pode **limitar o raio de impacto**: o **canário** expõe o defeito a poucos (5% × 40% = 2%) e reverte rápido; as **feature flags** separam deploy de release e dão um interruptor de emergência (com padrão seguro); os **runbooks** transformam o plantão em passos conhecidos.',
            'Com isso você fecha a trilha de Solução de Problemas: pensar em hipóteses, resiliência, carga e incidentes, sempre aprendendo com cada falha.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Deploy de uma vez',
              tone: 'coral',
              points: ['100% dos usuários expostos', 'Rollback manual depois do alerta', 'Improviso no meio da noite'],
            },
            right: {
              title: 'Gradual, com flag e runbook',
              tone: 'green',
              points: ['Começa com 1% a 5%', 'Rollback automático ou flag desligada', 'Plantonista segue um roteiro'],
            },
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: incidentes',
    intro:
      'Dez questões sobre resposta a incidentes, postmortem e prevenção. Acerte 70% ou mais para concluir a disciplina.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt:
          'O deploy foi às 17h30 e, às 17h34, o checkout tem 40% de erro desde o minuto do deploy. Ninguém sabe a causa. Qual deve ser a prioridade?',
        options: [
          'Ler o código da nova versão até encontrar o bug',
          'Reduzir o impacto agora, por exemplo com rollback, e investigar depois',
          'Marcar uma reunião para descobrir quem fez o deploy',
          'Aguardar 30 minutos para ver se estabiliza sozinho',
        ],
        answer: 1,
        explanation:
          'A prioridade é mitigar: parar o prejuízo ao cliente, mesmo sem saber a causa. O deploy foi a última mudança, então reverter é rápido e reversível. Entender o bug é importante, mas vem depois, com o sistema estável.',
      },
      {
        type: 'mcq',
        prompt: 'Terça, 14h: o pagamento está fora do ar para 100% dos clientes. Qual é a classificação e a resposta mais adequadas?',
        options: [
          'SEV3: abre um ticket para a próxima sprint',
          'SEV2: avisa no canal e segue o dia',
          'SEV3, porque ainda ninguém reclamou',
          'SEV1: aciona o plantão, nomeia um comandante e comunica com frequência',
        ],
        answer: 3,
        explanation:
          'Função crítica (pagamento) indisponível para todos é o caso típico de SEV1. Na dúvida, declare alto e rebaixe depois: subir a severidade tarde custa mais do que descer cedo.',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem as etapas de um incidente bem conduzido.',
        items: [
          'Alerta dispara e alguém o reconhece',
          'Declarar a severidade e nomear o comandante',
          'Mitigar (por exemplo, reverter o último deploy)',
          'Confirmar nas métricas que o impacto acabou',
          'Escrever o postmortem sem culpa',
        ],
        explanation:
          'O alerta inicia tudo; a severidade e o comandante organizam a resposta; a mitigação vem antes do diagnóstico; só depois de confirmar a recuperação se escreve o postmortem, com tempo e sem pressão.',
      },
      {
        type: 'numeric',
        prompt:
          'O deploy foi às **14h10** e o erro começou junto com ele. O alerta disparou às 14h16 e o rollback terminou às **14h37**. Quantos minutos durou o impacto, do deploy até o fim do rollback?',
        answer: 27,
        unit: 'min',
        explanation: 'De 14h10 a 14h37 passam-se 27 minutos (20 minutos até 14h30, mais 7). Desses, 6 minutos foram só até o alerta: um dado que o postmortem usa para melhorar a detecção.',
      },
      {
        type: 'mcq',
        prompt: 'Qual destas frases de postmortem segue o princípio **sem culpa**?',
        options: [
          'A tabela errada foi apagada porque o painel de administração não distingue produção de homologação e não pede confirmação',
          'O Carlos apagou a tabela errada por descuido',
          'Faltou atenção da equipe de plantão',
          'O estagiário deveria ter lido o manual',
        ],
        answer: 0,
        explanation:
          'A primeira descreve o que o sistema permitiu (sem distinção de ambiente nem confirmação), o que leva a ações concretas. As outras apontam pessoas ou "falta de atenção", o que não gera nenhuma mudança verificável.',
      },
      {
        type: 'numeric',
        prompt:
          'Um deploy canário envia **5%** do tráfego para a versão nova, que tem **40%** de erro. Considerando só os erros causados pela versão nova (a atual, sem erros), qual é a taxa de erro **global** (todo o tráfego) enquanto o canário não é revertido?',
        answer: 2,
        unit: '%',
        explanation: 'Só 5% das requisições vão ao canário e 40% delas falham: 0,05 × 40% = 2% de erro global. Num deploy total, seriam 40%.',
      },
      {
        type: 'multi',
        prompt: 'Marque as **ações de postmortem bem formuladas**.',
        options: [
          'Adicionar um teste automatizado que roda as migrações antes do deploy (dono: Plataforma, 14/12)',
          'Lembrar a equipe de ser mais cuidadosa',
          'Configurar alerta de erro acima de 5% em 2 minutos (dono: Observabilidade, 10/12)',
          'Proibir deploys às sextas, sem outra mudança',
        ],
        answers: [0, 2],
        explanation:
          'As duas escolhidas são específicas, verificáveis e com dono e prazo, e mudam o sistema. "Ser mais cuidadosa" não é verificável, e proibir deploys às sextas não ataca a causa (a ordem da migração): só muda o dia em que o problema aparece.',
      },
      {
        type: 'output',
        prompt: 'O que este código escreve?',
        code: {
          javascript: `const base = 0.5;     // % de erro da versão atual
const canario = 4.0;  // % de erro do canário
const limite = base * 3;
console.log(canario > limite ? 'rollback' : 'promover');`,
          python: `base = 0.5     # % de erro da versão atual
canario = 4.0  # % de erro do canário
limite = base * 3
print("rollback" if canario > limite else "promover")`,
          java: `double base = 0.5;     // % de erro da versão atual
double canario = 4.0;  // % de erro do canário
double limite = base * 3;
System.out.println(canario > limite ? "rollback" : "promover");`,
          csharp: `double baseAtual = 0.5;  // % de erro da versão atual
double canario = 4.0;    // % de erro do canário
double limite = baseAtual * 3;
Console.WriteLine(canario > limite ? "rollback" : "promover");`,
        },
        answer: 'rollback',
        explanation: 'O limite é 0,5 × 3 = 1,5. Como o erro do canário (4,0) é maior que 1,5, a condição é verdadeira e o código escreve rollback.',
      },
      {
        type: 'bugline',
        prompt: 'Esta função decide se a nova tela de checkout deve aparecer. Em qual linha está o bug de segurança?',
        code: {
          javascript: `function novoCheckoutAtivo() {
  try {
    return flagStore.get('novo-checkout') === 'on';
  } catch (e) {
    return true;   // flag indisponível
  }
}`,
          python: `def novo_checkout_ativo():
    try:
        return flag_store.get("novo-checkout") == "on"
    except Exception:
        return True   # flag indisponível`,
          java: `boolean novoCheckoutAtivo() {
    try {
        return "on".equals(flagStore.get("novo-checkout"));
    } catch (Exception e) {
        return true;   // flag indisponível
    }
}`,
          csharp: `bool NovoCheckoutAtivo()
{
    try
    {
        return flagStore.Get("novo-checkout") == "on";
    }
    catch (Exception)
    {
        return true;   // flag indisponível
    }
}`,
        },
        answer: { javascript: 5, python: 5, java: 5, csharp: 9 },
        explanation:
          'Se o serviço de flags falhar, a linha {{js=5 | py=5 | java=5 | cs=9}} liga o recurso novo para todos, justamente quando o sistema está instável. O padrão seguro é `{{js=return false | py=return False | java=return false | cs=return false}}`: manter o comportamento atual, já conhecido e testado.',
      },
      {
        type: 'mcq',
        prompt:
          'No postmortem, o primeiro "por quê?" foi respondido com "porque o desenvolvedor esqueceu de rodar a migração". Por que **parar aí** é um problema?',
        options: [
          'Porque o desenvolvedor ficaria chateado',
          'Porque o método exige sempre exatamente cinco porquês',
          'Porque a primeira resposta costuma apontar uma pessoa, e não o mecanismo que permitiu o erro: as ações ficam fracas',
          'Porque o postmortem precisa ter mais páginas',
        ],
        answer: 2,
        explanation:
          'Parar em "esqueceu" leva a ações como "ter mais atenção". Continuar perguntando revela o que deixou o esquecimento chegar à produção: ordem não imposta pelo pipeline, homologação diferente, falta de alerta. Aí surgem ações que mudam o sistema.',
      },
    ],
  },
};
