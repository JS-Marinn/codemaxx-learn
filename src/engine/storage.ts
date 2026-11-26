import Dexie, { type Table } from 'dexie';
import type {
  AttemptRecord,
  ConceptNode,
  UserConceptState,
  UserProgressBackup,
} from '../types/domain';
import type { AuthUser } from '../types/course';
import { createInitialStates, refreshUnlockStates } from './learningEngine';
import {
  fetchCourseProgress,
  recordCourseAttemptRemote,
  resetCourseProgressRemote,
  saveCourseConceptsRemote,
  saveCourseDraftRemote,
  syncCourseProgressRemote,
} from '../api/client';

interface ScopedConceptRecord extends UserConceptState {
  courseId: string;
}

interface ScopedAttemptRecord extends AttemptRecord {
  courseId: string;
}

interface ScopedDraftRecord {
  courseId: string;
  problemId: string;
  code: string;
  updatedAt: number;
}

interface ScopedMetaRecord {
  courseId: string;
  key: string;
  value: string;
}

class CodeMaxxLocalDB extends Dexie {
  concepts!: Table<ScopedConceptRecord, [string, string]>;
  attempts!: Table<ScopedAttemptRecord, number>;
  drafts!: Table<ScopedDraftRecord, [string, string]>;
  meta!: Table<ScopedMetaRecord, [string, string]>;

  constructor() {
    super('CodeMaxxLocalDB');
    this.version(1).stores({
      concepts: '[courseId+conceptId], courseId, status',
      attempts: '++id, [courseId+timestamp], courseId, problemId, conceptId',
      drafts: '[courseId+problemId], courseId',
      meta: '[courseId+key], courseId',
    });
  }
}

export const db = new CodeMaxxLocalDB();

export interface LoadedUserData {
  concepts: Record<string, UserConceptState>;
  attempts: AttemptRecord[];
  drafts: Record<string, string>;
  streakDays: number;
  lastActiveDay: string | null;
}

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function loadGuestCourseRaw(courseId: string): Promise<{
  concepts: UserConceptState[];
  attempts: AttemptRecord[];
  drafts: Record<string, string>;
  streakDays: number;
  lastActiveDay: string | null;
}> {
  const conceptRows = await db.concepts.where('courseId').equals(courseId).toArray();
  const concepts: UserConceptState[] = conceptRows.map(({ courseId: _c, ...rest }) => rest);

  const attemptRows = await db.attempts
    .where('courseId')
    .equals(courseId)
    .reverse()
    .sortBy('timestamp');
  const attempts: AttemptRecord[] = attemptRows
    .reverse()
    .slice(0, 200)
    .map(({ courseId: _c, ...rest }) => rest);

  const draftRows = await db.drafts.where('courseId').equals(courseId).toArray();
  const drafts: Record<string, string> = {};
  for (const r of draftRows) drafts[r.problemId] = r.code;

  const streakMeta = await db.meta.get([courseId, 'streakDays']);
  const lastDayMeta = await db.meta.get([courseId, 'lastActiveDay']);

  return {
    concepts,
    attempts,
    drafts,
    streakDays: streakMeta ? Number(streakMeta.value) || 0 : 0,
    lastActiveDay: lastDayMeta?.value ?? null,
  };
}

function hydrateStates(nodes: ConceptNode[], saved: UserConceptState[]): Record<string, UserConceptState> {
  const initial = createInitialStates(nodes);
  for (const sc of saved) {
    if (initial[sc.conceptId]) {
      initial[sc.conceptId] = sc;
    }
  }
  return refreshUnlockStates(nodes, initial);
}

export async function loadUserData(
  courseId: string,
  nodes: ConceptNode[],
  user: AuthUser | null
): Promise<LoadedUserData> {
  if (user) {
    try {
      const remote = await fetchCourseProgress(courseId);
      return {
        concepts: hydrateStates(nodes, remote.concepts),
        attempts: remote.attempts,
        drafts: remote.drafts,
        streakDays: remote.streakDays,
        lastActiveDay: remote.lastActiveDay,
      };
    } catch {
      // Fall back to local cache if backend momentarily unreachable
    }
  }

  const local = await loadGuestCourseRaw(courseId);
  return {
    concepts: hydrateStates(nodes, local.concepts),
    attempts: local.attempts,
    drafts: local.drafts,
    streakDays: local.streakDays,
    lastActiveDay: local.lastActiveDay,
  };
}

export async function saveConceptStates(
  courseId: string,
  states: Record<string, UserConceptState>,
  user: AuthUser | null
): Promise<void> {
  const list = Object.values(states);
  if (user) {
    await saveCourseConceptsRemote(courseId, list);
    return;
  }
  await db.concepts.bulkPut(list.map((st) => ({ ...st, courseId })));
}

