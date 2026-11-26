/**
 * CONTRATO DE CONTEÚDO DO STUDY BOARD
 * ===================================
 *
 * Este arquivo é a fonte da verdade para quem escreve conteúdo. Cada disciplina
 * vive em `src/content/<disciplina>/` e cada fase em um arquivo próprio
 * (`f1.ts`, `f2.ts`, ...) exportando `export const phase: Phase`.
 *
 * Regras rápidas (detalhes em `CONTENT_GUIDE.md` na raiz):
 * - Todo texto em português do Brasil, com acentuação correta.
 * - Ids são slugs em minúsculas, sem acento: `[a-z0-9-]`.
 * - Ids de lição são ÚNICOS NO APP INTEIRO; use o prefixo da disciplina
 *   (`pensamento-...`, `algoritmos-...`, `sd-...`, `sp-...`).
 * - Rode `npm run validate` depois de editar: ele confere ids, gabaritos,
 *   arestas, linhas destacadas e tamanho dos desafios.
 *
 * Os textos (`body`, `explanation`, `callout.text`, `prompt`, `summary`...)
 * aceitam marcação inline mínima: `**negrito**` e `` `código` ``.
 */

/* ------------------------------------------------------------------ */
/* Estrutura                                                           */
/* ------------------------------------------------------------------ */

/** Cor de destaque da disciplina (mapeada para tokens do tema). */
export type DisciplineColor = 'green' | 'coral' | 'violet' | 'orange';

/** Uma disciplina da jornada (ex.: "System Design"). */
export type Discipline = {
  /** Slug da disciplina, usado na URL `#/d/:id`. Ex.: `'pensamento'`. */
  id: string;
  /** Título exibido. Ex.: `'Pensamento de Programação'`. */
  title: string;
  /** Uma frase curta que vende a disciplina (aparece no mapa). */
  tagline: string;
  /** Cor de destaque da trilha no mapa. */
  color: DisciplineColor;
  /**
   * Nome de um ícone lucide em kebab-case (ex.: `'brain'`, `'network'`).
   * Precisa existir no catálogo de `src/ui/icons.ts` (o validador avisa);
   * nomes desconhecidos caem num ícone genérico.
   */
  icon: string;
  /** Fases em ordem. A ordem define a cadeia de destrave. */
  phases: Phase[];
};

/** Estado editorial da fase. */
export type PhaseStatus = 'pronto' | 'em-breve';

/** Uma fase: um bloco de lições que termina num desafio. */
export type Phase = {
  /** Id único global no formato `<disciplina>-f<N>`. Ex.: `'pensamento-f1'`. */
  id: string;
  /** Título curto da fase. Ex.: `'Pensar como programador'`. */
  title: string;
  /** Uma ou duas frases sobre o que a fase cobre. */
  summary: string;
  /**
   * `'pronto'` (padrão quando omitido) = fase jogável: precisa de ≥ 1 lição e
   * de um desafio com 8–12 questões.
   * `'em-breve'` = aparece no mapa como "Em breve", sem link, e NÃO bloqueia a
   * cadeia (a próxima fase pronta usa o desafio da fase pronta anterior).
   */
  status?: PhaseStatus;
  /** Lições em ordem. Fases `'em-breve'` usam `[]`. */
  lessons: Lesson[];
  /** Desafio final. Obrigatório em fases prontas. */
  challenge?: Challenge;
};

/** Nível sugerido da lição (aparece como pill). */
export type Level = 'Iniciante' | 'Intermediário' | 'Avançado';

/** Uma lição interativa, dividida em passos. */
export type Lesson = {
  /**
   * Slug ÚNICO NO APP INTEIRO, usado na URL `#/l/:id/:passo`.
   * Use o prefixo da disciplina. Ex.: `'pensamento-pseudocodigo'`.
   */
  id: string;
  /** Título da lição. */
  title: string;
  /** Duração estimada em minutos (pill "8 min"). */
  minutes: number;
  /** Nível da lição. */
  level: Level;
  /** Resumo de uma frase (aparece na visão da disciplina e na busca). */
  summary: string;
  /** 3 a 5 itens do card "Você vai aprender". Frases curtas, começando com verbo. */
  objectives: string[];
  /** Passos da lição, em ordem. Recomendado: 6 a 8. */
  steps: Step[];
};

/** Tipo do passo (vira a tag CONCEITO / PROBLEMA / EXEMPLO / PRÁTICA / RESUMO). */
export type StepKind = 'conceito' | 'problema' | 'exemplo' | 'pratica' | 'resumo';

