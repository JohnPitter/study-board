import type { AiMission, MissionParams, MissionRng } from '../types';

/*
 * MISSÃO COM IA — Liderança Técnica: "Proposta de um programa de estabilidade".
 * Missão SEM código: o aluno usa a IA para preparar uma RFC e um plano de influência com os números
 * da semente (incidentes, horas, custo, esforço) e confere ROI/payback, priorização por
 * impacto ÷ esforço, a ordem de alinhamento e as frases que escalam errado.
 * Convenções: 1 pessoa-semana = 40 h; payback = custo ÷ economia mensal;
 * ROI em 12 meses = (economia × 12 − custo) ÷ custo; prioridade = impacto ÷ esforço.
 */

const n = (p: MissionParams, k: string) => p[k] as number;
const s = (p: MissionParams, k: string) => String(p[k]);
const fmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
/** Número como o aluno digitaria (vírgula decimal, sem milhar). */
const typed = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');

const ITENS = ['Testes instáveis (flaky)', 'Pipeline lento', 'Alertas ruidosos', 'Runbooks de incidente'];
const IDX = [1, 2, 3, 4];

const GESTORES = ['Marina', 'Helena', 'Rafael', 'Camila'];
const VIZINHOS = ['Caio', 'Bruno', 'Paula', 'Diego'];
const PRODUTOS = ['Bianca', 'Fernando', 'Letícia', 'Otávio'];
const VPS = ['Ricardo', 'Sandra', 'Antônio', 'Vera'];
/** Nomes femininos das listas acima (para a concordância de "seu gestor" / "sua gestora"). */
const FEM = new Set(['Marina', 'Helena', 'Camila', 'Paula', 'Bianca', 'Letícia', 'Sandra', 'Vera']);

const horasMesOf = (p: MissionParams) => n(p, 'inc') * n(p, 'hInc');
const custoProblemaOf = (p: MissionParams) => horasMesOf(p) * n(p, 'custoHora');
/** Esforço e impacto de um item subconjunto (índices 1..4). */
const esfOf = (p: MissionParams, ids: number[]) => ids.reduce((a, i) => a + n(p, `esf${i}`), 0);
const impOf = (p: MissionParams, ids: number[]) => ids.reduce((a, i) => a + n(p, `imp${i}`), 0);
const custoOf = (p: MissionParams, esf: number) => esf * 40 * n(p, 'custoHora');
const econOf = (p: MissionParams, imp: number) => (custoProblemaOf(p) * imp) / 100;
/** Itens (1..4) em ordem de prioridade: impacto ÷ esforço, do maior para o menor. */
const prioridade = (p: MissionParams): number[] => [...IDX].sort((a, b) => n(p, `imp${b}`) / n(p, `esf${b}`) - n(p, `imp${a}`) / n(p, `esf${a}`));
/** Itens que cabem num esforço disponível, em ordem de prioridade (para no primeiro que não couber). */
const cabem = (p: MissionParams, disp: number): number[] => {
  const out: number[] = [];
  let soma = 0;
  for (const i of prioridade(p)) {
    if (soma + n(p, `esf${i}`) > disp) break;
    soma += n(p, `esf${i}`);
    out.push(i);
  }
  return out;
};

type Raw = {
  inc: number; hInc: number; custoHora: number; imp1: number; imp2: number; imp3: number; imp4: number;
  esf1: number; esf2: number; esf3: number; esf4: number; extraV: number;
  gestor: string; vizinho: string; produto: string; vp: string;
};

const sortear = (rng: MissionRng): Raw => ({
  inc: rng.pick([6, 8, 10, 12]),
  hInc: rng.pick([10, 12, 15, 20]),
  custoHora: rng.pick([80, 100, 120]),
  imp1: rng.pick([10, 15, 20, 25]),
  imp2: rng.pick([10, 15, 20, 25]),
  imp3: rng.pick([8, 10, 12, 15]),
  imp4: rng.pick([5, 8, 10, 12]),
  esf1: rng.pick([3, 4, 5, 6, 8]),
  esf2: rng.pick([3, 4, 5, 6, 8]),
  esf3: rng.pick([2, 3, 4, 5]),
  esf4: rng.pick([2, 3, 4]),
  extraV: rng.pick([2, 3, 4]),
  gestor: rng.pick(GESTORES),
  vizinho: rng.pick(VIZINHOS),
  produto: rng.pick(PRODUTOS),
  vp: rng.pick(VPS),
});

