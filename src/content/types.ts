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
 *   (`pensamento-...`, `algoritmos-...`, `sd-...`, `sp-...`, `arq-...`, `lid-...`, `jc-...`).
 * - Rode `npm run validate` depois de editar: ele confere ids, gabaritos,
 *   arestas, linhas destacadas e tamanho dos desafios.
 *
 * Os textos (`body`, `explanation`, `callout.text`, `prompt`, `summary`...)
 * aceitam marcação inline mínima: `**negrito**` e `` `código` ``.
 *
 * CÓDIGO EM 4 LINGUAGENS: o aluno escolhe JavaScript, Python, Java ou C#.
 * - Campos de código (`code`, `highlight`, `vars`, `answer` de output/bugline...) aceitam
 *   `PerLang<T>`: o valor puro OU `{ javascript, python, java, csharp }`.
 * - QUALQUER texto aceita o marcador inline `{{js=… | py=… | java=… | cs=…}}`, trocado pela
 *   versão da linguagem escolhida (ex.: "mostre com {{js=`console.log` | py=`print` | java=`System.out.println` | cs=`Console.WriteLine`}}").
 *   Exceção: títulos e resumos de trilha/fase/lição (vão para o manifesto) não aceitam marcador.
 */

/* ------------------------------------------------------------------ */
/* Linguagens (código em 4 linguagens — ver CONTENT_GUIDE.md)           */
/* ------------------------------------------------------------------ */

/** Linguagem que o aluno escolhe para estudar. */
export type CodeLang = 'javascript' | 'python' | 'java' | 'csharp';

/**
 * Valor que pode variar por linguagem: o valor puro (vale para todas) OU um objeto
 * com uma chave por linguagem (`{ javascript, python, java, csharp }`). Quando falta a
 * linguagem escolhida, o app usa `javascript` (obrigatória no objeto) e mostra o selo
 * "exemplo em JavaScript". Ex.: `answer: { javascript: 'true', python: 'True', java: 'true', csharp: 'True' }`.
 */
export type PerLang<T> = T | Partial<Record<CodeLang, T>>;

/** Código por linguagem. `string` puro = código legado (ver `SourceLang`). */
export type CodeByLang = PerLang<string>;

/**
 * Linguagem de um `code` em texto puro (legado). `'pseudo'`, `'sql'` e `'text'` são
 * NEUTROS (não precisam de tradução); `'js'`/`'ts'` são JavaScript e contam como
 * "tradução pendente". Sem o campo, o app deduz pelo conteúdo.
 */
export type SourceLang = 'pseudo' | 'js' | 'ts' | 'python' | 'sql' | 'text';

/**
 * Preenchidos pelo app ao resolver a linguagem (NÃO escreva no conteúdo): a linguagem
 * exibida e se ela é o fallback em JavaScript.
 */
export type ResolvedLang = { shownLang?: CodeLang; langFallback?: boolean };

/* ------------------------------------------------------------------ */
/* Estrutura                                                           */
/* ------------------------------------------------------------------ */

/** Cor de destaque da disciplina (mapeada para tokens do tema). */
export type DisciplineColor = 'green' | 'coral' | 'violet' | 'orange' | 'blue' | 'rose' | 'teal';

/**
 * Nível da trilha na jornada (agrupa as trilhas em seções no mapa):
 * `'base'` = fundamentos técnicos; `'senior'` = reservado (sem seção enquanto vazio);
 * `'staff'` = Staff e Principal; `'transversal'` = habilidades para todos os níveis.
 */
export type DisciplineLevel = 'base' | 'senior' | 'staff' | 'transversal';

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
  /** Nível da trilha (seção do mapa). Padrão: `'base'`. */
  level?: DisciplineLevel;
  /**
   * Nome de um ícone lucide em kebab-case (ex.: `'brain'`, `'network'`).
   * Precisa existir no catálogo de `src/ui/icons.ts` (o validador avisa);
   * nomes desconhecidos caem num ícone genérico.
   */
  icon: string;
  /** Fases em ordem. A ordem define a cadeia de destrave. */
  phases: Phase[];
  /**
   * "Missão com IA" da trilha (opcional, no máximo uma). Declarada em
   * `src/content/<trilha>/missao.ts` e importada no `index.ts` da trilha.
   * Abre quando o desafio da primeira fase pronta é aprovado (ou no modo livre).
   */
  mission?: AiMission;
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
  /**
   * Chips de métrica no topo do palco (rótulo pequeno + valor), ex.:
   * `[{ label: 'Consulta DNS', value: '20 ms' }, { label: 'Total', value: '80 ms' }]`.
   * Opcional: sem ele o palco deriva chips do próprio visual. Use até 4, valores curtos.
   */
  metrics?: StepMetric[];
};

