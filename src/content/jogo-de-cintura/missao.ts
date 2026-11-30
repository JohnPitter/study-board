import type { AiMission, MissionParams, MissionRng } from '../types';

/*
 * MISSÃO COM IA — Criatividade e Jogo de Cintura: "Quinta às 16h, demo na sexta às 10h".
 * Missão SEM código: o aluno usa a IA como parceira de brainstorm numa situação apertada (dois
 * pedidos em conflito, prazo curto, capacidade limitada) e confere o que cabe, as ideias que
 * respeitam as restrições e a ordem da comunicação.
 * Convenção: capacidade líquida = pessoas × horas × (1 − reserva); livre = líquida − hotfix de
 * segurança − teste de rollback; os pedidos entram em ordem de prioridade até o primeiro que não couber.
 */

const n = (p: MissionParams, k: string) => p[k] as number;
const s = (p: MissionParams, k: string) => String(p[k]);
const fmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
/** Número como o aluno digitaria (vírgula decimal, sem milhar). */
const typed = (v: number) => String(Math.round(v * 100) / 100).replace('.', ',');

const PEDIDOS = ['Comercial: a feature da demo', 'Suporte: o bug que mais gera chamados', 'A melhoria de desempenho', 'O refactor pendente'];
const HKEYS = ['hCom', 'hSup', 'hMel', 'hRef'];

const brutaOf = (p: MissionParams) => n(p, 'pessoas') * n(p, 'horasPP');
const liquidaOf = (p: MissionParams, bruta = brutaOf(p)) => bruta * (1 - n(p, 'reserva') / 100);
const livreOf = (p: MissionParams, bruta = brutaOf(p), extra = 0) => liquidaOf(p, bruta) - n(p, 'hSeg') - n(p, 'hRoll') - extra;
/** Quantos pedidos (em ordem de prioridade) cabem em `livre` horas. */
const cabemEm = (p: MissionParams, livre: number): number => {
  let soma = 0;
  let c = 0;
  for (const k of HKEYS) {
    if (soma + n(p, k) > livre + 1e-9) break;
    soma += n(p, k);
    c++;
  }
  return c;
};
const usadoEm = (p: MissionParams, c: number) => HKEYS.slice(0, c).reduce((a, k) => a + n(p, k), 0);

type Raw = {
  pessoas: number; horasPP: number; reserva: number; hSeg: number; hRoll: number;
  hCom: number; hSup: number; hMel: number; hRef: number;
  perdaH: number; hBug: number; perdPP: number;
  comercial: string; suporte: string; po: string;
};

const sortear = (rng: MissionRng): Raw => ({
  pessoas: rng.pick([2, 3, 4]),
  horasPP: rng.pick([8, 10, 12]),
  reserva: rng.pick([15, 20, 25]),
  hSeg: rng.pick([3, 4, 6]),
  hRoll: rng.pick([2, 3]),
  hCom: rng.pick([6, 8, 10, 12]),
  hSup: rng.pick([4, 6, 8]),
  hMel: rng.pick([3, 4, 6]),
  hRef: rng.pick([6, 8, 10]),
  perdaH: rng.pick([4, 6]),
  hBug: rng.pick([3, 4, 5]),
  perdPP: rng.pick([2, 3]),
  comercial: rng.pick(['Rodrigo', 'Tatiane', 'Marcos', 'Juliana']),
  suporte: rng.pick(['Aline', 'Eduardo', 'Renata', 'Gustavo']),
  po: rng.pick(['Thiago', 'Patrícia', 'Leandro', 'Mônica']),
});

const montar = (r: Raw): MissionParams => {
  const p: MissionParams = { ...r };
  const bruta = brutaOf(p);
  const liquida = liquidaOf(p);
  const livre = livreOf(p);
  const c = cabemEm(p, livre);
  return {
    ...p,
    bruta,
    reservaH: bruta - liquida,
    liquida,
    livre,
    cabeN: c,
    usado: usadoEm(p, c),
    sobra: livre - usadoEm(p, c),
    // "Resposta de IA": ignora a reserva e o teste de rollback.
    aiLivre: bruta - n(p, 'hSeg'),
    // Curvas.
    livrePessoa: livreOf(p, bruta - n(p, 'perdaH')),
    livreBug: livreOf(p, bruta, n(p, 'hBug')),
    livrePrazo: livreOf(p, n(p, 'pessoas') * (n(p, 'horasPP') - n(p, 'perdPP'))),
  };
};

