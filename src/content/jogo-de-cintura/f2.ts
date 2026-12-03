import type { FlowVisual, Phase, ScenarioChoice, TableVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Atalho para decisões de cenário. */
const ch = (label: string, next: string, points: number, feedback: string): ScenarioChoice => ({ label, next, points, feedback });

/** Árvore de decisão: vale uma solução provisória? (lição 1) */
const decisaoFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'urgencia', label: 'Urgência real?', kind: 'box', icon: 'alarm-clock', x: 12, y: 24 },
    { id: 'reversivel', label: 'Dá para desfazer?', kind: 'box', icon: 'refresh-cw', x: 42, y: 24 },
    { id: 'risco', label: 'Sem risco a dados?', kind: 'box', icon: 'shield', x: 72, y: 24 },
    { id: 'ok', label: 'Gambiarra consciente', kind: 'service', icon: 'badge-check', x: 72, y: 76 },
    { id: 'faca', label: 'Faça direito', kind: 'server', icon: 'wrench', x: 22, y: 76 },
  ],
  edges: [
    { from: 'urgencia', to: 'reversivel', label: 'sim' },
    { from: 'reversivel', to: 'risco', label: 'sim' },
    { from: 'risco', to: 'ok', label: 'sim' },
    { from: 'urgencia', to: 'faca', label: 'não', dashed: true },
    { from: 'reversivel', to: 'faca', label: 'não', dashed: true },
  ],
  ...over,
});

