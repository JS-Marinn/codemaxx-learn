export type ConceptStatus = 'locked' | 'available' | 'learning' | 'mastered';

export interface EncompassingEdge {
  conceptId: string;
  weight: number; // 0.1 .. 0.8
}

export interface ConceptNode {
  id: string;
  order: number;
  stage: 1 | 2 | 3;
  title: string;
  shortTitle: string;
  summary: string;
  prerequisites: string[];
  encompasses: EncompassingEdge[];
  keyTrap: string;
  estimatedMinutes: number;
}

export interface PredictionQuestion {
  id: string;
  prompt: string;
  code: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ProblemCase {
  id: string;
  label: string;
  visible: boolean;
  inputs: Record<string, unknown>;
  /** Optional positional args for function-mode problems (when testing defaults or *args) */
  callArgs?: unknown[];
  /** Optional keyword args for function-mode problems */
  callKwargs?: Record<string, unknown>;
  expected: unknown;
  /** Optional exception class name expected to be raised by the function (e.g. 'ValueError') */
  expectedRaises?: string;
  approx?: boolean;
  isZeroTrapCase?: boolean;
}

export interface AstRules {
  required?: string[];
  forbidden?: string[];
  requireFString?: boolean;
  requireSlice?: boolean;
  requireIsNone?: boolean;
  requireTernary?: boolean;
  forbidEqualityNone?: boolean;
  requireFor?: boolean;
  requireWhile?: boolean;
  requireRange?: boolean;
  requireEnumerate?: boolean;
  requireZip?: boolean;
  requireSet?: boolean;
  forbidMutableDefault?: boolean;
  requireListComp?: boolean;
  requireDictComp?: boolean;
  requireSetComp?: boolean;
  requireLambda?: boolean;
  requireTry?: boolean;
  requireWith?: boolean;
  requireStarArgs?: boolean;
  forbidBareExcept?: boolean;
}

export interface AntiSolutionSpec {
  name: string;
  code: string;
  expectedDiagnostic: string;
}

export type ProblemRole = 'core' | 'debug' | 'review' | 'synthesis';

export interface ProblemSpec {
  id: string;
  conceptId: string; // primary concept, or 'stage1-synthesis' / 'stage2-synthesis'
  relatedConcepts?: string[]; // additional concepts exercised (especially for synthesis)
  role: ProblemRole;
  difficulty: 1 | 2 | 3;
  domain: 'logistica' | 'sensores' | 'logs_api' | 'nomina';
  title: string;
  prompt: string;
  /** Stage 1 script mode: output variable name */
  outputVar: string;
  /** Stage 2+ function mode: function name to invoke */
  entryPoint?: string;
  /** Strict return type check when JSON cannot distinguish tuple/set from list */
  returnType?: 'tuple' | 'set' | 'list' | 'dict' | 'any';
  /** Verify the user function did not mutate mutable input arguments in place */
  checkImmutability?: boolean;
  /** Call the function twice with default args to detect shared mutable defaults at runtime */
  checkRepeatedDefaultCall?: boolean;
  starterCode: string;
  solutionCode: string;
  hints: [string, string, string];
  cases: ProblemCase[];
  astRules?: AstRules;
  antiSolutions?: AntiSolutionSpec[];
}

export interface WorkedExample {
  title: string;
  caption: string;
  code: string;
  inputs?: Record<string, unknown>;
}

export interface LessonSpec {
  conceptId: string;
  introMarkdown: string[];
  mentalModelBox: {
    title: string;
    points: string[];
  };
  workedExample: WorkedExample;
  quickRecap: string;
  predictions: [PredictionQuestion, PredictionQuestion];
  problems: ProblemSpec[];
}

export interface UserConceptState {
  conceptId: string;
  status: ConceptStatus;
  lessonRead: boolean;
  predictionsPassed: boolean;
  masteryProb: number; // BKT P(L) in [0, 1]
  distinctCleanSolves: string[];
  solvedProblemIds: string[];
  stabilityDays: number; // FSRS S
  difficulty: number; // FSRS D in [1, 10]
  lastPracticedAt: number | null;
  implicitCreditAcc: number; // FIRe accumulator
  reviewCount: number;
  lapseCount: number;
}

export interface AttemptRecord {
  id?: number;
  timestamp: number;
  problemId: string;
  conceptId: string;
  mode: 'learn' | 'review' | 'free';
  passed: boolean;
  hintsUsed: 0 | 1 | 2 | 3;
  attemptsOnProblem: number;
  elapsedMs: number;
  diagnosticCode: string | null;
  blamedPrereqId?: string | null;
}

export interface CaseResult {
  id: string;
  label: string;
  visible: boolean;
  passed: boolean;
  inputsRepr: string;
  expectedRepr: string;
  actualRepr: string;
  error?: string;
}

export interface GradeResult {
  passed: boolean;
  mode: 'run' | 'grade';
  stdout: string;
  diagnosticCode: string | null;
  diagnosticTitle: string | null;
  diagnosticExplanation: string | null;
  diagnosticLine?: number | null;
  blamedPrereqId?: string | null;
  caseResults: CaseResult[];
  elapsedMs: number;
  timedOut?: boolean;
}

export interface TraceVariable {
  name: string;
  valueRepr: string;
  typeName: string;
  objectId: string;
  changed: boolean;
  isInput: boolean;
}

export interface TraceStep {
  step: number;
  line: number;
  code: string;
  variables: TraceVariable[];
  stdout: string;
}

export interface TraceResult {
  ok: boolean;
  steps: TraceStep[];
  errorTitle?: string;
  errorExplanation?: string;
  errorLine?: number | null;
  truncated?: boolean;
}

export interface ReviewQueueItem {
  conceptId: string;
  retention: number; // R(t) in [0, 1]
  priorityScore: number;
  coveredConcepts: string[];
  recommendedProblemId: string;
}

export interface ErrorPatternStat {
  code: string;
  title: string;
  count: number;
  conceptId: string;
}

export interface UserProgressBackup {
  version: 1;
  exportedAt: string;
  concepts: UserConceptState[];
  attempts: AttemptRecord[];
  drafts: Record<string, string>;
  streakDays: number;
  lastActiveDay: string | null;
}
