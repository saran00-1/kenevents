import crypto from 'crypto';
import { query, getOne } from '../config/db.js';

export const SESSION_COOKIE_NAME = 'kens_sid';
export const CSRF_COOKIE_NAME = 'kens_csrf';
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days absolute expiry
export const SESSION_IDLE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days inactivity timeout

export function hashToken(raw) {
  return crypto.createHash('sha256').update(String(raw)).digest('hex');
}

export function isProduction() {
  return process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
}

export function getAdminEmails() {
  return String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function cookieOptions(httpOnly = true, maxAge = SESSION_TTL_MS) {
  const prod = isProduction();
  const sameSite = prod ? (process.env.COOKIE_SAMESITE || 'none') : 'lax';
  return {
    httpOnly,
    secure: prod,
    sameSite,
    path: '/',
    maxAge,
  };
}

export function validateEnv() {
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  const missing = required.filter((k) => !process.env[k] || !String(process.env[k]).trim());
  if (missing.length) {
    console.error(`❌ Missing required environment variables: ${missing.join(', ')}`);
    if (isProduction()) {
      process.exit(1);
    }
  }
  if (!process.env.GOOGLE_CLIENT_ID) {
    console.warn('⚠️  GOOGLE_CLIENT_ID is not set in backend/.env — Google OAuth verification cannot enforce audience.');
  }
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 24) {
    console.warn('⚠️  JWT_SECRET is shorter than 24 characters — generate a strong random secret for production.');
  }
}

export async function logSecurityEvent(req, eventType, details = {}) {
  try {
    const ip =
      (req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim() ||
      req?.socket?.remoteAddress ||
      null;
    await query(
      `INSERT INTO security_events (event_type, user_id, email, ip, path, method, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        String(eventType || 'UNKNOWN').slice(0, 80),
        req?.user?.id || details.userId || null,
        req?.user?.email || details.email || null,
        ip ? ip.slice(0, 64) : null,
        req?.originalUrl ? req.originalUrl.slice(0, 255) : null,
        req?.method ? req.method.slice(0, 12) : null,
        JSON.stringify(details.meta || {}),
      ]
    );
  } catch {
    // Never crash request handling if logging fails
  }
}

export async function createServerSession(user, req, res) {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashToken(rawToken);
  const csrfToken = crypto.randomBytes(24).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const ip =
    (req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim() ||
    req?.socket?.remoteAddress ||
    null;
  const userAgent = String(req?.headers?.['user-agent'] || '').slice(0, 255);

  await query(
    `INSERT INTO user_sessions (token_hash, user_id, role_at_issue, ip, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [tokenHash, user.id, user.role, ip, userAgent, expiresAt]
  );

  // HttpOnly session cookie + readable CSRF cookie (double-submit pattern)
  res.cookie(SESSION_COOKIE_NAME, rawToken, cookieOptions(true, SESSION_TTL_MS));
  res.cookie(CSRF_COOKIE_NAME, csrfToken, cookieOptions(false, SESSION_TTL_MS));

  return { expiresAt: expiresAt.toISOString(), csrfToken };
}

export async function revokeServerSession(rawToken) {
  if (!rawToken) return;
  try {
    await query('UPDATE user_sessions SET revoked_at = NOW() WHERE token_hash = $1', [hashToken(rawToken)]);
  } catch { /* silent */ }
}

export async function revokeAllUserSessions(userId) {
  if (!userId) return;
  try {
    await query('UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL', [userId]);
  } catch { /* silent */ }
}

export function clearSessionCookies(res) {
  const prod = isProduction();
  const sameSite = prod ? (process.env.COOKIE_SAMESITE || 'none') : 'lax';
  const opts = { path: '/', secure: prod, sameSite };
  res.clearCookie(SESSION_COOKIE_NAME, { ...opts, httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...opts, httpOnly: false });
}

export async function findActiveSession(rawToken) {
  if (!rawToken) return null;
  const session = await getOne(
    `SELECT s.*, u.id AS uid, u.name, u.email, u.phone, u.role, u.avatar, u.auth_provider, u.is_active, u.created_at AS user_created_at, u.last_login_at
     FROM user_sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1
       AND s.revoked_at IS NULL
       AND s.expires_at > NOW()
       AND u.is_active = TRUE`,
    [hashToken(rawToken)]
  );
  if (!session) return null;

  // Enforce inactivity timeout
  if (session.last_seen_at && Date.now() - new Date(session.last_seen_at).getTime() > SESSION_IDLE_MS) {
    await query('UPDATE user_sessions SET revoked_at = NOW() WHERE id = $1', [session.id]);
    return null;
  }

  // Throttle last_seen_at updates to every 5 minutes
  if (!session.last_seen_at || Date.now() - new Date(session.last_seen_at).getTime() > 5 * 60 * 1000) {
    query('UPDATE user_sessions SET last_seen_at = NOW() WHERE id = $1', [session.id]).catch(() => {});
  }
  return session;
}

export function ensureCsrfCookie(req, res, next) {
  if (!req.cookies?.[CSRF_COOKIE_NAME]) {
    if (!req.csrfToken) {
      req.csrfToken = crypto.randomBytes(24).toString('base64url');
      res.cookie(CSRF_COOKIE_NAME, req.csrfToken, cookieOptions(false, SESSION_TTL_MS));
    }
  } else {
    req.csrfToken = req.cookies[CSRF_COOKIE_NAME];
  }
  next();
}
