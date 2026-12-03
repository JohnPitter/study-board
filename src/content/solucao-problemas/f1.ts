import type { ArrayVisual, CodeByLang, FlowVisual, Phase, TableVisual } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

const tentativas = (over: Partial<TableVisual>): TableVisual => ({
  type: 'table',
  columns: ['#', 'Itens', 'Cupom', 'Pagamento', 'Resultado'],
  rows: [
    ['1', '3', 'não', 'cartão', 'ok'],
    ['2', '1', 'não', 'Pix', 'ok'],
    ['3', '1', 'PRIMEIRA10', 'Pix', 'ERRO'],
    ['4', '3', 'PRIMEIRA10', 'cartão', 'ok'],
    ['5', '1', 'PRIMEIRA10', 'cartão', 'ERRO'],
    ['6', '2', 'PRIMEIRA10', 'Pix', 'ok'],
  ],
  ...over,
});

const commits = (states: ArrayVisual['cells'], caption: string, pointers?: ArrayVisual['pointers']): ArrayVisual => ({
  type: 'array',
  cells: states,
  pointers,
  caption,
});

const c = (value: string, state: 'default' | 'active' | 'done' | 'dim' | 'match' = 'default') => ({ value, state });

const loopMetodo: FlowVisual = {
  type: 'flow',
  nodes: [
    { id: 'rep', label: 'Reproduzir', kind: 'box', icon: 'repeat', x: 10, y: 28 },
    { id: 'iso', label: 'Isolar', kind: 'box', icon: 'filter', x: 30, y: 72 },
    { id: 'hip', label: 'Hipótese', kind: 'box', icon: 'lightbulb', x: 50, y: 28 },
    { id: 'tes', label: 'Testar', kind: 'box', icon: 'target', x: 70, y: 72 },
    { id: 'cor', label: 'Corrigir', kind: 'box', icon: 'wrench', x: 90, y: 28 },
  ],
  edges: [
    { from: 'rep', to: 'iso' },
    { from: 'iso', to: 'hip' },
    { from: 'hip', to: 'tes' },
    { from: 'tes', to: 'cor', label: 'confirmou' },
    { from: 'tes', to: 'iso', label: 'refutou', dashed: true },
  ],
};

const traceJs = `TypeError: Cannot read property 'nome' of undefined
    at formatarCliente (resumo.js:14:23)
    at montarLinha (resumo.js:31:12)
    at Array.map (<anonymous>)
    at listarPedidos (listar.js:22:30)
    at handler (rotas.js:8:15)
    at Layer.handle (express/layer.js:95:5)`;

