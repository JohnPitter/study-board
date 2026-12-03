import type { ArrayVisual, CodeVisual, FlowVisual, Phase, TimelineVisual } from '../types';
import { cv, L, m } from './langkit';

const code = (src: string, o: Partial<CodeVisual> = {}): CodeVisual => ({ type: 'code', lang: 'text', code: src, ...o });

const espera = (async_: boolean): TimelineVisual => ({
  type: 'timeline',
  unit: 'ms',
  total: 260,
  lanes: [
    {
      label: 'App',
      segments: async_
        ? [
            { start: 0, end: 20, label: 'pede', tone: 'violet' },
            { start: 20, end: 220, label: 'faz outras coisas', tone: 'green' },
            { start: 220, end: 260, label: 'aviso', tone: 'violet' },
          ]
        : [
            { start: 0, end: 20, label: 'pede', tone: 'violet' },
            { start: 20, end: 220, label: 'esperando...', tone: 'orange' },
            { start: 220, end: 260, label: 'usa', tone: 'green' },
          ],
    },
    { label: 'Servidor', segments: [{ start: 20, end: 220, label: 'processa', tone: 'ink' }] },
  ],
});

const fluxoFila = (over: Partial<FlowVisual> = {}): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'app', label: 'App', kind: 'client', x: 14, y: 50 },
    { id: 'fila', label: 'Fila', kind: 'queue', x: 50, y: 50 },
    { id: 'email', label: 'Envio de e-mail', kind: 'service', x: 86, y: 50 },
  ],
  edges: [
    { from: 'app', to: 'fila', label: 'mensagem' },
    { from: 'fila', to: 'email' },
  ],
  ...over,
});

const cicloHttp = (over: Partial<FlowVisual> = {}): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'app', label: 'App pede', kind: 'client', x: 14, y: 28 },
    { id: 'srv', label: 'Servidor', kind: 'server', x: 86, y: 28 },
    { id: 'resp', label: 'App recebe', kind: 'client', x: 14, y: 72 },
  ],
  edges: [
    { from: 'app', to: 'srv', label: 'requisição' },
    { from: 'srv', to: 'resp', label: 'resposta' },
  ],
  ...over,
});

const pubsub = (over: Partial<FlowVisual> = {}): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'loja', label: 'Loja', kind: 'service', x: 12, y: 50 },
    { id: 'canal', label: 'Canal de eventos', kind: 'queue', x: 48, y: 50 },
    { id: 'estoque', label: 'Estoque', kind: 'service', x: 88, y: 20 },
    { id: 'mail', label: 'E-mail', kind: 'service', x: 88, y: 50 },
    { id: 'nota', label: 'Nota fiscal', kind: 'service', x: 88, y: 80 },
  ],
  edges: [
    { from: 'loja', to: 'canal', label: 'pedido.pago' },
    { from: 'canal', to: 'estoque' },
    { from: 'canal', to: 'mail' },
    { from: 'canal', to: 'nota' },
  ],
  ...over,
});

const fila = (cells: ArrayVisual['cells'], pointers: ArrayVisual['pointers'], caption: string): ArrayVisual => ({
  type: 'array',
  cells,
  pointers,
  caption,
});

