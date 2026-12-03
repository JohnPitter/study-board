import type { Phase, TableVisual } from '../types';
import { cv, expand, L, m } from './langkit';

/*
 * Código em 4 linguagens (JavaScript, Python, Java, C#). Nos textos, `@LOG@`, `@T@`, `@AND@`... são
 * atalhos de `langkit.ts` (viram o marcador `{{js=… | py=…}}`); `expand` troca no fim do arquivo.
 */

const verdade = (over: Partial<TableVisual>): TableVisual => ({
  type: 'table',
  columns: ['A', 'B', 'A @AND@ B (E)', 'A @OR@ B (OU)'],
  rows: [
    ['@T@', '@T@', '@T@', '@T@'],
    ['@T@', '@F@', '@F@', '@T@'],
    ['@F@', '@T@', '@F@', '@T@'],
    ['@F@', '@F@', '@F@', '@F@'],
  ],
  ...over,
});

/* ---------- Lição 2: decisão ---------- */
const ifElse = L(
  'let idade = 17;\nif (idade >= 18) {\n  console.log("Pode entrar");\n} else {\n  console.log("Menor de idade");\n}',
  'idade = 17\nif idade >= 18:\n    print("Pode entrar")\nelse:\n    print("Menor de idade")',
  'int idade = 17;\nif (idade >= 18) {\n  System.out.println("Pode entrar");\n} else {\n  System.out.println("Menor de idade");\n}',
  'int idade = 17;\nif (idade >= 18) {\n  Console.WriteLine("Pode entrar");\n} else {\n  Console.WriteLine("Menor de idade");\n}',
);

const showCode = L(
  'let temIngresso = true;\nlet chovendo = false;\nif (temIngresso && !chovendo) {\n  console.log("Vamos ao show");\n} else {\n  console.log("Ficamos em casa");\n}',
  'tem_ingresso = True\nchovendo = False\nif tem_ingresso and not chovendo:\n    print("Vamos ao show")\nelse:\n    print("Ficamos em casa")',
  'boolean temIngresso = true;\nboolean chovendo = false;\nif (temIngresso && !chovendo) {\n  System.out.println("Vamos ao show");\n} else {\n  System.out.println("Ficamos em casa");\n}',
  'bool temIngresso = true;\nbool chovendo = false;\nif (temIngresso && !chovendo) {\n  Console.WriteLine("Vamos ao show");\n} else {\n  Console.WriteLine("Ficamos em casa");\n}',
);

/* ---------- Lição 3: laços ---------- */
const whileCode = L(
  'let contador = 1;\nwhile (contador <= 3) {\n  console.log(contador);\n  contador = contador + 1;\n}',
  'contador = 1\nwhile contador <= 3:\n    print(contador)\n    contador = contador + 1',
  'int contador = 1;\nwhile (contador <= 3) {\n  System.out.println(contador);\n  contador = contador + 1;\n}',
  'int contador = 1;\nwhile (contador <= 3) {\n  Console.WriteLine(contador);\n  contador = contador + 1;\n}',
);

/* ---------- Lição 4: funções ---------- */
const descontoCode = L(
  'function comDesconto(preco, percentual) {\n  return preco - preco * percentual / 100;\n}\nconsole.log(comDesconto(200, 10));',
  'def com_desconto(preco, percentual):\n    return preco - preco * percentual // 100\n\nprint(com_desconto(200, 10))',
  'static int comDesconto(int preco, int percentual) {\n  return preco - preco * percentual / 100;\n}\nSystem.out.println(comDesconto(200, 10));',
  'int ComDesconto(int preco, int percentual) {\n  return preco - preco * percentual / 100;\n}\nConsole.WriteLine(ComDesconto(200, 10));',
);

const dobroCode = L(
  'function dobro(n) {\n  return n * 2;\n}\nconsole.log(dobro(dobro(3)));',
  'def dobro(n):\n    return n * 2\n\nprint(dobro(dobro(3)))',
  'static int dobro(int n) {\n  return n * 2;\n}\nSystem.out.println(dobro(dobro(3)));',
  'int Dobro(int n) {\n  return n * 2;\n}\nConsole.WriteLine(Dobro(Dobro(3)));',
);

