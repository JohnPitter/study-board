/**
 * CONTRATO DO PROJETO FINAL INTEGRADOR ("Curtinho", o encurtador de links).
 *
 * Um projeto único dividido em 7 etapas, uma por trilha. Cada etapa tem enunciado, entregáveis,
 * critérios de aceite e resultado esperado, e combina até três partes verificáveis:
 * - `result` (código): no MESMO formato do resultado das missões de código (`MissionCodeResult`
 *   com modo local). Assim a etapa reaproveita o motor inteiro: testes ocultos pela semente
 *   (`hiddenSuite`), arquivo de entrada + saída colada (`localMode`), execução no navegador
 *   (Web Worker / Pyodide) e o `npm run verify-langs`.
 * - `questions`: objetivas corrigidas na hora (numéricas com tolerância, escolhas, ordem).
 * - `text`: documento escrito (ADR, RFC, mensagem) com checagens automáticas (`checkText`, o
 *   mesmo mecanismo do prompt das missões) + rubrica de autoavaliação + texto de referência.
 *
 * Uma semente por aluno (no progresso). `params.generate(rng, semente)` devolve os números
 * comuns do projeto (`world(semente)`) + os da etapa; cada etapa tem os próprios testes.
 */
import type {
  MissionCodeResult, MissionLocalSpec, MissionParamLabel, MissionParams, MissionRng, MissionTemplate, PromptCheck, Question, RubricCriterion,
} from '../types';

/** Resultado de código de uma etapa: sempre com modo local (Java e C# só rodam assim). */
export type ProjectCode = MissionCodeResult & { local: MissionLocalSpec };

/** Documento escrito de uma etapa (ADR, RFC, mensagem). */
export type ProjectText = {
  /** Nome curto do documento. Ex.: `'ADR-001'`. */
  title: string;
  /** Instrução acima da caixa de texto (modelo). */
  intro: MissionTemplate;
  placeholder?: string;
  /** Mínimo de caracteres. */
  minChars: number;
  /** Checagens automáticas (todas precisam passar para liberar a autoavaliação). */
  checks: PromptCheck[];
  /** Rubrica de autoavaliação (3 a 6 critérios observáveis). */
  rubric: RubricCriterion[];
  /** Mínimo de critérios marcados para passar. Padrão: ceil(60%). */
  passCriteria?: number;
  /** Texto de referência (modelos, um parágrafo/linha por item). Precisa passar em TODAS as checagens. */
  modelAnswer: MissionTemplate[];
};

/** Mudança de requisito no meio do projeto (bola curva). */
export type ProjectTwist = { title: string; text: MissionTemplate };

export type ProjectStage = {
  /** `projeto-e<N>`. Também é o id do rascunho e do arquivo de entrada. */
  id: string;
  /** Número da etapa (1..7). */
  n: number;
  /** Trilha cuja Fase 1 abre a etapa. */
  track: string;
  title: string;
  /** Uma frase (lista de etapas). */
  summary: string;
  minutes: number;
  /** Números da semente. `generate` recebe a semente para derivar `world(semente)`. */
  params: { generate: (rng: MissionRng, seed: string) => MissionParams; shown: MissionParamLabel[] };
  /** O que deve ser feito (parágrafos, modelos). */
  task: MissionTemplate[];
  /** Entregáveis (itens). */
  deliverables: MissionTemplate[];
  /** Critérios de aceite (itens objetivos). */
  acceptance: MissionTemplate[];
  /** Resultado esperado (como o app confere). */
  expected: MissionTemplate[];
  /** O que esta etapa acrescenta ao produto (tela de conclusão). */
  builds: string;
  twist?: ProjectTwist;
  result?: ProjectCode;
  questions?: { intro: string; questions: (p: MissionParams) => Question[]; passPercent?: number };
  text?: ProjectText;
};

export type Project = {
  id: 'projeto';
  title: string;
  stages: ProjectStage[];
};