const valido = (p: MissionParams): boolean => {
  const E = esfOf(p, IDX);
  if (IDX.some((i) => n(p, `esf${i}`) * 10 > E * 4)) return false; // nenhum item passa de 40% do esforço
  const sc = IDX.map((i) => n(p, `imp${i}`) / n(p, `esf${i}`)).sort((a, b) => b - a);
  for (let i = 0; i + 1 < sc.length; i++) if (sc[i + 1] > sc[i] / 1.15) return false; // sem empates nem quase-empates
  const R = impOf(p, IDX);
  if (R < 45 || R > 80) return false;
  const pb = custoOf(p, E) / econOf(p, R);
  return pb >= 3 && pb <= 10;
};

const montar = (r: Raw): MissionParams => {
  const p: MissionParams = { ...r };
  const E = esfOf(p, IDX);
  const R = impOf(p, IDX);
  const custo = custoOf(p, E);
  const econ = econOf(p, R);
  const aiEcon = custoProblemaOf(p);
  const disp = E * 0.6;
  return {
    ...p,
    horasMes: horasMesOf(p),
    custoProblema: custoProblemaOf(p),
    esfTotal: E,
    impTotal: R,
    custo,
    econ,
    payback: custo / econ,
    roi12: ((econ * 12 - custo) / custo) * 100,
    // "Resposta de IA": supõe eliminar 100% das horas perdidas.
    aiPayback: Math.round((custo / aiEcon) * 10) / 10,
    aiRoi: ((aiEcon * 12 - custo) / custo) * 100,
    esfDisp: disp,
    gestorTit: FEM.has(r.gestor) ? 'sua gestora' : 'seu gestor',
  };
};

/** Semente reserva (conferida pelo script de prova). */
const RESERVA: Raw = {
  inc: 8, hInc: 15, custoHora: 100, imp1: 25, imp2: 15, imp3: 12, imp4: 8,
  esf1: 4, esf2: 6, esf3: 3, esf4: 3, extraV: 3,
  gestor: 'Marina', vizinho: 'Caio', produto: 'Bianca', vp: 'Ricardo',
};

