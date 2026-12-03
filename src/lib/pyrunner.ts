/**
 * Python no navegador (missões de código): Pyodide carregado SOB DEMANDA (só quando o aluno
 * escolheu Python e abriu a etapa de resultado), num Web Worker próprio, com tempo limite.
 *
 * - O worker fica "quente" entre execuções (baixar e iniciar o Python custa segundos); se uma
 *   execução estoura o tempo, ele é encerrado e o próximo uso recarrega (o navegador já tem o cache).
 * - Depois de carregar, `fetch`, `XMLHttpRequest` & cia. são neutralizados antes de rodar o código.
 * - Entradas: os MESMOS casos ocultos do JS, convertidos de forma determinística via JSON
 *   (listas → list, objetos → dict, null → None). Saídas: canonizadas em Python no MESMO formato
 *   do `__canon` do harness JS, e comparadas na página com o oráculo (o worker nunca vê o esperado).
 */
import { gradeMessages, type HarnessMessage, type HiddenSuite, type RunGrade } from './missions';
import type { RunHandle } from './sandbox';

export const PYODIDE_VERSION = '0.29.1';
export const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

/** Harness em Python (também usado pelo `npm run verify-langs`, no CPython local). */
export const PY_HARNESS = String.raw`
import json, math

def __canon(v):
    seen = []
    def c(x):
        if x is None: return 'null'
        if x is True: return 'true'
        if x is False: return 'false'
        if isinstance(x, int): return str(x)
        if isinstance(x, float):
            if x != x: return 'NaN'
            if math.isinf(x): return 'Infinity' if x > 0 else '-Infinity'
            if x == int(x) and abs(x) < 1e21: return str(int(x))
            r = repr(x)
            if 'e' in r:
                m, e = r.split('e')
                r = m + 'e' + ('+' if not e.startswith('-') else '-') + e.lstrip('+-').lstrip('0')
            return r
        if isinstance(x, str): return json.dumps(x, ensure_ascii=False)
        if any(s is x for s in seen): return '[circular]'
        if isinstance(x, (list, tuple)):
            seen.append(x); r = '[' + ','.join(c(y) for y in x) + ']'; seen.pop(); return r
        if isinstance(x, dict):
            seen.append(x)
            ks = sorted(x.keys(), key=lambda k: str(k))
            r = '{' + ','.join(json.dumps(str(k), ensure_ascii=False) + ':' + c(x[k]) for k in ks) + '}'
            seen.pop(); return r
        if callable(x): return '[funcao]'
        return '[' + type(x).__name__ + ']'
    return c(v)

def __clean(code):
    s = str(code).replace('\r\n', '\n')
    i = s.find('` + '```' + String.raw`')
    if i >= 0:
        j = s.find('\n', i)
        k = s.find('` + '```' + String.raw`', j + 1)
        if j >= 0 and k > j: s = s[j + 1:k]
    return s

def __run(code, fn_name, cases_json, send):
    g = {'__name__': '__study_board__'}
    try:
        exec(compile(__clean(code), '<seu código>', 'exec'), g)
    except BaseException as e:
        send(json.dumps({'type': 'compile', 'error': type(e).__name__ + ': ' + str(e)}))
        return
    fn = g.get(fn_name)
    if not callable(fn):
        send(json.dumps({'type': 'compile', 'error': 'Não encontrei a função ' + fn_name + '. Declare-a com esse nome exato (def ' + fn_name + '(...):).'}))
        return
    for i, args in enumerate(json.loads(cases_json)):
        try:
            out = fn(*args)
            send(json.dumps({'type': 'case', 'i': i, 'ok': True, 'out': __canon(out)}))
        except BaseException as e:
            send(json.dumps({'type': 'case', 'i': i, 'ok': False, 'error': type(e).__name__ + ': ' + str(e)}))
    send(json.dumps({'type': 'done'}))
`;

