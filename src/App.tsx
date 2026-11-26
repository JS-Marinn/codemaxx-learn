import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { COURSES, DEFAULT_COURSE_ID, getCourseOrDefault } from './courses/registry';
import {
  applyPlacementResults,
  buildReviewQueue,
  computeDashboardMetrics,
  createInitialStates,
  getNextLearnConcept,
  processAttempt,
  selectProblemForConcept,
} from './engine/learningEngine';
import {
  exportProgressBackup,
  hasLocalGuestProgress,
  importProgressBackup,
  loadUserData,
  recordAttemptAndStreak,
  resetAllProgress,
  saveConceptStates,
  saveDraft,
  syncGuestProgressToAccount,
} from './engine/storage';
import {
  fetchCoursesSummary,
  fetchSession,
  logoutAccount,
  updateDisplayName,
} from './api/client';
import { executionAdapter, type RuntimeStatus } from './runtime/executionAdapter';
import type { AttemptRecord, GradeResult, ProblemSpec, UserConceptState } from './types/domain';
import type { AuthUser, CourseProgressSummary } from './types/course';
import { Header, type AppView } from './components/Header';
import { CoursesView } from './components/CoursesView';
import { DashboardView } from './components/DashboardView';
import { LearnWorkspace } from './components/LearnWorkspace';
import { ReviewSessionView } from './components/ReviewSessionView';
import { CurriculumView } from './components/CurriculumView';
import { PlacementModal } from './components/PlacementModal';
import { AuthModal } from './components/AuthModal';

