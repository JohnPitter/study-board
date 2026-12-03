/**
 * Metadados LEVES do Projeto final (mapa, página de desafios, menu): títulos e trilhas.
 * O conteúdo pesado (geradores, testes, código nas 4 linguagens) fica em `./index.ts`,
 * carregado só na rota `#/projeto`. `npm run validate` confere que os dois batem.
 */
export type ProjectPart = 'codigo' | 'numeros' | 'texto';

export type ProjectStageMeta = {
  id: string;
  n: number;
  track: string;
  title: string;
  summary: string;
  minutes: number;
  parts: ProjectPart[];
};

export const PROJECT_TITLE = 'Projeto final: Curtinho, o encurtador de links';
export const PROJECT_TAGLINE =
  'Um produto de verdade, construído em 7 etapas — uma por trilha: ler o log, indexar, dimensionar, diagnosticar um incidente, decidir (ADR), propor (RFC) e se adaptar a uma mudança de requisito.';

export const PROJECT_PART_LABEL: Record<ProjectPart, string> = {
  codigo: 'código testado',
  numeros: 'números conferidos',
  texto: 'documento com rubrica',
};

export const PROJECT_STAGES: ProjectStageMeta[] = [
  { id: 'projeto-e1', n: 1, track: 'pensamento', title: 'Ler o log', summary: 'Parser do arquivo de eventos: separar linhas válidas, ignoradas e inválidas e resumir o dia.', minutes: 45, parts: ['codigo', 'numeros'] },
  { id: 'projeto-e2', n: 2, track: 'algoritmos', title: 'Índice e consultas', summary: 'Montar o índice dos links e responder milhares de consultas sem varrer o log a cada pergunta.', minutes: 50, parts: ['codigo', 'numeros'] },
  { id: 'projeto-e3', n: 3, track: 'system-design', title: 'Dimensionar o serviço', summary: 'Estimar QPS, armazenamento, réplicas e o efeito do cache com os números do seu tráfego.', minutes: 30, parts: ['numeros'] },
  { id: 'projeto-e4', n: 4, track: 'solucao-problemas', title: 'Diagnosticar o incidente', summary: 'Achar nos logs o minuto em que o incidente começou (taxa de falha e p95) e decidir retry e timeout.', minutes: 50, parts: ['codigo', 'numeros'] },
  { id: 'projeto-e5', n: 5, track: 'arquitetura', title: 'ADR: como gerar os códigos', summary: 'Registrar a decisão de como gerar os códigos curtos, com alternativas, números e consequências.', minutes: 35, parts: ['numeros', 'texto'] },
  { id: 'projeto-e6', n: 6, track: 'lideranca', title: 'RFC: blindar o redirecionamento', summary: 'Propor ao time a correção do incidente (timeout, retry com backoff, cache) com rollout e métrica de sucesso.', minutes: 35, parts: ['numeros', 'texto'] },
  { id: 'projeto-e7', n: 7, track: 'jogo-de-cintura', title: 'Bola curva: links que expiram', summary: 'O requisito mudou na véspera: ajustar o índice para links que expiram e explicar ao time o que muda.', minutes: 45, parts: ['codigo', 'numeros', 'texto'] },
];
