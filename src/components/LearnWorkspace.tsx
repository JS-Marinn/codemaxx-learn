import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Cpu,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ConceptNode,
  GradeResult,
  LessonSpec,
  ProblemSpec,
  TraceResult,
  UserConceptState,
} from '../types/domain';
import { executionAdapter } from '../runtime/executionAdapter';
import { CodeEditor } from './CodeEditor';
import { MemoryStepper } from './MemoryStepper';
import { renderInlineMarkdown } from './InlineMarkdown';

type LeftTab = 'problem' | 'lecture' | 'solution';

interface LearnWorkspaceProps {
  node?: ConceptNode;
  lesson?: LessonSpec;
  problem: ProblemSpec;
  conceptState?: UserConceptState;
  mode: 'learn' | 'review' | 'synthesis';
  defaultTab?: LeftTab;
  initialCode: string;
  reviewMeta?: {
    currentIndex: number;
    totalCount: number;
    coveredConceptsCount: number;
    retentionPct: number;
  };
  onDraftChange: (problemId: string, code: string) => void;
  onAttemptComplete: (result: {
    problem: ProblemSpec;
    grade: GradeResult;
    lockedOut: boolean;
    attemptsOnProblem: number;
  }) => void;
  onNextProblem: () => void;
  onSkipProblem: () => void;
  onMarkLectureRead?: (conceptId: string) => void;
}

