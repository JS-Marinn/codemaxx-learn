import { describe, expect, it } from 'vitest';
import {
  applyPlacementResults,
  buildReviewQueue,
  computeDashboardMetrics,
  computeErrorRadar,
  computeRetention,
  createInitialStates,
  processAttempt,
  validateConceptGraph,
} from './learningEngine';
import type { AttemptRecord, ConceptNode, ProblemSpec } from '../types/domain';

const TEST_NODES: ConceptNode[] = [
  {
    id: 'n1',
    order: 1,
    stage: 1,
    title: 'Variables',
    shortTitle: 'Variables',
    summary: '',
    prerequisites: [],
    encompasses: [],
    keyTrap: '',
    estimatedMinutes: 5,
  },
  {
    id: 'n2',
    order: 2,
    stage: 1,
    title: 'Números',
    shortTitle: 'Números',
    summary: '',
    prerequisites: ['n1'],
    encompasses: [{ conceptId: 'n1', weight: 0.6 }],
    keyTrap: '',
    estimatedMinutes: 5,
  },
  {
    id: 'n3',
    order: 3,
    stage: 1,
    title: 'Condicionales',
    shortTitle: 'Condicionales',
    summary: '',
    prerequisites: ['n2'],
    encompasses: [
      { conceptId: 'n2', weight: 0.6 },
      { conceptId: 'n1', weight: 0.5 },
    ],
    keyTrap: '',
    estimatedMinutes: 6,
  },
];

const dummyProblem = (id: string, conceptId: string, role: ProblemSpec['role'] = 'core'): ProblemSpec => ({
  id,
  conceptId,
  role,
  difficulty: 1,
  domain: 'logistica',
  title: id,
  prompt: '',
  outputVar: 'resultado',
  starterCode: '',
  solutionCode: '',
  hints: ['a', 'b', 'c'],
  cases: [],
});

