import type { AttemptRecord, UserConceptState } from '../types/domain';
import type { AuthUser, CourseProgressSummary } from '../types/course';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Error de servidor (${res.status})`;
    throw new ApiError(errMsg, res.status);
  }

  return data as T;
}

export async function fetchSession(): Promise<{ user: AuthUser | null; backendOnline: boolean }> {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) {
      return { user: null, backendOnline: false };
    }
    const data = (await res.json()) as { user: AuthUser | null };
    return { user: data.user ?? null, backendOnline: true };
  } catch {
    return { user: null, backendOnline: false };
  }
}

export async function registerAccount(input: {
  username: string;
  displayName?: string;
  password: string;
}): Promise<AuthUser> {
  const data = await requestJson<{ user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function loginAccount(input: {
  username: string;
  password: string;
}): Promise<AuthUser> {
  const data = await requestJson<{ user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.user;
}

export async function logoutAccount(): Promise<void> {
  await requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export async function updateDisplayName(displayName: string): Promise<AuthUser> {
  const data = await requestJson<{ user: AuthUser }>('/api/auth/me', {
    method: 'PATCH',
    body: JSON.stringify({ displayName }),
  });
  return data.user;
}

export async function fetchCoursesSummary(): Promise<Record<string, CourseProgressSummary>> {
  const data = await requestJson<{ summary: Record<string, CourseProgressSummary> }>(
    '/api/courses/summary'
  );
  return data.summary ?? {};
}

export interface RemoteCourseProgress {
  concepts: UserConceptState[];
  attempts: AttemptRecord[];
  drafts: Record<string, string>;
  streakDays: number;
  lastActiveDay: string | null;
}

export async function fetchCourseProgress(courseId: string): Promise<RemoteCourseProgress> {
  return requestJson<RemoteCourseProgress>(`/api/courses/${encodeURIComponent(courseId)}/progress`);
}

export async function saveCourseConceptsRemote(
  courseId: string,
  concepts: UserConceptState[]
): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/courses/${encodeURIComponent(courseId)}/concepts`, {
    method: 'PUT',
    body: JSON.stringify({ concepts }),
  });
}

export async function recordCourseAttemptRemote(
  courseId: string,
  attempt: AttemptRecord,
  todayKey: string
): Promise<{ streakDays: number; lastActiveDay: string }> {
  return requestJson<{ streakDays: number; lastActiveDay: string }>(
    `/api/courses/${encodeURIComponent(courseId)}/attempts`,
    {
      method: 'POST',
      body: JSON.stringify({ attempt, todayKey }),
    }
  );
}

export async function saveCourseDraftRemote(
  courseId: string,
  problemId: string,
  code: string
): Promise<void> {
  await requestJson<{ ok: boolean }>(
    `/api/courses/${encodeURIComponent(courseId)}/drafts/${encodeURIComponent(problemId)}`,
    {
      method: 'PUT',
      body: JSON.stringify({ code }),
    }
  );
}

export async function syncCourseProgressRemote(
  courseId: string,
  payload: RemoteCourseProgress & { merge: boolean }
): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/courses/${encodeURIComponent(courseId)}/sync`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function resetCourseProgressRemote(courseId: string): Promise<void> {
  await requestJson<{ ok: boolean }>(`/api/courses/${encodeURIComponent(courseId)}/progress`, {
    method: 'DELETE',
  });
}