export const phase: Phase = expand({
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
            'Em @LANG@, criamos uma assim: `' +
              m('let idade = 25;', 'idade = 25', 'int idade = 25;') +
              '`. Leia: "crie uma variável chamada `idade` e guarde 25 nela". ' +
              m('A palavra `let` cria a variável.', 'Em Python basta escrever o nome: não existe palavra para criar.', 'O `int` diz que a caixinha guarda números inteiros.'),
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O nome é o rótulo da caixinha. Escolha nomes que digam o que está dentro: `preco`, não `x`.' },
          visual: cv(L('let idade = 25;', 'idade = 25', 'int idade = 25;', 'int idade = 25;'), { highlight: [1], vars: [{ name: 'idade', value: '25', changed: true }] }),
        },
        {
          title: 'Várias variáveis juntas',
          kind: 'exemplo',
          body: [
            'Um programa usa muitas caixinhas ao mesmo tempo. Na padaria do Seu Antônio: o produto, o preço e a quantidade vendida.',
            'Cada linha cria uma caixinha. Na linha 4, o computador usa os valores guardados para calcular o total.',
          ],
          visual: cv(
            L(
              'let produto = "Pão";\nlet preco = 0.8;\nlet quantidade = 10;\nlet total = preco * quantidade;',
              'produto = "Pão"\npreco = 0.8\nquantidade = 10\ntotal = preco * quantidade',
              'String produto = "Pão";\ndouble preco = 0.8;\nint quantidade = 10;\ndouble total = preco * quantidade;',
              'string produto = "Pão";\ndouble preco = 0.8;\nint quantidade = 10;\ndouble total = preco * quantidade;',
            ),
            {
              highlight: [1, 2, 3, 4],
              vars: (() => {
                const vs = (total: string) => [
                  { name: 'produto', value: '"Pão"', changed: true },
                  { name: 'preco', value: '0.8', changed: true },
                  { name: 'quantidade', value: '10', changed: true },
                  { name: 'total', value: total, changed: true },
                ];
                return { javascript: vs('8'), python: vs('8.0'), java: vs('8.0'), csharp: vs('8') };
              })(),
              note: 'Números decimais usam ponto: 0.8, não 0,8.',
            },
          ),
        },
        {
          title: 'Tipos de dados',
          kind: 'conceito',
          body: [
            'Todo valor tem um **tipo**. Os três mais comuns: **número** (42, 0.8), **texto** ou *string* (entre aspas) e **booleano**, que só pode ser `@T@` ou `@F@`.',
            'O tipo define o que dá para fazer: somar números faz sentido; "somar" textos junta um depois do outro; um booleano responde sim ou não. ' +
              m(
                'Em JavaScript, o próprio valor carrega o seu tipo.',
                'Em Python, o próprio valor carrega o seu tipo.',
                'Em Java, você escreve o tipo ao criar a variável: `int`, `double`, `String`, `boolean`.',
                'Em C#, você escreve o tipo ao criar a variável: `int`, `double`, `string`, `bool`.',
              ),
          ],
          visual: {
            type: 'table',
            columns: ['Tipo', 'Exemplos', 'Serve para'],
            rows: [
              ['número', '42   0.8   -3', 'contas, idades, preços'],
              ['texto', '"Pão"   "Olá!"', 'nomes, mensagens'],
              ['booleano', '@T@   @F@', 'respostas sim/não'],
            ],
            caption: 'Texto sempre vai entre aspas; número e booleano, não.',
          },
        },
        {
          title: 'O perigo do "5"',
          kind: 'problema',
          body: [
            '`"5"` com aspas é **texto**; `5` sem aspas é **número**. Parecem iguais, mas o `+` age diferente em cada um.',
            'Com textos, `+` **junta**: `"5" + "3"` vira `"53"`. Com números, soma: `5 + 3` vira `8`. Para converter texto em número, use `' +
              m('Number("5")', 'int("5")', 'Integer.parseInt("5")', 'int.Parse("5")') +
              '`.',
          ],
          callout: { label: 'REPARE', text: 'Um valor digitado num formulário chega como texto. Converta antes de fazer contas.' },
          visual: cv(
            L(
              'let a = "5";\nlet b = "3";\nlet junto = a + b;\nlet soma = Number(a) + Number(b);',
              'a = "5"\nb = "3"\njunto = a + b\nsoma = int(a) + int(b)',
              'String a = "5";\nString b = "3";\nString junto = a + b;\nint soma = Integer.parseInt(a) + Integer.parseInt(b);',
              'string a = "5";\nstring b = "3";\nstring junto = a + b;\nint soma = int.Parse(a) + int.Parse(b);',
            ),
            {
              highlight: [3, 4],
              vars: [
                { name: 'a', value: '"5"' },
                { name: 'b', value: '"3"' },
                { name: 'junto', value: '"53"', changed: true },
                { name: 'soma', value: '8', changed: true },
              ],
            },
          ),
          check: {
            type: 'mcq',
            prompt: 'Em @LANG@, qual é o resultado de `"2" + "4"`?',
            options: ['6', '"24"', '"2 + 4"', 'dá erro'],
            answer: 1,
            explanation:
              'Os dois valores são **texto** (têm aspas), então o `+` junta um depois do outro e produz o texto "24". Para somar, seria preciso converter com `' +
              m('Number', 'int', 'Integer.parseInt', 'int.Parse') +
              '`.',
          },
        },
        {
          title: 'Variáveis mudam',
          kind: 'exemplo',
          body: [
            'O nome "variável" vem daí: o valor pode **variar**. Para trocar o conteúdo da caixinha, escreva o nome de novo ' +
              m('sem `let`', 'sem nada na frente', 'sem o tipo (`int`)', 'sem o tipo (`int`)') +
              '.',
            'Repare que a conta usa o valor **atual**: na linha 2, `saldo - 30` é 100 − 30 = 70, e esse 70 substitui o 100.',
          ],
          visual: cv(
            L(
              'let saldo = 100;\nsaldo = saldo - 30;\nsaldo = saldo + 10;\nconsole.log(saldo);',
              'saldo = 100\nsaldo = saldo - 30\nsaldo = saldo + 10\nprint(saldo)',
              'int saldo = 100;\nsaldo = saldo - 30;\nsaldo = saldo + 10;\nSystem.out.println(saldo);',
              'int saldo = 100;\nsaldo = saldo - 30;\nsaldo = saldo + 10;\nConsole.WriteLine(saldo);',
            ),
            {
              highlight: [2],
              vars: [{ name: 'saldo', value: '70', changed: true }],
              note: 'Depois da linha 2. O valor 100 foi substituído.',
            },
          ),
        },
        {
          title: 'Sua vez: acompanhe a memória',
          kind: 'pratica',
          body: [
            'Execute o código ao lado como se fosse o computador: uma linha por vez, atualizando as caixinhas.',
            'Atenção ao último `@LOG@`: ele ' + m('junta textos e um número.', 'monta o texto com os valores (f-string).', 'junta textos e um número.'),
          ],
          visual: cv(
            L(
              'let nome = "Ana";\nlet idade = 20;\nidade = idade + 1;\nconsole.log(nome + " tem " + idade);',
              'nome = "Ana"\nidade = 20\nidade = idade + 1\nprint(f"{nome} tem {idade}")',
              'String nome = "Ana";\nint idade = 20;\nidade = idade + 1;\nSystem.out.println(nome + " tem " + idade);',
              'string nome = "Ana";\nint idade = 20;\nidade = idade + 1;\nConsole.WriteLine(nome + " tem " + idade);',
            ),
            {
              vars: [
                { name: 'nome', value: '?' },
                { name: 'idade', value: '?' },
              ],
            },
          ),
          check: {
            type: 'output',
            prompt: 'O que aparece no console?',
            code: L(
              'let nome = "Ana";\nlet idade = 20;\nidade = idade + 1;\nconsole.log(nome + " tem " + idade);',
              'nome = "Ana"\nidade = 20\nidade = idade + 1\nprint(f"{nome} tem {idade}")',
              'String nome = "Ana";\nint idade = 20;\nidade = idade + 1;\nSystem.out.println(nome + " tem " + idade);',
              'string nome = "Ana";\nint idade = 20;\nidade = idade + 1;\nConsole.WriteLine(nome + " tem " + idade);',
            ),
            answer: 'Ana tem 21',
            explanation:
              'idade começa em 20 e a linha 3 a troca por 20 + 1 = 21. Depois ' +
              m(
                'o `+` junta "Ana", " tem " e 21 num único texto.',
                'a f-string coloca `nome` e `idade` dentro do texto: "Ana tem 21".',
                'o `+` junta "Ana", " tem " e 21 num único texto.',
                'o `+` junta "Ana", " tem " e 21 num único texto.',
              ),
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
              ['criar variável', m('let preco = 0.8;', 'preco = 0.8', 'double preco = 0.8;')],
              ['atualizar', m('preco = preco + 1;', 'preco = preco + 1', 'preco = preco + 1;')],
              ['converter texto', m('Number("5")', 'int("5")', 'Integer.parseInt("5")', 'int.Parse("5")')],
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
        'Escrever decisões com if, ' + m('else if', 'elif', 'else if') + ' e else',
        'Comparar valores e obter @T@ ou @F@',
        'Combinar condições com E (@AND@), OU (@OR@) e NÃO (@NOT@)',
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
            'O `if` ("se") testa uma **condição**. Se ela for verdadeira, roda o bloco ' +
              m('entre chaves', 'recuado logo abaixo (e a linha do `if` termina em `:`)', 'entre chaves') +
              '. O `else` ("senão") roda quando ela é falsa.',
            'Aqui a condição é `idade >= 18`. Com `idade = 17`, o resultado é `@F@`.',
          ],
          visual: cv(ifElse, { highlight: [2], vars: [{ name: 'idade', value: '17' }], note: 'O computador avalia a condição da linha 2.' }),
        },
        {
          title: 'Qual caminho foi seguido?',
          kind: 'exemplo',
          body: [
            'Como `17 >= 18` é falso, o bloco do `if` é **pulado** e o do `else` roda. Só um dos dois caminhos é executado.',
            'Para mais de duas opções, use `@ELIF@`: o computador testa as condições em ordem e roda o **primeiro** bloco cuja condição for verdadeira.',
          ],
          callout: { label: 'REPARE', text: 'Nunca rodam os dois blocos de um if/else: é um ou o outro.' },
          visual: cv(ifElse, {
            highlight: [4, 5],
            vars: [{ name: 'idade', value: '17' }],
            output: ['Menor de idade'],
          }),
        },
        {
          title: 'Comparações dão true ou false',
          kind: 'conceito',
          body: [
            'A condição de um `if` é uma **comparação**, e o resultado dela é sempre um booleano: `@T@` ou `@F@`.',
            'Cuidado com o `=`: um sinal **guarda** um valor (`x = 5`); ' +
              m('três sinais', 'dois sinais', 'dois sinais') +
              ' **comparam** (`x @EQ@ 5`).',
          ],
          visual: {
            type: 'table',
            columns: ['Operador', 'Significa', 'Exemplo', 'Resultado'],
            rows: [
              ['>=', 'maior ou igual', '18 >= 18', '@T@'],
              ['<', 'menor que', '10 < 3', '@F@'],
              ['@EQ@', 'igual a', '5 @EQ@ 5', '@T@'],
              ['@NEQ@', 'diferente de', '5 @NEQ@ 5', '@F@'],
            ],
            highlightCols: [3],
          },
        },
        {
          title: 'E: as duas precisam valer',
          kind: 'conceito',
          body: [
            'Às vezes uma condição só não basta. Para entrar numa festa: ter **ingresso E** ter 18 anos ou mais. O operador **E** é `@AND@` e só dá `@T@` se **as duas** partes forem verdadeiras.',
            'Uma **tabela-verdade** lista todas as combinações possíveis de A e B. Olhe a coluna destacada: só a primeira linha dá `@T@`.',
          ],
          visual: verdade({ highlightCols: [2], caption: 'A @AND@ B só é verdadeiro quando A e B são verdadeiros.' }),
        },
        {
          title: 'OU e NÃO',
          kind: 'conceito',
          body: [
            'O operador **OU** é `@OR@` e dá `@T@` se **pelo menos uma** parte for verdadeira: "tem dinheiro **ou** cartão". Só é falso quando as duas são falsas.',
            'O **NÃO** é `@NOT@` e inverte: `' +
              m('!true', 'not True', '!true') +
              '` é `@F@`, e `' +
              m('!false', 'not False', '!false') +
              '` é `@T@`. Por exemplo, `' +
              m('!chovendo', 'not chovendo', '!chovendo') +
              '` quer dizer "não está chovendo".',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'E exige tudo; OU aceita qualquer um; NÃO vira o resultado do avesso.' },
          visual: verdade({ highlightCols: [3], caption: 'A @OR@ B só é falso na última linha.' }),
        },
        {
          title: 'Sua vez: combine condições',
          kind: 'pratica',
          body: [
            'Você só vai ao show se tiver ingresso **e** não estiver chovendo. Veja como isso vira código.',
            'Troque as variáveis de cabeça: `' + m('true && !false', 'True and not False', 'true && !false') + '` é `@T@ @AND@ @T@`.',
          ],
          visual: cv(showCode, {
            highlight: [3],
            vars: {
              javascript: [
                { name: 'temIngresso', value: 'true' },
                { name: 'chovendo', value: 'false' },
              ],
              python: [
                { name: 'tem_ingresso', value: 'True' },
                { name: 'chovendo', value: 'False' },
              ],
              java: [
                { name: 'temIngresso', value: 'true' },
                { name: 'chovendo', value: 'false' },
              ],
              csharp: [
                { name: 'temIngresso', value: 'true' },
                { name: 'chovendo', value: 'false' },
              ],
            },
          }),
          check: {
            type: 'output',
            prompt: 'Qual mensagem aparece?',
            code: showCode,
            answer: 'Vamos ao show',
            explanation: '`' + m('!chovendo', 'not chovendo', '!chovendo') + '` inverte @F@ e vira @T@. Então a condição é `@T@ @AND@ @T@`, que é verdadeira, e roda o bloco do `if`.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '`if / @ELIF@ / else` escolhe **um** caminho. A condição é uma comparação que resulta em `@T@` ou `@F@`.',
            'Combine condições com `@AND@` (E), `@OR@` (OU) e `@NOT@` (NÃO). Na próxima lição, você aprende a **repetir** ações sem copiar código.',
          ],
          visual: {
            type: 'table',
            columns: ['Operador', 'Nome', 'Quando é true'],
            rows: [
              ['@AND@', 'E', 'as duas são @T@'],
              ['@OR@', 'OU', 'pelo menos uma é @T@'],
              ['@NOT@', 'NÃO', 'quando o valor é @F@'],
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
            'Imagine mostrar os números de 1 a 100. Escrever `@LOG@` cem vezes é cansativo e, se mudar de ideia, você edita cem linhas.',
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
          visual: cv(whileCode, { highlight: [2], vars: [{ name: 'contador', value: '1' }], note: 'Condição: 1 <= 3 é true, então entra.' }),
        },
        {
          title: 'Acompanhando as voltas',
          kind: 'exemplo',
          body: [
            'Volta 1 escreve 1 e o contador vira 2. Volta 2 escreve 2 e vira 3. Volta 3 escreve 3 e vira 4.',
            'Agora `4 <= 3` é falso: o laço **termina** e o programa segue para depois ' + m('do `}`', 'do bloco recuado', 'do `}`') + '.',
          ],
          callout: { label: 'REPARE', text: 'O contador chegou a 4, mas o 4 nunca foi escrito: o teste falhou antes.' },
          visual: cv(whileCode, {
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
            'Quando você sabe quantas voltas quer, o `for` junta tudo numa linha: ' +
              m('**começo; condição; passo**', '**começo, fim e passo** (dentro do `range`)', '**começo; condição; passo**') +
              '.',
            m(
              '`let i = 1` cria o contador, `i <= 3` é a condição e `i++` é o atalho de `i = i + 1`. Faz exatamente o mesmo que o `while` anterior.',
              '`range(1, 4)` gera 1, 2 e 3: começa em 1 e para **antes** do 4. O `i` vai mudando sozinho a cada volta. Faz exatamente o mesmo que o `while` anterior.',
              '`int i = 1` cria o contador, `i <= 3` é a condição e `i++` é o atalho de `i = i + 1`. Faz exatamente o mesmo que o `while` anterior.',
            ),
          ],
          visual: cv(
            L(
              'for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}',
              'for i in range(1, 4):\n    print(i)',
              'for (int i = 1; i <= 3; i++) {\n  System.out.println(i);\n}',
              'for (int i = 1; i <= 3; i++) {\n  Console.WriteLine(i);\n}',
            ),
            {
              highlight: [1],
              vars: [{ name: 'i', value: '1' }],
              output: ['1', '2', '3'],
            },
          ),
        },
        {
          title: 'O acumulador',
          kind: 'exemplo',
          body: [
            'Um uso clássico: somar valores. Crie uma variável `soma = 0` antes do laço e acrescente algo a ela em cada volta. Ela é o **acumulador**.',
            'Em `' +
              m(
                'for (let i = 1; i <= 4; i++) { soma = soma + i; }',
                'for i in range(1, 5): soma = soma + i',
                'for (int i = 1; i <= 4; i++) { soma = soma + i; }',
              ) +
              '` o resultado final é 1 + 2 + 3 + 4 = 10.',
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
            'O programa trava repetindo para sempre. Ao escrever um laço, pergunte: "o que faz esta condição um dia virar falsa?". (No exemplo ao lado há um "freio", a variável `voltas`, só para o código parar depois de 4 voltas; sem ele, o laço não terminaria nunca.)',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Todo laço precisa de um caminho para terminar.' },
          visual: cv(
            L(
              'let contador = 1;\nlet voltas = 0;\nwhile (contador <= 3 && voltas < 4) {\n  console.log(contador);\n  voltas = voltas + 1;\n}',
              'contador = 1\nvoltas = 0\nwhile contador <= 3 and voltas < 4:\n    print(contador)\n    voltas = voltas + 1',
              'int contador = 1;\nint voltas = 0;\nwhile (contador <= 3 && voltas < 4) {\n  System.out.println(contador);\n  voltas = voltas + 1;\n}',
              'int contador = 1;\nint voltas = 0;\nwhile (contador <= 3 && voltas < 4) {\n  Console.WriteLine(contador);\n  voltas = voltas + 1;\n}',
            ),
            {
              highlight: [3, 4],
              vars: [
                { name: 'contador', value: '1' },
                { name: 'voltas', value: '4', changed: true },
              ],
              output: ['1', '1', '1', '1'],
              note: 'Falta a linha contador = contador + 1. O contador nunca sai do 1.',
            },
          ),
        },
        {
          title: 'Sua vez: pulando de 2 em 2',
          kind: 'pratica',
          body: [
            'O passo do `for` pode ser qualquer coisa. Aqui o `i` avança de 2 em 2.',
            'Anote os valores de `i` e de `total` a cada volta antes de responder.',
          ],
          visual: cv(
            L(
              'let total = 0;\nfor (let i = 2; i <= 6; i = i + 2) {\n  total = total + i;\n}\nconsole.log(total);',
              'total = 0\nfor i in range(2, 7, 2):\n    total = total + i\nprint(total)',
              'int total = 0;\nfor (int i = 2; i <= 6; i = i + 2) {\n  total = total + i;\n}\nSystem.out.println(total);',
              'int total = 0;\nfor (int i = 2; i <= 6; i = i + 2) {\n  total = total + i;\n}\nConsole.WriteLine(total);',
            ),
            {
              vars: [
                { name: 'i', value: '?' },
                { name: 'total', value: '?' },
              ],
            },
          ),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: L(
              'let total = 0;\nfor (let i = 2; i <= 6; i = i + 2) {\n  total = total + i;\n}\nconsole.log(total);',
              'total = 0\nfor i in range(2, 7, 2):\n    total = total + i\nprint(total)',
              'int total = 0;\nfor (int i = 2; i <= 6; i = i + 2) {\n  total = total + i;\n}\nSystem.out.println(total);',
              'int total = 0;\nfor (int i = 2; i <= 6; i = i + 2) {\n  total = total + i;\n}\nConsole.WriteLine(total);',
            ),
            answer: '12',
            explanation:
              'O `i` vale 2, 4 e 6 ' +
              m('(depois 8, e 8 <= 6 é falso)', '(o `range(2, 7, 2)` para antes do 7)', '(depois 8, e 8 <= 6 é falso)') +
              '. O total vira 0 + 2 + 4 + 6 = 12.',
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
            right: {
              title: 'for',
              points: [m('Começo, condição e passo na mesma linha', 'Começo, fim e passo no `range`', 'Começo, condição e passo na mesma linha'), 'Ótimo para contar voltas'],
              tone: 'green',
            },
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
        'Diferenciar return de @LOG@',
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
            process: '@DESC@\npreco − preco × % / 100',
            outputs: [{ label: 'retorno', value: '180' }],
            active: 'process',
          },
        },
        {
          title: 'Escrevendo a função',
          kind: 'exemplo',
          body: [
            m(
              '`function comDesconto(preco, percentual)` declara o nome e os parâmetros. O `return` entrega o resultado a quem chamou.',
              '`def com_desconto(preco, percentual):` declara o nome e os parâmetros. O `return` entrega o resultado a quem chamou. (O `//` é a divisão que descarta a parte decimal: com números inteiros, o resultado já sai inteiro.)',
              '`static int comDesconto(int preco, int percentual)` declara o tipo do retorno, o nome e os parâmetros (cada um com seu tipo). O `return` entrega o resultado a quem chamou. (O `static` só deixa chamar o método direto, sem criar objeto.)',
              '`int ComDesconto(int preco, int percentual)` declara o tipo do retorno, o nome e os parâmetros (cada um com seu tipo). O `return` entrega o resultado a quem chamou.',
            ),
            'Na linha 4 **chamamos** a função com os valores 200 e 10. Eles entram em `preco` e `percentual`, e o retorno 180 vai para o `@LOG@`.',
          ],
          visual: cv(descontoCode, {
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
            'Cada chamada recebe seus próprios valores: `@DESC@(50, 20)` tira 20% de 50 e devolve 40.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Definir é ensinar a receita. Chamar é cozinhar com ela.' },
          visual: cv(
            L(
              'function comDesconto(preco, percentual) {\n  return preco - preco * percentual / 100;\n}\nconsole.log(comDesconto(200, 10));\nconsole.log(comDesconto(50, 20));\nconsole.log(comDesconto(80, 0));',
              'def com_desconto(preco, percentual):\n    return preco - preco * percentual // 100\n\nprint(com_desconto(200, 10))\nprint(com_desconto(50, 20))\nprint(com_desconto(80, 0))',
              'static int comDesconto(int preco, int percentual) {\n  return preco - preco * percentual / 100;\n}\nSystem.out.println(comDesconto(200, 10));\nSystem.out.println(comDesconto(50, 20));\nSystem.out.println(comDesconto(80, 0));',
              'int ComDesconto(int preco, int percentual) {\n  return preco - preco * percentual / 100;\n}\nConsole.WriteLine(ComDesconto(200, 10));\nConsole.WriteLine(ComDesconto(50, 20));\nConsole.WriteLine(ComDesconto(80, 0));',
            ),
            { highlight: [5], output: ['180', '40', '80'], vars: [{ name: 'preco', value: '50' }, { name: 'percentual', value: '20' }] },
          ),
        },
        {
          title: 'return não é @LOG@',
          kind: 'problema',
          body: [
            '`@LOG@` só **mostra** um valor na tela. `return` **devolve** o valor para quem chamou, que pode guardá-lo ou usá-lo numa conta.',
            m(
              'Esta função mostra 5 mas não devolve nada: por isso `r` fica `undefined` ("indefinido"), e o segundo `console.log` mostra isso.',
              'Esta função mostra 5 mas não devolve nada: por isso `r` fica `None` ("nenhum valor"), e o segundo `print` mostra isso.',
              'Esta função é `void`: mostra 5 mas não devolve nada. Por isso a linha 6 (comentada) nem compilaria: não dá para guardar em `r` um valor que não existe.',
            ),
          ],
          callout: { label: 'REPARE', text: 'Quer usar o resultado depois? A função precisa de return.' },
          visual: cv(
            L(
              'function soma(a, b) {\n  let resultado = a + b;\n  console.log(resultado);\n}\nlet r = soma(2, 3);\nconsole.log(r);',
              'def soma(a, b):\n    resultado = a + b\n    print(resultado)\n\nr = soma(2, 3)\nprint(r)',
              'static void soma(int a, int b) {\n  int resultado = a + b;\n  System.out.println(resultado);\n}\nsoma(2, 3);\n// int r = soma(2, 3);  // erro: soma é void',
              'void Soma(int a, int b) {\n  int resultado = a + b;\n  Console.WriteLine(resultado);\n}\nSoma(2, 3);\n// int r = Soma(2, 3);  // erro: Soma é void',
            ),
            {
              highlight: [5, 6],
              vars: {
                javascript: [{ name: 'r', value: 'undefined', changed: true }],
                python: [{ name: 'r', value: 'None', changed: true }],
                java: [],
                csharp: [],
              },
              output: { javascript: ['5', 'undefined'], python: ['5', 'None'], java: ['5'], csharp: ['5'] },
            },
          ),
        },
        {
          title: 'Variáveis ficam dentro',
          kind: 'conceito',
          body: [
            'Variáveis criadas **dentro** da função, como `resultado`, só existem lá durante a execução. Fora dela, ninguém as enxerga: é o **escopo**.',
            'Isso é bom: cada função trabalha sem bagunçar o resto do programa. A única coisa que sai é o que passa pelo `return`.',
          ],
          visual: cv(
            L(
              'function dobro(n) {\n  let resultado = n * 2;\n  return resultado;\n}\nlet x = dobro(4);\nconsole.log(x);',
              'def dobro(n):\n    resultado = n * 2\n    return resultado\n\nx = dobro(4)\nprint(x)',
              'static int dobro(int n) {\n  int resultado = n * 2;\n  return resultado;\n}\nint x = dobro(4);\nSystem.out.println(x);',
              'int Dobro(int n) {\n  int resultado = n * 2;\n  return resultado;\n}\nint x = Dobro(4);\nConsole.WriteLine(x);',
            ),
            {
              highlight: [5],
              vars: [{ name: 'x', value: '8', changed: true }],
              output: ['8'],
              note: { javascript: 'resultado não existe fora de dobro.', python: 'resultado não existe fora de dobro.', java: 'resultado não existe fora de dobro.', csharp: 'resultado não existe fora de Dobro.' },
            },
          ),
        },
        {
          title: 'Sua vez: função dentro de função',
          kind: 'pratica',
          body: [
            'Uma chamada pode ser usada como entrada de outra. O computador resolve primeiro a chamada **de dentro**.',
            'Desdobre: `@DOBRO@(@DOBRO@(3))` vira `@DOBRO@(6)`.',
          ],
          visual: cv(dobroCode, { vars: [{ name: 'n', value: '?' }] }),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: dobroCode,
            answer: '12',
            explanation: 'A chamada de dentro, `@DOBRO@(3)`, devolve 6. Esse 6 entra na chamada de fora: `@DOBRO@(6)` devolve 12.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Função** = nome + parâmetros (entradas) + `return` (saída). Escreva uma vez, chame várias.',
            '`return` entrega o valor; `@LOG@` só mostra. Variáveis de dentro ficam dentro. Na próxima fase, você vai guardar **conjuntos de dados** e acompanhar como eles mudam.',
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
        prompt: 'Em @LANG@, qual é o resultado de `' + m('"10" + 5', '"10" + "5"', '"10" + 5') + '`?',
        options: ['15', '"105"', '10', 'dá erro'],
        answer: 1,
        explanation: m(
          'Como um dos lados é **texto**, o `+` junta em vez de somar, e o 5 vira texto: "105". Para somar, seria `Number("10") + 5`, que dá 15.',
          'Os dois lados são **texto**, então o `+` junta em vez de somar: "105". (Misturar `"10" + 5` daria erro em Python.) Para somar, seria `int("10") + 5`, que dá 15.',
          'Como um dos lados é **texto**, o `+` junta em vez de somar, e o 5 vira texto: "105". Para somar, seria `Integer.parseInt("10") + 5`, que dá 15.',
          'Como um dos lados é **texto**, o `+` junta em vez de somar, e o 5 vira texto: "105". Para somar, seria `int.Parse("10") + 5`, que dá 15.',
        ),
      },
      {
        type: 'mcq',
        prompt: 'Qual é o tipo do valor `@T@`?',
        options: ['número', 'texto', 'booleano', 'função'],
        answer: 2,
        explanation: '`@T@` e `@F@` são os dois únicos valores do tipo **booleano**. Sem aspas, `@T@` não é texto.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: L(
          'let a = 5;\nlet b = a;\na = 9;\nconsole.log(b);',
          'a = 5\nb = a\na = 9\nprint(b)',
          'int a = 5;\nint b = a;\na = 9;\nSystem.out.println(b);',
          'int a = 5;\nint b = a;\na = 9;\nConsole.WriteLine(b);',
        ),
        answer: '5',
        explanation: 'Na linha 2, `b` recebe uma **cópia** do valor de `a` (5). Mudar `a` depois, na linha 3, não altera `b`.',
      },
      {
        type: 'multi',
        prompt: 'Com `' + m('let idade = 20;', 'idade = 20', 'int idade = 20;') + '`, marque as expressões que resultam em `@T@`.',
        options: ['idade >= 18', 'idade < 18', 'idade @EQ@ 20', 'idade @NEQ@ 20'],
        answers: [0, 2],
        explanation: '20 >= 18 é verdadeiro e 20 @EQ@ 20 também. `idade < 18` é falso, e `idade @NEQ@ 20` ("diferente de 20") também é falso.',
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
        code: L(
          'let total = 0;\nfor (let i = 1; i <= 5; i++) {\n  total = i;\n}\nconsole.log(total);',
          'total = 0\nfor i in range(1, 6):\n    total = i\nprint(total)',
          'int total = 0;\nfor (int i = 1; i <= 5; i++) {\n  total = i;\n}\nSystem.out.println(total);',
          'int total = 0;\nfor (int i = 1; i <= 5; i++) {\n  total = i;\n}\nConsole.WriteLine(total);',
        ),
        answer: 3,
        explanation: 'A linha 3 **substitui** o total pelo valor de i em cada volta, e no fim sobra só 5. O correto é `total = total + i`, que acumula.',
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
        code: L(
          'let idade = 16;\nlet acompanhado = true;\nif (idade >= 18) {\n  console.log("A");\n} else if (idade >= 14 && acompanhado) {\n  console.log("B");\n} else {\n  console.log("C");\n}',
          'idade = 16\nacompanhado = True\nif idade >= 18:\n    print("A")\nelif idade >= 14 and acompanhado:\n    print("B")\nelse:\n    print("C")',
          'int idade = 16;\nboolean acompanhado = true;\nif (idade >= 18) {\n  System.out.println("A");\n} else if (idade >= 14 && acompanhado) {\n  System.out.println("B");\n} else {\n  System.out.println("C");\n}',
          'int idade = 16;\nbool acompanhado = true;\nif (idade >= 18) {\n  Console.WriteLine("A");\n} else if (idade >= 14 && acompanhado) {\n  Console.WriteLine("B");\n} else {\n  Console.WriteLine("C");\n}',
        ),
        answer: 'B',
        explanation: '16 >= 18 é falso, então passa ao `@ELIF@`. Lá, 16 >= 14 é @T@ e `acompanhado` é @T@: `@T@ @AND@ @T@` é @T@. Roda o bloco que escreve B.',
      },
      {
        type: 'mcq',
        prompt: m('O que a variável `r` guarda ao final?', 'O que a variável `r` guarda ao final?', 'O que acontece com a linha `int r = soma(2, 3);`?', 'O que acontece com a linha `int r = Soma(2, 3);`?'),
        code: L(
          'function soma(a, b) {\n  console.log(a + b);\n}\nlet r = soma(2, 3);',
          'def soma(a, b):\n    print(a + b)\n\nr = soma(2, 3)',
          'static void soma(int a, int b) {\n  System.out.println(a + b);\n}\nint r = soma(2, 3);',
          'void Soma(int a, int b) {\n  Console.WriteLine(a + b);\n}\nint r = Soma(2, 3);',
        ),
        options: [
          m('5', '5', 'Guarda 5'),
          m('undefined', 'None', 'Não compila: `soma` é `void` e não devolve valor', 'Não compila: `Soma` é `void` e não devolve valor'),
          m('"5"', '"5"', 'Guarda "5"'),
          m('2', '2', 'Guarda 2'),
        ],
        answer: 1,
        explanation: m(
          'A função só **mostra** a soma com `console.log`; não tem `return`. Sem `return`, a chamada devolve `undefined`, e é isso que `r` guarda.',
          'A função só **mostra** a soma com `print`; não tem `return`. Sem `return`, a chamada devolve `None`, e é isso que `r` guarda.',
          'A função só **mostra** a soma com `System.out.println`; ela é `void`, não devolve nada. Guardar o resultado dela em `int r` não compila.',
          'A função só **mostra** a soma com `Console.WriteLine`; ela é `void`, não devolve nada. Guardar o resultado dela em `int r` não compila.',
        ),
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: L(
          'function dobro(n) {\n  return n * 2;\n}\nlet total = 0;\nfor (let i = 1; i <= 3; i++) {\n  total = total + dobro(i);\n}\nconsole.log(total);',
          'def dobro(n):\n    return n * 2\n\ntotal = 0\nfor i in range(1, 4):\n    total = total + dobro(i)\nprint(total)',
          'static int dobro(int n) {\n  return n * 2;\n}\nint total = 0;\nfor (int i = 1; i <= 3; i++) {\n  total = total + dobro(i);\n}\nSystem.out.println(total);',
          'int Dobro(int n) {\n  return n * 2;\n}\nint total = 0;\nfor (int i = 1; i <= 3; i++) {\n  total = total + Dobro(i);\n}\nConsole.WriteLine(total);',
        ),
        answer: '12',
        explanation: 'O `i` vale 1, 2 e 3, e `@DOBRO@(i)` devolve 2, 4 e 6. O acumulador vira 0 + 2 + 4 + 6 = 12.',
      },
    ],
  },
}, {
  NOT: m('!', 'not', '!', '!'),
  DESC: m('comDesconto', 'com_desconto', 'comDesconto', 'ComDesconto'),
  DOBRO: m('dobro', 'dobro', 'dobro', 'Dobro'),
});
