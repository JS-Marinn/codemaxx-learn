import crypto from 'node:crypto';

export const SESSION_COOKIE_NAME = 'codemaxx_session';
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

const AVATAR_COLORS = [
  '#4F46E5', // Indigo
  '#0891B2', // Cyan
  '#7C3AED', // Violet
  '#0D9488', // Teal
  '#2563EB', // Blue
  '#D97706', // Amber
];

export function pickAvatarColor(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function normalizeUsername(username) {
  return String(username || '').trim().toLowerCase();
}

export function isValidUsername(username) {
  return /^[a-z0-9._-]{3,30}$/.test(username);
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function createSession(db, userId) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;

  db.run(
    'INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
    [tokenHash, userId, now, expiresAt]
  );

  return { rawToken, expiresAt };
}

export function deleteSession(db, rawToken) {
  if (!rawToken) return;
  db.run('DELETE FROM sessions WHERE token_hash = ?', [hashToken(rawToken)]);
}

export function getUserBySessionToken(db, rawToken) {
  if (!rawToken) return null;
  const now = Date.now();
  const row = db.queryOne(
    `SELECT u.id, u.username, u.display_name, u.avatar_color, u.created_at, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`,
    [hashToken(rawToken)]
  );
  if (!row) return null;
  if (Number(row.expires_at) <= now) {
    deleteSession(db, rawToken);
    return null;
  }
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarColor: row.avatar_color,
    createdAt: Number(row.created_at),
  };
}

export function ensureSeedUser(db, rawUsername, password, displayName) {
  const username = normalizeUsername(rawUsername);
  const existing = db.queryOne('SELECT id FROM users WHERE username = ?', [username]);
  if (existing) return existing.id;
  const userId = crypto.randomUUID();
  db.run(
    'INSERT INTO users (id, username, display_name, password_hash, avatar_color, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [
      userId,
      username,
      displayName || username,
      hashPassword(password),
      pickAvatarColor(username),
      Date.now(),
    ]
  );
  return userId;
}

export function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function extractSessionToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function setSessionCookie(res, rawToken) {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  const securePart = process.env.NODE_ENV === 'production' && process.env.ALLOW_HTTP_COOKIE !== 'true'
    ? '; Secure'
    : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSec}${securePart}`
  );
}

export function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`
  );
}
