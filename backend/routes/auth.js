import express from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { query, getOne } from '../config/db.js';
import { protect } from '../middleware/auth.js';
import { sendWelcomeEmail } from '../utils/email.js';
import {
  SESSION_COOKIE_NAME,
  createServerSession,
  revokeServerSession,
  revokeAllUserSessions,
  clearSessionCookies,
  logSecurityEvent,
  ensureCsrfCookie,
  getAdminEmails,
} from '../utils/security.js';
import { logAdminAction } from '../utils/audit.js';

const router = express.Router();
const googleClient = new OAuth2Client();

function serializeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    role: u.role,
    picture: u.avatar || null,
    provider: u.auth_provider || 'google',
    created_at: u.created_at || null,
    last_login_at: u.last_login_at || null,
  };
}

// GET /api/auth/csrf — issue/refresh CSRF cookie and return token for cross-origin SPAs
router.get('/csrf', ensureCsrfCookie, (req, res) => {
  res.json({ success: true, csrfToken: req.csrfToken || '' });
});

// POST /api/auth/google — Cryptographically verify Google ID token & issue HttpOnly server session
router.post('/google', async (req, res) => {
  let stage = 'init';
  try {
    const { credential } = req.body;
    if (!credential || typeof credential !== 'string') {
      console.warn('[AUTH] Missing Google credential in request body');
      logSecurityEvent(req, 'GOOGLE_LOGIN_MISSING_CREDENTIAL');
      return res.status(400).json({ success: false, message: 'Google credential token is required' });
    }

    const expectedClientId = String(process.env.GOOGLE_CLIENT_ID || '').trim();
    if (!expectedClientId) {
      console.error('[AUTH] GOOGLE_CLIENT_ID is missing in server environment');
      return res.status(503).json({ success: false, message: 'Google OAuth is not configured on the server' });
    }

    stage = 'google_verify';
    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: expectedClientId,
      });
      payload = ticket.getPayload();
    } catch (verifyErr) {
      const msg = String(verifyErr?.message || '').toLowerCase();
      let reason = 'INVALID_TOKEN';
      if (msg.includes('wrong recipient') || msg.includes('audience')) reason = 'AUDIENCE_MISMATCH';
      else if (msg.includes('expired') || msg.includes('too late')) reason = 'TOKEN_EXPIRED';
      else if (msg.includes('issuer')) reason = 'INVALID_ISSUER';
      console.warn(`[AUTH] Google token verification failed: reason=${reason}`);
      logSecurityEvent(req, 'GOOGLE_LOGIN_INVALID_TOKEN', { meta: { reason } });
      return res.status(401).json({
        success: false,
        message:
          reason === 'AUDIENCE_MISMATCH'
            ? 'Google OAuth client mismatch between frontend and backend.'
            : reason === 'TOKEN_EXPIRED'
            ? 'Google sign-in token expired. Please try again.'
            : 'Invalid or expired Google credential',
      });
    }

    if (!payload?.iss || !['https://accounts.google.com', 'accounts.google.com'].includes(payload.iss)) {
      console.warn('[AUTH] Google token rejected: invalid issuer');
      logSecurityEvent(req, 'GOOGLE_LOGIN_INVALID_ISSUER');
      return res.status(401).json({ success: false, message: 'Invalid Google token issuer' });
    }

    if (!payload?.email || payload.email_verified !== true) {
      console.warn('[AUTH] Google token rejected: unverified email');
      logSecurityEvent(req, 'GOOGLE_LOGIN_UNVERIFIED_EMAIL', { email: payload?.email || null });
      return res.status(401).json({ success: false, message: 'Google email is not verified' });
    }

    stage = 'db_user';
    const email = String(payload.email).trim().toLowerCase();
    const isConfiguredAdmin = getAdminEmails().includes(email);
    let user = await getOne('SELECT * FROM users WHERE LOWER(email) = $1', [email]);

    if (!user) {
      const role = isConfiguredAdmin ? 'admin' : 'customer';
      const rows = await query(
        `INSERT INTO users (name, email, phone, password_hash, role, avatar, google_id, auth_provider, last_login_at)
         VALUES ($1, $2, '', NULL, $3, $4, $5, 'google', NOW())
         RETURNING id, name, email, phone, role, avatar, google_id, auth_provider, is_active, created_at, last_login_at`,
        [payload.name || email.split('@')[0], email, role, payload.picture || null, payload.sub || null]
      );
      user = rows[0];
      sendWelcomeEmail({ name: user.name, email: user.email }).catch(() => {});
    } else {
      if (user.is_active === false) {
        logSecurityEvent(req, 'LOGIN_DEACTIVATED_ACCOUNT', { userId: user.id, email });
        return res.status(403).json({ success: false, message: 'This account has been deactivated' });
      }
      // Strictly synchronize role with trusted server-side ADMIN_EMAILS.
      // Never trust frontend role. If removed from ADMIN_EMAILS, immediately demote & revoke old sessions.
      const wasAdmin = user.role === 'admin';
      const nextRole =
        user.role === 'super_admin'
          ? 'super_admin'
          : isConfiguredAdmin
          ? 'admin'
          : wasAdmin
          ? 'customer'
          : user.role;

      if (wasAdmin && nextRole === 'customer') {
        await revokeAllUserSessions(user.id);
        logSecurityEvent(req, 'ADMIN_ROLE_REVOKED', {
          userId: user.id,
          email,
          meta: { reason: 'Removed from ADMIN_EMAILS' },
        });
        await logAdminAction({ user: { id: user.id, email } }, 'ADMIN_ROLE_REVOKED', 'user', user.id, {
          reason: 'Removed from ADMIN_EMAILS',
        });
      }

      const rows = await query(
        `UPDATE users
         SET name = COALESCE(NULLIF($1, ''), name),
             avatar = COALESCE($2, avatar),
             google_id = COALESCE($3, google_id),
             role = $4,
             auth_provider = 'google',
             last_login_at = NOW()
         WHERE id = $5
         RETURNING id, name, email, phone, role, avatar, google_id, auth_provider, is_active, created_at, last_login_at`,
        [payload.name || '', payload.picture || null, payload.sub || null, nextRole, user.id]
      );
      user = rows[0];
    }

    stage = 'session_create';
    // Rotate any existing session before issuing a fresh one
    const prevSid = req.cookies?.[SESSION_COOKIE_NAME];
    if (prevSid) await revokeServerSession(prevSid);

    const session = await createServerSession(user, req, res);
    logSecurityEvent(req, 'LOGIN_SUCCESS', { userId: user.id, email: user.email, meta: { provider: 'google', role: user.role } });

    res.json({
      success: true,
      user: serializeUser(user),
      expiresAt: session.expiresAt,
      csrfToken: session.csrfToken,
    });
  } catch (err) {
    console.error(`[AUTH] Google auth failed at stage=${stage}:`, err?.code || err?.name || 'ERROR');
    logSecurityEvent(req, 'GOOGLE_LOGIN_SERVER_ERROR', { meta: { stage, code: err?.code || null } });
    res.status(500).json({ success: false, message: 'Authentication service error' });
  }
});

