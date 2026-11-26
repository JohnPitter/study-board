import type { Phase, ScenarioChoice, TableVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Atalho para decisões de cenário. */
const ch = (label: string, next: string, points: number, feedback: string): ScenarioChoice => ({ label, next, points, feedback });

/** Opções de escopo e prazo (lição 2). */
const opcoesTabela = (highlightRows?: number[]): TableVisual => ({
  type: 'table',
  columns: ['Opção', 'Entrega até dia 20', 'Custo', 'Risco'],
  rows: [
    ['A: tudo, no prazo', 'tudo', 'hora extra e sem testes', 'alto: bugs no lançamento'],
    ['B: essencial primeiro', 'cadastro e pagamento', 'sem custo extra', 'baixo'],
    ['C: tudo, dia 5/12', 'tudo', 'adiar a campanha', 'médio: janela de marketing'],
  ],
  highlightRows,
  caption: 'Mesmo trabalho, três formas de entregá-lo.',
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'jogo-de-cintura-f3',
  title: 'Conversas difíceis e negociação do dia a dia',
  summary: 'Dizer não sem fechar portas, negociar prazo e escopo e discordar de alguém mais sênior com respeito e dados.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'jc-dizer-nao',
      title: 'Dizer "não" (ou "sim, se...") sem queimar a ponte',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Um bom "não" reconhece o objetivo do outro, explica a restrição e oferece uma alternativa concreta.',
      objectives: [
        'Reescrever um "não" seco numa resposta com alternativa',
        'Usar a estrutura objetivo, restrição e opção',
        'Trocar "não" por "sim, se..." quando for possível',
        'Reconhecer quando o "não" firme e simples é a resposta certa',
      ],
      steps: [
        {
          title: '"Só um botãozinho"',
          kind: 'problema',
          body: [
            'Quinta, 17h. O PO aparece: "A entrega é amanhã de manhã, mas faltou **só um botãozinho** de exportar em PDF. Dá pra colocar?" Você sabe que o botão depende de um relatório que ainda nem existe.',
            'Duas reações vêm rápido: "não dá" (seca e fria) ou "dá sim" (e o time paga a conta à noite). Existe uma terceira, mais difícil e mais útil.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'PO: dá pra colocar o botão de PDF até amanhã?\nVocê: não dá.\nPO: ...\nPO: tá bom.',
            highlight: [2],
            note: 'O "não dá" resolveu a pergunta e piorou a relação.',
          },
        },
        {
          title: 'O custo do "não" seco',
          kind: 'conceito',
          body: [
            'O "não" puro responde à pergunta, mas deixa o outro com um problema e **nenhuma saída**. Ele escuta: "não me ajude". Do outro lado, o "sim" sem pensar vira atraso, bug ou desgaste.',
            'Jogo de cintura é **proteger o que importa** (qualidade, prazo, saúde do time) e **ajudar o outro a atingir o objetivo dele**, em vez de só barrar o pedido.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Você não está dizendo "não" à pessoa, e sim a uma forma específica de atender o objetivo dela. Ofereça outra forma.' },
          visual: {
            type: 'compare',
            left: { title: '"Não" seco', tone: 'coral', points: ['"Não dá."', 'Nenhuma alternativa', 'PO sem saída e sem aliado'] },
            right: { title: '"Não" com jogo de cintura', tone: 'green', points: ['Reconhece o objetivo', 'Explica a restrição em uma frase', 'Oferece uma opção concreta'] },
          },
        },
        {
          title: 'Objetivo, restrição, opção',
          kind: 'conceito',
          body: [
            'A estrutura: **(1) reconheça o objetivo** ("entendo que o cliente quer o PDF para a reunião"), **(2) diga a restrição** ("o relatório que alimenta o botão ainda não existe") e **(3) ofereça uma opção** ("consigo entregar o botão para CSV amanhã e o PDF na terça").',
            'Repare que a restrição é um **fato**, não uma opinião ou desculpa. Fatos convidam à conversa; julgamentos convidam à defesa.',
          ],
          visual: {
            type: 'io',
            inputs: [{ label: 'Pedido', value: 'botão de PDF até amanhã' }],
            process: '1. objetivo\n2. restrição\n3. opção',
            outputs: [{ label: 'Resposta', value: '"CSV amanhã, PDF na terça"' }],
            active: 'process',
          },
        },
        {
          title: 'A mensagem reescrita',
          kind: 'exemplo',
          body: [
            'Veja a mesma situação em três versões de mensagem. A primeira fecha a conversa, a segunda promete o que não dá, e a terceira resolve com honestidade e alternativa.',
            'O tom também importa: frases curtas, sem ironia, sem "como eu já disse".',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Seca: "Não dá, é muita coisa."\n\nSim sem pensar: "Beleza, a gente dá um jeito." (e vira a noite)\n\nCom jogo de cintura:\n"Entendi que o cliente precisa do PDF amanhã.\nO relatório que alimenta o botão ainda não existe, então\nem 1 dia ele sairia sem teste. Consigo CSV amanhã\ne PDF na terça. Isso atende a reunião?"',
            highlight: [6, 7, 8, 9],
          },
        },
        {
          title: '"Sim, se..."',
          kind: 'conceito',
          body: [
            'Quando o pedido é possível **mediante uma condição**, troque "não" por **"sim, se..."**: "sim, se tirarmos outra coisa", "sim, se a entrega for na terça", "sim, se aceitarmos o risco de ir sem teste, e você me confirma por escrito".',
            'A condição torna o custo visível, e quem pede passa a decidir com informação, em vez de receber um "não" ou uma promessa vazia.',
          ],
          visual: {
            type: 'table',
            columns: ['Pedido', 'Sim, se...', 'Quem decide'],
            rows: [
              ['Botão de PDF amanhã', 'a gente entregar CSV amanhã e PDF na terça', 'PO'],
              ['Feature extra na sprint', 'tirarmos outra de mesmo tamanho', 'PO e time'],
              ['Corrigir bug hoje', 'adiarmos a revisão de amanhã', 'tech lead'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Reescreva você',
          kind: 'pratica',
          body: ['Pegue a mensagem seca abaixo e transforme-a: reconheça o objetivo, diga a restrição e ofereça uma opção. Mantenha curta.'],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'PO: preciso do filtro por data no dashboard até amanhã.\nVocê: não dá, estou ocupado com outra coisa.',
            highlight: [2],
          },
          check: {
            type: 'aberta',
            context: ['O PO pede um filtro por data no dashboard para amanhã. Você está terminando a migração de um serviço que precisa sair hoje.'],
            prompt: 'Reescreva a resposta ao PO: diga "não" a entregar amanhã, mas com uma alternativa concreta.',
            placeholder: 'Entendi que você precisa do filtro para...',
            minChars: 120,
            rubric: [
              { criterion: 'Reconhece o objetivo do PO', hint: 'Ex.: "entendo que o cliente precisa filtrar para a reunião".' },
              { criterion: 'Explica a restrição em uma frase, sem culpar ninguém' },
              { criterion: 'Oferece pelo menos uma alternativa concreta com prazo' },
              { criterion: 'Usa tom cordial e termina com pergunta ou próximo passo' },
            ],
            modelAnswer: [
              'Entendi que o filtro por data é importante para a reunião do cliente. Hoje estou fechando a migração do serviço, que precisa sair até o fim do dia e travaria os outros times se atrasasse.',
              'Consigo entregar o filtro na quinta de manhã. Se amanhã for mesmo indispensável, posso fazer uma versão simples só com intervalo fixo (últimos 7 dias). Qual das duas ajuda mais?',
            ],
            explanation: 'A resposta reconhece o objetivo, nomeia uma restrição real, oferece duas opções com prazo e devolve a decisão ao PO.',
          },
        },
        {
          title: 'Quando o "não" simples é o certo',
          kind: 'conceito',
          body: [
            'Nem todo "não" precisa de alternativa elaborada. Se o pedido envolve **algo antiético, ilegal ou inseguro** (acessar dados sem autorização, pular um teste de segurança, mentir para cliente), a resposta é um **"não" claro e calmo**, sem negociação.',
            'Você pode manter o tom cordial e indicar o caminho certo ("posso fazer pelo canal oficial"), mas **não negocie o princípio**.',
          ],
          callout: { label: 'REPARE', text: 'Flexibilidade vale para escopo, prazo e forma. Não vale para segurança, ética e dados de pessoas.' },
          visual: {
            type: 'compare',
            left: { title: 'Negociável', tone: 'green', points: ['Escopo e prazo', 'Ordem de prioridade', 'Forma de entregar', 'Quem faz o quê'] },
            right: { title: 'Inegociável', tone: 'coral', points: ['Segurança e privacidade', 'Mentir para cliente', 'Burlar auditoria', 'Colocar pessoas em risco'] },
          },
          check: {
            type: 'mcq',
            prompt: 'Um gerente pede que você acesse a conta de um cliente para "ver como ele usa", sem autorização formal. Qual resposta é a melhor?',
            options: [
              '"Sem autorização, não. Peço acesso ao cliente ou uso dados anonimizados?"',
              '"Sim, claro, faço rapidinho agora e ninguém vai nem perceber."',
              '"Agora não consigo, me pede de novo na semana que vem, pode ser?"',
              '"Faço, mas não conte a ninguém que eu entrei na conta dele."',
            ],
            answer: 0,
            explanation: 'A resposta certa mantém o limite (sem autorização, não), com calma, e indica caminhos dentro do processo. "Faço rapidinho" e "faço, mas não conte" violam a privacidade, e "me pede semana que vem" só adia, sem deixar claro que o problema é a falta de autorização.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Um bom "não" reconhece o objetivo, nomeia a restrição como fato e oferece uma opção concreta. Quando for possível com condição, use "sim, se...".',
            'Para segurança, ética e dados de pessoas, o "não" é simples, calmo e firme.',
          ],
          callout: { label: 'LEVE', text: 'Pergunte-se: "O que o outro está tentando conseguir?" Responder a isso muda o tom da resposta inteira.' },
          visual: {
            type: 'io',
            inputs: [{ label: 'Pedido', value: 'impossível como pedido' }],
            process: 'objetivo + restrição\n+ opção ("sim, se...")',
            outputs: [{ label: 'Resultado', value: 'ponte preservada' }],
            active: 'output',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'jc-negociar-escopo-prazo',
      title: 'Negociar escopo e prazo: opções, não ultimatos',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Em vez de "ou isso ou nada", apresente duas ou três opções com custo e risco claros e deixe quem decide escolher.',
      objectives: [
        'Entender escopo, prazo e risco como variáveis ligadas',
        'Preparar duas ou três opções com custo e risco',
        'Descobrir o interesse por trás de um prazo',
        'Evitar ultimatos que fecham a negociação',
      ],
      steps: [
        {
          title: 'Dia 20, com tudo',
          kind: 'problema',
          body: [
            'O PO: "A campanha começa dia 20. Preciso do cadastro, do pagamento e do cupom de desconto até lá." Você e o time estimaram **seis semanas** para tudo, e faltam três.',
            'Responder "impossível" não ajuda, e dizer "a gente tenta" é prometer o que você sabe que não vai cumprir. O caminho é transformar um pedido fixo em uma **conversa sobre escolhas**.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Pedido', value: 'tudo', tone: 'warn' },
              { label: 'Prazo', value: 3, unit: 'semanas', tone: 'warn' },
              { label: 'Estimativa', value: 6, unit: 'semanas', tone: 'bad' },
            ],
          },
        },
        {
          title: 'Escopo, prazo e risco andam juntos',
          kind: 'conceito',
          body: [
            'Num projeto, **escopo** (o que entra), **prazo** (quando) e **risco/qualidade** (quão bem testado) estão ligados: se um fica fixo, os outros se ajustam. Pedir tudo, em pouco tempo, com baixa tolerância a erro costuma ser impossível.',
            'Seu papel é mostrar essas trocas com clareza, para que o PO decida sabendo o preço de cada escolha.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Quase todo "impossível" é "possível, mas com custo". Mostrar o custo transforma o impasse em decisão.' },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'escopo', label: 'Escopo', kind: 'box', icon: 'layers', x: 20, y: 28 },
              { id: 'prazo', label: 'Prazo', kind: 'box', icon: 'calendar', x: 80, y: 28 },
              { id: 'risco', label: 'Risco / qualidade', kind: 'box', icon: 'shield', x: 50, y: 78 },
            ],
            edges: [
              { from: 'escopo', to: 'prazo', undirected: true },
              { from: 'prazo', to: 'risco', undirected: true },
              { from: 'risco', to: 'escopo', undirected: true },
            ],
            activeNodes: ['escopo', 'prazo', 'risco'],
          },
        },
        {
          title: 'Ultimato × opções',
          kind: 'conceito',
          body: [
            'O **ultimato** ("ou fazemos tudo em 6 semanas, ou nada") deixa o outro entre aceitar e brigar. Já as **opções** dão poder de escolha: o PO sente que participa da decisão, e você mantém a integridade técnica.',
            'Duas ou três opções bastam. Mais que isso vira confusão; menos que duas parece ultimato disfarçado.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Ultimato', tone: 'coral', points: ['"Ou 6 semanas, ou nada."', 'PO sem margem', 'Conflito e escalada'] },
            right: { title: 'Opções', tone: 'green', points: ['"Vejo 3 caminhos: A, B ou C."', 'PO escolhe com informação', 'Decisão compartilhada'] },
          },
        },
        {
          title: 'Três caminhos',
          kind: 'exemplo',
          body: [
            'Para o dia 20, você apresenta três opções: **A**, tudo no prazo, sem testes e com hora extra; **B**, cadastro e pagamento no prazo e o cupom depois; **C**, tudo, mas só em 5/12.',
            'Cada linha mostra custo e risco. A opção A é possível, mas **você diz com todas as letras que não a recomenda**.',
          ],
          visual: opcoesTabela([1]),
        },
        {
          title: 'Por que dia 20?',
          kind: 'conceito',
          body: [
            'Antes de propor opções, **pergunte o porquê do prazo**. "Dia 20" pode ser uma data real (campanha paga, contrato, evento) ou só uma data redonda que alguém escolheu. A resposta muda tudo.',
            'Se a campanha só precisa de cadastro e pagamento, o cupom pode ficar para depois. Descobrir o **interesse** abre mais saídas do que discutir a **posição**.',
          ],
          visual: {
            type: 'table',
            columns: ['Pergunta', 'O que revela'],
            rows: [
              ['O que acontece se for dia 27?', 'se a data é fixa ou desejada'],
              ['Qual parte é indispensável para a campanha?', 'o essencial de verdade'],
              ['Quem já foi avisado do dia 20?', 'quanto custa mudar a data'],
              ['O que acontece se vier sem o cupom?', 'se o cupom é essencial'],
            ],
            highlightRows: [1, 3],
          },
        },
        {
          title: 'Escolha a melhor abertura',
          kind: 'pratica',
          body: ['Treine abrir a conversa. Imagine o PO pedindo tudo para dia 20.'],
          visual: opcoesTabela(),
          check: {
            type: 'mcq',
            prompt: 'Qual abertura apresenta melhor as opções ao PO?',
            options: [
              '"Impossível. Só dá em 6 semanas, e não tem o que conversar."',
              '"A gente tenta entregar tudo até o dia 20, mas não prometo nada."',
              '"Se você quer tudo para o dia 20, vai sair bug na certa, já aviso."',
              '"Tudo com risco, o essencial dia 20 ou tudo em 5/12: qual serve à campanha?"',
            ],
            answer: 3,
            explanation: 'A abertura com três caminhos deixa claro o risco e devolve a decisão com uma pergunta sobre o objetivo. As outras fecham a conversa, prometem o que não dá ou ameaçam.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Troque ultimatos por opções com custo e risco claros, e pergunte o interesse por trás do prazo. O PO decide com informação e você mantém a qualidade.',
            'Depois da escolha, **registre a decisão por escrito**: "ficamos com a opção B, cupom na semana seguinte". Isso evita "mas eu entendi que...".',
          ],
          callout: { label: 'LEVE', text: 'Três opções, uma recomendação clara e a decisão escrita: o roteiro da negociação sem briga.' },
          visual: opcoesTabela([1]),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'jc-feedback-conflito',
      title: 'Dar e receber feedback; conflito entre colegas',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Feedback bom descreve fatos e impacto, e conflito entre colegas se resolve separando fato de interpretação.',
      objectives: [
        'Dar feedback com situação, comportamento e impacto',
        'Receber feedback sem se defender na hora',
        'Separar fatos de interpretações num conflito',
        'Escolher o canal certo para a conversa',
      ],
      steps: [
        {
          title: 'Os comentários ásperos',
          kind: 'problema',
          body: [
            'Seu colega Caio comenta nos PRs coisas como "isso está horrível" e "quem escreveu isso?". O código dele é bom, mas as pessoas do time passaram a evitar abrir PRs para ele revisar.',
            'Você pode ficar quieto, fofocar com os outros ou ter uma conversa direta. A terceira é a única que resolve, mas também a que mais assusta.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'PR #482 (Marina)\nCaio: isso está horrível.\nCaio: quem escreveu isso?\nMarina: fui eu... vou refazer.',
            highlight: [2, 3],
          },
        },
        {
          title: 'Situação, comportamento, impacto',
          kind: 'conceito',
          body: [
            'Uma estrutura simples para feedback: **situação** (quando e onde), **comportamento** (o que a pessoa fez, observável) e **impacto** (o efeito em você, no time ou no resultado). Depois, **pergunte** e combine o que muda.',
            'Evite rótulos ("você é grosso") e generalizações ("você sempre..."). Descrever o que se viu e o efeito que causou deixa pouco espaço para briga.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Descreva o que viu e o efeito, não quem a pessoa é. Fato aceita conversa; rótulo gera defesa.' },
          visual: {
            type: 'io',
            inputs: [{ label: 'Situação', value: 'PR #482, ontem' }, { label: 'Comportamento', value: 'comentou "isso está horrível"' }],
            process: 'impacto +\npergunta aberta',
            outputs: [{ label: 'Efeito', value: 'Marina perdeu a confiança em pedir revisão' }],
            active: 'process',
          },
        },
        {
          title: 'Feedback reescrito',
          kind: 'exemplo',
          body: [
            'Veja a diferença: a versão ruim julga a pessoa, a boa descreve um fato, o impacto e abre espaço para o outro explicar.',
            'Note o **tom de curiosidade**: "queria entender" convida, "você precisa mudar" acusa.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Ruim: "Você é grosso nos reviews."\n\nBom:\n"Caio, no PR da Marina de ontem você comentou\n\'isso está horrível\'. Ela me disse que ficou sem\nsaber o que corrigir e travou. Dá pra apontar o que\nmelhorar e o porquê? O que você acha?"',
            highlight: [4, 5, 6, 7],
          },
        },
        {
          title: 'Receber sem se defender',
          kind: 'conceito',
          body: [
            'Ao receber feedback, o instinto é se explicar. Resista: **ouça até o fim, pergunte um exemplo, agradeça** e só depois decida o que fazer. Agradecer não é concordar, é reconhecer o esforço de quem falou.',
            'Se não concordar, diga depois, com calma: "deixa eu pensar e te respondo amanhã". Responder no calor costuma piorar tudo.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Defender-se', tone: 'coral', points: ['"Mas você também..."', 'Interromper', 'Ressentimento depois'] },
            right: { title: 'Receber bem', tone: 'green', points: ['Ouvir até o fim', 'Pedir um exemplo concreto', 'Agradecer e responder depois'] },
          },
        },
        {
          title: 'Conflito entre colegas',
          kind: 'conceito',
          body: [
            'Em conflito, separe **fatos** de **histórias**. "Ele não respondeu minha mensagem em 2 dias" é fato; "ele me ignora de propósito" é interpretação. Muitas brigas nascem de histórias contadas como se fossem fatos.',
            'Fale com a pessoa **primeiro**, e em **particular**. Só escale ao gerente se a conversa direta não resolver ou se houver algo grave (assédio, segurança), e nesse caso fale sem rodeios.',
          ],
          visual: {
            type: 'table',
            columns: ['Fato (observável)', 'História (interpretação)'],
            rows: [
              ['Ele não respondeu em 2 dias', 'Ele me ignora de propósito'],
              ['Ele corrigiu meu código na frente de todos', 'Ele quer me humilhar'],
              ['O deploy saiu sem me avisar', 'Ele não confia em mim'],
            ],
            highlightCols: [0],
            caption: 'Comece a conversa pelo fato; a história você confirma perguntando.',
          },
        },
        {
          title: 'Seu 1:1 com o Caio',
          kind: 'pratica',
          body: ['Escreva o que você diria ao Caio numa conversa particular. Use situação, comportamento e impacto, e faça uma pergunta no final.'],
          visual: {
            type: 'io',
            inputs: [{ label: 'Situação', value: 'PR da Marina' }, { label: 'Comportamento', value: '"isso está horrível"' }],
            process: 'situação + comportamento\n+ impacto + pergunta',
            outputs: [{ label: 'Sua fala', value: 'a escrever' }],
            active: 'input',
          },
          check: {
            type: 'aberta',
            context: ['Num 1:1, você vai dar feedback ao Caio sobre os comentários ríspidos nos PRs. Ele é bem mais sênior e costuma reagir na defensiva.'],
            prompt: 'Escreva o que você diria ao Caio. Mantenha cordial e específico.',
            placeholder: 'Caio, queria conversar sobre os reviews...',
            minChars: 180,
            rubric: [
              { criterion: 'Descreve uma situação e um comportamento concretos', hint: 'Cita o PR e a frase usada, sem rótulos.' },
              { criterion: 'Nomeia o impacto (no colega, no time ou no resultado)' },
              { criterion: 'Faz uma pergunta ou convida o Caio a dar sua versão' },
              { criterion: 'Propõe algo concreto para a próxima vez' },
            ],
            modelAnswer: [
              'Caio, queria te falar de uma coisa que vi, porque confio no seu olhar técnico. No PR da Marina de ontem, você comentou "isso está horrível" sem dizer o que corrigir. Ela ficou travada e disse que está com receio de pedir revisão.',
              'Queria entender como você viu aquele PR. E se, nos próximos, a gente apontasse o que melhorar e por quê, mesmo que curto? Se tiver pressa, um "dá uma olhada na função X, acho que há um bug" já ajuda muito.',
            ],
            explanation: 'Fato específico, impacto real, pergunta aberta e proposta concreta. O elogio de abertura (a confiança no olhar técnico) é sincero e reduz a defensiva.',
          },
        },
        {
          title: 'Quando levar ao gerente',
          kind: 'conceito',
          body: [
            'Conversa direta resolve a maioria dos atritos. Mas há casos em que **escalar é o certo**: o comportamento se repete depois da conversa, envolve discriminação, assédio ou ameaça à segurança, ou você não se sente seguro para falar.',
            'Ao escalar, leve fatos, datas e o que já tentou, e peça ajuda para resolver, não para punir. E nunca tente "ganhar" um conflito falando mal da pessoa pelas costas.',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'Primeiro passo'],
            rows: [
              ['Comentário ríspido pontual', 'conversa 1:1 direta'],
              ['Padrão que continua após a conversa', 'envolver o gerente com fatos'],
              ['Assédio, discriminação ou ameaça', 'canal oficial imediatamente'],
              ['Fofoca sobre o colega', 'não participar; falar com ele'],
            ],
            highlightRows: [0, 1],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual abordagem inicial é a mais adequada para um atrito pontual com um colega?',
            options: [
              'Falar mal dele para o resto do time',
              'Conversar em particular, descrevendo o fato e o impacto',
              'Mandar um e-mail irritado com cópia para o gerente',
              'Ignorar e esperar que ele perceba sozinho',
            ],
            answer: 1,
            explanation: 'A conversa direta e particular costuma resolver sem desgaste. As outras opções criam intrigas ou deixam o problema crescer.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Feedback bom: situação, comportamento, impacto e pergunta. Receber bem: ouvir, pedir exemplo, agradecer e responder depois.',
            'No conflito, separe fato de história, converse em particular primeiro e escale só quando necessário.',
          ],
          callout: { label: 'LEVE', text: 'Feedback é um presente embrulhado em coragem. Entregue com cuidado e receba com curiosidade.' },
          visual: {
            type: 'io',
            inputs: [{ label: 'Atrito', value: 'comentários ríspidos' }],
            process: 'fato + impacto\n+ pergunta',
            outputs: [{ label: 'Resultado', value: 'conversa, não briga' }],
            active: 'output',
          },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: conversas difíceis',
    intro: 'Agora é com você: escrever um "não" com alternativa, dar feedback e atravessar duas conversas com gente de verdade.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual resposta substitui melhor um "não" seco a um pedido de última hora?',
        options: [
          '"Entendi. Hoje não cabe sem risco: versão simples amanhã e completa na terça?"',
          '"Não dá, é muita coisa para hoje, a gente vê outro dia."',
          '"Dá sim, pode deixar." (e a equipe vira a noite para entregar)',
          '"Isso não é com a gente, pede para outro time fazer."',
        ],
        answer: 0,
        explanation: 'A resposta com as duas versões reconhece o objetivo, explica o limite e oferece opções com prazo. O "não dá" corta o diálogo, o "dá sim" promete o que o time paga caro depois e empurrar para outro time só transfere o problema.',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem a estrutura de um "não" com jogo de cintura.',
        items: [
          'Reconhecer o objetivo do outro',
          'Explicar a restrição como fato',
          'Oferecer uma ou mais opções concretas',
          'Perguntar qual opção atende melhor',
          'Registrar o combinado por escrito',
        ],
        explanation: 'Primeiro mostre que entendeu; depois o limite; depois as opções; devolva a decisão e feche com um registro para evitar mal-entendidos.',
      },
      {
        type: 'multi',
        prompt: 'Quais pedidos NÃO devem ser negociados, apenas recusados com calma?',
        options: [
          'Pular a revisão de segurança para ganhar tempo',
          'Acessar dados de clientes sem autorização',
          'Mentir ao cliente sobre a causa de um incidente',
          'Adiar uma funcionalidade para a próxima sprint',
        ],
        answers: [0, 1, 2],
        explanation: 'Segurança, privacidade e honestidade com o cliente são inegociáveis. Adiar funcionalidade é negociação normal de escopo e prazo.',
      },
      {
        type: 'mcq',
        prompt: 'Por que apresentar duas ou três opções costuma funcionar melhor que um ultimato?',
        options: [
          'Porque o PO fica sem poder de decisão e só resta aceitar',
          'Porque qualquer opção sempre agrada a todos os envolvidos',
          'Porque elimina a necessidade de estimar o trabalho',
          'Porque permite escolha informada e preserva a relação e seus limites',
        ],
        answer: 3,
        explanation: 'Opções com custo e risco explícitos deixam o PO decidir com informação, enquanto você mantém a integridade técnica. O ultimato escala o conflito.',
      },
      {
        type: 'mcq',
        prompt: 'Quando você recebe um feedback duro de um colega, qual atitude é a mais construtiva logo na hora?',
        options: [
          'Rebater na hora apontando um erro da pessoa',
          'Explicar longamente todas as suas razões, ali mesmo',
          'Ouvir até o fim, pedir um exemplo e agradecer; responder depois',
          'Mudar de assunto e seguir como se nada tivesse acontecido',
        ],
        answer: 2,
        explanation: 'Ouvir, pedir exemplo e agradecer mantém a conversa aberta. Defender-se no calor costuma piorar tudo.',
      },
      {
        type: 'aberta',
        context: ['O PO manda: "Preciso do filtro por data no dashboard até amanhã, o cliente vai usar na reunião das 10h." Você terminará hoje uma migração que bloqueia outros times.'],
        prompt: 'Reescreva a resposta ao PO dizendo "não" a amanhã, mas com pelo menos uma alternativa concreta.',
        placeholder: 'Entendi que o filtro é importante para...',
        minChars: 140,
        rubric: [
          { criterion: 'Reconhece o objetivo (a reunião das 10h)' },
          { criterion: 'Nomeia a restrição como fato, sem culpar' },
          { criterion: 'Oferece pelo menos uma alternativa concreta com prazo ou escopo reduzido' },
          { criterion: 'Termina com pergunta ou próximo passo' },
        ],
        modelAnswer: [
          'Entendi que o filtro é importante para a reunião das 10h. Hoje estou fechando a migração que libera os outros times, e entregar o filtro em paralelo com qualidade não cabe.',
          'Consigo duas coisas: uma versão simples só com os últimos 7 dias até amanhã de manhã, ou o filtro completo na quinta. Qual atende melhor à reunião?',
        ],
        explanation: 'Reconhece, explica o limite e oferece duas alternativas com prazo, devolvendo a escolha ao PO.',
      },
      {
        type: 'aberta',
        context: ['Seu colega Caio costuma escrever comentários como "isso está horrível" nos PRs. A Marina contou que está com receio de pedir revisão.'],
        prompt: 'Escreva o que você diria ao Caio num 1:1 para dar esse feedback.',
        placeholder: 'Caio, queria te falar de uma coisa...',
        minChars: 160,
        rubric: [
          { criterion: 'Descreve uma situação e um comportamento concretos' },
          { criterion: 'Nomeia o impacto no colega ou no time' },
          { criterion: 'Convida o Caio a dar a versão dele (pergunta aberta)' },
          { criterion: 'Propõe algo concreto para as próximas revisões' },
        ],
        modelAnswer: [
          'Caio, queria conversar sobre uma coisa que percebi. No PR da Marina, você escreveu "isso está horrível" sem apontar o que ajustar. Ela me disse que ficou travada e com receio de pedir revisão.',
          'Como você viu aquele PR? Nos próximos, dá para apontar o que melhorar e por quê, mesmo em uma linha? Seu olhar técnico é bom e ajuda muito quando vem com o caminho.',
        ],
        explanation: 'Fato, impacto, pergunta e proposta concreta. Sem rótulos ("você é grosso"), o Caio tem espaço para ouvir.',
      },
      {
        type: 'cenario',
        prompt: 'O botãozinho na véspera da entrega',
        start: 'pedido',
        passPoints: 7,
        nodes: {
          pedido: {
            speaker: 'PO apressado',
            text: ['Quinta, 17h. O PO: "Amanhã às 9h é a entrega. Só falta um botãozinho de exportar em PDF, né? Dá pra colocar?" Na verdade, o PDF depende de um relatório que ainda nem existe.'],
            choices: [
              ch('"Dá, sim, deixa comigo." e começar a codar o botão agora mesmo', 'fim-ruim', 0, 'Prometer o que não cabe gera noite em claro, código sem teste e uma entrega pior. O "sim" fácil custa caro depois.'),
              ch('"Não dá, esquece. Esse relatório nem existe ainda."', 'reacao-seca', 1, 'É honesto, mas fecha a conversa e deixa o PO sem alternativa. Ele provavelmente vai escalar ao gerente.'),
              ch('"Entendi a pressa. Sem o relatório não sai PDF: CSV amanhã e PDF terça?"', 'reacao', 3, 'Reconhece o objetivo, explica a restrição como fato e oferece uma alternativa com prazo.'),
            ],
          },
          'reacao-seca': {
            speaker: 'PO apressado',
            text: ['O PO responde, irritado: "Então como eu explico isso ao cliente?"'],
            choices: [
              ch('Recuar: "Posso entregar CSV amanhã e PDF na terça. Ajuda?"', 'reacao', 1, 'Reparar a conversa preserva a relação. Teria saído melhor oferecer a alternativa logo de cara, sem deixar o PO irritado.'),
              ch('Manter: "Isso não é problema meu, foi mal planejado."', 'fim-ruim', 0, 'Responsabilidade compartilhada vira briga. Você perde um aliado.'),
            ],
          },
          reacao: {
            speaker: 'PO apressado',
            text: ['O PO insiste: "O cliente já foi avisado de que viria PDF. Não tem como entregar tudo?"'],
            choices: [
              ch('"Tá bom, a gente dá um jeito" e virar a noite com o time', 'fim-ruim', 1, 'Evita o atrito agora, mas é o "sim" sem pensar: o time vira a noite e entrega um PDF sem teste.'),
              ch('"PDF amanhã sai sem teste; CSV amanhã e PDF na terça é mais seguro. Qual?"', 'resposta', 3, 'Apresenta duas opções com risco claro, com uma recomendação. O PO decide com informação.'),
              ch('Lembrar que o PO é que precisava ter planejado melhor', 'fim-ruim', 0, 'Culpar o outro encerra a negociação e queima a ponte.'),
            ],
          },
          resposta: {
            speaker: 'PO apressado',
            text: ['O PO suspira: "Tudo bem, CSV amanhã e PDF na terça. Mas precisa estar testado, hein."'],
            choices: [
              ch('Deixar o combinado só na conversa, todo mundo ouviu', 'fim-medio', 1, 'Sem registro, o combinado pode virar outro entendimento na semana seguinte.'),
              ch('Confirmar no canal: "CSV amanhã às 9h, PDF testado na terça"', 'fim-bom', 3, 'Registrar o combinado evita o clássico "mas eu entendi que...".'),
            ],
          },
          'fim-bom': { text: ['Na sexta o CSV vai para o cliente, na terça sai o PDF testado e o PO ainda agradece pela clareza.'], ending: { title: 'Alternativa que preservou a ponte', tone: 'ok', text: 'Você protegeu a qualidade, ajudou o PO a atingir o objetivo e deixou o combinado por escrito.' } },
          'fim-medio': { text: ['A entrega acontece, mas na terça o PO diz que entendeu "tudo na sexta". Há discussão.'], ending: { title: 'Combinado no vento', tone: 'warn', text: 'A negociação foi boa, mas sem registro. Escreva o combinado.' } },
          'fim-ruim': { text: ['O PO escala ao gerente ou o time vira a noite com código sem teste. Em ambos os casos a relação sai arranhada.'], ending: { title: 'Ponte queimada ou noite perdida', tone: 'bad', text: 'Um "não" seco ou um "sim" sem pensar tiram o PO do jogo e custam caro depois.' } },
        },
        explanation: 'Reconhecer o objetivo, nomear a restrição como fato, oferecer opções com recomendação e registrar o combinado é o roteiro do jogo de cintura.',
      },
      {
        type: 'cenario',
        prompt: 'O comentário áspero do colega sênior',
        start: 'ocorrido',
        passPoints: 9,
        nodes: {
          ocorrido: {
            text: ['Caio, mais sênior, comentou no seu PR: "isso está uma bagunça, refaz". Na frente de todo mundo. Você sente o rosto esquentar.'],
            choices: [
              ch('Responder no PR: "se você é tão bom, faça você"', 'fim-ruim', 0, 'A resposta ríspida transforma a questão em briga pública, e você perde a razão que tinha.'),
              ch('Não responder no calor e chamar o Caio para conversar a sós depois', 'conversa', 3, 'Responder no calor costuma piorar. Conversar em particular dá espaço para os dois.'),
              ch('Desabafar sobre o Caio com os colegas no canal do time', 'fim-ruim', 0, 'Falar pelas costas cria fofoca e intriga, e o Caio vai saber. Não resolve nada.'),
            ],
          },
          conversa: {
            speaker: 'Caio',
            text: ['No 1:1, o Caio diz: "Estava atrasado, o PR tinha 800 linhas. Não tive paciência."'],
            choices: [
              ch('"Tanto faz o motivo, só não faça de novo, tá?"', 'combinado', 1, 'Evita o atrito, mas sem explicar o impacto nem propor combinado, nada muda.'),
              ch('"Se você revisasse mais rápido, não teria acumulado tanto."', 'fim-ruim', 0, 'Contra-atacar com culpa põe os dois na defensiva e encerra a conversa.'),
              ch('"Entendo. Em público isso me trava; no aperto, me chama no privado?"', 'combinado', 3, 'Você acolhe o contexto dele, descreve o impacto sem acusar e propõe um combinado concreto.'),
            ],
          },
          combinado: {
            speaker: 'Caio',
            text: ['O Caio pensa um pouco e acrescenta: "Faz PRs menores que eu reviso mais rápido, fechado?"'],
            choices: [
              ch('Dizer que o PR grande era necessário e que não vai mudar', 'fim-medio', 0, 'Perde a chance de um acordo de mão dupla. O problema do tamanho do PR continua, e o atrito volta.'),
              ch('Topar e dividir os próximos PRs em partes de até 300 linhas', 'depois', 3, 'Você reconhece a parte que é sua e fecha um acordo mútuo e concreto.'),
            ],
          },
          depois: {
            text: ['Duas semanas depois, o Caio volta a escrever um comentário seco num PR pequeno seu: "refaz isso".'],
            choices: [
              ch('Deixar passar, afinal vocês já conversaram uma vez', 'fim-medio', 1, 'Um acordo sem acompanhamento tende a se perder. Um lembrete gentil mantém o combinado vivo.'),
              ch('Lembrar no privado: "Lembra do combinado? O que eu mudo aqui?"', 'fim-bom', 3, 'Retomar o acordo sem exposição pública mantém a relação e reforça o combinado.'),
            ],
          },
          'fim-bom': { text: ['Nas semanas seguintes os comentários do Caio vêm com o que mudar e os PRs saem mais rápido.'], ending: { title: 'Conflito virou acordo', tone: 'ok', text: 'Conversar em particular, descrever o impacto e fechar um combinado mútuo resolveu o atrito.' } },
          'fim-medio': { text: ['A tensão diminui, mas o ciclo de PRs grandes e reviews ríspidos continua.'], ending: { title: 'Paz armada', tone: 'warn', text: 'Evitou a briga, mas sem acordo concreto o problema volta.' } },
          'fim-ruim': { text: ['O conflito sobe de nível e o gerente é chamado. O clima do time esfria por semanas.'], ending: { title: 'Briga que dividiu o time', tone: 'bad', text: 'Responder no calor, fofocar ou culpar o outro transformou um atrito pontual em crise.' } },
        },
        explanation: 'Esperar a emoção baixar, falar em particular, descrever o impacto sem rotular e propor um combinado concreto é a rota que mantém a relação e resolve o problema.',
      },
    ],
  },
};
