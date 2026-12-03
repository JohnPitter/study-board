import type { MissionParams } from '../types';
import type { ProjectStage } from './types';
import { world } from './world';

/*
 * ETAPA 3 — System Design: dimensionar o serviço. Estimativas com os números da semente,
 * corrigidas com tolerância (QPS, armazenamento) ou exatas (nº de réplicas, longe do arredondamento).
 */

const num = (p: MissionParams, k: string) => p[k] as number;
const br = (v: number, d = 1) => v.toLocaleString('pt-BR', { maximumFractionDigits: d });
const um = (v: number) => Math.round(v * 10) / 10;

/** Contas da etapa 3 (também usadas pela etapa 6). */
export function capacidade(p: MissionParams) {
  const c = num(p, 'criacoesDia');
  const escrita = c / 86400;
  const leitura = (c * num(p, 'razaoLeitura')) / 86400;
  const pico = leitura * num(p, 'fatorPico');
  const gb = (c * 365 * num(p, 'anos') * num(p, 'bytesLink') * num(p, 'copias')) / 1e9;
  const semCache = Math.ceil(pico / num(p, 'capReplica'));
  const banco = (pico * (100 - num(p, 'cacheHit'))) / 100;
  const comCache = Math.ceil(banco / num(p, 'capReplica'));
  return { escrita, leitura, pico, gb, semCache, banco, comCache };
}