export const App: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<AppView>('courses');
  const [activeCourseId, setActiveCourseId] = useState<string>(DEFAULT_COURSE_ID);

  const activeCourse = useMemo(() => getCourseOrDefault(activeCourseId), [activeCourseId]);

  const nodeMap = useMemo(
    () => Object.fromEntries(activeCourse.nodes.map((n) => [n.id, n])),
    [activeCourse]
  );
  const lessonMap = useMemo(
    () => Object.fromEntries(activeCourse.lessons.map((l) => [l.conceptId, l])),
    [activeCourse]
  );
  const problemsByConcept = useMemo(
    () => Object.fromEntries(activeCourse.lessons.map((l) => [l.conceptId, l.problems])),
    [activeCourse]
  );
  const allCourseProblems = useMemo(
    () => [
      ...activeCourse.lessons.flatMap((l) => l.problems),
      ...activeCourse.synthesisProblems,
    ],
    [activeCourse]
  );
  const problemMap = useMemo(
    () => Object.fromEntries(allCourseProblems.map((p) => [p.id, p])),
    [allCourseProblems]
  );

  // Auth & multi-course state
  const [user, setUser] = useState<AuthUser | null>(null);
  const [backendOnline, setBackendOnline] = useState(true);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [hasGuestData, setHasGuestData] = useState(false);
  const [courseSummaries, setCourseSummaries] = useState<Record<string, CourseProgressSummary>>({});

  // Course progress state
  const [states, setStates] = useState<Record<string, UserConceptState>>(() =>
    createInitialStates(activeCourse.nodes)
  );
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [streakDays, setStreakDays] = useState(0);
  const [lastActiveDay, setLastActiveDay] = useState<string | null>(null);
  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatus>('idle');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [activeConceptId, setActiveConceptId] = useState<string>(activeCourse.nodes[0].id);
  const [activeProblemId, setActiveProblemId] = useState<string>(
    activeCourse.lessons[0].problems[0].id
  );
  const [learnDefaultTab, setLearnDefaultTab] = useState<'problem' | 'lecture'>('lecture');
  const [isSynthesisMode, setIsSynthesisMode] = useState(false);
  const [showPlacement, setShowPlacement] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3400);
  }, []);

  const hydrateCourseForUser = useCallback(
    async (courseId: string, currentUser: AuthUser | null) => {
      const course = getCourseOrDefault(courseId);
      const data = await loadUserData(course.id, course.nodes, currentUser);
      setStates(data.concepts);
      setAttempts(data.attempts);
      setDrafts(data.drafts);
      setStreakDays(data.streakDays);
      setLastActiveDay(data.lastActiveDay);

      const courseProblemsByConcept = Object.fromEntries(
        course.lessons.map((l) => [l.conceptId, l.problems])
      );
      const nextNode = getNextLearnConcept(course.nodes, data.concepts) ?? course.nodes[0];
      const st = data.concepts[nextNode.id];
      setActiveConceptId(nextNode.id);
      const prob = selectProblemForConcept(
        courseProblemsByConcept[nextNode.id] ?? [],
        st,
        'learn',
        data.attempts.slice(0, 6).map((a) => a.problemId)
      );
      if (prob) setActiveProblemId(prob.id);
      setLearnDefaultTab(st.lessonRead ? 'problem' : 'lecture');
      setIsSynthesisMode(false);

      if (currentUser) {
        fetchCoursesSummary()
          .then((s) => setCourseSummaries(s))
          .catch(() => {});
      } else {
        setCourseSummaries({});
      }
    },
    []
  );

  // Initial boot: detect session + load active course + warmup Pyodide
  useEffect(() => {
    let mounted = true;

    (async () => {
      const { user: sessionUser, backendOnline: online } = await fetchSession();
      if (!mounted) return;
      setUser(sessionUser);
      setBackendOnline(online);
      await hydrateCourseForUser(DEFAULT_COURSE_ID, sessionUser);
      if (mounted) setReady(true);
    })();

    const unsub = executionAdapter.onStatusChange((status) => {
      if (mounted) setRuntimeStatus(status);
    });
    executionAdapter.warmup().catch(() => {});

    const timer = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => {
      mounted = false;
      unsub();
      clearInterval(timer);
    };
  }, [hydrateCourseForUser]);

  const recentProblemIds = useMemo(() => attempts.slice(0, 10).map((a) => a.problemId), [attempts]);

  const metrics = useMemo(
    () => computeDashboardMetrics(activeCourse.nodes, states, nowMs),
    [activeCourse.nodes, states, nowMs]
  );

  const nextLearnNode = useMemo(
    () => getNextLearnConcept(activeCourse.nodes, states),
    [activeCourse.nodes, states]
  );

  const reviewQueue = useMemo(
    () => buildReviewQueue(activeCourse.nodes, states, problemsByConcept, nowMs, recentProblemIds),
    [activeCourse.nodes, states, problemsByConcept, nowMs, recentProblemIds]
  );

  const openConceptInLearn = useCallback(
    (conceptId?: string) => {
      const targetId = conceptId ?? nextLearnNode?.id ?? activeCourse.nodes[0].id;
      const st = states[targetId];
      if (!st || st.status === 'locked') return;
      setIsSynthesisMode(false);
      setActiveConceptId(targetId);
      const prob = selectProblemForConcept(
        problemsByConcept[targetId] ?? [],
        st,
        'learn',
        recentProblemIds
      );
      if (prob) setActiveProblemId(prob.id);
      setLearnDefaultTab(st.lessonRead ? 'problem' : 'lecture');
      setView('learn');
    },
    [nextLearnNode, activeCourse.nodes, states, problemsByConcept, recentProblemIds]
  );

  const handleSelectCourse = useCallback(
    async (courseId: string, targetView: AppView = 'dashboard') => {
      const targetCourse = getCourseOrDefault(courseId);
      if (targetCourse.id !== activeCourseId) {
        setActiveCourseId(targetCourse.id);
        await hydrateCourseForUser(targetCourse.id, user);
      }
      if (targetView === 'learn') {
        openConceptInLearn();
      } else {
        setView(targetView);
      }
    },
    [activeCourseId, hydrateCourseForUser, user, openConceptInLearn]
  );

  const openSynthesisProblem = useCallback((problemId: string) => {
    setIsSynthesisMode(true);
    setActiveProblemId(problemId);
    setLearnDefaultTab('problem');
    setView('learn');
  }, []);

  const handleMarkLectureRead = useCallback(
    async (conceptId: string) => {
      const current = states[conceptId];
      if (!current || current.lessonRead) return;
      const nextStates = {
        ...states,
        [conceptId]: { ...current, lessonRead: true },
      };
      setStates(nextStates);
      await saveConceptStates(activeCourse.id, nextStates, user);
    },
    [states, activeCourse.id, user]
  );

  const handleDraftChange = useCallback(
    (problemId: string, code: string) => {
      setDrafts((prev) => ({ ...prev, [problemId]: code }));
      saveDraft(activeCourse.id, problemId, code, user).catch(() => {});
    },
    [activeCourse.id, user]
  );

  const handleAttemptComplete = useCallback(
    async ({
      problem,
      grade,
      lockedOut,
      attemptsOnProblem,
    }: {
      problem: ProblemSpec;
      grade: GradeResult;
      lockedOut: boolean;
      attemptsOnProblem: number;
    }) => {
      const timestamp = Date.now();
      setNowMs(timestamp);

      if (!lockedOut) {
        const nextStates = processAttempt(activeCourse.nodes, states, {
          problemId: problem.id,
          conceptId: problem.conceptId,
          relatedConcepts: problem.relatedConcepts,
          mode: view === 'review' ? 'review' : 'learn',
          passed: grade.passed,
          hintsUsed: 0,
          attemptsOnProblem,
          nowMs: timestamp,
          blamedPrereqId: grade.blamedPrereqId,
        });
        setStates(nextStates);
        await saveConceptStates(activeCourse.id, nextStates, user);
      }

      const record: AttemptRecord = {
        timestamp,
        problemId: problem.id,
        conceptId: problem.conceptId,
        mode: view === 'review' ? 'review' : 'learn',
        passed: grade.passed,
        hintsUsed: lockedOut ? 3 : 0,
        attemptsOnProblem,
        elapsedMs: grade.elapsedMs,
        diagnosticCode: grade.diagnosticCode,
        blamedPrereqId: grade.blamedPrereqId,
      };

      setAttempts((prev) => [record, ...prev].slice(0, 200));
      const streakInfo = await recordAttemptAndStreak(
        activeCourse.id,
        record,
        streakDays,
        lastActiveDay,
        user
      );
      setStreakDays(streakInfo.streakDays);
      setLastActiveDay(streakInfo.lastActiveDay);
    },
    [activeCourse.nodes, activeCourse.id, states, view, streakDays, lastActiveDay, user]
  );

  const handleNextLearnProblem = useCallback(() => {
    if (isSynthesisMode) {
      const stagePrefix = activeProblemId.startsWith('s3-')
        ? 'stage3-synthesis'
        : activeProblemId.startsWith('s2-')
          ? 'stage2-synthesis'
          : 'stage1-synthesis';
      const activePool = activeCourse.synthesisProblems.filter((p) => p.conceptId === stagePrefix);
      const pool = activePool.length > 0 ? activePool : activeCourse.synthesisProblems;
      const idx = pool.findIndex((p) => p.id === activeProblemId);
      const next = pool[(idx + 1) % pool.length];
      if (next) setActiveProblemId(next.id);
      return;
    }

    const st = states[activeConceptId];
    if (st?.status === 'mastered') {
      const nextNode = getNextLearnConcept(activeCourse.nodes, states);
      if (nextNode && nextNode.id !== activeConceptId) {
        setActiveConceptId(nextNode.id);
        const nextProb = selectProblemForConcept(
          problemsByConcept[nextNode.id] ?? [],
          states[nextNode.id],
          'learn',
          recentProblemIds
        );
        if (nextProb) setActiveProblemId(nextProb.id);
        setLearnDefaultTab('lecture');
        showToast(
          `¡Lección dominada! Avanzando a L${String(nextNode.order).padStart(2, '0')} · ${nextNode.shortTitle}`
        );
        return;
      }
    }

    const problems = problemsByConcept[activeConceptId] ?? [];
    const nextProb =
      problems.find((p) => p.id !== activeProblemId && !st?.solvedProblemIds.includes(p.id)) ??
      problems[(problems.findIndex((p) => p.id === activeProblemId) + 1) % problems.length];

    if (nextProb) {
      setActiveProblemId(nextProb.id);
      setLearnDefaultTab('problem');
    }
  }, [
    isSynthesisMode,
    activeProblemId,
    activeCourse.synthesisProblems,
    activeCourse.nodes,
    activeConceptId,
    states,
    problemsByConcept,
    recentProblemIds,
    showToast,
  ]);

  const handleSkipLearnProblem = useCallback(() => {
    let pool: ProblemSpec[];
    if (isSynthesisMode) {
      const stagePrefix = activeProblemId.startsWith('s3-')
        ? 'stage3-synthesis'
        : activeProblemId.startsWith('s2-')
          ? 'stage2-synthesis'
          : 'stage1-synthesis';
      const filtered = activeCourse.synthesisProblems.filter((p) => p.conceptId === stagePrefix);
      pool = filtered.length > 0 ? filtered : activeCourse.synthesisProblems;
    } else {
      pool = problemsByConcept[activeConceptId] ?? [];
    }
    if (pool.length <= 1) return;
    const idx = pool.findIndex((p) => p.id === activeProblemId);
    const next = pool[(idx + 1) % pool.length];
    setActiveProblemId(next.id);
    setLearnDefaultTab('problem');
  }, [isSynthesisMode, activeCourse.synthesisProblems, problemsByConcept, activeConceptId, activeProblemId]);

  const handleNavigate = useCallback(
    (target: AppView) => {
      if (target === 'learn' && view !== 'learn') {
        openConceptInLearn(isSynthesisMode ? undefined : activeConceptId);
        return;
      }
      setView(target);
    },
    [view, openConceptInLearn, isSynthesisMode, activeConceptId]
  );

  const handleApplyPlacement = useCallback(
    async (passedConceptIds: string[]) => {
      const now = Date.now();
      const nextStates = applyPlacementResults(activeCourse.nodes, states, passedConceptIds, now);
      setStates(nextStates);
      await saveConceptStates(activeCourse.id, nextStates, user);
      setNowMs(now);
      showToast('Test de nivel aplicado a tu grafo.');
    },
    [activeCourse.nodes, activeCourse.id, states, user, showToast]
  );

  // Auth handlers
  const handleOpenAuth = useCallback(
    async (mode: 'login' | 'register') => {
      const guestFlag = await hasLocalGuestProgress(activeCourse.id);
      setHasGuestData(guestFlag);
      setAuthModalMode(mode);
    },
    [activeCourse.id]
  );

  const handleAuthenticated = useCallback(
    async (loggedUser: AuthUser, shouldSyncGuest: boolean) => {
      setUser(loggedUser);
      setBackendOnline(true);
      setAuthModalMode(null);

      let synced = false;
      if (shouldSyncGuest) {
        try {
          synced = await syncGuestProgressToAccount(activeCourse.id);
        } catch {
          synced = false;
        }
      }

      await hydrateCourseForUser(activeCourse.id, loggedUser);
      showToast(
        synced
          ? `¡Bienvenido, ${loggedUser.displayName}! Tu progreso local se sincronizó con tu cuenta.`
          : `¡Bienvenido, ${loggedUser.displayName}! Progreso conectado a tu cuenta.`
      );
    },
    [activeCourse.id, hydrateCourseForUser, showToast]
  );

  const handleLogout = useCallback(async () => {
    try {
      await logoutAccount();
    } catch {
      // Ignore network errors on logout
    }
    setUser(null);
    await hydrateCourseForUser(activeCourse.id, null);
    showToast('Sesión cerrada. Cambiaste a modo invitado local.');
  }, [activeCourse.id, hydrateCourseForUser, showToast]);

  const handleUpdateDisplayName = useCallback(
    async (newName: string) => {
      const updated = await updateDisplayName(newName);
      setUser(updated);
      showToast('Nombre actualizado.');
    },
    [showToast]
  );

  const handleExportBackup = useCallback(async () => {
    const data = await exportProgressBackup(
      activeCourse.id,
      states,
      attempts,
      drafts,
      streakDays,
      lastActiveDay
    );
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codemaxx-${activeCourse.id}-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo JSON descargado.');
  }, [activeCourse.id, states, attempts, drafts, streakDays, lastActiveDay, showToast]);

  const handleImportBackup = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        await importProgressBackup(activeCourse.id, parsed, user);
        await hydrateCourseForUser(activeCourse.id, user);
        setNowMs(Date.now());
        showToast('Progreso importado correctamente.');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'No se pudo importar el respaldo.');
      }
    },
    [activeCourse.id, user, hydrateCourseForUser, showToast]
  );

  const handleResetProgress = useCallback(async () => {
    const confirmed = window.confirm(
      `¿Seguro que quieres reiniciar todo tu progreso en ${activeCourse.title}?`
    );
    if (!confirmed) return;
    await resetAllProgress(activeCourse.id, user);
    const fresh = createInitialStates(activeCourse.nodes);
    setStates(fresh);
    setAttempts([]);
    setDrafts({});
    setStreakDays(0);
    setLastActiveDay(null);
    setActiveConceptId(activeCourse.nodes[0].id);
    setActiveProblemId(problemsByConcept[activeCourse.nodes[0].id][0].id);
    setIsSynthesisMode(false);
    setLearnDefaultTab('lecture');
    showToast('Progreso reiniciado.');
  }, [activeCourse.id, activeCourse.title, activeCourse.nodes, user, problemsByConcept, showToast]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-brand-700 text-sm font-semibold">
        Cargando CodeMaxx…
      </div>
    );
  }

  const activeProblem = problemMap[activeProblemId] ?? allCourseProblems[0];
  const activeNode = isSynthesisMode ? undefined : nodeMap[activeConceptId];
  const activeLesson = isSynthesisMode ? undefined : lessonMap[activeConceptId];

  const activeDraft = drafts[activeProblem.id];
  const isAlreadySolved = activeNode
    ? states[activeNode.id]?.solvedProblemIds.includes(activeProblem.id)
    : false;
  const initialEditorCode =
    !isAlreadySolved &&
    activeDraft &&
    !activeDraft.startsWith('# Entradas:') &&
    !activeDraft.includes('# BUG') &&
    !activeDraft.includes('# Ceiling') &&
    !activeDraft.trimEnd().endsWith('=')
      ? activeDraft
      : activeProblem.starterCode;

  const activeCourseMasteredCount = activeCourse.nodes.filter(
    (n) => states[n.id]?.status === 'mastered'
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header
        activeView={view}
        onNavigate={handleNavigate}
        courses={COURSES}
        activeCourse={activeCourse}
        onSelectCourse={handleSelectCourse}
        reviewDueCount={reviewQueue.length}
        runtimeStatus={runtimeStatus}
        user={user}
        backendOnline={backendOnline}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onUpdateDisplayName={handleUpdateDisplayName}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      <main className="flex-1">
        {view === 'courses' && (
          <CoursesView
            courses={COURSES}
            activeCourseId={activeCourse.id}
            activeCourseMasteredCount={activeCourseMasteredCount}
            activeCourseStreak={streakDays}
            courseSummaries={courseSummaries}
            user={user}
            onSelectCourse={(cid, target) => handleSelectCourse(cid, target ?? 'dashboard')}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {view === 'dashboard' && (
          <DashboardView
            course={activeCourse}
            user={user}
            nodes={activeCourse.nodes}
            states={states}
            attempts={attempts}
            streakDays={streakDays}
            metrics={metrics}
            nextLearnNode={nextLearnNode}
            reviewQueue={reviewQueue}
            synthesisProblems={activeCourse.synthesisProblems}
            nowMs={nowMs}
            onResumeLearn={openConceptInLearn}
            onStartReview={() => setView('review')}
            onOpenSynthesis={openSynthesisProblem}
            onOpenPlacement={() => setShowPlacement(true)}
            onOpenAuth={handleOpenAuth}
            onResetProgress={handleResetProgress}
          />
        )}

        {view === 'learn' && (
          <LearnWorkspace
            node={activeNode}
            lesson={activeLesson}
            problem={activeProblem}
            conceptState={activeNode ? states[activeNode.id] : undefined}
            mode={isSynthesisMode ? 'synthesis' : 'learn'}
            defaultTab={learnDefaultTab}
            initialCode={initialEditorCode}
            onDraftChange={handleDraftChange}
            onAttemptComplete={handleAttemptComplete}
            onNextProblem={handleNextLearnProblem}
            onSkipProblem={handleSkipLearnProblem}
            onMarkLectureRead={handleMarkLectureRead}
          />
        )}

        {view === 'review' && (
          <ReviewSessionView
            initialQueue={reviewQueue}
            problemMap={problemMap}
            nodeMap={nodeMap}
            lessonMap={lessonMap}
            states={states}
            drafts={drafts}
            onDraftChange={handleDraftChange}
            onAttemptComplete={handleAttemptComplete}
            onBack={() => setView('dashboard')}
          />
        )}

        {view === 'curriculum' && (
          <CurriculumView
            course={activeCourse}
            nodes={activeCourse.nodes}
            states={states}
            totalProblems={allCourseProblems.length}
            synthesisProblems={activeCourse.synthesisProblems}
            onOpenConcept={openConceptInLearn}
            onOpenSynthesis={openSynthesisProblem}
          />
        )}
      </main>

      {showPlacement && (
        <PlacementModal
          courseTitle={activeCourse.shortTitle}
          questions={activeCourse.placementQuestions}
          onClose={() => setShowPlacement(false)}
          onApplyPlacement={handleApplyPlacement}
        />
      )}

      {authModalMode && (
        <AuthModal
          initialMode={authModalMode}
          backendOnline={backendOnline}
          hasGuestProgress={hasGuestData}
          onClose={() => setAuthModalMode(null)}
          onAuthenticated={handleAuthenticated}
        />
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-brand-950 text-accent-200 text-xs font-semibold shadow-lg border border-brand-700 animate-fade-up">
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
