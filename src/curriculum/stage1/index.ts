import type { ConceptNode, LessonSpec, ProblemSpec } from '../../types/domain';
import { STAGE1_NODES } from './graph';
import { LESSONS_1_TO_5 } from './lessons-1-5';
import { LESSONS_6_TO_10 } from './lessons-6-10';
import { LESSONS_11_TO_14 } from './lessons-11-14';
import { STAGE1_SYNTHESIS_PROBLEMS } from './synthesis';

export { STAGE1_NODES } from './graph';
export { STAGE1_SYNTHESIS_PROBLEMS } from './synthesis';

export const STAGE1_LESSONS: LessonSpec[] = [
  ...LESSONS_1_TO_5,
  ...LESSONS_6_TO_10,
  ...LESSONS_11_TO_14,
];

export const STAGE1_NODE_MAP: Record<string, ConceptNode> = Object.fromEntries(
  STAGE1_NODES.map((n) => [n.id, n])
);

export const STAGE1_LESSON_MAP: Record<string, LessonSpec> = Object.fromEntries(
  STAGE1_LESSONS.map((l) => [l.conceptId, l])
);

export const STAGE1_PROBLEMS_BY_CONCEPT: Record<string, ProblemSpec[]> = Object.fromEntries(
  STAGE1_LESSONS.map((l) => [l.conceptId, l.problems])
);

export const ALL_STAGE1_PROBLEMS: ProblemSpec[] = [
  ...STAGE1_LESSONS.flatMap((l) => l.problems),
  ...STAGE1_SYNTHESIS_PROBLEMS,
];

export const STAGE1_PROBLEM_MAP: Record<string, ProblemSpec> = Object.fromEntries(
  ALL_STAGE1_PROBLEMS.map((p) => [p.id, p])
);

export interface PlacementQuestion {
  id: string;
  targetConceptId: string;
  label: string;
  code: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export const STAGE1_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'place-1',
    targetConceptId: 's1-l04-fstrings',
    label: 'Punto de control 1: Aritmética, Strings y f-strings (L1–L4)',
    code: `total = 25
boxes = total // 6
label = f"{boxes} boxes | {total / 2:.1f}"`,
    question: '¿Qué valor exacto guarda `label`?',
    options: ['"4 boxes | 12.5"', '"4.0 boxes | 12.5"', '"4 boxes | 12.50"', '"4.1 boxes | 12.5"'],
    correctIndex: 0,
  },
  {
    id: 'place-2',
    targetConceptId: 's1-l07-comparaciones',
    label: 'Punto de control 2: Slicing, Limpieza y Comparaciones (L5–L7)',
    code: `raw = "  PRD-2026-US  "
cleaned = raw.strip()
ok = cleaned[4:8] == "2026" and cleaned.endswith("US")`,
    question: '¿Qué valor evalúa `ok`?',
    options: ['True', 'False', 'IndexError', '"2026"'],
    correctIndex: 0,
  },
  {
    id: 'place-3',
    targetConceptId: 's1-l10-none-identidad',
    label: 'Punto de control 3: Cortocircuito, Truthiness y None (L8–L10)',
    code: `discount = 0
a = discount or 10
b = discount if discount is not None else 10`,
    question: '¿Cuáles son los valores de `a` y `b` respectivamente?',
    options: ['a = 0, b = 0', 'a = 10, b = 0', 'a = 0, b = 10', 'a = 10, b = 10'],
    correctIndex: 1,
  },
  {
    id: 'place-4',
    targetConceptId: 's1-l13-conversiones',
    label: 'Punto de control 4: Condicionales, Ternario y Conversiones (L11–L13)',
    code: `raw = " -15 "
cleaned = raw.strip()
digits = cleaned[1:] if cleaned.startswith("-") else cleaned
res = int(cleaned) if digits.isdigit() else None`,
    question: '¿Qué valor guarda `res`?',
    options: ['None', '15', '-15', 'ValueError'],
    correctIndex: 2,
  },
];
