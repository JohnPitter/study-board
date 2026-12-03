/**
 * "Modo local" das missões de código (motor PURO, também usado pelo `npm run verify-langs`):
 * a semente gera um arquivo de entrada com os casos ocultos (sem as respostas); o aluno roda o
 * próprio programa (Java, C#, Python ou JS) passando o caminho do arquivo como argumento (sem
 * argumento, o esqueleto lê da entrada padrão) e cola a saída; o app compara
 * cada linha com a saída esperada (calculada aqui, pelo oráculo, e nunca mostrada).
 */
import type { MissionCodeResult, MissionLocalSpec, MissionParams, MissionTestCase } from '../content/types';
import type { RunGrade } from './missions';

/** Linha que o esqueleto (`local.main`) troca pela função do aluno. */
export const FUNCTION_SLOT = '@@FUNCAO@@';

/** Arquivo de entrada: nº de casos e, para cada caso, as linhas de `encodeCase`. */
export function buildLocalInput(spec: MissionLocalSpec, p: MissionParams, cases: MissionTestCase[]): string {
  const out: string[] = [String(cases.length)];
  for (const c of cases) out.push(...spec.encodeCase(p, c.args));
  return `${out.join('\n')}\n`;
}

/** Linhas de saída esperadas (uma por caso), a partir do oráculo. */
export function expectedLocalLines(r: Pick<MissionCodeResult, 'solve'> & { local: MissionLocalSpec }, p: MissionParams, cases: MissionTestCase[]): string[] {
  return cases.map((c) => {
    const args = JSON.parse(JSON.stringify(c.args)) as unknown[];
    return normLine(r.local.encodeResult(p, r.solve(p, args), c.args));
  });
}

/** Espaços nas pontas e repetidos não importam. */
export function normLine(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

/** O programa completo: o esqueleto com a função no lugar de `@@FUNCAO@@` (mantendo a indentação da linha). */
export function fillProgram(main: string, fn: string): string {
  const lines = main.split('\n');
  const i = lines.findIndex((l) => l.trim() === FUNCTION_SLOT);
  if (i < 0) return `${main}\n${fn}`;
  const indent = lines[i].slice(0, lines[i].indexOf(FUNCTION_SLOT));
  const body = fn.replace(/\s+$/, '').split('\n').map((l) => (l ? indent + l : l));
  return [...lines.slice(0, i), ...body, ...lines.slice(i + 1)].join('\n');
}

export type LocalGrade = RunGrade & { lines: number };

/**
 * Compara a saída colada com a esperada. Linhas em branco no FIM são ignoradas; linha que falta
 * conta como caso errado. Só diz quantos passaram e os tipos de caso que falharam.
 */
export function gradeLocalOutput(text: string, expected: string[], tags: string[]): LocalGrade {
  const total = expected.length;
  const got = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  while (got.length > 0 && got[got.length - 1].trim() === '') got.pop();
  let passed = 0;
  const failedTags: string[] = [];
  for (let i = 0; i < total; i++) {
    if (i < got.length && normLine(got[i]) === expected[i]) passed++;
    else if (!failedTags.includes(tags[i])) failedTags.push(tags[i]);
  }
  let message: string | undefined;
  if (got.length === 0) message = 'Nenhuma linha colada.';
  else if (got.length < total) message = `A saída tem ${got.length} linha(s), mas o arquivo tem ${total} casos: falta(m) ${total - got.length}.`;
  else if (got.length > total) message = `A saída tem ${got.length} linhas para ${total} casos: imprima exatamente uma linha por caso (sem mensagens extras).`;
  return { status: 'ok', passed, total, failedTags, message, lines: got.length };
}

/**
 * Texto do `saida.txt` carregado: o `>` do Windows PowerShell 5 grava em UTF-16 (com BOM),
 * o do PowerShell 7 e dos outros terminais, em UTF-8.
 */
export function decodeOutputFile(buf: ArrayBuffer): string {
  const b = new Uint8Array(buf);
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b.subarray(2));
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b.subarray(2));
  return new TextDecoder('utf-8').decode(b);
}

/** Nome do arquivo que o aluno baixa. */
export function localFileName(missionId: string, seed: string): string {
  return `entrada-${missionId.replace(/-missao$/, '')}-${seed}.txt`;
}
