import type { ConceptNode, LessonSpec, ProblemSpec } from '../../types/domain';
import { STAGE2_NODES } from './graph';
import { LESSONS_15_TO_18 } from './lessons-15-18';
import { LESSONS_19_TO_22 } from './lessons-19-22';
import { LESSONS_23_TO_26 } from './lessons-23-26';
import { LESSONS_27_TO_30 } from './lessons-27-30';
import { STAGE2_SYNTHESIS_PROBLEMS } from './synthesis';

export { STAGE2_NODES } from './graph';
export { STAGE2_SYNTHESIS_PROBLEMS } from './synthesis';

export const STAGE2_LESSONS: LessonSpec[] = [
  ...LESSONS_15_TO_18,
  ...LESSONS_19_TO_22,
  ...LESSONS_23_TO_26,
  ...LESSONS_27_TO_30,
];

export const STAGE2_NODE_MAP: Record<string, ConceptNode> = Object.fromEntries(
  STAGE2_NODES.map((n) => [n.id, n])
);

export const STAGE2_LESSON_MAP: Record<string, LessonSpec> = Object.fromEntries(
  STAGE2_LESSONS.map((l) => [l.conceptId, l])
);

export const STAGE2_PROBLEMS_BY_CONCEPT: Record<string, ProblemSpec[]> = Object.fromEntries(
  STAGE2_LESSONS.map((l) => [l.conceptId, l.problems])
);

export const ALL_STAGE2_PROBLEMS: ProblemSpec[] = [
  ...STAGE2_LESSONS.flatMap((l) => l.problems),
  ...STAGE2_SYNTHESIS_PROBLEMS,
];
