import type { FlowVisual, Phase, TimelineVisual } from '../types';

/** Papéis num incidente grave (lição 2). */
const papeisFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'ic', label: 'Comandante', sublabel: 'decide e coordena', kind: 'user', icon: 'siren', x: 50, y: 20 },
    { id: 'ops', label: 'Operação', sublabel: 'mitiga', kind: 'user', icon: 'wrench', x: 14, y: 76 },
    { id: 'comms', label: 'Comunicação', sublabel: 'fala com diretoria', kind: 'user', icon: 'megaphone', x: 50, y: 78 },
    { id: 'escriba', label: 'Escriba', sublabel: 'registra a linha do tempo', kind: 'user', icon: 'clipboard-list', x: 86, y: 76 },
  ],
  edges: [
    { from: 'ic', to: 'ops', label: 'decide' },
    { from: 'ic', to: 'comms' },
    { from: 'ic', to: 'escriba' },
  ],
  ...over,
});

/** Migração em ondas (lição 1). */
const ondasTimeline = (total?: number): TimelineVisual => ({
  type: 'timeline',
  unit: 'semanas',
  total,
  lanes: [
    { label: 'Preparo', segments: [{ start: 0, end: 6, label: 'ferramenta e doc', tone: 'ink' }] },
    { label: 'Onda 1', segments: [{ start: 6, end: 12, label: '2 pilotos', tone: 'green' }] },
    { label: 'Onda 2', segments: [{ start: 12, end: 24, label: '6 times', tone: 'violet' }] },
    { label: 'Onda 3', segments: [{ start: 24, end: 38, label: '6 times restantes', tone: 'orange' }] },
    { label: 'Desligar', segments: [{ start: 38, end: 44, label: 'sistema antigo', tone: 'coral' }] },
  ],
});