/* O mesmo erro no formato de cada linguagem (a pilha do Python é invertida: a chamada mais recente fica embaixo). */
const traces: CodeByLang = {
  javascript: traceJs,
  python: [
    'Traceback (most recent call last):',
    '  File "flask/app.py", line 1511, in dispatch_request',
    '    return self.ensure_sync(self.view_functions[rule.endpoint])()',
    '  File "rotas.py", line 8, in handler',
    '    return listar_pedidos()',
    '  File "listar.py", line 22, in listar_pedidos',
    '    return [montar_linha(p) for p in pedidos]',
    '  File "resumo.py", line 31, in montar_linha',
    '    dono = formatar_cliente(pedido.cliente)',
    '  File "resumo.py", line 14, in formatar_cliente',
    '    return cliente.nome.upper()',
    "AttributeError: 'NoneType' object has no attribute 'nome'",
  ].join('\n'),
  java: [
    'java.lang.NullPointerException: Cannot invoke "Cliente.nome()" because "cliente" is null',
    '    at Resumo.formatarCliente(Resumo.java:14)',
    '    at Resumo.montarLinha(Resumo.java:31)',
    '    at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)',
    '    at Listar.listarPedidos(Listar.java:22)',
    '    at Rotas.handler(Rotas.java:8)',
    '    at org.springframework.web.servlet.FrameworkServlet.service(FrameworkServlet.java:883)',
  ].join('\n'),
  csharp: [
    'System.NullReferenceException: Object reference not set to an instance of an object.',
    '   at Resumo.FormatarCliente(Cliente cliente) in Resumo.cs:line 14',
    '   at Resumo.MontarLinha(Pedido pedido) in Resumo.cs:line 31',
    '   at System.Linq.Enumerable.SelectListIterator`2.ToList()',
    '   at Listar.ListarPedidos() in Listar.cs:line 22',
    '   at Rotas.Handler() in Rotas.cs:line 8',
    '   at Microsoft.AspNetCore.Routing.EndpointMiddleware.Invoke(HttpContext httpContext)',
  ].join('\n'),
};

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'solucao-problemas-f1',
  title: 'Debug',
  summary: 'Um método para encontrar bugs: reproduzir, isolar, levantar hipóteses e confirmar.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sp-metodo-debug',
      title: 'O método: reproduzir, isolar, testar',
      minutes: 11,
      level: 'Iniciante',
      summary: 'Como sair do "falha só às vezes" para uma causa confirmada, sem chute.',
      objectives: [
        'Reproduzir um bug e anotar as condições de cada tentativa',
        'Isolar o menor caso que ainda falha',
        'Escrever hipóteses que podem ser refutadas',
        'Testar mudando uma coisa por vez e travar a correção com um teste',
      ],
      steps: [
        {
          title: 'O checkout falha só às vezes',
          kind: 'problema',
          body: [
            'Sexta-feira, 17h45. O suporte avisa: "alguns clientes não conseguem finalizar a compra". Você abre os logs e vê um erro de pagamento recusado no meio de dezenas de pedidos que passaram normalmente.',
            'Sem padrão óbvio, a tentação é mexer no código "para ver se melhora". Isso é chute, e chute em produção costuma criar um segundo bug em cima do primeiro. Vamos tratar o problema como um experimento.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Bug intermitente quase nunca é aleatório: existe uma condição que ainda não foi descoberta.',
          },
          visual: {
            type: 'logs',
            lines: [
              { ts: '17:41:02', level: 'INFO', msg: 'checkout concluído', fields: { pedido: '8812', total: '189.90' } },
              { ts: '17:41:09', level: 'INFO', msg: 'checkout concluído', fields: { pedido: '8813', total: '54.00' } },
              {
                ts: '17:41:15',
                level: 'ERROR',
                msg: 'pagamento recusado pelo gateway',
                fields: { pedido: '8814', status: '422' },
                highlight: true,
              },
              { ts: '17:41:21', level: 'INFO', msg: 'checkout concluído', fields: { pedido: '8815', total: '320.00' } },
              {
                ts: '17:41:30',
                level: 'ERROR',
                msg: 'pagamento recusado pelo gateway',
                fields: { pedido: '8816', status: '422' },
                highlight: true,
              },
            ],
          },
        },
        {
          title: 'Primeiro, reproduzir',
          kind: 'conceito',
          body: [
            'Um bug que você não consegue repetir é um bug que você não consegue corrigir: nunca saberá se a mudança funcionou ou se o erro só não apareceu desta vez.',
            'Então comece anotando **cada tentativa com as condições**: quantos itens, qual cupom, qual forma de pagamento. Pode ser em tela de teste, pedidos de homologação ou até na planilha com os pedidos reais que falharam.',
          ],
          visual: tentativas({ caption: 'Seis tentativas anotadas. Dois erros, quatro sucessos.' }),
        },
        {
          title: 'Procure o padrão',
          kind: 'exemplo',
          body: [
            'Agora compare as linhas que falharam com as que passaram. O pagamento (Pix ou cartão) aparece nos dois grupos, então provavelmente **não** é o culpado.',
            'Os dois erros têm **1 item e cupom**. O pedido 4 também tem cupom, mas com 3 itens e passou. Já o pedido 2 tem 1 item, sem cupom, e passou. O erro só aparece quando as duas condições se juntam.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Variável que aparece nos sucessos e nos erros sem mudar o resultado pode ser descartada. Foque no que só aparece nas falhas.',
          },
          visual: tentativas({ highlightRows: [2, 4], highlightCols: [1, 2], caption: 'Falha = 1 item + cupom.' }),
        },
        {
          title: 'Isolar: o menor caso',
          kind: 'conceito',
          body: [
            'Isolar é remover tudo o que não é necessário para o erro continuar acontecendo. O objetivo é um caso pequeno o bastante para rodar em segundos, num teste automatizado ou numa chamada de API direta.',
            'No lugar de repetir o fluxo inteiro (login, busca, carrinho, endereço, pagamento), você chama só a função que aplica o cupom com um carrinho de 1 item.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Caso original',
              tone: 'coral',
              points: ['Login, busca e carrinho', 'Endereço e frete', 'Cupom + pagamento no gateway', 'Dois minutos por tentativa'],
            },
            right: {
              title: 'Menor caso',
              tone: 'green',
              points: ['Uma chamada: aplicar cupom', 'Carrinho com 1 item', 'Sem rede, sem gateway', 'Roda em menos de 1 segundo'],
            },
          },
        },
        {
          title: 'Uma hipótese que pode errar',
          kind: 'conceito',
          body: [
            'Hipótese é uma explicação **específica** que prevê algo verificável. "Deve ser o gateway" não prevê nada: qualquer resultado combina com ela.',
            'Uma boa hipótese diz **o que acontece, onde e o que você deve ver** se ela estiver certa. Se você não imagina um resultado que a refutaria, ela ainda é só um palpite.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Hipótese boa é a que você consegue provar errada com um único teste.',
          },
          visual: {
            type: 'compare',
            left: {
              title: 'Palpite',
              tone: 'orange',
              points: ['"O gateway está instável"', '"Deve ser coisa do servidor"', 'Nenhum resultado a refuta'],
            },
            right: {
              title: 'Hipótese testável',
              tone: 'violet',
              points: [
                '"O rateio do desconto divide por (itens − 1)"',
                'Com 1 item vira divisão por zero',
                'Se for isso, o preço enviado ao gateway será inválido',
              ],
            },
          },
        },
        {
          title: 'Testar mudando uma coisa',
          kind: 'exemplo',
          body: [
            'Abra a função que rateia o desconto entre os itens. A hipótese prevê que, com um item, `{{js=itens.length - 1 | py=len(itens) - 1 | java=itens.size() - 1 | cs=itens.Count - 1}}` vale 0 e o resultado explode. Rode com 1 item e veja.',
            '{{js=O console confirma: `Infinity` vira `-Infinity` no preço, e é isso que o gateway recusa com status 422. | py=O console confirma: a divisão por zero lança `ZeroDivisionError`, e é esse erro que o checkout transforma no pagamento recusado (status 422). | java=O console confirma: `Infinity` vira `-Infinity` no preço (divisão de `double` por zero não lança erro), e é isso que o gateway recusa com status 422. | cs=O console confirma: `Infinity` vira `-Infinity` no preço (divisão de `double` por zero não lança erro), e é isso que o gateway recusa com status 422.}} Se o teste tivesse dado um número normal, a hipótese cairia e você voltaria a observar os dados, sem se apegar à ideia.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `function ratear(itens, desconto) {
  const parte = desconto / (itens.length - 1);
  return itens.map(i => i.preco - parte);
}

console.log(ratear([{ preco: 50 }], 5));`,
              python: `def ratear(itens, desconto):
    parte = desconto / (len(itens) - 1)
    return [i["preco"] - parte for i in itens]


try:
    print(ratear([{"preco": 50}], 5))
except ZeroDivisionError as erro:
    print(f"ZeroDivisionError: {erro}")`,
              java: `static List<Double> ratear(List<Double> itens, double desconto) {
    double parte = desconto / (itens.size() - 1);
    List<Double> resultado = new ArrayList<>();
    for (double preco : itens) resultado.add(preco - parte);
    return resultado;
}

System.out.println(ratear(List.of(50.0), 5));`,
              csharp: `List<double> Ratear(List<double> itens, double desconto)
{
    double parte = desconto / (itens.Count - 1);
    return itens.Select(preco => preco - parte).ToList();
}

Console.WriteLine(string.Join(", ", Ratear(new List<double> { 50 }, 5)));`,
            },
            highlight: { javascript: [2], python: [2], java: [2], csharp: [3] },
            vars: {
              javascript: [
                { name: 'itens.length', value: '1' },
                { name: 'itens.length - 1', value: '0', changed: true },
                { name: 'parte', value: 'Infinity', changed: true },
              ],
              python: [
                { name: 'len(itens)', value: '1' },
                { name: 'len(itens) - 1', value: '0', changed: true },
                { name: 'parte', value: 'ZeroDivisionError', changed: true },
              ],
              java: [
                { name: 'itens.size()', value: '1' },
                { name: 'itens.size() - 1', value: '0', changed: true },
                { name: 'parte', value: 'Infinity', changed: true },
              ],
              csharp: [
                { name: 'itens.Count', value: '1' },
                { name: 'itens.Count - 1', value: '0', changed: true },
                { name: 'parte', value: 'Infinity', changed: true },
              ],
            },
            output: {
              javascript: ['[ -Infinity ]'],
              python: ['ZeroDivisionError: division by zero'],
              java: ['[-Infinity]'],
              csharp: ['-Infinity'],
            },
            note: 'Com 3 itens, a divisão é por 2 e "funciona", por isso o erro parecia aleatório.',
          },
        },
        {
          title: 'Sua vez: qual teste?',
          kind: 'pratica',
          body: [
            'Corrigir é o passo mais curto: dividir por `{{js=itens.length | py=len(itens) | java=itens.size() | cs=itens.Count}}`. Mas antes de comemorar, **escreva um teste que falha sem a correção e passa com ela**. Ele impede que o bug volte daqui a seis meses.',
            'Antes disso, escolha o teste que melhor decide a hipótese "o erro vem da divisão por `{{js=itens.length - 1 | py=len(itens) - 1 | java=itens.size() - 1 | cs=itens.Count - 1}}`".',
          ],
          visual: tentativas({ highlightRows: [2, 4], caption: 'Dados das tentativas.' }),
          check: {
            type: 'mcq',
            prompt: 'Qual experimento melhor **confirma ou refuta** a hipótese da divisão por zero?',
            options: [
              'Reiniciar o servidor e tentar de novo',
              'Chamar `{{js=ratear | py=ratear | java=ratear | cs=Ratear}}` com 1 item e olhar o resultado; depois com 2 itens',
              'Trocar o gateway de pagamento por outro',
              'Aumentar o timeout da chamada ao gateway',
            ],
            answer: 1,
            explanation:
              'Chamar a função com 1 item e com 2 itens muda uma única variável e prevê resultados diferentes. As outras opções mudam coisas que a hipótese nem menciona, então não decidem nada.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'O ciclo é: **reproduzir** com anotações, **isolar** o menor caso, levantar uma **hipótese** que possa errar, **testar** mudando uma coisa por vez e só então corrigir.',
            'Quando o teste refuta a hipótese, não é fracasso: você eliminou uma possibilidade e volta a observar com mais informação.',
          ],
          visual: loopMetodo,
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sp-stack-traces',
      title: 'Lendo mensagens de erro e stack traces',
      minutes: 10,
      level: 'Iniciante',
      summary: 'Extrair do stack trace o que falhou, onde falhou e quem trouxe o dado ruim.',
      objectives: [
        'Separar tipo, mensagem e pilha de chamadas',
        'Achar o primeiro frame que é do seu código',
        'Distinguir o ponto da falha da origem do problema',
        '{{js=Lembrar que o Python lista a pilha em ordem inversa à do JavaScript | py=Lembrar que a pilha do Python vem em ordem inversa: a chamada mais recente fica embaixo | java=Lembrar que o Python lista a pilha em ordem inversa à do Java | cs=Lembrar que o Python lista a pilha em ordem inversa à do C#}}',
      ],
      steps: [
        {
          title: 'O erro vermelho no log',
          kind: 'problema',
          body: [
            'A tela de pedidos do painel interno ficou em branco. No log da API aparece um bloco enorme em vermelho com dezenas de linhas. A maioria das pessoas olha, desiste e vai direto procurar no Google a primeira linha.',
            'Esse bloco é a melhor pista que o sistema vai te dar de graça. Ele conta o que deu errado e o caminho exato que o programa percorreu até lá.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '09:12:44', level: 'INFO', msg: 'GET /pedidos', fields: { usuario: 'ana' } },
              {
                ts: '09:12:44',
                level: 'ERROR',
                msg: "{{js=TypeError: Cannot read property 'nome' of undefined | py=AttributeError: 'NoneType' object has no attribute 'nome' | java=java.lang.NullPointerException: Cannot invoke \"Cliente.nome()\" because \"cliente\" is null | cs=System.NullReferenceException: Object reference not set to an instance of an object.}}",
                fields: { rota: '/pedidos', status: '500' },
                highlight: true,
              },
            ],
          },
        },
        {
          title: 'Anatomia de um stack trace',
          kind: 'conceito',
          body: [
            '{{js=A primeira linha traz o **tipo** do erro (`TypeError`) e a **mensagem**. As linhas seguintes formam a **pilha de chamadas**: quem estava executando quando o erro aconteceu, quem chamou essa função, quem chamou essa outra, até a entrada. | py=A **última** linha traz o **tipo** do erro (`AttributeError`) e a **mensagem**. As linhas acima dela formam a **pilha de chamadas** (o traceback): quem estava executando quando o erro aconteceu, quem chamou essa função, quem chamou essa outra, até a entrada. | java=A primeira linha traz o **tipo** do erro (`NullPointerException`) e a **mensagem**. As linhas seguintes formam a **pilha de chamadas**: quem estava executando quando o erro aconteceu, quem chamou essa função, quem chamou essa outra, até a entrada. | cs=A primeira linha traz o **tipo** do erro (`NullReferenceException`) e a **mensagem**. As linhas seguintes formam a **pilha de chamadas**: quem estava executando quando o erro aconteceu, quem chamou essa função, quem chamou essa outra, até a entrada.}}',
            '{{js=Em JavaScript, a linha de cima é onde o erro ocorreu (a mais recente) e as de baixo são os chamadores. | py=Em Python, a chamada mais recente fica **embaixo**, logo acima da mensagem, e as de cima são os chamadores (o contrário da ordem de JavaScript, Java e C#). | java=Em Java, a linha de cima é onde o erro ocorreu (a mais recente) e as de baixo são os chamadores. | cs=Em C#, a linha de cima é onde o erro ocorreu (a mais recente) e as de baixo são os chamadores.}}',
          ],
          visual: {
            type: 'code',
            code: traces,
            highlight: { javascript: [1], python: [12], java: [1], csharp: [1] },
            note: '{{js=Linha 1: o quê. Linhas 2 em diante: por onde passou. | py=Última linha: o quê. Acima dela: por onde passou (a chamada mais recente fica por último). | java=Linha 1: o quê. Linhas 2 em diante: por onde passou. | cs=Linha 1: o quê. Linhas 2 em diante: por onde passou.}}',
          },
        },
        {
          title: 'Quais frames importam',
          kind: 'exemplo',
          body: [
            'Nem todo frame é seu. {{js=`Array.map` é da linguagem e `express/layer.js` é de biblioteca. | py=`flask/app.py` é de biblioteca. | java=`ReferencePipeline` é do JDK e `FrameworkServlet` é de biblioteca. | cs=`Enumerable` (LINQ) é do .NET e `EndpointMiddleware` é de biblioteca.}} Quase sempre o culpado está no **primeiro frame do seu código**, {{js=de cima para baixo | py=de baixo para cima (o traceback do Python termina no ponto da falha) | java=de cima para baixo | cs=de cima para baixo}}.',
            'Aqui é {{js=`formatarCliente (resumo.js:14:23)`: arquivo, linha 14, coluna 23. | py=`formatar_cliente` em `resumo.py`, linha 14: arquivo e linha. | java=`Resumo.formatarCliente(Resumo.java:14)`: arquivo e linha 14. | cs=`Resumo.FormatarCliente(...) in Resumo.cs:line 14`: arquivo e linha 14.}} Abra o arquivo naquele ponto antes de qualquer outra coisa.',
          ],
          callout: {
            label: 'REPARE',
            text: '{{js=Bibliotecas raramente têm o bug. Se o frame de biblioteca está no topo, olhe o primeiro frame seu logo abaixo: provavelmente você passou um argumento errado. | py=Bibliotecas raramente têm o bug. Se o último frame é de biblioteca, olhe o frame seu logo acima dele: provavelmente você passou um argumento errado. | java=Bibliotecas raramente têm o bug. Se o frame de biblioteca está no topo, olhe o primeiro frame seu logo abaixo: provavelmente você passou um argumento errado. | cs=Bibliotecas raramente têm o bug. Se o frame de biblioteca está no topo, olhe o primeiro frame seu logo abaixo: provavelmente você passou um argumento errado.}}',
          },
          visual: {
            type: 'code',
            code: traces,
            highlight: { javascript: [2, 3, 5, 6], python: [4, 5, 6, 7, 8, 9, 10, 11], java: [2, 3, 5, 6], csharp: [2, 3, 5, 6] },
            note: 'Destacados: frames do código da aplicação.',
          },
        },
        {
          title: 'A mensagem diz o quê',
          kind: 'exemplo',
          body: [
            '{{js="Cannot read property \'nome\' of undefined" quer dizer: você tentou ler `.nome` de algo que é `undefined`. | py="\'NoneType\' object has no attribute \'nome\'" quer dizer: você tentou ler `.nome` de algo que é `None`. | java="Cannot invoke "Cliente.nome()" because "cliente" is null" quer dizer: você tentou chamar `nome()` em algo que é `null`. | cs="Object reference not set to an instance of an object" quer dizer: você tentou usar `.Nome` em algo que é `null`.}} Então a variável antes do ponto, `cliente`, não existe naquele momento.',
            'Perceba que o erro **não** está na leitura de `{{js=nome | py=nome | java=nome() | cs=Nome}}`: o código só acusa ali porque é onde a ausência ficou impossível de ignorar.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `// resumo.js (trecho)
function formatarCliente(cliente) {
  return cliente.nome.toUpperCase();
}

function montarLinha(pedido) {
  const dono = formatarCliente(pedido.cliente);
  return pedido.id + ' - ' + dono;
}`,
              python: `# resumo.py (trecho)
def formatar_cliente(cliente):
    return cliente.nome.upper()


def montar_linha(pedido):
    dono = formatar_cliente(pedido.cliente)
    return f"{pedido.id} - {dono}"`,
              java: `// Resumo.java (trecho)
String formatarCliente(Cliente cliente) {
    return cliente.nome().toUpperCase();
}

String montarLinha(Pedido pedido) {
    String dono = formatarCliente(pedido.cliente());
    return pedido.id() + " - " + dono;
}`,
              csharp: `// Resumo.cs (trecho)
string FormatarCliente(Cliente cliente)
{
    return cliente.Nome.ToUpper();
}

string MontarLinha(Pedido pedido)
{
    var dono = FormatarCliente(pedido.Cliente);
    return pedido.Id + " - " + dono;
}`,
            },
            highlight: { javascript: [3], python: [3], java: [3], csharp: [4] },
            vars: {
              javascript: [
                { name: 'cliente', value: 'undefined', changed: true },
                { name: 'cliente.nome', value: 'TypeError' },
              ],
              python: [
                { name: 'cliente', value: 'None', changed: true },
                { name: 'cliente.nome', value: 'AttributeError' },
              ],
              java: [
                { name: 'cliente', value: 'null', changed: true },
                { name: 'cliente.nome()', value: 'NullPointerException' },
              ],
              csharp: [
                { name: 'cliente', value: 'null', changed: true },
                { name: 'cliente.Nome', value: 'NullReferenceException' },
              ],
            },
          },
        },
        {
          title: 'Ponto da falha ≠ origem',
          kind: 'conceito',
          body: [
            'Por que `{{js=pedido.cliente | py=pedido.cliente | java=pedido.cliente() | cs=pedido.Cliente}}` veio vazio? Suba na pilha: `{{js=montarLinha | py=montar_linha | java=montarLinha | cs=MontarLinha}}` recebeu o pedido de `{{js=listarPedidos | py=listar_pedidos | java=listarPedidos | cs=ListarPedidos}}`, que o recebeu da consulta ao banco. Um pedido cujo cliente foi apagado voltou sem o campo `{{js=cliente | py=cliente | java=cliente | cs=Cliente}}` (`{{js=undefined | py=None | java=null | cs=null}}`).',
            'Corrigir em `{{js=formatarCliente | py=formatar_cliente | java=formatarCliente | cs=FormatarCliente}}` com um `if` esconderia o sintoma e deixaria a linha "sem dono" aparecer na tela. A pergunta certa é: **de onde veio o dado ruim?**',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'O stack trace mostra onde o erro estourou. A causa costuma estar um ou dois frames acima, no ponto onde o dado ruim entrou.',
          },
          visual: {
            type: 'flow',
            nodes: [
              { id: 'rota', label: 'handler', kind: 'server', x: 12, y: 28 },
              { id: 'listar', label: 'listarPedidos', kind: 'service', x: 42, y: 72 },
              { id: 'banco', label: 'Banco', kind: 'db', x: 62, y: 28 },
              { id: 'fmt', label: 'formatarCliente', kind: 'service', x: 88, y: 72 },
            ],
            edges: [
              { from: 'rota', to: 'listar' },
              { from: 'listar', to: 'banco', label: 'consulta' },
              { from: 'listar', to: 'fmt', label: 'sem cliente' },
            ],
            activeNodes: ['banco', 'listar', 'fmt'],
            activeEdges: ['listar>banco', 'listar>fmt'],
            badges: [
              { node: 'banco', text: 'origem: cliente apagado', tone: 'warn' },
              { node: 'fmt', text: 'estoura aqui', tone: 'bad' },
            ],
          },
        },
        {
          title: 'Sua vez: ler outro traceback',
          kind: 'pratica',
          body: [
            '{{js=Mesmo conceito, outra linguagem. Em Python a ordem da pilha é **invertida**: a chamada mais recente fica **embaixo**, logo acima da mensagem do erro. | py=Agora um traceback inteiro de outro programa. Lembre: em Python a chamada mais recente fica **embaixo**, logo acima da mensagem do erro. | java=Mesmo conceito, outra linguagem. Em Python a ordem da pilha é **invertida** em relação à do Java: a chamada mais recente fica **embaixo**, logo acima da mensagem do erro. | cs=Mesmo conceito, outra linguagem. Em Python a ordem da pilha é **invertida** em relação à do C#: a chamada mais recente fica **embaixo**, logo acima da mensagem do erro.}}',
            'Leia o traceback e decida onde abrir o código primeiro.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: `Traceback (most recent call last):
  File "app/main.py", line 40, in <module>
    relatorio = gerar(pedidos)
  File "app/relatorio.py", line 12, in gerar
    total += p["valor"] / p["parcelas"]
ZeroDivisionError: division by zero`,
            highlight: [4, 5, 6],
            note: 'Em Python, o erro está embaixo.',
          },
          check: {
            type: 'mcq',
            prompt: 'Em qual arquivo e linha o erro **ocorreu**?',
            options: ['app/main.py, linha 40', 'app/relatorio.py, linha 12', 'app/main.py, linha 1', 'Não dá para saber'],
            answer: 1,
            explanation:
              'O frame mais recente fica por último: `gerar`, em `relatorio.py` linha 12, dividiu por zero (`parcelas` valendo 0). O frame de `main.py` só mostra quem chamou `gerar`.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Leia nesta ordem: **tipo e mensagem**, **primeiro frame seu**, **variável suspeita** e, por fim, **quem forneceu aquele dado**.',
            'Guarde estas leituras rápidas para as mensagens mais comuns.',
          ],
          visual: {
            type: 'table',
            columns: ['Mensagem', 'Leitura provável'],
            rows: [
              ['{{js=Cannot read property \'x\' of undefined | py=\'NoneType\' object has no attribute \'x\' | java=NullPointerException | cs=NullReferenceException}}', 'o objeto antes do ponto não existe'],
              ['{{js=Infinity ou NaN no resultado | py=ZeroDivisionError | java=ArithmeticException: / by zero | cs=DivideByZeroException}}', 'o divisor chegou como 0'],
              ['{{js=undefined em chave | py=KeyError | java=chave ausente no Map (null) | cs=KeyNotFoundException}}', 'a chave não veio no dado'],
              ['Connection refused / timeout', 'o serviço de destino está fora ou lento'],
              ['Out of memory', 'algo acumula dados sem limite'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sp-busca-binaria-debug',
      title: 'Dividir para conquistar: busca binária no problema',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Descartar metade das possibilidades a cada teste, com git bisect ou comentando metade do código.',
      objectives: [
        'Aplicar busca binária a commits, a etapas e a dados',
        'Usar git bisect para achar o commit que introduziu um bug',
        'Calcular quantos testes uma busca binária precisa',
        'Reconhecer a suposição por trás da técnica (o bug entrou e ficou)',
      ],
      steps: [
        {
          title: 'Doze suspeitos',
          kind: 'problema',
          body: [
            'O relatório mensal de vendas estava certo na versão `v2.3.0`. Hoje, doze commits depois, os totais estão errados. Ninguém sabe qual mudança quebrou.',
            'Ler os doze diffs um a um funciona, mas não escala: com 500 commits viraria uma tarde perdida. A alternativa é **testar o commit do meio**.',
          ],
          visual: commits(
            [c('c1'), c('c2'), c('c3'), c('c4'), c('c5'), c('c6', 'active'), c('c7'), c('c8'), c('c9'), c('c10'), c('c11'), c('c12')],
            'Testamos c6: o commit do meio.',
            [
              { index: 0, label: 'primeiro' },
              { index: 5, label: 'testa' },
              { index: 11, label: 'HEAD' },
            ],
          ),
        },
        {
          title: 'Bom: descarte metade',
          kind: 'exemplo',
          body: [
            'No `c6` o relatório ainda está correto. Se o bug não existia aqui, ele só pode ter entrado **depois**: os commits `c1` a `c6` saem da lista.',
            'Restam seis suspeitos. Testamos o do meio deles, o `c9`.',
          ],
          visual: commits(
            [c('c1', 'done'), c('c2', 'done'), c('c3', 'done'), c('c4', 'done'), c('c5', 'done'), c('c6', 'done'), c('c7'), c('c8'), c('c9', 'active'), c('c10'), c('c11'), c('c12')],
            'c6 bom. Agora testamos c9.',
            [{ index: 8, label: 'testa' }],
          ),
        },
        {
          title: 'Ruim: descarte o outro lado',
          kind: 'exemplo',
          body: [
            'No `c9` o relatório está errado. O bug já existia aqui, então o culpado é o `c9` ou um commit **anterior** a ele. Os commits `c10` a `c12` saem da lista.',
            'Restam `c7`, `c8` e `c9`. Falta testar o do meio.',
          ],
          visual: commits(
            [c('c1', 'done'), c('c2', 'done'), c('c3', 'done'), c('c4', 'done'), c('c5', 'done'), c('c6', 'done'), c('c7'), c('c8', 'active'), c('c9'), c('c10', 'dim'), c('c11', 'dim'), c('c12', 'dim')],
            'c9 ruim, então c10 a c12 saem. Testamos c8.',
            [{ index: 7, label: 'testa' }],
          ),
        },
        {
          title: 'Culpado encontrado',
          kind: 'exemplo',
          body: [
            '`c8` está bom e `c9` está ruim: o commit que introduziu o bug é o `c9`. Foram **3 testes** em vez de até 12.',
            'A cada teste o espaço de busca cai pela metade. Por isso mil commits precisam de apenas 10 testes.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Busca binária só depende de uma pergunta de sim ou não: "o bug existe nesta versão?". Ela precisa que o bug, uma vez introduzido, continue presente nos commits seguintes.',
          },
          visual: commits(
            [c('c1', 'done'), c('c2', 'done'), c('c3', 'done'), c('c4', 'done'), c('c5', 'done'), c('c6', 'done'), c('c7', 'done'), c('c8', 'done'), c('c9', 'match'), c('c10', 'dim'), c('c11', 'dim'), c('c12', 'dim')],
            'O bug entrou no c9.',
            [{ index: 8, label: 'culpado' }],
          ),
        },
        {
          title: 'git bisect na prática',
          kind: 'exemplo',
          body: [
            'O git faz a conta por você. Você informa uma versão boa e uma ruim; ele coloca o repositório no commit do meio e espera o veredito. Se tiver um teste automatizado, `git bisect run` faz tudo sozinho.',
            'No fim, `git bisect reset` volta para a sua branch.',
          ],
          visual: {
            type: 'code',
            lang: 'text',
            code: `git bisect start
git bisect bad HEAD
git bisect good v2.3.0
# o git faz checkout do commit do meio
npm test -- relatorio
git bisect good     # ou: git bisect bad
# ... repete até achar o culpado
git bisect reset`,
            highlight: [2, 3, 6],
            output: ['Bisecting: 5 revisions left to test after this', '(roughly 3 steps)', '9f2c1ab is the first bad commit'],
          },
        },
        {
          title: 'Funciona fora do git',
          kind: 'exemplo',
          body: [
            'A mesma ideia vale para um **processo** com várias etapas ou para um **arquivo de dados** que quebra o importador. Desligue a metade de baixo das etapas (ou corte o arquivo ao meio). O erro continua? Está na metade de cima. Sumiu? Está na de baixo.',
            'Repita na metade que restou. Em 8 etapas são no máximo 3 cortes.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Para arquivos grandes, divida por linhas: se a primeira metade importa sem erro, a linha problemática está na segunda.',
          },
          visual: {
            type: 'code',
            lang: 'pseudo',
            code: `passo1_ler()
passo2_validar()
passo3_converter()
passo4_calcular_frete()
# --- desliguei daqui para baixo ---
# passo5_aplicar_cupom()
# passo6_gerar_nota()
# passo7_enviar_email()
# passo8_gravar()`,
            highlight: [5, 6, 7, 8, 9],
            note: 'Erro sumiu? O problema está nos passos 5 a 8. Continua? Está nos passos 1 a 4.',
          },
        },
        {
          title: 'Sua vez: quantos testes?',
          kind: 'pratica',
          body: [
            'Com `n` suspeitos, o número máximo de testes é o menor `k` tal que `2^k ≥ n`. Para 12 commits, `2^4 = 16 ≥ 12`, então no máximo 4 testes (vimos 3 porque a sorte ajudou).',
            'Experimente com uma base de código bem maior.',
          ],
          check: {
            type: 'numeric',
            prompt: 'Há 100 commits entre a versão boa e a ruim. No máximo, quantos testes o `git bisect` precisa?',
            answer: 7,
            explanation:
              '2^6 = 64 é menor que 100 e 2^7 = 128 já cobre os 100 commits. Logo, 7 testes bastam no pior caso.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Quando existe uma versão boa e uma ruim, **teste o meio**, descarte a metade inocente e repita.',
            'Vale para commits, etapas de pipeline, linhas de arquivo e até configurações. Só cuide da premissa: o bug precisa ser **determinístico** na versão testada.',
          ],
          visual: {
            type: 'table',
            columns: ['Suspeitos', 'Testes (máx.)'],
            rows: [
              ['8', '3'],
              ['100', '7'],
              ['1.000', '10'],
              ['1.000.000', '20'],
            ],
            highlightCols: [1],
            caption: 'Cada teste corta o problema ao meio.',
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sp-bugs-classicos',
      title: 'Bugs clássicos de todo sistema',
      minutes: 12,
      level: 'Intermediário',
      summary: 'Off-by-one, nulo, estado compartilhado e condição de corrida: o que cada um parece e onde procurar.',
      objectives: [
        'Reconhecer off-by-one em laços e fatias',
        'Tratar ausência de valor como caso legítimo',
        'Identificar estado compartilhado entre requisições',
        'Explicar uma condição de corrida do tipo ler-decidir-gravar',
      ],
      steps: [
        {
          title: 'Quatro chamados, quatro suspeitos',
          kind: 'problema',
          body: [
            'Na mesma semana chegam quatro relatos aparentemente sem relação. Depois de alguns anos, você aprende que quase todo bug de produção cai em poucas famílias.',
            'Conhecer o **sintoma típico** de cada família encurta a investigação: você já sabe o que testar primeiro.',
          ],
          visual: {
            type: 'table',
            columns: ['Relato', 'Família provável'],
            rows: [
              ['{{js=A lista mostra um item "undefined" no final | py=A lista termina com o erro "list index out of range" | java=A lista termina com o erro "ArrayIndexOutOfBoundsException" | cs=A lista termina com o erro "IndexOutOfRangeException"}}', '?'],
              ['{{js="Cannot read property de null" só para alguns clientes | py="NoneType has no attribute" só para alguns clientes | java="NullPointerException" só para alguns clientes | cs="NullReferenceException" só para alguns clientes}}', '?'],
              ['Ana vê o perfil de outra pessoa', '?'],
              ['Duas pessoas compraram a última unidade', '?'],
            ],
          },
        },
        {
          title: 'Off-by-one: um a mais, um a menos',
          kind: 'conceito',
          body: [
            'O erro "por um" aparece quando um laço ou fatia começa ou termina um índice fora do correto. Em arrays de tamanho 5, os índices vão de 0 a 4; {{js=`<=` em vez de `<` visita o índice 5, que não existe. | py=`range(len(dias) + 1)` em vez de `range(len(dias))` visita o índice 5, que não existe. | java=`<=` em vez de `<` visita o índice 5, que não existe. | cs=`<=` em vez de `<` visita o índice 5, que não existe.}}',
            'Sintomas: um item a mais ou a menos, {{js=um "undefined" no fim da lista | py=um erro de índice fora do limite no fim da lista | java=um erro de índice fora do limite no fim da lista | cs=um erro de índice fora do limite no fim da lista}}, última página vazia ou repetida, soma que não fecha.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Teste sempre as bordas: lista vazia, um item, e o último item. É ali que o off-by-one se revela.',
          },
          visual: {
            type: 'code',
            code: {
              javascript: `const dias = ['seg', 'ter', 'qua', 'qui', 'sex'];

for (let i = 0; i <= dias.length; i++) {
  console.log(dias[i]);
}`,
              python: `dias = ["seg", "ter", "qua", "qui", "sex"]

try:
    for i in range(len(dias) + 1):
        print(dias[i])
except IndexError as erro:
    print(f"IndexError: {erro}")`,
              java: `String[] dias = {"seg", "ter", "qua", "qui", "sex"};

try {
    for (int i = 0; i <= dias.length; i++) {
        System.out.println(dias[i]);
    }
} catch (ArrayIndexOutOfBoundsException erro) {
    System.out.println(erro.getMessage());
}`,
              csharp: `string[] dias = { "seg", "ter", "qua", "qui", "sex" };

try
{
    for (int i = 0; i <= dias.Length; i++)
    {
        Console.WriteLine(dias[i]);
    }
}
catch (IndexOutOfRangeException erro)
{
    Console.WriteLine(erro.Message);
}`,
            },
            highlight: { javascript: [3], python: [4, 5], java: [4, 5], csharp: [6, 7, 8, 9] },
            vars: {
              javascript: [
                { name: 'dias.length', value: '5' },
                { name: 'i', value: '5', changed: true },
                { name: 'dias[5]', value: 'undefined', changed: true },
              ],
              python: [
                { name: 'len(dias)', value: '5' },
                { name: 'i', value: '5', changed: true },
                { name: 'dias[5]', value: 'IndexError', changed: true },
              ],
              java: [
                { name: 'dias.length', value: '5' },
                { name: 'i', value: '5', changed: true },
                { name: 'dias[5]', value: 'ArrayIndexOutOfBoundsException', changed: true },
              ],
              csharp: [
                { name: 'dias.Length', value: '5' },
                { name: 'i', value: '5', changed: true },
                { name: 'dias[5]', value: 'IndexOutOfRangeException', changed: true },
              ],
            },
            output: {
              javascript: ['seg', 'ter', 'qua', 'qui', 'sex', 'undefined'],
              python: ['seg', 'ter', 'qua', 'qui', 'sex', 'IndexError: list index out of range'],
              java: ['seg', 'ter', 'qua', 'qui', 'sex', 'Index 5 out of bounds for length 5'],
              csharp: ['seg', 'ter', 'qua', 'qui', 'sex', 'Index was outside the bounds of the array.'],
            },
          },
        },
        {
          title: 'Nulo: ausência também é valor',
          kind: 'conceito',
          body: [
            'Campos opcionais, clientes apagados, respostas de API sem uma chave: o dado **pode não estar lá**. O bug nasce quando o código assume que sempre está.',
            'Sintoma típico: funciona nos testes (com dados completos) e quebra em produção só para parte dos usuários. A correção é decidir o que o sistema faz quando o valor falta, e não apenas silenciar o erro.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `// endereco.complemento é opcional
function linhaEntrega(endereco) {
  const comp = endereco.complemento.trim();
  return endereco.rua + ' ' + comp;
}

// corrigido
const comp = (endereco.complemento ?? '').trim();`,
              python: `# endereco.complemento é opcional
def linha_entrega(endereco):
    comp = endereco.complemento.strip()
    return endereco.rua + " " + comp


# corrigido
comp = (endereco.complemento or "").strip()`,
              java: `// endereco.complemento() é opcional
String linhaEntrega(Endereco endereco) {
    String comp = endereco.complemento().trim();
    return endereco.rua() + " " + comp;
}

// corrigido
String comp = Objects.requireNonNullElse(endereco.complemento(), "").trim();`,
              csharp: `// endereco.Complemento é opcional
string LinhaEntrega(Endereco endereco)
{
    var comp = endereco.Complemento.Trim();
    return endereco.Rua + " " + comp;
}

// corrigido
var comp = (endereco.Complemento ?? "").Trim();`,
            },
            highlight: { javascript: [3], python: [3], java: [3], csharp: [4] },
            vars: {
              javascript: [{ name: 'endereco.complemento', value: 'undefined', changed: true }],
              python: [{ name: 'endereco.complemento', value: 'None', changed: true }],
              java: [{ name: 'endereco.complemento()', value: 'null', changed: true }],
              csharp: [{ name: 'endereco.Complemento', value: 'null', changed: true }],
            },
            note: '{{js=`??` troca undefined/null por um valor padrão. | py=`or` troca `None` (ou vazio) por um valor padrão. | java=`Objects.requireNonNullElse` troca `null` por um valor padrão. | cs=`??` troca `null` por um valor padrão.}}',
          },
        },
        {
          title: 'Estado compartilhado',
          kind: 'conceito',
          body: [
            'Uma variável de módulo ou global vive **entre** requisições. Se ela guarda algo de um usuário, a próxima requisição pode sobrescrever ou ler aquele dado. {{js=O `await` abre | py=O `await` abre | java=Uma chamada que espera (banco, rede) abre | cs=O `await` abre}} uma janela em que outra requisição roda.',
            'Sintoma clássico: "só acontece com muita gente ao mesmo tempo" e "não acontece quando eu testo sozinho". Dados de usuário devem viver **dentro** da função ou da requisição.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Variável fora da função + {{js=`await` | py=`await` | java=uma chamada que espera | cs=`await`}} no meio = outra requisição pode entrar entre a escrita e a leitura.',
          },
          visual: {
            type: 'code',
            code: {
              javascript: `let usuarioAtual = null; // compartilhada!

app.get('/perfil', async (req, res) => {
  usuarioAtual = await carregar(req.userId);
  await registrarAcesso();
  res.json(usuarioAtual);
});`,
              python: `usuario_atual = None  # compartilhada!

@app.get("/perfil")
async def perfil():
    global usuario_atual
    usuario_atual = await carregar(request.args["user_id"])
    await registrar_acesso()
    return jsonify(usuario_atual)`,
              java: `Usuario usuarioAtual;   // compartilhada! (campo de um controller singleton)

@GetMapping("/perfil")
Usuario perfil(@RequestParam long userId) {
    usuarioAtual = carregar(userId);
    registrarAcesso();
    return usuarioAtual;
}`,
              csharp: `Usuario? usuarioAtual;   // compartilhada! (campo de um singleton)

app.MapGet("/perfil", async (long userId) =>
{
    usuarioAtual = await CarregarAsync(userId);
    await RegistrarAcessoAsync();
    return usuarioAtual;
});`,
            },
            highlight: { javascript: [1, 4, 6], python: [1, 6, 8], java: [1, 5, 7], csharp: [1, 5, 7] },
            vars: [
              { name: 'Ana carregou', value: 'usuarioAtual = Ana' },
              { name: 'Bruno carregou', value: 'usuarioAtual = Bruno', changed: true },
              { name: 'Ana responde', value: 'recebe Bruno', changed: true },
            ],
            note: '{{js=Correção: `const usuario = await carregar(...)` dentro da função. | py=Correção: `usuario = await carregar(...)` dentro da função, sem `global`. | java=Correção: `Usuario usuario = carregar(userId)` como variável local do método. | cs=Correção: `var usuario = await CarregarAsync(userId)` dentro da função.}}',
          },
        },
        {
          title: 'Condição de corrida',
          kind: 'conceito',
          body: [
            'O padrão mais perigoso é **ler, decidir e gravar** em passos separados. Restava 1 unidade em estoque; duas requisições leem "1", ambas decidem "dá para vender" e ambas gravam "0". Duas vendas, um produto.',
            'Isso só aparece quando as requisições chegam quase juntas, por isso parece raro e some quando você debuga com um breakpoint. A cura é tornar a operação **atômica**: uma única instrução no banco que confira e atualize.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            lanes: [
              {
                label: 'Pedido A',
                segments: [
                  { start: 0, end: 20, label: 'lê: 1', tone: 'green' },
                  { start: 20, end: 60, label: 'decide', tone: 'ink' },
                  { start: 60, end: 80, label: 'grava 0', tone: 'coral' },
                ],
              },
              {
                label: 'Pedido B',
                segments: [
                  { start: 10, end: 30, label: 'lê: 1', tone: 'green' },
                  { start: 30, end: 70, label: 'decide', tone: 'ink' },
                  { start: 70, end: 90, label: 'grava 0', tone: 'coral' },
                ],
              },
            ],
            total: 100,
          },
        },
        {
          title: 'Sua vez: qual família?',
          kind: 'pratica',
          body: [
            'O diagnóstico de família muda por onde você começa. Um bug que só aparece sob carga, some no ambiente de teste e não deixa stack trace aponta para uma família específica.',
            'Responda e, se quiser, volte à tabela do início e preencha as quatro linhas.',
          ],
          visual: {
            type: 'table',
            columns: ['Relato', 'Família provável'],
            rows: [
              ['{{js=A lista mostra um item "undefined" no final | py=A lista termina com o erro "list index out of range" | java=A lista termina com o erro "ArrayIndexOutOfBoundsException" | cs=A lista termina com o erro "IndexOutOfRangeException"}}', 'off-by-one'],
              ['{{js="Cannot read property de null" só para alguns clientes | py="NoneType has no attribute" só para alguns clientes | java="NullPointerException" só para alguns clientes | cs="NullReferenceException" só para alguns clientes}}', 'nulo'],
              ['Ana vê o perfil de outra pessoa', 'estado compartilhado'],
              ['Duas pessoas compraram a última unidade', 'condição de corrida'],
            ],
            highlightCols: [1],
          },
          check: {
            type: 'mcq',
            prompt: 'O bug só ocorre em horário de pico, nunca no teste manual e não gera exceção. Qual é a família **mais provável**?',
            options: ['Off-by-one em laço', 'Valor nulo em campo opcional', 'Condição de corrida ou estado compartilhado', 'Erro de digitação em mensagem'],
            answer: 2,
            explanation:
              'Dependência de concorrência (pico) e ausência de exceção apontam para duas operações que se intercalam. Off-by-one e nulo se repetem de forma determinística com os mesmos dados.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Aprenda a associar sintoma à família: isso diz qual **teste** você faz primeiro, antes mesmo de abrir o código.',
            'Em todos os casos, o método da primeira lição vale: reproduzir, isolar, hipótese, testar.',
          ],
          visual: {
            type: 'table',
            columns: ['Sintoma', 'Suspeito', 'Teste rápido'],
            rows: [
              ['Item a mais ou a menos', 'off-by-one', 'lista vazia, 1 item, último'],
              ['Falha só para alguns dados', 'nulo', 'dado com campos ausentes'],
              ['Dado de outro usuário', 'estado compartilhado', 'duas requisições alternadas'],
              ['Só sob carga, intermitente', 'condição de corrida', 'disparar N requisições juntas'],
            ],
            highlightCols: [1],
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: encontrar o bug',
    intro:
      'Dez questões sobre o método de debug, stack traces, busca binária e bugs clássicos. Acerte 70% ou mais para destravar a próxima fase.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt: 'Um erro aparece "às vezes" no checkout. Qual é o **primeiro** passo mais produtivo?',
        options: [
          'Reescrever a função de checkout inteira',
          'Reproduzir o erro anotando as condições de cada tentativa',
          'Reiniciar todos os servidores e observar',
          'Culpar o gateway de pagamento e abrir um chamado',
        ],
        answer: 1,
        explanation:
          'Sem reprodução você não sabe se a correção funcionou. Anotar as condições (itens, cupom, forma de pagamento) revela o padrão que torna o bug determinístico.',
      },
      {
        type: 'multi',
        prompt: 'Marque as **hipóteses bem formuladas** (que um teste pode refutar).',
        options: [
          'O erro ocorre só quando o carrinho tem 1 item e um cupom',
          'O sistema está com algum problema no servidor',
          'Se eu desativar o cupom em carrinhos de 1 item, o erro some',
          'Deve ser coisa do gateway',
        ],
        answers: [0, 2],
        explanation:
          'As hipóteses boas dizem em que condição o erro ocorre e o que muda se você alterar algo. "Algum problema no servidor" e "coisa do gateway" combinam com qualquer resultado, então não testam nada.',
      },
      {
        type: 'mcq',
        prompt: 'No stack trace abaixo, qual frame você deve abrir **primeiro**?',
        code: {
          javascript: `TypeError: Cannot read property 'nome' of undefined
    at formatar (relatorio.js:9:20)
    at Array.map (<anonymous>)
    at gerar (relatorio.js:25:14)
    at Layer.handle (express/layer.js:95:5)`,
          python: [
            'Traceback (most recent call last):',
            '  File "flask/app.py", line 1511, in dispatch_request',
            '    return self.ensure_sync(self.view_functions[rule.endpoint])()',
            '  File "relatorio.py", line 25, in gerar',
            '    linhas.append(formatar(p))',
            '  File "relatorio.py", line 9, in formatar',
            '    return p.cliente.nome.upper()',
            "AttributeError: 'NoneType' object has no attribute 'nome'",
          ].join('\n'),
          java: [
            'java.lang.NullPointerException: Cannot invoke "Cliente.nome()" because "p.cliente()" is null',
            '    at Relatorio.formatar(Relatorio.java:9)',
            '    at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)',
            '    at Relatorio.gerar(Relatorio.java:25)',
            '    at org.springframework.web.servlet.FrameworkServlet.service(FrameworkServlet.java:883)',
          ].join('\n'),
          csharp: [
            'System.NullReferenceException: Object reference not set to an instance of an object.',
            '   at Relatorio.Formatar(Pedido p) in Relatorio.cs:line 9',
            '   at System.Linq.Enumerable.SelectListIterator`2.ToList()',
            '   at Relatorio.Gerar() in Relatorio.cs:line 25',
            '   at Microsoft.AspNetCore.Routing.EndpointMiddleware.Invoke(HttpContext httpContext)',
          ].join('\n'),
        },
        options: [
          '{{js=Layer.handle (express/layer.js:95:5) | py=dispatch_request (flask/app.py, linha 1511) | java=FrameworkServlet.service (FrameworkServlet.java:883) | cs=EndpointMiddleware.Invoke (HttpContext)}}',
          '{{js=Array.map (<anonymous>) | py=handler (rotas.py, linha 8) | java=ReferencePipeline$3$1.accept (ReferencePipeline.java:197) | cs=Enumerable.SelectListIterator.ToList()}}',
          '{{js=gerar (relatorio.js:25:14) | py=gerar (relatorio.py, linha 25) | java=Relatorio.gerar (Relatorio.java:25) | cs=Relatorio.Gerar (Relatorio.cs:line 25)}}',
          '{{js=formatar (relatorio.js:9:20) | py=formatar (relatorio.py, linha 9) | java=Relatorio.formatar (Relatorio.java:9) | cs=Relatorio.Formatar (Relatorio.cs:line 9)}}',
        ],
        answer: 3,
        explanation:
          '{{js=A pilha em JavaScript lista a chamada mais recente no topo. O primeiro frame do **seu** código é `formatar`, linha 9: é onde o dado ausente foi usado. Depois você sobe para `gerar` para ver de onde ele veio. | py=A pilha do Python lista a chamada mais recente **embaixo**. O primeiro frame do **seu** código, de baixo para cima, é `formatar`, linha 9: é onde o dado ausente foi usado. Depois você sobe para `gerar` para ver de onde ele veio. | java=A pilha em Java lista a chamada mais recente no topo. O primeiro frame do **seu** código é `Relatorio.formatar`, linha 9: é onde o dado ausente foi usado. Depois você desce para `Relatorio.gerar` para ver de onde ele veio. | cs=A pilha em C# lista a chamada mais recente no topo. O primeiro frame do **seu** código é `Relatorio.Formatar`, linha 9: é onde o dado ausente foi usado. Depois você desce para `Relatorio.Gerar` para ver de onde ele veio.}}',
      },
      {
        type: 'order',
        prompt: 'Coloque em ordem uma investigação disciplinada de bug.',
        items: [
          'Reproduzir a falha e anotar as condições',
          'Reduzir ao menor caso que ainda falha',
          'Formular uma hipótese que possa ser refutada',
          'Testar mudando uma única coisa',
          'Corrigir e escrever um teste de regressão',
        ],
        explanation:
          'Cada passo depende do anterior: sem reprodução não há como reduzir; sem caso pequeno a hipótese é difícil de testar; só se corrige depois de confirmar a causa. O teste de regressão impede o bug de voltar.',
      },
      {
        type: 'output',
        prompt: 'O que o programa escreve?',
        code: {
          javascript: `const a = [10, 20, 30, 40];
let soma = 0;
for (let i = 1; i <= a.length; i++) soma += a[i];
console.log(soma);`,
          python: `a = [10, 20, 30, 40]
soma = 0
try:
    for i in range(1, len(a) + 1):
        soma += a[i]
    print(soma)
except IndexError as erro:
    print(type(erro).__name__)`,
          java: `int[] a = {10, 20, 30, 40};
int soma = 0;
try {
    for (int i = 1; i <= a.length; i++) soma += a[i];
    System.out.println(soma);
} catch (ArrayIndexOutOfBoundsException erro) {
    System.out.println(erro.getClass().getSimpleName());
}`,
          csharp: `int[] a = { 10, 20, 30, 40 };
int soma = 0;
try
{
    for (int i = 1; i <= a.Length; i++) soma += a[i];
    Console.WriteLine(soma);
}
catch (IndexOutOfRangeException erro)
{
    Console.WriteLine(erro.GetType().Name);
}`,
        },
        answer: { javascript: 'NaN', python: 'IndexError', java: 'ArrayIndexOutOfBoundsException', csharp: 'IndexOutOfRangeException' },
        explanation:
          'O laço começa em 1 (pula o 10) e vai até `i = 4` por causa do `<=`. {{js=`a[4]` é `undefined`, e somar `undefined` a um número resulta em `NaN`. | py=`a[4]` não existe (a lista tem índices de 0 a 3): o Python lança `IndexError` e o `print(soma)` nem chega a rodar. | java=`a[4]` não existe (o array tem índices de 0 a 3): o Java lança `ArrayIndexOutOfBoundsException` e o `println(soma)` nem chega a rodar. | cs=`a[4]` não existe (o array tem índices de 0 a 3): o C# lança `IndexOutOfRangeException` e o `WriteLine(soma)` nem chega a rodar.}} É um off-by-one nas duas pontas.',
      },
      {
        type: 'numeric',
        prompt: 'Entre a última versão boa e a ruim há 200 commits. No pior caso, quantos testes o `git bisect` precisa?',
        answer: 8,
        explanation: '2^7 = 128 é menor que 200 e 2^8 = 256 cobre os 200. A cada teste o espaço cai pela metade, então 8 testes bastam.',
      },
      {
        type: 'bugline',
        prompt: '`{{js=ultimos(lista, n) | py=ultimos(lista, n) | java=ultimos(lista, n) | cs=Ultimos(lista, n)}}` deveria devolver os **n últimos** itens. `{{js=ultimos([1,2,3,4,5], 2) | py=ultimos([1, 2, 3, 4, 5], 2) | java=ultimos(List.of(1, 2, 3, 4, 5), 2) | cs=Ultimos(new List<int> { 1, 2, 3, 4, 5 }, 2)}}` devolve `[3, 4, 5]`. Em qual linha está o bug?',
        code: {
          javascript: `function ultimos(lista, n) {
  const inicio = lista.length - n - 1;
  return lista.slice(inicio);
}`,
          python: `def ultimos(lista, n):
    inicio = len(lista) - n - 1
    return lista[inicio:]`,
          java: `List<Integer> ultimos(List<Integer> lista, int n) {
    int inicio = lista.size() - n - 1;
    return lista.subList(inicio, lista.size());
}`,
          csharp: `List<int> Ultimos(List<int> lista, int n)
{
    int inicio = lista.Count - n - 1;
    return lista.GetRange(inicio, lista.Count - inicio);
}`,
        },
        answer: { javascript: 2, python: 2, java: 2, csharp: 3 },
        explanation:
          'Para pegar 2 itens de uma lista de 5, o início deve ser 5 − 2 = 3. O `- 1` extra desloca o início para 2 e traz um item a mais: off-by-one.',
      },
      {
        type: 'output',
        prompt: 'O que este programa escreve?',
        code: {
          javascript: `const VAZIA = [];
function add(x, acc = VAZIA) {
  acc.push(x);
  return acc;
}

add(1);
add(2);
console.log(JSON.stringify(add(3)));`,
          python: `def add(x, acc=[]):
    acc.append(x)
    return acc

add(1)
add(2)
print(add(3))`,
          java: `static final List<Integer> VAZIA = new ArrayList<>();

static List<Integer> add(int x) {
    return add(x, VAZIA);
}

static List<Integer> add(int x, List<Integer> acc) {
    acc.add(x);
    return acc;
}

add(1);
add(2);
System.out.println(add(3));`,
          csharp: `var vazia = new List<int>();

List<int> Add(int x, List<int>? acc = null) {
    acc ??= vazia;
    acc.Add(x);
    return acc;
}

Add(1);
Add(2);
Console.WriteLine("[" + string.Join(", ", Add(3)) + "]");`,
        },
        answer: { javascript: '[1,2,3]', python: '[1, 2, 3]', java: '[1, 2, 3]', csharp: '[1, 2, 3]' },
        accept: { javascript: ['[1, 2, 3]'], python: ['[1,2,3]'], java: ['[1,2,3]'], csharp: ['[1,2,3]'] },
        explanation:
          '{{js=O valor padrão `VAZIA` é **um único array**, compartilhado por toda chamada que não passa `acc`. | py=O valor padrão `[]` é criado **uma única vez**, quando o `def` roda, e é **compartilhado** entre as chamadas. | java=A versão sem `acc` (o "valor padrão" do Java, por sobrecarga) sempre passa **a mesma lista** `VAZIA`. | cs=Quando `acc` não vem, `??=` usa **a mesma lista** `vazia` em toda chamada.}} Cada `add` mexe na mesma lista, então a terceira chamada devolve `[1, 2, 3]`. É estado compartilhado disfarçado de argumento.',
      },
      {
        type: 'mcq',
        prompt:
          'O cliente clica duas vezes em "Pagar" e é cobrado duas vezes. Cada clique dispara uma requisição que consulta "já foi pago?" e, se não, cobra. Qual correção ataca a causa?',
        options: [
          'Mostrar um aviso para não clicar duas vezes',
          'Adicionar um `sleep` de 1 segundo antes de cobrar',
          'Usar uma chave de idempotência / atualização atômica que garanta uma só cobrança por pedido',
          'Reiniciar o servidor de pagamento todo dia',
        ],
        answer: 2,
        explanation:
          'É uma condição de corrida do tipo ler-decidir-gravar. Só uma operação atômica (ou chave de idempotência) impede as duas requisições de passarem juntas. Aviso e `sleep` apenas diminuem a chance; não eliminam.',
      },
      {
        type: 'mcq',
        prompt:
          '`git bisect` marcou o commit `c9` como o primeiro ruim, mas o bug só aparece **às vezes** no teste. O que pode ter dado errado?',
        options: [
          'O git não sabe contar commits',
          'A busca binária exige que o resultado seja determinístico: num commit que já tem o bug, o teste pode passar por acaso, ele é marcado como bom e o culpado real (talvez anterior ao `c9`) sai da busca',
          'O commit `c9` é sempre o culpado em qualquer bisect',
          'O bisect só funciona em repositórios com menos de 100 commits',
        ],
        answer: 1,
        explanation:
          'Cada decisão da busca descarta metade dos commits com base num único teste. Se o teste é intermitente, uma decisão errada elimina o culpado. Rode o teste várias vezes por commit ou torne o bug reproduzível antes.',
      },
    ],
  },
};
