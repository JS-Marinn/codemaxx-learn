import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  Layers,
  Lock,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type { AuthUser, CourseDefinition, CourseProgressSummary } from '../types/course';

interface CoursesViewProps {
  courses: CourseDefinition[];
  activeCourseId: string;
  activeCourseMasteredCount: number;
  activeCourseStreak: number;
  courseSummaries: Record<string, CourseProgressSummary>;
  user: AuthUser | null;
  onSelectCourse: (courseId: string, targetView?: 'dashboard' | 'learn') => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const CoursesView: React.FC<CoursesViewProps> = ({
  courses,
  activeCourseId,
  activeCourseMasteredCount,
  activeCourseStreak,
  courseSummaries,
  user,
  onSelectCourse,
  onOpenAuth,
}) => {
  const [previewCourseId, setPreviewCourseId] = useState<string | null>(null);

  useEffect(() => {
    if (!previewCourseId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewCourseId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewCourseId]);

  const previewCourse = previewCourseId
    ? courses.find((c) => c.id === previewCourseId) ?? null
    : null;

  return (
    <div className="min-h-[calc(100vh-56px)] bg-platform-grid py-8 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Platform Hero Card */}
        <section className="rounded-2xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 text-white p-6 sm:p-8 shadow-md relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-accent-400/15 blur-2xl pointer-events-none" />
          <div className="absolute right-20 -bottom-20 w-56 h-56 rounded-full bg-brand-400/20 blur-2xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-wider text-accent-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PLATAFORMA MULTI-CURSO · MOTOR BKT + FSRS + FIRE</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                {user
                  ? `Hola, ${user.displayName}. Elige tu siguiente reto.`
                  : 'Domina lenguajes de ingeniería con ejecución real y memoria a largo plazo'}
              </h1>
              <p className="text-sm text-brand-100/90 leading-relaxed">
                Cada curso en <strong>CodeMaxx</strong> combina lecciones atómicas, código ejecutado realmente en tu navegador, diagnósticos precisos de errores y repaso espaciado adaptativo.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 flex-shrink-0">
              {user ? (
                <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-xs space-y-1">
                  <div className="flex items-center gap-2 font-bold text-white">
                    <UserCheck className="w-4 h-4 text-accent-300" />
                    <span>Progreso sincronizado</span>
                  </div>
                  <div className="text-brand-200 font-mono">@{user.username}</div>
                </div>
              ) : (
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-5 py-2.5 rounded-xl bg-accent-400 hover:bg-accent-300 active:scale-[0.98] text-brand-950 text-xs sm:text-sm font-bold shadow-sm transition-all inline-flex items-center justify-center gap-2"
                >
                  <span>Crear cuenta para sincronizar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => onSelectCourse(activeCourseId, 'learn')}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-2"
              >
                <span>Ir directo a practicar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Active & Roadmap Courses Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Catálogo de Cursos</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                1 curso activo completo (Etapas 1–3 · 44 lecciones) y 3 cursos en arquitectura modular listos para expandir.
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
              <Layers className="w-3.5 h-3.5" />
              {courses.length} rutas registradas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {courses.map((course) => {
              const isActive = course.status === 'active';
              const isSelected = course.id === activeCourseId;
              const activeLessonCount = course.nodes.length;
              const activeProblemCount =
                course.lessons.reduce((sum, l) => sum + l.problems.length, 0) +
                course.synthesisProblems.length;

              const summary = courseSummaries[course.id];
              const mastered =
                course.id === activeCourseId
                  ? activeCourseMasteredCount
                  : summary?.masteredCount ?? 0;
              const streak =
                course.id === activeCourseId ? activeCourseStreak : summary?.streakDays ?? 0;
              const progressPct =
                activeLessonCount > 0 ? Math.round((mastered / activeLessonCount) * 100) : 0;

              return (
                <div
                  key={course.id}
                  className={`rounded-2xl bg-white border shadow-sm p-6 flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'border-brand-400 ring-1 ring-brand-500/20 hover:shadow-md'
                      : isActive
                        ? 'border-slate-200 hover:border-brand-300 hover:shadow-md'
                        : 'border-slate-200/80 bg-white/85 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-sm text-white shadow-sm flex-shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${course.theme.primaryHex}, ${course.theme.secondaryHex})`,
                          }}
                        >
                          {course.iconCode}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-lg font-extrabold text-slate-900 leading-tight">
                              {course.title}
                            </h3>
                            {isActive ? (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                ACTIVO
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                                PRÓXIMAMENTE
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 mt-0.5 flex items-center gap-1.5">
                            <Cpu className="w-3 h-3 text-slate-400" />
                            <span>{course.runtimeLabel}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">{course.tagline}</p>

                    {/* Stages pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {course.stages.map((st) => (
                        <span
                          key={st.stage}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${
                            st.status === 'active'
                              ? 'bg-brand-50/70 border-brand-200 text-brand-800'
                              : 'bg-slate-50 border-slate-200/80 text-slate-400'
                          }`}
                        >
                          {st.label}: {st.subtitle}
                        </span>
                      ))}
                    </div>

                    {/* Progress bar for active course */}
                    {isActive ? (
                      <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700">
                            Tu progreso actual ({mastered}/{activeLessonCount} lecciones)
                          </span>
                          <span className="font-mono font-bold text-brand-700">{progressPct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-brand-600 to-accent-500 transition-all duration-500"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>{activeProblemCount} ejercicios disponibles</span>
                          <span>Racha: {streak} {streak === 1 ? 'día' : 'días'}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-slate-50/80 border border-dashed border-slate-200 p-3.5 flex items-center justify-between text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            Planificado: <strong>{course.plannedTotalLessons}</strong> lecciones · ~
                            {course.plannedTotalExercises} ejercicios
                          </span>
                        </span>
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    {isActive ? (
                      <>
                        <button
                          onClick={() => onSelectCourse(course.id, 'dashboard')}
                          className="text-xs font-semibold text-slate-600 hover:text-brand-700 transition-colors"
                        >
                          Ver Panel del curso
                        </button>
                        <button
                          onClick={() => onSelectCourse(course.id, 'learn')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white text-xs font-bold shadow-sm transition-all"
                        >
                          <span>{mastered > 0 ? 'Continuar curso' : 'Empezar curso'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                          <Lock className="w-3.5 h-3.5" />
                          En hoja de ruta
                        </span>
                        <button
                          onClick={() => setPreviewCourseId(course.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-brand-400 text-slate-700 hover:text-brand-700 text-xs font-semibold transition-colors"
                        >
                          <span>Ver temario planificado</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Planned Course Syllabus Preview Modal */}
      {previewCourse && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPreviewCourseId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full shadow-2xl overflow-hidden animate-modal-in"
          >
            <div className="px-6 py-5 bg-gradient-to-b from-brand-50/70 to-white border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                  HOJA DE RUTA · {previewCourse.runtimeLabel}
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mt-1">
                  {previewCourse.title}
                </h2>
              </div>
              <button
                onClick={() => setPreviewCourseId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <p className="text-sm text-slate-600 leading-relaxed">{previewCourse.description}</p>
              <div className="space-y-2.5">
                {previewCourse.stages.map((st) => (
                  <div
                    key={st.stage}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">
                        {st.label} · {st.subtitle}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        ~{st.plannedLessons} lecciones
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{st.description}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-brand-50/70 border border-brand-200/70 p-3 text-xs text-brand-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-600 flex-shrink-0 mt-0.5" />
                <span>
                  La arquitectura multi-curso y la base de datos SQLite ya soportan este curso mediante <code className="font-mono">courseId=&quot;{previewCourse.id}&quot;</code>. Consulta <code className="font-mono">docs/ADDING_A_COURSE.md</code> para contribuir.
                </span>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setPreviewCourseId(null)}
                className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