export const phase: Phase = {
  id: 'lideranca-f5',
  title: 'Conduzindo mudanças e crises grandes',
  summary: 'Liderar migrações longas, incidentes graves e reorganizações: comunicação, ritmo e decisões sob pressão.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'lid-migracao-varios-times',
      title: 'Liderar uma migração de vários times',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como transformar uma migração em produto interno: ondas, ferramentas, painel de adoção, prazo de desligamento e apoio aos times atrasados.',
      objectives: [
        'Tratar a migração como produto com dono, meta e métrica',
        'Planejar em ondas, do piloto à cauda',
        'Reduzir o custo de migrar para cada time',
        'Lidar com times atrasados sem ameaça nem espera infinita',
      ],
      steps: [
        {
          title: '14 times, nenhum com prioridade',
          kind: 'problema',
          body: [
            'Otávio, Principal, precisa migrar 14 times do sistema de cobrança antigo para o novo. O antigo custa R$ 200 mil por mês e sai de suporte em um ano. Ele enviou um e-mail pedindo que todos migrassem “até o fim do ano”.',
            'Seis meses depois, **dois times migraram**. Ninguém recusou; simplesmente, a migração nunca era a prioridade de ninguém. Cada time tinha metas próprias, e a do Otávio não estava em nenhuma delas.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Times migrados', value: 2, unit: '/ 14', tone: 'bad' },
              { label: 'Meses passados', value: 6, tone: 'warn' },
              { label: 'Custo do sistema antigo', value: 200, unit: 'mil/mês', tone: 'bad' },
              { label: 'Fim do suporte', value: 6, unit: 'meses', tone: 'bad' },
            ],
          },
        },
        {
          title: 'A migração é um produto',
          kind: 'conceito',
          body: [
            'Migrações grandes falham quando são tratadas como um pedido. Funcionam quando são tratadas como **produto interno**: tem dono, tem meta com data, tem métrica de progresso, tem “clientes” (os times) e tem a obrigação de ser **fácil de adotar**.',
            'Quem migra é cliente. Se o custo de migrar for alto e o benefício, invisível, nenhum e-mail resolve.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Quem lidera uma migração não pede que os times migrem: faz com que migrar seja a opção mais fácil.' },
          visual: {
            type: 'compare',
            left: {
              title: 'Migração como pedido',
              tone: 'coral',
              points: ['E-mail para todos os times', 'Prazo genérico, sem dono', 'Cada time se vira', 'Sem acompanhamento'],
            },
            right: {
              title: 'Migração como produto',
              tone: 'green',
              points: ['Dono e meta trimestral', 'Ferramenta e guia prontos', 'Ajuda direta nos primeiros times', 'Painel público de adoção'],
            },
          },
        },
        {
          title: 'Ondas, do piloto à cauda',
          kind: 'conceito',
          body: [
            'Faça em **ondas**. A primeira, com dois times dispostos, serve para **achar os problemas** e ajustar a ferramenta. A segunda leva a maioria, já com um caminho conhecido. A terceira pega os mais difíceis. Por fim, **desligue o sistema antigo**: sem isso a migração nunca termina.',
            'Escolha pilotos com cuidado: um time amigo e um time com um caso difícil. O primeiro dá velocidade; o segundo antecipa os problemas.',
          ],
          visual: ondasTimeline(44),
        },
        {
          title: 'Reduza o custo de migrar',
          kind: 'conceito',
          body: [
            'O que impede um time de migrar é, quase sempre, **custo e incerteza**. Seu trabalho é derrubar os dois: um guia passo a passo, ferramenta que faz a parte mecânica, um canal de ajuda com resposta no mesmo dia e, em casos duros, uma pessoa sua pareando com o time.',
            'Quanto mais você faz **por** eles, menos eles precisam priorizar.',
          ],
          visual: {
            type: 'table',
            columns: ['Barreira', 'Resposta', 'Custo para o time'],
            rows: [
              ['“Não sei por onde começar”', 'guia de 1 página + exemplo real', 'baixo'],
              ['“Muito código para mudar”', 'script que faz 80% da troca', 'baixo'],
              ['“Medo de quebrar”', 'ambiente de teste e rollback por flag', 'baixo'],
              ['“Sem tempo”', 'pessoa da plataforma pareia por 2 dias', 'muito baixo'],
            ],
          },
        },
        {
          title: 'Painel de adoção e desligamento',
          kind: 'conceito',
          body: [
            'Um painel público com a **adoção por time** cria visibilidade sem ameaça: ninguém quer ser o último. Atualize toda semana e mostre também o que mudou na ferramenta por causa do que os pilotos aprenderam.',
            'E marque, desde o início, **a data de desligamento** do sistema antigo. Sem um prazo real, “migrar” continua sendo opcional.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'semanas',
            yLabel: 'times migrados',
            series: [
              { name: 'Meta', tone: 'ink', points: [[0, 0], [12, 2], [24, 8], [38, 14]] },
              { name: 'Real', tone: 'green', points: [[0, 0], [12, 2], [18, 5], [24, 8], [30, 11]] },
            ],
            markers: [{ x: 38, label: 'desligamento' }],
          },
        },
        {
          title: 'Times atrasados',
          kind: 'conceito',
          body: [
            'Todo projeto tem uma cauda: times que não migram. Antes de pressionar, **entenda o motivo**. Cada um pede uma resposta diferente, e a ameaça só serve para o último caso.',
            'A escalada é o último passo, e ela deve vir **com o plano**: “este time tem a data X; o que precisamos para cumprir?”.',
          ],
          visual: {
            type: 'table',
            columns: ['Motivo do atraso', 'Resposta', 'Quando escalar'],
            rows: [
              ['Sem tempo (outra prioridade)', 'pareamento ou ajustar a data com a gerência', 'se a data externa estiver em risco'],
              ['Caso especial que a ferramenta não cobre', 'estender a ferramenta e documentar', 'raramente'],
              ['Medo de quebrar', 'teste lado a lado, rollback', 'não'],
              ['Recusa sem motivo técnico', 'conversa direta e depois gerência', 'sim, com dados'],
            ],
            highlightRows: [3],
          },
        },
        {
          title: 'Monte o plano',
          kind: 'pratica',
          body: ['Ordene as etapas de uma migração bem conduzida.'],
          check: {
            type: 'order',
            prompt: 'Ordene as etapas da migração de vários times.',
            items: [
              'Definir dono, meta com data e métrica de adoção',
              'Construir ferramenta e guia, e migrar dois pilotos',
              'Migrar a maioria dos times, com ajuda direta e painel público',
              'Apoiar a cauda com pareamento e, se preciso, escalar com plano',
              'Desligar o sistema antigo na data marcada',
            ],
            explanation: 'Primeiro um dono e uma meta; depois pilotos para aprender e consertar a ferramenta; depois a maioria, já com caminho aberto; a cauda precisa de atenção própria; e o desligamento encerra a migração. Sem ele, a migração vira permanente.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Migração é **produto interno**: dono, meta, ondas, ferramenta que reduz o custo, painel de adoção e desligamento marcado. Os times atrasados recebem entendimento primeiro, ajuda depois e escalada com plano por último.',
          ],
          visual: ondasTimeline(44),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'lid-incidente-diretoria',
      title: 'Incidente grave e comunicação com a diretoria',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como assumir o comando de um incidente grave, dividir papéis, comunicar em cadência fixa com a diretoria e proteger o time.',
      objectives: [
        'Assumir o comando e distribuir papéis',
        'Escrever uma atualização de status com fatos, incertezas e próxima atualização',
        'Falar com a diretoria sem prometer o que não sabe',
        'Proteger o time durante e depois da crise',
      ],
      steps: [
        {
          title: 'Black Friday, 18h47',
          kind: 'problema',
          body: [
            'Na Black Friday, às 18h47, o Pix começa a falhar em 30% das tentativas. Você é Principal e está de plantão de escalada. O canal de incidente já tem 22 pessoas, cada uma com uma teoria. A VP ligou duas vezes. O CEO mandou mensagem.',
            'A diretoria **precisa de informação**; o time, de foco; o sistema, de uma mitigação. Se você tentar fazer as três coisas ao mesmo tempo, não faz nenhuma bem.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '18:40:12', level: 'INFO', msg: 'deploy concluído', fields: { servico: 'pix-gateway', versao: 'v5.12' } },
              { ts: '18:44:30', level: 'WARN', msg: 'timeouts ao chamar o banco parceiro', fields: { taxa: '12%' } },
              { ts: '18:47:05', level: 'ERROR', msg: 'falha em pagamentos Pix', fields: { taxa: '30%' }, highlight: true },
              { ts: '18:47:40', level: 'WARN', msg: 'ALERTA SEV1: pagamentos', fields: { canal: '#inc-pix' } },
            ],
          },
        },
        {
          title: 'Quatro papéis, uma voz',
          kind: 'conceito',
          body: [
            'O primeiro ato do comandante é **dividir os papéis**: quem coordena e decide (você), quem mitiga (operação), quem comunica (comunicação) e quem registra (escriba). O comandante **não investiga**: sua função é manter a cabeça fria e decidir.',
            'E uma regra de ouro: **uma única pessoa fala com a diretoria**. Se cada engenheiro responde a cada executivo, as informações se contradizem em minutos.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Quem coordena não conserta, quem conserta não explica. Separar os papéis é o que acelera os dois.' },
          visual: papeisFlow({ activeNodes: ['ic', 'ops', 'comms', 'escriba'] }),
        },
        {
          title: 'A mensagem de status',
          kind: 'exemplo',
          body: [
            'Atualização de status tem formato fixo: **impacto**, **o que sabemos**, **o que ainda não sabemos**, **o que estamos fazendo** e **quando falamos de novo**. Quem lê reconhece o padrão e confia na regularidade.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'ATUALIZAÇÃO 18:55 (SEV1, Pix)\n\nImpacto: ~30% dos pagamentos Pix falham\ndesde 18:44. Cartão não é afetado.\n\nSabemos: o problema começou 4 min após\no deploy v5.12.\nNão sabemos ainda: se a causa é o deploy\nou o banco parceiro.\n\nFazendo: rollback para v5.11 em curso.\n\nPróxima atualização: 19:10.',
            highlight: [3, 6, 8, 11, 13],
          },
        },
        {
          title: 'Falar com a diretoria sob pressão',
          kind: 'conceito',
          body: [
            'A diretoria pergunta “quando volta?”. Você não sabe. Responder “em 10 minutos” e errar custa mais que dizer “ainda não sei; a próxima atualização é às 19h10, com mais informação”. **Prometa cadência, não resultado.**',
            'Use sempre **fatos, incertezas e ações**, nessa ordem. Evite adjetivos (“grave”, “crítico”) e culpados (“o time X mexeu em algo”).',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Responder com ansiedade',
              tone: 'coral',
              points: ['“Está sob controle” (sem estar)', '“Volta em 10 minutos” (sem saber)', '“O time de pagamentos errou”'],
            },
            right: {
              title: 'Responder com cadência',
              tone: 'green',
              points: ['“Impacto 30%, mitigando por rollback”', '“Ainda não sabemos a causa; próxima atualização às 19h10”', '“Houve um deploy às 18h40”'],
            },
          },
        },
        {
          title: 'A linha do tempo da crise',
          kind: 'conceito',
          body: [
            'Uma crise bem conduzida tem fases claras: **detectar**, **coordenar**, **mitigar**, **comunicar em cadência**, **estabilizar** e **aprender**. A causa raiz só entra na última fase, com calma.',
            'Registre horários reais: o escriba é a memória que o post-mortem usará.',
          ],
          visual: {
            type: 'timeline',
            unit: 'min',
            total: 45,
            lanes: [
              { label: 'Operação', segments: [{ start: 0, end: 8, label: 'triagem', tone: 'violet' }, { start: 8, end: 20, label: 'rollback', tone: 'green' }, { start: 20, end: 45, label: 'monitorar', tone: 'ink' }] },
              { label: 'Comunicação', segments: [{ start: 5, end: 8, label: 'status 1', tone: 'orange' }, { start: 23, end: 26, label: 'status 2', tone: 'orange' }, { start: 38, end: 41, label: 'status 3', tone: 'orange' }] },
              { label: 'Comandante', segments: [{ start: 0, end: 45, label: 'coordena e decide', tone: 'coral' }] },
            ],
          },
        },
        {
          title: 'Proteger o time',
          kind: 'conceito',
          body: [
            'Incidente grave cansa. Combine **rodízio** (ninguém trabalha 8 horas seguidas apertando botões), **canal único** para quem investiga e outro para quem acompanha, e **proteção** contra executivos entrando no canal técnico com perguntas.',
            'Depois, o post-mortem é **sem culpa**: o objetivo é aprender como o sistema permitiu o erro, não quem digitou o comando.',
          ],
          visual: {
            type: 'table',
            columns: ['Risco para o time', 'Medida do comandante'],
            rows: [
              ['Executivos perguntando direto às pessoas', 'uma só voz (comunicação) e canal separado'],
              ['Cansaço depois de 4 horas', 'rodízio e pausas, com passagem registrada'],
              ['Busca por culpado', 'foco no que o sistema permitiu'],
              ['Esquecer o que se aprendeu', 'post-mortem em até 5 dias úteis, com ações e donos'],
            ],
          },
        },
        {
          title: 'Conduza o incidente',
          kind: 'pratica',
          body: ['Viva as decisões do comandante, minuto a minuto.'],
          check: {
            type: 'cenario',
            prompt: 'Pix falhando na Black Friday',
            start: 'alerta',
            passPoints: 8,
            nodes: {
              alerta: {
                speaker: 'Alerta SEV1',
                text: ['18h47: 30% dos pagamentos Pix falhando. O canal tem 22 pessoas. Você é o plantão de escalada.'],
                visual: {
                  type: 'metrics',
                  tiles: [
                    { label: 'Falhas Pix', value: 30, unit: '%', tone: 'bad' },
                    { label: 'Pessoas no canal', value: 22, tone: 'warn' },
                    { label: 'Vendas perdidas', value: 90, unit: 'mil/h', tone: 'bad' },
                  ],
                },
                choices: [
                  { label: 'Assumir o comando, definir operação, comunicação e escriba; só a operação investiga', next: 'deploy', points: 3, feedback: 'Coordenar vem antes de investigar. Com papéis claros, o canal para de competir e as ações começam.' },
                  { label: 'Abrir o código do gateway você mesmo, já que conhece bem essa parte do sistema', next: 'deploy', points: 0, feedback: 'Quando o comandante investiga, ninguém coordena. Com 22 pessoas no canal e a diretoria ligando, é o pior uso do seu tempo.' },
                  { label: 'Pedir que todos investiguem em paralelo e reportem as pistas no canal', next: 'deploy', points: 1, feedback: 'Mais gente investigando sem papéis só gera ruído e teorias conflitantes.' },
                ],
              },
              deploy: {
                speaker: 'Operação',
                text: ['A operação informa: houve um deploy do gateway Pix às 18h40, quatro minutos antes das primeiras falhas. A causa exata ainda é desconhecida.'],
                choices: [
                  { label: 'Mandar reverter o deploy agora', next: 'diretor', points: 3, feedback: 'O que mudou antes do problema é o primeiro suspeito, e o rollback é rápido e reversível. A causa raiz pode esperar.' },
                  { label: 'Continuar investigando por mais 20 minutos antes de mexer', next: 'diretor', points: 0, feedback: 'Cada minuto custa cerca de R$ 1,5 mil. Diagnóstico com o sistema quebrado é o oposto de mitigar.' },
                  { label: 'Reiniciar todos os serviços do gateway', next: 'diretor', points: 1, feedback: 'Reiniciar às cegas pode ajudar por acaso, mas apaga pistas e não ataca o que mudou.' },
                ],
              },
              diretor: {
                speaker: 'VP de Engenharia',
                text: ['A VP liga: “O CEO está perguntando. O que eu digo a ele e quando isso volta?”.'],
                choices: [
                  { label: 'Passar fatos: 30% do Pix, suspeita no deploy, ação em curso, próxima atualização às 19h10', next: 'estabiliza', points: 3, feedback: 'Fatos, incertezas e ações, com cadência. A VP consegue passar ao CEO sem prometer o que não se sabe.' },
                  { label: 'Dizer que está sob controle e deve voltar em 10 minutos, para acalmar o CEO', next: 'fim-ruim', points: 0, feedback: 'Prometer um prazo que você não conhece e afirmar controle sem tê-lo destrói a confiança se o prazo estourar.' },
                  { label: 'Pedir que ela aguarde um pouco, até haver uma resposta definitiva para o CEO', next: 'estabiliza', points: 1, feedback: 'Silêncio durante um SEV1 gera ansiedade e executivos entrando no canal técnico. Cadência fixa evita isso.' },
                ],
              },
              estabiliza: {
                speaker: 'Operação',
                text: ['O deploy das 18h40 acaba revertido e as falhas caem para 0,4%, estáveis há alguns minutos. O que você faz agora?'],
                choices: [
                  { label: 'Monitorar 30 minutos, declarar mitigado, avisar diretoria e clientes e marcar post-mortem', next: 'fim-bom', points: 3, feedback: 'Mitigar, confirmar a estabilidade, comunicar o fim e preparar um post-mortem sem culpa. É o ciclo completo.' },
                  { label: 'Encerrar o canal e pedir ao autor do deploy que explique à VP o que aconteceu', next: 'fim-aviso', points: 0, feedback: 'Isso põe uma pessoa na berlinda e ignora que o sistema permitiu o deploy. O post-mortem sem culpa existe para evitar exatamente isso.' },
                ],
              },
              'fim-bom': {
                text: ['O Pix volta ao normal, a diretoria recebe a confirmação do fim e o post-mortem sem culpa gera 4 ações com donos.'],
                ending: { title: 'Incidente encerrado', text: 'Estabilidade confirmada antes de declarar o fim, comunicação de encerramento e aprendizado sem culpa.', tone: 'ok' },
              },
              'fim-aviso': {
                text: ['O Pix se recupera, mas o desenvolvedor do deploy sai exposto e o time passa a esconder falhas.'],
                ending: { title: 'Resolveu, mas com culpa', text: 'A crise terminou, o aprendizado ficou contaminado pela busca de culpado.', tone: 'warn' },
              },
              'fim-ruim': {
                text: ['O prazo prometido estoura, o CEO liga direto para engenheiros e o canal vira bagunça. A recuperação leva mais de uma hora.'],
                ending: { title: 'Promessa que quebrou', text: 'Afirmar controle e prazo sem base custou a confiança da diretoria.', tone: 'bad' },
              },
            },
            explanation: 'Coordene primeiro, mitigue o que mudou, fale com a diretoria em fatos, incertezas e ações, e feche com monitoramento e post-mortem sem culpa.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'No incidente grave: **comandante coordena, não investiga**; papéis separados; **uma voz** para a diretoria; mensagens com impacto, o que sabemos, o que não sabemos, ações e próxima atualização; time protegido; post-mortem sem culpa.',
          ],
          visual: papeisFlow({ activeNodes: ['ic'], activeEdges: ['ic>ops', 'ic>comms', 'ic>escriba'] }),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'lid-gerenciar-mudanca',
      title: 'Gerenciando mudança: resistência, comunicação, quick wins',
      minutes: 12,
      level: 'Avançado',
      summary: 'Como introduzir uma mudança que as pessoas não pediram: entender a resistência, comunicar com clareza, mostrar ganhos rápidos e manter o ritmo.',
      objectives: [
        'Ler a resistência como informação',
        'Comunicar o porquê, o que muda e o que não muda',
        'Escolher quick wins que provem valor cedo',
        'Escrever o anúncio de uma mudança para times céticos',
      ],
      steps: [
        {
          title: 'Revisão obrigatória, reação imediata',
          kind: 'problema',
          body: [
            'Após dois incidentes causados por mudanças sem revisão, a diretoria decidiu: **todo PR passa a exigir revisão de duas pessoas**. Iara, Principal, recebeu a tarefa de implantar. Mandou um e-mail com a regra e a data de início.',
            'Em uma semana, apareceram atalhos: PRs gigantes para “resolver de uma vez”, aprovações de cortesia e reclamações no corredor de que “agora tudo demora”. A regra existia, mas **a mudança não aconteceu**.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'PRs com 2 revisões', value: 38, unit: '%', tone: 'bad', delta: 'meta: 100%' },
              { label: 'Tempo médio de PR', value: 2.5, unit: 'dias', tone: 'warn', delta: '+1 dia' },
              { label: 'PRs grandes', value: 31, unit: '%', tone: 'bad', delta: '+12 pontos' },
            ],
          },
        },
        {
          title: 'Resistência é informação',
          kind: 'conceito',
          body: [
            'Quem resiste raramente é “contra mudança”. Quase sempre há uma razão concreta: **perda de autonomia**, **aumento de trabalho**, **desconfiança** de quem decidiu, **medo de parecer incompetente** ou **uma boa objeção** que ninguém ouviu. Ouvir cada uma revela o que ajustar.',
            'Se você trata a resistência como obstáculo, ela vira oposição. Se trata como dado, muitas vezes ela melhora a mudança.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Resistência é o time dizendo, de forma torta, que algo no plano não funciona para ele. Escute antes de convencer.' },
          visual: {
            type: 'table',
            columns: ['O que se vê', 'O que costuma estar por baixo', 'Resposta'],
            rows: [
              ['“Isso vai atrasar tudo”', 'aumento de trabalho', 'reduzir atrito: PRs pequenos, revisão em 4 horas'],
              ['“Quem decidiu isso?”', 'desconfiança, perda de voz', 'explicar o porquê e abrir canal de ajuste'],
              ['Aprovação de cortesia', 'sobrecarga ou medo de conflito', 'revisor rotativo e checklist'],
              ['“Nunca fiz isso assim”', 'medo de errar', 'exemplos, pareamento e tempo para aprender'],
            ],
          },
        },
        {
          title: 'Comunicar a mudança',
          kind: 'exemplo',
          body: [
            'Uma boa comunicação responde cinco perguntas: **por que** estamos mudando, **o que muda para mim**, **o que não muda**, **quando** e **a quem recorrer**. Compare com o e-mail original da Iara, que só trazia a regra e a data.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Assunto: Revisão em dupla: o que muda\n\nPor quê: 2 incidentes graves vieram de\nmudanças sem revisão.\n\nO que muda: PRs com 2 revisões, a partir\nde 3/2. Alvo: resposta em até 4 horas.\n\nO que não muda: você escolhe quem revisa;\nPRs de documentação seguem com 1 revisão.\n\nAjuda: canal #revisao, plantão de\nrevisores às 10h e 15h.',
            highlight: [3, 6, 9, 12],
          },
        },
        {
          title: 'Quick wins',
          kind: 'conceito',
          body: [
            'Mudança que só entrega benefício daqui a um ano perde o apoio antes. Procure **quick wins**: ganhos pequenos, visíveis e rápidos que provem que a mudança ajuda. Divulgue os resultados reais, mesmo modestos.',
            'No caso da Iara: um piloto de 4 semanas com um time mostrou menos bugs em produção e PRs mais rápidos, porque o time passou a abrir PRs menores.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Bugs em produção (piloto)', value: 3, delta: 'antes: 9', tone: 'ok' },
              { label: 'PR médio', value: 90, unit: 'linhas', delta: 'antes: 420', tone: 'ok' },
              { label: 'Tempo de revisão', value: 5, unit: 'h', delta: 'antes: 30 h', tone: 'ok' },
            ],
          },
        },
        {
          title: 'Aliados e curva de adoção',
          kind: 'conceito',
          body: [
            'Em toda mudança há uma minoria **entusiasta**, uma maioria **esperando para ver** e uma minoria **cética**. Comece pelos entusiastas, transforme-os em campeões, mostre resultados reais e só então traga a maioria. Os céticos fazem as melhores perguntas: convide-os para revisar o plano.',
            'Evite começar pelo time mais resistente: você gasta energia onde o retorno é menor e perde o impulso.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'iara', label: 'Iara', kind: 'user', x: 12, y: 50 },
              { id: 'campeoes', label: 'Time piloto', sublabel: 'entusiastas', kind: 'service', x: 38, y: 50 },
              { id: 'maioria', label: 'Maioria', sublabel: 'espera para ver', kind: 'service', x: 64, y: 50 },
              { id: 'ceticos', label: 'Céticos', sublabel: 'revisam o plano', kind: 'box', x: 88, y: 50 },
            ],
            edges: [
              { from: 'iara', to: 'campeoes', label: '1º' },
              { from: 'campeoes', to: 'maioria', label: 'resultados' },
              { from: 'maioria', to: 'ceticos' },
            ],
            activeNodes: ['iara', 'campeoes'],
            activeEdges: ['iara>campeoes'],
          },
        },
        {
          title: 'Manter o ritmo',
          kind: 'conceito',
          body: [
            'Depois do anúncio, vem a parte difícil: **sustentar**. Marque revisões com data (a cada duas semanas no começo), publique o painel, ajuste a regra com o que aprender e comemore os marcos. Quando a mudança dá certo mas ninguém sabe, ela perde força.',
            'E esteja disposto a **mudar a mudança**. Se o dado mostra que a revisão em dupla para PRs de documentação só atrasa, ajuste e diga por quê. Flexibilidade com critério aumenta a adesão.',
          ],
          visual: {
            type: 'timeline',
            unit: 'semanas',
            total: 12,
            lanes: [
              { label: 'Preparo', segments: [{ start: 0, end: 2, label: 'escutar times', tone: 'ink' }] },
              { label: 'Piloto', segments: [{ start: 2, end: 6, label: 'time voluntário', tone: 'green' }] },
              { label: 'Ajuste', segments: [{ start: 6, end: 8, label: 'rever regras', tone: 'violet' }] },
              { label: 'Expansão', segments: [{ start: 8, end: 12, label: 'demais times', tone: 'orange' }] },
            ],
          },
        },
        {
          title: 'Escreva o anúncio',
          kind: 'pratica',
          body: ['Reescreva o anúncio da Iara para um público cético.'],
          check: {
            type: 'aberta',
            context: [
              'E-mail original: “Informamos que, a partir de 3/2, todos os PRs exigirão duas aprovações. O não cumprimento resultará em bloqueio do merge.”',
              'Fatos: 2 incidentes graves em dois meses vieram de PRs sem revisão; o objetivo é resposta em até 4 horas; PRs de documentação seguem com 1 revisão; há um plantão de revisores às 10h e 15h; um piloto com um time já está funcionando.',
            ],
            prompt: 'Reescreva o anúncio em até 8 linhas, respondendo às cinco perguntas (por quê, o que muda, o que não muda, quando, ajuda).',
            minChars: 280,
            placeholder: 'Time, queria explicar a mudança… ',
            rubric: [
              { criterion: 'Explica o porquê com um fato (os 2 incidentes)' },
              { criterion: 'Diz o que muda para o time e a data' },
              { criterion: 'Diz o que não muda ou o que foi suavizado (documentação com 1 revisão)' },
              { criterion: 'Informa onde buscar ajuda ou como dar feedback' },
              { criterion: 'Evita tom de ameaça (“o não cumprimento resultará…”)' },
            ],
            modelAnswer: [
              'Time, em dois meses tivemos dois incidentes graves que vieram de mudanças sem revisão. Por isso, a partir de 3/2, PRs de código passam a precisar de duas revisões. Nosso alvo é responder qualquer PR em até 4 horas para isso não virar fila.',
              'O que não muda: você escolhe quem revisa, e PRs de documentação seguem com uma revisão. Para ajudar, teremos plantão de revisores às 10h e 15h no canal #revisao, e um time já está testando o formato desde a semana passada; compartilho os números em duas semanas. Se algo estiver atrapalhando, me diga: vamos ajustar a regra com o que aprendermos.',
            ],
            explanation: 'O anúncio bom explica o motivo real, o que muda e o que não muda, dá ajuda concreta e abre espaço para ajuste. O tom de ameaça do original transforma a mudança em obrigação e convida ao atalho.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Mudança funciona quando você **escuta a resistência**, comunica o porquê e o que muda, mostra **quick wins** reais, começa pelos aliados, sustenta o ritmo e aceita ajustar o plano com o que aprende.',
          ],
          callout: { label: 'REPARE', text: 'Regra anunciada não é mudança concluída. A mudança só acontece quando as pessoas passam a agir de outro jeito.' },
        },
      ],
    },
  ],
  challenge: {
    title: 'Desafio: conduzir mudanças e crises',
    intro: 'Dez questões sobre migrações, incidentes graves e gestão de mudança, com duas respostas escritas e uma simulação de migração atrasada.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Por que muitas migrações entre times falham mesmo sem ninguém recusar?',
        options: [
          'Os times não entendem a tecnologia nova e têm medo de errar',
          'A tecnologia nova costuma ser pior do que o sistema antigo',
          'O prazo dado foi curto demais para qualquer time cumprir',
          'A migração não é prioridade de ninguém e custa caro para cada time',
        ],
        answer: 3,
        explanation: 'Sem dono, meta e ferramenta que reduza o custo, a migração disputa com as metas do time e perde. O problema é de incentivo e esforço, não de recusa.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é a função da primeira onda de uma migração?',
        options: [
          'Descobrir problemas e ajustar a ferramenta com poucos times',
          'Migrar o máximo de times possível enquanto há energia',
          'Começar pelos times mais céticos, que são os mais difíceis',
          'Definir a data de desligamento do sistema antigo',
        ],
        answer: 0,
        explanation: 'Os pilotos servem para aprender e corrigir o caminho antes da maioria. Migrar muitos de uma vez multiplica problemas ainda desconhecidos, começar pelos mais céticos gasta energia onde o retorno é menor, e a data de desligamento é marcada desde o início.',
      },
      {
        type: 'mcq',
        prompt: 'A diretoria pergunta no meio do incidente: “quando volta?”. Você não sabe. Qual é a melhor resposta?',
        options: [
          '“Em uns dez minutos: o time já está em cima e o rollback costuma ser rápido.”',
          '“Está sob controle; assim que voltar eu aviso você e o CEO pessoalmente.”',
          '“Ainda não sei a causa; estamos revertendo o deploy. Próxima atualização às 19h10.”',
          '“Prefiro não estimar agora; respondo assim que tiver algo definitivo.”',
        ],
        answer: 2,
        explanation: 'Prometa cadência, não resultado. A resposta certa dá fato, ação e hora da próxima informação. As outras prometem prazo ou controle sem base, ou deixam a diretoria sem saber quando terá notícia.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é a melhor leitura de um time que responde a uma nova regra com atalhos e aprovações de cortesia?',
        options: [
          'É um time resistente a mudanças, que precisa ser substituído no piloto',
          'A regra precisa de bloqueio automático e de cobrança mais dura',
          'Faltou divulgação: basta repetir o e-mail com mais ênfase',
          'Algo no plano não funciona para eles, e isso merece escuta',
        ],
        answer: 3,
        explanation: 'Resistência costuma indicar um problema real (carga, desconfiança, medo). Ouvir permite ajustar a mudança; punir só empurra o comportamento para mais longe da vista.',
      },
      {
        type: 'multi',
        prompt: 'Quais itens fazem parte de uma boa mensagem de status durante um incidente?',
        options: [
          'Qual pessoa causou o problema',
          'O impacto atual',
          'Uma promessa de que o problema será resolvido em 10 minutos',
          'O que já sabemos e o que ainda não sabemos',
          'O horário da próxima atualização',
        ],
        answers: [1, 3, 4],
        explanation: 'Impacto, fatos e incertezas e a próxima atualização formam o padrão confiável. Culpados e promessas de prazo sem base prejudicam a confiança e o aprendizado.',
      },
      {
        type: 'order',
        prompt: 'Ordene o ciclo de um incidente grave bem conduzido.',
        items: [
          'Detectar e abrir o incidente (alerta e canal)',
          'Assumir o comando e designar papéis',
          'Mitigar (por exemplo, reverter o que mudou)',
          'Confirmar a estabilidade e declarar mitigado',
          'Fazer post-mortem sem culpa com ações e donos',
        ],
        explanation: 'Primeiro se detecta e abre o incidente; depois vem a coordenação, a mitigação, a confirmação de estabilidade e, por último, o aprendizado, com calma. A comunicação em cadência não é uma etapa da fila: ela acompanha todas as fases.',
      },
      {
        type: 'numeric',
        prompt: 'A migração tem 14 times. Depois da onda 1 (2 times) e da onda 2 (6 times), quantos times ainda faltam?',
        answer: 6,
        unit: 'times',
        explanation: '14 − 2 − 6 = 6 times na cauda. A cauda costuma ser a mais difícil, por isso precisa de atenção, pareamento e plano próprios.',
      },
      {
        type: 'aberta',
        context: [
          'São 22h10. O envio de e-mails de confirmação de compra está parado desde 21h30, depois de uma mudança na fila. 18 mil e-mails estão acumulados. A operação já reverteu a mudança às 22h00 e a fila está sendo reprocessada, mas ainda não se sabe quanto tempo levará. O cartão e o Pix não foram afetados.',
          'Você é comunicação do incidente e precisa mandar a atualização à diretoria. A próxima atualização será às 22h40.',
        ],
        prompt: 'Escreva a mensagem de status para a diretoria.',
        minChars: 280,
        placeholder: 'ATUALIZAÇÃO 22:10 (SEV2, e-mails)\nImpacto: …',
        rubric: [
          { criterion: 'Informa o impacto com número (18 mil e-mails, desde 21h30)' },
          { criterion: 'Delimita o que não foi afetado (cartão e Pix)' },
          { criterion: 'Separa o que se sabe do que ainda não se sabe (tempo de reprocessamento)' },
          { criterion: 'Diz o que está sendo feito (reversão concluída, reprocessamento)' },
          { criterion: 'Traz a hora da próxima atualização e não promete prazo de conclusão' },
        ],
        modelAnswer: [
          'ATUALIZAÇÃO 22:10 (SEV2, e-mails de confirmação). Impacto: desde 21h30, os e-mails de confirmação de compra não estão sendo enviados; há cerca de 18 mil acumulados. Cartão e Pix não foram afetados, e os pedidos continuam sendo processados normalmente.',
          'Sabemos: o problema começou com uma mudança na fila, que foi revertida às 22h00. Não sabemos ainda quanto tempo o reprocessamento levará. Estamos reprocessando a fila e vamos medir o ritmo. Próxima atualização às 22h40, com a estimativa de conclusão.',
        ],
        explanation: 'A mensagem tem impacto numérico, o que não foi afetado, fatos e incertezas separados, ação em curso e a hora da próxima atualização, sem promessa de prazo.',
      },
      {
        type: 'aberta',
        context: [
          'Você vai desligar o sistema antigo de relatórios em 90 dias e migrar 9 times para o novo. Três times responderam “não temos tempo”, e um deles diz que o novo sistema “não faz o relatório que a diretoria usa toda segunda”.',
        ],
        prompt: 'Escreva a mensagem para esses três times: o que você oferece, o que não muda e o que você precisa deles. Máx. 8 linhas.',
        minChars: 280,
        placeholder: 'Pessoal, entendi que… ',
        rubric: [
          { criterion: 'Reconhece o motivo declarado (falta de tempo, relatório que falta)' },
          { criterion: 'Oferece ajuda concreta (pareamento, script, ferramenta)' },
          { criterion: 'Diz a data de desligamento e o que acontece se nada mudar' },
          { criterion: 'Pede uma ação específica e pequena (uma conversa, um levantamento) com prazo' },
        ],
        modelAnswer: [
          'Pessoal, entendi que estão sem tempo e que o relatório de segunda é crítico. Quero tirar essas duas barreiras: uma pessoa da plataforma vai parear com vocês por 2 dias para fazer a migração, e o relatório de segunda entra na ferramenta nova antes da migração de vocês (combino a data assim que estimarmos).',
          'A data de desligamento do sistema antigo é 30/6 e não muda: depois disso, os relatórios antigos deixam de rodar. Preciso de duas coisas até sexta: 30 minutos de conversa com cada time para listar o que falta e a confirmação de uma semana em que o pareamento caiba. Se alguma dessas datas for impossível, me digam o motivo e achamos juntos uma alternativa.',
        ],
        explanation: 'A resposta reconhece as barreiras, reduz o custo com ajuda concreta, mantém a data e pede um passo pequeno e datado. Ameaçar sem oferecer ajuda leva a mais atraso.',
      },
      {
        type: 'cenario',
        prompt: 'A cauda da migração e a pergunta da VP',
        start: 'inicio',
        passPoints: 9,
        nodes: {
          inicio: {
            speaker: 'Mariana, VP de Engenharia',
            text: [
              'Faltam 8 semanas para o desligamento do sistema antigo. Mariana pergunta em reunião: “Você me garantiu que migrava tudo. Quantos times faltam e vai dar?”.',
            ],
            visual: {
              type: 'metrics',
              tiles: [
                { label: 'Times migrados', value: 10, unit: '/ 14', tone: 'warn' },
                { label: 'Semanas até desligar', value: 8, tone: 'warn' },
                { label: 'Em risco', value: 2, unit: 'times', tone: 'bad' },
              ],
            },
            choices: [
              { label: 'Garantir que vai dar, para manter a confiança dela enquanto você resolve os dois', next: 'fim-ruim', points: 0, feedback: 'Prometer o que você não sabe é a forma mais rápida de perder credibilidade quando os dois times atrasarem.' },
              { label: 'Mostrar o painel: 10 de 14, os 2 em risco e por quê, o que já fez e o que precisa', next: 'time', points: 3, feedback: 'Fatos, risco, ação e pedido claro. Mariana pode ajudar porque tem a imagem real.' },
              { label: 'Explicar que os 2 times atrasados não priorizaram, apesar dos vários avisos', next: 'time', points: 1, feedback: 'Pode até ser verdade, mas a migração é sua, e transferir a culpa não ajuda a decidir o que fazer.' },
            ],
          },
          time: {
            speaker: 'Rodrigo, lead do time atrasado',
            text: [
              'Rodrigo explica: o time dele não migrou porque tem um relatório de fechamento que a ferramenta não cobre, e a equipe está sobrecarregada com o fechamento do trimestre.',
            ],
            choices: [
              { label: 'Estender a ferramenta para o relatório e parear depois do fechamento, com data', next: 'cetico', points: 3, feedback: 'Você remove a barreira real (o relatório) e respeita o pico do time, mantendo uma data.' },
              { label: 'Lembrar que a data é inegociável e pedir que o time se organize para cumprir', next: 'cetico', points: 0, feedback: 'Impor sem remover a barreira gera atraso ou migração de má qualidade, e queima o vínculo com o time.' },
              { label: 'Dar ao time mais três meses, já que o fechamento do trimestre é prioridade', next: 'cetico', points: 1, feedback: 'Às vezes ceder é certo, mas decidir sozinho, sem avisar a VP e depois da data de desligamento, quebra a meta e a confiança.' },
            ],
          },
          cetico: {
            speaker: 'Juliano, colega sênior cético',
            text: [
              'Juliano, que conhece o sistema antigo, sugere: “Para o relatório do Rodrigo, melhor manter o sistema antigo ligado só para eles e seguir. Estender a ferramenta para um caso só vira gambiarra.”',
            ],
            choices: [
              { label: 'Ouvir o risco, mostrar que outros times usam o relatório e desenhar a extensão reutilizável', next: 'plano', points: 3, feedback: 'Você reconhece a preocupação, mostra que o caso não é único e transforma a extensão em algo reutilizável, sem abrir mão do desligamento.' },
              { label: 'Encerrar o assunto: o plano já foi combinado e reabrir agora atrasa tudo', next: 'plano', points: 1, feedback: 'Encerrar o assunto desperdiça uma boa objeção e deixa o Juliano como opositor.' },
              { label: 'Aceitar: manter o antigo ligado só para eles é mais barato que estender a ferramenta', next: 'fim-aviso', points: 0, feedback: 'Parece barato, mas sem desligamento a migração nunca termina e o custo de R$ 200 mil por mês continua.' },
            ],
          },
          plano: {
            speaker: 'Mariana, VP de Engenharia',
            text: ['Duas semanas depois, o plano está fechado. Mariana pergunta: “Como eu acompanho isso daqui para frente?”.'],
            choices: [
              { label: 'Painel semanal, aviso na hora se uma data mudar e revisão com ela a cada duas semanas', next: 'fim-bom', points: 3, feedback: 'Cadência e transparência evitam surpresa e mantêm o apoio dela até o desligamento.' },
              { label: 'Avisar sempre que houver um problema, para não ocupar a agenda dela à toa', next: 'fim-aviso', points: 1, feedback: 'Avisar só quando há problema deixa a VP sem visão e costuma atrasar a notícia ruim.' },
            ],
          },
          'fim-bom': {
            text: ['Os dois times migram e o sistema antigo é desligado na data fechada no plano.'],
            ending: { title: 'Migração concluída', text: 'Estado real mostrado, barreira do time tratada e VP informada em cadência.', tone: 'ok' },
          },
          'fim-aviso': {
            text: ['A migração termina, mas com atraso, com o sistema antigo ligado por mais tempo do que o previsto e a VP menos confiante.'],
            ending: { title: 'Concluiu, com custo', text: 'Faltou cadência de informação ou data firme de desligamento.', tone: 'warn' },
          },
          'fim-ruim': {
            text: ['Quando os dois times atrasam, a VP descobre que a garantia não tinha base e passa a questionar suas próximas promessas.'],
            ending: { title: 'Promessa sem base', text: 'Garantir o que não se sabe custa mais que o atraso em si.', tone: 'bad' },
          },
        },
        explanation: 'Mostre o estado real e o risco, remova a barreira concreta do time atrasado, aproveite a objeção do cético para desenhar algo reutilizável e mantenha a VP informada em cadência.',
      },
    ],
  },
};