/** Um chip de métrica do palco. */
export type StepMetric = {
  /** Rótulo curto (vira caixa-alta). Ex.: `'Conexão'`. */
  label: string;
  /** Valor curto. Ex.: `'60 ms'`. */
  value: string;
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

/** Campos de código comuns às questões que mostram código. */
type QuestionCode = ResolvedLang & {
  /** Linguagem do `code` legado em texto puro (opcional; o app deduz). Ignorado quando `code` é por linguagem. */
  lang?: SourceLang;
};

/** Múltipla escolha com UMA resposta certa. */
export type McqQuestion = QuestionBase & QuestionCode & {
  type: 'mcq';
  /** Trecho de código opcional exibido acima das opções. */
  code?: CodeByLang;
  /** 2 a 6 opções. */
  options: string[];
  /** Índice 0-based da opção correta. */
  answer: number;
};

/** Múltipla escolha com VÁRIAS respostas certas (o aluno marca todas). */
export type MultiQuestion = QuestionBase & QuestionCode & {
  type: 'multi';
  /** Trecho de código opcional. */
  code?: CodeByLang;
  /** 3 a 6 opções. */
  options: string[];
  /** Índices 0-based de TODAS as opções corretas (≥ 1, sem repetição). */
  answers: number[];
};

/** "Qual é a saída?" — o aluno digita o resultado. */
export type OutputQuestion = QuestionBase & QuestionCode & {
  type: 'output';
  /**
   * Código cujo resultado deve ser previsto. Por linguagem: cada versão é um trecho
   * que o `npm run verify-langs` roda de verdade (ver CONTENT_GUIDE, "Código em 4 linguagens").
   */
  code: CodeByLang;
  /**
   * Resposta esperada (a saída EXATA do programa; pode variar por linguagem, ex.:
   * `True` em Python e C#, `true` em JS/Java). A comparação é normalizada: trim, espaços colapsados
   * e sem diferenciar maiúsculas/minúsculas; um par de aspas (' " `) envolvendo
   * a resposta digitada é ignorado; vírgula e ponto decimal são equivalentes
   * só quando os dois lados são número puro ("0,01" == "0.01"; listas como "1,9" não).
   */
  answer: PerLang<string>;
  /** Outras grafias aceitas (mesma normalização). Pode variar por linguagem. */
  accept?: PerLang<string[]>;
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
export type BuglineQuestion = QuestionBase & QuestionCode & {
  type: 'bugline';
  /** Código com exatamente um bug (por linguagem, se quiser). */
  code: CodeByLang;
  /** Número da linha (1-based) que contém o bug. Varia por linguagem quando as versões têm alturas diferentes. */
  answer: PerLang<number>;
};

/** Um critério observável da rubrica de uma questão `aberta`. */
export type RubricCriterion = {
  /** O que a resposta precisa conter, verificável lendo o texto. Ex.: `'Cita um custo da migração'`. */
  criterion: string;
  /** Dica curta opcional mostrada abaixo do critério (o que conta como "atendeu"). */
  hint?: string;
};

/**
 * Resposta escrita com rubrica e autoavaliação. O aluno escreve, depois vê a
 * resposta de referência e marca quais critérios a resposta DELE atendeu.
 * Conta como acerto se marcar ≥ `passCriteria`.
 */
export type OpenQuestion = QuestionBase & QuestionCode & {
  type: 'aberta';
  /** Parágrafos de cenário exibidos acima do enunciado (opcional). */
  context?: string[];
  /** Trecho de código opcional. */
  code?: CodeByLang;
  /** Texto de exemplo dentro da caixa vazia. */
  placeholder?: string;
  /** Mínimo de caracteres (sem espaços nas pontas) para liberar "Responder". Padrão: 80. */
  minChars?: number;
  /** 3 a 6 critérios observáveis. */
  rubric: RubricCriterion[];
  /** Resposta de referência, em parágrafos. */
  modelAnswer: string[];
  /** Nº mínimo de critérios marcados para contar como acerto. Padrão: `ceil(60% dos critérios)`. */
  passCriteria?: number;
};

/** Uma opção num nó de decisão do `cenario`. */
export type ScenarioChoice = {
  /** Texto da opção (não mostre os pontos aqui). */
  label: string;
  /** Id do próximo nó. */
  next: string;
  /** Pontos desta decisão: inteiro de 0 (ruim) a 3 (ótima). Só aparece depois da escolha. */
  points: number;
  /** Feedback mostrado logo depois da escolha: explique a consequência e o porquê. */
  feedback: string;
};

/** Desfecho de um `cenario` (nó final). */
export type ScenarioEnding = {
  title: string;
  text: string;
  tone: 'ok' | 'warn' | 'bad';
};

/** Um nó do `cenario`: uma situação com decisões (`choices`) OU um desfecho (`ending`). */
export type ScenarioNode = {
  /** Parágrafos da situação/fala. */
  text: string[];
  /** Visual opcional (ex.: `metrics`/`logs` evoluindo num incidente). Omitido = repete o do nó anterior. */
  visual?: Visual;
  /** Quem fala, ex.: `'Gerente de produto'`. */
  speaker?: string;
  /** Decisões possíveis (2 a 4). Ausente apenas em nós de desfecho. */
  choices?: ScenarioChoice[];
  /** Presente apenas em nós finais (sem `choices`). */
  ending?: ScenarioEnding;
};

/**
 * Simulação com decisões encadeadas. Começa em `start`, cada escolha leva a
 * outro nó, e todo caminho termina num nó com `ending`. Sem ciclos.
 * Conta como acerto se a soma dos pontos das escolhas for ≥ `passPoints`.
 */
export type ScenarioQuestion = QuestionBase & {
  type: 'cenario';
  /** Id do primeiro nó. (`prompt` é o título/abertura.) */
  start: string;
  /** Nós por id (slug curto, único dentro da questão). */
  nodes: Record<string, ScenarioNode>;
  /** Pontos mínimos para acerto: > pior pontuação alcançável e ≤ melhor. */
  passPoints: number;
};

/** União de todos os tipos de questão. */
export type Question =
  | McqQuestion
  | MultiQuestion
  | OutputQuestion
  | OrderQuestion
  | NumericQuestion
  | BuglineQuestion
  | OpenQuestion
  | ScenarioQuestion;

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
  /** Segunda linha menor dentro/abaixo do nó (ex.: `'entrada HTTP'`). Opcional. */
  sublabel?: string;
  /**
   * Cor pastel do sólido isométrico. Padrão: depende de `kind`
   * (service verde, server azul, db lilás, cache amarelo, queue laranja,
   * client lilás, user azul, box neutro).
   */
  color?: IsoColor;
};

/** Cores pastel dos sólidos do palco isométrico. */
export type IsoColor = 'orange' | 'blue' | 'yellow' | 'purple' | 'green' | 'neutral';

/** Aresta entre dois nós. */
export type FlowEdge = {
  /** Id do nó de origem. */
  from: string;
  /** Id do nó de destino. */
  to: string;
  /** Rótulo opcional no meio da aresta (curto; em grafos com peso, o peso). */
  label?: string;
  /** Linha tracejada (ex.: chamada assíncrona, opcional). */
  dashed?: boolean;
  /** Aresta sem direção: desenhada sem ponta de seta. Também pode ser ligado no visual inteiro. */
  undirected?: boolean;
};

/** Tipo de pacote animado: requisição (laranja), resposta (verde) ou evento (amarelo). */
export type PacketKind = 'req' | 'res' | 'event';

/** Bolinha animada percorrendo uma aresta. */
export type FlowPacket = {
  /** Aresta no formato `'from>to'`. */
  edge: string;
  /** Rótulo curto exibido como etiqueta junto da aresta. */
  label?: string;
  /** Cor antiga por tom (mantida por compatibilidade). `green` vira resposta, `violet` vira evento. */
  color?: Tone;
  /** Tipo do pacote (tem prioridade sobre `color`). Padrão: `'req'`. */
  kind?: PacketKind;
};

/**
 * Fronteira tracejada em paralelogramo isométrico em volta de alguns nós,
 * com rótulo inclinado (ex.: "SERVIÇO DE PEDIDOS — DENTRO").
 */
export type FlowGroup = {
  /** Rótulo da fronteira (curto, vira caixa-alta). */
  label: string;
  /** Ids dos nós dentro da fronteira (≥ 1). */
  nodes: string[];
  /** Tom da linha tracejada. Padrão: `'ink'`. */
  tone?: Tone;
};

/** Etiqueta em pill presa a um nó (ex.: "tabela orders", "o contrato"). */
export type FlowTag = {
  /** Id do nó. */
  node: string;
  /** Texto curto. */
  text: string;
  /** Ícone lucide opcional (kebab-case). */
  icon?: string;
  /** Lado do nó onde a etiqueta fica. Padrão: `'right'`. */
  side?: 'left' | 'right' | 'top' | 'bottom';
  /** Tom da etiqueta. Padrão: neutro. */
  tone?: Tone;
};

/** Card de anotação no palco com título e linhas de código (uma pode ser destacada). */
export type FlowPanel = {
  /** Título curto (ex.: `'A promessa'`). */
  title: string;
  /** Linhas exibidas em fonte mono (até ~8 linhas, ~44 colunas). Podem variar por linguagem. */
  lines: PerLang<string[]>;
  /** Linhas destacadas, 1-based. */
  highlight?: number[];
  /** Ícone lucide opcional. Padrão: `braces`. */
  icon?: string;
  /** Canto superior esquerdo do card, 0–100 (% do palco). Padrão: `x: 2, y: 3`. */
  x?: number;
  y?: number;
};

/** Diagrama de caixas e setas (arquiteturas, fluxos, máquinas de estado). */
export type FlowVisual = {
  type: 'flow';
  /** Título curto opcional exibido no topo do palco. */
  title?: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  /** Ids dos nós em destaque. Se houver algum, os outros ficam esmaecidos. */
  activeNodes?: string[];
  /** Arestas em destaque, no formato `'from>to'`. */
  activeEdges?: string[];
  /** Bolinhas animadas percorrendo arestas (`edge` no formato `'from>to'`). */
  packets?: FlowPacket[];
  /** Selos pequenos presos a um nó (ex.: "500 ms", "cheio"). */
  badges?: { node: string; text: string; tone?: StatusTone }[];
  /** Grafo sem direção: TODAS as arestas sem ponta de seta (ex.: Kruskal, componentes). */
  undirected?: boolean;
  /** Fronteiras tracejadas em volta de grupos de nós. */
  groups?: FlowGroup[];
  /** Etiquetas em pill presas a nós. */
  tags?: FlowTag[];
  /** Card de anotação no canto do palco. */
  panel?: FlowPanel;
};

/** Bloco de código com memória e console opcionais (ótimo para "executar" passo a passo). */
export type CodeVisual = ResolvedLang & {
  type: 'code';
  /**
   * Linguagem do `code` em texto puro: `'pseudo'` (padrão), `'js'`, `'ts'`, `'python'`, `'sql'`, `'text'`.
   * Ignorado quando `code` é por linguagem (aí vale a linguagem escolhida pelo aluno).
   */
  lang?: SourceLang;
  /** Código-fonte (texto puro ou por linguagem). Até ~18 linhas e ~60 colunas para caber no palco. */
  code: CodeByLang;
  /** Linhas (1-based) destacadas — ex.: a linha "executando agora". Por linguagem se as alturas diferem. */
  highlight?: PerLang<number[]>;
  /** Tabela "Memória" com variáveis. `changed` destaca o valor que acabou de mudar. Por linguagem (ex.: snake_case em Python). */
  vars?: PerLang<CodeVar[]>;
  /** Linhas do "Console" (saída do programa até aqui). Por linguagem (ex.: `True`/`true`). */
  output?: PerLang<string[]>;
  /** Nota curta abaixo do código. */
  note?: PerLang<string>;
};

/** Uma variável da tabela "Memória" do visual `code`. */
export type CodeVar = { name: string; value: string; changed?: boolean };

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
  /** Título curto opcional exibido no topo do palco. */
  title?: string;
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
  /** Título curto opcional exibido no topo do palco. */
  title?: string;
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

/* ------------------------------------------------------------------ */
/* Missão com IA                                                       */
/* ------------------------------------------------------------------ */

/**
 * Parâmetros sorteados de uma missão (um conjunto por aluno/tentativa).
 * Valores simples: viram texto nos modelos `{chave}` (ver `MissionTemplate`).
 */
export type MissionParams = Record<string, string | number>;

/** Gerador pseudoaleatório determinístico (mesma semente = mesma sequência). */
export type MissionRng = {
  /** Número em [0, 1). */
  next(): number;
  /** Inteiro em [min, max] (inclusive). */
  int(min: number, max: number): number;
  /** Um item da lista. */
  pick<T>(list: readonly T[]): T;
  /** Cópia embaralhada da lista. */
  shuffle<T>(list: readonly T[]): T[];
};

/**
 * Texto com marcadores `{chave}` preenchidos pelos parâmetros da semente.
 * `{chave}` = valor cru (use em código: `{taxa}` → `10`);
 * `{chave|n}` = número formatado em pt-BR (`{pico|n}` → `30.000`).
 * Aceita `**negrito**` e `` `código` `` como os outros textos.
 */
export type MissionTemplate = string;

/** Um parâmetro mostrado ao aluno no card "Sua missão" (e copiado para a IA). */
export type MissionParamLabel = {
  /** Chave em `MissionParams`. */
  key: string;
  /** Rótulo curto. Ex.: `'Taxa de serviço'`. */
  label: string;
  /** Modelo opcional de exibição (padrão: `{chave|n}`). Ex.: `'{taxa}%'`. */
  format?: MissionTemplate;
};

/** Checagem automática leve do prompt: o texto precisa citar ALGUMA das alternativas. */
export type PromptCheck = {
  /** O que está sendo conferido. Ex.: `'Cita a taxa de serviço ({taxa}%)'`. Aceita `{chave}`. */
  label: MissionTemplate;
  /**
   * Alternativas aceitas (modelos com `{chave}`). A comparação ignora maiúsculas,
   * acentos, espaços repetidos e separador de milhar (`30.000` ≡ `30000`).
   */
  anyOf: MissionTemplate[];
};

/** Um caso de teste oculto (só entradas: a saída esperada vem do oráculo `solve`). */
export type MissionTestCase = {
  /** Id do tipo de caso (um dos `tags[].id`). */
  tag: string;
  /** Argumentos da função, em ordem. Só dados JSON (números, textos, listas, objetos, null). */
  args: unknown[];
};

/** Tipo de caso de teste e a dica mostrada quando ele falha (sem revelar a entrada). */
export type MissionTestTag = {
  id: string;
  /** Dica curta. Ex.: `'Mesa em que só o aniversariante apareceu.'`. */
  hint: string;
};

/**
 * "Modo local" de uma missão de código (Java e C# sempre; JS e Python como opção): o app gera,
 * pela semente, um ARQUIVO DE ENTRADA com os casos (sem as respostas); o aluno roda o próprio
 * programa passando o caminho do arquivo (ou `< entrada.txt`) e cola/envia a saída; o app compara linha a linha com o oráculo.
 *
 * Formato do arquivo: linha 1 = nº de casos; depois, para cada caso, as linhas de `encodeCase`.
 * Formato da saída: UMA linha por caso, na ordem, = `encodeResult(solve(...))`. A comparação
 * ignora espaços nas pontas e espaços repetidos.
 */
export type MissionLocalSpec = {
  /** Explica o formato de cada caso no arquivo de entrada (parágrafos; aceita `código`). */
  input: string[];
  /** Explica o formato da linha de saída de cada caso. */
  output: string[];
  /** Linhas do arquivo que representam UM caso (sem o cabeçalho com o nº de casos). */
  encodeCase: (p: MissionParams, args: unknown[]) => string[];
  /** A linha de saída esperada para um resultado do oráculo (`solve`) do caso `args`. Sem quebra de linha. */
  encodeResult: (p: MissionParams, result: unknown, args: unknown[]) => string;
  /**
   * Programa COMPLETO por linguagem (lê a entrada, chama a função, imprime a saída), com a
   * linha `@@FUNCAO@@` onde entra a função (o esqueleto `starter` ou a solução do aluno).
   * É o que o aluno baixa para rodar localmente. Modelo (`{chave}`).
   */
  main: PerLang<MissionTemplate>;
  /**
   * Missões que cobram desempenho no navegador: no modo local o tempo não é medido, então
   * esta pergunta objetiva sobre a complexidade (ligada ao caso grande) substitui a armadilha.
   * A etapa só passa com 100% dos casos E esta questão certa.
   */
  complexity?: (p: MissionParams) => McqQuestion;
};

/** Resultado verificado de uma missão com CÓDIGO (JS rodado num Web Worker contra testes ocultos). */
export type MissionCodeResult = ResolvedLang & {
  kind: 'code';
  /** Nome da função que o aluno entrega, por linguagem. Ex.: `{ javascript: 'racharConta', python: 'rachar_conta', … }`. */
  functionName: PerLang<string>;
  /** Assinatura exibida e copiada, por linguagem. Ex.: `'racharConta(pessoas, totalCentavos, aniversariante)'`. */
  signature: PerLang<string>;
  /** Texto inicial do editor (modelo), por linguagem: só a função (o `local.main` embrulha). */
  starter: PerLang<MissionTemplate>;
  /** Modo local (arquivo de entrada + saída colada). Obrigatório para Java/C#. */
  local?: MissionLocalSpec;
  /** Tipos de caso (com a dica de falha). Todo tipo precisa aparecer nos testes de toda semente. */
  tags: MissionTestTag[];
  /** Gera os testes ocultos (determinístico para a mesma semente). Inclua os casos de borda. */
  tests: (p: MissionParams, rng: MissionRng) => MissionTestCase[];
  /** Confere se os argumentos de um caso são válidos pelas regras do enunciado (`null` = ok). */
  validArgs: (p: MissionParams, args: unknown[]) => string | null;
  /** Oráculo em TS: a saída esperada de cada caso. Nunca enviado ao worker. */
  solve: (p: MissionParams, args: unknown[]) => unknown;
  /**
   * Solução de referência (modelo), por linguagem. SÓ para os verificadores: a de JS precisa
   * passar em 100% dos testes ocultos (`npm run validate`); as outras rodam no
   * `npm run verify-langs` (Python no harness do Pyodide; Java/C# pelo modo local). Nunca é exibida.
   */
  reference: PerLang<MissionTemplate>;
  /**
   * Opcional: solução CORRETA, mas lenta (ex.: varredura O(n²)), em JS (modelo). SÓ para o
   * validador, que exige, em poucas sementes, que ela acerte todos os casos pequenos e
   * estoure o tempo na suíte completa: prova que o teste grande cobra a complexidade.
   */
  slowReference?: MissionTemplate;
  /** Tempo máximo da execução de todos os testes em JS, em ms. Padrão: 2000. */
  timeoutMs?: number;
  /** Tempo máximo em Python (Pyodide), em ms. Padrão: 5 × `timeoutMs`. */
  pythonTimeoutMs?: number;
};

/** Resultado verificado de uma missão SEM código (números e escolhas estruturais). */
export type MissionDesignResult = {
  kind: 'design';
  /** Instrução curta acima das questões. */
  intro: string;
  /**
   * Questões objetivas corrigidas automaticamente (numéricas com tolerância, `multi`
   * de componentes obrigatórios, `order` de decisões...). Uma tentativa por questão.
   */
  questions: (p: MissionParams) => Question[];
  /** Nota mínima desta etapa (%) para ela contar como aprovada. Padrão: 70. */
  passPercent?: number;
  /**
   * O que a "resposta de IA" plantada responderia em cada questão (mesma ordem).
   * O validador exige que ela erre pelo menos uma, para toda semente.
   */
  aiAttempt: (p: MissionParams) => MissionAttemptValue[];
};

/** Resposta (simulada) a uma questão objetiva, no formato de `isCorrect` (`src/lib/text.ts`). */
export type MissionAttemptValue =
  | { type: 'mcq'; choice: number }
  | { type: 'multi'; choices: number[] }
  | { type: 'output'; text: string }
  | { type: 'order'; order: number[] }
  | { type: 'numeric'; text: string }
  | { type: 'bugline'; line: number };

/** Tipo do erro plantado na resposta da IA. */
export type PlantedErrorKind = 'alucinacao' | 'complexidade' | 'borda' | 'tradeoff' | 'estimativa' | 'consistencia' | 'logica';

/** Um erro plantado numa linha da resposta da IA. */
export type PlantedError = {
  /** Linha (1-based) da resposta da IA que contém o erro (por linguagem, quando `lines` é por linguagem). */
  line: PerLang<number>;
  kind: PlantedErrorKind;
  /** Por que está errado (mostrado depois que o aluno entrega a revisão). Aceita `{chave}`. */
  why: MissionTemplate;
  /** Questão `mcq` sobre a correção certa (pode depender dos parâmetros). */
  fix: (p: MissionParams) => McqQuestion;
};

/** "Resposta de IA" plausível, com erros plantados, para o aluno revisar. */
export type MissionAiAnswer = ResolvedLang & {
  /** Fala inicial da "IA" (modelo). Ex.: `'Claro! Aqui está a função...'`. */
  intro: MissionTemplate;
  /**
   * `'js'` = código (a versão em JavaScript também é rodada contra os testes ocultos pelo
   * validador; as outras linguagens são exibidas na linguagem do aluno); `'text'` = afirmações.
   */
  lang: 'js' | 'text';
  /** Linhas (modelos), por linguagem se for código. A quantidade NÃO pode depender da semente. */
  lines: PerLang<MissionTemplate[]>;
  /** 2 a 6 erros plantados, em linhas diferentes. */
  errors: PlantedError[];
};

/** Mudança de requisito sorteada no fim ("curva"). */
export type MissionTwist = {
  /** Slug único na missão. */
  id: string;
  /** Título curto. Ex.: `'Tráfego ×10'`. */
  title: string;
  /** O que mudou (modelo; pode usar parâmetros derivados). */
  text: MissionTemplate;
  /** Questões objetivas + exatamente UMA `aberta` curta (o que quebra e o que mudar). */
  questions: (p: MissionParams) => Question[];
};

/** Etapas da missão que valem nota. */
export type MissionStageId = 'plan' | 'result' | 'review' | 'curve' | 'teach';

/**
 * MISSÃO COM IA — uma por trilha. O aluno usa a IA dele (fora do app); o app orienta,
 * cobra o raciocínio e confere o resultado. Etapas: regras → planejar → prompt →
 * resultado verificado → revisar a IA → curva → teach-back → nota.
 */
export type AiMission = {
  /** `<trilha>-missao`. Ex.: `'pensamento-missao'`. */
  id: string;
  /** Título. Ex.: `'Missão com IA: racha da conta'`. */
  title: string;
  /** Uma frase (aparece no mapa, na trilha e em #/desafios). */
  summary: string;
  /** Duração estimada em minutos. */
  minutes: number;
  /** Nota mínima (%). Padrão: 70. A etapa "resultado" também precisa passar. */
  passPercent?: number;
  /** Pesos das etapas. Padrão: plan 15, result 35, review 25, curve 15, teach 10. */
  weights?: Partial<Record<MissionStageId, number>>;
  /** Sorteio dos parâmetros. */
  params: {
    /** Gera os parâmetros (públicos e derivados) a partir do RNG da semente. */
    generate: (rng: MissionRng) => MissionParams;
    /** Parâmetros mostrados ao aluno e copiados para a IA (os outros são internos). */
    shown: MissionParamLabel[];
  };
  /**
   * Enunciado em parágrafos (modelos). Vai para "Copiar contexto da missão", então
   * só pode usar chaves de `params.shown` e não pode conter gabarito.
   */
  brief: MissionTemplate[];
  /** O que o aluno entrega no fim (1 frase, modelo). Também é copiado. */
  deliverable: MissionTemplate;
  /** Etapa "Planejar" (antes da IA): 3 a 6 questões objetivas (sem `aberta`/`cenario`). */
  plan: { intro: string; questions: (p: MissionParams) => Question[] };
  /** Etapa "Prompt": o aluno escreve o pedido que vai mandar à IA. */
  prompt: {
    intro: string;
    placeholder?: string;
    /** Mínimo de caracteres. Padrão: 200. */
    minChars?: number;
    /** Checagens automáticas (todas precisam passar para liberar o resultado). */
    checks: PromptCheck[];
    /** Checklist de autoavaliação (3 a 6 critérios). */
    rubric: RubricCriterion[];
  };
  /** Etapa "Resultado verificado". */
  result: MissionCodeResult | MissionDesignResult;
  /** Etapa "Revisar a IA". */
  aiAnswer: MissionAiAnswer;
  /** Etapa "Curva": 2 a 4 mudanças de requisito; uma é sorteada pela semente. */
  twists: MissionTwist[];
  /** Etapa "Teach-back": explicação com palavras próprias (rubrica 3 a 6 critérios). */
  teachBack: OpenQuestion;
};