/** Os quatro cintos de segurança (lição 2). */
const cintos = (highlightRows?: number[]): TableVisual => ({
  type: 'table',
  columns: ['Cinto', 'Em uma frase', 'Exemplo'],
  rows: [
    ['Feature flag', 'desliga sem novo deploy', 'USE_IMPORTADOR_MANUAL=true'],
    ['Prazo de validade', 'data e dono para revisar', 'remover até 15/12, dona: Ana'],
    ['Plano de volta', 'como desfazer, testado', 'script de rollback e backup'],
    ['Registro da dívida', 'ticket visível no backlog', 'TECH-482: trocar importador manual'],
  ],
  highlightRows,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'jogo-de-cintura-f2',
  title: 'Improviso com responsabilidade (gambiarra consciente)',
  summary: 'Quando a solução provisória é a decisão certa, como deixá-la segura e visível, e como garantir que ela não vire permanente sem querer.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'jc-gambiarra-quando',
      title: 'Quando uma solução provisória é a decisão certa',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Gambiarra não é palavrão: vira problema quando é escondida, sem prazo e sem dono. Consciente e com limites, pode ser a melhor decisão.',
      objectives: [
        'Distinguir gambiarra consciente de gambiarra escondida',
        'Reconhecer situações em que o provisório é a melhor opção',
        'Identificar linhas vermelhas que nunca se improvisam',
        'Aplicar três perguntas antes de escolher o atalho',
      ],
      steps: [
        {
          title: 'A demo é amanhã',
          kind: 'problema',
          body: [
            'O PO chega às 16h: "O cliente grande vem amanhã às 10h. Preciso mostrar a importação de planilhas funcionando." A versão certa, com validação, fila e tela de erros, leva **duas semanas**. Você tem **uma tarde**.',
            'Dizer "não dá" é honesto, mas deixa o time sem alternativa. Fazer tudo correndo e escondido é perigoso. Existe um meio-termo: uma **solução provisória, escolhida às claras**.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Solução completa', value: 14, unit: 'dias', tone: 'bad' },
              { label: 'Tempo disponível', value: 1, unit: 'tarde', tone: 'warn' },
              { label: 'Demo', value: 'amanhã 10h', tone: 'warn' },
            ],
          },
        },
        {
          title: 'Dois tipos de gambiarra',
          kind: 'conceito',
          body: [
            'Chame de **gambiarra escondida** a que ninguém sabe que existe: nasce de um "depois eu arrumo" mudo e vira parte do sistema. A **gambiarra consciente** é uma decisão tomada às claras, com dono, prazo e plano de volta.',
            'A diferença não é a qualidade do código, e sim a **honestidade sobre ele**. Uma gambiarra declarada é uma dívida que você escolheu pegar. Uma escondida é dívida que alguém vai pagar sem saber.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Atalho não é o problema. Atalho invisível, sem dono e sem prazo é que vira armadilha.' },
          visual: {
            type: 'compare',
            left: { title: 'Gambiarra escondida', tone: 'coral', points: ['Ninguém sabe que existe', 'Sem dono nem prazo', '"Provisório" que dura anos'] },
            right: { title: 'Gambiarra consciente', tone: 'green', points: ['Decidida às claras', 'Com dono, prazo e plano de volta', 'Entra no backlog como dívida'] },
          },
        },
        {
          title: 'Quando o provisório é a decisão certa',
          kind: 'conceito',
          body: [
            'Há momentos em que a solução perfeita é pior do que uma rápida e honesta: **validar uma ideia** antes de investir, **cumprir uma janela** que não volta (demo, evento, prazo regulatório) ou **estancar um problema** enquanto a causa é investigada.',
            'Em todos eles a pergunta é a mesma: o que ganhamos de verdade ao chegar mais cedo, e o que perdemos se for um pouco pior?',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'Provisório vale?', 'Por quê'],
            rows: [
              ['Demo amanhã para cliente', 'sim, com aviso', 'janela que não volta, risco baixo'],
              ['Testar se alguém usa a feature', 'sim', 'investir antes de validar é caro'],
              ['Bug em produção a estancar', 'sim, só até a correção', 'reduz dano agora'],
              ['"Sem tempo" para testar pagamentos', 'não', 'dano financeiro e de confiança'],
            ],
            highlightRows: [0, 1],
          },
        },
        {
          title: 'As linhas vermelhas',
          kind: 'conceito',
          body: [
            'Improvisar não vale para tudo. Quando o atalho pode **vazar ou corromper dados**, **abrir brecha de segurança**, **afetar dinheiro de clientes** ou ser **difícil de desfazer**, o improviso precisa de aprovação, revisão e muito mais cuidado, ou simplesmente não acontece.',
            'Uma boa regra: o provisório pode ser **feio**, mas não pode ser **perigoso**. Código feio se arruma depois. Dado vazado ou cobrança errada, não.',
          ],
          callout: { label: 'REPARE', text: 'Feio tudo bem; perigoso, nunca. Dados de pessoas, dinheiro e segurança não entram em atalho.' },
          visual: {
            type: 'compare',
            left: { title: 'Pode ser provisório', tone: 'green', points: ['Código sem acabamento', 'Processo manual temporário', 'Tela simplificada para demo', 'Dados de teste'] },
            right: { title: 'Nunca no improviso', tone: 'coral', points: ['Senhas e chaves no código', 'Dados pessoais expostos', 'Cobrança e pagamento sem teste', 'Ação que não tem volta'] },
          },
        },
        {
          title: 'Três perguntas antes do atalho',
          kind: 'exemplo',
          body: [
            'Antes de escolher o caminho rápido, responda: **a urgência é real** (tem data que não volta)? **Dá para desfazer** (rollback, flag)? **Há risco para dados ou pessoas**? Só com três "sim" (e o último "sem risco") você segue.',
            'No caso da demo: urgência real (cliente amanhã), reversível (só roda na demo) e sem risco (dados de teste). Gambiarra consciente liberada, com aviso ao PO de que é provisória.',
          ],
          visual: decisaoFlow({ activeNodes: ['urgencia', 'reversivel', 'risco', 'ok'], activeEdges: ['urgencia>reversivel', 'reversivel>risco', 'risco>ok'] }),
        },
        {
          title: 'Teste a regra',
          kind: 'pratica',
          body: ['Para o time de pagamentos, "a gente passa sem testar o cálculo de juros, é só dessa vez" passa nas três perguntas?'],
          visual: decisaoFlow({ activeNodes: ['urgencia', 'faca'], activeEdges: ['urgencia>faca'] }),
          check: {
            type: 'mcq',
            prompt: 'Qual destas situações é a melhor candidata a uma gambiarra consciente?',
            options: [
              'Pular os testes do cálculo de juros porque o gerente está com pressa',
              'Usar uma planilha manual para a demo de amanhã, com dados fictícios, e registrar a dívida',
              'Guardar a senha do banco de produção no código para agilizar o deploy',
              'Apagar registros duplicados direto em produção, sem backup, para ganhar tempo',
            ],
            answer: 1,
            explanation: 'A demo com dados fictícios tem urgência real, é reversível e não toca em dados de pessoas. As outras opções arriscam dinheiro, segurança ou dados reais.',
          },
        },
        {
          title: 'Combine com o PO',
          kind: 'pratica',
          body: [
            'Gambiarra consciente exige conversa: diga ao PO o que será entregue, o que ficará de fora e quando você vai refazer. Quem concorda com um atalho sabendo o preço é aliado, não vítima.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'PO: consegue ter a importação pra amanhã?\nVocê: consigo uma versão provisória pra demo:\nVocê: importa só o modelo certo da planilha,\nVocê: sem validação e sem tela de erro.\nVocê: depois da demo eu refaço direito, ok?\nPO: fechado, vou avisar o cliente.',
            highlight: [3, 4, 5],
          },
          check: {
            type: 'multi',
            prompt: 'O que deve estar claro quando você propõe uma gambiarra consciente ao PO?',
            options: [
              'O que será entregue e o que ficará de fora',
              'Que você pretende esconder o atalho para não gerar preocupação',
              'Quando a versão definitiva será feita',
              'O risco de usar a solução provisória fora da demo',
            ],
            answers: [0, 2, 3],
            explanation: 'Honestidade sobre o escopo, o prazo da versão definitiva e o risco do uso fora do contexto combinado é o que torna a gambiarra "consciente". Esconder o atalho a torna uma bomba.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Gambiarra consciente é uma decisão às claras, com limites. Vale para validar, cumprir janela ou estancar problema, nunca onde há risco para dados, dinheiro ou pessoas.',
            'Antes do atalho: urgência real? reversível? sem risco? E converse com quem vai conviver com ele.',
          ],
          callout: { label: 'LEVE', text: 'Feio, mas honesto e seguro. Se for perigoso ou escondido, não é jogo de cintura: é aposta com o dinheiro dos outros.' },
          visual: decisaoFlow({ activeNodes: ['ok'] }),
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'jc-gambiarra-cinto',
      title: 'Gambiarra com cinto de segurança',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Feature flag, prazo de validade, plano de volta e registro da dívida transformam o atalho em decisão controlada.',
      objectives: [
        'Aplicar os quatro cintos: flag, prazo, plano de volta e registro',
        'Escrever um TODO com dono, data e ticket',
        'Descrever o plano de volta antes de subir a gambiarra',
        'Registrar a dívida técnica de forma que alguém vá cobrar',
      ],
      steps: [
        {
          title: 'O "temporário" de 2 anos',
          kind: 'problema',
          body: [
            'Você abre um arquivo antigo e encontra: {{js=`// TODO: arrumar depois` | py=`# TODO: arrumar depois` | java=`// TODO: arrumar depois` | cs=`// TODO: arrumar depois`}}. O commit tem **dois anos**. Ninguém sabe quem escreveu, o que arrumar ou se ainda dá para mexer sem derrubar o sistema.',
            'Toda gambiarra "temporária" sem prazo tende a se tornar permanente. A boa notícia é que dá para evitar com quatro hábitos pequenos.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: {
              javascript: "// TODO: arrumar depois\nfunction importar(planilha) {\n  // não valida nada, só funciona\n  return planilha.linhas.map(salvar);\n}",
              python: '# TODO: arrumar depois\ndef importar(planilha):\n    # não valida nada, só funciona\n    return [salvar(linha) for linha in planilha.linhas]',
              java: '// TODO: arrumar depois\nvoid importar(Planilha planilha) {\n  // não valida nada, só funciona\n  planilha.linhas().forEach(l -> salvar(l));\n}',
              csharp: '// TODO: arrumar depois\nvoid Importar(Planilha planilha) {\n  // não valida nada, só funciona\n  planilha.Linhas.ForEach(Salvar);\n}',
            },
            highlight: [1],
            note: 'Nenhum dono, nenhuma data, nenhuma explicação.',
          },
        },
        {
          title: 'Os quatro cintos',
          kind: 'conceito',
          body: [
            'Uma gambiarra com cinto de segurança carrega **feature flag** (dá para desligar sem novo deploy), **prazo de validade** (data e dono para rever), **plano de volta** (como desfazer, testado) e **registro da dívida** (ticket no backlog que todo mundo vê).',
            'Nenhum custa mais de alguns minutos. Juntos, impedem que o atalho vire permanente sem ninguém ter decidido isso.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Quatro cintos: flag, prazo, plano de volta e registro. Se faltar um, o atalho ainda é perigoso.' },
          visual: cintos(),
        },
        {
          title: 'Cinto 1: a feature flag',
          kind: 'exemplo',
          body: [
            'A flag deixa a gambiarra **ligada só onde você quer**, e desligável em segundos se algo der errado. No exemplo, o importador provisório roda apenas para quem estiver na lista da demo.',
            'Um bom hábito: o caminho **novo e arriscado fica atrás da flag**, e o caminho antigo continua intacto.',
          ],
          visual: {
            type: 'code',
            lang: 'js',
            code: {
              javascript: "if (flags.importadorManual && demo.contas.includes(conta.id)) {\n  return importarProvisorio(planilha);\n}\nreturn importarPadrao(planilha);",
              python: 'if flags.importador_manual and conta.id in demo.contas:\n    return importar_provisorio(planilha)\nreturn importar_padrao(planilha)',
              java: 'if (flags.importadorManual() && demo.contas().contains(conta.id())) {\n  return importarProvisorio(planilha);\n}\nreturn importarPadrao(planilha);',
              csharp: 'if (flags.ImportadorManual && demo.Contas.Contains(conta.Id)) {\n  return ImportarProvisorio(planilha);\n}\nreturn ImportarPadrao(planilha);',
            },
            highlight: [1, 2],
            note: 'Sem a flag, tudo cai no caminho padrão.',
          },
        },
        {
          title: 'Cinto 2: prazo de validade',
          kind: 'exemplo',
          body: [
            'Um comentário útil responde **por quê, até quando, quem cuida e onde está o ticket**. Compare as duas versões: a segunda pode ser cobrada por qualquer pessoa do time, inclusive daqui a seis meses.',
            'Se o prazo vencer, a flag pode alertar: "esta gambiarra expirou, revise ou remova".',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Sem prazo', tone: 'coral', points: ['// TODO: arrumar depois', 'Sem dono', 'Sem data nem ticket'] },
            right: {
              title: 'Com prazo de validade',
              tone: 'green',
              points: ['// PROVISÓRIO: importador para a demo de 12/11', 'Dona: Ana · revisar até 15/12', 'Ticket TECH-482 no backlog'],
            },
          },
        },
        {
          title: 'Cinto 3: plano de volta',
          kind: 'conceito',
          body: [
            'Antes de subir, responda: **como eu desfaço isso?** Desligar a flag? Restaurar um backup? Reverter o commit? E mais: **já testei o caminho de volta**? Um plano de volta nunca testado é só esperança.',
            'No fluxo abaixo, a gambiarra tem uma saída em um passo: desligar a flag devolve o tráfego ao importador padrão.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'usuario', label: 'Cliente', kind: 'user', x: 10, y: 50 },
              { id: 'flag', label: 'Flag', kind: 'box', icon: 'git-branch', x: 36, y: 50 },
              { id: 'gambi', label: 'Importador provisório', kind: 'service', x: 74, y: 24 },
              { id: 'padrao', label: 'Importador padrão', kind: 'service', x: 74, y: 76 },
            ],
            edges: [
              { from: 'usuario', to: 'flag' },
              { from: 'flag', to: 'gambi', label: 'ligada' },
              { from: 'flag', to: 'padrao', label: 'desligada', dashed: true },
            ],
            activeNodes: ['flag', 'padrao'],
            activeEdges: ['usuario>flag', 'flag>padrao'],
            badges: [{ node: 'flag', text: 'rollback em 1 clique', tone: 'ok' }],
          },
        },
        {
          title: 'Cinto 4: registrar a dívida',
          kind: 'exemplo',
          body: [
            'A dívida técnica precisa existir **fora da sua cabeça**: um ticket no backlog com descrição, risco, o que fazer, quem e quando. Se estiver só em comentário no código, ninguém vai planejar o trabalho.',
            'Fale sobre ela na retrospectiva e na priorização. Dívida que o time vê é dívida que se paga.',
          ],
          visual: cintos([3]),
        },
        {
          title: 'Escreva o seu',
          kind: 'pratica',
          body: ['Suponha que você vai entregar o importador provisório da demo. Escreva o comentário de código e o ticket de dívida com os quatro cintos.'],
          visual: cintos(),
          check: {
            type: 'aberta',
            context: ['Você criou um importador de planilhas provisório para a demo de amanhã. Ele não valida dados e só funciona para o modelo de planilha do cliente.'],
            prompt: 'Escreva (1) o comentário que acompanha o código e (2) o ticket de dívida técnica, com os quatro cintos.',
            placeholder: '// PROVISÓRIO: ...\nTicket: ...',
            minChars: 200,
            rubric: [
              { criterion: 'Diz por que a solução é provisória e o que ela não faz', hint: 'Ex.: "não valida dados".' },
              { criterion: 'Define dono e data de revisão' },
              { criterion: 'Menciona a feature flag ou outra forma de desligar' },
              { criterion: 'Descreve o plano de volta e registra a dívida num ticket' },
            ],
            modelAnswer: [
              '// PROVISÓRIO para a demo de 12/11. Importa só o modelo do cliente X e NÃO valida dados. Atrás da flag `importadorManual`. Dona: Ana. Revisar até 15/12 (TECH-482).',
              'Ticket TECH-482: substituir o importador provisório por um com validação, fila e tela de erros. Risco: dados inválidos entram sem checagem. Plano de volta: desligar a flag volta ao importador padrão (testado em staging). Prazo: 15/12, responsável: Ana.',
            ],
            explanation: 'Quem lê isso daqui a seis meses entende o que é, por que existe, quem cuida e como desligar. Esse é o valor dos quatro cintos.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Flag, prazo, plano de volta e registro: quatro cintos pequenos que seguram a gambiarra no lugar. Sem eles, o provisório vira permanente.',
            'No fim de cada sprint, passe os olhos nas gambiarras com prazo vencido. É a rotina que mantém o time honesto.',
          ],
          callout: { label: 'LEVE', text: 'Se você não sabe responder "como desligo isso?", ainda não está pronto para subir o atalho.' },
          visual: cintos([0, 1, 2, 3]),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'jc-macgyver-producao',
      title: 'O MacGyver de produção',
      minutes: 10,
      level: 'Avançado',
      summary: 'Resolver com o que está à mão é uma habilidade valiosa, desde que dados e pessoas fiquem fora de risco.',
      objectives: [
        'Fazer um inventário rápido do que há à mão antes de improvisar',
        'Reconhecer as linhas vermelhas ao mexer em produção',
        'Aplicar rede de segurança: backup, transação, segundo par de olhos',
        'Comunicar o que foi feito e o que falta',
      ],
      steps: [
        {
          title: 'Sábado, 22h',
          kind: 'problema',
          body: [
            'O job que gera os relatórios do cliente travou e as vendas de segunda dependem dele. Quem tem acesso ao painel está viajando. Você descobre que o job grava numa tabela que **você consegue editar direto no banco de produção**.',
            'A tentação é abrir o terminal e "dar um UPDATE rápido". Esse é o território do MacGyver: **resolver com o que se tem**. Mas MacGyver nunca arriscou a vida dos outros.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '21:40:11', level: 'ERROR', msg: 'job relatorio_diario travado', fields: { desde: '19:12' } },
              { ts: '21:55:03', level: 'WARN', msg: 'fila de relatórios', fields: { itens: '412' }, highlight: true },
              { ts: '22:01:47', level: 'INFO', msg: 'responsável do painel: offline (viagem)' },
            ],
          },
        },
        {
          title: 'Inventário do que existe',
          kind: 'conceito',
          body: [
            'Antes de improvisar, **faça o inventário**: que ferramentas e acessos eu tenho? Existe runbook? Alguém de plantão? Um comando de reinício seguro? O mais seguro costuma estar mais perto do que parece.',
            'Improvisar bem é combinar peças que já existem, **não inventar acesso que você não tem**. Se faltar permissão, o problema é de processo, não de criatividade.',
          ],
          visual: {
            type: 'table',
            columns: ['Recurso', 'Existe?', 'Risco de usar'],
            rows: [
              ['Runbook do job', 'sim', 'baixo'],
              ['Reinício do job pelo plantão', 'sim', 'baixo'],
              ['Rodar o job manualmente em staging', 'sim', 'nenhum'],
              ['UPDATE direto na tabela de produção', 'sim (acesso amplo)', 'alto'],
            ],
            highlightRows: [1, 2],
          },
        },
        {
          title: 'As linhas vermelhas',
          kind: 'conceito',
          body: [
            'Há linhas que o MacGyver de produção **não atravessa**: não mexer em dados sem backup; não rodar comando que você não consegue explicar; não usar credencial de outra pessoa; não alterar coisas que você não pode desfazer; não esconder o que fez.',
            'Se precisar atravessar uma delas, a resposta é **acordar quem tem autoridade**, não decidir sozinho no escuro.',
          ],
          callout: { label: 'REPARE', text: 'Improvisar no que é reversível é jogo de cintura. Improvisar no que é irreversível é aposta com o dinheiro e os dados dos outros.' },
          visual: {
            type: 'compare',
            left: { title: 'Improviso seguro', tone: 'green', points: ['Reinício pelo runbook', 'Testar antes em staging', 'Backup antes de tudo', 'Avisar o time e registrar'] },
            right: { title: 'Improviso arriscado', tone: 'coral', points: ['UPDATE sem WHERE e sem backup', 'Usar a senha de outra pessoa', 'Não contar para ninguém', 'Desligar proteções para "passar"'] },
          },
        },
        {
          title: 'Rede de segurança no banco',
          kind: 'exemplo',
          body: [
            'Se mexer no banco for realmente necessário e autorizado, faça com **rede**: backup ou cópia da linha antes, comando dentro de uma **transação**, `WHERE` conferido com um `SELECT` antes, e **um segundo par de olhos** na chamada.',
            'Veja o roteiro. Só depois de conferir a contagem de linhas é que o `COMMIT` acontece.',
          ],
          visual: {
            type: 'code',
            lang: 'sql',
            code: "-- 1. copia o que vai mudar\nCREATE TABLE bkp_rel AS\n  SELECT * FROM relatorios WHERE status = 'travado';\n-- 2. confere quantas linhas\nSELECT count(*) FROM relatorios WHERE status = 'travado';\n-- 3. muda dentro de transação\nBEGIN;\nUPDATE relatorios SET status = 'pendente'\n  WHERE status = 'travado';\n-- 4. conferiu? só então COMMIT\nCOMMIT;",
            highlight: [2, 3, 5, 7, 8, 9, 11],
            note: 'Backup, contagem, transação e COMMIT só depois da conferência.',
          },
        },
        {
          title: 'MacGyver imprudente × consciente',
          kind: 'exemplo',
          body: [
            'A diferença não está na criatividade: está nos **cuidados que acompanham**. O imprudente resolve rápido e deixa dúvida. O consciente resolve rápido e deixa **rastro e saída**.',
            'No fim, o mais importante é **contar o que foi feito**: o time precisa saber que existe uma correção manual para consertar de verdade depois.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Imprudente', tone: 'coral', points: ['"Dei um UPDATE, funcionou."', 'Sem backup, sem aviso', 'Ninguém sabe o que mudou'] },
            right: { title: 'Consciente', tone: 'green', points: ['Backup + transação + conferência', 'Mensagem no canal com o que foi feito', 'Ticket para a correção definitiva'] },
          },
        },
        {
          title: 'Escreva o aviso',
          kind: 'pratica',
          body: ['Depois da correção manual, uma mensagem clara no canal do time evita que o improviso vire mistério.'],
          visual: {
            type: 'code',
            lang: 'text',
            code: 'Feito: 412 relatórios destravados (backup em bkp_rel).\nCausa: job travou às 19h12, ainda investigando.\nRisco: correção manual, não corrige a causa.\nPróximo passo: Rafa investiga segunda 9h.\nPlano de volta: restaurar bkp_rel.',
            highlight: [3, 5],
          },
          check: {
            type: 'aberta',
            context: ['Você destravou o job de relatórios com uma correção manual no sábado à noite, com backup. Segunda cedo o time precisa saber o que aconteceu.'],
            prompt: 'Escreva a mensagem para o canal do time contando o que foi feito, com o que fica pendente.',
            placeholder: 'Pessoal, sábado às 22h eu...',
            minChars: 180,
            rubric: [
              { criterion: 'Diz o que foi feito e quantos itens foram afetados' },
              { criterion: 'Informa que a causa raiz ainda não foi tratada' },
              { criterion: 'Menciona o backup ou o plano de volta' },
              { criterion: 'Indica o próximo passo com responsável ou prazo' },
            ],
            modelAnswer: [
              'Pessoal, sábado às 22h o job de relatórios estava travado desde 19h12 e eu destravei manualmente os 412 itens da fila. Fiz backup (tabela bkp_rel) antes e rodei o comando dentro de uma transação.',
              'Atenção: isso só tirou o cliente do problema, a causa raiz continua aberta. Se der algo estranho, dá para restaurar bkp_rel. Rafa, você pode investigar a causa segunda às 9h? Já abri o ticket TECH-510.',
            ],
            explanation: 'Transparência transforma o improviso em decisão do time. Quem lê sabe o que mudou, onde está o backup e quem cuida da causa.',
          },
        },
        {
          title: 'Quando acordar alguém',
          kind: 'conceito',
          body: [
            'Existe um instinto de "não incomodar ninguém no sábado". Mas incomodar um colega com pergunta pontual custa **minutos**; errar sozinho em produção pode custar **dias**. Pedir ajuda é parte do jogo de cintura.',
            'Se o risco for alto, a ação irreversível ou você não tiver certeza, **acorde o plantão**. Prefira a pergunta sem graça ao incidente.',
          ],
          visual: {
            type: 'table',
            columns: ['Situação', 'Ação'],
            rows: [
              ['reversível, runbook existe', 'faça e avise'],
              ['reversível, sem runbook, risco baixo', 'faça com backup e avise'],
              ['irreversível ou dado sensível', 'peça aprovação antes'],
              ['dúvida sobre o efeito', 'acorde o plantão'],
            ],
            highlightRows: [2, 3],
          },
          check: {
            type: 'mcq',
            prompt: 'Você não tem certeza se um UPDATE em produção é reversível e o dono do sistema está disponível por telefone. O que fazer?',
            options: [
              'Rodar mesmo assim, é sábado e ninguém vai notar',
              'Rodar com a conta de admin de outra pessoa',
              'Deixar o job travado até segunda sem avisar ninguém',
              'Ligar para o dono e alinhar antes de mexer',
            ],
            answer: 3,
            explanation: 'Na dúvida sobre reversibilidade, a ação certa é alinhar com quem é dono. Usar credencial alheia ou calar-se sobre o problema agrava o risco.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'O MacGyver de produção faz inventário, respeita linhas vermelhas, usa rede de segurança e **conta o que fez**. Criatividade sim, mas com dados e pessoas protegidos.',
            'Quando a ação for irreversível, tiver dado sensível ou a dúvida for grande, **chame quem decide**.',
          ],
          callout: { label: 'LEVE', text: 'Heroísmo silencioso é perigoso. O melhor improviso deixa rastro, saída e um colega sabendo.' },
          visual: {
            type: 'table',
            columns: ['Antes', 'Durante', 'Depois'],
            rows: [['inventário', 'backup + transação', 'avisar e registrar'], ['linhas vermelhas', 'segundo par de olhos', 'ticket da correção real']],
          },
        },
      ],
    },
  ],

  challenge: {
    title: 'Desafio: gambiarra consciente',
    intro: 'Atalhos fazem parte do trabalho. Aqui você mostra que sabe quando usá-los, como deixá-los seguros e onde parar.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Qual característica transforma uma gambiarra em "consciente"?',
        options: [
          'O código estar bem formatado e com testes',
          'Ter sido escrita por alguém sênior do time',
          'Ser decidida às claras, com dono, prazo e plano de volta',
          'Ela nunca ser vista por ninguém de fora do time',
        ],
        answer: 2,
        explanation: 'O que define a gambiarra consciente é a transparência e o controle: decisão aberta, dono, prazo e saída. A aparência do código é secundária.',
      },
      {
        type: 'multi',
        prompt: 'Quais itens fazem parte dos "quatro cintos de segurança" de uma gambiarra?',
        options: ['Feature flag', 'Prazo de validade com dono', 'Não contar para o PO', 'Plano de volta', 'Registro da dívida em ticket'],
        answers: [0, 1, 3, 4],
        explanation: 'Flag, prazo, plano de volta e registro são os quatro cintos. Esconder do PO faz o oposto: tira a visibilidade que torna a gambiarra segura.',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem o caminho de uma gambiarra consciente.',
        items: [
          'Avaliar urgência, reversibilidade e risco',
          'Combinar com o PO o que entra e o que fica de fora',
          'Implementar atrás de uma feature flag',
          'Subir e acompanhar, com a flag pronta para desligar',
          'Pagar a dívida no prazo combinado e remover a flag',
        ],
        explanation: 'Primeiro decida se vale; depois alinhe expectativas; implemente com a flag; suba e acompanhe; e por fim pague no prazo. O ticket com dono e prazo acompanha a gambiarra do começo ao fim: sem ele, ninguém cobra o pagamento e o provisório vira permanente.',
      },
      {
        type: 'mcq',
        prompt: 'Qual destes atalhos NÃO deve ser feito, mesmo sob pressão?',
        options: [
          'Deixar a chave de API de produção no código do repositório',
          'Usar uma planilha manual para a demo com dados fictícios',
          'Subir uma tela simplificada atrás de uma flag',
          'Rodar um script de correção em staging antes de produção',
        ],
        answer: 0,
        explanation: 'Chaves de produção no código criam um risco de segurança grave e difícil de reverter (a chave já vazou no histórico). As outras opções são provisórias, seguras e reversíveis.',
      },
      {
        type: 'mcq',
        prompt: 'Uma gambiarra foi subida atrás de uma feature flag e algo estranho aconteceu em produção. Qual é a primeira ação?',
        options: [
          'Investigar o código a fundo antes de mexer em qualquer coisa',
          'Apagar o commit da gambiarra do histórico do repositório',
          'Reiniciar todos os servidores para limpar o estado',
          'Desligar a flag e voltar ao comportamento anterior, depois investigar',
        ],
        answer: 3,
        explanation: 'A flag existe para isso: desligar é rápido e reversível. Mitigar primeiro, investigar depois.',
      },
      {
        type: 'aberta',
        context: ['Você fez uma exportação provisória em CSV para o financeiro, sem formatar valores, só para fechar o mês. Ela roda com um script na sua máquina.'],
        prompt: 'Escreva o comentário que acompanha o script e o ticket de dívida técnica, para que qualquer pessoa saiba o que fazer depois.',
        placeholder: '// PROVISÓRIO: ...',
        minChars: 180,
        rubric: [
          { criterion: 'Diz que a solução é provisória e o que ela não faz' },
          { criterion: 'Informa dono e data de revisão' },
          { criterion: 'Descreve o risco de manter assim' },
          { criterion: 'Aponta o que será feito de definitivo (ex.: exportação na aplicação)' },
        ],
        modelAnswer: [
          '// PROVISÓRIO para o fechamento de novembro. Gera CSV sem formatar valores e roda manualmente na máquina do dev. Dono: Caio. Revisar até 20/12 (TECH-530).',
          'Ticket TECH-530: criar exportação oficial na aplicação, com formatação e permissão de acesso. Risco: depende de uma pessoa e os dados ficam em máquina local. Prazo: 20/12.',
        ],
        explanation: 'O comentário ou o ticket precisam bastar para alguém sem contexto continuar. Dono, prazo, risco e definitivo são o mínimo.',
      },
      {
        type: 'aberta',
        context: ['O PO pede uma funcionalidade para a feira de amanhã e a versão certa levaria 2 semanas. Você vai propor uma versão provisória.'],
        prompt: 'Escreva a mensagem ao PO propondo a versão provisória de forma honesta, com o que entra, o que fica de fora e quando refaz.',
        placeholder: 'Oi! Consigo entregar uma versão provisória...',
        minChars: 180,
        rubric: [
          { criterion: 'Diz o que será entregue para amanhã' },
          { criterion: 'Diz o que ficará de fora ou será limitado' },
          { criterion: 'Informa o risco de usar fora do contexto combinado' },
          { criterion: 'Propõe quando a versão definitiva será feita' },
        ],
        modelAnswer: [
          'Oi! Consigo entregar para a feira uma versão provisória que mostra o fluxo principal. Ela não terá validação nem tela de erros, e funciona só para as contas da demo.',
          'Importante: não deve ser usada com clientes reais antes de refazermos. Se topar, abro o ticket e refaço a versão definitiva na primeira semana depois da feira. Combinado?',
        ],
        explanation: 'Transparência sobre o escopo e o risco transforma o PO em parceiro. O prazo para refazer é o que impede o provisório de virar permanente.',
      },
      {
        type: 'cenario',
        prompt: 'A demo para o cliente grande',
        start: 'pedido',
        passPoints: 10,
        nodes: {
          pedido: {
            speaker: 'PO apressado',
            text: ['16h. O PO: "O cliente grande vem amanhã às 10h e precisa ver a importação funcionando. Dá?" A versão correta leva duas semanas.'],
            choices: [
              ch('Dizer "não dá, leva duas semanas" e encerrar a conversa', 'escopo-recusa', 1, 'É honesto, mas deixa o PO sem alternativa. Uma proposta de provisório teria preservado a relação.'),
              ch('Propor uma versão provisória e perguntar o que é essencial mostrar', 'escopo', 3, 'Você oferece uma saída em vez de um "não", e começa pelo que realmente importa na demo.'),
              ch('Dizer "dá" e codar tudo correndo, sem combinar nada com ele', 'fim-ruim', 0, 'Prometer o impossível e correr sem alinhar leva a uma demo quebrada e a um PO surpreso.'),
            ],
          },
          'escopo-recusa': {
            speaker: 'PO apressado',
            text: ['O PO suspira: "Então vou dizer ao cliente que não temos nada."'],
            choices: [
              ch('Manter a recusa: "sem as duas semanas, não tem como"', 'fim-sem-demo', 0, 'Evita o risco técnico, mas o PO fica sem apoio e a empresa pode perder a venda por falta de alternativa.'),
              ch('Voltar atrás: "Espera, consigo uma versão provisória com limites"', 'escopo', 1, 'Corrigir o rumo salva a situação. Teria sido melhor oferecer a alternativa logo de cara, antes de o PO se frustrar.'),
            ],
          },
          escopo: {
            text: ['O PO diz: "Só preciso mostrar a importação do modelo de planilha dele, com 3 clientes de exemplo."'],
            choices: [
              ch('Usar uma cópia dos dados reais de clientes para convencer mais', 'fim-ruim', 0, 'Dados reais de pessoas num ambiente de demo são risco de privacidade. Sempre use dados fictícios ou anonimizados.'),
              ch('Liberar para todas as contas, para não ter de criar flag', 'fim-ruim', 0, 'Mais rápido, mas qualquer cliente real passa a usar uma importação sem validação. Gambiarra sem flag não tem como ser desligada: é risco real, não atalho.'),
              ch('Pôr atrás de flag só para a conta da demo, com dados fictícios', 'riscos', 3, 'Escopo mínimo, reversível e sem dados reais: gambiarra consciente.'),
            ],
          },
          riscos: {
            text: ['Na véspera, o PO pergunta: "Depois da demo a gente já vende para esse cliente com isso aí?"'],
            choices: [
              ch('Dizer que sim, que já dá para vender com isso', 'fim-ruim', 0, 'Vender o que não existe cria uma promessa que o time não consegue cumprir. Prejudica o cliente e a equipe.'),
              ch('Explicar que não valida dados e propor refazer antes do uso real', 'registro', 3, 'Transparência sobre limites evita que o provisório vá para produção real.'),
              ch('Desconversar e deixar o PO descobrir sozinho depois', 'fim-medio', 0, 'Omitir um limite que o PO precisa saber para decidir uma venda é esconder risco. O provisório acaba vendido como definitivo.'),
            ],
          },
          registro: {
            text: ['A demo foi um sucesso. Falta fechar o ciclo.'],
            choices: [
              ch('Abrir o ticket da dívida com dono, prazo e plano de volta', 'fim-bom', 3, 'Fechar o ciclo é o que diferencia gambiarra consciente de gambiarra esquecida.'),
              ch('Deixar para lá, afinal a demo já passou e deu certo', 'fim-medio', 1, 'A demo foi segura, mas sem registro o importador provisório vira permanente. Dívida invisível é a que mais cobra juros.'),
            ],
          },
          'fim-bom': { text: ['O cliente fecha o contrato, o PO confia mais em você e a versão definitiva entra na sprint seguinte.'], ending: { title: 'Atalho com cinto de segurança', tone: 'ok', text: 'Você viabilizou a demo, protegeu dados e deixou a dívida visível e com prazo.' } },
          'fim-medio': { text: ['A demo aconteceu, mas ninguém lembra do atalho. Seis meses depois o importador provisório ainda roda.'], ending: { title: 'Resolveu, mas ficou a dívida', tone: 'warn', text: 'A criatividade salvou o dia, mas faltou fechar o ciclo.' } },
          'fim-sem-demo': { text: ['O PO vai à reunião sem nada para mostrar e o cliente adia a decisão de compra.'], ending: { title: 'Porta fechada', tone: 'warn', text: 'Recusar foi honesto, mas sem alternativa o negócio ficou sem saída. Um provisório seguro e combinado teria ajudado.' } },
          'fim-ruim': { text: ['A demo quebra ou expõe algo que não deveria. O cliente desconfia e a equipe passa a semana apagando incêndio.'], ending: { title: 'Atalho que cobrou caro', tone: 'bad', text: 'Sem alinhamento, flag ou cuidado com dados, o improviso virou risco para o negócio.' } },
        },
        explanation: 'A trilha ideal oferece alternativa em vez de recusa, usa escopo mínimo com flag e dados fictícios, é transparente sobre limites e registra a dívida.',
      },
      {
        type: 'cenario',
        prompt: 'Sábado, 22h: o job travado',
        start: 'chamada',
        passPoints: 10,
        nodes: {
          chamada: {
            speaker: 'Colega estressado',
            text: ['Um colega manda mensagem: "O job de relatórios travou, o cliente precisa deles segunda cedo e o dono do sistema está viajando. Você consegue olhar?"'],
            visual: {
              type: 'logs',
              lines: [
                { ts: '21:40:11', level: 'ERROR', msg: 'job relatorio_diario travado' },
                { ts: '21:55:03', level: 'WARN', msg: 'fila de relatórios', fields: { itens: '412' }, highlight: true },
              ],
            },
            choices: [
              ch('Abrir o banco de produção e começar a corrigir as linhas', 'fim-ruim', 0, 'Sem runbook, backup nem alinhamento, um erro de WHERE pode corromper dados de clientes.'),
              ch('Responder "só segunda" sem olhar nada', 'fim-segunda', 1, 'Não arriscou dados, mas deixou o cliente sem relatório sem nem tentar o caminho seguro e documentado.'),
              ch('Checar runbook e permissões e tentar o reinício padrão', 'reinicio', 3, 'Começar pelo caminho documentado e reversível é o mais seguro e costuma resolver.'),
            ],
          },
          reinicio: {
            text: ['O reinício padrão não resolve: o job volta a travar. Há uma tabela com 412 itens "travado".'],
            choices: [
              ch('Rodar um UPDATE geral nos 412 itens em produção, sem backup', 'fim-ruim', 0, 'Sem backup nem transação, você não consegue voltar atrás. Um filtro errado pode afetar milhares de linhas.'),
              ch('Rodar o job em staging para reproduzir antes de tocar em produção', 'staging', 3, 'Reproduzir em staging gera informação sem risco. Improvisar é descobrir antes de agir.'),
              ch('Pedir a senha do dono do sistema por mensagem e usá-la', 'fim-ruim', 0, 'Usar credencial alheia quebra a auditoria e a segurança. Peça que o dono ou o plantão faça, ou obtenha acesso formal.'),
            ],
          },
          staging: {
            text: ['Em staging você reproduz: um item mal formatado trava o job inteiro. Corrigir o item destrava os outros 411.'],
            choices: [
              ch('Executar sozinho, com backup e transação, e avisar depois', 'execucao', 2, 'Seguro tecnicamente, mas sem alinhamento prévio. Funciona, mas o plantão deveria saber antes.'),
              ch('Ligar para o plantão e executar juntos, com backup e transação', 'execucao', 3, 'Segundo par de olhos e rede de segurança para o único passo que toca produção.'),
              ch('Executar sem backup, "é só um item"', 'fim-ruim', 0, 'Mesmo um item pode estar ligado a outros registros. Sem backup, o erro é irreversível.'),
            ],
          },
          execucao: {
            text: ['Os 411 relatórios saem. O item defeituoso fica de fora, marcado para análise. Agora, a comunicação.'],
            choices: [
              ch('Não contar nada, para o sistema não parecer frágil', 'fim-medio', 0, 'Esconder uma correção manual em produção impede que o time conserte a causa e deixa a próxima pessoa no escuro. Improviso escondido vira armadilha.'),
              ch('Avisar o canal: o que foi feito, o backup e o ticket da causa', 'fim-bom', 3, 'Transparência transforma improviso em decisão do time e deixa a causa raiz com dono.'),
            ],
          },
          'fim-bom': { text: ['Na segunda, o time lê o aviso, abre a investigação da causa raiz e o cliente recebe os relatórios no horário.'], ending: { title: 'MacGyver com rastro e rede', tone: 'ok', text: 'Você resolveu com o que tinha, sem arriscar dados, e deixou tudo documentado.' } },
          'fim-medio': { text: ['O problema foi resolvido, mas a causa continuou desconhecida e voltou duas semanas depois.'], ending: { title: 'Resolvido, mas silencioso', tone: 'warn', text: 'A criatividade funcionou, porém sem rastro nem aprendizado coletivo.' } },
          'fim-segunda': { text: ['Ninguém olha até segunda. O cliente começa a semana sem relatórios e o time descobre o problema junto com ele.'], ending: { title: 'Ficou para segunda', tone: 'warn', text: 'Não houve risco a dados, mas o caminho seguro e documentado (runbook e reinício padrão) nem foi tentado.' } },
          'fim-ruim': { text: ['O atalho dá errado: registros mudam sem rastro claro de quem mexeu nem de como desfazer. A recuperação leva dias e um cliente reclama.'], ending: { title: 'Heroísmo que saiu caro', tone: 'bad', text: 'Improvisar sem backup, alinhamento ou acesso apropriado coloca dados e pessoas em risco.' } },
        },
        explanation: 'Do runbook para a reprodução em staging e só então para produção, com backup, transação, segundo par de olhos e aviso ao time. Credencial alheia e UPDATE sem rede são linhas vermelhas.',
      },
    ],
  },
};
