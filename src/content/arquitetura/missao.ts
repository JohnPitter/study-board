import type { AiMission, MissionParams, MissionRng } from '../types';

/*
 * MISSÃO COM IA — Arquitetura e Decisão: "ADR de uma loja online que cresceu".
 * Missão SEM código: o aluno usa a IA para montar uma decisão arquitetural com restrições duras
 * (orçamento, latência, consistência, escala, tamanho do time) e confere custos, violações e a
 * ordem do estrangulamento. Convenção da trilha: custo total = meses × (infra + pessoas-equivalentes
 * × custo por pessoa) + custo único; a opção que vale é a que cumpre TODAS as restrições duras.
 */

type Opt = 'A' | 'B' | 'C';

const n = (p: MissionParams, k: string) => p[k] as number;
const fmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
/** Número como o aluno digitaria (vírgula decimal, sem milhar). */
const typed = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');

/** Propriedades fixas das opções (as variáveis — infra e custo único — vêm da semente). */
const FTE: Record<Opt, number> = { A: 1, B: 3, C: 1.5 };
const LAT: Record<Opt, number> = { A: 120, B: 180, C: 140 };
const CAP: Record<Opt, number> = { A: 600, B: 5000, C: 2500 };
const MIN: Record<Opt, number> = { A: 2, B: 10, C: 4 };
/** Quantos sistemas tocam dado pessoal (para a exigência de auditoria). */
const SIS: Record<Opt, number> = { A: 1, B: 12, C: 2 };
const OPTS: Opt[] = ['A', 'B', 'C'];
const NOME: Record<Opt, string> = { A: 'Opção A (monolito modular)', B: 'Opção B (microsserviços)', C: 'Opção C (estrangulamento)' };
const REQS = ['Orçamento total', 'Latência p95', 'Consistência forte nos pagamentos', 'Escala (pico de req/s)', 'Tamanho mínimo da equipe'];

const infraOf = (o: Opt, p: MissionParams) => n(p, `infra${o}`);
const unicoOf = (o: Opt, p: MissionParams) => (o === 'A' ? 0 : n(p, `unico${o}`));
/** Custo total em `meses`: meses × (infra + pessoas-equivalentes × custo por pessoa) + único. */
const custoOf = (o: Opt, p: MissionParams) => n(p, 'meses') * (infraOf(o, p) + FTE[o] * n(p, 'salario')) + unicoOf(o, p);

/** Índices (em REQS) dos requisitos duros que a opção viola. */
const violOf = (o: Opt, p: MissionParams, over: { pico?: number; time?: number } = {}): number[] => {
  const pico = over.pico ?? n(p, 'pico');
  const time = over.time ?? n(p, 'time');
  const v: number[] = [];
  if (custoOf(o, p) > n(p, 'orcamento')) v.push(0);
  if (LAT[o] > n(p, 'latMax')) v.push(1);
  if (o === 'B') v.push(2); // consistência eventual entre serviços
  if (CAP[o] < pico) v.push(3);
  if (time < MIN[o]) v.push(4);
  return v;
};

const viableOf = (p: MissionParams): Opt[] => OPTS.filter((o) => violOf(o, p).length === 0);

type Raw = {
  modo: 'A' | 'C'; time: number; salario: number; meses: number; infraA: number; infraB: number; infraC: number;
  unicoB: number; unicoC: number; latMax: number; pico: number; fator: number; audit: number; extraV: number;
};

const sortear = (rng: MissionRng): Raw => {
  const modo = rng.pick(['A', 'C'] as const);
  return {
    modo,
    time: rng.pick([4, 6, 8]),
    salario: rng.pick([16, 18, 20, 24]),
    meses: rng.pick([12, 18, 24]),
    infraA: rng.pick([6, 8, 10]),
    infraB: rng.pick([24, 30, 36]),
    infraC: rng.pick([12, 14, 18]),
    unicoB: rng.pick([500, 600, 800]),
    unicoC: rng.pick([200, 250, 300]),
    latMax: rng.pick([130, 150, 170, 200]),
    pico: modo === 'A' ? rng.pick([300, 400, 500]) : rng.pick([900, 1200, 1500, 2000]),
    fator: rng.pick([1.1, 1.2, 1.3]),
    audit: rng.pick([3, 4, 5, 6]),
    extraV: rng.pick([2, 3, 4]),
  };
};

