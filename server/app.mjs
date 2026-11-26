import crypto from 'node:crypto';
import express from 'express';
import {
  clearSessionCookie,
  createSession,
  deleteSession,
  extractSessionToken,
  getUserBySessionToken,
  hashPassword,
  isValidUsername,
  normalizeUsername,
  pickAvatarColor,
  setSessionCookie,
  verifyPassword,
} from './auth.mjs';

const VALID_COURSE_ID = /^[a-z0-9][a-z0-9_-]{0,40}$/;

function todayUtcKey() {
  return new Date().toISOString().slice(0, 10);
}

function rowToConceptState(row) {
  return {
    conceptId: row.concept_id,
    status: row.status,
    lessonRead: Boolean(row.lesson_read),
    predictionsPassed: Boolean(row.predictions_passed),
    masteryProb: Number(row.mastery_prob),
    distinctCleanSolves: JSON.parse(row.distinct_clean_solves_json || '[]'),
    solvedProblemIds: JSON.parse(row.solved_problem_ids_json || '[]'),
    stabilityDays: Number(row.stability_days),
    difficulty: Number(row.difficulty),
    lastPracticedAt: row.last_practiced_at === null ? null : Number(row.last_practiced_at),
    implicitCreditAcc: Number(row.implicit_credit_acc),
    reviewCount: Number(row.review_count),
    lapseCount: Number(row.lapse_count),
  };
}

function rowToAttempt(row) {
  return {
    id: Number(row.id),
    timestamp: Number(row.timestamp),
    problemId: row.problem_id,
    conceptId: row.concept_id,
    mode: row.mode,
    passed: Boolean(row.passed),
    hintsUsed: Number(row.hints_used),
    attemptsOnProblem: Number(row.attempts_on_problem),
    elapsedMs: Number(row.elapsed_ms),
    diagnosticCode: row.diagnostic_code ?? null,
    blamedPrereqId: row.blamed_prereq_id ?? null,
  };
}

function upsertConceptState(db, userId, courseId, st) {
  db.run(
    `INSERT INTO concept_states (
       user_id, course_id, concept_id, status, lesson_read, predictions_passed,
       mastery_prob, distinct_clean_solves_json, solved_problem_ids_json,
       stability_days, difficulty, last_practiced_at, implicit_credit_acc,
       review_count, lapse_count
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, course_id, concept_id) DO UPDATE SET
       status = excluded.status,
       lesson_read = excluded.lesson_read,
       predictions_passed = excluded.predictions_passed,
       mastery_prob = excluded.mastery_prob,
       distinct_clean_solves_json = excluded.distinct_clean_solves_json,
       solved_problem_ids_json = excluded.solved_problem_ids_json,
       stability_days = excluded.stability_days,
       difficulty = excluded.difficulty,
       last_practiced_at = excluded.last_practiced_at,
       implicit_credit_acc = excluded.implicit_credit_acc,
       review_count = excluded.review_count,
       lapse_count = excluded.lapse_count`,
    [
      userId,
      courseId,
      st.conceptId,
      st.status,
      st.lessonRead ? 1 : 0,
      st.predictionsPassed ? 1 : 0,
      Number(st.masteryProb ?? 0.15),
      JSON.stringify(st.distinctCleanSolves ?? []),
      JSON.stringify(st.solvedProblemIds ?? []),
      Number(st.stabilityDays ?? 0.5),
      Number(st.difficulty ?? 5.0),
      st.lastPracticedAt ?? null,
      Number(st.implicitCreditAcc ?? 0),
      Number(st.reviewCount ?? 0),
      Number(st.lapseCount ?? 0),
    ]
  );
}

const STATUS_RANK = { locked: 0, available: 1, learning: 2, mastered: 3 };

function mergeTwoConceptStates(cloud, local) {
  if (!cloud) return local;
  if (!local) return cloud;
  const cloudRank = STATUS_RANK[cloud.status] ?? 0;
  const localRank = STATUS_RANK[local.status] ?? 0;
  const primary = localRank > cloudRank || (localRank === cloudRank && local.masteryProb > cloud.masteryProb)
    ? local
    : cloud;

  const solvedSet = new Set([...(cloud.solvedProblemIds || []), ...(local.solvedProblemIds || [])]);
  const cleanSet = new Set([...(cloud.distinctCleanSolves || []), ...(local.distinctCleanSolves || [])]);

  return {
    ...primary,
    lessonRead: Boolean(cloud.lessonRead || local.lessonRead),
    predictionsPassed: Boolean(cloud.predictionsPassed || local.predictionsPassed),
    solvedProblemIds: Array.from(solvedSet),
    distinctCleanSolves: Array.from(cleanSet),
    lastPracticedAt: Math.max(cloud.lastPracticedAt ?? 0, local.lastPracticedAt ?? 0) || null,
  };
}