/** Um passo da lição: texto à direita + visualização no palco à esquerda. */
export type Step = {
  /** Título do passo (também aparece no botão "Próximo: ..."). Curto! */
  title: string;
  /** Tipo do passo. */
  kind: StepKind;
  /** Parágrafos. Aceita `**negrito**` e `` `código` `` inline. 1 a 4 parágrafos curtos. */
  body: string[];
  /** Caixa de destaque opcional. `label` costuma ser `'IDEIA-CHAVE'` ou `'REPARE'`. */
  callout?: { label: string; text: string };
  /**
   * Visualização do palco. Se omitida, o palco repete o visual do passo
   * anterior que tinha um (ou mostra um placeholder no primeiro passo).
   * Passos seguidos com o MESMO `type` de visual animam suavemente a troca
   * (destaques, estados, valores), então prefira reaproveitar o mesmo visual
   * mudando só o estado.
   */
  visual?: Visual;
  /** Mini-pergunta opcional dentro do passo. Não vale nota nem bloqueia o avanço. */
  check?: Question;
};

/** Desafio de fim de fase. */
export type Challenge = {
  /** Título do desafio. Ex.: `'Desafio: pensar como programador'`. */
  title: string;
  /** Texto de abertura (1–2 frases) mostrado antes de começar. */
  intro: string;
  /** Nota mínima para aprovar, em %. Padrão: 70. */
  passPercent?: number;
  /** 8 a 12 questões. Use pelo menos 4 tipos diferentes. */
  questions: Question[];
};

/* ------------------------------------------------------------------ */
/* Questões                                                            */
/* ------------------------------------------------------------------ */

/** Campos comuns a todas as questões. */
type QuestionBase = {
  /** Enunciado. Aceita `**negrito**` e `` `código` ``. */
  prompt: string;
  /** Explicação mostrada DEPOIS de responder (certo ou errado). Explique o porquê. */
  explanation: string;
};

/** Múltipla escolha com UMA resposta certa. */
export type McqQuestion = QuestionBase & {
  type: 'mcq';
  /** Trecho de código opcional exibido acima das opções. */
  code?: string;
  /** 2 a 6 opções. */
  options: string[];
  /** Índice 0-based da opção correta. */
  answer: number;
};

/** Múltipla escolha com VÁRIAS respostas certas (o aluno marca todas). */
export type MultiQuestion = QuestionBase & {
  type: 'multi';
  /** Trecho de código opcional. */
  code?: string;
  /** 3 a 6 opções. */
  options: string[];
  /** Índices 0-based de TODAS as opções corretas (≥ 1, sem repetição). */
  answers: number[];
};

/** "Qual é a saída?" — o aluno digita o resultado. */
export type OutputQuestion = QuestionBase & {
  type: 'output';
  /** Código cujo resultado deve ser previsto. */
  code: string;
  /**
   * Resposta esperada. A comparação é normalizada: trim, espaços colapsados
   * e sem diferenciar maiúsculas/minúsculas; um par de aspas (' " `) envolvendo
   * a resposta digitada é ignorado; vírgula e ponto decimal são equivalentes
   * só quando os dois lados são número puro ("0,01" == "0.01"; listas como "1,9" não).
   */
  answer: string;
  /** Outras grafias aceitas (mesma normalização). */
  accept?: string[];
};

/** Ordenar passos/itens. */
export type OrderQuestion = QuestionBase & {
  type: 'order';
  /**
   * Itens NA ORDEM CORRETA (2 a 7, sem repetidos). A interface embaralha de
   * forma determinística e nunca mostra já na ordem certa.
   */
  items: string[];
};

/** Resposta numérica. */
export type NumericQuestion = QuestionBase & {
  type: 'numeric';
  /** Valor correto. O aluno pode digitar com vírgula ou ponto decimal. */
  answer: number;
  /** Tolerância relativa em % (ex.: `10` aceita ±10%). Padrão: 0 (exato). */
  tolerancePercent?: number;
  /** Unidade exibida ao lado do campo (ex.: `'ms'`, `'R$'`, `'req/s'`). */
  unit?: string;
};

/** "Em qual linha está o bug?" — o aluno clica na linha. */
export type BuglineQuestion = QuestionBase & {
  type: 'bugline';
  /** Código com exatamente um bug. */
  code: string;
  /** Número da linha (1-based) que contém o bug. */
  answer: number;
};