/** Completa a sorteio com o orçamento e os derivados (gabarito e valores da "IA"). */
const montar = (r: Raw): MissionParams => {
  const base: MissionParams = { ...r, unicoA: 0, orcamento: 0 };
  const custoModo = custoOf(r.modo, base);
  const orcamento = Math.ceil((custoModo * r.fator) / 10) * 10;
  const p: MissionParams = { ...base, orcamento };
  const vence = viableOf(p)[0] ?? r.modo;
  const perde: Opt = vence === 'A' ? 'C' : 'A';
  return {
    ...p,
    vence,
    perde,
    custoA: custoOf('A', p),
    custoB: custoOf('B', p),
    custoC: custoOf('C', p),
    // "Resposta de IA": esquece o custo do time (pessoas-equivalentes).
    aiA: n(p, 'meses') * infraOf('A', p),
    aiB: n(p, 'meses') * infraOf('B', p) + unicoOf('B', p),
    aiC: n(p, 'meses') * infraOf('C', p) + unicoOf('C', p),
    pctB: Math.round((FTE.B / r.time) * 100),
    timeMetade: r.time / 2,
    pico2: r.pico * 2,
  };
};

/** Semente reserva (conferida pelo script de prova): cenário em que só a opção C cumpre tudo. */
const RESERVA: Raw = {
  modo: 'C', time: 6, salario: 20, meses: 18, infraA: 8, infraB: 30, infraC: 14, unicoB: 600, unicoC: 250,
  latMax: 170, pico: 1200, fator: 1.2, audit: 4, extraV: 3,
};

const STRANGLER = [
  'Fachada na frente do legado, repassando 100%',
  'Sistema novo em sombra, comparando resultados',
  'Canário com poucos clientes reais',
  'Expansão e corte para 100%',
  'Desligamento do legado com data e backup',
];

