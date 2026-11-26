import type { ConceptNode, LessonSpec, ProblemSpec } from './domain';
import type { PlacementQuestion } from '../curriculum/stage1';

export type CourseStatus = 'active' | 'coming_soon';

export interface CourseStageMeta {
  stage: number;
  label: string;
  subtitle: string;
  status: CourseStatus;
  description: string;
  plannedLessons: number;
}

export interface CourseTheme {
  primaryHex: string;
  secondaryHex: string;
  badgeBg: string;
  badgeText: string;
  borderAccent: string;
}

export interface CourseDefinition {
  id: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  status: CourseStatus;
  language: 'python' | 'javascript' | 'sql' | 'git';
  iconCode: string;
  runtimeLabel: string;
  theme: CourseTheme;
  stages: CourseStageMeta[];
  plannedTotalLessons: number;
  plannedTotalExercises: number;
  nodes: ConceptNode[];
  lessons: LessonSpec[];
  synthesisProblems: ProblemSpec[];
  placementQuestions: PlacementQuestion[];
}

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
  createdAt: number;
}

export interface CourseProgressSummary {
  masteredCount: number;
  trackedCount: number;
  streakDays: number;
  lastActiveDay: string | null;
}
