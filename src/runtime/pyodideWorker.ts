/// <reference lib="webworker" />
import harnessSource from '../../python/harness.py?raw';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  runPython: (code: string) => unknown;
  globals: {
    get: (name: string) => unknown;
    set: (name: string, value: unknown) => void;
  };
  setInterruptBuffer?: (buffer: Int32Array | Uint8Array) => void;
}

type WorkerRequest =
  | { type: 'init'; interruptBuffer?: SharedArrayBuffer }
  | { type: 'exec'; id: string; payloadJson: string };

let pyodide: PyodideInstance | null = null;
let initPromise: Promise<PyodideInstance> | null = null;

async function loadPyodideEngine(interruptBuffer?: SharedArrayBuffer): Promise<PyodideInstance> {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const localUrl = new URL('/pyodide/pyodide.mjs', self.location.origin).href;
    const localIndex = new URL('/pyodide/', self.location.origin).href;
    const cdnUrl = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.mjs';
    const cdnIndex = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

    let loadPyodideFn: (opts: { indexURL: string }) => Promise<PyodideInstance>;
    let indexURL = localIndex;

    try {
      const mod = await import(/* @vite-ignore */ localUrl);
      loadPyodideFn = mod.loadPyodide;
    } catch {
      const mod = await import(/* @vite-ignore */ cdnUrl);
      loadPyodideFn = mod.loadPyodide;
      indexURL = cdnIndex;
    }

    const instance = await loadPyodideFn({ indexURL });
    if (interruptBuffer && typeof instance.setInterruptBuffer === 'function') {
      instance.setInterruptBuffer(new Int32Array(interruptBuffer));
    }

    await instance.runPythonAsync(harnessSource);
    pyodide = instance;
    return instance;
  })();

  return initPromise;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;

  if (msg.type === 'init') {
    try {
      await loadPyodideEngine(msg.interruptBuffer);
      self.postMessage({ type: 'ready' });
    } catch (err) {
      self.postMessage({
        type: 'init_error',
        error: err instanceof Error ? err.message : String(err),
      });
    }
    return;
  }

  if (msg.type === 'exec') {
    const started = performance.now();
    try {
      const py = await loadPyodideEngine();
      py.globals.set('_pymaxx_payload', msg.payloadJson);
      const raw = py.runPython('dispatch_json(_pymaxx_payload)') as string;
      const elapsedMs = Math.round(performance.now() - started);
      self.postMessage({ type: 'result', id: msg.id, raw, elapsedMs });
    } catch (err) {
      const elapsedMs = Math.round(performance.now() - started);
      self.postMessage({
        type: 'exec_error',
        id: msg.id,
        error: err instanceof Error ? err.message : String(err),
        elapsedMs,
      });
    }
  }
};
