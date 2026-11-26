import type { ConceptNode, LessonSpec, ProblemSpec } from '../../types/domain';
import { STAGE3_NODES } from './graph';
import { LESSONS_31_TO_35 } from './lessons-31-35';
import { LESSONS_36_TO_40 } from './lessons-36-40';
import { LESSONS_41_TO_44 } from './lessons-41-44';
import { STAGE3_SYNTHESIS_PROBLEMS } from './synthesis';

export { STAGE3_NODES } from './graph';
export { STAGE3_SYNTHESIS_PROBLEMS } from './synthesis';

export const STAGE3_LESSONS: LessonSpec[] = [
  ...LESSONS_31_TO_35,
  ...LESSONS_36_TO_40,
  ...LESSONS_41_TO_44,
];

export const STAGE3_NODE_MAP: Record<string, ConceptNode> = Object.fromEntries(
  STAGE3_NODES.map((n) => [n.id, n])
);

export const STAGE3_LESSON_MAP: Record<string, LessonSpec> = Object.fromEntries(
  STAGE3_LESSONS.map((l) => [l.conceptId, l])
);

export const STAGE3_PROBLEMS_BY_CONCEPT: Record<string, ProblemSpec[]> = Object.fromEntries(
  STAGE3_LESSONS.map((l) => [l.conceptId, l.problems])
);

export const ALL_STAGE3_PROBLEMS: ProblemSpec[] = [
  ...STAGE3_LESSONS.flatMap((l) => l.problems),
  ...STAGE3_SYNTHESIS_PROBLEMS,
];
