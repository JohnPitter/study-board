import type { ArrayVisual, FlowVisual, MetricsVisual, Phase } from '../types';
import { cv, expand, L, m } from './langkit';

/*
 * Código em 4 linguagens (JavaScript, Python, Java, C#). `@LOG@`, `@PUSH@`... são atalhos
 * (`langkit.ts` e o objeto passado ao `expand` no fim do arquivo).
 */

/** `lista[i]` na linguagem escolhida. */
const at = (n: string, i: string) => m(`${n}[${i}]`, `${n}[${i}]`, `${n}.get(${i})`, `${n}[${i}]`);
/** Tamanho da lista. */
const len = (n: string) => m(`${n}.length`, `len(${n})`, `${n}.size()`, `${n}.Count`);

const frutas = (over: Partial<ArrayVisual> = {}): ArrayVisual => ({
  type: 'array',
  cells: [{ value: 'maçã' }, { value: 'banana' }, { value: 'uva' }],
  pointers: [
    { index: 0, label: '[0]' },
    { index: 1, label: '[1]' },
    { index: 2, label: '[2]' },
  ],
  ...over,
});

const loja = (itens: string, total: string, tom?: 'ok' | 'warn'): MetricsVisual => ({
  type: 'metrics',
  tiles: [
    { label: 'Itens no carrinho', value: itens },
    { label: 'Total', value: total, unit: 'R$', tone: tom },
  ],
});

const duasEtiquetas = (over: Partial<FlowVisual> = {}): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'a', label: 'a', kind: 'box', x: 14, y: 28 },
    { id: 'b', label: 'b', kind: 'box', x: 14, y: 72 },
    { id: 'lista', label: 'Lista [1, 2]', kind: 'db', x: 78, y: 50 },
  ],
  edges: [
    { from: 'a', to: 'lista' },
    { from: 'b', to: 'lista' },
  ],
  ...over,
});

const mesaCode = L(
  'let x = 3;\nlet y = x * 2;\nx = y + 1;\nconsole.log(x);',
  'x = 3\ny = x * 2\nx = y + 1\nprint(x)',
  'int x = 3;\nint y = x * 2;\nx = y + 1;\nSystem.out.println(x);',
  'int x = 3;\nint y = x * 2;\nx = y + 1;\nConsole.WriteLine(x);',
);
const lacoMesa = L(
  'let soma = 0;\nfor (let i = 1; i <= 3; i++) {\n  soma = soma + i * 2;\n}\nconsole.log(soma);',
  'soma = 0\nfor i in range(1, 4):\n    soma = soma + i * 2\nprint(soma)',
  'int soma = 0;\nfor (int i = 1; i <= 3; i++) {\n  soma = soma + i * 2;\n}\nSystem.out.println(soma);',
  'int soma = 0;\nfor (int i = 1; i <= 3; i++) {\n  soma = soma + i * 2;\n}\nConsole.WriteLine(soma);',
);

const abCode = L(
  'let a = 1;\nlet b = 2;\nwhile (a < 10) {\n  a = a + b;\n  b = b + 1;\n}\nconsole.log(a + b);',
  'a = 1\nb = 2\nwhile a < 10:\n    a = a + b\n    b = b + 1\nprint(a + b)',
  'int a = 1;\nint b = 2;\nwhile (a < 10) {\n  a = a + b;\n  b = b + 1;\n}\nSystem.out.println(a + b);',
  'int a = 1;\nint b = 2;\nwhile (a < 10) {\n  a = a + b;\n  b = b + 1;\n}\nConsole.WriteLine(a + b);',
);