export const LearnWorkspace: React.FC<LearnWorkspaceProps> = ({
  node,
  lesson,
  problem,
  conceptState,
  mode,
  defaultTab = 'lecture',
  initialCode,
  reviewMeta,
  onDraftChange,
  onAttemptComplete,
  onNextProblem,
  onSkipProblem,
  onMarkLectureRead,
}) => {
  const [leftTab, setLeftTab] = useState<LeftTab>(defaultTab);
  const [code, setCode] = useState(initialCode);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [running, setRunning] = useState(false);
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  // Live mastery delta animation (+31% / ¡Dominado!)
  const [masteryDelta, setMasteryDelta] = useState<string | null>(null);
  const prevMasteryPctRef = useRef<number | null>(null);

  // Solution Lockout state
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);
  const [showSolutionConfirm, setShowSolutionConfirm] = useState(false);

  // Inline Lecture runnable block + predictions state
  const [lectureCode, setLectureCode] = useState(lesson?.workedExample.code ?? '');
  const [lectureTrace, setLectureTrace] = useState<TraceResult | null>(null);
  const [lectureRunning, setLectureRunning] = useState(false);
  const [predSelected, setPredSelected] = useState<Record<string, number>>({});

  // Optional Memory Stepper view
  const [showStepper, setShowStepper] = useState(false);
  const [trace, setTrace] = useState<TraceResult | null>(null);
  const [tracing, setTracing] = useState(false);

  // Draggable vertical split
  const [editorPct, setEditorPct] = useState(46);
  const rightPaneRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const prevProblemIdRef = useRef(problem.id);
  const prevConceptIdRef = useRef(node?.id);

  // Reset per-problem state on switch
  useEffect(() => {
    if (prevProblemIdRef.current !== problem.id) {
      prevProblemIdRef.current = problem.id;
      setCode(initialCode);
      setAttemptsCount(0);
      setGrade(null);
      setSolvedCurrent(false);
      setSolutionUnlocked(false);
      setShowSolutionConfirm(false);
      setShowStepper(false);
      setTrace(null);
      setActiveCaseIdx(0);
      if (prevConceptIdRef.current !== node?.id) {
        prevConceptIdRef.current = node?.id;
        prevMasteryPctRef.current = null;
        setLeftTab(defaultTab);
      } else if (leftTab === 'solution') {
        setLeftTab('problem');
      }
    }
  }, [problem.id, initialCode, node?.id, defaultTab, leftTab]);

  // Reset lecture snippet when switching lessons
  useEffect(() => {
    setLectureCode(lesson?.workedExample.code ?? '');
    setLectureTrace(null);
    setPredSelected({});
  }, [lesson?.conceptId, lesson?.workedExample.code]);

  // Mark lecture read
  useEffect(() => {
    if (leftTab === 'lecture' && node && onMarkLectureRead && !conceptState?.lessonRead) {
      onMarkLectureRead(node.id);
    }
  }, [leftTab, node, onMarkLectureRead, conceptState?.lessonRead]);

  // Track mastery delta to trigger tactile floating feedback
  const masteryBarPct = (() => {
    if (mode === 'review' && reviewMeta) {
      return Math.round(((reviewMeta.currentIndex + (solvedCurrent ? 1 : 0)) / reviewMeta.totalCount) * 100);
    }
    if (!conceptState) return solvedCurrent ? 100 : 0;
    if (conceptState.status === 'mastered') return 100;
    if (conceptState.status === 'available' && conceptState.solvedProblemIds.length === 0) return 0;
    return Math.round(conceptState.masteryProb * 100);
  })();

  useEffect(() => {
    if (prevMasteryPctRef.current !== null && masteryBarPct > prevMasteryPctRef.current) {
      const diff = masteryBarPct - prevMasteryPctRef.current;
      const label = masteryBarPct >= 100 ? '¡Dominado!' : `+${diff}% dominio`;
      setMasteryDelta(label);
      const t = setTimeout(() => setMasteryDelta(null), 2400);
      prevMasteryPctRef.current = masteryBarPct;
      return () => clearTimeout(t);
    }
    prevMasteryPctRef.current = masteryBarPct;
  }, [masteryBarPct]);

  // Draggable separator mouse handlers
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current || !rightPaneRef.current) return;
      const rect = rightPaneRef.current.getBoundingClientRect();
      const rel = ((e.clientY - rect.top) / rect.height) * 100;
      setEditorPct(Math.max(25, Math.min(72, rel)));
    };
    const onUp = () => {
      draggingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  // Shortcut to advance on solve
  useEffect(() => {
    if (!solvedCurrent) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        onNextProblem();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [solvedCurrent, onNextProblem]);

  const visibleCases = problem.cases.filter((c) => c.visible);
  const selectedPreviewCase = visibleCases[activeCaseIdx] ?? problem.cases[0];

  const handleCodeChange = useCallback(
    (next: string) => {
      setCode(next);
      onDraftChange(problem.id, next);
    },
    [problem.id, onDraftChange]
  );

  const handleRunPreview = async () => {
    setRunning(true);
    setShowStepper(false);
    try {
      const res = await executionAdapter.execute({
        mode: 'run',
        userCode: code,
        outputVar: problem.outputVar,
        entryPoint: problem.entryPoint,
        returnType: problem.returnType,
        checkImmutability: problem.checkImmutability,
        cases: selectedPreviewCase ? [selectedPreviewCase] : problem.cases,
        astRules: problem.astRules,
      });
      setGrade(res);
    } finally {
      setRunning(false);
    }
  };

  const handleCheckAnswer = async () => {
    setRunning(true);
    setShowStepper(false);
    const nextAttempt = attemptsCount + 1;
    setAttemptsCount(nextAttempt);
    try {
      const res = await executionAdapter.execute({
        mode: 'grade',
        userCode: code,
        outputVar: problem.outputVar,
        entryPoint: problem.entryPoint,
        returnType: problem.returnType,
        checkImmutability: problem.checkImmutability,
        cases: problem.cases,
        astRules: problem.astRules,
      });
      setGrade(res);
      if (res.passed) {
        setSolvedCurrent(true);
      }
      onAttemptComplete({
        problem,
        grade: res,
        lockedOut: solutionUnlocked,
        attemptsOnProblem: nextAttempt,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleRunStepper = async () => {
    setShowStepper(true);
    setTracing(true);
    try {
      const res = await executionAdapter.trace({
        userCode: code,
        inputs: selectedPreviewCase?.inputs ?? {},
        entryPoint: problem.entryPoint,
        callArgs: selectedPreviewCase?.callArgs,
        callKwargs: selectedPreviewCase?.callKwargs,
      });
      setTrace(res);
    } finally {
      setTracing(false);
    }
  };

  const handleRunLectureExample = async () => {
    if (!lesson) return;
    setLectureRunning(true);
    try {
      const res = await executionAdapter.trace({
        userCode: lectureCode,
        inputs: lesson.workedExample.inputs ?? {},
      });
      setLectureTrace(res);
    } finally {
      setLectureRunning(false);
    }
  };

  const handleSolutionTabClick = () => {
    if (solutionUnlocked || solvedCurrent) {
      setLeftTab('solution');
    } else {
      setShowSolutionConfirm(true);
    }
  };

  const handleCopyVar = (varName: string) => {
    navigator.clipboard?.writeText(varName).catch(() => {});
    setCopiedVar(varName);
    setTimeout(() => setCopiedVar((cur) => (cur === varName ? null : cur)), 1200);
  };

  const difficultyMeta =
    problem.difficulty === 1
      ? { label: 'FÁCIL', cls: 'text-emerald-600' }
      : problem.difficulty === 2
        ? { label: 'MEDIO', cls: 'text-pygold-700' }
        : { label: 'DIFÍCIL', cls: 'text-rose-600' };

  const firstCaseInputs = problem.cases[0]?.inputs ?? {};
  const lectureLastStep = lectureTrace?.steps[lectureTrace.steps.length - 1];
  const lectureModified = lesson ? lectureCode !== lesson.workedExample.code : false;

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col lg:flex-row bg-white overflow-hidden">
      {/* ===================================================================
          LEFT PANE (~45%): Problema | Lección | Solución
         =================================================================== */}
      <div className="w-full lg:w-[45%] h-[48vh] lg:h-full border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col bg-white min-w-0">
        {/* Concept Header Strip */}
        <div className="px-5 pt-3.5 pb-2 flex items-center justify-between gap-2 bg-slate-50/50">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 flex-shrink-0">
              {mode === 'synthesis'
                ? problem.conceptId === 'stage3-synthesis'
                  ? 'SÍNTESIS · E3'
                  : problem.conceptId === 'stage2-synthesis'
                    ? 'SÍNTESIS · E2'
                    : 'SÍNTESIS · E1'
                : `ETAPA ${node?.stage ?? 1}`}
            </span>
            <span className="text-slate-300">·</span>
            <h1 className="text-sm font-bold text-slate-900 truncate">
              {node ? node.title : problem.title}
            </h1>
          </div>

          {reviewMeta && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex-shrink-0">
              Repaso {reviewMeta.currentIndex + 1}/{reviewMeta.totalCount}
              {reviewMeta.coveredConceptsCount > 1 ? ` · FIRe ×${reviewMeta.coveredConceptsCount}` : ''}
            </span>
          )}
        </div>

        {/* Clean Underline Tab Bar: Problema | Lección | Solución */}
        <div className="px-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setLeftTab('problem')}
              className={`relative py-2.5 text-sm font-medium transition-colors ${
                leftTab === 'problem' ? 'text-brand-600 font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Problema
              {leftTab === 'problem' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-600" />
              )}
            </button>

            {lesson && (
              <button
                onClick={() => setLeftTab('lecture')}
                className={`relative py-2.5 text-sm font-medium transition-colors ${
                  leftTab === 'lecture' ? 'text-brand-600 font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Lección
                {leftTab === 'lecture' && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-600" />
                )}
              </button>
            )}

            <button
              onClick={handleSolutionTabClick}
              className={`relative py-2.5 text-sm font-medium transition-colors ${
                leftTab === 'solution' ? 'text-brand-600 font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Solución
              {leftTab === 'solution' && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-brand-600" />
              )}
            </button>
          </div>

          {leftTab === 'problem' && (
            <span className={`text-[11px] font-bold tracking-wider ${difficultyMeta.cls}`}>
              {difficultyMeta.label}
            </span>
          )}
        </div>

        {/* Left Tab Scrollable Body */}
        <div key={`${problem.id}-${leftTab}`} className="flex-1 overflow-y-auto px-6 py-5 space-y-5 animate-fade-up">
          {/* ---------------- TAB: PROBLEMA ---------------- */}
          {leftTab === 'problem' && (
            <>
              <div className="space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {problem.title}
                </div>
                <p className="text-[14.5px] text-slate-700 leading-relaxed whitespace-pre-line">
                  {renderInlineMarkdown(problem.prompt)}
                </p>
              </div>

              <div className="space-y-2">
                <h2 className="text-sm font-bold text-slate-900">Salida esperada:</h2>
                <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
                  {problem.entryPoint ? (
                    <li>
                      Define la función{' '}
                      <button
                        onClick={() => handleCopyVar(problem.entryPoint!)}
                        className="px-1.5 py-0.5 rounded bg-brand-50 hover:bg-brand-100 text-brand-900 font-mono text-xs font-semibold transition-colors"
                        title="Clic para copiar nombre de función"
                      >
                        {problem.entryPoint}(...)
                        {copiedVar === problem.entryPoint ? ' ✓' : ''}
                      </button>{' '}
                      y devuelve el resultado con <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">return</code>.
                    </li>
                  ) : (
                    <li>
                      Asigna el resultado final a la variable{' '}
                      <button
                        onClick={() => handleCopyVar(problem.outputVar)}
                        className="px-1.5 py-0.5 rounded bg-brand-50 hover:bg-brand-100 text-brand-900 font-mono text-xs font-semibold transition-colors"
                        title="Clic para copiar nombre de variable"
                      >
                        {problem.outputVar}
                        {copiedVar === problem.outputVar ? ' ✓' : ''}
                      </button>
                      .
                    </li>
                  )}
                  {problem.returnType === 'tuple' && (
                    <li>
                      El retorno debe ser exactamente una <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">tuple</code> (no una lista).
                    </li>
                  )}
                  {problem.returnType === 'set' && (
                    <li>
                      El retorno debe ser exactamente un <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">set</code> (usa <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">set()</code> para vacío).
                    </li>
                  )}
                  {problem.checkImmutability && (
                    <li>
                      Función pura: <strong>no modifiques en sitio</strong> las listas o diccionarios de entrada.
                    </li>
                  )}
                  <li>
                    Se validarán <strong>{problem.cases.length} casos</strong> ({visibleCases.length}{' '}
                    visibles y {problem.cases.length - visibleCases.length} casos borde ocultos).
                  </li>
                </ul>
              </div>

              {/* Input Variables / Parameters Schema */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {problem.entryPoint ? 'Parámetros de entrada' : 'Variables de entrada'} ·{' '}
                    {problem.domain.replace('_', ' ')}
                  </h2>
                  <span className="text-[11px] text-slate-400">Clic para copiar nombre</span>
                </div>

                <div className="rounded-lg border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                  {Object.entries(firstCaseInputs).map(([varName, sampleVal]) => (
                    <button
                      key={varName}
                      onClick={() => handleCopyVar(varName)}
                      className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-xs bg-white hover:bg-brand-50/40 transition-colors text-left"
                    >
                      <span className="font-mono font-semibold text-slate-900 flex-shrink-0">
                        {varName}
                        {copiedVar === varName && (
                          <span className="ml-2 text-[10px] font-sans text-brand-600 font-bold">
                            copiado
                          </span>
                        )}
                      </span>
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-slate-500 truncate max-w-[200px]">
                          ej. {formatPyVal(sampleVal)}
                        </span>
                        <span className="font-mono text-[11px] text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded flex-shrink-0">
                          {inferPyType(problem.cases.map((c) => c.inputs[varName]))}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Visible Examples table */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-semibold text-slate-500">Ejemplos visibles</div>
                  <div className="rounded-lg border border-slate-200 overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-3 py-2 font-semibold">
                            {problem.entryPoint ? 'Llamada' : 'Entradas'}
                          </th>
                          <th className="px-3 py-2 font-mono font-semibold">
                            {problem.entryPoint ? 'Retorno' : problem.outputVar}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono">
                        {visibleCases.map((c, idx) => (
                          <tr
                            key={c.id}
                            onClick={() => setActiveCaseIdx(idx)}
                            className={`cursor-pointer transition-colors ${
                              activeCaseIdx === idx ? 'bg-brand-50/50' : 'bg-white hover:bg-slate-50/60'
                            }`}
                            title="Clic para usar este caso en Probar / Paso a paso"
                          >
                            <td className="px-3 py-2 text-slate-600 break-all">
                              {formatCaseInputsLabel(c, problem.entryPoint)}
                            </td>
                            <td
                              className={`px-3 py-2 font-semibold break-all ${
                                c.expectedRaises ? 'text-rose-700' : 'text-brand-700'
                              }`}
                            >
                              {c.expectedRaises
                                ? `raises ${c.expectedRaises}`
                                : formatPyVal(c.expected, problem.returnType)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ---------------- TAB: LECCIÓN ---------------- */}
          {leftTab === 'lecture' && lesson && (
            <div className="space-y-5">
              <div className="space-y-3.5 text-[14.5px] text-slate-700 leading-relaxed">
                {lesson.introMarkdown.map((p, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {renderInlineMarkdown(p)}
                  </p>
                ))}
              </div>

              {/* Inline Runnable Python Example */}
              <div className="rounded-lg border border-slate-200 overflow-hidden bg-white shadow-sm">
                <div className="px-3.5 py-2.5 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    {lesson.workedExample.title}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {lectureModified && (
                      <button
                        onClick={() => {
                          setLectureCode(lesson.workedExample.code);
                          setLectureTrace(null);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white transition-colors"
                        title="Restaurar ejemplo original"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={handleRunLectureExample}
                      disabled={lectureRunning}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-300 hover:border-brand-500 hover:text-brand-700 active:scale-95 text-xs font-semibold text-slate-700 transition-all"
                    >
                      {lectureRunning ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Play className="w-3 h-3" />
                      )}
                      <span>Ejecutar</span>
                      <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">Ctrl ↵</span>
                    </button>
                  </div>
                </div>

                <textarea
                  value={lectureCode}
                  onChange={(e) => setLectureCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      handleRunLectureExample();
                    }
                  }}
                  rows={Math.max(3, lectureCode.split('\n').length)}
                  spellCheck={false}
                  className="w-full p-3.5 font-mono text-xs text-slate-800 bg-[#fafcfa] focus:outline-none focus:bg-white resize-none leading-relaxed transition-colors"
                />

                {lectureTrace && (
                  <div className="border-t border-slate-200 bg-white animate-fade-up">
                    {!lectureTrace.ok ? (
                      <div className="px-3.5 py-2.5 text-xs font-mono text-rose-600">
                        {lectureTrace.errorTitle}: {lectureTrace.errorExplanation}
                      </div>
                    ) : lectureLastStep ? (
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                          <tr>
                            <th className="px-3.5 py-1.5 font-semibold font-sans">Variable</th>
                            <th className="px-3.5 py-1.5 font-semibold font-sans">Valor</th>
                            <th className="px-3.5 py-1.5 font-semibold font-sans">Tipo</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {lectureLastStep.variables.map((v) => (
                            <tr key={v.name}>
                              <td className="px-3.5 py-1.5 text-slate-900 font-semibold">{v.name}</td>
                              <td className="px-3.5 py-1.5 text-brand-700">{v.valueRepr}</td>
                              <td className="px-3.5 py-1.5 text-slate-400">{v.typeName}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Key Trap / Mental Model */}
              <div className="space-y-2">
                <p className="text-sm text-slate-800">
                  <strong className="font-bold text-slate-900">Lo que suele confundir al inicio: </strong>
                  {node ? renderInlineMarkdown(node.keyTrap) : null}
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {lesson.mentalModelBox.points.map((pt, i) => (
                    <li key={i}>{renderInlineMarkdown(pt)}</li>
                  ))}
                </ul>
              </div>

              {/* Inline non-blocking Check your understanding */}
              <div className="pt-3 border-t border-slate-200 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Comprueba tu comprensión
                </div>
                {lesson.predictions.map((q) => {
                  const chosen = predSelected[q.id];
                  const answered = chosen !== undefined;
                  const isCorrect = answered && chosen === q.correctIndex;
                  const letters = ['A', 'B', 'C', 'D'];

                  return (
                    <div key={q.id} className="rounded-lg border border-slate-200 p-4 space-y-3 bg-white">
                      <p className="text-sm font-semibold text-slate-900">
                        {renderInlineMarkdown(q.prompt)}
                      </p>
                      <pre className="rounded-md bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs font-mono text-slate-800 overflow-x-auto">
                        <code>{q.code}</code>
                      </pre>
                      <div className="space-y-1.5">
                        {q.options.map((opt, idx) => {
                          let rowCls = 'border-slate-200 hover:border-brand-400 text-slate-700 bg-white';
                          if (answered) {
                            if (idx === q.correctIndex) {
                              rowCls = 'border-brand-500 bg-brand-50/70 text-brand-900 font-semibold';
                            } else if (idx === chosen) {
                              rowCls = 'border-rose-400 bg-rose-50/70 text-rose-900';
                            } else {
                              rowCls = 'border-slate-100 text-slate-400 bg-white';
                            }
                          }
                          return (
                            <button
                              key={idx}
                              onClick={() => setPredSelected((prev) => ({ ...prev, [q.id]: idx }))}
                              className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between gap-2 transition-all active:scale-[0.99] ${rowCls}`}
                            >
                              <span className="font-mono">
                                <span className="font-bold mr-2">{letters[idx]}.</span>
                                {opt}
                              </span>
                              {answered && idx === q.correctIndex && (
                                <Check className="w-4 h-4 text-brand-600 flex-shrink-0" />
                              )}
                              {answered && idx === chosen && idx !== q.correctIndex && (
                                <X className="w-4 h-4 text-rose-600 flex-shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className={`text-xs leading-relaxed animate-fade-up ${isCorrect ? 'text-brand-800' : 'text-slate-600'}`}>
                          <strong className={isCorrect ? 'text-brand-700' : 'text-rose-700'}>
                            {isCorrect ? 'Correcto. ' : 'Casi. '}
                          </strong>
                          {renderInlineMarkdown(q.explanation)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setLeftTab('problem')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-semibold transition-all"
                >
                  Ir al problema →
                </button>
              </div>
            </div>
          )}

          {/* ---------------- TAB: SOLUCIÓN ---------------- */}
          {leftTab === 'solution' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  SOLUCIÓN DE REFERENCIA
                </span>
                <button
                  onClick={() => setLeftTab('problem')}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Ocultar
                </button>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 font-mono text-xs text-slate-900 overflow-x-auto leading-relaxed">
                {problem.solutionCode.split('\n').map((ln, idx) => (
                  <div key={idx} className="flex gap-3">
                    <span className="text-slate-400 select-none w-4 text-right">{idx + 1}</span>
                    <span className="whitespace-pre">{ln}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">La forma</h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {renderInlineMarkdown(problem.hints[0])}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900">Paso a paso</h3>
                <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
                  {problem.hints.map((h, i) => (
                    <li key={i}>{renderInlineMarkdown(h)}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================
          RIGHT PANE (~55%): Thin Mastery Bar + Light Editor + Reactive Output
         =================================================================== */}
      <div ref={rightPaneRef} className="w-full lg:w-[55%] h-[52vh] lg:h-full flex flex-col bg-white min-w-0 relative">
        {/* Thin 3.5px CodeMaxx Indigo -> Cyan Mastery Bar glued to top edge */}
        <div
          className="h-[3.5px] w-full bg-slate-100 flex-shrink-0"
          title={`Confianza de dominio: ${masteryBarPct}%`}
        >
          <div
            className={`h-full transition-all duration-500 ease-out ${
              masteryBarPct >= 100
                ? 'bg-emerald-600'
                : 'bg-gradient-to-r from-brand-600 via-brand-500 to-accent-400'
            }`}
            style={{ width: `${masteryBarPct}%` }}
          />
        </div>

        {/* Floating Live Mastery Delta Pop (+31% / ¡Dominado!) */}
        {masteryDelta && (
          <div className="absolute right-4 top-3 z-20 pointer-events-none inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-brand-700 text-accent-200 text-xs font-bold shadow-md animate-delta-pop">
            <Sparkles className="w-3 h-3 text-accent-300" />
            <span>{masteryDelta}</span>
          </div>
        )}

        {/* Active Preview Case Switcher Strip */}
        <div className="px-4 py-1.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between gap-2 text-[11px] flex-shrink-0">
          <div className="flex items-center gap-1.5 min-w-0 flex-1 overflow-hidden">
            {visibleCases.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => setActiveCaseIdx(idx)}
                className={`px-2 py-0.5 rounded-md font-medium transition-colors flex-shrink-0 ${
                  activeCaseIdx === idx
                    ? 'bg-white text-brand-800 border border-brand-200 shadow-xs font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Caso {idx + 1}
              </button>
            ))}
            {selectedPreviewCase && (
              <span className="ml-1.5 font-mono text-slate-500 truncate hidden sm:inline">
                {formatCaseInputsLabel(selectedPreviewCase, problem.entryPoint)}
              </span>
            )}
          </div>

          <button
            onClick={() => handleCodeChange(problem.starterCode)}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-700 transition-colors flex-shrink-0"
            title="Restaurar código inicial"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reiniciar</span>
          </button>
        </div>

        {/* Lockout banner when Solution was viewed */}
        {solutionUnlocked && !solvedCurrent && (
          <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 flex items-center gap-2 flex-shrink-0 animate-fade-up">
            <Lock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>
              <strong className="text-slate-800">Bloqueo activo</strong> — tu próximo acierto en este problema no contará para dominio. Los errores no te penalizan.
            </span>
          </div>
        )}

        {/* Top: Light CodeMirror 6 Editor with Live Error Line Highlight */}
        <div style={{ height: `${editorPct}%` }} className="min-h-[140px] flex-shrink-0 overflow-hidden">
          <CodeEditor
            value={code}
            onChange={handleCodeChange}
            onRun={handleRunPreview}
            onSubmit={solvedCurrent ? onNextProblem : handleCheckAnswer}
            errorLine={grade && !grade.passed ? grade.diagnosticLine : null}
            enableAutocomplete={false}
          />
        </div>

        {/* Draggable Horizontal Separator */}
        <div
          onMouseDown={() => {
            draggingRef.current = true;
            document.body.style.cursor = 'row-resize';
            document.body.style.userSelect = 'none';
          }}
          className="h-1.5 bg-slate-50 hover:bg-brand-100 border-y border-slate-200 cursor-row-resize flex items-center justify-center flex-shrink-0 transition-colors"
          title="Arrastra para ajustar el tamaño del editor"
        >
          <span className="w-8 h-0.5 rounded-full bg-slate-300" />
        </div>

        {/* Action Bar */}
        <div className="px-5 py-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-white flex-shrink-0">
          <button
            onClick={handleRunStepper}
            disabled={running || tracing}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border active:scale-95 transition-all ${
              showStepper
                ? 'border-brand-300 bg-brand-50 text-brand-800'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
            title="Inspecciona línea por línea las variables y referencias en memoria"
          >
            {tracing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Cpu className="w-3.5 h-3.5" />}
            <span>Paso a paso</span>
          </button>

          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2.5">
              {!solvedCurrent && (
                <button
                  onClick={onSkipProblem}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 px-2 py-1.5 transition-colors"
                >
                  Saltar problema →
                </button>
              )}

              <button
                onClick={handleRunPreview}
                disabled={running}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-slate-400 active:scale-[0.98] text-slate-800 text-xs font-semibold transition-all disabled:opacity-50"
              >
                <span>Probar</span>
                <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">Ctrl ↵</span>
              </button>

              {solvedCurrent ? (
                <button
                  onClick={onNextProblem}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-semibold shadow-sm transition-all"
                >
                  <span>Siguiente problema →</span>
                  <span className="text-[11px] font-mono text-brand-100 hidden sm:inline">Ctrl ↵</span>
                </button>
              ) : (
                <button
                  onClick={handleCheckAnswer}
                  disabled={running}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
                >
                  {running && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{running ? 'Comprobando…' : 'Comprobar'}</span>
                  <span className="text-[11px] font-mono text-brand-100 hidden sm:inline">Shift Ctrl ↵</span>
                </button>
              )}
            </div>
            <span className="text-[10px] text-slate-400 mt-1">
              Probar previsualiza · Comprobar califica
            </span>
          </div>
        </div>

        {/* Bottom Output / Feedback Pane */}
        <div className="flex-1 overflow-y-auto bg-white">
          {showStepper ? (
            <MemoryStepper
              trace={trace}
              code={code}
              loading={tracing}
              onRunTrace={handleRunStepper}
            />
          ) : !grade ? (
            <div className="h-full flex items-center justify-center p-6 text-sm text-slate-400 text-center">
              Escribe tu código Python y ejecútalo para ver los resultados aquí.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 animate-fade-up">
              {grade.mode === 'grade' && grade.passed && (
                <div>
                  <div className="px-5 py-3 bg-emerald-50/90 border-b border-emerald-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>¡Correcto!</span>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-700/80 tabular-nums">
                      {grade.caseResults.length}/{grade.caseResults.length} casos · {grade.elapsedMs} ms
                    </span>
                  </div>
                  {lesson && (
                    <div className="px-5 py-3.5 text-xs sm:text-[13.5px] text-slate-600 leading-relaxed bg-white">
                      {renderInlineMarkdown(lesson.quickRecap)}
                    </div>
                  )}
                </div>
              )}

              {grade.mode === 'grade' && !grade.passed && (
                <div className="px-5 py-3.5 bg-rose-50/85 border-b border-rose-100 flex items-start gap-2.5">
                  <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-rose-800">
                      {grade.diagnosticTitle || 'Tu resultado no coincide con el esperado.'}
                    </div>
                    {grade.diagnosticExplanation && (
                      <p className="text-rose-900/80 leading-relaxed">
                        {renderInlineMarkdown(grade.diagnosticExplanation)}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {grade.mode === 'run' && (
                <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    Vista previa sobre <strong>Caso {activeCaseIdx + 1}</strong> (no afecta tu dominio)
                  </span>
                  <span className="font-mono text-slate-400">{grade.elapsedMs} ms</span>
                </div>
              )}

              {grade.caseResults.length === 0 && !grade.passed && grade.mode === 'run' && (
                <div className="px-5 py-4 font-mono text-xs text-rose-600">
                  {grade.diagnosticTitle}: {grade.diagnosticExplanation}
                </div>
              )}

              {grade.caseResults.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-50/60 text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="px-5 py-2.5 font-semibold font-sans">Caso</th>
                        <th className="px-4 py-2.5 font-semibold font-sans">
                          {problem.entryPoint ? 'Argumentos' : 'Entradas'}
                        </th>
                        <th className="px-4 py-2.5 font-semibold">
                          {problem.entryPoint ? 'Retorno' : problem.outputVar}
                        </th>
                        <th className="px-4 py-2.5 font-semibold font-sans text-right">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {grade.caseResults.map((cr) => (
                        <tr key={cr.id} className="hover:bg-slate-50/40">
                          <td className="px-5 py-2.5 font-sans text-slate-700 font-medium">
                            {cr.label}
                            {!cr.visible && (
                              <span className="ml-1.5 text-[10px] text-slate-400 font-normal">
                                (oculto)
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-slate-500">
                            {cr.visible ? cr.inputsRepr : '—'}
                          </td>
                          <td
                            className={`px-4 py-2.5 font-semibold ${
                              cr.passed ? 'text-slate-900' : 'text-rose-700'
                            }`}
                          >
                            {cr.visible ? cr.actualRepr : cr.passed ? 'OK' : 'No coincide'}
                          </td>
                          <td className="px-4 py-2.5 text-right font-sans">
                            {cr.passed ? (
                              <span className="text-brand-600 font-semibold">✓</span>
                            ) : (
                              <span className="text-rose-600 font-semibold">✗</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {grade.stdout && (
                <div className="px-5 py-3 bg-slate-50/60">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Consola (stdout)
                  </div>
                  <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap">
                    {grade.stdout}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Solution Confirmation Modal */}
      {showSolutionConfirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowSolutionConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-4 animate-modal-in"
          >
            <h3 className="text-base font-bold text-slate-900">¿Ver la solución?</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Si ves la solución de este problema, se activará el <strong>bloqueo de crédito</strong>: tu próximo acierto en este ejercicio no sumará confianza de dominio (y los fallos tampoco te penalizarán).
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setShowSolutionConfirm(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Seguir intentando
              </button>
              <button
                onClick={() => {
                  setSolutionUnlocked(true);
                  setShowSolutionConfirm(false);
                  setLeftTab('solution');
                }}
                className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
              >
                Ver solución
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function formatPyVal(val: unknown, returnType?: ProblemSpec['returnType']): string {
  if (val === null || val === undefined) return 'None';
  if (val === true) return 'True';
  if (val === false) return 'False';
  if (typeof val === 'string') return JSON.stringify(val);
  if (Array.isArray(val)) {
    if (returnType === 'tuple') {
      const inner = val.map((item) => formatPyVal(item)).join(', ');
      return val.length === 1 ? `(${inner},)` : `(${inner})`;
    }
    if (returnType === 'set') {
      if (val.length === 0) return 'set()';
      return `{${val.map((item) => formatPyVal(item)).join(', ')}}`;
    }
    return `[${val.map((item) => formatPyVal(item)).join(', ')}]`;
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>).map(
      ([k, v]) => `${JSON.stringify(k)}: ${formatPyVal(v)}`
    );
    return `{${entries.join(', ')}}`;
  }
  return String(val);
}

function formatCaseInputsLabel(
  c: ProblemSpec['cases'][number],
  entryPoint?: string
): string {
  if (c.callArgs !== undefined || c.callKwargs !== undefined) {
    const parts: string[] = (c.callArgs ?? []).map((a) => formatPyVal(a));
    for (const [k, v] of Object.entries(c.callKwargs ?? {})) {
      parts.push(`${k}=${formatPyVal(v)}`);
    }
    return entryPoint ? `${entryPoint}(${parts.join(', ')})` : parts.join(', ');
  }
  const args = Object.entries(c.inputs)
    .map(([k, v]) => `${k}=${formatPyVal(v)}`)
    .join(', ');
  return entryPoint ? `${entryPoint}(${args})` : args;
}

function inferPyType(values: unknown[]): string {
  const types = new Set<string>();
  for (const v of values) {
    if (v === null || v === undefined) types.add('None');
    else if (typeof v === 'boolean') types.add('bool');
    else if (typeof v === 'number') types.add(Number.isInteger(v) ? 'int' : 'float');
    else if (typeof v === 'string') types.add('str');
    else if (Array.isArray(v)) types.add('list');
    else if (typeof v === 'object') types.add('dict');
  }
  if (types.has('int') && types.has('float')) {
    types.delete('int');
  }
  return Array.from(types).join(' | ') || 'any';
}