export const mission: AiMission = {
  id: 'lideranca-missao',
  title: 'Missão com IA: proposta de um programa de estabilidade',
  summary: 'Prepare com a IA uma RFC com ROI e um plano de influência, e ache os erros de conta, de alinhamento e de métrica dela.',
  minutes: 40,
  passPercent: 70,

  params: {
    generate: (rng) => {
      for (let i = 0; i < 200; i++) {
        const p = montar(sortear(rng));
        if (valido(p)) return p;
      }
      return montar(RESERVA);
    },
    shown: [
      { key: 'inc', label: 'Incidentes por mês', format: '{inc}' },
      { key: 'hInc', label: 'Pessoa-horas por incidente', format: '{hInc} h' },
      { key: 'custoHora', label: 'Custo da hora de engenharia', format: 'R$ {custoHora}' },
      { key: 'imp1', label: 'Item 1: testes instáveis', format: '{imp1}% das horas · {esf1} pessoas-semana' },
      { key: 'imp2', label: 'Item 2: pipeline lento', format: '{imp2}% das horas · {esf2} pessoas-semana' },
      { key: 'imp3', label: 'Item 3: alertas ruidosos', format: '{imp3}% das horas · {esf3} pessoas-semana' },
      { key: 'imp4', label: 'Item 4: runbooks de incidente', format: '{imp4}% das horas · {esf4} pessoas-semana' },
      { key: 'gestor', label: 'Gestão direta', format: '{gestor} ({gestorTit})' },
      { key: 'vizinho', label: 'Líder do time vizinho (dono do pipeline)' },
      { key: 'produto', label: 'Gerente de produto' },
      { key: 'vp', label: 'VP de engenharia (decide o orçamento)' },
    ],
  },

  brief: [
    'Você é engenheiro(a) sênior e quer convencer a empresa a investir num **programa de estabilidade**: menos incidentes, menos interrupção do time. A IA vai ajudar a preparar a **proposta técnica (RFC)** e o plano de influência.',
    '**O problema hoje:** {inc} incidentes por mês, cada um consumindo {hInc} pessoa-horas de engenharia. A hora de engenharia custa R$ {custoHora}.',
    '**O programa tem quatro itens**, cada um com o impacto (percentual das horas perdidas que ele elimina) e o esforço (1 pessoa-semana = 40 h): (1) testes instáveis, {imp1}% e {esf1} pessoas-semana; (2) pipeline lento, {imp2}% e {esf2}; (3) alertas ruidosos, {imp3}% e {esf3}; (4) runbooks de incidente, {imp4}% e {esf4}.',
    '**Contas:** economia mensal = horas perdidas por mês × custo da hora × soma dos impactos; custo = pessoas-semana × 40 h × custo da hora; payback = custo ÷ economia mensal, em meses; ROI em 12 meses = (economia × 12 − custo) ÷ custo. Prioridade de cada item = impacto ÷ esforço.',
    '**Quem está no jogo:** {gestor} ({gestorTit}); o pipeline compartilhado é do time de {vizinho}; o produto é de {produto}; e quem decide o orçamento é {vp}, VP de engenharia.',
  ],
  deliverable: 'As horas perdidas, a economia, o custo, o payback e o ROI do programa; a ordem de prioridade dos itens; a ordem de alinhamento dos envolvidos; e as frases do rascunho que escalam errado. O app confere os números e as escolhas.',

  plan: {
    intro: 'Antes de abrir a IA, decida como provar valor, como priorizar e quem precisa ouvir a proposta primeiro. É isso que você vai cobrar dela.',
    questions: (p) => [
      {
        type: 'mcq',
        prompt: `Você precisa convencer o VP a financiar o programa. O problema hoje custa ${n(p, 'inc')} incidentes × ${n(p, 'hInc')} h × R$ ${n(p, 'custoHora')} por mês. Como você mostra o retorno?`,
        options: [
          'Payback = custo ÷ economia mensal, com as premissas à vista para o VP refazer a conta',
          'Dizendo que a qualidade vai melhorar muito',
          'Mostrando só o custo, porque economia é difícil de provar',
          'Citando quantas empresas grandes fazem o mesmo',
        ],
        answer: 0,
        explanation: 'O VP decide com dinheiro e prazo. Uma conta simples, com premissas explícitas, é fácil de contestar e por isso inspira confiança; adjetivo e comparação com outras empresas não são conta.',
      },
      {
        type: 'mcq',
        prompt: 'Com quatro itens e esforço limitado, como ordenar o que fazer primeiro?',
        options: [
          'Por impacto ÷ esforço, do maior para o menor',
          'Pelo menor esforço, para entregar logo',
          'Pelo item de que o time mais gosta',
          'Pelo maior impacto, ignorando o esforço',
        ],
        answer: 0,
        explanation: 'Só olhar o esforço favorece o que é fácil e pouco útil; só olhar o impacto favorece o que é caro. A razão entre os dois mostra o que rende mais por pessoa-semana.',
      },
      {
        type: 'order',
        prompt: 'Coloque o processo da proposta na ordem.',
        items: [
          'Levantar os dados (incidentes, horas, custo da hora)',
          'Montar a conta com as premissas explícitas',
          'Pré-alinhar em conversas individuais: a gestão direta, os donos dos sistemas afetados e quem decide o orçamento',
          'Abrir a RFC para comentários',
          'Decidir e registrar a decisão',
        ],
        explanation: 'Dados antes de opinião, conta antes de pedido, conversa individual antes da discussão aberta. A RFC aberta é para refinar, e não para surpreender ninguém: a decisão é registrada depois dela.',
      },
      {
        type: 'mcq',
        prompt: 'Qual destas é a melhor **métrica de sucesso** do programa?',
        options: [
          'Pessoa-horas de interrupção por mês e incidentes por mês, contra a linha de base de hoje',
          'Número de pull requests de melhoria mergeados',
          'Quantidade de documentos escritos',
          'Quantas pessoas leram a RFC',
        ],
        answer: 0,
        explanation: 'Métrica de vaidade mede atividade; métrica de resultado mede o que o problema custava. Ela precisa ter linha de base para provar que melhorou.',
      },
      {
        type: 'mcq',
        prompt: 'Como usar a IA para preparar a proposta?',
        options: [
          'Dar os números, pedir as objeções prováveis de cada pessoa envolvida e conferir as contas dela',
          'Pedir que ela invente os números para a proposta ficar convincente',
          'Mandar o texto dela direto ao VP, porque soa mais profissional',
          'Pedir só um resumo executivo sem os cálculos',
        ],
        answer: 0,
        explanation: 'A IA ajuda a antecipar objeções e a escrever com clareza, mas os números e o julgamento sobre as pessoas são seus. Conta não conferida é a forma mais rápida de perder credibilidade.',
      },
    ],
  },

  prompt: {
    intro: 'Agora a IA entra. Escreva o pedido com os números da sua semente e peça **as contas com premissas**, **as objeções prováveis** de cada pessoa e a **ordem de alinhamento**. O app confere se o pedido tem o essencial.',
    placeholder: 'Ex.: Quero propor um programa de estabilidade. Hoje são … incidentes por mês de … horas cada, a hora custa R$ … . Monte a conta de payback mostrando as premissas, liste as objeções que cada pessoa vai levantar e diga quem devo procurar antes de quem…',
    minChars: 250,
    checks: [
      { label: 'Cita os incidentes por mês ({inc})', anyOf: ['{inc} incidentes', '{inc} por mes', '{inc} incident', '{inc} ao mes'] },
      { label: 'Cita as horas por incidente ({hInc} h)', anyOf: ['{hInc} h', '{hInc}h', '{hInc} horas', '{hInc} pessoa'] },
      { label: 'Cita o custo da hora (R$ {custoHora})', anyOf: ['{custoHora}'] },
      { label: 'Pede payback ou ROI', anyOf: ['payback', 'roi', 'retorno'] },
      { label: 'Pede para mostrar as premissas e as contas', anyOf: ['premissa', 'suposi', 'conta', 'passo a passo', 'mostre'] },
      { label: 'Pede as objeções prováveis das pessoas envolvidas', anyOf: ['objec', 'resistenc', 'critique', 'contra-argument', 'vai discordar', 'vao discordar'] },
      { label: 'Fala do alinhamento ({gestor}, {gestorTit}, ou a ordem de quem procurar)', anyOf: ['{gestor}', 'gestor', 'alinh', 'quem procurar', 'quem consultar'] },
    ],
    rubric: [
      { criterion: 'Traz os números da sua semente, com unidades' },
      { criterion: 'Pede o payback e o ROI mostrando as premissas, e não só o resultado' },
      { criterion: 'Pede as objeções prováveis de cada pessoa envolvida' },
      { criterion: 'Pergunta a ordem em que cada pessoa deve ser procurada' },
      { criterion: 'Pede uma métrica de resultado, com linha de base, e não de atividade' },
    ],
  },

  result: {
    kind: 'design',
    intro: 'Entregue as contas, a ordem de prioridade, a ordem de alinhamento e a análise do rascunho. Os valores estão em reais; as numéricas aceitam uma margem pequena.',
    passPercent: 70,
    questions: (p) => {
      const ord = prioridade(p);
      const gestor = s(p, 'gestor');
      const vizinho = s(p, 'vizinho');
      const produto = s(p, 'produto');
      const vp = s(p, 'vp');
      const tit = s(p, 'gestorTit');
      return [
        {
          type: 'numeric',
          prompt: 'Quantas **pessoa-horas por mês** o problema consome hoje?',
          answer: n(p, 'horasMes'),
          tolerancePercent: 1,
          unit: 'h/mês',
          explanation: `${n(p, 'inc')} incidentes × ${n(p, 'hInc')} h = ${fmt(n(p, 'horasMes'))} h/mês.`,
        },
        {
          type: 'numeric',
          prompt: 'Qual a **economia mensal** do programa com os quatro itens? (horas perdidas × custo da hora × soma dos impactos)',
          answer: n(p, 'econ'),
          tolerancePercent: 2,
          unit: 'R$/mês',
          explanation: `${fmt(n(p, 'horasMes'))} h × R$ ${n(p, 'custoHora')} = R$ ${fmt(n(p, 'custoProblema'))} por mês de problema; o programa elimina ${n(p, 'impTotal')}% disso: R$ ${fmt(n(p, 'econ'))}.`,
        },
        {
          type: 'numeric',
          prompt: 'Qual o **custo do programa** (todos os itens)?',
          answer: n(p, 'custo'),
          tolerancePercent: 1,
          unit: 'R$',
          explanation: `${n(p, 'esfTotal')} pessoas-semana × 40 h × R$ ${n(p, 'custoHora')} = R$ ${fmt(n(p, 'custo'))}.`,
        },
        {
          type: 'numeric',
          prompt: 'Qual o **payback**, em meses?',
          answer: n(p, 'payback'),
          tolerancePercent: 3,
          unit: 'meses',
          explanation: `R$ ${fmt(n(p, 'custo'))} ÷ R$ ${fmt(n(p, 'econ'))} por mês = ${fmt(n(p, 'payback'))} meses.`,
        },
        {
          type: 'numeric',
          prompt: 'Qual o **ROI em 12 meses**, em %? ((economia × 12 − custo) ÷ custo)',
          answer: n(p, 'roi12'),
          tolerancePercent: 3,
          unit: '%',
          explanation: `(R$ ${fmt(n(p, 'econ'))} × 12 − R$ ${fmt(n(p, 'custo'))}) ÷ R$ ${fmt(n(p, 'custo'))} = ${fmt(n(p, 'roi12'))}%.`,
        },
        {
          type: 'order',
          prompt: 'Ordene os itens do programa por **prioridade** (impacto ÷ esforço, do maior para o menor).',
          items: ord.map((i) => ITENS[i - 1]),
          explanation: `Impacto ÷ esforço: ${ord.map((i) => `${ITENS[i - 1]} = ${fmt(n(p, `imp${i}`) / n(p, `esf${i}`))}`).join('; ')}.`,
        },
        {
          type: 'order',
          prompt: 'Ordene **quem consultar antes de quem** (do primeiro ao último).',
          items: [
            `${gestor} (${tit}): o plano e o pedido, antes de qualquer outra pessoa`,
            `${vizinho} (dono do pipeline) e ${produto} (produto): o que muda no sistema e no roadmap`,
            `${vp}, VP de engenharia: o pedido de orçamento, em conversa individual, já com os donos alinhados`,
            'Todos os times: a RFC aberta, para refinar antes de registrar a decisão',
          ],
          explanation: 'A gestão direta nunca deve ser surpreendida por cima. Depois vêm os donos do que vai mudar (pipeline e roadmap, na mesma rodada), depois quem decide o orçamento e, por último, a RFC aberta para todos, que refina a proposta antes de a decisão ser registrada. Cada pessoa precisa ouvir o pedido de você antes de ouvir de outra pessoa.',
        },
        {
          type: 'multi',
          prompt: 'Quais frases do rascunho de e-mail **escalam errado** (pulam alguém, culpam ou pressionam)?',
          options: [
            'Proponho começar pelo item de maior impacto por pessoa-semana; as premissas da conta estão anexas.',
            `Se ${gestor} não responder até sexta, vou direto para ${vp}.`,
            `O pipeline do time de ${vizinho} é a causa da maioria dos incidentes; eles precisam consertar.`,
            `${vizinho}, antes de abrir a RFC queria ouvir você sobre o que muda no pipeline compartilhado.`,
            `Copiei ${vp}, VP de engenharia, neste e-mail para dar prioridade à decisão.`,
            `${gestor}, já tenho a conta com as premissas; pode revisar antes de eu falar com ${produto}?`,
          ],
          answers: [1, 2, 4],
          explanation: 'Passar por cima do gestor, culpar o time vizinho e copiar o VP para pressionar escalam errado: destroem confiança e fazem a conversa virar disputa. As outras frases abrem o diálogo com dados e na ordem certa.',
        },
      ];
    },
    aiAttempt: (p) => [
      { type: 'numeric', text: typed(n(p, 'horasMes')) },
      { type: 'numeric', text: typed(n(p, 'custoProblema')) },
      { type: 'numeric', text: typed(n(p, 'custo')) },
      { type: 'numeric', text: typed(n(p, 'aiPayback')) },
      { type: 'numeric', text: typed(n(p, 'aiRoi')) },
      { type: 'order', order: [...IDX].map((_, i) => i).reverse() },
      { type: 'order', order: [2, 0, 1, 3] },
      { type: 'multi', choices: [1, 4] },
    ],
  },

  aiAnswer: {
    intro: 'Ótima ideia! Aqui está o plano completo, pronto para enviar:',
    lang: 'text',
    lines: [
      'Hoje são {inc} incidentes por mês com {hInc} pessoa-horas cada: {horasMes|n} h por mês, ou R$ {custoProblema|n} por mês.',
      'O programa soma {esfTotal} pessoas-semana, ou R$ {custo|n} de esforço ({esfTotal} × 40 h × R$ {custoHora}).',
      'Economia: se o programa eliminar todas essas horas, são R$ {custoProblema|n} por mês, então o payback é R$ {custo|n} ÷ R$ {custoProblema|n} = {aiPayback} meses.',
      'Prioridade: comece pelo item de menor esforço e siga em ordem crescente de esforço.',
      'Alinhamento: envie a RFC direto para {vp}; {gestor} ({gestorTit}) vê depois, para não atrasar.',
      'Anexe as premissas (incidentes por mês, horas por incidente e custo da hora) para o VP poder refazer a conta.',
      'Métrica de sucesso: número de pull requests de melhoria mergeados e de documentos publicados por sprint.',
      'No e-mail, prometa: incidentes zerados em 6 semanas.',
      'Depois do primeiro mês, compare com a linha de base e ajuste a meta.',
    ],
    errors: [
      {
        line: 3,
        kind: 'estimativa',
        why: 'Supôs eliminar 100% das horas perdidas. O programa elimina {impTotal}%: a economia é R$ {econ|n} por mês e o payback é R$ {custo|n} ÷ R$ {econ|n} ≈ {payback|n} meses, não {aiPayback}.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 3: qual é o payback correto?',
          options: [
            `≈ ${fmt(n(p, 'payback'))} meses (custo ÷ economia, com ${n(p, 'impTotal')}% das horas eliminadas)`,
            `${fmt(n(p, 'aiPayback'))} meses (supondo eliminar 100% das horas)`,
            `≈ ${fmt(n(p, 'payback') * 2)} meses (dobrando por segurança)`,
            'Não dá para calcular payback sem mais dados',
          ],
          answer: 0,
          explanation: 'Economia = problema × impacto. Supor 100% de eliminação infla a economia e encurta o payback; o VP vai refazer a conta e achar o buraco.',
        }),
      },
      {
        line: 4,
        kind: 'logica',
        why: 'Priorizar só por esforço favorece o que é fácil e pouco útil. A ordem certa é impacto ÷ esforço, do maior para o menor.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 4: qual critério ordena o que fazer primeiro?',
          options: [
            'Impacto ÷ esforço, do maior para o menor',
            'Menor esforço primeiro',
            'Maior esforço primeiro, para tirar o difícil da frente',
            'A ordem em que os itens foram citados',
          ],
          answer: 0,
          explanation: 'A razão impacto ÷ esforço mede quanto de resultado se compra por pessoa-semana. Com esforço escasso, isso é o que importa.',
        }),
      },
      {
        line: 5,
        kind: 'tradeoff',
        why: 'Passa por cima da gestão direta: {gestor} precisa ouvir o pedido de você, antes de qualquer pessoa acima; ser surpreendido por cima custa confiança, e confiança é o que sustenta a proposta.',
        fix: (p) => ({
          type: 'mcq',
          prompt: `Linha 5: quem deve ouvir a proposta primeiro, antes de ${s(p, 'vp')} (VP de engenharia)?`,
          options: [
            `${s(p, 'gestor')} (${s(p, 'gestorTit')}), e depois os donos dos sistemas afetados`,
            `${s(p, 'vp')} direto, porque decide o orçamento`,
            'Todos os times ao mesmo tempo, num anúncio geral',
            'Ninguém: publique e veja quem comenta',
          ],
          answer: 0,
          explanation: 'Pré-alinhar em conversas individuais, da pessoa mais próxima para a mais distante, evita surpresas e dá a cada um a chance de ajudar a proposta antes de criticá-la.',
        }),
      },
      {
        line: 7,
        kind: 'logica',
        why: 'Métrica de vaidade: mede atividade (PRs e documentos), não resultado. O sucesso deste programa é menos pessoa-horas de interrupção e menos incidentes por mês, contra a linha de base de hoje.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 7: qual métrica prova que o programa funcionou?',
          options: [
            'Pessoa-horas de interrupção e incidentes por mês, contra a linha de base',
            'Quantidade de pull requests de melhoria',
            'Número de documentos publicados',
            'Satisfação de quem leu a RFC',
          ],
          answer: 0,
          explanation: 'Uma métrica de resultado precisa de linha de base e de meta. Atividade é fácil de inflar e não diz se o problema diminuiu.',
        }),
      },
      {
        line: 8,
        kind: 'estimativa',
        why: 'Promete um prazo sem dado: “incidentes zerados em 6 semanas” não tem base e vira cobrança. O certo é prometer uma faixa, com a premissa por trás, e revisar com os dados.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 8: como tratar o resultado esperado no e-mail?',
          options: [
            'Prometer uma faixa (ex.: redução de X a Y% das horas), com as premissas e a data de revisão',
            'Prometer zerar os incidentes para convencer o VP',
            'Não falar em resultado, só em esforço',
            'Prometer o que o VP quiser ouvir',
          ],
          answer: 0,
          explanation: 'Credibilidade vem de prometer menos do que se consegue e de mostrar como cada número foi calculado. Uma promessa sem dado é a primeira a ser cobrada e a primeira a quebrar.',
        }),
      },
    ],
  },

  twists: [
    {
      id: 'vp-corta-40',
      title: 'O VP corta 40%',
      text: '{vp}, VP de engenharia, **corta o orçamento do programa em 40%**: o esforço disponível cai para 60% do previsto, ou seja, **{esfDisp|n} pessoas-semana**. Os itens entram em ordem de prioridade, até o primeiro que não couber.',
      questions: (p) => {
        const ids = cabem(p, n(p, 'esfDisp'));
        const esf = esfOf(p, ids);
        const imp = impOf(p, ids);
        const novoPb = custoOf(p, esf) / econOf(p, imp);
        return [
          {
            type: 'multi',
            prompt: `Quais itens **cabem** em ${fmt(n(p, 'esfDisp'))} pessoas-semana, na ordem de prioridade?`,
            options: ITENS,
            answers: ids.map((i) => i - 1),
            explanation: `Na ordem de prioridade (${prioridade(p).map((i) => ITENS[i - 1]).join(', ')}) cabem ${ids.map((i) => ITENS[i - 1]).join(', ')}, num total de ${esf} pessoas-semana.`,
          },
          {
            type: 'numeric',
            prompt: 'Qual o **novo payback** do programa reduzido, em meses?',
            answer: novoPb,
            tolerancePercent: 3,
            unit: 'meses',
            explanation: `Custo: ${esf} × 40 × R$ ${n(p, 'custoHora')} = R$ ${fmt(custoOf(p, esf))}. Economia: R$ ${fmt(n(p, 'custoProblema'))} × ${imp}% = R$ ${fmt(econOf(p, imp))} por mês. Payback ≈ ${fmt(novoPb)} meses.`,
          },
          {
            type: 'aberta',
            prompt: `O que você diz para ${s(p, 'vp')} e o que fica de fora? 2 a 4 frases.`,
            minChars: 80,
            rubric: [
              { criterion: 'Cita o número novo (esforço disponível ou payback do programa reduzido)' },
              { criterion: 'Diz o que corta e por quê, pela prioridade (impacto ÷ esforço)' },
              { criterion: 'Diz o que o corte custa e quando você revisita o que ficou de fora' },
            ],
            modelAnswer: [
              `Com ${fmt(n(p, 'esfDisp'))} pessoas-semana mantenho ${ids.map((i) => ITENS[i - 1]).join(', ')}, que têm o melhor impacto por esforço, e o payback fica em cerca de ${fmt(novoPb)} meses. O que sai fica sem tratamento por enquanto, e proponho rever depois do primeiro mês com os dados da linha de base.`,
            ],
            explanation: 'Corte de orçamento não é derrota: com a prioridade e a conta prontas, você mostra o melhor uso do que sobrou.',
          },
        ];
      },
    },
    {
      id: 'vizinho-discorda',
      title: 'O time vizinho discorda em público',
      text: '{vizinho}, líder do time dono do pipeline, **discorda publicamente na RFC**: diz que a mudança custa **{extraV} pessoas-semana** ao time dele e atrasa o roadmap. Some esse custo ao programa.',
      questions: (p) => {
        const custoNovo = custoOf(p, n(p, 'esfTotal') + n(p, 'extraV'));
        const novoPb = custoNovo / n(p, 'econ');
        return [
          {
            type: 'numeric',
            prompt: 'Qual o **novo payback**, em meses, contando o custo do time vizinho?',
            answer: novoPb,
            tolerancePercent: 3,
            unit: 'meses',
            explanation: `Custo: (${n(p, 'esfTotal')} + ${n(p, 'extraV')}) × 40 × R$ ${n(p, 'custoHora')} = R$ ${fmt(custoNovo)}. Payback: R$ ${fmt(custoNovo)} ÷ R$ ${fmt(n(p, 'econ'))} ≈ ${fmt(novoPb)} meses.`,
          },
          {
            type: 'mcq',
            prompt: 'Qual a melhor **primeira resposta** ao comentário público?',
            options: [
              'Agradecer, reconhecer o custo com o número deles, e convidar para uma conversa direta para ajustar o plano',
              'Rebater ponto a ponto no mesmo thread até ele concordar',
              'Levar a discussão ao VP, com o seu gestor em cópia',
              'Apagar o comentário e seguir com o plano',
            ],
            answer: 0,
            explanation: 'Desacordo público se resolve em privado, com o custo dele na conta. Brigar no thread ou escalar fazem a RFC virar disputa e queimam a relação com quem é dono do sistema.',
          },
          {
            type: 'aberta',
            prompt: `O que você muda na proposta depois de ouvir ${s(p, 'vizinho')}? 2 a 4 frases.`,
            minChars: 80,
            rubric: [
              { criterion: 'Reconhece o custo do outro time e o inclui na conta' },
              { criterion: 'Propõe um ajuste concreto (escopo, prazo ou ajuda do seu time)' },
              { criterion: 'Diz como vai registrar o acordo na RFC' },
            ],
            modelAnswer: [
              `Incluo as ${n(p, 'extraV')} pessoas-semana do time de ${s(p, 'vizinho')} na conta e o payback vai para cerca de ${fmt(novoPb)} meses. Ofereço ajuda do meu time na parte que mexe no pipeline e combino uma janela que não atrase o roadmap deles. Registro o acordo na RFC, para que ninguém seja surpreendido.`,
            ],
            explanation: 'Objeção de quem é dono do sistema é informação. Transformar o custo dele em número e em ajuste concreto desarma o conflito.',
          },
        ];
      },
    },
    {
      id: 'metade-do-previsto',
      title: 'O primeiro mês entrega metade',
      text: 'Depois do primeiro mês, os dados mostram que o programa elimina só **metade** das horas que você previu. O custo continua o mesmo.',
      questions: (p) => {
        const novoPb = n(p, 'custo') / (n(p, 'econ') / 2);
        return [
          {
            type: 'numeric',
            prompt: 'Qual o **novo payback**, em meses?',
            answer: novoPb,
            tolerancePercent: 3,
            unit: 'meses',
            explanation: `A economia cai para R$ ${fmt(n(p, 'econ') / 2)} por mês; R$ ${fmt(n(p, 'custo'))} ÷ R$ ${fmt(n(p, 'econ') / 2)} ≈ ${fmt(novoPb)} meses (o dobro).`,
          },
          {
            type: 'mcq',
            prompt: 'O que fazer com a notícia?',
            options: [
              'Atualizar a conta, mostrar o novo payback com os dados e propor um ajuste de escopo ou de meta',
              'Esconder o número até o resultado melhorar',
              'Prometer recuperar o atraso no próximo mês',
              'Culpar quem não adotou as mudanças',
            ],
            answer: 0,
            explanation: 'Transparência com dado mantém a credibilidade para a próxima proposta. Esconder ou culpar custa mais do que o número ruim.',
          },
          {
            type: 'aberta',
            prompt: 'Como você comunica isso ao VP? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Começa pelo número novo e pela conclusão, não pela história' },
              { criterion: 'Explica o que os dados mostraram, sem culpar ninguém' },
              { criterion: 'Propõe uma decisão ou um próximo passo com data' },
            ],
            modelAnswer: [
              `O primeiro mês mostrou metade da redução prevista, e o payback passa para cerca de ${fmt(novoPb)} meses. Os dados indicam que parte dos itens ainda não foi adotada. Proponho concentrar o esforço nos itens que já mostraram resultado e rever a meta na próxima revisão, com data marcada.`,
            ],
            explanation: 'Um relatório curto, com a conclusão primeiro e sem culpados, é o que mantém a credibilidade quando o número é ruim.',
          },
        ];
      },
    },
  ],

  teachBack: {
    type: 'aberta',
    prompt: 'Explique para um colega que vai propor algo parecido, em 1 ou 2 parágrafos, como você montou a conta, definiu a ordem de alinhamento e o que cobrou da IA. Use suas palavras.',
    minChars: 250,
    rubric: [
      { criterion: 'Mostra a conta do payback (custo ÷ economia) com as premissas' },
      { criterion: 'Explica a priorização por impacto ÷ esforço' },
      { criterion: 'Explica por que o gestor vem primeiro e o VP vem depois do alinhamento' },
      { criterion: 'Cita uma métrica de resultado, e não de vaidade' },
      { criterion: 'Diz o que conferiu ou corrigiu na resposta da IA' },
    ],
    modelAnswer: [
      'Calculei as horas perdidas por mês, multipliquei pelo custo da hora e pelo impacto do programa para chegar à economia mensal, e dividi o custo do esforço por ela para achar o payback. Deixei as premissas à vista para que o VP possa refazer a conta. Ordenei os itens por impacto ÷ esforço, e não só pelo que era mais fácil.',
      'Para o alinhamento, comecei pelo meu gestor, depois pelos donos dos sistemas afetados e pelo produto, e só então levei ao VP e abri a RFC, para ninguém ser surpreendido. Medi o sucesso em horas de interrupção contra a linha de base. Da IA, corrigi a conta que supunha 100% de eliminação, a ordem por esforço, o atalho ao VP, a métrica de vaidade e a promessa de prazo sem dado.',
    ],
    explanation: 'Quem consegue explicar a conta, a ordem de alinhamento e as correções à IA mostra que entendeu a proposta, e não só que a copiou.',
  },
};
