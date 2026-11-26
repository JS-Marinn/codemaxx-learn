import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import type {
  ConceptNode,
  GradeResult,
  LessonSpec,
  ProblemSpec,
  ReviewQueueItem,
  UserConceptState,
} from '../types/domain';
import { LearnWorkspace } from './LearnWorkspace';

interface ReviewSessionViewProps {
  initialQueue: ReviewQueueItem[];
  problemMap: Record<string, ProblemSpec>;
  nodeMap: Record<string, ConceptNode>;
  lessonMap: Record<string, LessonSpec>;
  states: Record<string, UserConceptState>;
  drafts: Record<string, string>;
  onDraftChange: (problemId: string, code: string) => void;
  onAttemptComplete: (result: {
    problem: ProblemSpec;
    grade: GradeResult;
    lockedOut: boolean;
    attemptsOnProblem: number;
  }) => void;
  onBack: () => void;
}

export const ReviewSessionView: React.FC<ReviewSessionViewProps> = ({
  initialQueue,
  problemMap,
  nodeMap,
  lessonMap,
  states,
  drafts: _drafts,
  onDraftChange,
  onAttemptComplete,
  onBack,
}) => {
  const [queue] = useState<ReviewQueueItem[]>(initialQueue);
  const [index, setIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  if (queue.length === 0) {
    return (
      <div className="min-h-[calc(100vh-56px)] bg-pymaxx-grid flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-8 text-center shadow-sm space-y-4 animate-modal-in">
          <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Nada por reforzar ahora</h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            Tus repasos aparecerán aquí cuando alguna lección dominada baje del 85% de retención estimada.
          </p>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al Panel
          </button>
        </div>
      </div>
    );
  }

  if (index >= queue.length) {
    const totalCovered = new Set(queue.flatMap((q) => q.coveredConcepts)).size;
    return (
      <div className="min-h-[calc(100vh-56px)] bg-pymaxx-grid flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-8 text-center shadow-sm space-y-4 animate-modal-in">
          <div className="w-12 h-12 rounded-xl bg-brand-600 text-white flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">¡Sesión de repaso completada!</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Completaste <strong>{completedCount}</strong> ejercicios de recuperación
            {totalCovered > queue.length
              ? ` y refrescaste implícitamente ${totalCovered} lecciones vía FIRe.`
              : ', fortaleciendo la estabilidad de tu memoria.'}
          </p>
          <button
            onClick={onBack}
            className="px-5 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
          >
            Volver al Panel
          </button>
        </div>
      </div>
    );
  }

  const currentItem = queue[index];
  const problem = problemMap[currentItem.recommendedProblemId];
  const node = nodeMap[currentItem.conceptId];
  const lesson = lessonMap[currentItem.conceptId];

  if (!problem) return null;

  return (
    <LearnWorkspace
      node={node}
      lesson={lesson}
      problem={problem}
      conceptState={states[currentItem.conceptId]}
      mode="review"
      defaultTab="problem"
      initialCode={problem.starterCode}
      reviewMeta={{
        currentIndex: index,
        totalCount: queue.length,
        coveredConceptsCount: currentItem.coveredConcepts.length,
        retentionPct: Math.round(currentItem.retention * 100),
      }}
      onDraftChange={onDraftChange}
      onAttemptComplete={(res) => {
        onAttemptComplete(res);
        if (res.grade.passed) {
          setCompletedCount((c) => c + 1);
        }
      }}
      onNextProblem={() => setIndex((i) => i + 1)}
      onSkipProblem={() => setIndex((i) => i + 1)}
    />
  );
};