export const phase: Phase = expand({
  id: 'pensamento-f3',
  title: 'Dados e estado',
  summary: 'Variáveis, tipos, listas e objetos: como um programa guarda e muda informação ao longo do tempo.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'pensamento-listas-indices',
      title: 'Listas e índices',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Uma lista guarda vários valores em ordem, e cada um é acessado pela sua posição (índice), que começa em 0.',
      objectives: [
        'Criar uma lista e acessar itens pelo índice',
        'Explicar por que a contagem começa em 0',
        'Usar ' + m('length, push e pop', 'len, append e pop', 'size, add e remove', 'Count, Add e RemoveAt'),
        'Percorrer uma lista com for',
      ],
      steps: [
        {
          title: 'Uma caixinha para muitas coisas',
          kind: 'problema',
          body: [
            'Na lista de compras há pão, leite, café e ovos. Criar uma variável para cada item (`item1`, `item2`...) fica inviável quando são 50 itens, e impossível quando a quantidade muda.',
            'Para isso existe a **lista** (' +
              m('em JavaScript, *array*', 'em Python, `list`', 'em Java, `List`', 'em C#, `List`') +
              '): uma só variável que guarda vários valores, **em ordem**.',
          ],
          visual: {
            type: 'array',
            cells: [{ value: 'pão' }, { value: 'leite' }, { value: 'café' }, { value: 'ovos' }],
            caption: 'Uma lista de compras: quatro itens, uma ordem.',
          },
        },
        {
          title: 'Criando uma lista',
          kind: 'conceito',
          body: [
            m(
              'Escrevemos os valores entre colchetes e separados por vírgula: `let frutas = ["maçã", "banana", "uva"];`.',
              'Escrevemos os valores entre colchetes e separados por vírgula: `frutas = ["maçã", "banana", "uva"]`.',
              'Listamos os valores separados por vírgula dentro de `List.of(...)`: `List<String> frutas = new ArrayList<>(List.of("maçã", "banana", "uva"));`. O `<String>` diz que a lista guarda textos.',
              'Listamos os valores separados por vírgula entre chaves: `List<string> frutas = new() { "maçã", "banana", "uva" };`. O `<string>` diz que a lista guarda textos.',
            ),
            'Cada valor ocupa uma **posição**. O número da posição é o **índice**.',
          ],
          visual: frutas({ caption: 'frutas = ["maçã", "banana", "uva"]' }),
        },
        {
          title: 'O índice começa em 0',
          kind: 'conceito',
          body: [
            'Para pegar um item, use o nome da lista e o índice: `@F0@` é `"maçã"`.',
            'A contagem começa em **0**, não em 1. O índice conta quantos itens vêm **antes**: antes da maçã não há nenhum.',
          ],
          callout: { label: 'REPARE', text: 'O primeiro item é @F0@, o segundo é @F1@, o terceiro é @F2@.' },
          visual: frutas({
            cells: [{ value: 'maçã', state: 'active' }, { value: 'banana' }, { value: 'uva' }],
            caption: '@F0@ é "maçã"',
          }),
        },
        {
          title: 'Tamanho e último item',
          kind: 'exemplo',
          body: [
            '`@LENF@` dá o **tamanho**: 3. Como a contagem começa em 0, o último índice é ' +
              m('`length - 1`', '`len(frutas) - 1`', '`size() - 1`', '`Count - 1`') +
              ', ou seja, 2.',
            'Pedir um índice que não existe, como `@F3@`, ' +
              m(
                'devolve `undefined` ("indefinido")',
                'dá o erro `IndexError`',
                'lança a exceção `IndexOutOfBoundsException`',
                'lança a exceção `ArgumentOutOfRangeException`',
              ) +
              '. É um erro comum!',
          ],
          visual: frutas({
            cells: [{ value: 'maçã', state: 'dim' }, { value: 'banana', state: 'dim' }, { value: 'uva', state: 'match' }],
            caption: 'Último item: ' + m('frutas[frutas.length - 1]', 'frutas[len(frutas) - 1]', 'frutas.get(frutas.size() - 1)', 'frutas[frutas.Count - 1]') + ' = "uva"',
          }),
        },
        {
          title: 'Mudando a lista',
          kind: 'exemplo',
          body: [
            m(
              '`push` coloca um item **no fim**; `pop` tira o **último**. Para trocar um item, atribua ao índice: `frutas[0] = "pera";`.',
              '`append` coloca um item **no fim**; `pop` tira o **último**. Para trocar um item, atribua ao índice: `frutas[0] = "pera"`.',
              '`add` coloca um item **no fim**; `remove(índice)` tira o item daquela posição (para o último: `remove(frutas.size() - 1)`). Para trocar um item, use `frutas.set(0, "pera");`.',
              '`Add` coloca um item **no fim**; `RemoveAt(índice)` tira o item daquela posição (para o último: `RemoveAt(frutas.Count - 1)`). Para trocar um item, atribua ao índice: `frutas[0] = "pera";`.',
            ),
            'A lista abaixo mostra o antes e o depois de `frutas.@PUSH@("manga")`.',
          ],
          visual: frutas({
            rows: [
              {
                label: 'depois',
                cells: [{ value: 'maçã' }, { value: 'banana' }, { value: 'uva' }, { value: 'manga', state: 'active' }],
                pointers: [{ index: 3, label: '[3]' }],
              },
            ],
            caption: 'Primeira fileira: antes. Segunda: depois de adicionar o item.',
          }),
        },
        {
          title: 'Percorrendo com for',
          kind: 'exemplo',
          body: [
            'Junte lista e laço: o `i` vira o índice e vai de 0 até ' +
              m('`length - 1`', '`len(notas) - 1`', '`notas.size() - 1`', '`notas.Count - 1`') +
              '. Aqui, uma média de notas.',
            'Na imagem, o laço acabou de fazer a volta com `i = 1`: somou 7 + 5, então `soma` vale 12.',
          ],
          visual: cv(
            L(
              'let notas = [7, 5, 9];\nlet soma = 0;\nfor (let i = 0; i < notas.length; i++) {\n  soma = soma + notas[i];\n}\nconsole.log(soma / notas.length);',
              'notas = [7, 5, 9]\nsoma = 0\nfor i in range(len(notas)):\n    soma = soma + notas[i]\nprint(soma / len(notas))',
              'List<Integer> notas = List.of(7, 5, 9);\nint soma = 0;\nfor (int i = 0; i < notas.size(); i++) {\n  soma = soma + notas.get(i);\n}\nSystem.out.println(soma / notas.size());',
              'List<int> notas = new() { 7, 5, 9 };\nint soma = 0;\nfor (int i = 0; i < notas.Count; i++) {\n  soma = soma + notas[i];\n}\nConsole.WriteLine(soma / notas.Count);',
            ),
            {
              highlight: [4],
              vars: [
                { name: 'i', value: '1' },
                { name: 'soma', value: '12', changed: true },
              ],
              note: 'Ao final: soma = 21 e 21 / 3 = 7.',
            },
          ),
        },
        {
          title: 'Sua vez: leia a lista',
          kind: 'pratica',
          body: ['Desenhe a lista na cabeça e acompanhe cada linha. Cuidado com o `@PUSH@` e com a posição que `@N2@` aponta.'],
          visual: {
            type: 'array',
            cells: [{ value: 4 }, { value: 8 }, { value: 15 }],
            pointers: [
              { index: 0, label: '[0]' },
              { index: 1, label: '[1]' },
              { index: 2, label: '[2]' },
            ],
            caption: 'nums = [4, 8, 15]',
          },
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: L(
              'let nums = [4, 8, 15];\nnums.push(16);\nconsole.log(nums[2] + nums.length);',
              'nums = [4, 8, 15]\nnums.append(16)\nprint(nums[2] + len(nums))',
              'List<Integer> nums = new ArrayList<>(List.of(4, 8, 15));\nnums.add(16);\nSystem.out.println(nums.get(2) + nums.size());',
              'List<int> nums = new() { 4, 8, 15 };\nnums.Add(16);\nConsole.WriteLine(nums[2] + nums.Count);',
            ),
            answer: '19',
            explanation: 'Depois do `@PUSH@`, a lista é [4, 8, 15, 16], com tamanho 4. `@N2@` é 15, e 15 + 4 = 19.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Uma **lista** guarda valores em ordem. O **índice** começa em 0, e o último é ' + m('`length - 1`', '`len(lista) - 1`', '`lista.size() - 1`', '`lista.Count - 1`') + '.',
            'Na próxima lição, você verá outro jeito de organizar dados, quando a posição não basta e cada valor precisa de um **nome**.',
          ],
          visual: {
            type: 'table',
            columns: ['Operação', 'Código', 'Efeito'],
            rows: [
              ['ler', m('lista[0]', 'lista[0]', 'lista.get(0)', 'lista[0]'), 'primeiro item'],
              ['tamanho', m('lista.length', 'len(lista)', 'lista.size()', 'lista.Count'), 'quantidade de itens'],
              ['adicionar', m('lista.push(x)', 'lista.append(x)', 'lista.add(x)', 'lista.Add(x)'), 'x no fim'],
              ['remover', m('lista.pop()', 'lista.pop()', 'lista.remove(lista.size() - 1)', 'lista.RemoveAt(lista.Count - 1)'), 'tira o último'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'pensamento-dicionarios-objetos',
      title: 'Dicionários e objetos (chave-valor)',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Objetos guardam dados com nome: cada valor fica atrás de uma chave, como num cadastro.',
      objectives: [
        'Criar um objeto com chaves e valores',
        'Ler, alterar e adicionar campos',
        'Combinar listas e objetos',
        'Escolher entre lista e objeto',
      ],
      steps: [
        {
          title: 'Quando a posição não diz nada',
          kind: 'problema',
          body: [
            'Uma lista como `["Ana", 28, "Recife"]` guarda os dados, mas quem lê precisa lembrar que a posição 1 é a idade e a 2 é a cidade.',
            'Um cadastro seria mais claro com **rótulos**: nome, idade, cidade. É isso que um objeto faz.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Lista', points: ['["Ana", 28, "Recife"]', 'Qual é a idade? Posição 1?', 'Fácil de se confundir'], tone: 'coral' },
            right: { title: 'Objeto', points: ['nome: "Ana"', 'idade: 28', 'cidade: "Recife"'], tone: 'green' },
          },
        },
        {
          title: 'Chave e valor',
          kind: 'conceito',
          body: [
            m(
              'Um **objeto** (também chamado dicionário) é um conjunto de pares **chave: valor**. A chave é o nome do campo; o valor é o dado.',
              'Um **dicionário** (`dict`, também chamado objeto) é um conjunto de pares **chave: valor**. A chave é o nome do campo; o valor é o dado.',
              'Um **mapa** (`Map`, também chamado dicionário ou objeto) é um conjunto de pares **chave: valor**. A chave é o nome do campo; o valor é o dado.',
              'Um **dicionário** (`Dictionary`, também chamado objeto) é um conjunto de pares **chave: valor**. A chave é o nome do campo; o valor é o dado.',
            ),
            m(
              'Escrevemos entre chaves `{ }`: `let pessoa = { nome: "Ana", idade: 28, cidade: "Recife" };`.',
              'Escrevemos entre chaves `{ }`, com `"chave": valor`: `pessoa = {"nome": "Ana", "idade": 28, "cidade": "Recife"}`.',
              'Montamos com `Map.of(chave1, valor1, chave2, valor2...)`: `Map<String, Object> pessoa = Map.of("nome", "Ana", "idade", 28, "cidade", "Recife");`. O `<String, Object>` diz que as chaves são textos e os valores podem ser de qualquer tipo.',
              'Escrevemos entre chaves, com `["chave"] = valor`: `var pessoa = new Dictionary<string, object> { ["nome"] = "Ana", ["idade"] = 28, ["cidade"] = "Recife" };`. O `<string, object>` diz que as chaves são textos e os valores podem ser de qualquer tipo.',
            ),
          ],
          visual: {
            type: 'table',
            columns: ['chave', 'valor'],
            rows: [
              ['nome', '"Ana"'],
              ['idade', '28'],
              ['cidade', '"Recife"'],
            ],
            caption: 'pessoa: três campos, cada um com seu nome.',
          },
        },
        {
          title: 'Lendo um campo',
          kind: 'exemplo',
          body: [
            m(
              'Use ponto e a chave: `pessoa.nome`. Também vale colchetes com texto: `pessoa["idade"]`.',
              'Use colchetes com a chave em texto: `pessoa["nome"]`.',
              'Use `pessoa.get("nome")`, passando a chave em texto.',
              'Use colchetes com a chave em texto: `pessoa["nome"]`.',
            ),
            m(
              'Se a chave não existir, o resultado é `undefined`, e o programa segue sem avisar.',
              'Se a chave não existir, `pessoa["email"]` dá o erro `KeyError`. Para pedir sem erro, use `pessoa.get("email")`: o resultado é `None`.',
              'Se a chave não existir, o resultado é `null`, e o programa segue sem avisar.',
              'Se a chave não existir, `pessoa["email"]` lança `KeyNotFoundException`. Para pedir sem erro, use `pessoa.GetValueOrDefault("email")`: o resultado é `null`.',
            ),
          ],
          visual: cv(
            L(
              'let pessoa = { nome: "Ana", idade: 28 };\nconsole.log(pessoa.nome);\nconsole.log(pessoa["idade"]);\nconsole.log(pessoa.email);',
              'pessoa = {"nome": "Ana", "idade": 28}\nprint(pessoa["nome"])\nprint(pessoa["idade"])\nprint(pessoa.get("email"))',
              'Map<String, Object> pessoa = Map.of("nome", "Ana", "idade", 28);\nSystem.out.println(pessoa.get("nome"));\nSystem.out.println(pessoa.get("idade"));\nSystem.out.println(pessoa.get("email"));',
              'var pessoa = new Dictionary<string, object> {\n  ["nome"] = "Ana", ["idade"] = 28\n};\nConsole.WriteLine(pessoa["nome"]);\nConsole.WriteLine(pessoa["idade"]);\nConsole.WriteLine(pessoa.GetValueOrDefault("email") ?? "null");',
            ),
            {
              highlight: { javascript: [2, 3, 4], python: [2, 3, 4], java: [2, 3, 4], csharp: [4, 5, 6] },
              output: { javascript: ['Ana', '28', 'undefined'], python: ['Ana', '28', 'None'], java: ['Ana', '28', 'null'], csharp: ['Ana', '28', 'null'] },
              note: {
                javascript: 'Não há campo email, por isso undefined.',
                python: 'Não há campo email, por isso None.',
                java: 'Não há campo email, por isso null.',
                csharp: 'Não há campo email, por isso null.',
              },
            },
          ),
        },
        {
          title: 'Alterando e adicionando',
          kind: 'exemplo',
          body: [
            'Para mudar um campo, atribua a ele: `' +
              m('pessoa.idade = 29;', 'pessoa["idade"] = 29', 'pessoa.put("idade", 29);', 'pessoa["idade"] = 29;') +
              '`. Para criar um novo, a sintaxe é a mesma: `' +
              m('pessoa.email = "ana@mail.com";', 'pessoa["email"] = "ana@mail.com"', 'pessoa.put("email", "ana@mail.com");', 'pessoa["email"] = "ana@mail.com";') +
              '`.',
            'O mesmo objeto foi **modificado**. Ele não foi substituído por outro.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Atribuir a uma chave que já existe altera o campo; a uma chave nova cria o campo.' },
          visual: {
            type: 'table',
            columns: ['chave', 'valor'],
            rows: [
              ['nome', '"Ana"'],
              ['idade', '29'],
              ['cidade', '"Recife"'],
              ['email', '"ana@mail.com"'],
            ],
            highlightRows: [1, 3],
            caption: 'idade mudou; email é novo.',
          },
        },
        {
          title: 'Lista de objetos',
          kind: 'exemplo',
          body: [
            'Dados reais costumam ser **listas de objetos**: vários produtos, cada um com nome e preço. `' +
              m('produtos[1].preco', 'produtos[1]["preco"]', 'produtos.get(1).get("preco")', 'produtos[1]["preco"]') +
              '` pega o preço do segundo.',
            'O laço percorre a lista pelo índice e acumula os preços. O total é 2 + 5 + 12 = 19.',
          ],
          visual: cv(
            L(
              'let produtos = [\n  { nome: "Pão", preco: 2 },\n  { nome: "Leite", preco: 5 },\n  { nome: "Café", preco: 12 }\n];\nlet total = 0;\nfor (let i = 0; i < produtos.length; i++) {\n  total = total + produtos[i].preco;\n}\nconsole.log(total);',
              'produtos = [\n    {"nome": "Pão", "preco": 2},\n    {"nome": "Leite", "preco": 5},\n    {"nome": "Café", "preco": 12},\n]\ntotal = 0\nfor i in range(len(produtos)):\n    total = total + produtos[i]["preco"]\nprint(total)',
              'List<Map<String, Object>> produtos = List.of(\n  Map.of("nome", "Pão", "preco", 2),\n  Map.of("nome", "Leite", "preco", 5),\n  Map.of("nome", "Café", "preco", 12)\n);\nint total = 0;\nfor (int i = 0; i < produtos.size(); i++) {\n  total = total + (int) produtos.get(i).get("preco");\n}\nSystem.out.println(total);',
              'var produtos = new List<Dictionary<string, object>> {\n  new() { ["nome"] = "Pão", ["preco"] = 2 },\n  new() { ["nome"] = "Leite", ["preco"] = 5 },\n  new() { ["nome"] = "Café", ["preco"] = 12 }\n};\nint total = 0;\nfor (int i = 0; i < produtos.Count; i++) {\n  total = total + (int)produtos[i]["preco"];\n}\nConsole.WriteLine(total);',
            ),
            { highlight: [8], vars: [{ name: 'i', value: '2' }, { name: 'total', value: '19', changed: true }], output: ['19'] },
          ),
        },
        {
          title: 'Lista ou objeto?',
          kind: 'conceito',
          body: [
            'Use **lista** quando os itens são parecidos e a **ordem** importa ou o tamanho varia: notas, produtos, mensagens.',
            'Use **objeto** quando cada valor tem um **papel** diferente e um nome claro: os campos de um cadastro.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Lista', points: ['Itens do mesmo tipo', 'Acesso por posição: lista[2]', 'Ex.: notas da turma'], tone: 'violet' },
            right: { title: 'Objeto', points: ['Campos com papéis diferentes', 'Acesso por nome: carro.ano', 'Ex.: dados de um carro'], tone: 'orange' },
          },
          check: {
            type: 'mcq',
            prompt: 'Qual dado combina melhor com um **objeto**?',
            options: ['Os preços de 30 produtos', 'Nome, CPF e telefone de um cliente', 'As temperaturas de cada dia do mês'],
            answer: 1,
            explanation: 'Nome, CPF e telefone têm papéis diferentes e cada um merece um rótulo. Preços e temperaturas são sequências de valores do mesmo tipo: boas listas.',
          },
        },
        {
          title: 'Sua vez: atualize o carro',
          kind: 'pratica',
          body: ['Acompanhe o objeto linha a linha. O que existe nele depois das atribuições?'],
          visual: {
            type: 'table',
            columns: ['chave', 'valor'],
            rows: [
              ['marca', '"Fiat"'],
              ['ano', '2020'],
            ],
            caption: 'carro, antes das atribuições.',
          },
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: L(
              'let carro = { marca: "Fiat", ano: 2020 };\ncarro.ano = carro.ano + 1;\ncarro.cor = "azul";\nconsole.log(carro.ano);',
              'carro = {"marca": "Fiat", "ano": 2020}\ncarro["ano"] = carro["ano"] + 1\ncarro["cor"] = "azul"\nprint(carro["ano"])',
              'Map<String, Object> carro = new HashMap<>();\ncarro.put("marca", "Fiat");\ncarro.put("ano", 2020);\ncarro.put("ano", (int) carro.get("ano") + 1);\ncarro.put("cor", "azul");\nSystem.out.println(carro.get("ano"));',
              'var carro = new Dictionary<string, object> {\n  ["marca"] = "Fiat", ["ano"] = 2020\n};\ncarro["ano"] = (int)carro["ano"] + 1;\ncarro["cor"] = "azul";\nConsole.WriteLine(carro["ano"]);',
            ),
            answer: '2021',
            explanation: m(
              'A linha 2 lê o ano atual (2020), soma 1 e guarda o 2021 no mesmo campo. A linha 3 só cria o campo `cor`, sem mexer em `ano`.',
              'A linha 2 lê o ano atual (2020), soma 1 e guarda o 2021 no mesmo campo. A linha 3 só cria o campo `cor`, sem mexer em `ano`.',
              'A linha 4 lê o ano atual (2020), soma 1 e guarda o 2021 no mesmo campo. A linha 5 só cria o campo `cor`, sem mexer em `ano`.',
              'A linha 4 lê o ano atual (2020), soma 1 e guarda o 2021 no mesmo campo. A linha 5 só cria o campo `cor`, sem mexer em `ano`.',
            ),
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            m(
              '**Objetos** guardam pares chave-valor: `objeto.chave` lê e `objeto.chave = valor` altera ou cria. **Listas de objetos** representam tabelas inteiras.',
              '**Dicionários** guardam pares chave-valor: `d["chave"]` lê e `d["chave"] = valor` altera ou cria. **Listas de dicionários** representam tabelas inteiras.',
              '**Mapas** guardam pares chave-valor: `mapa.get("chave")` lê e `mapa.put("chave", valor)` altera ou cria. **Listas de mapas** representam tabelas inteiras.',
              '**Dicionários** guardam pares chave-valor: `d["chave"]` lê e `d["chave"] = valor` altera ou cria. **Listas de dicionários** representam tabelas inteiras.',
            ),
            'Mas o que acontece com esses dados quando o programa roda por horas? É a ideia de **estado**, na próxima lição.',
          ],
          visual: {
            type: 'table',
            columns: ['Ação', 'Código'],
            rows: [
              ['criar', m('let p = { nome: "Ana" };', 'p = {"nome": "Ana"}', 'Map<String, Object> p = new HashMap<>();', 'var p = new Dictionary<string, object>();')],
              ['ler', m('p.nome', 'p["nome"]', 'p.get("nome")', 'p["nome"]')],
              ['alterar / criar', m('p.idade = 29;', 'p["idade"] = 29', 'p.put("idade", 29);', 'p["idade"] = 29;')],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'pensamento-estado-mutacao',
      title: 'Estado e mutação: por que programas lembram',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Estado é o que o programa guarda agora; mutação é mudar esse estado, e listas copiadas podem surpreender.',
      objectives: [
        'Definir estado e dar exemplos',
        'Perceber como eventos mudam o estado',
        'Diferenciar copiar um valor simples e uma lista',
        'Fazer uma cópia independente de uma lista',
      ],
      steps: [
        {
          title: 'Como o app lembra?',
          kind: 'problema',
          body: [
            'Você coloca um café no carrinho do delivery, abre outra tela e volta: o café continua lá. Como o app **lembrou**?',
            'Porque o programa guarda informações na memória enquanto roda. Os dados do carrinho estão em variáveis.',
          ],
          visual: loja('0', '0'),
        },
        {
          title: 'O que é estado',
          kind: 'conceito',
          body: [
            '**Estado** é o conjunto de valores que o programa guarda **num dado momento**: o que está no carrinho, quem está logado, em qual tela você está.',
            'Mesmo código, estados diferentes, resultados diferentes. Um carrinho vazio mostra "R$ 0"; com itens, mostra o total.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Estado é a memória do programa. Ao longo do tempo, ele muda.' },
          visual: loja('2', '17', 'ok'),
        },
        {
          title: 'Eventos mudam o estado',
          kind: 'exemplo',
          body: [
            'Cada clique ou ação do usuário é um evento que **muda** o estado. Adicionar o café roda `@PUSH@` na lista e soma ao total.',
            'Mudar um valor que já existe é **mutação**. Depois, a tela é redesenhada a partir do novo estado.',
          ],
          visual: cv(
            L(
              'let carrinho = [];\nlet total = 0;\ncarrinho.push("Café");\ntotal = total + 12;',
              'carrinho = []\ntotal = 0\ncarrinho.append("Café")\ntotal = total + 12',
              'List<String> carrinho = new ArrayList<>();\nint total = 0;\ncarrinho.add("Café");\ntotal = total + 12;',
              'List<string> carrinho = new();\nint total = 0;\ncarrinho.Add("Café");\ntotal = total + 12;',
            ),
            {
              highlight: [3, 4],
              vars: [
                { name: 'carrinho', value: '["Café"]', changed: true },
                { name: 'total', value: '12', changed: true },
              ],
            },
          ),
        },
        {
          title: 'Valores simples são copiados',
          kind: 'conceito',
          body: [
            'Quando você copia um número, texto ou booleano, nasce um **valor novo e independente**. Mudar um não afeta o outro.',
            'Em `y = x`, a caixinha `y` recebe uma cópia do 5. Depois, `y = 9` só mexe em `y`.',
          ],
          visual: cv(
            L(
              'let x = 5;\nlet y = x;\ny = 9;\nconsole.log(x);',
              'x = 5\ny = x\ny = 9\nprint(x)',
              'int x = 5;\nint y = x;\ny = 9;\nSystem.out.println(x);',
              'int x = 5;\nint y = x;\ny = 9;\nConsole.WriteLine(x);',
            ),
            {
              highlight: [3],
              vars: [
                { name: 'x', value: '5' },
                { name: 'y', value: '9', changed: true },
              ],
              output: ['5'],
            },
          ),
        },
        {
          title: 'Listas são compartilhadas',
          kind: 'problema',
          body: [
            'Com listas e objetos é diferente. `' +
              m('let b = a;', 'b = a', 'List<Integer> b = a;', 'List<int> b = a;') +
              '` **não** cria outra lista: cria uma segunda etiqueta para a **mesma** lista.',
            'Se você fizer `b.@PUSH@(3)`, a lista muda, e `a` também enxerga a mudança, porque é a mesma lista.',
          ],
          callout: { label: 'REPARE', text: 'Duas variáveis, uma só lista. Mudar por um nome muda para todos os nomes.' },
          visual: duasEtiquetas({
            nodes: [
              { id: 'a', label: 'a', kind: 'box', x: 14, y: 28 },
              { id: 'b', label: 'b', kind: 'box', x: 14, y: 72 },
              { id: 'lista', label: 'Lista [1, 2, 3]', kind: 'db', x: 78, y: 50 },
            ],
            activeNodes: ['b', 'lista'],
            activeEdges: ['b>lista'],
            badges: [{ node: 'lista', text: 'b.@PUSH@(3)', tone: 'warn' }],
          }),
        },
        {
          title: 'Fazendo uma cópia de verdade',
          kind: 'exemplo',
          body: [
            m(
              'Para criar uma lista **independente**, copie os itens: `let c = [...a];`. Os três pontos "espalham" os itens numa lista nova.',
              'Para criar uma lista **independente**, copie os itens: `c = list(a)`. O `list(...)` monta uma lista nova com os mesmos itens.',
              'Para criar uma lista **independente**, copie os itens: `List<Integer> c = new ArrayList<>(a);`. O construtor `ArrayList` monta uma lista nova com os mesmos itens.',
              'Para criar uma lista **independente**, copie os itens: `List<int> c = new List<int>(a);`. O construtor `List` monta uma lista nova com os mesmos itens.',
            ),
            'Agora `c` aponta para outra lista. Um `c.@PUSH@(9)` não altera a lista de `a`.',
          ],
          visual: duasEtiquetas({
            nodes: [
              { id: 'a', label: 'a', kind: 'box', x: 14, y: 28 },
              { id: 'b', label: 'b', kind: 'box', x: 14, y: 72 },
              { id: 'lista', label: 'Lista [1, 2]', kind: 'db', x: 62, y: 28 },
              { id: 'copia', label: 'Cópia [1, 2]', kind: 'db', x: 62, y: 72 },
            ],
            edges: [
              { from: 'a', to: 'lista' },
              { from: 'b', to: 'copia' },
            ],
            activeNodes: ['b', 'copia'],
            badges: [{ node: 'copia', text: m('[...a]', 'list(a)', 'new ArrayList<>(a)', 'new List<int>(a)'), tone: 'ok' }],
          }),
        },
        {
          title: 'Sua vez: quem mudou?',
          kind: 'pratica',
          body: ['Pense no desenho: quantas listas existem? Depois acompanhe o `@PUSH@`.'],
          visual: duasEtiquetas({ activeNodes: ['a', 'b', 'lista'] }),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: L(
              'let a = [1, 2];\nlet b = a;\nb.push(3);\nconsole.log(a.length);',
              'a = [1, 2]\nb = a\nb.append(3)\nprint(len(a))',
              'List<Integer> a = new ArrayList<>(List.of(1, 2));\nList<Integer> b = a;\nb.add(3);\nSystem.out.println(a.size());',
              'List<int> a = new() { 1, 2 };\nList<int> b = a;\nb.Add(3);\nConsole.WriteLine(a.Count);',
            ),
            answer: '3',
            explanation: '`b = a` não copia a lista: as duas variáveis apontam para a mesma. O `@PUSH@` por `b` deixa a lista com [1, 2, 3], e `' + len('a') + '` é 3.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Estado** é o que o programa guarda agora; **mutação** é alterá-lo. Valores simples são copiados; listas e objetos são **compartilhados** por referência.',
            'Para uma cópia independente, use `' +
              m('[...lista]', 'list(lista)', 'new ArrayList<>(lista)', 'new List<int>(lista)') +
              '`. Na próxima lição, você vai treinar a acompanhar esse estado passo a passo: o **teste de mesa**.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Valor simples', points: ['b = a copia o valor', 'Mudar b não muda a'], tone: 'green' },
            right: { title: 'Lista ou objeto', points: ['b = a cria outra etiqueta', 'Mudar por b muda também a'], tone: 'coral' },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'pensamento-teste-de-mesa',
      title: 'Teste de mesa: executando o código de cabeça',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Uma tabela com as variáveis e os valores a cada passo revela o que o código realmente faz.',
      objectives: [
        'Montar uma tabela de teste de mesa',
        'Acompanhar variáveis linha a linha',
        'Executar laços volta por volta',
        'Descobrir bugs comparando o esperado com o real',
      ],
      steps: [
        {
          title: 'Ser o computador',
          kind: 'problema',
          body: [
            'O código está rodando, mas o resultado vem estranho. Em vez de rodar de novo e torcer, você pode **simular** a execução no papel.',
            'Isso se chama **teste de mesa**: executar o programa de cabeça, linha a linha, anotando o valor de cada variável.',
          ],
          visual: cv(mesaCode, { vars: [{ name: 'x', value: '?' }, { name: 'y', value: '?' }], note: 'Qual será a saída? Vamos descobrir.' }),
        },
        {
          title: 'Passo 1: x ← 3',
          kind: 'exemplo',
          body: [
            'Monte uma coluna para cada variável. Execute a primeira linha: `x` passa a valer 3.',
            'Regra de ouro: **uma linha por vez**, e só mude na tabela o que aquela linha mudou.',
          ],
          visual: cv(mesaCode, { highlight: [1], vars: [{ name: 'x', value: '3', changed: true }, { name: 'y', value: '—' }] }),
        },
        {
          title: 'Passos 2 a 4',
          kind: 'exemplo',
          body: [
            'Linha 2: `y` recebe `x * 2`, ou seja, 3 * 2 = 6. Linha 3: `x` recebe `y + 1`, ou seja, 6 + 1 = 7. O `x` antigo (3) é substituído.',
            'Linha 4: escreve o x atual, 7.',
          ],
          callout: { label: 'REPARE', text: 'Cada linha usa os valores que existem naquele momento, não os do começo.' },
          visual: cv(mesaCode, {
            highlight: [2, 3, 4],
            vars: [{ name: 'x', value: '7', changed: true }, { name: 'y', value: '6', changed: true }],
            output: ['7'],
          }),
        },
        {
          title: 'Acompanhando um laço',
          kind: 'exemplo',
          body: [
            'Em laços, cada **volta** vira uma linha da tabela. Na primeira, `i` vale 1 e `soma` passa de 0 para 0 + 1 * 2 = 2.',
            'Note que o corpo usa `i * 2`: a multiplicação vem antes da soma.',
          ],
          visual: cv(lacoMesa, { highlight: [3], vars: [{ name: 'i', value: '1' }, { name: 'soma', value: '2', changed: true }], note: 'Primeira volta.' }),
        },
        {
          title: 'A tabela completa',
          kind: 'exemplo',
          body: [
            'Repetindo para as voltas 2 e 3, a tabela fica assim. Quando `i` chega a 4, a condição `4 <= 3` falha e o laço termina.',
            'Na saída, `@LOG@(soma)` escreve **12**. Com a tabela você prova isso, em vez de adivinhar.',
          ],
          visual: {
            type: 'table',
            columns: ['Volta', 'i', 'soma antes', 'soma depois'],
            rows: [
              ['1', '1', '0', '2'],
              ['2', '2', '2', '6'],
              ['3', '3', '6', '12'],
            ],
            highlightRows: [2],
            caption: 'Saída final: 12.',
          },
        },
        {
          title: 'Caçando um bug',
          kind: 'problema',
          body: [
            m(
              'Este código quer somar três preços, mas escreve `NaN` ("não é um número"). Faça o teste de mesa para achar a causa.',
              'Este código quer somar três preços, mas escreve 30 em vez de 60. Faça o teste de mesa para achar a causa.',
              'Este código quer somar três preços, mas escreve 30 em vez de 60. Faça o teste de mesa para achar a causa.',
              'Este código quer somar três preços, mas escreve 30 em vez de 60. Faça o teste de mesa para achar a causa.',
            ),
            m(
              'Na volta com `i = 3`, `lista[3]` não existe: vale `undefined`. Somar um número com `undefined` dá `NaN`. O erro está em `<=`: o certo é `<`.',
              'Na tabela, `i` só chega a 0 e 1: o `range(len(lista) - 1)` para antes do último índice, então o 30 nunca entra na soma. O erro está no `- 1`: o certo é `range(len(lista))`.',
              'Na tabela, `i` só chega a 0 e 1: a condição `i < lista.size() - 1` para antes do último índice, então o 30 nunca entra na soma. O erro está no `- 1`: o certo é `i < lista.size()`.',
              'Na tabela, `i` só chega a 0 e 1: a condição `i < lista.Count - 1` para antes do último índice, então o 30 nunca entra na soma. O erro está no `- 1`: o certo é `i < lista.Count`.',
            ),
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O bug aparece onde o valor da tabela deixa de bater com o que você esperava.' },
          visual: cv(
            L(
              'let lista = [10, 20, 30];\nlet soma = 0;\nfor (let i = 0; i <= lista.length; i++) {\n  soma = soma + lista[i];\n}\nconsole.log(soma);',
              'lista = [10, 20, 30]\nsoma = 0\nfor i in range(len(lista) - 1):\n    soma = soma + lista[i]\nprint(soma)',
              'List<Integer> lista = List.of(10, 20, 30);\nint soma = 0;\nfor (int i = 0; i < lista.size() - 1; i++) {\n  soma = soma + lista.get(i);\n}\nSystem.out.println(soma);',
              'List<int> lista = new() { 10, 20, 30 };\nint soma = 0;\nfor (int i = 0; i < lista.Count - 1; i++) {\n  soma = soma + lista[i];\n}\nConsole.WriteLine(soma);',
            ),
            {
              highlight: [3, 4],
              vars: {
                javascript: [{ name: 'i', value: '3', changed: true }, { name: 'soma', value: 'NaN', changed: true }],
                python: [{ name: 'i', value: '1', changed: true }, { name: 'soma', value: '30', changed: true }],
                java: [{ name: 'i', value: '1', changed: true }, { name: 'soma', value: '30', changed: true }],
                csharp: [{ name: 'i', value: '1', changed: true }, { name: 'soma', value: '30', changed: true }],
              },
              output: { javascript: ['NaN'], python: ['30'], java: ['30'], csharp: ['30'] },
              note: {
                javascript: 'lista.length vale 3, mas o último índice é 2.',
                python: 'len(lista) vale 3, mas o laço para no índice 1: falta o último.',
                java: 'lista.size() vale 3, mas o laço para no índice 1: falta o último.',
                csharp: 'lista.Count vale 3, mas o laço para no índice 1: falta o último.',
              },
            },
          ),
        },
        {
          title: 'Sua vez: dois contadores',
          kind: 'pratica',
          body: ['Monte a tabela com as colunas `a` e `b`. Em cada volta, atualize `a` primeiro e depois `b`. Pare quando `a < 10` for falso.'],
          visual: cv(abCode, { vars: [{ name: 'a', value: '?' }, { name: 'b', value: '?' }] }),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: abCode,
            answer: '15',
            explanation: 'Voltas: (a=3, b=3), depois (a=6, b=4), depois (a=10, b=5). Com a = 10, a condição `10 < 10` é falsa e o laço para. Então escreve 10 + 5 = 15.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'No **teste de mesa**, você cria colunas para as variáveis, executa uma linha por vez e anota só o que mudou.',
            'Em laços, uma linha da tabela por volta. Comparar a tabela com o que você esperava revela o bug. Na próxima fase, você vai ver como **programas diferentes conversam** entre si.',
          ],
          visual: {
            type: 'table',
            columns: ['Passo', 'O que fazer'],
            rows: [
              ['1', 'colunas para cada variável'],
              ['2', 'executar uma linha por vez'],
              ['3', 'anotar só o que mudou'],
              ['4', 'comparar com o esperado'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: dados e estado',
    intro: 'Dez questões sobre listas, objetos, estado e teste de mesa. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Dada a lista abaixo, qual é o valor de `' + at('cores', '2') + '`?',
        code: L(
          'let cores = ["azul", "verde", "rosa"];',
          'cores = ["azul", "verde", "rosa"]',
          'List<String> cores = List.of("azul", "verde", "rosa");',
          'List<string> cores = new() { "azul", "verde", "rosa" };',
        ),
        options: ['verde', 'azul', 'rosa', '@NIL@'],
        answer: 2,
        explanation: 'O índice começa em 0: `' + at('cores', '0') + '` é "azul", `' + at('cores', '1') + '` é "verde" e `' + at('cores', '2') + '` é "rosa".',
      },
      {
        type: 'mcq',
        prompt: 'Uma lista tem 5 itens. Qual é o índice do último item?',
        options: ['5', '6', '3', '4'],
        answer: 3,
        explanation:
          'Os índices vão de 0 a ' +
          m('`length - 1`', '`len(lista) - 1`', '`lista.size() - 1`', '`lista.Count - 1`') +
          '. Com 5 itens, vão de 0 a 4. O índice 5 já não existe e ' +
          m('devolveria `undefined`', 'daria o erro `IndexError`', 'lançaria `IndexOutOfBoundsException`', 'lançaria `ArgumentOutOfRangeException`') +
          '.',
      },
      {
        type: 'numeric',
        prompt:
          'Depois de `' +
          m(
            'let notas = [8, 6, 10]; notas[1] = 9;',
            'notas = [8, 6, 10]; notas[1] = 9',
            'List<Integer> notas = new ArrayList<>(List.of(8, 6, 10)); notas.set(1, 9);',
            'List<int> notas = new() { 8, 6, 10 }; notas[1] = 9;',
          ) +
          '`, quanto vale `' +
          m('notas[0] + notas[1]', 'notas[0] + notas[1]', 'notas.get(0) + notas.get(1)', 'notas[0] + notas[1]') +
          '`?',
        answer: 17,
        explanation:
          'A atribuição troca o item de índice 1 (6) por 9. A lista fica [8, 9, 10], e `' +
          m('notas[0] + notas[1]', 'notas[0] + notas[1]', 'notas.get(0) + notas.get(1)', 'notas[0] + notas[1]') +
          '` é 8 + 9 = 17.',
      },
      {
        type: 'mcq',
        prompt: 'Como ler o campo `nota` do objeto abaixo?',
        code: L(
          'let aluno = { nome: "Beto", nota: 8 };',
          'aluno = {"nome": "Beto", "nota": 8}',
          'Map<String, Object> aluno = Map.of("nome", "Beto", "nota", 8);',
          'var aluno = new Dictionary<string, object> {\n  ["nome"] = "Beto", ["nota"] = 8\n};',
        ),
        options: [m('aluno.nota', 'aluno["nota"]', 'aluno.get("nota")', 'aluno["nota"]'), 'aluno[nota]', 'aluno(nota)', 'nota.aluno'],
        answer: 0,
        explanation: m(
          'Em objetos, o acesso é por **nome da chave**: `aluno.nota` (ou `aluno["nota"]`, com aspas). Sem aspas, `aluno[nota]` procuraria uma variável chamada nota.',
          'Em dicionários, o acesso é por **nome da chave**, entre colchetes e com aspas: `aluno["nota"]`. Sem aspas, `aluno[nota]` procuraria uma variável chamada nota.',
          'Em mapas, o acesso é por **nome da chave**: `aluno.get("nota")`. As outras formas não existem em Java.',
          'Em dicionários, o acesso é por **nome da chave**, entre colchetes e com aspas: `aluno["nota"]`. Sem aspas, `aluno[nota]` procuraria uma variável chamada nota.',
        ),
      },
      {
        type: 'multi',
        prompt: 'Marque as afirmações **verdadeiras** sobre estado e cópias.',
        options: [
          'Estado é o conjunto de valores que o programa guarda num dado momento',
          'Uma variável nunca pode mudar de valor depois de criada',
          'Com listas, `b = a` faz `a` e `b` apontarem para a mesma lista',
          'Copiar com `' + m('[...a]', 'list(a)', 'new ArrayList<>(a)', 'new List<int>(a)') + '` cria uma lista independente da original',
        ],
        answers: [0, 2, 3],
        explanation:
          'Estado é a memória atual do programa. `b = a` com listas compartilha a mesma lista, e `' +
          m('[...a]', 'list(a)', 'new ArrayList<>(a)', 'new List<int>(a)') +
          '` cria outra. Variáveis podem sim mudar, e é por isso que se chamam variáveis.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: L(
          'let loja = [\n  { item: "Pão", qtd: 3 },\n  { item: "Leite", qtd: 2 }\n];\nloja[1].qtd = loja[1].qtd + loja[0].qtd;\nconsole.log(loja[1].qtd);',
          'loja = [\n    {"item": "Pão", "qtd": 3},\n    {"item": "Leite", "qtd": 2},\n]\nloja[1]["qtd"] = loja[1]["qtd"] + loja[0]["qtd"]\nprint(loja[1]["qtd"])',
          'List<Map<String, Object>> loja = new ArrayList<>();\nloja.add(new HashMap<>(Map.of("item", "Pão", "qtd", 3)));\nloja.add(new HashMap<>(Map.of("item", "Leite", "qtd", 2)));\nint soma = (int) loja.get(1).get("qtd") + (int) loja.get(0).get("qtd");\nloja.get(1).put("qtd", soma);\nSystem.out.println(loja.get(1).get("qtd"));',
          'var loja = new List<Dictionary<string, object>> {\n  new() { ["item"] = "Pão", ["qtd"] = 3 },\n  new() { ["item"] = "Leite", ["qtd"] = 2 }\n};\nloja[1]["qtd"] = (int)loja[1]["qtd"] + (int)loja[0]["qtd"];\nConsole.WriteLine(loja[1]["qtd"]);',
        ),
        answer: '5',
        explanation: m(
          '`loja[1]` é o objeto do Leite (qtd 2) e `loja[0]` é o do Pão (qtd 3). A linha 5 guarda 2 + 3 = 5 no campo qtd do Leite.',
          '`loja[1]` é o dicionário do Leite (qtd 2) e `loja[0]` é o do Pão (qtd 3). A linha 5 guarda 2 + 3 = 5 no campo qtd do Leite.',
          '`loja.get(1)` é o mapa do Leite (qtd 2) e `loja.get(0)` é o do Pão (qtd 3). A linha 4 soma 2 + 3 e a linha 5 guarda 5 no campo qtd do Leite.',
          '`loja[1]` é o dicionário do Leite (qtd 2) e `loja[0]` é o do Pão (qtd 3). A linha 5 guarda 2 + 3 = 5 no campo qtd do Leite.',
        ),
      },
      {
        type: 'bugline',
        prompt: 'O código deveria somar **todos** os preços. Em qual linha está o bug?',
        code: L(
          'let precos = [10, 20, 30];\nlet total = 0;\nfor (let i = 1; i < precos.length; i++) {\n  total = total + precos[i];\n}\nconsole.log(total);',
          'precos = [10, 20, 30]\ntotal = 0\nfor i in range(1, len(precos)):\n    total = total + precos[i]\nprint(total)',
          'List<Integer> precos = List.of(10, 20, 30);\nint total = 0;\nfor (int i = 1; i < precos.size(); i++) {\n  total = total + precos.get(i);\n}\nSystem.out.println(total);',
          'List<int> precos = new() { 10, 20, 30 };\nint total = 0;\nfor (int i = 1; i < precos.Count; i++) {\n  total = total + precos[i];\n}\nConsole.WriteLine(total);',
        ),
        answer: 3,
        explanation:
          'O laço começa em `i = 1`, então pula o índice 0 (o valor 10) e escreve 50 em vez de 60. O certo é ' +
          m('`let i = 0`', '`range(len(precos))`, que começa em 0', '`int i = 0`') +
          '.',
      },
      {
        type: 'output',
        prompt: 'Faça o teste de mesa. O que o código escreve?',
        code: L(
          'let x = 4;\nlet y = 1;\nfor (let i = 0; i < 3; i++) {\n  y = y * 2 + x;\n  x = x - 1;\n}\nconsole.log(y);',
          'x = 4\ny = 1\nfor i in range(3):\n    y = y * 2 + x\n    x = x - 1\nprint(y)',
          'int x = 4;\nint y = 1;\nfor (int i = 0; i < 3; i++) {\n  y = y * 2 + x;\n  x = x - 1;\n}\nSystem.out.println(y);',
          'int x = 4;\nint y = 1;\nfor (int i = 0; i < 3; i++) {\n  y = y * 2 + x;\n  x = x - 1;\n}\nConsole.WriteLine(y);',
        ),
        answer: '32',
        explanation: 'Volta 1: y = 1*2+4 = 6 e x = 3. Volta 2: y = 6*2+3 = 15 e x = 2. Volta 3: y = 15*2+2 = 32 e x = 1. A saída é 32.',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem os passos de um teste de mesa.',
        items: [
          'Criar uma coluna para cada variável',
          'Executar a primeira linha e anotar os novos valores',
          'Seguir linha a linha, atualizando só o que mudou',
          'Comparar a saída final com a esperada',
        ],
        explanation: 'Primeiro monte a estrutura (colunas), depois execute em ordem. Só no final, com a tabela pronta, faz sentido comparar com o resultado esperado.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: L(
          'let a = [1, 2];\nlet b = a;\nlet c = [...a];\nb.push(3);\nc.push(4);\nconsole.log(a.length + c.length);',
          'a = [1, 2]\nb = a\nc = list(a)\nb.append(3)\nc.append(4)\nprint(len(a) + len(c))',
          'List<Integer> a = new ArrayList<>(List.of(1, 2));\nList<Integer> b = a;\nList<Integer> c = new ArrayList<>(a);\nb.add(3);\nc.add(4);\nSystem.out.println(a.size() + c.size());',
          'List<int> a = new() { 1, 2 };\nList<int> b = a;\nList<int> c = new List<int>(a);\nb.Add(3);\nc.Add(4);\nConsole.WriteLine(a.Count + c.Count);',
        ),
        answer: '6',
        explanation: '`b` é outra etiqueta da mesma lista de `a`: depois do `@PUSH@`, `a` é [1, 2, 3] (tamanho 3). `c` é uma cópia independente: [1, 2, 4] (tamanho 3). Total: 3 + 3 = 6.',
      },
    ],
  },
}, {
  PUSH: m('push', 'append', 'add', 'Add'),
  F0: at('frutas', '0'),
  F1: at('frutas', '1'),
  F2: at('frutas', '2'),
  F3: at('frutas', '3'),
  N2: at('nums', '2'),
  LENF: len('frutas'),
});
