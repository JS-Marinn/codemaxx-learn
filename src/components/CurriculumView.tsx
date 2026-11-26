import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Lock, Search, X } from 'lucide-react';
import type { ConceptNode, ProblemSpec, UserConceptState } from '../types/domain';
import type { CourseDefinition } from '../types/course';
import { renderInlineMarkdown } from './InlineMarkdown';

interface CurriculumViewProps {
  course: CourseDefinition;
  nodes: ConceptNode[];
  states: Record<string, UserConceptState>;
  totalProblems: number;
  synthesisProblems: ProblemSpec[];
  onOpenConcept: (conceptId: string) => void;
  onOpenSynthesis: (problemId: string) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  course,
  nodes,
  states,
  totalProblems,
  synthesisProblems,
  onOpenConcept,
  onOpenSynthesis,
}) => {
  const [stageFilter, setStageFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'mastered' | 'learning' | 'available' | 'locked'>('all');
  const [search, setSearch] = useState('');
  const [drawerNodeId, setDrawerNodeId] = useState<string | null>(null);

  useEffect(() => {
    if (!drawerNodeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerNodeId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerNodeId]);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const totalEdges = useMemo(
    () => nodes.reduce((sum, n) => sum + n.prerequisites.length, 0),
    [nodes]
  );

  const filteredNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return nodes.filter((n) => {
      const st = states[n.id];
      if (stageFilter !== 'all' && n.stage !== stageFilter) return false;
      if (statusFilter !== 'all' && st?.status !== statusFilter) return false;
      if (q && !`${n.title} ${n.shortTitle} ${n.summary}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [nodes, states, stageFilter, statusFilter, search]);

  const stage1Filtered = useMemo(() => filteredNodes.filter((n) => n.stage === 1), [filteredNodes]);
  const stage2Filtered = useMemo(() => filteredNodes.filter((n) => n.stage === 2), [filteredNodes]);
  const stage3Filtered = useMemo(() => filteredNodes.filter((n) => n.stage === 3), [filteredNodes]);
  const stage1Synth = useMemo(
    () => synthesisProblems.filter((p) => p.conceptId === 'stage1-synthesis'),
    [synthesisProblems]
  );
  const stage2Synth = useMemo(
    () => synthesisProblems.filter((p) => p.conceptId === 'stage2-synthesis'),
    [synthesisProblems]
  );
  const stage3Synth = useMemo(
    () => synthesisProblems.filter((p) => p.conceptId === 'stage3-synthesis'),
    [synthesisProblems]
  );
  const activeStageCount = useMemo(() => new Set(nodes.map((n) => n.stage)).size, [nodes]);

  const drawerNode = drawerNodeId ? nodeMap.get(drawerNodeId) ?? null : null;

  const neighborhood = useMemo(() => {
    if (!drawerNode) return null;

    const directPrereqs = drawerNode.prerequisites
      .map((id) => nodeMap.get(id))
      .filter((n): n is ConceptNode => Boolean(n));

    const hop2PrereqIds = new Set<string>();
    for (const p of directPrereqs) {
      for (const pp of p.prerequisites) {
        if (!drawerNode.prerequisites.includes(pp)) hop2PrereqIds.add(pp);
      }
    }
    const hop2Prereqs = Array.from(hop2PrereqIds)
      .map((id) => nodeMap.get(id))
      .filter((n): n is ConceptNode => Boolean(n));

    const directUnlocks = nodes.filter((n) => n.prerequisites.includes(drawerNode.id));
    const directUnlockIds = new Set(directUnlocks.map((n) => n.id));
    const hop2Unlocks = nodes.filter(
      (n) =>
        !directUnlockIds.has(n.id) &&
        n.id !== drawerNode.id &&
        n.prerequisites.some((pid) => directUnlockIds.has(pid))
    );

    return {
      hop2Prereqs,
      directPrereqs,
      directUnlocks,
      hop2Unlocks,
    };
  }, [drawerNode, nodes, nodeMap]);

  const statusPill = (status: UserConceptState['status']) => {
    switch (status) {
      case 'mastered':
        return { label: 'DOMINADA', cls: 'text-emerald-700' };
      case 'learning':
        return { label: 'EN PROGRESO', cls: 'text-pygold-700' };
      case 'available':
        return { label: 'DISPONIBLE', cls: 'text-brand-600' };
      default:
        return { label: 'BLOQUEADA', cls: 'text-slate-400' };
    }
  };

  return (
    <div className="min-h-[calc(100vh-56px)] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-10">
        {/* Left Sticky TOC */}
        <aside className="hidden lg:block w-44 flex-shrink-0">
          <div className="sticky top-24 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
              EN ESTA PÁGINA
            </div>
            <a
              href="#mapa"
              className="block pl-3 py-1 text-sm font-medium text-brand-700 border-l-2 border-brand-600"
            >
              Mapa
            </a>
            <a
              href="#conceptos"
              className="block pl-3 py-1 text-sm text-slate-500 hover:text-slate-900 border-l-2 border-transparent"
            >
              Lecciones
            </a>
            <a
              href="#sintesis"
              className="block pl-3 py-1 text-sm text-slate-500 hover:text-slate-900 border-l-2 border-transparent"
            >
              Síntesis E1–E3
            </a>
            <a
              href="#como-funciona"
              className="block pl-3 py-1 text-sm text-slate-500 hover:text-slate-900 border-l-2 border-transparent"
            >
              Cómo funciona
            </a>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-12">
          <section id="mapa" className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-brand-600">
              TEMARIO · {course.title.toUpperCase()}
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Grafo de Conocimiento — {course.title}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Haz clic en cualquier lección para inspeccionar su vecindario de dependencias (prerrequisitos y desbloqueos) o entrar directamente a practicar.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono font-semibold text-slate-500">
              <span>{nodes.length} lecciones</span>
              <span className="text-slate-300">·</span>
              <span>{activeStageCount} etapas activas</span>
              <span className="text-slate-300">·</span>
              <span>{totalEdges} aristas de prerrequisito</span>
              <span className="text-slate-300">·</span>
              <span>{totalProblems} problemas</span>
            </div>
          </section>

          <section id="conceptos" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold mr-1">
                  {(
                    [
                      ['all', 'Todas'],
                      [1, 'Etapa 1'],
                      [2, 'Etapa 2'],
                      [3, 'Etapa 3'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={String(val)}
                      onClick={() => setStageFilter(val)}
                      className={`px-2.5 py-1 rounded-md transition-all ${
                        stageFilter === val
                          ? 'bg-white text-brand-800 shadow-xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {(
                  [
                    ['all', 'Todos los estados'],
                    ['mastered', 'Dominadas'],
                    ['learning', 'En progreso'],
                    ['available', 'Disponibles'],
                    ['locked', 'Bloqueadas'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setStatusFilter(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 ${
                      statusFilter === key
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar lección…"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            {[
              {
                stage: 1,
                heading: 'ETAPA 1 · FUNDAMENTOS (L01–L14)',
                list: stage1Filtered,
              },
              {
                stage: 2,
                heading: 'ETAPA 2 · CORE PYTHON: FUNCIONES, ITERACIÓN Y COLECCIONES (L15–L30)',
                list: stage2Filtered,
              },
              {
                stage: 3,
                heading: 'ETAPA 3 · PYTHON IDIOMÁTICO, EXCEPCIONES Y DATOS (L31–L44)',
                list: stage3Filtered,
              },
            ]
              .filter((grp) => grp.list.length > 0)
              .map((grp) => (
                <div key={grp.stage}>
                  <div className="flex items-baseline justify-between mb-3">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                      {grp.heading}
                    </h2>
                    <span className="text-xs text-slate-400">{grp.list.length} lecciones</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {grp.list.map((node) => {
                      const st = states[node.id];
                      const pill = statusPill(st?.status ?? 'locked');
                      const isLocked = st?.status === 'locked';
                      const isSelected = drawerNodeId === node.id;

                      return (
                        <button
                          key={node.id}
                          onClick={() => setDrawerNodeId(node.id)}
                          className={`text-left rounded-xl p-4 border transition-all duration-150 hover:-translate-y-0.5 ${
                            isSelected
                              ? 'border-brand-500 bg-brand-50/40 ring-1 ring-brand-500'
                              : isLocked
                                ? 'border-slate-200/80 bg-slate-50/60 hover:border-slate-300'
                                : 'border-slate-200 bg-white hover:border-brand-400 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[11px] font-mono font-bold text-brand-700">
                              L{String(node.order).padStart(2, '0')}
                            </span>
                            <span className={`text-[10px] font-bold tracking-wider ${pill.cls}`}>
                              {pill.label}
                            </span>
                          </div>
                          <div className="text-sm font-bold text-slate-900 leading-snug">
                            {node.shortTitle}
                          </div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {renderInlineMarkdown(node.summary)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
          </section>

          <section id="sintesis" className="space-y-6 pt-4 border-t border-slate-200">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Retos de Síntesis (Sin pista del tema)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {synthesisProblems.length} problemas integradores (6 por etapa) que combinan múltiples conceptos y acreditan repaso implícito FIRe al aprobarse.
              </p>
            </div>

            {[
              { title: 'Síntesis Etapa 1 · Fundamentos', items: stage1Synth },
              { title: 'Síntesis Etapa 2 · Core Python', items: stage2Synth },
              { title: 'Síntesis Etapa 3 · Python Idiomático', items: stage3Synth },
            ]
              .filter((group) => group.items.length > 0)
              .map((group) => (
              <div key={group.title} className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-pygold-700">
                  {group.title}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {group.items.map((prob, idx) => (
                    <button
                      key={prob.id}
                      onClick={() => onOpenSynthesis(prob.id)}
                      className="text-left rounded-xl border border-slate-200 hover:border-brand-500 hover:-translate-y-0.5 p-4 transition-all bg-white"
                    >
                      <div className="text-[11px] font-mono font-bold text-brand-700 mb-1">
                        S{idx + 1} · {prob.domain.replace('_', ' ').toUpperCase()}
                      </div>
                      <div className="text-sm font-bold text-slate-900">{prob.title}</div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </section>

          <section id="como-funciona" className="space-y-4 pt-4 border-t border-slate-200 pb-8">
            <h2 className="text-lg font-extrabold text-slate-900">Cómo funciona el motor</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  num: '01',
                  title: 'Grafo de Conocimiento',
                  body: `${nodes.length} lecciones atómicas en ${activeStageCount} etapas conectadas por prerrequisitos (qué desbloquea qué) y aristas de cobertura implícita (qué fundamentos refuerza cada tema avanzado).`,
                },
                {
                  num: '02',
                  title: 'Confianza de Dominio',
                  body: 'Probabilidad real por concepto actualizada con cada respuesta (BKT). Necesitas ≥90% y 2 soluciones limpias distintas para consolidar una lección.',
                },
                {
                  num: '03',
                  title: 'Crecimiento de Estabilidad (FIRe)',
                  body: 'Resolver ejercicios avanzados acredita repaso implícito hacia sus prerrequisitos para evitar que la cola de repasos crezca sin control.',
                },
                {
                  num: '04',
                  title: 'Repetición Espaciada (FSRS)',
                  body: 'Cada lección dominada sigue una curva de olvido real y regresa a Repasar justo antes de bajar del 85% de retención.',
                },
              ].map((sys) => (
                <div key={sys.num} className="rounded-xl border border-slate-200 p-4 space-y-1.5 bg-slate-50/40">
                  <div className="text-[11px] font-mono font-bold text-brand-600">{sys.num} /</div>
                  <div className="text-sm font-bold text-slate-900">{sys.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{sys.body}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Right Slide-Over Prerequisite Neighborhood Drawer */}
      {drawerNode && neighborhood && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[1px]"
            onClick={() => setDrawerNodeId(null)}
          />
          <aside className="relative z-50 w-full max-w-md bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-fade-up">
            <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono font-bold text-brand-700">
                  L{String(drawerNode.order).padStart(2, '0')} · ETAPA {drawerNode.stage}{' '}
                  {drawerNode.stage === 1
                    ? 'FUNDAMENTOS'
                    : drawerNode.stage === 2
                      ? 'CORE PYTHON'
                      : 'PYTHON IDIOMÁTICO'}
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5 leading-snug">
                  {drawerNode.title}
                </h3>
                <div className="text-xs text-slate-500 mt-1">
                  {states[drawerNode.id]?.status === 'locked'
                    ? 'Bloqueada'
                    : states[drawerNode.id]?.status === 'mastered'
                      ? 'Dominada'
                      : states[drawerNode.id]?.status === 'learning'
                        ? `En progreso (${Math.round(states[drawerNode.id].masteryProb * 100)}%)`
                        : 'Disponible'}
                </div>
              </div>
              <button
                onClick={() => setDrawerNodeId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {neighborhood.hop2Prereqs.length > 0 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap justify-center gap-2">
                    {neighborhood.hop2Prereqs.map((n) => (
                      <GraphNodeCard
                        key={n.id}
                        node={n}
                        state={states[n.id]}
                        onClick={() => setDrawerNodeId(n.id)}
                      />
                    ))}
                  </div>
                  <div className="flex justify-center text-slate-300 text-xs">↓</div>
                </div>
              )}

              {neighborhood.directPrereqs.length > 0 && (
                <div className="space-y-2">
                  <div className="flex flex-wrap justify-center gap-2">
                    {neighborhood.directPrereqs.map((n) => (
                      <GraphNodeCard
                        key={n.id}
                        node={n}
                        state={states[n.id]}
                        onClick={() => setDrawerNodeId(n.id)}
                      />
                    ))}
                  </div>
                  <div className="flex justify-center text-brand-400 text-xs font-bold">↓</div>
                </div>
              )}

              <div className="flex justify-center">
                <div className="w-full max-w-[260px] rounded-xl border-2 border-brand-500 bg-brand-50/50 px-4 py-3 text-center shadow-sm">
                  <div className="text-[10px] font-mono font-bold text-brand-700">
                    L{String(drawerNode.order).padStart(2, '0')}
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                    {drawerNode.shortTitle}
                  </div>
                </div>
              </div>

              {neighborhood.directUnlocks.length > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-center text-brand-400 text-xs font-bold">↓</div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {neighborhood.directUnlocks.map((n) => (
                      <GraphNodeCard
                        key={n.id}
                        node={n}
                        state={states[n.id]}
                        onClick={() => setDrawerNodeId(n.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {neighborhood.hop2Unlocks.length > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-center text-slate-300 text-xs">↓</div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {neighborhood.hop2Unlocks.slice(0, 4).map((n) => (
                      <GraphNodeCard
                        key={n.id}
                        node={n}
                        state={states[n.id]}
                        onClick={() => setDrawerNodeId(n.id)}
                      />
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 leading-relaxed">
                Mostrando <strong>{neighborhood.directPrereqs.length}</strong>{' '}
                {neighborhood.directPrereqs.length === 1 ? 'prerrequisito directo' : 'prerrequisitos directos'}{' '}
                ({neighborhood.hop2Prereqs.length} a 2 saltos) y{' '}
                <strong>{neighborhood.directUnlocks.length}</strong>{' '}
                {neighborhood.directUnlocks.length === 1 ? 'desbloqueo directo' : 'desbloqueos directos'}{' '}
                ({neighborhood.hop2Unlocks.length} a 2 saltos).
              </p>

              <p className="text-xs text-slate-600 leading-relaxed">
                {renderInlineMarkdown(drawerNode.summary)}
              </p>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/70">
              {states[drawerNode.id]?.status !== 'locked' ? (
                <button
                  onClick={() => {
                    setDrawerNodeId(null);
                    onOpenConcept(drawerNode.id);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>Abrir lección</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="w-full py-2.5 px-4 rounded-xl bg-slate-200/70 text-slate-500 text-xs font-semibold flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Domina los prerrequisitos superiores para desbloquear</span>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

const GraphNodeCard: React.FC<{
  node: ConceptNode;
  state?: UserConceptState;
  onClick: () => void;
}> = ({ node, state, onClick }) => {
  const isMastered = state?.status === 'mastered';
  const isAvailable = state?.status === 'available' || state?.status === 'learning';

  return (
    <button
      onClick={onClick}
      className={`min-w-[115px] max-w-[165px] rounded-lg border px-3 py-2 text-left transition-all hover:shadow-sm ${
        isMastered
          ? 'border-brand-300 bg-brand-50/70'
          : isAvailable
            ? 'border-brand-200 bg-white hover:border-brand-400'
            : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
      }`}
    >
      <div className="text-[10px] font-mono font-bold text-brand-700">
        L{String(node.order).padStart(2, '0')}
      </div>
      <div className="text-xs font-semibold text-slate-800 truncate">{node.shortTitle}</div>
    </button>
  );
};