/** União de todos os tipos de questão. */
export type Question =
  | McqQuestion
  | MultiQuestion
  | OutputQuestion
  | OrderQuestion
  | NumericQuestion
  | BuglineQuestion;

/* ------------------------------------------------------------------ */
/* Visuais (palco)                                                     */
/* ------------------------------------------------------------------ */

/** Tons de cor genéricos para séries, segmentos e destaques. */
export type Tone = 'green' | 'coral' | 'violet' | 'orange' | 'ink';

/** Tons semânticos de estado. */
export type StatusTone = 'ok' | 'warn' | 'bad' | 'info';

/** Tipo de nó do diagrama `flow` (define o ícone padrão e o estilo). */
export type FlowNodeKind = 'client' | 'server' | 'db' | 'queue' | 'cache' | 'service' | 'user' | 'box';

/** Nó de um diagrama de fluxo. */
export type FlowNode = {
  /** Id do nó (único dentro do visual). Mantenha o mesmo id entre passos para animar. */
  id: string;
  /** Rótulo curto (até ~18 caracteres por linha). */
  label: string;
  /** Ícone lucide opcional (kebab-case). Padrão: depende de `kind`. */
  icon?: string;
  /** Posição horizontal do CENTRO do nó, 0–100 (% da largura). Use 8–92 para não cortar. */
  x: number;
  /** Posição vertical do CENTRO do nó, 0–100 (% da altura). Use 12–88 para não cortar. */
  y: number;
  /** Estilo do nó. Padrão: `'box'`. */
  kind?: FlowNodeKind;
};

/** Aresta entre dois nós. */
export type FlowEdge = {
  /** Id do nó de origem. */
  from: string;
  /** Id do nó de destino. */
  to: string;
  /** Rótulo opcional no meio da aresta (curto). */
  label?: string;
  /** Linha tracejada (ex.: chamada assíncrona, opcional). */
  dashed?: boolean;
};

/** Diagrama de caixas e setas (arquiteturas, fluxos, máquinas de estado). */
export type FlowVisual = {
  type: 'flow';
  nodes: FlowNode[];
  edges: FlowEdge[];
  /** Ids dos nós em destaque. Se houver algum, os outros ficam esmaecidos. */
  activeNodes?: string[];
  /** Arestas em destaque, no formato `'from>to'`. */
  activeEdges?: string[];
  /** Bolinhas animadas percorrendo arestas (`edge` no formato `'from>to'`). */
  packets?: { edge: string; label?: string; color?: Tone }[];
  /** Selos pequenos presos a um nó (ex.: "500 ms", "cheio"). */
  badges?: { node: string; text: string; tone?: StatusTone }[];
};

/** Bloco de código com memória e console opcionais (ótimo para "executar" passo a passo). */
export type CodeVisual = {
  type: 'code';
  /** Linguagem para colorir: `'pseudo'` (padrão), `'js'`, `'ts'`, `'python'`, `'sql'`, `'text'`. */
  lang?: 'pseudo' | 'js' | 'ts' | 'python' | 'sql' | 'text';
  /** Código-fonte. Até ~18 linhas e ~60 colunas para caber no palco. */
  code: string;
  /** Linhas (1-based) destacadas — ex.: a linha "executando agora". */
  highlight?: number[];
  /** Tabela "Memória" com variáveis. `changed` destaca o valor que acabou de mudar. */
  vars?: { name: string; value: string; changed?: boolean }[];
  /** Linhas do "Console" (saída do programa até aqui). */
  output?: string[];
  /** Nota curta abaixo do código. */
  note?: string;
};

/** Estado visual de uma célula de array. */
export type CellState = 'default' | 'active' | 'done' | 'dim' | 'match';

/** Uma fileira de células. */
export type ArrayRow = {
  /** Rótulo opcional à esquerda da fileira. */
  label?: string;
  cells: { value: string | number; state?: CellState }[];
  /** Ponteiros abaixo das células (`index` 0-based). */
  pointers?: { index: number; label: string }[];
};

/** Vetor/array com células, estados e ponteiros (`i`, `j`, `meio`...). */
export type ArrayVisual = {
  type: 'array';
  /** Células da fileira principal. Até ~12 para caber no palco. */
  cells: { value: string | number; state?: CellState }[];
  /** Ponteiros da fileira principal (`index` 0-based). */
  pointers?: { index: number; label: string }[];
  /** Legenda abaixo. */
  caption?: string;
  /** Fileiras extras opcionais (ex.: "antes"/"depois", matriz pequena). */
  rows?: ArrayRow[];
};

