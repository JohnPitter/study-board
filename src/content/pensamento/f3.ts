import type { ArrayVisual, CodeVisual, FlowVisual, MetricsVisual, Phase } from '../types';

/* Todos os exemplos usam JavaScript simples. */
const js = (code: string, o: Partial<CodeVisual> = {}): CodeVisual => ({ type: 'code', lang: 'js', code, ...o });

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

const mesaCode = 'let x = 3;\nlet y = x * 2;\nx = y + 1;\nconsole.log(x);';
const lacoMesa = 'let soma = 0;\nfor (let i = 1; i <= 3; i++) {\n  soma = soma + i * 2;\n}\nconsole.log(soma);';

export const phase: Phase = {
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
        'Usar length, push e pop',
        'Percorrer uma lista com for',
      ],
      steps: [
        {
          title: 'Uma caixinha para muitas coisas',
          kind: 'problema',
          body: [
            'Na lista de compras há pão, leite, café e ovos. Criar uma variável para cada item (`item1`, `item2`...) fica inviável quando são 50 itens, e impossível quando a quantidade muda.',
            'Para isso existe a **lista** (em JavaScript, *array*): uma só variável que guarda vários valores, **em ordem**.',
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
            'Escrevemos os valores entre colchetes e separados por vírgula: `let frutas = ["maçã", "banana", "uva"];`.',
            'Cada valor ocupa uma **posição**. O número da posição é o **índice**.',
          ],
          visual: frutas({ caption: 'frutas = ["maçã", "banana", "uva"]' }),
        },
        {
          title: 'O índice começa em 0',
          kind: 'conceito',
          body: [
            'Para pegar um item, use o nome da lista e o índice entre colchetes: `frutas[0]` é `"maçã"`.',
            'A contagem começa em **0**, não em 1. O índice conta quantos itens vêm **antes**: antes da maçã não há nenhum.',
          ],
          callout: { label: 'REPARE', text: 'O primeiro item é frutas[0], o segundo é frutas[1], o terceiro é frutas[2].' },
          visual: frutas({
            cells: [{ value: 'maçã', state: 'active' }, { value: 'banana' }, { value: 'uva' }],
            caption: 'frutas[0] é "maçã"',
          }),
        },
        {
          title: 'Tamanho e último item',
          kind: 'exemplo',
          body: [
            '`frutas.length` dá o **tamanho**: 3. Como a contagem começa em 0, o último índice é `length - 1`, ou seja, 2.',
            'Pedir um índice que não existe, como `frutas[3]`, devolve `undefined` ("indefinido"). É um erro comum!',
          ],
          visual: frutas({
            cells: [{ value: 'maçã', state: 'dim' }, { value: 'banana', state: 'dim' }, { value: 'uva', state: 'match' }],
            caption: 'Último item: frutas[frutas.length - 1] = "uva"',
          }),
        },
        {
          title: 'Mudando a lista',
          kind: 'exemplo',
          body: [
            '`push` coloca um item **no fim**; `pop` tira o **último**. Para trocar um item, atribua ao índice: `frutas[0] = "pera";`.',
            'A lista abaixo mostra o antes e o depois de `frutas.push("manga")`.',
          ],
          visual: frutas({
            rows: [
              {
                label: 'depois',
                cells: [{ value: 'maçã' }, { value: 'banana' }, { value: 'uva' }, { value: 'manga', state: 'active' }],
                pointers: [{ index: 3, label: '[3]' }],
              },
            ],
            caption: 'Primeira fileira: antes. Segunda: depois do push.',
          }),
        },
        {
          title: 'Percorrendo com for',
          kind: 'exemplo',
          body: [
            'Junte lista e laço: o `i` vira o índice e vai de 0 até `length - 1`. Aqui, uma média de notas.',
            'Na imagem, o laço acabou de fazer a volta com `i = 1`: somou 7 + 5, então `soma` vale 12.',
          ],
          visual: js(
            'let notas = [7, 5, 9];\nlet soma = 0;\nfor (let i = 0; i < notas.length; i++) {\n  soma = soma + notas[i];\n}\nconsole.log(soma / notas.length);',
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
          body: [
            'Desenhe a lista na cabeça e acompanhe cada linha. Cuidado com o `push` e com a posição que `nums[2]` aponta.',
          ],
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
            code: 'let nums = [4, 8, 15];\nnums.push(16);\nconsole.log(nums[2] + nums.length);',
            answer: '19',
            explanation: 'Depois do `push`, a lista é [4, 8, 15, 16], com tamanho 4. `nums[2]` é 15, e 15 + 4 = 19.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Uma **lista** guarda valores em ordem. O **índice** começa em 0, e o último é `length - 1`.',
            'Na próxima lição, você verá outro jeito de organizar dados, quando a posição não basta e cada valor precisa de um **nome**.',
          ],
          visual: {
            type: 'table',
            columns: ['Operação', 'Código', 'Efeito'],
            rows: [
              ['ler', 'lista[0]', 'primeiro item'],
              ['tamanho', 'lista.length', 'quantidade de itens'],
              ['adicionar', 'lista.push(x)', 'x no fim'],
              ['remover', 'lista.pop()', 'tira o último'],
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
            'Um **objeto** (também chamado dicionário) é um conjunto de pares **chave: valor**. A chave é o nome do campo; o valor é o dado.',
            'Escrevemos entre chaves `{ }`: `let pessoa = { nome: "Ana", idade: 28, cidade: "Recife" };`.',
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
            'Use ponto e a chave: `pessoa.nome`. Também vale colchetes com texto: `pessoa["idade"]`.',
            'Se a chave não existir, o resultado é `undefined`, e o programa segue sem avisar.',
          ],
          visual: js(
            'let pessoa = { nome: "Ana", idade: 28 };\nconsole.log(pessoa.nome);\nconsole.log(pessoa["idade"]);\nconsole.log(pessoa.email);',
            { highlight: [2, 3, 4], output: ['Ana', '28', 'undefined'], note: 'Não há campo email, por isso undefined.' },
          ),
        },
        {
          title: 'Alterando e adicionando',
          kind: 'exemplo',
          body: [
            'Para mudar um campo, atribua a ele: `pessoa.idade = 29;`. Para criar um novo, a sintaxe é a mesma: `pessoa.email = "ana@mail.com";`.',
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
            'Dados reais costumam ser **listas de objetos**: vários produtos, cada um com nome e preço. `produtos[1].preco` pega o preço do segundo.',
            'O laço percorre a lista pelo índice e acumula os preços. O total é 2 + 5 + 12 = 19.',
          ],
          visual: js(
            'let produtos = [\n  { nome: "Pão", preco: 2 },\n  { nome: "Leite", preco: 5 },\n  { nome: "Café", preco: 12 }\n];\nlet total = 0;\nfor (let i = 0; i < produtos.length; i++) {\n  total = total + produtos[i].preco;\n}\nconsole.log(total);',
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
            code: 'let carro = { marca: "Fiat", ano: 2020 };\ncarro.ano = carro.ano + 1;\ncarro.cor = "azul";\nconsole.log(carro.ano);',
            answer: '2021',
            explanation: 'A linha 2 lê o ano atual (2020), soma 1 e guarda o 2021 no mesmo campo. A linha 3 só cria o campo `cor`, sem mexer em `ano`.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Objetos** guardam pares chave-valor: `objeto.chave` lê e `objeto.chave = valor` altera ou cria. **Listas de objetos** representam tabelas inteiras.',
            'Mas o que acontece com esses dados quando o programa roda por horas? É a ideia de **estado**, na próxima lição.',
          ],
          visual: {
            type: 'table',
            columns: ['Ação', 'Código'],
            rows: [
              ['criar', 'let p = { nome: "Ana" };'],
              ['ler', 'p.nome'],
              ['alterar / criar', 'p.idade = 29;'],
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
            'Cada clique ou ação do usuário é um evento que **muda** o estado. Adicionar o café roda `push` na lista e soma ao total.',
            'Mudar um valor que já existe é **mutação**. Depois, a tela é redesenhada a partir do novo estado.',
          ],
          visual: js('let carrinho = [];\nlet total = 0;\ncarrinho.push("Café");\ntotal = total + 12;', {
            highlight: [3, 4],
            vars: [
              { name: 'carrinho', value: '["Café"]', changed: true },
              { name: 'total', value: '12', changed: true },
            ],
          }),
        },
        {
          title: 'Valores simples são copiados',
          kind: 'conceito',
          body: [
            'Quando você copia um número, texto ou booleano, nasce um **valor novo e independente**. Mudar um não afeta o outro.',
            'Em `y = x`, a caixinha `y` recebe uma cópia do 5. Depois, `y = 9` só mexe em `y`.',
          ],
          visual: js('let x = 5;\nlet y = x;\ny = 9;\nconsole.log(x);', {
            highlight: [3],
            vars: [
              { name: 'x', value: '5' },
              { name: 'y', value: '9', changed: true },
            ],
            output: ['5'],
          }),
        },
        {
          title: 'Listas são compartilhadas',
          kind: 'problema',
          body: [
            'Com listas e objetos é diferente. `let b = a;` **não** cria outra lista: cria uma segunda etiqueta para a **mesma** lista.',
            'Se você fizer `b.push(3)`, a lista muda, e `a` também enxerga a mudança, porque é a mesma lista.',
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
            badges: [{ node: 'lista', text: 'b.push(3)', tone: 'warn' }],
          }),
        },
        {
          title: 'Fazendo uma cópia de verdade',
          kind: 'exemplo',
          body: [
            'Para criar uma lista **independente**, copie os itens: `let c = [...a];`. Os três pontos "espalham" os itens numa lista nova.',
            'Agora `c` aponta para outra lista. Um `c.push(9)` não altera a lista de `a`.',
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
            badges: [{ node: 'copia', text: '[...a]', tone: 'ok' }],
          }),
        },
        {
          title: 'Sua vez: quem mudou?',
          kind: 'pratica',
          body: ['Pense no desenho: quantas listas existem? Depois acompanhe o `push`.'],
          visual: duasEtiquetas({ activeNodes: ['a', 'b', 'lista'] }),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: 'let a = [1, 2];\nlet b = a;\nb.push(3);\nconsole.log(a.length);',
            answer: '3',
            explanation: '`b = a` não copia a lista: as duas variáveis apontam para a mesma. O `push` por `b` deixa a lista com [1, 2, 3], e `a.length` é 3.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Estado** é o que o programa guarda agora; **mutação** é alterá-lo. Valores simples são copiados; listas e objetos são **compartilhados** por referência.',
            'Para uma cópia independente, use `[...lista]`. Na próxima lição, você vai treinar a acompanhar esse estado passo a passo: o **teste de mesa**.',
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
          visual: js(mesaCode, { vars: [{ name: 'x', value: '?' }, { name: 'y', value: '?' }], note: 'Qual será a saída? Vamos descobrir.' }),
        },
        {
          title: 'Passo 1: x ← 3',
          kind: 'exemplo',
          body: [
            'Monte uma coluna para cada variável. Execute a primeira linha: `x` passa a valer 3.',
            'Regra de ouro: **uma linha por vez**, e só mude na tabela o que aquela linha mudou.',
          ],
          visual: js(mesaCode, { highlight: [1], vars: [{ name: 'x', value: '3', changed: true }, { name: 'y', value: '—' }] }),
        },
        {
          title: 'Passos 2 a 4',
          kind: 'exemplo',
          body: [
            'Linha 2: `y` recebe `x * 2`, ou seja, 3 * 2 = 6. Linha 3: `x` recebe `y + 1`, ou seja, 6 + 1 = 7. O `x` antigo (3) é substituído.',
            'Linha 4: escreve o x atual, 7.',
          ],
          callout: { label: 'REPARE', text: 'Cada linha usa os valores que existem naquele momento, não os do começo.' },
          visual: js(mesaCode, {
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
          visual: js(lacoMesa, { highlight: [3], vars: [{ name: 'i', value: '1' }, { name: 'soma', value: '2', changed: true }], note: 'Primeira volta.' }),
        },
        {
          title: 'A tabela completa',
          kind: 'exemplo',
          body: [
            'Repetindo para as voltas 2 e 3, a tabela fica assim. Quando `i` chega a 4, a condição `4 <= 3` falha e o laço termina.',
            'Na saída, `console.log(soma)` escreve **12**. Com a tabela você prova isso, em vez de adivinhar.',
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
            'Este código quer somar três preços, mas escreve `NaN` ("não é um número"). Faça o teste de mesa para achar a causa.',
            'Na volta com `i = 3`, `lista[3]` não existe: vale `undefined`. Somar um número com `undefined` dá `NaN`. O erro está em `<=`: o certo é `<`.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O bug aparece onde o valor da tabela deixa de bater com o que você esperava.' },
          visual: js(
            'let lista = [10, 20, 30];\nlet soma = 0;\nfor (let i = 0; i <= lista.length; i++) {\n  soma = soma + lista[i];\n}\nconsole.log(soma);',
            { highlight: [3, 4], vars: [{ name: 'i', value: '3', changed: true }, { name: 'soma', value: 'NaN', changed: true }], output: ['NaN'], note: 'lista.length vale 3, mas o último índice é 2.' },
          ),
        },
        {
          title: 'Sua vez: dois contadores',
          kind: 'pratica',
          body: ['Monte a tabela com as colunas `a` e `b`. Em cada volta, atualize `a` primeiro e depois `b`. Pare quando `a < 10` for falso.'],
          visual: js(
            'let a = 1;\nlet b = 2;\nwhile (a < 10) {\n  a = a + b;\n  b = b + 1;\n}\nconsole.log(a + b);',
            { vars: [{ name: 'a', value: '?' }, { name: 'b', value: '?' }] },
          ),
          check: {
            type: 'output',
            prompt: 'O que o código escreve?',
            code: 'let a = 1;\nlet b = 2;\nwhile (a < 10) {\n  a = a + b;\n  b = b + 1;\n}\nconsole.log(a + b);',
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
        prompt: 'Dada a lista abaixo, qual é o valor de `cores[2]`?',
        code: 'let cores = ["azul", "verde", "rosa"];',
        options: ['verde', 'azul', 'rosa', 'undefined'],
        answer: 2,
        explanation: 'O índice começa em 0: `cores[0]` é "azul", `cores[1]` é "verde" e `cores[2]` é "rosa".',
      },
      {
        type: 'mcq',
        prompt: 'Uma lista tem 5 itens. Qual é o índice do último item?',
        options: ['5', '6', '3', '4'],
        answer: 3,
        explanation: 'Os índices vão de 0 a `length - 1`. Com 5 itens, vão de 0 a 4. O índice 5 já não existe e devolveria `undefined`.',
      },
      {
        type: 'numeric',
        prompt: 'Depois de `let notas = [8, 6, 10]; notas[1] = 9;`, quanto vale `notas[0] + notas[1]`?',
        answer: 17,
        explanation: 'A atribuição troca o item de índice 1 (6) por 9. A lista fica [8, 9, 10], e `notas[0] + notas[1]` é 8 + 9 = 17.',
      },
      {
        type: 'mcq',
        prompt: 'Como ler o campo `nota` do objeto abaixo?',
        code: 'let aluno = { nome: "Beto", nota: 8 };',
        options: ['aluno.nota', 'aluno[nota]', 'aluno(nota)', 'nota.aluno'],
        answer: 0,
        explanation: 'Em objetos, o acesso é por **nome da chave**: `aluno.nota` (ou `aluno["nota"]`, com aspas). Sem aspas, `aluno[nota]` procuraria uma variável chamada nota.',
      },
      {
        type: 'multi',
        prompt: 'Marque as afirmações **verdadeiras** sobre estado e cópias.',
        options: [
          'Estado é o conjunto de valores que o programa guarda num dado momento',
          'Uma variável nunca pode mudar de valor depois de criada',
          'Com listas, `b = a` faz `a` e `b` apontarem para a mesma lista',
          'Copiar com `[...a]` cria uma lista independente da original',
        ],
        answers: [0, 2, 3],
        explanation: 'Estado é a memória atual do programa. `b = a` com listas compartilha a mesma lista, e `[...a]` cria outra. Variáveis podem sim mudar, e é por isso que se chamam variáveis.',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: 'let loja = [\n  { item: "Pão", qtd: 3 },\n  { item: "Leite", qtd: 2 }\n];\nloja[1].qtd = loja[1].qtd + loja[0].qtd;\nconsole.log(loja[1].qtd);',
        answer: '5',
        explanation: '`loja[1]` é o objeto do Leite (qtd 2) e `loja[0]` é o do Pão (qtd 3). A linha 5 guarda 2 + 3 = 5 no campo qtd do Leite.',
      },
      {
        type: 'bugline',
        prompt: 'O código deveria somar **todos** os preços. Em qual linha está o bug?',
        code: 'let precos = [10, 20, 30];\nlet total = 0;\nfor (let i = 1; i < precos.length; i++) {\n  total = total + precos[i];\n}\nconsole.log(total);',
        answer: 3,
        explanation: 'O laço começa em `i = 1`, então pula o índice 0 (o valor 10) e escreve 50 em vez de 60. O certo é `let i = 0`.',
      },
      {
        type: 'output',
        prompt: 'Faça o teste de mesa. O que o código escreve?',
        code: 'let x = 4;\nlet y = 1;\nfor (let i = 0; i < 3; i++) {\n  y = y * 2 + x;\n  x = x - 1;\n}\nconsole.log(y);',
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
        code: 'let a = [1, 2];\nlet b = a;\nlet c = [...a];\nb.push(3);\nc.push(4);\nconsole.log(a.length + c.length);',
        answer: '6',
        explanation: '`b` é outra etiqueta da mesma lista de `a`: depois do push, `a` é [1, 2, 3] (tamanho 3). `c` é uma cópia independente: [1, 2, 4] (tamanho 3). Total: 3 + 3 = 6.',
      },
    ],
  },
};
