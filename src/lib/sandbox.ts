/**
 * Roda o código do aluno num Web Worker descartável, criado a partir de um Blob
 * (sem arquivo extra no build). O worker:
 * - não tem DOM; `fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts` & cia. são
 *   neutralizados antes de avaliar o código, e `console` vira no-op;
 * - recebe SÓ as entradas dos testes ocultos (as saídas esperadas ficam na página);
 * - é encerrado (`terminate`) ao terminar ou quando estoura o tempo — um laço infinito
 *   não trava a página.
 * Isolamento de melhor esforço: é o navegador do próprio aluno, não um juiz anti-fraude.
 */
import { gradeMessages, HARNESS_SOURCE, type HarnessMessage, type HiddenSuite, type RunGrade } from './missions';

const WORKER_GLUE = String.raw`
(function () {
  var post = self.postMessage.bind(self);
  var block = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'BroadcastChannel', 'Worker',
    'SharedWorker', 'indexedDB', 'caches', 'WebTransport', 'RTCPeerConnection', 'Notification'];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) { /* ignora */ }
  }
  var noop = function () {};
  try {
    Object.defineProperty(self, 'console', {
      value: { log: noop, info: noop, warn: noop, error: noop, debug: noop, table: noop, dir: noop, trace: noop, assert: noop },
      configurable: false, writable: false,
    });
  } catch (e) { /* ignora */ }
  self.onmessage = function (ev) {
    self.onmessage = null;
    var d = ev.data;
    __run(d.code, d.fnName, d.cases, post);
  };
})();
`;

let workerUrl: string | null = null;
function getWorkerUrl(): string {
  if (!workerUrl) workerUrl = URL.createObjectURL(new Blob([HARNESS_SOURCE, WORKER_GLUE], { type: 'text/javascript' }));
  return workerUrl;
}

export type RunHandle = { done: Promise<RunGrade & { ms: number }>; cancel: () => void };

/** Roda `code` contra as entradas de `suite` (uma execução = um worker novo). */
export function runHiddenTests(code: string, fnName: string, suite: HiddenSuite, timeoutMs: number): RunHandle {
  const msgs: HarnessMessage[] = [];
  const t0 = performance.now();
  let worker: Worker | null = null;
  let timer = 0;
  let settle: (g: RunGrade & { ms: number }) => void = () => {};
  const done = new Promise<RunGrade & { ms: number }>((resolve) => { settle = resolve; });
  const finish = (timedOut: boolean, crash?: string) => {
    if (!worker) return;
    window.clearTimeout(timer);
    worker.terminate();
    worker = null;
    const ms = Math.round(performance.now() - t0);
    if (crash && !msgs.some((m) => m.type === 'case' || m.type === 'compile')) {
      settle({ status: 'compile', passed: 0, total: suite.expected.length, failedTags: [], message: crash, ms });
      return;
    }
    settle({ ...gradeMessages(msgs, suite, timedOut), ms });
  };
  try {
    worker = new Worker(getWorkerUrl());
  } catch (e) {
    settle({ status: 'compile', passed: 0, total: suite.expected.length, failedTags: [], message: `Não deu para criar o Web Worker: ${String(e)}`, ms: 0 });
    return { done, cancel: () => {} };
  }
  worker.onmessage = (ev: MessageEvent<HarnessMessage>) => {
    msgs.push(ev.data);
    if (ev.data.type === 'done' || ev.data.type === 'compile') finish(false);
  };
  worker.onerror = (ev) => {
    ev.preventDefault();
    finish(false, `Erro no código: ${ev.message || 'falha desconhecida'}`);
  };
  // O relógio começa ANTES de mandar o código: um laço infinito na carga também é cortado.
  timer = window.setTimeout(() => finish(true), timeoutMs);
  worker.postMessage({ code, fnName, cases: suite.args });
  return { done, cancel: () => finish(true) };
}