// GET /api/auth/me — restore & verify active session
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    user: serializeUser(req.user),
  });
});

// PUT /api/auth/profile — customers may update ONLY name and phone (never role/email/status)
router.put('/profile', protect, async (req, res) => {
  try {
    const name = String(req.body.name || '').trim().slice(0, 100);
    const phone = String(req.body.phone || '').trim().slice(0, 20);
    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    const rows = await query(
      `UPDATE users SET name = $1, phone = $2 WHERE id = $3
       RETURNING id, name, email, phone, role, avatar, auth_provider, created_at, last_login_at`,
      [name, phone, req.user.id]
    );
    res.json({ success: true, user: serializeUser(rows[0]) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not update profile' });
  }
});

// DELETE /api/auth/account — deactivate own account & revoke all sessions
router.delete('/account', protect, async (req, res) => {
  try {
    await query('UPDATE users SET is_active = FALSE WHERE id = $1', [req.user.id]);
    await revokeAllUserSessions(req.user.id);
    clearSessionCookies(res);
    logSecurityEvent(req, 'ACCOUNT_DEACTIVATED', { userId: req.user.id, email: req.user.email });
    res.json({ success: true, message: 'Account deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not deactivate account' });
  }
});

// POST /api/auth/logout — revoke server-side session & clear cookies
router.post('/logout', async (req, res) => {
  try {
    const sid = req.cookies?.[SESSION_COOKIE_NAME];
    if (sid) await revokeServerSession(sid);
    clearSessionCookies(res);
    logSecurityEvent(req, 'LOGOUT');
    res.json({ success: true, message: 'Signed out' });
  } catch {
    clearSessionCookies(res);
    res.json({ success: true, message: 'Signed out' });
  }
});

// Restricted legacy login for existing admin/staff portal (uses server-side HttpOnly session cookie too)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }
    const user = await getOne('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (!user || !user.password_hash || user.is_active === false) {
      logSecurityEvent(req, 'LOGIN_FAILED', { email: String(email).toLowerCase() });
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      logSecurityEvent(req, 'LOGIN_FAILED', { userId: user.id, email: user.email });
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);
    const prevSid = req.cookies?.[SESSION_COOKIE_NAME];
    if (prevSid) await revokeServerSession(prevSid);
    await createServerSession(user, req, res);
    logSecurityEvent(req, 'LOGIN_SUCCESS', { userId: user.id, email: user.email, meta: { provider: 'local' } });
    res.json({ success: true, user: serializeUser(user) });
  } catch {
    res.status(500).json({ success: false, message: 'Authentication error' });
  }
});

export default router;
