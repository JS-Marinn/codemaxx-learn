import type { CourseDefinition } from '../types/course';
import {
  ALL_LESSONS,
  ALL_NODES,
  ALL_SYNTHESIS_PROBLEMS,
  PLACEMENT_QUESTIONS,
} from '../curriculum';

export const DEFAULT_COURSE_ID = 'python';

export const COURSES: CourseDefinition[] = [
  {
    id: 'python',
    title: 'Python Profesional',
    shortTitle: 'Python',
    tagline: 'Del modelo mental de objetos hasta funciones puras, iteración idiomática y estructuras de datos.',
    description:
      'Ejecuta código real en CPython WebAssembly con diagnóstico inteligente de errores, trazador de memoria línea por línea y repetición espaciada.',
    status: 'active',
    language: 'python',
    iconCode: 'PY',
    runtimeLabel: 'CPython 3.12 · WASM',
    theme: {
      primaryHex: '#3776AB',
      secondaryHex: '#FFD43B',
      badgeBg: 'bg-sky-50',
      badgeText: 'text-sky-800',
      borderAccent: 'border-sky-200',
    },
    stages: [
      {
        stage: 1,
        label: 'Etapa 1',
        subtitle: 'Fundamentos',
        status: 'active',
        description: 'Variables como etiquetas, aritmética entera, strings, slicing, truthiness, None, condicionales y debugging.',
        plannedLessons: 14,
      },
      {
        stage: 2,
        label: 'Etapa 2',
        subtitle: 'Core Python',
        status: 'active',
        description: 'Funciones, LEGB, listas, bucles for/while, range/enumerate/zip, tuplas, aliasing, copias, dicts y sets.',
        plannedLessons: 16,
      },
      {
        stage: 3,
        label: 'Etapa 3',
        subtitle: 'Python Idiomático',
        status: 'active',
        description: 'Datos anidados, comprehensions, sorted/lambda multi-criterio, any/all, tablas de despacho, *args/**kwargs, excepciones y CSV/JSON.',
        plannedLessons: 14,
      },
      {
        stage: 4,
        label: 'Etapa 4',
        subtitle: 'Diseño, POO y Datos',
        status: 'coming_soon',
        description: 'Clases, dataclasses, composición, archivos/JSON/CSV, testing unitario y tipado estático.',
        plannedLessons: 14,
      },
      {
        stage: 5,
        label: 'Etapa 5',
        subtitle: 'Python Avanzado',
        status: 'coming_soon',
        description: 'Decoradores, context managers, protocolo de iteradores, concurrencia y arquitectura limpia.',
        plannedLessons: 12,
      },
    ],
    plannedTotalLessons: 70,
    plannedTotalExercises: 450,
    nodes: ALL_NODES,
    lessons: ALL_LESSONS,
    synthesisProblems: ALL_SYNTHESIS_PROBLEMS,
    placementQuestions: PLACEMENT_QUESTIONS,
  },
  {
    id: 'sql',
    title: 'SQL Analítico & Modelado',
    shortTitle: 'SQL',
    tagline: 'Domina consultas relacionales, JOINs complejos, agregaciones, CTEs y funciones de ventana.',
    description:
      'Práctica interactiva contra bases de datos relacionales reales con diagnóstico de cardinalidad, NULLs y agregaciones.',
    status: 'coming_soon',
    language: 'sql',
    iconCode: 'SQL',
    runtimeLabel: 'SQLite 3 · WASM (planificado)',
    theme: {
      primaryHex: '#0284C7',
      secondaryHex: '#38BDF8',
      badgeBg: 'bg-cyan-50',
      badgeText: 'text-cyan-800',
      borderAccent: 'border-cyan-200',
    },
    stages: [
      {
        stage: 1,
        label: 'Etapa 1',
        subtitle: 'Consultas Base',
        status: 'coming_soon',
        description: 'SELECT, WHERE, lógica trivaluada NULL, ORDER BY, LIMIT y funciones escalares.',
        plannedLessons: 12,
      },
      {
        stage: 2,
        label: 'Etapa 2',
        subtitle: 'Agregaciones y JOINs',
        status: 'coming_soon',
        description: 'GROUP BY, HAVING, INNER/LEFT/ANTI JOINs y prevención de fan-out accidental.',
        plannedLessons: 14,
      },
      {
        stage: 3,
        label: 'Etapa 3',
        subtitle: 'CTEs y Window Functions',
        status: 'coming_soon',
        description: 'Subconsultas correlacionadas, CTEs encadenadas, ROW_NUMBER, RANK, LAG/LEAD y ventanas móviles.',
        plannedLessons: 16,
      },
    ],
    plannedTotalLessons: 42,
    plannedTotalExercises: 260,
    nodes: [],
    lessons: [],
    synthesisProblems: [],
    placementQuestions: [],
  },
  {
    id: 'javascript',
    title: 'JavaScript & TypeScript',
    shortTitle: 'JS / TS',
    tagline: 'Closures, event loop, inmutabilidad, promesas async/await y tipado estructural en TypeScript.',
    description:
      'Ejercicios ejecutados en Web Worker aislado con verificación de tipos, asincronía real y trampas clásicas del runtime JS.',
    status: 'coming_soon',
    language: 'javascript',
    iconCode: 'TS',
    runtimeLabel: 'JS/TS Worker Sandbox (planificado)',
    theme: {
      primaryHex: '#D97706',
      secondaryHex: '#FBBF24',
      badgeBg: 'bg-amber-50',
      badgeText: 'text-amber-800',
      borderAccent: 'border-amber-200',
    },
    stages: [
      {
        stage: 1,
        label: 'Etapa 1',
        subtitle: 'Semántica JS',
        status: 'coming_soon',
        description: 'Coerción, ===, scope léxico, closures, desestructuración y referencias en objetos/arrays.',
        plannedLessons: 14,
      },
      {
        stage: 2,
        label: 'Etapa 2',
        subtitle: 'Asincronía Moderna',
        status: 'coming_soon',
        description: 'Event loop, microtasks, Promesas, async/await, manejo de errores y concurrencia con Promise.all.',
        plannedLessons: 14,
      },
      {
        stage: 3,
        label: 'Etapa 3',
        subtitle: 'TypeScript Práctico',
        status: 'coming_soon',
        description: 'Uniones discriminadas, narrowing, genéricos, utility types y modelado seguro de APIs.',
        plannedLessons: 16,
      },
    ],
    plannedTotalLessons: 44,
    plannedTotalExercises: 280,
    nodes: [],
    lessons: [],
    synthesisProblems: [],
    placementQuestions: [],
  },
  {
    id: 'git',
    title: 'Git & Flujos de Ingeniería',
    shortTitle: 'Git',
    tagline: 'Entiende el grafo de commits, branching, rebase interactivo, bisect y recuperación sin miedo.',
    description:
      'Simulador interactivo de repositorios Git en el navegador para practicar conflictos reales, cherry-pick y reflog.',
    status: 'coming_soon',
    language: 'git',
    iconCode: 'GIT',
    runtimeLabel: 'Simulador DAG Git (planificado)',
    theme: {
      primaryHex: '#EA580C',
      secondaryHex: '#FB923C',
      badgeBg: 'bg-orange-50',
      badgeText: 'text-orange-800',
      borderAccent: 'border-orange-200',
    },
    stages: [
      {
        stage: 1,
        label: 'Etapa 1',
        subtitle: 'Modelo de Objetos y Commits',
        status: 'coming_soon',
        description: 'Working tree, staging area, commits inmutables, HEAD y navegación de historial.',
        plannedLessons: 8,
      },
      {
        stage: 2,
        label: 'Etapa 2',
        subtitle: 'Ramas, Merge y Rebase',
        status: 'coming_soon',
        description: 'Fast-forward, 3-way merge, resolución de conflictos, rebase y squash limpio.',
        plannedLessons: 10,
      },
      {
        stage: 3,
        label: 'Etapa 3',
        subtitle: 'Rescate y Colaboración',
        status: 'coming_soon',
        description: 'Reset vs revert, cherry-pick, stash, bisect y recuperación con reflog.',
        plannedLessons: 8,
      },
    ],
    plannedTotalLessons: 26,
    plannedTotalExercises: 160,
    nodes: [],
    lessons: [],
    synthesisProblems: [],
    placementQuestions: [],
  },
];

export const COURSE_MAP: Record<string, CourseDefinition> = Object.fromEntries(
  COURSES.map((c) => [c.id, c])
);

export function getCourseOrDefault(courseId: string): CourseDefinition {
  const found = COURSE_MAP[courseId];
  if (found && found.status === 'active') return found;
  return COURSE_MAP[DEFAULT_COURSE_ID];
}