export const e3: ProjectStage = {
  id: 'projeto-e3',
  n: 3,
  track: 'system-design',
  title: 'Dimensionar o serviço',
  summary: 'Estimar QPS, armazenamento, réplicas e o efeito do cache com os números do seu tráfego.',
  minutes: 30,
  builds: 'A conta de capacidade: quantas máquinas, quanto disco e quanto o cache economiza — antes de gastar um real.',

  params: {
    generate: (_rng, seed) => world(seed),
    shown: [
      { key: 'criacoesDia', label: 'Links criados por dia', format: '{criacoesDia|n}' },
      { key: 'razaoLeitura', label: 'Leituras por criação', format: '{razaoLeitura} redirecionamentos por link criado' },
      { key: 'fatorPico', label: 'Pico', format: '{fatorPico}× a média' },
      { key: 'bytesLink', label: 'Tamanho de um registro', format: '{bytesLink} bytes' },
      { key: 'anos', label: 'Retenção', format: '{anos} anos, {copias} cópias' },
      { key: 'capReplica', label: 'Uma réplica do banco aguenta', format: '{capReplica|n} leituras/s' },
      { key: 'cacheHit', label: 'Acerto do cache', format: '{cacheHit}%' },
    ],
  },

  task: [
    'O Curtinho vai sair do protótipo. Antes de escolher máquinas, faça as contas de **capacidade** com os números do seu tráfego (no card “Seus números”). Use 1 dia = 86.400 s e 1 GB = 10⁹ bytes.',
    'Responda: QPS médio de criação e de leitura (redirecionamentos), QPS de **pico** de leitura, armazenamento total no período de retenção (com as cópias), quantas réplicas de leitura do banco o pico exige **sem cache** e **com o cache** na frente.',
    'Estimativa boa é a que sobrevive a uma revisão: escreva a conta, não só o número. O app aceita uma margem nas estimativas (o importante é a ordem de grandeza), mas o número de réplicas é inteiro: arredonde **para cima**.',
  ],
  deliverables: [
    'Os números: QPS de escrita, QPS de leitura (média e pico), armazenamento em GB e réplicas sem/com cache.',
    'A escolha do que cachear (e por quê).',
  ],
  acceptance: [
    'QPS e armazenamento dentro de ±15% do valor calculado (a conta de cabeça com 10⁵ s por dia também passa).',
    'Réplicas exatas: arredondadas para cima (meia réplica não existe).',
    'Pelo menos 5 das 7 respostas certas.',
  ],
  expected: [
    'O app calcula cada número a partir da sua semente e confere na hora, com a explicação da conta. A etapa passa com **70%** das respostas.',
  ],

  questions: {
    intro: 'Faça as contas no papel (ou numa planilha) e digite o resultado. Vírgula ou ponto decimal, tanto faz.',
    passPercent: 70,
    questions: (p) => {
      const k = capacidade(p);
      const c = num(p, 'criacoesDia');
      return [
        {
          type: 'numeric',
          prompt: `QPS médio de **criação** de links (${br(c)} por dia)?`,
          answer: um(k.escrita),
          tolerancePercent: 15,
          unit: 'criações/s',
          explanation: `${br(c)} ÷ 86.400 s ≈ ${br(k.escrita)} por segundo. Escrita é pouca: quem pesa são as leituras.`,
        },
        {
          type: 'numeric',
          prompt: `QPS médio de **leitura** (redirecionamentos), com ${p.razaoLeitura} leituras por link criado?`,
          answer: um(k.leitura),
          tolerancePercent: 15,
          unit: 'leituras/s',
          explanation: `${br(c)} × ${p.razaoLeitura} ÷ 86.400 ≈ ${br(k.leitura)} leituras/s em média.`,
        },
        {
          type: 'numeric',
          prompt: `QPS de **pico** de leitura (pico = ${p.fatorPico}× a média)?`,
          answer: um(k.pico),
          tolerancePercent: 15,
          unit: 'leituras/s',
          explanation: `${br(k.leitura)} × ${p.fatorPico} ≈ ${br(k.pico)} leituras/s. Dimensione pelo pico, não pela média.`,
        },
        {
          type: 'numeric',
          prompt: `Armazenamento total em **${p.anos} anos**, com ${p.copias} cópias de cada registro de ${p.bytesLink} bytes? (em GB)`,
          answer: um(k.gb),
          tolerancePercent: 15,
          unit: 'GB',
          explanation: `${br(c)} × 365 × ${p.anos} × ${p.bytesLink} B × ${p.copias} ≈ ${br(k.gb)} GB. Cabe folgado em disco: o gargalo do encurtador é leitura, não espaço.`,
        },
        {
          type: 'numeric',
          prompt: `Sem cache, quantas réplicas de leitura (cada uma aguenta ${br(num(p, 'capReplica'))} leituras/s) o pico exige?`,
          answer: k.semCache,
          unit: 'réplicas',
          explanation: `${br(k.pico)} ÷ ${br(num(p, 'capReplica'))} = ${br(k.pico / num(p, 'capReplica'), 2)} → arredonda para cima: ${k.semCache}.`,
        },
        {
          type: 'numeric',
          prompt: `Com um cache na frente acertando **${p.cacheHit}%** das leituras, quantas réplicas o pico exige?`,
          answer: k.comCache,
          unit: 'réplicas',
          explanation: `Só ${100 - num(p, 'cacheHit')}% chegam ao banco: ${br(k.pico)} × ${(100 - num(p, 'cacheHit')) / 100} ≈ ${br(k.banco)} leituras/s ÷ ${br(num(p, 'capReplica'))} = ${br(k.banco / num(p, 'capReplica'), 2)} → ${k.comCache}.`,
        },
        {
          type: 'mcq',
          prompt: 'O que vale a pena colocar no cache do Curtinho?',
          options: [
            'O mapeamento código → URL de destino (lido o tempo todo, quase nunca muda)',
            'Cada clique, antes de gravar no banco (para não perder nenhum)',
            'A lista de todos os links do sistema, recarregada a cada requisição',
            'Nada: cache só serve para imagens e arquivos estáticos',
          ],
          answer: 0,
          explanation: 'Cache brilha em dado muito lido e pouco alterado: o destino de um código. Clique é escrita (vai para fila/log), e recarregar tudo a cada requisição anula o ganho.',
        },
      ];
    },
  },
};
