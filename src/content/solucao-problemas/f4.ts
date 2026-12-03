import type { FlowVisual, Phase } from '../types';

/* ------------------------------------------------------------------ */
/* Visuais reaproveitados entre passos                                 */
/* ------------------------------------------------------------------ */

/** Checkout chamando o serviço de frete (lição 1). */
const checkoutFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'cliente', label: 'Cliente', kind: 'user', x: 11, y: 50 },
    { id: 'checkout', label: 'Checkout', kind: 'server', x: 40, y: 50 },
    { id: 'frete', label: 'Frete', kind: 'service', icon: 'truck', x: 77, y: 26 },
    { id: 'pagamento', label: 'Pagamento', kind: 'service', icon: 'credit-card', x: 77, y: 74 },
  ],
  edges: [
    { from: 'cliente', to: 'checkout' },
    { from: 'checkout', to: 'frete', label: 'calcula frete' },
    { from: 'checkout', to: 'pagamento', label: 'cobra' },
  ],
  ...over,
});

/** Checkout + circuit breaker (lição 3). */
const breakerFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'checkout', label: 'Checkout', kind: 'server', x: 12, y: 50 },
    { id: 'breaker', label: 'Circuit breaker', kind: 'box', icon: 'zap', x: 44, y: 50 },
    { id: 'frete', label: 'Frete', kind: 'service', icon: 'truck', x: 82, y: 24 },
    { id: 'fallback', label: 'Frete estimado', kind: 'cache', x: 82, y: 76 },
  ],
  edges: [
    { from: 'checkout', to: 'breaker' },
    { from: 'breaker', to: 'frete', label: 'chamada real' },
    { from: 'breaker', to: 'fallback', label: 'plano B', dashed: true },
  ],
  ...over,
});

/** Pagamento com chave de idempotência (lição 4). */
const pagamentoFlow = (over: Partial<FlowVisual>): FlowVisual => ({
  type: 'flow',
  nodes: [
    { id: 'app', label: 'App', kind: 'client', x: 11, y: 50 },
    { id: 'api', label: 'API de pagamentos', kind: 'server', x: 41, y: 50 },
    { id: 'chaves', label: 'Chaves já vistas', kind: 'db', x: 74, y: 22 },
    { id: 'gateway', label: 'Gateway do cartão', kind: 'service', icon: 'credit-card', x: 82, y: 78 },
  ],
  edges: [
    { from: 'app', to: 'api', label: 'POST' },
    { from: 'api', to: 'chaves', label: 'já vi?' },
    { from: 'api', to: 'gateway', label: 'cobra' },
  ],
  ...over,
});

/* ------------------------------------------------------------------ */
/* Fase                                                                */
/* ------------------------------------------------------------------ */

