import fs from 'node:fs';
import path from 'node:path';
import initSqlJs from 'sql.js';

const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  avatar_color TEXT NOT NULL DEFAULT '#4F46E5',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS user_course_meta (
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_active_day TEXT,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS concept_states (
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  concept_id TEXT NOT NULL,
  status TEXT NOT NULL,
  lesson_read INTEGER NOT NULL DEFAULT 0,
  predictions_passed INTEGER NOT NULL DEFAULT 0,
  mastery_prob REAL NOT NULL DEFAULT 0.15,
  distinct_clean_solves_json TEXT NOT NULL DEFAULT '[]',
  solved_problem_ids_json TEXT NOT NULL DEFAULT '[]',
  stability_days REAL NOT NULL DEFAULT 0.5,
  difficulty REAL NOT NULL DEFAULT 5.0,
  last_practiced_at INTEGER,
  implicit_credit_acc REAL NOT NULL DEFAULT 0,
  review_count INTEGER NOT NULL DEFAULT 0,
  lapse_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, course_id, concept_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  problem_id TEXT NOT NULL,
  concept_id TEXT NOT NULL,
  mode TEXT NOT NULL,
  passed INTEGER NOT NULL,
  hints_used INTEGER NOT NULL DEFAULT 0,
  attempts_on_problem INTEGER NOT NULL DEFAULT 1,
  elapsed_ms INTEGER NOT NULL DEFAULT 0,
  diagnostic_code TEXT,
  blamed_prereq_id TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_attempts_user_course_ts
  ON attempts(user_id, course_id, timestamp DESC);

CREATE TABLE IF NOT EXISTS drafts (
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  problem_id TEXT NOT NULL,
  code TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id, problem_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
`;

let sqlJsPromise = null;

async function getSqlJs() {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs();
  }
  return sqlJsPromise;
}

function migrateLegacyEmailUsers(db) {
  const info = db.exec("PRAGMA table_info('users');");
  if (!info.length) return false;
  const columns = info[0].values.map((row) => String(row[1]));
  if (columns.includes('username')) return false;
  if (!columns.includes('email')) return false;

  db.exec('PRAGMA foreign_keys = OFF;');
  db.exec('BEGIN TRANSACTION;');
  try {
    db.exec(`
      CREATE TABLE users_new (
        id TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        avatar_color TEXT NOT NULL DEFAULT '#4F46E5',
        created_at INTEGER NOT NULL
      );
      INSERT INTO users_new (id, username, display_name, password_hash, avatar_color, created_at)
      SELECT id,
             LOWER(CASE WHEN instr(email, '@') > 1 THEN substr(email, 1, instr(email, '@') - 1) ELSE email END),
             display_name,
             password_hash,
             avatar_color,
             created_at
      FROM users;
      DROP TABLE users;
      ALTER TABLE users_new RENAME TO users;
    `);
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  } finally {
    db.exec('PRAGMA foreign_keys = ON;');
  }
  return true;
}

/**
 * Opens or creates a SQLite database backed by sql.js (pure WebAssembly SQLite 3,
 * zero native C++ build tools required) with atomic persistence to disk.
 * Pass ':memory:' for isolated unit/integration tests.
 */
export async function openDatabase(dbPath) {
  const SQL = await getSqlJs();
  const isMemory = !dbPath || dbPath === ':memory:';
  let db;

  if (!isMemory) {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
    } else {
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
  }

  db.exec(SCHEMA_SQL);
  const migrated = migrateLegacyEmailUsers(db);

  let inTransaction = false;

  const persist = () => {
    if (isMemory || inTransaction) return;
    const data = Buffer.from(db.export());
    const tmpPath = `${dbPath}.tmp`;
    try {
      fs.writeFileSync(tmpPath, data);
      fs.renameSync(tmpPath, dbPath);
    } catch {
      fs.writeFileSync(dbPath, data);
    }
  };

  if (!isMemory && (migrated || !fs.existsSync(dbPath))) {
    persist();
  }

  return {
    dbPath: isMemory ? ':memory:' : dbPath,

    queryAll(sql, params = []) {
      const stmt = db.prepare(sql);
      try {
        stmt.bind(params);
        const rows = [];
        while (stmt.step()) {
          rows.push(stmt.getAsObject());
        }
        return rows;
      } finally {
        stmt.free();
      }
    },

    queryOne(sql, params = []) {
      const stmt = db.prepare(sql);
      try {
        stmt.bind(params);
        if (stmt.step()) {
          return stmt.getAsObject();
        }
        return null;
      } finally {
        stmt.free();
      }
    },

    run(sql, params = []) {
      const stmt = db.prepare(sql);
      try {
        stmt.bind(params);
        stmt.step();
      } finally {
        stmt.free();
      }
      persist();
    },

    transaction(fn) {
      db.exec('BEGIN TRANSACTION;');
      inTransaction = true;
      try {
        const result = fn();
        db.exec('COMMIT;');
        inTransaction = false;
        persist();
        return result;
      } catch (err) {
        inTransaction = false;
        try {
          db.exec('ROLLBACK;');
        } catch {
          // Ignore rollback failure if already rolled back
        }
        throw err;
      }
    },

    close() {
      persist();
      db.close();
    },
  };
}
