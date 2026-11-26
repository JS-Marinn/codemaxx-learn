import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, AlertCircle } from 'lucide-react';
import type { TraceResult } from '../types/domain';

interface MemoryStepperProps {
  trace: TraceResult | null;
  code: string;
  loading?: boolean;
  onRunTrace: () => void;
}

export const MemoryStepper: React.FC<MemoryStepperProps> = ({
  trace,
  code,
  loading = false,
  onRunTrace,
}) => {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (trace?.steps.length) {
      const firstPopulated = trace.steps.findIndex((s) => s.variables.length > 0);
      setStepIndex(firstPopulated >= 0 ? firstPopulated : 0);
    } else {
      setStepIndex(0);
    }
  }, [trace]);

  // Arrow-key navigation while stepper is active
  useEffect(() => {
    if (!trace?.steps.length) return;
    const total = trace.steps.length;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.closest('.cm-editor'))) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIndex((s) => Math.min(total - 1, s + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIndex((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trace]);

  if (loading) {
    return (
      <div className="p-6 text-center text-xs text-slate-500 animate-pulse">
        Trazando ejecución paso a paso en CPython…
      </div>
    );
  }

  if (!trace) {
    return (
      <div className="p-6 text-center space-y-2">
        <p className="text-xs text-slate-500">
          Ejecuta el trazador para ver línea por línea cómo cambian tus variables en memoria.
        </p>
        <button
          onClick={onRunTrace}
          className="px-3.5 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold"
        >
          Trazar ahora
        </button>
      </div>
    );
  }

  const lines = code.split('\n');
  const current = trace.steps[stepIndex];
  const totalSteps = trace.steps.length;

  return (
    <div className="p-4 space-y-3 bg-white animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setStepIndex(0)}
            disabled={stepIndex === 0}
            className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 active:scale-95 disabled:opacity-40 transition-all"
            title="Inicio"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setStepIndex((s) => Math.max(0, s - 1))}
            disabled={stepIndex === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 active:scale-95 disabled:opacity-40 transition-all"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Anterior
          </button>
          <button
            onClick={() => setStepIndex((s) => Math.min(totalSteps - 1, s + 1))}
            disabled={stepIndex >= totalSteps - 1}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 active:scale-95 disabled:opacity-40 transition-all"
          >
            Siguiente
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Interactive Scrubber Slider */}
        {totalSteps > 1 && (
          <div className="flex items-center gap-2.5 flex-1 min-w-[140px] max-w-xs">
            <input
              type="range"
              min={0}
              max={totalSteps - 1}
              value={stepIndex}
              onChange={(e) => setStepIndex(Number(e.target.value))}
              className="w-full accent-brand-600 cursor-pointer h-1.5"
              aria-label="Selector de paso de ejecución"
            />
          </div>
        )}

        <span className="text-xs font-mono text-slate-500">
          Paso {stepIndex + 1} / {totalSteps}
        </span>
      </div>

      {!trace.ok && trace.errorTitle && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 flex items-start gap-2 text-xs text-rose-900">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">{trace.errorTitle}:</strong> {trace.errorExplanation}
          </div>
        </div>
      )}

      {current && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 font-mono text-xs overflow-auto max-h-52">
            {lines.map((line, i) => {
              const lineNo = i + 1;
              const isCurrent = current.line === lineNo;
              return (
                <div
                  key={lineNo}
                  className={`flex gap-2.5 px-2 py-0.5 rounded transition-colors ${
                    isCurrent ? 'bg-brand-100/90 text-brand-950 font-semibold' : 'text-slate-600'
                  }`}
                >
                  <span className="w-4 text-right text-slate-400 select-none">{lineNo}</span>
                  <span className="whitespace-pre">{line || ' '}</span>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white overflow-auto max-h-52">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-3 py-1.5 font-semibold font-sans">Variable</th>
                  <th className="px-3 py-1.5 font-semibold font-sans">Valor</th>
                  <th className="px-3 py-1.5 font-semibold font-sans">Tipo · ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {current.variables.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-3 text-slate-400 font-sans italic">
                      Sin variables asignadas todavía.
                    </td>
                  </tr>
                ) : (
                  current.variables.map((v) => (
                    <tr
                      key={v.name}
                      className={`transition-colors duration-200 ${v.changed ? 'bg-brand-50/80' : ''}`}
                    >
                      <td className="px-3 py-1.5 font-semibold text-slate-900">{v.name}</td>
                      <td className="px-3 py-1.5 text-brand-800">{v.valueRepr}</td>
                      <td className="px-3 py-1.5 text-slate-400">
                        {v.typeName} · {v.objectId}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
