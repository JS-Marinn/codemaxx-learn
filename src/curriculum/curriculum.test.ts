import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateConceptGraph } from '../engine/learningEngine';
import {
  ALL_LESSONS,
  ALL_NODES,
  ALL_PROBLEMS,
  ALL_SYNTHESIS_PROBLEMS,
  STAGE1_NODES,
  STAGE2_NODES,
} from './index';

describe('PyMaxx Stage 1 + Stage 2 Curriculum Rigor & Python CI Gate', () => {
  it('has a valid acyclic knowledge graph covering all 30 lessons (14 Stage 1 + 16 Stage 2)', () => {
    expect(STAGE1_NODES).toHaveLength(14);
    expect(STAGE2_NODES).toHaveLength(16);
    expect(ALL_NODES).toHaveLength(30);
    expect(ALL_LESSONS).toHaveLength(30);
    expect(ALL_SYNTHESIS_PROBLEMS).toHaveLength(12);
    expect(ALL_PROBLEMS).toHaveLength(192);

    const check = validateConceptGraph(ALL_NODES);
    expect(check.errors).toEqual([]);
    expect(check.valid).toBe(true);

    // Every node has a matching lesson with 2 predictions and 6 problems
    for (const node of ALL_NODES) {
      const lesson = ALL_LESSONS.find((l) => l.conceptId === node.id);
      expect(lesson, `Missing lesson for ${node.id}`).toBeDefined();
      expect(lesson!.predictions).toHaveLength(2);
      expect(lesson!.problems).toHaveLength(6);
    }

    // All problem IDs are unique
    const ids = ALL_PROBLEMS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('passes 100% of solutions (192), anti-solutions, worked examples (30), spoiler checks and AST leak checks in CPython', () => {
    const scriptPath = path.resolve(process.cwd(), 'scripts', 'validate-curriculum.py');
    const stageByConcept = Object.fromEntries(ALL_NODES.map((n) => [n.id, n.stage]));
    const payload = JSON.stringify({
      lessons: ALL_LESSONS,
      synthesis: ALL_SYNTHESIS_PROBLEMS,
      stageByConcept,
    });

    const proc = spawnSync('python', [scriptPath], {
      input: payload,
      encoding: 'utf-8',
      maxBuffer: 20 * 1024 * 1024,
    });

    if (proc.stderr) {
      console.error('[validate-curriculum stderr]', proc.stderr);
    }
    expect(proc.stdout, `Python validator produced no stdout. stderr=${proc.stderr}`).toBeTruthy();
    const report = JSON.parse(proc.stdout);
    expect(report.failures, JSON.stringify(report, null, 2)).toEqual([]);
    expect(report.ok).toBe(true);
    expect(report.passedSolutions).toBe(192);
    expect(report.passedWorkedExamples).toBe(30);
    expect(report.passedAntiSolutions).toBeGreaterThanOrEqual(24);
  });
});