export function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Attach authenticated user if a valid session cookie / bearer token is present
  app.use((req, _res, next) => {
    const token = extractSessionToken(req);
    req.sessionToken = token;
    req.user = token ? getUserBySessionToken(db, token) : null;
    next();
  });

  const requireAuth = (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Inicia sesión para guardar y sincronizar tu progreso.' });
    }
    return next();
  };

  const validateCourseId = (req, res, next) => {
    if (!VALID_COURSE_ID.test(req.params.courseId || '')) {
      return res.status(400).json({ error: 'Identificador de curso inválido.' });
    }
    return next();
  };

  // --- Health ---
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, db: 'sqlite', engine: 'sql.js', timestamp: Date.now() });
  });

  // --- Auth Routes ---
  app.post('/api/auth/register', (req, res) => {
    const username = normalizeUsername(req.body?.username);
    const password = String(req.body?.password || '');
    const rawDisplay = String(req.body?.displayName || '').trim();
    const displayName = rawDisplay || username;

    if (!isValidUsername(username)) {
      return res.status(400).json({
        error: 'El usuario debe tener entre 3 y 30 caracteres (letras, números, punto, guion o guion bajo).',
      });
    }
    if (displayName.length < 2 || displayName.length > 40) {
      return res.status(400).json({ error: 'Tu nombre visible debe tener entre 2 y 40 caracteres.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    const existing = db.queryOne('SELECT id FROM users WHERE username = ?', [username]);
    if (existing) {
      return res.status(409).json({ error: 'Ese nombre de usuario ya está registrado.' });
    }

    const userId = crypto.randomUUID();
    const avatarColor = pickAvatarColor(username);
    const now = Date.now();
    const passwordHash = hashPassword(password);

    db.run(
      'INSERT INTO users (id, username, display_name, password_hash, avatar_color, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, username, displayName, passwordHash, avatarColor, now]
    );

    const { rawToken } = createSession(db, userId);
    setSessionCookie(res, rawToken);

    return res.status(201).json({
      user: {
        id: userId,
        username,
        displayName,
        avatarColor,
        createdAt: now,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const username = normalizeUsername(req.body?.username);
    const password = String(req.body?.password || '');

    if (!username || !password) {
      return res.status(400).json({ error: 'Ingresa tu usuario y contraseña.' });
    }

    const row = db.queryOne(
      'SELECT id, username, display_name, password_hash, avatar_color, created_at FROM users WHERE username = ?',
      [username]
    );
    if (!row || !verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    }

    const { rawToken } = createSession(db, row.id);
    setSessionCookie(res, rawToken);

    return res.json({
      user: {
        id: row.id,
        username: row.username,
        displayName: row.display_name,
        avatarColor: row.avatar_color,
        createdAt: Number(row.created_at),
      },
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    if (req.sessionToken) {
      deleteSession(db, req.sessionToken);
    }
    clearSessionCookie(res);
    return res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    return res.json({ user: req.user });
  });

  app.patch('/api/auth/me', requireAuth, (req, res) => {
    const displayName = String(req.body?.displayName || '').trim();
    if (displayName.length < 2 || displayName.length > 40) {
      return res.status(400).json({ error: 'Tu nombre debe tener entre 2 y 40 caracteres.' });
    }
    db.run('UPDATE users SET display_name = ? WHERE id = ?', [displayName, req.user.id]);
    return res.json({
      user: {
        ...req.user,
        displayName,
      },
    });
  });

  // --- Multi-Course Summary ---
  app.get('/api/courses/summary', requireAuth, (req, res) => {
    const conceptRows = db.queryAll(
      `SELECT course_id,
              SUM(CASE WHEN status = 'mastered' THEN 1 ELSE 0 END) AS mastered_count,
              COUNT(*) AS tracked_count
       FROM concept_states
       WHERE user_id = ?
       GROUP BY course_id`,
      [req.user.id]
    );
    const metaRows = db.queryAll(
      'SELECT course_id, streak_days, last_active_day FROM user_course_meta WHERE user_id = ?',
      [req.user.id]
    );

    const summary = {};
    for (const r of conceptRows) {
      summary[r.course_id] = {
        masteredCount: Number(r.mastered_count || 0),
        trackedCount: Number(r.tracked_count || 0),
        streakDays: 0,
        lastActiveDay: null,
      };
    }
    for (const m of metaRows) {
      if (!summary[m.course_id]) {
        summary[m.course_id] = { masteredCount: 0, trackedCount: 0, streakDays: 0, lastActiveDay: null };
      }
      summary[m.course_id].streakDays = Number(m.streak_days || 0);
      summary[m.course_id].lastActiveDay = m.last_active_day ?? null;
    }

    return res.json({ summary });
  });

  // --- Course Progress CRUD ---
  app.get('/api/courses/:courseId/progress', requireAuth, validateCourseId, (req, res) => {
    const { courseId } = req.params;
    const conceptRows = db.queryAll(
      'SELECT * FROM concept_states WHERE user_id = ? AND course_id = ?',
      [req.user.id, courseId]
    );
    const attemptRows = db.queryAll(
      'SELECT * FROM attempts WHERE user_id = ? AND course_id = ? ORDER BY timestamp DESC LIMIT 200',
      [req.user.id, courseId]
    );
    const draftRows = db.queryAll(
      'SELECT problem_id, code FROM drafts WHERE user_id = ? AND course_id = ?',
      [req.user.id, courseId]
    );
    const meta = db.queryOne(
      'SELECT streak_days, last_active_day FROM user_course_meta WHERE user_id = ? AND course_id = ?',
      [req.user.id, courseId]
    );

    const drafts = {};
    for (const d of draftRows) {
      drafts[d.problem_id] = d.code;
    }

    return res.json({
      concepts: conceptRows.map(rowToConceptState),
      attempts: attemptRows.map(rowToAttempt),
      drafts,
      streakDays: meta ? Number(meta.streak_days) : 0,
      lastActiveDay: meta?.last_active_day ?? null,
    });
  });

  app.put('/api/courses/:courseId/concepts', requireAuth, validateCourseId, (req, res) => {
    const { courseId } = req.params;
    const concepts = req.body?.concepts;
    if (!Array.isArray(concepts)) {
      return res.status(400).json({ error: 'Se esperaba un arreglo `concepts`.' });
    }

    db.transaction(() => {
      for (const st of concepts) {
        if (st && typeof st.conceptId === 'string') {
          upsertConceptState(db, req.user.id, courseId, st);
        }
      }
    });

    return res.json({ ok: true, count: concepts.length });
  });

  app.post('/api/courses/:courseId/attempts', requireAuth, validateCourseId, (req, res) => {
    const { courseId } = req.params;
    const attempt = req.body?.attempt;
    if (!attempt || typeof attempt.problemId !== 'string' || typeof attempt.conceptId !== 'string') {
      return res.status(400).json({ error: 'Intento inválido.' });
    }

    const today = typeof req.body?.todayKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.body.todayKey)
      ? req.body.todayKey
      : todayUtcKey();

    let nextStreak = 1;
    let nextLastDay = today;

    db.transaction(() => {
      db.run(
        `INSERT INTO attempts (
           user_id, course_id, timestamp, problem_id, concept_id, mode, passed,
           hints_used, attempts_on_problem, elapsed_ms, diagnostic_code, blamed_prereq_id
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          courseId,
          Number(attempt.timestamp ?? Date.now()),
          attempt.problemId,
          attempt.conceptId,
          String(attempt.mode || 'learn'),
          attempt.passed ? 1 : 0,
          Number(attempt.hintsUsed ?? 0),
          Number(attempt.attemptsOnProblem ?? 1),
          Number(attempt.elapsedMs ?? 0),
          attempt.diagnosticCode ?? null,
          attempt.blamedPrereqId ?? null,
        ]
      );

      const meta = db.queryOne(
        'SELECT streak_days, last_active_day FROM user_course_meta WHERE user_id = ? AND course_id = ?',
        [req.user.id, courseId]
      );
      const curStreak = meta ? Number(meta.streak_days) : 0;
      const lastDay = meta?.last_active_day ?? null;

      if (lastDay === today) {
        nextStreak = curStreak;
      } else if (lastDay) {
        const prevDate = new Date(`${lastDay}T00:00:00Z`);
        const nowDate = new Date(`${today}T00:00:00Z`);
        const diffDays = Math.round((nowDate.getTime() - prevDate.getTime()) / 86_400_000);
        nextStreak = diffDays === 1 ? curStreak + 1 : 1;
      } else {
        nextStreak = 1;
      }
      nextLastDay = today;

      db.run(
        `INSERT INTO user_course_meta (user_id, course_id, streak_days, last_active_day, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, course_id) DO UPDATE SET
           streak_days = excluded.streak_days,
           last_active_day = excluded.last_active_day,
           updated_at = excluded.updated_at`,
        [req.user.id, courseId, nextStreak, nextLastDay, Date.now()]
      );
    });

    return res.status(201).json({ streakDays: nextStreak, lastActiveDay: nextLastDay });
  });

  app.put('/api/courses/:courseId/drafts/:problemId', requireAuth, validateCourseId, (req, res) => {
    const { courseId, problemId } = req.params;
    const code = String(req.body?.code ?? '');
    db.run(
      `INSERT INTO drafts (user_id, course_id, problem_id, code, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, course_id, problem_id) DO UPDATE SET
         code = excluded.code,
         updated_at = excluded.updated_at`,
      [req.user.id, courseId, problemId, code, Date.now()]
    );
    return res.json({ ok: true });
  });

  app.post('/api/courses/:courseId/sync', requireAuth, validateCourseId, (req, res) => {
    const { courseId } = req.params;
    const {
      concepts = [],
      attempts = [],
      drafts = {},
      streakDays = 0,
      lastActiveDay = null,
      merge = true,
    } = req.body || {};

    db.transaction(() => {
      if (!merge) {
        db.run('DELETE FROM concept_states WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
        db.run('DELETE FROM attempts WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
        db.run('DELETE FROM drafts WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
        db.run('DELETE FROM user_course_meta WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
      }

      const existingRows = db.queryAll(
        'SELECT * FROM concept_states WHERE user_id = ? AND course_id = ?',
        [req.user.id, courseId]
      );
      const existingMap = Object.fromEntries(
        existingRows.map((r) => {
          const st = rowToConceptState(r);
          return [st.conceptId, st];
        })
      );

      if (Array.isArray(concepts)) {
        for (const localSt of concepts) {
          if (!localSt || typeof localSt.conceptId !== 'string') continue;
          const finalSt = merge ? mergeTwoConceptStates(existingMap[localSt.conceptId], localSt) : localSt;
          upsertConceptState(db, req.user.id, courseId, finalSt);
        }
      }

      if (Array.isArray(attempts)) {
        const existingAttemptKeys = new Set(
          db
            .queryAll('SELECT timestamp, problem_id FROM attempts WHERE user_id = ? AND course_id = ?', [
              req.user.id,
              courseId,
            ])
            .map((r) => `${r.timestamp}:${r.problem_id}`)
        );
        for (const a of attempts.slice(0, 200)) {
          if (!a || typeof a.problemId !== 'string') continue;
          const key = `${a.timestamp}:${a.problemId}`;
          if (merge && existingAttemptKeys.has(key)) continue;
          db.run(
            `INSERT INTO attempts (
               user_id, course_id, timestamp, problem_id, concept_id, mode, passed,
               hints_used, attempts_on_problem, elapsed_ms, diagnostic_code, blamed_prereq_id
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              req.user.id,
              courseId,
              Number(a.timestamp ?? Date.now()),
              a.problemId,
              String(a.conceptId || ''),
              String(a.mode || 'learn'),
              a.passed ? 1 : 0,
              Number(a.hintsUsed ?? 0),
              Number(a.attemptsOnProblem ?? 1),
              Number(a.elapsedMs ?? 0),
              a.diagnosticCode ?? null,
              a.blamedPrereqId ?? null,
            ]
          );
        }
      }

      if (drafts && typeof drafts === 'object') {
        for (const [problemId, code] of Object.entries(drafts)) {
          if (typeof code !== 'string') continue;
          db.run(
            `INSERT INTO drafts (user_id, course_id, problem_id, code, updated_at)
             VALUES (?, ?, ?, ?, ?)
             ON CONFLICT(user_id, course_id, problem_id) DO UPDATE SET
               code = excluded.code,
               updated_at = excluded.updated_at`,
            [req.user.id, courseId, problemId, code, Date.now()]
          );
        }
      }

      const existingMeta = db.queryOne(
        'SELECT streak_days, last_active_day FROM user_course_meta WHERE user_id = ? AND course_id = ?',
        [req.user.id, courseId]
      );
      const mergedStreak = merge
        ? Math.max(Number(existingMeta?.streak_days ?? 0), Number(streakDays || 0))
        : Number(streakDays || 0);
      const mergedLastDay = merge
        ? [existingMeta?.last_active_day, lastActiveDay].filter(Boolean).sort().pop() ?? null
        : lastActiveDay ?? null;

      db.run(
        `INSERT INTO user_course_meta (user_id, course_id, streak_days, last_active_day, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, course_id) DO UPDATE SET
           streak_days = excluded.streak_days,
           last_active_day = excluded.last_active_day,
           updated_at = excluded.updated_at`,
        [req.user.id, courseId, mergedStreak, mergedLastDay, Date.now()]
      );
    });

    return res.json({ ok: true });
  });

  app.delete('/api/courses/:courseId/progress', requireAuth, validateCourseId, (req, res) => {
    const { courseId } = req.params;
    db.transaction(() => {
      db.run('DELETE FROM concept_states WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
      db.run('DELETE FROM attempts WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
      db.run('DELETE FROM drafts WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
      db.run('DELETE FROM user_course_meta WHERE user_id = ? AND course_id = ?', [req.user.id, courseId]);
    });
    return res.json({ ok: true });
  });

  return app;
}
