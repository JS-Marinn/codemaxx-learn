import type { ConceptNode, LessonSpec, ProblemSpec } from '../types/domain';
import {
  STAGE1_LESSONS,
  STAGE1_NODES,
  STAGE1_PLACEMENT_QUESTIONS,
  STAGE1_SYNTHESIS_PROBLEMS,
  type PlacementQuestion,
} from './stage1';
import {
  STAGE2_LESSONS,
  STAGE2_NODES,
  STAGE2_SYNTHESIS_PROBLEMS,
} from './stage2';

export {
  STAGE1_NODES,
  STAGE1_LESSONS,
  STAGE1_SYNTHESIS_PROBLEMS,
  STAGE2_NODES,
  STAGE2_LESSONS,
  STAGE2_SYNTHESIS_PROBLEMS,
};
export type { PlacementQuestion };

export const ALL_NODES: ConceptNode[] = [...STAGE1_NODES, ...STAGE2_NODES];

export const ALL_LESSONS: LessonSpec[] = [...STAGE1_LESSONS, ...STAGE2_LESSONS];

export const ALL_SYNTHESIS_PROBLEMS: ProblemSpec[] = [
  ...STAGE1_SYNTHESIS_PROBLEMS,
  ...STAGE2_SYNTHESIS_PROBLEMS,
];

export const ALL_PROBLEMS: ProblemSpec[] = [
  ...ALL_LESSONS.flatMap((l) => l.problems),
  ...ALL_SYNTHESIS_PROBLEMS,
];

export const NODE_MAP: Record<string, ConceptNode> = Object.fromEntries(
  ALL_NODES.map((n) => [n.id, n])
);

export const LESSON_MAP: Record<string, LessonSpec> = Object.fromEntries(
  ALL_LESSONS.map((l) => [l.conceptId, l])
);

export const PROBLEMS_BY_CONCEPT: Record<string, ProblemSpec[]> = Object.fromEntries(
  ALL_LESSONS.map((l) => [l.conceptId, l.problems])
);

export const PROBLEM_MAP: Record<string, ProblemSpec> = Object.fromEntries(
  ALL_PROBLEMS.map((p) => [p.id, p])
);

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  ...STAGE1_PLACEMENT_QUESTIONS,
  {
    id: 'place-5',
    targetConceptId: 's2-l21-enumerate-zip',
    label: 'Punto de control 5: Funciones, Listas e Iteración (L14–L21)',
    code: `def pair_sum(xs, ys):
    total = 0
    for a, b in zip(xs, ys):
        total += a * b
    return total

out = pair_sum([2, 3, 10], [4, 5])`,
    question: '¿Qué valor exacto guarda `out`?',
    options: ['23', '33', 'IndexError', 'None'],
    correctIndex: 0,
    },
  {
    id: 'place-6',
    targetConceptId: 's2-l28-dicts-agrupacion',
    label: 'Punto de control 6: Mutabilidad, Diccionarios y Sets (L22–L28)',
    code: `def add_tag(tag, tags=None):
    out = [] if tags is None else tags.copy()
    out.append(tag)
    return out

a = add_tag("x")
b = add_tag("y")`,
    question: '¿Qué valor tienen `a` y `b` respectivamente?',
    options: [
      'a = ["x"], b = ["y"]',
      'a = ["x", "y"], b = ["x", "y"]',
      'a = ["x"], b = ["x", "y"]',
      'TypeError',
    ],
    correctIndex: 0,
  },
];
