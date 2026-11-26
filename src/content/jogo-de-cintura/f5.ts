import type { FlowVisual, Phase, ScenarioChoice, TableVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Atalho para decisões de cenário. */
const ch = (label: string, next: string, points: number, feedback: string): ScenarioChoice => ({ label, next, points, feedback });

/** Interesses das partes numa decisão de migração (lição 1). */
const interessesFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  title: 'Migrar para a nova plataforma?',
  nodes: [
    { id: 'decisao', label: 'Decisão', kind: 'box', icon: 'scale', x: 50, y: 50 },
    { id: 'seguranca', label: 'Segurança', kind: 'user', icon: 'shield', x: 14, y: 22 },
    { id: 'produto', label: 'Produto', kind: 'user', icon: 'target', x: 86, y: 22 },
    { id: 'financeiro', label: 'Financeiro', kind: 'user', icon: 'wallet', x: 14, y: 78 },
    { id: 'time', label: 'Time técnico', kind: 'user', icon: 'users', x: 86, y: 78 },
  ],
  edges: [
    { from: 'seguranca', to: 'decisao' },
    { from: 'produto', to: 'decisao' },
    { from: 'financeiro', to: 'decisao' },
    { from: 'time', to: 'decisao' },
  ],
  ...over,
});

/** Mapa de pessoas numa decisão (lição 1). */
const mapaPessoas = (highlightRows?: number[]): TableVisual => ({
  type: 'table',
  columns: ['Pessoa', 'Papel', 'Interesse provável'],
  rows: [
    ['Diretora de produto', 'decide', 'entregar a feature antes da concorrência'],
    ['Tech lead', 'influencia', 'não herdar dívida ninguém paga'],
    ['Financeiro', 'influencia', 'custo previsível'],
    ['Time de suporte', 'afetado', 'menos chamados e menos incidentes'],
  ],
  highlightRows,
  caption: 'Quem decide, quem influencia e quem sofre o efeito.',
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'jogo-de-cintura-f5',
  title: 'Leitura de contexto e política saudável',
  summary: 'Entender quem decide, o que cada área precisa e como circular entre times sem jogos de poder.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'jc-ler-a-sala',
      title: 'Ler a sala: interesses × posições',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Por trás do "sim" e do "não" de cada pessoa há interesses. Descobri-los abre soluções que a discussão de posições não alcança.',
      objectives: [
        'Diferenciar posição (o que a pessoa diz) de interesse (o que ela precisa)',
        'Mapear quem decide, quem influencia e quem é afetado',
        'Fazer perguntas que revelam interesses sem interrogar',
        'Usar interesses para criar opções que atendam a mais de uma parte',
      ],
      steps: [
        {
          title: 'A reunião que não anda',
          kind: 'problema',
          body: [
            'Reunião de arquitetura. A diretora de produto diz: "**vamos migrar agora** para a nova plataforma." O tech lead responde: "**de jeito nenhum**, ainda não está pronta." Quinze minutos depois, os dois repetem a mesma frase com mais volume.',
            'Eles estão discutindo **posições**: sim e não. Enquanto ficarem nelas, o assunto não anda. Se você perguntar **por que cada um quer isso**, o cenário muda.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Diretora: vamos migrar agora.\nTech lead: de jeito nenhum.\nDiretora: temos que migrar!\nTech lead: não está pronta!',
            highlight: [1, 2],
            note: 'Posição contra posição: ninguém escuta.',
          },
        },
        {
          title: 'Posição × interesse',
          kind: 'conceito',
          body: [
            'A **posição** é o que a pessoa diz que quer ("migrar já"). O **interesse** é a necessidade que sustenta a posição ("preciso lançar antes da concorrência"). Várias posições diferentes podem atender ao mesmo interesse.',
            'Como o interesse costuma ficar escondido, vale perguntar com curiosidade: **"o que isso resolve para você?"**',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Posições se enfrentam; interesses se combinam. Descobrir o interesse costuma abrir uma terceira opção.' },
          visual: {
            type: 'compare',
            left: { title: 'Posição (o que diz)', tone: 'coral', points: ['"Migra agora."', '"De jeito nenhum."', 'Só dá para ganhar ou perder'] },
            right: { title: 'Interesse (o que precisa)', tone: 'green', points: ['Lançar antes da concorrência', 'Não herdar um sistema instável', 'Dá para atender os dois'] },
          },
        },
        {
          title: 'O mapa de interesses',
          kind: 'exemplo',
          body: [
            'Na mesma reunião, há mais gente com interesse próprio: a **segurança** teme uma plataforma nova sem revisão; o **financeiro** quer custo previsível; o **time técnico** teme ser culpado se falhar.',
            'Quando você desenha o mapa, o conflito deixa de ser "dois contra dois" e vira **um problema com várias necessidades**, que cabe resolver juntos.',
          ],
          visual: interessesFlow({
            activeNodes: ['produto', 'time', 'decisao'],
            activeEdges: ['produto>decisao', 'time>decisao'],
            badges: [
              { node: 'produto', text: 'lançar logo', tone: 'warn' },
              { node: 'time', text: 'estabilidade', tone: 'info' },
            ],
          }),
        },
        {
          title: 'Quem decide, quem influencia',
          kind: 'conceito',
          body: [
            'Antes de falar, saiba **quem decide**, **quem influencia** e **quem sofre o efeito**. Quem decide pode não ser quem fala mais; quem influencia às vezes está calado. E quem sofre o efeito costuma nem estar na sala.',
            'Isso não é manipular, é **endereçar a conversa às pessoas certas** e lembrar de quem não está lá (suporte, clientes, outros times).',
          ],
          visual: mapaPessoas([0]),
        },
        {
          title: 'Perguntas que revelam',
          kind: 'conceito',
          body: [
            'Para descobrir interesses sem interrogar, use perguntas **abertas e curiosas**: "o que te preocupa nessa data?", "o que seria um bom resultado para você?", "o que acontece se não migrarmos agora?".',
            'Ouça com atenção ao que a pessoa **enfatiza e repete**: é onde está o interesse. E repita o que entendeu antes de propor ("então o que mais pesa para você é...").',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'Revela'],
            rows: [
              ['O que te preocupa nessa data?', 'o medo por trás da posição'],
              ['O que seria um bom resultado?', 'o objetivo real'],
              ['O que acontece se não fizermos?', 'o custo percebido'],
              ['Quem mais é afetado?', 'interessados ocultos'],
            ],
            highlightRows: [0, 1],
          },
        },
        {
          title: 'Monte o mapa',
          kind: 'pratica',
          body: ['Treine com o caso: a diretora quer migrar já; o tech lead diz que não. Descubra interesses e proponha uma opção que atenda aos dois.'],
          visual: interessesFlow({ activeNodes: ['produto', 'time', 'decisao'] }),
          check: {
            type: 'aberta',
            context: ['A diretora de produto quer migrar para a nova plataforma neste trimestre. O tech lead diz que a plataforma não está pronta. Você participa da reunião como engenheira.'],
            prompt: 'Escreva (1) o interesse provável de cada um, (2) duas perguntas que você faria e (3) uma opção que atenda aos dois.',
            placeholder: 'Diretora: precisa de... Tech lead: precisa de...',
            minChars: 220,
            rubric: [
              { criterion: 'Nomeia um interesse provável de cada lado, distinto da posição', hint: 'Ex.: "lançar antes da concorrência" e "evitar instabilidade".' },
              { criterion: 'Escreve pelo menos duas perguntas abertas e sem acusação' },
              { criterion: 'Propõe uma opção que atenda aos dois interesses', hint: 'Ex.: migrar um módulo piloto.' },
              { criterion: 'Inclui um critério ou prazo para a decisão seguinte' },
            ],
            modelAnswer: [
              'Interesses prováveis: a diretora precisa lançar antes da concorrência e mostrar resultado no trimestre; o tech lead precisa evitar instabilidade e não herdar um sistema que ninguém sabe sustentar.',
              'Perguntas: "O que seria um bom resultado para o lançamento deste trimestre?" e "O que, especificamente, ainda falta na plataforma para você se sentir seguro?". Opção: migrar um módulo piloto pequeno (que dê algo para mostrar) e decidir sobre o resto em 4 semanas com base em métricas de estabilidade.',
            ],
            explanation: 'Interesses diferentes de posições, perguntas curiosas e uma opção intermediária com critério mostram a leitura de contexto em ação.',
          },
        },
        {
          title: 'Sinais da sala',
          kind: 'conceito',
          body: [
            'Além do que as pessoas dizem, **observe**: quem fica calado quando um tema surge, quem olha para quem antes de responder, quem muda de assunto, quem concorda rápido demais. Silêncio muitas vezes é discordância sem coragem.',
            'Não precisa de leitura de mente: **pergunte baixinho depois** ("você ficou quieto na parte da migração, o que pensa?"). Ler a sala é a mistura de observar e confirmar.',
          ],
          visual: {
            type: 'table',
            columns: ['Sinal', 'Pode significar', 'O que fazer'],
            rows: [
              ['silêncio de quem é afetado', 'discorda sem espaço', 'perguntar em particular'],
              ['concordância rápida demais', 'não quer conflito', 'pedir o contraponto'],
              ['todos olham para a diretora', 'a decisão é dela', 'dirigir a proposta a ela'],
              ['mudança de assunto', 'tema sensível', 'retomar em 1:1'],
            ],
            highlightRows: [0],
          },
          check: {
            type: 'mcq',
            prompt: 'Duas pessoas discutem "migrar já" × "nunca". Qual a melhor intervenção?',
            options: [
              'Dizer qual lado está certo para encerrar logo a discussão',
              'Mudar de assunto e voltar ao tema em outra reunião',
              'Pôr em votação na hora, sem mais discussão',
              'Perguntar o que a posição de cada uma resolve e juntar as necessidades',
            ],
            answer: 3,
            explanation: 'Perguntar pelo que a posição resolve revela interesses, e opções que atendem a ambos saem daí. As outras opções evitam o conflito ou impõem um lado.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Posição é o que a pessoa diz; interesse é o que ela precisa. Pergunte com curiosidade, mapeie quem decide e quem é afetado e observe os sinais.',
            'Com os interesses na mesa, é possível desenhar opções que atendam a mais de uma parte, em vez de forçar vitória de um lado.',
          ],
          callout: { label: 'LEVE', text: 'Antes de discordar, descubra o que a outra pessoa está protegendo. Costuma ser algo que você também valoriza.' },
          visual: mapaPessoas([0, 1]),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'jc-timing-canal-tom',
      title: 'Timing, canal e tom: a mesma mensagem em três lugares',
      minutes: 10,
      level: 'Intermediário',
      summary: 'O que você diz importa, mas onde, quando e como você diz muda o resultado.',
      objectives: [
        'Escolher o canal (chat, reunião, 1:1) conforme o assunto',
        'Escolher o momento certo para uma conversa delicada',
        'Ajustar o tom sem mudar a mensagem',
        'Reescrever a mesma mensagem para dois canais diferentes',
      ],
      steps: [
        {
          title: 'A falha no design do sênior',
          kind: 'problema',
          body: [
            'Você percebe um problema no design que a arquiteta sênior apresentou: o fluxo de pagamentos pode **cobrar duas vezes** em caso de timeout. Você tem razão e quer avisar.',
            'Mas **onde** dizer? No canal geral, na reunião de revisão com 15 pessoas, ou numa conversa direta? A mesma frase tem efeitos muito diferentes em cada lugar.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'voce', label: 'Você', kind: 'user', x: 12, y: 50 },
              { id: 'chat', label: 'Chat do time', kind: 'box', icon: 'message-square', x: 62, y: 20 },
              { id: 'reuniao', label: 'Reunião', kind: 'box', icon: 'users', x: 62, y: 50 },
              { id: 'um', label: '1:1', kind: 'box', icon: 'user', x: 62, y: 80 },
            ],
            edges: [
              { from: 'voce', to: 'chat' },
              { from: 'voce', to: 'reuniao' },
              { from: 'voce', to: 'um' },
            ],
            activeNodes: ['voce'],
          },
        },
        {
          title: 'Cada canal tem uma função',
          kind: 'conceito',
          body: [
            'O **chat** serve para o que é rápido, factual e pode esperar resposta. A **reunião** serve para decidir em grupo e debater com várias vozes. O **1:1** serve para o que é delicado, pessoal ou pode ferir o ego.',
            'Um erro comum: usar o chat para o que precisa de tom (e o chat esconde o tom) ou levar à reunião algo que a pessoa merecia saber antes.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Quanto mais delicado ou emocional o assunto, mais perto e mais privado deve ser o canal.' },
          visual: {
            type: 'table',
            columns: ['Canal', 'Bom para', 'Evite para'],
            rows: [
              ['Chat', 'fatos, links, avisos', 'críticas, assuntos emocionais'],
              ['Reunião', 'decisão em grupo, debate', 'surpresa a alguém na frente de todos'],
              ['1:1', 'feedback, alinhar antes, assunto delicado', 'decisões que o time inteiro precisa ver'],
              ['Documento', 'registro e propostas', 'urgências'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'A mesma mensagem, três versões',
          kind: 'exemplo',
          body: [
            'No **chat**, a mensagem fica curta e factual, com um link. Na **reunião**, você apresenta como pergunta, deixando espaço para ela responder. No **1:1**, você pode ser mais direto e acolhedor, ouvindo antes.',
            'O conteúdo é o mesmo (risco de cobrança dupla). O que muda é o jeito de entregar.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'CHAT: "Marina, reparei que se o pagamento der\ntimeout o fluxo pode cobrar 2x. Segue o caso. Conseguimos olhar?"\n\nREUNIÃO: "Tenho uma dúvida sobre o timeout no\npagamento: como evitamos cobrança duplicada?"\n\n1:1: "Marina, li seu design com cuidado e achei bom.\nUma coisa me preocupou: o timeout. Posso mostrar?"',
            highlight: [2, 5, 8],
          },
        },
        {
          title: 'Timing',
          kind: 'conceito',
          body: [
            'Quando falar importa quase tanto quanto como. Evite o **momento errado**: logo antes de uma apresentação importante, depois de um incidente cansativo, sexta às 18h, ou quando a pessoa está claramente sobrecarregada.',
            'Para temas delicados, **antes** costuma ser melhor que **depois**: avisar um dia antes da reunião dá chance de ajuste, em vez de expor a pessoa na frente de todos.',
          ],
          visual: {
            type: 'timeline',
            unit: 'dias',
            lanes: [
              { label: 'Ideal', segments: [{ start: 0, end: 1, label: '1:1 antes', tone: 'green' }, { start: 1, end: 2, label: 'reunião com ajuste', tone: 'green' }] },
              { label: 'Ruim', segments: [{ start: 1, end: 2, label: 'surpresa na reunião', tone: 'coral' }] },
            ],
            total: 2,
          },
        },
        {
          title: 'Tom',
          kind: 'conceito',
          body: [
            'O tom diz se você está **somando** ou **atacando**. Perguntas ("como evitamos X?") convidam; afirmações absolutas ("isso está errado") provocam defesa. Fale de **fatos e riscos**, não de **pessoas**.',
            'No texto, o tom some: ironia, caixa-alta e pontos finais secos soam mais duros do que pretendido. Releia a mensagem como se fosse você, de mau humor, recebendo.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Tom que acusa', tone: 'coral', points: ['"Isso está errado."', '"Você não pensou no timeout."', 'Defesa quase certa'] },
            right: { title: 'Tom que soma', tone: 'green', points: ['"Como evitamos cobrança dupla no timeout?"', '"Fiquei com uma dúvida."', 'Conversa em vez de disputa'] },
          },
        },
        {
          title: 'Reescreva para dois canais',
          kind: 'pratica',
          body: ['Pegue a mesma preocupação e escreva a mensagem para dois canais, mudando o jeito, não o conteúdo.'],
          visual: {
            type: 'table',
            columns: ['Canal', 'Jeito certo'],
            rows: [
              ['Chat', 'curto, factual, com caso'],
              ['1:1', 'acolhedor, ouvindo antes'],
            ],
          },
          check: {
            type: 'aberta',
            context: ['Você percebeu que o design de pagamentos da arquiteta sênior pode cobrar em duplicidade se houver timeout.'],
            prompt: 'Escreva a mensagem para (a) o chat do time e (b) uma conversa 1:1 com ela. Mesma preocupação, jeitos diferentes.',
            placeholder: 'Chat: ...\n1:1: ...',
            minChars: 220,
            rubric: [
              { criterion: 'Escreve duas versões distintas, uma para cada canal' },
              { criterion: 'Nomeia o risco concreto (cobrança em duplicidade no timeout) nas duas' },
              { criterion: 'Usa tom de pergunta ou curiosidade, sem acusar' },
              { criterion: 'A versão do 1:1 reconhece algo positivo ou abre espaço para ela responder' },
            ],
            modelAnswer: [
              'Chat: "Marina, ao ler o design de pagamentos, fiquei com uma dúvida sobre o timeout: se a resposta demorar, o fluxo pode cobrar 2x? Anexei o caso. Conseguimos olhar juntos hoje?"',
              '1:1: "Marina, li seu design com atenção e gostei da separação dos serviços. Uma coisa me preocupou: no timeout do gateway, o retry pode gerar cobrança em duplicidade. Queria te mostrar o caso e ouvir como você vê. Tem 10 minutos?"',
            ],
            explanation: 'O risco é o mesmo, mas o chat é curto e factual; o 1:1 acolhe, reconhece o que está bom e abre espaço para a resposta.',
          },
        },
        {
          title: 'Antes de enviar',
          kind: 'conceito',
          body: [
            'Um mini-checklist antes de falar algo delicado: **(1)** isso precisa ser dito agora? **(2)** estou no canal certo? **(3)** como esta pessoa vai receber? **(4)** o que eu quero que aconteça depois?',
            'E vale uma regra de ouro: **elogie em público, corrija em privado**. Quando a correção não for possível em privado (risco urgente), aborde o fato, não a pessoa.',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta antes de falar', 'Se a resposta for "não"'],
            rows: [
              ['Precisa ser dito agora?', 'espere um momento melhor'],
              ['É o canal certo?', 'mude para 1:1 ou documento'],
              ['A pessoa vai conseguir ouvir?', 'adie ou prepare melhor'],
              ['Sei o que quero que aconteça?', 'defina o objetivo antes'],
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Você descobriu um erro no trabalho de um colega, sem urgência. Qual é a melhor abordagem?',
            options: [
              'Apontar na reunião geral, para todo mundo aprender com o erro',
              'Conversar em particular, com fatos e curiosidade, antes da reunião',
              'Mandar uma mensagem seca no canal do time com o print do erro',
              'Esperar que alguém mais perceba e fale com a pessoa',
            ],
            answer: 1,
            explanation: 'Sem urgência, o 1:1 antes da reunião preserva a pessoa e a relação, e dá chance de ajuste. Expor na frente de todos gera defesa e ressentimento.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Chat para fatos, reunião para decisões, 1:1 para o delicado. Escolha o momento (antes costuma ser melhor que depois) e cuide do tom: perguntas somam, afirmações absolutas atacam.',
            'Releia antes de enviar, e lembre: elogie em público e corrija em privado.',
          ],
          callout: { label: 'LEVE', text: 'A mesma mensagem pode abrir uma conversa ou uma briga. Quem decide é o canal, o momento e o tom.' },
          visual: {
            type: 'table',
            columns: ['Canal', 'Quando', 'Tom'],
            rows: [['Chat', 'fato rápido', 'curto e factual'], ['Reunião', 'decisão em grupo', 'pergunta que soma'], ['1:1', 'assunto delicado', 'acolhedor, ouvindo antes']],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'jc-politica-saudavel',
      title: 'Política saudável: crédito, aliados e limites',
      minutes: 11,
      level: 'Avançado',
      summary: 'Política saudável é construir confiança e visibilidade com honestidade. Passou de manipular, mentir ou prejudicar alguém, vira problema.',
      objectives: [
        'Distinguir política saudável de política tóxica',
        'Dar crédito de forma específica e pública',
        'Construir aliados oferecendo ajuda e informação cedo',
        'Reconhecer onde a "malandragem" cruza a linha ética',
      ],
      steps: [
        {
          title: 'O crédito que sumiu',
          kind: 'problema',
          body: [
            'Na reunião de resultados, o gerente elogia o ótimo desempenho do novo cache. O colega ao lado, Rafa, sorri e diz "foi um trabalho nosso". Mas foi a **Júlia** quem passou três semanas nele. Ela está calada, com o rosto sério.',
            'Política existe em qualquer lugar onde há mais de uma pessoa, e cada um escolhe como a pratica. Dá para ser **saudável**, e dá para ser tóxico.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Gerente: ótimo trabalho com o cache!\nRafa: foi trabalho nosso.\nJúlia: ...',
            highlight: [2, 3],
            note: 'Júlia fez, Rafa levou o crédito. E agora?',
          },
        },
        {
          title: 'Política saudável × tóxica',
          kind: 'conceito',
          body: [
            '**Política saudável** é construir relações, ganhar confiança e visibilidade pelo que você entrega, e ajudar boas ideias a avançar. **Política tóxica** é manipular informação, prejudicar alguém, mentir ou ficar com mérito alheio.',
            'Teste simples: **você ficaria à vontade se a outra pessoa visse exatamente o que você está fazendo?** Se sim, é saudável. Se não, é sinal de alerta.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O teste da transparência: se você teria vergonha de a outra pessoa ver o que está fazendo, não faça.' },
          visual: {
            type: 'compare',
            left: { title: 'Política saudável', tone: 'green', points: ['Dar crédito a quem fez', 'Pré-alinhar sem manipular', 'Ajudar e pedir ajuda', 'Falar de frente'] },
            right: { title: 'Política tóxica', tone: 'coral', points: ['Levar mérito dos outros', 'Esconder informação para ganhar vantagem', 'Fofocar e jogar culpa', 'Falar pelas costas'] },
          },
        },
        {
          title: 'Dar crédito',
          kind: 'conceito',
          body: [
            'Dar crédito é a ferramenta política **mais barata e mais poderosa**. Seja **específico** ("a Júlia identificou o gargalo e escreveu o cache") e **público** (na reunião, no canal, no documento). Quem é reconhecido tende a retribuir.',
            'Se o crédito for tirado de alguém, **corrija com elegância**: "só complementando, a Júlia foi quem desenhou e implementou esse cache".',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Vago: "A equipe foi muito bem."\n\nEspecífico: "A Júlia achou o gargalo nas consultas\ne implementou o cache. Reduziu o p95 de 900 para 200 ms."\n\nCorrigindo com elegância: "Só complementando: foi a Júlia\nquem desenhou e implementou. Ótimo trabalho, Júlia!"',
            highlight: [3, 4, 6, 7],
          },
        },
        {
          title: 'Construir aliados',
          kind: 'conceito',
          body: [
            'Aliados não se constroem com favores calculados, e sim com **confiança**: ajudar quando pode, **informar cedo** (ninguém gosta de surpresa), cumprir o que promete e **dar o mesmo respeito** ao estagiário e ao diretor.',
            'Pré-alinhar uma proposta com quem será afetado **não é manipulação**: é respeito. A diferença é a transparência: você diz o que pretende propor e ouve de verdade.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'voce', label: 'Você', kind: 'user', x: 50, y: 50 },
              { id: 'colega', label: 'Colega de time', kind: 'user', x: 14, y: 24 },
              { id: 'produto', label: 'Produto', kind: 'user', x: 86, y: 24 },
              { id: 'suporte', label: 'Suporte', kind: 'user', x: 14, y: 78 },
              { id: 'lider', label: 'Liderança', kind: 'user', x: 86, y: 78 },
            ],
            edges: [
              { from: 'voce', to: 'colega', label: 'crédito', undirected: true },
              { from: 'voce', to: 'produto', label: 'aviso cedo', undirected: true },
              { from: 'voce', to: 'suporte', label: 'ajuda', undirected: true },
              { from: 'voce', to: 'lider', label: 'visibilidade', undirected: true },
            ],
            activeNodes: ['voce'],
          },
        },
        {
          title: 'Onde a malandragem vira problema',
          kind: 'conceito',
          body: [
            '"Malandragem" no bom sentido é jogo de cintura: escolher o momento, enquadrar bem uma proposta, pré-alinhar. Vira problema quando **omite o que o outro precisa saber**, **manipula**, **mente**, **joga a culpa em alguém** ou **vaza uma conversa privada**.',
            'Os limites também protegem **você**: quem ganha reputação de jogar sujo perde aliados, e a confiança, uma vez perdida, volta devagar.',
          ],
          callout: { label: 'REPARE', text: 'Se você precisa esconder do outro para a estratégia funcionar, já cruzou a linha.' },
          visual: {
            type: 'table',
            columns: ['Prática', 'Saudável?', 'Por quê'],
            rows: [
              ['Pré-alinhar uma proposta com quem será afetado', 'sim', 'respeito e transparência'],
              ['Escolher o melhor momento para falar', 'sim', 'cuidado com o ouvinte'],
              ['Omitir um risco para o projeto ser aprovado', 'não', 'engana quem decide'],
              ['Culpar outro time pelo atraso sem dados', 'não', 'injusto e destrói confiança'],
              ['Vazar o que o colega disse em confiança', 'não', 'quebra de confiança'],
            ],
            highlightRows: [2, 3, 4],
          },
          check: {
            type: 'multi',
            prompt: 'Quais destas práticas são política saudável?',
            options: [
              'Citar publicamente quem fez o trabalho',
              'Pré-alinhar a proposta com quem será afetado, dizendo o que pretende',
              'Avisar cedo quando um prazo vai escorregar',
              'Esconder um risco para que o projeto seja aprovado',
            ],
            answers: [0, 1, 2],
            explanation: 'Dar crédito, pré-alinhar com transparência e avisar cedo constroem confiança. Esconder risco engana quem decide e é problema ético.',
          },
        },
        {
          title: 'Corrija com elegância',
          kind: 'pratica',
          body: ['Pratique: na reunião, o Rafa levou o mérito do cache que a Júlia fez. Escreva o que você diria.'],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Gerente: ótimo trabalho com o cache!\nRafa: foi trabalho nosso.\nVocê: ...',
            highlight: [3],
          },
          check: {
            type: 'aberta',
            context: ['Na reunião, o gerente elogia o cache e o Rafa diz "foi trabalho nosso". Foi a Júlia quem fez, em três semanas, e você sabe disso.'],
            prompt: 'Escreva o que você diria na hora para corrigir com elegância, sem humilhar o Rafa, e o que você diria à Júlia depois.',
            placeholder: 'Na reunião: ...\nPara a Júlia: ...',
            minChars: 180,
            rubric: [
              { criterion: 'Corrige na hora, ainda na reunião, dando o mérito à Júlia' },
              { criterion: 'Mantém tom cordial, sem acusar o Rafa' },
              { criterion: 'Descreve algo concreto que a Júlia fez ou o resultado' },
              { criterion: 'Inclui uma mensagem à Júlia ou oferece apoio a ela' },
            ],
            modelAnswer: [
              'Na reunião: "Só complementando: a Júlia foi quem achou o gargalo e implementou o cache. Reduziu o p95 de 900 para 200 ms. Parabéns, Júlia!"',
              'Depois, para a Júlia: "Quis reforçar seu trabalho na reunião porque você merece o reconhecimento. Se quiser, posso te ajudar a registrar isso na sua avaliação." E, se achar necessário, conversaria depois com o Rafa em 1:1, sem acusação.',
            ],
            explanation: 'Correção rápida e específica, sem atacar o Rafa. A conversa com a Júlia fecha o ciclo e a conversa com o Rafa, se necessária, acontece em particular.',
          },
        },
        {
          title: 'Ética e limites',
          kind: 'conceito',
          body: [
            'Pergunte-se: **isso prejudica alguém sem que a pessoa saiba?** **Isso engana quem decide?** **Eu me sentiria à vontade se saísse publicado?** Se alguma resposta incomoda, repense.',
            'E um último limite: se alguém lhe pede para **mentir, esconder um problema de segurança ou fraudar um número**, a resposta é um "não" claro. Política saudável nunca exige abrir mão da honestidade.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Pode', tone: 'green', points: ['Escolher o momento e o canal', 'Pré-alinhar com transparência', 'Dar visibilidade ao trabalho de todos', 'Dizer "discordo" de frente'] },
            right: { title: 'Não pode', tone: 'coral', points: ['Mentir ou omitir risco relevante', 'Culpar sem dados', 'Vazar conversa privada', 'Fraudar números ou resultados'] },
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Política saudável: dar crédito específico e público, construir confiança, avisar cedo e pré-alinhar com transparência.',
            'Passa a ser problema quando engana quem decide, prejudica alguém ou pede que você minta. Use o teste da transparência.',
          ],
          callout: { label: 'LEVE', text: 'Reputação é o seu maior ativo político. Cuide dela como cuida do seu código.' },
          visual: {
            type: 'table',
            columns: ['Faça', 'Evite'],
            rows: [
              ['dar crédito específico', 'levar mérito alheio'],
              ['avisar cedo', 'surpreender'],
              ['discordar de frente', 'falar pelas costas'],
              ['dizer o risco', 'omitir para ganhar'],
            ],
          },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: contexto e política saudável',
    intro: 'Interesses, canais, crédito e limites éticos: o que fazer quando a situação é humana e a regra não está escrita.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual destas frases descreve um INTERESSE, e não uma posição?',
        options: [
          '"Preciso lançar antes da concorrência para fechar o trimestre."',
          '"Vamos migrar já para a nova plataforma, sem esperar."',
          '"Não vamos usar essa plataforma de jeito nenhum."',
          '"Quero a solução A, e não a B que o time sugeriu."',
        ],
        answer: 0,
        explanation: 'Interesse é a necessidade por trás: lançar antes da concorrência. As outras são posições (o que a pessoa quer que seja feito).',
      },
      {
        type: 'multi',
        prompt: 'Quais perguntas ajudam a revelar interesses numa discussão travada?',
        options: [
          '"O que isso resolve para você?"',
          '"Por que você é tão teimoso?"',
          '"O que seria um bom resultado para você?"',
          '"O que te preocupa nessa data?"',
        ],
        answers: [0, 2, 3],
        explanation: 'Perguntas abertas e curiosas revelam necessidades. A pergunta que ataca a pessoa fecha a conversa.',
      },
      {
        type: 'order',
        prompt: 'Ordene os passos para levar uma preocupação delicada sobre o trabalho de uma colega.',
        items: [
          'Confirmar que o assunto precisa ser dito',
          'Escolher o canal (1:1 antes da reunião) e preparar fato, impacto e pergunta',
          'Falar com tom de curiosidade e ouvir a resposta',
          'Combinar o próximo passo',
        ],
        explanation: 'Primeiro decida se é necessário; depois escolha o canal e prepare o conteúdo; fale com o tom certo e ouça; e feche com um combinado concreto.',
      },
      {
        type: 'mcq',
        prompt: 'Para um feedback delicado sobre uma falha de design, qual canal é o melhor ponto de partida?',
        options: [
          'Mensagem no chat geral do time',
          'Conversa 1:1, antes da reunião de revisão',
          'Comentário na reunião com 15 pessoas',
          'E-mail para o diretor, com cópia para ela',
        ],
        answer: 1,
        explanation: 'O 1:1 antes da reunião preserva a pessoa e permite ajustes. Os canais públicos expõem e geram defesa.',
      },
      {
        type: 'mcq',
        prompt: 'O que distingue "pré-alinhar" uma proposta de "manipular"?',
        options: [
          'Nada: no fundo, são a mesma coisa com nomes diferentes',
          'Manipular é só a versão mais rápida de pré-alinhar',
          'Pré-alinhar é transparente: você diz o que vai propor e ouve de verdade',
          'Pré-alinhar só vale quando a conversa é com seniores',
        ],
        answer: 2,
        explanation: 'A transparência e a escuta real separam respeito de manipulação. Se a estratégia depende de esconder algo de quem será afetado, já passou da linha.',
      },
      {
        type: 'aberta',
        context: ['A diretora quer lançar uma feature neste trimestre. O tech lead diz que ela não deve ser lançada antes de resolver uma dívida técnica no módulo de pagamentos.'],
        prompt: 'Escreva os interesses prováveis de cada um, duas perguntas que você faria e uma opção que atenda aos dois.',
        placeholder: 'Diretora precisa de... Tech lead precisa de...',
        minChars: 220,
        rubric: [
          { criterion: 'Nomeia interesses distintos das posições para cada lado' },
          { criterion: 'Escreve duas perguntas abertas e sem acusação' },
          { criterion: 'Propõe uma opção que atenda aos dois interesses' },
          { criterion: 'Inclui critério ou prazo para decidir o restante' },
        ],
        modelAnswer: [
          'A diretora precisa mostrar resultado e chegar antes da concorrência no trimestre. O tech lead precisa evitar um incidente em pagamentos e não herdar uma dívida que fique crítica.',
          'Perguntas: "O que seria um bom resultado do lançamento no trimestre?" e "O que, no módulo de pagamentos, mais te preocupa se lançarmos antes?". Opção: lançar a feature sem tocar em pagamentos (escopo reduzido) e reservar a primeira sprint seguinte para a dívida, com meta de risco medida.',
        ],
        explanation: 'Leitura de interesses, perguntas curiosas e uma opção intermediária com critério mostram a política saudável em ação.',
      },
      {
        type: 'aberta',
        context: ['Você percebeu que o design de pagamentos da arquiteta sênior pode cobrar em duplicidade num timeout.'],
        prompt: 'Escreva a mensagem para o chat do time e a fala que você usaria em um 1:1 com ela. Mesma preocupação, jeitos diferentes.',
        placeholder: 'Chat: ...\n1:1: ...',
        minChars: 220,
        rubric: [
          { criterion: 'Escreve duas versões distintas para canais diferentes' },
          { criterion: 'Nomeia o risco concreto nas duas' },
          { criterion: 'Usa tom de pergunta ou curiosidade' },
          { criterion: 'A versão 1:1 abre espaço para a resposta dela' },
        ],
        modelAnswer: [
          'Chat: "Marina, fiquei com uma dúvida sobre o design: se o gateway der timeout, o retry pode cobrar 2x? Anexei o caso. Conseguimos olhar hoje?"',
          '1:1: "Marina, li seu design com cuidado e gostei da separação. Uma coisa me preocupa: no timeout, o retry pode gerar cobrança dupla. Queria te mostrar e ouvir como você vê. Tem 10 minutos?"',
        ],
        explanation: 'O risco é o mesmo, mas o chat é curto e factual; o 1:1 reconhece o que está bom e abre a conversa.',
      },
      {
        type: 'cenario',
        prompt: 'Dois diretores, uma migração',
        start: 'reuniao',
        passPoints: 8,
        nodes: {
          reuniao: {
            speaker: 'Diretor',
            text: ['Reunião de arquitetura. O diretor de produto: "Vamos migrar já!" A diretora de segurança: "Só se passar pela minha revisão." Os dois se encaram. Você está na sala.'],
            visual: {
              type: 'flow',
              nodes: [
                { id: 'prod', label: 'Produto', kind: 'user', x: 14, y: 50 },
                { id: 'dec', label: 'Migração', kind: 'box', icon: 'scale', x: 50, y: 50 },
                { id: 'seg', label: 'Segurança', kind: 'user', x: 86, y: 50 },
              ],
              edges: [{ from: 'prod', to: 'dec', label: 'já!' }, { from: 'seg', to: 'dec', label: 'só se revisar' }],
            },
            choices: [
              ch('Apoiar quem tem o cargo maior, para encerrar logo a briga', 'fim-ruim', 0, 'Alinhar-se por hierarquia, sem entender o conflito, joga fora a chance de uma solução melhor e queima a outra parte.'),
              ch('Ficar em silêncio e esperar que os dois se resolvam', 'interesses-fraco', 1, 'Evita o risco pessoal, mas o conflito segue e você perdeu a oportunidade de ajudar.'),
              ch('Perguntar aos dois: "O que cada um precisa garantir com isso?"', 'interesses', 3, 'Você troca posições por interesses e tira os dois do cabo de guerra.'),
            ],
          },
          'interesses-fraco': {
            text: ['O silêncio dura. Alguém sugere adiar a decisão para a próxima semana, sem nada combinado.'],
            choices: [
              ch('Concordar em adiar para a semana que vem, sem mais perguntas', 'fim-medio', 0, 'Adiar sem entender os interesses só empurra o impasse.'),
              ch('Intervir: "Posso perguntar o que cada um precisa proteger?"', 'interesses', 1, 'Retomar a iniciativa muda o rumo da reunião. Teria sido melhor fazer a pergunta antes de o silêncio virar proposta de adiar.'),
            ],
          },
          interesses: {
            speaker: 'Diretor',
            text: ['O diretor de produto: "Preciso lançar a feature antes do evento de março." A diretora de segurança: "Preciso de revisão porque a plataforma nova trata dados de pagamento."'],
            choices: [
              ch('Sugerir pular a revisão de segurança só dessa vez, pelo prazo', 'fim-ruim', 0, 'Sacrificar segurança para agradar o prazo é perigoso e antiético quando há dados de pagamento.'),
              ch('"E se migrarmos antes um módulo sem pagamento, com revisão em paralelo?"', 'opcao', 3, 'A opção atende aos dois interesses: entrega a tempo e protege os dados sensíveis.'),
              ch('Propor uma votação na hora, para resolver logo e seguir', 'fim-medio', 1, 'Votar sem opções criativas deixa um lado derrotado e o conflito vivo.'),
            ],
          },
          opcao: {
            speaker: 'Diretor',
            text: ['Os dois parecem receptivos. O diretor pergunta: "E o resto da migração?"'],
            choices: [
              ch('Marcar revisão em 4 semanas, com critérios definidos hoje', 'fim-bom', 3, 'Critérios e prazo transformam a promessa em compromisso mensurável e reduzem novas brigas.'),
              ch('Deixar o resto em aberto: "depois a gente vê"', 'fim-medio', 1, 'Sem critério nem prazo, a briga volta na próxima reunião.'),
            ],
          },
          'fim-bom': { text: ['O módulo piloto sai antes do evento, a revisão de segurança corre em paralelo e a decisão do resto fica com critérios claros.'], ending: { title: 'Interesses atendidos', tone: 'ok', text: 'Você descobriu o que cada um protegia e criou uma opção que atende a todos, com critérios para o próximo passo.' } },
          'fim-medio': { text: ['A reunião termina sem um acordo completo. O tema volta na próxima semana.'], ending: { title: 'Impasse adiado', tone: 'warn', text: 'Faltou transformar interesses em opções ou critérios.' } },
          'fim-ruim': { text: ['Um dos lados sai derrotado ou a segurança é sacrificada. Meses depois, o custo aparece.'], ending: { title: 'Alinhar-se ao poder, não ao problema', tone: 'bad', text: 'Escolher lado por hierarquia ou sacrificar segurança resolveu a reunião, não o problema.' } },
        },
        explanation: 'Perguntar pelos interesses, propor uma opção que atenda a todos e fechar com critérios e prazo é a leitura de contexto em ação.',
      },
      {
        type: 'cenario',
        prompt: 'O atraso e a tentação da culpa',
        start: 'atraso',
        passPoints: 9,
        nodes: {
          atraso: {
            speaker: 'Colega estressado',
            text: ['Seu projeto atrasou uma semana, em parte porque seu time subestimou a integração, e em parte porque o time de dados entregou uma API com atraso. Um colega sugere: "Na reunião, diz que foi tudo culpa do time de dados, e a gente fica bem."'],
            choices: [
              ch('Aceitar, afinal o atraso do time de dados é real', 'fim-ruim', 0, 'A culpa total é injusta e omite a parte do seu time. Quando vier à tona, você perde confiança com todos.'),
              ch('Recusar e propor contar o que atrasou de cada lado, com um plano', 'verdade', 3, 'A honestidade com dados protege sua reputação e leva a conversa para a solução, não a culpa.'),
              ch('Concordar e ainda inflar o atraso deles para reforçar', 'fim-ruim', 0, 'Exagerar um fato é mentir. Isso destrói a confiança do time de dados, a sua reputação e a do seu gerente.'),
            ],
          },
          verdade: {
            text: ['Na véspera da reunião, você pensa em como abordar o líder do time de dados.'],
            choices: [
              ch('Apresentar sem avisar, para ver a reação deles na hora', 'reuniao', 1, 'A reunião pode ficar na defensiva, e o time de dados se sentirá exposto sem chance de contexto.'),
              ch('Contar antes ao líder de dados, em 1:1, o que vai apresentar', 'reuniao', 3, 'Avisar antes evita surpresa e preserva a relação. Pré-alinhar com transparência é política saudável.'),
            ],
          },
          reuniao: {
            speaker: 'Gerente',
            text: ['Na reunião, o gerente pergunta: "Por que atrasou?"'],
            choices: [
              ch('"Olha, foi mais ou menos culpa do time de dados, né."', 'fim-medio', 1, 'Vago e apontando o dedo. Passa a imagem de quem foge da responsabilidade.'),
              ch('Assumir sozinho toda a culpa, para evitar conflito', 'fim-culpa', 1, 'Honesto sobre a sua parte, mas injusto consigo e esconde o ponto de melhoria no processo com o time de dados.'),
              ch('"Erramos a estimativa e a API atrasou. Proponho um checkpoint."', 'depois', 3, 'Responsabilidade compartilhada, fatos e proposta. Você sai com reputação reforçada.'),
            ],
          },
          depois: {
            speaker: 'Colega estressado',
            text: ['Depois da reunião, seu colega resmunga: "Você devia ter deixado o time de dados levar a culpa." Uma semana depois, o checkpoint precisa de dono.'],
            choices: [
              ch('Assumir o checkpoint e agradecer em público o time de dados', 'fim-bom', 3, 'Dar crédito e assumir o combinado reforça a aliança entre os times.'),
              ch('Deixar o checkpoint sem dono: "alguém organiza, relaxa"', 'fim-medio', 1, 'Combinado sem dono morre. A boa conversa não vira mudança.'),
            ],
          },
          'fim-bom': { text: ['O gerente aprecia a transparência, o time de dados agradece a conversa antes e os dois times combinam um checkpoint semanal.'], ending: { title: 'Confiança em alta', tone: 'ok', text: 'Dizer a verdade com dados, avisar antes e propor melhoria fortaleceu sua reputação e a relação entre os times.' } },
          'fim-medio': { text: ['O assunto passa, mas o gerente e o time de dados ficam com a impressão de que ninguém quer assumir a parte que lhe cabe.'], ending: { title: 'Passou, mas sem confiança', tone: 'warn', text: 'Faltou clareza e fatos para fechar o ciclo com todos.' } },
          'fim-culpa': { text: ['O gerente agradece a franqueza, mas o processo com o time de dados não muda e o próximo atraso repete a história.'], ending: { title: 'Culpa demais, aprendizado de menos', tone: 'warn', text: 'Assumir sua parte é ótimo; assumir a dos outros esconde o problema real e impede que ele seja corrigido.' } },
          'fim-ruim': { text: ['A mentira é descoberta. O time de dados passa a evitar você e o gerente passa a duvidar de suas próximas explicações.'], ending: { title: 'A reputação cobrou', tone: 'bad', text: 'Jogar a culpa sem dados parece esperteza no dia, e vira desconfiança no mês seguinte.' } },
        },
        explanation: 'Honestidade com dados, aviso prévio a quem será citado e foco na solução são política saudável. Jogar culpa ou inflar fatos cobra caro em reputação.',
      },
    ],
  },
};