export const phase: Phase = {
  id: 'solucao-problemas-f4',
  title: 'Resiliência',
  summary: 'Timeouts, retries com backoff, circuit breakers e degradação graciosa.',
  status: 'pronto',
  lessons: [
    /* ============================ LIÇÃO 1 ============================ */
    {
      id: 'sp-timeouts',
      title: 'Tudo falha: timeouts',
      minutes: 10,
      level: 'Intermediário',
      summary: 'Por que esperar para sempre derruba sistemas inteiros, e como um timeout contém o estrago.',
      objectives: [
        'Explicar como um serviço lento esgota as threads de quem o chama',
        'Calcular em quanto tempo um pool de threads enche sem timeout',
        'Distinguir timeout de conexão, de leitura e total',
        'Escolher um timeout a partir do p99 do serviço chamado',
      ],
      steps: [
        {
          title: 'O frete ficou lento',
          kind: 'problema',
          body: [
            'Sexta-feira, 18h, véspera de promoção. O serviço de **frete** (que calcula prazo e valor pelo CEP) começou a travar: em vez de responder em 80 ms, ele leva 30 segundos. A tela de pagamento depende dele.',
            'Dez minutos depois, não é só o frete que está fora: o **site inteiro** parou, até a página inicial. Como um serviço lento derruba todo mundo?',
          ],
          visual: checkoutFlow({
            activeNodes: ['cliente', 'checkout', 'frete'],
            activeEdges: ['cliente>checkout', 'checkout>frete'],
            packets: [{ edge: 'checkout>frete', label: 'CEP', color: 'coral' }],
            badges: [{ node: 'frete', text: '30 s', tone: 'bad' }],
          }),
        },
        {
          title: 'Quem espera, ocupa',
          kind: 'conceito',
          body: [
            'Cada requisição que chega ao checkout usa uma **thread** (um "atendente") enquanto espera o frete responder. Se o frete não responde, a thread fica presa, sem fazer nada, esperando. Sem um limite de espera, ela pode ficar presa para sempre.',
            'O checkout tem um **pool de 200 threads** e recebe **40 pedidos por segundo**. Todo pedido que entra no frete segura uma thread por 30 s.',
          ],
          visual: checkoutFlow({
            activeNodes: ['checkout', 'frete'],
            activeEdges: ['checkout>frete'],
            badges: [
              { node: 'checkout', text: '120 / 200 threads', tone: 'warn' },
              { node: 'frete', text: '30 s', tone: 'bad' },
            ],
          }),
        },
        {
          title: 'A conta do desastre',
          kind: 'exemplo',
          body: [
            'Com 40 pedidos por segundo entrando e nenhuma thread voltando, o pool enche em 200 ÷ 40 = **5 segundos**. Depois disso, qualquer requisição nova (inclusive a da página inicial, que nem usa frete) fica na fila esperando uma thread livre.',
            'Repare no gráfico: a linha sobe reta e bate no teto. O que parecia "um serviço lento" virou **indisponibilidade total**.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Sem timeout, a lentidão de uma dependência vira indisponibilidade de quem a chama. O problema se espalha pelas chamadas, não pelo código.',
          },
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'segundos desde a falha',
            yLabel: 'threads ocupadas',
            series: [
              {
                name: 'Sem timeout',
                tone: 'coral',
                points: [[0, 0], [1, 40], [2, 80], [3, 120], [4, 160], [5, 200], [6, 200]],
              },
            ],
            markers: [{ x: 5, label: 'pool cheio' }],
          },
        },
        {
          title: 'A cascata',
          kind: 'exemplo',
          body: [
            'Com o pool cheio, o checkout para de atender **todo mundo**. O pagamento está saudável, mas ninguém consegue chegar até ele. Os clientes recarregam a página, o que gera ainda mais requisições.',
            'É uma **falha em cascata**: um componente doente contamina quem depende dele, que contamina quem depende desse, e assim por diante.',
          ],
          visual: checkoutFlow({
            activeNodes: ['cliente', 'checkout', 'frete', 'pagamento'],
            badges: [
              { node: 'cliente', text: 'erro 503', tone: 'bad' },
              { node: 'checkout', text: '200 / 200 threads', tone: 'bad' },
              { node: 'frete', text: '30 s', tone: 'bad' },
              { node: 'pagamento', text: 'saudável, inalcançável', tone: 'info' },
            ],
          }),
        },
        {
          title: 'Timeout: o limite da espera',
          kind: 'conceito',
          body: [
            '**Timeout** é o tempo máximo que você aceita esperar. Passou disso, você desiste, libera a thread e trata o erro. Com timeout de 1 s no frete, cada pedido segura a thread no máximo 1 s: 40 req/s × 1 s = **40 threads** ocupadas, bem longe das 200.',
            'O frete continua quebrado, mas o estrago ficou **contido** nele.',
          ],
          visual: {
            type: 'timeline',
            unit: 'ms',
            total: 30000,
            lanes: [
              { label: 'Sem timeout', segments: [{ start: 0, end: 30000, label: 'thread presa esperando o frete', tone: 'coral' }] },
              {
                label: 'Timeout 1 s',
                segments: [
                  { start: 0, end: 1000, label: '1 s', tone: 'orange' },
                  { start: 1000, end: 1600, label: 'erro tratado', tone: 'green' },
                ],
              },
            ],
          },
        },
        {
          title: 'Como escolher o valor',
          kind: 'conceito',
          body: [
            'Existem três limites diferentes, e um bom cliente HTTP deixa configurar cada um. O valor não se chuta: parta do **p99** (tempo que 99% das respostas respeitam) do serviço chamado, mais uma margem.',
            'Se o p99 do frete é 300 ms, algo entre 600 e 800 ms deixa passar as respostas lentas normais e corta as que travaram.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Timeouts devem ser decrescentes ao longo da cadeia: o de dentro menor que o de fora. Senão o cliente já desistiu e você continua trabalhando para ninguém.',
          },
          visual: {
            type: 'table',
            columns: ['Limite', 'O que corta', 'Ponto de partida'],
            rows: [
              ['Conexão', 'abrir a conexão com o serviço', '100 a 500 ms'],
              ['Leitura', 'esperar a resposta chegar', 'p99 + margem (ex.: 800 ms)'],
              ['Total (deadline)', 'a requisição inteira, com retries', 'menor que o do cliente (ex.: 3 s)'],
            ],
            highlightCols: [2],
          },
        },
        {
          title: 'Sua vez: colocar o limite',
          kind: 'pratica',
          body: [
            'O código ao lado chama o frete sem nenhum limite. Na versão de baixo, {{js=o `fetch` | py=o `urlopen` | java=o `send` | cs=o `GetStringAsync`}} é cancelado depois de 800 ms e cai num erro que você pode tratar.',
            'Responda: com o p99 do frete em 300 ms, qual timeout de leitura faz mais sentido?',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `// ANTES: espera para sempre
const r = await fetch(urlFrete);

// DEPOIS: desiste em 800 ms
const r = await fetch(urlFrete, {
  signal: AbortSignal.timeout(800),
});`,
              python: `# ANTES: espera para sempre
r = urllib.request.urlopen(url_frete)

# DEPOIS: desiste em 800 ms
r = urllib.request.urlopen(url_frete, timeout=0.8)`,
              java: `// ANTES: espera para sempre
var antes = cliente.send(HttpRequest.newBuilder(URI.create(urlFrete)).build(), BodyHandlers.ofString());

// DEPOIS: desiste em 800 ms
var req = HttpRequest.newBuilder(URI.create(urlFrete))
    .timeout(Duration.ofMillis(800))
    .build();
var depois = cliente.send(req, BodyHandlers.ofString());`,
              csharp: `// ANTES: sem limite próprio (o padrão do HttpClient é 100 s)
var r = await cliente.GetStringAsync(urlFrete);

// DEPOIS: desiste em 800 ms
using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(800));
var r = await cliente.GetStringAsync(urlFrete, cts.Token);`,
            },
            highlight: { javascript: [6, 7], python: [5], java: [6, 7], csharp: [5, 6] },
            note: '{{js=`AbortSignal.timeout` cancela a requisição e lança um erro. | py=`timeout=0.8` faz o `urlopen` desistir e lançar um erro (`TimeoutError`). | java=`timeout(Duration.ofMillis(800))` faz o `send` desistir com `HttpTimeoutException`. | cs=O `CancellationTokenSource` cancela a requisição e lança `TaskCanceledException`.}}',
          },
          check: {
            type: 'mcq',
            prompt: 'O p99 do serviço de frete é 300 ms. Qual timeout de leitura é mais sensato?',
            options: [
              '30 ms, para falhar bem rápido',
              '30 s, para nunca perder uma resposta',
              '800 ms: acima do p99 e muito abaixo do que trava o pool',
              'Nenhum: timeout só atrapalha as respostas lentas',
            ],
            answer: 2,
            explanation:
              '30 ms cortaria respostas normais (o p99 é 300 ms) e geraria erros à toa. 30 s e "nenhum" mantêm o risco de esgotar as threads. Perto de 2 a 3 vezes o p99 equilibra os dois lados.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Tudo que o seu sistema chama pode ficar lento ou parar. Sem **timeout**, cada chamada presa segura uma thread, o pool enche (200 ÷ 40 = 5 s no nosso caso) e a falha de um serviço vira falha de todos.',
            'Defina limites de conexão, de leitura e total; escolha-os a partir do **p99**; e deixe os de dentro menores que os de fora. Na próxima lição: o que fazer depois que o timeout estoura.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Sem timeout',
              tone: 'coral',
              points: ['Threads presas por 30 s', 'Pool cheio em 5 s', 'Site inteiro fora do ar'],
            },
            right: {
              title: 'Timeout de 1 s',
              tone: 'green',
              points: ['No máximo 40 threads presas', 'Só o frete falha', 'Resto do site funcionando'],
            },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 2 ============================ */
    {
      id: 'sp-retry-backoff',
      title: 'Retentativas: backoff e jitter',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Tentar de novo resolve falhas passageiras, mas sem cuidado multiplica o tráfego e derruba o que estava se recuperando.',
      objectives: [
        'Reconhecer a tempestade de retries (retry storm) e seu efeito multiplicador',
        'Calcular a espera do backoff exponencial para cada retentativa',
        'Explicar por que o jitter evita ondas sincronizadas de clientes',
        'Listar as regras de um retry seguro: limite, teto e só erros transitórios',
      ],
      steps: [
        {
          title: 'Falhou? Tente de novo!',
          kind: 'problema',
          body: [
            'O serviço de pagamentos do marketplace ficou 3 segundos fora durante um deploy. Quem o chamava recebeu erro. O instinto de qualquer pessoa desenvolvedora: "se falhou, tenta de novo".',
            'Boa parte das falhas é **transitória** (um instante de rede, um deploy, um pico), e a segunda tentativa funciona. Mas retry feito sem cuidado pode transformar um soluço em apagão.',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'app', label: 'App', kind: 'client', x: 15, y: 50 },
              { id: 'pagamentos', label: 'Pagamentos', kind: 'service', icon: 'credit-card', x: 75, y: 50 },
            ],
            edges: [{ from: 'app', to: 'pagamentos', label: 'tentativa 1' }],
            activeNodes: ['app', 'pagamentos'],
            activeEdges: ['app>pagamentos'],
            packets: [{ edge: 'app>pagamentos', label: 'falha', color: 'coral' }],
            badges: [{ node: 'pagamentos', text: 'fora 3 s', tone: 'bad' }],
          },
        },
        {
          title: 'A tempestade de retries',
          kind: 'problema',
          body: [
            'Agora com números. O serviço de pagamentos aguenta **1.500 req/s** e recebe 1.000. Ele tropeça por um instante e cada cliente, programado para tentar de novo até 3 vezes **na hora**, passa a mandar 4 chamadas por pedido: 4.000 req/s.',
            'O serviço, que só precisava de fôlego para se recuperar, leva quase três vezes o que suporta. Ele **nunca volta**, porque os próprios clientes mantêm a carga alta.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Retry multiplica a carga justamente quando o serviço está mais fraco. Quanto mais clientes e mais tentativas, pior.',
          },
          visual: {
            type: 'chart',
            kind: 'line',
            xLabel: 'segundos',
            yLabel: 'requisições por segundo',
            series: [
              { name: 'Capacidade', tone: 'green', points: [[0, 1500], [10, 1500]] },
              { name: 'Chegando com retry imediato', tone: 'coral', points: [[0, 1000], [2, 1000], [3, 4000], [10, 4000]] },
            ],
            markers: [{ x: 2, label: 'falha começa' }],
          },
        },
        {
          title: 'Backoff exponencial',
          kind: 'conceito',
          body: [
            'A saída é **esperar antes de tentar de novo, e esperar mais a cada falha**. Com base de 200 ms dobrando: a 1ª retentativa espera 200 ms, a 2ª espera 400 ms, a 3ª espera 800 ms, a 4ª espera 1,6 s.',
            'Assim, se o problema dura pouco, o retry resolve rápido; se dura mais, os clientes vão se afastando e dão espaço para o serviço respirar.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Convenção do curso: a espera da n-ésima retentativa é base × 2^(n−1). Com base 200 ms: 200, 400, 800, 1600...',
          },
          visual: {
            type: 'timeline',
            unit: 'ms',
            lanes: [
              {
                label: 'Chamadas',
                segments: [
                  { start: 0, end: 50, label: '1ª', tone: 'coral' },
                  { start: 250, end: 300, label: '2ª', tone: 'coral' },
                  { start: 700, end: 750, label: '3ª', tone: 'coral' },
                  { start: 1550, end: 1600, label: '4ª', tone: 'green' },
                ],
              },
              {
                label: 'Esperas',
                segments: [
                  { start: 50, end: 250, label: '200', tone: 'orange' },
                  { start: 300, end: 700, label: '400', tone: 'orange' },
                  { start: 750, end: 1550, label: '800', tone: 'orange' },
                ],
              },
            ],
          },
        },
        {
          title: 'O problema do rebanho',
          kind: 'problema',
          body: [
            'Backoff sozinho ainda tem uma falha. Se 1.000 clientes falharam **no mesmo instante**, todos esperam 200 ms e voltam **juntos**; depois esperam 400 ms e voltam juntos de novo. O tráfego chega em ondas sincronizadas, o chamado **thundering herd** (manada).',
            'As ondas continuam esmagando o serviço, só que agora de forma espaçada.',
          ],
          visual: {
            type: 'chart',
            kind: 'bar',
            xLabel: 'ms depois da falha (janelas de 50 ms)',
            yLabel: 'clientes voltando',
            categories: ['0-50', '50-100', '100-150', '150-200', '200-250', '250-300'],
            series: [
              { name: 'Backoff sem jitter', tone: 'coral', values: [0, 0, 0, 0, 1000, 0] },
            ],
          },
        },
        {
          title: 'Jitter: sortear a espera',
          kind: 'conceito',
          body: [
            '**Jitter** é um sorteio na espera. Na versão "full jitter", a espera real é um número aleatório entre 0 e o valor do backoff: `espera = aleatório(0, base × 2^(n−1))`.',
            'Cada cliente volta num instante diferente e a carga se espalha em vez de chegar em picos. O mesmo total de pedidos, bem menos pressão em cada momento. (No gráfico, a 1ª retentativa com base 200 ms: em média 1/4 dos clientes em cada janela de 50 ms entre 0 e 200 ms.)',
          ],
          visual: {
            type: 'chart',
            kind: 'bar',
            xLabel: 'ms depois da falha (janelas de 50 ms)',
            yLabel: 'clientes voltando',
            categories: ['0-50', '50-100', '100-150', '150-200', '200-250', '250-300'],
            series: [
              { name: 'Backoff sem jitter', tone: 'coral', values: [0, 0, 0, 0, 1000, 0] },
              { name: 'Com jitter', tone: 'green', values: [250, 250, 250, 250, 0, 0] },
            ],
          },
        },
        {
          title: 'As regras de um retry saudável',
          kind: 'conceito',
          body: [
            'Backoff e jitter são só metade. Um retry seguro tem também **limites** e só acontece quando faz sentido: tentar de novo um erro de lógica nunca vai dar certo e só gasta recurso.',
            'Há um último cuidado, e é grande: se a operação **cobra, envia ou grava**, repeti-la pode duplicar o efeito. Isso é assunto da lição 4.',
          ],
          visual: {
            type: 'table',
            columns: ['Regra', 'Por quê'],
            rows: [
              ['Máximo de 3 a 5 tentativas', 'Evita loop infinito e multiplicação ilimitada'],
              ['Teto na espera (ex.: 5 s)', 'O backoff não vira minutos de espera'],
              ['Só erros transitórios (timeout, 503, 429)', '400, 401 e 404 falham de novo, sempre'],
              ['Respeitar o cabeçalho Retry-After', 'O servidor sabe quando estará pronto'],
              ['Dentro do prazo total (deadline)', 'Retry não pode estourar o timeout de quem chamou'],
            ],
            highlightCols: [0],
          },
        },
        {
          title: 'Sua vez: ler o retry',
          kind: 'pratica',
          body: [
            'A função ao lado reúne tudo: limite de tentativas, só erros transitórios, jitter e teto na espera. Repare que, na última tentativa, ela desiste e deixa o erro subir.',
            'Qual destes erros ela **não** deve retentar?',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `async function comRetry(fn, max = 4) {
  let espera = 200;
  for (let t = 1; t <= max; t++) {
    try {
      return await fn();
    } catch (e) {
      if (t === max || !transitorio(e)) throw e;
      await dormir(Math.random() * espera);
      espera = Math.min(espera * 2, 5000);
    }
  }
}`,
              python: `def com_retry(fn, max_tentativas=4):
    espera = 200
    for t in range(1, max_tentativas + 1):
        try:
            return fn()
        except Exception as e:
            if t == max_tentativas or not transitorio(e):
                raise
            time.sleep(random.random() * espera / 1000)
            espera = min(espera * 2, 5000)`,
              java: `<T> T comRetry(Callable<T> fn, int max) throws Exception {
    long espera = 200;
    for (int t = 1; t <= max; t++) {
        try {
            return fn.call();
        } catch (Exception e) {
            if (t == max || !transitorio(e)) throw e;
            Thread.sleep((long) (Math.random() * espera));
            espera = Math.min(espera * 2, 5000);
        }
    }
    throw new IllegalStateException("max precisa ser >= 1");
}`,
              csharp: `async Task<T> ComRetryAsync<T>(Func<Task<T>> fn, int max = 4)
{
    int espera = 200;
    for (int t = 1; t <= max; t++)
    {
        try
        {
            return await fn();
        }
        catch (Exception e)
        {
            if (t == max || !Transitorio(e)) throw;
            await Task.Delay((int)(Random.Shared.NextDouble() * espera));
            espera = Math.Min(espera * 2, 5000);
        }
    }
    throw new InvalidOperationException("max precisa ser >= 1");
}`,
            },
            highlight: { javascript: [7, 8, 9], python: [7, 8, 9, 10], java: [7, 8, 9], csharp: [13, 14, 15] },
            vars: [
              { name: 'max', value: '4' },
              { name: 'espera', value: '200 → 400 → 800', changed: true },
            ],
          },
          check: {
            type: 'mcq',
            prompt: 'Qual destes erros **não** deve ser retentado?',
            options: [
              'Timeout de leitura',
              '503 Service Unavailable',
              '400 Bad Request: "CEP inválido"',
              '429 com Retry-After: 2',
            ],
            answer: 2,
            explanation:
              'Um CEP inválido continua inválido na segunda, na terceira e na centésima tentativa. Os outros três indicam condições passageiras (lentidão, indisponibilidade momentânea, limite de taxa).',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Retry resolve falhas passageiras, mas **multiplica a carga**: com 3 retries imediatos, 1.000 req/s viram 4.000. Use **backoff exponencial** (200, 400, 800...), **jitter** para desincronizar os clientes, **limite** de tentativas e **teto** de espera.',
            'Só retente o que é transitório. E, antes de retentar uma operação que cobra ou grava, garanta que ela é idempotente.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Retry ingênuo',
              tone: 'coral',
              points: ['Tenta de novo na hora', 'Sem limite de tentativas', 'Retenta qualquer erro', 'Todos voltam juntos'],
            },
            right: {
              title: 'Retry saudável',
              tone: 'green',
              points: ['Backoff exponencial com teto', 'Máximo de 3 a 5 tentativas', 'Só erros transitórios', 'Jitter espalha a carga'],
            },
          },
        },
      ],
    },

    /* ============================ LIÇÃO 3 ============================ */
    {
      id: 'sp-circuit-breaker',
      title: 'Circuit breaker e degradação graciosa',
      minutes: 11,
      level: 'Intermediário',
      summary: 'Parar de chamar quem está doente e oferecer um plano B, em vez de fazer o cliente esperar para ver um erro.',
      objectives: [
        'Descrever os três estados de um circuit breaker e as transições entre eles',
        'Explicar por que falhar rápido protege quem chama e quem é chamado',
        'Desenhar um fallback honesto para cada dependência',
        'Distinguir dependências com fallback de dependências essenciais',
      ],
      steps: [
        {
          title: 'O timeout não basta',
          kind: 'problema',
          body: [
            'Voltando ao frete doente: com timeout de 800 ms o checkout sobrevive. Mas repare no custo. Com 40 pedidos por segundo, são 40 × 0,8 = **32 threads** esperando algo que já se sabe que vai falhar.',
            'Pior: cada cliente espera 800 ms para ver um erro, e o frete, que precisa de sossego para se recuperar, continua levando 40 chamadas por segundo.',
          ],
          visual: breakerFlow({
            activeNodes: ['checkout', 'frete'],
            activeEdges: ['checkout>breaker', 'breaker>frete'],
            packets: [{ edge: 'breaker>frete', label: 'chamada', color: 'coral' }],
            badges: [
              { node: 'checkout', text: '32 threads esperando', tone: 'warn' },
              { node: 'frete', text: 'doente', tone: 'bad' },
            ],
          }),
        },
        {
          title: 'O disjuntor da sua casa',
          kind: 'conceito',
          body: [
            'O disjuntor do quadro de luz desarma quando há sobrecarga, para proteger a instalação. O **circuit breaker** de software faz o mesmo: depois de falhas demais, ele **para de chamar** o serviço e responde na hora.',
            'Ele tem três estados: **fechado** (tudo normal, chamadas passam), **aberto** (chamadas bloqueadas, falha imediata) e **meio-aberto** (deixa passar poucas chamadas de teste).',
          ],
          visual: {
            type: 'flow',
            nodes: [
              { id: 'fechado', label: 'Fechado', kind: 'box', icon: 'shield-check', x: 14, y: 50 },
              { id: 'aberto', label: 'Aberto', kind: 'box', icon: 'triangle-alert', x: 50, y: 22 },
              { id: 'meio', label: 'Meio-aberto', kind: 'box', icon: 'activity', x: 50, y: 78 },
            ],
            edges: [
              { from: 'fechado', to: 'aberto', label: 'falhas demais' },
              { from: 'aberto', to: 'meio', label: 'passou o descanso' },
              { from: 'meio', to: 'fechado', label: 'testes ok' },
            ],
          },
        },
        {
          title: 'Fechado: contando falhas',
          kind: 'exemplo',
          body: [
            'No estado normal, o breaker deixa tudo passar e **conta**. Uma regra comum: abrir quando pelo menos **50% das últimas 20 chamadas** falharem (e só depois de um mínimo de chamadas, para não abrir por azar com 2 pedidos).',
            'Timeouts contam como falha. É por isso que o breaker se apoia no que você aprendeu na lição 1.',
          ],
          visual: breakerFlow({
            activeNodes: ['checkout', 'breaker', 'frete'],
            activeEdges: ['checkout>breaker', 'breaker>frete'],
            packets: [{ edge: 'breaker>frete', label: 'chamada', color: 'green' }],
            badges: [
              { node: 'breaker', text: 'FECHADO', tone: 'ok' },
              { node: 'frete', text: '6 falhas em 20', tone: 'warn' },
            ],
          }),
        },
        {
          title: 'Aberto: falhar rápido',
          kind: 'exemplo',
          body: [
            'Quando o limite estoura, o breaker **abre**. As próximas chamadas nem saem do checkout: voltam na hora com erro (ou com um plano B). Nenhuma thread fica esperando, e o frete ganha folga para se recuperar.',
            'Por exemplo, ele fica aberto por 30 segundos.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'Falhar rápido é um favor para os dois lados: quem chama não desperdiça threads, e quem foi chamado para de receber tráfego que não consegue atender.',
          },
          visual: breakerFlow({
            activeNodes: ['checkout', 'breaker', 'fallback'],
            activeEdges: ['checkout>breaker', 'breaker>fallback'],
            packets: [{ edge: 'breaker>fallback', label: 'plano B', color: 'violet' }],
            badges: [
              { node: 'breaker', text: 'ABERTO', tone: 'bad' },
              { node: 'frete', text: 'descansando', tone: 'info' },
              { node: 'checkout', text: '0 threads presas', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'Meio-aberto: testar a água',
          kind: 'exemplo',
          body: [
            'Passados os 30 s, o breaker não volta a tudo de uma vez (seria uma enxurrada em cima de um serviço frágil). Ele entra em **meio-aberto** e deixa passar só algumas chamadas de teste, por exemplo 3.',
            'Se os testes funcionam, ele **fecha**. Se algum falha, **abre de novo** e recomeça a contagem do descanso.',
          ],
          visual: breakerFlow({
            activeNodes: ['breaker', 'frete'],
            activeEdges: ['breaker>frete'],
            packets: [{ edge: 'breaker>frete', label: 'teste 1 de 3', color: 'orange' }],
            badges: [
              { node: 'breaker', text: 'MEIO-ABERTO', tone: 'warn' },
              { node: 'frete', text: 'testando', tone: 'info' },
            ],
          }),
        },
        {
          title: 'Degradação graciosa',
          kind: 'conceito',
          body: [
            'Abrir o breaker só ajuda de verdade se houver um **plano B**. A ideia é **degradar** o serviço (entregar algo menos perfeito) em vez de **quebrá-lo**. No frete: mostrar um valor estimado por região, avisando que o cálculo exato será confirmado depois.',
            'O plano B precisa ser **honesto**. Mostrar "frete grátis" porque o serviço caiu é mentir e dar prejuízo.',
          ],
          callout: {
            label: 'REPARE',
            text: 'Nem toda dependência tem plano B. Pagamento é essencial: o plano B é dizer com clareza que não deu e oferecer tentar de novo, nunca fingir que cobrou.',
          },
          visual: {
            type: 'table',
            columns: ['Dependência', 'Se cair', 'Plano B'],
            rows: [
              ['Frete', 'sem prazo e valor', 'tabela por região em cache, marcada como "estimado"'],
              ['Recomendações', 'prateleira vazia', 'lista dos mais vendidos em cache'],
              ['Avaliações', 'sem estrelas', 'esconder o bloco'],
              ['Pagamento', 'sem cobrança', 'sem plano B: erro claro e nova tentativa'],
            ],
            highlightRows: [0],
          },
        },
        {
          title: 'Sua vez: ler o código',
          kind: 'pratica',
          body: [
            'A função ao lado junta as peças: se o breaker está aberto, vai direto ao plano B; se está fechado, chama o frete e registra sucesso ou falha. Quando a chamada falha, ela também cai no plano B.',
            'Pense no que isso muda para o cliente e para o frete.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `async function chamarFrete(cep) {
  if (breaker.aberto()) return freteEstimado(cep);
  try {
    const r = await frete.calcular(cep);
    breaker.sucesso();
    return r;
  } catch (e) {
    breaker.falha();
    return freteEstimado(cep);
  }
}`,
              python: `def chamar_frete(cep):
    if breaker.aberto():
        return frete_estimado(cep)
    try:
        r = frete.calcular(cep)
        breaker.sucesso()
        return r
    except Exception:
        breaker.falha()
        return frete_estimado(cep)`,
              java: `double chamarFrete(String cep) {
    if (breaker.aberto()) return freteEstimado(cep);
    try {
        double r = frete.calcular(cep);
        breaker.sucesso();
        return r;
    } catch (Exception e) {
        breaker.falha();
        return freteEstimado(cep);
    }
}`,
              csharp: `async Task<decimal> ChamarFreteAsync(string cep)
{
    if (breaker.Aberto()) return FreteEstimado(cep);
    try
    {
        var r = await frete.CalcularAsync(cep);
        breaker.Sucesso();
        return r;
    }
    catch (Exception)
    {
        breaker.Falha();
        return FreteEstimado(cep);
    }
}`,
            },
            highlight: { javascript: [2, 9], python: [2, 3, 10], java: [2, 9], csharp: [3, 14] },
            note: 'Aberto ou com falha: o cliente recebe o frete estimado.',
          },
          check: {
            type: 'mcq',
            prompt: 'Com o breaker **aberto**, qual é o principal ganho?',
            options: [
              'O frete responde mais rápido porque recebe mais chamadas',
              'Nenhuma thread fica presa e o frete doente ganha folga para se recuperar',
              'O cliente passa a receber sempre o valor exato do frete',
              'O breaker corrige o bug que deixou o frete lento',
            ],
            answer: 1,
            explanation:
              'A chamada nem sai, então não segura thread e não pressiona o serviço doente. O valor passa a ser estimado (não exato) e o breaker não conserta nada: ele só dá tempo e espaço para quem consertar.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'O **circuit breaker** conta falhas (fechado), para de chamar quando passam do limite (aberto) e testa aos poucos a volta do serviço (meio-aberto). Ele combina com timeouts, que alimentam a contagem.',
            '**Degradação graciosa** é o plano B honesto: um valor estimado, uma lista em cache, um bloco escondido. Para dependências essenciais, como pagamento, o plano B é um erro claro, nunca uma mentira.',
          ],
          visual: breakerFlow({
            activeNodes: ['checkout', 'breaker', 'fallback'],
            activeEdges: ['checkout>breaker', 'breaker>fallback'],
            badges: [{ node: 'breaker', text: 'ABERTO', tone: 'bad' }],
          }),
        },
      ],
    },

    /* ============================ LIÇÃO 4 ============================ */
    {
      id: 'sp-idempotencia',
      title: 'Idempotência: repetir sem duplicar',
      minutes: 11,
      level: 'Avançado',
      summary: 'Por que retry em pagamento pode cobrar duas vezes e como a chave de idempotência garante um único efeito.',
      objectives: [
        'Explicar por que um timeout é ambíguo: a operação pode ter acontecido ou não',
        'Definir idempotência e classificar operações',
        'Implementar uma chave de idempotência no servidor',
        'Evitar as armadilhas: concorrência, corpo diferente e chave nova por tentativa',
      ],
      steps: [
        {
          title: 'Cobrado duas vezes',
          kind: 'problema',
          body: [
            'Uma cliente reclama: "paguei R$ 89,90 uma vez e o cartão mostra duas cobranças". Os logs mostram o que aconteceu, e **ninguém errou** no sentido óbvio.',
            'O app mandou o pagamento, o servidor cobrou, mas a **resposta se perdeu** no caminho. O app, bem comportado, retentou e a segunda requisição cobrou de novo.',
          ],
          visual: {
            type: 'logs',
            lines: [
              { ts: '19:42:10.100', level: 'INFO', msg: 'POST /pagamentos', fields: { pedido: '8841', valor: '89.90', tentativa: '1' } },
              { ts: '19:42:10.320', level: 'INFO', msg: 'gateway cobrou', fields: { cobranca: 'ch_001' } },
              { ts: '19:42:12.100', level: 'WARN', msg: 'app sem resposta (timeout)', fields: { pedido: '8841' } },
              { ts: '19:42:12.400', level: 'INFO', msg: 'POST /pagamentos', fields: { pedido: '8841', valor: '89.90', tentativa: '2' } },
              { ts: '19:42:12.650', level: 'ERROR', msg: 'gateway cobrou de novo', fields: { cobranca: 'ch_002' }, highlight: true },
            ],
          },
        },
        {
          title: 'A pergunta sem resposta',
          kind: 'conceito',
          body: [
            'Quando acontece um timeout, o app **não sabe** o que houve: o pedido nem chegou? Chegou e falhou? Foi cobrado e só a resposta se perdeu? Os três casos parecem iguais para quem esperou.',
            'Se não retentar, a cliente pode ficar sem pagar. Se retentar, pode pagar duas vezes. Retry e pagamento só convivem se a operação for **idempotente**.',
          ],
          visual: pagamentoFlow({
            activeNodes: ['app', 'api', 'gateway'],
            activeEdges: ['app>api', 'api>gateway'],
            packets: [{ edge: 'api>gateway', label: 'cobra R$ 89,90', color: 'orange' }],
            badges: [
              { node: 'app', text: 'sem resposta: e agora?', tone: 'warn' },
              { node: 'gateway', text: 'cobrou', tone: 'bad' },
            ],
          }),
        },
        {
          title: 'O que é idempotência',
          kind: 'conceito',
          body: [
            'Uma operação é **idempotente** quando executá-la uma vez ou dez vezes deixa o sistema no **mesmo estado**. "Definir o endereço como Rua A" é idempotente; "somar R$ 10 ao saldo" não.',
            'Em HTTP, `GET`, `PUT` e `DELETE` são idempotentes por definição. O `POST`, que cria coisas e dispara cobranças, **não é**, a menos que você o construa assim.',
          ],
          visual: {
            type: 'table',
            columns: ['Operação', 'Repetida 3 vezes', 'Idempotente?'],
            rows: [
              ['Definir endereço como "Rua A"', 'endereço: Rua A', 'Sim'],
              ['Cancelar o pedido 8841', 'pedido cancelado', 'Sim'],
              ['Somar R$ 10 ao saldo', 'saldo + R$ 30', 'Não'],
              ['POST /pagamentos (R$ 89,90)', 'três cobranças', 'Não (por padrão)'],
            ],
            highlightRows: [2, 3],
          },
        },
        {
          title: 'A chave de idempotência',
          kind: 'conceito',
          body: [
            'A solução padrão: o **cliente** gera um identificador único para a intenção ("pagar o pedido 8841"), por exemplo um UUID, e o manda em todas as tentativas no cabeçalho `Idempotency-Key`.',
            'O servidor guarda cada chave com o resultado. Chegou uma chave que ele já viu? **Devolve o resultado guardado**, sem cobrar de novo.',
          ],
          callout: {
            label: 'IDEIA-CHAVE',
            text: 'A chave identifica a intenção do usuário, não a tentativa. Todas as tentativas do mesmo pagamento levam a mesma chave.',
          },
          visual: pagamentoFlow({
            activeNodes: ['app', 'api', 'chaves'],
            activeEdges: ['app>api', 'api>chaves'],
            packets: [{ edge: 'app>api', label: 'chave 7f3a', color: 'violet' }],
            badges: [
              { node: 'app', text: 'chave = 7f3a', tone: 'info' },
              { node: 'chaves', text: '7f3a: já cobrado', tone: 'ok' },
              { node: 'gateway', text: '1 cobrança', tone: 'ok' },
            ],
          }),
        },
        {
          title: 'No servidor',
          kind: 'exemplo',
          body: [
            'O esqueleto é pequeno: procurar a chave, devolver o guardado se existir, senão fazer o trabalho e guardar. O guardado inclui a resposta que o cliente já deveria ter recebido.',
            'Mas há um buraco: se **duas requisições com a mesma chave chegarem ao mesmo tempo**, as duas podem passar pela linha {{js=3 | py=3 | java=3 | cs=4}} antes de qualquer uma gravar. Na prática, a chave deve ser **reservada** antes de cobrar, com uma restrição de unicidade no banco.',
          ],
          visual: {
            type: 'code',
            code: {
              javascript: `async function pagar(req) {
  const chave = req.header('Idempotency-Key');
  const salvo = await chaves.buscar(chave);
  if (salvo) return salvo.resposta;   // repetição

  const r = await gateway.cobrar(req.valor);
  await chaves.guardar(chave, r);
  return r;
}`,
              python: `def pagar(req):
    chave = req.header("Idempotency-Key")
    salvo = chaves.buscar(chave)
    if salvo:
        return salvo.resposta   # repetição

    r = gateway.cobrar(req.valor)
    chaves.guardar(chave, r)
    return r`,
              java: `String pagar(Req req) {
    String chave = req.header("Idempotency-Key");
    String salvo = chaves.buscar(chave);
    if (salvo != null) return salvo;   // repetição

    String r = gateway.cobrar(req.valor());
    chaves.guardar(chave, r);
    return r;
}`,
              csharp: `async Task<string> PagarAsync(Req req)
{
    var chave = req.Header("Idempotency-Key");
    var salvo = await chaves.BuscarAsync(chave);
    if (salvo != null) return salvo;   // repetição

    var r = await gateway.CobrarAsync(req.Valor);
    await chaves.GuardarAsync(chave, r);
    return r;
}`,
            },
            highlight: { javascript: [3, 4], python: [3, 4, 5], java: [3, 4], csharp: [4, 5] },
            note: 'Em produção: reservar a chave (UNIQUE) antes de cobrar.',
          },
        },
        {
          title: 'Armadilhas',
          kind: 'conceito',
          body: [
            'Idempotência é fácil de errar nos detalhes. Os erros mais comuns aparecem na tabela: eles acontecem nos clientes e nos servidores de equipes experientes.',
            'Um bom teste: derrube a rede de propósito no meio de um pagamento de teste e veja se o app consegue repetir sem duplicar.',
          ],
          visual: {
            type: 'table',
            columns: ['Armadilha', 'Como evitar'],
            rows: [
              ['Duas requisições simultâneas, mesma chave', 'Reservar a chave com UNIQUE; a segunda espera ou recebe "em andamento"'],
              ['Mesma chave, valor diferente', 'Rejeitar (422): é um erro do cliente, não uma repetição'],
              ['Chave nova a cada tentativa', 'Gerar uma vez e reutilizar; quebra toda a proteção'],
              ['Guardar a chave para sempre', 'Expirar depois de um prazo (ex.: 24 h)'],
            ],
            highlightRows: [2],
          },
        },
        {
          title: 'Sua vez: repetir sem duplicar',
          kind: 'pratica',
          body: [
            'O app reenviou o pagamento, com a **mesma chave** e o mesmo valor, depois do timeout. O servidor já tinha processado a primeira requisição.',
            'O que ele deve responder?',
          ],
          visual: pagamentoFlow({
            activeNodes: ['app', 'api', 'chaves'],
            activeEdges: ['app>api', 'api>chaves'],
            packets: [{ edge: 'app>api', label: 'chave 7f3a (de novo)', color: 'violet' }],
            badges: [{ node: 'chaves', text: '7f3a: visto', tone: 'ok' }],
          }),
          check: {
            type: 'mcq',
            prompt: 'A chave `7f3a` já foi processada e chega de novo com o mesmo valor. O servidor deve:',
            options: [
              'Cobrar de novo, para garantir que o dinheiro entrou',
              'Devolver o erro 500, porque a chave já existe',
              'Devolver a resposta guardada da primeira vez, sem cobrar',
              'Ignorar a requisição e não responder',
            ],
            answer: 2,
            explanation:
              'O objetivo é que o cliente consiga repetir quantas vezes for preciso e receba o mesmo resultado, com um único efeito. Cobrar de novo duplica, 500 e silêncio deixam o cliente na mesma dúvida inicial.',
          },
        },
        {
          title: 'Resumo',
          kind: 'resumo',
          body: [
            'Timeout é **ambíguo**: a operação pode ter acontecido. Por isso, retry em operação que cobra, envia ou grava exige **idempotência**.',
            'O cliente gera **uma chave por intenção** e a reutiliza em todas as tentativas; o servidor guarda chave e resultado (reservando a chave antes de agir) e devolve o resultado guardado nas repetições. Na próxima fase: planejar a carga para esses sistemas aguentarem o tráfego real.',
          ],
          visual: {
            type: 'compare',
            left: {
              title: 'Sem chave',
              tone: 'coral',
              points: ['Timeout, retry, 2 cobranças', 'Cliente no prejuízo', 'Suporte e estorno manual'],
            },
            right: {
              title: 'Com chave',
              tone: 'green',
              points: ['Timeout, retry, 1 cobrança', 'Resposta guardada devolvida', 'Operação segura de repetir'],
            },
          },
        },
      ],
    },
  ],

  /* ============================ DESAFIO ============================ */
  challenge: {
    title: 'Desafio: resiliência',
    intro:
      'Dez questões sobre timeouts, retries, circuit breakers e idempotência. Acerte 70% ou mais para seguir para o planejamento de carga.',
    passPercent: 70,
    questions: [
      {
        type: 'mcq',
        prompt:
          'O serviço de frete travou e o checkout, que o chama **sem timeout**, ficou fora do ar para todos os clientes. Qual é o mecanismo principal dessa queda?',
        options: [
          'As chamadas presas ocupam todas as threads do checkout, que não atende mais ninguém',
          'O frete envia vírus para o checkout',
          'O banco de dados do checkout apaga os pedidos',
          'O navegador do cliente bloqueia o site depois do primeiro erro',
        ],
        answer: 0,
        explanation:
          'Cada chamada sem limite segura uma thread por tempo indeterminado. Quando o pool acaba, até requisições que nem usam o frete ficam na fila. O timeout contém o estrago ao limitar quanto cada thread pode ficar presa.',
      },
      {
        type: 'numeric',
        prompt:
          'Um serviço tem pool de **120 threads** e recebe **30 requisições por segundo**. A dependência travou e nenhuma thread é liberada. Em quantos segundos o pool fica totalmente ocupado?',
        answer: 4,
        unit: 's',
        explanation: 'Cada segundo ocupa 30 threads novas. O pool enche quando 120 ÷ 30 = 4 segundos.',
      },
      {
        type: 'bugline',
        prompt: 'Este cliente chama o serviço de estoque e pode derrubar quem o usa se o estoque travar. Em qual linha está o problema?',
        code: {
          javascript: `async function consultarEstoque(sku) {
  const url = ESTOQUE_URL + '/itens/' + sku;
  const r = await fetch(url);
  if (!r.ok) throw new Error('estoque indisponivel');
  return r.json();
}`,
          python: `def consultar_estoque(sku):
    url = ESTOQUE_URL + "/itens/" + sku
    r = requests.get(url)
    if not r.ok:
        raise RuntimeError("estoque indisponivel")
    return r.json()`,
          java: `String consultarEstoque(String sku) throws Exception {
    String url = ESTOQUE_URL + "/itens/" + sku;
    HttpResponse<String> r = cliente.send(HttpRequest.newBuilder(URI.create(url)).build(), BodyHandlers.ofString());
    if (r.statusCode() >= 400) throw new IllegalStateException("estoque indisponivel");
    return r.body();
}`,
          csharp: `async Task<string> ConsultarEstoqueAsync(string sku)
{
    var url = ESTOQUE_URL + "/itens/" + sku;
    var r = await cliente.GetAsync(url);
    if (!r.IsSuccessStatusCode) throw new InvalidOperationException("estoque indisponivel");
    return await r.Content.ReadAsStringAsync();
}`,
        },
        answer: { javascript: 3, python: 3, java: 3, csharp: 4 },
        explanation:
          'A linha {{js=3 | py=3 | java=3 | cs=4}} faz {{js=`fetch` | py=`requests.get` | java=`send` | cs=`GetAsync`}} sem nenhum limite de espera: se o estoque travar, a thread fica presa indefinidamente. A correção é passar {{js=`signal: AbortSignal.timeout(...)` | py=`timeout=...` | java=`.timeout(Duration...)` no pedido | cs=um `CancellationToken` com tempo limite}} com um valor derivado do p99.',
      },
      {
        type: 'numeric',
        prompt:
          'Backoff exponencial com **base de 200 ms** (a 1ª retentativa espera 200 ms), **dobrando** a cada retentativa e com **teto de 2.000 ms**. Qual é a espera da **5ª retentativa**?',
        answer: 2000,
        unit: 'ms',
        explanation:
          'Sem teto: 200, 400, 800, 1600, 3200. A 5ª daria 200 × 2^4 = 3200 ms, mas o teto limita a 2000 ms: min(3200, 2000) = 2000.',
      },
      {
        type: 'multi',
        prompt: 'Marque **todas** as práticas corretas num retry saudável.',
        options: [
          'Aplicar jitter para os clientes não voltarem todos juntos',
          'Retentar erros 400 Bad Request até funcionar',
          'Retentar apenas erros transitórios, como timeout e 503',
          'Limitar o número de tentativas',
        ],
        answers: [0, 2, 3],
        explanation:
          'Jitter desincroniza os clientes, só erros transitórios fazem sentido de repetir e o limite evita tempestade. Um 400 indica requisição inválida: repetir só gasta recursos, o resultado será o mesmo.',
      },
      {
        type: 'output',
        prompt: 'Qual valor este código escreve?',
        code: {
          javascript: `let espera = 100;
let total = 0;
for (let i = 1; i <= 4; i++) {
  total += espera;
  espera = Math.min(espera * 2, 300);
}
console.log(total);`,
          python: `espera = 100
total = 0
for i in range(1, 5):
    total += espera
    espera = min(espera * 2, 300)
print(total)`,
          java: `int espera = 100;
int total = 0;
for (int i = 1; i <= 4; i++) {
    total += espera;
    espera = Math.min(espera * 2, 300);
}
System.out.println(total);`,
          csharp: `int espera = 100;
int total = 0;
for (int i = 1; i <= 4; i++)
{
    total += espera;
    espera = Math.Min(espera * 2, 300);
}
Console.WriteLine(total);`,
        },
        answer: '900',
        explanation:
          'Iteração 1: soma 100 (espera vira 200). Iteração 2: soma 200 (vira 300). Iteração 3: soma 300 (continua 300 por causa do teto). Iteração 4: soma 300. Total: 100 + 200 + 300 + 300 = 900.',
      },
      {
        type: 'numeric',
        prompt:
          'O serviço de pagamentos recebe **500 pedidos por segundo**. Ele começa a falhar e cada cliente faz a tentativa original mais **3 retries imediatos**, todos falhando. Quantas requisições por segundo o serviço passa a receber?',
        answer: 2000,
        unit: 'req/s',
        explanation: 'Cada pedido vira 1 + 3 = 4 chamadas: 500 × 4 = 2.000 req/s. É a tempestade de retries: a carga quadruplica quando o serviço está mais fraco.',
      },
      {
        type: 'order',
        prompt: 'Coloque na ordem o ciclo de vida de um circuit breaker diante de um serviço que falha e depois se recupera.',
        items: [
          'Fechado: as chamadas passam e as falhas são contadas',
          'A taxa de falhas passa do limite e o breaker abre',
          'Aberto: as chamadas falham rápido ou vão para o plano B',
          'Passado o descanso, vai a meio-aberto e deixa passar poucos testes',
          'Os testes funcionam e o breaker fecha',
        ],
        explanation:
          'O breaker só abre depois de contar falhas no estado fechado. Aberto, não chama o serviço. Depois do descanso, testa com poucas chamadas (meio-aberto) e só então volta a fechar, para não derrubar de novo um serviço que mal se recuperou.',
      },
      {
        type: 'mcq',
        prompt:
          'O app envia `POST /pagamentos` com `Idempotency-Key: 7f3a` e valor R$ 80. Depois de um timeout, reenvia a **mesma chave**, mas agora com valor **R$ 800** (houve um bug no app). O que o servidor deve fazer?',
        options: [
          'Cobrar R$ 800, porque é a requisição mais recente',
          'Cobrar R$ 80 e ignorar o novo valor sem avisar',
          'Cobrar os dois valores',
          'Rejeitar com erro (por exemplo, 422), pois a mesma chave não pode ter conteúdo diferente',
        ],
        answer: 3,
        explanation:
          'A chave identifica uma intenção única. Se o corpo mudou, não é uma repetição e sim um erro do cliente. Devolver a resposta antiga sem avisar esconderia o bug; cobrar de novo violaria a garantia de um único efeito.',
      },
      {
        type: 'bugline',
        prompt: 'O app tenta o pagamento até 3 vezes com uma chave de idempotência. Em qual linha está o bug que anula a proteção?',
        code: {
          javascript: `async function pagarComRetry(pedido) {
  for (let t = 1; t <= 3; t++) {
    const chave = crypto.randomUUID();
    try {
      return await post('/pagamentos', pedido, { 'Idempotency-Key': chave });
    } catch (e) {
      await dormir(200 * t);
    }
  }
}`,
          python: `async def pagar_com_retry(pedido):
    for t in range(1, 4):
        chave = str(uuid.uuid4())
        try:
            return await post("/pagamentos", pedido, {"Idempotency-Key": chave})
        except Exception:
            await dormir(200 * t)`,
          java: `String pagarComRetry(Pedido pedido) throws Exception {
    for (int t = 1; t <= 3; t++) {
        String chave = UUID.randomUUID().toString();
        try {
            return post("/pagamentos", pedido, Map.of("Idempotency-Key", chave));
        } catch (Exception e) {
            Thread.sleep(200L * t);
        }
    }
    return null;
}`,
          csharp: `async Task<string?> PagarComRetryAsync(Pedido pedido)
{
    for (int t = 1; t <= 3; t++)
    {
        var chave = Guid.NewGuid().ToString();
        try
        {
            return await PostAsync("/pagamentos", pedido, new() { ["Idempotency-Key"] = chave });
        }
        catch (Exception)
        {
            await Task.Delay(200 * t);
        }
    }
    return null;
}`,
        },
        answer: { javascript: 3, python: 3, java: 3, csharp: 5 },
        explanation:
          'A linha {{js=3 | py=3 | java=3 | cs=5}} gera uma chave **nova a cada tentativa**. Para o servidor, cada tentativa vira uma intenção diferente e ele cobra três vezes. A chave deve ser gerada **uma vez**, antes do `for`, e reutilizada em todas as tentativas.',
      },
    ],
  },
};
