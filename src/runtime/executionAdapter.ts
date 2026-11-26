import type { AstRules, GradeResult, ProblemCase, TraceResult } from '../types/domain';

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface GradeRequest {
  mode: 'run' | 'grade';
  userCode: string;
  outputVar: string;
  entryPoint?: string;
  returnType?: 'tuple' | 'set' | 'list' | 'dict' | 'any';
  checkImmutability?: boolean;
  cases: ProblemCase[];
  astRules?: AstRules;
  timeoutMs?: number;
}

export interface TraceRequest {
  userCode: string;
  inputs: Record<string, unknown>;
  entryPoint?: string;
  callArgs?: unknown[];
  callKwargs?: Record<string, unknown>;
  maxSteps?: number;
  timeoutMs?: number;
}

export interface ExecutionAdapter {
  warmup(): Promise<void>;
  getStatus(): RuntimeStatus;
  onStatusChange(listener: (status: RuntimeStatus, error?: string) => void): () => void;
  execute(req: GradeRequest): Promise<GradeResult>;
  trace(req: TraceRequest): Promise<TraceResult>;
}

interface WorkerSlot {
  worker: Worker;
  interruptBuffer?: SharedArrayBuffer;
  interruptView?: Int32Array;
  ready: Promise<void>;
}

function createWorkerSlot(): WorkerSlot {
  const worker = new Worker(new URL('./pyodideWorker.ts', import.meta.url), { type: 'module' });
  const canUseSAB = typeof SharedArrayBuffer !== 'undefined' && self.crossOriginIsolated;
  const interruptBuffer = canUseSAB ? new SharedArrayBuffer(4) : undefined;
  const interruptView = interruptBuffer ? new Int32Array(interruptBuffer) : undefined;

  const ready = new Promise<void>((resolve, reject) => {
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === 'ready') {
        worker.removeEventListener('message', onMessage);
        resolve();
      } else if (e.data?.type === 'init_error') {
        worker.removeEventListener('message', onMessage);
        reject(new Error(e.data.error || 'Error al inicializar Pyodide'));
      }
    };
    worker.addEventListener('message', onMessage);
    worker.postMessage({ type: 'init', interruptBuffer });
  });

  return { worker, interruptBuffer, interruptView, ready };
}

class PyodideWorkerPool implements ExecutionAdapter {
  private active: WorkerSlot | null = null;
  private standby: WorkerSlot | null = null;
  private status: RuntimeStatus = 'idle';
  private lastError: string | undefined;
  private listeners = new Set<(status: RuntimeStatus, error?: string) => void>();
  private reqCounter = 0;

  private setStatus(next: RuntimeStatus, error?: string) {
    this.status = next;
    this.lastError = error;
    for (const fn of this.listeners) {
      fn(next, error);
    }
  }

  getStatus(): RuntimeStatus {
    return this.status;
  }

  onStatusChange(listener: (status: RuntimeStatus, error?: string) => void): () => void {
    this.listeners.add(listener);
    listener(this.status, this.lastError);
    return () => this.listeners.delete(listener);
  }