export async function recordAttemptAndStreak(
  courseId: string,
  attempt: AttemptRecord,
  currentStreak: number,
  lastActiveDay: string | null,
  user: AuthUser | null
): Promise<{ streakDays: number; lastActiveDay: string }> {
  const today = todayKey();
  if (user) {
    return recordCourseAttemptRemote(courseId, attempt, today);
  }

  await db.attempts.add({ ...attempt, courseId });
  let nextStreak = currentStreak;

  if (lastActiveDay !== today) {
    if (lastActiveDay) {
      const prev = new Date(`${lastActiveDay}T00:00:00`);
      const now = new Date(`${today}T00:00:00`);
      const diffDays = Math.round((now.getTime() - prev.getTime()) / 86_400_000);
      nextStreak = diffDays === 1 ? currentStreak + 1 : 1;
    } else {
      nextStreak = 1;
    }
    await db.meta.bulkPut([
      { courseId, key: 'streakDays', value: String(nextStreak) },
      { courseId, key: 'lastActiveDay', value: today },
    ]);
  }

  return { streakDays: nextStreak, lastActiveDay: today };
}

export async function saveDraft(
  courseId: string,
  problemId: string,
  code: string,
  user: AuthUser | null
): Promise<void> {
  if (user) {
    await saveCourseDraftRemote(courseId, problemId, code);
    return;
  }
  await db.drafts.put({ courseId, problemId, code, updatedAt: Date.now() });
}

export async function hasLocalGuestProgress(courseId: string): Promise<boolean> {
  const attemptsCount = await db.attempts.where('courseId').equals(courseId).count();
  if (attemptsCount > 0) return true;
  const learnedCount = await db.concepts
    .where('courseId')
    .equals(courseId)
    .filter((c) => c.status === 'mastered' || c.status === 'learning' || c.lessonRead)
    .count();
  return learnedCount > 0;
}

export async function syncGuestProgressToAccount(courseId: string): Promise<boolean> {
  const hasData = await hasLocalGuestProgress(courseId);
  if (!hasData) return false;
  const local = await loadGuestCourseRaw(courseId);
  await syncCourseProgressRemote(courseId, { ...local, merge: true });
  return true;
}

export async function exportProgressBackup(
  courseId: string,
  states: Record<string, UserConceptState>,
  attempts: AttemptRecord[],
  drafts: Record<string, string>,
  streakDays: number,
  lastActiveDay: string | null
): Promise<UserProgressBackup & { courseId: string }> {
  return {
    version: 1,
    courseId,
    exportedAt: new Date().toISOString(),
    concepts: Object.values(states),
    attempts,
    drafts,
    streakDays,
    lastActiveDay,
  };
}

export async function importProgressBackup(
  courseId: string,
  backup: UserProgressBackup,
  user: AuthUser | null
): Promise<void> {
  if (!backup || backup.version !== 1 || !Array.isArray(backup.concepts)) {
    throw new Error('El archivo de respaldo no tiene un formato válido de CodeMaxx.');
  }

  if (user) {
    await syncCourseProgressRemote(courseId, {
      concepts: backup.concepts,
      attempts: Array.isArray(backup.attempts) ? backup.attempts : [],
      drafts: backup.drafts ?? {},
      streakDays: backup.streakDays ?? 0,
      lastActiveDay: backup.lastActiveDay ?? null,
      merge: false,
    });
    return;
  }

  await db.transaction('rw', db.concepts, db.attempts, db.drafts, db.meta, async () => {
    await db.concepts.where('courseId').equals(courseId).delete();
    await db.attempts.where('courseId').equals(courseId).delete();
    await db.drafts.where('courseId').equals(courseId).delete();
    await db.meta.where('courseId').equals(courseId).delete();

    await db.concepts.bulkPut(backup.concepts.map((c) => ({ ...c, courseId })));
    if (Array.isArray(backup.attempts)) {
      const cleanAttempts = backup.attempts.map(({ id: _ignored, ...rest }) => ({
        ...rest,
        courseId,
      }));
      await db.attempts.bulkAdd(cleanAttempts);
    }
    if (backup.drafts) {
      const rows = Object.entries(backup.drafts).map(([problemId, code]) => ({
        courseId,
        problemId,
        code,
        updatedAt: Date.now(),
      }));
      await db.drafts.bulkPut(rows);
    }
    await db.meta.bulkPut([
      { courseId, key: 'streakDays', value: String(backup.streakDays ?? 0) },
      ...(backup.lastActiveDay
        ? [{ courseId, key: 'lastActiveDay', value: backup.lastActiveDay }]
        : []),
    ]);
  });
}

export async function resetAllProgress(courseId: string, user: AuthUser | null): Promise<void> {
  if (user) {
    await resetCourseProgressRemote(courseId);
    return;
  }
  await db.transaction('rw', db.concepts, db.attempts, db.drafts, db.meta, async () => {
    await db.concepts.where('courseId').equals(courseId).delete();
    await db.attempts.where('courseId').equals(courseId).delete();
    await db.drafts.where('courseId').equals(courseId).delete();
    await db.meta.where('courseId').equals(courseId).delete();
  });
}
