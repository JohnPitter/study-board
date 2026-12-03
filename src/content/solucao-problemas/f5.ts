import type { FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Gráfico carga x latência (lição 2). */
const curvaCarga = {
  type: 'chart' as const,
  kind: 'line' as const,
  xLabel: 'requisições por segundo',
  yLabel: 'p95 (ms)',
  series: [
    {
      name: 'Latência p95',
      tone: 'coral' as const,
      points: [[50, 120], [100, 125], [150, 140], [200, 170], [250, 240], [275, 330], [300, 600], [350, 2400]] as [number, number][],
    },
    { name: 'Meta: 300 ms', tone: 'green' as const, points: [[50, 300], [350, 300]] as [number, number][] },
  ],
};

/** Produtor, fila e consumidor (lição 3). */
const filaFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'produtor', label: 'Marketplace', kind: 'client', x: 12, y: 50 },
    { id: 'fila', label: 'Fila de pedidos', kind: 'queue', x: 47, y: 50 },
    { id: 'worker', label: 'Worker', kind: 'service', icon: 'cog', x: 84, y: 50 },
  ],
  edges: [
    { from: 'produtor', to: 'fila', label: 'envia' },
    { from: 'fila', to: 'worker', label: 'consome' },
  ],
  ...over,
});

/** Balanceador, instâncias e banco (lição 4). */
const bancoFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'lb', label: 'Balanceador', kind: 'box', icon: 'split', x: 11, y: 50 },
    { id: 'app', label: 'Instâncias da API', kind: 'server', x: 44, y: 50 },
    { id: 'db', label: 'Banco de dados', kind: 'db', x: 83, y: 50 },
  ],
  edges: [
    { from: 'lb', to: 'app', label: 'tráfego' },
    { from: 'app', to: 'db', label: 'conexões' },
  ],
  ...over,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'solucao-problemas-f5',
  title: 'Planejamento de carga',
  summary: 'Estimar usuários, requisições por segundo e capacidade antes que o tráfego chegue.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sp-estimar-capacidade',
      title: 'Estimando capacidade: de usuários a servidores',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Transformar "esperamos 200 mil usuários" em requisições por segundo, pico, folga e número de servidores.',
      objectives: [
        'Converter usuários por dia em requisições por segundo',
        'Explicar por que dimensionar pela média leva à queda no horário de pico',
        'Aplicar fator de pico e folga de segurança',
        'Calcular o número de servidores e acrescentar redundância (N+1)',
      ],
      steps: [
        {
          title: 'Quantos servidores?',
          kind: 'problema',
          body: [
            'A Black Friday está a três semanas. O gerente passa na sua mesa: "quantos servidores a gente precisa?". Você tem três respostas possíveis: "uns dez, por garantia", "os mesmos de sempre" ou "deixa eu calcular".',
            'Só a terceira é engenharia. A previsão é: **200.000 usuários** ativos por dia, cada um fazendo em média **25 requisições** (listas, fotos, carrinho, checkout).',
          ],
          visual: {
            type: 'io',
            inputs: [
              { label: 'usuários por dia', value: '200.000' },
              { label: 'requisições por usuário', value: '25' },
            ],
            process: '?',
            outputs: [{ label: 'servidores', value: '?' }],
            active: 'input',
          },
        },
        {
          title: 'Do usuário à requisição por segundo',
          kind: 'exemplo',
          body: [
            'Primeiro, o total do dia: 200.000 × 25 = **5.000.000 de requisições**. Um dia tem 86.400 segundos, então a **média** é 5.000.000 ÷ 86.400 ≈ **58 req/s**.',
            'RPS (requests per second) é a unidade comum de capacidade: é com ela que se compara o tráfego com o que um servidor aguenta.',
          ],
          visual: {
            type: 'io',
            inputs: [
              { label: 'usuários por dia', value: '200.000' },
              { label: 'requisições por usuário', value: '25' },
            ],
            process: 'usuários × requisições\n÷ 86.400 s',
            outputs: [
              { label: 'requisições por dia', value: '5.000.000' },
              { label: 'RPS médio', value: '≈ 58 req/s' },
            ],
            active: 'process',
          },
        },
        {
          title: 'A média engana',
          kind: 'problema',
          body: [
            'Ninguém acessa a loja de forma uniforme. De madrugada quase não há tráfego; entre 20h e 22h, com o pessoal no sofá, tudo se concentra. Se você dimensionar para os 58 req/s da média, estará **sub-dimensionado justamente na hora que mais importa**.',
            'No gráfico (curva ilustrativa), o pico chega a cerca de 5 vezes a média. Esse "5" você mede no seu histórico de tráfego, não chuta.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Capacidade se planeja para o pico, não para a média. A média só serve de ponto de partida da conta.',
          },
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'hora do dia',
            yLabel: 'req/s',
            series: [
              {
                name: 'Tráfego (ilustrativo)',
                tone: 'coral',
                points: [[0, 15], [3, 5], [6, 12], [9, 50], [12, 110], [15, 95], [18, 170], [20, 290], [21, 250], [22, 140], [24, 40]],
              },
              { name: 'Média: 58', tone: 'green', points: [[0, 58], [24, 58]] },
            ],
            markers: [{ x: 20, label: 'pico ≈ 290' }],
          },
        },
        {
          title: 'Aplicando o fator de pico',
          kind: 'exemplo',
          body: [
            'Pico estimado = média × fator de pico. Com fator 5: 57,9 × 5 ≈ **289 req/s**. Campanhas e datas especiais (Black Friday, jogo de futebol, sorteio) pedem fatores maiores; tráfego estável de uso interno, menores.',
            'O planejamento correto sempre pergunta: "em que horário, em que evento, em quantas vezes a média?".',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'RPS médio', value: 58, unit: 'req/s', tone: 'ok' },
              { label: 'Fator de pico', value: '× 5', tone: 'warn' },
              { label: 'RPS de pico', value: 289, unit: 'req/s', tone: 'bad', delta: '+231 req/s' },
            ],
          },
        },
        {
          title: 'Capacidade de um servidor e a folga',
          kind: 'conceito',
          body: [
            'Num teste de carga (próxima lição), um servidor da API sustentou **80 req/s** com latência aceitável. Mas ninguém planeja para usar 100%: perto do limite a latência dispara, e qualquer variação (um pico dentro do pico, um servidor reiniciando) derruba tudo.',
            'Por isso aplicamos **folga de 30%**: usamos só 70% da capacidade. Capacidade útil = 80 × 0,7 = **56 req/s por servidor**.',
          ],
          callout: {
            label: 'REPARE',
            text: 'A capacidade por servidor vem de medição, não de palpite nem da configuração do fabricante. Um servidor "de 8 núcleos" não equivale a um número fixo de req/s: depende do seu código.',
          },
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Medido em teste', value: 80, unit: 'req/s' },
              { label: 'Folga', value: '30', unit: '%', tone: 'warn' },
              { label: 'Capacidade útil', value: 56, unit: 'req/s', tone: 'ok' },
            ],
          },
        },
        {
          title: 'A conta final',
          kind: 'exemplo',
          body: [
            'Servidores = pico ÷ capacidade útil = 289,35 ÷ 56 ≈ 5,17. **Sempre arredonde para cima**: 5 servidores não dão conta, então são 6.',
            'Falta a **redundância**. Se um dos 6 cair ou estiver sendo reiniciado num deploy, os outros 5 só aguentam 280 req/s, e o pico é 289. A prática é somar um reserva (**N+1**): 7 servidores.',
          ],
          visual: {
            type: 'table',
            columns: ['Passo', 'Conta', 'Resultado'],
            rows: [
              ['Requisições por dia', '200.000 × 25', '5.000.000'],
              ['RPS médio', '5.000.000 ÷ 86.400', '57,9 req/s'],
              ['RPS de pico', '57,9 × 5', '289,4 req/s'],
              ['Capacidade útil / servidor', '80 × 0,7', '56 req/s'],
              ['Servidores necessários', '289,4 ÷ 56 = 5,17, para cima', '6'],
              ['Com redundância (N+1)', '6 + 1', '7'],
            ],
            highlightRows: [4, 5],
          },
        },
        {
          title: 'Sua vez: estimar o RPS',
          kind: 'pratica',
          body: [
            'Um app de cupons espera **288.000 usuários** por dia, cada um com **30 requisições**. Siga a mesma receita: total do dia, divida por 86.400 e chegue ao RPS médio.',
          ],
          visual: {
            type: 'io',
            inputs: [
              { label: 'usuários por dia', value: '288.000' },
              { label: 'requisições por usuário', value: '30' },
            ],
            process: 'usuários × requisições\n÷ 86.400 s',
            outputs: [{ label: 'RPS médio', value: '?' }],
            active: 'process',
          },
          check: {
            type: 'numeric',
            prompt: 'Quantas requisições por segundo, em média? (288.000 × 30 ÷ 86.400)',
            answer: 100,
            unit: 'req/s',
            explanation: '288.000 × 30 = 8.640.000 requisições por dia. Dividindo por 86.400 s: 8.640.000 ÷ 86.400 = 100 req/s. Este é o ponto de partida; o pico pede o fator.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'A receita: **usuários × requisições por usuário ÷ 86.400** dá o RPS médio; **× fator de pico** dá o RPS de pico; **÷ capacidade útil por servidor** (medida, com folga) dá o número de servidores, **arredondado para cima**, mais **um** de reserva.',
            'Isso é uma estimativa, não uma promessa. Na próxima lição você descobre se o número do papel se sustenta, com um teste de carga.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'usuarios', label: 'Usuários/dia', kind: 'user', x: 10, y: 28 },
              { id: 'rps', label: 'RPS médio', icon: 'gauge', x: 36, y: 72 },
              { id: 'pico', label: 'RPS de pico', icon: 'trending-up', x: 62, y: 28 },
              { id: 'servidores', label: 'Servidores (N+1)', kind: 'server', x: 88, y: 72 },
            ],
            edges: [
              { from: 'usuarios', to: 'rps', label: '× req ÷ 86.400' },
              { from: 'rps', to: 'pico', label: '× fator' },
              { from: 'pico', to: 'servidores', label: '÷ útil, +1' },
            ],
            activeNodes: ['usuarios', 'rps', 'pico', 'servidores'],
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sp-teste-de-carga',
      title: 'Teste de carga: achando o ponto de quebra',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Descobrir, antes dos clientes, quanto o sistema aguenta, como ele quebra e se resiste por horas.',
      objectives: [
        'Diferenciar teste de carga, de estresse e de resistência (soak)',
        'Ler a curva carga × latência e achar o "joelho"',
        'Identificar o recurso que estoura primeiro',
        'Evitar erros comuns que tornam o teste enganoso',
      ],
      steps: [
        {
          title: 'Passou no teste, caiu na produção',
          kind: 'problema',
          body: [
            'O time rodou um teste com 100 usuários simultâneos: p95 de 120 ms, nenhum erro, todo mundo feliz. No lançamento da campanha chegaram 3.000 usuários e o site foi para 8 segundos, com 12% de erros.',
            'O teste respondia à pergunta errada: "funciona com pouca gente?". A pergunta útil é "**até onde aguenta e o que acontece depois?**".',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'p95 no teste (100 usuários)', value: 120, unit: 'ms', tone: 'ok' },
              { label: 'p95 na campanha (3.000)', value: 8400, unit: 'ms', tone: 'bad' },
              { label: 'Erros na campanha', value: 12, unit: '%', tone: 'bad' },
            ],
          },
        },
        {
          title: 'A curva da carga',
          kind: 'conceito',
          body: [
            'Se você subir a carga aos poucos e medir a latência, o gráfico tem sempre o mesmo formato: **quase reto, depois um joelho, depois quase vertical**. No começo, mais carga custa quase nada. Perto do limite, cada requisição extra faz fila e a latência explode.',
            'No exemplo, a meta é p95 abaixo de 300 ms. A curva cruza essa linha entre 250 e 275 req/s: esse é o **joelho**, a capacidade real deste servidor.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Latência não cresce de forma proporcional à carga: ela é aceitável, aceitável, aceitável... e de repente inaceitável. Por isso é preciso medir para achar o joelho.',
          },
          visual: { ...curvaCarga, markers: [{ x: 250, label: 'joelho' }] },
        },
        {
          title: 'Três testes, três perguntas',
          kind: 'conceito',
          body: [
            'Cada tipo de teste responde a uma pergunta diferente. Um sistema pode passar no primeiro e falhar nos outros dois. Existe ainda o teste de **pico súbito** (spike), que simula uma subida abrupta, como a de um sorteio ao vivo.',
          ],
          visual: {
            type: 'table',
            columns: ['Teste', 'Pergunta', 'Como é'],
            rows: [
              ['Carga', 'Aguenta o esperado?', '290 req/s (o pico previsto) por 30 min'],
              ['Estresse', 'Onde e como quebra?', 'Sobe de 100 até 600 req/s, em degraus'],
              ['Resistência (soak)', 'Aguenta por horas?', '150 req/s durante 12 h'],
            ],
            highlightCols: [1],
          },
        },
        {
          title: 'Estresse: achando o ponto de quebra',
          kind: 'exemplo',
          body: [
            'No teste de estresse a carga sobe **em degraus**, e a cada degrau você mede latência, erros e os recursos (CPU, memória, conexões). No registro ao lado, o sistema deixa de cumprir a meta no degrau de 300 req/s e **quebra de vez** no de 350.',
            'Repare no que foi anotado: não só **quanto** aguenta, mas **qual recurso estourou primeiro**. Aqui foi o pool de conexões, não a CPU.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '10:00', level: 'INFO', msg: 'degrau 200 req/s', fields: { p95: '170ms', erros: '0%' } },
              { ts: '10:05', level: 'INFO', msg: 'degrau 250 req/s', fields: { p95: '240ms', erros: '0,1%' } },
              { ts: '10:10', level: 'WARN', msg: 'degrau 300 req/s: meta violada', fields: { p95: '600ms', erros: '2%' }, highlight: true },
              { ts: '10:15', level: 'ERROR', msg: 'degrau 350 req/s: pool esgotado', fields: { p95: '2400ms', erros: '18%' }, highlight: true },
            ],
          },
        },
        {
          title: 'Resistência: o vazamento lento',
          kind: 'exemplo',
          body: [
            'Alguns defeitos só aparecem com o tempo. Um **vazamento de memória** de 100 MB por hora é invisível num teste de 30 minutos, mas num servidor com 1.100 MB de limite, ele derruba o processo depois de seis horas, quase sempre de madrugada.',
            'O teste de **resistência** (soak) roda uma carga moderada por muitas horas e olha as linhas que sobem sem parar: memória, descritores de arquivo, conexões abertas.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'horas de teste',
            yLabel: 'memória (MB)',
            series: [
              { name: 'Memória do processo', tone: 'coral', points: [[0, 500], [1, 600], [2, 700], [3, 800], [4, 900], [5, 1000], [6, 1100]] },
              { name: 'Limite', tone: 'ink', points: [[0, 1100], [6, 1100]] },
            ],
            markers: [{ x: 6, label: 'processo morto (OOM)' }],
          },
        },
        {
          title: 'Como testar sem se enganar',
          kind: 'conceito',
          body: [
            'Teste de carga mal feito é pior que nenhum: dá falsa confiança. Os erros mais comuns são testar no notebook, com banco vazio, olhando só a média, ou rodando o gerador de carga na mesma máquina que o sistema testado.',
            'E lembre: **média esconde o sofrimento**. Se 1 em cada 20 usuários espera 5 segundos, a média parece ótima. Olhe **p95 e p99**.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Teste enganoso',
              tone: 'coral',
              points: ['Ambiente bem menor que a produção', 'Banco com 100 linhas', 'Só a latência média', 'Gerador de carga na mesma máquina'],
            },
            right: {
              title: 'Teste confiável',
              tone: 'green',
              points: ['Ambiente parecido com a produção', 'Dados em volume realista', 'p95 e p99, taxa de erro e recursos', 'Gerador separado, carga em degraus'],
            },
          },
        },
        {
          title: 'Sua vez: ler a curva',
          kind: 'pratica',
          body: [
            'Volte à curva da carga: a meta é p95 abaixo de 300 ms e o joelho está em 250 req/s. Você já sabe que não se opera no limite: aplique uma **folga de 30%** sobre esse ponto.',
          ],
          visual: { ...curvaCarga, markers: [{ x: 250, label: 'joelho' }] },
          check: {
            type: 'numeric',
            prompt: 'Qual é a capacidade segura de operação deste servidor, com 30% de folga sobre o joelho?',
            answer: 175,
            unit: 'req/s',
            explanation: 'Joelho em 250 req/s. Com 30% de folga usamos 70%: 250 × 0,7 = 175 req/s. Operar em 250 deixaria zero margem para variações.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Teste de **carga** confirma o esperado, de **estresse** acha o ponto e o jeito de quebrar, e de **resistência** pega os defeitos lentos. A latência tem um **joelho**: ache-o, anote qual recurso estourou primeiro e opere bem abaixo dele.',
            'Meça p95/p99, use dados e ambiente realistas e mantenha o gerador de carga fora do sistema testado. Agora, o que fazer quando a entrada supera a vazão? Filas.',
          ],
          visual: curvaCarga,
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sp-filas-backpressure',
      title: 'Filas e backpressure',
      minutes: 11,
      level: 'Intermediário',
      summary: 'O que acontece quando chega mais do que o sistema processa, e como empurrar a pressão de volta.',
      objectives: [
        'Calcular a velocidade de crescimento de uma fila e quando ela enche',
        'Estimar quanto tempo uma mensagem espera numa fila',
        'Explicar a diferença entre absorver rajada e sustentar déficit',
        'Aplicar backpressure: fila limitada, 429 e descarte controlado',
      ],
      steps: [
        {
          title: 'Entra mais do que sai',
          kind: 'problema',
          body: [
            'O marketplace envia **300 pedidos por segundo** para um serviço que emite notas fiscais. O worker consegue processar **200 por segundo**. Há uma fila no meio, e ninguém reparou que ela só cresce.',
            'Enquanto a entrada for maior que a vazão, nenhum ajuste fino resolve: a conta simplesmente não fecha.',
          ],
          visual: filaFlow({
            activeNodes: ['produtor', 'fila', 'worker'],
            activeEdges: ['produtor>fila', 'fila>worker'],
            packets: [
              { edge: 'produtor>fila', label: '300/s', color: 'coral' },
              { edge: 'fila>worker', label: '200/s', color: 'green' },
            ],
            badges: [{ node: 'fila', text: '+100 por segundo', tone: 'warn' }],
          }),
        },
        {
          title: 'A fila cresce em linha reta',
          kind: 'exemplo',
          body: [
            'A cada segundo sobram 300 − 200 = **100 mensagens**. Em um minuto, 6.000; em dez minutos, 60.000. Se a fila é limitada a 50.000, ela **enche em 500 segundos** (cerca de 8 minutos).',
            'Filas ilimitadas parecem seguras, mas só adiam o problema: a memória (ou o disco) acaba, e o sistema cai de forma muito pior.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'segundos',
            yLabel: 'mensagens na fila',
            series: [{ name: 'Fila', tone: 'coral', points: [[0, 0], [100, 10000], [200, 20000], [300, 30000], [400, 40000], [500, 50000]] }],
            markers: [{ x: 500, label: 'limite: 50.000' }],
          },
        },
        {
          title: 'Quanto uma mensagem espera',
          kind: 'conceito',
          body: [
            'O tempo de espera na fila é, aproximadamente, **tamanho da fila ÷ vazão**. Com 50.000 mensagens e 200 por segundo, a última da fila só será atendida depois de **250 segundos**: mais de 4 minutos.',
            'Mesmo que nada "caia", o cliente que esperava a nota fiscal já foi embora. Uma fila cheia significa **latência enorme**, e isso também é uma falha.',
          ],
          visual: {
            type: 'metrics',
            tiles: [
              { label: 'Mensagens na fila', value: '50.000', tone: 'bad' },
              { label: 'Vazão do worker', value: 200, unit: 'msg/s' },
              { label: 'Espera da última', value: 250, unit: 's', tone: 'bad', delta: '≈ 4 min' },
            ],
          },
        },
        {
          title: 'Rajada não é déficit',
          kind: 'conceito',
          body: [
            'A fila serve para **absorver rajadas**. Se a entrada média é 150/s e a vazão 200/s, uma rajada de 400/s durante 30 s acumula (400 − 200) × 30 = 6.000 mensagens. Depois, sobram 50 por segundo de folga, e a fila **esvazia sozinha em 120 s**.',
            'Já um déficit **permanente** (entrada média maior que a vazão) nunca esvazia. Aí a fila só empurra a falha para depois.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Fila resolve rajada, não resolve déficit. Se a entrada média passa da vazão, é preciso aumentar a vazão ou reduzir a entrada.',
          },
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'segundos',
            yLabel: 'mensagens na fila',
            series: [{ name: 'Rajada de 30 s', tone: 'green', points: [[0, 0], [30, 6000], [150, 0]] }],
            markers: [{ x: 30, label: 'fim da rajada' }],
          },
        },
        {
          title: 'Backpressure: empurrar de volta',
          kind: 'conceito',
          body: [
            '**Backpressure** é fazer a pressão chegar a quem produz: quando o sistema está cheio, ele **avisa** que não aguenta mais. Na prática: fila com tamanho máximo e, quando enche, responder com `429 Too Many Requests` (ou `503`) e o cabeçalho `Retry-After`.',
            'É melhor recusar com clareza no começo do que aceitar tudo e falhar sem aviso no fim. O produtor, que sabe o contexto, decide: espera, tenta depois (com backoff!) ou mostra uma mensagem ao usuário.',
          ],
          visual: filaFlow({
            activeNodes: ['produtor', 'fila'],
            activeEdges: ['produtor>fila'],
            packets: [{ edge: 'produtor>fila', label: '429 Retry-After: 5', color: 'orange' }],
            badges: [
              { node: 'fila', text: '10.000 / 10.000', tone: 'bad' },
              { node: 'produtor', text: 'desacelera', tone: 'info' },
              { node: 'worker', text: 'estável', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'Opções quando a fila enche',
          kind: 'conceito',
          body: [
            'Existem mais saídas do que "aumentar a fila". A escolha depende do que é aceitável perder ou atrasar no seu negócio: um pedido pago não pode sumir, uma notificação de promoção pode.',
          ],
          visual: {
            type: 'table',
            columns: ['Estratégia', 'Efeito', 'Cuidado'],
            rows: [
              ['Fila ilimitada', 'adia o problema', 'memória acaba; espera infinita'],
              ['Fila limitada + 429', 'recusa com clareza', 'o produtor precisa tratar e repetir'],
              ['Descartar o menos importante (shedding)', 'protege o que é crítico', 'defina a prioridade antes'],
              ['Mais consumidores', 'aumenta a vazão', 'vê o gargalo seguinte (banco)'],
            ],
            highlightRows: [1, 2],
          },
        },
        {
          title: 'Sua vez: esvaziar a fila',
          kind: 'pratica',
          body: [
            'A fila tem **20.000 mensagens**. A equipe dobrou os consumidores e agora a vazão é **400 por segundo**, mas ainda chegam **300 por segundo**. Quanto tempo até a fila zerar?',
          ],
          visual: filaFlow({
            activeNodes: ['fila', 'worker'],
            packets: [
              { edge: 'produtor>fila', label: '300/s', color: 'coral' },
              { edge: 'fila>worker', label: '400/s', color: 'green' },
            ],
            badges: [{ node: 'fila', text: '20.000 msg', tone: 'warn' }],
          }),
          check: {
            type: 'numeric',
            prompt: 'Em quantos segundos a fila de 20.000 mensagens chega a zero?',
            answer: 200,
            unit: 's',
            explanation: 'A fila diminui à taxa de (vazão − entrada) = 400 − 300 = 100 mensagens por segundo. 20.000 ÷ 100 = 200 segundos.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'A fila cresce na taxa (**entrada − vazão**) e a espera vale **tamanho ÷ vazão**. Ela absorve rajadas, mas não conserta um déficit permanente.',
            'Use **filas limitadas** e **backpressure** (429 com Retry-After), descarte o menos importante quando for preciso e aumente a vazão com cuidado: cada consumidor novo também puxa mais do próximo recurso na cadeia. É o tema da lição final.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Sem backpressure',
              tone: 'coral',
              points: ['Aceita tudo', 'Fila cresce até a memória acabar', 'Espera de minutos e queda feia'],
            },
            right: {
              title: 'Com backpressure',
              tone: 'green',
              points: ['Fila com limite', '429 e Retry-After claros', 'Produtores desaceleram; o sistema segue de pé'],
            },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sp-autoscaling-limites',
      title: 'Autoscaling e limites: o banco como gargalo',
      minutes: 11,
      level: 'Avançado',
      summary: 'Aumentar servidores é fácil. O difícil é o recurso compartilhado que todos eles usam: o banco de dados.',
      objectives: [
        'Explicar por que escalar a aplicação pode derrubar o banco',
        'Calcular o tamanho do pool de conexões por instância',
        'Entender o atraso do autoscaling e a necessidade de um teto',
        'Citar formas de proteger o banco: cache, réplicas e pool intermediário',
      ],
      steps: [
        {
          title: 'Escalou e o banco caiu',
          kind: 'problema',
          body: [
            'A equipe configurou o autoscaling: quando a CPU passa de 70%, sobem mais instâncias, até 12. No pico da campanha, as instâncias foram de 4 para 12, como planejado. E em dois minutos o site inteiro caiu.',
            'Os servidores estavam bem. O erro estava no banco.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '20:01:10', level: 'INFO', msg: 'autoscaler: 4 para 12 instâncias' },
              { ts: '20:01:48', level: 'WARN', msg: 'api: abrindo conexão com o banco', fields: { instancia: '9' } },
              { ts: '20:02:03', level: 'ERROR', msg: 'FATAL: sorry, too many clients already', fields: { origem: 'postgres' }, highlight: true },
              { ts: '20:02:04', level: 'ERROR', msg: 'api: sem conexão disponível', fields: { status: '500' }, highlight: true },
            ],
          },
        },
        {
          title: 'A conta que ninguém fez',
          kind: 'exemplo',
          body: [
            'Cada instância mantém um **pool de 20 conexões** abertas com o banco. O banco aceita no máximo **100**. Com 4 instâncias: 4 × 20 = 80, tudo bem. Com 12: 12 × 20 = **240**. As 140 conexões a mais são recusadas.',
            'Quanto mais instâncias o autoscaler cria, **mais conexões disputam o mesmo banco**. A "solução" piorou o problema.',
          ],
          visual: bancoFlow({
            activeNodes: ['lb', 'app', 'db'],
            activeEdges: ['lb>app', 'app>db'],
            badges: [
              { node: 'app', text: '12 instâncias × 20 = 240', tone: 'bad' },
              { node: 'db', text: 'limite: 100 conexões', tone: 'bad' },
            ],
          }),
        },
        {
          title: 'O que escala e o que não escala',
          kind: 'conceito',
          body: [
            'A camada de aplicação costuma ser **sem estado**: qualquer instância atende qualquer pedido, então basta somar mais. Já o **banco de dados** guarda o estado e não se multiplica com a mesma facilidade, principalmente nas escritas.',
            'Todo planejamento de capacidade deve procurar o **gargalo mais estreito** da cadeia, que muitas vezes é o banco.',
          ],
          visual: {
            type: 'table',
            columns: ['Camada', 'Como escala', 'Dificuldade'],
            rows: [
              ['Aplicação (sem estado)', 'mais instâncias', 'Baixa'],
              ['Cache', 'mais nós, particionados', 'Média'],
              ['Banco: leituras', 'réplicas de leitura', 'Média'],
              ['Banco: escritas', 'servidor maior ou particionar dados', 'Alta'],
            ],
            highlightRows: [3],
          },
        },
        {
          title: 'Pool de conexões',
          kind: 'conceito',
          body: [
            'O **pool** reaproveita um número fixo de conexões entre as requisições. A regra para dimensionar: **instâncias máximas × pool por instância ≤ conexões do banco − reserva**. A reserva (por exemplo, 10) é para migrações, manutenção e monitoramento.',
            'Com banco de 100 conexões, reserva de 10 e no máximo 6 instâncias: (100 − 10) ÷ 6 = **15 conexões por instância**.',
          ],
          callout: {
            label: 'REPARE',
            text: 'O teto de instâncias do autoscaler e o tamanho do pool são a mesma decisão. Mude um sem ajustar o outro e você cria o incidente da primeira tela.',
          },
          visual: {
            type: 'code',
            code: {
              javascript: `// banco aceita 100 conexões
const LIMITE_BANCO = 100;
const RESERVA = 10;       // migrações, admin
const MAX_INSTANCIAS = 6; // teto do autoscaler

const POOL = Math.floor(
  (LIMITE_BANCO - RESERVA) / MAX_INSTANCIAS
); // 15 por instância`,
              python: `# banco aceita 100 conexões
LIMITE_BANCO = 100
RESERVA = 10         # migrações, admin
MAX_INSTANCIAS = 6   # teto do autoscaler

POOL = (LIMITE_BANCO - RESERVA) // MAX_INSTANCIAS  # 15 por instância`,
              java: `// banco aceita 100 conexões
final int LIMITE_BANCO = 100;
final int RESERVA = 10;        // migrações, admin
final int MAX_INSTANCIAS = 6;  // teto do autoscaler

// divisão inteira: arredonda para baixo
final int POOL = (LIMITE_BANCO - RESERVA) / MAX_INSTANCIAS; // 15 por instância`,
              csharp: `// banco aceita 100 conexões
const int LIMITE_BANCO = 100;
const int RESERVA = 10;        // migrações, admin
const int MAX_INSTANCIAS = 6;  // teto do autoscaler

// divisão inteira: arredonda para baixo
const int POOL = (LIMITE_BANCO - RESERVA) / MAX_INSTANCIAS; // 15 por instância`,
            },
            highlight: { javascript: [6, 7, 8], python: [6], java: [6, 7], csharp: [6, 7] },
            vars: [{ name: 'POOL', value: '15', changed: true }],
          },
        },
        {
          title: 'O autoscaling chega atrasado',
          kind: 'conceito',
          body: [
            'Autoscaling é **reativo**: ele só sobe instâncias depois que a métrica passa do limite por alguns minutos, e ainda há o tempo de a nova instância iniciar. No gráfico, a demanda salta no minuto 4 e a capacidade só aumenta no minuto 7: três minutos de **janela de dor**.',
            'Para picos previsíveis (campanha, jogo, sorteio), **suba antes**, com escala programada, e use o teste de carga para saber de quantas instâncias você precisará.',
          ],
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'minutos',
            yLabel: 'req/s',
            series: [
              { name: 'Demanda', tone: 'coral', points: [[0, 200], [3, 200], [4, 500], [10, 500]] },
              { name: 'Capacidade', tone: 'green', points: [[0, 300], [6, 300], [7, 600], [10, 600]] },
            ],
            markers: [
              { x: 4, label: 'pico chega' },
              { x: 7, label: 'novas instâncias' },
            ],
          },
        },
        {
          title: 'Protegendo o banco',
          kind: 'conceito',
          body: [
            'Antes de pedir um banco maior, reduza a pressão sobre ele. Cada técnica ataca uma causa diferente, e quase sempre elas se somam.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Reduzir o que chega ao banco',
              tone: 'violet',
              points: ['Cache para leituras repetidas', 'Réplicas de leitura', 'Fila para escritas não urgentes'],
            },
            right: {
              title: 'Proteger a conexão',
              tone: 'orange',
              points: ['Pool dimensionado pelo teto de instâncias', 'Pool intermediário (como o PgBouncer)', 'Teto máximo no autoscaler'],
            },
          },
        },
        {
          title: 'Sua vez: dimensionar o pool',
          kind: 'pratica',
          body: [
            'Seu banco aceita **200 conexões**, com **20** de reserva. O autoscaler pode chegar a **9 instâncias**. Qual é o maior pool por instância que mantém o banco seguro?',
          ],
          visual: bancoFlow({
            activeNodes: ['app', 'db'],
            activeEdges: ['app>db'],
            badges: [
              { node: 'app', text: 'no máx. 9 instâncias', tone: 'info' },
              { node: 'db', text: '200 conexões, 20 reservadas', tone: 'info' },
            ],
          }),
          check: {
            type: 'numeric',
            prompt: 'Qual é o tamanho máximo do pool por instância?',
            answer: 20,
            unit: 'conexões',
            explanation: '200 − 20 (reserva) = 180 conexões disponíveis. 180 ÷ 9 instâncias = 20 conexões por instância.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Escalar a aplicação é fácil; o **estado compartilhado** (o banco) é o limite. Calcule: **instâncias máximas × pool ≤ conexões − reserva** e deixe esse teto no autoscaler.',
            'Lembre-se de que o autoscaling é reativo, então planeje picos conhecidos com antecedência, e proteja o banco com cache, réplicas e um pool intermediário. Fechamos a fase: na próxima, o que fazer quando, apesar de tudo, algo quebra em produção.',
          ],
          visual: bancoFlow({
            activeNodes: ['lb', 'app', 'db'],
            badges: [
              { node: 'app', text: '6 × 15 = 90', tone: 'ok' },
              { node: 'db', text: '90 de 100', tone: 'ok' },
            ],
          }),
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: planejamento de carga',
    intro:
      'Dez questões sobre estimativa de capacidade, testes de carga, filas e limites do banco. Acerte 70% ou mais para seguir para os incidentes.',
    passPercent: 70,
    questions: [
      {
        type: 'numeric',
        prompt: 'Um app espera **43.200 usuários** por dia, cada um fazendo **100 requisições**. Qual é o RPS **médio**?',
        answer: 50,
        unit: 'req/s',
        explanation: '43.200 × 100 = 4.320.000 requisições por dia. Dividindo pelos 86.400 segundos do dia: 4.320.000 ÷ 86.400 = 50 req/s.',
      },
      {
        type: 'mcq',
        prompt: 'Por que dimensionar os servidores apenas pelo RPS **médio** é perigoso?',
        options: [
          'Porque a média sempre é calculada errada',
          'Porque servidores só funcionam em múltiplos de 10',
          'Porque o tráfego se concentra em horários de pico, muito acima da média, e é aí que o sistema cai',
          'Porque a média só vale para sistemas pequenos',
        ],
        answer: 2,
        explanation:
          'A média dilui as horas de pouco movimento com as de muito movimento. O sistema precisa aguentar o pico (média × fator de pico), não o dia "em geral".',
      },
      {
        type: 'mcq',
        prompt: 'Um serviço passa bem num teste de carga de 30 minutos, mas reinicia sozinho toda madrugada, depois de umas 6 horas no ar. Qual teste teria encontrado o problema?',
        options: [
          'Teste de carga curto, com mais usuários',
          'Teste de resistência (soak), com carga moderada por muitas horas',
          'Teste de estresse, com degraus de carga crescentes',
          'Nenhum: esse tipo de falha não pode ser testado',
        ],
        answer: 1,
        explanation:
          'Defeitos que crescem com o tempo, como vazamento de memória ou de conexões, só aparecem em execuções longas. O teste de resistência (soak) existe para isso.',
      },
      {
        type: 'numeric',
        prompt:
          'O pico previsto é **600 req/s**. Cada servidor sustenta **100 req/s** em teste, e a política é usar no máximo **70%** dessa capacidade. Quantos servidores são necessários, sem contar a redundância extra?',
        answer: 9,
        unit: 'servidores',
        explanation:
          'Capacidade útil por servidor = 100 × 0,7 = 70 req/s. 600 ÷ 70 = 8,57. Arredonda-se para cima: 9 servidores (8 só dariam 560 req/s).',
      },
      {
        type: 'multi',
        prompt: 'Uma fila de processamento está enchendo. Marque as estratégias de **backpressure/proteção** que fazem sentido.',
        options: [
          'Aumentar o limite da fila para ilimitado e torcer',
          'Responder 429 com Retry-After quando a fila estiver cheia',
          'Descartar primeiro o trabalho de menor prioridade (load shedding)',
          'Limitar o tamanho da fila e recusar o excedente com um erro claro',
        ],
        answers: [1, 2, 3],
        explanation:
          'Fila ilimitada só adia o problema: a memória acaba e a espera cresce sem fim. As outras três empurram a pressão de volta ou protegem o que é crítico, com clareza.',
      },
      {
        type: 'output',
        prompt: 'Cada iteração é um segundo. Quantas mensagens ficam na fila no final?',
        code: {
          javascript: `let fila = 0;
for (let s = 1; s <= 5; s++) {
  fila += 300;                    // chegam
  fila -= Math.min(fila, 200);    // worker processa
}
console.log(fila);`,
          python: `fila = 0
for s in range(1, 6):
    fila += 300                   # chegam
    fila -= min(fila, 200)        # worker processa
print(fila)`,
          java: `int fila = 0;
for (int s = 1; s <= 5; s++) {
    fila += 300;                      // chegam
    fila -= Math.min(fila, 200);      // worker processa
}
System.out.println(fila);`,
          csharp: `int fila = 0;
for (int s = 1; s <= 5; s++)
{
    fila += 300;                      // chegam
    fila -= Math.Min(fila, 200);      // worker processa
}
Console.WriteLine(fila);`,
        },
        answer: '500',
        explanation:
          'A cada segundo entram 300 e saem 200, então a fila ganha 100. Depois de 5 segundos: 5 × 100 = 500. (Confira: após cada passo a fila vale 100, 200, 300, 400, 500.)',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem os passos de um teste de estresse bem conduzido.',
        items: [
          'Definir a meta: p95 abaixo de 300 ms e erros abaixo de 1%',
          'Subir a carga em degraus (ex.: +50 req/s a cada 5 minutos)',
          'Medir latência, erros e uso de recursos em cada degrau',
          'Identificar o degrau em que a meta deixa de ser cumprida (o joelho)',
          'Definir a capacidade segura abaixo desse ponto, com folga',
        ],
        explanation:
          'Sem uma meta, não há como dizer o que é "quebrar". Os degraus e as medições mostram a curva; o joelho indica o limite; e só então se define a capacidade de operação (abaixo dele, com folga).',
      },
      {
        type: 'numeric',
        prompt:
          'Uma fila **começa vazia**, tem limite de **30.000 mensagens**, recebe **500 msg/s** e é processada a **350 msg/s**. Em quantos segundos ela enche?',
        answer: 200,
        unit: 's',
        explanation: 'A fila cresce (500 − 350) = 150 mensagens por segundo. 30.000 ÷ 150 = 200 segundos.',
      },
      {
        type: 'mcq',
        prompt:
          'A equipe vai aumentar o teto do autoscaler de 4 para 12 instâncias da API, que usa um banco de dados relacional. O que **verificar antes**?',
        options: [
          'Se as instâncias novas têm a cor certa no painel',
          'Se o balanceador consegue distribuir mais rápido',
          'Se o código usa tabs ou espaços',
          'Se (instâncias máximas × pool por instância) cabe no limite de conexões do banco, menos a reserva',
        ],
        answer: 3,
        explanation:
          'Cada instância nova abre o seu pool de conexões. Se a soma passar do limite do banco, ele recusa conexões e derruba a aplicação inteira, que é a pior forma de "escalar".',
      },
      {
        type: 'numeric',
        prompt:
          'O banco aceita **300 conexões**, com **30** reservadas para manutenção. O autoscaler pode ir a **6 instâncias**. Qual é o maior pool por instância?',
        answer: 45,
        unit: 'conexões',
        explanation: '300 − 30 = 270 conexões disponíveis. 270 ÷ 6 instâncias = 45 conexões por instância.',
      },
    ],
  },
};