  async warmup(): Promise<void> {
    if (this.active) {
      await this.active.ready;
      return;
    }
    this.setStatus('loading');
    try {
      this.active = createWorkerSlot();
      await this.active.ready;
      this.setStatus('ready');
      // Quietly pre-warm a standby worker after active is ready for instant recovery on infinite loops
      setTimeout(() => {
        if (!this.standby) {
          this.standby = createWorkerSlot();
          this.standby.ready.catch(() => {
            this.standby = null;
          });
        }
      }, 1500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.active = null;
      this.setStatus('error', msg);
      throw err;
    }
  }

  private replaceActiveWorker() {
    if (this.active) {
      this.active.worker.terminate();
    }
    if (this.standby) {
      this.active = this.standby;
      this.standby = null;
      // Replenish standby in background
      setTimeout(() => {
        if (!this.standby) {
          this.standby = createWorkerSlot();
          this.standby.ready.catch(() => {
            this.standby = null;
          });
        }
      }, 800);
    } else {
      this.active = createWorkerSlot();
    }
  }

  private async runPayload<T>(payload: Record<string, unknown>, timeoutMs: number): Promise<{ data: T; elapsedMs: number; timedOut?: boolean }> {
    await this.warmup();
    const slot = this.active!;
    await slot.ready;

    if (slot.interruptView) {
      Atomics.store(slot.interruptView, 0, 0);
    }

    const id = `req_${++this.reqCounter}`;
    const payloadJson = JSON.stringify(payload);

    return new Promise((resolve, reject) => {
      let settled = false;
      let hardKillTimer: ReturnType<typeof setTimeout> | null = null;

      const softTimer = setTimeout(() => {
        if (settled) return;
        if (slot.interruptView) {
          // Send SIGINT (2) to Pyodide
          Atomics.store(slot.interruptView, 0, 2);
          // Hard kill fallback if WASM refuses to yield
          hardKillTimer = setTimeout(() => {
            if (settled) return;
            settled = true;
            slot.worker.removeEventListener('message', onMsg);
            this.replaceActiveWorker();
            resolve({ data: null as unknown as T, elapsedMs: timeoutMs, timedOut: true });
          }, 800);
        } else {
          settled = true;
          slot.worker.removeEventListener('message', onMsg);
          this.replaceActiveWorker();
          resolve({ data: null as unknown as T, elapsedMs: timeoutMs, timedOut: true });
        }
      }, timeoutMs);

      const cleanup = () => {
        clearTimeout(softTimer);
        if (hardKillTimer) clearTimeout(hardKillTimer);
        slot.worker.removeEventListener('message', onMsg);
      };

      const onMsg = (e: MessageEvent) => {
        if (e.data?.id !== id) return;
        if (settled) return;
        settled = true;
        cleanup();
        if (slot.interruptView) {
          Atomics.store(slot.interruptView, 0, 0);
        }
        if (e.data.type === 'result') {
          try {
            const parsed = JSON.parse(e.data.raw) as T;
            resolve({ data: parsed, elapsedMs: e.data.elapsedMs ?? 0 });
          } catch (err) {
            reject(err);
          }
        } else {
          reject(new Error(e.data.error || 'Error ejecutando Python'));
        }
      };

      slot.worker.addEventListener('message', onMsg);
      slot.worker.postMessage({ type: 'exec', id, payloadJson });
    });
  }

  async execute(req: GradeRequest): Promise<GradeResult> {
    const timeoutMs = req.timeoutMs ?? 2500;
    const { data, elapsedMs, timedOut } = await this.runPayload<GradeResult>(
      {
        mode: req.mode,
        user_code: req.userCode,
        output_var: req.outputVar,
        entry_point: req.entryPoint ?? null,
        return_type: req.returnType ?? 'any',
        check_immutability: Boolean(req.checkImmutability),
        cases: req.cases,
        ast_rules: req.astRules ?? {},
      },
      timeoutMs
    );

    if (timedOut || !data) {
      return {
        passed: false,
        mode: req.mode,
        stdout: '',
        diagnosticCode: 'TIMEOUT_INFINITE_LOOP',
        diagnosticTitle: 'Tiempo límite excedido',
        diagnosticExplanation:
          'Tu código tardó demasiado y fue detenido automáticamente para proteger el navegador. Revisa si hay un bucle infinito o un cálculo demasiado grande.',
        diagnosticLine: null,
        caseResults: [],
        elapsedMs,
        timedOut: true,
      };
    }

    return {
      ...data,
      elapsedMs,
    };
  }

  async trace(req: TraceRequest): Promise<TraceResult> {
    const timeoutMs = req.timeoutMs ?? 2500;
    const { data, timedOut } = await this.runPayload<TraceResult>(
      {
        mode: 'trace',
        user_code: req.userCode,
        inputs: req.inputs,
        entry_point: req.entryPoint ?? null,
        call_args: req.callArgs ?? null,
        call_kwargs: req.callKwargs ?? null,
        max_steps: req.maxSteps ?? 250,
      },
      timeoutMs
    );

    if (timedOut || !data) {
      return {
        ok: false,
        steps: [],
        errorTitle: 'Tiempo límite excedido durante el trazado',
        errorExplanation: 'La ejecución paso a paso tardó más de lo permitido.',
      };
    }

    return data;
  }
}

export const executionAdapter: ExecutionAdapter = new PyodideWorkerPool();