export const phase: Phase = {
  id: 'pensamento-f4',
  title: 'Como programas conversam (tipos de comunicação)',
  summary: 'Funções, chamadas, requisições, eventos e mensagens: as formas de um programa falar com outro.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'pensamento-sincrona-assincrona',
      title: 'Comunicação síncrona e assíncrona',
      minutes: 9,
      level: 'Iniciante',
      summary: 'Ligação telefônica ou mensagem de WhatsApp: esperar a resposta ou seguir em frente e ser avisado depois.',
      objectives: [
        'Diferenciar comunicação síncrona e assíncrona',
        'Ler uma linha do tempo de espera',
        'Reconhecer quando cada tipo é mais adequado',
        'Entender o papel de uma fila de mensagens',
      ],
      steps: [
        {
          title: 'Ligação ou mensagem?',
          kind: 'problema',
          body: [
            'Você precisa de uma informação de um amigo. Pode **ligar**, e ficar na linha até ele responder. Ou mandar uma **mensagem** no WhatsApp e continuar sua vida até ele responder.',
            'Programas também se comunicam assim. A diferença entre os dois jeitos é **quem espera** e **por quanto tempo**.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Ligação (síncrona)', points: ['Os dois precisam estar presentes', 'Você espera na linha', 'Resposta na hora'], tone: 'violet' },
            right: { title: 'Mensagem (assíncrona)', points: ['Cada um responde quando puder', 'Você segue com outras coisas', 'Resposta chega depois'], tone: 'green' },
          },
        },
        {
          title: 'Síncrona: esperar parado',
          kind: 'conceito',
          body: [
            'Na comunicação **síncrona**, quem pede **fica bloqueado** esperando a resposta. Só depois de recebê-la o programa continua.',
            'Veja a linha do tempo: o app faz o pedido e passa 200 ms parado, enquanto o servidor trabalha.',
          ],
          visual: espera(false),
        },
        {
          title: 'Assíncrona: seguir em frente',
          kind: 'conceito',
          body: [
            'Na **assíncrona**, o app envia o pedido e **segue trabalhando**. Quando a resposta fica pronta, ele recebe um aviso e trata o resultado.',
            'O servidor leva o mesmo tempo, mas o app não perde esses 200 ms: pode atualizar a tela, aceitar outros cliques, enviar outros pedidos.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'A diferença não é a velocidade do servidor, e sim se quem pediu fica parado esperando.' },
          visual: espera(true),
        },
        {
          title: 'Quando usar cada uma',
          kind: 'exemplo',
          body: [
            'Use **síncrona** quando você **precisa da resposta para continuar**: conferir o saldo antes de aprovar uma compra, validar a senha no login.',
            'Use **assíncrona** quando o trabalho é demorado ou o resultado pode esperar: enviar um e-mail de boas-vindas, gerar um relatório do mês, processar um vídeo.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Síncrona', points: ['Validar senha no login', 'Consultar saldo antes de pagar', 'Buscar um CEP'], tone: 'violet' },
            right: { title: 'Assíncrona', points: ['E-mail de boas-vindas', 'Relatório do mês', 'Processar um vídeo enviado'], tone: 'green' },
          },
        },
        {
          title: 'A fila no meio',
          kind: 'conceito',
          body: [
            'Na prática, a comunicação assíncrona costuma usar uma **fila**: o app deixa uma **mensagem** nela e continua. Quem trata a mensagem a pega quando puder.',
            'É como deixar um recado na portaria: quem deixou não precisa esperar o morador chegar.',
          ],
          visual: fluxoFila({
            activeNodes: ['app', 'fila'],
            activeEdges: ['app>fila'],
            packets: [{ edge: 'app>fila', label: 'enviar boas-vindas', color: 'green' }],
            badges: [{ node: 'fila', text: '1 mensagem', tone: 'info' }],
          }),
        },
        {
          title: 'Quando alguém está fora do ar',
          kind: 'exemplo',
          body: [
            'Se o serviço de e-mail cair, numa chamada síncrona o app ficaria esperando até dar erro. Com a fila, a mensagem **fica guardada** e é entregue quando o serviço voltar.',
            'O preço é a complexidade: o resultado não vem na hora, e é preciso planejar como avisar o usuário.',
          ],
          visual: fluxoFila({
            activeNodes: ['fila', 'email'],
            badges: [
              { node: 'email', text: 'fora do ar', tone: 'bad' },
              { node: 'fila', text: '3 aguardando', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'Sua vez: classifique',
          kind: 'pratica',
          body: ['Pense em cada situação: quem pediu **precisa da resposta agora** para continuar?'],
          check: {
            type: 'multi',
            prompt: 'Marque as situações que combinam melhor com comunicação **assíncrona**.',
            options: [
              'Consultar o saldo antes de aprovar uma compra',
              'Enviar o e-mail de boas-vindas depois do cadastro',
              'Gerar o relatório pesado de vendas do mês',
              'Validar a senha no momento do login',
            ],
            answers: [1, 2],
            explanation: 'E-mail e relatório pesado podem esperar e não precisam bloquear o usuário. Saldo e senha decidem o que acontece **agora**, então a resposta é necessária de imediato: síncrona.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Síncrona**: quem pede espera a resposta (como uma ligação). **Assíncrona**: quem pede segue em frente e é avisado depois (como uma mensagem), muitas vezes com uma **fila** no meio.',
            'Na próxima lição, você vai ver o formato mais comum de conversa síncrona na internet: **cliente e servidor**.',
          ],
          visual: {
            type: 'table',
            columns: ['Tipo', 'Analogia', 'Quem espera', 'Exemplo'],
            rows: [
              ['síncrona', 'ligação', 'quem pediu', 'validar senha'],
              ['assíncrona', 'mensagem', 'ninguém bloqueado', 'enviar e-mail'],
            ],
            highlightCols: [2],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'pensamento-cliente-servidor',
      title: 'Cliente e servidor: requisição e resposta',
      minutes: 11,
      level: 'Iniciante',
      summary: 'O cliente pede, o servidor responde; HTTP define os verbos e os códigos de status dessa conversa.',
      objectives: [
        'Explicar os papéis de cliente e servidor',
        'Ler uma requisição HTTP simples',
        'Escolher o verbo certo (GET, POST, PATCH, DELETE)',
        'Interpretar os códigos de status 2xx, 4xx e 5xx',
      ],
      steps: [
        {
          title: 'Quem pede e quem atende',
          kind: 'conceito',
          body: [
            'Num restaurante, você (o **cliente**) faz o pedido e a cozinha (o **servidor**) o atende. Na internet é igual: o navegador ou app é o cliente; o computador que guarda os dados é o servidor.',
            'O cliente **sempre começa** a conversa com uma **requisição**.',
          ],
          visual: cicloHttp({
            nodes: [
              { id: 'app', label: 'App pede', kind: 'client', x: 14, y: 50 },
              { id: 'srv', label: 'Servidor', kind: 'server', x: 86, y: 50 },
            ],
            edges: [{ from: 'app', to: 'srv', label: 'requisição' }],
            activeNodes: ['app', 'srv'],
            activeEdges: ['app>srv'],
            packets: [{ edge: 'app>srv', label: 'GET /produtos/42', color: 'violet' }],
          }),
        },
        {
          title: 'O ciclo requisição → resposta',
          kind: 'conceito',
          body: [
            'O servidor processa o pedido e devolve uma **resposta**. Aí o ciclo termina e o cliente usa o resultado, por exemplo mostrando o produto na tela.',
            'Cada resposta responde **uma** requisição. Para novas informações, o cliente faz um novo pedido.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Cliente pergunta, servidor responde. O servidor não puxa conversa por conta própria.' },
          visual: cicloHttp({
            activeNodes: ['srv', 'resp'],
            activeEdges: ['srv>resp'],
            packets: [{ edge: 'srv>resp', label: '200 OK + dados', color: 'green' }],
          }),
        },
        {
          title: 'Anatomia de uma requisição',
          kind: 'exemplo',
          body: [
            'Uma requisição **HTTP** tem, na primeira linha, o **verbo** (o que fazer), o **caminho** (sobre qual recurso) e a versão do protocolo.',
            'As linhas seguintes são **cabeçalhos**: informações extras, como o site de destino e o formato aceito na resposta.',
          ],
          visual: code('GET /produtos/42 HTTP/1.1\nHost: loja.com\nAccept: application/json', {
            highlight: [1],
            note: 'Verbo GET, caminho /produtos/42.',
          }),
        },
        {
          title: 'Os verbos',
          kind: 'conceito',
          body: [
            'O verbo diz a **intenção** do cliente. Os quatro mais usados: **GET** lê, **POST** cria, **PATCH** (ou PUT) altera e **DELETE** apaga.',
            'Repare como o mesmo caminho, `/pedidos/7`, pode ser lido, alterado ou apagado, dependendo do verbo.',
          ],
          visual: {
            type: 'table',
            columns: ['Verbo', 'Para quê', 'Exemplo'],
            rows: [
              ['GET', 'ler', 'GET /pedidos/7'],
              ['POST', 'criar', 'POST /pedidos'],
              ['PATCH', 'alterar', 'PATCH /pedidos/7'],
              ['DELETE', 'apagar', 'DELETE /pedidos/7'],
            ],
            highlightCols: [0],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual verbo usar para **criar** um novo pedido?',
            options: ['GET', 'DELETE', 'POST', 'PATCH'],
            answer: 2,
            explanation: '**POST** é o verbo de criação. GET só lê, DELETE apaga e PATCH altera algo que já existe.',
          },
        },
        {
          title: 'Códigos de status',
          kind: 'conceito',
          body: [
            'Toda resposta traz um **código de status**: um número que resume o que aconteceu. O primeiro dígito conta a história: 2 deu certo, 4 o erro foi do cliente, 5 o erro foi do servidor.',
            'O famoso **404** significa "não encontrei o que você pediu". Já o **500** diz "tive um problema interno".',
          ],
          visual: {
            type: 'table',
            columns: ['Faixa', 'Significado', 'Exemplos'],
            rows: [
              ['2xx', 'deu certo', '200 OK, 201 Created'],
              ['3xx', 'redirecionamento', '301 Moved'],
              ['4xx', 'erro do cliente', '400 pedido inválido, 404 não achou'],
              ['5xx', 'erro do servidor', '500 erro interno, 503 indisponível'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'A resposta completa',
          kind: 'exemplo',
          body: [
            'A resposta começa pela linha de **status**, depois vêm os cabeçalhos e, após uma linha em branco, o **corpo**: os dados em si, geralmente em JSON.',
            'O cliente lê o status primeiro: se for 200, usa o corpo; se for 404 ou 500, mostra uma mensagem de erro.',
          ],
          visual: code('HTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 42, "nome": "Café", "preco": 12 }', {
            highlight: [1],
            note: 'Status na primeira linha; dados no corpo.',
          }),
        },
        {
          title: 'Sua vez: qual status?',
          kind: 'pratica',
          body: ['O app pede `GET /pedidos/9999`, mas esse pedido nunca existiu. O servidor está funcionando normalmente.'],
          visual: cicloHttp({
            activeNodes: ['srv', 'resp'],
            activeEdges: ['srv>resp'],
            badges: [{ node: 'srv', text: 'pedido não existe', tone: 'warn' }],
          }),
          check: {
            type: 'mcq',
            prompt: 'Qual código de status é o mais adequado nessa resposta?',
            options: ['500', '200', '201', '404'],
            answer: 3,
            explanation: 'O servidor está bem; o que falta é o **recurso** pedido. Isso é 404 (não encontrado). 500 seria um problema interno, 200 e 201 indicariam sucesso.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'O **cliente** envia uma requisição (**verbo** + caminho); o **servidor** devolve uma resposta (**status** + corpo).',
            'GET lê, POST cria, PATCH altera, DELETE apaga. 2xx deu certo, 4xx foi o cliente, 5xx foi o servidor. Para essa conversa dar certo, os dois precisam combinar o formato dos dados: o **contrato**.',
          ],
          visual: cicloHttp({
            activeNodes: ['app', 'srv', 'resp'],
            packets: [
              { edge: 'app>srv', label: 'GET', color: 'violet' },
              { edge: 'srv>resp', label: '200', color: 'green' },
            ],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'pensamento-apis-contratos',
      title: 'APIs e contratos: JSON, entradas e saídas',
      minutes: 10,
      level: 'Intermediário',
      summary: 'API é a porta de entrada de um sistema; o contrato diz exatamente o que enviar e o que esperar de volta.',
      objectives: [
        'Explicar o que é uma API',
        'Ler e escrever JSON simples',
        'Descrever um contrato de entrada e saída',
        'Entender por que quebrar um contrato quebra os clientes',
      ],
      steps: [
        {
          title: 'A porta de entrada',
          kind: 'conceito',
          body: [
            'Uma **API** é a interface pela qual um programa permite que outros o usem. O garçom não deixa você entrar na cozinha: você fala com ele, e ele leva o pedido.',
            'O app não acessa o banco de dados diretamente. Ele conversa com a API, que decide o que mostrar e o que proteger.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'App', kind: 'client', x: 14, y: 50 },
              { id: 'api', label: 'API', kind: 'server', x: 50, y: 50 },
              { id: 'bd', label: 'Banco', kind: 'db', x: 86, y: 50 },
            ],
            edges: [
              { from: 'app', to: 'api', label: 'pede' },
              { from: 'api', to: 'bd' },
            ],
            activeNodes: ['app', 'api'],
            activeEdges: ['app>api'],
          },
        },
        {
          title: 'O contrato',
          kind: 'conceito',
          body: [
            'Para dois programas se entenderem sem conversar antes, eles seguem um **contrato**: o que a API recebe (**entrada**), o que devolve (**saída**) e o que acontece se der errado.',
            'É a ideia de entrada → processamento → saída da fase 1, agora entre dois programas.',
          ],
          visual: {
            type: 'io',
            inputs: [{ label: 'cep (entrada)', value: '"01001000"' }],
            process: 'API de CEP\nbusca o endereço',
            outputs: [
              { label: 'rua', value: 'Praça da Sé' },
              { label: 'cidade', value: 'São Paulo' },
            ],
            active: 'process',
          },
        },
        {
          title: 'JSON: o idioma comum',
          kind: 'exemplo',
          body: [
            'Os dados costumam viajar em **JSON**, um texto com a mesma cara dos objetos que você viu na fase anterior: chaves e valores.',
            'Qualquer linguagem sabe ler JSON, e por isso um app em Kotlin consegue conversar com uma API escrita em Python.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: '{\n  "id": 42,\n  "nome": "Café",\n  "preco": 12.5,\n  "emEstoque": true,\n  "tags": ["bebida", "quente"]\n}',
            highlight: [3],
            note: 'Objeto com número, texto, booleano e lista.',
          },
        },
        {
          title: 'As regras do JSON',
          kind: 'conceito',
          body: [
            'O JSON é rígido: as **chaves** ficam sempre entre **aspas duplas**, textos também, e **não pode sobrar vírgula** no final.',
            'Por ser tão previsível, um programa consegue ler a resposta sem adivinhar nada.',
          ],
          callout: { label: 'REPARE', text: 'Diferente do ' + m('JavaScript', 'Python', 'Java', 'C#') + ', em JSON não vale chave sem aspas, aspas simples nem vírgula no final.' },
          visual: {
            type: 'table',
            columns: ['Tipo', 'Exemplo em JSON'],
            rows: [
              ['texto', '"Café"'],
              ['número', '12.5'],
              ['booleano', 'true'],
              ['lista', '["bebida", "quente"]'],
              ['objeto', '{ "id": 42 }'],
              ['vazio', 'null'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Um contrato bem definido',
          kind: 'exemplo',
          body: [
            'Um bom contrato responde, para cada rota: **o que entra**, **o que sai** quando dá certo e **quais erros** podem acontecer.',
            'Com isso, quem usa a API sabe o que esperar sem ler o código dela.',
          ],
          visual: {
            type: 'table',
            columns: ['Rota', 'Entrada', 'Saída ok', 'Erros'],
            rows: [
              ['GET /produtos/{id}', 'id na URL', '200 + produto', '404 não existe'],
              ['POST /pedidos', 'JSON com itens', '201 + id', '400 sem itens'],
            ],
            highlightRows: [1],
          },
        },
        {
          title: 'Quebrando o contrato',
          kind: 'problema',
          body: [
            'Suponha que a API passe a chamar o campo de `valor` em vez de `preco`, sem avisar. O app antigo continua pedindo `preco`.',
            'Nada trava na hora, mas o campo vem `' + m('undefined', 'None', 'null') + '` e a tela mostra um preço vazio. Por isso APIs só mudam o contrato com **aviso** ou criando uma nova versão.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'O contrato é uma promessa. Quem usa a API depende dela para não quebrar.' },
          visual: cv(
            L(
              'let resposta = { id: 42, valor: 12.5 };\nconsole.log(resposta.preco);',
              'resposta = {"id": 42, "valor": 12.5}\nprint(resposta.get("preco"))',
              'Map<String, Object> resposta = Map.of("id", 42, "valor", 12.5);\nSystem.out.println(resposta.get("preco"));',
              'var resposta = new Dictionary<string, object> {\n  ["id"] = 42, ["valor"] = 12.5\n};\nConsole.WriteLine(resposta.GetValueOrDefault("preco") ?? "null");',
            ),
            {
              highlight: { javascript: [2], python: [2], java: [2], csharp: [4] },
              output: { javascript: ['undefined'], python: ['None'], java: ['null'], csharp: ['null'] },
              note: 'O app procura preco, mas a API agora envia valor.',
            },
          ),
        },
        {
          title: 'Sua vez: JSON válido',
          kind: 'pratica',
          body: ['Aplique as regras: aspas duplas nas chaves e nos textos, e nenhuma vírgula sobrando.'],
          check: {
            type: 'mcq',
            prompt: 'Qual destas opções é um **JSON válido**?',
            options: ['{ nome: "Ana" }', '{ "nome": "Ana", }', '{ "nome": "Ana" }', "{ 'nome': 'Ana' }"],
            answer: 2,
            explanation: 'Só a terceira segue todas as regras. A primeira não tem aspas na chave, a segunda tem uma vírgula sobrando e a quarta usa aspas simples.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Uma **API** é a porta de entrada de um sistema. O **contrato** define entrada, saída e erros. O **JSON** é o formato de dados que quase todo mundo entende.',
            'Mantenha o contrato estável, e os clientes continuam funcionando. Na última lição, veremos conversas que **não** são pergunta e resposta: **eventos e mensagens**.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Contrato claro', points: ['Entrada e saída definidas', 'Erros previstos', 'Clientes não quebram'], tone: 'green' },
            right: { title: 'Sem contrato', points: ['Cada um adivinha o formato', 'Mudanças quebram apps', 'Muitos bugs'], tone: 'coral' },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'pensamento-eventos-filas',
      title: 'Eventos, filas e mensagens',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Pub/sub, filas e webhooks: em vez de perguntar o tempo todo, um sistema avisa os outros quando algo acontece.',
      objectives: [
        'Explicar o que é um evento',
        'Descrever o modelo publicar e assinar (pub/sub)',
        'Entender como uma fila entrega mensagens em ordem',
        'Reconhecer um webhook',
      ],
      steps: [
        {
          title: 'Perguntar toda hora cansa',
          kind: 'problema',
          body: [
            'Sua loja precisa saber quando o Pix de um cliente foi pago. Uma saída é perguntar ao banco a cada 5 segundos: "já pagou? já pagou? já pagou?".',
            'Isso gasta requisições à toa e ainda atrasa a notícia. O melhor seria o banco **avisar** quando o pagamento acontecer.',
          ],
          visual: {
            type: 'compare',
            left: { title: 'Perguntar toda hora', points: ['Milhares de pedidos inúteis', 'A notícia pode demorar até o próximo ciclo'], tone: 'coral' },
            right: { title: 'Ser avisado', points: ['Alguém avisa quando acontece', 'Só se trabalha quando há novidade'], tone: 'green' },
          },
        },
        {
          title: 'Evento: algo aconteceu',
          kind: 'conceito',
          body: [
            'Um **evento** é o registro de que algo aconteceu: `pedido.pago`, `usuario.cadastrado`. Quem o gera é o **publicador**.',
            'Ele não sabe quem vai reagir: publica o evento num canal e segue a vida.',
          ],
          visual: pubsub({
            activeNodes: ['loja', 'canal'],
            activeEdges: ['loja>canal'],
            packets: [{ edge: 'loja>canal', label: 'pedido.pago', color: 'coral' }],
          }),
        },
        {
          title: 'Publicar e assinar (pub/sub)',
          kind: 'conceito',
          body: [
            'Os serviços interessados **assinam** o evento. Quando ele é publicado, o canal entrega uma cópia a **cada assinante**: o estoque separa o produto, o e-mail avisa o cliente e a nota fiscal é emitida.',
            'Para somar um novo serviço ao fluxo, basta assinar o evento. A loja nem precisa mudar.',
          ],
          callout: { label: 'IDEIA-CHAVE', text: 'Quem publica não conhece quem assina. Isso deixa as partes do sistema independentes.' },
          visual: pubsub({
            activeNodes: ['canal', 'estoque', 'mail', 'nota'],
            activeEdges: ['canal>estoque', 'canal>mail', 'canal>nota'],
            packets: [
              { edge: 'canal>estoque', label: 'pedido.pago', color: 'coral' },
              { edge: 'canal>mail', label: 'pedido.pago', color: 'coral' },
              { edge: 'canal>nota', label: 'pedido.pago', color: 'coral' },
            ],
          }),
        },
        {
          title: 'A fila de mensagens',
          kind: 'conceito',
          body: [
            'Uma **fila** guarda mensagens em ordem de chegada: quem chegou primeiro é atendido primeiro (**FIFO**), como na fila do caixa.',
            'No código, `' + m('fila.push(x)', 'fila.append(x)', 'fila.add(x)', 'fila.Enqueue(x)') + '` coloca no **fim** e `' + m('fila.shift()', 'fila.popleft()', 'fila.poll()', 'fila.Dequeue()') + '` tira do **início**. Quem processa as mensagens é o **consumidor**.',
          ],
          visual: fila(
            [{ value: '#101', state: 'active' }, { value: '#102' }, { value: '#103' }, { value: '#104' }],
            [{ index: 0, label: 'próximo' }, { index: 3, label: 'fim' }],
            'Quatro pedidos aguardando.',
          ),
        },
        {
          title: 'Consumindo da fila',
          kind: 'exemplo',
          body: [
            'O consumidor pega o primeiro, processa e só então vai para o seguinte. Se ele cair no meio, as mensagens **continuam na fila**.',
            'Se chegarem muitas de uma vez, a fila **absorve o pico**: elas esperam a sua vez, e nada se perde.',
          ],
          visual: fila(
            [{ value: '#101', state: 'done' }, { value: '#102', state: 'active' }, { value: '#103' }, { value: '#104' }],
            [{ index: 1, label: 'próximo' }, { index: 3, label: 'fim' }],
            'O #101 já foi processado; o #102 é o próximo.',
          ),
        },
        {
          title: 'Webhook: o aviso por HTTP',
          kind: 'exemplo',
          body: [
            'Um **webhook** é o aviso entre sistemas diferentes: você informa uma URL sua, e o outro serviço faz um `POST` nela quando algo acontece.',
            'É o "me avise" do banco para a sua loja: em vez de a loja perguntar, o banco chama a loja.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'psp', label: 'Banco', kind: 'service', x: 14, y: 50 },
              { id: 'loja', label: 'Sua loja', kind: 'server', x: 86, y: 50 },
            ],
            edges: [{ from: 'psp', to: 'loja', label: 'POST /webhook' }],
            activeNodes: ['psp', 'loja'],
            activeEdges: ['psp>loja'],
            packets: [{ edge: 'psp>loja', label: 'pagou!', color: 'green' }],
            badges: [{ node: 'loja', text: 'marca como pago', tone: 'ok' }],
          },
        },
        {
          title: 'Sua vez: a ordem dos avisos',
          kind: 'pratica',
          body: ['Acompanhe a cadeia: do pagamento no Pix até a loja saber que o pedido foi pago.'],
          check: {
            type: 'order',
            prompt: 'Coloque os acontecimentos na ordem.',
            items: [
              'O cliente paga o Pix',
              'O banco registra o pagamento e dispara um evento',
              'O webhook chega na loja',
              'A loja marca o pedido como pago',
            ],
            explanation: 'Primeiro o pagamento acontece; só então o banco tem algo para avisar. O webhook leva o aviso à loja, e só depois dele a loja atualiza o pedido.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            '**Evento**: algo aconteceu. **Pub/sub**: um publica, vários assinam. **Fila**: mensagens em ordem para um consumidor. **Webhook**: aviso por HTTP entre sistemas.',
            'Pergunta e resposta, mensagem e aviso: são todos jeitos de programas conversarem. Agora é com o **desafio**.',
          ],
          visual: {
            type: 'table',
            columns: ['Conceito', 'Ideia', 'Exemplo'],
            rows: [
              ['evento', 'algo aconteceu', 'pedido.pago'],
              ['pub/sub', 'um publica, muitos assinam', 'estoque + e-mail'],
              ['fila', 'ordem de chegada', 'pedidos a processar'],
              ['webhook', 'aviso por POST', 'banco chama a loja'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: como programas conversam',
    intro: 'Dez questões sobre comunicação síncrona e assíncrona, HTTP, APIs e eventos. Acerte 70% ou mais para concluir a disciplina.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'O que caracteriza a comunicação **síncrona**?',
        options: [
          'Quem pede fica esperando a resposta antes de continuar',
          'A mensagem é guardada numa fila para ser lida depois',
          'O servidor começa a conversa sozinho',
          'Não existe resposta',
        ],
        answer: 0,
        explanation: 'Na síncrona, como numa ligação, quem pede espera a resposta antes de seguir. Guardar mensagem numa fila é o modelo assíncrono.',
      },
      {
        type: 'mcq',
        prompt: 'Qual verbo HTTP é o mais adequado para **apagar** um pedido?',
        options: ['GET', 'POST', 'PATCH', 'DELETE'],
        answer: 3,
        explanation: '**DELETE** serve para remover um recurso. GET lê, POST cria e PATCH altera um recurso existente.',
      },
      {
        type: 'mcq',
        prompt: 'O servidor encontrou um problema interno ao processar o pedido. Qual status ele devolve?',
        options: ['200', '404', '500', '400'],
        answer: 2,
        explanation: 'A faixa 5xx indica erro do **servidor**, e 500 é o erro interno genérico. 4xx (400, 404) é culpa do pedido do cliente, e 200 significa sucesso.',
      },
      {
        type: 'numeric',
        prompt: 'Uma tela faz 3 chamadas **síncronas em sequência**, cada uma demorando 250 ms. Por quanto tempo, no total, o usuário espera?',
        answer: 750,
        unit: 'ms',
        explanation: 'Na comunicação síncrona, cada chamada só começa quando a anterior termina, e os tempos se somam: 3 × 250 = 750 ms.',
      },
      {
        type: 'multi',
        prompt: 'Marque as características da comunicação **assíncrona**.',
        options: [
          'Quem envia pode continuar trabalhando sem esperar a resposta',
          'A mensagem pode ficar guardada numa fila até alguém processá-la',
          'Os dois lados precisam estar disponíveis ao mesmo tempo',
          'A resposta sempre vem na mesma chamada',
        ],
        answers: [0, 1],
        explanation: 'Na assíncrona, o remetente segue em frente e a fila guarda a mensagem. Exigir os dois ao mesmo tempo e receber a resposta na mesma chamada são características da síncrona.',
      },
      {
        type: 'bugline',
        prompt: 'O código deveria **ler** os dados de um produto. Em qual linha está o bug?',
        code: L(
          'let verbo = "POST";\nlet url = "/produtos/42";\n// objetivo: ler os dados do produto\nlet resposta = enviar(verbo, url);',
          'verbo = "POST"\nurl = "/produtos/42"\n# objetivo: ler os dados do produto\nresposta = enviar(verbo, url)',
          'String verbo = "POST";\nString url = "/produtos/42";\n// objetivo: ler os dados do produto\nResposta resposta = enviar(verbo, url);',
          'string verbo = "POST";\nstring url = "/produtos/42";\n// objetivo: ler os dados do produto\nvar resposta = Enviar(verbo, url);',
        ),
        answer: 1,
        explanation: 'Para **ler** dados, o verbo correto é GET. POST serve para criar, então a requisição faria algo diferente do objetivo (linha 1).',
      },
      {
        type: 'output',
        prompt: 'O que o código escreve?',
        code: L(
          'let fila = ["A", "B", "C"];\nfila.push("D");\nlet atendido = fila.shift();\nconsole.log(atendido + fila.length);',
          'from collections import deque\nfila = deque(["A", "B", "C"])\nfila.append("D")\natendido = fila.popleft()\nprint(atendido + str(len(fila)))',
          'Queue<String> fila = new LinkedList<>(List.of("A", "B", "C"));\nfila.add("D");\nString atendido = fila.poll();\nSystem.out.println(atendido + fila.size());',
          'Queue<string> fila = new(new[] { "A", "B", "C" });\nfila.Enqueue("D");\nstring atendido = fila.Dequeue();\nConsole.WriteLine(atendido + fila.Count);',
        ),
        answer: 'A3',
        explanation: m(
          'O `push` põe "D" no fim: [A, B, C, D]. O `shift` tira o **primeiro** ("A"), e a fila fica [B, C, D] com tamanho 3. O `+` junta o texto "A" e o 3: "A3".',
          'O `append` põe "D" no fim: [A, B, C, D]. O `popleft` tira o **primeiro** ("A"), e a fila fica [B, C, D] com tamanho 3. O `str(...)` transforma o 3 em texto e o `+` junta com "A": "A3".',
          'O `add` põe "D" no fim: [A, B, C, D]. O `poll` tira o **primeiro** ("A"), e a fila fica [B, C, D] com tamanho 3. O `+` junta o texto "A" e o 3: "A3".',
          'O `Enqueue` põe "D" no fim: [A, B, C, D]. O `Dequeue` tira o **primeiro** ("A"), e a fila fica [B, C, D] com tamanho 3. O `+` junta o texto "A" e o 3: "A3".',
        ),
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem o ciclo de uma requisição HTTP.',
        items: [
          'O cliente monta a requisição (verbo e caminho)',
          'A requisição viaja pela rede até o servidor',
          'O servidor processa e consulta o banco',
          'O servidor devolve a resposta com status e JSON',
          'O cliente lê o status e mostra o resultado',
        ],
        explanation: 'O cliente sempre começa: monta o pedido, que viaja até o servidor. Só depois de processar o servidor responde, e então o cliente interpreta o status.',
      },
      {
        type: 'mcq',
        prompt: 'No modelo pub/sub, o pedido é pago e três serviços (estoque, e-mail e nota fiscal) precisam reagir. O que a loja faz?',
        options: [
          'Chama cada um dos três serviços, um por vez',
          'Publica o evento uma vez, e cada assinante reage por conta própria',
          'Fica perguntando a cada segundo se o pedido foi pago',
          'Espera os três terminarem antes de responder ao cliente',
        ],
        answer: 1,
        explanation: 'No pub/sub, o publicador envia **um** evento ao canal e não conhece os assinantes. Cada serviço recebe uma cópia e reage. Assim, novos serviços entram sem mudar a loja.',
      },
      {
        type: 'output',
        prompt: 'Pelo contrato, a API devolve a lista `itens`, cada um com `nome`. O que o código escreve?',
        code: L(
          'let resposta = { status: 200, itens: [{ nome: "Pão" }, { nome: "Leite" }] };\nconsole.log(resposta.itens[1].nome);',
          'resposta = {"status": 200, "itens": [{"nome": "Pão"}, {"nome": "Leite"}]}\nprint(resposta["itens"][1]["nome"])',
          'record Item(String nome) {}\nrecord Resposta(int status, List<Item> itens) {}\nResposta resposta = new Resposta(200, List.of(new Item("Pão"), new Item("Leite")));\nSystem.out.println(resposta.itens().get(1).nome());',
          'record Item(string Nome);\nrecord Resposta(int Status, List<Item> Itens);\nvar resposta = new Resposta(200, new List<Item> { new("Pão"), new("Leite") });\nConsole.WriteLine(resposta.Itens[1].Nome);',
        ),
        answer: 'Leite',
        explanation: m(
          '`resposta.itens` é a lista, e o índice 1 é o **segundo** item (a contagem começa em 0): o objeto do Leite. Depois `.nome` lê o campo, e a saída é Leite.',
          '`resposta["itens"]` é a lista, e o índice 1 é o **segundo** item (a contagem começa em 0): o dicionário do Leite. Depois `["nome"]` lê o campo, e a saída é Leite.',
          '`resposta.itens()` é a lista, e `get(1)` pega o **segundo** item (a contagem começa em 0): o `Item` do Leite. Depois `.nome()` lê o campo, e a saída é Leite. (O `record` já declara o formato do contrato.)',
          '`resposta.Itens` é a lista, e o índice 1 é o **segundo** item (a contagem começa em 0): o `Item` do Leite. Depois `.Nome` lê o campo, e a saída é Leite. (O `record` já declara o formato do contrato.)',
        ),
      },
    ],
  },
};
