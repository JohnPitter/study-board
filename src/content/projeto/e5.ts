import type { MissionParams } from '../types';
import type { ProjectStage } from './types';
import { world } from './world';

/*
 * ETAPA 5 — Arquitetura: ADR de como gerar os códigos curtos. Números da semente (quantos
 * códigos cabem, em quantos dias se esgotam) + duas perguntas de trade-off + o ADR escrito.
 */

const num = (p: MissionParams, k: string) => p[k] as number;

export const e5: ProjectStage = {
  id: 'projeto-e5',
  n: 5,
  track: 'arquitetura',
  title: 'ADR: como gerar os códigos',
  summary: 'Registrar a decisão de como gerar os códigos curtos, com alternativas, números e consequências.',
  minutes: 35,
  builds: 'A decisão registrada (ADR-001) sobre como nascem os códigos curtos — com os números que a sustentam e o preço que ela cobra.',

  params: {
    generate: (_rng, seed) => {
      const p: MissionParams = { ...world(seed) };
      p.combinacoes = 36 ** num(p, 'codMin');
      p.diasEsgota = Math.round((num(p, 'combinacoes') / num(p, 'criacoesDia')) * 10) / 10;
      p.criacoesMil = num(p, 'criacoesDia') / 1000;
      return p;
    },
    shown: [
      { key: 'criacoesDia', label: 'Links criados por dia', format: '{criacoesDia|n}' },
      { key: 'codMin', label: 'Tamanho do código', format: '{codMin} a {codMax} caracteres (a-z, 0-9: 36 símbolos)' },
    ],
  },

  task: [
    'O time precisa decidir **como nascem os códigos curtos** do Curtinho — e decisão de arquitetura que fica só na cabeça de alguém se perde. Você vai registrá-la num **ADR** (Architecture Decision Record): um documento curto com contexto, decisão, alternativas e consequências.',
    'Três caminhos estão na mesa: **(a)** um contador sequencial convertido para base 36; **(b)** um hash da URL (truncado para caber no código); **(c)** um código aleatório, conferindo se já existe antes de gravar.',
    'Primeiro faça as contas com os números da sua semente: quantos códigos cabem no tamanho mínimo e em quanto tempo eles acabam. Depois escreva o ADR escolhendo um caminho — e dizendo o que você aceita perder com ele.',
  ],
  deliverables: [
    'As contas de capacidade dos códigos e as respostas de trade-off.',
    'O **ADR-001** com as seções Contexto, Decisão, Alternativas e Consequências, citando os números da sua semente.',
  ],
  acceptance: [
    'O ADR tem as quatro seções e passa nas checagens automáticas (números da semente, colisão, tamanho do código).',
    'Compara pelo menos duas alternativas e assume uma consequência negativa da escolha.',
    'Você marca, com honestidade, pelo menos 3 dos 5 critérios da rubrica.',
  ],
  expected: [
    'Contas e trade-offs conferidos pelo app (3 de 4 certas). O ADR é conferido por checagens objetivas e pela sua autoavaliação, ao lado de um ADR de referência.',
  ],

  questions: {
    intro: 'Os números decidem metade da discussão. Faça as contas antes de escrever.',
    passPercent: 75,
    questions: (p) => [
      {
        type: 'numeric',
        prompt: `Quantos códigos diferentes existem com exatamente **${p.codMin} caracteres**, usando 36 símbolos (a-z e 0-9)?`,
        answer: num(p, 'combinacoes'),
        tolerancePercent: 1,
        unit: 'códigos',
        explanation: `36^${p.codMin} = ${num(p, 'combinacoes').toLocaleString('pt-BR')}. Cada caractere a mais multiplica o espaço por 36.`,
      },
      {
        type: 'numeric',
        prompt: `Com **${num(p, 'criacoesDia').toLocaleString('pt-BR')} links novos por dia**, em quantos dias os códigos de ${p.codMin} caracteres se esgotam?`,
        answer: num(p, 'diasEsgota'),
        tolerancePercent: 5,
        unit: 'dias',
        explanation: `${num(p, 'combinacoes').toLocaleString('pt-BR')} ÷ ${num(p, 'criacoesDia').toLocaleString('pt-BR')} ≈ ${num(p, 'diasEsgota').toLocaleString('pt-BR')} dias. Por isso o tamanho do código cresce com o tempo (até ${p.codMax}) — e o ADR precisa dizer quando.`,
      },
      {
        type: 'mcq',
        prompt: 'Qual é o principal **custo** do contador sequencial em base 36?',
        options: [
          'Os códigos ficam previsíveis: dá para enumerar os links dos outros testando o próximo número',
          'Ele gera colisões o tempo todo',
          'Ele não funciona com mais de um servidor de jeito nenhum',
          'Os códigos ficam maiores que os aleatórios',
        ],
        answer: 0,
        explanation: 'Sequencial é simples e nunca colide, mas expõe a ordem (e o volume) dos links. Com vários servidores, dá para usar faixas de contador por servidor — tem solução, tem custo.',
      },
      {
        type: 'mcq',
        prompt: 'E o código **aleatório**, o que ele exige?',
        options: [
          'Conferir se o código já existe antes de gravar (colisão), e a chance cresce conforme o espaço enche',
          'Nada: aleatório nunca repete',
          'Guardar a URL inteira dentro do código',
          'Um relógio sincronizado entre todos os servidores',
        ],
        answer: 0,
        explanation: 'Aleatório não revela nada, mas pode colidir: grava com “só se não existir” e tenta outro código se colidir. Quando o espaço passa de ~50% de uso, as colisões disparam — sinal para aumentar o tamanho.',
      },
    ],
  },

  text: {
    title: 'ADR-001',
    intro: 'Escreva o ADR com as suas palavras (pode usar a IA para revisar, não para escrever por você). Use as seções **Contexto**, **Decisão**, **Alternativas** e **Consequências** e cite os números da sua semente.',
    placeholder: 'ADR-001: Geração dos códigos curtos\n\nContexto: …\nDecisão: …\nAlternativas: …\nConsequências: …',
    minChars: 400,
    checks: [
      { label: 'Tem a seção **Contexto**', anyOf: ['contexto'] },
      { label: 'Tem a seção **Decisão**', anyOf: ['decisão'] },
      { label: 'Lista as **alternativas** consideradas', anyOf: ['alternativa', 'opções consideradas'] },
      { label: 'Tem a seção **Consequências**', anyOf: ['consequência'] },
      { label: 'Cita o volume da sua semente ({criacoesDia|n} links/dia)', anyOf: ['{criacoesDia}', '{criacoesMil} mil'] },
      { label: 'Cita o tamanho do código ({codMin} a {codMax} caracteres)', anyOf: ['{codMin} caracteres', '{codMin} a {codMax}', '{codMax} caracteres'] },
      { label: 'Trata de **colisão**', anyOf: ['colisão', 'colisões', 'colidir', 'colide'] },
    ],
    rubric: [
      { criterion: 'O contexto explica o problema com números (volume por dia, tamanho do código, quantos códigos cabem)' },
      { criterion: 'Compara pelo menos duas alternativas, com um ponto a favor e um contra de cada' },
      { criterion: 'A decisão é uma frase clara e verificável', hint: 'Ex.: “Vamos gerar códigos aleatórios de 6 caracteres e gravar só se não existir”.' },
      { criterion: 'As consequências incluem pelo menos um custo assumido e como mitigá-lo' },
      { criterion: 'Diz quando revisitar a decisão (um gatilho mensurável)', hint: 'Ex.: “se o uso passar de 50% do espaço de códigos”.' },
    ],
    passCriteria: 3,
    modelAnswer: [
      'ADR-001: Geração dos códigos curtos — status: aceito.',
      'Contexto: criamos {criacoesDia} links por dia e o código tem de {codMin} a {codMax} caracteres (a-z e 0-9). Com {codMin} caracteres cabem {combinacoes|n} códigos, que acabariam em cerca de {diasEsgota|n} dias; com {codMax} caracteres o espaço é 36 vezes maior a cada caractere extra.',
      'Decisão: vamos gerar códigos aleatórios com {codMax} caracteres e gravar com “inserir só se não existir”; se houver colisão, sorteamos outro (no máximo 3 tentativas).',
      'Alternativas: contador sequencial em base 36 (simples e sem colisão, mas previsível: qualquer um enumera os links alheios); hash da URL truncado (a mesma URL ganha o mesmo código, mas URLs diferentes podem colidir e o truncamento piora isso).',
      'Consequências: aceitamos uma pequena chance de colisão e uma gravação condicional a mais por criação; ganhamos códigos imprevisíveis. Mitigação: métrica de colisões por minuto. Revisitar a decisão se o uso passar de 50% do espaço de códigos ou se as colisões passarem de 1% das criações.',
    ],
  },
};
