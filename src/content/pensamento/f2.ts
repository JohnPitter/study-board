import type { CodeVisual, Phase, TableVisual } from '../types';

/* Todos os exemplos usam JavaScript simples. */
const js = (code: string, o: Partial<CodeVisual> = {}): CodeVisual => ({ type: 'code', lang: 'js', code, ...o });

const verdade = (over: Partial<TableVisual>): TableVisual => ({
  type: 'table',
  columns: ['A', 'B', 'A && B (E)', 'A || B (OU)'],
  rows: [
    ['true', 'true', 'true', 'true'],
    ['true', 'false', 'false', 'true'],
    ['false', 'true', 'false', 'true'],
    ['false', 'false', 'false', 'false'],
  ],
  ...over,
});

const ifElse = 'let idade = 17;\nif (idade >= 18) {\n  console.log("Pode entrar");\n} else {\n  console.log("Menor de idade");\n}';
const whileCode = 'let contador = 1;\nwhile (contador <= 3) {\n  console.log(contador);\n  contador = contador + 1;\n}';
const descontoCode = 'function comDesconto(preco, percentual) {\n  return preco - preco * percentual / 100;\n}\nconsole.log(comDesconto(200, 10));';

export const phase: Phase = {
  id: 'pensamento-f2',
  title: 'Lógica de programação',
  summary: 'Condições, repetições e operadores lógicos: como decidir e repetir sem se perder.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'pensamento-variaveis-tipos',
      title: 'Variáveis e tipos de dados',
      minutes: 9,
      level: 'Iniciante',
      summary: 'Variáveis são caixinhas com nome; cada valor tem um tipo que define o que dá para fazer com ele.',
      objectives: [
        'Criar variáveis e guardar valores nelas',
        'Diferenciar número, texto e booleano',
        'Entender por que "5" e 5 se comportam de formas diferentes',
        'Atualizar o valor de uma variável ao longo do programa',
      ],
      steps: [
        {
          title: 'Uma caixinha com nome',
          kind: 'conceito',
          body: [
            'Na fase anterior você viu que o programa guarda valores na memória. Uma **variável** é uma caixinha com **nome** que guarda um valor para você usar depois.',
            'Em JavaScript, criamos uma assim: `let idade = 25;`. Leia: "crie uma variável chamada `idade` e guarde 25 nela".',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O nome é o rótulo da caixinha. Escolha nomes que digam o que está dentro: `preco`, não `x`.' },
          visual: js('let idade = 25;', { highlight: [1], vars: [{ name: 'idade', value: '25', changed: true }] }),
        },
        {
          title: 'Várias variáveis juntas',
          kind: 'exemplo',
          body: [
            'Um programa usa muitas caixinhas ao mesmo tempo. Na padaria do Seu Antônio: o produto, o preço e a quantidade vendida.',
            'Cada linha cria uma caixinha. Na linha 4, o computador usa os valores guardados para calcular o total.',
          ],
          visual: js('let produto = "Pão";\nlet preco = 0.8;\nlet quantidade = 10;\nlet total = preco * quantidade;', {
            highlight: [1, 2, 3, 4],
            vars: [
              { name: 'produto', value: '"Pão"', changed: true },
              { name: 'preco', value: '0.8', changed: true },
              { name: 'quantidade', value: '10', changed: true },
              { name: 'total', value: '8', changed: true },
            ],
            note: 'Números decimais usam ponto: 0.8, não 0,8.',
          }),
        },
        {
          title: 'Tipos de dados',
          kind: 'conceito',
          body: [
            'Todo valor tem um **tipo**. Os três mais comuns: **número** (42, 0.8), **texto** ou *string* (entre aspas) e **booleano**, que só pode ser `true` ou `false`.',
            'O tipo define o que dá para fazer: somar números faz sentido; "somar" textos junta um depois do outro; um booleano responde sim ou não.',
          ],
          visual: {
            type: 'table',
            columns: ['Tipo', 'Exemplos', 'Serve para'],
            rows: [
              ['número', '42   0.8   -3', 'contas, idades, preços'],
              ['texto', '"Pão"   "Olá!"', 'nomes, mensagens'],
              ['booleano', 'true   false', 'respostas sim/não'],
            ],
            caption: 'Texto sempre vai entre aspas; número e booleano, não.',
          },
        },
        {
          title: 'O perigo do "5"',
          kind: 'problema',
          body: [
            '`"5"` com aspas é **texto**; `5` sem aspas é **número**. Parecem iguais, mas o `+` age diferente em cada um.',
            'Com textos, `+` **junta**: `"5" + "3"` vira `"53"`. Com números, soma: `5 + 3` vira `8`. Para converter texto em número, use `Number("5")`.',
          ],
          callout: { label: 'REPARE', text: 'Um valor digitado num formulário chega como texto. Converta antes de fazer contas.' },
          visual: js('let a = "5";\nlet b = "3";\nlet junto = a + b;\nlet soma = Number(a) + Number(b);', {
            highlight: [3, 4],
            vars: [
              { name: 'a', value: '"5"' },
              { name: 'b', value: '"3"' },
              { name: 'junto', value: '"53"', changed: true },
              { name: 'soma', value: '8', changed: true },
            ],
          }),
          check: {
            type: 'mcq',
            prompt: 'Em JavaScript, qual é o resultado de `"2" + "4"`?',
            options: ['6', '"24"', '"2 + 4"', 'dá erro'],
            answer: 1,
            explanation: 'Os dois valores são **texto** (têm aspas), então o `+` junta um depois do outro e produz o texto "24". Para somar, seria preciso converter com `Number`.',
          },
        },
        {
          title: 'Variáveis mudam',
          kind: 'exemplo',
          body: [
            'O nome "variável" vem daí: o valor pode **variar**. Para trocar o conteúdo da caixinha, escreva o nome de novo sem `let`.',
            'Repare que a conta usa o valor **atual**: na linha 2, `saldo - 30` é 100 − 30 = 70, e esse 70 substitui o 100.',
          ],
          visual: js('let saldo = 100;\nsaldo = saldo - 30;\nsaldo = saldo + 10;\nconsole.log(saldo);', {
            highlight: [2],
            vars: [{ name: 'saldo', value: '70', changed: true }],
            note: 'Depois da linha 2. O valor 100 foi substituído.',
          }),
        },
        {
          title: 'Sua vez: acompanhe a memória',
          kind: 'pratica',
          body: [
            'Execute o código ao lado como se fosse o computador: uma linha por vez, atualizando as caixinhas.',
            'Atenção ao último `console.log`: ele junta textos e um número.',
          ],
          visual: js('let nome = "Ana";\nlet idade = 20;\nidade = idade + 1;\nconsole.log(nome + " tem " + idade);', {
            vars: [
              { name: 'nome', value: '?' },
              { name: 'idade', value: '?' },
            ],
          }),
          check: {
            type: 'output',
            prompt: 'O que aparece no console?',
            code: 'let nome = "Ana";\nlet idade = 20;\nidade = idade + 1;\nconsole.log(nome + " tem " + idade);',
            answer: 'Ana tem 21',
            explanation: 'idade começa em 20 e a linha 3 a troca por 20 + 1 = 21. Depois o `+` junta "Ana", " tem " e 21 num único texto.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Variável** é uma caixinha com nome que guarda um valor e pode ser atualizada. Todo valor tem um **tipo**: número, texto ou booleano.',
            'Cuidado com texto que parece número: `"5"` não é `5`. Na próxima lição, você usa booleanos para o programa **tomar decisões**.',
          ],
          visual: {
            type: 'table',
            columns: ['Ideia', 'Exemplo'],
            rows: [
              ['criar variável', 'let preco = 0.8;'],
              ['atualizar', 'preco = preco + 1;'],
              ['converter texto', 'Number("5")'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'pensamento-condicionais',
      title: 'Condicionais e lógica booleana',
      minutes: 11,
      level: 'Iniciante',
      summary: 'if/else, comparações e os operadores E, OU e NÃO: como o programa decide o que fazer.',
      objectives: [
        'Escrever decisões com if, else if e else',
        'Comparar valores e obter true ou false',
        'Combinar condições com E (&&), OU (||) e NÃO (!)',
        'Ler uma tabela-verdade',
      ],
      steps: [
        {
          title: 'Decidir é parte da vida',
          kind: 'problema',
          body: [
            'Antes de sair de casa, você pergunta: "está chovendo?". Se sim, leva o guarda-chuva; se não, deixa em casa. A resposta decide o caminho.',
            'Programas fazem isso o tempo todo: o app só libera a compra **se** o saldo for suficiente.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'pergunta', label: 'Está chovendo?', kind: 'box', x: 18, y: 50 },
              { id: 'sim', label: 'Levar guarda-chuva', kind: 'service', x: 82, y: 25 },
              { id: 'nao', label: 'Sair sem nada', kind: 'box', x: 82, y: 75 },
            ],
            edges: [
              { from: 'pergunta', to: 'sim', label: 'sim' },
              { from: 'pergunta', to: 'nao', label: 'não' },
            ],
            activeNodes: ['pergunta'],
          },
        },
        {
          title: 'if e else',
          kind: 'conceito',
          body: [
            'O `if` ("se") testa uma **condição**. Se ela for verdadeira, roda o bloco entre chaves. O `else` ("senão") roda quando ela é falsa.',
            'Aqui a condição é `idade >= 18`. Com `idade = 17`, o resultado é `false`.',
          ],
          visual: js(ifElse, { highlight: [2], vars: [{ name: 'idade', value: '17' }], note: 'O computador avalia a condição da linha 2.' }),
        },
        {
          title: 'Qual caminho foi seguido?',
          kind: 'exemplo',
          body: [
            'Como `17 >= 18` é falso, o bloco do `if` é **pulado** e o do `else` roda. Só um dos dois caminhos é executado.',
            'Para mais de duas opções, use `else if`: o computador testa as condições em ordem e roda o **primeiro** bloco cuja condição for verdadeira.',
          ],
          callout: { label: 'REPARE', text: 'Nunca rodam os dois blocos de um if/else: é um ou o outro.' },
          visual: js(ifElse, {
            highlight: [4, 5],
            vars: [{ name: 'idade', value: '17' }],
            output: ['Menor de idade'],
          }),
        },
        {
          title: 'Comparações dão true ou false',
          kind: 'conceito',
          body: [
            'A condição de um `if` é uma **comparação**, e o resultado dela é sempre um booleano: `true` ou `false`.',
            'Cuidado com o `=`: um sinal **guarda** um valor (`x = 5`); três sinais **comparam** (`x === 5`).',
          ],
          visual: {
            type: 'table',
            columns: ['Operador', 'Significa', 'Exemplo', 'Resultado'],
            rows: [
              ['>=', 'maior ou igual', '18 >= 18', 'true'],
              ['<', 'menor que', '10 < 3', 'false'],
              ['===', 'igual a', '5 === 5', 'true'],
              ['!==', 'diferente de', '5 !== 5', 'false'],
            ],
            highlightCols: [3],
          },
        },
        {
          title: 'E: as duas precisam valer',
          kind: 'conceito',
          body: [
            'Às vezes uma condição só não basta. Para entrar numa festa: ter **ingresso E** ter 18 anos ou mais. O operador **E** é `&&` e só dá `true` se **as duas** partes forem verdadeiras.',
            'Uma **tabela-verdade** lista todas as combinações possíveis de A e B. Olhe a coluna destacada: só a primeira linha dá `true`.',
          ],
          visual: verdade({ highlightCols: [2], caption: 'A && B só é verdadeiro quando A e B são verdadeiros.' }),
        },
        {
          title: 'OU e NÃO',
          kind: 'conceito',
          body: [
            'O operador **OU** é `||` e dá `true` se **pelo menos uma** parte for verdadeira: "tem dinheiro **ou** cartão". Só é falso quando as duas são falsas.',
            'O **NÃO** é `!` e inverte: `!true` é `false`, e `!false` é `true`. Por exemplo, `!chovendo` quer dizer "não está chovendo".',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'E exige tudo; OU aceita qualquer um; NÃO vira o resultado do avesso.' },
          visual: verdade({ highlightCols: [3], caption: 'A || B só é falso na última linha.' }),
        },
        {
          title: 'Sua vez: combine condições',
          kind: 'pratica',
          body: [
            'Você só vai ao show se tiver ingresso **e** não estiver chovendo. Veja como isso vira código.',
            'Troque as variáveis de cabeça: `true && !false` é `true && true`.',
          ],
          visual: js(
            'let temIngresso = true;\nlet chovendo = false;\nif (temIngresso && !chovendo) {\n  console.log("Vamos ao show");\n} else {\n  console.log("Ficamos em casa");\n}',
            {
              highlight: [3],
              vars: [
                { name: 'temIngresso', value: 'true' },
                { name: 'chovendo', value: 'false' },
              ],
            },
          ),
          check: {
            type: 'output',
            prompt: 'Qual mensagem aparece?',
            code: 'let temIngresso = true;\nlet chovendo = false;\nif (temIngresso && !chovendo) {\n  console.log("Vamos ao show");\n} else {\n  console.log("Ficamos em casa");\n}',
            answer: 'Vamos ao show',
            explanation: '`!chovendo` inverte false e vira true. Então a condição é `true && true`, que é verdadeira, e roda o bloco do `if`.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '`if / else if / else` escolhe **um** caminho. A condição é uma comparação que resulta em `true` ou `false`.',
            'Combine condições com `&&` (E), `||` (OU) e `!` (NÃO). Na próxima lição, você aprende a **repetir** ações sem copiar código.',
          ],
          visual: {
            type: 'table',
            columns: ['Operador', 'Nome', 'Quando é true'],
            rows: [
              ['&&', 'E', 'as duas são true'],
              ['||', 'OU', 'pelo menos uma é true'],
              ['!', 'NÃO', 'quando o valor é false'],
            ],
            highlightCols: [2],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'pensamento-lacos',
      title: 'Laços de repetição',
      minutes: 11,
      level: 'Iniciante',
      summary: 'while e for repetem um bloco até uma condição deixar de valer.',
      objectives: [
        'Explicar por que usar laços em vez de copiar código',
        'Escrever e acompanhar um while e um for',
        'Usar um acumulador para somar valores',
        'Reconhecer e evitar um laço infinito',
      ],
      steps: [
        {
          title: 'Repetir sem copiar',
          kind: 'problema',
          body: [
            'Imagine mostrar os números de 1 a 100. Escrever `console.log` cem vezes é cansativo e, se mudar de ideia, você edita cem linhas.',
            'Um **laço** (ou *loop*) pede ao computador: "repita este bloco enquanto a condição valer".',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Sem laço', points: ['100 linhas iguais', 'Fácil de errar', 'Mudar = editar tudo'], tone: 'coral' },
            right: { title: 'Com laço', points: ['3 linhas de código', 'Bloco escrito uma vez', 'Mudar = editar um número'], tone: 'green' },
          },
        },
        {
          title: 'O while',
          kind: 'conceito',
          body: [
            'O `while` ("enquanto") testa a condição **antes de cada volta**. Se for verdadeira, executa o bloco e testa de novo.',
            'O bloco precisa **mudar algo** que afete a condição (aqui, a linha 4 aumenta o contador). Sem isso, o laço nunca termina.',
          ],
          visual: js(whileCode, { highlight: [2], vars: [{ name: 'contador', value: '1' }], note: 'Condição: 1 <= 3 é true, então entra.' }),
        },
        {
          title: 'Acompanhando as voltas',
          kind: 'exemplo',
          body: [
            'Volta 1 escreve 1 e o contador vira 2. Volta 2 escreve 2 e vira 3. Volta 3 escreve 3 e vira 4.',
            'Agora `4 <= 3` é falso: o laço **termina** e o programa segue para depois do `}`.',
          ],
          callout: { label: 'REPARE', text: 'O contador chegou a 4, mas o 4 nunca foi escrito: o teste falhou antes.' },
          visual: js(whileCode, {
            highlight: [2],
            vars: [{ name: 'contador', value: '4', changed: true }],
            output: ['1', '2', '3'],
            note: '4 <= 3 é false: o laço acabou.',
          }),
        },
        {
          title: 'O for',
          kind: 'conceito',
          body: [
            'Quando você sabe quantas voltas quer, o `for` junta tudo numa linha: **começo; condição; passo**.',
            '`let i = 1` cria o contador, `i <= 3` é a condição e `i++` é o atalho de `i = i + 1`. Faz exatamente o mesmo que o `while` anterior.',
          ],
          visual: js('for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}', {
            highlight: [1],
            vars: [{ name: 'i', value: '1' }],
            output: ['1', '2', '3'],
          }),
        },
        {
          title: 'O acumulador',
          kind: 'exemplo',
          body: [
            'Um uso clássico: somar valores. Crie uma variável `soma = 0` antes do laço e acrescente algo a ela em cada volta. Ela é o **acumulador**.',
            'Em `for (let i = 1; i <= 4; i++) { soma = soma + i; }` o resultado final é 1 + 2 + 3 + 4 = 10.',
          ],
          visual: {
            type: 'table',
            columns: ['Volta', 'i', 'soma antes', 'soma depois'],
            rows: [
              ['1', '1', '0', '1'],
              ['2', '2', '1', '3'],
              ['3', '3', '3', '6'],
              ['4', '4', '6', '10'],
            ],
            highlightRows: [3],
            caption: 'Cada volta usa o valor que a anterior deixou.',
          },
        },
        {
          title: 'Cuidado: laço infinito',
          kind: 'problema',
          body: [
            'Se o bloco **não altera** nada que afete a condição, ela nunca fica falsa. Aqui `contador` sempre vale 1, então `1 <= 3` é sempre verdadeiro.',
            'O programa trava repetindo para sempre. Ao escrever um laço, pergunte: "o que faz esta condição um dia virar falsa?".',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Todo laço precisa de um caminho para terminar.' },
          visual: js('let contador = 1;\nwhile (contador <= 3) {\n  console.log(contador);\n}', {
            highlight: [2, 3],
            vars: [{ name: 'contador', value: '1' }],
            output: ['1', '1', '1', '1', '...'],
            note: 'Falta a linha contador = contador + 1.',
          }),
        },
        {
          title: 'Sua vez: pulando de 2 em 2',
          kind: 'pratica',
          body: [
            'O passo do `for` pode ser qualquer coisa. Aqui o `i` avança de 2 em 2.',
            'Anote os valores de `i` e de `total` a cada volta antes de responder.',
          ],
          visual: js('let total = 0;\nfor (let i = 2; i <= 6; i = i + 2) {\n  total = total + i;\n}\nconsole.log(total);', {
            vars: [
              { name: 'i', value: '?' },
              { name: 'total', value: '?' },
            ],
          }),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: 'let total = 0;\nfor (let i = 2; i <= 6; i = i + 2) {\n  total = total + i;\n}\nconsole.log(total);',
            answer: '12',
            explanation: 'O `i` vale 2, 4 e 6 (depois 8, e 8 <= 6 é falso). O total vira 0 + 2 + 4 + 6 = 12.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Laços** repetem um bloco enquanto a condição for verdadeira. Use `while` quando não sabe quantas voltas e `for` quando sabe.',
            'Um **acumulador** guarda o resultado parcial a cada volta. E lembre: o laço precisa de um jeito de terminar.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'while', points: ['Testa a condição antes de cada volta', 'Você muda o contador dentro do bloco'], tone: 'violet' },
            right: { title: 'for', points: ['Começo, condição e passo na mesma linha', 'Ótimo para contar voltas'], tone: 'green' },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'pensamento-funcoes',
      title: 'Funções: entrada, saída e reuso',
      minutes: 11,
      level: 'Iniciante',
      summary: 'Função é um bloco com nome que recebe entradas, devolve uma saída e pode ser usado quantas vezes quiser.',
      objectives: [
        'Escrever uma função com parâmetros e return',
        'Chamar a mesma função com valores diferentes',
        'Diferenciar return de console.log',
        'Entender que variáveis internas ficam dentro da função',
      ],
      steps: [
        {
          title: 'A mesma conta, várias vezes',
          kind: 'problema',
          body: [
            'Uma loja dá desconto em vários produtos. Copiar a conta `preco - preco * percentual / 100` em cada lugar espalha o mesmo trecho pelo código.',
            'Se a regra mudar, você caça todas as cópias, e esquecer uma gera um bug. A saída é **dar um nome** à conta e reutilizá-la.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Conta copiada', points: ['Repetida em 5 lugares', 'Mudou a regra? Edite 5 vezes'], tone: 'coral' },
            right: { title: 'Função', points: ['Escrita uma única vez', 'Mudou a regra? Edite 1 lugar'], tone: 'green' },
          },
        },
        {
          title: 'Função é entrada → saída',
          kind: 'conceito',
          body: [
            'Uma **função** é um bloco com nome. Ela recebe **entradas** (os *parâmetros*), faz um processamento e devolve uma **saída** (o *retorno*).',
            'É o modelo da fase 1 dentro do código: entrada, processamento, saída.',
          ],
          visual: {
            type: 'io',
            inputs: [
              { label: 'preco', value: '200' },
              { label: 'percentual', value: '10' },
            ],
            process: 'comDesconto\npreco − preco × % / 100',
            outputs: [{ label: 'retorno', value: '180' }],
            active: 'process',
          },
        },
        {
          title: 'Escrevendo a função',
          kind: 'exemplo',
          body: [
            '`function comDesconto(preco, percentual)` declara o nome e os parâmetros. O `return` entrega o resultado a quem chamou.',
            'Na linha 4 **chamamos** a função com os valores 200 e 10. Eles entram em `preco` e `percentual`, e o retorno 180 vai para o `console.log`.',
          ],
          visual: js(descontoCode, {
            highlight: [4],
            vars: [
              { name: 'preco', value: '200' },
              { name: 'percentual', value: '10' },
            ],
            output: ['180'],
          }),
        },
        {
          title: 'Reuso: chamar de novo',
          kind: 'exemplo',
          body: [
            'A função só é **definida** uma vez e pode ser **chamada** quantas vezes quiser, com entradas diferentes.',
            'Cada chamada recebe seus próprios valores: `comDesconto(50, 20)` tira 20% de 50 e devolve 40.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Definir é ensinar a receita. Chamar é cozinhar com ela.' },
          visual: js(
            'function comDesconto(preco, percentual) {\n  return preco - preco * percentual / 100;\n}\nconsole.log(comDesconto(200, 10));\nconsole.log(comDesconto(50, 20));\nconsole.log(comDesconto(80, 0));',
            { highlight: [5], output: ['180', '40', '80'], vars: [{ name: 'preco', value: '50' }, { name: 'percentual', value: '20' }] },
          ),
        },
        {
          title: 'return não é console.log',
          kind: 'problema',
          body: [
            '`console.log` só **mostra** um valor na tela. `return` **devolve** o valor para quem chamou, que pode guardá-lo ou usá-lo numa conta.',
            'Esta função mostra 5 mas não devolve nada: por isso `r` fica `undefined` ("indefinido"), e o segundo `console.log` mostra isso.',
          ],
          callout: { label: 'REPARE', text: 'Quer usar o resultado depois? A função precisa de return.' },
          visual: js('function soma(a, b) {\n  let resultado = a + b;\n  console.log(resultado);\n}\nlet r = soma(2, 3);\nconsole.log(r);', {
            highlight: [5, 6],
            vars: [{ name: 'r', value: 'undefined', changed: true }],
            output: ['5', 'undefined'],
          }),
        },
        {
          title: 'Variáveis ficam dentro',
          kind: 'conceito',
          body: [
            'Variáveis criadas **dentro** da função, como `resultado`, só existem lá durante a execução. Fora dela, ninguém as enxerga: é o **escopo**.',
            'Isso é bom: cada função trabalha sem bagunçar o resto do programa. A única coisa que sai é o que passa pelo `return`.',
          ],
          visual: js('function dobro(n) {\n  let resultado = n * 2;\n  return resultado;\n}\nlet x = dobro(4);\nconsole.log(x);', {
            highlight: [5],
            vars: [{ name: 'x', value: '8', changed: true }],
            output: ['8'],
            note: 'resultado não existe fora de dobro.',
          }),
        },
        {
          title: 'Sua vez: função dentro de função',
          kind: 'pratica',
          body: [
            'Uma chamada pode ser usada como entrada de outra. O computador resolve primeiro a chamada **de dentro**.',
            'Desdobre: `dobro(dobro(3))` vira `dobro(6)`.',
          ],
          visual: js('function dobro(n) {\n  return n * 2;\n}\nconsole.log(dobro(dobro(3)));', { vars: [{ name: 'n', value: '?' }] }),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: 'function dobro(n) {\n  return n * 2;\n}\nconsole.log(dobro(dobro(3)));',
            answer: '12',
            explanation: 'A chamada de dentro, `dobro(3)`, devolve 6. Esse 6 entra na chamada de fora: `dobro(6)` devolve 12.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Função** = nome + parâmetros (entradas) + `return` (saída). Escreva uma vez, chame várias.',
            '`return` entrega o valor; `console.log` só mostra. Variáveis de dentro ficam dentro. Na próxima fase, você vai guardar **conjuntos de dados** e acompanhar como eles mudam.',
          ],
          visual: {
            type: 'io',
            inputs: [{ label: 'parâmetros', value: '(preco, percentual)' }],
            process: 'corpo da função',
            outputs: [{ label: 'return', value: 'valor final' }],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: lógica de programação',
    intro: 'Dez questões sobre variáveis, condições, laços e funções. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Em JavaScript, qual é o resultado de `"10" + 5`?',
        options: ['15', '"105"', '10', 'dá erro'],
        answer: 1,
        explanation: 'Como um dos lados é **texto**, o `+` junta em vez de somar, e o 5 vira texto: "105". Para somar, seria `Number("10") + 5`, que dá 15.',
      },
      {
        type: 'mcq',
        prompt: 'Qual é o tipo do valor `true`?',
        options: ['número', 'texto', 'booleano', 'função'],
        answer: 2,
        explanation: '`true` e `false` são os dois únicos valores do tipo **booleano**. Sem aspas, `true` não é texto.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: 'let a = 5;\nlet b = a;\na = 9;\nconsole.log(b);',
        answer: '5',
        explanation: 'Na linha 2, `b` recebe uma **cópia** do valor de `a` (5). Mudar `a` depois, na linha 3, não altera `b`.',
      },
      {
        type: 'multi',
        prompt: 'Com `let idade = 20;`, marque as expressões que resultam em `true`.',
        options: ['idade >= 18', 'idade < 18', 'idade === 20', 'idade !== 20'],
        answers: [0, 2],
        explanation: '20 >= 18 é verdadeiro e 20 === 20 também. `idade < 18` é falso, e `idade !== 20` ("diferente de 20") também é falso.',
      },
      {
        type: 'numeric',
        prompt: 'A função `frete(peso)` faz `return 10 + peso * 2`. Qual é o valor devolvido por `frete(7)`?',
        answer: 24,
        explanation: 'Primeiro a multiplicação: 7 * 2 = 14. Depois a soma: 10 + 14 = 24.',
      },
      {
        type: 'bugline',
        prompt: 'O código deveria **somar** os números de 1 a 5. Em qual linha está o bug?',
        code: 'let total = 0;\nfor (let i = 1; i <= 5; i++) {\n  total = i;\n}\nconsole.log(total);',
        answer: 3,
        explanation: 'A linha 3 **substitui** o total pelo valor de i em cada volta, e no fim sobra só 5. O correto é `total = total + i;`, que acumula.',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem o que o computador faz em cada volta de um `while`.',
        items: [
          'Testar a condição',
          'Se for verdadeira, executar o bloco',
          'Voltar para testar a condição de novo',
          'Quando for falsa, seguir para depois do laço',
        ],
        explanation: 'O `while` sempre testa antes de executar. Ao fim do bloco, volta ao teste, e só quando ele falha o programa sai do laço.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: 'let idade = 16;\nlet acompanhado = true;\nif (idade >= 18) {\n  console.log("A");\n} else if (idade >= 14 && acompanhado) {\n  console.log("B");\n} else {\n  console.log("C");\n}',
        answer: 'B',
        explanation: '16 >= 18 é falso, então passa ao `else if`. Lá, 16 >= 14 é true e `acompanhado` é true: `true && true` é true. Roda o bloco que escreve B.',
      },
      {
        type: 'mcq',
        prompt: 'O que a variável `r` guarda ao final?',
        code: 'function soma(a, b) {\n  console.log(a + b);\n}\nlet r = soma(2, 3);',
        options: ['5', 'undefined', '"5"', '2'],
        answer: 1,
        explanation: 'A função só **mostra** a soma com `console.log`; não tem `return`. Sem `return`, a chamada devolve `undefined`, e é isso que `r` guarda.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: 'function dobro(n) {\n  return n * 2;\n}\nlet total = 0;\nfor (let i = 1; i <= 3; i++) {\n  total = total + dobro(i);\n}\nconsole.log(total);',
        answer: '12',
        explanation: 'O `i` vale 1, 2 e 3, e `dobro(i)` devolve 2, 4 e 6. O acumulador vira 0 + 2 + 4 + 6 = 12.',
      },
    ],
  },
};
