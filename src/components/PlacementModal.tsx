import React, { useState } from 'react';
import { CheckCircle2, Sparkles, X } from 'lucide-react';
import type { PlacementQuestion } from '../curriculum';

interface PlacementModalProps {
  courseTitle: string;
  questions: PlacementQuestion[];
  onClose: () => void;
  onApplyPlacement: (passedConceptIds: string[]) => void;
}

export const PlacementModal: React.FC<PlacementModalProps> = ({
  courseTitle,
  questions,
  onClose,
  onApplyPlacement,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [evaluated, setEvaluated] = useState(false);

  const allAnswered = questions.every((q) => answers[q.id] !== undefined);
  const passedTargets = questions
    .filter((q) => answers[q.id] === q.correctIndex)
    .map((q) => q.targetConceptId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[88vh] flex flex-col shadow-xl overflow-hidden animate-modal-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-brand-50/60">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Test de Nivel Adaptativo · {courseTitle}
              </h2>
              <p className="text-xs text-slate-500">
                Acredita bloques que ya dominas; volverán en 5 días para confirmar retención real.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {questions.map((q, idx) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/40">
                <div className="text-xs font-bold text-brand-700 uppercase tracking-wider">
                  {q.label}
                </div>
                <pre className="rounded-xl bg-white text-slate-800 border border-slate-200 p-3 text-xs font-mono overflow-x-auto">
                  <code>{q.code}</code>
                </pre>
                <div className="text-sm font-bold text-slate-900">
                  {idx + 1}. {q.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    let cls = 'border-slate-200 bg-white text-slate-700 hover:border-brand-400';
                    if (evaluated) {
                      if (optIdx === q.correctIndex) cls = 'border-brand-600 bg-brand-50 text-brand-900 font-bold';
                      else if (isSelected) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                    } else if (isSelected) {
                      cls = 'border-brand-600 bg-brand-50 text-brand-900 ring-1 ring-brand-500 font-semibold';
                    }
                    return (
                      <button
                        key={optIdx}
                        disabled={evaluated}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`text-left px-3 py-2 rounded-lg border text-xs font-mono transition-all ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
          {!evaluated ? (
            <>
              <span className="text-xs text-slate-500">
                Responde los {questions.length} puntos de control para calibrar tu punto de partida.
              </span>
              <button
                disabled={!allAnswered}
                onClick={() => setEvaluated(true)}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold disabled:opacity-40"
              >
                Evaluar nivel
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-xs font-semibold text-brand-900">
                <CheckCircle2 className="w-4 h-4 text-brand-600" />
                <span>
                  Aprobaste {passedTargets.length} / {questions.length} puntos de control.
                </span>
              </div>
              <button
                onClick={() => {
                  onApplyPlacement(passedTargets);
                  onClose();
                }}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
              >
                Aplicar a mi grafo
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
