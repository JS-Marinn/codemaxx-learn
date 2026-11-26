import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
// @ts-expect-error ESM server modules are plain .mjs
import { openDatabase } from './db.mjs';
// @ts-expect-error ESM server modules are plain .mjs
import { createApp } from './app.mjs';

describe('CodeMaxx Node.js + SQLite Backend API', () => {
  let db: { close: () => void };
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    db = await openDatabase(':memory:');
    const app = createApp(db);
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    db.close();
  });

  async function api(path: string, init: RequestInit = {}, cookie?: string) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    };
    if (cookie) headers.Cookie = cookie;
    const res = await fetch(`${baseUrl}${path}`, { ...init, headers });
    const setCookie = res.headers.get('set-cookie')?.split(';')[0] ?? undefined;
    const body = await res.json();
    return { status: res.status, body, cookie: setCookie };
  }

  it('reports healthy SQLite status', async () => {
    const res = await api('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.db).toBe('sqlite');
  });

  it('registers, logs in, isolates progress across users & courses, merges guest sync, and logs out', async () => {
    // 1. Register User A
    const regA = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: 'ana_dev',
        displayName: 'Ana Dev',
        password: 'secret-password',
      }),
    });
    expect(regA.status).toBe(201);
    expect(regA.body.user.username).toBe('ana_dev');
    expect(regA.cookie).toContain('codemaxx_session=');
    const cookieA = regA.cookie!;

    // Duplicate username rejected with 409
    const dup = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: 'ANA_DEV',
        displayName: 'Other',
        password: 'secret-password',
      }),
    });
    expect(dup.status).toBe(409);

    // 2. Verify /api/auth/me with session cookie
    const meA = await api('/api/auth/me', {}, cookieA);
    expect(meA.status).toBe(200);
    expect(meA.body.user.displayName).toBe('Ana Dev');

    // 3. Save concept states + attempt + draft for Python course
    const putConcepts = await api(
      '/api/courses/python/concepts',
      {
        method: 'PUT',
        body: JSON.stringify({
          concepts: [
            {
              conceptId: 's1-l01-variables',
              status: 'mastered',
              lessonRead: true,
              predictionsPassed: true,
              masteryProb: 0.96,
              distinctCleanSolves: ['s1-l01-q1', 's1-l01-q2'],
              solvedProblemIds: ['s1-l01-q1', 's1-l01-q2'],
              stabilityDays: 3.5,
              difficulty: 4.5,
              lastPracticedAt: Date.now(),
              implicitCreditAcc: 0,
              reviewCount: 2,
              lapseCount: 0,
            },
          ],
        }),
      },
      cookieA
    );
    expect(putConcepts.status).toBe(200);

    const postAttempt = await api(
      '/api/courses/python/attempts',
      {
        method: 'POST',
        body: JSON.stringify({
          todayKey: '2026-11-26',
          attempt: {
            timestamp: Date.now(),
            problemId: 's1-l01-q1',
            conceptId: 's1-l01-variables',
            mode: 'learn',
            passed: true,
            hintsUsed: 0,
            attemptsOnProblem: 1,
            elapsedMs: 12,
            diagnosticCode: null,
          },
        }),
      },
      cookieA
    );
    expect(postAttempt.status).toBe(201);
    expect(postAttempt.body.streakDays).toBe(1);

    await api(
      '/api/courses/python/drafts/s1-l02-q1',
      { method: 'PUT', body: JSON.stringify({ code: 'result = 42' }) },
      cookieA
    );

    // 4. Verify progress & multi-course summary for User A
    const progA = await api('/api/courses/python/progress', {}, cookieA);
    expect(progA.status).toBe(200);
    expect(progA.body.concepts).toHaveLength(1);
    expect(progA.body.concepts[0].status).toBe('mastered');
    expect(progA.body.attempts).toHaveLength(1);
    expect(progA.body.drafts['s1-l02-q1']).toBe('result = 42');
    expect(progA.body.streakDays).toBe(1);

    const summaryA = await api('/api/courses/summary', {}, cookieA);
    expect(summaryA.status).toBe(200);
    expect(summaryA.body.summary.python.masteredCount).toBe(1);

    // 5. Register User B -> must see completely isolated empty progress
    const regB = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: 'usuario123',
        password: 'usuario123',
      }),
    });
    expect(regB.status).toBe(201);
    expect(regB.body.user.username).toBe('usuario123');
    expect(regB.body.user.displayName).toBe('usuario123');
    const cookieB = regB.cookie!;

    const progB = await api('/api/courses/python/progress', {}, cookieB);
    expect(progB.status).toBe(200);
    expect(progB.body.concepts).toHaveLength(0);
    expect(progB.body.attempts).toHaveLength(0);

    // 6. Test guest sync merge on User A (should keep mastered L01 and add L02)
    const syncA = await api(
      '/api/courses/python/sync',
      {
        method: 'POST',
        body: JSON.stringify({
          merge: true,
          streakDays: 3,
          lastActiveDay: '2026-11-26',
          concepts: [
            {
              conceptId: 's1-l01-variables',
              status: 'available',
              lessonRead: false,
              predictionsPassed: false,
              masteryProb: 0.15,
              distinctCleanSolves: [],
              solvedProblemIds: [],
              stabilityDays: 0.5,
              difficulty: 5.0,
              lastPracticedAt: null,
              implicitCreditAcc: 0,
              reviewCount: 0,
              lapseCount: 0,
            },
            {
              conceptId: 's1-l02-numeros',
              status: 'learning',
              lessonRead: true,
              predictionsPassed: false,
              masteryProb: 0.62,
              distinctCleanSolves: ['s1-l02-q1'],
              solvedProblemIds: ['s1-l02-q1'],
              stabilityDays: 1.0,
              difficulty: 5.0,
              lastPracticedAt: Date.now(),
              implicitCreditAcc: 0,
              reviewCount: 1,
              lapseCount: 0,
            },
          ],
          attempts: [],
          drafts: {},
        }),
      },
      cookieA
    );
    expect(syncA.status).toBe(200);

    const progAAfterSync = await api('/api/courses/python/progress', {}, cookieA);
    const l01 = progAAfterSync.body.concepts.find((c: { conceptId: string }) => c.conceptId === 's1-l01-variables');
    const l02 = progAAfterSync.body.concepts.find((c: { conceptId: string }) => c.conceptId === 's1-l02-numeros');
    expect(l01.status).toBe('mastered'); // Kept higher cloud mastery
    expect(l02.status).toBe('learning'); // Added local progress
    expect(progAAfterSync.body.streakDays).toBe(3);

    // 7. Logout invalidates session
    const outA = await api('/api/auth/logout', { method: 'POST' }, cookieA);
    expect(outA.status).toBe(200);
    const meAfterLogout = await api('/api/auth/me', {}, cookieA);
    expect(meAfterLogout.body.user).toBeNull();

    // 8. Login back with valid vs invalid password
    const badLogin = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'ana_dev', password: 'wrong' }),
    });
    expect(badLogin.status).toBe(401);

    const okLogin = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: 'ana_dev', password: 'secret-password' }),
    });
    expect(okLogin.status).toBe(200);
    expect(okLogin.body.user.username).toBe('ana_dev');
  });
});
