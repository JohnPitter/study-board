import type { CodeByLang, CodeVar, FlowVisual, IoVisual, PerLang, Phase, TreeVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos (mesmo visual, estados diferentes) */
/* ------------------------------------------------------------------ */

const trocoIo = (over: Partial<IoVisual>): IoVisual => ({
  type: 'io',
  inputs: [
    { label: 'valor da compra', value: 'R$ 37,00' },
    { label: 'valor pago', value: 'R$ 50,00' },
  ],
  process: '?',
  outputs: [{ label: 'troco', value: '?' }],
  ...over,
});

const deliveryTree = (pagamentoAberto: boolean, state?: 'done'): TreeVisual => ({
  type: 'tree',
  nodes: [
    { id: 'app', label: 'Delivery', state },
    { id: 'cardapio', label: 'Cardápio', parent: 'app', state },
    { id: 'carrinho', label: 'Carrinho', parent: 'app', state },
    { id: 'pagamento', label: 'Pagamento', parent: 'app', state: state ?? (pagamentoAberto ? 'active' : undefined) },
    ...(pagamentoAberto
      ? [
          { id: 'ler', label: 'Ler dados', parent: 'pagamento', state },
          { id: 'conferir', label: 'Conferir', parent: 'pagamento', state },
          { id: 'avisar', label: 'Avisar', parent: 'pagamento', state },
        ]
      : []),
    { id: 'entrega', label: 'Entrega', parent: 'app', state },
  ],
  caption: pagamentoAberto ? 'A mesma pergunta, de novo, só para o Pagamento.' : 'Primeiro nível: as grandes partes do app.',
});

const loginFlow: FlowVisual = {
  type: 'flow',
  nodes: [
    { id: 'voce', label: 'Você', kind: 'user', x: 12, y: 26 },
    { id: 'tela', label: 'Tela de login', kind: 'client', x: 38, y: 74 },
    { id: 'servidor', label: 'Servidor', kind: 'server', x: 63, y: 26 },
    { id: 'cadastro', label: 'Cadastro', kind: 'db', x: 88, y: 74 },
  ],
  edges: [
    { from: 'voce', to: 'tela', label: 'e-mail + senha' },
    { from: 'tela', to: 'servidor', label: 'confere?' },
    { from: 'servidor', to: 'cadastro', label: 'busca' },
  ],
  activeNodes: ['voce', 'tela', 'servidor'],
  activeEdges: ['voce>tela', 'tela>servidor'],
  packets: [{ edge: 'voce>tela', label: 'entrada' }],
  badges: [{ node: 'servidor', text: 'processa', tone: 'info' }],
};

const algoritmoTroco = 'leia valorCompra\nleia valorPago\ntroco ← valorPago - valorCompra\nescreva troco';

/*
 * O mesmo algoritmo na linguagem escolhida. Os valores ficam escritos no código (no lugar de
 * `leia`) para as quatro linguagens terem as MESMAS 4 linhas: o destaque e o "linha N" do texto
 * servem para todas.
 */
function trocoEm(invertido: boolean): CodeByLang {
  const [a, b] = invertido ? ['valorCompra', 'valorPago'] : ['valorPago', 'valorCompra'];
  const [pa, pb] = invertido ? ['valor_compra', 'valor_pago'] : ['valor_pago', 'valor_compra'];
  return {
    javascript: `const valorCompra = 37;\nconst valorPago = 50;\nconst troco = ${a} - ${b};\nconsole.log(troco);`,
    python: `valor_compra = 37\nvalor_pago = 50\ntroco = ${pa} - ${pb}\nprint(troco)`,
    java: `int valorCompra = 37;\nint valorPago = 50;\nint troco = ${a} - ${b};\nSystem.out.println(troco);`,
    csharp: `int valorCompra = 37;\nint valorPago = 50;\nint troco = ${a} - ${b};\nConsole.WriteLine(troco);`,
  };
}

/** Memória do troco: Python usa snake_case nos nomes. `changed` marca o que a linha acabou de mudar. */
function memoriaTroco(compra: string, pago: string, troco: string, changed: [boolean, boolean, boolean]): PerLang<CodeVar[]> {
  const vars = (c: string, p: string): CodeVar[] => [
    { name: c, value: compra, changed: changed[0] || undefined },
    { name: p, value: pago, changed: changed[1] || undefined },
    { name: 'troco', value: troco, changed: changed[2] || undefined },
  ];
  const camel = vars('valorCompra', 'valorPago');
  return { javascript: camel, python: vars('valor_compra', 'valor_pago'), java: camel, csharp: camel };
}

const pedidoDuplo: CodeByLang = {
  javascript: 'const preco = 40;\nconst taxa = 5;\nlet total = preco + taxa;\ntotal = total * 2;\nconsole.log(total);',
  python: 'preco = 40\ntaxa = 5\ntotal = preco + taxa\ntotal = total * 2\nprint(total)',
  java: 'int preco = 40;\nint taxa = 5;\nint total = preco + taxa;\ntotal = total * 2;\nSystem.out.println(total);',
  csharp: 'int preco = 40;\nint taxa = 5;\nint total = preco + taxa;\ntotal = total * 2;\nConsole.WriteLine(total);',
};

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'pensamento-f1',
  title: 'Pensar como programador',
  summary: 'Entrada, processamento e saída; quebrar problemas em partes; e escrever algoritmos em português claro.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'pensamento-entrada-processamento-saida',
      title: 'Entrada, processamento e saída',
      minutes: 8,
      level: 'Iniciante',
      summary: 'Todo programa recebe algo, faz um trabalho e devolve um resultado.',
      objectives: [
        'Reconhecer entrada, processamento e saída em qualquer programa',
        'Descrever um programa como uma transformação de informações',
        'Aplicar o modelo numa calculadora de troco e num login',
        'Entender por que a mesma entrada gera sempre a mesma saída',
      ],
      steps: [
        {
          title: 'Todo programa transforma',
          kind: 'conceito',
          body: [
            'Pense em qualquer app do seu celular: banco, mapa, delivery. Por mais diferentes que pareçam, todos fazem a mesma coisa no fundo: **recebem informações, fazem algo com elas e devolvem um resultado**.',
            'Programadores chamam isso de **entrada → processamento → saída**. É o jeito mais simples de olhar para qualquer programa, do mais bobo ao mais complexo.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Antes de escrever uma linha de código, pergunte: o que entra, o que sai e o que acontece no meio?',
          },
          visual: {
            type: 'io',
            inputs: [{ label: 'o que você informa', value: '?' }],
            process: 'o programa\nfaz o trabalho',
            outputs: [{ label: 'o que você recebe', value: '?' }],
          },
        },
        {
          title: 'O caixa da padaria',
          kind: 'problema',
          body: [
            'Seu Antônio tem uma padaria e quer um programa que calcule o troco. Uma cliente comprou **R$ 37,00** em pão de queijo e café e pagou com uma nota de **R$ 50,00**.',
            'Antes de pensar em **como** calcular, separe as peças: o que o programa precisa **receber** para fazer o trabalho?',
          ],
          callout: {
            label: 'REPARE',
            text: 'Entradas são tudo o que o programa não sabe sozinho e precisa receber de fora: de quem digita, de um sensor, de outro sistema.',
          },
          visual: trocoIo({ active: 'input' }),
          check: {
            type: 'mcq',
            prompt: 'Qual destas informações é uma **entrada** da calculadora de troco?',
            options: ['O troco', 'O valor pago pela cliente', 'A mensagem "Obrigado, volte sempre"'],
            answer: 1,
            explanation:
              'O valor pago vem de fora: a cliente entrega a nota. O troco é calculado pelo programa (saída), e a mensagem de agradecimento também é algo que o programa mostra.',
          },
        },
        {
          title: 'O processamento',
          kind: 'exemplo',
          body: [
            'O processamento é a **regra** que transforma as entradas em saídas. Aqui a regra é uma conta: `troco = valor pago − valor da compra`.',
            'Com os números do exemplo: 50,00 − 37,00 = 13,00. O computador não entende de padaria; ele só segue a regra que alguém escreveu para ele.',
          ],
          visual: trocoIo({ process: 'troco =\npago − compra', active: 'process' }),
        },
        {
          title: 'A saída',
          kind: 'exemplo',
          body: [
            'A saída é o resultado entregue: **R$ 13,00** aparece na tela do caixa.',
            'Saída nem sempre é um número na tela. Pode ser um som, uma mensagem no WhatsApp, um arquivo salvo ou uma informação enviada para outro sistema.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Mesmas entradas + mesma regra = mesma saída. Uma compra de R$ 37,00 paga com R$ 50,00 dá R$ 13,00 de troco hoje, amanhã e em mil vezes seguidas.',
          },
          visual: trocoIo({ process: 'troco =\npago − compra', outputs: [{ label: 'troco', value: 'R$ 13,00' }], active: 'output' }),
        },
        {
          title: 'Outro exemplo: o login',
          kind: 'exemplo',
          body: [
            'Agora um caso que você usa todo dia: entrar num app com e-mail e senha.',
            '**Entradas:** o e-mail e a senha digitados. **Processamento:** o sistema procura o e-mail no cadastro e compara a senha. **Saída:** a tela inicial do app ou a mensagem "senha incorreta".',
          ],
          callout: {
            label: 'REPARE',
            text: 'Um programa pode ter várias saídas possíveis. Qual delas aparece depende das entradas: senha certa leva a um resultado, senha errada leva a outro.',
          },
          visual: loginFlow,
        },
        {
          title: 'Sua vez: o app de entrega',
          kind: 'pratica',
          body: [
            'Pense num app de entrega de comida. Você escolhe os pratos e informa o endereço. O app mostra o valor total e o tempo estimado de entrega.',
            'Tente separar sozinho(a): o que é entrada, o que é processamento e o que é saída? Depois responda o teste abaixo.',
          ],
          visual: {
            type: 'io',
            inputs: [
              { label: 'pratos escolhidos', value: '2 marmitas + 1 suco' },
              { label: 'endereço', value: 'Rua das Flores, 120' },
            ],
            process: 'somar os preços\n+ taxa de entrega\nestimar o tempo',
            outputs: [
              { label: 'valor total', value: 'R$ 52,00' },
              { label: 'tempo estimado', value: '35 min' },
            ],
          },
          check: {
            type: 'multi',
            prompt: 'Marque tudo o que é **saída** do app de entrega.',
            options: ['O valor total do pedido', 'O endereço de entrega', 'O tempo estimado', 'Os pratos escolhidos'],
            answers: [0, 2],
            explanation:
              'Valor total e tempo estimado são calculados pelo app e mostrados para você: saídas. Endereço e pratos são informações que você fornece: entradas.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Todo programa pode ser descrito como **entrada → processamento → saída**.',
            'Entradas vêm de fora; o processamento é a regra; a saída é o resultado entregue. A mesma entrada com a mesma regra gera sempre a mesma saída.',
            'Na próxima lição você vai aprender a quebrar um problema grande em pedaços pequenos, cada um com sua própria entrada e saída.',
          ],
          visual: {
            type: 'table',
            columns: ['Programa', 'Entrada', 'Processamento', 'Saída'],
            rows: [
              ['Troco', 'compra, valor pago', 'pago − compra', 'troco'],
              ['Login', 'e-mail, senha', 'buscar e comparar', 'entrou ou erro'],
              ['Entrega', 'pratos, endereço', 'somar e estimar', 'total, tempo'],
            ],
            highlightCols: [2],
            caption: 'O processamento é a regra que liga a entrada à saída.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'pensamento-decomposicao',
      title: 'Quebrando problemas em partes',
      minutes: 9,
      level: 'Iniciante',
      summary: 'Decomposição: transformar um problema assustador numa lista de tarefas pequenas.',
      objectives: [
        'Explicar o que é decomposição',
        'Quebrar um problema grande em partes menores, nível por nível',
        'Saber quando uma parte já está pequena o bastante',
        'Ordenar partes que dependem umas das outras',
      ],
      steps: [
        {
          title: 'Um problema grande demais',
          kind: 'problema',
          body: [
            'Imagine que pediram para você "fazer um app de delivery". Por onde começar? Assim, inteiro, parece impossível.',
            'Todo programador sente isso, inclusive os experientes. A saída não é ser genial: é **quebrar o problema em partes menores** até cada parte ser simples de resolver.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Um problema grande é só um monte de problemas pequenos que ainda não foram separados.',
          },
          visual: {
            type: 'flow',
            nodes: [{ id: 'app', label: 'App de delivery', icon: 'package', x: 50, y: 50 }],
            edges: [],
            badges: [{ node: 'app', text: 'por onde começo?', tone: 'warn' }],
          },
        },
        {
          title: 'Decomposição',
          kind: 'conceito',
          body: [
            'Esse truque tem nome: **decomposição**. Você olha para o problema e pergunta: "quais partes formam isso?".',
            'O app de delivery, por exemplo, tem pelo menos quatro partes: mostrar o **cardápio**, montar o **carrinho**, fazer o **pagamento** e acompanhar a **entrega**.',
          ],
          visual: deliveryTree(false),
        },
        {
          title: 'Quebrando de novo',
          kind: 'exemplo',
          body: [
            'Cada parte ainda pode ser grande. Então você repete a pergunta: o que forma o **Pagamento**?',
            'Ler os dados do cartão ou do Pix, conferir se o pagamento foi aprovado e avisar o restaurante. Cada uma dessas tarefas já é bem menor que "fazer o pagamento".',
          ],
          callout: {
            label: 'REPARE',
            text: 'É sempre a mesma pergunta, repetida em cada nível. É isso que transforma um problema assustador numa lista de tarefas.',
          },
          visual: deliveryTree(true),
        },
        {
          title: 'Quando parar de quebrar',
          kind: 'conceito',
          body: [
            'Pare quando o passo estiver tão claro que você sabe exatamente como fazê-lo, sem precisar pensar em mais nada.',
            '"Fazer o pagamento" ainda é vago. "Mostrar o QR Code do Pix na tela" é concreto: dá para executar.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Ainda grande demais',
              points: ['Fazer o pagamento', 'Cuidar da entrega', 'Deixar o app bonito'],
              tone: 'coral',
            },
            right: {
              title: 'Pequeno o bastante',
              points: ['Mostrar o QR Code do Pix na tela', 'Mostrar o nome do entregador', 'Somar os preços do carrinho'],
              tone: 'green',
            },
          },
          check: {
            type: 'mcq',
            prompt: 'Qual destas tarefas já está pequena o bastante para ser executada?',
            options: [
              'Organizar a festa de aniversário',
              'Mandar no grupo da família a data e o horário da festa',
              'Resolver a comida da festa',
            ],
            answer: 1,
            explanation:
              'Mandar a mensagem com data e horário é uma ação concreta e única. As outras ainda escondem várias subtarefas: quem convidar, o que comprar, quem cozinha...',
          },
        },
        {
          title: 'Depois de quebrar, ordene',
          kind: 'exemplo',
          body: [
            'Decomposição não é coisa só de computador. Uma receita de bolo é um problema já decomposto: "fazer um bolo" vira separar ingredientes, preparar a massa, assar e desenformar.',
            'Repare que algumas partes **dependem** de outras: não dá para assar antes de preparar a massa. Por isso, depois de quebrar, você também precisa **ordenar**.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'separar', label: 'Separar ingredientes', icon: 'list-checks', x: 12, y: 28 },
              { id: 'massa', label: 'Preparar a massa', icon: 'utensils', x: 38, y: 72 },
              { id: 'assar', label: 'Assar 40 min', icon: 'flame', x: 63, y: 28 },
              { id: 'desenformar', label: 'Desenformar', icon: 'package', x: 88, y: 72 },
            ],
            edges: [
              { from: 'separar', to: 'massa' },
              { from: 'massa', to: 'assar', label: 'depende' },
              { from: 'assar', to: 'desenformar' },
            ],
            activeNodes: ['massa', 'assar'],
            activeEdges: ['massa>assar'],
          },
        },
        {
          title: 'Sua vez: o almoço de domingo',
          kind: 'pratica',
          body: [
            'Você vai fazer o almoço de domingo para a família: arroz, feijão e frango.',
            'Pense nas partes e na ordem. O que precisa acontecer primeiro? O que pode acontecer ao mesmo tempo?',
          ],
          visual: {
            type: 'tree',
            nodes: [
              { id: 'almoco', label: 'Almoço' },
              { id: 'comprar', label: 'Comprar', parent: 'almoco' },
              { id: 'cozinhar', label: 'Cozinhar', parent: 'almoco', state: 'active' },
              { id: 'arroz', label: 'Arroz', parent: 'cozinhar' },
              { id: 'feijao', label: 'Feijão', parent: 'cozinhar' },
              { id: 'frango', label: 'Frango', parent: 'cozinhar' },
              { id: 'servir', label: 'Servir', parent: 'almoco' },
            ],
            caption: 'Arroz, feijão e frango podem ir ao fogo ao mesmo tempo.',
          },
          check: {
            type: 'order',
            prompt: 'Coloque as partes do almoço na ordem em que precisam acontecer.',
            items: [
              'Fazer a lista de compras',
              'Comprar os ingredientes no mercado',
              'Cozinhar o arroz, o feijão e o frango',
              'Servir o almoço',
            ],
            explanation:
              'A lista vem antes do mercado; sem ingredientes não há o que cozinhar; e só dá para servir o que já está pronto. Dentro de "cozinhar", as três panelas podem ir juntas: nem tudo precisa ser em fila.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Decomposição** é quebrar um problema grande em partes menores, repetindo a pergunta "quais partes formam isso?" até cada parte ficar clara.',
            'Depois de quebrar, **ordene**: descubra o que depende do quê e o que pode acontecer ao mesmo tempo.',
            'Cada parte pequena vira um conjunto de instruções. Na próxima lição você vai escrever essas instruções em **pseudocódigo**.',
          ],
          visual: deliveryTree(true, 'done'),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'pensamento-pseudocodigo',
      title: 'Algoritmos em português: pseudocódigo',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Sequência, precisão e ambiguidade: o computador faz exatamente o que foi dito.',
      objectives: [
        'Definir algoritmo como uma sequência finita de passos precisos',
        'Ler e escrever pseudocódigo simples em português',
        'Acompanhar a execução linha a linha, observando a memória',
        'Identificar instruções ambíguas e reescrevê-las com precisão',
      ],
      steps: [
        {
          title: 'O que é um algoritmo',
          kind: 'conceito',
          body: [
            'Um **algoritmo** é uma sequência de passos, em ordem, que resolve um problema. Receita de bolo, manual de montar móvel e o caminho que o GPS manda seguir são algoritmos.',
            'Para um computador seguir um algoritmo, os passos precisam ser **precisos** (sem margem para interpretação) e **ter fim** (o algoritmo precisa terminar).',
          ],
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: algoritmoTroco,
            note: 'O algoritmo do troco, escrito em pseudocódigo.',
          },
        },
        {
          title: 'Pseudocódigo',
          kind: 'conceito',
          body: [
            '**Pseudocódigo** é escrever o algoritmo em português, mas com a organização de um programa: uma instrução por linha, lida de cima para baixo.',
            'Algumas palavras têm significado fixo: `leia` recebe uma entrada, `escreva` mostra uma saída e `←` guarda um valor numa **variável**, que é uma caixinha com nome na memória.',
          ],
          callout: {
            label: 'REPARE',
            text: 'A seta `←` se lê "recebe". `troco ← 13` quer dizer: a caixinha chamada troco recebe o valor 13.',
          },
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: algoritmoTroco,
            highlight: [3],
            note: 'Linha 3: a variável troco recebe o resultado da conta.',
          },
        },
        {
          title: 'Executando linha a linha',
          kind: 'exemplo',
          body: [
            'O computador executa **uma linha de cada vez, em ordem**. Vamos acompanhar com uma compra de 37 paga com 50.',
            'Ao lado está o mesmo algoritmo escrito em **{{js=JavaScript | py=Python | java=Java | cs=C#}}**: os dois valores já vêm escritos no código (no lugar de `leia`), a seta `←` vira `=` e `escreva` vira `{{js=console.log | py=print | java=System.out.println | cs=Console.WriteLine}}`.',
            'Linhas 1 e 2: o programa guarda os dois valores, cada um na sua caixinha (variável). Veja a tabela **Memória** ao lado do código.',
          ],
          visual: {
            type: 'code',
            code: trocoEm(false),
            highlight: [1, 2],
            vars: memoriaTroco('37', '50', '—', [true, true, false]),
            output: [],
          },
        },
        {
          title: 'Calculando e mostrando',
          kind: 'exemplo',
          body: [
            'Linha 3: o computador calcula 50 − 37 e guarda o resultado, 13, na caixinha `troco`.',
            'Linha 4: `{{js=console.log(troco) | py=print(troco) | java=System.out.println(troco) | cs=Console.WriteLine(troco)}}` mostra 13 no console. Não há mais linhas, então o algoritmo termina.',
          ],
          visual: {
            type: 'code',
            code: trocoEm(false),
            highlight: [3, 4],
            vars: memoriaTroco('37', '50', '13', [false, false, true]),
            output: ['13'],
          },
        },
        {
          title: 'O computador faz exatamente o que foi dito',
          kind: 'problema',
          body: [
            'Agora o mesmo algoritmo com um defeito: na linha 3, a conta foi escrita ao contrário.',
            'O computador **não percebe** o erro. Ele calcula 37 − 50 e mostra −13. Ele não sabe o que você quis dizer; só executa o que está escrito.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Um bug não é o computador errando: é a instrução dizendo algo diferente do que você queria.',
          },
          visual: {
            type: 'code',
            code: trocoEm(true),
            highlight: [3],
            vars: memoriaTroco('37', '50', '-13', [false, false, true]),
            output: ['-13'],
            note: 'A ordem da subtração foi trocada.',
          },
        },
        {
          title: 'Ambiguidade: a inimiga',
          kind: 'conceito',
          body: [
            'Pessoas entendem frases vagas pelo contexto. Computadores não. "Coloque um pouco de sal" funciona com gente; um programa precisa de "coloque 5 gramas de sal".',
            'Uma instrução precisa diz **o quê** fazer, **quanto** e **quando parar**.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Ambíguo',
              points: ['Ande um pouco', 'Espere o arroz ficar bom', 'Repita algumas vezes'],
              tone: 'coral',
            },
            right: {
              title: 'Preciso',
              points: ['Ande 10 passos para a frente', 'Cozinhe por 20 minutos em fogo baixo', 'Repita 3 vezes'],
              tone: 'green',
            },
          },
          check: {
            type: 'mcq',
            prompt: 'Qual instrução é precisa o bastante para um computador?',
            options: ['Aumente o volume um pouco', 'Aumente o volume em 2 níveis', 'Deixe o volume num nível agradável'],
            answer: 1,
            explanation: '"2 níveis" é um valor exato. "Um pouco" e "agradável" dependem da interpretação de quem lê.',
          },
        },
        {
          title: 'Sua vez: seja o computador',
          kind: 'pratica',
          body: [
            'Leia o algoritmo ao lado com atenção, linha a linha, como se você fosse o computador.',
            'Ele calcula quanto custam **dois pedidos iguais**, cada um com taxa de entrega. Qual valor aparece no console?',
          ],
          visual: {
            type: 'code',
            code: pedidoDuplo,
            vars: [
              { name: 'preco', value: '?' },
              { name: 'taxa', value: '?' },
              { name: 'total', value: '?' },
            ],
            output: [],
            note: 'Dica: a linha 4 usa o valor que total já tem.',
          },
          check: {
            type: 'output',
            prompt: 'O que o algoritmo escreve no console?',
            code: pedidoDuplo,
            answer: '90',
            explanation:
              'Na linha 3, total recebe 40 + 5 = 45. Na linha 4, total recebe 45 * 2 = 90 (o valor antigo é substituído). A linha 5 escreve 90.',
          },
        },
        {
          title: 'Resumo da fase',
          kind: 'resumo',
          body: [
            'Um **algoritmo** é uma sequência finita de passos precisos. **Pseudocódigo** é escrevê-lo em português organizado, uma instrução por linha.',
            'O computador executa linha a linha, de cima para baixo, e faz **exatamente** o que está escrito: nem mais, nem menos.',
            'Você viu as três ideias da fase. Agora encare o **desafio**: 70% de acerto destrava a próxima fase.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'problema', label: 'Problema', icon: 'puzzle', x: 12, y: 28 },
              { id: 'partes', label: 'Partes pequenas', icon: 'split', x: 38, y: 72 },
              { id: 'algoritmo', label: 'Pseudocódigo', icon: 'list-ordered', x: 63, y: 28 },
              { id: 'programa', label: 'Programa', icon: 'code', x: 88, y: 72 },
            ],
            edges: [
              { from: 'problema', to: 'partes', label: 'decompor' },
              { from: 'partes', to: 'algoritmo', label: 'escrever passos' },
              { from: 'algoritmo', to: 'programa', label: 'próximas fases', dashed: true },
            ],
            activeNodes: ['problema', 'partes', 'algoritmo'],
            activeEdges: ['problema>partes', 'partes>algoritmo'],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: pensar como programador',
    intro: 'Dez questões sobre entrada, processamento e saída, decomposição e pseudocódigo. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt:
          'No app do banco, você digita o valor de um Pix e a chave de quem vai receber. Qual destas opções é uma **saída** desse programa?',
        options: ['O valor digitado', 'A chave Pix de quem vai receber', 'O comprovante da transferência', 'O teclado do celular'],
        answer: 2,
        explanation:
          'O comprovante é o resultado que o app entrega depois de processar a transferência. Valor e chave são entradas que você informa; o teclado é só o meio de digitar.',
      },
      {
        type: 'multi',
        prompt: 'Uma balança de supermercado calcula o preço das frutas. Marque **todas as entradas**.',
        options: [
          'O peso das frutas colocadas na balança',
          'O código da fruta digitado pelo funcionário',
          'A etiqueta impressa com o preço',
          'O valor total mostrado no visor',
        ],
        answers: [0, 1],
        explanation:
          'Peso e código vêm de fora (do sensor da balança e do teclado). A etiqueta e o valor no visor são saídas: o resultado do cálculo peso × preço por quilo.',
      },
      {
        type: 'numeric',
        prompt: 'Um programa de troco recebe compra = R$ 23,75 e valor pago = R$ 30,00. Qual é a saída?',
        answer: 6.25,
        unit: 'R$',
        explanation: 'troco = pago − compra = 30,00 − 23,75 = 6,25.',
      },
      {
        type: 'mcq',
        prompt: 'O que é **decomposição**?',
        options: [
          'Escrever o programa inteiro de uma vez só',
          'Quebrar um problema grande em partes menores e mais fáceis de resolver',
          'Apagar as partes do programa que têm erro',
          'Traduzir pseudocódigo para uma linguagem de programação',
        ],
        answer: 1,
        explanation:
          'Decompor é dividir o problema em partes menores, repetindo a divisão até cada parte ficar clara o bastante para ser resolvida.',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem os passos para mandar um Pix pelo app do banco.',
        items: [
          'Abrir o app do banco',
          'Escolher a opção Pix',
          'Digitar a chave e o valor',
          'Confirmar com a senha',
          'Ver o comprovante',
        ],
        explanation:
          'Cada passo depende do anterior: sem abrir o app não há opção Pix; sem chave e valor não há o que confirmar; o comprovante só existe depois da confirmação.',
      },
      {
        type: 'output',
        prompt: 'O que este algoritmo escreve?',
        code: {
          javascript: 'let a = 7;\nlet b = 3;\na = a + b;\nb = a - b;\nconsole.log(b);',
          python: 'a = 7\nb = 3\na = a + b\nb = a - b\nprint(b)',
          java: 'int a = 7;\nint b = 3;\na = a + b;\nb = a - b;\nSystem.out.println(b);',
          csharp: 'int a = 7;\nint b = 3;\na = a + b;\nb = a - b;\nConsole.WriteLine(b);',
        },
        answer: '7',
        explanation:
          'Linha 3: a recebe 7 + 3 = 10. Linha 4: b recebe a − b = 10 − 3 = 7. Repare que a linha 4 usa o valor **novo** de a, porque a linha 3 já foi executada.',
      },
      {
        type: 'bugline',
        prompt: 'Este algoritmo deveria calcular a média de **duas** notas. Em qual linha está o bug?',
        code: {
          javascript: 'const nota1 = 8;\nconst nota2 = 6;\nconst soma = nota1 + nota2;\nconst media = soma / 3;\nconsole.log(media);',
          python: 'nota1 = 8\nnota2 = 6\nsoma = nota1 + nota2\nmedia = soma / 3\nprint(media)',
          java: 'double nota1 = 8;\ndouble nota2 = 6;\ndouble soma = nota1 + nota2;\ndouble media = soma / 3;\nSystem.out.println(media);',
          csharp: 'double nota1 = 8;\ndouble nota2 = 6;\ndouble soma = nota1 + nota2;\ndouble media = soma / 3;\nConsole.WriteLine(media);',
        },
        answer: 4,
        explanation:
          'A média de duas notas é a soma dividida por 2. A linha 4 divide por 3, e o computador faz a conta errada sem reclamar, porque executa exatamente o que está escrito.',
      },
      {
        type: 'mcq',
        prompt: 'Qual instrução é precisa o bastante para um robô de cozinha seguir?',
        options: [
          'Bata a massa até ficar boa',
          'Bata a massa por 3 minutos na velocidade 2',
          'Bata a massa bastante',
          'Bata a massa como a sua avó faria',
        ],
        answer: 1,
        explanation:
          'Só a segunda diz exatamente quanto tempo e em qual velocidade. "Ficar boa", "bastante" e "como a avó faria" dependem da interpretação de quem lê.',
      },
      {
        type: 'multi',
        prompt: 'Sobre como o computador executa um algoritmo, marque as afirmações **verdadeiras**.',
        options: [
          'Executa uma linha de cada vez, de cima para baixo',
          'Corrige sozinho as instruções que parecem erradas',
          'Faz exatamente o que está escrito, mesmo que não seja o que você quis',
          'Entende instruções vagas como "um pouco" pelo contexto',
        ],
        answers: [0, 2],
        explanation:
          'O computador segue as linhas em ordem e faz literalmente o que está escrito. Ele não adivinha a sua intenção, não corrige erros sozinho e não interpreta palavras vagas.',
      },
      {
        type: 'numeric',
        prompt: 'Um algoritmo executa `x ← 4`, depois `x ← x * 3` e depois `x ← x - 2`. Qual é o valor final de x?',
        answer: 10,
        explanation: 'x começa em 4; depois recebe 4 * 3 = 12; por fim recebe 12 − 2 = 10.',
      },
    ],
  },
};