export const mission: AiMission = {
  id: 'arquitetura-missao',
  title: 'Missão com IA: ADR de uma loja que cresceu',
  summary: 'Use a IA para comparar três caminhos arquiteturais com os números do seu caso, ache os erros de custo e de trade-off dela e registre a decisão.',
  minutes: 45,
  passPercent: 70,

  params: {
    generate: (rng) => {
      for (let i = 0; i < 120; i++) {
        const r = sortear(rng);
        const p = montar(r);
        const ok = viableOf(p);
        if (ok.length === 1 && ok[0] === r.modo) return p;
      }
      return montar(RESERVA);
    },
    shown: [
      { key: 'time', label: 'Time de engenharia', format: '{time} pessoas' },
      { key: 'salario', label: 'Custo por pessoa', format: 'R$ {salario} mil/mês' },
      { key: 'meses', label: 'Horizonte da decisão', format: '{meses} meses' },
      { key: 'orcamento', label: 'Orçamento total', format: 'R$ {orcamento|n} mil' },
      { key: 'latMax', label: 'Latência p95 máxima', format: '{latMax} ms' },
      { key: 'pico', label: 'Pico a suportar', format: '{pico|n} req/s' },
      { key: 'infraA', label: 'Infra da opção A', format: 'R$ {infraA} mil/mês' },
      { key: 'infraB', label: 'Infra da opção B', format: 'R$ {infraB} mil/mês' },
      { key: 'unicoB', label: 'Custo único da opção B', format: 'R$ {unicoB} mil' },
      { key: 'infraC', label: 'Infra da opção C', format: 'R$ {infraC} mil/mês' },
      { key: 'unicoC', label: 'Custo único da opção C', format: 'R$ {unicoC} mil' },
    ],
  },

  brief: [
    'Uma loja online cresceu em cima de um **monolito legado**. Você precisa registrar a **decisão arquitetural (ADR)** de como evoluir nos próximos {meses} meses, e a IA vai ajudar a comparar os caminhos.',
    '**Restrições duras** (quem violar uma delas está fora): (1) custo total em {meses} meses de no máximo **R$ {orcamento|n} mil**; (2) latência p95 do checkout de até **{latMax} ms**; (3) pagamentos e estoque exigem **consistência forte**; (4) aguentar o pico de **{pico|n} req/s**; (5) caber no tamanho do time, que é de **{time} pessoas**.',
    '**Custo do time:** cada pessoa custa R$ {salario} mil por mês. Operar, dar plantão e migrar consomem “pessoas-equivalentes” da equipe, e esse custo conta. Custo total = {meses} × (infraestrutura por mês + pessoas-equivalentes × R$ {salario} mil) + custo único.',
    '**Opção A, monolito modular:** um deploy e um banco, com módulos de fronteiras claras por dentro. Infra de R$ {infraA} mil/mês; 1 pessoa-equivalente; sem custo único; p95 de 120 ms; aguenta até 600 req/s; consistência forte (transação única); exige pelo menos 2 pessoas.',
    '**Opção B, microsserviços:** 12 serviços, cada um com seu banco. Infra de R$ {infraB} mil/mês; 3 pessoas-equivalentes de plataforma; custo único de R$ {unicoB} mil (reescrita); p95 de 180 ms (chamadas pela rede); aguenta até 5.000 req/s; consistência eventual entre serviços (sagas); exige pelo menos 10 pessoas.',
    '**Opção C, estrangulamento:** o monolito fica com os pagamentos dentro dele, e o módulo de catálogo (o mais pesado) vira um serviço atrás de uma fachada, aos poucos. Infra de R$ {infraC} mil/mês; 1,5 pessoa-equivalente; custo único de R$ {unicoC} mil; p95 de 140 ms; aguenta até 2.500 req/s; consistência forte nos pagamentos; exige pelo menos 4 pessoas.',
  ],
  deliverable: 'O custo total de cada opção, qual delas cumpre todas as restrições duras, o que as outras violam e a ordem dos passos de uma migração por estrangulamento. O app confere os números e as escolhas.',

  plan: {
    intro: 'Antes de abrir a IA, decida o que é restrição dura, como se calcula o custo e em que ordem decidir. É isso que você vai cobrar dela.',
    questions: (p) => [
      {
        type: 'multi',
        prompt: 'Quais itens desta missão são **restrições duras** (eliminam a opção se violados)?',
        options: [
          'Orçamento total no horizonte',
          'Consistência forte nos pagamentos',
          'Latência p95 máxima',
          'Qual tecnologia está na moda',
          'A preferência pessoal de quem desenha',
        ],
        answers: [0, 1, 2],
        explanation: 'Restrição dura é o que o negócio não aceita perder: dinheiro, correção dos pagamentos e a experiência no checkout. Moda e preferência pessoal entram, no máximo, como desempate depois que as restrições passaram.',
      },
      {
        type: 'mcq',
        prompt: `Com o time de ${n(p, 'time')} pessoas a R$ ${n(p, 'salario')} mil por mês, qual é a conta do **custo total** de uma opção em ${n(p, 'meses')} meses?`,
        options: [
          'meses × (infraestrutura + pessoas-equivalentes × custo por pessoa) + custo único',
          'meses × infraestrutura + custo único',
          'infraestrutura + custo único, sem multiplicar pelos meses',
          'pessoas-equivalentes × custo por pessoa, só',
        ],
        answer: 0,
        explanation: 'O time é o maior custo de quase toda arquitetura: operar e migrar tira gente do produto. Deixar de fora o custo das pessoas faz a opção mais pesada em operação parecer barata.',
      },
      {
        type: 'mcq',
        prompt: `Por que o tamanho do time (${n(p, 'time')} pessoas) entra na decisão e não é só um detalhe?`,
        options: [
          'Porque cada opção exige gente para operar e evoluir, e um time pequeno não sustenta muitos serviços (carga cognitiva, plantão, Conway)',
          'Porque times pequenos preferem sempre tecnologias novas',
          'Porque o tamanho do time não muda o custo, só o prazo',
          'Porque microsserviços diminuem o trabalho de qualquer time',
        ],
        answer: 0,
        explanation: 'A arquitetura precisa caber em quem vai operá-la. Doze serviços para quatro pessoas viram doze coisas para vigiar de madrugada.',
      },
      {
        type: 'order',
        prompt: 'Coloque o processo de decisão na ordem.',
        items: [
          'Listar as restrições duras',
          'Calcular o custo total de cada opção, com o time',
          'Eliminar as opções que violam alguma restrição dura',
          'Comparar o que sobrou pelos trade-offs',
          'Registrar o ADR com o gatilho de revisão',
        ],
        explanation: 'Primeiro o que não se negocia, depois os números, depois a eliminação e só então o trade-off fino. O ADR registra a decisão e quando ela deve ser revista.',
      },
      {
        type: 'mcq',
        prompt: 'Como você deve usar a IA nesta decisão?',
        options: [
          'Pedir alternativas e uma crítica a cada uma, mostrar as contas e conferir os números na mão',
          'Pedir “qual é a melhor arquitetura?” e copiar a resposta no ADR',
          'Pedir só a recomendação final para ganhar tempo',
          'Confiar nas contas dela porque ela tem mais dados que você',
        ],
        answer: 0,
        explanation: 'A IA escreve rápido e erra com confiança, principalmente em conta e em trade-off. Peça opções, peça que ela critique a própria recomendação e refaça as contas você mesmo.',
      },
    ],
  },

  prompt: {
    intro: 'Agora a IA entra. Escreva o pedido com os números da sua semente e peça **alternativas**, **as contas** e **uma crítica** à recomendação dela. O app confere se o pedido tem o essencial.',
    placeholder: 'Ex.: Tenho um monolito legado e um time de … pessoas. Compare três caminhos (monolito modular, microsserviços, estrangulamento) mostrando o custo total com o time dentro, diga o que cada um viola e depois critique a sua própria recomendação…',
    minChars: 250,
    checks: [
      { label: 'Cita o time ({time} pessoas)', anyOf: ['{time} pessoas', '{time} devs', '{time} engenheiros', 'time de {time}', 'equipe de {time}'] },
      { label: 'Cita o horizonte ({meses} meses)', anyOf: ['{meses} meses'] },
      { label: 'Cita o orçamento (R$ {orcamento|n} mil)', anyOf: ['{orcamento}'] },
      { label: 'Cita a latência máxima ({latMax} ms)', anyOf: ['{latMax} ms', '{latMax}ms'] },
      { label: 'Cita o pico ({pico|n} req/s)', anyOf: ['{pico} req', '{pico}req', '{pico} requisi'] },
      { label: 'Cobra a consistência forte nos pagamentos', anyOf: ['consistencia'] },
      { label: 'Pede para mostrar as contas', anyOf: ['conta', 'calcul', 'passo a passo', 'mostre'] },
      { label: 'Pede alternativas e uma crítica (riscos, contra-argumentos)', anyOf: ['critique', 'critica', 'riscos', 'contra-argument', 'o que pode dar errado', 'pontos fracos'] },
    ],
    rubric: [
      { criterion: 'Traz os números da sua semente, com unidades' },
      { criterion: 'Deixa claras as restrições duras (orçamento, latência, consistência, escala, tamanho do time)' },
      { criterion: 'Pede que o custo inclua o time, não só a infraestrutura' },
      { criterion: 'Pede alternativas e que a IA critique a própria recomendação' },
      { criterion: 'Pede para ver as contas e as premissas, em vez da resposta pronta' },
    ],
  },

  result: {
    kind: 'design',
    intro: 'Entregue os custos, a opção escolhida e as violações. Os custos estão em R$ mil; as numéricas aceitam uma margem pequena.',
    passPercent: 70,
    questions: (p) => [
      {
        type: 'numeric',
        prompt: 'Qual o **custo total da opção A** no horizonte?',
        answer: n(p, 'custoA'),
        tolerancePercent: 1,
        unit: 'R$ mil',
        explanation: `${n(p, 'meses')} × (${n(p, 'infraA')} + 1 × ${n(p, 'salario')}) + 0 = R$ ${fmt(n(p, 'custoA'))} mil.`,
      },
      {
        type: 'numeric',
        prompt: 'Qual o **custo total da opção B** no horizonte?',
        answer: n(p, 'custoB'),
        tolerancePercent: 1,
        unit: 'R$ mil',
        explanation: `${n(p, 'meses')} × (${n(p, 'infraB')} + 3 × ${n(p, 'salario')}) + ${n(p, 'unicoB')} = R$ ${fmt(n(p, 'custoB'))} mil.`,
      },
      {
        type: 'numeric',
        prompt: 'Qual o **custo total da opção C** no horizonte?',
        answer: n(p, 'custoC'),
        tolerancePercent: 1,
        unit: 'R$ mil',
        explanation: `${n(p, 'meses')} × (${n(p, 'infraC')} + 1,5 × ${n(p, 'salario')}) + ${n(p, 'unicoC')} = R$ ${fmt(n(p, 'custoC'))} mil.`,
      },
      {
        type: 'multi',
        prompt: `Quais restrições duras a **opção B** (microsserviços) viola? (orçamento R$ ${fmt(n(p, 'orcamento'))} mil, p95 até ${n(p, 'latMax')} ms, ${fmt(n(p, 'pico'))} req/s, ${n(p, 'time')} pessoas)`,
        options: REQS,
        answers: violOf('B', p),
        explanation: 'Com sagas, a consistência entre serviços é eventual, e a opção exige pelo menos 10 pessoas. Confira também: custo contra o orçamento, 180 ms contra a latência máxima e 5.000 req/s contra o pico.',
      },
      {
        type: 'multi',
        prompt: `Quais restrições duras a **${NOME[p.perde as Opt]}** viola?`,
        options: REQS,
        answers: violOf(p.perde as Opt, p),
        explanation: p.perde === 'A'
          ? `O monolito modular aguenta 600 req/s, e o pico é de ${fmt(n(p, 'pico'))}: não escala. O custo e a latência dele cabem.`
          : `A opção C custa R$ ${fmt(n(p, 'custoC'))} mil contra um orçamento de R$ ${fmt(n(p, 'orcamento'))} mil${n(p, 'latMax') < 140 ? ', e ainda tem p95 de 140 ms, acima do limite' : ''}. Para um pico de ${fmt(n(p, 'pico'))} req/s, o monolito modular já resolve.`,
      },
      {
        type: 'mcq',
        prompt: 'Qual opção cumpre **todas** as restrições duras?',
        options: ['Opção A (monolito modular)', 'Opção B (microsserviços)', 'Opção C (estrangulamento)', 'Nenhuma das três'],
        answer: p.vence === 'A' ? 0 : 2,
        explanation: `Só a opção ${p.vence} passa em todas. A B cai por consistência eventual e por exigir mais gente do que o time tem; a ${p.perde} cai pelas violações acima.`,
      },
      {
        type: 'order',
        prompt: 'Ordene os passos da migração por estrangulamento (opção C).',
        items: STRANGLER,
        explanation: 'A fachada é o ponto de controle. Em sombra se compara sem risco, o canário expõe poucos clientes, a expansão leva a 100% e só então se desliga o legado, com data e backup.',
      },
    ],
    aiAttempt: (p) => [
      { type: 'numeric', text: typed(n(p, 'aiA')) },
      { type: 'numeric', text: typed(n(p, 'aiB')) },
      { type: 'numeric', text: typed(n(p, 'aiC')) },
      { type: 'multi', choices: [3] },
      { type: 'multi', choices: [4] },
      { type: 'mcq', choice: 1 },
      { type: 'order', order: [3, 1, 2, 0, 4] },
    ],
  },

  aiAnswer: {
    intro: 'Ótima pergunta! Aqui está a análise completa, já pronta para virar o ADR:',
    lang: 'text',
    lines: [
      'Premissas: time de {time} pessoas, horizonte de {meses} meses, orçamento de R$ {orcamento|n} mil, pico de {pico|n} req/s.',
      'Custo total em {meses} meses, contando infraestrutura e custo único: A = R$ {aiA|n} mil, B = R$ {aiB|n} mil, C = R$ {aiC|n} mil.',
      'Com {time} pessoas, microsserviços dão autonomia: cada pessoa assume um ou dois serviços e o time entrega mais rápido.',
      'Nos pagamentos, a opção B mantém consistência forte: uma saga coordena os serviços e dá o mesmo resultado de uma transação única.',
      'A opção A mantém um único banco, então a transação do pedido continua atômica.',
      'O monolito modular não tem como separar responsabilidades: para ter limites claros entre catálogo, pedidos e pagamentos é preciso quebrar tudo em serviços.',
      'Migração por estrangulamento: 1) desligar o módulo antigo, 2) construir o módulo novo, 3) liberar 100% do tráfego de uma vez e 4) só então colocar a fachada na frente.',
      'Registre tudo num ADR de uma página, com gatilho de revisão em 6 meses.',
    ],
    errors: [
      {
        line: 2,
        kind: 'estimativa',
        why: 'Deixou de fora o custo do time. O certo é {meses} × (infra + pessoas-equivalentes × R$ {salario} mil) + custo único: A = R$ {custoA|n} mil, B = R$ {custoB|n} mil, C = R$ {custoC|n} mil.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 2: qual é o custo total correto da opção A?',
          options: [
            `R$ ${fmt(n(p, 'custoA'))} mil (${n(p, 'meses')} × (infra + 1 pessoa-equivalente × R$ ${n(p, 'salario')} mil))`,
            `R$ ${fmt(n(p, 'aiA'))} mil (só infraestrutura)`,
            `R$ ${fmt(n(p, 'meses') * n(p, 'salario'))} mil (só o time)`,
            `R$ ${fmt(n(p, 'infraA') + n(p, 'salario'))} mil (um mês, sem multiplicar)`,
          ],
          answer: 0,
          explanation: 'Infra e time se repetem todo mês; o custo único entra uma vez só. Esquecer o time faz a opção que mais consome gente parecer a mais barata.',
        }),
      },
      {
        line: 3,
        kind: 'tradeoff',
        why: 'Microsserviços para um time pequeno: a opção B exige pelo menos 10 pessoas e consome 3 pessoas-equivalentes só de plataforma, ou seja, {pctB}% de um time de {time}. Autonomia por serviço pressupõe times por serviço.',
        fix: (p) => ({
          type: 'mcq',
          prompt: `Linha 3: por que a opção B é frágil para um time de ${n(p, 'time')} pessoas?`,
          options: [
            `Exige pelo menos 10 pessoas e 3 pessoas-equivalentes de plataforma (${n(p, 'pctB')}% do time), além do plantão de 12 serviços`,
            'Microsserviços são sempre piores que monolitos',
            'Porque o time pequeno não sabe usar a nuvem',
            'Porque microsserviços não aguentam picos altos de tráfego',
          ],
          answer: 0,
          explanation: 'O problema não é a tecnologia, é a proporção entre serviços e pessoas: carga cognitiva e plantão crescem com o número de serviços, não com a ambição do time.',
        }),
      },
      {
        line: 4,
        kind: 'consistencia',
        why: 'Sagas dão consistência eventual: há janelas em que os serviços divergem, e falhas são desfeitas por compensações. Isso viola a exigência de consistência forte nos pagamentos.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 4: o que uma saga garante entre serviços?',
          options: [
            'Consistência eventual: etapas locais com compensações, e janelas em que os dados divergem',
            'Consistência forte, igual a uma transação única',
            'Nenhuma consistência, nem eventual',
            'Atomicidade total sem custo de latência',
          ],
          answer: 0,
          explanation: 'Quando o requisito é “o saldo nunca pode ficar errado”, manter os pagamentos num único banco transacional é a forma mais simples de cumprir.',
        }),
      },
      {
        line: 6,
        kind: 'alucinacao',
        why: 'Falso: um monolito modular tem fronteiras claras por dentro (módulos com interface própria, sem acesso cruzado às tabelas dos outros). É justamente o que torna possível extrair um módulo depois.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 6: o que caracteriza um monolito modular?',
          options: [
            'Um deploy, mas com módulos de fronteiras claras e acesso entre eles só por interfaces',
            'Um único arquivo gigante sem estrutura interna',
            'Vários deploys independentes, um por módulo',
            'Um banco por módulo, com transações distribuídas',
          ],
          answer: 0,
          explanation: 'Modularidade é uma propriedade do código e dos dados, não do número de deploys. Por isso o monolito modular é um bom ponto de partida para o estrangulamento.',
        }),
      },
      {
        line: 7,
        kind: 'logica',
        why: 'Ordem invertida e arriscada: desligar o módulo antigo antes de validar o novo e liberar 100% de uma vez não deixa caminho de volta. O certo começa pela fachada, passa por sombra e canário e só desliga o legado no fim.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 7: qual é o primeiro passo correto do estrangulamento?',
          options: [
            'Colocar uma fachada na frente do legado, repassando 100% do tráfego',
            'Desligar o módulo antigo',
            'Liberar 100% do tráfego no sistema novo',
            'Reescrever tudo em paralelo, sem fachada',
          ],
          answer: 0,
          explanation: 'A fachada dá o ponto de controle: com ela dá para rotear aos poucos e voltar atrás a qualquer momento.',
        }),
      },
    ],
  },

  twists: [
    {
      id: 'time-pela-metade',
      title: 'O time cai pela metade',
      text: 'Parte do time pediu demissão e a empresa congelou as contratações: o time cai **pela metade**, de {time} para **{timeMetade} pessoas**. Os outros requisitos continuam iguais.',
      questions: (p) => {
        const v = p.vence as Opt;
        const nova = n(p, 'timeMetade');
        const ok = OPTS.filter((o) => MIN[o] <= nova);
        return [
          {
            type: 'numeric',
            prompt: `Que **% do time** a opção ${v} (${fmt(FTE[v])} pessoa-equivalente) consome agora?`,
            answer: (FTE[v] / nova) * 100,
            tolerancePercent: 2,
            unit: '%',
            explanation: `${fmt(FTE[v])} ÷ ${nova} = ${fmt((FTE[v] / nova) * 100)}% da equipe só para sustentar a arquitetura.`,
          },
          {
            type: 'multi',
            prompt: `Quais opções ainda cumprem o **tamanho mínimo de equipe** com ${nova} pessoas? (A exige 2, B exige 10, C exige 4)`,
            options: ['Opção A', 'Opção B', 'Opção C'],
            answers: ok.map((o) => OPTS.indexOf(o)),
            explanation: `Com ${nova} pessoas passam só as que exigem até ${nova}. A B nunca passou, e a C depende do mínimo de 4.`,
          },
          {
            type: 'aberta',
            prompt: 'Qual opção você passa a recomendar e o que você muda no ADR? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Cita o número novo (o time agora é de metade) e a opção escolhida' },
              { criterion: 'Diz o que corta ou adia, com a consequência' },
              { criterion: 'Registra um gatilho de revisão (quando voltar a olhar a decisão)' },
            ],
            modelAnswer: [
              `Com ${nova} pessoas, ${ok.includes(v) ? `a opção ${v} ainda cabe, mas consome ${fmt((FTE[v] / nova) * 100)}% do time` : `a opção ${v} deixa de caber no tamanho mínimo`}; reduzo o escopo ao módulo mais crítico e adio o resto. Registro no ADR que, se o time voltar a crescer ou o pico passar do limite, a decisão é revista.`,
            ],
            explanation: 'Mudança de requisito pode virar a decisão do avesso. Um ADR com gatilho de revisão torna essa conversa barata.',
          },
        ];
      },
    },
    {
      id: 'auditoria-lgpd',
      title: 'Auditoria e LGPD',
      text: 'Entra uma exigência de **auditoria e LGPD**: cada sistema que toca dado pessoal precisa de trilha de auditoria imutável e gestão de consentimento, a **R$ {audit} mil por mês por sistema**. A opção A tem 1 sistema, a C tem 2 e a B tem 12.',
      questions: (p) => {
        const v = p.vence as Opt;
        const extra = n(p, 'meses') * n(p, 'audit') * SIS[v];
        const novo = n(p, 'custo' + v) + extra;
        const extraB = n(p, 'meses') * n(p, 'audit') * SIS.B;
        return [
          {
            type: 'numeric',
            prompt: `Qual o **custo extra** da auditoria na opção ${v} em ${n(p, 'meses')} meses?`,
            answer: extra,
            tolerancePercent: 1,
            unit: 'R$ mil',
            explanation: `${n(p, 'meses')} × R$ ${n(p, 'audit')} mil × ${SIS[v]} sistema(s) = R$ ${fmt(extra)} mil.`,
          },
          {
            type: 'numeric',
            prompt: `Qual seria o custo extra da mesma exigência na opção B (12 sistemas)?`,
            answer: extraB,
            tolerancePercent: 1,
            unit: 'R$ mil',
            explanation: `${n(p, 'meses')} × R$ ${n(p, 'audit')} mil × 12 = R$ ${fmt(extraB)} mil. Cada serviço a mais é mais um lugar para auditar.`,
          },
          {
            type: 'mcq',
            prompt: `Com o extra, a opção ${v} custa R$ ${fmt(novo)} mil. O orçamento é de R$ ${fmt(n(p, 'orcamento'))} mil. A decisão se sustenta?`,
            options: ['Sim, ainda cabe no orçamento', 'Não, passa do orçamento e a decisão precisa ser revista'],
            answer: novo <= n(p, 'orcamento') ? 0 : 1,
            explanation: novo <= n(p, 'orcamento')
              ? `R$ ${fmt(novo)} mil ≤ R$ ${fmt(n(p, 'orcamento'))} mil: a folga do orçamento absorve a exigência.`
              : `R$ ${fmt(novo)} mil > R$ ${fmt(n(p, 'orcamento'))} mil: o requisito novo estoura a restrição dura, e é hora de rever o escopo ou pedir verba.`,
          },
          {
            type: 'aberta',
            prompt: 'Como a exigência de auditoria muda o desenho e o que você pergunta ao jurídico? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Liga o custo ao número de sistemas que tocam dado pessoal' },
              { criterion: 'Propõe um lugar único para a trilha de auditoria ou o consentimento' },
              { criterion: 'Faz uma pergunta que muda o custo', hint: 'Ex.: quais dados são pessoais? por quanto tempo guardar a trilha?' },
            ],
            modelAnswer: [
              `O custo cresce com o número de sistemas que tocam dado pessoal, então a opção ${v} (${SIS[v]} sistema(s)) sai muito mais barata que a B (12). Centralizo a trilha de auditoria num serviço único e pergunto ao jurídico quais dados são pessoais e por quanto tempo a trilha deve ser guardada, porque isso muda o armazenamento.`,
            ],
            explanation: 'Requisito legal tende a ser proporcional à superfície do sistema. Menos lugares para auditar significa menos custo e menos risco.',
          },
        ];
      },
    },
    {
      id: 'pico-dobra',
      title: 'O pico dobra',
      text: 'Uma campanha de marketing dobra o pico previsto: de {pico|n} para **{pico2|n} req/s**. Os outros requisitos continuam iguais.',
      questions: (p) => {
        const v = p.vence as Opt;
        const novo = n(p, 'pico2');
        const ok = OPTS.filter((o) => CAP[o] >= novo);
        return [
          {
            type: 'multi',
            prompt: `Quais opções ainda **suportam** ${fmt(novo)} req/s? (A aguenta 600, B 5.000 e C 2.500)`,
            options: ['Opção A', 'Opção B', 'Opção C'],
            answers: ok.map((o) => OPTS.indexOf(o)),
            explanation: `Compare ${fmt(novo)} com a capacidade de cada uma: ${OPTS.map((o) => `${o} = ${fmt(CAP[o])}`).join(', ')}.`,
          },
          {
            type: 'numeric',
            prompt: `Qual a **utilização** da capacidade da opção ${v} com o novo pico? (100% = no limite)`,
            answer: (novo / CAP[v]) * 100,
            tolerancePercent: 2,
            unit: '%',
            explanation: `${fmt(novo)} ÷ ${fmt(CAP[v])} = ${fmt((novo / CAP[v]) * 100)}%. Acima de 100% a opção não suporta; perto de 100%, não há folga para picos de verdade.`,
          },
          {
            type: 'mcq',
            prompt: 'Se a opção escolhida deixar de caber, qual a melhor reação?',
            options: [
              'Rever o ADR pelo gatilho: extrair o próximo módulo mais pesado pelo mesmo estrangulamento',
              'Reescrever tudo em microsserviços de uma vez',
              'Ignorar o pico e torcer para a campanha dar errado',
              'Trocar o banco de dados por outro mais rápido',
            ],
            answer: 0,
            explanation: 'Porta de mão dupla: o estrangulamento permite extrair só o que pesa, sem reescrever o resto, e o gatilho do ADR diz quando fazer isso.',
          },
          {
            type: 'aberta',
            prompt: 'O que você muda no desenho e que número você vigia? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Cita o número novo (o pico dobrado) e a utilização da opção' },
              { criterion: 'Escolhe uma mudança concreta e proporcional' },
              { criterion: 'Cita um custo ou risco da mudança' },
            ],
            modelAnswer: [
              `O novo pico é de ${fmt(novo)} req/s, ${fmt((novo / CAP[v]) * 100)}% da capacidade da opção ${v}. ${ok.includes(v) ? 'Ainda cabe, mas passo a vigiar a utilização e defino 80% como gatilho de revisão.' : 'Já não cabe: extraio o módulo mais pesado para um serviço atrás da fachada.'} O custo é mais um sistema para operar e auditar.`,
            ],
            explanation: 'Escolher uma mudança proporcional ao problema é o contrário de “reescrever tudo”. Meça a utilização e deixe o gatilho decidir.',
          },
        ];
      },
    },
  ],

  teachBack: {
    type: 'aberta',
    prompt: 'Explique para o diretor, em 1 ou 2 parágrafos, por que você escolheu esta opção e o que mudaria sua decisão. Use suas palavras.',
    minChars: 250,
    rubric: [
      { criterion: 'Mostra a conta do custo total, incluindo o time' },
      { criterion: 'Separa restrição dura (elimina) de trade-off (compara)' },
      { criterion: 'Explica por que a opção descartada cai, com o requisito violado' },
      { criterion: 'Cita um risco aceito ou uma consequência negativa da escolha' },
      { criterion: 'Diz que número ou requisito novo faria você rever a decisão' },
    ],
    modelAnswer: [
      'Escolhi a opção que cumpre todas as restrições duras: o custo total dela, contando o time, cabe no orçamento, a latência está dentro do limite, os pagamentos continuam com consistência forte e ela aguenta o pico com o time que temos. A opção de microsserviços cai por consistência eventual e por exigir mais gente do que temos; a outra cai por orçamento ou por escala.',
      'Aceito um risco: se o pico passar do limite ou o time mudar de tamanho, a decisão fica velha. Por isso registro no ADR um gatilho de revisão com números, e o estrangulamento deixa a porta aberta para extrair só o que pesar.',
    ],
    explanation: 'Quem explica a conta, a restrição que eliminou cada opção e o gatilho de revisão consegue defender a decisão, e perceber quando a IA errou.',
  },
};
