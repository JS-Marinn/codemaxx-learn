import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lock,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AttemptRecord,
  ConceptNode,
  ProblemSpec,
  ReviewQueueItem,
  UserConceptState,
} from '../types/domain';
import type { AuthUser, CourseDefinition } from '../types/course';
import {
  computeRetention,
  REVIEW_RETENTION_THRESHOLD,
  type DashboardMetrics,
} from '../engine/learningEngine';
import { renderInlineMarkdown } from './InlineMarkdown';

interface DashboardViewProps {
  course: CourseDefinition;
  user: AuthUser | null;
  nodes: ConceptNode[];
  states: Record<string, UserConceptState>;
  attempts: AttemptRecord[];
  streakDays: number;
  metrics: DashboardMetrics;
  nextLearnNode: ConceptNode | null;
  reviewQueue: ReviewQueueItem[];
  synthesisProblems: ProblemSpec[];
  nowMs: number;
  onResumeLearn: (conceptId?: string) => void;
  onStartReview: () => void;
  onOpenSynthesis: (problemId: string) => void;
  onOpenPlacement: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onResetProgress: () => void;
}

function formatRelativeTime(timestamp: number | null, nowMs: number): string {
  if (!timestamp) return 'Aún sin comenzar';
  const diffSec = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSec < 60) return 'Trabajado hace un momento';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Trabajado hace ${diffMin} min`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `Trabajado hace ${diffHrs} h`;
  const diffDays = Math.floor(diffHrs / 24);
  return `Trabajado hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  course,
  user,
  nodes,
  states,
  attempts,
  streakDays,
  metrics,
  nextLearnNode,
  reviewQueue,
  synthesisProblems,
  nowMs,
  onResumeLearn,
  onStartReview,
  onOpenSynthesis,
  onOpenPlacement,
  onOpenAuth,
  onResetProgress,
}) => {
  const [modalNodeId, setModalNodeId] = useState<string | null>(null);
  const [modalSynthId, setModalSynthId] = useState<string | null>(null);
  const [hoveredTileId, setHoveredTileId] = useState<string | null>(null);
  const [activeSynthStage, setActiveSynthStage] = useState<1 | 2 | 3>(1);

  // Close lesson modal with Escape key
  useEffect(() => {
    if (!modalNodeId && !modalSynthId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalNodeId(null);
        setModalSynthId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalNodeId, modalSynthId]);

  const activeNode = nextLearnNode ?? nodes[nodes.length - 1];
  const activeState = states[activeNode.id];
  const activeConfidencePct =
    activeState?.status === 'mastered'
      ? 100
      : activeState?.status === 'available' && activeState.solvedProblemIds.length === 0
        ? 0
        : Math.round((activeState?.masteryProb ?? 0) * 100);

  const masteredNodes = nodes
    .filter((n) => states[n.id]?.status === 'mastered')
    .map((n) => ({
      node: n,
      state: states[n.id],
      retentionPct: Math.round(computeRetention(states[n.id], nowMs) * 100),
    }))
    .sort((a, b) => a.retentionPct - b.retentionPct);

  const masteredCount = masteredNodes.length;
  const correctAttempts = attempts.filter((a) => a.passed).length;

  const chartPoints = (() => {
    const chronological = [...attempts].reverse();
    const pts: number[] = [0];
    let acc = 0;
    for (const a of chronological) {
      if (a.passed) acc += 1;
      pts.push(acc);
    }
    return pts;
  })();

  const solvedSynthesisSet = new Set(
    attempts.filter((a) => a.passed && a.conceptId.endsWith('-synthesis')).map((a) => a.problemId)
  );

  const stageName = (s: number) =>
    s === 1 ? 'Fundamentos' : s === 2 ? 'Core Python' : 'Python Idiomático';

  const stage1Nodes = nodes.filter((n) => n.stage === 1);
  const stage2Nodes = nodes.filter((n) => n.stage === 2);
  const stage3Nodes = nodes.filter((n) => n.stage === 3);
  const stage1Mastered = stage1Nodes.filter((n) => states[n.id]?.status === 'mastered').length;
  const stage2Mastered = stage2Nodes.filter((n) => states[n.id]?.status === 'mastered').length;
  const stage3Mastered = stage3Nodes.filter((n) => states[n.id]?.status === 'mastered').length;

  const stage1Synth = synthesisProblems.filter((p) => p.conceptId === 'stage1-synthesis');
  const stage2Synth = synthesisProblems.filter((p) => p.conceptId === 'stage2-synthesis');
  const stage3Synth = synthesisProblems.filter((p) => p.conceptId === 'stage3-synthesis');
  const displayedSynth =
    activeSynthStage === 1 ? stage1Synth : activeSynthStage === 2 ? stage2Synth : stage3Synth;
  const displayedSynthSolved = displayedSynth.filter((p) => solvedSynthesisSet.has(p.id)).length;

  const hoveredNode = hoveredTileId ? nodes.find((n) => n.id === hoveredTileId) ?? null : null;
  const modalNode = modalNodeId ? nodes.find((n) => n.id === modalNodeId) ?? null : null;
  const modalNodeState = modalNode ? states[modalNode.id] : null;
  const modalSynth = modalSynthId ? synthesisProblems.find((p) => p.id === modalSynthId) ?? null : null;

  const modalUnlocks = modalNode
    ? nodes.filter((n) => n.prerequisites.includes(modalNode.id))
    : [];

  return (
    <div className="min-h-[calc(100vh-56px)] bg-pymaxx-grid py-6 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        {/* 2x2 Bento Grid (fits cleanly within 1280x800 viewport) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* ===============================================================
              TOP-LEFT: DOMINIO (Concepto activo + barra lineal + CTA)
             =============================================================== */}
          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-b from-brand-50/75 to-white border border-brand-200/70 shadow-sm p-5 sm:p-6 flex flex-col justify-between transition-shadow hover:shadow-md">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-widest text-brand-700">
                  DOMINIO · {course.shortTitle.toUpperCase()}
                </div>
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white border border-brand-200 text-brand-700">
                  {course.runtimeLabel}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5 leading-snug">
                {activeNode.title}
              </h1>
              <div className="text-xs font-medium text-slate-500 mt-1">
                Etapa {activeNode.stage} · {stageName(activeNode.stage)} · L
                {String(activeNode.order).padStart(2, '0')}
              </div>

              <div className="mt-5">
                <div className="font-display tabular-nums text-4xl font-bold text-slate-900 tracking-tight">
                  {activeConfidencePct}%
                </div>
                <div className="mt-2.5 h-2 w-full rounded-full bg-slate-200/80 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-600 via-brand-500 to-accent-400 rounded-full transition-all duration-500"
                    style={{ width: `${activeConfidencePct}%` }}
                  />
                </div>
                <div className="text-xs text-slate-500 mt-2.5">
                  {formatRelativeTime(activeState?.lastPracticedAt ?? null, nowMs)}
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className="text-brand-700">TU CONFIANZA DE DOMINIO</span>
                <span className="text-slate-400 italic font-semibold">DE CADA RESPUESTA</span>
              </div>

              <button
                onClick={() => onResumeLearn(activeNode.id)}
                className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white text-sm font-bold shadow-sm transition-all flex items-center justify-center gap-1.5"
              >
                <span>
                  {activeState?.lastPracticedAt ? 'Continuar sesión' : 'Empezar sesión'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              {masteredCount < nodes.length && (
                <button
                  onClick={onOpenPlacement}
                  className="w-full py-1 text-xs font-medium text-slate-500 hover:text-brand-700 transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>¿Ya conoces lo básico? Hacer test de nivel</span>
                </button>
              )}
            </div>
          </div>

          {/* ===============================================================
              TOP-RIGHT: MAPA DE LECCIONES (Etapa 1 + Etapa 2 + Hover Live)
             =============================================================== */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 shadow-sm p-5 sm:p-6 flex flex-col justify-between transition-shadow hover:shadow-md">
            <div className="space-y-4">
              {/* Etapa 1, 2 & 3 Rows */}
              {[
                {
                  stage: 1 as const,
                  label: 'ETAPA 1',
                  sub: 'Fundamentos',
                  list: stage1Nodes,
                  done: stage1Mastered,
                },
                {
                  stage: 2 as const,
                  label: 'ETAPA 2',
                  sub: 'Core Python',
                  list: stage2Nodes,
                  done: stage2Mastered,
                },
                {
                  stage: 3 as const,
                  label: 'ETAPA 3',
                  sub: 'Python Idiomático',
                  list: stage3Nodes,
                  done: stage3Mastered,
                },
              ]
                .filter((tier) => tier.list.length > 0)
                .map((tier) => (
                <div key={tier.stage}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-extrabold uppercase tracking-wider ${
                          tier.stage === 1 ? 'text-brand-700' : 'text-brand-800'
                        }`}
                      >
                        {tier.label}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{tier.sub}</span>
                    </div>
                    <span className="text-xs font-mono font-semibold text-slate-400">
                      {tier.done}/{tier.list.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {tier.list.map((node) => {
                      const st = states[node.id];
                      const isActive = node.id === activeNode.id && st?.status !== 'mastered';
                      let tileCls = 'bg-slate-100 border-slate-200/80 text-slate-400 hover:border-slate-300';
                      if (st?.status === 'mastered') {
                        const r = computeRetention(st, nowMs);
                        tileCls =
                          r < REVIEW_RETENTION_THRESHOLD
                            ? 'bg-orange-400 border-orange-500 text-white'
                            : 'bg-emerald-600 border-emerald-700 text-white';
                      } else if (st?.status === 'learning') {
                        tileCls = 'bg-pygold-200 border-pygold-500 text-brand-950';
                      } else if (st?.status === 'available') {
                        tileCls = 'bg-white border-2 border-brand-500 text-brand-700';
                      }

                      return (
                        <button
                          key={node.id}
                          onClick={() => setModalNodeId(node.id)}
                          onMouseEnter={() => setHoveredTileId(node.id)}
                          onMouseLeave={() => setHoveredTileId((prev) => (prev === node.id ? null : prev))}
                          onFocus={() => setHoveredTileId(node.id)}
                          aria-label={`Lección ${node.order}: ${node.title}`}
                          className={`relative w-8 h-8 rounded-lg border text-[11px] font-mono font-bold transition-all duration-150 flex items-center justify-center hover:-translate-y-0.5 hover:shadow-sm active:scale-95 ${tileCls} ${
                            isActive ? 'ring-2 ring-brand-400/50 ring-offset-1' : ''
                          }`}
                        >
                          {node.order}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Live Hover Preview Strip */}
              <div className="h-5 flex items-center text-xs transition-all">
                {hoveredNode ? (
                  <div className="flex items-center gap-2 text-slate-700 animate-fade-up truncate">
                    <span className="font-mono font-bold text-brand-700">
                      E{hoveredNode.stage} · L{String(hoveredNode.order).padStart(2, '0')}
                    </span>
                    <span className="font-semibold truncate">{hoveredNode.title}</span>
                    <span className="text-slate-400 hidden sm:inline">· Clic para ver detalle</span>
                  </div>
                ) : (
                    <span className="text-slate-400">
                      Pasa el cursor o haz clic en cualquier lección (L01–L{String(nodes.length).padStart(2, '0')}) para ver detalles y abrirla.
                    </span>
                  )}
                </div>

                {/* Synthesis Row with Stage 1 / 2 / 3 Switcher */}
                <div className="pt-3.5 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-pygold-700">
                        SÍNTESIS
                      </span>
                      <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
                        {([1, 2, 3] as const).map((stNum) => (
                          <button
                            key={stNum}
                            onClick={() => setActiveSynthStage(stNum)}
                            className={`px-2 py-0.5 rounded-md transition-all ${
                              activeSynthStage === stNum
                                ? 'bg-white text-brand-800 shadow-xs'
                                : 'text-slate-500 hover:text-slate-800'
                            }`}
                          >
                            Etapa {stNum}
                          </button>
                        ))}
                      </div>
                    </div>
                  <span className="text-xs font-mono font-semibold text-slate-400">
                    {displayedSynthSolved}/{displayedSynth.length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {displayedSynth.map((prob, idx) => {
                    const done = solvedSynthesisSet.has(prob.id);
                    return (
                      <button
                        key={prob.id}
                        onClick={() => setModalSynthId(prob.id)}
                        className={`px-3 h-8 rounded-lg border text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 active:scale-95 flex items-center gap-1.5 ${
                          done
                            ? 'bg-emerald-600 border-emerald-700 text-white'
                            : 'bg-pygold-50/70 border-pygold-300/90 text-slate-800 hover:border-brand-500 hover:bg-brand-50/40 hover:text-brand-800'
                        }`}
                      >
                        <span className="font-mono text-[11px]">S{idx + 1}</span>
                        <span className="hidden sm:inline truncate max-w-[115px]">
                          {prob.domain.replace('_', ' ')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Color Legend */}
            <div className="mt-5 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-100 border border-slate-200" />
                Bloqueada
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-white border-2 border-brand-500" />
                Disponible
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-pygold-200 border border-pygold-500" />
                En progreso
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-600" />
                Dominada
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-orange-400" />
                Por repasar
              </span>
            </div>
          </div>

          {/* ===============================================================
              BOTTOM-LEFT: MEMORIA (Repetición espaciada FSRS)
             =============================================================== */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm p-5 sm:p-6 flex flex-col justify-between transition-shadow hover:shadow-md">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                MEMORIA
              </div>

              {masteredNodes.length === 0 ? (
                <>
                  <h2 className="text-lg font-bold text-slate-900 mt-1.5">
                    Nada por reforzar aún
                  </h2>
                  <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                    Tus repasos aparecerán aquí conforme domines lecciones. Cada una muestra cuánta memoria queda — 100% justo al dominarla, bajando con el paso del tiempo hasta programar un repaso.
                  </p>
                </>
              ) : (
                <div className="mt-2.5 space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-base font-bold text-slate-900">
                      {reviewQueue.length > 0
                        ? `${reviewQueue.length} ${reviewQueue.length === 1 ? 'lección por reforzar' : 'lecciones por reforzar'}`
                        : 'Memoria sólida'}
                    </h2>
                    {reviewQueue.length === 0 && metrics.nextReviewHours !== null && (
                      <span className="text-xs text-slate-400">
                        Próx. repaso ~{metrics.nextReviewHours}h
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    {masteredNodes.slice(0, 5).map(({ node, retentionPct }) => {
                      const due = retentionPct < REVIEW_RETENTION_THRESHOLD * 100;
                      return (
                        <button
                          key={node.id}
                          onClick={() => setModalNodeId(node.id)}
                          className="w-full text-left space-y-1 group"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700 group-hover:text-brand-700 truncate pr-2 transition-colors">
                              L{String(node.order).padStart(2, '0')} · {node.shortTitle}
                            </span>
                            <span
                              className={`font-mono font-bold ${
                                due ? 'text-amber-600' : 'text-brand-700'
                              }`}
                            >
                              {retentionPct}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                due ? 'bg-orange-400' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${retentionPct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 pt-3.5 border-t border-slate-100">
              <button
                onClick={onStartReview}
                disabled={reviewQueue.length === 0}
                className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
                  reviewQueue.length > 0
                    ? 'text-brand-700 hover:text-brand-800'
                    : 'text-slate-400 cursor-not-allowed'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  {reviewQueue.length > 0
                    ? `Iniciar sesión de repaso (${reviewQueue.length}) →`
                    : 'Los repasos se activarán cuando baje tu retención'}
                </span>
              </button>
            </div>
          </div>

          {/* ===============================================================
              BOTTOM-RIGHT: TU PROGRESO
             =============================================================== */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 shadow-sm p-5 sm:p-6 flex flex-col justify-between transition-shadow hover:shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    TU PROGRESO
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 mt-0.5">Recorrido Etapas 1–3</h2>
                </div>
                <span className="text-xs font-mono font-bold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full">
                  {metrics.overallMasteryPct}% global
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-4">
                <div>
                  <div className="text-xs text-slate-400 font-medium">Racha</div>
                  <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {streakDays} {streakDays === 1 ? 'día' : 'días'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Dominadas</div>
                  <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {masteredCount}{' '}
                    <span className="text-sm font-medium text-slate-400">de {nodes.length}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">Aciertos</div>
                  <div className="text-xl font-extrabold text-brand-700 mt-0.5">
                    {correctAttempts}
                  </div>
                </div>
              </div>

              <div className="mt-4 h-20 w-full rounded-xl bg-slate-50/70 border border-slate-100 p-2.5 flex items-end">
                <ProgressSparkline values={chartPoints} />
              </div>
            </div>

            <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              {user ? (
                <span className="text-emerald-700 font-medium">
                  Sincronizado en SQLite · @{user.username}
                </span>
              ) : (
                <button
                  onClick={() => onOpenAuth('register')}
                  className="text-brand-600 hover:text-brand-700 font-semibold transition-colors"
                >
                  Modo invitado local · Crea una cuenta para guardar tu progreso →
                </button>
              )}
              <button
                onClick={onResetProgress}
                className="inline-flex items-center gap-1 hover:text-rose-600 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reiniciar progreso
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          LESSON DETAIL MODAL (Opens when clicking any lesson from Dashboard)
         =================================================================== */}
      {modalNode && modalNodeState && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setModalNodeId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full shadow-2xl overflow-hidden animate-modal-in"
          >
            {/* Modal Top Header */}
            <div className="px-6 py-5 bg-gradient-to-b from-brand-50/70 to-white border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                  <span className="text-brand-700">
                    ETAPA {modalNode.stage} · LECCIÓN {String(modalNode.order).padStart(2, '0')}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span
                    className={
                      modalNodeState.status === 'locked'
                        ? 'text-slate-400'
                        : modalNodeState.status === 'mastered'
                          ? 'text-emerald-600'
                          : modalNodeState.status === 'learning'
                            ? 'text-pygold-700'
                            : 'text-brand-600'
                    }
                  >
                    {modalNodeState.status === 'locked'
                      ? 'BLOQUEADA'
                      : modalNodeState.status === 'mastered'
                        ? 'DOMINADA'
                        : modalNodeState.status === 'learning'
                          ? 'EN PROGRESO'
                          : 'DISPONIBLE'}
                  </span>
                </div>

                {/* Clear Lesson Name */}
                <h2 className="text-xl font-extrabold text-slate-900 mt-1.5 leading-snug">
                  {modalNode.title}
                </h2>
              </div>

              <button
                onClick={() => setModalNodeId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition-colors"
                aria-label="Cerrar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">
                {renderInlineMarkdown(modalNode.summary)}
              </p>

              {/* Progress / Retention bar inside modal */}
              {modalNodeState.status !== 'locked' && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {modalNodeState.status === 'mastered'
                        ? 'Retención de memoria actual'
                        : 'Confianza de dominio'}
                    </span>
                    <span className="font-mono font-bold text-brand-700">
                      {modalNodeState.status === 'mastered'
                        ? `${Math.round(computeRetention(modalNodeState, nowMs) * 100)}%`
                        : modalNodeState.status === 'available' &&
                            modalNodeState.solvedProblemIds.length === 0
                          ? '0%'
                          : `${Math.round(modalNodeState.masteryProb * 100)}%`}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        modalNodeState.status === 'mastered'
                          ? 'bg-emerald-600'
                          : 'bg-gradient-to-r from-brand-600 to-pygold-400'
                      }`}
                      style={{
                        width: `${
                          modalNodeState.status === 'mastered'
                            ? Math.round(computeRetention(modalNodeState, nowMs) * 100)
                            : modalNodeState.status === 'available' &&
                                modalNodeState.solvedProblemIds.length === 0
                              ? 0
                              : Math.round(modalNodeState.masteryProb * 100)
                        }%`,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />~{modalNode.estimatedMinutes} min · 6 ejercicios
                    </span>
                    <span>{modalNodeState.solvedProblemIds.length}/6 resueltos</span>
                  </div>
                </div>
              )}

              {/* Key Trap Preview */}
              <div className="rounded-xl bg-pygold-50 border border-pygold-300/80 p-3.5 flex items-start gap-2.5 text-xs text-slate-800">
                <AlertTriangle className="w-4 h-4 text-pygold-700 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-900">Trampa clave que evitarás: </span>
                  {renderInlineMarkdown(modalNode.keyTrap)}
                </div>
              </div>

              {/* Clickable Prerequisites & Unlocks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Prerrequisitos
                  </div>
                  {modalNode.prerequisites.length === 0 ? (
                    <span className="text-xs text-slate-500">Ninguno (punto de partida)</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {modalNode.prerequisites.map((pid) => {
                        const pn = nodes.find((x) => x.id === pid);
                        if (!pn) return null;
                        const met = states[pid]?.status === 'mastered';
                        return (
                          <button
                            key={pid}
                            onClick={() => setModalNodeId(pid)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border transition-colors ${
                              met
                                ? 'bg-brand-50 border-brand-200 text-brand-800 hover:bg-brand-100'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            {met && <CheckCircle2 className="w-3 h-3 text-brand-600" />}
                            <span>
                              L{String(pn.order).padStart(2, '0')} · {pn.shortTitle}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Desbloquea
                  </div>
                  {modalUnlocks.length === 0 ? (
                    <span className="text-xs text-slate-500">
                      Cierre de Etapa {modalNode.stage}
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {modalUnlocks.map((un) => (
                        <button
                          key={un.id}
                          onClick={() => setModalNodeId(un.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-slate-50 border border-slate-200 text-slate-600 hover:border-brand-400 hover:text-brand-800 transition-colors"
                        >
                          L{String(un.order).padStart(2, '0')} · {un.shortTitle}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer CTA */}
            <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setModalNodeId(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cerrar
              </button>

              {modalNodeState.status !== 'locked' ? (
                <button
                  onClick={() => {
                    const id = modalNode.id;
                    setModalNodeId(null);
                    onResumeLearn(id);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-bold shadow-sm transition-all"
                >
                  <span>
                    {modalNodeState.status === 'mastered'
                      ? 'Practicar lección'
                      : modalNodeState.status === 'learning'
                        ? 'Continuar lección'
                        : 'Empezar lección'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-200/80 text-slate-500 text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" />
                  Completa los prerrequisitos primero
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          SYNTHESIS CHALLENGE MODAL (Opens when clicking S1..S6 from Dashboard)
         =================================================================== */}
      {modalSynth && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setModalSynthId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full shadow-2xl overflow-hidden animate-modal-in"
          >
            <div className="px-6 py-5 bg-gradient-to-b from-brand-50/70 to-white border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                  SÍNTESIS ETAPA{' '}
                  {modalSynth.conceptId === 'stage3-synthesis'
                    ? 3
                    : modalSynth.conceptId === 'stage2-synthesis'
                      ? 2
                      : 1}{' '}
                  · {modalSynth.domain.replace('_', ' ')}
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mt-1 leading-snug">
                  {modalSynth.title}
                </h2>
              </div>
              <button
                onClick={() => setModalSynthId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-5 space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {renderInlineMarkdown(modalSynth.prompt)}
              </p>
              <div className="text-xs text-slate-400">
                Reto integrador: refuerza automáticamente múltiples conceptos de la Etapa{' '}
                {modalSynth.conceptId === 'stage3-synthesis'
                  ? 3
                  : modalSynth.conceptId === 'stage2-synthesis'
                    ? 2
                    : 1}{' '}
                al aprobarlo.
              </div>
            </div>
            <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setModalSynthId(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cerrar
              </button>
              <button
                onClick={() => {
                  const pid = modalSynth.id;
                  setModalSynthId(null);
                  onOpenSynthesis(pid);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
              >
                <span>Resolver reto</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ProgressSparkline: React.FC<{ values: number[] }> = ({ values }) => {
  const maxVal = Math.max(4, ...values);
  const w = 420;
  const h = 58;
  const stepX = values.length > 1 ? w / (values.length - 1) : w;

  const points = values
    .map((v, idx) => {
      const x = idx * stepX;
      const y = h - (v / maxVal) * (h - 10) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPoints = `0,${h} ${points} ${w},${h}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible" preserveAspectRatio="none">
      <defs>
        <linearGradient id="codemaxx-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="codemaxx-stroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill="url(#codemaxx-area)" />
      <polyline
        fill="none"
        stroke="url(#codemaxx-stroke)"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={points}
      />
    </svg>
  );
};
