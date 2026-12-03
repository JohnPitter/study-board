import type { MissionParams } from '../types';
import type { ProjectStage } from './types';
import { capacidade } from './e3';
import { world } from './world';

/*
 * ETAPA 6 — Liderança: RFC curto propondo a correção do incidente da etapa 4 (timeout,
 * retry com backoff, cache), com rollout e métrica de sucesso. Checagens objetivas + rubrica.
 */

const num = (p: MissionParams, k: string) => p[k] as number;

export const e6: ProjectStage = {
  id: 'projeto-e6',
  n: 6,
  track: 'lideranca',
  title: 'RFC: blindar o redirecionamento',
  summary: 'Propor ao time a correção do incidente (timeout, retry com backoff, cache) com rollout e métrica de sucesso.',
  minutes: 35,
  builds: 'A proposta escrita (RFC) que transforma o incidente em plano: o que muda, o que pode dar errado, como medir e quem decide.',

  params: {
    generate: (_rng, seed) => {
      const p: MissionParams = { ...world(seed) };
      const k = capacidade(p);
      p.picoLeitura = Math.round(k.pico);
      p.leiturasBanco = Math.round(k.banco);
      return p;
    },
    shown: [
      { key: 'limiteErro', label: 'Limite de falha (SLO)', format: '{limiteErro}% por minuto' },
      { key: 'timeoutMs', label: 'Timeout do cliente', format: '{timeoutMs|n} ms' },
      { key: 'picoLeitura', label: 'Pico de leitura (etapa 3)', format: '{picoLeitura|n} leituras/s' },
      { key: 'cacheHit', label: 'Acerto esperado do cache', format: '{cacheHit}%' },
    ],
  },

  task: [
    'O incidente da etapa 4 virou assunto da diretoria. Você não tem cargo de chefe, mas tem o diagnóstico — e a melhor ferramenta de quem lidera sem cargo é **uma proposta escrita** que o time consegue discutir: um **RFC** (Request for Comments).',
    'Proponha a correção: um timeout menor que o do cliente na chamada ao banco, retry com backoff e jitter só para leituras, e um cache do mapeamento código → URL. Diga o que muda, o que fica de fora, os riscos, como colocar no ar aos poucos e **como saber que deu certo**.',
    'RFC bom é curto e termina pedindo uma coisa clara: quem precisa opinar e até quando.',
  ],
  deliverables: [
    'O **RFC** com as seções Problema, Proposta, Alternativas, Riscos e Rollout, citando o limite de falha e o timeout da sua semente.',
    'A conta do banco com cache e a decisão do rollout.',
  ],
  acceptance: [
    'O RFC passa em todas as checagens automáticas (seções, números da semente, backoff, prazo para comentários).',
    'Você marca pelo menos 4 dos 6 critérios da rubrica.',
    'Pelo menos 1 das 2 questões certas.',
  ],
  expected: [
    'Checagens objetivas no texto + autoavaliação ao lado de um RFC de referência + questões corrigidas na hora.',
  ],

  questions: {
    intro: 'Duas decisões que todo RFC de resiliência precisa encarar.',
    passPercent: 50,
    questions: (p) => [
      {
        type: 'numeric',
        prompt: `No pico (${num(p, 'picoLeitura').toLocaleString('pt-BR')} leituras/s), com um cache acertando **${p.cacheHit}%**, quantas leituras por segundo ainda chegam ao banco?`,
        answer: num(p, 'leiturasBanco'),
        tolerancePercent: 5,
        unit: 'leituras/s',
        explanation: `Só as que o cache erra: ${num(p, 'picoLeitura').toLocaleString('pt-BR')} × ${(100 - num(p, 'cacheHit')) / 100} ≈ ${num(p, 'leiturasBanco').toLocaleString('pt-BR')}/s. É esse número que justifica o cache no RFC.`,
      },
      {
        type: 'mcq',
        prompt: 'O rollout começa com a mudança ligada para 5% do tráfego (feature flag). Quando avançar para 25%?',
        options: [
          `Quando a taxa de falha ficar abaixo de ${p.limiteErro}% e o p95 estável pelo período combinado, comparando com os 95% sem a mudança`,
          'Assim que o deploy terminar sem erro de build',
          'Quando ninguém reclamar no chat por uma hora',
          'Só depois de ligar para 100% e ver se melhorou',
        ],
        answer: 0,
        explanation: 'Rollout gradual só funciona com critério objetivo de avanço (e de rollback): a métrica de sucesso do RFC, medida no grupo com a mudança contra o grupo sem.',
      },
    ],
  },

  text: {
    title: 'RFC',
    intro: 'Escreva o RFC (meia página basta). Use as seções **Problema**, **Proposta**, **Alternativas**, **Riscos** e **Rollout**, e termine pedindo comentários com prazo.',
    placeholder: 'RFC: blindar o redirecionamento do Curtinho\n\nProblema: …\nProposta: …\nAlternativas: …\nRiscos: …\nRollout: …\nComentários até …',
    minChars: 450,
    checks: [
      { label: 'Tem a seção **Problema**', anyOf: ['problema'] },
      { label: 'Tem a seção **Proposta**', anyOf: ['proposta'] },
      { label: 'Cita **alternativas**', anyOf: ['alternativa'] },
      { label: 'Fala de **riscos**', anyOf: ['risco'] },
      { label: 'Tem um plano de **rollout** gradual', anyOf: ['rollout', 'gradual', 'feature flag'] },
      { label: 'Cita o limite de falha da semente ({limiteErro}%)', anyOf: ['{limiteErro}%', '{limiteErro} por cento'] },
      { label: 'Cita o timeout da semente ({timeoutMs} ms)', anyOf: ['{timeoutMs} ms', '{timeoutMs}ms'] },
      { label: 'Propõe retry com **backoff**', anyOf: ['backoff'] },
      { label: 'Pede comentários com **prazo**', anyOf: ['comentários até', 'feedback até', 'prazo', 'revisão até', 'opiniões até'] },
    ],
    rubric: [
      { criterion: 'O problema cita o incidente com dados (minuto, taxa de falha, p95)' },
      { criterion: 'A proposta diz o que muda e o que NÃO muda (escopo)' },
      { criterion: 'Tem pelo menos uma alternativa descartada, com o motivo' },
      { criterion: 'Cada risco vem com uma mitigação', hint: 'Ex.: “retry multiplica a carga → backoff com jitter e no máximo 2 tentativas”.' },
      { criterion: 'O rollout tem etapas, métrica de sucesso e critério de rollback' },
      { criterion: 'Diz quem precisa opinar e até quando' },
    ],
    passCriteria: 4,
    modelAnswer: [
      'RFC: blindar o redirecionamento do Curtinho.',
      'Problema: na sexta, a taxa de falha passou de {limiteErro}% em vários minutos seguidos (diagnóstico da etapa 4) e o p95 ficou acima do timeout de {timeoutMs} ms do cliente. Cada redirecionamento consulta o banco, e no pico são {picoLeitura|n} leituras/s.',
      'Proposta: (1) cache do mapeamento código → URL na frente do banco (acerto esperado de {cacheHit}%); (2) timeout da chamada ao banco menor que o do cliente; (3) retry com backoff exponencial e jitter, no máximo 2 tentativas, só para leituras. Fora do escopo: trocar o banco e mexer na gravação dos cliques.',
      'Alternativas: só aumentar réplicas (resolve o pico, mas custa caro e não protege contra lentidão); só aumentar o timeout (esconde o problema e piora a experiência).',
      'Riscos: retry multiplica a carga num banco já lento (mitigação: backoff com jitter e limite de tentativas); cache pode servir destino desatualizado (mitigação: invalidar ao editar o link e TTL curto).',
      'Rollout: feature flag em 5%, 25%, 50% e 100% do tráfego, avançando só se a taxa de falha ficar abaixo de {limiteErro}% e o p95 estável por 24 h; rollback se piorar.',
      'Comentários até sexta: preciso da opinião do time de plataforma (cache) e de quem cuida do banco.',
    ],
  },
};