describe('PyMaxx Learning Engine (BKT + FSRS + FIRe)', () => {
  it('validates acyclic graph and unlocks root nodes only', () => {
    expect(validateConceptGraph(TEST_NODES).valid).toBe(true);
    const init = createInitialStates(TEST_NODES);
    expect(init.n1.status).toBe('available');
    expect(init.n2.status).toBe('locked');
    expect(init.n3.status).toBe('locked');
  });

  it('requires >= 0.90 mastery AND 2 distinct clean solves before unlocking next concept', () => {
    const t0 = Date.UTC(2026, 0, 1);
    let states = createInitialStates(TEST_NODES);

    // 1st clean solve: not enough yet
    states = processAttempt(TEST_NODES, states, {
      problemId: 'p1',
      conceptId: 'n1',
      mode: 'learn',
      passed: true,
      hintsUsed: 0,
      attemptsOnProblem: 1,
      nowMs: t0,
    });
    expect(states.n1.status).toBe('learning');
    expect(states.n2.status).toBe('locked');

    // 2nd solve on same problem: still only 1 distinct solve
    states = processAttempt(TEST_NODES, states, {
      problemId: 'p1',
      conceptId: 'n1',
      mode: 'learn',
      passed: true,
      hintsUsed: 0,
      attemptsOnProblem: 1,
      nowMs: t0 + 1000,
    });
    expect(states.n1.status).toBe('learning');

    // 2nd distinct clean solve -> masters n1 and unlocks n2!
    states = processAttempt(TEST_NODES, states, {
      problemId: 'p2',
      conceptId: 'n1',
      mode: 'learn',
      passed: true,
      hintsUsed: 0,
      attemptsOnProblem: 1,
      nowMs: t0 + 2000,
    });
    expect(states.n1.status).toBe('mastered');
    expect(states.n2.status).toBe('available');
  });

  it('propagates FIRe implicit credit downward to extend prerequisite stability', () => {
    const t0 = Date.UTC(2026, 0, 1);
    let states = applyPlacementResults(TEST_NODES, createInitialStates(TEST_NODES), ['n2'], t0);
    const initialN1Stability = states.n1.stabilityDays;

    // Two clean solves on n2 grant 0.6 + 0.6 = 1.2 implicit credit to n1 -> full implicit review!
    states = processAttempt(TEST_NODES, states, {
      problemId: 'n2_p1',
      conceptId: 'n2',
      mode: 'review',
      passed: true,
      hintsUsed: 0,
      attemptsOnProblem: 1,
      nowMs: t0 + 86_400_000,
    });
    states = processAttempt(TEST_NODES, states, {
      problemId: 'n2_p2',
      conceptId: 'n2',
      mode: 'review',
      passed: true,
      hintsUsed: 0,
      attemptsOnProblem: 1,
      nowMs: t0 + 86_400_000 * 2,
    });

    expect(states.n1.stabilityDays).toBeGreaterThan(initialN1Stability);
  });

  it('decays retention over time and surfaces overdue concepts in review queue', () => {
    const t0 = Date.UTC(2026, 0, 1);
    const states = applyPlacementResults(TEST_NODES, createInitialStates(TEST_NODES), ['n2'], t0);
    const after15Days = t0 + 15 * 86_400_000;

    expect(computeRetention(states.n1, after15Days)).toBeLessThan(0.85);

    const queue = buildReviewQueue(
      TEST_NODES,
      states,
      {
        n1: [dummyProblem('n1_r1', 'n1', 'review')],
        n2: [dummyProblem('n2_r1', 'n2', 'review')],
      },
      after15Days
    );

    expect(queue.length).toBe(2);
    expect(queue[0].conceptId).toBe('n1'); // higher structural weight
  });

  it('compresses overdue backlog using FIRe encompassing hubs when >6 concepts are overdue', () => {
    // Build a 8-node chain where top nodes encompass lower ones
    const chain: ConceptNode[] = Array.from({ length: 8 }, (_, i) => ({
      id: `c${i + 1}`,
      order: i + 1,
      stage: 1,
      title: `C${i + 1}`,
      shortTitle: `C${i + 1}`,
      summary: '',
      prerequisites: i === 0 ? [] : [`c${i}`],
      encompasses: i >= 2 ? [{ conceptId: `c${i}`, weight: 0.5 }, { conceptId: `c${i - 1}`, weight: 0.4 }] : [],
      keyTrap: '',
      estimatedMinutes: 5,
    }));

    const t0 = Date.UTC(2026, 0, 1);
    const states = applyPlacementResults(chain, createInitialStates(chain), ['c8'], t0);
    const after30Days = t0 + 30 * 86_400_000;
    const probMap: Record<string, ProblemSpec[]> = {};
    for (const n of chain) probMap[n.id] = [dummyProblem(`${n.id}_r`, n.id, 'review')];

    const compressed = buildReviewQueue(chain, states, probMap, after30Days);
    // 8 overdue concepts compressed to fewer hub review items!
    expect(compressed.length).toBeLessThan(8);
    expect(compressed.some((q) => q.coveredConcepts.length > 1)).toBe(true);
  });

  it('aggregates recurring diagnostic patterns for the Error Radar and metrics', () => {
    const attempts: AttemptRecord[] = [
      { timestamp: 3, problemId: 'p1', conceptId: 'n1', mode: 'learn', passed: false, hintsUsed: 0, attemptsOnProblem: 1, elapsedMs: 100, diagnosticCode: 'PRINT_INSTEAD_OF_ASSIGNMENT' },
      { timestamp: 2, problemId: 'p2', conceptId: 'n1', mode: 'learn', passed: false, hintsUsed: 0, attemptsOnProblem: 1, elapsedMs: 100, diagnosticCode: 'PRINT_INSTEAD_OF_ASSIGNMENT' },
      { timestamp: 1, problemId: 'p3', conceptId: 'n2', mode: 'learn', passed: false, hintsUsed: 0, attemptsOnProblem: 1, elapsedMs: 100, diagnosticCode: 'FLOAT_DIVISION_INSTEAD_OF_FLOOR' },
    ];
    const radar = computeErrorRadar(attempts);
    expect(radar[0].code).toBe('PRINT_INSTEAD_OF_ASSIGNMENT');
    expect(radar[0].count).toBe(2);

    const metrics = computeDashboardMetrics(TEST_NODES, createInitialStates(TEST_NODES), Date.now());
    expect(metrics.overallMasteryPct).toBe(0);
    expect(metrics.availableCount).toBe(1);
    expect(metrics.lockedCount).toBe(2);
  });
});