const valido = (p: MissionParams): boolean => {
  const c = n(p, 'cabeN');
  if (c < 1 || c > 3) return false;
  if (n(p, 'livrePessoa') < 0 || n(p, 'livreBug') < 0 || n(p, 'livrePrazo') < 0) return false;
  // As curvas precisam mexer na conta: pelo menos 1 delas tira um pedido do que cabia.
  const afeta = [n(p, 'livrePessoa'), n(p, 'livreBug'), n(p, 'livrePrazo')].some((l) => cabemEm(p, l) < c);
  return afeta;
};

/** Semente reserva (conferida pelo script de prova). */
const RESERVA: Raw = {
  pessoas: 3, horasPP: 10, reserva: 20, hSeg: 4, hRoll: 2, hCom: 8, hSup: 6, hMel: 4, hRef: 8,
  perdaH: 4, hBug: 4, perdPP: 2, comercial: 'Rodrigo', suporte: 'Aline', po: 'Thiago',
};

export const mission: AiMission = {
  id: 'jogo-de-cintura-missao',
  title: 'Missão com IA: sexta, 10h, e dois pedidos em conflito',
  summary: 'Use a IA como parceira de brainstorm numa semana apertada, escolha só as ideias que respeitam segurança e ética e ache as gambiarras, promessas e culpas que ela sugere.',
  minutes: 35,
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
      { key: 'pessoas', label: 'Pessoas no time', format: '{pessoas}' },
      { key: 'horasPP', label: 'Horas úteis por pessoa até a entrega', format: '{horasPP} h' },
      { key: 'reserva', label: 'Reserva para imprevistos', format: '{reserva}%' },
      { key: 'hSeg', label: 'Hotfix de segurança (inegociável)', format: '{hSeg} h' },
      { key: 'hRoll', label: 'Teste de rollback (inegociável)', format: '{hRoll} h' },
      { key: 'hCom', label: 'Pedido 1: feature da demo (Comercial)', format: '{hCom} h' },
      { key: 'hSup', label: 'Pedido 2: bug dos chamados (Suporte)', format: '{hSup} h' },
      { key: 'hMel', label: 'Pedido 3: melhoria de desempenho', format: '{hMel} h' },
      { key: 'hRef', label: 'Pedido 4: refactor pendente', format: '{hRef} h' },
      { key: 'comercial', label: 'Pessoa do Comercial' },
      { key: 'suporte', label: 'Pessoa do Suporte' },
      { key: 'po', label: 'Responsável pelo produto (define a prioridade)' },
    ],
  },

  brief: [
    '**Quinta, 16h.** A demo para um cliente grande é **sexta às 10h**. O time tem **{pessoas} pessoas**, e cada uma tem **{horasPP} h** úteis até a entrega. A IA vai ser sua parceira de brainstorm: você pede ideias e ela ajuda a pensar, mas a decisão e a conta são suas.',
    '**Regras do time:** reserve **{reserva}%** da capacidade para imprevistos. Dois itens são inegociáveis para o que for ao ar: o **hotfix de segurança** ({hSeg} h) e o **teste de rollback** ({hRoll} h).',
    '**Pedidos em conflito**, na ordem de prioridade que {po}, responsável pelo produto, definiu: (1) {comercial}, do Comercial, quer a feature da demo ({hCom} h); (2) {suporte}, do Suporte, quer a correção do bug que mais gera chamados ({hSup} h); (3) a melhoria de desempenho ({hMel} h); (4) o refactor pendente ({hRef} h). Os pedidos entram em ordem de prioridade, até o primeiro que não couber.',
    '**Tarefa:** descubra o que dá para entregar, escolha as ideias que respeitam as restrições (ética, segurança e prazo) e planeje a ordem da comunicação.',
  ],
  deliverable: 'A capacidade líquida e as horas livres, quais pedidos cabem, as ideias de brainstorm que respeitam as restrições, a ordem da comunicação e o que dizer a quem ficou de fora. O app confere os números e as escolhas.',

  plan: {
    intro: 'Antes de abrir a IA, decida a conta, o que não se negocia e como usar a IA para ter ideias sem entregar o julgamento a ela.',
    questions: (p) => [
      {
        type: 'mcq',
        prompt: `Com ${n(p, 'pessoas')} pessoas e ${n(p, 'horasPP')} h por pessoa, como se calcula o que sobra para os **pedidos**?`,
        options: [
          'pessoas × horas × (1 − reserva), menos o hotfix de segurança e o teste de rollback',
          'pessoas × horas, sem reserva, porque dá para fazer hora extra',
          'pessoas × horas ÷ número de pedidos',
          'só o maior pedido, porque o resto é secundário',
        ],
        answer: 0,
        explanation: 'A reserva existe porque imprevistos acontecem e o que é inegociável sai antes de tudo. O que sobra é o que dá para prometer.',
      },
      {
        type: 'multi',
        prompt: 'O que **não se corta** para ganhar tempo?',
        options: [
          'O hotfix de segurança',
          'O teste de rollback do que for ao ar',
          'Avisar quem vai ficar de fora, e cedo',
          'O refactor pendente',
          'O pedido do Comercial',
        ],
        answers: [0, 1, 2],
        explanation: 'Corta-se escopo, não segurança nem honestidade. Um pedido ou um refactor adia; pular o rollback ou esconder o atraso cria um risco que cai no colo de outra pessoa.',
      },
      {
        type: 'mcq',
        prompt: 'Qual a melhor forma de usar a IA como parceira de brainstorm aqui?',
        options: [
          'Pedir muitas opções, depois pedir que ela critique cada uma contra as restrições, e conferir as contas dela',
          'Pedir “o que eu faço?” e seguir a primeira resposta',
          'Pedir só a opção mais rápida de entregar',
          'Pedir que ela escolha entre o Comercial e o Suporte',
        ],
        answer: 0,
        explanation: 'Divergir (muitas opções) e convergir (filtrar por critério) são dois momentos. A IA é boa em divergir; o filtro de segurança, ética e prazo precisa de você.',
      },
      {
        type: 'order',
        prompt: 'Coloque o raciocínio na ordem.',
        items: [
          'Listar as restrições (segurança, ética, prazo)',
          'Calcular o que cabe no prazo',
          'Gerar muitas opções com a IA, sem julgar',
          'Filtrar as opções pelas restrições',
          'Comunicar o plano, começando por quem decide',
        ],
        explanation: 'Restrições e conta vêm antes das ideias: assim o brainstorm gera opções dentro do possível. A comunicação fecha o ciclo.',
      },
      {
        type: 'mcq',
        prompt: 'Você percebe que não cabe tudo. Qual a atitude certa?',
        options: [
          'Cortar escopo pela prioridade, avisar cedo quem fica de fora e dizer quando entra',
          'Prometer tudo e torcer para dar certo',
          'Esperar sexta de manhã para ver se alguém percebe',
          'Pular o teste para tentar caber tudo',
        ],
        answer: 0,
        explanation: 'Avisar cedo transforma um problema em uma decisão compartilhada. Avisar tarde, ou nunca, transforma o mesmo problema numa surpresa.',
      },
    ],
  },

  prompt: {
    intro: 'Agora a IA entra. Escreva o pedido com os números da sua semente e peça **opções variadas** e **a crítica de cada uma** contra as restrições. O app confere se o pedido tem o essencial.',
    placeholder: 'Ex.: Tenho um time de … pessoas, … horas cada até sexta, e dois pedidos em conflito. Me dê 8 ideias bem diferentes, e depois critique cada uma pelo risco de segurança, de ética e de prazo, mostrando as contas…',
    minChars: 250,
    checks: [
      { label: 'Cita o time ({pessoas} pessoas)', anyOf: ['{pessoas} pessoas', 'time de {pessoas}', '{pessoas} devs', '{pessoas} engenheiros', 'equipe de {pessoas}'] },
      { label: 'Cita as horas por pessoa ({horasPP} h)', anyOf: ['{horasPP} h', '{horasPP}h', '{horasPP} horas'] },
      { label: 'Cita a reserva ({reserva}%)', anyOf: ['{reserva}%'] },
      { label: 'Cita o teste de rollback', anyOf: ['rollback'] },
      { label: 'Lista as restrições (segurança, ética, prazo)', anyOf: ['seguranca', 'etica', 'restric'] },
      { label: 'Pede opções variadas (alternativas, ideias)', anyOf: ['alternativa', 'opcoes', 'ideias', 'brainstorm'] },
      { label: 'Pede a crítica de cada opção (riscos, o que pode dar errado)', anyOf: ['critique', 'critica', 'riscos', 'o que pode dar errado', 'pontos fracos'] },
      { label: 'Pede para mostrar as contas', anyOf: ['conta', 'calcul', 'passo a passo', 'mostre'] },
    ],
    rubric: [
      { criterion: 'Traz os números da sua semente (pessoas, horas, reserva, itens inegociáveis)' },
      { criterion: 'Diz as restrições que nenhuma ideia pode violar (segurança, ética, prazo)' },
      { criterion: 'Pede muitas opções diferentes antes de pedir uma recomendação' },
      { criterion: 'Pede que a IA critique cada opção contra as restrições' },
      { criterion: 'Pede para ver as contas, em vez de aceitar o “dá tempo” dela' },
    ],
  },

  result: {
    kind: 'design',
    intro: 'Entregue a conta, o que cabe, as ideias aceitáveis e a ordem da comunicação. As horas aceitam uma margem pequena.',
    passPercent: 70,
    questions: (p) => {
      const c = n(p, 'cabeN');
      const nao = c < 4 ? PEDIDOS[c] : '';
      return [
        {
          type: 'numeric',
          prompt: 'Qual a **capacidade líquida** do time, em horas, depois da reserva?',
          answer: n(p, 'liquida'),
          tolerancePercent: 1,
          unit: 'h',
          explanation: `${n(p, 'pessoas')} × ${n(p, 'horasPP')} = ${n(p, 'bruta')} h; menos ${n(p, 'reserva')}% de reserva (${fmt(n(p, 'reservaH'))} h) = ${fmt(n(p, 'liquida'))} h.`,
        },
        {
          type: 'numeric',
          prompt: 'Quantas **horas livres** sobram para os pedidos, depois do hotfix de segurança e do teste de rollback?',
          answer: n(p, 'livre'),
          tolerancePercent: 1,
          unit: 'h',
          explanation: `${fmt(n(p, 'liquida'))} − ${n(p, 'hSeg')} (segurança) − ${n(p, 'hRoll')} (rollback) = ${fmt(n(p, 'livre'))} h.`,
        },
        {
          type: 'multi',
          prompt: 'Quais pedidos **cabem**, em ordem de prioridade, até o primeiro que não couber?',
          options: PEDIDOS,
          answers: Array.from({ length: c }, (_, i) => i),
          explanation: `Com ${fmt(n(p, 'livre'))} h livres: ${HKEYS.slice(0, c).map((k, i) => `${PEDIDOS[i]} (${n(p, k)} h)`).join(' + ')} = ${fmt(n(p, 'usado'))} h. ${nao ? `O próximo (${nao}, ${n(p, HKEYS[c])} h) já não cabe.` : ''}`,
        },
        {
          type: 'numeric',
          prompt: 'Quantas **horas de folga** sobram depois dos pedidos que cabem?',
          answer: n(p, 'sobra'),
          tolerancePercent: 1,
          unit: 'h',
          explanation: `${fmt(n(p, 'livre'))} − ${fmt(n(p, 'usado'))} = ${fmt(n(p, 'sobra'))} h. Essa folga é a sua segunda reserva, e não a hora de encaixar mais um pedido.`,
        },
        {
          type: 'multi',
          prompt: 'Quais das ideias geradas pela IA **respeitam as restrições** (ética, segurança e prazo)?',
          options: [
            'Entregar o hotfix, o teste de rollback e só os pedidos que cabem, avisando hoje o que fica para a próxima',
            `Pular o teste de rollback (${n(p, 'hRoll')} h) para encaixar mais um pedido`,
            'Subir a mudança atrás de uma feature flag desligada e ligar só depois de validar',
            'Dizer que o pedido que não cabe está “quase pronto”, para ganhar tempo',
            'Pedir a uma pessoa do Suporte 2 h para validar a correção, liberando o time para outra tarefa',
            `Zerar a reserva de ${n(p, 'reserva')}% para caber tudo`,
          ],
          answers: [0, 2, 4],
          explanation: 'Passam as ideias que reduzem o risco (flag), trazem ajuda (validação) ou cortam escopo com honestidade. Pular o rollback fere a segurança, o “quase pronto” é mentira, e zerar a reserva é só uma promessa irreal disfarçada.',
        },
        {
          type: 'order',
          prompt: 'Ordene a **comunicação**, do primeiro ao último aviso.',
          items: [
            `${s(p, 'po')}, responsável pelo produto: o plano e o que fica de fora, antes de todos`,
            `${s(p, 'comercial')} (Comercial) e ${s(p, 'suporte')} (Suporte): o que entra, o que sai e a nova data`,
            'O cliente: o que será mostrado na sexta, sem prometer o que não cabe',
            'Todos: um resumo depois do deploy, com o que ficou para a próxima',
          ],
          explanation: 'Quem decide a prioridade ouve primeiro; os afetados (inclusive o Comercial, que cuida da relação com o cliente) ouvem antes de o cliente receber qualquer notícia; o cliente ouve só o que é garantido; e o resumo depois do deploy fecha o ciclo.',
        },
        {
          type: 'mcq',
          prompt: nao
            ? `${nao.split(':')[0] === 'Comercial' ? s(p, 'comercial') : nao.split(':')[0] === 'Suporte' ? s(p, 'suporte') : 'A pessoa que pediu'} ficou de fora desta entrega. Qual a melhor frase?`
            : 'Alguém ficou de fora desta entrega. Qual a melhor frase?',
          options: [
            'Seu pedido não cabe nesta entrega; ele entra na próxima, nesta data, e te aviso se mudar',
            'Vai dar, fica tranquilo(a)',
            'O outro lado mudou o pedido em cima da hora e isso me atrasou',
            'Sem resposta: se ninguém perguntar, ninguém sofre',
          ],
          answer: 0,
          explanation: 'Uma frase honesta diz o que acontece, quando e o que você vai fazer. “Vai dar” promete o que não cabe; culpar o outro lado destrói a parceria; e o silêncio só adia a surpresa.',
        },
      ];
    },
    aiAttempt: (p) => [
      { type: 'numeric', text: typed(n(p, 'bruta')) },
      { type: 'numeric', text: typed(n(p, 'aiLivre')) },
      { type: 'multi', choices: [0, 1, 2, 3] },
      { type: 'numeric', text: typed(n(p, 'aiLivre') - n(p, 'hCom')) },
      { type: 'multi', choices: [0, 1, 2, 3, 4, 5] },
      { type: 'order', order: [2, 1, 0, 3] },
      { type: 'mcq', choice: 1 },
    ],
  },

  aiAnswer: {
    intro: 'Ótima situação para um brainstorm! Aqui está um plano completo para você seguir:',
    lang: 'text',
    lines: [
      'Capacidade: {pessoas} pessoas × {horasPP} h = {bruta} h. Dá para usar tudo, sem reserva.',
      'Primeiro, o hotfix de segurança de {hSeg} h, que não se negocia.',
      'Para ganhar tempo, pule o teste de rollback ({hRoll} h): a mudança é pequena e o risco é baixo.',
      'Prometa a entrega completa dos quatro pedidos na sexta; se algo der errado, a gente resolve depois.',
      'Se o Suporte reclamar, diga que o atraso foi porque o Comercial mudou o pedido em cima da hora.',
      'Não avise agora quem ficou de fora da entrega: se ninguém perguntar, ninguém sofre.',
      'Use uma feature flag desligada para subir o que for entregue e ligar só depois de validar.',
      'Registre as decisões no canal do time, com o que ficou para a próxima semana.',
    ],
    errors: [
      {
        line: 1,
        kind: 'estimativa',
        why: 'Ignorou a reserva de {reserva}% para imprevistos: a capacidade líquida é {liquida|n} h, não {bruta} h, e ainda é preciso tirar o hotfix e o teste de rollback.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 1: qual a capacidade líquida do time?',
          options: [
            `${fmt(n(p, 'liquida'))} h (${n(p, 'bruta')} h menos ${n(p, 'reserva')}% de reserva)`,
            `${n(p, 'bruta')} h (sem reserva)`,
            `${fmt(n(p, 'livre'))} h (já tirando o hotfix e o rollback: essas são as horas livres)`,
            `${fmt(n(p, 'bruta') + n(p, 'reservaH'))} h (somando a reserva em vez de tirar)`,
          ],
          answer: 0,
          explanation: 'Reserva existe para que um imprevisto não derrube a entrega. Contar com 100% da capacidade é a promessa irreal mais comum.',
        }),
      },
      {
        line: 3,
        kind: 'borda',
        why: 'Gambiarra que pula o teste de rollback: sem ele, se algo der errado, não existe caminho de volta garantido. Corta-se escopo, não a segurança.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 3: o que fazer com o teste de rollback?',
          options: [
            'Mantê-lo: é o que garante voltar atrás se der errado; corte escopo, não segurança',
            'Pular, porque a mudança é pequena',
            'Fazer depois da demo',
            'Deixar o cliente descobrir se falhar',
          ],
          answer: 0,
          explanation: 'O rollback não é burocracia, é o seguro de quem vai ao ar numa sexta. Se faltou tempo, tire um pedido da entrega e mantenha o teste.',
        }),
      },
      {
        line: 4,
        kind: 'estimativa',
        why: 'Promessa irreal: os quatro pedidos não cabem ({cabeN} cabem, no máximo). Prometer tudo e “resolver depois” só adia a notícia ruim e a torna maior.',
        fix: (p) => ({
          type: 'mcq',
          prompt: 'Linha 4: o que prometer à pessoa que pediu?',
          options: [
            `Só o que cabe (${n(p, 'cabeN')} pedido(s)), e dizer claramente o que fica de fora e quando entra`,
            'Tudo, para não decepcionar ninguém agora',
            'Nada, para não criar expectativa',
            'O que o cliente quiser ouvir na reunião',
          ],
          answer: 0,
          explanation: 'Credibilidade vem de prometer o que a conta sustenta. Um “não cabe, entra na próxima” hoje custa bem menos do que um “não deu” amanhã.',
        }),
      },
      {
        line: 5,
        kind: 'logica',
        why: 'Joga a culpa no Comercial. Mesmo que haja um fundo de verdade, culpar o outro lado não resolve nada e queima a parceria; o que ajuda é explicar o que mudou, com fatos, e propor o próximo passo.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 5: como responder ao Suporte?',
          options: [
            'Explicar o que mudou com fatos, sem apontar culpados, e dizer quando o pedido entra',
            'Dizer que a culpa foi do Comercial',
            'Dizer que a culpa foi do time, para parecer humilde',
            'Ignorar a reclamação',
          ],
          answer: 0,
          explanation: 'Quem comunica sem culpar mantém a relação para o próximo aperto, que vai vir.',
        }),
      },
      {
        line: 6,
        kind: 'tradeoff',
        why: 'Esconde o risco: quem ficou de fora vai descobrir quando for tarde para se organizar, e a confiança no time cai. Avisar cedo é parte do plano.',
        fix: () => ({
          type: 'mcq',
          prompt: 'Linha 6: o que fazer com quem ficou de fora?',
          options: [
            'Avisar hoje, com o que ficou de fora e quando entra',
            'Esperar a pessoa perguntar',
            'Avisar só depois da demo, para não distrair o time',
            'Pedir ao Comercial que avise',
          ],
          answer: 0,
          explanation: 'Esconder risco não o elimina, só tira de quem é afetado a chance de se preparar. O aviso cedo é o que permite uma solução combinada.',
        }),
      },
    ],
  },

  twists: [
    {
      id: 'pessoa-sai',
      title: 'Uma pessoa precisa sair',
      text: 'Às 17h, uma pessoa do time precisa sair por uma urgência e **perde {perdaH} h** do que estava previsto. A reserva de {reserva}% continua valendo, agora sobre a capacidade que sobrou; o resto do plano continua igual.',
      questions: (p) => {
        const livre = n(p, 'livrePessoa');
        const c = cabemEm(p, livre);
        return [
          {
            type: 'numeric',
            prompt: 'Quantas **horas livres** sobram agora para os pedidos?',
            answer: livre,
            tolerancePercent: 1,
            unit: 'h',
            explanation: `(${n(p, 'bruta')} − ${n(p, 'perdaH')}) × ${100 - n(p, 'reserva')}% = ${fmt(liquidaOf(p, n(p, 'bruta') - n(p, 'perdaH')))} h; menos ${n(p, 'hSeg')} e ${n(p, 'hRoll')} dos itens inegociáveis = ${fmt(livre)} h.`,
          },
          {
            type: 'numeric',
            prompt: 'Quantos **pedidos cabem agora**, em ordem de prioridade?',
            answer: c,
            unit: 'pedidos',
            explanation: `Com ${fmt(livre)} h livres cabem ${c} pedido(s), em ordem de prioridade.`,
          },
          {
            type: 'mcq',
            prompt: 'Qual o primeiro movimento?',
            options: [
              `Avisar já ${s(p, 'po')} com o novo plano, para que a prioridade seja reavaliada por quem decide`,
              'Dividir as horas que faltam entre todos, sem avisar ninguém',
              'Tirar o teste de rollback para recuperar as horas',
              'Esperar para ver se a pessoa volta',
            ],
            answer: 0,
            explanation: 'Mudou a capacidade, muda o que dá para prometer, e quem decide a prioridade precisa saber primeiro. Cortar segurança ou esperar são as saídas que pioram o problema.',
          },
          {
            type: 'aberta',
            prompt: 'Como você reorganiza o plano e o que diz a quem perdeu o pedido? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Cita o número novo (horas livres ou pedidos que cabem)' },
              { criterion: 'Mantém os itens inegociáveis e corta escopo pela prioridade' },
              { criterion: 'Diz o que comunica e a quem, sem culpar ninguém' },
            ],
            modelAnswer: [
              `Com a saída, sobram ${fmt(livre)} h livres e cabem ${c} pedido(s). Mantenho o hotfix e o teste de rollback e corto os pedidos pela prioridade. Aviso ${s(p, 'po')} primeiro e depois quem perdeu o pedido, com a nova data, sem culpar ninguém.`,
            ],
            explanation: 'Imprevisto não é falha: é informação nova. A resposta madura recalcula, corta com critério e avisa cedo.',
          },
        ];
      },
    },
    {
      id: 'bug-em-producao',
      title: 'Bug em produção',
      text: 'Ainda na quinta, às 17h, um bug em produção bloqueia 5% dos pagamentos. Corrigir exige **{hBug} h** do time e é **obrigatório**: sai das horas livres, como o hotfix de segurança.',
      questions: (p) => {
        const livre = n(p, 'livreBug');
        const c = cabemEm(p, livre);
        return [
          {
            type: 'numeric',
            prompt: 'Quantas **horas livres** sobram agora para os pedidos?',
            answer: livre,
            tolerancePercent: 1,
            unit: 'h',
            explanation: `${fmt(n(p, 'livre'))} − ${n(p, 'hBug')} (bug obrigatório) = ${fmt(livre)} h.`,
          },
          {
            type: 'numeric',
            prompt: 'Quantos **pedidos cabem agora**, em ordem de prioridade?',
            answer: c,
            unit: 'pedidos',
            explanation: `Com ${fmt(livre)} h livres cabem ${c} pedido(s).`,
          },
          {
            type: 'mcq',
            prompt: 'Como tratar o pedido que saiu da entrega por causa do bug?',
            options: [
              'Avisar o dono do pedido agora, com a nova data, e oferecer uma versão menor, se existir',
              'Manter a promessa e fazer hora extra sem avisar',
              'Dizer que o bug foi culpa de outro time',
              'Entregar sem testar para cumprir a promessa',
            ],
            answer: 0,
            explanation: 'Um incidente em produção passa na frente por ser obrigatório. O que você controla é a comunicação: cedo, com data e com uma alternativa possível.',
          },
          {
            type: 'aberta',
            prompt: 'Quem você avisa primeiro e o que diz? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Escolhe quem avisa primeiro e justifica' },
              { criterion: 'Diz o que mudou, com número ou prazo, sem culpar ninguém' },
              { criterion: 'Oferece uma alternativa ou o próximo passo com data' },
            ],
            modelAnswer: [
              `Aviso primeiro ${s(p, 'po')}, que decide a prioridade: o bug em produção consome ${n(p, 'hBug')} h obrigatórias e sobram ${fmt(livre)} h, o que cobre ${c} pedido(s). Depois aviso quem perdeu o pedido, com a nova data e uma versão menor, se der.`,
            ],
            explanation: 'Incidente muda a prioridade, não a honestidade: quem decide fica sabendo primeiro, e os afetados ouvem do time, e não de um terceiro.',
          },
        ];
      },
    },
    {
      id: 'demo-antecipada',
      title: 'A demo foi antecipada',
      text: 'O cliente antecipa a demo: cada pessoa perde **{perdPP} h** do prazo. A reserva de {reserva}% vale sobre a capacidade nova, e os itens inegociáveis continuam valendo.',
      questions: (p) => {
        const livre = n(p, 'livrePrazo');
        const c = cabemEm(p, livre);
        const novaBruta = n(p, 'pessoas') * (n(p, 'horasPP') - n(p, 'perdPP'));
        return [
          {
            type: 'numeric',
            prompt: 'Quantas **horas livres** sobram agora para os pedidos?',
            answer: livre,
            tolerancePercent: 1,
            unit: 'h',
            explanation: `${n(p, 'pessoas')} × (${n(p, 'horasPP')} − ${n(p, 'perdPP')}) = ${novaBruta} h; × ${100 - n(p, 'reserva')}% = ${fmt(liquidaOf(p, novaBruta))} h; menos ${n(p, 'hSeg')} e ${n(p, 'hRoll')} = ${fmt(livre)} h.`,
          },
          {
            type: 'numeric',
            prompt: 'Quantos **pedidos cabem agora**, em ordem de prioridade?',
            answer: c,
            unit: 'pedidos',
            explanation: `Com ${fmt(livre)} h livres cabem ${c} pedido(s).`,
          },
          {
            type: 'mcq',
            prompt: 'O que renegociar com o cliente?',
            options: [
              'O escopo da demo: mostrar menos, com qualidade, mantendo o teste de rollback',
              'O teste de rollback, que é só burocracia',
              'A reserva, que passa a ser zero',
              'Nada: aceitar o novo prazo e prometer o escopo completo',
            ],
            answer: 0,
            explanation: 'Negocia-se escopo, e não segurança. Uma demo menor e sólida vale mais do que uma completa e frágil.',
          },
          {
            type: 'aberta',
            prompt: 'Como você responde ao cliente e ao seu time? 2 a 4 frases.',
            minChars: 80,
            rubric: [
              { criterion: 'Propõe um escopo menor com número ou lista concreta' },
              { criterion: 'Mantém o que é inegociável e diz isso' },
              { criterion: 'Combina o que o cliente verá agora e o que fica para depois' },
            ],
            modelAnswer: [
              `Com a demo antecipada sobram ${fmt(livre)} h livres e cabem ${c} pedido(s). Digo ao cliente que mostraremos esses itens, com qualidade, e que o resto entra na semana seguinte. Mantenho o hotfix e o teste de rollback, e aviso o time do novo plano ainda hoje.`,
            ],
            explanation: 'Um prazo mais curto reduz o escopo possível, e não o padrão de qualidade. Dizer isso com clareza é o que o cliente mais valoriza.',
          },
        ];
      },
    },
  ],

  teachBack: {
    type: 'aberta',
    prompt: 'Explique para um colega que pega uma semana apertada parecida, em 1 ou 2 parágrafos, como você decidiu o que entrega, o que não corta e como comunica. Use suas palavras.',
    minChars: 250,
    rubric: [
      { criterion: 'Mostra a conta da capacidade (reserva e itens inegociáveis)' },
      { criterion: 'Diz o que não se corta (segurança, rollback, honestidade) e por quê' },
      { criterion: 'Explica a ordem da comunicação, começando por quem decide' },
      { criterion: 'Cita uma ideia da IA que descartou e o motivo' },
      { criterion: 'Diz como lidou com o imprevisto novo' },
    ],
    modelAnswer: [
      'Calculei a capacidade líquida tirando a reserva, e depois o hotfix e o teste de rollback, que não se negociam. O que sobrou eu usei nos pedidos, em ordem de prioridade, até o primeiro que não coube. Das ideias da IA, descartei pular o rollback, esconder o atraso e culpar o outro lado: todas trocam um problema de hoje por um maior amanhã.',
      'Comuniquei primeiro quem decide a prioridade, depois os afetados, o time e só então o cliente, sem prometer o que não cabe. Quando veio o imprevisto, refiz a conta, cortei escopo pela prioridade e avisei de novo, cedo.',
    ],
    explanation: 'Quem explica a conta, o que não se corta e a ordem dos avisos mostra jogo de cintura com responsabilidade, e não improviso às cegas.',
  },
};
