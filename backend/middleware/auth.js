import jwt from 'jsonwebtoken';
import { getOne, query } from '../config/db.js';
import {
  SESSION_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  findActiveSession,
  revokeAllUserSessions,
  clearSessionCookies,
  logSecurityEvent,
  getAdminEmails,
} from '../utils/security.js';

const STATE_CHANGING = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const protect = async (req, res, next) => {
  try {
    const cookieSid = req.cookies?.[SESSION_COOKIE_NAME];

    // 1. Primary path: HttpOnly server-side session cookie
    if (cookieSid) {
      const session = await findActiveSession(cookieSid);
      if (!session) {
        clearSessionCookies(res);
        logSecurityEvent(req, 'SESSION_EXPIRED_OR_REVOKED');
        return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
      }

      // Immediately invalidate session if user's DB role changed since session issuance
      if (session.role_at_issue && session.role_at_issue !== session.role) {
        await revokeAllUserSessions(session.uid);
        clearSessionCookies(res);
        logSecurityEvent(req, 'SESSION_ROLE_MISMATCH_REVOKED', {
          userId: session.uid,
          email: session.email,
          meta: { roleAtIssue: session.role_at_issue, currentRole: session.role },
        });
        return res.status(401).json({ success: false, message: 'Your permissions changed. Please sign in again.' });
      }

      // Real-time ADMIN_EMAILS revocation check for Google-authenticated admin sessions
      if (
        session.role === 'admin' &&
        session.auth_provider === 'google' &&
        getAdminEmails().length > 0 &&
        !getAdminEmails().includes(String(session.email || '').trim().toLowerCase())
      ) {
        await query("UPDATE users SET role = 'customer' WHERE id = $1", [session.uid]);
        await revokeAllUserSessions(session.uid);
        clearSessionCookies(res);
        logSecurityEvent(req, 'ADMIN_ROLE_REVOKED', {
          userId: session.uid,
          email: session.email,
          meta: { reason: 'Removed from ADMIN_EMAILS during active session' },
        });
        return res.status(403).json({ success: false, message: 'Administrator access has been revoked.' });
      }

      // Double-submit CSRF check on state-changing cookie-authenticated requests
      if (STATE_CHANGING.has(req.method)) {
        const csrfCookie = req.cookies?.[CSRF_COOKIE_NAME];
        const csrfHeader = req.headers['x-csrf-token'];
        if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
          logSecurityEvent(req, 'CSRF_REJECTED', { userId: session.uid, email: session.email });
          return res.status(403).json({ success: false, message: 'Invalid CSRF token' });
        }
      }

      req.sessionId = session.id;
      req.user = {
        id: session.uid,
        name: session.name,
        email: session.email,
        phone: session.phone || '',
        role: session.role,
        avatar: session.avatar || null,
        auth_provider: session.auth_provider || 'google',
        created_at: session.user_created_at,
        last_login_at: session.last_login_at,
      };
      return next();
    }

    // 2. Fallback path: Authorization Bearer JWT (for API clients)
    const auth = req.headers.authorization;
    if (auth && auth.startsWith('Bearer ')) {
      const token = auth.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await getOne(
        'SELECT id, name, email, phone, role, avatar, auth_provider, created_at, last_login_at FROM users WHERE id = $1 AND is_active = TRUE',
        [decoded.id]
      );
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' });
      }
      req.user = user;
      return next();
    }

    return res.status(401).json({ success: false, message: 'Not authenticated' });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication' });
  }
};

export const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  if (!allowedRoles.includes(req.user.role)) {
    logSecurityEvent(req, 'UNAUTHORIZED_ROLE_ACCESS', {
      userId: req.user.id,
      email: req.user.email,
      meta: { role: req.user.role, required: allowedRoles },
    });
    return res.status(403).json({ success: false, message: 'Forbidden: insufficient permissions' });
  }
  next();
};

export const adminOnly = requireRole('admin', 'super_admin');
export const superAdminOnly = requireRole('super_admin');