const WORKER_SRC = `
importScripts(${JSON.stringify(`${PYODIDE_BASE}pyodide.js`)});
var py = null;
function block() {
  var names = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'BroadcastChannel', 'Worker',
    'SharedWorker', 'indexedDB', 'caches', 'WebTransport', 'RTCPeerConnection', 'Notification'];
  for (var i = 0; i < names.length; i++) {
    try { Object.defineProperty(self, names[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
}
self.onmessage = async function (ev) {
  var d = ev.data;
  if (d.type === 'load') {
    try {
      py = await loadPyodide({ indexURL: ${JSON.stringify(PYODIDE_BASE)} });
      py.runPython(${JSON.stringify(PY_HARNESS)});
      block();
      self.postMessage({ type: 'ready' });
    } catch (e) {
      self.postMessage({ type: 'load-error', error: String(e && e.message || e) });
    }
    return;
  }
  if (d.type === 'run') {
    var send = function (s) { self.postMessage({ type: 'msg', msg: JSON.parse(s) }); };
    try {
      py.globals.get('__run')(d.code, d.fnName, d.cases, send);
    } catch (e) {
      self.postMessage({ type: 'msg', msg: { type: 'compile', error: String(e && e.message || e) } });
    }
    self.postMessage({ type: 'end' });
  }
};
`;

type PyState = { worker: Worker; ready: Promise<void> };
let current: PyState | null = null;
let srcUrl: string | null = null;

export type PyLoadState = 'idle' | 'loading' | 'ready' | 'error';

/** Começa (ou reaproveita) o carregamento do Python. Rejeita se o CDN falhar. */
export function loadPython(): Promise<void> {
  if (current) return current.ready;
  if (!srcUrl) srcUrl = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
  let worker: Worker;
  try {
    worker = new Worker(srcUrl);
  } catch (e) {
    return Promise.reject(e);
  }
  const ready = new Promise<void>((resolve, reject) => {
    const onMsg = (ev: MessageEvent<{ type: string; error?: string }>) => {
      if (ev.data.type === 'ready') { worker.removeEventListener('message', onMsg); resolve(); }
      if (ev.data.type === 'load-error') { worker.removeEventListener('message', onMsg); reject(new Error(ev.data.error)); }
    };
    worker.addEventListener('message', onMsg);
    worker.onerror = (ev) => { ev.preventDefault(); reject(new Error(ev.message || 'falha ao iniciar o Python')); };
  });
  const st: PyState = { worker, ready };
  current = st;
  ready.catch(() => {
    worker.terminate();
    if (current === st) current = null;
  });
  worker.postMessage({ type: 'load' });
  return ready;
}

export function pythonReady(): boolean {
  return !!current;
}

/**
 * Roda o código Python contra as entradas de `suite`. O relógio começa DEPOIS de o Python estar
 * carregado (o download não conta). Estourou o tempo: o worker é encerrado (o próximo uso recarrega).
 */
export function runPythonTests(code: string, fnName: string, suite: HiddenSuite, timeoutMs: number): RunHandle {
  const msgs: HarnessMessage[] = [];
  let settle: (g: RunGrade & { ms: number }) => void = () => {};
  const done = new Promise<RunGrade & { ms: number }>((resolve) => { settle = resolve; });
  let finished = false;
  let timer = 0;
  let t0 = 0;
  let st: PyState | null = null;
  const finish = (timedOut: boolean, crash?: string) => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timer);
    const ms = t0 ? Math.round(performance.now() - t0) : 0;
    if (timedOut && st) {
      st.worker.terminate();
      if (current === st) current = null;
    }
    if (crash) {
      settle({ status: 'compile', passed: 0, total: suite.expected.length, failedTags: [], message: crash, ms });
      return;
    }
    settle({ ...gradeMessages(msgs, suite, timedOut), ms });
  };
  loadPython().then(
    () => {
      if (finished || !current) return;
      st = current;
      const w = st.worker;
      const onMsg = (ev: MessageEvent<{ type: string; msg?: HarnessMessage }>) => {
        if (ev.data.type === 'msg' && ev.data.msg) msgs.push(ev.data.msg);
        if (ev.data.type === 'end') { w.removeEventListener('message', onMsg); finish(false); }
      };
      w.addEventListener('message', onMsg);
      t0 = performance.now();
      timer = window.setTimeout(() => { w.removeEventListener('message', onMsg); finish(true); }, timeoutMs);
      w.postMessage({ type: 'run', code, fnName, cases: JSON.stringify(suite.args) });
    },
    (e: unknown) => finish(false, `Não deu para carregar o Python: ${String((e as Error)?.message ?? e)}. Tente de novo ou use o modo local.`),
  );
  return { done, cancel: () => finish(true) };
}
