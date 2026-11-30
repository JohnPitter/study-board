import type { AiMission, MissionParams } from '../types';

/*
 * MISSÃO COM IA — System Design: "Rastreamento de entregas ao vivo".
 * Missão SEM código: o resultado verificado são números de capacidade (com tolerância
 * de estimativa) e escolhas estruturais. Modelo de referência para as missões sem código.
 * Convenções da trilha (f1, "Contas de guardanapo"): 86.400 s/dia, unidades decimais,
 * dimensionar pelo pico, servidores = pico ÷ capacidade arredondado para cima + 1.
 */

const n = (p: MissionParams, k: string) => p[k] as number;
const fmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
/** Número como o aluno digitaria (vírgula decimal, sem milhar): nunca ambíguo para o parser. */
const typed = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');

export const mission: AiMission = {
  id: 'system-design-missao',
  title: 'Missão com IA: rastreamento de entregas ao vivo',
  summary: 'Dimensione com a IA o rastreamento ao vivo de um app de entregas — escritas, leituras, armazenamento e servidores — e ache os erros de estimativa dela.',
  minutes: 45,
  passPercent: 70,

  params: {
    generate: (rng) => {
      const pico = rng.pick([20000, 30000, 40000, 60000, 80000]);
      const intervalo = rng.pick([2, 4, 5, 10]);
      const consulta = rng.pick([4, 5, 10]);
      const media = rng.pick([20, 25, 50]);
      const payload = rng.pick([200, 250, 400, 500]);
      const retencao = rng.pick([30, 60, 90]);
      const capacidade = rng.pick([1500, 2000, 2500, 4000]);
      const escritas = pico / intervalo;
      const leituras = pico / consulta;
      const gbDia = (escritas * (media / 100) * 86400 * payload) / 1e9;
      const tbTotal = (gbDia * retencao * 3) / 1000;
      const servidores = Math.ceil(escritas / capacidade) + 1;
      const aiDiaGB = (escritas * 86400 * payload) / 1e9;
      const regiao = rng.pick(['Portugal', 'México', 'Argentina', 'Chile']);
      return {
        pico, picoMil: pico / 1000, intervalo, consulta, media, payload, retencao, capacidade,
        escritas, leituras, gbDia, tbTotal, servidores,
        // Números da "resposta de IA" plantada (errados de propósito).
        aiEscritas: pico * intervalo,
        aiDiaGB,
        aiTotalTB: (aiDiaGB * retencao) / 1000,
        // Curvas.
        pico10: pico * 10,
        regiao,
        regiaoPct: rng.pick([10, 20, 25]),
      };
    },
    shown: [
      { key: 'pico', label: 'Entregadores online no pico', format: '{pico|n}' },
      { key: 'intervalo', label: 'Intervalo entre pings', format: '{intervalo} s' },
      { key: 'media', label: 'Tráfego médio do dia', format: '{media}% do pico' },
      { key: 'consulta', label: 'Cliente consulta a cada', format: '{consulta} s' },
      { key: 'payload', label: 'Tamanho de cada ping', format: '{payload} bytes' },
      { key: 'retencao', label: 'Retenção do histórico', format: '{retencao} dias · 3 cópias' },
      { key: 'capacidade', label: 'Capacidade por servidor', format: '{capacidade|n} escritas/s' },
    ],
  },

  brief: [
    'Você vai dimensionar o **rastreamento ao vivo** de um app de entregas: cada entregador online manda a sua posição (um “ping”) de tempos em tempos, e o cliente acompanha o pedido no mapa.',
    '**Tráfego:** no pico há {pico|n} entregadores online, cada um mandando 1 ping a cada {intervalo} s. Ao longo do dia, o tráfego médio é {media}% do pico. Cada cliente que acompanha um pedido consulta a posição a cada {consulta} s (conte 1 cliente por entregador online no pico).',
    '**Dados:** cada ping tem {payload} bytes e fica guardado por {retencao} dias, em 3 cópias (réplicas). Use 86.400 s por dia e unidades decimais (1 GB = 10⁹ bytes; 1 TB = 1.000 GB).',
    '**Ingestão:** cada servidor de ingestão aguenta {capacidade|n} escritas/s. Dimensione pelo pico, com 1 servidor de reserva (N+1).',
    '**Critério de aceite:** o cliente vê a posição com no máximo alguns segundos de atraso, e o histórico de {retencao} dias fica disponível para suporte e auditoria.',
  ],
  deliverable: 'Escritas e leituras por segundo no pico, armazenamento por dia e total, servidores de ingestão e os componentes obrigatórios do desenho — com as contas. O app confere com tolerância de estimativa.',

  plan: {
    intro: 'Antes de abrir a IA, defina o que você vai entregar, quais números entram em cada conta e em que ordem estimar. É isso que você vai cobrar dela.',
    questions: (p) => [
      {
        type: 'mcq',
        prompt: 'O que você precisa entregar no fim desta missão?',
        options: [
          'Números de capacidade com as contas, mais as escolhas estruturais que eles forçam',
          'O código do serviço de rastreamento funcionando',
          'Um diagrama bonito com todas as tecnologias que a IA sugerir',
          'A escolha do provedor de nuvem mais barato',
        ],
        answer: 0,
        explanation: 'System design começa pelos números: eles dizem o que é obrigatório (fila, cache, particionamento) e o que é exagero. Código e marca de nuvem vêm depois.',
      },
      {
        type: 'multi',
        prompt: 'Quais dados da missão entram na conta do **armazenamento total**?',
        options: [
          'Entregadores no pico e intervalo entre pings',
          'Tráfego médio do dia (% do pico)',
          'Tamanho de cada ping',
          'Dias de retenção e número de cópias',
          'Intervalo de consulta do cliente',
          'Capacidade de um servidor de ingestão',
        ],
        answers: [0, 1, 2, 3],
        explanation: 'Armazenamento = escritas/s médias × 86.400 × tamanho × dias × cópias. As consultas do cliente são leituras (não gravam nada) e a capacidade do servidor só dimensiona a ingestão.',
      },
      {
        type: 'mcq',
        prompt: `Com ${fmt(n(p, 'pico'))} entregadores online e 1 ping a cada ${n(p, 'intervalo')} s, como se calcula o número de **escritas por segundo** no pico?`,
        options: ['Entregadores ÷ intervalo', 'Entregadores × intervalo', 'Entregadores × 86.400', 'Entregadores ÷ 86.400'],
        answer: 0,
        explanation: `Cada entregador gera 1/${n(p, 'intervalo')} ping por segundo; somando todos: entregadores ÷ intervalo. Multiplicar inflaria a conta em ${n(p, 'intervalo') ** 2}× — guarde isso para revisar a IA.`,
      },
      {
        type: 'order',
        prompt: 'Coloque a estimativa na ordem.',
        items: [
          'Escritas e leituras por segundo no pico',
          'Escritas médias do dia (% do pico)',
          'Bytes gravados por dia',
          'Total com retenção e cópias',
          'Componentes e servidores que os números exigem',
        ],
        explanation: 'Do tráfego para os dados e dos dados para o desenho. Pular para os componentes antes dos números é como escolher o caminhão antes de saber a carga.',
      },
      {
        type: 'mcq',
        prompt: `Critério de aceite: o cliente consulta a cada ${n(p, 'consulta')} s e precisa ver a posição com poucos segundos de atraso. O que isso exige do desenho?`,
        options: [
          'Ler a posição atual em tempo constante, sem varrer o histórico',
          'Guardar o histórico em 3 cópias',
          'Uma CDN na frente da API de pings',
          'Processar os pings em lote uma vez por hora',
        ],
        answer: 0,
        explanation: 'Com milhares de consultas por segundo, cada leitura precisa ser barata: a última posição de cada entregador fica separada (cache/chave-valor). Lote por hora atrasaria o mapa; CDN não ajuda com dado que muda a cada segundos.',
      },
    ],
  },

  prompt: {
    intro: 'Agora a IA entra. Escreva o pedido: traga os números da sua semente, o critério de aceite e peça para a IA **mostrar as contas e as premissas** e propor alternativas com trade-offs. O app confere se o pedido tem o essencial.',
    placeholder: 'Ex.: Preciso dimensionar o rastreamento ao vivo de entregadores. Premissas: … Quero que você mostre cada conta separando pico e média, e que pergunte se faltar alguma premissa…',
    minChars: 220,
    checks: [
      { label: 'Cita o pico de entregadores ({pico|n})', anyOf: ['{pico}', '{picoMil} mil'] },
      { label: 'Cita o intervalo entre pings ({intervalo} s)', anyOf: ['{intervalo} s', '{intervalo}s', '{intervalo} seg'] },
      { label: 'Cita o tráfego médio ({media}% do pico)', anyOf: ['{media}%', '{media} por cento'] },
      { label: 'Cita o tamanho do ping ({payload} bytes)', anyOf: ['{payload} b', '{payload}b'] },
      { label: 'Cita a retenção ({retencao} dias)', anyOf: ['{retencao} dias', '{retencao} d'] },
      { label: 'Pede para mostrar as contas', anyOf: ['conta', 'calculo', 'passo a passo', 'mostre'] },
      { label: 'Cobra o critério da posição atual (leitura rápida)', anyOf: ['posição atual', 'última posição', 'último ping', 'tempo real', 'ao vivo'] },
    ],
    rubric: [
      { criterion: 'Traz todos os números da sua semente, com unidades' },
      { criterion: 'Separa pico de média e diz qual número entra em cada conta' },
      { criterion: 'Define o critério de aceite da leitura (posição com poucos segundos de atraso)' },
      { criterion: 'Pede para a IA mostrar as contas e as premissas, não só o resultado' },
      { criterion: 'Pede alternativas com trade-offs, em vez de uma tecnologia da moda' },
    ],
  },

  result: {
    kind: 'design',
    intro: 'Entregue os números e as escolhas. As contas usam 86.400 s/dia e unidades decimais; numéricas aceitam uma pequena margem de estimativa.',
    passPercent: 70,
    questions: (p) => [
      {
        type: 'numeric',
        prompt: 'Quantas **escritas (pings) por segundo** no pico?',
        answer: n(p, 'escritas'),
        tolerancePercent: 5,
        unit: 'pings/s',
        explanation: `${fmt(n(p, 'pico'))} ÷ ${n(p, 'intervalo')} s = ${fmt(n(p, 'escritas'))} pings/s.`,
      },
      {
        type: 'numeric',
        prompt: 'Quantas **leituras (consultas de posição) por segundo** no pico?',
        answer: n(p, 'leituras'),
        tolerancePercent: 5,
        unit: 'consultas/s',
        explanation: `${fmt(n(p, 'pico'))} clientes ÷ ${n(p, 'consulta')} s = ${fmt(n(p, 'leituras'))} consultas/s.`,
      },
      {
        type: 'numeric',
        prompt: 'Quantos **GB por dia** são gravados (uma cópia)?',
        answer: n(p, 'gbDia'),
        tolerancePercent: 10,
        unit: 'GB/dia',
        explanation: `Média do dia: ${fmt(n(p, 'escritas'))} × ${n(p, 'media')}% = ${fmt((n(p, 'escritas') * n(p, 'media')) / 100)} pings/s. × 86.400 s × ${n(p, 'payload')} B ≈ ${fmt(n(p, 'gbDia'))} GB/dia. Usar o pico o dia todo superestima em ${fmt(100 / n(p, 'media'))}×.`,
      },
      {
        type: 'numeric',
        prompt: `Qual o **armazenamento total**, com ${n(p, 'retencao')} dias de retenção e 3 cópias?`,
        answer: n(p, 'tbTotal'),
        tolerancePercent: 10,
        unit: 'TB',
        explanation: `${fmt(n(p, 'gbDia'))} GB × ${n(p, 'retencao')} dias × 3 cópias ≈ ${fmt(n(p, 'gbDia') * n(p, 'retencao') * 3)} GB ≈ ${fmt(n(p, 'tbTotal'))} TB.`,
      },
      {
        type: 'numeric',
        prompt: 'Quantos **servidores de ingestão** (pico, com 1 de reserva)?',
        answer: n(p, 'servidores'),
        unit: 'servidores',
        explanation: `${fmt(n(p, 'escritas'))} ÷ ${fmt(n(p, 'capacidade'))} = ${fmt(n(p, 'escritas') / n(p, 'capacidade'))} → arredonda para cima (${n(p, 'servidores') - 1}) + 1 de reserva = ${n(p, 'servidores')}.`,
      },
      {
        type: 'multi',
        prompt: 'Quais componentes são **obrigatórios** para os números e o critério de aceite?',
        options: [
          'Log/fila de ingestão particionado por entregador',
          'Cache chave-valor com a última posição de cada entregador',
          'Expiração automática (TTL) dos pings depois da retenção',
          'Transação distribuída (2PC) entre o ping e o banco de pedidos',
          'Um único banco relacional, com uma tabela para tudo, sem particionar',
          'Reprocessar o histórico inteiro a cada consulta do cliente',
        ],
        answers: [0, 1, 2],
        explanation: 'O log absorve milhares de escritas/s e permite gravar em lote; o cache responde à posição atual em tempo constante; o TTL cumpre a retenção sem job manual. 2PC por ping, banco único sem partição e varrer histórico não aguentam o volume.',
      },
      {
        type: 'mcq',
        prompt: `O cliente consulta a cada ${n(p, 'consulta')} s (${fmt(n(p, 'leituras'))} consultas/s no pico). De onde a API deve ler a **posição atual**?`,
        options: ['Do cache com a última posição de cada entregador', 'Do histórico, buscando o ping mais recente', 'Do banco de pedidos', 'Direto do celular do entregador, a cada consulta'],
        answer: 0,
        explanation: 'A última posição é um valor por entregador, sobrescrito a cada ping: leitura O(1) num chave-valor. Buscar no histórico a cada consulta multiplica o custo pelo tamanho do histórico.',
      },
    ],
    aiAttempt: (p) => [
      { type: 'numeric', text: typed(n(p, 'aiEscritas')) },
      { type: 'numeric', text: typed(n(p, 'leituras')) },
      { type: 'numeric', text: typed(n(p, 'aiDiaGB')) },
      { type: 'numeric', text: typed(n(p, 'aiTotalTB')) },
      { type: 'numeric', text: typed(n(p, 'servidores')) },
      { type: 'multi', choices: [0, 2] },
      { type: 'mcq', choice: 1 },
    ],
  },

  aiAnswer: {
    intro: 'Ótima pergunta! Segue o dimensionamento completo, já pronto para apresentar:',
    lang: 'text',
    lines: [
      'Premissas: {pico|n} entregadores online no pico, 1 ping a cada {intervalo} s, {payload} bytes por ping.',
      'Escritas no pico: {pico|n} × {intervalo} = {aiEscritas|n} pings por segundo.',
      'Leituras no pico: {pico|n} ÷ {consulta} = {leituras|n} consultas por segundo.',
      'Para mostrar a posição atual, a API busca o último ping no histórico do entregador, ordenando por horário a cada consulta.',
      'Armazenamento por dia: {escritas|n} pings/s × 86.400 s × {payload} B ≈ {aiDiaGB|n} GB.',
      'Com {retencao} dias de retenção e 3 réplicas: {aiDiaGB|n} GB × {retencao} ≈ {aiTotalTB|n} TB.',
      'Ingestão: cada ping entra num log particionado pelo id do entregador; consumidores gravam em lote no banco de séries temporais.',
      'O Kafka apaga cada mensagem assim que um consumidor a lê, então o log de ingestão não ocupa disco.',
      'Pings com mais de {retencao} dias expiram por TTL, sem job de limpeza manual.',
      'Servidores de ingestão: {escritas|n} ÷ {capacidade|n}, arredondado para cima, mais 1 de reserva = {servidores} servidores.',
    ],
    errors: [
      {
        line: 2,
        kind: 'estimativa',
        why: 'Multiplicou em vez de dividir: cada entregador manda 1 ping a cada {intervalo} s, então são {pico|n} ÷ {intervalo} = {escritas|n} pings/s. Repare que a própria IA usa {escritas|n} nas linhas 5 e 10 — ela se contradiz.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 2: quantas escritas por segundo no pico, de verdade?',
          options: [`${fmt(n(p, 'escritas'))} pings/s`, `${fmt(n(p, 'aiEscritas'))} pings/s`, `${fmt(n(p, 'pico'))} pings/s`, `${fmt(n(p, 'pico') / 86400)} pings/s`],
          answer: 0,
          explanation: `${fmt(n(p, 'pico'))} ÷ ${n(p, 'intervalo')} = ${fmt(n(p, 'escritas'))}. Dividir por 86.400 seria transformar “por dia” em “por segundo”, o que não é o caso aqui.`,
        }),
      },
      {
        line: 4,
        kind: 'tradeoff',
        why: 'Funciona com poucos usuários, mas ignora o trade-off: são {leituras|n} consultas/s, e cada uma ordenaria o histórico. A última posição deve ficar num cache/chave-valor atualizado a cada ping.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 4: como servir a posição atual?',
          options: [
            'Manter a última posição de cada entregador num cache chave-valor, atualizado a cada ping',
            'Criar um índice por horário e continuar buscando no histórico',
            `Fazer o cliente consultar a cada minuto em vez de a cada ${n(p, 'consulta')} s`,
            'Pedir a posição direto ao celular do entregador a cada consulta',
          ],
          answer: 0,
          explanation: 'Separar “estado atual” de “histórico” é o padrão: leitura O(1) para o mapa, histórico só para suporte e auditoria. Consultar menos fere o critério de aceite.',
        }),
      },
      {
        line: 5,
        kind: 'consistencia',
        why: 'Usou o pico o dia inteiro. O tráfego médio é {media}% do pico: o certo é {escritas|n} × {media}% × 86.400 × {payload} B ≈ {gbDia|n} GB/dia, não {aiDiaGB|n} GB.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 5: qual conta está certa para o armazenamento por dia?',
          options: [
            `${fmt(n(p, 'escritas'))} × ${n(p, 'media')}% × 86.400 s × ${n(p, 'payload')} B ≈ ${fmt(n(p, 'gbDia'))} GB`,
            `${fmt(n(p, 'escritas'))} × 86.400 s × ${n(p, 'payload')} B ≈ ${fmt(n(p, 'aiDiaGB'))} GB`,
            `${fmt(n(p, 'escritas'))} × 3.600 s × ${n(p, 'payload')} B ≈ ${fmt((n(p, 'escritas') * 3600 * n(p, 'payload')) / 1e9)} GB`,
            `${fmt(n(p, 'escritas'))} ÷ 86.400 s × ${n(p, 'payload')} B ≈ ${fmt((n(p, 'escritas') / 86400) * n(p, 'payload'))} B`,
          ],
          answer: 0,
          explanation: 'Pico dimensiona servidores; média dimensiona armazenamento. Um dia tem 86.400 s (3.600 é uma hora).',
        }),
      },
      {
        line: 6,
        kind: 'consistencia',
        why: 'Diz “3 réplicas”, mas a conta não multiplica por 3: o total certo é {gbDia|n} GB × {retencao} × 3 ≈ {tbTotal|n} TB. Afirmação e conta que não batem são um sinal clássico de resposta gerada sem verificação.',
        fix: (p) => {
          const tb = n(p, 'tbTotal');
          return {
            type: 'mcq',
            prompt: `Linha 6: partindo do armazenamento por dia correto (${fmt(n(p, 'gbDia'))} GB), qual é o total?`,
            options: [
              `≈ ${fmt(tb)} TB (× ${n(p, 'retencao')} dias × 3 cópias)`,
              `≈ ${fmt(tb / 3)} TB (só × ${n(p, 'retencao')} dias)`,
              `≈ ${fmt((n(p, 'gbDia') * 3) / 1000)} TB (só × 3 cópias)`,
              `≈ ${fmt(tb * 1000)} TB (sem converter GB em TB)`,
            ],
            answer: 0,
            explanation: 'Armazenamento = por dia × dias × cópias; e 1 TB = 1.000 GB.',
          };
        },
      },
      {
        line: 8,
        kind: 'alucinacao',
        why: 'Alucinação: o Kafka guarda as mensagens em disco pelo período de retenção configurado, mesmo depois de lidas (cada consumidor só avança o seu offset). O log ocupa disco — e isso entra no custo.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 8: o que é verdade sobre o log do Kafka?',
          options: [
            'Guarda as mensagens em disco pelo período de retenção configurado, mesmo depois de lidas',
            'Apaga cada mensagem assim que um consumidor a lê',
            'Guarda tudo só em memória, sem disco',
            'Guarda para sempre, sem como configurar',
          ],
          answer: 0,
          explanation: 'O log é durável e retido por tempo ou tamanho; consumidores leem pelo offset. É justamente isso que permite reprocessar depois de uma falha.',
        }),
      },
    ],
  },

  twists: [
    {
      id: 'trafego-x10',
      title: 'Tráfego ×10',
      text: 'A empresa vai operar em todo o país: o pico de entregadores online fica **10 vezes maior** ({pico10|n}). Intervalos, tamanhos e retenção continuam iguais.',
      questions: (p) => {
        const e10 = n(p, 'escritas') * 10;
        const s10 = Math.ceil(e10 / n(p, 'capacidade')) + 1;
        return [
          {
            type: 'numeric',
            prompt: 'Quantas escritas por segundo no novo pico?',
            answer: e10,
            tolerancePercent: 5,
            unit: 'pings/s',
            explanation: `${fmt(n(p, 'pico10'))} ÷ ${n(p, 'intervalo')} = ${fmt(e10)} pings/s.`,
          },
          {
            type: 'numeric',
            prompt: 'Quantos servidores de ingestão agora (com 1 de reserva)?',
            answer: s10,
            unit: 'servidores',
            explanation: `${fmt(e10)} ÷ ${fmt(n(p, 'capacidade'))} → ${s10 - 1}, + 1 de reserva = ${s10}.`,
          },
          {
            type: 'multi',
            prompt: 'O que precisa crescer junto?',
            options: [
              'Partições do log e servidores de ingestão',
              'Memória do cache com a última posição',
              'Armazenamento total',
              `A regra de expirar depois de ${n(p, 'retencao')} dias`,
              'O tamanho de cada ping',
            ],
            answers: [0, 1, 2],
            explanation: 'Mais entregadores = mais escritas, mais chaves no cache e mais dados. A regra de retenção e o tamanho do ping não mudam.',
          },
          {
            type: 'aberta',
            prompt: 'O que você mudaria primeiro no desenho, e por quê? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Escolhe um gargalo concreto a atacar primeiro, com número', hint: 'Ex.: ingestão passa de X para 10X escritas/s.' },
              { criterion: 'Explica como escalar horizontalmente (partições, mais consumidores, shards do cache)' },
              { criterion: 'Cita um custo ou risco da mudança' },
            ],
            modelAnswer: [
              `Primeiro a ingestão: de ${fmt(n(p, 'escritas'))} para ${fmt(e10)} escritas/s. Aumento as partições do log (pelo id do entregador) e o número de consumidores, e particiono o cache pelo mesmo id. O custo é operar mais máquinas e rebalancear partições — e o armazenamento também cresce 10×, então revisaria a retenção.`,
            ],
            explanation: 'Escala bem quem particiona pela chave certa desde o começo: aqui, o id do entregador.',
          },
        ];
      },
    },
    {
      id: 'residencia-de-dados',
      title: 'Requisito de região',
      text: 'Novo requisito legal: os dados de localização de entregadores de **{regiao}** precisam ficar armazenados em {regiao} (residência de dados). Eles são {regiaoPct}% dos entregadores.',
      questions: (p) => {
        const reg = (n(p, 'escritas') * n(p, 'regiaoPct')) / 100;
        return [
          {
            type: 'numeric',
            prompt: `Quantas escritas por segundo no pico a infraestrutura em ${p.regiao} vai receber?`,
            answer: reg,
            tolerancePercent: 5,
            unit: 'pings/s',
            explanation: `${fmt(n(p, 'escritas'))} × ${n(p, 'regiaoPct')}% = ${fmt(reg)} pings/s.`,
          },
          {
            type: 'mcq',
            prompt: 'Onde fazer a separação por região?',
            options: [
              'Na entrada: rotear cada ping para a região do entregador, com log, cache e banco locais',
              `Gravar tudo no Brasil e copiar para ${p.regiao} de madrugada`,
              'Criptografar os pings e manter tudo no Brasil',
              `Colocar uma CDN em ${p.regiao}`,
            ],
            answer: 0,
            explanation: 'Residência de dados exige que o dado nunca fique fora da região: a separação tem de acontecer na entrada. Copiar depois ou só criptografar não cumpre a regra.',
          },
          {
            type: 'aberta',
            prompt: 'O que quebra no desenho atual e qual o custo dessa mudança? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Aponta o que era global e deixa de poder ser (log, cache ou banco únicos)' },
              { criterion: 'Propõe uma forma de rotear pela região do entregador' },
              { criterion: 'Cita um custo', hint: 'Ex.: operar duas pilhas, relatórios globais mais difíceis.' },
            ],
            modelAnswer: [
              `O log, o cache e o banco eram únicos no Brasil; agora os dados de ${p.regiao} não podem passar por eles. Roteio pela região do entregador já na entrada e subo uma pilha menor em ${p.regiao}. O custo é operar duas pilhas e montar relatórios globais só com dados agregados.`,
            ],
            explanation: 'Requisito legal muda a topologia, não só a configuração: vale descobrir cedo.',
          },
        ];
      },
    },
    {
      id: 'retencao-5-anos',
      title: 'Retenção de 5 anos',
      text: 'O jurídico pediu para guardar o histórico por **5 anos** (1.825 dias) para auditoria. O rastreamento ao vivo continua igual.',
      questions: (p) => {
        const tb5 = (n(p, 'gbDia') * 1825 * 3) / 1000;
        return [
          {
            type: 'numeric',
            prompt: 'Qual o armazenamento total com 5 anos de retenção e 3 cópias?',
            answer: tb5,
            tolerancePercent: 10,
            unit: 'TB',
            explanation: `${fmt(n(p, 'gbDia'))} GB/dia × 1.825 dias × 3 cópias ≈ ${fmt(tb5)} TB (${fmt(1825 / n(p, 'retencao'))}× o de hoje).`,
          },
          {
            type: 'mcq',
            prompt: 'Como manter o custo sob controle?',
            options: [
              'Camadas: dados recentes em armazenamento rápido; o resto compactado em armazenamento barato (objetos), com menos amostras',
              'Aumentar o cache para caber os 5 anos',
              'Passar de 3 para 1 cópia em tudo',
              'Guardar tudo no banco principal e criar mais índices',
            ],
            answer: 0,
            explanation: 'Auditoria raramente lê dado antigo: armazenamento frio e reamostragem (ex.: 1 ponto por minuto) cortam o custo sem perder o requisito. Uma cópia só arrisca perder o que a lei manda guardar.',
          },
          {
            type: 'aberta',
            prompt: 'O que muda no desenho e o que você perguntaria ao jurídico antes? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Separa dado quente (recente) de frio (antigo) com destinos diferentes' },
              { criterion: 'Faz uma pergunta que muda o custo', hint: 'Ex.: precisa de todos os pings ou 1 por minuto basta?' },
              { criterion: 'Cita o número novo (ou a ordem de grandeza) do armazenamento' },
            ],
            modelAnswer: [
              `O armazenamento vai para ≈ ${fmt(tb5)} TB, então separo: ${n(p, 'retencao')} dias no banco de séries e o resto compactado em armazenamento de objetos. Antes, perguntaria ao jurídico se precisa de cada ping ou se 1 ponto por minuto basta — isso pode cortar o volume em mais de 10×.`,
            ],
            explanation: 'Requisito de retenção é requisito de custo: pergunte a granularidade antes de comprar disco.',
          },
        ];
      },
    },
  ],

  teachBack: {
    type: 'aberta',
    prompt: 'Explique para alguém de produto, em 1 ou 2 parágrafos, como você chegou ao tamanho do sistema e o que mais pesa no custo. Use suas palavras.',
    minChars: 250,
    rubric: [
      { criterion: 'Mostra como chegou às escritas por segundo (entregadores ÷ intervalo)' },
      { criterion: 'Diferencia pico (dimensiona servidores) de média (dimensiona armazenamento)' },
      { criterion: 'Aponta retenção × cópias como o que mais pesa no armazenamento' },
      { criterion: 'Justifica guardar a última posição separada do histórico' },
      { criterion: 'Diz uma premissa que, se mudar, muda o desenho' },
    ],
    modelAnswer: [
      'Cada entregador manda um ping a cada poucos segundos; dividindo os entregadores do pico pelo intervalo, chego às escritas por segundo, que dimensionam a ingestão (com um servidor de reserva). Para o disco uso a média do dia, não o pico, e multiplico por segundos do dia, tamanho do ping, dias de retenção e 3 cópias — retenção e cópias são o que mais pesa.',
      'Para o mapa do cliente, a última posição de cada entregador fica num cache separado: ler o histórico a cada consulta seria caro demais. Se o pico crescer 10× ou a retenção virar anos, o desenho muda — por isso deixei as premissas explícitas.',
    ],
    explanation: 'Quem explica as contas e as premissas consegue defender o desenho — e perceber quando a IA errou.',
  },
};