/** Uma série de gráfico. Use `points` (x numérico) OU `values` (com `categories`). */
export type ChartSeries = {
  name: string;
  /** Pares `[x, y]` em ordem crescente de x. */
  points?: [number, number][];
  /** Valores alinhados com `categories` (eixo x categórico). */
  values?: number[];
  tone?: Tone;
};

/** Gráfico de linha ou barras em SVG próprio. */
export type ChartVisual = {
  type: 'chart';
  kind: 'line' | 'bar';
  xLabel?: string;
  yLabel?: string;
  /** 1 a 4 séries. */
  series: ChartSeries[];
  /** Linhas verticais de marcação (ex.: "deploy"). `x` = valor de x ou índice da categoria. */
  markers?: { x: number; label: string }[];
  /** Rótulos do eixo x quando as séries usam `values`. */
  categories?: string[];
};

/** Linhas de log estruturado. */
export type LogsVisual = {
  type: 'logs';
  lines: {
    /** Horário (ex.: `'12:00:01.204'`). */
    ts?: string;
    level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
    msg: string;
    /** Campos estruturados (`chave=valor`). */
    fields?: Record<string, string>;
    /** Destaca a linha. */
    highlight?: boolean;
  }[];
};

/** Painel de métricas (cards numéricos) com gráfico opcional. */
export type MetricsVisual = {
  type: 'metrics';
  /** 2 a 6 tiles. */
  tiles: {
    label: string;
    value: string | number;
    unit?: string;
    tone?: 'ok' | 'warn' | 'bad';
    /** Variação curta (ex.: `'+12%'`, `'-30 ms'`). */
    delta?: string;
  }[];
  /** Gráfico embutido opcional (mesmo formato do visual `chart`, sem `type`). */
  chart?: Omit<ChartVisual, 'type'>;
};

/** Linha do tempo horizontal (waterfall/Gantt). */
export type TimelineVisual = {
  type: 'timeline';
  lanes: {
    label: string;
    /** Segmentos com `start < end`, nas mesmas unidades de `unit`. */
    segments: { start: number; end: number; label: string; tone?: Tone }[];
  }[];
  /** Unidade do eixo (padrão `'ms'`). */
  unit?: string;
  /** Fim do eixo. Padrão: maior `end`. */
  total?: number;
};

/** Tabela simples. */
export type TableVisual = {
  type: 'table';
  columns: string[];
  /** Cada linha com o mesmo número de colunas. */
  rows: string[][];
  /** Índices 0-based das linhas destacadas. */
  highlightRows?: number[];
  /** Índices 0-based das colunas destacadas. */
  highlightCols?: number[];
  caption?: string;
};

/** Árvore com layout automático em níveis. Exatamente um nó sem `parent` (a raiz). */
export type TreeVisual = {
  type: 'tree';
  nodes: {
    id: string;
    /** Rótulo curto (até ~10 caracteres). */
    label: string;
    /** Id do pai. Omitido apenas na raiz. Filhos aparecem na ordem da lista. */
    parent?: string;
    state?: CellState;
    /**
     * Lado do nó em relação ao pai quando ele é FILHO ÚNICO: `'left'` ou `'right'`
     * desloca o nó como se existisse um irmão invisível do outro lado (BST/heap).
     * Ignorado se o pai tem 2+ filhos. Em heap, filho único é sempre `'left'`.
     */
    side?: 'left' | 'right';
  }[];
  caption?: string;
};

/** Comparação lado a lado (prós × contras, antes × depois, A × B). */
export type CompareVisual = {
  type: 'compare';
  left: { title: string; points: string[]; tone?: Tone };
  right: { title: string; points: string[]; tone?: Tone };
};

/** Diagrama entrada → processamento → saída. */
export type IoVisual = {
  type: 'io';
  inputs: { label: string; value: string }[];
  /** Descrição curta do processamento (aceita quebras com `\n`). */
  process: string;
  outputs: { label: string; value: string }[];
  /** Parte em destaque. */
  active?: 'input' | 'process' | 'output';
};

/** União de todos os visuais do palco. */
export type Visual =
  | FlowVisual
  | CodeVisual
  | ArrayVisual
  | ChartVisual
  | LogsVisual
  | MetricsVisual
  | TimelineVisual
  | TableVisual
  | TreeVisual
  | CompareVisual
  | IoVisual;

/** Nome de cada tipo de visual. */
export type VisualType = Visual['type'];
