import type {
  AttemptRecord,
  ConceptNode,
  ErrorPatternStat,
  ProblemSpec,
  ReviewQueueItem,
  UserConceptState,
} from '../types/domain';

export const MASTERY_THRESHOLD = 0.9;
export const REQUIRED_DISTINCT_CLEAN_SOLVES = 2;
export const REVIEW_RETENTION_THRESHOLD = 0.85;
export const OVERDUE_COMPRESSION_TRIGGER = 6;

const MS_PER_DAY = 86_400_000;

/**
 * FSRS-style power-law forgetting curve:
 * R(t) = (1 + t / (9 * S))^-1
 * When t == S, R(S) = 0.90.
 */
export function computeRetention(state: UserConceptState, nowMs: number): number {
  if (state.status !== 'mastered' || state.lastPracticedAt === null) {
    return 0;
  }
  const elapsedDays = Math.max(0, (nowMs - state.lastPracticedAt) / MS_PER_DAY);
  const stability = Math.max(0.5, state.stabilityDays);
  return Math.pow(1 + elapsedDays / (9 * stability), -1);
}

/**
 * Days until retention drops to the review threshold (0.85).
 */
export function hoursUntilNextReview(state: UserConceptState, nowMs: number): number | null {
  if (state.status !== 'mastered' || state.lastPracticedAt === null) return null;
  const stability = Math.max(0.5, state.stabilityDays);
  // Solve (1 + t / (9S))^-1 = threshold => t = 9S * (1/threshold - 1)
  const targetDays = 9 * stability * (1 / REVIEW_RETENTION_THRESHOLD - 1);
  const elapsedDays = Math.max(0, (nowMs - state.lastPracticedAt) / MS_PER_DAY);
  const remainingDays = Math.max(0, targetDays - elapsedDays);
  return Math.round(remainingDays * 24);
}

export function createInitialStates(nodes: ConceptNode[]): Record<string, UserConceptState> {
  const map: Record<string, UserConceptState> = {};
  for (const node of nodes) {
    map[node.id] = {
      conceptId: node.id,
      status: node.prerequisites.length === 0 ? 'available' : 'locked',
      lessonRead: false,
      predictionsPassed: false,
      masteryProb: 0.15,
      distinctCleanSolves: [],
      solvedProblemIds: [],
      stabilityDays: 1.5,
      difficulty: 5.0,
      lastPracticedAt: null,
      implicitCreditAcc: 0,
      reviewCount: 0,
      lapseCount: 0,
    };
  }
  return map;
}

/**
 * Re-evaluates locked -> available transitions across the DAG.
 */
export function refreshUnlockStates(
  nodes: ConceptNode[],
  states: Record<string, UserConceptState>
): Record<string, UserConceptState> {
  const next: Record<string, UserConceptState> = { ...states };
  for (const node of nodes) {
    const current = next[node.id];
    if (!current) continue;
    if (current.status === 'locked') {
      const prereqsMet = node.prerequisites.every((pid) => next[pid]?.status === 'mastered');
      if (prereqsMet) {
        next[node.id] = { ...current, status: 'available' };
      }
    }
  }
  return next;
}

/**
 * Verify DAG is acyclic (used in unit tests and CI).
 */
export function validateConceptGraph(nodes: ConceptNode[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const byId = new Map(nodes.map((n) => [n.id, n]));

  for (const node of nodes) {
    for (const pre of node.prerequisites) {
      if (!byId.has(pre)) errors.push(`Prerrequisito inexistente '${pre}' en '${node.id}'`);
    }
    for (const edge of node.encompasses) {
      if (!byId.has(edge.conceptId)) errors.push(`Encompassing inexistente '${edge.conceptId}' en '${node.id}'`);
      if (edge.weight <= 0 || edge.weight > 1) errors.push(`Peso inválido (${edge.weight}) en '${node.id}' -> '${edge.conceptId}'`);
    }
  }

  // Cycle check via DFS coloring
  const color = new Map<string, 0 | 1 | 2>();
  const visit = (id: string) => {
    color.set(id, 1);
    const node = byId.get(id);
    if (node) {
      for (const pre of node.prerequisites) {
        const c = color.get(pre) ?? 0;
        if (c === 1) errors.push(`Ciclo detectado involucrando '${id}' y '${pre}'`);
        else if (c === 0) visit(pre);
      }
    }
    color.set(id, 2);
  };
  for (const node of nodes) {
    if ((color.get(node.id) ?? 0) === 0) visit(node.id);
  }

  return { valid: errors.length === 0, errors };
}

export interface AttemptInput {
  problemId: string;
  conceptId: string;
  relatedConcepts?: string[];
  mode: 'learn' | 'review' | 'free';
  passed: boolean;
  hintsUsed: 0 | 1 | 2 | 3;
  attemptsOnProblem: number;
  nowMs: number;
  blamedPrereqId?: string | null;
}

/**
 * Core cognitive update:
 * 1. BKT mastery confidence update (learning phase)
 * 2. FSRS stability & difficulty update (mastered/review phase)
 * 3. FIRe Fractional Implicit Repetition credit propagation along encompassing edges
 * 4. Targeted decay on blamed prerequisite when an error reveals a foundational gap
 */
export function processAttempt(
  nodes: ConceptNode[],
  states: Record<string, UserConceptState>,
  input: AttemptInput
): Record<string, UserConceptState> {
  const next: Record<string, UserConceptState> = {};
  for (const [k, v] of Object.entries(states)) {
    next[k] = {
      ...v,
      distinctCleanSolves: [...v.distinctCleanSolves],
      solvedProblemIds: [...v.solvedProblemIds],
    };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const isCleanSolve = input.passed && input.hintsUsed === 0 && input.attemptsOnProblem <= 2;

  // Handle synthesis exercises (stage1-synthesis, stage2-synthesis) by crediting all relatedConcepts
  if (input.conceptId.endsWith('-synthesis') && input.relatedConcepts?.length) {
    for (const relId of input.relatedConcepts) {
      const relState = next[relId];
      if (!relState) continue;
      if (input.passed) {
        applyImplicitCredit(relState, isCleanSolve ? 1.0 : 0.5, input.nowMs);
      } else {
        relState.stabilityDays = Math.max(1.0, relState.stabilityDays * 0.85);
      }
    }
    return refreshUnlockStates(nodes, next);
  }

  const state = next[input.conceptId];
  if (!state) return next;

  if (state.status === 'available') {
    state.status = 'learning';
  }

  if (input.passed && !state.solvedProblemIds.includes(input.problemId)) {
    state.solvedProblemIds.push(input.problemId);
  }

  if (state.status !== 'mastered') {
    // --- BKT-inspired mastery probability update ---
    const pGuess = 0.12;
    const pSlip = 0.08;
    const pLearnBase = input.hintsUsed === 0 ? 0.42 : input.hintsUsed === 1 ? 0.25 : 0.12;
    const attemptPenalty = input.attemptsOnProblem <= 1 ? 1.0 : input.attemptsOnProblem === 2 ? 0.85 : 0.6;

    if (input.passed) {
      const prior = state.masteryProb;
      const posterior = (prior * (1 - pSlip)) / (prior * (1 - pSlip) + (1 - prior) * pGuess);
      const learned = posterior + (1 - posterior) * (pLearnBase * attemptPenalty);
      state.masteryProb = Math.min(0.99, Number(learned.toFixed(4)));

      if (isCleanSolve && !state.distinctCleanSolves.includes(input.problemId)) {
        state.distinctCleanSolves.push(input.problemId);
      }

      state.lastPracticedAt = input.nowMs;

      if (
        state.masteryProb >= MASTERY_THRESHOLD &&
        state.distinctCleanSolves.length >= REQUIRED_DISTINCT_CLEAN_SOLVES
      ) {
        state.status = 'mastered';
        state.stabilityDays = input.hintsUsed === 0 ? 2.5 : 1.5;
        state.difficulty = Math.max(2.5, Math.min(8.0, 4.5 + (input.attemptsOnProblem - 1) * 0.6));
      }
    } else {
      // Failed attempt lowers confidence slightly so guessing cannot unlock
      const prior = state.masteryProb;
      const posterior = (prior * pSlip) / (prior * pSlip + (1 - prior) * (1 - pGuess));
      state.masteryProb = Math.max(0.1, Number((prior * 0.65 + posterior * 0.35).toFixed(4)));
      state.lastPracticedAt = input.nowMs;
    }
  } else {
    // --- FSRS review update for mastered concepts ---
    const retention = computeRetention(state, input.nowMs);
    if (input.passed) {
      state.reviewCount += 1;
      // Stability grows faster when recalled cleanly near the forgetting edge
      const qualityFactor = isCleanSolve ? 1.0 : input.hintsUsed === 0 ? 0.55 : 0.25;
      const difficultyMod = (11 - state.difficulty) / 6; // ~0.5..1.5
      const retrievalBonus = 1 + (1 - retention) * 1.4;
      const growthMultiplier = 1 + qualityFactor * difficultyMod * retrievalBonus * 0.95;

      state.stabilityDays = Math.min(180, Number((state.stabilityDays * growthMultiplier).toFixed(2)));
      state.difficulty = Math.max(1.5, Number((state.difficulty - (isCleanSolve ? 0.25 : 0)).toFixed(2)));
      state.masteryProb = Math.min(0.99, Math.max(state.masteryProb, 0.94));
      state.lastPracticedAt = input.nowMs;
    } else {
      // Review lapse
      state.lapseCount += 1;
      state.stabilityDays = Math.max(0.75, Number((state.stabilityDays * 0.4).toFixed(2)));
      state.difficulty = Math.min(9.5, Number((state.difficulty + 0.75).toFixed(2)));
      state.masteryProb = Math.max(0.72, Number((state.masteryProb - 0.12).toFixed(4)));
      state.lastPracticedAt = input.nowMs;
    }
  }

  // --- FIRe: Fractional Implicit Repetition credit propagation ---
  const node = nodeMap.get(input.conceptId);
  if (input.passed && node) {
    const creditScale = isCleanSolve ? 1.0 : 0.5;
    for (const edge of node.encompasses) {
      const target = next[edge.conceptId];
      if (target && target.status === 'mastered') {
        applyImplicitCredit(target, edge.weight * creditScale, input.nowMs);
      }
    }
  }

  // --- Targeted decay on blamed prerequisite ---
  if (!input.passed && input.blamedPrereqId && input.blamedPrereqId !== input.conceptId) {
    const blamed = next[input.blamedPrereqId];
    if (blamed && blamed.status === 'mastered') {
      blamed.stabilityDays = Math.max(0.8, Number((blamed.stabilityDays * 0.65).toFixed(2)));
    }
  }

  return refreshUnlockStates(nodes, next);
}

function applyImplicitCredit(target: UserConceptState, credit: number, nowMs: number) {
  target.implicitCreditAcc = Number((target.implicitCreditAcc + credit).toFixed(3));
  if (target.implicitCreditAcc >= 1.0) {
    const fullCredits = Math.floor(target.implicitCreditAcc);
    target.implicitCreditAcc = Number((target.implicitCreditAcc - fullCredits).toFixed(3));
    // Implicit successful review extends stability smoothly without overwhelming the user
    const growth = Math.pow(1.45, fullCredits);
    target.stabilityDays = Math.min(180, Number((target.stabilityDays * growth).toFixed(2)));
    target.lastPracticedAt = nowMs;
  }
}

/**
 * Selects the best next problem inside a concept for either Learn or Review mode.
 */
export function selectProblemForConcept(
  problems: ProblemSpec[],
  state: UserConceptState,
  mode: 'learn' | 'review',
  recentProblemIds: string[] = []
): ProblemSpec | null {
  if (problems.length === 0) return null;
  const solvedSet = new Set(state.solvedProblemIds);
  const recentSet = new Set(recentProblemIds.slice(0, 6));

  if (mode === 'review') {
    // 1. Prefer unseen 'review' role problems, then unseen 'debug', then any unseen
    const unseenReview = problems.filter((p) => p.role === 'review' && !solvedSet.has(p.id));
    if (unseenReview.length > 0) return unseenReview[0];
    const unseenAny = problems.filter((p) => !solvedSet.has(p.id));
    if (unseenAny.length > 0) return unseenAny[0];
    // 2. All seen: pick the one least recently attempted
    const nonRecent = problems.filter((p) => !recentSet.has(p.id));
    return nonRecent[0] ?? problems[0];
  }

  // Learn mode progression: core (easy->hard) -> debug -> review reserve if extra practice needed
  const ordered = [
    ...problems.filter((p) => p.role === 'core').sort((a, b) => a.difficulty - b.difficulty),
    ...problems.filter((p) => p.role === 'debug'),
    ...problems.filter((p) => p.role === 'review'),
  ];

  const unseen = ordered.find((p) => !solvedSet.has(p.id));
  if (unseen) return unseen;

  // If all solved (e.g., solved with hints so clean solves < 2), pick one not yet cleanly solved
  const cleanSet = new Set(state.distinctCleanSolves);
  const notClean = ordered.find((p) => !cleanSet.has(p.id) && !recentSet.has(p.id));
  return notClean ?? ordered[0];
}

/**
 * Builds the prioritized Review Queue with FIRe Overdue Compression.
 * If many concepts are overdue (e.g., after a 2-week break), selects upper encompassing hubs
 * that cover multiple overdue prerequisites at once.
 */
export function buildReviewQueue(
  nodes: ConceptNode[],
  states: Record<string, UserConceptState>,
  problemsByConcept: Record<string, ProblemSpec[]>,
  nowMs: number,
  recentProblemIds: string[] = []
): ReviewQueueItem[] {
  // Precompute structural importance: how many other nodes depend on each concept
  const dependentCount = new Map<string, number>();
  for (const n of nodes) {
    for (const pre of n.prerequisites) {
      dependentCount.set(pre, (dependentCount.get(pre) ?? 0) + 1);
    }
  }

  const overdueNodes: Array<{ node: ConceptNode; state: UserConceptState; retention: number; priority: number }> = [];
  for (const node of nodes) {
    const state = states[node.id];
    if (!state || state.status !== 'mastered') continue;
    const retention = computeRetention(state, nowMs);
    if (retention < REVIEW_RETENTION_THRESHOLD) {
      const urgency = REVIEW_RETENTION_THRESHOLD - retention; // 0..0.85
      const structuralWeight = 1 + (dependentCount.get(node.id) ?? 0) * 0.25;
      overdueNodes.push({
        node,
        state,
        retention,
        priority: urgency * structuralWeight,
      });
    }
  }

  if (overdueNodes.length === 0) return [];

  // Standard queue if manageable count
  if (overdueNodes.length <= OVERDUE_COMPRESSION_TRIGGER) {
    return overdueNodes
      .sort((a, b) => b.priority - a.priority)
      .map((item) => {
        const prob = selectProblemForConcept(
          problemsByConcept[item.node.id] ?? [],
          item.state,
          'review',
          recentProblemIds
        );
        return {
          conceptId: item.node.id,
          retention: item.retention,
          priorityScore: item.priority,
          coveredConcepts: [item.node.id],
          recommendedProblemId: prob?.id ?? '',
        };
      })
      .filter((r) => Boolean(r.recommendedProblemId));
  }

  // --- Overdue Anti-Avalanche Compression (Greedy Set Cover over FIRe encompassing hubs) ---
  const remaining = new Set(overdueNodes.map((o) => o.node.id));
  const overdueMap = new Map(overdueNodes.map((o) => [o.node.id, o]));
  const selected: ReviewQueueItem[] = [];

  while (remaining.size > 0 && selected.length < 6) {
    let bestHub: { conceptId: string; covered: string[]; score: number } | null = null;

    for (const cid of remaining) {
      const entry = overdueMap.get(cid)!;
      const covered = [cid];
      for (const edge of entry.node.encompasses) {
        if (remaining.has(edge.conceptId) && edge.weight >= 0.3) {
          covered.push(edge.conceptId);
        }
      }
      const score = covered.length * 1.5 + entry.priority;
      if (!bestHub || score > bestHub.score) {
        bestHub = { conceptId: cid, covered, score };
      }
    }

    if (!bestHub) break;
    const entry = overdueMap.get(bestHub.conceptId)!;
    const prob = selectProblemForConcept(
      problemsByConcept[bestHub.conceptId] ?? [],
      entry.state,
      'review',
      recentProblemIds
    );
    if (prob) {
      selected.push({
        conceptId: bestHub.conceptId,
        retention: entry.retention,
        priorityScore: bestHub.score,
        coveredConcepts: bestHub.covered,
        recommendedProblemId: prob.id,
      });
    }
    for (const c of bestHub.covered) {
      remaining.delete(c);
    }
  }

  return selected;
}

/**
 * Computes the next recommended concept to Learn.
 */
export function getNextLearnConcept(
  nodes: ConceptNode[],
  states: Record<string, UserConceptState>
): ConceptNode | null {
  const ordered = [...nodes].sort((a, b) => a.order - b.order);
  // First resume any concept actively in 'learning'
  const active = ordered.find((n) => states[n.id]?.status === 'learning');
  if (active) return active;
  // Otherwise pick the first available unlocked concept
  const available = ordered.find((n) => states[n.id]?.status === 'available');
  return available ?? null;
}

/**
 * Overall stage mastery metrics for the Dashboard Mastery Dial.
 */
export interface DashboardMetrics {
  overallMasteryPct: number;
  solidCount: number;
  learningCount: number;
  decayingCount: number;
  availableCount: number;
  lockedCount: number;
  nextReviewHours: number | null;
}

export function computeDashboardMetrics(
  nodes: ConceptNode[],
  states: Record<string, UserConceptState>,
  nowMs: number
): DashboardMetrics {
  let solidCount = 0;
  let learningCount = 0;
  let decayingCount = 0;
  let availableCount = 0;
  let lockedCount = 0;
  let weightedSum = 0;
  let minFutureReviewHours: number | null = null;

  for (const node of nodes) {
    const st = states[node.id];
    if (!st) continue;
    if (st.status === 'mastered') {
      const r = computeRetention(st, nowMs);
      if (r < REVIEW_RETENTION_THRESHOLD) {
        decayingCount += 1;
        weightedSum += 0.65 + r * 0.35;
      } else {
        solidCount += 1;
        weightedSum += 1.0;
        const hrs = hoursUntilNextReview(st, nowMs);
        if (hrs !== null && (minFutureReviewHours === null || hrs < minFutureReviewHours)) {
          minFutureReviewHours = hrs;
        }
      }
    } else if (st.status === 'learning') {
      learningCount += 1;
      weightedSum += Math.min(0.85, st.masteryProb * 0.85);
    } else if (st.status === 'available') {
      availableCount += 1;
    } else {
      lockedCount += 1;
    }
  }

  const overallMasteryPct = nodes.length > 0 ? Math.round((weightedSum / nodes.length) * 100) : 0;

  return {
    overallMasteryPct,
    solidCount,
    learningCount,
    decayingCount,
    availableCount,
    lockedCount,
    nextReviewHours: minFutureReviewHours,
  };
}

const ERROR_TITLE_MAP: Record<string, string> = {
  PRINT_INSTEAD_OF_ASSIGNMENT: 'Usar print() en vez de guardar en variable',
  STRING_METHOD_NOT_ASSIGNED: 'Olvidar que los strings son inmutables',
  MISSING_FSTRING_PREFIX: 'Falta prefijo f en f-string',
  OR_LITERAL_ALWAYS_TRUTHY: 'Trampa booleana con or y literal',
  EQUALITY_WITH_NONE: 'Comparar None con == en vez de is',
  FLOAT_DIVISION_INSTEAD_OF_FLOOR: 'Usar / en lugar de división entera //',
  FALSY_ZERO_TRAP: 'Tratar 0 como ausente (truthiness)',
  SYNTAX_MISSING_COLON: 'Falta : en cabecera de if/elif/else',
  SYNTAX_ASSIGN_IN_CONDITION: 'Usar = en lugar de == en condición',
  SYNTAX_INDENTATION: 'Errores de indentación',
  NAME_ERROR_TYPO: 'Nombres de variables mal escritos (NameError)',
  TYPE_ERROR_STR_INT: 'Mezclar str con int/float (TypeError)',
  TYPE_ERROR_NONE_OP: 'Operar directamente sobre None',
  VALUE_ERROR_CONVERSION: 'Conversión inválida con int()/float()',
  INDEX_ERROR_BOUNDS: 'Índice fuera de rango (IndexError)',
  ZERO_DIVISION_ERROR: 'División por cero sin guarda previa',
  HIDDEN_EDGE_CASE_FAILED: 'Casos borde no contemplados',
};

/**
 * Error Pattern Radar: surfaces the top 3 recurring diagnostic patterns in recent attempts.
 */
export function computeErrorRadar(attempts: AttemptRecord[]): ErrorPatternStat[] {
  const recent = attempts.slice(0, 40).filter((a) => !a.passed && a.diagnosticCode && a.diagnosticCode !== 'WRONG_OUTPUT');
  const counts = new Map<string, { count: number; conceptId: string }>();

  for (const att of recent) {
    const code = att.diagnosticCode!;
    const prev = counts.get(code);
    if (prev) {
      prev.count += 1;
    } else {
      counts.set(code, { count: 1, conceptId: att.conceptId });
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 3)
    .map(([code, info]) => ({
      code,
      title: ERROR_TITLE_MAP[code] ?? code,
      count: info.count,
      conceptId: info.conceptId,
    }));
}

/**
 * Applies Placement Test results: marks passed checkpoint concepts and all their prerequisites as mastered.
 */
export function applyPlacementResults(
  nodes: ConceptNode[],
  states: Record<string, UserConceptState>,
  passedConceptIds: string[],
  nowMs: number
): Record<string, UserConceptState> {
  const next: Record<string, UserConceptState> = {};
  for (const [k, v] of Object.entries(states)) {
    next[k] = { ...v, distinctCleanSolves: [...v.distinctCleanSolves], solvedProblemIds: [...v.solvedProblemIds] };
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const toMaster = new Set<string>();

  const collectWithPrereqs = (id: string) => {
    if (toMaster.has(id)) return;
    toMaster.add(id);
    const node = nodeMap.get(id);
    if (node) {
      for (const p of node.prerequisites) collectWithPrereqs(p);
    }
  };

  for (const id of passedConceptIds) {
    collectWithPrereqs(id);
  }

  for (const id of toMaster) {
    const st = next[id];
    if (!st) continue;
    st.status = 'mastered';
    st.lessonRead = true;
    st.predictionsPassed = true;
    st.masteryProb = 0.93;
    st.stabilityDays = 5.0; // Will resurface in ~5 days to confirm retention
    st.lastPracticedAt = nowMs;
  }

  return refreshUnlockStates(nodes, next);
}
